// The console catalog: one local JSON file, imported as a module so the
// page makes no network request for it. Each console is joined with its
// family's side, brand and accent once, in chronological order.

import catalogData from './catalog.json' with { type: 'json' };

let cached = null;

export async function loadCatalog() {
  if (cached) return cached;
  const families = new Map((catalogData.families || []).map((family) => [family.id, family]));
  const consoles = (catalogData.consoles || [])
    .map((entry) => {
      const family = families.get(entry.family) || {};
      return {
        ...entry,
        badge: entry.badge || '',
        brand: family.brand || 'other',
        accent: family.accent || '#8fdcff',
        side: family.side || 'right',
        familyLabel: family.label || 'Other',
      };
    })
    .sort((a, b) => a.year - b.year);
  cached = { families: catalogData.families || [], consoles };
  return cached;
}

// The families of one side, each with its consoles in chronological order.
export function familiesForSide(catalog, side) {
  return catalog.families
    .filter((family) => family.side === side)
    .map((family) => ({
      family,
      consoles: catalog.consoles.filter((entry) => entry.family === family.id),
    }))
    .filter((group) => group.consoles.length > 0);
}
