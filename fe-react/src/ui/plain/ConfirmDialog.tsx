import { useId } from 'react'
import type { ConfirmDialogProps } from '../contract'
import './plain.css'
import { Dialog } from './Dialog'

export function ConfirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
  busy,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const titleId = useId()
  return (
    <Dialog titleId={titleId} onCancel={onCancel}>
      <h2 id={titleId}>{title}</h2>
      <p>{message}</p>
      <div className="p-dialog-actions">
        {/* autoFocus na bezpečné akci: nechtěné Enter nesmaže záznam */}
        <button type="button" className="p-btn" autoFocus onClick={onCancel}>
          {cancelLabel}
        </button>
        <button type="button" className="p-btn p-btn-danger" disabled={busy} onClick={onConfirm}>
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  )
}
