import type { Env } from '../env';
import { first, run, all, safeAll, safeFirst } from './db';
import { hashPassword, verifyPassword, randomToken, sha256Hex } from './crypto';

export const USER_COOKIE = 'er_user';
export const MIN_PASSWORD = 10;
const SESSION_DAYS = 30;
const VERIFY_HOURS = 24;

export interface SiteUser {
  id: number;
  name: string;
  email: string;
  verified: boolean;
}

export function userCookie(token: string, maxAge: number): string {
  return `${USER_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

export function userCookieValue(request: Request): string | null {
  const raw = request.headers.get('cookie') ?? '';
  for (const part of raw.split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === USER_COOKIE) return v.join('=') || null;
  }
  return null;
}

/** Returns the signed-in visitor for a session token, or null when absent, expired or deactivated. */
export async function loadUser(env: Env, token: string | null): Promise<SiteUser | null> {
  if (!token) return null;
  const row = await safeFirst<any>(env,
    `SELECT u.id, u.name, u.email, u.email_verified_at FROM site_user_sessions s
       JOIN site_users u ON u.id = s.user_id
      WHERE s.token_hash = ? AND s.expires_at > datetime('now') AND u.is_active = 1`,
    [await sha256Hex(token)]);
  if (!row) return null;
  return { id: row.id, name: row.name, email: row.email, verified: !!row.email_verified_at };
}

export async function createSession(env: Env, userId: number): Promise<{ token: string; maxAge: number }> {
  const token = randomToken(32);
  await run(env, `INSERT INTO site_user_sessions (token_hash, user_id, expires_at) VALUES (?, ?, datetime('now', ?))`,
    [await sha256Hex(token), userId, `+${SESSION_DAYS} days`]);
  return { token, maxAge: SESSION_DAYS * 86400 };
}

export async function destroySession(env: Env, token: string | null) {
  if (token) await run(env, 'DELETE FROM site_user_sessions WHERE token_hash = ?', [await sha256Hex(token)]);
}

/** Creates (or re-issues for an unverified account) a verification token. Returns the raw token. */
export async function issueVerification(env: Env, userId: number): Promise<string> {
  const token = randomToken(32);
  await run(env, 'DELETE FROM email_verifications WHERE user_id = ?', [userId]);
  await run(env, `INSERT INTO email_verifications (token_hash, user_id, expires_at) VALUES (?, ?, datetime('now', ?))`,
    [await sha256Hex(token), userId, `+${VERIFY_HOURS} hours`]);
  return token;
}

/** Consumes a verification token. Returns true when the account is now verified. */
export async function consumeVerification(env: Env, token: string): Promise<boolean> {
  const hash = await sha256Hex(token);
  const row = await first<{ user_id: number }>(env,
    `SELECT user_id FROM email_verifications WHERE token_hash = ? AND expires_at > datetime('now')`, [hash]);
  if (!row) return false;
  await run(env, `UPDATE site_users SET email_verified_at = COALESCE(email_verified_at, datetime('now')) WHERE id = ?`, [row.user_id]);
  await run(env, 'DELETE FROM email_verifications WHERE user_id = ?', [row.user_id]);
  return true;
}

export async function findUserByEmail(env: Env, email: string) {
  return first<{ id: number; name: string; password_hash: string; email_verified_at: string | null; is_active: number }>(env,
    'SELECT id, name, password_hash, email_verified_at, is_active FROM site_users WHERE email = ? COLLATE NOCASE', [email]);
}

export async function checkPassword(hash: string, password: string) {
  return verifyPassword(password, hash);
}

export async function createUser(env: Env, name: string, email: string, password: string): Promise<number> {
  const res = await run(env, 'INSERT INTO site_users (name, email, password_hash) VALUES (?, ?, ?)',
    [name, email, await hashPassword(password)]);
  return Number(res.meta.last_row_id);
}

export async function listAccounts(env: Env) {
  return safeAll<any>(env, `SELECT id, name, email, email_verified_at, is_active, created_at, last_login_at FROM site_users ORDER BY id DESC LIMIT 500`);
}
