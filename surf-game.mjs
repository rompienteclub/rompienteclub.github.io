// The simulation uses a fixed world size so every screen has the same difficulty.
export const WIDTH = 900, HEIGHT = 420, FLOOR = 330;
export const LEVEL_POINTS = 100;
export class SurfRun {
  constructor(random = Math.random) { this.random = random; this.reset(); }
  reset() { this.time = 0; this.score = 0; this.y = 0; this.vy = 0; this.obstacles = []; this.next = 1.8; this.over = false; this.serial = 0; }
  jump() { if (!this.over && this.y === 0 && this.vy === 0) { this.vy = -650; return true; } return false; }
  step(dt) {
    if (this.over) return;
    dt = Math.max(0, Math.min(dt, 1 / 30));
    this.time += dt; this.score = Math.floor(this.time * 10);
    const speed = Math.min(490, 260 + this.time * 2.4);
    this.vy += 1800 * dt; this.y += this.vy * dt;
    if (this.y >= 0) { this.y = 0; this.vy = 0; }
    this.next -= dt;
    if (this.next <= 0) {
      const buoy = this.random() > .5;
      this.obstacles.push({ x: WIDTH + 40, w: buoy ? 26 : 40, h: buoy ? 48 : 32, buoy, id: this.serial++ });
      this.next = 1.35 + this.random() * .65;
    }
    for (const o of this.obstacles) {
      o.x -= speed * dt;
      // Forgiving collision box: neither the wave nor the sticker border can hit.
      if (o.x + o.w - 4 > 113 && o.x + 4 < 153 && this.y - 9 > -o.h + 6) this.over = true;
    }
    this.obstacles = this.obstacles.filter(o => o.x + o.w > -30);
  }
}

