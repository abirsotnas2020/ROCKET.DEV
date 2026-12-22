/* ROCKET.VERSO v4 — Jogos que rendem Rocket Coins, Freemium, Patentes, Rocket Coins, Quiz, Avatar Curupira, Equipamentos & Pacote do Viajante */
(function(){
"use strict";

var ELEMENTS = {
  fogo:  { key:"fogo",  pt:"Fogo Estelar",     en:"Stellar Fire",     color:"#F97316", color2:"#FBBF24", descPt:"Energia criativa, iniciativa e impulso para construir.", descEn:"Creative energy, initiative and drive to build.", cx:190, cy:175 },
  agua:  { key:"agua",  pt:"Água Lunar",       en:"Lunar Water",      color:"#38BDF8", color2:"#60A5FA", descPt:"Clareza, fluidez e adaptação constante.", descEn:"Clarity, fluidity and steady adaptation.", cx:790, cy:165 },
  terra: { key:"terra", pt:"Terra Asteroidal", en:"Asteroidal Earth", color:"#34D399", color2:"#A3E635", descPt:"Base sólida, método e engenharia confiável.", descEn:"Solid foundation, method and reliable engineering.", cx:215, cy:405 },
  ar:    { key:"ar",    pt:"Ar Nebular",       en:"Nebular Air",      color:"#A78BFA", color2:"#22D3EE", descPt:"Visão ampla, leveza e ideias conectadas.", descEn:"Broad vision, lightness and connected ideas.", cx:785, cy:400 },
  eter:  { key:"eter",  pt:"Éter Cósmico",     en:"Cosmic Aether",    color:"#F472B6", color2:"#E879F9", descPt:"Origem, síntese e o elo entre todas as constelações.", descEn:"Origin, synthesis and the link across all constellations.", cx:500, cy:275 }
};
var ELEMENT_KEYS = ["fogo","agua","terra","ar","eter"];

var TIERS = {
  fundador: { key:"fundador", pt:"Fundador", en:"Founder", color:"#FBBF24", price:"R$ 30/mês", priceEn:"R$ 30/mo", startRC:5000, mult:2.0, minRank:"comandante" },
  membro:   { key:"membro",   pt:"Membro",   en:"Member",  color:"#38BDF8", price:"R$ 15/mês", priceEn:"R$ 15/mo", startRC:1500, mult:1.5, minRank:"navegador" },
  apoiador: { key:"apoiador", pt:"Apoiador", en:"Supporter", color:"#34D399", price:"R$ 5/mês", priceEn:"R$ 5/mo", startRC:500, mult:1.25, minRank:"explorador" },
  viajante: { key:"viajante", pt:"Viajante", en:"Traveler", color:"#A78BFA", price:"Gratuito", priceEn:"Free", startRC:50, mult:1.0, minRank:"viajante" },
  preview:  { key:"preview",  pt:"Prévia",   en:"Preview", color:"#A78BFA", price:"Demo", priceEn:"Demo", startRC:50, mult:1.0, minRank:"viajante" }
};

var RANKS = [
  { key:"viajante",   order:1, minEarned:0,    mult:1.0,  color:"#A78BFA", pt:"Viajante",           en:"Traveler" },
  { key:"explorador", order:2, minEarned:400,  mult:1.25, color:"#34D399", pt:"Explorador",         en:"Explorer" },
  { key:"navegador",  order:3, minEarned:1200, mult:1.5,  color:"#38BDF8", pt:"Navegador",          en:"Navigator" },
  { key:"guardiao",   order:4, minEarned:3000, mult:1.75, color:"#F472B6", pt:"Guardião",           en:"Guardian" },
  { key:"comandante", order:5, minEarned:7000, mult:2.0,  color:"#FBBF24", pt:"Comandante Estelar", en:"Star Commander" }
];

var VERSO_GAMES = [
  { id:"malandragem", icon:"🃏", cover:"assets/img/covers/malandragem.png", namePt:"Malandragem — Pôquer de Boteco", nameEn:"Malandragem — Street-Smart Poker", subPt:"Jogo de cartas · Roguelite", subEn:"Card game · Roguelite", color:"#FBBF24", earnPt:"+10 RC por mesa vencida · +40 RC ao fim da partida", earnEn:"+10 RC per table beaten · +40 RC at the end of a run", descPt:"O jogo de cartas da ROCKET.DEV de volta: mãos de pôquer, comparsas de Carnaval e muita ginga. Converse no chat enquanto joga.", descEn:"ROCKET.DEV's card game is back: poker hands, Carnival comparsas and lots of ginga. Chat while you play." },
  { id:"verso-orbita", icon:"🌀", cover:"", namePt:"Órbita — Corrida Orbital", nameEn:"Orbit — Orbital Run", subPt:"Arcade exclusivo ROCKET.VERSO", subEn:"ROCKET.VERSO exclusive arcade", color:"#38BDF8", earnPt:"+25 RC por corrida concluída · ranking", earnEn:"+25 RC per finished run · leaderboard", descPt:"Desvie e colete fragmentos em órbita. Cada corrida soma Rocket Coins e entra no ranking.", descEn:"Dodge and collect fragments in orbit. Every run adds Rocket Coins and enters the leaderboard." },
  { id:"verso-constelacao", icon:"✨", cover:"", namePt:"Constelação", nameEn:"Constellation", subPt:"Puzzle exclusivo ROCKET.VERSO", subEn:"ROCKET.VERSO exclusive puzzle", color:"#A78BFA", earnPt:"+25 RC por partida concluída · ranking", earnEn:"+25 RC per finished game · leaderboard", descPt:"Ligue as estrelas e forme constelações. Cada partida soma Rocket Coins e entra no ranking.", descEn:"Connect stars and form constellations. Every game adds Rocket Coins and enters the leaderboard." },
  { id:"starlance", icon:"🚀", cover:"assets/img/covers/starlance.jpg", namePt:"Starlance: Orion Rift", nameEn:"Starlance: Orion Rift", subPt:"Ação espacial", subEn:"Space action", color:"#60A5FA", earnPt:"+12 RC por partida · +50 RC pela vitória", earnEn:"+12 RC per run · +50 RC for victory", descPt:"Pilote pelo Orion Rift e enfrente os chefes até a vitória.", descEn:"Fly through the Orion Rift and face the bosses to victory." },
  { id:"batalha-estelar-3d", icon:"🛸", cover:"assets/img/covers/batalha-estelar-3d.jpg", namePt:"Batalha Estelar 3D", nameEn:"Batalha Estelar 3D", subPt:"Naves em 3D", subEn:"3D space shooter", color:"#F97316", earnPt:"+30 RC por fase concluída · +12 RC por partida", earnEn:"+30 RC per cleared stage · +12 RC per run", descPt:"Combate espacial em 3D com fases e chefes.", descEn:"3D space combat with stages and bosses." },
  { id:"void-grazer", icon:"👾", cover:"assets/img/covers/void-grazer.jpg", namePt:"Void Grazer", nameEn:"Void Grazer", subPt:"Arcade", subEn:"Arcade", color:"#F43F5E", earnPt:"+15 RC por partida", earnEn:"+15 RC per run", descPt:"Arcade de reflexos no vazio.", descEn:"Reflex arcade in the void." },
  { id:"glitch-runner", icon:"⚡", cover:"assets/img/covers/glitch-runner.jpg", namePt:"Glitch Runner", nameEn:"Glitch Runner", subPt:"Corrida infinita", subEn:"Endless runner", color:"#22D3EE", earnPt:"+15 RC por corrida", earnEn:"+15 RC per run", descPt:"Corra, pule e desvie em um mundo glitch.", descEn:"Run, jump and dodge through a glitch world." },
  { id:"monster-blitz", icon:"👹", cover:"assets/img/covers/monster-blitz.jpg", namePt:"Monster Blitz", nameEn:"Monster Blitz", subPt:"Ação rápida", subEn:"Fast action", color:"#A3E635", earnPt:"+15 RC por partida", earnEn:"+15 RC per run", descPt:"Elimine monstros em rodadas rápidas.", descEn:"Take down monsters in fast rounds." },
  { id:"chinelada", icon:"🩴", cover:"assets/img/covers/chinelada.jpg", namePt:"CHINELADA! Roach Smash", nameEn:"CHINELADA! Roach Smash", subPt:"Ação casual", subEn:"Casual action", color:"#FB923C", earnPt:"+15 RC por partida", earnEn:"+15 RC per run", descPt:"Ação casual brasileira com muita chinelada.", descEn:"Brazilian casual action." },
  { id:"curupira", icon:"🔥", cover:"assets/img/covers/curupira.jpg", namePt:"Curupira Survivors", nameEn:"Curupira Survivors", subPt:"Sobrevivência", subEn:"Survival", color:"#34D399", earnPt:"+25 RC por jornada", earnEn:"+25 RC per run", descPt:"Proteja a floresta como o guardião Curupira.", descEn:"Protect the forest as Curupira, its guardian." },
  { id:"pip-frozen-pond", icon:"🐧", cover:"assets/img/covers/pip-frozen-pond.jpg", namePt:"Pip & the Frozen Pond", nameEn:"Pip & the Frozen Pond", subPt:"Puzzle de gelo", subEn:"Ice puzzle", color:"#7DD3FC", earnPt:"+15 RC por fase resolvida", earnEn:"+15 RC per solved level", descPt:"Puzzle aconchegante de deslizar no gelo.", descEn:"A cozy ice-sliding puzzle." },
  { id:"glowshroom-grove", icon:"🍄", cover:"assets/img/covers/glowshroom-grove.jpg", namePt:"Glowshroom Grove", nameEn:"Glowshroom Grove", subPt:"Idle / clicker", subEn:"Idle / clicker", color:"#C084FC", earnPt:"+8 RC a cada 3 min de cultivo · +30 RC por Florada da Lua", earnEn:"+8 RC per 3 min of growing · +30 RC per Moonbloom", descPt:"Cultive um bosque de cogumelos brilhantes.", descEn:"Grow a grove of glowing mushrooms." },
  { id:"horizonte9", icon:"🌄", cover:"assets/img/covers/horizonte9.jpg", namePt:"Horizonte 9 — O Último Sinal", nameEn:"Horizonte 9 — The Last Signal", subPt:"Aventura 3D", subEn:"3D adventure", color:"#FBBF24", earnPt:"+60 RC ao concluir a aventura", earnEn:"+60 RC for finishing the adventure", descPt:"Explore, dirija e siga o sinal misterioso.", descEn:"Explore, drive and follow the mysterious signal." },
  { id:"ilha-do-ingles", icon:"🦜", cover:"assets/img/covers/ilha-do-ingles.jpg", namePt:"Ilha do Inglês com o Tuco", nameEn:"English Island with Tuco", subPt:"Educativo infantil", subEn:"Kids educational", color:"#4ADE80", earnPt:"+15 RC por fase concluída", earnEn:"+15 RC per completed level", descPt:"Vocabulário de inglês para crianças.", descEn:"English vocabulary for kids." },
  { id:"relogio-do-tico", icon:"🕰️", cover:"assets/img/covers/relogio-do-tico.jpg", namePt:"Relógio do Tico", nameEn:"Relógio do Tico", subPt:"Educativo · horas", subEn:"Educational · time", color:"#FACC15", earnPt:"+12 RC por fase concluída", earnEn:"+12 RC per completed level", descPt:"Aprenda as horas brincando.", descEn:"Learn to tell time while playing." },
  { id:"relogio-magico", icon:"⏰", cover:"assets/img/covers/relogio-magico.jpg", namePt:"Relógio Mágico", nameEn:"Relógio Mágico", subPt:"Educativo · horas", subEn:"Educational · time", color:"#818CF8", earnPt:"+12 RC por fase concluída", earnEn:"+12 RC per completed level", descPt:"Aprenda a ver as horas com a Raposa.", descEn:"Learn to read the clock." },
  { id:"silabas-magicas", icon:"🦉", cover:"assets/img/covers/silabas-magicas.jpg", namePt:"Sílabas Mágicas", nameEn:"Sílabas Mágicas", subPt:"Educativo · leitura", subEn:"Educational · reading", color:"#F472B6", earnPt:"+12 RC por fase concluída", earnEn:"+12 RC per completed level", descPt:"Aprenda a ler brincando com as sílabas.", descEn:"Learn to read with syllables." }
];
var VERSO_GAME_IDS = VERSO_GAMES.map(function(g){ return g.id; });
function gameHref(g, prefix){ return (prefix || "") + "games/" + g.id + "/index.html"; }
function gameCardHTML(g, pt, played){
  return '<article class="panel rv-planet-card rv-game-card" data-game-id="'+g.id+'">'
    + (g.cover ? '<a href="'+gameHref(g)+'" style="display:block;margin:-4px -4px 10px;border-radius:12px;overflow:hidden"><img src="'+esc(g.cover)+'" alt="'+esc(pt?g.namePt:g.nameEn)+'" loading="lazy" style="display:block;width:100%;aspect-ratio:630/500;object-fit:cover"></a>' : '')
    + '<div class="rv-pl-top"><span class="rv-pl-dot" style="background:'+g.color+'"></span><div><h3>'+g.icon+' '+esc(pt?g.namePt:g.nameEn)+'</h3><span class="rv-muted">'+esc(pt?g.subPt:g.subEn)+'</span></div>'
    + '<span class="tag green">'+(played ? (pt?"✓ Jogado":"✓ Played") : (pt?"Livre":"Free"))+'</span></div>'
    + '<p class="rv-muted">'+esc(pt?g.descPt:g.descEn)+'</p>'
    + '<p style="margin:6px 0 10px;font-size:13px;color:#FDE68A">🪙 '+esc(pt?g.earnPt:g.earnEn)+'</p>'
    + '<div class="cta-row"><a class="btn sm" href="'+gameHref(g)+'">🎮 '+(pt?"Jogar e ganhar RC":"Play & earn RC")+'</a></div>'
  + '</article>';
}

var UPGRADE_COSTS = { 1: 150, 2: 400, 3: 900 }; // current level -> cost to next level (max 4)
var ROMAN = ["", "I", "II", "III", "IV"];

var QUIZ_QUESTIONS = [
  { qPt:"1. Ao encontrar um sistema desconhecido, o que você faz primeiro?", qEn:"1. When facing an unknown system, what do you do first?", opts:[
    { el:"fogo", pt:"Testo na prática e parto para a ação", en:"Test it hands-on and jump into action" },
    { el:"agua", pt:"Observo o fluxo e entendo como reage", en:"Observe the flow and see how it reacts" },
    { el:"terra", pt:"Mapeio a estrutura e garanto uma base segura", en:"Map the structure and secure a solid base" },
    { el:"ar", pt:"Conecto ideias de longe para achar atalhos", en:"Zoom out and connect ideas for shortcuts" },
    { el:"eter", pt:"Busco o padrão oculto que liga tudo", en:"Look for the hidden pattern linking it all" }
  ]},
  { qPt:"2. Qual papel você prefere em uma expedição espacial?", qEn:"2. Which role do you prefer on a space expedition?", opts:[
    { el:"fogo", pt:"Piloto de linha de frente", en:"Frontline pilot" },
    { el:"agua", pt:"Estrategista de rotas e adaptação", en:"Route & adaptation strategist" },
    { el:"terra", pt:"Engenheiro de escudos e manutenção", en:"Shield & systems engineer" },
    { el:"ar", pt:"Batedor e explorador de horizontes", en:"Scout and horizon explorer" },
    { el:"eter", pt:"Cartógrafo de relíquias e síntese", en:"Relic cartographer and synthesizer" }
  ]},
  { qPt:"3. Qual ambiente cósmico mais combina com você?", qEn:"3. Which cosmic environment fits you best?", opts:[
    { el:"fogo", pt:"Cânions solares e forjas estelares", en:"Solar canyons and star forges" },
    { el:"agua", pt:"Mares lunares calmos e profundos", en:"Calm, deep lunar seas" },
    { el:"terra", pt:"Florestas densas e asteroides minerais", en:"Dense forests and mineral asteroids" },
    { el:"ar", pt:"Nebulosas abertas e ventos orbitais", en:"Open nebulae and orbital winds" },
    { el:"eter", pt:"O núcleo silencioso entre constelações", en:"The quiet core between constellations" }
  ]},
  { qPt:"4. Como você prefere evoluir no ROCKET.VERSO?", qEn:"4. How do you prefer to progress in ROCKET.VERSO?", opts:[
    { el:"fogo", pt:"Poder de fogo máximo nas armas", en:"Maximum weapon firepower" },
    { el:"agua", pt:"Manobrabilidade e ritmo constante", en:"Maneuverability and steady rhythm" },
    { el:"terra", pt:"Escudos reforçados e resistência", en:"Reinforced shields and resilience" },
    { el:"ar", pt:"Velocidade e curiosidade para explorar novos jogos", en:"Speed and curiosity to explore new games" },
    { el:"eter", pt:"Equilíbrio total entre tecnologia e relíquias", en:"Full balance of tech and relics" }
  ]},
  { qPt:"5. O que mais te motiva a fazer parte da comunidade?", qEn:"5. What motivates you most to join the community?", opts:[
    { el:"fogo", pt:"Desafios, recordes e conquistas", en:"Challenges, records and achievements" },
    { el:"agua", pt:"Trocar ideias no chat e evoluir junto", en:"Chatting and growing together" },
    { el:"terra", pt:"Usar ferramentas práticas no dia a dia", en:"Using practical tools day to day" },
    { el:"ar", pt:"Descobrir novidades e testar protótipos", en:"Discovering updates and testing prototypes" },
    { el:"eter", pt:"Construir algo duradouro desde o início", en:"Building something lasting from the start" }
  ]}
];

var FOUNDER_ONE = {
  name:"Abir", rolePt:"Guardião da ROCKET.DEV", roleEn:"Guardian of ROCKET.DEV",
  serial:"#0001", tier:"fundador", element:"eter", key:"RK-F001-ABIR", createdAt:"2026-12-21", avatarSeed:"RK-F001-ABIR"
};

var ROADMAP_ITEMS = [
  { id:"win-sign", pt:"Assinatura digital oficial para executáveis Windows", en:"Official digital code signing for Windows executables", descPt:"Elimina o aviso do SmartScreen nos aplicativos portáteis.", descEn:"Removes SmartScreen prompts on portable Windows apps." },
  { id:"android-pwa", pt:"Novos apps Android & Mobile-First (PWA offline)", en:"New Android & Mobile-First apps (offline PWA)", descPt:"Expansão da linha iniciada com o OS Mobile Pro.", descEn:"Expanding the line started with OS Mobile Pro." },
  { id:"fiscal-reports", pt:"Módulos extras de relatórios financeiros e DRE", en:"Extra financial & DRE report modules", descPt:"Indicadores mensais e exportação pronta para contabilidade.", descEn:"Monthly indicators and accounting-ready exports." },
  { id:"verso-s2", pt:"Novos jogos e Temporada 2 do ROCKET.VERSO", en:"New games & ROCKET.VERSO Season 2", descPt:"Novos jogos que rendem Rocket Coins, relíquias e chat realtime.", descEn:"New playable worlds, relics and realtime chat." },
  { id:"backup-sync", pt:"Sincronização opcional criptografada de backups", en:"Optional encrypted backup sync", descPt:"Camada opcional mantendo privacidade local primeiro.", descEn:"Optional layer keeping local-first privacy." }
];

var DEVLOG_ENTRIES = [
  { date:"2026-12-21", pt:"ROCKET.VERSO v4: todos os jogos da ROCKET.DEV rendem Rocket Coins e têm o Chat Universal; jogo de cartas Malandragem de volta; chat com avatares, patentes e insígnias.", en:"ROCKET.VERSO v4: all ROCKET.DEV games award Rocket Coins and include the Universal Chat; Malandragem card game is back; chat shows avatars, ranks and badges." },
  { date:"2026-12-21", pt:"Lançamento do ROCKET.VERSO: Portal, Cofre do Viajante, Mapa Estelar SVG e Identidade Cósmica procedural.", en:"ROCKET.VERSO launch: Portal, Traveler Vault, SVG Star Map and procedural Cosmic Identity." },
  { date:"2026-12-21", pt:"Publicação do OS Mobile Pro v1.0.0 (PWA offline) e da suíte Desktop (SecAudit, NetWatch, Gestão e BackupVault Pro).", en:"Published OS Mobile Pro v1.0.0 (offline PWA) and Desktop suite (SecAudit, NetWatch, Gestão and BackupVault Pro)." }
];

/* ---------- helpers ---------- */
function esc(s){
  return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}
function hashFNV1a(str){
  var h = 2166136261 >>> 0;
  for(var i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h >>> 0;
}
function mulberry32(a){
  return function(){
    var t = a += 0x6D2B79F5;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function getJSON(k, fb){ try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; }catch(e){ return fb; } }
function setJSON(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function todayISO(){ return new Date().toISOString().slice(0,10); }

/* ---------- profile, coins, ranks, upgrades ---------- */
function getProfile(){
  var p = getJSON("rocketverso_profile", null);
  if(!p || !p.name) return null;
  if(!p.avatarSeed) p.avatarSeed = p.key || (p.name + ":" + p.serial);
  return p;
}
function getCoins(profile){
  var p = profile || getProfile();
  var t = (p && TIERS[p.tier]) || TIERS.viajante;
  var c = getJSON("rocketverso_coins", null);
  if(!c || typeof c.balance !== "number"){
    var start = p ? (typeof p.coins === "number" ? p.coins : t.startRC) : 0;
    c = { balance: start, totalEarned: start, multiplier: t.mult, history: [] };
    if(p) setJSON("rocketverso_coins", c);
  }
  if(typeof c.totalEarned !== "number") c.totalEarned = Math.max(c.balance, p ? t.startRC : 0);
  if(!Array.isArray(c.history)) c.history = [];
  var rk = computeRank(p, c);
  c.multiplier = Math.max(t.mult, rk.mult);
  return c;
}
function computeRank(profile, coins){
  var p = profile || getProfile();
  var earned = coins ? (coins.totalEarned || coins.balance || 0) : 0;
  var best = RANKS[0];
  for(var i = 0; i < RANKS.length; i++){
    if(earned >= RANKS[i].minEarned) best = RANKS[i];
  }
  var t = p && TIERS[p.tier];
  if(t && t.minRank){
    for(var j = 0; j < RANKS.length; j++){
      if(RANKS[j].key === t.minRank && RANKS[j].order > best.order) best = RANKS[j];
    }
  }
  return best;
}
function getRank(profile){
  var p = profile || getProfile();
  var c = getCoins(p);
  return computeRank(p, c);
}
function syncProfileState(c){
  var p = getProfile();
  if(!p) return;
  var rk = computeRank(p, c);
  p.coins = c.balance;
  p.rank = rk.key;
  c.multiplier = Math.max((TIERS[p.tier]||TIERS.viajante).mult, rk.mult);
  setJSON("rocketverso_coins", c);
  setJSON("rocketverso_profile", p);
}
function addCoins(amount, reason, source, rawOverride){
  var n = Number(amount) || 0;
  if(!n) return getCoins();
  var p = getProfile();
  var c = getCoins(p);
  var delta = n > 0 && !rawOverride ? Math.round(n * (c.multiplier || 1)) : Math.round(n);
  c.balance = Math.max(0, c.balance + delta);
  if(delta > 0) c.totalEarned = (c.totalEarned || 0) + delta;
  c.history.unshift({ amount: delta, reason: String(reason || (delta > 0 ? "Mineração" : "Gasto")), source: String(source || "verso"), date: new Date().toISOString() });
  if(c.history.length > 50) c.history = c.history.slice(0, 50);
  syncProfileState(c);
  return c;
}
function spendCoins(cost, reason, source){
  var n = Math.max(0, Math.round(Number(cost) || 0));
  var c = getCoins();
  if(n === 0) return { ok:true, balance:c.balance, missing:0 };
  if(c.balance < n) return { ok:false, balance:c.balance, missing: n - c.balance };
  c = addCoins(-n, reason, source, true);
  return { ok:true, balance:c.balance, missing:0 };
}
function getUpgrades(){
  var u = getJSON("rocketverso_upgrades", null);
  if(!u || typeof u !== "object") u = { weapon:1, shield:1, badges:[], visited:[] };
  u.weapon = Math.max(1, Math.min(4, Number(u.weapon) || 1));
  u.shield = Math.max(1, Math.min(4, Number(u.shield) || 1));
  if(!Array.isArray(u.badges)) u.badges = [];
  if(!Array.isArray(u.visited)) u.visited = [];
  return u;
}
function saveUpgrades(u){ setJSON("rocketverso_upgrades", u); return u; }
function getInventory(){
  var def = { resources:{ cristal:0, madeira:0, erva:0, engrenagem:0, essencia:0 }, items:{ pocao:0, amuleto:0 }, cosmetics:[], activeAura:"none", stats:{ workDone:0, sold:0, cardsWon:0, checkersWon:0, arenaKills:0 } };
  var inv = getJSON("rocketverso_inventory", null);
  if(!inv || typeof inv !== "object") return def;
  inv.resources = Object.assign({}, def.resources, inv.resources || {});
  inv.items = Object.assign({}, def.items, inv.items || {});
  inv.cosmetics = Array.isArray(inv.cosmetics) ? inv.cosmetics : [];
  inv.activeAura = inv.activeAura || "none";
  inv.stats = Object.assign({}, def.stats, inv.stats || {});
  return inv;
}
function saveInventory(inv){ setJSON("rocketverso_inventory", inv); return inv; }
function buyUpgrade(kind){
  if(kind !== "weapon" && kind !== "shield") return { ok:false, reason:"invalid" };
  var u = getUpgrades();
  var cur = u[kind];
  if(cur >= 4) return { ok:false, reason:"max" };
  var cost = UPGRADE_COSTS[cur];
  var sp = spendCoins(cost, (kind==="weapon"?"Equipamento Armas ":"Equipamento Escudos ") + ROMAN[cur] + "→" + ROMAN[cur+1], "equip");
  if(!sp.ok) return { ok:false, reason:"coins", missing:sp.missing };
  u[kind] = cur + 1;
  if(u.badges.indexOf("hangar-1") < 0) u.badges.push("hangar-1");
  if(u.weapon >= 4 && u.shield >= 4 && u.badges.indexOf("hangar-max") < 0) u.badges.push("hangar-max");
  saveUpgrades(u);
  return { ok:true, level:u[kind], balance:sp.balance };
}
function markPlanetVisited(planetId){
  var u = getUpgrades();
  if(u.visited.indexOf(planetId) < 0){ u.visited.push(planetId); saveUpgrades(u); }
}
function getScores(){
  var s = getJSON("rocketverso_scores", {});
  return { orbita: Array.isArray(s.orbita) ? s.orbita : [], constelacao: Array.isArray(s.constelacao) ? s.constelacao : [] };
}
function getRoadmapVotes(){ var v = getJSON("rocketverso_roadmap_votes", []); return Array.isArray(v) ? v : []; }
function toggleRoadmapVote(id){
  var v = getRoadmapVotes();
  var i = v.indexOf(id);
  if(i >= 0) v.splice(i,1); else v.push(id);
  setJSON("rocketverso_roadmap_votes", v);
  return v;
}

/* ---------- key parsing ---------- */
function parseRelicKey(raw){
  var k = String(raw || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
  if(k === "RK-DEMO-0001") return { valid:true, key:k, tier:"preview", serial:"DEMO-0001" };
  var m = k.match(/^RK-([A-Z0-9]{4})-([A-Z0-9]{4})$/);
  if(!m) return { valid:false };
  var p1 = m[1], p2 = m[2], tier = "apoiador", serial = "#" + p2;
  if(/^F0dd$/.test(p1) || p1 === "FND1" || p1.slice(0,3) === "FND"){
    tier = "fundador";
    var num = parseInt(p1.replace(/D/g,"") || p2.replace(/D/g,""), 10);
    serial = (num >= 1 && num <= 100) ? "#" + String(num).padStart(4,"0") : "#F-" + p2;
  } else if(p1.slice(0,3) === "MEM"){ tier = "membro"; serial = "M-" + p2; }
  else if(p1.slice(0,3) === "APO"){ tier = "apoiador"; serial = "A-" + p2; }
  else { tier = "membro"; serial = "V-" + p2; }
  return { valid:true, key:k, tier:tier, serial:serial };
}

/* ---------- deterministic SVGs: Fingerprint, Glyph, Curupira Avatar ---------- */
function cosmicFingerprintSVG(seed, elementKey, size){
  var el = ELEMENTS[elementKey] || ELEMENTS.eter;
  var sz = size || 160;
  var rnd = mulberry32(hashFNV1a("FP:" + String(seed) + ":" + el.key));
  var cx = 100, cy = 100, rings = 7 + Math.floor(rnd()*3), out = [];
  out.push('<svg viewBox="0 0 200 200" width="'+sz+'" height="'+sz+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Impressão Digital Cósmica">');
  out.push('<defs><radialGradient id="fp_'+hashFNV1a(seed+el.key)+'" cx="50%" cy="50%" r="55%"><stop offset="0%" stop-color="'+el.color+'" stop-opacity="0.28"/><stop offset="100%" stop-color="#0B0E17" stop-opacity="0"/></radialGradient></defs>');
  out.push('<circle cx="100" cy="100" r="96" fill="url(#fp_'+hashFNV1a(seed+el.key)+')"/>');
  for(var i = 0; i < rings; i++){
    var baseR = 16 + i * ((78 / rings));
    var segs = 2 + Math.floor(rnd()*3);
    var offset = rnd() * Math.PI * 2;
    var wobA = 1.6 + rnd()*3.2, wobF = 2 + Math.floor(rnd()*4);
    for(var s = 0; s < segs; s++){
      var a0 = offset + (s / segs) * Math.PI * 2 + 0.14;
      var a1 = offset + ((s + 1) / segs) * Math.PI * 2 - (0.22 + rnd()*0.28);
      if(a1 <= a0) continue;
      var pts = [], steps = 18;
      for(var k = 0; k <= steps; k++){
        var a = a0 + (a1 - a0) * (k / steps);
        var r = baseR + Math.sin(a * wobF + i) * wobA;
        pts.push((cx + Math.cos(a)*r).toFixed(1) + "," + (cy + Math.sin(a)*r).toFixed(1));
      }
      var col = (i + s) % 3 === 0 ? el.color2 : el.color;
      out.push('<polyline fill="none" stroke="'+col+'" stroke-width="'+(1.3 + (i%2)*0.5).toFixed(1)+'" stroke-linecap="round" opacity="'+(0.55 + rnd()*0.4).toFixed(2)+'" points="'+pts.join(" ")+'"/>');
      if(rnd() > 0.45){
        var end = pts[pts.length - 1].split(",");
        out.push('<circle cx="'+end[0]+'" cy="'+end[1]+'" r="'+(1.8 + rnd()*1.4).toFixed(1)+'" fill="'+el.color2+'"/>');
      }
    }
  }
  out.push('<circle cx="100" cy="100" r="4.5" fill="'+el.color2+'"/><circle cx="100" cy="100" r="8.5" fill="none" stroke="'+el.color+'" stroke-width="1.2" opacity="0.7"/>');
  out.push('</svg>');
  return out.join("");
}

function cosmicGlyphSVG(seed, elementKey, size){
  var el = ELEMENTS[elementKey] || ELEMENTS.eter;
  var sz = size || 120;
  var rnd = mulberry32(hashFNV1a("GL:" + String(seed) + ":" + el.key));
  var sides = [4,5,6,8][Math.floor(rnd()*4)];
  var rot = rnd() * Math.PI;
  var out = [];
  out.push('<svg viewBox="0 0 160 160" width="'+sz+'" height="'+sz+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Glifo Único">');
  out.push('<circle cx="80" cy="80" r="70" fill="none" stroke="'+el.color+'" stroke-width="1.2" opacity="0.35" stroke-dasharray="4 4"/>');
  out.push('<circle cx="80" cy="80" r="54" fill="none" stroke="'+el.color2+'" stroke-width="1" opacity="0.35"/>');
  var poly1 = [], poly2 = [];
  for(var i = 0; i < sides; i++){
    var a = rot + (i / sides) * Math.PI * 2;
    var r1 = 56 + (i%2 ? 4 : -4), r2 = 30 + rnd()*10;
    poly1.push((80 + Math.cos(a)*r1).toFixed(1)+","+(80 + Math.sin(a)*r1).toFixed(1));
    poly2.push((80 + Math.cos(a + Math.PI/sides)*r2).toFixed(1)+","+(80 + Math.sin(a + Math.PI/sides)*r2).toFixed(1));
    out.push('<line x1="80" y1="80" x2="'+(80+Math.cos(a)*62).toFixed(1)+'" y2="'+(80+Math.sin(a)*62).toFixed(1)+'" stroke="'+el.color+'" stroke-width="1" opacity="0.35"/>');
    out.push('<circle cx="'+(80+Math.cos(a)*62).toFixed(1)+'" cy="'+(80+Math.sin(a)*62).toFixed(1)+'" r="3" fill="'+el.color2+'"/>');
  }
  out.push('<polygon points="'+poly1.join(" ")+'" fill="'+el.color+'" fill-opacity="0.14" stroke="'+el.color+'" stroke-width="2"/>');
  out.push('<polygon points="'+poly2.join(" ")+'" fill="'+el.color2+'" fill-opacity="0.22" stroke="'+el.color2+'" stroke-width="1.6"/>');
  out.push('<circle cx="80" cy="80" r="7" fill="'+el.color2+'" stroke="#0B0E17" stroke-width="2"/>');
  out.push('</svg>');
  return out.join("");
}

function renderAvatarSVG(seed, elementKey, rankKey, size){
  var el = ELEMENTS[elementKey] || ELEMENTS.eter;
  var sz = size || 120;
  var rk = RANKS.filter(function(r){ return r.key === rankKey; })[0] || RANKS[0];
  var h = hashFNV1a("AV:" + String(seed || "viajante") + ":" + el.key);
  var rnd = mulberry32(h);
  var skinTones = ["#F2C6A0","#E5B083","#D4956A","#C07D54","#F7D6B8"];
  var skin = skinTones[Math.floor(rnd()*skinTones.length)];
  var acc = Math.floor(rnd()*3); // 0 visor, 1 scarf, 2 floating orb
  var crestShift = (rnd() - 0.5) * 8;
  var stars = rk.order;
  var gid = "av_" + h;
  var out = [];
  out.push('<svg viewBox="0 0 160 160" width="'+sz+'" height="'+sz+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Avatar Cósmico">');
  out.push('<defs><radialGradient id="'+gid+'" cx="50%" cy="48%" r="52%"><stop offset="0%" stop-color="'+el.color+'" stop-opacity="0.42"/><stop offset="100%" stop-color="#0B0E17" stop-opacity="0"/></radialGradient></defs>');
  // Aura
  out.push('<circle cx="80" cy="80" r="74" fill="url(#'+gid+')"/>');
  out.push('<circle cx="80" cy="80" r="68" fill="none" stroke="'+rk.color+'" stroke-width="'+(rk.order>=4?2.5:1.5)+'" stroke-dasharray="'+(rk.order>=5?'none':'6 4')+'" opacity="0.7"/>');
  // Cloak / Tunic (chibi body)
  out.push('<path d="M44 136 Q80 152 116 136 L108 98 Q80 90 52 98 Z" fill="#182238" stroke="'+el.color+'" stroke-width="2.2"/>');
  out.push('<path d="M56 102 Q80 116 104 102 L98 134 Q80 142 62 134 Z" fill="'+el.color+'" opacity="0.28"/>');
  // Element emblem on chest
  out.push('<polygon points="80,108 88,118 80,128 72,118" fill="'+el.color2+'" stroke="#0B0E17" stroke-width="1.5"/>');
  // Curupira-style flame/crest hair (back)
  out.push('<path d="M40 72 C32 40, 56 18, '+(74+crestShift).toFixed(0)+' 14 C84 26, 92 12, 104 22 C122 30, 128 52, 120 74 C112 58, 98 46, 80 46 C62 46, 48 58, 40 72 Z" fill="'+el.color+'" stroke="'+el.color2+'" stroke-width="2"/>');
  // Head
  out.push('<circle cx="80" cy="72" r="28" fill="'+skin+'" stroke="#0B0E17" stroke-width="2"/>');
  // Front flame bangs
  out.push('<path d="M50 62 C58 40, 74 36, 80 48 C88 34, 104 42, 110 62 C100 52, 90 50, 80 56 C70 50, 60 52, 50 62 Z" fill="'+el.color2+'"/>');
  // Expressive eyes
  out.push('<ellipse cx="69" cy="74" rx="4.2" ry="5.2" fill="#0B0E17"/><circle cx="70.5" cy="72.2" r="1.5" fill="#FFFFFF"/>');
  out.push('<ellipse cx="91" cy="74" rx="4.2" ry="5.2" fill="#0B0E17"/><circle cx="92.5" cy="72.2" r="1.5" fill="#FFFFFF"/>');
  // Smile
  out.push('<path d="M73 85 Q80 91 87 85" fill="none" stroke="#0B0E17" stroke-width="2.2" stroke-linecap="round"/>');
  // Thematic accessory
  if(acc === 0){
    out.push('<rect x="57" y="67" width="46" height="12" rx="6" fill="'+el.color2+'" opacity="0.28" stroke="'+el.color2+'" stroke-width="1.5"/>');
  } else if(acc === 1){
    out.push('<path d="M54 96 Q80 107 106 96 L102 106 Q80 115 58 106 Z" fill="'+el.color2+'"/>');
  } else {
    out.push('<circle cx="126" cy="54" r="7" fill="'+el.color2+'" stroke="#EEF2F8" stroke-width="1.5"/><circle cx="126" cy="54" r="12" fill="none" stroke="'+el.color+'" stroke-width="1" opacity="0.6"/>');
  }
  // Rank star pips at bottom
  for(var s = 0; s < stars; s++){
    var sx = 80 + (s - (stars - 1)/2) * 14;
    out.push('<circle cx="'+sx.toFixed(1)+'" cy="148" r="3.4" fill="'+rk.color+'" stroke="#0B0E17" stroke-width="1"/>');
  }
  out.push('</svg>');
  return out.join("");
}

function buildTravelerPackHTML(prof, coins, upgrades, votes, lang){
  var pt = lang === "pt";
  var el = ELEMENTS[prof.element] || ELEMENTS.eter;
  var rk = computeRank(prof, coins);
  var t = TIERS[prof.tier] || TIERS.viajante;
  var seed = prof.avatarSeed || prof.key || prof.serial;
  var backupObj = {
    version: 3,
    exportedAt: new Date().toISOString(),
    profile: prof,
    photoDataUrl: prof.photoDataUrl || null,
    avatarMode: prof.avatarMode || "svg",
    coins: coins,
    upgrades: upgrades,
    inventory: getInventory(),
    roadmapVotes: votes
  };
  var safeJson = JSON.stringify(backupObj).replace(/<\//g, "<\\/");
  return '<!doctype html><html lang="'+(pt?'pt-BR':'en')+'"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'
    +'<title>ROCKET.VERSO — '+(pt?'Pacote do Viajante':'Traveler Pack')+' '+esc(prof.serial)+'</title>'
    +'<style>body{margin:0;background:#0B0E17;color:#EEF2F8;font-family:system-ui,-apple-system,sans-serif;padding:24px}main{max-width:860px;margin:0 auto;background:#111728;border:1px solid #24304A;border-radius:20px;padding:28px}'
    +'.top{display:flex;gap:20px;flex-wrap:wrap;align-items:center;border-bottom:1px solid #24304A;padding-bottom:20px;margin-bottom:20px}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:16px}'
    +'.card{background:#0C111E;border:1px solid #24304A;border-radius:14px;padding:16px;text-align:center}.tag{display:inline-block;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;background:#1B2742;color:#FBBF24;margin-right:6px}'
    +'.cert{margin-top:20px;padding:22px;border:2px solid #FBBF24;border-radius:16px;background:linear-gradient(135deg,#131B2E,#0B0E17);text-align:center}.muted{color:#94A3B8;font-size:13px}@media print{body{background:#fff;color:#111}main{border:1px solid #ccc;background:#fff}}</style></head><body><main>'
    +'<div class="top"><div>'+renderAvatarSVG(seed, prof.element, rk.key, 128)+'</div><div>'
    +'<p class="muted" style="margin:0 0 6px">ROCKET.VERSO · '+(pt?'PACOTE DO VIAJANTE':'TRAVELER PACK')+'</p>'
    +'<h1 style="margin:0 0 8px">'+esc(prof.name)+' <span style="color:#FBBF24">'+esc(prof.serial)+'</span></h1>'
    +'<div><span class="tag">'+esc(pt?rk.pt:rk.en)+'</span><span class="tag" style="color:'+el.color+'">'+esc(pt?el.pt:el.en)+'</span><span class="tag">'+esc(pt?t.pt:t.en)+'</span></div>'
    +'<p class="muted" style="margin:10px 0 0">Rocket Coins: <b>'+coins.balance+' RC</b> ('+(coins.totalEarned||coins.balance)+' RC '+(pt?'acumulados':'earned')+') · '+(pt?'Equipamentos':'Equipment')+': '+(pt?'Armas':'Weapons')+' '+ROMAN[upgrades.weapon]+' / '+(pt?'Escudos':'Shields')+' '+ROMAN[upgrades.shield]+'</p>'
    +'</div></div>'
    +'<div class="grid">'
      +'<div class="card"><h3>'+(pt?'Impressão Digital Cósmica':'Cosmic Fingerprint')+'</h3>'+cosmicFingerprintSVG(seed, prof.element, 160)+'</div>'
      +'<div class="card"><h3>'+(pt?'Glifo Único':'Unique Glyph')+'</h3>'+cosmicGlyphSVG(seed, prof.element, 140)+'</div>'
      +'<div class="card"><h3>'+(pt?'Avatar Cósmico':'Cosmic Avatar')+'</h3>'+renderAvatarSVG(seed, prof.element, rk.key, 140)+'</div>'
    +'</div>'
    +'<div class="cert"><p class="muted" style="letter-spacing:2px;margin:0 0 6px">ROCKET.DEV · ROCKET.VERSO</p>'
      +'<h2 style="margin:0 0 8px">'+(pt?'Certificado Oficial de ':'Official Certificate of ')+esc(pt?t.pt:t.en)+'</h2>'
      +'<p>'+(pt?'Certificamos que':'This certifies that')+' <b>'+esc(prof.name)+'</b> ('+esc(prof.serial)+') '+(pt?'integra o ROCKET.VERSO na patente':'is part of ROCKET.VERSO at rank')+' <b>'+esc(pt?rk.pt:rk.en)+'</b>, '+(pt?'sob o elemento':'under the element')+' <b>'+esc(pt?el.pt:el.en)+'</b>.</p>'
      +'<p class="muted">'+(pt?'Emitido em ':'Issued on ')+esc(prof.createdAt||todayISO())+' — Abir, '+(pt?'Guardião da ROCKET.DEV':'Guardian of ROCKET.DEV')+'</p>'
    +'</div>'
    +'<p class="muted" style="margin-top:16px;text-align:center">'+(pt?'Este arquivo contém seu backup portátil completo. Importe-o no Cofre (#/cofre) para restaurar seu perfil em outro dispositivo.':'This file contains your complete portable backup. Import it in the Vault (#/cofre) to restore your profile on another device.')+'</p>'
    +'<script type="application/json" id="rocketverso-backup">'+safeJson+'</script>'
    +'</main></body></html>';
}

/* ---------- Star map geometry ---------- */
function buildStarMapData(profile){
  var stars = [];
  stars.push({ id:"f-0001", occupied:true, isFounderOne:true, name:FOUNDER_ONE.name, rolePt:FOUNDER_ONE.rolePt, roleEn:FOUNDER_ONE.roleEn, serial:FOUNDER_ONE.serial, tier:"fundador", element:"eter", key:FOUNDER_ONE.key, x:500, y:275 });
  var localSerial = profile ? profile.serial : null, localPlaced = false;
  for(var n = 2; n <= 100; n++){
    var ser = "#" + String(n).padStart(4,"0");
    var elKey = ELEMENT_KEYS[(n - 2) % 5];
    var el = ELEMENTS[elKey];
    var rnd = mulberry32(hashFNV1a("SLOT:" + ser));
    var angle = ((n - 2) / 5) * 2.39996 + rnd()*0.35;
    var dist = 34 + Math.sqrt(((n - 2) % 20 + 1) / 20) * (elKey === "eter" ? 92 : 112);
    var x = Math.max(42, Math.min(958, el.cx + Math.cos(angle) * dist * 1.15));
    var y = Math.max(46, Math.min(514, el.cy + Math.sin(angle) * dist * 0.85));
    if(profile && profile.tier === "fundador" && localSerial === ser){
      localPlaced = true;
      stars.push({ id:"local", occupied:true, isLocal:true, name:profile.name, serial:profile.serial, tier:profile.tier, element:profile.element, key:profile.key, x:x, y:y });
    } else {
      stars.push({ id:"slot-"+n, occupied:false, serial:ser, tier:"fundador", element:elKey, x:x, y:y });
    }
  }
  if(profile && !localPlaced){
    var pel = ELEMENTS[profile.element] || ELEMENTS.eter;
    var prnd = mulberry32(hashFNV1a("LOCAL:" + (profile.key || profile.serial)));
    var pa = prnd() * Math.PI * 2, pd = 44 + prnd()*42;
    stars.push({ id:"local", occupied:true, isLocal:true, name:profile.name, serial:profile.serial, tier:profile.tier, element:profile.element, key:profile.key, x:Math.max(48,Math.min(952,pel.cx+Math.cos(pa)*pd)), y:Math.max(52,Math.min(508,pel.cy+Math.sin(pa)*pd)) });
  }
  return stars;
}

/* ---------- Reusable blocks ---------- */
function renderBehind(ctx){
  var pt = ctx.lang === "pt";
  return '<section class="sec"><div class="wrap"><div class="panel rv-behind">'
    +'<div class="rv-behind-av">'+cosmicGlyphSVG(FOUNDER_ONE.key, "eter", 96)+'<span class="tag gold">FUNDADOR #0001</span></div>'
    +'<div class="rv-behind-body"><p class="eyebrow">'+(pt?"Quem está por trás":"Who is behind it")+'</p>'
    +'<h2>Abir — '+(pt?"Criador e Guardião da ROCKET.DEV":"Creator & Guardian of ROCKET.DEV")+'</h2>'
    +'<p>'+(pt?"Desenvolvedor independente brasileiro focado em software prático de gestão, utilitários de TI e produtos digitais acessíveis — sem burocracia, sem mensalidades abusivas e com evolução contínua financiada pela própria comunidade.":"Independent Brazilian developer focused on practical management software, IT utilities and accessible digital products — no bureaucracy, no inflated subscriptions, continuously improved with community support.")+'</p>'
    +'<div class="cta-row"><a class="btn sm" href="#/apoiar">'+(pt?"Conhecer os planos":"Explore plans")+'</a><a class="btn ghost sm" href="#/portal">'+(pt?"Entrar grátis no ROCKET.VERSO":"Join ROCKET.VERSO free")+'</a></div>'
    +'</div></div></div></section>';
}

function renderNewsletter(ctx, idSuffix){
  var pt = ctx.lang === "pt", sid = "nl-" + (idSuffix || "main");
  return '<section class="sec"><div class="wrap"><div class="panel rv-nl">'
    +'<div><p class="eyebrow">'+(pt?"Lista de avisos":"Updates list")+'</p>'
    +'<h2>'+(pt?"Receba avisos de novos softwares e jogos":"Get notified of new software and world zones")+'</h2>'
    +'<p class="rv-muted">'+(pt?"Sem spam. Apenas lançamentos de ferramentas Windows/Android/Web e novidades do ROCKET.VERSO.":"No spam. Only new Windows/Android/Web releases and ROCKET.VERSO updates.")+'</p></div>'
    +'<form class="rv-nl-form" data-nl-form="'+sid+'">'
    +'<input type="email" required placeholder="'+(pt?"Seu melhor e-mail":"Your best email")+'" aria-label="Email">'
    +'<button type="submit" class="btn">'+(pt?"Quero receber":"Subscribe")+'</button>'
    +'</form><div class="rv-nl-msg" data-nl-msg="'+sid+'"></div>'
    +'</div></div></section>';
}

function renderVersoTeaser(ctx){
  var pt = ctx.lang === "pt";
  return '<section class="sec"><div class="wrap"><div class="panel rv-teaser">'
    +'<div><p class="eyebrow">ROCKET.VERSO · '+(pt?"Comunidade Freemium":"Freemium Community")+'</p>'
    +'<h2>'+(pt?"Entre grátis como Viajante, ganhe Rocket Coins jogando":"Join free as a Traveler, earn Rocket Coins by playing")+'</h2>'
    +'<p>'+(pt?"Qualquer pessoa pode entrar gratuitamente no Portal, fazer o Quiz Cósmico, receber 50 Rocket Coins, Avatar próprio, Salão de Jogos e Chat Universal. Quem apoia desbloqueia patentes mais altas, multiplicadores de mineração e licenças completas das ferramentas.":"Anyone can join the Portal for free, take the Cosmic Quiz, receive 50 Rocket Coins, a custom Avatar, Star Map, Game Hall and Universal Chat. Supporters unlock higher ranks, mining multipliers and full tool licenses.")+'</p>'
    +'<div class="cta-row"><a class="btn" href="#/portal">'+(pt?"Entrar grátis como Viajante":"Join free as Traveler")+' →</a><a class="btn ghost" href="#/mural">'+(pt?"Salão de Jogos":"Game Hall")+'</a><a class="btn ghost" href="#/apoiar">'+(pt?"Planos & Relíquias":"Plans & Relics")+'</a></div></div>'
    +'<div class="rv-teaser-art">'+renderAvatarSVG(FOUNDER_ONE.key, "eter", "comandante", 124)+'</div>'
    +'</div></div></section>';
}

/* ---------- Views ---------- */

/* ---------- promessa de membros (PVP online) ---------- */
function memberPromiseBanner(pt, short){
  var txt = short
    ? (pt ? "Modo solo/amostra livre para conhecer; PVP Online com amigos + jogos completos exclusivos para membros — Torne-se membro e divirta-se com seus amigos no ROCKET.VERSO"
          : "Solo/sample mode free to explore; Online PVP with friends + full games exclusive to members — Become a member and have fun with your friends in ROCKET.VERSO")
    : (pt ? "Torne-se um membro e divirta-se com seus amigos no ROCKET.VERSO — Modo PVP online e jogos completos exclusivos para membros."
          : "Become a member and have fun with your friends in ROCKET.VERSO — Online PVP mode and full games exclusive to members.");
  return '<div class="panel rv-member-promise" style="margin:0 0 18px;border-color:#FBBF24;background:linear-gradient(135deg,rgba(251,191,36,.12),rgba(249,115,22,.08));display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap">'
    +'<p style="margin:0;font-weight:700;flex:1;min-width:220px">⭐ '+txt+'</p>'
    +(short ? '<a class="btn sm" href="#/apoiar">'+(pt?"Torne-se membro":"Become a member")+'</a>' : '')
    +'</div>';
}

/* ---------- foto de perfil opcional + alternância Avatar SVG / Foto ---------- */
function safePhotoUrl(u){
  u = String(u || "");
  return /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+\/=]+$/.test(u) && u.length < 60000 ? u : "";
}
function renderAvatar(profile, size){
  var p = profile || getProfile() || {};
  var sz = size || 40;
  var photo = safePhotoUrl(p.photoDataUrl);
  if(p.avatarMode === "photo" && photo){
    var rk = RANKS.filter(function(r){ return r.key === p.rank; })[0] || RANKS[0];
    return '<img class="rv-photo-av" src="'+photo+'" width="'+sz+'" height="'+sz+'" alt="'+esc(p.name || "Avatar")+'" style="width:'+sz+'px;height:'+sz+'px;border-radius:50%;object-fit:cover;display:block;border:2px solid '+rk.color+';background:#0B0E17">';
  }
  var seed = p.avatarSeed || p.seed || p.key || ((p.name || "viajante") + ":" + (p.serial || ""));
  return renderAvatarSVG(seed, p.element || "eter", p.rankKey || p.rank || "viajante", sz);
}
function resizePhotoFile(file, cb){
  var rd = new FileReader();
  rd.onload = function(){
    var img = new Image();
    img.onload = function(){
      try{
        var c = document.createElement("canvas"); c.width = 96; c.height = 96;
        var ctx = c.getContext("2d");
        var side = Math.min(img.width, img.height);
        var sx = (img.width - side) / 2, sy = (img.height - side) / 2;
        ctx.fillStyle = "#0B0E17"; ctx.fillRect(0, 0, 96, 96);
        ctx.drawImage(img, sx, sy, side, side, 0, 0, 96, 96);
        var url = "";
        try { url = c.toDataURL("image/webp", 0.82); } catch(e){}
        if(!url || url.indexOf("data:image/webp") !== 0) url = c.toDataURL("image/jpeg", 0.82);
        cb(null, url);
      }catch(e){ cb(e); }
    };
    img.onerror = function(){ cb(new Error("image")); };
    img.src = String(rd.result || "");
  };
  rd.onerror = function(){ cb(new Error("read")); };
  rd.readAsDataURL(file);
}
function saveProfilePhoto(patch){
  var p = getJSON("rocketverso_profile", null);
  if(!p) return null;
  for(var k in patch) { if(patch[k] === null) delete p[k]; else p[k] = patch[k]; }
  setJSON("rocketverso_profile", p);
  try { window.dispatchEvent(new CustomEvent("rocketverso:avatar", { detail: { avatarMode: p.avatarMode || "svg" } })); } catch(e){}
  return p;
}
function photoControlsHTML(prof, pt){
  var hasPhoto = !!safePhotoUrl(prof.photoDataUrl);
  var mode = (prof.avatarMode === "photo" && hasPhoto) ? "photo" : "svg";
  return '<div class="rv-photo-ctl" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;align-items:center">'
    +'<label class="btn ghost sm" style="cursor:pointer">📷 '+(hasPhoto ? (pt?"Trocar foto":"Change photo") : (pt?"Enviar foto (opcional)":"Upload photo (optional)"))
    +'<input type="file" id="rvPhotoInput" accept="image/*" hidden></label>'
    +(hasPhoto ? '<button type="button" class="btn ghost sm" id="rvAvatarToggle">'+(mode === "photo" ? (pt?"Usar Avatar SVG":"Use SVG Avatar") : (pt?"Usar Foto de Perfil":"Use Profile Photo"))+'</button>'
      +'<button type="button" class="btn ghost sm" id="rvPhotoRemove" title="'+(pt?"Remover foto":"Remove photo")+'">🗑</button>' : '')
    +'<span class="rv-muted" id="rvPhotoMsg" style="font-size:12px">'+(pt?"Exibindo: ":"Showing: ")+(mode === "photo" ? (pt?"Foto de Perfil":"Profile Photo") : "Avatar SVG")+'</span>'
    +'</div>';
}
function bindPhotoControls(pt, ctx){
  var inp = document.getElementById("rvPhotoInput");
  function refresh(){ if(ctx && ctx.rerender) ctx.rerender(); else location.reload(); }
  if(inp) inp.onchange = function(){
    var f = inp.files && inp.files[0];
    if(!f) return;
    var msg = document.getElementById("rvPhotoMsg");
    if(!/^image\//.test(f.type || "")){ if(msg) msg.textContent = pt ? "Escolha um arquivo de imagem." : "Choose an image file."; return; }
    resizePhotoFile(f, function(err, url){
      if(err || !safePhotoUrl(url)){ if(msg) msg.textContent = pt ? "Não foi possível ler essa imagem." : "Could not read this image."; return; }
      saveProfilePhoto({ photoDataUrl: url, avatarMode: "photo" });
      refresh();
    });
  };
  var tg = document.getElementById("rvAvatarToggle");
  if(tg) tg.onclick = function(){
    var p = getProfile() || {};
    saveProfilePhoto({ avatarMode: p.avatarMode === "photo" ? "svg" : "photo" });
    refresh();
  };
  var rm = document.getElementById("rvPhotoRemove");
  if(rm) rm.onclick = function(){ saveProfilePhoto({ photoDataUrl: null, avatarMode: "svg" }); refresh(); };
}

function renderApoiar(ctx){
  var pt = ctx.lang === "pt";
  var plans = ctx.checkoutPlans || {};
  function planBtn(key, labelPt, labelEn, cls){
    var url = plans[key] || "";
    if(url) return '<a class="btn '+(cls||"")+'" href="'+esc(url)+'" target="_blank" rel="noopener">'+(pt?labelPt:labelEn)+'</a>';
    return '<button type="button" class="btn '+(cls||"")+'" data-plan-modal="'+key+'">'+(pt?labelPt:labelEn)+'</button>';
  }
  return '<div class="wrap">'
    +'<div class="page-h"><p class="eyebrow">ROCKET.VERSO · '+(pt?"Modelo Freemium & Planos":"Freemium Model & Plans")+'</p>'
    +'<h1>'+(pt?"Entre grátis ou apoie para acelerar sua jornada":"Join free or support to accelerate your journey")+'</h1>'
    +'<p>'+(pt?"O ROCKET.VERSO é aberto a todos no modo Viajante Gratuito (50 RC, Avatar, Salão de Jogos e Chat). Os planos pagos financiam o desenvolvimento independente das ferramentas ROCKET.DEV e desbloqueiam bônus iniciais de Rocket Coins, multiplicadores de mineração e versões completas dos softwares.":"ROCKET.VERSO is open to everyone in Free Traveler mode (50 RC, Avatar, Game Hall and Chat). Paid plans fund independent ROCKET.DEV software development and unlock starting Rocket Coin bonuses, mining multipliers and full software versions.")+'</p>'
    +'<div class="cta-row"><a class="btn" href="#/portal">'+(pt?"Entrar grátis agora (50 RC)":"Join free now (50 RC)")+' →</a><a class="btn ghost" href="#/mural">'+(pt?"Ver Mapa Estelar":"View Star Map")+'</a></div></div>'
    + memberPromiseBanner(pt, false)

    +'<div class="rv-tiers">'
      +'<article class="panel rv-tier"><span class="tag">'+(pt?"Entrada Livre":"Free Entry")+'</span><h3>'+(pt?"Viajante":"Traveler")+'</h3><p class="rv-price">R$ 0</p>'
      +'<ul><li>'+(pt?"50 Rocket Coins iniciais (1x mineração)":"50 starting Rocket Coins (1x mining)")+'</li><li>'+(pt?"Quiz Cósmico + Avatar Curupira SVG":"Cosmic Quiz + Curupira Avatar SVG")+'</li><li>'+(pt?"Salão de Jogos gratuito + Mapa Estelar + Chat":"Free Game Hall + Star Map + Chat")+'</li><li>'+(pt?"Sobe por todas as patentes jogando":"Climb every rank purely by playing")+'</li></ul>'
      +'<a class="btn ghost" href="#/portal">'+(pt?"Entrar gratuitamente":"Join for free")+'</a></article>'

      +'<article class="panel rv-tier"><span class="tag" style="color:#34D399">'+(pt?"Patente Explorador":"Explorer Rank")+'</span><h3>'+(pt?"Apoiador":"Supporter")+'</h3><p class="rv-price">'+(pt?"R$ 5/mês":"R$ 5/mo")+'</p>'
      +'<ul><li>'+(pt?"500 Rocket Coins iniciais · 1,25x mineração":"500 starting Rocket Coins · 1.25x mining")+'</li><li>'+(pt?"Patente inicial Explorador":"Starting rank: Explorer")+'</li><li>'+(pt?"Estrela pública no Mapa Estelar + Relíquias SVG":"Public star on Star Map + SVG Relics")+'</li><li>'+(pt?"Certificado digital + Pacote do Viajante":"Digital certificate + Traveler Pack")+'</li></ul>'
      +planBtn("apoiador","Assinar plano","Subscribe","sm")+'</article>'

      +'<article class="panel rv-tier feat"><span class="tag" style="color:#38BDF8">'+(pt?"Mais popular · Navegador":"Most popular · Navigator")+'</span><h3>'+(pt?"Membro":"Member")+'</h3><p class="rv-price">'+(pt?"R$ 15/mês":"R$ 15/mo")+'</p>'
      +'<ul><li>'+(pt?"1.500 Rocket Coins iniciais · 1,5x mineração":"1,500 starting Rocket Coins · 1.5x mining")+'</li><li>'+(pt?"Patente inicial Navegador":"Starting rank: Navigator")+'</li><li>'+(pt?"Versões completas das ferramentas ROCKET.DEV":"Full versions of ROCKET.DEV tools")+'</li><li>'+(pt?"Acesso antecipado + voto no roadmap + devlog":"Early access + roadmap vote + devlog")+'</li></ul>'
      +planBtn("membro","Tornar-se Membro","Become a Member","")+'</article>'

      +'<article class="panel rv-tier gold"><span class="tag gold">'+(pt?"Limitado: 99 vagas (#0002–#0100)":"Limited: 99 slots (#0002–#0100)")+'</span><h3>'+(pt?"Fundador":"Founder")+'</h3><p class="rv-price">'+(pt?"R$ 30/mês":"R$ 30/mo")+'</p>'
      +'<ul><li>'+(pt?"5.000 Rocket Coins iniciais · 2x mineração":"5,000 starting Rocket Coins · 2x mining")+'</li><li>'+(pt?"Patente inicial Comandante Estelar":"Starting rank: Star Commander")+'</li><li>'+(pt?"Estrela dourada numerada + créditos perpétuos":"Numbered golden star + permanent credits")+'</li><li>'+(pt?"Tudo de Membro + relíquias vitalícias da T1":"All Member perks + lifetime S1 relics")+'</li></ul>'
      +planBtn("fundador","Tornar-se Fundador","Become a Founder","")+'</article>'
    +'</div>'

    +'<div class="panel" style="margin-top:24px"><h2>'+(pt?"Progressão justa por mérito (mesmo sem pagar)":"Fair merit progression (even without paying)")+'</h2>'
    +'<p class="rv-muted">'+(pt?"Seu total acumulado de Rocket Coins minerados nunca diminui quando você gasta em equipamentos:":"Your total earned Rocket Coins never decreases when you spend on equipment:")+'</p>'
    +'<div class="rv-rank-strip">' + RANKS.map(function(r){
      return '<div class="rv-rank-chip" style="border-color:'+r.color+'"><b style="color:'+r.color+'">'+esc(pt?r.pt:r.en)+'</b><span>'+r.minEarned.toLocaleString("pt-BR")+'+ RC · '+r.mult+'x</span></div>';
    }).join("") + '</div></div>'

    + renderNewsletter(ctx, "apoiar")
    + '<div class="rv-modal" id="rvPlanModal" aria-hidden="true"><div class="rv-modal-box panel">'
      +'<h3>'+(pt?"Assinatura em preparação":"Subscription opening soon")+'</h3>'
      +'<p id="rvPlanModalMsg"></p>'
      +'<div class="cta-row"><a class="btn sm" href="#/portal">'+(pt?"Entrar grátis como Viajante agora":"Join free as Traveler now")+'</a>'
      +'<a class="btn ghost sm" href="mailto:abirsotnas2014@gmail.com?subject=ROCKET.VERSO%20-%20Reserva%20de%20Plano">'+(pt?"Reservar por e-mail":"Reserve by email")+'</a>'
      +'<button type="button" class="btn ghost sm" data-close-modal>'+(pt?"Fechar":"Close")+'</button></div>'
    +'</div></div>'
  +'</div>';
}

/* ---------- Arena PVP Online (exclusivo para membros) ---------- */
function isPaidMemberProfile(prof){
  var p = prof || getProfile();
  if(!p) return false;
  var t = String(p.tier || "").toLowerCase();
  if(t === "apoiador" || t === "membro" || t === "fundador") return true;
  if(p.member === true || p.isMember === true) return true;
  try{ if(window.RoketP2P && typeof RoketP2P.isMember === "function") return !!RoketP2P.isMember(); }catch(e){}
  return false;
}
function pvpArenaHTML(pt, base, supportHref, prof){
  base = base || "";
  supportHref = supportHref || "#/apoiar";
  var member = isPaidMemberProfile(prof);
  var promise = pt
    ? "Modo solo/amostra livre para conhecer; PVP Online com amigos + jogos completos exclusivos para membros."
    : "Solo/sample mode free to explore; Online PVP with friends + full games exclusive to members.";
  var lock = '<span class="tag" style="background:rgba(251,191,36,.16);color:#FBBF24;border:1px solid #FBBF24">🔒 '+(pt?"Membros":"Members")+'</span>';
  function small(icon, href, name, desc){
    return '<article class="panel" style="display:flex;flex-direction:column;gap:8px;border-color:#3B4A6B">'
      +'<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap"><h3 style="margin:0;font-size:16px">'+icon+' '+name+'</h3>'+lock+'</div>'
      +'<p class="rv-muted" style="margin:0;font-size:13.5px">'+desc+'</p>'
      +'<div class="cta-row" style="margin-top:auto"><a class="btn ghost sm" href="'+base+href+'">⚔️ '+(pt?"Jogar PVP":"Play PVP")+'</a></div>'
    +'</article>';
  }
  return '<section class="panel rv-pvp-arena" id="rvPvpArena" style="margin:22px 0;border:1px solid #FBBF24;background:linear-gradient(135deg,rgba(251,191,36,.10),rgba(56,189,248,.06))">'
    +'<p class="eyebrow" style="color:#FBBF24">⚔️ '+(pt?"Arena PVP Online · Exclusivo para Membros":"Online PVP Arena · Members Only")+'</p>'
    +'<h2 style="margin:4px 0 8px">'+(pt?"Torne-se membro e divirta-se com seus amigos no ROCKET.VERSO":"Become a member and have fun with your friends in ROCKET.VERSO")+'</h2>'
    +'<div style="display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin:0 0 14px"><p style="margin:0;flex:1;min-width:220px">'+promise+'</p>'
    +(member ? '<span class="tag green">✓ '+(pt?"Você é membro: PVP Online liberado":"You are a member: Online PVP unlocked")+'</span>'
             : '<a class="btn sm" href="'+supportHref+'">⭐ '+(pt?"Torne-se membro":"Become a member")+'</a>')
    +'</div>'
    +'<div class="rv-planets-grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">'
      +'<article class="panel" style="grid-column:1/-1;display:flex;gap:16px;align-items:center;flex-wrap:wrap;border:2px solid #FBBF24;background:linear-gradient(135deg,rgba(249,115,22,.18),rgba(251,191,36,.08));box-shadow:0 0 24px rgba(251,191,36,.18)">'
        +'<img src="'+base+'assets/img/covers/malandragem.png" alt="Malandragem Online" loading="lazy" style="width:200px;max-width:100%;aspect-ratio:630/500;object-fit:cover;border-radius:12px">'
        +'<div style="flex:1;min-width:220px">'
          +'<span class="tag" style="background:#FBBF24;color:#0B0E17;font-weight:900">⭐ FLAGSHIP PVP</span> '+lock
          +'<h3 style="margin:8px 0 4px;font-size:22px">🃏 Malandragem Online</h3>'
          +'<p class="rv-muted" style="margin:0 0 10px">'+(pt?"O carro-chefe do PVP: pôquer de boteco 1v1 em tempo real contra seus amigos, com salas privadas por código e partida rápida.":"The PVP flagship: real-time 1v1 street-smart poker against your friends, with private rooms by code and quick match.")+'</p>'
          +'<div class="cta-row"><a class="btn" href="'+base+'games/malandragem/index.html">⚔️ '+(pt?"Jogar Malandragem Online":"Play Malandragem Online")+'</a></div>'
        +'</div>'
      +'</article>'
      + small("🚀", "games/naves-pvp/index.html", pt?"Naves PVP Online":"Ships Online PVP", pt?"Batalha de naves 1v1 em tempo real contra um amigo ou adversário aleatório.":"Real-time 1v1 ship battle against a friend or a random opponent.")
      + small("♟️", "games/damas-pvp/index.html", pt?"Damas Online PVP":"Checkers Online PVP", pt?"Partidas de damas online com amigos por código de sala ou partida rápida.":"Online checkers matches with friends by room code or quick match.")
    +'</div>'
  +'</section>';
}

function renderMural(ctx){
  var pt = ctx.lang === "pt";
  var prof = getProfile();
  var coins = getCoins(prof);
  var stars = buildStarMapData(prof);
  var scores = getScores();
  var up0 = getUpgrades();

  var lines = [];
  ELEMENT_KEYS.forEach(function(ek){
    var el = ELEMENTS[ek];
    var group = stars.filter(function(s){ return s.element === ek; }).slice(0, 7);
    for(var i = 0; i < group.length - 1; i++){
      lines.push('<line class="rv-cline" data-el="'+ek+'" x1="'+group[i].x.toFixed(1)+'" y1="'+group[i].y.toFixed(1)+'" x2="'+group[i+1].x.toFixed(1)+'" y2="'+group[i+1].y.toFixed(1)+'" stroke="'+el.color+'" stroke-width="0.9" opacity="0.18"/>');
    }
  });
  var labels = ELEMENT_KEYS.map(function(ek){
    var el = ELEMENTS[ek];
    return '<text class="rv-clabel" data-el="'+ek+'" x="'+el.cx+'" y="'+(el.cy - (ek==="eter"?108:118))+'" text-anchor="middle" fill="'+el.color+'" font-size="11.5" font-weight="700" letter-spacing="1.4">'+esc((pt?el.pt:el.en).toUpperCase())+'</text>';
  });
  var ordered = stars.filter(function(s){return !s.occupied}).concat(stars.filter(function(s){return s.occupied}));
  var nodes = ordered.map(function(s){
    var el = ELEMENTS[s.element] || ELEMENTS.eter;
    if(s.occupied){
      var isGold = s.tier === "fundador";
      var fill = isGold ? "#FBBF24" : el.color;
      var r = isGold ? 9 : (s.tier === "membro" ? 6.5 : 5.5);
      return '<g class="rv-star occupied" tabindex="0" role="button" data-star-id="'+s.id+'" data-el="'+s.element+'" aria-label="'+esc(s.name+" "+s.serial)+'">'
        +'<circle cx="'+s.x.toFixed(1)+'" cy="'+s.y.toFixed(1)+'" r="'+(r+7)+'" fill="'+fill+'" opacity="0.22" pointer-events="none"/>'
        +'<circle cx="'+s.x.toFixed(1)+'" cy="'+s.y.toFixed(1)+'" r="'+r+'" fill="'+fill+'" stroke="#EEF2F8" stroke-width="1.4"/>'
        +'<text x="'+s.x.toFixed(1)+'" y="'+(s.y+r+15).toFixed(1)+'" text-anchor="middle" fill="#EEF2F8" font-size="11" font-weight="700" pointer-events="none">'+esc(s.name)+' '+esc(s.serial)+'</text></g>';
    }
    return '<g class="rv-star open" tabindex="0" role="button" data-star-id="'+s.id+'" data-el="'+s.element+'" aria-label="'+esc((pt?"Vaga ":"Slot ")+s.serial)+'">'
      +'<circle cx="'+s.x.toFixed(1)+'" cy="'+s.y.toFixed(1)+'" r="2.6" fill="'+el.color+'" opacity="0.34" pointer-events="none"/>'
      +'<circle cx="'+s.x.toFixed(1)+'" cy="'+s.y.toFixed(1)+'" r="7" fill="transparent"/></g>';
  });

  var MAP_POS = [[500,280],[210,160],[790,160],[220,415],[780,415],[500,470]];
  var planetNodes = VERSO_GAMES.slice(0, MAP_POS.length).map(function(pl, gi){
    var x = MAP_POS[gi][0], y = MAP_POS[gi][1], r = gi === 0 ? 20 : 17;
    return '<g class="rv-planet-node" tabindex="0" role="button" data-game-id="'+pl.id+'" aria-label="'+esc(pt?pl.namePt:pl.nameEn)+'">'
      +'<ellipse cx="'+x+'" cy="'+y+'" rx="'+(r+11)+'" ry="'+(r*0.42)+'" fill="none" stroke="'+pl.color+'" stroke-width="1.4" opacity="0.65" transform="rotate(-14 '+x+' '+y+')" pointer-events="none"/>'
      +'<circle cx="'+x+'" cy="'+y+'" r="'+(r+5)+'" fill="'+pl.color+'" opacity="0.18" pointer-events="none"/>'
      +'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+pl.color+'" stroke="#EEF2F8" stroke-width="1.8"/>'
      +'<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle" font-size="'+(gi===0?18:15)+'" pointer-events="none">'+pl.icon+'</text>'
      +'<text x="'+x+'" y="'+(y+r+16)+'" text-anchor="middle" fill="#EEF2F8" font-size="11.5" font-weight="800" pointer-events="none">'+esc((pt?pl.namePt:pl.nameEn).split(" — ")[0])+'</text>'
      +'<text x="'+x+'" y="'+(y+r+29)+'" text-anchor="middle" fill="#FBBF24" font-size="10.5" font-weight="700" pointer-events="none">🪙 RC</text>'
      +'</g>';
  });

  function renderMiniScores(list){
    if(!list.length) return '<p class="rv-muted" style="margin:6px 0 0">'+(pt?"Nenhuma pontuação registrada neste dispositivo ainda.":"No scores recorded on this device yet.")+'</p>';
    return '<ol class="rv-score-list">'+list.slice().sort(function(a,b){return (b.score||0)-(a.score||0)}).slice(0,5).map(function(r){
      return '<li><b>'+esc(r.name||"—")+'</b> <span class="rv-muted">('+esc(r.serial||"")+')</span> — <strong>'+esc(r.score)+'</strong></li>';
    }).join("")+'</ol>';
  }

  return '<div class="wrap">'
    +'<div class="page-h"><p class="eyebrow">ROCKET.VERSO · '+(pt?"Salão de Jogos":"Game Hall")+'</p>'
    +'<h1>'+(pt?"Salão de Jogos ROCKET.VERSO":"ROCKET.VERSO Game Hall")+'</h1>'
    +'<p>'+(pt?"Jogue os jogos da ROCKET.DEV, ganhe Rocket Coins e suba de patente: Viajante → Explorador → Navegador → Guardião → Comandante Estelar. Os RC ganhos recebem o multiplicador do seu plano/patente. Entrada livre em todos os jogos, com o Chat Universal (público e privado) dentro de cada um.":"Play ROCKET.DEV games, earn Rocket Coins and climb ranks: Traveler → Explorer → Navigator → Guardian → Star Commander. Earned RC gets your plan/rank multiplier. Free entry to every game, with the Universal Chat (public & private) inside each one.")+'</p>'
    +'<div class="cta-row" style="margin-top:14px"><a class="btn" href="games/malandragem/index.html">🃏 '+(pt?"Jogar Malandragem (Cartas)":"Play Malandragem (Cards)")+'</a>'
    +'<a class="btn ghost" href="#/portal">✨ '+(pt?"Criar / Editar Avatar":"Create / Edit Avatar")+'</a>'
    +'<a class="btn ghost" href="#/cofre">🔐 '+(pt?"Cofre do Viajante":"Traveler Vault")+'</a></div></div>'
    + memberPromiseBanner(pt, true)
    + (window.ROCKET_VERSO_IA ? window.ROCKET_VERSO_IA.iaCalloutHTML(pt) : "")

    + pvpArenaHTML(pt, "", "#/apoiar", prof)

    +'<div class="rv-mural-bar">'
      +'<div class="rv-filters" id="rvMapFilters"><button type="button" class="on" data-el="all">'+(pt?"Todas":"All")+'</button>'
      + ELEMENT_KEYS.map(function(ek){ return '<button type="button" data-el="'+ek+'" style="--ec:'+ELEMENTS[ek].color+'">'+esc(pt?ELEMENTS[ek].pt:ELEMENTS[ek].en)+'</button>'; }).join("") +'</div>'
      +'<div class="rv-rc-pill" id="rvMapRcPill">🪙 <b id="rvMapRcVal">'+coins.balance+'</b> RC</div>'
    +'</div>'

    +'<div class="rv-mural-layout">'
      +'<div class="rv-map-wrap panel"><svg id="rvStarMap" viewBox="0 0 1000 560" width="100%" role="img" aria-label="Mapa Estelar ROCKET.VERSO">'
        +'<rect width="1000" height="560" rx="14" fill="#070B14"/>'
        + lines.join("") + labels.join("") + nodes.join("") + planetNodes.join("")
      +'</svg></div>'
      +'<aside class="panel rv-inspector" id="rvInspector">'
        +'<p class="eyebrow">'+(pt?"Mapa Estelar":"Star Map")+'</p>'
        +'<h3>'+(pt?"Selecione uma estrela ou jogo":"Select a star or game")+'</h3>'
        +'<p class="rv-muted">'+(pt?"Clique em <b>Abir (#0001)</b> para ver sua Identidade Cósmica, em uma vaga de Fundador, ou em um dos <b>jogos em destaque</b> para jogar e ganhar Rocket Coins.":"Click <b>Abir (#0001)</b> to view his Cosmic Identity, any Founder slot, or one of the <b>featured games</b> to play and earn Rocket Coins.")+'</p>'
      +'</aside>'
    +'</div>'

    +'<h2 style="margin:28px 0 12px">🎮 '+(pt?"Jogos do ROCKET.VERSO — jogue e ganhe Rocket Coins":"ROCKET.VERSO Games — play and earn Rocket Coins")+'</h2>'
    +'<p class="rv-muted" style="margin:-4px 0 12px">'+(pt?"Todos os jogos são de entrada livre (0 RC). O total acumulado de RC define sua patente. Limite diário justo por jogo: 400 RC base.":"Every game has free entry (0 RC). Your total earned RC defines your rank. Fair daily cap per game: 400 base RC.")+'</p>'
    +'<div class="rv-planets-grid">' + VERSO_GAMES.map(function(g){ return gameCardHTML(g, pt, up0.visited.indexOf(g.id) >= 0); }).join("") + '</div>'

    +'<h2 style="margin:28px 0 12px">🏆 '+(pt?"Rankings":"Leaderboards")+'</h2>'
    +'<div class="grid g-2">'
      +'<div class="panel"><h3>🌀 '+(pt?"Corrida Orbital · Ranking":"Orbital Run · Leaderboard")+'</h3>'+renderMiniScores(scores.orbita)+'</div>'
      +'<div class="panel"><h3>✨ '+(pt?"Constelação · Ranking":"Constellation · Leaderboard")+'</h3>'+renderMiniScores(scores.constelacao)+'</div>'
    +'</div>'
  +'</div>';
}

function renderPortal(ctx){
  var pt = ctx.lang === "pt";
  var prof = getProfile();
  return '<div class="rv-portal-bg"><div class="wrap">'
    +'<div class="page-h"><p class="eyebrow">ROCKET.VERSO · '+(pt?"Portal & Ritual de Entrada":"Portal & Entry Ritual")+'</p>'
    +'<h1>'+(pt?"Entre no ROCKET.VERSO gratuitamente":"Enter ROCKET.VERSO for free")+'</h1>'
    +'<p>'+(pt?"Comece agora como Viajante Gratuito (50 RC, Avatar Curupira, Salão de Jogos e Chat) ou ative uma Chave de Relíquia para desbloquear bônus e patentes mais altas.":"Start now as a Free Traveler (50 RC, Curupira Avatar, Game Hall and Chat) or activate a Relic Key to unlock bonuses and higher ranks.")+'</p></div>'

    + memberPromiseBanner(pt, false)
    +(prof ? '<div class="panel" style="margin-bottom:18px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><b>'+(pt?"Identidade ativa: ":"Active identity: ")+esc(prof.name)+' ('+esc(prof.serial)+')</b></div><a class="btn sm" href="#/cofre">'+(pt?"Ir para o Cofre":"Go to Vault")+' →</a></div>' : '')

    +'<div class="rv-ritual panel" id="rvRitual">'
      +'<div class="rv-steps-ind"><span class="on" data-st="1">1. '+(pt?"Modo de Entrada":"Entry Mode")+'</span><span data-st="2">2. '+(pt?"Quiz & Avatar":"Quiz & Avatar")+'</span><span data-st="3">3. '+(pt?"Forja":"Forge")+'</span></div>'

      +'<div class="rv-step on" data-step="1">'
        +'<div class="rv-entry-modes">'
          +'<div class="rv-mode-card feat"><h3>🌟 '+(pt?"Entrar gratuitamente como Viajante":"Join free as a Traveler")+'</h3>'
            +'<p class="rv-muted">'+(pt?"Sem chave paga. Receba 50 Rocket Coins, faça o Quiz Cósmico, crie seu Avatar Curupira SVG e jogue no Salão de Jogos.":"No paid key needed. Receive 50 Rocket Coins, take the Cosmic Quiz, forge your Curupira SVG Avatar and play in the Game Hall.")+'</p>'
            +'<button type="button" class="btn" id="rvFreeStart">'+(pt?"Entrar gratuitamente como Viajante":"Join free as a Traveler")+' →</button>'
          +'</div>'
          +'<div class="rv-mode-card"><h3>🔑 '+(pt?"Tenho Chave de Relíquia (Apoiador / Membro / Fundador)":"I have a Relic Key (Supporter / Member / Founder)")+'</h3>'
            +'<label class="field"><span>'+(pt?"Chave de Relíquia":"Relic Key")+'</span>'
            +'<input id="rvKeyInput" type="text" placeholder="RK-XXXX-XXXX" autocomplete="off" spellcheck="false" maxlength="14"></label>'
            +'<div id="rvKeyErr" class="rv-err"></div>'
            +'<div class="cta-row"><button type="button" class="btn sm" id="rvValidateKey">'+(pt?"Validar Chave":"Validate Key")+' →</button>'
            +'<button type="button" class="btn ghost sm" id="rvDemoBtn">'+(pt?"Prévia: RK-DEMO-0001":"Preview: RK-DEMO-0001")+'</button></div>'
          +'</div>'
        +'</div>'
      +'</div>'

      +'<div class="rv-step" data-step="2">'
        +'<label class="field"><span>'+(pt?"Nome do Viajante":"Traveler Name")+'</span>'
        +'<input id="rvNameInput" type="text" placeholder="'+(pt?"Como quer aparecer no Mapa Estelar":"How you want to appear on the Star Map")+'" maxlength="28"></label>'
        +'<div class="rv-quiz" id="rvQuizBox">'
          +'<h3>'+(pt?"Quiz Cósmico (5 perguntas rápidas)":"Cosmic Quiz (5 quick questions)")+'</h3>'
          +'<p class="rv-muted">'+(pt?"Responda para descobrir seu Elemento Cósmico — você também pode ajustar manualmente abaixo.":"Answer to discover your Cosmic Element — you can also adjust manually below.")+'</p>'
          + QUIZ_QUESTIONS.map(function(q, qi){
            return '<div class="rv-q"><p><b>'+esc(pt?q.qPt:q.qEn)+'</b></p><div class="rv-q-opts">'
              + q.opts.map(function(o, oi){
                return '<label class="rv-q-opt"><input type="radio" name="rvq_'+qi+'" value="'+o.el+'"><span>'+esc(pt?o.pt:o.en)+'</span></label>';
              }).join("") +'</div></div>';
          }).join("")
        +'</div>'
        +'<p class="rv-muted" style="margin:12px 0 8px"><b>'+(pt?"Elemento Cósmico (ajustável):":"Cosmic Element (adjustable):")+'</b></p>'
        +'<div class="rv-el-grid" id="rvElGrid">' + ELEMENT_KEYS.map(function(ek){
          var el = ELEMENTS[ek];
          return '<button type="button" class="rv-el-btn'+(ek==="fogo"?" on":"")+'" data-el="'+ek+'" style="--ec:'+el.color+'"><b>'+esc(pt?el.pt:el.en)+'</b><span>'+esc(pt?el.descPt:el.descEn)+'</span></button>';
        }).join("") + '</div>'
        +'<div class="rv-preview-row" id="rvLivePreview"></div>'
        +'<div id="rvNameErr" class="rv-err"></div>'
        +'<div class="cta-row"><button type="button" class="btn ghost sm" id="rvBack1">← '+(pt?"Voltar":"Back")+'</button>'
        +'<button type="button" class="btn" id="rvForgeBtn">'+(pt?"Forjar Identidade & Entrar no Cofre":"Forge Identity & Enter Vault")+' →</button></div>'
      +'</div>'

      +'<div class="rv-step" data-step="3" style="text-align:center;padding:36px 12px">'
        +'<div class="rv-forge-ring"></div>'
        +'<h2>'+(pt?"Forjando seu Avatar e Relíquias Cósmicas...":"Forging your Avatar & Cosmic Relics...")+'</h2>'
        +'<p class="rv-muted">'+(pt?"Alinhando constelações e creditando seus Rocket Coins iniciais.":"Aligning constellations and crediting your starting Rocket Coins.")+'</p>'
      +'</div>'
    +'</div>'
  +'</div></div>';
}

function renderCofre(ctx){
  var pt = ctx.lang === "pt";
  var prof = getProfile();
  if(!prof){
    return '<div class="wrap"><div class="panel" style="text-align:center;padding:36px 20px;margin:28px 0">'
      +'<p class="eyebrow">ROCKET.VERSO · '+(pt?"Cofre do Viajante":"Traveler Vault")+'</p>'
      +'<h1>'+(pt?"Nenhum viajante ativo neste dispositivo":"No active traveler on this device")+'</h1>'
      +'<p class="rv-muted">'+(pt?"Entre gratuitamente como Viajante no Portal para receber 50 Rocket Coins, Avatar Curupira SVG, Equipamentos e Pacote do Viajante, ou importe um pacote salvo.":"Join free as a Traveler in the Portal to get 50 Rocket Coins, Curupira SVG Avatar, Equipment and Traveler Pack, or import a saved pack.")+'</p>'
      +'<div class="cta-row" style="justify-content:center"><a class="btn" href="#/portal">'+(pt?"Entrar gratuitamente no Portal":"Join free in Portal")+' →</a>'
      +'<label class="btn ghost" style="cursor:pointer">⬆ '+(pt?"Importar / Restaurar Pacote":"Import / Restore Pack")+'<input type="file" id="rvImportInput" accept=".html,.htm,.json" hidden></label></div>'
      +'<div id="rvImportMsg" class="rv-muted" style="margin-top:10px"></div>'
    +'</div></div>';
  }

  var coins = getCoins(prof);
  var rk = computeRank(prof, coins);
  var el = ELEMENTS[prof.element] || ELEMENTS.eter;
  var t = TIERS[prof.tier] || TIERS.viajante;
  var up = getUpgrades();
  var votes = getRoadmapVotes();
  var scores = getScores();
  var seed = prof.avatarSeed || prof.key || prof.serial;

  // Next rank progress
  var nextRk = RANKS.filter(function(r){ return r.order === rk.order + 1; })[0];
  var progText = nextRk
    ? (pt ? "Próxima patente: " + nextRk.pt + " (" + (coins.totalEarned||0) + "/" + nextRk.minEarned + " RC acumulados)" : "Next rank: " + nextRk.en + " (" + (coins.totalEarned||0) + "/" + nextRk.minEarned + " earned RC)")
    : (pt ? "Patente máxima alcançada!" : "Maximum rank reached!");

  // Badges / Achievements
  var badges = [
    { ok:true, icon:"🌌", pt:"Primeiro Passo no Portal", en:"First Step in Portal" },
    { ok:true, icon:"🔥", pt:"Avatar & Relíquias Forjadas", en:"Avatar & Relics Forged" },
    { ok:up.visited.filter(function(v){ return VERSO_GAME_IDS.indexOf(v) >= 0; }).length >= 1, icon:"🎮", pt:"Primeira Partida Premiada", en:"First Rewarded Game" },
    { ok:up.weapon >= 2 || up.shield >= 2, icon:"🛡️", pt:"Primeiro Equipamento Evoluído", en:"First Equipment Upgrade" },
    { ok:votes.length >= 1, icon:"🗳️", pt:"Voto no Roadmap", en:"Roadmap Voter" },
    { ok:(coins.totalEarned||0) >= 400 || rk.order >= 2, icon:"🧭", pt:"Patente Explorador+", en:"Explorer+ Rank" },
    { ok:(coins.totalEarned||0) >= 1200 || rk.order >= 3, icon:"🚀", pt:"Patente Navegador+", en:"Navigator+ Rank" },
    { ok:(up.badges||[]).indexOf("pioneiro-rede") >= 0, icon:"🧠", pt:"Pioneiro da Rede (IA Coletiva)", en:"Network Pioneer (Collective AI)" },
    { ok:up.visited.filter(function(v){ return VERSO_GAME_IDS.indexOf(v) >= 0; }).length >= 3 || scores.orbita.length > 0 || scores.constelacao.length > 0, icon:"🏆", pt:"Recorde na Temporada", en:"Season High Score" }
  ];

  function upgradeCard(kind, titlePt, titleEn, descPt, descEn){
    var lvl = up[kind];
    var cost = UPGRADE_COSTS[lvl];
    return '<div class="rv-up-card"><div><b>'+esc(pt?titlePt:titleEn)+' · '+(pt?"Nível ":"Level ")+ROMAN[lvl]+'</b>'
      +'<p class="rv-muted" style="margin:4px 0 0">'+esc(pt?descPt:descEn)+'</p></div>'
      +(cost ? '<button type="button" class="btn sm" data-buy-up="'+kind+'">'+(pt?"Evoluir":"Upgrade")+' '+ROMAN[lvl]+'→'+ROMAN[lvl+1]+' ('+cost+' RC)</button>'
             : '<span class="tag green">'+(pt?"NÍVEL MÁXIMO":"MAX LEVEL")+'</span>')
      +'</div>';
  }

  return '<div class="wrap">'
    +'<div class="page-h"><p class="eyebrow">ROCKET.VERSO · '+(pt?"Cofre do Viajante":"Traveler Vault")+'</p>'
    +'<h1>'+esc(prof.name)+' <span style="color:#FBBF24">'+esc(prof.serial)+'</span></h1></div>'

    // Identity + Coins + Consolidated Pack Card
    +'<div class="panel rv-id-card">'
      +'<div class="rv-id-av">'+renderAvatar(prof, 132)+photoControlsHTML(prof, pt)+'</div>'
      +'<div class="rv-id-info">'
        +'<div class="rv-badges-row"><span class="tag" style="color:'+rk.color+'">'+esc(pt?rk.pt:rk.en)+'</span>'
        +'<span class="tag" style="color:'+el.color+'">'+esc(pt?el.pt:el.en)+'</span>'
        +'<span class="tag">'+esc(pt?t.pt:t.en)+'</span></div>'
        +'<div class="rv-rc-box"><div><span class="rv-rc-big">🪙 '+coins.balance+' RC</span> <span class="rv-muted">('+coins.multiplier+'x '+(pt?"mineração":"mining")+')</span></div>'
        +'<p class="rv-muted" style="margin:4px 0 0">'+esc(progText)+'</p></div>'
        +'<div class="cta-row">'
          +'<button type="button" class="btn sm" id="rvDownloadPack">⬇ '+(pt?"Baixar Pacote do Viajante":"Download Traveler Pack")+'</button>'
          +'<label class="btn ghost sm" style="cursor:pointer">⬆ '+(pt?"Importar / Restaurar Pacote":"Import / Restore Pack")+'<input type="file" id="rvImportInput" accept=".html,.htm,.json" hidden></label>'
          +'<button type="button" class="btn ghost sm" id="rvPrintCert">🖨️ '+(pt?"Imprimir / PDF":"Print / PDF")+'</button>'
          +'<button type="button" class="btn ghost sm" id="rvLogoutBtn">'+(pt?"Trocar perfil":"Switch profile")+'</button>'
        +'</div><div id="rvImportMsg" class="rv-muted" style="margin-top:6px"></div>'
      +'</div>'
      +'<div class="rv-id-svgs"><div class="rv-mini-svg">'+cosmicFingerprintSVG(seed, prof.element, 108)+'<span>'+(pt?"Impressão Cósmica":"Cosmic Fingerprint")+'</span></div>'
      +'<div class="rv-mini-svg">'+cosmicGlyphSVG(seed, prof.element, 108)+'<span>'+(pt?"Glifo Único":"Unique Glyph")+'</span></div></div>'
    +'</div>'

    // PWA Install Card
    +'<div class="panel rv-pwa-card" style="margin-top:18px"><div><p class="eyebrow">APP PWA · ROCKET.VERSO</p>'
      +'<h3>📲 '+(pt?"Instalar App ROCKET.VERSO":"Install ROCKET.VERSO App")+'</h3>'
      +'<p class="rv-muted">'+(pt?"Acesse seu Avatar, saldo de Rocket Coins, Jogos, Equipamentos e Chat Universal direto da tela inicial do celular ou PC.":"Access your Avatar, Rocket Coins balance, Games, Equipment and Universal Chat right from your home screen.")+'</p></div>'
      +'<a class="btn" href="apps/rocketverso/">📲 '+(pt?"Abrir / Instalar App":"Open / Install App")+' →</a></div>'

    // Equipment & Badges
    +'<div class="panel" style="margin-top:18px"><p class="eyebrow">'+(pt?"Progressão":"Progression")+'</p>'
    +'<h2>'+(pt?"Equipamentos & Insígnias":"Equipment & Badges")+'</h2>'
      +'<p class="rv-muted">'+(pt?"Gaste seus Rocket Coins para evoluir seus Equipamentos (Armas e Escudos).":"Spend Rocket Coins to upgrade your Equipment (Weapons and Shields).")+'</p>'
      +'<div class="rv-up-grid">'
        + upgradeCard("weapon", "Armas", "Weapons", "Insígnia de equipamento ao evoluir.", "Equipment badge when upgraded.")
        + upgradeCard("shield", "Escudos", "Shields", "Insígnia de equipamento máximo ao chegar ao nível IV.", "Max equipment badge at level IV.")
      +'</div><div id="rvUpMsg" class="rv-muted" style="margin-top:8px"></div>'
    +'</div>'

    +(window.ROCKET_VERSO_IA ? window.ROCKET_VERSO_IA.iaCalloutHTML(pt) : "")

    // Badges & Achievements
    +'<div class="panel" style="margin-top:18px"><p class="eyebrow">'+(pt?"Insígnias & Conquistas":"Badges & Achievements")+'</p>'
      +'<div class="rv-ach-grid">' + badges.map(function(b){
        return '<div class="rv-ach'+(b.ok?" on":"")+'"><span>'+b.icon+'</span><b>'+esc(pt?b.pt:b.en)+'</b></div>';
      }).join("") + '</div></div>'

    // 4 Planets / Exclusive Games
    // Games
    +'<div class="panel" style="margin-top:18px"><p class="eyebrow">'+(pt?"Jogos do ROCKET.VERSO · ganhe Rocket Coins":"ROCKET.VERSO Games · earn Rocket Coins")+'</p>'
      +'<div class="rv-planets-grid">' + VERSO_GAMES.map(function(g){
        return '<div class="rv-planet-card" style="padding:14px;background:#0C111E;border:1px solid #24304A;border-radius:12px">'
          +'<div class="rv-pl-top"><span class="rv-pl-dot" style="background:'+g.color+'"></span><b>'+g.icon+' '+esc(pt?g.namePt:g.nameEn)+'</b><span class="tag green">'+(pt?"Livre":"Free")+'</span></div>'
          +'<p class="rv-muted" style="margin:6px 0 0;font-size:12.5px;color:#FDE68A">🪙 '+esc(pt?g.earnPt:g.earnEn)+'</p>'
          +'<div class="cta-row" style="margin-top:10px"><a class="btn sm" href="'+esc(gameHref(g))+'">🎮 '+(pt?"Jogar":"Play")+'</a></div></div>';
      }).join("") + '</div></div>'

    // Printable Certificate
    +'<div class="panel rv-cert-print" id="rvCertPrint" style="margin-top:18px">'
      +'<p class="eyebrow">ROCKET.DEV · ROCKET.VERSO</p>'
      +'<h2>'+(pt?"Certificado Oficial de ":"Official Certificate of ")+esc(pt?t.pt:t.en)+'</h2>'
      +'<p>'+(pt?"Certificamos que ":"This certifies that ")+'<b>'+esc(prof.name)+'</b> ('+esc(prof.serial)+') '+(pt?"integra o ROCKET.VERSO na patente ":"is part of ROCKET.VERSO at rank ")+'<b>'+esc(pt?rk.pt:rk.en)+'</b>, '+(pt?"sob o elemento ":"under the element ")+'<b>'+esc(pt?el.pt:el.en)+'</b>.</p>'
      +'<div class="rv-cert-svgs">'+renderAvatarSVG(seed, prof.element, rk.key, 86)+cosmicFingerprintSVG(seed, prof.element, 86)+cosmicGlyphSVG(seed, prof.element, 86)+'</div>'
      +'<p class="rv-muted">'+(pt?"Emitido em ":"Issued on ")+esc(prof.createdAt||todayISO())+' — Abir, '+(pt?"Guardião da ROCKET.DEV":"Guardian of ROCKET.DEV")+'</p>'
    +'</div>'

    // Roadmap + Devlog
    +'<div class="grid g-2" style="margin-top:18px">'
      +'<div class="panel"><p class="eyebrow">'+(pt?"Votação de Roadmap":"Roadmap Voting")+'</p>'
        +'<div class="rv-rm-list">' + ROADMAP_ITEMS.map(function(rm){
          var voted = votes.indexOf(rm.id) >= 0;
          return '<div class="rv-rm-item"><div><b>'+esc(pt?rm.pt:rm.en)+'</b><p class="rv-muted" style="margin:3px 0 0">'+esc(pt?rm.descPt:rm.descEn)+'</p></div>'
            +'<button type="button" class="btn sm '+(voted?"":"ghost")+'" data-rm-vote="'+rm.id+'">'+(voted?(pt?"✓ Votado":"✓ Voted"):(pt?"Votar":"Vote"))+'</button></div>';
        }).join("") + '</div></div>'
      +'<div class="panel"><p class="eyebrow">Devlog</p>'
        +'<div class="rv-devlog">' + DEVLOG_ENTRIES.map(function(d){
          return '<div class="rv-dl-item"><span>'+esc(d.date)+'</span><p>'+esc(pt?d.pt:d.en)+'</p></div>';
        }).join("") + '</div></div>'
    +'</div>'

    // History + Ranking
    +'<div class="panel" style="margin-top:18px"><p class="eyebrow">'+(pt?"Extrato de Rocket Coins & Ranking":"Rocket Coins History & Leaderboard")+'</p>'
      +(coins.history.length ? '<ul class="rv-score-list">'+coins.history.slice(0,8).map(function(h){
        return '<li><b style="color:'+(h.amount>=0?"#34D399":"#F97316")+'">'+(h.amount>=0?"+":"")+h.amount+' RC</b> — '+esc(h.reason)+' <span class="rv-muted">('+esc((h.date||"").slice(0,10))+')</span></li>';
      }).join("")+'</ul>' : '<p class="rv-muted">'+(pt?"Nenhuma movimentação registrada ainda. Jogue no Salão de Jogos para ganhar RC!":"No transactions yet. Play in the Game Hall to earn RC!")+'</p>')
    +'</div>'
  +'</div>';
}

function renderPrivacy(ctx){
  var pt = ctx.lang === "pt";
  return '<div class="wrap"><div class="page-h"><p class="eyebrow">ROCKET.DEV</p><h1>'+(pt?"Política de Privacidade":"Privacy Policy")+'</h1></div>'
    +'<div class="panel"><p>'+(pt?"O site ROCKET.DEV e o ROCKET.VERSO funcionam 100% no navegador do usuário (HTML5/CSS/JS estático). Seu perfil, Rocket Coins, upgrades, votos de roadmap e mensagens locais do chat ficam armazenados apenas no localStorage do seu dispositivo.":"The ROCKET.DEV website and ROCKET.VERSO run 100% in your browser (static HTML5/CSS/JS). Your profile, Rocket Coins, upgrades, roadmap votes and local chat messages are stored only in your device localStorage.")+'</p>'
    +'<p>'+(pt?"Você pode exportar seu Pacote do Viajante ou limpar seus dados a qualquer momento pelo Cofre. Contato: abirsotnas2014@gmail.com.":"You can export your Traveler Pack or clear your data anytime from the Vault. Contact: abirsotnas2014@gmail.com.")+'</p></div></div>';
}
function renderTerms(ctx){
  var pt = ctx.lang === "pt";
  return '<div class="wrap"><div class="page-h"><p class="eyebrow">ROCKET.DEV</p><h1>'+(pt?"Termos de Uso":"Terms of Use")+'</h1></div>'
    +'<div class="panel"><p>'+(pt?"As ferramentas gratuitas e o acesso Viajante ao ROCKET.VERSO são fornecidos como estão, sem custo. Os planos pagos oferecem licenças completas, bônus digitais de Rocket Coins e relíquias dentro do ecossistema ROCKET.DEV, sem caráter financeiro ou de investimento.":"Free tools and Traveler access to ROCKET.VERSO are provided as-is at no cost. Paid plans offer full software licenses, digital Rocket Coin bonuses and relics inside the ROCKET.DEV ecosystem, with no financial or investment nature.")+'</p></div></div>';
}

/* ---------- Event binding ---------- */
function bindImportPack(pt, ctx){
  var imp = document.getElementById("rvImportInput");
  if(!imp) return;
  imp.onchange = function(){
    var f = imp.files && imp.files[0];
    if(!f) return;
    var r = new FileReader();
    r.onload = function(){
      var msg = document.getElementById("rvImportMsg");
      try{
        var txt = String(r.result || "");
        var data = null;
        var m = txt.match(/<script[^>]+id=["']rocketverso-backup["'][^>]*>([\s\S]*?)<\/script>/i);
        if(m) data = JSON.parse(m[1].replace(/<\\\//g, "</"));
        else data = JSON.parse(txt);
        if(!data || !data.profile || !data.profile.name) throw new Error("invalid");
        if(data.photoDataUrl && !data.profile.photoDataUrl) data.profile.photoDataUrl = data.photoDataUrl;
        if(data.avatarMode && !data.profile.avatarMode) data.profile.avatarMode = data.avatarMode;
        if(data.profile.photoDataUrl && !safePhotoUrl(data.profile.photoDataUrl)) delete data.profile.photoDataUrl;
        setJSON("rocketverso_profile", data.profile);
        if(data.coins) setJSON("rocketverso_coins", data.coins);
        if(data.upgrades) setJSON("rocketverso_upgrades", data.upgrades);
        if(data.inventory) setJSON("rocketverso_inventory", data.inventory);
        if(Array.isArray(data.roadmapVotes)) setJSON("rocketverso_roadmap_votes", data.roadmapVotes);
        if(msg) msg.textContent = pt ? "✓ Pacote restaurado com sucesso! Recarregando..." : "✓ Pack restored successfully! Reloading...";
        setTimeout(function(){ if(ctx.rerender) ctx.rerender(); else location.reload(); }, 400);
      }catch(e){
        if(msg) msg.textContent = pt ? "Arquivo inválido. Selecione o arquivo .html do Pacote do Viajante ou .json." : "Invalid file. Select your Traveler Pack .html or .json file.";
      }
    };
    r.readAsText(f);
  };
}

function bindVerso(page, ctx){
  var pt = ctx.lang === "pt";

  // Newsletter forms
  document.querySelectorAll("[data-nl-form]").forEach(function(form){
    form.onsubmit = function(ev){
      ev.preventDefault();
      var inp = form.querySelector("input[type=email]");
      var email = inp ? inp.value.trim() : "";
      if(!email) return;
      var sid = form.getAttribute("data-nl-form");
      var box = document.querySelector('[data-nl-msg="'+sid+'"]');
      var payload = { email:email, savedAt:new Date().toISOString(), lang:ctx.lang };
      setJSON("rocketverso_newsletter", payload);
      if(ctx.newsletterEndpoint){
        fetch(ctx.newsletterEndpoint, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) })
          .then(function(){ if(box) box.innerHTML = pt ? "✓ E-mail registrado com sucesso!" : "✓ Email registered!"; })
          .catch(function(){ if(box) box.innerHTML = pt ? "✓ Salvo neste dispositivo." : "✓ Saved on this device."; });
      } else if(box){
        box.innerHTML = pt
          ? '✓ Salvo neste dispositivo (<b>'+esc(email)+'</b>). <a href="mailto:abirsotnas2014@gmail.com?subject=Lista%20ROCKET.DEV&body=Email:%20'+encodeURIComponent(email)+'">Confirmar por e-mail</a>'
          : '✓ Saved on this device (<b>'+esc(email)+'</b>). <a href="mailto:abirsotnas2014@gmail.com?subject=ROCKET.DEV%20List&body=Email:%20'+encodeURIComponent(email)+'">Confirm via email</a>';
      }
    };
  });

  // Plan modal
  var modal = document.getElementById("rvPlanModal");
  if(modal){
    var closeM = function(){ modal.classList.remove("on"); modal.setAttribute("aria-hidden","true"); };
    modal.querySelectorAll("[data-close-modal]").forEach(function(b){ b.onclick = closeM; });
    modal.onclick = function(e){ if(e.target === modal) closeM(); };
    document.querySelectorAll("[data-plan-modal]").forEach(function(btn){
      btn.onclick = function(){
        var k = btn.getAttribute("data-plan-modal");
        var t = TIERS[k] || TIERS.membro;
        var mEl = document.getElementById("rvPlanModalMsg");
        if(mEl) mEl.textContent = pt
          ? "O checkout recorrente do plano "+t.pt+" ("+t.price+") está sendo ativado. Você já pode entrar gratuitamente como Viajante ou reservar sua vaga por e-mail."
          : "Recurring checkout for "+t.en+" ("+t.priceEn+") is being activated. You can already join free as a Traveler or reserve by email.";
        modal.classList.add("on"); modal.setAttribute("aria-hidden","false");
      };
    });
  }

  // Mural interactions
  if(page === "mural"){
    var prof = getProfile();
    var stars = buildStarMapData(prof);
    var insp = document.getElementById("rvInspector");
    var filters = document.getElementById("rvMapFilters");
    if(filters){
      filters.querySelectorAll("button").forEach(function(b){
        b.onclick = function(){
          var ek = b.getAttribute("data-el");
          filters.querySelectorAll("button").forEach(function(x){ x.classList.toggle("on", x===b); });
          document.querySelectorAll("#rvStarMap [data-el]").forEach(function(node){
            node.style.opacity = (ek === "all" || node.getAttribute("data-el") === ek) ? "" : "0.1";
          });
        };
      });
    }
    document.querySelectorAll("#rvStarMap .rv-star").forEach(function(g){
      var openStar = function(){
        var id = g.getAttribute("data-star-id");
        var s = stars.filter(function(x){ return x.id === id; })[0];
        if(!s || !insp) return;
        var el = ELEMENTS[s.element] || ELEMENTS.eter;
        if(s.occupied){
          var t = TIERS[s.tier] || TIERS.viajante;
          insp.innerHTML = '<p class="eyebrow" style="color:'+el.color+'">'+esc((pt?el.pt:el.en).toUpperCase())+'</p>'
            +'<h3>'+esc(s.name)+' <span class="tag">'+esc(pt?t.pt:t.en)+' '+esc(s.serial)+'</span></h3>'
            +(s.isFounderOne ? '<p class="rv-muted">'+esc(pt?s.rolePt:s.roleEn)+'</p>' : '')
            +'<div class="rv-insp-svgs">'+cosmicFingerprintSVG(s.key||s.serial, s.element, 104)+cosmicGlyphSVG(s.key||s.serial, s.element, 104)+'</div>'
            +'<div class="cta-row"><a class="btn sm" href="#/apoiar">'+(pt?"Tornar-se Fundador":"Become a Founder")+'</a></div>';
        } else {
          insp.innerHTML = '<p class="eyebrow" style="color:'+el.color+'">'+esc((pt?el.pt:el.en).toUpperCase())+'</p>'
            +'<h3>'+(pt?"Vaga "+esc(s.serial)+" disponível":"Slot "+esc(s.serial)+" available")+'</h3>'
            +'<p class="rv-muted">'+(pt?"Esta estrela dourada de Fundador ainda está livre na constelação "+esc(el.pt)+".":"This golden Founder star is still open in the "+esc(el.en)+" constellation.")+'</p>'
            +'<a class="btn sm" href="#/apoiar">'+(pt?"Garantir Relíquia":"Claim Relic")+' →</a>';
        }
      };
      g.onclick = openStar;
      g.onkeydown = function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); openStar(); } };
    });

    document.querySelectorAll("[data-game-id].rv-planet-node").forEach(function(node){
      var showGame = function(){
        var id = node.getAttribute("data-game-id");
        var g = VERSO_GAMES.filter(function(p){ return p.id === id; })[0];
        if(!g || !insp) return;
        insp.innerHTML = '<p class="eyebrow" style="color:'+g.color+'">'+esc(pt?g.subPt:g.subEn)+'</p>'
          +'<h3>'+g.icon+' '+esc(pt?g.namePt:g.nameEn)+'</h3>'
          +'<p class="rv-muted">'+esc(pt?g.descPt:g.descEn)+'</p>'
          +'<p style="color:#FDE68A">🪙 '+esc(pt?g.earnPt:g.earnEn)+'</p>'
          +'<div class="cta-row"><a class="btn sm" href="'+esc(gameHref(g))+'">🎮 '+(pt?"Jogar e ganhar RC":"Play & earn RC")+'</a></div>';
      };
      node.onclick = showGame;
      node.onkeydown = function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); showGame(); } };
    });
  }

  // Portal interactions (Freemium + 5-Question Quiz + Live Avatar/Relics Preview)
  if(page === "portal"){
    var ritual = document.getElementById("rvRitual");
    if(!ritual) return;
    var state = { key:"", tier:"viajante", serial:"", element:"fogo" };
    function goStep(n){
      ritual.querySelectorAll(".rv-step").forEach(function(s){ s.classList.toggle("on", Number(s.getAttribute("data-step"))===n); });
      ritual.querySelectorAll("[data-st]").forEach(function(s){ s.classList.toggle("on", Number(s.getAttribute("data-st"))<=n); });
    }
    function paintPreview(){
      var box = document.getElementById("rvLivePreview");
      if(!box) return;
      var nm = (document.getElementById("rvNameInput")||{}).value || "Viajante";
      var seed = state.key || (nm + ":" + state.element);
      var rk = (TIERS[state.tier]||TIERS.viajante).minRank || "viajante";
      box.innerHTML = '<div class="rv-prev-item">'+renderAvatarSVG(seed, state.element, rk, 108)+'<span>'+(pt?"Seu Avatar":"Your Avatar")+'</span></div>'
        +'<div class="rv-prev-item">'+cosmicFingerprintSVG(seed, state.element, 108)+'<span>'+(pt?"Impressão Cósmica":"Cosmic Fingerprint")+'</span></div>'
        +'<div class="rv-prev-item">'+cosmicGlyphSVG(seed, state.element, 108)+'<span>'+(pt?"Glifo Único":"Unique Glyph")+'</span></div>';
    }
    var freeBtn = document.getElementById("rvFreeStart");
    if(freeBtn) freeBtn.onclick = function(){
      state.tier = "viajante";
      state.key = "FREE-" + Math.random().toString(36).slice(2,6).toUpperCase();
      state.serial = "VJ-" + String(hashFNV1a(state.key) % 9000 + 1000);
      goStep(2); paintPreview();
    };
    var demoBtn = document.getElementById("rvDemoBtn");
    var keyInp = document.getElementById("rvKeyInput");
    var keyErr = document.getElementById("rvKeyErr");
    if(demoBtn && keyInp) demoBtn.onclick = function(){ keyInp.value = "RK-DEMO-0001"; if(keyErr) keyErr.textContent = ""; };
    var valBtn = document.getElementById("rvValidateKey");
    if(valBtn && keyInp) valBtn.onclick = function(){
      var res = parseRelicKey(keyInp.value);
      if(!res.valid){
        if(keyErr) keyErr.textContent = pt ? "Formato inválido. Use RK-XXXX-XXXX ou clique em Prévia." : "Invalid format. Use RK-XXXX-XXXX or click Preview.";
        return;
      }
      if(keyErr) keyErr.textContent = "";
      state.key = res.key; state.tier = res.tier; state.serial = res.serial;
      goStep(2); paintPreview();
    };
    var back1 = document.getElementById("rvBack1");
    if(back1) back1.onclick = function(){ goStep(1); };

    // Quiz auto-selects element
    var quizBox = document.getElementById("rvQuizBox");
    if(quizBox){
      quizBox.onchange = function(){
        var tally = { fogo:0, agua:0, terra:0, ar:0, eter:0 };
        quizBox.querySelectorAll("input[type=radio]:checked").forEach(function(inp){ tally[inp.value] = (tally[inp.value]||0) + 1; });
        var best = state.element, max = 0;
        ELEMENT_KEYS.forEach(function(ek){ if(tally[ek] > max){ max = tally[ek]; best = ek; } });
        if(max > 0){
          state.element = best;
          document.querySelectorAll("#rvElGrid .rv-el-btn").forEach(function(b){ b.classList.toggle("on", b.getAttribute("data-el")===best); });
          paintPreview();
        }
      };
    }
    var elGrid = document.getElementById("rvElGrid");
    if(elGrid){
      elGrid.querySelectorAll(".rv-el-btn").forEach(function(b){
        b.onclick = function(){
          state.element = b.getAttribute("data-el");
          elGrid.querySelectorAll(".rv-el-btn").forEach(function(x){ x.classList.toggle("on", x===b); });
          paintPreview();
        };
      });
    }
    var nmInp = document.getElementById("rvNameInput");
    if(nmInp) nmInp.oninput = paintPreview;

    var forgeBtn = document.getElementById("rvForgeBtn");
    if(forgeBtn) forgeBtn.onclick = function(){
      var name = (nmInp ? nmInp.value : "").trim();
      var nErr = document.getElementById("rvNameErr");
      if(name.length < 2){
        if(nErr) nErr.textContent = pt ? "Informe seu nome (mínimo 2 letras)." : "Enter your name (min 2 letters).";
        return;
      }
      if(nErr) nErr.textContent = "";
      goStep(3);
      var t = TIERS[state.tier] || TIERS.viajante;
      var seed = state.key + ":" + name;
      var startRC = t.startRC;
      var coins = {
        balance: startRC,
        totalEarned: startRC,
        multiplier: t.mult,
        history: [{ amount: startRC, reason: (pt?"Bônus inicial · ":"Starting bonus · ") + (pt?t.pt:t.en), source:"portal", date:new Date().toISOString() }]
      };
      var prof = {
        name: name,
        serial: state.serial || ("VJ-" + String(hashFNV1a(seed) % 9000 + 1000)),
        tier: state.tier,
        element: state.element,
        key: state.key,
        createdAt: todayISO(),
        avatarSeed: seed,
        photoDataUrl: (getJSON("rocketverso_profile", null) || {}).photoDataUrl,
        avatarMode: (getJSON("rocketverso_profile", null) || {}).avatarMode,
        rank: t.minRank || "viajante",
        coins: startRC
      };
      setJSON("rocketverso_profile", prof);
      setJSON("rocketverso_coins", coins);
      if(!getJSON("rocketverso_upgrades", null)) saveUpgrades({ weapon:1, shield:1, badges:[], visited:[] });
      if(window.ROCKETVERSO_CHAT) window.ROCKETVERSO_CHAT.refresh();
      setTimeout(function(){ location.hash = "#/cofre"; }, 1100);
    };
  }

  // Cofre interactions
  if(page === "cofre"){
    bindImportPack(pt, ctx);
    var prof = getProfile();
    if(!prof) return;
    bindPhotoControls(pt, ctx);

    var dlBtn = document.getElementById("rvDownloadPack");
    if(dlBtn) dlBtn.onclick = function(){
      var html = buildTravelerPackHTML(prof, getCoins(prof), getUpgrades(), getRoadmapVotes(), ctx.lang);
      var blob = new Blob([html], { type:"text/html;charset=utf-8" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "ROCKETVERSO-Viajante-" + String(prof.serial||"pack").replace(/[^A-Za-z0-9-]/g,"") + ".html";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){ URL.revokeObjectURL(a.href); }, 1000);
    };
    var prBtn = document.getElementById("rvPrintCert");
    if(prBtn) prBtn.onclick = function(){ window.print(); };

    var loBtn = document.getElementById("rvLogoutBtn");
    if(loBtn) loBtn.onclick = function(){
      try{ localStorage.removeItem("rocketverso_profile"); }catch(e){}
      if(window.ROCKETVERSO_CHAT) window.ROCKETVERSO_CHAT.refresh();
      location.hash = "#/portal";
    };

    // Equipment upgrades
    document.querySelectorAll("[data-buy-up]").forEach(function(btn){
      btn.onclick = function(){
        var kind = btn.getAttribute("data-buy-up");
        var res = buyUpgrade(kind);
        var msg = document.getElementById("rvUpMsg");
        if(!res.ok){
          if(msg) msg.innerHTML = res.reason === "coins"
            ? (pt ? "Saldo insuficiente: faltam "+res.missing+" RC. Jogue no Salão de Jogos para ganhar RC!" : "Insufficient RC: need "+res.missing+" more RC. Play in the Game Hall to earn RC!")
            : (pt ? "Já está no nível máximo." : "Already at max level.");
          return;
        }
        if(ctx.rerender) ctx.rerender();
      };
    });

    // Roadmap voting
    document.querySelectorAll("[data-rm-vote]").forEach(function(btn){
      btn.onclick = function(){
        toggleRoadmapVote(btn.getAttribute("data-rm-vote"));
        if(ctx.rerender) ctx.rerender();
      };
    });
  }
}

var api = {
  ELEMENTS: ELEMENTS, TIERS: TIERS, RANKS: RANKS, GAMES: VERSO_GAMES, FOUNDER_ONE: FOUNDER_ONE, UPGRADE_COSTS: UPGRADE_COSTS,
  cosmicFingerprintSVG: cosmicFingerprintSVG, cosmicGlyphSVG: cosmicGlyphSVG, renderAvatarSVG: renderAvatarSVG,
  parseRelicKey: parseRelicKey, getProfile: getProfile, getCoins: getCoins, addCoins: addCoins, spendCoins: spendCoins,
  getRank: getRank, getUpgrades: getUpgrades, buyUpgrade: buyUpgrade, getInventory: getInventory, saveInventory: saveInventory, 
  renderBehind: renderBehind, renderNewsletter: renderNewsletter, renderVersoTeaser: renderVersoTeaser,
  renderApoiar: renderApoiar, renderMural: renderMural, renderPortal: renderPortal, renderCofre: renderCofre,
  renderPrivacy: renderPrivacy, renderTerms: renderTerms, bindVerso: bindVerso
};

api.pvpArenaHTML = pvpArenaHTML; api.isPaidMemberProfile = isPaidMemberProfile;
window.ROCKET_VERSO = api;
window.ROCKETVERSO = {
  getProfile: getProfile, getCoins: getCoins, addCoins: addCoins, spendCoins: spendCoins,
  getRank: getRank, getUpgrades: getUpgrades, buyUpgrade: buyUpgrade, renderAvatarSVG: renderAvatarSVG, renderAvatar: renderAvatar,
  GAMES: VERSO_GAMES, RANKS: RANKS, ELEMENTS: ELEMENTS, getInventory: getInventory, saveInventory: saveInventory
};
})();
