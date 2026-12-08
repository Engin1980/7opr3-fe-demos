import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { readCookie } from '../core/cookies';

/**
 * Double submit cookie: prohlížeč sám přiloží cookie (withCredentials) a my přidáme stejný JWT
 * i do hlavičky Authorization. Backend požadavek přijme jen tehdy, když se obě hodnoty shodují.
 * Týká se pouze požadavků na náš backend.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  if (!req.url.startsWith(environment.apiUrl)) {
    return next(req);
  }
  const token = readCookie(environment.jwtCookieName);
  return next(
    req.clone({
      withCredentials: true,
      setHeaders: token ? { Authorization: `Bearer ${token}` } : {},
    }),
  );
};
