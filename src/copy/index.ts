/** Picks the wording for a language and writes a plan out in it. */

import type { Lang, Plan, PlanInput, PlanText, Strings } from '../types';
import { EN } from './en';
import { HI } from './hi';

const BY_LANG: Record<Lang, Strings> = { en: EN, hi: HI };

/**
 * Looks up the full set of wording for one language.
 *
 * @param lang - The language.
 * @returns Every string the app shows in that language.
 */
export function stringsFor(lang: Lang): Strings {
  return BY_LANG[lang];
}

/**
 * Turns the language-neutral plan into headline and step text.
 *
 * @param plan - The plan produced by the rules.
 * @param input - The request; `input.lang` picks the language and the city and AQI fill the headline.
 * @returns The headline and each step with its reason.
 */
export function describePlan(plan: Plan, input: PlanInput): PlanText {
  const strings = stringsFor(input.lang);
  const items = plan.actions.map((action) => {
    const { title, impact } = strings.actions[action.id];
    const reason = typeof impact === 'function' ? impact(action.savedKgCo2 ?? 0) : impact;
    return { title, impact: reason };
  });
  const headline =
    items.length === 0
      ? strings.allClear(input.city)
      : strings.alert(input.city, strings.bands[plan.band], input.aqi);
  return { headline, items };
}
