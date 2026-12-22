'use strict';
/* MALANDRAGEM ONLINE — Pôquer de Boteco · Duelo 1v1 PVP · ROCKET.DEV · vanilla JS
   Host autoritativo (snapshots filtrados) + Cliente por inputs. Usa window.RoketP2P quando disponível. */
(() => {
const $ = id => document.getElementById(id);
const GAME = 'malandragem';
const root = $('moRoot');
if (!root) return;

/* ---------------- i18n ---------------- */
const TX = {
  pt: {
    solo: 'JOGAR SOLO', online: '🌐 Jogar Online', room: '🔑 Sala Privada',
    soloTag: 'Pôquer de boteco · Roguelite de cartas · Duelo Online 1v1',
    searching: 'Procurando um malandro na mesa...', searchHint: 'Matchmaking automático do ROCKET.VERSO',
    slow: 'A busca está demorando. Que tal chamar um amigo pela Sala Privada?', cancel: 'Cancelar busca',
    noP2P: 'O modo online ainda não está disponível neste momento. O modo Solo continua liberado!',
    offline: 'Você parece estar sem internet. Conecte-se para jogar online.',
    privateT: 'Sala Privada', create: 'Criar Sala', joinT: 'Entrar com Código', join: 'Entrar',
    codeLbl: 'Código da sala', copyCode: 'Copiar código', copyLink: 'Copiar link', copied: 'Copiado!',
    waitingGuest: 'Aguardando o parceiro entrar...', connecting: 'Conectando...', badCode: 'Digite um código de 5 caracteres.',
    failCreate: 'Não foi possível criar a sala. Tente de novo.', membersOnly: 'O duelo online é exclusivo para membros do ROCKET.VERSO. O modo Solo continua liberado!', failJoin: 'Não foi possível entrar. Confira o código.',
    back: 'Voltar', menu: 'Voltar ao menu',
    round: 'Rodada', pot: 'Aposta', winsTo: 'Vence quem chegar a 3',
    play: 'Mostrar Mão', discard: 'Descartar', raise: '🔥 Dobrar (Blefe)',
    call: 'Pagar', fold: 'Correr', waitOpp: 'Aguardando o adversário...', committed: 'Mão na mesa! Aguardando o adversário...',
    raiseAsk: 'dobrou a aposta! Paga ou corre?', youRaised: 'Você dobrou! Aguardando resposta...',
    showdown: 'Mão na mesa!', roundWin: 'Você levou a rodada!', roundLose: 'O adversário levou a rodada!', roundTie: 'Empate na rodada!',
    foldedYou: 'Você correu.', foldedOpp: 'O adversário correu!',
    matchWin: 'VITÓRIA NO BOTECO!', matchLose: 'DERROTA... dessa vez.', matchDraw: 'EMPATE DE MALANDRO!',
    rematch: '🔁 Jogar Revanche', rematchWait: 'Revanche pedida! Aguardando o adversário...', rematchAsk: 'quer revanche!',
    left: 'O adversário saiu da mesa.', disc: 'Conexão perdida com o adversário.',
    handNames: { hc: 'Carta Alta', pair: 'Par', two: 'Dois Pares', three: 'Trinca', straight: 'Sequência', flush: 'Flush', full: 'Full House', four: 'Quadra', sf: 'Straight Flush' },
    rankingT: '🏆 Ranking PVP — Malandragem Online', histT: 'Histórico de duelos', noHist: 'Nenhum duelo ainda. Bora jogar online!',
    vs: 'vs', win: 'Vitória', loss: 'Derrota', draw: 'Empate', selectHint: 'Toque em até 5 cartas', guest: 'Viajante',
  },
  en: {
    solo: 'PLAY SOLO', online: '🌐 Play Online', room: '🔑 Private Room',
    soloTag: 'Street-smart poker · Card roguelite · Online 1v1 Duel',
    searching: 'Looking for a partner at the table...', searchHint: 'ROCKET.VERSO automatic matchmaking',
    slow: 'Search is taking a while. Invite a friend with a Private Room?', cancel: 'Cancel search',
    noP2P: 'Online mode is not available right now. Solo mode is still open!',
    offline: 'You seem to be offline. Connect to play online.',
    privateT: 'Private Room', create: 'Create Room', joinT: 'Join with Code', join: 'Join',
    codeLbl: 'Room code', copyCode: 'Copy code', copyLink: 'Copy link', copied: 'Copied!',
    waitingGuest: 'Waiting for your partner...', connecting: 'Connecting...', badCode: 'Type a 5-character code.',
    failCreate: 'Could not create the room. Try again.', membersOnly: 'Online duels are exclusive to ROCKET.VERSO members. Solo mode is still open!', failJoin: 'Could not join. Check the code.',
    back: 'Back', menu: 'Back to menu',
    round: 'Round', pot: 'Bet', winsTo: 'First to 3 wins',
    play: 'Show Hand', discard: 'Discard', raise: '🔥 Raise (Bluff)',
    call: 'Call', fold: 'Fold', waitOpp: 'Waiting for opponent...', committed: 'Hand down! Waiting for opponent...',
    raiseAsk: 'raised the bet! Call or fold?', youRaised: 'You raised! Waiting for answer...',
    showdown: 'Showdown!', roundWin: 'You took the round!', roundLose: 'Opponent took the round!', roundTie: 'Round tied!',
    foldedYou: 'You folded.', foldedOpp: 'Opponent folded!',
    matchWin: 'BAR CHAMPION!', matchLose: 'DEFEAT... this time.', matchDraw: 'STREET-SMART DRAW!',
    rematch: '🔁 Rematch', rematchWait: 'Rematch requested! Waiting for opponent...', rematchAsk: 'wants a rematch!',
    left: 'Your opponent left the table.', disc: 'Connection lost with opponent.',
    handNames: { hc: 'High Card', pair: 'Pair', two: 'Two Pair', three: 'Three of a Kind', straight: 'Straight', flush: 'Flush', full: 'Full House', four: 'Four of a Kind', sf: 'Straight Flush' },
    rankingT: '🏆 PVP Ranking — Malandragem Online', histT: 'Duel history', noHist: 'No duels yet. Go play online!',
    vs: 'vs', win: 'Win', loss: 'Loss', draw: 'Draw', selectHint: 'Tap up to 5 cards', guest: 'Traveler',
  },
};
function lang() {
  try { const s = JSON.parse(localStorage.getItem('malandragem_save_v1')); if (s && s.lang) return s.lang; } catch (e) {}
  return (navigator.language || 'pt').toLowerCase().startsWith('pt') ? 'pt' : 'en';
}
let LG = lang();
const t = k => (TX[LG][k] !== undefined ? TX[LG][k] : (TX.pt[k] !== undefined ? TX.pt[k] : k));
const REACTS = ['😎 Blefe!', '🔥 Truco!', '😂 Garçom!', '👏 Boa!', '💀 Ferrou!', '🍻 Saúde!'];

const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const gj = (k, fb) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch (e) { return fb; } };
const sj = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };

