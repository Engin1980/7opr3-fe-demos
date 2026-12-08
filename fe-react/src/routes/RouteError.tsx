import { useEffect } from 'react'
import type { ErrorComponentProps } from '@tanstack/react-router'
import { logger } from '../lib/logger'

/** Chyba při načtení/vykreslení cesty (např. nedostupný chunk): zalogovat a zobrazit hlášku. */
export function RouteError({ error, reset }: ErrorComponentProps) {
  useEffect(() => {
    logger.error('Chyba cesty', error)
  }, [error])
  return (
    <div role="alert" style={{ padding: 24, fontFamily: 'sans-serif' }}>
      <h1>Stránku se nepodařilo zobrazit</h1>
      <p>Zkuste to prosím znovu.</p>
      <button type="button" onClick={reset}>
        Zkusit znovu
      </button>
    </div>
  )
}
