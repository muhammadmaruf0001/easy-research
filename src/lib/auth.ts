import type { Env, AdminSession } from '../env';
import { first, run } from './db';
import { randomToken, sha256Hex, verifyPassword, safeEqual } from './crypto';
const PENDING_MINUTES = 5;

export const SESSION_COOKIE = 'er_admin';
const SESSION_HOURS = 8;
const MAX_FAILED = 5;
const LOCK_MINUTES = 15;

export const ROLE_LABELS: Record<AdminSession['role'], string> = {
  super_admin: 'Super Admin',
  content_manager: 'Content Manager',
  enrollment_manager: 'Enrollment Manager',
  finance_manager: 'Finance Manager',
};

/** Which roles may use which admin areas. Super Admin can do everything. */
export const PERMISSIONS = {
  enrollments: ['super_admin', 'enrollment_manager'],
  payments: ['super_admin', 'finance_manager'],
  content: ['super_admin', 'content_manager'],
  settings: ['super_admin'],
  logs: ['super_admin'],
  inquiries: ['super_admin', 'enrollment_manager', 'content_manager'],
  certificates: ['super_admin', 'content_manager'],
} as const;
export type Area = keyof typeof PERMISSIONS;
export const can = (role: AdminSession['role'], area: Area) => (PERMISSIONS[area] as readonly string[]).includes(role);

/** Returns the client IP as reported by Cloudflare (not spoofable by the client). */
export function clientIp(request: Request): string {
  return request.headers.get('cf-connecting-ip') ?? 'unknown';
}

export async function login(env: Env, email: string, password: string, ip: string): Promise<{ token: string; pending: boolean } | { error: string }> {
  const user = await first<{ id: number; password_hash: string; is_active: number; failed_logins: number; locked_until: string | null; mfa_enabled: number }>(
    env, 'SELECT id, password_hash, is_active, failed_logins, locked_until, mfa_enabled FROM admin_users WHERE email = ? COLLATE NOCASE', [email]);
  // Same message for unknown user / wrong password / inactive to avoid account enumeration.
  const generic = { error: 'Email or password is incorrect.' };
  if (!user || !user.is_active) {
    // Burn comparable time so timing does not reveal whether the account exists.
    await verifyPassword(password, 'pbkdf2$100000$AAAAAAAAAAAAAAAAAAAAAA==$AAAA');
    return generic;
  }
  if (user.locked_until && Date.parse(user.locked_until + 'Z') > Date.now()) {
    return { error: 'This account is temporarily locked after repeated failed sign-ins. Try again later.' };
  }
  const ok = await verifyPassword(password, user.password_hash);
  if (!ok) {
    const fails = user.failed_logins + 1;
    const lock = fails >= MAX_FAILED ? `datetime('now','+${LOCK_MINUTES} minutes')` : 'NULL';
    await run(env, `UPDATE admin_users SET failed_logins = ?, locked_until = ${lock} WHERE id = ?`, [fails >= MAX_FAILED ? 0 : fails, user.id]);
    return generic;
  }
  await run(env, 'UPDATE admin_users SET failed_logins = 0, locked_until = NULL WHERE id = ?', [user.id]);

  // With MFA on, the session stays pending (no access) until a valid authenticator code is given.
  const pending = user.mfa_enabled === 1;
  const token = randomToken(32);
  const csrf = randomToken(24);
  await run(env, `INSERT INTO admin_sessions (id, admin_id, csrf_token, expires_at, ip, mfa_pending)
                  VALUES (?, ?, ?, datetime('now', ?), ?, ?)`,
    [await sha256Hex(token), user.id, csrf, pending ? `+${PENDING_MINUTES} minutes` : `+${SESSION_HOURS} hours`, ip, pending ? 1 : 0]);
  return { token, pending };
}

export async function loadSession(env: Env, token: string | undefined): Promise<AdminSession | null> {
  if (!token || token.length !== 64) return null;
  const row = await first<{ admin_id: number; csrf_token: string; email: string; display_name: string; role: AdminSession['role']; is_active: number; mfa_enabled: number }>(
    env,
    `SELECT s.admin_id, s.csrf_token, u.email, u.display_name, u.role, u.is_active, u.mfa_enabled
       FROM admin_sessions s JOIN admin_users u ON u.id = s.admin_id
      WHERE s.id = ? AND s.mfa_pending = 0 AND s.expires_at > datetime('now')`,
    [await sha256Hex(token)]);
  if (!row || !row.is_active) return null;
  return { adminId: row.admin_id, email: row.email, displayName: row.display_name, role: row.role, csrfToken: row.csrf_token, mfaEnabled: row.mfa_enabled === 1 };
}

/** A session that has passed the password step but not yet the authenticator code. Grants no access. */
export async function loadPendingSession(env: Env, token: string | undefined) {
  if (!token || token.length !== 64) return null;
  const row = await first<{ id: string; admin_id: number; csrf_token: string; email: string; is_active: number; mfa_enabled: number }>(
    env,
    `SELECT s.id, s.admin_id, s.csrf_token, u.email, u.is_active, u.mfa_enabled
       FROM admin_sessions s JOIN admin_users u ON u.id = s.admin_id
      WHERE s.id = ? AND s.mfa_pending = 1 AND s.expires_at > datetime('now')`,
    [await sha256Hex(token)]);
  if (!row || !row.is_active || !row.mfa_enabled) return null;
  return { sessionId: row.id, adminId: row.admin_id, email: row.email, csrfToken: row.csrf_token };
}

export async function logout(env: Env, token: string | undefined) {
  if (!token) return;
  await run(env, 'DELETE FROM admin_sessions WHERE id = ?', [await sha256Hex(token)]);
}

export function sessionCookie(token: string, maxAgeSeconds = SESSION_HOURS * 3600) {
  return `${SESSION_COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAgeSeconds}`;
}

export function clearCookie() {
  return `${SESSION_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0`;
}

/** Validates the CSRF token from a form field or header against the server-side session. */
export function csrfOk(session: AdminSession, submitted: string | null | undefined): boolean {
  return !!submitted && safeEqual(submitted, session.csrfToken);
}

export function cookieValue(request: Request, name: string): string | undefined {
  const raw = request.headers.get('cookie') ?? '';
  for (const part of raw.split(';')) {
    const [k, ...rest] = part.trim().split('=');
    if (k === name) return rest.join('=');
  }
  return undefined;
}

/** Same-origin check for state-changing requests (defence in depth on top of SameSite=Strict). */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // some browsers omit Origin on same-site form posts; CSRF token still required
  return origin === new URL(request.url).origin;
}

