/* AUTOBUSY – jediná tabuľka s odchodmi Budimír, ZŠ. Časy sú PLÁNOVANÉ,
 * nejde o živé sledovanie meškaní. Nateraz sa použijú každý deň rovnako.
 * Ak bude treba odlíšiť školské dni/víkendy, doplníme pravidlá tu.
 */
(() => {
  'use strict';
  // UPRAVUJ IBA TENTO ZOZNAM: [čas, cieľ]. Musí byť vo formáte HH:MM.
  const ODCHODY = [
    ['07:04', 'Ploské'],
    ['07:09', 'Košice'],
    ['07:36', 'Nová Polhora'],
    ['07:39', 'Vajkovce'],
    ['07:40', 'Košice'],
    ['12:03', 'Nová Polhora'],
    ['12:23', 'Prešov'],
    ['12:49', 'Chrastné'],
    ['12:51', 'Vtáčkovce'],
    ['13:04', 'Prešov'],
    ['13:48', 'Vtáčkovce'],
    ['13:50', 'Nová Polhora'],
    ['13:50', 'Chrastné'],
    ['14:33', 'Ploské'],
    ['14:34', 'Šarišské Bohdanovce'],
    ['14:52', 'Bunetice'],
    ['14:53', 'Chrastné'],
    ['15:21', 'Košice'],
    ['15:35', 'Ploské']
  ];
  const root = document.getElementById('bus-list');
  // Všetky časy počítame v časovej zóne školy, nezávisle od nastavenia TV.
  const schoolTime = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Bratislava', hourCycle: 'h23',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  });
  function secondsToday() {
    const values = Object.fromEntries(schoolTime.formatToParts(new Date())
      .filter(p => p.type !== 'literal').map(p => [p.type, Number(p.value)]));
    return values.hour * 3600 + values.minute * 60 + values.second;
  }
  const parsed = ODCHODY.map(([time, dest], index) => ({
    time, dest, index,
    second: (Number(time.slice(0, 2)) * 60 + Number(time.slice(3))) * 60
  })).sort((a, b) => a.second - b.second || a.index - b.index);

  // Hodnota ZOSTÁVA je živý odpočet: pod hodinou MM:SS, inak H:MM:SS.
  function countdown(seconds) {
    const s = Math.max(0, Math.ceil(seconds));
    const h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60), sec = s % 60;
    return h ? `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
             : `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }

  let currentRows = [];
  let currentKey = '';
  function update() {
    const now = secondsToday();
    // Po poslednom dnešnom spoji odpočítavame k prvým zajtrajším spojom.
    const upcoming = [
      ...parsed.filter(b => b.second >= now).map(b => ({ ...b, remaining: b.second - now, tomorrow: false })),
      ...parsed.map(b => ({ ...b, remaining: 86400 + b.second - now, tomorrow: true }))
    ].slice(0, 5);
    const key = upcoming.map(b => `${b.index}:${b.tomorrow}`).join('|');
    // Riadky vytvárame iba pri zmene odchodov; každú sekundu sa mení len odpočet.
    if (key !== currentKey) {
      currentRows = upcoming.map(b => {
        const row = document.createElement('div');
        row.className = 'bus-row';
        const time = document.createElement('strong');
        time.className = 'bus-time'; time.textContent = b.time;
        const dest = document.createElement('span');
        dest.className = 'bus-dest'; dest.textContent = b.dest;
        const remaining = document.createElement('span');
        remaining.className = 'bus-countdown' + (b.tomorrow ? ' tomorrow' : '');
        row.append(time, dest, remaining);
        return { row, remaining };
      });
      root.replaceChildren(...currentRows.map(item => item.row));
      currentKey = key;
    }
    upcoming.forEach((b, i) => {
      currentRows[i].remaining.textContent = countdown(b.remaining);
      currentRows[i].remaining.title = b.tomorrow
        ? 'Odchod zajtra – odpočet v hodinách, minútach a sekundách'
        : 'Odpočet v hodinách, minútach a sekundách';
    });
  }
  if (!root) return;
  update();
  setInterval(update, 1000);
})();
