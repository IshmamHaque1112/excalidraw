/**
 * Chart Story animation spike (dev only).
 *
 * In the browser console on the dev server:
 *   chartStory.start()   draw step 1 of the sales story
 *   → / Space / PageDown  animate to the next step
 *   ← / PageUp            animate back
 *   Esc                   stop
 *   chartStory.stats      frame timings of the last transition
 */
import { useEffect } from "react";

import { CaptureUpdateAction } from "@excalidraw/excalidraw";
import {
  interpolateChartStory,
  renderChartStoryStep,
} from "@excalidraw/excalidraw/charts/charts.story";
import { isDevEnv } from "@excalidraw/common";

import type { ChartStoryStep } from "@excalidraw/excalidraw/charts/charts.story";
import type { ExcalidrawImperativeAPI } from "@excalidraw/excalidraw/types";
import type { ExcalidrawElement } from "@excalidraw/element/types";

const SALES_STORY: ChartStoryStep[] = [
  {
    spreadsheet: {
      title: "A slow start",
      labels: ["Jan", "Feb"],
      series: [{ title: "Sales", values: [40, 55] }],
    },
  },
  {
    spreadsheet: {
      title: "The new pricing launches",
      labels: ["Jan", "Feb", "Mar"],
      series: [{ title: "Sales", values: [40, 55, 120] }],
    },
  },
  {
    spreadsheet: {
      title: "But costs rose too",
      labels: ["Jan", "Feb", "Mar"],
      series: [
        { title: "Sales", values: [40, 55, 120] },
        { title: "Costs", values: [30, 45, 90] },
      ],
    },
  },
  {
    spreadsheet: {
      title: "April: our first loss month",
      labels: ["Jan", "Feb", "Mar", "Apr"],
      series: [
        { title: "Sales", values: [40, 55, 120, 60] },
        { title: "Costs", values: [30, 45, 90, 95] },
      ],
    },
  },
];

const ORIGIN = { x: 0, y: 400 };
const COLOR_SEED = 3;
const DURATION_MS = 700;

type Stats = {
  frames: number;
  avgFrameMs: number;
  worstFrameMs: number;
  avgWorkMs: number;
  fps: number;
};

declare global {
  interface Window {
    chartStory?: {
      start: (steps?: ChartStoryStep[]) => void;
      next: () => void;
      prev: () => void;
      stop: () => void;
      stats: Stats | null;
    };
  }
}

export const useChartStorySpike = (
  excalidrawAPI: ExcalidrawImperativeAPI | null,
) => {
  useEffect(() => {
    if (!isDevEnv() || !excalidrawAPI) {
      return;
    }

    let steps = SALES_STORY;
    let index = -1;
    let current: readonly ExcalidrawElement[] = [];
    let raf = 0;

    const render = (step: number) =>
      renderChartStoryStep(steps[step], ORIGIN.x, ORIGIN.y, COLOR_SEED);

    const show = (elements: readonly ExcalidrawElement[]) =>
      excalidrawAPI.updateScene({
        elements,
        captureUpdate: CaptureUpdateAction.NEVER,
      });

    const goTo = (nextIndex: number) => {
      if (nextIndex < 0 || nextIndex >= steps.length || nextIndex === index) {
        return;
      }
      cancelAnimationFrame(raf);
      const from = current;
      const to = render(nextIndex);
      index = nextIndex;

      const start = performance.now();
      let last = start;
      const frameTimes: number[] = [];
      const workTimes: number[] = [];

      const tick = (now: number) => {
        frameTimes.push(now - last);
        last = now;
        const workStart = performance.now();
        const progress = (now - start) / DURATION_MS;
        const frame = interpolateChartStory(from, to, progress);
        show(frame);
        workTimes.push(performance.now() - workStart);

        if (progress < 1) {
          raf = requestAnimationFrame(tick);
          return;
        }
        current = frame;
        // the first entry is the wait for the first frame, not a frame
        const frames = frameTimes.slice(1);
        const avg = (xs: number[]) =>
          xs.reduce((sum, x) => sum + x, 0) / Math.max(1, xs.length);
        const stats: Stats = {
          frames: frames.length,
          avgFrameMs: +avg(frames).toFixed(1),
          worstFrameMs: +Math.max(0, ...frames).toFixed(1),
          avgWorkMs: +avg(workTimes).toFixed(2),
          fps: +(1000 / avg(frames)).toFixed(0),
        };
        window.chartStory!.stats = stats;
        console.info(`[chartStory] step ${index + 1}/${steps.length}`, stats);
      };
      raf = requestAnimationFrame(tick);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (index < 0) {
        return;
      }
      if (["ArrowRight", "PageDown", " "].includes(event.key)) {
        goTo(index + 1);
      } else if (["ArrowLeft", "PageUp"].includes(event.key)) {
        goTo(index - 1);
      } else if (event.key === "Escape") {
        window.chartStory!.stop();
      } else {
        return;
      }
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("keydown", onKeyDown, true);

    window.chartStory = {
      start: (customSteps) => {
        steps = customSteps ?? SALES_STORY;
        cancelAnimationFrame(raf);
        index = 0;
        current = render(0);
        show(current);
        console.info(
          "[chartStory] step 1 shown: press → for the next step, ← to go back, Esc to stop",
        );
      },
      next: () => goTo(index + 1),
      prev: () => goTo(index - 1),
      stop: () => {
        cancelAnimationFrame(raf);
        index = -1;
      },
      stats: null,
    };

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKeyDown, true);
      delete window.chartStory;
    };
  }, [excalidrawAPI]);
};
