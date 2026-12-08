import { useState } from "react";
import { ClipboardCheck, X } from "lucide-react";
import { contentIssues } from "../../content";

/**
 * Maintainer tool: lists content problems found by the validator.
 * Shown automatically during development (npm run dev). In a deployed site it
 * only appears when the URL contains ?contentcheck.
 */
export function ContentCheckPanel() {
  const enabled = import.meta.env.DEV || (typeof window !== "undefined" && new URLSearchParams(window.location.search).has("contentcheck"));
  const [open, setOpen] = useState(false);
  if (!enabled) return null;
  const errors = contentIssues.filter((i) => i.level === "error").length;
  const warnings = contentIssues.length - errors;
  const summary = `Content check: ${errors ? `${errors} errors` : warnings ? `${warnings} warnings` : "OK"}`;

  // Bottom-right, clear of the map key and the map attribution in the bottom-left.
  return (
    <div className="fixed right-3 bottom-3 z-[90] flex flex-col items-end font-sans">
      {open ? (
        <div className="w-[min(560px,calc(100vw-24px))] overflow-hidden rounded-xl border border-paper-3 bg-surface shadow-xl">
          <div className="flex items-center justify-between border-b border-paper-3 px-4 py-2.5">
            <div className="text-[13px] font-semibold">
              Content check — {errors} error(s), {warnings} warning(s)
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close content check" className="text-text-muted hover:text-text">
              <X size={16} aria-hidden />
            </button>
          </div>
          <div className="scrollbar-thin max-h-[50vh] overflow-y-auto px-4 py-3 text-[12.5px]">
            {contentIssues.length === 0 && <p className="text-sage-ink">No problems found. ✓</p>}
            <ul className="space-y-2">
              {contentIssues.map((i, n) => (
                <li key={n} className="leading-snug">
                  <span className={`mr-1.5 rounded-sm px-1 py-px text-[10px] font-bold uppercase ${i.level === "error" ? "bg-lava text-white" : "bg-amber/20 text-amber-ink"}`}>
                    {i.level}
                  </span>
                  <code className="text-text-muted">{i.where}</code>
                  <div className="mt-0.5">{i.message}</div>
                </li>
              ))}
            </ul>
            <p className="mt-3 border-t border-paper-3 pt-2 text-text-muted">
              Visible to maintainers only (development mode or ?contentcheck). Run “npm run validate” for the full check including file paths.
            </p>
          </div>
        </div>
      ) : (
        // A small icon-and-count pill, so it covers as little of the page as possible; the full wording is its label and tooltip.
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label={summary}
          title={summary}
          className={`inline-flex items-center gap-1 rounded-sm border bg-surface px-2 py-1 text-[12px] font-semibold tabular-nums opacity-80 shadow-sm transition-opacity hover:opacity-100 focus-visible:opacity-100 ${
            errors ? "border-lava text-lava-ink" : warnings ? "border-amber/50 text-amber-ink" : "border-sage/50 text-sage-ink"
          }`}
        >
          <ClipboardCheck size={14} aria-hidden />
          {errors || warnings ? <span aria-hidden>{errors || warnings}</span> : null}
        </button>
      )}
    </div>
  );
}
