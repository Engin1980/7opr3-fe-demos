import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { DEFAULT_MOVIE_QUERY } from '../model/movie'
import { API, server } from '../test/server'
import { moviesApi, toListParams } from './moviesApi'

describe('toListParams', () => {
  it('použije názvy parametrů backendu (s pomlčkami)', () => {
    expect(
      toListParams({
        containsPattern: ' matrix ',
        sortColumn: 'rating',
        sortDirection: 'desc',
        pageIndex: 2,
        pageSize: 20,
      }),
    ).toEqual({
      'contains-pattern': 'matrix',
      'sort-column': 'rating',
      'sort-direction': 'desc',
      'page-index': 2,
      'page-size': 20,
    })
  })

  it('prázdné hledání se neposílá', () => {
    expect(toListParams(DEFAULT_MOVIE_QUERY)['contains-pattern']).toBeUndefined()
  })
})

describe('moviesApi.list', () => {
  it('pošle parametry v URL a vrátí stránku', async () => {
    let search = ''
    server.use(
      http.get(`${API}/api/movies`, ({ request }) => {
        search = new URL(request.url).search
        return HttpResponse.json({ items: [], pageIndex: 1, pageSize: 5, totalItems: 0, totalPages: 0 })
      }),
    )
    const page = await moviesApi.list({ ...DEFAULT_MOVIE_QUERY, containsPattern: 'the', pageIndex: 1, pageSize: 5 })
    expect(page.pageIndex).toBe(1)
    const params = new URLSearchParams(search)
    expect(params.get('contains-pattern')).toBe('the')
    expect(params.get('page-index')).toBe('1')
    expect(params.get('page-size')).toBe('5')
    expect(params.get('sort-column')).toBe('title')
    expect(params.get('sort-direction')).toBe('asc')
  })
})