/* ---------------- identity (ROCKET.VERSO) ---------------- */
const ELEM = { fogo: ['#F97316', '#FBBF24', 'Fogo Estelar'], agua: ['#38BDF8', '#60A5FA', 'Água Lunar'], terra: ['#34D399', '#A3E635', 'Terra Asteroidal'], ar: ['#A78BFA', '#22D3EE', 'Ar Nebular'], eter: ['#F472B6', '#E879F9', 'Éter Cósmico'] };
const RANKS = [['viajante', 'Viajante', 0], ['explorador', 'Explorador', 400], ['navegador', 'Navegador', 1200], ['guardiao', 'Guardião', 3000], ['comandante', 'Comandante', 7000]];
const RANK_EN = { viajante: 'Traveler', explorador: 'Explorer', navegador: 'Navigator', guardiao: 'Guardian', comandante: 'Commander' };
const BADGE_ICON = { 'multi-jogos': '🎮', 'rank-explorador': '🧭', 'rank-navegador': '🛰️', 'rank-guardiao': '🛡️', 'rank-comandante': '👑', fundador: '⭐', membro: '💎', apoiador: '🤝' };
function hash(s) { let h = 2166136261; s = String(s); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function avatarSVG(idn, size) {
  const [c1, c2] = ELEM[idn.element] || ELEM.eter; const h = hash(idn.seed || idn.name || 'x');
  const eyes = h % 3, mouth = (h >> 3) % 3, gid = 'moav' + (h % 100000) + '_' + size;
  return '<svg viewBox="0 0 100 100" width="' + size + '" height="' + size + '" aria-hidden="true"><defs><radialGradient id="' + gid + '" cx="40%" cy="35%"><stop offset="0" stop-color="' + c2 + '"/><stop offset="1" stop-color="' + c1 + '"/></radialGradient></defs>' +
    '<circle cx="50" cy="50" r="47" fill="url(#' + gid + ')" stroke="#0b1220" stroke-width="4"/>' +
    (eyes === 0 ? '<circle cx="36" cy="44" r="6" fill="#0b1220"/><circle cx="64" cy="44" r="6" fill="#0b1220"/>' : eyes === 1 ? '<path d="M30 45 Q36 38 42 45 M58 45 Q64 38 70 45" stroke="#0b1220" stroke-width="5" fill="none" stroke-linecap="round"/>' : '<rect x="28" y="38" width="44" height="12" rx="6" fill="#0b1220"/>') +
    (mouth === 0 ? '<path d="M36 64 Q50 76 64 64" stroke="#0b1220" stroke-width="5" fill="none" stroke-linecap="round"/>' : mouth === 1 ? '<path d="M38 68 L62 68" stroke="#0b1220" stroke-width="5" stroke-linecap="round"/>' : '<circle cx="50" cy="67" r="6" fill="#0b1220"/>') +
    '</svg>';
}
function myIdentity() {
  const RS = window.RoketStorage; let p = null, pub = null;
  try { if (RS && typeof RS.publicProfile === 'function') pub = RS.publicProfile(); } catch (e) {}
  try { if (RS && typeof RS.getProfile === 'function') { const g = RS.getProfile(); if (g && typeof g.then !== 'function') p = g; } } catch (e) {}
  if (pub && pub.name) p = Object.assign({}, p || {}, pub);
  if (!p || !p.name) p = gj('rocketverso_profile', null);
  const coins = gj('rocketverso_coins', null), up = gj('rocketverso_upgrades', {}) || {};
  if (!p || !p.name) return { name: t('guest') + ' #0000', serial: '#0000', element: 'eter', seed: 'guest', tier: 'viajante', rankKey: 'viajante', badges: [] };
  let rk = RANKS[0]; const tot = coins && typeof coins.totalEarned === 'number' ? coins.totalEarned : 0;
  RANKS.forEach(r => { if (tot >= r[2]) rk = r; });
  if (p.tier === 'fundador') rk = RANKS[4];
  const badges = Array.isArray(p.badges) ? p.badges.slice(0, 6) : (Array.isArray(up.badges) ? up.badges.slice(0, 6) : []);
  if (rk !== RANKS[0]) badges.push('rank-' + rk[0]);
  if (p.tier && ['fundador', 'membro', 'apoiador'].includes(p.tier) && !badges.includes(p.tier)) badges.push(p.tier);
  return { name: String(p.name).slice(0, 24), serial: String(p.serial || ''), element: ELEM[p.element] ? p.element : 'eter', seed: String(p.avatarSeed || p.key || (p.name + ':' + (p.serial || ''))), tier: String(p.tier || 'viajante'), rankKey: rk[0], badges };
}
function cleanIdentity(o) {
  o = o && typeof o === 'object' ? o : {};
  return { name: String(o.name || t('guest')).slice(0, 24), serial: String(o.serial || '').slice(0, 8), element: ELEM[o.element] ? o.element : 'eter', seed: String(o.seed || o.name || 'x').slice(0, 64), tier: String(o.tier || 'viajante').slice(0, 16), rankKey: RANKS.some(r => r[0] === o.rankKey) ? o.rankKey : 'viajante', badges: Array.isArray(o.badges) ? o.badges.slice(0, 8).map(b => String(b).slice(0, 24)) : [] };
}
const rankName = k => { const r = RANKS.find(x => x[0] === k) || RANKS[0]; return LG === 'en' ? RANK_EN[r[0]] : r[1]; };
function badgesHTML(idn) { return (idn.badges || []).map(b => '<span class="moBadge" title="' + esc(b) + '">' + (BADGE_ICON[b] || '🏅') + '</span>').join(''); }

/* ---------------- storage: history + ranking ---------------- */
const HKEY = 'malandragem_pvp_history_v1', RKEY = 'malandragem_pvp_ranking_v1';
function pid(idn) { return (idn.serial && idn.serial !== '#0000') ? idn.serial + '|' + idn.name : idn.name; }
function mergeRank(a, b) {
  const m = new Map();
  [].concat(Array.isArray(a) ? a : [], Array.isArray(b) ? b : []).forEach(e => {
    if (!e || !e.id) return;
    const cur = m.get(e.id);
    const n = { id: String(e.id).slice(0, 48), name: String(e.name || '').slice(0, 24), wins: +e.wins || 0, losses: +e.losses || 0, draws: +e.draws || 0, points: +e.points || 0 };
    if (!cur) m.set(e.id, n);
    else { cur.wins = Math.max(cur.wins, n.wins); cur.losses = Math.max(cur.losses, n.losses); cur.draws = Math.max(cur.draws, n.draws); cur.points = Math.max(cur.points, n.points); }
  });
  return [...m.values()].sort((x, y) => y.wins - x.wins || y.points - x.points).slice(0, 20);
}
const Store = {
  history() {
    const RS = window.RoketStorage;
    try { if (RS && typeof RS.getPvpHistory === 'function') { const h = RS.getPvpHistory(GAME); if (Array.isArray(h)) return h; } } catch (e) {}
    const h = gj(HKEY, []); return Array.isArray(h) ? h : [];
  },
  addHistory(e) {
    const RS = window.RoketStorage;
    try {
      if (RS && typeof RS.recordMatch === 'function') RS.recordMatch(GAME, { id: e.id, opponent: { name: e.opponent, serial: e.opponentSerial }, result: e.result, score: e.myScore, opponentScore: e.oppScore, mode: 'pvp-' + e.mode, ts: Date.parse(e.date) || Date.now() });
      else if (RS && typeof RS.addPvpHistory === 'function') RS.addPvpHistory(GAME, e);
    } catch (err) {}
    const h = gj(HKEY, []); const arr = Array.isArray(h) ? h : []; arr.unshift(e); sj(HKEY, arr.slice(0, 50));
  },
  ranking() {
    const RS = window.RoketStorage;
    try { if (RS && typeof RS.getLocalRanking === 'function') { const r = RS.getLocalRanking(GAME); if (Array.isArray(r)) return mergeRank(r, gj(RKEY, [])); } } catch (e) {}
    const r = gj(RKEY, []); return Array.isArray(r) ? r : [];
  },
  saveRanking(list) {
    list = mergeRank(list, []);
    sj(RKEY, list);
    const RS = window.RoketStorage;
    try { if (RS && typeof RS.setLocalRanking === 'function') RS.setLocalRanking(GAME, list); else if (RS && typeof RS.saveRanking === 'function') RS.saveRanking(GAME, list); } catch (e) {}
    return list;
  },
};
function bumpRanking(idn, res, pts) {
  const list = Store.ranking(); const id = pid(idn);
  let e = list.find(x => x.id === id); if (!e) { e = { id, name: idn.name, wins: 0, losses: 0, draws: 0, points: 0 }; list.push(e); }
  if (res === 'win') e.wins++; else if (res === 'loss') e.losses++; else e.draws++;
  e.points += pts || 0;
  return Store.saveRanking(list);
}

/* ---------------- coins ---------------- */
const credited = new Set();
const recordedMatches = new Set();
let coinFeed = [];
function awardCoins(key, base, reason) {
  if (credited.has(key)) return 0;
  credited.add(key);
  let got = 0;
  try {
    if (window.RVCoins && typeof window.RVCoins.award === 'function') got = window.RVCoins.award(base, reason) || 0;
    else if (window.VersoCoinsBridge && typeof window.VersoCoinsBridge.award === 'function') got = window.VersoCoinsBridge.award(base, reason) || 0;
  } catch (e) {}
  if (got > 0) coinFeed.push('+' + got + ' Rocket Coins');
  return got;
}

/* ---------------- poker ---------------- */
const HB = (typeof HAND_BASE !== 'undefined') ? HAND_BASE : { hc: { c: 5, m: 1 }, pair: { c: 10, m: 2 }, two: { c: 20, m: 2 }, three: { c: 30, m: 3 }, straight: { c: 30, m: 4 }, flush: { c: 35, m: 4 }, full: { c: 40, m: 4 }, four: { c: 60, m: 7 }, sf: { c: 100, m: 8 } };
const RL = (typeof RANK_LBL !== 'undefined') ? RANK_LBL : { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const ORDER = ['hc', 'pair', 'two', 'three', 'straight', 'flush', 'full', 'four', 'sf'];
function evaluate(cards) {
  const by = {}; cards.forEach(c => (by[c.rank] = by[c.rank] || []).push(c));
  const g = Object.values(by).sort((a, b) => b.length - a.length || b[0].rank - a[0].rank);
  const g0 = g[0] ? g[0].length : 0, g1 = g[1] ? g[1].length : 0;
  const flush = cards.length === 5 && cards.every(c => c.suit === cards[0].suit);
  let straight = false;
  if (cards.length === 5) { const r = [...new Set(cards.map(c => c.rank))].sort((a, b) => a - b); if (r.length === 5 && (r[4] - r[0] === 4 || r.join(',') === '2,3,4,5,14')) straight = true; }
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
  const chips = HB[type].c + scoring.reduce((s, c) => s + (c.rank === 14 ? 11 : c.rank >= 10 ? 10 : c.rank), 0);
  const mult = HB[type].m;
  const sorted = cards.map(c => c.rank).sort((a, b) => b - a);
  const tie = ORDER.indexOf(type) * 1e6 + sorted.reduce((s, r, i) => s + r * Math.pow(15, 4 - i), 0);
  return { type, chips, mult, score: chips * mult, tie };
}
function freshDeck() { const d = []; let id = 0; ['s', 'h', 'c', 'd'].forEach(s => { for (let r = 2; r <= 14; r++) d.push({ id: 'c' + (id++), rank: r, suit: s }); }); return d; }
function shuf(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/* ---------------- network adapter (defensive) ----------------
   Contrato real de assets/roket-p2p.js (Roket P2P Engine, PeerJS + WebRTC):
   - quickMatch(gameId, opts) / createPrivateRoom(gameId, opts) / joinPrivateRoom(gameId, code, opts) -> Session (thenable)
   - Session: .on(ev, cb) eventos open/ready/matched/peer-join/peer-leave/disconnected/data/close/error/offline/status
   - Session.send(obj) envia o objeto; evento 'data' entrega envelope { type, payload, raw, from }
   - Session.role = 'host' | 'client'; Session.code = código da sala
   Também aceita implementações alternativas baseadas em callbacks (onData/onConnect/onClose) e send(obj). */
const NET = { session: null, role: null, connected: false, native: false };
NET.p2p = () => window.RoketP2P || null;
NET.available = () => { const p = NET.p2p(); return !!(p && (typeof p.quickMatch === 'function' || typeof p.createPrivateRoom === 'function')); };
function roleOf(s) {
  if (!s) return null;
  if (s.role === 'host') return 'host';
  if (s.role === 'client' || s.role === 'guest') return 'guest';
  if (typeof s.isHost === 'boolean') return s.isHost ? 'host' : 'guest';
  if (typeof s.isHost === 'function') { try { return s.isHost() ? 'host' : 'guest'; } catch (e) {} }
  return null;
}
function unwrap(m) {
  if (m && typeof m === 'object' && m.raw && typeof m.raw === 'object' && !m.t) m = m.raw;
  if (m && typeof m === 'object' && !m.t && m.payload && typeof m.payload === 'object' && m.payload.t) m = m.payload;
  if (m && typeof m === 'object' && !m.t && m.data && typeof m.data === 'object' && m.data.t) m = m.data;
  return m;
}
function bindSession(s, roleHint, cbs) {
  if (!s || typeof s !== 'object' || s.__moBound) return;
  try { s.__moBound = true; } catch (e) {}
  NET.session = s;
  NET.native = typeof s.on === 'function' && typeof s.broadcastSnapshot === 'function';
  const isHostSide = () => (roleOf(s) || roleHint) === 'host';
  if (typeof s.on === 'function') {
    const peerHere = () => onNetConnect();
    s.on('data', env => onNetData(unwrap(env)));
    s.on('peer-join', peerHere);
    s.on('matched', peerHere);
    s.on('connected', () => { if (!isHostSide()) peerHere(); });
    s.on('open', () => { if (!isHostSide() && roleOf(s) === 'guest') peerHere(); if (isHostSide() && UI.screen === 'private' && s.code) { UI.roomCode = String(s.code).toUpperCase(); showRoomCode(UI.roomCode); } });
    s.on('ready', () => { if (isHostSide() && UI.screen === 'private' && s.code) { UI.roomCode = String(s.code).toUpperCase(); showRoomCode(UI.roomCode); } });
    s.on('peer-leave', () => onNetClose());
    s.on('disconnected', () => onNetClose());
    s.on('close', () => onNetClose());
    s.on('offline', () => { if (!NET.connected && isOpen()) lobbyError(t('offline')); });
    s.on('member-gate', () => { NET.gated = true; });
    s.on('error', e => { if (e && (e.reason === 'members-only' || e.message === 'members-only')) { NET.gated = true; setTimeout(() => { if (!NET.connected && isOpen()) { lobbyMsg('⭐', '<p>' + t('membersOnly') + '</p>', '<button class="btn2" data-mo="menu">' + t('back') + '</button>'); } }, 0); return; } if (!NET.connected && isOpen() && UI.screen !== 'private') lobbyError(roleHint === 'guest' ? t('failJoin') : t('noP2P')); else if (!NET.connected && UI.screen === 'private') { const m = $('moJoinMsg') || $('moRoomBox'); if (m && roleHint === 'guest') m.textContent = t('failJoin'); } });
  }
  // callback style (alternativo)
  try {
    if ('onData' in s || !NET.native) s.onData = d => onNetData(unwrap(d));
    if ('onClose' in s || !NET.native) s.onClose = () => onNetClose();
    if ('onConnect' in s || !NET.native) s.onConnect = () => onNetConnect();
  } catch (e) {}
  const r = roleOf(s) || roleHint; if (r) NET.role = r;
}
function netSend(msg) {
  const s = NET.session;
  try {
    if (s && typeof s.send === 'function') { s.send(JSON.parse(JSON.stringify(msg))); return true; }
    const p = NET.p2p(); if (p && typeof p.send === 'function') { p.send(msg); return true; }
  } catch (e) {}
  return false;
}
function netClose() {
  const s = NET.session; NET.session = null; NET.connected = false;
  try { if (s && typeof s.close === 'function') s.close(); else if (s && typeof s.disconnect === 'function') s.disconnect(); else if (s && typeof s.leave === 'function') s.leave(); } catch (e) {}
}
const isPromise = x => x && typeof x.then === 'function';
function sessionFrom(res) { if (!res || typeof res !== 'object') return null; const cand = (res.session && typeof res.session === 'object') ? res.session : res; return (typeof cand.on === 'function' || typeof cand.send === 'function' || typeof cand.code === 'string' || 'role' in cand || 'isHost' in cand || 'connected' in cand) ? cand : null; }
function codeFrom(res) {
  if (typeof res === 'string') return res.toUpperCase();
  if (!res || typeof res !== 'object') return '';
  const c = res.code || res.roomCode || (typeof res.room === 'string' ? res.room : '') || (res.session && (res.session.code || res.session.roomCode));
  return typeof c === 'string' ? c.toUpperCase() : '';
}
function p2pOpts(kind) { const o = lobbyCallbacks(kind); try { const RS = window.RoketStorage; o.profile = RS && typeof RS.publicProfile === 'function' ? RS.publicProfile() : myIdentity(); } catch (e) {} o.maxPeers = 1; return o; }
function syncStoragePeer() { try { const RS = window.RoketStorage; if (RS && typeof RS.syncWithPeer === 'function' && NET.session) { const r = RS.syncWithPeer(NET.session); if (r && typeof r.catch === 'function') r.catch(() => {}); } } catch (e) {} }

/* ---------------- state ---------------- */
const UI = { screen: null, sel: [], view: null, myId: null, oppId: null, roomCode: '', slowTimer: null, bubble: { me: null, opp: null }, helloBack: false, kind: '' };
let HOST = null;
function show() { root.classList.remove('hidden'); }
function hide() { root.classList.add('hidden'); root.innerHTML = ''; UI.screen = null; }
const isOpen = () => !root.classList.contains('hidden');

/* ---------------- title buttons ---------------- */
function setupTitle() {
  const tb = document.querySelector('#title .tbtns'); if (!tb || $('btnOnline')) return;
  const bp = $('btnPlay'); bp.textContent = t('solo'); bp.removeAttribute('data-t');
  const tag = $('tagline'); if (tag) { tag.textContent = t('soloTag'); tag.removeAttribute('data-t'); }
  const row = document.createElement('div'); row.className = 'row moTitleRow';
  row.innerHTML = '<button id="btnOnline" class="btn2 moOn">' + t('online') + '</button><button id="btnRoom" class="btn2 moRm">' + t('room') + '</button><button id="btnPvpStats" class="btn2 moSt" aria-label="Ranking PVP">🏆 PVP</button>';
  tb.insertBefore(row, tb.children[1] || null);
  const badge = document.createElement('div'); badge.id = 'moOnlineBadge'; badge.textContent = '● ONLINE 1v1'; $('title').appendChild(badge);
  $('btnOnline').onclick = () => startQuick();
  $('btnRoom').onclick = () => openPrivate();
  $('btnPvpStats').onclick = () => openRanking();
}
function relabel() {
  LG = lang();
  const bp = $('btnPlay'); if (bp) bp.textContent = t('solo');
  const tag = $('tagline'); if (tag) tag.textContent = t('soloTag');
  if ($('btnOnline')) { $('btnOnline').textContent = t('online'); $('btnRoom').textContent = t('room'); }
}

/* ---------------- lobby screens ---------------- */
function panel(html, cls) { show(); UI.screen = cls || 'lobby'; root.innerHTML = '<div class="moPanel ' + (cls || '') + '">' + html + '</div>'; }
function lobbyMsg(title, body, buttons) { panel('<h2>' + title + '</h2><div class="moBody">' + body + '</div><div class="moBtns">' + buttons + '</div>', 'lobby'); }
function clearTimers() { clearTimeout(UI.slowTimer); UI.slowTimer = null; }
function resetMatchState() { HOST = null; UI.view = null; UI.sel = []; UI.oppId = null; UI.helloBack = false; coinFeed = []; NET.connected = false; }

function guardOnline() {
  if (navigator.onLine === false) { lobbyMsg('📡', '<p>' + t('offline') + '</p>', '<button class="btn2" data-mo="menu">' + t('back') + '</button>'); return false; }
  if (!NET.available()) { lobbyMsg('🌐', '<p>' + t('noP2P') + '</p>', '<button class="btn2" data-mo="menu">' + t('back') + '</button>'); return false; }
  return true;
}
function startQuick() {
  resetMatchState();
  if (!guardOnline()) return;
  UI.kind = 'quick'; UI.roomCode = '';
  lobbyMsg('<span class="moSpin">🛰️</span>', '<p class="moBig">' + t('searching') + '</p><p class="moSmall">' + t('searchHint') + '</p><p id="moSlow" class="moSmall moWarn hidden">' + t('slow') + '</p>',
    '<button class="btn2" data-mo="cancel">' + t('cancel') + '</button><button class="btn2 moRm" data-mo="goprivate">' + t('room') + '</button>');
  UI.slowTimer = setTimeout(() => { const e = $('moSlow'); if (e && !NET.connected) e.classList.remove('hidden'); }, 12000);
  const P = NET.p2p();
  try {
    const r = P.quickMatch(GAME, p2pOpts('quick'));
    const sq = sessionFrom(r); if (sq) bindSession(sq);
    if (isPromise(r)) r.then(s => afterCall(s)).catch(() => { if (!NET.connected && !NET.gated) lobbyError(t('noP2P')); });
    else afterCall(r);
  } catch (e) { lobbyError(t('noP2P')); }
}
function afterCall(res, roleHint) {
  const s = sessionFrom(res); if (s && !NET.session) bindSession(s, roleHint);
  const r = roleOf(s); if (r) NET.role = r;
  if (s && s.code && UI.screen === 'private' && (roleOf(s) || roleHint) === 'host') { UI.roomCode = String(s.code).toUpperCase(); showRoomCode(UI.roomCode); }
  if (s && !NET.native && (s.connected === true || s.open === true)) onNetConnect();
}
function lobbyCallbacks(kind) {
  return {
    onConnect: p => onNetConnect(p), onPeerConnect: p => onNetConnect(p), onOpen: p => onNetConnect(p), onReady: p => onNetConnect(p),
    onData: d => onNetData(d), onMessage: d => onNetData(d),
    onClose: r => onNetClose(r), onDisconnect: r => onNetClose(r), onPeerClose: r => onNetClose(r),
    onError: () => { if (!NET.connected && isOpen()) lobbyError(kind === 'join' ? t('failJoin') : kind === 'create' ? t('failCreate') : t('noP2P')); },
    onCode: c => { if (c && UI.screen === 'private') { UI.roomCode = String(c).toUpperCase(); showRoomCode(UI.roomCode); } },
    onHost: () => { NET.role = 'host'; },
  };
}
function lobbyError(msg) { clearTimers(); lobbyMsg('😕', '<p>' + esc(msg) + '</p>', '<button class="btn2" data-mo="menu">' + t('back') + '</button>'); }

function openPrivate(prefill) {
  resetMatchState();
  panel('<h2>🔑 ' + t('privateT') + '</h2>' +
    '<div class="moPriv">' +
      '<div class="moCol"><button class="big moSmallBig" data-mo="create">' + t('create') + '</button><div id="moRoomBox"></div></div>' +
      '<div class="moCol"><div class="moLbl">' + t('joinT') + '</div>' +
        '<input id="moCodeIn" maxlength="5" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABCDE" value="' + esc(prefill || '') + '">' +
        '<button class="btn2 moOn" data-mo="join">' + t('join') + '</button><div id="moJoinMsg" class="moSmall moWarn"></div></div>' +
    '</div>' +
    '<div id="moPrivMsg" class="moSmall"></div>' +
    '<div class="moBtns"><button class="btn2" data-mo="menu">' + t('back') + '</button></div>', 'private');
  const inp = $('moCodeIn'); if (inp) inp.oninput = () => { inp.value = inp.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5); };
}
function createRoom() {
  if (UI.screen !== 'private') openPrivate();
  if (!NET.available() || navigator.onLine === false) { const b = $('moRoomBox'); if (b) b.innerHTML = '<p class="moWarn">' + t(navigator.onLine === false ? 'offline' : 'noP2P') + '</p>'; return; }
  const box = $('moRoomBox'); if (box) box.innerHTML = '<p class="moSmall">' + t('connecting') + '</p>';
  UI.kind = 'private'; NET.role = 'host'; UI.roomCode = '';
  const P = NET.p2p();
  try {
    const r = P.createPrivateRoom(GAME, p2pOpts('create'));
    // liga os eventos já (o 'ready'/'open' do host traz o código); não depende da promise da Session
    const s0 = sessionFrom(r); if (s0) bindSession(s0, 'host');
    const handle = res => {
      const s = sessionFrom(res); if (s) bindSession(s, 'host');
      NET.role = 'host';
      UI.roomCode = codeFrom(res); showRoomCode(UI.roomCode);
      if (s && !NET.native && (s.connected === true || s.open === true)) onNetConnect();
    };
    if (isPromise(r)) r.then(handle).catch(() => { if (NET.gated) return; if (box) box.innerHTML = '<p class="moWarn">' + t('failCreate') + '</p>'; });
    else handle(r);
  } catch (e) { if (box) box.innerHTML = '<p class="moWarn">' + t('failCreate') + '</p>'; }
}
function roomLink(code) { const u = new URL(location.href); u.search = ''; u.searchParams.set('room', code); u.hash = ''; return u.toString(); }
function showRoomCode(code) {
  const box = $('moRoomBox'); if (!box) return;
  box.innerHTML = '<div class="moLbl">' + t('codeLbl') + '</div><div id="moCodeBig" class="moCode">' + esc(code || '·····') + '</div>' +
    '<div class="row"><button class="pill" data-mo="copycode">' + t('copyCode') + '</button><button class="pill" data-mo="copylink">' + t('copyLink') + '</button></div>' +
    '<p class="moSmall moPulse">' + t('waitingGuest') + '</p>';
}
function copyText(txt) {
  try { if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(txt).then(flashCopied, () => fallbackCopy(txt)); return; } } catch (e) {}
  fallbackCopy(txt);
}
function fallbackCopy(txt) { try { const ta = document.createElement('textarea'); ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); } catch (e) {} flashCopied(); }
function flashCopied() { const m = $('moPrivMsg'); if (m) { m.textContent = '✅ ' + t('copied'); setTimeout(() => { m.textContent = ''; }, 1800); } }
function joinRoom(code) {
  code = String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (UI.screen !== 'private') openPrivate(code);
  const m = $('moJoinMsg');
  if (code.length !== 5) { if (m) m.textContent = t('badCode'); return; }
  if (!NET.available() || navigator.onLine === false) { if (m) m.textContent = t(navigator.onLine === false ? 'offline' : 'noP2P'); return; }
  if (m) m.textContent = t('connecting') + ' ' + code;
  UI.roomCode = code; UI.kind = 'private'; NET.role = 'guest';
  const P = NET.p2p();
  try {
    const r = P.joinPrivateRoom(GAME, code, p2pOpts('join'));
    const sj0 = sessionFrom(r); if (sj0) bindSession(sj0, 'guest');
    if (isPromise(r)) r.then(s => afterCall(s, 'guest')).catch(() => { const mm = $('moJoinMsg'); if (mm && !NET.gated) mm.textContent = t('failJoin'); });
    else afterCall(r, 'guest');
  } catch (e) { if (m) m.textContent = t('failJoin'); }
}

