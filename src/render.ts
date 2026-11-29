/** Renders a plan into the page. Uses textContent only, never innerHTML. */

import type { PlanText } from './types';

/** Text goes in via textContent so user or AI text can never inject markup. */
function element(tag: string, text: string): HTMLElement {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

/**
 * Redraws the whole result, so a language switch or new plan never leaves stale text.
 *
 * @param root - Element to fill.
 * @param text - Headline and steps to show.
 * @param summary - Optional AI summary shown under the headline.
 */
export function renderPlan(
  root: HTMLElement,
  text: PlanText,
  summary: string | null,
): void {
  const list = document.createElement('ul');
  for (const item of text.items) {
    const row = document.createElement('li');
    row.append(element('strong', item.title), element('p', item.impact));
    list.append(row);
  }

  root.replaceChildren(element('h2', text.headline));
  if (summary) root.append(element('p', summary));
  root.append(list);
}
