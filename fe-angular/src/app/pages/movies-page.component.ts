import { Component, inject } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { DEFAULT_MOVIE_QUERY } from '../model/movie';
import { AuthService } from '../services/auth.service';
import { MovieService } from '../services/movie.service';

/** DOČASNÁ chráněná stránka z kroku A3 (v A4 ji nahradí seznam filmů s Material komponentami). */
@Component({
  selector: 'app-movies-page',
  template: `
    <h1>Filmy</h1>
    <p>Přihlášen: {{ auth.user()?.login }}</p>
    <button type="button" (click)="auth.logout().subscribe()">Odhlásit</button>
    @if (movies.isLoading()) {
      <p>Načítání…</p>
    }
    @if (movies.error(); as error) {
      <p role="alert">{{ error.message }}</p>
    }
    <ul>
      @for (m of movies.value()?.items; track m.id) {
        <li>{{ m.title }} ({{ m.releaseYear }}) – {{ m.rating }}/5</li>
      }
    </ul>
    <p>Celkem: {{ movies.value()?.totalItems }}</p>
  `,
})
export class MoviesPageComponent {
  protected readonly auth = inject(AuthService);
  private readonly movieService = inject(MovieService);

  protected readonly movies = rxResource({
    stream: () => this.movieService.list(DEFAULT_MOVIE_QUERY),
  });
}
