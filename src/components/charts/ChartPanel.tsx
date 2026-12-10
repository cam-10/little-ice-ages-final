import { memo, useMemo } from "react";
import { scaleLinear, type ScaleLinear } from "d3-scale";
import { area, line } from "d3-shape";
import { AlertTriangle, Loader2 } from "lucide-react";
import type { DataPoint, LoadedDataset } from "../../types/dataset";
import type { VolcanicEvent } from "../../types/event";
import { continuousRuns, sampleAt, valueExtent, visibleSlice } from "../../lib/data/timeSeries";
import { eventTime } from "../../lib/events";
import { InfoPopover } from "../ui/InfoPopover";
import { Link } from "react-router";
import { referencesById } from "../../content";
import { shortCitation } from "../references/referenceFormat";
import { CHART_COLORS, CHART_MARGIN, formatTime, formatValue, panelGeometry, plotWidth, tickFormatter, type PanelGeometry } from "./chartLayout";

/** For "events" datasets: the rows within a few pixels of the cursor, largest first. */
export function eventsNear(dataset: LoadedDataset, x: ScaleLinear<number, number>, t: number): DataPoint[] {
  const pxPerYear = Math.abs(x(1) - x(0)) || 1;
  const tol = Math.max(0.5, 4 / pxPerYear);
  return dataset.points.filter((p) => p.value !== null && Math.abs(p.t - t) <= tol).sort((a, b) => (b.value as number) - (a.value as number));
}

function yScaleFor(dataset: LoadedDataset, x: ScaleLinear<number, number>, g: PanelGeometry) {
  const [d0, d1] = x.domain() as [number, number];
  const visible = visibleSlice(dataset.points, d0, d1);
  const fitted = valueExtent(visible, dataset.config.referenceValue);
  const yDomain: [number, number] =
    dataset.config.yDomain ??
    (dataset.config.chartType === "events" ? [0, Math.max(1, ...visible.filter((p) => p.t >= d0 && p.t <= d1).map((p) => p.value ?? 0)) * 1.05] : fitted ?? [0, 1]);
  return { visible, y: scaleLinear().domain(yDomain).range([g.bottom, g.top]).nice(g.ticks + 1) };
}

