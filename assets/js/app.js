/* Riftbound Regionals explorer — vanilla JS over window.RIFTBOUND_DATA (bundled)
   or data/*.json (when served over http). */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const el = (t, c, h) => { const n = document.createElement(t); if (c) n.className = c; if (h != null) n.innerHTML = h; return n; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[m]));
  const baseLegend = (s) => String(s).split(',')[0].trim();

  const state = { bundle: null, slug: null, ui: {} };

  async function load() {
    if (window.RIFTBOUND_DATA) return window.RIFTBOUND_DATA;
    // fallback for http serving: assemble from data/*.json
    const idx = await (await fetch('data/index.json')).json();
    const events = {};
    await Promise.all(idx.events.map(async (e) => { events[e.slug] = await (await fetch(`data/${e.slug}.json`)).json(); }));
    return { index: idx.events, events };
  }

  function renderTabs() {
    const nav = $('#evtabs'); nav.innerHTML = '';
    state.bundle.index.forEach((e) => {
      const b = el('button', 'evtab' + (e.slug === state.slug ? ' active' : ''));
      b.innerHTML = (e.live ? '<span class="live">●</span>' : '') + esc(shortName(e));
      b.onclick = () => { state.slug = e.slug; location.hash = e.slug; draw(); };
      nav.appendChild(b);
    });
  }
  const shortName = (e) => e.name.replace('Regional Championship', 'RC').replace('Regional Qualifier', 'RQ');

  function draw() {
    renderTabs();
    const ev = state.bundle.events[state.slug];
    const view = $('#view'); view.innerHTML = '';
    view.appendChild(hero(ev));
    if (ev.players) view.appendChild(rosterBlock(ev));
    else { view.appendChild(legendBlock(ev)); view.appendChild(decksBlock(ev)); }
    $('#foot-src').innerHTML = `Source: <a href="${esc(ev.event.sourceUrl)}" target="_blank" rel="noopener">${esc(ev.event.source)}</a> · captured ${new Date(ev.event.capturedAt).toLocaleString()}`;
    window.scrollTo({ top: 0 });
  }

  function hero(ev) {
    const e = ev.event;
    const h = el('section', 'hero');
    const kind = e.kind === 'championship' ? 'Regional Championship' : 'Regional Qualifier';
    const pills = [];
    if (e.live) pills.push(`<span class="pill live"><span class="dot"></span>Live now</span>`);
    pills.push(`<span class="pill">📅 ${esc(e.dateRange || fmtDate(e.date))}</span>`);
    pills.push(`<span class="pill">📍 ${esc(e.location)}</span>`);
    h.innerHTML = `
      <div class="eyebrow">${esc(kind)}</div>
      <h1 class="title">${esc(e.name)}</h1>
      <div class="sub">${esc(e.format || '')}</div>
      <div class="meta-row">${pills.join('')}</div>`;
    h.appendChild(statCards(ev));
    return h;
  }

  function statCards(ev) {
    const e = ev.event, box = el('div', 'stats');
    const add = (k, v, hl) => { const s = el('div', 'stat' + (hl ? ' hl' : '')); s.innerHTML = `<div class="k">${k}</div><div class="v">${v}</div>`; box.appendChild(s); };
    if (ev.players) {
      add('Enrolled players', `${e.registered}<small> / ${e.capacity}</small>`, true);
      add('Status', e.live ? 'In progress' : 'Complete');
      add('Decklists', 'Hidden');
      add('Format', 'Best of 3');
    } else {
      const champ = e.stats.champion;
      add('Champion', champ ? esc(champ.player) : '—', true);
      add('Winning legend', champ ? esc(baseLegend(champ.legend)) : '—');
      add('Published decks', ev.decks.length);
      add('Legends in field', e.stats.uniqueLegends + '+');
    }
    return box;
  }

  /* ---------- Roster (Vegas) ---------- */
  function rosterBlock(ev) {
    const b = el('section', 'block');
    b.appendChild(el('div', 'hidden-note',
      `<b>Decklists aren't public for this event.</b> Regional Championships keep submitted decks hidden for competitive integrity —
       the official platform only exposes the enrolled player list until Riot publishes a post-event "Top Decks" breakdown.
       Below are all <b>${ev.players.length}</b> qualified competitors. Legends &amp; decklists will appear here once Riot releases them.`));
    const head = el('div', 'block'); head.style.margin = '22px 0 0';
    head.innerHTML = `<h2>Enrolled players <span style="color:var(--faint);font-weight:600;font-size:14px">(${ev.players.length})</span></h2>`;
    b.appendChild(head);
    const controls = el('div', 'controls');
    controls.innerHTML = searchHTML('Search players…');
    const note = el('span', 'count-note'); controls.appendChild(note);
    b.appendChild(controls);
    const grid = el('div', 'roster'); b.appendChild(grid);
    const paint = (q) => {
      q = q.trim().toLowerCase();
      const list = ev.players.filter((p) => !q || p.toLowerCase().includes(q));
      grid.innerHTML = '';
      list.forEach((p, i) => grid.appendChild(el('div', 'rcell', `<span class="n">${i + 1}</span>${esc(p)}`)));
      note.textContent = `${list.length} shown`;
      if (!list.length) grid.appendChild(el('div', 'empty', 'No players match.'));
    };
    $('input', controls).addEventListener('input', (e) => paint(e.target.value));
    paint('');
    return b;
  }

  /* ---------- Legend meta ---------- */
  function legendBlock(ev) {
    const b = el('section', 'block');
    b.innerHTML = `<h2>Legend meta breakdown</h2>
      <p class="hint">How many players ran each legend, Day 1 vs Day 2 (those who made the cut). Official field data.</p>`;
    const toggle = el('div', 'controls');
    toggle.innerHTML = `<div class="legend-toggle">
        <button data-m="day1" class="active">Day 1 field</button>
        <button data-m="day2">Day 2 (made cut)</button>
      </div><span class="count-note">${ev.legendMeta.length} legends</span>`;
    b.appendChild(toggle);
    const table = el('div', 'legend-table'); b.appendChild(table);
    const paint = (mode) => {
      const rows = [...ev.legendMeta].sort((a, c) => (c[mode] || 0) - (a[mode] || 0));
      const max = Math.max(1, ...rows.map((r) => r[mode] || 0));
      table.innerHTML = '';
      rows.forEach((r) => {
        if (!(r[mode] > 0)) return;
        const pct = mode === 'day1' ? r.pctDay1 : r.pctDay2;
        const row = el('div', 'lrow');
        row.innerHTML = `<div class="lname">${esc(r.legend)}</div>
          <div class="bar-track"><div class="bar-fill ${mode === 'day2' ? 'd2' : ''}" style="width:${((r[mode] / max) * 100).toFixed(1)}%"></div></div>
          <div class="lval"><b>${r[mode]}</b> ${pct ? '· ' + esc(pct) : ''}</div>`;
        table.appendChild(row);
      });
    };
    toggle.querySelectorAll('button').forEach((btn) => btn.onclick = () => {
      toggle.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
      btn.classList.add('active'); paint(btn.dataset.m);
    });
    paint('day1');
    return b;
  }

  /* ---------- Decklists ---------- */
  function decksBlock(ev) {
    const b = el('section', 'block');
    b.innerHTML = `<h2>Decklists</h2><p class="hint">Full published lists — click any deck for main deck, battlefields, rune pool &amp; sideboard. Sorted by finish.</p>`;
    const controls = el('div', 'controls');
    controls.innerHTML = searchHTML('Search by player or legend…');
    const note = el('span', 'count-note'); controls.appendChild(note);
    b.appendChild(controls);
    // legend filter chips
    const legends = [...new Set(ev.decks.map((d) => baseLegend(d.legend)))].sort();
    const chips = el('div', 'filter-legends');
    const mk = (label, val, active) => { const c = el('button', 'chip' + (active ? ' active' : ''), esc(label)); c.dataset.v = val; return c; };
    chips.appendChild(mk('All legends', '', true));
    legends.forEach((l) => chips.appendChild(mk(l, l, false)));
    b.appendChild(chips);
    const grid = el('div', 'decks'); b.appendChild(grid);

    let q = '', legend = '';
    const paint = () => {
      const list = ev.decks.filter((d) => {
        if (legend && baseLegend(d.legend) !== legend) return false;
        if (q) { const s = (d.player + ' ' + d.legend + ' ' + d.champion).toLowerCase(); if (!s.includes(q)) return false; }
        return true;
      });
      grid.innerHTML = '';
      list.forEach((d) => grid.appendChild(deckCard(d, ev)));
      note.textContent = `${list.length} deck${list.length === 1 ? '' : 's'}`;
      if (!list.length) grid.appendChild(el('div', 'empty', 'No decks match.'));
    };
    $('input', controls).addEventListener('input', (e) => { q = e.target.value.trim().toLowerCase(); paint(); });
    chips.querySelectorAll('.chip').forEach((c) => c.onclick = () => {
      chips.querySelectorAll('.chip').forEach((x) => x.classList.remove('active'));
      c.classList.add('active'); legend = c.dataset.v; paint();
    });
    paint();
    return b;
  }

  function deckCard(d, ev) {
    const c = el('div', 'deck');
    const legendName = d.legend.split(',')[0];
    const legendSub = d.legend.includes(',') ? d.legend.split(',').slice(1).join(',').trim() : '';
    c.innerHTML = `
      <div class="tier t-${d.tier}">${esc(d.placement)}</div>
      <div class="rank">${d.overallRank ? '#' + d.overallRank + ' overall' : 'Notable deck'}</div>
      <div class="legend">${esc(legendName)}${legendSub ? `<span>${esc(legendSub)}</span>` : ''}</div>
      <div class="player">▸ ${esc(d.player)}</div>
      <div class="dmeta"><span>${d.counts.main} main</span><span>${d.counts.battlefields} battlefields</span><span>${d.counts.sideboard} side</span></div>`;
    c.onclick = () => openModal(d, ev);
    return c;
  }

  function openModal(d, ev) {
    $('#m-legend').innerHTML = `${esc(d.legend.split(',')[0])}<span>${esc(d.legend.split(',').slice(1).join(',').trim())}${d.champion ? ' · ' + esc(d.champion) : ''}</span>`;
    $('#m-rank').textContent = d.overallRank ? `#${d.overallRank} · ${d.placement}` : d.placement;
    $('#m-player').textContent = d.player;
    const colList = (title, arr) => {
      if (!arr || !arr.length) return '';
      const total = arr.reduce((a, x) => a + (x.n || 0), 0);
      const items = arr.map((x) => `<li><span class="qty">${x.n}</span><span>${esc(x.name)}</span></li>`).join('');
      return `<div><h4>${title} <span>${total}</span></h4><ul class="card-list">${items}</ul></div>`;
    };
    $('#m-body').innerHTML = `
      <div class="deck-cols">
        ${colList('Main deck', d.main)}
        <div>
          ${colList('Battlefields', d.battlefields)}
          ${colList('Rune pool', d.runePool)}
          ${colList('Sideboard', d.sideboard)}
        </div>
      </div>
      <p class="src-foot">${esc(ev.event.name)} · from <a href="${esc(ev.event.sourceUrl)}" target="_blank" rel="noopener">${esc(ev.event.source)}</a></p>`;
    $('#modal').hidden = false;
  }

  function searchHTML(ph) {
    return `<label class="search"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/></svg><input type="text" placeholder="${ph}" /></label>`;
  }
  const fmtDate = (s) => { try { return new Date(s).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }); } catch { return s; } };

  // modal close
  $('#m-close').onclick = () => $('#modal').hidden = true;
  $('#modal').onclick = (e) => { if (e.target.id === 'modal') $('#modal').hidden = true; };
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') $('#modal').hidden = true; });

  load().then((bundle) => {
    state.bundle = bundle;
    const fromHash = location.hash.slice(1);
    state.slug = bundle.events[fromHash] ? fromHash : bundle.index[0].slug;
    draw();
  }).catch((err) => {
    $('#view').innerHTML = `<section class="hero"><h1 class="title">Couldn't load data</h1><p class="sub">${esc(err.message)}</p></section>`;
  });
})();
