/* PLAGÁTY – iba 1.png, 2.png, 3.png… Zistenie súborov bez PHP a bez manifestu.
 * POZOR: číslovanie musí byť súvislé od 1; po prvom chýbajúcom čísle sa hľadanie zastaví.
 * Nové číslo sa objaví po ďalšej kontrole (10 minút), prípadne po obnovení stránky.
 */
(() => {
  'use strict';
  const DURATION = 20000; // Každý plagát 20 sekúnd.
  const MAX_POSTERS = 40;
  const CHECK_EVERY = 10 * 60 * 1000;
  const img = document.getElementById('poster-image');
  const stage = document.getElementById('poster-stage');
  const empty = document.getElementById('poster-empty');
  const dots = document.getElementById('poster-dots');
  const count = document.getElementById('poster-counter');
  const progress = document.getElementById('poster-progress');
  let photos = [], at = 0, deadline = 0, tick = null, generation = 0;
  const load = url => new Promise(resolve => { const image = new Image(); image.onload = () => resolve(image); image.onerror = () => resolve(null); image.src = url; });
  async function scan() {
    const token = ++generation;
    const found = [];
    // Cache buster sa zmení po 10 minútach, nie pri každom zobrazení.
    const version = Math.floor(Date.now() / CHECK_EVERY);
    for (let number = 1; number <= MAX_POSTERS; number++) {
      const ready = await load(`plagaty/${number}.png?v=${version}`);
      if (token !== generation) return;
      if (!ready) break;
      found.push({ number, src: ready.src }); // Fotografia je už prednačítaná.
    }
    if (!found.length) { if (!photos.length) showEmpty(); return; }
    const previousNumber = photos[at]?.number;
    photos = found;
    at = Math.max(0, photos.findIndex(item => item.number === previousNumber));
    drawDots(); render();
    if (!tick) schedule();
  }
  function showEmpty() { img.hidden = true; empty.hidden = false; count.textContent = 'ŽIADNE PLAGÁTY'; }
  function drawDots() {
    dots.replaceChildren(...photos.map((p,i)=>{
      const b = document.createElement('button');b.type = 'button';b.className='poster-dot';
      b.title = `Plagát ${p.number}`;b.setAttribute('aria-label',b.title);
      b.addEventListener('click',()=>{at=i;render();schedule();});return b;
    }));
  }
  function render() {
    if (!photos.length) return showEmpty();
    const photo = photos[at];
    img.hidden = false; empty.hidden = true;
    img.src = photo.src;
    img.alt = `Školský plagát ${photo.number}`;
    stage.style.setProperty('--poster-backdrop', `url("${photo.src}")`);
    count.textContent = `${String(at+1).padStart(2,'0')} / ${String(photos.length).padStart(2,'0')}`;
    Array.from(dots.children).forEach((btn,i)=>btn.classList.toggle('active',i===at));
  }
  function schedule() {
    clearTimeout(tick);
    deadline = performance.now() + DURATION;
    progress.style.transition = 'none'; progress.style.width = '0%';
    void progress.offsetWidth;
    progress.style.transition = `width ${DURATION}ms linear`; progress.style.width = '100%';
    tick = setTimeout(()=>{ at=(at+1)%photos.length;render();schedule(); },Math.max(0,deadline-performance.now()));
  }
  scan(); setInterval(scan,CHECK_EVERY);
})();
