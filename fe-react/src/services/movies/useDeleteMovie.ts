import { useMutation, useQueryClient } from '@tanstack/react-query'
import { moviesApi } from '../../api/moviesApi'
import { movieKeys } from './movieKeys'

export function useDeleteMovie() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: number) => moviesApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: movieKeys.all }),
  })
}
