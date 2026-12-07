/**
 * How a piece of data or a map was produced. Shown to visitors as a badge so
 * they can tell measurements apart from reconstructions, model output and
 * illustrative demo material.
 */
export type DataClassification =
  | "observational" // direct instrumental or documentary measurement
  | "reconstructed" // inferred from proxies (ice cores, tree rings, …)
  | "modeled" // output of a climate or transport model
  | "illustrative"; // demo / teaching graphic — not data

/** Editorial status of a piece of student content. */
export type ContentStatus =
  | "demo-placeholder" // placeholder text written for the demo; must be replaced
  | "draft" // student draft awaiting group review
  | "reviewed"; // checked by the group and ready to present

/** An image with accessibility text, caption and attribution. */
export interface ContentImage {
  /** Path inside /public (e.g. "content/events/laki/images/fissure.jpg") or a full https:// URL. */
  src: string;
  /** Describe the image for screen-reader users. Required. */
  alt: string;
  caption?: string;
  credit?: string;
  sourceIds?: string[];
}
