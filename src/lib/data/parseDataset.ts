import Papa from "papaparse";
import type { DataPoint, DatasetConfig } from "../../types/dataset";
import { isoDateToDecimalYear } from "../events";

export const DEFAULT_MISSING_MARKERS = ["", "na", "n/a", "nan", "null", "-", "--"];

export interface ParseResult {
  points: DataPoint[];
  issues: string[];
  /** TRUE if the file could not be used at all (e.g. a required column is missing). */
  fatal: boolean;
}

/**
 * Reads a time value: a number (1815, 1815.5) or an ISO-style date
 * ("1815", "1815-04", "1815-04-10"). Returns a decimal year or null.
 */
export function parseTimeValue(raw: unknown): number | null {
  if (typeof raw === "number") return Number.isFinite(raw) ? raw : null;
  if (typeof raw !== "string") return null;
  const s = raw.trim();
  if (!s) return null;
  if (/^-?\d+(\.\d+)?$/.test(s)) return Number(s);
  return isoDateToDecimalYear(s);
}

function parseNumber(raw: unknown, missing: Set<string>): { value: number | null; bad: boolean } {
  if (raw === undefined || raw === null) return { value: null, bad: false };
  const s = String(raw).trim();
  if (missing.has(s.toLowerCase())) return { value: null, bad: false };
  const n = Number(s);
  return Number.isFinite(n) ? { value: n, bad: false } : { value: null, bad: true };
}

/**
 * Parses CSV text according to a dataset config. Never throws: problems are
 * returned as human-readable `issues`. Missing values become `null` (never 0).
 */
export function parseDatasetCsv(csvText: string, config: DatasetConfig): ParseResult {
  const issues: string[] = [];
  const parsed = Papa.parse<Record<string, string>>(csvText, {
    header: true,
    skipEmptyLines: "greedy",
    comments: "#",
    transformHeader: (h) => h.trim(),
  });
  for (const e of parsed.errors.slice(0, 5)) issues.push(`CSV row ${(e.row ?? 0) + 2}: ${e.message}`);

  const fields = parsed.meta.fields ?? [];
  const timeColumn = config.dateColumn ?? config.yearColumn ?? "year";
  const valueColumn = config.valueColumn ?? "value";
  const missingCols = [timeColumn, valueColumn, config.lowerColumn, config.upperColumn].filter(
    (c): c is string => !!c && !fields.includes(c),
  );
  if (missingCols.length) {
    issues.push(
      `Missing column(s): ${missingCols.join(", ")}. Found: ${fields.join(", ") || "(none)"}. Check the column names in src/content/datasets.ts.`,
    );
    if (missingCols.includes(timeColumn) || missingCols.includes(valueColumn)) {
      return { points: [], issues, fatal: true };
    }
  }

  const missing = new Set((config.missingValueMarkers ?? DEFAULT_MISSING_MARKERS).map((m) => m.toLowerCase()));
  const byTime = new Map<number, DataPoint>();
  const eventRows: DataPoint[] = [];
  const isEvents = config.chartType === "events";
  let badTimes = 0;
  let badValues = 0;
  let duplicates = 0;

  parsed.data.forEach((row) => {
    const t = parseTimeValue(row[timeColumn]);
    if (t === null || t < -10000 || t > 3000) {
      badTimes++;
      return;
    }
    const v = parseNumber(row[valueColumn], missing);
    if (v.bad) badValues++;
    const point: DataPoint = { t, value: v.value };
    if (config.lowerColumn && fields.includes(config.lowerColumn)) point.lower = parseNumber(row[config.lowerColumn], missing).value;
    if (config.upperColumn && fields.includes(config.upperColumn)) point.upper = parseNumber(row[config.upperColumn], missing).value;
    if (config.labelColumn && fields.includes(config.labelColumn)) point.label = String(row[config.labelColumn] ?? "").trim();
    if (config.uncertaintyColumn && fields.includes(config.uncertaintyColumn))
      point.uncertainty = parseNumber(row[config.uncertaintyColumn], missing).value;
    if (isEvents) {
      eventRows.push(point);
      return;
    }
    if (byTime.has(t)) {
      duplicates++;
      return;
    }
    byTime.set(t, point);
  });

  if (badTimes) issues.push(`${badTimes} row(s) skipped because the year/date could not be read.`);
  if (badValues) issues.push(`${badValues} value(s) were not numbers and are treated as missing.`);
  if (duplicates) issues.push(`${duplicates} duplicate year(s) ignored (first occurrence kept).`);

  const points = (isEvents ? eventRows : [...byTime.values()]).sort((a, b) => a.t - b.t);
  if (!points.length) issues.push("No usable rows were found.");
  return { points, issues, fatal: points.length === 0 };
}

/** First and last time with a non-missing value. */
export function dataCoverage(points: DataPoint[]): [number, number] | null {
  const valid = points.filter((p) => p.value !== null);
  return valid.length ? [valid[0].t, valid[valid.length - 1].t] : null;
}
