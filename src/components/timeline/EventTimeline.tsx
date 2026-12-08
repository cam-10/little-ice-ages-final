import { useMemo, useRef, type KeyboardEvent } from "react";
import { scaleLinear } from "d3-scale";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { VolcanicEvent } from "../../types/event";
import { adjacentEvent, eventTime } from "../../lib/events";
import { useElementWidth } from "../../hooks/useElementWidth";
import { CHART_MARGIN } from "../charts/chartLayout";

/** Minimum pixel gap between two labels on the same row. */
const LABEL_GAP = 10;
/** Approximate label width in pixels: the year plus the short name (the year alone on narrow screens). */
const labelWidth = (e: VolcanicEvent, compact: boolean) => (compact ? 34 : 34 + (e.shortName ?? e.name).length * 6.6);
/** Below this width (phones) the labels show the year only, so all six fit; the name stays in the button's label and tooltip. */
const COMPACT_WIDTH = 560;
/** Minimum distance between two markers, and the narrowest click target a marker gets. */
const DOT_GAP = 26;
/** A marker with room on both sides gets a wider click target, up to this (a comfortable tap). */
const MAX_HIT = 44;

/**
 * Markers closer than `gap` (e.g. Komagatake 1640 and Parker 1641, about one
 * pixel apart) are fanned out around their shared position so each can be
 * clicked. Input must be in chronological (ascending) order.
 */
export function spreadDots(xs: number[], gap: number): number[] {
  // Groups of markers that would overlap, each centred on its members' mean position.
  let groups = xs.map((x) => ({ xs: [x], center: x }));
  let merged = true;
  while (merged) {
    merged = false;
    for (let i = 0; i < groups.length - 1; i++) {
      const a = groups[i];
      const b = groups[i + 1];
      const aEnd = a.center + ((a.xs.length - 1) * gap) / 2;
      const bStart = b.center - ((b.xs.length - 1) * gap) / 2;
      if (bStart - aEnd < gap) {
        const all = [...a.xs, ...b.xs];
        groups.splice(i, 2, { xs: all, center: all.reduce((s, v) => s + v, 0) / all.length });
        merged = true;
        break;
      }
    }
  }
  return groups.flatMap((g) => g.xs.map((_, i) => g.center + (i - (g.xs.length - 1) / 2) * gap));
}

/**
 * Discrete eruption timeline: one thin line with a marker per configured
 * event at its true chronological position, on the same scale and margins as
 * the charts below (eruptions too close to click apart are fanned out, with a
 * tick at their true date). Only configured events can be selected.
 */