/** The static part of a panel (line, band, gridlines, event lines). Memoised so hovering does not redraw it. */
const PanelBody = memo(function PanelBody({
  dataset,
  x,
  width,
  events,
  selected,
  clipId,
}: {
  dataset: LoadedDataset;
  x: ScaleLinear<number, number>;
  width: number;
  events: VolcanicEvent[];
  selected: VolcanicEvent | null;
  clipId: string;
}) {
  const g = panelGeometry(width);
  const PLOT_TOP = g.top;
  const PLOT_BOTTOM = g.bottom;
  const { visible, y } = useMemo(() => yScaleFor(dataset, x, panelGeometry(width)), [dataset, x, width]);
  const yTicks = y.ticks(g.ticks);
  const fmt = tickFormatter(yTicks);
  const runs = continuousRuns(visible);
  const lineGen = line<DataPoint>()
    .x((p) => x(p.t))
    .y((p) => y(p.value as number));
  const bandGen = area<DataPoint>()
    .defined((p) => p.lower != null && p.upper != null)
    .x((p) => x(p.t))
    .y0((p) => y(p.lower as number))
    .y1((p) => y(p.upper as number));
  const right = width - CHART_MARGIN.right;
  const selT = selected ? eventTime(selected) : null;
  const win = selected?.chartWindow;
  const ref = dataset.config.referenceValue;
  const isEvents = dataset.config.chartType === "events";
  // The baseline label sits at the right end of its line, or at the left end when the selected eruption's line would cross it.
  const labelOnLeft = selT !== null && x(selT) > right - 130 && x(selT) <= right;

  return (
    <g>
      <defs>
        <clipPath id={clipId}>
          <rect x={CHART_MARGIN.left} y={0} width={plotWidth(width)} height={g.height} />
        </clipPath>
      </defs>
      {yTicks.map((t) => (
        <g key={t}>
          <line x1={CHART_MARGIN.left} x2={right} y1={y(t)} y2={y(t)} stroke={CHART_COLORS.grid} />
          <text x={CHART_MARGIN.left - 6} y={y(t)} dy="0.32em" textAnchor="end" fontSize={10.5} fill={CHART_COLORS.label} className="tabular-nums">
            {fmt(t)}
          </text>
        </g>
      ))}
      {ref !== undefined && ref >= y.domain()[0] && ref <= y.domain()[1] && (
        <g>
          <line x1={CHART_MARGIN.left} x2={right} y1={y(ref)} y2={y(ref)} stroke={CHART_COLORS.axis} strokeDasharray="3 3" />
          {dataset.config.referenceLabel && (
            <text
              x={labelOnLeft ? CHART_MARGIN.left + 4 : right - 4}
              y={y(ref)}
              dy="-0.4em"
              textAnchor={labelOnLeft ? "start" : "end"}
              fontSize={10.5}
              fill={CHART_COLORS.label}
              stroke={CHART_COLORS.surface}
              strokeWidth={3}
              paintOrder="stroke"
            >
              {dataset.config.referenceLabel}
            </text>
          )}
        </g>
      )}
      <g clipPath={`url(#${clipId})`}>
        {win && <rect x={x(win[0])} width={Math.max(1, x(win[1]) - x(win[0]))} y={PLOT_TOP - 3} height={PLOT_BOTTOM - PLOT_TOP + 6} fill="rgba(166,58,40,0.08)" />}
        {events
          .filter((e) => e.id !== selected?.id)
          .map((e) => (
            <line key={e.id} x1={x(eventTime(e))} x2={x(eventTime(e))} y1={PLOT_TOP - 3} y2={PLOT_BOTTOM + 3} stroke={CHART_COLORS.event} strokeDasharray="2 3" />
          ))}
        {isEvents &&
          visible.map((p, i) =>
            p.value === null ? null : (
              <line key={`e${i}`} x1={x(p.t)} x2={x(p.t)} y1={y(0)} y2={y(p.value)} style={{ stroke: "var(--series)" }} strokeWidth={2} strokeLinecap="butt" />
            ),
          )}
        {!isEvents && runs.map((run, i) => (
          <path key={`b${i}`} d={bandGen(run) ?? undefined} style={{ fill: "var(--series)" }} opacity={0.12} />
        ))}
        {!isEvents && runs.map((run, i) =>
          run.length === 1 ? (
            <circle key={`l${i}`} cx={x(run[0].t)} cy={y(run[0].value as number)} r={1.75} style={{ fill: "var(--series)" }} />
          ) : (
            <path key={`l${i}`} d={lineGen(run) ?? undefined} fill="none" style={{ stroke: "var(--series)" }} strokeWidth={1.25} strokeLinejoin="round" />
          ),
        )}
        {selT !== null && <line x1={x(selT)} x2={x(selT)} y1={PLOT_TOP - 4} y2={PLOT_BOTTOM + 4} stroke={CHART_COLORS.selected} strokeWidth={1.5} />}
      </g>
    </g>
  );
});

function EventReadout({ dataset, x, hoverT }: { dataset: LoadedDataset; x: ScaleLinear<number, number>; hoverT: number }) {
  const near = eventsNear(dataset, x, hoverT);
  if (!near.length) return <span className="text-text-faint">no eruption listed near {Math.floor(hoverT)}</span>;
  const p = near[0];
  const label = p.label && p.label !== "N/A" ? p.label : "unidentified eruption";
  return (
    <span>
      <span className="text-text-faint">{Math.floor(p.t)}:</span> <strong className="font-semibold">{formatValue(p.value as number)}</strong>
      {p.uncertainty != null && <span className="text-text-faint"> ± {formatValue(p.uncertainty)}</span>}{" "}
      <span className="text-text-faint">{dataset.config.units}</span> · {label}
      {near.length > 1 && <span className="text-text-faint"> (+{near.length - 1} more nearby)</span>}
    </span>
  );
}

