'use strict';
/* MALANDRAGEM — Pôquer de Boteco · ROCKET.DEV · vanilla JS */
(() => {
const $ = id => document.getElementById(id);
const DEBUG = /[?&]debug/.test(location.search);
const stage = $('stage');
/* ---------------- save ---------------- */
const SKEY = 'malandragem_save_v1';
function defSave() { return { lang: null, sound: true, music: true, speed: 1, tut: false, best: { ante: 0, hand: 0 }, st: { runs: 0, wins: 0, hands: 0, flush: 0, full: 0, rounds: 0, bought: 0, maxMoney: 0, lose: 0, boss2: 0, boss3: 0, oneHand: 0 }, unlocked: [], lastDeck: 'classico' }; }
let SAVE = defSave();
try { const s = JSON.parse(localStorage.getItem(SKEY)); if (s) { SAVE = Object.assign(defSave(), s); SAVE.st = Object.assign(defSave().st, s.st || {}); SAVE.best = Object.assign(defSave().best, s.best || {}); } } catch (e) {}
function save() { try { localStorage.setItem(SKEY, JSON.stringify(SAVE)); } catch (e) {} }
let LANG = SAVE.lang || ((navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en');
const t = k => (TXT[LANG][k] !== undefined ? TXT[LANG][k] : k);
const L = o => (o ? (o[LANG] !== undefined ? o[LANG] : o.pt) : '');
const fmt = n => { n = Math.floor(n); if (Math.abs(n) >= 1e11) return n.toExponential(2).replace('+', ''); return n.toLocaleString(LANG === 'pt' ? 'pt-BR' : 'en-US'); };
const fmtM = m => (m >= 1000 ? fmt(m) : (Math.round(m * 10) / 10).toLocaleString(LANG === 'pt' ? 'pt-BR' : 'en-US'));
const rnd = Math.random;
const pick = a => a[Math.floor(rnd() * a.length)];
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

/* ---------------- unlocks ---------------- */
function condMet(k) {
  const s = SAVE.st, b = SAVE.best;
  switch (k) {
    case 'full': return s.full >= 1; case 'hands50': return s.hands >= 50; case 'money25': return s.maxMoney >= 25; case 'ante2': return b.ante >= 2;
    case 'oneHand': return s.oneHand >= 1; case 'bought15': return s.bought >= 15; case 'boss3': return s.boss3 >= 1; case 'score10k': return b.hand >= 10000;
    case 'flush10': return s.flush >= 10; case 'lose1': return s.lose >= 1; case 'win1': return s.wins >= 1; case 'rounds10': return s.rounds >= 10; case 'boss2': return s.boss2 >= 1;
  } return false;
}
const isUnlockedC = c => !c.lock || SAVE.unlocked.includes('c:' + c.id);
const isUnlockedD = d => !d.lock || SAVE.unlocked.includes('d:' + d.id);
let runUnlocks = [];
function checkUnlocks() {
  const fresh = [];
  COMPARSAS.forEach(c => { if (c.lock && !SAVE.unlocked.includes('c:' + c.id) && condMet(c.lock)) { SAVE.unlocked.push('c:' + c.id); fresh.push({ name: L(c), img: ART.portrait(c.id, c.art) }); } });
  DECKS.forEach(d => { if (d.lock && !SAVE.unlocked.includes('d:' + d.id) && condMet(d.lock)) { SAVE.unlocked.push('d:' + d.id); fresh.push({ name: L(d), img: deckImg(d) }); } });
  if (fresh.length) { save(); fresh.forEach((f, i) => setTimeout(() => toast(f), i * 2600)); runUnlocks.push(...fresh); }
}
function deckImg(d) { const c = document.createElement('canvas'); c.width = c.height = 96; const x = c.getContext('2d'); x.fillStyle = d.col; x.fillRect(0, 0, 96, 96); x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 4; for (let i = -96; i < 96; i += 14) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i + 96, 96); x.stroke(); } x.fillStyle = '#fff'; x.font = '900 52px Impact,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('M', 48, 52); return c.toDataURL(); }
let toastTimer = null;
function toast(f) { const el = $('toast'); el.innerHTML = `<img src="${f.img}" alt=""><div><small>${t('newUnlock')}</small>${f.name}</div>`; el.classList.remove('hidden'); el.style.animation = 'none'; el.offsetWidth; el.style.animation = ''; AUD.sfx('unlock'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.add('hidden'), 2400); }

/* ---------------- layout ---------------- */
const LAY = {
  L: { W: 1280, H: 720, hand: { x0: 296, x1: 1132, y: 466 }, play: { cx: 715, y: 238 }, deck: { x: 1146, y: 470 }, jok: { x: 412, y: 14, w: 110, h: 154, gap: 15 } },
  P: { W: 720, H: 1280, hand: { x0: 14, x1: 706, y: 790 }, play: { cx: 360, y: 560 }, deck: { x: 576, y: 1086 }, jok: { x: 16, y: 308, w: 124, h: 174, gap: 17 } },
};
let LO = 'L', scale = 1;
function resize() {
  const vw = innerWidth, vh = innerHeight; const lo = vw >= vh * 0.95 ? 'L' : 'P';
  if (lo !== LO) { LO = lo; stage.className = lo; if (R) { renderJokers(); layoutHand(true); } }
  const { W, H } = LAY[LO]; scale = Math.min(vw / W, vh / H);
  stage.style.transform = `translate(${(vw - W * scale) / 2}px,${(vh - H * scale) / 2}px) scale(${scale})`;
  sizeCanvases();
}
const CW = 120, CH = 168;

/* ---------------- run state ---------------- */
let R = null, phase = 'title', paused = false, busy = false;
function makeDeck(id) {
  const d = []; let n = 0;
  for (const s of SUITS) for (let r = 2; r <= 14; r++) { if (id === 'truco' && r >= 8 && r <= 10) continue; d.push({ id: 'k' + (n++), rank: r, suit: s, enh: null }); }
  return d;
}
function newJoker(def) { return { def, v: def.v0 !== undefined ? def.v0 : 0, uid: Math.random().toString(36).slice(2) }; }
function newRun(deckId) {
  R = { deckId, ante: 1, blind: 0, money: 4, jokers: [], levels: Object.fromEntries(HANDS.map(h => [h, 1])), playedCount: Object.fromEntries(HANDS.map(h => [h, 0])),
    handSize: 8, hands: 4, discards: 3, interestCap: 5, deck: makeDeck(deckId), bossByAnte: {}, endless: false,
    stats: { best: 0, rounds: 0, bestType: 'hc' }, sortMode: 'rank', hand: [], draw: [], sel: [], roundScore: 0, target: 300, handsLeft: 4, discardsLeft: 3, nextUid: 0 };
  if (deckId === 'boteco') R.discards = 4;
  if (deckId === 'truco') R.jokers.push(newJoker(CMAP.truco));
  if (deckId === 'carnaval') { const pool = shuffle(COMPARSAS.filter(c => c.r === 1 && isUnlockedC(c))); R.jokers.push(newJoker(pool[0]), newJoker(pool[1])); shuffle(R.deck.slice()).slice(0, 8).forEach((c, i) => c.enh = ['purp', 'conf', 'serp', 'ouro'][i % 4]); }
  if (deckId === 'bicheiro') { R.money = 15; R.interestCap = 6; R.hands = 3; }
  const bossPool = shuffle(BOSSES.slice());
  for (let a = 1; a <= 60; a++) R.bossByAnte[a] = a % 6 === 0 ? FINAL_BOSS : bossPool[(a - 1) % bossPool.length];
  runUnlocks = []; SAVE.st.runs++; SAVE.lastDeck = deckId; save();
}
function blindInfo(i, ante) {
  const a = ante || R.ante, base = anteBase(a), boss = i === 2 ? R.bossByAnte[a] : null;
  const mult = [1, 1.5, boss && boss.final ? 1.6 : 2][i];
  return { i, name: i === 0 ? t('small') : i === 1 ? t('big') : L(boss), target: Math.round(base * mult), reward: [3, 4, 5][i], boss, col: i === 0 ? '#3a8ae8' : i === 1 ? '#e8a33a' : (boss.final ? '#ffd23a' : '#d8303a') };
}
const curBoss = () => (R && R.blind === 2 ? R.bossByAnte[R.ante] : null);
const passiveSum = k => R.jokers.reduce((s, j) => s + ((j.def.passive && j.def.passive[k]) || 0), 0);
const cardChips = c => (c.rank <= 10 ? c.rank : c.rank === 14 ? 11 : 10);
function isDebuffed(c) { const b = curBoss(); if (!b || phase === 'shop') return false; if (b.debuffSuit && c.suit === b.debuffSuit) return true; if (b.debuffFace && c.rank >= 11 && c.rank <= 13) return true; return false; }

/* ---------------- poker evaluation ---------------- */
function straightCheck(cards) {
  if (cards.length !== 5) return false;
  const ranks = [...new Set(cards.map(c => c.rank))]; if (ranks.length !== 5) return false;
  const order = R && R.deckId === 'truco' ? [2, 3, 4, 5, 6, 7, 11, 12, 13, 14] : [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
  const idx = ranks.map(r => order.indexOf(r)).sort((a, b) => a - b);
  if (idx[4] - idx[0] === 4) return true;
  const s = ranks.slice().sort((a, b) => a - b).join(','); return s === '2,3,4,5,14';
}
function evalHand(cards) {
  const by = {}; cards.forEach(c => (by[c.rank] = by[c.rank] || []).push(c));
  const g = Object.values(by).sort((a, b) => b.length - a.length || b[0].rank - a[0].rank);
  const g0 = g[0] ? g[0].length : 0, g1 = g[1] ? g[1].length : 0;
  const flush = cards.length === 5 && cards.every(c => c.suit === cards[0].suit), straight = straightCheck(cards);
  let type, sc;
  if (straight && flush) { type = 'sf'; sc = cards; }
  else if (g0 >= 4) { type = 'four'; sc = g[0]; }
  else if (g0 === 3 && g1 >= 2) { type = 'full'; sc = cards; }
  else if (flush) { type = 'flush'; sc = cards; }
  else if (straight) { type = 'straight'; sc = cards; }
  else if (g0 === 3) { type = 'three'; sc = g[0]; }
  else if (g0 === 2 && g1 === 2) { type = 'two'; sc = g[0].concat(g[1]); }
  else if (g0 === 2) { type = 'pair'; sc = g[0]; }
  else { type = 'hc'; sc = cards.length ? [cards.reduce((a, b) => (b.rank > a.rank ? b : a))] : []; }
  const scoring = cards.filter(c => sc.includes(c));
  const has = { pair: g0 >= 2, two: g0 >= 2 && g1 >= 2, three: g0 >= 3, straight, flush, full: type === 'full', four: g0 >= 4 };
  return { type, scoring, has };
}
function handBase(type) { const b = HAND_BASE[type], lv = R.levels[type]; return { c: b.c + b.dc * (lv - 1), m: b.m + b.dm * (lv - 1) }; }

/* ---------------- scoring engine: pure, produces animation steps ---------------- */
function computeScore(sel, sim) {
  const ev = evalHand(sel); const base = handBase(ev.type); let chips = base.c, mult = base.m, money = 0;
  const steps = [{ k: 'base', type: ev.type, chips, mult }];
  const boss = curBoss();
  const ctx = { type: ev.type, has: ev.has, played: sel, scoring: ev.scoring, firstHand: R.handsPlayedRound === 0, lastHand: R.handsLeft === 1, sim };
  if (boss && boss.uniqueHands && R.usedTypes.has(ev.type)) { steps.push({ k: 'void' }); return { ev, total: 0, steps, chips: 0, mult: 0, money: 0, ctx }; }
  const apply = (e, src) => {
    if (!e) return;
    if (e.chips) { chips += e.chips; steps.push({ k: 'chips', v: e.chips, ...src }); }
    if (e.mult) { mult += e.mult; steps.push({ k: 'mult', v: e.mult, ...src }); }
    if (e.xmult && e.xmult !== 1) { mult *= e.xmult; steps.push({ k: 'xmult', v: e.xmult, ...src }); }
    if (e.money) { money += e.money; steps.push({ k: 'money', v: e.money, ...src }); }
  };
  const retrig = R.jokers.reduce((s, j) => s + (j.def.retrigFirst || 0), 0);
  let firstDone = false;
  ev.scoring.forEach(c => {
    if (isDebuffed(c)) { steps.push({ k: 'debuff', card: c }); return; }
    let n = 1; if (!firstDone) { n += retrig; firstDone = true; }
    for (let tN = 0; tN < n; tN++) {
      if (tN > 0) steps.push({ k: 'retrig', card: c, joker: R.jokers.findIndex(j => j.def.retrigFirst) });
      apply({ chips: cardChips(c) }, { card: c });
      if (c.enh === 'purp') apply({ chips: 50 }, { card: c }); if (c.enh === 'conf') apply({ mult: 10 }, { card: c });
      if (c.enh === 'serp') apply({ xmult: 1.5 }, { card: c }); if (c.enh === 'ouro' && !sim) apply({ money: 3 }, { card: c });
      R.jokers.forEach((j, ji) => { if (j.def.card) apply(j.def.card(c, ctx, j), { card: c, joker: ji }); });
    }
  });
  R.jokers.forEach((j, ji) => { if (j.def.hand) apply(j.def.hand(ctx, j, rnd, R), { joker: ji }); });
  const total = Math.floor(chips * mult);
  return { ev, total, steps, chips, mult, money, ctx };
}
// best play search (used by the debug autoplayer)
function bestPlay(hand) {
  let best = null; const n = hand.length; const must5 = curBoss() && curBoss().must5;
  for (let m = 1; m < 1 << n; m++) {
    let cnt = 0; for (let i = 0; i < n; i++) if (m & (1 << i)) cnt++;
    if (cnt > 5 || (must5 && cnt !== 5 && n >= 5)) continue;
    const sel = hand.filter((_, i) => m & (1 << i)); const r = computeScore(sel, true);
    const sc = r.total + cnt * 0.01; if (!best || sc > best.sc) best = { sc, sel, total: r.total, type: r.ev.type };
  }
  return best;
}

/* ---------------- timing (pause-aware, speed-aware) ---------------- */
let speedMul = DEBUG && /fast/.test(location.search) ? 40 : 1;
const spd = () => (SAVE.speed || 1) * speedMul;
function wait(ms) { return new Promise(res => { let rem = ms / spd(); let last = performance.now(); (function f(now) { now = now || performance.now(); if (!paused) rem -= now - last; last = now; if (rem <= 0) res(); else requestAnimationFrame(f); })(); }); }

/* ---------------- DOM: cards ---------------- */
const PIPS = { 2: [[50, 12], [50, 88]], 3: [[50, 12], [50, 50], [50, 88]], 4: [[25, 12], [75, 12], [25, 88], [75, 88]], 5: [[25, 12], [75, 12], [50, 50], [25, 88], [75, 88]],
  6: [[25, 12], [75, 12], [25, 50], [75, 50], [25, 88], [75, 88]], 7: [[25, 12], [75, 12], [50, 31], [25, 50], [75, 50], [25, 88], [75, 88]],
  8: [[25, 12], [75, 12], [50, 31], [25, 50], [75, 50], [50, 69], [25, 88], [75, 88]], 9: [[25, 12], [75, 12], [25, 37], [75, 37], [50, 50], [25, 63], [75, 63], [25, 88], [75, 88]],
  10: [[25, 12], [75, 12], [50, 25], [25, 37], [75, 37], [25, 63], [75, 63], [50, 75], [25, 88], [75, 88]] };
const svgS = (s, cls, st) => `<svg class="${cls}" ${st ? `style="${st}"` : ''} viewBox="0 0 100 100"><use href="#su-${s}"/></svg>`;
const BADGE = { purp: ['P', '#8a5ad8'], conf: ['C', '#d8407a'], serp: ['×', '#2a9a7a'], ouro: ['$', '#d8a820'] };
function cardHTML(c) {
  const rl = RANK_LBL[c.rank]; let mid = '';
  if (c.rank === 14) mid = svgS(c.suit, 'ace');
  else if (c.rank >= 11) mid = `<img class="fpic" src="${ART.face(c.rank, c.suit)}" alt="">`;
  else mid = `<div class="pips">${PIPS[c.rank].map(([x, y]) => svgS(c.suit, 'pip', `left:${x}%;top:${y}%;${y > 55 ? 'transform:rotate(180deg)' : ''}`)).join('')}</div>`;
  const corner = `<div class="rk">${rl}</div>${svgS(c.suit, 'cs')}`;
  const b = c.enh ? `<div class="badge" style="background:${BADGE[c.enh][1]}">${BADGE[c.enh][0]}</div>` : '';
  return `<div class="in">${corner}${mid}<div class="br">${corner}</div>${b}</div>`;
}
function makeCardEl(c) {
  const el = document.createElement('div'); el.className = 'card' + (c.enh ? ' enh-' + c.enh : ''); el.innerHTML = cardHTML(c);
  el.style.setProperty('--sc', ART.SUITCOL[c.suit]); return el;
}
const cardEls = new Map();
function elFor(c) {
  let el = cardEls.get(c.id);
  if (!el) { el = makeCardEl(c); el.addEventListener('pointerdown', e => { e.preventDefault(); onCardTap(c); }); $('cards').appendChild(el); cardEls.set(c.id, el); }
  return el;
}
function setPos(el, x, y, rot, z, sc) { el.style.transform = `translate(${x}px,${y}px) rotate(${rot || 0}deg) scale(${sc || 1})`; if (z !== undefined) el.style.zIndex = z; }
function handPos(i, n) {
  const H = LAY[LO].hand; const w = H.x1 - H.x0; const step = n > 1 ? Math.min(CW + 8, (w - CW) / (n - 1)) : 0; const tot = step * (n - 1) + CW; const x0 = H.x0 + (w - tot) / 2;
  const mid = (n - 1) / 2, d = i - mid; return { x: x0 + i * step, y: H.y + Math.abs(d) * Math.abs(d) * 1.6, rot: d * (LO === 'P' ? 2.2 : 1.8) };
}
function layoutHand(instant) {
  const n = R.hand.length;
  R.hand.forEach((c, i) => { const el = elFor(c); const p = handPos(i, n); const sel = R.sel.includes(c);
    if (instant) el.style.transition = 'none'; setPos(el, p.x, p.y - (sel ? 34 : 0), sel ? 0 : p.rot, 10 + i); el.classList.toggle('sel', sel); el.classList.toggle('debuff', isDebuffed(c));
    if (instant) { el.offsetWidth; el.style.transition = ''; } });
}
function deckXY() { const d = LAY[LO].deck; return { x: d.x, y: d.y }; }
function sortHand() {
  const so = { s: 0, h: 1, c: 2, d: 3 };
  if (R.sortMode === 'rank') R.hand.sort((a, b) => b.rank - a.rank || so[a.suit] - so[b.suit]); else R.hand.sort((a, b) => so[a.suit] - so[b.suit] || b.rank - a.rank);
}
async function drawCards() {
  const hs = R.handSizeCur; const newC = [];
  while (R.hand.length < hs && R.draw.length) { const c = R.draw.pop(); R.hand.push(c); newC.push(c); }
  sortHand(); const d = deckXY();
  newC.forEach(c => { const el = elFor(c); el.style.transition = 'none'; setPos(el, d.x, d.y, 0, 50); el.offsetWidth; el.style.transition = ''; });
  let k = 0; for (const c of R.hand) { if (newC.includes(c)) { setTimeout(() => AUD.sfx('deal'), k * 55 / spd()); elFor(c).style.transitionDelay = (k++ * 55 / spd()) + 'ms'; } }
  layoutHand(); await wait(300 + k * 55); R.hand.forEach(c => (elFor(c).style.transitionDelay = ''));
  updateDeckCount();
}
function removeCards(cards, dir) {
  cards.forEach((c, i) => { const el = cardEls.get(c.id); if (!el) return; el.style.transitionDelay = i * 40 + 'ms'; setPos(el, LAY[LO].W + 160, dir === 'up' ? -200 : LAY[LO].H * 0.45, 40, 60); cardEls.delete(c.id); setTimeout(() => el.remove(), 700); });
}
function clearCards() { cardEls.forEach(el => el.remove()); cardEls.clear(); }
function updateDeckCount() { $('deckCount').textContent = `${R.draw.length}/${R.deck.length}`; }

/* ---------------- DOM: jokers ---------------- */
const RAR_COL = { 1: '#5aa8ff', 2: '#3ac06a', 3: '#ff4a6a' };
const RAR_NAME = { pt: { 1: 'Comum', 2: 'Incomum', 3: 'Raro' }, en: { 1: 'Common', 2: 'Uncommon', 3: 'Rare' } };
function jdesc(def, j) {
  let s = L(def.d); let v = j ? (def.dyn ? def.dyn(R) : j.v) : (def.dyn ? (R ? def.dyn(R) : 0) : def.v0);
  if (typeof v === 'number') v = fmtM(v);
  return s.replace('{v}', v === undefined ? '0' : v).replace(/(\+\d+ (Fichas|Chips))/g, '<span class="hl-c">$1</span>').replace(/([×+][\d,.]+ Ginga)/g, '<span class="hl-m">$1</span>').replace(/(\$\d+)/g, '<span class="hl-g">$1</span>');
}
function jokerEl(def, j, i) {
  const el = document.createElement('div'); el.className = 'joker';
  const val = j && (def.v0 !== undefined || def.dyn) ? `<div class="jval">${def.id === 'boitata' ? '×' + fmtM(j.v) : def.dyn ? '' : fmtM(j.v)}</div>` : '';
  el.innerHTML = `<div class="in" style="--rc:${RAR_COL[def.r]};--dl:${(i || 0) * -0.6}s"><img src="${ART.portrait(def.id, def.art)}" alt=""><div class="jname">${L(def)}</div>${val.includes('></div>') ? '' : val}</div>`;
  return el;
}
function renderJokers() {
  const box = $('jokers'); box.innerHTML = ''; const J = LAY[LO].jok;
  for (let i = 0; i < 5; i++) { const s = document.createElement('div'); s.className = 'jslot'; s.style.left = i * (J.w + J.gap) + 'px'; box.appendChild(s);
    const j = R.jokers[i]; if (j) { const el = jokerEl(j.def, j, i); el.addEventListener('pointerdown', e => { e.stopPropagation(); showTip(el, j.def, j, i); }); el.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') showTip(el, j.def, j, i); }); el.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !tipSticky) hideTip(); }); s.appendChild(el); } }
  $('jokCount').textContent = `${R.jokers.length}/5`;
}
function jokerCenter(i) { const J = LAY[LO].jok; return { x: J.x + i * (J.w + J.gap) + J.w / 2, y: J.y + J.h / 2 }; }
function wiggle(i) { const el = $('jokers').children[i] && $('jokers').children[i].querySelector('.joker'); if (!el) return; el.classList.remove('wig'); el.offsetWidth; el.classList.add('wig'); }
/* tooltip */
let tipSticky = false;
function showTip(anchor, def, j, idx, extra) {
  const tip = $('tip'); const canSell = j && (phase === 'play' || phase === 'shop' || phase === 'blind') && !busy;
  tip.innerHTML = `<h4>${L(def)}</h4><div class="rar" style="color:${RAR_COL[def.r] || '#ffd23a'}">${def.r ? RAR_NAME[LANG][def.r] : (extra || '')}</div><div>${def.r ? jdesc(def, j) : L(def.d)}</div>` + (canSell ? `<button class="tb" id="tipSell">${t('sellFor')} $${sellPrice(def)}</button>` : '');
  tip.classList.remove('hidden');
  const sr = stage.getBoundingClientRect(), ar = anchor.getBoundingClientRect();
  const ax = (ar.left - sr.left) / scale, ay = (ar.top - sr.top) / scale, aw = ar.width / scale, ah = ar.height / scale;
  const tw = tip.offsetWidth, th = tip.offsetHeight; const W = LAY[LO].W, H = LAY[LO].H;
  let x = clamp(ax + aw / 2 - tw / 2, 8, W - tw - 8), y = ay + ah + 10; if (y + th > H - 8) y = ay - th - 10; if (y < 8) y = 8;
  tip.style.left = x + 'px'; tip.style.top = y + 'px'; tipSticky = !!canSell;
  if (canSell) $('tipSell').onpointerdown = e => { e.stopPropagation(); sellJoker(idx); };
}
function hideTip() { $('tip').classList.add('hidden'); tipSticky = false; }
document.addEventListener('pointerdown', e => { if (!e.target.closest('#tip') && !e.target.closest('.joker') && !e.target.closest('.sitem')) hideTip(); });
const sellPrice = def => Math.max(1, Math.floor(def.cost / 2));
function sellJoker(i) {
  const j = R.jokers[i]; if (!j) return; R.money += sellPrice(j.def); R.jokers.splice(i, 1); AUD.sfx('sell'); hideTip();
  const p = jokerCenter(i); popAt(p.x, p.y, '+$' + sellPrice(j.def), 'g'); renderJokers(); updatePanel(); if (phase === 'shop') renderShop();
  if (phase === 'play') { R.handSizeCur = R.handSize + passiveSum('handSize') - ((curBoss() && curBoss().handSizeMinus) || 0); }
}

/* ---------------- popups / fx ---------------- */
function popAt(x, y, txt, cls) { x = clamp(x, 70, LAY[LO].W - 70); y = clamp(y, 24, LAY[LO].H - 24); const p = document.createElement('div'); p.className = 'pop ' + cls; p.textContent = txt; p.style.left = x + 'px'; p.style.top = y + 'px'; p.style.animationDuration = Math.max(0.35, 0.9 / Math.sqrt(spd())) + 's'; $('popups').appendChild(p); setTimeout(() => p.remove(), 1000); }
function elCenter(el) { const sr = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); return { x: (r.left + r.width / 2 - sr.left) / scale, y: (r.top + r.height / 2 - sr.top) / scale }; }
let shakeT = 0, shakeA = 0;
function shake(a, d) { shakeA = Math.max(shakeA, a); shakeT = Math.max(shakeT, d || 0.3); }
const parts = [];
function burst(x, y, n, kind, spread) {
  const cols = kind === 'coin' ? ['#ffd23a', '#e8b020', '#fff3a0'] : kind === 'chip' ? ['#5aa8ff', '#9ad0ff', '#fff'] : kind === 'mult' ? ['#ff5a5a', '#ffb0a0', '#fff'] : ['#e2574c', '#ffd23a', '#3ac0a0', '#4f8de0', '#ff7aa8', '#ffffff', '#b06ad8'];
  for (let i = 0; i < n; i++) { const a = rnd() * Math.PI * 2, s = (spread || 1) * (120 + rnd() * 380);
    parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - (kind === 'confetti' ? 250 : 80), life: 1, max: 0.7 + rnd() * 0.9, col: pick(cols), w: kind === 'confetti' ? 7 + rnd() * 6 : 3 + rnd() * 4, h: kind === 'confetti' ? 4 + rnd() * 4 : 0, rot: rnd() * 6, vr: (rnd() - 0.5) * 14, kind }); }
}
function confettiRain(n) { const W = LAY[LO].W; for (let i = 0; i < n; i++) parts.push({ x: rnd() * W, y: -20 - rnd() * 200, vx: (rnd() - 0.5) * 80, vy: 100 + rnd() * 200, life: 1, max: 2.5 + rnd(), col: pick(['#e2574c', '#ffd23a', '#3ac0a0', '#4f8de0', '#ff7aa8', '#fff']), w: 8 + rnd() * 6, h: 4 + rnd() * 4, rot: rnd() * 6, vr: (rnd() - 0.5) * 10, kind: 'confetti', noGrav: true }); }
const flames = []; let flameOn = false;
/* ---------------- panel ---------------- */
function updatePanel() {
  if (!R) return;
  const nx = phase === 'shop' ? (R.blind === 2 ? [0, R.ante + 1] : [R.blind + 1, R.ante]) : [R.blind, R.ante];
  const b = blindInfo(nx[0], nx[1]);
  $('blindBox').style.setProperty('--bc', b.col); $('blindName').textContent = b.name;
  $('blindPic').src = b.boss ? ART.portrait('boss_' + b.boss.id, b.boss.art) : ART.portrait(b.i ? 'bl_big' : 'bl_small', b.i ? { obj: 'glass', bg: '#e8a33a' } : { obj: 'pandeiro', bg: '#3a8ae8' });
  $('targetV').textContent = fmt(phase === 'shop' ? b.target : (R.target || b.target)); $('rewardV').textContent = '$'.repeat(b.reward);
  $('bossRule').textContent = b.boss ? L({ pt: b.boss.dpt, en: b.boss.den }) : '';
  $('scoreV').textContent = fmt(R.roundScoreShown || 0);
  $('handsV').textContent = R.handsLeft; $('discV').textContent = R.discardsLeft; $('moneyV').textContent = '$' + R.money;
  $('anteV').textContent = R.endless ? R.ante : `${R.ante}/6`;
  if (R.money > SAVE.st.maxMoney) { SAVE.st.maxMoney = R.money; checkUnlocks(); }
}
function setHM(name, chips, mult) {
  if (name !== undefined) $('hmName').innerHTML = name || '&nbsp;';
  if (chips !== undefined) { const c = $('chipsV'), m = $('multV'); const cs = fmt(chips), ms = fmtM(mult);
    if (c.textContent !== cs) { c.textContent = cs; c.classList.remove('bump'); c.offsetWidth; c.classList.add('bump'); }
    if (m.textContent !== ms) { m.textContent = ms; m.classList.remove('bump'); m.offsetWidth; m.classList.add('bump'); } }
}
function previewSel() {
  if (phase !== 'play') return;
  updateButtons();
  if (!R.sel.length) { setHM('&nbsp;', 0, 0); return; }
  const ev = evalHand(R.sel); const b = handBase(ev.type);
  setHM(`${HAND_NAME[LANG][ev.type]}<small>${t('lvl')}${R.levels[ev.type]}</small>`, b.c, b.m);
}
function updateButtons() {
  const boss = curBoss(); const n = R.sel.length;
  $('btnPlayHand').disabled = busy || phase !== 'play' || n === 0 || (boss && boss.must5 && n !== 5 && R.hand.length >= 5);
  $('btnDiscard').disabled = busy || phase !== 'play' || n === 0 || R.discardsLeft <= 0;
}

/* ---------------- round flow ---------------- */
function showRunUI(on) { ['panel', 'jokers', 'jokCount', 'deckPile', 'actions', 'hudBtns'].forEach(id => $(id).classList.toggle('hidden', !on)); }
function hideRegions() { ['blindSel', 'cashout', 'shop'].forEach(id => $(id).classList.add('hidden')); $('handLabel').innerHTML = ''; }
function startRun(deckId) {
  AUD.init(); AUD.startMusic(); newRun(deckId); clearCards(); hideAllFull(); showRunUI(true); renderJokers();
  R.roundScoreShown = 0; R.handsLeft = R.hands; R.discardsLeft = R.discards; R.target = blindInfo(0).target; R.draw = R.deck.slice(); updateDeckCount(); updatePanel();
  showBlindSelect();
}
function showBlindSelect() {
  phase = 'blind'; hideRegions(); hideTip(); $('actions').classList.add('hidden');
  const el = $('blindSel'); const A = ANTES[(R.ante - 1) % 6];
  const cards = [0, 1, 2].map(i => { const b = blindInfo(i); const cls = i === R.blind ? 'cur' : i < R.blind ? 'done' : '';
    const img = b.boss ? ART.portrait('boss_' + b.boss.id, b.boss.art) : ART.portrait(i ? 'bl_big' : 'bl_small', i ? { obj: 'glass', bg: '#e8a33a' } : { obj: 'pandeiro', bg: '#3a8ae8' });
    return `<div class="bcard ${cls}" style="--bc:${b.col}"><div class="bn">${i === 2 ? t('boss') : b.name}</div><img src="${img}" alt=""><div class="lbl">${t('target')}</div><div class="bt">${fmt(b.target)}</div><div class="br2">${'$'.repeat(b.reward)}</div><div class="bru">${b.boss ? '<b>' + b.name + '</b><br>' + L({ pt: b.boss.dpt, en: b.boss.den }) : ''}</div></div>`; }).join('');
  el.innerHTML = `<div class="placeName" style="color:${A.col}">${t('ante')} ${R.ante}${R.endless ? ' · ' + t('endlessL') : ''} · ${L(A)}</div><div class="blinds">${cards}</div><button class="big" id="btnSit">${t('playBlind')}</button>`;
  el.classList.remove('hidden'); $('btnSit').onclick = () => { AUD.sfx('click'); startRound(); };
  R.target = blindInfo(R.blind).target; R.roundScoreShown = 0; R.handsLeft = R.hands; R.discardsLeft = R.discards; updatePanel(); setHM('&nbsp;', 0, 0);
  if (R.blind === 2) { AUD.sfx('boss'); }
}
async function startRound() {
  hideRegions(); phase = 'play'; busy = true; const b = blindInfo(R.blind), boss = b.boss;
  if (R.ante > SAVE.best.ante) { SAVE.best.ante = R.ante; save(); checkUnlocks(); }
  R.target = b.target; R.roundScore = 0; R.roundScoreShown = 0; R.handsPlayedRound = 0; R.usedTypes = new Set(); R.sel = [];
  R.handsLeft = Math.max(1, R.hands - ((boss && boss.handsMinus) || 0)); R.discardsLeft = boss && boss.noDiscard ? 0 : R.discards + passiveSum('discards');
  R.handSizeCur = R.handSize + passiveSum('handSize') - ((boss && boss.handSizeMinus) || 0);
  R.draw = shuffle(R.deck.slice()); R.hand = []; clearCards(); AUD.sfx('shuffle'); AUD.setIntensity(boss ? 1 : 0);
  $('actions').classList.remove('hidden'); updatePanel(); setHM('&nbsp;', 0, 0);
  if (boss) { popAt(LAY[LO].play.cx, LAY[LO].play.y + 40, L(boss), 'm'); shake(6, 0.4); }
  await drawCards(); busy = false; updateButtons();
  if (!SAVE.tut && R.ante === 1 && R.blind === 0) tutor(1);
}
function onCardTap(c) {
  if (phase !== 'play' || busy || paused) return;
  const i = R.sel.indexOf(c);
  if (i >= 0) { R.sel.splice(i, 1); AUD.sfx('deselect'); }
  else { if (R.sel.length >= 5) { AUD.sfx('bad'); return; } R.sel.push(c); AUD.sfx('select'); if (tutStep === 1) tutor(2); }
  R.sel.sort((a, b) => R.hand.indexOf(a) - R.hand.indexOf(b));
  layoutHand(); previewSel();
}
async function doDiscard() {
  if (phase !== 'play' || busy || !R.sel.length || R.discardsLeft <= 0) return;
  busy = true; updateButtons(); const cards = R.sel.slice(); R.sel = []; R.discardsLeft--;
  R.hand = R.hand.filter(c => !cards.includes(c)); removeCards(cards, 'down'); AUD.sfx('deal');
  R.jokers.forEach((j, i) => { if (j.def.onDiscard && j.def.onDiscard(cards.length, j)) { wiggle(i); const p = jokerCenter(i); popAt(p.x, p.y, '+' + (3 * cards.length), 'c'); } });
  renderJokersSoon(); updatePanel(); setHM('&nbsp;', 0, 0); await wait(250); await drawCards(); busy = false; updateButtons(); if (tutStep === 3) tutor(0);
  if (!R.hand.length) { busy = true; await loseRun(); }
}
let rjT = null; function renderJokersSoon() { clearTimeout(rjT); rjT = setTimeout(() => renderJokers(), 500); }
async function doPlay() {
  if (phase !== 'play' || busy || !R.sel.length) return; const boss = curBoss();
  if (boss && boss.must5 && R.sel.length !== 5 && R.hand.length >= 5) { AUD.sfx('bad'); return; }
  busy = true; hideTip(); if (tutStep) tutor(tutStep < 3 ? 3 : 0);
  phase = 'scoring'; updateButtons();
  const sel = R.sel.slice(); R.sel = []; R.hand = R.hand.filter(c => !sel.includes(c)); layoutHand();
  // move played cards to the table
  const P = LAY[LO].play, n = sel.length, gap = Math.min(CW + 14, 640 / n); const x0 = P.cx - ((n - 1) * gap + CW) / 2;
  sel.forEach((c, i) => { const el = elFor(c); el.classList.remove('sel'); el.style.transitionDelay = i * 50 + 'ms'; setPos(el, x0 + i * gap, P.y, 0, 30 + i); });
  AUD.sfx('deal'); await wait(380); sel.forEach(c => elFor(c).style.transitionDelay = '');
  if (boss && boss.payPerCard) { const loss = Math.min(R.money, boss.payPerCard * n); if (loss) { R.money -= loss; popAt(P.cx, P.y - 10, '-$' + loss, 'g'); AUD.sfx('bad'); updatePanel(); await wait(350); } }
  const res = computeScore(sel, false);
  R.handsLeft--; updatePanel();
  // raise the scoring cards
  const scSet = new Set(res.ev.scoring); sel.forEach((c, i) => { if (scSet.has(c)) setPos(elFor(c), x0 + i * gap, P.y - 26, 0, 30 + i); });
  await animateSteps(res, sel);
  // bookkeeping
  R.money += res.money; R.usedTypes.add(res.ev.type); R.handsPlayedRound++; R.playedCount[res.ev.type]++;
  SAVE.st.hands++; if (res.ev.has.flush) SAVE.st.flush++; if (res.ev.type === 'full') SAVE.st.full++;
  if (res.total > R.stats.best) { R.stats.best = res.total; R.stats.bestType = res.ev.type; }
  if (res.total > SAVE.best.hand) SAVE.best.hand = res.total;
  // after-hand joker effects
  for (let i = 0; i < R.jokers.length; i++) { const j = R.jokers[i]; if (!j.def.after) continue; const r = j.def.after(res.ctx, j, rnd, R);
    if (r && r.money) { R.money += r.money; wiggle(i); const p = jokerCenter(i); popAt(p.x, p.y, '+$' + r.money, 'g'); AUD.sfx('money'); burst(p.x, p.y, 12, 'coin'); await wait(260); }
    else if (r === true) { wiggle(i); } }
  await killDead(); renderJokers(); updatePanel(); save(); checkUnlocks();
  // count the hand into the round score
  const from = R.roundScore; R.roundScore += res.total; await countScore(from, R.roundScore);
  removeCards(sel, 'up'); flameOn = false; await wait(350); $('handLabel').innerHTML = ''; setHM('&nbsp;', 0, 0);
  if (R.roundScore >= R.target) { await winRound(); return; }
  if (R.handsLeft <= 0) { await loseRun(); return; }
  phase = 'play'; await drawCards(); busy = false; updateButtons();
  if (!R.hand.length) { busy = true; await loseRun(); }
}
async function killDead() {
  for (let i = R.jokers.length - 1; i >= 0; i--) if (R.jokers[i].dead) { const el = $('jokers').children[i].querySelector('.joker'); if (el) el.classList.add('dying'); const p = jokerCenter(i); popAt(p.x, p.y, LANG === 'pt' ? 'Acabou!' : 'Gone!', 'w'); await wait(500); R.jokers.splice(i, 1); }
}
async function animateSteps(res, sel) {
  let chips = 0, mult = 0, k = 0; const step = 300; const P = LAY[LO].play;
  const lab = $('handLabel');
  for (const s of res.steps) {
    const src = s.joker !== undefined && s.joker >= 0 && s.k !== 'debuff' && !(s.card && s.joker === undefined) ? jokerCenter(s.joker) : null;
    const cEl = s.card ? cardEls.get(s.card.id) : null; const cp = cEl ? elCenter(cEl) : { x: P.cx, y: P.y };
    const at = (s.joker !== undefined && s.joker >= 0) ? jokerCenter(s.joker) : { x: cp.x, y: cp.y - 96 };
    switch (s.k) {
      case 'base': chips = s.chips; mult = s.mult; setHM(`${HAND_NAME[LANG][s.type]}<small>${t('lvl')}${R.levels[s.type]}</small>`, chips, mult);
        lab.innerHTML = HAND_NAME[LANG][s.type]; AUD.sfx('hand'); await wait(step * 1.4); break;
      case 'void': lab.innerHTML = t('notCount'); chips = 0; mult = 0; setHM(t('notCount'), 0, 0); AUD.sfx('bad'); shake(8, 0.3); await wait(step * 2); break;
      case 'debuff': popAt(cp.x, cp.y - 96, t('debuffed'), 'w'); AUD.sfx('bad'); hitCard(cEl); await wait(step); break;
      case 'retrig': if (s.joker >= 0) { wiggle(s.joker); popAt(at.x, at.y, LANG === 'pt' ? 'De novo!' : 'Again!', 'u'); } await wait(step * 0.7); break;
      case 'chips': chips += s.v; setHM(undefined, chips, mult); popAt(at.x, at.y, '+' + fmt(s.v), 'c'); AUD.sfx('chip', k++); if (s.joker !== undefined) wiggle(s.joker); else hitCard(cEl); burst(at.x, at.y, 6, 'chip', 0.5); await wait(step); break;
      case 'mult': mult += s.v; setHM(undefined, chips, mult); popAt(at.x, at.y, '+' + fmtM(s.v) + ' ' + t('mult'), 'm'); AUD.sfx('mult', k++); if (s.joker !== undefined) wiggle(s.joker); else hitCard(cEl); burst(at.x, at.y, 6, 'mult', 0.5); await wait(step); break;
      case 'xmult': mult *= s.v; setHM(undefined, chips, mult); popAt(at.x, at.y, '×' + fmtM(s.v), 'x'); AUD.sfx('xmult'); shake(5, 0.2); if (s.joker !== undefined) wiggle(s.joker); else hitCard(cEl); burst(at.x, at.y, 16, 'mult', 0.8); await wait(step * 1.25); break;
      case 'money': R.money += s.v; res.money -= s.v; updatePanel(); popAt(at.x, at.y, '+$' + s.v, 'g'); AUD.sfx('money'); if (s.joker !== undefined) wiggle(s.joker); else hitCard(cEl); burst(at.x, at.y, 10, 'coin', 0.6); await wait(step); break;
    }
  }
  // total
  const total = res.total; const need = R.target - R.roundScore; const fire = total >= need && total > 0;
  lab.innerHTML = `${HAND_NAME[LANG][res.ev.type]}<span class="tot${fire ? ' fire' : ''}" id="totV">0</span>`;
  const mag = Math.log10(Math.max(10, total)); AUD.sfx(total >= 1000 ? 'big' : 'score'); shake(Math.min(18, mag * 2.5), 0.35 + mag * 0.05);
  if (fire) { flameOn = true; AUD.sfx('fire'); }
  burst(P.cx, P.y + 60, Math.min(80, 10 + mag * 8), 'confetti');
  await tween(0, total, 450, v => { const e = $('totV'); if (e) e.textContent = fmt(v); });
  await wait(step * 1.2);
}
function hitCard(el) { if (!el) return; el.classList.remove('hit'); el.offsetWidth; el.classList.add('hit'); }
function tween(a, b, ms, fn) { return new Promise(res => { const t0 = performance.now(), d = ms / spd(); (function f(now) { const p = Math.min(1, (now - t0) / d); fn(a + (b - a) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); else res(); })(t0); }); }
async function countScore(a, b) {
  let lastTick = 0; await tween(a, b, 600, v => { R.roundScoreShown = v; $('scoreV').textContent = fmt(v); const now = performance.now(); if (now - lastTick > 60) { lastTick = now; AUD.sfx('chip', 6); } });
  R.roundScoreShown = b; $('scoreV').textContent = fmt(b); const sb = $('scoreBox'); sb.classList.remove('bump'); sb.offsetWidth; sb.classList.add('bump');
}

/* ---------------- win / cashout ---------------- */
async function winRound() {
  phase = 'cashout'; AUD.sfx('win'); confettiRain(70); burst(LAY[LO].play.cx, LAY[LO].play.y, 60, 'confetti', 1.3); shake(8, 0.4);
  removeCards(R.hand, 'down'); R.hand = []; R.sel = [];
  SAVE.st.rounds++; R.stats.rounds++; if (R.handsPlayedRound === 1) SAVE.st.oneHand++;
  const b = blindInfo(R.blind); if (b.boss && R.ante === 2) SAVE.st.boss2++; if (b.boss && R.ante === 3) SAVE.st.boss3++;
  // round-end joker effects
  const lines = [[t('blindDefeated'), b.reward]];
  if (R.handsLeft > 0) lines.push([`${t('handsLeftR')} (${R.handsLeft})`, R.handsLeft]);
  const interest = Math.min(R.interestCap, Math.floor(R.money / 5)); if (interest > 0) lines.push([t('interest'), interest]);
  R.jokers.forEach(j => { if (j.def.roundEnd) lines.push([L(j.def), j.def.roundEnd(R)]); if (j.def.roundEndV) j.def.roundEndV(j); });
  await killDead(); renderJokers(); save(); checkUnlocks();
  await wait(500); $('actions').classList.add('hidden');
  const total = lines.reduce((s, l) => s + l[1], 0); const el = $('cashout');
  el.innerHTML = `<h2>${t('blindDefeated')}</h2><div class="coLines" id="coLines"></div><button class="big" id="btnCash" style="visibility:hidden">${t('cashout')} $${total}</button>`;
  el.classList.remove('hidden');
  for (const [name, v] of lines) { const d = document.createElement('div'); d.className = 'coLine'; d.innerHTML = `<span>${name}</span><b>${'$'.repeat(Math.min(v, 8))}${v > 8 ? '+' : ''} $${v}</b>`; $('coLines').appendChild(d); AUD.sfx('money'); await wait(220); }
  $('btnCash').style.visibility = 'visible';
  $('btnCash').onclick = () => { if (phase !== 'cashout') return; R.money += total; AUD.sfx('buy'); updatePanel(); const p = elCenter($('moneyV')); burst(p.x, p.y, 30, 'coin'); afterCash(); };
  busy = false;
}
function afterCash() {
  if (R.blind === 2 && R.ante === 6 && !R.endless) { victory(); return; }
  openShop();
}
/* ---------------- shop ---------------- */
let stock = [], rerollCost = 5, freeRerollUsed = false;
function rollStock() {
  const owned = new Set(R.jokers.map(j => j.def.id)); const pool = COMPARSAS.filter(c => isUnlockedC(c) && !owned.has(c.id));
  const pickJ = (ex) => { const p = pool.filter(c => !ex.includes(c.id)); if (!p.length) return null; const w = p.map(c => ({ 1: 70, 2: 26, 3: 9 }[c.r])); let s = w.reduce((a, b) => a + b, 0) * rnd(); for (let i = 0; i < p.length; i++) { s -= w[i]; if (s <= 0) return p[i]; } return p[p.length - 1]; };
  const j1 = pickJ([]), j2 = pickJ(j1 ? [j1.id] : []);
  const item = () => { const r = rnd(); if (r < 0.5) { const fav = HANDS.slice().sort((a, b) => R.playedCount[b] - R.playedCount[a]); const h = rnd() < 0.5 && R.playedCount[fav[0]] > 0 ? fav[0] : pick(HANDS.slice(0, 8)); return { kind: 'disco', h, cost: 3 }; }
    if (r < 0.9 || R.deck.length <= 28) { const e = pick(['purp', 'conf', 'serp', 'ouro']); return { kind: 'enh', e, cost: ENH[e].cost }; } return { kind: 'cut', cost: 2 }; };
  const i1 = item(); let i2 = item(), guard = 0; const key = it => it.kind + (it.h || it.e || ''); while (key(i2) === key(i1) && guard++ < 20) i2 = item();
  stock = [j1 && { kind: 'joker', def: j1, cost: j1.cost }, j2 && { kind: 'joker', def: j2, cost: j2.cost }, i1, i2].filter(Boolean);
}
function openShop() {
  phase = 'shop'; hideRegions(); R.roundScoreShown = 0; setHM('&nbsp;', 0, 0); rerollCost = 5; freeRerollUsed = false; rollStock(); renderShop(); AUD.setIntensity(0);
  if (!SAVE.tut) tutor(4);
}
function itemInfo(it) {
  if (it.kind === 'joker') return { img: ART.portrait(it.def.id, it.def.art), name: L(it.def), kind: t('comparsas'), rc: RAR_COL[it.def.r] };
  if (it.kind === 'disco') return { img: ART.disco(it.h), name: (LANG === 'pt' ? 'Disco de ' : '') + DISCO_STYLE[it.h] + (LANG === 'pt' ? '' : ' Record'), kind: 'Disco', rc: DISCO_COL[it.h], desc: (LANG === 'pt' ? `Sobe ${HAND_NAME.pt[it.h]} para o Nv.${R.levels[it.h] + 1} (+${HAND_BASE[it.h].dc} Fichas, +${HAND_BASE[it.h].dm} Ginga)` : `Levels up ${HAND_NAME.en[it.h]} to Lv.${R.levels[it.h] + 1} (+${HAND_BASE[it.h].dc} Chips, +${HAND_BASE[it.h].dm} Ginga)`) };
  if (it.kind === 'enh') return { img: ART.enhIcon(it.e), name: L(ENH[it.e]), kind: LANG === 'pt' ? 'Fantasia' : 'Costume', rc: '#ff7aa8', desc: (LANG === 'pt' ? 'Fantasie 1 carta do baralho: ' : 'Costume 1 deck card: ') + L({ pt: ENH[it.e].dpt, en: ENH[it.e].den }) };
  return { img: ART.enhIcon('cut'), name: LANG === 'pt' ? 'Tesourada' : 'Snip', kind: LANG === 'pt' ? 'Fantasia' : 'Costume', rc: '#bbb', desc: LANG === 'pt' ? 'Remova 1 carta do seu baralho (baralho mais enxuto = mais Flush!)' : 'Remove 1 card from your deck (leaner deck = more Flushes!)' };
}
function renderShop() {
  const el = $('shop'); const free = !freeRerollUsed && R.jokers.some(j => j.def.freeReroll); const rc = free ? 0 : rerollCost;
  const slots = stock.map((it, i) => { const inf = itemInfo(it); const cant = R.money < it.cost, full = it.kind === 'joker' && R.jokers.length >= 5;
    return `<div class="sbox"><div class="skind">${inf.kind}</div><div class="sitem ${it.sold ? 'sold' : ''}" data-i="${i}"><div class="in" style="--rc:${inf.rc}"><img src="${inf.img}" alt=""><div class="jname">${inf.name}</div></div></div><button class="sbuy" data-b="${i}" ${it.sold || cant || full ? 'disabled' : ''}>${it.sold ? '✓' : full ? t('full') : `$${it.cost} · ${t('buy')}`}</button></div>`; });
  const nb = blindInfo(R.blind === 2 ? 0 : R.blind + 1);
  el.innerHTML = `<div class="shopHead"><img src="${ART.portrait('seuze', { bg: '#e8a33a', skin: '#e2ae84', hair: 'bald', hairC: '#888', hat: 'none', shirt: '#f5f0e0', mus: true, glasses: false, prop: 'tray' })}" alt=""><h2>${t('shopTitle')}</h2></div>
    <div class="shopGrid">${slots.slice(0, 2).join('')}${LO === 'L' ? '<div class="sep"></div>' : ''}${slots.slice(2).join('')}</div>
    <div class="shopBtns"><button class="btn2" id="btnReroll" ${R.money < rc ? 'disabled' : ''}>${t('reroll')} $${rc}</button><button class="big" id="btnNext">${t('nextBlind')}</button></div>`;
  el.classList.remove('hidden');
  el.querySelectorAll('.sitem').forEach(s => { const it = stock[+s.dataset.i]; const show = () => { const inf = itemInfo(it); if (it.kind === 'joker') showTip(s, it.def, null, -1); else showTip(s, { pt: inf.name, en: inf.name, d: { pt: inf.desc, en: inf.desc } }, null, -1, inf.kind); };
    s.addEventListener('pointerdown', e => { e.stopPropagation(); show(); }); s.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') show(); }); s.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hideTip(); }); });
  el.querySelectorAll('.sbuy').forEach(b => b.onclick = () => buy(+b.dataset.b));
  $('btnReroll').onclick = () => { const free2 = !freeRerollUsed && R.jokers.some(j => j.def.freeReroll); const c = free2 ? 0 : rerollCost; if (R.money < c) return; R.money -= c; if (free2) freeRerollUsed = true; else rerollCost++; AUD.sfx('shuffle'); rollStock(); updatePanel(); renderShop(); };
  $('btnNext').onclick = () => { AUD.sfx('click'); hideTip(); if (tutStep) tutor(0); R.blind++; if (R.blind > 2) { R.blind = 0; R.ante++; } showBlindSelect(); };
  updatePanel();
}
function buy(i) {
  const it = stock[i]; if (!it || it.sold || R.money < it.cost) return;
  if (it.kind === 'joker') { if (R.jokers.length >= 5) return; R.jokers.push(newJoker(it.def)); renderJokers(); const p = jokerCenter(R.jokers.length - 1); burst(p.x, p.y, 30, 'confetti'); wiggle(R.jokers.length - 1); }
  R.money -= it.cost; it.sold = true; SAVE.st.bought++; AUD.sfx('buy'); hideTip();
  if (it.kind === 'disco') { R.levels[it.h]++; const P = LAY[LO].play; popAt(P.cx, P.y, `${HAND_NAME[LANG][it.h]} ${t('lvl')}${R.levels[it.h]}!`, 'u'); burst(P.cx, P.y, 30, 'confetti'); }
  if (it.kind === 'enh' || it.kind === 'cut') openPick(it);
  save(); checkUnlocks(); updatePanel(); renderShop();
}
function openPick(it) {
  const pool = it.kind === 'enh' ? R.deck.filter(c => !c.enh) : R.deck.slice(); const choices = shuffle(pool.slice()).slice(0, 5);
  const el = $('pick'); const inf = itemInfo(it);
  el.innerHTML = `<h2>${t('pickCard')}</h2><p>${inf.name}: ${inf.desc}</p><div class="row" id="pickRow"></div>`;
  choices.forEach(c => { const ce = makeCardEl(c); ce.style.position = 'relative'; ce.style.transform = 'none'; ce.onclick = () => {
    if (it.kind === 'enh') { c.enh = it.e; ce.className = 'card enh-' + c.enh; ce.innerHTML = cardHTML(c); } else { R.deck = R.deck.filter(x => x !== c); ce.style.opacity = 0.2; }
    AUD.sfx('xmult'); const p = elCenter(ce); burst(p.x, p.y, 30, 'confetti'); setTimeout(() => el.classList.add('hidden'), 450 / spd()); };
    $('pickRow').appendChild(ce); });
  el.classList.remove('hidden');
}
/* ---------------- end of run ---------------- */
async function loseRun() {
  phase = 'over'; AUD.sfx('lose'); shake(10, 0.5); removeCards(R.hand, 'down'); SAVE.st.lose++; save(); checkUnlocks(); await wait(800); busy = false; endScreen(false);
}
function victory() { phase = 'victory'; SAVE.st.wins++; save(); checkUnlocks(); AUD.sfx('win'); confettiRain(160); endScreen(true); }
function endScreen(win) {
  hideRegions(); hideTip(); $('actions').classList.add('hidden');
  const fav = HANDS.slice().sort((a, b) => R.playedCount[b] - R.playedCount[a])[0];
  const el = $('over');
  el.innerHTML = `${win ? `<img src="${ART.portrait('boss_banca', FINAL_BOSS.art)}" style="width:96px;border-radius:50%;border:4px solid #ffd23a" alt="">` : ''}<h2 style="color:${win ? '#ffd23a' : '#ff5a5a'};font-size:44px">${t(win ? 'victory' : 'gameover')}</h2><p>${t(win ? 'victorySub' : 'gameoverSub')}</p>
    <div class="statg"><div>${t('reached')}<b>${R.ante}</b></div><div>${t('bestHand')}<b>${fmt(R.stats.best)}</b></div><div>${t('roundsWon')}<b>${R.stats.rounds}</b></div><div>${t('mostPlayed')}<b style="font-size:18px">${R.playedCount[fav] ? HAND_NAME[LANG][fav] : '-'}</b></div></div>
    ${runUnlocks.length ? `<h3 style="color:#ffd23a">${t('newUnlock')}</h3><div class="unl">${runUnlocks.map(u => `<div><img src="${u.img}" alt=""><br>${u.name}</div>`).join('')}</div>` : ''}
    <div class="row">${win ? `<button class="big" id="btnEndless">${t('endless')}</button>` : ''}<button class="${win ? 'btn2' : 'big'}" id="btnAgain">${t('again')}</button><button class="btn2" id="btnMenu">${t('menu')}</button></div>`;
  el.classList.remove('hidden');
  $('btnAgain').onclick = () => { el.classList.add('hidden'); openDeckSel(); };
  $('btnMenu').onclick = () => { el.classList.add('hidden'); toTitle(); };
  if (win) $('btnEndless').onclick = () => { el.classList.add('hidden'); R.endless = true; phase = 'shop'; openShop(); };
}

/* ---------------- title / menus ---------------- */
function hideAllFull() { ['title', 'deckSel', 'album', 'how', 'handTbl', 'pick', 'pause', 'over'].forEach(id => $(id).classList.add('hidden')); }
function buildLogo() {
  const cols = ['#ffd23a', '#ff5a5a', '#3ac0a0', '#5aa8ff', '#ff7aa8', '#e8a33a', '#b06ad8', '#8bc34a', '#ffd23a', '#ff5a5a', '#3ac0a0'];
  $('logo').innerHTML = 'MALANDRAGEM'.split('').map((ch, i) => `<span style="color:${cols[i % cols.length]};animation-delay:${i * -0.18}s">${ch}</span>`).join('');
  const tc = $('titleCards'); tc.innerHTML = '';
  const show = [{ rank: 14, suit: 's' }, { rank: 13, suit: 'h' }, { rank: 12, suit: 'd' }, { rank: 11, suit: 'c' }, { rank: 7, suit: 'h' }, { rank: 4, suit: 'c' }];
  show.forEach((c, i) => { const el = makeCardEl(Object.assign({ enh: i === 4 ? 'purp' : null }, c)); tc.appendChild(el); el.dataset.i = i; el.style.animationDelay = (i * -1) + 's'; });
  layoutTitleCards();
}
function layoutTitleCards() {
  const W = LAY[LO].W, H = LAY[LO].H; const els = [...$('titleCards').children];
  const posL = [[40, 70, -18], [190, 480, 12], [1110, 60, 16], [1100, 480, -10], [50, 290, 6], [1130, 270, -6]];
  const posP = [[20, 40, -18], [560, 40, 16], [20, 1080, 12], [580, 1080, -12], [-30, 560, 8], [630, 560, -8]];
  els.forEach((el, i) => { const p = (LO === 'L' ? posL : posP)[i]; el.style.transform = `translate(${p[0]}px,${p[1]}px) rotate(${p[2]}deg)`; el.style.opacity = 0.85; });
}
function toTitle() {
  phase = 'title'; paused = false; busy = false; R = null; clearCards(); hideRegions(); hideTip(); showRunUI(false); hideAllFull(); $('tutor').classList.add('hidden');
  $('title').classList.remove('hidden'); AUD.setIntensity(0); refreshTitle();
}
function refreshTitle() {
  applyLang(); layoutTitleCards();
  $('statsLine').textContent = `${t('record')}: ${t('ante')} ${SAVE.best.ante || 0} · ${t('bestHand')}: ${fmt(SAVE.best.hand || 0)} · ${t('wins')}: ${SAVE.st.wins} · ${t('runs')}: ${SAVE.st.runs}`;
  $('btnSoundT').textContent = t('sound') + ': ' + (AUD.on ? 'ON' : 'OFF');
}
let deckIdx = 0;
function openDeckSel() {
  AUD.init(); AUD.startMusic(); hideAllFull(); deckIdx = Math.max(0, DECKS.findIndex(d => d.id === SAVE.lastDeck)); renderDeckSel(); $('deckSel').classList.remove('hidden');
}
function renderDeckSel() {
  const d = DECKS[deckIdx], ok = isUnlockedD(d); const el = $('deckSel');
  el.innerHTML = `<h2>${t('chooseDeck')}</h2><div class="decks"><button class="arrow" id="dPrev">‹</button>
    <div class="deckCard ${ok ? '' : 'lk'}" style="background:radial-gradient(circle,#ffd23a 0 22px,transparent 23px),repeating-linear-gradient(45deg,${d.col} 0 9px,${ART.shade(d.col, -0.25)} 9px 18px)">${ok ? '' : '<div class="lock">🔒</div>'}</div>
    <button class="arrow" id="dNext">›</button></div>
    <div class="deckInfo"><h3>${L(d)}</h3>${ok ? L({ pt: d.dpt, en: d.den }) : `<b style="color:#ff6a6a">${t('locked')}:</b> ${L(LOCKS[d.lock])}`}</div>
    <div class="row">${ok ? `<button class="big" id="dStart">${t('start')}</button>` : ''}<button class="btn2" id="dBack">${t('back')}</button></div>
    <div style="opacity:.6;font-size:14px">${deckIdx + 1}/${DECKS.length}</div>`;
  $('dPrev').onclick = () => { deckIdx = (deckIdx + DECKS.length - 1) % DECKS.length; AUD.sfx('click'); renderDeckSel(); };
  $('dNext').onclick = () => { deckIdx = (deckIdx + 1) % DECKS.length; AUD.sfx('click'); renderDeckSel(); };
  if (ok) $('dStart').onclick = () => { AUD.sfx('shuffle'); startRun(d.id); };
  $('dBack').onclick = () => toTitle();
}
function openAlbum() {
  hideAllFull(); const el = $('album'); const n = COMPARSAS.filter(isUnlockedC).length;
  el.innerHTML = `<h2>${t('album')} · ${t('comparsas')} ${n}/${COMPARSAS.length}</h2><div class="agrid">${COMPARSAS.map((c, i) => `<div class="acard ${isUnlockedC(c) ? '' : 'lk'}" style="--rc:${RAR_COL[c.r]}" data-i="${i}"><img src="${ART.portrait(c.id, c.art)}" alt=""><div>${isUnlockedC(c) ? L(c) : '???'}</div></div>`).join('')}</div><button class="btn2" id="aBack">${t('back')}</button>`;
  el.classList.remove('hidden');
  el.querySelectorAll('.acard').forEach(a => a.addEventListener('pointerdown', e => { e.stopPropagation(); const c = COMPARSAS[+a.dataset.i];
    if (isUnlockedC(c)) showTip(a, c, null, -1); else showTip(a, { pt: '???', en: '???', d: { pt: '🔒 ' + LOCKS[c.lock].pt, en: '🔒 ' + LOCKS[c.lock].en } }, null, -1, t('locked')); }));
  $('aBack').onclick = () => { hideTip(); toTitle(); };
}
function openHow(back) {
  hideAllFull(); const el = $('how');
  el.innerHTML = `<h2>${t('how')}</h2><ul class="howList">${TXT[LANG].howText.map(s => `<li>${s}</li>`).join('')}</ul><button class="big" id="hBack">${t('back')}</button>`;
  el.classList.remove('hidden'); $('hBack').onclick = () => { el.classList.add('hidden'); if (back) back(); else toTitle(); };
}
function openHandTable() {
  if (!R) return; const el = $('handTbl'); const wasPaused = paused; paused = true;
  const rows = HANDS.slice().reverse().map(h => { const b = handBase(h); return `<tr><td class="lv">${t('lvl')}${R.levels[h]}</td><td>${HAND_NAME[LANG][h]}</td><td class="n"><span class="hl-c">${b.c}</span> × <span class="hl-m">${b.m}</span></td><td class="n" style="opacity:.7">${R.playedCount[h]} ${t('played')}</td></tr>`; }).join('');
  el.innerHTML = `<h2>${t('handTable')}</h2><table class="tbl">${rows}</table><button class="big" id="tBack">OK</button>`;
  el.classList.remove('hidden'); $('tBack').onclick = () => { el.classList.add('hidden'); paused = wasPaused; };
}
function openPause() {
  if (!R || phase === 'title') return; paused = true; hideTip(); const el = $('pause');
  const sp = SAVE.speed || 1;
  el.innerHTML = `<h2>${t('paused')}</h2><div class="pgrid">
    <button class="big" id="pRes">${t('resume')}</button>
    <button class="btn2" id="pSpd">${t('speed')}: ${sp}×</button>
    <button class="btn2" id="pSnd">${t('sound')}: ${AUD.on ? 'ON' : 'OFF'}</button>
    <button class="btn2" id="pMus">${t('musicL')}: ${AUD.musOn ? 'ON' : 'OFF'}</button>
    <button class="btn2" id="pLang">${t('lang')}: ${LANG === 'pt' ? 'Português' : 'English'}</button>
    <button class="btn2" id="pHow">${t('how')}</button>
    <button class="btn2" id="pQuit" style="background:#6a2020">${t('quit')}</button></div>`;
  el.classList.remove('hidden');
  $('pRes').onclick = closePause;
  $('pSpd').onclick = () => { SAVE.speed = sp >= 3 ? 1 : sp + 1; save(); openPause(); };
  $('pSnd').onclick = () => { toggleSound(); openPause(); };
  $('pMus').onclick = () => { AUD.setMusic(!AUD.musOn); SAVE.music = AUD.musOn; save(); openPause(); };
  $('pLang').onclick = () => { setLang(LANG === 'pt' ? 'en' : 'pt'); openPause(); };
  $('pHow').onclick = () => { el.classList.add('hidden'); openHow(() => openPause()); $('how').classList.add('dim'); };
  $('pQuit').onclick = () => { el.classList.add('hidden'); toTitle(); };
}
function closePause() { $('pause').classList.add('hidden'); $('how').classList.remove('dim'); paused = false; }
function toggleSound() { AUD.init(); AUD.setOn(!AUD.on); SAVE.sound = AUD.on; save(); updateMuteBtn(); }
function updateMuteBtn() {
  $('btnMute').innerHTML = `<svg viewBox="0 0 24 24"><path d="M4 9h4l5-4v14l-5-4H4z"/>${AUD.on ? '<path d="M16 8.5c1.2 1 1.8 2.2 1.8 3.5s-.6 2.5-1.8 3.5M18.5 6c2 1.6 3 3.7 3 6s-1 4.4-3 6" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>' : '<path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="#ff6a6a" stroke-width="2.4" stroke-linecap="round"/>'}</svg>`;
  if (phase === 'title') refreshTitle();
}
function setLang(l) { LANG = l; SAVE.lang = l; save(); applyLang(); if (phase === 'title') refreshTitle(); if (R) { renderJokers(); updatePanel(); if (phase === 'shop') renderShop(); if (phase === 'blind') showBlindSelect(); previewSel(); } }
function applyLang() { document.documentElement.lang = LANG === 'pt' ? 'pt-BR' : 'en'; document.querySelectorAll('[data-t]').forEach(e => (e.textContent = t(e.dataset.t))); $('btnLang').textContent = LANG === 'pt' ? 'PT ✓ | EN' : 'PT | EN ✓'; }
/* ---------------- tutorial ---------------- */
let tutStep = 0;
function tutor(n) {
  const el = $('tutor'); tutStep = n;
  if (!n) { el.classList.add('hidden'); return; }
  if (n === 4) SAVE.tut = true, save();
  $('tutorPic').src = ART.portrait('malandro', CMAP.malandro.art); $('tutorTxt').textContent = t('tut' + n); el.classList.remove('hidden');
  el.style.animation = 'none'; el.offsetWidth; el.style.animation = '';
  if (LO === 'L') { el.style.top = n === 4 ? '560px' : n === 3 ? '250px' : '250px'; el.style.left = n === 4 ? '330px' : '330px'; } else { el.style.top = n === 4 ? '320px' : '520px'; }
  $('tutorBtn').onclick = () => { AUD.sfx('click'); if (n === 1) tutor(2); else if (n === 2) tutor(3); else tutor(0); };
}
/* ---------------- background render ---------------- */
const bg = $('bg'), bx = bg.getContext('2d'), fx = $('fx'), fxx = fx.getContext('2d');
function sizeCanvases() { const { W, H } = LAY[LO]; const dpr = Math.min(2, (devicePixelRatio || 1) * scale); bg.width = Math.round(innerWidth * 0.5); bg.height = Math.round(innerHeight * 0.5); fx.width = Math.round(W * dpr); fx.height = Math.round(H * dpr); fx._s = dpr; }
const lights = Array.from({ length: 26 }, (_, i) => ({ t: i / 26, c: ['#ffd23a', '#ff5a5a', '#3ac0a0', '#5aa8ff', '#ff7aa8', '#e8a33a'][i % 6], ph: Math.random() * 6 }));
const bokeh = Array.from({ length: 18 }, () => ({ x: Math.random(), y: Math.random(), r: 20 + Math.random() * 60, c: ['#ffd23a', '#ff5a5a', '#3ac0a0', '#5aa8ff', '#ff7aa8'][Math.floor(Math.random() * 5)], s: 0.005 + Math.random() * 0.01 }));
function drawBg(time) {
  const w = bg.width, h = bg.height; const boss = curBoss() && phase !== 'shop';
  const g = bx.createRadialGradient(w * 0.55, h * 0.55, 10, w * 0.55, h * 0.55, Math.max(w, h) * 0.75);
  if (boss) { g.addColorStop(0, '#3a1420'); g.addColorStop(1, '#10060a'); } else { g.addColorStop(0, '#13503a'); g.addColorStop(0.6, '#0b2c22'); g.addColorStop(1, '#06120d'); }
  bx.fillStyle = g; bx.fillRect(0, 0, w, h);
  // slow swirl
  bx.save(); bx.translate(w * 0.55, h * 0.55); bx.rotate(time * 0.00004); bx.globalAlpha = 0.05; for (let i = 0; i < 16; i++) { bx.rotate(Math.PI / 8); bx.fillStyle = i % 2 ? '#fff' : (boss ? '#ff5a5a' : '#ffd23a'); bx.beginPath(); bx.moveTo(0, 0); bx.lineTo(w, -w * 0.08); bx.lineTo(w, w * 0.08); bx.fill(); } bx.restore();
  bx.globalCompositeOperation = 'lighter';
  bokeh.forEach(b => { b.y -= b.s * 0.1; if (b.y < -0.1) b.y = 1.1; const x = b.x * w, y = b.y * h, r = b.r * 0.5; const gg = bx.createRadialGradient(x, y, 0, x, y, r); gg.addColorStop(0, b.c + '33'); gg.addColorStop(1, b.c + '00'); bx.fillStyle = gg; bx.beginPath(); bx.arc(x, y, r, 0, 7); bx.fill(); });
  // string lights
  bx.globalCompositeOperation = 'source-over'; bx.strokeStyle = 'rgba(0,0,0,.5)'; bx.lineWidth = 1; bx.beginPath(); for (let i = 0; i <= 40; i++) { const tt = i / 40; const y = 6 + Math.sin(tt * Math.PI) * h * 0.05; i ? bx.lineTo(tt * w, y) : bx.moveTo(0, y); } bx.stroke();
  bx.globalCompositeOperation = 'lighter';
  lights.forEach(l => { const x = l.t * w + w / 52, y = 6 + Math.sin((l.t + 0.02) * Math.PI) * h * 0.05 + 3; const a = 0.55 + 0.45 * Math.sin(time * 0.003 + l.ph); const gg = bx.createRadialGradient(x, y, 0, x, y, 9); gg.addColorStop(0, l.c); gg.addColorStop(1, l.c + '00'); bx.globalAlpha = a; bx.fillStyle = gg; bx.beginPath(); bx.arc(x, y, 9, 0, 7); bx.fill(); });
  bx.globalAlpha = 1; bx.globalCompositeOperation = 'source-over';
  // vignette
  const v = bx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.55)'); bx.fillStyle = v; bx.fillRect(0, 0, w, h);
}
let lastT = performance.now(), bgSkip = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  if ((bgSkip++ & 1) === 0) drawBg(now);
  // shake
  if (shakeT > 0) { shakeT -= dt; const a = shakeA * Math.max(0, shakeT) / 0.4; $('shake').style.transform = `translate(${(rnd() - 0.5) * a}px,${(rnd() - 0.5) * a}px)`; if (shakeT <= 0) { shakeA = 0; $('shake').style.transform = ''; } }
  // particles
  const s = fx._s || 1; fxx.setTransform(1, 0, 0, 1, 0, 0); fxx.clearRect(0, 0, fx.width, fx.height); fxx.setTransform(s, 0, 0, s, 0, 0);
  if (flameOn && phase === 'scoring') { const P = LAY[LO].play; for (let i = 0; i < 3; i++) parts.push({ x: P.cx + (rnd() - 0.5) * 300, y: P.y - 70, vx: (rnd() - 0.5) * 40, vy: -120 - rnd() * 120, life: 1, max: 0.5 + rnd() * 0.4, col: pick(['#ffd23a', '#ff8a1a', '#ff4a1a']), w: 8 + rnd() * 10, kind: 'flame', noGrav: true }); }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt / p.max; if (p.life <= 0 || p.y > LAY[LO].H + 40) { parts.splice(i, 1); continue; }
    if (!p.noGrav) p.vy += 700 * dt; if (p.kind === 'confetti') { p.vx *= 0.98; if (!p.noGrav) p.vy *= 0.97; } p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt || 0;
    fxx.globalAlpha = Math.min(1, p.life * 2); fxx.fillStyle = p.col;
    if (p.kind === 'confetti') { fxx.save(); fxx.translate(p.x, p.y); fxx.rotate(p.rot); fxx.fillRect(-p.w / 2, -p.h / 2 * Math.abs(Math.cos(p.rot * 2)), p.w, p.h * Math.abs(Math.cos(p.rot * 2)) + 1); fxx.restore(); }
    else if (p.kind === 'flame') { fxx.globalCompositeOperation = 'lighter'; fxx.beginPath(); fxx.arc(p.x, p.y, p.w * p.life, 0, 7); fxx.fill(); fxx.globalCompositeOperation = 'source-over'; }
    else { fxx.beginPath(); fxx.arc(p.x, p.y, p.w * (0.5 + p.life * 0.5), 0, 7); fxx.fill(); } }
  fxx.globalAlpha = 1;
  requestAnimationFrame(frame);
}
/* ---------------- input ---------------- */
$('btnPlayHand').onclick = () => doPlay();
$('btnDiscard').onclick = () => doDiscard();
$('btnSortR').onclick = () => { if (!R || phase !== 'play' || busy) return; R.sortMode = 'rank'; sortHand(); layoutHand(); AUD.sfx('deal'); };
$('btnSortS').onclick = () => { if (!R || phase !== 'play' || busy) return; R.sortMode = 'suit'; sortHand(); layoutHand(); AUD.sfx('deal'); };
$('btnPause').onclick = () => (paused ? closePause() : openPause());
$('btnMute').onclick = () => toggleSound();
$('btnTable').onclick = () => openHandTable();
$('btnPlay').onclick = () => { AUD.init(); AUD.sfx('click'); openDeckSel(); };
$('btnHow').onclick = () => { AUD.init(); openHow(); };
$('btnAlbum').onclick = () => { AUD.init(); openAlbum(); };
$('btnLang').onclick = () => { setLang(LANG === 'pt' ? 'en' : 'pt'); refreshTitle(); };
$('btnSoundT').onclick = () => { toggleSound(); refreshTitle(); };
addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (k === 'm') { toggleSound(); return; }
  if (k === 'p' || k === 'escape') { if (!$('handTbl').classList.contains('hidden')) { $('tBack').click(); return; } if (R && phase !== 'title' && phase !== 'over' && phase !== 'victory') { paused ? closePause() : openPause(); } return; }
  if (paused) return;
  if (phase === 'title' && (k === 'enter' || k === ' ')) { $('btnPlay').click(); return; }
  if (phase === 'play') {
    if (/^[1-9]$/.test(k)) { const c = R.hand[+k - 1]; if (c) onCardTap(c); }
    else if (k === 'enter' || k === ' ') { e.preventDefault(); doPlay(); }
    else if (k === 'd') doDiscard(); else if (k === 's') { R.sortMode = R.sortMode === 'rank' ? 'suit' : 'rank'; sortHand(); layoutHand(); }
    else if (k === 'h') openHandTable();
  } else if (phase === 'blind' && (k === 'enter' || k === ' ')) { e.preventDefault(); $('btnSit') && $('btnSit').click(); }
  else if (phase === 'cashout' && (k === 'enter' || k === ' ')) { e.preventDefault(); $('btnCash') && $('btnCash').style.visibility === 'visible' && $('btnCash').click(); }
});
addEventListener('blur', () => { if (R && (phase === 'play' || phase === 'scoring') && !paused) openPause(); });
addEventListener('resize', () => { resize(); if (phase === 'title') layoutTitleCards(); if (phase === 'shop') renderShop(); });

