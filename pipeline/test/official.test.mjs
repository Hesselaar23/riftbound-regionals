import { test } from 'node:test';
import assert from 'node:assert/strict';
import { listResultsArticles, indexTruncated, parseRoster, contentHash, INDEX_URL } from '../lib/official.mjs';

const nextData = (obj) =>
  `<html><body><script id="__NEXT_DATA__" type="application/json">${JSON.stringify(obj)}</script></body></html>`;

const newsHtml = nextData({
  props: { blades: [
    { action: { payload: { url: '/en-us/news/hartfords-top-decks' } } },
    { action: { payload: { url: '/en-us/news/organizedplay/the-best-decks-out-of-bologna' } } },
    { action: { payload: { url: '/en-us/news/organizedplay/best-ofs-for-the-european-championship' } } },
    { action: { payload: { url: '/en-us/news/organizedplay/vancouvers-top-decks' } } },
    { action: { payload: { url: '/en-us/news/organizedplay/vancouvers-top-decks' } } },
    { action: { payload: { url: '/en-us/news/announcements/vi--vex-champion-decks' } } },
  ], pager: { limit: 200, totalItems: 141 } },
});

test('listResultsArticles finds every results article across sections and naming styles', () => {
  assert.deepEqual(listResultsArticles(newsHtml), [
    { slug: 'best-ofs-for-the-european-championship', url: 'https://playriftbound.com/en-us/news/organizedplay/best-ofs-for-the-european-championship/' },
    { slug: 'hartfords-top-decks', url: 'https://playriftbound.com/en-us/news/hartfords-top-decks/' },
    { slug: 'the-best-decks-out-of-bologna', url: 'https://playriftbound.com/en-us/news/organizedplay/the-best-decks-out-of-bologna/' },
    { slug: 'vancouvers-top-decks', url: 'https://playriftbound.com/en-us/news/organizedplay/vancouvers-top-decks/' },
  ]);
});

test('listResultsArticles returns [] when nothing matches', () => {
  assert.deepEqual(listResultsArticles(nextData({ a: '/en-us/news/patch-notes-1' })), []);
  assert.deepEqual(listResultsArticles('<html></html>'), []);
});

test('indexTruncated compares totalItems to limit', () => {
  assert.equal(indexTruncated(newsHtml), false);
  assert.equal(indexTruncated(nextData({ limit: 200, totalItems: 250 })), true);
});

test('parseRoster reads unique display names from escaped flight data, sorted case-insensitively', () => {
  const html = 'self.__next_f.push([1,"{\\"__typename\\":\\"CompetePlayer\\",\\"displayName\\":\\"bob\\",\\"id\\":\\"1\\"}' +
    '{\\"__typename\\":\\"CompetePlayer\\",\\"displayName\\":\\"Alice\\",\\"id\\":\\"2\\"}' +
    '{\\"__typename\\":\\"CompetePlayer\\",\\"displayName\\":\\"bob\\",\\"id\\":\\"1\\"}"])';
  assert.deepEqual(parseRoster(html), ['Alice', 'bob']);
});

test('contentHash is stable and changes with content', () => {
  const a = { legendMeta: [], decks: [{ player: 'x', main: [{ n: 1, name: 'A' }] }] };
  const b = { legendMeta: [], decks: [{ player: 'x', main: [{ n: 2, name: 'A' }] }] };
  assert.equal(contentHash(a), contentHash(structuredClone(a)));
  assert.notEqual(contentHash(a), contentHash(b));
  assert.match(contentHash(a), /^[0-9a-f]{64}$/);
});

test('INDEX_URL is the all-news listing', () => {
  assert.equal(INDEX_URL, 'https://playriftbound.com/en-us/news/');
});
