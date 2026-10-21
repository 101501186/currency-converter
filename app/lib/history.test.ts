import { describe, expect, it } from "vitest";
import {
  getStartDate,
  isRange,
  parseHistory,
  summarizeHistory,
} from "./history";

describe("isRange", () => {
  it("accepts the three ranges and nothing else", () => {
    expect(isRange("7D")).toBe(true);
    expect(isRange("1M")).toBe(true);
    expect(isRange("1Y")).toBe(true);
    expect(isRange("5Y")).toBe(false);
    expect(isRange("")).toBe(false);
  });
});

describe("getStartDate", () => {
  const today = new Date("2026-10-20T15:30:00Z");

  it("goes back the right number of days", () => {
    expect(getStartDate("7D", today)).toBe("2026-10-13");
    expect(getStartDate("1M", today)).toBe("2026-09-20");
    expect(getStartDate("1Y", today)).toBe("2025-10-20");
  });

  it("doesn't change the date it was given", () => {
    getStartDate("1Y", today);
    expect(today.toISOString()).toBe("2026-10-20T15:30:00.000Z");
  });
});

describe("parseHistory", () => {
  it("makes a list of points, oldest first", () => {
    const data = {
      rates: {
        "2026-10-14": { EUR: 0.89326 },
        "2026-10-13": { EUR: 0.89381 },
      },
    };
    expect(parseHistory(data, "EUR")).toEqual([
      { date: "2026-10-13", rate: 0.89381 },
      { date: "2026-10-14", rate: 0.89326 },
    ]);
  });

  it("skips days that are missing the currency", () => {
    const data = { rates: { "2026-10-13": { EUR: 0.9 }, "2026-10-14": {} } };
    expect(parseHistory(data, "EUR")).toEqual([{ date: "2026-10-13", rate: 0.9 }]);
  });
});

describe("summarizeHistory", () => {
  it("works out the change, low and high", () => {
    const summary = summarizeHistory([
      { date: "2026-10-13", rate: 2 },
      { date: "2026-10-14", rate: 1.5 },
      { date: "2026-10-15", rate: 2.5 },
    ]);
    expect(summary).toEqual({
      first: 2,
      last: 2.5,
      changePercent: 25,
      low: 1.5,
      high: 2.5,
    });
  });

  it("gives a negative change when the rate went down", () => {
    const summary = summarizeHistory([
      { date: "2026-10-13", rate: 4 },
      { date: "2026-10-14", rate: 3 },
    ]);
    expect(summary?.changePercent).toBe(-25);
  });

  it("needs at least two points", () => {
    expect(summarizeHistory([])).toBeNull();
    expect(summarizeHistory([{ date: "2026-10-13", rate: 1 }])).toBeNull();
  });
});
