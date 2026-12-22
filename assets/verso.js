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
  fundador: { key:"fundador", pt:"Fundador", en:"Founder", color:"#FBBF24", price:"R$ 30/mês", priceEn:"R$ 30/mo" },
  membro:   { key:"membro",   pt:"Membro",   en:"Member",  color:"#38BDF8", price:"R$ 15/mês", priceEn:"R$ 15/mo" },
  apoiador: { key:"apoiador", pt:"Apoiador", en:"Supporter", color:"#34D399", price:"R$ 5/mês", priceEn:"R$ 5/mo" },
  preview:  { key:"preview",  pt:"Prévia",   en:"Preview", color:"#A78BFA", price:"Demo", priceEn:"Demo" }
};

var FOUNDER_ONE = {
  name: "Abir",
  rolePt: "Guardião da ROCKET.DEV",
  roleEn: "Guardian of ROCKET.DEV",
  serial: "#0001",
  tier: "fundador",
  element: "eter",
  key: "RK-F001-ABIR",
  createdAt: "2026-12-21"
};

var ROADMAP_ITEMS = [
  { id:"win-sign", pt:"Assinatura digital oficial para os executáveis Windows", en:"Official digital code signing for Windows executables", descPt:"Elimina o aviso do Windows SmartScreen nos instaladores e ferramentas portáteis.", descEn:"Removes the Windows SmartScreen prompt on portable tools." },
  { id:"android-pwa", pt:"Novos apps Android & Mobile-First (PWA offline)", en:"New Android & Mobile-First apps (offline PWA)", descPt:"Expansão da linha iniciada com o OS Mobile Pro para agenda, estoque móvel e checklists.", descEn:"Expanding the line started with OS Mobile Pro for scheduling, mobile inventory and checklists." },
  { id:"fiscal-reports", pt:"Módulos extras de relatórios financeiros e DRE", en:"Extra financial & income statement (DRE) report modules", descPt:"Mais indicadores, comparativos mensais e modelos prontos de exportação para contabilidade.", descEn:"More indicators, monthly comparisons and accounting-ready export templates." },
  { id:"verso-s2", pt:"Temporada 2 do ROCKET.VERSO e novos jogos exclusivos", en:"ROCKET.VERSO Season 2 & new exclusive games", descPt:"Novas relíquias visuais, desafios sazonais e mini-jogos leves no Cofre.", descEn:"New visual relics, seasonal challenges and lightweight mini-games inside the Vault." },
  { id:"backup-sync", pt:"Sincronização opcional criptografada de backups", en:"Optional encrypted backup sync", descPt:"Camada opcional mantendo privacidade local em primeiro lugar.", descEn:"Optional layer keeping local-first privacy." }
];

var DEVLOG_ENTRIES = [
  { date:"21/12/2026", titlePt:"Lançamento do ROCKET.VERSO", titleEn:"ROCKET.VERSO launch", bodyPt:"Estreia do Mapa Estelar interativo com 5 constelações, Portal com Ritual de Entrada, Cofre do Viajante, Identidade Cósmica procedural em SVG e planos de apoio transparentes.", bodyEn:"Launch of the interactive Star Map with 5 constellations, Portal with Entry Ritual, Traveler Vault, procedural SVG Cosmic Identity and transparent support tiers." },
  { date:"21/12/2026", titlePt:"OS Mobile Pro v1.0.0 — linha Android & Mobile-First", titleEn:"OS Mobile Pro v1.0.0 — Android & Mobile-First line", bodyPt:"Primeiro PWA instalável da ROCKET.DEV, hospedado online em apps/os-mobile-free/, 100% offline, com assinatura por toque, fotos comprimidas e projeto Kotlin/WebView.", bodyEn:"First installable ROCKET.DEV PWA, hosted online at apps/os-mobile-free/, 100% offline, with touch signature, compressed photos and a Kotlin/WebView project." },
  { date:"21/12/2026", titlePt:"BackupVault Pro v1.0.0 — cofres AES-256-GCM", titleEn:"BackupVault Pro v1.0.0 — AES-256-GCM vaults", bodyPt:"Ferramenta Windows portátil em Go puro para backup criptografado, manifesto SHA-256, verificação de integridade, proteção anti-Zip-Slip e agendamento.", bodyEn:"Portable Windows tool in pure Go for encrypted backups, SHA-256 manifests, integrity verification, anti-Zip-Slip restore and scheduling." },
  { date:"21/12/2026", titlePt:"Gestão Pro v1.0.0 — caixa, estoque, PDV e DRE", titleEn:"Gestão Pro v1.0.0 — cash flow, inventory, POS & DRE", bodyPt:"Aplicativo local Windows com interface web embutida, baixa automática de estoque, CMV/lucro, alertas de reposição, 3 CSVs e backups automáticos.", bodyEn:"Local Windows app with embedded web UI, automatic stock deduction, COGS/profit, restock alerts, 3 CSVs and automatic backups." },
  { date:"21/12/2026", titlePt:"NetWatch Pro v1.0.0 & SecAudit Pro v1.0.0", titleEn:"NetWatch Pro v1.0.0 & SecAudit Pro v1.0.0", bodyPt:"Ferramentas portáteis de TI e auditoria para Windows com modo somente leitura, baseline/diff, pontuação 0–100 e relatórios executivos HTML/PDF.", bodyEn:"Portable Windows IT and audit tools with read-only mode, baseline/diff, 0–100 scoring and executive HTML/PDF reports." }
];

function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]});}

