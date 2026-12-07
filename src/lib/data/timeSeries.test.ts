import { describe, expect, it } from "vitest";
import type { DataPoint } from "../../types/dataset";
import { clampDomain, continuousRuns, panDomain, sampleAt, zoomDomain } from "./timeSeries";

const annual: DataPoint[] = [
  { t: 1800, value: 1 },
  { t: 1801, value: 2 },
  { t: 1802, value: null },
  { t: 1803, value: 4 },
];

describe("sampleAt (hover values)", () => {
  it("returns the nearest sample without interpolating", () => {
    const s = sampleAt(annual, 1800.4);
    expect(s.kind).toBe("value");
    expect(s.kind === "value" && s.point.value).toBe(1);
    const s2 = sampleAt(annual, 1800.6);
    expect(s2.kind === "value" && s2.point.value).toBe(2);
  });
  it("reports a missing value as missing, not zero", () => {
    expect(sampleAt(annual, 1802).kind).toBe("missing");
  });
  it("returns no sample outside the data coverage", () => {
    expect(sampleAt(annual, 1790).kind).toBe("none");
    expect(sampleAt(annual, 1803.6).kind).toBe("none");
    expect(sampleAt([], 1800).kind).toBe("none");
  });
  it("respects irregular spacing", () => {
    const sparse: DataPoint[] = [
      { t: 1800, value: 1 },
      { t: 1810, value: 2 },
      { t: 1811, value: 3 },
    ];
    expect(sampleAt(sparse, 1804).kind).toBe("value"); // within half of the 10-year gap
    expect(sampleAt(sparse, 1811.4).kind).toBe("value");
    expect(sampleAt(sparse, 1811.6).kind).toBe("none");
  });
});

describe("continuousRuns (line drawing)", () => {
  it("breaks lines at missing values", () => {
    const runs = continuousRuns(annual);
    expect(runs.map((r) => r.map((p) => p.t))).toEqual([[1800, 1801], [1803]]);
  });
  it("breaks lines at long gaps without rows", () => {
    const pts: DataPoint[] = [1800, 1801, 1802, 1810, 1811].map((t) => ({ t, value: 1 }));
    expect(continuousRuns(pts)).toHaveLength(2);
  });
});

describe("shared chart range", () => {
  const full: [number, number] = [1760, 1910];
  it("keeps zoom ranges inside the full range and above the minimum span", () => {
    expect(clampDomain([1700, 1780], full, 6)).toEqual([1760, 1840]);
    expect(clampDomain([1815, 1816], full, 6)).toEqual([1812.5, 1818.5]);
    expect(clampDomain([1900, 1800], full, 6)).toEqual([1800, 1900]);
  });
  it("zooms around a centre and pans", () => {
    expect(zoomDomain([1760, 1910], 0.5, 1815, full, 6)).toEqual([1787.5, 1862.5]);
    expect(panDomain([1800, 1850], -0.5, full, 6)).toEqual([1775, 1825]);
    expect(panDomain([1800, 1850], -5, full, 6)).toEqual([1760, 1810]);
  });
});
