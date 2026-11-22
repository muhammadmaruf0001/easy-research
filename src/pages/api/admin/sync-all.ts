import type { APIRoute } from 'astro';
import { adminAction } from '../../../lib/admin-action';
import { all, audit } from '../../../lib/db';
import { syncEnrollment } from '../../../lib/sync';

export const prerender = false;
// Retries every enrollment whose Google sync failed. Capped to keep within free Worker CPU/subrequest limits.
export const POST: APIRoute = adminAction(async ({ admin, env, ip }) => {
  const pending = await all<{ id: number }>(env, `SELECT id FROM enrollments WHERE sync_status != 'synced' ORDER BY id LIMIT 25`);
  let ok = 0;
  for (const p of pending) { if ((await syncEnrollment(env, p.id, ip)).ok) ok++; }
  await audit(env, admin.email, 'sync.retry_all', 'integration', null, `${ok}/${pending.length} succeeded`, ip);
  return { back: '/admin/logs', notice: `Retried ${pending.length} pending sync(s); ${ok} succeeded.` };
}, '/admin/logs');