/* ---------- deterministic PRNG ---------- */
function hashFNV1a(str){
  var h = 2166136261 >>> 0;
  var s = String(str || "ROCKET");
  for(var i=0;i<s.length;i++){
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return h >>> 0;
}
function mulberry32(a){
  return function(){
    var t = (a += 0x6D2B79F5) >>> 0;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* ---------- procedural SVG generators ---------- */
function cosmicFingerprintSVG(seedStr, elementKey, size){
  var el = ELEMENTS[elementKey] || ELEMENTS.eter;
  var sz = size || 160;
  var h = hashFNV1a("FP:" + seedStr + ":" + el.key);
  var rnd = mulberry32(h);
  var uid = "fp" + (h & 0xffffff).toString(16);
  var cx = 100, cy = 100;
  var paths = [];
  var nodes = [];
  var rings = 7 + Math.floor(rnd()*3); // 7..9 rings
  var waveFreq1 = 2 + Math.floor(rnd()*4);
  var waveFreq2 = 3 + Math.floor(rnd()*5);
  var phase1 = rnd() * Math.PI * 2;
  var phase2 = rnd() * Math.PI * 2;

  for(var rIdx=0; rIdx<rings; rIdx++){
    var baseR = 16 + rIdx * (74 / rings);
    var segs = 2 + Math.floor(rnd()*3);
    var offsetA = rnd() * Math.PI * 2;
    var gapTotal = 0.35 + rnd()*0.55;
    var segSpan = (Math.PI * 2 - gapTotal) / segs;
    for(var s=0; s<segs; s++){
      var a0 = offsetA + s * (segSpan + gapTotal/segs);
      var a1 = a0 + segSpan * (0.72 + rnd()*0.28);
      var steps = 22;
      var d = "";
      var sx=0, sy=0, ex=0, ey=0;
      for(var k=0; k<=steps; k++){
        var t = k / steps;
        var ang = a0 + (a1 - a0) * t;
        var wobble = Math.sin(ang * waveFreq1 + phase1 + rIdx*0.5) * (1.8 + rIdx*0.28)
                   + Math.cos(ang * waveFreq2 + phase2 - rIdx*0.35) * 1.4;
        var rr = baseR + wobble;
        var px = cx + Math.cos(ang) * rr;
        var py = cy + Math.sin(ang) * rr;
        d += (k===0 ? "M" : "L") + px.toFixed(1) + " " + py.toFixed(1) + " ";
        if(k===0){sx=px;sy=py;}
        if(k===steps){ex=px;ey=py;}
      }
      var op = (0.45 + (rIdx / rings) * 0.45).toFixed(2);
      var sw = (1.2 + (rIdx % 2 === 0 ? 0.5 : 0)).toFixed(1);
      paths.push('<path d="'+d.trim()+'" fill="none" stroke="url(#'+uid+')" stroke-width="'+sw+'" stroke-linecap="round" opacity="'+op+'"/>');
      if(rnd() > 0.58){
        nodes.push('<circle cx="'+ex.toFixed(1)+'" cy="'+ey.toFixed(1)+'" r="'+(1.5+rnd()*1.5).toFixed(1)+'" fill="'+el.color2+'" opacity="0.92"/>');
      }
      if(rIdx===rings-1 && s===0){
        nodes.push('<circle cx="'+sx.toFixed(1)+'" cy="'+sy.toFixed(1)+'" r="2.6" fill="#EEF2F8" opacity="0.9"/>');
      }
    }
  }
  return '<svg class="rv-svg rv-fp" viewBox="0 0 200 200" width="'+sz+'" height="'+sz+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Impressão Digital Cósmica">'
    +'<defs><linearGradient id="'+uid+'" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="'+el.color+'"/><stop offset="100%" stop-color="'+el.color2+'"/></linearGradient></defs>'
    +'<circle cx="100" cy="100" r="95" fill="#0B101D" stroke="'+el.color+'" stroke-opacity="0.28" stroke-width="1.2"/>'
    +'<circle cx="100" cy="100" r="6" fill="'+el.color+'" opacity="0.85"/>'
    +'<circle cx="100" cy="100" r="2.4" fill="#EEF2F8"/>'
    +paths.join("")+nodes.join("")+'</svg>';
}

function cosmicGlyphSVG(seedStr, elementKey, size){
  var el = ELEMENTS[elementKey] || ELEMENTS.eter;
  var sz = size || 120;
  var h = hashFNV1a("GL:" + seedStr + ":" + el.key);
  var rnd = mulberry32(h);
  var uid = "gl" + (h & 0xffffff).toString(16);
  var sides = 5 + Math.floor(rnd()*4); // 5..8 symmetry
  var rot = (rnd() * Math.PI) / sides;
  var outerR = 76;
  var midR = 42 + rnd()*16;
  var innerR = 18 + rnd()*12;
  var ptsOuter = [], ptsStar = [], spokes = [], dots = [];

  for(var i=0;i<sides;i++){
    var a = rot + (i * Math.PI * 2) / sides;
    var aMid = a + Math.PI / sides;
    var ox = 100 + Math.cos(a) * outerR;
    var oy = 100 + Math.sin(a) * outerR;
    var mx = 100 + Math.cos(aMid) * midR;
    var my = 100 + Math.sin(aMid) * midR;
    var ix = 100 + Math.cos(a) * innerR;
    var iy = 100 + Math.sin(a) * innerR;
    ptsOuter.push(ox.toFixed(1)+","+oy.toFixed(1));
    ptsStar.push(ox.toFixed(1)+","+oy.toFixed(1), mx.toFixed(1)+","+my.toFixed(1));
    spokes.push('<line x1="100" y1="100" x2="'+ox.toFixed(1)+'" y2="'+oy.toFixed(1)+'" stroke="'+el.color+'" stroke-opacity="0.35" stroke-width="1"/>');
    dots.push('<circle cx="'+ox.toFixed(1)+'" cy="'+oy.toFixed(1)+'" r="3.2" fill="'+el.color2+'"/>');
    if(i%2===0){
      dots.push('<circle cx="'+ix.toFixed(1)+'" cy="'+iy.toFixed(1)+'" r="2.1" fill="#EEF2F8" opacity="0.85"/>');
    }
  }
  var orbitTilt = Math.floor(rnd()*180);
  var extraRing = rnd() > 0.4 ? '<ellipse cx="100" cy="100" rx="84" ry="'+(30+Math.floor(rnd()*28))+'" transform="rotate('+orbitTilt+' 100 100)" fill="none" stroke="'+el.color2+'" stroke-opacity="0.35" stroke-width="1.2" stroke-dasharray="4 4"/>' : "";

  return '<svg class="rv-svg rv-glyph" viewBox="0 0 200 200" width="'+sz+'" height="'+sz+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Glifo Único">'
    +'<defs><linearGradient id="'+uid+'" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="'+el.color+'"/><stop offset="100%" stop-color="'+el.color2+'"/></linearGradient></defs>'
    +'<circle cx="100" cy="100" r="94" fill="#0B101D" stroke="'+el.color+'" stroke-opacity="0.32" stroke-width="1.4"/>'
    +'<circle cx="100" cy="100" r="84" fill="none" stroke="'+el.color+'" stroke-opacity="0.16" stroke-width="1"/>'
    +extraRing
    +spokes.join("")
    +'<polygon points="'+ptsOuter.join(" ")+'" fill="none" stroke="url(#'+uid+')" stroke-width="1.6" opacity="0.6"/>'
    +'<polygon points="'+ptsStar.join(" ")+'" fill="'+el.color+'" fill-opacity="0.12" stroke="url(#'+uid+')" stroke-width="2"/>'
    +'<circle cx="100" cy="100" r="'+innerR.toFixed(1)+'" fill="#0F1420" stroke="'+el.color2+'" stroke-width="1.8"/>'
    +'<circle cx="100" cy="100" r="5" fill="'+el.color+'"/>'
    +dots.join("")+'</svg>';
}

function certificateSVG(profile, lang){
  var el = ELEMENTS[profile.element] || ELEMENTS.eter;
  var tr = TIERS[profile.tier] || TIERS.preview;
  var isPt = lang !== "en";
  var title = isPt ? "CERTIFICADO DE RELÍQUIA CÓSMICA" : "COSMIC RELIC CERTIFICATE";
  var sub = isPt ? ("ROCKET.VERSO · " + tr.pt.toUpperCase()) : ("ROCKET.VERSO · " + tr.en.toUpperCase());
  var issued = isPt ? "Emitido em " : "Issued on ";
  var dateStr = (profile.createdAt || new Date().toISOString().slice(0,10)).slice(0,10);
  var elemLabel = isPt ? el.pt : el.en;
  var sigLabel = isPt ? "Abir — Guardião da ROCKET.DEV" : "Abir — Guardian of ROCKET.DEV";
  var fp = cosmicFingerprintSVG(profile.key || profile.serial, profile.element, 150)
    .replace('<svg ','<svg x="60" y="210" ');
  var gl = cosmicGlyphSVG(profile.key || profile.serial, profile.element, 150)
    .replace('<svg ','<svg x="690" y="210" ');

  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 560" width="900" height="560">'
    +'<defs><linearGradient id="cbg" x1="0%" y1="0%" x2="100%" y2="100%"><stop offset="0%" stop-color="#0B0F19"/><stop offset="100%" stop-color="#171D2C"/></linearGradient>'
    +'<linearGradient id="cbar" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stop-color="#60A5FA"/><stop offset="25%" stop-color="#34D399"/><stop offset="50%" stop-color="#FBBF24"/><stop offset="75%" stop-color="#FB7185"/><stop offset="100%" stop-color="#A78BFA"/></linearGradient></defs>'
    +'<rect width="900" height="560" rx="22" fill="url(#cbg)"/>'
    +'<rect x="16" y="16" width="868" height="528" rx="16" fill="none" stroke="'+tr.color+'" stroke-opacity="0.45" stroke-width="2"/>'
    +'<rect x="26" y="26" width="848" height="4" rx="2" fill="url(#cbar)"/>'
    +'<text x="450" y="80" text-anchor="middle" fill="'+el.color2+'" font-family="sans-serif" font-size="14" font-weight="700" letter-spacing="4">'+esc(sub)+'</text>'
    +'<text x="450" y="122" text-anchor="middle" fill="#EEF2F8" font-family="sans-serif" font-size="30" font-weight="800">'+esc(title)+'</text>'
    +'<text x="450" y="160" text-anchor="middle" fill="#A3ADC2" font-family="sans-serif" font-size="15">'+(isPt?"Este documento certifica a identidade cósmica de":"This document certifies the cosmic identity of")+'</text>'
    +'<text x="450" y="232" text-anchor="middle" fill="#EEF2F8" font-family="sans-serif" font-size="40" font-weight="800">'+esc(profile.name)+'</text>'
    +'<rect x="330" y="256" width="240" height="36" rx="18" fill="'+tr.color+'" fill-opacity="0.14" stroke="'+tr.color+'" stroke-opacity="0.55"/>'
    +'<text x="450" y="279" text-anchor="middle" fill="'+tr.color+'" font-family="monospace" font-size="16" font-weight="700">'+esc(profile.serial)+' · '+esc(isPt?tr.pt:tr.en)+'</text>'
    +'<text x="450" y="330" text-anchor="middle" fill="'+el.color+'" font-family="sans-serif" font-size="16" font-weight="700">'+(isPt?"Elemento de Origem: ":"Origin Element: ")+esc(elemLabel)+'</text>'
    +'<text x="450" y="362" text-anchor="middle" fill="#A3ADC2" font-family="monospace" font-size="13">'+(isPt?"Chave: ":"Key: ")+esc(profile.key || "—")+' · '+esc(issued+dateStr)+'</text>'
    +fp+gl
    +'<line x1="290" y1="455" x2="610" y2="455" stroke="#A3ADC2" stroke-opacity="0.35"/>'
    +'<text x="450" y="482" text-anchor="middle" fill="#EEF2F8" font-family="sans-serif" font-size="16" font-weight="700">'+esc(sigLabel)+'</text>'
    +'<text x="450" y="508" text-anchor="middle" fill="#A3ADC2" font-family="sans-serif" font-size="12">ROCKET.DEV · ROCKET.VERSO</text>'
    +'</svg>';
}

/* ---------- relic key parser ---------- */
function parseRelicKey(raw){
  var k = String(raw || "").trim().toUpperCase().replace(/\s+/g,"");
  if(!/^RK-[A-Z0-9]{4}-[A-Z0-9]{4}$/.test(k)) return null;
  if(k === "RK-DEMO-0001"){
    return { key:k, tier:"preview", serial:"DEMO-0001", isDemo:true };
  }
  var parts = k.split("-");
  var p1 = parts[1], p2 = parts[2];
  var h = hashFNV1a("KEY:" + k);
  var num = String(2 + (h % 99)).padStart(4,"0");
  if(p1 === "FND1" || p1 === "FND0" || /^F0\d\d$/.test(p1) || p1 === "F100" || p1.indexOf("FND")===0){
    var m = p1.match(/^F(0\d\d|100)$/);
    var ser = m ? ("#" + ("0" + m[1]).slice(-4)) : ("#" + num);
    if(ser === "#0001") ser = "#0002";
    return { key:k, tier:"fundador", serial:ser, isDemo:false };
  }
  if(p1.indexOf("MEM") === 0){
    return { key:k, tier:"membro", serial:"MEM-" + p2, isDemo:false };
  }
  if(p1.indexOf("APO") === 0){
    return { key:k, tier:"apoiador", serial:"APO-" + p2, isDemo:false };
  }
  return { key:k, tier:"apoiador", serial:"RV-" + p2, isDemo:false };
}

/* ---------- storage helpers ---------- */
function getJSON(k, fb){ try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; }catch(e){ return fb; } }
function setJSON(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); return true; }catch(e){ return false; } }
function getProfile(){ return getJSON("rocketverso_profile", null); }
function saveProfile(p){ return setJSON("rocketverso_profile", p); }
function clearProfile(){ try{ localStorage.removeItem("rocketverso_profile"); }catch(e){} }
function getScores(){
  var s = getJSON("rocketverso_scores", null);
  if(!s || typeof s !== "object") return { orbita:[], constelacao:[] };
  return {
    orbita: Array.isArray(s.orbita) ? s.orbita : [],
    constelacao: Array.isArray(s.constelacao) ? s.constelacao : []
  };
}
function getRoadmapVotes(){
  var v = getJSON("rocketverso_roadmap_votes", []);
  return Array.isArray(v) ? v : [];
}
function toggleRoadmapVote(id){
  var v = getRoadmapVotes();
  var idx = v.indexOf(id);
  if(idx >= 0) v.splice(idx, 1); else v.push(id);
  setJSON("rocketverso_roadmap_votes", v);
  return v;
}
function getNewsletter(){ return getJSON("rocketverso_newsletter", null); }

/* ---------- star map geometry ---------- */
function buildStarMapData(profile){
  // 100 founder slots: #0001 occupied by Abir, #0002..#0100 open (unless local profile is a founder with that serial)
  var stars = [];
  // Founder #0001 at center of Eter
  stars.push({
    id:"f-0001", occupied:true, isFounderOne:true,
    name: FOUNDER_ONE.name, rolePt: FOUNDER_ONE.rolePt, roleEn: FOUNDER_ONE.roleEn,
    serial: FOUNDER_ONE.serial, tier: "fundador", element: "eter", key: FOUNDER_ONE.key,
    x: 500, y: 275
  });

  var localSerial = profile ? profile.serial : null;
  var localPlaced = false;

  for(var n=2; n<=100; n++){
    var ser = "#" + String(n).padStart(4,"0");
    var elKey = ELEMENT_KEYS[(n - 2) % 5];
    var el = ELEMENTS[elKey];
    var rnd = mulberry32(hashFNV1a("SLOT:" + ser));
    var angle = ((n - 2) / 5) * 2.39996 + rnd()*0.35; // golden angle spread per constellation
    var dist = 34 + Math.sqrt(((n - 2) % 20 + 1) / 20) * (elKey === "eter" ? 96 : 118);
    var x = Math.max(42, Math.min(958, el.cx + Math.cos(angle) * dist * 1.18));
    var y = Math.max(46, Math.min(514, el.cy + Math.sin(angle) * dist * 0.88));
    if(profile && profile.tier === "fundador" && localSerial === ser){
      localPlaced = true;
      stars.push({
        id:"local", occupied:true, isLocal:true,
        name: profile.name, serial: profile.serial, tier: profile.tier, element: profile.element, key: profile.key,
        x: x, y: y
      });
    } else {
      stars.push({
        id:"slot-"+n, occupied:false, serial: ser, tier:"fundador", element: elKey,
        x: x, y: y
      });
    }
  }

  if(profile && !localPlaced){
    var pel = ELEMENTS[profile.element] || ELEMENTS.eter;
    var prnd = mulberry32(hashFNV1a("LOCAL:" + (profile.key || profile.serial)));
    var pa = prnd() * Math.PI * 2;
    var pd = 42 + prnd() * 55;
    stars.push({
      id:"local", occupied:true, isLocal:true,
      name: profile.name, serial: profile.serial, tier: profile.tier, element: profile.element, key: profile.key,
      x: Math.max(46, Math.min(954, pel.cx + Math.cos(pa)*pd)),
      y: Math.max(48, Math.min(512, pel.cy + Math.sin(pa)*pd))
    });
  }
  return stars;
}

