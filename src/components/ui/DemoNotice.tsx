import { FlaskConical } from "lucide-react";

/** Small, clearly visible label for illustrative demo material. */
export function DemoNotice({ className = "" }: { className?: string }) {
  return (
    <p role="note" className={`inline-flex items-center gap-1.5 rounded-full bg-lava-tint px-3 py-1 text-[12px] font-medium text-warn ${className}`}>
      <FlaskConical size={13} aria-hidden />
      Illustrative demonstration data — not historical measurements.
    </p>
  );
}
