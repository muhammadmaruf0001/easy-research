import type { APIRoute } from 'astro';
import { adminAction } from '../../../../lib/admin-action';
import { run, audit } from '../../../../lib/db';

export const prerender = false;

const ACTIONS: Record<string, string> = { approve: 'approved', hide: 'hidden', reset: 'pending' };

export const POST: APIRoute = adminAction(async ({ form, admin, env, ip, params }) => {
  const id = Number(params.id);
  const status = ACTIONS[String(form.get('action') ?? '')];
  if (!Number.isInteger(id) || id < 1 || !status) return { back: '/admin/reviews', error: 'That action is not valid.' };
  await run(env, `UPDATE course_reviews SET status = ?, updated_at = datetime('now') WHERE id = ?`, [status, id]);
  await audit(env, admin.email, `review.${status}`, 'course_review', id, '', ip);
  return { back: '/admin/reviews', notice: `Review set to ${status}.` };
}, '/admin/reviews');
