import type { APIRoute } from 'astro';
import { rateLimit, run, first } from '../../../lib/db';
import { flash, readForm, ipOf } from '../../../lib/http';
import { loadUser, userCookieValue } from '../../../lib/accounts';
import { str } from '../../../lib/validate';

export const prerender = false;

/** Creates or updates the signed-in visitor's review of one course. Reviews stay pending until an administrator approves them. */
export const POST: APIRoute = async ({ request, locals }) => {
  const env = locals.runtime.env;
  const form = await readForm(request);
  const slug = str(form, 'program_slug', 120);
  const back = /^[a-z0-9-]+$/.test(slug) ? `/programs/${slug}` : '/courses';

  const user = await loadUser(env, userCookieValue(request));
  if (!user) return flash('/account', 'error', 'Sign in to rate a course.');
  if (!user.verified) return flash('/account', 'error', 'Confirm your email before rating a course.');
  if (!(await rateLimit(env, `review:${user.id}`, 10, 3600))) {
    return flash(back, 'error', 'You have submitted many reviews recently. Please try again later.');
  }

  const rating = Number(form.get('rating'));
  const comment = str(form, 'comment', 1000);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) return flash(back, 'error', 'Choose a rating from 1 to 5 stars.');
  if (comment.length < 20) return flash(back, 'error', 'Write at least 20 characters so others can learn from your review.');

  const program = await first<{ id: number }>(env, 'SELECT id FROM programs WHERE slug = ? AND is_published = 1', [slug]);
  if (!program) return flash('/courses', 'error', 'This course could not be found.');

  await run(env, `INSERT INTO course_reviews (program_id, user_id, rating, comment, status)
                  VALUES (?, ?, ?, ?, 'pending')
                  ON CONFLICT(program_id, user_id) DO UPDATE SET
                    rating = excluded.rating, comment = excluded.comment,
                    status = 'pending', updated_at = datetime('now')`,
    [program.id, user.id, rating, comment]);
  return flash(back, 'notice', 'Thank you. Your review will appear after it is checked.');
};