export function EventTimeline({
  events,
  selectedId,
  onSelect,
  fullDomain,
  chartDomain,
}: {
  events: VolcanicEvent[];
  /** Selected eruption, or null when none is selected. */
  selectedId: string | null;
  onSelect: (id: string) => void;
  fullDomain: [number, number];
  chartDomain: [number, number];
}) {
  const [ref, width] = useElementWidth<HTMLDivElement>();
  const buttonRefs = useRef(new Map<string, HTMLButtonElement>());
  const x = useMemo(() => scaleLinear().domain(fullDomain).range([CHART_MARGIN.left, width - CHART_MARGIN.right]), [fullDomain, width]);
  const compact = width > 0 && width < COMPACT_WIDTH;

  // Labels sit above the line when there is room, otherwise below. When both
  // rows are taken (e.g. 1600, 1640 and 1641), the label is nudged sideways
  // just enough to clear its neighbour; the marker stays at the true date.
  const placed = useMemo(() => {
    const trueX = events.map((e) => x(eventTime(e)));
    const dotX = spreadDots(trueX, DOT_GAP);
    const rowEnd = [-Infinity, -Infinity];
    return events.map((e, i) => {
      const px = dotX[i];
      const w = labelWidth(e, compact);
      let row = [0, 1].find((r) => px - w / 2 >= rowEnd[r] + LABEL_GAP);
      let center = px;
      if (row === undefined) {
        row = rowEnd[0] <= rowEnd[1] ? 0 : 1;
        center = rowEnd[row] + LABEL_GAP + w / 2;
      }
      rowEnd[row] = center + w / 2;
      // As wide as the gap to the nearest neighbouring marker allows (never overlapping it), between DOT_GAP and MAX_HIT.
      const room = Math.min(i > 0 ? px - dotX[i - 1] : Infinity, i < dotX.length - 1 ? dotX[i + 1] - px : Infinity);
      const hit = Math.max(DOT_GAP, Math.min(MAX_HIT, room));
      return { e, px, trueX: trueX[i], row, shift: center - px, hit };
    });
  }, [events, x, compact]);

  // With nothing selected, "next" starts at the earliest eruption and "previous" at the latest.
  const prev = selectedId ? adjacentEvent(selectedId, events, -1) : events[events.length - 1] ?? null;
  const next = selectedId ? adjacentEvent(selectedId, events, 1) : events[0] ?? null;
  const zoomed = chartDomain[0] > fullDomain[0] + 0.01 || chartDomain[1] < fullDomain[1] - 0.01;

  const select = (id: string, focus = false) => {
    onSelect(id);
    if (focus) buttonRefs.current.get(id)?.focus();
  };

  const onKey = (e: KeyboardEvent) => {
    const i = events.findIndex((ev) => ev.id === selectedId);
    let target: VolcanicEvent | undefined;
    if (e.key === "ArrowRight" || e.key === "ArrowDown") target = i < 0 ? events[0] : events[Math.min(events.length - 1, i + 1)];
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") target = i < 0 ? events[events.length - 1] : events[Math.max(0, i - 1)];
    if (e.key === "Home") target = events[0];
    if (e.key === "End") target = events[events.length - 1];
    if (target) {
      e.preventDefault();
      select(target.id, true);
    }
  };

  const stepButton = "touch-target absolute top-[30px] inline-flex h-7 w-7 items-center justify-center rounded-full text-text-muted hover:bg-paper-2 hover:text-text disabled:opacity-25";

  const selectedEvent = selectedId ? events.find((ev) => ev.id === selectedId) : undefined;

  return (
    <div>
      <div ref={ref} className="relative h-[72px] select-none">
        <button
          type="button"
          onClick={() => prev && select(prev.id)}
          disabled={!prev}
          aria-label={
            prev ? `${selectedId ? "Previous" : "Latest eruption"}: ${prev.shortName ?? prev.name} ${prev.year}` : "Previous: none"
          }
          className={`${stepButton} left-2`}
        >
          <ChevronLeft size={16} aria-hidden />
        </button>
        <button
          type="button"
          onClick={() => next && select(next.id)}
          disabled={!next}
          aria-label={next ? `${selectedId ? "Next" : "Earliest eruption"}: ${next.shortName ?? next.name} ${next.year}` : "Next: none"}
          className={`${stepButton} right-0`}
        >
          <ChevronRight size={16} aria-hidden />
        </button>

        <div role="radiogroup" aria-label="Volcanic eruptions" onKeyDown={onKey}>
          <div className="absolute top-[43px] h-px bg-paper-3" style={{ left: CHART_MARGIN.left, right: CHART_MARGIN.right }} aria-hidden />
          {zoomed && (
            <div
              className="absolute top-[38px] h-[11px] rounded-full bg-sky-tint"
              style={{ left: x(chartDomain[0]), width: Math.max(4, x(chartDomain[1]) - x(chartDomain[0])) }}
              title="Range shown in the charts"
              aria-hidden
            />
          )}
          {/* Where markers were fanned out, a small tick marks their true shared date on the line. */}
          {placed
            .filter((p) => Math.abs(p.px - p.trueX) > 1)
            .map((p) => (
              <div
                key={`tick-${p.e.id}`}
                className="absolute top-[38px] h-[11px] w-px -translate-x-1/2 bg-text-faint"
                style={{ left: p.trueX }}
                aria-hidden
              />
            ))}
          {placed.map(({ e, px, row, shift, hit }) => {
            const selected = e.id === selectedId;
            return (
              <button
                key={e.id}
                ref={(el) => {
                  if (el) buttonRefs.current.set(e.id, el);
                  else buttonRefs.current.delete(e.id);
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected || (!selectedId && e.id === events[0]?.id) ? 0 : -1}
                aria-label={`${e.name}, ${e.dateLabel ?? e.year}`}
                title={`${e.name} — ${e.location.name}`}
                onClick={() => select(e.id)}
                className="group absolute top-0 h-full -translate-x-1/2"
                // Narrow click target around the marker; the label (a child) stays clickable where it is drawn.
                style={{ left: px, width: hit }}
              >
                <span
                  className={`absolute left-1/2 -translate-x-1/2 text-center leading-tight whitespace-nowrap transition-colors ${
                    row === 0 ? "top-[2px]" : "top-[52px]"
                  } ${selected ? "text-lava-ink" : "text-text-muted group-hover:text-text"}`}
                  style={shift ? { left: `calc(50% + ${shift}px)` } : undefined}
                >
                  <span className="text-[13.5px] font-semibold tabular-nums">{e.year}</span>{" "}
                  {!compact && <span className={`text-[12.5px] ${selected ? "font-medium" : ""}`}>{e.shortName ?? e.name}</span>}
                </span>
                <span
                  className={`absolute top-[43.5px] left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 transition-all ${
                    selected ? "h-4 w-4 border-white bg-lava shadow-[0_0_0_4px_rgba(196,103,62,0.18)]" : "h-2.5 w-2.5 border-white bg-[#b8b2a8] group-hover:bg-lava-soft"
                  }`}
                  aria-hidden
                />
              </button>
            );
          })}
        </div>
      </div>
      {/* Phones show years only on the line, so the selected eruption's name and year are repeated under it. */}
      {compact && selectedEvent && (
        <p className="-mt-0.5 pb-1 text-center text-[13px] text-lava-ink" aria-hidden>
          <span className="font-semibold tabular-nums">{selectedEvent.year}</span> {selectedEvent.shortName ?? selectedEvent.name}
        </p>
      )}
    </div>
  );
}
