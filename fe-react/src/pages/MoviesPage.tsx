import { useAuth } from '../services/auth/AuthContext'

/** DOČASNÁ chráněná stránka z kroku R2 (v R3/R4 ji nahradí seznam filmů). */
export function MoviesPage() {
  const { user, logout } = useAuth()
  return (
    <main>
      <h1>Filmy</h1>
      <p>
        Přihlášen: {user?.login}, platnost do {user?.expiresAt.toLocaleTimeString()}
      </p>
      <button type="button" onClick={() => void logout()}>
        Odhlásit
      </button>
    </main>
  )
}
