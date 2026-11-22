import type { APIRoute } from 'astro';
import { adminAction } from '../../../../../lib/admin-action';
import { first, run, audit } from '../../../../../lib/db';
import { syncEnrollment } from '../../../../../lib/sync';

export const prerender = false;
const DECISIONS = ['verify', 'reject', 'clarify'] as const;

/**
 * The only code path that can mark a manual payment as paid. It requires an explicit confirmation
 * that the transaction ID was checked against the bKash/Nagad statement, and it writes an audit event.
 */
export const POST: APIRoute = adminAction(async ({ form, admin, env, ip, params, ctx }) => {
  const id = Number(params.id);
  const back = `/admin/enrollments/${(await first<{ enrollment_id: number }>(env, 'SELECT enrollment_id FROM payments WHERE id = ?', [id]))?.enrollment_id ?? ''}`;
  const p = await first<{ id: number; status: string; enrollment_id: number; transaction_id: string; method: string; enrollment_ref: string }>(env,
    `SELECT p.id, p.status, p.enrollment_id, p.transaction_id, p.method, e.enrollment_ref FROM payments p JOIN enrollments e ON e.id = p.enrollment_id WHERE p.id = ?`, [id]);
  if (!p) return { back: '/admin/payments', error: 'Payment not found.' };
  const decision = String(form.get('decision') ?? '') as (typeof DECISIONS)[number];
  if (!DECISIONS.includes(decision)) return { back: back || '/admin/payments', error: 'Choose a valid decision.' };
  const note = String(form.get('note') ?? '').slice(0, 1000).trim();
  if (p.status === 'paid' || p.status === 'refunded') return { back, error: 'This payment is already finalized.' };

  if (decision === 'verify') {
    if (form.get('confirm_statement') !== 'on') {
      return { back, error: 'Tick the confirmation: you checked this transaction ID against the bKash/Nagad statement.' };
    }
    if (!note) return { back, error: 'Add a note describing how you checked the transaction.' };
    await run(env, `UPDATE payments SET status = 'paid', verified_by = ?, verified_at = datetime('now'), admin_notes = ?, updated_at = datetime('now') WHERE id = ?`,
      [admin.adminId, note, id]);
    await run(env, `UPDATE enrollments SET payment_status = 'paid', updated_at = datetime('now') WHERE id = ?`, [p.enrollment_id]);
    await run(env, `INSERT INTO payment_events (payment_id, from_status, to_status, actor, note) VALUES (?,?, 'paid', ?, ?)`, [id, p.status, admin.email, note]);
    await audit(env, admin.email, 'payment.verify', 'payment', p.enrollment_ref, `${p.method} ${p.transaction_id}`, ip);
    // Push the new payment status to the Google Sheet in the background; the database is already correct.
    ctx.locals.runtime.ctx.waitUntil(syncEnrollment(env, p.enrollment_id, ip).then(() => undefined));
    return { back, notice: 'Payment verified and marked paid.' };
  }
  if (decision === 'reject') {
    if (!note) return { back, error: 'Give a reason for rejecting this payment.' };
    await run(env, `UPDATE payments SET status = 'failed', admin_notes = ?, updated_at = datetime('now') WHERE id = ?`, [note, id]);
    await run(env, `UPDATE enrollments SET payment_status = 'pending', updated_at = datetime('now') WHERE id = ?`, [p.enrollment_id]);
    await run(env, `INSERT INTO payment_events (payment_id, from_status, to_status, actor, note) VALUES (?,?, 'failed', ?, ?)`, [id, p.status, admin.email, note]);
    await audit(env, admin.email, 'payment.reject', 'payment', p.enrollment_ref, `${p.method} ${p.transaction_id}`, ip);
    return { back, notice: 'Payment rejected. The participant can submit a corrected claim.' };
  }
  // clarify: keep the claim open and record the question.
  if (!note) return { back, error: 'Write the clarification you need from the participant.' };
  await run(env, `UPDATE payments SET admin_notes = ?, updated_at = datetime('now') WHERE id = ?`, [note, id]);
  await run(env, `INSERT INTO payment_events (payment_id, from_status, to_status, actor, note) VALUES (?,?, ?, ?, ?)`, [id, p.status, p.status, admin.email, 'Clarification requested: ' + note]);
  await audit(env, admin.email, 'payment.clarify', 'payment', p.enrollment_ref, note.slice(0, 200), ip);
  return { back, notice: 'Clarification recorded.' };
}, '/admin/payments');
