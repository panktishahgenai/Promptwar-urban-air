/** Safe readers for untyped JSON, so callers never need type assertions. */

/** True for any non-null object, which is enough to read named fields from. */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Follows `path` through nested objects/arrays and returns the string found there, else null. */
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
