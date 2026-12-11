#!/usr/bin/env node
// Refresh the live Vegas roster from the official Riot event page, then rebuild site data.
// The championship's event page is server-rendered and fetchable directly (unlike the
// client-rendered "Top Decks" articles), so this roster can be refreshed on demand.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const EVENT_URL = 'https://playriftbound.com/en-US/events/117670866933751199';

const res = await fetch(EVENT_URL, {
  headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' },
});
if (!res.ok) { console.error('Fetch failed:', res.status); process.exit(1); }
const html = await res.text();
writeFileSync(join(HERE, 'raw', 'vegas.html'), html);

const unesc = html.replace(/\\"/g, '"');
const names = new Set();
const re = /CompetePlayer","displayName":"([^"]+)"/g;
let m; while ((m = re.exec(unesc))) names.add(m[1]);
console.log(`Fetched Vegas roster: ${names.size} enrolled players.`);

// Rebuild all site data (data/*.json + assets/js/data.js)
await import('./build-data.mjs');
