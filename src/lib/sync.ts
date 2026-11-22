import type { Env } from '../env';
import { first, run } from './db';

export interface EnrollmentSyncPayload {
  action: 'enrollment';
  enrollmentRef: string;
  submittedAt: string;
  programName: string;
  programPriceBdt: number;
  fullName: string;
  email: string;
  phoneE164: string;
  country: string;
  city: string;
  education: string;
  university: string;
  discoverySource: string;
  expectations: string;
  currentProblems: string;
  researchExperience: string;
  additionalInfo: string;
  linkedin: string | null;
  github: string | null;
  portfolio: string | null;
  marketingConsent: boolean;
  paymentStatus: string;
  enrollmentStatus: string;
  adminNotifyEmail: string;
}

/**
 * Pushes one enrollment to the Google Apps Script web app. The database row is the source of truth:
 * a failure only marks sync_status = 'failed' so an administrator can retry. Nothing is lost.
 */
export async function syncEnrollment(env: Env, enrollmentId: number, _ip?: string): Promise<{ ok: boolean; message: string }> {
  const row = await first<Record<string, any>>(env,
    `SELECT e.*, p.name AS program_name FROM enrollments e JOIN programs p ON p.id = e.program_id WHERE e.id = ?`, [enrollmentId]);
  if (!row) return { ok: false, message: 'Enrollment not found.' };

  if (!env.APPS_SCRIPT_URL || !env.SYNC_SECRET) {
    await markSync(env, enrollmentId, false, 'Google Apps Script is not configured yet (APPS_SCRIPT_URL / SYNC_SECRET missing).');
    return { ok: false, message: 'Google sync is not configured yet. The enrollment is safely stored and will sync after setup.' };
  }

  const payload: EnrollmentSyncPayload = {
    action: 'enrollment',
    enrollmentRef: row.enrollment_ref,
    submittedAt: row.created_at,
    programName: row.program_name,
    programPriceBdt: row.program_price_bdt,
    fullName: row.full_name,
    email: row.email,
    phoneE164: row.phone_e164,
    country: row.country,
    city: row.city,
    education: row.education,
    university: row.university,
    discoverySource: row.discovery_source,
    expectations: row.expectations,
    currentProblems: row.current_problems,
    researchExperience: row.research_experience,
    additionalInfo: row.additional_info,
    linkedin: row.linkedin_url,
    github: row.github_url,
    portfolio: row.portfolio_url,
    marketingConsent: !!row.marketing_consent,
    paymentStatus: row.payment_status,
    enrollmentStatus: row.enrollment_status,
    adminNotifyEmail: await adminNotifyEmail(env),
  };

  try {
    const res = await fetch(env.APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'content-type': 'text/plain;charset=utf-8' },
      // Apps Script's doPost cannot read custom request headers, so the shared secret travels in the body.
      body: JSON.stringify({ ...payload, secret: env.SYNC_SECRET }),
      redirect: 'follow',
    });
    const text = await res.text();
    let body: { ok?: boolean; mail?: string; error?: string } = {};
    try { body = JSON.parse(text); } catch { body = { ok: false, error: `Unexpected response (HTTP ${res.status})` }; }
    if (!res.ok || !body.ok) {
      const msg = body.error || `HTTP ${res.status}`;
      await markSync(env, enrollmentId, false, msg);
      return { ok: false, message: `Sync failed: ${msg}` };
    }
    if (body.mail === 'queued') {
      // Sheets are up to date, but the notification email is still owed. Mark for retry so it is never lost.
      await markSync(env, enrollmentId, false, 'Sheet updated. Notification email queued: daily Gmail quota reached. Will retry.');
    } else {
      await markSync(env, enrollmentId, true, body.mail ? `mail: ${body.mail}` : 'ok');
    }
    await run(env, `INSERT INTO integration_logs (integration, entity_ref, outcome, message) VALUES ('apps_script_sync', ?, 'success', ?)`,
      [row.enrollment_ref, body.mail ? `mail: ${body.mail}` : 'ok']);
    if (body.mail === 'queued') {
      await run(env, `INSERT INTO integration_logs (integration, entity_ref, outcome, message) VALUES ('apps_script_mail', ?, 'queued', 'Daily Gmail quota reached; notification retained for retry')`, [row.enrollment_ref]);
    }
    return { ok: true, message: 'Synced to Google Sheets.' };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error';
    await markSync(env, enrollmentId, false, msg);
    return { ok: false, message: `Sync failed: ${msg}` };
  }
}

async function markSync(env: Env, id: number, ok: boolean, message: string) {
  await run(env, `UPDATE enrollments SET sync_status = ?, sync_attempts = sync_attempts + 1,
                    sync_last_error = ?, updated_at = datetime('now') WHERE id = ?`,
    [ok ? 'synced' : 'failed', ok ? null : message.slice(0, 500), id]);
  if (!ok) {
    await run(env, `INSERT INTO integration_logs (integration, entity_ref, outcome, message)
                    SELECT 'apps_script_sync', enrollment_ref, 'failure', ? FROM enrollments WHERE id = ?`, [message.slice(0, 500), id]);
  }
}

async function adminNotifyEmail(env: Env): Promise<string> {
  const r = await first<{ value: string }>(env, `SELECT value FROM site_settings WHERE key = 'admin_notify_email'`);
  return r?.value ?? '';
}


/**
 * Generic POST to the Apps Script web app. Used for enrollments and contact inquiries.
 * Returns a result object; never throws, so callers can record the outcome.
 */
export async function postAppsScript(env: Env, payload: Record<string, unknown>): Promise<{ ok: boolean; mail?: string; error?: string }> {
  if (!env.APPS_SCRIPT_URL || !env.SYNC_SECRET) return { ok: false, error: 'Google Apps Script is not configured yet.' };
  try {
    const res = await fetch(env.APPS_SCRIPT_URL, {
      method: 'POST',
      headers: { 'content-type': 'text/plain;charset=utf-8' },
      // Apps Script's doPost cannot read custom request headers, so the shared secret travels in the body.
      body: JSON.stringify({ ...payload, secret: env.SYNC_SECRET }),
      redirect: 'follow',
    });
    const text = await res.text();
    try {
      const body = JSON.parse(text);
      return body.ok ? { ok: true, mail: body.mail } : { ok: false, error: body.error || `HTTP ${res.status}` };
    } catch {
      return { ok: false, error: `Unexpected response (HTTP ${res.status})` };
    }
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Network error' };
  }
}
