export interface Faq { q: string; a: string }

/** Reads stored FAQ JSON, ignoring anything malformed. */
export function parseFaqs(json: string): Faq[] {
  try {
    const v = JSON.parse(json);
    if (!Array.isArray(v)) return [];
    return v
      .filter((x) => x && typeof x.q === 'string' && typeof x.a === 'string' && x.q.trim() && x.a.trim())
      .map((x) => ({ q: x.q.trim(), a: x.a.trim() }));
  } catch { return []; }
}

/** Admin text format: one "Question | Answer" pair per line. */
export function faqsToText(faqs: Faq[]): string {
  return faqs.map((f) => `${f.q} | ${f.a}`).join('\n');
}

export function textToFaqs(text: string): { ok: true; faqs: Faq[] } | { ok: false; line: number } {
  const out: Faq[] = [];
  const lines = text.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    const idx = line.indexOf('|');
    if (idx < 1) return { ok: false, line: i + 1 };
    const q = line.slice(0, idx).trim().slice(0, 200);
    const a = line.slice(idx + 1).trim().slice(0, 1000);
    if (!q || !a) return { ok: false, line: i + 1 };
    out.push({ q, a });
    if (out.length >= 20) break;
  }
  return { ok: true, faqs: out };
}
