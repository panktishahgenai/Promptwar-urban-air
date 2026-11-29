import { describe, expect, it } from 'vitest';
import { buildPlan } from '../src/plan';
import type { ActionId, PlanInput } from '../src/types';

const base: PlanInput = {
  city: 'Delhi',
  aqi: 350,
  commute: 'car',
  hasVulnerable: true,
  hasPurifier: false,
  lang: 'en',
};

function ids(input: PlanInput): ActionId[] {
  return buildPlan(input).actions.map((action) => action.id);
}

describe('plan band', () => {
  it.each([
    [0, 'good'],
    [50, 'good'],
    [51, 'satisfactory'],
    [200, 'moderate'],
    [201, 'poor'],
    [400, 'veryPoor'],
    [500, 'severe'],
  ])('maps AQI %i to %s', (aqi, band) => {
    expect(buildPlan({ ...base, aqi }).band).toBe(band);
  });
});

describe('buildPlan', () => {
  it('gives no actions when the air is good', () => {
    expect(buildPlan({ ...base, aqi: 40 }).actions).toHaveLength(0);
  });

  it('computes the CO2 saved by leaving the car at home', () => {
    const [first] = buildPlan(base).actions;
    expect(first?.id).toBe('switchCar');
    expect(first?.savedKgCo2).toBeCloseTo(2.4);
  });

  it('suggests free indoor hacks only when there is no purifier', () => {
    expect(ids(base)).toContain('noPurifier');
    expect(ids(base)).not.toContain('purifier');
    expect(ids({ ...base, hasPurifier: true })).toContain('purifier');
  });

  it('adds mask advice for walkers in poor air, but not for transit riders', () => {
    expect(ids({ ...base, commute: 'walk' })).toContain('mask');
    expect(ids({ ...base, commute: 'transit' })).not.toContain('mask');
  });

  it('protects vulnerable households only when someone is vulnerable', () => {
    expect(ids(base)).toContain('vulnerable');
    expect(ids({ ...base, hasVulnerable: false })).not.toContain('vulnerable');
  });

  it('ignores the city and language when choosing advice', () => {
    expect(ids({ ...base, city: 'Pune', lang: 'hi' })).toEqual(ids(base));
  });
});
