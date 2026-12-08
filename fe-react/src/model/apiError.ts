/** Jednotný model chyby, na který se převádí každá chyba při komunikaci s backendem. */
export class ApiError extends Error {
  /** HTTP status; 0 = server neodpověděl (síťová chyba). */
  readonly status: number
  /** Strojově čitelný kód (UNAUTHORIZED, VALIDATION_ERROR, NOT_FOUND, NETWORK_ERROR, ...). */
  readonly code: string
  /** Chyby polí formuláře (jen u validační chyby 400). */
  readonly fieldErrors: Record<string, string>

  constructor(status: number, code: string, message: string, fieldErrors: Record<string, string> = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fieldErrors = fieldErrors
  }
}

/** Srozumitelná zpráva pro uživatele z libovolné chyby. */
export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    return error.message
  }
  return 'Došlo k neočekávané chybě.'
}
