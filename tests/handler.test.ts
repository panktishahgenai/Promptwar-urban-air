import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createCache } from '../src/cache';
import { createSummaryHandler } from '../src/handler';
import type { HandlerDependencies } from '../src/handler';
import type { PlanInput } from '../src/types';

const GOOD = { city: 'Delhi', aqi: 300, commute: 'car' };

/** A POST with the given body text and optional extra headers. */
function post(body: string, headers: Record<string, string> = {}): Request {
  return new Request('http://localhost/api/summary', { method: 'POST', body, headers });
}

/** Handler dependencies that are all fakes, so tests need no network, clock or globals. */
function fakeDependencies(): HandlerDependencies & {
  summarize: ReturnType<typeof vi.fn<(input: PlanInput) => Promise<string | null>>>;
} {
  return {
    allowRequest: () => true,
    summaries: createCache<string>(10, 1000),
    failures: createCache<true>(10, 1000),
    summarize: vi
      .fn<(input: PlanInput) => Promise<string | null>>()
      .mockResolvedValue('Hi'),
  };
}

describe('createSummaryHandler', () => {
  let deps: ReturnType<typeof fakeDependencies>;

  beforeEach(() => {
    deps = fakeDependencies();
  });

  it('answers 200 with the summary', async () => {
    const response = await createSummaryHandler(deps)(post(JSON.stringify(GOOD)));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ summary: 'Hi' });
    expect(response.headers.get('cache-control')).toBe('no-store');
  });

  it('answers 429 with a Retry-After header when the caller is too fast', async () => {
    deps.allowRequest = () => false;
    const response = await createSummaryHandler(deps)(post(JSON.stringify(GOOD)));
    expect(response.status).toBe(429);
    expect(response.headers.get('retry-after')).toBe('60');
    expect(deps.summarize).not.toHaveBeenCalled();
  });

  it('identifies callers by address, so one caller cannot use up another’s allowance', async () => {
    const seen: string[] = [];
    deps.allowRequest = (key) => {
      seen.push(key);
      return true;
    };
    await createSummaryHandler(deps)(post('{}', { 'x-real-ip': '7.7.7.7' }));
    expect(seen).toEqual(['7.7.7.7']);
  });

  it('serves a repeat request from the cache and calls the AI once', async () => {
    const handle = createSummaryHandler(deps);
    await handle(post(JSON.stringify(GOOD)));
    await handle(post(JSON.stringify(GOOD)));
    expect(deps.summarize).toHaveBeenCalledTimes(1);
  });

  it('remembers a failure briefly instead of retrying the AI on every request', async () => {
    deps.summarize.mockResolvedValue(null);
    const handle = createSummaryHandler(deps);
    const first = await (await handle(post(JSON.stringify(GOOD)))).json();
    const second = await (await handle(post(JSON.stringify(GOOD)))).json();
    expect(first).toEqual({ summary: null });
    expect(second).toEqual({ summary: null });
    expect(deps.summarize).toHaveBeenCalledTimes(1);
  });

  it.each([
    { name: 'malformed JSON', body: '{nope', status: 400, error: 'shape' },
    { name: 'an empty body', body: '', status: 400, error: 'shape' },
    { name: 'JSON null', body: 'null', status: 400, error: 'shape' },
    { name: 'a JSON array', body: '[]', status: 400, error: 'city' },
    {
      name: 'a bad AQI',
      body: JSON.stringify({ ...GOOD, aqi: 501 }),
      status: 400,
      error: 'aqi',
    },
    {
      name: 'a whitespace-only city',
      body: JSON.stringify({ ...GOOD, city: '   ' }),
      status: 400,
      error: 'city',
    },
  ])('rejects $name', async ({ body, status, error }) => {
    const response = await createSummaryHandler(deps)(post(body));
    expect(response.status).toBe(status);
    expect(await response.json()).toEqual({ error });
    expect(deps.summarize).not.toHaveBeenCalled();
  });

  it('refuses a declared oversized body without reading it', async () => {
    const request = post('{}', { 'content-length': '999999' });
    const response = await createSummaryHandler(deps)(request);
    expect(response.status).toBe(413);
    expect(request.bodyUsed).toBe(false);
  });

  it('refuses an oversized body even when no length is declared', async () => {
    const response = await createSummaryHandler(deps)(post('x'.repeat(5000)));
    expect(response.status).toBe(413);
  });

  it('answers 400 when the upload is cut off', async () => {
    const failing = new ReadableStream<Uint8Array>({
      start(controller) {
        controller.error(new Error('disconnected'));
      },
    });
    const request = new Request('http://localhost/api/summary', {
      method: 'POST',
      body: failing,
      duplex: 'half',
    } as RequestInit);
    const response = await createSummaryHandler(deps)(request);
    expect(response.status).toBe(400);
    expect(await response.json()).toEqual({ error: 'unreadable' });
  });
});
