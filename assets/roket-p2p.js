/* ROCKET.DEV — ROKET P2P Engine (window.RoketP2P)
   PeerJS 1.5.4 + WebRTC DataChannel. Sem servidor de jogo: apenas signaling público do PeerJS.
   - Salas privadas por código de 5 caracteres:  roket-<gameId>-<CODE>
   - Matchmaking automático ("Jogar Online"):    roket-<gameId>-pub-1 .. roket-<gameId>-pub-8
   - Salas em malha (hub-and-spoke) p/ chat:     joinMeshRoom() com promoção automática de Host
   100% estático, funciona em qualquer página do site. */
(function (global) {
  "use strict";
  if (global.RoketP2P && global.RoketP2P.__roketP2P) return;

  var VERSION = "1.0.0";
  var PROTOCOL = 1;
  var PEERJS_URL = "https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js";
  var ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  var PUBLIC_SLOTS = 8;
  var DEFAULT_ICE = [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" }
  ];
  var INTERNAL = { "probe": 1, "room-status": 1, "hello": 1, "welcome": 1, "ping": 1, "pong": 1,
    "peer-joined": 1, "peer-left": 1, "host-closing": 1, "join-reject": 1 };

  /* ---------------- utilidades ---------------- */
  function now() { return Date.now(); }
  function randId(n) {
    var s = "", i;
    for (i = 0; i < (n || 8); i++) s += ALPHABET.charAt(Math.floor(Math.random() * ALPHABET.length));
    return s;
  }
  function normalizeGameId(g) {
    var s = String(g == null ? "game" : g).toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    return s || "game";
  }
  function generateCode(len) {
    len = len || 5;
    var out = "", i, buf = null;
    try { if (global.crypto && global.crypto.getRandomValues) { buf = new Uint32Array(len); global.crypto.getRandomValues(buf); } } catch (e) { buf = null; }
    for (i = 0; i < len; i++) out += ALPHABET.charAt((buf ? buf[i] : Math.floor(Math.random() * 4294967296)) % ALPHABET.length);
    return out;
  }
  function normalizeCode(code) {
    return String(code == null ? "" : code).toUpperCase().replace(/[^A-Z0-9]/g, "");
  }
  function privateId(gameId, code) { return "roket-" + normalizeGameId(gameId) + "-" + normalizeCode(code); }
  function publicSlotId(gameId, n) { return "roket-" + normalizeGameId(gameId) + "-pub-" + n; }
  function isOpen(conn) { return !!(conn && conn.open); }
  function safeSend(conn, msg) {
    if (!isOpen(conn)) return false;
    try { conn.send(msg); return true; } catch (e) { return false; }
  }
  function delay(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }

  /* ---------------- carregamento do PeerJS ---------------- */
  var peerLoadPromise = null;
  function ensurePeerJS(timeoutMs) {
    if (typeof global.Peer === "function") return Promise.resolve(global.Peer);
    if (peerLoadPromise) return peerLoadPromise;
    peerLoadPromise = new Promise(function (resolve, reject) {
      if (typeof document === "undefined") { reject(new Error("no-document")); return; }
      var done = false;
      var timer = setTimeout(function () { finish(new Error("peerjs-timeout")); }, timeoutMs || 15000);
      function finish(err) {
        if (done) return; done = true; clearTimeout(timer);
        if (!err && typeof global.Peer === "function") resolve(global.Peer);
        else { peerLoadPromise = null; reject(err || new Error("peerjs-unavailable")); }
      }
      var existing = document.querySelector('script[data-roket-peerjs],script[src*="peerjs"]');
      var s = existing;
      if (!s) {
        s = document.createElement("script");
        s.src = PEERJS_URL;
        s.async = true;
        s.setAttribute("data-roket-peerjs", "1");
      }
      s.addEventListener("load", function () { finish(null); });
      s.addEventListener("error", function () { finish(new Error("peerjs-load-failed")); });
      if (!existing) (document.head || document.documentElement).appendChild(s);
      else if (typeof global.Peer === "function") finish(null);
    });
    return peerLoadPromise;
  }

  /* Configuração global opcional: window.RV_P2P_CONFIG = {
       iceServers: [...],            // STUN/TURN extras (servidor TURN futuro)
       maxMessageBytes: 65536,       // limite por mensagem recebida
       rateLimit: { max: 240, windowMs: 5000 }  // mensagens por peer por janela
     } */
  function globalConfig() {
    var c = global.RV_P2P_CONFIG;
    return c && typeof c === "object" ? c : {};
  }
  function iceServers(opts) {
    var list = DEFAULT_ICE.slice(), g = globalConfig();
    [g.iceServers, opts && opts.iceServers].forEach(function (extra) {
      if (Array.isArray(extra)) extra.forEach(function (s) { if (s && s.urls) list.push(s); });
    });
    return list;
  }
  function buildPeerOptions(opts) {
    var base = { debug: 0, config: { iceServers: iceServers(opts) } };
    var pc = opts && opts.peerConfig;
    if (pc && typeof pc === "object") {
      for (var k in pc) if (Object.prototype.hasOwnProperty.call(pc, k)) base[k] = pc[k];
      if (!base.config || !base.config.iceServers) base.config = { iceServers: iceServers(opts) };
    }
    return base;
  }

  /* ---------- proteção contra mensagens maliciosas (tamanho + taxa) ---------- */
  var guardStats = { droppedSize: 0, droppedRate: 0, droppedInvalid: 0 };
  function msgBytes(msg) {
    if (typeof msg === "string") return msg.length;
    if (msg && typeof msg.byteLength === "number") return msg.byteLength;
    try { return JSON.stringify(msg).length; } catch (e) { return Infinity; }
  }
  function guardMessage(session, conn, msg) {
    var g = globalConfig(), so = (session && session.opts) || {};
    if (msg == null || (typeof msg !== "object" && typeof msg !== "string")) { guardStats.droppedInvalid++; return false; }
    var maxBytes = Number(so.maxMessageBytes || g.maxMessageBytes) || 65536;
    if (msgBytes(msg) > maxBytes) {
      guardStats.droppedSize++;
      if (session) session.emit("dropped", { reason: "too-large", from: conn && conn.peer });
      return false;
    }
    if (session && conn) {
      var rl = so.rateLimit || g.rateLimit || {};
      var max = Number(rl.max) || 240, win = Number(rl.windowMs) || 5000, t = now();
      var rates = session._rates || (session._rates = {});
      var r = rates[conn.peer];
      if (!r || t - r.start >= win) r = rates[conn.peer] = { start: t, count: 0, warned: false };
      r.count++;
      if (r.count > max) {
        guardStats.droppedRate++;
        if (!r.warned) { r.warned = true; session.emit("dropped", { reason: "rate-limit", from: conn.peer }); }
        return false;
      }
    }
    return true;
  }

  /* Cria um Peer e resolve quando abrir no servidor de signaling. */
  function createPeer(id, opts, timeoutMs) {
    return ensurePeerJS().then(function (Peer) {
      return new Promise(function (resolve, reject) {
        var peer, settled = false;
        try { peer = id ? new Peer(id, buildPeerOptions(opts)) : new Peer(buildPeerOptions(opts)); }
        catch (e) { reject(e); return; }
        var timer = setTimeout(function () {
          if (settled) return; settled = true;
          try { peer.destroy(); } catch (e) {}
          var err = new Error("signaling-timeout"); err.type = "timeout"; reject(err);
        }, timeoutMs || 12000);
        peer.on("open", function () {
          if (settled) return; settled = true; clearTimeout(timer); resolve(peer);
        });
        peer.on("error", function (err) {
          if (settled) return; settled = true; clearTimeout(timer);
          try { peer.destroy(); } catch (e) {}
          reject(err || new Error("peer-error"));
        });
      });
    });
  }

  function errType(err) { return (err && (err.type || err.message)) || "error"; }

  /* ---------------- Sessão ---------------- */
  function Session(kind, gameId, opts) {
    this.kind = kind;                 // 'private' | 'quick' | 'mesh'
    this.gameId = normalizeGameId(gameId);
    this.opts = opts || {};
    this.role = null;                 // 'host' | 'client'
    this.code = null;
    this.peerId = null;
    this.hostId = null;
    this.slot = null;
    this.peer = null;
    this.conns = {};                  // peerId -> DataConnection (host: clientes; cliente: host)
    this.members = {};                // peerId -> profile (host)
    this.profiles = {};               // peerId -> profile (todos, para mesh/chat)
    this.hostConn = null;
    this.status = "waiting";
    this.maxPeers = 1;
    this.seq = 0;
    this.latency = null;
    this.closed = false;
    this.connected = false;
    this.handlers = {};
    this.timers = [];
    this.lastSeen = {};
    this.reconnectAttempts = 0;
    this.profile = this.opts.profile || null;
    this.readyPromise = new Promise(function (res, rej) { this._resolve = res; this._reject = rej; }.bind(this));
    this.readyPromise.catch(function () {});
    sessions.push(this);
  }
  var sessions = [];
  var lastSession = null;

  Session.prototype.then = function (a, b) { return this.readyPromise.then(a, b); };
  Session.prototype.catch = function (b) { return this.readyPromise.catch(b); };

  Session.prototype.on = function (ev, cb) {
    if (typeof cb !== "function") return function () {};
    (this.handlers[ev] = this.handlers[ev] || []).push(cb);
    var self = this;
    return function () { self.off(ev, cb); };
  };
  Session.prototype.off = function (ev, cb) {
    var arr = this.handlers[ev]; if (!arr) return this;
    if (!cb) { this.handlers[ev] = []; return this; }
    this.handlers[ev] = arr.filter(function (f) { return f !== cb; });
    return this;
  };
  Session.prototype.emit = function (ev, data) {
    var arr = (this.handlers[ev] || []).slice(), i;
    for (i = 0; i < arr.length; i++) { try { arr[i](data, this); } catch (e) { setTimeout(function () { throw e; }, 0); } }
    if (ev !== "*") {
      var all = (this.handlers["*"] || []).slice();
      for (i = 0; i < all.length; i++) { try { all[i]({ event: ev, data: data }, this); } catch (e) {} }
    }
    return this;
  };
  Session.prototype._interval = function (fn, ms) { var t = setInterval(fn, ms); this.timers.push(t); return t; };
  Session.prototype._timeout = function (fn, ms) { var t = setTimeout(fn, ms); this.timers.push(t); return t; };

  Session.prototype.getPeers = function () {
    var out = [], self = this;
    Object.keys(this.conns).forEach(function (id) { if (isOpen(self.conns[id])) out.push(id); });
    return out;
  };
  Session.prototype.peerCount = function () { return this.getPeers().length; };
  Session.prototype.info = function () {
    return { code: this.code, peerId: this.peerId, hostId: this.hostId, role: this.role, slot: this.slot,
      kind: this.kind, gameId: this.gameId, status: this.status, peers: this.getPeers() };
  };

  Session.prototype._fail = function (err) {
    var e = err instanceof Error ? err : new Error(errType(err));
    e.peerType = errType(err);
    this.emit("error", e);
    if (!this.connected) { try { this._reject(e); } catch (x) {} }
    return e;
  };

  /* Liga o Peer desta sessão (após aberto) */
  Session.prototype._attachPeer = function (peer) {
    var self = this;
    this.peer = peer;
    this.peerId = peer.id;
    peer.on("error", function (err) {
      if (self.closed) return;
      var t = errType(err);
      if (t === "peer-unavailable") { self.emit("peer-unavailable", err); return; }
      if (t === "network" || t === "server-error" || t === "socket-error" || t === "socket-closed") {
        self.emit("status", { status: "signaling-lost", detail: t });
        self._timeout(function () { self._recoverSignaling(); }, 2500);
        return;
      }
      self.emit("error", err);
    });
    peer.on("disconnected", function () {
      if (self.closed) return;
      self.emit("status", { status: "signaling-disconnected" });
      self._timeout(function () { self._recoverSignaling(); }, 1500);
    });
    peer.on("connection", function (conn) { self._onIncoming(conn); });
    peer.on("close", function () { if (!self.closed) self.emit("status", { status: "peer-closed" }); });
  };

  Session.prototype._recoverSignaling = function () {
    if (this.closed || !this.peer) return;
    try { if (this.peer.disconnected && !this.peer.destroyed) this.peer.reconnect(); } catch (e) {}
  };

  /* ---------- HOST ---------- */
  Session.prototype._onIncoming = function (conn) {
    var self = this;
    if (this.closed || this.role !== "host") { try { conn.close(); } catch (e) {} return; }
    var accepted = false, decided = false;
    var joinTimer = setTimeout(function () {
      if (!decided) { decided = true; try { conn.close(); } catch (e) {} }
    }, 8000);

    conn.on("open", function () {
      if (self.closed) { try { conn.close(); } catch (e) {} }
    });
    conn.on("data", function (msg) {
      if (!guardMessage(self, conn, msg)) return;
      if (!msg || typeof msg !== "object") return;
      self.lastSeen[conn.peer] = now();
      if (!decided && (msg.type === "probe" || msg.type === "hello")) {
        decided = true; clearTimeout(joinTimer);
        var isProbe = msg.type === "probe";
        var full = self.peerCount() >= self.maxPeers;
        var busy = self.kind === "quick" && self.status !== "waiting";
        var meshBusy = self.kind === "mesh" && self.status === "full";
        if (full || busy || meshBusy || (isProbe && msg.join === false)) {
          safeSend(conn, { type: "room-status", status: (full || meshBusy) ? "full" : (busy ? self.status : self.status),
            joinable: !(full || busy || meshBusy), code: self.code, slot: self.slot, hostId: self.peerId });
          if (!(isProbe && msg.join === false) || full || busy) {
            setTimeout(function () { try { conn.close(); } catch (e) {} }, 400);
          } else {
            // sondagem sem intenção de entrar em sala livre: responde e fecha
            setTimeout(function () { try { conn.close(); } catch (e) {} }, 400);
          }
          if (!isProbe) safeSend(conn, { type: "join-reject", reason: full ? "full" : self.status });
          return;
        }
        accepted = true;
        self._acceptClient(conn, msg);
        return;
      }
      if (accepted) self._onData(conn, msg);
    });
    conn.on("close", function () { clearTimeout(joinTimer); if (accepted) self._onConnClose(conn); });
    conn.on("error", function () { clearTimeout(joinTimer); if (accepted) self._onConnClose(conn); });
  };

  Session.prototype._acceptClient = function (conn, hello) {
    var self = this;
    var id = conn.peer;
    if (this.conns[id] && this.conns[id] !== conn) { try { this.conns[id].close(); } catch (e) {} }
    this.conns[id] = conn;
    this.lastSeen[id] = now();
    if (hello && (hello.profile || hello.identity)) {
      var hp = hello.profile || hello.identity;
      if (hello.identity && typeof hp === "object") { hp = {}; for (var hk in hello.profile || {}) hp[hk] = hello.profile[hk]; for (var ik in hello.identity) if (hp[ik] == null || ik === "photoDataUrl" || ik === "avatarMode") hp[ik] = hello.identity[ik]; }
      this.members[id] = hp; this.profiles[id] = hp;
    }
    var list = this.getPeers().filter(function (p) { return p !== id; }).map(function (p) { return { peerId: p, profile: self.profiles[p] || null }; });
    safeSend(conn, { type: "welcome", hostId: this.peerId, code: this.code, slot: this.slot, status: this.status,
      kind: this.kind, profile: this.profile, identity: getLocalIdentity(), peers: list, v: PROTOCOL });
    safeSend(conn, { type: "room-status", status: this.status, joinable: true, code: this.code, slot: this.slot, hostId: this.peerId });
    if (this.kind === "mesh" || this.opts.announceJoins) {
      this._broadcastRaw({ type: "peer-joined", peerId: id, profile: this.profiles[id] || null }, id);
    }
    this.emit("peer-join", { peerId: id, profile: this.profiles[id] || null, identity: this.profiles[id] || null, peers: this.getPeers() });
    if (!this.connected) {
      this.connected = true;
    }
    if (this.kind === "quick" && !this._matched) {
      this._matched = true;
      if (this.opts.autoPlaying !== false) this.status = "playing";
      this.emit("matched", this.info());
    }
    if (this.kind === "private" && !this._readyEmitted) {
      // host privado fica "ready" ao abrir; nada extra
    }
    this._startHeartbeat();
  };

  Session.prototype._onConnClose = function (conn) {
    var id = conn.peer;
    if (this.conns[id] !== conn) return;
    delete this.conns[id];
    var prof = this.profiles[id] || null;
    if (this.role === "host") {
      delete this.members[id];
      if (this.kind === "mesh" || this.opts.announceJoins) this._broadcastRaw({ type: "peer-left", peerId: id });
      this.emit("peer-leave", { peerId: id, profile: prof, peers: this.getPeers() });
    } else {
      this.emit("peer-leave", { peerId: id, profile: prof });
      this._onHostLost();
    }
  };

  /* ---------- dados recebidos ---------- */
  Session.prototype._onData = function (conn, msg) {
    var self = this;
    if (!msg || typeof msg !== "object") return;
    var from = conn.peer;
    this.lastSeen[from] = now();
    switch (msg.type) {
      case "ping": safeSend(conn, { type: "pong", t: msg.t }); return;
      case "pong":
        if (typeof msg.t === "number") { this.latency = Math.max(0, now() - msg.t); this.emit("latency", this.latency); }
        return;
      case "room-status": this.emit("room-status", msg); return;
      case "peer-joined":
        if (this.role === "client") { this.profiles[msg.peerId] = msg.profile || null; this.emit("peer-join", { peerId: msg.peerId, profile: msg.profile || null }); }
        return;
      case "peer-left":
        if (this.role === "client") { delete this.profiles[msg.peerId]; this.emit("peer-leave", { peerId: msg.peerId }); }
        return;
      case "host-closing": this._hostClosing = true; return;
      case "hello": return;
      case "welcome": return;
    }
    var env = { type: msg.type, payload: msg.payload, data: msg.data, state: msg.state, from: from, ts: msg.ts, seq: msg.seq, raw: msg, conn: conn };
    if (this.role === "host" && msg.to && msg.to !== this.peerId) {
      // roteamento: host encaminha para o destinatário
      var target = this.conns[msg.to];
      if (target) { var fwd = {}; for (var k in msg) fwd[k] = msg[k]; fwd.from = from; safeSend(target, fwd); }
      return;
    }
    this.emit("data", env);
    if (msg.type === "input") this.emit("input", { data: msg.data, from: from, ts: msg.ts });
    else if (msg.type === "snapshot") this.emit("snapshot", { state: msg.state, seq: msg.seq, ts: msg.ts, from: from });
    else if (msg.type && !INTERNAL[msg.type]) this.emit(msg.type, env);

    // Host em malha: repassa mensagens dos clientes aos demais (hub-and-spoke)
    if (this.role === "host" && (this.kind === "mesh" || this.opts.relay) && !msg.to && !msg._relayed) {
      var copy = {}; for (var kk in msg) copy[kk] = msg[kk];
      copy.from = from; copy._relayed = true;
      this._broadcastRaw(copy, from);
    }
    void self;
  };

  Session.prototype._broadcastRaw = function (msg, exceptId) {
    var self = this, n = 0;
    Object.keys(this.conns).forEach(function (id) {
      if (id === exceptId) return;
      if (safeSend(self.conns[id], msg)) n++;
    });
    return n;
  };

  /* ---------- envio ---------- */
  Session.prototype.send = function (type, payload, targetPeerId) {
    var msg;
    if (type && typeof type === "object") { msg = {}; for (var k in type) msg[k] = type[k]; targetPeerId = payload || msg.to; }
    else { msg = { type: String(type), payload: payload }; }
    msg.ts = msg.ts || now();
    msg.from = this.peerId;
    if (targetPeerId) {
      if (this.role === "host") return safeSend(this.conns[targetPeerId], msg) ? 1 : 0;
      msg.to = targetPeerId; // host roteia
    }
    if (this.role === "host") return this._broadcastRaw(msg, null);
    return safeSend(this.hostConn, msg) ? 1 : 0;
  };
  Session.prototype.sendInput = function (data) {
    var msg = { type: "input", data: data, ts: now(), from: this.peerId };
    if (this.role === "host") return this._broadcastRaw(msg, null);
    return safeSend(this.hostConn, msg) ? 1 : 0;
  };
  Session.prototype.broadcastSnapshot = function (state) {
    var msg = { type: "snapshot", state: state, seq: ++this.seq, ts: now(), from: this.peerId };
    if (this.role === "host") return this._broadcastRaw(msg, null);
    return safeSend(this.hostConn, msg) ? 1 : 0; // cliente: envia ao host (relay se habilitado)
  };
  Session.prototype.setStatus = function (st) {
    if (st !== "waiting" && st !== "playing" && st !== "full") return this.status;
    this.status = st;
    this.emit("status", { status: st });
    return st;
  };
  Session.prototype.setProfile = function (p) { this.profile = p; };

  /* ---------- heartbeat ---------- */
  Session.prototype._startHeartbeat = function () {
    if (this._hbStarted) return;
    this._hbStarted = true;
    var self = this;
    var every = this.opts.heartbeatMs || 4000;
    var timeout = this.opts.heartbeatTimeoutMs || 12500;
    this._interval(function () {
      if (self.closed) return;
      var t = now();
      Object.keys(self.conns).forEach(function (id) {
        var c = self.conns[id];
        if (!isOpen(c)) return;
        safeSend(c, { type: "ping", t: t });
        if (self.lastSeen[id] && t - self.lastSeen[id] > timeout) {
          self.emit("status", { status: "peer-timeout", peerId: id });
          try { c.close(); } catch (e) {}
          self._onConnClose(c);
        }
      });
    }, every);
  };

  /* ---------- CLIENTE: conexão ao host ---------- */
  // Resolve quando receber "welcome"; rejeita com reason.
  function connectToHost(peer, hostId, hello, timeoutMs) {
    return new Promise(function (resolve, reject) {
      var conn, done = false, opened = false;
      var timer = setTimeout(function () { fail("timeout"); }, timeoutMs || 6000);
      function fail(reason, extra) {
        if (done) return; done = true; clearTimeout(timer);
        try { conn && conn.close(); } catch (e) {}
        var err = new Error(reason); err.reason = reason; err.extra = extra; err.opened = opened; reject(err);
      }
      function ok(welcome) {
        if (done) return; done = true; clearTimeout(timer); resolve({ conn: conn, welcome: welcome });
      }
      try { conn = peer.connect(hostId, { reliable: true, serialization: "json" }); }
      catch (e) { fail("connect-failed"); return; }
      if (!conn) { fail("connect-failed"); return; }
      conn.on("open", function () { opened = true; safeSend(conn, hello); });
      conn.on("data", function (msg) {
        if (!msg || typeof msg !== "object") return;
        if (msg.type === "welcome") ok(msg);
        else if (msg.type === "join-reject") fail("rejected", msg);
        else if (msg.type === "room-status" && msg.joinable === false) fail(msg.status || "busy", msg);
      });
      conn.on("close", function () { fail("closed"); });
      conn.on("error", function (e) { fail("error", e); });
      conn._roketFail = fail;
    });
  }

  Session.prototype._becomeClient = function (peer, res, hostId) {
    var self = this;
    this.role = "client";
    this._attachPeer(peer);
    this.hostId = hostId;
    this.hostConn = res.conn;
    this.conns[hostId] = res.conn;
    this.lastSeen[hostId] = now();
    var w = res.welcome || {};
    if (w.code) this.code = w.code;
    if (w.slot) this.slot = w.slot;
    if (w.profile || w.identity) { var wp = w.identity || w.profile; this.profiles[hostId] = wp; }
    (w.peers || []).forEach(function (p) { if (p && p.peerId) self.profiles[p.peerId] = p.profile || null; });
    res.conn.on("data", function (msg) { if (!guardMessage(self, res.conn, msg)) return; self._onData(res.conn, msg); });
    res.conn.on("close", function () { self._onConnClose(res.conn); });
    res.conn.on("error", function () { self._onConnClose(res.conn); });
    this._startHeartbeat();
    if (!this.connected) {
      this.connected = true;
      var info = this.info();
      this.emit("open", info); this.emit("connected", info); this.emit("ready", info);
      if (this.kind === "quick") { this._matched = true; this.emit("matched", info); }
      try { this._resolve(this); } catch (e) {}
    } else {
      this.emit("reconnected", this.info());
    }
    this.emit("peer-join", { peerId: hostId, profile: this.profiles[hostId] || null, identity: this.profiles[hostId] || null });
  };

  Session.prototype._onHostLost = function () {
    var self = this;
    if (this.closed || this.role !== "client") return;
    this.hostConn = null;
    this.emit("status", { status: "host-lost" });
    if (this.kind === "mesh") { this._meshRejoin(); return; }
    if (this.opts.reconnect === false || this._hostClosing) { this.emit("disconnected", this.info()); return; }
    var max = this.opts.maxReconnect == null ? 4 : this.opts.maxReconnect;
    if (this.reconnectAttempts >= max) { this.emit("disconnected", this.info()); return; }
    this.reconnectAttempts++;
    this.emit("status", { status: "reconnecting", attempt: this.reconnectAttempts });
    this._timeout(function () {
      if (self.closed || self.hostConn) return;
      self._recoverSignaling();
      connectToHost(self.peer, self.hostId, { type: "hello", identity: getLocalIdentity(), profile: self.profile, version: PROTOCOL, reconnect: true }, 6000)
        .then(function (res) { if (self.closed) { try { res.conn.close(); } catch (e) {} return; } self.reconnectAttempts = 0; self._becomeClient(self.peer, res, self.hostId); })
        .catch(function () { self._onHostLost(); });
    }, 1200 * this.reconnectAttempts);
  };

  /* ---------- tornar-se HOST ---------- */
  Session.prototype._becomeHost = function (peer, idInfo) {
    this.role = "host";
    this._attachPeer(peer);
    this.hostId = peer.id;
    if (idInfo) { if (idInfo.code) this.code = idInfo.code; if (idInfo.slot) this.slot = idInfo.slot; }
    this.status = "waiting";
    this._startHeartbeat();
    if (!this.connected) {
      this.connected = true;
      var info = this.info();
      this.emit("open", info); this.emit("ready", info);
      try { this._resolve(this); } catch (e) {}
    } else {
      this.emit("promoted", this.info());
    }
  };

  /* ---------- MESH: reentrada / promoção ---------- */
  Session.prototype._meshRejoin = function () {
    var self = this;
    if (this.closed || this._rejoining) return;
    this._rejoining = true;
    var wasHost = this.role === "host";
    // limpa conexões antigas
    Object.keys(this.conns).forEach(function (id) { try { self.conns[id].close(); } catch (e) {} });
    this.conns = {}; this.hostConn = null;
    try { if (this.peer && !this.peer.destroyed) this.peer.destroy(); } catch (e) {}
    this.peer = null;
    this.emit("status", { status: "mesh-rejoin" });
    var wait = wasHost ? 0 : 300 + Math.floor(Math.random() * 1500);
    this._timeout(function () {
      self._meshAttempts = 0;
      self._meshConnect(function () { self._rejoining = false; }, true);
    }, wait);
  };

  Session.prototype._meshConnect = function (done, isRejoin) {
    var self = this;
    if (this.closed) return;
    var slots = this._meshSlots;
    var i = 0;
    var probeTimeout = this.opts.probeTimeoutMs || 3500;

    function trySlot() {
      if (self.closed) return;
      if (i >= slots.length) {
        // nenhum slot livre nem host: tenta de novo mais tarde
        self._meshAttempts = (self._meshAttempts || 0) + 1;
        if (self._meshAttempts > 6) { self.emit("offline", { reason: "no-slot" }); if (done) done(); return; }
        self._timeout(function () { i = 0; trySlot(); }, 2000 + Math.random() * 2000);
        return;
      }
      var slotId = slots[i++];
      createPeer(null, self.opts).then(function (peer) {
        if (self.closed) { try { peer.destroy(); } catch (e) {} return; }
        var unavailable = false;
        var onErr = function (err) { if (errType(err) === "peer-unavailable") unavailable = true; };
        peer.on("error", onErr);
        connectToHost(peer, slotId, { type: "hello", identity: getLocalIdentity(), profile: self.profile, version: PROTOCOL, mesh: true }, probeTimeout)
          .then(function (res) {
            peer.off && peer.off("error", onErr);
            if (self.closed) { try { peer.destroy(); } catch (e) {} return; }
            self.slot = slotId; self.code = null;
            self._becomeClient(peer, res, slotId);
            if (done) done();
          })
          .catch(function (err) {
            try { peer.destroy(); } catch (e) {}
            if (self.closed) return;
            var free = unavailable || (err && err.reason === "timeout" && !err.opened);
            if (err && (err.reason === "full")) { trySlot(); return; }
            if (!free && err && err.opened) { trySlot(); return; }
            // slot livre: tenta assumir como Host
            createPeer(slotId, self.opts).then(function (hp) {
              if (self.closed) { try { hp.destroy(); } catch (e) {} return; }
              self.slot = slotId;
              self.maxPeers = self.opts.maxPeers || 16;
              self._becomeHost(hp, { slot: slotId });
              if (isRejoin) self.emit("status", { status: "mesh-host" });
              if (done) done();
            }).catch(function (herr) {
              if (errType(herr) === "unavailable-id") {
                // corrida: outro peer virou host; entra como cliente nesse slot
                createPeer(null, self.opts).then(function (cp) {
                  connectToHost(cp, slotId, { type: "hello", identity: getLocalIdentity(), profile: self.profile, version: PROTOCOL, mesh: true }, probeTimeout)
                    .then(function (res) { if (self.closed) { try { cp.destroy(); } catch (e) {} return; } self.slot = slotId; self._becomeClient(cp, res, slotId); if (done) done(); })
                    .catch(function () { try { cp.destroy(); } catch (e) {} trySlot(); });
                }).catch(function () { trySlot(); });
                return;
              }
              if (/network|server|socket|timeout/.test(errType(herr))) { self.emit("offline", { reason: errType(herr) }); if (done) done(); return; }
              trySlot();
            });
          });
      }).catch(function (err) {
        self._fail(err); self.emit("offline", { reason: errType(err) }); if (done) done();
      });
    }
    trySlot();
  };

  /* ---------- fechamento ---------- */
  Session.prototype.close = function () {
    if (this.closed) return;
    this.closed = true;
    var self = this;
    this.timers.forEach(function (t) { clearInterval(t); clearTimeout(t); });
    this.timers = [];
    if (this.role === "host") this._broadcastRaw({ type: "host-closing" });
    Object.keys(this.conns).forEach(function (id) { try { self.conns[id].close(); } catch (e) {} });
    this.conns = {};
    try { if (this.peer && !this.peer.destroyed) this.peer.destroy(); } catch (e) {}
    this.emit("close", this.info());
    var idx = sessions.indexOf(this); if (idx >= 0) sessions.splice(idx, 1);
    if (lastSession === this) lastSession = sessions[sessions.length - 1] || null;
  };


  /* ---------------- acesso de membros (PVP online) ---------------- */
  var PAID_TIERS = { apoiador: 1, membro: 1, fundador: 1 };
  var GATE_ID = "roket-member-gate";
  function readProfileRaw() {
    try { var v = global.localStorage.getItem("rocketverso_profile"); return v ? JSON.parse(v) : null; } catch (e) { return null; }
  }
  function keyTier(k) {
    k = String(k || "").trim().toUpperCase().replace(/[^A-Z0-9-]/g, "");
    if (!k || k === "RK-DEMO-0001") return null;
    var m = k.match(/^RK-([A-Z0-9]{4})-([A-Z0-9]{4})$/);
    if (!m) return null;
    var p1 = m[1];
    if (p1.slice(0, 3) === "FND" || /^F0/.test(p1)) return "fundador";
    if (p1.slice(0, 3) === "APO") return "apoiador";
    return "membro";
  }
  /* Membro = perfil com plano pago (apoiador/membro/fundador) ou chave de relíquia ativa. */
  function isMember() {
    var p = readProfileRaw();
    if (!p || typeof p !== "object") return false;
    if (PAID_TIERS[String(p.tier || "").toLowerCase()]) return true;
    if (p.member === true || p.isMember === true) return true;
    var kt = keyTier(p.key);
    return !!(kt && PAID_TIERS[kt]);
  }
  function siteRootPrefix() {
    var p = (global.location && global.location.pathname) || "";
    return (p.indexOf("/games/") >= 0 || p.indexOf("/apps/") >= 0) ? "../../index.html" : "";
  }
  function gateLang(opts) {
    if (opts && (opts.lang === "pt" || opts.lang === "en")) return opts.lang;
    try { return global.localStorage.getItem("roket_lang") === "en" ? "en" : "pt"; } catch (e) { return "pt"; }
  }
  function escHtml(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  /* showMemberGate(containerOrOpts)
     - sem argumento: modal sobre a página
     - elemento ou seletor: renderiza o aviso dentro do container
     - objeto: { container, lang, solo: false para ocultar, onSolo: fn, soloHref, onClose }
     Retorna o elemento do aviso. */
  function showMemberGate(containerOrOpts) {
    if (typeof document === "undefined") return null;
    var opts = {}, container = null;
    if (containerOrOpts && containerOrOpts.nodeType === 1) container = containerOrOpts;
    else if (typeof containerOrOpts === "string") container = document.querySelector(containerOrOpts);
    else if (containerOrOpts && typeof containerOrOpts === "object") {
      opts = containerOrOpts;
      if (opts.container) container = typeof opts.container === "string" ? document.querySelector(opts.container) : opts.container;
    }
    var pt = gateLang(opts) === "pt";
    var old = document.getElementById(GATE_ID);
    if (old && old.parentNode) old.parentNode.removeChild(old);
    if (!document.getElementById(GATE_ID + "-style")) {
      var st = document.createElement("style");
      st.id = GATE_ID + "-style";
      st.textContent = ".roket-gate-overlay{position:fixed;inset:0;z-index:99999;background:rgba(5,8,15,.78);display:flex;align-items:center;justify-content:center;padding:16px}"
        + ".roket-gate-box{max-width:460px;width:100%;background:#0E1422;border:1px solid #FBBF24;border-radius:18px;padding:22px 20px;color:#EEF2F8;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;box-shadow:0 24px 60px rgba(0,0,0,.6);text-align:center;position:relative}"
        + ".roket-gate-inline{margin:12px 0}"
        + ".roket-gate-box h3{margin:6px 0 10px;font-size:18px;color:#FBBF24}"
        + ".roket-gate-box p{margin:0 0 16px;font-size:14.5px;line-height:1.5;color:#E2E8F0}"
        + ".roket-gate-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:center}"
        + ".roket-gate-btn{display:inline-flex;align-items:center;justify-content:center;padding:10px 16px;border-radius:12px;border:0;background:linear-gradient(135deg,#F97316,#FBBF24);color:#0B0E17;font-weight:800;font-size:13.5px;cursor:pointer;text-decoration:none}"
        + ".roket-gate-btn.ghost{background:#182238;color:#EEF2F8;border:1px solid #24304A}"
        + ".roket-gate-x{position:absolute;top:8px;right:10px;background:none;border:0;color:#94A3B8;font-size:20px;cursor:pointer}";
      (document.head || document.documentElement).appendChild(st);
    }
    var wrap = document.createElement("div");
    wrap.id = GATE_ID;
    wrap.className = container ? "roket-gate-inline" : "roket-gate-overlay";
    var showSolo = opts.solo !== false;
    var soloHref = opts.soloHref || "";
    wrap.innerHTML = '<div class="roket-gate-box" role="dialog" aria-modal="' + (container ? "false" : "true") + '" aria-labelledby="roket-gate-title">'
      + '<button type="button" class="roket-gate-x" aria-label="' + (pt ? "Fechar" : "Close") + '">×</button>'
      + '<div style="font-size:30px" aria-hidden="true">🔒</div>'
      + '<h3 id="roket-gate-title">' + (pt ? "Exclusivo para membros" : "Members only") + '</h3>'
      + '<p>' + escHtml(pt
        ? "Modo PVP online e jogos completos são exclusivos para membros — Torne-se um membro e divirta-se com seus amigos no ROCKET.VERSO"
        : "Online PVP mode and full games are exclusive to members — Become a member and have fun with your friends in ROCKET.VERSO") + '</p>'
      + '<div class="roket-gate-actions">'
      + '<a class="roket-gate-btn" data-gate-join href="' + escHtml(opts.joinHref || (siteRootPrefix() + "#/apoiar")) + '">⭐ ' + (pt ? "Torne-se membro" : "Become a member") + '</a>'
      + (showSolo ? (soloHref
          ? '<a class="roket-gate-btn ghost" data-gate-solo href="' + escHtml(soloHref) + '">🎮 ' + (pt ? "Testar solo / demo" : "Try solo / demo") + '</a>'
          : '<button type="button" class="roket-gate-btn ghost" data-gate-solo>🎮 ' + (pt ? "Testar solo / demo" : "Try solo / demo") + '</button>') : "")
      + '</div></div>';
    function close() { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); if (typeof opts.onClose === "function") try { opts.onClose(); } catch (e) {} }
    wrap.querySelector(".roket-gate-x").onclick = close;
    if (!container) wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    var soloBtn = wrap.querySelector("[data-gate-solo]");
    if (soloBtn) soloBtn.addEventListener("click", function () {
      if (typeof opts.onSolo === "function") { try { opts.onSolo(); } catch (e) {} }
      try { global.dispatchEvent(new CustomEvent("roket:member-gate-solo")); } catch (e) {}
      close();
    });
    wrap.querySelector("[data-gate-join]").addEventListener("click", function () { if (!container) setTimeout(close, 50); });
    (container || document.body).appendChild(wrap);
    wrap.close = close;
    return wrap;
  }

  /* Identidade local pública (inclui foto opcional) para handshake P2P, chat e jogos PVP. */
  function getLocalIdentity() {
    var p = readProfileRaw() || {};
    var up = {};
    try { up = JSON.parse(global.localStorage.getItem("rocketverso_upgrades") || "{}") || {}; } catch (e) { up = {}; }
    var photo = String(p.photoDataUrl || "");
    if (!/^data:image\/(jpeg|jpg|png|webp);base64,/.test(photo) || photo.length >= 60000) photo = "";
    return {
      name: p.name || "", serial: p.serial || "", tier: p.tier || "viajante", rank: p.rank || "",
      element: p.element || "eter", seed: p.avatarSeed || p.key || ((p.name || "") + ":" + (p.serial || "")),
      avatarMode: (p.avatarMode === "photo" && photo) ? "photo" : "svg",
      photoDataUrl: photo,
      badges: Array.isArray(up.badges) ? up.badges.slice(0, 12) : []
    };
  }

  function gated(opts) {
    opts = opts || {};
    if (opts.bypassMemberGate === true || opts.membersOnly === false) return false;
    return !isMember();
  }
  function gatedSession(kind, gameId, opts) {
    opts = opts || {};
    var s = new Session(kind, gameId, opts);
    s.gated = true;
    remember(s);
    setTimeout(function () {
      if (s.closed) return;
      if (opts.showGate !== false) { try { showMemberGate(opts.gate || {}); } catch (e) {} }
      var err = new Error("members-only"); err.reason = "members-only";
      s.emit("member-gate", { reason: "members-only" });
      s._fail(err);
    }, 0);
    return s;
  }

  /* ---------------- API pública ---------------- */
  function remember(s) { lastSession = s; return s; }

  function createPrivateRoom(gameId, opts) {
    opts = opts || {};
    if (gated(opts)) return gatedSession("private", gameId, opts);
    var s = new Session("private", gameId, opts);
    s.maxPeers = Math.max(1, opts.maxPeers || 1);
    remember(s);
    var attempts = 0;
    function attempt(code) {
      attempts++;
      var id = privateId(s.gameId, code);
      createPeer(id, opts).then(function (peer) {
        if (s.closed) { try { peer.destroy(); } catch (e) {} return; }
        s._becomeHost(peer, { code: code });
      }).catch(function (err) {
        if (s.closed) return;
        if (errType(err) === "unavailable-id" && !opts.code && attempts < 6) { attempt(generateCode()); return; }
        s._fail(errType(err) === "unavailable-id" ? new Error("code-in-use") : err);
        if (/network|server|socket|timeout|peerjs/.test(errType(err))) s.emit("offline", { reason: errType(err) });
      });
    }
    attempt(opts.code ? normalizeCode(opts.code) : generateCode());
    return s;
  }

  function joinPrivateRoom(gameId, code, opts) {
    opts = opts || {};
    if (gated(opts)) return gatedSession("private", gameId, opts);
    var s = new Session("private", gameId, opts);
    s.code = normalizeCode(code);
    s.maxPeers = Math.max(1, opts.maxPeers || 1);
    remember(s);
    var hostId = privateId(s.gameId, s.code);
    createPeer(null, opts).then(function (peer) {
      if (s.closed) { try { peer.destroy(); } catch (e) {} return; }
      var unavailable = false;
      peer.on("error", function (err) { if (errType(err) === "peer-unavailable") unavailable = true; });
      connectToHost(peer, hostId, { type: "hello", identity: getLocalIdentity(), profile: opts.profile || null, version: PROTOCOL }, opts.timeoutMs || 10000)
        .then(function (res) {
          if (s.closed) { try { peer.destroy(); } catch (e) {} return; }
          s._becomeClient(peer, res, hostId);
        })
        .catch(function (err) {
          try { peer.destroy(); } catch (e) {}
          if (s.closed) return;
          var reason = unavailable ? "room-not-found" : (err && err.reason) || errType(err);
          var e = new Error(reason); e.reason = reason; s._fail(e);
        });
    }).catch(function (err) { s._fail(err); s.emit("offline", { reason: errType(err) }); });
    return s;
  }

  function quickMatch(gameId, opts) {
    opts = opts || {};
    if (gated(opts)) return gatedSession("quick", gameId, opts);
    var s = new Session("quick", gameId, opts);
    s.maxPeers = Math.max(1, opts.maxPeers || 1);
    remember(s);
    var slots = Math.max(1, Math.min(PUBLIC_SLOTS, opts.slots || PUBLIC_SLOTS));
    var probeTimeout = Math.max(800, opts.probeTimeoutMs || 1600);
    var rounds = 0;

    function hostSlot(peer, slotList, idx, candidates) {
      if (s.closed) { try { peer.destroy(); } catch (e) {} return; }
      if (idx >= slotList.length) {
        try { peer.destroy(); } catch (e) {}
        // todos ocupados: nova rodada de sondagem
        if (++rounds < (opts.maxRounds || 4)) { s.emit("status", { status: "searching", round: rounds }); delay(800).then(probeRound); }
        else { var e = new Error("no-slot-available"); s._fail(e); }
        return;
      }
      var n = slotList[idx];
      var slotId = publicSlotId(s.gameId, n);
      // reivindica o slot registrando o ID no signaling
      createPeer(slotId, opts).then(function (hp) {
        try { peer.destroy(); } catch (e) {}
        if (s.closed) { try { hp.destroy(); } catch (e) {} return; }
        s.slot = n;
        s._becomeHost(hp, { slot: n });
        s.emit("status", { status: "waiting", slot: n });
      }).catch(function (err) {
        if (errType(err) === "unavailable-id") {
          // corrida perdida: alguém assumiu o slot; tenta entrar como cliente
          connectToHost(peer, slotId, { type: "hello", identity: getLocalIdentity(), profile: opts.profile || null, version: PROTOCOL }, probeTimeout + 1500)
            .then(function (res) { if (s.closed) { try { peer.destroy(); } catch (e) {} return; } s.slot = n; s._becomeClient(peer, res, slotId); })
            .catch(function () { hostSlot(peer, slotList, idx + 1, candidates); });
          return;
        }
        try { peer.destroy(); } catch (e) {}
        s._fail(err); s.emit("offline", { reason: errType(err) });
      });
    }

    function probeRound() {
      if (s.closed) return;
      s.emit("status", { status: "searching" });
      createPeer(null, opts).then(function (peer) {
        if (s.closed) { try { peer.destroy(); } catch (e) {} return; }
        var free = [], unknown = [];
        var i = 1;
        function next() {
          if (s.closed) { try { peer.destroy(); } catch (e) {} return; }
          if (i > slots) {
            var candidates = free.concat(unknown);
            if (!candidates.length) {
              try { peer.destroy(); } catch (e) {}
              if (++rounds < (opts.maxRounds || 4)) { s.emit("status", { status: "all-busy", round: rounds }); delay(1500).then(probeRound); }
              else s._fail(new Error("no-slot-available"));
              return;
            }
            hostSlot(peer, candidates, 0);
            return;
          }
          var n = i++;
          var slotId = publicSlotId(s.gameId, n);
          probeSlot(peer, slotId, probeTimeout, opts).then(function (r) {
            if (r.state === "waiting") {
              if (s.closed) { try { peer.destroy(); } catch (e) {} return; }
              s.slot = n;
              s._becomeClient(peer, { conn: r.conn, welcome: r.welcome }, slotId);
            } else if (r.state === "free") { free.push(n); next(); }
            else if (r.state === "unknown") { unknown.push(n); next(); }
            else next(); // busy / full / playing
          });
        }
        next();
      }).catch(function (err) { s._fail(err); s.emit("offline", { reason: errType(err) }); });
    }
    probeRound();
    return s;
  }

  /* Sonda um slot público.
     Resultado: { state: 'waiting'|'busy'|'free'|'unknown', conn, welcome } */
  function probeSlot(peer, slotId, timeoutMs, opts) {
    return new Promise(function (resolve) {
      var conn, done = false, opened = false, unavailable = false, roomStatus = null;
      var timer = setTimeout(function () { finish(opened ? "unknown" : (unavailable ? "free" : "unknown")); }, timeoutMs);
      function onErr(err) {
        if (errType(err) === "peer-unavailable") {
          var msg = String((err && err.message) || "");
          if (!msg || msg.indexOf(slotId) >= 0) { unavailable = true; finish("free"); }
        }
      }
      function finish(state, welcome) {
        if (done) return; done = true; clearTimeout(timer);
        try { peer.off ? peer.off("error", onErr) : peer.removeListener && peer.removeListener("error", onErr); } catch (e) {}
        if (state !== "waiting") { try { conn && conn.close(); } catch (e) {} }
        resolve({ state: state, conn: conn, welcome: welcome || null, roomStatus: roomStatus });
      }
      peer.on("error", onErr);
      try { conn = peer.connect(slotId, { reliable: true, serialization: "json" }); } catch (e) { finish("unknown"); return; }
      if (!conn) { finish("unknown"); return; }
      conn.on("open", function () {
        opened = true;
        safeSend(conn, { type: "probe", join: true, identity: getLocalIdentity(), profile: (opts && opts.profile) || null, version: PROTOCOL });
      });
      conn.on("data", function (msg) {
        if (!msg || typeof msg !== "object") return;
        if (msg.type === "room-status") {
          roomStatus = msg;
          if (msg.joinable === false || msg.status !== "waiting") finish(msg.status === "waiting" ? "busy" : (msg.status || "busy"));
          return;
        }
        if (msg.type === "welcome") {
          // remove listeners temporários; a sessão assume a conexão
          try { conn.off ? conn.off("data") : null; } catch (e) {}
          finish("waiting", msg);
        }
        if (msg.type === "join-reject") finish("busy");
      });
      conn.on("close", function () { finish(unavailable ? "free" : (opened ? "busy" : "unknown")); });
      conn.on("error", function () { finish("unknown"); });
    });
  }

  /* Sala em malha (hub-and-spoke) com promoção automática.
     roomId: ex. "chat-hub" -> slots roket-chat-hub-1..N (padrão N=4) */
  function joinMeshRoom(roomId, opts) {
    opts = opts || {};
    var s = new Session("mesh", roomId, opts);
    s.maxPeers = Math.max(1, opts.maxPeers || 16);
    remember(s);
    var base = normalizeGameId(roomId);
    var n = Math.max(1, Math.min(16, opts.slots || 4));
    s._meshSlots = [];
    for (var i = 1; i <= n; i++) s._meshSlots.push("roket-" + base + "-" + i);
    s._meshConnect(null, false);
    return s;
  }

  function delegate(name) {
    return function () { if (!lastSession) return undefined; return lastSession[name].apply(lastSession, arguments); };
  }

  var api = {
    __roketP2P: true,
    version: VERSION,
    protocol: PROTOCOL,
    ALPHABET: ALPHABET,
    PEERJS_URL: PEERJS_URL,
    ensurePeerJS: ensurePeerJS,
    generateCode: generateCode,
    normalizeCode: normalizeCode,
    normalizeGameId: normalizeGameId,
    privateId: privateId,
    publicSlotId: publicSlotId,
    createPrivateRoom: createPrivateRoom,
    joinPrivateRoom: joinPrivateRoom,
    quickMatch: quickMatch,
    joinMeshRoom: joinMeshRoom,
    getConfig: globalConfig,
    getIceServers: function (opts) { return iceServers(opts); },
    getGuardStats: function () { return { droppedSize: guardStats.droppedSize, droppedRate: guardStats.droppedRate, droppedInvalid: guardStats.droppedInvalid }; },
    Session: Session,
    getSession: function () { return lastSession; },
    getSessions: function () { return sessions.slice(); },
    isSupported: function () { return typeof global.RTCPeerConnection === "function"; },
    isMember: isMember,
    getLocalIdentity: getLocalIdentity,
    showMemberGate: showMemberGate,
    hideMemberGate: function () { var g = typeof document !== "undefined" && document.getElementById(GATE_ID); if (g && g.parentNode) g.parentNode.removeChild(g); },
    send: delegate("send"),
    sendInput: delegate("sendInput"),
    broadcastSnapshot: delegate("broadcastSnapshot"),
    setStatus: delegate("setStatus"),
    on: delegate("on"),
    off: delegate("off"),
    close: function () { sessions.slice().forEach(function (s) { s.close(); }); }
  };
  global.RoketP2P = api;
  try { if (typeof global.addEventListener === "function") global.addEventListener("pagehide", function () { api.close(); }); } catch (e) {}
})(typeof window !== "undefined" ? window : this);
