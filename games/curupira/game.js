/* CURUPIRA SURVIVORS — Guardião da Floresta | ROCKET.DEV | vanilla JS + Canvas + WebAudio */
'use strict';
(() => {
const $ = id => document.getElementById(id);
const cv = $('c'), ctx = cv.getContext('2d');
const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const isTouch = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window);
const WIN_TIME = 600;
let W = 0, H = 0, DPR = 1, ZOOM = 1;

// ---------------- SAVE ----------------
const SKEY = 'curupira.v1';
let SAVE = { seiva: 0, shop: {}, best: { time: 0, kills: 0, level: 0 }, wins: 0, runs: 0, lang: null, muted: false };
try { const s = JSON.parse(localStorage.getItem(SKEY)); if (s) SAVE = Object.assign(SAVE, s); } catch (e) {}
const save = () => { try { localStorage.setItem(SKEY, JSON.stringify(SAVE)); } catch (e) {} };
let LANG = SAVE.lang || ((navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en');

// ---------------- I18N ----------------
const L = {
pt: {
  play: 'JOGAR', upgrades: 'MELHORIAS', tagline: 'Guardião da Floresta',
  story: 'A floresta queima à noite. Máquinas sem dono avançam sobre as árvores. Só o Curupira — o guardião de pés virados — pode segurá-las até o amanhecer.',
  ctrlKeys: 'WASD / setas: mover · ataques automáticos · P: pausar · M: som',
  ctrlTouch: 'Arraste o dedo para mover · ataques automáticos',
  back: 'VOLTAR', paused: 'PAUSA', resume: 'CONTINUAR', restart: 'RECOMEÇAR', menu: 'MENU', again: 'JOGAR DE NOVO',
  support: 'Curtiu? Apoie o ROCKET.DEV ♥', levelUp: 'SUBIU DE NÍVEL!', chest: 'BAÚ DA FLORESTA!', reroll: 'Trocar opções ({n})',
  new: 'NOVO!', lvl: 'Nv', seiva: 'seiva', time: 'Tempo', kills: 'Abates', level: 'Nível', trees: 'Árvores salvas', earned: 'Seiva ganha',
  winTitle: 'AMANHECEU!', winSub: 'O sol nasceu e as máquinas fugiram. A floresta respira de novo — graças a você.',
  loseTitle: 'A MATA CAIU...', loseSub: 'Mas o Curupira sempre volta. Use a seiva para ficar mais forte e tente de novo.',
  newBest: '★ NOVO RECORDE! ★', best: 'Recorde', bestNone: 'Sobreviva até o amanhecer (10:00)',
  hintMove: 'Mova-se! Os ataques são automáticos', hintMoveTouch: 'Arraste o dedo para se mover', hintSeeds: 'Pegue as sementes para evoluir!',
  goal: 'Sobreviva até o amanhecer!', swarm: 'Enxame de fumaça!', boss: 'CHEFE', dawnSoon: 'O amanhecer se aproxima...', revived: 'A floresta te trouxe de volta!',
  maxed: 'MÁX', buy: 'Comprar', heal: 'Tigela de Açaí', healDesc: 'Recupera 40 de vida', seivaB: 'Gota de Seiva', seivaBDesc: '+15 seiva para melhorias',
  shopHint: 'Melhorias permanentes. Ganhe seiva em cada partida.', wins: 'Vitórias', dawn: 'AMANHECER', pts: 'Pontos',
  w_seed: 'Estilingue de Sementes', w_seed_d: 'Dispara sementes no inimigo mais próximo.',
  w_ff: 'Vaga-lumes', w_ff_d: 'Vaga-lumes giram ao seu redor queimando inimigos.',
  w_vine: 'Chicote de Cipó', w_vine_d: 'Chicoteia tudo à sua frente.',
  w_prints: 'Pegadas Trocadas', w_prints_d: 'Seus pés virados deixam armadilhas de espinhos.',
  w_whistle: 'Assobio do Curupira', w_whistle_d: 'Uma onda de som que fere e empurra.',
  w_boi: 'Boitatá', w_boi_d: 'A serpente de fogo caça inimigos por você.',
  p_might: 'Força da Mata', p_might_d: '+10% de dano',
  p_haste: 'Ventania', p_haste_d: '-7% de recarga',
  p_swift: 'Pés Ligeiros', p_swift_d: '+8% de velocidade',
  p_heart: 'Coração de Ipê', p_heart_d: '+20 de vida máxima',
  p_magnet: 'Raízes Atraentes', p_magnet_d: '+35% de alcance de coleta',
  p_regen: 'Orvalho', p_regen_d: '+0,3 de vida por segundo',
  p_area: 'Copa Larga', p_area_d: '+10% de área',
  s_force: 'Força Ancestral', s_force_d: '+6% de dano por nível',
  s_roots: 'Raízes Fundas', s_roots_d: '+12 de vida máxima por nível',
  s_swift: 'Trilha Conhecida', s_swift_d: '+4% de velocidade por nível',
  s_magnet: 'Chamado da Mata', s_magnet_d: '+12% de coleta por nível',
  s_greed: 'Seiva Doce', s_greed_d: '+10% de seiva por nível',
  s_reroll: 'Sabedoria', s_reroll_d: '+1 troca de opções por partida',
  s_revive: 'Renascer', s_revive_d: 'Volta à vida uma vez por partida',
  b_boss1: 'Trator Devastador', b_boss2: 'Serra-Mãe', b_boss3: 'Senhor da Queimada',
  st_dmg: 'dano', st_count: 'quantidade', st_cd: 'recarga', st_pierce: 'perfuração', st_radius: 'raio', st_len: 'alcance', st_sides: 'dos dois lados',
  st_blast: 'explosão', st_max: 'pegadas', st_maxR: 'alcance', st_life: 'duração', st_speed: 'giro',
},
en: {
  play: 'PLAY', upgrades: 'UPGRADES', tagline: 'Forest Guardian',
  story: 'The forest burns at night. Ownerless machines march on the trees. Only the Curupira — the guardian with backward feet — can hold them back until dawn.',
  ctrlKeys: 'WASD / arrows: move · auto attacks · P: pause · M: sound',
  ctrlTouch: 'Drag your finger to move · auto attacks',
  back: 'BACK', paused: 'PAUSED', resume: 'RESUME', restart: 'RESTART', menu: 'MENU', again: 'PLAY AGAIN',
  support: 'Enjoyed it? Support ROCKET.DEV ♥', levelUp: 'LEVEL UP!', chest: 'FOREST CHEST!', reroll: 'Reroll ({n})',
  new: 'NEW!', lvl: 'Lv', seiva: 'sap', time: 'Time', kills: 'Kills', level: 'Level', trees: 'Trees saved', earned: 'Sap earned',
  winTitle: 'DAWN HAS COME!', winSub: 'The sun rose and the machines fled. The forest breathes again — thanks to you.',
  loseTitle: 'THE FOREST FELL...', loseSub: 'But the Curupira always returns. Spend your sap to grow stronger and try again.',
  newBest: '★ NEW RECORD! ★', best: 'Best', bestNone: 'Survive until dawn (10:00)',
  hintMove: 'Move! Attacks are automatic', hintMoveTouch: 'Drag your finger to move', hintSeeds: 'Grab the seeds to level up!',
  goal: 'Survive until dawn!', swarm: 'Smoke swarm!', boss: 'BOSS', dawnSoon: 'Dawn is near...', revived: 'The forest brought you back!',
  maxed: 'MAX', buy: 'Buy', heal: 'Açaí Bowl', healDesc: 'Restores 40 health', seivaB: 'Sap Drop', seivaBDesc: '+15 sap for upgrades',
  shopHint: 'Permanent upgrades. Earn sap every run.', wins: 'Wins', dawn: 'DAWN', pts: 'Score',
  w_seed: 'Seed Slingshot', w_seed_d: 'Shoots seeds at the nearest enemy.',
  w_ff: 'Fireflies', w_ff_d: 'Fireflies orbit you, burning enemies.',
  w_vine: 'Vine Whip', w_vine_d: 'Lashes everything in front of you.',
  w_prints: 'Backward Footprints', w_prints_d: 'Your backward feet leave thorn traps.',
  w_whistle: "Curupira's Whistle", w_whistle_d: 'A sound wave that hurts and pushes.',
  w_boi: 'Boitatá', w_boi_d: 'The fire serpent hunts enemies for you.',
  p_might: 'Jungle Might', p_might_d: '+10% damage',
  p_haste: 'Gale', p_haste_d: '-7% cooldown',
  p_swift: 'Swift Feet', p_swift_d: '+8% move speed',
  p_heart: 'Ipê Heart', p_heart_d: '+20 max health',
  p_magnet: 'Luring Roots', p_magnet_d: '+35% pickup range',
  p_regen: 'Morning Dew', p_regen_d: '+0.3 health per second',
  p_area: 'Wide Canopy', p_area_d: '+10% area',
  s_force: 'Ancestral Might', s_force_d: '+6% damage per level',
  s_roots: 'Deep Roots', s_roots_d: '+12 max health per level',
  s_swift: 'Known Trail', s_swift_d: '+4% speed per level',
  s_magnet: 'Call of the Wild', s_magnet_d: '+12% pickup per level',
  s_greed: 'Sweet Sap', s_greed_d: '+10% sap per level',
  s_reroll: 'Wisdom', s_reroll_d: '+1 reroll per run',
  s_revive: 'Rebirth', s_revive_d: 'Come back to life once per run',
  b_boss1: 'Devastator Tractor', b_boss2: 'Mother Saw', b_boss3: 'Lord of the Wildfire',
  st_dmg: 'damage', st_count: 'amount', st_cd: 'cooldown', st_pierce: 'pierce', st_radius: 'radius', st_len: 'reach', st_sides: 'both sides',
  st_blast: 'blast', st_max: 'traps', st_maxR: 'reach', st_life: 'duration', st_speed: 'spin',
}};
const t = (k, o) => { let s = (L[LANG] && L[LANG][k]) || L.en[k] || k; if (o) for (const p in o) s = s.replace('{' + p + '}', o[p]); return s; };
function applyLang() {
  document.documentElement.lang = LANG === 'pt' ? 'pt-BR' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(el => el.textContent = t(el.dataset.i18n));
  $('ctrlLine').textContent = isTouch ? t('ctrlTouch') : t('ctrlKeys');
  ['btnLang', 'btnLang2'].forEach(id => $(id).innerHTML = LANG === 'pt' ? '<b>PT</b> | en' : 'pt | <b>EN</b>');
  refreshTitle(); updateMuteUI();
}
function toggleLang() { LANG = LANG === 'pt' ? 'en' : 'pt'; SAVE.lang = LANG; save(); applyLang(); if (state === 'shop') renderShop(); if (state === 'pause') renderPauseBuild(); }

// ---------------- AUDIO ----------------
const AU = { c: null, master: null, music: null, sfx: null, noise: null, last: {}, step: 0, next: 0, timer: null, motif: null, bar: 0 };
function audioInit() {
  if (AU.c) { if (AU.c.state === 'suspended') AU.c.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
  const c = AU.c = new AC();
  AU.master = c.createGain(); AU.master.gain.value = SAVE.muted ? 0 : 0.8; AU.master.connect(c.destination);
  const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(AU.master);
  AU.music = c.createGain(); AU.music.gain.value = 0.32; AU.music.connect(comp);
  AU.sfx = c.createGain(); AU.sfx.gain.value = 0.55; AU.sfx.connect(comp);
  const len = c.sampleRate * 1; const b = c.createBuffer(1, len, c.sampleRate); const d = b.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  AU.noise = b; AU.next = c.currentTime + 0.1;
  AU.timer = setInterval(musicTick, 30);
}
function throttle(name, ms) { const n = performance.now(); if (AU.last[name] && n - AU.last[name] < ms) return false; AU.last[name] = n; return true; }
function tone(f, dur, type, vol, slide, when, dest) {
  const c = AU.c; if (!c) return; const st = (when || c.currentTime) ;
  const o = c.createOscillator(), g = c.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, st);
  if (slide) o.frequency.exponentialRampToValueAtTime(slide, st + dur);
  g.gain.setValueAtTime(0.0001, st); g.gain.exponentialRampToValueAtTime(vol || 0.2, st + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
  o.connect(g); g.connect(dest || AU.sfx); o.start(st); o.stop(st + dur + 0.03);
}
function noise(dur, vol, freq, when, ftype, dest, q) {
  const c = AU.c; if (!c) return; const st = when || c.currentTime;
  const s = c.createBufferSource(); s.buffer = AU.noise; const f = c.createBiquadFilter(); f.type = ftype || 'bandpass'; f.frequency.value = freq || 1000; f.Q.value = q || 1;
  const g = c.createGain(); g.gain.setValueAtTime(vol, st); g.gain.exponentialRampToValueAtTime(0.0001, st + dur);
  s.connect(f); f.connect(g); g.connect(dest || AU.sfx); s.start(st, Math.random() * 0.5); s.stop(st + dur + 0.02);
}
const SFX = {
  shoot() { if (throttle('shoot', 70)) tone(rnd(620, 700), 0.06, 'triangle', 0.07, 320); },
  hit() { if (throttle('hit', 45)) noise(0.06, 0.12, rnd(1500, 2500), 0, 'bandpass', null, 2); },
  kill() { if (throttle('kill', 55)) { tone(rnd(180, 230), 0.09, 'square', 0.05, 60); noise(0.08, 0.1, 800); } },
  gem(p) { if (throttle('gem', 35)) tone(880 * Math.pow(2, (p % 12) / 12), 0.07, 'sine', 0.09); },
  hurt() { tone(160, 0.22, 'sawtooth', 0.16, 60); noise(0.15, 0.2, 400, 0, 'lowpass'); },
  level() { [0, 4, 7, 12, 16].forEach((n, i) => tone(523 * Math.pow(2, n / 12), 0.22, 'triangle', 0.14, null, AU.c ? AU.c.currentTime + i * 0.06 : 0)); },
  boom() { if (throttle('boom', 60)) { noise(0.3, 0.3, 300, 0, 'lowpass'); tone(110, 0.25, 'sine', 0.2, 40); } },
  whistle() { tone(1200, 0.35, 'sine', 0.12, 2400); tone(1800, 0.25, 'sine', 0.05, 3000); },
  whip() { if (throttle('whip', 80)) noise(0.12, 0.18, 3000, 0, 'highpass'); },
  boi() { noise(0.4, 0.12, 600, 0, 'bandpass'); tone(220, 0.4, 'sawtooth', 0.05, 440); },
  boss() { tone(70, 1.2, 'sawtooth', 0.25, 45); tone(105, 1.2, 'square', 0.1, 60); noise(1.0, 0.2, 200, 0, 'lowpass'); },
  chest() { [0, 7, 12, 19, 24].forEach((n, i) => tone(392 * Math.pow(2, n / 12), 0.3, 'sine', 0.14, null, AU.c ? AU.c.currentTime + i * 0.08 : 0)); },
  click() { tone(660, 0.05, 'square', 0.06); },
  win() { [0, 4, 7, 12, 7, 12, 16, 19].forEach((n, i) => tone(392 * Math.pow(2, n / 12), 0.35, 'triangle', 0.15, null, AU.c ? AU.c.currentTime + i * 0.12 : 0)); },
  die() { [12, 8, 5, 0].forEach((n, i) => tone(262 * Math.pow(2, n / 12), 0.4, 'triangle', 0.15, null, AU.c ? AU.c.currentTime + i * 0.18 : 0)); },
  buy() { tone(784, 0.08, 'square', 0.07); tone(1175, 0.15, 'square', 0.07, null, AU.c ? AU.c.currentTime + 0.07 : 0); },
};
const m2f = m => 440 * Math.pow(2, (m - 69) / 12);
const PROG = [45, 41, 48, 43];
const PENTA = [69, 72, 74, 76, 79, 81, 84, 86];
function newMotif() { const m = []; let i = rnd(1, 4) | 0; for (let s = 0; s < 16; s++) { if (Math.random() < (s % 4 === 0 ? 0.6 : 0.32)) { i = clamp(i + ((Math.random() * 5) | 0) - 2, 0, PENTA.length - 1); m.push(PENTA[i]); } else m.push(0); } return m; }
function musicTick() {
  const c = AU.c; if (!c) return;
  const spb = 60 / 104 / 4;
  if (AU.next < c.currentTime - 0.2) AU.next = c.currentTime + 0.05;
  while (AU.next < c.currentTime + 0.15) { playStep(AU.step, AU.next); AU.next += spb; AU.step = (AU.step + 1) % 16; if (AU.step === 0) { AU.bar++; if (AU.bar % 4 === 0 || !AU.motif) AU.motif = newMotif(); } }
}
function playStep(s, when) {
  const playing = state === 'play' || state === 'levelup';
  const inten = playing ? clamp(G ? G.t / 420 : 0, 0, 1) : 0;
  const quiet = state === 'pause' ? 0.25 : 1;
  const root = PROG[AU.bar % 4]; const M = AU.music;
  if (state === 'over') return;
  // triangle (forró) — accents on off-beats
  tone(s % 4 === 2 ? 3400 : 2600, s % 4 === 2 ? 0.08 : 0.03, 'sine', (s % 4 === 2 ? 0.05 : 0.018) * quiet, null, when, M);
  // zabumba (kick) baião pattern
  if (playing && (s === 0 || s === 6 || s === 8 || (inten > 0.5 && s === 14))) tone(s === 8 ? 90 : 130, 0.18, 'sine', 0.34 * quiet, 42, when, M);
  if (playing && (s === 4 || s === 12) && inten > 0.15) noise(0.06, 0.07 * quiet, 1800, when, 'bandpass', M);
  // bass
  if (s === 0 || s === 6 || s === 8 || s === 12) { const n = s === 8 ? root + 7 : s === 12 ? root + 12 : root; tone(m2f(n), 0.25, 'triangle', 0.22 * quiet, null, when, M); }
  // pad on bar start
  if (s === 0) [0, 3, 7].forEach(iv => { const ch = (AU.bar % 4 === 1 || AU.bar % 4 === 2) ? [0, 4, 7] : [0, 3, 7]; tone(m2f(root + 24 + ch[[0, 3, 7].indexOf(iv)]), spbBar(), 'sine', 0.025 * quiet, null, when, M); });
  // flute melody
  if (AU.motif && AU.motif[s] && (playing || s % 2 === 0)) {
    const f = m2f(AU.motif[s] - (playing ? 0 : 12));
    tone(f, 0.28, 'triangle', (playing ? 0.07 + inten * 0.03 : 0.05) * quiet, null, when, M);
    tone(f * 2, 0.18, 'sine', 0.015 * quiet, null, when, M);
  }
}
function spbBar() { return 60 / 104 * 4 * 0.95; }
function setMuted(m) { SAVE.muted = m; save(); if (AU.master) AU.master.gain.value = m ? 0 : 0.8; updateMuteUI(); }
function updateMuteUI() {
  document.body.classList.toggle('muted', !!SAVE.muted);
  const lbl = (SAVE.muted ? '🔇 ' : '') + (LANG === 'pt' ? (SAVE.muted ? 'Som: DESL' : 'Som: LIG') : (SAVE.muted ? 'Sound: OFF' : 'Sound: ON'));
  ['btnMuteT', 'btnMuteP'].forEach(id => $(id).textContent = lbl.replace('🔇 ', ''));
}

// ---------------- DATA ----------------
const WEAPONS = {
  seed:    { dmg: [10, 13, 14, 18, 23], count: [1, 2, 2, 3, 3], cd: [0.7, 0.68, 0.6, 0.55, 0.48], pierce: [0, 0, 1, 1, 2] },
  ff:      { dmg: [7, 9, 11, 13, 16], count: [2, 3, 3, 4, 5], radius: [62, 66, 74, 78, 88], speed: [3.2, 3.4, 3.7, 3.9, 4.5] },
  vine:    { dmg: [17, 21, 27, 32, 40], len: [120, 120, 140, 160, 185], cd: [1.35, 1.25, 1.15, 1.0, 0.85], sides: [1, 2, 2, 2, 2] },
  prints:  { dmg: [24, 30, 36, 44, 58], blast: [58, 62, 72, 80, 94], cd: [1.0, 0.92, 0.85, 0.75, 0.6], max: [4, 5, 6, 7, 9] },
  whistle: { dmg: [11, 15, 19, 24, 32], maxR: [150, 170, 190, 215, 245], cd: [3.6, 3.3, 3.0, 2.7, 2.3] },
  boi:     { dmg: [18, 23, 28, 34, 44], count: [1, 1, 2, 2, 3], cd: [4.2, 3.8, 3.6, 3.2, 2.8], life: [2.6, 3.0, 3.0, 3.4, 3.8] },
};
const W_IDS = Object.keys(WEAPONS);
const PASSIVES = ['might', 'haste', 'swift', 'heart', 'magnet', 'regen', 'area'];
const SHOP = { force: [5, 30], roots: [5, 25], swift: [5, 25], magnet: [3, 20], greed: [5, 40], reroll: [3, 50], revive: [1, 150] };
const shopLv = k => SAVE.shop[k] || 0;
const shopCost = k => SHOP[k][1] * (shopLv(k) + 1);
const ED = {
  bot:     { hp: 8, spd: 58, r: 13, dmg: 8, xp: 1, w: 34, h: 40 },
  saw:     { hp: 6, spd: 94, r: 10, dmg: 6, xp: 1, w: 28, h: 28, spin: 1 },
  tractor: { hp: 85, spd: 33, r: 22, dmg: 14, xp: 6, w: 54, h: 52, kbr: 0.8 },
  ember:   { hp: 16, spd: 48, r: 12, dmg: 6, xp: 2, w: 32, h: 38, ranged: 1 },
  smoke:   { hp: 5, spd: 72, r: 10, dmg: 5, xp: 1, w: 30, h: 26 },
  boss1:   { hp: 1500, spd: 44, r: 40, dmg: 20, xp: 60, w: 104, h: 96, boss: 1, kbr: 0.97, name: 'b_boss1' },
  boss2:   { hp: 3200, spd: 58, r: 34, dmg: 18, xp: 90, w: 84, h: 84, boss: 1, kbr: 0.97, spin: 1, name: 'b_boss2' },
  boss3:   { hp: 6500, spd: 40, r: 44, dmg: 22, xp: 150, w: 116, h: 120, boss: 1, kbr: 0.98, ranged: 1, name: 'b_boss3' },
};
const BOSS_AT = [[180, 'boss1'], [360, 'boss2'], [540, 'boss3']];
const SWARM_AT = [90, 240, 420, 510];
const xpNeed = l => Math.floor(5 + (l - 1) * 4 + Math.pow(l - 1, 1.7));

// ---------------- SPRITES ----------------
const SS = 2;
function mk(w, h, fn) { const c = document.createElement('canvas'); c.width = w * SS; c.height = h * SS; const g = c.getContext('2d'); g.scale(SS, SS); g.translate(w / 2, h / 2); fn(g, w, h); return c; }
function flashOf(src) { const c = document.createElement('canvas'); c.width = src.width; c.height = src.height; const g = c.getContext('2d'); g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return c; }
function rr(g, x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
function shadow(g, y, rx, ry) { g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, y, rx, ry, 0, 0, TAU); g.fill(); }
function flameShape(g, x, y, s, c1, c2) { const gr = g.createLinearGradient(x, y - s, x, y + s * 0.6); gr.addColorStop(0, c2); gr.addColorStop(1, c1); g.fillStyle = gr; g.beginPath(); g.moveTo(x, y - s); g.bezierCurveTo(x + s * 0.7, y - s * 0.3, x + s * 0.65, y + s * 0.55, x, y + s * 0.6); g.bezierCurveTo(x - s * 0.65, y + s * 0.55, x - s * 0.7, y - s * 0.3, x, y - s); g.fill(); }
const SPR = {};
function buildSprites() {
  SPR.bot = mk(34, 40, g => {
    shadow(g, 16, 12, 4);
    g.fillStyle = '#333'; g.fillRect(-9, 6, 6, 10); g.fillRect(3, 6, 6, 10);
    rr(g, -11, -6, 22, 16, 4); g.fillStyle = '#d9822b'; g.fill(); g.strokeStyle = '#5a2c08'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = '#ffe08a'; g.fillRect(-11, 0, 22, 3);
    rr(g, -9, -19, 18, 14, 4); g.fillStyle = '#9aa3ab'; g.fill(); g.stroke();
    g.fillStyle = '#e8b21a'; rr(g, -10, -21, 20, 6, 3); g.fill();
    g.fillStyle = '#ff2b2b'; g.shadowColor = '#f00'; g.shadowBlur = 6; g.fillRect(-6, -13, 12, 3); g.shadowBlur = 0;
    g.strokeStyle = '#6b4a2a'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(11, 4); g.lineTo(15, -12); g.stroke();
    g.fillStyle = '#cfd6dc'; g.beginPath(); g.moveTo(13, -14); g.lineTo(17, -15); g.lineTo(17, -7); g.lineTo(14, -9); g.fill();
  });
  SPR.saw = mk(28, 28, g => {
    g.fillStyle = '#c7ced6'; g.beginPath();
    for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 9.5 : 13; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill();
    g.strokeStyle = '#5c6670'; g.lineWidth = 1; g.stroke();
    g.fillStyle = '#8b1a1a'; g.beginPath(); g.arc(0, 0, 6.5, 0, TAU); g.fill();
    g.fillStyle = '#ff4d4d'; g.beginPath(); g.arc(0, 0, 2.6, 0, TAU); g.fill();
  });
  SPR.tractor = mk(54, 52, g => {
    shadow(g, 21, 22, 5);
    g.fillStyle = '#1f1f1f'; rr(g, -24, -14, 9, 34, 3); g.fill(); rr(g, 15, -14, 9, 34, 3); g.fill();
    g.strokeStyle = '#444'; g.lineWidth = 1; for (let y = -12; y < 20; y += 4) { g.beginPath(); g.moveTo(-24, y); g.lineTo(-15, y); g.moveTo(15, y); g.lineTo(24, y); g.stroke(); }
    rr(g, -16, -12, 32, 30, 4); g.fillStyle = '#f2b61c'; g.fill(); g.strokeStyle = '#6b4a00'; g.lineWidth = 1.5; g.stroke();
    rr(g, -10, -20, 20, 14, 3); g.fillStyle = '#2b3a44'; g.fill(); g.fillStyle = 'rgba(150,220,255,.5)'; g.fillRect(-7, -18, 14, 5);
    g.fillStyle = '#8a929a'; rr(g, -22, 16, 44, 8, 2); g.fill(); g.strokeStyle = '#444'; g.stroke();
    g.fillStyle = '#333'; g.fillRect(8, -24, 4, 8);
    g.fillStyle = '#111'; for (let x = -12; x <= 12; x += 8) { g.fillRect(x - 1, 2, 2, 8); }
  });
  SPR.ember = mk(32, 38, g => {
    shadow(g, 15, 9, 3);
    flameShape(g, 0, -1, 15, '#d8340c', '#ffd34d');
    flameShape(g, 0, 3, 8, '#ff8a1f', '#fff3b0');
    g.fillStyle = '#2a0a00'; g.beginPath(); g.ellipse(-4, 1, 2.2, 3, 0, 0, TAU); g.ellipse(4, 1, 2.2, 3, 0, 0, TAU); g.fill();
  });
  SPR.smoke = mk(30, 26, g => {
    g.fillStyle = '#5b5f66'; [[-6, 2, 8], [6, 2, 8], [0, -4, 9], [0, 5, 7]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); });
    g.fillStyle = '#7a7f87'; g.beginPath(); g.arc(-2, -6, 5, 0, TAU); g.fill();
    g.fillStyle = '#ff5a3a'; g.beginPath(); g.arc(-4, 1, 1.8, 0, TAU); g.arc(4, 1, 1.8, 0, TAU); g.fill();
  });
  SPR.boss1 = mk(104, 96, g => {
    shadow(g, 40, 44, 9);
    g.fillStyle = '#151515'; rr(g, -48, -30, 16, 66, 5); g.fill(); rr(g, 32, -30, 16, 66, 5); g.fill();
    g.strokeStyle = '#3a3a3a'; g.lineWidth = 2; for (let y = -26; y < 34; y += 6) { g.beginPath(); g.moveTo(-48, y); g.lineTo(-32, y); g.moveTo(32, y); g.lineTo(48, y); g.stroke(); }
    rr(g, -32, -26, 64, 56, 7); g.fillStyle = '#c8261b'; g.fill(); g.strokeStyle = '#4a0800'; g.lineWidth = 3; g.stroke();
    g.fillStyle = '#f2b61c'; for (let x = -28; x < 28; x += 14) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x + 7, -26); g.lineTo(x + 12, -26); g.lineTo(x + 5, 30); g.fill(); }
    rr(g, -18, -40, 36, 24, 5); g.fillStyle = '#20282e'; g.fill(); g.fillStyle = '#ff3b1f'; g.shadowColor = '#f00'; g.shadowBlur = 10; g.fillRect(-13, -33, 26, 5); g.shadowBlur = 0;
    g.fillStyle = '#9aa3ab'; g.beginPath(); g.moveTo(-50, 30); for (let i = 0; i <= 10; i++) g.lineTo(-50 + i * 10, i % 2 ? 46 : 36); g.lineTo(50, 30); g.fill(); g.strokeStyle = '#333'; g.stroke();
    g.fillStyle = '#222'; g.fillRect(18, -46, 7, 14); g.fillRect(-25, -46, 7, 14);
  });
  SPR.boss2 = mk(84, 84, g => {
    g.fillStyle = '#9ca6b0'; g.beginPath();
    for (let i = 0; i < 36; i++) { const a = i / 36 * TAU, r = i % 2 ? 30 : 40; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); g.strokeStyle = '#444c55'; g.lineWidth = 2; g.stroke();
    g.fillStyle = '#5e1010'; g.beginPath(); g.arc(0, 0, 22, 0, TAU); g.fill();
    g.strokeStyle = '#ffb627'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 16, 0, TAU); g.stroke();
    g.fillStyle = '#ff3030'; g.shadowColor = '#f00'; g.shadowBlur = 14; g.beginPath(); g.arc(0, 0, 8, 0, TAU); g.fill(); g.shadowBlur = 0;
    g.fillStyle = '#fff'; g.beginPath(); g.arc(-2, -2, 2.5, 0, TAU); g.fill();
  });
  SPR.boss3 = mk(116, 120, g => {
    shadow(g, 52, 34, 8);
    flameShape(g, 0, 0, 56, '#a01a05', '#ff7b1f');
    flameShape(g, -26, -16, 22, '#c4300a', '#ffb627'); flameShape(g, 26, -16, 22, '#c4300a', '#ffb627');
    flameShape(g, 0, 10, 34, '#ff6a1a', '#fff0a0');
    g.fillStyle = '#2a0500'; g.beginPath(); g.moveTo(-18, 2); g.lineTo(-5, 8); g.lineTo(-16, 12); g.fill(); g.beginPath(); g.moveTo(18, 2); g.lineTo(5, 8); g.lineTo(16, 12); g.fill();
    g.beginPath(); g.moveTo(-12, 24); g.quadraticCurveTo(0, 34, 12, 24); g.quadraticCurveTo(0, 28, -12, 24); g.fill();
    g.fillStyle = '#ffe08a'; [-20, 0, 20].forEach(x => { g.beginPath(); g.moveTo(x - 6, -44); g.lineTo(x, -58); g.lineTo(x + 6, -44); g.fill(); });
  });
  for (const k in ED) { SPR[k + '_f'] = flashOf(SPR[k]); }
  SPR.gem1 = mk(14, 16, g => { gemShape(g, 5, '#7be35a', '#d7ffc4', '#2f7d1d'); });
  SPR.gem2 = mk(18, 20, g => { gemShape(g, 7, '#4fc3ff', '#d4f3ff', '#1a5f99'); });
  SPR.gem3 = mk(22, 24, g => { gemShape(g, 9, '#ffcf3d', '#fff6c8', '#9a6a00'); });
  SPR.acai = mk(26, 26, g => { shadow(g, 9, 9, 3); g.fillStyle = '#c99a5b'; g.beginPath(); g.ellipse(0, 3, 10, 6, 0, 0, Math.PI); g.fill(); g.fillStyle = '#4b1458'; g.beginPath(); g.ellipse(0, 3, 10, 3.5, 0, 0, TAU); g.fill(); g.fillStyle = '#7a2a8c'; [[-4, 1], [2, 0], [5, 2], [-1, 3]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 2.2, 0, TAU); g.fill(); }); g.fillStyle = '#ff5c8a'; g.beginPath(); g.arc(0, -3, 2.4, 0, TAU); g.fill(); });
  SPR.wind = mk(26, 26, g => { g.strokeStyle = '#bff5ff'; g.lineWidth = 2.5; g.lineCap = 'round'; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(0, 0, 4 + i * 3.5, i * 2, i * 2 + 4.2); g.stroke(); } });
  SPR.chest = mk(36, 32, g => { shadow(g, 12, 15, 4); g.fillStyle = '#7a4a1e'; rr(g, -14, -6, 28, 18, 3); g.fill(); g.fillStyle = '#9b5e27'; rr(g, -14, -14, 28, 10, 5); g.fill(); g.fillStyle = '#ffcf3d'; g.fillRect(-14, -5, 28, 3); g.fillRect(-2, -8, 4, 8); g.strokeStyle = '#3e2209'; g.lineWidth = 1.5; rr(g, -14, -14, 28, 26, 4); g.stroke(); });
  SPR.glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c; })();
  SPR.glowO = tintGlow('#ff8a2a'); SPR.glowY = tintGlow('#ffe95c'); SPR.glowB = tintGlow('#5cc8ff'); SPR.glowG = tintGlow('#9be15d');
}
function tintGlow(col) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.drawImage(SPR.glow, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, 64, 64); return c; }
function gemShape(g, s, c, hi, dk) { g.fillStyle = dk; g.beginPath(); g.moveTo(0, -s * 1.3); g.lineTo(s, 0); g.lineTo(0, s * 1.3); g.lineTo(-s, 0); g.fill(); g.fillStyle = c; g.beginPath(); g.moveTo(0, -s * 1.1); g.lineTo(s * 0.8, 0); g.lineTo(0, s * 1.1); g.lineTo(-s * 0.8, 0); g.fill(); g.fillStyle = hi; g.beginPath(); g.moveTo(0, -s * 1.0); g.lineTo(s * 0.35, -s * 0.2); g.lineTo(-s * 0.2, s * 0.1); g.fill(); }