/* ---------- shared UI blocks ---------- */
function renderBehind(ctx){
  var pt = ctx.lang === "pt";
  var glyph = cosmicGlyphSVG(FOUNDER_ONE.key, FOUNDER_ONE.element, 88);
  return '<section class="blk"><div class="wrap"><div class="rv-behind">'
    +'<div class="rv-behind-avatar">'+glyph+'<span class="rv-badge-gold">'+(pt?"Fundador #0001":"Founder #0001")+'</span></div>'
    +'<div class="rv-behind-body">'
    +'<p class="eyebrow">'+(pt?"Quem está por trás":"Who is behind ROCKET.DEV")+'</p>'
    +'<h2>'+(pt?"Abir — criador e Guardião da ROCKET.DEV":"Abir — creator and Guardian of ROCKET.DEV")+'</h2>'
    +'<p>'+(pt
      ?"A ROCKET.DEV é um estúdio independente brasileiro criado e mantido por Abir. O foco é direto: desenvolver ferramentas práticas de gestão, TI, segurança e produtividade para Windows, Android e Web — leves, sem mensalidades abusivas e com amostra gratuita para você testar antes de decidir."
      :"ROCKET.DEV is an independent Brazilian studio created and maintained by Abir. The focus is straightforward: practical management, IT, security and productivity tools for Windows, Android and Web — lightweight, free of inflated subscriptions and always offering a free sample to test first.")+'</p>'
    +'<p class="rv-muted">'+(pt
      ?"Sem investidores anônimos, sem números inflados e sem promessas irreais. Cada ferramenta publicada aqui é construída, testada e documentada com transparência."
      :"No anonymous investors, no inflated numbers and no unrealistic promises. Every tool published here is built, tested and documented transparently.")+'</p>'
    +'<div class="cta-row" style="margin-top:14px"><a class="btn sm" href="#/apoiar">'+(pt?"Apoiar o projeto":"Support the project")+'</a><a class="btn ghost sm" href="#/mural">'+(pt?"Ver no Mapa Estelar":"View on Star Map")+'</a><a class="btn ghost sm" href="mailto:abirsotnas2014@gmail.com">abirsotnas2014@gmail.com</a></div>'
    +'</div></div></div></section>';
}

function renderNewsletter(ctx, idSuffix){
  var pt = ctx.lang === "pt";
  var saved = getNewsletter();
  var sid = "nl_" + (idSuffix || "main");
  return '<section class="blk" style="padding-top:10px"><div class="wrap"><div class="rv-news">'
    +'<div><p class="eyebrow">'+(pt?"Lista de avisos · Lançamentos & Vagas":"Updates list · Releases & Openings")+'</p>'
    +'<h3>'+(pt?"Receba avisos de novas ferramentas e abertura de assinaturas":"Get notified about new tools and membership openings")+'</h3>'
    +'<p class="rv-muted">'+(pt?"Sem spam. Usamos seu e-mail apenas para avisar lançamentos da ROCKET.DEV e novidades do ROCKET.VERSO.":"No spam. We only use your email for ROCKET.DEV releases and ROCKET.VERSO updates.")+'</p></div>'
    +'<form class="rv-news-form" data-nl-form="'+sid+'">'
    +'<input type="email" required placeholder="'+(pt?"seu@email.com":"you@email.com")+'" aria-label="Email" value="'+(saved&&saved.email?esc(saved.email):"")+'">'
    +'<button class="btn sm" type="submit">'+(pt?"Quero ser avisado":"Notify me")+'</button>'
    +'</form>'
    +'<div class="rv-news-msg" data-nl-msg="'+sid+'">'+(saved&&saved.email?(pt
      ?'✓ E-mail salvo neste dispositivo (<b>'+esc(saved.email)+'</b>). Para confirmar direto na caixa do Guardião: <a href="mailto:abirsotnas2014@gmail.com?subject=Lista%20de%20avisos%20ROCKET.DEV&body=Quero%20receber%20avisos%20no%20e-mail%20'+encodeURIComponent(saved.email)+'">enviar confirmação por e-mail</a>.'
      :'✓ Email saved on this device (<b>'+esc(saved.email)+'</b>). To confirm directly with the Guardian: <a href="mailto:abirsotnas2014@gmail.com?subject=ROCKET.DEV%20Updates%20List&body=Please%20add%20'+encodeURIComponent(saved.email)+'">send email confirmation</a>.'):"")+'</div>'
    +'</div></div></section>';
}

function renderVersoTeaser(ctx){
  var pt = ctx.lang === "pt";
  var prof = getProfile();
  return '<section class="blk" style="padding-top:12px"><div class="wrap"><div class="rv-teaser">'
    +'<div class="rv-teaser-text">'
    +'<p class="eyebrow">ROCKET.VERSO · '+(pt?"Comunidade & Relíquias":"Community & Relics")+'</p>'
    +'<h2>'+(pt?"Apoie a ROCKET.DEV e forje sua Identidade Cósmica":"Support ROCKET.DEV and forge your Cosmic Identity")+'</h2>'
    +'<p>'+(pt
      ?"Membros e Fundadores desbloqueiam versões completas das ferramentas, ganham uma estrela numerada no Mapa Estelar público, Impressão Digital Cósmica e Glifo Único em SVG, certificado imprimível, voto no roadmap e acesso ao Cofre."
      :"Members and Founders unlock full versions of ROCKET.DEV tools, earn a numbered star on the public Star Map, a procedural SVG Cosmic Fingerprint and Unique Glyph, printable certificate, roadmap voting and Vault access.")+'</p>'
    +'<div class="cta-row"><a class="btn" href="#/apoiar">'+(pt?"Conhecer os planos":"Explore plans")+'</a>'
    +'<a class="btn ghost" href="#/portal">'+(prof?(pt?"Entrar no Cofre":"Open Vault"):(pt?"Testar Portal (RK-DEMO-0001)":"Try Portal (RK-DEMO-0001)"))+'</a>'
    +'<a class="btn ghost" href="#/mural">'+(pt?"Explorar Mapa Estelar":"Explore Star Map")+'</a></div>'
    +'</div>'
    +'<div class="rv-teaser-art">'+cosmicFingerprintSVG("RK-DEMO-0001","eter",128)+cosmicGlyphSVG("RK-DEMO-0001","ar",108)+'</div>'
    +'</div></div></section>';
}

