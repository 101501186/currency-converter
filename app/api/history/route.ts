import type { NextRequest } from "next/server";
import { isRange } from "../../lib/history";
import { getHistory } from "../../lib/history-server";

// A currency code is exactly 3 capital letters, e.g. "USD"
const CURRENCY_CODE = /^[A-Z]{3}$/;

// GET /api/history?from=USD&to=EUR&range=1M
// Returns { points: [{ date, rate }, ...] } or { error: "..." }
export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const range = params.get("range") ?? "";

  // Never trust what the browser sends: check it before using it
  if (!CURRENCY_CODE.test(from) || !CURRENCY_CODE.test(to) || from === to) {
    return Response.json(
      { error: "from and to must be two different currency codes" },
      { status: 400 }, // 400 = "your request was wrong"
    );
  }
  if (!isRange(range)) {
    return Response.json({ error: "range must be 7D, 1M or 1Y" }, { status: 400 });
  }

  try {
    const points = await getHistory(from, to, range);
    return Response.json({ points });
  } catch {
    return Response.json(
      { error: "Couldn't load rate history for these currencies" },
      { status: 502 }, // 502 = "a service we rely on failed"
    );
  }
}
