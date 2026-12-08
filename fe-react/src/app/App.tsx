import { useEffect } from 'react'
import { RouterProvider } from '@tanstack/react-router'
import { router } from '../routes/router'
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
  return (
    <GlobalErrorBoundary>
      <NotificationProvider>
        <AuthProvider>
          <RouterWithAuth />
        </AuthProvider>
      </NotificationProvider>
    </GlobalErrorBoundary>
  )
}
