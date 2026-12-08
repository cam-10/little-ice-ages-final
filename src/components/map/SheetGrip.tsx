import { useRef, useState, type CSSProperties } from "react";

/** Phone bottom-sheet heights: half leaves the map's dot in view above it; full is for reading. */
const SHEET_HEIGHT = { half: "46vh", full: "72vh" } as const;
export type SheetSize = keyof typeof SHEET_HEIGHT;

/**
 * Height of a phone bottom sheet (sidePanel.ts reads it from --sheet-h; desktop ignores it).
 * Returns the style for the sheet and the props for its grip.
 */
export function useSheetSize(initial: SheetSize) {
  const [size, setSize] = useState<SheetSize>(initial);
  const style = { ["--sheet-h" as string]: SHEET_HEIGHT[size] } as CSSProperties;
  return { size, setSize, style };
}

/**
 * The bar at the top of a phone bottom sheet. Drag it up for the full sheet or
 * down for half; a tap switches between the two. Pointer-only: keyboard and
 * screen-reader users scroll the sheet's content, which works at either height.
 */
export function SheetGrip({ size, onChange }: { size: SheetSize; onChange: (s: SheetSize) => void }) {
  const start = useRef<number | null>(null);
  return (
    <div
      aria-hidden
      className="flex shrink-0 cursor-grab touch-none justify-center pt-2.5 pb-1 active:cursor-grabbing md:hidden"
      onPointerDown={(e) => {
        start.current = e.clientY;
        e.currentTarget.setPointerCapture?.(e.pointerId);
      }}
      onPointerUp={(e) => {
        if (start.current === null) return;
        const dy = e.clientY - start.current;
        start.current = null;
        if (dy < -24) onChange("full");
        else if (dy > 24) onChange("half");
        else onChange(size === "half" ? "full" : "half");
      }}
      onPointerCancel={() => {
        start.current = null;
      }}
    >
      <span className="h-1.5 w-10 rounded-full bg-paper-3" />
    </div>
  );
}
