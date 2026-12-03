// React + Tailwind sections for the home page. Rendered on the server, so they send no JavaScript.

function ResearchIllustration() {
  // Original vector illustration: a research flow from question to manuscript. Not a photo, no licence needed.
  return (
    <svg viewBox="0 0 480 400" role="img" aria-label="Illustration of a research flow from question to published manuscript" className="h-auto w-full">
      <defs>
        <linearGradient id="er-g" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0" stopColor="#1f6f6b" />
          <stop offset="1" stopColor="#0e1b33" />
        </linearGradient>
      </defs>
      <rect x="8" y="8" width="464" height="384" rx="18" fill="url(#er-g)" />
      <circle cx="400" cy="70" r="46" fill="#a98346" opacity=".35" />
      <path d="M60 300 C120 240, 170 330, 230 260 S340 160, 420 210" fill="none" stroke="#efe4cf" strokeWidth="3" strokeDasharray="8 8" />
      <g>
        <rect x="52" y="70" width="170" height="90" rx="12" fill="#fffdf8" />
        <text x="72" y="104" fontFamily="Georgia, serif" fontSize="18" fill="#0e1b33" fontWeight="600">1. Question</text>
        <rect x="72" y="118" width="110" height="8" rx="4" fill="#e4ded2" />
        <rect x="72" y="132" width="80" height="8" rx="4" fill="#e4ded2" />
      </g>
      <g>
        <rect x="170" y="190" width="170" height="90" rx="12" fill="#fffdf8" />
        <text x="190" y="224" fontFamily="Georgia, serif" fontSize="18" fill="#0e1b33" fontWeight="600">2. Method</text>
        <rect x="190" y="238" width="120" height="8" rx="4" fill="#e4ded2" />
        <rect x="190" y="252" width="90" height="8" rx="4" fill="#e4ded2" />
      </g>
      <g>
        <rect x="270" y="290" width="160" height="80" rx="12" fill="#a98346" />
        <text x="290" y="324" fontFamily="Georgia, serif" fontSize="18" fill="#0e1b33" fontWeight="600">3. Manuscript</text>
        <text x="290" y="350" fontFamily="system-ui, sans-serif" fontSize="13" fill="#0e1b33">Ready to submit</text>
      </g>
      <circle cx="232" cy="260" r="7" fill="#efe4cf" />
      <circle cx="420" cy="210" r="7" fill="#efe4cf" />
    </svg>
  );
}

export function Hero({ eyebrow, title, lead }: { eyebrow: string; title: string; lead: string }) {
  return (
    <section className="relative overflow-hidden border-b border-[var(--line)] bg-[var(--off)] pb-16 pt-12 sm:pt-20">
      <div className="mx-auto grid w-[min(1180px,100%-2.5rem)] items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="mb-4 inline-flex rounded-full border border-[var(--line)] bg-[var(--paper)] px-3 py-1 text-xs font-semibold uppercase tracking-[.12em] text-[var(--teal-ink)]">{eyebrow}</p>
          <h1 className="font-serif text-4xl font-semibold leading-[1.1] text-[var(--navy)] sm:text-5xl">{title}</h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-[var(--muted)]">{lead}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="/enroll" className="inline-flex min-h-12 items-center rounded-md bg-[var(--teal)] px-6 font-semibold !text-white no-underline shadow-sm hover:bg-[var(--teal-ink)]">Enroll now</a>
            <a href="/verify/" className="inline-flex min-h-12 items-center rounded-md border border-[var(--navy)] px-6 font-semibold !text-[var(--navy)] no-underline hover:bg-[var(--navy)] hover:!text-white">Verify a certificate</a>
          </div>
          <p className="mt-5 text-sm text-[var(--muted)]">Submission readiness does not guarantee acceptance by any journal or conference.</p>
        </div>
        <div className="mx-auto w-full max-w-md">
          <img src="/images/photos/hero-research.png" alt="A researcher at a microscope beside a monitor showing network data" width="638" height="480" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-md" />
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
    'Choosing and narrowing the research question',
    'Literature review and reference management',
    'Methodology and experiment design review',
    'Chapter-by-chapter writing feedback',
    'Citation and formatting review',
    'Mock viva and defence preparation',
  ];
  return (
    <section className="py-16 sm:py-20" aria-labelledby="thesis-heading">
      <div className="mx-auto grid w-[min(1180px,100%-2.5rem)] gap-10 rounded-2xl bg-[var(--navy)] p-8 text-[#e9e6df] sm:p-12 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <img src="/images/photos/thesis-ai.png" alt="A researcher presenting AI analysis to a team" width="738" height="414" className="mb-8 aspect-[16/9] w-full rounded-xl object-cover" />
          <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--gold)]">Thesis mentorship</p>
          <h2 id="thesis-heading" className="font-serif text-3xl font-semibold !text-white sm:text-4xl">From the first idea to a defence-ready thesis</h2>
          <p className="mt-4 text-[#cfd3dc]">One project, guided from the beginning to your defence. We cover each stage with milestones agreed with you and your supervisor.</p>
          <ul className="mt-6 grid gap-2 sm:grid-cols-2">
            {items.map((item) => <li key={item} className="flex gap-2 text-[#e9e6df]"><span className="text-[var(--gold)]" aria-hidden="true">✓</span>{item}</li>)}
          </ul>
        </div>
        <div className="flex flex-col justify-center rounded-xl border border-white/15 bg-white/5 p-8 text-center">
          <p className="m-0 text-sm uppercase tracking-wider text-[#cfd3dc]">Fee per project</p>
          <p className="m-0 mt-2 font-serif text-5xl font-semibold text-white">BDT {price.toLocaleString('en-US')}</p>
          <p className="mt-3 text-sm text-[#cfd3dc]">Covers one thesis project, from beginning to defence readiness.</p>
          <a href={`/programs/${slug}`} className="mx-auto mt-6 inline-flex min-h-12 items-center rounded-md bg-[var(--gold)] px-6 font-semibold !text-[var(--navy)] no-underline hover:bg-[#bf9857]">See full details</a>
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
