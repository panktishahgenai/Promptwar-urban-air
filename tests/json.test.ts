import { describe, expect, it } from 'vitest';
import { stringAt } from '../src/json';

describe('stringAt', () => {
  const data = { candidates: [{ content: { parts: [{ text: 'hi' }] } }] };

  it('reads a nested string through objects and arrays', () => {
    expect(stringAt(data, ['candidates', 0, 'content', 'parts', 0, 'text'])).toBe('hi');
  });

  it.each([
    ['missing key', ['nope']],
    ['out-of-range index', ['candidates', 5, 'content']],
    ['non-string leaf', ['candidates']],
  ])('returns null for %s', (_name, path) => {
    expect(stringAt(data, path)).toBeNull();
  });

  it('returns null for non-object input', () => {
    expect(stringAt(null, ['a'])).toBeNull();
    expect(stringAt('text', ['a'])).toBeNull();
  });
});
