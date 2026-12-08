Implementuješ jednoduchou demonstrační aplikaci pro studenty. Ve složce bude jeden backend a dva nezávislé frontendy (React a Angular).

# Backend (složka "be-springboot")

Spring Boot aplikace v aktuální verzi s H2 in-memory databází a Spring Data JPA. Data nejsou perzistentní při vypnutí aplikace; při spuštění se naplní dummy daty. Konfigurace pouze přes application.properties (žádné .env soubory). Role se neřeší.

## Entity
- AppUser: login, password hash.
- Movie: název, rok vydání, datum přidání do systému, kdo ho přidal (AppUser), rating (celé číslo 0-5).

## Endpointy
- Uživatel: přihlášení a odhlášení. Registrace, editace a mazání uživatele se neřeší.
- Film: přidání, editace, odebrání.
- Film: list s filtrováním, řazením a stránkováním. Parametry: `contains-pattern` (podřetězec v názvu filmu), `sort-column` (id, title, releaseYear, addedAt, addedBy, rating), `sort-direction` (asc/desc, výchozí asc), `page-index` (číslováno od 0), `page-size` (1-100, výchozí 10). Odpověď: `{items, pageIndex, pageSize, totalItems, totalPages}`. Chyby mají jednotný tvar `{status, code, message, fieldErrors}`.

## Security
- Autentizace a autorizace přes JWT jako double submit cookie.
- Backend po přihlášení nastaví JWT do čitelné (ne-HttpOnly) cookie, kterou frontend umí vyčíst z JavaScriptu.
- U každého autorizovaného požadavku se zpět posílá JWT dvakrát: automaticky v cookie (`withCredentials` / `credentials: 'include'`) a ručně v hlavičce `Authorization: Bearer <jwt>`, kterou frontend sestaví z hodnoty přečtené z cookie.
- Backend požadavek přijme jen tehdy, když se hodnota v cookie shoduje s hodnotou v hlavičce a JWT je platný (podpis, expirace). Při odhlášení backend cookie smaže.
- Poznámka pro studenty: ne-HttpOnly cookie je kvůli čitelnosti zranitelná vůči XSS; ukázka demonstruje mechanismus double submit, ne nejbezpečnější variantu.
- Hlavička s JWT je klasická HTTP autorizační hlavička: `Authorization: Bearer <jwt>`.
- JWT expiruje; po expiraci je uživatel odhlášen. Platnost se nastavuje v application.properties (výchozí 15 minut).
- Frontendy komunikují s backendem přímo; backend má nastavené CORS (povolené originy frontendů a `allowCredentials`), jejich hodnoty jsou v application.properties.

## Dummy data
- Vygenerují se dummy uživatelé a filmy.
- Jeden uživatel je speciální, určený pro přihlašování ve frontendech. Jeho login a heslo jsou definovány v application.properties a při startu se z nich vytvoří (heslo se ukládá jako hash).

# Frontendy - obecně

Cílem je jednoduchá webová aplikace, která konzumuje data z backendu a vyvolává jeho operace.
- Uživatel se může přihlásit a odhlásit. Po expiraci JWT je automaticky odhlášen.
- Po přihlášení vidí seznam filmů, který může stránkovat, řadit a prohledávat.
- Může film přidat, editovat nebo smazat. Pro přidání a editaci se používá stejná komponenta. Mazání vyžaduje potvrzení.
- Architektura se vhodně člení do vrstev (služby, model, komponenty a podobně), používají se znovu použitelné komponenty.
- Oba frontendy drží zhruba stejnou architekturu a rozčlenění (služby, model, komponenty), aby je šlo porovnávat.

# Frontendy - projekty

Jsou dva nezávislé projekty.

## fe-react (React, vite, tanstack a další běžné knihovny)
- Jedna aplikace, která obsahuje obě varianty UI na různých cestách:
  - `/plain/...` - komponenty bez UI knihovny (vlastní CSS),
  - `/mui/...` - komponenty s MUI.
