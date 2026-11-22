import type { APIRoute } from 'astro';
import { rateLimit, run } from '../../../lib/db';
import { flash, readForm, ipOf } from '../../../lib/http';
import { findUserByEmail, checkPassword, createSession, userCookie } from '../../../lib/accounts';
import { str } from '../../../lib/validate';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  const env = locals.runtime.env;
  const ip = ipOf(request);
  if (!(await rateLimit(env, `login:${ip}`, 15, 900))) {
    return flash('/account', 'error', 'Too many sign-in attempts. Please wait 15 minutes and try again.');
  }
  const form = await readForm(request);
  const email = str(form, 'email', 254).toLowerCase();
  const password = String(form.get('password') ?? '');
  const user = email ? await findUserByEmail(env, email) : null;
  if (!user || !user.is_active || !(await checkPassword(user.password_hash, password))) {
    return flash('/account', 'error', 'Email or password is incorrect.');
  }
  if (!user.email_verified_at) {
    return flash('/account', 'error', 'Please confirm your email first. Use the link we sent you, or sign up again to get a new one.');
  }
  const session = await createSession(env, user.id);
  await run(env, `UPDATE site_users SET last_login_at = datetime('now') WHERE id = ?`, [user.id]);
  const next = str(form, 'next', 300);
  const target = next.startsWith('/') && !next.startsWith('//') ? next : '/account';
  const res = flash(target, 'notice', 'Signed in.');
  res.headers.append('set-cookie', userCookie(session.token, session.maxAge));
  return res;
};
