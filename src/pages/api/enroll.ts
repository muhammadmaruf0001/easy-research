import type { APIRoute } from 'astro';
import { validateEnrollment } from '../../lib/validate';
import { first, run, audit, rateLimit } from '../../lib/db';
import { randomId } from '../../lib/crypto';
import { json, readForm, ipOf } from '../../lib/http';
import { syncEnrollment } from '../../lib/sync';
import { verifyTurnstile } from '../../lib/turnstile';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  const env = locals.runtime.env;
  const ip = ipOf(request);
  if (!(await rateLimit(env, `enroll:${ip}`, 10, 3600))) {
    return json(429, { ok: false, error: 'Too many submissions from this network. Please wait an hour and try again.' });
  }

  const form = await readForm(request);
  // Honeypot: bots fill hidden fields. Pretend success so they learn nothing, store nothing.
  if ((form.get('website') as string | null)?.length) return json(200, { ok: true, redirect: '/enroll/success' });

  if (!(await verifyTurnstile(env, form.get('cf-turnstile-response') as string | null, ip))) {
    return json(403, { ok: false, error: 'The security check failed. Please refresh the page and try again.' });
  }

  const v = validateEnrollment(form);
  if (!v.ok) return json(422, { ok: false, error: 'Please correct the highlighted fields.', errors: v.errors });
  const d = v.data;

  const program = await first<{ id: number; name: string; price_bdt: number; accepting_enrollments: number }>(env,
    'SELECT id, name, price_bdt, accepting_enrollments FROM programs WHERE slug = ? AND is_published = 1', [d.programSlug]);
  if (!program || !program.accepting_enrollments) {
    return json(422, { ok: false, error: 'This program is not accepting enrollments right now.', errors: { program: 'Choose an open program.' } });
  }

  // Duplicate protection 1: the same form render submitted twice returns the first result.
  const same = await first<{ enrollment_ref: string }>(env, 'SELECT enrollment_ref FROM enrollments WHERE idempotency_key = ?', [d.idempotencyKey]);
  if (same) return json(200, { ok: true, redirect: `/enroll/success?ref=${same.enrollment_ref}` });

  // Duplicate protection 2: an open application from the same email for the same program in the last 30 days.
  const open = await first<{ enrollment_ref: string }>(env,
    `SELECT enrollment_ref FROM enrollments WHERE email = ? AND program_id = ? AND enrollment_status != 'withdrawn'
       AND created_at > datetime('now', '-30 days') ORDER BY id DESC LIMIT 1`, [d.email, program.id]);
  if (open) return json(200, { ok: true, redirect: `/enroll/success?ref=${open.enrollment_ref}&existing=1` });

  // Unique enrollment reference, retried on the (very unlikely) collision.
  let ref = '';
  let inserted = false;
  for (let attempt = 0; attempt < 3 && !inserted; attempt++) {
    ref = `ER-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-${randomId(6)}`;
    try {
      await run(env, `INSERT INTO enrollments (enrollment_ref, idempotency_key, program_id, program_price_bdt, full_name, email, phone_e164, phone_country,
          country, city, education, university, discovery_source, expectations, current_problems, research_experience, additional_info,
          linkedin_url, github_url, portfolio_url, privacy_consent_at, marketing_consent)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,datetime('now'),?)`,
        [ref, d.idempotencyKey, program.id, program.price_bdt, d.fullName, d.email, d.phoneE164, d.phoneCountry, d.country, d.city,
          d.education, d.university, d.discoverySource, d.expectations, d.currentProblems, d.researchExperience, d.additionalInfo,
          d.linkedin, d.github, d.portfolio, d.marketingConsent ? 1 : 0]);
      inserted = true;
    } catch (err) {
      if (!String(err).includes('UNIQUE')) throw err;
    }
  }
  if (!inserted) return json(500, { ok: false, error: 'We could not save your application. Please try again.' });

  const row = await first<{ id: number }>(env, 'SELECT id FROM enrollments WHERE enrollment_ref = ?', [ref]);
  await audit(env, 'applicant', 'enrollment.create', 'enrollment', ref, `program=${program.name}`, ip);
  // The row is already saved. Syncing to Google runs after the response and never blocks or loses the enrollment.
  if (row) locals.runtime.ctx.waitUntil(syncEnrollment(env, row.id, ip).then(() => undefined));

  return json(201, { ok: true, redirect: `/enroll/success?ref=${ref}` });
};
