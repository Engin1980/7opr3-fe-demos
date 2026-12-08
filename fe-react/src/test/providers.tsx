import { QueryClientProvider } from '@tanstack/react-query'
import { useState, type ReactNode } from 'react'
import { createQueryClient } from '../services/queryClient'
import { AuthProvider } from '../services/auth/AuthProvider'
import { NotificationProvider } from '../services/notifications/NotificationProvider'

/** Stejné providery jako v aplikaci (bez routeru), s novým QueryClientem pro každý test. */
export function AppProviders({ children }: { children: ReactNode }) {
  const [client] = useState(() => {
    const created = createQueryClient()
    created.setDefaultOptions({ queries: { retry: false }, mutations: { retry: false } })
    return created
  })
  return (
    <NotificationProvider>
      <QueryClientProvider client={client}>
        <AuthProvider>{children}</AuthProvider>
      </QueryClientProvider>
    </NotificationProvider>
  )
}
