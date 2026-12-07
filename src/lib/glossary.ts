import type { GlossaryTerm } from "../content/glossary";

export type GlossarySegment = { type: "text"; text: string } | { type: "term"; text: string; term: GlossaryTerm };

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** One case-insensitive regex for every match phrase, longest first so "ice cores" wins over "ice core". */
export function buildGlossaryMatcher(terms: GlossaryTerm[]) {
  const byPhrase = new Map<string, GlossaryTerm>();
  for (const t of terms) for (const m of t.match) byPhrase.set(m.toLowerCase(), t);
  const phrases = [...byPhrase.keys()].sort((a, b) => b.length - a.length);
  const pattern = phrases.length ? new RegExp(`(?<![\\p{L}\\p{N}_-])(${phrases.map(escape).join("|")})(?![\\p{L}\\p{N}_-])`, "giu") : null;
  return { pattern, byPhrase };
}

/**
 * Splits text into plain text and glossary terms. `used` holds IDs already
 * highlighted in this blurb; only the first mention of each term is returned
 * as a term (and is added to `used`).
 */
export function splitGlossaryTerms(text: string, matcher: ReturnType<typeof buildGlossaryMatcher>, used: Set<string>): GlossarySegment[] {
  const { pattern, byPhrase } = matcher;
  if (!pattern) return [{ type: "text", text }];
  const out: GlossarySegment[] = [];
  let last = 0;
  for (const m of text.matchAll(pattern)) {
    const term = byPhrase.get(m[0].toLowerCase());
    if (!term || used.has(term.id)) continue;
    used.add(term.id);
    if (m.index > last) out.push({ type: "text", text: text.slice(last, m.index) });
    out.push({ type: "term", text: m[0], term });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push({ type: "text", text: text.slice(last) });
  return out;
}
