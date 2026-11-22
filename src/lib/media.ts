import type { Env } from '../env';
import { run, first } from './db';

/** Largest accepted photo. Stored as base64 in the database, so keep it small. */
export const MAX_IMAGE_BYTES = 600_000;
const TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export type ImageCheck = { ok: true; mime: string; bytes: Uint8Array<ArrayBuffer> } | { ok: false; error: string };

/** Validates an uploaded image by its declared type and by its first bytes (magic numbers). */
export async function checkImage(file: unknown): Promise<ImageCheck> {
  if (!(file instanceof File) || file.size === 0) return { ok: false, error: 'Choose a photo to upload.' };
  if (!TYPES.has(file.type)) return { ok: false, error: 'Photos must be JPEG, PNG or WebP.' };
  if (file.size > MAX_IMAGE_BYTES) return { ok: false, error: 'Photo is larger than 600 KB. Compress it first, for example to a square of about 800 pixels.' };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isWebp = bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[8] === 0x57 && bytes[9] === 0x45;
  if (!(isJpeg || isPng || isWebp)) return { ok: false, error: 'The file does not look like a valid image.' };
  return { ok: true, mime: file.type, bytes };
}

function toBase64(bytes: Uint8Array): string {
  let s = '';
  for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(s);
}

/** Stores an image and returns its public URL (/media/<id>). */
export async function saveImage(env: Env, mime: string, bytes: Uint8Array): Promise<string> {
  const res = await run(env, 'INSERT INTO media (mime, data, bytes) VALUES (?, ?, ?)', [mime, toBase64(bytes), bytes.length]);
  return `/media/${res.meta.last_row_id}`;
}

export async function loadImage(env: Env, id: number): Promise<{ mime: string; bytes: Uint8Array<ArrayBuffer> } | null> {
  const row = await first<{ mime: string; data: string }>(env, 'SELECT mime, data FROM media WHERE id = ?', [id]);
  if (!row) return null;
  const bin = atob(row.data);
  const bytes = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return { mime: row.mime, bytes };
}
