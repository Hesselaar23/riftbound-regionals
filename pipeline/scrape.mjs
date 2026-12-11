// Playwright helpers: the results articles render their tables client-side, so they need a browser.
import { chromium } from 'playwright';
import { INDEX_URL } from './lib/official.mjs';

/** "6/4/2026" -> "2026-06-04" */
const isoDate = (mdy) => {
  const m = mdy && mdy.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  return m ? `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}` : null;
};

export async function openBrowser() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36' });

  async function loadIndexHtml() {
    const res = await page.goto(INDEX_URL, { waitUntil: 'domcontentloaded', timeout: 60_000 });
    if (!res || !res.ok()) throw new Error(`index HTTP ${res ? res.status() : 'no response'}`);
    return page.content();
  }

  /** @param {string} url */
  async function scrapeArticle(url) {
    const res = await page.goto(url, { waitUntil: 'networkidle', timeout: 60_000 });
    if (!res || !res.ok()) throw new Error(`HTTP ${res ? res.status() : 'no response'}`);
    await page.waitForSelector('table', { timeout: 15_000 }).catch(() => {});
    const raw = await page.evaluate(() => {
      const tables = [...document.querySelectorAll('table')].map((t) =>
        [...t.querySelectorAll('tr')].map((tr) => [...tr.querySelectorAll('td,th')].map((c) => c.innerText.trim())));
      // textContent, not innerText: the heading is uppercased by CSS.
      const title = document.querySelector('h1')?.textContent?.trim() || document.title;
      const lead = [...document.querySelectorAll('main p, article p, p')]
        .map((p) => p.innerText.trim()).find((s) => s.length > 40) ?? '';
      const date = document.body.innerText.match(/\b(\d{1,2}\/\d{1,2}\/\d{4})\b/);
      return { tables, title, lead, date: date ? date[1] : null };
    });
    return { title: raw.title, lead: raw.lead, published: isoDate(raw.date), tables: raw.tables };
  }

  return { loadIndexHtml, scrapeArticle, close: () => browser.close() };
}
