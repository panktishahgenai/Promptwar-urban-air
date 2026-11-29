/** POST /api/summary: rate-limits, validates the body, then asks Gemini for a short summary. */

import { createCache } from '../src/cache';
import { createRateLimiter } from '../src/limiter';
import { summarize } from '../src/summary';
import { validateInput } from '../src/validate';

const MAX_BODY_CHARS = 2000;
const MAX_REQUESTS_PER_MINUTE = 10;
const ONE_MINUTE_MS = 60_000;
const CACHE_ENTRIES = 200;
const CACHE_TTL_MS = 10 * ONE_MINUTE_MS;

const allowRequest = createRateLimiter(MAX_REQUESTS_PER_MINUTE, ONE_MINUTE_MS);
const summaries = createCache<string>(CACHE_ENTRIES, CACHE_TTL_MS);

function json(body: unknown, status: number): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

/** The platform sets x-forwarded-for; its first entry is the caller. */
function clientKey(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/**
 * Answers 429 when a caller is too fast, 400/413 for bad input, and otherwise 200 with
 * `summary: null` if the AI is unavailable. Identical requests reuse the cached summary.
 */
export async function POST(request: Request): Promise<Response> {
  if (!allowRequest(clientKey(request))) return json({ error: 'rateLimited' }, 429);

  const text = await request.text();
  if (text.length > MAX_BODY_CHARS) return json({ error: 'tooLarge' }, 413);

  const result = validateInput(parseJson(text));
  if (!result.ok) return json({ error: result.error }, 400);

  const cacheKey = JSON.stringify(result.value);
  const cached = summaries.get(cacheKey);
  if (cached) return json({ summary: cached }, 200);

  const summary = await summarize(result.value, process.env.GEMINI_API_KEY);
  if (summary) summaries.set(cacheKey, summary);
  return json({ summary }, 200);
}
