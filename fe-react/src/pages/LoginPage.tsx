import { useState } from 'react'
import { useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { errorMessage } from '../model/apiError'
import { useAuth } from '../services/auth/AuthContext'
import { useUi } from '../ui/UiContext'
import { VariantSwitch } from './VariantSwitch'

export function LoginPage() {
  const { Layout, LoginForm } = useUi()
  const { login } = useAuth()
  const { ui } = useParams({ from: '/$ui/login' })
  const { redirect } = useSearch({ from: '/$ui/login' })
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  async function handleLogin(name: string, password: string) {
    setError(null)
    try {
      await login({ login: name, password })
    } catch (err) {
      setError(errorMessage(err))
      return
    }
    // návrat na stránku, ze které byl uživatel přesměrován, jinak na seznam filmů
    if (redirect) {
      await navigate({ href: redirect })
    } else {
      await navigate({ to: '/$ui/movies', params: { ui } })
    }
  }

  return (
    <Layout title="Filmy" userLogin={null} headerExtra={<VariantSwitch page="login" />}>
      <LoginForm onSubmit={handleLogin} error={error} />
    </Layout>
  )
}
