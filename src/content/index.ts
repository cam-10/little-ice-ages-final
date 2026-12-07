// Content registry. Collects every content file, validates it once, and
// exposes it to the site. You should not need to edit this file:
// a new event is picked up automatically from src/content/events/<name>.ts.
import type { VolcanicEvent } from "../types/event";
import type { Reference } from "../types/reference";
import { validateContent } from "../lib/validation/validateContent";
import { sortEventsChronologically } from "../lib/events";
import references from "./references";
import datasets from "./datasets";
import globalLayers from "./globalLayers";
import contributors from "./contributors";
import site from "./site";
import layerCategories from "./layerCategories";
import explorerSettings from "./explorerSettings";
import introVideo from "./introVideo";
import glossary from "./glossary";

// Every .ts file in ./events (except files starting with "_" and tests) is an event.
const eventModules = import.meta.glob<{ default: VolcanicEvent }>(["./events/*.ts", "!./events/_*.ts", "!./events/*.test.ts"], {
  eager: true,
});
const rawEvents = Object.values(eventModules).map((m) => m.default).filter(Boolean);

const validated = validateContent({ events: rawEvents, references, datasets, globalLayers });

if (import.meta.env.DEV && validated.issues.length) {
  console.groupCollapsed(`[content] ${validated.issues.length} content issue(s) — see the "Content check" panel or run npm run validate`);
  for (const i of validated.issues) console[i.level === "error" ? "error" : "warn"](`${i.where}: ${i.message}`);
  console.groupEnd();
}

export const events: VolcanicEvent[] = sortEventsChronologically(validated.events);
export const contentIssues = validated.issues;
export const referencesById = new Map<string, Reference>(references.map((r) => [r.id, r]));
export const eventsById = new Map<string, VolcanicEvent>(events.map((e) => [e.id, e]));

export { references, datasets, globalLayers, contributors, site, layerCategories, explorerSettings, introVideo, glossary };
