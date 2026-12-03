// Services and research workflow for the home page. Server-rendered; no client JavaScript.
// Only services Easy Research already offers on this site are listed.

export interface Service { title: string; body: string; value: string; href: string; cta: string }

export function ServicesGrid({ services }: { services: Service[] }) {
  return (
    <section className="py-16 sm:py-24" aria-labelledby="services-heading">
      <div className="mx-auto w-[min(1180px,100%-2.5rem)]">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--teal-ink)]">Services</p>
        <h2 id="services-heading" className="font-serif text-3xl font-semibold tracking-[-.01em] text-[var(--navy)] sm:text-4xl">What we help with</h2>
        <p className="mt-3 max-w-2xl text-[var(--muted)]">Each service is a defined scope. You will know what is included before you pay.</p>
        <ol className="mt-12 grid list-none gap-px overflow-hidden rounded-2xl border border-[var(--line)] bg-[var(--line)] p-0 md:grid-cols-2">
          {services.map((s, i) => (
            <li key={s.title} className="flex flex-col bg-white p-7 sm:p-9">
              <span className="font-serif text-sm text-[var(--gold)]" aria-hidden="true">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="mt-3 font-serif text-2xl font-semibold text-[var(--navy)]">{s.title}</h3>
              <p className="mt-3 text-[var(--charcoal)]">{s.body}</p>
              <p className="mt-4 text-sm text-[var(--muted)]"><span className="font-semibold text-[var(--navy)]">Value: </span>{s.value}</p>
              <a href={s.href} className="mt-6 inline-flex w-fit items-center text-sm font-semibold text-[var(--teal-ink)] no-underline hover:underline">{s.cta} →</a>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export interface Stage { title: string; mentor: string; you: string }

export function WorkflowTimeline({ stages }: { stages: Stage[] }) {
  return (
    <section className="bg-[var(--paper)] py-16 sm:py-24" aria-labelledby="workflow-heading">
      <div className="mx-auto w-[min(1180px,100%-2.5rem)]">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--teal-ink)]">Research workflow</p>
        <h2 id="workflow-heading" className="font-serif text-3xl font-semibold tracking-[-.01em] text-[var(--navy)] sm:text-4xl">From discovery to submission</h2>
        <p className="mt-3 max-w-2xl text-[var(--muted)]">The mentor guides and reviews. The research, data and writing are yours.</p>
        <ol className="mt-12 list-none p-0">
          {stages.map((st, i) => (
            <li key={st.title} className="grid gap-4 border-t border-[var(--line)] py-7 md:grid-cols-[3rem_1fr_1fr_1fr] md:gap-8">
              <span className="font-serif text-lg text-[var(--gold)]">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="font-serif text-xl font-semibold text-[var(--navy)]">{st.title}</h3>
              <p className="m-0 text-sm text-[var(--charcoal)]"><span className="block text-xs font-semibold uppercase tracking-wider text-[var(--teal-ink)]">Mentor</span>{st.mentor}</p>
              <p className="m-0 text-sm text-[var(--charcoal)]"><span className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">You</span>{st.you}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
