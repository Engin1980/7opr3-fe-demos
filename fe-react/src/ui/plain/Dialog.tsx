import { useEffect, useRef, type ReactNode } from 'react'
import './plain.css'

interface DialogProps {
  titleId: string
  onCancel: () => void
  children: ReactNode
}

/**
 * Modální okno nad nativním <dialog>: prohlížeč zajistí focus trap, zavření klávesou Esc
 * a znepřístupnění pozadí. Po zavření se focus vrátí na prvek, který dialog otevřel.
 */
export function Dialog({ titleId, onCancel, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) {
      dialog.showModal()
    }
    return () => dialog?.close()
  }, [])

  return (
    <dialog
      ref={ref}
      className="plain-ui p-dialog"
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault() // zavření řídí stav stránky
        onCancel()
      }}
    >
      {children}
    </dialog>
  )
}
