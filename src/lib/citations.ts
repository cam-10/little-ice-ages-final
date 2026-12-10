/** A run of plain text or an inline citation like [@smith-2019; @jones-2020]. */
export type InlineSegment = { type: "text"; text: string } | { type: "cite"; ids: string[] };

const CITE_RE = /\[(@[\w.:-]+(?:\s*;\s*@[\w.:-]+)*)\]/g;

export function parseInlineCitations(text: string): InlineSegment[] {
  const out: InlineSegment[] = [];
  let last = 0;
  for (const m of text.matchAll(CITE_RE)) {
    if (m.index! > last) out.push({ type: "text", text: text.slice(last, m.index) });
    out.push({ type: "cite", ids: m[1].split(";").map((s) => s.trim().replace(/^@/, "")) });
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push({ type: "text", text: text.slice(last) });
  return out;
}

/** All reference IDs cited inline in a body of text. */
export function citedIds(text: string): string[] {
  return parseInlineCitations(text).flatMap((s) => (s.type === "cite" ? s.ids : []));
}

export type TextBlock = { type: "paragraph"; text: string } | { type: "list"; items: string[]; ordered?: boolean };

/** Splits section text into paragraphs (blank-line separated), "- " bullet lists and "1. " numbered lists. */
export function parseTextBlocks(body: string): TextBlock[] {
  return body
    .replace(/\r\n/g, "\n")
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean)
    .map((chunk): TextBlock => {
      const lines = chunk.split("\n").map((l) => l.trim());
      if (lines.every((l) => l.startsWith("- "))) return { type: "list", items: lines.map((l) => l.slice(2)) };
      if (lines.every((l) => /^\d+\.\s/.test(l))) return { type: "list", ordered: true, items: lines.map((l) => l.replace(/^\d+\.\s+/, "")) };
      return { type: "paragraph", text: lines.join(" ") };
    });
}
