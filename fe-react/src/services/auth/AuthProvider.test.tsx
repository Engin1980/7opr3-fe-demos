import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { request } from '../../api/httpClient'
import { AppProviders } from '../../test/providers'
import { makeJwt, setJwtCookie } from '../../test/jwt'
import { API, server } from '../../test/server'
import { useNotifications } from '../notifications/NotificationContext'
import { useAuth } from './AuthContext'

function Probe() {
  const { user, login, logout } = useAuth()
  const { items } = useNotifications()
  return (
    <div>
      <p>user: {user?.login ?? 'nikdo'}</p>
      <button onClick={() => void login({ login: 'demo', password: 'demo' })}>login</button>
      <button onClick={() => void logout()}>logout</button>
      <button onClick={() => void request('/api/movies').catch(() => undefined)}>call</button>
      <ul>
        {items.map((n) => (
          <li key={n.id}>{n.message}</li>
        ))}
      </ul>
    </div>
  )
}

const renderProbe = () =>
  render(
    <AppProviders>
      <Probe />
    </AppProviders>,
  )

describe('AuthProvider', () => {
  it('obnoví přihlášení z platné cookie s JWT', () => {
    setJwtCookie(makeJwt('alice', 600))
    renderProbe()
    expect(screen.getByText('user: alice')).toBeInTheDocument()
  })

  it('expirovaná cookie neznamená přihlášení', () => {
    setJwtCookie(makeJwt('alice', -10))
    renderProbe()
    expect(screen.getByText('user: nikdo')).toBeInTheDocument()
  })

  it('přihlášení uloží uživatele, odhlášení ho zruší a zavolá backend', async () => {
    const expiresAt = new Date(Date.now() + 600_000).toISOString()
    let logoutCalled = false
    server.use(
      http.post(`${API}/api/auth/login`, () => HttpResponse.json({ login: 'demo', expiresAt })),
      http.post(`${API}/api/auth/logout`, () => {
        logoutCalled = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const user = userEvent.setup()
    renderProbe()

    await user.click(screen.getByText('login'))
    expect(await screen.findByText('user: demo')).toBeInTheDocument()

    await user.click(screen.getByText('logout'))
    expect(await screen.findByText('user: nikdo')).toBeInTheDocument()
    expect(logoutCalled).toBe(true)
  })

  it('po expiraci JWT se uživatel sám odhlásí a dostane upozornění', () => {
    vi.useFakeTimers()
    setJwtCookie(makeJwt('alice', 60))
    renderProbe()
    expect(screen.getByText('user: alice')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(59_000)
    })
    expect(screen.getByText('user: alice')).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(2_000)
    })
    expect(screen.getByText('user: nikdo')).toBeInTheDocument()
    expect(screen.getByText(/Platnost přihlášení vypršela/)).toBeInTheDocument()
  })

  it('odpověď 401 z libovolného požadavku odhlásí uživatele', async () => {
    setJwtCookie(makeJwt('alice', 600))
    server.use(
      http.get(`${API}/api/movies`, () =>
        HttpResponse.json({ status: 401, code: 'UNAUTHORIZED', message: 'x' }, { status: 401 }),
      ),
      http.post(`${API}/api/auth/logout`, () => new HttpResponse(null, { status: 204 })),
    )
    const user = userEvent.setup()
    renderProbe()

    await user.click(screen.getByText('call'))

    await waitFor(() => expect(screen.getByText('user: nikdo')).toBeInTheDocument())
    expect(screen.getByText(/Přihlášení není platné/)).toBeInTheDocument()
  })
})
