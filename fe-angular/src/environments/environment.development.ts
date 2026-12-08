import type { Environment } from './environment.model';

/** Vývojová konfigurace (ng serve). */
export const environment: Environment = {
  apiUrl: 'http://localhost:8080',
  logLevel: 'debug',
  jwtCookieName: 'JWT',
};