/* ---------- views ---------- */
function renderApoiar(ctx){
  var pt = ctx.lang === "pt";
  var plans = ctx.plans || {};
  function planBtn(key, labelPt, labelEn, cls){
    var url = plans[key] || "";
    var label = pt ? labelPt : labelEn;
    if(url) return '<a class="btn '+(cls||"")+' block" href="'+esc(url)+'" target="_blank" rel="noopener">'+label+' →</a>';
    return '<button type="button" class="btn '+(cls||"")+' block" data-plan-modal="'+key+'">'+label+' →</button>';
  }

  return '<div class="wrap">'
    +'<div class="page-h"><p class="eyebrow">ROCKET.VERSO · '+(pt?"Apoio & Membros":"Support & Members")+'</p>'
    +'<h1>'+(pt?"Apoie o desenvolvimento independente da ROCKET.DEV":"Support independent development at ROCKET.DEV")+'</h1>'
    +'<p>'+(pt?"Sua assinatura financia diretamente novas ferramentas Windows, Android e Web, infraestrutura, atualizações contínuas e projetos abertos — com transparência total e relíquias exclusivas no ROCKET.VERSO.":"Your membership directly funds new Windows, Android and Web tools, infrastructure, ongoing updates and open projects — with full transparency and exclusive ROCKET.VERSO relics.")+'</p></div>'

    +'<div class="rv-transparency">'
    +'<div class="rv-tr-item"><b>'+(pt?"Para onde vai o apoio":"Where support goes")+'</b><p>'+(pt?"Infraestrutura e domínio próprio, assinatura digital dos executáveis Windows, tempo dedicado para novas ferramentas e manutenção contínua das existentes.":"Infrastructure and custom domain, digital code signing for Windows executables, dedicated time for new tools and continuous maintenance.")+'</p></div>'
    +'<div class="rv-tr-item"><b>'+(pt?"Metas transparentes":"Transparent milestones")+'</b><p>'+(pt?"10 membros: domínio e infraestrutura dedicados · 30 membros: certificado de assinatura Windows · 100 Fundadores: expansão completa da Temporada 2.":"10 members: dedicated domain & infra · 30 members: Windows code-signing cert · 100 Founders: full Season 2 expansion.")+'</p></div>'
    +'<div class="rv-tr-item"><b>'+(pt?"Estado real dos Fundadores":"Real Founder count")+'</b><p>'+(pt?"<b>1 de 100</b> ocupado (#0001 — Abir, Guardião). <b>99 vagas numeradas abertas</b> (#0002 a #0100). Sem números inflados.":"<b>1 of 100</b> claimed (#0001 — Abir, Guardian). <b>99 numbered spots open</b> (#0002 to #0100). No inflated numbers.")+'</p></div>'
    +'</div>'

    +'<div class="sec-h" style="margin-top:34px"><div><h2>'+(pt?"Planos do ROCKET.VERSO":"ROCKET.VERSO Plans")+'</h2><p>'+(pt?"Escolha o nível de apoio e garanta sua Relíquia Cósmica.":"Choose your support tier and claim your Cosmic Relic.")+'</p></div><a class="btn ghost sm" href="#/portal">'+(pt?"Já tenho uma Chave de Relíquia":"I already have a Relic Key")+'</a></div>'

    +'<div class="rv-tiers">'
    +'<article class="card rv-tier">'
      +'<div class="bd"><span class="tag" style="align-self:flex-start">'+(pt?"Nível 1 · Comunidade":"Tier 1 · Community")+'</span>'
      +'<h3>'+(pt?"Apoiador":"Supporter")+'</h3>'
      +'<div class="price">R$ 5<small>'+(pt?"/mês":"/mo")+'</small></div>'
      +'<p>'+(pt?"Para incentivar o projeto e gravar sua estrela no Mapa Estelar público.":"To back the project and place your star on the public Star Map.")+'</p>'
      +'<ul class="rv-ul"><li>'+(pt?"Nome e estrela no Mapa Estelar público":"Name & star on the public Star Map")+'</li><li>'+(pt?"Impressão Digital Cósmica + Glifo Único SVG":"Cosmic Fingerprint + Unique Glyph SVG")+'</li><li>'+(pt?"Acesso ao Portal e ao Cofre":"Portal & Vault access")+'</li><li>'+(pt?"Certificado digital de Apoiador":"Digital Supporter Certificate")+'</li></ul>'
      +planBtn("apoiador","Assinar plano","Subscribe","ghost")+'</div></article>'

    +'<article class="card rv-tier rv-tier-pop">'
      +'<div class="bd"><span class="tag" style="align-self:flex-start">'+(pt?"Nível 2 · Recomendado":"Tier 2 · Recommended")+'</span>'
      +'<h3>'+(pt?"Membro":"Member")+'</h3>'
      +'<div class="price">R$ 15<small>'+(pt?"/mês":"/mo")+'</small></div>'
      +'<p>'+(pt?"Acesso completo às ferramentas ROCKET.DEV e às experiências do ROCKET.VERSO.":"Full access to ROCKET.DEV tools and ROCKET.VERSO experiences.")+'</p>'
      +'<ul class="rv-ul"><li>'+(pt?"Tudo do plano Apoiador":"Everything in Supporter")+'</li><li>'+(pt?"Versões completas das ferramentas ROCKET.DEV":"Full versions of ROCKET.DEV tools")+'</li><li>'+(pt?"Acesso antecipado a lançamentos":"Early access to releases")+'</li><li>'+(pt?"Jogos exclusivos do ROCKET.VERSO":"Exclusive ROCKET.VERSO games")+'</li><li>'+(pt?"Voto no roadmap e Devlog exclusivo":"Roadmap voting & exclusive Devlog")+'</li></ul>'
      +planBtn("membro","Tornar-se Membro","Become a Member","")+'</div></article>'

    +'<article class="card rv-tier rv-tier-gold">'
      +'<div class="bd"><span class="tag" style="align-self:flex-start">'+(pt?"Nível 3 · Limitado a 100 vagas":"Tier 3 · Limited to 100 spots")+'</span>'
      +'<h3>'+(pt?"Fundador":"Founder")+'</h3>'
      +'<div class="price">R$ 30<small>'+(pt?"/mês":"/mo")+'</small></div>'
      +'<p>'+(pt?"Edição numerada perpétua (#0002 a #0100 abertas · #0001 ocupado por Abir).":"Perpetual numbered edition (#0002–#0100 open · #0001 claimed by Abir).")+'</p>'
      +'<ul class="rv-ul"><li>'+(pt?"Tudo do plano Membro":"Everything in Member")+'</li><li>'+(pt?"Estrela dourada maior de Fundador no Mapa Estelar":"Larger golden Founder star on the Star Map")+'</li><li>'+(pt?"Número de série perpétuo gravado (#0002–#0100)":"Perpetual serial number engraved (#0002–#0100)")+'</li><li>'+(pt?"Certificado de Fundador + créditos permanentes no site":"Founder Certificate + permanent site credits")+'</li><li>'+(pt?"Acesso vitalício às relíquias da 1ª temporada":"Lifetime access to Season 1 relics")+'</li></ul>'
      +planBtn("fundador","Tornar-se Fundador","Become a Founder","")+'</div></article>'
    +'</div>'

    +'<div class="sec-h" style="margin-top:38px"><div><h2>'+(pt?"Comparativo de Relíquias e Benefícios":"Relics & Benefits Comparison")+'</h2></div></div>'
    +'<div class="rv-table-wrap"><table class="rv-table"><thead><tr><th>'+(pt?"Benefício / Relíquia":"Benefit / Relic")+'</th><th>'+(pt?"Apoiador (R$ 5)":"Supporter (R$ 5)")+'</th><th>'+(pt?"Membro (R$ 15)":"Member (R$ 15)")+'</th><th>'+(pt?"Fundador (R$ 30)":"Founder (R$ 30)")+'</th></tr></thead><tbody>'
    +'<tr><td>'+(pt?"Estrela no Mapa Estelar público":"Star on public Star Map")+'</td><td>✓</td><td>✓</td><td>'+(pt?"★ Dourada maior":"★ Larger gold")+'</td></tr>'
    +'<tr><td>'+(pt?"Impressão Digital Cósmica + Glifo SVG":"Cosmic Fingerprint + Glyph SVG")+'</td><td>✓</td><td>✓</td><td>✓</td></tr>'
    +'<tr><td>'+(pt?"Portal, Cofre e Certificado imprimível":"Portal, Vault & printable Certificate")+'</td><td>✓</td><td>✓</td><td>'+(pt?"✓ Certificado Fundador":"✓ Founder Cert")+'</td></tr>'
    +'<tr><td>'+(pt?"Versões completas das ferramentas ROCKET.DEV":"Full versions of ROCKET.DEV tools")+'</td><td>—</td><td>✓</td><td>✓</td></tr>'
    +'<tr><td>'+(pt?"Acesso antecipado, Devlog e voto no Roadmap":"Early access, Devlog & Roadmap voting")+'</td><td>—</td><td>✓</td><td>✓</td></tr>'
    +'<tr><td>'+(pt?"Jogos exclusivos do ROCKET.VERSO":"Exclusive ROCKET.VERSO games")+'</td><td>—</td><td>✓</td><td>✓</td></tr>'
    +'<tr><td>'+(pt?"Número de série perpétuo (#0002–#0100) + créditos":"Perpetual serial (#0002–#0100) + credits")+'</td><td>—</td><td>—</td><td>✓</td></tr>'
    +'<tr><td>'+(pt?"Acesso vitalício às relíquias da 1ª temporada":"Lifetime access to Season 1 relics")+'</td><td>—</td><td>—</td><td>✓</td></tr>'
    +'</tbody></table></div>'

    +'<div class="panel" style="margin-top:26px;display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap">'
      +'<div><h3 style="margin-bottom:4px">'+(pt?"Prefere testar o ROCKET.VERSO antes?":"Want to preview ROCKET.VERSO first?")+'</h3>'
      +'<p class="kv" style="margin:0">'+(pt?"Use a chave pública de prévia <code>RK-DEMO-0001</code> no Portal para forjar sua identidade cósmica e conhecer o Cofre.":"Use the public preview key <code>RK-DEMO-0001</code> in the Portal to forge your cosmic identity and explore the Vault.")+'</p></div>'
      +'<a class="btn ghost sm" href="#/portal">'+(pt?"Abrir Portal":"Open Portal")+' →</a>'
    +'</div>'
    +'</div>'
    +renderNewsletter(ctx, "apoiar")
    +'<div class="rv-modal" id="rvPlanModal" aria-hidden="true"><div class="rv-modal-box">'
      +'<button type="button" class="rv-modal-x" data-close-modal aria-label="Fechar">✕</button>'
      +'<p class="eyebrow">ROCKET.VERSO</p>'
      +'<h3 id="rvPlanModalTitle"></h3>'
      +'<p id="rvPlanModalText" class="kv"></p>'
      +'<div class="cta-row" style="margin-top:16px"><a class="btn sm" id="rvPlanMail" href="mailto:abirsotnas2014@gmail.com">'+(pt?"Reservar por e-mail":"Reserve by email")+'</a><a class="btn ghost sm" href="#/portal">'+(pt?"Testar com RK-DEMO-0001":"Try with RK-DEMO-0001")+'</a></div>'
    +'</div></div>';
}

function renderMural(ctx){
  var pt = ctx.lang === "pt";
  var profile = getProfile();
  var stars = buildStarMapData(profile);
  var scores = getScores();

  // Constellation connecting lines (connect first 6 points of each element)
  var lines = [];
  ELEMENT_KEYS.forEach(function(ek){
    var el = ELEMENTS[ek];
    var group = stars.filter(function(s){ return s.element === ek; }).slice(0, 7);
    for(var i=0;i<group.length-1;i++){
      lines.push('<line class="rv-cline" data-el="'+ek+'" x1="'+group[i].x.toFixed(1)+'" y1="'+group[i].y.toFixed(1)+'" x2="'+group[i+1].x.toFixed(1)+'" y2="'+group[i+1].y.toFixed(1)+'" stroke="'+el.color+'" stroke-opacity="0.22" stroke-width="1"/>');
    }
  });

  // Labels
  var labels = ELEMENT_KEYS.map(function(ek){
    var el = ELEMENTS[ek];
    return '<text class="rv-clabel" data-el="'+ek+'" x="'+el.cx+'" y="'+(el.cy - (ek==="eter"?115:125))+'" text-anchor="middle" fill="'+el.color+'" font-size="12" font-weight="700" letter-spacing="1.6">'+esc((pt?el.pt:el.en).toUpperCase())+'</text>';
  });

  // Star nodes (render open slots first, occupied stars on top)
  var ordered = stars.filter(function(s){return !s.occupied}).concat(stars.filter(function(s){return s.occupied}));
  var nodes = ordered.map(function(s){
    var el = ELEMENTS[s.element] || ELEMENTS.eter;
    if(s.occupied){
      var isGold = s.tier === "fundador";
      var fill = isGold ? "#FBBF24" : el.color;
      var r = isGold ? 9 : (s.tier === "membro" ? 6.5 : 5);
      return '<g class="rv-star occupied" tabindex="0" role="button" data-star-id="'+s.id+'" data-el="'+s.element+'" aria-label="'+esc(s.name+" "+s.serial)+'">'
        +'<circle cx="'+s.x.toFixed(1)+'" cy="'+s.y.toFixed(1)+'" r="'+(r+7)+'" fill="'+fill+'" opacity="0.22" pointer-events="none"/>'
        +'<circle cx="'+s.x.toFixed(1)+'" cy="'+s.y.toFixed(1)+'" r="'+r+'" fill="'+fill+'" stroke="#EEF2F8" stroke-width="1.4"/>'
        +'<text x="'+s.x.toFixed(1)+'" y="'+(s.y+r+15).toFixed(1)+'" text-anchor="middle" fill="#EEF2F8" font-size="11" font-weight="700" pointer-events="none">'+esc(s.name)+' '+esc(s.serial)+'</text>'
        +'</g>';
    }
    return '<g class="rv-star open" tabindex="0" role="button" data-star-id="'+s.id+'" data-el="'+s.element+'" aria-label="'+esc((pt?"Vaga ":"Slot ")+s.serial)+'">'
      +'<circle cx="'+s.x.toFixed(1)+'" cy="'+s.y.toFixed(1)+'" r="2.6" fill="'+el.color+'" opacity="0.34" pointer-events="none"/>'
      +'<circle cx="'+s.x.toFixed(1)+'" cy="'+s.y.toFixed(1)+'" r="7" fill="transparent"/>'
      +'</g>';
  });

  // Season ranking preview
  function renderMiniScores(list, gameName){
    if(!list.length) return '<p class="rv-muted" style="margin:6px 0 0">'+(pt?"Nenhuma pontuação registrada neste dispositivo ainda.":"No scores recorded on this device yet.")+'</p>';
    return '<ol class="rv-score-list">'+list.slice().sort(function(a,b){return (b.score||0)-(a.score||0)}).slice(0,5).map(function(r){
      return '<li><b>'+esc(r.name||"—")+'</b> <span class="rv-muted">('+esc(r.serial||"")+')</span> — <strong>'+esc(r.score)+'</strong></li>';
    }).join("")+'</ol>';
  }

  return '<div class="wrap">'
    +'<div class="page-h"><p class="eyebrow">ROCKET.VERSO · '+(pt?"Mapa Estelar Público":"Public Star Map")+'</p>'
    +'<h1>'+(pt?"Mapa Estelar das 5 Constelações":"Star Map of the 5 Constellations")+'</h1>'
    +'<p>'+(pt?"Cada estrela representa um membro real da ROCKET.DEV ou uma vaga numerada de Fundador (#0002 a #0100). Clique em qualquer estrela para inspecionar sua Relíquia Cósmica ou reservar uma vaga.":"Each star represents a real ROCKET.DEV member or an open numbered Founder slot (#0002 to #0100). Click any star to inspect its Cosmic Relic or claim a slot.")+'</p></div>'

    +'<div class="rv-map-stats">'
      +'<span class="tag">'+(pt?"Fundadores reais: 1/100 (#0001 Abir)":"Real Founders: 1/100 (#0001 Abir)")+'</span>'
      +'<span class="tag">'+(pt?"Vagas abertas: #0002–#0100":"Open slots: #0002–#0100")+'</span>'
      +(profile ? '<span class="tag">'+(pt?"Sua estrela ativa: ":"Your active star: ")+esc(profile.name)+' ('+esc(profile.serial)+')</span>' : '')
    +'</div>'

    +'<div class="rv-filters" id="rvMapFilters">'
      +'<button type="button" class="rv-chip on" data-filter="all">'+(pt?"Todas as Constelações":"All Constellations")+'</button>'
      +ELEMENT_KEYS.map(function(ek){
        var el = ELEMENTS[ek];
        return '<button type="button" class="rv-chip" data-filter="'+ek+'" style="--ec:'+el.color+'"><i class="rv-dot" style="background:'+el.color+'"></i>'+esc(pt?el.pt:el.en)+'</button>';
      }).join("")
    +'</div>'

    +'<div class="rv-map-grid">'
      +'<div class="rv-map-box">'
        +'<svg id="rvStarMap" viewBox="0 0 1000 560" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+(pt?"Mapa Estelar ROCKET.VERSO":"ROCKET.VERSO Star Map")+'">'
        +'<rect width="1000" height="560" rx="14" fill="#090D18"/>'
        +lines.join("")+labels.join("")+nodes.join("")
        +'</svg>'
        +'<div class="rv-legend">'
          +'<span><i style="background:#FBBF24;width:11px;height:11px"></i>'+(pt?"Fundador":"Founder")+'</span>'
          +'<span><i style="background:#38BDF8;width:9px;height:9px"></i>'+(pt?"Membro":"Member")+'</span>'
          +'<span><i style="background:#34D399;width:7px;height:7px"></i>'+(pt?"Apoiador":"Supporter")+'</span>'
          +'<span><i style="background:#A3ADC2;opacity:.4;width:6px;height:6px"></i>'+(pt?"Vaga de Fundador aberta":"Open Founder slot")+'</span>'
        +'</div>'
      +'</div>'
      +'<aside class="panel rv-inspector" id="rvInspector">'
        +'<p class="eyebrow">'+(pt?"Inspetor Estelar":"Star Inspector")+'</p>'
        +'<h3>'+(pt?"Selecione uma estrela":"Select a star")+'</h3>'
        +'<p class="kv">'+(pt?"Clique na estrela dourada de <b>Abir (#0001)</b> para ver sua Identidade Cósmica completa, ou clique em qualquer vaga translúcida para garantir seu número de Fundador.":"Click the golden star of <b>Abir (#0001)</b> to view his full Cosmic Identity, or click any translucent slot to claim your Founder number.")+'</p>'
        +'<button type="button" class="btn sm" data-inspect-id="f-0001">'+(pt?"Inspecionar Fundador #0001":"Inspect Founder #0001")+'</button>'
      +'</aside>'
    +'</div>'

    +'<div class="sec-h" style="margin-top:36px"><div><h2>'+(pt?"Ranking da Temporada":"Season Leaderboard")+'</h2><p>'+(pt?"Pontuações salvas localmente dos jogos exclusivos do ROCKET.VERSO.":"Locally saved scores from exclusive ROCKET.VERSO games.")+'</p></div><a class="btn ghost sm" href="#/cofre">'+(pt?"Abrir Cofre":"Open Vault")+'</a></div>'
    +'<div class="grid g-3">'
      +'<div class="panel"><h3>'+(pt?"Órbita":"Orbit")+'</h3>'+renderMiniScores(scores.orbita,"orbita")+'</div>'
      +'<div class="panel"><h3>'+(pt?"Constelação":"Constellation")+'</h3>'+renderMiniScores(scores.constelacao,"constelacao")+'</div>'
    +'</div>'
    +'</div>';
}

