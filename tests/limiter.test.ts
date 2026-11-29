import { describe, expect, it } from 'vitest';
import { createRateLimiter } from '../src/limiter';

describe('createRateLimiter', () => {
  it('allows up to the limit, then blocks', () => {
    const allow = createRateLimiter(2, 1000, () => 0);
    expect([allow('a'), allow('a'), allow('a')]).toEqual([true, true, false]);
  });

  it('tracks each key separately', () => {
    const allow = createRateLimiter(1, 1000, () => 0);
    expect([allow('a'), allow('b'), allow('a')]).toEqual([true, true, false]);
  });

  it('lets a key back in once the window has passed', () => {
    let time = 0;
    const allow = createRateLimiter(1, 1000, () => time);
    expect(allow('a')).toBe(true);
    time = 999;
    expect(allow('a')).toBe(false);
    time = 1000;
    expect(allow('a')).toBe(true);
  });
});
