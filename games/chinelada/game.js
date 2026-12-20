/* CHINELADA! Roach Smash - vanilla JS + Canvas + WebAudio. No external dependencies. */
(() => {
'use strict';

/* ---------- Config (edit before publishing) ---------- */
const CONFIG = {
  // share URL: current page (works on GitHub Pages)
  GAME_URL: '',
  SUPPORT_URL: '',
  LIVES: 5,
  STORAGE_PREFIX: 'chinelada.'
};

/* ---------- Storage helpers ---------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem(CONFIG.STORAGE_PREFIX + k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(CONFIG.STORAGE_PREFIX + k, String(v)); } catch (e) { /* ignore */ } }
};

/* ---------- i18n ---------- */
const I18N = {
  en: { sub: 'Roach Smash', howto: 'Tap the roaches before they eat the cake! Build combos. Do NOT squash the ladybugs.',
    play: 'PLAY', best: 'Best', score: 'Score', gameover: 'THE CAKE IS GONE!', again: 'PLAY AGAIN', share: 'SHARE',
    support: '', newbest: 'NEW BEST!', paused: 'PAUSED', resume: 'RESUME', menu: 'MENU',
    copied: 'Copied!', wave: 'SWARM!', supreme: 'SUPREME SMACK!', oops: 'Oops, ladybug!',
    share_txt: (s) => `I smashed ${s} points in CHINELADA! Roach Smash. Can you beat me? ${CONFIG.GAME_URL || location.href.split('#')[0]}` },
  pt: { sub: 'Esmaga-Baratas', howto: 'Toque nas baratas antes que comam o bolo! Faça combos. NÃO esmague as joaninhas.',
    play: 'JOGAR', best: 'Recorde', score: 'Pontos', gameover: 'O BOLO ACABOU!', again: 'JOGAR DE NOVO', share: 'COMPARTILHAR',
    support: '', newbest: 'NOVO RECORDE!', paused: 'PAUSADO', resume: 'CONTINUAR', menu: 'MENU',
    copied: 'Copiado!', wave: 'ENXAME!', supreme: 'CHINELADA SUPREMA!', oops: 'Ops, joaninha!',
    share_txt: (s) => `Fiz ${s} pontos no CHINELADA! Esmaga-Baratas. Consegue me superar? ${CONFIG.GAME_URL || location.href.split('#')[0]}` }
};
let lang = store.get('lang', null) || (/^pt/i.test(navigator.language || '') ? 'pt' : 'en');
const T = (k) => I18N[lang][k];
function applyLang() {
  document.documentElement.lang = lang === 'pt' ? 'pt-BR' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = T(el.dataset.i18n); });
}

/* ---------- DOM ---------- */
const $ = (id) => document.getElementById(id);
const canvas = $('c'), ctx = canvas.getContext('2d');
const elTitle = $('title'), elOver = $('over'), elPause = $('pause');


/* ---------- State ---------- */
let W = 0, H = 0, S = 1, dpr = 1, cx = 0, cy = 0, cakeR = 40;
let state = 'title'; // title | play | pause | over
let best = parseInt(store.get('best', '0'), 10) || 0;
let score = 0, lives = CONFIG.LIVES, combo = 0, elapsed = 0, spawnT = 0, waveT = 30, goldenCd = 22;
let roaches = [], parts = [], decals = [], slippers = [];
let shake = 0, flash = 0, flashCol = '#f00', banner = null, timeScale = 1, biteAnim = 0, overT = 0;
let floorCanvas = null, attract = true, attractT = 0, now = 0;
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];

