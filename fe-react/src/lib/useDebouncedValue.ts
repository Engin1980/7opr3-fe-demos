import { useEffect, useState } from 'react'

/** Vrátí hodnotu se zpožděním (např. aby se při psaní hledání neposílal dotaz na každý znak). */
export function useDebouncedValue<T>(value: T, delayMs: number): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delayMs)
    return () => clearTimeout(timer)
  }, [value, delayMs])
  return debounced
}
