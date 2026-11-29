/** POST /api/summary: validates the body, then asks Gemini for a short summary. */

import { summarize } from '../src/summary';
import { validateInput } from '../src/validate';

const MAX_BODY_CHARS = 2000;

function json(body: unknown, status: number): Response {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

/** Rejects bad input (400, 413); otherwise answers 200, with `summary: null` if the AI is unavailable. */
export async function POST(request: Request): Promise<Response> {
  const text = await request.text();
  if (text.length > MAX_BODY_CHARS) return json({ error: 'Request too large.' }, 413);

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return json({ error: 'Invalid JSON.' }, 400);
  }

  const result = validateInput(raw);
  if (!result.ok) return json({ error: result.error }, 400);

  const summary = await summarize(result.value, process.env.GEMINI_API_KEY);
  return json({ summary }, 200);
}
