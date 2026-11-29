import { describe, expect, it } from 'vitest';
import { clientKey } from '../src/caller';

/** A request carrying only the given headers. */
function withHeaders(headers: Record<string, string>): Request {
  return new Request('http://localhost/x', { method: 'POST', headers });
}

describe('clientKey', () => {
  it('prefers x-real-ip', () => {
    const request = withHeaders({ 'x-real-ip': '1.1.1.1', 'x-forwarded-for': '2.2.2.2' });
    expect(clientKey(request)).toBe('1.1.1.1');
  });

  it('uses the last x-forwarded-for entry, which the nearest proxy appended', () => {
    expect(clientKey(withHeaders({ 'x-forwarded-for': '9.9.9.9, 3.3.3.3' }))).toBe(
      '3.3.3.3',
    );
  });

  it('cannot be fooled by a forged first entry', () => {
    const forged = withHeaders({ 'x-forwarded-for': 'attacker-chosen, 4.4.4.4' });
    expect(clientKey(forged)).toBe('4.4.4.4');
  });

  it('trims spaces around the address', () => {
    expect(clientKey(withHeaders({ 'x-forwarded-for': ' 5.5.5.5 ' }))).toBe('5.5.5.5');
  });

  it('falls back to "unknown" when no address is supplied or it is blank', () => {
    expect(clientKey(withHeaders({}))).toBe('unknown');
    expect(clientKey(withHeaders({ 'x-forwarded-for': ' ' }))).toBe('unknown');
    expect(clientKey(withHeaders({ 'x-real-ip': ' ' }))).toBe('unknown');
  });
});
