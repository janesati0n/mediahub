/* JEDÁLNY LÍSTOK – iba HTML + JavaScript.
 * Zdroj: https://www.eskoly.sk/budimir11
 * Čítame stĺpce „Obed“ a „Celiakia“, NIE desiatu/olovrant/šetriacu.
 * Bez backendu: najprv skúšame priamy prístup, pri blokovaní CORS verejný
 * priechod proxy.cors.dev. Táto služba je externá a nie je zaručená jej dostupnosť.
 * Nikdy nezobrazujeme ukážkové ani vymyslené jedlá.
 */
(() => {
  'use strict';
  const SOURCE = 'https://www.eskoly.sk/budimir11';
  const CORS_PROXY = 'https://proxy.cors.dev/';
  const REFRESH_MS = 15 * 60 * 1000; // obnova každých 15 minút
  const CACHE_KEY = 'mediahub-eskoly-budimir11-v1';
  const ZONE = 'Europe/Bratislava';
  const content = document.getElementById('menu-content');
  if (!content) return;

  const dayText = new Intl.DateTimeFormat('sk-SK', {
    timeZone: ZONE, weekday: 'long'
  });
  const zonedParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit'
  });

  // Reťazec YYYY-MM-DD je v časovej zóne školy, nie v zóne TV.
  function dateKey(date) {
    const p = Object.fromEntries(zonedParts.formatToParts(date)
      .filter(x => x.type !== 'literal').map(x => [x.type, x.value]));
    return `${p.year}-${p.month}-${p.day}`;
  }
  function plusDays(key, count) {
    const d = new Date(`${key}T12:00:00Z`);
    d.setUTCDate(d.getUTCDate() + count);
    return d.toISOString().slice(0, 10);
  }
  function pretty(key) {
    return dayText.format(new Date(`${key}T12:00:00Z`));
  }
  function cleanText(value) {
    return (value || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  }

  // Zachováme skutočné riadky jedál; prázdne riadky pri alergénoch
  // neodstraňujeme pred kontrolou zarovnania položiek.
  function cellLines(cell) {
    if (!cell) return [];
    const clone = cell.cloneNode(true);
    clone.querySelectorAll('script,style,noscript,svg').forEach(x => x.remove());
    clone.querySelectorAll('br').forEach(x => x.replaceWith('\n'));
    clone.querySelectorAll('p,div,li,section,article').forEach(x => x.append('\n'));
    return (clone.textContent || '').replace(/\u00a0/g, ' ').split(/\r?\n/)
      .map(s => cleanText(s));
  }
  function normalized(value) {
    return cleanText(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }
  function visibleCells(row) {
    return Array.from(row.children).filter(el => /^(TD|TH)$/.test(el.tagName));
  }
  // Pri hlavičkách rešpektujeme aj colspan; názov je na prvej pozícii skupiny.
  function expandedCells(row) {
    const cells = [];
    for (const cell of visibleCells(row)) {
      const width = Math.min(25, Math.max(1, Number(cell.getAttribute('colspan')) || 1));
      for (let n = 0; n < width; n++) cells.push(cell);
    }
    return cells;
  }
  function menuHead(row) {
    const cells = expandedCells(row);
    const labels = cells.map(c => normalized(c.textContent));
    const lunch = labels.findIndex(t => t === 'obed');
    const diet = labels.findIndex(t => t === 'celiakia');
    if (lunch === -1 || diet === -1 || lunch === diet) return null;
    return { lunch, diet, lunchAllergens: lunch + 1, dietAllergens: diet + 1 };
  }
  function getMeals(cell, allergyCell) {
    const foods = cellLines(cell).filter(Boolean)
      .filter(s => !/^(?:-|—|\u2013|bez jedla|nezadan[eé]|nezverejnen[eé])$/i.test(s))
      .slice(0, 15);
    const raw = cellLines(allergyCell);
    const nonempty = raw.filter(Boolean);
    // Alergény sa priraďujú k jedlu LEN ak sa počty riadkov presne zhodujú.
    // Niektoré tabuľky nezobrazujú prázdne alergény, vtedy ich neodhadujeme.
    const positional = raw.length === foods.length ? raw :
      nonempty.length === foods.length ? nonempty : null;
    const valid = value => /^[\d,;\s]+$/.test(value);
    const entries = foods.map((name, i) => ({
      name,
      allergens: positional && valid(positional[i]) ? positional[i].replace(/\s+/g, '') : ''
    }));
    const all = !positional ? [...new Set(nonempty.flatMap(a =>
      a.match(/\b(?:1[0-4]|[1-9])\b/g) || []))].map(Number).sort((a, b) => a - b) : [];
    return { entries, summary: all.join(', ') };
  }
  function parseISO(cell) {
    const text = cleanText(cell?.textContent);
    const m = text.match(/(?:^|\D)([0-3]?\d)\s*\.\s*(0?[1-9]|1[0-2])\s*\.\s*(20\d\d)(?!\d)/);
    if (!m) return null;
    const day = +m[1], month = +m[2], year = +m[3];
    const d = new Date(Date.UTC(year, month - 1, day, 12));
    if (d.getUTCDate() !== day || d.getUTCMonth() !== month - 1) return null;
    return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  // Vyberáme jedinú tabuľku, ktorej hlavička obsahuje oba požadované stĺpce.
  function parseMenu(html) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    const days = new Map();
    for (const table of doc.querySelectorAll('table')) {
      const rows = Array.from(table.querySelectorAll('tr'))
        .filter(row => row.closest('table') === table);
      const headerRow = rows.find(menuHead);
      if (!headerRow) continue;
      const cols = menuHead(headerRow);
      for (const row of rows.slice(rows.indexOf(headerRow) + 1)) {
        const cells = expandedCells(row);
        const date = parseISO(cells[0]) || parseISO(cells[1]);
        if (!date || cells.length <= Math.max(cols.lunch, cols.diet)) continue;
        const standard = getMeals(cells[cols.lunch], cells[cols.lunchAllergens]);
        const celiakia = getMeals(cells[cols.diet], cells[cols.dietAllergens]);
        if (standard.entries.length || celiakia.entries.length) {
          days.set(date, { date, standard, celiakia });
        }
      }
    }
    return [...days.values()].sort((a, b) => a.date.localeCompare(b.date));
  }

  function section(title, data, diet = false) {
    const heading = document.createElement('div');
    heading.className = `menu-category-title${diet ? ' diet' : ''}`;
    heading.textContent = title;
    const list = document.createElement('ul');
    list.className = 'menu-list';
    if (!data?.entries?.length) {
      const item = document.createElement('li');
      item.className = 'menu-item menu-empty';
      item.textContent = 'Menu zatiaľ nie je zverejnené.';
      list.append(item);
    } else {
      for (const food of data.entries) {
        const item = document.createElement('li'); item.className = 'menu-item';
        const name = document.createElement('span'); name.className = 'menu-food';
        name.textContent = food.name;
        const allergens = document.createElement('span'); allergens.className = 'allergens';
        allergens.textContent = food.allergens ? `[${food.allergens}]` : '';
        item.append(name, allergens); list.append(item);
      }
      if (data.summary) {
        const note = document.createElement('li'); note.className = 'menu-allergens-summary';
        note.textContent = `Alergény spolu: ${data.summary}`;
        list.append(note);
      }
    }
    return [heading, list];
  }
  function draw(days) {
    const today = dateKey(new Date());
    const tomorrow = plusDays(today, 1);
    const current = days.find(d => d.date === today);
    // Zajtra má prednosť. Ak zajtra nie je menu (napr. piatok -> víkend),
    // smie sa ukázať najbližší ďalší ZVEREJNENÝ deň max. do 7 dní.
    const next = days.find(d => d.date === tomorrow) ||
      days.find(d => d.date > tomorrow && d.date <= plusDays(today, 7));
    if (!current && !next) return false; // nevykreslíme minulý týždeň
    const container = document.createElement('div'); container.className = 'menu-days';
    [
      { heading: 'DNES', day: current, date: today },
      { heading: next?.date === tomorrow ? 'ZAJTRA' : 'NASLEDUJÚCI DEŇ', day: next, date: next?.date || tomorrow }
    ].forEach(({ heading, day, date }) => {
      const block = document.createElement('section'); block.className = 'day-block';
      const header = document.createElement('div'); header.className = 'day-header';
      header.textContent = `${heading} – ${pretty(date)}`; block.append(header);
      block.append(...section('🍴 DENNÉ MENU', day?.standard),
                   ...section('🌾 BEZLEPKOVÉ MENU (CELIAKIA)', day?.celiakia, true));
      container.append(block);
    });
    content.replaceChildren(container);
    return true;
  }
  function cacheRead() {
    try {
      const stored = JSON.parse(localStorage.getItem(CACHE_KEY));
      return stored && Date.now() - stored.saved < 36 * 60 * 60 * 1000 &&
        Array.isArray(stored.days) ? stored.days : null;
    } catch { return null; }
  }
  function cacheWrite(days) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify({ saved: Date.now(), days })); }
    catch { /* režim súkromného prehliadania, blokované úložisko */ }
  }
  function errorDisplay() {
    const message = document.createElement('div'); message.className = 'menu-message';
    message.textContent = 'Jedálny lístok sa momentálne nepodarilo načítať. Údaje sa automaticky znova overia.';
    content.replaceChildren(message);
  }
  async function readUrl(url, timeout) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return response.text();
    } finally { clearTimeout(timer); }
  }
  let refreshing = false;
  async function refresh() {
    if (refreshing) return;
    refreshing = true;
    let lastError;
    try {
      // Výsledky musia obsahovať rozpoznateľné dátumy a oba stĺpce.
      // Ak zdroj blokuje CORS, priechod zabezpečí iba čítanie verejnej stránky.
      for (const request of [
        () => readUrl(SOURCE, 4500),
        () => readUrl(`${CORS_PROXY}${SOURCE}`, 13000)
      ]) {
        try {
          const parsed = parseMenu(await request());
          if (!parsed.length) throw new Error('Nenájdená tabuľka Obed/Celiakia.');
          if (draw(parsed)) { cacheWrite(parsed); return; }
          throw new Error('Získaná stránka nemá jedlá pre aktuálne/nasledujúce dni.');
        } catch (err) { lastError = err; }
      }
      if (!draw(cacheRead() || [])) errorDisplay();
      console.warn('MediaHub eŠkoly: živé menu nie je dostupné:', lastError);
    } finally { refreshing = false; }
  }
  // Uložený záznam sa zobrazí ihneď, ale len s korektným dátumom.
  draw(cacheRead() || []);
  refresh();
  setInterval(refresh, REFRESH_MS);
  // Po zmene dňa (aj keď TV beží dlho bez reštartu) obnovíme presne dnešný obsah.
  let lastDate = dateKey(new Date());
  setInterval(() => {
    const newDate = dateKey(new Date());
    if (newDate !== lastDate) {
      lastDate = newDate;
      if (!draw(cacheRead() || [])) errorDisplay();
      refresh();
    }
  }, 60 * 1000);
})();
