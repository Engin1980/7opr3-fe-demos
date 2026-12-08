import { http, HttpResponse } from 'msw'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '../model/apiError'
import { API, server } from '../test/server'
import { makeJwt, setJwtCookie } from '../test/jwt'
import { request, setUnauthorizedHandler } from './httpClient'

afterEach(() => setUnauthorizedHandler(null))

describe('request – double submit cookie', () => {
  it('JWT z cookie posílá v hlavičce Authorization a zapíná credentials: include', async () => {
    const token = makeJwt('demo', 60)
    setJwtCookie(token)
    let authorization: string | null = null
    server.use(
      http.get(`${API}/api/ping`, ({ request: req }) => {
        authorization = req.headers.get('authorization')
        return HttpResponse.json({ ok: true })
      }),
    )
    const fetchSpy = vi.spyOn(globalThis, 'fetch')

    await expect(request('/api/ping')).resolves.toEqual({ ok: true })

    expect(authorization).toBe(`Bearer ${token}`)
    expect(fetchSpy.mock.calls[0][1]).toMatchObject({ credentials: 'include' })
    fetchSpy.mockRestore()
  })

  it('bez cookie nepošle hlavičku Authorization', async () => {
    let authorization: string | null = 'x'
    server.use(
      http.get(`${API}/api/ping`, ({ request: req }) => {
        authorization = req.headers.get('authorization')
        return HttpResponse.json({})
      }),
    )
    await request('/api/ping')
    expect(authorization).toBeNull()
  })

  it('přidá query parametry a vynechá prázdné', async () => {
    let url = ''
    server.use(
      http.get(`${API}/api/ping`, ({ request: req }) => {
        url = req.url
        return HttpResponse.json({})
      }),
    )
    await request('/api/ping', { query: { a: 1, b: '', c: undefined, d: 'x y' } })
    expect(new URL(url).search).toBe('?a=1&d=x+y')
  })

  it('204 vrací undefined', async () => {
    server.use(http.delete(`${API}/api/x`, () => new HttpResponse(null, { status: 204 })))
    await expect(request('/api/x', { method: 'DELETE' })).resolves.toBeUndefined()
  })
})

describe('request – chyby', () => {
  it('validační chyba 400 se převede na ApiError s chybami polí', async () => {
    server.use(
      http.post(`${API}/api/movies`, () =>
        HttpResponse.json(
          { status: 400, code: 'VALIDATION_ERROR', message: 'Neplatna data', fieldErrors: { title: 'povinné' } },
          { status: 400 },
        ),
      ),
    )
    const error = (await request('/api/movies', { method: 'POST', body: {} }).catch((e) => e)) as ApiError
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 400, code: 'VALIDATION_ERROR', fieldErrors: { title: 'povinné' } })
  })

  it('odpověď bez JSON těla dostane výchozí zprávu', async () => {
    server.use(http.get(`${API}/api/x`, () => new HttpResponse('boom', { status: 503 })))
    const error = (await request('/api/x').catch((e) => e)) as ApiError
    expect(error).toMatchObject({ status: 503, code: 'HTTP_503' })
    expect(error.message).toMatch(/server/i)
  })

  it('síťová chyba je ApiError se statusem 0', async () => {
    server.use(http.get(`${API}/api/x`, () => HttpResponse.error()))
    const error = (await request('/api/x').catch((e) => e)) as ApiError
    expect(error).toBeInstanceOf(ApiError)
    expect(error).toMatchObject({ status: 0, code: 'NETWORK_ERROR' })
  })
})

describe('request – 401', () => {
  const unauthorized = () =>
    HttpResponse.json({ status: 401, code: 'UNAUTHORIZED', message: 'x' }, { status: 401 })

  it('zavolá handler odhlášení', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    server.use(http.get(`${API}/api/x`, unauthorized))
    await expect(request('/api/x')).rejects.toMatchObject({ status: 401 })
    expect(handler).toHaveBeenCalledOnce()
  })

  it('nezavolá handler u přihlášení/odhlášení (skipUnauthorizedHandler)', async () => {
    const handler = vi.fn()
    setUnauthorizedHandler(handler)
    server.use(http.post(`${API}/api/auth/login`, unauthorized))
    await expect(
      request('/api/auth/login', { method: 'POST', body: {}, skipUnauthorizedHandler: true }),
    ).rejects.toMatchObject({ status: 401 })
    expect(handler).not.toHaveBeenCalled()
  })
})
