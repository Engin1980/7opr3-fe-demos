import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { authApi } from '../../api/authApi'
import { setUnauthorizedHandler } from '../../api/httpClient'
import { logger } from '../../lib/logger'
import type { AuthUser, LoginRequest } from '../../model/auth'
import { useNotifications } from '../notifications/NotificationContext'
import { AuthContext } from './AuthContext'
import { readSessionFromCookie } from './session'

/**
 * Stav přihlášení celé aplikace. Odhlašuje i automaticky: po expiraci JWT (časovač) a při
 * jakékoli odpovědi 401 z backendu.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { notify } = useNotifications()
  const [user, setUser] = useState<AuthUser | null>(() => readSessionFromCookie())
  // aktuální uživatel pro handler 401 (aby se nemusel registrovat při každé změně)
  const userRef = useRef(user)
  useEffect(() => {
    userRef.current = user
  }, [user])

  const login = useCallback(
    async (credentials: LoginRequest) => {
    const response = await authApi.login(credentials)
    logger.info(`Přihlášen uživatel ${response.login}`)
    setUser({ login: response.login, expiresAt: new Date(response.expiresAt) })
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // i při chybě serveru uživatele lokálně odhlásíme (chyba je už zalogovaná v klientovi)
    }
    logger.info('Uživatel se odhlásil')
    setUser(null)
  }, [])

  // Automatické odhlášení po expiraci JWT
  useEffect(() => {
    if (!user) return
    const remaining = user.expiresAt.getTime() - Date.now()
    const timer = setTimeout(
      () => {
        logger.info('JWT expiroval, uživatel je odhlášen')
        notify('warning', 'Platnost přihlášení vypršela. Přihlaste se prosím znovu.')
        setUser(null)
      },
      Math.max(remaining, 0),
    )
    return () => clearTimeout(timer)
  }, [user, notify])

  // Odpověď 401 z libovolného požadavku = odhlášení
  useEffect(() => {
    setUnauthorizedHandler(() => {
      logger.warn('Backend vrátil 401, uživatel je odhlášen')
      if (userRef.current) {
        notify('warning', 'Přihlášení není platné. Přihlaste se prosím znovu.')
        setUser(null)
      }
      void authApi.logout().catch(() => undefined) // smaže případnou neplatnou cookie
    })
    return () => setUnauthorizedHandler(null)
  }, [notify])

  const value = useMemo(
    () => ({ user, isAuthenticated: user !== null, login, logout }),
    [user, login, logout],
  )
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
