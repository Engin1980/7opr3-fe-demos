import { Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { Movie, MovieSortColumn, SortDirection } from '../model/movie';

export type TableStatus = 'loading' | 'error' | 'ready';

/** Tabulka filmů se stavy načítání, chyby a prázdného seznamu; řazení je na serveru. */
@Component({
  selector: 'app-movie-table',
  imports: [MatTableModule, MatSortModule, MatButtonModule, MatProgressSpinnerModule],
  template: `
    @switch (status()) {
      @case ('loading') {
        <div class="state" role="status"><mat-spinner diameter="40" aria-label="Načítání" /></div>
      }
      @case ('error') {
        <div class="state" role="alert">
          <p class="error">{{ errorMessage() ?? 'Seznam se nepodařilo načíst.' }}</p>
          <button mat-stroked-button type="button" (click)="retry.emit()">Zkusit znovu</button>
        </div>
      }
      @default {
        <div class="wrap mat-elevation-z1" [attr.aria-busy]="refreshing()" [class.refreshing]="refreshing()">
          <table
            mat-table
            [dataSource]="movies()"
            matSort
            matSortDisableClear
            [matSortActive]="sort().column"
            [matSortDirection]="sort().direction"
            (matSortChange)="sortChanged($event)"
          >
            <ng-container matColumnDef="title">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Název</th>
              <td mat-cell *matCellDef="let m">{{ m.title }}</td>
            </ng-container>
            <ng-container matColumnDef="releaseYear">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Rok</th>
              <td mat-cell *matCellDef="let m">{{ m.releaseYear }}</td>
            </ng-container>
            <ng-container matColumnDef="rating">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Hodnocení</th>
              <td mat-cell *matCellDef="let m">{{ m.rating }} / 5</td>
            </ng-container>
            <ng-container matColumnDef="addedAt">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Přidáno</th>
              <td mat-cell *matCellDef="let m">{{ m.addedAt }}</td>
            </ng-container>
            <ng-container matColumnDef="addedBy">
              <th mat-header-cell *matHeaderCellDef mat-sort-header>Přidal</th>
              <td mat-cell *matCellDef="let m">{{ m.addedByLogin }}</td>
            </ng-container>
            <ng-container matColumnDef="actions">
              <th mat-header-cell *matHeaderCellDef>Akce</th>
              <td mat-cell *matCellDef="let m" class="actions">
                <button mat-button type="button" [attr.aria-label]="'Upravit ' + m.title" (click)="edit.emit(m)">
                  Upravit
                </button>
                <button
                  mat-button
                  type="button"
                  class="danger"
                  [attr.aria-label]="'Smazat ' + m.title"
                  (click)="remove.emit(m)"
                >
                  Smazat
                </button>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="columns"></tr>
            <tr mat-row *matRowDef="let row; columns: columns"></tr>
            <tr class="mat-row" *matNoDataRow>
              <td class="empty" [attr.colspan]="columns.length">Žádné filmy neodpovídají hledání.</td>
            </tr>
          </table>
        </div>
      }
    }
  `,
  styles: `
    .wrap { overflow-x: auto; border-radius: 12px; }
    .refreshing { opacity: 0.6; }
    table { width: 100%; }
    .state { padding: 32px; text-align: center; }
    .error { color: var(--mat-sys-error); }
    .empty { padding: 32px; text-align: center; }
    .actions { white-space: nowrap; }
    .danger { --mat-button-text-label-text-color: var(--mat-sys-error); }
  `,
})
export class MovieTableComponent {
  readonly status = input.required<TableStatus>();
  readonly movies = input.required<Movie[]>();
  readonly errorMessage = input<string | undefined>();
  readonly sort = input.required<{ column: MovieSortColumn; direction: SortDirection }>();
  /** Probíhá načítání další stránky nebo nového hledání (stará data jsou zatím vidět). */
  readonly refreshing = input(false);

  readonly sortChange = output<{ column: MovieSortColumn; direction: SortDirection }>();
  readonly edit = output<Movie>();
  readonly remove = output<Movie>();
  readonly retry = output<void>();

  protected readonly columns = ['title', 'releaseYear', 'rating', 'addedAt', 'addedBy', 'actions'];

  protected sortChanged(event: Sort): void {
    if (event.direction) {
      this.sortChange.emit({
        column: event.active as MovieSortColumn,
        direction: event.direction,
      });
    }
  }
}
