import { describe, expect, it } from "vitest";
import type { DatasetConfig } from "../../types/dataset";
import { dataCoverage, parseDatasetCsv, parseTimeValue } from "./parseDataset";

const config = (over: Partial<DatasetConfig> = {}): DatasetConfig => ({
  id: "t",
  title: "T",
  variable: "v",
  units: "u",
  csvUrl: "content/x.csv",
  temporalResolution: "annual",
  geographicScope: "g",
  classification: "illustrative",
  isDemo: true,
  sourceIds: [],
  description: "",
  color: "#000",
  ...over,
});

describe("parseTimeValue", () => {
  it("accepts numeric years, decimal years and ISO dates", () => {
    expect(parseTimeValue("1815")).toBe(1815);
    expect(parseTimeValue("1815.5")).toBe(1815.5);
    expect(parseTimeValue("1815-07")).toBeCloseTo(1815.54, 2);
    expect(parseTimeValue(" 1815-07-02 ")).toBeCloseTo(1815.5, 1);
  });
  it("rejects text", () => {
    expect(parseTimeValue("summer 1816")).toBeNull();
    expect(parseTimeValue("")).toBeNull();
  });
});

describe("parseDatasetCsv", () => {
  it("parses year/value columns and sorts by time", () => {
    const r = parseDatasetCsv("year,value\n1816,-0.5\n1815,0.1\n", config());
    expect(r.fatal).toBe(false);
    expect(r.points).toEqual([
      { t: 1815, value: 0.1 },
      { t: 1816, value: -0.5 },
    ]);
  });

  it("supports a date column, comments and custom column names", () => {
    const r = parseDatasetCsv("# demo\nwhen,temp\n1815-01,1\n1815-02,2\n", config({ dateColumn: "when", valueColumn: "temp", temporalResolution: "monthly" }));
    expect(r.points.map((p) => p.value)).toEqual([1, 2]);
    expect(r.points[0].t).toBeCloseTo(1815.042, 3);
  });

  it("treats missing markers as null — never as zero", () => {
    const r = parseDatasetCsv("year,value\n1800,\n1801,NA\n1802,NaN\n1803,0\n", config());
    expect(r.points.map((p) => p.value)).toEqual([null, null, null, 0]);
    expect(r.issues).toEqual([]);
  });

  it("flags non-numeric values as missing and reports them", () => {
    const r = parseDatasetCsv("year,value\n1800,abc\n1801,1\n", config());
    expect(r.points[0].value).toBeNull();
    expect(r.issues.join(" ")).toMatch(/not numbers/);
  });

  it("skips rows with unreadable years and reports duplicates", () => {
    const r = parseDatasetCsv("year,value\nabout 1800,1\n1801,1\n1801,2\n", config());
    expect(r.points).toHaveLength(1);
    expect(r.points[0].value).toBe(1);
    expect(r.issues.join(" ")).toMatch(/1 row\(s\) skipped/);
    expect(r.issues.join(" ")).toMatch(/duplicate/);
  });

  it("reads uncertainty bounds when configured", () => {
    const r = parseDatasetCsv("year,value,lo,hi\n1800,1,0.5,1.5\n1801,2,,\n", config({ lowerColumn: "lo", upperColumn: "hi" }));
    expect(r.points[0]).toEqual({ t: 1800, value: 1, lower: 0.5, upper: 1.5 });
    expect(r.points[1]).toEqual({ t: 1801, value: 2, lower: null, upper: null });
  });

  it("fails clearly when a required column is missing", () => {
    const r = parseDatasetCsv("Year,Temp\n1800,1\n", config());
    expect(r.fatal).toBe(true);
    expect(r.issues[0]).toMatch(/Missing column\(s\): year, value/);
  });

  it("handles series with different lengths and coverage independently", () => {
    const a = parseDatasetCsv("year,value\n1750,1\n1900,2\n", config());
    const b = parseDatasetCsv("year,value\n1800,1\n1802,1\n1803,\n", config());
    expect(dataCoverage(a.points)).toEqual([1750, 1900]);
    expect(dataCoverage(b.points)).toEqual([1800, 1802]);
  });
});
