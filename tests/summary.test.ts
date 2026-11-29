import { describe, expect, it, vi } from 'vitest';
import type { PlanInput } from '../src/types';
import { summarize } from '../src/summary';

const input: PlanInput = {
  city: 'Delhi',
  aqi: 320,
  commute: 'car',
  hasVulnerable: false,
  hasPurifier: false,
};

function fakeFetch(response: Response): typeof fetch {
  return vi.fn().mockResolvedValue(response);
}

describe('summarize', () => {
  it('skips the network when no key is configured', async () => {
    const fetchSpy = vi.fn();
    expect(await summarize(input, undefined, fetchSpy)).toBeNull();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('returns trimmed Gemini text and sends the key as a header, not in the URL', async () => {
    const fetchSpy = fakeFetch(
      Response.json({ candidates: [{ content: { parts: [{ text: ' Stay in. ' }] } }] }),
    );
    expect(await summarize(input, 'secret', fetchSpy)).toBe('Stay in.');
    const [url, options] = vi.mocked(fetchSpy).mock.calls[0] ?? ['', {}];
    expect(String(url)).not.toContain('secret');
    expect(options).toMatchObject({ headers: { 'x-goog-api-key': 'secret' } });
  });

  it('returns null on an HTTP error', async () => {
    expect(
      await summarize(input, 'k', fakeFetch(new Response('no', { status: 500 }))),
    ).toBeNull();
  });

  it('returns null when the network throws', async () => {
    const failing = vi.fn().mockRejectedValue(new Error('offline'));
    expect(await summarize(input, 'k', failing)).toBeNull();
  });
});
