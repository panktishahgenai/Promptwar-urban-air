// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import axe from 'axe-core';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { initApp } from '../src/app';

const PAGE = readFileSync(resolve(process.cwd(), 'index.html'), 'utf8');

/** jsdom cannot compute real colours, so contrast is covered in ACCESSIBILITY.md instead. */
const AXE_OPTIONS = { rules: { 'color-contrast': { enabled: false } } };

async function violations(): Promise<string[]> {
  const results = await axe.run(document, AXE_OPTIONS);
  return results.violations.map(
    (v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`,
  );
}

function use(id: string, apply: (element: HTMLElement) => void): void {
  const element = document.getElementById(id);
  if (!element) throw new Error(id);
  apply(element);
}

describe('accessibility (axe-core on the real index.html)', () => {
  beforeEach(() => {
    document.open();
    document.write(PAGE);
    document.close();
    initApp(document, vi.fn().mockResolvedValue(Response.json({ summary: null })));
  });

  it('has no violations on the empty form', async () => {
    expect(await violations()).toEqual([]);
  });

  it('has no violations after a plan is shown', async () => {
    use('city', (el) => Object.assign(el, { value: 'Delhi' }));
    use('aqi', (el) => Object.assign(el, { value: '320' }));
    use('plan-form', (el) => el.dispatchEvent(new Event('submit', { cancelable: true })));
    expect(document.querySelectorAll('#result li').length).toBeGreaterThan(0);
    expect(await violations()).toEqual([]);
  });

  it('has no violations in Hindi and updates the page language', async () => {
    use('lang', (el) => {
      Object.assign(el, { value: 'hi' });
      el.dispatchEvent(new Event('change'));
    });
    expect(document.documentElement.lang).toBe('hi');
    expect(await violations()).toEqual([]);
  });

  it('would catch a real problem (harness sanity check)', async () => {
    document.body.innerHTML = '<input id="x"><img src="a.png">';
    const found = await violations();
    expect(found.some((line) => line.startsWith('label'))).toBe(true);
    expect(found.some((line) => line.startsWith('image-alt'))).toBe(true);
  });

  it('keeps the results region announced politely and focusable', () => {
    const result = document.getElementById('result');
    expect(result?.getAttribute('aria-live')).toBe('polite');
    expect(result?.getAttribute('tabindex')).toBe('-1');
  });
});
