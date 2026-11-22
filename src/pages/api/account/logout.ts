import type { APIRoute } from 'astro';
import { destroySession, userCookieValue, userCookie } from '../../../lib/accounts';
import { flash } from '../../../lib/http';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  await destroySession(locals.runtime.env, userCookieValue(request));
  const res = flash('/account', 'notice', 'You have signed out.');
  res.headers.append('set-cookie', userCookie('', 0));
  return res;
};
