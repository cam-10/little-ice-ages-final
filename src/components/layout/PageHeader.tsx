import type { ReactNode } from "react";

/**
 * Standard heading block for the reading pages (About, Sources, How to Use).
 * These pages have no small label above the title (the group chose to drop them);
 * only Home keeps its course line.
 */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="border-b border-paper-3">
      <div className="container-wide py-12">
        <h1 className="max-w-3xl text-4xl font-semibold text-balance">{title}</h1>
        {children && <div className="mt-3 max-w-3xl text-[16px] leading-relaxed text-text-muted">{children}</div>}
      </div>
    </div>
  );
}
