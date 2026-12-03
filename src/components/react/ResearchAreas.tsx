// React + Tailwind version of the home page research-areas list. Rendered on the server, so it sends no JavaScript.
export interface Area { title: string; description: string }

export default function ResearchAreas({ areas }: { areas: Area[] }) {
  return (
    <ol className="m-0 list-none border-b border-[var(--line)] p-0">
      {areas.map((area, i) => (
        <li key={area.title} className="grid grid-cols-[2.5rem_1fr] gap-4 border-t border-[var(--line)] py-5 sm:grid-cols-[4rem_1fr]">
          <span className="font-serif text-2xl text-[var(--gold)]" aria-hidden="true">
            {String(i + 1).padStart(2, '0')}
          </span>
          <div>
            <h3 className="!mb-1 font-serif text-xl font-semibold text-[var(--navy)]">{area.title}</h3>
            <p className="m-0 text-[var(--muted)]">{area.description}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}
