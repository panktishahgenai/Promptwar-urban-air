import { describe, expect, it } from 'vitest';
import { POST } from '../api/summary';

function post(body: string): Request {
  return new Request('http://localhost/api/summary', { method: 'POST', body });
}

describe('POST /api/summary', () => {
  it('rejects malformed JSON', async () => {
    expect((await POST(post('{nope'))).status).toBe(400);
  });

  it('rejects invalid input', async () => {
    const body = JSON.stringify({ city: 'Delhi', aqi: 9999, commute: 'car' });
    expect((await POST(post(body))).status).toBe(400);
  });

  it('rejects oversized bodies', async () => {
    expect((await POST(post('x'.repeat(5000)))).status).toBe(413);
  });

  it('returns a null summary when no API key is set', async () => {
    delete process.env.GEMINI_API_KEY;
    const body = JSON.stringify({ city: 'Delhi', aqi: 300, commute: 'car' });
    const response = await POST(post(body));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ summary: null });
  });
});
