# e2e – end-to-end testy (Playwright)

Automaticky ověřují skutečnou spolupráci backendu a frontendů: JWT cookie + hlavička `Authorization`, CORS, guardy, expirace přihlášení a celý životní cyklus filmu. **Jedna sada scénářů** (`tests/app.spec.ts`) běží proti třem frontendům – každý je jeden Playwright projekt:

| Projekt | Aplikace |
|---|---|
| `react-plain` | `fe-react`, cesta `/plain` (http://localhost:5173/plain/) |
| `react-mui` | `fe-react`, cesta `/mui` (http://localhost:5173/mui/) |
| `angular` | `fe-angular` (http://localhost:4200/) |

Scénáře používají jen přístupné role a popisky (`getByRole`, `getByLabel`), takže jsou stejné pro všechny varianty UI. Pokud některý selže jen v jednom projektu, varianty se rozešly.

## Pokrytí

- nepřihlášený je přesměrován na přihlášení a po přihlášení se vrátí na původní adresu
- validace přihlašovacího formuláře a špatné heslo
- přihlášení přežije obnovení stránky, odhlášení smaže relaci
- neplatný token: backend vrátí 401 a aplikace uživatele odhlásí
- **automatické odhlášení po expiraci JWT**
- hledání (bez ohledu na velikost písmen, ukládá se do URL), řazení (přepínání směru), stránkování
- přidání, úprava (stejný, předvyplněný formulář) a smazání filmu; zrušení smazání nic nesmaže; validace formuláře

Každý test si vytváří vlastní filmy s unikátním názvem a po sobě je maže, takže paralelní běh (3 workery) a opakování nevadí.

## Požadavky

- Node.js 22+, JDK 25 (`JAVA_HOME` nebo `java` v PATH) – pro backend
- nainstalované závislosti obou frontendů: `npm install` ve složkách `../fe-react` a `../fe-angular`
- jednorázově v této složce: `npm install` a `npx playwright install chromium`

## Spuštění

```bash
npm test                       # všechny projekty (30 testů, ~1,5 min)
npm run test:react-plain       # jen jeden frontend (react-mui, angular)
npx playwright test -g "expiraci"   # testy podle názvu
npm run report                 # HTML report posledního běhu
```

Playwright (`webServer` v `playwright.config.ts`) si **sám spustí backend i oba frontendy**. Už běžící servery na stejných portech (8080, 5173, 4200) znovu použije (`reuseExistingServer`).

### Expirace JWT

Backend se pro e2e startuje s profilem `e2e` (`be-springboot/src/main/resources/application-e2e.properties`), který nastaví platnost JWT na **30 s**, aby šlo automatické odhlášení ověřit bez čekání 15 minut. Test expirace proto trvá ~31 s a ostatní testy musí od přihlášení doběhnout v rámci 30 s (jsou řádově v sekundách).

Pokud backend spouštíte ručně, použijte profil: `./mvnw spring-boot:run -Dspring-boot.run.profiles=e2e` (jinak test expirace vyprší). Backend startovaný přes Playwright ho má nastavený automaticky (`scripts/run-backend.mjs`).
