import type { Movie, MovieInput, MovieQuery, Page } from '../model/movie'
import { request } from './httpClient'

/** Převod parametrů seznamu na názvy parametrů backendu (s pomlčkami). */
export function toListParams(query: MovieQuery) {
  return {
    'contains-pattern': query.containsPattern.trim() || undefined,
    'sort-column': query.sortColumn,
    'sort-direction': query.sortDirection,
    'page-index': query.pageIndex,
    'page-size': query.pageSize,
  }
}

export const moviesApi = {
  list: (query: MovieQuery) => request<Page<Movie>>('/api/movies', { query: toListParams(query) }),

  create: (input: MovieInput) => request<Movie>('/api/movies', { method: 'POST', body: input }),

  update: (id: number, input: MovieInput) =>
    request<Movie>(`/api/movies/${id}`, { method: 'PUT', body: input }),

  remove: (id: number) => request<void>(`/api/movies/${id}`, { method: 'DELETE' }),
}
