// Services and research workflow for the home page. Server-rendered; no client JavaScript.
// Only services Easy Research already offers on this site are listed.

import { Bi } from './Bi';
export interface Service { title: string; body: string; value: string; href: string; cta: string }

export function ServicesGrid({ services }: { services: Service[] }) {
  return (
    <section className="py-20 sm:py-28" aria-labelledby="services-heading">
      <div className="mx-auto w-[min(1180px,100%-2.5rem)]">
        <div className="grid gap-6 md:grid-cols-[1fr_2fr] md:gap-16">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--teal-ink)]"><Bi en="Services" /></p>
            <h2 id="services-heading" className="font-serif text-3xl font-semibold tracking-[-.01em] text-[var(--navy)] sm:text-4xl"><Bi en="What we help with" /></h2>
            <p className="mt-4 text-[var(--muted)]"><Bi en="Each service is a defined scope. You will know what is included before you pay." /></p>
          </div>
          <ol className="m-0 list-none p-0">
            {services.map((s, i) => (
              <li key={s.title} className="group grid gap-3 border-t border-[var(--line)] py-8 first:border-t-0 first:pt-0 sm:grid-cols-[3rem_1fr] sm:gap-6">
                <span className="font-serif text-lg text-[var(--gold)]" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
                <div>
                  <h3 className="font-serif text-2xl font-semibold text-[var(--navy)]"><Bi en={s.title} /></h3>
                  <p className="mt-2 max-w-xl text-[var(--charcoal)]"><Bi en={s.body} /></p>
                  <p className="mt-3 text-sm text-[var(--muted)]"><span className="font-semibold text-[var(--navy)]"><Bi en="Value: " /></span><Bi en={s.value} /></p>
                  <a href={s.href} className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--teal-ink)] no-underline transition group-hover:gap-3"><Bi en={s.cta} /> <span aria-hidden="true">→</span></a>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

export interface Stage { title: string; mentor: string; you: string }

export function WorkflowTimeline({ stages }: { stages: Stage[] }) {
  return (
    <section className="bg-[var(--paper)] py-16 sm:py-24" aria-labelledby="workflow-heading">
      <div className="mx-auto w-[min(1180px,100%-2.5rem)]">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--teal-ink)]"><Bi en="Research workflow" /></p>
        <h2 id="workflow-heading" className="font-serif text-3xl font-semibold tracking-[-.01em] text-[var(--navy)] sm:text-4xl">From discovery to submission</h2>
        <p className="mt-3 max-w-2xl text-[var(--muted)]"><Bi en="The mentor guides and reviews. The research, data and writing are yours." /></p>
        <ol className="mt-12 list-none p-0">
          {stages.map((st, i) => (
            <li key={st.title} className="grid gap-4 border-t border-[var(--line)] py-7 md:grid-cols-[3rem_1fr_1fr_1fr] md:gap-8">
              <span className="font-serif text-lg text-[var(--gold)]">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="font-serif text-xl font-semibold text-[var(--navy)]"><Bi en={st.title} /></h3>
              <p className="m-0 text-sm text-[var(--charcoal)]"><span className="block text-xs font-semibold uppercase tracking-wider text-[var(--teal-ink)]"><Bi en="Mentor" /></span><Bi en={st.mentor} /></p>
              <p className="m-0 text-sm text-[var(--charcoal)]"><span className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]"><Bi en="You" /></span><Bi en={st.you} /></p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
