import { describe, it, expect } from 'vitest';
import { hashPassword, verifyPassword, randomToken, randomId, sha256Hex, safeEqual } from './crypto';

describe('password hashing (PBKDF2-SHA256, 100k iterations)', () => {
  it('verifies the correct password and rejects a wrong one', async () => {
    const stored = await hashPassword('correct horse battery staple');
    expect(stored.startsWith('pbkdf2$100000$')).toBe(true);
    expect(await verifyPassword('correct horse battery staple', stored)).toBe(true);
    expect(await verifyPassword('correct horse battery stapler', stored)).toBe(false);
  });
  it('never produces the same hash twice (random salt)', async () => {
    const a = await hashPassword('same-password-here');
    const b = await hashPassword('same-password-here');
    expect(a).not.toBe(b);
  });
  it('rejects malformed stored values safely', async () => {
    expect(await verifyPassword('x', 'not-a-hash')).toBe(false);
  });
});

describe('tokens and ids', () => {
  it('generates unique 64-hex-character session tokens', () => {
    const t = randomToken(32);
    expect(t).toMatch(/^[0-9a-f]{64}$/);
    expect(randomToken(32)).not.toBe(t);
  });
  it('generates unambiguous enrollment id segments', () => {
    for (let i = 0; i < 50; i++) expect(randomId(6)).toMatch(/^[23456789A-HJ-NP-Z]{6}$/);
  });
  it('hashes deterministically with SHA-256', async () => {
    expect(await sha256Hex('abc')).toBe('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  });
  it('compares secrets in constant time semantics (value equality)', () => {
    expect(safeEqual('abc', 'abc')).toBe(true);
    expect(safeEqual('abc', 'abd')).toBe(false);
    expect(safeEqual('abc', 'abcd')).toBe(false);
  });
});
