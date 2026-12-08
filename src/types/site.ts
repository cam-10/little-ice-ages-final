import type { LayerCategory } from "./mapLayer";

export interface Contributor {
  id: string;
  name: string;
  /** Optional: what they worked on, e.g. "Maps — ocean circulation" or "Video — New England". */
  role?: string;
  /** Optional short bio or note. */
  bio?: string;
  /** Optional photo path. */
  photo?: string;
  /** Event IDs this person contributed to. */
  eventIds?: string[];
  /** TRUE while the entry is still a placeholder. */
  placeholder?: boolean;
}

export interface SiteInfo {
  title: string;
  tagline: string;
  course: string;
  institution: string;
  semester: string;
  instructor: string;
  /** Short attribution line in the footer. */
  attribution: string;
  /** TRUE while the course details above are placeholders. */
  placeholder: boolean;
}

export interface LayerCategoryInfo {
  id: LayerCategory;
  label: string;
  /** One-paragraph explanation shown by the ⓘ button in the layer panel. */
  description: string;
  /** Accent colour used for the toggle and legend chips. */
  color: string;
  /** Draw order: lower numbers are drawn first (underneath). */
  drawOrder: number;
}
