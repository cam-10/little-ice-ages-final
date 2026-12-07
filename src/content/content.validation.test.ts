// CONTENT CHECK — run with:  npm run validate
// Checks the real site content: IDs, coordinates, references, and that every
// local file referenced by the content actually exists in /public.
import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { contentIssues, datasets, events, explorerSettings, globalLayers, introVideo } from "./index";
import { isExternalUrl } from "../lib/assets";
import { parseDatasetCsv } from "../lib/data/parseDataset";

const publicPath = (p: string) => resolve(__dirname, "../../public", p.replace(/^\/+/, ""));

function localAssetPaths(): { where: string; path: string }[] {
  const out: { where: string; path: string }[] = [];
  const add = (where: string, path?: string) => path && !isExternalUrl(path) && out.push({ where, path });
  for (const e of events) {
    add(`${e.id} overview image`, e.overview?.image?.src);
    for (const s of e.sections ?? []) for (const img of s.images ?? []) add(`${e.id}/${s.id} image`, img.src);
    for (const l of e.mapLayers) if ("url" in l.source) add(`${e.id}/${l.id}`, l.source.url);
    for (const r of e.regionalImpacts) add(`${e.id}/${r.id} image`, r.image?.src);
  }
  for (const l of globalLayers) if ("url" in l.source) add(`global/${l.id}`, l.source.url);
  for (const d of datasets) add(`dataset/${d.id}`, d.csvUrl);
  if (introVideo.video.type === "file") add("intro video", introVideo.video.src);
  add("intro video poster", introVideo.poster);
  add("intro video transcript", introVideo.transcriptUrl);
  for (const c of introVideo.captions ?? []) add("intro video captions", c.src);
  return out;
}

describe("site content", () => {
  it("has no validation errors", () => {
    const errors = contentIssues.filter((i) => i.level === "error");
    expect(errors, errors.map((e) => `${e.where}: ${e.message}`).join("\n")).toEqual([]);
  });

  // Overviews that have not been written yet (e.g. the joint Komagatake/Parker
  // overview) are reported in the Content check panel but are allowed here.
  it("has no warnings other than overviews still to be written", () => {
    const notWrittenYet = /no summary|no overview description/;
    const warnings = contentIssues.filter((i) => i.level === "warning" && !notWrittenYet.test(i.message));
    expect(warnings, warnings.map((e) => `${e.where}: ${e.message}`).join("\n")).toEqual([]);
  });

  it("has the six exhibit eruptions in chronological order, all inside the time range", () => {
    expect(events.map((e) => e.id)).toEqual(["samalas-1257", "huaynaputina-1600", "komagatake-1640", "parker-1641", "laki-1783", "tambora-1815"]);
    const [start, end] = explorerSettings.timeRange;
    for (const e of events) expect(e.year > start && e.year < end, e.id).toBe(true);
  });

  it("gives every event at least one regional-impact dot", () => {
    for (const e of events) expect(e.regionalImpacts.length, e.id).toBeGreaterThan(0);
  });

  it("references only files that exist in public/", () => {
    const missing = localAssetPaths().filter((a) => !existsSync(publicPath(a.path)));
    expect(missing.map((m) => `${m.where}: public/${m.path}`)).toEqual([]);
  });

  it("configures the intro video correctly", () => {
    const v = introVideo.video;
    if (v.type === "youtube") expect(v.videoId, "Use the 11-character YouTube ID, not the URL").toMatch(/^[\w-]{11}$/);
    if (v.type === "file") expect(v.src, "Use an .mp4 or .webm file").toMatch(/\.(mp4|webm)$/i);
  });

  it("has dataset CSV files that parse with the configured columns", () => {
    for (const d of datasets) {
      const result = parseDatasetCsv(readFileSync(publicPath(d.csvUrl), "utf8"), d);
      expect(result.fatal, `${d.id}: ${result.issues.join("; ")}`).toBe(false);
      expect(result.points.length, d.id).toBeGreaterThan(1);
    }
  });
});