/* ---------------- connection lifecycle ---------------- */
function onNetConnect(peer) {
  if (peer && typeof peer === 'object' && !NET.session && (typeof peer.send === 'function')) bindSession(peer);
  if (NET.connected) return;
  clearTimers();
  NET.connected = true;
  const r = roleOf(NET.session); if (r) NET.role = r;
  if (!NET.role) NET.role = 'guest';
  UI.myId = myIdentity();
  lobbyMsg('🤝', '<p class="moBig">' + t('connecting') + '</p>', '');
  syncStoragePeer();
  netSend({ t: 'hello', v: 1, id: UI.myId, ranking: Store.ranking() });
  maybeStart();
}
function maybeStart() {
  if (NET.role === 'host' && NET.connected && UI.oppId && (!HOST || HOST.phase === 'lobby')) hostNewMatch();
}
function onNetClose() {
  if (!NET.connected) return;
  const wasTable = UI.screen === 'table';
  NET.connected = false; clearTimers();
  if (!isOpen()) return;
  if (UI.screen === 'end' || UI.screen === 'rankFromEnd') { renderEnd(); const n = $('moEndNote'); if (n) n.textContent = t('left'); return; }
  if (UI.screen === 'table' || UI.screen === 'lobby') { lobbyMsg('📴', '<p>' + (wasTable ? t('disc') : t('left')) + '</p>', '<button class="btn2" data-mo="menu">' + t('menu') + '</button>'); UI.screen = 'disc'; }
}
function leaveToMenu() {
  clearTimers();
  if (NET.connected) netSend({ t: 'bye' });
  netClose(); resetMatchState(); NET.role = null; hide();
  try { const u = new URL(location.href); if (u.searchParams.has('room')) { u.searchParams.delete('room'); history.replaceState(null, '', u.toString()); } } catch (e) {}
}