// ---------------- ICONS ----------------
function drawIcon(g, id, s) {
  g.save(); g.clearRect(0, 0, s, s); g.translate(s / 2, s / 2); const k = s / 48; g.scale(k, k);
  g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.arc(0, 0, 23, 0, TAU); g.fill();
  g.lineCap = 'round'; g.lineJoin = 'round';
  switch (id) {
    case 'seed': g.fillStyle = '#8a5a2b'; g.beginPath(); g.ellipse(-2, 4, 9, 12, -0.4, 0, TAU); g.fill(); g.fillStyle = '#b07a40'; g.beginPath(); g.ellipse(-4, 1, 3, 6, -0.4, 0, TAU); g.fill(); g.fillStyle = '#7be35a'; g.beginPath(); g.ellipse(6, -12, 7, 3.5, -0.6, 0, TAU); g.fill(); break;
    case 'ff': for (let i = 0; i < 3; i++) { const a = i / 3 * TAU - 0.5; g.drawImage(SPR.glowY, Math.cos(a) * 12 - 10, Math.sin(a) * 12 - 10, 20, 20); g.fillStyle = '#fff6a0'; g.beginPath(); g.arc(Math.cos(a) * 12, Math.sin(a) * 12, 4, 0, TAU); g.fill(); } g.strokeStyle = 'rgba(255,240,150,.5)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 12, 0, TAU); g.stroke(); break;
    case 'vine': g.strokeStyle = '#4f9a2c'; g.lineWidth = 5; g.beginPath(); g.moveTo(-16, 14); g.bezierCurveTo(-4, -20, 10, 20, 17, -14); g.stroke(); g.fillStyle = '#9be15d'; [[-8, 0], [5, 4], [13, -6]].forEach(([x, y]) => { g.beginPath(); g.ellipse(x, y, 5, 2.5, 0.7, 0, TAU); g.fill(); }); break;
    case 'prints': footprint(g, -6, 2, 1.1, '#c98a4b', Math.PI); footprint(g, 7, -6, 1.1, '#e0a764', Math.PI); g.fillStyle = '#9be15d'; [[-6, 12], [7, 4]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x, y - 6); g.lineTo(x + 4, y); g.fill(); }); break;
    case 'whistle': g.strokeStyle = '#bff5ff'; g.lineWidth = 3; for (let i = 0; i < 3; i++) { g.globalAlpha = 1 - i * 0.25; g.beginPath(); g.arc(-8, 0, 7 + i * 7, -0.9, 0.9); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#ffcf3d'; g.beginPath(); g.arc(-10, 0, 4, 0, TAU); g.fill(); break;
    case 'boi': for (let i = 6; i >= 0; i--) { const x = -16 + i * 5, y = Math.sin(i * 0.9) * 7; g.fillStyle = i === 6 ? '#ffe08a' : (i % 2 ? '#ff8a1f' : '#5cc8ff'); g.beginPath(); g.arc(x, y, 3 + i * 0.6, 0, TAU); g.fill(); } g.fillStyle = '#300'; g.beginPath(); g.arc(15, Math.sin(5.4) * 7 - 2, 1.4, 0, TAU); g.fill(); break;
    case 'might': case 'force': g.fillStyle = '#ff5a3a'; g.beginPath(); g.moveTo(0, -17); g.lineTo(12, 2); g.lineTo(4, 2); g.lineTo(4, 16); g.lineTo(-4, 16); g.lineTo(-4, 2); g.lineTo(-12, 2); g.fill(); break;
    case 'haste': g.strokeStyle = '#bff5ff'; g.lineWidth = 3.5; g.beginPath(); g.arc(0, 0, 14, 0, TAU); g.stroke(); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -9); g.moveTo(0, 0); g.lineTo(7, 4); g.stroke(); break;
    case 'swift': case 'sswift': g.strokeStyle = '#9be15d'; g.lineWidth = 4.5; [-8, 3].forEach(x => { g.beginPath(); g.moveTo(x, -11); g.lineTo(x + 9, 0); g.lineTo(x, 11); g.stroke(); }); break;
    case 'heart': case 'roots': g.fillStyle = id === 'roots' ? '#c98a4b' : '#ff4d6d'; g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-22, -2, -10, -20, 0, -8); g.bezierCurveTo(10, -20, 22, -2, 0, 14); g.fill(); if (id === 'roots') { g.strokeStyle = '#7be35a'; g.lineWidth = 2; g.beginPath(); g.moveTo(0, -8); g.lineTo(0, -17); g.stroke(); } break;
    case 'magnet': case 'smagnet': g.strokeStyle = '#ff5a3a'; g.lineWidth = 7; g.beginPath(); g.arc(0, -2, 10, Math.PI, 0); g.lineTo(10, 10); g.moveTo(-10, -2); g.lineTo(-10, 10); g.stroke(); g.strokeStyle = '#ddd'; g.beginPath(); g.moveTo(-10, 8); g.lineTo(-10, 13); g.moveTo(10, 8); g.lineTo(10, 13); g.stroke(); break;
    case 'regen': g.fillStyle = '#5cc8ff'; g.beginPath(); g.moveTo(0, -16); g.bezierCurveTo(12, -2, 10, 14, 0, 14); g.bezierCurveTo(-10, 14, -12, -2, 0, -16); g.fill(); g.fillStyle = '#e8fbff'; g.beginPath(); g.ellipse(-4, 4, 2.5, 5, 0.3, 0, TAU); g.fill(); break;
    case 'area': g.fillStyle = '#3d8a2a'; g.beginPath(); g.arc(0, -3, 15, 0, TAU); g.fill(); g.fillStyle = '#5fbf3a'; g.beginPath(); g.arc(-5, -7, 8, 0, TAU); g.fill(); g.fillStyle = '#6b4a2a'; g.fillRect(-3, 8, 6, 10); break;
    case 'greed': g.fillStyle = '#ffcf3d'; g.beginPath(); g.moveTo(0, -17); g.bezierCurveTo(14, 0, 12, 15, 0, 15); g.bezierCurveTo(-12, 15, -14, 0, 0, -17); g.fill(); g.fillStyle = '#fff6c8'; g.beginPath(); g.ellipse(-4, 4, 2.5, 5, 0.3, 0, TAU); g.fill(); break;
    case 'reroll': g.strokeStyle = '#ffe08a'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 12, 0.3, 5.2); g.stroke(); g.fillStyle = '#ffe08a'; g.beginPath(); g.moveTo(12, -12); g.lineTo(14, 2); g.lineTo(2, -4); g.fill(); break;
    case 'revive': g.fillStyle = '#7be35a'; g.beginPath(); g.ellipse(-6, -2, 6, 12, -0.6, 0, TAU); g.ellipse(6, -2, 6, 12, 0.6, 0, TAU); g.fill(); g.strokeStyle = '#6b4a2a'; g.lineWidth = 3; g.beginPath(); g.moveTo(0, 6); g.lineTo(0, 17); g.stroke(); break;
    case 'heal': g.drawImage(SPR.acai, -20, -20, 40, 40); break;
    case 'seivaB': g.drawImage(SPR.gem3, -14, -15, 28, 30); break;
  }
  g.restore();
}
function iconCanvas(id, s) { const c = document.createElement('canvas'); c.width = c.height = s * 2; drawIcon(c.getContext('2d'), id, s * 2); return c; }
function footprint(g, x, y, s, col, rot) { g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s); g.fillStyle = col; g.beginPath(); g.ellipse(0, 2, 4, 6, 0, 0, TAU); g.fill(); g.beginPath(); g.ellipse(0, -6, 3, 3, 0, 0, TAU); g.fill(); for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(i * 2.6, 9.5, 1.3, 0, TAU); g.fill(); } g.restore(); }

