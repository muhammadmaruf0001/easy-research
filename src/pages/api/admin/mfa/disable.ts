import type { APIRoute } from 'astro';
import { adminAction } from '../../../../lib/admin-action';
import { first, run, audit } from '../../../../lib/db';
import { verifyPassword } from '../../../../lib/crypto';
import { decryptSecret, matchTotp } from '../../../../lib/mfa';

export const prerender = false;

export const POST: APIRoute = adminAction(async ({ form, admin, env, ip }) => {
  const password = String(form.get('password') ?? '');
  const code = String(form.get('code') ?? '').replace(/\s/g, '');
  const row = await first<{ password_hash: string; mfa_enabled: number; mfa_secret_enc: string | null; mfa_last_step: number }>(env,
    'SELECT password_hash, mfa_enabled, mfa_secret_enc, mfa_last_step FROM admin_users WHERE id = ?', [admin.adminId]);
  if (!row || !row.mfa_enabled) return { back: '/admin/security', error: 'Two-step verification is not on.' };
  if (!password || password.length > 1024 || !(await verifyPassword(password, row.password_hash))) {
    return { back: '/admin/security', error: 'The password is incorrect.' };
  }
  const secret = row.mfa_secret_enc ? await decryptSecret(env, row.mfa_secret_enc) : null;
  const step = secret ? await matchTotp(secret, code, row.mfa_last_step) : null;
  if (step === null) return { back: '/admin/security', error: 'That authenticator code is incorrect.' };

  await run(env, 'UPDATE admin_users SET mfa_enabled = 0, mfa_secret_enc = NULL, mfa_last_step = 0 WHERE id = ?', [admin.adminId]);
  await run(env, 'DELETE FROM admin_sessions WHERE admin_id = ?', [admin.adminId]);
  await audit(env, admin.email, 'admin.mfa_disabled', 'admin_user', admin.adminId, 'all sessions ended', ip);
  return { back: '/admin/login', notice: 'Two-step verification is off. Sign in again to set it up on your new phone.' };
}, '/admin/security');
