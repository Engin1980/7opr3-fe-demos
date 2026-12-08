import { act, render, screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { App } from '../app/App'
import { makeJwt, setJwtCookie } from '../test/jwt'
import { API, server } from '../test/server'
import { router } from './router'

const emptyPage = { items: [], pageIndex: 0, pageSize: 10, totalItems: 0, totalPages: 0 }

async function go(href: string) {
  await act(() => router.navigate({ href }))
}

describe('ochrana cest (guard)', () => {
  it.each(['plain', 'mui'])('nepřihlášený je z /%s/movies přesměrován na přihlášení s návratem', async (variant) => {
    render(<App />)
    await go(`/${variant}/movies?q=matrix`)

    expect(await screen.findByRole('heading', { name: 'Přihlášení' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/${variant}/login`)
    expect(router.state.location.search).toMatchObject({ redirect: `/${variant}/movies?q=matrix` })
  })

  it.each(['plain', 'mui'])('přihlášený vidí seznam filmů na /%s/movies', async (variant) => {
    setJwtCookie(makeJwt('demo', 600))
    server.use(http.get(`${API}/api/movies`, () => HttpResponse.json(emptyPage)))
    render(<App />)
    await go(`/${variant}/movies`)

    expect(await screen.findByText('Žádné filmy neodpovídají hledání.')).toBeInTheDocument()
    expect(screen.getByText(/Přihlášen: demo/)).toBeInTheDocument()
  })

  it('přihlášený uživatel na přihlašovací stránce skončí na seznamu filmů', async () => {
    setJwtCookie(makeJwt('demo', 600))
    server.use(http.get(`${API}/api/movies`, () => HttpResponse.json(emptyPage)))
    render(<App />)
    await go('/plain/login')

    expect(await screen.findByText('Žádné filmy neodpovídají hledání.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/plain/movies')
  })

  it('neznámá varianta UI skončí na /plain', async () => {
    render(<App />)
    await go('/neco/movies')
    expect(await screen.findByRole('heading', { name: 'Přihlášení' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/plain/login')
  })
})
