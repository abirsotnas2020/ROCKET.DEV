/* ROCKET.DEV — RoketStorage (window.RoketStorage)
   Persistência local: IndexedDB (roketdev_verso_db) com fallback transparente para localStorage.
   Compatível com as chaves rocketverso_profile / rocketverso_coins / rocketverso_upgrades / rocketverso_scores
   (sempre espelhadas no localStorage, que continua sendo a fonte de verdade para verso.js e os jogos).
   Inclui histórico PVP, rankings locais + mesclados de peers e syncWithPeer() via RoketP2P/PeerJS. */
(function (global) {
  "use strict";
  if (global.RoketStorage && global.RoketStorage.__roketStorage) return;

  var DB_NAME = "roketdev_verso_db";
  var DB_VERSION = 1;
  var STORES = ["kv", "pvp_history", "rankings", "configs"];
  var LS_PREFIX = "roketstore:";
  var MIRROR = {
    profile: "rocketverso_profile",
    coins: "rocketverso_coins",
    upgrades: "rocketverso_upgrades",
    scores: "rocketverso_scores"
  };
  var MIRROR_KEYS = [MIRROR.profile, MIRROR.coins, MIRROR.upgrades, MIRROR.scores];
  var MAX_HISTORY = 100;
  var MAX_RANK_PER_GAME = 50;

  var db = null;
  var idbOK = false;
  var readyPromise = null;
  var mem = {}; // cache em memória (usado se nem IDB nem localStorage funcionarem)

  /* ---------------- localStorage seguro ---------------- */
  function lsGet(k) { try { return global.localStorage.getItem(k); } catch (e) { return Object.prototype.hasOwnProperty.call(mem, k) ? mem[k] : null; } }
  function lsSet(k, v) { mem[k] = v; try { global.localStorage.setItem(k, v); return true; } catch (e) { return false; } }
  function lsRemove(k) { delete mem[k]; try { global.localStorage.removeItem(k); } catch (e) {} }
  function parse(s, fb) { if (s == null) return fb; try { return JSON.parse(s); } catch (e) { return fb; } }
  function clone(v) { try { return JSON.parse(JSON.stringify(v)); } catch (e) { return v; } }

  /* ---------------- IndexedDB ---------------- */
  function openDB() {
    return new Promise(function (resolve) {
      var idb = null;
      try { idb = global.indexedDB; } catch (e) { idb = null; }
      if (!idb) { resolve(null); return; }
      var req;
      try { req = idb.open(DB_NAME, DB_VERSION); } catch (e) { resolve(null); return; }
      var timer = setTimeout(function () { resolve(null); }, 4000);
      req.onupgradeneeded = function () {
        var d = req.result;
        STORES.forEach(function (s) { if (!d.objectStoreNames.contains(s)) d.createObjectStore(s); });
      };
      req.onsuccess = function () { clearTimeout(timer); resolve(req.result); };
      req.onerror = function () { clearTimeout(timer); resolve(null); };
      req.onblocked = function () { clearTimeout(timer); resolve(null); };
    });
  }
  function idbReq(store, mode, fn) {
    return new Promise(function (resolve) {
      if (!db) { resolve(undefined); return; }
      try {
        var tx = db.transaction(store, mode);
        var st = tx.objectStore(store);
        var r = fn(st);
        tx.oncomplete = function () { resolve(r && "result" in r ? r.result : undefined); };
        tx.onerror = function () { resolve(undefined); };
        tx.onabort = function () { resolve(undefined); };
      } catch (e) { resolve(undefined); }
    });
  }
  function idbGet(store, key) { return idbReq(store, "readonly", function (st) { return st.get(key); }); }
  function idbPut(store, key, val) { return idbReq(store, "readwrite", function (st) { return st.put(val, key); }); }
  function idbDel(store, key) { return idbReq(store, "readwrite", function (st) { return st.delete(key); }); }
  function idbAll(store) {
    return new Promise(function (resolve) {
      if (!db) { resolve([]); return; }
      try {
        var tx = db.transaction(store, "readonly");
        var st = tx.objectStore(store);
        var out = [];
        var cur = st.openCursor();
        cur.onsuccess = function () {
          var c = cur.result;
          if (c) { out.push({ key: c.key, value: c.value }); c.continue(); }
        };
        tx.oncomplete = function () { resolve(out); };
        tx.onerror = function () { resolve(out); };
      } catch (e) { resolve([]); }
    });
  }

  function init() {
    if (readyPromise) return readyPromise;
    readyPromise = openDB().then(function (d) {
      db = d; idbOK = !!d;
      if (db) { try { db.onversionchange = function () { try { db.close(); } catch (e) {} db = null; idbOK = false; }; } catch (e) {} }
      // Espelha chaves rocketverso_* existentes no IDB
      if (idbOK) MIRROR_KEYS.forEach(function (k) { var v = lsGet(k); if (v != null) idbPut("kv", k, parse(v, v)); });
      return { indexedDB: idbOK, fallback: idbOK ? null : "localStorage" };
    });
    return readyPromise;
  }

  /* ---------------- KV ---------------- */
  function lsKeyFor(key) { return MIRROR_KEYS.indexOf(key) >= 0 ? key : LS_PREFIX + key; }

  function get(key, fallback) {
    return init().then(function () {
      var raw = lsGet(lsKeyFor(key));
      if (raw != null) return parse(raw, raw);
      return idbGet("kv", key).then(function (v) {
        if (v !== undefined) return v;
        if (Object.prototype.hasOwnProperty.call(mem, lsKeyFor(key))) return parse(mem[lsKeyFor(key)], fallback);
        return fallback;
      });
    });
  }
  function set(key, value) {
    var s;
    try { s = JSON.stringify(value); } catch (e) { s = undefined; }
    if (s === undefined) return Promise.resolve(false);
    lsSet(lsKeyFor(key), s);
    return init().then(function () { return idbPut("kv", key, clone(value)); }).then(function () { return true; });
  }
  function remove(key) {
    lsRemove(lsKeyFor(key));
    return init().then(function () { return idbDel("kv", key); }).then(function () { return true; });
  }

  /* ---------------- perfil / coins / upgrades (espelho localStorage) ---------------- */
  function readMirror(name, fb) { var raw = lsGet(MIRROR[name]); return raw == null ? fb : parse(raw, fb); }
  function writeMirror(name, val) {
    var ok = false;
    try { ok = lsSet(MIRROR[name], JSON.stringify(val)); } catch (e) {}
    init().then(function () { idbPut("kv", MIRROR[name], clone(val)); });
    return ok || true;
  }
  function getProfile() { return Promise.resolve(readMirror("profile", null)); }
  function saveProfile(p) { writeMirror("profile", p); return Promise.resolve(p); }
  function getCoins() { return Promise.resolve(readMirror("coins", null)); }
  function saveCoins(c) { writeMirror("coins", c); return Promise.resolve(c); }
  function getUpgrades() { return Promise.resolve(readMirror("upgrades", null)); }
  function saveUpgrades(u) { writeMirror("upgrades", u); return Promise.resolve(u); }

  /* ---------------- fallback localStorage para stores ---------------- */
  function fbKey(store) { return LS_PREFIX + store; }
  function fbRead(store) { var v = parse(lsGet(fbKey(store)), {}); return v && typeof v === "object" ? v : {}; }
  function fbWrite(store, obj) { try { lsSet(fbKey(store), JSON.stringify(obj)); } catch (e) {} }

  function storeAll(store) {
    return init().then(function () {
      var fb = fbRead(store);
      if (!idbOK) return Object.keys(fb).map(function (k) { return { key: k, value: fb[k] }; });
      return idbAll(store).then(function (rows) {
        // une fallback (caso IDB tenha sido limpo)
        var seen = {}; rows.forEach(function (r) { seen[r.key] = 1; });
        Object.keys(fb).forEach(function (k) { if (!seen[k]) rows.push({ key: k, value: fb[k] }); });
        return rows;
      });
    });
  }
  function storePut(store, key, val) {
    var fb = fbRead(store); fb[key] = val; fbWrite(store, fb);
    return init().then(function () { return idbPut(store, key, clone(val)); });
  }
  function storeDel(store, key) {
    var fb = fbRead(store); delete fb[key]; fbWrite(store, fb);
    return init().then(function () { return idbDel(store, key); });
  }

  /* ---------------- histórico PVP ---------------- */
  function uid() { return Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8); }

  function recordMatch(gameId, entry) {
    entry = entry || {};
    var result = entry.result;
    if (result !== "win" && result !== "loss" && result !== "draw") {
      var a = Number(entry.score) || 0, b = Number(entry.opponentScore) || 0;
      result = a > b ? "win" : (a < b ? "loss" : "draw");
    }
    var rec = {
      id: entry.id || uid(),
      gameId: String(gameId || entry.gameId || "game"),
      opponent: entry.opponent == null ? "" : (typeof entry.opponent === "object" ? (entry.opponent.name || "") : String(entry.opponent)),
      result: result,
      score: Number(entry.score) || 0,
      opponentScore: Number(entry.opponentScore) || 0,
      mode: entry.mode || "pvp",
      ts: Number(entry.ts) || Date.now()
    };
    if (entry.opponent && typeof entry.opponent === "object" && entry.opponent.serial) rec.opponentSerial = entry.opponent.serial;
    return storePut("pvp_history", rec.id, rec).then(function () { return trimHistory(); }).then(function () { return rec; });
  }
  function allHistory() {
    return storeAll("pvp_history").then(function (rows) {
      return rows.map(function (r) { return r.value; }).filter(Boolean).sort(function (a, b) { return (b.ts || 0) - (a.ts || 0); });
    });
  }
  function trimHistory() {
    return allHistory().then(function (list) {
      var extra = list.slice(MAX_HISTORY);
      return Promise.all(extra.map(function (r) { return storeDel("pvp_history", r.id); }));
    });
  }
  function getMatchHistory(gameId) {
    return allHistory().then(function (list) {
      if (gameId) list = list.filter(function (r) { return r.gameId === String(gameId); });
      return list.slice(0, MAX_HISTORY);
    });
  }

  /* ---------------- rankings ---------------- */
  function normEntry(gameId, e, source) {
    e = e || {};
    return {
      gameId: String(gameId),
      name: String(e.name || "Viajante").slice(0, 40),
      serial: String(e.serial || "").slice(0, 16),
      score: Number(e.score) || 0,
      element: e.element || "",
      tier: e.tier || "",
      date: e.date || (e.ts ? new Date(e.ts).toISOString() : new Date().toISOString()),
      source: e.source || source || "local"
    };
  }
  function rankKey(e) { return e.gameId + "|" + (e.serial || e.name).toLowerCase() + "|" + e.name.toLowerCase() + "|" + e.score + "|" + String(e.date).slice(0, 19); }
  function sortDesc(a, b) { return (b.score || 0) - (a.score || 0) || String(a.date).localeCompare(String(b.date)); }

  function saveScore(gameId, score, meta) {
    meta = meta || {};
    var gid = String(gameId || "game");
    var prof = readMirror("profile", null) || {};
    var entry = normEntry(gid, {
      name: meta.name || prof.name, serial: meta.serial || prof.serial, score: score,
      element: meta.element || prof.element, tier: meta.tier || prof.tier, date: meta.date
    }, "local");
    // espelha em rocketverso_scores (formato usado por verso.js e jogos: { gameId: [entries] })
    var scores = readMirror("scores", {}) || {};
    if (typeof scores !== "object" || Array.isArray(scores)) scores = {};
    if (!Array.isArray(scores[gid])) scores[gid] = [];
    scores[gid].push({ name: entry.name, serial: entry.serial, tier: entry.tier, element: entry.element, score: entry.score, date: entry.date });
    scores[gid].sort(function (a, b) { return (Number(b && b.score) || 0) - (Number(a && a.score) || 0); });
    scores[gid] = scores[gid].slice(0, 20);
    writeMirror("scores", scores);
    return storePut("rankings", rankKey(entry), entry).then(function () { return entry; });
  }

  function collectRankings() {
    return storeAll("rankings").then(function (rows) {
      var map = {};
      function add(e) { var k = rankKey(e); if (!map[k]) map[k] = e; }
      rows.forEach(function (r) { if (r.value && r.value.gameId) add(r.value); });
      var scores = readMirror("scores", {}) || {};
      if (scores && typeof scores === "object" && !Array.isArray(scores)) {
        Object.keys(scores).forEach(function (gid) {
          if (!Array.isArray(scores[gid])) return;
          scores[gid].forEach(function (e) { if (e && typeof e === "object") add(normEntry(gid, e, "local")); });
        });
      }
      return Object.keys(map).map(function (k) { return map[k]; });
    });
  }
  function getRankings(gameId) {
    return collectRankings().then(function (list) {
      if (gameId) return list.filter(function (e) { return e.gameId === String(gameId); }).sort(sortDesc);
      var grouped = {};
      list.sort(sortDesc).forEach(function (e) { (grouped[e.gameId] = grouped[e.gameId] || []).push(e); });
      return grouped;
    });
  }
  function mergeRankings(remote) {
    // remote: { gameId: [entries] } ou [entries com gameId]
    var items = [];
    if (Array.isArray(remote)) items = remote;
    else if (remote && typeof remote === "object") Object.keys(remote).forEach(function (gid) {
      if (Array.isArray(remote[gid])) remote[gid].forEach(function (e) { if (e && typeof e === "object") { var c = clone(e); c.gameId = c.gameId || gid; items.push(c); } });
    });
    return collectRankings().then(function (local) {
      var have = {}; local.forEach(function (e) { have[rankKey(e)] = 1; });
      var added = [];
      items.forEach(function (e) {
        var n = normEntry(e.gameId || "game", e, "peer");
        var k = rankKey(n);
        if (!have[k]) { have[k] = 1; added.push(n); }
      });
      // limita por jogo
      return Promise.all(added.map(function (n) { return storePut("rankings", rankKey(n), n); })).then(function () { return added.length; });
    }).then(function (addedCount) {
      return storeAll("rankings").then(function (rows) {
        var byGame = {};
        rows.forEach(function (r) { if (r.value) (byGame[r.value.gameId] = byGame[r.value.gameId] || []).push(r); });
        var dels = [];
        Object.keys(byGame).forEach(function (g) {
          byGame[g].sort(function (a, b) { return sortDesc(a.value, b.value); });
          byGame[g].slice(MAX_RANK_PER_GAME).forEach(function (r) { dels.push(storeDel("rankings", r.key)); });
        });
        return Promise.all(dels).then(function () { return addedCount; });
      });
    });
  }

  /* ---------------- configs ---------------- */
  function getConfig(key, fallback) {
    return init().then(function () {
      var fb = fbRead("configs");
      if (!idbOK) return Object.prototype.hasOwnProperty.call(fb, key) ? fb[key] : fallback;
      return idbGet("configs", key).then(function (v) {
        if (v !== undefined) return v;
        return Object.prototype.hasOwnProperty.call(fb, key) ? fb[key] : fallback;
      });
    });
  }
  function setConfig(key, value) { return storePut("configs", key, value).then(function () { return value; }); }

  /* ---------------- export / import ---------------- */
  function exportBundle() {
    return Promise.all([collectRankings(), allHistory(), storeAll("configs"), storeAll("kv")]).then(function (r) {
      var kv = {}; r[3].forEach(function (x) { kv[x.key] = x.value; });
      var configs = {}; r[2].forEach(function (x) { configs[x.key] = x.value; });
      var ls = {};
      MIRROR_KEYS.forEach(function (k) { var v = lsGet(k); if (v != null) ls[k] = parse(v, v); });
      return {
        app: "ROCKET.VERSO", type: "roket-storage-bundle", version: 1, exportedAt: new Date().toISOString(),
        mirror: ls, kv: kv, rankings: r[0], pvpHistory: r[1], configs: configs
      };
    });
  }
  function importBundle(bundle) {
    if (typeof bundle === "string") bundle = parse(bundle, null);
    if (!bundle || typeof bundle !== "object") return Promise.resolve({ ok: false, reason: "invalid" });
    var jobs = [];
    if (bundle.mirror && typeof bundle.mirror === "object") {
      MIRROR_KEYS.forEach(function (k) { if (bundle.mirror[k] !== undefined) { try { lsSet(k, JSON.stringify(bundle.mirror[k])); } catch (e) {} jobs.push(init().then(function () { return idbPut("kv", k, bundle.mirror[k]); })); } });
    }
    // compatibilidade com o "Pacote do Viajante" (profile/coins/upgrades/scores)
    ["profile", "coins", "upgrades", "scores"].forEach(function (n) { if (bundle[n] !== undefined) writeMirror(n, bundle[n]); });
    if (bundle.kv && typeof bundle.kv === "object") Object.keys(bundle.kv).forEach(function (k) { jobs.push(set(k, bundle.kv[k])); });
    if (bundle.configs && typeof bundle.configs === "object") Object.keys(bundle.configs).forEach(function (k) { jobs.push(setConfig(k, bundle.configs[k])); });
    if (Array.isArray(bundle.pvpHistory)) bundle.pvpHistory.forEach(function (r) { if (r && r.id) jobs.push(storePut("pvp_history", r.id, r)); });
    var p = Promise.all(jobs);
    if (bundle.rankings) p = p.then(function () { return mergeRankings(bundle.rankings); });
    return p.then(function () { return trimHistory(); }).then(function () { return { ok: true }; });
  }

  /* ---------------- sync P2P ---------------- */
  function publicProfile() {
    var p = readMirror("profile", null);
    if (!p) return null;
    var up = readMirror("upgrades", null) || {};
    return {
      name: String(p.name || "").slice(0, 40),
      serial: String(p.serial || "").slice(0, 16),
      rank: p.rank || "",
      tier: p.tier || "",
      element: p.element || "",
      avatarSeed: p.avatarSeed || "",
      badges: Array.isArray(up.badges) ? up.badges.slice(0, 12) : []
    };
  }
  function buildSummary() {
    return getRankings().then(function (grouped) {
      var top = {};
      Object.keys(grouped).forEach(function (g) { top[g] = grouped[g].slice(0, 20).map(function (e) {
        return { gameId: e.gameId, name: e.name, serial: e.serial, score: e.score, element: e.element, tier: e.tier, date: e.date };
      }); });
      return { type: "roket-storage-sync", v: 1, profile: publicProfile(), rankings: top, ts: Date.now() };
    });
  }
  function sanitizeRemote(msg) {
    var p = msg && msg.profile;
    var prof = null;
    if (p && typeof p === "object") prof = {
      name: String(p.name || "").slice(0, 40), serial: String(p.serial || "").slice(0, 16), rank: String(p.rank || "").slice(0, 24),
      tier: String(p.tier || "").slice(0, 16), element: String(p.element || "").slice(0, 16), avatarSeed: String(p.avatarSeed || "").slice(0, 64),
      badges: Array.isArray(p.badges) ? p.badges.slice(0, 12).map(String) : []
    };
    return { profile: prof, rankings: (msg && msg.rankings && typeof msg.rankings === "object") ? msg.rankings : {} };
  }
  function dispatch(detail) {
    try { global.dispatchEvent(new CustomEvent("roket:storage-sync", { detail: detail })); } catch (e) {
      try { var ev = document.createEvent("CustomEvent"); ev.initCustomEvent("roket:storage-sync", false, false, detail); global.dispatchEvent(ev); } catch (x) {}
    }
  }

  /* Aceita DataConnection PeerJS ou sessão RoketP2P.
     Troca resumo seguro, mescla rankings e resolve com os dados recebidos do peer. */
  function syncWithPeer(target, opts) {
    opts = opts || {};
    var timeoutMs = opts.timeoutMs || 8000;
    return new Promise(function (resolve, reject) {
      if (!target) { reject(new Error("no-connection")); return; }
      var isSession = typeof target.send === "function" && typeof target.on === "function" && typeof target.broadcastSnapshot === "function";
      var done = false, unsub = null;
      var timer = setTimeout(function () { finish(new Error("sync-timeout")); }, timeoutMs);
      function finish(err, data) {
        if (done) return; done = true; clearTimeout(timer);
        if (unsub) try { unsub(); } catch (e) {}
        if (err) reject(err); else resolve(data);
      }
      function handleIncoming(msg) {
        if (!msg || typeof msg !== "object") return;
        if (msg.type === "roket-storage-sync" || (msg.type === "roket-storage-sync-reply")) {
          var clean = sanitizeRemote(msg);
          mergeRankings(clean.rankings).then(function (added) {
            return getRankings().then(function (all) {
              var out = { profile: clean.profile, rankings: clean.rankings, merged: added, localRankings: all };
              dispatch(out);
              finish(null, out);
            });
          });
        } else if (msg.type === "roket-storage-sync-req") {
          buildSummary().then(function (s) { s.type = "roket-storage-sync-reply"; sendMsg(s); });
        }
      }
      function sendMsg(s) {
        try {
          if (isSession) target.send(s.type, s);
          else target.send(s);
        } catch (e) {}
      }
      if (isSession) {
        var h = function (env) {
          var raw = env && env.raw ? env.raw : env;
          // mensagens genéricas chegam como { type, payload }
          if (raw && raw.payload && /^roket-storage-sync/.test(raw.type)) { var m = clone(raw.payload) || {}; m.type = raw.type; handleIncoming(m); }
          else handleIncoming(raw);
        };
        target.on("data", h);
        unsub = function () { target.off && target.off("data", h); };
      } else {
        var hd = function (msg) { handleIncoming(msg); };
        if (typeof target.on === "function") target.on("data", hd);
        else if (typeof target.addEventListener === "function") target.addEventListener("data", hd);
        unsub = function () {
          try { if (target.off) target.off("data", hd); else if (target.removeListener) target.removeListener("data", hd); } catch (e) {}
        };
        // responde a pedidos futuros de sync também
        if (!target._roketStorageResponder) {
          target._roketStorageResponder = true;
          var resp = function (msg) {
            if (msg && msg.type === "roket-storage-sync-req") buildSummary().then(function (s) { s.type = "roket-storage-sync-reply"; try { target.send(s); } catch (e) {} });
            else if (msg && msg.type === "roket-storage-sync") { var clean = sanitizeRemote(msg); mergeRankings(clean.rankings); }
          };
          if (typeof target.on === "function") target.on("data", resp);
        }
      }
      buildSummary().then(function (s) {
        if (isSession) {
          // sessão: envia o resumo e também pede resposta
          try { target.send("roket-storage-sync", s); target.send("roket-storage-sync-req", { ts: Date.now() }); } catch (e) {}
        } else {
          var go = function () { sendMsg(s); try { target.send({ type: "roket-storage-sync-req", ts: Date.now() }); } catch (e) {} };
          if (target.open === false && typeof target.on === "function") target.on("open", go); else go();
        }
      });
    });
  }

  global.RoketStorage = {
    __roketStorage: true,
    version: "1.0.0",
    DB_NAME: DB_NAME,
    init: init,
    isIndexedDB: function () { return idbOK; },
    get: get, set: set, remove: remove,
    getProfile: getProfile, saveProfile: saveProfile,
    getCoins: getCoins, saveCoins: saveCoins,
    getUpgrades: getUpgrades, saveUpgrades: saveUpgrades,
    recordMatch: recordMatch, getMatchHistory: getMatchHistory,
    saveScore: saveScore, getRankings: getRankings, mergeRankings: mergeRankings,
    getConfig: getConfig, setConfig: setConfig,
    exportBundle: exportBundle, importBundle: importBundle,
    syncWithPeer: syncWithPeer,
    publicProfile: publicProfile
  };
  init();
})(typeof window !== "undefined" ? window : this);
