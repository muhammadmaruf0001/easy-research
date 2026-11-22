import type { APIRoute } from 'astro';
import { adminAction } from '../../../../lib/admin-action';
import { run, audit } from '../../../../lib/db';
import { randomId } from '../../../../lib/crypto';

export const prerender = false;

/** Creates a certificate record. Only signed-in administrators can reach this route. */
export const POST: APIRoute = adminAction(async ({ form, admin, env, ip }) => {
  const name = String(form.get('recipient_name') ?? '').trim().slice(0, 120);
  const role = String(form.get('recipient_role') ?? '').trim().slice(0, 120);
  const achievement = String(form.get('achievement') ?? '').trim().slice(0, 400);
  const signatory = String(form.get('signatory') ?? '').trim().slice(0, 160);
  const issuedOn = String(form.get('issued_on') ?? '').trim();
  if (name.length < 2) return { back: '/admin/certificates', error: 'Enter the recipient’s full name.' };
  if (role.length < 2) return { back: '/admin/certificates', error: 'Enter the recipient’s role, for example Chief Operating Officer.' };
  if (achievement.length < 10) return { back: '/admin/certificates', error: 'Describe the achievement in at least 10 characters.' };
  if (signatory.length < 2) return { back: '/admin/certificates', error: 'Enter who signs the certificate.' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(issuedOn)) return { back: '/admin/certificates', error: 'Choose the date of issue.' };
  const code = `ER-${issuedOn.replace(/-/g, '')}-${randomId(6)}`;
  const res = await run(env,
    `INSERT INTO certificates (cert_code, recipient_name, recipient_role, achievement, signatory, issued_on, created_by)
     VALUES (?,?,?,?,?,?,?)`,
    [code, name, role, achievement, signatory, issuedOn, admin.email]);
  await audit(env, admin.email, 'certificate.create', 'certificate', Number(res.meta.last_row_id), code, ip);
  return { back: '/admin/certificates', notice: `Certificate ${code} created.` };
}, '/admin/certificates');
