# Conventions

The rules this codebase follows. Almost all of them are enforced by `npm run check`, so they
cannot drift. The "Enforced by" column says which tool fails the build.

## Naming

| Kind                         | Pattern                                    | Examples                                     | Enforced by                       |
| ---------------------------- | ------------------------------------------ | -------------------------------------------- | --------------------------------- |
| Variables, functions, params | `camelCase`, verb-led for functions        | `buildPlan`, `readBodyText`, `showError`     | ESLint `naming-convention`        |
| Constants                    | `UPPER_SNAKE_CASE`, with the unit          | `GEMINI_TIMEOUT_MS`, `MAX_BODY_BYTES`        | ESLint `naming-convention`        |
| Types, interfaces            | `PascalCase`, a noun                       | `PlanInput`, `HandlerDependencies`           | ESLint `naming-convention`        |
| Booleans (variables, params) | start with `is`, `has`, `should`, `can`... | `isAllowed`, `hasVulnerable`, `isApplicable` | ESLint `naming-convention`        |
| Files                        | `lowercase.ts`, named for what they hold   | `limiter.ts`, `handler.ts`                   | review                            |
| Log events                   | `snake_case`, past tense or state          | `rate_limited`, `gemini_http_error`          | review, listed in `OPERATIONS.md` |

Also: no single-letter names outside tiny loops, no abbreviations except domain terms
(`aqi`, `CPCB`, `CO2`, `PM2.5`), and units belong in the name (`...Ms`, `...Bytes`, `...Kg...`).

## Documenting functions

Every function, interface and type has a doc comment that says **why it exists or what to
watch for**, not just what its name already says. Exported functions (the public API) also
document every parameter and the return value:

```ts
/**
 * Reads the body as UTF-8 text, stopping as soon as it exceeds the limit.
 *
 * @param request - The incoming request.
 * @param maxBytes - Most body bytes to accept.
 * @returns The text, `tooLarge` if the limit was passed, or `unreadable` if the stream failed.
 */
```

Every file starts with a one-line comment stating its purpose. Enforced by ESLint
`jsdoc/require-jsdoc`, `require-description`, `require-param` and `require-returns`.

## Errors and edge cases

- **Validate at the boundary.** Untrusted input (form, request body, AI reply) goes through a
  guard (`validateInput`, `stringAt`) before any other code sees it. No type assertions.
- **Return results, do not throw, for expected failures.** `validateInput` returns
  `{ ok: false, error }`; `readBodyText` returns `{ ok: false, reason }`.
- **Never swallow an error without saying why and recording it.** A `catch` either logs a
  warning event (server) or carries a comment explaining the safe fallback (browser).
- **Degrade, do not fail.** If the AI is down, the user still gets the rule-based plan.
- **Edge-case checklist for new input handling:** empty, blank, `null`, wrong type, boundary
  values (min, max, one past), oversized, malformed, multi-byte text, forged headers. Each has
  a test; see `tests/validate.test.ts`, `tests/body.test.ts` and `tests/handler.test.ts`.

## Logging

- One JSON line per event on stderr, through `logWarning` (`src/log.ts`).
- **Never log** user input, IP addresses, or keys. Only small safe values: a status code, an
  error name, a short reason.
- Every event name is listed in [OPERATIONS.md](OPERATIONS.md) with what it means and what to do.
- Use `logWarning` for degraded-but-working paths. A failure that stops the request should
  surface as an HTTP error, not only a log line.

## Dependencies and design

- Server code takes its dependencies as arguments (`createSummaryHandler(deps)`,
  `createRateLimiter(max, window, now)`), so there is no hidden module state and tests need no
  globals. Clocks and `fetch` are injectable.
- Keep logic pure (`plan.ts`) and wording separate (`copy/`). A function that needs more
  than 3 parameters, 8 branches or 40 lines should be split; lint enforces this.
- Runtime dependencies: zero. Adding one needs a written reason in `docs/DECISIONS.md`.

## Tests

- One behaviour per test, named as a sentence. Table-driven (`it.each`) for input variants.
- Tests make no network calls and do not sleep: inject fakes for `fetch` and the clock.
- Fixtures must not look like secrets; generate fake keys at run time.
