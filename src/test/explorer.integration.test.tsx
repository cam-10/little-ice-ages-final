// Interaction tests for the explorer and homepage in a simulated browser (jsdom).
// The ArcGIS map is replaced by a stub that shows the shared state it
// receives and exposes the regional-impact dots as buttons; real map rendering
// is checked manually in a browser.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router";
import ExplorerPage from "../pages/ExplorerPage";
import HomePage from "../pages/HomePage";
import { VideoPlayer } from "../components/videos/VideoPlayer";
import { useExplorer } from "../state/ExplorerContext";
import { events } from "../content";

vi.mock("../components/map/ArcGISMapCanvas", () => ({
  default: function MapStub() {
    const { selectedEvent, events, dispatch } = useExplorer();
    // Mirrors what the real map draws: every volcano when none is selected, otherwise only the selected one and its dots.
    const volcanoes = selectedEvent ? [selectedEvent] : events;
    return (
      <div data-testid="map-stub">
        <span data-testid="map-event">{selectedEvent?.id ?? "none"}</span>
        {volcanoes.map((e) => (
          <button key={e.id} type="button" onClick={() => dispatch({ type: "selectEvent", eventId: e.id })}>
            volcano {e.id}
          </button>
        ))}
        {(selectedEvent?.regionalImpacts ?? []).map((r) => (
          <button key={r.id} type="button" onClick={() => dispatch({ type: "openRegion", regionId: r.id })}>
            dot {r.id}
          </button>
        ))}
      </div>
    );
  },
}));

function LocationProbe() {
  const loc = useLocation();
  return <span data-testid="location">{loc.search}</span>;
}

function renderExplorer(url = "/explorer?event=tambora-1815") {
  return render(
    <MemoryRouter initialEntries={[url]}>
      <Routes>
        <Route
          path="/explorer"
          element={
            <>
              <ExplorerPage />
              <LocationProbe />
            </>
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

// jsdom has no layout, so the charts fall back to 960px wide: plot spans x=56…944 for 1200…1850.
const xFor = (year: number) => 56 + ((year - 1200) / 650) * 888;
const timelineRadio = (name: RegExp) => within(screen.getByRole("radiogroup")).getByRole("radio", { name });
const charts = () => screen.getByRole("group", { name: /Synchronised climate charts/ });
const selectedAxisLabel = () => charts().querySelector("svg:last-of-type text[font-weight='700']")?.textContent;
const overviewCard = () => screen.getAllByRole("article", { name: /^Volcano overview:/ })[0];
const impactPanel = () => screen.queryByRole("complementary", { name: /./ });
const clickChartAt = (year: number) => {
  fireEvent.pointerDown(charts(), { clientX: xFor(year), button: 0 });
  fireEvent.pointerUp(charts(), { clientX: xFor(year), button: 0 });
};
const chartsReady = () => waitFor(() => expect(screen.getAllByRole("img", { name: /Southern Hemisphere/ }).length).toBe(1));

beforeEach(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string) => new Response(readFileSync(resolve(__dirname, "../../public", String(url).replace(/^\/+/, "")), "utf8"))),
  );
});

