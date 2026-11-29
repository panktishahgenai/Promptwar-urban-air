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

describe('createRateLimiter under a flood of distinct callers', () => {
  it('forgets only the least recently seen callers, never everyone', () => {
    const allow = createRateLimiter(1, 60_000, () => 0);
    expect(allow('early')).toBe(true);
    for (let i = 0; i < 5001; i += 1) allow(`flood-${String(i)}`);
    expect(allow('flood-5000')).toBe(false); // recent callers keep their count
    expect(allow('early')).toBe(true); // the oldest was dropped, so it starts again
  });
});
