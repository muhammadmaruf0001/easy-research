import type { Env } from '../env';
import { all, first } from './db';

export interface Program {
  id: number; slug: string; name: string; category: 'mentorship' | 'internship' | 'course';
  price_bdt: number; duration: string; schedule: string; summary: string;
  includes: string[]; accepting_enrollments: number;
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
  return rows.map((r) => ({ ...r, includes: safeJsonArray(r.includes_json) }));
}

export async function getProgram(env: Env, slug: string): Promise<Program | null> {
  const r = await first<any>(env, 'SELECT * FROM programs WHERE slug = ? AND is_published = 1', [slug]);
  return r ? { ...r, includes: safeJsonArray(r.includes_json) } : null;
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
