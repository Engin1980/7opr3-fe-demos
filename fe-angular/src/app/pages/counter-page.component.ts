import { Component, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { AppLayoutComponent } from '../components/app-layout.component';

/** Jednoduchý čítač: číslo je lokální signál, stránka nevolá backend. */
@Component({
  selector: 'app-counter-page',
  imports: [AppLayoutComponent, MatButtonModule, RouterLink],
  template: `
    <app-layout title="Counter">
      <p>Aktuální hodnota: <strong data-testid="counter-value">{{ count() }}</strong></p>
      <button mat-flat-button type="button" (click)="increment()">Zvýšit o 1</button>
      <p><a routerLink="/movies">Zpět na filmy</a></p>
    </app-layout>
  `,
})
export class CounterPageComponent {
  protected readonly count = signal(0);

  protected increment(): void {
    this.count.update((n) => n + 1);
  }
}