// ---------------- WORLD CHUNKS ----------------
const CH = 256; let chunkCache = new Map(); let chunkK = 1;
function hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + (s || 0) * 1442695041) | 0; h = (h ^ (h >>> 13)) * 1274126177 | 0; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function chunk(cx, cy) {
  const key = cx + ',' + cy; let c = chunkCache.get(key); if (c) return c;
  if (chunkCache.size > 60) { const first = chunkCache.keys().next().value; chunkCache.delete(first); }
  c = document.createElement('canvas'); c.width = c.height = Math.ceil(CH * chunkK); const g = c.getContext('2d'); g.scale(chunkK, chunkK);
  let si = 0; const R = () => hash(cx, cy, si++);
  g.fillStyle = '#1d3a1f'; g.fillRect(0, 0, CH, CH);
  for (let nx = -1; nx <= 1; nx++) for (let ny = -1; ny <= 1; ny++) { let sj = 0; const Q = () => hash(cx + nx, cy + ny, 900 + sj++);
    for (let i = 0; i < 6; i++) { const x = Q() * CH + nx * CH, y = Q() * CH + ny * CH, r = 30 + Q() * 60; g.fillStyle = Q() < 0.5 ? 'rgba(40,80,35,.4)' : 'rgba(14,34,18,.4)'; g.beginPath(); g.ellipse(x, y, r, r * 0.7, Q() * 3, 0, TAU); g.fill(); } }
  for (let i = 0; i < 16; i++) { const x = R() * CH, y = R() * CH; g.fillStyle = ['#6b4a22', '#8a5a2b', '#a8642a', '#5a3d1c'][(R() * 4) | 0]; g.save(); g.translate(x, y); g.rotate(R() * TAU); g.beginPath(); g.ellipse(0, 0, 4, 2, 0, 0, TAU); g.fill(); g.restore(); }
  g.lineCap = 'round';
  for (let i = 0; i < 46; i++) { const x = R() * CH, y = R() * CH, h = 4 + R() * 6; g.strokeStyle = R() < 0.5 ? '#3f7a2c' : '#2f6224'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 2, y - h); g.moveTo(x, y); g.lineTo(x + 2, y - h * 0.9); g.moveTo(x, y); g.lineTo(x, y - h * 1.1); g.stroke(); }
  for (let i = 0; i < 6; i++) { const x = R() * CH, y = R() * CH; const col = ['#ff7eb6', '#ffe14d', '#ffffff', '#c58bff'][(R() * 4) | 0]; g.fillStyle = col; for (let p = 0; p < 5; p++) { const a = p / 5 * TAU; g.beginPath(); g.arc(x + Math.cos(a) * 2.4, y + Math.sin(a) * 2.4, 1.8, 0, TAU); g.fill(); } g.fillStyle = '#ffb627'; g.beginPath(); g.arc(x, y, 1.4, 0, TAU); g.fill(); }
  if (R() < 0.7) { const x = 30 + R() * (CH - 60), y = 30 + R() * (CH - 60); g.fillStyle = '#5e6a63'; g.beginPath(); g.ellipse(x, y, 10 + R() * 8, 7 + R() * 4, R(), 0, TAU); g.fill(); g.fillStyle = '#7d8a82'; g.beginPath(); g.ellipse(x - 2, y - 3, 6, 3, 0, 0, TAU); g.fill(); }
  for (let i = 0; i < 2; i++) if (R() < 0.6) { const x = 30 + R() * (CH - 60), y = 30 + R() * (CH - 60); fern(g, x, y, 14 + R() * 10, R()); }
  if (R() < 0.35) { const x = R() * CH, y = R() * CH; for (let m = 0; m < 3; m++) { const mx = x + m * 6 - 6, my = y + (m % 2) * 4; g.fillStyle = '#e8dcc0'; g.fillRect(mx - 1, my - 4, 2, 5); g.fillStyle = m === 1 ? '#d9442b' : '#c98a4b'; g.beginPath(); g.ellipse(mx, my - 4, 4, 2.6, 0, Math.PI, 0); g.fill(); } }
  if (R() < 0.45) { const x = 40 + R() * (CH - 80), y = 40 + R() * (CH - 80); g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x + 3, y + 6, 16, 7, 0, 0, TAU); g.fill(); g.fillStyle = '#5a3a1c'; g.beginPath(); g.ellipse(x, y, 14, 9, 0, 0, TAU); g.fill(); g.fillStyle = '#b8864f'; g.beginPath(); g.ellipse(x, y - 2, 12, 7, 0, 0, TAU); g.fill(); g.strokeStyle = '#8a5a2b'; g.lineWidth = 1; for (let r = 3; r < 11; r += 3) { g.beginPath(); g.ellipse(x, y - 2, r, r * 0.58, 0, 0, TAU); g.stroke(); } }
  chunkCache.set(key, c); return c;
}
function fern(g, x, y, s, r) { g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.ellipse(x, y + 2, s, s * 0.4, 0, 0, TAU); g.fill(); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.45 + r * 0.3; g.strokeStyle = i % 2 ? '#3e8a2a' : '#4fa833'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * s * 0.6, y + Math.sin(a) * s * 0.6 - 3, x + Math.cos(a) * s, y + Math.sin(a) * s * 0.8); g.stroke(); } }

