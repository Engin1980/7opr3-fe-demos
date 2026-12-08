import { env, type LogLevel } from '../config/env'

/**
 * Centrální logování. Celá aplikace loguje jen přes tento objekt (žádné roztroušené console.log),
 * takže jde výstup později přesměrovat (např. na vzdálenou službu) na jednom místě – v `sink`.
 */
const ORDER: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 }

export type LogSink = (level: LogLevel, message: string, context?: unknown) => void

const consoleSink: LogSink = (level, message, context) => {
  const args = context === undefined ? [message] : [message, context]
  console[level === 'debug' ? 'debug' : level](...args)
}

let sink: LogSink = consoleSink
let minLevel: LogLevel = env.logLevel

function log(level: LogLevel, message: string, context?: unknown) {
  if (ORDER[level] >= ORDER[minLevel]) {
    sink(level, `[${level.toUpperCase()}] ${message}`, context)
  }
}

export const logger = {
  debug: (message: string, context?: unknown) => log('debug', message, context),
  info: (message: string, context?: unknown) => log('info', message, context),
  warn: (message: string, context?: unknown) => log('warn', message, context),
  error: (message: string, context?: unknown) => log('error', message, context),
  /** Pro testy a případné napojení na vzdálenou službu. */
  setSink: (next: LogSink) => {
    sink = next
  },
  setLevel: (level: LogLevel) => {
    minLevel = level
  },
}
