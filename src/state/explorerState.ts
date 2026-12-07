// Explorer state: one reducer, predictable one-way updates.
// The selected event is the primary shared state; map, timeline, charts,
// overview card and regional-impact panel all read from it. It can be null:
// then the map shows every volcano and no regional-impact dots.
import type { VolcanicEvent } from "../types/event";
import type { EventMapLayer, LayerStatus } from "../types/mapLayer";

export interface ExplorerState {
  /** The selected eruption, or null when none is selected (overview of all volcanoes). */
  selectedEventId: string | null;
  /** Per-layer visibility (falls back to the layer's default). */
  layerVisible: Record<string, boolean>;
  /** Per-layer opacity (falls back to the layer's default). */
  layerOpacity: Record<string, number>;
  /** Regional-impact dot whose blurb is open in the side panel. */
  selectedRegionId: string | null;
  /** Visible time range of the charts (shared by all charts). */
  chartDomain: [number, number];
  /** Layer shown in the separate map/image viewer, if open. */
  viewerLayerId: string | null;
  /** Loading state of each map layer, reported by the map. */
  layerStatus: Record<string, LayerStatus>;
}

export type ExplorerAction =
  | { type: "selectEvent"; eventId: string }
  | { type: "clearSelection" }
  | { type: "setLayerVisible"; layerId: string; visible: boolean }
  | { type: "setLayerOpacity"; layerId: string; opacity: number }
  | { type: "openRegion"; regionId: string }
  | { type: "closeRegion" }
  | { type: "setChartDomain"; domain: [number, number] }
  | { type: "openViewer"; layerId: string }
  | { type: "closeViewer" }
  | { type: "setLayerStatus"; layerId: string; status: LayerStatus };

export function createInitialState(opts: { eventId: string | null; chartDomain: [number, number] }): ExplorerState {
  return {
    selectedEventId: opts.eventId,
    layerVisible: {},
    layerOpacity: {},
    selectedRegionId: null,
    chartDomain: opts.chartDomain,
    viewerLayerId: null,
    layerStatus: {},
  };
}

/** Pure reducer. Switching or clearing the eruption always closes the open regional blurb. */
export function explorerReducer(events: VolcanicEvent[]) {
  return (state: ExplorerState, action: ExplorerAction): ExplorerState => {
    switch (action.type) {
      case "selectEvent": {
        if (action.eventId === state.selectedEventId) return state;
        if (!events.some((e) => e.id === action.eventId)) return state;
        return { ...state, selectedEventId: action.eventId, selectedRegionId: null, viewerLayerId: null };
      }
      case "clearSelection":
        if (state.selectedEventId === null) return state;
        return { ...state, selectedEventId: null, selectedRegionId: null, viewerLayerId: null };
      case "setLayerVisible":
        return { ...state, layerVisible: { ...state.layerVisible, [action.layerId]: action.visible } };
      case "setLayerOpacity":
        return { ...state, layerOpacity: { ...state.layerOpacity, [action.layerId]: Math.max(0, Math.min(1, action.opacity)) } };
      case "openRegion": {
        const current = events.find((e) => e.id === state.selectedEventId);
        if (!current?.regionalImpacts.some((r) => r.id === action.regionId)) return state;
        return { ...state, selectedRegionId: action.regionId };
      }
      case "closeRegion":
        return { ...state, selectedRegionId: null };
      case "setChartDomain":
        return { ...state, chartDomain: action.domain };
      case "openViewer":
        return { ...state, viewerLayerId: action.layerId };
      case "closeViewer":
        return { ...state, viewerLayerId: null };
      case "setLayerStatus":
        return { ...state, layerStatus: { ...state.layerStatus, [action.layerId]: action.status } };
    }
  };
}

export function isLayerVisible(state: ExplorerState, layer: EventMapLayer): boolean {
  return state.layerVisible[layer.id] ?? layer.visibleByDefault ?? true;
}

export function layerOpacity(state: ExplorerState, layer: EventMapLayer): number {
  return state.layerOpacity[layer.id] ?? layer.opacity ?? 0.8;
}
