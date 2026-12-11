import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { inferKind, cityFromTitle, upsertFromArticle } from '../lib/registry.mjs';

const seed = JSON.parse(readFileSync(new URL('../../data/events.registry.json', import.meta.url), 'utf8'));

test('cityFromTitle strips the possessive "Top Decks" suffix', () => {
  assert.equal(cityFromTitle('Vancouver’s Top Decks'), 'Vancouver');
  assert.equal(cityFromTitle("Los Angeles' Top Decks"), 'Los Angeles');
});

test('cityFromTitle turns an all-caps heading into title case', () => {
  assert.equal(cityFromTitle('HARTFORD’S TOP DECKS'), 'Hartford');
});

test('inferKind finds "Regional Championship" in the title or lead', () => {
  assert.equal(inferKind('Vegas’ Top Decks', 'Here are the top decks from the North American Regional Championship'), 'RC');
  assert.equal(inferKind('Lille’s Top Decks', ''), 'RQ');
});

test('a known article never changes the registry (owner edits win)', () => {
  const { registry, added } = upsertFromArticle(seed, { articleSlug: 'vancouvers-top-decks', title: 'Totally Different', lead: '', published: '2020-01-01' });
  assert.equal(added, null);
  assert.deepEqual(registry, seed);
});

test('a new RQ article adds a derived entry', () => {
  const { registry, added } = upsertFromArticle(seed, { articleSlug: 'lilles-top-decks', title: 'Lille’s Top Decks', lead: '', published: '2026-05-02' });
  assert.deepEqual(added, { articleSlug: 'lilles-top-decks', slug: 'lille-rq', name: 'Lille Regional Qualifier', kind: 'RQ', city: 'Lille', location: 'Lille', date: '2026-05-02' });
  assert.equal(registry.entries.length, seed.entries.length + 1);
  assert.deepEqual(registry.entries.map((e) => e.articleSlug), [...registry.entries.map((e) => e.articleSlug)].sort());
  assert.equal(seed.entries.length, 6, 'input not mutated');
});

test('a new RC article is named "<City> Regional Championship"', () => {
  const { added } = upsertFromArticle(seed, { articleSlug: 'tokyos-top-decks', title: 'Tokyo’s Top Decks', lead: 'The Asia Regional Championship wrapped up', published: null });
  assert.equal(added.name, 'Tokyo Regional Championship');
  assert.equal(added.slug, 'tokyo-rc');
  assert.equal(added.kind, 'RC');
});

test('a derived slug that already exists gets -2', () => {
  const { added } = upsertFromArticle(seed, { articleSlug: 'vancouvers-top-decks-2027', title: 'Vancouver’s Top Decks', lead: '', published: null });
  assert.equal(added.slug, 'vancouver-rq-2');
});

test('a title without the "City’s Top Decks" pattern still gets an entry to fix by hand', () => {
  const { added } = upsertFromArticle(seed, { articleSlug: 'worlds-best-decks', title: 'THE BEST DECKS OF WORLDS', lead: '', published: null });
  assert.deepEqual(added, { articleSlug: 'worlds-best-decks', slug: 'worlds-best-decks', name: 'The Best Decks Of Worlds', kind: 'RQ', city: '', location: '', date: null });
});
