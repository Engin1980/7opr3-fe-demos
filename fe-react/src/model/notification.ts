export type NotificationSeverity = 'info' | 'success' | 'warning' | 'error'

export interface AppNotification {
  id: number
  severity: NotificationSeverity
  message: string
}
