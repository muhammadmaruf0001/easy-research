// React + Tailwind sections for the home page. Rendered on the server, so they send no JavaScript.

export function Hero({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <section className="border-b border-[var(--line)] bg-[var(--off)] pb-16 pt-14 sm:pb-20 sm:pt-24">
      <div className="mx-auto w-[min(760px,100%-2.5rem)]">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--teal-ink)]">{eyebrow}</p>
        <h1 className="font-serif text-4xl font-semibold leading-tight text-[var(--navy)] sm:text-5xl">{title}</h1>
        <p className="mt-5 text-lg leading-relaxed text-[var(--muted)]">{lead}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="/enroll" className="inline-flex min-h-11 items-center rounded-md bg-[var(--teal)] px-5 font-semibold !text-white no-underline hover:bg-[var(--teal-ink)]">Enroll</a>
          <a href="/verify/" className="inline-flex min-h-11 items-center rounded-md border border-[var(--line)] px-5 font-semibold !text-[var(--teal-ink)] no-underline hover:border-[var(--teal)]">Verify certificate</a>
        </div>
        <p className="mt-4 text-sm text-[var(--muted)]">Submission readiness does not guarantee acceptance by any journal or conference.</p>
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
