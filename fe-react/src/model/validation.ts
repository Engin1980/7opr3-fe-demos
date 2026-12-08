import type { MovieInput } from './movie'

export type FieldErrors<K extends string = string> = Partial<Record<K, string>>

export interface MovieFormValues {
  title: string
  releaseYear: string
  rating: string
}

export const MOVIE_LIMITS = { minYear: 1888, maxYear: 2100, maxRating: 5, maxTitle: 200 }

/** Klientská validace formuláře filmu (stejná pravidla jako na backendu). */
export function validateMovie(values: MovieFormValues): FieldErrors<keyof MovieFormValues> {
  const errors: FieldErrors<keyof MovieFormValues> = {}
  const title = values.title.trim()
  if (!title) errors.title = 'Název je povinný.'
  else if (title.length > MOVIE_LIMITS.maxTitle)
    errors.title = `Název může mít nejvýše ${MOVIE_LIMITS.maxTitle} znaků.`

  const year = Number(values.releaseYear)
  if (values.releaseYear.trim() === '' || !Number.isInteger(year))
    errors.releaseYear = 'Zadejte rok jako celé číslo.'
  else if (year < MOVIE_LIMITS.minYear || year > MOVIE_LIMITS.maxYear)
    errors.releaseYear = `Rok musí být mezi ${MOVIE_LIMITS.minYear} a ${MOVIE_LIMITS.maxYear}.`

  const rating = Number(values.rating)
  if (values.rating.trim() === '' || !Number.isInteger(rating))
    errors.rating = 'Zadejte hodnocení jako celé číslo.'
  else if (rating < 0 || rating > MOVIE_LIMITS.maxRating)
    errors.rating = `Hodnocení musí být mezi 0 a ${MOVIE_LIMITS.maxRating}.`

  return errors
}

export function toMovieInput(values: MovieFormValues): MovieInput {
  return {
    title: values.title.trim(),
    releaseYear: Number(values.releaseYear),
    rating: Number(values.rating),
  }
}

export function validateLogin(values: { login: string; password: string }) {
  const errors: FieldErrors<'login' | 'password'> = {}
  if (!values.login.trim()) errors.login = 'Zadejte login.'
  if (!values.password) errors.password = 'Zadejte heslo.'
  return errors
}
