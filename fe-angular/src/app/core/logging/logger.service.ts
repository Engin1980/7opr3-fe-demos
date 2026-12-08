import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import type { LogLevel } from '../../../environments/environment.model';

export type LogSink = (level: LogLevel, message: string, context?: unknown) => void;

const ORDER: Record<LogLevel, number> = { debug: 0, info: 1, warn: 2, error: 3 };

const consoleSink: LogSink = (level, message, context) => {
  const args = context === undefined ? [message] : [message, context];
  console[level](...args);
};

/**
 * Centrální logování. Celá aplikace loguje jen přes tuto službu (žádné roztroušené console.log),
 * takže jde výstup později přesměrovat (např. na vzdálenou službu) na jednom místě – v `setSink`.
 */
@Injectable({ providedIn: 'root' })
export class LoggerService {
  private sink: LogSink = consoleSink;
  private minLevel: LogLevel = environment.logLevel;

  debug(message: string, context?: unknown): void {
    this.log('debug', message, context);
  }

  info(message: string, context?: unknown): void {
    this.log('info', message, context);
  }

  warn(message: string, context?: unknown): void {
    this.log('warn', message, context);
  }

  error(message: string, context?: unknown): void {
    this.log('error', message, context);
  }

  /** Pro testy a případné napojení na vzdálenou službu. */
  setSink(sink: LogSink): void {
    this.sink = sink;
  }

  setLevel(level: LogLevel): void {
    this.minLevel = level;
  }

  private log(level: LogLevel, message: string, context?: unknown): void {
    if (ORDER[level] >= ORDER[this.minLevel]) {
      this.sink(level, `[${level.toUpperCase()}] ${message}`, context);
    }
  }
}
