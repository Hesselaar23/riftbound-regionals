import { test } from 'node:test';
import assert from 'node:assert/strict';
import { playerKey, slugify, assignSlugs, suspectDuplicates } from '../lib/identity.mjs';

const P = ['100T', 'ASC', 'ASH', 'CATL', 'CTCG', 'MICE', 'POG', 'TSS'];

test('playerKey lowercases, trims and strips an uppercase known team prefix', () => {
  assert.equal(playerKey('CTCG Collin K', P, {}), 'collin k');
  assert.equal(playerKey('  Alanzq ', P, {}), 'alanzq');
  assert.equal(playerKey('POG CHUNGUS', P, {}), 'chungus');
});

test('playerKey does not strip a mixed-case word that happens to match a prefix', () => {
  assert.equal(playerKey('Ash Ketchum', P, {}), 'ash ketchum');
});

test('playerKey never strips a bare prefix down to nothing', () => {
  assert.equal(playerKey('CTCG', P, {}), 'ctcg');
});

test('playerKey collapses inner whitespace', () => {
  assert.equal(playerKey('Collin   K', P, {}), 'collin k');
});

test('playerKey applies aliases after normalizing', () => {
  assert.equal(playerKey('CollinK', P, { collink: 'collin k' }), 'collin k');
});

test('slugify makes URL-safe slugs and drops diacritics', () => {
  assert.equal(slugify('collin k'), 'collin-k');
  assert.equal(slugify('gómez'), 'gomez');
});

test('slugify falls back to a short hash for handles with no latin letters or digits', () => {
  const a = slugify('日本');
  const b = slugify('!!!');
  assert.match(a, /^p-[0-9a-f]{8}$/);
  assert.match(b, /^p-[0-9a-f]{8}$/);
  assert.notEqual(a, b);
});

test('assignSlugs keeps slugs unique', () => {
  const m = assignSlugs(['collin k', 'collin-k']);
  assert.equal(m.size, 2);
  assert.notEqual(m.get('collin k'), m.get('collin-k'));
});

test('suspectDuplicates flags punctuation/spacing variants and possible new team prefixes, nothing else', () => {
  assert.deepEqual(
    suspectDuplicates(['collin k', 'collink', 'alanzq', 'mice ramekiano', 'ramekiano']),
    [['collin k', 'collink'], ['mice ramekiano', 'ramekiano']],
  );
});
