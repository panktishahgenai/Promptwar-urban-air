/** Validates untrusted input at the boundary (browser form and API body). */

import { isRecord } from './json';
import type { Commute, ErrorId, Lang, PlanInput } from './types';

/** On failure `error` is an id; `copy` turns it into a message in the user's language. */
export type ValidationResult =
  { ok: true; value: PlanInput } | { ok: false; error: ErrorId };

const COMMUTES: readonly Commute[] = ['car', 'bike', 'transit', 'walk'];
const MAX_AQI = 500;
const MAX_CITY_LENGTH = 60;
/** Letters and their combining marks (needed for Devanagari), so no control characters or punctuation can reach the AI prompt. */
const CITY_PATTERN = /^[\p{L}\p{M}]+(?:[ '-][\p{L}\p{M}]+){0,3}$/u;

function isCommute(value: unknown): value is Commute {
  return COMMUTES.some((commute) => commute === value);
}

function isValidCity(city: unknown): city is string {
  return (
    typeof city === 'string' && city.length <= MAX_CITY_LENGTH && CITY_PATTERN.test(city)
  );
}

function isValidAqi(aqi: unknown): aqi is number {
  return typeof aqi === 'number' && Number.isInteger(aqi) && aqi >= 0 && aqi <= MAX_AQI;
}

/** Unknown or missing languages fall back to English. */
function readLang(value: unknown): Lang {
  return value === 'hi' ? 'hi' : 'en';
}

/** Checks untrusted data and returns a clean PlanInput, or the id of the first problem. */
export function validateInput(raw: unknown): ValidationResult {
  if (!isRecord(raw)) return { ok: false, error: 'shape' };
  const { aqi, commute, hasVulnerable, hasPurifier } = raw;
  const city = typeof raw.city === 'string' ? raw.city.trim() : raw.city;

  if (!isValidCity(city)) return { ok: false, error: 'city' };
  if (!isValidAqi(aqi)) return { ok: false, error: 'aqi' };
  if (!isCommute(commute)) return { ok: false, error: 'commute' };

  return {
    ok: true,
    value: {
      city,
      aqi,
      commute,
      hasVulnerable: hasVulnerable === true,
      hasPurifier: hasPurifier === true,
      lang: readLang(raw.lang),
    },
  };
}
