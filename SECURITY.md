# Security

| Risk                    | Control                                                                                 | Where                        |
| ----------------------- | --------------------------------------------------------------------------------------- | ---------------------------- |
| Bad or hostile input    | Strict validation: city is 1-4 plain words, AQI is an integer 0-500, commute is an enum | `src/validate.ts`            |
| Prompt injection        | City cannot contain sentences or punctuation; the prompt uses only validated fields     | `validate.ts`, `summary.ts`  |
| XSS                     | UI writes with `textContent` only (tested with an `<img onerror>` payload)              | `src/render.ts`              |
| Secret leakage          | API key lives in an env var, sent in a header, never in the URL or the browser          | `summary.ts`, `.env.example` |
| Oversized requests      | Body capped at 2000 characters, returns 413                                             | `api/summary.ts`             |
| Hanging upstream        | 8 second timeout; any failure falls back to the rule-based plan                         | `summary.ts`                 |
| Browser hardening       | CSP (self only), `nosniff`, `no-referrer`, `frame-ancestors none`                       | `vercel.json`                |
| No personal data stored | Nothing is saved or logged; responses are `Cache-Control: no-store`                     | `api/summary.ts`             |

## Known limits

- No per-IP rate limiting. Add Vercel Firewall rules or a quota before heavy public use.
- Four-word city names could still carry a short instruction. The model prompt only
  asks it to summarise the given plan, and the output is rendered as plain text.
