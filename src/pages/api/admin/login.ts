import type { APIRoute } from 'astro';
import { login, sessionCookie } from '../../../lib/auth';
import { rateLimit, audit } from '../../../lib/db';
import { ipOf } from '../../../lib/http';
import { safeRedirect } from '../../../lib/html';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals, redirect }) => {
  const env = locals.runtime.env;
  const ip = ipOf(request);
  const form = await request.formData();
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const password = String(form.get('password') ?? '');
  const next = safeRedirect(String(form.get('next') ?? ''), '/admin');

  if (!(await rateLimit(env, `adminlogin:${ip}`, 20, 900))) {
    return redirect('/admin/login?error=' + encodeURIComponent('Too many sign-in attempts. Wait 15 minutes and try again.'), 303);
  }
  if (!email || !password || password.length > 1024) {
    return redirect('/admin/login?error=' + encodeURIComponent('Enter your email and password.'), 303);
  }
  const result = await login(env, email, password, ip);
  if ('error' in result) {
    await audit(env, email.slice(0, 120), 'admin.login_failed', 'admin_user', null, '', ip);
    return redirect('/admin/login?error=' + encodeURIComponent(result.error), 303);
  }
  if (result.pending) {
    await audit(env, email, 'admin.password_ok', 'admin_user', null, 'awaiting authenticator code', ip);
    return new Response(null, {
      status: 303,
      headers: { location: '/admin/mfa?next=' + encodeURIComponent(next), 'set-cookie': sessionCookie(result.token, 300) },
    });
  }
  await audit(env, email, 'admin.login', 'admin_user', null, '', ip);
  return new Response(null, {
    status: 303,
    headers: { location: next, 'set-cookie': sessionCookie(result.token) },
  });
};
