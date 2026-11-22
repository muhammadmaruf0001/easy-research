import type { APIRoute } from 'astro';
import { adminAction } from '../../../lib/admin-action';
import { run, audit } from '../../../lib/db';
import { normalizePhone } from '../../../lib/phone';

export const prerender = false;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const POST: APIRoute = adminAction(async ({ form, admin, env, ip }) => {
  const updates: Record<string, string> = {};
  const errors: string[] = [];
  const email = String(form.get('main_email') ?? '').trim();
  if (email && !EMAIL.test(email)) errors.push('Main email is not valid.');
  else updates.main_email = email;
  const notify = String(form.get('admin_notify_email') ?? '').trim();
  if (notify && !EMAIL.test(notify)) errors.push('Notification email is not valid.');
  else updates.admin_notify_email = notify;
  for (const key of ['phone_founder_e164', 'phone_coo_e164', 'phone_cto_e164']) {
    const raw = String(form.get(key) ?? '').trim();
    if (!raw) { updates[key] = ''; continue; }
    const p = normalizePhone(raw, 'BD');
    if (p.ok) updates[key] = p.e164; else errors.push(`${key}: ${p.error}`);
  }
  for (const key of ['bkash_number', 'nagad_number']) {
    const raw = String(form.get(key) ?? '').trim();
    if (!raw) { updates[key] = ''; continue; }
    const p = normalizePhone(raw, 'BD');
    if (p.ok) updates[key] = p.e164; else errors.push(`${key}: ${p.error}`);
  }
  updates.payment_instructions = String(form.get('payment_instructions') ?? '').trim().slice(0, 1000);
  updates.location = String(form.get('location') ?? '').trim().slice(0, 200);
  if (errors.length) return { back: '/admin/settings', error: errors.join(' ') };
  for (const [key, value] of Object.entries(updates)) {
    await run(env, `INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
                    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`, [key, value]);
  }
  await audit(env, admin.email, 'settings.update', 'site_settings', null, Object.keys(updates).join(','), ip);
  return { back: '/admin/settings', notice: 'Settings saved.' };
}, '/admin/settings');
