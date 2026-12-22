/* ROCKET.VERSO — Chat Universal dos Membros (salas públicas + DMs privados)
   100% estático: localStorage + BroadcastChannel. Mostra Avatar SVG cósmico, Patente e Insígnias.
   Pronto para backend realtime (Firebase) via window.RV_REALTIME_CONFIG. */
(function(){
"use strict";

window.RV_REALTIME_CONFIG = window.RV_REALTIME_CONFIG || {
  provider: "",   // ex.: "firebase"
  url: "",
  anonKey: "",
  databaseURL: ""
};

var STORE_KEY = "rocketverso_chat_v1";
var ROOMS = [
  { id: "hall-geral", label: "#hall-geral", descPt: "Boas-vindas e conversa geral", descEn: "Welcome & general chat" },
  { id: "jogos-e-recordes", label: "#jogos-e-recordes", descPt: "Jogos, recordes e Rocket Coins", descEn: "Games, records & Rocket Coins" },
  { id: "clube-e-ideias", label: "#clube-e-ideias", descPt: "Clube, ideias e novidades", descEn: "Club, ideas & news" }
];
var ROOM_ALIAS = { "viagem-espacial": "jogos-e-recordes", "planetas": "clube-e-ideias" };

var ELEMENTS = {
  fogo:  { key:"fogo",  color:"#F97316", color2:"#FBBF24" },
  agua:  { key:"agua",  color:"#38BDF8", color2:"#60A5FA" },
  terra: { key:"terra", color:"#34D399", color2:"#A3E635" },
  ar:    { key:"ar",    color:"#A78BFA", color2:"#22D3EE" },
  eter:  { key:"eter",  color:"#F472B6", color2:"#E879F9" }
};
var EL_COLORS = { fogo:"#F97316", agua:"#38BDF8", terra:"#34D399", ar:"#A78BFA", eter:"#F472B6" };
var RANKS = [
  { key:"viajante",   order:1, min:0,    mult:1.0,  color:"#A78BFA", pt:"Viajante",           en:"Traveler" },
  { key:"explorador", order:2, min:400,  mult:1.25, color:"#34D399", pt:"Explorador",         en:"Explorer" },
  { key:"navegador",  order:3, min:1200, mult:1.5,  color:"#38BDF8", pt:"Navegador",          en:"Navigator" },
  { key:"guardiao",   order:4, min:3000, mult:1.75, color:"#F472B6", pt:"Guardião",           en:"Guardian" },
  { key:"comandante", order:5, min:7000, mult:2.0,  color:"#FBBF24", pt:"Comandante Estelar", en:"Star Commander" }
];
var TIER_MIN = { fundador:"comandante", membro:"navegador", apoiador:"explorador" };
var BADGES = {
  "hangar-1":    { icon:"🛡️", pt:"Primeiro Equipamento", en:"First Equipment" },
  "hangar-max":  { icon:"⚔️", pt:"Equipamento Máximo",   en:"Max Equipment" },
  "multi-jogos": { icon:"🎮", pt:"Multi-Jogos",           en:"Multi-Game" }
};

function esc(s){
  return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}
function getLang(){ try { return localStorage.getItem("roket_lang") === "en" ? "en" : "pt"; } catch(e){ return "pt"; } }
function getJSON(k, fb){ try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; } catch(e){ return fb; } }
function getProfile(){ var p = getJSON("rocketverso_profile", null); return p && p.name ? p : null; }

/* ---------- mesmo gerador determinístico de avatar de assets/verso.js ---------- */
function hashFNV1a(str){
  var h = 2166136261 >>> 0; str = String(str);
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
var avatarSeq = 0;
function renderAvatarSVG(seed, elementKey, rankKey, size){
  var el = ELEMENTS[elementKey] || ELEMENTS.eter;
  var sz = size || 40;
  var rk = RANKS.filter(function(r){ return r.key === rankKey; })[0] || RANKS[0];
  var h = hashFNV1a("AV:" + String(seed || "viajante") + ":" + el.key);
  var rnd = mulberry32(h);
  var skinTones = ["#F2C6A0","#E5B083","#D4956A","#C07D54","#F7D6B8"];
  var skin = skinTones[Math.floor(rnd()*skinTones.length)];
  var acc = Math.floor(rnd()*3);
  var crestShift = (rnd() - 0.5) * 8;
  var stars = rk.order;
  var gid = "rvcav_" + h + "_" + (++avatarSeq);
  var out = [];
  out.push('<svg viewBox="0 0 160 160" width="'+sz+'" height="'+sz+'" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Avatar">');
  out.push('<defs><radialGradient id="'+gid+'" cx="50%" cy="48%" r="52%"><stop offset="0%" stop-color="'+el.color+'" stop-opacity="0.42"/><stop offset="100%" stop-color="#0B0E17" stop-opacity="0"/></radialGradient></defs>');
  out.push('<circle cx="80" cy="80" r="78" fill="#0B0E17"/>');
  out.push('<circle cx="80" cy="80" r="74" fill="url(#'+gid+')"/>');
  out.push('<circle cx="80" cy="80" r="68" fill="none" stroke="'+rk.color+'" stroke-width="'+(rk.order>=4?2.5:1.5)+'" stroke-dasharray="'+(rk.order>=5?'none':'6 4')+'" opacity="0.7"/>');
  out.push('<path d="M44 136 Q80 152 116 136 L108 98 Q80 90 52 98 Z" fill="#182238" stroke="'+el.color+'" stroke-width="2.2"/>');
  out.push('<path d="M56 102 Q80 116 104 102 L98 134 Q80 142 62 134 Z" fill="'+el.color+'" opacity="0.28"/>');
  out.push('<polygon points="80,108 88,118 80,128 72,118" fill="'+el.color2+'" stroke="#0B0E17" stroke-width="1.5"/>');
  out.push('<path d="M40 72 C32 40, 56 18, '+(74+crestShift).toFixed(0)+' 14 C84 26, 92 12, 104 22 C122 30, 128 52, 120 74 C112 58, 98 46, 80 46 C62 46, 48 58, 40 72 Z" fill="'+el.color+'" stroke="'+el.color2+'" stroke-width="2"/>');
  out.push('<circle cx="80" cy="72" r="28" fill="'+skin+'" stroke="#0B0E17" stroke-width="2"/>');
  out.push('<path d="M50 62 C58 40, 74 36, 80 48 C88 34, 104 42, 110 62 C100 52, 90 50, 80 56 C70 50, 60 52, 50 62 Z" fill="'+el.color2+'"/>');
  out.push('<ellipse cx="69" cy="74" rx="4.2" ry="5.2" fill="#0B0E17"/><circle cx="70.5" cy="72.2" r="1.5" fill="#FFFFFF"/>');
  out.push('<ellipse cx="91" cy="74" rx="4.2" ry="5.2" fill="#0B0E17"/><circle cx="92.5" cy="72.2" r="1.5" fill="#FFFFFF"/>');
  out.push('<path d="M73 85 Q80 91 87 85" fill="none" stroke="#0B0E17" stroke-width="2.2" stroke-linecap="round"/>');
  if(acc === 0){
    out.push('<rect x="57" y="67" width="46" height="12" rx="6" fill="'+el.color2+'" opacity="0.28" stroke="'+el.color2+'" stroke-width="1.5"/>');
  } else if(acc === 1){
    out.push('<path d="M54 96 Q80 107 106 96 L102 106 Q80 115 58 106 Z" fill="'+el.color2+'"/>');
  } else {
    out.push('<circle cx="126" cy="54" r="7" fill="'+el.color2+'" stroke="#EEF2F8" stroke-width="1.5"/><circle cx="126" cy="54" r="12" fill="none" stroke="'+el.color+'" stroke-width="1" opacity="0.6"/>');
  }
  for(var s = 0; s < stars; s++){
    var sx = 80 + (s - (stars - 1)/2) * 14;
    out.push('<circle cx="'+sx.toFixed(1)+'" cy="148" r="3.4" fill="'+rk.color+'" stroke="#0B0E17" stroke-width="1"/>');
  }
  out.push('</svg>');
  return out.join("");
}

/* ---------- patente e insígnias ---------- */
function rankByKey(k){ return RANKS.filter(function(r){ return r.key === k; })[0] || null; }
function rankFromLabel(lbl){
  lbl = String(lbl || "").toLowerCase();
  for(var i=0;i<RANKS.length;i++){ if(lbl === RANKS[i].pt.toLowerCase() || lbl === RANKS[i].en.toLowerCase()) return RANKS[i]; }
  return null;
}
function computeRankLocal(prof){
  var c = getJSON("rocketverso_coins", null);
  var earned = c ? (c.totalEarned || c.balance || 0) : 0;
  var best = RANKS[0];
  for(var i=0;i<RANKS.length;i++) if(earned >= RANKS[i].min) best = RANKS[i];
  var mk = TIER_MIN[prof && prof.tier];
  if(mk){ var mr = rankByKey(mk); if(mr && mr.order > best.order) best = mr; }
  if(prof && prof.rank && rankByKey(prof.rank) && rankByKey(prof.rank).order > best.order) best = rankByKey(prof.rank);
  return best;
}
function myIdentity(){
  var prof = getProfile();
  if(!prof) return null;
  var rk = computeRankLocal(prof);
  var up = getJSON("rocketverso_upgrades", {}) || {};
  var badges = Array.isArray(up.badges) ? up.badges.slice() : [];
  if(rk.order >= 2) badges.push("rank-" + rk.key);
  return {
    name: prof.name, serial: prof.serial || "", element: prof.element || "eter",
    seed: prof.avatarSeed || prof.key || (prof.name + ":" + prof.serial),
    tier: prof.tier || "viajante", rankKey: rk.key, badges: badges
  };
}
function identityOfMessage(m){
  var rk = rankByKey(m.rankKey) || rankFromLabel(m.rank) || RANKS[0];
  return {
    name: m.name || "Viajante", serial: m.serial || "", element: m.element || "eter",
    seed: m.seed || m.avatarSeed || ((m.name || "Viajante") + ":" + (m.serial || "")),
    rankKey: rk.key, badges: Array.isArray(m.badges) ? m.badges : []
  };
}
function identityOfContact(c){
  var rk = rankByKey(c.rankKey) || rankFromLabel(c.rank) || (c.serial === "#0001" ? RANKS[4] : RANKS[0]);
  return {
    name: c.name, serial: c.serial || "", element: c.element || "eter",
    seed: c.seed || (c.serial === "#0001" ? "RK-F001-ABIR" : (c.name + ":" + (c.serial || ""))),
    rankKey: rk.key, badges: Array.isArray(c.badges) ? c.badges : (c.serial === "#0001" ? ["rank-comandante"] : [])
  };
}
function avatarHTML(idn, size, cls){
  return '<span class="rvc-av '+(cls||"")+'" title="'+esc(idn.name)+'">'+renderAvatarSVG(idn.seed, idn.element, idn.rankKey, size)+'</span>';
}
function rankPill(idn, pt){
  var rk = rankByKey(idn.rankKey) || RANKS[0];
  return '<span class="rvc-rank" style="color:'+rk.color+';border-color:'+rk.color+'55;background:'+rk.color+'1f">★ '+esc(pt ? rk.pt : rk.en)+'</span>';
}
function badgePills(idn, pt){
  var seen = {}, out = [];
  (idn.badges || []).forEach(function(b){
    if(seen[b]) return; seen[b] = 1;
    var def = BADGES[b];
    if(!def && /^rank-/.test(b)){ var rk = rankByKey(b.slice(5)); if(rk) def = { icon:"🏅", pt:"Insígnia " + rk.pt, en: rk.en + " Badge" }; }
    if(!def) def = { icon:"🎖️", pt:String(b), en:String(b) };
    out.push('<span class="rvc-ins" title="'+esc(pt ? def.pt : def.en)+'">'+def.icon+'</span>');
  });
  return out.length ? '<span class="rvc-ins-row">'+out.slice(0,5).join("")+'</span>' : "";
}

/* ---------- dados ---------- */
function loadData(){
  var d = getJSON(STORE_KEY, null);
  if(!d || !d.rooms || !d.dms) d = { rooms: {}, dms: {}, contacts: [{ name:"Abir", serial:"#0001", element:"eter", rank:"Comandante Estelar", rankKey:"comandante", seed:"RK-F001-ABIR" }] };
  Object.keys(ROOM_ALIAS).forEach(function(old){
    if(Array.isArray(d.rooms[old])){
      d.rooms[ROOM_ALIAS[old]] = (d.rooms[ROOM_ALIAS[old]] || []).concat(d.rooms[old]);
      delete d.rooms[old];
    }
  });
  ROOMS.forEach(function(r){ if(!Array.isArray(d.rooms[r.id])) d.rooms[r.id] = []; });
  if(!Array.isArray(d.contacts)) d.contacts = [];
  return d;
}
function saveData(d){ try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch(e){} }
function nowTime(){ var d = new Date(); return String(d.getHours()).padStart(2,"0") + ":" + String(d.getMinutes()).padStart(2,"0"); }
function dmKey(a, b){
  var pair = [String(a||"").trim().toLowerCase(), String(b||"").trim().toLowerCase()].sort();
  return "dm::" + pair[0] + "::" + pair[1];
}
function contactLabel(c){ return c.name + (c.serial ? " ("+c.serial+")" : ""); }
function portalHref(){
  var p = location.pathname || "";
  if(p.indexOf("/games/") >= 0 || p.indexOf("/apps/") >= 0) return "../../index.html#/portal";
  return "#/portal";
}
function shouldShowFab(){
  var p = location.pathname || "";
  if(p.indexOf("/games/") >= 0 || p.indexOf("/apps/rocketverso") >= 0) return true;
  if(getProfile()) return true;
  var h = (location.hash || "").toLowerCase();
  return /^#\/?(cofre|mural|portal|apoiar|membros)(\/|$)/.test(h);
}

var bc = null;
try { if(typeof BroadcastChannel !== "undefined") bc = new BroadcastChannel("rocketverso_chat"); } catch(e){}

var state = { open: false, tab: "public", room: "hall-geral", dmTarget: "Abir (#0001)", unread: 0 };
var root = null;

function injectCSS(){
  if(document.getElementById("rvc-style")) return;
  var st = document.createElement("style");
  st.id = "rvc-style";
  st.textContent = [
    "#rvc-root{position:fixed;right:16px;bottom:16px;z-index:9990;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#EEF2F8}",
    "#rvc-root *{box-sizing:border-box}",
    ".rvc-fab{display:inline-flex;align-items:center;gap:8px;padding:11px 16px;border-radius:999px;border:1px solid rgba(56,189,248,.45);background:linear-gradient(135deg,#131B2E,#1B2742);color:#EEF2F8;font-weight:700;font-size:13.5px;cursor:pointer;box-shadow:0 10px 28px rgba(0,0,0,.45);transition:transform .15s,border-color .15s}",
    ".rvc-fab:hover{transform:translateY(-2px);border-color:#FBBF24}",
    ".rvc-dot{width:8px;height:8px;border-radius:50%;background:#34D399;box-shadow:0 0 8px #34D399}",
    ".rvc-badge{background:#F97316;color:#0B0E17;font-size:11px;font-weight:800;padding:1px 6px;border-radius:999px}",
    ".rvc-panel{position:fixed;right:16px;bottom:70px;width:min(400px,calc(100vw - 24px));height:min(560px,calc(100vh - 100px));background:#0E1422;border:1px solid #24304A;border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.6);display:none;flex-direction:column;overflow:hidden}",
    ".rvc-panel.open{display:flex}",
    ".rvc-head{padding:9px 12px;background:linear-gradient(135deg,#131B2E,#0E1422);border-bottom:1px solid #24304A;display:flex;align-items:center;justify-content:space-between;gap:8px}",
    ".rvc-title{font-size:14px;font-weight:800;display:flex;align-items:center;gap:7px}",
    ".rvc-me{display:flex;align-items:center;gap:8px;min-width:0;flex:1;justify-content:flex-end}",
    ".rvc-me-txt{display:flex;flex-direction:column;align-items:flex-end;gap:2px;min-width:0}",
    ".rvc-me-name{font-size:11.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}",
    ".rvc-me-line{display:flex;gap:4px;align-items:center}",
    ".rvc-close{background:none;border:1px solid #24304A;color:#A3ADC2;border-radius:8px;width:28px;height:28px;cursor:pointer;font-size:15px;flex:0 0 28px}",
    ".rvc-close:hover{color:#EEF2F8;border-color:#38BDF8}",
    ".rvc-tabs{display:flex;border-bottom:1px solid #24304A;background:#0B101C}",
    ".rvc-tabs button{flex:1;padding:9px 8px;background:none;border:0;color:#94A3B8;font-size:12.5px;font-weight:700;cursor:pointer;border-bottom:2px solid transparent}",
    ".rvc-tabs button.on{color:#EEF2F8;border-bottom-color:#38BDF8;background:rgba(56,189,248,.07)}",
    ".rvc-subbar{padding:8px 10px;border-bottom:1px solid #1E293B;display:flex;gap:6px;flex-wrap:wrap;align-items:center;background:#0C111E}",
    ".rvc-chip{padding:4px 9px;border-radius:999px;border:1px solid #24304A;background:#131B2E;color:#CBD5E1;font-size:11.5px;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;gap:5px}",
    ".rvc-chip.on{border-color:#38BDF8;color:#EEF2F8;background:rgba(56,189,248,.16)}",
    ".rvc-chip .rvc-av{width:20px;height:20px}",
    ".rvc-dm-head{padding:7px 12px;border-bottom:1px solid #1E293B;display:flex;align-items:center;gap:8px;background:#0B101C;font-size:12px}",
    ".rvc-dm-head .rvc-av{width:30px;height:30px}",
    ".rvc-dm-add{display:flex;gap:6px;width:100%;margin-top:4px}",
    ".rvc-dm-add input{flex:1;min-width:0;padding:5px 8px;border-radius:8px;border:1px solid #24304A;background:#090D16;color:#EEF2F8;font-size:12px}",
    ".rvc-dm-add button{padding:5px 10px;border-radius:8px;border:0;background:#38BDF8;color:#0B0E17;font-size:11.5px;font-weight:700;cursor:pointer}",
    ".rvc-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}",
    ".rvc-empty{color:#94A3B8;font-size:12.5px;text-align:center;margin:auto 8px;line-height:1.5}",
    ".rvc-msg{display:flex;gap:8px;align-items:flex-start}",
    ".rvc-av{width:36px;height:36px;border-radius:50%;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;overflow:hidden;background:#0B0E17}",
    ".rvc-av svg{display:block;width:100%;height:100%}",
    ".rvc-bub{background:#151E33;border:1px solid #24304A;border-radius:12px;padding:7px 10px;max-width:calc(100% - 46px);word-break:break-word}",
    ".rvc-msg.me .rvc-bub{background:#172844;border-color:rgba(56,189,248,.4)}",
    ".rvc-meta{display:flex;align-items:center;gap:5px;flex-wrap:wrap;font-size:11px;margin-bottom:3px}",
    ".rvc-name{font-weight:700;color:#EEF2F8}",
    ".rvc-serial{color:#94A3B8;font-size:10px}",
    ".rvc-rank{font-size:10px;padding:1px 6px;border-radius:999px;border:1px solid transparent;font-weight:700;white-space:nowrap}",
    ".rvc-ins-row{display:inline-flex;gap:2px}",
    ".rvc-ins{font-size:11px;line-height:1;padding:1px 3px;border-radius:6px;background:rgba(255,255,255,.06)}",
    ".rvc-time{color:#64748B;margin-left:auto}",
    ".rvc-text{font-size:13px;line-height:1.45;color:#E2E8F0}",
    ".rvc-form{padding:10px;border-top:1px solid #24304A;display:flex;gap:8px;background:#0B101C}",
    ".rvc-form input{flex:1;min-width:0;padding:9px 11px;border-radius:10px;border:1px solid #24304A;background:#090D16;color:#EEF2F8;font-size:13px}",
    ".rvc-form input:focus{outline:none;border-color:#38BDF8}",
    ".rvc-form button{padding:9px 14px;border-radius:10px;border:0;background:linear-gradient(135deg,#38BDF8,#60A5FA);color:#0B0E17;font-weight:800;font-size:13px;cursor:pointer}",
    ".rvc-foot{padding:5px 12px;background:#080B13;border-top:1px solid #182032;font-size:10.5px;color:#64748B;display:flex;justify-content:space-between;align-items:center}",
    ".rvc-gate{padding:24px 18px;text-align:center;margin:auto}",
    ".rvc-gate p{font-size:13px;color:#A3ADC2;line-height:1.5;margin:0 0 14px}",
    ".rvc-gate a{display:inline-block;padding:9px 16px;border-radius:10px;background:#38BDF8;color:#0B0E17;font-weight:800;font-size:13px;text-decoration:none}",
    "@media(max-width:480px){#rvc-root{right:10px;bottom:10px}.rvc-panel{right:10px;bottom:62px;width:calc(100vw - 20px);height:min(520px,calc(100vh - 84px))}}"
  ].join("");
  document.head.appendChild(st);
}

function messageHTML(m, me, pt){
  var idn = identityOfMessage(m);
  var isMe = me && m.serial === me.serial && m.name === me.name;
  if(isMe) idn = me; // sempre o avatar/patente/insígnias atuais do próprio usuário
  return '<div class="rvc-msg'+(isMe?" me":"")+'">'
    + avatarHTML(idn, 36)
    + '<div class="rvc-bub">'
      + '<div class="rvc-meta"><span class="rvc-name">'+esc(idn.name)+'</span>'+(idn.serial?'<span class="rvc-serial">'+esc(idn.serial)+'</span>':'')
      + rankPill(idn, pt) + badgePills(idn, pt)
      + '<span class="rvc-time">'+esc(m.time||"")+'</span></div>'
      + '<div class="rvc-text">'+esc(m.text)+'</div>'
    + '</div></div>';
}

function render(){
  if(!root) return;
  var visible = shouldShowFab();
  root.style.display = visible ? "block" : "none";
  if(!visible) return;

  var pt = getLang() === "pt";
  var me = myIdentity();
  var data = loadData();

  var bodyHTML = "";
  if(!me){
    bodyHTML = '<div class="rvc-gate"><p>'+(pt
      ? "Entre gratuitamente no ROCKET.VERSO como Viajante para conversar nas salas públicas e enviar DMs."
      : "Join ROCKET.VERSO for free as a Traveler to chat in public rooms and send DMs.")+'</p>'
      +'<a href="'+esc(portalHref())+'">'+(pt ? "Entrar no Portal (Gratuito)" : "Enter Portal (Free)")+' →</a></div>';
  } else {
    var tabsHTML = '<div class="rvc-tabs">'
      +'<button type="button" data-rvc-tab="public" class="'+(state.tab==="public"?"on":"")+'">'+(pt?"Salas Públicas":"Public Rooms")+'</button>'
      +'<button type="button" data-rvc-tab="dm" class="'+(state.tab==="dm"?"on":"")+'">'+(pt?"Mensagens (DM)":"Direct (DM)")+'</button>'
      +'</div>';

    var subHTML = "", dmHead = "";
    var msgs = [];
    if(state.tab === "public"){
      subHTML = '<div class="rvc-subbar">' + ROOMS.map(function(rm){
        return '<button type="button" class="rvc-chip'+(state.room===rm.id?" on":"")+'" data-rvc-room="'+rm.id+'" title="'+esc(pt?rm.descPt:rm.descEn)+'">'+esc(rm.label)+'</button>';
      }).join("") + '</div>';
      msgs = data.rooms[state.room] || [];
    } else {
      var contacts = data.contacts.slice();
      if(!contacts.length) contacts.push({ name:"Abir", serial:"#0001", element:"eter" });
      subHTML = '<div class="rvc-subbar">' + contacts.map(function(c){
        var label = contactLabel(c), idn = identityOfContact(c);
        return '<button type="button" class="rvc-chip'+(state.dmTarget===label?" on":"")+'" data-rvc-dm="'+esc(label)+'">'+avatarHTML(idn, 20)+esc(label)+'</button>';
      }).join("")
      + '<div class="rvc-dm-add"><input id="rvcNewDm" type="text" placeholder="'+(pt?"Novo DM: nome ou serial...":"New DM: name or serial...")+'" maxlength="32">'
      + '<button type="button" id="rvcAddDmBtn">'+(pt?"Abrir":"Open")+'</button></div></div>';
      var target = contacts.filter(function(c){ return contactLabel(c) === state.dmTarget; })[0] || { name: state.dmTarget, serial: "", element: "ar" };
      var tidn = identityOfContact(target);
      dmHead = '<div class="rvc-dm-head">'+avatarHTML(tidn, 30)+'<b>'+esc(state.dmTarget)+'</b>'+rankPill(tidn, pt)+badgePills(tidn, pt)+'</div>';
      msgs = data.dms[dmKey(me.name + " (" + me.serial + ")", state.dmTarget)] || [];
    }

    var listHTML = '<div class="rvc-msgs" id="rvcMsgs">' + (msgs.length ? msgs.map(function(m){ return messageHTML(m, me, pt); }).join("")
      : '<div class="rvc-empty">'+(state.tab==="public"
        ? (pt ? "Nenhuma mensagem ainda em "+esc((ROOMS.filter(function(r){return r.id===state.room;})[0]||{}).label || state.room)+". Seja o primeiro viajante a enviar um sinal!" : "No messages yet. Be the first traveler to send a signal!")
        : (pt ? "Inicie uma conversa privada com "+esc(state.dmTarget)+"." : "Start a direct conversation with "+esc(state.dmTarget)+"."))+'</div>') + '</div>';

    var formHTML = '<form class="rvc-form" id="rvcForm">'
      +'<input id="rvcInput" type="text" maxlength="280" autocomplete="off" placeholder="'+(pt?"Escreva sua mensagem...":"Write a message...")+'">'
      +'<button type="submit">'+(pt?"Enviar":"Send")+'</button></form>';

    bodyHTML = tabsHTML + subHTML + dmHead + listHTML + formHTML;
  }

  var modeNote = window.RV_REALTIME_CONFIG && window.RV_REALTIME_CONFIG.provider
    ? (pt ? "Conectado: " + window.RV_REALTIME_CONFIG.provider : "Connected: " + window.RV_REALTIME_CONFIG.provider)
    : (pt ? "Modo local (sincronizado entre abas)" : "Local mode (synced across tabs)");

  var headMe = me ? '<div class="rvc-me">'+avatarHTML(me, 32)+'<div class="rvc-me-txt"><span class="rvc-me-name">'+esc(me.name)+' '+esc(me.serial)+'</span><span class="rvc-me-line">'+rankPill(me, pt)+badgePills(me, pt)+'</span></div></div>' : '';

  root.innerHTML =
    '<div class="rvc-panel'+(state.open?" open":"")+'" id="rvcPanel" role="dialog" aria-label="Chat ROCKET.VERSO">'
      +'<div class="rvc-head"><div class="rvc-title"><span class="rvc-dot"></span>Chat</div>'+headMe
      +'<button type="button" class="rvc-close" id="rvcClose" aria-label="Fechar">×</button></div>'
      + bodyHTML
      +'<div class="rvc-foot"><span>'+esc(modeNote)+'</span><span>'+(me ? esc(me.serial) : "VERSO")+'</span></div>'
    +'</div>'
    +'<button type="button" class="rvc-fab" id="rvcFab" aria-expanded="'+(state.open?"true":"false")+'">'
      +'<span class="rvc-dot"></span><span>Chat</span>'
      +(state.unread > 0 ? '<span class="rvc-badge">'+state.unread+'</span>' : '')
    +'</button>';

  bindEvents();
  var box = document.getElementById("rvcMsgs");
  if(box) box.scrollTop = box.scrollHeight;
}

function bindEvents(){
  var fab = document.getElementById("rvcFab");
  if(fab) fab.onclick = function(){ state.open = !state.open; if(state.open) state.unread = 0; render(); };
  var cl = document.getElementById("rvcClose");
  if(cl) cl.onclick = function(){ state.open = false; render(); };

  root.querySelectorAll("[data-rvc-tab]").forEach(function(b){
    b.onclick = function(){ state.tab = b.getAttribute("data-rvc-tab"); render(); };
  });
  root.querySelectorAll("[data-rvc-room]").forEach(function(b){
    b.onclick = function(){ state.room = b.getAttribute("data-rvc-room"); render(); };
  });
  root.querySelectorAll("[data-rvc-dm]").forEach(function(b){
    b.onclick = function(){ state.dmTarget = b.getAttribute("data-rvc-dm"); render(); };
  });

  var addBtn = document.getElementById("rvcAddDmBtn");
  var addInp = document.getElementById("rvcNewDm");
  if(addBtn && addInp){
    addBtn.onclick = function(){
      var val = addInp.value.trim();
      if(!val) return;
      var d = loadData();
      if(!d.contacts.some(function(c){ return contactLabel(c).toLowerCase() === val.toLowerCase(); })){
        var sm = val.match(/^(.*?)\s*\((#?\w+)\)\s*$/);
        d.contacts.push({ name: sm ? sm[1] : val, serial: sm ? sm[2] : "", element: "ar" });
        saveData(d);
      }
      state.dmTarget = val;
      render();
    };
  }

  var form = document.getElementById("rvcForm");
  if(form){
    form.onsubmit = function(e){
      e.preventDefault();
      var inp = document.getElementById("rvcInput");
      var txt = inp ? inp.value.trim() : "";
      var me = myIdentity();
      if(!txt || !me) return;
      var pt = getLang() === "pt";
      var rk = rankByKey(me.rankKey) || RANKS[0];
      var msg = {
        id: Date.now() + "-" + Math.random().toString(36).slice(2,6),
        name: me.name, serial: me.serial, element: me.element,
        seed: me.seed, rankKey: me.rankKey, rank: pt ? rk.pt : rk.en, badges: me.badges,
        text: txt, time: nowTime()
      };
      var d = loadData();
      if(state.tab === "public"){
        d.rooms[state.room].push(msg);
        if(d.rooms[state.room].length > 80) d.rooms[state.room] = d.rooms[state.room].slice(-80);
      } else {
        var k = dmKey(me.name + " (" + me.serial + ")", state.dmTarget);
        d.dms[k] = d.dms[k] || [];
        d.dms[k].push(msg);
        if(d.dms[k].length > 80) d.dms[k] = d.dms[k].slice(-80);
      }
      saveData(d);
      if(bc) try { bc.postMessage({ type:"sync", tab: state.tab, room: state.room }); } catch(e2){}
      render();
      var nextInp = document.getElementById("rvcInput");
      if(nextInp) nextInp.focus();
    };
  }
}

function init(){
  injectCSS();
  root = document.getElementById("rvc-root");
  if(!root){
    root = document.createElement("div");
    root.id = "rvc-root";
    document.body.appendChild(root);
  }
  render();
  window.addEventListener("hashchange", render);
  window.addEventListener("rvcoins", render);
  window.addEventListener("storage", function(e){
    if(e.key === STORE_KEY || e.key === "rocketverso_profile" || e.key === "rocketverso_coins" || e.key === "rocketverso_upgrades" || e.key === "roket_lang"){
      if(e.key === STORE_KEY && !state.open) state.unread++;
      render();
    }
  });
  if(bc){
    bc.onmessage = function(){
      if(!state.open) state.unread++;
      render();
    };
  }
}

window.ROCKETVERSO_CHAT = {
  open: function(){ state.open = true; state.unread = 0; render(); },
  close: function(){ state.open = false; render(); },
  refresh: render,
  renderAvatarSVG: renderAvatarSVG
};

if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
})();
