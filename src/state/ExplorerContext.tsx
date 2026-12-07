import { createContext, useContext, useMemo, useReducer, type ReactNode } from "react";
import type { VolcanicEvent } from "../types/event";
import type { EventMapLayer } from "../types/mapLayer";
import { createInitialState, explorerReducer, type ExplorerAction, type ExplorerState } from "./explorerState";

interface ExplorerContextValue {
  state: ExplorerState;
  dispatch: (action: ExplorerAction) => void;
  events: VolcanicEvent[];
  /** The selected eruption, or null when the visitor is looking at all volcanoes. */
  selectedEvent: VolcanicEvent | null;
  /** Map layers for the selected eruption plus layers shared by all eruptions (none when nothing is selected). */
  activeLayers: EventMapLayer[];
  fullDomain: [number, number];
  minZoomSpan: number;
}

const ExplorerContext = createContext<ExplorerContextValue | null>(null);

export function ExplorerProvider(props: {
  events: VolcanicEvent[];
  globalLayers: EventMapLayer[];
  /** Eruption to select on load, or null to start with all volcanoes. */
  initialEventId: string | null;
  fullDomain: [number, number];
  minZoomSpan: number;
  children: ReactNode;
}) {
  const { events, globalLayers } = props;
  const reducer = useMemo(() => explorerReducer(events), [events]);
  const [state, dispatch] = useReducer(reducer, undefined, () =>
    createInitialState({
      eventId: events.some((e) => e.id === props.initialEventId) ? props.initialEventId : null,
      chartDomain: props.fullDomain,
    }),
  );
  const selectedEvent = events.find((e) => e.id === state.selectedEventId) ?? null;
  const activeLayers = useMemo(() => (selectedEvent ? [...selectedEvent.mapLayers, ...globalLayers] : []), [selectedEvent, globalLayers]);

  const value = useMemo<ExplorerContextValue>(
    () => ({ state, dispatch, events, selectedEvent, activeLayers, fullDomain: props.fullDomain, minZoomSpan: props.minZoomSpan }),
    [state, events, selectedEvent, activeLayers, props.fullDomain, props.minZoomSpan],
  );
  return <ExplorerContext.Provider value={value}>{props.children}</ExplorerContext.Provider>;
}

export function useExplorer(): ExplorerContextValue {
  const ctx = useContext(ExplorerContext);
  if (!ctx) throw new Error("useExplorer must be used inside <ExplorerProvider>");
  return ctx;
}
