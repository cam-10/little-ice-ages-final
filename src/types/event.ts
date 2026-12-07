import type { ContentImage, ContentStatus } from "./common";
import type { EventMapLayer } from "./mapLayer";

/**
 * The BIG PICTURE of an eruption: what happened, its broad climatic effects and
 * its overall historical significance. Shown in the map's overview card
 * (preview) and in full under "Read more".
 */
export interface VolcanoOverview {
  /** General description of the eruption. */
  description: string;
  /** Broader atmospheric and climatic impacts. Optional. */
  climaticImpacts?: string;
  /** Overall social or historical significance. Optional. */
  socialSignificance?: string;
  image?: ContentImage;
  /** Sources for the overview. Inline citations like [@id] also work in the text. */
  sourceIds: string[];
  status: ContentStatus;
  /** Students who wrote the overview. */
  authors?: string[];
}

/**
 * A REGIONAL IMPACT: one clickable dot on the map with a short written blurb
 * about what happened in that place. Separate from the overall overview.
 */
export interface RegionalImpact {
  /** Unique ID across the whole site, e.g. "tambora-new-england". */
  id: string;
  /** Optional — defaults to the event it is listed under. If set it must match. */
  eventId?: string;
  /** Optional heading, e.g. "A cold, wet summer". Defaults to "Regional impact". */
  title?: string;
  /** Optional subtitle, e.g. "Summer 1816". */
  subtitle?: string;
  /** Place name shown to visitors, e.g. "New England, United States". */
  locationName: string;
  /** Decimal degrees. North is positive. */
  latitude: number;
  /** Decimal degrees. East is positive, West is negative. */
  longitude: number;
  /**
   * The written blurb. Plain text; separate paragraphs with a blank line.
   * Cite with [@reference-id]. Leave "" until a student writes it — visitors
   * then see "Regional impact information will be added by students."
   */
  summary: string;
  image?: ContentImage;
  sourceIds: string[];
  status: ContentStatus;
  /** Students who wrote the blurb. */
  authors?: string[];
}

/** The kind of section decides its icon and ordering in the "Read more" view. */
export type EventSectionKind =
  | "overview"
  | "mechanisms"
  | "atmosphere"
  | "ocean"
  | "temperature"
  | "social"
  | "interpretive-note"
  | "custom";

/** Optional extra detail sections shown under "Read more", after the overview. */
export interface EventSection {
  id: string;
  kind: EventSectionKind;
  title: string;
  /**
   * Plain text. Separate paragraphs with a blank line. Cite a source inline
   * with [@reference-id]. Lines starting with "- " become bullet lists.
   */
  body: string;
  images?: ContentImage[];
  sourceIds?: string[];
  status: ContentStatus;
  authors?: string[];
}

export interface VolcanicEvent {
  /** Stable unique ID, lowercase-with-dashes, e.g. "tambora-1815". Used in URLs. */
  id: string;
  /** Display name, e.g. "Mount Tambora". */
  name: string;
  /** Short label for the timeline, e.g. "Tambora". */
  shortName?: string;
  /** Eruption year used for timeline position, chart highlighting and snapping. */
  year: number;
  /** Optional ISO dates ("1815-04-05"). */
  startDate?: string;
  endDate?: string;
  /** Optional human-friendly date text, e.g. "April 1815". */
  dateLabel?: string;
  /** Years to shade on the charts around the event, e.g. [1815, 1818]. */
  chartWindow?: [number, number];
  location: {
    /** e.g. "Sumbawa, Indonesia". */
    name: string;
    country?: string;
    latitude: number;
    longitude: number;
  };
  /** Optional map zoom level when the event is selected (default 4). */
  mapZoom?: number;
  /** 2–3 sentence preview shown in the overview card on the map. */
  summary: string;
  summaryStatus: ContentStatus;
  /** The full overall overview (the big picture). */
  overview: VolcanoOverview;
  /** Clickable regional-impact dots for this eruption. */
  regionalImpacts: RegionalImpact[];
  /** Optional extra detail sections (shown under "Read more"). */
  sections?: EventSection[];
  mapLayers: EventMapLayer[];
  /** References that apply to the event as a whole. */
  sourceIds: string[];
}
