import { cacheLife } from "next/cache";
import {
  getStartDate,
  type HistoryPoint,
  type HistoryResponse,
  parseHistory,
  type Range,
} from "./history";

// Frankfurter: free historical rates (from the European Central Bank)
const HISTORY_URL = "https://api.frankfurter.dev/v1";

// The currency codes Frankfurter has history for (about 30)
export async function getHistoryCurrencies(): Promise<string[]> {
  "use cache";
  cacheLife("days"); // this list almost never changes

  const response = await fetch(`${HISTORY_URL}/currencies`);
  if (!response.ok) {
    throw new Error(`Could not load history currencies (status ${response.status})`);
  }
  const data: Record<string, string> = await response.json();
  return Object.keys(data);
}

// Daily rates for one pair of currencies over a range, oldest first
export async function getHistory(
  from: string,
  to: string,
  range: Range,
): Promise<HistoryPoint[]> {
  "use cache";
  cacheLife("hours"); // new rates arrive once a day

  // "2026-09-20.." means "from 20 Sep 2026 up to the latest day"
  const start = getStartDate(range, new Date());
  const response = await fetch(
    `${HISTORY_URL}/${start}..?base=${from}&symbols=${to}`,
  );
  if (!response.ok) {
    throw new Error(`Could not load rate history (status ${response.status})`);
  }
  const data: HistoryResponse = await response.json();
  return parseHistory(data, to);
}