/* ---------------- protocol ---------------- */
function onNetData(raw) {
  let m = raw;
  if (m && typeof m === 'object' && m.data !== undefined && !m.t && !(m instanceof ArrayBuffer)) m = m.data;
  if (typeof m === 'string') { try { m = JSON.parse(m); } catch (e) { return; } }
  if (m && m.data && typeof m.data === 'object' && !m.t) m = m.data;
  if (!m || typeof m !== 'object' || typeof m.t !== 'string') return;
  if (m.t === 'hello') {
    UI.oppId = cleanIdentity(m.id);
    Store.saveRanking(mergeRank(Store.ranking(), m.ranking));
    if (NET.role === 'host') { if (!UI.helloBack) { UI.helloBack = true; netSend({ t: 'hello', v: 1, id: UI.myId || (UI.myId = myIdentity()), ranking: Store.ranking() }); } maybeStart(); }
    else if (UI.view) { if (UI.screen === 'table') renderTable(); else if (UI.screen === 'end') renderEnd(); }
    return;
  }
  if (m.t === 'bye') { onNetClose(); return; }
  if (m.t === 'rank') { Store.saveRanking(mergeRank(Store.ranking(), m.ranking)); return; }
  if (NET.role === 'host') hostOnInput(m); else clientOnMsg(m);
}
function clientOnMsg(m) {
  if (m.t === 'snap') receiveSnap(m.s);
  else if (m.t === 'react') showBubble('opp', REACTS[m.i | 0] || '');
}

