# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`be-springboot` is a freshly generated Spring Boot backend (the `fe-demos` parent folder is intended for frontend demos that consume it). It currently contains only the generated skeleton: `BeSpringbootApplication` (the `@SpringBootApplication` entry point in package `cz.osu.prf.kip.bespringboot`), an `application.properties` containing only `spring.application.name`, and a context-loads test. There are no controllers, services, or security configuration yet.

## Stack

- Spring Boot 4.2.0 (parent POM), Java 25 (`java.version` in `pom.xml`) — a JDK 25 is required to build.
- Dependencies: `spring-boot-starter-webmvc`, `spring-boot-starter-security`, Lombok (optional).
- Spring Boot 4 naming: starters are `starter-webmvc` / `starter-webmvc-test` / `starter-security-test` (not the older `starter-web` / `starter-test`).

## Commands

Use the Maven wrapper (on Windows PowerShell: `.\mvnw.cmd`; in Git Bash: `./mvnw`):

- Run the app: `./mvnw spring-boot:run`
- Build + tests: `./mvnw verify`
- Run all tests: `./mvnw test`
- Single test class: `./mvnw test -Dtest=BeSpringbootApplicationTests`
- Single test method: `./mvnw test -Dtest=BeSpringbootApplicationTests#contextLoads`
- Package jar: `./mvnw package`

No linter or formatter is configured.

## Things to know

- **Spring Security is on the classpath with no configuration**, so every endpoint is secured by default (HTTP basic/form login with a generated password printed at startup, CSRF enabled). Any new endpoint meant to be called from a frontend will need an explicit `SecurityFilterChain` (and CORS configuration).
- **Lombok annotation processing is configured explicitly** in `pom.xml` via `annotationProcessorPaths` on the `default-compile` and `default-testCompile` executions. Keep that setup if editing the compiler plugin, otherwise Lombok-generated code will fail to compile.
- Source root package is `cz.osu.prf.kip.bespringboot`; component scanning starts there, so new classes must live under it.
