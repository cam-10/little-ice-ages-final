import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { useExplorer } from "../../state/ExplorerContext";
import { VolcanoOverviewPanel } from "../events/VolcanoOverviewPanel";
import { AlertTriangle, Globe2, Minus, Plus, X } from "lucide-react";
import { IconButton } from "../ui/Button";
import { VolcanoOverviewCard } from "../events/VolcanoOverviewCard";
import { MapLegend } from "./MapLegend";
import { MapPlaceholder } from "./MapPlaceholder";
import { MapViewerDialog } from "./MapViewerDialog";
import { RegionalImpactPanel } from "./RegionalImpactPanel";
import type { MapApi } from "./ArcGISMapCanvas";

const ArcGISMapCanvas = lazy(() => import("./ArcGISMapCanvas"));

/** If the basemap still hasn't drawn after this long, say so and offer a retry. */
const SLOW_MAP_MS = 20_000;

/** "Loading map…" status, floating over the still picture of the map (MapPlaceholder) until the real map has drawn. */
function MapLoading() {
  return (
    <div className="pointer-events-none absolute inset-0 z-[5] flex items-center justify-center" role="status">
      <div className="flex items-center gap-2 rounded-sm border border-paper-3 bg-surface px-3.5 py-1.5 text-[13px] text-text-muted shadow-sm">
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
type OpenPanels = { eventId: string | null; regionId: string | null; overviewOpen: boolean };
const PANELS_KEY = "explorer-open-panels";

function saveOpenPanels(p: OpenPanels) {
  try {
    sessionStorage.setItem(PANELS_KEY, JSON.stringify(p));
  } catch {
    /* storage unavailable: nothing is restored */
  }
}

/** Reads and forgets what was open when the visitor last left the explorer in this tab. */
function takeOpenPanels(): OpenPanels | null {
  try {
    const raw = sessionStorage.getItem(PANELS_KEY);
    sessionStorage.removeItem(PANELS_KEY);
    return raw ? (JSON.parse(raw) as OpenPanels) : null;
  } catch {
    return null;
  }
}

export function MapStage() {
  const { state, selectedEvent, dispatch } = useExplorer();
  const [overviewOpen, setOverviewOpen] = useState(false);
  const onCloseOverview = useCallback(() => setOverviewOpen(false), []);
  const onReadMore = () => {
    if (state.selectedRegionId) dispatch({ type: "closeRegion" });
    setOverviewOpen(true);
  };
  // While the full overview is open beside it, the card shrinks to its heading so the same text isn't shown twice.
  const cardCollapsed = overviewOpen && !state.selectedRegionId && !!selectedEvent;
  // Returning to "all volcanoes" closes the overview.
  useEffect(() => {
    if (!selectedEvent) setOverviewOpen(false);
  }, [selectedEvent]);
  // Following a citation to the Sources page and coming back reopens the same overview or blurb.
  const openPanels = useRef({ eventId: state.selectedEventId, regionId: state.selectedRegionId, overviewOpen });
  openPanels.current = { eventId: state.selectedEventId, regionId: state.selectedRegionId, overviewOpen };
  useEffect(() => {
    const saved = takeOpenPanels();
    if (saved && saved.eventId && saved.eventId === state.selectedEventId) {
      if (saved.regionId) dispatch({ type: "openRegion", regionId: saved.regionId });
      else if (saved.overviewOpen) setOverviewOpen(true);
    }
    return () => saveOpenPanels(openPanels.current);
    // Runs once: restore on arrival, save on leaving.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [api, setApi] = useState<MapApi | null>(null);
  const [basemapError, setBasemapError] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(false);
  // Bumping this remounts the map from scratch ("Try again").
  const [mapAttempt, setMapAttempt] = useState(0);
  const onApi = useCallback((a: MapApi | null) => setApi(a), []);
  const onReady = useCallback(() => {
    setMapReady(true);
    setBasemapError(null);
  }, []);
  const retryMap = () => {
    setBasemapError(null);
    setMapReady(false);
    setMapAttempt((n) => n + 1);
  };
  // Dismissing means "carry on with what loaded": stop waiting, so no loading status or new message comes back.
  const dismissMapError = () => {
    setBasemapError(null);
    setMapReady(true);
  };

  // A map that never finishes drawing gets the same message and retry as one that fails outright.
  useEffect(() => {
    if (mapReady || basemapError) return;
    const t = setTimeout(() => setBasemapError("The map is taking longer than usual to load. Check your connection, or try again."), SLOW_MAP_MS);
    return () => clearTimeout(t);
  }, [mapReady, basemapError, mapAttempt]);

  return (
    <div>
      {/* On desktop the map takes most of the first screen, leaving room below it for the timeline.
          On phones the box is about the shape of the world map (half as tall as it is wide), so it has no empty bands. */}
      <div className="relative h-[clamp(232px,62vw,520px)] w-full md:h-[clamp(480px,calc(100vh-380px),760px)] overflow-hidden rounded-2xl border border-paper-3 bg-paper-2">
        <MapPlaceholder visible={!mapReady && !basemapError} />
        <Suspense fallback={<MapLoading />}>
          <ArcGISMapCanvas
            key={mapAttempt}
            onApi={onApi}
            onBasemapError={setBasemapError}
            onReady={onReady}
            sidePanelOpen={(overviewOpen && !!selectedEvent) || !!state.selectedRegionId}
          />
        </Suspense>
        {/* Once the map code has loaded (api set), the status stays until the basemap has drawn. */}
        {api && !mapReady && !basemapError && <MapLoading />}

        {basemapError && (
          <div
            role="alert"
            className="absolute top-3 left-1/2 z-30 flex w-[min(28rem,calc(100%-1.5rem))] -translate-x-1/2 items-start gap-2 rounded-lg border border-paper-3 bg-surface px-3 py-2.5 text-[13px] text-warn shadow-sm"
          >
            <AlertTriangle size={15} className="mt-0.5 shrink-0" aria-hidden />
            <div className="min-w-0 flex-1">
              <p>{basemapError}</p>
              <button type="button" onClick={retryMap} className="mt-2 rounded-sm border border-paper-3 px-3 py-1 text-[12.5px] font-medium text-text hover:bg-paper-2">
                Try again
              </button>
            </div>
            <button type="button" onClick={dismissMapError} aria-label="Dismiss" className="mt-0.5 shrink-0 text-text-muted hover:text-text">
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

        {/* Left column: the volcano overview card at the top beside the zoom controls (desktop) and, while an eruption is
            selected, the map key at the bottom above the attribution. On a short map the key's list scrolls rather than
            sliding under the card. */}
        <div className="pointer-events-none absolute top-3 bottom-7 left-3 z-10 hidden flex-col gap-3 sm:flex">
          <div className="ml-12 hidden shrink-0 md:block">
            <VolcanoOverviewCard onReadMore={onReadMore} collapsed={cardCollapsed} />
          </div>
          {selectedEvent && (
            <div className="mt-auto flex min-h-0 flex-col">
              <MapLegend />
            </div>
          )}
        </div>
        {/* With nothing selected, the taller list of all volcanoes fills the left side, so the key sits bottom-right. */}
        {!selectedEvent && (
          <div className="pointer-events-none absolute right-3 bottom-7 z-10 hidden sm:block">
            <MapLegend />
          </div>
        )}

        {/* Right-hand panel: a regional blurb if a dot is open, otherwise the volcano overview if "Read more" was clicked.
            Closing a blurb opened from the overview returns to the overview. */}
        {state.selectedRegionId ? <RegionalImpactPanel onBackToOverview={onReadMore} /> : <VolcanoOverviewPanel open={overviewOpen} onClose={onCloseOverview} />}
      </div>

      {/* On small screens the overview card and key sit below the map instead of covering it */}
      <div className="mt-3 md:hidden">
        <VolcanoOverviewCard onReadMore={onReadMore} collapsed={cardCollapsed} />
      </div>
      <div className="mt-3 sm:hidden">
        <MapLegend />
      </div>

      <MapViewerDialog />
    </div>
  );
}
