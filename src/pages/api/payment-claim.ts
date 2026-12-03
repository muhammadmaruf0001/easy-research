import type { APIRoute } from 'astro';
import { validatePaymentClaim } from '../../lib/validate';
import { first, run, audit, rateLimit, getSetting } from '../../lib/db';
import { json, readForm, ipOf } from '../../lib/http';

export const prerender = false;

/**
 * A participant claims a manual bKash/Nagad payment. The claim is ALWAYS stored as
 * "awaiting_verification". Nothing here marks a payment as paid; only an authorized admin can.
 */
export const POST: APIRoute = async ({ request, locals }) => {
  const env = locals.runtime.env;
  const ip = ipOf(request);
  if (!(await rateLimit(env, `payclaim:${ip}`, 10, 3600))) {
    return json(429, { ok: false, error: 'Too many attempts. Please wait an hour and try again.' });
  }
  const form = await readForm(request);
  const v = validatePaymentClaim(form);
  if (!v.ok) return json(422, { ok: false, error: 'Please correct the highlighted fields.', errors: v.errors });
  const d = v.data;

  // The enrollment ID alone is not enough: the email on the application must match too.
  const email = String(form.get('email') ?? '').trim().toLowerCase();
  const enrollment = await first<{ id: number; program_price_bdt: number; payment_status: string; enrollment_status: string }>(env,
    'SELECT id, program_price_bdt, payment_status, enrollment_status FROM enrollments WHERE enrollment_ref = ? AND email = ?', [d.enrollmentRef, email]);
  if (!enrollment) return json(404, { ok: false, error: 'We could not match that enrollment ID and email address.' });
  if (enrollment.enrollment_status === 'withdrawn' || enrollment.enrollment_status === 'rejected') {
    return json(409, { ok: false, error: 'This enrollment is no longer active. Please contact us.' });
  }
  if (enrollment.payment_status === 'paid') return json(409, { ok: false, error: 'This enrollment is already marked as paid.' });
  // Only one open claim at a time: a second claim while one is Pending would create a duplicate record.
  const open = await first<{ id: number }>(env, "SELECT id FROM payments WHERE enrollment_id = ? AND status = 'awaiting_verification'", [enrollment.id]);
  if (open) return json(409, { ok: false, error: 'A payment for this enrollment is already Pending. Please wait for our decision before submitting another.' });

  const numberKey = d.method === 'bkash' ? 'bkash_number' : 'nagad_number';
  if (!(await getSetting(env, numberKey))) {
    return json(409, { ok: false, error: `${d.method === 'bkash' ? 'bKash' : 'Nagad'} payments are not configured yet. Please contact us.` });
  }

  try {
    await run(env, `INSERT INTO payments (enrollment_id, method, amount_bdt, transaction_id, payer_phone_e164, status, receipt_note)
                    VALUES (?,?,?,?,?,'awaiting_verification',?)`,
      [enrollment.id, d.method, enrollment.program_price_bdt, d.transactionId, d.payerPhoneE164, d.receiptNote]);
  } catch (err) {
    if (String(err).includes('UNIQUE')) {
      return json(409, { ok: false, error: 'This transaction ID has already been submitted. If you believe this is a mistake, contact us.' });
    }
    throw err;
  }
  await run(env, `UPDATE enrollments SET payment_status = 'awaiting_verification', updated_at = datetime('now') WHERE id = ?`, [enrollment.id]);
  await audit(env, 'applicant', 'payment.claim', 'enrollment', d.enrollmentRef, `method=${d.method}`, ip);
  return json(201, { ok: true, message: 'Payment claim received. Status: Pending. Our team will confirm it after checking the transaction.' });
};
