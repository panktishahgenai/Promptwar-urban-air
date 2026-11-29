# Efficiency

- **No runtime dependencies.** The production bundle is about 4.7 kB JS and 1 kB CSS
  (about 2.4 kB and 0.5 kB gzipped), measured with `npm run build`.
- **Instant first answer.** The plan is computed in the browser in microseconds. The AI
  summary is a bonus that arrives later and never blocks the page.
- **Cheap AI use.** One short prompt per submit, built from the validated plan; no
  history, no streaming, no retries. An 8 second timeout bounds the wait.
- **Skips the AI call** entirely when no key is set.
- **Small server.** One stateless function, no database, no cache to manage.
- **Linear-time rules.** Seven rules over a handful of fields; no loops over user data.