function Readout({ dataset, x, hoverT }: { dataset: LoadedDataset; x: ScaleLinear<number, number>; hoverT: number | null }) {
  if (hoverT === null || dataset.status !== "ready") return null;
  if (dataset.config.chartType === "events") return <EventReadout dataset={dataset} x={x} hoverT={hoverT} />;
  const s = sampleAt(dataset.points, hoverT);
  const res = dataset.config.temporalResolution;
  if (s.kind === "none") return <span className="text-text-faint">no sample at {formatTime(hoverT, "annual")}</span>;
  if (s.kind === "missing") return <span className="text-warn">{formatTime(s.point.t, res)}: missing value</span>;
  const p = s.point;
  const range = p.lower != null && p.upper != null ? ` (${formatValue(p.lower)} to ${formatValue(p.upper)})` : "";
  return (
    <span>
      <span className="text-text-faint">{formatTime(p.t, res)}:</span> <strong className="font-semibold">{formatValue(p.value as number)}</strong>{" "}
      <span className="text-text-faint">
        {dataset.config.units}
        {range}
      </span>
    </span>
  );
}

/** "Sigl & Toohey, 2024; Toohey & Sigl, 2017", each linking to its entry on the Sources page (repeats of the same citation shown once). */
function ChartSources({ ids }: { ids: string[] }) {
  const seen = new Set<string>();
  const items = ids.flatMap((id) => {
    const r = referencesById.get(id);
    if (!r) return [];
    const text = shortCitation(r);
    if (seen.has(text)) return [];
    seen.add(text);
    return [{ id, text }];
  });
  if (!items.length) return <span className="italic">not yet added</span>;
  return (
    <>
      {items.map((it, i) => (
        <span key={it.id}>
          {i > 0 && "; "}
          <Link to={`/references#ref-${it.id}`} className="link">
            {it.text}
          </Link>
        </span>
      ))}
    </>
  );
}

