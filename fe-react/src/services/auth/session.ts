import { env } from '../../config/env'
import { readCookie } from '../../lib/cookies'
import { decodeJwt } from '../../lib/jwt'
import type { AuthUser } from '../../model/auth'

/** Obnoví přihlášení z cookie s JWT (např. po obnovení stránky). Expirovaný/nevalidní token = null. */
export function readSessionFromCookie(now: number = Date.now()): AuthUser | null {
  const token = readCookie(env.jwtCookieName)
  const payload = token ? decodeJwt(token) : null
  if (!payload || payload.exp * 1000 <= now) {
    return null
  }
  return { login: payload.sub, expiresAt: new Date(payload.exp * 1000) }
}
