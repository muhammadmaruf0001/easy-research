import { describe, it, expect } from 'vitest';
import { base32Encode, base32Decode, hotp, matchTotp, otpauthUri } from './mfa';

const RFC_KEY = new TextEncoder().encode('12345678901234567890') as Uint8Array<ArrayBuffer>;

describe('TOTP', () => {
  it('matches the RFC 4226 HOTP test vectors', async () => {
    expect(await hotp(RFC_KEY, 0)).toBe('755224');
    expect(await hotp(RFC_KEY, 1)).toBe('287082');
  });

  it('round-trips base32', () => {
    const bytes = new Uint8Array([0, 1, 2, 250, 251, 252, 253, 254, 255]);
    expect(Array.from(base32Decode(base32Encode(bytes)))).toEqual(Array.from(bytes));
  });

  it('rejects malformed codes and steps already used', async () => {
    expect(await matchTotp(RFC_KEY, '12345', 0)).toBeNull();
    expect(await matchTotp(RFC_KEY, 'abcdef', 0)).toBeNull();
    // A step far in the future is always "already used" relative to lastStep.
    const future = Math.floor(Date.now() / 30000) + 100;
    expect(await matchTotp(RFC_KEY, '000000', future)).toBeNull();
  });

  it('builds a standard otpauth URI', () => {
    expect(otpauthUri('a@b.com', 'JBSWY3DP')).toContain('otpauth://totp/');
    expect(otpauthUri('a@b.com', 'JBSWY3DP')).toContain('secret=JBSWY3DP');
  });
});
