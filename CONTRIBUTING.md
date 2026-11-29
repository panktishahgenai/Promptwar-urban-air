# Contributing

1. `npm install`
2. Make a change.
   - **New advice:** add a rule function to `RULES` in `src/plan.ts`, an id to `ActionId`, its
     wording in **both** `src/copy/en.ts` and `src/copy/hi.ts` (the compiler will insist), and a test.
   - **New language:** copy `src/copy/en.ts`, translate every value, add its code to `Lang` in `src/types.ts`, register it in
     `src/copy/index.ts` and `readLang` in `src/validate.ts`, and add the option to the selector in `index.html`.
3. `npm run check` must pass (typecheck, lint, format, tests). `npx prettier --write .` fixes formatting.
4. Keep runtime dependencies at zero unless there is a strong reason.

Follow [docs/CONVENTIONS.md](docs/CONVENTIONS.md) (naming, documenting functions, logging, edge cases);
most of it is enforced by `npm run check`. Design notes are in [docs/DECISIONS.md](docs/DECISIONS.md).
