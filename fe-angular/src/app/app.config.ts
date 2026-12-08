import { provideHttpClient, withInterceptors } from '@angular/common/http';
import {
  ApplicationConfig,
  ErrorHandler,
  provideBrowserGlobalErrorListeners,
} from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { CzechPaginatorIntl } from './core/czech-paginator-intl';
import { GlobalErrorHandler } from './core/global-error-handler';
import { authInterceptor } from './interceptors/auth.interceptor';
import { errorInterceptor } from './interceptors/error.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    { provide: ErrorHandler, useClass: GlobalErrorHandler },
    { provide: MatPaginatorIntl, useClass: CzechPaginatorIntl },
    provideRouter(routes),
    // pořadí: nejdřív se doplní autorizace, odpověď pak zpracuje errorInterceptor
    provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
  ],
};
