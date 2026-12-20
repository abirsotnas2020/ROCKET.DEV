'use strict';
(function () {
// =====================================================================
// HORIZONTE 9 — O Último Sinal / The Last Signal   (ROCKET.DEV)
// =====================================================================
const $ = id => document.getElementById(id);
const IS_TOUCH = (window.matchMedia && matchMedia('(pointer: coarse)').matches) || (('ontouchstart' in window) && navigator.maxTouchPoints > 0);
if (IS_TOUCH) document.body.classList.add('touch');
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const angDiff = (a, b) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
const dist2 = (ax, az, bx, bz) => { const dx = ax - bx, dz = az - bz; return Math.sqrt(dx * dx + dz * dz); };
function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hash2(x, z) { let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vnoise(x, z) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash2(xi, zi), b = hash2(xi + 1, zi), c = hash2(xi, zi + 1), d = hash2(xi + 1, zi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function fbm(x, z, oct) { let s = 0, a = 0.5, f = 1, n = 0; for (let i = 0; i < oct; i++) { s += a * vnoise(x * f + i * 17.3, z * f - i * 9.1); n += a; a *= 0.5; f *= 2.03; } return s / n; }

// ---------------------------------------------------------------------
// Strings  [pt, en]
// ---------------------------------------------------------------------
const S = {
  kicker: ['Um jogo ROCKET.DEV', 'A ROCKET.DEV game'],
  subtitle: ['O Último Sinal', 'The Last Signal'],
  pitch: ['Seu caça caiu num vale isolado. A vila não fala com ninguém há nove anos — e todo dia, um sinal misterioso chama do pico da montanha.',
          'Your fighter crashed in an isolated valley. The village hasn\'t spoken to anyone in nine years — and every day, a strange signal calls from the mountain peak.'],
  play: ['Jogar', 'Play'], cont: ['Continuar', 'Continue'], newgame: ['Novo jogo', 'New game'],
  controls: ['Controles', 'Controls'], ok: ['Entendi', 'Got it'], madeWith: ['feito com HTML5 + three.js', 'made with HTML5 + three.js'],
  paused: ['Pausado', 'Paused'], resume: ['Voltar ao jogo', 'Resume'], toMenu: ['Menu principal', 'Main menu'],
  lang: ['Idioma: PT', 'Language: EN'], qHigh: ['Gráficos: Alto', 'Graphics: High'], qLow: ['Gráficos: Leve', 'Graphics: Light'],
  soundOn: ['Som: ligado', 'Sound: on'], soundOff: ['Som: mudo', 'Sound: muted'],
  endKicker: ['Fim da história', 'The end'], keepExploring: ['Continuar explorando', 'Keep exploring'],
  loading: ['Gerando o vale…', 'Generating the valley…'],
  confirmNew: ['Começar um novo jogo? O progresso atual será apagado.', 'Start a new game? Current progress will be erased.'],
  // prompts
  pTalk: ['Conversar com', 'Talk to'], pEnter: ['Entrar:', 'Enter:'], pExit: ['Sair do veículo', 'Exit vehicle'],
  pLandFirst: ['Pouse para sair (▼ / Shift)', 'Land to exit (▼ / Shift)'],
  vBuggy: ['Buggy da Lia', 'Lia\'s buggy'], vHover: ['Hover bike', 'Hover bike'], vShip: ['Caça Aurora', 'Aurora fighter'],
  shipBroken: ['Nave danificada. Talvez alguém na vila consiga consertar.', 'Ship is damaged. Maybe someone in the village can fix it.'],
  needVehicle: ['Pegue um veículo para correr!', 'Grab a vehicle to race!'],
  crystal: ['Cristal-eco', 'Echo crystal'], crystalSub: ['+50 créditos', '+50 credits'], allCrystals: ['Todos os cristais! +300 créditos', 'All crystals! +300 credits'],
  reward: ['Recompensa', 'Reward'], credits: ['créditos', 'credits'],
  missionDone: ['Missão concluída', 'Mission complete'], newMission: ['Nova missão', 'New mission'],
  freeRoam: ['Exploração livre', 'Free roam'],
  freeObj: ['Ache os 12 cristais-eco, bata o recorde do Rafa e compre upgrades com a Lia.', 'Find all 12 echo crystals, beat Rafa\'s record and buy upgrades from Lia.'],
  saved: ['Progresso salvo', 'Progress saved'],
  hint: ['E / clique para continuar', 'E / click to continue'],
  timeLeft: ['Tempo', 'Time'],
  relay: ['Relé instalado', 'Relay installed'],
  part: ['Peça encontrada', 'Part found'],
  raceStart: ['Corrida! Passe pelos 8 portais', 'Race! Go through all 8 gates'],
  raceEnd: ['Tempo final', 'Final time'], raceBest: ['Novo recorde!', 'New record!'],
  usePart: ['Pegar caixa-preta', 'Take the black box'], useTower: ['Conectar o núcleo à torre', 'Wire the core into the tower'],
  usePickup: ['Pegar', 'Pick up'],
  boxGot: ['Caixa-preta recuperada', 'Black box recovered'], boxSub: ['Leve-a para a Lia, na vila.', 'Take it to Lia, in the village.'],
  shop: ['Oficina da Lia', 'Lia\'s garage'],
  up_buggy: ['Motor V8 do buggy (+30% velocidade)', 'Buggy V8 engine (+30% speed)'],
  up_hover: ['Turbo da hover (segure Shift / ▼)', 'Hover turbo (hold Shift / ▼)'],
  up_ship: ['Propulsor da nave (+40% velocidade)', 'Ship thruster (+40% speed)'],
  owned: ['comprado', 'owned'], bought: ['Upgrade instalado!', 'Upgrade installed!'], noMoney: ['Créditos insuficientes', 'Not enough credits'],
  close: ['Até mais', 'See you'], race: ['Correr contra o relógio', 'Race against the clock'], chat: ['Conversar', 'Chat'], later: ['Depois', 'Later'],
  upgrades: ['Ver upgrades', 'See upgrades'],
  helpFoot: ['A pé', 'On foot'], helpVeh: ['Buggy / Hover', 'Buggy / Hover'], helpShip: ['Nave', 'Ship'], helpGen: ['Geral', 'General'], helpTouch: ['Celular', 'Mobile'],
};
let LANG = 'pt';
const t = k => { const v = S[k]; return v ? v[LANG === 'en' ? 1 : 0] : k; };
const L = pair => pair[LANG === 'en' ? 1 : 0];

// ---------------------------------------------------------------------
// Prefs & save
// ---------------------------------------------------------------------
const PREF_KEY = 'horizonte9.prefs', SAVE_KEY = 'horizonte9.save.v1';
const prefs = Object.assign({ lang: /^pt/i.test(navigator.language || 'pt') ? 'pt' : 'en', quality: IS_TOUCH ? 'low' : 'high', mute: false }, (() => { try { return JSON.parse(localStorage.getItem(PREF_KEY)) || {}; } catch (e) { return {}; } })());
LANG = prefs.lang;
function savePrefs() { try { localStorage.setItem(PREF_KEY, JSON.stringify(prefs)); } catch (e) {} }
function loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }

// =====================================================================
// RENDERER / SCENE
// =====================================================================
const host = $('canvasHost');
const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setClearColor(0x9fb4c4);
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.shadowMap.autoUpdate = true;
host.appendChild(renderer.domElement);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, 1, 0.3, 1500);
const SUN_DIR = new THREE.Vector3(-0.62, 0.36, -0.70).normalize();
const FOG_COL = new THREE.Color(0xc7d3db);
scene.fog = new THREE.Fog(FOG_COL, 160, 820);
const hemi = new THREE.HemisphereLight(0xcfe2ff, 0x5b4c36, 0.62);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe0b0, 1.12);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
const SH = 62; Object.assign(sun.shadow.camera, { left: -SH, right: SH, top: SH, bottom: -SH, near: 1, far: 460 });
sun.shadow.bias = -0.0009; sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);

// Sky dome (gradient + sun), follows camera
const skyMat = new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: { sunDir: { value: SUN_DIR }, top: { value: new THREE.Color(0x3b6db3) }, hor: { value: FOG_COL.clone() }, gnd: { value: new THREE.Color(0x96a3a8) }, glow: { value: 1.0 } },
  vertexShader: 'varying vec3 vD; void main(){ vD = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(position,1.0); gl_Position = p.xyww; gl_Position.z *= 0.99999; }',
  fragmentShader: 'uniform vec3 sunDir, top, hor, gnd; uniform float glow; varying vec3 vD; void main(){ vec3 d = normalize(vD); float h = d.y;' +
    'vec3 c = h > 0.0 ? mix(hor, top, pow(clamp(h,0.0,1.0), 0.5)) : mix(hor, gnd, clamp(-h*5.0,0.0,1.0));' +
    'float s = max(dot(d, sunDir), 0.0);' +
    'c += vec3(1.0,0.78,0.5) * pow(s, 6.0) * 0.32 * glow + vec3(1.0,0.96,0.86) * pow(s, 1100.0) * 3.0 + vec3(1.0,0.62,0.35) * pow(s, 2.5) * 0.10 * (1.0 - clamp(h*3.0,0.0,1.0)) * glow;' +
    'gl_FragColor = vec4(c, 1.0); }'
});
const sky = new THREE.Mesh(new THREE.SphereGeometry(1000, 24, 12), skyMat);
sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); if (repeat) { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; } tx.anisotropy = 4; return tx;
}
// Clouds
const cloudTex = canvasTex(128, 64, (g, w, h) => {
  const r = rng(7);
  for (let i = 0; i < 26; i++) { const x = 20 + r() * 88, y = 22 + r() * 22, rad = 10 + r() * 16; const gr = g.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
});
const clouds = [];
{ const r = rng(11); for (let i = 0; i < 14; i++) { const m = new THREE.SpriteMaterial({ map: cloudTex, fog: false, depthWrite: false, transparent: true, opacity: 0.75 + r() * 0.2, color: 0xfff6ee });
  const s = new THREE.Sprite(m); const sc = 220 + r() * 220; s.scale.set(sc, sc * 0.45, 1); s.position.set((r() - 0.5) * 1700, 300 + r() * 120, (r() - 0.5) * 1700); s.renderOrder = -5; scene.add(s); clouds.push(s); } }

// =====================================================================
// TERRAIN HEIGHTFIELD
// =====================================================================
const HALF = 800, CELL = 4, N = 401, WATER = 0.0;
const SITE = {
  village: { x: 0, z: 0 }, crash: { x: -150, z: 130 }, scrap: { x: 330, z: -230 }, farm: { x: -360, z: -260 },
  obs: { x: 430, z: 380 }, peak: { x: 40, z: 560 }, lake: { x: -60, z: -470 },
};
const ANTENNAS = [{ x: -500, z: 110 }, { x: 560, z: -60 }, { x: -215, z: 430 }];
function rawBase(x, z) {
  let h = fbm(x * 0.0021 + 3.1, z * 0.0021 - 1.7, 4) * 58 - 22;
  h += (fbm(x * 0.011, z * 0.011, 3) - 0.5) * 6;
  const e = Math.max(Math.abs(x), Math.abs(z));
  h += smooth(500, 790, e) * (120 + fbm(x * 0.006, z * 0.006, 3) * 140);
  let d = dist2(x, z, SITE.peak.x, SITE.peak.z);
  h += 235 * Math.exp(-(d * d) / (2 * 150 * 150)) - 52 * Math.exp(-(d * d) / (2 * 30 * 30));
  d = dist2(x, z, SITE.obs.x, SITE.obs.z); h += 58 * Math.exp(-(d * d) / (2 * 75 * 75));
  d = dist2(x, z, SITE.lake.x, SITE.lake.z); h -= 32 * Math.exp(-(d * d) / (2 * 115 * 115));
  return h;
}
const FLATS = [
  { s: SITE.village, r: 100, f: 70, min: 6 }, { s: SITE.crash, r: 16, f: 30, min: 4 }, { s: SITE.scrap, r: 52, f: 40, min: 4 },
  { s: SITE.farm, r: 95, f: 60, min: 4 }, { s: SITE.obs, r: 24, f: 22, min: 4 }, { s: SITE.peak, r: 13, f: 14, min: 0 },
  { s: ANTENNAS[0], r: 9, f: 14, min: 3 }, { s: ANTENNAS[1], r: 9, f: 14, min: 3 }, { s: ANTENNAS[2], r: 9, f: 14, min: 3 },
];
for (const f of FLATS) f.h = Math.max(f.min, rawBase(f.s.x, f.s.z));
function H0(x, z) {
  let h = rawBase(x, z);
  for (const f of FLATS) { const d = dist2(x, z, f.s.x, f.s.z); if (d < f.r + f.f) h = lerp(h, f.h, 1 - smooth(f.r, f.r + f.f, d)); }
  return h;
}
const HG = new Float32Array(N * N), ROADD = new Float32Array(N * N).fill(99), ROADH = new Float32Array(N * N);
for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) HG[j * N + i] = H0(-HALF + i * CELL, -HALF + j * CELL);
function gridH(x, z) {
  const fx = clamp((x + HALF) / CELL, 0, N - 1.001), fz = clamp((z + HALF) / CELL, 0, N - 1.001);
  const i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * N + i;
  return (HG[k] * (1 - u) + HG[k + 1] * u) * (1 - v) + (HG[k + N] * (1 - u) + HG[k + N + 1] * u) * v;
}
// Roads (Catmull-Rom), stamped into the heightfield
const ROAD_DEFS = [
  [[0, 0], [70, -40], [160, -110], [250, -180], [330, -228]],
  [[0, 0], [-80, -50], [-190, -140], [-290, -215], [-345, -252]],
  [[0, 0], [90, 70], [200, 150], [300, 240], [372, 300], [418, 366]],
  [[-80, 0], [0, 0], [80, 0]], [[0, -80], [0, 0], [0, 80]],
  [[-60, 40], [-120, 90], [-150, 126]],
];
const ROADS = ROAD_DEFS.map(def => {
  const curve = new THREE.CatmullRomCurve3(def.map(p => new THREE.Vector3(p[0], 0, p[1])));
  const len = curve.getLength(), n = Math.max(4, Math.round(len / 2));
  const pts = curve.getSpacedPoints(n);
  const raw = pts.map(p => gridH(p.x, p.z)), hs = raw.slice();
  for (let i = 0; i < pts.length; i++) { let s = 0, c = 0; for (let k = -8; k <= 8; k++) { const q = raw[clamp(i + k, 0, raw.length - 1)]; s += q; c++; } hs[i] = Math.max(WATER + 1.2, s / c); }
  pts.forEach((p, i) => p.y = hs[i]);
  return { pts, len };
});
for (const r of ROADS) for (const p of r.pts) {
  const ci = Math.round((p.x + HALF) / CELL), cj = Math.round((p.z + HALF) / CELL);
  for (let j = cj - 4; j <= cj + 4; j++) for (let i = ci - 4; i <= ci + 4; i++) {
    if (i < 0 || j < 0 || i >= N || j >= N) continue;
    const k = j * N + i, d = dist2(-HALF + i * CELL, -HALF + j * CELL, p.x, p.z);
    if (d < ROADD[k]) { ROADD[k] = d; ROADH[k] = p.y; }
  }
}
for (let k = 0; k < N * N; k++) if (ROADD[k] < 15) HG[k] = lerp(HG[k], ROADH[k] - 0.15, 1 - smooth(4.5, 14, ROADD[k]));
const getH = gridH;
function getGround(x, z) { return Math.max(getH(x, z), WATER); }
function roadDist(x, z) { const i = clamp(Math.round((x + HALF) / CELL), 0, N - 1), j = clamp(Math.round((z + HALF) / CELL), 0, N - 1); return ROADD[j * N + i]; }

// Normals + colors per grid point
const NRM = new Float32Array(N * N * 3), COL = new Float32Array(N * N * 3);
const FIELD = { x0: -470, x1: -290, z0: -380, z1: -170 };
{
  const c = new THREE.Color(), tmp = new THREE.Color();
  const grassA = new THREE.Color(0.30, 0.42, 0.17), grassB = new THREE.Color(0.50, 0.49, 0.25), grassC = new THREE.Color(0.22, 0.34, 0.15);
  const sand = new THREE.Color(0.70, 0.63, 0.46), rock = new THREE.Color(0.43, 0.41, 0.38), rock2 = new THREE.Color(0.33, 0.31, 0.29), snow = new THREE.Color(0.93, 0.95, 0.98);
  const dirt = new THREE.Color(0.44, 0.36, 0.26), soil = new THREE.Color(0.36, 0.27, 0.18), crop = new THREE.Color(0.55, 0.55, 0.22), scorch = new THREE.Color(0.17, 0.15, 0.14);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, x = -HALF + i * CELL, z = -HALF + j * CELL;
    const hl = HG[j * N + Math.max(0, i - 1)], hr = HG[j * N + Math.min(N - 1, i + 1)], hd = HG[Math.max(0, j - 1) * N + i], hu = HG[Math.min(N - 1, j + 1) * N + i];
    let nx = hl - hr, ny = 2 * CELL, nz = hd - hu; const il = 1 / Math.hypot(nx, ny, nz); nx *= il; ny *= il; nz *= il;
    NRM[k * 3] = nx; NRM[k * 3 + 1] = ny; NRM[k * 3 + 2] = nz;
    const h = HG[k], slope = 1 - ny, n1 = fbm(x * 0.02, z * 0.02, 2), n2 = vnoise(x * 0.15, z * 0.15);
    c.copy(grassA).lerp(grassB, smooth(0.42, 0.68, fbm(x * 0.004 + 5, z * 0.004, 3)));
    c.lerp(grassC, smooth(0.5, 0.75, n1) * 0.7);
    c.lerp(sand, 1 - smooth(WATER + 0.6, WATER + 2.6, h));
    c.lerp(tmp.copy(rock).lerp(rock2, n2), smooth(0.16, 0.34, slope) * 0.95);
    c.lerp(rock, smooth(95, 150, h) * 0.7);
    c.lerp(snow, smooth(170, 205, h + n2 * 18) * (1 - smooth(0.32, 0.5, slope) * 0.8));
    const rd = ROADD[k]; c.lerp(dirt, (1 - smooth(4, 9, rd)) * 0.85);
    const dv = dist2(x, z, 0, 0); if (dv < 95) c.lerp(dirt, (1 - smooth(40, 95, dv)) * 0.35 * (0.6 + n2 * 0.6));
    if (x > FIELD.x0 && x < FIELD.x1 && z > FIELD.z0 && z < FIELD.z1 && dist2(x, z, SITE.farm.x, SITE.farm.z) > 34 && rd > 7) {
      const stripe = Math.sin(x * 0.9) > 0; const blk = ((Math.floor((x - FIELD.x0) / 45) + Math.floor((z - FIELD.z0) / 55)) & 1);
      c.copy(stripe ? (blk ? crop : grassC) : soil).lerp(soil, n2 * 0.3);
    }
    const dp = dist2(x, z, SITE.peak.x, SITE.peak.z); if (dp < 40) c.lerp(scorch, (1 - smooth(8, 40, dp)) * 0.7);
    const dc = dist2(x, z, SITE.crash.x, SITE.crash.z + 10); if (dc < 26) c.lerp(scorch, (1 - smooth(4, 26, dc)) * 0.75);
    const sv = 0.9 + n2 * 0.2; COL[k * 3] = c.r * sv; COL[k * 3 + 1] = c.g * sv; COL[k * 3 + 2] = c.b * sv;
  }
}

// Ground detail texture
const detailTex = canvasTex(256, 256, (g, w, h) => {
  const img = g.createImageData(w, h), r = rng(3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const n = 0.55 * vnoise(x / 9, y / 9) + 0.3 * vnoise(x / 3.3 + 40, y / 3.3) + 0.15 * r();
    const v = 175 + n * 80, i = (y * w + x) * 4; img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v * 0.96; img.data[i + 3] = 255;
  }
  // wrap-safe: blur edges by mirroring isn't needed for noise at this scale
  g.putImageData(img, 0, 0);
}, true);
const terrainMat = new THREE.MeshLambertMaterial({ vertexColors: true, map: detailTex });

// Chunks with 3 LODs + skirts
const NCH = 8, SEG = 50, LODSTEP = [1, 2, 5];
const chunks = [];
function buildChunkGeo(cx, cz, step) {
  const s = SEG / step, n = s + 3, cnt = n * n;
  const pos = new Float32Array(cnt * 3), nor = new Float32Array(cnt * 3), col = new Float32Array(cnt * 3), uv = new Float32Array(cnt * 2);
  let v = 0;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++, v++) {
    const gi = clamp(i - 1, 0, s), gj = clamp(j - 1, 0, s), skirt = (i === 0 || j === 0 || i === n - 1 || j === n - 1);
    const X = cx * SEG + gi * step, Z = cz * SEG + gj * step, k = Z * N + X;
    const wx = -HALF + X * CELL, wz = -HALF + Z * CELL;
    pos[v * 3] = wx; pos[v * 3 + 1] = HG[k] - (skirt ? 6 : 0); pos[v * 3 + 2] = wz;
    nor[v * 3] = NRM[k * 3]; nor[v * 3 + 1] = NRM[k * 3 + 1]; nor[v * 3 + 2] = NRM[k * 3 + 2];
    col[v * 3] = COL[k * 3]; col[v * 3 + 1] = COL[k * 3 + 1]; col[v * 3 + 2] = COL[k * 3 + 2];
    uv[v * 2] = wx / 7; uv[v * 2 + 1] = wz / 7;
  }
  const idx = new (cnt > 65535 ? Uint32Array : Uint16Array)((n - 1) * (n - 1) * 6); let q = 0;
  for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) {
    const a = j * n + i, b = a + 1, c = a + n, d = c + 1;
    idx[q++] = a; idx[q++] = c; idx[q++] = b; idx[q++] = b; idx[q++] = c; idx[q++] = d;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingSphere(); return g;
}
for (let cz = 0; cz < NCH; cz++) for (let cx = 0; cx < NCH; cx++) {
  const geos = LODSTEP.map(st => buildChunkGeo(cx, cz, st));
  const mesh = new THREE.Mesh(geos[2], terrainMat); mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; mesh.updateMatrix();
  scene.add(mesh);
  const centerX = -HALF + (cx + 0.5) * SEG * CELL, centerZ = -HALF + (cz + 0.5) * SEG * CELL;
  chunks.push({ cx, cz, x: centerX, z: centerZ, mesh, geos, lod: 2, veg: [] });
}

// Water
const waterTex = canvasTex(128, 128, (g, w, h) => {
  const img = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const n = vnoise(x / 6, y / 14) * 0.6 + vnoise(x / 2.5 + 9, y / 5) * 0.4; const v = 200 + n * 55, i = (y * w + x) * 4; img.data[i] = v; img.data[i + 1] = v; img.data[i + 2] = v; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
}, true);

const waterMat = new THREE.MeshPhongMaterial({ color: 0x2c6478, specular: 0xbfd6e0, shininess: 70, transparent: true, opacity: 0.82, map: waterTex, depthWrite: false });
// water only where the terrain dips below the waterline (25 m tiles merged into one mesh)
const water = (() => {
  const T = 25, P = [], U = []; let tiles = 0;
  for (let tz = -HALF; tz < HALF; tz += T) for (let tx = -HALF; tx < HALF; tx += T) {
    let low = false; for (let z = tz - 4; z <= tz + T + 4 && !low; z += 4) for (let x = tx - 4; x <= tx + T + 4; x += 4) if (getH(x, z) < WATER + 0.3) { low = true; break; }
    if (!low) continue; tiles++;
    P.push(tx, 0, tz, tx, 0, tz + T, tx + T, 0, tz, tx + T, 0, tz, tx, 0, tz + T, tx + T, 0, tz + T);
    U.push(tx / 18, tz / 18, tx / 18, (tz + T) / 18, (tx + T) / 18, tz / 18, (tx + T) / 18, tz / 18, tx / 18, (tz + T) / 18, (tx + T) / 18, (tz + T) / 18);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, waterMat); m.position.y = WATER; m.renderOrder = 1; m.userData.tiles = tiles; scene.add(m); return m;
})();
// Road ribbons (one merged mesh)
const roadTex = canvasTex(64, 256, (g, w, h) => {
  const img = g.createImageData(w, h), r = rng(5);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const v = 62 + r() * 26 + vnoise(x / 4, y / 4) * 18, i = (y * w + x) * 4; img.data[i] = v; img.data[i + 1] = v * 0.98; img.data[i + 2] = v * 0.94; img.data[i + 3] = 255; }
  g.putImageData(img, 0, 0);
  g.fillStyle = 'rgba(230,225,210,0.55)'; g.fillRect(3, 0, 2, h); g.fillRect(w - 5, 0, 2, h);
  g.fillStyle = 'rgba(240,190,60,0.8)'; for (let y = 0; y < h; y += 64) g.fillRect(w / 2 - 1, y, 2, 34);
  const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(90,72,50,0.9)'); gr.addColorStop(0.06, 'rgba(90,72,50,0)'); gr.addColorStop(0.94, 'rgba(90,72,50,0)'); gr.addColorStop(1, 'rgba(90,72,50,0.9)');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
}, true);
{
  const P = [], U = [], I = []; let base = 0;
  for (const r of ROADS) {
    const pts = r.pts, W = 3.6; let acc = 0;
    for (let i = 0; i < pts.length; i++) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
      let tx = b.x - a.x, tz = b.z - a.z; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      const px = -tz, pz = tx; if (i > 0) acc += Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
      for (const sd of [-1, 1]) { const x = pts[i].x + px * W * sd, z = pts[i].z + pz * W * sd; P.push(x, Math.max(getH(x, z), getH(pts[i].x, pts[i].z)) + 0.07, z); U.push(sd < 0 ? 0 : 1, acc / 9); }
      if (i > 0) { const q = base + (i - 1) * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    }
    base += pts.length * 2;
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: roadTex, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.receiveShadow = true; scene.add(m);
}

// =====================================================================
// COLLIDERS (spatial hash)
// =====================================================================
const CG = 16, colGrid = new Map();
function colKey(i, j) { return i * 1000 + j; }
function addCircle(x, z, r, top) { const c = { t: 0, x, z, r, top: top || 99 }; const i = Math.floor(x / CG), j = Math.floor(z / CG); const k = colKey(i, j); if (!colGrid.has(k)) colGrid.set(k, []); colGrid.get(k).push(c); return c; }
function addBox(x, z, hw, hd, rot, top) {
  const c = { t: 1, x, z, hw, hd, cos: Math.cos(rot || 0), sin: Math.sin(rot || 0), top: top || 99 };
  const rad = Math.hypot(hw, hd), i0 = Math.floor((x - rad) / CG), i1 = Math.floor((x + rad) / CG), j0 = Math.floor((z - rad) / CG), j1 = Math.floor((z + rad) / CG);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = colKey(i, j); if (!colGrid.has(k)) colGrid.set(k, []); colGrid.get(k).push(c); }
  return c;
}
const _push = { x: 0, z: 0, hit: false };
// resolves a circle (x,z,r) against static colliders; returns push vector in _push
function collide(x, z, r, y) {
  _push.x = 0; _push.z = 0; _push.hit = false;
  const i0 = Math.floor((x - r) / CG), i1 = Math.floor((x + r) / CG), j0 = Math.floor((z - r) / CG), j1 = Math.floor((z + r) / CG);
  for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
    const list = colGrid.get(colKey(i, j)); if (!list) continue;
    for (let n = 0; n < list.length; n++) {
      const c = list[n]; if (y !== undefined && y > c.top) continue;
      const px = x + _push.x, pz = z + _push.z;
      if (c.t === 0) { const dx = px - c.x, dz = pz - c.z, d = Math.hypot(dx, dz), m = c.r + r; if (d < m && d > 1e-4) { _push.x += dx / d * (m - d); _push.z += dz / d * (m - d); _push.hit = true; } }
      else {
        const dx = px - c.x, dz = pz - c.z, lx = dx * c.cos - dz * c.sin, lz = dx * c.sin + dz * c.cos;
        const qx = clamp(lx, -c.hw, c.hw), qz = clamp(lz, -c.hd, c.hd); let ex = lx - qx, ez = lz - qz, d = Math.hypot(ex, ez);
        if (d < r) {
          let ox, oz;
          if (d > 1e-4) { ox = ex / d * (r - d); oz = ez / d * (r - d); }
          else { const ax = c.hw - Math.abs(lx), az = c.hd - Math.abs(lz); if (ax < az) { ox = Math.sign(lx || 1) * (ax + r); oz = 0; } else { ox = 0; oz = Math.sign(lz || 1) * (az + r); } }
          _push.x += ox * c.cos + oz * c.sin; _push.z += -ox * c.sin + oz * c.cos; _push.hit = true;
        }
      }
    }
  }
  return _push;
}

// =====================================================================
// GEOMETRY MERGER (vertex colors) — one draw call per site
// =====================================================================
const _m4 = new THREE.Matrix4(), _q4 = new THREE.Quaternion(), _e4 = new THREE.Euler(), _v4 = new THREE.Vector3(), _s4 = new THREE.Vector3();
const G = {
  box: new THREE.BoxGeometry(1, 1, 1), cyl6: new THREE.CylinderGeometry(1, 1, 1, 6), cyl10: new THREE.CylinderGeometry(1, 1, 1, 12), cyl16: new THREE.CylinderGeometry(1, 1, 1, 18),
  cone4: new THREE.ConeGeometry(1, 1, 4), cone8: new THREE.ConeGeometry(1, 1, 8), sph: new THREE.SphereGeometry(1, 12, 8), hemi: new THREE.SphereGeometry(1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2),
  ico: new THREE.IcosahedronGeometry(1, 0), dode: new THREE.DodecahedronGeometry(1, 0), torus: new THREE.TorusGeometry(1, 0.08, 6, 24),
};
{ // gable roof prism: unit footprint, apex at y=1
  const g = new THREE.BufferGeometry();
  const p = [-.5, 0, -.5, .5, 0, -.5, 0, 1, -.5, -.5, 0, .5, 0, 1, .5, .5, 0, .5,
    -.5, 0, -.5, 0, 1, -.5, 0, 1, .5, -.5, 0, -.5, 0, 1, .5, -.5, 0, .5,
    .5, 0, -.5, .5, 0, .5, 0, 1, .5, .5, 0, -.5, 0, 1, .5, 0, 1, -.5];
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.computeVertexNormals(); G.roof = g;
}
class Merger {
  constructor() { this.parts = []; this.col = new THREE.Color(); }
  add(geo, x, y, z, sx, sy, sz, color, rx, ry, rz) {
    _e4.set(rx || 0, ry || 0, rz || 0); _q4.setFromEuler(_e4); _m4.compose(_v4.set(x, y, z), _q4, _s4.set(sx, sy, sz));
    const g = (geo.index ? geo.toNonIndexed() : geo.clone()); g.applyMatrix4(_m4);
    const n = g.attributes.position.count, c = new Float32Array(n * 3); this.col.set(color);
    for (let i = 0; i < n; i++) { c[i * 3] = this.col.r; c[i * 3 + 1] = this.col.g; c[i * 3 + 2] = this.col.b; }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); this.parts.push(g); return this;
  }
  box(x, y, z, w, h, d, color, ry) { return this.add(G.box, x, y + h / 2, z, w, h, d, color, 0, ry); }
  geo() { let n = 0; for (const g of this.parts) n += g.attributes.position.count;
    const P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
    for (const g of this.parts) { P.set(g.attributes.position.array, o * 3); Nn.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); geo.computeBoundingSphere(); this.parts = []; return geo; }
  build(mat, shadows) {
    let n = 0; for (const g of this.parts) n += g.attributes.position.count;
    const P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
    for (const g of this.parts) { P.set(g.attributes.position.array, o * 3); Nn.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; g.dispose(); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
    geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, mat); m.castShadow = shadows !== false; m.receiveShadow = true; m.matrixAutoUpdate = false; scene.add(m); this.parts = []; return m;
  }
}
const propMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const glowMat = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true });
// Rotated local helpers: place an object at (x,z) with rotation ry, offset (lx,lz) in its local frame
function loc(x, z, ry, lx, lz) { const c = Math.cos(ry), s = Math.sin(ry); return [x + lx * c + lz * s, z - lx * s + lz * c]; }

const WALLS = [0xe9dfcc, 0xd9c7a4, 0xc9d3d8, 0xe4cfb6, 0xb9c4b0, 0xf0ece4, 0xcfb79a];
const ROOFS = [0x8f4634, 0xa1553b, 0x5f6670, 0x6e3c2e, 0x4c5a63];
function house(M, GM, x, z, ry, w, d, h, wall, roof, flat, rnd) {
  const y = getH(x, z) - 0.3;
  M.add(G.box, x, y + 0.25, z, w + 0.4, 0.5, d + 0.4, 0x6f6a62, 0, ry);                 // foundation
  M.add(G.box, x, y + h / 2 + 0.3, z, w, h, d, wall, 0, ry);
  if (flat) {
    M.add(G.box, x, y + h + 0.45, z, w + 0.3, 0.3, d + 0.3, 0x8b8b86, 0, ry);
    const [sx, sz] = loc(x, z, ry, w * 0.18, 0); M.add(G.box, sx, y + h + 1.0, sz, w * 0.45, 0.08, d * 0.6, 0x1c2a44, -0.35, ry); // solar panel
    const [ax, az] = loc(x, z, ry, -w * 0.32, d * 0.25); M.add(G.cyl6, ax, y + h + 2.0, az, 0.05, 3, 0.05, 0x999999, 0, ry);
  } else {
    const rh = Math.min(w, d) * 0.42; if (w > d) M.add(G.roof, x, y + h + 0.3, z, d + 0.7, rh, w + 0.8, roof, 0, ry + Math.PI / 2); else M.add(G.roof, x, y + h + 0.3, z, w + 0.8, rh, d + 0.7, roof, 0, ry);
    const [cx2, cz2] = loc(x, z, ry, w * 0.25, d * 0.2); M.add(G.box, cx2, y + h + 1.2, cz2, 0.6, 1.6, 0.6, 0x7a6e66, 0, ry); // chimney
  }
  // door + windows on front (+z local)
  const [dx, dz] = loc(x, z, ry, -w * 0.22, d / 2 + 0.02); M.add(G.box, dx, y + 1.35, dz, 1.0, 2.0, 0.12, 0x4a3426, 0, ry);
  const floors = h > 4.6 ? 2 : 1;
  for (let f = 0; f < floors; f++) for (const wx of [0.15, 0.36]) {
    const lit = rnd() < 0.35, [px, pz] = loc(x, z, ry, w * wx * (f ? 1.6 : 1) - (f ? w * 0.3 : 0), d / 2 + 0.03);
    (lit ? GM : M).add(G.box, px, y + 1.9 + f * 2.4, pz, 1.0, 1.0, 0.1, lit ? 0xffd27a : 0x23344a, 0, ry);
  }
  for (const side of [-1, 1]) { const [px, pz] = loc(x, z, ry, side * (w / 2 + 0.03), 0); M.add(G.box, px, y + 1.9, pz, 0.1, 1.0, 1.0, 0x23344a, 0, ry); }
  addBox(x, z, w / 2 + 0.2, d / 2 + 0.2, ry, y + h + 3);
}

