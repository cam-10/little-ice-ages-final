import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { events, site } from "../content";
import { buttonClass } from "../components/ui/Button";
import { HeroVisual } from "../components/home/HeroVisual";
import { IntroVideoSection } from "../components/home/IntroVideoSection";

const STEPS = [
  { title: "See all the volcanoes", text: "Start from a world map of every eruption in the exhibit." },
  { title: "Select a volcano", text: "Click one on the map or timeline to see its overall story." },
  { title: "Explore the graphs", text: "Volcanic sulfur and hemisphere temperatures on one time axis." },
  { title: "Read regional impacts", text: "Click blue dots on the map to read about specific places." },
];

export default function HomePage() {
  return (
    <>
      <section className="container-wide grid items-center gap-10 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
        <div>
          <div className="eyebrow text-sage-ink">Little Ice Ages: Climate Crises and Human History – Final Project</div>
          <h1 className="mt-3 text-5xl leading-[1.05] font-semibold text-balance sm:text-6xl">{site.title}</h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-text-muted">
            Large volcanic eruptions can change the atmosphere far from where they happen. Explore historical eruptions alongside climate records,
            maps and the stories of people who lived through them.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/explorer" className={buttonClass("deep", "lg")}>
              Explore climate history <ArrowRight size={17} aria-hidden />
            </Link>
            <Link to="/methodology" className={buttonClass("secondary", "lg")}>
              How to Use
            </Link>
          </div>
        </div>
        <HeroVisual className="mx-auto w-full max-w-[460px]" />
      </section>

      <IntroVideoSection />

      <section className="border-t border-paper-3">
        <div className="container-wide py-14">
          <h2 className="text-2xl">How it works</h2>
          {/* A numbered sequence: on phones a list divided by hairlines; on wider screens each plain numeral sits on its hairline rule. */}
          <ol className="mt-4 grid divide-y divide-paper-3 sm:mt-8 sm:grid-cols-2 sm:gap-x-8 sm:gap-y-10 sm:divide-y-0 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative flex gap-4 py-4 sm:block sm:border-t sm:border-paper-3 sm:pt-7 sm:pb-0">
                <span
                  className="inline-flex h-8 w-6 shrink-0 items-center bg-paper font-serif text-[18px] font-semibold text-lava-ink tabular-nums sm:absolute sm:-top-4 sm:left-0 sm:w-auto sm:pr-2.5"
                  aria-hidden
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-[18px]">{s.title}</h3>
                  <p className="mt-1 text-[14px] leading-relaxed text-text-muted">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-paper-3">
        <div className="container-wide py-14">
          <h2 className="text-2xl">Volcanoes covered in this project</h2>
          {/* No boxes: each eruption sits under a hairline rule, like an entry in an atlas index. */}
          <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:grid-cols-6">
            {events.map((e) => (
              <li key={e.id} className="border-t border-paper-3 pt-3">
                <Link to={`/explorer?event=${e.id}`} className="group block h-full">
                  <div className="font-serif text-2xl font-semibold text-lava-ink tabular-nums">{e.year}</div>
                  <div className="mt-1 text-[16px] font-semibold decoration-1 underline-offset-2 group-hover:underline">{e.shortName ?? e.name}</div>
                  <div className="text-[13px] text-text-muted">{e.location.country ?? e.location.name}</div>
                  <div className="mt-3 inline-flex items-center gap-1 text-[13px] text-sky group-hover:gap-2">
                    Explore <ArrowRight size={13} aria-hidden />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
