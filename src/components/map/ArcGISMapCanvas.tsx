// The only React component that touches the ArcGIS SDK. It is lazy-loaded so
// the large SDK only downloads when the explorer opens.
import "@arcgis/core/assets/esri/themes/light/main.css";
import { useEffect, useRef, useState } from "react";
import { ExplorerMapController, type LayerDisplayState } from "../../lib/arcgis/ExplorerMapController";
import { useExplorer } from "../../state/ExplorerContext";
import { explorerSettings, globalLayers, layerCategories } from "../../content";
import { useTheme } from "../../lib/theme";
import { isStaleBuildError, reloadForNewVersion } from "../../lib/staleBuild";

export interface MapApi {
  zoomBy: (delta: number) => void;
  goHome: () => void;
  focusSelected: () => void;
}

/** Width of the side panel (overview / regional blurb) on desktop; see sidePanel.ts. */
const sidePanelWidth = () => (window.matchMedia("(min-width: 1280px)").matches ? 440 : 380);

/**
 * How much of each edge of the map is hidden while a regional blurb is open
 * (sizes from MapStage and sidePanel.ts). Desktop: the side panel (380 or 440px) on the
 * right, the zoom buttons on the left and, when there is room, the 290px
 * overview card beside them. Small screens: the bottom sheet.
 */
function coveredEdges(el: HTMLElement | null) {
  const width = el?.clientWidth ?? 0;
  const height = el?.clientHeight ?? 0;
  if (window.matchMedia("(min-width: 768px)").matches) {
    const right = sidePanelWidth() + 12;
    const withCard = 60 + 290 + 12;
    const left = width - right - withCard >= 260 ? withCard : 56;
    return { top: 0, right, bottom: 24, left };
  }
  // Phones: the blurb is a sheet fixed to the bottom of the screen (half or most of its height),
  // and the page is scrolled so the map sits just under the site header (see scrollMapIntoView).
  const sheetTop = document.querySelector("[data-sheet]")?.getBoundingClientRect().top ?? window.innerHeight * 0.28;
  const mapBottom = headerBottom() + 8 + height;
  // Capped so a dot still lands in the strip of map left above the sheet.
  const hidden = Math.min(height * 0.6, Math.max(0, mapBottom - sheetTop));
  return { top: 0, right: 0, bottom: hidden + 8, left: 52 };
}

/** Bottom edge of the sticky site header, in viewport pixels. */
const headerBottom = () => document.querySelector("header.sticky")?.getBoundingClientRect().bottom ?? 0;

/**
 * Phones: when a regional blurb opens as a bottom sheet, scroll the page so the
 * map sits just under the site header, above the sheet, with its dot in view.
 */
function scrollMapIntoView(el: HTMLElement | null) {
  if (!el || window.matchMedia("(min-width: 768px)").matches) return;
  const box = el.parentElement ?? el; // the map's rounded-sm frame
  const offset = box.getBoundingClientRect().top - headerBottom() - 8;
  if (Math.abs(offset) < 4) return;
  const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollBy({ top: offset, behavior: smooth ? "smooth" : "auto" });
}

/**
 * Pixels hidden on each edge when an eruption is first selected: on desktop the
 * overview card sits top-left beside the zoom buttons (only when the map is wide
 * enough to keep room beside it); on phones the card sits below the map.
 */
function fitInsets(el: HTMLElement | null, sidePanelOpen: boolean) {
  const width = el?.clientWidth ?? 0;
  if (window.matchMedia("(min-width: 768px)").matches) {
    const withCard = 60 + 290 + 12;
    const right = sidePanelOpen ? sidePanelWidth() + 12 : 16;
    return { top: 12, right, bottom: 40, left: width - withCard - right >= 360 ? withCard : 56 };
  }
  return { top: 8, right: 8, bottom: 8, left: 52 };
}

/** Ctrl on Windows/Linux, ⌘ on Apple devices: the key that makes the wheel zoom the map. */
const zoomKey = typeof navigator !== "undefined" && /Mac|iPhone|iPad/.test(navigator.platform) ? "⌘" : "Ctrl";