// ---------------- STATE ----------------
let state = 'title'; let G = null, P = null;
let enemies = [], projs = [], ebul = [], gems = [], pickups = [], parts = [], nums = [], fx = [], prints = [], rings = [], snakes = [];
let uid = 0; let shake = 0, shakeX = 0, shakeY = 0, freeze = 0; let camX = 0, camY = 0;
const keys = {}; let joy = null; let DBG = { god: false, auto: false };
const ambient = []; for (let i = 0; i < 34; i++) ambient.push({ x: Math.random(), y: Math.random(), ph: Math.random() * TAU, s: rnd(0.5, 1.2) });

function stat(k) {
  const ps = P.pass, sl = shopLv;
  switch (k) {
    case 'dmg': return (1 + 0.1 * (ps.might || 0)) * (1 + 0.06 * sl('force'));
    case 'cd': return Math.max(0.45, 1 - 0.07 * (ps.haste || 0));
    case 'area': return 1 + 0.1 * (ps.area || 0);
    case 'speed': return 150 * (1 + 0.08 * (ps.swift || 0)) * (1 + 0.04 * sl('swift'));
    case 'magnet': return 80 * (1 + 0.35 * (ps.magnet || 0)) * (1 + 0.12 * sl('magnet'));
    case 'regen': return 0.3 * (ps.regen || 0);
    case 'maxHp': return 100 + 20 * (ps.heart || 0) + 12 * sl('roots');
  }
}
function newRun() {
  G = { t: 0, kills: 0, level: 1, xp: 0, xpNext: xpNeed(1), seeds: 0, pending: 0, chest: 0, bossIdx: 0, swarmIdx: 0, spawnAcc: 0, boss: null, bossesKilled: 0,
        rerolls: shopLv('reroll'), revive: shopLv('revive'), banner: null, ending: 0, dying: 0, won: false, hintT: 0, moved: 0, firstGemHint: 0, gemPitch: 0, gemPitchT: 0, dawnSaid: false, score: 0 };
  P = { x: 0, y: 0, r: 12, hp: 100, inv: 0, fx: 1, dirX: 1, dirY: 0, walk: 0, moving: false, w: {}, pass: {}, hurtT: 0, lastPrint: 0 };
  enemies = []; projs = []; ebul = []; gems = []; pickups = []; parts = []; nums = []; fx = []; prints = []; rings = []; snakes = [];
  addWeapon('seed'); P.hp = stat('maxHp'); camX = camY = 0;
  banner(t('goal'), '00:00 → 10:00', 3.2);
  // first enemies close for instant action
  for (let i = 0; i < 5; i++) { const a = rnd(0, TAU); spawnEnemy('bot', Math.cos(a) * 230, Math.sin(a) * 230); }
}
function addWeapon(id) { P.w[id] = { lvl: 1, cd: 0.3, ang: 0 }; }
function banner(text, sub, life, col) { G.banner = { text, sub, life: life || 2.5, max: life || 2.5, col: col || '#ffd37a' }; }

// ---------------- SPAWNING ----------------
function spawnEnemy(type, x, y) {
  const d = ED[type]; const hm = d.boss ? 1 : 1 + (G.t / 60) * 0.62 + Math.pow(G.t / 60, 2) * 0.03;
  const e = { id: ++uid, type, d, x, y, vx: 0, vy: 0, hp: d.hp * hm, max: d.hp * hm, r: d.r, flash: 0, ph: Math.random() * TAU, cdFF: 0, cdBoi: 0, shootT: rnd(1, 3), rot: 0, spd: d.spd * (d.boss ? 1 : rnd(0.9, 1.1) * (1 + Math.min(0.35, G.t / 1500))), dead: false, act: 0 };
  enemies.push(e); return e;
}
function spawnRadius() { return Math.hypot(W / 2 / ZOOM, H / 2 / ZOOM) + 40; }
function spawnAround(type) {
  const hw = W / 2 / ZOOM + 34, hh = H / 2 / ZOOM + 34; const per = 2 * (hw + hh); let r = Math.random() * per, x, y;
  if (r < 2 * hw) { x = r - hw; y = Math.random() < 0.5 ? -hh : hh; } else { r -= 2 * hw; y = r - hh; x = Math.random() < 0.5 ? -hw : hw; }
  return spawnEnemy(type, P.x + x + (P.dirX || 0) * 40, P.y + y + (P.dirY || 0) * 40);
}
function pickType() {
  const m = G.t / 60; const pool = [['bot', 10]];
  if (G.t > 40) pool.push(['saw', 4 + m * 1.2]);
  if (G.t > 120) pool.push(['ember', 2 + m * 0.5]);
  if (G.t > 200) pool.push(['tractor', 0.8 + m * 0.35]);
  let tot = 0; for (const p of pool) tot += p[1]; let r = Math.random() * tot; for (const p of pool) { r -= p[1]; if (r <= 0) return p[0]; } return 'bot';
}
function spawning(dt) {
  if (G.ending || G.dying) return;
  const rate = 1.8 + G.t / 60 * 1.3 + (G.t > 480 ? 2 : 0);
  const cap = 380;
  G.spawnAcc += rate * dt * (G.boss ? 0.6 : 1);
  while (G.spawnAcc >= 1) { G.spawnAcc--; if (enemies.length < cap) spawnAround(pickType()); }
  if (G.swarmIdx < SWARM_AT.length && G.t >= SWARM_AT[G.swarmIdx]) {
    const n = 26 + G.swarmIdx * 10; const R = spawnRadius() * 0.85;
    for (let i = 0; i < n; i++) { const a = i / n * TAU; spawnEnemy('smoke', P.x + Math.cos(a) * R, P.y + Math.sin(a) * R); }
    banner(t('swarm'), '', 2, '#c9ced6'); G.swarmIdx++; SFX.whip();
  }
  if (G.bossIdx < BOSS_AT.length && G.t >= BOSS_AT[G.bossIdx][0]) {
    const [, type] = BOSS_AT[G.bossIdx]; const e = spawnAround(type); G.boss = e; G.bossIdx++;
    banner(t('boss') + ': ' + t(ED[type].name), '', 3, '#ff6a4a'); SFX.boss(); shake = Math.max(shake, 14);
  }
  if (!G.dawnSaid && G.t > WIN_TIME - 45) { G.dawnSaid = true; banner(t('dawnSoon'), '', 2.5, '#ffd9a0'); }
}

// ---------------- GRID ----------------
const CELL = 64; const grid = new Map(); const gridPool = []; let gridUsed = [];
function gk(cx, cy) { return (cx + 30000) * 60000 + (cy + 30000); }
function gridBuild() {
  for (const a of gridUsed) { a.length = 0; gridPool.push(a); } gridUsed = []; grid.clear();
  for (const e of enemies) { if (e.dead) continue; const k = gk(Math.floor(e.x / CELL), Math.floor(e.y / CELL)); let a = grid.get(k); if (!a) { a = gridPool.pop() || []; grid.set(k, a); gridUsed.push(a); } a.push(e); }
}
function query(x, y, r, cb) {
  const x0 = Math.floor((x - r - 50) / CELL), x1 = Math.floor((x + r + 50) / CELL), y0 = Math.floor((y - r - 50) / CELL), y1 = Math.floor((y + r + 50) / CELL);
  for (let cx = x0; cx <= x1; cx++) for (let cy = y0; cy <= y1; cy++) { const a = grid.get(gk(cx, cy)); if (a) for (let i = 0; i < a.length; i++) { const e = a[i]; if (!e.dead && cb(e) === false) return; } }
}
function nearest(x, y, maxR, skip) {
  let best = null, bd = maxR * maxR;
  for (const e of enemies) { if (e.dead || (skip && skip.includes(e))) continue; const dx = e.x - x, dy = e.y - y, d = dx * dx + dy * dy; if (d < bd) { bd = d; best = e; } }
  return best;
}

