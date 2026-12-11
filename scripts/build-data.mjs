#!/usr/bin/env node
// Build clean site data (data/*.json) from captured sources in scripts/raw/.
// Sources are all official Riot Organized Play pages (playriftbound.com).
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const RAW = join(ROOT, 'scripts', 'raw');
const OUT = join(ROOT, 'data');
mkdirSync(OUT, { recursive: true });

// A browser_evaluate result file looks like:  "### Result\n\"<json-stringified-json>\"\n### Ran ..."
function readEvalJSON(file) {
  const txt = readFileSync(join(RAW, file), 'utf8');
  const start = txt.indexOf('"');
  // take from first quote to the last quote before a trailing "### " block
  const cut = txt.indexOf('\n### ', start);
  const slice = (cut === -1 ? txt.slice(start) : txt.slice(start, cut)).trim();
  const inner = JSON.parse(slice);      // -> the json string
  return JSON.parse(inner);             // -> the object
}

const placement = (rank) => {
  if (rank == null) return { label: 'Best of', tier: 'bo' };
  if (rank === 1) return { label: 'Champion', tier: 't1' };
  if (rank === 2) return { label: 'Finalist', tier: 't2' };
  if (rank <= 4) return { label: 'Top 4', tier: 't4' };
  if (rank <= 8) return { label: 'Top 8', tier: 't8' };
  if (rank <= 16) return { label: 'Top 16', tier: 't16' };
  return { label: 'Best of', tier: 'bo' };
};

const sum = (arr) => arr.reduce((a, c) => a + (c.n || 0), 0);

function finishRQ(data, overrides = {}) {
  const ev = { ...data.event, ...overrides, kind: 'rq' };
  // clean legend meta: drop stray header rows, keep positive counts
  const legendMeta = (data.legendMeta || [])
    .filter((l) => l.legend && !/^legend$/i.test(l.legend))
    .map((l) => ({ ...l, total: (l.day1 || 0) }));
  const decks = (data.decks || []).map((d, i) => {
    const p = placement(d.overallRank);
    return {
      id: `${ev.slug}-${i}`,
      player: d.player,
      legend: d.legend,
      champion: d.champion || '',
      overallRank: d.overallRank ?? null,
      placement: p.label,
      tier: p.tier,
      counts: {
        main: sum(d.main || []),
        battlefields: (d.battlefields || []).length,
        sideboard: sum(d.sideboard || []),
      },
      main: d.main || [],
      battlefields: d.battlefields || [],
      runePool: d.runePool || [],
      sideboard: d.sideboard || [],
    };
  });
  // legend popularity from the decklists we actually have (base legend name)
  const baseLegend = (s) => s.split(',')[0].trim();
  const byLegend = {};
  for (const d of decks) {
    const k = baseLegend(d.legend);
    (byLegend[k] ||= { legend: k, decks: 0, best: 9999 });
    byLegend[k].decks++;
    if (d.overallRank && d.overallRank < byLegend[k].best) byLegend[k].best = d.overallRank;
  }
  ev.stats = {
    publishedDecks: decks.length,
    uniqueLegends: Object.keys(byLegend).length,
    champion: decks.find((d) => d.overallRank === 1) || null,
  };
  return { event: ev, legendMeta, legendSpotlight: Object.values(byLegend), decks };
}

// ---- Regional Qualifiers ----
const utrecht = finishRQ(readEvalJSON('utrecht.result.txt'));
const vancouver = finishRQ(readEvalJSON('vancouver.result.txt'), {
  date: '2026-06-04', dateNote: 'Article published 6/4/2026',
});

// ---- Vegas live roster (official event page flight data) ----
function buildVegas() {
  const html = readFileSync(join(RAW, 'vegas.html'), 'utf8');
  const unesc = html.replace(/\\"/g, '"');
  const names = new Set();
  const re = /CompetePlayer","displayName":"([^"]+)"/g;
  let m;
  while ((m = re.exec(unesc))) names.add(m[1]);
  const players = [...names].sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
  const regM = html.match(/"(\d{3})"\s*,\s*"status":"REGISTERED"/) || [];
  return {
    event: {
      name: 'North American Regional Championship',
      slug: 'vegas-rc',
      kind: 'championship',
      date: '2026-12-11',
      dateRange: 'Dec 11–13, 2026',
      location: 'Las Vegas Convention Center, NV, USA',
      format: 'Constructed · 1v1 · Swiss + Swiss + Top Cut · Best of 3',
      source: 'Riftbound Organized Play — official event page',
      sourceUrl: 'https://playriftbound.com/en-US/events/117670866933751199',
      capturedAt: new Date().toISOString(),
      live: true,
      decksHidden: true,
      registered: players.length,
      capacity: 396,
    },
    players,
  };
}
const vegas = buildVegas();

// ---- write ----
const events = [vegas, utrecht, vancouver];
for (const e of events) {
  writeFileSync(join(OUT, `${e.event.slug}.json`), JSON.stringify(e, null, 2));
}
const index = events.map((e) => ({
  slug: e.event.slug,
  name: e.event.name,
  kind: e.event.kind,
  date: e.event.date,
  dateRange: e.event.dateRange || null,
  location: e.event.location,
  live: !!e.event.live,
  decksHidden: !!e.event.decksHidden,
  players: e.players ? e.players.length : null,
  publishedDecks: e.decks ? e.decks.length : null,
  champion: e.event.stats?.champion
    ? { player: e.event.stats.champion.player, legend: e.event.stats.champion.legend }
    : null,
  source: e.event.source,
  sourceUrl: e.event.sourceUrl,
}));
writeFileSync(join(OUT, 'index.json'), JSON.stringify({ generatedAt: new Date().toISOString(), events: index }, null, 2));

// Bundle everything into assets/js/data.js so the site opens with a double-click (no server / CORS).
const bundle = {
  generatedAt: new Date().toISOString(),
  index,
  events: Object.fromEntries(events.map((e) => [e.event.slug, e])),
};
writeFileSync(
  join(ROOT, 'assets', 'js', 'data.js'),
  'window.RIFTBOUND_DATA = ' + JSON.stringify(bundle) + ';\n'
);

console.log('Wrote:');
for (const e of events) {
  const d = e.decks ? `${e.decks.length} decks` : `${e.players.length} players`;
  console.log(`  data/${e.event.slug}.json  (${e.event.name} — ${d})`);
}
console.log('  data/index.json');

// Keep the shadcn/Vite app's data in sync (web/src/data/*.json)
try {
  const webData = join(ROOT, 'web', 'src', 'data');
  mkdirSync(webData, { recursive: true });
  for (const e of events) writeFileSync(join(webData, `${e.event.slug}.json`), JSON.stringify(e));
  writeFileSync(join(webData, 'index.json'), JSON.stringify({ generatedAt: new Date().toISOString(), events: index }));
  console.log('  web/src/data/*.json (synced)');
} catch (err) { /* web app optional */ }
