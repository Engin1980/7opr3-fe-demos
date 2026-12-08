export interface Movie {
  id: number;
  title: string;
  releaseYear: number;
  /** Datum přidání (ISO yyyy-MM-dd). */
  addedAt: string;
  addedByLogin: string;
  /** Hodnocení 0-5. */
  rating: number;
}

/** Data formuláře pro přidání i editaci filmu. */
export interface MovieInput {
  title: string;
  releaseYear: number;
  rating: number;
}

/** Sloupce, podle kterých backend umí řadit (sort-column). */
export const MOVIE_SORT_COLUMNS = ['title', 'releaseYear', 'addedAt', 'addedBy', 'rating'] as const;
export type MovieSortColumn = (typeof MOVIE_SORT_COLUMNS)[number];

export type SortDirection = 'asc' | 'desc';

/** Parametry seznamu filmů (hledání, řazení, stránkování). */
export interface MovieQuery {
  containsPattern: string;
  sortColumn: MovieSortColumn;
  sortDirection: SortDirection;
  /** Číslováno od 0. */
  pageIndex: number;
  pageSize: number;
}

export const DEFAULT_MOVIE_QUERY: MovieQuery = {
  containsPattern: '',
  sortColumn: 'title',
  sortDirection: 'asc',
  pageIndex: 0,
  pageSize: 10,
};

export const PAGE_SIZE_OPTIONS = [5, 10, 20, 50] as const;

export interface Page<T> {
  items: T[];
  pageIndex: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
}
