import type { LayoutProps } from '../contract'
import './plain.css'
import { Button } from './Button'

export function Layout({ title, userLogin, onLogout, headerExtra, children }: LayoutProps) {
  return (
    <div className="plain-ui p-layout">
      <header className="p-header">
        <h1>{title}</h1>
        {headerExtra}
        {userLogin && <span>Přihlášen: {userLogin}</span>}
        {userLogin && onLogout && (
          <Button variant="secondary" onClick={onLogout}>
            Odhlásit
          </Button>
        )}
      </header>
      <main className="p-main">{children}</main>
    </div>
  )
}
