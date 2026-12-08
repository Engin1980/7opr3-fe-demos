# fe-react

Demonstrační frontend (React + TypeScript) pro výuku. Spravuje filmy přes backend `be-springboot`: přihlášení, seznam s hledáním, řazením a stránkováním, přidání, úprava a smazání (s potvrzením).

Stejná aplikace je dostupná ve **dvou variantách UI na různých cestách**:

| Cesta | UI |
|---|---|
| `/plain/...` | čisté HTML + vlastní CSS (bez UI knihovny) |
| `/mui/...` | MUI (Material UI) |

Obě varianty sdílejí všechno kromě vykreslení (model, API klient, auth, hooky, routing, logika formulářů), takže je vidět, co UI knihovna mění a co ne. Mezi variantami se dá přepínat odkazem v hlavičce.

## Požadavky

- Node.js 22+ a npm 10+
- Běžící backend `be-springboot` na `http://localhost:8080` (viz `../be-springboot`, spuštění `./mvnw spring-boot:run`)
- **Používejte `localhost`, ne `127.0.0.1`.** JWT cookie nastavuje backend; mezi porty `5173` a `8080` se sdílí jen pro stejné jméno hostu. Backend má v CORS povolen origin `http://localhost:5173`.
- Přihlašovací údaje z dummy dat backendu: `demo` / `demo` (nastavují se v `application.properties` backendu).

## Spuštění

```bash
npm install          # instalace závislostí
npm run dev          # vývojový server na http://localhost:5173
npm run build        # kontrola typů (tsc) + produkční build do dist/
npm run preview      # náhled produkčního buildu
```

Port `5173` je pevně daný (`strictPort`), protože ho backend povoluje v CORS.

Adresa backendu a úroveň logování jsou v souborech `.env.development` a `.env.production` (proměnné s prefixem `VITE_`, čte je jen `src/config/env.ts`):

| Proměnná | Význam | Výchozí |
|---|---|---|
| `VITE_API_URL` | adresa backendu | `http://localhost:8080` |
| `VITE_LOG_LEVEL` | `debug` / `info` / `warn` / `error` | `info` |
| `VITE_JWT_COOKIE_NAME` | název cookie s JWT (musí odpovídat `app.jwt.cookie-name` v backendu) | `JWT` |

Poznámka: po instalaci nové závislosti za běhu `npm run dev` vývojový server restartujte (Vite jinak hlásí `Outdated Optimize Dep`).

## Testy a lint

```bash
npm test                              # všechny testy (jednorázově)
npm run test:watch                    # sledování změn
npx vitest run src/ui/ui.test.tsx     # jeden soubor
npx vitest run -t "Pager"             # testy podle názvu
npm run lint                          # oxlint
```

Testy používají **Vitest + React Testing Library**, HTTP backend je mockovaný přes **MSW** (testy tedy nepotřebují běžící backend).

- **Úroveň 1 – datová a auth vrstva:** `src/lib/*.test.ts`, `src/api/*.test.ts`, `src/model/validation.test.ts`, `src/services/**/*.test.tsx`, `src/routes/guard.test.tsx`. Pokrývají čtení JWT z cookie a hlavičku `Authorization`, automatické odhlášení po expiraci (fake timery), reakci na 401, sestavení parametrů listu, hooky pro filmy a ochranu cest.
- **Úroveň 2 – komponenty:** `src/ui/ui.test.tsx`. Jedna sada testů se spouští přes `describe.each` nad **oběma** implementacemi rozhraní `UiKit` (`plain` i `mui`), takže se varianty nemohou rozejít v chování, které stránky předpokládají.

## Jak byl projekt vytvořen

```bash
npm create vite@latest fe-react -- --template react-ts    # šablona Vite + React + TypeScript
cd fe-react
npm install
npm install @tanstack/react-query @tanstack/react-router  # data a routing
npm install @mui/material @emotion/react @emotion/styled  # MUI (jen varianta /mui)
npm install -D vitest jsdom @testing-library/react @testing-library/user-event \
  @testing-library/jest-dom @testing-library/dom msw      # testy
```

Použité hlavní verze: React 19, Vite 8, TypeScript 7, TanStack Query 5, TanStack Router 1, MUI 9, Vitest 5, MSW 3 (přesné verze jsou v `package.json`). Lint zajišťuje `oxlint` (součást šablony).

Úpravy oproti šabloně: `vite.config.ts` (pevný port a sekce `test`), skript `test` v `package.json`, odstraněné ukázkové soubory šablony.

## Knihovny a jak se zapojují

| Knihovna | Proč | Zapojení |
|---|---|---|
| `@tanstack/react-router` | routing, guardy, parametry v URL | `src/routes/router.tsx` – `createRouter`, v `app/App.tsx` `<RouterProvider context={{ auth }}>` |
| `@tanstack/react-query` | načítání a cache dat, mutace, invalidace | `<QueryClientProvider>` v `app/App.tsx`, hooky v `src/services/movies` |
| `@mui/material` (+ emotion) | komponenty varianty `/mui` | pouze `src/ui/mui`; načítá se líně, varianta `/plain` MUI nestahuje |
| `vitest`, `@testing-library/*`, `jsdom` | testy | `vite.config.ts` → `test`, `src/test/setup.ts` |
| `msw` | mock backendu v testech | `src/test/server.ts` (`setupServer`), handlery se přidávají v testech přes `server.use(...)` |