/* ---------- Audio ---------- */
let AC = null, master = null, musicGain = null, noiseBuf = null;
let muted = store.get('muted', '0') === '1';
let nextNote = 0, noteStep = 0;
function ensureAudio() {
  if (!AC) {
    try {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      master = AC.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(AC.destination);
      musicGain = AC.createGain(); musicGain.gain.value = 0.35; musicGain.connect(master);
      noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { AC = null; }
  }
  if (AC && AC.state === 'suspended') AC.resume();
}
function tone(f, dur, type = 'sine', vol = 0.4, slide = 0, when = 0, dest = null) {
  if (!AC || attract) return;
  const t = AC.currentTime + when, o = AC.createOscillator(), g = AC.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f + slide), t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(dest || master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol = 0.4, freq = 2000, when = 0, dest = null, q = 0.7) {
  if (!AC || !noiseBuf || attract) return;
  const t = AC.currentTime + when, s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(dest || master); s.start(t); s.stop(t + dur + 0.02);
}
const sfx = {
  smack(p = 1) { noise(0.09, 0.9, 1500 * p); tone(150 * p, 0.14, 'sine', 0.8, -90); tone(900 * p, 0.05, 'square', 0.12, -400); },
  splat() { noise(0.12, 0.5, 700); tone(260, 0.1, 'triangle', 0.3, -150); },
  miss() { noise(0.07, 0.35, 600); tone(110, 0.1, 'sine', 0.4, -40); },
  hurt() { tone(220, 0.3, 'sawtooth', 0.35, -150); noise(0.2, 0.5, 400); },
  bite() { tone(330, 0.45, 'sawtooth', 0.4, -250); tone(165, 0.5, 'square', 0.25, -100, 0.05); noise(0.25, 0.6, 500); },
  combo(n) { tone(440 * Math.pow(1.122, Math.min(n, 8)), 0.12, 'square', 0.15, 0, 0); tone(660 * Math.pow(1.122, Math.min(n, 8)), 0.14, 'square', 0.13, 0, 0.07); },
  golden() { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.25, 'triangle', 0.35, 0, i * 0.06)); noise(0.4, 0.7, 900); },
  over() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.4, -30, i * 0.18)); },
  wave() { tone(180, 0.35, 'sawtooth', 0.25, 60); tone(240, 0.35, 'sawtooth', 0.2, 80, 0.2); },
  click() { tone(660, 0.07, 'square', 0.18, 200); }
};
function musicTick() {
  if (!AC || muted || state !== 'play') return;
  const bpm = Math.min(170, 104 + elapsed * 0.55), step = 60 / bpm / 2;
  if (nextNote < AC.currentTime) nextNote = AC.currentTime + 0.05;
  const bass = [55, 0, 55, 0, 65.4, 0, 55, 82.4, 55, 0, 55, 0, 73.4, 0, 65.4, 49];
  const lead = [0, 0, 440, 0, 0, 523.3, 0, 0, 0, 0, 587.3, 0, 523.3, 0, 440, 0];
  while (nextNote < AC.currentTime + 0.18) {
    const w = nextNote - AC.currentTime, i = noteStep % 16;
    if (bass[i]) tone(bass[i], step * 0.9, 'triangle', 0.55, 0, w, musicGain);
    if (elapsed > 15 && lead[i]) tone(lead[i], step * 0.6, 'square', 0.08, 0, w, musicGain);
    if (i % 2 === 0) noise(0.04, 0.18, 7000, w, musicGain, 1.5);
    nextNote += step; noteStep++;
  }
}
function setMuted(m) {
  muted = m; store.set('muted', m ? '1' : '0');
  if (master) master.gain.value = m ? 0 : 0.8;
  $('icoOn').style.display = m ? 'none' : ''; $('icoOff').style.display = m ? '' : 'none';
}

/* ---------- Layout ---------- */
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = window.innerWidth || 800; H = window.innerHeight || 600;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  S = Math.max(0.8, Math.min(1.5, Math.min(W, H) / 520));
  cx = W / 2; cy = H / 2 + 8 * S; cakeR = 44 * S;
  buildFloor();
}
function buildFloor() {
  floorCanvas = document.createElement('canvas');
  floorCanvas.width = canvas.width; floorCanvas.height = canvas.height;
  const f = floorCanvas.getContext('2d'); f.scale(dpr, dpr);
  const ts = 78 * S;
  f.fillStyle = '#e9d9b4'; f.fillRect(0, 0, W, H);
  for (let y = -ts; y < H + ts; y += ts) for (let x = -ts; x < W + ts; x += ts) {
    const ix = Math.round((x - cx) / ts), iy = Math.round((y - cy) / ts);
    f.fillStyle = (ix + iy) % 2 === 0 ? '#f2e4c1' : '#d9c79c';
    f.fillRect(cx + ix * ts - ts / 2, cy + iy * ts - ts / 2, ts, ts);
  }
  f.strokeStyle = 'rgba(90,60,30,.25)'; f.lineWidth = 2;
  for (let x = cx - Math.ceil(cx / ts) * ts - ts / 2; x < W + ts; x += ts) { f.beginPath(); f.moveTo(x, 0); f.lineTo(x, H); f.stroke(); }
  for (let y = cy - Math.ceil(cy / ts) * ts - ts / 2; y < H + ts; y += ts) { f.beginPath(); f.moveTo(0, y); f.lineTo(W, y); f.stroke(); }
  const g = f.createRadialGradient(cx, cy, Math.min(W, H) * 0.25, cx, cy, Math.hypot(W, H) * 0.55);
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,15,50,.62)');
  f.fillStyle = g; f.fillRect(0, 0, W, H);
}

