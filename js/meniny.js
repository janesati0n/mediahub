/* Meniny v spodnom pruhu. Celý zoznam dátumov je výhradne v meniny-data.js. */
(() => {
  'use strict';
  const ticker = document.getElementById('ticker');
  const zone = 'Europe/Bratislava';
  const dateFmt = new Intl.DateTimeFormat('en-GB', {timeZone: zone, day:'2-digit', month:'2-digit', year:'numeric'});
  const dayFmt = new Intl.DateTimeFormat('sk-SK', {timeZone: zone, weekday:'long'});
  let last = '';
  function update() {
    const now = new Date();
    const parts = Object.fromEntries(dateFmt.formatToParts(now).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
    const key = `${parts.year}-${parts.month}-${parts.day}`;
    if (key === last) return;
    last = key;
    const name = window.MENINY_SK?.[`${parts.month}-${parts.day}`];
    const meniny = name === null ? 'meniny dnes nemá nikto' : name ? `meniny má ${name}` : 'meniny nie sú dostupné';
    const day = dayFmt.format(now);
    ticker.textContent = `Dnes je ${day}, ${Number(parts.day)}.${Number(parts.month)}.${parts.year}, ${meniny}.   ✦   Vitajte v našej škole!   ✦   zsbudimir.edupage.org   ✦   `;
  }
  update(); setInterval(update, 30000);
})();
