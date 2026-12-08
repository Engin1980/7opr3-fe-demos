import { expect, test } from '@playwright/test'
import { DEMO, addMovie, bodyRows, login, search, uniqueTitle } from './helpers'

test.describe('přihlášení a ochrana cest', () => {
  test('nepřihlášený je přesměrován na přihlášení a po přihlášení se vrátí zpět', async ({ page }) => {
    await page.goto('movies?q=matrix')
    await expect(page).toHaveURL(/login/)
    await expect(page).toHaveURL(/redirect=/)

    await page.getByLabel('Login').fill(DEMO.login)
    await page.getByLabel('Heslo').fill(DEMO.password)
    await page.getByRole('button', { name: /^Přihlásit/ }).click()

    await expect(page).toHaveURL(/movies\?.*q=matrix/)
    await expect(page.getByRole('button', { name: 'Přidat film' })).toBeVisible()
  })

  test('prázdný formulář ukáže chyby a špatné heslo chybu přihlášení', async ({ page }) => {
    await page.goto('login')
    await page.getByRole('button', { name: /^Přihlásit/ }).click()
    await expect(page.getByText('Zadejte login.')).toBeVisible()
    await expect(page.getByText('Zadejte heslo.')).toBeVisible()

    await page.getByLabel('Login').fill(DEMO.login)
    await page.getByLabel('Heslo').fill('spatne-heslo')
    await page.getByRole('button', { name: /^Přihlásit/ }).click()
    await expect(page.getByRole('alert')).toContainText(/login nebo heslo/i)
    await expect(page).toHaveURL(/login/)
  })

  test('přihlášení přežije obnovení stránky, odhlášení ukončí relaci', async ({ page }) => {
    await login(page)
    await page.reload()
    await expect(page.getByRole('button', { name: 'Přidat film' })).toBeVisible()

    await page.getByRole('button', { name: 'Odhlásit' }).click()
    await expect(page).toHaveURL(/login/)

    await page.goto('movies')
    await expect(page).toHaveURL(/login/) // cookie je smazaná, guard znovu přesměruje
  })

  test('neplatný token: backend vrátí 401 a aplikace uživatele odhlásí', async ({ page, context }) => {
    // Cookie vypadá jako platný JWT (budoucí expirace), ale backend ji kvůli podpisu odmítne.
    const payload = Buffer.from(JSON.stringify({ sub: 'demo', exp: Math.floor(Date.now() / 1000) + 600 }))
      .toString('base64url')
    const fake = `${Buffer.from('{"alg":"HS256"}').toString('base64url')}.${payload}.podvrzeny-podpis`
    await context.addCookies([{ name: 'JWT', value: fake, url: 'http://localhost:8080' }])

    await page.goto('movies')

    await expect(page).toHaveURL(/login/)
    await expect(page.getByText(/Přihlášení není platné/)).toBeVisible()
  })

  test('po expiraci JWT je uživatel automaticky odhlášen', async ({ page }) => {
    test.setTimeout(75_000) // backend profil "e2e": platnost JWT 30 s
    await login(page)

    await expect(page.getByText(/Platnost přihlášení vypršela/)).toBeVisible({ timeout: 45_000 })
    await expect(page).toHaveURL(/login/)
  })
})

test.describe('seznam filmů: hledání, řazení, stránkování', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
    await expect(bodyRows(page).first()).toBeVisible()
  })

  test('hledání filtruje podle názvu bez ohledu na velikost písmen a ukládá se do URL', async ({ page }) => {
    await search(page, 'THE MATRIX')
    await expect(page).toHaveURL(/q=THE(\+|%20)MATRIX/)
    await expect(bodyRows(page)).toHaveCount(1)
    await expect(bodyRows(page).first()).toContainText('The Matrix')

    await search(page, 'neexistujici-film-xyz')
    await expect(page.getByText('Žádné filmy neodpovídají hledání.')).toBeVisible()
  })

  test('řazení podle roku přepíná směr', async ({ page }) => {
    const years = async () =>
      (await bodyRows(page).evaluateAll((rows) => rows.map((r) => Number(r.querySelectorAll('td')[1].textContent))))

    await page.getByRole('button', { name: /^Rok/ }).click()
    await expect(page).toHaveURL(/sort=releaseYear/)
    await expect.poll(async () => (await years()).join()).toBe((await years()).slice().sort((a, b) => a - b).join())
    const ascending = await years()

    await page.getByRole('button', { name: /^Rok/ }).click()
    await expect(page).toHaveURL(/dir=desc/)
    await expect.poll(async () => (await years())[0]).toBeGreaterThanOrEqual(ascending[ascending.length - 1])
    const descending = await years()
    expect(descending).toEqual(descending.slice().sort((a, b) => b - a))
  })

  test('stránkování: další stránka má jiné filmy a stránka je v URL', async ({ page }) => {
    const firstTitle = await bodyRows(page).first().locator('td').first().innerText()

    await page.getByRole('button', { name: 'Další' }).click()
    await expect(page).toHaveURL(/page=1/)
    await expect(bodyRows(page).first().locator('td').first()).not.toHaveText(firstTitle)

    await page.getByRole('button', { name: 'Předchozí' }).click()
    await expect(bodyRows(page).first().locator('td').first()).toHaveText(firstTitle)
  })
})

