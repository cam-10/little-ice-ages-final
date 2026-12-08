import { useEffect, useRef } from "react";
import { MapPin, X } from "lucide-react";
import { useExplorer } from "../../state/ExplorerContext";
import { assetUrl } from "../../lib/assets";
import { StatusBadge } from "../ui/Badges";
import { PlaceholderNote } from "../ui/Placeholder";
import { RichText } from "../events/RichText";
import { EventSourcesLink } from "../references/EventSourcesLink";
import { sidePanelClass } from "./sidePanel";
import { SheetGrip, useSheetSize } from "./SheetGrip";

/**
 * Written blurb for one regional-impact dot. Sits along the right edge of the
 * map on desktop and as a bottom sheet on small screens, so the map stays
 * visible and interactive. Opens only when a dot is clicked.
 */
export function RegionalImpactPanel({ onBackToOverview }: { onBackToOverview: () => void }) {
  const { state, dispatch, selectedEvent } = useExplorer();
  const impact = selectedEvent?.regionalImpacts.find((r) => r.id === state.selectedRegionId) ?? null;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const sheet = useSheetSize("half");
  const close = () => dispatch({ type: "closeRegion" });

  useEffect(() => {
    if (impact) headingRef.current?.focus({ preventScroll: true });
  }, [impact]);

  useEffect(() => {
    if (!impact) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !document.querySelector('[role="dialog"][aria-modal="true"]')) dispatch({ type: "closeRegion" });
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [impact, dispatch]);

  if (!impact || !selectedEvent) return null;
  // A dot with no blurb yet shows only its place name and a short notice.
  const isEmpty = !impact.summary?.trim();
  const heading = impact.title || impact.locationName;

  return (
    <aside aria-labelledby="impact-panel-title" className={sidePanelClass} style={sheet.style} data-sheet>
      <SheetGrip size={sheet.size} onChange={sheet.setSize} />
      <div className="flex items-start gap-2 px-5 pt-4 pb-2">
        <div className="min-w-0 flex-1">
          {/* "Close" leaves the blurb; this link goes back to the eruption's full overview. */}
          <button
            type="button"
            onClick={onBackToOverview}
            className="touch-target -ml-1 mb-2 inline-block rounded-sm px-1 text-[12px] text-text-muted underline decoration-current/40 underline-offset-2 hover:decoration-current hover:text-text"
          >
            Back to overview
          </button>
          {impact.title && (
            <div className="mb-1 flex items-center gap-1.5 text-[12px] font-semibold text-sky">
              <MapPin size={13} aria-hidden /> {impact.locationName}
            </div>
          )}
          <h2 id="impact-panel-title" ref={headingRef} tabIndex={-1} className="flex items-center gap-1.5 text-[20px] leading-snug outline-none">
            {!impact.title && <MapPin size={17} className="shrink-0 text-sky" aria-hidden />}
            {heading}
          </h2>
          {impact.subtitle && <p className="mt-0.5 text-[13px] text-text-muted">{impact.subtitle}</p>}
        </div>
        <button
          type="button"
          onClick={close}
          aria-label="Close regional impact"
          className="touch-target -mr-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-sm text-text-muted hover:bg-paper-2 hover:text-text"
        >
          <X size={17} aria-hidden />
        </button>
      </div>
      <div className="scrollbar-thin flex-1 overflow-y-auto px-5 pb-5">
        <p className="mb-3 text-[12px] text-text-faint">
          {selectedEvent.name} · {selectedEvent.dateLabel ?? selectedEvent.year}
        </p>
        {impact.image && (
          <figure className="mb-3">
            <img src={assetUrl(impact.image.src)} alt={impact.image.alt} className="w-full rounded-lg border border-paper-3" loading="lazy" />
            {(impact.image.caption || impact.image.credit) && (
              <figcaption className="mt-1 text-[12px] text-text-muted">
                {impact.image.caption} {impact.image.credit && <span className="italic">— {impact.image.credit}</span>}
              </figcaption>
            )}
          </figure>
        )}
        {isEmpty ? (
          <PlaceholderNote className="text-[14px]">Regional impact information will be added by students.</PlaceholderNote>
        ) : (
          <>
            <div className="[&_p]:text-[14.5px] [&_ul]:text-[14.5px]">
              <RichText body={impact.summary!} />
            </div>
            <StatusBadge value={impact.status} />
            {impact.authors?.length ? <p className="mt-1 text-[12px] text-text-muted">Written by {impact.authors.join(", ")}</p> : null}
          </>
        )}
        <div className="mt-5">
          <EventSourcesLink event={selectedEvent} summary={impact.summary} kind="blurb" />
        </div>
      </div>
    </aside>
  );
}
