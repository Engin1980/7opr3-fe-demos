import { useEffect, useState } from 'react'
import { Link, getRouteApi } from '@tanstack/react-router'
import { useDebouncedValue } from '../lib/useDebouncedValue'
import { ApiError, errorMessage } from '../model/apiError'
import {
  DEFAULT_MOVIE_QUERY,
  PAGE_SIZE_OPTIONS,
  type Movie,
  type MovieQuery,
  type MovieSortColumn,
} from '../model/movie'
import { useAuth } from '../services/auth/AuthContext'
import { useDeleteMovie } from '../services/movies/useDeleteMovie'
import { useMovies } from '../services/movies/useMovies'
import { useSaveMovie } from '../services/movies/useSaveMovie'
import { useNotifications } from '../services/notifications/NotificationContext'
import { useUi } from '../ui/UiContext'
import { VariantSwitch } from './VariantSwitch'

const route = getRouteApi('/$ui/movies')

/** Stav dialogu pro přidání/editaci: movie = null znamená nový film. */
type FormState = { movie: Movie | null } | null

export function MoviesPage() {
  const ui = useUi()
  const { ui: variant = 'plain' } = route.useParams()
  const { user, logout } = useAuth()
  const { notify } = useNotifications()
  const navigate = route.useNavigate()
  const rawSearch = route.useSearch()
  const search = {
    q: rawSearch.q ?? DEFAULT_MOVIE_QUERY.containsPattern,
    sort: rawSearch.sort ?? DEFAULT_MOVIE_QUERY.sortColumn,
    dir: rawSearch.dir ?? DEFAULT_MOVIE_QUERY.sortDirection,
    page: rawSearch.page ?? DEFAULT_MOVIE_QUERY.pageIndex,
    size: rawSearch.size ?? DEFAULT_MOVIE_QUERY.pageSize,
  }

  // Hledání, řazení a stránkování žijí v URL (sdílitelný odkaz, funguje tlačítko Zpět)
  const query: MovieQuery = {
    containsPattern: search.q,
    sortColumn: search.sort,
    sortDirection: search.dir,
    pageIndex: search.page,
    pageSize: search.size,
  }

  const movies = useMovies(query)
  const saveMovie = useSaveMovie()
  const deleteMovie = useDeleteMovie()
  const [form, setForm] = useState<FormState>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [toDelete, setToDelete] = useState<Movie | null>(null)

  // Pole hledání je lokální a po krátké pauze v psaní se propíše do URL
  const [searchText, setSearchText] = useState(search.q)
  const debouncedSearch = useDebouncedValue(searchText, 300)
  useEffect(() => {
    if (debouncedSearch !== search.q) {
      void navigate({ search: (prev) => ({ ...prev, q: debouncedSearch, page: 0 }), replace: true })
    }
  }, [debouncedSearch, search.q, navigate])

  // Po smazání poslední položky na poslední stránce se vrátíme na existující stránku
  const totalPages = movies.data?.totalPages ?? 0
  useEffect(() => {
    if (movies.data && movies.data.items.length === 0 && search.page > 0 && totalPages > 0) {
      void navigate({ search: (prev) => ({ ...prev, page: totalPages - 1 }), replace: true })
    }
  }, [movies.data, search.page, totalPages, navigate])

  function changeSort(column: MovieSortColumn) {
    void navigate({
      search: (prev) => ({
        ...prev,
        sort: column,
        dir: search.sort === column && search.dir === 'asc' ? 'desc' : 'asc',
        page: 0,
      }),
    })
  }

  function openForm(movie: Movie | null) {
    setFormError(null)
    setFieldErrors({})
    setForm({ movie })
  }

  function handleSave(input: { title: string; releaseYear: number; rating: number }) {
    const id = form?.movie?.id
    saveMovie.mutate(
      { id, input },
      {
        onSuccess: () => {
          notify('success', id === undefined ? 'Film byl přidán.' : 'Film byl upraven.')
          setForm(null)
        },
        onError: (error) => {
          // 400 s chybami polí se zobrazí u polí formuláře, ostatní chyby jako obecná hláška
          if (error instanceof ApiError && Object.keys(error.fieldErrors).length > 0) {
            setFieldErrors(error.fieldErrors)
            setFormError(null)
          } else {
            setFormError(errorMessage(error))
          }
        },
      },
    )
  }

  function handleDelete() {
    if (!toDelete) return
    deleteMovie.mutate(toDelete.id, {
      onSuccess: () => notify('success', `Film „${toDelete.title}“ byl smazán.`),
      onError: (error) => notify('error', errorMessage(error)),
      onSettled: () => setToDelete(null),
    })
  }

  return (
    <ui.Layout
      title="Filmy"
      userLogin={user?.login ?? null}
      onLogout={() => void logout()}
      headerExtra={
        <>
          <Link to="/$ui/counter" params={{ ui: variant }}>
            Counter
          </Link>{' '}
          <VariantSwitch page="movies" />
        </>
      }
    >
      <ToolbarRow>
        <ui.SearchBox label="Hledat v názvu" value={searchText} onChange={setSearchText} />
        <ui.Button variant="primary" onClick={() => openForm(null)}>
          Přidat film
        </ui.Button>
      </ToolbarRow>

      <ui.MovieTable
        status={movies.isPending ? 'loading' : movies.isError && !movies.data ? 'error' : 'ready'}
        movies={movies.data?.items ?? []}
        errorMessage={movies.error ? errorMessage(movies.error) : undefined}
        onRetry={() => void movies.refetch()}
        sort={{ column: search.sort, direction: search.dir }}
        onSortChange={changeSort}
        onEdit={(m) => openForm(m)}
        onDelete={setToDelete}
        refreshing={movies.isFetching}
      />

      {movies.data && (
        <ui.Pager
          pageIndex={search.page}
          pageSize={search.size}
          totalItems={movies.data.totalItems}
          pageSizeOptions={PAGE_SIZE_OPTIONS}
          onPageChange={(page) => void navigate({ search: (prev) => ({ ...prev, page }) })}
          onPageSizeChange={(size) =>
            void navigate({ search: (prev) => ({ ...prev, size, page: 0 }) })
          }
        />
      )}

      {form && (
        <ui.MovieFormDialog
          // změna filmu = nový formulář (stav hodnot se inicializuje z props)
          key={form.movie?.id ?? 'new'}
          movie={form.movie}
          submitting={saveMovie.isPending}
          serverFieldErrors={fieldErrors}
          formError={formError}
          onSubmit={handleSave}
          onCancel={() => setForm(null)}
        />
      )}

      {toDelete && (
        <ui.ConfirmDialog
          title="Smazat film"
          message={`Opravdu chcete smazat film „${toDelete.title}“? Tuto akci nelze vrátit.`}
          confirmLabel="Smazat"
          cancelLabel="Zrušit"
          busy={deleteMovie.isPending}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </ui.Layout>
  )
}

/** Řádek nástrojů nad tabulkou (hledání + tlačítko) – layout je stejný pro obě varianty UI. */
function ToolbarRow({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', gap: 16, alignItems: 'flex-end', marginBottom: 16, flexWrap: 'wrap' }}>
      {children}
    </div>
  )
}
