import { Link } from "react-router";
import { ArrowRight, Globe2, LineChart, MapPin, MousePointerClick } from "lucide-react";
import { events, site } from "../content";
import { buttonClass } from "../components/ui/Button";
import { HeroVisual } from "../components/home/HeroVisual";
import { IntroVideoSection } from "../components/home/IntroVideoSection";

const STEPS = [
  { icon: Globe2, title: "See all the volcanoes", text: "Start from a world map of every eruption in the exhibit." },
  { icon: MousePointerClick, title: "Select a volcano", text: "Click one on the map or timeline to see its overall story." },
  { icon: LineChart, title: "Explore the graphs", text: "Volcanic sulfur and hemisphere temperatures on one time axis." },
  { icon: MapPin, title: "Read regional impacts", text: "Click blue dots on the map to read about specific places." },
];

export default function HomePage() {
  return (
    <>
      <section className="container-wide grid items-center gap-10 py-14 md:grid-cols-[1.1fr_1fr] md:py-20">
        <div>
          <div className="eyebrow text-sage-ink">Little Ice Ages: Climate Crises and Human History – Final Project</div>
          <h1 className="mt-3 text-5xl leading-[1.05] font-semibold sm:text-6xl">{site.title}</h1>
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
          {/* Phones: a plain numbered list divided by hairlines. Wider screens: four cards. */}
          <ol className="mt-4 grid divide-y divide-paper-3 sm:mt-6 sm:gap-4 sm:divide-y-0 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="py-3.5 sm:rounded-xl sm:border sm:border-paper-3 sm:bg-surface sm:p-5">
                <div className="flex items-center gap-2.5">
                  <s.icon size={18} className="text-sky" aria-hidden />
                  <span className="text-[12px] font-semibold text-text-faint">Step {i + 1}</span>
                </div>
                <h3 className="mt-1.5 text-[18px] sm:mt-3">{s.title}</h3>
                <p className="mt-1 text-[14px] leading-relaxed text-text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-paper-3">
        <div className="container-wide py-14">
          <h2 className="text-2xl">Volcanoes covered in this project</h2>
          <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {events.map((e) => (
              <li key={e.id}>
                <Link to={`/explorer?event=${e.id}`} className="card group block h-full p-4 transition-colors hover:border-lava-soft">
                  <div className="font-serif text-2xl font-semibold text-lava-ink tabular-nums">{e.year}</div>
                  <div className="mt-1 text-[16px] font-semibold">{e.shortName ?? e.name}</div>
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
