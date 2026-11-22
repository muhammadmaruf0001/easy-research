import type { APIRoute } from 'astro';
import { adminAction } from '../../../../lib/admin-action';
import { run, audit } from '../../../../lib/db';
export const prerender = false;
export const POST: APIRoute = adminAction(async ({ form, admin, env, ip, params }) => {
  const status = String(form.get('status') ?? '');
  if (!['new', 'in_progress', 'closed'].includes(status)) return { back: '/admin/inquiries', error: 'Choose a valid status.' };
  await run(env, 'UPDATE contact_inquiries SET status = ? WHERE id = ?', [status, Number(params.id)]);
  await audit(env, admin.email, 'inquiry.update', 'inquiry', params.id ?? null, status, ip);
  return { back: '/admin/inquiries', notice: 'Inquiry updated.' };
}, '/admin/inquiries');
