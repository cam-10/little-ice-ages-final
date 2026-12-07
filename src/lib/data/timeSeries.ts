import type { DataPoint } from "../../types/dataset";

/** Index of the point whose time is closest to t (points must be sorted). */
export function nearestIndex(points: DataPoint[], t: number): number {
  if (!points.length) return -1;
  let lo = 0;
  let hi = points.length - 1;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (points[mid].t <= t) lo = mid;
    else hi = mid;
  }
  return Math.abs(points[lo].t - t) <= Math.abs(points[hi].t - t) ? lo : hi;
}

export type SampleLookup =
  | { kind: "value"; point: DataPoint }
  | { kind: "missing"; point: DataPoint } // a row exists but its value is missing
  | { kind: "none" }; // no sample at this time (outside coverage or between sparse samples)

/**
 * The sample that represents time `t`, WITHOUT interpolation. A sample
 * represents the half-interval to each neighbour, so hovering between two
 * annual points shows whichever year is nearer, and hovering beyond the first
 * or last sample (by more than half an interval) shows "no data".
 */
export function sampleAt(points: DataPoint[], t: number): SampleLookup {
  const i = nearestIndex(points, t);
  if (i < 0) return { kind: "none" };
  const p = points[i];
  const prevGap = i > 0 ? p.t - points[i - 1].t : Infinity;
  const nextGap = i < points.length - 1 ? points[i + 1].t - p.t : Infinity;
  let spacing = Math.min(prevGap, nextGap);
  if (!Number.isFinite(spacing)) spacing = 1;
  const sideGap = t < p.t ? prevGap : nextGap;
  const halfWidth = (Number.isFinite(sideGap) ? sideGap : spacing) / 2;
  if (Math.abs(t - p.t) > halfWidth + 1e-9) return { kind: "none" };
  return p.value === null ? { kind: "missing", point: p } : { kind: "value", point: p };
}

/** Median spacing between consecutive samples. */
export function medianSpacing(points: DataPoint[]): number {
  if (points.length < 2) return 1;
  const diffs = points.slice(1).map((p, i) => p.t - points[i].t).sort((a, b) => a - b);
  return diffs[Math.floor(diffs.length / 2)];
}

/**
 * Splits a series into continuous runs, breaking at missing values and at
 * gaps much longer than the usual sampling interval, so a chart never draws a
 * line across a period without data.
 */
export function continuousRuns(points: DataPoint[], gapFactor = 2.5): DataPoint[][] {
  const runs: DataPoint[][] = [];
  const limit = medianSpacing(points) * gapFactor;
  let current: DataPoint[] = [];
  for (let i = 0; i < points.length; i++) {
    const p = points[i];
    const prev = points[i - 1];
    const gapBreak = prev && p.t - prev.t > limit;
    if (p.value === null || gapBreak) {
      if (current.length) runs.push(current);
      current = [];
    }
    if (p.value !== null) current.push(p);
  }
  if (current.length) runs.push(current);
  return runs;
}

/** Points within [start, end], plus one point either side so lines reach the edge. */
export function visibleSlice(points: DataPoint[], start: number, end: number): DataPoint[] {
  if (!points.length) return [];
  let a = 0;
  while (a < points.length && points[a].t < start) a++;
  let b = points.length - 1;
  while (b >= 0 && points[b].t > end) b--;
  return points.slice(Math.max(0, a - 1), Math.min(points.length, b + 2));
}

/** Y range covering values and uncertainty bounds of visible points, padded by 8 %. */
export function valueExtent(points: DataPoint[], include?: number): [number, number] | null {
  let min = Infinity;
  let max = -Infinity;
  for (const p of points) {
    for (const v of [p.value, p.lower, p.upper]) {
      if (v === null || v === undefined) continue;
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }
  if (include !== undefined && Number.isFinite(min)) {
    min = Math.min(min, include);
    max = Math.max(max, include);
  }
  if (!Number.isFinite(min)) return null;
  if (min === max) return [min - 1, max + 1];
  const pad = (max - min) * 0.08;
  return [min - pad, max + pad];
}

/** Keeps a [start, end] range inside `full` and at least `minSpan` long. */
export function clampDomain(domain: [number, number], full: [number, number], minSpan: number): [number, number] {
  let [a, b] = domain[0] <= domain[1] ? domain : [domain[1], domain[0]];
  const fullSpan = full[1] - full[0];
  const span = Math.min(Math.max(b - a, minSpan), fullSpan);
  const centre = (a + b) / 2;
  a = centre - span / 2;
  b = centre + span / 2;
  if (a < full[0]) {
    a = full[0];
    b = a + span;
  }
  if (b > full[1]) {
    b = full[1];
    a = b - span;
  }
  return [a, b];
}

/** Zoom by `factor` (<1 zooms in) around `centre`. */
export function zoomDomain(
  domain: [number, number],
  factor: number,
  centre: number,
  full: [number, number],
  minSpan: number,
): [number, number] {
  const [a, b] = domain;
  const na = centre - (centre - a) * factor;
  const nb = centre + (b - centre) * factor;
  return clampDomain([na, nb], full, minSpan);
}

/** Shift the range by a fraction of its width (negative = earlier). */
export function panDomain(domain: [number, number], fraction: number, full: [number, number], minSpan: number): [number, number] {
  const shift = (domain[1] - domain[0]) * fraction;
  return clampDomain([domain[0] + shift, domain[1] + shift], full, minSpan);
}
