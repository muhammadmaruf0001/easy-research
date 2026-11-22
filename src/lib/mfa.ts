// TOTP (RFC 6238, SHA-1, 6 digits, 30-second steps) and encrypted secret storage.
// Web Crypto only, so it runs on Cloudflare Workers.
import type { Env } from '../env';
import { safeEqual } from './crypto';

const ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function base32Encode(bytes: Uint8Array): string {
  let bits = 0;
  let value = 0;
  let out = '';
  for (const b of bytes) {
    value = ((value << 8) | b) & 0xffff;
    bits += 8;
    while (bits >= 5) {
      out += ALPHA[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += ALPHA[(value << (5 - bits)) & 31];
  return out;
}

export function base32Decode(s: string): Uint8Array<ArrayBuffer> {
  const clean = s.replace(/=+$/, '').replace(/\s/g, '').toUpperCase();
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (const c of clean) {
    const idx = ALPHA.indexOf(c);
    if (idx < 0) throw new Error('Invalid base32 character');
    value = ((value << 5) | idx) & 0xffff;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return new Uint8Array(out);
}

export function randomSecret(): Uint8Array<ArrayBuffer> {
  return crypto.getRandomValues(new Uint8Array(20));
}

/** RFC 4226 HOTP. Exported for tests. */
export async function hotp(key: Uint8Array<ArrayBuffer>, counter: number): Promise<string> {
  const msg = new Uint8Array(8);
  let c = counter;
  for (let i = 7; i >= 0; i--) {
    msg[i] = c & 255;
    c = Math.floor(c / 256);
  }
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-1' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', k, msg));
  const off = mac[19] & 15;
  const bin = ((mac[off] & 127) << 24) | (mac[off + 1] << 16) | (mac[off + 2] << 8) | mac[off + 3];
  return String(bin % 1_000_000).padStart(6, '0');
}

/**
 * Checks a code against the current step and one step either side (clock drift).
 * Returns the matched step, or null. Steps at or before lastStep are refused, so a code works once.
 */
export async function matchTotp(secret: Uint8Array<ArrayBuffer>, code: string, lastStep: number): Promise<number | null> {
  if (!/^\d{6}$/.test(code)) return null;
  const now = Math.floor(Date.now() / 1000 / 30);
  for (let s = now - 1; s <= now + 1; s++) {
    if (s <= lastStep) continue;
    if (safeEqual(await hotp(secret, s), code)) return s;
  }
  return null;
}

export function otpauthUri(email: string, secretB32: string): string {
  return `otpauth://totp/${encodeURIComponent('Easy Research: ' + email)}?secret=${secretB32}&issuer=${encodeURIComponent('Easy Research')}&algorithm=SHA1&digits=6&period=30`;
}

// ---- encryption at rest (AES-GCM, 256-bit key in MFA_ENC_KEY, base64) ----

function b64(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function unb64(s: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
}

export const mfaKeyConfigured = (env: Env) => !!env.MFA_ENC_KEY;

async function aesKey(env: Env): Promise<CryptoKey | null> {
  if (!env.MFA_ENC_KEY) return null;
  let raw: Uint8Array<ArrayBuffer>;
  try {
    raw = unb64(env.MFA_ENC_KEY);
  } catch {
    return null;
  }
  if (raw.length !== 32) return null;
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}

export async function encryptSecret(env: Env, secret: Uint8Array<ArrayBuffer>): Promise<string> {
  const key = await aesKey(env);
  if (!key) throw new Error('MFA_ENC_KEY is not configured');
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, secret));
  return `v1:${b64(iv)}:${b64(ct)}`;
}

export async function decryptSecret(env: Env, blob: string): Promise<Uint8Array<ArrayBuffer> | null> {
  const [v, ivB, ctB] = blob.split(':');
  if (v !== 'v1' || !ivB || !ctB) return null;
  const key = await aesKey(env);
  if (!key) return null;
  try {
    return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(ivB) }, key, unb64(ctB)));
  } catch {
    return null;
  }
}
