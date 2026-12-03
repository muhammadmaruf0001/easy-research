import type { Env } from '../env';
import { all, first, safeAll } from './db';
import { parseFaqs, type Faq } from './faq';

export interface CurriculumWeek { week: string; title: string; topics: string[]; exercise: string }

function parseCurriculum(json: string): CurriculumWeek[] {
  try {
    const v = JSON.parse(json);
    if (!Array.isArray(v)) return [];
    return v.filter((w) => w && typeof w.week === 'string' && typeof w.title === 'string' && Array.isArray(w.topics))
      .map((w) => ({ week: w.week, title: w.title, topics: w.topics.map(String), exercise: String(w.exercise ?? '') }));
  } catch { return []; }
}

export interface Program {
  id: number; slug: string; name: string; name_bn: string; summary_bn: string; category: 'mentorship' | 'internship' | 'course';
  price_bdt: number; duration: string; schedule: string; summary: string;
  includes: string[]; accepting_enrollments: number;
  purpose: string; faqs: Faq[]; importance: number | null; importance_note: string;
  curriculum: CurriculumWeek[];
}
export interface TeamMember {
  id: number; slug: string; name: string; position: string; bio: string;
  photo_path: string | null; linkedin_url: string | null; github_url: string | null;
  email: string | null; phone_e164: string | null;
}

export async function getSettings(env: Env): Promise<Record<string, string>> {
  const rows = await all<{ key: string; value: string }>(env, 'SELECT key, value FROM site_settings');
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export async function getPrograms(env: Env, onlyPublished = true): Promise<Program[]> {
  const rows = await all<any>(env,
    `SELECT * FROM programs ${onlyPublished ? 'WHERE is_published = 1' : ''} ORDER BY sort_order, id`);
  return rows.map((r) => ({ ...r, includes: safeJsonArray(r.includes_json), faqs: parseFaqs(r.faqs_json), curriculum: parseCurriculum(r.curriculum_json) }));
}

export async function getProgram(env: Env, slug: string): Promise<Program | null> {
  const r = await first<any>(env, 'SELECT * FROM programs WHERE slug = ? AND is_published = 1', [slug]);
  return r ? { ...r, includes: safeJsonArray(r.includes_json), faqs: parseFaqs(r.faqs_json), curriculum: parseCurriculum(r.curriculum_json) } : null;
}

export async function getTeam(env: Env): Promise<TeamMember[]> {
  return all<TeamMember>(env, 'SELECT * FROM team_members WHERE is_published = 1 ORDER BY sort_order, id');
}

export async function getTeamMember(env: Env, slug: string): Promise<TeamMember | null> {
  return first<TeamMember>(env, 'SELECT * FROM team_members WHERE slug = ? AND is_published = 1', [slug]);
}

/** Only consented, verified testimonials are ever shown publicly. */
export async function getPublicTestimonials(env: Env, programId?: number) {
  return all<any>(env,
    `SELECT t.* FROM testimonials t WHERE t.is_published = 1 AND t.consent = 1 AND t.verified = 1
       ${programId ? 'AND t.program_id = ?' : ''} ORDER BY t.review_date DESC LIMIT 50`,
    programId ? [programId] : []);
}

function safeJsonArray(s: string): string[] {
  try { const v = JSON.parse(s); return Array.isArray(v) ? v.map(String) : []; } catch { return []; }
}

export interface CourseReviewRow { id: number; rating: number; comment: string; name: string; created_at: string }

/** Approved visitor reviews for one course, plus the average and count. Pending or hidden reviews are never returned. */
export async function getApprovedReviews(env: Env, programId: number) {
  const rows = await safeAll<CourseReviewRow>(env,
    `SELECT r.id, r.rating, r.comment, r.created_at, u.name FROM course_reviews r
       JOIN site_users u ON u.id = r.user_id
      WHERE r.program_id = ? AND r.status = 'approved' ORDER BY r.created_at DESC LIMIT 50`, [programId]);
  const count = rows.length;
  const average = count ? Math.round((rows.reduce((s, r) => s + r.rating, 0) / count) * 10) / 10 : 0;
  return { rows, count, average };
}
