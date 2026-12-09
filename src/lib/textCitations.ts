import type { Reference } from "../types/reference";

/**
 * Finds the APA author–date citations the students typed into their blurbs,
 * e.g. "(Raible et al., 2016)" or "(NASA, 2000; Robock, 2000)", and matches
 * each one to its entry in the bibliography so it can link to the Sources page.
 * The text itself is never changed: only the matched words become links.
 */

/** A run of plain text, or one parenthetical holding one or more citations. */
export type TextCitationSegment =
  | { type: "text"; text: string }
  | { type: "cite"; parts: { text: string; id: string | null }[]; separators: string[] }
  /** A citation in the sentence itself, e.g. "Brook (2023) calls…": the name and year link together. */
  | { type: "narrative"; text: string; id: string };

/** "Brook (2023)", "Gao et al. (2021)", "Thordarson and Self (1993)". */
const NARRATIVE_RE = /([A-Z][\p{L}’'-]+(?: et al\.| (?:&|and) [A-Z][\p{L}’'-]+)?) \((\d{4}[a-z]?|n\.d\.)\)/gu;

/**
 * A parenthesis holding at least one "…, 2016" / "…, n.d." (page or section numbers may follow); several joined by "; ".
 * One level of brackets inside is allowed, for a title used as the author: "(*The Eruption of Mount Tambora (1815-1818)*, 2023)".
 */
const PAREN_RE = /\(((?:[^()]|\([^()]*\))*?,\s*(?:\d{4}[a-z]?|n\.d\.)[^()]*)\)/g;
/** "Author, Year" with an optional locator: ", p. 645", ", pp. 1–2", ", Section 6.2". */
const ONE_CITE_RE = /^(.+?),\s*(\d{4}[a-z]?|n\.d\.)(?:,\s*(?:pp?\.|Sections?)\s.+)?$/;
/** "Volney, 1788, as cited in Oman et al., 2006, p. 1": the source in the list is the one after "as cited in". */
const SECONDARY_RE = /,\s*as cited in\s+/;

const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[’']/g, "'")
    .replace(/[‐-―]/g, "-")
    .replace(/\*/g, "")
    .toLowerCase()
    .trim();

/** The first author's surname, or a group author's full name. */
function leadName(r: Reference): string {
  const a = r.authors?.[0] ?? "";
  // Personal authors are "Surname, I. I."; group authors have no initials.
  const personal = /^([^,]+),\s*[A-Z]/.exec(a);
  return fold(personal ? personal[1] : a);
}

function refYear(r: Reference): string {
  const m = /^(\d{4}[a-z]?|n\.d\.)/.exec(String(r.year ?? ""));
  return m ? m[1] : "";
}

/** The author part of a citation, reduced to the first author's surname (or the group name). */
function citedLead(author: string): string {
  const a = author.trim();
  // A title standing in for the author (APA, no named author) is matched whole.
  if (/^\*.+\*$/.test(a)) return fold(a);
  return fold(a.replace(/\s+et al\.?$/i, "").split(/\s*(?:&|\band\b|,)\s*/)[0]);
}

/** Matches one "Author, Year" to a reference, preferring the blurb's own source list. */
export function matchCitation(cite: string, preferred: Reference[], all: Reference[]): string | null {
  const [, secondary] = cite.split(SECONDARY_RE);
  if (secondary) return matchCitation(secondary, preferred, all);
  const m = ONE_CITE_RE.exec(cite.trim());
  if (!m) return null;
  const lead = citedLead(m[1]);
  const year = m[2];
  const hit = (list: Reference[]) => list.filter((r) => leadName(r) === lead && refYear(r) === year);
  for (const list of [preferred, all]) {
    const found = hit(list);
    if (found.length === 1) return found[0].id;
    if (found.length > 1) return null; // ambiguous: leave unlinked rather than guess
  }
  return null;
}

/** Splits text into plain runs and parenthetical citations (only those that match at least one source). */
export function parseTextCitations(text: string, preferred: Reference[], all: Reference[]): TextCitationSegment[] {
  const found: { index: number; length: number; seg: TextCitationSegment }[] = [];
  for (const m of text.matchAll(PAREN_RE)) {
    const pieces = m[1].split(/(\s*;\s*)/);
    const parts: { text: string; id: string | null }[] = [];
    const separators: string[] = [];
    pieces.forEach((p, i) => (i % 2 ? separators.push(p) : parts.push({ text: p, id: matchCitation(p, preferred, all) })));
    if (parts.some((p) => p.id)) found.push({ index: m.index!, length: m[0].length, seg: { type: "cite", parts, separators } });
  }
  for (const m of text.matchAll(NARRATIVE_RE)) {
    const id = matchCitation(`${m[1]}, ${m[2]}`, preferred, all);
    if (id) found.push({ index: m.index!, length: m[0].length, seg: { type: "narrative", text: m[0], id } });
  }
  found.sort((a, b) => a.index - b.index);
  const out: TextCitationSegment[] = [];
  let last = 0;
  for (const f of found) {
    if (f.index < last) continue;
    if (f.index > last) out.push({ type: "text", text: text.slice(last, f.index) });
    out.push(f.seg);
    last = f.index + f.length;
  }
  if (last < text.length) out.push({ type: "text", text: text.slice(last) });
  return out;
}

/** Every author–date citation in the text, matched or not (for the content tests). */
export function findTextCitations(text: string, preferred: Reference[], all: Reference[]) {
  return [...text.matchAll(PAREN_RE)].flatMap((m) =>
    m[1]
      .split(/\s*;\s*/)
      .filter((p) => ONE_CITE_RE.test(p.trim().split(SECONDARY_RE).pop()!))
      .map((p) => ({ text: p, id: matchCitation(p, preferred, all) })),
  );
}
