import type { DataClassification } from "./common";

export type TemporalResolution = "monthly" | "seasonal" | "annual" | "decadal" | "irregular";

export interface DatasetConfig {
  /** Unique ID, e.g. "nh-temperature". */
  id: string;
  /** Panel title, e.g. "Northern Hemisphere temperature". */
  title: string;
  /** What exactly is plotted, e.g. "Northern Hemisphere mean surface temperature anomaly". */
  variable: string;
  /** Unit label shown on the axis, e.g. "W/m²" or "°C anomaly". */
  units: string;
  /** CSV file in /public, e.g. "content/datasets/nh-temperature-mann-jones-2003.csv". */
  csvUrl: string;
  /** Column holding a numeric year (1815 or 1815.5). Default "year". */
  yearColumn?: string;
  /** Alternatively a date column ("1815", "1815-04", "1815-04-10"). Used if present. */
  dateColumn?: string;
  /** Column holding the value. Default "value". */
  valueColumn?: string;
  /** Optional uncertainty bound columns. */
  lowerColumn?: string;
  upperColumn?: string;
  /** Cell values meaning "missing". Default: empty, NA, N/A, NaN, null, -, --. */
  missingValueMarkers?: string[];
  temporalResolution: TemporalResolution;
  /** e.g. "Global", "Northern Hemisphere (extratropical land)". */
  geographicScope: string;
  classification: DataClassification;
  /** TRUE for the illustrative demo files. Shows a persistent warning. */
  isDemo: boolean;
  sourceIds: string[];
  /** Explanation shown by the panel's "What does this show?" button. */
  description: string;
  notes?: string;
  /** Line colour (CSS). */
  color: string;
  /** Optional fixed y-axis range [min, max]; otherwise fitted to visible data. */
  yDomain?: [number, number];
  /** Draw a dashed reference line at this value (e.g. 0 for anomalies). */
  referenceValue?: number;
  /** Short label drawn on the reference line, e.g. "1961–1990 average". */
  referenceLabel?: string;
  /**
   * One plain-language line under the panel title. Wording comes from the group;
   * until it is set, a marked placeholder is shown.
   */
  caption?: string;
  /**
   * "line" (default): a continuous time series.
   * "events": one row per event (e.g. eruptions), drawn as vertical bars from
   * zero. Rows sharing a year are all kept.
   */
  chartType?: "line" | "events";
  /** Optional text column shown in the hover readout (e.g. the volcano name). */
  labelColumn?: string;
  /** Optional ± uncertainty column shown in the hover readout. */
  uncertaintyColumn?: string;
}

/** One sample. `t` is a decimal year (1815.25 ≈ April 1815). */
export interface DataPoint {
  t: number;
  /** null = missing value (not zero!). */
  value: number | null;
  lower?: number | null;
  upper?: number | null;
  /** From `labelColumn`, if configured. */
  label?: string;
  /** From `uncertaintyColumn`, if configured. */
  uncertainty?: number | null;
}

export interface LoadedDataset {
  config: DatasetConfig;
  points: DataPoint[];
  /** Problems found while parsing (bad rows, missing columns…). */
  issues: string[];
  /** First/last year with a valid value, or null if none. */
  coverage: [number, number] | null;
  status: "loading" | "ready" | "error";
}
