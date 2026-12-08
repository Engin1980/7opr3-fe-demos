import { createContext, useContext } from 'react'
import type { AppNotification, NotificationSeverity } from '../../model/notification'

export interface NotificationApi {
  items: AppNotification[]
  notify: (severity: NotificationSeverity, message: string) => void
  dismiss: (id: number) => void
}

export const NotificationContext = createContext<NotificationApi | null>(null)

/** Jednotné zobrazování zpráv uživateli (úspěch, chyba, ...). */
export function useNotifications(): NotificationApi {
  const ctx = useContext(NotificationContext)
  if (!ctx) throw new Error('useNotifications musí být uvnitř NotificationProvider')
  return ctx
}
