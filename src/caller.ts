/** Identifies who is calling, for rate limiting. */

/**
 * Identifies the caller. Prefers `x-real-ip`; otherwise uses the LAST `x-forwarded-for`
 * entry, which is the one the nearest proxy appended. A client can forge earlier entries
 * but not that one.
 *
 * @param request - The incoming request.
 * @returns An address, or `unknown` when the platform supplied none.
 */
export function clientKey(request: Request): string {
  const realIp = request.headers.get('x-real-ip')?.trim();
  if (realIp !== undefined && realIp !== '') return realIp;
  const forwarded = request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim();
  return forwarded === undefined || forwarded === '' ? 'unknown' : forwarded;
}