function renderPortal(ctx){
  var pt = ctx.lang === "pt";
  var prof = getProfile();
  return '<div class="rv-portal-bg"><div class="wrap">'
    +'<div class="page-h"><p class="eyebrow">ROCKET.VERSO · '+(pt?"Portal & Ritual de Entrada":"Portal & Entry Ritual")+'</p>'
    +'<h1>'+(pt?"Ative sua Chave de Relíquia":"Activate your Relic Key")+'</h1>'
    +'<p>'+(pt?"Insira sua Chave de Relíquia (formato <code>RK-XXXX-XXXX</code>) para forjar sua Impressão Digital Cósmica e entrar no Cofre do Viajante.":"Enter your Relic Key (<code>RK-XXXX-XXXX</code> format) to forge your Cosmic Fingerprint and enter the Traveler Vault.")+'</p></div>'

    +(prof ? '<div class="panel" style="margin-bottom:20px;display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><div><b>'+(pt?"Identidade ativa neste dispositivo: ":"Active identity on this device: ")+esc(prof.name)+' ('+esc(prof.serial)+')</b></div><a class="btn sm" href="#/cofre">'+(pt?"Ir para o Cofre":"Go to Vault")+' →</a></div>' : '')

    +'<div class="rv-ritual panel" id="rvRitual">'
      +'<div class="rv-steps-ind"><span class="on" data-st="1">1. '+(pt?"Chave":"Key")+'</span><span data-st="2">2. '+(pt?"Identidade & Elemento":"Identity & Element")+'</span><span data-st="3">3. '+(pt?"Forja":"Forge")+'</span></div>'

      +'<div class="rv-step on" data-step="1">'
        +'<label class="field"><span>'+(pt?"Chave de Relíquia":"Relic Key")+'</span>'
        +'<input id="rvKeyInput" type="text" placeholder="RK-XXXX-XXXX" autocomplete="off" spellcheck="false" maxlength="14"></label>'
        +'<div id="rvKeyErr" class="rv-err"></div>'
        +'<div class="cta-row"><button type="button" class="btn" id="rvValidateKey">'+(pt?"Validar Chave":"Validate Key")+' →</button>'
        +'<button type="button" class="btn ghost" id="rvDemoBtn">'+(pt?"Usar chave de prévia: RK-DEMO-0001":"Use preview key: RK-DEMO-0001")+'</button></div>'
        +'<p class="rv-muted" style="margin-top:14px">'+(pt?"Ainda não tem uma chave? Teste agora com <code>RK-DEMO-0001</code> ou <a href='#/apoiar'>conheça os planos de apoio</a>.":"Don't have a key yet? Test now with <code>RK-DEMO-0001</code> or <a href='#/apoiar'>explore support plans</a>.")+'</p>'
      +'</div>'

      +'<div class="rv-step" data-step="2">'
        +'<div class="rv-step2-grid">'
          +'<div>'
            +'<div id="rvParsedInfo" class="tag" style="margin-bottom:12px"></div>'
            +'<label class="field"><span>'+(pt?"Nome do viajante":"Traveler name")+'</span>'
            +'<input id="rvNameInput" type="text" placeholder="'+(pt?"Como deseja aparecer no Cofre e Mapa":"How you want to appear in Vault & Map")+'" maxlength="36"></label>'
            +'<p style="font-weight:800;font-size:14px;margin:12px 0 8px">'+(pt?"Escolha seu Elemento de Origem":"Choose your Origin Element")+'</p>'
            +'<div class="rv-el-grid" id="rvElGrid">'
              +ELEMENT_KEYS.map(function(ek, idx){
                var el = ELEMENTS[ek];
                return '<button type="button" class="rv-el-btn'+(idx===0?' on':'')+'" data-pick-el="'+ek+'" style="--ec:'+el.color+'">'
                  +'<i class="rv-dot" style="background:'+el.color+'"></i><b>'+esc(pt?el.pt:el.en)+'</b><small>'+esc(pt?el.descPt:el.descEn)+'</small></button>';
              }).join("")
            +'</div>'
            +'<div id="rvStep2Err" class="rv-err"></div>'
            +'<div class="cta-row" style="margin-top:14px"><button type="button" class="btn ghost sm" id="rvBack1">← '+(pt?"Voltar":"Back")+'</button><button type="button" class="btn" id="rvForgeBtn">'+(pt?"Forjar Relíquia":"Forge Relic")+' ✦</button></div>'
          +'</div>'
          +'<div class="rv-live-preview">'
            +'<p class="eyebrow">'+(pt?"Prévia ao vivo da Relíquia":"Live Relic Preview")+'</p>'
            +'<div id="rvPreviewSvgs" class="rv-svg-pair"></div>'
            +'<p class="rv-muted" style="font-size:13px;margin:8px 0 0">'+(pt?"Determinístico: sua chave gera sempre exatamente estes SVGs.":"Deterministic: your key always generates these exact SVGs.")+'</p>'
          +'</div>'
        +'</div>'
      +'</div>'

      +'<div class="rv-step" data-step="3">'
        +'<div class="rv-forging">'
          +'<div class="rv-forge-ring" id="rvForgeVisual"></div>'
          +'<h3>'+(pt?"Forjando sua Identidade Cósmica...":"Forging your Cosmic Identity...")+'</h3>'
          +'<p class="rv-muted">'+(pt?"Gravando Impressão Digital, Glifo Único e preparando seu Cofre.":"Engraving Cosmic Fingerprint, Unique Glyph and preparing your Vault.")+'</p>'
        +'</div>'
      +'</div>'
    +'</div>'
    +'</div></div>';
}

