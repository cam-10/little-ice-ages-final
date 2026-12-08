/**
 * Shared horizontal layout for the timeline and every chart. All panels use
 * the SAME left/right margins and the same numeric year scale, so the time
 * axes line up exactly regardless of y-axis label length.
 */
export const CHART_MARGIN = { left: 56, right: 16 };
/**
 * Short panels: the graphs are for seeing trends line up with eruptions, not for
 * reading exact values. On wide screens a 84px strip becomes a thin ribbon, so the
 * panels grow a little there (and get a third gridline).
 */
export interface PanelGeometry {
  height: number;
  top: number;
  bottom: number;
  ticks: number;
}
export function panelGeometry(width: number): PanelGeometry {
  if (width >= 900) return { height: 112, top: 6, bottom: 104, ticks: 3 };
  return { height: 84, top: 6, bottom: 76, ticks: 2 };
}

/** Muted chart colours and neutral greys — CSS variables, so they follow light/dark mode (src/styles/index.css). */
export const CHART_COLORS = {
  grid: "var(--color-line)",
  axis: "var(--color-chart-axis)",
  label: "var(--color-text-faint)",
  selected: "var(--color-lava)",
  event: "var(--color-chart-event)",
  cursor: "var(--color-text-muted)",
  /** Background of hover labels and outlines of markers. */
  surface: "var(--color-surface)",
  text: "var(--color-text)",
};

export function plotWidth(width: number): number {
  return Math.max(50, width - CHART_MARGIN.left - CHART_MARGIN.right);
}

/** Formats an axis tick: fewer decimals for larger steps. */
export function tickFormatter(ticks: number[]): (v: number) => string {
  const step = ticks.length > 1 ? Math.abs(ticks[1] - ticks[0]) : 1;
  const decimals = Math.max(0, Math.min(3, -Math.floor(Math.log10(step || 1))));
  return (v) => {
    const s = v.toFixed(decimals);
    return s.startsWith("-") ? `−${s.slice(1)}` : s;
  };
}

export function formatValue(v: number): string {
  const abs = Math.abs(v);
  const s = abs >= 100 ? v.toFixed(0) : abs >= 10 ? v.toFixed(1) : v.toFixed(2);
  return s.startsWith("-") ? `−${s.slice(1)}` : s;
}

/** "1815" for annual points, "Apr 1815" for monthly/finer points. */
export function formatTime(t: number, resolution?: string): string {
  const year = Math.floor(t);
  if (resolution === "monthly" || resolution === "seasonal" || (t - year > 0.01 && resolution !== "annual" && resolution !== "decadal")) {
    const month = Math.min(11, Math.floor((t - year) * 12));
    return `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][month]} ${year}`;
  }
  return String(year);
}
