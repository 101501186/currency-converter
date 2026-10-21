"use client";

import { useId, useState } from "react";
import {
  getChartCoords,
  getValueY,
  nearestIndex,
  toAreaPath,
  toLinePath,
} from "./lib/chart";
import { formatRate, formatShortDate } from "./lib/format";
import type { HistoryPoint } from "./lib/history";

type RateChartProps = {
  points: HistoryPoint[]; // at least 2, oldest first
  fromCurrency: string;
  toCurrency: string;
  isUp: boolean; // green if the rate went up, red if it went down
  showYear: boolean; // include the year in dates (for the 1Y range)
};

// The SVG's own drawing size. It's stretched to fit the real space, so
// these just set the shape's proportions
const WIDTH = 600;
const HEIGHT = 200;

// A line chart of the rate over time. Hover, touch, or use the arrow keys
// to see the rate on a particular day
export default function RateChart({
  points,
  fromCurrency,
  toCurrency,
  isUp,
  showYear,
}: RateChartProps) {
  // Which point is being looked at (null = none)
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  // Only read days aloud when moving with the keyboard. Reading every
  // mouse movement would flood screen reader users with speech
  const [usingKeyboard, setUsingKeyboard] = useState(false);

  // A unique id for the gradient, in case there's ever more than one chart.
  // useId's ids contain symbols that SVG's url(#...) can't handle, so remove them
  const gradientId = `chart-fill-${useId().replace(/[^a-zA-Z0-9]/g, "")}`;

  const coords = getChartCoords(points);
  const first = points[0];
  const last = points[points.length - 1];
  // Where the starting rate sits, for the dashed comparison line
  const startY = getValueY(points, first.rate);

  const active =
    activeIndex === null
      ? null
      : { point: points[activeIndex], coord: coords[activeIndex] };

  const describe = (point: HistoryPoint) =>
    `${formatShortDate(point.date, true)}: 1 ${fromCurrency} = ${formatRate(point.rate)} ${toCurrency}`;

  // Mouse or finger position -> nearest day
  function handlePointer(event: React.PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    setActiveIndex(nearestIndex(x, points.length));
    setUsingKeyboard(false);
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
    const lastIndex = points.length - 1;
    const current = activeIndex ?? lastIndex;
    const moves: Record<string, number> = {
      ArrowLeft: Math.max(current - 1, 0),
      ArrowRight: Math.min(current + 1, lastIndex),
      Home: 0,
      End: lastIndex,
    };
    if (event.key in moves) {
      event.preventDefault(); // stop the page scrolling
      setActiveIndex(moves[event.key]);
      setUsingKeyboard(true);
    } else if (event.key === "Escape") {
      setActiveIndex(null);
    }
  }

  // Keep the tooltip on screen near the edges: line it up with its left
  // edge at the start of the chart and its right edge at the end
  const tooltipShift = !active
    ? ""
    : active.coord.x < 0.2
      ? "translateX(0)"
      : active.coord.x > 0.8
        ? "translateX(-100%)"
        : "translateX(-50%)";

  return (
    <div className="mt-5 motion-safe:animate-fade">
      <div
        // The chart is one focusable "image" with a text description, so
        // screen readers get a summary instead of hundreds of points
        role="img"
        aria-label={`Line chart of ${fromCurrency} to ${toCurrency}: from ${formatRate(first.rate)} on ${formatShortDate(first.date, true)} to ${formatRate(last.rate)} on ${formatShortDate(last.date, true)}. Use the arrow keys to read each day.`}
        tabIndex={0}
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
        // Touch screens send "pointer leave" as soon as the finger lifts,
        // which would hide the tooltip straight away. So only hide it for a
        // mouse. On touch, it stays until you tap elsewhere (onBlur)
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") setActiveIndex(null);
        }}
        onKeyDown={handleKeyDown}
        onBlur={() => setActiveIndex(null)}
        // touch-pan-y: a finger dragging sideways reads the chart, while
        // dragging up and down still scrolls the page
        className={`relative h-48 cursor-crosshair touch-pan-y rounded-xl outline-none select-none focus-visible:ring-2 focus-visible:ring-accent ${
          isUp ? "text-accent" : "text-danger"
        }`}
      >
        <svg
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          // Stretch to fill the box, whatever its width
          preserveAspectRatio="none"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full overflow-visible"
        >
          <defs>
            {/* Fades from see-through colour at the top to nothing at the bottom */}
            <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.3" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Dashed line at the starting rate: above it = up, below = down */}
          <line
            x1="0"
            x2={WIDTH}
            y1={startY * HEIGHT}
            y2={startY * HEIGHT}
            stroke="currentColor"
            strokeOpacity="0.35"
            strokeDasharray="4 5"
            // Keeps lines the same thickness however much the SVG is stretched
            vectorEffect="non-scaling-stroke"
          />

          <path d={toAreaPath(coords, WIDTH, HEIGHT)} fill={`url(#${gradientId})`} />

          <path
            d={toLinePath(coords, WIDTH, HEIGHT)}
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            className="drop-shadow-[0_0_6px_currentColor]"
          />
        </svg>

        {/* The hover marker is normal HTML on top of the SVG, positioned with
            percentages, so the dot stays round when the SVG is stretched */}
        {active && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 w-px bg-current opacity-30"
              style={{ left: `${active.coord.x * 100}%` }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-surface-raised bg-current shadow-[0_0_12px_currentColor]"
              style={{
                left: `${active.coord.x * 100}%`,
                top: `${active.coord.y * 100}%`,
              }}
            />
            <div
              aria-hidden="true"
              // Show the tooltip at the bottom when the point is in the top
              // half, and at the top otherwise, so it never covers the point
              className={`pointer-events-none absolute ${
                active.coord.y < 0.5 ? "bottom-0" : "-top-2"
              } rounded-lg border border-border bg-surface-raised px-3 py-1.5 whitespace-nowrap shadow-lg`}
              style={{ left: `${active.coord.x * 100}%`, transform: tooltipShift }}
            >
              <span className="block text-xs text-muted">
                {formatShortDate(active.point.date, true)}
              </span>
              <span className="block font-mono text-sm font-semibold text-foreground tabular-nums">
                {formatRate(active.point.rate)} {toCurrency}
              </span>
            </div>
          </>
        )}
      </div>

      {/* First and last dates under the chart */}
      <div
        aria-hidden="true"
        className="mt-2 flex justify-between font-mono text-xs text-muted"
      >
        <span>{formatShortDate(first.date, showYear)}</span>
        <span>{formatShortDate(last.date, showYear)}</span>
      </div>

      {/* Reads out the selected day for screen reader users using the keys */}
      <p className="sr-only" aria-live="polite">
        {active && usingKeyboard ? describe(active.point) : ""}
      </p>
    </div>
  );
}
