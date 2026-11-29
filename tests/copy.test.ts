import { describe, expect, it } from 'vitest';
import { describePlan, stringsFor } from '../src/copy';
import { buildPlan } from '../src/plan';
import type { Lang, PlanInput } from '../src/types';

const LANGS: Lang[] = ['en', 'hi'];
const DEVANAGARI = /[ऀ-ॿ]/u;

const input: PlanInput = {
  city: 'Delhi',
  aqi: 350,
  commute: 'car',
  hasVulnerable: true,
  hasPurifier: false,
  lang: 'en',
};

describe('copy', () => {
  it.each(LANGS)('%s: no wording is empty and no placeholder is left over', (lang) => {
    const text = describePlan(buildPlan(input), { ...input, lang });
    expect(text.items.length).toBeGreaterThan(0);
    for (const item of [
      ...text.items.flatMap((i) => [i.title, i.impact]),
      text.headline,
    ]) {
      expect(item.length).toBeGreaterThan(0);
      expect(item).not.toContain('{kg}');
    }
  });

  it('puts the computed CO2 saving into the car-switch impact', () => {
    const [car] = describePlan(buildPlan(input), input).items;
    expect(car?.impact).toContain('2.4 kg');
  });

  it('writes Hindi in Devanagari, including headline, steps and UI labels', () => {
    const text = describePlan(buildPlan(input), { ...input, lang: 'hi' });
    expect(text.headline).toMatch(DEVANAGARI);
    expect(text.items.every((item) => DEVANAGARI.test(item.title))).toBe(true);
    expect(stringsFor('hi').ui.submit).toMatch(DEVANAGARI);
  });

  it('gives the all-clear headline when nothing applies', () => {
    const text = describePlan(buildPlan({ ...input, aqi: 30 }), input);
    expect(text.items).toHaveLength(0);
    expect(text.headline).toContain('fine today');
  });
});