- Sdílené jsou všechny vrstvy nezávislé na UI: model, API klient, auth, hooky a služby, routing a guardy.
- UI vrstva je rozdělena na `ui/plain/*` a `ui/mui/*`, obě se stejným rozhraním komponent (např. tabulka filmů, formulář filmu, potvrzovací dialog, stránkování, layout). Stránky jen vyberou implementaci podle větve routeru.
- MUI se používá jen ve větvi `/mui`; styly větví se nesmí navzájem ovlivňovat.

## fe-angular (Angular)
- Jedna aplikace, která vždy používá Angular Material.
- Ke každé komponentě je vedle ní textový soubor s příponou `.plain.txt` (např. `movie-table.component.plain.txt`) se srovnatelným kódem bez Angular Material.
- Soubory `.plain.txt` slouží jen k prohlížení a porovnání. Nezpracovávají se ani nerenderují přes Angular (nejsou součástí buildu ani routingu) a musí zůstat funkčně ekvivalentní odpovídající komponentě.

# Postup implementace

Kroky se provádějí postupně a každý lze zadat samostatně. Po dokončení a ověření se krok zaškrtne.

## Backend (be-springboot)

- [x] **B1. Závislosti a konfigurace**
  - Cíl: projekt má vše potřebné pro JPA, H2 a JWT a konfiguruje se jen přes application.properties.
  - Popis: přidat do pom.xml `spring-boot-starter-data-jpa`, H2 a knihovnu pro JWT (např. jjwt). V application.properties nastavit H2 in-memory, port, platnost JWT (výchozí 15 minut), tajný klíč JWT, povolené originy pro CORS, název cookie a login + heslo speciálního přihlašovacího uživatele. Žádné .env soubory.
  - Hotovo, když: aplikace startuje s H2 a hodnoty se načítají přes `@ConfigurationProperties`.

- [x] **B2. Entity a repository**
  - Cíl: model AppUser a Movie uložený v H2.
  - Popis: AppUser (id, login unikátní, passwordHash). Movie (id, název, rok vydání, datum přidání, odkaz na AppUser jako "kdo přidal", rating 0-5). Spring Data JPA repository pro obě entity.
  - Hotovo, když: entity se vytvoří v H2 a repository projdou testem uložení a načtení.

- [x] **B3. Dummy data**
  - Cíl: při startu je v databázi použitelná sada dat.
  - Popis: initializer vytvoří speciálního uživatele z application.properties (heslo uložené jako hash, např. BCrypt), několik dalších dummy uživatelů a desítky filmů (aby šlo ukázat stránkování a filtrování) s různými přidavateli a ratingy.
  - Hotovo, když: po startu je v H2 speciální uživatel a dummy filmy.

- [x] **B4. Security: JWT double submit cookie**
  - Cíl: přihlášení, odhlášení a ochrana endpointů.
  - Popis: `POST /api/auth/login` ověří login a heslo, vydá JWT a nastaví ho do čitelné (ne-HttpOnly) cookie. `POST /api/auth/logout` cookie smaže. Filtr u chráněných endpointů vyžaduje shodu JWT v cookie a v hlavičce `Authorization: Bearer`, ověří podpis a expiraci a nastaví autentizaci. Bez role. Bezstavová session. Zakázat výchozí CSRF a formulářové přihlášení Spring Security, protože ochranu zajišťuje double submit.
  - Hotovo, když: bez shody cookie a hlavičky nebo po expiraci vrací chráněný endpoint 401, po přihlášení 200.

- [x] **B5. CORS**
  - Cíl: frontendy z jiných originů mohou volat backend s cookie.
  - Popis: CORS konfigurace s originy z application.properties, `allowCredentials`, povolené metody a hlavičky včetně `Authorization`.
  - Hotovo, když: preflight požadavek z povoleného originu projde a z nepovoleného ne.

- [x] **B6. Filmy: CRUD a list**
  - Cíl: API pro práci s filmy.
  - Popis: DTO a validace (rating 0-5, název povinný, rok rozumný). `POST`, `PUT`, `DELETE` a `GET` jedné položky na `/api/movies`. List `GET /api/movies` s parametry `contains-pattern` (podřetězec v názvu, bez ohledu na velikost písmen), `sort-column` (povolený seznam sloupců), `page-index`, `page-size`; odpověď obsahuje položky a metadata stránkování (celkový počet, počet stránek). Při přidání se nastaví datum přidání a přidavatel podle přihlášeného uživatele. Jednotná chybová odpověď (404, 400, 401).
  - Hotovo, když: všechny operace fungují a mají testy včetně filtrování, řazení a stránkování.

