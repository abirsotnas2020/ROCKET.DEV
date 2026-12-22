'use strict';
/* MALANDRAGEM — WebAudio: synthesized sfx + procedural samba/bossa loop */
const AUD = (() => {
  let ac = null, master, sfxG, musG, comp, noiseBuf, on = true, musOn = true, playing = false, nextT = 0, step = 0, timer = null, intensity = 0;
  const BPM = 98, SPB = 60 / BPM / 4; // 16th
  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(ac.destination);
    master = ac.createGain(); master.gain.value = on ? 0.9 : 0; master.connect(comp);
    sfxG = ac.createGain(); sfxG.gain.value = 0.55; sfxG.connect(master);
    musG = ac.createGain(); musG.gain.value = musOn ? 0.32 : 0; musG.connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 1, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  function tone(freq, t, dur, type, vol, dest, slide) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t + dur);
    env(g, t, 0.005, vol, dur); o.connect(g); g.connect(dest || sfxG); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(t, dur, vol, fType, fFreq, dest, q) {
    const s = ac.createBufferSource(); s.buffer = noiseBuf; const f = ac.createBiquadFilter(); f.type = fType || 'highpass'; f.frequency.value = fFreq || 6000; if (q) f.Q.value = q;
    const g = ac.createGain(); env(g, t, 0.002, vol, dur); s.connect(f); f.connect(g); g.connect(dest || sfxG); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  const N = n => 440 * Math.pow(2, (n - 69) / 12);
  const SFX = {
    click: t => tone(1200, t, 0.04, 'square', 0.08),
    select: t => { tone(880, t, 0.06, 'triangle', 0.25); noise(t, 0.03, 0.15, 'highpass', 5000); },
    deselect: t => tone(600, t, 0.06, 'triangle', 0.2),
    deal: t => noise(t, 0.06, 0.3, 'bandpass', 2500, null, 1.2),
    shuffle: t => { for (let i = 0; i < 8; i++) noise(t + i * 0.035, 0.04, 0.2, 'bandpass', 2000 + i * 200, null, 1); },
    chip: (t, k) => { const f = N(72 + Math.min(k || 0, 24)); tone(f, t, 0.1, 'sine', 0.35); tone(f * 2, t, 0.05, 'triangle', 0.12); },
    mult: (t, k) => { const f = N(60 + Math.min(k || 0, 24)); tone(f, t, 0.14, 'square', 0.13); tone(f * 1.5, t + 0.02, 0.1, 'triangle', 0.15); },
    xmult: t => { [0, 4, 7, 12].forEach((s, i) => tone(N(76 + s), t + i * 0.04, 0.25, 'triangle', 0.22)); noise(t, 0.2, 0.15, 'highpass', 7000); },
    money: t => { tone(N(83), t, 0.08, 'square', 0.12); tone(N(88), t + 0.07, 0.2, 'square', 0.12); },
    hand: t => { tone(N(55), t, 0.25, 'sawtooth', 0.12, null, N(67)); noise(t, 0.12, 0.2, 'lowpass', 900); },
    score: t => { tone(N(48), t, 0.4, 'sine', 0.5, null, N(36)); noise(t, 0.3, 0.3, 'lowpass', 1500); },
    big: t => { [0, 4, 7, 11, 14].forEach((s, i) => tone(N(72 + s), t + i * 0.05, 0.4, 'triangle', 0.2)); tone(N(36), t, 0.6, 'sine', 0.5, null, N(24)); },
    win: t => { [0, 4, 7, 12, 16, 19].forEach((s, i) => { tone(N(67 + s), t + i * 0.08, 0.3, 'square', 0.1); tone(N(67 + s), t + i * 0.08, 0.35, 'triangle', 0.2); }); for (let i = 0; i < 8; i++) noise(t + i * 0.06, 0.05, 0.12, 'highpass', 8000); },
    lose: t => { [0, -3, -7, -12].forEach((s, i) => tone(N(62 + s), t + i * 0.18, 0.4, 'sawtooth', 0.1)); },
    buy: t => { tone(N(79), t, 0.08, 'square', 0.12); tone(N(84), t + 0.06, 0.08, 'square', 0.12); tone(N(91), t + 0.12, 0.2, 'triangle', 0.2); },
    sell: t => { tone(N(84), t, 0.08, 'square', 0.1); tone(N(79), t + 0.06, 0.15, 'square', 0.1); },
    boss: t => { tone(N(36), t, 0.8, 'sawtooth', 0.15, null, N(31)); tone(N(43), t + 0.2, 0.8, 'sawtooth', 0.12, null, N(38)); noise(t, 0.5, 0.3, 'lowpass', 400); },
    bad: t => { tone(180, t, 0.18, 'square', 0.12, null, 120); },
    unlock: t => { [0, 7, 12, 16, 19, 24].forEach((s, i) => tone(N(72 + s), t + i * 0.06, 0.35, 'sine', 0.25)); },
    fire: t => noise(t, 0.5, 0.25, 'bandpass', 800, null, 0.6),
  };
  function sfx(name, k) { if (!ac || !on) return; try { SFX[name] && SFX[name](ac.currentTime + 0.005, k); } catch (e) {} }
  /* ---- music: samba groove in Dm: ii-V-I-VI style progression ---- */
  const PROG = [[62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71], [57, 61, 64, 67], [62, 65, 69, 72], [55, 59, 65, 69], [52, 55, 59, 62], [57, 61, 64, 67]];
  const BASSR = [38, 43, 36, 45, 38, 43, 40, 45];
  const TAMB = 'x.xx.x.xx.x.x.x.'; const SHAK = 'xxxxxxxxxxxxxxxx'; const STAB = '..x..x....x..x..';
  function schedStep(t, s) {
    const bar = Math.floor(s / 16) % PROG.length, i = s % 16, chord = PROG[bar], root = BASSR[bar];
    // surdo: soft on 1, strong on beat 2 (step 8)
    if (i === 0 || i === 8) { const o = ac.createOscillator(), g = ac.createGain(); o.frequency.setValueAtTime(i === 8 ? 85 : 95, t); o.frequency.exponentialRampToValueAtTime(48, t + 0.25); env(g, t, 0.005, i === 8 ? 0.9 : 0.5, 0.35); o.connect(g); g.connect(musG); o.start(t); o.stop(t + 0.45); }
    if (i === 7 || i === 15) noise(t, 0.05, 0.12, 'lowpass', 500, musG);
    // bass
    if (i === 0) tone(N(root), t, 0.32, 'triangle', 0.5, musG);
    if (i === 6) tone(N(root + 7), t, 0.18, 'triangle', 0.4, musG);
    if (i === 8) tone(N(root), t, 0.3, 'triangle', 0.45, musG);
    if (i === 14) tone(N(root + 12), t, 0.12, 'triangle', 0.3, musG);
    // tamborim + shaker
    if (TAMB[i] === 'x') { tone(i % 4 === 0 ? 1550 : 1350, t, 0.035, 'square', 0.05, musG); }
    if (SHAK[i] === 'x') noise(t, 0.03, i % 4 === 2 ? 0.1 : 0.05, 'highpass', 7500, musG);
    // cavaco/piano stabs
    if (STAB[i] === 'x' || (intensity > 0 && i === 13)) chord.forEach((n, k) => { tone(N(n), t, 0.16, 'triangle', 0.07, musG); if (k === 3) tone(N(n + 12), t, 0.08, 'sine', 0.04, musG); });
    // agogô on boss intensity
    if (intensity > 0 && (i === 0 || i === 3 || i === 6 || i === 10)) tone(i % 6 ? 940 : 700, t, 0.08, 'sine', 0.12, musG);
    // melody hint every 2 bars
    if (bar % 2 === 1 && (i === 2 || i === 5 || i === 10)) tone(N(chord[(i / 2 | 0) % 4] + 12), t, 0.22, 'sine', 0.08, musG);
  }
  function tick() {
    if (!ac || !playing) return;
    while (nextT < ac.currentTime + 0.12) { schedStep(nextT, step); nextT += SPB * (step % 2 ? 0.92 : 1.08); step++; } // slight swing
  }
  function startMusic() { if (!ac || playing) return; playing = true; nextT = ac.currentTime + 0.05; step = 0; timer = setInterval(tick, 25); }
  function stopMusic() { playing = false; clearInterval(timer); }
  function setOn(v) { on = v; if (master) master.gain.setTargetAtTime(v ? 0.9 : 0, ac.currentTime, 0.05); }
  function setMusic(v) { musOn = v; if (musG) musG.gain.setTargetAtTime(v ? 0.32 : 0, ac.currentTime, 0.1); }
  function setIntensity(v) { intensity = v; }
  document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) ac.suspend(); else if (on) ac.resume(); });
  return { init, sfx, startMusic, stopMusic, setOn, setMusic, setIntensity, get on() { return on; }, get musOn() { return musOn; } };
})();