// ---------------- COMBAT ----------------
function damage(e, amt, kx, ky, kb) {
  if (e.dead) return;
  amt = Math.round(amt * stat('dmg') * rnd(0.9, 1.1));
  e.hp -= amt; e.flash = 0.09;
  const res = 1 - (e.d.kbr || 0); if (kb) { const l = Math.hypot(kx, ky) || 1; e.vx += kx / l * kb * res; e.vy += ky / l * kb * res; }
  if (nums.length < 70) nums.push({ x: e.x + rnd(-6, 6), y: e.y - e.r, v: amt, life: 0.6, big: amt >= 40 });
  SFX.hit();
  if (e.d.boss && Math.random() < 0.15) freeze = Math.max(freeze, 0.03);
  if (e.hp <= 0) kill(e);
}
function kill(e, noDrop) {
  if (e.dead) return; e.dead = true; G.kills++;
  const col = { bot: '#d9822b', saw: '#c7ced6', tractor: '#f2b61c', ember: '#ff8a1f', smoke: '#7a7f87', boss1: '#c8261b', boss2: '#c7ced6', boss3: '#ff7b1f' }[e.type];
  burst(e.x, e.y, e.d.boss ? 60 : 9, col, e.d.boss ? 320 : 150);
  if (Math.random() < 0.35) burst(e.x, e.y, 3, '#7be35a', 90);
  SFX.kill();
  if (noDrop) return;
  if (e.d.boss) {
    shake = 22; freeze = 0.18; SFX.boom(); G.bossesKilled++; if (G.boss === e) G.boss = null;
    pickups.push({ type: 'chest', x: e.x, y: e.y, t: 0 });
    for (let i = 0; i < 14; i++) dropGem(e.x + rnd(-40, 40), e.y + rnd(-40, 40), 5);
    fx.push({ type: 'shock', x: e.x, y: e.y, r: 10, max: 260, life: 0.5 });
    return;
  }
  dropGem(e.x, e.y, e.d.xp);
  const r = Math.random();
  if (r < 0.007 && e.type !== 'smoke') pickups.push({ type: 'acai', x: e.x, y: e.y, t: 0 });
  else if (r < 0.0095) pickups.push({ type: 'wind', x: e.x, y: e.y, t: 0 });
}
function dropGem(x, y, v) {
  if (gems.length >= 320) { const g = gems[(Math.random() * gems.length) | 0]; g.v += v; return; }
  gems.push({ x, y, v, mag: false, vx: rnd(-40, 40), vy: rnd(-40, 40), t: 0 });
}
function burst(x, y, n, col, spd) {
  for (let i = 0; i < n && parts.length < 650; i++) { const a = rnd(0, TAU), s = rnd(0.3, 1) * spd; parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.25, 0.6), max: 0.6, size: rnd(2, 4.5), col }); }
}
function hurtPlayer(d) {
  if (P.inv > 0 || DBG.god || G.ending || G.dying) return;
  P.hp -= d; P.inv = 0.55; P.hurtT = 0.3; shake = Math.max(shake, 9); freeze = Math.max(freeze, 0.06); SFX.hurt();
  burst(P.x, P.y, 10, '#ff4d4d', 160);
  if (P.hp <= 0) {
    if (G.revive > 0) {
      G.revive--; P.hp = stat('maxHp') * 0.6; P.inv = 2.5; banner(t('revived'), '', 2.5, '#9be15d');
      rings.push({ x: P.x, y: P.y, r: 10, max: 380, dmg: 60, hit: new Set(), kb: 600 }); SFX.chest(); burst(P.x, P.y, 60, '#9be15d', 300);
    } else { P.hp = 0; G.dying = 1.6; SFX.die(); }
  }
}
function gainXP(v) {
  G.xp += v; G.seeds += v;
  while (G.xp >= G.xpNext) { G.xp -= G.xpNext; G.level++; G.xpNext = xpNeed(G.level); G.pending++; }
}

// ---------------- WEAPONS UPDATE ----------------
function wv(id, k) { const w = P.w[id]; return WEAPONS[id][k][w.lvl - 1]; }
function updateWeapons(dt) {
  const cdm = stat('cd'), am = stat('area');
  for (const id in P.w) {
    const w = P.w[id];
    if (id === 'ff') {
      const n = wv('ff', 'count'), R = wv('ff', 'radius') * am, dmg = wv('ff', 'dmg'); w.ang += wv('ff', 'speed') * dt;
      w.pos = [];
      for (let i = 0; i < n; i++) { const a = w.ang + i / n * TAU; const x = P.x + Math.cos(a) * R, y = P.y + Math.sin(a) * R; w.pos.push([x, y]);
        query(x, y, 12, e => { const dx = e.x - x, dy = e.y - y; if (dx * dx + dy * dy < (e.r + 9) * (e.r + 9) && G.t > e.cdFF) { e.cdFF = G.t + 0.35; damage(e, dmg, e.x - P.x, e.y - P.y, 90); if (Math.random() < 0.5) burst(x, y, 2, '#fff6a0', 80); } }); }
      continue;
    }
    w.cd -= dt; if (w.cd > 0) continue;
    if (id === 'seed') {
      const n = wv('seed', 'count'); const skip = []; let fired = false;
      for (let i = 0; i < n; i++) { let tg = nearest(P.x, P.y, 520, skip) || (skip[0]); if (!tg) break; skip.push(tg);
        const a = Math.atan2(tg.y - P.y, tg.x - P.x) + (i && tg === skip[0] ? rnd(-0.2, 0.2) : 0);
        projs.push({ x: P.x, y: P.y - 6, vx: Math.cos(a) * 540, vy: Math.sin(a) * 540, dmg: wv('seed', 'dmg'), pierce: wv('seed', 'pierce'), life: 1.1, hit: [], rot: a }); fired = true; }
      if (fired) { SFX.shoot(); w.cd = wv('seed', 'cd') * cdm; } else w.cd = 0.1;
    } else if (id === 'vine') {
      const sides = wv('vine', 'sides'), len = wv('vine', 'len') * am, dmg = wv('vine', 'dmg');
      for (let s = 0; s < sides; s++) {
        const dir = s === 0 ? P.fx : -P.fx; const x0 = P.x, y0 = P.y - 4;
        fx.push({ type: 'vine', x: x0, y: y0, dir, len, life: 0.22, max: 0.22 });
        query(x0 + dir * len / 2, y0, len / 2 + 30, e => { const lx = (e.x - x0) * dir, ly = e.y - y0; if (lx > -10 && lx < len + e.r && Math.abs(ly) < 26 + e.r) damage(e, dmg, dir, 0, 220); });
      }
      SFX.whip(); w.cd = wv('vine', 'cd') * cdm;
    } else if (id === 'prints') {
      if (P.moving) { const mine = prints.length; if (mine < wv('prints', 'max')) { prints.push({ x: P.x - P.dirX * 10, y: P.y - P.dirY * 10 + 8, rot: Math.atan2(-P.dirY, -P.dirX) + Math.PI / 2, life: 8, arm: 0.35 }); } w.cd = wv('prints', 'cd') * cdm; } else w.cd = 0.15;
    } else if (id === 'whistle') {
      rings.push({ x: P.x, y: P.y, r: 14, max: wv('whistle', 'maxR') * am, dmg: wv('whistle', 'dmg'), hit: new Set(), kb: 380 });
      SFX.whistle(); w.cd = wv('whistle', 'cd') * cdm;
    } else if (id === 'boi') {
      const n = wv('boi', 'count');
      for (let i = 0; i < n; i++) snakes.push({ x: P.x, y: P.y, a: rnd(0, TAU), life: wv('boi', 'life'), dmg: wv('boi', 'dmg'), trail: [], tg: null, spd: 300 });
      SFX.boi(); w.cd = wv('boi', 'cd') * cdm;
    }
  }
}

// ---------------- UPDATE ----------------
function inputVec() {
  let x = 0, y = 0;
  if (keys.ArrowLeft || keys.KeyA) x--; if (keys.ArrowRight || keys.KeyD) x++; if (keys.ArrowUp || keys.KeyW) y--; if (keys.ArrowDown || keys.KeyS) y++;
  if (joy) { const dx = joy.x - joy.ox, dy = joy.y - joy.oy, l = Math.hypot(dx, dy); if (l > 6) { x = dx / Math.max(l, 42); y = dy / Math.max(l, 42); } }
  if (DBG.auto) { const v = autoVec(); x = v[0]; y = v[1]; }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } return [x, y];
}
function autoVec() {
  let x = 0, y = 0;
  for (const e of enemies) { if (e.dead) continue; const dx = P.x - e.x, dy = P.y - e.y, d2 = dx * dx + dy * dy; if (d2 < 220 * 220) { const w = (e.d.boss ? 6 : 1) / Math.max(d2, 100); x += dx * w * 120; y += dy * w * 120; } }
  for (const b of ebul) { const dx = P.x - b.x, dy = P.y - b.y, d2 = dx * dx + dy * dy; if (d2 < 120 * 120) { x += dx / d2 * 200; y += dy / d2 * 200; } }
  let gx = 0, gy = 0, gd = 1e9; for (const g of gems) { const d = Math.hypot(g.x - P.x, g.y - P.y); if (d < gd) { gd = d; gx = g.x - P.x; gy = g.y - P.y; } }
  for (const p of pickups) { const d = Math.hypot(p.x - P.x, p.y - P.y); if (d < 400) { gd = d * 0.3; gx = p.x - P.x; gy = p.y - P.y; } }
  if (gd < 1e9) { const l = Math.hypot(gx, gy) || 1; const k = Math.hypot(x, y) > 1.5 ? 0.6 : 1.6; x += gx / l * k; y += gy / l * k; }
  x += Math.cos(G.t * 0.3) * 0.25; y += Math.sin(G.t * 0.23) * 0.25;
  return [x, y];
}
function update(dt) {
  G.t += dt;
  if (G.banner) { G.banner.life -= dt; if (G.banner.life <= 0) G.banner = null; }
  // player
  const [ix, iy] = G.dying ? [0, 0] : inputVec(); const sp = stat('speed');
  P.moving = Math.abs(ix) + Math.abs(iy) > 0.05;
  if (P.moving) { P.x += ix * sp * dt; P.y += iy * sp * dt; P.walk += dt * 12; const l = Math.hypot(ix, iy); P.dirX = ix / l; P.dirY = iy / l; if (Math.abs(ix) > 0.1) P.fx = ix > 0 ? 1 : -1; G.moved += dt; }
  if (P.moving && Math.random() < 0.25) parts.push({ x: P.x + rnd(-5, 5), y: P.y + 14, vx: rnd(-10, 10), vy: rnd(-20, -5), life: 0.4, max: 0.4, size: 2.5, col: 'rgba(120,90,50,.8)' });
  P.inv -= dt; P.hurtT -= dt; P.hp = Math.min(stat('maxHp'), P.hp + stat('regen') * dt);
  camX = lerp(camX, P.x, 1 - Math.pow(0.0005, dt)); camY = lerp(camY, P.y, 1 - Math.pow(0.0005, dt));
  spawning(dt);
  gridBuild();
  if (!G.dying && !G.ending) updateWeapons(dt);
  // enemies
  const R = spawnRadius();
  for (const e of enemies) {
    if (e.dead) continue;
    e.flash -= dt; let dx = P.x - e.x, dy = P.y - e.y; const d = Math.hypot(dx, dy) || 1;
    if (G.ending) { e.vx -= dx / d * 400 * dt; e.vy -= dy / d * 400 * dt; }
    let sp = e.spd;
    if (e.type === 'ember' && d < 240) sp = -20;
    if (e.type === 'boss1') { e.act -= dt; if (e.act < -3) e.act = 0.9; if (e.act > 0) sp = 260; else if (e.act > -0.6) sp = 0; }
    if (!G.ending) { e.x += dx / d * sp * dt; e.y += dy / d * sp * dt; }
    e.x += e.vx * dt; e.y += e.vy * dt; const damp = Math.pow(0.002, dt); e.vx *= damp; e.vy *= damp;
    if (e.d.spin) e.rot += dt * (e.d.boss ? 6 : 14);
    if (e.d.ranged && !G.ending) {
      e.shootT -= dt;
      if (e.shootT <= 0 && d < 520) {
        if (e.type === 'boss3') { e.shootT = 2.2; const n = 18; const off = rnd(0, TAU); for (let i = 0; i < n; i++) { const a = off + i / n * TAU; ebul.push({ x: e.x, y: e.y, vx: Math.cos(a) * 170, vy: Math.sin(a) * 170, life: 4, dmg: 12, r: 7 }); } SFX.boom(); }
        else { e.shootT = rnd(2.4, 3.2); ebul.push({ x: e.x, y: e.y, vx: dx / d * 190, vy: dy / d * 190, life: 3.2, dmg: 9, r: 5 }); }
      }
    }
    if (e.type === 'boss2' && !G.ending) { e.act -= dt; if (e.act <= 0) { e.act = 1.8; for (let i = 0; i < 3; i++) { const a = rnd(0, TAU); spawnEnemy('saw', e.x + Math.cos(a) * 40, e.y + Math.sin(a) * 40); } } }
    // separation within same cell
    const a = grid.get(gk(Math.floor(e.x / CELL), Math.floor(e.y / CELL)));
    if (a && a.length > 1) for (let i = 0, c = 0; i < a.length && c < 6; i++) { const o = a[i]; if (o === e || o.dead) continue; c++; const sx = e.x - o.x, sy = e.y - o.y, rr2 = e.r + o.r; const d2 = sx * sx + sy * sy; if (d2 < rr2 * rr2 && d2 > 0.01) { const dd = Math.sqrt(d2), push = (rr2 - dd) * 0.5; const wE = e.d.boss ? 0.1 : 1; e.x += sx / dd * push * wE; e.y += sy / dd * push * wE; } }
    if (d < e.r + P.r && !G.ending) hurtPlayer(e.d.dmg * (1 + G.t / 60 * 0.1));
    if (!e.d.boss && d > R * 1.7) { const ang = Math.atan2(dy, dx) + rnd(-0.5, 0.5); e.x = P.x + Math.cos(ang) * R; e.y = P.y + Math.sin(ang) * R; }
    if (G.ending && d > R * 1.2) e.dead = true;
  }
  // projectiles
  for (const p of projs) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt;
    query(p.x, p.y, 8, e => { if (p.life <= 0 || p.hit.includes(e)) return; const dx = e.x - p.x, dy = e.y - p.y; if (dx * dx + dy * dy < (e.r + 5) ** 2) { p.hit.push(e); damage(e, p.dmg, p.vx, p.vy, 140); burst(p.x, p.y, 3, '#c98a4b', 90); if (--p.pierce < 0) { p.life = 0; return false; } } });
  }
  projs = projs.filter(p => p.life > 0);
  for (const b of ebul) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (Math.hypot(b.x - P.x, b.y - P.y) < b.r + P.r - 2 && !G.ending) { hurtPlayer(b.dmg); b.life = 0; } if (G.ending) b.life = 0; }
  ebul = ebul.filter(b => b.life > 0);
  // footprints
  for (const f of prints) {
    f.life -= dt; f.arm -= dt; if (f.arm > 0 || f.life <= 0) continue;
    let trig = false; query(f.x, f.y, 20, e => { if (Math.hypot(e.x - f.x, e.y - f.y) < e.r + 14) { trig = true; return false; } });
    if (trig) { f.life = 0; const br = wv('prints', 'blast') * stat('area'), dmg = wv('prints', 'dmg');
      query(f.x, f.y, br, e => { const dx = e.x - f.x, dy = e.y - f.y; if (dx * dx + dy * dy < (br + e.r) ** 2) damage(e, dmg, dx, dy, 260); });
      fx.push({ type: 'thorns', x: f.x, y: f.y, r: br, life: 0.35, max: 0.35 }); burst(f.x, f.y, 16, '#9be15d', 260); burst(f.x, f.y, 8, '#6b4a22', 200); shake = Math.max(shake, 4); SFX.boom(); }
  }
  prints = prints.filter(f => f.life > 0);
  // rings
  for (const r of rings) {
    r.r += 520 * dt;
    query(r.x, r.y, r.r, e => { if (r.hit.has(e.id)) return; const d = Math.hypot(e.x - r.x, e.y - r.y); if (d < r.r + e.r) { r.hit.add(e.id); damage(e, r.dmg, e.x - r.x, e.y - r.y, r.kb); } });
  }
  rings = rings.filter(r => r.r < r.max);
  // boitata
  for (const s of snakes) {
    s.life -= dt; if (!s.tg || s.tg.dead || Math.random() < 0.02) s.tg = nearest(s.x, s.y, 450);
    let ta = s.a; if (s.tg) ta = Math.atan2(s.tg.y - s.y, s.tg.x - s.x); else ta += Math.sin(G.t * 4) * 0.2;
    let da = ((ta - s.a + Math.PI * 3) % TAU) - Math.PI; s.a += clamp(da, -7 * dt, 7 * dt);
    s.x += Math.cos(s.a) * s.spd * dt; s.y += Math.sin(s.a) * s.spd * dt;
    s.trail.unshift([s.x, s.y]); if (s.trail.length > 14) s.trail.pop();
    if (Math.random() < 0.5) parts.push({ x: s.x, y: s.y, vx: rnd(-20, 20), vy: rnd(-40, -10), life: 0.35, max: 0.35, size: 3, col: Math.random() < 0.5 ? '#ff8a1f' : '#5cc8ff' });
    query(s.x, s.y, 16, e => { if (Math.hypot(e.x - s.x, e.y - s.y) < e.r + 11 && G.t > e.cdBoi) { e.cdBoi = G.t + 0.3; damage(e, s.dmg, Math.cos(s.a), Math.sin(s.a), 160); } });
  }
  snakes = snakes.filter(s => s.life > 0);
  // gems
  const mr = stat('magnet');
  G.gemPitchT -= dt; if (G.gemPitchT <= 0) G.gemPitch = 0;
  for (const g of gems) {
    g.t += dt; g.x += g.vx * dt; g.y += g.vy * dt; g.vx *= 0.9; g.vy *= 0.9;
    const dx = P.x - g.x, dy = P.y - g.y, d = Math.hypot(dx, dy) || 1;
    if (d < mr || g.mag) { g.mag = true; const s = 260 + g.t * 40 + (g.mag2 ? 500 : 0); g.x += dx / d * s * dt; g.y += dy / d * s * dt; }
    if (d < P.r + 8) { g.dead = true; gainXP(g.v); SFX.gem(G.gemPitch++); G.gemPitchT = 0.4; if (!G.firstGemHint) G.firstGemHint = 1; }
  }
  gems = gems.filter(g => !g.dead);
  for (const p of pickups) {
    p.t += dt; const d = Math.hypot(P.x - p.x, P.y - p.y);
    if (d < P.r + 16) { p.dead = true;
      if (p.type === 'acai') { P.hp = Math.min(stat('maxHp'), P.hp + 40); burst(P.x, P.y, 14, '#c58bff', 140); SFX.level(); }
      else if (p.type === 'wind') { for (const g of gems) { g.mag = true; g.mag2 = true; } SFX.whistle(); fx.push({ type: 'shock', x: P.x, y: P.y, r: 10, max: 200, life: 0.4, col: '#bff5ff' }); }
      else if (p.type === 'chest') { G.chest++; G.pending++; P.hp = Math.min(stat('maxHp'), P.hp + stat('maxHp') * 0.3); SFX.chest(); burst(p.x, p.y, 40, '#ffcf3d', 260); }
    }
  }
  pickups = pickups.filter(p => !p.dead);
  enemies = enemies.filter(e => !e.dead);
  // win / end
  if (!G.ending && !G.dying && G.t >= WIN_TIME) { G.ending = 3; G.won = true; for (const e of enemies) { burst(e.x, e.y, 4, '#ffd37a', 120); if (e.d.boss) kill(e, true); } banner(t('winTitle'), '', 3, '#ffe9a0'); SFX.win(); }
  if (G.ending) { G.ending -= dt; if (G.ending <= 0) endRun(true); }
  if (G.dying) { G.dying -= dt; if (G.dying <= 0) endRun(false); }
  if (G.pending > 0 && !G.ending && !G.dying) openLevelUp();
}
function updateFx(dt) {
  for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.92; p.vy *= 0.92; p.life -= dt; }
  parts = parts.filter(p => p.life > 0);
  for (const n of nums) { n.y -= 34 * dt; n.life -= dt; } nums = nums.filter(n => n.life > 0);
  for (const f of fx) { f.life -= dt; if (f.type === 'shock') f.r += (f.max - f.r) * Math.min(1, dt * 10); } fx = fx.filter(f => f.life > 0);
  shake *= Math.pow(0.0008, dt); if (shake < 0.3) shake = 0; shakeX = rnd(-shake, shake); shakeY = rnd(-shake, shake);
}

