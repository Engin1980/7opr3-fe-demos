import { Component, inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

/** DOČASNÁ chráněná stránka z kroku A2 (v A3/A4 ji nahradí seznam filmů). */
@Component({
  selector: 'app-movies-page',
  template: `
    <h1>Filmy</h1>
    <p>Přihlášen: {{ auth.user()?.login }}, platnost do {{ auth.user()?.expiresAt?.toLocaleTimeString() }}</p>
    <button type="button" (click)="auth.logout().subscribe()">Odhlásit</button>
  `,
})
export class MoviesPageComponent {
  protected readonly auth = inject(AuthService);
}