/* ---------- Roach types ---------- */
const TYPES = {
  normal: { r: 16, hp: 1, sp: 1.0, pts: 1, body: '#7b4a22', dark: '#4a2a10', leg: '#3a1f0c' },
  fast:   { r: 12, hp: 1, sp: 1.9, pts: 2, body: '#a23a1a', dark: '#6b1f0a', leg: '#4a1608' },
  tank:   { r: 25, hp: 2, sp: 0.62, pts: 3, body: '#4b3a2e', dark: '#271a12', leg: '#1d130c' },
  golden: { r: 17, hp: 1, sp: 1.25, pts: 5, body: '#ffd23f', dark: '#c98a00', leg: '#a46d00' },
  lady:   { r: 12, hp: 1, sp: 0.85, pts: 0, body: '#e63946', dark: '#111', leg: '#111' }
};
function spawnRoach(type, ang, distOverride) {
  const ty = TYPES[type], a = ang === undefined ? Math.random() * TAU : ang, mg = 30 * S;
  const ex = Math.abs(Math.cos(a)) > 1e-6 ? (W / 2 + mg) / Math.abs(Math.cos(a)) : 1e9, ey = Math.abs(Math.sin(a)) > 1e-6 ? (H / 2 + mg) / Math.abs(Math.sin(a)) : 1e9;
  const R = distOverride || Math.min(ex, ey);
  const o = { type, x: cx + Math.cos(a) * R, y: cy + Math.sin(a) * R, r: ty.r * S, hp: ty.hp,
    spd: 1, ang: 0, phase: Math.random() * 10, wob: rnd(0.6, 2.2), wobOff: Math.random() * 10, wobAmp: rnd(0.12, 0.45),
    age: 0, hitFlash: 0, vx: 0, vy: 0, knock: 0 };
  if (type === 'lady') {
    const a2 = a + Math.PI + rnd(-0.7, 0.7), tx = cx + Math.cos(a2) * R * 0.9 + rnd(-60, 60) * S, ty2 = cy + Math.sin(a2) * R * 0.9 + rnd(-60, 60) * S;
    // aim to pass near but not through the cake: offset the target laterally
    const dx = tx - o.x, dy = ty2 - o.y, L = Math.hypot(dx, dy) || 1;
    o.vx = dx / L; o.vy = dy / L; o.ang = Math.atan2(dy, dx);
  } else o.ang = Math.atan2(cy - o.y, cx - o.x);
  roaches.push(o); return o;
}
function baseSpeed() { return (52 + 95 * (1 - Math.exp(-elapsed / 75))) * S; }
function spawnInterval() { return 0.3 + 0.95 * Math.exp(-elapsed / 42); }
function pickType() {
  const r = Math.random();
  if (elapsed > 7 && r < 0.07) return 'lady';
  if (elapsed > goldenCd && r < 0.13) { goldenCd = elapsed + rnd(25, 40); return 'golden'; }
  if (elapsed > 25 && r < 0.26) return 'tank';
  if (elapsed > 12 && r < 0.46) return 'fast';
  return 'normal';
}
function spawnWave() {
  setBanner(T('wave'), '#ff5a36'); sfx.wave(); shake = Math.max(shake, 6);
  const a0 = Math.random() * TAU, n = Math.min(14, 5 + Math.floor(elapsed / 25));
  for (let i = 0; i < n; i++) spawnRoach(Math.random() < 0.35 && elapsed > 20 ? 'fast' : 'normal', a0 + rnd(-0.55, 0.55), undefined);
}

/* ---------- Effects ---------- */
function setBanner(text, col) { banner = { text, col, t: 0 }; }
function addText(x, y, text, col, size = 26, life = 0.8) {
  parts.push({ k: 'text', x, y, vx: 0, vy: -60 * S, life, max: life, text, col, size: size * S });
}
function burst(x, y, n, cols, spd = 260, size = 7) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, v = rnd(0.25, 1) * spd * S;
    parts.push({ k: 'blob', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.35, 0.8), max: 0.8, size: rnd(0.4, 1) * size * S, col: pick(cols), g: 380 * S });
  }
}
function addDecal(x, y, r, col) {
  const blobs = []; for (let i = 0; i < 7; i++) { const a = Math.random() * TAU, d = rnd(0.2, 1.1) * r; blobs.push([Math.cos(a) * d, Math.sin(a) * d, rnd(0.18, 0.5) * r]); }
  decals.push({ x, y, col, blobs, life: 7, max: 7 }); if (decals.length > 30) decals.shift();
}
function vibrate(ms) { if (attract) return; try { navigator.vibrate && navigator.vibrate(ms); } catch (e) { /* ignore */ } }

