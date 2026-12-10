import { useEffect } from "react";
import { useSearchParams } from "react-router";
import { events, explorerSettings, globalLayers } from "../content";
import { ExplorerProvider, useExplorer } from "../state/ExplorerContext";
import { MapStage } from "../components/map/MapStage";
import { ClimateRecord } from "../components/charts/ClimateRecord";

/** Keeps ?event=<id> in the address bar in sync (absent = all volcanoes), so a view can be shared or bookmarked. */
function UrlSync() {
  const { state, dispatch } = useExplorer();
  const [params, setParams] = useSearchParams();
  const urlEvent = params.get("event");

  useEffect(() => {
    if (urlEvent === state.selectedEventId) return;
    dispatch(urlEvent ? { type: "selectEvent", eventId: urlEvent } : { type: "clearSelection" });
    // Only react to URL changes (e.g. browser back/forward).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlEvent]);

  useEffect(() => {
    if (params.get("event") === state.selectedEventId) return;
    const next = new URLSearchParams(params);
    if (state.selectedEventId) next.set("event", state.selectedEventId);
    else next.delete("event");
    setParams(next, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.selectedEventId]);

  return null;
}

/** Visually hidden live region announcing the selection to screen-reader users. */
function SelectionAnnouncer() {
  const { selectedEvent } = useExplorer();
  return (
    <div className="sr-only" aria-live="polite">
      {selectedEvent ? `Selected ${selectedEvent.name}, ${selectedEvent.dateLabel ?? selectedEvent.year}.` : "Showing all volcanoes."}
    </div>
  );
}

/** Title → large map → timeline → charts. */
function ExplorerLayout() {
  return (
    // Title, map, timeline and graphs share one wide column so their edges line up.
    <div className="mx-auto w-full max-w-[1760px] space-y-4 px-3 pt-8 pb-12 sm:px-5">
      <header>
        <h1 className="text-3xl font-semibold text-balance sm:text-[34px]">Eruptions, Climate, and Human History</h1>
        <p className="mt-1.5 text-[15.5px] text-text-muted">
          Select a volcano on the map or timeline to read about its overall story, click the blue dots to learn about regional impacts, and explore the sulfur and
          temperature graphs below.
        </p>
      </header>
      <div id="explorer-map">
        <MapStage />
      </div>
      <ClimateRecord />
    </div>
  );
}

export default function ExplorerPage() {
  const [params] = useSearchParams();

  if (!events.length) {
    return (
      <div className="container-prose py-24">
        <h1 className="text-3xl">No events to show</h1>
        <p className="mt-3">Add an event file to src/content/events/ (see docs/ADDING_EVENTS.md).</p>
      </div>
    );
  }

  return (
    <ExplorerProvider
      events={events}
      globalLayers={globalLayers}
      initialEventId={params.get("event") ?? explorerSettings.defaultEventId}
      fullDomain={explorerSettings.timeRange}
      minZoomSpan={explorerSettings.minZoomSpan}
    >
      <UrlSync />
      <SelectionAnnouncer />
      <ExplorerLayout />
    </ExplorerProvider>
  );
}
