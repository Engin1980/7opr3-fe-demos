import type { ButtonProps } from '../contract'
import './plain.css'

export function Button({ variant = 'secondary', type = 'button', disabled, onClick, children }: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`p-btn ${variant === 'primary' ? 'p-btn-primary' : ''}`}
    >
      {children}
    </button>
  )
}
