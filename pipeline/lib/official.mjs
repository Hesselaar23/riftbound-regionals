// Helpers for official playriftbound.com pages: results-article discovery, event rosters, change hashing.
import { createHash } from 'node:crypto';
import { cmp } from './identity.mjs';

export const INDEX_URL = 'https://playriftbound.com/en-us/news/';
const ORIGIN = 'https://playriftbound.com';
const RESULTS_SLUG = /(top-decks|best-decks|best-ofs)/;

/** @param {string} html @returns {string} */
function nextData(html) {
  const m = html.match(/<script id="__NEXT_DATA__" type="application\/json">([\s\S]*?)<\/script>/);
  return m ? m[1] : '';
}

/** @param {string} newsHtml @returns {{ slug: string, url: string }[]} */
export function listResultsArticles(newsHtml) {
  const bySlug = new Map();
  for (const m of nextData(newsHtml).matchAll(/"(\/en-us\/news\/(?:[a-z0-9-]+\/)?([a-z0-9-]+))\/?"/g)) {
    const [, path, slug] = m;
    if (RESULTS_SLUG.test(slug) && !bySlug.has(slug)) bySlug.set(slug, { slug, url: `${ORIGIN}${path}/` });
  }
  return [...bySlug.values()].sort((a, b) => cmp(a.slug, b.slug));
}

/** @param {string} newsHtml @returns {boolean} */
export function indexTruncated(newsHtml) {
  const t = nextData(newsHtml);
  const total = t.match(/"totalItems":(\d+)/);
  const limit = t.match(/"limit":(\d+)/);
  return Boolean(total && limit && Number(total[1]) > Number(limit[1]));
}

/** @param {string} eventHtml @returns {string[]} */
export function parseRoster(eventHtml) {
  const unesc = eventHtml.replace(/\\"/g, '"');
  const names = new Set();
  for (const m of unesc.matchAll(/CompetePlayer","displayName":"([^"]+)"/g)) names.add(m[1]);
  return [...names].sort((a, b) => cmp(a.toLowerCase(), b.toLowerCase()) || cmp(a, b));
}

/** @param {{ legendMeta: unknown[], decks: unknown[] }} parsed @returns {string} */
export function contentHash(parsed) {
  return createHash('sha256').update(JSON.stringify(parsed)).digest('hex');
}
