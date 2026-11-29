import { describe, expect, it } from 'vitest';
import { buildPlan } from '../src/plan';
import type { PlanInput } from '../src/types';

const base: PlanInput = {
  city: 'Delhi',
  aqi: 350,
  commute: 'car',
  hasVulnerable: true,
  hasPurifier: false,
};

describe('plan band', () => {
  it.each([
    [0, 'Good'],
    [50, 'Good'],
    [51, 'Satisfactory'],
    [200, 'Moderate'],
    [201, 'Poor'],
    [400, 'Very poor'],
    [500, 'Severe'],
  ])('maps AQI %i to %s', (aqi, label) => {
    expect(buildPlan({ ...base, aqi }).band).toBe(label);
  });
});

describe('buildPlan', () => {
  it('gives no actions when the air is good', () => {
    const plan = buildPlan({ ...base, aqi: 40 });
    expect(plan.actions).toHaveLength(0);
    expect(plan.headline).toContain('fine');
  });

  it('quantifies the CO2 saved by leaving the car at home', () => {
    const plan = buildPlan(base);
    expect(plan.actions[0]?.impact).toContain('2.4 kg of CO2');
  });

  it('suggests free indoor hacks only when there is no purifier', () => {
    const without = buildPlan(base).actions.map((action) => action.title);
    const withPurifier = buildPlan({ ...base, hasPurifier: true }).actions.map(
      (action) => action.title,
    );
    expect(without.some((title) => title.includes('Damp-mop'))).toBe(true);
    expect(withPurifier.some((title) => title.includes('purifier'))).toBe(true);
  });

  it('adds mask advice for walkers in poor air, but not for transit riders', () => {
    const walker = buildPlan({ ...base, commute: 'walk' });
    const rider = buildPlan({ ...base, commute: 'transit' });
    expect(walker.actions.some((action) => action.title.includes('N95'))).toBe(true);
    expect(rider.actions.some((action) => action.title.includes('N95'))).toBe(false);
  });

  it('protects vulnerable households only when someone is vulnerable', () => {
    const plan = buildPlan({ ...base, hasVulnerable: false });
    expect(plan.actions.some((action) => action.title.includes('asthma'))).toBe(false);
  });
});
