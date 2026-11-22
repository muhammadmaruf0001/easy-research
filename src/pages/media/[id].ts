import type { APIRoute } from 'astro';
import { loadImage } from '../../lib/media';

export const prerender = false;

/** Serves uploaded images. Each upload gets a new id, so the browser may cache them for a year. */
export const GET: APIRoute = async ({ params, locals }) => {
  const id = Number(params.id);
  if (!Number.isInteger(id) || id < 1) return new Response('Not found', { status: 404 });
  const img = await loadImage(locals.runtime.env, id);
  if (!img) return new Response('Not found', { status: 404 });
  return new Response(img.bytes, {
    headers: {
      'content-type': img.mime,
      'cache-control': 'public, max-age=31536000, immutable',
      'x-content-type-options': 'nosniff',
    },
  });
};
