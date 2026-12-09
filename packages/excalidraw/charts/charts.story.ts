/**
 * Chart Story (spike): render the steps of a bar chart story and tween
 * between them.
 *
 * Every element of a step gets a stable `customData.chartStoryKey` so the
 * same bar, label or axis can be found in the next step:
 * - bars: `bar:<category>:<series>` (set by `renderBarChart`)
 * - text: `text:<text>`, so a changed label or caption crossfades
 * - anything else: `<type>:<n>`, the n-th element of that type
 *
 * `interpolateChartStory` returns the frame at `progress` (0..1) between two
 * steps, in two overlapping phases:
 * 1. matched elements move and resize (colors blend, fill style switches
 *    halfway); removed bars shrink back down and other removed elements fade
 * 2. new bars grow up from the axis and other new elements fade in, once the
 *    chart has made room for them
 * Matched elements keep the id and seed of the previous step so their
 * hand-drawn strokes don't change while they move.
 */
import { syncInvalidIndices } from "@excalidraw/element";

import type { RenderEnvironment } from "@excalidraw/element";
import type {
  ExcalidrawElement,
  ExcalidrawLinearElement,
  ExcalidrawTextElement,
  NonDeletedExcalidrawElement,
} from "@excalidraw/element/types";

import { renderBarChart } from "./charts.bar";

import type { Spreadsheet } from "./charts.types";

export type ChartStoryStep = {
  spreadsheet: Spreadsheet;
};

const KEY = "chartStoryKey";

export const getChartStoryKey = (element: ExcalidrawElement) =>
  element.customData?.[KEY] as string | undefined;

const withKey = <T extends ExcalidrawElement>(element: T, key: string): T => ({
  ...element,
  customData: { ...element.customData, [KEY]: key },
});

export const renderChartStoryStep = (
  step: ChartStoryStep,
  x: number,
  y: number,
  colorSeed?: number,
  renderEnvironment?: RenderEnvironment,
): NonDeletedExcalidrawElement[] => {
  const elements = renderBarChart(
    step.spreadsheet,
    x,
    y,
    colorSeed,
    renderEnvironment,
    { storyKeys: true },
  );
  const typeCounts = new Map<string, number>();
  const keyed = elements.map((element) => {
    if (getChartStoryKey(element)) {
      return element;
    }
    if (element.type === "text") {
      return withKey(
        element,
        `text:${(element as ExcalidrawTextElement).text}`,
      );
    }
    const n = typeCounts.get(element.type) ?? 0;
    typeCounts.set(element.type, n + 1);
    return withKey(element, `${element.type}:${n}`);
  });
  return syncInvalidIndices(keyed);
};

export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** progress of a phase that runs from `start` to `end` of the transition */
const phase = (progress: number, start: number, end: number) =>
  easeInOutCubic(Math.min(1, Math.max(0, (progress - start) / (end - start))));

const MOVE_PHASE = [0, 0.65] as const;
const ENTER_PHASE = [0.35, 1] as const;

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

