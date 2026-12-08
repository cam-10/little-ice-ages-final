import { describe, expect, it } from "vitest";
import { isStaleBuildError } from "../lib/staleBuild";

describe("isStaleBuildError", () => {
  it("recognises the errors a renamed code file gives in each browser", () => {
    expect(isStaleBuildError("Failed to fetch dynamically imported module: https://example.github.io/site/assets/mapViewDeps-BLvtjOS1.js")).toBe(true);
    expect(isStaleBuildError("The map could not start: Failed to fetch dynamically imported module: https://x/a.js")).toBe(true);
    expect(isStaleBuildError("Importing a module script failed.")).toBe(true); // Safari
    expect(isStaleBuildError("error loading dynamically imported module: https://x/a.js")).toBe(true); // Firefox
  });

  it("leaves other map errors alone", () => {
    expect(isStaleBuildError("Country outlines could not be loaded (offline, or the map service is blocked).")).toBe(false);
    expect(isStaleBuildError(undefined)).toBe(false);
  });
});
