import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { Info } from "lucide-react";

/**
 * A small ⓘ button that reveals an explanation. Keyboard and screen-reader friendly.
 * With `text`, the button shows that wording next to the icon instead of the icon alone.
 */
export function InfoPopover({ label, children, align = "left", text }: { label: string; children: ReactNode; align?: "left" | "right"; text?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const wrapRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <span ref={wrapRef} className="relative inline-flex">
      <button
        type="button"
        aria-label={text ? `${text} ${label}` : label}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((o) => !o)}
        className={
          text
            ? "touch-target inline-flex h-6 items-center gap-1 rounded-full border border-paper-3 px-2 text-[12px] text-sky transition-colors hover:bg-paper-2 hover:text-text"
            : "touch-target inline-flex h-5 w-5 items-center justify-center rounded-full text-text-faint transition-colors hover:bg-paper-2 hover:text-text"
        }
      >
        <Info size={13} aria-hidden />
        {text}
      </button>
      {open && (
        <span
          id={id}
          role="note"
          className={`animate-fade-in absolute top-6 z-40 block w-72 rounded-lg border border-paper-3 bg-surface p-3 text-left text-[12.5px] leading-relaxed font-normal tracking-normal text-text normal-case shadow-lg ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {children}
        </span>
      )}
    </span>
  );
}
