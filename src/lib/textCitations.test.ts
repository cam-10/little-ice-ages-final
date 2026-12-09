import { describe, expect, it } from "vitest";
import { events, references, referencesById } from "../content";
import { findTextCitations, matchCitation, parseTextCitations } from "./textCitations";

const ref = (id: string) => referencesById.get(id)!;

describe("typed APA citations", () => {
  it("matches author–date citations, with page or section numbers and 'as cited in'", () => {
    expect(matchCitation("Raible et al., 2016", [], references)).toBe("raible-2016");
    expect(matchCitation("Thordarson & Self, 1993", [], references)).toBe("thordarson-self-1993");
    expect(matchCitation("Grattan et al., 2005, pp. 647–648", [], references)).toBe("grattan-2005");
    expect(matchCitation("Wieners & Hálfdanarson, 2024, Section 6.2", [], references)).toBe("wieners-halfdanarson-2024");
    expect(matchCitation("Volney, 1788, as cited in Oman et al., 2006, p. 1", [], references)).toBe("oman-2006");
  });

  it("prefers the blurb's own sources when the same author and year appear twice", () => {
    // Global Volcanism Program 2026 is both the whole database and the Tambora profile.
    expect(matchCitation("Global Volcanism Program, 2026", [ref("gvp-tambora")], references)).toBe("gvp-tambora");
  });

  it("keeps the wording exactly and leaves dates in brackets alone", () => {
    const text = "Cold summers (1815-1818) followed (NASA, 2000; Robock, 2000).";
    const segs = parseTextCitations(text, [], references);
    const rebuilt = segs
      .map((s) => (s.type === "text" || s.type === "narrative" ? s.text : `(${s.parts.map((p, i) => (i ? s.separators[i - 1] : "") + p.text).join("")})`))
      .join("");
    expect(rebuilt).toBe(text);
    expect(segs.filter((s) => s.type === "cite")).toHaveLength(1);
  });

  it("every citation typed in a volcano overview or regional blurb links to a source", () => {
    const unmatched: string[] = [];
    for (const e of events) {
      const o = e.overview;
      const blocks: [string, string, string[]][] = [];
      if (o) for (const k of ["description", "climaticImpacts", "socialSignificance"] as const) if (o[k]) blocks.push([e.id, o[k]!, o.sourceIds]);
      for (const r of e.regionalImpacts) if (r.summary) blocks.push([`${e.id} / ${r.locationName}`, r.summary, r.sourceIds]);
      for (const [where, text, ids] of blocks) {
        const own = ids.map((id) => referencesById.get(id)!).filter(Boolean);
        for (const c of findTextCitations(text, own, references)) if (!c.id) unmatched.push(`${where}: (${c.text})`);
        // Citations in another style (e.g. "Kleemann 2023, 1") would slip past the matcher entirely.
        for (const m of text.matchAll(/\(([^()]*[A-Za-z.]\s+\d{4}[^()]*)\)/g)) if (!/,\s*\d{4}/.test(m[1])) unmatched.push(`${where}: (${m[1]}) is not APA`);
      }
    }
    expect(unmatched).toEqual([]);
  });
});

describe("title used as the author", () => {
  it("links an italic title citation that has its own brackets", () => {
    const text = "famine (*The Eruption of Mount Tambora (1815-1818)*, 2023).";
    const segs = parseTextCitations(text, [], references);
    const cite = segs.find((s) => s.type === "cite");
    expect(cite && cite.type === "cite" && cite.parts[0].id).toBe("smith-climatelit-tambora-2023");
  });
});

describe("citations in the sentence (narrative APA)", () => {
  it("links the name and year together", () => {
    const segs = parseTextCitations("During what Brook (2023) calls the Chongzhen Slough, Gao et al. (2021) argue", [], references);
    const narr = segs.filter((s) => s.type === "narrative");
    expect(narr.map((s) => s.type === "narrative" && [s.text, s.id])).toEqual([
      ["Brook (2023)", "brook-2023"],
      ["Gao et al. (2021)", "gao-2021"],
    ]);
  });
});
