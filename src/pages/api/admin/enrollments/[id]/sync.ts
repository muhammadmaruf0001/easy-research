import type { APIRoute } from 'astro';
import { adminAction } from '../../../../../lib/admin-action';
import { audit } from '../../../../../lib/db';
import { syncEnrollment } from '../../../../../lib/sync';

export const prerender = false;
export const POST: APIRoute = adminAction(async ({ admin, env, ip, params }) => {
  const id = Number(params.id);
  const result = await syncEnrollment(env, id, ip);
  await audit(env, admin.email, 'enrollment.sync_retry', 'enrollment', id, result.message, ip);
  return result.ok ? { back: `/admin/enrollments/${id}`, notice: result.message } : { back: `/admin/enrollments/${id}`, error: result.message };
}, '/admin/enrollments');
