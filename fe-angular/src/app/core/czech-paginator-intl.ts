import { Injectable } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';

/** České popisky stránkování (výchozí jsou anglické). */
@Injectable()
export class CzechPaginatorIntl extends MatPaginatorIntl {
  override itemsPerPageLabel = 'Na stránku';
  override nextPageLabel = 'Další';
  override previousPageLabel = 'Předchozí';
  override firstPageLabel = 'První stránka';
  override lastPageLabel = 'Poslední stránka';
  override getRangeLabel = (page: number, pageSize: number, length: number): string => {
    if (length === 0) return `0 z 0`;
    const start = page * pageSize;
    return `${start + 1}–${Math.min(start + pageSize, length)} z ${length}`;
  };
}