/* ---------------- HOST authoritative engine ---------------- */
const SHOWDOWN_MS = 4200;
function hostNewMatch() {
  const mid = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  HOST = { mid, round: 0, phase: 'lobby', wins: { host: 0, guest: 0 }, rematch: { host: false, guest: false }, seq: 0, timer: null };
  hostNextRound();
}
function hostNextRound() {
  HOST.round++;
  HOST.phase = 'choose'; HOST.pot = 1; HOST.raiser = null; HOST.result = null;
  HOST.p = {};
  ['host', 'guest'].forEach(r => { const deck = shuf(freshDeck()); HOST.p[r] = { deck: deck.slice(8), hand: deck.slice(0, 8), discards: 2, committed: null, raised: false }; });
  hostBroadcast();
}
function validIds(p, ids, max) {
  if (!Array.isArray(ids) || !ids.length || ids.length > max) return null;
  const seen = new Set(), out = [];
  for (const id of ids) { if (typeof id !== 'string' || seen.has(id)) return null; const c = p.hand.find(x => x.id === id); if (!c) return null; seen.add(id); out.push(c); }
  return out;
}
function applyAction(role, a) {
  if (!HOST || HOST.phase !== 'choose' || !a || typeof a !== 'object') return;
  const me = HOST.p[role], oppRole = role === 'host' ? 'guest' : 'host';
  if (HOST.raiser && HOST.raiser !== role) {
    if (a.type === 'call') { HOST.pot = 2; HOST.raiser = null; hostCheckShowdown(); }
    else if (a.type === 'fold') hostEndRound(oppRole, role, true);
    return;
  }
  if (HOST.raiser === role || me.committed) return;
  if (a.type === 'discard') {
    const cs = validIds(me, a.cards, 5); if (!cs || me.discards <= 0) return;
    me.discards--; me.hand = me.hand.filter(c => !cs.includes(c));
    me.hand.push(...me.deck.splice(0, cs.length));
  } else if (a.type === 'play') {
    const cs = validIds(me, a.cards, 5); if (!cs) return;
    me.committed = cs.slice(); hostCheckShowdown();
  } else if (a.type === 'raise') {
    if (HOST.pot !== 1 || me.raised) return;
    me.raised = true; HOST.raiser = role;
  }
}
function hostCheckShowdown() {
  if (HOST.raiser) return;
  if (HOST.p.host.committed && HOST.p.guest.committed) {
    const eh = evaluate(HOST.p.host.committed), eg = evaluate(HOST.p.guest.committed);
    let w = null;
    if (eh.score !== eg.score) w = eh.score > eg.score ? 'host' : 'guest';
    else if (eh.tie !== eg.tie) w = eh.tie > eg.tie ? 'host' : 'guest';
    hostEndRound(w, null, false);
  }
}
function hostEndRound(winner, folder, byFold) {
  const pts = HOST.pot;
  if (winner) HOST.wins[winner] += pts;
  HOST.result = { winner, folder: folder || null, byFold, pot: pts, round: HOST.round,
    host: { cards: HOST.p.host.committed || [], ev: HOST.p.host.committed ? evaluate(HOST.p.host.committed) : null },
    guest: { cards: HOST.p.guest.committed || [], ev: HOST.p.guest.committed ? evaluate(HOST.p.guest.committed) : null } };
  HOST.phase = 'showdown'; HOST.raiser = null;
  const over = HOST.wins.host >= 3 || HOST.wins.guest >= 3 || HOST.round >= 7;
  hostBroadcast();
  clearTimeout(HOST.timer);
  HOST.timer = setTimeout(() => { if (!HOST || HOST.phase !== 'showdown') return; if (over) hostMatchOver(); else hostNextRound(); }, SHOWDOWN_MS);
}
function hostMatchOver() {
  HOST.phase = 'matchover';
  HOST.matchWinner = HOST.wins.host === HOST.wins.guest ? null : (HOST.wins.host > HOST.wins.guest ? 'host' : 'guest');
  HOST.rematch = { host: false, guest: false };
  hostBroadcast();
}
function snapshotFor(role) {
  const opp = role === 'host' ? 'guest' : 'host';
  const me = HOST.p[role], op = HOST.p[opp];
  const reveal = HOST.phase === 'showdown' || HOST.phase === 'matchover';
  const s = {
    mid: HOST.mid, seq: ++HOST.seq, round: HOST.round, phase: HOST.phase, pot: HOST.pot, role,
    wins: { me: HOST.wins[role], opp: HOST.wins[opp] },
    raiser: HOST.raiser ? (HOST.raiser === role ? 'me' : 'opp') : null,
    me: { hand: me.hand.map(c => ({ ...c })), discards: me.discards, committed: !!me.committed, committedCards: me.committed ? me.committed.map(c => ({ ...c })) : null, raised: me.raised },
    opp: { handCount: op.hand.length, committed: !!op.committed },
    result: null, matchWinner: null, rematch: { me: HOST.rematch[role], opp: HOST.rematch[opp] },
  };
  if (HOST.result && reveal) {
    const r = HOST.result;
    s.result = { round: r.round, pot: r.pot, byFold: r.byFold, winner: r.winner ? (r.winner === role ? 'me' : 'opp') : null, folder: r.folder ? (r.folder === role ? 'me' : 'opp') : null,
      me: r[role], opp: r.byFold ? { cards: [], ev: null } : r[opp] };
  }
  if (HOST.phase === 'matchover') s.matchWinner = HOST.matchWinner ? (HOST.matchWinner === role ? 'me' : 'opp') : 'draw';
  return s;
}
function hostBroadcast() {
  if (!HOST || !HOST.p) return;
  receiveSnap(snapshotFor('host'));
  netSend({ t: 'snap', s: snapshotFor('guest') });
}
function hostOnInput(m) {
  if (m.t === 'input') { applyAction('guest', m.a || {}); if (HOST && HOST.phase === 'choose') hostBroadcast(); }
  else if (m.t === 'react') { const i = m.i | 0; if (i >= 0 && i < REACTS.length) showBubble('opp', REACTS[i]); }
  else if (m.t === 'rematch') { if (HOST && HOST.phase === 'matchover') { HOST.rematch.guest = true; checkRematch(); } }
}
function checkRematch() {
  if (HOST.rematch.host && HOST.rematch.guest) { hostNewMatch(); return; }
  hostBroadcast();
}
function localAction(a) {
  if (NET.role === 'host') { applyAction('host', a); if (HOST && HOST.phase === 'choose') hostBroadcast(); }
  else netSend({ t: 'input', a });
}