describe("Climate Explorer — six eruptions", () => {
  it("every eruption is selectable and shows its own name, date and location everywhere", async () => {
    renderExplorer("/explorer?event=samalas-1257");
    await chartsReady();
    const expected = [
      ["samalas-1257", /Samalas/, "1257", "Lombok, Indonesia"],
      ["huaynaputina-1600", /Huaynaputina/, "1600", "Moquegua Region, southern Peru"],
      ["komagatake-1640", /Komagatake/, "1640", "Southern Hokkaido, Japan"],
      ["parker-1641", /Parker/, "1641", "Mindanao, Philippines"],
      ["laki-1783", /Laki/, "1783", "Lakagígar fissure, southern Iceland"],
      ["tambora-1815", /Tambora/, "1815", "Sumbawa, Indonesia"],
    ] as const;
    for (const [id, name, year, place] of expected) {
      fireEvent.click(timelineRadio(name));
      expect(timelineRadio(name)).toHaveAttribute("aria-checked", "true");
      expect(screen.getByTestId("map-event")).toHaveTextContent(id);
      expect(overviewCard()).toHaveAccessibleName(name);
      expect(overviewCard()).toHaveTextContent(year);
      expect(overviewCard()).toHaveTextContent(place);
      expect(selectedAxisLabel()).toBe(year);
      expect(screen.getByRole("img", { name: /Northern Hemisphere/ })).toHaveAccessibleName(new RegExp(`Selected event .* ${year} is marked`));
      await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent(`event=${id}`));
    }
  });

  it("places the six eruptions at their true chronological positions", async () => {
    renderExplorer();
    await chartsReady();
    // Timeline width also falls back to 960px with the same margins as the charts.
    const left = (name: RegExp) => parseFloat((timelineRadio(name) as HTMLElement).style.left);
    const gap = (a: RegExp, b: RegExp) => left(b) - left(a);
    // 1257→1600 is 343 years; 1600→1640 is 40 years: spacing must scale with time, not be even.
    expect(gap(/Samalas/, /Huaynaputina/) / gap(/Huaynaputina/, /Komagatake/)).toBeGreaterThan(7);
    expect(left(/Samalas/)).toBeCloseTo(xFor(1257.5), 0);
    expect(left(/Tambora/)).toBeCloseTo(xFor(1815.26), 0);
  });

  it("clicking a graph selects the nearest eruption on the 1200–1850 axis", async () => {
    renderExplorer();
    await chartsReady();
    const cases: [number, RegExp][] = [
      [1300, /Samalas/],
      [1610, /Huaynaputina/],
      [1630, /Komagatake/],
      [1655, /Parker/],
      [1795, /Laki/],
      [1805, /Tambora/],
    ];
    for (const [year, name] of cases) {
      clickChartAt(year);
      expect(timelineRadio(name)).toHaveAttribute("aria-checked", "true");
    }
  });

  it("shows only the two hemispheric temperature charts, with the Mann & Jones values", async () => {
    renderExplorer();
    await chartsReady();
    const panels = screen.getAllByRole("img", { name: /temperature/ });
    expect(panels.map((p) => p.getAttribute("aria-label")!.split(" (")[0])).toEqual([
      "Northern Hemisphere temperature",
      "Southern Hemisphere temperature",
    ]);
    expect(screen.queryByRole("img", { name: /forcing|Solar/i })).toBeNull();
    expect(screen.queryByText(/Illustrative demonstration data/)).toBeNull(); // real data → no demo note
    // Hovering 1815 shows each dataset's own value for that year (NH −0.408, SH −0.268).
    fireEvent.pointerMove(charts(), { clientX: xFor(1815.2) });
    expect(charts()).toHaveTextContent(/1815: −0\.41 °C anomaly/);
    expect(charts()).toHaveTextContent(/1815: −0\.27 °C anomaly/);
    expect(screen.getByTestId("map-event")).toHaveTextContent("tambora-1815");
  });

  it("dragging zooms both charts together and reset restores 1200–1850", async () => {
    renderExplorer();
    await chartsReady();
    fireEvent.pointerDown(charts(), { clientX: xFor(1580), button: 0 });
    fireEvent.pointerMove(charts(), { clientX: xFor(1660) });
    fireEvent.pointerUp(charts(), { clientX: xFor(1660), button: 0 });
    for (const name of [/Northern Hemisphere/, /Southern Hemisphere/]) {
      expect(screen.getByRole("img", { name })).toHaveAccessibleName(/Showing 1580 to 1660/);
    }
    expect(timelineRadio(/Tambora/)).toHaveAttribute("aria-checked", "true");
    fireEvent.click(screen.getByRole("button", { name: "Reset zoom" }));
    expect(screen.getByRole("img", { name: /Southern Hemisphere/ })).toHaveAccessibleName(/Showing 1200 to 1850/);
  });

  it("previous/next step through all six eruptions in order", async () => {
    renderExplorer("/explorer?event=samalas-1257");
    await screen.findByTestId("map-event");
    for (const id of ["huaynaputina-1600", "komagatake-1640", "parker-1641", "laki-1783", "tambora-1815"]) {
      fireEvent.click(screen.getByRole("button", { name: /^Next:/ }));
      expect(screen.getByTestId("map-event")).toHaveTextContent(id);
    }
    expect(screen.getByRole("button", { name: /^Next:/ })).toBeDisabled();
  });
});

