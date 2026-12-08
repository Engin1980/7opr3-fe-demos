import type { MovieQuery } from '../../model/movie'

/** Klíče cache; invalidace `movieKeys.all` zneplatní všechny seznamy filmů. */
export const movieKeys = {
  all: ['movies'] as const,
  list: (query: MovieQuery) => [...movieKeys.all, 'list', query] as const,
}
