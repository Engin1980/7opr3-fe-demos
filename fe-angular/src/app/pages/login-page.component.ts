import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AppLayoutComponent } from '../components/app-layout.component';
import { LoginFormComponent } from '../components/login-form.component';
import { errorMessage } from '../model/api-error';
import { LoginRequest } from '../model/auth';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-login-page',
  imports: [AppLayoutComponent, LoginFormComponent],
  template: `
    <app-layout title="Filmy">
      <app-login-form [submitting]="submitting()" [error]="error()" (submitted)="login($event)" />
    </app-layout>
  `,
})
export class LoginPageComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly submitting = signal(false);
  protected readonly error = signal<string | null>(null);

  protected login(credentials: LoginRequest): void {
    this.submitting.set(true);
    this.error.set(null);
    this.auth.login(credentials).subscribe({
      next: () => {
        // návrat na stránku, ze které byl uživatel přesměrován, jinak na seznam filmů
        const redirect = this.route.snapshot.queryParamMap.get('redirect');
        // povolíme jen relativní cesty v rámci aplikace (ochrana proti open redirect)
        const safe = redirect && redirect.startsWith('/') && !redirect.startsWith('//');
        void this.router.navigateByUrl(safe ? redirect : '/movies');
      },
      error: (err: unknown) => {
        this.submitting.set(false);
        this.error.set(errorMessage(err));
      },
    });
  }
}
