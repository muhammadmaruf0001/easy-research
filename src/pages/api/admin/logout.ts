import type { APIRoute } from 'astro';
import { logout, cookieValue, clearCookie, SESSION_COOKIE, csrfOk } from '../../../lib/auth';
import { audit } from '../../../lib/db';
export const prerender = false;
export const POST: APIRoute = async ({ request, locals }) => {
  const env = locals.runtime.env;
  const form = await request.formData();
  if (locals.admin && csrfOk(locals.admin, String(form.get('csrf') ?? ''))) {
    await audit(env, locals.admin.email, 'admin.logout', 'admin_user', locals.admin.adminId, '', locals.clientIp);
    await logout(env, cookieValue(request, SESSION_COOKIE));
  }
  return new Response(null, { status: 303, headers: { location: '/admin/login', 'set-cookie': clearCookie() } });
};
