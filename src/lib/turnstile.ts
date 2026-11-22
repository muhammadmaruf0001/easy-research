import type { Env } from '../env';

/**
 * Cloudflare Turnstile verification. When no secret key is configured the check is skipped and
 * the honeypot + rate limit remain active; this is documented in docs/SECURITY.md.
 */
export async function verifyTurnstile(env: Env, token: string | null, ip: string): Promise<boolean> {
  if (!env.TURNSTILE_SECRET_KEY) return true;
  if (!token) return false;
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token, remoteip: ip }),
  });
  const body = (await res.json().catch(() => ({ success: false }))) as { success: boolean };
  return body.success === true;
}