// =====================================================================
// SITES
// =====================================================================
const anim = { turbines: [], dishes: [], beacons: [] };
let towerBeacon = null, towerLight = null;
const VH = FLATS[0].h;
{ // ---------- VILLAGE ----------
  const M = new Merger(), GM = new Merger(), r = rng(21);
  // plaza
  M.add(G.cyl16, 0, VH + 0.02, 0, 15, 0.3, 15, 0x9b9488); M.add(G.cyl16, 0, VH + 0.1, 0, 3.2, 0.7, 3.2, 0x7f7a70);
  M.add(G.cyl16, 0, VH + 0.5, 0, 2.6, 0.2, 2.6, 0x3d7c92); // fountain water
  M.add(G.cyl6, 0, VH + 1.3, 0, 0.35, 1.8, 0.35, 0x8d877c); addCircle(0, 0, 3.4, VH + 1.5);
  // houses along the two streets
  const slots = [];
  for (const s of [-1, 1]) for (const p of [24, 40, 56, 72]) { slots.push([p * s, 13, 0], [p * s, -13, Math.PI]); slots.push([13, p * s, Math.PI / 2], [-13, p * s, -Math.PI / 2]); }
  for (const [x, z, ry] of slots) {
    if (x < -20 && x > -42 && z > 0 && z < 20) continue; // garage area
    if ((Math.abs(x - 18) < 8 && Math.abs(z + 22) < 8)) continue;
    const w = 7 + r() * 3, d = 6 + r() * 2.5, h = 3.2 + (r() < 0.35 ? 2.6 : 0) + r() * 0.8;
    house(M, GM, x + (r() - 0.5) * 2, z + (r() - 0.5) * 2, ry, w, d, h, WALLS[(r() * WALLS.length) | 0], ROOFS[(r() * ROOFS.length) | 0], r() < 0.3, r);
  }
  // Lia's garage (oficina)
  { const x = -31, z = 27, y = getH(x, z) - 0.2, ry = 0;
    M.box(x, y, z, 16, 0.3, 13, 0x6c6862);
    M.box(x - 7.8, y, z, 0.4, 6.5, 12.6, 0x8a9096); M.box(x + 7.8, y, z, 0.4, 6.5, 12.6, 0x8a9096); M.box(x, y, z + 6.3, 16, 6.5, 0.4, 0x8a9096);
    M.add(G.box, x, y + 6.7, z, 16.8, 0.5, 13.6, 0x5a626b); M.box(x, y + 5.2, z - 6.4, 16, 1.3, 0.25, 0xe86a26);
    M.box(x - 5, y + 5.35, z - 6.55, 6, 0.9, 0.1, 0xfff2d9);
    for (let i = 0; i < 4; i++) M.add(G.cyl10, x + 6.4, y + 0.3 + i * 0.4, z + 4.5, 0.5, 0.35, 0.5, 0x1b1b1d, Math.PI / 2 * 0, 0);
    for (let i = 0; i < 3; i++) M.add(G.cyl10, x - 6.2 + i * 1.1, y + 0.6, z + 5, 0.45, 1.2, 0.45, [0x2f5f8a, 0xb5402a, 0x3e7a3a][i]);
    M.box(x + 5.5, y, z - 1, 2.4, 1.0, 1.2, 0x6b4a2f); addBox(x + 5.5, z - 1, 1.3, 0.7, 0, y + 1.3); addCircle(x + 6.4, z + 4.5, 0.6, y + 2); M.box(x + 5.5, y + 1.0, z - 1, 2.6, 0.12, 1.4, 0x4a4a4a);
    addBox(x - 7.8, z, 0.4, 6.4, 0, y + 7); addBox(x + 7.8, z, 0.4, 6.4, 0, y + 7); addBox(x, z + 6.3, 8, 0.4, 0, y + 7);
  }
  // comm tower (dead until the end)
  { const x = 18, z = -22, y = getH(x, z) - 0.2, H = 30;
    M.box(x, y, z, 5, 0.6, 5, 0x6f6a62);
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M.add(G.box, x + a * 1.15, y + H / 2, z + b * 1.15, 0.22, H, 0.22, 0x9aa0a6, b * 0.06, 0, -a * 0.06);
    for (let k = 3; k < H; k += 3.2) { const s = 2.6 * (1 - k / H * 0.75); M.add(G.box, x, y + k, z + s / 2 - 0.05, s, 0.12, 0.12, 0x9aa0a6); M.add(G.box, x, y + k, z - s / 2 + 0.05, s, 0.12, 0.12, 0x9aa0a6); M.add(G.box, x + s / 2 - 0.05, y + k, z, 0.12, 0.12, s, 0x9aa0a6); M.add(G.box, x - s / 2 + 0.05, y + k, z, 0.12, 0.12, s, 0x9aa0a6); }
    M.add(G.hemi, x + 0.8, y + H - 5, z, 1.8, 0.7, 1.8, 0xdfe3e6, 0, 0, Math.PI / 2);
    M.add(G.cyl6, x, y + H + 2, z, 0.08, 4, 0.08, 0xcccccc);
    M.box(x + 1.6, y, z + 1.6, 1.8, 1.8, 1.2, 0x556070);
    addBox(x, z, 2.6, 2.6, 0, y + H);
    const bm = new THREE.MeshBasicMaterial({ color: 0x441a14 }); towerBeacon = new THREE.Mesh(G.sph, bm); towerBeacon.scale.setScalar(0.55); towerBeacon.position.set(x, y + H + 4.2, z); scene.add(towerBeacon);
    towerLight = new THREE.Sprite(new THREE.SpriteMaterial({ map: null, color: 0xff5533, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    towerLight.position.copy(towerBeacon.position); towerLight.scale.set(14, 14, 1); scene.add(towerLight);
    SITE.tower = { x, z, y };
  }
  // market stalls
  for (let i = 0; i < 4; i++) { const a = -0.6 + i * 0.42, x = Math.cos(a) * 20 - 2, z = Math.sin(a) * 20 + 14; const y = getH(x, z) - 0.1, ry = -a - Math.PI / 2;
    M.box(x, y, z, 3, 0.9, 1.6, 0x7a5a3a, ry); for (const [lx, lz] of [[-1.4, -0.7], [1.4, -0.7], [-1.4, 0.7], [1.4, 0.7]]) { const [px, pz] = loc(x, z, ry, lx, lz); M.add(G.box, px, y + 1.25, pz, 0.08, 2.5, 0.08, 0x5b4632); }
    M.add(G.roof, x, y + 2.5, z, 3.4, 0.6, 2.0, [0xc0392b, 0x2e86c1, 0xd4ac0d, 0x239b56][i], 0, ry + Math.PI / 2);
    for (let k = 0; k < 3; k++) { const [px, pz] = loc(x, z, ry, -0.9 + k * 0.9, 0); M.add(G.sph, px, y + 1.05, pz, 0.28, 0.2, 0.28, [0xe67e22, 0x7dcea0, 0xc0392b][k]); }
    addBox(x, z, 1.6, 0.9, ry, y + 3);
  }
  // water tower, domes, lamps, fences, crates
  { const x = 46, z = 44, y = getH(x, z); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M.add(G.box, x + a * 1.6, y + 4, z + b * 1.6, 0.25, 8, 0.25, 0x6d5a48); M.add(G.cyl10, x, y + 9.5, z, 2.6, 3.2, 2.6, 0x8c7764); M.add(G.cone8, x, y + 11.8, z, 2.9, 1.4, 2.9, 0x5b4d40); addBox(x, z, 2, 2, 0, y + 13); }
  for (const [x, z, s] of [[-58, -46, 6], [-70, -32, 4.5], [62, -52, 5.5]]) { const y = getH(x, z) - 0.3; M.add(G.hemi, x, y, z, s, s * 0.8, s, 0xe7ebee); M.add(G.box, x, y + 1.1, z + s - 0.3, 1.6, 2.2, 1.4, 0x9aa3ad); M.add(G.torus, x, y + 0.4, z, s, s, s * 1.4, 0x77808a, Math.PI / 2); GM.add(G.box, x, y + s * 0.55, z + s * 0.75, 1.4, 0.35, 0.1, 0x7fe1ff); addCircle(x, z, s, y + s); }
  for (const r2 of ROADS.slice(0, 5)) for (let i = 6; i < r2.pts.length; i += 14) { const p = r2.pts[i]; if (dist2(p.x, p.z, 0, 0) > 95) continue; const x = p.x + 5, z = p.z + 5, y = getH(x, z); M.add(G.cyl6, x, y + 2.3, z, 0.07, 4.6, 0.07, 0x3a3f45); GM.add(G.box, x, y + 4.6, z, 0.4, 0.2, 0.4, 0xffe3a0); addCircle(x, z, 0.2, y + 5); }
  for (let i = 0; i < 40; i++) { const a = r() * Math.PI * 2, rr = 26 + r() * 60, x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (roadDist(x, z) < 6) continue; const y = getH(x, z); const big = r() < 0.5; M.box(x, y, z, big ? 1.1 : 0.8, big ? 1.1 : 0.8, big ? 1.1 : 0.8, [0x8a6a44, 0x6f5638, 0x4e6b7a][(r() * 3) | 0], r() * 3); addCircle(x, z, 0.7, y + 1.2); }
  for (let a = 0; a < Math.PI * 2; a += 0.035) { if (Math.abs(Math.sin(a * 2)) < 0.12) continue; const rr = 92, x = Math.cos(a) * rr, z = Math.sin(a) * rr; if (roadDist(x, z) < 7) continue; const y = getH(x, z); M.add(G.box, x, y + 0.6, z, 0.15, 1.2, 0.15, 0x6b5238); M.add(G.box, x, y + 0.85, z, 0.08, 0.1, 3.3, 0x7d6243, 0, -a); addBox(x, z, 0.25, 1.7, -a, y + 1.4); }
  M.build(propMat); GM.build(glowMat, false);
}
{ // ---------- FARM ----------
  const M = new Merger(), GM = new Merger(), r = rng(31); const fx = SITE.farm.x, fz = SITE.farm.z;
  house(M, GM, fx + 10, fz + 8, 0.3, 10, 8, 5.4, 0xefe6d2, 0x8f3a2a, false, r);
  { const x = fx - 14, z = fz + 14, y = getH(x, z) - 0.2, ry = 0.3; M.add(G.box, x, y + 4, z, 12, 8, 17, 0x9b2f22, 0, ry); M.add(G.roof, x, y + 8, z, 13, 4.5, 18, 0x4b4b4b, 0, ry); const [dx, dz] = loc(x, z, ry, 0, 8.6); M.add(G.box, dx, y + 2.6, dz, 5, 5.2, 0.15, 0xf1e8dc, 0, ry); M.add(G.box, dx, y + 2.6, dz, 4.4, 4.6, 0.2, 0x7a2419, 0, ry); addBox(x, z, 6.1, 8.6, ry, y + 12); }
  for (let i = 0; i < 2; i++) { const x = fx - 26 + i * 6, z = fz - 2, y = getH(x, z); M.add(G.cyl16, x, y + 6, z, 2.4, 12, 2.4, 0xb8bcc0); M.add(G.hemi, x, y + 12, z, 2.4, 1.6, 2.4, 0x8e949a); addCircle(x, z, 2.5, y + 13); }
  for (let i = 0; i < 26; i++) { const x = FIELD.x0 + 10 + r() * (FIELD.x1 - FIELD.x0 - 20), z = FIELD.z0 + 10 + r() * (FIELD.z1 - FIELD.z0 - 20); if (dist2(x, z, fx, fz) < 36 || roadDist(x, z) < 7) continue; const y = getH(x, z); M.add(G.cyl10, x, y + 0.75, z, 0.75, 1.3, 0.75, 0xd8c07a, Math.PI / 2, r() * 3); addCircle(x, z, 0.9, y + 1.5); }
  for (let x = FIELD.x0; x <= FIELD.x1; x += 3.2) for (const z of [FIELD.z0, FIELD.z1]) { if (roadDist(x, z) < 7) continue; const y = getH(x, z); M.add(G.box, x, y + 0.55, z, 0.14, 1.1, 0.14, 0x6b5238); M.add(G.box, x + 1.6, y + 0.8, z, 3.2, 0.09, 0.07, 0x86684a); addBox(x + 1.6, z, 1.7, 0.25, 0, y + 1.3); }
  for (let z = FIELD.z0; z <= FIELD.z1; z += 3.2) for (const x of [FIELD.x0, FIELD.x1]) { if (roadDist(x, z) < 7) continue; const y = getH(x, z); M.add(G.box, x, y + 0.55, z, 0.14, 1.1, 0.14, 0x6b5238); M.add(G.box, x, y + 0.8, z + 1.6, 0.07, 0.09, 3.2, 0x86684a); addBox(x, z + 1.6, 0.25, 1.7, 0, y + 1.3); }
  { const x = fx + 18, z = fz - 12, y = getH(x, z); M.box(x, y + 0.6, z, 1.8, 1.4, 3.0, 0x2f7d3a); M.box(x, y + 2, z - 0.4, 1.5, 1.2, 1.4, 0x2f7d3a); for (const [a, b, s] of [[-1, 1, 0.9], [1, 1, 0.9], [-1, -1, 0.55], [1, -1, 0.55]]) M.add(G.cyl10, x + a * 1.05, y + s, z + b * 0.9, s, 0.45, s, 0x1d1d1d, 0, 0, Math.PI / 2); addBox(x, z, 1.4, 1.8, 0, y + 3); }
  const turbMat = new THREE.MeshLambertMaterial({ color: 0xf2f2f2 });
  for (let i = 0; i < 4; i++) { const x = FIELD.x0 - 40 - (i % 2) * 30, z = FIELD.z0 + 30 + i * 52, y = getH(x, z); M.add(G.cyl10, x, y + 14, z, 0.45, 28, 0.6, 0xeeeeee); M.add(G.box, x, y + 28.3, z, 1.0, 1.0, 2.4, 0xe0e0e0); addCircle(x, z, 0.8, y + 30);
    const rot = new THREE.Group(); rot.position.set(x, y + 28.3, z + 1.3); for (let k = 0; k < 3; k++) { const b = new THREE.Mesh(G.box, turbMat); b.scale.set(0.5, 12, 0.12); b.position.y = 6; const arm = new THREE.Group(); arm.rotation.z = k * Math.PI * 2 / 3; arm.add(b); rot.add(arm); } rot.rotation.y = 0.2; scene.add(rot); anim.turbines.push(rot); }
  M.build(propMat); GM.build(glowMat, false);
}
{ // ---------- SCRAPYARD ----------
  const M = new Merger(), r = rng(41); const sx = SITE.scrap.x, sz = SITE.scrap.z;
  const rust = [0x7a4a2c, 0x6b5a4a, 0x8c5a3a, 0x5a5f63, 0x4a3b30];
  for (let i = 0; i < 9; i++) { const a = r() * Math.PI * 2, rr = 12 + r() * 30, x = sx + Math.cos(a) * rr, z = sz + Math.sin(a) * rr, y = getH(x, z) - 0.8, ry = r() * 6;
    M.add(G.box, x, y + 1.6, z, 4 + r() * 3, 2.6, 9 + r() * 6, rust[i % 5], r() * 0.3, ry, r() * 0.5 - 0.25); M.add(G.cone8, ...loc(x, z, ry, 0, 8).slice(0, 1), y + 1.6, loc(x, z, ry, 0, 8)[1], 1.6, 4, 1.4, rust[(i + 2) % 5], Math.PI / 2, ry); addCircle(x, z, 3.8, y + 4); }
  for (let i = 0; i < 12; i++) { const x = sx - 40 + (i % 4) * 6.4, z = sz + 36 + Math.floor(i / 4) * 0, y = getH(x, z); const lv = Math.floor(i / 4); M.box(x, y + lv * 2.6, z + (lv ? 0.5 : 0), 6.1, 2.6, 2.5, [0x2e6b8f, 0xb24a2a, 0x3f7d4a, 0xc49a2e][i % 4]); }
  addBox(sx - 30.4, sz + 36, 12.4, 1.4, 0, getH(sx - 30, sz + 36) + 8);
  { const x = sx + 30, z = sz + 18, y = getH(x, z); M.box(x, y, z, 1.2, 22, 1.2, 0xd8a21e); M.add(G.box, x - 7, y + 22.4, z, 18, 0.9, 0.9, 0xd8a21e); M.add(G.box, x - 15, y + 17, z, 0.08, 10, 0.08, 0x333333); M.box(x - 15, y + 11, z, 2.2, 0.8, 2.2, 0x333333); addCircle(x, z, 1, y + 23); }
  for (let i = 0; i < 6; i++) { const x = sx + (r() - 0.5) * 60, z = sz + (r() - 0.5) * 50, y = getH(x, z); for (let k = 0; k < 4; k++) M.add(G.cyl10, x, y + 0.2 + k * 0.38, z, 0.55, 0.35, 0.55, 0x1a1a1a); addCircle(x, z, 0.7, y + 2); }
  for (let a = 0; a < Math.PI * 2; a += 0.05) { const x = sx + Math.cos(a) * 58, z = sz + Math.sin(a) * 50; if (roadDist(x, z) < 8) continue; const y = getH(x, z); M.add(G.box, x, y + 1.1, z, 0.1, 2.2, 0.1, 0x6f6f6f); M.add(G.box, x, y + 1.1, z, 0.03, 2.0, 2.8, 0x8f9499, 0, -a); addBox(x, z, 0.25, 1.5, -a, y + 2.4); }
  M.build(propMat);
}
{ // ---------- OBSERVATORY + ANTENNAS ----------
  const M = new Merger(), GM = new Merger(); const ox = SITE.obs.x, oz = SITE.obs.z, y = getH(ox, oz) - 0.2;
  M.add(G.cyl16, ox, y + 3, oz, 6, 6, 6, 0xe8e4dc); M.add(G.hemi, ox, y + 6, oz, 6.2, 6.2, 6.2, 0xf4f6f8); M.add(G.box, ox, y + 8.5, oz + 0, 1.4, 5, 12.6, 0x2a3442, 0, 0.6, 0);
  M.box(ox + 7, y, oz - 5, 6, 3.4, 5, 0xd6d2c8); GM.add(G.box, ox + 7, y + 2, oz - 2.45, 2, 0.9, 0.1, 0xffd27a); addCircle(ox, oz, 6.4, y + 13); addBox(ox + 7, oz - 5, 3, 2.5, 0, y + 4);
  const dishMat = new THREE.MeshLambertMaterial({ color: 0xe9edf0, side: THREE.DoubleSide });
  for (const [dx, dz] of [[-12, 4], [-9, -10], [10, 9]]) { const x = ox + dx, z = oz + dz, yy = getH(x, z); M.add(G.cyl6, x, yy + 2.2, z, 0.25, 4.4, 0.25, 0x888f96); addCircle(x, z, 0.6, yy + 8);
    const d = new THREE.Mesh(new THREE.SphereGeometry(3, 14, 6, 0, Math.PI * 2, 0, 0.9), dishMat); d.position.set(x, yy + 4.6, z); d.rotation.x = -1.0; const gpd = new THREE.Group(); gpd.position.copy(d.position); d.position.set(0, 0, 0); gpd.add(d); scene.add(gpd); anim.dishes.push(gpd); }
  for (const a of ANTENNAS) { const yy = getH(a.x, a.z) - 0.2; M.box(a.x, yy, a.z, 3, 0.4, 3, 0x6f6a62); for (const [p, q] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) M.add(G.box, a.x + p * 0.5, yy + 6, a.z + q * 0.5, 0.12, 12, 0.12, 0xb0b5ba); for (let k = 2; k < 12; k += 2.5) M.box(a.x, yy + k, a.z, 1.1, 0.08, 1.1, 0xb0b5ba);
    M.add(G.hemi, a.x, yy + 11, a.z + 0.6, 1.1, 0.5, 1.1, 0xe0e4e8, Math.PI / 2.4); M.box(a.x + 1.4, yy, a.z, 1, 1.2, 0.8, 0x556070); addCircle(a.x, a.z, 1.2, yy + 12);
    const b = new THREE.Mesh(G.sph, new THREE.MeshBasicMaterial({ color: 0x552222 })); b.scale.setScalar(0.25); b.position.set(a.x, yy + 12.4, a.z); scene.add(b); a.lamp = b; a.y = yy; }
  M.build(propMat); GM.build(glowMat, false);
}
{ // ---------- CRATER WRECK (Teo's ship) ----------
  const M = new Merger(); const px = SITE.peak.x, pz = SITE.peak.z, y = getH(px, pz) - 0.5;
  M.add(G.cone8, px, y + 1.2, pz, 1.4, 5, 1.1, 0x6a6f74, Math.PI / 2 + 0.3, 0.7); M.add(G.box, px + 2.5, y + 0.6, pz - 1.5, 6, 0.3, 2.4, 0x4f5459, 0.2, 0.9, 0.35);
  M.add(G.box, px - 2.5, y + 0.4, pz + 2.2, 4.5, 0.25, 2, 0x4f5459, -0.3, 0.2, -0.5); M.add(G.cyl10, px - 1, y + 0.8, pz - 2.5, 0.45, 2.2, 0.45, 0x2a2e33, Math.PI / 2, 0.6);
  for (let i = 0; i < 14; i++) { const a = i * 2.4, rr = 3 + (i % 5) * 1.6; M.add(G.ico, px + Math.cos(a) * rr, getH(px + Math.cos(a) * rr, pz + Math.sin(a) * rr) + 0.1, pz + Math.sin(a) * rr, 0.4 + (i % 3) * 0.2, 0.25, 0.5, 0x3d4247, i, i * 2, 0); }
  addCircle(px, pz, 2.4, y + 3);
  M.build(propMat);
  SITE.box = { x: px - 4.5, z: pz - 3.5, y: getH(px - 4.5, pz - 3.5) + 0.35 };
}
{ // ---------- CRASH SITE debris ----------
  const M = new Merger(); const cx = SITE.crash.x, cz = SITE.crash.z;
  for (let i = 0; i < 18; i++) { const x = cx + Math.sin(i * 1.7) * (2 + i * 0.9), z = cz + 6 + i * 1.3, y = getH(x, z); M.add(G.ico, x, y + 0.05, z, 0.3 + (i % 3) * 0.15, 0.18, 0.4, 0x2b2f33, i, i, 0); }
  for (let i = 0; i < 6; i++) { const x = cx + (i - 3) * 1.2, z = cz + 18 + i * 3, y = getH(x, z); M.add(G.box, x, y - 0.3, z, 1.8, 0.6, 3.5, 0x2a2420, 0, 0.1 * i); }
  M.build(propMat);
}

// =====================================================================
// VEGETATION — instanced per chunk, hi/lo geometry swap
// =====================================================================
function colored(geo, color, jitter, seed) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone(); const n = g.attributes.position.count, c = new Float32Array(n * 3), col = new THREE.Color(color), r = rng(seed || 1);
  const p = g.attributes.position.array;
  if (jitter) { const map = new Map(); for (let i = 0; i < n; i++) { const key = (p[i * 3] * 100 | 0) + ',' + (p[i * 3 + 1] * 100 | 0) + ',' + (p[i * 3 + 2] * 100 | 0); let o = map.get(key); if (!o) { o = [(r() - 0.5) * jitter, (r() - 0.5) * jitter, (r() - 0.5) * jitter]; map.set(key, o); } p[i * 3] += o[0]; p[i * 3 + 1] += o[1]; p[i * 3 + 2] += o[2]; } g.computeVertexNormals(); }
  for (let i = 0; i < n; i++) { const v = 0.88 + r() * 0.24; c[i * 3] = col.r * v; c[i * 3 + 1] = col.g * v; c[i * 3 + 2] = col.b * v; }
  g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g;
}
function mergeGeos(list) { const M = new Merger(); for (const [geo, x, y, z, sx, sy, sz, color, jit, seed] of list) { const g = colored(geo, color, jit, seed); _m4.compose(_v4.set(x, y, z), _q4.identity(), _s4.set(sx, sy, sz)); g.applyMatrix4(_m4); M.parts.push(g); }
  let n = 0; for (const g of M.parts) n += g.attributes.position.count; const P = new Float32Array(n * 3), Nn = new Float32Array(n * 3), C = new Float32Array(n * 3); let o = 0;
  for (const g of M.parts) { P.set(g.attributes.position.array, o * 3); Nn.set(g.attributes.normal.array, o * 3); C.set(g.attributes.color.array, o * 3); o += g.attributes.position.count; }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Nn, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3));
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 60, 0), 270); return geo; }
const TRUNK = 0x5a4130, PINE = 0x2a4a26, PINE2 = 0x34592c, LEAF = 0x47702e, LEAF2 = 0x5d8236;
const Cyl = (rt, rb, h, n) => new THREE.CylinderGeometry(rt, rb, h, n, 1, true), Cone = (r, h, n) => new THREE.ConeGeometry(r, h, n, 1, true);
const VEG = {
  pine: { hi: mergeGeos([[Cyl(0.22, 0.38, 3.4, 5), 0, 1.7, 0, 1, 1, 1, TRUNK, 0, 1], [Cone(2.5, 4.2, 8), 0, 4.4, 0, 1, 1, 1, PINE, 0.35, 2], [Cone(1.95, 3.6, 8), 0, 6.5, 0, 1, 1, 1, PINE2, 0.3, 3], [Cone(1.25, 3.0, 7), 0, 8.5, 0, 1, 1, 1, PINE, 0.2, 4]]),
          lo: mergeGeos([[Cone(2.4, 8.6, 5), 0, 5.2, 0, 1, 1, 1, PINE, 0, 5], [Cyl(0.3, 0.3, 1.4, 3), 0, 0.7, 0, 1, 1, 1, TRUNK, 0, 1]]), r: 0.45 },
  broad: { hi: mergeGeos([[Cyl(0.28, 0.45, 3.6, 5), 0, 1.8, 0, 1, 1, 1, TRUNK, 0, 6], [new THREE.IcosahedronGeometry(2.6, 0), 0, 5.2, 0, 1, 0.82, 1, LEAF, 0.8, 7], [new THREE.IcosahedronGeometry(1.8, 0), 1.3, 6.4, 0.6, 1, 0.85, 1, LEAF2, 0.6, 8], [new THREE.IcosahedronGeometry(1.6, 0), -1.4, 4.9, -0.7, 1, 0.9, 1, LEAF, 0.5, 9]]),
           lo: mergeGeos([[new THREE.OctahedronGeometry(2.9, 0), 0, 5.3, 0, 1, 0.85, 1, LEAF, 0.4, 10], [Cyl(0.3, 0.3, 2.6, 3), 0, 1.3, 0, 1, 1, 1, TRUNK, 0, 1]]), r: 0.5 },
  rock: { hi: mergeGeos([[new THREE.DodecahedronGeometry(1, 0), 0, 0.3, 0, 1.2, 0.75, 1, 0x7b7670, 0.45, 11]]), lo: mergeGeos([[new THREE.OctahedronGeometry(1, 0), 0, 0.3, 0, 1.2, 0.75, 1, 0x7b7670, 0.3, 11]]), r: 1.0 },
  bush: { hi: mergeGeos([[new THREE.IcosahedronGeometry(1, 0), 0, 0.55, 0, 1.3, 0.8, 1.2, 0x3d5f2a, 0.35, 12], [new THREE.OctahedronGeometry(0.7, 0), 0.7, 0.5, 0.3, 1, 0.8, 1, 0x4b6d30, 0.2, 13]]), lo: null, r: 0 },
  flower: { hi: mergeGeos([[Cone(0.35, 0.9, 4), 0, 0.45, 0, 1, 1, 1, 0x4d7a2e, 0.15, 14], [new THREE.OctahedronGeometry(0.16, 0), 0.12, 0.9, 0, 1, 1, 1, 0xf2d34b, 0, 15], [new THREE.OctahedronGeometry(0.14, 0), -0.15, 0.8, 0.1, 1, 1, 1, 0xe0566b, 0, 16]]), lo: null, r: 0 },
};
VEG.bush.lo = VEG.bush.hi; VEG.flower.lo = VEG.flower.hi;
const vegMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
const RACE_R = 128, RACE_GATES = []; for (let k = 0; k < 8; k++) { const a = k / 8 * Math.PI * 2 + 0.2; RACE_GATES.push({ x: Math.cos(a) * RACE_R, z: Math.sin(a) * RACE_R }); }
function blocked(x, z) {
  if (roadDist(x, z) < 7) return true;
  if (Math.abs(dist2(x, z, 0, 0) - RACE_R) < 7) return true;
  if (dist2(x, z, 0, 0) < 98) return true;
  for (const k of ['crash', 'scrap', 'obs', 'peak']) { const s = SITE[k], rr = k === 'scrap' ? 62 : k === 'crash' ? 26 : k === 'peak' ? 30 : 30; if (dist2(x, z, s.x, s.z) < rr) return true; }
  if (x > FIELD.x0 - 8 && x < FIELD.x1 + 8 && z > FIELD.z0 - 8 && z < FIELD.z1 + 8) return true;
  if (dist2(x, z, SITE.farm.x, SITE.farm.z) < 50) return true;
  for (const a of ANTENNAS) if (dist2(x, z, a.x, a.z) < 12) return true;
  return false;
}
let vegCount = 0;
const _col = new THREE.Color();
for (const ch of chunks) {
  const r = rng(1000 + ch.cx * 31 + ch.cz * 977); const lists = { pine: [], broad: [], rock: [], bush: [], flower: [] };
  const x0 = ch.x - 100, z0 = ch.z - 100;
  for (let n = 0; n < 230; n++) {
    const x = x0 + r() * 200, z = z0 + r() * 200; if (Math.abs(x) > 790 || Math.abs(z) > 790) continue;
    const h = getH(x, z); if (h < WATER + 1.4) continue;
    const k = ((z + HALF) / CELL | 0) * N + ((x + HALF) / CELL | 0), slope = 1 - NRM[k * 3 + 1];
    const forest = fbm(x * 0.0065 + 7, z * 0.0065 - 3, 3), roll = r();
    if (blocked(x, z)) { if (dist2(x, z, 0, 0) < 98 && dist2(x, z, 0, 0) > 30 && roadDist(x, z) > 8 && roll < 0.08) lists.flower.push([x, h, z, 0.9 + r() * 0.5]); continue; }
    if (slope > 0.42 || h > 190) { if (roll < 0.35) lists.rock.push([x, h - 0.2, z, 0.8 + r() * 2.2]); continue; }
    const p = smooth(0.44, 0.62, forest) * 0.85 + 0.05;
    if (roll < p) { const sc = 0.75 + r() * 0.65; (h > 60 || r() < 0.35 ? lists.pine : lists.broad).push([x, h - 0.15, z, sc]); }
    else if (roll < p + 0.12) lists.bush.push([x, h - 0.1, z, 0.6 + r() * 0.8]);
    else if (roll < p + 0.15) lists.rock.push([x, h - 0.2, z, 0.5 + r() * 1.3]);
    else if (roll < p + 0.25 && h < 60) lists.flower.push([x, h, z, 0.8 + r() * 0.6]);
  }
  for (const sp in lists) {
    const L2 = lists[sp]; if (!L2.length) continue; const def = VEG[sp];
    const im = new THREE.InstancedMesh(def.lo, vegMat, L2.length); im.position.set(ch.x, 0, ch.z); im.updateMatrix(); im.matrixAutoUpdate = false;
    L2.forEach((it, i) => { const [x, y, z, s] = it; _q4.setFromAxisAngle(_v4.set(0, 1, 0), r() * 6.28); _m4.compose(_v4.set(x - ch.x, y, z - ch.z), _q4, _s4.set(s, s * (0.9 + r() * 0.25), s)); im.setMatrixAt(i, _m4);
      const v = 0.85 + r() * 0.3; _col.setRGB(v * (0.95 + r() * 0.1), v, v * (0.9 + r() * 0.1)); im.setColorAt(i, _col);
      if (def.r) addCircle(x, z, def.r * s, y + (sp === 'rock' ? s * 1.2 : 12)); });
    im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.castShadow = sp === 'pine' || sp === 'broad'; im.receiveShadow = sp !== 'flower';
    im.userData = { def, sp, small: sp === 'bush' || sp === 'flower' || sp === 'rock' }; scene.add(im); ch.veg.push(im); vegCount += L2.length;
  }
}

// =====================================================================
// HUMANS v2 — articulated skeleton (pelvis, spine, neck, shoulders, elbows,
// wrists, hips, knees, ankles), 5-finger hands and real faces.
// Every body part is ONE InstancedMesh shared by all people (~24 draw calls total).
// =====================================================================
const MAXH = 44;
const humanMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
const faceMat = new THREE.MeshLambertMaterial({ vertexColors: true });
const coatMat = new THREE.MeshLambertMaterial({ color: 0xffffff, side: THREE.DoubleSide });
const SPH = new THREE.SphereGeometry(1, 10, 8), SPHL = new THREE.SphereGeometry(1, 7, 5), BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = (t, b, s, open) => new THREE.CylinderGeometry(t, b, 1, s, 1, !!open);
function pgeo(list) { const M = new Merger(); for (const p of list) M.add(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7] === undefined ? 0xffffff : p[7], p[8], p[9], p[10]); return M.geo(); }
const CAP = new THREE.SphereGeometry(1, 12, 7, 0, Math.PI * 2, 0, Math.PI * 0.56);
const capP = [CAP, 0, 0.212, -0.012, 0.112, 0.132, 0.123, 0xffffff, -0.5];
const fingers = []; [[-0.0285, 0.046], [-0.0095, 0.056], [0.0095, 0.053], [0.0285, 0.043]].forEach(([z, l]) => fingers.push([CYL(1, 0.8, 5), 0, -0.083 - l / 2, z, 0.0095, l, 0.0095, 0xffffff, 0, 0, 0]));
const HGEO = {
  pelvis: pgeo([[CYL(1, 0.92, 10), 0, 0, 0, 0.165, 0.21, 0.115]]),
  chest: pgeo([[CYL(1, 0.8, 12), 0, 0.235, 0, 0.2, 0.47, 0.125], [SPH, 0, 0.465, 0, 0.2, 0.045, 0.125], [SPHL, 0.17, 0.43, 0, 0.085, 0.085, 0.085], [SPHL, -0.17, 0.43, 0, 0.085, 0.085, 0.085]]),
  head: pgeo([[CYL(1, 1, 8), 0, 0.05, 0, 0.048, 0.11, 0.048], [SPH, 0, 0.205, 0, 0.105, 0.125, 0.115], [SPH, 0, 0.135, 0.024, 0.083, 0.072, 0.085], [new THREE.ConeGeometry(1, 1, 4), 0, 0.18, 0.113, 0.016, 0.05, 0.022, 0xffffff, -0.25, Math.PI / 4], [SPHL, 0.104, 0.195, 0, 0.018, 0.034, 0.026], [SPHL, -0.104, 0.195, 0, 0.018, 0.034, 0.026]]),
  eyes: pgeo([[SPHL, 0.039, 0, 0, 0.02, 0.0135, 0.012, 0xf4f1ea], [SPHL, -0.039, 0, 0, 0.02, 0.0135, 0.012, 0xf4f1ea], [SPHL, 0.039, 0, 0.009, 0.0095, 0.0105, 0.005, 0x2b1a10], [SPHL, -0.039, 0, 0.009, 0.0095, 0.0105, 0.005, 0x2b1a10]]),
  brow: pgeo([[BOX, 0, 0, 0, 0.05, 0.011, 0.012]]),
  mouth: pgeo([[BOX, 0, 0, 0, 0.046, 0.012, 0.012]]),
  beard: pgeo([[new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), 0, 0.15, 0.024, 0.092, 0.09, 0.094], [BOX, 0, 0.148, 0.104, 0.058, 0.016, 0.016]]),
  glasses: pgeo([[new THREE.TorusGeometry(1, 0.18, 4, 10), 0.04, 0, 0, 0.022, 0.018, 0.02], [new THREE.TorusGeometry(1, 0.18, 4, 10), -0.04, 0, 0, 0.022, 0.018, 0.02], [BOX, 0, 0.002, 0, 0.03, 0.005, 0.005]]),
  uArm: pgeo([[CYL(1, 0.85, 7), 0, -0.14, 0, 0.053, 0.29, 0.053], [SPHL, 0, -0.285, 0, 0.046, 0.046, 0.046]]),
  fArm: pgeo([[CYL(1, 0.78, 7), 0, -0.122, 0, 0.044, 0.245, 0.044]]),
  hand: pgeo([[BOX, 0, -0.045, 0, 0.03, 0.08, 0.072], ...fingers, [CYL(1, 0.85, 5), 0, -0.05, 0.045, 0.011, 0.05, 0.011, 0xffffff, -0.75, 0, 0]]),
  thigh: pgeo([[CYL(1, 0.78, 8), 0, -0.215, 0, 0.086, 0.43, 0.09]]),
  shin: pgeo([[CYL(1, 0.72, 8), 0, -0.21, 0, 0.066, 0.42, 0.069], [SPHL, 0, 0, 0, 0.064, 0.064, 0.064]]),
  shoe: pgeo([[BOX, 0, -0.04, 0.035, 0.1, 0.075, 0.22], [SPHL, 0, -0.045, 0.14, 0.05, 0.036, 0.05]]),
  coat: pgeo([[CYL(1, 1.3, 10, true), 0, -0.25, 0, 0.19, 0.5, 0.13]]),
  // hair styles
  short: pgeo([capP]),
  long: pgeo([capP, [BOX, 0, 0.11, -0.08, 0.2, 0.26, 0.07], [BOX, 0.1, 0.15, -0.02, 0.03, 0.17, 0.1], [BOX, -0.1, 0.15, -0.02, 0.03, 0.17, 0.1]]),
  bun: pgeo([capP, [SPHL, 0, 0.29, -0.075, 0.055, 0.055, 0.055]]),
  spiky: pgeo([capP, ...[[0, 0.33, 0.03], [0.05, 0.32, -0.02], [-0.05, 0.32, -0.02], [0, 0.31, -0.07], [0.06, 0.3, 0.04], [-0.06, 0.3, 0.04]].map(([x, y, z]) => [new THREE.ConeGeometry(1, 1, 5), x, y, z, 0.035, 0.09, 0.035, 0xffffff, z * 3, 0, -x * 6])]),
  cap: pgeo([[CAP, 0, 0.222, -0.01, 0.118, 0.138, 0.13, 0xffffff, -0.3], [BOX, 0, 0.27, 0.115, 0.17, 0.014, 0.12, 0xffffff, -0.12]]),
  straw: pgeo([[CYL(1, 1, 16), 0, 0.29, 0, 0.23, 0.014, 0.23], [CYL(0.85, 1, 12), 0, 0.335, 0, 0.118, 0.085, 0.118]]),
  afro: pgeo([[SPH, 0, 0.235, -0.012, 0.152, 0.142, 0.152]]),
  pony: pgeo([capP, [CYL(1, 0.6, 6), 0, 0.13, -0.135, 0.035, 0.17, 0.035, 0xffffff, 0.35]]),
};
const HAIRS = ['short', 'long', 'bun', 'spiky', 'cap', 'straw', 'afro', 'pony'];
const HI = {};
function mkIM(k, cnt, mat, shadow) { const im = new THREE.InstancedMesh(HGEO[k], mat, cnt); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.frustumCulled = false; im.castShadow = !!shadow; im.receiveShadow = true;
  for (let i = 0; i < cnt; i++) { im.setColorAt(i, _col.set(0xffffff)); im.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0)); } scene.add(im); HI[k] = im; }
