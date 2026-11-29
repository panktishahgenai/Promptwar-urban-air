/** Validates untrusted input at the boundary (browser form and API body). */

import { isRecord } from './json';
import type { Commute, ErrorId, Lang, PlanInput } from './types';

/** On failure `error` is an id; `copy` turns it into a message in the user's language. */
export type ValidationResult =
  { ok: true; value: PlanInput } | { ok: false; error: ErrorId };

const COMMUTES: readonly Commute[] = ['car', 'bike', 'transit', 'walk'];
const MAX_AQI = 500;
const MAX_CITY_LENGTH = 60;
/**
 * Letters plus combining marks (Devanagari needs them), in up to four words. Anything
 * else, such as punctuation or newlines, is refused so it cannot reach the AI prompt.
 */
const CITY_PATTERN = /^[\p{L}\p{M}]+(?:[ '-][\p{L}\p{M}]+){0,3}$/u;

/** True when the value is one of the supported commute modes. */
function isCommute(value: unknown): value is Commute {
  return COMMUTES.some((commute) => commute === value);
}

/** True for a short city name made only of letters, spaces, hyphens and apostrophes. */
function isValidCity(city: unknown): city is string {
  return (
    typeof city === 'string' && city.length <= MAX_CITY_LENGTH && CITY_PATTERN.test(city)
  );
}

/** True for a whole number on the 0-500 CPCB scale. */
function isValidAqi(aqi: unknown): aqi is number {
  return typeof aqi === 'number' && Number.isInteger(aqi) && aqi >= 0 && aqi <= MAX_AQI;
}

/** Unknown or missing languages fall back to English. */
function readLang(value: unknown): Lang {
  return value === 'hi' ? 'hi' : 'en';
}

/** Trims surrounding spaces from strings and leaves any other value unchanged. */
function trimmed(value: unknown): unknown {
  return typeof value === 'string' ? value.trim() : value;
}

interface RequiredFields {
  city: string;
  aqi: number;
  commute: Commute;
}

/** Reads the fields every plan needs, or returns the id of the first invalid one. */
function readRequired(raw: Record<string, unknown>): RequiredFields | ErrorId {
  const city = trimmed(raw.city);
  const { aqi, commute } = raw;
  if (!isValidCity(city)) return 'city';
  if (!isValidAqi(aqi)) return 'aqi';
  if (!isCommute(commute)) return 'commute';
  return { city, aqi, commute };
}

/** Checks untrusted data and returns a clean PlanInput, or the id of the first problem. */
export function validateInput(raw: unknown): ValidationResult {
  if (!isRecord(raw)) return { ok: false, error: 'shape' };
  const required = readRequired(raw);
  if (typeof required === 'string') return { ok: false, error: required };

  return {
    ok: true,
    value: {
      ...required,
      hasVulnerable: raw.hasVulnerable === true,
      hasPurifier: raw.hasPurifier === true,
      lang: readLang(raw.lang),
    },
  };
}
