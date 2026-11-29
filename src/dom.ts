/** The page's elements and its translation, kept apart from the behaviour in `app.ts`. */

import { stringsFor } from './copy';
import type { Lang, UiKey } from './types';

export interface Elements {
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
export function findElements(doc: Document): Elements {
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
export function currentLang(els: Elements): Lang {
  return els.language.value === 'hi' ? 'hi' : 'en';
}

/** True when `key` names a UI string, so unknown `data-i18n` values are skipped. */
function isUiKey(key: string | null, ui: Record<UiKey, string>): key is UiKey {
  return key !== null && Object.hasOwn(ui, key);
}

/** Sets the page language and rewrites every element marked `data-i18n`. */
export function applyLanguage(doc: Document, lang: Lang): void {
  doc.documentElement.lang = lang;
  const { ui } = stringsFor(lang);
  for (const node of doc.querySelectorAll('[data-i18n]')) {
    const key = node.getAttribute('data-i18n');
    if (isUiKey(key, ui)) node.textContent = ui[key];
  }
}