export default function ArcGISMapCanvas({
  onApi,
  onBasemapError,
  onReady,
  sidePanelOpen,
}: {
  onApi: (api: MapApi | null) => void;
  onBasemapError: (message: string) => void;
  onReady: () => void;
  /** The overview or a regional blurb is open over the right edge of the map. */
  sidePanelOpen: boolean;
}) {
  const { state, dispatch, events, selectedEvent } = useExplorer();
  const [theme] = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const labelsRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<ExplorerMapController | null>(null);
  const firstShow = useRef(true);
  const latest = useRef({ state, selectedEvent, events });
  latest.current = { state, selectedEvent, events };
  const latestPanel = useRef(sidePanelOpen);
  latestPanel.current = sidePanelOpen;
  const [wheelHint, setWheelHint] = useState(false);

  const displayState = (): LayerDisplayState => ({
    layerVisible: latest.current.state.layerVisible,
    layerOpacity: latest.current.state.layerOpacity,
  });

  // Create the map once; destroy it (and every layer and handler) on unmount.
  useEffect(() => {
    if (!containerRef.current) return;
    const controller = new ExplorerMapController(
      containerRef.current,
      {
        onSelectEvent: (eventId) => dispatch({ type: "selectEvent", eventId }),
        onSelectRegion: (regionId) => dispatch({ type: "openRegion", regionId }),
        onLayerStatus: (layerId, status) => dispatch({ type: "setLayerStatus", layerId, status }),
        // A missing code file means the site was updated after this page opened: reload instead.
        onBasemapError: (message) => {
          if (isStaleBuildError(message) && reloadForNewVersion()) return;
          onBasemapError(message);
        },
        onMapReady: onReady,
      },
      { basemap: explorerSettings.basemap, categoryOrder: layerCategories.map((c) => ({ id: c.id, drawOrder: c.drawOrder })) },
    );
    controller.setLabelHost(labelsRef.current);
    controllerRef.current = controller;
    firstShow.current = true;
    // Handy for debugging in the browser console during development.
    if (import.meta.env.DEV) (window as unknown as { __explorerMap?: unknown }).__explorerMap = controller;
    onApi({
      zoomBy: (d) => controller.zoomBy(d),
      goHome: () => controller.goHome(),
      focusSelected: () => {
        const e = latest.current.selectedEvent;
        if (e) {
          controller.setFitInsets(fitInsets(containerRef.current, latestPanel.current));
          controller.focusEvent(e);
        }
        else controller.goHome();
      },
    });
    return () => {
      onApi(null);
      controllerRef.current = null;
      controller.destroy();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The map fills most of the screen, so a plain mouse wheel scrolls the page
  // past it instead of zooming. Ctrl/⌘ + wheel (also a trackpad pinch, which
  // browsers report as Ctrl + wheel) still reaches the map and zooms it.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) return;
      e.stopPropagation(); // keeps the event from the map; the browser scrolls the page as usual
      setWheelHint(true);
      clearTimeout(timer);
      timer = setTimeout(() => setWheelHint(false), 1400);
    };
    el.addEventListener("wheel", onWheel, { capture: true, passive: true });
    return () => {
      el.removeEventListener("wheel", onWheel, { capture: true });
      clearTimeout(timer);
    };
  }, []);

  // Selected eruption changed (or cleared) → swap volcano markers, dots and event layers.
  useEffect(() => {
    const controller = controllerRef.current;
    if (!controller) return;
    controller.setFitInsets(fitInsets(containerRef.current, latestPanel.current));
    controller.showEvent(selectedEvent, events, globalLayers, displayState(), !firstShow.current);
    firstShow.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEvent, events]);

  // Overview opened over the right edge → if it now hides any of the eruption's dots, refit beside it.
  useEffect(() => {
    const controller = controllerRef.current;
    if (!controller || !sidePanelOpen || !selectedEvent || state.selectedRegionId) return;
    controller.setFitInsets(fitInsets(containerRef.current, true));
    controller.fitEventIfHidden(selectedEvent);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sidePanelOpen]);

  // Open regional blurb → highlight its dot, and bring it into view beside the panel
  // (e.g. a place chosen from the overview's list may be off-screen).
  useEffect(() => {
    const controller = controllerRef.current;
    controller?.setSelectedImpact(state.selectedRegionId);
    if (controller && state.selectedRegionId) {
      scrollMapIntoView(containerRef.current);
      controller.revealImpact(state.selectedRegionId, coveredEdges(containerRef.current));
    }
  }, [state.selectedRegionId, selectedEvent]);

  // Light/dark mode → colour around the globe follows the page background.
  useEffect(() => {
    controllerRef.current?.setBackground(theme === "dark");
  }, [theme]);

  // Layer visibility/opacity → update existing layers only (no reloads).
  useEffect(() => {
    controllerRef.current?.applyDisplayState(displayState());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.layerVisible, state.layerOpacity]);

  return (
    <>
      <div
        ref={containerRef}
        className="explorer-map absolute inset-0"
        role="application"
        aria-label={
          selectedEvent
            ? `World map showing ${selectedEvent.name} and its regional-impact dots. The overview card and "Read more" list the same places for keyboard users.`
            : "World map showing all volcanoes in the exhibit. Select one on the timeline below or click its marker."
        }
      />
      {/* Volcano names, drawn as text in the site typeface by the map controller. The list beside the map names them for screen readers. */}
      <div ref={labelsRef} aria-hidden className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" />
      <div
        aria-hidden
        className={`pointer-events-none absolute inset-x-0 bottom-12 z-20 flex justify-center transition-opacity duration-300 ${wheelHint ? "opacity-100" : "opacity-0"}`}
      >
        <span className="rounded-sm bg-ink-900/80 px-3.5 py-1.5 text-[13px] text-paper shadow-sm">Use {zoomKey} + scroll to zoom the map</span>
      </div>
    </>
  );
}
