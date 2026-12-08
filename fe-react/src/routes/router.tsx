import { createRootRoute, createRoute, createRouter, redirect } from '@tanstack/react-router'
import { Outlet } from '@tanstack/react-router'
import { PlaceholderPage } from '../pages/PlaceholderPage'

const rootRoute = createRootRoute({ component: () => <Outlet /> })

/** "/" přesměruje na variantu bez UI knihovny. */
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  beforeLoad: () => {
    throw redirect({ to: '/plain' })
  },
})

const plainRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/plain',
  component: () => <PlaceholderPage variant="plain" />,
})

const muiRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/mui',
  component: () => <PlaceholderPage variant="mui" />,
})

const routeTree = rootRoute.addChildren([indexRoute, plainRoute, muiRoute])

export const router = createRouter({ routeTree })

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}
