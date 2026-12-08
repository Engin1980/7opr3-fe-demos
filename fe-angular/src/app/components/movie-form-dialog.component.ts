import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { Observable } from 'rxjs';
import { integerValidator, validationMessage } from '../core/validators';
import { ApiError, errorMessage } from '../model/api-error';
import { Movie, MovieInput } from '../model/movie';

export interface MovieFormDialogData {
  /** null = přidání nového filmu, jinak editace daného filmu (stejný formulář). */
  movie: Movie | null;
  /** Uložení provádí volající (stránka); dialog jen zobrazí průběh a chyby. */
  save: (input: MovieInput) => Observable<unknown>;
}

/** Jeden formulář pro přidání i úpravu filmu. Zavře se s true, když se uložení povedlo. */
@Component({
  selector: 'app-movie-form-dialog',
  imports: [ReactiveFormsModule, MatDialogModule, MatFormFieldModule, MatInputModule, MatButtonModule],
  template: `
    <h2 mat-dialog-title>{{ data.movie ? 'Upravit film' : 'Přidat film' }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
      <mat-dialog-content>
        <mat-form-field appearance="outline">
          <mat-label>Název</mat-label>
          <input matInput formControlName="title" cdkFocusInitial />
          @if (form.controls.title.touched && form.controls.title.invalid) {
            <mat-error>{{ message(form.controls.title, 'Název') }}</mat-error>
          }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Rok vydání</mat-label>
          <input matInput type="number" formControlName="releaseYear" />
          @if (form.controls.releaseYear.touched && form.controls.releaseYear.invalid) {
            <mat-error>{{ message(form.controls.releaseYear, 'Rok') }}</mat-error>
          }
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Hodnocení (0–5)</mat-label>
          <input matInput type="number" formControlName="rating" />
          @if (form.controls.rating.touched && form.controls.rating.invalid) {
            <mat-error>{{ message(form.controls.rating, 'Hodnocení') }}</mat-error>
          }
        </mat-form-field>
        @if (formError(); as error) {
          <p role="alert" class="error">{{ error }}</p>
        }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" [mat-dialog-close]="false">Zrušit</button>
        <button mat-flat-button type="submit" [disabled]="submitting()">
          {{ submitting() ? 'Ukládám…' : 'Uložit' }}
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `
    mat-dialog-content { display: flex; flex-direction: column; padding-top: 8px; }
    .error { color: var(--mat-sys-error); margin: 0; }
  `,
})
export class MovieFormDialogComponent {
  protected readonly data = inject<MovieFormDialogData>(MAT_DIALOG_DATA);
  private readonly dialogRef = inject<MatDialogRef<MovieFormDialogComponent, boolean>>(MatDialogRef);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly submitting = signal(false);
  protected readonly formError = signal<string | null>(null);
  protected readonly message = validationMessage;

  protected readonly form = this.fb.group({
    title: [this.data.movie?.title ?? '', [Validators.required, Validators.maxLength(200)]],
    releaseYear: [
      (this.data.movie?.releaseYear ?? new Date().getFullYear()) as number | null,
      [Validators.required, integerValidator, Validators.min(1888), Validators.max(2100)],
    ],
    rating: [
      (this.data.movie?.rating ?? 3) as number | null,
      [Validators.required, integerValidator, Validators.min(0), Validators.max(5)],
    ],
  });

  protected submit(): void {
    if (this.submitting()) return; // ochrana proti dvojímu odeslání
    this.form.markAllAsTouched();
    if (this.form.invalid) return;

    const value = this.form.getRawValue();
    this.submitting.set(true);
    this.formError.set(null);
    this.data
      .save({
        title: value.title.trim(),
        releaseYear: Number(value.releaseYear),
        rating: Number(value.rating),
      })
      .subscribe({
        next: () => this.dialogRef.close(true),
        error: (error: unknown) => {
          this.submitting.set(false);
          this.showError(error);
        },
      });
  }

  /** Chyby polí z backendu (400) se zobrazí u polí, ostatní chyby jako obecná hláška. */
  private showError(error: unknown): void {
    if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) {
      for (const [field, text] of Object.entries(error.fieldErrors)) {
        const control = this.form.get(field);
        control?.setErrors({ server: text });
        control?.markAsTouched();
      }
    } else {
      this.formError.set(errorMessage(error));
    }
  }
}
