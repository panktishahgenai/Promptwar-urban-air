/** Safe readers for untyped JSON, so callers never need type assertions. */

/**
 * Narrows `unknown` JSON to an object so its fields can be read safely.
 *
 * @param value - Anything.
 * @returns True when it is a non-null object.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/**
 * Follows `path` through nested objects and arrays to a string.
 *
 * @param value - Parsed JSON of unknown shape.
 * @param path - Keys and array indexes to follow, in order.
 * @returns The string found there, or null if any step is missing or it is not a string.
 */
export function stringAt(
  value: unknown,
  path: readonly (string | number)[],
): string | null {
  let current: unknown = value;
  for (const key of path) {
    if (typeof current !== 'object' || current === null) return null;
    current = Reflect.get(current, key);
  }
  return typeof current === 'string' ? current : null;
}
