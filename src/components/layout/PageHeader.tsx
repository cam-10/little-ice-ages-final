import type { ReactNode } from "react";

/** Standard heading block for the reading pages (About, Sources, How to Use). */
export function PageHeader({ eyebrow, title, children }: { eyebrow: string; title: string; children?: ReactNode }) {
  return (
    <div className="border-b border-paper-3">
      <div className="container-wide py-12">
        <div className="eyebrow text-sage-ink">{eyebrow}</div>
        <h1 className="mt-2 max-w-3xl text-4xl font-semibold">{title}</h1>
        {children && <div className="mt-3 max-w-3xl text-[16px] leading-relaxed text-text-muted">{children}</div>}
      </div>
    </div>
  );
}