export function ChartPanel({
  figure,
  dataset,
  x,
  width,
  events,
  selected,
  hoverT,
  brush,
  zoomed = false,
}: {
  /** Figure number shown before the existing title, as in a printed atlas ("Fig. 1"). */
  figure: number;
  dataset: LoadedDataset;
  x: ScaleLinear<number, number>;
  width: number;
  events: VolcanicEvent[];
  selected: VolcanicEvent | null;
  hoverT: number | null;
  brush: [number, number] | null;
  /** True when the time axis is zoomed in; panels without a fixed y range then refit their scale. */
  zoomed?: boolean;
}) {
  const c = dataset.config;
  const g = panelGeometry(width);
  // The readout sits beside the cursor, flipping to its left on the right part of the plot.
  const hoverX = hoverT !== null ? x(hoverT) : 0;
  const flip = hoverX > CHART_MARGIN.left + plotWidth(width) * 0.6;
  const [d0, d1] = x.domain();
  const showReadout = hoverT !== null && hoverT >= d0 && hoverT <= d1;
  const summary = `${c.title} (${c.units}), ${c.variable}. Showing ${Math.round(d0)} to ${Math.round(d1)}. ${
    dataset.coverage ? `Data cover ${Math.floor(dataset.coverage[0])}–${Math.floor(dataset.coverage[1])}.` : ""
  } ${selected ? `Selected event ${selected.name} ${selected.year} is marked.` : "No eruption selected; all eruptions are marked."}`;

  return (
    <div className="pt-2">
      <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 pr-4 text-[12.5px]" style={{ paddingLeft: CHART_MARGIN.left }}>
        <span className="mr-1 text-text-muted tabular-nums">Fig. {figure}</span>
        <span className="chart-series h-[2px] w-3 rounded-full" style={{ ["--ink" as string]: c.color, backgroundColor: "var(--series)" }} aria-hidden />
        <span className="font-medium text-text">{c.title}</span>
        <span className="text-text-faint">{c.units}</span>
        <InfoPopover label={`What does this show? About the ${c.title} graph`}>
          {/* Kept short on purpose: what the data is, and where it comes from. */}
          <span className="block">{c.description}</span>
          <span className="mt-2 block text-[12px] text-text-muted">
            Source: <ChartSources ids={c.sourceIds} />
          </span>
          {/* Problems found while loading the file are shown only while developing, like the Content check badge. */}
          {import.meta.env.DEV && dataset.issues.length > 0 && (
            <span className="mt-1 block text-[11.5px] text-warn">Data notes: {dataset.issues.join(" ")}</span>
          )}
        </InfoPopover>
        {zoomed && !c.yDomain && dataset.status === "ready" && <span className="ml-auto text-[11.5px] text-text-faint">Scale fitted to the zoomed view</span>}
      </div>

      {dataset.status === "loading" && (
        <div className="flex items-center gap-2 text-[12px] text-text-faint" style={{ height: g.height, paddingLeft: CHART_MARGIN.left }} role="status">
          <Loader2 size={13} className="animate-spin" aria-hidden /> Loading…
        </div>
      )}
      {dataset.status === "error" && (
        <div role="alert" className="flex items-center text-[12px] text-warn" style={{ height: g.height, paddingLeft: CHART_MARGIN.left }}>
          <AlertTriangle size={13} className="mr-1.5 shrink-0" aria-hidden />
          {dataset.issues[0] ?? "This dataset could not be loaded."}
        </div>
      )}
      {dataset.status === "ready" && (
        <div className="relative">
        {/* --ink is the dataset's colour; .chart-series lightens it in dark mode (src/styles/index.css) so the lines stay clear. */}
        <svg
          width={width}
          height={g.height}
          role="img"
          aria-label={summary}
          className="chart-series block overflow-visible"
          style={{ ["--ink" as string]: c.color }}
        >
          <PanelBody dataset={dataset} x={x} width={width} events={events} selected={selected} clipId={`clip-${c.id}`} />
          {brush && (
            <rect
              x={x(Math.min(...brush))}
              width={Math.abs(x(brush[1]) - x(brush[0]))}
              y={g.top - 3}
              height={g.bottom - g.top + 6}
              fill="rgba(79,127,174,0.10)"
              stroke="rgba(79,127,174,0.45)"
            />
          )}
          {showReadout && hoverT !== null && <HoverMarker dataset={dataset} x={x} hoverT={hoverT} g={g} />}
        </svg>
        {showReadout && (
          <div
            className="pointer-events-none absolute top-1 z-10 max-w-[min(15rem,60vw)] rounded-md border border-paper-3 bg-surface/95 px-2 py-0.5 text-[11.5px] tabular-nums shadow-sm sm:max-w-none sm:whitespace-nowrap"
            style={flip ? { right: width - hoverX + 8 } : { left: hoverX + 8 }}
          >
            <Readout dataset={dataset} x={x} hoverT={hoverT} />
          </div>
        )}
        </div>
      )}
    </div>
  );
}

function HoverMarker({ dataset, x, hoverT, g }: { dataset: LoadedDataset; x: ScaleLinear<number, number>; hoverT: number; g: PanelGeometry }) {
  const { y } = yScaleFor(dataset, x, g);
  const { top: PLOT_TOP, bottom: PLOT_BOTTOM } = g;
  const isEvents = dataset.config.chartType === "events";
  const s = isEvents ? null : sampleAt(dataset.points, hoverT);
  const ev = isEvents ? eventsNear(dataset, x, hoverT)[0] : undefined;
  return (
    <g pointerEvents="none">
      <line x1={x(hoverT)} x2={x(hoverT)} y1={PLOT_TOP - 4} y2={PLOT_BOTTOM + 4} stroke={CHART_COLORS.cursor} strokeWidth={0.75} opacity={0.6} />
      {ev && <circle cx={x(ev.t)} cy={y(ev.value as number)} r={3} style={{ fill: "var(--series)" }} stroke={CHART_COLORS.surface} strokeWidth={1.5} />}
      {s?.kind === "value" && <circle cx={x(s.point.t)} cy={y(s.point.value as number)} r={3} style={{ fill: "var(--series)" }} stroke={CHART_COLORS.surface} strokeWidth={1.5} />}
    </g>
  );
}
