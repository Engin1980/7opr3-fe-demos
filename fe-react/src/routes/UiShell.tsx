import { Outlet, getRouteApi } from '@tanstack/react-router'
import { useNotifications } from '../services/notifications/NotificationContext'
import { UiContext } from '../ui/UiContext'

const uiRouteApi = getRouteApi('/$ui')

/** Zpřístupní stránkám sadu komponent zvolené varianty (načtenou v loaderu cesty) + notifikace. */
export function UiShell() {
  const kit = uiRouteApi.useLoaderData()
  const { items, dismiss } = useNotifications()
  return (
    <UiContext.Provider value={kit}>
      <Outlet />
      <kit.Notifications items={items} onDismiss={dismiss} />
    </UiContext.Provider>
  )
}
