import type { APIRoute } from 'astro';
import { adminAction } from '../../../../lib/admin-action';
import { run, audit } from '../../../../lib/db';

export const prerender = false;
const isHttps = (s: string) => s === '' || /^https:\/\/[^\s]+$/.test(s);
export const POST: APIRoute = adminAction(async ({ form, admin, env, ip, params }) => {
  const id = Number(params.id);
  const position = String(form.get('position') ?? '').trim().slice(0, 200);
  const bio = String(form.get('bio') ?? '').trim().slice(0, 4000);
  const linkedin = String(form.get('linkedin_url') ?? '').trim();
  const github = String(form.get('github_url') ?? '').trim();
  if (!position) return { back: '/admin/team', error: 'Position is required.' };
  if (!isHttps(linkedin) || !isHttps(github)) return { back: '/admin/team', error: 'Profile links must start with https://' };
  const published = form.get('is_published') === 'on' ? 1 : 0;
  await run(env, `UPDATE team_members SET position=?, bio=?, linkedin_url=?, github_url=?, is_published=?, updated_at=datetime('now') WHERE id=?`,
    [position, bio, linkedin || null, github || null, published, id]);
  await audit(env, admin.email, 'team.update', 'team_member', id, '', ip);
  return { back: '/admin/team', notice: 'Team profile saved.' };
}, '/admin/team');
