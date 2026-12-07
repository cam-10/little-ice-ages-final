import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { useExplorer } from "../../state/ExplorerContext";
import { VolcanoOverviewPanel } from "../events/VolcanoOverviewPanel";
import { AlertTriangle, Globe2, Minus, Plus, X } from "lucide-react";
import { IconButton } from "../ui/Button";
import { VolcanoOverviewCard } from "../events/VolcanoOverviewCard";
import { MapLegend } from "./MapLegend";
import { MapViewerDialog } from "./MapViewerDialog";
import { RegionalImpactPanel } from "./RegionalImpactPanel";
import type { MapApi } from "./ArcGISMapCanvas";

const ArcGISMapCanvas = lazy(() => import("./ArcGISMapCanvas"));

function MapLoading() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-paper-2" role="status">
      <div className="flex items-center gap-2 text-[13px] text-text-muted">
        <Globe2 size={16} className="animate-pulse" aria-hidden /> Loading map…
      </div>
    </div>
  );
}

/**
 * The world map and its few overlays:
 *  left  — zoom controls and the volcano overview card (the big picture)
 *  right — the regional-impact panel while a dot is open, or the full volcano overview after "Read more"
 *  bottom-left — the map key
 */
export function MapStage() {
  const { state, selectedEvent, dispatch } = useExplorer();
  const [overviewOpen, setOverviewOpen] = useState(false);
  const onCloseOverview = useCallback(() => setOverviewOpen(false), []);
  const onReadMore = () => {
    if (state.selectedRegionId) dispatch({ type: "closeRegion" });
    setOverviewOpen(true);
  };
  // Returning to "all volcanoes" closes the overview.
  useEffect(() => {
    if (!selectedEvent) setOverviewOpen(false);
  }, [selectedEvent]);
  const [api, setApi] = useState<MapApi | null>(null);
  const [basemapError, setBasemapError] = useState<string | null>(null);
  const onApi = useCallback((a: MapApi | null) => setApi(a), []);

  return (
    <div>
      {/* Large but not full-screen: leaves room above and below so the page can still be scrolled past the map. */}
      <div className="relative h-[82vh] min-h-[560px] w-full overflow-hidden rounded-2xl border border-paper-3 bg-paper-2">
        <Suspense fallback={<MapLoading />}>
          <ArcGISMapCanvas onApi={onApi} onBasemapError={setBasemapError} />
        </Suspense>

        {basemapError && (
          <div role="alert" className="absolute top-3 left-1/2 z-30 flex max-w-md -translate-x-1/2 items-start gap-2 rounded-lg border border-paper-3 bg-surface px-3 py-2 text-[12.5px] text-warn shadow-sm">
            <AlertTriangle size={14} className="mt-0.5 shrink-0" aria-hidden />
            <span>{basemapError}</span>
            <button type="button" onClick={() => setBasemapError(null)} aria-label="Dismiss" className="ml-1 text-text-muted hover:text-text">
              <X size={14} aria-hidden />
            </button>
          </div>
        )}

        {/* Zoom + reset */}
        <div className="absolute top-3 left-3 z-10 flex flex-col overflow-hidden rounded-lg border border-paper-3 bg-surface shadow-sm">
          <IconButton label="Zoom in" onClick={() => api?.zoomBy(1)} disabled={!api} className="h-9 w-9 rounded-none">
            <Plus size={16} aria-hidden />
          </IconButton>
          <IconButton label="Zoom out" onClick={() => api?.zoomBy(-1)} disabled={!api} className="h-9 w-9 rounded-none border-t border-paper-3">
            <Minus size={16} aria-hidden />
          </IconButton>
          <IconButton label="Reset to world view" onClick={() => api?.goHome()} disabled={!api} className="h-9 w-9 rounded-none border-t border-paper-3">
            <Globe2 size={15} aria-hidden />
          </IconButton>
        </div>

        {/* Volcano overview, top-left beside the zoom controls (desktop) */}
        <div className="pointer-events-none absolute top-3 left-[60px] z-10 hidden md:block">
          <VolcanoOverviewCard onReadMore={onReadMore} />
        </div>

        {/* Map key, bottom-left above the attribution */}
        <div className="pointer-events-none absolute bottom-7 left-3 z-10 hidden sm:block">
          <MapLegend />
        </div>

        {/* Right-hand panel: a regional blurb if a dot is open, otherwise the volcano overview if "Read more" was clicked.
            Closing a blurb opened from the overview returns to the overview. */}
        {state.selectedRegionId ? <RegionalImpactPanel /> : <VolcanoOverviewPanel open={overviewOpen} onClose={onCloseOverview} />}
      </div>

      {/* On small screens the overview card and key sit below the map instead of covering it */}
      <div className="mt-3 md:hidden">
        <VolcanoOverviewCard onReadMore={onReadMore} />
      </div>
      <div className="mt-3 sm:hidden">
        <MapLegend />
      </div>

      <MapViewerDialog />
    </div>
  );
}
