import { DEFAULT_MOVIE_QUERY } from '../model/movie'
import { useAuth } from '../services/auth/AuthContext'
import { useMovies } from '../services/movies/useMovies'

/** DOČASNÁ chráněná stránka z kroku R3 (v R4 ji nahradí seznam filmů s UI kitem). */
export function MoviesPage() {
  const { user, logout } = useAuth()
  const movies = useMovies(DEFAULT_MOVIE_QUERY)
  return (
    <main>
      <h1>Filmy</h1>
      <p>Přihlášen: {user?.login}</p>
      <button type="button" onClick={() => void logout()}>
        Odhlásit
      </button>
      {movies.isPending && <p>Načítání…</p>}
      {movies.isError && <p role="alert">{movies.error.message}</p>}
      <ul>
        {movies.data?.items.map((m) => (
          <li key={m.id}>
            {m.title} ({m.releaseYear}) – {m.rating}/5
          </li>
        ))}
      </ul>
      <p>Celkem: {movies.data?.totalItems}</p>
    </main>
  )
}
