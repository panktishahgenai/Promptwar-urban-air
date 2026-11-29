/**
 * Pure, deterministic smog plan. No I/O, so the same logic runs in the browser
 * (instant, works offline) and on the server (to ground the AI summary).
 * Wording lives in `copy.ts`; this file only decides which advice applies.
 */

import {
  alertHeadline,
  carSwitchAction,
  cleanAirHeadline,
  EXERCISE_ACTION,
  MASK_ACTION,
  NO_BURNING_ACTION,
  NO_PURIFIER_ACTION,
  PURIFIER_ACTION,
  VENTILATION_ACTION,
  VULNERABLE_ACTION,
} from './copy';
import type { Action, PlanInput, Plan } from './types';

/** Upper AQI bound (inclusive) of each CPCB band. */
const AQI_BANDS = [
  { max: 50, label: 'Good' },
  { max: 100, label: 'Satisfactory' },
  { max: 200, label: 'Moderate' },
  { max: 300, label: 'Poor' },
  { max: 400, label: 'Very poor' },
  { max: 500, label: 'Severe' },
] as const;

/** Label for any AQI above the last band's bound. */
const SEVERE_LABEL = 'Severe';

/** AQI above which the air starts to affect sensitive people. */
const MODERATE_AQI = 100;
/** AQI above which healthy people should also cut exposure. */
const POOR_AQI = 200;

/** Assumed one-way commute, in km. */
const COMMUTE_KM = 10;
/** CO2 per km, in kg: petrol car vs. bus/metro share per passenger. */
const CAR_KG_CO2_PER_KM = 0.17;
const TRANSIT_KG_CO2_PER_KM = 0.05;

type Rule = (input: PlanInput) => Action | null;

/** Maps an AQI to its CPCB label; anything above the table is treated as severe. */
function bandFor(aqi: number): string {
  return AQI_BANDS.find((candidate) => aqi <= candidate.max)?.label ?? SEVERE_LABEL;
}

const switchFromCar: Rule = ({ commute, aqi }) => {
  if (commute !== 'car' || aqi <= MODERATE_AQI) return null;
  const savedKg = (CAR_KG_CO2_PER_KM - TRANSIT_KG_CO2_PER_KM) * COMMUTE_KM * 2;
  return carSwitchAction(savedKg);
};

const protectOutdoorTrips: Rule = ({ commute, aqi }) =>
  (commute === 'bike' || commute === 'walk') && aqi > POOR_AQI ? MASK_ACTION : null;

const moveExerciseIndoors: Rule = ({ aqi }) => (aqi > POOR_AQI ? EXERCISE_ACTION : null);

const ventilateSmartly: Rule = ({ aqi }) => (aqi > POOR_AQI ? VENTILATION_ACTION : null);

const cleanIndoorAir: Rule = ({ aqi, hasPurifier }) => {
  if (aqi <= MODERATE_AQI) return null;
  return hasPurifier ? PURIFIER_ACTION : NO_PURIFIER_ACTION;
};

const protectVulnerable: Rule = ({ hasVulnerable, aqi }) =>
  hasVulnerable && aqi > MODERATE_AQI ? VULNERABLE_ACTION : null;

const avoidBurning: Rule = ({ aqi }) => (aqi > POOR_AQI ? NO_BURNING_ACTION : null);

const RULES: readonly Rule[] = [
  switchFromCar,
  protectOutdoorTrips,
  moveExerciseIndoors,
  ventilateSmartly,
  cleanIndoorAir,
  protectVulnerable,
  avoidBurning,
];

/**
 * Runs every rule and keeps the ones that apply. Rules are independent, so adding
 * advice means adding one function to RULES and one test.
 */
export function buildPlan(input: PlanInput): Plan {
  const actions = RULES.map((rule) => rule(input)).filter(
    (action): action is Action => action !== null,
  );
  const band = bandFor(input.aqi);
  const headline =
    actions.length === 0
      ? cleanAirHeadline(input.city)
      : alertHeadline(input.city, band, input.aqi);
  return { band, headline, actions };
}
