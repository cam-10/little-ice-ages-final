import { contributors, site } from "../content";
import { PageHeader } from "../components/layout/PageHeader";
import { placeholderBox, WithPlaceholders } from "../components/ui/Placeholder";
import { initials } from "../lib/initials";

export default function AboutPage() {
  return (
    <div className="pb-24">
      <PageHeader title="About this project">
        {site.tagline}.
      </PageHeader>

      <div className="container-wide grid gap-12 pt-14 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="prose-museum max-w-3xl">
          <h2 className="mb-3 text-3xl">Project overview</h2>
          <p>
            This website is a digital exhibit created for a university course. It brings together historical accounts, climate datasets, maps, a
            class introduction video and written regional descriptions to explore how six major eruptions between 1257 and 1815 relate to changes
            in the atmosphere, the climate and human societies.
          </p>
          <h2 className="mt-10 mb-3 text-3xl">Educational goals</h2>
          <ul>
            <li>Show how a volcanic eruption can affect the atmosphere far from the volcano.</li>
            <li>Practise reading several climate records side by side on a shared time axis.</li>
            <li>Connect physical changes to documented human experiences in specific places — and recognise the limits of that connection.</li>
            <li>Distinguish observations, reconstructions, model output and illustrative graphics.</li>
          </ul>
          <h2 className="mt-10 mb-3 text-3xl">A student collaboration</h2>
          <p>
            Eleven students researched the eruptions, wrote the volcano overviews and
            regional-impact descriptions, and produced one introduction video together. One or two maintainers integrate the finished materials
            into the site using structured content files, so contributors never need to change the website's code.
          </p>
          <p>All writing, the introduction video and research materials in this exhibit were prepared by students unless another source is credited.</p>
          <h2 className="mt-10 mb-3 text-3xl">How we know what we know</h2>
          <p>{"Our class, Little Ice Ages: Climate Crises and Human History, explored climate history primarily by looking at volcanic forcing events through different sources. The sources spanned many disciplines from an autobiographical book by a pioneer of dendrochronology, to an analysis of a Ming century diary and grain prices, to even an article connecting the Little Ice Age to global revolutions. We discussed climate determinism, current methods of past-climate reconstruction, and how we might combat anthropogenic climate change.  In total, we have come out of the semester with more insight into our world and more appreciation for the interconnection between humanity and our planet."}</p>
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

      {contributors.length > 0 && (
        <section className="container-wide mt-16" aria-labelledby="contributors-title">
          <h2 id="contributors-title" className="text-3xl">
            Contributors
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {contributors.map((c) => (
              <li key={c.id} className={`p-5 ${c.placeholder ? placeholderBox : "rounded-xl border border-paper-3 bg-surface/70"}`}>
                {c.photo ? (
                  <img src={c.photo} alt="" className="mb-3 h-14 w-14 rounded-sm object-cover" />
                ) : (
                  <div className="mb-3 inline-flex h-12 w-12 items-center justify-center rounded-sm bg-paper-2 font-serif text-lg text-text-muted" aria-hidden>
                    {initials(c.name)}
                  </div>
                )}
                <div className="font-semibold">{c.name}</div>
                {c.role && <div className="text-[13.5px] text-text-muted">{c.role}</div>}
                {c.bio && <p className="mt-2 text-[13.5px]">{c.bio}</p>}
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
  );
}
