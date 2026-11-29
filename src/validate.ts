/** Validates untrusted input at the boundary (browser form and API body). */

import type { Commute, PlanInput } from './plan';

export type ValidationResult =
  { ok: true; value: PlanInput } | { ok: false; error: string };

const COMMUTES: readonly Commute[] = ['car', 'bike', 'transit', 'walk'];
const MAX_AQI = 500;
const MAX_CITY_LENGTH = 60;
/** One to four words; spaces, hyphens and apostrophes only between letters. Blocks sentence-style prompt injection. */
const CITY_PATTERN = /^\p{L}+(?:[ '-]\p{L}+){0,3}$/u;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isCommute(value: unknown): value is Commute {
  return COMMUTES.some((commute) => commute === value);
}

/** Checks untrusted data and returns a clean PlanInput, or a message safe to show users. */
export function validateInput(raw: unknown): ValidationResult {
  if (!isRecord(raw)) return { ok: false, error: 'Request must be an object.' };
  const { city, aqi, commute, hasVulnerable, hasPurifier } = raw;

  if (typeof city !== 'string') return { ok: false, error: 'City is required.' };
  const trimmedCity = city.trim();
  if (trimmedCity.length > MAX_CITY_LENGTH || !CITY_PATTERN.test(trimmedCity)) {
    return { ok: false, error: 'City must be 1 to 4 words, letters only.' };
  }
  if (typeof aqi !== 'number' || !Number.isInteger(aqi) || aqi < 0 || aqi > MAX_AQI) {
    return { ok: false, error: `AQI must be a whole number from 0 to ${MAX_AQI}.` };
  }
  if (!isCommute(commute)) return { ok: false, error: 'Choose a valid commute.' };

  return {
    ok: true,
    value: {
      city: trimmedCity,
      aqi,
      commute,
      hasVulnerable: hasVulnerable === true,
      hasPurifier: hasPurifier === true,
    },
  };
}
