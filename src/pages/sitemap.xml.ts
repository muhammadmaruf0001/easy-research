import type { APIRoute } from 'astro';
import { all } from '../lib/db';
export const prerender = false;
export const GET: APIRoute = async ({ site, locals }) => {
  const base = (site ?? new URL('https://easy-research.pages.dev')).toString().replace(/\/$/, '');
  const env = locals.runtime.env;
  const programs = await all<{ slug: string }>(env, 'SELECT slug FROM programs WHERE is_published = 1');
  const team = await all<{ slug: string }>(env, 'SELECT slug FROM team_members WHERE is_published = 1');
  const articles = await all<{ slug: string; updated_at: string }>(env, `SELECT slug, updated_at FROM articles WHERE status = 'published'`);
  const urls = [
    '/', '/about', '/research-mentorship', '/courses', '/team', '/resources', '/blog', '/contact', '/faq',
    '/privacy', '/terms', '/refund-policy', '/research-ethics', '/enroll',
    ...programs.map((p) => `/programs/${p.slug}`),
    ...team.map((m) => `/team/${m.slug}`),
    ...articles.map((a) => `/blog/${a.slug}`),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
    .map((u) => `  <url><loc>${base}${u}</loc></url>`).join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
};
