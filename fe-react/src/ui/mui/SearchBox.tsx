import TextField from '@mui/material/TextField'
import type { SearchBoxProps } from '../contract'

export function SearchBox({ label, value, onChange }: SearchBoxProps) {
  return (
    <TextField
      label={label}
      type="search"
      size="small"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      sx={{ minWidth: 240 }}
    />
  )
}
