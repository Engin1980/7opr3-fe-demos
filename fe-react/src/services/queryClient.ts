import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '../model/apiError'

/** Opakuje se jen u výpadku spojení a chyb serveru; 4xx (např. 404, 400) nemá smysl opakovat. */
function shouldRetry(failureCount: number, error: Error): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return false
  }
  return failureCount < 2
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: { retry: shouldRetry, refetchOnWindowFocus: false },
      mutations: { retry: false },
    },
  })
}
