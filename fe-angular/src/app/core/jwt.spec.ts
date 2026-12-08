import { describe, expect, it } from 'vitest';
import { makeJwt } from '../testing/jwt';
import { decodeJwt } from './jwt';

describe('decodeJwt', () => {
  it('přečte subject a expiraci', () => {
    const payload = decodeJwt(makeJwt('demo', 60));
    expect(payload?.sub).toBe('demo');
    expect(payload?.exp).toBeGreaterThan(Date.now() / 1000);
  });

  it('nevalidní token vrací null', () => {
    expect(decodeJwt('neni-jwt')).toBeNull();
    expect(decodeJwt('a.b.c')).toBeNull();
  });
});
