/** Renders a plan into the page. Uses textContent only, never innerHTML. */

import type { PlanText } from './types';

/** Creates an element whose content is plain text, never markup. */
function element(tag: string, text: string): HTMLElement {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

/** Replaces the contents of root with the plan; the AI summary is optional. */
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
