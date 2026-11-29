# Efficiency

- **No runtime dependencies.** The production bundle, including both languages, is 12.1 kB of
  JS (5.0 kB gzipped), 1.1 kB of CSS (0.6 kB gzipped) and a 2.5 kB page (measured by
  `npm run build`).
- **Instant first answer.** The plan is computed in the browser in microseconds. The AI summary
  arrives later and never blocks the page.
- **Cheap AI use.** One short prompt per submit, built from the validated plan. No history, no
  streaming, no retries, and an 8 second timeout bounds the wait.
- **Repeat questions cost nothing.** Identical requests (same city, AQI, commute, household and
  language) are served from an in-memory cache of up to 200 entries for 10 minutes. A test
  checks Gemini is called once for two identical requests.
- **Bounded memory.** The cache evicts the least recently used entry; the rate limiter forgets
  old timestamps and caps the number of tracked callers at 5000.
- **Rate limit protects cost.** 10 requests per minute per caller, so a script cannot run up the
  AI bill.
- **Skips the AI call** entirely when no key is set.
- **Small server.** One stateless function, no database.
- **Linear-time rules.** Seven rules over a handful of fields, no loops over user data.
