import { renderHook, waitFor, act } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { DEFAULT_MOVIE_QUERY, type Movie } from '../../model/movie'
import { AppProviders } from '../../test/providers'
import { API, server } from '../../test/server'
import { useDeleteMovie } from './useDeleteMovie'
import { useMovies } from './useMovies'
import { useSaveMovie } from './useSaveMovie'

const movie: Movie = {
  id: 1,
  title: 'Alien',
  releaseYear: 1979,
  addedAt: '2026-01-01',
  addedByLogin: 'demo',
  rating: 4,
}
const page = (items: Movie[]) => ({ items, pageIndex: 0, pageSize: 10, totalItems: items.length, totalPages: 1 })

describe('movie hooks', () => {
  it('useMovies načte stránku filmů', async () => {
    server.use(http.get(`${API}/api/movies`, () => HttpResponse.json(page([movie]))))
    const { result } = renderHook(() => useMovies(DEFAULT_MOVIE_QUERY), { wrapper: AppProviders })
    await waitFor(() => expect(result.current.isSuccess).toBe(true))
    expect(result.current.data?.items[0].title).toBe('Alien')
  })

  it('useSaveMovie bez id volá POST, s id volá PUT', async () => {
    const calls: string[] = []
    server.use(
      http.post(`${API}/api/movies`, () => {
        calls.push('POST')
        return HttpResponse.json(movie, { status: 201 })
      }),
      http.put(`${API}/api/movies/1`, () => {
        calls.push('PUT')
        return HttpResponse.json(movie)
      }),
    )
    const { result } = renderHook(() => useSaveMovie(), { wrapper: AppProviders })
    const input = { title: 'Alien', releaseYear: 1979, rating: 4 }

    await act(() => result.current.mutateAsync({ input }))
    await act(() => result.current.mutateAsync({ id: 1, input }))

    expect(calls).toEqual(['POST', 'PUT'])
  })

  it('po úspěšném smazání se seznam načte znovu (invalidace cache)', async () => {
    let listCalls = 0
    server.use(
      http.get(`${API}/api/movies`, () => {
        listCalls++
        return HttpResponse.json(page([movie]))
      }),
      http.delete(`${API}/api/movies/1`, () => new HttpResponse(null, { status: 204 })),
    )
    const { result } = renderHook(() => ({ list: useMovies(DEFAULT_MOVIE_QUERY), del: useDeleteMovie() }), {
      wrapper: AppProviders,
    })
    await waitFor(() => expect(result.current.list.isSuccess).toBe(true))
    expect(listCalls).toBe(1)

    await act(() => result.current.del.mutateAsync(1))

    await waitFor(() => expect(listCalls).toBe(2))
  })
})
