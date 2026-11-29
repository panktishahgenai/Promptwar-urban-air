// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initApp } from '../src/app';

const FORM = `
  <a href="#main" data-i18n="skip">Skip</a>
  <h1 data-i18n="title">Title</h1>
  <select id="lang"><option value="en">English</option><option value="hi">Hindi</option></select>
  <form id="plan-form">
    <input id="city" /><input id="aqi" />
    <select id="commute"><option value="car" data-i18n="car">Car</option></select>
    <input id="vulnerable" type="checkbox" /><input id="purifier" type="checkbox" />
    <p id="form-error"></p><button type="submit" data-i18n="submit">Go</button>
  </form>
  <section id="result" tabindex="-1"></section>`;

function field(id: string): HTMLInputElement {
  const found = document.getElementById(id);
  if (!(found instanceof HTMLInputElement)) throw new Error(id);
  return found;
}

function text(id: string): string {
  return document.getElementById(id)?.textContent ?? '';
}

function submit(city: string, aqi: string): void {
  field('city').value = city;
  field('aqi').value = aqi;
  document
    .getElementById('plan-form')
    ?.dispatchEvent(new Event('submit', { cancelable: true }));
}

function chooseLanguage(lang: string): void {
  const select = document.getElementById('lang');
  if (!(select instanceof HTMLSelectElement)) throw new Error('lang');
  select.value = lang;
  select.dispatchEvent(new Event('change'));
}

const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));
const summaryReply = (summary: string): Response => Response.json({ summary });

describe('initApp', () => {
  beforeEach(() => {
    document.body.innerHTML = FORM;
    document.documentElement.lang = 'en';
  });

  it('shows the local plan, then adds the AI summary', async () => {
    initApp(document, vi.fn().mockResolvedValue(summaryReply('Stay inside.')));
    submit('Delhi', '320');
    expect(text('result')).toContain('Delhi air is very poor');
    await flush();
    expect(text('result')).toContain('Stay inside.');
  });

  it('keeps the local plan when the summary request fails', async () => {
    initApp(document, vi.fn().mockRejectedValue(new Error('offline')));
    submit('Delhi', '320');
    await flush();
    expect(document.querySelectorAll('#result li').length).toBeGreaterThan(0);
  });

  it('shows a validation error and makes no request for bad input', () => {
    const fetchStub = vi.fn();
    initApp(document, fetchStub);
    submit('Delhi', '9999');
    expect(text('form-error')).toContain('AQI');
    expect(text('result')).toBe('');
    expect(fetchStub).not.toHaveBeenCalled();
  });

  it('switches the page to Hindi, including labels, the html lang and the shown plan', async () => {
    const fetchStub = vi.fn().mockResolvedValue(summaryReply('ठीक है'));
    initApp(document, fetchStub);
    submit('Delhi', '320');
    await flush();

    chooseLanguage('hi');
    expect(document.documentElement.lang).toBe('hi');
    expect(document.querySelector('button')?.textContent).toContain('योजना');
    expect(text('result')).toContain('की हवा बहुत खराब है');
    const lastBody = JSON.parse(String(fetchStub.mock.calls.at(-1)?.[1]?.body));
    expect(lastBody.lang).toBe('hi');
  });

  it('shows validation errors in the chosen language', () => {
    initApp(document, vi.fn());
    chooseLanguage('hi');
    submit('Delhi', '9999');
    expect(text('form-error')).toContain('AQI');
    expect(text('form-error')).toContain('संख्या');
  });
});

describe('initApp with a blank AQI', () => {
  beforeEach(() => {
    document.body.innerHTML = FORM;
  });

  it.each(['', '   '])('treats %j as missing, not as AQI 0', (blank) => {
    const fetchStub = vi.fn();
    initApp(document, fetchStub);
    submit('Delhi', blank);
    expect(text('form-error')).toContain('AQI');
    expect(text('result')).toBe('');
    expect(text('result')).not.toContain('fine today');
    expect(fetchStub).not.toHaveBeenCalled();
  });
});
