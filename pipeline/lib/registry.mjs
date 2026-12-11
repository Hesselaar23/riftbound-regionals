// Event registry (data/events.registry.json): one entry per results article. Entries the owner
// has written or edited are never overwritten; unknown articles get a derived entry.
import { slugify } from './identity.mjs';

/** @typedef {{ articleSlug: string, slug: string, name: string, kind: 'RC'|'RQ', city: string,
 *   location: string, date: string|null, rosterEventId?: string }} RegistryEntry */
/** @typedef {{ entries: RegistryEntry[] }} Registry */

const TOP_DECKS = /[’']s?\s+Top Decks\s*$/i;

/** @param {string} s */
const titleCase = (s) => s.toLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_, sep, c) => sep + c.toUpperCase());

/** @param {string} title @param {string} lead @returns {'RC'|'RQ'} */
export function inferKind(title, lead) {
  return /Regional Championship/i.test(`${title}\n${lead}`) ? 'RC' : 'RQ';
}

/** @param {string} title @returns {string} the city, or "" when the title doesn't follow the pattern */
export function cityFromTitle(title) {
  if (!TOP_DECKS.test(title)) return '';
  const city = title.replace(TOP_DECKS, '').trim();
  return city === city.toUpperCase() ? titleCase(city) : city;
}

/**
 * @param {Registry} reg
 * @param {{ articleSlug: string, title: string, lead: string, published: string|null }} a
 * @returns {{ registry: Registry, added: RegistryEntry|null }}
 */
export function upsertFromArticle(reg, a) {
  if (reg.entries.some((e) => e.articleSlug === a.articleSlug)) return { registry: reg, added: null };
  const kind = inferKind(a.title, a.lead);
  const city = cityFromTitle(a.title);
  const base = city ? `${slugify(city)}-${kind.toLowerCase()}` : slugify(a.articleSlug);
  const taken = new Set(reg.entries.map((e) => e.slug));
  let slug = base;
  for (let i = 2; taken.has(slug); i++) slug = `${base}-${i}`;
  const added = {
    articleSlug: a.articleSlug,
    slug,
    name: city ? `${city} Regional ${kind === 'RC' ? 'Championship' : 'Qualifier'}` : titleCase(a.title.trim()),
    kind,
    city,
    location: city,
    date: a.published,
  };
  const entries = [...reg.entries, added].sort((x, y) => x.articleSlug.localeCompare(y.articleSlug));
  return { registry: { ...reg, entries }, added };
}