Router používá **code-based** definici cest (bez generátoru souborů), aby byla celá definice vidět na jednom místě.

## Architektura

```
src/
  config/       env.ts – jediné místo, které čte proměnné prostředí
  lib/          logger, cookies, jwt, useDebouncedValue (obecné utility)
  model/        typy (Movie, Page, MovieQuery, AuthUser), ApiError, validační pravidla
  api/          httpClient (jediný vstup do backendu), authApi, moviesApi
  services/     logika aplikace bez UI
    auth/         AuthProvider, useAuth, obnovení relace z cookie
    movies/       useMovies, useSaveMovie, useDeleteMovie, klíče cache
    notifications/ zprávy pro uživatele
    forms/        headless hooky formulářů (hodnoty, validace, chyby ze serveru)
  ui/           vykreslení
    contract.ts   rozhraní UiKit – seznam komponent a jejich props
    plain/        implementace bez knihovny (HTML + plain.css, scoped na .plain-ui)
    mui/          implementace s MUI
    loadKit.ts    líné načtení kitu podle varianty
  pages/        LoginPage, MoviesPage – znají jen UiKit, ne konkrétní implementaci
  routes/       router, guardy, UiShell (poskytne kit stránkám)
  app/          App (providery), GlobalErrorBoundary, globální handlery chyb
  test/         setup testů, MSW server, pomocníci
```

Závislosti směřují shora dolů: `pages` → `services` → `api` → `model`/`lib`. Stránky používají UI jen přes `useUi()`, takže přidání další varianty UI znamená napsat další `UiKit`.

### Přihlášení a autorizace (JWT jako double submit cookie)

1. `POST /api/auth/login` – backend nastaví JWT do **čitelné** (ne-HttpOnly) cookie.
2. `src/api/httpClient.ts` u každého požadavku použije `credentials: 'include'` (cookie se pošle sama) **a** stejný token přečte z cookie a pošle v hlavičce `Authorization: Bearer ...`. Backend požadavek přijme jen tehdy, když se obě hodnoty shodují.
3. `AuthProvider` drží přihlášeného uživatele, po obnovení stránky ho obnoví z cookie (`session.ts`) a **automaticky odhlásí** po expiraci JWT (časovač) i po jakékoli odpovědi 401.
4. Cesty `/…/movies` chrání guard v `routes/router.tsx` (`beforeLoad`): nepřihlášený je přesměrován na `/…/login?redirect=…` a po přihlášení se vrátí. Při změně stavu přihlášení se guardy vyhodnotí znovu (`router.invalidate()` v `app/App.tsx`).

Cookie je čitelná z JavaScriptu, proto je zranitelná vůči XSS – ukázka demonstruje mechanismus double submit, ne nejbezpečnější variantu.

### Logování

Celá aplikace loguje jen přes `src/lib/logger.ts` (úrovně debug/info/warn/error, úroveň z `VITE_LOG_LEVEL`). Výstup lze přesměrovat na jednom místě pomocí `logger.setSink(...)`. Loguje se přihlášení a odhlášení (nikdy ne heslo nebo JWT), neúspěšné HTTP požadavky a zachycené chyby.

### Zpracování chyb

- Každá chyba komunikace se v `httpClient` převede na `ApiError` (`status`, `code`, `message`, `fieldErrors`); výpadek spojení má `status` 0 a kód `NETWORK_ERROR`.
- Chyby polí z backendu (400) se zobrazí u polí formuláře (`useMovieForm`), ostatní chyby jako hláška ve formuláři nebo notifikace; seznam má stavy načítání, prázdný a chybový s tlačítkem „Zkusit znovu“.
- Neočekávané chyby: `GlobalErrorBoundary` (chyby při vykreslování), `window.onerror` + `unhandledrejection` (`app/globalErrorHandlers.ts`) a chybová komponenta routeru (`routes/RouteError.tsx`). Všechny jdou do loggeru a uživatel vidí srozumitelnou hlášku, ne prázdnou stránku.

### Jak se liší `/plain` a `/mui`

Rozhraní komponent je v `src/ui/contract.ts`. Obě implementace dostávají stejné props a sdílejí logiku formulářů z `src/services/forms`; liší se jen značkami a styly. Styly se nemíchají: plain CSS je omezené na `.plain-ui` a MUI používá `ScopedCssBaseline`, takže reset MUI neovlivní okolní stránku. Plain dialogy používají nativní `<dialog>` (focus trap, Esc a znepřístupnění pozadí zajišťuje prohlížeč), MUI dialogy vlastní `Dialog`.

Parametry seznamu (`?q=&sort=&dir=&page=&size=`) jsou v URL, takže jde odkaz sdílet a funguje tlačítko Zpět. Stránkování je číslované od 0 stejně jako v backendu.
