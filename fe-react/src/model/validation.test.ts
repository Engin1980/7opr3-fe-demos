import { describe, expect, it } from 'vitest'
import { toMovieInput, validateLogin, validateMovie } from './validation'

const valid = { title: 'Matrix', releaseYear: '1999', rating: '5' }

describe('validateMovie', () => {
  it('platná data nemají chyby', () => {
    expect(validateMovie(valid)).toEqual({})
  })

  it('hlídá povinný název, rozsah roku a hodnocení', () => {
    const errors = validateMovie({ title: '  ', releaseYear: '1500', rating: '9' })
    expect(errors.title).toBeDefined()
    expect(errors.releaseYear).toBeDefined()
    expect(errors.rating).toBeDefined()
  })

  it('odmítne necelá a prázdná čísla', () => {
    expect(validateMovie({ ...valid, releaseYear: '' }).releaseYear).toBeDefined()
    expect(validateMovie({ ...valid, rating: '2.5' }).rating).toBeDefined()
  })

  it('převede hodnoty formuláře na vstup API', () => {
    expect(toMovieInput({ ...valid, title: ' Matrix ' })).toEqual({
      title: 'Matrix',
      releaseYear: 1999,
      rating: 5,
    })
  })
})

describe('validateLogin', () => {
  it('vyžaduje login i heslo', () => {
    expect(Object.keys(validateLogin({ login: '', password: '' }))).toEqual(['login', 'password'])
    expect(validateLogin({ login: 'demo', password: 'x' })).toEqual({})
  })
})
