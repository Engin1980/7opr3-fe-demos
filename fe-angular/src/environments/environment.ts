import type { Environment } from './environment.model';

/** Produkční konfigurace (ng build). Pro vývoj se soubor nahrazuje environment.development.ts. */
export const environment: Environment = {
  /** Adresa backendu bez koncového lomítka. */
  apiUrl: 'http://localhost:8080',
  logLevel: 'warn',
  /** Název cookie s JWT (musí odpovídat app.jwt.cookie-name v backendu). */
  jwtCookieName: 'JWT',
};
