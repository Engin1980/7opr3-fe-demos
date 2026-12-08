import {
  Outlet,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router'
import { CounterPage } from '../pages/CounterPage'
import { LoginPage } from '../pages/LoginPage'
import { MoviesPage } from '../pages/MoviesPage'
import {
  MOVIE_SORT_COLUMNS,
  PAGE_SIZE_OPTIONS,
  type MovieSortColumn,
  type SortDirection,
} from '../model/movie'
import type { AuthApi } from '../services/auth/AuthContext'
import { loadKit } from '../ui/loadKit'
import { isUiVariant } from '../ui/variants'
import { RouteError } from './RouteError'
import { UiShell } from './UiShell'

/** Kontext routeru: guardy podle něj rozhodují, zda je uživatel přihlášen. */
export interface RouterContext {
  auth: AuthApi
}

const rootRoute = createRootRouteWithContext<RouterContext>()({ component: () => <Outlet /> })

/** "/" přesměruje na variantu bez UI knihovny. */
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/$ui/movies', params: { ui: 'plain' } })
  },
})

/** Větev /plain/... nebo /mui/...: stejné stránky, jiná UI vrstva. Neznámá varianta -> /plain. */
const uiRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/$ui',
  beforeLoad: ({ params }) => {
    if (!isUiVariant(params.ui)) {
      throw redirect({ to: '/$ui/movies', params: { ui: 'plain' } })
    }
  },
  // sadu komponent varianty načteme líně (varianta plain nestahuje MUI)
  loader: ({ params }) => loadKit(isUiVariant(params.ui) ? params.ui : 'plain'),
  component: UiShell,
})

const uiIndexRoute = createRoute({
  getParentRoute: () => uiRoute,
  path: '/',
  beforeLoad: ({ params }) => {
    throw redirect({ to: '/$ui/movies', params })
  },
})

const loginRoute = createRoute({
  getParentRoute: () => uiRoute,
  path: 'login',
  validateSearch: (search: Record<string, unknown>): { redirect?: string } => {
    const target = search.redirect
    // povolíme jen relativní cesty v rámci aplikace (ochrana proti open redirect)
    return typeof target === 'string' && target.startsWith('/') && !target.startsWith('//')
      ? { redirect: target }
      : {}
  },
  beforeLoad: ({ context, params }) => {
    if (context.auth.isAuthenticated) {
      throw redirect({ to: '/$ui/movies', params })
    }
  },
  component: LoginPage,
})

/**
 * Parametry seznamu filmů v URL: ?q=&sort=&dir=&page=&size=. Všechny jsou nepovinné (výchozí
 * hodnoty doplní stránka) a neplatné hodnoty se zahodí.
 */
export interface MoviesSearch {
  q?: string
  sort?: MovieSortColumn
  dir?: SortDirection
  page?: number
  size?: number
}

function validateMoviesSearch(search: Record<string, unknown>): MoviesSearch {
  const page = Number(search.page)
  const size = Number(search.size)
  return {
    q: typeof search.q === 'string' && search.q !== '' ? search.q : undefined,
    sort: MOVIE_SORT_COLUMNS.find((c) => c === search.sort),
    dir: search.dir === 'desc' ? 'desc' : search.dir === 'asc' ? 'asc' : undefined,
    page: Number.isInteger(page) && page > 0 ? page : undefined,
    size: PAGE_SIZE_OPTIONS.find((n) => n === size),
  }
}

/** Chráněná cesta: nepřihlášený je přesměrován na přihlášení s návratem na původní adresu. */
const moviesRoute = createRoute({
  getParentRoute: () => uiRoute,
  path: 'movies',
  validateSearch: validateMoviesSearch,
  beforeLoad: ({ context, params, location }) => {
    if (!context.auth.isAuthenticated) {
      throw redirect({ to: '/$ui/login', params, search: { redirect: location.href } })
    }
  },
  component: MoviesPage,
})

/** Veřejná stránka bez přihlášení a bez volání backendu. */
const counterRoute = createRoute({
  getParentRoute: () => uiRoute,
  path: 'counter',
  component: CounterPage,
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  uiRoute.addChildren([uiIndexRoute, loginRoute, moviesRoute, counterRoute]),
])

export const router = createRouter({
  routeTree,
  context: { auth: undefined! }, // doplní se v App přes <RouterProvider context=...>
  defaultErrorComponent: RouteError,
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
