// The wall's left list: every console as one row of a scrollable list, under
// its family's heading, in the catalog's own order. Each row carries the
// family's glyph, the console's wordmark and its name with its year. When a
// maker's line is shown only that company's consoles are kept.

import { glyphFor, logoHtml, escapeHtml } from '../console-catalog/logos.js';

function familyConsoles(catalog, family, allowed) {
  return catalog.consoles.filter((entry) => entry.family === family.id && (!allowed || allowed.has(entry.id)));
}

export function consoleOrder(catalog, allowed = null) {
  const order = [];
  catalog.families.forEach((family) => {
    familyConsoles(catalog, family, allowed).forEach((entry) => order.push(entry.id));
  });
  return order;
}

export function listMarkup(catalog, allowed = null) {
  return catalog.families
    .map((family) => {
      const consoles = familyConsoles(catalog, family, allowed);
      if (!consoles.length) return '';
      return `
      <section class="family" data-family="${escapeHtml(family.id)}" aria-label="${escapeHtml(family.label)}">
        <h2 class="family-title">
          <span class="family-glyph" style="color:${escapeHtml(family.accent)}">${glyphFor(family.brand)}</span>
          <span>${escapeHtml(family.label)}</span>
        </h2>
        <div class="family-list">
          ${consoles
            .map(
              (entry) =>
                `<button class="console-chip console-row" type="button" data-console="${escapeHtml(entry.id)}" style="--chip-accent:${escapeHtml(entry.accent)}" title="${escapeHtml(entry.name)} (${entry.year})" aria-label="${escapeHtml(entry.name)}, ${entry.year}">
                  <span class="row-mark" aria-hidden="true">${glyphFor(entry.brand)}</span>
                  <span class="row-text">
                    ${logoHtml(entry, { compact: true })}
                    <span class="row-facts">${escapeHtml(entry.name)} \u00b7 ${entry.year}</span>
                  </span>
                </button>`
            )
            .join('')}
        </div>
      </section>`;
    })
    .join('');
}
