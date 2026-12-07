import type { ReactNode } from "react";
import { parseInlineCitations, parseTextBlocks } from "../../lib/citations";
import { buildGlossaryMatcher, splitGlossaryTerms } from "../../lib/glossary";
import { glossary } from "../../content";
import { CitationLink } from "../references/SourceList";
import { GlossaryTermPopup } from "./GlossaryTermPopup";

const matcher = buildGlossaryMatcher(glossary);

// These are plain functions, not components: the whole blurb is built in one
// pass so `used` (terms already highlighted) follows reading order.

/** Plain text with glossary words made hoverable (first mention per blurb only). */
function withTerms(text: string, used: Set<string>, key: string): ReactNode[] {
  return splitGlossaryTerms(text, matcher, used).map((s, i) =>
    s.type === "text" ? (
      s.text
    ) : (
      <GlossaryTermPopup key={`${key}-${i}`} term={s.term}>
        {s.text}
      </GlossaryTermPopup>
    ),
  );
}

/** Plain text with *asterisks* shown in italics (e.g. a web-page title in an APA citation). */
function italics(text: string, used: Set<string>, key: string): ReactNode[] {
  return text.split(/\*([^*\n]+)\*/).flatMap<ReactNode>((p, i) => (i % 2 ? [<em key={`${key}-em${i}`}>{p}</em>] : withTerms(p, used, `${key}-${i}`)));
}

function inline(text: string, used: Set<string>, key: string): ReactNode[] {
  return parseInlineCitations(text).map((seg, i) =>
    seg.type === "text" ? <span key={`${key}-${i}`}>{italics(seg.text, used, `${key}-${i}`)}</span> : <CitationLink key={`${key}-${i}`} ids={seg.ids} />,
  );
}

/**
 * Renders student-written text: paragraphs, "- " bullet lists, *italics* and
 * [@id] citations. Words from the glossary (src/content/glossary.ts) get a
 * hover definition the first time they appear in the text.
 */
export function RichText({ body, glossaryTerms = true }: { body: string; glossaryTerms?: boolean }) {
  const used = new Set<string>(glossaryTerms ? [] : glossary.map((g) => g.id));
  return (
    <div className="prose-museum">
      {parseTextBlocks(body).map((block, i) =>
        block.type === "paragraph" ? (
          <p key={i}>{inline(block.text, used, `p${i}`)}</p>
        ) : (
          <ul key={i}>
            {block.items.map((item, j) => (
              <li key={j}>{inline(item, used, `l${i}-${j}`)}</li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}