/* ---------- Game flow ---------- */
function resetWorld() { roaches = []; parts = []; decals = []; slippers = []; shake = 0; flash = 0; banner = null; timeScale = 1; spawnT = 0.4; }
function startGame() {
  ensureAudio();
  resetWorld(); attract = false; state = 'play'; sfx.click();
  score = 0; lives = CONFIG.LIVES; combo = 0; elapsed = 0; waveT = 28; goldenCd = 22; noteStep = 0; nextNote = 0;
  elTitle.classList.add('hidden'); elOver.classList.add('hidden'); elPause.classList.add('hidden');
  $('btnPause').style.visibility = 'visible';
}
function toMenu() {
  resetWorld(); attract = true; state = 'title'; attractT = 0;
  elOver.classList.add('hidden'); elPause.classList.add('hidden'); elTitle.classList.remove('hidden');
  $('titleBest').textContent = best; $('btnPause').style.visibility = 'hidden';
}
function pauseGame() { if (state !== 'play') return; state = 'pause'; elPause.classList.remove('hidden'); }
function resumeGame() { if (state !== 'pause') return; state = 'play'; elPause.classList.add('hidden'); nextNote = 0; ensureAudio(); }
function gameOver() {
  state = 'over'; overT = 0; timeScale = 0.25; sfx.over(); vibrate(200); shake = 18;
  const isBest = score > best; if (isBest) { best = score; store.set('best', best); }
  $('finalScore').textContent = score; $('finalBest').textContent = best;
  $('newBest').classList.toggle('hidden', !isBest); $('btnPause').style.visibility = 'hidden';
}

function smackAt(x, y) {
  if (state !== 'play') return;
  const pad = 24 * S; let best_ = null, bd = 1e9;
  for (const r of roaches) { const d = Math.hypot(r.x - x, r.y - y) - r.r; if (d < pad && d < bd) { bd = d; best_ = r; } }
  slippers.push({ x, y, t: 0, rot: rnd(-0.5, 0.5) });
  if (!best_) { // miss
    if (combo > 0) addText(x, y - 20 * S, 'miss', '#fff', 20, 0.5);
    combo = 0; sfx.miss(); shake = Math.max(shake, 2); burst(x, y, 4, ['#fff', '#ddd'], 120, 4); return;
  }
  hitRoach(best_, x, y);
}
function hitRoach(r, x, y) {
  const ty = TYPES[r.type];
  if (r.type === 'lady') {
    removeRoach(r); score = Math.max(0, score - 5); combo = 0; flash = 0.35; flashCol = '#ffffff';
    burst(r.x, r.y, 14, ['#e63946', '#111', '#fff'], 280); addText(r.x, r.y - 10, T('oops') + ' -5', '#ff4d6d', 26, 1.1);
    sfx.hurt(); shake = Math.max(shake, 8); vibrate(60); return;
  }
  r.hp--;
  if (r.hp > 0) { // tank survives first hit
    r.hitFlash = 0.2; r.knock = 0.35; r.spd = 1.5; burst(r.x, r.y, 8, ['#fff', ty.body], 200); sfx.smack(0.7); shake = Math.max(shake, 7); addText(r.x, r.y - r.r, 'CLONK!', '#fff', 22, 0.6); vibrate(25); return;
  }
  combo++;
  const mult = Math.min(6, 1 + Math.floor(combo / 5)), pts = ty.pts * mult;
  if (!attract) score += pts;
  removeRoach(r); addDecal(r.x, r.y, r.r * 1.6, r.type === 'golden' ? '#e6b800' : '#9bbf2a');
  burst(r.x, r.y, 12 + (r.type === 'tank' ? 8 : 0), r.type === 'golden' ? ['#ffd23f', '#fff6b0', '#ff9f1c'] : ['#9bbf2a', '#c7e04b', '#5c3a1a', '#f4f1a0'], 300);
  addText(r.x, r.y - r.r, '+' + pts, mult > 1 ? '#ffd23f' : '#fff', 22 + mult * 2, 0.7);
  if (!attract) shake = Math.max(shake, 3 + mult * 0.7); sfx.smack(1 + Math.min(combo, 10) * 0.025); sfx.splat(); vibrate(15);
  if (combo > 0 && combo % 5 === 0) { sfx.combo(combo / 5); addText(cx, cy - cakeR - 40 * S, 'COMBO x' + mult + '!', '#ffd23f', 34, 0.9); }
  if (r.type === 'golden') {
    sfx.golden(); setBanner(T('supreme'), '#ffd23f'); flash = 0.5; flashCol = '#ffe680'; shake = 16; timeScale = 0.4;
    slippers.push({ x: cx, y: cy, t: -0.05, rot: 0, ring: true });
    for (const o of roaches.slice()) {
      if (o.type === 'lady' || o === r) continue;
      if (!attract) score += TYPES[o.type].pts;
      addDecal(o.x, o.y, o.r * 1.5, '#9bbf2a'); burst(o.x, o.y, 8, ['#9bbf2a', '#c7e04b', '#ffd23f'], 260); removeRoach(o);
    }
  }
}
function removeRoach(r) { const i = roaches.indexOf(r); if (i >= 0) roaches.splice(i, 1); }
function biteCake(r) {
  removeRoach(r);
  if (attract) return;
  lives--; combo = 0; biteAnim = 0.5; shake = 14; flash = 0.45; flashCol = '#ff2b2b';
  burst(cx, cy, 16, ['#ff8fab', '#f6d6a8', '#fff'], 280); addText(cx, cy - cakeR - 20 * S, '-1', '#ff4d6d', 40, 0.9);
  sfx.bite(); vibrate(120);
  if (lives <= 0) gameOver();
}

