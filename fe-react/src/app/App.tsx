import { useEffect, useState } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from '@tanstack/react-router'
import { router } from '../routes/router'
import { createQueryClient } from '../services/queryClient'
import { AuthProvider } from '../services/auth/AuthProvider'
import { useAuth } from '../services/auth/AuthContext'
import { NotificationProvider } from '../services/notifications/NotificationProvider'
import { GlobalErrorBoundary } from './GlobalErrorBoundary'

/** Předá stav přihlášení routeru a při jeho změně znovu vyhodnotí guardy (odhlášení -> /login). */
function RouterWithAuth() {
  const auth = useAuth()
  useEffect(() => {
    void router.invalidate()
  }, [auth.isAuthenticated])
  return <RouterProvider router={router} context={{ auth }} />
}

export function App() {
  const [queryClient] = useState(createQueryClient)
  return (
    <GlobalErrorBoundary>
      <NotificationProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <RouterWithAuth />
          </AuthProvider>
        </QueryClientProvider>
      </NotificationProvider>
    </GlobalErrorBoundary>
  )
}
