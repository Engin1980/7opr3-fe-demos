import { useId } from 'react'
import type { SearchBoxProps } from '../contract'
import './plain.css'

export function SearchBox({ label, value, onChange }: SearchBoxProps) {
  const id = useId()
  return (
    <div className="plain-ui p-field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        className="p-input"
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  )
}
