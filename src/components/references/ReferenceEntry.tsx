import { ExternalLink } from "lucide-react";
import type { Reference } from "../../types/reference";
import { formatAuthors, referenceLink, SOURCE_TYPE_LABELS } from "./referenceFormat";

export function ReferenceStatusTag({ status }: { status: Reference["status"] }) {
  if (status === "verified") return null;
  return (
    <span
      className={`ml-2 inline-flex rounded border px-1.5 py-px align-middle text-[10px] font-semibold tracking-wide uppercase ${
        status === "example" ? "border-lava/40 bg-lava/8 text-lava-ink" : "border-amber/50 bg-amber/8 text-amber-ink"
      }`}
    >
      {status === "example" ? "Format example" : "Needs verification"}
    </span>
  );
}

/** One fully formatted bibliography entry. */
export function ReferenceEntry({ reference: r, eventNames }: { reference: Reference; eventNames?: string[] }) {
  const link = referenceLink(r);
  return (
    <article id={`ref-${r.id}`} className="scroll-mt-28 rounded-lg border border-paper-3 bg-surface/60 p-4 target:ring-2 target:ring-amber">
      <div className="mb-1 flex flex-wrap items-center gap-x-2 text-[11px] font-semibold tracking-wide text-text-muted uppercase">
        <span>{SOURCE_TYPE_LABELS[r.type]}</span>
        {import.meta.env.DEV && <span aria-hidden>·</span>}
        {/* The citation key (used in [@id] citations) is a maintainer aid, shown only while developing. */}
        {import.meta.env.DEV && <span className="font-normal tracking-normal normal-case">{r.id}</span>}
        <ReferenceStatusTag status={r.status} />
      </div>
      <p className="max-w-[62ch] text-[15px] leading-relaxed">
        <span>{formatAuthors(r.authors)}</span>
        {r.year !== undefined && <span> ({r.year}).</span>} <cite className="font-serif text-[16px] not-italic font-semibold">{r.title}</cite>.
        {r.journal && (
          <>
            {" "}
            <em>{r.journal}</em>
            {r.volumeIssuePages ? `, ${r.volumeIssuePages}` : ""}.
          </>
        )}
        {!r.journal && r.volumeIssuePages && <> {r.volumeIssuePages}.</>}
        {r.publisher && <> {r.publisher}.</>}
        {r.accessed && <> Accessed {r.accessed}.</>}
      </p>
      {link && (
        <a href={link} target="_blank" rel="noreferrer" className="link mt-1 inline-flex items-center gap-1 text-[14px] break-all">
          {r.doi ? `doi:${r.doi}` : link}
          <ExternalLink size={13} aria-hidden />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      )}
      {/* Notes recording which glossary term a source supports ("Glossary: …") are kept in the content file
          for the group but not shown on the Sources page. */}
      {r.notes && !r.notes.startsWith("Glossary:") && <p className="mt-2 text-[13px] text-text-muted">{r.notes}</p>}
      {eventNames && eventNames.length > 0 && (
        <p className="mt-2 text-[12px] text-text-muted">Related events: {eventNames.join(", ")}</p>
      )}
    </article>
  );
}
