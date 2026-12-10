import type { ReactNode } from "react";
import { Link } from "react-router";
import { parseInlineCitations, parseTextBlocks } from "../../lib/citations";
import { buildGlossaryMatcher, splitGlossaryTerms } from "../../lib/glossary";
import { glossary, references, referencesById } from "../../content";
import { parseTextCitations } from "../../lib/textCitations";
import { withScripts } from "../../lib/scripts";
import type { Reference } from "../../types/reference";
import { CitationLink } from "../references/SourceList";
import { GlossaryTermPopup } from "./GlossaryTermPopup";

const matcher = buildGlossaryMatcher(glossary);

// These are plain functions, not components: the whole blurb is built in one
// pass so `used` (terms already highlighted) follows reading order.

/** Plain text with glossary words made hoverable (first mention per blurb only). */
function withTerms(text: string, used: Set<string>, key: string): ReactNode[] {
  return splitGlossaryTerms(text, matcher, used).map((s, i) =>
    s.type === "text" ? (
      <span key={`${key}-${i}`}>{withScripts(s.text, `${key}-${i}`)}</span>
    ) : (
      <GlossaryTermPopup key={`${key}-${i}`} term={s.term}>
        {s.text}
      </GlossaryTermPopup>
    ),
  );
}

/** Plain text with *asterisks* shown in italics (e.g. a web-page title in an APA citation) and **double asterisks** in bold. */
function italics(text: string, used: Set<string>, key: string): ReactNode[] {
  return text.split(/\*\*([^*\n]+)\*\*/).flatMap<ReactNode>((b, j) =>
    j % 2
      ? [<strong key={`${key}-b${j}`}>{b}</strong>]
      : b
          .split(/\*([^*\n]+)\*/)
          .flatMap<ReactNode>((p, i) => (i % 2 ? [<em key={`${key}-${j}em${i}`}>{p}</em>] : withTerms(p, used, `${key}-${j}-${i}`))),
  );
}

/** *Asterisks* in a citation (a title used as the author) shown in italics. */
const emphasis = (text: string): ReactNode[] => text.split(/\*([^*\n]+)\*/).map((p, i) => (i % 2 ? <em key={i}>{p}</em> : p));

/**
 * Plain text in which the students' typed APA citations, e.g. "(Raible et al., 2016)",
 * link to their entry on the Sources page. The wording stays exactly as written.
 */
function withCitations(text: string, sources: Reference[], used: Set<string>, key: string): ReactNode[] {
  return parseTextCitations(text, sources, references).map((seg, i) =>
    seg.type === "text" ? (
      <span key={`${key}-t${i}`}>{italics(seg.text, used, `${key}-t${i}`)}</span>
    ) : seg.type === "narrative" ? (
      <Link key={`${key}-n${i}`} to={`/references#ref-${seg.id}`} className="link">
        {seg.text}
      </Link>
    ) : (
      <span key={`${key}-c${i}`}>
        (
        {seg.parts.map((p, j) => (
          <span key={j}>
            {j > 0 && seg.separators[j - 1]}
            {p.id ? (
              <Link to={`/references#ref-${p.id}`} className="link">
                {emphasis(p.text)}
              </Link>
            ) : (
              emphasis(p.text)
            )}
          </span>
        ))}
        )
      </span>
    ),
  );
}

function inline(text: string, sources: Reference[], used: Set<string>, key: string): ReactNode[] {
  return parseInlineCitations(text).map((seg, i) =>
    seg.type === "text" ? (
      <span key={`${key}-${i}`}>{withCitations(seg.text, sources, used, `${key}-${i}`)}</span>
    ) : (
      <CitationLink key={`${key}-${i}`} ids={seg.ids} />
    ),
  );
}

/**
 * Renders student-written text: paragraphs, "- " bullet lists, *italics* and
 * [@id] citations. Typed APA citations link to the Sources page, matched first
 * against the text's own `sourceIds`. Words from the glossary (src/content/glossary.ts) get a
 * hover definition the first time they appear in the text.
 */
export function RichText({ body, sourceIds = [], glossaryTerms = true }: { body: string; sourceIds?: string[]; glossaryTerms?: boolean }) {
  const used = new Set<string>(glossaryTerms ? [] : glossary.map((g) => g.id));
  const sources = sourceIds.map((id) => referencesById.get(id)).filter((r): r is Reference => !!r);
  return (
    <div className="prose-museum">
      {parseTextBlocks(body).map((block, i) =>
        block.type === "paragraph" ? (
          <p key={i}>{inline(block.text, sources, used, `p${i}`)}</p>
        ) : block.ordered ? (
          <ol key={i}>
            {block.items.map((item, j) => (
              <li key={j}>{inline(item, sources, used, `l${i}-${j}`)}</li>
            ))}
          </ol>
        ) : (
          <ul key={i}>
            {block.items.map((item, j) => (
              <li key={j}>{inline(item, sources, used, `l${i}-${j}`)}</li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}
