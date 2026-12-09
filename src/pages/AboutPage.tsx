import { contributors, site } from "../content";
import { PageHeader } from "../components/layout/PageHeader";
import { WithPlaceholders } from "../components/ui/Placeholder";

export default function AboutPage() {
  return (
    <div className="pb-24">
      <PageHeader title="About this project">
        {site.tagline}.
      </PageHeader>

      <div className="container-wide grid gap-12 pt-14 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="max-w-3xl">
          <section className="prose-museum" aria-labelledby="how-we-know-title">
            <h2 id="how-we-know-title" className="mb-3 text-3xl">
              How we know what we know
            </h2>
            <p>{"Our class, Little Ice Ages: Climate Crises and Human History, explored climate history primarily by looking at volcanic forcing events through different sources. The sources spanned many disciplines from an autobiographical book by a pioneer of dendrochronology, to an analysis of a Ming century diary and grain prices, to even an article connecting the Little Ice Age to global revolutions. We discussed climate determinism, current methods of past-climate reconstruction, and how we might combat anthropogenic climate change.  In total, we have come out of the semester with more insight into our world and more appreciation for the interconnection between humanity and our planet."}</p>
          </section>

          {contributors.length > 0 && (
            <section className="mt-12" aria-labelledby="contributors-title">
              <h2 id="contributors-title" className="mb-3 text-3xl">
                Contributors
              </h2>
              <div className="prose-museum">
                <p>
                  Eleven students researched the eruptions, wrote the volcano overviews and regional-impact descriptions, and produced one
                  introduction video together.
                </p>
                <p>All writing, the introduction video and research materials in this exhibit were prepared by students unless another source is credited.</p>
              </div>
              {/* A plain list of names on hairline rules; a role, if the group adds one, follows the name. */}
              <ul className="mt-6 grid gap-x-8 border-t border-paper-3 sm:grid-cols-2 lg:grid-cols-3">
                {contributors.map((c) => (
                  <li key={c.id} className="border-b border-paper-3 py-2.5">
                    <span className="font-semibold">{c.name}</span>
                    {c.role && <span className="block text-[13.5px] text-text-muted">{c.role}</span>}
                    {c.bio && <span className="mt-1 block text-[13.5px]">{c.bio}</span>}
                  </li>
                ))}
              </ul>
              {/* Maintainer reminders are shown only while developing, like the Content check badge. */}
              {import.meta.env.DEV && contributors.some((c) => c.placeholder) && (
                <p className="mt-4 text-[13px] text-text-muted">Contributor entries are placeholders — edit src/content/contributors.ts.</p>
              )}
            </section>
          )}
        </div>

        <aside className="space-y-4">
          <div className="rounded-xl border border-paper-3 bg-surface/70 p-5">
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-2 text-[14.5px]">
              <dt className="text-text-muted">Course</dt>
              <dd>
                <WithPlaceholders text={site.course} />
              </dd>
              <dt className="text-text-muted">Institution</dt>
              <dd>
                <WithPlaceholders text={site.institution} />
              </dd>
              <dt className="text-text-muted">Semester</dt>
              <dd>
                <WithPlaceholders text={site.semester} />
              </dd>
              <dt className="text-text-muted">Instructor</dt>
              <dd>
                <WithPlaceholders text={site.instructor} />
              </dd>
            </dl>
            {import.meta.env.DEV && site.placeholder && <p className="mt-3 text-[12.5px] text-amber-ink">Placeholders — edit src/content/site.ts.</p>}
          </div>
        </aside>
      </div>
    </div>
  );
}
