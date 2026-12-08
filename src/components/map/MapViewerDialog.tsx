import { lazy, Suspense } from "react";
import { useExplorer } from "../../state/ExplorerContext";
import { assetUrl } from "../../lib/assets";
import { Dialog } from "../ui/Dialog";
import { SourceList } from "../references/SourceList";
import { Legend } from "./Legend";

const WebMapViewer = lazy(() => import("./WebMapViewer"));

/**
 * Secondary viewer for maps that cannot be overlaid accurately: exported
 * images without georeferencing, and complete ArcGIS Web Maps.
 */
export function MapViewerDialog() {
  const { state, dispatch, activeLayers, selectedEvent } = useExplorer();
  const layer = activeLayers.find((l) => l.id === state.viewerLayerId);
  const close = () => dispatch({ type: "closeViewer" });
  if (!layer || !selectedEvent) return null;
  const s = layer.source;

  return (
    <Dialog open onClose={close} size="xl" title={layer.title} subtitle={`${selectedEvent.name} · ${s.type === "webmap" ? "ArcGIS web map" : "Map image (not georeferenced)"}`}>
      {s.type === "static-image" && (
        <figure className="bg-paper-2 px-6 py-4">
          <img src={assetUrl(s.url)} alt={s.alt} className="mx-auto max-h-[60vh] w-auto rounded-sm" />
          {s.caption && <figcaption className="mt-2 text-center text-[13px] text-text-muted">{s.caption}</figcaption>}
        </figure>
      )}
      {s.type === "webmap" && (
        <Suspense fallback={<div className="h-[60vh] animate-pulse bg-paper-2" />}>
          <WebMapViewer itemId={s.itemId} portalUrl={s.portalUrl} />
        </Suspense>
      )}
      <div className="grid gap-5 px-6 py-4 text-[13.5px] sm:grid-cols-[1.4fr_1fr]">
        <div className="space-y-2">
          {layer.description && <p className="leading-relaxed text-text-muted">{layer.description}</p>}
          <Legend legend={layer.legend} />
        </div>
        <SourceList ids={layer.sourceIds} emptyText="No sources attached (demo map)." />
      </div>
    </Dialog>
  );
}
