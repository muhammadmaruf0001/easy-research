// React + Tailwind sections for the home page. Rendered on the server, so they send no JavaScript.

export function Hero({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <section className="relative overflow-hidden border-b border-[var(--line)] bg-[var(--off)] pb-24 pt-16 sm:pt-28">
      <div className="mx-auto w-[min(1180px,100%-2.5rem)]">
        <div className="max-w-3xl">
          <p className="mb-4 inline-flex rounded-full border border-[var(--line)] bg-[var(--paper)] px-3 py-1 text-xs font-semibold uppercase tracking-[.12em] text-[var(--teal-ink)]">{eyebrow}</p>
          <h1 className="font-serif text-4xl font-semibold leading-[1.08] tracking-[-.01em] text-[var(--navy)] sm:text-5xl lg:text-6xl">{title}</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted)]">{lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/enroll" data-i18n="cta.enrollNow" className="inline-flex min-h-12 items-center rounded-md bg-[var(--teal)] px-6 font-semibold !text-white no-underline shadow-sm hover:bg-[var(--teal-ink)]">Enroll now</a>
            <a href="/verify/" className="inline-flex min-h-12 items-center rounded-md border border-[var(--navy)] px-6 font-semibold !text-[var(--navy)] no-underline hover:bg-[var(--navy)] hover:!text-white"data-i18n="cta.verify">Verify a certificate</a>
          </div>
          <p className="mt-5 text-sm text-[var(--muted)]">Submission readiness does not guarantee acceptance by any journal or conference.</p>
        </div>
      </div>
      <div className="mx-auto mt-14 grid w-[min(1180px,100%-2.5rem)] gap-4 sm:grid-cols-3">
        {[['4 programs', 'with fixed, published fees'], ['Mobile banking', 'bKash and Nagad, verified by an admin'], ['Verifiable', 'every certificate has a public check page']].map(([k, v]) => (
          <div key={k} className="rounded-lg border border-[var(--line)] bg-[var(--paper)] p-5 shadow-sm">
            <p className="m-0 font-serif text-2xl font-semibold text-[var(--navy)]">{k}</p>
            <p className="m-0 mt-1 text-sm text-[var(--muted)]">{v}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ThesisFeature({ price, slug }: { price: number; slug: string }) {
  const items = [
    'Full thesis mentorship from the first idea to defence',
    'Thesis writing mentorship, chapter by chapter',
    'Research question and literature review guidance',
    'Methodology and data analysis guidance',
    'Citation, formatting and reference review',
    'Mock viva and defence preparation',
  ];
  return (
    <section className="py-16 sm:py-20" aria-labelledby="thesis-heading">
      <div className="mx-auto grid w-[min(1180px,100%-2.5rem)] gap-10 rounded-2xl bg-[var(--navy)] p-8 text-[#e9e6df] sm:p-12 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--gold)]">Thesis mentorship</p>
          <h2 id="thesis-heading" className="font-serif text-3xl font-semibold !text-white sm:text-4xl">From the first idea to a defence-ready thesis</h2>
          <p className="mt-4 text-[#cfd3dc]">One project, guided from the beginning to your defence. We cover each stage with milestones agreed with you and your supervisor.</p>
          <ul className="mt-6 grid gap-2 sm:grid-cols-2">
            {items.map((item) => <li key={item} className="flex gap-2 text-[#e9e6df]"><span className="mt-[.6rem] h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--gold)]" aria-hidden="true" />{item}</li>)}
          </ul>
        </div>
        <div className="flex flex-col justify-center rounded-xl border border-white/15 bg-white/5 p-8 text-center">
          <p className="m-0 text-sm uppercase tracking-wider text-[#cfd3dc]">Fee per project</p>
          <p className="m-0 mt-2 font-serif text-5xl font-semibold text-white">BDT {price.toLocaleString('en-US')}</p>
          <p className="mt-3 text-sm text-[#cfd3dc]">Covers one thesis project, from beginning to defence readiness.</p>
          <a href={`/programs/${slug}`} className="mx-auto mt-6 inline-flex min-h-12 items-center rounded-md border border-white/40 px-6 font-semibold !text-white no-underline transition hover:bg-white hover:!text-[var(--navy)]">See full details</a>
        </div>
      </div>
    </section>
  );
}

export function Stages({ heading, stages, who }: { heading: string; stages: [string, string][]; who: { title: string; items: string[] } }) {
  return (
    <section className="py-16 sm:py-24">
      <div className="mx-auto w-[min(760px,100%-2.5rem)]">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--teal-ink)]">How the work runs</p>
        <h2 className="mb-6 font-serif text-3xl font-semibold text-[var(--navy)]">{heading}</h2>
        {stages.map(([title, body], i) => (
          <div key={title} className={`flex border-t border-[var(--line)] py-8 ${i % 2 === 0 ? 'justify-start text-left' : 'justify-end text-right'}`}>
            <div className="max-w-xl">
              <span className="inline-block rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-[#6b4f1d]">Stage {i + 1}</span>
              <h3 className="mt-3 font-serif text-2xl font-semibold text-[var(--navy)]">{title}</h3>
              <p className="mt-2 text-[var(--muted)]">{body}</p>
            </div>
          </div>
        ))}
        <div className="flex justify-start border-t border-[var(--line)] py-8">
          <div className="max-w-xl">
            <span className="inline-block rounded-full bg-[#e8e6e1] px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">{who.title}</span>
            <ul className="mt-3 space-y-2">
              {who.items.map((item) => (
                <li key={item} className="relative pl-7 text-[var(--charcoal)]">
                  <span className="absolute left-1 top-2.5 h-2 w-3 -rotate-45 border-b-2 border-l-2 border-[var(--teal)]" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

export function ClosingCta({ title, body }: { title: string; body: string }) {
  return (
    <section className="bg-[var(--navy)] py-16 text-[#e9e6df] sm:py-20">
      <div className="mx-auto w-[min(760px,100%-2.5rem)]">
        <h2 className="font-serif text-3xl font-semibold text-white">{title}</h2>
        <p className="mt-3">{body}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <a href="/courses" className="inline-flex min-h-11 items-center rounded-md bg-[var(--gold)] px-5 font-semibold !text-[var(--navy)] no-underline hover:bg-[#bf9857]">View programs</a>
          <a href="/contact" className="inline-flex min-h-11 items-center rounded-md border border-white px-5 font-semibold !text-white no-underline">Ask a question</a>
        </div>
      </div>
    </section>
  );
}
