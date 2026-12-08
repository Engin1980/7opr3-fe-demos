# fe-demos

Výukové demo: jeden backend a dva nezávislé frontendy, které spravují seznam filmů (přihlášení, seznam s hledáním, řazením a stránkováním, přidání, úprava a smazání).

| Složka | Obsah |
|---|---|
| `be-springboot` | REST API (Spring Boot 4, Java 25, H2, JWT jako double submit cookie), port 8080 |
| `fe-react` | React 19 + Vite; cesta `/plain` (bez knihovny UI) a `/mui` (Material UI), port 5173 |
| `fe-angular` | Angular 21 + Angular Material; ke komponentám `*.plain.txt` (varianta bez Materialu, jen k prohlížení), port 4200 |
| `e2e` | Playwright testy proti všem třem variantám UI |
| `plan.md` | plán implementace s kroky |

Každá složka má vlastní README (frontendy, e2e) nebo `CLAUDE.md` (backend) s podrobnostmi.

## Rychlý start

Požadavky: JDK 25, Node.js 22+. Používejte vždy `localhost` (ne `127.0.0.1`), jinak se JWT cookie mezi porty nesdílí.

```bash
# 1) backend
cd be-springboot && ./mvnw spring-boot:run          # http://localhost:8080

# 2) React (druhý terminál)
cd fe-react && npm install && npm run dev            # http://localhost:5173/plain  a  /mui

# 3) Angular (třetí terminál)
cd fe-angular && npm install && npm start            # http://localhost:4200
```

Přihlášení: `demo` / `demo` (nastaveno v `be-springboot/src/main/resources/application.properties`). Backend při každém startu znovu vytvoří 40 filmů v paměťové databázi.

## Testy

| Část | Příkaz |
|---|---|
| backend | `cd be-springboot && ./mvnw verify` |
| React | `cd fe-react && npm test` (lint: `npm run lint`) |
| Angular | `cd fe-angular && npx ng test --no-watch` (lint: `npx ng lint`) |
| e2e | `cd e2e && npm install && npx playwright install chromium && npm test` (spustí si backend i frontendy sám) |

Poslední ověřený stav: backend 28 testů, React 84, Angular 61, e2e 30 scénářů (3 × 10). Test expirace JWT v e2e běží proti backendu s profilem `e2e` (platnost JWT 30 s), viz `e2e/README.md`.

## Jak spolu části komunikují

- Login (`POST /api/auth/login`) nastaví JWT do čitelné cookie. Frontend u každého požadavku pošle cookie i hlavičku `Authorization: Bearer`; backend přijme jen shodu obou (double submit).
- Chyby mají jednotný tvar `ApiError {status, code, message, fieldErrors}`; frontendy je převádějí na vlastní typ na jednom místě (interceptor / API klient).
- Seznam: `GET /api/movies?contains-pattern&sort-column&sort-direction&page-index&page-size` (`page-index` od 0).
- Stav hledání, řazení a stránkování je v URL.
