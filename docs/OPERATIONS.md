# Operations

How to run, watch and tune the service. The app is one static page plus one serverless
function, `POST /api/summary`.

## Configuration

| Setting          | Where                | Default  | Notes                                                                           |
| ---------------- | -------------------- | -------- | ------------------------------------------------------------------------------- |
| `GEMINI_API_KEY` | environment variable | unset    | Optional. Without it the app works with rule-based plans only. Never commit it. |
| Limits, timeouts | `src/config.ts`      | see file | Rate limit, body size, cache size and lifetime, Gemini timeout and model.       |

## Behaviour

- The page works without the API: plans are computed in the browser.
- `POST /api/summary` always returns JSON and is never cached (`Cache-Control: no-store`).

| Status | Meaning                                                   | Body                                                             |
| ------ | --------------------------------------------------------- | ---------------------------------------------------------------- |
| 200    | OK. `summary` is text, or `null` if the AI is unavailable | `{ "summary": "..." }` or `{ "summary": null }`                  |
| 400    | Invalid request, or the upload was cut off                | `{ "error": "shape", "city", "aqi", "commute" or "unreadable" }` |
| 413    | Body larger than `MAX_BODY_BYTES`                         | `{ "error": "tooLarge" }`                                        |
| 429    | Caller exceeded the rate limit; see `Retry-After`         | `{ "error": "rateLimited" }`                                     |

## Log events

One JSON line per event on stderr, for example
`{"level":"warn","event":"gemini_http_error","status":503}`. No event contains user input,
IP addresses or keys.

| Event                   | Fields                | Meaning                                            | What to do                                                               |
| ----------------------- | --------------------- | -------------------------------------------------- | ------------------------------------------------------------------------ |
| `gemini_http_error`     | `status`              | Gemini answered with an error status               | 401 or 403: check the key. 429: quota. 5xx: wait; users still get plans. |
| `gemini_request_failed` | `reason` (error name) | Network error or the 8 second timeout              | Check outbound access and Gemini status.                                 |
| `gemini_empty_reply`    | none                  | Gemini replied without usable text (safety block?) | Occasional is normal; many suggests a prompt or model change.            |
| `rate_limited`          | none                  | A caller was refused with 429                      | A spike can be a script; consider firewall rules.                        |
| `request_rejected`      | `reason`, `status`    | A request was refused as invalid or too large      | A spike suggests a broken client or probing.                             |

Suggested alerts: sustained `gemini_http_error` (AI down), or `rate_limited` far above normal.

## Tuning and limits

- **Rate limit** (`MAX_REQUESTS_PER_MINUTE`): in memory, per serverless instance, so it blunts
  bursts but is not a global quota. For a hard quota use platform firewall rules or a shared store.
- **Caller identity:** `x-real-ip`, else the last `x-forwarded-for` entry. If your host sets
  neither, all callers share one bucket (`unknown`).
- **Cache** (`CACHE_ENTRIES`, `CACHE_TTL_MS`): repeat requests skip the AI. Failures are
  remembered for `FAILURE_TTL_MS` (30 seconds) so a struggling Gemini is not retried on every request.

## Deploying

```bash
npm ci
npm run check      # must pass
npm run build      # outputs dist/
```

On Vercel the `api/` folder deploys as a function and `vercel.json` sets security headers.
Set `GEMINI_API_KEY` in the project's environment variables (optional).

## GitHub Pages

`.github/workflows/pages.yml` builds the app and publishes it on every push to `main`
(Settings, Pages, source: GitHub Actions). Pages serves static files only, so `/api/summary`
does not exist there: the browser's request returns 404, the app treats that as "no summary",
and users see the full rule-based plan. For the AI summary, deploy `api/` on a host that runs
functions and set `GEMINI_API_KEY`.

## Dependency updates

Dependabot proposes one weekly PR of minor and patch updates (`.github/dependabot.yml`); major versions are skipped and upgraded deliberately. CI must be green before merging.
