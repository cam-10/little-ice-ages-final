import { describe, expect, it } from "vitest";
import glossary from "../content/glossary";
import references from "../content/references";
import { buildGlossaryMatcher, splitGlossaryTerms } from "./glossary";

describe("glossary", () => {
  it("cites only sources that are on the Sources page", () => {
    const ids = new Set(references.map((r) => r.id));
    for (const g of glossary) {
      expect(g.sourceIds.length, g.id).toBeGreaterThan(0);
      for (const s of g.sourceIds) expect(ids.has(s), `${g.id} → ${s}`).toBe(true);
    }
  });

  it("highlights the first mention of each term only, matching whole words", () => {
    const m = buildGlossaryMatcher(glossary);
    const used = new Set<string>();
    const segs = splitGlossaryTerms("Ice cores and a caldera; more ice cores. Calderas everywhere, unlike icecores.", m, used);
    const terms = segs.filter((s) => s.type === "term").map((s) => s.text);
    expect(terms).toEqual(["Ice cores", "caldera"]);
    expect(segs.map((s) => s.text).join("")).toBe("Ice cores and a caldera; more ice cores. Calderas everywhere, unlike icecores.");
  });

  it("does not match inside accented words (e.g. Veiðivötn is not VEI)", () => {
    const m = buildGlossaryMatcher(glossary);
    expect(splitGlossaryTerms("The Veiðivötn eruption had a VEI of 6.", m, new Set()).filter((s) => s.type === "term").map((s) => s.text)).toEqual(["VEI"]);
  });
});
