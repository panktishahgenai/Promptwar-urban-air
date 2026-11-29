/**
 * Every tunable number and endpoint for the server side, in one place.
 * The Gemini API key is deliberately not here: it is read from the environment only,
 * so it can never be committed or bundled into the browser code.
 */

/** Gemini model endpoint. Change the model name here to switch models. */
export const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

/** How long to wait for Gemini before falling back to the rule-based plan, in milliseconds. */
export const GEMINI_TIMEOUT_MS = 8000;

/** Largest request body accepted, in bytes. A real request is under 200. */
export const MAX_BODY_BYTES = 2000;

export const ONE_MINUTE_MS = 60_000;

/** Requests one caller may make per minute before getting HTTP 429. */
export const MAX_REQUESTS_PER_MINUTE = 10;

/** Most distinct callers the rate limiter remembers; the least recently seen are dropped first. */
export const MAX_TRACKED_CALLERS = 5000;

/** Summaries kept for repeat requests, and for how long. */
export const CACHE_ENTRIES = 200;
export const CACHE_TTL_MS = 10 * ONE_MINUTE_MS;

/** How long a failed or empty AI answer is remembered, so a struggling Gemini is not hammered. */
export const FAILURE_TTL_MS = ONE_MINUTE_MS / 2;