for (const k of ['pelvis', 'chest', 'head']) mkIM(k, MAXH, humanMat, true);
mkIM('eyes', MAXH, faceMat); mkIM('mouth', MAXH, humanMat); mkIM('brow', MAXH * 2, humanMat); mkIM('beard', MAXH, humanMat); mkIM('glasses', MAXH, humanMat); mkIM('coat', MAXH, coatMat, true);
for (const k of ['uArm', 'fArm', 'hand', 'thigh', 'shin', 'shoe']) mkIM(k, MAXH * 2, humanMat, k !== 'hand');
for (const k of HAIRS) mkIM(k, MAXH, humanMat, true);
const humans = [];
const SKIN = [0xf3d2b8, 0xe9bd98, 0xd9a27c, 0xc68e6a, 0xb07a52, 0x9a6542, 0x7a4b31, 0x5c3a26];
const HAIRC = [0x16110d, 0x2a1d14, 0x4a3020, 0x7a4e2a, 0xb08850, 0xd9c08a, 0xa8a49c, 0xe6e2da, 0x8a2e1a];
// Per-frame compaction: each InstancedMesh only draws the slots actually used this frame
// (hidden people, unused hair styles and far-away face parts cost zero vertices).
const CUR = {}; for (const k in HI) CUR[k] = 0;
const WHITE = new THREE.Color(0xffffff);
function setHumanColors(h) {
  const sk = h.skin, C = c => new THREE.Color(c);
  h.pc = { pelvis: C(h.pants), chest: C(h.shirt), head: C(sk), mouth: C(h.lip || _col.set(sk).multiplyScalar(0.62).getHex()), beard: C(h.beardC || h.hair), glasses: C(0x1b1d20), coat: C(h.coat || 0xffffff), hair: C(h.hairC || h.hair),
    brow: C(h.browC || _col.set(h.beardC || h.hair).multiplyScalar(0.8).getHex()), uArm: C(h.sleeve || h.shirt), fArm: C(h.fore || h.sleeve || h.shirt), hand: C(h.glove || sk), thigh: C(h.pants), shin: C(h.shinC || h.pants), shoe: C(h.shoes || 0x2a2622), eyes: WHITE };
}
function W(k, m, col) { const im = HI[k], c = CUR[k]++; im.setMatrixAt(c, m); im.setColorAt(c, col); }
function makeHuman(o) {
  const h = Object.assign({ x: 0, y: 0, z: 0, yaw: 0, phase: Math.random() * 6, spd: 0, pose: 'idle', scale: 1, visible: true, wave: 0, seat: null, jump: 0, talk: 0, style: 'short', beard: false, glasses: false, coat: 0, coatLen: 1, build: 1, expr: 'neutral', blink: 2 + Math.random() * 3, look: null, kd: null, shoes: 0x2a2622, react: 0, reactPose: null }, o);
  if (h.hairC === undefined) h.hairC = h.hair;
  h.id = humans.length; humans.push(h); setHumanColors(h);
  h.handM = new THREE.Matrix4(); h.headM = new THREE.Matrix4(); h.hidden = false;
  return h;
}
const _hB = new THREE.Matrix4(), _hP = new THREE.Matrix4(), _hC = new THREE.Matrix4(), _hH = new THREE.Matrix4(), _hU = new THREE.Matrix4(), _hF = new THREE.Matrix4(), _hN = new THREE.Matrix4(), _hT = new THREE.Matrix4(), _hS = new THREE.Matrix4(), _hO = new THREE.Matrix4(), _hX = new THREE.Matrix4(), _hY = new THREE.Matrix4();
const _hE = new THREE.Euler(), _hQ = new THREE.Quaternion(), _hV = new THREE.Vector3(), _h1 = new THREE.Vector3(1, 1, 1), _hSc = new THREE.Vector3(), ZERO = new THREE.Matrix4().makeScale(0, 0, 0), _UP = new THREE.Vector3(0, 1, 0);
function jt(out, parent, x, y, z, rx, ry, rz) { _hE.set(rx || 0, ry || 0, rz || 0, 'YXZ'); _hQ.setFromEuler(_hE); _hX.compose(_hV.set(x, y, z), _hQ, _h1); return out.multiplyMatrices(parent, _hX); }
function putS(k, m, sx, sy, sz, col) { _hX.makeScale(sx, sy, sz); _hY.multiplyMatrices(m, _hX); W(k, _hY, col); }
const A = { by: 0, tilt: 0, roll: 0, sx: 0, sy: 0, sz: 0, nx: 0, ny: 0, nz: 0, shx: [0, 0], shz: [0, 0], shy: [0, 0], el: [0, 0], wr: [0, 0], hx: [0, 0], hz: [0, 0], kn: [0, 0], an: [0, 0], mo: 1, mw: 1, bl: 0, br: 0, by2: 0, eye: 1 };
function hideHuman(h) { /* compaction: hidden people simply aren't written */ }
function poseHuman(h, t, camD) {
  const s = Math.min(h.spd, 10), walk = clamp(s / 2.2, 0, 1), run = clamp((s - 4) / 3.5, 0, 1), ph = h.phase, idn = h.id * 1.7;
  const br = Math.sin(t * 1.7 + idn);
  A.by = 0; A.tilt = 0; A.roll = Math.sin(t * 0.45 + idn) * 0.025 * (1 - walk); A.sx = 0.03 + br * 0.012 + run * 0.24 + walk * 0.05; A.sy = 0; A.sz = 0; A.nx = -0.03 - run * 0.15; A.ny = 0; A.nz = 0;
  const amp = (0.42 + 0.38 * run) * walk, sw = Math.sin(ph), cw = Math.cos(ph);
  A.hx[0] = -sw * amp; A.hx[1] = sw * amp; A.hz[0] = 0.03; A.hz[1] = -0.03;
  A.kn[0] = walk * (0.08 + (0.75 + 0.7 * run) * Math.max(0, cw)) + run * 0.25; A.kn[1] = walk * (0.08 + (0.75 + 0.7 * run) * Math.max(0, -cw)) + run * 0.25;
  A.an[0] = -(A.hx[0] + A.kn[0]) * 0.7; A.an[1] = -(A.hx[1] + A.kn[1]) * 0.7;
  A.shx[0] = sw * amp * 0.85 + br * 0.02; A.shx[1] = -sw * amp * 0.85 + br * 0.02; A.shz[0] = 0.1 + run * 0.1; A.shz[1] = -0.1 - run * 0.1; A.shy[0] = A.shy[1] = 0;
  A.el[0] = A.el[1] = -(0.16 + 0.22 * walk + 1.0 * run); A.wr[0] = A.wr[1] = 0.05;
  A.by = -Math.abs(cw) * 0.035 * walk - run * 0.06 + (run ? Math.abs(sw) * 0.05 * run : 0); A.sy = sw * 0.12 * walk; A.ny = -A.sy * 0.8;
  A.mo = 1; A.mw = 1; A.bl = 0; A.br = 0; A.by2 = 0; A.eye = 1;
  // expression
  const ex = h.expr;
  if (ex === 'smile') { A.mw = 1.3; A.mo = 0.75; A.by2 = 0.003; } else if (ex === 'sad') { A.mw = 0.8; A.bl = -0.3; A.br = 0.3; A.by2 = 0.004; } else if (ex === 'angry') { A.bl = 0.38; A.br = -0.38; A.by2 = -0.006; A.mw = 0.85; } else if (ex === 'surprise') { A.mo = 2.6; A.mw = 0.7; A.by2 = 0.012; }
  if (h.talk > 0) A.mo = Math.max(A.mo, 1 + Math.abs(Math.sin(t * 15 + idn)) * 2.2);
  h.blink -= 0.016; if (h.blink < 0) { A.eye = 0.12; if (h.blink < -0.12) h.blink = 2 + Math.random() * 4; }
  if (h.look !== null && h.look !== undefined) { const d = clamp(angDiff(h.yaw, h.look), -1.1, 1.1); A.ny += d * 0.8; A.sy += d * 0.2; }
  const P = h.pose;
  if (h.seat) { A.hx[0] = A.hx[1] = -1.45; A.kn[0] = A.kn[1] = 1.45; A.an[0] = A.an[1] = 0; A.shx[0] = A.shx[1] = -0.95; A.shz[0] = 0.25; A.shz[1] = -0.25; A.el[0] = A.el[1] = -0.55; A.sx = 0.06; A.by = 0; A.sy = 0; A.ny = 0; }
  else if (h.swim) { A.tilt = 1.35; const k = t * 4; A.shx[0] = -2.4 + Math.sin(k) * 0.9; A.shx[1] = -2.4 - Math.sin(k) * 0.9; A.shz[0] = 0.5; A.shz[1] = -0.5; A.el[0] = A.el[1] = -0.3; A.hx[0] = Math.sin(k * 1.6) * 0.3; A.hx[1] = -Math.sin(k * 1.6) * 0.3; A.kn[0] = A.kn[1] = 0.25; A.nx = -0.9; }
  else if (h.jump > 0) { A.hx[0] = -0.7; A.hx[1] = -0.15; A.kn[0] = 1.1; A.kn[1] = 0.4; A.shx[0] = A.shx[1] = -0.7; A.shz[0] = 0.5; A.shz[1] = -0.5; A.el[0] = A.el[1] = -0.6; }
  else if (P === 'cry') { A.sx = 0.25; A.nx = 0.45; A.shx[0] = A.shx[1] = -1.7; A.shz[0] = -0.45; A.shz[1] = 0.45; A.el[0] = A.el[1] = -2.0; A.by = Math.sin(t * 9) * 0.006; }
  else if (P === 'sad') { A.sx = 0.18; A.nx = 0.42; A.shx[0] = A.shx[1] = -0.15; A.shz[0] = 0.04; A.shz[1] = -0.04; A.el[0] = A.el[1] = -0.35; }
  else if (P === 'cheer') { const k = Math.sin(t * 9 + idn); A.shz[0] = 2.6 + k * 0.25; A.shz[1] = -2.6 - k * 0.25; A.shx[0] = A.shx[1] = -0.3; A.el[0] = A.el[1] = -0.3; A.by = Math.max(0, Math.sin(t * 9 + idn)) * 0.14; A.kn[0] = A.kn[1] = 0.2; A.nx = -0.25; }
  else if (P === 'cower') { A.hx[0] = A.hx[1] = -1.0; A.kn[0] = A.kn[1] = 1.9; A.an[0] = A.an[1] = -0.6; A.by = -0.36; A.sx = 0.65; A.nx = 0.3; A.shx[0] = A.shx[1] = -2.5; A.shz[0] = -0.3; A.shz[1] = 0.3; A.el[0] = A.el[1] = -2.0; A.by += Math.sin(t * 30) * 0.004; }
  else if (P === 'angry') { A.shz[0] = 0.7; A.shz[1] = -2.2 + Math.sin(t * 12) * 0.25; A.shx[0] = 0.35; A.shx[1] = -0.4; A.el[0] = -1.7; A.el[1] = -1.4; A.nx = -0.1; }
  else if (P === 'point') { A.shx[1] = -1.5; A.shz[1] = -0.2; A.el[1] = -0.05; }
  else if (h.wave > 0) { A.shz[1] = -2.65 + Math.sin(t * 11) * 0.35; A.shx[1] = -0.2; A.el[1] = -0.45; }
  else if (h.talk > 0 && walk < 0.3) { A.shx[1] = -0.55 - 0.3 * Math.sin(t * 2.3 + idn); A.el[1] = -1.0 - 0.35 * Math.sin(t * 3.1); A.shz[1] = -0.25; A.nx += Math.sin(t * 4) * 0.05; A.shx[0] = -0.2 - 0.15 * Math.sin(t * 1.7); A.el[0] = -0.7; }
  if (h.aim) { const p = h.aim.pitch; A.sy += 0.25; A.ny -= 0.25; A.shx[1] = -(1.5 + p); A.shz[1] = 0.05; A.shy[1] = 0; A.el[1] = -0.05; A.wr[1] = 0;
    if (h.aim.two) { A.shx[0] = -(1.25 + p); A.shz[0] = -0.75; A.el[0] = -0.55; } A.nx = -p * 0.7; }
  // knock-down (ragdoll-ish)
  const kd = h.kd;
  if (kd) {
    const T = kd.t;
    if (T < 0.5) { const u = T / 0.5; A.tilt = -1.5 * u * u; const f = Math.sin(t * 18); A.shz[0] = 1.3 + f * 0.5; A.shz[1] = -1.3 - f * 0.5; A.shx[0] = A.shx[1] = -0.8; A.hx[0] = -0.6 + f * 0.3; A.hx[1] = -0.3 - f * 0.3; A.kn[0] = 0.7; A.kn[1] = 0.4; A.nx = 0.4; A.mo = 2.6; }
    else if (T < 2.3) { A.tilt = -1.52; A.shz[0] = 1.25; A.shz[1] = -1.4; A.shx[0] = -0.2; A.shx[1] = 0.1; A.el[0] = -0.4; A.el[1] = -0.2; A.hx[0] = -0.25; A.hx[1] = 0.05; A.hz[0] = 0.25; A.hz[1] = -0.2; A.kn[0] = 0.5; A.kn[1] = 0.1; A.nx = -0.2; A.ny = 0.3; A.eye = T < 1.3 ? 0.12 : 1; A.sx = 0; A.by = 0; }
    else { const u = clamp((T - 2.3) / 0.9, 0, 1), e = u * u * (3 - 2 * u); A.tilt = -1.52 * (1 - e); A.hx[0] = A.hx[1] = -1.3 * (1 - e) * Math.sin(Math.min(1, u * 1.4) * Math.PI * 0.5 + 0.3); A.kn[0] = A.kn[1] = 1.9 * Math.sin(u * Math.PI); A.shx[0] = A.shx[1] = -0.9 * Math.sin(u * Math.PI); A.sx = 0.4 * Math.sin(u * Math.PI); }
  }
}
function updateHumans(camPos, t) {
  for (const k in CUR) CUR[k] = 0;
  for (let n = 0; n < humans.length; n++) {
    const h = humans[n], i = h.id, P = h.pc;
    const dx = h.x - camPos.x, dz = h.z - camPos.z, far = Math.abs(dx) > 170 || Math.abs(dz) > 170;
    if (!h.visible || (!h.seat && far)) { h.hidden = true; continue; }
    h.hidden = false;
    const camD = Math.hypot(dx, dz), face = camD < 42 || h.seat;
    poseHuman(h, t, camD);
    const sc = h.scale;
    if (h.seat) { _hB.copy(h.seat.matrixWorld); _hX.makeTranslation(h.seatOff.x, h.seatOff.y - 0.05, h.seatOff.z); _hB.multiply(_hX); }
    else { _hE.set(A.tilt, h.yaw, 0, 'YXZ'); _hQ.setFromEuler(_hE); const lift = A.tilt ? Math.abs(Math.sin(A.tilt)) * 0.12 * sc : 0; _hB.compose(_hV.set(h.x, h.y + A.by * sc + lift, h.z), _hQ, _hSc.set(sc * h.build, sc, sc)); }
    jt(_hP, _hB, 0, 0.95, 0, 0, A.sy * 0.3, A.roll); W('pelvis', _hP, P.pelvis);
    if (h.coat) putS('coat', jt(_hO, _hP, 0, 0.07, 0, 0, 0, 0), 1, h.coatLen, 1, P.coat);
    jt(_hC, _hP, 0, 0.07, 0, A.sx, A.sy, A.sz - A.roll * 0.6); putS('chest', _hC, 1, 1 + Math.sin(t * 1.7 + i) * 0.012, 1, P.chest);
    jt(_hH, _hC, 0, 0.5, 0, A.nx, A.ny, A.nz); _hX.makeScale(1 / h.build, 1, 1); _hH.multiply(_hX); W('head', _hH, P.head); h.headM.copy(_hH);
    if (HI[h.style]) W(h.style, _hH, P.hair);
    if (h.beard) W('beard', _hH, P.beard);
    if (face) {
      putS('eyes', jt(_hO, _hH, 0, 0.212, 0.097), 1, A.eye, 1, WHITE);
      putS('mouth', jt(_hO, _hH, 0, 0.122 + A.by2 * 0.3, 0.104), A.mw, A.mo, 1, P.mouth);
      jt(_hO, _hH, 0.04, 0.247 + A.by2, 0.103, 0, 0, A.bl); W('brow', _hO, P.brow); jt(_hO, _hH, -0.04, 0.247 + A.by2, 0.103, 0, 0, A.br); W('brow', _hO, P.brow);
      if (h.glasses) W('glasses', jt(_hO, _hH, 0, 0.212, 0.118), P.glasses);
    }
    for (let sd = 0; sd < 2; sd++) {
      const sg = sd ? -1 : 1;
      jt(_hU, _hC, sg * 0.205, 0.42, 0, A.shx[sd], A.shy[sd], A.shz[sd]); _hX.makeScale(1 / h.build, 1, 1); _hU.multiply(_hX); W('uArm', _hU, P.uArm);
      jt(_hF, _hU, 0, -0.285, 0, A.el[sd], 0, 0); W('fArm', _hF, P.fArm);
      jt(_hN, _hF, 0, -0.245, 0, A.wr[sd], 0, 0); if (face) W('hand', _hN, P.hand); if (sd === 1) h.handM.copy(_hN);
      jt(_hT, _hP, sg * 0.095, -0.04, 0, A.hx[sd], 0, A.hz[sd]); _hX.makeScale(1 / h.build, 1, 1); _hT.multiply(_hX); W('thigh', _hT, P.thigh);
      jt(_hS, _hT, 0, -0.43, 0, A.kn[sd], 0, 0); W('shin', _hS, P.shin);
      jt(_hO, _hS, 0, -0.42, 0, A.an[sd], 0, 0); W('shoe', _hO, P.shoe);
    }
  }
  for (const k in HI) { const im = HI[k]; im.count = CUR[k]; im.visible = CUR[k] > 0; if (CUR[k]) { im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; } }
}

// =====================================================================
// VEHICLE MESHES
// =====================================================================
const stdMat = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.55, metalness: 0.35 }, o || {}));
function mk(geo, mat, x, y, z, sx, sy, sz, rx, ry, rz, parent) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.rotation.set(rx || 0, ry || 0, rz || 0); m.castShadow = true; parent.add(m); return m; }
function buggyMesh() {
  const g = new THREE.Group(), bd = new THREE.Group(), body = stdMat(0xd9562b, { roughness: 0.4 }), dark = stdMat(0x24272b, { roughness: 0.8, metalness: 0.2 }), chrome = stdMat(0xc9cdd1, { metalness: 0.9, roughness: 0.3 });
  g.add(bd); mk(G.box, body, 0, 0.75, 0.1, 1.9, 0.45, 3.4, 0, 0, 0, bd); mk(G.box, body, 0, 0.98, 1.25, 1.7, 0.25, 1.1, -0.12, 0, 0, bd);
  mk(G.box, dark, 0, 0.62, -1.55, 1.8, 0.5, 0.5, 0, 0, 0, bd); mk(G.box, dark, 0, 1.05, -0.35, 1.5, 0.5, 0.6, 0, 0, 0, bd);
  for (const s of [-1, 1]) { mk(G.cyl6, chrome, s * 0.75, 1.55, -0.55, 0.05, 1.3, 0.05, 0, 0, 0, bd); mk(G.cyl6, chrome, s * 0.75, 1.45, 0.55, 0.05, 1.3, 0.05, -0.35, 0, 0, bd); mk(G.box, dark, s * 0.42, 1.08, -0.05, 0.55, 0.12, 0.6, 0, 0, 0, bd); }
  mk(G.box, chrome, 0, 2.18, -0.1, 1.55, 0.07, 1.2, 0, 0, 0, bd);
  mk(G.box, new THREE.MeshBasicMaterial({ color: 0xfff3c4 }), 0.6, 0.9, 1.84, 0.3, 0.16, 0.05, 0, 0, 0, bd); mk(G.box, new THREE.MeshBasicMaterial({ color: 0xfff3c4 }), -0.6, 0.9, 1.84, 0.3, 0.16, 0.05, 0, 0, 0, bd);
  mk(G.box, new THREE.MeshBasicMaterial({ color: 0xff2a1a }), 0.65, 0.75, -1.81, 0.25, 0.12, 0.04, 0, 0, 0, bd); mk(G.box, new THREE.MeshBasicMaterial({ color: 0xff2a1a }), -0.65, 0.75, -1.81, 0.25, 0.12, 0.04, 0, 0, 0, bd);
  const wheels = []; const wg = new THREE.CylinderGeometry(0.5, 0.5, 0.42, 14); wg.rotateZ(Math.PI / 2); const tire = stdMat(0x161616, { roughness: 0.95, metalness: 0 }), hub = stdMat(0x9a9ea3, { metalness: 0.8 });
  for (const [x, z] of [[1.08, 1.2], [-1.08, 1.2], [1.08, -1.2], [-1.08, -1.2]]) { const w = new THREE.Group(); w.position.set(x, 0.5, z); const t = new THREE.Mesh(wg, tire); t.castShadow = true; w.add(t); const hb = new THREE.Mesh(G.cyl6, hub); hb.scale.set(0.22, 0.44, 0.22); hb.rotation.z = Math.PI / 2; w.add(hb); g.add(w); wheels.push(w); }
  g.userData.wheels = wheels; g.userData.body = bd; return g;
}
function hoverMesh() {
  const g = new THREE.Group(), body = stdMat(0x1c8fb8, { roughness: 0.35, metalness: 0.6 }), dark = stdMat(0x22262b), white = stdMat(0xe8ecef);
  mk(G.box, body, 0, 0.95, 0.1, 0.75, 0.42, 2.5, 0, 0, 0, g); mk(G.cone8, body, 0, 0.98, 1.65, 0.36, 0.9, 0.3, Math.PI / 2, 0, 0, g);
  mk(G.box, dark, 0, 1.22, -0.35, 0.55, 0.14, 1.0, 0, 0, 0, g); mk(G.box, white, 0, 1.25, 0.9, 0.62, 0.2, 0.55, -0.4, 0, 0, g);
  mk(G.cyl6, dark, 0, 1.55, 0.85, 0.03, 0.75, 0.03, 0, 0, Math.PI / 2, g); mk(G.box, white, 0, 1.2, -1.2, 0.08, 0.5, 0.5, 0, 0, 0, g);
  const glow = new THREE.MeshBasicMaterial({ color: 0x7fe6ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false });
  for (const z of [0.95, -0.85]) { mk(G.cyl10, dark, 0, 0.62, z, 0.48, 0.28, 0.48, 0, 0, 0, g); const d = mk(G.cyl10, glow, 0, 0.46, z, 0.4, 0.05, 0.4, 0, 0, 0, g); d.castShadow = false; }
  const jet = mk(G.cone8, glow, 0, 0.95, -1.75, 0.22, 0.9, 0.22, -Math.PI / 2, 0, 0, g); jet.castShadow = false; g.userData.jet = jet; return g;
}
function shipMesh() { // design carried over from naves3D
  const g = new THREE.Group(), col = new THREE.Color(0x34d399);
  const hull = new THREE.MeshStandardMaterial({ color: col, roughness: 0.4, metalness: 0.7, emissive: col, emissiveIntensity: 0.08 }), dark = stdMat(0x2a3038, { roughness: 0.6, metalness: 0.7 }), acc = new THREE.MeshStandardMaterial({ color: 0x00bcd4, emissive: 0x0088aa, emissiveIntensity: 0.6, roughness: 0.3, metalness: 0.9 });
  const S = new THREE.Group(); S.scale.setScalar(1.7); g.add(S);
  mk(new THREE.ConeGeometry(0.55, 2.0, 8), hull, 0, 0, 1.7, 1, 0.6, 1, Math.PI / 2, 0, 0, S);
  mk(new THREE.SphereGeometry(0.45, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), acc, 0, 0.12, 1.05, 1, 0.55, 1.25, 0, 0, 0, S);
  mk(G.box, hull, 0, 0.02, 0.0, 0.95, 0.42, 2.0, 0, 0, 0, S);
  for (const side of [1, -1]) { const shape = new THREE.Shape(); shape.moveTo(0, 0); shape.lineTo(side * 3.0, -1.7); shape.lineTo(side * 2.8, -2.1); shape.lineTo(side * 0.7, -2.3); shape.lineTo(0, -1.9);
    const wgeo = new THREE.ExtrudeGeometry(shape, { depth: 0.11, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1 }); wgeo.rotateX(Math.PI / 2); mk(wgeo, hull, 0, 0.08, 1.1, 1, 1, 1, 0, 0, 0, S);
    mk(new THREE.CylinderGeometry(0.06, 0.09, 1.5, 8), dark, side * 2.9, 0.08, 0.15, 1, 1, 1, Math.PI / 2, 0, 0, S); }
  for (const ex of [-0.5, 0.5, 0]) { const sc = ex === 0 ? 1.05 : 0.85; mk(new THREE.CylinderGeometry(0.18 * sc, 0.26 * sc, 1.1, 10), dark, ex, 0.08, -0.85, 1, 1, 1, Math.PI / 2, 0, 0, S); }
  const fl = new THREE.MeshBasicMaterial({ color: 0x5fd0ff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false });
  const flame = mk(new THREE.ConeGeometry(0.22, 1.5, 10), fl, 0, 0.08, -1.95, 1, 1, 1, -Math.PI / 2, 0, 0, S); flame.castShadow = false; g.userData.flame = flame;
  const gear = new THREE.Group(); for (const [x, z] of [[0, 2.2], [1.6, -1.4], [-1.6, -1.4]]) { mk(G.cyl6, dark, x, -0.75, z, 0.07, 1.2, 0.07, 0, 0, 0, gear); mk(G.cyl10, dark, x, -1.35, z, 0.2, 0.08, 0.2, 0, 0, 0, gear); } g.add(gear); g.userData.gear = gear;
  return g;
}
function truckMesh() {
  const g = new THREE.Group(), cab = stdMat(0x2d5f8a), box = stdMat(0xd8d2c4, { metalness: 0.1 }), dark = stdMat(0x1f1f1f, { roughness: 0.9 });
  mk(G.box, cab, 0, 1.5, 2.3, 2.3, 1.9, 1.8, 0, 0, 0, g); mk(G.box, stdMat(0x1b2633, { metalness: 0.9, roughness: 0.1 }), 0, 1.95, 3.21, 2.0, 0.8, 0.05, 0, 0, 0, g);
  mk(G.box, box, 0, 2.0, -1.0, 2.4, 2.6, 4.6, 0, 0, 0, g); mk(G.box, dark, 0, 0.55, 0, 2.2, 0.35, 6.4, 0, 0, 0, g);
  const wg = new THREE.CylinderGeometry(0.55, 0.55, 0.4, 12); wg.rotateZ(Math.PI / 2); const wheels = [];
  for (const [x, z] of [[1.15, 2.3], [-1.15, 2.3], [1.15, -1.6], [-1.15, -1.6], [1.15, -2.6], [-1.15, -2.6]]) { const w = new THREE.Mesh(wg, dark); w.position.set(x, 0.55, z); g.add(w); wheels.push(w); }
  g.userData.wheels = wheels; return g;
}

// =====================================================================
// PARTICLES (single pooled Points draw call)
// =====================================================================
const PMAX = 600;
const pPos = new Float32Array(PMAX * 3), pCol = new Float32Array(PMAX * 3), pSize = new Float32Array(PMAX), pAlpha = new Float32Array(PMAX);
const pVel = new Float32Array(PMAX * 3), pLife = new Float32Array(PMAX), pMax = new Float32Array(PMAX), pGrow = new Float32Array(PMAX), pA0 = new Float32Array(PMAX);
let pNext = 0;
const pGeo = new THREE.BufferGeometry();
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3).setUsage(THREE.DynamicDrawUsage));
pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3).setUsage(THREE.DynamicDrawUsage));
pGeo.setAttribute('size', new THREE.BufferAttribute(pSize, 1).setUsage(THREE.DynamicDrawUsage));
pGeo.setAttribute('alpha', new THREE.BufferAttribute(pAlpha, 1).setUsage(THREE.DynamicDrawUsage));
const pMat = new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, uniforms: { uScale: { value: 400 } },
  vertexShader: 'attribute float size; attribute float alpha; varying float vA; varying vec3 vC; uniform float uScale; void main(){ vA = alpha; vC = color; vec4 mv = modelViewMatrix * vec4(position,1.0); gl_PointSize = size * uScale / max(0.5, -mv.z); gl_Position = projectionMatrix * mv; }',
  fragmentShader: 'varying float vA; varying vec3 vC; void main(){ vec2 d = gl_PointCoord - 0.5; float r = dot(d,d); if (r > 0.25) discard; gl_FragColor = vec4(vC, vA * (1.0 - r * 4.0)); }',
  vertexColors: true,
});
const points = new THREE.Points(pGeo, pMat); points.frustumCulled = false; points.renderOrder = 3; scene.add(points);
function emit(x, y, z, vx, vy, vz, life, size, grow, r, g, b, a) {
  const i = pNext; pNext = (pNext + 1) % PMAX;
  pPos[i * 3] = x; pPos[i * 3 + 1] = y; pPos[i * 3 + 2] = z; pVel[i * 3] = vx; pVel[i * 3 + 1] = vy; pVel[i * 3 + 2] = vz;
  pLife[i] = life; pMax[i] = life; pSize[i] = size; pGrow[i] = grow; pCol[i * 3] = r; pCol[i * 3 + 1] = g; pCol[i * 3 + 2] = b; pA0[i] = a; pAlpha[i] = a;
}
function updateParticles(dt) {
  for (let i = 0; i < PMAX; i++) {
    if (pLife[i] <= 0) { if (pAlpha[i] !== 0) { pAlpha[i] = 0; } continue; }
    pLife[i] -= dt; const k = pLife[i] / pMax[i];
    pPos[i * 3] += pVel[i * 3] * dt; pPos[i * 3 + 1] += pVel[i * 3 + 1] * dt; pPos[i * 3 + 2] += pVel[i * 3 + 2] * dt;
    pVel[i * 3 + 1] *= 0.99; pSize[i] += pGrow[i] * dt; pAlpha[i] = pA0[i] * Math.min(1, k * 2.5) * Math.min(1, (1 - k) * 8 + 0.2);
  }
  pGeo.attributes.position.needsUpdate = true; pGeo.attributes.size.needsUpdate = true; pGeo.attributes.alpha.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
}
function burst(x, y, z, n, r, g, b, spd) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, u = Math.random() * 2 - 1, s = spd * (0.4 + Math.random() * 0.6), c = Math.sqrt(1 - u * u); emit(x, y, z, Math.cos(a) * c * s, u * s + spd * 0.4, Math.sin(a) * c * s, 0.6 + Math.random() * 0.6, 0.35, -0.2, r, g, b, 1); } }

// glow sprite texture
const glowTex = canvasTex(64, 64, (g, w, h) => { const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
towerLight.material.map = glowTex; towerLight.material.needsUpdate = true;
const sunGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xffe2b0, transparent: true, opacity: 0.55, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
sunGlow.scale.set(260, 260, 1); scene.add(sunGlow);

// =====================================================================
// OBJECTIVE MARKER (world beam) + pickups
// =====================================================================
const beamTex = canvasTex(4, 128, (g, w, h) => { const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, 'rgba(255,200,90,0.55)'); gr.addColorStop(0.3, 'rgba(255,200,90,0.18)'); gr.addColorStop(1, 'rgba(255,200,90,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 90, 10, 1, true).translate(0, 45, 0), new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false }));
beam.visible = false; beam.renderOrder = 4; scene.add(beam);
const ringMat = new THREE.MeshBasicMaterial({ color: 0xffc35a, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
const crystalMat = new THREE.MeshLambertMaterial({ color: 0x7fe6ff, emissive: 0x2aa7d8, emissiveIntensity: 0.9 });
const partMat = new THREE.MeshLambertMaterial({ color: 0xffa040, emissive: 0xc0501a, emissiveIntensity: 0.8 });
const octa = new THREE.OctahedronGeometry(0.7, 0);
const pickups = [];
function addPickup(kind, x, z, yOff, mat, geo, onPick, idx) {
  const y = getGround(x, z) + (yOff || 1.4); const m = new THREE.Mesh(geo || octa, mat); m.position.set(x, y, z); m.castShadow = false; scene.add(m);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: mat === crystalMat ? 0x7fe6ff : 0xffa040, transparent: true, opacity: 0.6, depthWrite: false, blending: THREE.AdditiveBlending })); halo.scale.set(4, 4, 1); m.add(halo);
  const p = { kind, x, z, y, mesh: m, active: true, onPick, idx, r: 3.2 }; pickups.push(p); return p;
}
function removePickup(p) { p.active = false; scene.remove(p.mesh); }
const CRYSTAL_POS = [[-60, -470], [250, -420], [-520, -60], [520, 120], [-300, 380], [160, 330], [380, -60], [-430, -430], [70, 470], [-560, 560], [600, -520], [362, -268]];
const PART_POS = [[318, -252], [355, -205], [300, -215]];
// Ring gates for the race
const gates = RACE_GATES.map((g, i) => { const a = Math.atan2(g.z, g.x); const m = new THREE.Mesh(new THREE.TorusGeometry(5, 0.35, 6, 28), ringMat.clone()); m.position.set(g.x, getGround(g.x, g.z) + 4.5, g.z); m.rotation.y = -a; m.visible = false; scene.add(m); return { x: g.x, z: g.z, mesh: m }; });

// =====================================================================
// VEHICLES
// =====================================================================
const V = {};
const vehicles = [];
function addVehicle(type, mesh, x, z, yaw, o) {
  const v = Object.assign({ type, mesh, pos: new THREE.Vector3(x, 0, z), yaw, speed: 0, vy: 0, pitch: 0, roll: 0, lastG: 0, air: 0, wheelRot: 0, steer: 0, alt: 0, vx: 0, vz: 0, yawRate: 0, hp: 100, maxHp: 100, home: [x, z, yaw], sp: 0, spv: 0, sr: 0, srv: 0, sy: 0, syv: 0, sink: 0, tow: 0 }, o); v.hp = v.maxHp;
  v.pos.y = getGround(x, z) + v.ride; v.lastG = v.pos.y; mesh.position.copy(v.pos); mesh.rotation.order = 'YXZ'; mesh.rotation.y = yaw; scene.add(mesh); vehicles.push(v); return v;
}
V.buggy = addVehicle('buggy', buggyMesh(), -31, 26, Math.PI, { ride: 0, r: 1.7, max: 24, acc: 12, turn: 1.75, seatOff: new THREE.Vector3(0.42, 0.24, -0.1), name: 'vBuggy', enterR: 3.2, maxHp: 120 });
V.hover = addVehicle('hover', hoverMesh(), -136, 117, 2.4, { ride: 0.55, r: 1.3, max: 31, acc: 15, turn: 2.1, seatOff: new THREE.Vector3(0, 0.38, -0.35), name: 'vHover', enterR: 2.8, maxHp: 80 });
V.ship = addVehicle('ship', shipMesh(), SITE.crash.x, SITE.crash.z, 0.5, { ride: 1.45, r: 3.5, max: 70, acc: 22, turn: 1.25, seatOff: null, name: 'vShip', enterR: 5.5, maxHp: 220 });
V.truck = addVehicle('truck', truckMesh(), 0, 0, 0, { ride: 0, r: 3.2, max: 9, npc: true });
// truck route: farm -> village -> scrapyard (ping-pong)
const truckPath = ROADS[1].pts.slice().reverse().concat(ROADS[0].pts.slice(1));
const truckAI = { i: 0, dir: 1, wait: 0 };
// Small extra life: drones + birds
const droneMat = stdMat(0x3a3f46); const drones = [];
for (let i = 0; i < 2; i++) { const g = new THREE.Group(); mk(G.box, droneMat, 0, 0, 0, 1.0, 0.25, 1.0, 0, 0, 0, g); mk(G.box, partMat, 0, -0.35, 0, 0.6, 0.45, 0.6, 0, 0, 0, g); for (const [a, b] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) mk(G.cyl10, droneMat, a * 0.8, 0.12, b * 0.8, 0.45, 0.03, 0.45, 0, 0, 0, g); scene.add(g); drones.push({ g, t: i * 3.1 }); }
const birdGeo = new THREE.BufferGeometry(); birdGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0.3, -0.9, 0.15, -0.2, 0, 0, -0.2, 0, 0, 0.3, 0, 0, -0.2, 0.9, 0.15, -0.2], 3)); birdGeo.computeVertexNormals();
const birds = new THREE.InstancedMesh(birdGeo, new THREE.MeshBasicMaterial({ color: 0x2a2a2a, side: THREE.DoubleSide }), 14); birds.frustumCulled = false; scene.add(birds);

