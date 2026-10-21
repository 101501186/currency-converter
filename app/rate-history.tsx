"use client";

import { useEffect, useState } from "react";
import { formatRate } from "./lib/format";
import RateChart from "./rate-chart";
import {
  type HistoryPoint,
  RANGES,
  type Range,
  summarizeHistory,
} from "./lib/history";

type RateHistoryProps = {
  fromCurrency: string;
  toCurrency: string;
  historyCurrencies: string[]; // the currencies that have history
};

// What came back from /api/history, labelled with which request it was for
type Loaded =
  | { key: string; points: HistoryPoint[] }
  | { key: string; error: string };

// Shows how the exchange rate between two currencies changed over time
export default function RateHistory({
  fromCurrency,
  toCurrency,
  historyCurrencies,
}: RateHistoryProps) {
  const [range, setRange] = useState<Range>("1M");
  const [loaded, setLoaded] = useState<Loaded | null>(null);

  const isSamePair = fromCurrency === toCurrency;
  const unsupported = [fromCurrency, toCurrency].filter(
    (code) => !historyCurrencies.includes(code),
  );
  const canLoad = !isSamePair && unsupported.length === 0;

  // A label for the request we want right now, e.g. "USD-EUR-1M"
  const key = `${fromCurrency}-${toCurrency}-${range}`;
  // Still loading if what we have is for a different request (or nothing)
  const isLoading = canLoad && loaded?.key !== key;

  // Load the history whenever the currencies or range change
  useEffect(() => {
    if (!canLoad) return;

    // If the user changes currencies before this request finishes, the
    // cleanup below sets this to true, so a slow old answer can't
    // overwrite a newer one
    let ignore = false;
    const params = new URLSearchParams({
      from: fromCurrency,
      to: toCurrency,
      range,
    });

    fetch(`/api/history?${params}`)
      .then(async (response) => {
        const data = await response.json();
        if (ignore) return;
        setLoaded(
          response.ok
            ? { key, points: data.points }
            : { key, error: data.error ?? "Couldn’t load rate history" },
        );
      })
      .catch(() => {
        if (!ignore) setLoaded({ key, error: "Couldn’t reach the server" });
      });

    return () => {
      ignore = true;
    };
  }, [canLoad, fromCurrency, toCurrency, range, key]);

  const points = loaded?.key === key && "points" in loaded ? loaded.points : [];
  const summary = summarizeHistory(points);
  const error = loaded?.key === key && "error" in loaded ? loaded.error : null;

  return (
    <section
      aria-labelledby="history-heading"
      className="mt-6 w-full max-w-lg rounded-3xl border border-border bg-surface p-6 shadow-2xl shadow-black/20 backdrop-blur-xl motion-safe:animate-rise motion-safe:[animation-delay:180ms] sm:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="history-heading" className="text-lg font-semibold">
            Rate history
          </h2>
          <p className="mt-1 font-mono text-sm text-muted">
            {fromCurrency} → {toCurrency}
          </p>
        </div>

        {/* Range buttons. aria-pressed tells screen readers which is chosen */}
        <div
          role="group"
          aria-label="Time range"
          className="flex rounded-full border border-border bg-field p-1"
        >
          {(Object.keys(RANGES) as Range[]).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setRange(option)}
              aria-pressed={option === range}
              className={`rounded-full px-3 py-1 text-sm font-medium transition focus-visible:ring-2 focus-visible:ring-accent focus-visible:outline-none ${
                option === range
                  ? "bg-accent text-on-accent"
                  : "text-muted hover:text-foreground"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        {isSamePair ? (
          <Message>Pick two different currencies to see their history.</Message>
        ) : unsupported.length > 0 ? (
          <Message>
            History is only available for {historyCurrencies.length || "some"}{" "}
            major currencies, and {unsupported.join(" and ")}{" "}
            {unsupported.length === 1 ? "isn’t one of them" : "aren’t among them"}.
          </Message>
        ) : isLoading ? (
          // Same height as the loaded card, so the page doesn't jump
          <div className="h-[22rem] animate-pulse rounded-2xl bg-field motion-reduce:animate-none">
            <span role="status" className="sr-only">
              Loading rate history…
            </span>
          </div>
        ) : error ? (
          <Message>{error}</Message>
        ) : summary ? (
          <div>
            {/* role="status": screen readers announce this when it changes */}
            <div role="status">
              <p className="flex items-baseline gap-3">
                <span
                  className={`font-mono text-3xl font-semibold tabular-nums ${
                    summary.changePercent >= 0 ? "text-accent" : "text-danger"
                  }`}
                >
                  {/* The arrow is sized separately: the number font doesn't
                      include it, so it would otherwise come out too big */}
                  <span aria-hidden="true" className="mr-1.5 align-middle font-sans text-base">
                    {summary.changePercent >= 0 ? "▲" : "▼"}
                  </span>
                  {summary.changePercent >= 0 ? "+" : ""}
                  {summary.changePercent.toFixed(2)}%
                </span>
                <span className="text-sm text-muted">{RANGES[range].label}</span>
              </p>
              <p className="mt-2 font-mono text-sm text-muted tabular-nums">
                {formatRate(summary.first)} → {formatRate(summary.last)}{" "}
                {toCurrency}
              </p>
            </div>

            <RateChart
              // A new key for each request: a fresh chart (and fade-in) each time
              key={key}
              points={points}
              fromCurrency={fromCurrency}
              toCurrency={toCurrency}
              isUp={summary.changePercent >= 0}
              showYear={range === "1Y"}
            />

            <dl className="mt-4 grid grid-cols-2 gap-3">
              <Stat label="Low" value={`${formatRate(summary.low)} ${toCurrency}`} />
              <Stat label="High" value={`${formatRate(summary.high)} ${toCurrency}`} />
            </dl>
          </div>
        ) : (
          <Message>Not enough data for this range yet.</Message>
        )}
      </div>
    </section>
  );
}

function Message({ children }: { children: React.ReactNode }) {
  return (
    // role="status": screen readers announce the message when it appears
    <p
      role="status"
      className="rounded-2xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted"
    >
      {children}
    </p>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-field px-4 py-3">
      <dt className="text-xs tracking-wider text-muted uppercase">{label}</dt>
      <dd className="mt-1 font-mono text-sm tabular-nums">{value}</dd>
    </div>
  );
}
