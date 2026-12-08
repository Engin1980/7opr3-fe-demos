# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

Teaching demo: one Spring Boot backend and two independent frontends over the same movie API. `plan.md` holds the implementation plan with checkboxes. Czech is used for UI texts, comments and docs; keep it. Details per part: `be-springboot/CLAUDE.md`, `fe-react/README.md`, `fe-angular/README.md`, `e2e/README.md`.

- `be-springboot` – Spring Boot 4.2 / Java 25, H2, JWT (double submit cookie). Port 8080.
- `fe-react` – one Vite app with two UI variants of the same components: `/plain` and `/mui`, selected through the `UiKit` contract (`src/ui/contract.ts`). MUI is a lazy chunk. Port 5173.
- `fe-angular` – Angular 21 (zoneless, signals) + Material. Each Material component has a view-only `*.plain.txt` twin without Material; these are not built or tested, so update them by hand when the component changes. Port 4200.
- `e2e` – Playwright; one suite (`tests/app.spec.ts`) runs against three projects (react-plain, react-mui, angular) and starts all servers itself.

## Commands

Set `JAVA_HOME` to a JDK 25 if `java` is not on PATH. Use `NG_CLI_ANALYTICS=false CI=true` for `ng` commands in non-interactive shells (otherwise the CLI waits on a prompt).

- Backend: `./mvnw spring-boot:run`, `./mvnw verify`, single test `./mvnw test -Dtest=MovieApiTests#name` (in `be-springboot`)
- React: `npm run dev`, `npm run build`, `npm run lint`, `npm test` (in `fe-react`)
- Angular: `npm start`, `npx ng build`, `npx ng lint`, `npx ng test --no-watch [--include "glob" | --filter "name"]` (in `fe-angular`)
- e2e: `npm test`, one frontend `npm run test:react-plain|test:react-mui|test:angular`, by name `npx playwright test -g "text"` (in `e2e`)

## Cross-cutting rules

- Always `localhost`, never `127.0.0.1`: the JWT cookie is shared between ports only for the same host, and CORS allows `http://localhost:5173` and `:4200` with credentials.
- Auth contract: every non-login request carries the JWT in the cookie **and** `Authorization: Bearer`; mismatch or only one → 401 `ApiError`. Both frontends handle 401 centrally (log out, redirect to login with `redirect`).
- Error contract: `ApiError {status, code, message, fieldErrors}`; 400 `fieldErrors` are shown next to the form fields.
- List contract: `contains-pattern`, `sort-column`, `sort-direction` (asc/desc), `page-index` (0-based), `page-size` (1–100). Search/sort/page live in the frontend URL (`q`, `sort`, `dir`, `page`).
- A change to the API shape must be applied to the backend, both frontends (and the React MSW mocks / Angular `HttpTestingController` tests) and e2e together.
- e2e expiry test needs the backend profile `e2e` (JWT lifetime 30 s); e2e tests create uniquely named movies and delete them.
- Branch history is stacked: `backend` → `fe-react` → `fe-angular` → `e2e` → `z1-docs`.
