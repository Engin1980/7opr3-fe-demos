import { useCallback, useMemo, useRef, useState, type ReactNode } from 'react'
import type { AppNotification, NotificationSeverity } from '../../model/notification'
import { NotificationContext } from './NotificationContext'

const AUTO_DISMISS_MS = 6000

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<AppNotification[]>([])
  const nextId = useRef(1)

  const dismiss = useCallback((id: number) => {
    setItems((current) => current.filter((n) => n.id !== id))
  }, [])

  const notify = useCallback(
    (severity: NotificationSeverity, message: string) => {
      const id = nextId.current++
      setItems((current) => [...current, { id, severity, message }])
      setTimeout(() => dismiss(id), AUTO_DISMISS_MS)
    },
    [dismiss],
  )

  const value = useMemo(() => ({ items, notify, dismiss }), [items, notify, dismiss])
  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}
