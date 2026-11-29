/** Optional Gemini summary. The rule-based plan is always the source of truth. */

import { describePlan, stringsFor } from './copy';
import { stringAt } from './json';
import { buildPlan } from './plan';
import type { PlanInput } from './types';

const GEMINI_URL =
  'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';
const REQUEST_TIMEOUT_MS = 8000;

/** Where Gemini puts the generated text in its JSON reply. */
const TEXT_PATH = ['candidates', 0, 'content', 'parts', 0, 'text'] as const;

/** The facts are always given in English; only the reply language changes. */
function buildPrompt(input: PlanInput): string {
  const plan = buildPlan(input);
  const english = describePlan(plan, { ...input, lang: 'en' });
  const steps = english.items.map((item) => `- ${item.title}: ${item.impact}`).join('\n');
  return [
    'You are a friendly air-quality helper for families.',
    'In 2-3 short, calm sentences, summarise this plan. Use only the facts given. Do not give medical advice.',
    `Reply in ${stringsFor(input.lang).aiLanguage}.`,
    `City: ${input.city}. AQI: ${input.aqi} (${stringsFor('en').bands[plan.band]}).`,
    `Plan:\n${steps || '- No special steps needed.'}`,
  ].join('\n');
}

/** Returns the AI summary, or null when no key is set or the call fails. */
export async function summarize(
  input: PlanInput,
  apiKey: string | undefined,
  fetchImpl: typeof fetch = fetch,
): Promise<string | null> {
  if (!apiKey) return null;
  try {
    const response = await fetchImpl(GEMINI_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({ contents: [{ parts: [{ text: buildPrompt(input) }] }] }),
      signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
    });
    if (!response.ok) return null;
    return stringAt(await response.json(), TEXT_PATH)?.trim() ?? null;
  } catch {
    // Network error or timeout: the caller falls back to the rule-based plan.
    return null;
  }
}
