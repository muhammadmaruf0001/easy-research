import type { APIRoute } from 'astro';
import { consumeVerification } from '../../../lib/accounts';
import { flash } from '../../../lib/http';

export const prerender = false;

export const GET: APIRoute = async ({ url, locals }) => {
  const token = url.searchParams.get('token') ?? '';
  if (!/^[a-f0-9]{64}$/.test(token)) return flash('/account', 'error', 'This confirmation link is not valid.');
  const ok = await consumeVerification(locals.runtime.env, token);
  return ok
    ? flash('/account', 'notice', 'Your email is confirmed. You can now sign in and rate courses.')
    : flash('/account', 'error', 'This confirmation link has expired or was already used. Sign up again to get a new one.');
};
