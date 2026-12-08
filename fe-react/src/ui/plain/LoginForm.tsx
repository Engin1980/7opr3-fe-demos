import { useId } from 'react'
import { useLoginForm } from '../../services/forms/useLoginForm'
import type { LoginFormProps } from '../contract'
import './plain.css'
import { Button } from './Button'

export function LoginForm({ onSubmit, error }: LoginFormProps) {
  const form = useLoginForm(onSubmit)
  const id = useId()
  return (
    <form className="plain-ui p-login" onSubmit={form.handleSubmit} noValidate>
      <h2>Přihlášení</h2>
      <div className="p-field">
        <label htmlFor={`${id}-login`}>Login</label>
        <input
          id={`${id}-login`}
          className="p-input"
          autoComplete="username"
          value={form.values.login}
          onChange={(e) => form.setField('login', e.target.value)}
          aria-invalid={!!form.errors.login}
          aria-describedby={form.errors.login ? `${id}-login-err` : undefined}
        />
        {form.errors.login && (
          <span id={`${id}-login-err`} className="p-error">
            {form.errors.login}
          </span>
        )}
      </div>
      <div className="p-field">
        <label htmlFor={`${id}-password`}>Heslo</label>
        <input
          id={`${id}-password`}
          className="p-input"
          type="password"
          autoComplete="current-password"
          value={form.values.password}
          onChange={(e) => form.setField('password', e.target.value)}
          aria-invalid={!!form.errors.password}
          aria-describedby={form.errors.password ? `${id}-password-err` : undefined}
        />
        {form.errors.password && (
          <span id={`${id}-password-err`} className="p-error">
            {form.errors.password}
          </span>
        )}
      </div>
      {error && (
        <p role="alert" className="p-error">
          {error}
        </p>
      )}
      <Button variant="primary" type="submit" disabled={form.submitting}>
        {form.submitting ? 'Přihlašuji…' : 'Přihlásit'}
      </Button>
    </form>
  )
}
