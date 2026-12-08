import { env } from '../config/env'
import { readCookie } from '../lib/cookies'
import { logger } from '../lib/logger'
import { ApiError } from '../model/apiError'

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  body?: unknown
  query?: Record<string, string | number | null | undefined>
  /** Pro přihlášení/odhlášení: odpověď 401 nemá spustit globální odhlášení. */
  skipUnauthorizedHandler?: boolean
}

let unauthorizedHandler: (() => void) | null = null

/** Registruje reakci na odpověď 401 (AuthProvider tím odhlásí uživatele). */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler
}

/** Tvar chyby, který vrací backend (ApiError). */
interface ErrorBody {
  code?: string
  message?: string
  fieldErrors?: Record<string, string> | null
}

/**
 * Jediný vstupní bod komunikace s backendem. Double submit cookie: prohlížeč sám přiloží cookie
 * (credentials: 'include') a my přidáme stejný JWT i do hlavičky Authorization.
 * Každá chyba se převede na ApiError.
 */
export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', body, query, skipUnauthorizedHandler } = options

  const url = new URL(env.apiUrl + path)
  for (const [key, value] of Object.entries(query ?? {})) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value))
    }
  }

  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
  }
  const token = readCookie(env.jwtCookieName)
  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  logger.debug(`HTTP ${method} ${path}`)

  let response: Response
  try {
    response = await fetch(url, {
      method,
      headers,
      credentials: 'include',
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch (cause) {
    logger.error(`HTTP ${method} ${path}: server nedostupný`, cause)
    throw new ApiError(0, 'NETWORK_ERROR', 'Server není dostupný. Zkontrolujte připojení.')
  }

  if (!response.ok) {
    const error = await toApiError(response)
    logger.warn(`HTTP ${method} ${path} -> ${error.status} ${error.code}`)
    if (response.status === 401 && !skipUnauthorizedHandler) {
      unauthorizedHandler?.()
    }
    throw error
  }

  if (response.status === 204) {
    return undefined as T
  }
  return (await response.json()) as T
}

async function toApiError(response: Response): Promise<ApiError> {
  let body: ErrorBody = {}
  try {
    body = (await response.json()) as ErrorBody
  } catch {
    // odpověď bez JSON těla (např. chyba proxy) – použijeme výchozí hodnoty
  }
  return new ApiError(
    response.status,
    body.code ?? `HTTP_${response.status}`,
    body.message ?? defaultMessage(response.status),
    body.fieldErrors ?? {},
  )
}

function defaultMessage(status: number): string {
  if (status === 401) return 'Nejste přihlášeni.'
  if (status === 404) return 'Požadovaný záznam neexistuje.'
  if (status >= 500) return 'Chyba serveru. Zkuste to později.'
  return 'Požadavek se nezdařil.'
}