describe("Map: all volcanoes vs. one selected volcano", () => {
  const mapButtons = (prefix: "volcano" | "dot") =>
    within(screen.getByTestId("map-stub"))
      .queryAllByRole("button")
      .map((b) => b.textContent!)
      .filter((t) => t.startsWith(`${prefix} `))
      .map((t) => t.slice(prefix.length + 1));

  it("has no map-layer toggles at all", async () => {
    renderExplorer();
    await screen.findByTestId("map-event");
    expect(screen.queryByRole("group", { name: "Map layers" })).toBeNull();
    for (const name of [/Ocean Circulation/, /Atmospheric Circulation/, /Sulfur/, /Social Impacts/, /Volcanic Activity/]) {
      expect(screen.queryByRole("button", { name })).toBeNull();
    }
  });

  it("opens with no volcano selected: every volcano, no regional dots, no URL parameter", async () => {
    renderExplorer("/explorer");
    await screen.findByTestId("map-event");
    expect(screen.getByTestId("map-event")).toHaveTextContent("none");
    expect(mapButtons("volcano")).toEqual(events.map((e) => e.id));
    expect(mapButtons("dot")).toEqual([]);
    expect(overviewCard()).toHaveAccessibleName("Volcano overview: all volcanoes");
    expect(within(screen.getByRole("radiogroup")).queryByRole("radio", { checked: true })).toBeNull();
    expect(screen.getByTestId("location")).toHaveTextContent(/^$/);
  });

  it("selecting a volcano shows only that volcano and its dots; 'All volcanoes' goes back", async () => {
    renderExplorer("/explorer");
    await screen.findByTestId("map-event");
    fireEvent.click(screen.getByRole("button", { name: "volcano laki-1783" }));
    expect(mapButtons("volcano")).toEqual(["laki-1783"]);
    expect(mapButtons("dot")).toEqual(events.find((e) => e.id === "laki-1783")!.regionalImpacts.map((r) => r.id));
    await waitFor(() => expect(screen.getByTestId("location")).toHaveTextContent("event=laki-1783"));

    // Open a blurb, then go back to all volcanoes: the blurb closes and the dots disappear.
    fireEvent.click(screen.getByRole("button", { name: "dot laki-egypt" }));
    expect(impactPanel()).not.toBeNull();
    fireEvent.click(within(overviewCard()).getByRole("button", { name: /All volcanoes/ }));
    expect(screen.getByTestId("map-event")).toHaveTextContent("none");
    expect(mapButtons("volcano")).toEqual(events.map((e) => e.id));
    expect(mapButtons("dot")).toEqual([]);
    expect(impactPanel()).toBeNull();
    await waitFor(() => expect(screen.getByTestId("location")).not.toHaveTextContent("event="));
  });

  it("the overview card lists every volcano to pick from when none is selected", async () => {
    renderExplorer("/explorer");
    await screen.findByTestId("map-event");
    fireEvent.click(within(overviewCard()).getByRole("button", { name: /Huaynaputina/ }));
    expect(screen.getByTestId("map-event")).toHaveTextContent("huaynaputina-1600");
    expect(timelineRadio(/Huaynaputina/)).toHaveAttribute("aria-checked", "true");
  });

  it("charts show no selected-year marker when nothing is selected", async () => {
    renderExplorer("/explorer");
    await chartsReady();
    expect(selectedAxisLabel()).toBeUndefined();
    expect(screen.getByRole("img", { name: /Northern Hemisphere/ })).toHaveAccessibleName(/No eruption selected/);
    clickChartAt(1810);
    expect(timelineRadio(/Tambora/)).toHaveAttribute("aria-checked", "true");
  });
});

