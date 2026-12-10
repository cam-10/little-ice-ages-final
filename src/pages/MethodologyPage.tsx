import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { PageHeader } from "../components/layout/PageHeader";
import { RichText } from "../components/events/RichText";

/**
 * HOW TO USE page: the group's guide to the explorer.
 * Text is rendered with RichText, so APA citations link to the Sources page and glossary terms get a definition;
 * "1. " lines make a numbered list and **double asterisks** make bold.
 */
function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      <h2 id={`${id}-title`} className="mb-3 text-3xl text-balance">
        {title}
      </h2>
      {children}
    </section>
  );
}

/** Sources cited on this page, so its citations link to the right entries. */
const PAGE_SOURCES = ["sigl-toohey-2024-evolv2k-v4", "mann-jones-2003", "robock-2000", "stoffel-2022"];

const SECTIONS: { id: string; title: string; body: string }[] = [
  {
    id: "timeline",
    title: "Using the timeline",
    body: "The timeline sits below the map and places the six eruptions in this exhibit (Samalas, Huaynaputina, Komagatake, Parker, Laki, and Tambora) at their true positions in time, from 1257 to 1815. Komagatake (1640) and Parker (1641) erupted only months apart, so their dots sit close together. To select an eruption, click its dot or year. You can also use the Previous and Next arrows at either end of the timeline, or the arrow keys once the timeline is selected. When an eruption is selected, the map moves to the volcano and its regional-impact dots, an overview card for the eruption appears on the map, and the graphs mark the eruption’s year. To return to the view of all volcanoes, click “All volcanoes” at the top of the overview card.",
  },
  {
    id: "map",
    title: "Reading the map",
    body: "The map uses the Equal Earth projection, which shows every area at its true relative size. With no eruption selected, it shows all six volcanoes; click one to select it. When a volcano is selected, the map shows only that volcano and its regional-impact dots, and moves to fit them in view. To zoom, scroll, pinch, or use the + and − buttons in the top-left corner; drag the map to move around. The globe button below them returns the map to the whole-world view. The Map key, in the bottom-left corner, explains the symbols: red triangles are volcanoes, and blue dots are places with a regional-impact description.",
  },
  {
    id: "charts",
    title: "Reading the charts",
    body: "The three graphs below the map share one time axis, which lines up with the timeline above them. The top graph displays how much sulfur each eruption put into the stratosphere, as one bar per eruption, in teragrams of sulfur (Tg S; Sigl & Toohey, 2024). The lower two graphs show reconstructed average temperatures for the Northern and Southern Hemispheres (Mann & Jones, 2003). Each is shown as an anomaly: the difference from the 1961–1990 average. Values below zero were cooler than that average.\n\nHover over the graphs to read the values for any year, and click to select the eruption nearest that year. To zoom in, drag across the years you want or use the zoom buttons above the graphs on the right; the reset button returns to the full range. Vertical lines mark the eruptions, with the selected one highlighted. Because each graph measures something different, compare when the changes happen rather than how high the lines are.",
  },
  {
    id: "overview",
    title: "Volcano overviews and regional impacts",
    body: "When you select an eruption, an overview card on the map gives the big picture. “Read more” opens the full overview beside the map, with a list of the places the eruption affected. Choosing a place from that list, or clicking its blue dot on the map, opens a short description of the eruption’s impact there. Words with a dotted underline are terms from the glossary: hover over or tap them to see a definition.",
  },
  {
    id: "pathway",
    title: "From eruption to climate: a general pathway",
    body: "How can an eruption in the Philippines change the weather in western Europe? Scientists describe a general chain of events linking large eruptions to climate (Robock, 2000). Not every eruption follows it in the same way, but it is a useful guide to the rest of this exhibit.\n\n1. **Eruption.** Only large, explosive eruptions affect climate across the globe, and what matters most is how high the plume reaches. A plume that rises into the stratosphere, the layer of the atmosphere that begins about 8 to 18 km up depending on latitude, can spread its gases around the world.\n2. **Sulfur emissions.** Along with ash, the eruption column carries sulfur dioxide (SO2) gas. Ash is heavy and falls out within days to weeks, mostly near the volcano. Sulfur has a much greater impact on climate.\n3. **Sulfate aerosols.** Over several weeks, SO2 in the stratosphere combines with water vapor to form tiny droplets of sulfuric acid, called sulfate aerosols. No rain falls in the stratosphere to wash them out, so they can remain there for a year or more. After a tropical eruption, aerosols can spread over both hemispheres.\n4. **Radiative forcing.** The aerosols reflect part of the incoming sunlight back to space, so less reaches the surface. This change in Earth’s energy balance is called radiative forcing.\n5. **Temperature response.** The surface cools, usually for one to three years, but unevenly: land cools more than ocean, and one hemisphere can cool more than the other.\n6. **Regional consequences.** Cooling, and shifts in winds and monsoons, can bring cold summers, frosts, heavy rain, or drought that damage harvests. How drastically communities suffered depended on local conditions such as food supplies, government, and war. So each regional effect needs its own historical evidence, as in the blue-dot descriptions.\n\nThis pathway is a general framework, not proof. A cold year or a famine after an eruption was not necessarily caused by it. Each eruption needs evidence for each step, and in many places the eruption worsened a crisis that had already begun.",
  },
  {
    id: "sources",
    title: "Interpreting citations and sources",
    body: "Sources are cited in the text in APA style, which includes the author’s surname and the publication year, for example (Stoffel et al., 2022). Every citation is a link: select it to go directly to the full reference on the Sources page, then use your browser’s Back button to return to where you were. The Sources page lists every source used in the exhibit by type, and you can search it or filter it by eruption.",
  },
];

