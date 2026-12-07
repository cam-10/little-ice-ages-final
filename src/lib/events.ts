import type { VolcanicEvent } from "../types/event";

/** Converts an ISO date ("1815", "1815-04", "1815-04-10") to a decimal year at the middle of that period. */
export function isoDateToDecimalYear(iso: string): number | null {
  const m = /^(-?\d{1,5})(?:-(\d{1,2})(?:-(\d{1,2}))?)?$/.exec(iso.trim());
  if (!m) return null;
  const year = Number(m[1]);
  if (!m[2]) return year;
  const month = Number(m[2]);
  if (month < 1 || month > 12) return null;
  if (!m[3]) return year + (month - 0.5) / 12;
  const day = Number(m[3]);
  const leap = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  const monthDays = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day < 1 || day > monthDays[month - 1]) return null;
  const daysInYear = leap ? 366 : 365;
  const dayOfYear = monthDays.slice(0, month - 1).reduce((a, b) => a + b, 0) + day;
  return year + (dayOfYear - 0.5) / daysInYear;
}

/**
 * The precise position of an event on the time axis: its start date if given
 * (e.g. 1815-04-05 → 1815.26), otherwise the middle of its year (1815.5).
 */
export function eventTime(event: Pick<VolcanicEvent, "year" | "startDate">): number {
  if (event.startDate) {
    const t = isoDateToDecimalYear(event.startDate);
    if (t !== null && Math.floor(t) === event.year) return t;
  }
  return event.year + 0.5;
}

/** Chronological order: by time on the axis, then by name. Returns a new array. */
export function sortEventsChronologically<T extends VolcanicEvent>(events: readonly T[]): T[] {
  return [...events].sort((a, b) => eventTime(a) - eventTime(b) || a.name.localeCompare(b.name));
}

/**
 * SNAPPING RULE (used when a visitor clicks a chart):
 * select the event whose time on the axis is closest to the clicked time.
 * If two events are exactly equally close, the earlier one wins.
 * Returns null only if there are no events.
 */
export function nearestEvent<T extends VolcanicEvent>(time: number, events: readonly T[]): T | null {
  let best: T | null = null;
  let bestDist = Infinity;
  for (const e of sortEventsChronologically(events)) {
    const d = Math.abs(eventTime(e) - time);
    if (d < bestDist) {
      best = e;
      bestDist = d;
    }
  }
  return best;
}

/** The neighbouring event in chronological order, or null at either end. */
export function adjacentEvent<T extends VolcanicEvent>(
  currentId: string,
  events: readonly T[],
  direction: 1 | -1,
): T | null {
  const sorted = sortEventsChronologically(events);
  const i = sorted.findIndex((e) => e.id === currentId);
  if (i === -1) return sorted[0] ?? null;
  return sorted[i + direction] ?? null;
}

export function formatYear(t: number): string {
  return String(Math.floor(t));
}
