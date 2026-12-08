import type { NotificationsProps } from '../contract'
import './plain.css'

export function Notifications({ items, onDismiss }: NotificationsProps) {
  return (
    <div className="plain-ui p-notifications" aria-live="polite">
      {items.map((n) => (
        <div key={n.id} className={`p-notification p-notification-${n.severity}`} role="status">
          <span>{n.message}</span>
          <button
            type="button"
            className="p-btn p-btn-small"
            aria-label="Zavřít zprávu"
            onClick={() => onDismiss(n.id)}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  )
}
