# fe-angular

Demonstrační frontend (Angular + TypeScript) pro výuku. Spravuje filmy přes backend `be-springboot`: přihlášení, seznam s hledáním, řazením a stránkováním, přidání, úprava a smazání (s potvrzením).

Aplikace používá **Angular Material**. Ke každé komponentě, která Material používá, je vedle ní soubor **`*.plain.txt`** se srovnatelným kódem bez Materialu (viz [Soubory `.plain.txt`](#soubory-plaintxt)). Architektura odpovídá projektu `fe-react` (model, služby, komponenty, stránky, ochrana cest, interceptory).

## Požadavky

- Node.js 22.12+ (Angular CLI 21) a npm 10+ (zkoušeno s Node 22.20 a npm 10.9)
- Běžící backend `be-springboot` na `http://localhost:8080` (viz `../be-springboot`, spuštění `./mvnw spring-boot:run`)
- **Používejte `localhost`, ne `127.0.0.1`.** JWT cookie nastavuje backend; mezi porty `4200` a `8080` se sdílí jen pro stejné jméno hostu. Backend má v CORS povolen origin `http://localhost:4200`.
- Přihlašovací údaje z dummy dat backendu: `demo` / `demo` (nastavují se v `application.properties` backendu).

## Spuštění

```bash
npm install          # instalace závislostí (soubor .npmrc zapíná legacy-peer-deps, viz níže)
npm start            # vývojový server na http://localhost:4200  (= ng serve)
npm run build        # produkční build do dist/fe-angular
```

Adresa backendu, úroveň logování a název cookie s JWT jsou v `src/environments/`:

| Soubor | Použití |
|---|---|
| `environment.development.ts` | `ng serve` (nahrazuje `environment.ts` přes `fileReplacements` v `angular.json`) |
| `environment.ts` | produkční build |

Hodnoty: `apiUrl` (výchozí `http://localhost:8080`), `logLevel` (`debug` ve vývoji, `warn` v produkci), `jwtCookieName` (`JWT`, musí odpovídat `app.jwt.cookie-name` v backendu).

Při spuštění v prostředí bez interaktivního terminálu (CI, skripty) nastavte `NG_CLI_ANALYTICS=false`, jinak Angular CLI čeká na odpověď na dotaz o analytice.

## Testy a lint

```bash
npm test                                          # všechny testy ve sledovacím režimu (ng test)
npx ng test --no-watch                            # všechny testy jednorázově
npx ng test --no-watch --include "src/app/core/**/*.spec.ts"   # jeden soubor / složka
npx ng test --no-watch --filter "PagerComponent"  # testy podle názvu
npx ng lint                                       # ESLint (angular-eslint)
```

Testy běží ve **Vitestu** (výchozí runner Angularu 21) v jsdom. HTTP se mockuje přes `HttpTestingController`, backend tedy není potřeba.

- **Úroveň 1 – datová a auth vrstva:** `core/*.spec.ts`, `interceptors/interceptors.spec.ts`, `services/*.spec.ts`, `guards/auth.guard.spec.ts`, `model/movie-query.spec.ts`. Pokrývají čtení JWT z cookie a hlavičku `Authorization` (interceptor), automatické odhlášení po expiraci (fake timery), reakci na 401, převod chyb na `ApiError`, sestavení parametrů listu a guardy.
- **Úroveň 2 – komponenty:** `components/components.spec.ts`. Formulář pro přidání i editaci (předvyplnění, validace, odeslání, chyby ze serveru, dvojí odeslání), potvrzovací dialog (smazání až po potvrzení), tabulka, stránkování, přihlašovací formulář a layout.

Soubory `*.plain.txt` se netestují – jsou jen k prohlížení.

## Jak byl projekt vytvořen

```bash
npx @angular/cli@21 new fe-angular --routing --style=css --skip-git --ssr=false --zoneless --ai-config=none --defaults
cd fe-angular
echo "legacy-peer-deps=true" > .npmrc      # viz poznámka níže
npm install
npx ng add @angular/material               # Angular Material + téma (src/material-theme.scss)
npx ng generate environments               # src/environments (adresa backendu apod.)
npx ng add angular-eslint@21               # lint
```

Poznámky:

- Používá se **Angular 21**, protože Angular CLI 22 vyžaduje Node ≥ 22.22.3. S novějším Node lze projekt zvýšit na aktuální verzi (`ng update`).
- `npm install` na čerstvě vygenerovaném projektu padá na chybě npm 10 (`Cannot read properties of null (reading 'edgesOut')`, problém s peer závislostmi). Řeší ji `legacy-peer-deps=true` v `.npmrc` (soubor je v repozitáři, studenti nemusí nic dělat).
- `ng new` s volbou `--zoneless` vytvoří aplikaci bez Zone.js (změny se detekují přes signály).
- `ng add angular-eslint` bez čísla verze nainstaluje nejnovější verzi, která nemusí odpovídat verzi Angularu; proto `@21`.

Použité hlavní verze: Angular 21.2, Angular Material 21.2, RxJS 7.8, TypeScript 5.9, Vitest 4 (přesné verze jsou v `package.json`).

## Knihovny a jak se zapojují

| Knihovna | Proč | Zapojení |
|---|---|---|
| `@angular/material` + `@angular/cdk` | komponenty UI (tabulka, dialogy, formulářová pole, stránkování, snackbar) | téma v `src/material-theme.scss` (přidává `ng add`), komponenty se importují přímo v `imports` standalone komponent |
| `@angular/router` | routing, guardy, parametry v URL | `provideRouter(routes)` v `app.config.ts`, cesty v `app.routes.ts` |
| `@angular/common/http` | HTTP klient | `provideHttpClient(withInterceptors([authInterceptor, errorInterceptor]))` v `app.config.ts` |
| `@angular/forms` | reaktivní formuláře a validace | `ReactiveFormsModule` v komponentách formulářů |
| `rxjs` | asynchronní toky (HTTP, debounce) | služby vracejí `Observable`, stránka filmů používá `rxResource` |
| `vitest`, `jsdom` | testy | výchozí runner `ng test` (`@angular/build:unit-test`) |
| `angular-eslint` | lint | `eslint.config.js`, `ng lint` |

Angular Material v Reactu nemá obdobu 1:1: místo TanStack Query se data načítají přes `rxResource` (signály + RxJS) a o stránkování, řazení a hledání rozhoduje URL (query parametry).

## Architektura

```
src/
  environments/        konfigurace (adresa backendu, úroveň logování, název cookie)
  app/
    core/              obecné utility: logger, cookies, jwt, validátory, GlobalErrorHandler
    model/             typy (Movie, Page, MovieQuery, AuthUser), ApiError, parsování URL parametrů
    interceptors/      authInterceptor (double submit), errorInterceptor (převod chyb, 401)
    services/          AuthService, MovieService, NotificationService
    guards/            authGuard, guestGuard (CanActivateFn)
    components/        znovupoužitelné komponenty (layout, login form, search box, table, pager, dialogy)
    pages/             LoginPage, MoviesPage – skládají komponenty a služby
    testing/           pomocníci pro testy
```

Závislosti směřují shora dolů: `pages` → `components`/`services` → `model`/`core`. Komponenty v `components/` jsou „hloupé“ (vstupy `input()` a výstupy `output()`), o datech a navigaci rozhodují stránky.

### Přihlášení a autorizace (JWT jako double submit cookie)

1. `POST /api/auth/login` – backend nastaví JWT do **čitelné** (ne-HttpOnly) cookie.
2. `authInterceptor` u každého požadavku na backend použije `withCredentials: true` (cookie se pošle sama) **a** stejný token přečte z cookie a pošle v hlavičce `Authorization: Bearer ...`. Backend požadavek přijme jen tehdy, když se obě hodnoty shodují.
3. `AuthService` (signály) drží přihlášeného uživatele, po obnovení stránky ho obnoví z cookie a **automaticky odhlásí** po expiraci JWT (časovač) i po odpovědi 401.
4. Cesta `/movies` je chráněná `authGuard`: nepřihlášený je přesměrován na `/login?redirect=…` a po přihlášení se vrátí. Přihlášený uživatel na `/login` je přesměrován na seznam (`guestGuard`).

Cookie je čitelná z JavaScriptu, proto je zranitelná vůči XSS – ukázka demonstruje mechanismus double submit, ne nejbezpečnější variantu.

### Logování

Celá aplikace loguje jen přes `LoggerService` (úrovně debug/info/warn/error, úroveň z `environment.logLevel`). Výstup lze přesměrovat na jednom místě pomocí `setSink(...)`. Loguje se přihlášení a odhlášení (nikdy ne heslo nebo JWT), neúspěšné HTTP požadavky a zachycené chyby.

### Zpracování chyb

- `errorInterceptor` je jediné místo, které převádí `HttpErrorResponse` na `ApiError` (`status`, `code`, `message`, `fieldErrors`); výpadek spojení má `status` 0 a kód `NETWORK_ERROR`. Zároveň chyby loguje a při 401 odhlásí uživatele.
- Chyby polí z backendu (400) se ve formuláři zobrazí u příslušných polí (`setErrors({ server })`), ostatní chyby jako hláška ve formuláři nebo snackbar; seznam má stavy načítání, prázdný a chybový s tlačítkem „Zkusit znovu“.
- Neočekávané chyby zachytává vlastní `GlobalErrorHandler` (`core/global-error-handler.ts`, zaregistrovaný jako `ErrorHandler`). Angular do něj přesměrovává i `window.onerror` a nezachycené promise (`provideBrowserGlobalErrorListeners`). Chyba se zaloguje a uživatel vidí srozumitelnou hlášku.

## Soubory `.plain.txt`

Ke každé komponentě, která používá Angular Material, existuje vedle ní soubor `<název>.component.plain.txt` se **srovnatelným kódem bez Materialu** (nativní `<table>`, `<dialog>`, `<select>`, `<input>` a pár tříd ze `src/styles.plain.txt`). Slouží jen k prohlížení a porovnání, aby studenti viděli, co Material přidává:

| Material verze | Plain verze |
|---|---|
| `components/*.component.ts` | `components/*.component.plain.txt` |
| `pages/movies-page.component.ts` | `pages/movies-page.component.plain.txt` (dialogy jsou stav stránky místo `MatDialog`) |
| `services/notification.service.ts` (MatSnackBar) | `services/notification.service.plain.txt` (signály + komponenta `app-notifications`) |
| `src/styles.css` + `material-theme.scss` | `src/styles.plain.txt` |

Soubory `.plain.txt` nejsou součástí buildu ani routingu, Angular je nezpracovává ani nerenderuje a netestují se. Při změně komponenty je třeba odpovídající `.plain.txt` aktualizovat ručně, aby zůstal funkčně ekvivalentní.
