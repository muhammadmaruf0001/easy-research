import type { APIRoute } from 'astro';
import { validateContact } from '../../lib/validate';
import { run, audit, rateLimit } from '../../lib/db';
import { json, readForm, ipOf } from '../../lib/http';
import { postAppsScript } from '../../lib/sync';
import { verifyTurnstile } from '../../lib/turnstile';

export const prerender = false;

export const POST: APIRoute = async ({ request, locals }) => {
  const env = locals.runtime.env;
  const ip = ipOf(request);
  if (!(await rateLimit(env, `contact:${ip}`, 8, 3600))) {
    return json(429, { ok: false, error: 'Too many messages from this network. Please try again later.' });
  }
  const form = await readForm(request);
  if ((form.get('website') as string | null)?.length) return json(200, { ok: true, message: 'Thank you. We have received your message.' });
  if (!(await verifyTurnstile(env, form.get('cf-turnstile-response') as string | null, ip))) {
    return json(403, { ok: false, error: 'The security check failed. Please refresh and try again.' });
  }
  const v = validateContact(form);
  if (!v.ok) return json(422, { ok: false, error: 'Please correct the highlighted fields.', errors: v.errors });
  const d = v.data;
  await run(env, `INSERT INTO contact_inquiries (name, email, phone_e164, category, subject, message) VALUES (?,?,?,?,?,?)`,
    [d.name, d.email, d.phoneE164, d.category, d.subject, d.message]);
  await audit(env, 'visitor', 'contact.create', 'inquiry', d.email, d.subject, ip);
  // Mirror to the Contact Inquiries sheet. Failure here never loses the message.
  locals.runtime.ctx.waitUntil(postAppsScript(env, {
    action: 'contact', name: d.name, email: d.email, phone: d.phoneE164 ?? '', category: d.category,
    subject: d.subject, message: d.message, submittedAt: new Date().toISOString(),
  }).then(() => undefined));
  return json(201, { ok: true, message: 'Thank you. We have received your message and will reply by email.' });
};
