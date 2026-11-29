/**
 * The summary endpoint's logic with every dependency passed in, so it can be tested
 * without a network, a clock or hidden module state. `api/summary.ts` wires the real ones.
 */

import { readBodyText } from './body';
import { clientKey } from './caller';
import type { Cache } from './cache';
import { MAX_BODY_BYTES, ONE_MINUTE_MS } from './config';
import type { RateLimiter } from './limiter';
import { logWarning } from './log';
import type { PlanInput } from './types';
import { validateInput } from './validate';

/** What the handler needs from the outside world. */
export interface HandlerDependencies {
  /** Says whether a caller (identified by address) may make another request. */
  allowRequest: RateLimiter;
  /** Recent successful summaries, keyed by request. */
  summaries: Cache<string>;
  /** Requests whose AI answer recently failed, so they are not retried at once. */
  failures: Cache<true>;
  /** Produces the AI summary for a validated request, or null if unavailable. */
  summarize: (input: PlanInput) => Promise<string | null>;
}

/** Seconds a rate-limited caller is told to wait. */
const RETRY_AFTER_SECONDS = ONE_MINUTE_MS / 1000;

/**
 * Builds a JSON response that browsers and proxies must not store, because answers
 * depend on the caller's input and must not be shared.
 *
 * @param body - Value to serialise.
 * @param status - HTTP status code.
 * @param extraHeaders - Additional response headers.
 * @returns The response.
 */
function json(
  body: unknown,
  status: number,
  extraHeaders: Record<string, string> = {},
): Response {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'no-store', ...extraHeaders },
  });
}

/**
 * Parses JSON text. Malformed input returns undefined, which validation then rejects.
 *
 * @param text - Raw request body.
 * @returns The parsed value, or undefined.
 */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/**
 * Logs why a request was refused (a reason, never its content) and builds the response.
 *
 * @param reason - Short machine-readable reason; also sent to the client.
 * @param status - HTTP status code.
 * @returns The refusal response.
 */
function refuse(reason: string, status: number): Response {
  logWarning('request_rejected', { reason, status });
  return json({ error: reason }, status);
}

/**
 * Reads and validates the body, stopping early if it is too large.
 *
 * @param request - The incoming request.
 * @returns The plan input, or the error response to send.
 */
async function readInput(request: Request): Promise<PlanInput | Response> {
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) {
    return refuse('tooLarge', 413);
  }
  const body = await readBodyText(request, MAX_BODY_BYTES);
  if (!body.ok) return refuse(body.reason, body.reason === 'tooLarge' ? 413 : 400);

  const result = validateInput(parseJson(body.text));
  return result.ok ? result.value : refuse(result.error, 400);
}

/**
 * Answers from the cache when this exact request was seen recently, remembers failures
 * briefly, and otherwise asks the AI.
 *
 * @param deps - The handler's dependencies.
 * @param input - The validated request.
 * @returns A 200 response whose `summary` is text, or null if the AI is unavailable.
 */
async function respondWithSummary(
  deps: HandlerDependencies,
  input: PlanInput,
): Promise<Response> {
  const cacheKey = JSON.stringify(input);
  const cached = deps.summaries.get(cacheKey);
  if (cached !== undefined) return json({ summary: cached }, 200);
  if (deps.failures.get(cacheKey) !== undefined) return json({ summary: null }, 200);

  const summary = await deps.summarize(input);
  if (summary === null) deps.failures.set(cacheKey, true);
  else deps.summaries.set(cacheKey, summary);
  return json({ summary }, 200);
}

/**
 * Creates the request handler.
 *
 * @param deps - Rate limiter, caches and the summariser to use.
 * @returns A function answering 429 (with `Retry-After`) when a caller is too fast,
 *   400/413 for bad input, and otherwise 200 with `summary: null` if the AI is unavailable.
 */
export function createSummaryHandler(
  deps: HandlerDependencies,
): (request: Request) => Promise<Response> {
  return async (request) => {
    if (!deps.allowRequest(clientKey(request))) {
      logWarning('rate_limited');
      return json({ error: 'rateLimited' }, 429, {
        'Retry-After': String(RETRY_AFTER_SECONDS),
      });
    }

    const input = await readInput(request);
    return input instanceof Response ? input : respondWithSummary(deps, input);
  };
}