function renderCofre(ctx){
  var pt = ctx.lang === "pt";
  var prof = getProfile();
  if(!prof){
    return '<div class="wrap"><div class="page-h"><p class="eyebrow">ROCKET.VERSO · '+(pt?"Cofre do Viajante":"Traveler Vault")+'</p>'
      +'<h1>'+(pt?"Seu Cofre aguarda uma Chave de Relíquia":"Your Vault awaits a Relic Key")+'</h1>'
      +'<p>'+(pt?"Ative sua chave no Portal para desbloquear sua Identidade Cósmica, Certificado imprimível, Votação de Roadmap, Devlog e Jogos Exclusivos.":"Activate your key in the Portal to unlock your Cosmic Identity, printable Certificate, Roadmap Voting, Devlog and Exclusive Games.")+'</p></div>'
      +'<div class="panel"><div class="cta-row"><a class="btn" href="#/portal">'+(pt?"Ativar chave no Portal":"Activate key in Portal")+' →</a>'
      +'<button type="button" class="btn ghost" id="rvQuickDemo">'+(pt?"Testar agora com RK-DEMO-0001":"Try now with RK-DEMO-0001")+'</button>'
      +'<a class="btn ghost" href="#/apoiar">'+(pt?"Conhecer os planos":"Explore plans")+'</a></div></div></div>';
  }

  var el = ELEMENTS[prof.element] || ELEMENTS.eter;
  var tr = TIERS[prof.tier] || TIERS.preview;
  var fpSvg = cosmicFingerprintSVG(prof.key || prof.serial, prof.element, 156);
  var glSvg = cosmicGlyphSVG(prof.key || prof.serial, prof.element, 136);
  var votes = getRoadmapVotes();
  var scores = getScores();

  var badges = [
    { ok:true, icon:"✦", pt:"Primeiro Passo no Portal", en:"First Step in the Portal", descPt:"Chave validada e entrada concluída.", descEn:"Key validated and entry completed." },
    { ok:!!(prof.name && prof.element), icon:"◈", pt:"Identidade Forjada", en:"Identity Forged", descPt:"Impressão Digital e Glifo gerados.", descEn:"Fingerprint and Glyph generated." },
    { ok:votes.length>0, icon:"⚑", pt:"Voto no Roadmap", en:"Roadmap Voter", descPt:"Registrou prioridade de evolução.", descEn:"Recorded a roadmap priority." },
    { ok:scores.orbita.length>0, icon:"◎", pt:"Piloto de Órbita", en:"Orbit Pilot", descPt:"Pontuação registrada em Órbita.", descEn:"Score recorded in Orbit." },
    { ok:scores.constelacao.length>0, icon:"✶", pt:"Guardião das Constelações", en:"Constellation Guardian", descPt:"Pontuação registrada em Constelação.", descEn:"Score recorded in Constellation." }
  ];

  var dateStr = (prof.createdAt || new Date().toISOString().slice(0,10)).slice(0,10);

  return '<div class="wrap rv-cofre">'
    +'<div class="page-h no-print"><p class="eyebrow">ROCKET.VERSO · '+(pt?"Cabine do Viajante":"Traveler Cabin")+'</p>'
    +'<h1>'+(pt?"Bem-vindo ao Cofre, ":"Welcome to the Vault, ")+esc(prof.name)+'</h1>'
    +'<p>'+(pt?"Sua central pessoal de relíquias, certificado, roadmap, devlog e jogos exclusivos.":"Your personal hub for relics, certificate, roadmap, devlog and exclusive games.")+'</p></div>'

    +'<section class="panel rv-id-card no-print">'
      +'<div class="rv-id-info">'
        +'<div class="tags"><span class="tag" style="color:'+tr.color+';border-color:'+tr.color+'">'+esc(pt?tr.pt:tr.en)+'</span>'
        +'<span class="tag" style="color:'+el.color+';border-color:'+el.color+'">'+esc(pt?el.pt:el.en)+'</span>'
        +'<span class="tag">'+esc(prof.serial)+'</span></div>'
        +'<h2 style="margin:10px 0 6px">'+esc(prof.name)+'</h2>'
        +'<p class="kv">'+(pt?"Chave ativa: ":"Active key: ")+'<code>'+esc(prof.key || "—")+'</code> · '+(pt?"Forjada em ":"Forged on ")+esc(dateStr)+'</p>'
        +'<div class="cta-row" style="margin-top:14px">'
          +'<button type="button" class="btn sm" id="rvDlGlyph">'+(pt?"⬇ Baixar Glifo (.svg)":"⬇ Download Glyph (.svg)")+'</button>'
          +'<button type="button" class="btn ghost sm" id="rvDlFp">'+(pt?"⬇ Baixar Impressão (.svg)":"⬇ Download Fingerprint (.svg)")+'</button>'
          +'<a class="btn ghost sm" href="#/portal">'+(pt?"Trocar chave / editar":"Switch key / edit")+'</a>'
          +'<button type="button" class="btn ghost sm" id="rvSignOut">'+(pt?"Sair":"Sign out")+'</button>'
        +'</div>'
      +'</div>'
      +'<div class="rv-svg-pair">'+fpSvg+glSvg+'</div>'
    +'</section>'

    +'<section class="blk" style="padding-top:26px">'
      +'<div class="sec-h no-print"><div><h2>'+(pt?"Certificado de Relíquia":"Relic Certificate")+'</h2><p>'+(pt?"Imprima em PDF ou baixe em SVG vetorial.":"Print to PDF or download as vector SVG.")+'</p></div>'
      +'<div class="cta-row"><button type="button" class="btn sm" id="rvPrintCert">'+(pt?"🖨 Imprimir / Salvar PDF":"🖨 Print / Save PDF")+'</button><button type="button" class="btn ghost sm" id="rvDlCert">'+(pt?"⬇ Baixar Certificado (.svg)":"⬇ Download Certificate (.svg)")+'</button></div></div>'
      +'<div class="rv-cert-frame" id="rvCertPrint">'
        +'<div class="rv-cert-inner" style="--tc:'+tr.color+';--ec:'+el.color+'">'
          +'<div class="rv-cert-bar"></div>'
          +'<p class="eyebrow" style="text-align:center;margin-top:8px">ROCKET.VERSO · '+esc((pt?tr.pt:tr.en).toUpperCase())+'</p>'
          +'<h2 style="text-align:center;font-size:clamp(22px,3vw,30px)">'+(pt?"Certificado de Relíquia Cósmica":"Cosmic Relic Certificate")+'</h2>'
          +'<p class="rv-muted" style="text-align:center">'+(pt?"Certifica a identidade cósmica de":"Certifies the cosmic identity of")+'</p>'
          +'<div class="rv-cert-name">'+esc(prof.name)+'</div>'
          +'<div class="rv-cert-meta"><span>'+esc(prof.serial)+' · '+esc(pt?tr.pt:tr.en)+'</span> · <span style="color:'+el.color+'">'+esc(pt?el.pt:el.en)+'</span></div>'
          +'<div class="rv-cert-svgs">'+cosmicFingerprintSVG(prof.key||prof.serial,prof.element,110)+cosmicGlyphSVG(prof.key||prof.serial,prof.element,110)+'</div>'
          +'<div class="rv-cert-sig"><div><b>'+(pt?"Abir — Guardião da ROCKET.DEV":"Abir — Guardian of ROCKET.DEV")+'</b><small>'+(pt?"Emitido em ":"Issued on ")+esc(dateStr)+' · ROCKET.DEV</small></div></div>'
        +'</div>'
      +'</div>'
    +'</section>'

    +'<section class="blk no-print" style="padding-top:10px">'
      +'<div class="sec-h"><div><h2>'+(pt?"Relíquias & Conquistas":"Relics & Achievements")+'</h2><p>'+(pt?"Desbloqueadas localmente conforme seu uso do Portal, Roadmap e jogos.":"Unlocked locally as you use the Portal, Roadmap and games.")+'</p></div></div>'
      +'<div class="rv-badges">'+badges.map(function(b){
        return '<div class="rv-badge-card'+(b.ok?' on':'')+'"><span>'+b.icon+'</span><div><b>'+esc(pt?b.pt:b.en)+'</b><small>'+esc(pt?b.descPt:b.descEn)+'</small></div></div>';
      }).join("")+'</div>'
    +'</section>'

    +'<section class="blk no-print" style="padding-top:10px">'
      +'<div class="sec-h"><div><h2>'+(pt?"Jogos Exclusivos do ROCKET.VERSO":"Exclusive ROCKET.VERSO Games")+'</h2><p>'+(pt?"Experiências leves em HTML5/Canvas conectadas ao ranking do seu Cofre.":"Lightweight HTML5/Canvas experiences connected to your Vault leaderboard.")+'</p></div></div>'
      +'<div class="grid g-3">'
        +'<article class="card"><div class="bd"><span class="tag" style="align-self:flex-start" data-vg-badge="orbita">ROCKET.VERSO</span><h3>'+(pt?"Órbita":"Orbit")+'</h3><p>'+(pt?"Controle orbital de precisão em HTML5 Canvas. Suas pontuações entram no ranking da temporada.":"Precision orbital control in HTML5 Canvas. Your scores feed the season leaderboard.")+'</p><div class="cta-row" style="margin-top:auto"><button type="button" class="btn sm" data-open-vgame="games/verso-orbita/index.html" data-vg-title="'+(pt?"Órbita":"Orbit")+'">▶ '+(pt?"Abrir no Cofre":"Play in Vault")+'</button><a class="btn ghost sm" href="games/verso-orbita/index.html" target="_blank" rel="noopener">'+(pt?"Nova aba":"New tab")+'</a></div></div></article>'
        +'<article class="card"><div class="bd"><span class="tag" style="align-self:flex-start" data-vg-badge="constelacao">ROCKET.VERSO</span><h3>'+(pt?"Constelação":"Constellation")+'</h3><p>'+(pt?"Conecte estrelas e construa padrões harmônicos. Pontuações salvas localmente no Cofre.":"Connect stars and build harmonic patterns. Scores saved locally in the Vault.")+'</p><div class="cta-row" style="margin-top:auto"><button type="button" class="btn sm" data-open-vgame="games/verso-constelacao/index.html" data-vg-title="'+(pt?"Constelação":"Constellation")+'">▶ '+(pt?"Abrir no Cofre":"Play in Vault")+'</button><a class="btn ghost sm" href="games/verso-constelacao/index.html" target="_blank" rel="noopener">'+(pt?"Nova aba":"New tab")+'</a></div></div></article>'
      +'</div>'
      +'<div id="rvGameStage" style="margin-top:16px"></div>'
    +'</section>'

    +'<section class="blk no-print" style="padding-top:10px">'
      +'<div class="sec-h"><div><h2>'+(pt?"Ranking por Tier / Temporada":"Leaderboard by Tier / Season")+'</h2><p>'+(pt?"Lido de <code>rocketverso_scores</code> neste dispositivo.":"Read from <code>rocketverso_scores</code> on this device.")+'</p></div></div>'
      +'<div class="rv-filters" id="rvRankFilters">'
        +'<button type="button" class="rv-chip on" data-rg="orbita">'+(pt?"Órbita":"Orbit")+'</button>'
        +'<button type="button" class="rv-chip" data-rg="constelacao">'+(pt?"Constelação":"Constellation")+'</button>'
        +'<span style="width:12px"></span>'
        +'<button type="button" class="rv-chip on" data-rt="all">'+(pt?"Todos os tiers":"All tiers")+'</button>'
        +'<button type="button" class="rv-chip" data-rt="fundador">'+(pt?"Fundador":"Founder")+'</button>'
        +'<button type="button" class="rv-chip" data-rt="membro">'+(pt?"Membro":"Member")+'</button>'
        +'<button type="button" class="rv-chip" data-rt="apoiador">'+(pt?"Apoiador":"Supporter")+'</button>'
      +'</div>'
      +'<div class="panel" id="rvRankBody"></div>'
    +'</section>'

    +'<section class="blk no-print" style="padding-top:10px">'
      +'<div class="panel" style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:14px;border-left:3px solid #22C55E">'
        +'<div><span class="tag" style="border-color:rgba(34,197,94,.45);color:#86EFAC">'+(pt?"Comunidade de Membros · WhatsApp":"Members Community · WhatsApp")+'</span>'
        +'<h3 style="margin:8px 0 4px">ROCKET.VERSO — Hall dos Viajantes</h3>'
        +'<p class="kv" style="margin:0">'+(pt?"Grupo oficial no WhatsApp para membros trocarem ideias, acompanharem bastidores, Provas de Navegação e novidades da ROCKET.DEV.":"Official WhatsApp group for members to connect, follow behind-the-scenes updates, Navigation Trials and ROCKET.DEV releases.")+'</p></div>'
        +'<a class="btn" href="https://chat.whatsapp.com/Hoyxj1stT5rI8Fzhz7MGHG" target="_blank" rel="noopener noreferrer">'+(pt?"Entrar no grupo dos membros":"Join members group")+'</a>'
      +'</div>'
    +'</section>'

    +'<section class="blk no-print" style="padding-top:10px">'
      +'<div class="sec-h"><div><h2>'+(pt?"Votação de Roadmap":"Roadmap Voting")+'</h2><p>'+(pt?"Escolha o que você gostaria de ver primeiro. Seu voto fica salvo neste dispositivo (sem contagens inventadas).":"Pick what you want to see first. Your vote is saved on this device (no invented vote counts).")+'</p></div></div>'
      +'<div class="rv-roadmap" id="rvRoadmap">'+ROADMAP_ITEMS.map(function(it){
        var on = votes.indexOf(it.id) >= 0;
        return '<div class="panel rv-rm-item'+(on?' on':'')+'"><div><h3>'+esc(pt?it.pt:it.en)+'</h3><p class="kv" style="margin:4px 0 0">'+esc(pt?it.descPt:it.descEn)+'</p></div>'
          +'<button type="button" class="btn '+(on?'':'ghost ')+'sm" data-rm-vote="'+it.id+'">'+(on?(pt?"✓ Voto salvo":"✓ Vote saved"):(pt?"Votar":"Vote"))+'</button></div>';
      }).join("")+'</div>'
    +'</section>'

    +'<section class="blk no-print" style="padding-top:10px">'
      +'<div class="sec-h"><div><h2>'+(pt?"Devlog Exclusivo":"Exclusive Devlog")+'</h2><p>'+(pt?"Registro cronológico real do que foi entregue na ROCKET.DEV.":"Real chronological log of what has been shipped at ROCKET.DEV.")+'</p></div></div>'
      +'<div class="rv-devlog">'+DEVLOG_ENTRIES.map(function(d){
        return '<article class="panel"><span class="tag">'+esc(d.date)+'</span><h3 style="margin:8px 0 6px">'+esc(pt?d.titlePt:d.titleEn)+'</h3><p class="kv" style="margin:0">'+esc(pt?d.bodyPt:d.bodyEn)+'</p></article>';
      }).join("")+'</div>'
    +'</section>'
    +'</div>';
}

