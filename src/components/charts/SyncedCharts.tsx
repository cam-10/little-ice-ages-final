import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { scaleLinear } from "d3-scale";
import type { LoadedDataset } from "../../types/dataset";
import type { VolcanicEvent } from "../../types/event";
import { eventTime, nearestEvent } from "../../lib/events";
import { clampDomain, zoomDomain } from "../../lib/data/timeSeries";
import { useElementWidth } from "../../hooks/useElementWidth";
import { ChartPanel, eventsNear } from "./ChartPanel";
import { CHART_COLORS, CHART_MARGIN } from "./chartLayout";

const DRAG_THRESHOLD_PX = 6;

/**
 * Four (or more) vertically stacked charts sharing ONE numeric year scale.
 *  - hover anywhere → a cursor and readouts appear on every chart (no map updates)
 *  - click → the nearest configured eruption is selected (see nearestEvent)
 *  - drag → zoom all charts to the dragged range
 */
export function SyncedCharts({
  datasets,
  events,
  selected,
  domain,
  fullDomain,
  minZoomSpan,
  onDomainChange,
  onSelectEvent,
}: {
  datasets: LoadedDataset[];
  events: VolcanicEvent[];
  /** Selected eruption, or null when none is selected. */
  selected: VolcanicEvent | null;
  domain: [number, number];
  fullDomain: [number, number];
  minZoomSpan: number;
  onDomainChange: (d: [number, number]) => void;
  onSelectEvent: (id: string) => void;
}) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const [hoverT, setHoverT] = useState<number | null>(null);
  const [brush, setBrush] = useState<[number, number] | null>(null);
  const drag = useRef<{ startX: number; startT: number; moved: boolean } | null>(null);

  const x = useMemo(() => scaleLinear().domain(domain).range([CHART_MARGIN.left, width - CHART_MARGIN.right]), [domain, width]);

  const timeAt = (clientX: number) => {
    const rect = ref.current!.getBoundingClientRect();
    const px = Math.max(CHART_MARGIN.left, Math.min(width - CHART_MARGIN.right, clientX - rect.left));
    return x.invert(px);
  };

  /**
   * The pointer cursor snaps onto a sulfur bar it is within a few pixels of, so
   * every graph's readout and the year on the axis name that bar's year (one
   * year for the whole cursor, not the pointer's year on some graphs and the
   * bar's on another).
   */
  const snapToBar = (t: number) => {
    for (const d of datasets) {
      if (d.config.chartType !== "events" || d.status !== "ready") continue;
      const near = eventsNear(d, x, t);
      if (near.length) return near[0].t;
    }
    // Otherwise a whole year, so the year on the axis and every graph's readout agree.
    return Math.round(t);
  };

  const fromControl = (e: PointerEvent) => !!(e.target as HTMLElement).closest("button, a, [role=note]");

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || fromControl(e)) return;
    const t = timeAt(e.clientX);
    drag.current = { startX: e.clientX, startT: t, moved: false };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (fromControl(e) && !drag.current) return;
    const t = timeAt(e.clientX);
    const d = drag.current;
    setHoverT(d?.moved ? t : snapToBar(t));
    if (d) {
      if (Math.abs(e.clientX - d.startX) > DRAG_THRESHOLD_PX) d.moved = true;
      if (d.moved) setBrush([d.startT, t]);
    }
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    drag.current = null;
    setBrush(null);
    if (!d) return;
    const t = timeAt(e.clientX);
    if (d.moved) {
      onDomainChange(clampDomain([Math.min(d.startT, t), Math.max(d.startT, t)], fullDomain, minZoomSpan));
    } else {
      // A click: snap to the nearest configured eruption using the real numeric time.
      const ev = nearestEvent(t, events);
      if (ev) onSelectEvent(ev.id);
    }
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 1;
    const current = hoverT ?? (selected ? eventTime(selected) : (domain[0] + domain[1]) / 2);
    switch (e.key) {
      case "ArrowLeft":
        setHoverT(Math.max(domain[0], current - step));
        break;
      case "ArrowRight":
        setHoverT(Math.min(domain[1], current + step));
        break;
      case "Enter":
      case " ": {
        const ev = nearestEvent(current, events);
        if (ev) onSelectEvent(ev.id);
        break;
      }
      case "+":
      case "=":
        onDomainChange(zoomDomain(domain, 0.6, current, fullDomain, minZoomSpan));
        break;
      case "-":
        onDomainChange(zoomDomain(domain, 1 / 0.6, current, fullDomain, minZoomSpan));
        break;
      case "Escape":
        setHoverT(null);
        break;
      default:
        return;
    }
    e.preventDefault();
  };

  const ticks = x.ticks(Math.max(3, Math.floor(width / 90)));
  const selT = selected ? eventTime(selected) : null;
  const zoomed = domain[0] > fullDomain[0] + 0.01 || domain[1] < fullDomain[1] - 0.01;
  // Hide the selected-year pill while the hover pill would sit on top of it (the hover pill shows the year).
  const pillsOverlap = hoverT !== null && selT !== null && Math.abs(x(hoverT) - x(selT)) < 42;
  const selVisible = selT !== null && selT >= domain[0] && selT <= domain[1] && !pillsOverlap;

  return (
    <div
      ref={ref}
      className="relative cursor-crosshair touch-pan-y outline-offset-2"
      tabIndex={0}
      role="group"
      aria-label="Synchronised climate charts. Use left and right arrows to move the cursor (Shift for 10 years), Enter to select the nearest eruption, plus and minus to zoom."
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => {
        drag.current = null;
        setBrush(null);
      }}
      onPointerLeave={() => !drag.current && setHoverT(null)}
      onKeyDown={onKeyDown}
      onBlur={() => setHoverT(null)}
    >
      {datasets.map((d, i) => (
        <ChartPanel key={d.config.id} figure={i + 1} dataset={d} x={x} width={width} events={events} selected={selected} hoverT={hoverT} brush={brush} zoomed={zoomed} />
      ))}

      {/* Shared time axis */}
      <svg width={width} height={30} className="block overflow-visible" aria-hidden>
        <line x1={CHART_MARGIN.left} x2={width - CHART_MARGIN.right} y1={4} y2={4} stroke={CHART_COLORS.axis} />
        {ticks.map((t) => (
          <g key={t} transform={`translate(${x(t)},4)`}>
            <line y2={4} stroke={CHART_COLORS.axis} />
            <text y={17} textAnchor="middle" fontSize={10.5} fill={CHART_COLORS.label} className="tabular-nums">
              {Math.round(t)}
            </text>
          </g>
        ))}
        {selVisible && (
          <g transform={`translate(${x(selT)},4)`}>
            <rect x={-20} y={6} width={40} height={16} rx={2} fill={CHART_COLORS.selected} />
            <text y={17.5} textAnchor="middle" fontSize={10.5} fontWeight={700} fill="#fff">
              {selected?.year}
            </text>
          </g>
        )}
        {hoverT !== null && (
          <g transform={`translate(${x(hoverT)},4)`}>
            <rect x={-20} y={6} width={40} height={16} rx={2} fill={CHART_COLORS.surface} stroke={CHART_COLORS.axis} />
            <text y={17.5} textAnchor="middle" fontSize={10.5} fontWeight={600} fill={CHART_COLORS.text}>
              {Math.floor(hoverT)}
            </text>
          </g>
        )}
      </svg>
    </div>
  );
}
