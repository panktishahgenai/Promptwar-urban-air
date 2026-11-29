/**
 * Pure, deterministic smog plan. No I/O and no wording, so the same logic runs in the
 * browser (instant, works offline) and on the server (to ground the AI summary).
 * Wording lives in `copy/`; this file only decides which advice applies.
 */

import type { Action, ActionId, BandId, Plan, PlanInput } from './types';

/** Upper AQI bound (inclusive) of each CPCB band. */
const AQI_BANDS: readonly { max: number; id: BandId }[] = [
  { max: 50, id: 'good' },
  { max: 100, id: 'satisfactory' },
  { max: 200, id: 'moderate' },
  { max: 300, id: 'poor' },
  { max: 400, id: 'veryPoor' },
  { max: 500, id: 'severe' },
];

/** AQI above which the air starts to affect sensitive people. */
const MODERATE_AQI = 100;
/** AQI above which healthy people should also cut exposure. */
const POOR_AQI = 200;

/** Assumed one-way commute, in km. */
const COMMUTE_KM = 10;
/** CO2 per km, in kg: petrol car vs. bus/metro share per passenger. */
const CAR_KG_CO2_PER_KM = 0.17;
const TRANSIT_KG_CO2_PER_KM = 0.05;

/** A piece of advice: returns the action when it applies to this household, else null. */
type Rule = (input: PlanInput) => Action | null;

/** Maps an AQI to its CPCB band; anything above the table is treated as severe. */
function bandFor(aqi: number): BandId {
  return AQI_BANDS.find((band) => aqi <= band.max)?.id ?? 'severe';
}

/** Wraps an action id as a recommendation when its condition holds, else null. */
function advise(id: ActionId, isApplicable: boolean): Action | null {
  return isApplicable ? { id } : null;
}

/** Driving alone adds the most avoidable exhaust; show the CO2 saved by switching. */
const switchFromCar: Rule = ({ commute, aqi }) => {
  if (commute !== 'car' || aqi <= MODERATE_AQI) return null;
  const savedKgCo2 = (CAR_KG_CO2_PER_KM - TRANSIT_KG_CO2_PER_KM) * COMMUTE_KM * 2;
  return { id: 'switchCar', savedKgCo2 };
};

/** Walkers and cyclists breathe faster, so heavy smog calls for a mask. */
const protectOutdoorTrips: Rule = ({ commute, aqi }) =>
  advise('mask', (commute === 'bike' || commute === 'walk') && aqi > POOR_AQI);

/** Exercise raises how much smog is inhaled; move it indoors when the air is poor. */
const moveExerciseIndoors: Rule = ({ aqi }) => advise('exercise', aqi > POOR_AQI);

/** Keep windows shut but air the room briefly when outdoor air is usually cleaner. */
const ventilateSmartly: Rule = ({ aqi }) => advise('ventilate', aqi > POOR_AQI);

/** Use the purifier if there is one, otherwise free steps that stop adding indoor pollution. */
const cleanIndoorAir: Rule = ({ aqi, hasPurifier }) =>
  advise(hasPurifier ? 'purifier' : 'noPurifier', aqi > MODERATE_AQI);

/** Children, elders and people with asthma are harmed at lower AQI than healthy adults. */
const protectVulnerable: Rule = ({ hasVulnerable, aqi }) =>
  advise('vulnerable', hasVulnerable && aqi > MODERATE_AQI);

/** Burning wood, coal or waste for warmth is a major source of winter PM2.5. */
const avoidBurning: Rule = ({ aqi }) => advise('noBurning', aqi > POOR_AQI);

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
 * advice means adding one function to RULES, its wording to each language, and a test.
 *
 * @param input - What the user entered.
 * @returns The band and the advice that applies, in display order.
 */
export function buildPlan(input: PlanInput): Plan {
  const actions = RULES.map((rule) => rule(input)).filter(
    (action): action is Action => action !== null,
  );
  return { band: bandFor(input.aqi), actions };
}