/* ---------------- receive snapshot ---------------- */
function receiveSnap(s) {
  if (!s || !s.me) return;
  const prev = UI.view;
  if (prev && prev.mid === s.mid && prev.seq > s.seq) return;
  const newMatch = !prev || prev.mid !== s.mid;
  UI.view = s;
  if (newMatch || (prev && prev.round !== s.round) || (prev && prev.phase !== s.phase)) UI.sel = [];
  UI.sel = UI.sel.filter(id => s.me.hand.some(c => c.id === id));
  handleRewards(prev, s, newMatch);
  if (s.phase === 'matchover') { if (UI.screen !== 'rankFromEnd') renderEnd(); } else renderTable();
}
function handleRewards(prev, s, newMatch) {
  if (newMatch) coinFeed = [];
  const samePrev = prev && prev.mid === s.mid;
  if (s.phase === 'showdown' && s.result && s.result.winner === 'me' && !(samePrev && prev.phase === 'showdown' && prev.round === s.round)) {
    awardCoins(s.mid + ':r' + s.round, 5, 'Rodada vencida no Malandragem Online');
  }
  if (s.phase === 'matchover' && !(samePrev && prev.phase === 'matchover')) {
    const res = s.matchWinner === 'me' ? 'win' : s.matchWinner === 'draw' ? 'draw' : 'loss';
    if (recordedMatches.has(s.mid)) return;
    recordedMatches.add(s.mid);
    if (res === 'win') awardCoins(s.mid + ':match', 25, 'Vitória no Malandragem Online');
    const opp = UI.oppId || cleanIdentity(null);
    Store.addHistory({ id: s.mid, game: GAME, opponent: opp.name, opponentSerial: opp.serial, opponentElement: opp.element, score: s.wins.me + '-' + s.wins.opp, myScore: s.wins.me, oppScore: s.wins.opp, result: res, win: res === 'win', rounds: s.round, mode: UI.kind === 'private' ? 'private' : 'quick', date: new Date().toISOString() });
    const me = UI.myId || myIdentity();
    bumpRanking(me, res, s.wins.me); // o adversário soma o próprio resultado e envia via 'rank' (evita contagem dupla)
    netSend({ t: 'rank', ranking: Store.ranking() });
    try { const RS = window.RoketStorage; const me2 = UI.myId || myIdentity(); if (RS && typeof RS.saveScore === 'function') RS.saveScore(GAME + '-online', Store.ranking().filter(x => x.id === pid(me2)).reduce((a, x) => a + x.wins, 0), { name: me2.name, serial: me2.serial, element: me2.element, tier: me2.tier }); } catch (e) {}
    syncStoragePeer();
  }
}

