// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { renderPlan } from '../src/render';

const plan = {
  band: 'Poor',
  headline: 'Delhi air is poor',
  actions: [{ title: 'Wear N95', impact: '<img src=x onerror=alert(1)>' }],
};

describe('renderPlan', () => {
  it('renders headline, summary and actions', () => {
    const root = document.createElement('section');
    renderPlan(root, plan, 'Stay safe.');
    expect(root.querySelector('h2')?.textContent).toBe('Delhi air is poor');
    expect(root.textContent).toContain('Stay safe.');
    expect(root.querySelectorAll('li')).toHaveLength(1);
  });

  it('treats plan text as text, never as HTML', () => {
    const root = document.createElement('section');
    renderPlan(root, plan, null);
    expect(root.querySelector('img')).toBeNull();
  });
});
