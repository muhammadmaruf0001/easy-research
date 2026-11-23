import { defineMiddleware } from 'astro:middleware';
import { SESSION_COOKIE, cookieValue, loadSession, clientIp, can, type Area } from './lib/auth';

const CSP = [
  "default-src 'self'",
  "script-src 'self' https://challenges.cloudflare.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: https:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-src https://challenges.cloudflare.com",
  "form-action 'self'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "object-src 'none'",
].join('; ');

/** Admin route -> permission area. Anything under /admin needs at least a valid session. */
function areaFor(pathname: string): Area | null {
  if (pathname.startsWith('/admin/enrollments') || pathname.startsWith('/api/admin/enrollments')) return 'enrollments';
  if (pathname.startsWith('/admin/payments') || pathname.startsWith('/api/admin/payments')) return 'payments';
  if (pathname.startsWith('/admin/programs') || pathname.startsWith('/admin/team') || pathname.startsWith('/api/admin/programs') || pathname.startsWith('/api/admin/team')) return 'content';
  if (pathname.startsWith('/admin/text') || pathname.startsWith('/api/admin/text')) return 'content';
  if (pathname.startsWith('/admin/settings') || pathname.startsWith('/api/admin/settings')) return 'settings';
  if (pathname.startsWith('/admin/logs') || pathname.startsWith('/admin/monitor') || pathname.startsWith('/api/admin/sync-all')) return 'logs';
  if (pathname.startsWith('/admin/inquiries') || pathname.startsWith('/api/admin/inquiries')) return 'inquiries';
  if (pathname.startsWith('/admin/reviews') || pathname.startsWith('/api/admin/reviews')) return 'content';
  if (pathname.startsWith('/admin/videos') || pathname.startsWith('/api/admin/videos')) return 'content';
  if (pathname.startsWith('/admin/certificates') || pathname.startsWith('/api/admin/certificates')) return 'certificates';
  return null;
}

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, locals, url, redirect } = context;
  const env = locals.runtime.env;
  locals.clientIp = clientIp(request);

  const isAdmin = url.pathname.startsWith('/admin') || url.pathname.startsWith('/api/admin');
  const isLogin = url.pathname === '/admin/login' || url.pathname === '/api/admin/login';
  // The code-entry step and the enrolment/logout routes are reachable before full sign-in rules apply.
  const isMfaStep = url.pathname === '/admin/mfa' || url.pathname === '/api/admin/mfa/verify';
  const isSecuritySetup = ['/admin/security', '/api/admin/mfa/enable', '/api/admin/mfa/disable', '/api/admin/logout'].includes(url.pathname);

  if (isAdmin && !isLogin && !isMfaStep) {
    const session = await loadSession(env, cookieValue(request, SESSION_COOKIE));
    if (!session) {
      if (url.pathname.startsWith('/api/')) {
        return new Response(JSON.stringify({ ok: false, error: 'Sign in required.' }), { status: 401, headers: { 'content-type': 'application/json' } });
      }
      return redirect('/admin/login?next=' + encodeURIComponent(url.pathname));
    }
    if (!session.mfaEnabled && !isSecuritySetup) {
      if (url.pathname.startsWith('/api/')) {
        return new Response(JSON.stringify({ ok: false, error: 'Set up two-step verification first.' }), { status: 403, headers: { 'content-type': 'application/json' } });
      }
      return redirect('/admin/security');
    }
    const area = areaFor(url.pathname);
    if (area && !can(session.role, area)) {
      if (url.pathname.startsWith('/api/')) {
        return new Response(JSON.stringify({ ok: false, error: 'Your role does not allow this action.' }), { status: 403, headers: { 'content-type': 'application/json' } });
      }
      return new Response('Your role does not have access to this area.', { status: 403 });
    }
    locals.admin = session;
  }

  const response = await next();
  const headers = response.headers;
  headers.set('Content-Security-Policy', CSP);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()');
  headers.set('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  if (isAdmin) {
    headers.set('Cache-Control', 'no-store, private');
    headers.set('X-Robots-Tag', 'noindex, nofollow');
  }
  return response;
});
