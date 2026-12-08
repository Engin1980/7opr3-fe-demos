export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

export interface Environment {
  apiUrl: string;
  logLevel: LogLevel;
  jwtCookieName: string;
}
