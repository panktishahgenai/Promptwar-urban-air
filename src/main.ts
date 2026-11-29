/** Browser entry: reads the form, shows the local plan at once, then adds the AI summary. */

import { buildPlan } from './plan';
import { renderPlan } from './render';
import { validateInput } from './validate';

function byId<T extends HTMLElement>(id: string): T {
  const found = document.getElementById(id);
  if (!found) throw new Error(`Missing element #${id}`);
  return found as T;
}

const form = byId<HTMLFormElement>('plan-form');
const errorBox = byId('form-error');
const resultBox = byId('result');

async function fetchSummary(payload: unknown): Promise<string | null> {
  try {
    const response = await fetch('/api/summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { summary?: string | null };
    return data.summary ?? null;
  } catch {
    // Offline or no server: the local plan is already on screen.
    return null;
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const payload = {
    city: byId<HTMLInputElement>('city').value,
    aqi: Number(byId<HTMLInputElement>('aqi').value),
    commute: byId<HTMLSelectElement>('commute').value,
    hasVulnerable: byId<HTMLInputElement>('vulnerable').checked,
    hasPurifier: byId<HTMLInputElement>('purifier').checked,
  };

  const result = validateInput(payload);
  errorBox.textContent = result.ok ? '' : result.error;
  if (!result.ok) return;

  const plan = buildPlan(result.value);
  renderPlan(resultBox, plan, null);
  resultBox.focus();

  const summary = await fetchSummary(result.value);
  if (summary) renderPlan(resultBox, plan, summary);
});
