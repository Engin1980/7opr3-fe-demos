import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { environment } from '../../environments/environment';
import { clearJwtCookie, makeJwt, setJwtCookie } from '../testing/jwt';
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';

const notify = vi.fn();

function setup() {
  notify.mockReset();
  TestBed.configureTestingModule({
    providers: [
      provideHttpClient(),
      provideHttpClientTesting(),
      provideRouter([]),
      { provide: NotificationService, useValue: { notify } },
    ],
  });
  const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  return {
    auth: TestBed.inject(AuthService),
    backend: TestBed.inject(HttpTestingController),
    navigate,
  };
}

describe('AuthService', () => {
  afterEach(() => {
    vi.useRealTimers();
    clearJwtCookie();
  });

  it('obnoví přihlášení z platné cookie s JWT', () => {
    setJwtCookie(makeJwt('alice', 600));
    const { auth } = setup();
    expect(auth.user()?.login).toBe('alice');
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('expirovaná cookie neznamená přihlášení', () => {
    setJwtCookie(makeJwt('alice', -10));
    const { auth } = setup();
    expect(auth.isAuthenticated()).toBe(false);
  });

  it('přihlášení uloží uživatele, odhlášení ho zruší, zavolá backend a přesměruje na /login', () => {
    const { auth, backend, navigate } = setup();
    const expiresAt = new Date(Date.now() + 600_000).toISOString();

    auth.login({ login: 'demo', password: 'demo' }).subscribe();
    const login = backend.expectOne(`${environment.apiUrl}/api/auth/login`);
    expect(login.request.body).toEqual({ login: 'demo', password: 'demo' });
    login.flush({ login: 'demo', expiresAt });
    expect(auth.user()?.login).toBe('demo');

    auth.logout().subscribe();
    backend.expectOne(`${environment.apiUrl}/api/auth/logout`).flush(null);
    expect(auth.isAuthenticated()).toBe(false);
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });

  it('po expiraci JWT se uživatel sám odhlásí a dostane upozornění', () => {
    vi.useFakeTimers();
    setJwtCookie(makeJwt('alice', 60));
    const { auth, navigate } = setup();
    expect(auth.isAuthenticated()).toBe(true);

    vi.advanceTimersByTime(59_000);
    expect(auth.isAuthenticated()).toBe(true);

    vi.advanceTimersByTime(2_000);
    expect(auth.isAuthenticated()).toBe(false);
    expect(notify).toHaveBeenCalledWith('warning', expect.stringContaining('Platnost přihlášení vypršela'));
    expect(navigate).toHaveBeenCalledWith(['/login'], expect.anything());
  });

  it('odpověď 401 odhlásí uživatele, upozorní ho a smaže cookie přes backend', () => {
    setJwtCookie(makeJwt('alice', 600));
    const { auth, backend } = setup();

    auth.handleUnauthorized();

    expect(auth.isAuthenticated()).toBe(false);
    expect(notify).toHaveBeenCalledWith('warning', expect.stringContaining('Přihlášení není platné'));
    backend.expectOne(`${environment.apiUrl}/api/auth/logout`).flush(null);
  });

  it('401 bez přihlášeného uživatele nedělá nic', () => {
    const { auth, backend } = setup();
    auth.handleUnauthorized();
    expect(notify).not.toHaveBeenCalled();
    backend.expectNone(`${environment.apiUrl}/api/auth/logout`);
  });
});
