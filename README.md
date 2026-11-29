# Clean Air Home

A small assistant that helps families get through winter smog. Enter your city, today's AQI,
how you travel and who is at home. You get a short daily plan, and every step says **why it
helps** (for example, "saves about 2.4 kg of CO2 per day"). It works in **English and
Hindi (हिन्दी)**.

Challenge: _Urban Air Quality Assistant_, a GenAI assistant for severe winter smog.

**Live app:** https://panktishahgenai.github.io/Promptwar-urban-air/ (GitHub Pages; static, so the AI summary
is off there and the rule-based plan is shown. Run it with a server and a Gemini key for the summary.)

**Demo video:** https://drive.google.com/file/d/1_giLrXXWCzC4U-I7pEh7AjD8_34ezzl1/view?usp=sharing

## Architecture

```
            browser                                   server (api/summary.ts)
 ┌────────────────────────────────┐          ┌─────────────────────────────────┐
 │ form ─► validateInput          │          │ rate limit (10/min per caller)  │
 │            │                   │          │            │                    │
 │            ▼                   │  POST    │ size cap ─► validateInput       │
 │  buildPlan  (pure rules)       │ ───────► │            │                    │
 │            │                   │          │   cache hit? ─► return          │
 │            ▼                   │          │            │ miss               │
 │  describePlan (en / hi) ─► UI  │ ◄─────── │   Gemini ─► 2-3 line summary    │
 │  (shown instantly, offline OK) │ {summary}│   (8 s timeout, null on failure)│
 └────────────────────────────────┘          └─────────────────────────────────┘
```

## 1. Chosen vertical

**Urban air quality and public health.** Every winter, smog sits over many Indian cities for
weeks. Families know the AQI number but not what to _do_ about it, or whether a choice such as
leaving the car at home makes a difference.

- **Who it helps:** households with children, elders or someone with asthma, and anyone who
  commutes in polluted air.
- **What it gives them:** a plan for today (travel, exercise, ventilation, indoor air, heating)
  with the reason and the effect of each step, in a language they read comfortably.

## 2. Approach and logic

- **Rules decide, AI explains.** The advice comes from seven small, independent rules in
  `src/plan.ts`. Gemini only rewrites the finished plan as a friendly 2-3 sentence summary,
  so it cannot invent advice or numbers. An LLM that guesses health advice would be a risk;
  deterministic rules are testable.
- **Works without the AI.** The plan appears instantly in the browser. The summary is a bonus
  that arrives later; with no API key, or on any failure, the app simply keeps the plan.
- **Wording is separate from logic.** `plan.ts` returns ids and numbers; `src/copy/en.ts` and
  `src/copy/hi.ts` hold all text. Adding a language means adding one file; the compiler
  checks that every key is translated.
- **Impact is computed, not claimed.** Switching a 10 km commute from a car to transit saves
  `(0.17 - 0.05) kg CO2/km x 10 km x 2 = 2.4 kg` per day (constants are in `plan.ts`).
- **No runtime dependencies.** Plain TypeScript; Vite only builds it.

## 3. How it works

**User journey**

1. Choose English or हिन्दी (the whole page and every message switch).
2. Enter city and today's AQI, pick how you travel, tick whether children, elders or asthma
   are at home, and whether you own a purifier.
3. Press the button. The plan shows at once, as a headline plus steps, each with its impact.
4. A short Gemini summary appears above the steps a moment later, if the server has a key.
5. Change language and the plan and summary are rewritten in the new language.

**Run it**

```bash
npm install
npm run dev            # UI with the rule-based plan
npm run check          # typecheck + lint + format + tests
npm run test:coverage  # tests with coverage
npm run build
```

For the AI summary, copy `.env.example` to `.env`, set `GEMINI_API_KEY`, then run
`vercel dev` (the `api/` folder is a Vercel function).

## 4. Assumptions and limits

- AQI is typed in by the user (CPCB scale, 0-500). Live lookup by location is a next step.
- The CO2 figure assumes a 10 km one-way commute and typical emission factors: 0.17 kg/km for
  a petrol car and 0.05 kg/km per passenger for a bus or metro.
- The afternoon-ventilation tip assumes winter smog is usually thickest at dawn and clears
  somewhat after midday. Local conditions vary.
- Advice is general guidance, not medical advice.
- The rate limiter and cache live in memory, so each serverless instance keeps its own. They
  reduce bursts and repeat AI calls but are not a global quota.

## 5. Security

Validation at the boundary, no `innerHTML`, secret kept server-side, rate limit, body-size cap,
request timeout, and CSP headers. Details and known gaps: [SECURITY.md](SECURITY.md).

## 6. Accessibility

Semantic landmarks, labelled inputs, skip link, visible focus, live-region results, a real
language switch that updates `<html lang>`, reduced-motion support, and an automated
`axe-core` test run in both languages. Details: [ACCESSIBILITY.md](ACCESSIBILITY.md).

## 7. Tests

Unit, integration and accessibility tests with coverage, two linters (oxlint, plus strict type-aware
ESLint with SonarJS, JSDoc and naming rules), types, format and build, all run in CI. Current results and
what each suite proves: [TESTING.md](TESTING.md).

## 8. Project structure

| Path                    | Purpose                                                 |
| ----------------------- | ------------------------------------------------------- |
| `src/config.ts`         | Tunable numbers and the Gemini endpoint (never the key) |
| `src/dom.ts`            | Page elements and translation of labels                 |
| `src/types.ts`          | Shared types                                            |
| `src/plan.ts`           | Pure advice rules and AQI bands                         |
| `src/copy/`             | All wording: `en.ts`, `hi.ts`, and the resolver         |
| `src/validate.ts`       | Input validation at the boundary                        |
| `src/json.ts`           | Safe readers for untyped JSON (no casts)                |
| `src/summary.ts`        | Optional Gemini call (timeout, safe fallback)           |
| `src/log.ts`            | PII-free structured server logging (stderr)             |
| `src/handler.ts`        | Summary endpoint logic with injected dependencies       |
| `src/body.ts`           | Size-limited streaming read of a request body           |
| `src/caller.ts`         | Identifies the caller for rate limiting                 |
| `src/limiter.ts`        | In-memory sliding-window rate limiter                   |
| `src/cache.ts`          | In-memory LRU cache with expiry                         |
| `src/render.ts`         | DOM output using `textContent` only                     |
| `src/app.ts`, `main.ts` | Page wiring (testable) and browser entry point          |
| `api/summary.ts`        | Serverless endpoint                                     |
| `tests/`                | Vitest suites, including axe-core accessibility         |
| `docs/DECISIONS.md`     | Why the project is built this way                       |

More: [CONVENTIONS](docs/CONVENTIONS.md), [OPERATIONS](docs/OPERATIONS.md), [CHANGELOG](CHANGELOG.md), [SECURITY](SECURITY.md), [ACCESSIBILITY](ACCESSIBILITY.md), [TESTING](TESTING.md),
[EFFICIENCY](EFFICIENCY.md), [PROBLEM_ALIGNMENT](PROBLEM_ALIGNMENT.md),
[CONTRIBUTING](CONTRIBUTING.md), [LICENSE](LICENSE).
