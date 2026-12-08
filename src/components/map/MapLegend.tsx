import { useState } from "react";
import { Link } from "react-router";
import { AlertTriangle, ChevronDown, ExternalLink, Loader2 } from "lucide-react";
import { useExplorer } from "../../state/ExplorerContext";
import type { EventMapLayer } from "../../types/mapLayer";
import { layerPresentation } from "../../lib/arcgis/layerConfig";
import { ClassificationBadge } from "../ui/Badges";
import { InfoPopover } from "../ui/InfoPopover";
import { SourceList } from "../references/SourceList";
import { Legend, Swatch } from "./Legend";

/** One active layer: name, compact legend, provenance on demand, and load problems. */
function LegendEntry({ layer }: { layer: EventMapLayer }) {
  const { state, dispatch } = useExplorer();
  const status = state.layerStatus[layer.id];
  const viewer = layerPresentation(layer.source) === "viewer";
  return (
    <li className="space-y-1">
      <div className="flex items-center gap-1 text-[12px] font-medium text-text">
        <span className="min-w-0 flex-1 truncate" title={layer.title}>
          {layer.title}
        </span>
        {status?.state === "loading" && <Loader2 size={12} className="animate-spin text-text-faint" aria-label="Loading" />}
        <InfoPopover label={`About ${layer.title}`} align="right">
          <span className="block font-semibold">{layer.title}</span>
          {layer.description && <span className="mt-1 block text-text-muted">{layer.description}</span>}
          {layer.variable && (
            <span className="mt-1 block text-text-muted">
              Variable: {layer.variable.label}
              {layer.variable.units ? ` (${layer.variable.units})` : ""}
              {layer.temporalCoverage ? ` · ${layer.temporalCoverage}` : ""}
            </span>
          )}
          <span className="mt-1.5 block">
            <ClassificationBadge value={layer.classification} />
          </span>
          <span className="mt-2 block">
            <SourceList ids={layer.sourceIds} emptyText="No sources attached (demo layer)." />
          </span>
        </InfoPopover>
      </div>
      {(status?.state === "error" || status?.state === "config-error") && (
        <p role="alert" className="flex gap-1 text-[11px] leading-snug text-warn">
          <AlertTriangle size={12} className="mt-px shrink-0" aria-hidden />
          {status.message}
        </p>
      )}
      {viewer ? (
        <button type="button" onClick={() => dispatch({ type: "openViewer", layerId: layer.id })} className="inline-flex items-center gap-1 text-[12px] text-sky hover:underline">
          View this map <ExternalLink size={11} aria-hidden />
        </button>
      ) : (
        status?.state !== "error" && status?.state !== "config-error" && <Legend legend={layer.legend} />
      )}
    </li>
  );
}

/** Small, collapsible key in the corner of the map for what is currently shown. */
export function MapLegend() {
  const { selectedEvent, activeLayers } = useExplorer();
  const [open, setOpen] = useState(true);
  const showVolcano = true;
  const showImpacts = !!selectedEvent && selectedEvent.regionalImpacts.length > 0;
  const layers = activeLayers.filter((l) => l.visibleByDefault !== false);

  return (
    <div className="pointer-events-auto flex min-h-0 w-[222px] flex-col rounded-xl border border-paper-3 bg-surface shadow-sm">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full shrink-0 items-center justify-between px-3 py-2 text-[11px] font-semibold tracking-[0.12em] text-text-muted uppercase"
      >
        Map key
        <ChevronDown size={14} className={`transition-transform ${open ? "" : "-rotate-90"}`} aria-hidden />
      </button>
      {open && (
        <div className="scrollbar-thin max-h-[170px] min-h-0 space-y-2.5 overflow-y-auto border-t border-paper-3 px-3 pt-2 pb-3">
          {(showVolcano || showImpacts) && (
            <div className="space-y-1">
              {showVolcano && (
                <div className="flex items-center gap-2 text-[12px] text-text-muted">
                  <svg width="16" height="12" viewBox="0 0 16 12" aria-hidden>
                    <path d="M8 1 L15 11 L1 11 Z" fill="#a63a28" stroke="#fff" />
                  </svg>
                  {selectedEvent ? "Selected volcano" : "Volcano — click to select"}
                </div>
              )}
              {showImpacts && (
                <div className="flex items-center gap-2 text-[12px] text-text-muted">
                  <span className="flex w-4 justify-center">
                    <Swatch symbol="point" color="#3e6f9e" />
                  </span>
                  Regional impact — click to read
                </div>
              )}
            </div>
          )}
          {layers.length > 0 && (
            <ul className="space-y-2.5">
              {layers.map((l) => (
                <LegendEntry key={l.id} layer={l} />
              ))}
            </ul>
          )}
          <p className="border-t border-paper-3 pt-2 text-[12px]">
            <Link to="/methodology" className="link">
              How to read this map
            </Link>
          </p>
        </div>
      )}
    </div>
  );
}
