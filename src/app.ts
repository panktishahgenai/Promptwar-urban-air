/** Wires the page: form, language switch, local plan first, then the AI summary. */

import { describePlan, stringsFor } from './copy';
import { applyLanguage, currentLang, findElements, type Elements } from './dom';
import { stringAt } from './json';
import { buildPlan } from './plan';
import { renderPlan } from './render';
import type { PlanInput } from './types';
import { validateInput } from './validate';

/** Asks the server for the AI summary; null on any failure so the local plan stays. */
async function fetchSummary(
  input: PlanInput,
  fetchImpl: typeof fetch,
): Promise<string | null> {
  try {
    const response = await fetchImpl('/api/summary', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input),
    });
    return response.ok ? stringAt(await response.json(), ['summary']) : null;
  } catch {
    // Offline or no server: the local plan is already on screen.
    return null;
  }
}

/** Shows plans and keeps track of which one is on screen. */
interface Presenter {
  /** Draws the plan at once, then the AI summary if it arrives while still current. */
  show: (input: PlanInput) => Promise<void>;
  /** The plan on screen, or null before the first submit. */
  current: () => PlanInput | null;
}

/** Builds the presenter. Draws from one place so the plan and summary views cannot drift. */
function createPresenter(els: Elements, fetchImpl: typeof fetch): Presenter {
  let shown: PlanInput | null = null;
  const draw = (input: PlanInput, summary: string | null): void =>
    renderPlan(els.resultBox, describePlan(buildPlan(input), input), summary);

  return {
    current: () => shown,
    async show(input) {
      shown = input;
      draw(input, null);
      const summary = await fetchSummary(input, fetchImpl);
      // A newer plan (or language) may have replaced this one while we waited.
      if (summary && shown === input) draw(input, summary);
    },
  };
}

/** Collects the raw form values; validation decides whether they are acceptable. */
function readForm(els: Elements): unknown {
  return {
    city: els.city.value,
    aqi: Number(els.aqi.value),
    commute: els.commute.value,
    hasVulnerable: els.vulnerable.checked,
    hasPurifier: els.purifier.checked,
    lang: currentLang(els),
  };
}

/** On submit: validate, show the error or the plan, and move focus to the result. */
function bindForm(els: Elements, presenter: Presenter): void {
  els.form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const result = validateInput(readForm(els));
    els.errorBox.textContent = result.ok
      ? ''
      : stringsFor(currentLang(els)).errors[result.error];
    if (!result.ok) return;
    const pending = presenter.show(result.value); // draws the plan before its first await
    els.resultBox.focus();
    await pending;
  });
}

/** On language change: retranslate the page and redraw the plan already shown. */
function bindLanguage(doc: Document, els: Elements, presenter: Presenter): void {
  els.language.addEventListener('change', async () => {
    const lang = currentLang(els);
    applyLanguage(doc, lang);
    els.errorBox.textContent = '';
    const shown = presenter.current();
    if (shown) await presenter.show({ ...shown, lang });
  });
}

/** Attaches the page behaviour. Pass a fetch stub in tests. */
export function initApp(doc: Document, fetchImpl: typeof fetch = fetch): void {
  const els = findElements(doc);
  const presenter = createPresenter(els, fetchImpl);
  bindForm(els, presenter);
  bindLanguage(doc, els, presenter);
}
