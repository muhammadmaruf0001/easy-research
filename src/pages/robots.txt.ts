import type { APIRoute } from 'astro';
export const prerender = false;
export const GET: APIRoute = ({ site }) => {
  const base = (site ?? new URL('https://easy-research.pages.dev')).toString().replace(/\/$/, '');
  const body = `User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\nDisallow: /payment/status\nDisallow: /enroll/success\n\nSitemap: ${base}/sitemap.xml\n`;
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'public, max-age=3600' } });
};
