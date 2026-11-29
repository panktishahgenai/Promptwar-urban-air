/** POST /api/summary: rate-limits, validates the body, then asks Gemini for a short summary. */

import { createCache } from '../src/cache';
import { createRateLimiter } from '../src/limiter';
import { summarize } from '../src/summary';
import type { PlanInput } from '../src/types';
import { validateInput } from '../src/validate';

const MAX_BODY_CHARS = 2000;
const MAX_REQUESTS_PER_MINUTE = 10;
const ONE_MINUTE_MS = 60_000;
const CACHE_ENTRIES = 200;
const CACHE_TTL_MS = 10 * ONE_MINUTE_MS;

const allowRequest = createRateLimiter(MAX_REQUESTS_PER_MINUTE, ONE_MINUTE_MS);
const summaries = createCache<string>(CACHE_ENTRIES, CACHE_TTL_MS);

/** A JSON response that browsers and proxies must not store. */
function json(body: unknown, status: number): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

/** The platform sets x-forwarded-for; its first entry is the caller. */
function clientKey(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
}

/** Parses JSON text, returning undefined (which validation rejects) when it is malformed. */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Reads and validates the body, returning the plan input or the error response to send. */
async function readInput(request: Request): Promise<PlanInput | Response> {
  const text = await request.text();
  if (text.length > MAX_BODY_CHARS) return json({ error: 'tooLarge' }, 413);

  const result = validateInput(parseJson(text));
  return result.ok ? result.value : json({ error: result.error }, 400);
}

/** Answers with the cached summary when this exact request was seen recently. */
async function respondWithSummary(input: PlanInput): Promise<Response> {
  const cacheKey = JSON.stringify(input);
  const cached = summaries.get(cacheKey);
  if (cached) return json({ summary: cached }, 200);

  const summary = await summarize(input, process.env.GEMINI_API_KEY);
  if (summary) summaries.set(cacheKey, summary);
  return json({ summary }, 200);
}

/**
 * Answers 429 when a caller is too fast, 400/413 for bad input, and otherwise 200 with
 * `summary: null` if the AI is unavailable. Identical requests reuse the cached summary.
 */
export async function POST(request: Request): Promise<Response> {
  if (!allowRequest(clientKey(request))) return json({ error: 'rateLimited' }, 429);

  const input = await readInput(request);
  return input instanceof Response ? input : respondWithSummary(input);
}
