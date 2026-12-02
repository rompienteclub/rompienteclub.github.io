// The simulation uses a fixed world size so every screen has the same difficulty.
export const WIDTH = 900, HEIGHT = 420, FLOOR = 330;
export const LEVEL_POINTS = 100;
export const modelAtScore = (score, count) => Math.floor(score / LEVEL_POINTS) % count;
// Gameplay needs the flat catalog artwork, even when the shop shows a lifestyle photo.
export function gameTextureSource(card) {
  const views = JSON.parse(card.dataset.views || '[]');
  return views.find(view => view.original)?.src || card.querySelector('.ph img').getAttribute('src');
}
export function gameTextureCrop(image) {
  const x = image.naturalWidth / 568, y = image.naturalHeight / 476;
  return [70 * x, 100 * y, 430 * x, 330 * y];
}
export class SurfRun {
  constructor(random = Math.random) { this.random = random; this.reset(); }
  reset() { this.time = 0; this.score = 0; this.y = 0; this.vy = 0; this.obstacles = []; this.next = 1.8; this.over = false; this.serial = 0; this.distance = 0; this.buffer = 0; }
  // A logarithmic rise keeps accelerating without a terminal speed or sudden jumps.
  get speed() { return 360 + 300 * Math.log1p(this.score / 180); }
  get intensity() { return this.score / (this.score + 750); }
  jump() { if (this.over) return false; if (this.y === 0 && this.vy === 0) { this.vy = -650; this.buffer = 0; return true; } this.buffer = .1; return false; }
  step(dt) {
    if (this.over) return;
    dt = Math.max(0, Math.min(dt, 1 / 30));
    this.time += dt; this.score = Math.floor(this.time * 14);
    const speed = this.speed; this.distance += speed * dt; this.buffer = Math.max(0, this.buffer - dt);
    this.vy += 1800 * dt; this.y += this.vy * dt;
    if (this.y >= 0) { this.y = 0; this.vy = 0; if (this.buffer > 0) this.jump(); }
    this.next -= dt;
    if (this.next <= 0) {
      const buoy = this.random() > .5;
      this.obstacles.push({ x: WIDTH + 40, w: buoy ? 32 : 46 + Math.floor(this.random() * (12 + this.intensity * 18)), h: buoy ? 54 + Math.floor(this.intensity * 12) : 34 + Math.floor(this.random() * (12 + this.intensity * 15)), buoy, id: this.serial++ });
      // Less time between obstacles as the score grows, but always room to land.
      this.next = .82 + .53 * (1 - this.intensity) + this.random() * (.18 + .27 * (1 - this.intensity));
    }
    for (const o of this.obstacles) {
      const previousX = o.x;
      o.x -= speed * dt;
      // Forgiving collision box: neither the wave nor the sticker border can hit.
      if (previousX + o.w - 4 > 113 && o.x + 4 < 153 && this.y - 9 > -o.h + 6) this.over = true;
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
    return { name: card.dataset.name, src: gameTextureSource(card), code };
  });
  const images = models.map(() => new Image());
  const surfer = new Image(); surfer.src = 'assets/sticker-surfista.png';
  const buoyArt = new Image(), rockArt = new Image(); buoyArt.src = 'assets/surf-buoy.webp'; rockArt.src = 'assets/surf-rock.webp';
  const pace = $('.surf-pace');
  const pants = new Path2D('M141 200 Q177 196 222 186 Q239 205 238 221 L216 247 Q193 241 177 232 L173 230 L161 238 L150 239 L146 223 L155 221 Q154 207 141 200 Z');
  // Remove the original costume entirely. New fabric is rendered into this exact hole.
  const clean = document.createElement('canvas'); clean.width=350; clean.height=317; const cleanCtx=clean.getContext('2d');
  function prepareSurfer() { cleanCtx.clearRect(0,0,350,317); cleanCtx.drawImage(surfer,0,0,350,317); cleanCtx.globalCompositeOperation='destination-out'; cleanCtx.fill(pants); cleanCtx.globalCompositeOperation='source-over'; if(modal.open) draw(); }
  surfer.addEventListener('load',prepareSurfer); 
  const run = new SurfRun();
  let mode = 'ready', raf = 0, last = 0, accumulator = 0, level = -1, best = 0, savedScroll = 0, previousOverflow = '';
  for (const image of images) image.addEventListener('load', () => { if (modal.open) draw(); });
  try { best = Math.max(0, Number(localStorage.getItem('rompiente.surf.best')) || 0); } catch { /* Private mode is supported. */ }
  bestEl.textContent = String(best);
  function levelUpdate() {
    const current = modelAtScore(run.score, models.length);
    if (current !== level) {
      level = current;
      for (const index of [level, (level + 1) % models.length]) if (!images[index].getAttribute('src')) images[index].src = models[index].src;
      modelEl.textContent = models[level].name; thumb.src = models[level].src;
      thumb.alt = models[level].name;
      notice.textContent = run.score < LEVEL_POINTS ? 'Primera ola · Black Coast' : `Nuevo short: ${models[level].name} · vuelta ${Math.floor(run.score / (LEVEL_POINTS * models.length)) + 1}`;
      modal.dataset.level = String(level);
    }
    progress.style.width = `${run.score % LEVEL_POINTS}%`;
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
    scoreEl.textContent = String(run.score).padStart(4, '0'); if(pace) pace.textContent = `${(run.speed / 360).toFixed(1)}×`; levelUpdate(); draw();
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
    run.reset(); if(surfer.complete && surfer.naturalWidth) prepareSurfer(); if(pace) pace.textContent='1.0×'; level = -1; mode = 'ready'; scoreEl.textContent = '0000'; levelUpdate(); pause.disabled = true;
    overlay('Encontraste la ola secreta.', 'Saltá las rocas y las boyas. Cada 100 puntos, otro short. El mar acelera y los obstáculos se acercan.', 'Entrar al agua');
    document.getElementById('model-reel')?.pause(); draw(); play.focus();
  });
  surfer.addEventListener('load', () => { if (modal.open && mode !== 'playing') draw(); });
  function draw() {
    const w=WIDTH,h=HEIGHT,t=run.time,d=run.distance;
    const sky=ctx.createLinearGradient(0,0,0,FLOOR);sky.addColorStop(0,'#f5eddd');sky.addColorStop(1,'#d5e7df');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    ctx.fillStyle='#ff8050';ctx.beginPath();ctx.arc(745,88,42,0,Math.PI*2);ctx.fill();
    for(let j=0;j<3;j++){ctx.strokeStyle=['#8cb5b480','#709e9e70','#4b898b70'][j];ctx.lineWidth=2;ctx.beginPath();for(let x=0;x<=w;x+=5){const y=235+j*26+Math.sin(x/100+d*.0008+j)*7;if(!x)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}
    const water=ctx.createLinearGradient(0,FLOOR-20,0,h);water.addColorStop(0,'#287e87');water.addColorStop(.35,'#125567');water.addColorStop(1,'#062c42');ctx.fillStyle=water;ctx.fillRect(0,FLOOR-5,w,h-FLOOR+5);
    for(let j=0;j<12;j++){ctx.strokeStyle=j%3===0?'#bfe9df65':'#42a8ac55';ctx.lineWidth=j%3===0?1.5:1;ctx.beginPath();for(let x=0;x<=w;x+=6){const y=FLOOR+3+j*7+Math.sin((x+d*(.5+j*.07))/35+j)*2;if(!x)ctx.moveTo(x,y);else ctx.lineTo(x,y);}ctx.stroke();}
    for(const o of run.obstacles) drawObstacle(o,t);
    // Board and surfer move without carrying a flying wave behind them.
    ctx.save();ctx.translate(43,FLOOR-156+run.y);ctx.scale(.52,.52);
    ctx.save(); const body=new Path2D('M112 82 Q153 60 193 84 L212 129 L215 140 L270 151 L295 169 L300 180 L283 188 L263 176 L238 166 L225 161 L235 190 L242 219 L229 246 L211 250 L220 264 L213 274 L177 279 L171 269 L180 258 L179 240 L160 236 L149 231 L150 261 L142 269 L102 270 L98 260 L128 252 L128 224 L135 211 L145 206 L140 198 L114 193 L94 197 L69 205 L40 204 L34 191 L43 179 L82 169 L111 155 L99 147 L91 151 L88 136 L103 115 L104 94 Z');
    const board=new Path2D('M70 280 Q140 253 313 247 Q339 245 331 262 Q242 294 105 303 Q64 301 70 280 Z');ctx.clip(body);if(clean.width&&surfer.complete&&surfer.naturalWidth)ctx.drawImage(clean,0,0);ctx.restore();
    ctx.save();ctx.clip(board);if(surfer.complete&&surfer.naturalWidth)ctx.drawImage(clean,0,0);ctx.restore();
    ctx.save();ctx.clip(pants);ctx.fillStyle='#16262e';ctx.fillRect(135,180,110,75);const cloth=images[Math.max(0,level)];if(cloth?.complete&&cloth.naturalWidth)ctx.drawImage(cloth,...gameTextureCrop(cloth),136,181,108,70);const shade=ctx.createLinearGradient(140,190,235,245);shade.addColorStop(0,'#ffffff20');shade.addColorStop(.5,'#00000000');shade.addColorStop(1,'#001b2b60');ctx.fillStyle=shade;ctx.fillRect(135,180,110,75);ctx.restore();
    ctx.strokeStyle='#062936';ctx.lineWidth=3;ctx.stroke(pants);ctx.beginPath();ctx.moveTo(192,195);ctx.quadraticCurveTo(188,212,179,231);ctx.stroke();ctx.lineWidth=1;ctx.strokeStyle='#f5eddd99';ctx.beginPath();ctx.moveTo(146,202);ctx.quadraticCurveTo(181,201,222,190);ctx.stroke();ctx.restore();
    // Spray from the rail stays at sea level; jump spray falls away below the board.
    ctx.fillStyle='#d7f8ef';for(let i=0;i<10;i++){const phase=(t*4+i*.19)%1;const x=87-phase*(48+run.speed*.035);const y=FLOOR+4-Math.sin(phase*Math.PI)*12;ctx.globalAlpha=1-phase;ctx.beginPath();ctx.ellipse(x,y,2.3,1.2,0,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
    ctx.fillStyle='#062936';ctx.font='bold 14px sans-serif';ctx.fillText('ROMPIENTE CLUB / SECRET SPOT',28,35);
  }
  function drawObstacle(o,t){
    const cx=o.x+o.w/2, bob=o.buoy?Math.sin(t*3+o.id)*1.8:0, art=o.buoy?buoyArt:rockArt;
    ctx.save();ctx.fillStyle='#031f3699';ctx.beginPath();ctx.ellipse(cx,FLOOR+8,o.w*.8,4,0,0,Math.PI*2);ctx.fill();
    if(art.complete&&art.naturalWidth){
      // Reflection is clipped below the water and the lower part is submerged.
      ctx.save();ctx.beginPath();ctx.rect(o.x-8,FLOOR+5,o.w+16,50);ctx.clip();ctx.globalAlpha=.14;ctx.translate(0,2*(FLOOR+10));ctx.scale(1,-1);ctx.drawImage(art,o.x-5,FLOOR-o.h+bob,o.w+10,o.h+17);ctx.restore();
      ctx.save();ctx.translate(cx,FLOOR+10+bob);ctx.rotate(o.buoy?Math.sin(t*2+o.id)*.025:0);ctx.beginPath();ctx.rect(-o.w,-o.h-20,o.w*2,o.h+10-bob);ctx.clip();ctx.drawImage(art,-o.w/2-5,-o.h-10,o.w+10,o.h+27);ctx.restore();
    }
    // Foreground ripples occlude the object's base, anchoring it in the sea.
    ctx.fillStyle='#247984';ctx.beginPath();ctx.ellipse(cx,FLOOR+10,o.w*.58,3,0,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle='#ddf9efcc';ctx.lineWidth=1.5;ctx.beginPath();ctx.ellipse(cx,FLOOR+7,o.w*.72+Math.sin(t*3)*2,3.5,0,.1,Math.PI*.95);ctx.stroke();ctx.strokeStyle='#93d6d3aa';ctx.beginPath();ctx.ellipse(cx-3,FLOOR+13,o.w*.9,4,0,0,Math.PI);ctx.stroke();ctx.restore();
  }
}
