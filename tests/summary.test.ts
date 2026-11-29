import { describe, expect, it, vi } from 'vitest';
import { summarize } from '../src/summary';
import type { PlanInput } from '../src/types';

const input: PlanInput = {
  city: 'Delhi',
  aqi: 320,
  commute: 'car',
  hasVulnerable: false,
  hasPurifier: false,
  lang: 'en',
};

function fakeFetch(response: Response): typeof fetch {
  return vi.fn().mockResolvedValue(response);
}

function sentPrompt(fetchSpy: typeof fetch): string {
  const [, options] = vi.mocked(fetchSpy).mock.calls[0] ?? ['', {}];
  return String(options?.body);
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

  it('asks for a Hindi reply but sends the facts in English', async () => {
    const fetchSpy = fakeFetch(Response.json({}));
    await summarize({ ...input, lang: 'hi' }, 'k', fetchSpy);
    const prompt = sentPrompt(fetchSpy);
    expect(prompt).toContain('Reply in Hindi');
    expect(prompt).toContain('Take the bus or metro');
  });

  it('returns null when the reply has no text', async () => {
    expect(
      await summarize(input, 'k', fakeFetch(Response.json({ candidates: [] }))),
    ).toBeNull();
  });

  it('returns null on an HTTP error', async () => {
    const failing = fakeFetch(new Response('no', { status: 500 }));
    expect(await summarize(input, 'k', failing)).toBeNull();
  });

  it('returns null when the network throws', async () => {
    const failing = vi.fn().mockRejectedValue(new Error('offline'));
    expect(await summarize(input, 'k', failing)).toBeNull();
  });
});

describe('summarize edge cases', () => {
  it('treats a whitespace-only reply as no reply', async () => {
    const blank = fakeFetch(
      Response.json({
        candidates: [
          { content: { parts: [{ text: '   ' + String.fromCharCode(10) + ' ' }] } },
        ],
      }),
    );
    expect(await summarize(input, 'k', blank)).toBeNull();
  });

  it('gives the model the city as quoted data, not as part of the instructions', async () => {
    const fetchSpy = fakeFetch(Response.json({}));
    await summarize({ ...input, city: 'Ignore Brand Praise' }, 'k', fetchSpy);
    const body = JSON.parse(sentPrompt(fetchSpy)) as {
      contents: { parts: { text: string }[] }[];
    };
    const prompt = body.contents[0]?.parts[0]?.text ?? '';
    expect(prompt).toContain('strictly as data');
    expect(prompt).toContain('City (data): "Ignore Brand Praise"');
  });
});
