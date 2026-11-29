/** The page's elements and its translation, kept apart from the behaviour in `app.ts`. */

import { stringsFor } from './copy';
import type { ErrorId, Lang, UiKey } from './types';

/** The page elements the app reads from and writes to. */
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

/**
 * Looks up every element the page needs, once.
 *
 * @param doc - The page.
 * @returns The elements. Throws if one is missing or the wrong kind, so a broken page fails at start-up.
 */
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

/**
 * Reads the language chosen in the selector.
 *
 * @param els - The page elements.
 * @returns `hi` or `en`; anything unexpected means English.
 */
export function currentLang(els: Elements): Lang {
  return els.language.value === 'hi' ? 'hi' : 'en';
}

/** True when `key` names a UI string, so unknown `data-i18n` values are skipped. */
function isUiKey(key: string | null, ui: Record<UiKey, string>): key is UiKey {
  return key !== null && Object.hasOwn(ui, key);
}

/**
 * Sets the page language, title, and every element marked `data-i18n`.
 *
 * @param doc - The page.
 * @param lang - The language to show.
 */
export function applyLanguage(doc: Document, lang: Lang): void {
  doc.documentElement.lang = lang;
  const { ui } = stringsFor(lang);
  doc.title = ui.title;
  for (const node of doc.querySelectorAll('[data-i18n]')) {
    const key = node.getAttribute('data-i18n');
    if (isUiKey(key, ui)) node.textContent = ui[key];
  }
}

/** The field a validation error belongs to; `shape` has no field. */
function fieldFor(els: Elements, error: ErrorId): HTMLElement | null {
  const fields: Partial<Record<ErrorId, HTMLElement>> = {
    city: els.city,
    aqi: els.aqi,
    commute: els.commute,
  };
  return fields[error] ?? null;
}

/**
 * Removes the error message and the invalid marking from every field.
 *
 * @param els - The page elements.
 */
export function clearErrors(els: Elements): void {
  els.errorBox.textContent = '';
  for (const field of [els.city, els.aqi, els.commute])
    field.removeAttribute('aria-invalid');
}

/**
 * Shows the message, marks the offending field invalid (fields already point at the
 * message through `aria-describedby`) and moves focus there, so keyboard and
 * screen-reader users land on the problem instead of hunting for it.
 *
 * @param els - The page elements.
 * @param lang - Language for the message.
 * @param error - Which check failed.
 */
export function showError(els: Elements, lang: Lang, error: ErrorId): void {
  clearErrors(els);
  els.errorBox.textContent = stringsFor(lang).errors[error];
  const field = fieldFor(els, error);
  if (field) {
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  }
}

/**
 * Adds an event listener whose handler may be async. A rejected handler is reported to
 * the page's error channel instead of vanishing as an unhandled promise rejection.
 *
 * @param target - Element to listen on.
 * @param type - Event name, such as `submit`.
 * @param handler - Called with the event; may return a promise.
 */
export function listen<K extends keyof HTMLElementEventMap>(
  target: HTMLElement,
  type: K,
  handler: (event: HTMLElementEventMap[K]) => Promise<void> | void,
): void {
  target.addEventListener(type, (event) => {
    Promise.resolve(handler(event)).catch((error: unknown) => {
      reportError(error);
    });
  });
}
