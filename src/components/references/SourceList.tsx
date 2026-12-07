import { Link } from "react-router";
import { referencesById } from "../../content";
import { shortCitation } from "./referenceFormat";
import { ReferenceStatusTag } from "./ReferenceEntry";

/** Inline citation such as "(Sigl 2015)" linking to the bibliography entry. */
export function CitationLink({ ids }: { ids: string[] }) {
  return (
    <span className="whitespace-nowrap">
      (
      {ids.map((id, i) => {
        const r = referencesById.get(id);
        return (
          <span key={id}>
            {i > 0 && "; "}
            {r ? (
              <Link to={`/references#ref-${id}`} className="link">
                {shortCitation(r)}
              </Link>
            ) : (
              <span className="text-lava-ink" title="This reference ID is not in src/content/references.ts">
                missing source: {id}
              </span>
            )}
          </span>
        );
      })}
      )
    </span>
  );
}

/** Compact list of sources for a map layer, dataset, video or event. */
export function SourceList({ ids, emptyText = "No sources attached yet." }: { ids: string[]; emptyText?: string }) {
  const unique = [...new Set(ids)];
  if (!unique.length) return <p className="text-[12.5px] text-text-faint italic">{emptyText}</p>;
  return (
    <ul className="space-y-1.5">
      {unique.map((id) => {
        const r = referencesById.get(id);
        return (
          <li key={id} className="text-[12.5px] leading-snug">
            {r ? (
              <span>
                <Link to={`/references#ref-${id}`} className="link">
                  {shortCitation(r)}
                </Link>{" "}
                <span className="text-text-muted">— {r.title}</span>
                <ReferenceStatusTag status={r.status} />
              </span>
            ) : (
              <span className="text-lava-ink">Unknown reference “{id}”</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}