function renderPrivacy(ctx){
  var pt = ctx.lang === "pt";
  return '<div class="wrap"><div class="page-h"><p class="eyebrow">ROCKET.DEV</p><h1>'+(pt?"Política de Privacidade":"Privacy Policy")+'</h1>'
    +'<p>'+(pt?"Última atualização: 21/12/2026":"Last updated: Dec 21, 2026")+'</p></div>'
    +'<div class="panel"><ul class="kv">'
    +'<li><b>'+(pt?"Armazenamento local":"Local storage")+':</b> '+(pt?"Este site é 100% estático. Suas preferências de idioma, perfil do ROCKET.VERSO (<code>rocketverso_profile</code>), votos de roadmap, pontuações e lista de avisos ficam armazenados somente no <code>localStorage</code> do seu navegador.":"This site is 100% static. Your language preference, ROCKET.VERSO profile (<code>rocketverso_profile</code>), roadmap votes, scores and newsletter draft are stored only in your browser's <code>localStorage</code>.")+'</li>'
    +'<li><b>'+(pt?"Sem rastreadores invasivos":"No invasive trackers")+':</b> '+(pt?"Não utilizamos scripts de rastreamento publicitário nem vendemos dados pessoais.":"We do not use advertising trackers or sell personal data.")+'</li>'
    +'<li><b>'+(pt?"Links externos e checkout":"External links & checkout")+':</b> '+(pt?"Ao clicar em botões de aquisição ou cursos parceiros, você é direcionado para a plataforma de pagamento/parceiro externa, sujeita à política de privacidade própria daquela plataforma.":"When clicking purchase or partner course buttons, you are directed to the external payment/partner platform, governed by its own privacy policy.")+'</li>'
    +'<li><b>'+(pt?"Ferramentas desktop e PWA":"Desktop & PWA tools")+':</b> '+(pt?"As ferramentas ROCKET.DEV para Windows e o PWA OS Mobile funcionam localmente e offline; os dados permanecem no seu dispositivo.":"ROCKET.DEV Windows tools and the OS Mobile PWA run locally and offline; data stays on your device.")+'</li>'
    +'<li><b>'+(pt?"Contato":"Contact")+':</b> <a href="mailto:abirsotnas2014@gmail.com">abirsotnas2014@gmail.com</a></li>'
    +'</ul></div></div>';
}

function renderTerms(ctx){
  var pt = ctx.lang === "pt";
  return '<div class="wrap"><div class="page-h"><p class="eyebrow">ROCKET.DEV</p><h1>'+(pt?"Termos de Uso":"Terms of Use")+'</h1>'
    +'<p>'+(pt?"Última atualização: 21/12/2026":"Last updated: Dec 21, 2026")+'</p></div>'
    +'<div class="panel"><ul class="kv">'
    +'<li><b>'+(pt?"Produtos digitais prontos":"Ready-made digital products")+':</b> '+(pt?"A ROCKET.DEV disponibiliza ferramentas, aplicativos, templates e produtos digitais prontos para uso, no modelo amostra gratuita + versão completa ou planos de apoio.":"ROCKET.DEV offers ready-to-use tools, applications, templates and digital products under a free sample + full version or membership model.")+'</li>'
    +'<li><b>'+(pt?"Licença de uso":"Usage license")+':</b> '+(pt?"As ferramentas adquiridas destinam-se ao uso pessoal ou empresarial do comprador, sendo vedada a revenda ou redistribuição não autorizada das versões completas.":"Purchased tools are licensed for the buyer's personal or business use; unauthorized resale or redistribution of full versions is prohibited.")+'</li>'
    +'<li><b>'+(pt?"ROCKET.VERSO":"ROCKET.VERSO")+':</b> '+(pt?"As Chaves de Relíquia, Identidades Cósmicas SVG e certificados são benefícios digitais de comunidade e apoio, sem caráter financeiro ou especulativo.":"Relic Keys, SVG Cosmic Identities and certificates are digital community & support perks, with no financial or speculative nature.")+'</li>'
    +'<li><b>'+(pt?"Responsabilidade":"Responsibility")+':</b> '+(pt?"Recomendamos sempre testar a amostra gratuita e manter backups regulares antes de aplicar alterações em ambiente de produção.":"We always recommend testing the free sample and keeping regular backups before applying changes in production.")+'</li>'
    +'<li><b>'+(pt?"Contato":"Contact")+':</b> <a href="mailto:abirsotnas2014@gmail.com">abirsotnas2014@gmail.com</a></li>'
    +'</ul></div></div>';
}

/* ---------- download helper ---------- */
function triggerDownload(filename, content, mime){
  var blob = new Blob([content], { type: mime || "image/svg+xml;charset=utf-8" });
  var url = URL.createObjectURL(blob);
  var a = document.createElement("a");
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  setTimeout(function(){ document.body.removeChild(a); URL.revokeObjectURL(url); }, 250);
}

