import { randomUUID } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '../api/summary';
import { logWarning } from '../src/log';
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

/** A fresh fake key every run, so no key-like literal sits in the source. */
const FAKE_API_KEY = `test-${randomUUID()}`;

/** Raw lines written to stderr by the code under test. */
const lines: string[] = [];

/** The JSON events behind those lines. */
function logged(): unknown[] {
  return lines.map((line): unknown => JSON.parse(line));
}

describe('server logging', () => {
  beforeEach(() => {
    lines.length = 0;
    vi.spyOn(process.stderr, 'write').mockImplementation((chunk) => {
      lines.push(String(chunk));
      return true;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('writes one structured JSON line per event', () => {
    logWarning('something_degraded', { status: 503, retried: false });
    expect(logged()).toEqual([
      { level: 'warn', event: 'something_degraded', status: 503, retried: false },
    ]);
  });

  it('logs an HTTP failure from Gemini with its status and never the key', async () => {
    const failing = vi.fn().mockResolvedValue(new Response('no', { status: 503 }));
    expect(await summarize(input, FAKE_API_KEY, failing)).toBeNull();
    expect(logged()).toEqual([
      { level: 'warn', event: 'gemini_http_error', status: 503 },
    ]);
    expect(lines.join('')).not.toContain(FAKE_API_KEY);
  });

  it('logs the error name, but not its message or the input, when the request fails', async () => {
    const failing = vi
      .fn()
      .mockRejectedValue(new TypeError(`fetch failed for ${input.city}`));
    expect(await summarize(input, FAKE_API_KEY, failing)).toBeNull();
    expect(logged()).toEqual([
      { level: 'warn', event: 'gemini_request_failed', reason: 'TypeError' },
    ]);
    expect(lines.join('')).not.toContain('Delhi');
  });

  it('logs when Gemini answers without text', async () => {
    const empty = vi.fn().mockResolvedValue(Response.json({ candidates: [] }));
    expect(await summarize(input, FAKE_API_KEY, empty)).toBeNull();
    expect(logged()).toEqual([{ level: 'warn', event: 'gemini_empty_reply' }]);
  });

  it('stays silent when no key is configured, which is a normal setup', async () => {
    await summarize(input, undefined, vi.fn());
    expect(lines).toEqual([]);
  });
});

describe('API request limits', () => {
  it('refuses a declared oversized body before reading it', async () => {
    const request = new Request('http://localhost/api/summary', {
      method: 'POST',
      body: '{}',
      headers: { 'x-forwarded-for': '8.8.8.8', 'content-length': '999999' },
    });
    const readBody = vi.spyOn(request, 'text');
    const response = await POST(request);
    expect(response.status).toBe(413);
    expect(readBody).not.toHaveBeenCalled();
  });
});
