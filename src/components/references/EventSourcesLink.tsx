import { Link } from "react-router";
import { events } from "../../content";
import type { VolcanicEvent } from "../../types/event";

/** Eruptions that share one volcano overview (see content/events/_parker-komagatake.ts). */
const SHARED_OVERVIEWS: string[][] = [["komagatake-1640", "parker-1641"]];

/** The eruption's name without its bracketed alternative, e.g. "Mount Parker (Mélébingóy)" → "Mount Parker". */
const plainName = (e: VolcanicEvent) => e.name.replace(/\s*\(.*\)\s*$/, "");

/** Eruptions whose overview panel is the same text as this one's, in date order. */
function overviewOwners(e: VolcanicEvent) {
  const group = SHARED_OVERVIEWS.find((ids) => ids.includes(e.id));
  return group ? events.filter((x) => group.includes(x.id)) : [e];
}

/** Eruptions that have this same regional blurb (the shared Komagatake/Parker blurbs), in date order. */
function blurbOwners(e: VolcanicEvent, summary: string | undefined) {
  const text = summary?.trim();
  if (!text) return [e];
  const owners = events.filter((x) => x.regionalImpacts.some((r) => r.summary?.trim() === text));
  return owners.length ? owners : [e];
}

/**
 * "See the sources for …" at the end of an overview panel or regional blurb.
 * Opens the Sources page filtered to the selected eruption (shared panels name
 * both eruptions; their sources are listed under each of them).
 */
export function EventSourcesLink({ event, summary, kind }: { event: VolcanicEvent; summary?: string; kind: "overview" | "blurb" }) {
  const owners = kind === "overview" ? overviewOwners(event) : blurbOwners(event, summary);
  const names = owners.map(plainName).join(" and ");
  return (
    <p className="border-t border-paper-3 pt-3 text-[14px]">
      <Link to={`/references?event=${encodeURIComponent(event.id)}`} className="link">
        See the sources for {names}
      </Link>
    </p>
  );
}
