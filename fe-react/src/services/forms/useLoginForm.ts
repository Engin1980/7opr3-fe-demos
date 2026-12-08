import { useState, type FormEvent } from 'react'
import { validateLogin, type FieldErrors } from '../../model/validation'

/** Headless logika přihlašovacího formuláře (hodnoty, validace, ochrana proti dvojímu odeslání). */
export function useLoginForm(onSubmit: (login: string, password: string) => Promise<void>) {
  const [values, setValues] = useState({ login: '', password: '' })
  const [errors, setErrors] = useState<FieldErrors<'login' | 'password'>>({})
  const [submitting, setSubmitting] = useState(false)

  function setField(name: 'login' | 'password', value: string) {
    setValues((current) => ({ ...current, [name]: value }))
    setErrors((current) => ({ ...current, [name]: undefined }))
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (submitting) return
    const found = validateLogin(values)
    setErrors(found)
    if (Object.keys(found).length > 0) return
    setSubmitting(true)
    try {
      await onSubmit(values.login.trim(), values.password)
    } finally {
      setSubmitting(false)
    }
  }

  return { values, errors, submitting, setField, handleSubmit }
}
