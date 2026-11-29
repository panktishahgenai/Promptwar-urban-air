/** Wires the page: form, language switch, local plan first, then the AI summary. */

import { describePlan, stringsFor } from './copy';
import { stringAt } from './json';
import { buildPlan } from './plan';
import { renderPlan } from './render';
import type { Lang, PlanInput, UiKey } from './types';
import { validateInput } from './validate';

interface Elements {
  form: HTMLFormElement;
  city: HTMLInputElement;
  aqi: HTMLInputElement;
  commute: HTMLSelectElement;
  vulnerable: HTMLInputElement;
  purifier: HTMLInputElement;
  language: HTMLSelectElement;
  errorBox: HTMLElement;
  resultBox: HTMLElement;
}

/** Finds an element and checks its type, so a broken page fails loudly at start-up. */
function byId<T extends HTMLElement>(doc: Document, id: string, type: new () => T): T {
  const found = doc.getElementById(id);
  if (!(found instanceof type)) throw new Error(`Missing or wrong element #${id}`);
  return found;
}

/** Looks up every element the page needs, once. */
function findElements(doc: Document): Elements {
  return {
    form: byId(doc, 'plan-form', HTMLFormElement),
    city: byId(doc, 'city', HTMLInputElement),
    aqi: byId(doc, 'aqi', HTMLInputElement),
    commute: byId(doc, 'commute', HTMLSelectElement),
    vulnerable: byId(doc, 'vulnerable', HTMLInputElement),
    purifier: byId(doc, 'purifier', HTMLInputElement),
    language: byId(doc, 'lang', HTMLSelectElement),
    errorBox: byId(doc, 'form-error', HTMLElement),
    resultBox: byId(doc, 'result', HTMLElement),
  };
}

/** The language chosen in the selector; anything unexpected means English. */
function currentLang(els: Elements): Lang {
  return els.language.value === 'hi' ? 'hi' : 'en';
}

/** True when `key` names a UI string, so unknown `data-i18n` values are skipped. */
function isUiKey(key: string | null, ui: Record<UiKey, string>): key is UiKey {
  return key !== null && Object.hasOwn(ui, key);
}

/** Sets the page language and rewrites every element marked `data-i18n`. */
function applyLanguage(doc: Document, lang: Lang): void {
  doc.documentElement.lang = lang;
  const { ui } = stringsFor(lang);
  for (const node of doc.querySelectorAll('[data-i18n]')) {
    const key = node.getAttribute('data-i18n');
    if (isUiKey(key, ui)) node.textContent = ui[key];
  }
}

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

/** Attaches the page behaviour. Pass a fetch stub in tests. */
export function initApp(doc: Document, fetchImpl: typeof fetch = fetch): void {
  const els = findElements(doc);
  let shown: PlanInput | null = null;

  async function show(input: PlanInput): Promise<void> {
    shown = input;
    renderPlan(els.resultBox, describePlan(buildPlan(input), input), null);
    const summary = await fetchSummary(input, fetchImpl);
    // A newer plan (or language) may have replaced this one while we waited.
    if (summary && shown === input) {
      renderPlan(els.resultBox, describePlan(buildPlan(input), input), summary);
    }
  }

  els.form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const result = validateInput({
      city: els.city.value,
      aqi: Number(els.aqi.value),
      commute: els.commute.value,
      hasVulnerable: els.vulnerable.checked,
      hasPurifier: els.purifier.checked,
      lang: currentLang(els),
    });
    els.errorBox.textContent = result.ok
      ? ''
      : stringsFor(currentLang(els)).errors[result.error];
    if (!result.ok) return;
    const pending = show(result.value); // draws the plan before its first await
    els.resultBox.focus();
    await pending;
  });

  els.language.addEventListener('change', async () => {
    const lang = currentLang(els);
    applyLanguage(doc, lang);
    els.errorBox.textContent = '';
    if (shown) await show({ ...shown, lang });
  });
}
