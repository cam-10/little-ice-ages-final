import { Fragment } from "react";

/**
 * The one placeholder treatment used across the site (see DESIGN.md):
 * inline text that is still to be supplied is amber italic; a block that is
 * still to be supplied sits in a dashed amber outline. Content never changes,
 * only how it is shown.
 */
export const placeholderText = "text-amber-ink italic";
export const placeholderBox = "rounded-xl border border-dashed border-amber/55 bg-amber/[0.04]";

/** Inline "to be supplied" notice, e.g. "The volcano overview will be added by students." */
export function PlaceholderNote({ children, className = "" }: { children: string; className?: string }) {
  return <p className={`${placeholderText} ${className}`}>{children}</p>;
}

/**
 * Renders text in which unfilled values are written in square brackets
 * (e.g. "[Institution name]" in src/content/site.ts). Bracketed values show in
 * the placeholder style without the raw brackets; everything else is unchanged.
 */
export function WithPlaceholders({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\])/);
  return (
    <>
      {parts.map((part, i) =>
        /^\[[^\]]+\]$/.test(part) ? (
          <span key={i} className={placeholderText} title="Placeholder — to be supplied">
            {part.slice(1, -1)}
          </span>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </>
  );
}
