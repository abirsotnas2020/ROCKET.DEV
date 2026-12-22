'use strict';
/* MALANDRAGEM — procedural art (all drawn in code, no external assets) */
const ART = (() => {
  const cache = {};
  function mk(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; }
  function shade(hex, f) { const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    if (f < 0) { r *= 1 + f; g *= 1 + f; b *= 1 + f; } else { r += (255 - r) * f; g += (255 - g) * f; b += (255 - b) * f; }
    return `rgb(${r | 0},${g | 0},${b | 0})`; }
  function circ(x, cx, cy, r, f) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fillStyle = f; x.fill(); }
  function ell(x, cx, cy, rx, ry, f, rot) { x.beginPath(); x.ellipse(cx, cy, rx, ry, rot || 0, 0, 7); x.fillStyle = f; x.fill(); }
  function rr(x, X, Y, W, H, R, f) { x.beginPath(); x.roundRect(X, Y, W, H, R); x.fillStyle = f; x.fill(); }
  function bgFill(x, S, col) {
    const g = x.createRadialGradient(S / 2, S * 0.4, S * 0.1, S / 2, S / 2, S * 0.75); g.addColorStop(0, shade(col, 0.25)); g.addColorStop(1, shade(col, -0.35));
    x.fillStyle = g; x.fillRect(0, 0, S, S);
    // sunburst
    x.save(); x.globalAlpha = 0.12; x.translate(S / 2, S * 0.45); for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(0, 0); x.lineTo(S, -S * 0.12); x.lineTo(S, S * 0.12); x.fillStyle = '#fff'; x.fill(); } x.restore();
  }
  /* ---------- people ---------- */
  function person(x, S, a) {
    const cx = S / 2, hy = S * 0.42, hr = S * (a.chubby ? 0.2 : 0.18);
    const skin = a.skin || '#d79c74', skD = shade(skin, -0.2);
    // shoulders / shirt
    x.beginPath(); x.moveTo(cx - S * 0.36, S); x.quadraticCurveTo(cx - S * 0.34, S * 0.68, cx, S * 0.66); x.quadraticCurveTo(cx + S * 0.34, S * 0.68, cx + S * 0.36, S); x.closePath();
    x.fillStyle = a.shirt || '#eee'; x.fill();
    if (a.stripes) { x.save(); x.clip(); x.fillStyle = 'rgba(0,0,0,.75)'; for (let i = -6; i < 8; i++) x.fillRect(cx - S * 0.4, S * 0.66 + i * S * 0.045, S * 0.8, S * 0.018); x.restore();
      // white jacket lapels
      x.beginPath(); x.moveTo(cx - S * 0.36, S); x.lineTo(cx - S * 0.3, S * 0.7); x.lineTo(cx - S * 0.06, S * 0.84); x.lineTo(cx - S * 0.12, S); x.fillStyle = '#f7f3e8'; x.fill();
      x.beginPath(); x.moveTo(cx + S * 0.36, S); x.lineTo(cx + S * 0.3, S * 0.7); x.lineTo(cx + S * 0.06, S * 0.84); x.lineTo(cx + S * 0.12, S); x.fill(); }
    // neck
    rr(x, cx - S * 0.06, hy + hr * 0.6, S * 0.12, S * 0.12, 4, skD);
    if (a.bow) { x.fillStyle = '#111'; x.beginPath(); x.moveTo(cx, S * 0.71); x.lineTo(cx - S * 0.08, S * 0.67); x.lineTo(cx - S * 0.08, S * 0.75); x.closePath(); x.fill(); x.beginPath(); x.moveTo(cx, S * 0.71); x.lineTo(cx + S * 0.08, S * 0.67); x.lineTo(cx + S * 0.08, S * 0.75); x.closePath(); x.fill(); circ(x, cx, S * 0.71, S * 0.02, '#111'); }
    if (a.chain) { x.strokeStyle = '#ffd23a'; x.lineWidth = S * 0.025; x.beginPath(); x.arc(cx, S * 0.66, S * 0.12, 0.35, Math.PI - 0.35); x.stroke(); }
    // hair back
    const hc = a.hairC || '#222';
    if (a.hair === 'long') { rr(x, cx - hr * 1.15, hy - hr * 0.6, hr * 2.3, hr * 2.4, hr * 0.8, hc); }
    if (a.hair === 'braids') { rr(x, cx - hr * 1.3, hy, hr * 0.4, hr * 1.9, 6, hc); rr(x, cx + hr * 0.9, hy, hr * 0.4, hr * 1.9, 6, hc); }
    if (a.hair === 'afro') circ(x, cx, hy - hr * 0.25, hr * 1.4, hc);
    if (a.hair === 'bun') circ(x, cx, hy - hr * 1.15, hr * 0.5, hc);
    // ears
    circ(x, cx - hr * 0.98, hy + hr * 0.1, hr * 0.22, skD); circ(x, cx + hr * 0.98, hy + hr * 0.1, hr * 0.22, skD);
    if (a.earrings) { circ(x, cx - hr * 1.02, hy + hr * 0.42, hr * 0.13, '#ffd23a'); circ(x, cx + hr * 1.02, hy + hr * 0.42, hr * 0.13, '#ffd23a'); }
    // head
    ell(x, cx, hy, hr, hr * 1.08, skin);
    ell(x, cx + hr * 0.2, hy + hr * 0.3, hr * 0.7, hr * 0.6, 'rgba(0,0,0,0.06)');
    // hair front
    x.fillStyle = hc;
    if (['short', 'long', 'curly', 'bun', 'braids', 'slick'].includes(a.hair)) { x.beginPath(); x.ellipse(cx, hy - hr * 0.35, hr * 1.02, hr * 0.78, 0, Math.PI, 0); x.fill();
      if (a.hair === 'slick') { x.strokeStyle = shade(hc, 0.3); x.lineWidth = 1.5; x.beginPath(); x.arc(cx - hr * 0.2, hy - hr * 0.2, hr * 0.7, -2.6, -1.2); x.stroke(); } }
    if (a.hair === 'curly') for (let i = 0; i < 7; i++) circ(x, cx - hr * 0.9 + i * hr * 0.3, hy - hr * 0.8 + Math.sin(i) * 3, hr * 0.28, hc);
    if (a.hair === 'bald') { x.fillStyle = hc; ell(x, cx - hr * 0.95, hy - hr * 0.1, hr * 0.15, hr * 0.35, hc); ell(x, cx + hr * 0.95, hy - hr * 0.1, hr * 0.15, hr * 0.35, hc); }
    // face
    const ey = hy + hr * 0.05, ex = hr * 0.38;
    if (a.mask) { x.fillStyle = '#111'; x.beginPath(); x.ellipse(cx - ex, ey, hr * 0.32, hr * 0.22, 0.2, 0, 7); x.ellipse(cx + ex, ey, hr * 0.32, hr * 0.22, -0.2, 0, 7); x.fill(); x.fillRect(cx - ex, ey - 3, ex * 2, 5); }
    circ(x, cx - ex, ey, hr * 0.12, '#fff'); circ(x, cx + ex, ey, hr * 0.12, '#fff');
    circ(x, cx - ex + 1, ey + 1, hr * 0.07, '#1a1010');
    if (a.wink) { x.strokeStyle = '#1a1010'; x.lineWidth = 2.2; x.beginPath(); x.arc(cx + ex, ey + 2, hr * 0.12, Math.PI + 0.3, -0.3); x.stroke(); ell(x, cx + ex, ey, hr * 0.16, hr * 0.14, skin); x.beginPath(); x.arc(cx + ex, ey + 3, hr * 0.12, Math.PI + 0.2, -0.2); x.stroke(); }
    else circ(x, cx + ex + 1, ey + 1, hr * 0.07, '#1a1010');
    // brows
    x.strokeStyle = shade(hc === '#c9c9c9' ? '#777777' : hc, 0); x.lineWidth = 2; x.beginPath(); x.moveTo(cx - ex - 5, ey - hr * 0.25); x.lineTo(cx - ex + 5, ey - hr * 0.3); x.moveTo(cx + ex - 5, ey - hr * 0.3); x.lineTo(cx + ex + 5, ey - hr * 0.25); x.stroke();
    if (a.tear) { x.fillStyle = '#3a6ab0'; x.beginPath(); x.ellipse(cx + ex, ey + hr * 0.35, 2.5, 4, 0, 0, 7); x.fill(); }
    if (a.freckles) for (let i = 0; i < 6; i++) circ(x, cx + (i % 3 - 1) * 4 + (i < 3 ? -ex : ex), ey + hr * 0.3 + (i % 2) * 3, 1.1, '#a0582c');
    // cheeks
    circ(x, cx - hr * 0.55, hy + hr * 0.35, hr * 0.13, 'rgba(255,90,90,0.25)'); circ(x, cx + hr * 0.55, hy + hr * 0.35, hr * 0.13, 'rgba(255,90,90,0.25)');
    // nose
    x.strokeStyle = skD; x.lineWidth = 2; x.beginPath(); x.moveTo(cx, ey + hr * 0.1); x.quadraticCurveTo(cx + hr * 0.12, ey + hr * 0.3, cx - 1, ey + hr * 0.33); x.stroke();
    // smile
    x.strokeStyle = '#5a1a1a'; x.lineWidth = 2.4; x.beginPath(); x.arc(cx, ey + hr * 0.35, hr * 0.3, 0.35, Math.PI - 0.35); x.stroke();
    if (a.mus) { x.fillStyle = a.hairC === '#c9c9c9' ? '#999' : (a.hairC || '#222'); x.beginPath(); x.ellipse(cx - hr * 0.2, ey + hr * 0.43, hr * 0.22, hr * 0.08, 0.2, 0, 7); x.ellipse(cx + hr * 0.2, ey + hr * 0.43, hr * 0.22, hr * 0.08, -0.2, 0, 7); x.fill(); }
    if (a.glasses) { x.strokeStyle = '#111'; x.lineWidth = 2.2; x.beginPath(); x.arc(cx - ex, ey, hr * 0.22, 0, 7); x.moveTo(cx + ex + hr * 0.22, ey); x.arc(cx + ex, ey, hr * 0.22, 0, 7); x.moveTo(cx - ex + hr * 0.22, ey); x.lineTo(cx + ex - hr * 0.22, ey); x.stroke(); }
    if (a.monocle) { x.strokeStyle = '#ffd23a'; x.lineWidth = 2; x.beginPath(); x.arc(cx + ex, ey, hr * 0.22, 0, 7); x.stroke(); }
    // hats
    const hcC = a.hatC || '#333';
    switch (a.hat) {
      case 'panama': ell(x, cx, hy - hr * 0.62, hr * 1.55, hr * 0.28, hcC); rr(x, cx - hr * 0.85, hy - hr * 1.35, hr * 1.7, hr * 0.8, hr * 0.35, hcC); x.fillStyle = a.band || '#222'; x.fillRect(cx - hr * 0.85, hy - hr * 0.85, hr * 1.7, hr * 0.2); break;
      case 'cowboy': ell(x, cx, hy - hr * 0.6, hr * 1.7, hr * 0.32, hcC); rr(x, cx - hr * 0.8, hy - hr * 1.4, hr * 1.6, hr * 0.85, hr * 0.4, hcC); break;
      case 'cap': x.fillStyle = hcC; x.beginPath(); x.ellipse(cx, hy - hr * 0.45, hr * 1.02, hr * 0.85, 0, Math.PI, 0); x.fill(); ell(x, cx + hr * 0.6, hy - hr * 0.45, hr * 0.8, hr * 0.18, shade(hcC, -0.25)); break;
      case 'crown': x.fillStyle = hcC; x.beginPath(); x.moveTo(cx - hr * 0.9, hy - hr * 0.6); for (let i = 0; i <= 4; i++) { x.lineTo(cx - hr * 0.9 + i * hr * 0.45, hy - hr * (i % 2 ? 1.1 : 1.55)); } x.lineTo(cx + hr * 0.9, hy - hr * 0.6); x.closePath(); x.fill(); circ(x, cx, hy - hr * 0.85, hr * 0.12, '#d22'); break;
      case 'turban': ell(x, cx, hy - hr * 0.75, hr * 1.15, hr * 0.75, hcC); x.strokeStyle = '#ddd'; x.lineWidth = 2; for (let i = 0; i < 3; i++) { x.beginPath(); x.ellipse(cx, hy - hr * 0.75, hr * (1.1 - i * 0.3), hr * (0.7 - i * 0.2), 0, Math.PI * 1.1, Math.PI * 1.9); x.stroke(); } circ(x, cx, hy - hr * 0.6, hr * 0.12, '#e2574c'); break;
      case 'feathers': for (let i = -3; i <= 3; i++) { x.save(); x.translate(cx, hy - hr * 0.7); x.rotate(i * 0.32); ell(x, 0, -hr * 0.9, hr * 0.18, hr * 0.8, i % 2 ? hcC : '#ff3a7a'); x.restore(); } rr(x, cx - hr * 0.9, hy - hr * 0.85, hr * 1.8, hr * 0.28, 4, '#ffd23a'); break;
      case 'tiara': rr(x, cx - hr * 0.8, hy - hr * 0.9, hr * 1.6, hr * 0.18, 4, hcC); for (let i = -2; i <= 2; i++) circ(x, cx + i * hr * 0.35, hy - hr * 1.0, hr * 0.1, i ? '#fff' : '#e2574c'); break;
      case 'straw': ell(x, cx, hy - hr * 0.6, hr * 1.6, hr * 0.3, hcC); x.fillStyle = hcC; x.beginPath(); x.moveTo(cx - hr * 0.8, hy - hr * 0.6); x.lineTo(cx, hy - hr * 1.5); x.lineTo(cx + hr * 0.8, hy - hr * 0.6); x.fill(); x.strokeStyle = shade(hcC, -0.3); x.lineWidth = 1; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(cx - hr * 0.6 + i * hr * 0.4, hy - hr * 0.62); x.lineTo(cx, hy - hr * 1.45); x.stroke(); } break;
      case 'tophat': ell(x, cx, hy - hr * 0.65, hr * 1.3, hr * 0.22, hcC); rr(x, cx - hr * 0.75, hy - hr * 1.8, hr * 1.5, hr * 1.2, 4, hcC); x.fillStyle = '#7a1a1a'; x.fillRect(cx - hr * 0.75, hy - hr * 0.9, hr * 1.5, hr * 0.18); break;
      case 'tricorn': x.fillStyle = hcC; x.beginPath(); x.moveTo(cx - hr * 1.4, hy - hr * 0.6); x.quadraticCurveTo(cx, hy - hr * 2, cx + hr * 1.4, hy - hr * 0.6); x.quadraticCurveTo(cx, hy - hr * 0.9, cx - hr * 1.4, hy - hr * 0.6); x.fill(); circ(x, cx, hy - hr * 1.1, hr * 0.15, '#ffd23a'); break;
      case 'pierrot': x.fillStyle = hcC; x.beginPath(); x.ellipse(cx, hy - hr * 0.5, hr * 1.02, hr * 0.7, 0, Math.PI, 0); x.fill(); circ(x, cx, hy - hr * 1.2, hr * 0.15, '#111'); break;
    }
    if (a.hat === 'pierrot') { x.fillStyle = '#fff'; x.beginPath(); for (let i = 0; i < 8; i++) { const ang = i / 8 * Math.PI * 2; x.lineTo(cx + Math.cos(ang) * S * 0.2, S * 0.72 + Math.sin(ang) * S * 0.05); x.lineTo(cx + Math.cos(ang + 0.4) * S * 0.12, S * 0.72 + Math.sin(ang + 0.4) * S * 0.03); } x.fill(); }
    prop(x, S, a.prop);
  }
  function suitPath(x, s, cx, cy, sz, col) {
    x.save(); x.translate(cx - sz / 2, cy - sz / 2); x.scale(sz / 100, sz / 100); x.fillStyle = col;
    const p = new Path2D(SUIT_D[s]); x.fill(p); if (s === 'c') { x.beginPath(); x.arc(50, 27, 23, 0, 7); x.arc(25, 58, 23, 0, 7); x.moveTo(98, 58); x.arc(75, 58, 23, 0, 7); x.fill(); }
    x.restore();
  }
  function prop(x, S, p) {
    const px = S * 0.78, py = S * 0.8;
    switch (p) {
      case 'tray': ell(x, px, py, S * 0.17, S * 0.05, '#c0c0c0'); rr(x, px - 8, py - 22, 7, 20, 2, '#e8c070'); rr(x, px + 3, py - 18, 7, 16, 2, '#e8c070'); circ(x, px - 4, py - 23, 4, '#fff'); circ(x, px + 7, py - 19, 4, '#fff'); break;
      case 'diamond': suitPath(x, 'd', px, py - 4, S * 0.24, '#e2574c'); break;
      case 'heart': suitPath(x, 'h', px, py - 4, S * 0.24, '#e2142f'); break;
      case 'spade': suitPath(x, 's', px, py - 4, S * 0.24, '#141a2a'); break;
      case 'club': suitPath(x, 'c', px, py - 4, S * 0.24, '#0f3a1f'); break;
      case 'guitar': x.save(); x.translate(px, py - 4); x.rotate(-0.6); ell(x, 0, 8, 12, 14, '#c0703a'); ell(x, 0, -6, 9, 10, '#c0703a'); circ(x, 0, 4, 4, '#3a1a0a'); x.fillStyle = '#5a3a1a'; x.fillRect(-2, -34, 4, 26); x.restore(); break;
      case 'flag': x.fillStyle = '#5a3a1a'; x.fillRect(px - 2, py - 40, 3, 50); x.fillStyle = '#2a9a4a'; x.fillRect(px + 1, py - 40, 26, 18); x.fillStyle = '#ffd23a'; x.beginPath(); x.moveTo(px + 14, py - 38); x.lineTo(px + 25, py - 31); x.lineTo(px + 14, py - 24); x.lineTo(px + 3, py - 31); x.fill(); circ(x, px + 14, py - 31, 4, '#2a4ab0'); break;
      case 'fish': x.save(); x.translate(px, py - 6); x.rotate(-0.4); ell(x, 0, 0, 16, 7, '#7ab0c8'); x.beginPath(); x.moveTo(13, 0); x.lineTo(24, -8); x.lineTo(24, 8); x.fillStyle = '#7ab0c8'; x.fill(); circ(x, -9, -2, 1.8, '#111'); x.restore(); break;
      case 'fruit': circ(x, px - 6, py - 4, 9, '#ff8a3a'); circ(x, px + 7, py - 2, 8, '#8bc34a'); circ(x, px, py - 13, 7, '#e2142f'); break;
      case 'fan': x.save(); x.translate(px, py); for (let i = -3; i <= 3; i++) { x.save(); x.rotate(i * 0.25 - 0.3); x.fillStyle = i % 2 ? '#fff' : '#ff3a7a'; x.fillRect(-3, -30, 6, 30); x.restore(); } x.restore(); break;
      case 'coin': circ(x, px, py - 6, 12, '#ffd23a'); circ(x, px, py - 6, 9, '#e8b020'); x.fillStyle = '#7a5a10'; x.font = `bold ${S * 0.13}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', px, py - 5); break;
      case 'clip': rr(x, px - 12, py - 22, 24, 30, 3, '#c0903a'); rr(x, px - 9, py - 18, 18, 24, 2, '#fff'); x.fillStyle = '#999'; for (let i = 0; i < 4; i++) x.fillRect(px - 6, py - 14 + i * 5, 12, 1.5); break;
      case 'umbrella': x.fillStyle = '#e2574c'; x.beginPath(); x.arc(px, py - 10, 18, Math.PI, 0); x.fill(); x.fillStyle = '#ffd23a'; x.beginPath(); x.arc(px, py - 10, 18, Math.PI * 1.33, Math.PI * 1.66); x.lineTo(px, py - 10); x.fill(); x.fillStyle = '#333'; x.fillRect(px - 1, py - 10, 2, 22); break;
      case 'slipper': x.save(); x.translate(px, py - 6); x.rotate(-0.5); ell(x, 0, 0, 9, 18, '#3a8ae0'); ell(x, 0, -4, 7, 4, '#ffd23a'); x.restore(); break;
      case 'ticket': x.save(); x.translate(px, py - 6); x.rotate(-0.2); rr(x, -16, -10, 32, 20, 3, '#f2d14b'); x.fillStyle = '#7a1a1a'; x.font = 'bold 9px sans-serif'; x.textAlign = 'center'; x.fillText('VIP', 0, 3); x.restore(); break;
      case 'coffee': rr(x, px - 10, py - 18, 20, 18, 4, '#fff'); x.fillStyle = '#5a2a10'; x.fillRect(px - 8, py - 16, 16, 4); x.strokeStyle = '#fff'; x.lineWidth = 3; x.beginPath(); x.arc(px + 11, py - 10, 5, -1.5, 1.5); x.stroke(); break;
      case 'scepter': x.fillStyle = '#ffd23a'; x.fillRect(px - 2, py - 30, 4, 40); circ(x, px, py - 32, 7, '#ffd23a'); circ(x, px, py - 32, 3.5, '#d22'); break;
      case 'flagsjun': x.strokeStyle = '#fff'; x.lineWidth = 1; x.beginPath(); x.moveTo(0, S * 0.12); x.quadraticCurveTo(S / 2, S * 0.24, S, S * 0.12); x.stroke(); ['#e2574c', '#ffd23a', '#3a8ae0', '#8bc34a', '#ff7aa8', '#fff', '#e8a33a'].forEach((c, i) => { const t = (i + 0.5) / 7, X = S * t, Y = S * 0.12 + Math.sin(t * Math.PI) * S * 0.06; x.fillStyle = c; x.beginPath(); x.moveTo(X - 5, Y); x.lineTo(X + 5, Y); x.lineTo(X, Y + 10); x.fill(); }); break;
      case 'goldcards': x.save(); x.translate(px, py - 6); for (let i = -1; i <= 1; i++) { x.save(); x.rotate(i * 0.3); rr(x, -9, -14, 18, 26, 3, '#ffd23a'); x.strokeStyle = '#a07a10'; x.lineWidth = 1.5; x.strokeRect(-6, -11, 12, 20); x.restore(); } x.restore(); break;
    }
  }
  /* ---------- objects ---------- */
  function obj(x, S, k) {
    const c = S / 2;
    switch (k) {
      case 'drum': ell(x, c, S * 0.72, S * 0.3, S * 0.1, '#7a1a1a'); x.fillStyle = '#e2142f'; x.fillRect(c - S * 0.3, S * 0.4, S * 0.6, S * 0.32); x.strokeStyle = '#ffd23a'; x.lineWidth = 3; x.beginPath(); for (let i = 0; i < 6; i++) { x.moveTo(c - S * 0.3 + i * S * 0.12, S * 0.42); x.lineTo(c - S * 0.24 + i * S * 0.12, S * 0.7); } x.stroke(); ell(x, c, S * 0.4, S * 0.3, S * 0.1, '#f5f0e0'); x.strokeStyle = '#5a3a1a'; x.lineWidth = 5; x.beginPath(); x.moveTo(c - S * 0.35, S * 0.12); x.lineTo(c - S * 0.05, S * 0.36); x.moveTo(c + S * 0.35, S * 0.14); x.lineTo(c + S * 0.08, S * 0.36); x.stroke(); break;
      case 'pig': ell(x, c, S * 0.58, S * 0.3, S * 0.22, '#ff8ab0'); circ(x, c + S * 0.24, S * 0.5, S * 0.14, '#ff8ab0'); ell(x, c + S * 0.34, S * 0.52, S * 0.06, S * 0.05, '#e86a90'); circ(x, c + S * 0.32, S * 0.51, 1.5, '#7a2a40'); circ(x, c + S * 0.36, S * 0.53, 1.5, '#7a2a40'); circ(x, c + S * 0.24, S * 0.44, 2.5, '#111'); x.fillStyle = '#e86a90'; x.beginPath(); x.moveTo(c + S * 0.16, S * 0.38); x.lineTo(c + S * 0.22, S * 0.28); x.lineTo(c + S * 0.26, S * 0.39); x.fill(); [-0.2, -0.05, 0.08, 0.2].forEach(o => rr(x, c + o * S - 4, S * 0.74, 8, S * 0.1, 2, '#e86a90')); rr(x, c - S * 0.08, S * 0.37, S * 0.14, 4, 2, '#7a2a40'); circ(x, c - S * 0.02, S * 0.27, S * 0.08, '#ffd23a'); x.fillStyle = '#a07a10'; x.font = `bold ${S * 0.1}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', c - S * 0.02, S * 0.275); break;
      case 'dog': { const f = '#d8963a'; ell(x, c, S * 0.88, S * 0.32, S * 0.2, f); ell(x, c - S * 0.24, S * 0.4, S * 0.1, S * 0.18, '#b8762a', 0.4); ell(x, c + S * 0.24, S * 0.4, S * 0.1, S * 0.18, '#b8762a', -0.4); ell(x, c, S * 0.5, S * 0.25, S * 0.24, f); ell(x, c, S * 0.62, S * 0.14, S * 0.11, '#f5d6a0'); ell(x, c, S * 0.56, S * 0.05, S * 0.035, '#222'); circ(x, c - S * 0.1, S * 0.45, S * 0.035, '#222'); circ(x, c + S * 0.1, S * 0.45, S * 0.035, '#222'); circ(x, c - S * 0.09, S * 0.44, 1.2, '#fff'); circ(x, c + S * 0.11, S * 0.44, 1.2, '#fff'); x.strokeStyle = '#5a2a10'; x.lineWidth = 2; x.beginPath(); x.moveTo(c, S * 0.6); x.lineTo(c, S * 0.64); x.arc(c - S * 0.04, S * 0.64, S * 0.04, 0, Math.PI); x.moveTo(c + S * 0.08, S * 0.64); x.arc(c + S * 0.04, S * 0.64, S * 0.04, 0, Math.PI); x.stroke(); ell(x, c, S * 0.7, S * 0.04, S * 0.05, '#ff6a8a'); rr(x, c - S * 0.18, S * 0.74, S * 0.36, S * 0.05, 3, '#e2142f'); break; }
      case 'notebook': x.save(); x.translate(c, c); x.rotate(-0.12); rr(x, -S * 0.26, -S * 0.32, S * 0.52, S * 0.64, 4, '#3a2a6a'); rr(x, -S * 0.22, -S * 0.3, S * 0.46, S * 0.6, 3, '#fdf8e8'); x.fillStyle = '#9ab'; for (let i = 0; i < 8; i++) x.fillRect(-S * 0.18, -S * 0.22 + i * S * 0.065, S * 0.38, 1); x.fillStyle = '#1a1a5a'; x.font = `italic ${S * 0.09}px serif`; x.fillText('Zé  $5', -S * 0.17, -S * 0.12); x.fillText('Tião $8', -S * 0.17, -S * 0.0); x.fillText('Lu  $3', -S * 0.17, S * 0.12); x.strokeStyle = '#d22'; x.lineWidth = 2; x.beginPath(); x.moveTo(-S * 0.18, S * 0.18); x.lineTo(S * 0.18, S * 0.18); x.stroke(); x.restore(); x.fillStyle = '#ffd23a'; x.save(); x.translate(c + S * 0.25, c - S * 0.1); x.rotate(0.6); x.fillRect(-3, -S * 0.25, 6, S * 0.4); x.fillStyle = '#333'; x.beginPath(); x.moveTo(-3, S * 0.15); x.lineTo(3, S * 0.15); x.lineTo(0, S * 0.22); x.fill(); x.restore(); break;
      case 'popsicle': x.fillStyle = '#d8b070'; x.fillRect(c - 4, S * 0.62, 8, S * 0.28); rr(x, c - S * 0.16, S * 0.16, S * 0.32, S * 0.5, S * 0.14, '#fbfbf2'); rr(x, c - S * 0.16, S * 0.16, S * 0.32, S * 0.12, S * 0.12, '#8a5a3a'); circ(x, c - S * 0.06, S * 0.38, 2, '#e8dcc0'); circ(x, c + S * 0.07, S * 0.48, 2, '#e8dcc0'); ell(x, c + S * 0.1, S * 0.7, 4, 6, '#e0f4ff'); break;
      case 'grill': x.fillStyle = '#333'; x.fillRect(c - S * 0.32, S * 0.6, S * 0.64, S * 0.08); x.fillRect(c - S * 0.28, S * 0.68, 5, S * 0.22); x.fillRect(c + S * 0.24, S * 0.68, 5, S * 0.22); for (let i = 0; i < 3; i++) { x.fillStyle = '#5a3a1a'; x.fillRect(c - S * 0.3 + i * S * 0.22, S * 0.25, 3, S * 0.4); rr(x, c - S * 0.33 + i * S * 0.22, S * 0.32, 9, S * 0.08, 3, '#a0402a'); rr(x, c - S * 0.33 + i * S * 0.22, S * 0.42, 9, S * 0.08, 3, '#e8c070'); rr(x, c - S * 0.33 + i * S * 0.22, S * 0.52, 9, S * 0.06, 3, '#a0402a'); } for (let i = 0; i < 6; i++) ell(x, c - S * 0.25 + i * S * 0.1, S * 0.6, 5, 9, i % 2 ? '#ff8a3a' : '#ffd23a'); break;
      case 'acespade': x.save(); x.translate(c, c); x.rotate(0.12); rr(x, -S * 0.25, -S * 0.34, S * 0.5, S * 0.68, 6, '#fff'); x.restore(); suitPath(x, 's', c, c, S * 0.36, '#141a2a'); x.fillStyle = '#141a2a'; x.font = `bold ${S * 0.14}px serif`; x.fillText('A', c - S * 0.2, c - S * 0.2); break;
      case 'hand': x.fillStyle = '#e9b98c'; [-0.15, -0.05, 0.05, 0.15].forEach((o, i) => rr(x, c + o * S - S * 0.04, S * (0.18 + Math.abs(i - 1.5) * 0.04), S * 0.08, S * 0.36, S * 0.04, '#e9b98c')); x.save(); x.translate(c - S * 0.2, S * 0.55); x.rotate(-0.7); rr(x, -S * 0.04, -S * 0.18, S * 0.08, S * 0.22, S * 0.04, '#e9b98c'); x.restore(); rr(x, c - S * 0.2, S * 0.45, S * 0.4, S * 0.35, S * 0.1, '#e9b98c'); for (let i = 0; i < 3; i++) { x.save(); x.translate(c + (i - 1) * S * 0.1, S * 0.14); x.rotate((i - 1) * 0.3); rr(x, -S * 0.07, -S * 0.1, S * 0.14, S * 0.2, 3, '#fff'); x.restore(); } break;
      case 'ticket': x.save(); x.translate(c, c); x.rotate(-0.15); rr(x, -S * 0.34, -S * 0.2, S * 0.68, S * 0.4, 5, '#fff6d0'); x.strokeStyle = '#a0802a'; x.setLineDash([3, 3]); x.strokeRect(-S * 0.3, -S * 0.16, S * 0.6, S * 0.32); x.setLineDash([]); x.fillStyle = '#7a1a1a'; x.font = `bold ${S * 0.1}px sans-serif`; x.textAlign = 'center'; x.fillText('MILHAR', 0, -S * 0.04); x.font = `bold ${S * 0.13}px monospace`; x.fillText('1 9 8 3', 0, S * 0.11); x.restore(); break;
      case 'truco': x.save(); x.translate(c, S * 0.62); [['4', 'c', '#0f3a1f'], ['7', 'h', '#e2142f'], ['A', 's', '#141a2a']].forEach((cd, i) => { x.save(); x.rotate((i - 1) * 0.35); rr(x, -S * 0.14, -S * 0.42, S * 0.28, S * 0.4, 4, '#fff'); x.strokeStyle = '#999'; x.lineWidth = 1; x.strokeRect(-S * 0.14, -S * 0.42, S * 0.28, S * 0.4); suitPath(x, cd[1], 0, -S * 0.2, S * 0.14, cd[2]); x.fillStyle = cd[2]; x.font = `bold ${S * 0.09}px serif`; x.fillText(cd[0], -S * 0.12, -S * 0.32); x.restore(); }); x.restore(); x.fillStyle = '#ffd23a'; x.strokeStyle = '#5a0a0a'; x.lineWidth = 4; x.font = `900 ${S * 0.2}px Impact, sans-serif`; x.textAlign = 'center'; x.strokeText('TRUCO!', c, S * 0.92); x.fillText('TRUCO!', c, S * 0.92); break;
      case 'truck': rr(x, S * 0.1, S * 0.4, S * 0.62, S * 0.3, 4, '#3a6ab0'); rr(x, S * 0.72, S * 0.48, S * 0.18, S * 0.22, 4, '#e2574c'); x.fillStyle = '#bde'; x.fillRect(S * 0.76, S * 0.51, S * 0.1, S * 0.08); for (let i = 0; i < 3; i++) { rr(x, S * 0.14 + i * S * 0.19, S * 0.24, S * 0.16, S * 0.16, 2, '#222'); circ(x, S * 0.22 + i * S * 0.19, S * 0.32, S * 0.05, '#555'); } circ(x, S * 0.25, S * 0.72, S * 0.07, '#111'); circ(x, S * 0.6, S * 0.72, S * 0.07, '#111'); circ(x, S * 0.8, S * 0.72, S * 0.07, '#111'); ['#ffd23a', '#ff3a7a', '#8bc34a'].forEach((cl, i) => { x.strokeStyle = cl; x.lineWidth = 2; x.beginPath(); x.arc(S * 0.22 + i * S * 0.19, S * 0.2, 6 + i, -2.5, -0.6); x.stroke(); }); x.fillStyle = '#fff'; x.font = `bold ${S * 0.08}px sans-serif`; x.fillText('AXÉ!', S * 0.3, S * 0.6); break;
      case 'pandeiro': circ(x, c, c, S * 0.32, '#8a5a2a'); circ(x, c, c, S * 0.27, '#f5ecd0'); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; circ(x, c + Math.cos(a) * S * 0.3, c + Math.sin(a) * S * 0.3, S * 0.04, '#d8d8d8'); } x.strokeStyle = 'rgba(138,90,42,.4)'; x.lineWidth = 2; x.beginPath(); x.arc(c, c, S * 0.15, 0, 7); x.stroke(); break;
      case 'glass': x.fillStyle = 'rgba(255,255,255,.5)'; x.beginPath(); x.moveTo(c - S * 0.18, S * 0.2); x.lineTo(c + S * 0.18, S * 0.2); x.lineTo(c + S * 0.14, S * 0.82); x.lineTo(c - S * 0.14, S * 0.82); x.fill(); x.fillStyle = '#f2b030'; x.beginPath(); x.moveTo(c - S * 0.165, S * 0.34); x.lineTo(c + S * 0.165, S * 0.34); x.lineTo(c + S * 0.135, S * 0.8); x.lineTo(c - S * 0.135, S * 0.8); x.fill(); ell(x, c, S * 0.28, S * 0.17, S * 0.07, '#fff'); for (let i = 0; i < 5; i++) circ(x, c - S * 0.08 + (i * 37 % 16), S * 0.45 + i * S * 0.07, 1.6, 'rgba(255,255,255,.7)'); break;
      case 'zap': x.save(); x.translate(c, c); x.rotate(-0.1); rr(x, -S * 0.26, -S * 0.36, S * 0.52, S * 0.72, 6, '#fff'); x.restore(); suitPath(x, 'c', c, c + 4, S * 0.34, '#0f3a1f'); x.fillStyle = '#0f3a1f'; x.font = `bold ${S * 0.16}px serif`; x.fillText('4', c - S * 0.21, c - S * 0.18); x.strokeStyle = '#ffd23a'; x.lineWidth = 4; x.beginPath(); x.moveTo(c + S * 0.36, S * 0.1); x.lineTo(c + S * 0.24, S * 0.3); x.lineTo(c + S * 0.36, S * 0.3); x.lineTo(c + S * 0.24, S * 0.5); x.stroke(); break;
      case 'acai': ell(x, c, S * 0.5, S * 0.34, S * 0.12, '#4a1a4a'); x.fillStyle = '#c8a070'; x.beginPath(); x.moveTo(c - S * 0.34, S * 0.5); x.quadraticCurveTo(c, S * 1.0, c + S * 0.34, S * 0.5); x.fill(); ell(x, c, S * 0.5, S * 0.3, S * 0.1, '#5a1a6a'); for (let i = 0; i < 9; i++) circ(x, c - S * 0.2 + (i * 13 % 40) / 100 * S, S * 0.46 + (i % 3) * 3, 3, i % 3 ? '#f5e0a0' : '#ffd23a'); ell(x, c + S * 0.12, S * 0.42, 8, 5, '#f2e05a', 0.5); x.fillStyle = '#4a7a2a'; x.beginPath(); x.ellipse(c - S * 0.1, S * 0.36, 4, 9, 0.6, 0, 7); x.fill(); break;
      case 'snare': ell(x, c, S * 0.62, S * 0.3, S * 0.1, '#bbb'); x.fillStyle = '#d8d8d8'; x.fillRect(c - S * 0.3, S * 0.44, S * 0.6, S * 0.18); x.fillStyle = '#4f8de0'; x.fillRect(c - S * 0.3, S * 0.48, S * 0.6, S * 0.1); ell(x, c, S * 0.44, S * 0.3, S * 0.1, '#f8f8f8'); x.strokeStyle = '#ffd23a'; x.lineWidth = 2; for (let i = 1; i < 4; i++) { x.beginPath(); x.arc(c, S * 0.3, i * 8, -2.6, -0.5); x.stroke(); } break;
      case 'saci': { // friendly saci: red cap, pipe, one leg, whirlwind
        x.strokeStyle = 'rgba(255,255,255,.35)'; x.lineWidth = 2; for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(c, S * 0.88 - i * S * 0.07, S * (0.1 + i * 0.05), S * 0.025, 0, 0, 7); x.stroke(); }
        x.fillStyle = '#5a3018'; rr(x, c - 4, S * 0.68, 8, S * 0.2, 3, '#5a3018'); rr(x, c - S * 0.14, S * 0.54, S * 0.28, S * 0.2, 6, '#e8e0c8'); x.fillStyle = '#5a3018'; x.save(); x.translate(c - S * 0.15, S * 0.58); x.rotate(0.5); rr(x, -3, 0, 6, S * 0.16, 3, '#5a3018'); x.restore(); x.save(); x.translate(c + S * 0.15, S * 0.58); x.rotate(-0.9); rr(x, -3, 0, 6, S * 0.16, 3, '#5a3018'); x.restore();
        ell(x, c, S * 0.4, S * 0.15, S * 0.16, '#6a3a20'); circ(x, c - S * 0.05, S * 0.38, 3, '#fff'); circ(x, c + S * 0.06, S * 0.38, 3, '#fff'); circ(x, c - S * 0.045, S * 0.385, 1.6, '#111'); circ(x, c + S * 0.065, S * 0.385, 1.6, '#111'); x.strokeStyle = '#2a0a0a'; x.lineWidth = 2; x.beginPath(); x.arc(c, S * 0.43, S * 0.05, 0.2, Math.PI - 0.2); x.stroke();
        x.fillStyle = '#e2142f'; x.beginPath(); x.moveTo(c - S * 0.16, S * 0.32); x.quadraticCurveTo(c, S * 0.12, c + S * 0.24, S * 0.12); x.quadraticCurveTo(c + S * 0.1, S * 0.24, c + S * 0.16, S * 0.32); x.fill();
        x.fillStyle = '#7a4a1a'; x.fillRect(c + S * 0.04, S * 0.45, S * 0.14, 3); rr(x, c + S * 0.16, S * 0.4, 7, 8, 2, '#7a4a1a'); x.fillStyle = 'rgba(255,255,255,.5)'; circ(x, c + S * 0.22, S * 0.34, 3, 'rgba(255,255,255,.5)'); circ(x, c + S * 0.26, S * 0.28, 4, 'rgba(255,255,255,.4)'); break; }
      case 'snake': { x.lineCap = 'round'; for (let pass = 0; pass < 2; pass++) { x.strokeStyle = pass ? '#ffd23a' : '#ff5a1a'; x.lineWidth = pass ? S * 0.06 : S * 0.13; x.beginPath(); for (let t = 0; t <= 1; t += 0.02) { const X = S * 0.15 + t * S * 0.6, Y = S * 0.6 + Math.sin(t * 9) * S * 0.15 * (1 - t * 0.3); t ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); }
        for (let i = 0; i < 10; i++) { x.fillStyle = `rgba(255,${120 + i * 12},40,.5)`; x.beginPath(); const X = S * 0.2 + i * S * 0.06; x.moveTo(X - 4, S * 0.5); x.quadraticCurveTo(X, S * 0.3 - (i % 3) * 6, X + 4, S * 0.5); x.fill(); }
        ell(x, S * 0.8, S * 0.42, S * 0.11, S * 0.08, '#ff5a1a'); circ(x, S * 0.83, S * 0.39, 3.5, '#fff8a0'); circ(x, S * 0.835, S * 0.39, 1.5, '#111'); x.strokeStyle = '#e2142f'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(S * 0.9, S * 0.44); x.lineTo(S * 0.97, S * 0.42); x.moveTo(S * 0.9, S * 0.44); x.lineTo(S * 0.96, S * 0.48); x.stroke(); break; }
      case 'cuca': { ell(x, c, S * 0.9, S * 0.3, S * 0.2, '#6a3a8a'); ell(x, c, S * 0.6, S * 0.22, S * 0.2, '#4a9a3a'); x.fillStyle = '#4a9a3a'; x.beginPath(); x.ellipse(c, S * 0.68, S * 0.26, S * 0.1, 0, 0, Math.PI); x.fill(); x.fillStyle = '#fff'; for (let i = -3; i <= 3; i++) { x.beginPath(); x.moveTo(c + i * 6 - 3, S * 0.68); x.lineTo(c + i * 6, S * 0.73); x.lineTo(c + i * 6 + 3, S * 0.68); x.fill(); }
        circ(x, c - S * 0.1, S * 0.46, S * 0.07, '#fff8a0'); circ(x, c + S * 0.1, S * 0.46, S * 0.07, '#fff8a0'); ell(x, c - S * 0.1, S * 0.46, 2, 6, '#111'); ell(x, c + S * 0.1, S * 0.46, 2, 6, '#111');
        x.fillStyle = '#f2d14b'; x.beginPath(); x.moveTo(c - S * 0.26, S * 0.5); x.quadraticCurveTo(c - S * 0.3, S * 0.22, c, S * 0.24); x.quadraticCurveTo(c + S * 0.3, S * 0.22, c + S * 0.26, S * 0.5); x.quadraticCurveTo(c + S * 0.18, S * 0.36, c, S * 0.36); x.quadraticCurveTo(c - S * 0.18, S * 0.36, c - S * 0.26, S * 0.5); x.fill(); circ(x, c + S * 0.18, S * 0.24, 5, '#ff3a7a'); break; }
    }
  }
  const SUIT_D = {
    h: 'M50 92 C22 68 2 50 2 30 C2 14 14 3 28 3 C38 3 46 9 50 18 C54 9 62 3 72 3 C86 3 98 14 98 30 C98 50 78 68 50 92 Z',
    d: 'M50 2 L88 50 L50 98 L12 50 Z',
    s: 'M50 2 C62 22 98 40 98 62 C98 77 87 86 74 86 C65 86 58 82 54 76 C55 87 60 94 68 98 L32 98 C40 94 45 87 46 76 C42 82 35 86 26 86 C13 86 2 77 2 62 C2 40 38 22 50 2 Z',
    c: 'M46 58 C46 78 40 90 32 98 L68 98 C60 90 54 78 54 58 Z',
  };
  function portrait(key, a, S = 128) {
    if (cache[key]) return cache[key];
    const [cv, x] = mk(S, S); bgFill(x, S, a.bg || '#555');
    if (a.obj) obj(x, S, a.obj); else person(x, S, a);
    return (cache[key] = cv.toDataURL());
  }
  function disco(hand, S = 128) {
    const key = 'disco_' + hand; if (cache[key]) return cache[key];
    const [cv, x] = mk(S, S); const c = S / 2; bgFill(x, S, '#2a2340');
    circ(x, c, c, S * 0.42, '#111'); x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 1; for (let r = 0.2; r < 0.42; r += 0.03) { x.beginPath(); x.arc(c, c, S * r, 0, 7); x.stroke(); }
    x.strokeStyle = 'rgba(255,255,255,.25)'; x.lineWidth = 3; x.beginPath(); x.arc(c, c, S * 0.34, -2.4, -1.6); x.stroke();
    circ(x, c, c, S * 0.16, DISCO_COL[hand]); circ(x, c, c, S * 0.025, '#111');
    return (cache[key] = cv.toDataURL());
  }
  function enhIcon(k, S = 128) {
    const key = 'enh_' + k; if (cache[key]) return cache[key];
    const [cv, x] = mk(S, S); const c = S / 2;
    if (k === 'cut') { bgFill(x, S, '#4a4a5a'); x.save(); x.translate(c, c); x.rotate(0.5); x.strokeStyle = '#ddd'; x.lineWidth = 5; x.beginPath(); x.moveTo(-6, 0); x.lineTo(30, -12); x.moveTo(-6, 0); x.lineTo(30, 12); x.stroke(); x.lineWidth = 5; x.strokeStyle = '#e2574c'; x.beginPath(); x.arc(-16, -9, 9, 0, 7); x.moveTo(-7, 9); x.arc(-16, 9, 9, 0, 7); x.stroke(); x.restore(); }
    else { bgFill(x, S, { purp: '#5a3aa0', conf: '#a03a6a', serp: '#2a7a6a', ouro: '#7a5a10' }[k]);
      rr(x, c - S * 0.2, c - S * 0.28, S * 0.4, S * 0.56, 6, '#fff');
      if (k === 'purp') for (let i = 0; i < 40; i++) circ(x, c - S * 0.18 + Math.random() * S * 0.36, c - S * 0.26 + Math.random() * S * 0.52, 1.5, ['#c8a0ff', '#8ad8ff', '#fff', '#ffd23a'][i % 4]);
      if (k === 'conf') for (let i = 0; i < 26; i++) circ(x, c - S * 0.36 + Math.random() * S * 0.72, c - S * 0.36 + Math.random() * S * 0.72, 3, ['#e2574c', '#ffd23a', '#3ac0a0', '#4f8de0', '#ff7aa8'][i % 5]);
      if (k === 'serp') { ['#ffd23a', '#ff3a7a', '#3ac0a0'].forEach((cl, i) => { x.strokeStyle = cl; x.lineWidth = 4; x.beginPath(); for (let t = 0; t < 1; t += 0.05) { const X = c - S * 0.35 + t * S * 0.7, Y = c - S * 0.2 + i * S * 0.2 + Math.sin(t * 12 + i) * 8; t ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); }); }
      if (k === 'ouro') { circ(x, c, c, S * 0.17, '#ffd23a'); circ(x, c, c, S * 0.13, '#e8b020'); x.fillStyle = '#7a5a10'; x.font = `bold ${S * 0.16}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('$', c, c + 1); }
    }
    return (cache[key] = cv.toDataURL());
  }
  /* face cards: J = malandro, Q = passista, K = rei — per suit color */
  const FACE = {
    11: { hair: 'short', hairC: '#1a1a1a', hat: 'panama', hatC: '#fff', band: null, stripes: true, mus: true },
    12: { hair: 'long', hairC: '#2a1a10', hat: 'feathers', hatC: '#ffd23a', earrings: true },
    13: { hair: 'short', hairC: '#3a2a1a', hat: 'crown', hatC: '#ffd23a', mus: true, chubby: true },
  };
  const SKINS = { s: '#8a5a3c', h: '#e9b98c', c: '#b07a50', d: '#d79c74' };
  const SUITCOL = { s: '#1b2440', h: '#d4182f', c: '#14552c', d: '#e0561b' };
  function face(rank, suit) {
    const key = 'face' + rank + suit; if (cache[key]) return cache[key];
    const W = 96, H = 120; const [cv, x] = mk(W, H);
    const col = SUITCOL[suit];
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, shade(col, 0.75)); g.addColorStop(1, shade(col, 0.5)); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.translate(-16, -4); const a = Object.assign({}, FACE[rank], { skin: SKINS[suit], shirt: col, band: col, prop: 'none' }); if (rank === 12) a.hatC = suit === 'd' || suit === 'h' ? '#ffd23a' : '#ff3a7a'; person(x, 128, a); x.restore();
    x.strokeStyle = col; x.lineWidth = 3; x.strokeRect(1.5, 1.5, W - 3, H - 3);
    return (cache[key] = cv.toDataURL());
  }
  return { portrait, disco, enhIcon, face, SUIT_D, SUITCOL, shade };
})();
