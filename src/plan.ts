/**
 * Pure, deterministic smog plan. No I/O, so the same logic runs in the browser
 * (instant, works offline) and on the server (to ground the AI summary).
 */

export type Commute = 'car' | 'bike' | 'transit' | 'walk';

export interface PlanInput {
  /** Display name only; it never changes which advice is given. */
  city: string;
  /** Indian national AQI (CPCB scale), 0-500. */
  aqi: number;
  /** Main way the household travels on a normal weekday. */
  commute: Commute;
  /** Household has children, elderly people or someone with asthma/heart disease. */
  hasVulnerable: boolean;
  hasPurifier: boolean;
}

export interface Action {
  title: string;
  /** Plain-language effect of the choice, shown next to the title. */
  impact: string;
}

export interface Plan {
  /** CPCB label such as "Poor". */
  band: string;
  /** One-line summary shown above the actions. */
  headline: string;
  actions: Action[];
}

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
  return {
    title: 'Take the bus or metro, or carpool, instead of driving alone',
    impact: `Saves about ${savedKg.toFixed(1)} kg of CO2 per day and takes one car's exhaust off the street.`,
  };
};

const protectOutdoorTrips: Rule = ({ commute, aqi }) => {
  if (commute === 'car' || commute === 'transit' || aqi <= POOR_AQI) return null;
  return {
    title: 'Wear an N95 mask and pick a side street away from heavy traffic',
    impact:
      'Walking or cycling makes you breathe faster, so you inhale more smog. N95 masks filter most fine particles (PM2.5).',
  };
};

const moveExerciseIndoors: Rule = ({ aqi }) =>
  aqi > POOR_AQI
    ? {
        title: 'Exercise indoors today and skip the morning park walk',
        impact:
          'Smog is usually thickest at dawn in winter. Indoor exercise avoids the highest exposure of the day.',
      }
    : null;

const ventilateSmartly: Rule = ({ aqi }) =>
  aqi > POOR_AQI
    ? {
        title: 'Keep windows shut, and open them for 10 minutes around 1-3 pm',
        impact:
          'Afternoon air mixes upward and is usually cleaner, so you refresh the room without letting in the worst smog.',
      }
    : null;

const cleanIndoorAir: Rule = ({ aqi, hasPurifier }) => {
  if (aqi <= MODERATE_AQI) return null;
  return hasPurifier
    ? {
        title: 'Run the purifier in the room you use most, with the door closed',
        impact:
          'A purifier in one closed room can cut indoor fine particles substantially.',
      }
    : {
        title:
          'Damp-mop floors, skip incense and mosquito coils, use the kitchen exhaust',
        impact:
          'Dry sweeping lifts dust and smoke adds PM2.5. These free steps stop adding to indoor pollution.',
      };
};

const protectVulnerable: Rule = ({ hasVulnerable, aqi }) =>
  hasVulnerable && aqi > MODERATE_AQI
    ? {
        title:
          'Keep children, elders and anyone with asthma indoors; keep inhalers handy',
        impact: 'These groups are harmed at lower pollution levels than healthy adults.',
      }
    : null;

const avoidBurning: Rule = ({ aqi }) =>
  aqi > POOR_AQI
    ? {
        title:
          'Layer clothing and use an electric heater instead of burning wood, coal or waste',
        impact: 'Open burning is a major source of winter PM2.5 in many cities.',
      }
    : null;

const RULES: readonly Rule[] = [
  switchFromCar,
  protectOutdoorTrips,
  moveExerciseIndoors,
  ventilateSmartly,
  cleanIndoorAir,
  protectVulnerable,
  avoidBurning,
];

function headlineFor(input: PlanInput, actionCount: number): string {
  if (actionCount === 0) {
    return `Air in ${input.city} is fine today. Normal routines are safe.`;
  }
  return `${input.city} air is ${bandFor(input.aqi).toLowerCase()} (AQI ${input.aqi}). Here is your plan for today.`;
}

/**
 * Runs every rule and keeps the ones that apply. Rules are independent, so adding
 * advice means adding one function to RULES and one test.
 */
export function buildPlan(input: PlanInput): Plan {
  const actions = RULES.map((rule) => rule(input)).filter(
    (action): action is Action => action !== null,
  );
  return {
    band: bandFor(input.aqi),
    headline: headlineFor(input, actions.length),
    actions,
  };
}
