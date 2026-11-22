import type { APIRoute } from 'astro';
import { adminAction } from '../../../../lib/admin-action';
import { run, audit } from '../../../../lib/db';
import { checkImage, saveImage } from '../../../../lib/media';

export const prerender = false;

/** Stores the signature image used on every certificate. Upload a transparent PNG for the cleanest result. */
export const POST: APIRoute = adminAction(async ({ form, admin, env, ip }) => {
  const file = form.get('signature');
  const img = await checkImage(file);
  if (!img.ok) return { back: '/admin/certificates', error: img.error };
  const path = await saveImage(env, img.mime, img.bytes);
  await run(env, `INSERT INTO site_settings (key, value, updated_at) VALUES ('certificate_signature', ?, datetime('now'))
                  ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')`, [path]);
  await audit(env, admin.email, 'certificate.signature', 'site_settings', null, path, ip);
  return { back: '/admin/certificates', notice: 'Signature saved. New certificates will use it.' };
}, '/admin/certificates');
