// Turn the committed caches (registry, parsed articles, rosters, aliases) into the site's data:
// one small bundled SiteData plus one EventDetail per event. Pure and deterministic.
import { playerKey, assignSlugs, cmp } from './identity.mjs';
import { lookupCard, canonicalLegend } from './cards.mjs';

/** @param {number|null} rank @returns {{ label: string, tier: 't1'|'t2'|'t4'|'t8'|'t16'|'bo' }} */
export function placement(rank) {
  if (rank == null) return { label: 'Best of', tier: 'bo' };
  if (rank === 1) return { label: 'Champion', tier: 't1' };
  if (rank === 2) return { label: 'Finalist', tier: 't2' };
  if (rank <= 4) return { label: 'Top 4', tier: 't4' };
  if (rank <= 8) return { label: 'Top 8', tier: 't8' };
  if (rank <= 16) return { label: 'Top 16', tier: 't16' };
  return { label: 'Best of', tier: 'bo' };
}

const normName = (s) => s.trim().toLowerCase().replace(/’/g, "'").replace(/\s+/g, ' ');
const character = (s) => normName(s.split(',')[0]);
const sum = (cards) => cards.reduce((a, c) => a + (c.n || 0), 0);
const byKey = (o) => Object.keys(o).sort().map((k) => o[k]);

/**
 * Fill a missing legend from the chosen champion when exactly one legend fits.
 * @template {{ status: string, decks: any[], legendMeta: { legend: string }[] }} A
 * @param {Record<string, A>} articles @returns {Record<string, A>}
 */
export function fillMissingLegends(articles) {
  const ok = byKey(articles).filter((a) => a.status === 'ok');
  /** champion (exact) -> normalized legend -> spelling */
  const pairs = new Map();
  /** character -> normalized legend -> { spelling, fromDeck } */
  const byChar = new Map();
  const addCandidate = (legend, fromDeck) => {
    const c = character(legend);
    if (!byChar.has(c)) byChar.set(c, new Map());
    const m = byChar.get(c);
    const n = normName(legend);
    const cur = m.get(n);
    if (!cur || (fromDeck && !cur.fromDeck) || (fromDeck === cur.fromDeck && legend < cur.spelling)) {
      m.set(n, { spelling: legend, fromDeck });
    }
  };
  for (const a of ok) {
    for (const d of a.decks) {
      if (!d.legend) continue;
      addCandidate(d.legend, true);
      if (d.champion) {
        if (!pairs.has(d.champion)) pairs.set(d.champion, new Map());
        const m = pairs.get(d.champion);
        const n = normName(d.legend);
        if (!m.has(n) || d.legend < m.get(n)) m.set(n, d.legend);
      }
    }
    for (const row of a.legendMeta) if (row.legend) addCandidate(row.legend, false);
  }
  const fromCharacter = (champion) => {
    const m = byChar.get(character(champion));
    if (!m) return null;
    let cands = [...m.values()];
    if (cands.some((c) => c.spelling.includes(','))) cands = cands.filter((c) => c.spelling.includes(','));
    return cands.length === 1 ? cands[0].spelling : null;
  };
  const guess = (champion) => {
    const p = pairs.get(champion);
    if (p && p.size === 1) return [...p.values()][0];
    return fromCharacter(champion);
  };
  return Object.fromEntries(Object.entries(articles).map(([k, a]) => {
    if (a.status !== 'ok') return [k, a];
    const decks = a.decks.map((d) => {
      if (d.legend || !d.champion) return d;
      const legend = guess(d.champion);
      return legend ? { ...d, legend, legendInferred: true } : d;
    });
    return [k, { ...a, decks }];
  }));
}

const dateDesc = (a, b) => {
  if (a.date === b.date) return 0;
  if (a.date == null) return 1;
  if (b.date == null) return -1;
  return a.date < b.date ? 1 : -1;
};

/**
 * @param {{ registry: { entries: any[] }, articles: Record<string, any>, rosters: Record<string, { eventId: string, players: string[] }>,
 *   aliases: Record<string,string>, prefixes: string[], cards?: Record<string, {img: string, land?: true}> }} input
 */
