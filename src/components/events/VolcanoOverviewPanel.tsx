import { useEffect, useRef } from "react";
import { MapPin, X } from "lucide-react";
import { useExplorer } from "../../state/ExplorerContext";
import { assetUrl } from "../../lib/assets";
import { StatusBadge } from "../ui/Badges";
import { PlaceholderNote } from "../ui/Placeholder";
import { sidePanelClass } from "../map/sidePanel";
import { SheetGrip, useSheetSize } from "../map/SheetGrip";
import { EventSourcesLink } from "../references/EventSourcesLink";
import { RichText } from "./RichText";

function OverviewBlock({ title, body }: { title: string; body?: string }) {
  if (!body) return null;
  return (
    <section aria-label={title}>
      <h3 className="mb-1.5 text-[18px]">{title}</h3>
      <div className="[&_p]:text-[14.5px] [&_ul]:text-[14.5px]">
        <RichText body={body} />
      </div>
    </section>
  );
}

/**
 * "Read more": the full overview of the selected eruption (the big picture).
 * Opens along the right edge of the map, like the regional-impact blurbs, so
 * the map stays visible. Lists the eruption's regional-impact dots; choosing
 * one swaps this panel for that blurb.
 */
export function VolcanoOverviewPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { selectedEvent: e, dispatch } = useExplorer();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const sheet = useSheetSize("full");
  const show = open && !!e;

  useEffect(() => {
    if (show) headingRef.current?.focus({ preventScroll: true });
  }, [show, e?.id]);

  useEffect(() => {
    if (!show) return;
    const onKey = (ev: KeyboardEvent) => {
      if (ev.key === "Escape" && !document.querySelector('[role="dialog"][aria-modal="true"]')) onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [show, onClose]);

  if (!show || !e) return null;
  const o = e.overview;

  return (
    <aside aria-labelledby="overview-panel-title" className={sidePanelClass} style={sheet.style} data-sheet>
      <SheetGrip size={sheet.size} onChange={sheet.setSize} />
      <div className="flex items-start gap-2 px-5 pt-4 pb-2">
        <div className="min-w-0 flex-1">
          <div className="eyebrow text-sage-ink">Volcano overview — the big picture</div>
          <h2 id="overview-panel-title" ref={headingRef} tabIndex={-1} className="mt-1 text-[21px] leading-snug outline-none">
            {e.name}
          </h2>
          <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px]">
            <span className="font-medium text-lava-ink">{e.dateLabel ?? e.year}</span>
            <span className="inline-flex items-center gap-1 text-text-muted">
              <MapPin size={12} aria-hidden /> {e.location.name}
            </span>
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close overview"
          className="touch-target -mr-1.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-text-muted hover:bg-paper-2 hover:text-text"
        >
          <X size={17} aria-hidden />
        </button>
      </div>

      <div className="scrollbar-thin flex-1 space-y-6 overflow-y-auto px-5 pt-1 pb-5">
        {o && <StatusBadge value={o.status} />}

        {o?.image && (
          <figure>
            <img src={assetUrl(o.image.src)} alt={o.image.alt} className="w-full rounded-lg border border-paper-3" loading="lazy" />
            {(o.image.caption || o.image.credit) && (
              <figcaption className="mt-1 text-[12px] text-text-muted">
                {o.image.caption} {o.image.credit && <span className="italic">— {o.image.credit}</span>}
              </figcaption>
            )}
          </figure>
        )}

        {o && (o.description || o.climaticImpacts || o.socialSignificance) ? (
          <div className="space-y-5">
            <OverviewBlock title="Overview" body={o.description} />
            <OverviewBlock title="Atmosphere & climate" body={o.climaticImpacts} />
            <OverviewBlock title="Social & historical significance" body={o.socialSignificance} />
            {o.authors?.length ? <p className="text-[12px] text-text-muted">Written by {o.authors.join(", ")}</p> : null}
          </div>
        ) : (
          <PlaceholderNote className="text-[14px]">The volcano overview will be added by students.</PlaceholderNote>
        )}

        {e.regionalImpacts.length > 0 && (
          <section aria-labelledby="overview-impacts" className="border-t border-paper-3 pt-4">
            <h3 id="overview-impacts" className="mb-1 text-[18px]">
              Regional impacts on the map
            </h3>
            <p className="mb-2 text-[13px] text-text-muted">Each place below is a blue dot on the map with its own short description.</p>
            <ul className="grid gap-0.5">
              {e.regionalImpacts.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    onClick={() => dispatch({ type: "openRegion", regionId: r.id })}
                    className="flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-paper-2"
                  >
                    <span className="h-3 w-3 shrink-0 rounded-full border-2 border-white bg-[#3e6f9e] shadow-[0_0_0_1px_#3e6f9e]" aria-hidden />
                    <span className="text-[14px]">{r.locationName}</span>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}

        <EventSourcesLink event={e} kind="overview" />
      </div>
    </aside>
  );
}
