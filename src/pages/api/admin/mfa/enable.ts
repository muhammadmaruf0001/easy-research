import type { APIRoute } from 'astro';
import { adminAction } from '../../../../lib/admin-action';
import { first, run, audit } from '../../../../lib/db';
import { decryptSecret, matchTotp } from '../../../../lib/mfa';

export const prerender = false;

export const POST: APIRoute = adminAction(async ({ form, admin, env, ip }) => {
  const code = String(form.get('code') ?? '').replace(/\s/g, '');
  const row = await first<{ mfa_enabled: number; mfa_secret_enc: string | null; mfa_last_step: number }>(env,
    'SELECT mfa_enabled, mfa_secret_enc, mfa_last_step FROM admin_users WHERE id = ?', [admin.adminId]);
  if (!row) return { back: '/admin/security', error: 'Account not found.' };
  if (row.mfa_enabled) return { back: '/admin', notice: 'Two-step verification is already on.' };
  const secret = row.mfa_secret_enc ? await decryptSecret(env, row.mfa_secret_enc) : null;
  if (!secret) return { back: '/admin/security', error: 'Setup key not ready. Reload this page and try again.' };
  const step = await matchTotp(secret, code, row.mfa_last_step);
  if (step === null) return { back: '/admin/security', error: 'That code is incorrect. Check that your phone shows the right time, then try the current code.' };
  await run(env, 'UPDATE admin_users SET mfa_enabled = 1, mfa_last_step = ? WHERE id = ? AND mfa_enabled = 0', [step, admin.adminId]);
  await audit(env, admin.email, 'admin.mfa_enabled', 'admin_user', admin.adminId, '', ip);
  return { back: '/admin', notice: 'Two-step verification is on. Each sign-in now asks for your code.' };
}, '/admin/security');
