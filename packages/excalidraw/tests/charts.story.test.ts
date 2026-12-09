import type { ExcalidrawElement } from "@excalidraw/element/types";

import {
  getChartStoryKey,
  interpolateChartStory,
  renderChartStoryStep,
} from "../charts/charts.story";

import type { ChartStoryStep } from "../charts/charts.story";

const step = (
  title: string,
  labels: string[],
  series: { title: string; values: number[] }[],
): ChartStoryStep => ({ spreadsheet: { title, labels, series } });

const byKey = (elements: readonly ExcalidrawElement[], key: string) =>
  elements.find((element) => getChartStoryKey(element) === key)!;

describe("chart story", () => {
  const before = renderChartStoryStep(
    step(
      "A slow start",
      ["Jan", "Feb"],
      [{ title: "Sales", values: [40, 55] }],
    ),
    0,
    400,
    3,
  );
  const after = renderChartStoryStep(
    step(
      "The new pricing launches",
      ["Jan", "Feb", "Mar"],
      [{ title: "Sales", values: [40, 55, 120] }],
    ),
    0,
    400,
    3,
  );

  it("should key every element so steps can be matched", () => {
    expect(before.every((element) => getChartStoryKey(element))).toBe(true);
    expect(byKey(after, "bar:Mar:Sales").type).toBe("rectangle");
    expect(byKey(after, "text:The new pricing launches").type).toBe("text");
    expect(before.every((element) => typeof element.index === "string")).toBe(
      true,
    );
  });

  it("should start at the previous step and end at the next one", () => {
    const start = interpolateChartStory(before, after, 0);
    const end = interpolateChartStory(before, after, 1);

    for (const key of ["bar:Jan:Sales", "bar:Feb:Sales"]) {
      expect(byKey(start, key).height).toBeCloseTo(byKey(before, key).height);
      expect(byKey(end, key).height).toBeCloseTo(byKey(after, key).height);
      expect(byKey(end, key).x).toBeCloseTo(byKey(after, key).x);
    }
  });

  it("should keep the id and seed of matched elements", () => {
    const frame = interpolateChartStory(before, after, 0.5);
    const bar = byKey(frame, "bar:Jan:Sales");
    expect(bar.id).toBe(byKey(before, "bar:Jan:Sales").id);
    expect(bar.seed).toBe(byKey(before, "bar:Jan:Sales").seed);
  });

  it("should grow new bars up from the axis", () => {
    const target = byKey(after, "bar:Mar:Sales");
    const start = byKey(
      interpolateChartStory(before, after, 0),
      "bar:Mar:Sales",
    );
    const end = byKey(interpolateChartStory(before, after, 1), "bar:Mar:Sales");

    expect(start.opacity).toBe(0);
    expect(start.y).toBeCloseTo(target.y + target.height);
    expect(end.height).toBeCloseTo(target.height);
    expect(end.opacity).toBe(target.opacity);
  });

  it("should crossfade changed text and drop removed elements at the end", () => {
    const middle = interpolateChartStory(before, after, 0.5);
    expect(byKey(middle, "text:A slow start")).toBeDefined();

    const end = interpolateChartStory(before, after, 1);
    expect(byKey(end, "text:A slow start")).toBeUndefined();
    expect(end).toHaveLength(after.length);

    const back = interpolateChartStory(after, before, 1);
    expect(byKey(back, "bar:Mar:Sales")).toBeUndefined();
  });

  it("should give every frame valid element order", () => {
    for (const progress of [0, 0.3, 0.7, 1]) {
      const frame = interpolateChartStory(before, after, progress);
      expect(frame.every((element) => typeof element.index === "string")).toBe(
        true,
      );
    }
  });
});
