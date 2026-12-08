import MuiButton from '@mui/material/Button'
import type { ButtonProps } from '../contract'

export function Button({ variant = 'secondary', type = 'button', disabled, onClick, children }: ButtonProps) {
  return (
    <MuiButton
      type={type}
      disabled={disabled}
      onClick={onClick}
      variant={variant === 'primary' ? 'contained' : 'outlined'}
    >
      {children}
    </MuiButton>
  )
}
