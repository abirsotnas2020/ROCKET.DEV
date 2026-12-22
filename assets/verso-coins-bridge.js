/* ROCKET.VERSO — Ponte de Rocket Coins para os jogos (leve, sem dependências)
   Detecta o fim de partida / fase concluída de cada jogo e credita Rocket Coins em
   rocketverso_coins (balance + totalEarned), aplicando o multiplicador do plano/patente.
   API opcional para os jogos: window.RVCoins.award(base, motivo)  */
(function(){
"use strict";
if(window.RVCoins) return;

var TIERS = { fundador:{start:5000,mult:2}, membro:{start:1500,mult:1.5}, apoiador:{start:500,mult:1.25}, viajante:{start:50,mult:1}, preview:{start:50,mult:1} };
var RANKS = [ {key:"viajante",mult:1,order:1,min:0}, {key:"explorador",mult:1.25,order:2,min:400}, {key:"navegador",mult:1.5,order:3,min:1200}, {key:"guardiao",mult:1.75,order:4,min:3000}, {key:"comandante",mult:2,order:5,min:7000} ];
var TIER_MIN_ORDER = { fundador:5, membro:3, apoiador:2 };
var DAILY_CAP = 400; // RC base por jogo por dia (antes do multiplicador)

function getJSON(k, fb){ try{ var v = localStorage.getItem(k); return v ? JSON.parse(v) : fb; }catch(e){ return fb; } }
function setJSON(k, v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){} }
function today(){ var d = new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }

var m = (location.pathname || "").match(/\/games\/([^\/]+)\//);
var GAME = m ? m[1] : "jogo";

function profile(){ var p = getJSON("rocketverso_profile", null); return p && p.name ? p : null; }

function coinsState(p){
  var t = TIERS[(p && p.tier) || "viajante"] || TIERS.viajante;
  var c = getJSON("rocketverso_coins", null);
  if(!c || typeof c.balance !== "number"){
    var start = p ? (typeof p.coins === "number" ? p.coins : t.start) : 0;
    c = { balance:start, totalEarned:start, multiplier:t.mult, history:[] };
  }
  if(typeof c.totalEarned !== "number") c.totalEarned = Math.max(c.balance, p ? t.start : 0);
  if(!Array.isArray(c.history)) c.history = [];
  var best = RANKS[0], i;
  for(i=0;i<RANKS.length;i++) if(c.totalEarned >= RANKS[i].min) best = RANKS[i];
  var mo = TIER_MIN_ORDER[p && p.tier] || 0;
  for(i=0;i<RANKS.length;i++) if(RANKS[i].order === mo && mo > best.order) best = RANKS[i];
  c.multiplier = Math.max(t.mult, best.mult);
  return c;
}

function award(base, reason){
  var n = Math.max(0, Math.round(Number(base) || 0));
  if(!n) return 0;
  var p = profile();
  if(!p){ toast(0, "Entre no Portal do ROCKET.VERSO para ganhar Rocket Coins"); return 0; }
  // limite diário por jogo
  var day = getJSON("rocketverso_game_daily", {});
  var dk = today();
  if(day.date !== dk) day = { date: dk, games: {} };
  var used = Number(day.games[GAME]) || 0;
  if(used >= DAILY_CAP){ toast(0, "Limite diário de RC deste jogo atingido"); return 0; }
  n = Math.min(n, DAILY_CAP - used);
  day.games[GAME] = used + n;
  setJSON("rocketverso_game_daily", day);

  var c = coinsState(p);
  var delta = Math.max(1, Math.round(n * (c.multiplier || 1)));
  c.balance += delta;
  c.totalEarned = (c.totalEarned || 0) + delta;
  c.history.unshift({ amount: delta, reason: String(reason || "Partida"), source: "jogo:" + GAME, date: new Date().toISOString() });
  if(c.history.length > 50) c.history = c.history.slice(0, 50);
  setJSON("rocketverso_coins", c);
  p.coins = c.balance;
  setJSON("rocketverso_profile", p);
  var u = getJSON("rocketverso_upgrades", null);
  if(!u || typeof u !== "object") u = { weapon:1, shield:1, badges:[], visited:[] };
  if(!Array.isArray(u.badges)) u.badges = [];
  if(!Array.isArray(u.visited)) u.visited = [];
  if(u.visited.indexOf(GAME) < 0) u.visited.push(GAME);
  if(u.visited.length >= 3 && u.badges.indexOf("multi-jogos") < 0) u.badges.push("multi-jogos");
  setJSON("rocketverso_upgrades", u);
  try { window.dispatchEvent(new CustomEvent("rvcoins", { detail:{ amount:delta, game:GAME } })); } catch(e){}
  toast(delta, reason);
  return delta;
}

var toastEl = null, toastT = null;
function toast(delta, reason){
  try{
    if(!toastEl){
      var st = document.createElement("style");
      st.textContent = "#rv-coin-toast{position:fixed;left:50%;top:14px;transform:translate(-50%,-20px);z-index:9980;padding:10px 18px;border-radius:999px;background:linear-gradient(135deg,#131B2E,#1B2742);border:1px solid rgba(251,191,36,.6);color:#FDE68A;font:800 14px system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5);opacity:0;transition:opacity .25s,transform .25s;pointer-events:none;max-width:92vw;text-align:center}#rv-coin-toast.on{opacity:1;transform:translate(-50%,0)}";
      document.head.appendChild(st);
      toastEl = document.createElement("div");
      toastEl.id = "rv-coin-toast";
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = delta > 0 ? "🪙 +" + delta + " Rocket Coins · " + (reason || "Partida") : "🪙 " + (reason || "");
    toastEl.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(function(){ toastEl.classList.remove("on"); }, 3200);
  }catch(e){}
}

window.RVCoins = { award: award, game: GAME };

/* ---------- detectores por jogo ---------- */
function el(id){ return document.getElementById(id); }
function has(id, cls){ var e = el(id); return !!(e && e.classList.contains(cls)); }
function shown(id){ var e = el(id); return !!(e && !e.classList.contains("hidden")); }
function bodyHas(re){ return re.test((document.body && document.body.innerText) || ""); }

// telas de resultado no DOM: { test:fn, base:n, reason:txt }
var DOM_RULES = {
  "verso-orbita":       [{ test:function(){ return has("ovOver","on"); }, base:25, reason:"Corrida Orbital concluída" }],
  "verso-constelacao":  [{ test:function(){ return has("scrEnd","on"); }, base:25, reason:"Constelação concluída" }],
  "batalha-estelar-3d": [{ test:function(){ return has("o-clear","on"); }, base:30, reason:"Fase concluída em Batalha Estelar 3D" },
                         { test:function(){ return has("o-over","on"); }, base:12, reason:"Partida de Batalha Estelar 3D" }],
  "chinelada":          [{ test:function(){ return shown("over"); }, base:15, reason:"Partida de Chinelada" }],
  "curupira":           [{ test:function(){ return shown("over"); }, base:25, reason:"Jornada de Curupira Survivors" }],
  "pip-frozen-pond":    [{ test:function(){ return shown("win"); }, base:15, reason:"Fase resolvida em Pip & the Frozen Pond" }],
  "horizonte9":         [{ test:function(){ return has("ending","show"); }, base:60, reason:"Horizonte 9 concluído" }],
  "ilha-do-ingles":     [{ test:function(){ return has("screen-win","active"); }, base:15, reason:"Fase concluída na Ilha do Inglês" }],
  "relogio-do-tico":    [{ test:function(){ return has("s-result","on"); }, base:12, reason:"Fase concluída no Relógio do Tico" }],
  "relogio-magico":     [{ test:function(){ return bodyHas(/Fase \d+ completa!/); }, base:12, reason:"Fase concluída no Relógio Mágico" }],
  "silabas-magicas":    [{ test:function(){ return bodyHas(/Fase \d+ completa!/); }, base:12, reason:"Fase concluída em Sílabas Mágicas" }],
  "malandragem":        [{ test:function(){ return shown("cashout"); }, base:10, reason:"Mesa vencida em Malandragem" },
                         { test:function(){ return shown("over"); }, base:40, reason:"Fim de partida em Malandragem" }]
};

// telas desenhadas no canvas: detectadas pelo texto pintado
var CANVAS_RULES = {
  "glitch-runner":  [{ re:/^GLITCHED OUT$/, base:15, reason:"Corrida de Glitch Runner" }],
  "void-grazer":    [{ re:/^GAME OVER$/, base:15, reason:"Partida de Void Grazer" }],
  "monster-blitz":  [{ re:/^GAME OVER$/, base:15, reason:"Partida de Monster Blitz" }],
  "starlance":      [{ re:/^VICTORY$/, base:50, reason:"Vitória em Starlance" }, { re:/^GAME OVER$/, base:12, reason:"Partida de Starlance" }]
};

function start(){
  var rules = DOM_RULES[GAME];
  if(rules){
    var prev = rules.map(function(){ return false; });
    setInterval(function(){
      rules.forEach(function(r, i){
        var now = false;
        try { now = !!r.test(); } catch(e){}
        if(now && !prev[i]) award(r.base, r.reason);
        prev[i] = now;
      });
    }, 400);
  }
  var cr = CANVAS_RULES[GAME];
  if(cr && window.CanvasRenderingContext2D){
    var last = cr.map(function(){ return 0; });
    var orig = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText = function(text){
      try{
        var s = String(text).trim(), t = Date.now();
        for(var i=0;i<cr.length;i++){
          if(cr[i].re.test(s)){
            if(t - last[i] > 6000){ last[i] = t; setTimeout((function(rule){ return function(){ award(rule.base, rule.reason); }; })(cr[i]), 0); }
            else last[i] = t;
          }
        }
      }catch(e){}
      return orig.apply(this, arguments);
    };
  }
  if(GAME === "glowshroom-grove"){
    // idle: recompensa por tempo de cultivo ativo (a cada 3 min) e por Florada da Lua
    var active = 0;
    setInterval(function(){ if(!document.hidden){ active += 30; if(active >= 180){ active = 0; award(8, "Cultivo em Glowshroom Grove"); } } }, 30000);
    var lastPrest = null;
    setInterval(function(){
      var keys = []; try { for(var i=0;i<localStorage.length;i++) keys.push(localStorage.key(i)); } catch(e){}
      for(var k=0;k<keys.length;k++){
        if(!/glowshroom/i.test(keys[k])) continue;
        var s = getJSON(keys[k], null);
        if(s && typeof s.prestiges === "number"){
          if(lastPrest !== null && s.prestiges > lastPrest) award(30, "Florada da Lua em Glowshroom Grove");
          lastPrest = s.prestiges;
        }
      }
    }, 1500);
  }
}
if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