// =====================================================================
// PEOPLE
// =====================================================================
const NPC = {};
const R0 = rng(77);
const player = { h: makeHuman({ shirt: 0x2d6f73, sleeve: 0x2d6f73, fore: 0x2d6f73, pants: 0x295f63, skin: 0xc68e6a, hair: 0x2a1a10, style: 'short', shoes: 0x23201c, x: -146, z: 136, yaw: 2.5 }), vx: 0, vz: 0, vy: 0, ground: true, veh: null, pos: new THREE.Vector3(-146, 0, 136), hp: 100, hurtT: 9 };
player.pos.y = getH(-146, 136); player.h.y = player.pos.y;
function named(id, o) { const h = makeHuman(o); h.npcId = id; h.home = { x: o.x, z: o.z, yaw: o.yaw }; NPC[id] = h; h.y = getH(o.x, o.z); h.baseExpr = o.expr || 'neutral'; return h; }
named('lia', { shirt: 0x34506e, sleeve: 0x8c5b3f, fore: 0xe2b28c, pants: 0x34506e, skin: 0xe2b28c, hair: 0x8f8a84, style: 'bun', shoes: 0x5a3a22, x: -31, z: 18.5, yaw: Math.PI, scale: 0.96, nm: 'Lia', role: ['mecânica', 'mechanic'] });
named('rafa', { shirt: 0xf2b630, sleeve: 0xf2b630, fore: 0x9a6542, pants: 0x3b4a7a, shinC: 0x9a6542, shoes: 0xd23a2a, skin: 0x9a6542, hair: 0x111111, hairC: 0xd23a2a, style: 'cap', x: -141, z: 121, yaw: -0.8, scale: 0.8, expr: 'smile', nm: 'Rafa', role: ['mensageiro, 14 anos', 'courier, age 14'] });
named('bento', { shirt: 0xa8322b, sleeve: 0xa8322b, fore: 0xa8322b, pants: 0x4a3c2c, skin: 0xc68b62, hair: 0xe6e2da, hairC: 0xd9c08a, style: 'straw', beard: true, beardC: 0xe6e2da, build: 1.13, shoes: 0x3a2a1a, x: -349, z: -247, yaw: 0.6, nm: 'Bento', role: ['fazendeiro e prefeito', 'farmer and mayor'] });
named('iara', { shirt: 0x3a7d8c, sleeve: 0xf3f3f0, fore: 0xf3f3f0, coat: 0xf3f3f0, coatLen: 1.15, pants: 0x2a2f3a, skin: 0x6b4430, hair: 0x15100c, style: 'pony', glasses: true, shoes: 0x1a1a1a, x: 424, z: 371, yaw: -2.3, nm: 'Iara', role: ['astrônoma', 'astronomer'] });
const VNAMES = ['Tânia', 'Joca', 'Marli', 'Beto', 'Nina', 'Cícero', 'Sol', 'Duda', 'Zé', 'Lúcia', 'Ravi', 'Dora', 'Téo Velho', 'Ana', 'Ciça', 'Mauro', 'Bia', 'Nico', 'Rosa', 'Caio'];
const SHIRTS = [0x6b8e5a, 0x7a4e7e, 0xc9774a, 0x3f6fa3, 0xd8cfa8, 0x9c3d3d, 0x4b7d7a, 0xe0b04a, 0x5a5a6a, 0xb86b8e];
const PANTS = [0x2e3440, 0x4a3c2c, 0x34506e, 0x5b5b55, 0x2a2a2a];
const villNodes = [];
for (let s = -84; s <= 84; s += 14) { villNodes.push([s, 5.5], [s, -5.5], [5.5, s], [-5.5, s]); }
for (let a = 0; a < 6.28; a += 0.5) villNodes.push([Math.cos(a) * 9, Math.sin(a) * 9]);
const villagers = [];
function addVillager(nodes, x, z) {
  const r = R0, pick = a => a[(r() * a.length) | 0], fem = r() < 0.5, old = r() < 0.25, skin = pick(SKIN), shirt = pick(SHIRTS), pants = pick(PANTS);
  const hair = old ? pick([0xa8a49c, 0xe6e2da, 0xc9c4bb]) : pick(HAIRC.slice(0, 6).concat(r() < 0.15 ? [0x8a2e1a, 0x3a5fa0, 0xb0507a] : []));
  const style = fem ? pick(['long', 'bun', 'pony', 'afro', 'long', 'short']) : pick(['short', 'short', 'spiky', 'cap', 'afro', 'straw', old ? 'short' : 'spiky']);
  const shortSl = r() < 0.5, shorts = !fem && r() < 0.3, dress = fem && r() < 0.45;
  const h = makeHuman({ shirt, sleeve: shirt, fore: shortSl ? skin : shirt, pants: dress ? 0x2e3440 : pants, shinC: shorts ? skin : undefined, skin, hair, hairC: style === 'cap' ? pick([0x2e86c1, 0xc0392b, 0x239b56, 0x333333]) : style === 'straw' ? 0xd9c08a : hair,
    style, beard: !fem && r() < 0.3, glasses: r() < 0.18, coat: dress ? pick(SHIRTS) : 0, coatLen: 0.75 + r() * 0.3, build: fem ? 0.93 : 1 + r() * 0.12, shoes: pick([0x2a2622, 0x4a3020, 0x6b6b6b, 0x8a2e1a, 0xe8e4dc]), x, z, yaw: r() * 6, scale: (fem ? 0.88 : 0.93) + r() * 0.12, expr: r() < 0.4 ? 'smile' : 'neutral' });
  h.baseExpr = h.expr;
  h.nm = VNAMES[villagers.length % VNAMES.length]; h.y = getH(x, z); h.ai = { nodes, tx: x, tz: z, wait: r() * 4, flee: 0, cool: 0 }; h.generic = true; villagers.push(h); return h;
}
for (let i = 0; i < 18; i++) { const n = villNodes[(R0() * villNodes.length) | 0]; addVillager(villNodes, n[0], n[1]); }
const farmNodes = []; for (let i = 0; i < 10; i++) farmNodes.push([SITE.farm.x - 30 + R0() * 60, SITE.farm.z - 20 + R0() * 50]);
for (let i = 0; i < 3; i++) addVillager(farmNodes, farmNodes[i][0], farmNodes[i][1]);
const scrapNodes = [[340, -220], [320, -240], [345, -250], [310, -225]]; addVillager(scrapNodes, 340, -220).nm = 'Ferrugem';

// =====================================================================
// GRASS — toroidal instanced patch that follows the camera (high quality)
// =====================================================================
const GC = 1.6, GW = 46, GRASS_N = GW * GW;
const grassGeo = (() => { const P = [], C = []; for (let k = 0; k < 3; k++) { const a = k * Math.PI / 3, cx = Math.cos(a) * 0.09, cz = Math.sin(a) * 0.09, ox = Math.cos(a + 1.2) * 0.12, oz = Math.sin(a + 1.2) * 0.12;
  P.push(-cx, 0, -cz, cx, 0, cz, ox, 0.62, oz); C.push(0.7, 0.75, 0.62, 0.7, 0.75, 0.62, 1.3, 1.35, 1.05); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals();
  const n = g.attributes.normal.array; for (let i = 0; i < n.length; i += 3) { n[i] = 0; n[i + 1] = 1; n[i + 2] = 0; } return g; })();
const grass = new THREE.InstancedMesh(grassGeo, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), GRASS_N);
grass.frustumCulled = false; grass.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
for (let i = 0; i < GRASS_N; i++) { grass.setColorAt(i, _col.setRGB(0.4, 0.5, 0.25)); grass.setMatrixAt(i, ZERO); }
scene.add(grass);
let grassCX = 1e9, grassCZ = 1e9;
function updateGrass(force) {
  const cx = Math.floor(camera.position.x / GC), cz = Math.floor(camera.position.z / GC);
  if (!force && cx === grassCX && cz === grassCZ) return; grassCX = cx; grassCZ = cz;
  const h0 = GW >> 1;
  for (let j = cz - h0; j < cz + h0; j++) for (let i = cx - h0; i < cx + h0; i++) {
    const idx = (((i % GW) + GW) % GW) * GW + (((j % GW) + GW) % GW);
    const r1 = hash2(i, j), r2 = hash2(j + 91, i - 37), x = (i + r1) * GC, z = (j + r2) * GC;
    if (Math.abs(x) > 780 || Math.abs(z) > 780) { grass.setMatrixAt(idx, ZERO); continue; }
    const gi = clamp(Math.round((x + HALF) / CELL), 0, N - 1), gj = clamp(Math.round((z + HALF) / CELL), 0, N - 1), k = gj * N + gi, y = getH(x, z);
    const dens = vnoise(x * 0.05, z * 0.05);
    if (y < WATER + 0.8 || y > 150 || ROADD[k] < 5 || NRM[k * 3 + 1] < 0.8 || dens < 0.18) { grass.setMatrixAt(idx, ZERO); continue; }
    const s = 0.45 + dens * 0.6 + r1 * 0.25; _q4.setFromAxisAngle(_UP, r2 * 6.28); _m4.compose(_v4.set(x, y - 0.05, z), _q4, _s4.set(s * 1.4, s, s * 1.4)); grass.setMatrixAt(idx, _m4);
    grass.setColorAt(idx, _col.setRGB(COL[k * 3] * 1.1, COL[k * 3 + 1] * 1.12, COL[k * 3 + 2] * 1.0));
  }
  grass.instanceMatrix.needsUpdate = true; grass.instanceColor.needsUpdate = true;
}

// =====================================================================
// INPUT
// =====================================================================
const keys = new Set(); const pressed = new Set();
const inp = { mx: 0, my: 0, up: false, down: false, e: false, upEdge: false, camDX: 0, camDY: 0, lastCam: -9, touchMag: 0, fire: false, aim: false, swap: false, sel1: false, sel2: false, mFire: false, mAim: false };
addEventListener('keydown', e => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault();
  if (!keys.has(e.code)) pressed.add(e.code); keys.add(e.code); audioUnlock();
});
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
const cv = renderer.domElement;
let dragging = false, locked = false;
cv.addEventListener('mousedown', e => { audioUnlock(); if (game.state === 'play' && !IS_TOUCH) { if (!locked && cv.requestPointerLock) { try { const p = cv.requestPointerLock(); if (p && p.catch) p.catch(() => {}); } catch (err) {} } else if (locked) { if (e.button === 0) inp.mFire = true; if (e.button === 2) inp.mAim = true; } if (e.button === 2) inp.mAim = true; dragging = true; } });
addEventListener('mouseup', e => { dragging = false; if (e.button === 0) inp.mFire = false; if (e.button === 2) inp.mAim = false; });
cv.addEventListener('contextmenu', e => e.preventDefault());
document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === cv; });
addEventListener('mousemove', e => { if (game.state !== 'play') return; if (locked || dragging) { inp.camDX += e.movementX || 0; inp.camDY += e.movementY || 0; inp.lastCam = now; } });
// touch: joystick + camera drag + buttons
const joy = $('joy'), knob = $('joyKnob'); let joyId = null, camId = null, jcx = 0, jcy = 0, jr = 60, camLX = 0, camLY = 0;
const touchBtn = { tE: false, tUp: false, tDown: false, tFire: false, tSwap: false };
joy.addEventListener('touchstart', e => { e.preventDefault(); audioUnlock(); const tt = e.changedTouches[0]; joyId = tt.identifier; const b = joy.getBoundingClientRect(); jcx = b.left + b.width / 2; jcy = b.top + b.height / 2; jr = b.width / 2; moveJoy(tt); }, { passive: false });
function moveJoy(tt) { let dx = tt.clientX - jcx, dy = tt.clientY - jcy; const d = Math.hypot(dx, dy), m = Math.min(d, jr); if (d > 0) { dx = dx / d * m; dy = dy / d * m; } knob.style.transform = `translate(${dx}px,${dy}px)`; inp.tjx = dx / jr; inp.tjy = -dy / jr; }
for (const id of ['tE', 'tUp', 'tDown', 'tFire', 'tSwap']) { const b = $(id);
  b.addEventListener('touchstart', e => { e.preventDefault(); audioUnlock(); touchBtn[id] = true; if (id === 'tE') pressed.add('TouchE'); if (id === 'tUp') pressed.add('TouchUp'); if (id === 'tSwap') pressed.add('TouchSwap'); }, { passive: false });
  b.addEventListener('touchend', e => { e.preventDefault(); touchBtn[id] = false; }, { passive: false }); b.addEventListener('touchcancel', () => touchBtn[id] = false); }
cv.addEventListener('touchstart', e => { e.preventDefault(); audioUnlock(); for (const tt of e.changedTouches) if (camId === null) { camId = tt.identifier; camLX = tt.clientX; camLY = tt.clientY; } }, { passive: false });
addEventListener('touchmove', e => { for (const tt of e.changedTouches) { if (tt.identifier === joyId) moveJoy(tt); else if (tt.identifier === camId) { inp.camDX += (tt.clientX - camLX) * 1.6; inp.camDY += (tt.clientY - camLY) * 1.6; camLX = tt.clientX; camLY = tt.clientY; inp.lastCam = now; } } }, { passive: false });
const endTouch = e => { for (const tt of e.changedTouches) { if (tt.identifier === joyId) { joyId = null; inp.tjx = 0; inp.tjy = 0; knob.style.transform = ''; } if (tt.identifier === camId) camId = null; } };
addEventListener('touchend', endTouch); addEventListener('touchcancel', endTouch);
function readInput() {
  const k = c => keys.has(c);
  let mx = (k('KeyD') || k('ArrowRight') ? 1 : 0) - (k('KeyA') || k('ArrowLeft') ? 1 : 0), my = (k('KeyW') || k('ArrowUp') ? 1 : 0) - (k('KeyS') || k('ArrowDown') ? 1 : 0);
  let up = k('Space') || touchBtn.tUp, down = k('ShiftLeft') || k('ShiftRight') || k('KeyC') || touchBtn.tDown;
  let e = pressed.has('KeyE') || pressed.has('TouchE'), upEdge = pressed.has('Space') || pressed.has('TouchUp');
  let fire = k('KeyF') || k('KeyJ') || inp.mFire || touchBtn.tFire, aim = inp.mAim || k('KeyR'), swap = pressed.has('KeyQ') || pressed.has('TouchSwap'); inp.sel1 = pressed.has('Digit1') && game.state === 'play'; inp.sel2 = pressed.has('Digit2') && game.state === 'play';
  if (inp.tjx || inp.tjy) { mx = inp.tjx; my = inp.tjy; }
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const gp of pads) { if (!gp) continue; const dz = v => Math.abs(v) < 0.18 ? 0 : v;
    if (dz(gp.axes[0]) || dz(gp.axes[1])) { mx = dz(gp.axes[0]); my = -dz(gp.axes[1]); }
    if (dz(gp.axes[2]) || dz(gp.axes[3])) { inp.camDX += dz(gp.axes[2]) * 14; inp.camDY += dz(gp.axes[3]) * 10; inp.lastCam = now; }
    const b = i => gp.buttons[i] && gp.buttons[i].pressed; up = up || b(0); down = down || b(1); fire = fire || b(7) || b(5); aim = aim || b(6); if (b(3) && !inp.gpY) swap = true; inp.gpY = b(3);
    if (b(2) && !inp.gpE) e = true; inp.gpE = b(2); if (b(0) && !inp.gpA) upEdge = true; inp.gpA = b(0);
    if (b(9) && !inp.gpS) pressed.add('Escape'); inp.gpS = b(9); if (game.state === 'dialog' && b(0) && !inp.gpA2) e = true; inp.gpA2 = b(0); break; }
  inp.mx = clamp(mx, -1, 1); inp.my = clamp(my, -1, 1); inp.up = up; inp.down = down; inp.e = e; inp.upEdge = upEdge; inp.fire = fire; inp.aim = aim; inp.swap = swap; inp.touchMag = Math.hypot(inp.tjx || 0, inp.tjy || 0);
}

// =====================================================================
// AUDIO (WebAudio synth, no files)
// =====================================================================
let noiseBuf = null, sfxT = {};
let AC = null, master = null, engOsc = null, engGain = null, engFilt = null, windGain = null, windFilt = null, musicGain = null;
function audioUnlock() {
  if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
  try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  master = AC.createGain(); master.gain.value = prefs.mute ? 0 : 0.8; master.connect(AC.destination);
  engOsc = AC.createOscillator(); engOsc.type = 'sawtooth'; engFilt = AC.createBiquadFilter(); engFilt.type = 'lowpass'; engFilt.frequency.value = 400; engGain = AC.createGain(); engGain.gain.value = 0;
  engOsc.connect(engFilt); engFilt.connect(engGain); engGain.connect(master); engOsc.start();
  const nb = AC.createBuffer(1, AC.sampleRate * 2, AC.sampleRate), d = nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const ns = AC.createBufferSource(); ns.buffer = nb; ns.loop = true; windFilt = AC.createBiquadFilter(); windFilt.type = 'bandpass'; windFilt.frequency.value = 500; windFilt.Q.value = 0.6; windGain = AC.createGain(); windGain.gain.value = 0.02;
  ns.connect(windFilt); windFilt.connect(windGain); windGain.connect(master); ns.start();
  noiseBuf = nb; musicGain = AC.createGain(); musicGain.gain.value = 0.05; musicGain.connect(master); musicLoop();
}
function setMute(m) { prefs.mute = m; savePrefs(); if (master) master.gain.setTargetAtTime(m ? 0 : 0.8, AC.currentTime, 0.05); refreshTexts(); }
function tone(f, dur, type, vol, slide, delay) { if (!AC || prefs.mute) return; const t0 = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain(); o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05); }
const sfx = {
  blip: () => tone(660, 0.07, 'square', 0.05), pick: () => { tone(880, 0.12, 'sine', 0.2); tone(1320, 0.18, 'sine', 0.16, 0, 0.07); tone(1760, 0.25, 'sine', 0.12, 0, 0.14); },
  enter: () => { tone(220, 0.12, 'triangle', 0.2, 330); }, exit: () => tone(330, 0.12, 'triangle', 0.18, 200), thump: () => tone(90, 0.2, 'sine', 0.35, 45),
  quest: () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.35, 'triangle', 0.16, 0, i * 0.11)); }, deny: () => tone(160, 0.18, 'square', 0.08, 120),
  step: () => tone(120 + Math.random() * 40, 0.04, 'triangle', 0.035), jump: () => tone(300, 0.12, 'sine', 0.08, 520), gate: () => { tone(988, 0.1, 'square', 0.07); tone(1318, 0.18, 'square', 0.06, 0, 0.08); },
  signal: () => { for (let i = 0; i < 3; i++) tone(1180, 0.09, 'sine', 0.08, 0, i * 0.16); },
};
function noise(dur, vol, f, q, type, delay, f2) { if (!AC || prefs.mute || !noiseBuf) return; const t0 = AC.currentTime + (delay || 0), src = AC.createBufferSource(), fl = AC.createBiquadFilter(), g = AC.createGain(); src.buffer = noiseBuf; fl.type = type || 'lowpass'; fl.frequency.setValueAtTime(f || 1200, t0); if (f2) fl.frequency.exponentialRampToValueAtTime(f2, t0 + dur); fl.Q.value = q || 0.8;
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); src.connect(fl); fl.connect(g); g.connect(master); src.start(t0, Math.random() * 1.5); src.stop(t0 + dur + 0.05); }
function rl(k, ms) { const t = performance.now(); if (sfxT[k] && t - sfxT[k] < ms) return false; sfxT[k] = t; return true; }
Object.assign(sfx, {
  shot: w => { if (w === 'rifle') { tone(220, 0.22, 'sawtooth', 0.12, 60); noise(0.25, 0.25, 2400, 0.7, 'lowpass', 0, 300); } else if (w === 'cannon') { tone(520, 0.08, 'square', 0.05, 180); noise(0.08, 0.08, 3000); } else { tone(880, 0.1, 'square', 0.06, 220); noise(0.07, 0.07, 4000, 1, 'highpass'); } },
  eshot: p => { if (!rl('es', 70)) return; const d = p ? p.distanceTo(camera.position) : 20, v = clamp(1.2 - d / 80, 0.1, 1); tone(420, 0.12, 'sawtooth', 0.05 * v, 900); },
  hit: () => { if (rl('hit', 40)) { tone(1500, 0.05, 'square', 0.05); noise(0.06, 0.08, 5000, 1, 'highpass'); } },
  boom: (s) => { s = s || 1; noise(0.9 * s, 0.5 * Math.min(1, s), 900, 0.7, 'lowpass', 0, 60); tone(90, 0.7 * s, 'sine', 0.4, 30); },
  hurt: () => { if (rl('hurt', 120)) { tone(180, 0.15, 'sawtooth', 0.09, 90); noise(0.12, 0.12, 900); } },
  alarm: () => { for (let i = 0; i < 4; i++) tone(i % 2 ? 660 : 880, 0.22, 'square', 0.05, 0, i * 0.24); },
  crash: s => { if (!rl('crash', 150)) return; const v = clamp(s / 20, 0.15, 1); noise(0.35, 0.45 * v, 1500, 0.6, 'lowpass', 0, 200); tone(70, 0.3, 'sine', 0.35 * v, 35); if (s > 10) noise(0.5, 0.15 * v, 6000, 2, 'bandpass', 0.03, 2500); },
  splash: () => { if (rl('spl', 400)) noise(0.7, 0.25, 1800, 0.5, 'lowpass', 0, 300); },
  screech: () => { if (rl('scr', 260)) noise(0.3, 0.05, 2600, 6, 'bandpass'); },
  thud: () => { if (rl('thud', 100)) { tone(110, 0.18, 'sine', 0.3, 50); noise(0.15, 0.2, 700); } },
  shout: () => { if (rl('shout', 300)) { tone(380, 0.18, 'sawtooth', 0.04, 250); tone(300, 0.2, 'sawtooth', 0.04, 200, 0.17); } },
});
// emotional swells layered over the ambient loop
const SWELLS = { loss: [[220, 261.6, 329.6], [174.6, 220, 261.6], [196, 246.9, 293.7], [164.8, 207.7, 246.9]], teo: [[220, 261.6, 329.6], [174.6, 220, 261.6], [130.8, 196, 261.6], [196, 246.9, 293.7], [220, 277.2, 329.6]], victory: [[261.6, 329.6, 392], [349.2, 440, 523.3], [392, 493.9, 587.3], [523.3, 659.3, 784]], dread: [[110, 130.8, 155.6], [103.8, 123.5, 155.6]] };
const MELO = { loss: [659.3, 587.3, 523.3, 493.9, 440], teo: [659.3, 587.3, 523.3, 587.3, 659.3, 783.9, 659.3, 523.3], victory: [523.3, 659.3, 784, 1046.5, 987.8, 1046.5], dread: [] };
function musicSwell(kind) {
  if (!AC || prefs.mute) return; const ch = SWELLS[kind], mel = MELO[kind], t0 = AC.currentTime, step = kind === 'victory' ? 0.9 : 1.8; game.swellT = now + ch.length * step;
  ch.forEach((c, i) => { for (const f of c) for (const det of [-5, 5]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = kind === 'dread' ? 'sawtooth' : 'triangle'; o.frequency.value = f; o.detune.value = det; const a = t0 + i * step; g.gain.setValueAtTime(0.0001, a); g.gain.linearRampToValueAtTime(kind === 'dread' ? 0.05 : 0.09, a + step * 0.5); g.gain.linearRampToValueAtTime(0.0001, a + step * 1.4); o.connect(g); g.connect(master); o.start(a); o.stop(a + step * 1.5); } });
  mel.forEach((f, i) => tone(f, step * 0.9, 'sine', 0.09, 0, 0.3 + i * step * ch.length / Math.max(1, mel.length)));
}
const CHORDS = [[220, 277.2, 329.6], [196, 246.9, 293.7], [174.6, 220, 261.6], [196, 246.9, 329.6]];
let chordI = 0;
let beat = 0;
function combatBar() { // 4 beats @ 140bpm: kick, snare, bass pulse
  const t0 = AC.currentTime + 0.02, bt = 60 / 140, root = [110, 110, 98, 130.8][beat++ % 4];
  for (let i = 0; i < 4; i++) { const a = t0 + i * bt; const o = AC.createOscillator(), g = AC.createGain(); o.frequency.setValueAtTime(140, a); o.frequency.exponentialRampToValueAtTime(40, a + 0.15); g.gain.setValueAtTime(0.5, a); g.gain.exponentialRampToValueAtTime(0.0001, a + 0.2); o.connect(g); g.connect(musicGain); o.start(a); o.stop(a + 0.25);
    if (i % 2) { const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g2 = AC.createGain(); src.buffer = noiseBuf; f.type = 'highpass'; f.frequency.value = 1500; g2.gain.setValueAtTime(0.35, a); g2.gain.exponentialRampToValueAtTime(0.0001, a + 0.15); src.connect(f); f.connect(g2); g2.connect(musicGain); src.start(a, Math.random()); src.stop(a + 0.2); }
    for (let k = 0; k < 2; k++) { const b = AC.createOscillator(), fl = AC.createBiquadFilter(), g3 = AC.createGain(), aa = a + k * bt / 2; b.type = 'sawtooth'; b.frequency.value = root * (k ? 1 : 0.5) ; fl.type = 'lowpass'; fl.frequency.value = 700; g3.gain.setValueAtTime(0.16, aa); g3.gain.exponentialRampToValueAtTime(0.0001, aa + bt * 0.45); b.connect(fl); fl.connect(g3); g3.connect(musicGain); b.start(aa); b.stop(aa + bt * 0.5); } }
  if (Math.random() < 0.7) { const f = root * 4 * [1, 1.189, 1.335, 1.498][(Math.random() * 4) | 0]; tone(f, bt * 1.5, 'square', 0.025, 0, bt * 2); }
  return bt * 4;
}
function musicLoop() {
  if (!AC) return;
  if (game && game.combat && game.state !== 'menu' && !prefs.mute) { musicGain.gain.setTargetAtTime(0.09, AC.currentTime, 0.5); const d = combatBar(); setTimeout(musicLoop, d * 1000); return; }
  musicGain.gain.setTargetAtTime(game && game.swellT > now ? 0.02 : 0.05, AC.currentTime, 1);
  const t0 = AC.currentTime, ch = CHORDS[chordI++ % CHORDS.length], dur = 6;
  for (const f of ch) for (const det of [-3, 3]) { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.value = f * (game && game.flags && game.flags.towerLit ? 1.5 : 1); o.detune.value = det; g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(0.25, t0 + 2); g.gain.linearRampToValueAtTime(0.0001, t0 + dur + 0.8); o.connect(g); g.connect(musicGain); o.start(t0); o.stop(t0 + dur + 1); }
  if (Math.random() < 0.6) { const f = ch[(Math.random() * 3) | 0] * 2; const o = AC.createOscillator(), g = AC.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, t0 + 1); g.gain.linearRampToValueAtTime(0.12, t0 + 1.2); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 4); o.connect(g); g.connect(musicGain); o.start(t0 + 1); o.stop(t0 + 4.2); }
  setTimeout(musicLoop, dur * 1000);
}
function updateAudio(dt) {
  if (!AC) return; const v = player.veh; const sp = v ? Math.abs(v.speed) : 0, tt = AC.currentTime;
  if (v) { const base = v.type === 'buggy' ? 55 : v.type === 'hover' ? 110 : 70; engOsc.type = v.type === 'buggy' ? 'sawtooth' : 'triangle'; engOsc.frequency.setTargetAtTime(base + sp * (v.type === 'ship' ? 2.2 : 4.5), tt, 0.08); engFilt.frequency.setTargetAtTime(300 + sp * 40, tt, 0.1); engGain.gain.setTargetAtTime(0.05 + Math.min(0.09, sp * 0.004), tt, 0.1); }
  else engGain.gain.setTargetAtTime(0, tt, 0.15);
  const alt = player.pos.y; windGain.gain.setTargetAtTime(0.015 + Math.min(0.1, sp * 0.0015 + Math.max(0, alt - 60) * 0.0004), tt, 0.3); windFilt.frequency.setTargetAtTime(400 + sp * 12, tt, 0.3);
}

// =====================================================================
// CAMERA
// =====================================================================
const cam = { yaw: 2.5, pitch: 0.28, dist: 5.5, shake: 0, fov: 62, focus: new THREE.Vector3(), pos: new THREE.Vector3() };
const _cv = new THREE.Vector3(), _cf = new THREE.Vector3();
const cc = { pos: new THREE.Vector3(), look: new THREE.Vector3(), on: false }, _k = new THREE.Vector3(), _nn = new THREE.Vector3(), _dd = new THREE.Vector3();
function headPos(h, out) { out.setFromMatrixPosition(h.headM); out.y += 0.2 * h.scale; return out; }
function cineCam(dt) {
  const npc = dlg.npc, sp = dlg.lines[dlg.i] ? dlg.lines[dlg.i][0] : 'kai', kaiTalks = sp === 'kai' || sp === 'log';
  headPos(player.h, _k); headPos(npc, _nn); if (!player.h.visible) _k.copy(player.veh.pos).y += 2;
  const A = kaiTalks ? _nn : _k, B = kaiTalks ? _k : _nn; _dd.subVectors(B, A); _dd.y = 0; const d = Math.max(0.6, _dd.length()); _dd.divideScalar(d);
  const rx = -_dd.z, rz = _dd.x, back = 0.95 + d * 0.12;
  _cv.set(A.x - _dd.x * back + rx * 0.5, A.y + 0.12, A.z - _dd.z * back + rz * 0.5); const g = getGround(_cv.x, _cv.z) + 0.4; if (_cv.y < g) _cv.y = g;
  _cf.copy(B); _cf.y -= 0.05;
  if (!cc.on || cc.pos.distanceTo(_cv) > 12) { cc.pos.copy(_cv); cc.look.copy(_cf); cc.on = true; }
  const k = 1 - Math.exp(-dt * 4); cc.pos.lerp(_cv, k); cc.look.lerp(_cf, k);
  camera.position.copy(cc.pos); camera.lookAt(cc.look); if (Math.abs(camera.fov - 45) > 0.05) { camera.fov = cam.fov = 45; camera.updateProjectionMatrix(); }
  cam.focus.copy(player.veh ? player.veh.pos : player.pos).y += 1.6;
}
function updateCamera(dt) {
  const v = player.veh;
  const cine = game.state === 'dialog' && dlg && dlg.npc && !dlg.choice && (!v || v.type !== 'ship');
  document.body.classList.toggle('cinematic', !!(game.state === 'dialog' && dlg && !dlg.choice) || game.state === 'cine');
  if (cine) { cineCam(dt); return; } cc.on = false;
  cam.yaw -= inp.camDX * 0.0032; cam.pitch = clamp(cam.pitch + inp.camDY * 0.0028, -0.35, 1.25); inp.camDX = 0; inp.camDY = 0;
  let dist = 5.2, fh = 1.6, fovT = 62;
  if (v) {
    dist = v.type === 'ship' ? 15 : v.type === 'hover' ? 7.2 : 8; fh = v.type === 'ship' ? 2.5 : 1.8; fovT = 62 + Math.min(16, Math.abs(v.speed) * (v.type === 'ship' ? 0.16 : 0.35));
    if (now - inp.lastCam > 1.4 && Math.abs(v.speed) > 2) { cam.yaw += angDiff(cam.yaw, v.yaw + (v.speed < -1 ? Math.PI : 0)) * (1 - Math.exp(-dt * 2.2)); cam.pitch += (((v.type === 'ship') ? 0.22 : 0.2) - cam.pitch) * (1 - Math.exp(-dt * 1.5)); }
    _cf.set(v.pos.x, v.pos.y + fh, v.pos.z);
  } else _cf.set(player.pos.x, player.pos.y + fh, player.pos.z);
  const sh = !v && cbt.drawn ? (cbt.aiming ? 0.8 : 0.62) : 0; if (!v && cbt.drawn) { dist = cbt.aiming ? 2.5 : 3.7; fovT = cbt.aiming ? 46 : 58; }
  if (sh) { _cf.x += -Math.cos(cam.yaw) * sh; _cf.z += Math.sin(cam.yaw) * sh; _cf.y -= 0.05; }
  cam.focus.lerp(_cf, v ? 1 - Math.exp(-dt * 14) : 1 - Math.exp(-dt * 18));
  cam.dist += (dist - cam.dist) * (1 - Math.exp(-dt * (sh ? 8 : 3)));
  const cp = Math.cos(cam.pitch), sp = Math.sin(cam.pitch);
  _cv.set(cam.focus.x - Math.sin(cam.yaw) * cp * cam.dist, cam.focus.y + sp * cam.dist, cam.focus.z - Math.cos(cam.yaw) * cp * cam.dist);
  const g = getGround(_cv.x, _cv.z) + 0.6; if (_cv.y < g) _cv.y = g;
  camera.position.copy(_cv);
  if (cam.shake > 0) { cam.shake = Math.min(cam.shake, 1.2) - dt; const s = cam.shake * 0.35; camera.position.x += (Math.random() - 0.5) * s; camera.position.y += (Math.random() - 0.5) * s; }
  camera.lookAt(cam.focus);
  cam.fov += (fovT - cam.fov) * (1 - Math.exp(-dt * 3)); if (Math.abs(camera.fov - cam.fov) > 0.05) { camera.fov = cam.fov; camera.updateProjectionMatrix(); }
}

