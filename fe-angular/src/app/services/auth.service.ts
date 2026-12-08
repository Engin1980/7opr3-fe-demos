import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, catchError, finalize, map, of, tap } from 'rxjs';
import { environment } from '../../environments/environment';
import { readCookie } from '../core/cookies';
import { decodeJwt } from '../core/jwt';
import { LoggerService } from '../core/logging/logger.service';
import { SKIP_UNAUTHORIZED_HANDLER } from '../interceptors/http-context';
import { AuthUser, LoginRequest, LoginResponse } from '../model/auth';
import { NotificationService } from './notification.service';

/**
 * Stav přihlášení celé aplikace. Odhlašuje i automaticky: po expiraci JWT (časovač) a při
 * jakékoli odpovědi 401 z backendu (to hlásí errorInterceptor).
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly logger = inject(LoggerService);
  private readonly notifications = inject(NotificationService);

  private readonly userSignal = signal<AuthUser | null>(this.readSessionFromCookie());
  private expiryTimer: ReturnType<typeof setTimeout> | null = null;

  readonly user = this.userSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.userSignal() !== null);

  constructor() {
    this.scheduleExpiry();
  }

  login(credentials: LoginRequest): Observable<void> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl}/api/auth/login`, credentials, {
        context: new HttpContext().set(SKIP_UNAUTHORIZED_HANDLER, true),
      })
      .pipe(
        tap((response) => {
          this.logger.info(`Přihlášen uživatel ${response.login}`);
          this.setUser({ login: response.login, expiresAt: new Date(response.expiresAt) });
        }),
        // výsledek přihlášení je jen úspěch/chyba (chyby jsou už ApiError z errorInterceptoru)
        map(() => undefined),
      );
  }

  /** Odhlásí na backendu (smaže cookie) a lokálně; i při chybě serveru uživatele odhlásí. */
  logout(): Observable<void> {
    return this.callLogout().pipe(
      finalize(() => {
        this.logger.info('Uživatel se odhlásil');
        this.clearSession();
        void this.router.navigate(['/login']);
      }),
    );
  }

  /** Volá errorInterceptor při odpovědi 401. */
  handleUnauthorized(): void {
    if (!this.userSignal()) {
      return;
    }
    this.logger.warn('Backend vrátil 401, uživatel je odhlášen');
    this.notifications.notify('warning', 'Přihlášení není platné. Přihlaste se prosím znovu.');
    this.expireSession();
    this.callLogout().subscribe(); // smaže případnou neplatnou cookie
  }

  private callLogout(): Observable<void> {
    return this.http
      .post<void>(`${environment.apiUrl}/api/auth/logout`, null, {
        context: new HttpContext().set(SKIP_UNAUTHORIZED_HANDLER, true),
      })
      .pipe(catchError(() => of(undefined)));
  }

  private setUser(user: AuthUser): void {
    this.userSignal.set(user);
    this.scheduleExpiry();
  }

  private clearSession(): void {
    this.userSignal.set(null);
    this.scheduleExpiry();
  }

  /** Lokální odhlášení z jiného důvodu než akce uživatele (expirace, 401): přesměruje na login. */
  private expireSession(): void {
    const returnUrl = this.router.url;
    this.clearSession();
    void this.router.navigate(['/login'], {
      queryParams: returnUrl && !returnUrl.startsWith('/login') ? { redirect: returnUrl } : {},
    });
  }

  private scheduleExpiry(): void {
    if (this.expiryTimer !== null) {
      clearTimeout(this.expiryTimer);
      this.expiryTimer = null;
    }
    const user = this.userSignal();
    if (!user) {
      return;
    }
    const remaining = Math.max(user.expiresAt.getTime() - Date.now(), 0);
    this.expiryTimer = setTimeout(() => {
      this.logger.info('JWT expiroval, uživatel je odhlášen');
      this.notifications.notify('warning', 'Platnost přihlášení vypršela. Přihlaste se prosím znovu.');
      this.expireSession();
    }, remaining);
  }

  /** Obnoví přihlášení z cookie s JWT (např. po obnovení stránky). */
  private readSessionFromCookie(): AuthUser | null {
    const token = readCookie(environment.jwtCookieName);
    const payload = token ? decodeJwt(token) : null;
    if (!payload || payload.exp * 1000 <= Date.now()) {
      return null;
    }
    return { login: payload.sub, expiresAt: new Date(payload.exp * 1000) };
  }
}
