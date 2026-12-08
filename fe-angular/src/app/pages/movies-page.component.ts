import { Component, computed, effect, inject, signal } from '@angular/core';
import { rxResource, takeUntilDestroyed, toObservable, toSignal } from '@angular/core/rxjs-interop';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { debounceTime, distinctUntilChanged } from 'rxjs';
import { AppLayoutComponent } from '../components/app-layout.component';
import { ConfirmDialogComponent, ConfirmDialogData } from '../components/confirm-dialog.component';
import {
  MovieFormDialogComponent,
  MovieFormDialogData,
} from '../components/movie-form-dialog.component';
import { MovieTableComponent, TableStatus } from '../components/movie-table.component';
import { PagerComponent } from '../components/pager.component';
import { SearchBoxComponent } from '../components/search-box.component';
import { errorMessage } from '../model/api-error';
import {
  Movie,
  MovieInput,
  MovieSortColumn,
  PAGE_SIZE_OPTIONS,
  Page,
} from '../model/movie';
import { parseMovieQuery } from '../model/movie-query';
import { AuthService } from '../services/auth.service';
import { MovieService } from '../services/movie.service';
import { NotificationService } from '../services/notification.service';

@Component({
  selector: 'app-movies-page',
  imports: [
    AppLayoutComponent,
    SearchBoxComponent,
    MovieTableComponent,
    PagerComponent,
    MatButtonModule,
    RouterLink,
  ],
  template: `
    <app-layout title="Filmy" [userLogin]="auth.user()?.login ?? null" (logout)="auth.logout().subscribe()">
      <div class="toolbar">
        <app-search-box label="Hledat v názvu" [(value)]="searchText" />
        <button mat-flat-button type="button" (click)="openForm(null)">Přidat film</button>
        <a routerLink="/counter">Counter</a>
      </div>

      <app-movie-table
        [status]="status()"
        [movies]="page()?.items ?? []"
        [errorMessage]="errorText()"
        [sort]="{ column: query().sortColumn, direction: query().sortDirection }"
        [refreshing]="movies.isLoading()"
        (retry)="movies.reload()"
        (sortChange)="changeSort($event)"
        (edit)="openForm($event)"
        (remove)="confirmDelete($event)"
      />

      @if (page(); as current) {
        <app-pager
          [pageIndex]="query().pageIndex"
          [pageSize]="query().pageSize"
          [totalItems]="current.totalItems"
          [pageSizeOptions]="pageSizeOptions"
          (pageChange)="update({ page: $event })"
          (pageSizeChange)="update({ size: $event, page: 0 })"
        />
      }
    </app-layout>
  `,
  styles: `
    .toolbar { display: flex; gap: 16px; align-items: center; margin-bottom: 16px; flex-wrap: wrap; }
  `,
})
export class MoviesPageComponent {
  protected readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly movieService = inject(MovieService);
  private readonly notifications = inject(NotificationService);
  private readonly dialog = inject(MatDialog);

  protected readonly pageSizeOptions = PAGE_SIZE_OPTIONS;

  // Hledání, řazení a stránkování žijí v URL (sdílitelný odkaz, funguje tlačítko Zpět)
  private readonly queryParams = toSignal(this.route.queryParamMap, { requireSync: true });
  protected readonly query = computed(() => parseMovieQuery(this.queryParams()));

  protected readonly movies = rxResource({
    params: () => this.query(),
    stream: ({ params }) => this.movieService.list(params),
  });

  /** Poslední načtená stránka: při změně stránky/hledání zůstává vidět, než dorazí nová. */
  protected readonly page = signal<Page<Movie> | null>(null);

  protected readonly status = computed<TableStatus>(() =>
    this.page() ? 'ready' : this.movies.error() ? 'error' : 'loading',
  );
  protected readonly errorText = computed(() =>
    this.movies.error() ? errorMessage(this.movies.error()) : undefined,
  );

  // Pole hledání je lokální a po krátké pauze v psaní se propíše do URL
  protected readonly searchText = signal(this.query().containsPattern);

  constructor() {
    effect(() => {
      const loaded = this.movies.value();
      if (loaded) this.page.set(loaded);
    });

    toObservable(this.searchText)
      .pipe(debounceTime(300), distinctUntilChanged(), takeUntilDestroyed())
      .subscribe((text) => {
        if (text !== this.query().containsPattern) {
          this.update({ q: text || null, page: 0 }, true);
        }
      });

    // Po smazání poslední položky na poslední stránce se vrátíme na existující stránku
    effect(() => {
      const loaded = this.movies.value();
      if (loaded && loaded.items.length === 0 && this.query().pageIndex > 0 && loaded.totalPages > 0) {
        this.update({ page: loaded.totalPages - 1 }, true);
      }
    });
  }

  /** Změní parametry v URL (ostatní zůstanou); null parametr odstraní. */
  protected update(params: Record<string, string | number | null>, replaceUrl = false): void {
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: params,
      queryParamsHandling: 'merge',
      replaceUrl,
    });
  }

  protected changeSort(sort: { column: MovieSortColumn; direction: 'asc' | 'desc' }): void {
    this.update({ sort: sort.column, dir: sort.direction, page: 0 });
  }

  protected openForm(movie: Movie | null): void {
    const data: MovieFormDialogData = {
      movie,
      save: (input: MovieInput) =>
        movie ? this.movieService.update(movie.id, input) : this.movieService.create(input),
    };
    this.dialog
      .open(MovieFormDialogComponent, { data, width: '420px' })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) {
          this.notifications.notify('success', movie ? 'Film byl upraven.' : 'Film byl přidán.');
          this.movies.reload();
        }
      });
  }

  protected confirmDelete(movie: Movie): void {
    const data: ConfirmDialogData = {
      title: 'Smazat film',
      message: `Opravdu chcete smazat film „${movie.title}“? Tuto akci nelze vrátit.`,
      confirmLabel: 'Smazat',
      cancelLabel: 'Zrušit',
    };
    this.dialog
      .open(ConfirmDialogComponent, { data })
      .afterClosed()
      .subscribe((confirmed) => {
        if (!confirmed) return;
        this.movieService.remove(movie.id).subscribe({
          next: () => {
            this.notifications.notify('success', `Film „${movie.title}“ byl smazán.`);
            this.movies.reload();
          },
          error: (error: unknown) => this.notifications.notify('error', errorMessage(error)),
        });
      });
  }
}
