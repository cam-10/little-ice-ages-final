import type { Reference, SourceType } from "../../types/reference";

export const SOURCE_TYPE_LABELS: Record<SourceType, string> = {
  article: "Journal article",
  book: "Book",
  dataset: "Dataset",
  map: "Map / GIS source",
  video: "Video / media",
  historical: "Historical source",
  website: "Website",
  other: "Other",
};

/** APA-style in-text form without brackets: "Sigl et al., 2015", "Thordarson & Self, 2003", "Wood, 2015". */
export function shortCitation(r: Reference): string {
  const surname = (a: string) => a.split(",")[0].trim();
  const real = r.authors.filter((a) => !/^et al\.?$/i.test(a.trim()));
  let who = real.length ? surname(real[0]) : "Anon.";
  if (r.authors.length === 2 && real.length === 2) who = `${surname(real[0])} & ${surname(real[1])}`;
  else if (r.authors.length > 2 || (real.length === 1 && r.authors.length > 1)) who = `${who} et al.`;
  const year = r.year === undefined ? "n.d." : (String(r.year).match(/\d{4}/)?.[0] ?? String(r.year));
  return `${who}, ${year}`;
}

/** APA 7 author list: "A, B, & C"; with 21 or more authors, the first 19, "…", then the last. */
export function formatAuthors(authors: string[]): string {
  if (authors.length <= 1) return authors[0] ?? "";
  if (authors.length === 2) return `${authors[0]}, & ${authors[1]}`;
  if (authors.length > 20) return `${authors.slice(0, 19).join(", ")}, … ${authors[authors.length - 1]}`;
  return `${authors.slice(0, -1).join(", ")}, & ${authors[authors.length - 1]}`;
}

export function referenceLink(r: Reference): string | undefined {
  if (r.doi) return `https://doi.org/${r.doi}`;
  return r.url;
}
