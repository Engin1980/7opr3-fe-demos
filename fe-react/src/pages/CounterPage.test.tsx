import { act, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { App } from '../app/App'
import { router } from '../routes/router'

describe.each(['plain', 'mui'])('stránka Counter (%s)', (variant) => {
  it('tlačítko zvyšuje číslo o jedna a stránka je dostupná bez přihlášení', async () => {
    render(<App />)
    await act(() => router.navigate({ href: `/${variant}/counter` }))

    expect(await screen.findByTestId('counter-value')).toHaveTextContent('0')
    const button = screen.getByRole('button', { name: 'Zvýšit o 1' })
    await userEvent.click(button)
    await userEvent.click(button)
    expect(screen.getByTestId('counter-value')).toHaveTextContent('2')
    expect(router.state.location.pathname).toBe(`/${variant}/counter`)
  })
})
