/* ROCKET.VERSO — Rede de Inteligência Coletiva (#/ia-coletiva)
   Etapa 1: nó voluntário (Conhecimento / Avaliação / Processamento Ocioso), contribuições técnicas,
   avaliação pela comunidade, insígnia Pioneiro da Rede e roadmap em 4 etapas.
   Etapa 2 (prévia funcional): Assistente da IA Coletiva — WebLLM local sob demanda (assets/verso-llm.js) + RAG na Memória Coletiva.
   Segurança: identidade de nó SHA-256, 1 voto por identidade, detecção de duplicatas, moderação, revisões e Reputação Técnica.
   Persistência: base comunitária data/ia-memoria-coletiva.json + RoketStorage (IndexedDB + localStorage) + P2P (malha roket-ia-coletiva-1..6)
   + camada plugável window.RV_AI_BACKEND (Firebase / Supabase / API REST futura). */
(function(){
"use strict";
var K_NODE = "ia_node", K_LIST = "ia_knowledge", K_REW = "ia_rewards", K_ID = "ia_identity", K_TASKS = "ia_tasks";
var SEED_URL = "data/ia-memoria-coletiva.json";
var PIONEER = "pioneiro-rede";
var LIMIT = { contrib: 5, evals: 20 };
var APPROVE_VOTES = 2, DUP_THRESHOLD = 0.72, MESH_SLOTS = 6;
var MODES = [
  { id:"conhecimento", icon:"📚", pt:"Conhecimento", en:"Knowledge", dpt:"Compartilhe explicações, dicas e soluções técnicas.", den:"Share explanations, tips and technical solutions." },
  { id:"avaliacao", icon:"✅", pt:"Avaliação", en:"Review", dpt:"Valide e avalie as contribuições de outros viajantes.", den:"Validate and review contributions from other travelers." },
  { id:"processamento", icon:"⚙️", pt:"Processamento Ocioso", en:"Idle Processing", dpt:"Executa, só enquanto esta página estiver aberta, micro-tarefas voluntárias leves: indexação RAG e varredura de duplicatas e integridade.", den:"Runs light voluntary micro-tasks only while this page is open: RAG indexing and duplicate & integrity scans." }
];
var ROADMAP = [
  { n:1, st:"now", pt:"Central & Memória Coletiva", en:"Hub & Collective Memory", dpt:"Base comunitária permanente + contribuições e avaliações salvas no seu navegador e sincronizadas entre pares online.", den:"Permanent community base + contributions and reviews saved in your browser and synced between online peers." },
  { n:2, st:"now", pt:"WebLLM local", en:"Local WebLLM", dpt:"Prévia funcional: modelos abertos rodando no próprio navegador (WebGPU) respondendo com RAG na Memória Coletiva; fallback de busca em qualquer aparelho.", den:"Working preview: open models running in your own browser (WebGPU) answering with RAG over the Collective Memory; search fallback on any device." },
  { n:3, st:"now", pt:"Tarefas Distribuídas", en:"Distributed Tasks", dpt:"Prévia: micro-tarefas voluntárias (indexação RAG, duplicatas e integridade) executadas por nós com Processamento ativo.", den:"Preview: voluntary micro-tasks (RAG indexing, duplicates and integrity) executed by nodes with Processing enabled." },
  { n:4, st:"next", pt:"Treinamento Federado", en:"Federated Training", dpt:"Evolução para uma IA própria: cada dispositivo aprende localmente e compartilha apenas atualizações do modelo.", den:"Evolution toward our own AI: each device learns locally and shares only model updates." }
];
var CATS = {
  web: { pt:"Web / HTML5", en:"Web / HTML5" }, programacao: { pt:"Programação", en:"Programming" }, p2p: { pt:"WebRTC / P2P", en:"WebRTC / P2P" },
  seguranca: { pt:"Segurança / LGPD", en:"Security / Privacy" }, performance: { pt:"Performance mobile", en:"Mobile performance" },
  automacao: { pt:"Automação", en:"Automation" }, ia: { pt:"IA local", en:"Local AI" }, jogos: { pt:"Jogos", en:"Games" }, geral: { pt:"Geral", en:"General" }
};
var RT_LEVELS = [ { min:0, pt:"Observador", en:"Observer" }, { min:15, pt:"Colaborador Técnico", en:"Technical Contributor" }, { min:45, pt:"Especialista da Rede", en:"Network Specialist" }, { min:100, pt:"Arquiteto da Memória", en:"Memory Architect" } ];

var mem = {}, mesh = null, meshTried = false, msg = "", editingId = "";
var identity = null, seedState = "loading", seedCount = 0;
var chat = [], asking = false, llmTick = null;
var ragIndex = null, ragDirty = true;
var tasks = { session: 0, last: null, indexed: 0, dups: 0, issues: 0, timer: null, running: false };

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
function getList(){ var l = lsGet(K_LIST, []); return Array.isArray(l) ? l.filter(function(x){ return x && x.id && x.title; }).map(normalize) : []; }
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
function onPage(){ return /^#\/?ia-coletiva/.test(location.hash || ""); }

/* ================= 2. Identidade verificável por nó (SHA-256) ================= */
function fallbackHash(str){ /* determinístico, só quando crypto.subtle não existe (contexto não seguro) */
  var out = "", seeds = [0x811c9dc5, 0x01000193, 0x9e3779b9, 0x85ebca6b, 0x27d4eb2f, 0xc2b2ae35, 0x165667b1, 0xd3a2646c];
  seeds.forEach(function(seed){ var h = seed >>> 0; for(var i = 0; i < str.length; i++){ h ^= str.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; h ^= h >>> 13; } out += ("00000000" + h.toString(16)).slice(-8); });
  return out;
}
function sha256Hex(str){
  try {
    if(window.crypto && crypto.subtle && crypto.subtle.digest && typeof TextEncoder === "function"){
      return crypto.subtle.digest("SHA-256", new TextEncoder().encode(str)).then(function(buf){
        return Array.prototype.map.call(new Uint8Array(buf), function(b){ return ("0" + b.toString(16)).slice(-2); }).join("");
      }).catch(function(){ return "fb" + fallbackHash(str); });
    }
  } catch(e){}
  return Promise.resolve("fb" + fallbackHash(str));
}
function randHex(n){
  var a = new Uint8Array(n);
  try { crypto.getRandomValues(a); } catch(e){ for(var i = 0; i < n; i++) a[i] = Math.floor(Math.random() * 256); }
  return Array.prototype.map.call(a, function(b){ return ("0" + b.toString(16)).slice(-2); }).join("");
}
function nodeLabel(hash){ var h = String(hash).replace(/^fb/, "").toUpperCase(); return "N-" + h.slice(0, 4) + "-" + h.slice(4, 8); }
function loadIdentity(){
  var id = null; try { id = JSON.parse(localStorage.getItem(K_ID) || "null"); } catch(e){}
  if(!id || !id.secret){ id = { secret: randHex(24), createdAt: Date.now() }; try { localStorage.setItem(K_ID, JSON.stringify(id)); } catch(e){} }
  return sha256Hex("rocketverso-ia-node:" + id.secret).then(function(hash){
    id.nodeHash = hash; id.nodeId = nodeLabel(hash);
    try { localStorage.setItem(K_ID, JSON.stringify(id)); } catch(e){}
    identity = { nodeId: id.nodeId, nodeHash: hash, algo: hash.indexOf("fb") === 0 ? "fallback" : "SHA-256", createdAt: id.createdAt };
    return identity;
  });
}
function myNode(){ return identity ? identity.nodeHash : ""; }
function myVoterKeys(){ var k = []; if(identity) k.push(identity.nodeHash); var m = myKey(); if(m) k.push(m); return k; }

/* ================= normalização / texto ================= */
function norm(s){ return String(s == null ? "" : s).toLowerCase().normalize ? String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "") : String(s || "").toLowerCase(); }
var STOP = {};
("a o e de da do das dos em no na nos nas um uma uns umas para por com sem que se ao aos as os ou como mais mas ja seu sua seus suas isso isto este esta esse essa ele ela eu voce nos the a an and or of to in on for with is are be this that it as at by from how what which your you we can use used using").split(" ").forEach(function(w){ STOP[w] = 1; });
function tokens(s){ return norm(s).replace(/[^a-z0-9]+/g, " ").split(" ").filter(function(w){ return w.length > 2 && !STOP[w]; }); }
function bodyOf(e){ return String(e.text || e.body || ""); }

function cleanVoters(e){
  var out = [], seen = {};
  function add(v){ v = String(v || "").slice(0, 80); if(v && !seen[v] && out.length < 500){ seen[v] = 1; out.push(v); } }
  if(Array.isArray(e.voters)) e.voters.forEach(add);
  if(e.votes && typeof e.votes === "object" && !Array.isArray(e.votes)) Object.keys(e.votes).forEach(function(k){ if(e.votes[k]) add(k); });
  return out;
}
function cleanRevisions(list){
  if(!Array.isArray(list)) return [];
  return list.slice(-20).map(function(r){
    if(!r || typeof r !== "object") return null;
    return { at: Number(r.at) || 0, by: String(r.by || "").slice(0, 80), summary: String(r.summary || "").slice(0, 160), title: String(r.title || "").slice(0, 90), body: String(r.body || r.text || "").slice(0, 1200) };
  }).filter(Boolean);
}
function voteCount(e){ return cleanVoters(e).length; }
function computeStatus(e){
  if(e.source === "community-seed") return "approved";
  if(e.status === "rejected" || e.status === "flagged") return e.status;
  return voteCount(e) >= APPROVE_VOTES ? "approved" : "pending";
}
function normalize(e){
  var voters = cleanVoters(e), votes = {};
  voters.forEach(function(v){ votes[v] = 1; });
  var text = bodyOf(e);
  var out = { id: String(e.id), title: String(e.title), text: text, body: text, category: CATS[e.category] ? e.category : "geral",
    author: String(e.author || "Viajante"), serial: String(e.serial || ""), authorNode: String(e.authorNode || ""), ts: Number(e.ts) || 0,
    createdAt: e.createdAt || (e.ts ? new Date(Number(e.ts)).toISOString() : ""), source: String(e.source || "local"),
    votes: votes, voters: voters, revisions: cleanRevisions(e.revisions), status: e.status || "pending" };
  out.status = computeStatus(out);
  return out;
}

/* ================= moderação + duplicatas ================= */
function trigrams(s){ s = " " + norm(s).replace(/[^a-z0-9]+/g, " ").trim() + " "; var set = {}; for(var i = 0; i < s.length - 2; i++) set[s.slice(i, i + 3)] = 1; return Object.keys(set); }
function jaccard(a, b){
  var A = {}, B = {}, inter = 0, uni = 0;
  a.forEach(function(x){ A[x] = 1; }); b.forEach(function(x){ B[x] = 1; });
  Object.keys(A).forEach(function(k){ uni++; if(B[k]) inter++; });
  Object.keys(B).forEach(function(k){ if(!A[k]) uni++; });
  return uni ? inter / uni : 0;
}
function similarity(a, b){
  var ta = tokens(a.title + " " + a.title + " " + bodyOf(a)), tb = tokens(b.title + " " + b.title + " " + bodyOf(b));
  var tok = jaccard(ta, tb), tri = jaccard(trigrams(a.title + " " + bodyOf(a)), trigrams(b.title + " " + bodyOf(b)));
  var titleSim = jaccard(tokens(a.title), tokens(b.title));
  return Math.max(tok, tri, titleSim * 0.9);
}
function findDuplicate(entry, list, exceptId){
  var best = null;
  (list || getList()).forEach(function(e){
    if(exceptId && e.id === exceptId) return;
    var s = similarity(entry, e);
    if(s >= DUP_THRESHOLD && (!best || s > best.score)) best = { entry: e, score: s };
  });
  return best;
}
var DANGEROUS = /<\s*script|javascript\s*:|onerror\s*=|onload\s*=|data\s*:\s*text\/html|<\s*iframe|<\s*svg|on\w+\s*=\s*["']/i;
var SHORTENERS = /\b(bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly|rb\.gy|shorturl\.at|ow\.ly|buff\.ly|rebrand\.ly|tiny\.cc|shorte\.st|adf\.ly)\b/i;
function moderate(title, text){
  title = String(title || "").trim(); text = String(text || "").trim();
  if(title.length < 6) return { ok:false, code:"title-short" };
  if(text.length < 25) return { ok:false, code:"text-short" };
  var all = title + "\n" + text;
  if(DANGEROUS.test(all)) return { ok:false, code:"xss" };
  if(SHORTENERS.test(all)) return { ok:false, code:"link" };
  if((all.match(/https?:\/\//gi) || []).length > 2) return { ok:false, code:"links" };
  if(/(.)\1{6,}/.test(all)) return { ok:false, code:"spam" };
  var words = norm(text).split(/\s+/).filter(Boolean), uniq = {};
  words.forEach(function(w){ uniq[w] = 1; });
  if(words.length >= 8 && Object.keys(uniq).length / words.length < 0.3) return { ok:false, code:"spam" };
  if(Object.keys(uniq).length < 4) return { ok:false, code:"spam" };
  return { ok:true };
}
function modMsg(code, pt){
  var m = {
    "title-short": ["O título precisa ter pelo menos 6 caracteres.", "The title needs at least 6 characters."],
    "text-short": ["A explicação precisa ter pelo menos 25 caracteres úteis.", "The explanation needs at least 25 useful characters."],
    "xss": ["Conteúdo bloqueado pela moderação: código ou HTML potencialmente perigoso.", "Blocked by moderation: potentially dangerous code or HTML."],
    "link": ["Conteúdo bloqueado: links encurtados não são aceitos.", "Blocked: shortened links are not accepted."],
    "links": ["Conteúdo bloqueado: excesso de links (máx. 2).", "Blocked: too many links (max. 2)."],
    "spam": ["Conteúdo bloqueado pela moderação anti-spam (repetição excessiva ou pouco conteúdo útil).", "Blocked by anti-spam moderation (excessive repetition or little useful content)."]
  };
  return (m[code] || ["Conteúdo inválido.", "Invalid content."])[pt ? 0 : 1];
}

/* ================= mescla (base comunitária + local + pares + backend) ================= */
function cleanEntry(e){
  if(!e || typeof e !== "object") return null;
  var title = String(e.title || "").trim().slice(0, 90), text = bodyOf(e).trim().slice(0, 1200);
  if(!e.id || !title || !text) return null;
  if(e.source !== "community-seed" && DANGEROUS.test(title + "\n" + text)) return null; /* a base do repositório é confiável e cita padrões como <script; a renderização sempre escapa HTML */
  var n = normalize({ id: String(e.id).slice(0, 48), title: title, text: text, category: e.category, author: String(e.author || "Viajante").slice(0, 40),
    serial: String(e.serial || "").slice(0, 16), authorNode: String(e.authorNode || "").slice(0, 80), ts: Number(e.ts) || Date.parse(e.createdAt || "") || 0,
    createdAt: e.createdAt, source: e.source, votes: e.votes, voters: e.voters, revisions: e.revisions, status: e.status });
  return n;
}
function newerRev(e){ return e.revisions.length ? Math.max.apply(null, e.revisions.map(function(r){ return r.at || 0; })) : 0; }
function mergeList(remote){
  var list = getList(), idx = {}, changed = false;
  list.forEach(function(e, i){ idx[e.id] = i; });
  (remote || []).forEach(function(raw){
    var e = cleanEntry(raw); if(!e) return;
    if(idx[e.id] === undefined){ idx[e.id] = list.length; list.push(e); changed = true; return; }
    var cur = list[idx[e.id]];
    var before = JSON.stringify([cur.voters, cur.revisions.length, cur.title, cur.text, cur.status]);
    var voters = cur.voters.slice();
    e.voters.forEach(function(v){ if(voters.indexOf(v) < 0) voters.push(v); });
    cur.voters = voters; cur.votes = {}; voters.forEach(function(v){ cur.votes[v] = 1; });
    var revs = cur.revisions.slice();
    e.revisions.forEach(function(r){ if(!revs.some(function(x){ return x.at === r.at && x.by === r.by; })) revs.push(r); });
    revs.sort(function(a, b){ return (a.at || 0) - (b.at || 0); });
    if(e.revisions.length && newerRev(e) > newerRev(cur)){ cur.title = e.title; cur.text = cur.body = e.text; if(e.category) cur.category = e.category; }
    cur.revisions = revs.slice(-20);
    if(!cur.authorNode && e.authorNode) cur.authorNode = e.authorNode;
    if(cur.source !== "community-seed" && e.source === "community-seed") cur.source = "community-seed";
    if((e.status === "rejected" || e.status === "flagged") && cur.source !== "community-seed") cur.status = e.status;
    cur.status = computeStatus(cur);
    if(JSON.stringify([cur.voters, cur.revisions.length, cur.title, cur.text, cur.status]) !== before) changed = true;
  });
  list.sort(function(a, b){ return (b.ts || 0) - (a.ts || 0); });
  if(list.length > 300) list = list.slice(0, 300);
  if(changed){ save(K_LIST, list); ragDirty = true; }
  return changed;
}

/* ================= 3. Base comunitária permanente + backend plugável ================= */
function fetchJSON(url, headers){
  return fetch(url, { headers: headers || {}, cache: "no-cache" }).then(function(r){ if(!r.ok) throw new Error("http-" + r.status); return r.json(); });
}
function entriesOf(j){ return Array.isArray(j) ? j : (j && Array.isArray(j.entries) ? j.entries : []); }
if(!window.RV_AI_BACKEND){
  window.RV_AI_BACKEND = {
    provider: "static-p2p", endpoint: "", headers: {},
    configure: function(opts){ opts = opts || {}; var b = window.RV_AI_BACKEND; if(opts.provider) b.provider = String(opts.provider); if(opts.endpoint != null) b.endpoint = String(opts.endpoint); if(opts.headers) b.headers = opts.headers; ["fetchEntries", "publishEntry", "voteEntry"].forEach(function(k){ if(typeof opts[k] === "function") b[k] = opts[k]; }); return b; },
    fetchEntries: function(){
      var b = window.RV_AI_BACKEND;
      if(b.endpoint) return fetchJSON(b.endpoint.replace(/\/$/, "") + "/entries", b.headers).then(entriesOf).catch(function(){ return fetchJSON(SEED_URL).then(entriesOf); });
      return fetchJSON(SEED_URL).then(entriesOf);
    },
    publishEntry: function(entry){
      var b = window.RV_AI_BACKEND;
      if(!b.endpoint) return Promise.resolve({ ok: true, mode: "static-p2p" });
      return fetch(b.endpoint.replace(/\/$/, "") + "/entries", { method: "POST", headers: Object.assign({ "Content-Type": "application/json" }, b.headers), body: JSON.stringify(entry) }).then(function(r){ return { ok: r.ok }; }).catch(function(){ return { ok: false }; });
    },
    voteEntry: function(id, nodeHash){
      var b = window.RV_AI_BACKEND;
      if(!b.endpoint) return Promise.resolve({ ok: true, mode: "static-p2p" });
      return fetch(b.endpoint.replace(/\/$/, "") + "/entries/" + encodeURIComponent(id) + "/votes", { method: "POST", headers: Object.assign({ "Content-Type": "application/json" }, b.headers), body: JSON.stringify({ nodeHash: nodeHash }) }).then(function(r){ return { ok: r.ok }; }).catch(function(){ return { ok: false }; });
    }
  };
}
function loadCommunity(ctx){
  var b = window.RV_AI_BACKEND;
  return Promise.resolve().then(function(){ return b && typeof b.fetchEntries === "function" ? b.fetchEntries() : fetchJSON(SEED_URL).then(entriesOf); })
    .then(function(list){
      list = entriesOf(list);
      seedCount = list.length; seedState = "ok";
      var changed = mergeList(list);
      ctx = ctx || window.__iaCtx;
      if(changed && ctx && onPage()) rerender(ctx);
      else if(onPage()) paintMonitor(ptLang(window.__iaCtx));
      scheduleTasks();
      return list.length;
    })
    .catch(function(){ seedState = "error"; if(onPage()) paintMonitor(ptLang(window.__iaCtx)); return 0; });
}

/* ================= 1. RAG (TF-IDF) ================= */
function approvedList(){ return getList().filter(function(e){ return e.status === "approved"; }); }
function buildIndex(){
  var docs = approvedList().map(function(e){
    var tf = {}, toks = tokens(e.title + " " + e.title + " " + bodyOf(e) + " " + (CATS[e.category] ? CATS[e.category].pt + " " + CATS[e.category].en : ""));
    toks.forEach(function(t){ tf[t] = (tf[t] || 0) + 1; });
    return { e: e, tf: tf, len: toks.length || 1 };
  });
  var df = {};
  docs.forEach(function(d){ Object.keys(d.tf).forEach(function(t){ df[t] = (df[t] || 0) + 1; }); });
  var N = docs.length || 1;
  docs.forEach(function(d){
    var v = {}, nrm = 0;
    Object.keys(d.tf).forEach(function(t){ var w = (1 + Math.log(d.tf[t])) * Math.log(1 + N / (df[t] || 1)); v[t] = w; nrm += w * w; });
    d.vec = v; d.nrm = Math.sqrt(nrm) || 1;
  });
  ragIndex = { docs: docs, df: df, N: N, builtAt: Date.now() };
  ragDirty = false;
  tasks.indexed = docs.length;
  return ragIndex;
}
function ragSearch(query, k){
  var ix = (!ragIndex || ragDirty) ? buildIndex() : ragIndex;
  var q = tokens(query); if(!q.length) return [];
  var qtf = {}; q.forEach(function(t){ qtf[t] = (qtf[t] || 0) + 1; });
  var qv = {}, qn = 0;
  Object.keys(qtf).forEach(function(t){ var w = (1 + Math.log(qtf[t])) * Math.log(1 + ix.N / (ix.df[t] || 1)); qv[t] = w; qn += w * w; });
  qn = Math.sqrt(qn) || 1;
  return ix.docs.map(function(d){
    var dot = 0, hits = 0;
    Object.keys(qv).forEach(function(t){
      if(d.vec[t]){ dot += qv[t] * d.vec[t]; hits++; }
      else { var ks = Object.keys(d.vec); for(var i = 0; i < ks.length; i++){ if(t.length >= 5 && ks[i].length >= 5 && (ks[i].indexOf(t.slice(0, 5)) === 0 || t.indexOf(ks[i].slice(0, 5)) === 0)){ dot += 0.5 * qv[t] * d.vec[ks[i]]; hits += 0.5; break; } } }
    });
    return { entry: d.e, score: dot / (qn * d.nrm), hits: hits };
  }).filter(function(r){ return r.score > 0.02 && r.hits > 0; }).sort(function(a, b){ return b.score - a.score; }).slice(0, k || 4)
    .map(function(r){ return { id: r.entry.id, title: r.entry.title, category: r.entry.category, body: bodyOf(r.entry), source: r.entry.source, author: r.entry.author, score: Math.round(r.score * 1000) / 1000 }; });
}
function catName(c, pt){ return CATS[c] ? (pt ? CATS[c].pt : CATS[c].en) : c; }
function srcName(s, pt){ return s === "community-seed" ? (pt ? "base comunitária" : "community base") : (s === "p2p" ? "P2P" : (pt ? "contribuição local" : "local contribution")); }
function fallbackAnswer(q, hits, pt){
  if(!hits.length) return pt ? "Não encontrei contribuições aprovadas na Memória Coletiva relacionadas a essa pergunta. Tente outras palavras ou contribua com esse conhecimento na seção abaixo."
    : "I couldn't find approved Collective Memory contributions related to this question. Try different words or contribute this knowledge in the section below.";
  var out = pt ? "Com base na Memória Coletiva, encontrei " + hits.length + " contribuição(ões) relevante(s):\n" : "Based on the Collective Memory, I found " + hits.length + " relevant contribution(s):\n";
  hits.forEach(function(h, i){
    var body = h.body.length > 420 ? h.body.slice(0, 420).replace(/\s+\S*$/, "") + "…" : h.body;
    out += "\n[" + (i + 1) + "] " + h.title + " — " + catName(h.category, pt) + " · " + srcName(h.source, pt) + " · " + (pt ? "relevância " : "relevance ") + Math.round(h.score * 100) + "%\n" + body + "\n";
  });
  out += pt ? "\n(Resposta por busca RAG local — carregue a IA Local em aparelhos com WebGPU para uma resposta redigida pelo modelo.)" : "\n(Answer from local RAG search — load the Local AI on WebGPU devices for a model-written answer.)";
  return out;
}
function ask(question, pt){
  question = String(question || "").trim().slice(0, 500);
  if(!question) return Promise.resolve(null);
  var hits = ragSearch(question, 4);
  chat.push({ role: "user", text: question });
  var L = window.RVLLM;
  if(L && L.isReady() && hits.length){
    var ctxText = hits.map(function(h, i){ return "[" + (i + 1) + "] " + h.title + " (" + catName(h.category, pt) + "): " + h.body; }).join("\n");
    var sys = pt ? "Você é o Assistente da IA Coletiva do ROCKET.VERSO. Responda em português, de forma clara e curta, usando SOMENTE o contexto da Memória Coletiva abaixo. Cite as fontes como [1], [2]. Se o contexto não bastar, diga isso.\n\nContexto:\n" + ctxText
      : "You are the ROCKET.VERSO Collective AI Assistant. Answer in English, clearly and briefly, using ONLY the Collective Memory context below. Cite sources as [1], [2]. If the context is not enough, say so.\n\nContext:\n" + ctxText;
    var hist = chat.filter(function(m){ return !m.pending; }).slice(-5, -1).map(function(m){ return { role: m.role, content: m.text }; });
    var timeout = new Promise(function(_, rej){ setTimeout(function(){ rej(new Error("llm-timeout")); }, 90000); });
    return Promise.race([L.chat([{ role: "system", content: sys }].concat(hist, [{ role: "user", content: question }])), timeout]).then(function(ans){
      var m = { role: "assistant", text: ans || fallbackAnswer(question, hits, pt), hits: hits, mode: "webllm" }; chat.push(m); return m;
    }).catch(function(){ var m = { role: "assistant", text: fallbackAnswer(question, hits, pt), hits: hits, mode: "rag" }; chat.push(m); return m; });
  }
  var m = { role: "assistant", text: fallbackAnswer(question, hits, pt), hits: hits, mode: "rag" };
  chat.push(m);
  return Promise.resolve(m);
}

/* ================= Reputação Técnica (separada de RC) ================= */
function isMine(e){ var m = myKey(); return !!((identity && e.authorNode && e.authorNode === identity.nodeHash) || (m && (e.serial || e.author) === m && e.source !== "community-seed")); }
function reputation(){
  var list = getList(), keys = myVoterKeys(), rt = 0, approved = 0, rejected = 0, validations = 0;
  list.forEach(function(e){
    if(isMine(e)){
      if(e.status === "approved"){ rt += 15; approved++; }
      else if(e.status === "rejected" || e.status === "flagged"){ rt -= 10; rejected++; }
    } else if(e.status === "approved" && keys.some(function(k){ return e.voters.indexOf(k) >= 0; })){ rt += 5; validations++; }
  });
  rt = Math.max(0, rt);
  var lvl = RT_LEVELS[0]; RT_LEVELS.forEach(function(l){ if(rt >= l.min) lvl = l; });
  return { rt: rt, approved: approved, rejected: rejected, validations: validations, level: lvl };
}

/* ================= 4. P2P (6 slots) + monitor ================= */
function meshSend(type, payload){ if(mesh && !mesh.closed && mesh.role) try { mesh.send(type, payload); } catch(e){} }
function meshPeers(){ var n = 0; try { if(mesh && mesh.role) n = mesh.role === "host" ? mesh.peerCount() : 1; } catch(e){} return n; }
function meshStatus(pt){
  var n = meshPeers();
  if(n > 0) return "🟢 " + (pt ? "Sincronizado com " + n + " par(es) online" : "Synced with " + n + " online peer(s)");
  return "⚪ " + (pt ? "Modo local — sincroniza automaticamente quando houver pares online" : "Local mode — syncs automatically when peers are online");
}
function paintStatus(pt){ var el = document.getElementById("iaStatus"); if(el) el.textContent = meshStatus(pt); paintMonitor(pt); }
function startMesh(ctx){
  if(meshTried) return;
  if(!window.RoketP2P || typeof RoketP2P.joinMeshRoom !== "function"){ /* roket-p2p.js usa defer: tenta de novo quando carregar */
    if((startMesh.tries = (startMesh.tries || 0) + 1) < 40) setTimeout(function(){ if(onPage()) startMesh(ctx); }, 250);
    return;
  }
  meshTried = true;
  try { mesh = RoketP2P.joinMeshRoom("ia-coletiva", { slots: MESH_SLOTS, maxPeers: 24, probeTimeoutMs: 3000 }); } catch(e){ mesh = null; return; }
  function share(){ meshSend("ia-sync", { list: getList().slice(0, 60) }); paintStatus(ptLang(ctx)); }
  mesh.on("ready", share); mesh.on("promoted", share); mesh.on("peer-join", share);
  mesh.on("peer-leave", function(){ paintStatus(ptLang(ctx)); });
  mesh.on("offline", function(){ paintStatus(ptLang(ctx)); });
  mesh.on("data", function(env){
    var raw = env && env.raw ? env.raw : env;
    if(!raw || (raw.type !== "ia-sync" && raw.type !== "ia-new" && raw.type !== "ia-vote" && raw.type !== "ia-rev")) return;
    var pl = raw.payload || {};
    var changed = raw.type === "ia-sync" ? mergeList(pl.list) : mergeList([pl.entry]);
    if(changed && onPage()) rerender(ctx);
  });
}
function monitorHTML(pt){
  var node = getNode(), n = meshPeers();
  var state = !mesh ? (pt ? "aguardando P2P" : "waiting for P2P") : (mesh.closed ? (pt ? "fechado" : "closed") : (mesh.role ? (mesh.role === "host" ? "host" : (pt ? "cliente" : "client")) : (pt ? "conectando" : "connecting")));
  var slot = mesh && mesh.slot ? String(mesh.slot) : "—";
  var modes = node.modes.length ? node.modes.map(function(id){ var m = MODES.filter(function(x){ return x.id === id; })[0]; return m ? (pt ? m.pt : m.en) : id; }).join(", ") : (pt ? "nenhum (nó inativo)" : "none (node inactive)");
  var seed = seedState === "ok" ? (pt ? "base comunitária carregada (" + seedCount + ")" : "community base loaded (" + seedCount + ")") : seedState === "error" ? (pt ? "base comunitária indisponível" : "community base unavailable") : (pt ? "carregando base comunitária" : "loading community base");
  return '<div class="ia-mon" id="iaMonitor">'
    +'<span>🪪 '+(pt?"Seu nó":"Your node")+': <b id="iaNodeId">'+esc(identity ? identity.nodeId : "…")+'</b> <span class="rv-muted">('+esc(identity ? identity.algo : "SHA-256")+')</span></span>'
    +'<span>🛰️ '+(pt?"Nós conectados":"Connected nodes")+': <b>'+n+'</b></span>'
    +'<span>🎛️ '+(pt?"Modo ativo":"Active mode")+': <b>'+esc(modes)+'</b></span>'
    +'<span>🔗 P2P: <b>'+esc(state)+'</b> · slot <b>'+esc(slot)+'</b> · '+MESH_SLOTS+' slots</span>'
    +'<span>🗃️ '+esc(seed)+'</span>'
    +'<span>🔌 Backend: <b>'+esc((window.RV_AI_BACKEND && RV_AI_BACKEND.provider) || "static-p2p")+'</b></span></div>';
}
function paintMonitor(pt){ var el = document.getElementById("iaMonitor"); if(el){ var d = document.createElement("div"); d.innerHTML = monitorHTML(pt); if(d.firstChild) el.parentNode.replaceChild(d.firstChild, el); } }

/* ================= 4. Fila real de micro-tarefas voluntárias ================= */
function idle(fn){ if(typeof requestIdleCallback === "function") requestIdleCallback(fn, { timeout: 1500 }); else setTimeout(fn, 30); }
function taskTotals(){ var t = lsGet(K_TASKS, null); return t && typeof t === "object" ? { total: Number(t.total) || 0 } : { total: 0 }; }
function processingOn(){ return getNode().modes.indexOf("processamento") >= 0; }
function runTask(kind){
  return new Promise(function(res){
    idle(function(){
      var t0 = (window.performance && performance.now) ? performance.now() : Date.now(), result = {};
      try {
        if(kind === "rag-index"){ var ix = buildIndex(); result = { indexed: ix.docs.length, terms: Object.keys(ix.df).length }; tasks.indexed = ix.docs.length; }
        else {
          var list = getList(), dups = [], issues = 0;
          for(var i = 0; i < list.length; i++){
            var e = list[i];
            if(!e.id || !e.title || !bodyOf(e)) issues++;
            if(DANGEROUS.test(e.title + " " + bodyOf(e))) issues++;
            e.revisions.forEach(function(r){ if(DANGEROUS.test(r.title + " " + r.body)) issues++; });
            if(new Set(e.voters).size !== e.voters.length) issues++;
            for(var j = i + 1; j < list.length; j++){ if(similarity(e, list[j]) >= DUP_THRESHOLD) dups.push([e.id, list[j].id]); }
          }
          tasks.dups = dups.length; tasks.issues = issues;
          result = { checked: list.length, duplicates: dups.length, issues: issues };
        }
      } catch(err){ result = { error: String(err && err.message || err) }; }
      var t1 = (window.performance && performance.now) ? performance.now() : Date.now();
      tasks.session++;
      var tot = taskTotals(); save(K_TASKS, { total: tot.total + 1 });
      tasks.last = { kind: kind, at: Date.now(), ms: Math.round((t1 - t0) * 10) / 10, result: result };
      res(tasks.last);
    });
  });
}
function scheduleTasks(){
  if(tasks.timer){ clearTimeout(tasks.timer); tasks.timer = null; }
  if(!processingOn() || !onPage()) return;
  tasks.timer = setTimeout(function(){
    tasks.timer = null;
    if(!processingOn() || !onPage()){ paintTasks(); return; }
    runTask(tasks.session % 2 === 0 ? "rag-index" : "dup-scan").then(function(){ paintTasks(); scheduleTasks(); });
  }, tasks.session === 0 ? 400 : 20000);
}
function taskName(k, pt){ return k === "rag-index" ? (pt ? "Indexação RAG" : "RAG indexing") : (pt ? "Varredura de duplicatas & integridade" : "Duplicate & integrity scan"); }
function tasksHTML(pt){
  var on = processingOn(), tot = taskTotals().total, last = tasks.last;
  var lastTxt = last ? taskName(last.kind, pt) + " · " + new Date(last.at).toLocaleTimeString(pt ? "pt-BR" : "en-US") + " · " + last.ms + " ms · "
    + (last.kind === "rag-index" ? (last.result.indexed || 0) + (pt ? " itens, " : " items, ") + (last.result.terms || 0) + (pt ? " termos" : " terms")
      : (last.result.checked || 0) + (pt ? " itens verificados, " : " items checked, ") + (last.result.duplicates || 0) + (pt ? " duplicata(s), " : " duplicate(s), ") + (last.result.issues || 0) + (pt ? " problema(s)" : " issue(s)")) : (pt ? "nenhuma ainda" : "none yet");
  return '<div class="panel" id="iaTasks" style="margin-top:18px"><p class="eyebrow">'+(pt?"Etapa 3 · Micro-tarefas distribuídas":"Stage 3 · Distributed micro-tasks")+'</p>'
    +'<h2>⚙️ '+(pt?"Fila de micro-tarefas voluntárias":"Voluntary micro-task queue")+'</h2>'
    +'<p class="rv-muted">'+(pt?"Executadas apenas quando você ativa o modo <b>Processamento Ocioso</b>, em segundo plano leve e somente com esta página aberta. Nada acessa seus arquivos.":"Executed only when you enable <b>Idle Processing</b>, in a light background queue and only while this page is open. Nothing accesses your files.")+'</p>'
    +'<p><span class="tag'+(on?" green":"")+'" id="iaTaskState">'+(on?"🟢 "+(pt?"Processando voluntariamente":"Voluntarily processing"):"⏸️ "+(pt?"Pausado":"Paused"))+'</span></p>'
    +'<div class="ia-mon"><span>'+(pt?"Nesta sessão":"This session")+': <b>'+tasks.session+'</b></span><span>'+(pt?"Total neste navegador":"Total in this browser")+': <b>'+tot+'</b></span>'
    +'<span>'+(pt?"Itens indexados no RAG":"Items indexed for RAG")+': <b>'+(ragIndex ? ragIndex.docs.length : tasks.indexed)+'</b></span>'
    +'<span>'+(pt?"Última tarefa":"Last task")+': <b>'+esc(lastTxt)+'</b></span></div>'
    +'<ul class="rv-muted" style="margin:8px 0 0;padding-left:18px"><li>'+(pt?"(a) Indexação RAG: constrói/atualiza o índice invertido TF-IDF da Memória Coletiva.":"(a) RAG indexing: builds/updates the TF-IDF inverted index of the Collective Memory.")+'</li>'
    +'<li>'+(pt?"(b) Varredura de duplicatas & integridade: similaridade entre contribuições, conteúdo perigoso e votos duplicados.":"(b) Duplicate & integrity scan: similarity between contributions, dangerous content and duplicate votes.")+'</li></ul></div>';
}
function paintTasks(){ var el = document.getElementById("iaTasks"); if(!el) return; var d = document.createElement("div"); d.innerHTML = tasksHTML(ptLang(window.__iaCtx)); if(d.firstChild) el.parentNode.replaceChild(d.firstChild, el); }

function rerender(ctx){
  var app = document.getElementById("app");
  if(!app || !onPage()) return;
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

function llmHTML(pt){
  var L = window.RVLLM, s = L ? L.getState() : { webgpu: null, status: "idle", progress: 0 };
  var gpu = s.webgpu === true ? "✅ " + (pt ? "WebGPU detectado" : "WebGPU detected") : s.webgpu === false ? "⚠️ " + (pt ? "WebGPU indisponível — usando busca RAG local" : "WebGPU unavailable — using local RAG search") : "⏳ " + (pt ? "Verificando WebGPU…" : "Checking WebGPU…");
  var stt = s.status === "ready" ? "🟢 " + (pt ? "Modelo pronto: " : "Model ready: ") + s.model : s.status === "loading" ? "⬇️ " + (pt ? "Baixando/inicializando… " : "Downloading/initializing… ") + Math.round(s.progress * 100) + "%"
    : s.status === "error" ? "❌ " + (pt ? "Falha ao carregar o modelo (a busca RAG continua funcionando)" : "Failed to load the model (RAG search keeps working)") : s.status === "unsupported" ? (pt ? "IA Local indisponível neste aparelho" : "Local AI unavailable on this device") : (pt ? "Modelo não carregado" : "Model not loaded");
  var models = (L ? L.MODELS : []).map(function(m){ return '<option value="'+esc(m.id)+'"'+(s.model === m.id ? " selected" : "")+'>'+esc(m.label)+' · '+esc(m.size)+' · '+esc(pt ? m.pt : m.en)+'</option>'; }).join("");
  var log = chat.length ? chat.map(function(m){
    return '<div class="ia-msg '+m.role+'"><b>'+(m.role === "user" ? (pt ? "Você" : "You") : "🧠 " + (pt ? "Assistente" : "Assistant") + (m.mode === "webllm" ? " · WebLLM" : " · RAG"))+'</b><p>'+esc(m.text)+'</p>'
      +(m.hits && m.hits.length ? '<small class="rv-muted">'+(pt?"Fontes: ":"Sources: ")+m.hits.map(function(h, i){ return "[" + (i + 1) + "] " + esc(h.title); }).join(" · ")+'</small>' : '')+'</div>';
  }).join("") : '<p class="rv-muted">'+(pt?"Faça uma pergunta técnica (ex.: \"Como evitar XSS?\" ou \"Como conectar WebRTC atrás de NAT?\").":"Ask a technical question (e.g. \"How to prevent XSS?\" or \"How does WebRTC connect behind NAT?\").")+'</p>';
  return '<div class="panel" id="iaLLM" style="margin-top:18px;border-color:#A78BFA"><p class="eyebrow" style="color:#C4B5FD">'+(pt?"Etapa 2 · IA Local + RAG":"Stage 2 · Local AI + RAG")+'</p>'
    +'<h2>🤖 '+(pt?"Assistente da IA Coletiva (WebLLM Local + RAG)":"Collective AI Assistant (Local WebLLM + RAG)")+'</h2>'
    +'<p class="rv-muted">'+(pt?"Antes de cada resposta, o assistente busca os trechos mais relevantes da Memória Coletiva (RAG com TF-IDF). Com WebGPU, um modelo aberto roda <b>no seu navegador</b> e redige a resposta usando esses trechos; sem WebGPU, a busca RAG responde citando as contribuições da comunidade. O modelo só é baixado quando você clica em <b>Carregar IA Local</b>.":"Before each answer, the assistant retrieves the most relevant Collective Memory passages (TF-IDF RAG). With WebGPU, an open model runs <b>in your browser</b> and writes the answer using those passages; without WebGPU, RAG search answers by citing community contributions. The model is only downloaded when you click <b>Load Local AI</b>.")+'</p>'
    +'<div class="ia-llm-ctl"><label class="rv-muted">'+(pt?"Modelo":"Model")+' <select id="iaLLMModel">'+models+'</select></label>'
    +'<button type="button" class="btn sm" id="iaLLMLoad"'+(s.status === "loading" || s.status === "ready" || s.webgpu === false ? " disabled" : "")+'>⬇️ '+(pt?"Carregar IA Local":"Load Local AI")+'</button>'
    +'<button type="button" class="btn sm ghost" id="iaLLMUnload"'+(s.status === "ready" ? "" : " disabled")+'>'+(pt?"Limpar / descarregar":"Clear / unload")+'</button></div>'
    +'<div class="ia-prog" aria-hidden="true"><i id="iaLLMBar" style="width:'+Math.round((s.progress || 0) * 100)+'%"></i></div>'
    +'<p class="rv-muted" style="margin:6px 0 0"><span id="iaLLMGpu">'+esc(gpu)+'</span> · <span id="iaLLMStatus">'+esc(stt)+'</span></p>'
    +'<p class="rv-muted" id="iaLLMText" style="margin:2px 0 0;font-size:12px">'+esc(s.text || "")+'</p>'
    +'<div class="ia-chat" id="iaChatLog">'+log+'</div>'
    +'<form id="iaAskForm" class="ia-ask"><input id="iaAskInput" type="text" maxlength="500" placeholder="'+(pt?"Pergunte à Memória Coletiva…":"Ask the Collective Memory…")+'" autocomplete="off">'
    +'<button type="submit" class="btn sm" id="iaAskBtn"'+(asking ? " disabled" : "")+'>'+(asking ? "…" : (pt ? "Enviar" : "Send"))+'</button></form></div>';
}
function paintLLM(){ var el = document.getElementById("iaLLM"); if(!el) return; var d = document.createElement("div"); d.innerHTML = llmHTML(ptLang(window.__iaCtx)); if(d.firstChild){ el.parentNode.replaceChild(d.firstChild, el); bindLLM(window.__iaCtx); } }

function fmtDate(t, pt){ try { return new Date(t).toLocaleDateString(pt ? "pt-BR" : "en-US"); } catch(e){ return ""; } }
function statusTag(e, pt){
  if(e.status === "approved") return '<span class="tag green">✓ '+(pt?"Aprovada":"Approved")+'</span>';
  if(e.status === "rejected" || e.status === "flagged") return '<span class="tag">⛔ '+(pt?"Sinalizada":"Flagged")+'</span>';
  return '<span class="tag">⏳ '+(pt?"Pendente":"Pending")+' ('+voteCount(e)+'/'+APPROVE_VOTES+')</span>';
}

function renderIA(ctx){
  window.__iaCtx = ctx;
  var pt = ptLang(ctx), prof = profile(), node = getNode(), list = getList(), rew = getRew();
  var pioneer = isPioneer(), keys = myVoterKeys(), rep = reputation();

  var modes = MODES.map(function(m){
    var on = node.modes.indexOf(m.id) >= 0;
    return '<button type="button" class="ia-mode'+(on?" on":"")+'" data-ia-mode="'+m.id+'" aria-pressed="'+(on?"true":"false")+'">'
      +'<span class="ia-mode-ic">'+m.icon+'</span><b>'+esc(pt?m.pt:m.en)+'</b><small>'+esc(pt?m.dpt:m.den)+'</small>'
      +'<span class="tag'+(on?" green":"")+'">'+(on?(pt?"✓ Participando":"✓ Participating"):(pt?"Participar":"Join"))+'</span></button>';
  }).join("");

  var feed = list.length ? list.map(function(e){
    var votes = voteCount(e), mine = isMine(e), voted = keys.some(function(k){ return e.voters.indexOf(k) >= 0; });
    var revs = e.revisions.length ? '<details class="ia-revs"><summary>'+(pt?"Histórico de alterações":"Revision history")+' ('+e.revisions.length+')</summary><ul>'
      +e.revisions.slice().reverse().map(function(r){ return '<li><span class="rv-muted">'+esc(fmtDate(r.at, pt))+'</span> · '+esc(r.summary || (pt?"Revisão":"Revision"))+(r.by ? ' <span class="rv-muted">— '+esc(r.by === "community-seed" ? (pt?"comunidade":"community") : r.by)+'</span>' : '')+'</li>'; }).join("")+'</ul></details>' : '';
    var edit = mine && editingId === e.id ? '<form class="ia-form ia-edit" data-ia-edit-form="'+esc(e.id)+'"><input type="text" maxlength="90" class="ia-edit-title" value="'+esc(e.title)+'">'
      +'<textarea rows="4" maxlength="1200" class="ia-edit-text">'+esc(bodyOf(e))+'</textarea><input type="text" maxlength="120" class="ia-edit-sum" placeholder="'+(pt?"Resumo da alteração (opcional)":"Change summary (optional)")+'">'
      +'<div class="cta-row"><button type="submit" class="btn sm">'+(pt?"Salvar revisão":"Save revision")+'</button><button type="button" class="btn sm ghost" data-ia-edit-cancel="1">'+(pt?"Cancelar":"Cancel")+'</button></div></form>' : '';
    return '<article class="ia-item" data-ia-id="'+esc(e.id)+'"><div class="ia-item-h"><b>'+esc(e.title)+'</b><span class="rv-muted">'+esc(e.author)+(e.serial?" ("+esc(e.serial)+")":"")+'</span></div>'
      +'<div class="ia-tags"><span class="tag">'+esc(catName(e.category, pt))+'</span>'+statusTag(e, pt)+(e.source === "community-seed" ? '<span class="tag">🗃️ '+(pt?"Base comunitária":"Community base")+'</span>' : '')+'</div>'
      +'<p>'+esc(bodyOf(e))+'</p>'+revs+edit+'<div class="ia-item-f"><span class="tag">👍 '+votes+' '+(pt?"útil":"useful")+'</span>'
      +(mine ? '<span class="rv-muted">'+(pt?"Sua contribuição":"Your contribution")+'</span>'+(editingId === e.id ? '' : '<button type="button" class="btn sm ghost" data-ia-edit="'+esc(e.id)+'">✏️ '+(pt?"Aprimorar":"Improve")+'</button>')
        : '<button type="button" class="btn sm '+(voted?"ghost":"")+'" data-ia-vote="'+esc(e.id)+'"'+(voted||!prof?" disabled":"")+'>'+(voted?(pt?"✓ Validado por você":"✓ Validated by you"):(pt?"👍 Útil / Validar (+3 RC)":"👍 Useful / Validate (+3 RC)"))+'</button>')
      +'</div></article>';
  }).join("") : '<p class="rv-muted">'+(pt?"Ainda não há contribuições. Seja o primeiro a compartilhar um conhecimento técnico!":"No contributions yet. Be the first to share technical knowledge!")+'</p>';

  var catOpts = Object.keys(CATS).map(function(c){ return '<option value="'+c+'">'+esc(catName(c, pt))+'</option>'; }).join("");
  var form = prof
    ? '<form id="iaForm" class="ia-form"><input id="iaTitle" type="text" maxlength="90" placeholder="'+(pt?"Título / tema (ex.: Otimizar Canvas em jogos HTML)":"Title / topic (e.g. Optimizing Canvas in HTML games)")+'" required>'
      +'<select id="iaCat" aria-label="'+(pt?"Categoria":"Category")+'">'+catOpts+'</select>'
      +'<textarea id="iaText" maxlength="1200" rows="4" placeholder="'+(pt?"Explique o conhecimento técnico (mín. 25 caracteres)...":"Explain the technical knowledge (min. 25 characters)...")+'" required></textarea>'
      +'<div class="cta-row"><button type="submit" class="btn sm">📤 '+(pt?"Contribuir (+10 RC)":"Contribute (+10 RC)")+'</button>'
      +'<span class="rv-muted">'+(pt?"Hoje: ":"Today: ")+rew.contrib+'/'+LIMIT.contrib+' '+(pt?"contribuições":"contributions")+' · '+rew.evals+'/'+LIMIT.evals+' '+(pt?"avaliações":"reviews")+'</span></div></form>'
    : '<p class="rv-muted">'+(pt?"Entre gratuitamente no Portal para contribuir, avaliar e ganhar Rocket Coins.":"Join the Portal for free to contribute, review and earn Rocket Coins.")+' <a href="#/portal">'+(pt?"Entrar no Portal":"Enter Portal")+' →</a></p>';

  var steps = ROADMAP.map(function(s){
    return '<li class="ia-step'+(s.st==="now"?" now":"")+'"><span class="ia-step-n">'+s.n+'</span><div><b>'+esc(pt?s.pt:s.en)+'</b> <span class="tag'+(s.st==="now"?" green":"")+'">'+(s.st==="now"?(pt?"Em andamento":"In progress"):(pt?"Planejada":"Planned"))+'</span>'
      +'<p class="rv-muted" style="margin:3px 0 0">'+esc(pt?s.dpt:s.den)+'</p></div></li>';
  }).join("");

  var approved = list.filter(function(e){ return e.status === "approved"; }).length;

  return '<div class="wrap rv-ia">'
  +'<style>'
  +'.rv-ia .ia-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-top:10px}'
  +'.rv-ia .ia-card{background:#0D1322;border:1px solid #24304A;border-radius:14px;padding:14px}.rv-ia .ia-card h3{margin:0 0 6px;font-size:16px}.rv-ia .ia-card ul{margin:6px 0 0;padding-left:18px}.rv-ia .ia-card li{margin:3px 0}'
  +'.rv-ia .ia-mode{display:flex;flex-direction:column;gap:6px;align-items:flex-start;text-align:left;background:#0D1322;border:1px solid #24304A;border-radius:14px;padding:14px;color:inherit;cursor:pointer;font:inherit}'
  +'.rv-ia .ia-mode.on{border-color:#34D399;background:rgba(52,211,153,.08)}.rv-ia .ia-mode-ic{font-size:22px}.rv-ia .ia-mode small{color:#94A3B8}'
  +'.rv-ia .ia-form{display:flex;flex-direction:column;gap:8px;margin-top:8px}.rv-ia .ia-form input,.rv-ia .ia-form textarea,.rv-ia .ia-form select,.rv-ia select{width:100%;padding:10px 12px;border-radius:10px;border:1px solid #24304A;background:#090D16;color:#EEF2F8;font:inherit}'
  +'.rv-ia .ia-item{border:1px solid #1E293B;border-radius:12px;padding:12px;margin-top:10px;background:#0C111E}.rv-ia .ia-item p{margin:6px 0;white-space:pre-wrap}.rv-ia .ia-item-h,.rv-ia .ia-item-f{display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap}'
  +'.rv-ia .ia-tags{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}.rv-ia .ia-revs{margin:4px 0;font-size:13px}.rv-ia .ia-revs ul{margin:4px 0;padding-left:18px}'
  +'.rv-ia .ia-steps{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:10px}.rv-ia .ia-step{display:flex;gap:12px;align-items:flex-start;padding:12px;border:1px solid #1E293B;border-radius:12px;background:#0C111E}'
  +'.rv-ia .ia-step.now{border-color:#34D399}.rv-ia .ia-step-n{flex:0 0 30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-weight:800;background:#1B2742}'
  +'.rv-ia .ia-mon{display:flex;flex-wrap:wrap;gap:8px 16px;margin-top:10px;font-size:14px}.rv-ia .ia-mon span{background:#0C111E;border:1px solid #1E293B;border-radius:10px;padding:6px 10px}'
  +'.rv-ia .ia-llm-ctl{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px}.rv-ia .ia-llm-ctl label{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.rv-ia .ia-llm-ctl select{width:auto;max-width:100%}'
  +'.rv-ia .ia-prog{height:8px;border-radius:6px;background:#1B2742;margin-top:10px;overflow:hidden}.rv-ia .ia-prog i{display:block;height:100%;background:linear-gradient(90deg,#38BDF8,#A78BFA);transition:width .3s}'
  +'.rv-ia .ia-chat{margin-top:12px;max-height:380px;overflow:auto;display:flex;flex-direction:column;gap:8px}.rv-ia .ia-msg{border:1px solid #1E293B;border-radius:12px;padding:8px 12px;background:#0C111E}.rv-ia .ia-msg.user{border-color:#24304A;background:#0F172A}.rv-ia .ia-msg p{margin:4px 0;white-space:pre-wrap}'
  +'.rv-ia .ia-ask{display:flex;gap:8px;margin-top:10px}.rv-ia .ia-ask input{flex:1;min-width:0;padding:10px 12px;border-radius:10px;border:1px solid #24304A;background:#090D16;color:#EEF2F8;font:inherit}'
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
      +'<li>'+(pt?"Processamento local no navegador (WebLLM/WebGPU) e arquitetura de <b>Aprendizado Federado</b>.":"Local processing in the browser (WebGPU) and a <b>Federated Learning</b> architecture.")+'</li>'
      +'<li>'+(pt?"Identidade de nó verificável (SHA-256), <b>1 voto por identidade</b>, moderação automática e histórico de alterações.":"Verifiable node identity (SHA-256), <b>1 vote per identity</b>, automatic moderation and revision history.")+'</li>'
    +'</ul></div>'
    +'<div class="ia-card"><h3>🌐 '+(pt?"Por que é revolucionário":"Why it is groundbreaking")+'</h3><p class="rv-muted" style="margin:0">'
      +(pt?"Une <b>Inteligência Artificial Coletiva</b> + <b>Computação Distribuída</b> + <b>Aprendizado Federado</b>. Celulares, notebooks e PCs participam em 3 modalidades — <i>Conhecimento</i>, <i>Avaliação</i> e <i>Processamento Ocioso</i> — começando com base aberta + memória coletiva comunitária para evoluir para uma IA própria."
          :"It combines <b>Collective AI</b> + <b>Distributed Computing</b> + <b>Federated Learning</b>. Phones, laptops and PCs take part in 3 modes — <i>Knowledge</i>, <i>Review</i> and <i>Idle Processing</i> — starting from an open base + community collective memory to evolve into our own AI.")+'</p></div>'
    +'<div class="ia-card"><h3>🚀 '+(pt?"Por que os primeiros membros são especiais":"Why the first members are special")+'</h3><p class="rv-muted" style="margin:0">'
      +(pt?"Quem participa desde a Etapa 1 recebe o status exclusivo de <b>Pioneiro da Rede</b>: insígnia desbloqueada no Cofre, registro de pioneiro e <b>Rocket Coins</b> ao contribuir (+10 RC) e avaliar (+3 RC) conhecimento."
          :"Those who take part from Stage 1 earn the exclusive <b>Network Pioneer</b> status: a badge unlocked in the Vault, a pioneer record and <b>Rocket Coins</b> for contributing (+10 RC) and reviewing (+3 RC) knowledge.")+'</p></div>'
  +'</div>'

  + llmHTML(pt)

  +'<div class="panel" style="margin-top:18px"><p class="eyebrow">'+(pt?"Etapa 1 · Seu nó":"Stage 1 · Your node")+'</p>'
    +'<h2>'+(pt?"Participação voluntária do nó":"Voluntary node participation")+'</h2>'
    +'<p class="rv-muted">'+(pt?"Escolha como quer participar. Ativar qualquer modalidade registra você como Pioneiro da Rede.":"Choose how you want to take part. Activating any mode registers you as a Network Pioneer.")+'</p>'
    +'<div class="ia-grid">'+modes+'</div>'
    +'<p class="rv-muted" id="iaStatus" style="margin-top:10px">'+esc(meshStatus(pt))+'</p>'
    +'<h3 style="margin:14px 0 0">📡 '+(pt?"Monitor de Nós Ativos":"Active Node Monitor")+'</h3>'+monitorHTML(pt)+'</div>'

  +'<div class="panel" id="iaRep" style="margin-top:18px"><p class="eyebrow">'+(pt?"Reputação Técnica":"Technical Reputation")+'</p>'
    +'<h2>🏅 '+(pt?"Reputação Técnica (RT)":"Technical Reputation (RT)")+': <span id="iaRT">'+rep.rt+' RT</span> <span class="tag">'+esc(pt?rep.level.pt:rep.level.en)+'</span></h2>'
    +'<p class="rv-muted">'+(pt?"A RT mede a qualidade real das suas contribuições: <b>+15 RT</b> por contribuição aprovada pela comunidade ("+APPROVE_VOTES+" validações de identidades diferentes), <b>+5 RT</b> por validação útil em item aprovado e <b>−10 RT</b> se uma contribuição for rejeitada ou sinalizada.":"RT measures the real quality of your contributions: <b>+15 RT</b> per community-approved contribution ("+APPROVE_VOTES+" validations from different identities), <b>+5 RT</b> per useful validation on an approved item and <b>−10 RT</b> if a contribution is rejected or flagged.")+'</p>'
    +'<p><b>'+(pt?"A Reputação Técnica é independente das Rocket Coins e não pode ser comprada com RC.":"Technical Reputation is independent from Rocket Coins and cannot be bought with RC.")+'</b></p>'
    +'<div class="ia-mon"><span>'+(pt?"Aprovadas":"Approved")+': <b>'+rep.approved+'</b></span><span>'+(pt?"Validações úteis":"Useful validations")+': <b>'+rep.validations+'</b></span><span>'+(pt?"Sinalizadas":"Flagged")+': <b>'+rep.rejected+'</b></span></div></div>'

  +'<div class="panel" style="margin-top:18px"><p class="eyebrow">'+(pt?"Etapa 1 · Memória Coletiva":"Stage 1 · Collective Memory")+'</p>'
    +'<h2>'+(pt?"Contribuir conhecimento técnico":"Contribute technical knowledge")+'</h2>'
    +'<p class="rv-muted">'+(pt?"Toda contribuição passa por moderação automática (tamanho mínimo, anti-spam, anti-XSS e links suspeitos) e detecção de duplicatas.":"Every contribution goes through automatic moderation (minimum length, anti-spam, anti-XSS and suspicious links) and duplicate detection.")+'</p>'+form
    +'<div id="iaMsg" class="rv-muted" style="margin-top:6px">'+esc(msg)+'</div>'
    +'<div class="ia-item-h" style="margin-top:18px"><h3 style="margin:0">'+(pt?"Avaliar contribuições da comunidade":"Review community contributions")+' <span class="rv-muted">('+list.length+' · '+approved+' '+(pt?"aprovadas":"approved")+')</span></h3>'
    +'<button type="button" class="btn sm ghost" id="iaExport">⬇️ '+(pt?"Exportar contribuições aprovadas (JSON)":"Export approved contributions (JSON)")+'</button></div>'
    +'<div id="iaFeed">'+feed+'</div></div>'

  + tasksHTML(pt)

  +'<div class="panel" style="margin-top:18px"><p class="eyebrow">Roadmap</p>'
    +'<h2>'+(pt?"Roadmap transparente em 4 etapas":"Transparent 4-stage roadmap")+'</h2>'
    +'<ol class="ia-steps">'+steps+'</ol></div>'

  +'<div class="cta-row" style="margin:18px 0 8px"><a class="btn ghost" href="#/cofre">🔐 '+(pt?"Cofre do Viajante":"Traveler Vault")+'</a><a class="btn ghost" href="#/mural">🎮 '+(pt?"Salão de Jogos":"Game Hall")+'</a></div>'
  +'</div>';
}

/* ---------- bind ---------- */
function bindLLM(ctx){
  var pt = ptLang(ctx), L = window.RVLLM;
  var sel = document.getElementById("iaLLMModel");
  if(sel) sel.onchange = function(){ if(L) L.setModel(sel.value); };
  var load = document.getElementById("iaLLMLoad");
  if(load) load.onclick = function(){
    if(!L) return;
    if(sel) L.setModel(sel.value);
    load.disabled = true;
    L.load(sel ? sel.value : undefined).then(function(){ paintLLM(); }, function(){ paintLLM(); });
  };
  var un = document.getElementById("iaLLMUnload");
  if(un) un.onclick = function(){ if(L) L.unload().then(function(){ paintLLM(); }); };
  var f = document.getElementById("iaAskForm");
  if(f) f.onsubmit = function(ev){
    ev.preventDefault();
    var inp = document.getElementById("iaAskInput"), q = inp ? inp.value : "";
    if(!String(q).trim() || asking) return;
    asking = true;
    var p = ask(q, pt);
    paintLLM();
    p.then(function(){ asking = false; paintLLM(); var log = document.getElementById("iaChatLog"); if(log) log.scrollTop = log.scrollHeight; var i2 = document.getElementById("iaAskInput"); if(i2) i2.focus(); });
  };
  if(L && !llmTick){ llmTick = true; L.onChange(function(s){
    var bar = document.getElementById("iaLLMBar"); if(bar) bar.style.width = Math.round((s.progress || 0) * 100) + "%";
    var tx = document.getElementById("iaLLMText"); if(tx) tx.textContent = s.text || "";
    if(s.status !== "loading") paintLLM();
    else { var st = document.getElementById("iaLLMStatus"); if(st) st.textContent = "⬇️ " + (ptLang(window.__iaCtx) ? "Baixando/inicializando… " : "Downloading/initializing… ") + Math.round(s.progress * 100) + "%"; }
  }); }
}

function exportApproved(){
  var list = getList().filter(function(e){ return e.status === "approved"; }).map(function(e){
    return { id: e.id, title: e.title, category: e.category, body: bodyOf(e), text: bodyOf(e), author: e.author, authorNode: e.authorNode || "", serial: e.serial || "",
      status: "approved", votes: e.votes, voters: e.voters, revisions: e.revisions, ts: e.ts, createdAt: e.createdAt, source: e.source };
  });
  var data = { version: 1, updatedAt: today(), network: "ROCKET.VERSO Collective Intelligence Network", entries: list };
  var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  var a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = "ia-memoria-coletiva.json";
  document.body.appendChild(a); a.click();
  setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 500);
  return data;
}

function bindIA(ctx){
  window.__iaCtx = ctx;
  var pt = ptLang(ctx);
  startMesh(ctx);
  bindLLM(ctx);
  scheduleTasks();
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
    var cat = (document.getElementById("iaCat") || {}).value || "geral";
    var mod = moderate(title, text);
    if(!mod.ok){ say("⛔ " + modMsg(mod.code, pt)); return; }
    var rew = getRew();
    if(rew.contrib >= LIMIT.contrib){ say(pt ? "Limite diário de contribuições atingido. Volte amanhã!" : "Daily contribution limit reached. Come back tomorrow!"); return; }
    var list = getList();
    if(list.some(function(e){ return norm(e.title).trim() === norm(title).trim(); })){ say(pt ? "Já existe uma contribuição com esse título." : "A contribution with this title already exists."); return; }
    var dup = findDuplicate({ title: title, text: text }, list);
    if(dup){ say("⛔ " + (pt ? "Possível duplicata de \"" + dup.entry.title + "\" (similaridade " + Math.round(dup.score * 100) + "%). Melhore a contribuição existente com uma revisão em vez de repetir." : "Possible duplicate of \"" + dup.entry.title + "\" (similarity " + Math.round(dup.score * 100) + "%). Improve the existing contribution with a revision instead of repeating it.")); return; }
    var now = Date.now();
    var entry = { id: now.toString(36) + "-" + Math.random().toString(36).slice(2, 7), title: title.slice(0, 90), text: text.slice(0, 1200), body: text.slice(0, 1200), category: CATS[cat] ? cat : "geral",
      author: prof.name, serial: prof.serial || "", authorNode: myNode(), ts: now, createdAt: new Date(now).toISOString(), source: "local", status: "pending", votes: {}, voters: [],
      revisions: [{ at: now, by: identity ? identity.nodeId : (prof.serial || prof.name), summary: pt ? "Criação" : "Created", title: title.slice(0, 90), body: text.slice(0, 1200) }] };
    list.unshift(entry); save(K_LIST, list); ragDirty = true;
    rew.contrib++; save(K_REW, rew);
    award(10, pt ? "Contribuição na Rede de IA Coletiva" : "Collective AI Network contribution");
    meshSend("ia-new", { entry: entry });
    try { if(window.RV_AI_BACKEND && RV_AI_BACKEND.publishEntry) RV_AI_BACKEND.publishEntry(entry); } catch(e){}
    msg = pt ? "✓ Contribuição publicada! +10 RC · fica pendente até receber " + APPROVE_VOTES + " validações de identidades diferentes." : "✓ Contribution published! +10 RC · pending until it gets " + APPROVE_VOTES + " validations from different identities.";
    rerender(ctx);
  };

  document.querySelectorAll("[data-ia-vote]").forEach(function(b){
    b.onclick = function(){
      var me = myKey(); if(!me || !identity) return;
      var id = b.getAttribute("data-ia-vote"), list = getList();
      var e = list.filter(function(x){ return x.id === id; })[0]; if(!e) return;
      if(isMine(e)) return;
      var keys = myVoterKeys();
      if(keys.some(function(k){ return e.voters.indexOf(k) >= 0; })){ say(pt ? "Esta identidade já validou esta contribuição (1 voto por identidade)." : "This identity already validated this contribution (1 vote per identity)."); return; }
      var rew = getRew();
      if(rew.evals >= LIMIT.evals){ say(pt ? "Limite diário de avaliações atingido. Volte amanhã!" : "Daily review limit reached. Come back tomorrow!"); return; }
      e.voters.push(identity.nodeHash); e.votes[identity.nodeHash] = 1;
      e.status = computeStatus(e);
      save(K_LIST, list); ragDirty = true;
      rew.evals++; save(K_REW, rew);
      award(3, pt ? "Avaliação na Rede de IA Coletiva" : "Collective AI Network review");
      meshSend("ia-vote", { entry: e });
      try { if(window.RV_AI_BACKEND && RV_AI_BACKEND.voteEntry) RV_AI_BACKEND.voteEntry(e.id, identity.nodeHash); } catch(x){}
      msg = pt ? "✓ Obrigado por avaliar! +3 RC" : "✓ Thanks for reviewing! +3 RC";
      rerender(ctx);
    };
  });

  document.querySelectorAll("[data-ia-edit]").forEach(function(b){
    b.onclick = function(){ editingId = b.getAttribute("data-ia-edit"); rerender(ctx); };
  });
  document.querySelectorAll("[data-ia-edit-cancel]").forEach(function(b){ b.onclick = function(){ editingId = ""; rerender(ctx); }; });
  document.querySelectorAll("[data-ia-edit-form]").forEach(function(f){
    f.onsubmit = function(ev){
      ev.preventDefault();
      var id = f.getAttribute("data-ia-edit-form"), list = getList();
      var e = list.filter(function(x){ return x.id === id; })[0]; if(!e || !isMine(e)) return;
      var title = (f.querySelector(".ia-edit-title").value || "").trim(), text = (f.querySelector(".ia-edit-text").value || "").trim();
      var sum = (f.querySelector(".ia-edit-sum").value || "").trim();
      var mod = moderate(title, text);
      if(!mod.ok){ say("⛔ " + modMsg(mod.code, pt)); return; }
      var dup = findDuplicate({ title: title, text: text }, list, id);
      if(dup){ say("⛔ " + (pt ? "A revisão ficaria duplicada com \"" : "The revision would duplicate \"") + dup.entry.title + "\"."); return; }
      var now = Date.now();
      e.title = title.slice(0, 90); e.text = e.body = text.slice(0, 1200);
      e.revisions.push({ at: now, by: identity ? identity.nodeId : myKey(), summary: sum || (pt ? "Revisão do autor" : "Author revision"), title: e.title, body: e.text });
      e.revisions = e.revisions.slice(-20);
      save(K_LIST, list); ragDirty = true;
      meshSend("ia-rev", { entry: e });
      editingId = "";
      msg = pt ? "✓ Revisão salva no histórico de alterações." : "✓ Revision saved to the change history.";
      rerender(ctx);
    };
  });

  var ex = document.getElementById("iaExport");
  if(ex) ex.onclick = function(){ var d = exportApproved(); say((pt ? "✓ Exportadas " : "✓ Exported ") + d.entries.length + (pt ? " contribuições aprovadas em ia-memoria-coletiva.json" : " approved contributions to ia-memoria-coletiva.json")); };
}

var ready = loadIdentity().then(function(){ return null; });
window.ROCKET_VERSO_IA = { renderIA: renderIA, bindIA: bindIA, iaCalloutHTML: iaCalloutHTML, isPioneer: isPioneer, PIONEER_BADGE: PIONEER,
  ready: ready, getIdentity: function(){ return identity; }, ragSearch: ragSearch, ask: ask, moderate: moderate, similarity: similarity, findDuplicate: findDuplicate,
  mergeList: mergeList, getList: getList, reputation: reputation, exportApproved: exportApproved, runTask: runTask, tasks: tasks, loadCommunity: loadCommunity };

/* Carrega a base comunitária permanente (idempotente) e mantém as micro-tarefas coerentes com a navegação. */
ready.then(function(){ loadCommunity(window.__iaCtx); });
window.addEventListener("hashchange", function(){ setTimeout(function(){ if(!onPage() && tasks.timer){ clearTimeout(tasks.timer); tasks.timer = null; } }, 50); });
})();
