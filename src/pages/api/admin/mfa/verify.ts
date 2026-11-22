import type { APIRoute } from 'astro';
import { loadPendingSession, cookieValue, SESSION_COOKIE, sessionCookie } from '../../../../lib/auth';
import { rateLimit, audit, first, run } from '../../../../lib/db';
import { ipOf } from '../../../../lib/http';
import { safeRedirect } from '../../../../lib/html';
import { decryptSecret, matchTotp } from '../../../../lib/mfa';
import { safeEqual } from '../../../../lib/crypto';

export const prerender = false;
const MAX_FAILED = 5;

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const env = locals.runtime.env;
  const ip = ipOf(request);
  const form = await request.formData();
  const next = safeRedirect(String(form.get('next') ?? ''), '/admin');
  const back = (msg: string) => redirect('/admin/mfa?next=' + encodeURIComponent(next) + '&error=' + encodeURIComponent(msg), 303);

  if (!(await rateLimit(env, `mfa:${ip}`, 20, 900))) return back('Too many attempts. Wait 15 minutes and try again.');
  const pending = await loadPendingSession(env, cookieValue(request, SESSION_COOKIE));
  if (!pending) return redirect('/admin/login?error=' + encodeURIComponent('Your sign-in expired. Please sign in again.'), 303);
  if (!safeEqual(String(form.get('csrf') ?? ''), pending.csrfToken)) return back('Your form expired. Please try again.');

  const code = String(form.get('code') ?? '').replace(/\s/g, '');
  const user = await first<{ mfa_secret_enc: string | null; mfa_last_step: number; failed_logins: number; locked_until: string | null }>(env,
    'SELECT mfa_secret_enc, mfa_last_step, failed_logins, locked_until FROM admin_users WHERE id = ?', [pending.adminId]);
  if (!user) return redirect('/admin/login', 303);
  if (user.locked_until && Date.parse(user.locked_until + 'Z') > Date.now()) {
    return back('Locked after repeated wrong codes. Try again in 15 minutes.');
  }
  const secret = user.mfa_secret_enc ? await decryptSecret(env, user.mfa_secret_enc) : null;
  if (!secret) return back('Two-step verification is not available right now. Contact the site owner.');

  const step = await matchTotp(secret, code, user.mfa_last_step);
  if (step === null) {
    const fails = user.failed_logins + 1;
    const lock = fails >= MAX_FAILED ? `datetime('now','+15 minutes')` : 'NULL';
    await run(env, `UPDATE admin_users SET failed_logins = ?, locked_until = ${lock} WHERE id = ?`, [fails >= MAX_FAILED ? 0 : fails, pending.adminId]);
    await audit(env, pending.email, 'admin.mfa_failed', 'admin_user', pending.adminId, '', ip);
    return back('That code is incorrect or has expired.');
  }
  // Claim the step atomically so one code can never be used twice, even in parallel.
  const claimed = await run(env, 'UPDATE admin_users SET mfa_last_step = ?, failed_logins = 0, locked_until = NULL WHERE id = ? AND mfa_last_step < ?',
    [step, pending.adminId, step]);
  if (!claimed.meta.changes) return back('That code was already used. Wait for the next code.');

  await run(env, "UPDATE admin_sessions SET mfa_pending = 0, expires_at = datetime('now', '+8 hours') WHERE id = ? AND mfa_pending = 1", [pending.sessionId]);
  await audit(env, pending.email, 'admin.login', 'admin_user', pending.adminId, 'two-step verified', ip);
  return new Response(null, {
    status: 303,
    headers: { location: next, 'set-cookie': sessionCookie(cookieValue(request, SESSION_COOKIE) as string) },
  });
};
