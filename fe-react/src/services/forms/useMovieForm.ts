import { useState, type FormEvent } from 'react'
import type { Movie, MovieInput } from '../../model/movie'
import {
  toMovieInput,
  validateMovie,
  type FieldErrors,
  type MovieFormValues,
} from '../../model/validation'

interface Options {
  /** Film k editaci; null = nový film (formulář je pro obojí stejný). */
  movie: Movie | null
  serverFieldErrors: Record<string, string>
  submitting: boolean
  onSubmit: (input: MovieInput) => void
}

/**
 * Logika formuláře filmu bez jakéhokoli UI (headless hook): hodnoty, validace, chyby ze serveru
 * a ochrana proti dvojímu odeslání. Sdílí ji UI varianta plain i mui.
 */
export function useMovieForm({ movie, serverFieldErrors, submitting, onSubmit }: Options) {
  const [values, setValues] = useState<MovieFormValues>(() => ({
    title: movie?.title ?? '',
    releaseYear: movie ? String(movie.releaseYear) : String(new Date().getFullYear()),
    rating: movie ? String(movie.rating) : '3',
  }))
  const [clientErrors, setClientErrors] = useState<FieldErrors<keyof MovieFormValues>>({})
  // chyba ze serveru se skryje, jakmile uživatel dané pole upraví
  const [editedSinceServerError, setEdited] = useState<Set<string>>(new Set())

  function setField(name: keyof MovieFormValues, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
    setClientErrors((current) => ({ ...current, [name]: undefined }))
    setEdited((current) => new Set(current).add(name))
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (submitting) return
    const errors = validateMovie(values)
    setClientErrors(errors)
    if (Object.keys(errors).length > 0) return
    setEdited(new Set())
    onSubmit(toMovieInput(values))
  }

  const errors: FieldErrors<keyof MovieFormValues> = { ...clientErrors }
  for (const name of ['title', 'releaseYear', 'rating'] as const) {
    if (!errors[name] && serverFieldErrors[name] && !editedSinceServerError.has(name)) {
      errors[name] = serverFieldErrors[name]
    }
  }

  return { values, errors, setField, handleSubmit, isEdit: movie !== null }
}