/* ---------------- rendering ---------------- */
const SUITCH = { s: 'su-s', h: 'su-h', c: 'su-c', d: 'su-d' };
const SUITCOL = { s: '#1b2440', h: '#d4182f', c: '#14552c', d: '#e0561b' };
function cardHTML(c, small, sel) {
  if (!c) return '<div class="moCard back ' + (small ? 'sm' : '') + '"></div>';
  const rl = RL[c.rank] || c.rank;
  return '<div class="moCard ' + (small ? 'sm' : '') + (sel && UI.sel.includes(c.id) ? ' sel' : '') + '" ' + (sel ? 'data-cid="' + c.id + '"' : '') + ' style="--sc:' + SUITCOL[c.suit] + '"><div class="rk">' + rl + '</div><svg class="st"><use href="#' + SUITCH[c.suit] + '"/></svg><svg class="bigst"><use href="#' + SUITCH[c.suit] + '"/></svg></div>';
}
function playerBox(idn, side, wins) {
  idn = idn || cleanIdentity(null);
  const [c1] = ELEM[idn.element] || ELEM.eter;
  return '<div class="moPlayer ' + side + '" style="--ec:' + c1 + '"><div class="moAv">' + avatarSVG(idn, 64) + '<div class="moBubble hidden" data-bub="' + side + '"></div></div>' +
    '<div class="moPInfo"><div class="moName">' + esc(idn.name) + ' <small>' + esc(idn.serial) + '</small></div><div class="moRank">' + esc(rankName(idn.rankKey)) + ' · ' + esc((ELEM[idn.element] || ELEM.eter)[2]) + '</div><div class="moBadges">' + badgesHTML(idn) + '</div></div>' +
    '<div class="moWins">' + wins + '</div></div>';
}
function evHTML(ev) { return ev ? '<div class="moEv">' + t('handNames')[ev.type] + ' · <b>' + ev.score + '</b> <small>(' + ev.chips + '×' + ev.mult + ')</small></div>' : ''; }
function renderTable() {
  const s = UI.view; if (!s) return;
  show(); UI.screen = 'table';
  const me = UI.myId || (UI.myId = myIdentity()), opp = UI.oppId;
  const res = s.phase === 'showdown' ? s.result : null;
  let status = '';
  if (res) {
    const w = res.winner === 'me' ? t('roundWin') : res.winner === 'opp' ? t('roundLose') : t('roundTie');
    status = '<b>' + t('showdown') + '</b> ' + (res.byFold ? (res.folder === 'me' ? t('foldedYou') : t('foldedOpp')) + ' ' : '') + w + (res.pot > 1 ? ' (×' + res.pot + ')' : '');
  } else if (s.raiser === 'opp') status = '<b>' + esc((opp && opp.name) || '?') + '</b> ' + t('raiseAsk');
  else if (s.raiser === 'me') status = t('youRaised');
  else if (s.me.committed) status = t('committed');
  else status = t('selectHint') + ' · ' + t('winsTo');

  let oppCards = '';
  if (res && !res.byFold) oppCards = res.opp.cards.map(c => cardHTML(c, true)).join('');
  else if (s.opp.committed) oppCards = '<div class="moCard sm back committed"></div>'.repeat(5);
  else oppCards = '<div class="moCard sm back"></div>'.repeat(Math.min(8, s.opp.handCount));
  const oppEv = res ? evHTML(res.opp.ev) : (s.opp.committed ? '<div class="moEv moOk">✔ ' + t('play') + '</div>' : '');

  let myCards = '';
  const selectable = s.phase === 'choose' && !s.me.committed;
  if (res) myCards = (res.me.cards.length ? res.me.cards : s.me.hand).map(c => cardHTML(c, false)).join('');
  else if (s.me.committed && s.me.committedCards) myCards = s.me.committedCards.map(c => cardHTML(c, false)).join('');
  else myCards = s.me.hand.map(c => cardHTML(c, false, selectable)).join('');
  const myEv = res ? evHTML(res.me.ev) : '';

  const canAct = s.phase === 'choose' && !s.me.committed && s.raiser !== 'me';
  const respond = s.phase === 'choose' && s.raiser === 'opp';
  let actions = '';
  if (respond) actions = '<button class="moBtn call" data-mo="call">' + t('call') + '</button><button class="moBtn fold" data-mo="fold">' + t('fold') + '</button>';
  else if (canAct) actions = '<button class="moBtn play" data-mo="play" ' + (UI.sel.length ? '' : 'disabled') + '>' + t('play') + '</button>' +
      '<button class="moBtn disc" data-mo="discard" ' + (UI.sel.length && s.me.discards > 0 ? '' : 'disabled') + '>' + t('discard') + ' (' + s.me.discards + ')</button>' +
      '<button class="moBtn raise" data-mo="raise" ' + (s.pot === 1 && !s.me.raised ? '' : 'disabled') + '>' + t('raise') + '</button>';
  else actions = '<div class="moWait moPulse">' + (s.phase === 'showdown' ? '' : t('waitOpp')) + '</div>';

  root.innerHTML = '<div class="moTable">' +
    '<div class="moTop">' + playerBox(opp, 'opp', s.wins.opp) +
      '<div class="moMid"><div class="moRound">' + t('round') + ' ' + s.round + '</div><div class="moPot">' + t('pot') + ' ×' + s.pot + '</div><div class="moScore">' + s.wins.me + ' × ' + s.wins.opp + '</div></div>' +
      '<button class="moExit" data-mo="quit" aria-label="' + t('menu') + '">✕</button></div>' +
    '<div class="moOppCards">' + oppCards + '</div>' + oppEv +
    '<div class="moStatus">' + status + '</div>' +
    '<div id="moCoins" class="moCoins">' + (coinFeed.length ? '🪙 ' + esc(coinFeed[coinFeed.length - 1]) : '') + '</div>' +
    myEv + '<div class="moMyCards ' + (selectable ? '' : 'locked') + '">' + myCards + '</div>' +
    '<div class="moActions">' + actions + '</div>' +
    '<div class="moBottom">' + playerBox(me, 'me', s.wins.me) + '<div class="moReacts">' + REACTS.map((r, i) => '<button class="moReact" data-react="' + i + '">' + r + '</button>').join('') + '</div></div>' +
  '</div>';
  restoreBubbles();
}
function showBubble(side, txt) {
  if (!txt) return;
  UI.bubble[side] = { txt, until: Date.now() + 2600 };
  paintBubble(side);
  setTimeout(() => { if (UI.bubble[side] && Date.now() >= UI.bubble[side].until - 10) { UI.bubble[side] = null; paintBubble(side); } }, 2700);
}
function paintBubble(side) {
  const el = root.querySelector('[data-bub="' + side + '"]'); if (!el) return;
  const b = UI.bubble[side];
  if (b) { el.textContent = b.txt; el.classList.remove('hidden'); el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; } else el.classList.add('hidden');
}
function restoreBubbles() { ['me', 'opp'].forEach(sd => { if (UI.bubble[sd] && Date.now() < UI.bubble[sd].until) paintBubble(sd); }); }
function sendReact(i) { if (i < 0 || i >= REACTS.length) return; showBubble('me', REACTS[i]); netSend({ t: 'react', i }); }

