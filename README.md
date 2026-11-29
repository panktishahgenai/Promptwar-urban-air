# Clean Air Home

A small assistant that helps families get through winter smog. Enter your city, today's
AQI, how you travel and who is at home. You get a short daily plan, and every step says
**why it helps** (for example, "saves about 2.4 kg of CO2 per day").

Challenge: _Urban Air Quality Assistant_ (GenAI for severe winter smog).

## How it works

```
form -> validateInput -> buildPlan (pure rules) -> render        (instant, works offline)
                      \-> POST /api/summary -> Gemini -> 2-3 line summary (optional)
```

- **Rules decide, AI explains.** `src/plan.ts` holds the advice as small, testable rules.
  Gemini only rewrites the plan as a friendly summary, so it cannot invent advice.
- No `GEMINI_API_KEY`? The app still works fully with the rule-based plan.
- Zero runtime dependencies: plain TypeScript, Vite for the build.

## Run it

```bash
npm install
npm run dev        # UI with the rule-based plan
npm run check      # typecheck + lint + format + tests
npm run build
```

For the AI summary, copy `.env.example` to `.env` and set `GEMINI_API_KEY`, then use
`vercel dev` (the `api/` folder is a Vercel function).

## Layout

| Path              | Purpose                                         |
| ----------------- | ----------------------------------------------- |
| `src/types.ts`    | Shared types                                    |
| `src/copy.ts`     | All user-facing wording (one file to translate) |
| `src/json.ts`     | Safe readers for untyped JSON (no casts)        |
| `src/app.ts`      | Form wiring, testable with a fetch stub         |
| `src/plan.ts`     | Pure advice rules and AQI bands                 |
| `src/validate.ts` | Input validation at the boundary                |
| `src/summary.ts`  | Optional Gemini call (timeout, safe fallback)   |
| `src/render.ts`   | DOM output using `textContent` only             |
| `src/main.ts`     | Browser entry point                             |
| `api/summary.ts`  | Serverless endpoint                             |
| `tests/`          | Vitest suites                                   |

More: [SECURITY](SECURITY.md), [ACCESSIBILITY](ACCESSIBILITY.md),
[TESTING](TESTING.md), [EFFICIENCY](EFFICIENCY.md),
[PROBLEM_ALIGNMENT](PROBLEM_ALIGNMENT.md).

## Limits

Advice is general guidance, not medical advice. The CO2 figure assumes a 10 km one-way
commute and typical emission factors (see constants in `src/plan.ts`). AQI is entered by
the user; live AQI lookup is a possible next step.
