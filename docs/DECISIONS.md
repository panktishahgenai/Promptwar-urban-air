# Decisions

Short records of why the project is built the way it is.

## 1. Rules decide, the AI only explains

- **Context:** Health advice must be correct and repeatable. LLMs can invent facts and numbers.
- **Decision:** Seven pure rules in `src/plan.ts` produce the plan. Gemini receives the finished
  plan and rewrites it as a 2-3 sentence summary, told to use only the facts given.
- **Consequence:** The advice is unit-tested and works offline. The AI adds warmth, not content.

## 2. Compute in the browser, enrich on the server

- **Context:** Families may have slow or no connection, and an API key must not reach the browser.
- **Decision:** The browser validates, plans and renders on its own. It then asks `/api/summary`
  for an optional summary. The same `validateInput` and `buildPlan` run on the server.
- **Consequence:** The page is instant. If the server, key or network fails, nothing breaks.

## 3. Wording lives apart from logic

- **Context:** The audience reads Hindi as well as English; copy changes should not touch rules.
- **Decision:** `plan.ts` returns action ids and numbers. `src/copy/<lang>.ts` holds all text and
  is typed by one `Strings` interface, so a missing translation is a compile error.
- **Consequence:** A new language is one file. Tests check both languages have no empty text.

## 4. No framework, no runtime dependencies

- **Context:** The app is one form and one result. A framework would add code, attack surface
  and bytes without adding capability.
- **Decision:** Plain TypeScript and the DOM, built with Vite. Dev tools only.
- **Consequence:** 12 kB of JavaScript, 0 audit findings, and almost nothing to maintain.

## 5. Strict limits, enforced by lint

- **Context:** Small, flat code is easier to read, test and review.
- **Decision:** `oxlint` caps complexity (8), nesting (3), parameters (3), file length (150) and
  function length (40) for source files. Test files are exempt from the function-length cap only,
  because `describe` blocks are long by nature.
- **Consequence:** The cap has already forced one refactor (splitting `validateInput`).

## 6. In-memory rate limit and cache

- **Context:** A public AI endpoint needs abuse and cost protection, but a shared store is more
  infrastructure than this project warrants.
- **Decision:** A sliding-window limiter and an LRU cache in process memory, both with an injectable
  clock so they are tested without sleeping.
- **Consequence:** Protection is per serverless instance, not global. This is stated in
  `SECURITY.md` as a known limit, with the upgrade path.

## 7. Two linters, and degraded paths are logged

- **Context:** A fast linter catches size and complexity; only a type-aware one catches misused
  promises, unsafe template values and mixed return types. Separately, swallowing an AI failure
  silently makes a production outage invisible.
- **Decision:** Run `oxlint` (caps) and `typescript-eslint` strict type-checked with SonarJS together
  in `npm run check` and CI. When Gemini fails, log one structured line with a status or error name
  (never the key, IPs or user input) and still fall back to the rule-based plan.
- **Consequence:** The user never sees the failure, but an operator can search and alert on it.

## 8. Dependencies are passed in, not imported as module state

- **Context:** The endpoint used a module-level rate limiter and cache, which made tests depend on
  invented client addresses and hid state from readers.
- **Decision:** `createSummaryHandler(deps)` takes the limiter, the caches and the summariser as
  arguments; `api/summary.ts` is a thin file that wires the real ones.
- **Consequence:** Handler tests use plain fakes and need no network, clock or globals.
  The language stays inside `PlanInput` on purpose: it is part of the request, the cache key
  and the AI prompt, and moving it out would only add a second value to pass everywhere.
