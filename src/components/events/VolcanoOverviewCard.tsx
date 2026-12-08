import { ArrowLeft, ArrowRight } from "lucide-react";
import { useExplorer } from "../../state/ExplorerContext";
import { PlaceholderNote } from "../ui/Placeholder";

/**
 * Card on the map.
 *  - No eruption selected: a short prompt and a list of the volcanoes to pick from.
 *  - Eruption selected: the "big picture" preview (name, date, location,
 *    summary), "Read more", and a way back to all volcanoes. While the full
 *    overview is open beside it (`collapsed`), only the heading lines stay.
 */
export function VolcanoOverviewCard({ onReadMore, collapsed = false }: { onReadMore: () => void; collapsed?: boolean }) {
  const { selectedEvent: e, events, dispatch } = useExplorer();

  if (!e) {
    return (
      <article
        aria-label="Volcano overview: all volcanoes"
        className="animate-fade-in pointer-events-auto w-full rounded-xl border border-paper-3 bg-surface p-4 shadow-sm md:w-[290px]"
      >
        <div className="eyebrow text-sage-ink">Explore</div>
        <h2 className="mt-1 text-[20px] leading-tight">{events.length} major eruptions</h2>
        <p className="mt-1.5 text-[13px] leading-relaxed text-text-muted">
          Click a volcano on the map or the timeline to see its story and the places it affected.
        </p>
        <ul className="mt-3 space-y-0.5">
          {events.map((ev) => (
            <li key={ev.id}>
              <button
                type="button"
                onClick={() => dispatch({ type: "selectEvent", eventId: ev.id })}
                className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13.5px] hover:bg-paper-2"
              >
                {/* The same terracotta triangle as the volcano's marker on the map, so the list and the map read as one. */}
                <svg width="12" height="11" viewBox="0 0 12 11" className="shrink-0" aria-hidden>
                  <path d="M1 10 L6 1 L11 10 Z" fill="#c4673e" stroke="#fff" strokeWidth="1" strokeLinejoin="round" />
                </svg>
                <span className="w-10 font-semibold text-lava-ink tabular-nums">{ev.year}</span>
                <span>{ev.shortName ?? ev.name}</span>
                <span className="ml-auto truncate text-[11.5px] text-text-faint">{ev.location.country}</span>
              </button>
            </li>
          ))}
        </ul>
      </article>
    );
  }

  // While the full overview is open beside the map, the card shrinks to one line so the same heading isn't shown twice.
  if (collapsed) {
    return (
      <article
        key={e.id}
        aria-label={`Volcano overview: ${e.name}`}
        className="animate-fade-in pointer-events-auto inline-flex max-w-[290px] items-center gap-2 rounded-full border border-paper-3 bg-surface py-1.5 pr-4 pl-2.5 text-[13px] shadow-sm"
      >
        <button
          type="button"
          onClick={() => dispatch({ type: "clearSelection" })}
          className="touch-target inline-flex shrink-0 items-center gap-1 rounded px-1 text-text-muted hover:text-text"
        >
          <ArrowLeft size={12} aria-hidden /> All volcanoes
        </button>
        <span className="h-3.5 w-px shrink-0 bg-paper-3" aria-hidden />
        <span className="truncate font-semibold">{e.name}</span>
      </article>
    );
  }

  return (
    <article
      key={e.id}
      aria-label={`Volcano overview: ${e.name}`}
      className="animate-fade-in pointer-events-auto w-full rounded-xl border border-paper-3 bg-surface p-4 shadow-sm md:w-[290px]"
    >
      <button
        type="button"
        onClick={() => dispatch({ type: "clearSelection" })}
        className="touch-target -ml-1 inline-flex items-center gap-1 rounded px-1 text-[12px] text-text-muted hover:text-text"
      >
        <ArrowLeft size={12} aria-hidden /> All volcanoes
      </button>
      <div className="eyebrow mt-2 text-sage-ink">Volcano overview</div>
      <h2 className="mt-1 text-[21px] leading-tight">{e.name}</h2>
      <p className="mt-0.5 text-[12.5px]">
        <span className="font-semibold text-lava-ink">{e.dateLabel ?? e.year}</span>
        <span className="text-text-muted"> · {e.location.name}</span>
      </p>
      {e.summary.trim() ? (
        <p className="mt-2.5 line-clamp-3 text-[13px] leading-relaxed text-text">{e.summary.replace(/\*/g, "")}</p>
      ) : (
        <PlaceholderNote className="mt-2.5 text-[13px]">The volcano overview will be added by students.</PlaceholderNote>
      )}
      <button type="button" onClick={onReadMore} className="touch-target mt-2.5 inline-flex items-center gap-1 text-[13px] font-medium text-sky hover:underline">
        Read more <ArrowRight size={13} aria-hidden />
      </button>
    </article>
  );
}
