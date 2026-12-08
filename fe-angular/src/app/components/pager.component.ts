import { Component, input, output } from '@angular/core';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';

/** Stránkování (číslováno od 0 stejně jako backend i MatPaginator). */
@Component({
  selector: 'app-pager',
  imports: [MatPaginatorModule],
  template: `
    <mat-paginator
      [length]="totalItems()"
      [pageIndex]="pageIndex()"
      [pageSize]="pageSize()"
      [pageSizeOptions]="pageSizeOptions()"
      (page)="changed($event)"
      aria-label="Stránkování"
    />
  `,
})
export class PagerComponent {
  readonly pageIndex = input.required<number>();
  readonly pageSize = input.required<number>();
  readonly totalItems = input.required<number>();
  readonly pageSizeOptions = input.required<readonly number[]>();

  readonly pageChange = output<number>();
  readonly pageSizeChange = output<number>();

  protected changed(event: PageEvent): void {
    if (event.pageSize !== this.pageSize()) {
      this.pageSizeChange.emit(event.pageSize);
    } else {
      this.pageChange.emit(event.pageIndex);
    }
  }
}
