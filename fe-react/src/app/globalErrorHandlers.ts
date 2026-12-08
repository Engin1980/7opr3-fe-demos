import { logger } from '../lib/logger'

/**
 * Zachytí chyby, které nezachytil žádný jiný kód (window.onerror a nezachycené promise).
 * Chyby se jen zalogují; uživatelsky viditelné zobrazení řeší GlobalErrorBoundary a notifikace.
 */
export function installGlobalErrorHandlers() {
  window.addEventListener('error', (event) => {
    logger.error('Neošetřená chyba (window.onerror)', event.error ?? event.message)
  })
  window.addEventListener('unhandledrejection', (event) => {
    logger.error('Neošetřené odmítnutí promise (unhandledrejection)', event.reason)
  })
}