test.describe('filmy: přidání, úprava a smazání', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
  })

  test('formulář neodešle neplatná data', async ({ page }) => {
    await page.getByRole('button', { name: 'Přidat film' }).click()
    const dialog = page.getByRole('dialog')
    await dialog.getByLabel('Název').fill('')
    await dialog.getByLabel(/Hodnocení/).fill('9')
    await dialog.getByRole('button', { name: 'Uložit' }).click()

    await expect(dialog.getByText(/Název.*povinn/)).toBeVisible()
    await expect(dialog.getByText(/Hodnocení.*(0 a 5|nejvýše 5)/)).toBeVisible()
    await dialog.getByRole('button', { name: 'Zrušit' }).click()
    await expect(dialog).toBeHidden()
  })

  test('celý životní cyklus: přidat, upravit (stejný formulář), smazat s potvrzením', async ({ page }) => {
    const title = uniqueTitle('film')
    const renamed = `${title} (upraveno)`

    // přidání
    await addMovie(page, title, 2023, 5)
    await search(page, title)
    await expect(bodyRows(page)).toHaveCount(1)
    await expect(bodyRows(page).first()).toContainText(title)
    await expect(bodyRows(page).first()).toContainText('demo') // kdo film přidal
    await expect(bodyRows(page).first()).toContainText('5 / 5')

    // úprava: formulář je předvyplněný
    await page.getByRole('button', { name: `Upravit ${title}` }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByLabel('Název')).toHaveValue(title)
    await expect(dialog.getByLabel('Rok vydání')).toHaveValue('2023')
    await dialog.getByLabel('Název').fill(renamed)
    await dialog.getByLabel(/Hodnocení/).fill('2')
    await dialog.getByRole('button', { name: 'Uložit' }).click()
    await expect(page.getByText('Film byl upraven.')).toBeVisible()
    await search(page, renamed)
    await expect(bodyRows(page)).toHaveCount(1)
    await expect(bodyRows(page).first()).toContainText('2 / 5')

    // smazání: zrušení nic nesmaže
    await page.getByRole('button', { name: `Smazat ${renamed}` }).click()
    await page.getByRole('dialog').getByRole('button', { name: 'Zrušit' }).click()
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect(bodyRows(page)).toHaveCount(1)

    // smazání: potvrzení smaže
    await page.getByRole('button', { name: `Smazat ${renamed}` }).click()
    await expect(page.getByRole('dialog')).toContainText(renamed)
    await page.getByRole('dialog').getByRole('button', { name: 'Smazat' }).click()
    await expect(page.getByText(/byl smazán/)).toBeVisible()
    await expect(page.getByText('Žádné filmy neodpovídají hledání.')).toBeVisible()
  })
})

test.describe('stránka Counter', () => {
  test('z hlavní stránky vede odkaz na čítač, tlačítko zvyšuje číslo o jedna', async ({ page }) => {
    await login(page)
    await page.getByRole('link', { name: 'Counter' }).click()
    await expect(page).toHaveURL(/counter/)

    const value = page.getByTestId('counter-value')
    await expect(value).toHaveText('0')
    await page.getByRole('button', { name: 'Zvýšit o 1' }).click()
    await page.getByRole('button', { name: 'Zvýšit o 1' }).click()
    await expect(value).toHaveText('2')
  })
})
