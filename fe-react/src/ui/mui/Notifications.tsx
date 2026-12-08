import Alert from '@mui/material/Alert'
import Stack from '@mui/material/Stack'
import type { NotificationsProps } from '../contract'

export function Notifications({ items, onDismiss }: NotificationsProps) {
  return (
    <Stack
      aria-live="polite"
      spacing={1}
      sx={{ position: 'fixed', right: 16, bottom: 16, zIndex: (t) => t.zIndex.snackbar, maxWidth: 400 }}
    >
      {items.map((n) => (
        <Alert
          key={n.id}
          severity={n.severity}
          variant="filled"
          onClose={() => onDismiss(n.id)}
          closeText="Zavřít zprávu"
        >
          {n.message}
        </Alert>
      ))}
    </Stack>
  )
}
