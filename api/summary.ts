/** POST /api/summary: wires the real limiter, caches and Gemini into the testable handler. */

import { createCache } from '../src/cache';
import {
  CACHE_ENTRIES,
  CACHE_TTL_MS,
  FAILURE_TTL_MS,
  MAX_REQUESTS_PER_MINUTE,
  ONE_MINUTE_MS,
} from '../src/config';
import { createSummaryHandler } from '../src/handler';
import { createRateLimiter } from '../src/limiter';
import { summarize } from '../src/summary';

const handle = createSummaryHandler({
  allowRequest: createRateLimiter(MAX_REQUESTS_PER_MINUTE, ONE_MINUTE_MS),
  summaries: createCache<string>(CACHE_ENTRIES, CACHE_TTL_MS),
  failures: createCache<true>(CACHE_ENTRIES, FAILURE_TTL_MS),
  summarize: (input) => summarize(input, process.env.GEMINI_API_KEY),
});

/**
 * Vercel entry point.
 *
 * @param request - The incoming request.
 * @returns The JSON response; see `createSummaryHandler` for the status codes.
 */
export function POST(request: Request): Promise<Response> {
  return handle(request);
}
