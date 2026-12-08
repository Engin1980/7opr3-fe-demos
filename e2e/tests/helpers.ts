import { expect, type Page } from '@playwright/test'

export const DEMO = { login: 'demo', password: 'demo' }

/** Unikátní název filmu, aby se paralelní testy (a různé frontendy) navzájem neovlivňovaly. */
export function uniqueTitle(label: string): string {
  return `E2E ${label} ${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

export async function login(page: Page, credentials = DEMO) {
  await page.goto('login')
  await page.getByLabel('Login').fill(credentials.login)
  await page.getByLabel('Heslo').fill(credentials.password)
  await page.getByRole('button', { name: /^Přihlásit/ }).click()
  await expect(page.getByRole('button', { name: 'Přidat film' })).toBeVisible()
}

export async function search(page: Page, text: string) {
  await page.getByLabel('Hledat v názvu').fill(text)
}

/** Řádky těla tabulky (bez hlavičky). */
export function bodyRows(page: Page) {
  return page.getByRole('row').filter({ hasNot: page.getByRole('columnheader') })
}

/** Přidá film přes dialog a počká na potvrzení. */
export async function addMovie(page: Page, title: string, year = 2024, rating = 4) {
  await page.getByRole('button', { name: 'Přidat film' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Název').fill(title)
  await dialog.getByLabel('Rok vydání').fill(String(year))
  await dialog.getByLabel(/Hodnocení/).fill(String(rating))
  await dialog.getByRole('button', { name: 'Uložit' }).click()
  await expect(page.getByText('Film byl přidán.')).toBeVisible()
  await expect(dialog).toBeHidden()
}
