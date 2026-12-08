import { useId } from 'react'
import { useMovieForm } from '../../services/forms/useMovieForm'
import type { MovieFormDialogProps } from '../contract'
import './plain.css'
import { Dialog } from './Dialog'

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
    <Dialog titleId={`${id}-heading`} onCancel={onCancel}>
      <h2 id={`${id}-heading`}>{form.isEdit ? 'Upravit film' : 'Přidat film'}</h2>
      <form onSubmit={form.handleSubmit} noValidate>
        {fields.map((f) => (
          <div className="p-field" key={f.name}>
            <label htmlFor={`${id}-${f.name}`}>{f.label}</label>
            <input
              id={`${id}-${f.name}`}
              className="p-input"
              type={f.type}
              autoFocus={f.name === 'title'}
              value={form.values[f.name]}
              onChange={(e) => form.setField(f.name, e.target.value)}
              aria-invalid={!!form.errors[f.name]}
              aria-describedby={form.errors[f.name] ? `${id}-${f.name}-err` : undefined}
            />
            {form.errors[f.name] && (
              <span id={`${id}-${f.name}-err`} className="p-error">
                {form.errors[f.name]}
              </span>
            )}
          </div>
        ))}
        {formError && (
          <p role="alert" className="p-error">
            {formError}
          </p>
        )}
        <div className="p-dialog-actions">
          <button type="button" className="p-btn" onClick={onCancel}>
            Zrušit
          </button>
          <button type="submit" className="p-btn p-btn-primary" disabled={submitting}>
            {submitting ? 'Ukládám…' : 'Uložit'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