describe("Regional-impact dots", () => {
  it("each eruption's dots belong to that eruption", async () => {
    renderExplorer("/explorer?event=samalas-1257");
    await screen.findByTestId("map-event");
    for (const e of events) {
      fireEvent.click(timelineRadio(new RegExp(e.shortName!)));
      const dots = within(screen.getByTestId("map-stub"))
        .getAllByRole("button")
        .map((b) => b.textContent!)
        .filter((t) => t.startsWith("dot "))
        .map((t) => t.replace("dot ", ""));
      expect(dots).toEqual(e.regionalImpacts.map((r) => r.id));
      expect(dots.length).toBeGreaterThan(0);
    }
  });

  it("clicking a dot opens its blurb in a side panel (not a video), and another dot replaces it", async () => {
    renderExplorer();
    fireEvent.click(await screen.findByRole("button", { name: "dot tambora-ireland" }));
    let panel = impactPanel()!;
    expect(within(panel).getByRole("heading", { level: 2 })).toHaveTextContent("Ireland");
    expect(panel).toHaveTextContent(/The year of 1816 was devastating for Ireland\./);
    expect(panel).toHaveTextContent("Mount Tambora");
    // Sources are cited in the text and listed on the Sources page, not under the blurb.
    expect(within(panel).queryByRole("heading", { name: "Sources" })).toBeNull();
    expect(document.querySelector("video, iframe")).toBeNull();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument(); // the map stays usable
    expect(screen.getByTestId("map-stub")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "dot tambora-asia" }));
    panel = impactPanel()!;
    expect(within(panel).getByRole("heading", { level: 2 })).toHaveTextContent("Asia");
    expect(panel).toHaveTextContent(/Across Asia, Tambora’s effects set in/);
    // Web-page title in the citation is shown in italics.
    expect(panel.querySelector("em")).toHaveTextContent("The Eruption of Mount Tambora (1815-1818)");
    // Its sources are listed in APA in-text form.
    expect(panel).toHaveTextContent("Raible et al., 2016");
    expect(panel).not.toHaveTextContent("devastating for Ireland");
  });

  it("Laki's dots sit on Laki and open their written blurbs, with no empty notice", async () => {
    const laki = events.find((e) => e.id === "laki-1783")!;
    const expected: [string, string, number, RegExp, string[]][] = [
      ["laki-southern-iceland", "Southern Iceland", 63.85, /^In Iceland, where the Laki eruption took place/, ["kleemann-2023", "wieners-2020"]],
      ["laki-england", "England", 52.5, /^The volcanic fog reached England around the 21st of June 1783/, ["grattan-2005", "grattan-pyatt-1994", "wieners-halfdanarson-2024", "dawson-2021", "witham-oppenheimer-2004"]],
      ["laki-france", "France", 48.86, /^In France, the effects of the eruption began around the 14th of June 1783/, ["grattan-2005", "wieners-halfdanarson-2024", "kleemann-2023"]],
      ["laki-egypt", "Egypt", 30.04, /^In the broader Northern Hemisphere, climate models suggested/, ["oman-2006", "volney-1788"]],
      ["laki-northwest-alaska", "Northwest Alaska", 67.5, /^Tree ring data in Alaska demonstrates a particularly cold summer anomaly in 1783/, ["jacoby-1999", "oman-2006", "kleemann-2023"]],
    ];
    expect(laki.regionalImpacts.map((r) => r.id)).toEqual(expected.map(([id]) => id));
    renderExplorer("/explorer?event=laki-1783");
    await screen.findByTestId("map-event");
    for (const [id, name, lat, start, sources] of expected) {
      const dot = laki.regionalImpacts.find((r) => r.id === id)!;
      expect(dot.latitude).toBe(lat);
      expect(dot.summary).toMatch(start);
      expect(dot.sourceIds).toEqual(sources);
      fireEvent.click(screen.getByRole("button", { name: `dot ${id}` }));
      const panel = impactPanel()!;
      expect(within(panel).getByRole("heading", { level: 2 })).toHaveTextContent(name);
      expect(panel).not.toHaveTextContent("Regional impact information will be added by students.");
    }
  });

  it("has one dot per written blurb, and written dots do not show the empty notice", async () => {
    const ids = (id: string) => events.find((e) => e.id === id)!.regionalImpacts.map((r) => r.id);
    expect(ids("samalas-1257")).toEqual(["samalas-indonesia", "samalas-england", "samalas-japan", "samalas-greenland-antarctica"]);
    expect(ids("huaynaputina-1600")).toEqual(["huaynaputina-china", "huaynaputina-korea", "huaynaputina-russia"]);
    expect(ids("komagatake-1640")).toEqual(["komagatake-hokkaido", "komagatake-ming-china", "komagatake-europe"]);
    expect(ids("parker-1641")).toEqual(["parker-mindanao", "parker-ming-china", "parker-europe"]);
    expect(ids("tambora-1815")).toEqual([
      "tambora-indonesia",
      "tambora-europe",
      "tambora-ireland",
      "tambora-north-america",
      "tambora-asia",
      "tambora-arctic",
    ]);
    renderExplorer("/explorer?event=samalas-1257");
    fireEvent.click(await screen.findByRole("button", { name: "dot samalas-japan" }));
    expect(impactPanel()).toHaveTextContent(/Records from Kamakura describe cold weather/);
    expect(impactPanel()).not.toHaveTextContent("Regional impact information will be added by students.");
  });

  it("Komagatake and Parker share the Ming China and Europe blurbs and one overview", async () => {
    const [k, p] = ["komagatake-1640", "parker-1641"].map((id) => events.find((e) => e.id === id)!);
    expect(k.regionalImpacts[1].summary).toBe(p.regionalImpacts[1].summary);
    expect(k.regionalImpacts[2].summary).toBe(p.regionalImpacts[2].summary);
    expect(k.regionalImpacts[1].summary).toMatch(/^Volcanic cooling from the Parker and Komagatake eruptions/);
    // Footnotes became APA in-text parentheticals.
    expect(k.regionalImpacts[1].summary).toContain("by 1640 (Shen et al., 2007; Stoffel et al., 2022).");
    expect(k.regionalImpacts[2].summary).toMatch(/hardship \(Degroot, 2018\)\.$/);
    expect(k.regionalImpacts[2].sourceIds).toEqual(["stoffel-2022", "brazdil-2023", "parker-2008", "degroot-2018"]);
    renderExplorer("/explorer?event=parker-1641");
    await screen.findByTestId("map-event");
    expect(k.overview!.description).toBe(p.overview!.description);
    expect(k.overview!.description!.startsWith("On July 31, 1640, Komagatake in Hokkaido, Japan erupted for about 70 days (VEI 5)")).toBe(true);
    expect(k.overview!.sourceIds).toEqual(["gvp-volcanoes-of-the-world", "stoffel-2022", "parker-2008", "kaniewski-2025"]);
    expect(overviewCard()).toHaveTextContent("On July 31, 1640, Komagatake in Hokkaido");
    expect(overviewCard()).not.toHaveTextContent("The volcano overview will be added by students.");
  });

  it("the close button closes the panel", async () => {
    renderExplorer();
    fireEvent.click(await screen.findByRole("button", { name: "dot tambora-europe" }));
    fireEvent.click(within(impactPanel()!).getByRole("button", { name: "Close regional impact" }));
    expect(impactPanel()).toBeNull();
  });

  it("switching eruptions closes an open blurb", async () => {
    renderExplorer();
    fireEvent.click(await screen.findByRole("button", { name: "dot tambora-north-america" }));
    expect(impactPanel()).not.toBeNull();
    act(() => fireEvent.click(timelineRadio(/Laki/)));
    expect(impactPanel()).toBeNull();
  });
});

