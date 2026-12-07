import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { events, eventsById, references } from "../content";
import type { SourceType } from "../types/reference";
import { PageHeader } from "../components/layout/PageHeader";
import { ReferenceEntry } from "../components/references/ReferenceEntry";
import { SOURCE_TYPE_LABELS } from "../components/references/referenceFormat";

export default function ReferencesPage() {
  const [type, setType] = useState<SourceType | "all">("all");
  const [eventId, setEventId] = useState<string>("all");
  const [query, setQuery] = useState("");

  const typesPresent = useMemo(
    () => (Object.keys(SOURCE_TYPE_LABELS) as SourceType[]).filter((t) => references.some((r) => r.type === t)),
    [],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return references
      .filter((r) => type === "all" || r.type === type)
      .filter((r) => {
        if (eventId === "all") return true;
        if (eventId === "general") return !r.eventIds?.length;
        return r.eventIds?.includes(eventId);
      })
      .filter((r) => !q || [r.title, r.authors.join(" "), r.journal, r.publisher, r.id, String(r.year ?? "")].join(" ").toLowerCase().includes(q))
      .sort((a, b) => (a.status === "example" ? 1 : 0) - (b.status === "example" ? 1 : 0) || a.authors[0].localeCompare(b.authors[0]));
  }, [type, eventId, query]);

  const grouped = typesPresent
    .map((t) => ({ type: t, items: filtered.filter((r) => r.type === t) }))
    .filter((g) => g.items.length);

  return (
    <div className="pb-24">
      <PageHeader eyebrow="References & sources" title="Sources">
        Every map, dataset, video and written section in the exhibit links to its sources here. Entries marked <em>Needs verification</em> are still
        being checked by the group.
      </PageHeader>

      <div className="container-wide pt-10">
        <div className="flex max-w-4xl flex-wrap items-end gap-4 rounded-xl border border-paper-3 bg-surface/70 p-4">
          <div>
            <div className="mb-1.5 text-[12px] font-semibold text-text-muted">Source type</div>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by source type">
              {(["all", ...typesPresent] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={type === t}
                  onClick={() => setType(t)}
                  className={`rounded-full border px-3 py-1 text-[13px] transition-colors ${
                    type === t ? "border-sky/40 bg-sky-tint text-text" : "border-paper-3 bg-surface hover:bg-paper-2"
                  }`}
                >
                  {t === "all" ? "All" : SOURCE_TYPE_LABELS[t]} <span className="opacity-60">({t === "all" ? references.length : references.filter((r) => r.type === t).length})</span>
                </button>
              ))}
            </div>
          </div>
          {/* On narrow phones the dropdown takes the full width, so its long event names don't push the page sideways. */}
          <label className="block w-full min-w-0 sm:w-auto">
            <span className="mb-1.5 block text-[12px] font-semibold text-text-muted">Event</span>
            <select
              value={eventId}
              onChange={(e) => setEventId(e.target.value)}
              className="h-9 w-full max-w-full rounded-md border border-paper-3 bg-surface px-2 text-[14px] sm:w-auto"
            >
              <option value="all">All events</option>
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.year})
                </option>
              ))}
              <option value="general">General / not event-specific</option>
            </select>
          </label>
          <label className="block flex-1 min-w-[200px]">
            <span className="mb-1.5 block text-[12px] font-semibold text-text-muted">Search</span>
            <span className="relative block">
              <Search size={15} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-text-muted" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Author, title, year…"
                className="h-9 w-full rounded-md border border-paper-3 bg-surface pr-2 pl-8 text-[14px]"
              />
            </span>
          </label>
        </div>

        <p className="mt-6 text-[13.5px] text-text-muted" aria-live="polite">
          Showing {filtered.length} of {references.length} sources.
        </p>

        {/* One reading column (about 75 characters per line in the citations) rather than the full page width. */}
        <div className="mt-4 max-w-4xl space-y-10">
          {grouped.map((g) => (
            <section key={g.type} aria-labelledby={`type-${g.type}`}>
              <h2 id={`type-${g.type}`} className="mb-3 text-2xl">
                {SOURCE_TYPE_LABELS[g.type]}
              </h2>
              <div className="grid gap-3">
                {g.items.map((r) => (
                  <ReferenceEntry key={r.id} reference={r} eventNames={r.eventIds?.map((id) => eventsById.get(id)?.name ?? id)} />
                ))}
              </div>
            </section>
          ))}
          {!grouped.length && <p className="text-text-muted">No sources match these filters.</p>}
        </div>
      </div>
    </div>
  );
}
