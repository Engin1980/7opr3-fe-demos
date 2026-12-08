import { describe, expect, it } from 'vitest';
import { readCookie } from './cookies';

describe('readCookie', () => {
  it('najde cookie podle názvu mezi více cookie', () => {
    document.cookie = 'a=1; path=/';
    document.cookie = 'JWT=abc.def; path=/';
    expect(readCookie('JWT')).toBe('abc.def');
    expect(readCookie('a')).toBe('1');
  });

  it('neexistující cookie vrací null', () => {
    expect(readCookie('neexistuje')).toBeNull();
  });
});
