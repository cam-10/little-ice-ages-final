import { describe, expect, it } from "vitest";
import { render } from "@testing-library/react";
import { withScripts } from "./scripts";

const html = (t: string) => render(<p>{withScripts(t)}</p>).container.innerHTML;

describe("superscripts and subscripts", () => {
  it("raises the number after ^ and keeps the words around it", () => {
    expect(html("about 14.7km^2 of lava")).toBe("<p>about 14.7km<sup>2</sup> of lava</p>");
  });
  it("lowers the digits in chemical formulas", () => {
    expect(html("sulfur dioxide (SO2) gas")).toBe("<p>sulfur dioxide (<span>SO<sub>2</sub></span>) gas</p>");
    expect(html("H2SO4")).toContain("H<sub>2</sub>SO<sub>4</sub>");
  });
  it("leaves years and ordinary numbers alone", () => {
    expect(html("from 1783 to 1785, 27km")).toBe("<p>from 1783 to 1785, 27km</p>");
  });
});
