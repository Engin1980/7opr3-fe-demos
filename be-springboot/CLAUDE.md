# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`be-springboot` is the backend of a teaching demo (the parent `fe-demos` folder also holds `plan.md`, the implementation plan, and will hold two frontends, `fe-react` and `fe-angular`). It is a Spring Boot 4.2 / Java 25 REST API for movies with H2 in-memory storage, seeded at startup, and JWT authentication using the double submit cookie pattern. All configuration lives in `application.properties` (no `.env` files).

## Commands

Use the Maven wrapper (PowerShell: `.\mvnw.cmd`; Git Bash: `./mvnw`). JDK 25 is required; if `java` is not on PATH, set `JAVA_HOME` (e.g. a JDK from `~/.jdks`).

- Run the app: `./mvnw spring-boot:run` (port 8080)
- Build + all tests: `./mvnw verify`
- Single test class: `./mvnw test -Dtest=MovieApiTests`
- Single test method: `./mvnw test -Dtest=MovieApiTests#sortsDescendingByRating`

No linter or formatter is configured.

## Architecture (package `cz.osu.prf.kip.bespringboot`)

- `config/` – `AppProperties` (typed `app.*` properties, picked up by `@ConfigurationPropertiesScan`), CORS, BCrypt `PasswordEncoder`.
- `domain/`, `repository/` – JPA entities `AppUser` and `Movie` and their Spring Data repositories. `MovieRepository` also implements `JpaSpecificationExecutor` (used for the title filter) and overrides `findAll(spec, pageable)` with an entity graph to avoid N+1 on the author.
- `seed/DummyDataInitializer` – `ApplicationRunner` that creates the demo login user (from `app.demo-user.*`), three more users and 40 movies on every start.
- `security/` – stateless JWT security (see below).
- `api/` – `AuthController`, `ApiError` (the single error JSON shape), `ApiException`, `GlobalExceptionHandler`.
- `movie/` – `MovieController`, `MovieService`, request/response DTOs, `PageResponse`.

### Auth: JWT as double submit cookie

- `POST /api/auth/login` sets the JWT in a readable cookie (non-HttpOnly, `Path=/`, `SameSite=Lax`, no `Secure`/`Domain`) so the frontend can read it; `POST /api/auth/logout` clears it.
- Every other endpoint needs the same JWT **both** in that cookie **and** in `Authorization: Bearer`. `DoubleSubmitBearerTokenResolver` throws if only one is present or they differ; the standard `JwtDecoder` (Nimbus, HS256, secret from `app.jwt.secret`, ≥32 bytes) then checks signature and expiry (`app.jwt.expiration`).
- Spring's CSRF, sessions, form login and basic auth are disabled; there are no roles. The principal name is the JWT subject (the login).
- Errors raised inside the security filter chain never reach `@RestControllerAdvice`, so `JsonAuthErrorHandlers` writes the 401 as `ApiError` JSON itself. Keep both producing the same shape.
- Cookies are shared between ports only for the same host name: frontends and backend must all use `localhost` (not `127.0.0.1`). CORS origins are in `app.cors.allowed-origins` and use `allowCredentials`.

### Movie list API

`GET /api/movies` takes dashed parameters (so Spring's `Pageable` is not used): `contains-pattern`, `sort-column` (whitelist in `MovieService.SORT_COLUMNS`), `sort-direction` (asc/desc), `page-index` (0-based), `page-size` (1–100). Invalid values give 400 `ApiError`.

## Spring Boot 4 notes

- Starters are `starter-webmvc` and per-technology test starters (`starter-webmvc-test`, `starter-data-jpa-test`, `starter-security-test`); test annotations live in new packages, e.g. `org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc` and `org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest`. `MockHttpServletRequestBuilder` is in `org.springframework.test.web.servlet.request`.
- Jackson 3 is the default (`tools.jackson.databind.ObjectMapper`); there is no `com.fasterxml` ObjectMapper bean.
- H2 reserves `year` and `user`, hence the column `release_year` and table `app_user`.
- Lombok annotation processing is configured explicitly in `pom.xml` (`annotationProcessorPaths` on compile and testCompile); keep it when editing the compiler plugin.
- `MovieApiTests` is `@Transactional` so each test rolls back; tests that count seeded rows (40 movies) rely on that.
