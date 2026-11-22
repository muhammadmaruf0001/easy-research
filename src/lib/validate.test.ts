import { describe, it, expect } from 'vitest';
import { validateEnrollment, validateContact, validatePaymentClaim } from './validate';
import { normalizePhone, whatsappLink } from './phone';
import { esc, safeRedirect, bdt } from './html';

const enrollForm = (overrides: Record<string, string> = {}) => {
  const f = new FormData();
  const base: Record<string, string> = {
    program: 'regular-research-mentorship', full_name: 'Test Applicant', email: 'Applicant@Example.com',
    country: 'BD', phone: '+8801954199556', city: 'Barishal', education: 'BSc in CSE (ongoing)',
    university: 'UGV', discovery_source: 'LinkedIn', expectations: 'I want a structured methodology plan.',
    current_problems: 'I have an idea but no clear research gap.', research_experience: 'None',
    privacy_consent: 'on', idempotency_key: 'abcdefghijklmnop1234', ...overrides,
  };
  for (const [k, v] of Object.entries(base)) f.set(k, v);
  return f;
};

describe('phone normalization (E.164, international)', () => {
  it('normalizes a Bangladeshi mobile number to E.164', () => {
    const r = normalizePhone('01954 199556', 'BD');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.e164).toBe('+8801954199556');
  });
  it('accepts an international number with a + prefix regardless of selected country', () => {
    const r = normalizePhone('+1 415 555 2671', 'BD');
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.e164).toBe('+14155552671');
  });
  it('rejects garbage', () => {
    expect(normalizePhone('abc', 'BD').ok).toBe(false);
    expect(normalizePhone('', 'BD').ok).toBe(false);
    expect(normalizePhone('+880 123', 'BD').ok).toBe(false);
  });
  it('builds a WhatsApp link from E.164 digits only', () => {
    expect(whatsappLink('+8801954199556')).toBe('https://wa.me/8801954199556');
  });
});

describe('enrollment validation (server side)', () => {
  it('accepts a complete valid enrollment and normalizes the email and phone', () => {
    const v = validateEnrollment(enrollForm());
    expect(v.ok).toBe(true);
    if (v.ok) {
      expect(v.data.email).toBe('applicant@example.com');
      expect(v.data.phoneE164).toBe('+8801954199556');
      expect(v.data.privacyConsent).toBe(true);
    }
  });
  it('rejects a program slug that does not exist', () => {
    const v = validateEnrollment(enrollForm({ program: 'free-everything' }));
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.errors.program).toBeDefined();
  });
  it('requires privacy consent', () => {
    const f = enrollForm(); f.delete('privacy_consent');
    const v = validateEnrollment(f);
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.errors.privacy_consent).toBeDefined();
  });
  it('keeps marketing consent optional and separate', () => {
    const v = validateEnrollment(enrollForm());
    expect(v.ok && v.data.marketingConsent).toBe(false);
  });
  it('rejects javascript: links in optional URL fields', () => {
    const v = validateEnrollment(enrollForm({ linkedin: 'javascript:alert(1)' }));
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.errors.linkedin).toBeDefined();
  });
  it('requires a well-formed idempotency key (duplicate protection anchor)', () => {
    const v = validateEnrollment(enrollForm({ idempotency_key: 'short' }));
    expect(v.ok).toBe(false);
  });
});

describe('contact and payment claim validation', () => {
  it('validates a contact message', () => {
    const f = new FormData();
    for (const [k, v] of Object.entries({ name: 'Ayesha', email: 'a@b.co', category: 'General question', subject: 'Hello', message: 'Could you tell me more?' })) f.set(k, v);
    expect(validateContact(f).ok).toBe(true);
  });
  it('rejects a payment claim with a malformed enrollment reference', () => {
    const f = new FormData();
    for (const [k, v] of Object.entries({ enrollment_ref: 'NOPE', method: 'bkash', transaction_id: 'ABC123XYZ', payer_phone: '+8801954199556' })) f.set(k, v);
    const r = validatePaymentClaim(f);
    expect(r.ok).toBe(false);
  });
  it('accepts a well-formed bKash claim', () => {
    const f = new FormData();
    for (const [k, v] of Object.entries({ enrollment_ref: 'er-260311-k7q2xm', method: 'bkash', transaction_id: '8k3j2h1g', payer_phone: '01954199556' })) f.set(k, v);
    const r = validatePaymentClaim(f);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.enrollmentRef).toBe('ER-260311-K7Q2XM');
  });
});

describe('html helpers', () => {
  it('escapes HTML special characters', () => {
    expect(esc('<script>"x" & \'y\'</script>')).toBe('&lt;script&gt;&quot;x&quot; &amp; &#39;y&#39;&lt;/script&gt;');
  });
  it('only allows same-origin relative redirects', () => {
    expect(safeRedirect('/admin/payments')).toBe('/admin/payments');
    expect(safeRedirect('https://evil.example')).toBe('/admin');
    expect(safeRedirect('//evil.example')).toBe('/admin');
    expect(safeRedirect('/\\evil.example')).toBe('/admin');
  });
  it('formats BDT with grouping', () => {
    expect(bdt(7990)).toBe('BDT 7,990');
  });
});
