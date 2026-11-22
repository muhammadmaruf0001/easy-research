import type { APIRoute } from 'astro';
import { adminAction } from '../../../../lib/admin-action';
import { run, audit } from '../../../../lib/db';
import { parseYouTubeId } from '../../../../lib/videos';

export const prerender = false;

/** Adds a YouTube video by pasting its link. Unlisted videos work too, as long as the link is copied. */
export const POST: APIRoute = adminAction(async ({ form, admin, env, ip }) => {
  const title = String(form.get('title') ?? '').trim().slice(0, 160);
  const description = String(form.get('description') ?? '').trim().slice(0, 600);
  const videoId = parseYouTubeId(String(form.get('url') ?? ''));
  const sortOrder = Number.parseInt(String(form.get('sort_order') ?? '0'), 10) || 0;
  if (title.length < 3) return { back: '/admin/videos', error: 'Enter a title of at least 3 characters.' };
  if (!videoId) return { back: '/admin/videos', error: 'Paste a YouTube link, for example https://www.youtube.com/watch?v=… or https://youtu.be/…' };
  const published = form.get('is_published') === 'on' ? 1 : 0;
  const res = await run(env,
    'INSERT INTO videos (title, description, provider, video_id, is_published, sort_order) VALUES (?,?,?,?,?,?)',
    [title, description, 'youtube', videoId, published, sortOrder]);
  await audit(env, admin.email, 'video.create', 'video', Number(res.meta.last_row_id), title, ip);
  return { back: '/admin/videos', notice: `Added “${title}”.` };
}, '/admin/videos');
