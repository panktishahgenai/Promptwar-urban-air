// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { applyLanguage, clearErrors, findElements, listen, showError } from '../src/dom';

const PAGE = `
  <select id="lang"><option value="en">English</option><option value="hi">Hindi</option></select>
  <form id="plan-form">
    <input id="city" /><input id="aqi" />
    <select id="commute"><option value="car">Car</option></select>
    <input id="vulnerable" type="checkbox" /><input id="purifier" type="checkbox" />
    <p id="form-error"></p>
  </form>
  <section id="result"></section>`;

const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

describe('error display', () => {
  beforeEach(() => {
    document.body.innerHTML = PAGE;
  });

  it('shows the message, marks the field invalid and moves focus to it', () => {
    const els = findElements(document);
    showError(els, 'en', 'aqi');
    expect(els.errorBox.textContent).toContain('AQI');
    expect(els.aqi.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(els.aqi);
  });

  it('shows messages in Hindi', () => {
    const els = findElements(document);
    showError(els, 'hi', 'city');
    expect(els.errorBox.textContent).toContain('शहर');
  });

  it('shows a message without marking any field when none is to blame', () => {
    const els = findElements(document);
    showError(els, 'en', 'shape');
    expect(els.errorBox.textContent).not.toBe('');
    expect(document.querySelector('[aria-invalid]')).toBeNull();
  });

  it('moves the invalid marking when the next error is a different field', () => {
    const els = findElements(document);
    showError(els, 'en', 'city');
    showError(els, 'en', 'commute');
    expect(els.city.hasAttribute('aria-invalid')).toBe(false);
    expect(els.commute.getAttribute('aria-invalid')).toBe('true');
  });

  it('clears the message and every marking', () => {
    const els = findElements(document);
    showError(els, 'en', 'city');
    clearErrors(els);
    expect(els.errorBox.textContent).toBe('');
    expect(document.querySelector('[aria-invalid]')).toBeNull();
  });
});

describe('applyLanguage', () => {
  it('updates the page language and title', () => {
    document.body.innerHTML = PAGE;
    applyLanguage(document, 'hi');
    expect(document.documentElement.lang).toBe('hi');
    expect(document.title).toBe('स्वच्छ हवा, स्वस्थ घर');
    applyLanguage(document, 'en');
    expect(document.title).toBe('Clean Air Home');
  });
});

describe('listen', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('runs an async handler for the event', async () => {
    const button = document.createElement('button');
    const handler = vi.fn().mockResolvedValue(undefined);
    listen(button, 'click', handler);
    button.click();
    await flush();
    expect(handler).toHaveBeenCalledTimes(1);
  });

  it('reports a rejected handler instead of leaving an unhandled rejection', async () => {
    const report = vi.fn();
    vi.stubGlobal('reportError', report);
    const failure = new Error('boom');
    const button = document.createElement('button');
    listen(button, 'click', () => Promise.reject(failure));
    button.click();
    await flush();
    expect(report).toHaveBeenCalledWith(failure);
  });
});
