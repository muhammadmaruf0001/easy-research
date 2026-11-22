import type { Env } from '../env';

export async function all<T = Record<string, unknown>>(env: Env, sql: string, params: unknown[] = []): Promise<T[]> {
  const res = await env.DB.prepare(sql).bind(...params).all<T>();
  return res.results ?? [];
}

export async function first<T = Record<string, unknown>>(env: Env, sql: string, params: unknown[] = []): Promise<T | null> {
  return env.DB.prepare(sql).bind(...params).first<T>();
}

export async function run(env: Env, sql: string, params: unknown[] = []) {
  return env.DB.prepare(sql).bind(...params).run();
}

export async function audit(env: Env, actor: string, action: string, entity: string, entityId: string | number | null, details: string, ip: string) {
  await run(env, 'INSERT INTO audit_logs (actor, action, entity, entity_id, details, ip) VALUES (?,?,?,?,?,?)',
    [actor, action, entity, entityId === null ? null : String(entityId), details.slice(0, 500), ip]);
}

export async function getSetting(env: Env, key: string): Promise<string> {
  const row = await first<{ value: string }>(env, 'SELECT value FROM site_settings WHERE key = ?', [key]);
  return row?.value ?? '';
}

/**
 * Fixed-window rate limiter backed by D1. Returns true when the request is allowed.
 * Atomic enough for this traffic level; the upsert keeps one row per bucket.
 */
export async function rateLimit(env: Env, bucket: string, limit: number, windowSeconds: number): Promise<boolean> {
  const now = Date.now();
  const row = await first<{ hits: number; window_start: string }>(env, 'SELECT hits, window_start FROM rate_limits WHERE bucket = ?', [bucket]);
  const windowStart = row ? Date.parse(row.window_start + 'Z') : 0;
  if (!row || now - windowStart >= windowSeconds * 1000) {
    await run(env, `INSERT INTO rate_limits (bucket, hits, window_start) VALUES (?, 1, datetime('now'))
                    ON CONFLICT(bucket) DO UPDATE SET hits = 1, window_start = datetime('now')`, [bucket]);
    return true;
  }
  if (row.hits >= limit) return false;
  await run(env, 'UPDATE rate_limits SET hits = hits + 1 WHERE bucket = ?', [bucket]);
  return true;
}

/** Like all(), but returns [] and logs instead of failing the page when a table is missing or a query errors. */
export async function safeAll<T = Record<string, unknown>>(env: Env, sql: string, params: unknown[] = []): Promise<T[]> {
  try { return await all<T>(env, sql, params); } catch (err) { console.error('query failed', err); return []; }
}

/** Like first(), but returns null and logs instead of failing the page. */
export async function safeFirst<T = Record<string, unknown>>(env: Env, sql: string, params: unknown[] = []): Promise<T | null> {
  try { return await first<T>(env, sql, params); } catch (err) { console.error('query failed', err); return null; }
}
