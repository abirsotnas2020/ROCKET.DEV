/* ROCKET.VERSO — Chat Universal dos Membros (100% estático, localStorage + BroadcastChannel) */
(function(){
"use strict";

// Pronto para plugar backend realtime gratuito (Supabase / Firebase) no futuro:
window.RV_REALTIME_CONFIG = window.RV_REALTIME_CONFIG || {
  provider: "",
  url: "",
  anonKey: ""
};

var STORE_KEY = "rocketverso_chat_v1";
var ROOMS = [
  { id: "hall-geral", label: "#praca-central", descPt: "Boas-vindas e conversa na Praça Central", descEn: "Welcome & Central Plaza chat" },
  { id: "viagem-espacial", label: "#mercado-e-trocas", descPt: "Compra, venda, recursos e trabalho", descEn: "Buy, sell, resources & work" },
  { id: "planetas", label: "#salao-de-jogos", descPt: "Partidas de Cartas, Damas e dicas", descEn: "Card games, Checkers & tips" }
];

var EL_COLORS = {
  fogo: "#F97316", agua: "#38BDF8", terra: "#34D399", ar: "#A78BFA", eter: "#F472B6"
};

function esc(s){
  return String(s == null ? "" : s).replace(/[&<>"']/g, function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
}
function getLang(){
  try { return localStorage.getItem("roket_lang") === "en" ? "en" : "pt"; } catch(e){ return "pt"; }
}
function getProfile(){
  try { var p = JSON.parse(localStorage.getItem("rocketverso_profile") || "null"); return p && p.name ? p : null; } catch(e){ return null; }
}
function getRankLabel(prof, pt){
  if(window.ROCKETVERSO && window.ROCKETVERSO.getRank){
    var rk = window.ROCKETVERSO.getRank(prof);
    return pt ? rk.pt : rk.en;
  }
  var map = {
    fundador: pt ? "Comandante Estelar" : "Star Commander",
    membro: pt ? "Navegador" : "Navigator",
    apoiador: pt ? "Explorador" : "Explorer",
    viajante: pt ? "Viajante" : "Traveler",
    preview: pt ? "Viajante" : "Traveler"
  };
  return (prof && map[prof.tier]) || (pt ? "Viajante" : "Traveler");
}
function loadData(){
  try {
    var d = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    if(d && d.rooms && d.dms) return d;
  } catch(e){}
  return { rooms: { "hall-geral":[], "viagem-espacial":[], "planetas":[] }, dms: {}, contacts: [{ name:"Abir", serial:"#0001", element:"eter", rank:"Comandante Estelar" }] };
}
function saveData(d){
  try { localStorage.setItem(STORE_KEY, JSON.stringify(d)); } catch(e){}
}
function nowTime(){
  var d = new Date();
  return String(d.getHours()).padStart(2,"0") + ":" + String(d.getMinutes()).padStart(2,"0");
}
function dmKey(a, b){
  var pair = [String(a||"").trim().toLowerCase(), String(b||"").trim().toLowerCase()].sort();
  return "dm::" + pair[0] + "::" + pair[1];
}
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
    ".rvc-panel{position:fixed;right:16px;bottom:70px;width:min(380px,calc(100vw - 24px));height:min(520px,calc(100vh - 100px));background:#0E1422;border:1px solid #24304A;border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.6);display:none;flex-direction:column;overflow:hidden}",
    ".rvc-panel.open{display:flex}",
    ".rvc-head{padding:11px 14px;background:linear-gradient(135deg,#131B2E,#0E1422);border-bottom:1px solid #24304A;display:flex;align-items:center;justify-content:space-between;gap:8px}",
    ".rvc-title{font-size:14px;font-weight:800;display:flex;align-items:center;gap:7px}",
    ".rvc-close{background:none;border:1px solid #24304A;color:#A3ADC2;border-radius:8px;width:28px;height:28px;cursor:pointer;font-size:15px}",
    ".rvc-close:hover{color:#EEF2F8;border-color:#38BDF8}",
    ".rvc-tabs{display:flex;border-bottom:1px solid #24304A;background:#0B101C}",
    ".rvc-tabs button{flex:1;padding:9px 8px;background:none;border:0;color:#94A3B8;font-size:12.5px;font-weight:700;cursor:pointer;border-bottom:2px solid transparent}",
    ".rvc-tabs button.on{color:#EEF2F8;border-bottom-color:#38BDF8;background:rgba(56,189,248,.07)}",
    ".rvc-subbar{padding:8px 10px;border-bottom:1px solid #1E293B;display:flex;gap:6px;flex-wrap:wrap;align-items:center;background:#0C111E}",
    ".rvc-chip{padding:4px 9px;border-radius:999px;border:1px solid #24304A;background:#131B2E;color:#CBD5E1;font-size:11.5px;font-weight:600;cursor:pointer}",
    ".rvc-chip.on{border-color:#38BDF8;color:#EEF2F8;background:rgba(56,189,248,.16)}",
    ".rvc-dm-add{display:flex;gap:6px;width:100%;margin-top:4px}",
    ".rvc-dm-add input{flex:1;min-width:0;padding:5px 8px;border-radius:8px;border:1px solid #24304A;background:#090D16;color:#EEF2F8;font-size:12px}",
    ".rvc-dm-add button{padding:5px 10px;border-radius:8px;border:0;background:#38BDF8;color:#0B0E17;font-size:11.5px;font-weight:700;cursor:pointer}",
    ".rvc-msgs{flex:1;overflow-y:auto;padding:12px;display:flex;flex-direction:column;gap:10px}",
    ".rvc-empty{color:#94A3B8;font-size:12.5px;text-align:center;margin:auto 8px;line-height:1.5}",
    ".rvc-msg{display:flex;gap:8px;align-items:flex-start}",
    ".rvc-av{width:28px;height:28px;border-radius:50%;flex:0 0 28px;display:flex;align-items:center;justify-content:center;font-size:12px;font-weight:800;color:#0B0E17;border:2px solid rgba(255,255,255,.25)}",
    ".rvc-bub{background:#151E33;border:1px solid #24304A;border-radius:12px;padding:7px 10px;max-width:calc(100% - 38px);word-break:break-word}",
    ".rvc-msg.me .rvc-bub{background:#172844;border-color:rgba(56,189,248,.4)}",
    ".rvc-meta{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:11px;margin-bottom:3px}",
    ".rvc-name{font-weight:700;color:#EEF2F8}",
    ".rvc-rank{font-size:10px;padding:1px 6px;border-radius:999px;background:rgba(251,191,36,.14);color:#FBBF24;font-weight:700}",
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
    "@media(max-width:480px){#rvc-root{right:10px;bottom:10px}.rvc-panel{right:10px;bottom:62px;width:calc(100vw - 20px);height:min(480px,calc(100vh - 84px))}}"
  ].join("");
  document.head.appendChild(st);
}

var root = null;

function render(){
  if(!root) return;
  var visible = shouldShowFab();
  root.style.display = visible ? "block" : "none";
  if(!visible) return;

  var pt = getLang() === "pt";
  var prof = getProfile();
  var data = loadData();

  var bodyHTML = "";
  if(!prof){
    bodyHTML = '<div class="rvc-gate"><p>'+(pt
      ? "Entre gratuitamente no ROCKET.VERSO como Viajante para conversar nas salas públicas e enviar DMs."
      : "Join ROCKET.VERSO for free as a Traveler to chat in public rooms and send DMs.")+'</p>'
      +'<a href="'+esc(portalHref())+'">'+(pt ? "Entrar no Portal (Gratuito)" : "Enter Portal (Free)")+' →</a></div>';
  } else {
    var tabsHTML = '<div class="rvc-tabs">'
      +'<button type="button" data-rvc-tab="public" class="'+(state.tab==="public"?"on":"")+'">'+(pt?"Salas Públicas":"Public Rooms")+'</button>'
      +'<button type="button" data-rvc-tab="dm" class="'+(state.tab==="dm"?"on":"")+'">'+(pt?"Mensagens (DM)":"Direct (DM)")+'</button>'
      +'</div>';

    var subHTML = "";
    var msgs = [];
    if(state.tab === "public"){
      subHTML = '<div class="rvc-subbar">' + ROOMS.map(function(rm){
        return '<button type="button" class="rvc-chip'+(state.room===rm.id?" on":"")+'" data-rvc-room="'+rm.id+'">'+esc(rm.label)+'</button>';
      }).join("") + '</div>';
      msgs = (data.rooms && data.rooms[state.room]) || [];
    } else {
      var contacts = (data.contacts || []).slice();
      if(!contacts.length) contacts.push({ name:"Abir", serial:"#0001", element:"eter" });
      subHTML = '<div class="rvc-subbar">' + contacts.map(function(c){
        var label = c.name + (c.serial ? " ("+c.serial+")" : "");
        return '<button type="button" class="rvc-chip'+(state.dmTarget===label?" on":"")+'" data-rvc-dm="'+esc(label)+'">'+esc(label)+'</button>';
      }).join("")
      + '<div class="rvc-dm-add"><input id="rvcNewDm" type="text" placeholder="'+(pt?"Novo DM: nome ou serial...":"New DM: name or serial...")+'" maxlength="32">'
      + '<button type="button" id="rvcAddDmBtn">'+(pt?"Abrir":"Open")+'</button></div></div>';
      var key = dmKey(prof.name + " (" + prof.serial + ")", state.dmTarget);
      msgs = (data.dms && data.dms[key]) || [];
    }

    var listHTML = '<div class="rvc-msgs" id="rvcMsgs">' + (msgs.length ? msgs.map(function(m){
      var isMe = m.serial === prof.serial && m.name === prof.name;
      var col = EL_COLORS[m.element] || "#38BDF8";
      var init = (m.name || "V").slice(0,1).toUpperCase();
      return '<div class="rvc-msg'+(isMe?" me":"")+'">'
        +'<div class="rvc-av" style="background:'+col+'">'+esc(init)+'</div>'
        +'<div class="rvc-bub">'
          +'<div class="rvc-meta"><span class="rvc-name">'+esc(m.name)+'</span><span class="rvc-rank">'+esc(m.rank||"")+'</span><span class="rvc-time">'+esc(m.time||"")+'</span></div>'
          +'<div class="rvc-text">'+esc(m.text)+'</div>'
        +'</div></div>';
    }).join("") : '<div class="rvc-empty">'+(state.tab==="public"
      ? (pt ? "Nenhuma mensagem ainda em #"+state.room+". Seja o primeiro viajante a enviar um sinal!" : "No messages in #"+state.room+" yet. Be the first traveler to send a signal!")
      : (pt ? "Inicie uma conversa privada com "+esc(state.dmTarget)+"." : "Start a direct conversation with "+esc(state.dmTarget)+"."))+'</div>') + '</div>';

    var formHTML = '<form class="rvc-form" id="rvcForm">'
      +'<input id="rvcInput" type="text" maxlength="280" autocomplete="off" placeholder="'+(pt?"Escreva sua mensagem...":"Write a message...")+'">'
      +'<button type="submit">'+(pt?"Enviar":"Send")+'</button></form>';

    bodyHTML = tabsHTML + subHTML + listHTML + formHTML;
  }

  var modeNote = window.RV_REALTIME_CONFIG && window.RV_REALTIME_CONFIG.provider
    ? (pt ? "Conectado: " + window.RV_REALTIME_CONFIG.provider : "Connected: " + window.RV_REALTIME_CONFIG.provider)
    : (pt ? "Modo local (sincronizado entre abas)" : "Local mode (synced across tabs)");

  root.innerHTML =
    '<div class="rvc-panel'+(state.open?" open":"")+'" id="rvcPanel" role="dialog" aria-label="Chat ROCKET.VERSO">'
      +'<div class="rvc-head"><div class="rvc-title"><span class="rvc-dot"></span>Chat ROCKET.VERSO</div>'
      +'<button type="button" class="rvc-close" id="rvcClose" aria-label="Fechar">×</button></div>'
      + bodyHTML
      +'<div class="rvc-foot"><span>'+esc(modeNote)+'</span><span>'+(prof ? esc(prof.serial) : "VERSO")+'</span></div>'
    +'</div>'
    +'<button type="button" class="rvc-fab" id="rvcFab" aria-expanded="'+(state.open?"true":"false")+'">'
      +'<span class="rvc-dot"></span><span>'+(pt?"Chat":"Chat")+'</span>'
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
      if(!d.contacts.some(function(c){ return (c.name + (c.serial?" ("+c.serial+")":"")).toLowerCase() === val.toLowerCase(); })){
        d.contacts.push({ name: val, serial: "", element: "ar" });
        saveData(d);
      }
      state.dmTarget = val;
      render();
    };
  }

  var form = document.getElementById("rvcForm");
  var inp = document.getElementById("rvcInput");
  if(form && inp){
    form.onsubmit = function(ev){
      ev.preventDefault();
      var txt = inp.value.trim();
      var prof = getProfile();
      if(!txt || !prof) return;
      var pt = getLang() === "pt";
      var msg = {
        id: Date.now() + "-" + Math.random().toString(36).slice(2,6),
        name: prof.name,
        serial: prof.serial || "",
        element: prof.element || "eter",
        rank: getRankLabel(prof, pt),
        text: txt,
        time: nowTime()
      };
      var d = loadData();
      if(state.tab === "public"){
        d.rooms[state.room] = d.rooms[state.room] || [];
        d.rooms[state.room].push(msg);
        if(d.rooms[state.room].length > 80) d.rooms[state.room] = d.rooms[state.room].slice(-80);
      } else {
        var k = dmKey(prof.name + " (" + prof.serial + ")", state.dmTarget);
        d.dms[k] = d.dms[k] || [];
        d.dms[k].push(msg);
        if(d.dms[k].length > 80) d.dms[k] = d.dms[k].slice(-80);
      }
      saveData(d);
      if(bc) try { bc.postMessage({ type:"sync", tab: state.tab, room: state.room }); } catch(e){}
      render();
      var nextInp = document.getElementById("rvcInput");
      if(nextInp) nextInp.focus();
    };
  }
}

function init(){
  injectCSS();
  if(!document.getElementById("rvc-root")){
    root = document.createElement("div");
    root.id = "rvc-root";
    document.body.appendChild(root);
  } else {
    root = document.getElementById("rvc-root");
  }
  render();
  window.addEventListener("hashchange", render);
  window.addEventListener("storage", function(e){
    if(e.key === STORE_KEY || e.key === "rocketverso_profile" || e.key === "roket_lang"){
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
  refresh: render
};

if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
else init();
})();