export function buildSite({ registry, articles, rosters, aliases, prefixes, cards }) {
  /** card line + its art (when the official gallery knows it) */
  const withArt = (l) => {
    const a = cards ? lookupCard(cards, l.name) : null;
    return a ? { ...l, ...a } : l;
  };
  const legendArt = {};
  // fix legend spellings first, so a misspelled legend counts with the real one (also when inferring legends)
  const spelled = Object.fromEntries(Object.entries(articles).map(([k, a]) => [k, a?.decks
    ? { ...a, decks: a.decks.map((d) => (d.legend ? { ...d, legend: canonicalLegend(cards, d.legend) } : d)) }
    : a]));
  const filled = fillMissingLegends(spelled);
  const keyOf = (handle) => playerKey(handle, prefixes, aliases);

  // 1. events with their decks (article order gives stable deck ids)
  const events = [];
  for (const entry of [...registry.entries].sort((a, b) => cmp(a.articleSlug ?? '', b.articleSlug ?? '') || cmp(a.slug, b.slug))) {
    const art = filled[entry.articleSlug];
    const okArt = art && art.status === 'ok' ? art : null;
    const roster = rosters[entry.slug] ?? null;
    const raw = okArt ? okArt.decks : [];
    if (!raw.length && !roster) continue;
    const decks = raw
      .map((d, i) => ({ d, i }))
      .sort((x, y) => (x.d.overallRank ?? Infinity) - (y.d.overallRank ?? Infinity) || x.i - y.i)
      .map(({ d, i }) => ({ ...d, id: `${entry.slug}-${i}`, key: keyOf(d.player) }));
    events.push({
      entry, okArt, roster, decks,
      date: entry.date ?? okArt?.published ?? null,
    });
  }
  events.sort((a, b) => dateDesc(a, b) || cmp(a.entry.slug, b.entry.slug));

  // 2. player slugs (only people with published decks get a page)
  const slugs = assignSlugs(events.flatMap((e) => e.decks.map((d) => d.key)));

  // 3. per-event summary + detail
  const details = [];
  const summaries = [];
  const players = new Map();
  for (const e of events) {
    const { entry, okArt, roster, decks } = e;
    const champ = decks.find((d) => d.overallRank === 1);
    const summary = {
      slug: entry.slug,
      name: entry.name,
      kind: entry.kind,
      date: e.date,
      location: entry.location,
      deckCount: decks.length,
      rosterCount: roster ? roster.players.length : null,
      hasDecks: decks.length > 0,
      champion: champ ? { player: champ.player, playerSlug: slugs.get(champ.key), legend: champ.legend } : null,
      sourceUrl: okArt ? okArt.url : null,
    };
    summaries.push(summary);

    const spotlight = new Map();
    const outDecks = decks.map(({ key, ...d }) => {
      const p = placement(d.overallRank);
      if (d.legend) {
        const base = d.legend.split(',')[0].trim();
        const s = spotlight.get(base) ?? { legend: base, decks: 0, best: 9999 };
        s.decks++;
        if (d.overallRank && d.overallRank < s.best) s.best = d.overallRank;
        spotlight.set(base, s);
      }
      const slug = slugs.get(key);
      const pl = players.get(key) ?? { handles: new Set(), results: [] };
      pl.handles.add(d.player);
      pl.results.push({
        eventSlug: entry.slug, eventName: entry.name, date: e.date, kind: entry.kind, deckId: d.id,
        placement: p.label, tier: p.tier, overallRank: d.overallRank, legend: d.legend, champion: d.champion,
        ...(d.legendInferred ? { legendInferred: true } : {}),
        _player: d.player,
      });
      players.set(key, pl);
      const legendImg = cards && d.legend ? lookupCard(cards, d.legend, { legend: true })?.img : undefined;
      const championImg = cards && d.champion ? lookupCard(cards, d.champion)?.img : undefined;
      if (legendImg) legendArt[d.legend] = legendImg;
      return {
        ...d,
        ...(legendImg ? { legendImg } : {}),
        ...(championImg ? { championImg } : {}),
        main: d.main.map(withArt), battlefields: d.battlefields.map(withArt),
        runePool: d.runePool.map(withArt), sideboard: d.sideboard.map(withArt),
        playerSlug: slug, placement: p.label, tier: p.tier,
        counts: { main: sum(d.main), battlefields: d.battlefields.length, sideboard: sum(d.sideboard) },
      };
    });
    details.push({
      event: summary,
      legendMeta: okArt ? okArt.legendMeta : [],
      legendSpotlight: [...spotlight.values()],
      decks: outDecks,
      roster: roster
        ? roster.players.map((name) => ({ name, playerSlug: slugs.get(keyOf(name)) ?? null }))
        : null,
    });
  }

  // 4. player summaries
  const playerList = [...players.entries()].map(([key, pl]) => {
    const results = pl.results.sort((a, b) => dateDesc(a, b) || cmp(a.eventSlug, b.eventSlug));
    const name = results[0]._player;
    return {
      slug: slugs.get(key),
      name,
      handles: [...pl.handles].sort(),
      results: results.map(({ _player, ...r }) => r),
    };
  }).sort((a, b) => cmp(a.slug, b.slug));

  const sortedArt = {};
  for (const k of Object.keys(legendArt).sort(cmp)) sortedArt[k] = legendArt[k];
  return { site: { events: summaries, players: playerList, legendArt: sortedArt }, details };
}
