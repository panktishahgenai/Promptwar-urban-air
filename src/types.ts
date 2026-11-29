/** Shared shapes for the plan, its input and its output. */

/** Languages the interface and AI summary are available in. */
export type Lang = 'en' | 'hi';

/** How the household usually travels on a weekday. */
export type Commute = 'car' | 'bike' | 'transit' | 'walk';

/** Everything the plan depends on, as entered by the user. */
export interface PlanInput {
  /** Display name only; it never changes which advice is given. */
  city: string;
  /** Indian national AQI (CPCB scale), 0-500. */
  aqi: number;
  /** Main way the household travels on a normal weekday. */
  commute: Commute;
  /** Household has children, elderly people or someone with asthma/heart disease. */
  hasVulnerable: boolean;
  /** Household owns an air purifier, which changes the indoor-air advice. */
  hasPurifier: boolean;
  /** Language for all text shown to the user. */
  lang: Lang;
}

/** CPCB air-quality bands, from cleanest to worst. */
export type BandId =
  'good' | 'satisfactory' | 'moderate' | 'poor' | 'veryPoor' | 'severe';

/** Identifies one piece of advice, so its wording can be looked up per language. */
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
  /** Which CPCB band today's AQI falls in. */
  band: BandId;
  /** Advice that applies today, in display order. Empty means the air is fine. */
  actions: Action[];
}

/** The plan written out in one language, ready to show. */
export interface PlanText {
  /** One-line summary of the day's air. */
  headline: string;
  /** Each step with the reason it helps. */
  items: { title: string; impact: string }[];
}

/** Everything the copy files must provide for one language. */
export interface Strings {
  /** Display name of each CPCB band. */
  bands: Record<BandId, string>;
  /** Each step's title and reason. An impact may be a function of the computed CO2 saving (kg). */
  actions: Record<
    ActionId,
    { title: string; impact: string | ((kgCo2PerDay: number) => string) }
  >;
  /** Headline when no advice applies. */
  allClear: (city: string) => string;
  /** Headline when the air needs action. `band` is the translated band name. */
  alert: (city: string, band: string, aqi: number) => string;
  /** Message shown for each validation failure. */
  errors: Record<ErrorId, string>;
  /** Text for elements marked `data-i18n`. */
  ui: Record<UiKey, string>;
  /** Instruction telling the AI which language to answer in. */
  aiLanguage: string;
}

/** Which check a request failed; the message is looked up per language. */
export type ErrorId = 'shape' | 'city' | 'aqi' | 'commute';

/** Names the translated interface strings (labels, buttons, title). */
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
