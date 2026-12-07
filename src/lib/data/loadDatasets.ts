import type { DatasetConfig, LoadedDataset } from "../../types/dataset";
import { assetUrl } from "../assets";
import { dataCoverage, parseDatasetCsv } from "./parseDataset";

/** Fetches and parses one dataset. Never throws. */
export async function loadDataset(config: DatasetConfig, signal?: AbortSignal): Promise<LoadedDataset> {
  try {
    const res = await fetch(assetUrl(config.csvUrl), { signal });
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${config.csvUrl}`);
    const text = await res.text();
    if (/^\s*<!doctype html/i.test(text)) {
      throw new Error(`File not found: ${config.csvUrl} (the server returned a web page instead of CSV).`);
    }
    const result = parseDatasetCsv(text, config);
    return {
      config,
      points: result.points,
      issues: result.issues,
      coverage: dataCoverage(result.points),
      status: result.fatal ? "error" : "ready",
    };
  } catch (err) {
    if ((err as Error).name === "AbortError") throw err;
    return { config, points: [], issues: [(err as Error).message], coverage: null, status: "error" };
  }
}
