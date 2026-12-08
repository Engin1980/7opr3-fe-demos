import { HttpClient, HttpContext, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { environment } from '../../environments/environment';
import { ApiError } from '../model/api-error';
import { AuthService } from '../services/auth.service';
import { clearJwtCookie, makeJwt, setJwtCookie } from '../testing/jwt';
import { authInterceptor } from './auth.interceptor';
import { errorInterceptor } from './error.interceptor';
import { SKIP_UNAUTHORIZED_HANDLER } from './http-context';

const url = `${environment.apiUrl}/api/ping`;

describe('interceptory', () => {
  let http: HttpClient;
  let backend: HttpTestingController;
  const handleUnauthorized = vi.fn();

  beforeEach(() => {
    handleUnauthorized.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
        { provide: AuthService, useValue: { handleUnauthorized } },
      ],
    });
    http = TestBed.inject(HttpClient);
    backend = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    backend.verify();
    clearJwtCookie();
  });

  describe('authInterceptor (double submit cookie)', () => {
    it('JWT z cookie pošle v hlavičce Authorization a zapne withCredentials', () => {
      const token = makeJwt('demo', 60);
      setJwtCookie(token);

      http.get(url).subscribe();

      const req = backend.expectOne(url);
      expect(req.request.headers.get('Authorization')).toBe(`Bearer ${token}`);
      expect(req.request.withCredentials).toBe(true);
      req.flush({});
    });

    it('bez cookie nepošle hlavičku Authorization', () => {
      http.get(url).subscribe();
      const req = backend.expectOne(url);
      expect(req.request.headers.has('Authorization')).toBe(false);
      req.flush({});
    });

    it('cizí adresy nedostanou token', () => {
      setJwtCookie(makeJwt('demo', 60));
      http.get('https://jina-domena.example/api').subscribe();
      const req = backend.expectOne('https://jina-domena.example/api');
      expect(req.request.headers.has('Authorization')).toBe(false);
      expect(req.request.withCredentials).toBe(false);
      req.flush({});
    });
  });

  describe('errorInterceptor', () => {
    function failWith(status: number, body: object | string): Promise<unknown> {
      const result = new Promise<unknown>((resolve) => {
        http.get(url).subscribe({ error: resolve });
      });
      backend.expectOne(url).flush(body, { status, statusText: 'x' });
      return result;
    }

    it('validační chyba 400 se převede na ApiError s chybami polí', async () => {
      const error = await failWith(400, {
        code: 'VALIDATION_ERROR',
        message: 'Neplatna data',
        fieldErrors: { title: 'povinné' },
      });
      expect(error).toBeInstanceOf(ApiError);
      expect(error).toMatchObject({ status: 400, code: 'VALIDATION_ERROR', fieldErrors: { title: 'povinné' } });
    });

    it('odpověď bez JSON těla dostane výchozí zprávu', async () => {
      const error = (await failWith(503, 'boom')) as ApiError;
      expect(error).toMatchObject({ status: 503, code: 'HTTP_503' });
      expect(error.message).toMatch(/server/i);
    });

    it('síťová chyba je ApiError se statusem 0', async () => {
      const result = new Promise<unknown>((resolve) => http.get(url).subscribe({ error: resolve }));
      backend.expectOne(url).error(new ProgressEvent('error'));
      const error = await result;
      expect(error).toBeInstanceOf(ApiError);
      expect(error).toMatchObject({ status: 0, code: 'NETWORK_ERROR' });
    });

    it('odpověď 401 zavolá odhlášení', async () => {
      await failWith(401, { code: 'UNAUTHORIZED', message: 'x' });
      expect(handleUnauthorized).toHaveBeenCalledOnce();
    });

    it('401 u přihlášení/odhlášení (SKIP_UNAUTHORIZED_HANDLER) odhlášení nespustí', async () => {
      const context = new HttpContext().set(SKIP_UNAUTHORIZED_HANDLER, true);
      const result = new Promise<unknown>((resolve) => http.get(url, { context }).subscribe({ error: resolve }));
      backend.expectOne(url).flush({ code: 'BAD_CREDENTIALS', message: 'x' }, { status: 401, statusText: 'x' });
      await result;
      expect(handleUnauthorized).not.toHaveBeenCalled();
    });
  });
});
