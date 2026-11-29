import { describe, expect, it } from 'vitest';
import { createCache } from '../src/cache';

describe('createCache', () => {
  it('returns stored values and undefined for unknown keys', () => {
    const cache = createCache<string>(2, 1000, () => 0);
    cache.set('a', 'one');
    expect(cache.get('a')).toBe('one');
    expect(cache.get('missing')).toBeUndefined();
  });

  it('expires entries after the time-to-live', () => {
    let time = 0;
    const cache = createCache<string>(2, 1000, () => time);
    cache.set('a', 'one');
    time = 1000;
    expect(cache.get('a')).toBeUndefined();
  });

  it('evicts the least recently used entry when full', () => {
    const cache = createCache<string>(2, 1000, () => 0);
    cache.set('a', '1');
    cache.set('b', '2');
    cache.get('a'); // a is now more recent than b
    cache.set('c', '3');
    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('a')).toBe('1');
    expect(cache.get('c')).toBe('3');
  });
});