// ---------------- RENDER ----------------
function dawnAmt() { if (!G) return 0; return clamp((G.t - (WIN_TIME - 60)) / 60, 0, 1); }
function render(now) {
  const T = now / 1000;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#1d3a1f'; ctx.fillRect(0, 0, cv.width, cv.height);
  const s = DPR * ZOOM; const ox = W / 2 / ZOOM - camX + shakeX / ZOOM, oy = H / 2 / ZOOM - camY + shakeY / ZOOM;
  ctx.setTransform(s, 0, 0, s, ox * s, oy * s);
  const hw = W / 2 / ZOOM, hh = H / 2 / ZOOM;
  const vx0 = camX - hw - 60, vx1 = camX + hw + 60, vy0 = camY - hh - 60, vy1 = camY + hh + 60;
  for (let cx = Math.floor((camX - hw) / CH); cx <= Math.floor((camX + hw) / CH); cx++) for (let cy = Math.floor((camY - hh) / CH); cy <= Math.floor((camY + hh) / CH); cy++) ctx.drawImage(chunk(cx, cy), cx * CH, cy * CH, CH + 0.5, CH + 0.5);
  if (state !== 'title' && G) {
    // footprints
    for (const f of prints) { ctx.globalAlpha = f.arm > 0 ? 0.4 : 0.6 + Math.sin(T * 8) * 0.25; footprint(ctx, f.x, f.y, 1.4, '#e0a764', f.rot); ctx.globalAlpha = 1; }
    // gems
    for (const g of gems) { if (g.x < vx0 || g.x > vx1 || g.y < vy0 || g.y > vy1) continue; const sp = g.v >= 20 ? SPR.gem3 : g.v >= 5 ? SPR.gem2 : SPR.gem1; const w = sp.width / SS, h = sp.height / SS; ctx.drawImage(sp, g.x - w / 2, g.y - h / 2 + Math.sin(T * 4 + g.x) * 1.5, w, h); }
    for (const p of pickups) { const sp = SPR[p.type]; const w = sp.width / SS, h = sp.height / SS; const b = Math.sin(T * 3 + p.x) * 3; ctx.drawImage(sp, p.x - w / 2, p.y - h / 2 + b, w, h); }
    // rings
    for (const r of rings) { const a = 1 - r.r / r.max; ctx.strokeStyle = `rgba(191,245,255,${a * 0.8})`; ctx.lineWidth = 6 * a + 2; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, TAU); ctx.stroke(); ctx.strokeStyle = `rgba(255,255,255,${a * 0.5})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(r.x, r.y, r.r * 0.85, 0, TAU); ctx.stroke(); }
    // enemies (sorted by y for depth: cheap insertion is fine)
    enemies.sort((a, b) => a.y - b.y);
    for (const e of enemies) {
      if (e.x < vx0 - 60 || e.x > vx1 + 60 || e.y < vy0 - 60 || e.y > vy1 + 60) continue;
      const sp = SPR[e.type]; const w = e.d.w, h = e.d.h; const bob = Math.sin(T * 10 + e.ph) * 1.5;
      if (e.d.spin) { ctx.save(); ctx.translate(e.x, e.y + bob); ctx.rotate(e.rot); ctx.drawImage(sp, -w / 2, -h / 2, w, h); ctx.restore(); }
      else { const flip = P.x < e.x ? -1 : 1; if (flip < 0) { ctx.save(); ctx.translate(e.x, 0); ctx.scale(-1, 1); ctx.drawImage(sp, -w / 2, e.y - h / 2 + bob, w, h); ctx.restore(); } else ctx.drawImage(sp, e.x - w / 2, e.y - h / 2 + bob, w, h); }
      if (e.flash > 0) { ctx.globalAlpha = 0.7; const fs = SPR[e.type + '_f']; if (e.d.spin) { ctx.save(); ctx.translate(e.x, e.y + bob); ctx.rotate(e.rot); ctx.drawImage(fs, -w / 2, -h / 2, w, h); ctx.restore(); } else { ctx.save(); ctx.translate(e.x, 0); ctx.scale(P.x < e.x ? -1 : 1, 1); ctx.drawImage(fs, -w / 2, e.y - h / 2 + bob, w, h); ctx.restore(); } ctx.globalAlpha = 1; }
      if (e.type === 'boss1' && e.act > 0) { ctx.fillStyle = 'rgba(255,80,40,.25)'; ctx.beginPath(); ctx.arc(e.x, e.y, e.r + 10, 0, TAU); ctx.fill(); }
    }
    // projectiles
    for (const p of projs) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = '#7be35a'; ctx.beginPath(); ctx.ellipse(-8, 0, 5, 1.6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#8a5a2b'; ctx.beginPath(); ctx.ellipse(0, 0, 5.5, 3.6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#c98a4b'; ctx.beginPath(); ctx.ellipse(1, -1, 2.5, 1.4, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    // snakes
    for (const s of snakes) { const n = s.trail.length; for (let i = n - 1; i >= 0; i--) { const [x, y] = s.trail[i]; const k = 1 - i / n; ctx.fillStyle = i === 0 ? '#ffe08a' : (i % 3 === 0 ? '#5cc8ff' : '#ff7a1f'); ctx.beginPath(); ctx.arc(x, y, 4 + k * 7, 0, TAU); ctx.fill(); } ctx.fillStyle = '#2a0500'; const ex = Math.cos(s.a + 1.57) * 4, ey = Math.sin(s.a + 1.57) * 4; ctx.beginPath(); ctx.arc(s.x + ex, s.y + ey, 1.8, 0, TAU); ctx.arc(s.x - ex, s.y - ey, 1.8, 0, TAU); ctx.fill(); }
    // player
    drawPlayer(T);
    // vine slashes / effects
    for (const f of fx) {
      const k = f.life / (f.max || 0.4);
      if (f.type === 'vine') { ctx.save(); ctx.translate(f.x, f.y); ctx.scale(f.dir, 1); ctx.globalAlpha = Math.min(1, k * 1.6); ctx.strokeStyle = '#3e8a2a'; ctx.lineWidth = 10 * k + 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(6, 0); ctx.quadraticCurveTo(f.len * 0.5, -30 * (1 - k) - 14, f.len, 0); ctx.stroke(); ctx.strokeStyle = '#9be15d'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#9be15d'; for (let i = 1; i < 5; i++) { const x = f.len * i / 5; ctx.beginPath(); ctx.ellipse(x, -10 * Math.sin(i), 5, 2.2, 0.6, 0, TAU); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1; }
      else if (f.type === 'thorns') { ctx.save(); ctx.translate(f.x, f.y); ctx.globalAlpha = k; ctx.fillStyle = '#5fbf3a'; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; const r1 = f.r * (1 - k * 0.4); ctx.beginPath(); ctx.moveTo(Math.cos(a - 0.12) * 8, Math.sin(a - 0.12) * 8); ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); ctx.lineTo(Math.cos(a + 0.12) * 8, Math.sin(a + 0.12) * 8); ctx.fill(); } ctx.restore(); ctx.globalAlpha = 1; }
      else if (f.type === 'shock') { ctx.strokeStyle = f.col || 'rgba(255,220,150,1)'; ctx.globalAlpha = k; ctx.lineWidth = 8 * k + 1; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
    }
    for (const b of ebul) { ctx.fillStyle = '#ff5a1f'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * 0.5, 0, TAU); ctx.fill(); }
    for (const p of parts) { ctx.globalAlpha = clamp(p.life / p.max * 1.5, 0, 1); ctx.fillStyle = p.col; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); } ctx.globalAlpha = 1;
    // HP bar under player
    const mh = stat('maxHp'); if (P.hp < mh) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(P.x - 16, P.y + 19, 32, 5); ctx.fillStyle = P.hp / mh < 0.3 ? '#ff4d4d' : '#7be35a'; ctx.fillRect(P.x - 15, P.y + 20, 30 * P.hp / mh, 3); }
    // damage numbers
    ctx.textAlign = 'center'; for (const n of nums) { ctx.globalAlpha = clamp(n.life * 2.5, 0, 1); ctx.font = `bold ${n.big ? 16 : 11}px "Trebuchet MS",sans-serif`; ctx.fillStyle = '#000'; ctx.fillText(n.v, n.x + 1, n.y + 1); ctx.fillStyle = n.big ? '#ffd34d' : '#fff'; ctx.fillText(n.v, n.x, n.y); } ctx.globalAlpha = 1;
  } else { drawTitleScene(T); }
  // ---- lighting (screen space)
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const dawn = dawnAmt(); const px = (P && state !== 'title' ? (P.x - camX) * ZOOM : 0) + W / 2, py = (P && state !== 'title' ? (P.y - camY) * ZOOM : 0) + H / 2;
  const dark = 0.5 * (1 - dawn);
  const gr = ctx.createRadialGradient(px, py, 90 * ZOOM, px, py, Math.max(W, H) * 0.72);
  gr.addColorStop(0, `rgba(4,10,32,${dark * 0.15})`); gr.addColorStop(1, `rgba(4,8,26,${dark + 0.15})`);
  ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  if (dawn > 0) { ctx.fillStyle = `rgba(255,170,90,${dawn * 0.18})`; ctx.fillRect(0, 0, W, H); }
  // glows (additive, world → screen)
  ctx.globalCompositeOperation = 'lighter';
  const toS = (x, y) => [(x - camX) * ZOOM + W / 2 + shakeX, (y - camY) * ZOOM + H / 2 + shakeY];
  const glow = (sp, x, y, r, a) => { const [sx, sy] = toS(x, y); if (sx < -r || sy < -r || sx > W + r || sy > H + r) return; ctx.globalAlpha = a; ctx.drawImage(sp, sx - r, sy - r, r * 2, r * 2); };
  if (state !== 'title' && G) {
    glow(SPR.glowO, P.x, P.y - 16, 46 * ZOOM, 0.55 + Math.sin(T * 9) * 0.1);
    if (P.w.ff && P.w.ff.pos) for (const [x, y] of P.w.ff.pos) glow(SPR.glowY, x, y, 30 * ZOOM, 0.9);
    for (const e of enemies) if (e.type === 'ember' || e.type === 'boss3') glow(SPR.glowO, e.x, e.y, (e.type === 'boss3' ? 120 : 34) * ZOOM, 0.6);
    for (const b of ebul) glow(SPR.glowO, b.x, b.y, 18 * ZOOM, 0.8);
    for (const s of snakes) glow(SPR.glowB, s.x, s.y, 50 * ZOOM, 0.6);
    for (const g of gems) if (g.v >= 5) glow(g.v >= 20 ? SPR.glowY : SPR.glowB, g.x, g.y, 16 * ZOOM, 0.5);
    for (const p of pickups) glow(SPR.glowY, p.x, p.y, 34 * ZOOM, 0.5 + Math.sin(T * 4) * 0.2);
  }
  for (const a of ambient) { const x = ((a.x * W + Math.sin(T * 0.3 * a.s + a.ph) * 40 - (state !== 'title' ? camX * 0.3 * ZOOM : T * 8)) % W + W) % W, y = ((a.y * H + Math.cos(T * 0.25 * a.s + a.ph) * 30 - (state !== 'title' ? camY * 0.3 * ZOOM : 0)) % H + H) % H; const fl = 0.5 + 0.5 * Math.sin(T * 2 * a.s + a.ph); ctx.globalAlpha = fl * 0.7 * (1 - dawn); ctx.drawImage(SPR.glowY, x - 9, y - 9, 18, 18); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  if (P && P.hurtT > 0) { ctx.fillStyle = `rgba(255,0,0,${P.hurtT * 0.5})`; ctx.fillRect(0, 0, W, H); }
  if (state !== 'title' && G && !DBG.nohud) drawHUD(T);
  if (joy && state === 'play') { ctx.globalAlpha = 0.35; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(joy.ox, joy.oy, 46, 0, TAU); ctx.stroke(); const dx = joy.x - joy.ox, dy = joy.y - joy.oy, l = Math.hypot(dx, dy), k = l > 46 ? 46 / l : 1; ctx.globalAlpha = 0.55; ctx.fillStyle = '#9be15d'; ctx.beginPath(); ctx.arc(joy.ox + dx * k, joy.oy + dy * k, 20, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
}
function drawPlayer(T) {
  const x = P.x, y = P.y; const blink = P.inv > 0 && Math.floor(T * 20) % 2 === 0 && !G.dying; if (blink) return;
  ctx.save(); ctx.translate(x, y);
  if (G.dying) { ctx.rotate((1.6 - G.dying) * 1.2); ctx.globalAlpha = clamp(G.dying, 0, 1); }
  const f = P.fx, wk = P.moving ? Math.sin(P.walk) : 0;
  ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 15, 11, 4, 0, 0, TAU); ctx.fill();
  // legs + BACKWARD feet (toes point opposite to facing)
  ctx.strokeStyle = '#7a4524'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  [[-3, wk], [3, -wk]].forEach(([lx, k]) => { ctx.beginPath(); ctx.moveTo(lx, 5); ctx.lineTo(lx + k * 3, 13); ctx.stroke(); ctx.fillStyle = '#8a5030'; ctx.beginPath(); ctx.ellipse(lx + k * 3 - f * 3, 14, 4.2, 2.2, 0, 0, TAU); ctx.fill(); });
  // leaf skirt
  ctx.fillStyle = '#3e8a2a'; for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(i * 3.2 - 2, 0); ctx.lineTo(i * 3.6, 8 + (i % 2 ? 1 : 0)); ctx.lineTo(i * 3.2 + 2, 0); ctx.fill(); }
  // torso
  ctx.fillStyle = '#a0623a'; ctx.beginPath(); ctx.ellipse(0, -3, 6.5, 7, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#5fbf3a'; ctx.fillRect(-7, -1, 14, 3);
  // arms
  ctx.strokeStyle = '#a0623a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(-9, -1 - wk * 2); ctx.moveTo(5, -6); ctx.lineTo(9, -1 + wk * 2); ctx.stroke();
  // head
  ctx.fillStyle = '#b06d40'; ctx.beginPath(); ctx.arc(0, -15, 8, 0, TAU); ctx.fill();
  // flaming hair
  for (let i = -3; i <= 3; i++) { const h = 9 + Math.sin(T * 14 + i * 1.7) * 2.5 + (3 - Math.abs(i)) * 1.6; const bx = i * 2.4; ctx.fillStyle = i % 2 ? '#ff5a1f' : '#ff8a1f'; ctx.beginPath(); ctx.moveTo(bx - 3, -18); ctx.quadraticCurveTo(bx - f * 2 + Math.sin(T * 10 + i) * 1.5, -20 - h * 0.6, bx - f * 3, -19 - h); ctx.quadraticCurveTo(bx + 2, -21 - h * 0.4, bx + 3, -18); ctx.fill(); }
  ctx.fillStyle = '#ffd34d'; ctx.beginPath(); ctx.ellipse(-f * 1, -23, 4, 3, 0, 0, TAU); ctx.fill();
  // face
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(f * 2 - 3, -14, 2.2, 2.6, 0, 0, TAU); ctx.ellipse(f * 2 + 3, -14, 2.2, 2.6, 0, 0, TAU); ctx.fill();
  ctx.fillStyle = '#1a0d05'; ctx.beginPath(); ctx.arc(f * 2.8 - 3, -13.6, 1.2, 0, TAU); ctx.arc(f * 2.8 + 3, -13.6, 1.2, 0, TAU); ctx.fill();
  ctx.strokeStyle = '#5a2c10'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.arc(f * 2, -10.5, 2.2, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.restore();
}
function drawTitleScene(T) {
  // a little Curupira running in circles at center for the title backdrop
  const s = DPR * ZOOM; camX = Math.sin(T * 0.1) * 300; camY = T * 12;
}
function fmtTime(s) { s = Math.max(0, Math.floor(s)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
const iconCache = {};
function cachedIcon(id) { return iconCache[id] || (iconCache[id] = iconCanvas(id, 24)); }
function drawHUD(T) {
  const top = (window.visualViewport ? 0 : 0);
  // XP bar
  ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, W, 14);
  const xg = ctx.createLinearGradient(0, 0, W, 0); xg.addColorStop(0, '#3fa82a'); xg.addColorStop(1, '#b6f56a');
  ctx.fillStyle = xg; ctx.fillRect(0, 0, W * clamp(G.xp / G.xpNext, 0, 1), 14);
  ctx.fillStyle = 'rgba(255,255,255,.25)'; ctx.fillRect(0, 0, W * clamp(G.xp / G.xpNext, 0, 1), 4);
  ctx.font = 'bold 12px "Trebuchet MS",sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.fillText(t('lvl') + ' ' + G.level, 6, 11);
  // timer + sun/moon progress
  const small = W < 520;
  ctx.textAlign = 'center'; ctx.font = `900 ${small ? 24 : 30}px "Trebuchet MS",sans-serif`;
  const tt = fmtTime(G.t); ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillText(tt, W / 2 + 2, (small ? 42 : 48) + 2); ctx.fillStyle = G.t > WIN_TIME - 60 ? '#ffd9a0' : '#fff'; ctx.fillText(tt, W / 2, small ? 42 : 48);
  const pw = Math.min(200, W * 0.4), py = small ? 52 : 58; ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.fillRect(W / 2 - pw / 2, py, pw, 5);
  const pr = clamp(G.t / WIN_TIME, 0, 1); const pg = ctx.createLinearGradient(W / 2 - pw / 2, 0, W / 2 + pw / 2, 0); pg.addColorStop(0, '#3a4a8a'); pg.addColorStop(0.8, '#8a5aa0'); pg.addColorStop(1, '#ffb35c'); ctx.fillStyle = pg; ctx.fillRect(W / 2 - pw / 2, py, pw * pr, 5);
  ctx.fillStyle = '#e8ecff'; ctx.beginPath(); ctx.arc(W / 2 - pw / 2 - 8, py + 2.5, 4, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffcf3d'; ctx.beginPath(); ctx.arc(W / 2 + pw / 2 + 8, py + 2.5, 4.5, 0, TAU); ctx.fill();
  // kills
  ctx.font = 'bold 14px "Trebuchet MS",sans-serif'; ctx.fillStyle = '#fff';
  if (small) { ctx.textAlign = 'center'; ctx.fillText(t('kills') + ' ' + G.kills, W / 2, py + 20); } else { ctx.textAlign = 'right'; ctx.fillText(t('kills') + ' ' + G.kills, W - 102, 34); }
  // weapons/passives icons
  let ix = 6; const iy = 20; const isz = small ? 20 : 24;
  for (const id in P.w) { ctx.drawImage(cachedIcon(id), ix, iy, isz, isz); ctx.fillStyle = '#ffd37a'; ctx.font = 'bold 9px sans-serif'; ctx.textAlign = 'left'; ctx.fillText(P.w[id].lvl, ix + isz - 5, iy + isz); ix += isz + 3; }
  ix = 6; for (const id in P.pass) { ctx.drawImage(cachedIcon(id), ix, iy + isz + 3, isz * 0.8, isz * 0.8); ix += isz * 0.8 + 3; }
  // boss bar
  if (G.boss && !G.boss.dead) { const bw = Math.min(420, W * 0.8), by = small ? 80 : 74; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(W / 2 - bw / 2 - 2, by - 2, bw + 4, 14); ctx.fillStyle = '#c8261b'; ctx.fillRect(W / 2 - bw / 2, by, bw * clamp(G.boss.hp / G.boss.max, 0, 1), 10); ctx.fillStyle = '#fff'; ctx.font = 'bold 11px "Trebuchet MS",sans-serif'; ctx.textAlign = 'center'; ctx.fillText(t(G.boss.d.name), W / 2, by + 9); }
  // banner
  if (G.banner) { const b = G.banner; const k = b.life / b.max; const a = clamp(Math.min(k * 4, (1 - k) * 8), 0, 1); const sc = 1 + Math.max(0, (k - 0.85)) * 3; ctx.save(); ctx.globalAlpha = a; ctx.translate(W / 2, H * 0.3); ctx.scale(sc, sc); ctx.textAlign = 'center'; ctx.font = `900 ${small ? 26 : 38}px "Trebuchet MS",sans-serif`; ctx.fillStyle = '#000'; ctx.fillText(b.text, 3, 3); ctx.fillStyle = b.col; ctx.fillText(b.text, 0, 0); if (b.sub) { ctx.font = 'bold 15px "Trebuchet MS",sans-serif'; ctx.fillStyle = '#fff'; ctx.fillText(b.sub, 0, 26); } ctx.restore(); }
  // onboarding
  if (G.t < 12 && (G.moved < 1.2 || G.t < 4)) { const a = clamp((12 - G.t), 0, 1) * (0.75 + Math.sin(T * 5) * 0.25); hintBox(isTouch ? t('hintMoveTouch') : t('hintMove'), H * 0.72, a); if (!isTouch) drawKeys(W / 2, H * 0.72 - 58, a); }
  else if (G.firstGemHint === 0 && G.t < 30 && gems.length) { hintBox(t('hintSeeds'), H * 0.72, 0.9); }
  if (G.firstGemHint === 1) { G.firstGemHint = 2; }
}
function hintBox(txt, y, a) { ctx.save(); ctx.globalAlpha = a; ctx.font = `bold ${W < 520 ? 15 : 18}px "Trebuchet MS",sans-serif`; ctx.textAlign = 'center'; const w = ctx.measureText(txt).width + 30; ctx.fillStyle = 'rgba(8,20,12,.8)'; rr(ctx, W / 2 - w / 2, y - 22, w, 34, 12); ctx.fill(); ctx.strokeStyle = '#9be15d'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#fff3d0'; ctx.fillText(txt, W / 2, y); ctx.restore(); }
function drawKeys(x, y, a) { ctx.save(); ctx.globalAlpha = a; const k = (cx, cy, l) => { ctx.fillStyle = 'rgba(255,255,255,.9)'; rr(ctx, cx - 14, cy - 14, 28, 28, 5); ctx.fill(); ctx.fillStyle = '#1d3a1f'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(l, cx, cy + 5); }; k(x, y - 16, 'W'); k(x - 31, y + 15, 'A'); k(x, y + 15, 'S'); k(x + 31, y + 15, 'D'); ctx.restore(); }

// ---------------- UI SCREENS ----------------
const screens = ['title', 'shop', 'levelup', 'pause', 'over'];
function show(id) { screens.forEach(s => $(s).classList.toggle('hidden', s !== id)); $('hudBtns').classList.toggle('hidden', !(state === 'play')); }
function setState(s) { state = s; show(s === 'play' ? null : s); }
function refreshTitle() {
  $('seivaTitle').textContent = SAVE.seiva;
  const b = SAVE.best; $('bestLine').textContent = b.time > 0 ? `${t('best')}: ${fmtTime(b.time)} · ${b.kills} ${t('kills').toLowerCase()}${SAVE.wins ? ' · ' + t('wins') + ': ' + SAVE.wins : ''}` : t('bestNone');
}
function startRun() { audioInit(); newRun(); setState('play'); SFX.click(); }
function toTitle() { setState('title'); refreshTitle(); }
let curChoices = [];
function genChoices() {
  const pool = []; const nW = Object.keys(P.w).length, nP = Object.keys(P.pass).length;
  for (const id of W_IDS) { const l = P.w[id] ? P.w[id].lvl : 0; if (l > 0 && l < 5) pool.push({ k: 'w', id, lvl: l + 1, wt: 1.4 }); else if (l === 0 && nW < 4) pool.push({ k: 'w', id, lvl: 1, wt: G.level < 6 ? 1.6 : 1 }); }
  for (const id of PASSIVES) { const l = P.pass[id] || 0; if (l > 0 && l < 5) pool.push({ k: 'p', id, lvl: l + 1, wt: 1 }); else if (l === 0 && nP < 4) pool.push({ k: 'p', id, lvl: 1, wt: 0.8 }); }
  const out = [];
  while (out.length < 3 && pool.length) { let tot = 0; for (const p of pool) tot += p.wt; let r = Math.random() * tot; let i = 0; for (; i < pool.length; i++) { r -= pool[i].wt; if (r <= 0) break; } out.push(pool.splice(Math.min(i, pool.length - 1), 1)[0]); }
  if (out.length < 2) { out.push({ k: 'heal', id: 'heal' }); out.push({ k: 'seivaB', id: 'seivaB' }); }
  return out.slice(0, 3);
}
function choiceDesc(c) {
  if (c.k === 'heal') return t('healDesc'); if (c.k === 'seivaB') return t('seivaBDesc');
  if (c.k === 'p') return t('p_' + c.id + '_d');
  if (c.lvl === 1) return t('w_' + c.id + '_d');
  const a = WEAPONS[c.id], parts = [];
  for (const s in a) { const o = a[s][c.lvl - 2], n = a[s][c.lvl - 1]; if (o === n) continue;
    if (s === 'cd') parts.push(`-${Math.round((1 - n / o) * 100)}% ${t('st_cd')}`);
    else if (s === 'sides') parts.push(t('st_sides'));
    else if (s === 'speed') parts.push(`+${t('st_speed')}`);
    else if (s === 'life') parts.push(`+${(n - o).toFixed(1)}s`);
    else if (['radius', 'len', 'blast', 'maxR'].includes(s)) parts.push(`+${Math.round((n / o - 1) * 100)}% ${t('st_' + s)}`);
    else parts.push(`+${n - o} ${t('st_' + s)}`); }
  return parts.join(', ');
}
function choiceName(c) { return c.k === 'w' ? t('w_' + c.id) : c.k === 'p' ? t('p_' + c.id) : c.k === 'heal' ? t('heal') : t('seivaB'); }
function openLevelUp() {
  setState('levelup'); const isChest = G.chest > 0;
  $('luTitle').textContent = isChest ? t('chest') : t('levelUp'); SFX.level(); freeze = 0;
  curChoices = genChoices(); renderCards();
}
function renderCards() {
  const box = $('cards'); box.innerHTML = '';
  curChoices.forEach((c, i) => {
    const d = document.createElement('div'); d.className = 'card';
    d.appendChild(iconCanvas(c.id, 56));
    const lvTxt = c.k === 'w' || c.k === 'p' ? (c.lvl === 1 ? t('new') : `${t('lvl')} ${c.lvl}${c.lvl === 5 ? ' · ' + t('maxed') : ''}`) : '';
    d.insertAdjacentHTML('beforeend', `<div class="nm">${choiceName(c)}</div><div class="lv ${c.lvl === 1 ? 'new' : ''}">${lvTxt}</div><div class="ds">${choiceDesc(c)}</div>${isTouch ? '' : `<span class="key">${i + 1}</span>`}`);
    d.addEventListener('click', () => choose(i)); box.appendChild(d);
  });
  const rb = $('btnReroll'); rb.classList.toggle('hidden', G.rerolls <= 0); rb.textContent = t('reroll', { n: G.rerolls });
}
function choose(i) {
  const c = curChoices[i]; if (!c || state !== 'levelup') return;
  if (c.k === 'w') { if (P.w[c.id]) P.w[c.id].lvl = c.lvl; else addWeapon(c.id); }
  else if (c.k === 'p') { P.pass[c.id] = c.lvl; if (c.id === 'heart') P.hp += 20; }
  else if (c.k === 'heal') P.hp = Math.min(stat('maxHp'), P.hp + 40);
  else if (c.k === 'seivaB') G.bonusSeiva = (G.bonusSeiva || 0) + 15;
  G.pending--; if (G.chest > 0) G.chest--; SFX.click();
  burst(P.x, P.y, 24, '#ffd37a', 220); P.inv = Math.max(P.inv, 0.8);
  if (G.pending > 0) openLevelUp(); else setState('play');
}
function reroll() { if (G.rerolls <= 0) return; G.rerolls--; curChoices = genChoices(); renderCards(); SFX.click(); }
function pause() { if (state !== 'play') return; setState('pause'); renderPauseBuild(); }
function resume() { if (state === 'pause') { setState('play'); last = performance.now(); } }
function renderPauseBuild() {
  const b = $('pauseBuild'); b.innerHTML = '';
  const add = (id, name, lv) => { const d = document.createElement('div'); d.appendChild(iconCanvas(id, 24)); d.insertAdjacentHTML('beforeend', `<span>${name} <b>${lv}</b></span>`); b.appendChild(d); };
  for (const id in P.w) add(id, t('w_' + id), P.w[id].lvl); for (const id in P.pass) add(id, t('p_' + id), P.pass[id]);
}
function endRun(won) {
  const greed = 1 + 0.1 * shopLv('greed');
  const earned = Math.floor((G.kills / 8 + G.t / 60 * 6 + G.bossesKilled * 25 + (won ? 60 : 0)) * greed + (G.bonusSeiva || 0));
  SAVE.seiva += earned; SAVE.runs++; if (won) SAVE.wins++;
  const prev = SAVE.best; const isBest = G.t > prev.time + 0.5 || (Math.abs(G.t - prev.time) <= 0.5 && G.kills > prev.kills);
  if (isBest) SAVE.best = { time: Math.min(G.t, WIN_TIME), kills: G.kills, level: G.level };
  save();
  $('overTitle').textContent = won ? t('winTitle') : t('loseTitle'); $('overTitle').style.color = won ? '#ffe9a0' : '#ff8a6a';
  $('overSub').textContent = won ? t('winSub') : t('loseSub');
  const st = [[t('time'), fmtTime(G.t)], [t('kills'), G.kills], [t('level'), G.level], [t('trees'), G.seeds], [t('earned'), '+' + earned]];
  $('overStats').innerHTML = st.map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join('');
  $('overBest').textContent = isBest && SAVE.runs > 1 ? t('newBest') : `${t('best')}: ${fmtTime(SAVE.best.time)} · ${SAVE.best.kills} ${t('kills').toLowerCase()}`;
  $('btnOverShop').textContent = `${t('upgrades')} · ${SAVE.seiva}`;
  setState('over');
}
function renderShop() {
  $('shopSeiva').textContent = SAVE.seiva; const list = $('shopList'); list.innerHTML = '';
  for (const k in SHOP) {
    const lv = shopLv(k), max = SHOP[k][0], cost = shopCost(k);
    const d = document.createElement('div'); d.className = 'shop-item';
    d.appendChild(iconCanvas(k === 'swift' ? 'sswift' : k === 'magnet' ? 'smagnet' : k, 40));
    d.insertAdjacentHTML('beforeend', `<div class="info"><div class="nm">${t('s_' + k)}</div><div class="ds">${t('s_' + k + '_d')}</div><div class="pips">${Array.from({ length: max }, (_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('')}</div></div>`);
    const b = document.createElement('button'); if (lv >= max) { b.textContent = t('maxed'); b.disabled = true; } else { b.innerHTML = `<span class="seiva-ico"></span>${cost}`; b.disabled = SAVE.seiva < cost; }
    b.addEventListener('click', () => { if (lv < max && SAVE.seiva >= cost) { SAVE.seiva -= cost; SAVE.shop[k] = lv + 1; save(); SFX.buy(); renderShop(); refreshTitle(); } });
    d.appendChild(b); list.appendChild(d);
  }
}
let shopReturn = 'title';
function openShop(from) { audioInit(); shopReturn = from; setState('shop'); renderShop(); SFX.click(); }

// ---------------- INPUT ----------------
addEventListener('keydown', e => {
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  if (e.code === 'KeyM') setMuted(!SAVE.muted);
  if (e.code === 'KeyP' || e.code === 'Escape') { if (state === 'play') pause(); else if (state === 'pause') resume(); }
  if (state === 'levelup') { if (['Digit1', 'Digit2', 'Digit3', 'Numpad1', 'Numpad2', 'Numpad3'].includes(e.code)) choose(+e.code.slice(-1) - 1); if (e.code === 'KeyR') reroll(); }
  if ((e.code === 'Enter' || e.code === 'Space') && (state === 'title' || state === 'over')) startRun();
});
addEventListener('keyup', e => { keys[e.code] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; joy = null; pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
cv.addEventListener('pointerdown', e => { if (state !== 'play') return; audioInit(); joy = { id: e.pointerId, ox: e.clientX, oy: e.clientY, x: e.clientX, y: e.clientY }; try { cv.setPointerCapture(e.pointerId); } catch (_) {} });
cv.addEventListener('pointermove', e => { if (joy && e.pointerId === joy.id) { joy.x = e.clientX; joy.y = e.clientY; const dx = joy.x - joy.ox, dy = joy.y - joy.oy, l = Math.hypot(dx, dy); if (l > 70) { joy.ox = joy.x - dx / l * 70; joy.oy = joy.y - dy / l * 70; } } });
const endJoy = e => { if (joy && e.pointerId === joy.id) joy = null; };
cv.addEventListener('pointerup', endJoy); cv.addEventListener('pointercancel', endJoy);
document.addEventListener('contextmenu', e => e.preventDefault());
$('btnPlay').onclick = startRun; $('btnAgain').onclick = startRun;
$('btnShop').onclick = () => openShop('title'); $('btnOverShop').onclick = () => openShop('over');
$('btnShopBack').onclick = () => { SFX.click(); if (shopReturn === 'over') { $('btnOverShop').textContent = `${t('upgrades')} · ${SAVE.seiva}`; setState('over'); } else toTitle(); };
$('btnPause').onclick = pause; $('btnResume').onclick = resume; $('btnRestart').onclick = startRun;
$('btnMenu').onclick = toTitle; $('btnOverMenu').onclick = toTitle;
$('btnLang').onclick = toggleLang; $('btnLang2').onclick = toggleLang;
const muteBtn = () => { audioInit(); setMuted(!SAVE.muted); };
$('btnMute').onclick = muteBtn; $('btnMuteT').onclick = muteBtn; $('btnMuteP').onclick = muteBtn;
$('btnReroll').onclick = reroll;
document.addEventListener('pointerdown', () => audioInit(), { once: true });

// ---------------- LOOP ----------------
function resize() {
  DPR = Math.min(2, window.devicePixelRatio || 1); W = innerWidth; H = innerHeight;
  cv.width = Math.floor(W * DPR); cv.height = Math.floor(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  ZOOM = clamp(Math.sqrt(W * H) / 820, 0.62, 1.5);
  const k = Math.min(2, Math.max(1, Math.round(ZOOM * DPR * 2) / 2)); if (k !== chunkK) { chunkK = k; chunkCache = new Map(); }
}
addEventListener('resize', resize);
let last = performance.now(); let fpsA = 60;
function frame(now) {
  let dt = Math.min(0.05, (now - last) / 1000); last = now; fpsA = lerp(fpsA, 1 / Math.max(dt, 0.001), 0.05);
  if (state === 'play') {
    if (DBG.frozen) {} else if (freeze > 0) freeze -= dt;
    else { const sdt = G.dying ? dt * 0.35 : dt; update(sdt); }
    updateFx(dt);
  } else if (state === 'title') { updateFx(dt); }
  render(now);
  requestAnimationFrame(frame);
}
resize(); buildSprites(); applyLang(); setState('title'); refreshTitle();
requestAnimationFrame(frame);

// test / debug hooks
window.__cur = {
  get state() { return state; }, get G() { return G; }, get P() { return P; }, get enemies() { return enemies.length; }, get fps() { return fpsA; },
  start: startRun, choose, pause, resume, setLang: l => { LANG = l; applyLang(); },
  setTime: s => { G.t = s; }, god: b => { DBG.god = b; }, auto: b => { DBG.auto = b; }, giveXP: v => gainXP(v),
  addWeapon: (id, lvl) => { if (!P.w[id]) addWeapon(id); P.w[id].lvl = lvl || 1; }, addPassive: (id, l) => { P.pass[id] = l; },
  sim: (secs, pick) => { const n = Math.round(secs * 60); for (let i = 0; i < n; i++) { if (state === 'levelup') choose(pick === 'rand' ? (Math.random() * curChoices.length) | 0 : 0); if (state !== 'play') break; update(1 / 60); updateFx(1 / 60); } return { t: G.t, state, lvl: G.level, kills: G.kills, hp: P.hp, en: enemies.length, w: JSON.stringify(Object.fromEntries(Object.entries(P.w).map(([k, v]) => [k, v.lvl]))) }; },
  hurt: d => hurtPlayer(d), nohud: b => { DBG.nohud = b; document.getElementById('hudBtns').style.display = b ? 'none' : ''; }, freezeSim: b => { DBG.frozen = b; }, clearFlash: () => { enemies.forEach(e => e.flash = 0); nums = []; }, setZoom: z => { ZOOM = z; }, spawn: (type, x, y) => spawnEnemy(type, P.x + x, P.y + y), openShop: () => openShop('title'), save: () => SAVE,
};
})();
