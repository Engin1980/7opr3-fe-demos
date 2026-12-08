import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { LoggerService } from '../core/logging/logger.service';
import { ApiError } from '../model/api-error';
import { AuthService } from '../services/auth.service';
import { SKIP_UNAUTHORIZED_HANDLER } from './http-context';

/** Tvar chyby, který vrací backend (ApiError). */
interface ErrorBody {
  code?: string;
  message?: string;
  fieldErrors?: Record<string, string> | null;
}

/**
 * Jediné místo, které převádí HTTP chyby na ApiError, loguje je a reaguje na 401 (odhlášení).
 * Zbytek aplikace pak pracuje už jen s ApiError.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const logger = inject(LoggerService);
  const auth = inject(AuthService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }
      const apiError = toApiError(error);
      if (apiError.status === 0) {
        logger.error(`HTTP ${req.method} ${req.url}: server nedostupný`, error);
      } else {
        logger.warn(`HTTP ${req.method} ${req.url} -> ${apiError.status} ${apiError.code}`);
      }
      if (apiError.status === 401 && !req.context.get(SKIP_UNAUTHORIZED_HANDLER)) {
        auth.handleUnauthorized();
      }
      return throwError(() => apiError);
    }),
  );
};

function toApiError(error: HttpErrorResponse): ApiError {
  if (error.status === 0) {
    return new ApiError(0, 'NETWORK_ERROR', 'Server není dostupný. Zkontrolujte připojení.');
  }
  const body = (typeof error.error === 'object' && error.error !== null ? error.error : {}) as ErrorBody;
  return new ApiError(
    error.status,
    body.code ?? `HTTP_${error.status}`,
    body.message ?? defaultMessage(error.status),
    body.fieldErrors ?? {},
  );
}

function defaultMessage(status: number): string {
  if (status === 401) return 'Nejste přihlášeni.';
  if (status === 404) return 'Požadovaný záznam neexistuje.';
  if (status >= 500) return 'Chyba serveru. Zkuste to později.';
  return 'Požadavek se nezdařil.';
}