- [x] **B7. Testy a dokumentace běhu**
  - Cíl: backend je ověřený a popsaný.
  - Popis: integrační testy přihlášení, odhlášení, expirace a ochrany endpointů (MockMvc). Aktualizovat CLAUDE.md o příkazy a architekturu.
  - Hotovo, když: `./mvnw verify` projde.

## Sdílené zadání pro frontendy

Oba frontendy implementují stejné vrstvy a funkce: model (typy Movie, stránkování, auth), API klient (cookie + hlavička `Authorization`, `withCredentials`), auth služba (přihlášení, odhlášení, čtení JWT z cookie, automatické odhlášení po expiraci), služba filmů, stránka přihlášení, stránka seznamu filmů (hledání, řazení, stránkování), sdílený formulář pro přidání a editaci, potvrzovací dialog mazání, ochrana cest pro nepřihlášené.

### Průřezové záležitosti (v obou frontendech, ověřenými standardními způsoby daného frameworku)

Cílem je, aby studenti viděli, jak se tyto věci řeší běžně. Použít idiomatická řešení, ne vlastní vynálezy, a v obou frontendech je držet architektonicky podobná.

- **Logování:** jedna centrální logovací služba (`logger`) s úrovněmi debug/info/warn/error, jediný vstupní bod pro všechna logování (žádné roztroušené `console.log`). Úroveň se řídí konfigurací prostředí (v produkčním buildu nižší úrovně vypnuté). Loguje se přihlášení a odhlášení (nikdy ne heslo ani JWT), neúspěšné požadavky na API a zachycené chyby. Výstup lze později přesměrovat na vzdálenou službu bez změny volajícího kódu.
- **Autentizace a autorizace:** přihlášení přes backend, JWT v cookie + hlavička `Authorization` (double submit, viz Backend), centrálně v jednom místě: v Reactu API klient a auth kontext, v Angularu `HttpInterceptor` a `AuthService`. Ochrana cest guardem (v Reactu chráněná routa, v Angularu `CanActivateFn`), přesměrování nepřihlášeného na přihlášení s návratem na původní cestu. Automatické odhlášení po expiraci JWT a při odpovědi 401.
- **Zpracování chyb a výjimek:**
  - Jednotný model chyby (typ `ApiError`: status, kód, zpráva, případně chyby polí) a převod HTTP chyb na něj na jednom místě (API klient / interceptor).
  - Globální zachytávání neočekávaných chyb: v Reactu `ErrorBoundary` + `window.onerror` / `unhandledrejection`, v Angularu vlastní `ErrorHandler`. Zachycené chyby jdou do loggeru a uživatel vidí srozumitelnou hlášku, ne pád aplikace.
  - Chyby požadavků (404, 400, 5xx, síť) se uživateli zobrazují jednotně (notifikace nebo chybový blok), validační chyby 400 se mapují k polím formuláře.
  - Stavy načítání a prázdných dat jsou součástí každého seznamu a formuláře.
- **Konfigurace:** adresa backendu a úroveň logování v konfiguraci prostředí (vite env / Angular `environment`), nikdy natvrdo v kódu.
- **Další základy:** validace formulářů na klientu, zabránění dvojímu odeslání, přístupnost základních prvků (labely, focus v dialogu).

## README frontendů

