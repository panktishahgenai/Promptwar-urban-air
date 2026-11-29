/** Shared shapes for the plan, its input and its output. */

export type Lang = 'en' | 'hi';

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
  /** Language for all text shown to the user. */
  lang: Lang;
}

/** CPCB air-quality bands, from cleanest to worst. */
export type BandId =
  'good' | 'satisfactory' | 'moderate' | 'poor' | 'veryPoor' | 'severe';

export type ActionId =
  | 'switchCar'
  | 'mask'
  | 'exercise'
  | 'ventilate'
  | 'purifier'
  | 'noPurifier'
  | 'vulnerable'
  | 'noBurning';

/** One recommended step, identified by id so wording can be swapped per language. */
export interface Action {
  id: ActionId;
  /** CO2 avoided per day in kg. Only set for `switchCar`. */
  savedKgCo2?: number;
}

/** Language-neutral result of the rules. */
export interface Plan {
  band: BandId;
  actions: Action[];
}

/** The plan written out in one language, ready to show. */
export interface PlanText {
  headline: string;
  items: { title: string; impact: string }[];
}

/** Everything the copy files must provide for one language. */
export interface Strings {
  bands: Record<BandId, string>;
  /** `{kg}` in an impact is replaced with the computed CO2 saving. */
  actions: Record<ActionId, { title: string; impact: string }>;
  allClear: (city: string) => string;
  alert: (city: string, band: string, aqi: number) => string;
  errors: Record<ErrorId, string>;
  /** Text for elements marked `data-i18n`. */
  ui: Record<UiKey, string>;
  /** Instruction telling the AI which language to answer in. */
  aiLanguage: string;
}

export type ErrorId = 'shape' | 'city' | 'aqi' | 'commute';

export type UiKey =
  | 'title'
  | 'intro'
  | 'skip'
  | 'city'
  | 'aqi'
  | 'commute'
  | 'car'
  | 'bike'
  | 'transit'
  | 'walk'
  | 'vulnerable'
  | 'purifier'
  | 'submit';
