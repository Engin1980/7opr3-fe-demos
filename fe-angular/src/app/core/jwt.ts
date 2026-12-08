export interface JwtPayload {
  sub: string;
  /** Expirace v sekundách od epochy. */
  exp: number;
}

/**
 * Dekóduje payload JWT (BEZ ověření podpisu – to dělá backend; frontend potřebuje jen login a
 * expiraci). Při nevalidním tokenu vrací null.
 */
export function decodeJwt(token: string): JwtPayload | null {
  try {
    const payload = token.split('.')[1];
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
    const data = JSON.parse(json) as Partial<JwtPayload>;
    if (typeof data.sub === 'string' && typeof data.exp === 'number') {
      return { sub: data.sub, exp: data.exp };
    }
    return null;
  } catch {
    return null;
  }
}
