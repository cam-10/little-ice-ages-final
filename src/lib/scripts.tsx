import type { ReactNode } from "react";

/**
 * Typeset superscripts and subscripts in plain text without changing what was written:
 *  - "km^2", "10^-3" → the number after ^ is raised (km², 10⁻³);
 *  - chemical formulas such as SO2, CO2, H2SO4 → their digits are lowered (SO₂).
 */
const SCRIPT_RE = /\^([-−]?\d+)|\b(SO|CO|H|NO|O)(\d)((?:SO|O)\d?)?\b/g;

export function withScripts(text: string, key = "s"): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(SCRIPT_RE)) {
    if (m.index! > last) out.push(text.slice(last, m.index));
    const k = `${key}-${m.index}`;
    if (m[1] !== undefined) {
      out.push(<sup key={k}>{m[1].replace("-", "−")}</sup>);
    } else {
      // e.g. "H2SO4" → H, ₂, SO, ₄
      const tail = /^(\D+)(\d?)$/.exec(m[4] ?? "");
      out.push(
        <span key={k}>
          {m[2]}
          <sub>{m[3]}</sub>
          {tail && (
            <>
              {tail[1]}
              {tail[2] && <sub>{tail[2]}</sub>}
            </>
          )}
        </span>,
      );
    }
    last = m.index! + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
