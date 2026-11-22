import type { APIRoute } from 'astro';
import { adminAction } from '../../../../lib/admin-action';
import { run, audit } from '../../../../lib/db';

export const prerender = false;

/** action=toggle flips visibility; action=delete removes the entry (the video itself stays on YouTube). */
export const POST: APIRoute = adminAction(async ({ form, admin, env, ip, params }) => {
  const id = Number(params.id);
  const action = String(form.get('action') ?? '');
  if (!Number.isInteger(id) || id < 1) return { back: '/admin/videos', error: 'That video could not be found.' };
  if (action === 'toggle') {
    await run(env, 'UPDATE videos SET is_published = 1 - is_published WHERE id = ?', [id]);
    await audit(env, admin.email, 'video.toggle', 'video', id, '', ip);
    return { back: '/admin/videos', notice: 'Visibility updated.' };
  }
  if (action === 'delete') {
    await run(env, 'DELETE FROM videos WHERE id = ?', [id]);
    await audit(env, admin.email, 'video.delete', 'video', id, '', ip);
    return { back: '/admin/videos', notice: 'Video removed from the website.' };
  }
  return { back: '/admin/videos', error: 'That action is not valid.' };
}, '/admin/videos');
