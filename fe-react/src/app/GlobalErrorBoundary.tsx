import { Component, type ErrorInfo, type ReactNode } from 'react'
import { logger } from '../lib/logger'

interface State {
  failed: boolean
}

/**
 * Poslední záchrana pro chyby při vykreslování: aplikace nespadne do prázdné stránky, uživatel
 * uvidí srozumitelnou hlášku a chyba se zaloguje. Záměrně nepoužívá UI kit (ten sám může selhat).
 */
export class GlobalErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { failed: false }

  static getDerivedStateFromError(): State {
    return { failed: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    logger.error('Chyba při vykreslování', { error, componentStack: info.componentStack })
  }

  render() {
    if (!this.state.failed) {
      return this.props.children
    }
    return (
      <div role="alert" style={{ padding: 24, fontFamily: 'sans-serif' }}>
        <h1>Něco se pokazilo</h1>
        <p>Aplikace narazila na neočekávanou chybu.</p>
        <button type="button" onClick={() => window.location.reload()}>
          Načíst znovu
        </button>
      </div>
    )
  }
}
