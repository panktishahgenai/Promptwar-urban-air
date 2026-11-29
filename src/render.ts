/** Renders a plan into the page. Uses textContent only, never innerHTML. */

import type { Plan } from './types';

function element(tag: string, text: string): HTMLElement {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

/** Replaces the contents of root with the plan; the AI summary is optional. */
export function renderPlan(root: HTMLElement, plan: Plan, summary: string | null): void {
  const list = document.createElement('ul');
  for (const action of plan.actions) {
    const item = document.createElement('li');
    item.append(element('strong', action.title), element('p', action.impact));
    list.append(item);
  }

  root.replaceChildren(element('h2', plan.headline));
  if (summary) root.append(element('p', summary));
  root.append(list);
}
