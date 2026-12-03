// React + Tailwind reviews and resources sections for the home page. Server-rendered.
export interface ReviewItem { review_text: string; reviewer_name: string; rating: number | null }
export interface ResourceItem { title: string; category: string; summary: string }

export function ReviewsSection({ reviews }: { reviews: ReviewItem[] }) {
  return (
    <section className="py-16 sm:py-20" aria-labelledby="reviews-heading">
      <div className="mx-auto w-[min(860px,100%-2.5rem)]">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--teal-ink)]">Reviews</p>
        <h2 id="reviews-heading" className="font-serif text-3xl font-semibold text-[var(--navy)] sm:text-4xl">Participant reviews</h2>
        {reviews.length === 0 ? (
          <p className="mt-6 text-[var(--muted)]">No reviews are published yet. A review appears here only after the participant consents and their enrollment is verified.</p>
        ) : (
          <ul className="mt-8 grid gap-5 sm:grid-cols-2">
            {reviews.slice(0, 4).map((r, i) => (
              <li key={i} className="rounded-xl border border-[var(--line)] bg-white p-6 shadow-sm">
                <p className="m-0 text-[var(--charcoal)]">“{r.review_text}”</p>
                <p className="m-0 mt-4 text-sm text-[var(--muted)]">{r.reviewer_name}{r.rating ? ` · ${r.rating}/5` : ''}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export function ResourcesSection({ resources }: { resources: ResourceItem[] }) {
  return (
    <section className="bg-[var(--paper)] py-16 sm:py-20" aria-labelledby="resources-heading">
      <div className="mx-auto w-[min(860px,100%-2.5rem)]">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[.14em] text-[var(--teal-ink)]">Library</p>
        <h2 id="resources-heading" className="font-serif text-3xl font-semibold text-[var(--navy)] sm:text-4xl">Reading and resources</h2>
        {resources.length === 0 ? (
          <p className="mt-6 text-[var(--muted)]">Resources are being prepared. <a href="/resources">See the resource library</a>.</p>
        ) : (
          <ul className="mt-8 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {resources.map((r) => (
              <li key={r.title} className="py-5">
                <span className="inline-flex rounded-full bg-[var(--gold-soft)] px-2.5 py-0.5 text-xs font-semibold uppercase tracking-wider text-[#6b4f1d]">{r.category}</span>
                <p className="m-0 mt-2 font-serif text-lg font-semibold text-[var(--navy)]">{r.title}</p>
                <p className="m-0 mt-1 text-sm text-[var(--muted)]">{r.summary}</p>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-6"><a href="/resources">All resources</a></p>
      </div>
    </section>
  );
}
