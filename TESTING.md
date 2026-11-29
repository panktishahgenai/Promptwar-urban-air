# Testing

Run `npm run test` (Vitest, about 2 seconds) or `npm run test:coverage`. `npm run check` also
runs typecheck, both linters and the format check. CI runs all of these plus the build on every push
and pull request.

## Latest verified run

This is the only place these numbers are written down, so they cannot disagree with each other.

```
Test Files  16 passed (16)
     Tests  132 passed (132)

Statements : 100%   (668/668)
Branches   : 96.63% (201/208)
Functions  : 98.5%  (66/67)
Lines      : 100%   (668/668)
```

Coverage covers `src/` and `api/`, excluding the one-line browser entry `main.ts` and the
types-only `types.ts`.

## Suites

| Suite                    | What it proves                                                                                                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/plan.test.ts`     | AQI band edges; each rule fires only when it should; CO2 saving is 2.4 kg; city and language do not change advice                                                                                                   |
| `tests/copy.test.ts`     | Both languages have no empty text or leftover placeholders; Hindi is written in Devanagari                                                                                                                          |
| `tests/validate.test.ts` | Good input is trimmed and accepted (including Devanagari cities); 10 hostile or malformed inputs are rejected by id                                                                                                 |
| `tests/summary.test.ts`  | No key means no network call; key goes in a header; a Hindi reply is requested; errors and outages return null                                                                                                      |
| `tests/api.test.ts`      | 400 and 413 on bad input; null summary without a key; 429 after 10 requests; a repeat request hits the cache and calls Gemini once                                                                                  |
| `tests/handler.test.ts`  | The endpoint with every dependency faked: 429 with `Retry-After`, caching, remembered failures, caller identity, and rejection of malformed, empty, null, array, oversized, declared-oversized and cut-off requests |
| `tests/body.test.ts`     | Size-limited reading: no body, exact limit, one byte over, bytes not characters, endless streams stop early, multi-byte characters split across chunks, failing streams                                             |
| `tests/caller.test.ts`   | `x-real-ip` first, last `x-forwarded-for` entry, forged first entries ignored, blank headers                                                                                                                        |
| `tests/limiter.test.ts`  | Limit, per-key separation, and recovery after the window                                                                                                                                                            |
| `tests/cache.test.ts`    | Storage, expiry and least-recently-used eviction                                                                                                                                                                    |
| `tests/json.test.ts`     | Safe nested reads return null instead of throwing                                                                                                                                                                   |
| `tests/dom.test.ts`      | Errors mark and focus the offending field and clear again; Hindi sets `<html lang>` and the page title; a rejected async handler is reported                                                                        |
| `tests/logging.test.ts`  | Gemini failures log a status or error name as one JSON line, never the key or the user's input; oversized bodies are refused before being read                                                                      |
| `tests/render.test.ts`   | Output structure; HTML in plan text is rendered as text (XSS guard)                                                                                                                                                 |
| `tests/app.test.ts`      | Form flow in jsdom: plan first, then summary; bad input blocks the call; the Hindi switch re-renders and re-requests in Hindi                                                                                       |
| `tests/a11y.test.ts`     | axe-core finds no violations in English, after a plan, or in Hindi; the checker catches a deliberately broken page                                                                                                  |

## Design for testability

- The advice is pure functions with no I/O.
- `fetch`, the clock and the DOM root are passed in, so tests are deterministic and make no
  real network calls.
- The rate limiter and cache take a `now()` function, so expiry tests do not sleep.

## A bug the tests found

The first Hindi tests showed the city check rejected "नई दिल्ली": `\p{L}` does not match
Devanagari vowel signs, which are combining marks. The pattern now allows `\p{M}` too, and a
test pins it.

## Static analysis

`npm run check` runs `tsc` (strict, plus `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`),
`oxlint` (caps: complexity 8, nesting 3, parameters 3, file 150 lines, function 40 lines), and
`typescript-eslint` `strictTypeChecked` + `stylisticTypeChecked` with SonarJS on `src/` and `api/`.
One-off audits with `knip` (unused code), `jscpd` (duplication) and `madge` (cycles) found no unused
exports, 0% duplication and no dependency cycles.
