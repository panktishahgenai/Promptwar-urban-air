/**
 * Structured, PII-free logging for server code: one JSON line per event on stderr, so a
 * host can search and alert on it. It writes to stderr directly (not `console`) so it has
 * no browser dependency. Never pass user input, IP addresses or keys as fields.
 */

/** Small, safe values only, such as status codes or error names. */
export type LogFields = Record<string, string | number | boolean>;

/**
 * Records that something degraded (for example the AI was unreachable) without failing the request.
 *
 * @param event - Short snake_case name, listed in docs/OPERATIONS.md.
 * @param fields - Small safe values to attach; see `LogFields`.
 */
export function logWarning(event: string, fields: LogFields = {}): void {
  process.stderr.write(`${JSON.stringify({ level: 'warn', event, ...fields })}\n`);
}
