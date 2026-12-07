import { RotateCcw, ZoomIn, ZoomOut } from "lucide-react";
import { useExplorer } from "../../state/ExplorerContext";
import { useDatasets } from "../../hooks/useDatasets";
import { datasets as datasetConfigs } from "../../content";
import { eventTime } from "../../lib/events";
import { zoomDomain } from "../../lib/data/timeSeries";
import { EventTimeline } from "../timeline/EventTimeline";
import { DemoNotice } from "../ui/DemoNotice";
import { IconButton } from "../ui/Button";
import { SyncedCharts } from "./SyncedCharts";

/** The discrete timeline directly above the synchronised temperature charts, as one clean figure. */
export function ClimateRecord() {
  const { state, dispatch, events, selectedEvent, fullDomain, minZoomSpan } = useExplorer();
  const datasets = useDatasets(datasetConfigs);
  const domain = state.chartDomain;
  const setDomain = (d: [number, number]) => dispatch({ type: "setChartDomain", domain: d });
  const zoomed = domain[0] > fullDomain[0] + 0.01 || domain[1] < fullDomain[1] - 0.01;
  const anyDemo = datasetConfigs.some((d) => d.isDemo);
  const select = (id: string) => dispatch({ type: "selectEvent", eventId: id });

  return (
    <section aria-label="Eruption timeline and climate records" className="card px-2 pt-3 pb-2 sm:px-4">
      {/* Timeline and charts share one scroll container so they stay aligned on narrow screens. */}
      <div className="scrollbar-thin overflow-x-auto">
        <div className="min-w-[620px]">
          <EventTimeline events={events} selectedId={selectedEvent?.id ?? null} onSelect={select} fullDomain={fullDomain} chartDomain={domain} />

          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 pr-1 pl-14">
            {anyDemo ? <DemoNotice /> : <span />}
            <div className="flex items-center gap-0.5" role="toolbar" aria-label="Chart zoom">
              <IconButton
                label={selectedEvent ? "Zoom in around the selected eruption" : "Zoom in"}
                onClick={() => setDomain(zoomDomain(domain, 0.5, selectedEvent ? eventTime(selectedEvent) : (domain[0] + domain[1]) / 2, fullDomain, minZoomSpan))}
              >
                <ZoomIn size={15} aria-hidden />
              </IconButton>
              <IconButton label="Zoom out" onClick={() => setDomain(zoomDomain(domain, 2, (domain[0] + domain[1]) / 2, fullDomain, minZoomSpan))} disabled={!zoomed}>
                <ZoomOut size={15} aria-hidden />
              </IconButton>
              <IconButton label="Reset zoom" onClick={() => setDomain(fullDomain)} disabled={!zoomed}>
                <RotateCcw size={14} aria-hidden />
              </IconButton>
            </div>
          </div>

          <SyncedCharts
            datasets={datasets}
            events={events}
            selected={selectedEvent}
            domain={domain}
            fullDomain={fullDomain}
            minZoomSpan={minZoomSpan}
            onDomainChange={setDomain}
            onSelectEvent={select}
          />
        </div>
      </div>
    </section>
  );
}
