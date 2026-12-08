import { useState, type FormEvent } from 'react'
import { useNavigate, useParams, useSearch } from '@tanstack/react-router'
import { errorMessage } from '../model/apiError'
import { useAuth } from '../services/auth/AuthContext'

/** DOČASNÉ minimální přihlášení z kroku R2 (v R4 ho nahradí stránka s UI kitem). */
export function LoginPage() {
  const { login } = useAuth()
  const { ui } = useParams({ from: '/$ui/login' })
  const { redirect } = useSearch({ from: '/$ui/login' })
  const navigate = useNavigate()
  const [name, setName] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)
    try {
      await login({ login: name, password })
      if (redirect) {
        await navigate({ href: redirect })
      } else {
        await navigate({ to: '/$ui/movies', params: { ui } })
      }
    } catch (err) {
      setError(errorMessage(err))
    }
  }

  return (
    <form onSubmit={onSubmit}>
      <h1>Přihlášení</h1>
      <label>
        Login <input value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label>
        Heslo <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
      </label>
      <button type="submit">Přihlásit</button>
      {error && <p role="alert">{error}</p>}
    </form>
  )
}
