import { Link } from "react-router";
import { site } from "../../content";
import { WithPlaceholders } from "../ui/Placeholder";
import { NAV_ITEMS } from "./SiteHeader";

/** Small, quiet footer. */
export function SiteFooter() {
  return (
    <footer className="border-t border-paper-3 bg-paper">
      <div className="container-wide flex flex-col gap-3 py-6 text-[12.5px] text-text-muted md:flex-row md:items-center md:justify-between">
        <p>
          <WithPlaceholders text={`${site.title} · ${site.course} · ${site.institution} · ${site.semester}`} />
        </p>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-4 gap-y-1">
          {NAV_ITEMS.map((n) => (
            <Link key={n.to} to={n.to} className="touch-target hover:text-text">
              {n.label}
            </Link>
          ))}
        </nav>
      </div>
      <p className="container-wide pb-5 text-[11.5px] text-text-faint">
        <WithPlaceholders text={site.attribution} /> Basemap © Esri and its data providers. Demonstration content is labelled as illustrative.
      </p>
    </footer>
  );
}