// =====================================================================
// STORY — dialogues  [speaker, pt, en]
// =====================================================================
const SPK = { kai: 'Kai', lia: 'Lia', rafa: 'Rafa', bento: 'Bento', iara: 'Iara', teo: 'Teo', log: 'Kai' };
const SPKROLE = { kai: ['piloto da Frota Aurora', 'Aurora Fleet pilot'], log: ['registro de voo', 'flight log'], teo: ['gravação, 9 anos atrás', 'recording, 9 years ago'] };
const DLG = {
  intro: [
    ['log', 'Registro de voo. Kai Duarte, Frota Aurora. A batalha em órbita acabou… ganhamos, eu acho.', 'Flight log. Kai Duarte, Aurora Fleet. The orbital battle is over… we won, I think.'],
    ['log', 'Meu caça não teve a mesma sorte. Nem o rádio. Caí num vale que não aparece em mapa nenhum.', 'My fighter wasn\'t so lucky. Neither was the radio. I came down in a valley that isn\'t on any map.'],
    ['log', '…Espera. Tem alguém correndo pra cá.', '…Wait. Someone\'s running this way.'],
  ],
  m1_rafa: [
    ['rafa', 'CARACA! Você caiu do céu! Tipo, literalmente! Tá vivo?', 'WHOA! You fell out of the sky! Like, literally! You alive?', { expr: { rafa: 'surprise' }, pose: { rafa: 'cheer' } }],
    ['kai', 'Mais ou menos. Onde eu tô?', 'Mostly. Where am I?', { expr: { rafa: 'smile' }, pose: { rafa: null } }],
    ['rafa', 'Horizonte 9! Último vale do mapa. Ninguém pousa aqui desde a guerra — nem a torre de rádio funciona.', 'Horizonte 9! Last valley on the map. Nobody\'s landed here since the war — even the radio tower\'s dead.'],
    ['rafa', 'Sua nave tá frita. Só a Dona Lia conserta isso. Pega minha hover e vai pra vila, ali pro oeste. Eu corro mais rápido que ela mesmo!', 'Your ship\'s toast. Only Lia can fix that. Take my hover and head to the village, west of here. I run faster than it anyway!'],
  ],
  m1_lia: [
    ['lia', 'Mais um piloto caindo no meu quintal. Da última vez não terminou bem.', 'Another pilot falling into my backyard. Last time didn\'t end well.', { expr: { lia: 'sad' } }],
    ['kai', 'Só preciso consertar a nave e sumir daqui.', 'I just need to fix my ship and get out of here.'],
    ['lia', 'Todo mundo precisa de alguma coisa. Sua nave precisa de três peças que eu não tenho.', 'Everybody needs something. Your ship needs three parts I don\'t have.'],
    ['lia', 'O ferro-velho, a sudoeste, tá cheio de carcaça da guerra. Leva meu buggy. Arranhou, pagou.', 'The scrapyard to the southwest is full of war wrecks. Take my buggy. Scratch it, you pay for it.', { expr: { lia: 'neutral' } }],
    ['lia', 'E leva isso. Lá ainda tem drone dos Saqueadores que às vezes acorda. Mira no olho vermelho.', 'And take this. Some Raider drones out there still wake up now and then. Aim for the red eye.', { pose: { lia: 'point' } }],
    ['kai', 'Saqueadores?', 'Raiders?'],
    ['lia', 'Os invasores de nove anos atrás. Foram embora… mas deixaram os cachorros.', 'The invaders from nine years ago. They left… but they left their dogs behind.', { pose: { lia: null }, expr: { lia: 'angry' } }],
  ],
  m2_lia: [
    ['lia', 'Drones acordados no ferro-velho? Isso não acontecia fazia anos.', 'Drones awake at the scrapyard? That hasn\'t happened in years.', { expr: { lia: 'surprise' } }],
    ['lia', 'Célula de fusão, estabilizador e um giroscópio inteiro. Você tem sorte, piloto.', 'Fusion cell, stabilizer and an intact gyro. You\'re lucky, pilot.', { expr: { lia: 'neutral' } }],
    ['lia', 'Vou precisar de tempo. Enquanto isso, se faça útil — o Rafa tá te procurando na praça.', 'I\'ll need time. Meanwhile, make yourself useful — Rafa\'s looking for you at the plaza.'],
    ['lia', 'Ah, e eu vendo upgrades. Créditos falam mais alto que charme.', 'Oh, and I sell upgrades. Credits talk louder than charm.'],
  ],
  m3_rafa: [
    ['rafa', 'Piloto! Preciso de um favor. O filtro de água do Seu Bento quebrou, e a peça nova chegou.', 'Pilot! I need a favor. Old Bento\'s water filter broke, and the new part just arrived.'],
    ['rafa', 'Só que eu tô de castigo — minha mãe descobriu que eu emprestei a hover pra um estranho que caiu do céu.', 'Except I\'m grounded — my mom found out I lent my hover to a stranger who fell from the sky.'],
    ['rafa', 'Leva pra fazenda, a sudeste. Se chegar em 90 segundos, ele até sorri. Talvez. Usa a hover, ela tá onde você deixou!', 'Take it to the farm, southeast. Under 90 seconds and he might even smile. Maybe. Use the hover, it\'s where you left it!'],
  ],
  m3_bento: [
    ['bento', 'Hm. Um piloto. Pilotos trouxeram a guerra pro nosso céu.', 'Hm. A pilot. Pilots brought the war into our sky.', { expr: { bento: 'angry' }, pose: { bento: 'angry' } }],
    ['kai', 'E pilotos tiraram ela de lá. Seu filtro.', 'And pilots took it back out. Your filter.'],
    ['bento', '…Obrigado. A Iara, lá no observatório, vive falando de um sinal. Todo dia. A cada nove minutos, certinho.', '…Thank you. Iara, up at the observatory, keeps talking about a signal. Every day. Every nine minutes, on the dot.'],
    ['bento', 'Se quer mesmo ajudar, sobe lá. Fica a noroeste, no morro. E vê se não derruba nada.', 'If you really want to help, go up there. Northwest, on the hill. And try not to crash anything.', { expr: { bento: 'smile' }, pose: { bento: null } }],
  ],
  m4_iara: [
    ['iara', 'Você é o piloto. Ótimo. Preciso de alguém que não tenha medo de altura nem de estatística.', 'You\'re the pilot. Good. I need someone afraid of neither heights nor statistics.'],
    ['iara', 'Há nove anos, um sinal se repete a cada nove minutos. O vale chama de "Sinal-9". Acham que é um fantasma.', 'For nine years, a signal has repeated every nine minutes. The valley calls it "Signal-9". They think it\'s a ghost.'],
    ['iara', 'Eu acho que é matemática. Instale relés nas três antenas marcadas no seu mapa e eu triangulo a origem.', 'I think it\'s math. Install relays on the three antennas marked on your map and I\'ll triangulate the source.'],
  ],
  m4_iara2: [
    ['iara', 'Você viu aquilo? Quando os relés ligaram, os drones acordaram. Todos ao mesmo tempo.', 'Did you see that? When the relays came on, the drones woke up. All at once.', { expr: { iara: 'surprise' } }],
    ['iara', 'O Sinal-9 não é só um chamado. Tem um segundo código por baixo… um código de bloqueio. É ele que mantém os drones dormindo.', 'Signal-9 isn\'t just a call. There\'s a second code underneath… a lockout code. It\'s what keeps the drones asleep.', { expr: { iara: 'neutral' } }],
    ['iara', 'Origem: a cratera do Pico Silente, ao norte. Nenhum veículo de terra sobe aquilo.', 'Source: the crater on Silent Peak, to the north. No ground vehicle can climb that.'],
    ['iara', 'E tem mais. A frequência é de uma caixa-preta militar. Modelo antigo… da Frota Aurora.', 'And there\'s more. The frequency belongs to a military black box. Old model… Aurora Fleet.'],
    ['kai', '…A minha frota.', '…My fleet.'],
    ['iara', 'Fale com a Lia. Acho que ela vai entender antes de você.', 'Talk to Lia. I think she\'ll understand before you do.'],
  ],
  m5_lia: [
    ['lia', 'Sua nave voa. Não me agradece ainda.', 'Your ship flies. Don\'t thank me yet.', { expr: { lia: 'neutral' } }],
    ['kai', 'A Iara rastreou o sinal. Pico Silente. Uma caixa-preta da Frota Aurora.', 'Iara traced the signal. Silent Peak. An Aurora Fleet black box.'],
    ['lia', '…Há nove anos, meu filho Teo decolou desta oficina pra segurar os invasores longe da vila. Ele nunca voltou.', '…Nine years ago, my son Teo took off from this garage to keep the raiders away from the village. He never came back.', { expr: { lia: 'sad' }, pose: { lia: 'sad' }, music: 'loss' }],
    ['lia', 'Eu nunca subi lá. Nunca tive coragem. Vai você, piloto. Traz ele pra casa.', 'I never went up there. Never had the courage. You go, pilot. Bring him home.', { pose: { lia: 'cry' } }],
    ['lia', 'E leva o rifle dele. Ele montou essa coisa nessa bancada. Ia querer que alguém protegesse o vale com ele.', 'And take his rifle. He built it on that workbench. He\'d want someone to protect the valley with it.', { pose: { lia: 'point' }, expr: { lia: 'sad' } }],
    ['kai', 'Eu trago ele de volta, Lia. Prometo.', 'I\'ll bring him back, Lia. I promise.'],
  ],
  m6_lia: [
    ['lia', 'Liga. Eu… eu quero ouvir.', 'Play it. I… I want to hear it.', { expr: { lia: 'sad' }, pose: { lia: 'sad' }, music: 'teo' }],
    ['teo', 'Mãe… se você estiver ouvindo isso, eu consegui. Eles não passaram do pico.', 'Mom… if you\'re hearing this, I made it. They didn\'t get past the peak.', { pose: { lia: 'cry' } }],
    ['teo', 'A torre caiu, então deixei a caixa chamando. E pus o código de bloqueio junto, pra segurar os drones deles dormindo.', 'The tower\'s down, so I left the box calling. And I put the lockout code in with it, to keep their drones asleep.'],
    ['teo', 'Se a torre acender, o código chega no vale inteiro. Aí eles param de vez. Um dia alguém vai ouvir e vir.', 'If the tower lights up, the code reaches the whole valley. Then they stop for good. Someday someone will hear it and come.'],
    ['teo', 'Acende a torre, mãe. Não deixa o vale sozinho. E… desculpa pela bagunça na oficina.', 'Light the tower, Mom. Don\'t leave the valley alone. And… sorry about the mess in the garage.'],
    ['lia', '…Ele sempre teve mania de deixar recado.', '…He always had a habit of leaving messages.', { pose: { lia: 'sad' }, expr: { lia: 'smile' } }],
    ['lia', 'Liga o núcleo na torre, Kai. Faz o que ele pediu. E corre — tem mais deles vindo!', 'Wire the core into the tower, Kai. Do what he asked. And hurry — more of them are coming!', { pose: { lia: 'angry' }, expr: { lia: 'angry' }, sfx: 'alarm' }],
  ],
  box: [
    ['kai', 'Uma caixa-preta da Frota Aurora. Prefixo T-9… "Teo".', 'An Aurora Fleet black box. Prefix T-9… "Teo".', { pose: { kai: 'sad' }, music: 'loss' }],
    ['kai', 'Você segurou eles aqui sozinho, não foi? Nove anos chamando alguém.', 'You held them off up here alone, didn\'t you? Nine years calling for someone.'],
    ['kai', 'Tá bom, parceiro. Alguém ouviu. Vamos pra casa.', 'Alright, partner. Someone heard. Let\'s go home.', { pose: { kai: null } }],
    ['kai', '…Espera. Sem a caixa aqui, o bloqueio caiu. Os drones… estão indo pra vila!', '…Wait. With the box gone, the lockout dropped. The drones… are heading for the village!', { sfx: 'alarm', shake: 0.5, music: 'dread' }],
  ],
};
const CHAT = {
  lia: [['Essa oficina era do Teo também. Ele montou aquele buggy sozinho, aos 15.', 'This garage was Teo\'s too. He built that buggy himself, at 15.'], ['Se quebrar meu buggy, conserta com os dentes.', 'Break my buggy and you fix it with your teeth.'], ['A torre acesa… ele ia gostar de ver isso.', 'The tower lit… he would\'ve loved to see it.']],
  rafa: [['Um dia vou pilotar uma nave de verdade. Tipo a sua. Só que inteira.', 'Someday I\'ll fly a real ship. Like yours. Except in one piece.'], ['Meu recorde no circuito é 70 segundos. Duvido você bater.', 'My circuit record is 70 seconds. Bet you can\'t beat it.'], ['Copiloto Rafa, às ordens!', 'Co-pilot Rafa, reporting!']],
  bento: [['Milho não mente. Gente, às vezes.', 'Corn doesn\'t lie. People sometimes do.'], ['O filtro tá funcionando. Não espalha que eu agradeci.', 'The filter works. Don\'t tell anyone I said thanks.'], ['Talvez nem todo piloto traga guerra. Talvez.', 'Maybe not every pilot brings war. Maybe.']],
  iara: [['Nove minutos. Nove anos. Horizonte 9. Às vezes o universo tem senso de humor.', 'Nine minutes. Nine years. Horizonte 9. Sometimes the universe has a sense of humor.'], ['Os cristais-eco nas colinas ressoam com o sinal. Por isso brilham.', 'The echo crystals on the hills resonate with the signal. That\'s why they glow.'], ['Agora o sinal tem resposta. Isso é o mais bonito da física: alguém sempre escuta.', 'Now the signal has an answer. That\'s the beauty of physics: someone always listens.']],
};
const VLINES = [
  [['Dizem que o sinal é um fantasma da guerra.', 'They say the signal is a ghost from the war.'], ['A Lia não sorri desde que o filho dela sumiu.', 'Lia hasn\'t smiled since her son vanished.'], ['Faz nove anos que nenhuma nave pousa aqui. Você é o primeiro!', 'Nine years since a ship landed here. You\'re the first!'], ['Cuidado com o Rafa na hover. Ele acha que é piloto.', 'Watch out for Rafa on that hover. He thinks he\'s a pilot.'], ['O Seu Bento planta o melhor milho do vale. E reclama de tudo.', 'Old Bento grows the best corn in the valley. And complains about everything.'], ['Já viu os cristais brilhando nas colinas? Dizem que dão sorte. E créditos.', 'Seen the crystals glowing on the hills? They say they\'re lucky. And worth credits.'], ['A torre de comunicação morreu na guerra. Desde então ninguém fala com a gente.', 'The comm tower died in the war. Nobody\'s talked to us since.']],
  [['Uma caixa-preta no Pico Silente? Então o Teo…', 'A black box on Silent Peak? Then Teo…'], ['Se alguém consegue subir lá, é você, piloto.', 'If anyone can get up there, it\'s you, pilot.'], ['A Lia ficou a noite toda olhando pro pico.', 'Lia spent all night staring at the peak.']],
  [['A torre acendeu! Minha avó chorou a noite inteira.', 'The tower is lit! My grandma cried all night.'], ['Ouvi dizer que você vai ficar. Bem-vindo a Horizonte 9.', 'Heard you\'re staying. Welcome to Horizonte 9.'], ['O Rafa já anda dizendo que é seu copiloto.', 'Rafa\'s already telling everyone he\'s your co-pilot.']],
];
const BARK_HI = [['Bom dia!', 'Morning!'], ['Olha o piloto!', 'Look, the pilot!'], ['Oi!', 'Hi!'], ['Belo dia, né?', 'Nice day, huh?'], ['E aí, forasteiro?', 'Hey, stranger!']];
const BARK_HURT = [['AI! Minha perna!', 'OW! My leg!'], ['Você me atropelou!', 'You ran me over!'], ['Socorro!', 'Help!'], ['Seu maluco!', 'You maniac!'], ['Vou contar pro Bento!', 'I\'m telling Bento!']];
const BARK_ANGRY = [['Nem chega perto!', 'Stay away from me!'], ['Atropelador!', 'Road maniac!'], ['Aprende a dirigir!', 'Learn to drive!']];
const BARK_RAID = [['Drones! Pra dentro!', 'Drones! Get inside!'], ['Socorro!', 'Help!'], ['Eles voltaram!', 'They\'re back!'], ['Piloto, faz alguma coisa!', 'Pilot, do something!']];
const BARK_FLEE = [['Ei, cuidado!', 'Hey, watch it!'], ['Devagar!', 'Slow down!'], ['Opa!', 'Whoa!'], ['Quer me atropelar?!', 'Trying to run me over?!']];
const ENDING = ['A torre de Horizonte 9 acendeu pela primeira vez em nove anos. O código do Teo correu o vale inteiro, e os drones dos Saqueadores caíram do céu, um por um, em silêncio. O Sinal-9 parou de se repetir — agora ele tinha resposta.\n\nTrês dias depois, um cargueiro da Frota Aurora pousou na praça. Trouxe remédios, peças e notícias. E trouxe um lugar no voo de volta para Kai.\n\nKai recusou. Alguém precisava ensinar o Rafa a pilotar. E a Lia, enfim, abriu a porta do quarto do Teo — para guardar a caixa-preta ao lado da foto dele.\n\nAlgumas pessoas caem do céu por acaso. Outras caem exatamente onde precisavam.',
  'The Horizonte 9 tower lit up for the first time in nine years. Teo\'s code swept across the valley, and the Raiders\' drones dropped from the sky, one by one, in silence. Signal-9 stopped repeating — now it had an answer.\n\nThree days later, an Aurora Fleet freighter landed in the plaza. It brought medicine, parts and news. And it brought Kai a seat on the flight home.\n\nKai said no. Someone had to teach Rafa how to fly. And Lia finally opened the door to Teo\'s room — to keep the black box next to his photo.\n\nSome people fall from the sky by accident. Others fall exactly where they were needed.'];

// =====================================================================
// MISSIONS
// =====================================================================
const near = (o, r) => { const p = player.veh ? player.veh.pos : player.pos; return dist2(p.x, p.z, o.x, o.z) < r; };
const MISSIONS = [
  { t: ['Pouso Forçado', 'Crash Landing'], reward: 50, steps: [
    { o: ['Fale com o garoto que correu até a sua nave', 'Talk to the kid who ran up to your ship'], talk: 'rafa', dlg: 'm1_rafa' },
    { o: ['Suba na hover bike do Rafa', 'Hop on Rafa\'s hover bike'], tgt: () => V.hover.pos, done: () => player.veh === V.hover },
    { o: ['Pilote até a vila de Horizonte 9, a oeste', 'Ride west to Horizonte 9 village'], tgt: () => NPC.lia, done: () => near(NPC.lia, 30) },
    { o: ['Fale com a Lia na oficina', 'Talk to Lia at her garage'], talk: 'lia', dlg: 'm1_lia', after: () => { game.flags.gotBlaster = true; setTimeout(() => toast(L(['Novo: Blaster', 'New: Blaster']), IS_TOUCH ? L(['Botão ✸ atira · mira automática', '✸ button fires · auto-aim']) : L(['F ou clique: atirar · botão direito / R: mirar', 'F or click: shoot · right mouse / R: aim'])), 400); } }] },
  { t: ['Ferro-Velho', 'The Scrapyard'], reward: 150, steps: [
    { o: ['Pegue o buggy da Lia na oficina', 'Take Lia\'s buggy from the garage'], tgt: () => V.buggy.pos, done: () => player.veh === V.buggy },
    { o: ['Dirija até o ferro-velho, a sudoeste', 'Drive to the scrapyard, southwest'], tgt: () => SITE.scrap, done: () => near(SITE.scrap, 55) },
    { o: ['Encontre as 3 peças da nave (brilho laranja)', 'Find the 3 ship parts (orange glow)'], parts: true },
    { o: ['Drones da guerra acordaram! Destrua-os', 'War drones woke up! Destroy them'], fight: 'scrap' },
    { o: ['Leve as peças para a Lia', 'Bring the parts back to Lia'], talk: 'lia', dlg: 'm2_lia' }] },
  { t: ['Entrega Urgente', 'Rush Delivery'], reward: 100, steps: [
    { o: ['Fale com o Rafa na praça', 'Talk to Rafa at the plaza'], talk: 'rafa', dlg: 'm3_rafa', after: () => { game.timer = 90; } },
    { o: ['Leve o filtro até o Seu Bento, na fazenda', 'Take the filter to Bento at the farm'], tgt: () => NPC.bento, done: () => near(NPC.bento, 9), auto: 'm3_bento', after: () => { if (game.timer > 0) { addCredits(100); toast(L(['Entrega no prazo!', 'On-time delivery!']), '+100 ' + t('credits')); } game.timer = -1; } }] },
  { t: ['Sinal-9', 'Signal-9'], reward: 150, steps: [
    { o: ['Suba até o observatório da Dra. Iara, a noroeste', 'Head up to Dr. Iara\'s observatory, northwest'], tgt: () => NPC.iara, done: () => near(NPC.iara, 10), auto: 'm4_iara' },
    { o: ['Instale os relés nas 3 antenas', 'Install relays on the 3 antennas'], relays: true },
    { o: ['O sinal acordou mais drones! Defenda-se', 'The signal woke more drones! Defend yourself'], fight: 'relay' },
    { o: ['Volte ao observatório', 'Return to the observatory'], talk: 'iara', dlg: 'm4_iara2' }] },
  { t: ['Asas', 'Wings'], reward: 200, steps: [
    { o: ['Fale com a Lia', 'Talk to Lia'], talk: 'lia', dlg: 'm5_lia', after: () => { game.flags.shipFixed = true; game.flags.gotRifle = true; game.ammo = WEAP.rifle.ammoMax; cbt.w = 'rifle'; setTimeout(() => toast(L(['Novo: Rifle de Pulso do Teo', 'New: Teo\'s Pulse Rifle']), IS_TOUCH ? L(['⇄ troca de arma', '⇄ swaps weapon']) : L(['Q / 1 / 2: trocar arma · na nave, F/clique dispara os canhões', 'Q / 1 / 2: swap weapon · in the ship, F/click fires the cannons'])), 400); } },
    { o: ['Volte para a sua nave, no local da queda', 'Go back to your ship at the crash site'], tgt: () => V.ship.pos, done: () => player.veh === V.ship },
    { o: ['Voe até a cratera do Pico Silente (Espaço sobe · Shift desce)', 'Fly to Silent Peak\'s crater (Space up · Shift down)'], tgt: () => SITE.peak, done: () => near(SITE.peak, 170) },
    { o: ['A Sentinela guarda a cratera — destrua-a! (F / clique: canhões)', 'The Sentinel guards the crater — destroy it! (F / click: cannons)'], fight: 'crater' },
    { o: ['Pouse, saia da nave e encontre o sinal', 'Land, get out and find the signal'], tgt: () => SITE.box, interact: 'box' }] },
  { t: ['Para Casa', 'Home'], reward: 300, steps: [
    { o: ['Volte para a vila — rápido!', 'Get back to the village — fast!'], tgt: () => SITE.village, done: () => near(SITE.village, 150) },
    { o: ['A vila está sob ataque! Derrube os drones', 'The village is under attack! Take down the drones'], fight: 'raid1', raid: true, after: () => { const r = NPC.rafa; if (r) { r.reactPose = null; r.expr = 'smile'; } } },
    { o: ['Leve a caixa-preta para a Lia', 'Bring the black box to Lia'], talk: 'lia', dlg: 'm6_lia', raid: true },
    { o: ['Conecte o núcleo na torre — segure os drones!', 'Wire the core into the tower — hold off the drones!'], tgt: () => SITE.tower, interact: 'tower', fight: 'raid2', raid: true }] },
];
function curStep() { const m = MISSIONS[game.mi]; return m ? m.steps[game.si] : null; }
function startStep() {
  const st = curStep(); if (!st) return;
  if (st.parts) { game.partsGot = game.partsGot || [0, 0, 0]; PART_POS.forEach((p, i) => { if (!game.partsGot[i] && !pickups.some(q => q.kind === 'part' && q.idx === i && q.active)) addPickup('part', p[0], p[1], 1.2, partMat, G.box.clone().scale(0.9, 0.9, 0.9), () => { game.partsGot[i] = 1; const n = game.partsGot.reduce((a, b) => a + b, 0); toast(t('part') + ' ' + n + '/3'); sfx.pick(); if (n >= 3) advanceStep(); }, i); }); }
  if (st.relays) { game.relays = game.relays || [0, 0, 0]; }
  if (st.fight) { const me = st; startEncounter(st.fight, () => { if (curStep() !== me) return; if (me.interact) { setTimeout(() => { if (curStep() === me && !game.flags.towerLit) { toast(L(['Mais drones chegando!', 'More drones incoming!'])); startEncounter('raid2', null); } }, 7000); return; } advanceStep(); }); if (st.fight === 'raid1') setTimeout(() => { if (NPC.rafa && curStep() === me) { bark(NPC.rafa, [['KAI! AQUI!', 'KAI! OVER HERE!']]); NPC.rafa.reactPose = 'cower'; NPC.rafa.expr = 'surprise'; } }, 2500); }
  else if (enc) { clearEnemies(); enc = null; game.combat = false; }
  placeNPCs(); updateQuestHUD();
}
function advanceStep() {
  const m = MISSIONS[game.mi]; const st = curStep(); if (st && st.after) st.after();
  game.si++;
  if (game.si >= m.steps.length) {
    addCredits(m.reward); sfx.quest(); toast(t('missionDone') + ': ' + L(m.t), t('reward') + ': +' + m.reward + ' ' + t('credits'));
    game.mi++; game.si = 0; game.partsGot = null; game.relays = null;
    if (game.mi < MISSIONS.length) setTimeout(() => { if (game.state === 'play' || game.state === 'dialog') toast(t('newMission') + ': ' + L(MISSIONS[game.mi].t)); }, 3200);
  }
  startStep(); saveGame();
}
function placeNPCs() {
  const r = NPC.rafa; const atCrash = game.mi === 0 && game.si === 0;
  const tx = atCrash ? -141 : 8, tz = atCrash ? 121 : 7; if (dist2(r.x, r.z, tx, tz) > 5) { r.x = tx; r.z = tz; r.y = getH(tx, tz); r.yaw = atCrash ? -0.8 : -2.4; r.home = { x: tx, z: tz, yaw: r.yaw }; }
}
function stage() { return game.flags.towerLit ? 2 : game.mi >= 4 ? 1 : 0; }

// Interactables (E)
const interactables = [
  { id: 'box', pos: () => SITE.box, r: 5.5, label: () => t('usePart'), active: () => { const s = curStep(); return s && s.interact === 'box'; },
    use: () => { openDialog(DLG.box, () => { game.flags.boxGot = true; boxMesh.visible = false; toast(t('boxGot'), t('boxSub')); sfx.quest(); advanceStep(); }); } },
  { id: 'tower', pos: () => SITE.tower, r: 5.5, label: () => t('useTower'), active: () => { const s = curStep(); return s && s.interact === 'tower'; },
    use: () => { lightTower(); } },
];
const boxMesh = new THREE.Mesh(G.box, new THREE.MeshLambertMaterial({ color: 0xff7a1a, emissive: 0xaa3300, emissiveIntensity: 0.7 })); boxMesh.scale.set(0.5, 0.35, 0.7); boxMesh.position.set(SITE.box.x, SITE.box.y, SITE.box.z); scene.add(boxMesh);
const boxGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff8a3d, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); boxGlow.scale.set(5, 5, 1); boxMesh.add(boxGlow);
function lightTower() {
  game.flags.towerLit = true; towerBeacon.material.color.set(0xff3b2a); towerLight.material.opacity = 0.9; sfx.signal(); sfx.quest();
  for (const e of enemies.slice()) if (e.alive && !e.dying) { e.enc = null; killEnemy(e); } enc = null; game.combat = false; cbt.burstQ.length = 0; musicSwell('victory');
  $('flash').style.opacity = 0.7; setTimeout(() => $('flash').style.opacity = 0, 250);
  for (const a of ANTENNAS) a.lamp.material.color.set(0x55ff88);
  game.cine = 6.5; game.state = 'cine'; advanceStep(); setScreen(null);
}