/* ---------- Update ---------- */
function update(rdt) {
  const dt = rdt * timeScale;
  if (timeScale < 1 && state !== 'over') timeScale = Math.min(1, timeScale + rdt * 2);
  now += dt;
  if (state === 'play') {
    elapsed += dt; musicTick();
    spawnT -= dt; waveT -= dt;
    if (spawnT <= 0) { spawnT = spawnInterval() * rnd(0.7, 1.3); spawnRoach(pickType()); }
    if (waveT <= 0) { waveT = Math.max(16, 30 - elapsed / 20); spawnWave(); }
  } else if (attract) {
    attractT += dt; spawnT -= dt;
    if (spawnT <= 0 && roaches.length < 9) { spawnT = rnd(0.5, 1.1); spawnRoach(Math.random() < 0.25 ? 'fast' : (Math.random() < 0.1 ? 'tank' : 'normal')); }
  }
  if (state === 'over') { overT += rdt; if (overT > 0.9 && elOver.classList.contains('hidden')) elOver.classList.remove('hidden'); }

  const bs = baseSpeed();
  for (const r of roaches.slice()) {
    r.age += dt; r.phase += dt * 14; r.hitFlash = Math.max(0, r.hitFlash - dt);
    if (r.type === 'lady') {
      r.x += r.vx * bs * 0.9 * dt; r.y += r.vy * bs * 0.9 * dt;
      if (r.age > 1 && (r.x < -70 * S || r.x > W + 70 * S || r.y < -70 * S || r.y > H + 70 * S)) removeRoach(r);
      continue;
    }
    const dx = cx - r.x, dy = cy - r.y, d = Math.hypot(dx, dy);
    const desired = Math.atan2(dy, dx), wob = Math.sin(r.age * r.wob + r.wobOff) * r.wobAmp * Math.min(1, d / (160 * S));
    r.ang = desired + wob;
    let sp = bs * TYPES[r.type].sp * (attract ? 0.8 : 1) * r.spd;
    if (r.knock > 0) { r.knock -= dt; sp = -sp * 1.4; }
    r.x += Math.cos(r.ang) * sp * dt; r.y += Math.sin(r.ang) * sp * dt;
    if (attract && d < 190 * S && state === 'title') { hitRoach(r, r.x, r.y); slippers.push({ x: r.x, y: r.y, t: 0, rot: rnd(-0.5, 0.5) }); continue; }
    if (d < cakeR * 0.9 && state !== 'over') biteCake(r);
  }
  for (const p of parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.g) p.vy += p.g * dt; }
  parts = parts.filter(p => p.life > 0);
  for (const d of decals) d.life -= dt; decals = decals.filter(d => d.life > 0);
  for (const s of slippers) s.t += dt; slippers = slippers.filter(s => s.t < 0.4);
  shake = Math.max(0, shake - rdt * 40); flash = Math.max(0, flash - rdt * 1.6); biteAnim = Math.max(0, biteAnim - rdt);
  if (banner) { banner.t += rdt; if (banner.t > 1.6) banner = null; }
}