function histRows(list) {
  return list.length ? list.map(h => '<div class="moHRow"><span>' + esc(t('vs')) + ' ' + esc(h.opponent) + '</span><span>' + esc(h.score) + '</span><span class="r-' + esc(h.result) + '">' + esc(t(h.result === 'win' ? 'win' : h.result === 'draw' ? 'draw' : 'loss')) + '</span></div>').join('') : '<div class="moSmall">' + t('noHist') + '</div>';
}
function renderEnd() {
  const s = UI.view; if (!s) return;
  show(); UI.screen = 'end';
  const me = UI.myId || myIdentity(), opp = UI.oppId || cleanIdentity(null);
  const title = s.matchWinner === 'me' ? t('matchWin') : s.matchWinner === 'draw' ? t('matchDraw') : t('matchLose');
  let rb = '';
  if (!NET.connected) rb = '<span id="moEndNote" class="moWarn">' + t('left') + '</span>';
  else if (s.rematch.me) rb = '<span class="moPulse">' + t('rematchWait') + '</span>';
  else rb = '<button class="big moSmallBig" data-mo="rematch">' + t('rematch') + '</button>' + (s.rematch.opp ? '<span class="moWarn moPulse">' + esc(opp.name) + ' ' + t('rematchAsk') + '</span>' : '');
  root.innerHTML = '<div class="moPanel end">' +
    '<h2 class="' + (s.matchWinner === 'me' ? 'moGold' : '') + '">' + title + '</h2>' +
    '<div class="moEndVs">' + playerBox(me, 'me', s.wins.me) + '<div class="moVS">×</div>' + playerBox(opp, 'opp', s.wins.opp) + '</div>' +
    '<div id="moEndCoins" class="moCoins big">' + (coinFeed.length ? '🪙 ' + coinFeed.map(esc).join(' · ') : '') + '</div>' +
    '<div class="moBtns moRematchRow">' + rb + '</div>' +
    '<div class="moHist"><div class="moLbl">' + t('histT') + '</div>' + histRows(Store.history().slice(0, 4)) + '</div>' +
    '<div class="moBtns"><button class="btn2" data-mo="ranking">🏆 PVP</button><button class="btn2" data-mo="menu">' + t('menu') + '</button></div>' +
  '</div>';
}
function requestRematch() {
  const s = UI.view; if (!s || s.phase !== 'matchover' || !NET.connected) return;
  if (NET.role === 'host') { if (HOST) { HOST.rematch.host = true; checkRematch(); } }
  else { netSend({ t: 'rematch' }); s.rematch = { me: true, opp: s.rematch.opp }; renderEnd(); }
}
function openRanking() {
  const rk = Store.ranking(), hist = Store.history().slice(0, 8);
  const fromEnd = UI.screen === 'end';
  panel('<h2>' + t('rankingT') + '</h2>' +
    '<div class="moRankList">' + (rk.length ? rk.slice(0, 10).map((e, i) => '<div class="moHRow"><span>' + (i + 1) + '. ' + esc(e.name) + '</span><span>🏆 ' + e.wins + '</span><span>' + e.losses + ' ✖ · ' + e.draws + ' =</span></div>').join('') : '<div class="moSmall">' + t('noHist') + '</div>') + '</div>' +
    '<div class="moHist"><div class="moLbl">' + t('histT') + '</div>' + histRows(hist) + '</div>' +
    '<div class="moBtns"><button class="btn2" data-mo="' + (fromEnd ? 'backend' : 'menu') + '">' + t('back') + '</button></div>', fromEnd ? 'rankFromEnd' : 'ranking');
}

/* ---------------- events ---------------- */
root.addEventListener('pointerdown', e => {
  const card = e.target.closest('.moCard[data-cid]');
  if (card && UI.view && UI.screen === 'table') {
    e.preventDefault();
    const id = card.dataset.cid; const i = UI.sel.indexOf(id);
    if (i >= 0) UI.sel.splice(i, 1); else if (UI.sel.length < 5) UI.sel.push(id);
    renderTable();
  }
});
root.addEventListener('click', e => {
  const rb = e.target.closest('[data-react]'); if (rb) { sendReact(+rb.dataset.react); return; }
  const b = e.target.closest('[data-mo]'); if (!b) return;
  const a = b.dataset.mo;
  if (a === 'menu' || a === 'cancel' || a === 'quit') leaveToMenu();
  else if (a === 'goprivate') { netClose(); openPrivate(); }
  else if (a === 'create') createRoom();
  else if (a === 'join') joinRoom(($('moCodeIn') || {}).value);
  else if (a === 'copycode') copyText(UI.roomCode);
  else if (a === 'copylink') copyText(roomLink(UI.roomCode));
  else if (a === 'play') { if (UI.sel.length) { const c = UI.sel.slice(); UI.sel = []; localAction({ type: 'play', cards: c }); } }
  else if (a === 'discard') { if (UI.sel.length) { const c = UI.sel.slice(); UI.sel = []; localAction({ type: 'discard', cards: c }); } }
  else if (a === 'raise') localAction({ type: 'raise' });
  else if (a === 'call') localAction({ type: 'call' });
  else if (a === 'fold') localAction({ type: 'fold' });
  else if (a === 'rematch') requestRematch();
  else if (a === 'ranking') openRanking();
  else if (a === 'backend') renderEnd();
});
// keep solo keyboard shortcuts from firing while online overlay is open
addEventListener('keydown', e => {
  if (!isOpen()) return;
  if (e.target && e.target.id === 'moCodeIn' && e.key === 'Enter') joinRoom(e.target.value);
  e.stopImmediatePropagation();
}, true);

/* ---------------- boot ---------------- */
function boot() {
  setupTitle();
  const lb = $('btnLang'); if (lb) lb.addEventListener('click', () => setTimeout(relabel, 0));
  let room = null; try { room = new URLSearchParams(location.search).get('room'); } catch (e) {}
  if (room && /^[A-Za-z0-9]{5}$/.test(room)) setTimeout(() => { openPrivate(room.toUpperCase()); if (NET.available() && navigator.onLine !== false) joinRoom(room); }, 60);
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();

/* testing hook */
window.__malOnline = {
  get view() { return UI.view; }, get host() { return HOST; }, get role() { return NET.role; }, get screen() { return UI.screen; }, get connected() { return NET.connected; },
  get sel() { return UI.sel; }, get opp() { return UI.oppId; }, get me() { return UI.myId; }, get roomCode() { return UI.roomCode; },
  history: () => Store.history(), ranking: () => Store.ranking(), credited: () => [...credited], evaluate, snapshotFor: r => (HOST && HOST.p) ? snapshotFor(r) : null,
};
})();
