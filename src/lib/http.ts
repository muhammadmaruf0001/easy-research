export function json(status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

/** Redirect back to an admin page with a one-time message in the query string. */
export function flash(path: string, kind: 'notice' | 'error', message: string) {
  const url = new URL(path, 'https://internal.invalid');
  url.searchParams.set(kind, message.slice(0, 200));
  return new Response(null, { status: 303, headers: { location: url.pathname + url.search } });
}

/** Read the posted form, tolerating both urlencoded and multipart bodies. */
export async function readForm(request: Request): Promise<FormData> {
  const ct = request.headers.get('content-type') ?? '';
  if (ct.includes('application/json')) {
    const data = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const fd = new FormData();
    for (const [k, v] of Object.entries(data)) fd.set(k, String(v ?? ''));
    return fd;
  }
  return request.formData();
}

/** Client IP as reported by Cloudflare. */
export function ipOf(request: Request): string {
  return request.headers.get('cf-connecting-ip') ?? 'unknown';
}
