import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSection, parseArticleTables } from '../lib/parse.mjs';

const block = ['Legend:', 'Diana, Scorn of the Moon', 'Main Deck:', '3 Moonfall', 'Sideboard:', '2 Ward'].join('\n');

test('parseSection returns only the requested section, with counts', () => {
  assert.deepEqual(parseSection(block, 'Main Deck'), [{ n: 3, name: 'Moonfall' }]);
  assert.deepEqual(parseSection(block, 'Legend'), [{ n: 1, name: 'Diana, Scorn of the Moon' }]);
});

const deckBody = [
  'Legend:\nDiana, Scorn of the Moon\n\nChampion:\nDiana, Bladed\n\nMain Deck:\n3 Moonfall\n2 Lunar Ward',
  'Battlefields:\n1 Star Spring\n\nRune Pool:\n7 Fury Rune\n\nSideboard:\n2 Ward',
];
const legendTable = [
  ['Legend', '# Day 1', '# Day 2', '% Day 1', '% Day 2'],
  ['Irelia', '130', '42', '8.7%', '15.8%'],
];

test('parseArticleTables reads the legend table and deck tables', () => {
  const out = parseArticleTables([
    legendTable,
    [[''], ['Alanzq\nLegend Rank: 1\nOverall Ranking: #1'], deckBody],
    [['CTCG Collin K\nLegend Rank: 3'], deckBody],
  ]);
  assert.deepEqual(out.legendMeta, [{ legend: 'Irelia', day1: 130, day2: 42, pctDay1: '8.7%', pctDay2: '15.8%' }]);
  assert.equal(out.decks.length, 2);
  assert.equal(out.decks[0].player, 'Alanzq');
  assert.equal(out.decks[0].overallRank, 1);
  assert.equal(out.decks[0].legend, 'Diana, Scorn of the Moon');
  assert.equal(out.decks[0].champion, 'Diana, Bladed');
  assert.deepEqual(out.decks[0].main, [{ n: 3, name: 'Moonfall' }, { n: 2, name: 'Lunar Ward' }]);
  assert.deepEqual(out.decks[0].runePool, [{ n: 7, name: 'Fury Rune' }]);
  assert.equal(out.decks[1].player, 'CTCG Collin K');
  assert.equal(out.decks[1].overallRank, null);
});

test('a repeated player|legend|champion deck appears once', () => {
  const t = [[['Alanzq\nOverall Ranking: #1'], deckBody]];
  const out = parseArticleTables([legendTable, ...t, ...t]);
  assert.equal(out.decks.length, 1);
});

test('a table with neither Legend nor Champion is dropped', () => {
  const out = parseArticleTables([legendTable, [['Some note'], ['Just text\nMore text']]]);
  assert.deepEqual(out.decks, []);
});

test('empty input gives empty output', () => {
  assert.deepEqual(parseArticleTables([]), { legendMeta: [], decks: [] });
});

const kennen = { legend: 'Kennen', day1: 200, day2: 40, pctDay1: '10.1%', pctDay2: '15.0%' };

test('interleaved legend table (Stuttgart) maps counts and percentages correctly', () => {
  const out = parseArticleTables([[
    ['', 'Day 1', 'Day 2'],
    ['Legend', '# Played', '% of Field', '# Played', '% of Field'],
    ['Kennen', '200', '10.1%', '40', '15.0%'],
  ]]);
  assert.deepEqual(out.legendMeta, [kennen]);
});

test('grouped legend table (Bologna/Houston) maps counts and percentages correctly', () => {
  const out = parseArticleTables([[
    ['', '# Played', '% of Field'],
    ['Legend', 'Day 1', 'Day 2', 'Day 1', 'Day 2'],
    ['Kennen', '200', '40', '10.1%', '15.0%'],
  ]]);
  assert.deepEqual(out.legendMeta, [kennen]);
});

test('Houston layout: inline champion, colon-less headers, no legend', () => {
  const out = parseArticleTables([legendTable, [
    ['', ''],
    ['Frodan\n\nLegend Rank: 1 / 31 players\n\nOverall Ranking: #234'],
    ['Champion: Leona, Determined\n\nMain Deck\n\n3 Call to Glory\n\n1 Facebreaker',
      'Battlefields\n\nGrove of the God-Willow\n\nSideboard\n\n2 Hidden Blade'],
  ]]);
  assert.equal(out.decks.length, 1);
  const d = out.decks[0];
  assert.equal(d.player, 'Frodan');
  assert.equal(d.overallRank, 234);
  assert.equal(d.legend, '');
  assert.equal(d.champion, 'Leona, Determined');
  assert.deepEqual(d.main, [{ n: 3, name: 'Call to Glory' }, { n: 1, name: 'Facebreaker' }]);
  assert.deepEqual(d.battlefields, [{ n: 1, name: 'Grove of the God-Willow' }]);
  assert.deepEqual(d.runePool, []);
  assert.deepEqual(d.sideboard, [{ n: 2, name: 'Hidden Blade' }]);
});

test('Hartford head: rank and overall on one line', () => {
  const out = parseArticleTables([legendTable, [
    [''], ['ghost of fyrat\n\nLegend Rank: #1/19 Overall Ranking: #406'], deckBody,
  ]]);
  assert.equal(out.decks[0].player, 'ghost of fyrat');
  assert.equal(out.decks[0].overallRank, 406);
});
