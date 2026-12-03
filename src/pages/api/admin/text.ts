import type { APIRoute } from 'astro';
import { adminAction } from '../../../lib/admin-action';
import { run, audit } from '../../../lib/db';
import { TEXT_FIELDS } from '../../../lib/content';

export const prerender = false;

/** Saves the editable website text. A blank field restores the shipped wording. */
export const POST: APIRoute = adminAction(async ({ form, admin, env, ip }) => {
  const changed: string[] = [];
  for (const field of TEXT_FIELDS) {
    const raw = String(form.get(field.key) ?? '').replace(/\r\n/g, '\n').trim().slice(0, 600);
    await run(env, `INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
                    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`, [`text.${field.key}`, raw]);
    const raw_bn = String(form.get(`${field.key}__bn`) ?? '').replace(/\r\n/g, '\n').trim().slice(0, 600);
    await run(env, `INSERT INTO site_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))
                    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`, [`text.${field.key}.bn`, raw_bn]);
    changed.push(field.key);
  }
  await audit(env, admin.email, 'text.update', 'site_settings', null, changed.join(','), ip);
  return { back: '/admin/text', notice: 'Website text saved. Changes appear on the public site straight away.' };
}, '/admin/text');
