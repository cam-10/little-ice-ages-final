import type { ContentStatus, DataClassification } from "../../types/common";

const classificationStyle: Record<DataClassification, { label: string; hint: string }> = {
  observational: { label: "Observational", hint: "Direct instrumental or documentary measurements." },
  reconstructed: { label: "Reconstructed", hint: "Inferred from proxies such as ice cores or tree rings." },
  modeled: { label: "Modeled", hint: "Output of a computer model." },
  illustrative: { label: "Illustrative", hint: "Demonstration or teaching graphic — not data." },
};

/** Quiet text label for how data was produced. */
export function ClassificationBadge({ value }: { value: DataClassification }) {
  const s = classificationStyle[value];
  return (
    <span title={s.hint} className="inline-flex items-center rounded-sm border border-paper-3 px-1.5 py-px text-[11px] font-medium text-text-muted">
      {s.label}
    </span>
  );
}

export function StatusBadge({ value }: { value: ContentStatus }) {
  if (value === "reviewed") return null;
  const label = value === "demo-placeholder" ? "Demo text — awaiting student review" : "Draft — awaiting review";
  return <span className="inline-flex items-center text-[11.5px] text-amber-ink italic">{label}</span>;
}

export const classificationInfo = classificationStyle;
