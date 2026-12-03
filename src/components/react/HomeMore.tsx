// React + Tailwind home sections: programs, team and questions. Server-rendered, no client JavaScript needed.

import { Bi } from './Bi';
export interface ProgramItem { slug: string; name: string; name_bn?: string; category: string; summary: string; summary_bn?: string; duration: string; schedule: string; price_bdt: number }
export interface TeamItem { slug: string; name: string; position: string; photo_path: string | null }

const categoryLabel = (c: string) => (c === 'mentorship' ? 'Mentorship' : c === 'internship' ? 'Internship (unpaid)' : 'Course');
const money = (n: number) => `BDT ${n.toLocaleString('en-US')}`;

export function ProgramsGrid({ heading, intro, programs }: { heading: string; intro: string; programs: ProgramItem[] }) {
  return (
    <section className="bg-[var(--paper)] py-16 sm:py-20" aria-labelledby="programs-heading">
      <div className="mx-auto w-[min(1180px,100%-2.5rem)]">
        <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--teal-ink)]"><Bi en="Programs" /></p>
        <h2 id="programs-heading" className="font-serif text-3xl font-semibold tracking-[-.01em] text-[var(--navy)] sm:text-4xl"><Bi en={heading} /></h2>
        <p className="mt-3 max-w-2xl text-[var(--muted)]"><Bi en={intro} /></p>
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {programs.map((p) => (
            <article key={p.slug} className="group flex flex-col rounded-2xl border border-[var(--line)] border-t-[3px] border-t-[var(--teal)] bg-white p-7 shadow-[0_1px_2px_rgba(14,27,51,.04),0_8px_24px_-12px_rgba(14,27,51,.12)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-18px_rgba(14,27,51,.25)]">
              <span className="inline-flex w-fit rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-[#6b4f1d]"><Bi en={p.slug.startsWith('thesis') ? 'Thesis mentorship' : categoryLabel(p.category)} /></span>
              <h3 className="mt-4 font-serif text-xl font-semibold text-[var(--navy)]">
                <a href={`/programs/${p.slug}`} className="!text-[var(--navy)] no-underline"><Bi en={p.name} bn={p.name_bn} /></a>
              </h3>
              <p className="mt-2 flex-1 text-sm text-[var(--muted)]"><Bi en={p.summary.length > 170 ? `${p.summary.slice(0, 167).trimEnd()}…` : p.summary} bn={p.summary_bn && p.summary_bn.length > 170 ? `${p.summary_bn.slice(0, 167).trimEnd()}…` : p.summary_bn} /></p>
              <p className="mt-4 text-sm"><span className="font-semibold text-[var(--navy)]">{p.duration}</span> · {p.schedule}</p>
              <p className="mt-3 font-serif text-2xl text-[var(--navy)]">{money(p.price_bdt)}</p>
              <a href={`/programs/${p.slug}`} className="mt-5 inline-flex min-h-11 w-fit items-center rounded-md border border-[var(--navy)] px-4 text-sm font-semibold !text-[var(--navy)] no-underline hover:bg-[var(--navy)] hover:!text-white"><Bi en="View program" /></a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function TeamGrid({ heading, members }: { heading: string; members: TeamItem[] }) {
  return (
    <section className="bg-[var(--off)] py-16 sm:py-20" aria-labelledby="team-heading">
      <div className="mx-auto w-[min(1180px,100%-2.5rem)]">
        <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--teal-ink)]"><Bi en="Mentors" /></p>
        <h2 id="team-heading" className="font-serif text-3xl font-semibold text-[var(--navy)] sm:text-4xl"><Bi en={heading} /></h2>
        <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {members.map((m) => (
            <li key={m.slug} className="group">
              {m.photo_path ? (
                <img src={m.photo_path} alt={`Portrait of ${m.name}`} width="300" height="300" loading="lazy" className="aspect-square w-full rounded-2xl object-cover shadow-[0_8px_24px_-12px_rgba(14,27,51,.25)] transition duration-300 group-hover:-translate-y-1" />
              ) : (
                <div className="flex aspect-square w-full items-center justify-center rounded-2xl bg-[var(--gold-soft)] shadow-[0_8px_24px_-12px_rgba(14,27,51,.2)] font-serif text-4xl text-[var(--navy)]" aria-hidden="true">{m.name.charAt(0)}</div>
              )}
              <a href={`/team/${m.slug}`} className="mt-5 block font-serif text-lg font-semibold text-[var(--navy)] no-underline group-hover:underline">{m.name}</a>
              <p className="m-0 text-sm text-[var(--muted)]">{m.position}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function FaqList({ items }: { items: [string, string][] }) {
  return (
    <section className="bg-[var(--paper)] py-16 sm:py-20" aria-labelledby="faq-heading">
      <div className="mx-auto w-[min(860px,100%-2.5rem)]">
        <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--teal-ink)]"><Bi en="FAQ" /></p>
        <h2 id="faq-heading" className="font-serif text-3xl font-semibold text-[var(--navy)] sm:text-4xl"><Bi en="Questions" /></h2>
        <div className="mt-8 divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {items.map(([q, a]) => (
            <details key={q} className="group py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between py-1 font-serif text-lg font-semibold text-[var(--navy)]"><Bi en={q} /><span className="ml-4 text-[var(--gold)] transition group-open:rotate-45" aria-hidden="true">+</span></summary>
              <p className="mt-3 text-[var(--muted)]"><Bi en={a} /></p>
            </details>
          ))}
        </div>
        <p className="mt-6"><a href="/faq"><Bi en="All questions" /></a></p>
      </div>
    </section>
  );
}
