import {
  Outlet,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  redirect,
} from '@tanstack/react-router'
import { LoginPage } from '../pages/LoginPage'
import { MoviesPage } from '../pages/MoviesPage'
import type { AuthApi } from '../services/auth/AuthContext'

export const UI_VARIANTS = ['plain', 'mui'] as const
export type UiVariant = (typeof UI_VARIANTS)[number]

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
    if (!UI_VARIANTS.includes(params.ui as UiVariant)) {
      throw redirect({ to: '/$ui/movies', params: { ui: 'plain' } })
    }
  },
  component: () => <Outlet />,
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

/** Chráněná cesta: nepřihlášený je přesměrován na přihlášení s návratem na původní adresu. */
const moviesRoute = createRoute({
  getParentRoute: () => uiRoute,
  path: 'movies',
  beforeLoad: ({ context, params, location }) => {
    if (!context.auth.isAuthenticated) {
      throw redirect({ to: '/$ui/login', params, search: { redirect: location.href } })
    }
  },
  component: MoviesPage,
})

const routeTree = rootRoute.addChildren([
  indexRoute,
  uiRoute.addChildren([uiIndexRoute, loginRoute, moviesRoute]),
])

export const router = createRouter({
  routeTree,
  context: { auth: undefined! }, // doplní se v App přes <RouterProvider context=...>
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
