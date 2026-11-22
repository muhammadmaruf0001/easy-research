import type { APIContext } from 'astro';
import type { AdminSession } from '../env';
import { csrfOk } from './auth';
import { flash } from './http';

type Handler = (args: {
  form: FormData;
  admin: AdminSession;
  env: APIContext['locals']['runtime']['env'];
  ip: string;
  params: Record<string, string | undefined>;
  ctx: APIContext;
}) => Promise<{ back: string; notice?: string; error?: string }>;

/**
 * Wraps every state-changing admin POST: checks the CSRF token against the server-side
 * session, runs the handler, and redirects back with a flash message. Errors never leak stack traces.
 */
export function adminAction(handler: Handler, fallbackBack: string) {
  return async (ctx: APIContext) => {
    const { request, locals, params } = ctx;
    const admin = locals.admin;
    if (!admin) return flash('/admin/login', 'error', 'Please sign in again.');
    const form = await request.formData();
    if (!csrfOk(admin, String(form.get('csrf') ?? ''))) {
      return flash(fallbackBack, 'error', 'Your form expired. Please try again.');
    }
    try {
      const out = await handler({ form, admin, env: locals.runtime.env, ip: locals.clientIp, params, ctx });
      return out.error ? flash(out.back, 'error', out.error) : flash(out.back, 'notice', out.notice ?? 'Saved.');
    } catch (err) {
      console.error('admin action failed', err);
      return flash(fallbackBack, 'error', 'Something went wrong. Nothing unexpected was changed. Please try again.');
    }
  };
}
