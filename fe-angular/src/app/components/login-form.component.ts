import { Component, inject, input, output } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { LoginRequest } from '../model/auth';
import { validationMessage } from '../core/validators';

@Component({
  selector: 'app-login-form',
  imports: [ReactiveFormsModule, MatCardModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <mat-card class="card">
      <mat-card-header><h2 class="heading">Přihlášení</h2></mat-card-header>
      <mat-card-content>
        <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
          <mat-form-field appearance="outline">
            <mat-label>Login</mat-label>
            <input matInput formControlName="login" autocomplete="username" />
            @if (form.controls.login.touched && form.controls.login.invalid) {
              <mat-error>Zadejte login.</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Heslo</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="current-password" />
            @if (form.controls.password.touched && form.controls.password.invalid) {
              <mat-error>Zadejte heslo.</mat-error>
            }
          </mat-form-field>
          @if (error(); as message) {
            <p role="alert" class="error">{{ message }}</p>
          }
          <button mat-flat-button type="submit" [disabled]="submitting()">
            {{ submitting() ? 'Přihlašuji…' : 'Přihlásit' }}
          </button>
        </form>
      </mat-card-content>
    </mat-card>
  `,
  styles: `
    .card { max-width: 360px; margin: 64px auto; padding: 16px; }
    .heading { margin: 8px 0 16px; }
    form { display: flex; flex-direction: column; gap: 4px; }
    .error { color: var(--mat-sys-error); margin: 0 0 12px; }
  `,
})
export class LoginFormComponent {
  private readonly fb = inject(NonNullableFormBuilder);

  readonly submitting = input(false);
  /** Obecná chyba přihlášení (např. špatné heslo). */
  readonly error = input<string | null>(null);
  readonly submitted = output<LoginRequest>();

  protected readonly form = this.fb.group({
    login: ['', Validators.required],
    password: ['', Validators.required],
  });

  protected submit(): void {
    if (this.submitting()) return;
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    const { login, password } = this.form.getRawValue();
    this.submitted.emit({ login: login.trim(), password });
  }

  protected message = validationMessage;
}