/* ---------------- boot ---------------- */
AUD.setOn(SAVE.sound !== false); AUD.setMusic(SAVE.music !== false);
resize(); buildLogo(); updateMuteBtn(); toTitle();
requestAnimationFrame(frame);

/* ---------------- debug hooks (only with ?debug in the URL) ---------------- */
if (DEBUG) {
  window.__mal = {
    get phase() { return phase; }, get R() { return R; }, get busy() { return busy; }, get SAVE() { return SAVE; },
    setLang, startRun, openDeckSel, bestPlay: () => bestPlay(R.hand), evalHand, computeScore,
    speed: v => { speedMul = v; }, money: v => { R.money = v; updatePanel(); }, give: id => { R.jokers.push(newJoker(CMAP[id])); renderJokers(); },
    select: idxs => { R.sel = idxs.map(i => R.hand[i]).filter(Boolean); layoutHand(); previewSel(); }, play: () => doPlay(), discard: () => doDiscard(),
    // one autoplayer decision: returns what it did
    step: async () => {
      if (busy) return 'busy';
      if (phase === 'blind') { $('btnSit').click(); return 'sit'; }
      if (phase === 'cashout') { const b = $('btnCash'); if (b && b.style.visibility === 'visible') { b.click(); return 'cash'; } return 'wait'; }
      if (phase === 'shop') {
        if (!$('pick').classList.contains('hidden')) { $('pickRow').children[0].click(); return 'pick'; }
        for (let i = 0; i < stock.length; i++) { const it = stock[i]; if (it.sold) continue; if (it.kind === 'joker' && R.jokers.length < 5 && R.money >= it.cost) { buy(i); return 'buyJ'; }
          if (it.kind === 'disco' && R.money >= it.cost + (R.jokers.length >= 4 ? 0 : 4)) { buy(i); return 'buyD'; } if (it.kind === 'enh' && R.money >= it.cost + 6) { buy(i); return 'buyE'; } }
        if (R.jokers.length >= 5 && stock.some(s => s.kind === 'joker' && !s.sold && s.def.r >= 2 && R.money >= s.cost + 1)) { const weakest = R.jokers.findIndex(j => j.def.r === 1); if (weakest >= 0) { sellJoker(weakest); return 'sell'; } }
        if (R.money >= 14 && R.jokers.length < 5) { $('btnReroll').click(); return 'reroll'; }
        $('btnNext').click(); return 'next';
      }
      if (phase === 'play') {
        const bp = bestPlay(R.hand); const need = R.target - R.roundScore;
        if (bp.total < need / Math.max(1, R.handsLeft) * 0.9 && R.discardsLeft > 0 && R.handsLeft > 1) {
          const cnt = {}; R.hand.forEach(c => cnt[c.suit] = (cnt[c.suit] || 0) + 1); const ms = Object.keys(cnt).sort((a, b) => cnt[b] - cnt[a])[0];
          const keep = new Set(bp.sel); const rc = {}; R.hand.forEach(c => rc[c.rank] = (rc[c.rank] || 0) + 1);
          let disc = R.hand.filter(c => !keep.has(c) && rc[c.rank] < 2 && (cnt[ms] < 3 || c.suit !== ms)).sort((a, b) => a.rank - b.rank).slice(0, 5);
          if (disc.length) { R.sel = disc; await doDiscard(); return 'discard'; }
        }
        R.sel = bp.sel; await doPlay(); return 'play:' + bp.type + ':' + bp.total;
      }
      return phase;
    },
    stack: async list => { clearCards(); R.sel = []; const top = list.map(([r, su]) => R.deck.find(c => c.rank === r && c.suit === su)).filter(Boolean); R.draw = shuffle(R.deck.filter(c => !top.includes(c))).concat(top.reverse()); R.hand = []; await drawCards(); },
    stock: () => stock, tutor, openShop, winNow: () => { R.roundScore = R.target; }, layout: () => LO,
  };
}
})();
