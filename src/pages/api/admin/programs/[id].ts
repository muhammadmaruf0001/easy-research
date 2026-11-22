import type { APIRoute } from 'astro';
import { adminAction } from '../../../../lib/admin-action';
import { run, audit } from '../../../../lib/db';

export const prerender = false;
export const POST: APIRoute = adminAction(async ({ form, admin, env, ip, params }) => {
  const id = Number(params.id);
  const price = Number(form.get('price_bdt'));
  if (!Number.isInteger(price) || price < 0 || price > 1_000_000) return { back: '/admin/programs', error: 'Enter a whole-number price in BDT.' };
  const name = String(form.get('name') ?? '').trim().slice(0, 200);
  const duration = String(form.get('duration') ?? '').trim().slice(0, 100);
  const schedule = String(form.get('schedule') ?? '').trim().slice(0, 200);
  const summary = String(form.get('summary') ?? '').trim().slice(0, 1000);
  if (!name || !duration || !schedule || !summary) return { back: '/admin/programs', error: 'Name, duration, schedule and summary are required.' };
  const includes = String(form.get('includes') ?? '').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 50);
  const published = form.get('is_published') === 'on' ? 1 : 0;
  const accepting = form.get('accepting_enrollments') === 'on' ? 1 : 0;
  await run(env, `UPDATE programs SET name=?, price_bdt=?, duration=?, schedule=?, summary=?, includes_json=?, is_published=?, accepting_enrollments=?, updated_at=datetime('now') WHERE id=?`,
    [name, price, duration, schedule, summary, JSON.stringify(includes), published, accepting, id]);
  await audit(env, admin.email, 'program.update', 'program', id, `price=${price}`, ip);
  return { back: '/admin/programs', notice: 'Program saved.' };
}, '/admin/programs');
