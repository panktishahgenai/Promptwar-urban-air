# Security

| Risk                   | Control                                                                                                                                                              | Where                        |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| Hostile or bad input   | Strict validation: city is 1-4 words of letters, AQI is an integer 0-500, commute and language are enums                                                             | `src/validate.ts`            |
| Prompt injection       | City cannot hold punctuation, sentences or control characters; the prompt is built only from validated data                                                          | `validate.ts`, `summary.ts`  |
| XSS                    | UI writes with `textContent` only (tested with an `<img onerror>` payload)                                                                                           | `src/render.ts`              |
| Secret leakage         | API key lives in an env var, is sent in a header, and never reaches the browser or a URL                                                                             | `summary.ts`, `.env.example` |
| Abuse and cost         | Sliding-window rate limit, 10 requests a minute per caller, then HTTP 429                                                                                            | `src/limiter.ts`             |
| Repeat AI calls        | Identical requests are answered from a capped, expiring cache                                                                                                        | `src/cache.ts`               |
| Oversized requests     | A declared `Content-Length` over the cap is refused before the body is read; the body is also capped at 2000 characters, returning 413                               | `api/summary.ts`             |
| Hanging upstream       | 8 second timeout; any failure falls back to the rule-based plan                                                                                                      | `summary.ts`                 |
| Information disclosure | Errors are short ids (`city`, `aqi`, `rateLimited`); no stack traces, no echoed input                                                                                | `api/summary.ts`             |
| Browser hardening      | CSP (self only), `nosniff`, `no-referrer`, `frame-ancestors none`                                                                                                    | `vercel.json`                |
| Observability          | Failed or empty AI calls and rate-limited callers are logged as one JSON line each, with only a status code or error name. Keys, IPs and user input are never logged | `src/log.ts`                 |
| Personal data          | Nothing personal is stored or logged (logs hold only status codes and error names); responses are `Cache-Control: no-store`                                          | `api/summary.ts`             |
| Dependencies           | Zero runtime dependencies; `npm audit --omit=dev` reports 0 vulnerabilities                                                                                          | `package.json`               |

## Known limits

- **Rate limit and cache are per instance.** On serverless hosting each warm instance counts
  separately, so this blunts bursts but is not a global quota. Use platform firewall rules
  or a shared store (for example Redis) before heavy public use.
- **The caller is identified by `x-real-ip`, else the last `x-forwarded-for` entry.** Those are
  set by the hosting platform and cannot be forged by the client; behind a proxy that sets
  neither, all callers share one bucket.
- **Short free text still reaches the model.** A four-word city name could carry a short
  instruction. The prompt only asks the model to summarise the given plan, and its output is
  rendered as plain text, so the impact is limited to an odd summary.

## Reporting a vulnerability

Please open a private security advisory on the GitHub repository (Security tab) or contact the
repository owner directly. Do not post exploit details in a public issue. Expect an
acknowledgement within a few days.