/** The id of the section nearest the top of the screen, for highlighting it in the contents list. */
function useCurrentSection(ids: string[]) {
  const [current, setCurrent] = useState(ids[0]);
  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const visible = new Set<string>();
    let fromBand = ids[0];
    // The last section is too short to reach the band near the top of the screen, so at the
    // very bottom of the page it is the current one.
    const atBottom = () => window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    const update = () => setCurrent(atBottom() ? ids[ids.length - 1] : fromBand);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id));
        const first = ids.find((id) => visible.has(id));
        if (first) fromBand = first;
        update();
      },
      // A band across the upper part of the screen, below the sticky header.
      { rootMargin: "-90px 0px -55% 0px" },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    window.addEventListener("scroll", update, { passive: true });
    return () => {
      io.disconnect();
      window.removeEventListener("scroll", update);
    };
  }, [ids]);
  return current;
}

const SECTION_IDS = SECTIONS.map((s) => s.id);

export default function MethodologyPage() {
  const current = useCurrentSection(SECTION_IDS);
  return (
    <div className="pb-24">
      <PageHeader title="How to Use">
        A short guide to the explorer's controls, maps, charts and written descriptions.
      </PageHeader>

      <div className="container-wide grid gap-12 pt-12 lg:grid-cols-[220px_minmax(0,1fr)]">
        <nav aria-labelledby="on-this-page" className="hidden lg:block">
          <div className="sticky top-24">
            <div id="on-this-page" className="mb-2 text-[13px] font-semibold text-text-muted">
              On this page
            </div>
            {/* The section being read is marked with a red rule and darker text. */}
            <ul className="space-y-0.5 border-l border-paper-3 text-[14px]">
              {SECTIONS.map((s) => (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    aria-current={current === s.id ? "location" : undefined}
                    className={`-ml-px block border-l-2 py-1 pl-3 transition-colors ${
                      current === s.id ? "border-lava font-medium text-text" : "border-transparent text-text-muted hover:text-text"
                    }`}
                  >
                    {s.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        {/* Small screens: the same list of sections, folded under the page title. */}
        <details className="group -mb-4 rounded-xl border border-paper-3 bg-surface lg:hidden">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 [&::-webkit-details-marker]:hidden">
            <span className="text-[14px] font-semibold text-text-muted">On this page</span>
            <ChevronDown size={16} className="text-text-muted transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden />
          </summary>
          <ul className="border-t border-paper-3 px-2 py-2 text-[15px]">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="block rounded-md px-2 py-2.5 text-text-muted hover:bg-paper-2 hover:text-text">
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </details>

        <div className="max-w-3xl space-y-14">
          {SECTIONS.map((s) => (
            <Section key={s.id} id={s.id} title={s.title}>
              <RichText body={s.body} sourceIds={PAGE_SOURCES} />
            </Section>
          ))}
        </div>
      </div>
    </div>
  );
}
