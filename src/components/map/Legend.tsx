import type { LegendItem, LegendSpec } from "../../types/mapLayer";

export function Swatch({ symbol, color }: { symbol: LegendItem["symbol"]; color: string }) {
  switch (symbol) {
    case "fill":
      return <span className="h-2.5 w-3.5 rounded-[2px] border" style={{ backgroundColor: `${color}55`, borderColor: color }} aria-hidden />;
    case "line":
      return <span className="h-0.5 w-3.5 rounded" style={{ backgroundColor: color }} aria-hidden />;
    case "arrow":
      return (
        <svg width="16" height="8" viewBox="0 0 16 8" aria-hidden>
          <path d="M1 4 H12 M9 1 L13 4 L9 7" stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "point":
      return <span className="h-2.5 w-2.5 rounded-full border border-white" style={{ backgroundColor: color }} aria-hidden />;
  }
}

/** Compact legend: one line per entry. */
export function Legend({ legend }: { legend?: LegendSpec }) {
  if (!legend) return null;
  return (
    <div className="space-y-1">
      {legend.items?.map((item) => (
        <div key={item.label} className="flex items-center gap-2 text-[11.5px] text-text-muted">
          <span className="flex w-4 justify-center">
            <Swatch symbol={item.symbol} color={item.color} />
          </span>
          {item.label}
        </div>
      ))}
      {legend.gradient && (
        <div className="flex items-center gap-1.5 text-[10.5px] text-text-faint">
          <span>{legend.gradient.minLabel}</span>
          <span className="h-1.5 w-16 rounded-full border border-paper-3" style={{ background: `linear-gradient(90deg, ${legend.gradient.colors.join(", ")})` }} aria-hidden />
          <span>{legend.gradient.maxLabel}</span>
        </div>
      )}
      {legend.note && <p className="text-[10.5px] leading-snug text-text-faint italic">{legend.note}</p>}
    </div>
  );
}
