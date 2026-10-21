// Time ranges for the rate history, and how many days back each one goes
export const RANGES = {
  "7D": { days: 7, label: "past week" },
  "1M": { days: 30, label: "past month" },
  "1Y": { days: 365, label: "past year" },
};

// "7D" | "1M" | "1Y". keyof gets the names, typeof gets the type of RANGES
export type Range = keyof typeof RANGES;

export function isRange(value: string): value is Range {
  return value in RANGES;
}

// One day's rate, e.g. { date: "2026-10-20", rate: 0.8917 }
export type HistoryPoint = { date: string; rate: number };

// The first date of a range, as "YYYY-MM-DD" (the format the service uses)
export function getStartDate(range: Range, today: Date): string {
  const start = new Date(today);
  start.setUTCDate(start.getUTCDate() - RANGES[range].days);
  return start.toISOString().slice(0, 10); // "2026-09-20T00:00:00.000Z" -> "2026-09-20"
}

// The parts of Frankfurter's reply that we use, e.g.
// { rates: { "2026-10-13": { "EUR": 0.89381 }, "2026-10-14": { ... } } }
export type HistoryResponse = {
  rates: Record<string, Record<string, number>>;
};

// Turn the service's reply into a list of points, oldest first
export function parseHistory(
  data: HistoryResponse,
  toCurrency: string,
): HistoryPoint[] {
  return Object.entries(data.rates)
    .map(([date, rates]) => ({ date, rate: rates[toCurrency] }))
    .filter((point) => typeof point.rate === "number")
    .sort((a, b) => a.date.localeCompare(b.date));
}

export type HistorySummary = {
  first: number;
  last: number;
  changePercent: number; // e.g. 1.25 means +1.25%
  low: number;
  high: number;
};

// The key numbers for a list of points (null if there aren't enough)
export function summarizeHistory(points: HistoryPoint[]): HistorySummary | null {
  if (points.length < 2) return null;
  const rates = points.map((point) => point.rate);
  const first = rates[0];
  const last = rates[rates.length - 1];
  return {
    first,
    last,
    changePercent: ((last - first) / first) * 100,
    low: Math.min(...rates),
    high: Math.max(...rates),
  };
}
