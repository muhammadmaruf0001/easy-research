import type { APIRoute } from 'astro';
import { adminAction } from '../../../../../lib/admin-action';
import { first, run, audit } from '../../../../../lib/db';

export const prerender = false;
const ENROLLMENT_STATUSES = ['received', 'under_review', 'approved', 'rejected', 'withdrawn'];

export const POST: APIRoute = adminAction(async ({ form, admin, env, ip, params }) => {
  const id = Number(params.id);
  const row = await first<{ enrollment_ref: string; enrollment_status: string }>(env, 'SELECT enrollment_ref, enrollment_status FROM enrollments WHERE id = ?', [id]);
  if (!row) return { back: '/admin/enrollments', error: 'Enrollment not found.' };
  const status = String(form.get('enrollment_status') ?? '');
  if (!ENROLLMENT_STATUSES.includes(status)) return { back: `/admin/enrollments/${id}`, error: 'Choose a valid status.' };
  const notes = String(form.get('admin_notes') ?? '').slice(0, 4000);
  await run(env, `UPDATE enrollments SET enrollment_status = ?, admin_notes = ?, updated_at = datetime('now') WHERE id = ?`, [status, notes, id]);
  await audit(env, admin.email, 'enrollment.update', 'enrollment', row.enrollment_ref, `${row.enrollment_status} -> ${status}`, ip);
  return { back: `/admin/enrollments/${id}`, notice: 'Enrollment updated.' };
}, '/admin/enrollments');
