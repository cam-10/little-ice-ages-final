import type { VolcanicEvent } from "../../types/event";
import type { Reference } from "../../types/reference";
import type { DatasetConfig } from "../../types/dataset";
import type { EventMapLayer, LayerCategory } from "../../types/mapLayer";
import type { RegionalImpact } from "../../types/event";
import { checkLayerConfig } from "../arcgis/layerConfig";
import { citedIds } from "../citations";
import { isExternalUrl } from "../assets";

export interface ValidationIssue {
  level: "error" | "warning";
  /** Where the problem is, e.g. "events › tambora-1815 › mapLayers › tambora-ocean". */
  where: string;
  message: string;
}

export interface ContentInput {
  events: VolcanicEvent[];
  references: Reference[];
  datasets: DatasetConfig[];
  globalLayers: EventMapLayer[];
}

export interface ValidatedContent {
  /** Events that passed validation (with invalid hotspots removed). */
  events: VolcanicEvent[];
  issues: ValidationIssue[];
}

const CATEGORIES: LayerCategory[] = ["volcanic", "social"];
const ID_RE = /^[a-z0-9][a-z0-9-_.]*$/;
const SOURCE_TYPES = ["article", "book", "dataset", "map", "video", "historical", "website", "other"];

const isLat = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= -90 && v <= 90;
const isLon = (v: unknown) => typeof v === "number" && Number.isFinite(v) && v >= -180 && v <= 180;

/** Local asset paths should live under content/ in /public, or be full URLs. */
function checkAssetPath(path: string | undefined, where: string, issues: ValidationIssue[]) {
  if (!path) return;
  if (isExternalUrl(path)) return;
  if (!/^\/?content\//.test(path)) {
    issues.push({
      level: "warning",
      where,
      message: `Asset path "${path}" should start with "content/" (files live in public/content/…).`,
    });
  }
}

/**
 * Checks all site content for missing/duplicate IDs, bad coordinates,
 * unsupported source types, broken cross-references, etc. Never throws.
 * Events with fatal problems are dropped so one bad entry cannot break the site.
 */
