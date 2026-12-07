// Tiny helpers that give content files type-checking and editor autocomplete.
// `define…` functions return their argument unchanged.
import type { RegionalImpact, VolcanicEvent, VolcanoOverview } from "../types/event";
import type { Reference } from "../types/reference";
import type { DatasetConfig } from "../types/dataset";
import type { EventMapLayer } from "../types/mapLayer";

export const defineEvent = (event: VolcanicEvent): VolcanicEvent => event;
export const defineReferences = (refs: Reference[]): Reference[] => refs;
export const defineDatasets = (datasets: DatasetConfig[]): DatasetConfig[] => datasets;
export const defineLayers = (layers: EventMapLayer[]): EventMapLayer[] => layers;
export const defineRegionalImpact = (impact: RegionalImpact): RegionalImpact => impact;

/**
 * A clearly labelled PLACEHOLDER regional-impact dot. Replace it with a real
 * entry (see docs/ADDING_REGIONAL_IMPACTS.md) once a student has written and
 * sourced the blurb.
 */
export function placeholderImpact(id: string, locationName: string, latitude: number, longitude: number): RegionalImpact {
  return {
    id,
    title: "Regional impact",
    subtitle: "Placeholder — awaiting student research",
    locationName,
    latitude,
    longitude,
    summary:
      "Placeholder. A student will write a short, cited description of how this eruption affected this place. Nothing about the eruption's effects here is claimed by this placeholder.",
    sourceIds: [],
    status: "demo-placeholder",
  };
}

/**
 * An EMPTY regional-impact dot: a named place on the map with no title, blurb
 * or citations yet. Visitors see "Regional impact information will be added by
 * students." until a student fills in `summary` (see docs/ADDING_REGIONAL_IMPACTS.md).
 */
export function emptyImpact(id: string, eventId: string, locationName: string, latitude: number, longitude: number): RegionalImpact {
  return { id, eventId, locationName, latitude, longitude, summary: "", sourceIds: [], status: "draft" };
}

/** A regional-impact dot with a student-written blurb (summary) and its sources. */
export function writtenImpact(
  id: string,
  locationName: string,
  latitude: number,
  longitude: number,
  summary: string,
  sourceIds: string[],
): RegionalImpact {
  return { id, locationName, latitude, longitude, summary, sourceIds, status: "draft" };
}

/** A clearly labelled PLACEHOLDER overview for an eruption. */
export function placeholderOverview(): VolcanoOverview {
  return {
    description:
      "Placeholder. Students will describe the eruption here: what kind of eruption it was, when and how long it lasted, and how it is known (for example historical accounts or ice-core evidence).",
    climaticImpacts:
      "Placeholder. Students will summarise the broader atmospheric and climatic effects reported in their sources, stating whether evidence is observational, reconstructed or modeled.",
    socialSignificance:
      "Placeholder. Students will explain the eruption's overall social or historical significance, citing sources and noting where links to the eruption are uncertain.",
    sourceIds: [],
    status: "demo-placeholder",
  };
}
