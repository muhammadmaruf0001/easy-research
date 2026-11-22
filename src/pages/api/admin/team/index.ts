import type { APIRoute } from 'astro';
import { adminAction } from '../../../../lib/admin-action';
import { run, audit, first } from '../../../../lib/db';
import { checkImage, saveImage } from '../../../../lib/media';

export const prerender = false;
const isHttps = (s: string) => s === '' || /^https:\/\/[^\s]+$/.test(s);

/** Adds a new team member, with an optional photo. New members are visible immediately unless unticked. */
export const POST: APIRoute = adminAction(async ({ form, admin, env, ip }) => {
  const name = String(form.get('name') ?? '').trim().slice(0, 120);
  const position = String(form.get('position') ?? '').trim().slice(0, 200);
  const bio = String(form.get('bio') ?? '').trim().slice(0, 4000);
  const linkedin = String(form.get('linkedin_url') ?? '').trim();
  const github = String(form.get('github_url') ?? '').trim();
  const sortOrder = Number.parseInt(String(form.get('sort_order') ?? '0'), 10) || 0;
  if (name.length < 2) return { back: '/admin/team', error: 'Enter the member’s name.' };
  if (position.length < 2) return { back: '/admin/team', error: 'Enter the member’s position.' };
  if (!isHttps(linkedin) || !isHttps(github)) return { back: '/admin/team', error: 'Profile links must start with https://' };

  const photo = form.get('photo');
  let photoPath: string | null = null;
  if (photo instanceof File && photo.size > 0) {
    const img = await checkImage(photo);
    if (!img.ok) return { back: '/admin/team', error: img.error };
    photoPath = await saveImage(env, img.mime, img.bytes);
  }

  // Build a unique URL slug from the name, e.g. "Md Junaid" -> "md-junaid", "md-junaid-2" if taken.
  const base = name.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'member';
  let slug = base;
  for (let n = 2; await first(env, 'SELECT id FROM team_members WHERE slug = ?', [slug]); n++) slug = `${base}-${n}`;

  const published = form.get('is_published') === 'on' ? 1 : 0;
  const res = await run(env,
    `INSERT INTO team_members (slug, name, position, bio, photo_path, linkedin_url, github_url, is_published, sort_order)
     VALUES (?,?,?,?,?,?,?,?,?)`,
    [slug, name, position, bio, photoPath, linkedin || null, github || null, published, sortOrder]);
  await audit(env, admin.email, 'team.create', 'team_member', Number(res.meta.last_row_id), name, ip);
  return { back: '/admin/team', notice: `Added ${name}. Their page is at /team/${slug}.` };
}, '/admin/team');
