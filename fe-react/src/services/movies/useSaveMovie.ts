import { useMutation, useQueryClient } from '@tanstack/react-query'
import { moviesApi } from '../../api/moviesApi'
import type { MovieInput } from '../../model/movie'
import { movieKeys } from './movieKeys'

export interface SaveMovieVariables {
  /** Bez id se film přidá, s id se upraví – formulář je pro obojí stejný. */
  id?: number
  input: MovieInput
}

export function useSaveMovie() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: ({ id, input }: SaveMovieVariables) =>
      id === undefined ? moviesApi.create(input) : moviesApi.update(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: movieKeys.all }),
  })
}
