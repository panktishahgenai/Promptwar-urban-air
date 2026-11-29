import { afterEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../api/summary';

let nextClient = 0;

/** Each request gets its own client address unless told otherwise, so tests don't rate-limit each other. */
function post(body: string, client = `10.0.0.${nextClient++}`): Request {
  return new Request('http://localhost/api/summary', {
    method: 'POST',
    body,
    headers: { 'x-forwarded-for': client },
  });
}

const goodBody = JSON.stringify({ city: 'Delhi', aqi: 300, commute: 'car' });

afterEach(() => {
  vi.unstubAllGlobals();
  delete process.env.GEMINI_API_KEY;
});

describe('POST /api/summary', () => {
  it('rejects malformed JSON', async () => {
    expect((await POST(post('{nope'))).status).toBe(400);
  });

  it('rejects invalid input and names the problem by id', async () => {
    const response = await POST(
      post(JSON.stringify({ city: 'Delhi', aqi: 9999, commute: 'car' })),
    );
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'aqi' });
  });

  it('rejects oversized bodies', async () => {
    expect((await POST(post('x'.repeat(5000)))).status).toBe(413);
  });

  it('returns a null summary when no API key is set', async () => {
    const response = await POST(post(goodBody));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ summary: null });
  });

  it('answers 429 once a caller exceeds 10 requests a minute', async () => {
    const statuses: number[] = [];
    for (let i = 0; i < 11; i++)
      statuses.push((await POST(post(goodBody, '9.9.9.9'))).status);
    expect(statuses.slice(0, 10).every((status) => status === 200)).toBe(true);
    expect(statuses[10]).toBe(429);
  });

  it('serves a repeated request from the cache without calling Gemini again', async () => {
    process.env.GEMINI_API_KEY = 'k';
    const gemini = vi
      .fn()
      .mockImplementation(() =>
        Promise.resolve(
          Response.json({ candidates: [{ content: { parts: [{ text: 'Hi' }] } }] }),
        ),
      );
    vi.stubGlobal('fetch', gemini);
    const body = JSON.stringify({
      city: 'Mumbai',
      aqi: 250,
      commute: 'bike',
      lang: 'hi',
    });

    const first = await (await POST(post(body))).json();
    const second = await (await POST(post(body))).json();

    expect(first).toEqual({ summary: 'Hi' });
    expect(second).toEqual({ summary: 'Hi' });
    expect(gemini).toHaveBeenCalledTimes(1);
  });
});
