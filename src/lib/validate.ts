import { normalizePhone } from './phone';

export const PROGRAM_SLUGS = [
  'regular-research-mentorship',
  'premium-research-mentorship',
  'ai-engineering-internship',
  'prompt-engineering',
] as const;

export type FieldErrors = Record<string, string>;
export type Validated<T> = { ok: true; data: T } | { ok: false; errors: FieldErrors };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function str(form: FormData, key: string, max = 2000): string {
  const v = form.get(key);
  return typeof v === 'string' ? v.trim().slice(0, max) : '';
}

export function optionalUrl(raw: string, field: string, errors: FieldErrors): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error('protocol');
    return u.toString();
  } catch {
    errors[field] = 'Enter a full web address starting with https://';
    return null;
  }
}

export interface EnrollmentInput {
  programSlug: string;
  fullName: string;
  email: string;
  phoneE164: string;
  phoneCountry: string;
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
  privacyConsent: boolean;
  marketingConsent: boolean;
  idempotencyKey: string;
}

export function validateEnrollment(form: FormData): Validated<EnrollmentInput> {
  const errors: FieldErrors = {};
  const programSlug = str(form, 'program', 100);
  if (!(PROGRAM_SLUGS as readonly string[]).includes(programSlug)) errors.program = 'Choose a program.';

  const fullName = str(form, 'full_name', 120);
  if (fullName.length < 2) errors.full_name = 'Enter your full name.';

  const email = str(form, 'email', 254).toLowerCase();
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';

  const country = str(form, 'country', 2).toUpperCase();
  if (!/^[A-Z]{2}$/.test(country)) errors.country = 'Select your country.';

  const phone = normalizePhone(str(form, 'phone', 40), country);
  if (!phone.ok) errors.phone = phone.error;

  const city = str(form, 'city', 100);
  if (city.length < 2) errors.city = 'Enter your city.';

  const education = str(form, 'education', 200);
  if (education.length < 2) errors.education = 'Tell us your highest education level.';

  const university = str(form, 'university', 200);
  if (university.length < 2) errors.university = 'Enter your university or organization.';

  const discoverySource = str(form, 'discovery_source', 120);
  if (!discoverySource) errors.discovery_source = 'Tell us how you heard about us.';

  const expectations = str(form, 'expectations', 2000);
  if (expectations.length < 10) errors.expectations = 'Describe your expectations in a few sentences.';

  const currentProblems = str(form, 'current_problems', 2000);
  if (currentProblems.length < 10) errors.current_problems = 'Describe the problems you are facing.';

  const researchExperience = str(form, 'research_experience', 2000);
  if (researchExperience.length < 2) errors.research_experience = 'Describe your research experience (or write "None").';

  const linkedin = optionalUrl(str(form, 'linkedin', 300), 'linkedin', errors);
  const github = optionalUrl(str(form, 'github', 300), 'github', errors);
  const portfolio = optionalUrl(str(form, 'portfolio', 300), 'portfolio', errors);

  const privacyConsent = form.get('privacy_consent') === 'on';
  if (!privacyConsent) errors.privacy_consent = 'You must accept the Privacy Policy to enroll.';

  const idempotencyKey = str(form, 'idempotency_key', 64);
  if (!/^[A-Za-z0-9-]{16,64}$/.test(idempotencyKey)) errors.form = 'The form expired. Please reload the page and try again.';

  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      programSlug, fullName, email, phoneE164: (phone as { e164: string }).e164,
      phoneCountry: country, country, city, education, university, discoverySource,
      expectations, currentProblems, researchExperience,
      additionalInfo: str(form, 'additional_info', 2000),
      linkedin, github, portfolio, privacyConsent: true,
      marketingConsent: form.get('marketing_consent') === 'on', idempotencyKey,
    },
  };
}

export function validateContact(form: FormData): Validated<{
  name: string; email: string; phoneE164: string | null; category: string; subject: string; message: string;
}> {
  const errors: FieldErrors = {};
  const name = str(form, 'name', 120);
  if (name.length < 2) errors.name = 'Enter your name.';
  const email = str(form, 'email', 254).toLowerCase();
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address.';
  let phoneE164: string | null = null;
  const rawPhone = str(form, 'phone', 40);
  if (rawPhone) {
    const p = normalizePhone(rawPhone, str(form, 'country', 2).toUpperCase() || 'BD');
    if (p.ok) phoneE164 = p.e164; else errors.phone = p.error;
  }
  const category = str(form, 'category', 60);
  if (!category) errors.category = 'Choose an inquiry category.';
  const subject = str(form, 'subject', 200);
  if (subject.length < 3) errors.subject = 'Enter a subject.';
  const message = str(form, 'message', 4000);
  if (message.length < 10) errors.message = 'Write a message of at least 10 characters.';
  if (Object.keys(errors).length) return { ok: false, errors };
  return { ok: true, data: { name, email, phoneE164, category, subject, message } };
}

export function validatePaymentClaim(form: FormData): Validated<{
  enrollmentRef: string; method: 'bkash' | 'nagad'; transactionId: string; payerPhoneE164: string; receiptNote: string;
}> {
  const errors: FieldErrors = {};
  const enrollmentRef = str(form, 'enrollment_ref', 40).toUpperCase();
  if (!/^ER-\d{6}-[A-Z0-9]{6}$/.test(enrollmentRef)) errors.enrollment_ref = 'Enter the enrollment ID you received, for example ER-260311-K7Q2XM.';
  const method = str(form, 'method', 10);
  if (method !== 'bkash' && method !== 'nagad') errors.method = 'Select bKash or Nagad.';
  const transactionId = str(form, 'transaction_id', 40).toUpperCase();
  if (!/^[A-Z0-9]{6,40}$/.test(transactionId)) errors.transaction_id = 'Enter the transaction ID from your payment confirmation (letters and numbers).';
  const p = normalizePhone(str(form, 'payer_phone', 40), 'BD');
  if (!p.ok) errors.payer_phone = p.error;
  const receiptNote = str(form, 'receipt_note', 300);
  if (Object.keys(errors).length) return { ok: false, errors };
  return {
    ok: true,
    data: {
      enrollmentRef, method: method as 'bkash' | 'nagad', transactionId,
      payerPhoneE164: (p as { e164: string }).e164, receiptNote,
    },
  };
}