Každý frontend (`fe-react`, `fe-angular`) má v kořeni svého projektu `README.md`, který se píše průběžně a finalizuje v krocích R6 a A6. Obsahuje:
- **Jak byl projekt vytvořen:** přesné příkazy (např. `npm create vite@latest`, `ng new`), použité verze a volby a postup, kterým by student projekt založil od nuly.
- **Požadavky:** potřebná verze Node.js, npm, případně Angular CLI, běžící backend a jeho adresa.
- **Knihovny:** seznam použitých knihoven s důvodem použití (např. TanStack Query, MUI, Angular Material, MSW, Playwright) a jak se do projektu přidávají (příkaz `npm install ...` a základní zapojení, např. provider nebo import).
- **Spuštění:** instalace závislostí, vývojový server, produkční build, konfigurace adresy backendu.
- **Testy:** jak se spouští všechny testy, jak jeden soubor nebo test, jak se spouští lint a (u Reactu) co je potřeba k pokrytí obou větví `/plain` a `/mui`.
- **Architektura:** členění do vrstev a složek a umístění logování, autentizace a zpracování chyb.
- U `fe-angular` navíc vysvětlení souborů `.plain.txt`, u `fe-react` rozdíl mezi `/plain` a `/mui`.

## Frontend React (fe-react)

- [x] **R1. Založení projektu a architektura**
  - Cíl: spustitelná kostra s vrstvami.
  - Popis: vite + React + TypeScript, TanStack Query a TanStack Router (nebo React Router), složky `model`, `api`, `services/hooks`, `ui/plain`, `ui/mui`, `pages`, `routes`. URL backendu v konfiguraci vite (env pro vite je u FE povolená, backend se jí netýká).
  - Hotovo, když: `npm run dev` zobrazí prázdnou aplikaci a routy `/plain` a `/mui`.

- [x] **R2. API klient a auth vrstva**
  - Cíl: komunikace s backendem a správa přihlášení nezávislá na UI.
  - Popis: API klient s `credentials: 'include'` a hlavičkou `Authorization: Bearer` z cookie, auth kontext a hooky (`useAuth`), čtení expirace z JWT, časovač automatického odhlášení, reakce na 401, guard cest.
  - Hotovo, když: přihlášení, odhlášení a automatické odhlášení fungují bez UI knihovny (zatím v minimálním UI).

- [x] **R3. Hooky a model filmů**
  - Cíl: datová vrstva pro filmy.
  - Popis: typy, hooky `useMovies` (parametry hledání, řazení, stránkování), `useSaveMovie` (přidání i editace), `useDeleteMovie`, invalidace cache.
  - Hotovo, když: hooky fungují proti běžícímu backendu.

- [x] **R4. UI /plain**
  - Cíl: kompletní aplikace bez UI knihovny.
  - Popis: vlastní CSS, komponenty přihlašovací formulář, layout s odhlášením, tabulka filmů, hledání, stránkování, jeden formulář pro přidání i editaci, potvrzovací dialog mazání. Definovat společné rozhraní komponent, které pak implementuje i MUI.
  - Hotovo, když: všechny funkce z části "Frontendy - obecně" fungují na `/plain`.

- [x] **R5. UI /mui**
  - Cíl: stejné stránky a funkce s MUI.
  - Popis: implementovat stejná rozhraní komponent z `ui/mui` (MUI Table, TextField, Dialog, Pagination, AppBar), stránky sdílené nebo jen přepnuté podle větve routeru. Styly obou větví se nesmí ovlivňovat.
  - Hotovo, když: všechny funkce fungují na `/mui` a vzhled `/plain` je beze změny.

- [x] **R6. Dokončení React**
  - Cíl: ověřený a popsaný projekt.
  - Popis: povinné testy ve dvou úrovních (Vitest + React Testing Library, HTTP mockované přes MSW), lint, README podle požadavků v části "README frontendů" (včetně popisu architektury).
    - Úroveň 1, datová a auth vrstva: čtení JWT z cookie a hlavička `Authorization`, automatické odhlášení po expiraci (fake timery), reakce na 401, sestavení parametrů listu (`contains-pattern`, `sort-column`, `page-index`, `page-size`).
    - Úroveň 2, komponenty: formulář pro přidání i editaci (validace, předvyplnění, odeslání), potvrzovací dialog (mazání až po potvrzení), tabulka a stránkování. Jedna sada testů se spouští nad `ui/plain` i `ui/mui`, aby se implementace nerozešly.
  - Hotovo, když: `npm run build`, lint a testy obou úrovní projdou.

## Frontend Angular (fe-angular)

