# Contributing

1. `npm install`
2. Make a change. New advice is one function in `src/plan.ts` added to `RULES`, plus a test.
3. `npm run check` must pass (typecheck, lint, format, tests). Use `npx prettier --write .` to fix formatting.
4. Keep runtime dependencies at zero unless there is a strong reason.
