import { Component, input, model } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

@Component({
  selector: 'app-search-box',
  imports: [FormsModule, MatFormFieldModule, MatInputModule],
  template: `
    <mat-form-field appearance="outline" subscriptSizing="dynamic">
      <mat-label>{{ label() }}</mat-label>
      <input matInput type="search" [ngModel]="value()" (ngModelChange)="value.set($event)" />
    </mat-form-field>
  `,
})
export class SearchBoxComponent {
  readonly label = input.required<string>();
  /** Obousměrná vazba: [(value)]. */
  readonly value = model('');
}
