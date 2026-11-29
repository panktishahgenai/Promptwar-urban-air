# Testing

Run `npm run test` (Vitest, about 2 seconds) or `npm run test:coverage`. `npm run check` also
runs typecheck, lint and the format check. CI runs all of these plus the build on every push
and pull request.

## Latest verified run

```
Test Files  11 passed (11)
     Tests  66 passed (66)

Statements : 100%   (528/528)
Branches   : 95.51% (149/156)
Functions  : 98.11% (52/53)
Lines      : 100%   (528/528)
```

Coverage covers `src/` and `api/`, excluding the one-line browser entry `main.ts` and the
types-only `types.ts`.

## Suites

| Suite                    | What it proves                                                                                                                     |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `tests/plan.test.ts`     | AQI band edges; each rule fires only when it should; CO2 saving is 2.4 kg; city and language do not change advice                  |
| `tests/copy.test.ts`     | Both languages have no empty text or leftover placeholders; Hindi is written in Devanagari                                         |
| `tests/validate.test.ts` | Good input is trimmed and accepted (including Devanagari cities); 10 hostile or malformed inputs are rejected by id                |
| `tests/summary.test.ts`  | No key means no network call; key goes in a header; a Hindi reply is requested; errors and outages return null                     |
| `tests/api.test.ts`      | 400 and 413 on bad input; null summary without a key; 429 after 10 requests; a repeat request hits the cache and calls Gemini once |
| `tests/limiter.test.ts`  | Limit, per-key separation, and recovery after the window                                                                           |
| `tests/cache.test.ts`    | Storage, expiry and least-recently-used eviction                                                                                   |
| `tests/json.test.ts`     | Safe nested reads return null instead of throwing                                                                                  |
| `tests/render.test.ts`   | Output structure; HTML in plan text is rendered as text (XSS guard)                                                                |
| `tests/app.test.ts`      | Form flow in jsdom: plan first, then summary; bad input blocks the call; the Hindi switch re-renders and re-requests in Hindi      |
| `tests/a11y.test.ts`     | axe-core finds no violations in English, after a plan, or in Hindi; the checker catches a deliberately broken page                 |

## Design for testability

- The advice is pure functions with no I/O.
- `fetch`, the clock and the DOM root are passed in, so tests are deterministic and make no
  real network calls.
- The rate limiter and cache take a `now()` function, so expiry tests do not sleep.

## A bug the tests found

The first Hindi tests showed the city check rejected "नई दिल्ली": `\p{L}` does not match
Devanagari vowel signs, which are combining marks. The pattern now allows `\p{M}` too, and a
test pins it.