/* ---------- event binding ---------- */
function bindVerso(routeName, ctx){
  var pt = ctx.lang === "pt";

  // Newsletter forms (Home & Apoiar)
  document.querySelectorAll("[data-nl-form]").forEach(function(form){
    form.onsubmit = function(ev){
      ev.preventDefault();
      var inp = form.querySelector('input[type="email"]');
      var email = (inp.value || "").trim();
      if(!email) return;
      var sid = form.getAttribute("data-nl-form");
      var box = document.querySelector('[data-nl-msg="'+sid+'"]');
      var payload = { email:email, savedAt:new Date().toISOString(), lang:ctx.lang };
      setJSON("rocketverso_newsletter", payload);
      if(ctx.newsletterEndpoint){
        fetch(ctx.newsletterEndpoint, { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) })
          .then(function(){ if(box) box.innerHTML = pt ? "✓ E-mail registrado com sucesso!" : "✓ Email registered successfully!"; })
          .catch(function(){ if(box) box.innerHTML = pt ? "✓ Salvo neste dispositivo. Envio remoto indisponível no momento." : "✓ Saved on this device. Remote endpoint currently unavailable."; });
      } else if(box){
        box.innerHTML = pt
          ? '✓ E-mail salvo neste dispositivo (<b>'+esc(email)+'</b>). Ainda não enviamos para um servidor externo — se quiser confirmar agora direto com o Guardião: <a href="mailto:abirsotnas2014@gmail.com?subject=Lista%20de%20avisos%20ROCKET.DEV&body=Quero%20receber%20avisos%20no%20e-mail%20'+encodeURIComponent(email)+'">enviar confirmação por e-mail</a>.'
          : '✓ Email saved on this device (<b>'+esc(email)+'</b>). Nothing was sent to an external server yet — to confirm directly with the Guardian now: <a href="mailto:abirsotnas2014@gmail.com?subject=ROCKET.DEV%20Updates%20List&body=Please%20add%20'+encodeURIComponent(email)+'">send email confirmation</a>.';
      }
    };
  });

  // Plan modal on Apoiar / Membros
  var modal = document.getElementById("rvPlanModal");
  if(modal){
    var closeM = function(){ modal.classList.remove("on"); modal.setAttribute("aria-hidden","true"); };
    modal.querySelectorAll("[data-close-modal]").forEach(function(b){ b.onclick = closeM; });
    modal.onclick = function(e){ if(e.target === modal) closeM(); };
    document.querySelectorAll("[data-plan-modal]").forEach(function(btn){
      btn.onclick = function(){
        var k = btn.getAttribute("data-plan-modal");
        var t = TIERS[k] || TIERS.membro;
        var titleEl = document.getElementById("rvPlanModalTitle");
        var textEl = document.getElementById("rvPlanModalText");
        var mailEl = document.getElementById("rvPlanMail");
        titleEl.textContent = pt ? ("Pré-inscrição — " + t.pt + " (" + t.price + ")") : ("Pre-registration — " + t.en + " (" + t.priceEn + ")");
        textEl.textContent = pt
          ? "As assinaturas recorrentes estão em fase final de ativação. Você pode reservar sua vaga agora por e-mail ou entrar na lista de avisos abaixo — e já testar todo o ROCKET.VERSO com a chave RK-DEMO-0001."
          : "Recurring memberships are in final activation. You can reserve your spot by email or join the updates list below — and preview the full ROCKET.VERSO right now with key RK-DEMO-0001.";
        mailEl.href = "mailto:abirsotnas2014@gmail.com?subject=" + encodeURIComponent("Reserva ROCKET.VERSO — " + (pt?t.pt:t.en));
        modal.classList.add("on"); modal.setAttribute("aria-hidden","false");
      };
    });
  }

  // Star map interactions (#/mural)
  if(routeName === "mural"){
    var profile = getProfile();
    var stars = buildStarMapData(profile);
    var starById = {};
    stars.forEach(function(s){ starById[s.id] = s; });
    var insp = document.getElementById("rvInspector");

    function showStar(id){
      var s = starById[id];
      if(!s || !insp) return;
      var el = ELEMENTS[s.element] || ELEMENTS.eter;
      if(s.occupied){
        var tr = TIERS[s.tier] || TIERS.preview;
        insp.innerHTML = '<p class="eyebrow" style="color:'+el.color+'">'+esc(pt?el.pt:el.en)+'</p>'
          +'<h3 style="margin-bottom:6px">'+esc(s.name)+'</h3>'
          +'<div class="tags" style="margin-bottom:10px"><span class="tag" style="color:'+tr.color+';border-color:'+tr.color+'">'+esc(pt?tr.pt:tr.en)+'</span><span class="tag">'+esc(s.serial)+'</span></div>'
          +(s.rolePt ? '<p class="kv" style="margin:0 0 12px">'+esc(pt?s.rolePt:s.roleEn)+'</p>' : '')
          +'<div class="rv-svg-pair" style="justify-content:center;margin:10px 0">'+cosmicFingerprintSVG(s.key||s.serial, s.element, 120)+cosmicGlyphSVG(s.key||s.serial, s.element, 110)+'</div>'
          +(s.isLocal ? '<a class="btn sm block" href="#/cofre">'+(pt?"Abrir meu Cofre":"Open my Vault")+'</a>' : '<a class="btn ghost sm block" href="#/apoiar">'+(pt?"Tornar-se Fundador":"Become a Founder")+'</a>');
      } else {
        insp.innerHTML = '<p class="eyebrow" style="color:'+el.color+'">'+esc(pt?el.pt:el.en)+'</p>'
          +'<h3 style="margin-bottom:6px">'+(pt?"Vaga "+s.serial+" disponível":"Slot "+s.serial+" available")+'</h3>'
          +'<p class="kv">'+(pt?"Esta estrela dourada de Fundador ainda está livre na constelação "+el.pt+". Ao garantir sua relíquia, seu nome e número de série perpétuo ficam gravados aqui.":"This golden Founder star is still open in the "+el.en+" constellation. Claiming your relic engraves your name and perpetual serial number here.")+'</p>'
          +'<div class="cta-row"><a class="btn sm block" href="#/apoiar">'+(pt?"Garantir Relíquia":"Claim Relic")+' →</a></div>';
      }
    }

    document.querySelectorAll("[data-star-id]").forEach(function(g){
      g.onclick = function(){ showStar(g.getAttribute("data-star-id")); };
      g.onkeydown = function(e){ if(e.key==="Enter"||e.key===" "){ e.preventDefault(); showStar(g.getAttribute("data-star-id")); } };
    });
    document.querySelectorAll("[data-inspect-id]").forEach(function(b){
      b.onclick = function(){ showStar(b.getAttribute("data-inspect-id")); };
    });

    var fWrap = document.getElementById("rvMapFilters");
    if(fWrap){
      fWrap.querySelectorAll("[data-filter]").forEach(function(btn){
        btn.onclick = function(){
          var f = btn.getAttribute("data-filter");
          fWrap.querySelectorAll("[data-filter]").forEach(function(x){ x.classList.toggle("on", x===btn); });
          document.querySelectorAll("#rvStarMap [data-el]").forEach(function(node){
            var ok = (f === "all" || node.getAttribute("data-el") === f);
            node.style.opacity = ok ? "" : "0.12";
          });
        };
      });
    }
  }

  // Portal ritual (#/portal)
  if(routeName === "portal"){
    var state = { parsed:null, element:"fogo" };
    var keyInp = document.getElementById("rvKeyInput");
    var keyErr = document.getElementById("rvKeyErr");
    var step2Err = document.getElementById("rvStep2Err");
    var nameInp = document.getElementById("rvNameInput");

    function goStep(n){
      document.querySelectorAll(".rv-step").forEach(function(s){ s.classList.toggle("on", s.getAttribute("data-step")===String(n)); });
      document.querySelectorAll(".rv-steps-ind [data-st]").forEach(function(s){ s.classList.toggle("on", Number(s.getAttribute("data-st"))<=n); });
    }
    function updatePreview(){
      var box = document.getElementById("rvPreviewSvgs");
      if(!box || !state.parsed) return;
      box.innerHTML = cosmicFingerprintSVG(state.parsed.key, state.element, 136) + cosmicGlyphSVG(state.parsed.key, state.element, 120);
    }
    function validateAndAdvance(){
      var p = parseRelicKey(keyInp.value);
      if(!p){
        keyErr.textContent = pt ? "Chave inválida. Use o formato RK-XXXX-XXXX (ex.: RK-DEMO-0001)." : "Invalid key. Use format RK-XXXX-XXXX (e.g. RK-DEMO-0001).";
        return;
      }
      keyErr.textContent = "";
      state.parsed = p;
      var tr = TIERS[p.tier] || TIERS.preview;
      document.getElementById("rvParsedInfo").textContent = (pt?tr.pt:tr.en) + " · " + p.serial + " · " + p.key;
      updatePreview();
      goStep(2);
      if(nameInp) nameInp.focus();
    }

    var vBtn = document.getElementById("rvValidateKey");
    if(vBtn) vBtn.onclick = validateAndAdvance;
    if(keyInp) keyInp.onkeydown = function(e){ if(e.key==="Enter"){ e.preventDefault(); validateAndAdvance(); } };
    var dBtn = document.getElementById("rvDemoBtn");
    if(dBtn) dBtn.onclick = function(){ keyInp.value = "RK-DEMO-0001"; validateAndAdvance(); };
    var b1 = document.getElementById("rvBack1");
    if(b1) b1.onclick = function(){ goStep(1); };

    document.querySelectorAll("[data-pick-el]").forEach(function(btn){
      btn.onclick = function(){
        state.element = btn.getAttribute("data-pick-el");
        document.querySelectorAll("[data-pick-el]").forEach(function(x){ x.classList.toggle("on", x===btn); });
        updatePreview();
      };
    });

    var fBtn = document.getElementById("rvForgeBtn");
    if(fBtn) fBtn.onclick = function(){
      var nm = (nameInp.value || "").trim();
      if(nm.length < 2){
        step2Err.textContent = pt ? "Informe seu nome (mínimo 2 caracteres)." : "Enter your name (at least 2 characters).";
        return;
      }
      step2Err.textContent = "";
      var el = ELEMENTS[state.element] || ELEMENTS.fogo;
      var vis = document.getElementById("rvForgeVisual");
      if(vis) vis.innerHTML = cosmicGlyphSVG(state.parsed.key, state.element, 130);
      goStep(3);
      var prof = {
        name: nm,
        serial: state.parsed.serial,
        tier: state.parsed.tier,
        element: el.key,
        key: state.parsed.key,
        createdAt: new Date().toISOString().slice(0,10)
      };
      saveProfile(prof);
      setTimeout(function(){ location.hash = "#/cofre"; }, 1350);
    };
  }

  // Cofre (#/cofre)
  if(routeName === "cofre"){
    var qd = document.getElementById("rvQuickDemo");
    if(qd) qd.onclick = function(){ location.hash = "#/portal"; };
    var prof = getProfile();
    if(!prof) return;

    var dlG = document.getElementById("rvDlGlyph");
    if(dlG) dlG.onclick = function(){ triggerDownload("rocketverso-glifo-"+prof.serial.replace(/[^a-z0-9-]/gi,"")+".svg", cosmicGlyphSVG(prof.key||prof.serial, prof.element, 400)); };
    var dlF = document.getElementById("rvDlFp");
    if(dlF) dlF.onclick = function(){ triggerDownload("rocketverso-impressao-"+prof.serial.replace(/[^a-z0-9-]/gi,"")+".svg", cosmicFingerprintSVG(prof.key||prof.serial, prof.element, 400)); };
    var dlC = document.getElementById("rvDlCert");
    if(dlC) dlC.onclick = function(){ triggerDownload("rocketverso-certificado-"+prof.serial.replace(/[^a-z0-9-]/gi,"")+".svg", certificateSVG(prof, ctx.lang)); };
    var prC = document.getElementById("rvPrintCert");
    if(prC) prC.onclick = function(){ window.print(); };
    var so = document.getElementById("rvSignOut");
    if(so) so.onclick = function(){ clearProfile(); ctx.rerender(); };

    // Roadmap votes
    document.querySelectorAll("[data-rm-vote]").forEach(function(btn){
      btn.onclick = function(){
        toggleRoadmapVote(btn.getAttribute("data-rm-vote"));
        ctx.rerender();
      };
    });

    // Exclusive games launcher (graceful check on click, no 404 on load)
    var stage = document.getElementById("rvGameStage");
    document.querySelectorAll("[data-open-vgame]").forEach(function(btn){
      btn.onclick = function(){
        var url = btn.getAttribute("data-open-vgame");
        var title = btn.getAttribute("data-vg-title");
        fetch(url, { method:"HEAD" }).then(function(res){
          if(res.ok){
            stage.innerHTML = '<div class="panel"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px"><b>'+esc(title)+'</b><button type="button" class="btn ghost sm" id="rvCloseGame">'+(pt?"Fechar":"Close")+'</button></div><div class="player"><iframe src="'+esc(url)+'" title="'+esc(title)+'" allow="fullscreen; autoplay"></iframe></div></div>';
            document.getElementById("rvCloseGame").onclick = function(){ stage.innerHTML = ""; };
          } else {
            stage.innerHTML = '<div class="panel"><p class="kv" style="margin:0">'+(pt?"<b>"+esc(title)+"</b> está em integração final e será liberado neste mesmo endereço em breve.":"<b>"+esc(title)+"</b> is in final integration and will be available at this exact path soon.")+'</p></div>';
          }
        }).catch(function(){
          stage.innerHTML = '<div class="panel"><p class="kv" style="margin:0">'+(pt?"<b>"+esc(title)+"</b> está em integração final.":"<b>"+esc(title)+"</b> is in final integration.")+'</p></div>';
        });
      };
    });

    // Leaderboard
    var rankGame = "orbita", rankTier = "all";
    var rBody = document.getElementById("rvRankBody");
    function paintRank(){
      if(!rBody) return;
      var sc = getScores()[rankGame] || [];
      if(rankTier !== "all"){
        sc = sc.filter(function(r){ return String(r.tier||"").toLowerCase() === rankTier; });
      }
      sc = sc.slice().sort(function(a,b){ return (b.score||0) - (a.score||0); });
      if(!sc.length){
        rBody.innerHTML = '<p class="kv" style="margin:0">'+(pt?"Ainda não há partidas salvas para este filtro neste dispositivo. Jogue um dos títulos exclusivos do ROCKET.VERSO para registrar sua pontuação.":"No saved runs for this filter on this device yet. Play one of the exclusive ROCKET.VERSO titles to record your score.")+'</p>';
        return;
      }
      rBody.innerHTML = '<div class="rv-table-wrap"><table class="rv-table"><thead><tr><th>#</th><th>'+(pt?"Viajante":"Traveler")+'</th><th>'+(pt?"Série":"Serial")+'</th><th>Tier</th><th>'+(pt?"Pontos":"Score")+'</th></tr></thead><tbody>'
        +sc.slice(0,20).map(function(r,idx){
          var trObj = TIERS[String(r.tier||"").toLowerCase()] || TIERS.preview;
          return '<tr><td>'+(idx+1)+'</td><td>'+esc(r.name||"—")+'</td><td>'+esc(r.serial||"—")+'</td><td>'+esc(pt?trObj.pt:trObj.en)+'</td><td><b>'+esc(r.score)+'</b></td></tr>';
        }).join("")+'</tbody></table></div>';
    }
    paintRank();
    var rf = document.getElementById("rvRankFilters");
    if(rf){
      rf.querySelectorAll("[data-rg]").forEach(function(b){
        b.onclick = function(){
          rankGame = b.getAttribute("data-rg");
          rf.querySelectorAll("[data-rg]").forEach(function(x){ x.classList.toggle("on", x===b); });
          paintRank();
        };
      });
      rf.querySelectorAll("[data-rt]").forEach(function(b){
        b.onclick = function(){
          rankTier = b.getAttribute("data-rt");
          rf.querySelectorAll("[data-rt]").forEach(function(x){ x.classList.toggle("on", x===b); });
          paintRank();
        };
      });
    }
  }
}

window.ROCKET_VERSO = {
  ELEMENTS: ELEMENTS,
  TIERS: TIERS,
  FOUNDER_ONE: FOUNDER_ONE,
  cosmicFingerprintSVG: cosmicFingerprintSVG,
  cosmicGlyphSVG: cosmicGlyphSVG,
  certificateSVG: certificateSVG,
  parseRelicKey: parseRelicKey,
  getProfile: getProfile,
  renderBehind: renderBehind,
  renderNewsletter: renderNewsletter,
  renderVersoTeaser: renderVersoTeaser,
  renderApoiar: renderApoiar,
  renderMural: renderMural,
  renderPortal: renderPortal,
  renderCofre: renderCofre,
  renderPrivacy: renderPrivacy,
  renderTerms: renderTerms,
  bindVerso: bindVerso
};
})();
