import { useMemo, useState } from "react";
import { useSearchParams } from "react-router";
import { Search } from "lucide-react";
import { events, references } from "../content";
import type { SourceType } from "../types/reference";
import { PageHeader } from "../components/layout/PageHeader";
import { ReferenceEntry } from "../components/references/ReferenceEntry";
import { SOURCE_TYPE_LABELS } from "../components/references/referenceFormat";

export default function ReferencesPage() {
  const [type, setType] = useState<SourceType | "all">("all");
  // The event filter lives in the address (?event=…), so the "See the sources for …" links in the explorer open it pre-filtered.
  const [params, setParams] = useSearchParams();
  const requested = params.get("event");
  const eventId = requested && (requested === "general" || events.some((e) => e.id === requested)) ? requested : "all";
  const setEventId = (id: string) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        if (id === "all") next.delete("event");
        else next.set("event", id);
        return next;
      },
      { replace: true },
    );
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
      <PageHeader title="Sources">
        Every map, dataset, video and written section in the exhibit links to its sources here. Entries marked <em>Needs verification</em> are still
        being checked by the group.
      </PageHeader>

      <div className="container-wide pt-10">
        {/* Three plain controls in one row (search first); they stack on phones. Counts sit inside the type options. */}
        <div className="grid max-w-4xl gap-3 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-end">
          <label className="block min-w-0">
            <span className="mb-1.5 block text-[12px] font-semibold text-text-muted">Search</span>
            <span className="relative block">
              <Search size={15} className="absolute top-1/2 left-2.5 -translate-y-1/2 text-text-muted" aria-hidden />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Author, title, year…"
                className="h-9 w-full rounded-md border border-paper-3 bg-surface text-[14px] pr-2 pl-8 placeholder:text-text-faint"
              />
            </span>
          </label>
          <label className="block min-w-0">
            <span className="mb-1.5 block text-[12px] font-semibold text-text-muted">Source type</span>
            <select value={type} onChange={(e) => setType(e.target.value as SourceType | "all")} className="h-9 w-full rounded-md border border-paper-3 bg-surface text-[14px] px-2 sm:w-auto">
              {(["all", ...typesPresent] as const).map((t) => (
                <option key={t} value={t}>
                  {t === "all" ? "All" : SOURCE_TYPE_LABELS[t]} ({t === "all" ? references.length : references.filter((r) => r.type === t).length})
                </option>
              ))}
            </select>
          </label>
          <label className="block min-w-0">
            <span className="mb-1.5 block text-[12px] font-semibold text-text-muted">Event</span>
            <select value={eventId} onChange={(e) => setEventId(e.target.value)} className="h-9 w-full rounded-md border border-paper-3 bg-surface text-[14px] max-w-full px-2 sm:w-auto sm:max-w-[16rem]">
              <option value="all">All events</option>
              {events.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.name} ({e.year})
                </option>
              ))}
              <option value="general">General / not event-specific</option>
            </select>
          </label>
        </div>

        <p className="mt-6 text-[13.5px] text-text-muted" aria-live="polite">
          Showing {filtered.length} of {references.length} sources.
        </p>

        {/* One reading column, only as wide as the citations need (about 62 characters a line), so the entries, divided by hairlines, carry no empty right half. */}
        <div className="mt-4 max-w-[38rem] space-y-10">
          {grouped.map((g) => (
            <section key={g.type} aria-labelledby={`type-${g.type}`}>
              <h2 id={`type-${g.type}`} className="mb-3 text-2xl">
                {SOURCE_TYPE_LABELS[g.type]}
              </h2>
              <div className="grid border-b border-paper-3">
                {g.items.map((r) => (
                  <ReferenceEntry key={r.id} reference={r} />
                ))}
              </div>
            </section>
          ))}
          {!grouped.length && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <p className="text-text-muted">No sources match these filters.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setType("all");
                  setEventId("all");
                }}
                className="touch-target inline-flex h-9 items-center rounded-sm border border-paper-3 bg-surface px-4 text-[14px] font-medium text-text hover:bg-paper-2"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
