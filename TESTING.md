# Testing

Run: `npm run test` (Vitest, about 2 seconds). `npm run check` also runs typecheck, lint
and the format check. CI runs both on every push and pull request.

| Suite                    | What it proves                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------- |
| `tests/plan.test.ts`     | AQI band edges, each rule fires only when it should, CO2 figure is 2.4 kg                               |
| `tests/validate.test.ts` | Good input is trimmed and accepted; 9 hostile or malformed inputs are rejected                          |
| `tests/summary.test.ts`  | No key means no network call; key goes in a header; HTTP error and outage return null                   |
| `tests/api.test.ts`      | Bad JSON gives 400, invalid input 400, oversized body 413, no key gives null                            |
| `tests/app.test.ts`      | Form flow in jsdom: local plan first, then AI summary; bad input blocks the call; outage keeps the plan |
| `tests/json.test.ts`     | Safe nested reads return null instead of throwing                                                       |
| `tests/render.test.ts`   | Output structure; HTML in plan text is rendered as text (XSS guard)                                     |

Design for testability: the advice is pure functions, `fetch` is injected into
`summarize`, and the DOM code takes its root element as an argument. Tests are
deterministic and make no real network calls.
