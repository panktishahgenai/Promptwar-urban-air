/** Validates untrusted input at the boundary (browser form and API body). */

import { isRecord } from './json';
import type { Commute, PlanInput } from './types';

export type ValidationResult =
  { ok: true; value: PlanInput } | { ok: false; error: string };

const COMMUTES: readonly Commute[] = ['car', 'bike', 'transit', 'walk'];
const MAX_AQI = 500;
const MAX_CITY_LENGTH = 60;
/** One to four words; spaces, hyphens and apostrophes only between letters. Blocks sentence-style prompt injection. */
const CITY_PATTERN = /^\p{L}+(?:[ '-]\p{L}+){0,3}$/u;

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

/** Checks untrusted data and returns a clean PlanInput, or a message safe to show users. */
export function validateInput(raw: unknown): ValidationResult {
  if (!isRecord(raw)) return { ok: false, error: 'Request must be an object.' };
  const { aqi, commute, hasVulnerable, hasPurifier } = raw;
  const city = typeof raw.city === 'string' ? raw.city.trim() : raw.city;

  if (!isValidCity(city))
    return { ok: false, error: 'City must be 1 to 4 words, letters only.' };
  if (!isValidAqi(aqi)) {
    return { ok: false, error: `AQI must be a whole number from 0 to ${MAX_AQI}.` };
  }
  if (!isCommute(commute)) return { ok: false, error: 'Choose a valid commute.' };

  return {
    ok: true,
    value: {
      city,
      aqi,
      commute,
      hasVulnerable: hasVulnerable === true,
      hasPurifier: hasPurifier === true,
    },
  };
}
