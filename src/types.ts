/** Shared shapes for the plan, its input and its output. */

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
