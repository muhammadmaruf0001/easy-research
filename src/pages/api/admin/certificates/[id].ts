import type { APIRoute } from 'astro';
import { adminAction } from '../../../../lib/admin-action';
import { run, first, audit } from '../../../../lib/db';

export const prerender = false;

/** Updates a certificate's details. The certificate code never changes, so its QR code stays valid. */
export const POST: APIRoute = adminAction(async ({ form, admin, env, ip, params }) => {
  const id = Number(params.id);
  if (String(form.get('action') ?? '') === 'delete') {
    if (!Number.isInteger(id) || id < 1) return { back: '/admin/certificates', error: 'That certificate could not be found.' };
    const cert = await first<{ recipient_name: string; cert_code: string }>(env, 'SELECT recipient_name, cert_code FROM certificates WHERE id = ?', [id]);
    if (!cert) return { back: '/admin/certificates', error: 'That certificate could not be found.' };
    await run(env, 'DELETE FROM certificates WHERE id = ?', [id]);
    await audit(env, admin.email, 'certificate.delete', 'certificate', id, `${cert.recipient_name} ${cert.cert_code}`, ip);
    return { back: '/admin/certificates', notice: `Deleted the certificate for ${cert.recipient_name}. Its verification link now shows it could not be verified.` };
  }
  const name = String(form.get('recipient_name') ?? '').trim().slice(0, 120);
  const role = String(form.get('recipient_role') ?? '').trim().slice(0, 120);
  const achievement = String(form.get('achievement') ?? '').trim().slice(0, 400);
  const signatory = String(form.get('signatory') ?? '').trim().slice(0, 160);
  const issuedOn = String(form.get('issued_on') ?? '').trim();
  if (!Number.isInteger(id) || id < 1) return { back: '/admin/certificates', error: 'That certificate could not be found.' };
  if (name.length < 2 || role.length < 2 || achievement.length < 10 || signatory.length < 2) {
    return { back: '/admin/certificates', error: 'Check the name, role, achievement and signatory. They are required.' };
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(issuedOn)) return { back: '/admin/certificates', error: 'Choose a valid date of issue.' };
  await run(env,
    'UPDATE certificates SET recipient_name=?, recipient_role=?, achievement=?, signatory=?, issued_on=? WHERE id=?',
    [name, role, achievement, signatory, issuedOn, id]);
  await audit(env, admin.email, 'certificate.update', 'certificate', id, name, ip);
  return { back: '/admin/certificates', notice: 'Certificate updated.' };
}, '/admin/certificates');