if (typeof document !== 'undefined') {
  const trigger = document.querySelector('.surf-secret');
  const modal = document.getElementById('surf-game');
  if (trigger && modal) setup(trigger, modal);
}
function setup(trigger, modal) {
  const $ = s => modal.querySelector(s);
  const canvas = $('canvas'), ctx = canvas.getContext('2d');
  if (!ctx) return;
  const play = $('.surf-play'), pause = $('.surf-pause'), close = $('.surf-close');
  const cover = $('.surf-cover'), title = $('.surf-cover h3'), description = $('.surf-description');
  const scoreEl = $('.surf-score'), bestEl = $('.surf-best'), modelEl = $('.surf-model'), notice = $('.surf-notice');
  const thumb = $('.surf-model-photo'), progress = $('.surf-progress span');
  const all = Array.from(document.querySelectorAll('.card'));
  const ordered = ['R19', 'R08', ...all.map(c => c.dataset.code).filter(c => !['R19', 'R08'].includes(c))];
  const models = ordered.map(code => {
    const card = all.find(c => c.dataset.code === code);
    return { name: card.dataset.name, src: card.querySelector('.ph img').getAttribute('src'), code };
  });
  const images = models.map(() => new Image());
  const surfer = new Image(); surfer.src = 'assets/sticker-surfista.png';
  const run = new SurfRun();
  let mode = 'ready', raf = 0, last = 0, accumulator = 0, level = -1, best = 0, savedScroll = 0, previousOverflow = '';
  try { best = Math.max(0, Number(localStorage.getItem('rompiente.surf.best')) || 0); } catch { /* Private mode is supported. */ }
  bestEl.textContent = String(best);
  function levelUpdate() {
    const current = Math.min(models.length - 1, Math.floor(run.score / LEVEL_POINTS));
    if (current !== level) {
      level = current;
      for (const index of [level, Math.min(models.length - 1, level + 1)]) if (!images[index].getAttribute('src')) images[index].src = models[index].src;
      modelEl.textContent = models[level].name; thumb.src = models[level].src;
      thumb.alt = models[level].name;
      notice.textContent = level ? `Nuevo short: ${models[level].name}` : 'Primera ola · Black Coast';
      modal.dataset.level = String(level);
    }
    progress.style.width = `${level === models.length - 1 ? 100 : run.score % LEVEL_POINTS}%`;
  }
  function storeBest() {
    if (run.score > best) { best = run.score; bestEl.textContent = String(best); try { localStorage.setItem('rompiente.surf.best', String(best)); } catch {} }
  }
  function overlay(heading, text, action) { title.textContent = heading; description.textContent = text; play.textContent = action; cover.hidden = false; }
  function start() {
    if (mode !== 'paused') { run.reset(); level = -1; }
    mode = 'playing'; cover.hidden = true; pause.disabled = false; pause.textContent = 'Pausar';
    last = 0; accumulator = 0; levelUpdate(); cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); canvas.focus({ preventScroll: true });
  }
  function suspend() {
    if (mode !== 'playing') return;
    mode = 'paused'; cancelAnimationFrame(raf); last = 0; pause.disabled = true;
    overlay('Tomate un respiro.', `Llevás ${run.score} puntos. Tu ola sigue acá.`, 'Seguir surfeando');
  }
  function finish() { mode = 'over'; pause.disabled = true; storeBest(); overlay('Otra ola te espera.', `${run.score} puntos · ${models[level].name}. Récord: ${best}.`, 'Otra ola'); notice.textContent = `Ola terminada. ${run.score} puntos.`; play.focus({ preventScroll: true }); }
  function frame(now) {
    if (mode !== 'playing' || !modal.open) return;
    if (last) accumulator += Math.min((now - last) / 1000, .08); last = now;
    while (accumulator >= 1 / 120 && !run.over) { run.step(1 / 120); accumulator -= 1 / 120; }
    scoreEl.textContent = String(run.score).padStart(4, '0'); levelUpdate(); draw();
    if (run.over) finish(); else raf = requestAnimationFrame(frame);
  }
  function jump() { if (mode === 'playing') run.jump(); }
  play.addEventListener('click', start); pause.addEventListener('click', suspend);
  canvas.addEventListener('pointerdown', e => { if (e.isPrimary) { e.preventDefault(); jump(); } });
  $('.surf-jump').addEventListener('pointerdown', e => { e.preventDefault(); jump(); });
  $('.surf-jump').addEventListener('click', e => { if (e.detail === 0) jump(); });
  modal.addEventListener('keydown', e => {
    if ([' ', 'ArrowUp'].includes(e.key) && mode === 'playing' && !e.target.closest('button')) { e.preventDefault(); if (!e.repeat) jump(); }
    if (e.code === 'KeyP' && mode === 'playing') { e.preventDefault(); suspend(); }
  });
  close.addEventListener('click', () => modal.close());
  modal.addEventListener('close', () => { cancelAnimationFrame(raf); storeBest(); mode = 'ready'; document.body.style.overflow = previousOverflow; window.scrollTo(0, savedScroll); trigger.focus({ preventScroll: true }); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) suspend(); });
  window.addEventListener('blur', suspend);
  trigger.addEventListener('click', () => {
    savedScroll = window.scrollY; previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden'; modal.showModal();
    run.reset(); level = -1; mode = 'ready'; scoreEl.textContent = '0000'; levelUpdate(); pause.disabled = true;
    overlay('Encontraste la ola secreta.', 'Saltá las rocas y las boyas. Cada 100 puntos, el viejo estrena otro short del club.', 'Entrar al agua');
    document.getElementById('model-reel')?.pause(); draw(); play.focus();
  });
  surfer.addEventListener('load', () => { if (modal.open && mode !== 'playing') draw(); });
  function draw() {
    const w = WIDTH, h = HEIGHT, t = run.time;
    ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#f5eddd'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#ff8050'; ctx.beginPath(); ctx.arc(745, 88, 45, 0, Math.PI * 2); ctx.fill();
    // Distant coastal contours.
    ctx.strokeStyle = '#c8d5cc'; ctx.lineWidth = 2;
    for (let j = 0; j < 3; j++) { ctx.beginPath(); for(let x = 0; x <= w; x += 6) { const y = 215 + j * 22 + Math.sin(x / 95 + t * .25 + j) * 12; if (!x) ctx.moveTo(x,y); else ctx.lineTo(x,y); } ctx.stroke(); }
    ctx.fillStyle = '#093847'; ctx.beginPath(); ctx.moveTo(0, FLOOR);
    for (let x = 0; x <= w; x += 5) ctx.lineTo(x, FLOOR + Math.sin(x / 36 + t * 4) * 4);
    ctx.lineTo(w,h); ctx.lineTo(0,h); ctx.fill();
    ctx.strokeStyle = '#40bac1'; ctx.lineWidth = 3;
    for (let j=0;j<3;j++) { ctx.beginPath(); for(let x=0;x<=w;x+=6){const y=350+j*23+Math.sin(x/40+t*5+j)*5;if(!x)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke(); }
    for(const o of run.obstacles) {
      ctx.save(); ctx.translate(o.x,FLOOR);
      if(o.buoy){ctx.fillStyle='#ff8050';ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(7,-o.h+8);ctx.quadraticCurveTo(13,-o.h-4,19,-o.h+8);ctx.lineTo(26,-8);ctx.closePath();ctx.fill();ctx.fillStyle='#f5eddd';ctx.fillRect(5,-25,17,7);ctx.strokeStyle='#062936';ctx.lineWidth=2;ctx.strokeRect(0,-8,26,5);}
      else{ctx.fillStyle='#667b79';ctx.beginPath();ctx.moveTo(-3,0);ctx.lineTo(5,-21);ctx.lineTo(19,-o.h);ctx.lineTo(32,-24);ctx.lineTo(43,0);ctx.closePath();ctx.fill();ctx.strokeStyle='#062936';ctx.lineWidth=2;ctx.stroke();}
      ctx.restore();
    }
    // Original sticker artwork, with the real product print clipped to its shorts.
    ctx.save(); ctx.translate(53,FLOOR - 144 + run.y); ctx.scale(.47,.47);
    if(surfer.complete && surfer.naturalWidth) {
      ctx.drawImage(surfer,0,0,350,317);
      ctx.save(); ctx.beginPath();ctx.moveTo(166,199);ctx.lineTo(203,190);ctx.lineTo(243,197);ctx.lineTo(248,219);ctx.lineTo(228,245);ctx.lineTo(210,234);ctx.lineTo(198,216);ctx.lineTo(178,235);ctx.lineTo(162,227);ctx.closePath();ctx.clip();
      const cloth=images[Math.max(0,level)];
      if(cloth?.complete && cloth.naturalWidth){ctx.drawImage(cloth,70,110,430,310,155,186,100,65);ctx.fillStyle='#06293620';ctx.fillRect(155,186,100,65);}
      ctx.restore(); ctx.strokeStyle='#062936';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(166,199);ctx.lineTo(203,190);ctx.lineTo(243,197);ctx.lineTo(248,219);ctx.lineTo(228,245);ctx.lineTo(210,234);ctx.lineTo(198,216);ctx.lineTo(178,235);ctx.lineTo(162,227);ctx.closePath();ctx.stroke();
    } else { ctx.fillStyle='#062936';ctx.font='bold 100px sans-serif';ctx.fillText('🏄',40,260); }
    ctx.restore();
    ctx.fillStyle='#062936'; ctx.font='bold 15px sans-serif';ctx.fillText('ROMPIENTE CLUB / SECRET SPOT',28,35);
  }
}