/* ---------- Drawing ---------- */
function ell(x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); }
function drawCake() {
  const wob = biteAnim > 0 ? Math.sin(biteAnim * 50) * 4 * S * (biteAnim / 0.5) : 0;
  ctx.save(); ctx.translate(cx + wob, cy);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(4 * S, 8 * S, cakeR * 1.4, cakeR * 1.25); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.strokeStyle = '#cfd8dc'; ctx.lineWidth = 3 * S; ctx.beginPath(); ctx.arc(0, 0, cakeR * 1.3, 0, TAU); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#e3eaee'; ctx.beginPath(); ctx.arc(0, 0, cakeR * 1.12, 0, TAU); ctx.stroke();
  const total = CONFIG.LIVES, n = attract ? total : Math.max(0, lives);
  for (let i = 0; i < total; i++) {
    const a0 = -Math.PI / 2 + i * TAU / total, a1 = a0 + TAU / total;
    if (i >= n) { // crumbs where wedge was eaten
      ctx.fillStyle = '#d9a066'; for (let k = 0; k < 4; k++) { const a = rnd(a0, a1) * 0 + (a0 + a1) / 2 + Math.sin(i * 7 + k * 3) * 0.3, d = cakeR * (0.35 + 0.2 * k); ctx.beginPath(); ctx.arc(Math.cos(a) * d, Math.sin(a) * d, 2.2 * S, 0, TAU); ctx.fill(); }
      continue;
    }
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, cakeR, a0, a1); ctx.closePath();
    ctx.fillStyle = '#d99a52'; ctx.fill(); ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 2 * S; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, cakeR * 0.86, a0 + 0.02, a1 - 0.02); ctx.closePath();
    ctx.fillStyle = i % 2 ? '#ff9ec0' : '#ffb3cd'; ctx.fill();
    const am = (a0 + a1) / 2; ctx.fillStyle = '#d61f3d'; ctx.beginPath(); ctx.arc(Math.cos(am) * cakeR * 0.55, Math.sin(am) * cakeR * 0.55, 4.2 * S, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.7)'; ctx.beginPath(); ctx.arc(Math.cos(am) * cakeR * 0.55 - 1.2 * S, Math.sin(am) * cakeR * 0.55 - 1.4 * S, 1.3 * S, 0, TAU); ctx.fill();
  }
  ctx.restore();
}
function drawRoach(r) {
  const ty = TYPES[r.type], s = r.r;
  ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.ang);
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ell(2 * S, 3 * S, s * 1.1, s * 0.75); ctx.fill();
  if (r.type === 'lady') {
    ctx.fillStyle = '#111'; ell(s * 0.85, 0, s * 0.4, s * 0.38); ctx.fill();
    ctx.fillStyle = ty.body; ell(0, 0, s, s * 0.95); ctx.fill();
    ctx.strokeStyle = '#111'; ctx.lineWidth = 2 * S; ctx.beginPath(); ctx.moveTo(s * 0.55, 0); ctx.lineTo(-s, 0); ctx.stroke();
    ctx.fillStyle = '#111'; for (const [px, py] of [[-0.1, -0.5], [-0.1, 0.5], [-0.6, -0.4], [-0.6, 0.4], [0.3, -0.25], [0.3, 0.25]]) { ctx.beginPath(); ctx.arc(px * s, py * s, s * 0.17, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ell(0.1 * s, -0.55 * s, s * 0.3, s * 0.12); ctx.fill();
    ctx.restore(); return;
  }
  ctx.strokeStyle = ty.leg; ctx.lineWidth = Math.max(1.6, s * 0.11); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) for (const side of [-1, 1]) {
    const bx = (0.4 - i * 0.55) * s, sw = Math.sin(r.phase + i * 2.1 + (side > 0 ? Math.PI : 0)) * s * 0.35;
    ctx.beginPath(); ctx.moveTo(bx, side * s * 0.3); ctx.lineTo(bx + sw + (1 - i) * s * 0.25, side * s * 0.85); ctx.lineTo(bx + sw * 1.3 + (1 - i) * s * 0.55, side * s * 1.2); ctx.stroke();
  }
  ctx.lineWidth = Math.max(1, s * 0.07);
  for (const side of [-1, 1]) { const w = Math.sin(r.phase * 0.5 + side) * s * 0.2; ctx.beginPath(); ctx.moveTo(s * 0.9, side * s * 0.15); ctx.quadraticCurveTo(s * 1.5, side * s * 0.3 + w, s * 1.9, side * s * 0.9 + w); ctx.stroke(); }
  const flashing = r.hitFlash > 0;
  ctx.fillStyle = flashing ? '#fff' : ty.dark; ell(s * 0.85, 0, s * 0.38, s * 0.34); ctx.fill();
  ctx.fillStyle = flashing ? '#fff' : ty.body; ell(0, 0, s * 1.0, s * 0.64); ctx.fill();
  ctx.strokeStyle = ty.dark; ctx.lineWidth = Math.max(1, s * 0.07); ctx.beginPath(); ctx.moveTo(s * 0.45, 0); ctx.lineTo(-s * 0.95, 0); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.35)'; ell(-s * 0.1, -s * 0.28, s * 0.55, s * 0.13); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(s * 1.0, -s * 0.15, s * 0.1, 0, TAU); ctx.arc(s * 1.0, s * 0.15, s * 0.1, 0, TAU); ctx.fill();
  ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(s * 1.03, -s * 0.15, s * 0.05, 0, TAU); ctx.arc(s * 1.03, s * 0.15, s * 0.05, 0, TAU); ctx.fill();
  if (r.type === 'golden') { ctx.strokeStyle = 'rgba(255,255,200,' + (0.5 + 0.5 * Math.sin(now * 12)) + ')'; ctx.lineWidth = 3 * S; ell(0, 0, s * 1.35, s * 0.95); ctx.stroke(); }
  if (r.type === 'tank' && r.hp > 1) { ctx.strokeStyle = 'rgba(255,255,255,.4)'; ctx.lineWidth = 2 * S; ctx.beginPath(); ctx.arc(0, 0, s * 1.15, 0, TAU); ctx.stroke(); }
  ctx.restore();
}
function drawSlipper(sl) {
  const t = sl.t; if (t < 0) return;
  if (sl.ring) { const k = t / 0.4; ctx.strokeStyle = `rgba(255,230,120,${1 - k})`; ctx.lineWidth = 10 * S * (1 - k) + 2; ctx.beginPath(); ctx.arc(sl.x, sl.y, k * Math.hypot(W, H) * 0.6, 0, TAU); ctx.stroke(); return; }
  const k = Math.min(1, t / 0.07), sc = (1 + 0.9 * (1 - k)) * S, alpha = t < 0.2 ? 1 : 1 - (t - 0.2) / 0.2;
  ctx.save(); ctx.translate(sl.x, sl.y); ctx.rotate(sl.rot - 0.5); ctx.scale(sc, sc); ctx.globalAlpha = Math.max(0, alpha);
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ell(5, 7, 24, 40); ctx.fill();
  ctx.fillStyle = '#ff5a36'; ctx.beginPath(); ctx.moveTo(0, -42); ctx.bezierCurveTo(24, -42, 28, -6, 22, 18); ctx.bezierCurveTo(18, 40, 8, 44, 0, 44); ctx.bezierCurveTo(-8, 44, -18, 40, -22, 18); ctx.bezierCurveTo(-28, -6, -24, -42, 0, -42); ctx.fill();
  ctx.strokeStyle = '#a82e12'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#ffd0b8'; ctx.beginPath(); ctx.moveTo(0, -34); ctx.bezierCurveTo(17, -34, 20, -4, 15, 16); ctx.bezierCurveTo(12, 33, 6, 36, 0, 36); ctx.bezierCurveTo(-6, 36, -12, 33, -15, 16); ctx.bezierCurveTo(-20, -4, -17, -34, 0, -34); ctx.fill();
  ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-16, 6); ctx.lineTo(0, -22); ctx.lineTo(16, 6); ctx.moveTo(0, -22); ctx.lineTo(0, -34); ctx.stroke();
  ctx.fillStyle = '#e4572e'; ctx.beginPath(); ctx.arc(0, -22, 5, 0, TAU); ctx.fill();
  ctx.restore();
  if (t < 0.15) { ctx.strokeStyle = `rgba(255,255,255,${0.9 - t * 6})`; ctx.lineWidth = 4 * S; ctx.beginPath(); ctx.arc(sl.x, sl.y, (16 + t * 320) * S, 0, TAU); ctx.stroke(); }
}
function drawText(text, x, y, size, col, align = 'center', stroke = '#2b1d3a') {
  ctx.font = `900 ${size}px "Trebuchet MS","Segoe UI",system-ui,sans-serif`; ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.lineWidth = Math.max(3, size * 0.16); ctx.strokeStyle = stroke; ctx.lineJoin = 'round'; ctx.strokeText(text, x, y); ctx.fillStyle = col; ctx.fillText(text, x, y);
}
function drawHUD() {
  const m = Math.max(12, 14 * S), mult = Math.min(6, 1 + Math.floor(combo / 5));
  drawText(String(score), m, m + 22 * S, 44 * S, '#fff', 'left');
  drawText(T('best') + ' ' + best, m + 2, m + 56 * S, 17 * S, '#ffd23f', 'left');
  // combo meter
  if (combo > 0) {
    const w = 130 * S, x0 = m, y0 = m + 78 * S, frac = (combo % 5) / 5;
    ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(x0, y0, w, 12 * S);
    ctx.fillStyle = mult >= 4 ? '#ff5a36' : '#ffd23f'; ctx.fillRect(x0, y0, w * (combo >= 5 && frac === 0 ? 1 : frac), 12 * S);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(x0, y0, w, 12 * S);
    drawText('x' + mult + '  (' + combo + ')', x0 + w + 8 * S, y0 + 6 * S, 18 * S, '#fff', 'left');
  }
  // lives as mini cake slices under score is on cake itself; show hearts text too
  for (let i = 0; i < CONFIG.LIVES; i++) {
    const hx = W / 2 + (i - (CONFIG.LIVES - 1) / 2) * 26 * S, hy = m + 16 * S;
    ctx.fillStyle = i < lives ? '#ff4d6d' : 'rgba(0,0,0,.35)'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
    ctx.beginPath(); const h = 9 * S; ctx.moveTo(hx, hy + h * 0.9); ctx.bezierCurveTo(hx - h * 1.8, hy - h * 0.2, hx - h * 0.6, hy - h * 1.3, hx, hy - h * 0.3); ctx.bezierCurveTo(hx + h * 0.6, hy - h * 1.3, hx + h * 1.8, hy - h * 0.2, hx, hy + h * 0.9); ctx.fill(); ctx.stroke();
  }
}
function render() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, W, H);
  ctx.save();
  if (shake > 0.2) ctx.translate(rnd(-shake, shake) * S * 0.6, rnd(-shake, shake) * S * 0.6);
  ctx.drawImage(floorCanvas, 0, 0, W, H);
  for (const d of decals) { ctx.globalAlpha = Math.min(0.5, d.life / d.max); ctx.fillStyle = d.col; for (const b of d.blobs) { ctx.beginPath(); ctx.arc(d.x + b[0], d.y + b[1], b[2], 0, TAU); ctx.fill(); } }
  ctx.globalAlpha = 1;
  drawCake();
  for (const r of roaches) if (r.type !== 'lady') drawRoach(r);
  for (const r of roaches) if (r.type === 'lady') drawRoach(r);
  for (const s of slippers) drawSlipper(s);
  for (const p of parts) {
    const a = Math.max(0, p.life / p.max);
    if (p.k === 'text') { ctx.globalAlpha = Math.min(1, a * 1.8); drawText(p.text, p.x, p.y, p.size, p.col); ctx.globalAlpha = 1; }
    else { ctx.globalAlpha = Math.min(1, a * 1.5); ctx.fillStyle = p.col; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * a), 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
  }
  ctx.restore();
  if (flash > 0) { ctx.globalAlpha = Math.min(0.5, flash); ctx.fillStyle = flashCol; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = 1; }
  if (state === 'play' || state === 'pause' || state === 'over') drawHUD();
  if (banner) { const k = banner.t / 1.6, sc = 1 + Math.max(0, 0.4 - banner.t * 2); ctx.globalAlpha = k > 0.75 ? (1 - k) * 4 : 1; drawText(banner.text, W / 2, H * 0.22, Math.min(64 * S * sc, W / (banner.text.length * 0.55)), banner.col); ctx.globalAlpha = 1; }
}

