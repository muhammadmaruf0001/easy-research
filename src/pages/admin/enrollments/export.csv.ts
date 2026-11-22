import type { APIRoute } from 'astro';
import { all } from '../../../lib/db';
import { audit } from '../../../lib/db';
export const prerender = false;

// Spreadsheet formula-injection guard: cells starting with = + - @ are prefixed with an apostrophe.
const cell = (v: unknown) => {
  let s = v === null || v === undefined ? '' : String(v);
  // E.164 numbers such as +8801954199556 are legitimate and are not prefixed.
  const isE164 = /^\+\d{6,15}$/.test(s);
  if (!isE164 && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};

export const GET: APIRoute = async ({ locals }) => {
  const env = locals.runtime.env;
  const admin = locals.admin!;
  const rows = await all<any>(env, `SELECT e.enrollment_ref, e.created_at, e.full_name, e.email, e.phone_e164, e.country, e.city,
      p.name AS program, e.program_price_bdt, e.payment_status, e.enrollment_status, e.education, e.university, e.discovery_source
    FROM enrollments e JOIN programs p ON p.id = e.program_id ORDER BY e.id`);
  const header = ['Enrollment ID', 'Submitted', 'Full name', 'Email', 'Phone', 'Country', 'City', 'Program', 'Price BDT', 'Payment status', 'Enrollment status', 'Education', 'University', 'Discovery source'];
  const body = rows.map((r) => [r.enrollment_ref, r.created_at, r.full_name, r.email, r.phone_e164, r.country, r.city, r.program, r.program_price_bdt, r.payment_status, r.enrollment_status, r.education, r.university, r.discovery_source].map(cell).join(','));
  await audit(env, admin.email, 'enrollment.export', 'enrollment', null, `${rows.length} rows`, locals.clientIp);
  return new Response([header.map(cell).join(','), ...body].join('\r\n') + '\r\n', {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="easy-research-enrollments-${new Date().toISOString().slice(0, 10)}.csv"`,
      'cache-control': 'no-store',
    },
  });
};