- [x] **A1. Založení projektu a architektura**
  - Cíl: spustitelná kostra se stejným členěním jako React.
  - Popis: Angular (standalone komponenty) + Angular Material, složky `model`, `services`, `components` (sdílené), `pages`, `guards`, `interceptors`. URL backendu v environment souboru.
  - Hotovo, když: `ng serve` zobrazí kostru s Material tématem.

- [x] **A2. Auth vrstva**
  - Cíl: přihlášení a odhlášení nezávislé na UI.
  - Popis: HTTP interceptor (`withCredentials`, hlavička `Authorization: Bearer` z cookie), AuthService, čtení expirace z JWT, automatické odhlášení po expiraci, reakce na 401, route guard.
  - Hotovo, když: přihlášení, odhlášení a automatické odhlášení fungují.

- [x] **A3. Služba a model filmů**
  - Cíl: datová vrstva pro filmy.
  - Popis: typy, MovieService (list s parametry, vytvoření, úprava, smazání).
  - Hotovo, když: služba funguje proti běžícímu backendu.

- [x] **A4. UI s Angular Material**
  - Cíl: kompletní aplikace.
  - Popis: přihlašovací stránka, layout, tabulka filmů (MatTable, MatPaginator, řazení, hledání), jeden dialog/formulář pro přidání i editaci, potvrzovací dialog mazání. Stejná struktura komponent jako v Reactu.
  - Hotovo, když: všechny funkce z části "Frontendy - obecně" fungují.

- [x] **A5. Soubory `.plain.txt`**
  - Cíl: srovnatelný kód bez Angular Material ke každé komponentě.
  - Popis: vedle každé komponenty vytvořit `<název>.component.plain.txt` s funkčně ekvivalentním kódem (nativní HTML prvky a vlastní CSS). Soubory nejsou součástí buildu ani routingu a není třeba je renderovat. Při změně komponenty je aktualizovat.
  - Hotovo, když: každá komponenta s Material prvky má svůj `.plain.txt`.

- [x] **A6. Dokončení Angular**
  - Cíl: ověřený a popsaný projekt.
  - Popis: povinné testy ve dvou úrovních (testovací nástroj, který generuje aktuální `ng new`; HTTP přes `HttpTestingController`), lint, README podle požadavků v části "README frontendů" (včetně architektury a vysvětlení `.plain.txt`).
    - Úroveň 1, datová a auth vrstva: čtení JWT z cookie a hlavička `Authorization` (interceptor), automatické odhlášení po expiraci (fake timery), reakce na 401, sestavení parametrů listu (`contains-pattern`, `sort-column`, `page-index`, `page-size`).
    - Úroveň 2, komponenty: formulář pro přidání i editaci (validace, předvyplnění, odeslání), potvrzovací dialog (mazání až po potvrzení), tabulka a stránkování. Soubory `.plain.txt` se netestují.
  - Hotovo, když: `ng build`, lint a testy obou úrovní projdou.

## Závěr

- [ ] **Z1. Celkové ověření**
  - Cíl: všechny části spolupracují.
  - Popis: spustit backend a oba frontendy, ověřit přihlášení, expiraci, list s hledáním a stránkováním, přidání, editaci i smazání. Doplnit kořenové README s postupem spuštění a CLAUDE.md pro celý repozitář.
  - Hotovo, když: scénář projde v `fe-react` na `/plain` i `/mui` a v `fe-angular`.

- [ ] **Z2. End-to-end testy (Playwright)**
  - Cíl: automaticky ověřit skutečnou spolupráci backendu a frontendů (cookie, hlavička, CORS).
  - Popis: samostatná složka `e2e` s Playwright testy proti běžícímu backendu s dummy daty. Jedna sada scénářů se spouští proti `fe-react` na `/plain` i `/mui` a proti `fe-angular`. Scénář: přihlášení speciálním uživatelem, hledání, stránkování, přidání, editace, smazání s potvrzením, odhlášení. Expirace se ověří s krátkou platností JWT nastavenou pro test v application.properties (např. samostatný profil). Dokumentovat spuštění v README.
  - Hotovo, když: scénáře projdou na všech třech frontendových cestách.
