import type { LoginRequest, LoginResponse } from '../model/auth'
import { request } from './httpClient'

export const authApi = {
  login: (credentials: LoginRequest) =>
    request<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: credentials,
      skipUnauthorizedHandler: true,
    }),

  logout: () =>
    request<void>('/api/auth/logout', { method: 'POST', skipUnauthorizedHandler: true }),
}