// =====================================================================
// COMBAT — weapons, pooled bolts (1 draw call), raider drones, the Sentinel
// =====================================================================
const WEAP = {
  blaster: { n: ['Blaster de Bordo', 'Sidearm Blaster'], dmg: 14, rate: 0.19, heat: 0.12, spd: 140, col: [0.45, 0.95, 1], two: false, len: 0.34 },
  rifle: { n: ['Rifle de Pulso do Teo', 'Teo\'s Pulse Rifle'], dmg: 40, rate: 0.5, spd: 190, col: [1, 0.62, 0.25], two: true, len: 0.62, ammoMax: 36, splash: 3 },
  cannon: { n: ['Canhões da Nave', 'Ship Cannons'], dmg: 20, rate: 0.11, heat: 0.05, spd: 240, col: [0.4, 1, 0.6] },
};
const cbt = { w: 'blaster', heat: 0, over: 0, cd: 0, shipHeat: 0, drawnT: 0, aiming: false, hitT: 0, burstQ: [], slowmo: 0, killT: 0 };
// ---- bolts
const BMAX = 110, bolts = [];
const boltIM = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }), BMAX);
boltIM.frustumCulled = false; boltIM.instanceMatrix.setUsage(THREE.DynamicDrawUsage); boltIM.renderOrder = 5;
for (let i = 0; i < BMAX; i++) { boltIM.setMatrixAt(i, ZERO); boltIM.setColorAt(i, _col.setRGB(1, 1, 1)); bolts.push({ a: false, p: new THREE.Vector3(), v: new THREE.Vector3(), o: new THREE.Vector3(), life: 0, dmg: 0, foe: false, splash: 0, c: [1, 1, 1] }); }
scene.add(boltIM);
let boltNext = 0;
const _bq = new THREE.Quaternion(), _bz = new THREE.Vector3(0, 0, 1), _bd = new THREE.Vector3(), _bs = new THREE.Vector3(), _bm = new THREE.Matrix4(), _bt = new THREE.Vector3();
function fireBolt(o, dir, spd, dmg, foe, c, splash) {
  const b = bolts[boltNext]; boltNext = (boltNext + 1) % BMAX;
  b.a = true; b.p.copy(o); b.o.copy(o); b.v.copy(dir).normalize().multiplyScalar(spd); b.life = 2.2; b.dmg = dmg; b.foe = foe; b.c = c; b.splash = splash || 0;
  boltIM.setColorAt(bolts.indexOf(b), _col.setRGB(c[0], c[1], c[2])); boltIM.instanceColor.needsUpdate = true;
  emit(o.x, o.y, o.z, 0, 0, 0, 0.08, 0.5, 3, c[0], c[1], c[2], 0.9);
}
function segSphere(a, b, c, r) { // segment a->b vs sphere (c,r)
  _bd.subVectors(b, a); const L2 = _bd.lengthSq(); let u = L2 > 0 ? ((c.x - a.x) * _bd.x + (c.y - a.y) * _bd.y + (c.z - a.z) * _bd.z) / L2 : 0; u = clamp(u, 0, 1);
  const x = a.x + _bd.x * u - c.x, y = a.y + _bd.y * u - c.y, z = a.z + _bd.z * u - c.z; return x * x + y * y + z * z < r * r;
}
const _pt = new THREE.Vector3();
function playerTarget() { const v = player.veh; if (v) return _pt.set(v.pos.x, v.pos.y + (v.type === 'ship' ? 0.3 : 1), v.pos.z); return _pt.set(player.pos.x, player.pos.y + 1.1, player.pos.z); }
function impactFx(p, c, big) { burst(p.x, p.y, p.z, big ? 16 : 7, c[0], c[1], c[2], big ? 7 : 4); emit(p.x, p.y, p.z, 0, 0.5, 0, 0.25, big ? 2.4 : 1.1, 4, 1, 0.9, 0.7, 0.8); }
function updateBolts(dt) {
  const pt = playerTarget(), pr = player.veh ? player.veh.r * 0.8 : 0.65;
  for (let i = 0; i < BMAX; i++) {
    const b = bolts[i]; if (!b.a) continue;
    _bs.copy(b.p); b.p.addScaledVector(b.v, dt); b.life -= dt; let hit = false;
    if (!b.foe) { for (const e of enemies) if (e.alive && !e.dying && segSphere(_bs, b.p, e.pos, e.r)) { damageEnemy(e, b.dmg, b.p); hit = true; break; } }
    else if (segSphere(_bs, b.p, pt, pr)) { damagePlayer(b.dmg, b.o); hit = true; }
    if (!hit && b.p.y < getH(b.p.x, b.p.z)) hit = true;
    if (!hit && b.life < 2.15 && collide(b.p.x, b.p.z, 0.05, b.p.y).hit) hit = true;
    if (hit || b.life <= 0) {
      if (hit) { impactFx(b.p, b.c, b.splash > 0); if (b.splash) { for (const e of enemies) if (e.alive && !e.dying && e.pos.distanceTo(b.p) < b.splash + e.r) damageEnemy(e, b.dmg * 0.4, b.p, true); } }
      b.a = false; boltIM.setMatrixAt(i, ZERO); continue;
    }
    _bt.copy(b.v).normalize(); _bq.setFromUnitVectors(_bz, _bt); _bm.compose(b.p, _bq, _bs.set(b.foe ? 0.16 : 0.1, b.foe ? 0.16 : 0.1, b.foe ? 1.6 : 2.2)); boltIM.setMatrixAt(i, _bm);
  }
  boltIM.instanceMatrix.needsUpdate = true;
}
// ---- weapon meshes held in Kai's right hand
function gunMesh(rifle) {
  const M = new Merger();
  M.add(G.box, 0, -0.045, -0.045, 0.034, 0.05, 0.1, 0x2a2d31, -0.25);            // grip
  M.add(G.box, 0, rifle ? -0.2 : -0.13, 0.02, 0.046, rifle ? 0.5 : 0.24, 0.065, rifle ? 0x5a4a3a : 0x3a4048); // body
  M.add(G.cyl6, 0, rifle ? -0.52 : -0.29, 0.03, 0.017, rifle ? 0.18 : 0.1, 0.017, 0x1a1c1f);   // barrel
  if (rifle) { M.add(G.box, 0, 0.12, 0.0, 0.04, 0.2, 0.09, 0x4a3a2c); M.add(G.box, 0, -0.18, 0.07, 0.03, 0.12, 0.03, 0x1a1c1f); }
  M.add(G.box, 0.025, rifle ? -0.24 : -0.15, 0.03, 0.004, rifle ? 0.3 : 0.14, 0.014, rifle ? 0xff9a3a : 0x5ae8ff);  // glow strip
  const geo = M.geo(), m = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x111111 })); m.matrixAutoUpdate = false; m.visible = false; m.castShadow = true; scene.add(m); return m;
}
const GUNS = { blaster: gunMesh(false), rifle: gunMesh(true) };
const _gm = new THREE.Matrix4(), _muz = new THREE.Vector3();
function muzzle() { const w = WEAP[cbt.w], g = GUNS[cbt.w]; return _muz.set(0, -w.len, 0.03).applyMatrix4(g.matrix); }
// ---- enemies
const raiderRed = 0x9a1f18;
function droneGeo(boss) {
  const M = new Merger(), d = 0x2b2f35, m = 0x4a4f57;
  M.add(new THREE.DodecahedronGeometry(1, 0), 0, 0, 0, 0.75, 0.55, 0.85, d);
  M.add(G.box, 0, 0.32, 0, 0.9, 0.12, 1.1, raiderRed); M.add(G.box, 0, -0.35, -0.1, 0.5, 0.2, 0.6, m);
  for (const s of [-1, 1]) { M.add(G.cyl10, s * 1.05, 0.05, 0, 0.42, 0.14, 0.42, m); M.add(G.box, s * 0.6, 0.05, 0, 0.55, 0.08, 0.3, d); M.add(G.cyl6, s * 0.35, -0.3, 0.55, 0.06, 0.5, 0.06, 0x15171a, Math.PI / 2); }
  M.add(G.cyl6, 0, 0.6, -0.3, 0.02, 0.5, 0.02, m, 0.3); M.add(G.cone8, 0, -0.1, -0.85, 0.35, 0.4, 0.25, raiderRed, -Math.PI / 2);
  if (boss) { M.add(new THREE.TorusGeometry(1.5, 0.12, 6, 20), 0, 0, 0, 1, 1, 1, raiderRed, Math.PI / 2); for (let k = 0; k < 4; k++) M.add(G.box, Math.cos(k * 1.57) * 1.5, 0, Math.sin(k * 1.57) * 1.5, 0.3, 0.6, 0.3, m); }
  return M.geo();
}
const DGEO = { drone: droneGeo(false), boss: droneGeo(true) };
const eyeMat = new THREE.SpriteMaterial({ map: glowTex, color: 0xff3020, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
const enemies = [];
function spawnEnemy(type, x, z, y, o) {
  const boss = type === 'boss', g = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x000000 });
  const body = new THREE.Mesh(DGEO[boss ? 'boss' : 'drone'], mat); body.castShadow = true; g.add(body);
  const eye = new THREE.Sprite(eyeMat); eye.position.set(0, 0, 0.78); eye.scale.set(0.9, 0.9, 1); g.add(eye);
  const sc = boss ? 2.6 : 1; g.scale.setScalar(sc); scene.add(g);
  const gy = getGround(x, z);
  const e = Object.assign({ type, boss, g, body, mat, eye, pos: new THREE.Vector3(x, y !== undefined ? y : gy + 0.6, z), vel: new THREE.Vector3(), hp: boss ? 900 : 40, maxHp: boss ? 900 : 40, r: boss ? 3.2 : 1.25, alive: true, dying: 0, wake: o && o.dormant ? 1.6 : 0, t: Math.random() * 6, fireT: 1.5 + Math.random() * 2, orbit: Math.random() * 6.28, odir: Math.random() < 0.5 ? 1 : -1, flash: 0, yaw: 0, summoned: 0, enc: null }, o || {});
  e.g.position.copy(e.pos); enemies.push(e); return e;
}
function removeEnemy(e) { scene.remove(e.g); e.mat.dispose(); e.alive = false; const i = enemies.indexOf(e); if (i >= 0) enemies.splice(i, 1); }
function clearEnemies() { for (const e of enemies.slice()) removeEnemy(e); cbt.burstQ.length = 0; hideBoss(); }
function damageEnemy(e, dmg, at, splash) {
  if (!e.alive || e.dying) return; e.hp -= dmg; e.flash = 0.12; if (e.wake > 0) e.wake = Math.min(e.wake, 0.3);
  if (!splash) { cbt.hitT = 0.18; sfx.hit(); }
  if (e.boss) updateBossBar(e);
  if (e.hp <= 0) killEnemy(e);
}
function killEnemy(e) {
  e.dying = 2.2; e.vel.set((Math.random() - 0.5) * 6, 4, (Math.random() - 0.5) * 6); sfx.boom(e.boss ? 1.6 : 1);
  burst(e.pos.x, e.pos.y, e.pos.z, e.boss ? 60 : 26, 1, 0.55, 0.2, e.boss ? 14 : 8); for (let i = 0; i < (e.boss ? 16 : 6); i++) emit(e.pos.x, e.pos.y, e.pos.z, (Math.random() - 0.5) * 4, 1 + Math.random() * 2, (Math.random() - 0.5) * 4, 1.6, e.boss ? 4 : 1.8, 3, 0.3, 0.28, 0.26, 0.7);
  cam.shake = Math.max(cam.shake, e.boss ? 1.2 : 0.3); addCredits(e.boss ? 150 : 15); game.kills = (game.kills || 0) + 1;
  if (Math.random() < (e.boss ? 1 : 0.4)) dropLoot(e.pos.x, e.pos.z);
  if (e.boss) { cbt.slowmo = 1.6; hideBoss(); musicSwell('victory'); }
  if (e.enc) encounterCheck();
}
// loot (health / rifle ammo)
const lootMat = { hp: new THREE.MeshLambertMaterial({ color: 0x5dff8a, emissive: 0x1d8a3a }), ammo: new THREE.MeshLambertMaterial({ color: 0xffb04a, emissive: 0x8a4a10 }) };
const loot = [];
function dropLoot(x, z) {
  const kind = game.flags.gotRifle && Math.random() < 0.55 ? 'ammo' : 'hp';
  const m = new THREE.Mesh(kind === 'hp' ? G.box : octa, lootMat[kind]); m.scale.setScalar(kind === 'hp' ? 0.5 : 0.45); const y = getGround(x, z) + 0.9; m.position.set(x, y, z); scene.add(m); loot.push({ m, kind, x, z, y, t: 25 });
}
function updateLoot(dt) {
  const p = player.veh ? player.veh.pos : player.pos;
  for (const l of loot.slice()) { l.t -= dt; l.m.rotation.y += dt * 2; l.m.position.y = l.y + Math.sin(now * 3 + l.x) * 0.2;
    if (dist2(p.x, p.z, l.x, l.z) < 2.6 + (player.veh ? player.veh.r : 0) && Math.abs(p.y - l.y) < 5) { if (l.kind === 'hp') { player.hp = Math.min(100, player.hp + 35); if (player.veh) player.veh.hp = Math.min(player.veh.maxHp, player.veh.hp + 25); } else game.ammo = Math.min(WEAP.rifle.ammoMax, (game.ammo || 0) + 10); sfx.pick(); l.t = 0; }
    if (l.t <= 0) { scene.remove(l.m); loot.splice(loot.indexOf(l), 1); } }
}
// boss bar
function updateBossBar(e) { $('bossBar').style.display = 'block'; $('bossName').textContent = L(['SENTINELA — guardiã dos Saqueadores', 'SENTINEL — the Raiders\' guardian']); $('bossFill').style.width = Math.max(0, e.hp / e.maxHp * 100) + '%'; }
function hideBoss() { $('bossBar').style.display = 'none'; }
const _et = new THREE.Vector3(), _ed = new THREE.Vector3();
function enemyFire(e, tgt, spread, n) {
  for (let k = 0; k < n; k++) cbt.burstQ.push({ e, t: k * 0.13, spread });
}
function updateEnemies(dt) {
  const tg = playerTarget(), pv = player.veh;
  for (let i = cbt.burstQ.length - 1; i >= 0; i--) { const q = cbt.burstQ[i]; q.t -= dt; if (q.t > 0) continue; cbt.burstQ.splice(i, 1); const e = q.e; if (!e.alive || e.dying) continue;
    _et.copy(tg); if (pv) _et.addScaledVector(_ed.set(pv.vx || Math.sin(pv.yaw) * pv.speed, pv.vy || 0, pv.vz || Math.cos(pv.yaw) * pv.speed), e.pos.distanceTo(tg) / 70 * 0.7); else _et.x += player.vx * 0.25, _et.z += player.vz * 0.25;
    _et.x += (Math.random() - 0.5) * q.spread; _et.y += (Math.random() - 0.5) * q.spread * 0.6; _et.z += (Math.random() - 0.5) * q.spread;
    _ed.subVectors(_et, e.pos); _bs.copy(e.pos).addScaledVector(_ed.clone().normalize(), e.r); fireBolt(_bs, _ed, e.boss ? 60 : 70, e.boss ? 9 : 7, true, [1, 0.25, 0.15]); sfx.eshot(e.pos); }
  for (const e of enemies.slice()) {
    e.t += dt; if (e.flash > 0) { e.flash -= dt; e.mat.emissive.setRGB(e.flash > 0 ? 0.9 : 0, e.flash > 0 ? 0.4 : 0, e.flash > 0 ? 0.3 : 0); }
    if (e.dying) { e.dying -= dt; e.vel.y -= 20 * dt; e.pos.addScaledVector(e.vel, dt); e.g.rotation.x += dt * 5; e.g.rotation.z += dt * 3; if (Math.random() < 0.6) emit(e.pos.x, e.pos.y, e.pos.z, 0, 1.5, 0, 1.2, 1.2, 2, 0.25, 0.24, 0.23, 0.6);
      const gy = getGround(e.pos.x, e.pos.z); if (e.pos.y < gy + 0.3 || e.dying <= 0) { burst(e.pos.x, gy + 0.5, e.pos.z, 20, 1, 0.5, 0.15, 6); sfx.boom(0.6); removeEnemy(e); } else e.g.position.copy(e.pos); continue; }
    if (e.wake > 0) { e.wake -= dt; const gy = getGround(e.pos.x, e.pos.z); e.pos.y += (gy + 3 - e.pos.y) * (1 - Math.exp(-dt * 1.5)); e.eye.visible = Math.random() < 0.6; e.g.position.copy(e.pos); if (Math.random() < 0.3) emit(e.pos.x, e.pos.y - 0.5, e.pos.z, 0, -1, 0, 0.6, 0.8, 1.5, 0.5, 0.45, 0.4, 0.4); continue; }
    e.eye.visible = true;
    const R = e.boss ? 30 : 15 + (e.id || 0) % 3 * 3, d = e.pos.distanceTo(tg);
    e.orbit += dt * (e.boss ? 0.22 : 0.5) * e.odir;
    const flying = pv && pv.type === 'ship' && pv.alt > 6;
    let dx = tg.x + Math.cos(e.orbit) * R, dz = tg.z + Math.sin(e.orbit) * R; if (e.leash) { const lx = dx - e.leash.x, lz = dz - e.leash.z, ld = Math.hypot(lx, lz); if (ld > e.leash.r) { dx = e.leash.x + lx / ld * e.leash.r; dz = e.leash.z + lz / ld * e.leash.r; } }
    const gy = getGround(dx, dz), dy = Math.max(gy + (e.boss ? 14 : 5) + Math.sin(e.t * 0.9) * 2, flying ? tg.y + 3 : 0);
    _ed.set(dx - e.pos.x, dy - e.pos.y, dz - e.pos.z); e.vel.addScaledVector(_ed, dt * (e.boss ? 0.8 : 1.6)); e.vel.multiplyScalar(1 - dt * 1.2);
    const mx = e.boss ? 10 : 17; if (e.vel.length() > mx) e.vel.setLength(mx);
    for (const o of enemies) if (o !== e && o.alive) { const sx = e.pos.x - o.pos.x, sy = e.pos.y - o.pos.y, sz = e.pos.z - o.pos.z, sd = Math.hypot(sx, sy, sz), m = e.r + o.r + 1.5; if (sd < m && sd > 0.01) e.vel.addScaledVector(_ed.set(sx, sy, sz), (m - sd) / sd * dt * 6); }
    e.pos.addScaledVector(e.vel, dt); const g2 = getGround(e.pos.x, e.pos.z) + 2; if (e.pos.y < g2) { e.pos.y = g2; e.vel.y = Math.max(0, e.vel.y); }
    const c = collide(e.pos.x, e.pos.z, e.r * 0.6, e.pos.y); if (c.hit) { e.pos.x += c.x; e.pos.z += c.z; e.vel.y += 6 * dt; }
    e.yaw += angDiff(e.yaw, Math.atan2(tg.x - e.pos.x, tg.z - e.pos.z)) * (1 - Math.exp(-dt * 4));
    e.g.position.copy(e.pos); e.g.rotation.set(-0.15 + e.vel.length() * 0.01, e.yaw, Math.sin(e.t * 2) * 0.08);
    if (e.boss) e.body.rotation.y = 0;
    if (game.state !== 'play' || player.down) continue;
    e.fireT -= dt;
    if (e.fireT <= 0 && d < (e.boss ? 90 : 60)) {
      if (e.boss) { e.fireT = 1.9; enemyFire(e, tg, 3.5, 5); if (e.hp < e.maxHp * 0.66 && e.summoned < 1 || e.hp < e.maxHp * 0.33 && e.summoned < 2) { e.summoned++; for (let k = 0; k < 2; k++) { const n = spawnEnemy('drone', e.pos.x + (k ? 4 : -4), e.pos.z, e.pos.y - 2, { enc: e.enc, leash: e.leash }); } toast(L(['A Sentinela chamou reforços!', 'The Sentinel called reinforcements!'])); sfx.alarm(); } }
      else { e.fireT = 1.5 + Math.random() * 1.4; enemyFire(e, tg, 2.2, 3); }
    }
  }
}
// ---- encounters
const ENC = {
  scrap: () => { const p = player.pos; return [[SITE.scrap.x + 22, SITE.scrap.z - 10], [SITE.scrap.x - 18, SITE.scrap.z + 16]].map(([x, z]) => spawnEnemy('drone', x, z, undefined, { dormant: true })); },
  relay: () => { const p = player.veh ? player.veh.pos : player.pos; return [0, 1, 2].map(k => spawnEnemy('drone', p.x + Math.cos(k * 2.1) * 55, p.z + 60 + Math.sin(k * 2.1) * 20, getGround(p.x, p.z + 60) + 28)); },
  crater: () => { const P = SITE.peak, lea = { x: P.x, z: P.z, r: 70 }; const b = spawnEnemy('boss', P.x + 10, P.z + 10, getH(P.x, P.z) + 22, { leash: lea }); updateBossBar(b); return [b, spawnEnemy('drone', P.x - 20, P.z, getH(P.x, P.z) + 12, { leash: lea }), spawnEnemy('drone', P.x + 20, P.z - 15, getH(P.x, P.z) + 12, { leash: lea })]; },
  raid1: () => [0, 1, 2, 3].map(k => spawnEnemy('drone', 120 + k * 12, 140 - k * 10, VH + 40 + k * 3, { leash: { x: 0, z: 0, r: 85 } })),
  raid2: () => [0, 1, 2, 3, 4].map(k => spawnEnemy('drone', -140 + k * 14, -120 + k * 8, VH + 45, { leash: { x: 10, z: -10, r: 80 } })),
};
let enc = null;
function startEncounter(id, onClear) {
  if (enc && enc.id === id && enc.list.some(e => e.alive)) return;
  clearEnemies(); const list = ENC[id](); enc = { id, list, onClear }; for (const e of list) e.enc = enc; sfx.alarm(); game.combat = true;
}
function encounterCheck() { if (!enc) return; const alive = enemies.some(e => e.alive && !e.dying && e.enc === enc); if (!alive) setTimeout(() => { if (!enc) return; if (enemies.some(e => e.alive && !e.dying && e.enc === enc)) return; const cb = enc.onClear; enc = null; game.combat = false; if (cb) cb(); }, 900); }
function encAlive() { return enemies.filter(e => e.alive && !e.dying).length; }
// ---- player health
function damagePlayer(dmg, from) {
  if (player.down || game.state !== 'play') return;
  const v = player.veh; if (v) { v.hp -= dmg * 0.9; dmg *= 0.3; vehicleDamaged(v); }
  player.hp -= dmg; player.hurtT = now; cam.shake = Math.max(cam.shake, 0.22); sfx.hurt(); $('hurt').style.opacity = Math.min(1, 0.35 + (100 - player.hp) / 120); setTimeout(() => $('hurt').style.opacity = player.hp < 30 ? 0.35 : 0, 180);
  if (player.hp <= 0) playerDown();
}
function playerDown() {
  player.hp = 0; player.down = 2.2; player.downUntil = performance.now() + 2200; $('fade').style.opacity = 1; sfx.boom(0.8); toast(L(['Kai apagou…', 'Kai blacked out…']));
}
function respawnPlayer() {
  const st = curStep(); player.down = 0; player.hp = 100; $('fade').style.opacity = 0; $('hurt').style.opacity = 0;
  if (player.veh) exitVehicle();
  if (enc && enc.id === 'crater') { const s = V.ship; s.hp = s.maxHp; s.pos.set(SITE.peak.x + 140, getH(SITE.peak.x + 140, SITE.peak.z - 60) + 30, SITE.peak.z - 60); s.vy = 0; s.speed = 0; s.yaw = -Math.PI / 2; enterVehicle(s); for (const e of enemies) if (e.boss) { e.hp = Math.min(e.maxHp, e.hp + 150); updateBossBar(e); } toast(L(['Os sistemas da nave te trouxeram de volta.', 'The ship\'s systems brought you back.']), L(['Tente atacar pelos flancos!', 'Try hitting it from the flanks!'])); return; }
  const sp = game.safe || [-31, 12]; player.pos.set(sp[0], getH(sp[0], sp[1]), sp[1]); player.vx = player.vz = player.vy = 0; player.h.x = sp[0]; player.h.z = sp[1]; cam.focus.set(sp[0], player.pos.y + 1.6, sp[1]);
  for (const e of enemies) { const dx = e.pos.x - sp[0], dz = e.pos.z - sp[1], d = Math.hypot(dx, dz) || 1; if (d < 40) { e.pos.x = sp[0] + dx / d * 45; e.pos.z = sp[1] + dz / d * 45; } e.fireT = 3; }
  toast(L(['Kai acordou, meio tonto.', 'Kai came to, a little dizzy.']), L(['Lia: "Nem pense em morrer no meu vale."', 'Lia: "Don\'t you dare die in my valley."']));
}
// ---- vehicles damage
function vehicleDamaged(v) {
  if (v.hp > 0) return;
  if (v.type === 'ship') { v.hp = 1; v.crippled = true; toast(L(['Nave danificada — pouso de emergência!', 'Ship damaged — emergency landing!'])); return; }
  v.hp = 0; if (v.tow <= 0) { v.tow = 8; burst(v.pos.x, v.pos.y + 1, v.pos.z, 40, 1, 0.5, 0.15, 8); sfx.boom(1); cam.shake = 0.8; if (player.veh === v) exitVehicle(); toast(L([v.type === 'buggy' ? 'O buggy da Lia pifou!' : 'A hover do Rafa pifou!', v.type === 'buggy' ? 'Lia\'s buggy is wrecked!' : 'Rafa\'s hover is wrecked!']), L(['Vai ser rebocado para casa.', 'It will be towed back home.'])); }
}
// ---- shooting
const _ray = new THREE.Vector3(), _ro = new THREE.Vector3(), _tp = new THREE.Vector3();
function aimPoint(out) {
  camera.getWorldDirection(_ray); _ro.copy(camera.position);
  let best = null, bt = 260;
  for (const e of enemies) { if (!e.alive || e.dying) continue; _ed.subVectors(e.pos, _ro); const tt = _ed.dot(_ray); if (tt < 0 || tt > bt) continue; const perp = Math.sqrt(Math.max(0, _ed.lengthSq() - tt * tt)); const assist = IS_TOUCH ? Math.max(2.5, tt * 0.16) : Math.max(0.6, tt * 0.035); if (perp < e.r + assist) { bt = tt; best = e; } }
  if (best) return out.copy(best.pos);
  for (let s = 4; s < 260; s += 4) { _tp.copy(_ro).addScaledVector(_ray, s); if (_tp.y < getH(_tp.x, _tp.z)) return out.copy(_tp); }
  return out.copy(_ro).addScaledVector(_ray, 260);
}
function shipAim(v, out) {
  const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw); let best = null, bs = 0.96;
  for (const e of enemies) { if (!e.alive || e.dying) continue; _ed.subVectors(e.pos, v.pos); const d = _ed.length(); if (d > 180) continue; const c = (_ed.x * fx + _ed.z * fz) / Math.hypot(_ed.x, _ed.z); if (c > bs) { bs = c; best = e; } }
  if (best) return out.copy(best.pos).addScaledVector(best.vel, best.pos.distanceTo(v.pos) / WEAP.cannon.spd);
  return out.set(v.pos.x + fx * 120, v.pos.y - Math.sin(v.pitch) * 120 - 2, v.pos.z + fz * 120);
}
function armed() { return game.flags.gotBlaster || game.flags.gotRifle; }
function updateCombat(dt) {
  const v = player.veh, h = player.h; cbt.cd -= dt; cbt.heat = Math.max(0, cbt.heat - dt * (cbt.over > 0 ? 0.65 : 0.45)); if (cbt.over > 0) { cbt.over -= dt; if (cbt.over <= 0) cbt.heat = 0; } cbt.shipHeat = Math.max(0, cbt.shipHeat - dt * 0.4);
  if (inp.swap && game.flags.gotRifle) { cbt.w = cbt.w === 'blaster' ? 'rifle' : 'blaster'; sfx.enter(); cbt.drawnT = 2.5; }
  if (inp.sel1 && game.flags.gotBlaster) { cbt.w = 'blaster'; cbt.drawnT = 2.5; } if (inp.sel2 && game.flags.gotRifle) { cbt.w = 'rifle'; cbt.drawnT = 2.5; }
  if (cbt.w === 'rifle' && !game.flags.gotRifle) cbt.w = 'blaster';
  const can = armed() && !player.down && (!v || v.type !== 'ship' || game.flags.shipFixed);
  const near = enemies.some(e => e.alive && !e.dying && e.pos.distanceTo(player.pos) < 90);
  if ((inp.fire || inp.aim) && can) cbt.drawnT = 3; else cbt.drawnT -= dt;
  const drawn = can && (cbt.drawnT > 0 || near) && (!v || v.type !== 'ship'); cbt.drawn = drawn; cbt.aiming = drawn && inp.aim && !v;
  document.body.classList.toggle('armed', can && game.state === 'play');
  // gun mesh + pose
  for (const k in GUNS) GUNS[k].visible = drawn && k === cbt.w && h.visible;
  if (drawn && h.visible) { camera.getWorldDirection(_ray); const pitch = Math.asin(clamp(_ray.y, -1, 1)); h.aim = { pitch: clamp(pitch, -0.8, 0.9), two: WEAP[cbt.w].two && !v }; if (!v) h.yaw += angDiff(h.yaw, cam.yaw) * (1 - Math.exp(-dt * 14)); }
  else h.aim = null;
  if (!can || game.state !== 'play') return;
  // fire
  if (v && v.type === 'ship') {
    if (inp.fire && cbt.cd <= 0 && cbt.shipHeat < 1) { cbt.cd = WEAP.cannon.rate; cbt.shipHeat += WEAP.cannon.heat; const tgt = shipAim(v, _tp), side = (cbt.side = -(cbt.side || 1)); const s = Math.sin(v.yaw), c = Math.cos(v.yaw);
      _ro.set(v.pos.x + c * side * 3.6 + s * 1.5, v.pos.y - 0.1, v.pos.z - s * side * 3.6 + c * 1.5); _ed.subVectors(tgt, _ro); fireBolt(_ro, _ed, WEAP.cannon.spd, WEAP.cannon.dmg, false, WEAP.cannon.col); sfx.shot('cannon'); }
    return;
  }
  if (inp.fire && drawn && cbt.cd <= 0) {
    const w = WEAP[cbt.w];
    if (cbt.w === 'blaster' && cbt.over > 0) { if (!cbt.denyT || now - cbt.denyT > 0.6) { sfx.deny(); cbt.denyT = now; } return; }
    if (cbt.w === 'rifle' && (game.ammo || 0) <= 0) { if (!cbt.denyT || now - cbt.denyT > 0.6) { sfx.deny(); cbt.denyT = now; toast(L(['Sem munição — a Lia recarrega o rifle', 'Out of ammo — Lia can refill the rifle'])); } return; }
    cbt.cd = w.rate; aimPoint(_tp);
    const o = GUNS[cbt.w].visible ? muzzle() : _ro.set(player.pos.x, player.pos.y + 1.5, player.pos.z); _ed.subVectors(_tp, o);
    fireBolt(o, _ed, w.spd, w.dmg, false, w.col, w.splash); sfx.shot(cbt.w); cam.shake = Math.max(cam.shake, cbt.w === 'rifle' ? 0.12 : 0.04);
    if (cbt.w === 'blaster') { cbt.heat += w.heat; if (cbt.heat >= 1) { cbt.over = 1.6; sfx.deny(); } } else game.ammo--;
  }
}
function placeGun() { if (!GUNS[cbt.w].visible) return; const g = GUNS[cbt.w]; g.matrix.copy(player.h.handM); _gm.makeTranslation(0, -0.03, 0); g.matrix.multiply(_gm); g.matrixWorldNeedsUpdate = true; g.updateMatrixWorld(true); }
function updateCombatHUD() {
  const v = player.veh, show = game.state === 'play' || game.state === 'dialog';
  $('hpFill').style.width = Math.max(0, player.hp) + '%';
  if (v) { $('vhpWrap').style.display = 'block'; $('vhpFill').style.width = Math.max(0, v.hp / v.maxHp * 100) + '%'; } else $('vhpWrap').style.display = 'none';
  const can = armed(); $('weap').style.display = can && show ? 'block' : 'none';
  if (can) { if (v && v.type === 'ship') { $('wName').textContent = L(WEAP.cannon.n); $('wAmmo').textContent = '∞'; $('wFill').style.width = (cbt.shipHeat * 100) + '%'; }
    else { $('wName').textContent = L(WEAP[cbt.w].n); if (cbt.w === 'rifle') { $('wAmmo').textContent = (game.ammo || 0) + '/' + WEAP.rifle.ammoMax; $('wFill').style.width = ((game.ammo || 0) / WEAP.rifle.ammoMax * 100) + '%'; } else { $('wAmmo').textContent = cbt.over > 0 ? L(['SUPERAQUECIDO', 'OVERHEATED']) : '∞'; $('wFill').style.width = (Math.min(1, cbt.heat) * 100) + '%'; } } }
  const ch = $('crosshair'); const on = can && show && game.state === 'play' && (cbt.drawn || (v && v.type === 'ship' && encAlive() > 0));
  ch.classList.toggle('on', !!on); ch.classList.toggle('aim', cbt.aiming); ch.classList.toggle('ship', !!(v && v.type === 'ship'));
  if (cbt.hitT > 0) { cbt.hitT -= 0.016; $('hitmark').style.opacity = 1; } else $('hitmark').style.opacity = 0;
}

// =====================================================================
// GAME STATE
// =====================================================================
let now = 0;
const game = { state: 'loading', mi: 0, si: 0, credits: 0, crystals: new Array(12).fill(0), up: {}, flags: {}, timer: -1, raceBest: 0, race: null, cine: 0, playTime: 0, partsGot: null, relays: null };
let Q = {};
function applyQuality() {
  const hi = prefs.quality === 'high';
  Q = hi ? { grass: true, prMax: 1.5, shadows: true, fogFar: 880, treeD: 470, hiD: 110, smallD: 160 } : { grass: false, prMax: 1.0, shadows: false, fogFar: 520, treeD: 360, hiD: 60, smallD: 95 };
  renderer.shadowMap.enabled = Q.shadows; sun.castShadow = Q.shadows;
  scene.traverse(o => { if (o.material) { if (Array.isArray(o.material)) o.material.forEach(m => m.needsUpdate = true); else o.material.needsUpdate = true; } });
  scene.fog.far = Q.fogFar; scene.fog.near = Q.fogFar * 0.24; dyn.pr = Math.min(window.devicePixelRatio || 1, Q.prMax); resize(); refreshTexts();
}
const dyn = { pr: 1, acc: 0, n: 0, t: 0 };
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setPixelRatio(dyn.pr); renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
  pMat.uniforms.uScale.value = h * dyn.pr * 0.5 / Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
}
addEventListener('resize', resize);
document.addEventListener('fullscreenchange', () => setTimeout(resize, 60));

function addCredits(n) { game.credits += n; $('credits').textContent = game.credits; }
function saveGame(silent) {
  if (game.state === 'menu' || game.state === 'loading') return;
  const veh = {}; for (const k of ['buggy', 'hover', 'ship']) veh[k] = [+V[k].pos.x.toFixed(1), +V[k].pos.z.toFixed(1), +V[k].yaw.toFixed(2)];
  const p = player.veh ? player.veh.pos : player.pos;
  const d = { v: 1, mi: game.mi, si: game.si, cr: game.credits, cy: game.crystals, up: game.up, fl: game.flags, rb: game.raceBest, am: game.ammo || 0, pg: game.partsGot, rl: game.relays, pt: Math.round(game.playTime), pos: [+p.x.toFixed(1), +p.z.toFixed(1)], veh };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(d)); } catch (e) {}
}
function applyUpgrades() { V.buggy.max = game.up.buggy ? 31 : 24; V.buggy.acc = game.up.buggy ? 15 : 12; V.ship.max = game.up.ship ? 100 : 70; }

// =====================================================================
// UI: toast, dialog, prompt, bubbles, HUD, minimap
// =====================================================================
let toastT = 0;
function toast(msg, sub) { const el = $('toast'); el.innerHTML = ''; el.appendChild(document.createTextNode(msg)); if (sub) { const s = document.createElement('small'); s.textContent = sub; el.appendChild(s); } el.classList.add('show'); toastT = 3.2; }
let dlg = null;
function speakerOf(sp) { if (typeof sp === 'object') return { n: sp.nm, r: L(['morador', 'villager']) }; const h = NPC[sp]; return { n: SPK[sp] || sp, r: h ? L(h.role) : SPKROLE[sp] ? L(SPKROLE[sp]) : '' }; }
function openDialog(lines, onEnd, npcH) { dlg = { lines, i: 0, onEnd, npc: npcH, shown: 0, full: '' }; if (npcH) { const pp = player.veh ? player.veh.pos : player.pos; npcH.yaw = npcH.look = Math.atan2(pp.x - npcH.x, pp.z - npcH.z); player.h.look = Math.atan2(npcH.x - pp.x, npcH.z - pp.z); } game.state = 'dialog'; $('dialog').style.display = 'block'; $('dlgChoices').innerHTML = ''; showLine(); }
function applyMeta(m) {
  if (!m) return; const who = id => id === 'kai' ? player.h : NPC[id];
  if (m.pose) for (const id in m.pose) { const h = who(id); if (h) { h.reactPose = m.pose[id]; dlgTouched.add(h); } }
  if (m.expr) for (const id in m.expr) { const h = who(id); if (h) { h.expr = m.expr[id]; dlgTouched.add(h); } }
  if (m.music) musicSwell(m.music); if (m.sfx) sfx[m.sfx](); if (m.shake) cam.shake = m.shake;
}
const dlgTouched = new Set();
function showLine() { const [sp, pt, en, meta] = dlg.lines[dlg.i]; applyMeta(meta); const s = speakerOf(sp); $('dlgName').innerHTML = ''; $('dlgName').appendChild(document.createTextNode(s.n)); if (s.r) { const sm = document.createElement('small'); sm.textContent = s.r; $('dlgName').appendChild(sm); }
  dlg.full = LANG === 'en' ? en : pt; dlg.shown = 0; $('dlgText').textContent = ''; $('dlgHint').textContent = t('hint'); sfx.blip();
  const who = typeof sp === 'object' ? sp : NPC[sp]; if (who) who.talk = 1.5; }
function advanceDialog() { if (!dlg) return; if (dlg.choice) return; if (dlg.shown < dlg.full.length) { dlg.shown = dlg.full.length; $('dlgText').textContent = dlg.full; return; } dlg.i++; if (dlg.i >= dlg.lines.length) closeDialog(); else showLine(); }
function closeDialog() { $('dialog').style.display = 'none'; const cb = dlg && dlg.onEnd; if (dlg && dlg.npc) dlg.npc.look = null; player.h.look = null; for (const h of dlgTouched) { h.reactPose = null; h.expr = h.baseExpr || 'neutral'; } dlgTouched.clear(); dlg = null; if (game.state === 'dialog') game.state = 'play'; if (cb) cb(); }
function openChoice(sp, text, opts) {
  dlg = { choice: true, lines: [], shown: 0, full: '' }; game.state = 'dialog'; $('dialog').style.display = 'block'; const s = speakerOf(sp);
  $('dlgName').textContent = s.n; $('dlgText').textContent = text; $('dlgHint').textContent = ''; const box = $('dlgChoices'); box.innerHTML = '';
  opts.forEach((o, i) => { const b = document.createElement('button'); b.textContent = (i + 1) + '. ' + o.label; if (o.disabled) b.disabled = true; b.onclick = ev => { ev.stopPropagation(); if (o.disabled) return; $('dialog').style.display = 'none'; dlg = null; game.state = 'play'; o.fn && o.fn(); }; box.appendChild(b); });
  dlg.opts = opts; sfx.blip(); const who = NPC[sp]; if (who) who.talk = 1.2;
}
$('dialog').addEventListener('click', () => advanceDialog());
const UPS = [{ k: 'buggy', cost: 200, s: 'up_buggy' }, { k: 'hover', cost: 250, s: 'up_hover' }, { k: 'ship', cost: 300, s: 'up_ship' }];
function openShop() {
  openChoice('lia', t('shop') + ' — ◈ ' + game.credits, UPS.map(u => ({ label: t(u.s) + ' — ' + (game.up[u.k] ? t('owned') : '◈ ' + u.cost), disabled: !!game.up[u.k], fn: () => {
    if (game.credits < u.cost) { sfx.deny(); toast(t('noMoney')); return; } addCredits(-u.cost); game.up[u.k] = 1; applyUpgrades(); sfx.quest(); toast(t('bought'), t(u.s)); saveGame(); } })).concat([{ label: t('close'), fn: null }]));
}
function talkTo(h) {
  const pp = player.pos; h.yaw = Math.atan2(pp.x - h.x, pp.z - h.z); player.h.yaw = Math.atan2(h.x - pp.x, h.z - pp.z);
  const st = curStep();
  if (h.npcId && st && st.talk === h.npcId) { openDialog(DLG[st.dlg], () => advanceStep(), h); return; }
  if (h.generic && h.ai && h.ai.angry > 0) { openDialog([[h, ...BARK_ANGRY[(Math.random() * BARK_ANGRY.length) | 0], { expr: {} }]], null, h); h.expr = 'angry'; return; }
  if (h.generic) { const pool = VLINES[stage()], ln = pool[(Math.random() * pool.length) | 0]; openDialog([[h, ln[0], ln[1]]], null, h); return; }
  const c = CHAT[h.npcId][Math.min(stage(), 2)];
  if (h.npcId === 'lia' && game.mi >= 2) { openChoice('lia', L(c), [{ label: t('upgrades'), fn: openShop }, { label: t('close'), fn: null }]); return; }
  if (h.npcId === 'rafa' && game.mi >= 3) { openChoice('rafa', L(c) + (game.raceBest ? '  (' + L(['seu recorde', 'your best']) + ': ' + game.raceBest.toFixed(1) + 's)' : ''), [{ label: t('race'), fn: armRace }, { label: t('later'), fn: null }]); return; }
  openDialog([[h.npcId, c[0], c[1]]], null, h);
}
function armRace() { game.race = { next: 0, t: 0, started: false }; gates.forEach(g => g.mesh.visible = true); toast(t('raceStart'), player.veh ? '' : t('needVehicle')); }
function endRace(finished) {
  gates.forEach(g => g.mesh.visible = false);
  if (finished) { const tm = game.race.t; let sub = ''; if (!game.raceBest || tm < game.raceBest) { game.raceBest = tm; sub = t('raceBest'); } if (tm < 70 && !game.flags.raceWon) { game.flags.raceWon = true; addCredits(200); sub += ' +200 ' + t('credits'); } toast(t('raceEnd') + ': ' + tm.toFixed(1) + 's', sub); sfx.quest(); saveGame(); }
  game.race = null; $('timer').style.display = 'none';
}

// bubbles
const bubEls = []; for (let i = 0; i < 4; i++) { const b = document.createElement('div'); b.className = 'bub'; $('bubbles').appendChild(b); bubEls.push({ el: b, h: null, t: 0 }); }
function bark(h, pool) { let slot = bubEls.find(b => b.h === h) || bubEls.find(b => b.t <= 0) || bubEls[0]; const ln = pool[(Math.random() * pool.length) | 0]; slot.h = h; slot.t = 2.4; slot.el.textContent = L(ln); }
const _pv = new THREE.Vector3();
function project(x, y, z) { _pv.set(x, y, z).project(camera); return { x: (_pv.x * 0.5 + 0.5) * innerWidth, y: (-_pv.y * 0.5 + 0.5) * innerHeight, behind: _pv.z > 1 }; }

// "!" markers over quest NPCs
const exTex = canvasTex(64, 64, (g) => { g.fillStyle = '#ffc35a'; g.beginPath(); g.arc(32, 32, 26, 0, 7); g.fill(); g.fillStyle = '#1b0d03'; g.font = 'bold 44px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', 32, 34); });
const exSprites = {}; for (const id in NPC) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: exTex, depthTest: false, transparent: true })); s.scale.set(0.8, 0.8, 1); s.renderOrder = 9; s.visible = false; scene.add(s); exSprites[id] = s; }

// minimap base
const MM = $('minimap'), mmx = MM.getContext('2d');
const mmBase = document.createElement('canvas'); mmBase.width = N - 1; mmBase.height = N - 1;
{ const g = mmBase.getContext('2d'), img = g.createImageData(N - 1, N - 1);
  for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const wx = HALF - i * CELL, wz = HALF - j * CELL; const gi = clamp(Math.round((wx + HALF) / CELL), 0, N - 1), gj = clamp(Math.round((wz + HALF) / CELL), 0, N - 1), k = gj * N + gi;
    const sh = 0.75 + NRM[k * 3 + 1] * 0.25 - NRM[k * 3] * 0.35; let r = COL[k * 3] * 255 * sh * 1.25, gg = COL[k * 3 + 1] * 255 * sh * 1.25, b = COL[k * 3 + 2] * 255 * sh * 1.25;
    if (HG[k] < WATER) { r = 40; gg = 100; b = 130; } if (ROADD[k] < 3.5) { r = 70; gg = 66; b = 62; } const o = (j * (N - 1) + i) * 4; img.data[o] = r; img.data[o + 1] = gg; img.data[o + 2] = b; img.data[o + 3] = 255; }
  g.putImageData(img, 0, 0); }
