function base64Url(value: object): string {
  return btoa(JSON.stringify(value)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/** Vyrobí (nepodepsaný) JWT s daným subjectem a expirací v sekundách od teď. */
export function makeJwt(sub: string, expiresInSeconds: number): string {
  const exp = Math.floor(Date.now() / 1000) + expiresInSeconds;
  return `${base64Url({ alg: 'HS256' })}.${base64Url({ sub, exp })}.signature`;
}

export function setJwtCookie(token: string): void {
  document.cookie = `JWT=${token}; path=/`;
}

export function clearJwtCookie(): void {
  document.cookie = 'JWT=; Max-Age=0; path=/';
}
