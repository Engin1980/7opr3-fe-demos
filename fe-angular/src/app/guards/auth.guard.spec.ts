import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree, provideRouter } from '@angular/router';
import { describe, expect, it } from 'vitest';
import { AuthService } from '../services/auth.service';
import { authGuard, guestGuard } from './auth.guard';

function run(guard: typeof authGuard, authenticated: boolean, url = '/movies?q=a') {
  TestBed.configureTestingModule({
    providers: [provideRouter([]), { provide: AuthService, useValue: { isAuthenticated: () => authenticated } }],
  });
  const result = TestBed.runInInjectionContext(() =>
    guard({} as ActivatedRouteSnapshot, { url } as RouterStateSnapshot),
  );
  return { result, router: TestBed.inject(Router) };
}

describe('authGuard', () => {
  it('přihlášený projde', () => {
    expect(run(authGuard, true).result).toBe(true);
  });

  it('nepřihlášený je přesměrován na /login s návratem na původní adresu', () => {
    const { result, router } = run(authGuard, false);
    expect(result).toBeInstanceOf(UrlTree);
    expect(router.serializeUrl(result as UrlTree)).toBe('/login?redirect=%2Fmovies%3Fq%3Da');
  });
});

describe('guestGuard', () => {
  it('nepřihlášený smí na přihlášení', () => {
    expect(run(guestGuard, false).result).toBe(true);
  });

  it('přihlášený je přesměrován na seznam filmů', () => {
    const { result, router } = run(guestGuard, true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/movies');
  });
});
