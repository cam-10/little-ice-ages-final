// The only React component that touches the ArcGIS SDK. It is lazy-loaded so
// the large SDK only downloads when the explorer opens.
import "@arcgis/core/assets/esri/themes/light/main.css";
import { useEffect, useRef } from "react";
import { ExplorerMapController, type LayerDisplayState } from "../../lib/arcgis/ExplorerMapController";
import { useExplorer } from "../../state/ExplorerContext";
import { explorerSettings, globalLayers, layerCategories } from "../../content";
import { useTheme } from "../../lib/theme";

export interface MapApi {
  zoomBy: (delta: number) => void;
  goHome: () => void;
  focusSelected: () => void;
}

export default function ArcGISMapCanvas({
  onApi,
  onBasemapError,
}: {
  onApi: (api: MapApi | null) => void;
  onBasemapError: (message: string) => void;
}) {
  const { state, dispatch, events, selectedEvent } = useExplorer();
  const [theme] = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const controllerRef = useRef<ExplorerMapController | null>(null);
  const firstShow = useRef(true);
  const latest = useRef({ state, selectedEvent, events });
  latest.current = { state, selectedEvent, events };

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
        onBasemapError,
      },
      { basemap: explorerSettings.basemap, categoryOrder: layerCategories.map((c) => ({ id: c.id, drawOrder: c.drawOrder })) },
    );
    controllerRef.current = controller;
    firstShow.current = true;
    // Handy for debugging in the browser console during development.
    if (import.meta.env.DEV) (window as unknown as { __explorerMap?: unknown }).__explorerMap = controller;
    onApi({
      zoomBy: (d) => controller.zoomBy(d),
      goHome: () => controller.goHome(),
      focusSelected: () => {
        const e = latest.current.selectedEvent;
        if (e) controller.focusEvent(e);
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

  // Selected eruption changed (or cleared) → swap volcano markers, dots and event layers.
  useEffect(() => {
    const controller = controllerRef.current;
    if (!controller) return;
    controller.showEvent(selectedEvent, events, globalLayers, displayState(), !firstShow.current);
    firstShow.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEvent, events]);

  // Open regional blurb → highlight its dot.
  useEffect(() => {
    controllerRef.current?.setSelectedImpact(state.selectedRegionId);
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
  );
}
