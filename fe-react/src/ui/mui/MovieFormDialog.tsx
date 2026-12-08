import { useId } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import { useMovieForm } from '../../services/forms/useMovieForm'
import type { MovieFormDialogProps } from '../contract'

export function MovieFormDialog({
  movie,
  submitting,
  serverFieldErrors,
  formError,
  onSubmit,
  onCancel,
}: MovieFormDialogProps) {
  const form = useMovieForm({ movie, serverFieldErrors, submitting, onSubmit })
  const id = useId()
  const fields = [
    { name: 'title', label: 'Název', type: 'text' },
    { name: 'releaseYear', label: 'Rok vydání', type: 'number' },
    { name: 'rating', label: 'Hodnocení (0–5)', type: 'number' },
  ] as const

  return (
    <Dialog open onClose={onCancel} fullWidth maxWidth="xs" aria-labelledby={`${id}-heading`}>
      <form onSubmit={form.handleSubmit} noValidate>
        <DialogTitle id={`${id}-heading`}>
          {form.isEdit ? 'Upravit film' : 'Přidat film'}
        </DialogTitle>
        <DialogContent>
          {fields.map((f) => (
            <TextField
              key={f.name}
              label={f.label}
              type={f.type}
              fullWidth
              margin="normal"
              autoFocus={f.name === 'title'}
              value={form.values[f.name]}
              onChange={(e) => form.setField(f.name, e.target.value)}
              error={!!form.errors[f.name]}
              helperText={form.errors[f.name]}
            />
          ))}
          {formError && <Alert severity="error">{formError}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={onCancel}>Zrušit</Button>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? 'Ukládám…' : 'Uložit'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  )
}
