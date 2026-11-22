import type { APIRoute } from 'astro';
import { rateLimit, first } from '../../../lib/db';
import { flash, readForm, ipOf } from '../../../lib/http';
import { postAppsScript } from '../../../lib/sync';
import { verifyTurnstile } from '../../../lib/turnstile';
import { findUserByEmail, createUser, issueVerification, MIN_PASSWORD } from '../../../lib/accounts';
import { str } from '../../../lib/validate';

export const prerender = false;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const POST: APIRoute = async ({ request, locals, url }) => {
  const env = locals.runtime.env;
  const ip = ipOf(request);
  if (!(await rateLimit(env, `signup:${ip}`, 6, 3600))) {
    return flash('/account', 'error', 'Too many sign-up attempts from this network. Please try again later.');
  }
  const form = await readForm(request);
  if (str(form, 'website')) return flash('/account', 'notice', 'Check your email for a confirmation link.');
  if (!(await verifyTurnstile(env, form.get('cf-turnstile-response') as string | null, ip))) {
    return flash('/account', 'error', 'The security check failed. Please try again.');
  }

  const name = str(form, 'name', 120);
  const email = str(form, 'email', 254).toLowerCase();
  const password = String(form.get('password') ?? '');
  if (name.length < 2) return flash('/account', 'error', 'Enter your full name.');
  if (!EMAIL_RE.test(email)) return flash('/account', 'error', 'Enter a valid email address.');
  if (password.length < MIN_PASSWORD || password.length > 200) {
    return flash('/account', 'error', `Use a password of at least ${MIN_PASSWORD} characters.`);
  }

  // Same reply whether or not the email already exists, so the form cannot be used to check who has an account.
  const generic = 'If this email is new, we have sent a confirmation link. If you already have a confirmed account, sign in instead.';
  const existing = await findUserByEmail(env, email);
  if (existing && existing.email_verified_at) return flash('/account', 'notice', generic);

  let userId: number;
  if (existing) {
    userId = existing.id;
  } else {
    userId = await createUser(env, name, email, password);
  }

  const token = await issueVerification(env, userId);
  const link = `${url.origin}/api/account/verify?token=${token}`;
  const sent = await postAppsScript(env, { action: 'verify_email', email, name: existing?.name ?? name, link });
  if (!sent.ok) {
    return flash('/account', 'error', 'We saved your account but could not send the confirmation email yet. Please try again later or contact us.');
  }
  return flash('/account', 'notice', generic);
};
