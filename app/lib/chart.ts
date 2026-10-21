import type { HistoryPoint } from "./history";

// A position on the chart as fractions of its size: x from 0 (left) to 1
// (right), y from 0 (top) to 1 (bottom). Fractions work at any chart size
export type ChartCoord = { x: number; y: number };

// Space kept empty above the highest and below the lowest point (10%),
// so the line never touches the edges
const PADDING = 0.1;

// Work out where each point goes on the chart
export function getChartCoords(points: HistoryPoint[]): ChartCoord[] {
  if (points.length === 0) return [];
  const rates = points.map((point) => point.rate);
  const low = Math.min(...rates);
  const high = Math.max(...rates);
  const spread = high - low;

  return points.map((point, index) => ({
    // Spread the points evenly from left to right
    x: points.length === 1 ? 0.5 : index / (points.length - 1),
    // Higher rate = nearer the top. If every rate is the same, use the middle
    y:
      spread === 0
        ? 0.5
        : PADDING + (1 - (point.rate - low) / spread) * (1 - 2 * PADDING),
  }));
}

// Where a value (e.g. the starting rate) sits vertically on the same scale
export function getValueY(points: HistoryPoint[], value: number): number {
  const rates = points.map((point) => point.rate);
  const low = Math.min(...rates);
  const spread = Math.max(...rates) - low;
  if (spread === 0) return 0.5;
  return PADDING + (1 - (value - low) / spread) * (1 - 2 * PADDING);
}

// SVG path for the line: "M" moves to the first point, "L" draws a line to
// each next one. Numbers are rounded to keep the path short
export function toLinePath(coords: ChartCoord[], width: number, height: number) {
  return coords
    .map((coord, index) => {
      const command = index === 0 ? "M" : "L";
      return `${command}${round(coord.x * width)},${round(coord.y * height)}`;
    })
    .join(" ");
}

// SVG path for the shaded area: the line, then down to the bottom right
// corner, across to the bottom left, and "Z" closes the shape
export function toAreaPath(coords: ChartCoord[], width: number, height: number) {
  if (coords.length === 0) return "";
  const first = coords[0];
  const last = coords[coords.length - 1];
  return (
    `${toLinePath(coords, width, height)} ` +
    `L${round(last.x * width)},${height} L${round(first.x * width)},${height} Z`
  );
}

// Which point is nearest to a horizontal position (0 to 1) on the chart
export function nearestIndex(x: number, count: number): number {
  if (count <= 1) return 0;
  const index = Math.round(x * (count - 1));
  return Math.min(Math.max(index, 0), count - 1);
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}
