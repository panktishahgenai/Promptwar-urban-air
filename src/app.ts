/** Wires the form: shows the local plan at once, then adds the AI summary when it arrives. */

import { stringAt } from './json';
import { buildPlan } from './plan';
import { renderPlan } from './render';
import { validateInput } from './validate';

function byId<T extends HTMLElement>(doc: Document, id: string, type: new () => T): T {
  const found = doc.getElementById(id);
  if (!(found instanceof type)) throw new Error(`Missing or wrong element #${id}`);
  return found;
}

async function fetchSummary(
  payload: unknown,
  fetchImpl: typeof fetch,
): Promise<string | null> {
  try {
    const response = await fetchImpl('/api/summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return response.ok ? stringAt(await response.json(), ['summary']) : null;
  } catch {
    // Offline or no server: the local plan is already on screen.
    return null;
  }
}

/** Attaches the submit handler. Pass a fetch stub in tests. */
export function initApp(doc: Document, fetchImpl: typeof fetch = fetch): void {
  const form = byId(doc, 'plan-form', HTMLFormElement);
  const city = byId(doc, 'city', HTMLInputElement);
  const aqi = byId(doc, 'aqi', HTMLInputElement);
  const commute = byId(doc, 'commute', HTMLSelectElement);
  const vulnerable = byId(doc, 'vulnerable', HTMLInputElement);
  const purifier = byId(doc, 'purifier', HTMLInputElement);
  const errorBox = byId(doc, 'form-error', HTMLElement);
  const resultBox = byId(doc, 'result', HTMLElement);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const result = validateInput({
      city: city.value,
      aqi: Number(aqi.value),
      commute: commute.value,
      hasVulnerable: vulnerable.checked,
      hasPurifier: purifier.checked,
    });
    errorBox.textContent = result.ok ? '' : result.error;
    if (!result.ok) return;

    const plan = buildPlan(result.value);
    renderPlan(resultBox, plan, null);
    resultBox.focus();

    const summary = await fetchSummary(result.value, fetchImpl);
    if (summary) renderPlan(resultBox, plan, summary);
  });
}