/* ---------- Loop ---------- */
let last = performance.now();
function frame(t) {
  const rdt = Math.min(0.05, (t - last) / 1000); last = t;
  if (state !== 'pause') update(rdt);
  render(); requestAnimationFrame(frame);
}

/* ---------- Input ---------- */
canvas.addEventListener('pointerdown', (e) => {
  e.preventDefault(); ensureAudio();
  if (state === 'play') smackAt(e.clientX, e.clientY);
}, { passive: false });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
document.addEventListener('contextmenu', (e) => e.preventDefault());
window.addEventListener('keydown', (e) => {
  const k = e.key;
  if (k === 'm' || k === 'M') { ensureAudio(); setMuted(!muted); return; }
  if (k === 'p' || k === 'P' || k === 'Escape') { state === 'play' ? pauseGame() : resumeGame(); return; }
  if (k === ' ' || k === 'Enter') {
    if (state === 'title' && !e.repeat) { e.preventDefault(); startGame(); }
    else if (state === 'over' && overT > 0.9 && !e.repeat) { e.preventDefault(); startGame(); }
    else if (state === 'pause') { e.preventDefault(); resumeGame(); }
  }
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pauseGame(); });
window.addEventListener('blur', () => pauseGame());
window.addEventListener('resize', resize);
window.addEventListener('orientationchange', () => setTimeout(resize, 120));
$('btnPlay').onclick = startGame; $('btnAgain').onclick = startGame; $('btnResume').onclick = () => { ensureAudio(); resumeGame(); };
$('btnQuit').onclick = toMenu; $('btnMenu').onclick = () => { ensureAudio(); sfx.click(); toMenu(); };
$('btnPause').onclick = () => { ensureAudio(); state === 'play' ? pauseGame() : resumeGame(); };
$('btnMute').onclick = () => { ensureAudio(); setMuted(!muted); if (!muted) sfx.click(); };
$('btnLang').onclick = () => { lang = lang === 'pt' ? 'en' : 'pt'; store.set('lang', lang); applyLang(); };
$('btnShare').onclick = async () => {
  const text = T('share_txt')(score);
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { /* cancelled */ }
  try { await navigator.clipboard.writeText(text); } catch (e) {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e2) { /* ignore */ } ta.remove();
  }
  const el = $('toast'); el.textContent = T('copied'); el.classList.remove('hidden'); setTimeout(() => el.classList.add('hidden'), 1400);
};

/* ---------- Init ---------- */
applyLang(); setMuted(muted); resize(); toMenu();
requestAnimationFrame(frame);

// Small debug/test hook (harmless in production)
window.__chinelada = {
  get state() { return state; }, get score() { return score; }, get lives() { return lives; }, get best() { return best; },
  get roaches() { return roaches.map(r => ({ x: r.x, y: r.y, type: r.type, r: r.r })); },
  get elapsed() { return elapsed; }, smackAt, startGame, addSlipper(x, y, rot) { slippers.push({ x, y, t: 0.1, rot: rot || 0 }); }, hold(v) { attract = v; }, spawnRoach, setElapsed(v) { elapsed = v; }, setLang(l) { lang = l; applyLang(); }
};
})();
