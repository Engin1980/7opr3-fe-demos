import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { moviesApi } from '../../api/moviesApi'
import type { MovieQuery } from '../../model/movie'
import { movieKeys } from './movieKeys'

/** Seznam filmů pro dané hledání, řazení a stránkování; při změně stránky zůstávají stará data. */
export function useMovies(query: MovieQuery) {
  return useQuery({
    queryKey: movieKeys.list(query),
    queryFn: () => moviesApi.list(query),
    placeholderData: keepPreviousData,
  })
}
