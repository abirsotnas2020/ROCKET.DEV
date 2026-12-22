/* ROCKET.VERSO — Rede de Inteligência Coletiva (#/ia-coletiva)
   Etapa 1: nó voluntário (Conhecimento / Avaliação / Processamento Ocioso), contribuições técnicas,
   avaliação pela comunidade, insígnia Pioneiro da Rede e roadmap em 4 etapas.
   100% estático: RoketStorage (IndexedDB + localStorage) + sincronização P2P opcional (malha roket-ia-coletiva-*). */
(function(){
"use strict";
var K_NODE = "ia_node", K_LIST = "ia_knowledge", K_REW = "ia_rewards";
var PIONEER = "pioneiro-rede";
var LIMIT = { contrib: 5, evals: 20 };
var MODES = [
  { id:"conhecimento", icon:"📚", pt:"Conhecimento", en:"Knowledge", dpt:"Compartilhe explicações, dicas e soluções técnicas.", den:"Share explanations, tips and technical solutions." },
  { id:"avaliacao", icon:"✅", pt:"Avaliação", en:"Review", dpt:"Valide e avalie as contribuições de outros viajantes.", den:"Validate and review contributions from other travelers." },
  { id:"processamento", icon:"⚙️", pt:"Processamento Ocioso", en:"Idle Processing", dpt:"Reserve interesse em ceder processamento ocioso nas próximas etapas (nada roda em segundo plano agora).", den:"Register interest in lending idle compute in later stages (nothing runs in the background now)." }
];
var ROADMAP = [
  { n:1, st:"now", pt:"Central & Memória Coletiva", en:"Hub & Collective Memory", dpt:"Contribuições e avaliações da comunidade, salvas no seu navegador e sincronizadas entre pares online.", den:"Community contributions and reviews, saved in your browser and synced between online peers." },
  { n:2, st:"next", pt:"WebLLM local", en:"Local WebLLM", dpt:"Modelos de linguagem abertos rodando no próprio navegador (WebGPU), sem enviar seus dados.", den:"Open language models running in your own browser (WebGPU), without sending your data." },
  { n:3, st:"next", pt:"Tarefas Distribuídas", en:"Distributed Tasks", dpt:"Divisão de tarefas de processamento entre dispositivos voluntários.", den:"Processing tasks split across volunteer devices." },
  { n:4, st:"next", pt:"Treinamento Federado", en:"Federated Training", dpt:"Evolução para uma IA própria: cada dispositivo aprende localmente e compartilha apenas atualizações do modelo.", den:"Evolution toward our own AI: each device learns locally and shares only model updates." }
];

var mem = {}, mesh = null, meshTried = false, msg = "";
function ptLang(ctx){ return !ctx || ctx.lang !== "en"; }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function today(){ var d = new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function lsGet(k, fb){ try { var v = localStorage.getItem("roketstore:"+k); if(v == null) v = localStorage.getItem(k); return v ? JSON.parse(v) : (mem[k] !== undefined ? mem[k] : fb); } catch(e){ return fb; } }
function save(k, v){
  mem[k] = v;
  try { localStorage.setItem("roketstore:"+k, JSON.stringify(v)); } catch(e){}
  if(window.RoketStorage && RoketStorage.set) try { RoketStorage.set(k, v); } catch(e){}
  return v;
}
function getNode(){ var n = lsGet(K_NODE, null); return n && typeof n === "object" ? { modes: Array.isArray(n.modes)?n.modes:[], since: n.since || "" } : { modes:[], since:"" }; }
function getList(){ var l = lsGet(K_LIST, []); return Array.isArray(l) ? l.filter(function(x){ return x && x.id && x.title; }) : []; }
function getRew(){ var r = lsGet(K_REW, null); if(!r || r.day !== today()) r = { day: today(), contrib: 0, evals: 0 }; return r; }
function profile(){ var RV = window.ROCKETVERSO; return RV && RV.getProfile ? RV.getProfile() : null; }
function myKey(){ var p = profile(); return p ? (p.serial || p.name) : ""; }
function isPioneer(){ try { var u = JSON.parse(localStorage.getItem("rocketverso_upgrades") || "{}") || {}; return Array.isArray(u.badges) && u.badges.indexOf(PIONEER) >= 0; } catch(e){ return false; } }
function unlockPioneer(){
  var u = {}; try { u = JSON.parse(localStorage.getItem("rocketverso_upgrades") || "{}") || {}; } catch(e){ u = {}; }
  if(!Array.isArray(u.badges)) u.badges = [];
  if(u.badges.indexOf(PIONEER) < 0){ u.badges.push(PIONEER); try { localStorage.setItem("rocketverso_upgrades", JSON.stringify(u)); } catch(e){} }
}
function award(n, reason){ var RV = window.ROCKETVERSO; if(RV && RV.addCoins && profile()) RV.addCoins(n, reason, "ia-coletiva"); }

/* ---------- mescla de contribuições (local + pares) ---------- */
function cleanEntry(e){
  if(!e || typeof e !== "object") return null;
  var title = String(e.title || "").trim().slice(0, 90), text = String(e.text || "").trim().slice(0, 1200);
  if(!e.id || !title || !text) return null;
  var votes = {};
  if(e.votes && typeof e.votes === "object") Object.keys(e.votes).slice(0, 500).forEach(function(k){ if(e.votes[k]) votes[String(k).slice(0, 40)] = 1; });
  return { id: String(e.id).slice(0, 48), title: title, text: text, author: String(e.author || "Viajante").slice(0, 40),
    serial: String(e.serial || "").slice(0, 16), ts: Number(e.ts) || 0, votes: votes };
}
function mergeList(remote){
  var list = getList(), idx = {}, changed = false;
  list.forEach(function(e, i){ idx[e.id] = i; });
  (remote || []).forEach(function(raw){
    var e = cleanEntry(raw); if(!e) return;
    if(idx[e.id] === undefined){ idx[e.id] = list.length; list.push(e); changed = true; }
    else { var cur = list[idx[e.id]], before = Object.keys(cur.votes || {}).length; cur.votes = cur.votes || {};
      Object.keys(e.votes).forEach(function(k){ cur.votes[k] = 1; });
      if(Object.keys(cur.votes).length !== before) changed = true; }
  });
  list.sort(function(a, b){ return (b.ts || 0) - (a.ts || 0); });
  if(list.length > 200) list = list.slice(0, 200);
  if(changed) save(K_LIST, list);
  return changed;
}

/* ---------- P2P opcional (malha separada, sem trava de membros) ---------- */
function meshSend(type, payload){ if(mesh && !mesh.closed && mesh.role) try { mesh.send(type, payload); } catch(e){} }
function meshStatus(pt){
  var n = 0;
  try { if(mesh && mesh.role) n = mesh.role === "host" ? mesh.peerCount() : 1; } catch(e){}
  if(n > 0) return "🟢 " + (pt ? "Sincronizado com " + n + " par(es) online" : "Synced with " + n + " online peer(s)");
  return "⚪ " + (pt ? "Modo local — sincroniza automaticamente quando houver pares online" : "Local mode — syncs automatically when peers are online");
}
function paintStatus(pt){ var el = document.getElementById("iaStatus"); if(el) el.textContent = meshStatus(pt); }
function startMesh(ctx){
  if(meshTried || !window.RoketP2P || typeof RoketP2P.joinMeshRoom !== "function") return;
  meshTried = true;
  try { mesh = RoketP2P.joinMeshRoom("ia-coletiva", { slots: 2, maxPeers: 12, probeTimeoutMs: 3000 }); } catch(e){ mesh = null; return; }
  function share(){ meshSend("ia-sync", { list: getList().slice(0, 60) }); paintStatus(ptLang(ctx)); }
  mesh.on("ready", share); mesh.on("promoted", share); mesh.on("peer-join", share);
  mesh.on("peer-leave", function(){ paintStatus(ptLang(ctx)); });
  mesh.on("data", function(env){
    var raw = env && env.raw ? env.raw : env;
    if(!raw || (raw.type !== "ia-sync" && raw.type !== "ia-new" && raw.type !== "ia-vote")) return;
    var pl = raw.payload || {};
    var changed = raw.type === "ia-sync" ? mergeList(pl.list) : mergeList([pl.entry]);
    if(changed && /^#\/?ia-coletiva/.test(location.hash || "")) rerender(ctx);
  });
}
function rerender(ctx){
  var RV = window.ROCKET_VERSO, app = document.getElementById("app");
  if(!app || !/^#\/?ia-coletiva/.test(location.hash || "")) return;
  var y = window.scrollY;
  app.innerHTML = renderIA(ctx);
  bindIA(ctx);
  window.scrollTo(0, y);
}

/* ---------- render ---------- */
function iaCalloutHTML(pt, base){
  base = base || "";
  return '<div class="panel rv-ia-callout" style="margin:18px 0 0;border-color:#38BDF8;background:linear-gradient(135deg,rgba(56,189,248,.12),rgba(167,139,250,.08));display:flex;gap:12px;align-items:center;justify-content:space-between;flex-wrap:wrap">'
    +'<div style="flex:1;min-width:220px"><p class="eyebrow" style="color:#7DD3FC">🧠 '+(pt?"REDE DE INTELIGÊNCIA COLETIVA":"COLLECTIVE INTELLIGENCE NETWORK")+'</p>'
    +'<p style="margin:4px 0 0;font-weight:700">'+(pt?"Ajude a construir a IA coletiva do ROCKET.VERSO e torne-se Pioneiro da Rede — participação voluntária, privada e premiada com Rocket Coins.":"Help build ROCKET.VERSO's collective AI and become a Network Pioneer — voluntary, private participation rewarded with Rocket Coins.")+'</p></div>'
    +'<a class="btn sm" href="'+base+'index.html#/ia-coletiva">'+(pt?"Conhecer a Rede":"Explore the Network")+' →</a></div>';
}

function renderIA(ctx){
  var pt = ptLang(ctx), prof = profile(), node = getNode(), list = getList(), rew = getRew(), me = myKey();
  var active = node.modes.length > 0, pioneer = isPioneer();

  var modes = MODES.map(function(m){
    var on = node.modes.indexOf(m.id) >= 0;
    return '<button type="button" class="ia-mode'+(on?" on":"")+'" data-ia-mode="'+m.id+'" aria-pressed="'+(on?"true":"false")+'">'
      +'<span class="ia-mode-ic">'+m.icon+'</span><b>'+esc(pt?m.pt:m.en)+'</b><small>'+esc(pt?m.dpt:m.den)+'</small>'
      +'<span class="tag'+(on?" green":"")+'">'+(on?(pt?"✓ Participando":"✓ Participating"):(pt?"Participar":"Join"))+'</span></button>';
  }).join("");

  var feed = list.length ? list.map(function(e){
    var votes = Object.keys(e.votes || {}).length, mine = me && (e.serial || e.author) === me, voted = me && e.votes && e.votes[me];
    return '<article class="ia-item"><div class="ia-item-h"><b>'+esc(e.title)+'</b><span class="rv-muted">'+esc(e.author)+(e.serial?" ("+esc(e.serial)+")":"")+'</span></div>'
      +'<p>'+esc(e.text)+'</p><div class="ia-item-f"><span class="tag">👍 '+votes+' '+(pt?"útil":"useful")+'</span>'
      +(mine ? '<span class="rv-muted">'+(pt?"Sua contribuição":"Your contribution")+'</span>'
        : '<button type="button" class="btn sm '+(voted?"ghost":"")+'" data-ia-vote="'+esc(e.id)+'"'+(voted||!prof?" disabled":"")+'>'+(voted?(pt?"✓ Validado por você":"✓ Validated by you"):(pt?"👍 Útil / Validar (+3 RC)":"👍 Useful / Validate (+3 RC)"))+'</button>')
      +'</div></article>';
  }).join("") : '<p class="rv-muted">'+(pt?"Ainda não há contribuições. Seja o primeiro a compartilhar um conhecimento técnico!":"No contributions yet. Be the first to share technical knowledge!")+'</p>';

  var form = prof
    ? '<form id="iaForm" class="ia-form"><input id="iaTitle" type="text" maxlength="90" placeholder="'+(pt?"Título / tema (ex.: Otimizar Canvas em jogos HTML)":"Title / topic (e.g. Optimizing Canvas in HTML games)")+'" required>'
      +'<textarea id="iaText" maxlength="1200" rows="4" placeholder="'+(pt?"Explique o conhecimento técnico (mín. 20 caracteres)...":"Explain the technical knowledge (min. 20 characters)...")+'" required></textarea>'
      +'<div class="cta-row"><button type="submit" class="btn sm">📤 '+(pt?"Contribuir (+10 RC)":"Contribute (+10 RC)")+'</button>'
      +'<span class="rv-muted">'+(pt?"Hoje: ":"Today: ")+rew.contrib+'/'+LIMIT.contrib+' '+(pt?"contribuições":"contributions")+' · '+rew.evals+'/'+LIMIT.evals+' '+(pt?"avaliações":"reviews")+'</span></div></form>'
    : '<p class="rv-muted">'+(pt?"Entre gratuitamente no Portal para contribuir, avaliar e ganhar Rocket Coins.":"Join the Portal for free to contribute, review and earn Rocket Coins.")+' <a href="#/portal">'+(pt?"Entrar no Portal":"Enter Portal")+' →</a></p>';

  var steps = ROADMAP.map(function(s){
    return '<li class="ia-step'+(s.st==="now"?" now":"")+'"><span class="ia-step-n">'+s.n+'</span><div><b>'+esc(pt?s.pt:s.en)+'</b> <span class="tag'+(s.st==="now"?" green":"")+'">'+(s.st==="now"?(pt?"Em andamento":"In progress"):(pt?"Planejada":"Planned"))+'</span>'
      +'<p class="rv-muted" style="margin:3px 0 0">'+esc(pt?s.dpt:s.den)+'</p></div></li>';
  }).join("");

  return '<div class="wrap rv-ia">'
  +'<style>'
  +'.rv-ia .ia-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:10px}'
  +'.rv-ia .ia-card{background:#0D1322;border:1px solid #24304A;border-radius:14px;padding:14px}.rv-ia .ia-card h3{margin:0 0 6px;font-size:16px}.rv-ia .ia-card ul{margin:6px 0 0;padding-left:18px}.rv-ia .ia-card li{margin:3px 0}'
  +'.rv-ia .ia-mode{display:flex;flex-direction:column;gap:6px;align-items:flex-start;text-align:left;background:#0D1322;border:1px solid #24304A;border-radius:14px;padding:14px;color:inherit;cursor:pointer;font:inherit}'
  +'.rv-ia .ia-mode.on{border-color:#34D399;background:rgba(52,211,153,.08)}.rv-ia .ia-mode-ic{font-size:22px}.rv-ia .ia-mode small{color:#94A3B8}'
  +'.rv-ia .ia-form{display:flex;flex-direction:column;gap:8px;margin-top:8px}.rv-ia .ia-form input,.rv-ia .ia-form textarea{width:100%;padding:10px 12px;border-radius:10px;border:1px solid #24304A;background:#090D16;color:#EEF2F8;font:inherit}'
  +'.rv-ia .ia-item{border:1px solid #1E293B;border-radius:12px;padding:12px;margin-top:10px;background:#0C111E}.rv-ia .ia-item p{margin:6px 0;white-space:pre-wrap}.rv-ia .ia-item-h,.rv-ia .ia-item-f{display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap}'
  +'.rv-ia .ia-steps{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:10px}.rv-ia .ia-step{display:flex;gap:12px;align-items:flex-start;padding:12px;border:1px solid #1E293B;border-radius:12px;background:#0C111E}'
  +'.rv-ia .ia-step.now{border-color:#34D399}.rv-ia .ia-step-n{flex:0 0 30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;background:#1B2742}'
  +'</style>'
  +'<div class="page-h"><p class="eyebrow">ROCKET.VERSO · '+(pt?"Rede de Inteligência Coletiva":"Collective Intelligence Network")+'</p>'
  +'<h1>🧠 '+(pt?"Rede de Inteligência Coletiva ROCKET.VERSO":"ROCKET.VERSO Collective Intelligence Network")+'</h1>'
  +'<p>'+(pt?"Uma rede aberta em que celulares, notebooks e PCs da comunidade ajudam a construir, juntos, uma inteligência artificial coletiva — começando pela memória coletiva de conhecimento técnico.":"An open network where the community's phones, laptops and PCs help build a collective artificial intelligence together — starting with a collective memory of technical knowledge.")+'</p>'
  +(pioneer ? '<span class="tag green" id="iaPioneerTag">🚀 '+(pt?"Você é Pioneiro da Rede":"You are a Network Pioneer")+(node.since?" · "+(pt?"desde ":"since ")+esc(node.since):"")+'</span>' : '')
  +'</div>'

  +'<div class="ia-grid">'
    +'<div class="ia-card"><h3>🔒 '+(pt?"Segurança & Privacidade":"Security & Privacy")+'</h3><ul>'
      +'<li>'+(pt?"Participação <b>100% voluntária</b> e controlada por você: ative ou desative seu nó quando quiser.":"<b>100% voluntary</b> participation controlled by you: turn your node on or off anytime.")+'</li>'
      +'<li>'+(pt?"Privacidade compatível com a <b>LGPD</b>.":"Privacy aligned with Brazil's <b>LGPD</b> data protection law.")+'</li>'
      +'<li>'+(pt?"<b>Nada acessa seus arquivos pessoais.</b>":"<b>Nothing accesses your personal files.</b>")+'</li>'
      +'<li>'+(pt?"Processamento local no navegador (WebLLM/WebGPU) e arquitetura de <b>Aprendizado Federado</b>.":"Local processing in the browser (WebLLM/WebGPU) and a <b>Federated Learning</b> architecture.")+'</li>'
    +'</ul></div>'
    +'<div class="ia-card"><h3>🌐 '+(pt?"Por que é revolucionário":"Why it is groundbreaking")+'</h3><p class="rv-muted" style="margin:0">'
      +(pt?"Une <b>Inteligência Artificial Coletiva</b> + <b>Computação Distribuída</b> + <b>Aprendizado Federado</b>. Celulares, notebooks e PCs participam em 3 modalidades — <i>Conhecimento</i>, <i>Avaliação</i> e <i>Processamento Ocioso</i> — começando com base aberta + memória coletiva comunitária para evoluir para uma IA própria."
          :"It combines <b>Collective AI</b> + <b>Distributed Computing</b> + <b>Federated Learning</b>. Phones, laptops and PCs take part in 3 modes — <i>Knowledge</i>, <i>Review</i> and <i>Idle Processing</i> — starting from an open base + community collective memory to evolve into our own AI.")+'</p></div>'
    +'<div class="ia-card"><h3>🚀 '+(pt?"Por que os primeiros membros são especiais":"Why the first members are special")+'</h3><p class="rv-muted" style="margin:0">'
      +(pt?"Quem participa desde a Etapa 1 recebe o status exclusivo de <b>Pioneiro da Rede</b>: insígnia desbloqueada no Cofre, registro de pioneiro e <b>Rocket Coins</b> ao contribuir (+10 RC) e avaliar (+3 RC) conhecimento."
          :"Those who take part from Stage 1 earn the exclusive <b>Network Pioneer</b> status: a badge unlocked in the Vault, a pioneer record and <b>Rocket Coins</b> for contributing (+10 RC) and reviewing (+3 RC) knowledge.")+'</p></div>'
  +'</div>'

  +'<div class="panel" style="margin-top:18px"><p class="eyebrow">'+(pt?"Etapa 1 · Seu nó":"Stage 1 · Your node")+'</p>'
    +'<h2>'+(pt?"Participação voluntária do nó":"Voluntary node participation")+'</h2>'
    +'<p class="rv-muted">'+(pt?"Escolha como quer participar. Ativar qualquer modalidade registra você como Pioneiro da Rede.":"Choose how you want to take part. Activating any mode registers you as a Network Pioneer.")+'</p>'
    +'<div class="ia-grid">'+modes+'</div>'
    +'<p class="rv-muted" id="iaStatus" style="margin-top:10px">'+esc(meshStatus(pt))+'</p></div>'

  +'<div class="panel" style="margin-top:18px"><p class="eyebrow">'+(pt?"Etapa 1 · Memória Coletiva":"Stage 1 · Collective Memory")+'</p>'
    +'<h2>'+(pt?"Contribuir conhecimento técnico":"Contribute technical knowledge")+'</h2>'+form
    +'<div id="iaMsg" class="rv-muted" style="margin-top:6px">'+esc(msg)+'</div>'
    +'<h3 style="margin:18px 0 0">'+(pt?"Avaliar contribuições da comunidade":"Review community contributions")+' <span class="rv-muted">('+list.length+')</span></h3>'
    +'<div id="iaFeed">'+feed+'</div></div>'

  +'<div class="panel" style="margin-top:18px"><p class="eyebrow">Roadmap</p>'
    +'<h2>'+(pt?"Roadmap transparente em 4 etapas":"Transparent 4-stage roadmap")+'</h2>'
    +'<ol class="ia-steps">'+steps+'</ol></div>'

  +'<div class="cta-row" style="margin:18px 0 8px"><a class="btn ghost" href="#/cofre">🔐 '+(pt?"Cofre do Viajante":"Traveler Vault")+'</a><a class="btn ghost" href="#/mural">🎮 '+(pt?"Salão de Jogos":"Game Hall")+'</a></div>'
  +'</div>';
}

/* ---------- bind ---------- */
function bindIA(ctx){
  var pt = ptLang(ctx);
  startMesh(ctx);
  function say(t){ msg = t; var el = document.getElementById("iaMsg"); if(el) el.textContent = t; }

  document.querySelectorAll("[data-ia-mode]").forEach(function(b){
    b.onclick = function(){
      if(!profile()){ say(pt ? "Entre gratuitamente no Portal para ativar seu nó." : "Join the Portal for free to activate your node."); return; }
      var id = b.getAttribute("data-ia-mode"), node = getNode(), i = node.modes.indexOf(id);
      if(i >= 0) node.modes.splice(i, 1); else node.modes.push(id);
      if(node.modes.length && !node.since) node.since = today();
      save(K_NODE, node);
      if(node.modes.length) unlockPioneer();
      msg = "";
      rerender(ctx);
    };
  });

  var form = document.getElementById("iaForm");
  if(form) form.onsubmit = function(ev){
    ev.preventDefault();
    var prof = profile(); if(!prof) return;
    var title = (document.getElementById("iaTitle").value || "").trim(), text = (document.getElementById("iaText").value || "").trim();
    if(title.length < 4 || text.length < 20){ say(pt ? "Use um título com pelo menos 4 caracteres e uma explicação com pelo menos 20." : "Use a title of at least 4 characters and an explanation of at least 20."); return; }
    var rew = getRew();
    if(rew.contrib >= LIMIT.contrib){ say(pt ? "Limite diário de contribuições atingido. Volte amanhã!" : "Daily contribution limit reached. Come back tomorrow!"); return; }
    var list = getList();
    if(list.some(function(e){ return e.title.toLowerCase() === title.toLowerCase(); })){ say(pt ? "Já existe uma contribuição com esse título." : "A contribution with this title already exists."); return; }
    var entry = { id: Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7), title: title.slice(0, 90), text: text.slice(0, 1200), author: prof.name, serial: prof.serial || "", ts: Date.now(), votes: {} };
    list.unshift(entry); save(K_LIST, list);
    rew.contrib++; save(K_REW, rew);
    award(10, pt ? "Contribuição na Rede de IA Coletiva" : "Collective AI Network contribution");
    meshSend("ia-new", { entry: entry });
    msg = pt ? "✓ Contribuição publicada! +10 RC" : "✓ Contribution published! +10 RC";
    rerender(ctx);
  };

  document.querySelectorAll("[data-ia-vote]").forEach(function(b){
    b.onclick = function(){
      var me = myKey(); if(!me) return;
      var id = b.getAttribute("data-ia-vote"), list = getList();
      var e = list.filter(function(x){ return x.id === id; })[0]; if(!e) return;
      if((e.serial || e.author) === me) return;
      e.votes = e.votes || {};
      if(e.votes[me]) return;
      var rew = getRew();
      if(rew.evals >= LIMIT.evals){ say(pt ? "Limite diário de avaliações atingido. Volte amanhã!" : "Daily review limit reached. Come back tomorrow!"); return; }
      e.votes[me] = 1; save(K_LIST, list);
      rew.evals++; save(K_REW, rew);
      award(3, pt ? "Avaliação na Rede de IA Coletiva" : "Collective AI Network review");
      meshSend("ia-vote", { entry: e });
      msg = pt ? "✓ Obrigado por avaliar! +3 RC" : "✓ Thanks for reviewing! +3 RC";
      rerender(ctx);
    };
  });
}

window.ROCKET_VERSO_IA = { renderIA: renderIA, bindIA: bindIA, iaCalloutHTML: iaCalloutHTML, isPioneer: isPioneer, PIONEER_BADGE: PIONEER };
})();
