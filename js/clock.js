/* Hodiny a dátum – vždy časové pásmo Bratislava, aj keď je TV nastavená inak. */
(() => {
  'use strict';
  const zone = 'Europe/Bratislava';
  const date = document.getElementById('date');
  const time = document.getElementById('clock');
  const dateFmt = new Intl.DateTimeFormat('sk-SK', { timeZone: zone, weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const timeFmt = new Intl.DateTimeFormat('sk-SK', { timeZone: zone, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
  const update = () => { const now = new Date(); date.textContent = dateFmt.format(now); time.textContent = timeFmt.format(now); };
  update(); setInterval(update, 1000);
})();