describe("Volcano overview", () => {
  it("shows a compact preview and the full overview under Read more, separate from regional blurbs", async () => {
    renderExplorer("/explorer?event=huaynaputina-1600");
    await screen.findByTestId("map-event");
    expect(overviewCard()).toHaveAccessibleName("Volcano overview: Huaynaputina");
    fireEvent.click(within(overviewCard()).getByRole("button", { name: /Read more/ }));
    // Opens beside the map (like the regional blurbs), not as a pop-up dialog.
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const panel = screen.getByRole("complementary", { name: "Huaynaputina" });
    for (const heading of ["Overview", "Regional impacts on the map"]) {
      expect(within(panel).getByRole("heading", { name: heading })).toBeInTheDocument();
    }
    expect(within(panel).queryByRole("heading", { name: "Sources" })).toBeNull();
    expect(panel).not.toHaveTextContent("A general pathway"); // lives on the How to Use page instead
    expect(panel).toHaveTextContent(/stands out as one of the most violent in the past 2000 years/);
    expect(panel).toHaveTextContent("(White et al., 2022)"); // typo "et at." fixed
    // A regional blurb can be opened from the overview; it replaces the overview…
    fireEvent.click(within(panel).getByRole("button", { name: "Korea" }));
    expect(screen.queryByRole("complementary", { name: "Huaynaputina" })).toBeNull();
    expect(impactPanel()).toHaveTextContent(/In parts of Korea/);
    // …and closing the blurb goes back to the overview.
    fireEvent.click(screen.getByRole("button", { name: "Close regional impact" }));
    expect(screen.getByRole("complementary", { name: "Huaynaputina" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Close overview" }));
    expect(screen.queryByRole("complementary", { name: "Huaynaputina" })).toBeNull();
  });
});

describe("Homepage introduction video", () => {
  it("shows the class video, with its first frame as the cover", () => {
    render(
      <MemoryRouter>
        <HomePage />
      </MemoryRouter>,
    );
    const section = screen.getByRole("region", { name: "Introduction to Little Ice Ages" });
    expect(section).not.toHaveTextContent("Our class introduction video will appear here.");
    const video = section.querySelector("video")!;
    expect(video).toHaveAttribute("aria-label", "Little Ice Ages — class introduction");
    expect(video).not.toHaveAttribute("poster");
    expect(video.querySelector("source")!.getAttribute("src")).toMatch(/content\/intro-video\/class-introduction\.mp4#t=0\.001$/);
  });

  it("plays a real video once the placeholder is replaced with a file or YouTube ID", () => {
    const { container, rerender } = render(
      <VideoPlayer
        video={{ type: "file", src: "content/intro-video/class-introduction.mp4" }}
        title="Class introduction"
        poster="content/intro-video/poster.jpg"
        captions={[{ src: "content/intro-video/class-introduction.en.vtt", srclang: "en", label: "English", default: true }]}
        placeholder={{ heading: "x" }}
      />,
    );
    const video = container.querySelector("video")!;
    // The site's own controls replace the browser's (no ⋮ menu: no Download, speed or picture-in-picture).
    expect(video).not.toHaveAttribute("controls");
    expect(video).toHaveAttribute("disablepictureinpicture");
    for (const name of ["Play", "Mute", "Full screen"]) expect(screen.getByRole("button", { name })).toBeInTheDocument();
    // Captions are a single on/off button (this sample track is marked default, so it starts on).
    const cc = screen.getByRole("button", { name: "Captions" });
    expect(cc).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(cc);
    expect(cc).toHaveAttribute("aria-pressed", "false");
    expect(video.getAttribute("poster")).toMatch(/content\/intro-video\/poster\.jpg$/);
    expect(video.querySelector("source")!.getAttribute("src")).toMatch(/content\/intro-video\/class-introduction\.mp4$/);
    expect(video.querySelector("track")!.getAttribute("srclang")).toBe("en");

    rerender(<VideoPlayer video={{ type: "youtube", videoId: "abcdefghijk" }} title="Class introduction" placeholder={{ heading: "x" }} />);
    expect(container.querySelector("iframe")!.getAttribute("src")).toMatch(/youtube-nocookie\.com\/embed\/abcdefghijk/);
  });
});
