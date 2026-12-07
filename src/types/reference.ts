export type SourceType =
  | "article" // peer-reviewed journal article
  | "book" // book or book chapter
  | "dataset" // scientific dataset
  | "map" // ArcGIS map, GIS layer or published map
  | "video" // video or other media
  | "historical" // historical document, archive, newspaper
  | "website" // general web resource
  | "other";

export type ReferenceStatus =
  | "verified" // a group member has checked every field against the original
  | "needs-verification" // details still need to be checked
  | "example"; // format example only — must be deleted or replaced

export interface Reference {
  /** Unique, stable ID used to cite this source elsewhere, e.g. "smith-2019-tambora". */
  id: string;
  /** "Family, Given" strings, in citation order. Use an organisation name if there is no person. */
  authors: string[];
  title: string;
  year?: number | string;
  /** Journal name for articles. */
  journal?: string;
  /** Volume / issue / pages, free text, e.g. "27(2), 230–259". */
  volumeIssuePages?: string;
  /** Publisher, archive, data centre or host organisation. */
  publisher?: string;
  /** DOI without the https://doi.org/ prefix, e.g. "10.1029/2001JD002042". */
  doi?: string;
  url?: string;
  /** Date the URL was accessed (ISO "2026-10-27"), for web sources. */
  accessed?: string;
  type: SourceType;
  notes?: string;
  /** Volcanic events this source relates to (event IDs). */
  eventIds?: string[];
  status: ReferenceStatus;
}
