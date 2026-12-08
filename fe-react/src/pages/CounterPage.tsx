import { useState } from 'react'
import { Link, useParams } from '@tanstack/react-router'
import { useUi } from '../ui/UiContext'
import { VariantSwitch } from './VariantSwitch'

/** Jednoduchý čítač: číslo je lokální stav komponenty, stránka nevolá backend. */
export function CounterPage() {
  const ui = useUi()
  const { ui: variant = 'plain' } = useParams({ strict: false })
  const [count, setCount] = useState(0)
  return (
    <ui.Layout
      title="Counter"
      userLogin={null}
      headerExtra={
        <>
          <Link to="/$ui/movies" params={{ ui: variant }}>
            Filmy
          </Link>{' '}
          <VariantSwitch page="counter" />
        </>
      }
    >
      <p>
        Aktuální hodnota: <strong data-testid="counter-value">{count}</strong>
      </p>
      <ui.Button variant="primary" onClick={() => setCount((c) => c + 1)}>
        Zvýšit o 1
      </ui.Button>
    </ui.Layout>
  )
}
