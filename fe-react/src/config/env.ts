/** Jediné místo, které čte proměnné prostředí (vite env). Zbytek aplikace importuje odsud. */
export type LogLevel = 'debug' | 'info' | 'warn' | 'error'

const LOG_LEVELS: readonly LogLevel[] = ['debug', 'info', 'warn', 'error']

function parseLogLevel(value: string | undefined): LogLevel {
  return LOG_LEVELS.find((l) => l === value) ?? 'info'
}

export const env = {
  /** Adresa backendu bez koncového lomítka. */
  apiUrl: (import.meta.env.VITE_API_URL ?? 'http://localhost:8080').replace(/\/$/, ''),
  logLevel: parseLogLevel(import.meta.env.VITE_LOG_LEVEL),
}
