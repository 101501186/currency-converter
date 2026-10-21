import { describe, expect, it } from "vitest";
import {
  getChartCoords,
  getValueY,
  nearestIndex,
  toAreaPath,
  toLinePath,
} from "./chart";

const points = [
  { date: "2026-10-13", rate: 1 },
  { date: "2026-10-14", rate: 3 },
  { date: "2026-10-15", rate: 2 },
];

describe("getChartCoords", () => {
  it("spreads points from left to right", () => {
    expect(getChartCoords(points).map((c) => c.x)).toEqual([0, 0.5, 1]);
  });

  it("puts the highest rate near the top and the lowest near the bottom", () => {
    const ys = getChartCoords(points).map((c) => c.y);
    expect(ys[1]).toBeCloseTo(0.1); // rate 3, the highest
    expect(ys[0]).toBeCloseTo(0.9); // rate 1, the lowest
    expect(ys[2]).toBeCloseTo(0.5); // rate 2, halfway
  });

  it("draws a flat line in the middle when the rate never changes", () => {
    const flat = [
      { date: "2026-10-13", rate: 5 },
      { date: "2026-10-14", rate: 5 },
    ];
    expect(getChartCoords(flat).map((c) => c.y)).toEqual([0.5, 0.5]);
  });

  it("handles no points and one point", () => {
    expect(getChartCoords([])).toEqual([]);
    expect(getChartCoords([points[0]])).toEqual([{ x: 0.5, y: 0.5 }]);
  });
});

describe("getValueY", () => {
  it("uses the same scale as the points", () => {
    expect(getValueY(points, 2)).toBeCloseTo(0.5);
    expect(getValueY(points, 3)).toBeCloseTo(0.1);
  });
});

describe("toLinePath and toAreaPath", () => {
  const coords = [
    { x: 0, y: 0.5 },
    { x: 1, y: 0.25 },
  ];

  it("makes an SVG line path", () => {
    expect(toLinePath(coords, 200, 100)).toBe("M0,50 L200,25");
  });

  it("closes the area along the bottom", () => {
    expect(toAreaPath(coords, 200, 100)).toBe("M0,50 L200,25 L200,100 L0,100 Z");
  });
});

describe("nearestIndex", () => {
  it("finds the closest point to a position", () => {
    expect(nearestIndex(0, 5)).toBe(0);
    expect(nearestIndex(0.49, 5)).toBe(2);
    expect(nearestIndex(1, 5)).toBe(4);
  });

  it("stays inside the list even for positions off the edge", () => {
    expect(nearestIndex(-0.2, 5)).toBe(0);
    expect(nearestIndex(1.3, 5)).toBe(4);
  });
});