const MMS = 2.6; // metres per minimap pixel
function mmPt(x, z, px, pz) { return [75 - (x - px) / MMS, 75 - (z - pz) / MMS]; }
function drawMinimap() {
  const p = player.veh ? player.veh.pos : player.pos; const W = 150;
  mmx.save(); mmx.clearRect(0, 0, W, W); mmx.beginPath(); mmx.arc(75, 75, 74, 0, 7); mmx.clip();
  const span = W * MMS / CELL, sx = (HALF - p.x) / CELL - span / 2, sz = (HALF - p.z) / CELL - span / 2; mmx.drawImage(mmBase, sx, sz, span, span, 0, 0, W, W);
  mmx.fillStyle = '#e9dfcc'; for (const v of [SITE.village]) { const [a, b] = mmPt(v.x, v.z, p.x, p.z); mmx.globalAlpha = 0.25; mmx.beginPath(); mmx.arc(a, b, 95 / MMS, 0, 7); mmx.fill(); mmx.globalAlpha = 1; }
  const dot = (x, z, c, r) => { let [a, b] = mmPt(x, z, p.x, p.z); const dx = a - 75, dy = b - 75, d = Math.hypot(dx, dy); if (d > 68) { a = 75 + dx / d * 68; b = 75 + dy / d * 68; } mmx.fillStyle = c; mmx.beginPath(); mmx.arc(a, b, r, 0, 7); mmx.fill(); mmx.strokeStyle = '#000a'; mmx.lineWidth = 1; mmx.stroke(); };
  for (const k of ['buggy', 'hover', 'ship']) if (player.veh !== V[k]) dot(V[k].pos.x, V[k].pos.z, k === 'ship' ? '#34d399' : k === 'hover' ? '#5ad8ff' : '#ff7a3d', 3);
  for (const e of enemies) if (e.alive && !e.dying) dot(e.pos.x, e.pos.z, '#ff3b2a', e.boss ? 5 : 3);
  if (game.race) { const g = gates[game.race.next % 8]; dot(g.x, g.z, '#ffffff', 3.5); }
  const tg = objectiveTargets(); for (const o of tg) dot(o.x, o.z, '#ffc35a', 4.5);
  mmx.translate(75, 75); const yaw = player.veh ? player.veh.yaw : player.h.yaw; mmx.rotate(-yaw); mmx.fillStyle = '#fff'; mmx.beginPath(); mmx.moveTo(0, -7); mmx.lineTo(5, 5); mmx.lineTo(0, 2.5); mmx.lineTo(-5, 5); mmx.closePath(); mmx.fill(); mmx.strokeStyle = '#000'; mmx.stroke();
  mmx.restore(); mmx.fillStyle = '#fff'; mmx.font = 'bold 11px sans-serif'; mmx.textAlign = 'center'; mmx.fillText('N', 75, 12);
}
function objectiveTargets() {
  const st = curStep(); const out = [];
  if (!st) return out;
  if (st.parts) { for (const pk of pickups) if (pk.kind === 'part' && pk.active) out.push(pk); return out; }
  if (st.relays) { ANTENNAS.forEach((a, i) => { if (!game.relays[i]) out.push(a); }); return out; }
  if (st.fight && !st.interact && enc) { for (const e of enemies) if (e.alive && !e.dying) out.push({ x: e.pos.x, z: e.pos.z, y: e.pos.y - 3 }); if (out.length) return out; }
  if (st.talk) { out.push(NPC[st.talk]); return out; }
  if (st.tgt) out.push(st.tgt()); return out;
}
function updateQuestHUD() {
  const m = MISSIONS[game.mi], st = curStep();
  if (!m) { $('qTitle').textContent = t('freeRoam'); $('qObj').textContent = t('freeObj'); }
  else { $('qTitle').textContent = (game.mi + 1) + '/' + MISSIONS.length + ' · ' + L(m.t); $('qObj').textContent = L(st.o); }
  let extra = ''; if (st && st.fight && enc && !st.interact) extra = '✕ ' + encAlive(); if (st && st.parts && game.partsGot) extra = game.partsGot.reduce((a, b) => a + b, 0) + '/3'; if (st && st.relays && game.relays) extra = game.relays.reduce((a, b) => a + b, 0) + '/3';
  $('qExtra').textContent = extra; $('crys').textContent = game.crystals.reduce((a, b) => a + b, 0) + '/12'; $('credits').textContent = game.credits;
}

// =====================================================================
// ACTIONS: enter / exit vehicles, interact
// =====================================================================
function landed(v) { return v.type !== 'ship' || (v.alt < 1.2 && Math.abs(v.speed) < 9); }
function findAction() {
  const v = player.veh;
  if (v) return landed(v) ? { label: t('pExit'), fn: exitVehicle } : { label: t('pLandFirst'), fn: null };
  let best = null, bd = 3.3; const px = player.pos.x, pz = player.pos.z;
  for (const it of interactables) { if (!it.active()) continue; const p = it.pos(); if (dist2(px, pz, p.x, p.z) < it.r) return { label: it.label(), fn: it.use }; }
  for (const h of humans) { if (h === player.h || !h.visible || h.kd) continue; const d = dist2(px, pz, h.x, h.z); if (d < bd && Math.abs(h.y - player.pos.y) < 2) { bd = d; best = h; } }
  if (best) return { label: t('pTalk') + ' ' + best.nm, fn: () => talkTo(best) };
  let bv = null, bvd = 99; for (const k of ['buggy', 'hover', 'ship']) { const q = V[k], d = dist2(px, pz, q.pos.x, q.pos.z); if (d < q.enterR && d < bvd) { bvd = d; bv = q; } }
  if (bv) return { label: t('pEnter') + ' ' + t(bv.name), fn: () => enterVehicle(bv) };
  return null;
}
function enterVehicle(v) {
  if (v.type === 'ship' && !game.flags.shipFixed) { toast(t('shipBroken')); sfx.deny(); return; }
  if (v.tow > 0) { toast(L(['Quebrado — esperando o reboque da Lia', 'Broken — waiting for Lia\'s tow'])); sfx.deny(); return; } player.veh = v; v.speed = 0; v.vy = 0; v.vx = v.vz = 0; v.yawRate = 0;
  if (v.seatOff) { player.h.seat = v.mesh; player.h.seatOff = v.seatOff; } else player.h.visible = false;
  sfx.enter(); cam.yaw = v.yaw; inp.lastCam = -9;
}
function exitVehicle() {
  const v = player.veh; if (!v) return;
  for (const s of [1, -1, 0]) { const off = v.r + 0.9; let x = v.pos.x + Math.cos(v.yaw) * off * s, z = v.pos.z - Math.sin(v.yaw) * off * s; if (s === 0) { x = v.pos.x - Math.sin(v.yaw) * (v.r + 2); z = v.pos.z - Math.cos(v.yaw) * (v.r + 2); }
    const c = collide(x, z, 0.4); if (!c.hit || s === 0) { player.pos.set(x + c.x, getH(x + c.x, z + c.z), z + c.z); break; } }
  player.vy = 0; player.veh = null; player.h.seat = null; player.h.visible = true; player.h.yaw = v.yaw; v.speed = 0; v.vx = v.vz = 0; v.yawRate = 0; sfx.exit();
}

// =====================================================================
// SIMULATION
// =====================================================================
const dynamicBodies = () => [V.buggy, V.hover, V.ship, V.truck];
function updateFoot(dt) {
  const p = player.pos, h = player.h;
  const fx = Math.sin(cam.yaw), fz = Math.cos(cam.yaw), rx = -fz, rz = fx;
  let dx = fx * inp.my + rx * inp.mx, dz = fz * inp.my + rz * inp.mx; const mag = Math.min(1, Math.hypot(dx, dz)); if (mag > 0.01) { dx /= Math.hypot(dx, dz); dz /= Math.hypot(dx, dz) || 1; }
  const swim = getH(p.x, p.z) < WATER - 0.9; h.swim = swim && p.y < WATER - 0.6;
  const run = inp.down || inp.touchMag > 0.92; let spd = (run ? 7.6 : 3.8) * mag * (swim ? 0.5 : 1);
  player.vx += (dx * spd - player.vx) * (1 - Math.exp(-dt * (player.ground ? 12 : 3))); player.vz += (dz * spd - player.vz) * (1 - Math.exp(-dt * (player.ground ? 12 : 3)));
  p.x += player.vx * dt; p.z += player.vz * dt;
  const c = collide(p.x, p.z, 0.38, p.y + 0.5); p.x += c.x; p.z += c.z;
  for (const b of dynamicBodies()) { const ddx = p.x - b.pos.x, ddz = p.z - b.pos.z, d = Math.hypot(ddx, ddz), m = b.r + 0.4; if (d < m && d > 0.01 && Math.abs(p.y - b.pos.y) < 3) { p.x += ddx / d * (m - d); p.z += ddz / d * (m - d); } }
  for (const o of humans) { if (o === h || !o.visible || o.seat) continue; const ddx = p.x - o.x, ddz = p.z - o.z, d = Math.hypot(ddx, ddz); if (d < 0.7 && d > 0.01) { p.x += ddx / d * (0.7 - d) * 0.6; p.z += ddz / d * (0.7 - d) * 0.6; } }
  p.x = clamp(p.x, -785, 785); p.z = clamp(p.z, -785, 785);
  const g = swim ? WATER - 1.15 : getH(p.x, p.z);
  if (inp.upEdge && player.ground && !swim) { player.vy = 7.2; player.ground = false; sfx.jump(); }
  player.vy -= 22 * dt; p.y += player.vy * dt;
  if (p.y <= g) { if (!player.ground && player.vy < -9) sfx.thump(); p.y = g; player.vy = 0; player.ground = true; } else if (p.y > g + 0.25) player.ground = false;
  const sp = Math.hypot(player.vx, player.vz);
  if (sp > 0.3 && !cbt.drawn) h.yaw += angDiff(h.yaw, Math.atan2(player.vx, player.vz)) * (1 - Math.exp(-dt * 12));
  const ph = h.phase; h.phase += dt * sp * 2.3; if (player.ground && Math.floor(ph / Math.PI) !== Math.floor(h.phase / Math.PI)) sfx.step();
  h.spd = sp; h.jump = player.ground ? 0 : 1; h.x = p.x; h.y = p.y; h.z = p.z;
}
const _n = new THREE.Vector3();
function groundTilt(v, len, wid, dt, k) {
  const s = Math.sin(v.yaw), c = Math.cos(v.yaw), x = v.pos.x, z = v.pos.z;
  const hf = getGround(x + s * len, z + c * len), hb = getGround(x - s * len, z - c * len), hl = getGround(x + c * wid, z - s * wid), hr = getGround(x - c * wid, z + s * wid);
  const tp = Math.atan2(hb - hf, len * 2), tr = Math.atan2(hl - hr, wid * 2);
  v.pitch += (tp - v.pitch) * (1 - Math.exp(-dt * k)); v.roll += (tr - v.roll) * (1 - Math.exp(-dt * k)); return (hf - hb) / (len * 2);
}
// --- ground vehicles: velocity-based model with lateral grip (drift), substeps (no tunnelling),
// impulse collisions, suspension springs, water (sinks/stalls), damage, NPC knock-downs
function knockHuman(h, vx, vz, spd, byPlayer) {
  if (h.kd || h === player.h) return;
  const d = Math.hypot(vx, vz) || 1; h.kd = { t: 0, vx: vx * 0.75, vz: vz * 0.75, vy: 3 + spd * 0.22, air: true }; h.yaw = Math.atan2(-vx / d, -vz / d); h.expr = 'surprise'; h.reactPose = null;
  sfx.thud(); sfx.shout(); cam.shake = Math.max(cam.shake, 0.35); burst(h.x, h.y + 1, h.z, 8, 0.7, 0.6, 0.5, 3);
  bark(h, BARK_HURT);
  if (byPlayer) {
    game.flags.hits = (game.flags.hits || 0) + 1; const fine = 20;
    if (game.credits >= fine) { addCredits(-fine); toast(L(['Você atropelou ' + h.nm + '!', 'You ran over ' + h.nm + '!']), L(['Multa do prefeito Bento: -' + fine + ' ◈', 'Mayor Bento\'s fine: -' + fine + ' ◈'])); } else toast(L(['Você atropelou ' + h.nm + '!', 'You ran over ' + h.nm + '!']), L(['O vale não vai esquecer isso…', 'The valley won\'t forget that…']));
    for (const o of villagers) if (o !== h && !o.kd && dist2(o.x, o.z, h.x, h.z) < 28) { o.ai.flee = 3 + Math.random() * 2; const dx = o.x - h.x, dz = o.z - h.z, dd = Math.hypot(dx, dz) || 1; o.ai.fx = dx / dd; o.ai.fz = dz / dd; o.expr = 'surprise'; if (Math.random() < 0.5) bark(o, BARK_FLEE); }
  }
}
function updateKnock(h, dt) { // returns true while the person is down
  const k = h.kd; if (!k) return false; k.t += dt;
  const gy = getH(h.x, h.z);
  if (k.air) { h.x += k.vx * dt; h.z += k.vz * dt; k.vy -= 22 * dt; h.y += k.vy * dt; const c = collide(h.x, h.z, 0.35, h.y + 0.5); if (c.hit) { h.x += c.x; h.z += c.z; k.vx *= -0.3; k.vz *= -0.3; }
    if (h.y <= gy) { h.y = gy; if (k.vy < -4) { k.vy = -k.vy * 0.3; sfx.thud(); burst(h.x, gy + 0.2, h.z, 6, 0.55, 0.5, 0.42, 2); } else { k.air = false; } k.vx *= 0.6; k.vz *= 0.6; } }
  else { h.x += k.vx * dt; h.z += k.vz * dt; k.vx *= 1 - 5 * dt; k.vz *= 1 - 5 * dt; h.y = gy; if (k.t < 0.5) k.t = 0.5; }
  h.spd = 0; if (k.t > 3.3) { h.kd = null; h.expr = 'angry'; if (h.ai) { h.ai.angry = 40; h.ai.flee = 3; const pp = player.veh ? player.veh.pos : player.pos, dx = h.x - pp.x, dz = h.z - pp.z, dd = Math.hypot(dx, dz) || 1; h.ai.fx = dx / dd; h.ai.fz = dz / dd; } h.angryPose = 2.2; bark(h, BARK_ANGRY); }
  return true;
}
function stepVehicle(v, dt, thr, steer, hb, boost, on, slope) {
  const hover = v.type === 'hover', fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), rx = -fz, rz = fx;
  let vf = v.vx * fx + v.vz * fz, vr = v.vx * rx + v.vz * rz;
  const depth = WATER - getH(v.pos.x, v.pos.z), wet = !hover && depth > 0.25;
  const grounded = hover || v.air <= 0, max = v.max * (boost ? 1.45 : 1) * (roadDist(v.pos.x, v.pos.z) > 6 ? (hover ? 0.92 : 0.8) : 1) * (wet ? 0.35 : 1) * (v.hp < v.maxHp * 0.25 ? 0.7 : 1);
  if (grounded) {
    if (thr > 0) { if (vf < -0.5) vf += Math.min(-vf, v.acc * 2.6 * dt); else if (vf < max) vf += v.acc * thr * dt * (boost ? 1.6 : 1) * (1 - clamp(vf / max, 0, 1) * 0.55); }
    else if (thr < 0) { if (vf > 0.5) vf -= Math.min(vf, v.acc * 2.6 * dt * -thr); else if (vf > -max * 0.4) vf += v.acc * thr * dt * 0.6; }
    else vf *= 1 - (hover ? 0.45 : 0.75) * dt;
    if (vf > max) vf += (max - vf) * Math.min(1, 2 * dt);
    if (hb && !hover) vf *= 1 - 1.1 * dt;
    if (!hover) vf -= 9.8 * slope * dt * 1.25;
    if (wet) { vf *= 1 - Math.min(0.9, 2.4 * dt * Math.min(1.5, depth)); vr *= 1 - 3 * dt; }
    const grip = hover ? 2.3 : hb ? 1.15 : (roadDist(v.pos.x, v.pos.z) > 6 ? 6 : 9.5);
    vr *= Math.exp(-grip * dt);
    const sf = clamp(Math.abs(vf) / 5, 0, 1) * (vf >= 0 ? 1 : -1), hi = 1 - Math.min(0.45, Math.abs(vf) / 70);
    const target = -v.steer * v.turn * sf * hi * (hb && !hover ? 1.5 : 1);
    v.yawRate += (target - v.yawRate) * (1 - Math.exp(-dt * (hover ? 6 : 10)));
  } else { v.yawRate *= 1 - 0.5 * dt; }
  v.yaw += v.yawRate * dt;
  v.vx = fx * vf + rx * vr; v.vz = fz * vf + rz * vr; v.slip = vr;
  v.pos.x += v.vx * dt; v.pos.z += v.vz * dt; v.speed = vf;
  // static world
  const c = collide(v.pos.x, v.pos.z, v.r, v.pos.y + 0.5);
  if (c.hit) { const pl = Math.hypot(c.x, c.z) || 1, nx = c.x / pl, nz = c.z / pl; v.pos.x += c.x; v.pos.z += c.z; const vn = v.vx * nx + v.vz * nz;
    if (vn < 0) { const imp = -vn; v.vx -= 1.3 * vn * nx; v.vz -= 1.3 * vn * nz; const fr = 1 - 0.3 * Math.min(1, imp / 10); v.vx *= fr; v.vz *= fr; v.yawRate += (nx * fz - nz * fx) * imp * 0.06; crashFx(v, imp, on); } }
  // other vehicles
  for (const o of vehicles) { if (o === v || (o.type === 'ship' && o.alt > 2)) continue; const dx = v.pos.x - o.pos.x, dz = v.pos.z - o.pos.z, d = Math.hypot(dx, dz), m = v.r + o.r * (o.type === 'truck' ? 1 : 0.9);
    if (d < m && d > 0.01) { const nx = dx / d, nz = dz / d, heavy = o.type === 'truck' || o.type === 'ship'; v.pos.x += nx * (m - d) * (heavy ? 1 : 0.5); v.pos.z += nz * (m - d) * (heavy ? 1 : 0.5); if (!heavy) { o.pos.x -= nx * (m - d) * 0.5; o.pos.z -= nz * (m - d) * 0.5; }
      const rvx = v.vx - (o.vx || 0), rvz = v.vz - (o.vz || 0), vn = rvx * nx + rvz * nz; if (vn < 0) { const k = heavy ? 1.3 : 0.65; v.vx -= k * vn * nx; v.vz -= k * vn * nz; if (!heavy) { o.vx = (o.vx || 0) + 0.65 * vn * nx; o.vz = (o.vz || 0) + 0.65 * vn * nz; o.settled = 0; } crashFx(v, -vn, on); } } }
  // people
  const spd = Math.hypot(v.vx, v.vz);
  for (const h of humans) { if (h === player.h || !h.visible || h.seat || h.kd) continue; const dx = h.x - v.pos.x, dz = h.z - v.pos.z; if (Math.abs(dx) > 4 || Math.abs(dz) > 4 || Math.abs(h.y - v.pos.y) > 2.2) continue; const d = Math.hypot(dx, dz), m = v.r + 0.3;
    if (d < m) { if (spd > 3.2) { knockHuman(h, v.vx + dx / (d || 1) * 2, v.vz + dz / (d || 1) * 2, spd, on); v.vx *= 0.86; v.vz *= 0.86; v.spv -= 0.6; } else if (d > 0.01) { h.x += dx / d * (m - d); h.z += dz / d * (m - d); } } }
}
function crashFx(v, imp, on) {
  if (imp < 3) return;
  if (on) { cam.shake = Math.max(cam.shake, Math.min(0.9, imp * 0.045)); sfx.crash(imp); }
  v.spv += Math.min(2, imp * 0.08) * (Math.random() < 0.5 ? 1 : -1); v.srv += Math.min(2, imp * 0.06) * (Math.random() - 0.5);
  if (imp > 6) burst(v.pos.x + Math.sin(v.yaw) * v.r, v.pos.y + 0.8, v.pos.z + Math.cos(v.yaw) * v.r, Math.min(24, imp | 0), 1, 0.8, 0.4, imp * 0.3);
  if (imp > 8 && v.npc !== true) { v.hp -= (imp - 8) * 2.6; vehicleDamaged(v); }
}
function updateGroundVehicle(v, dt, on) {
  const hover = v.type === 'hover', stalled = v.tow > 0 || v.sink > 0.9;
  const thr = on && !stalled ? inp.my : 0, steer = on ? inp.mx : 0, hb = on && inp.up;
  const boost = hover && on && inp.down && game.up.hover;
  v.steer += (steer - v.steer) * (1 - Math.exp(-dt * 8));
  const slope = hover ? 0 : groundTilt(v, 1.5, 1.0, dt, v.air > 0 ? 1 : 10);
  const vf0 = v.speed, n = Math.max(1, Math.min(8, Math.ceil(Math.hypot(v.vx, v.vz) * dt / 0.45)));
  for (let k = 0; k < n; k++) stepVehicle(v, dt / n, thr, steer, hb, boost, on, slope);
  v.pos.x = clamp(v.pos.x, -780, 780); v.pos.z = clamp(v.pos.z, -780, 780);
  const acc = (v.speed - vf0) / Math.max(dt, 1e-3);
  if (hover) {
    const g = getGround(v.pos.x, v.pos.z) + v.ride + Math.sin(now * 3) * 0.06; v.pos.y += (g - v.pos.y) * (1 - Math.exp(-dt * 9)); if (v.pos.y < g - 0.4) v.pos.y = g - 0.4;
    groundTilt(v, 1.2, 0.6, dt, 5); v.roll += v.steer * 0.32 * clamp(Math.abs(v.speed) / 12, 0, 1); v.pitch -= thr * 0.05;
  } else {
    // terrain under the wheels — NOT the water surface: the buggy goes in and sinks
    const g = getH(v.pos.x, v.pos.z) + v.ride; v.vy -= 24 * dt; v.pos.y += v.vy * dt;
    if (v.pos.y <= g) { if (v.air > 0.35) { const imp = -v.vy; v.syv -= Math.min(3, imp * 0.25); if (on) { cam.shake = Math.max(cam.shake, Math.min(0.6, imp * 0.04)); sfx.thump(); } burst(v.pos.x, g + 0.3, v.pos.z, 10, 0.55, 0.48, 0.38, 3); if (imp > 14) { v.hp -= (imp - 14) * 3; vehicleDamaged(v); } }
      v.pos.y = g; v.vy = clamp((g - v.lastG) / Math.max(dt, 1e-3), 0, 11); v.air = 0; }
    else v.air += dt;
    v.lastG = g;
    // suspension springs (pitch from accel, roll from cornering, heave from bumps/landings)
    const tp = clamp(-acc * 0.011, -0.13, 0.13), tr = clamp(v.speed * v.yawRate * 0.012, -0.13, 0.13);
    if (v.air <= 0 && roadDist(v.pos.x, v.pos.z) > 6 && Math.abs(v.speed) > 4 && Math.random() < 0.25) v.syv += (Math.random() - 0.5) * Math.abs(v.speed) * 0.05;
    v.spv += ((tp - v.sp) * 70 - v.spv * 9) * dt; v.sp += v.spv * dt; v.srv += ((tr - v.sr) * 70 - v.srv * 9) * dt; v.sr += v.srv * dt; v.syv += (-v.sy * 90 - v.syv * 10) * dt; v.sy += v.syv * dt;
    const bd = v.mesh.userData.body; if (bd) { bd.position.y = clamp(v.sy, -0.25, 0.25); bd.rotation.set(clamp(v.sp, -0.25, 0.25), 0, clamp(v.sr, -0.25, 0.25)); }
    const wr = v.speed * dt / 0.5, wh = v.mesh.userData.wheels;
    for (const w of wh) { w.children[0].rotation.x += wr; if (w.children[1]) w.children[1].rotation.x += wr; }
    wh[0].rotation.y = -v.steer * 0.5; wh[1].rotation.y = -v.steer * 0.5; // front wheels point INTO the turn
    // water: slows, floods the engine, sinks
    const depth = WATER - getH(v.pos.x, v.pos.z);
    if (depth > 0.25) { if (Math.abs(v.speed) > 2 && Math.random() < 0.7) emit(v.pos.x + (Math.random() - 0.5) * 2, WATER + 0.1, v.pos.z + (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 3, 2 + Math.random() * 2, (Math.random() - 0.5) * 3, 0.7, 0.5, 1.2, 0.8, 0.9, 1, 0.7); if (!v.wetFx) { v.wetFx = true; sfx.splash(); } }
    else v.wetFx = false;
    if (depth > 1.1) { v.sink += dt; if (on && v.sink > 0.9 && !v.sankMsg) { v.sankMsg = true; toast(L(['O buggy afundou! O motor afogou.', 'The buggy sank! The engine flooded.']), L(['Nade até a margem — a Lia vai rebocar.', 'Swim to shore — Lia will tow it.'])); sfx.deny(); } if (on && v.sink > 1.6) { exitVehicle(); v.tow = 7; } }
    else { v.sink = Math.max(0, v.sink - dt); v.sankMsg = false; }
  }
  v.mesh.position.copy(v.pos); v.mesh.rotation.set(v.pitch, v.yaw, v.roll);
  // particles: dust, drift smoke, damage smoke
  const sp = Math.abs(v.speed);
  v.emit = (v.emit || 0) + dt;
  if (!hover && v.emit > 0.03 && v.air <= 0) { const s = Math.sin(v.yaw), c2 = Math.cos(v.yaw);
    if (sp > 6 && roadDist(v.pos.x, v.pos.z) > 6 && WATER - getH(v.pos.x, v.pos.z) < 0.2) { v.emit = 0; emit(v.pos.x - s * 1.6 + (Math.random() - 0.5) * 2, v.pos.y + 0.3, v.pos.z - c2 * 1.6, (Math.random() - 0.5) * 1.5, 1 + Math.random(), (Math.random() - 0.5) * 1.5, 1.2, 0.8, 2.2, 0.6, 0.52, 0.4, 0.45); }
    if (Math.abs(v.slip || 0) > 3.5) { v.emit = 0; for (const sd of [-1, 1]) emit(v.pos.x - s * 1.2 + c2 * sd, v.pos.y + 0.2, v.pos.z - c2 * 1.2 - s * sd, 0, 0.8, 0, 1.0, 0.7, 2.5, 0.8, 0.8, 0.8, 0.4); if (on) sfx.screech(); } }
  if (v.hp < v.maxHp * 0.4 && Math.random() < 0.3) emit(v.pos.x + Math.sin(v.yaw) * 1.2, v.pos.y + 1.2, v.pos.z + Math.cos(v.yaw) * 1.2, 0, 2, 0, 1.4, 0.8, 2, v.hp <= 0 ? 0.9 : 0.25, v.hp <= 0 ? 0.4 : 0.24, v.hp <= 0 ? 0.1 : 0.22, 0.5);
  if (hover && v.emit > 0.05 && on) { v.emit = 0; emit(v.pos.x + (Math.random() - 0.5) * 0.8, v.pos.y - 0.1, v.pos.z + (Math.random() - 0.5) * 0.8, 0, -0.3, 0, 0.3, 0.1, 0.15, 0.5, 0.9, 1, 0.6); const j = v.mesh.userData.jet; j.scale.set(0.22, 0.6 + sp * 0.03 + (boost ? 0.6 : 0), 0.22); }
}
function updateTow(v, dt) {
  if (v.tow <= 0 || player.veh === v) return; v.tow -= dt;
  if (v.tow <= 0) { const [x, z, y] = v.home; v.pos.set(x, getGround(x, z) + v.ride, z); v.yaw = y; v.vx = v.vz = v.speed = v.vy = 0; v.hp = v.maxHp; v.sink = 0; v.settled = 0; v.mesh.position.copy(v.pos); v.mesh.rotation.set(0, y, 0); toast(L([v.type === 'buggy' ? 'A Lia rebocou o buggy de volta pra oficina.' : 'A hover voltou para o Rafa.', v.type === 'buggy' ? 'Lia towed the buggy back to the garage.' : 'The hover is back with Rafa.'])); }
}
function updateShip(v, dt, on) {
  const max = v.max, thr = on ? inp.my : 0, steer = on ? inp.mx : 0;
  const g0 = getGround(v.pos.x, v.pos.z) + v.ride; v.alt = v.pos.y - g0; const isL = v.alt < 0.35;
  if (thr > 0) v.speed += v.acc * thr * dt; else if (thr < 0) v.speed += v.acc * thr * dt * 1.3; else v.speed *= 1 - 0.4 * dt;
  v.speed = clamp(v.speed, isL ? -4 : -10, isL ? 12 : max); if (isL && !on) v.speed *= 1 - 4 * dt;
  let vt = on ? (inp.up ? 17 : 0) - (inp.down ? 15 : 0) : -4; if (v.crippled) { vt = Math.min(vt, -5); v.speed = Math.min(v.speed, 16); if (isL) { v.crippled = false; v.hp = v.maxHp * 0.5; toast(L(['Pouso feito. Kai remendou o casco.', 'Landed. Kai patched up the hull.'])); } } if (isL && vt < 0) vt = 0;
  v.vy += (vt - v.vy) * (1 - Math.exp(-dt * 3)); v.pos.y += v.vy * dt;
  v.yaw -= steer * v.turn * dt * (isL ? 0.6 : 1);
  v.pos.x += Math.sin(v.yaw) * v.speed * dt; v.pos.z += Math.cos(v.yaw) * v.speed * dt;
  v.pos.x = clamp(v.pos.x, -770, 770); v.pos.z = clamp(v.pos.z, -770, 770);
  const c = collide(v.pos.x, v.pos.z, v.r, v.pos.y - 1); if (c.hit) { v.pos.x += c.x; v.pos.z += c.z; const imp = Math.abs(v.speed); if (on && imp > 6) { cam.shake = Math.min(0.8, imp * 0.03); sfx.crash(imp); burst(v.pos.x, v.pos.y, v.pos.z, 14, 1, 0.8, 0.4, 6); if (imp > 15) { v.hp -= imp * 0.8; vehicleDamaged(v); } } v.speed *= 0.4; }
  const g = getGround(v.pos.x, v.pos.z) + v.ride; if (v.pos.y < g) { if (v.vy < -7 && on) { cam.shake = 0.4; sfx.thump(); burst(v.pos.x, g - 1, v.pos.z, 14, 0.6, 0.55, 0.45, 4); if (v.vy < -14 || Math.abs(v.speed) > 30) { v.hp -= 25; vehicleDamaged(v); } } v.pos.y = g; v.vy = Math.max(0, v.vy); }
  v.pos.y = Math.min(v.pos.y, 480);
  const fix = game.flags.shipFixed;
  const tRoll = fix ? steer * 0.55 * clamp(Math.abs(v.speed) / 15, 0.2, 1) : 0.2, tPitch = fix ? -v.vy * 0.02 - thr * 0.04 : 0.09;
  v.roll += (tRoll - v.roll) * (1 - Math.exp(-dt * 3)); v.pitch += (tPitch - v.pitch) * (1 - Math.exp(-dt * 3));
  v.mesh.position.copy(v.pos); v.mesh.rotation.set(v.pitch, v.yaw, v.roll); v.vx = Math.sin(v.yaw) * v.speed; v.vz = Math.cos(v.yaw) * v.speed;
  if (v.hp < v.maxHp * 0.35 && Math.random() < 0.4) emit(v.pos.x, v.pos.y + 0.5, v.pos.z, 0, 1.5, 0, 1.5, 1.2, 2.5, 0.25, 0.24, 0.22, 0.55);
  const f = v.mesh.userData.flame; f.visible = on && (thr > 0 || inp.up); f.scale.set(1, 0.6 + Math.max(0, thr) * 1.2 + (Math.random() * 0.2), 1);
  v.mesh.userData.gear.visible = v.alt < 14;
  v.emit = (v.emit || 0) + dt;
  if (on && v.emit > 0.025 && (thr > 0 || inp.up)) { v.emit = 0; const s = Math.sin(v.yaw), c2 = Math.cos(v.yaw); emit(v.pos.x - s * 4.4, v.pos.y + 0.15, v.pos.z - c2 * 4.4, -s * 4, (Math.random() - 0.5), -c2 * 4, 0.25, 0.3, 0.6, 0.55, 0.85, 1.0, 0.55); }
  if (on && v.alt < 6 && (inp.up || Math.abs(v.speed) > 5) && Math.random() < 0.5) emit(v.pos.x + (Math.random() - 0.5) * 6, g - v.ride + 0.3, v.pos.z + (Math.random() - 0.5) * 6, (Math.random() - 0.5) * 6, 0.8, (Math.random() - 0.5) * 6, 1.3, 1.2, 2.5, 0.62, 0.56, 0.46, 0.35);
}
function updateTruck(dt) {
  const v = V.truck, a = truckAI; if (a.wait > 0) { a.wait -= dt; v.speed = 0; }
  else {
    const tp = truckPath[a.i]; const dx = tp.x - v.pos.x, dz = tp.z - v.pos.z, d = Math.hypot(dx, dz);
    if (d < 3) { a.i += a.dir; if (a.i >= truckPath.length || a.i < 0) { a.dir *= -1; a.i += a.dir * 2; a.wait = 8; } }
    v.yaw += angDiff(v.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-dt * 2.5));
    const pp = player.veh ? player.veh.pos : player.pos; const fx = Math.sin(v.yaw), fz = Math.cos(v.yaw), rx = pp.x - v.pos.x, rz = pp.z - v.pos.z;
    const ahead = rx * fx + rz * fz, side = Math.abs(rx * fz - rz * fx); let blockedA = ahead > 0 && ahead < 13 && side < 3.5;
    for (const h of villagers) { const hx = h.x - v.pos.x, hz = h.z - v.pos.z, ah = hx * fx + hz * fz; if (ah > 0 && ah < 9 && Math.abs(hx * fz - hz * fx) < 2.5) { blockedA = true; break; } }
    const target = blockedA ? 0 : v.max; v.speed += (target - v.speed) * (1 - Math.exp(-dt * (blockedA ? 4 : 0.8)));
    if (blockedA && !a.honk && ahead < 10 && dist2(pp.x, pp.z, v.pos.x, v.pos.z) < 14) { a.honk = 6; tone(330, 0.25, 'square', 0.05); tone(262, 0.3, 'square', 0.05, 0, 0.25); } if (a.honk) a.honk = Math.max(0, a.honk - dt);
    v.pos.x += fx * v.speed * dt; v.pos.z += fz * v.speed * dt; v.vx = fx * v.speed; v.vz = fz * v.speed;
  }
  if (Math.abs(v.pos.x - camera.position.x) > 600 && Math.abs(v.pos.z - camera.position.z) > 600) return;
  groundTilt(v, 2.6, 1.1, dt, 6); v.pos.y = getGround(v.pos.x, v.pos.z);
  v.mesh.position.copy(v.pos); v.mesh.rotation.set(v.pitch, v.yaw, v.roll);
  for (const w of v.mesh.userData.wheels) w.rotation.x += v.speed * dt / 0.55;
}
function updateVillager(h, dt) {
  const a = h.ai, pv = player.veh, pp = pv ? pv.pos : player.pos; const dx = h.x - pp.x, dz = h.z - pp.z, d = Math.hypot(dx, dz) || 0.01;
  if (d > 230 && !h.kd) return;
  a.cool -= dt; h.wave = Math.max(0, h.wave - dt); h.talk = Math.max(0, h.talk - dt); if (a.angry > 0) a.angry -= dt;
  if (updateKnock(h, dt)) return;
  let mvx = 0, mvz = 0, spd = 0; h.pose = 'idle';
  if (h.angryPose > 0) { h.angryPose -= dt; h.pose = 'angry'; h.yaw += angDiff(h.yaw, Math.atan2(-dx, -dz)) * (1 - Math.exp(-dt * 6)); }
  const raid = game.combat && enc && enc.id.startsWith('raid') && Math.hypot(h.x, h.z) < 110;
  h.look = d < 9 && !pv ? Math.atan2(-dx, -dz) : null;
  a.dodgeT = (a.dodgeT || 0) - dt; if (a.dodgeT <= 0) { a.dodgeT = 2.5; a.canDodge = Math.random() < 0.45; }
  if (pv && a.canDodge && Math.hypot(pv.vx || 0, pv.vz || 0) > 6 && d < 9 && a.flee <= 0) { // some people manage to dodge incoming vehicles
    const rvx = pv.vx || 0, rvz = pv.vz || 0, rl = Math.hypot(rvx, rvz) || 1, along = (-dx * rvx - dz * rvz) / rl; if (along < 0) { const side = (rvx * dz - rvz * dx) > 0 ? 1 : -1; a.flee = 0.7; a.dodge = true; a.fx = -rvz / rl * side; a.fz = rvx / rl * side; if (a.cool <= 4) { bark(h, BARK_FLEE); a.cool = 6; } } }
  if (game.state === 'dialog' && dlg && dlg.npc === h) { spd = 0; }
  else if (h.angryPose > 0) spd = 0;
  else if (a.flee > 0) { a.flee -= dt; mvx = a.fx; mvz = a.fz; spd = a.dodge ? 3.6 : 5.8; if (a.flee <= 0) a.dodge = false; }
  else if (raid) { h.pose = 'cower'; h.expr = 'surprise'; if (a.cool <= 0 && Math.random() < 0.01) { bark(h, BARK_RAID); a.cool = 8; } }
  else if (a.angry > 0 && d < 14 && !pv) { h.expr = 'angry'; mvx = dx / d; mvz = dz / d; spd = 2.2; if (a.cool <= 0) { bark(h, BARK_ANGRY); a.cool = 7; } }
  else if (!pv && d < 3.6 && game.state === 'play') { h.yaw += angDiff(h.yaw, Math.atan2(-dx, -dz)) * (1 - Math.exp(-dt * 6)); if (a.cool <= 0) { h.wave = 1.2; bark(h, BARK_HI); a.cool = 14; } }
  else if (a.wait > 0) a.wait -= dt;
  else { const tx = a.tx - h.x, tz = a.tz - h.z, td = Math.hypot(tx, tz); if (td < 0.8) { const n = a.nodes[(Math.random() * a.nodes.length) | 0]; a.tx = n[0] + (Math.random() - 0.5) * 3; a.tz = n[1] + (Math.random() - 0.5) * 3; a.wait = 1 + Math.random() * 5; } else { mvx = tx / td; mvz = tz / td; spd = 1.35; } }
  if (!raid && a.angry <= 0 && h.expr !== h.baseExpr && !(dlg && dlg.npc === h)) h.expr = h.baseExpr;
  if (spd > 0) { h.x += mvx * spd * dt; h.z += mvz * spd * dt; h.yaw += angDiff(h.yaw, Math.atan2(mvx, mvz)) * (1 - Math.exp(-dt * 7)); const c = collide(h.x, h.z, 0.35, h.y + 0.5); if (c.hit) { h.x += c.x; h.z += c.z; if (a.flee <= 0) a.wait = 0.5, a.tx = h.x + (Math.random() - 0.5) * 20, a.tz = h.z + (Math.random() - 0.5) * 20; } }
  h.spd = spd; h.phase += dt * spd * 2.4;
  h.y = getH(h.x, h.z);
}
function updateNamed(h, dt) {
  h.talk = Math.max(0, h.talk - dt); h.wave = Math.max(0, h.wave - dt);
  if (updateKnock(h, dt)) { exSprites[h.npcId].visible = false; return; }
  if (h.kdHome === undefined && (Math.abs(h.x - h.home.x) > 0.5 || Math.abs(h.z - h.home.z) > 0.5) && game.state !== 'cine') { const dx = h.home.x - h.x, dz = h.home.z - h.z, dd = Math.hypot(dx, dz); if (dd > 0.3 && dd < 40) { h.x += dx / dd * Math.min(dd, 1.4 * dt); h.z += dz / dd * Math.min(dd, 1.4 * dt); h.yaw += angDiff(h.yaw, Math.atan2(dx, dz)) * (1 - Math.exp(-dt * 6)); h.spd = 1.4; h.phase += dt * 1.4 * 2.4; h.y = getH(h.x, h.z); h.pose = 'idle'; return; } }
  const pp = player.veh ? player.veh.pos : player.pos, d = dist2(pp.x, pp.z, h.x, h.z);
  if (d < 7) { h.yaw += angDiff(h.yaw, Math.atan2(pp.x - h.x, pp.z - h.z)) * (1 - Math.exp(-dt * 4)); h.look = Math.atan2(pp.x - h.x, pp.z - h.z); } else { h.yaw += angDiff(h.yaw, h.home.yaw) * (1 - Math.exp(-dt * 1.5)); if (!(dlg && dlg.npc === h)) h.look = null; }
  const st = curStep(); let pose = (h.npcId === 'lia' && game.mi === 4 && game.si === 0 && d < 8) ? 'sad' : 'idle';
  if (h.angryPose > 0) { h.angryPose -= dt; pose = 'angry'; }
  h.pose = h.reactPose || pose;
  if (d < 9 && (h.cool || 0) <= 0 && !player.veh && st && st.talk === h.npcId) { h.wave = 1.4; h.cool = 9; }
  h.cool = (h.cool || 0) - dt; h.spd = 0; h.y = getH(h.x, h.z);
  const s = exSprites[h.npcId]; const show = game.state === 'play' && st && (st.talk === h.npcId || (st.auto && st.tgt && st.tgt() === h)); s.visible = !!show; if (show) s.position.set(h.x, h.y + 2.35 * h.scale + Math.sin(now * 3) * 0.08, h.z);
}
let lodT = 0, mmT = 0, saveT = 0, signalT = 50;
function updateChunks() {
  const cx = camera.position.x, cz = camera.position.z;
  for (const ch of chunks) {
    const d = Math.max(0, dist2(cx, cz, ch.x, ch.z) - 140);
    const lod = d < 90 ? 0 : d < 300 ? 1 : 2; if (lod !== ch.lod) { ch.mesh.geometry = ch.geos[lod]; ch.lod = lod; }
    ch.mesh.visible = d < Q.fogFar + 40;
    for (const im of ch.veg) { const dd = im.userData.small ? Q.smallD : Q.treeD; im.visible = d < dd; const g = d < Q.hiD ? im.userData.def.hi : im.userData.def.lo; if (im.geometry !== g) im.geometry = g; }
  }
}
function updateWorldAmbient(dt) {
  for (const tb of anim.turbines) tb.rotation.z += dt * 0.9; for (const d of anim.dishes) d.rotation.y += dt * 0.12;
  for (const c of clouds) { c.position.x += dt * 2.2; if (c.position.x > 900) c.position.x = -900; }
  drones.forEach((d, i) => { d.t += dt * (i ? 0.08 : 0.12); const r = i ? 160 : 70; d.g.position.set(Math.cos(d.t) * r + (i ? -150 : 0), VH + 22 + Math.sin(d.t * 3) * 2, Math.sin(d.t) * r * (i ? 0.6 : 1) + (i ? -110 : 0)); d.g.rotation.y = -d.t; });
  for (let i = 0; i < 14; i++) { const a = now * 0.25 + i * 0.45, r = 40 + (i % 4) * 6; _v4.set(120 + Math.cos(a) * r, 75 + Math.sin(i + now) * 3, 60 + Math.sin(a) * r); _q4.setFromAxisAngle(_UP, -a); const fl = 0.4 + Math.abs(Math.sin(now * 7 + i)) * 1.1; _m4.compose(_v4, _q4, _s4.set(1.2, fl, 1.2)); birds.setMatrixAt(i, _m4); } birds.instanceMatrix.needsUpdate = true;
  water.material.map.offset.set(now * 0.004, now * 0.0025);
  // smoke: crash site (until fixed) and the crater wreck (until the box is taken)
  game.smokeT = (game.smokeT || 0) + dt;
  if (game.smokeT > 0.07) { game.smokeT = 0;
    if (!game.flags.shipFixed) emit(V.ship.pos.x + (Math.random() - 0.5), V.ship.pos.y + 1, V.ship.pos.z - 1.5, (Math.random() - 0.5) * 0.8 + 0.6, 2.6 + Math.random(), 0.5, 4, 0.9, 1.6, 0.45, 0.44, 0.43, 0.32);
    if (!game.flags.boxGot && Math.random() < 0.5) emit(SITE.peak.x - 2 + (Math.random() - 0.5) * 2, getH(SITE.peak.x, SITE.peak.z) + 2, SITE.peak.z - 2, 0.8, 4 + Math.random(), 0.3, 7, 1.5, 3, 0.6, 0.58, 0.56, 0.16); }
  for (const pk of pickups) { if (!pk.active) continue; pk.mesh.rotation.y += dt * 1.6; pk.mesh.position.y = pk.y + Math.sin(now * 2 + pk.x) * 0.25; pk.mesh.visible = Math.abs(pk.x - camera.position.x) < 300 && Math.abs(pk.z - camera.position.z) < 300; }
  boxGlow.material.opacity = 0.45 + Math.sin(now * 6) * 0.35;
  for (const a of ANTENNAS) if (game.relays && game.relays.length) {}
  if (game.flags.towerLit) { const bl = (Math.sin(now * 3) > 0.2); towerLight.material.opacity = bl ? 0.95 : 0.25; towerBeacon.material.color.set(bl ? 0xff3b2a : 0x661a12); }
}
function updatePlay(dt) {
  game.playTime += dt;
  if (player.down > 0) { player.down = Math.max(0.001, (player.downUntil - performance.now()) / 1000); if (performance.now() >= player.downUntil) respawnPlayer(); }
  const act = player.down > 0 ? null : findAction(); const pr = $('prompt');
  if (act) { pr.style.display = 'block'; pr.innerHTML = '<kbd>' + (IS_TOUCH ? 'E' : 'E') + '</kbd>'; pr.appendChild(document.createTextNode(act.label)); } else pr.style.display = 'none';
  if (inp.e && act && act.fn) act.fn(); else if (inp.e && act && !act.fn) sfx.deny();
  const pv = player.veh;
  for (const k of ['buggy', 'hover']) { const v = V[k]; updateTow(v, dt); if (v === pv || Math.hypot(v.vx, v.vz) > 0.05 || v.air > 0 || k === 'hover' || v.sink > 0 || !v.settled) { updateGroundVehicle(v, dt, v === pv && !(player.down > 0)); v.settled = v !== pv && Math.hypot(v.vx, v.vz) < 0.05 ? (v.settled || 0) + 1 : 0; } }
  updateShip(V.ship, dt, pv === V.ship);
  if (!pv) { if (player.down > 0) { player.vx = player.vz = 0; inp.mx = inp.my = 0; } updateFoot(dt); } else { player.pos.copy(pv.pos); player.h.x = pv.pos.x; player.h.z = pv.pos.z; player.h.y = pv.pos.y; }
  // combat
  updateCombat(dt); updateEnemies(dt); updateBolts(dt); updateLoot(dt);
  if (now - player.hurtT > 5 && player.hp < 100 && !player.down) player.hp = Math.min(100, player.hp + 7 * dt);
  game.safeT = (game.safeT || 0) + dt; if (game.safeT > 2) { game.safeT = 0; const q = player.pos; if (!pv && player.ground && getH(q.x, q.z) > WATER + 0.3 && !enemies.some(e => e.alive && e.pos.distanceTo(q) < 45)) game.safe = [q.x, q.z]; }
  // pickups
  const pp = pv ? pv.pos : player.pos;
  for (const pk of pickups) if (pk.active && Math.abs(pk.x - pp.x) < 6 && Math.abs(pk.z - pp.z) < 6 && dist2(pk.x, pk.z, pp.x, pp.z) < pk.r + (pv ? pv.r : 0) && Math.abs(pk.y - pp.y) < 4 + (pv ? 3 : 0)) { removePickup(pk); burst(pk.x, pk.y, pk.z, 24, pk.kind === 'part' ? 1 : 0.5, pk.kind === 'part' ? 0.6 : 0.9, pk.kind === 'part' ? 0.25 : 1, 5); pk.onPick(); updateQuestHUD(); }
  // mission checks
  const st = curStep();
  if (st && st.done && !player.down && st.done()) { if (st.auto) { const h = st.tgt(); if (player.veh && player.veh.type !== 'ship') { /* talk from the seat */ } openDialog(DLG[st.auto], () => advanceStep(), h); } else advanceStep(); }
  if (st && st.relays) ANTENNAS.forEach((a, i) => { if (!game.relays[i] && near(a, 10)) { game.relays[i] = 1; a.lamp.material.color.set(0x55ff88); burst(a.x, a.y + 12, a.z, 30, 0.4, 1, 0.6, 6); sfx.signal(); const n = game.relays.reduce((x, y) => x + y, 0); toast(t('relay') + ' ' + n + '/3'); updateQuestHUD(); if (n >= 3) advanceStep(); else saveGame(); } });
  if (game.timer > 0) { game.timer -= dt; $('timer').style.display = 'block'; $('timer').textContent = t('timeLeft') + ' ' + Math.max(0, game.timer).toFixed(1); if (game.timer <= 0) { game.timer = 0; toast(L(['O tempo acabou — mas entregue mesmo assim!', 'Time\'s up — deliver it anyway!'])); } }
  else if (!game.race) $('timer').style.display = 'none';
  // race
  if (game.race) { const r = game.race, g = gates[r.next % 8]; gates.forEach((q, i) => { q.mesh.material.color.set(i === r.next % 8 ? 0xffffff : 0xffc35a); q.mesh.material.opacity = i === r.next % 8 ? 0.95 : 0.35; });
    if (r.started) { r.t += dt; $('timer').style.display = 'block'; $('timer').textContent = r.t.toFixed(1) + 's · ' + Math.min(r.next, 8) + '/8'; }
    if (pv && pv.type !== 'ship' && dist2(pp.x, pp.z, g.x, g.z) < 7) { sfx.gate(); burst(g.x, g.mesh.position.y, g.z, 18, 1, 0.8, 0.4, 5); if (!r.started) { r.started = true; r.next = 1; } else if (r.next === 8) endRace(true); else r.next++; } }
  // ambient life
  for (const h of villagers) updateVillager(h, dt);
  for (const id in NPC) updateNamed(NPC[id], dt);
  updateTruck(dt);
  // Signal-9 chirp until the tower is lit
  signalT -= dt; if (signalT <= 0 && !game.flags.towerLit) { signalT = 120; sfx.signal(); toast('· · ·  ' + L(['Sinal-9', 'Signal-9']) + '  · · ·', L(['vindo do Pico Silente', 'coming from Silent Peak'])); }
  saveT += dt; if (saveT > 6) { saveT = 0; saveGame(); }
}
function updateHUD(dt) {
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('toast').classList.remove('show'); }
  const v = player.veh, sp = $('speedo');
  if (v) { sp.style.display = 'block'; $('spd').textContent = Math.round(Math.abs(v.speed) * 3.6); $('alt').textContent = v.type === 'ship' ? L(['Altitude', 'Altitude']) + ' ' + Math.max(0, Math.round(v.alt)) + ' m' : ''; } else sp.style.display = 'none';
  const tg = objectiveTargets(); const mk2 = $('marker');
  let best = null, bd = 1e9; const pp = v ? v.pos : player.pos; for (const o of tg) { const d = dist2(o.x, o.z, pp.x, pp.z); if (d < bd) { bd = d; best = o; } }
  if (best && game.state === 'play') {
    const by = (best.y !== undefined ? best.y : getH(best.x, best.z)); beam.visible = bd > 12; beam.position.set(best.x, by, best.z);
    const s = project(best.x, by + 3, best.z); let x = s.x, y = s.y, off = false; const m = 40;
    if (s.behind) { x = innerWidth - x; y = innerHeight - m; off = true; }
    if (x < m || x > innerWidth - m || y < m || y > innerHeight - m) off = true;
    x = clamp(x, m, innerWidth - m); y = clamp(y, m + 30, innerHeight - m);
    mk2.style.display = 'block'; mk2.style.left = x + 'px'; mk2.style.top = y + 'px'; $('markerDist').textContent = Math.round(bd) + ' m';
    const ang = off ? Math.atan2(y - innerHeight / 2, x - innerWidth / 2) + Math.PI / 2 : Math.PI; $('markerArrow').style.transform = 'rotate(' + ang + 'rad)';
  } else { mk2.style.display = 'none'; beam.visible = false; }
  for (const b of bubEls) { if (b.t > 0 && b.h) { b.t -= dt; const s = project(b.h.x, b.h.y + 2.15 * b.h.scale, b.h.z); const d = camera.position.distanceTo(_v4.set(b.h.x, b.h.y, b.h.z)); if (s.behind || d > 40 || b.t <= 0) b.el.style.display = 'none'; else { b.el.style.display = 'block'; b.el.style.left = s.x + 'px'; b.el.style.top = s.y + 'px'; } } else b.el.style.display = 'none'; }
  mmT += dt; if (mmT > 0.1) { mmT = 0; drawMinimap(); }
  updateCombatHUD();
}