/** blends two #rrggbb colors; anything else switches halfway */
const lerpColor = (from: string, to: string, t: number) => {
  if (from === to) {
    return to;
  }
  if (!HEX_COLOR.test(from) || !HEX_COLOR.test(to)) {
    return t < 0.5 ? from : to;
  }
  const channel = (hex: string, i: number) =>
    parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16);
  return `#${[0, 1, 2]
    .map((i) =>
      Math.round(lerp(channel(from, i), channel(to, i), t))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
};

/** style of a matched element: colors blend, the rest switches halfway */
const tweenStyle = (
  from: ExcalidrawElement,
  to: ExcalidrawElement,
  t: number,
) => ({
  strokeColor: lerpColor(from.strokeColor, to.strokeColor, t),
  backgroundColor: lerpColor(from.backgroundColor, to.backgroundColor, t),
  fillStyle: t < 0.5 ? from.fillStyle : to.fillStyle,
  strokeWidth: lerp(from.strokeWidth, to.strokeWidth, t),
});

const tweenPoints = (
  from: ExcalidrawElement,
  to: ExcalidrawElement,
  t: number,
) => {
  if (!("points" in from) || !("points" in to)) {
    return {};
  }
  const fromPoints = (from as ExcalidrawLinearElement).points;
  const toPoints = (to as ExcalidrawLinearElement).points;
  if (fromPoints.length !== toPoints.length) {
    return {};
  }
  return {
    points: toPoints.map(
      (point, i) =>
        [
          lerp(fromPoints[i][0], point[0], t),
          lerp(fromPoints[i][1], point[1], t),
        ] as unknown as typeof point,
    ),
  };
};

const isBar = (element: ExcalidrawElement) =>
  getChartStoryKey(element)?.startsWith("bar:");

/** a bar collapsed onto its baseline, for growing in or shrinking out */
const collapseBar = <T extends ExcalidrawElement>(bar: T): T => ({
  ...bar,
  y: bar.y + bar.height,
  height: 0,
});

const MIN_SIZE = 0.5;

const frameElement = <T extends ExcalidrawElement>(
  base: T,
  from: ExcalidrawElement,
  to: ExcalidrawElement,
  t: number,
  opacity: number,
): T =>
  ({
    ...base,
    x: lerp(from.x, to.x, t),
    y: lerp(from.y, to.y, t),
    width: Math.max(MIN_SIZE, lerp(from.width, to.width, t)),
    height: Math.max(MIN_SIZE, lerp(from.height, to.height, t)),
    opacity,
    ...tweenPoints(from, to, t),
    // a new object each frame, so renderer caches regenerate the shape
    version: base.version + 1,
    // the frame's order differs from either step's; let the scene reassign it
    index: null,
  } as T);

export const interpolateChartStory = (
  fromElements: readonly ExcalidrawElement[],
  toElements: readonly ExcalidrawElement[],
  progress: number,
): NonDeletedExcalidrawElement[] => {
  const move = phase(progress, ...MOVE_PHASE);
  const enter = phase(progress, ...ENTER_PHASE);
  const fromByKey = new Map(
    fromElements.flatMap((element) => {
      const key = getChartStoryKey(element);
      return key ? [[key, element] as const] : [];
    }),
  );
  const toKeys = new Set(toElements.map(getChartStoryKey));
  const frame: ExcalidrawElement[] = [];

  for (const to of toElements) {
    const from = fromByKey.get(getChartStoryKey(to) ?? "");
    if (from) {
      // same element in both steps: keep its id and seed (stable strokes)
      const base = {
        ...to,
        ...tweenStyle(from, to, move),
        id: from.id,
        seed: from.seed,
      };
      frame.push(
        frameElement(
          base,
          from,
          to,
          move,
          lerp(from.opacity, to.opacity, move),
        ),
      );
    } else if (isBar(to)) {
      // invisible until it starts growing, so a flat bar doesn't show as a
      // line where the chart hasn't made room yet
      frame.push(
        frameElement(
          to,
          collapseBar(to),
          to,
          enter,
          to.opacity * Math.min(1, enter * 4),
        ),
      );
    } else {
      frame.push(frameElement(to, to, to, 1, to.opacity * enter));
    }
  }

  for (const from of fromElements) {
    if (toKeys.has(getChartStoryKey(from))) {
      continue;
    }
    if (move >= 1) {
      continue;
    }
    if (isBar(from)) {
      frame.push(
        frameElement(from, from, collapseBar(from), move, from.opacity),
      );
    } else {
      frame.push(frameElement(from, from, from, 1, from.opacity * (1 - move)));
    }
  }

  // the scene validates element order (in dev) before filling gaps itself
  return syncInvalidIndices(frame) as NonDeletedExcalidrawElement[];
};
