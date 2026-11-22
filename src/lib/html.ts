/** Escape text for safe interpolation into HTML and JSON-LD. */
export function esc(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Format BDT with grouping, e.g. 7990 -> "BDT 7,990". */
export function bdt(amount: number): string {
  return `BDT ${amount.toLocaleString('en-US')}`;
}

/** Only allow same-origin relative paths for redirects. */
export function safeRedirect(target: string | null | undefined, fallback = '/admin'): string {
  if (!target || !target.startsWith('/') || target.startsWith('//') || target.startsWith('/\\')) return fallback;
  return target;
}
