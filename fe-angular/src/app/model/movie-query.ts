import { ParamMap } from '@angular/router';
import {
  DEFAULT_MOVIE_QUERY,
  MOVIE_SORT_COLUMNS,
  MovieQuery,
  PAGE_SIZE_OPTIONS,
} from './movie';

/**
 * Parametry seznamu v URL: ?q=&sort=&dir=&page=&size=. Chybějící nebo neplatné hodnoty se nahradí
 * výchozími (uživatel může URL ručně upravit).
 */
export function parseMovieQuery(params: ParamMap): MovieQuery {
  const page = Number(params.get('page'));
  const size = Number(params.get('size'));
  return {
    containsPattern: params.get('q') ?? DEFAULT_MOVIE_QUERY.containsPattern,
    sortColumn:
      MOVIE_SORT_COLUMNS.find((c) => c === params.get('sort')) ?? DEFAULT_MOVIE_QUERY.sortColumn,
    sortDirection: params.get('dir') === 'desc' ? 'desc' : 'asc',
    pageIndex: Number.isInteger(page) && page > 0 ? page : DEFAULT_MOVIE_QUERY.pageIndex,
    pageSize: PAGE_SIZE_OPTIONS.find((n) => n === size) ?? DEFAULT_MOVIE_QUERY.pageSize,
  };
}
