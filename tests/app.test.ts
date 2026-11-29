// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initApp } from '../src/app';

const FORM = `
  <form id="plan-form">
    <input id="city" /><input id="aqi" />
    <select id="commute"><option value="car">Car</option></select>
    <input id="vulnerable" type="checkbox" /><input id="purifier" type="checkbox" />
    <p id="form-error"></p><button type="submit">Go</button>
  </form>
  <section id="result" tabindex="-1"></section>`;

function submit(city: string, aqi: string): void {
  (document.getElementById('city') as HTMLInputElement).value = city;
  (document.getElementById('aqi') as HTMLInputElement).value = aqi;
  document
    .getElementById('plan-form')
    ?.dispatchEvent(new Event('submit', { cancelable: true }));
}

const flush = (): Promise<void> => new Promise((resolve) => setTimeout(resolve, 0));

describe('initApp', () => {
  beforeEach(() => {
    document.body.innerHTML = FORM;
  });

  it('shows the local plan, then adds the AI summary', async () => {
    const fetchStub = vi
      .fn()
      .mockResolvedValue(Response.json({ summary: 'Stay inside.' }));
    initApp(document, fetchStub);
    submit('Delhi', '320');
    expect(document.getElementById('result')?.textContent).toContain(
      'Delhi air is very poor',
    );
    await flush();
    expect(document.getElementById('result')?.textContent).toContain('Stay inside.');
  });

  it('keeps the local plan when the summary request fails', async () => {
    initApp(document, vi.fn().mockRejectedValue(new Error('offline')));
    submit('Delhi', '320');
    await flush();
    expect(
      document.getElementById('result')?.querySelectorAll('li').length,
    ).toBeGreaterThan(0);
  });

  it('shows a validation error and no plan for bad input', () => {
    const fetchStub = vi.fn();
    initApp(document, fetchStub);
    submit('Delhi', '9999');
    expect(document.getElementById('form-error')?.textContent).toContain('AQI');
    expect(document.getElementById('result')?.textContent).toBe('');
    expect(fetchStub).not.toHaveBeenCalled();
  });
});