export function validateContent(input: ContentInput): ValidatedContent {
  const issues: ValidationIssue[] = [];
  const refIds = new Set<string>();
  const eventIds = new Set<string>();
  const layerIds = new Set<string>();
  const impactIds = new Set<string>();

  // ------------------------------------------------------------ references
  for (const [i, r] of input.references.entries()) {
    const where = `references › ${r?.id || `#${i + 1}`}`;
    if (!r?.id) {
      issues.push({ level: "error", where, message: "Reference is missing an `id`." });
      continue;
    }
    if (refIds.has(r.id)) issues.push({ level: "error", where, message: `Duplicate reference id "${r.id}".` });
    refIds.add(r.id);
    if (!r.title) issues.push({ level: "warning", where, message: "Reference has no title." });
    if (!r.authors?.length) issues.push({ level: "warning", where, message: "Reference has no authors." });
    if (!SOURCE_TYPES.includes(r.type)) issues.push({ level: "warning", where, message: `Unknown source type "${r.type}".` });
    if (r.doi && /^https?:/i.test(r.doi))
      issues.push({ level: "warning", where, message: "Write the DOI without https://doi.org/ (e.g. 10.1029/2001JD002042)." });
  }

  const checkSourceIds = (ids: string[] | undefined, where: string) => {
    for (const id of ids ?? []) {
      if (!refIds.has(id)) issues.push({ level: "warning", where, message: `Cites unknown reference "${id}". Add it to src/content/references.ts.` });
    }
  };

  const checkLayer = (layer: EventMapLayer, where: string) => {
    if (!layer.id) {
      issues.push({ level: "error", where, message: "Map layer is missing an `id`." });
      return;
    }
    if (layerIds.has(layer.id)) issues.push({ level: "error", where, message: `Duplicate map layer id "${layer.id}".` });
    layerIds.add(layer.id);
    if (!CATEGORIES.includes(layer.category))
      issues.push({ level: "error", where, message: `Unknown category "${layer.category}". Use: ${CATEGORIES.join(", ")}.` });
    const problem = checkLayerConfig(layer);
    if (problem) issues.push({ level: "warning", where, message: `${problem} (The layer will show a warning instead of loading.)` });
    if (layer.opacity !== undefined && (layer.opacity < 0 || layer.opacity > 1))
      issues.push({ level: "warning", where, message: "Opacity must be between 0 and 1." });
    if (!layer.classification) issues.push({ level: "warning", where, message: "Add a `classification` (observational / reconstructed / modeled / illustrative)." });
    if ("url" in layer.source) checkAssetPath(layer.source.url, where, issues);
    checkSourceIds(layer.sourceIds, where);
  };

  for (const layer of input.globalLayers) checkLayer(layer, `globalLayers › ${layer.id}`);

  // ------------------------------------------------------------ events
  const validEvents: VolcanicEvent[] = [];
  for (const [i, e] of input.events.entries()) {
    const where = `events › ${e?.id || `#${i + 1}`}`;
    const fatal: string[] = [];
    if (!e?.id) fatal.push("Event is missing an `id`.");
    else if (!ID_RE.test(e.id)) fatal.push(`Event id "${e.id}" should be lowercase letters, numbers and dashes.`);
    else if (eventIds.has(e.id)) fatal.push(`Duplicate event id "${e.id}".`);
    if (!e?.name) fatal.push("Event is missing a `name`.");
    if (typeof e?.year !== "number" || !Number.isInteger(e.year) || e.year < -10000 || e.year > 3000)
      fatal.push(`Invalid year "${e?.year}". Use a whole number such as 1815.`);
    if (!e?.location || !isLat(e.location.latitude) || !isLon(e.location.longitude))
      fatal.push("Invalid location latitude/longitude (latitude −90…90, longitude −180…180).");
    if (fatal.length) {
      for (const message of fatal) issues.push({ level: "error", where, message: `${message} This event is hidden until fixed.` });
      continue;
    }
    eventIds.add(e.id);

    if (!e.summary) issues.push({ level: "warning", where, message: "Event has no summary." });
    if (e.chartWindow && !(e.chartWindow[0] < e.chartWindow[1]))
      issues.push({ level: "warning", where, message: "chartWindow must be [startYear, endYear] with start < end." });
    checkSourceIds(e.sourceIds, where);

    // Overall overview (the big picture)
    const ow = `${where} › overview`;
    if (!e.overview || !e.overview.description) {
      issues.push({ level: "warning", where: ow, message: "Event has no overview description. Add `overview: { description, … }`." });
    } else {
      const o = e.overview;
      checkSourceIds([...(o.sourceIds ?? []), ...citedIds([o.description, o.climaticImpacts, o.socialSignificance].join(" "))], ow);
      checkAssetPath(o.image?.src, ow, issues);
      if (o.image && !o.image.alt) issues.push({ level: "warning", where: ow, message: "Overview image needs alt text." });
    }

    const sectionIds = new Set<string>();
    for (const s of e.sections ?? []) {
      const sw = `${where} › sections › ${s.id}`;
      if (!s.id) issues.push({ level: "warning", where: sw, message: "Section is missing an `id`." });
      else if (sectionIds.has(s.id)) issues.push({ level: "warning", where: sw, message: `Duplicate section id "${s.id}".` });
      sectionIds.add(s.id);
      checkSourceIds([...(s.sourceIds ?? []), ...citedIds(s.body ?? "")], sw);
      for (const img of s.images ?? []) {
        checkAssetPath(img.src, sw, issues);
        if (!img.alt) issues.push({ level: "warning", where: sw, message: `Image "${img.src}" needs alt text.` });
      }
    }

    for (const layer of e.mapLayers ?? []) checkLayer(layer, `${where} › mapLayers › ${layer.id}`);

    // Regional-impact dots
    const impacts: RegionalImpact[] = [];
    for (const r of e.regionalImpacts ?? []) {
      const rw = `${where} › regionalImpacts › ${r.id}`;
      if (!r.id) {
        issues.push({ level: "error", where: rw, message: "Regional impact is missing an `id`; it is hidden." });
        continue;
      }
      if (impactIds.has(r.id)) {
        issues.push({ level: "error", where: rw, message: `Duplicate regional impact id "${r.id}"; the duplicate is hidden.` });
        continue;
      }
      if (!isLat(r.latitude) || !isLon(r.longitude)) {
        issues.push({ level: "error", where: rw, message: "Invalid latitude/longitude; the dot is hidden." });
        continue;
      }
      if (r.eventId && r.eventId !== e.id)
        issues.push({ level: "warning", where: rw, message: `eventId "${r.eventId}" does not match the event it is listed under ("${e.id}").` });
      if (!r.locationName) issues.push({ level: "warning", where: rw, message: "Regional impact needs a `locationName`." });
      // An empty `summary` is allowed: the dot waits for a student to write its blurb.
      checkSourceIds([...(r.sourceIds ?? []), ...citedIds(r.summary ?? "")], rw);
      checkAssetPath(r.image?.src, rw, issues);
      impactIds.add(r.id);
      impacts.push(r);
    }
    validEvents.push({ ...e, sections: e.sections ?? [], mapLayers: e.mapLayers ?? [], regionalImpacts: impacts, sourceIds: e.sourceIds ?? [] });
  }

  // Reference → event links
  for (const r of input.references) {
    for (const id of r.eventIds ?? []) {
      if (!eventIds.has(id)) issues.push({ level: "warning", where: `references › ${r.id}`, message: `Linked to unknown event "${id}".` });
    }
  }

  // ------------------------------------------------------------ datasets
  const datasetIds = new Set<string>();
  for (const d of input.datasets) {
    const where = `datasets › ${d.id}`;
    if (!d.id) issues.push({ level: "error", where, message: "Dataset is missing an `id`." });
    else if (datasetIds.has(d.id)) issues.push({ level: "error", where, message: `Duplicate dataset id "${d.id}".` });
    datasetIds.add(d.id);
    if (!d.csvUrl) issues.push({ level: "error", where, message: "Dataset needs a `csvUrl`." });
    checkAssetPath(d.csvUrl, where, issues);
    if (!d.units) issues.push({ level: "warning", where, message: "Dataset has no units." });
    if (!d.isDemo && d.classification === "illustrative")
      issues.push({ level: "warning", where, message: "isDemo is false but classification is still 'illustrative'." });
    checkSourceIds(d.sourceIds, where);
  }

  return { events: validEvents, issues };
}
