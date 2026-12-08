import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { errorMessage } from '../model/api-error';
import { AuthService } from '../services/auth.service';

/** DOČASNÉ minimální přihlášení z kroku A2 (v A4 ho nahradí stránka s Material komponentami). */
@Component({
  selector: 'app-login-page',
  imports: [FormsModule],
  template: `
    <form (ngSubmit)="submit()">
      <h1>Přihlášení</h1>
      <label>Login <input name="login" [(ngModel)]="login" /></label>
      <label>Heslo <input name="password" type="password" [(ngModel)]="password" /></label>
      <button type="submit">Přihlásit</button>
      @if (error()) {
        <p role="alert">{{ error() }}</p>
      }
    </form>
  `,
})
export class LoginPageComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  login = '';
  password = '';
  readonly error = signal<string | null>(null);

  submit(): void {
    this.error.set(null);
    this.auth.login({ login: this.login, password: this.password }).subscribe({
      next: () => {
        const redirect = this.route.snapshot.queryParamMap.get('redirect');
        // povolíme jen relativní cesty v rámci aplikace (ochrana proti open redirect)
        const safe = redirect && redirect.startsWith('/') && !redirect.startsWith('//');
        void this.router.navigateByUrl(safe ? redirect : '/movies');
      },
      error: (err: unknown) => this.error.set(errorMessage(err)),
    });
  }
}
