// Parse an official "Top Decks" article from the text of its <table> elements.
// Input: tables in page order; each table = rows; each row = cell innerText strings.

/** @typedef {{ n: number, name: string }} CardLine */
/** @typedef {{ legend: string, day1: number, day2: number, pctDay1: string, pctDay2: string }} LegendMeta */
/** @typedef {{ player: string, legend: string, champion: string, overallRank: number|null,
 *   main: CardLine[], battlefields: CardLine[], runePool: CardLine[], sideboard: CardLine[] }} RawDeck */

const HEADERS = 'Legend|Champion|Main Deck|Battlefields|Rune Pool|Sideboard';
// A header line is either "Header:" (optionally followed by an inline value, e.g. "Champion: Leona")
// or exactly "Header" with nothing else (older Houston layout). "Legend Rank: 1" is not a header.
const HEADER_RE = new RegExp(`^(${HEADERS})(?:\\s*:\\s*(.*)|\\s*)$`);

/** @param {string} line @returns {CardLine} */
function toCard(line) {
  const m = line.match(/^(\d+)\s+(.*)$/);
  const name = (m ? m[2] : line).replace(/:$/, '').trim();
  return { n: m ? Number(m[1]) : 1, name };
}

/** @param {string} block @param {string} header @returns {CardLine[]} */
export function parseSection(block, header) {
  const out = [];
  let on = false;
  for (const raw of block.split('\n')) {
    const line = raw.trim();
    const h = line.match(HEADER_RE);
    if (h) {
      on = h[1] === header;
      if (on && h[2]) out.push(toCard(h[2].trim()));
      continue;
    }
    if (on && line) out.push(toCard(line));
  }
  return out;
}

/** @param {string[][]} table @returns {LegendMeta[]} */
function parseLegendTable(table) {
  return table
    .map((row) => row.map((c) => c.trim()))
    .filter((c) => c.length >= 5 && c[0] && !/^Legend$/i.test(c[0]))
    .map((c) => {
      const values = c.slice(1);
      const pcts = values.filter((v) => v.endsWith('%'));
      const counts = values.filter((v) => !v.endsWith('%'));
      return {
        legend: c[0],
        day1: Number(counts[0]) || 0,
        day2: Number(counts[1]) || 0,
        pctDay1: pcts[0] ?? '',
        pctDay2: pcts[1] ?? '',
      };
    });
}

/** @param {string[][]} table @returns {RawDeck|null} */
function parseDeckTable(table) {
  const cells = table.flat().map((c) => c.trim()).filter(Boolean);
  if (cells.length < 2) return null;
  const head = cells[0];
  const player = head.split('\n')[0].trim();
  const rank = head.match(/Overall Ranking:\s*#?(\d+)/i);
  const body = cells.slice(1).join('\n');
  const legend = parseSection(body, 'Legend')[0]?.name ?? '';
  const champion = parseSection(body, 'Champion')[0]?.name ?? '';
  if (!legend && !champion) return null;
  return {
    player,
    legend,
    champion,
    overallRank: rank ? Number(rank[1]) : null,
    main: parseSection(body, 'Main Deck'),
    battlefields: parseSection(body, 'Battlefields'),
    runePool: parseSection(body, 'Rune Pool'),
    sideboard: parseSection(body, 'Sideboard'),
  };
}

/** @param {string[][]} t */
const isLegendTable = (t) => t.some((row) => row.filter((c) => /%\s*$/.test(c)).length >= 2);

/**
 * Each table is classified by shape, not position: a row with two or more percentage cells marks the
 * legend table (deck tables have none); everything else is tried as a deck. A missing legend table
 * therefore never eats a deck.
 * @param {string[][][]} tables @returns {{ legendMeta: LegendMeta[], decks: RawDeck[] }}
 */
export function parseArticleTables(tables) {
  let legendMeta = [];
  const seen = new Set();
  const decks = [];
  for (const t of tables) {
    if (isLegendTable(t)) {
      if (!legendMeta.length) legendMeta = parseLegendTable(t);
      continue;
    }
    const d = parseDeckTable(t);
    if (!d) continue;
    const k = `${d.player}|${d.legend}|${d.champion}`;
    if (seen.has(k)) continue;
    seen.add(k);
    decks.push(d);
  }
  return { legendMeta, decks };
}
