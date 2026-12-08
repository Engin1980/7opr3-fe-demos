import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';

/** Rám stránky: hlavička s názvem, přihlášeným uživatelem a odhlášením + obsah stránky. */
@Component({
  selector: 'app-layout',
  imports: [MatToolbarModule, MatButtonModule],
  template: `
    <mat-toolbar>
      <h1 class="title">{{ title() }}</h1>
      @if (userLogin(); as login) {
        <span>Přihlášen: {{ login }}</span>
        <button mat-stroked-button class="logout" type="button" (click)="logout.emit()">Odhlásit</button>
      }
    </mat-toolbar>
    <main class="content"><ng-content /></main>
  `,
  styles: `
    .title { flex: 1; font-size: 1.25rem; margin: 0; font-weight: 500; }
    mat-toolbar {
      gap: 16px;
      background: var(--mat-sys-primary);
      color: var(--mat-sys-on-primary);
    }
    .logout {
      --mat-button-outlined-label-text-color: var(--mat-sys-on-primary);
      --mat-button-outlined-outline-color: var(--mat-sys-on-primary);
    }
    span { font: var(--mat-sys-body-medium); }
    .content { max-width: 1024px; margin: 0 auto; padding: 24px; }
  `,
})
export class AppLayoutComponent {
  readonly title = input.required<string>();
  /** Login přihlášeného uživatele (null na přihlašovací stránce). */
  readonly userLogin = input<string | null>(null);
  readonly logout = output<void>();
}
