import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { GlossaryTerm } from "../../content/glossary";
import { withScripts } from "../../lib/scripts";

const WIDTH = 300;
const GAP = 6;

/**
 * A glossary word inside a blurb. Hover, keyboard focus or a tap shows its
 * definition in a small box. The box is drawn in a portal with fixed
 * positioning so scrolling panels and dialogs never clip it.
 */
export function GlossaryTermPopup({ term, children }: { term: GlossaryTerm; children: string }) {
  const [open, setOpen] = useState(false);
  const [pinned, setPinned] = useState(false); // opened by tap/click: stays until tapped elsewhere
  const [pos, setPos] = useState<{ left: number; top: number; width: number } | null>(null);
  const ref = useRef<HTMLSpanElement>(null);
  const boxRef = useRef<HTMLSpanElement>(null);
  const id = useId();
  const show = open || pinned;

  useLayoutEffect(() => {
    if (!show || !ref.current) return;
    const place = () => {
      const r = ref.current!.getBoundingClientRect();
      const boxH = boxRef.current?.offsetHeight ?? 140;
      const width = Math.min(WIDTH, window.innerWidth - 16);
      const left = Math.max(8, Math.min(window.innerWidth - width - 8, r.left + r.width / 2 - width / 2));
      const above = r.bottom + GAP + boxH > window.innerHeight - 8 && r.top - GAP - boxH > 8;
      setPos({ left, top: above ? r.top - GAP - boxH : r.bottom + GAP, width });
    };
    place();
    const raf = requestAnimationFrame(place); // re-place once the box has its real height
    return () => cancelAnimationFrame(raf);
  }, [show]);

  useEffect(() => {
    if (!show) return;
    const close = () => {
      setOpen(false);
      setPinned(false);
    };
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node) && !boxRef.current?.contains(e.target as Node)) close();
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [show]);

  return (
    <>
      <span
        ref={ref}
        role="button"
        tabIndex={0}
        aria-describedby={show ? id : undefined}
        aria-expanded={show}
        className="cursor-help rounded-sm underline decoration-sky/60 decoration-dotted decoration-[1.5px] underline-offset-[3px] hover:bg-sky-tint focus-visible:bg-sky-tint"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onClick={() => setPinned((p) => !p)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setPinned((p) => !p);
          }
        }}
      >
        {children}
      </span>
      {show &&
        createPortal(
          <span
            ref={boxRef}
            id={id}
            role="tooltip"
            style={{ position: "fixed", left: pos?.left ?? -9999, top: pos?.top ?? -9999, width: pos?.width ?? WIDTH }}
            className="animate-fade-in z-[100] block rounded-lg border border-paper-3 bg-surface p-3 text-left text-[13px] leading-relaxed text-text shadow-lg"
          >
            <span className="mb-1 block font-serif text-[14.5px] font-semibold">{term.term}</span>
            <span className="block">{withScripts(term.definition)}</span>
          </span>,
          document.body,
        )}
    </>
  );
}