// =====================================================================
// MENUS / FLOW
// =====================================================================
function setScreen(id) { for (const s of ['menu', 'pause', 'help', 'ending']) $(s).classList.toggle('show', s === id); $('hud').classList.toggle('hidden', !(game.state === 'play' || game.state === 'dialog')); document.body.classList.toggle('playing', game.state === 'play' || game.state === 'dialog'); }
function refreshTexts() {
  document.documentElement.lang = LANG === 'en' ? 'en' : 'pt-BR';
  document.querySelectorAll('[data-t]').forEach(el => el.textContent = t(el.dataset.t));
  const has = !!loadSave(); $('playBtn').textContent = has ? t('cont') : t('play'); $('newBtn').style.display = has ? 'block' : 'none';
  for (const id of ['langBtn', 'pLangBtn']) $(id).textContent = t('lang'); for (const id of ['qualBtn', 'pQualBtn']) $(id).textContent = prefs.quality === 'high' ? t('qHigh') : t('qLow');
  $('pMuteBtn').textContent = prefs.mute ? t('soundOff') : t('soundOn'); $('muteBtn').textContent = prefs.mute ? '×' : '♪';
  const k = s => '<kbd>' + s + '</kbd>';
  $('helpBody').innerHTML = IS_TOUCH ?
    `<h3>${t('helpTouch')}</h3><div>${L(['Joystick: andar / dirigir', 'Joystick: walk / drive'])}</div><div>${L(['Arraste à direita: câmera', 'Drag right side: camera'])}</div><div>${k('E')} ${L(['conversar, entrar/sair', 'talk, enter/exit'])}</div><div>${k('▲')} ${L(['pular · freio · subir (nave)', 'jump · brake · climb (ship)'])}</div><div>${k('▼')} ${L(['turbo · descer (nave)', 'turbo · descend (ship)'])}</div><div>${k('✸')} ${L(['atirar (mira automática)', 'shoot (auto-aim)'])} · ${k('⇄')} ${L(['trocar arma', 'swap weapon'])}</div><div>${L(['Joystick no máximo = correr', 'Joystick fully pushed = run'])}</div>` :
    `<h3>${t('helpFoot')}</h3><div>${k('W A S D')} ${L(['andar', 'move'])}</div><div>${k('Shift')} ${L(['correr', 'run'])}</div><div>${k('Espaço')} ${L(['pular', 'jump'])}</div><div>${k('E')} ${L(['conversar · usar · entrar', 'talk · use · enter'])}</div><div>${L(['Mouse (clique para travar): câmera', 'Mouse (click to lock): camera'])}</div><div>${k('F')} / ${L(['clique', 'click'])} ${L(['atirar', 'shoot'])}</div><div>${k('R')} / ${L(['botão direito', 'right mouse'])} ${L(['mirar', 'aim'])}</div><div>${k('Q')} ${k('1')} ${k('2')} ${L(['trocar arma', 'swap weapon'])}</div><div></div>` +
    `<h3>${t('helpVeh')}</h3><div>${k('W/S')} ${L(['acelerar / ré', 'throttle / reverse'])}</div><div>${k('A/D')} ${L(['virar', 'steer'])}</div><div>${k('Espaço')} ${L(['freio de mão', 'handbrake'])}</div><div>${k('Shift')} ${L(['turbo (upgrade da hover)', 'turbo (hover upgrade)'])}</div>` +
    `<h3>${t('helpShip')}</h3><div>${k('W/S')} ${L(['empuxo', 'thrust'])}</div><div>${k('A/D')} ${L(['virar', 'turn'])}</div><div>${k('Espaço')} ${L(['subir', 'climb'])}</div><div>${k('Shift / C')} ${L(['descer / pousar', 'descend / land'])}</div><div>${k('F')} / ${L(['clique', 'click'])} ${L(['canhões (mira assistida)', 'cannons (aim assist)'])}</div>` +
    `<h3>${t('helpGen')}</h3><div>${k('Esc / P')} ${L(['pausa', 'pause'])}</div><div>${k('M')} ${L(['som', 'sound'])}</div><div>${L(['Gamepad: analógicos, A, B, X · RT atira · LT mira · Y troca', 'Gamepad: sticks, A, B, X · RT fire · LT aim · Y swap'])}</div><div>${L(['Progresso salvo automaticamente', 'Progress saves automatically'])}</div>`;
  updateQuestHUD();
}
function resetWorld(save) {
  const d = save || {};
  Object.assign(game, { mi: d.mi || 0, si: d.si || 0, credits: d.cr || 0, crystals: d.cy || new Array(12).fill(0), up: d.up || {}, flags: d.fl || {}, raceBest: d.rb || 0, ammo: d.am || 0, partsGot: d.pg || null, relays: d.rl || null, playTime: d.pt || 0, timer: -1, race: null });
  for (const pk of pickups.slice()) removePickup(pk); pickups.length = 0;
  clearEnemies(); enc = null; game.combat = false; player.hp = 100; player.down = 0; $('fade').style.opacity = 0; $('hurt').style.opacity = 0; for (const l of loot) scene.remove(l.m); loot.length = 0; for (const b of bolts) b.a = false;
  if (game.flags.gotRifle && !game.ammo && !save) game.ammo = 0; cbt.w = game.flags.gotRifle ? 'rifle' : 'blaster'; cbt.heat = 0; cbt.over = 0; game.safe = null;
  for (const h of humans) { h.kd = null; h.reactPose = null; h.expr = h.baseExpr || 'neutral'; if (h.ai) h.ai.angry = 0; }
  CRYSTAL_POS.forEach((p, i) => { if (!game.crystals[i]) addPickup('crystal', p[0], p[1], 1.6, crystalMat, null, () => { game.crystals[i] = 1; addCredits(50); sfx.pick(); const n = game.crystals.reduce((a, b) => a + b, 0); if (n >= 12) { addCredits(300); toast(t('allCrystals')); } else toast(t('crystal') + ' ' + n + '/12', t('crystalSub')); saveGame(); }, i); });
  const vp = d.veh || {}; const defs = { buggy: [-31, 26, Math.PI], hover: [-136, 117, 2.4], ship: [SITE.crash.x, SITE.crash.z, 0.5] };
  for (const k in defs) { let [x, z, y] = vp[k] || defs[k]; if (k !== 'ship' && getH(x, z) < WATER + 0.2) [x, z, y] = defs[k]; const v = V[k]; v.hp = v.maxHp; v.tow = 0; v.sink = 0; v.vx = v.vz = 0; v.crippled = false; v.pos.set(x, getGround(x, z) + v.ride, z); v.yaw = y; v.speed = 0; v.vy = 0; v.settled = 0; v.mesh.position.copy(v.pos); v.mesh.rotation.set(0, y, 0); }
  player.veh = null; player.h.seat = null; player.h.visible = true;
  const [px, pz] = d.pos || [-146, 137]; player.pos.set(px, getH(px, pz), pz); player.vx = player.vz = player.vy = 0; player.h.x = px; player.h.z = pz; player.h.y = player.pos.y; player.h.yaw = 2.5;
  cam.yaw = d.pos ? 0 : -2.2; cam.pitch = 0.28; cam.focus.set(px, player.pos.y + 1.6, pz);
  boxMesh.visible = !game.flags.boxGot; towerBeacon.material.color.set(game.flags.towerLit ? 0xff3b2a : 0x441a14); towerLight.material.opacity = game.flags.towerLit ? 0.9 : 0;
  ANTENNAS.forEach((a, i) => a.lamp.material.color.set(game.flags.towerLit || (game.relays && game.relays[i]) || game.mi > 3 ? 0x55ff88 : 0x552222));
  gates.forEach(g => g.mesh.visible = false); applyUpgrades();
  if (game.mi < MISSIONS.length) startStep(); else { placeNPCs(); updateQuestHUD(); }
}
function startGame(fresh) {
  audioUnlock();
  const sv = fresh ? null : loadSave(); resetWorld(sv); game.state = 'play'; setScreen(null); updateQuestHUD();
  if (!sv) openDialog(DLG.intro, () => { toast(t('newMission') + ': ' + L(MISSIONS[0].t)); }, null);
  saveGame();
}
function pauseGame() { if (game.state !== 'play') return; game.state = 'pause'; if (document.pointerLockElement) document.exitPointerLock(); setScreen('pause'); }
function resumeGame() { game.state = 'play'; setScreen(null); }
function toMenu() { saveGame(); game.state = 'menu'; refreshTexts(); setScreen('menu'); }
function showEnding() {
  game.state = 'ending'; game.flags.ended = true; saveGame(); if (document.pointerLockElement) document.exitPointerLock();
  $('endText').innerHTML = ''; L(ENDING).split('\n\n').forEach(par => { const p = document.createElement('p'); p.textContent = par; $('endText').appendChild(p); });
  const mm = Math.floor(game.playTime / 60); $('endStats').textContent = L(['Tempo', 'Time']) + ' ' + mm + ' min · ✦ ' + game.crystals.reduce((a, b) => a + b, 0) + '/12 · ◈ ' + game.credits;
  setScreen('ending');
}
const btn = (id, fn) => $(id).addEventListener('click', e => { e.stopPropagation(); audioUnlock(); sfx.blip(); fn(); });
btn('playBtn', () => startGame(false));
btn('newBtn', () => { if (confirm(t('confirmNew'))) { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} startGame(true); } });
const toggleLang = () => { LANG = prefs.lang = LANG === 'pt' ? 'en' : 'pt'; savePrefs(); refreshTexts(); };
const toggleQual = () => { prefs.quality = prefs.quality === 'high' ? 'low' : 'high'; savePrefs(); applyQuality(); };
btn('langBtn', toggleLang); btn('pLangBtn', toggleLang); btn('qualBtn', toggleQual); btn('pQualBtn', toggleQual);
btn('helpBtn', () => { $('help').classList.add('show'); }); btn('pHelpBtn', () => { $('help').classList.add('show'); }); btn('helpClose', () => $('help').classList.remove('show'));
btn('resumeBtn', resumeGame); btn('toMenuBtn', toMenu); btn('pMuteBtn', () => setMute(!prefs.mute));
btn('pauseBtn', pauseGame); btn('muteBtn', () => setMute(!prefs.mute));
btn('fsBtn', () => { const el = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); });
btn('endContinue', () => { game.state = 'play'; setScreen(null); updateQuestHUD(); });
for (const b of ['pauseBtn', 'muteBtn', 'fsBtn']) $(b).addEventListener('touchstart', e => e.stopPropagation(), { passive: true });

// =====================================================================
// MAIN LOOP
// =====================================================================
let lastTs = performance.now(); const ft = new Float32Array(120); let fti = 0;
const prof = { r: 0, f: 0, n: 0 };
function frame(ts) {
  requestAnimationFrame(frame); const ts0 = performance.now();
  const rdt = Math.min(0.25, (ts - lastTs) / 1000); lastTs = ts; let dt = Math.min(0.05, rdt); if (cbt.slowmo > 0) { cbt.slowmo -= rdt; dt *= 0.3; } now += dt; ft[fti++ % 120] = rdt;
  readInput();
  if (pressed.has('Escape') || pressed.has('KeyP')) { if (game.state === 'play') pauseGame(); else if (game.state === 'pause') resumeGame(); else if ($('help').classList.contains('show')) $('help').classList.remove('show'); }
  if (pressed.has('KeyM')) setMute(!prefs.mute);
  if (game.state === 'play') updatePlay(dt);
  else if (game.state === 'dialog') {
    if (inp.e || pressed.has('Space') || pressed.has('Enter')) advanceDialog();
    if (dlg && dlg.choice) { for (let i = 0; i < 5; i++) if (pressed.has('Digit' + (i + 1)) && dlg.opts[i] && !dlg.opts[i].disabled) { const o = dlg.opts[i]; $('dialog').style.display = 'none'; dlg = null; game.state = 'play'; o.fn && o.fn(); break; } }
    if (dlg && !dlg.choice && dlg.shown < dlg.full.length) { dlg.shown = Math.min(dlg.full.length, dlg.shown + dt * 55); $('dlgText').textContent = dlg.full.slice(0, Math.floor(dlg.shown)); }
    for (const h of villagers) updateVillager(h, dt); for (const id in NPC) updateNamed(NPC[id], dt); updateTruck(dt);
    if (player.veh) { const v = player.veh; v.speed *= 1 - 3 * dt; if (v.type === 'ship') updateShip(v, dt, false); else updateGroundVehicle(v, dt, false); player.pos.copy(v.pos); } else { player.h.spd = 0; }
    $('prompt').style.display = 'none';
  }
  if (game.state === 'play' || game.state === 'dialog') { updateCamera(dt); updateHUD(dt); updateAudio(dt); }
  else if (game.state === 'menu' || game.state === 'loading' || game.state === 'ending') { const a = now * 0.05; camera.position.set(Math.sin(a) * 150 - 20, VH + 48, Math.cos(a) * 150); camera.lookAt(0, VH + 8, 0); for (const h of villagers) updateVillager(h, dt); updateTruck(dt); }
  else if (game.state === 'cine') { game.cine -= Math.min(rdt, 0.2); const a = now * 0.25; const tw = SITE.tower; camera.position.set(tw.x + Math.sin(a) * 34, tw.y + 14 + (6.5 - game.cine) * 2.5, tw.z + Math.cos(a) * 34); camera.lookAt(tw.x, tw.y + 22, tw.z); updateHUD(dt);
    if (game.cine < 4.5 && !game.cineBursts) { game.cineBursts = true; for (const n of ['lia', 'rafa', 'iara', 'bento']) { const h = NPC[n]; h.x = tw.x - 8 + Math.random() * 6; h.z = tw.z + 6 + Math.random() * 6; h.y = getH(h.x, h.z); h.yaw = Math.atan2(tw.x - h.x, tw.z - h.z); h.reactPose = n === 'lia' ? 'sad' : 'cheer'; h.expr = 'smile'; } for (const h of villagers) if (Math.hypot(h.x, h.z) < 100) { h.pose = 'cheer'; h.expr = 'smile'; } }
    for (const h of villagers) if (game.cineBursts && Math.hypot(h.x, h.z) < 100) { h.pose = 'cheer'; h.y = getH(h.x, h.z); }
    if (game.cine <= 0) { game.cineBursts = false; for (const n of ['lia', 'rafa', 'iara', 'bento']) { const h = NPC[n]; h.x = h.home.x; h.z = h.home.z; h.reactPose = null; h.expr = h.baseExpr; } placeNPCs(); showEnding(); } }
  updateWorldAmbient(dt); updateParticles(dt);
  if (game.shotCam) { const c = game.shotCam; camera.position.set(c[0], c[1], c[2]); camera.lookAt(c[3], c[4], c[5]); }
  updateHumans(camera.position, now); placeGun();
  lodT += dt; if (lodT > 0.25) { lodT = 0; updateChunks(); }
  grass.visible = Q.grass && camera.position.y - getGround(camera.position.x, camera.position.z) < 45; if (grass.visible) updateGrass();
  sky.position.copy(camera.position); sunGlow.position.copy(camera.position).addScaledVector(SUN_DIR, 900);
  const fx = Math.round(cam.focus.x), fz = Math.round(cam.focus.z), fy = game.state === 'play' || game.state === 'dialog' ? cam.focus.y : VH;
  sun.target.position.set(fx, fy, fz); sun.position.set(fx + SUN_DIR.x * 200, fy + SUN_DIR.y * 200, fz + SUN_DIR.z * 200); sun.target.updateMatrixWorld();
  // dynamic resolution
  dyn.acc += rdt; dyn.n++; dyn.t += rdt;
  if (dyn.t > 2.5) { const avg = dyn.acc / dyn.n; const maxPr = Math.min(window.devicePixelRatio || 1, Q.prMax), minPr = IS_TOUCH ? 0.6 : 0.75;
    if (!dyn.locked) {
      if (avg > 0.026 && dyn.pr > minPr + 0.01) { dyn.pr = Math.max(minPr, dyn.pr - 0.15); resize(); }
      else if (avg > 0.03 && Q.shadows && game.state === 'play') { dyn.slow = (dyn.slow || 0) + 1; if (dyn.slow >= 2) { Q.shadows = false; renderer.shadowMap.enabled = false; sun.castShadow = false; scene.traverse(o => { if (o.material) o.material.needsUpdate = true; }); toast(L(['Sombras desligadas para manter a fluidez', 'Shadows turned off to keep it smooth'])); } }
      else if (avg < 0.0135 && dyn.pr < maxPr - 0.01) { dyn.pr = Math.min(maxPr, dyn.pr + 0.1); resize(); }
    }
    dyn.acc = 0; dyn.n = 0; dyn.t = 0; }
  const tr0 = performance.now(); renderer.render(scene, camera); prof.r += performance.now() - tr0; prof.f += performance.now() - ts0; prof.n++;
  pressed.clear();
}

// test / debug hooks
window.__game = {
  get state() { return game.state; }, game, player, V, NPC, MISSIONS, SITE, ANTENNAS, humans, curStep, gates, enemies, cbt, villagers, inp, get enc() { return enc; },
  getH, WATER, faceNearest() { const p = player.veh ? player.veh.pos : player.pos; let b = null, bd = 1e9; for (const e of enemies) if (e.alive && !e.dying) { const d = e.pos.distanceTo(p); if (d < bd) { bd = d; b = e; } } if (!b) return null; const dx = b.pos.x - camera.position.x, dz = b.pos.z - camera.position.z, dy = b.pos.y - camera.position.y; cam.yaw = Math.atan2(dx, dz); cam.pitch = clamp(-Math.atan2(dy, Math.hypot(dx, dz)) + 0.02, -0.35, 1.25); return { d: bd, hp: b.hp }; },
  killAll() { for (const e of enemies.slice()) if (e.alive && !e.dying) killEnemy(e); }, damageAll(n) { for (const e of enemies.slice()) if (e.alive && !e.dying) damageEnemy(e, n, e.pos); }, hurt(n) { damagePlayer(n); },
  teleport(x, z) { const v = player.veh; const p = v ? v.pos : player.pos; p.x = x; p.z = z; p.y = getGround(x, z) + (v ? v.ride : 0); if (!v) { player.h.x = x; player.h.z = z; } cam.focus.set(x, p.y + 1.6, z); },
  enter(k) { if (player.veh) exitVehicle(); const v = V[k]; player.pos.set(v.pos.x + 1, v.pos.y, v.pos.z); enterVehicle(v); },
  exit: () => exitVehicle(), talk(id) { const h = NPC[id]; player.pos.set(h.x + 1.5, getH(h.x + 1.5, h.z), h.z); player.h.x = player.pos.x; player.h.z = player.pos.z; talkTo(h); },
  advanceDialog, closeAll() { while (dlg && !dlg.choice) { dlg.shown = 1e9; advanceDialog(); } }, setStep(mi, si) { game.mi = mi; game.si = si; startStep(); },
  interact() { const a = findAction(); if (a && a.fn) a.fn(); return a && a.label; }, setCam(yaw, pitch) { cam.yaw = yaw; cam.pitch = pitch; },
  stats() { const s = Array.from(ft).filter(x => x > 0).sort((a, b) => a - b); const avg = s.reduce((a, b) => a + b, 0) / s.length; return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, fps: +(1 / avg).toFixed(1), pixelRatio: dyn.pr, humans: humans.length, vegetation: vegCount, quality: prefs.quality }; },
  setQuality(q) { prefs.quality = q; applyQuality(); }, toast, renderer, scene, prof, resetProf() { prof.r = prof.f = prof.n = 0; }, lockPR(pr) { dyn.locked = true; dyn.pr = pr; resize(); }, shotCam(a) { game.shotCam = a; },
};

// boot
applyQuality(); refreshTexts(); updateChunks();
game.state = 'menu'; setScreen('menu');
$('loading').style.display = 'none';
requestAnimationFrame(frame);
})();
