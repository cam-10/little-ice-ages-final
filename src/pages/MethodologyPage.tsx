import { useEffect, useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { PageHeader } from "../components/layout/PageHeader";
import { placeholderBox, placeholderText } from "../components/ui/Placeholder";

/**
 * HOW TO USE page.
 * Each section currently holds a bullet outline of what to cover.
 * Replace the bullets with the group's own text (plain <p> paragraphs work).
 */
function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="scroll-mt-24">
      <h2 id={`${id}-title`} className="mb-3 text-3xl text-balance">
        {title}
      </h2>
      <div className="prose-museum">{children}</div>
    </section>
  );
}

/** Outline of what a section should say, until the group writes it. */
function Outline({ points }: { points: string[] }) {
  return (
    <div className={`${placeholderBox} p-5`}>
      <div className={`mb-2 text-[13px] ${placeholderText}`}>Outline — to be written by the group</div>
      <ul className="!mb-0">
        {points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    </div>
  );
}

const SECTIONS: { id: string; title: string; points: string[] }[] = [
  {
    id: "timeline",
    title: "Using the timeline",
    points: [
      "Where the timeline is (below the map) and which six eruptions it shows",
      "Eruptions are placed at their true positions in time",
      "How to select an eruption: click it, use Previous / Next, or the arrow keys",
      "What changes when one is selected (map, graphs, overview card)",
      "How to return to the view of all volcanoes",
    ],
  },
  {
    id: "map",
    title: "Reading the map",
    points: [
      "The map uses the Equal Earth projection (areas shown at true relative size)",
      "With nothing selected: every volcano is shown",
      "With a volcano selected: only that volcano and its regional-impact dots",
      "How to zoom and pan, and what the Map key shows",
    ],
  },
  {
    id: "charts",
    title: "Reading the charts",
    points: [
      "Top graph: volcanic sulfur injection per eruption, one bar per eruption (Sigl & Toohey 2024, eVolv2k v4), in Tg of sulfur",
      "Lower graphs: Northern and Southern Hemisphere temperature (Mann & Jones 2003)",
      "Units: temperature anomaly relative to 1961–1990",
      "All graphs share one time axis",
      "Hover to read values; drag to zoom; reset to zoom out",
      "The vertical line marks the selected eruption",
      "Compare the timing of changes rather than the heights of the lines",
    ],
  },
  {
    id: "overview",
    title: "Volcano overviews and regional impacts",
    points: [
      "The overview card gives the big picture of the selected eruption; “Read more” opens the full overview beside the map",
      "Blue dots mark specific places affected by the eruption",
      "Clicking a dot (or a place listed in the overview) opens a short description beside the map",
      "Underlined words can be hovered or tapped for a definition",
      "Sources are cited in the text; the full list is on the Sources page",
    ],
  },
  {
    id: "pathway",
    title: "From eruption to climate: a general pathway",
    points: [
      "Why this pathway is here: a general way to think about how an eruption can affect climate and people",
      "1. Eruption — what makes an eruption large and explosive, and why it matters how high the plume reaches (the stratosphere)",
      "2. Sulfur emissions — sulfur dioxide (SO₂) gas released with the eruption column; why sulfur matters more for climate than ash",
      "3. Sulfate aerosols — SO₂ turning into tiny sulfate particles over weeks; why particles in the stratosphere last longer than those lower down",
      "4. Radiative forcing — the particles reflecting some incoming sunlight back to space, changing Earth's energy balance",
      "5. Temperature response — surface cooling for a few years, uneven between regions and hemispheres; how to look for it in the graphs",
      "6. Regional consequences — effects on weather, harvests and communities, which differ by place and need historical evidence (the blue-dot descriptions)",
      "A caution: this is a general framework, not proof; each eruption needs its own evidence for each step",
      "Which of our six eruptions show this pathway clearly, and where the evidence is weaker",
    ],
  },
  {
    id: "sources",
    title: "Interpreting citations and sources",
    points: [
      "How citations appear in the text",
      "Where the full list of sources is (the Sources page)",
      "What “Needs verification” means on a source",
    ],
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
              <Outline points={s.points} />
            </Section>
          ))}
        </div>
      </div>
    </div>
  );
}
