// Cautious player identity: a wrong merge is worse than a split, so only exact normalized
// matches (plus owner-curated aliases) are treated as the same player.
import { createHash } from 'node:crypto';

/** Code-point string comparison: unlike localeCompare it gives the same order on every machine. */
export const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/**
 * @param {string} handle
 * @param {string[]} prefixes known team prefixes (data/team-prefixes.json)
 * @param {Record<string,string>} aliases variant key -> canonical key (data/aliases.json)
 * @returns {string}
 */
export function playerKey(handle, prefixes, aliases) {
  const tokens = handle.trim().split(/\s+/).filter(Boolean);
  const first = tokens[0] ?? '';
  const isUpper = first === first.toUpperCase() && /^[A-Z0-9]+$/.test(first);
  if (tokens.length > 1 && isUpper && prefixes.includes(first)) tokens.shift();
  const key = tokens.join(' ').toLowerCase();
  return aliases[key] ?? key;
}

/** @param {string} key @returns {string} */
export function slugify(key) {
  const slug = key
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || `p-${createHash('sha256').update(key).digest('hex').slice(0, 8)}`;
}

/** @param {string[]} keys @returns {Map<string,string>} key -> unique slug */
export function assignSlugs(keys) {
  const out = new Map();
  const used = new Set();
  for (const key of [...new Set(keys)].sort()) {
    const base = slugify(key);
    let slug = base;
    for (let i = 2; used.has(slug); i++) slug = `${base}-${i}`;
    used.add(slug);
    out.set(key, slug);
  }
  return out;
}

/**
 * Pairs worth a human look: same letters/digits once punctuation and spaces are removed, or the same
 * name once a short first token (2–5 chars, a possible unknown team prefix) is dropped.
 * @param {string[]} keys @returns {[string,string][]}
 */
export function suspectDuplicates(keys) {
  const uniq = [...new Set(keys)].sort();
  const set = new Set(uniq);
  const pairs = new Map();
  const add = (a, b) => {
    if (a === b) return;
    const p = a < b ? [a, b] : [b, a];
    pairs.set(p.join('\u0000'), p);
  };
  const squashed = new Map();
  for (const k of uniq) {
    const s = k.replace(/[^\p{L}\p{N}]/gu, '');
    if (!s) continue;
    if (squashed.has(s)) add(squashed.get(s), k);
    else squashed.set(s, k);
  }
  for (const k of uniq) {
    const m = k.match(/^(\S{2,5}) (.+)$/);
    if (m && set.has(m[2])) add(k, m[2]);
  }
  return [...pairs.values()].sort((x, y) => cmp(x[0] + '\u0000' + x[1], y[0] + '\u0000' + y[1]));
}
