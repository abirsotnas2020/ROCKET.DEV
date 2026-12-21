/* ROKET OS Mobile — interface (ROCKET.DEV). 100% offline, dados em localStorage. */
(function () {
  'use strict';
  var C = window.RoketCore;
  var EDITION = document.body.getAttribute('data-edition') === 'pro' ? 'pro' : 'free';
  var PRO = EDITION === 'pro';
  var KEY = 'roket-os-mobile-' + EDITION + '-v1';
  var SITE = C.SITE_URL;
  var $ = function (id) { return document.getElementById(id); };
  var state = load();
  var draft = null;      // OS em edição (cópia) ou nova
  var editingId = null;  // id se editando
  var filterStatus = 'Todas';
  var receiptId = null;

  function load() {
    try { var raw = localStorage.getItem(KEY); if (raw) { var s = JSON.parse(raw); if (s && Array.isArray(s.orders)) { var d = C.defaultState(EDITION); d.orders = s.orders; d.seq = s.seq || 1; d.company = Object.assign(d.company, s.company || {}); return d; } } } catch (e) {}
    return C.defaultState(EDITION);
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); return true; }
    catch (e) { toast('Não foi possível salvar: armazenamento cheio. Remova fotos antigas ou faça um backup.'); return false; }
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var toastT;
  function toast(msg) { var t = $('toast'); t.textContent = msg; t.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(function () { t.style.display = 'none'; }, 2800); }
  function upgrade(msg) { $('upgradeMsg').textContent = msg || 'Este recurso faz parte da versão completa.'; $('upgradeModal').classList.add('on'); }
  $('upgradeClose').onclick = function () { $('upgradeModal').classList.remove('on'); };
  $('upgradeModal').addEventListener('click', function (e) { if (e.target === this) this.classList.remove('on'); });

  function lockBar(text) {
    return '<div class="lockbar" data-testid="lock"><span>🔒 ' + esc(text) + '</span><button type="button" class="sky" data-upgrade="1">Ver versão completa</button></div>';
  }
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-upgrade]'); if (b) upgrade(b.getAttribute('data-msg') || 'Este recurso faz parte da versão completa em ROCKET.DEV.'); });

  function stClass(st) { return 'st st-' + (st === 'Em Andamento' ? 'Em' : st === 'Aguardando Peça' ? 'Aguardando' : st); }

  // ---------- Navegação ----------
  function show(view) {
    document.querySelectorAll('.view').forEach(function (v) { v.classList.toggle('on', v.id === 'view-' + view); });
    document.querySelectorAll('nav.bottom button').forEach(function (b) { var g = b.getAttribute('data-go'); b.classList.toggle('on', g === view || (view === 'form' && g === 'new' && !editingId) || (view === 'receipt' && g === 'list')); });
    window.scrollTo(0, 0);
  }
  document.querySelectorAll('nav.bottom button').forEach(function (b) {
    b.onclick = function () {
      var g = b.getAttribute('data-go');
      if (g === 'new') return newOrder();
      if (g === 'list') renderList();
      if (g === 'panel') renderPanel();
      if (g === 'more') renderMore();
      show(g);
    };
  });

  // ---------- Lista ----------
  function renderChips() {
    var all = ['Todas'].concat(C.STATUSES);
    $('chips').innerHTML = all.map(function (s) { return '<button type="button" class="chip' + (s === filterStatus ? ' on' : '') + '" data-st="' + esc(s) + '">' + esc(s) + '</button>'; }).join('');
  }
  $('chips').addEventListener('click', function (e) { var b = e.target.closest('.chip'); if (!b) return; filterStatus = b.getAttribute('data-st'); renderList(); });
  $('q').addEventListener('input', renderList);

  function renderList() {
    renderChips();
    var items = C.filterOrders(state.orders, $('q').value, filterStatus).slice().sort(function (a, b) { return b.number.localeCompare(a.number); });
    if (!state.orders.length) $('list').innerHTML = '<div class="empty" data-testid="empty">Nenhuma OS ainda.<br>Toque em <b>Nova OS</b> para começar.' + (PRO ? '<br><br>Ou carregue dados de demonstração em <b>Mais</b>.' : '') + '</div>';
    else if (!items.length) $('list').innerHTML = '<div class="empty">Nenhuma OS encontrada.</div>';
    else $('list').innerHTML = items.map(function (o) {
      var cs = C.checklistSummary(o.checklist), t = C.calcTotals(o);
      var eq = [o.equipment, o.model].filter(Boolean).join(' · ');
      return '<button type="button" class="os" data-id="' + o.id + '" data-testid="os-item"><div class="top"><span class="num">' + esc(o.number) + (o.demo ? '<span class="demo-tag">EXEMPLO</span>' : '') + '</span><span class="' + stClass(o.status) + '">' + esc(o.status) + '</span></div>' +
        '<div class="cli">' + esc(o.client) + '</div><div class="meta">' + esc(eq || 'Sem equipamento') + ' · ' + esc(C.fmtDate(o.createdAt)) + '</div>' +
        '<div class="meta">Checklist: ' + esc(cs.text) + (PRO && t.total ? ' · Total ' + esc(t.totalBRL) : '') + '</div></button>';
    }).join('');
    $('freeCount').textContent = PRO ? state.orders.length + ' OS cadastrada(s)' : 'Amostra gratuita: ' + state.orders.length + ' de ' + C.FREE_LIMITS.maxOS + ' OS utilizadas';
  }
  $('list').addEventListener('click', function (e) { var b = e.target.closest('.os'); if (b) openOrder(b.getAttribute('data-id')); });

  // ---------- Formulário ----------
  function fillStatus(sel) { $('f_status').innerHTML = C.STATUSES.map(function (s) { return '<option' + (s === sel ? ' selected' : '') + '>' + esc(s) + '</option>'; }).join(''); }

  function newOrder() {
    if (!PRO && state.orders.length >= C.FREE_LIMITS.maxOS) { renderList(); show('list'); upgrade('A amostra gratuita permite até ' + C.FREE_LIMITS.maxOS + ' ordens de serviço. Libere OS ilimitadas na versão completa em ROCKET.DEV.'); return; }
    editingId = null;
    draft = { client: '', phone: '', address: '', equipment: '', model: '', serial: '', defect: '', diagnosis: '', status: 'Aberta', checklist: [], labor: 0, parts: [], discount: 0, signature: '', photos: [] };
    renderForm(); show('form');
  }

  function openOrder(id) {
    var o = C.findOrder(state, id); if (!o) return;
    editingId = id; draft = JSON.parse(JSON.stringify(o));
    renderForm(); show('form');
  }

  var FIELDS = ['client', 'phone', 'address', 'equipment', 'model', 'serial', 'defect', 'diagnosis'];
  function readFields() { FIELDS.forEach(function (k) { draft[k] = $('f_' + k).value; }); draft.status = $('f_status').value; }

  function renderForm() {
    $('formTitle').textContent = editingId ? draft.number + ' · ' + draft.client : 'Nova Ordem de Serviço';
    FIELDS.forEach(function (k) { $('f_' + k).value = draft[k] || ''; });
    fillStatus(draft.status);
    renderTemplates(); renderChecklist(); renderCosts(); renderPhotos(); renderSig();
    renderAfterSave();
  }

  function renderTemplates() {
    if (!PRO) { $('tplBox').innerHTML = lockBar('Modelos prontos de checklist (TI & Redes, CFTV, Elétrica, Manutenção Geral) na versão completa.'); return; }
    $('tplBox').innerHTML = '<label for="tpl">Modelo pronto</label><div class="row"><select id="tpl" data-testid="tpl"><option value="">Escolha um modelo...</option>' + Object.keys(C.TEMPLATES).map(function (k) { return '<option>' + esc(k) + '</option>'; }).join('') + '</select><button type="button" id="tplApply" data-testid="tpl-apply" style="flex:0 0 auto">Aplicar</button></div>';
    $('tplApply').onclick = function () { var n = $('tpl').value; if (!n) return toast('Escolha um modelo.'); var r = C.applyTemplate(draft, n, EDITION); renderChecklist(); toast(r.added + ' item(ns) adicionados.'); };
  }

  function renderChecklist() {
    var cs = C.checklistSummary(draft.checklist);
    $('ckSummary').textContent = '· ' + cs.text + (PRO ? '' : ' · ' + draft.checklist.length + '/' + C.FREE_LIMITS.maxChecklist);
    $('ckList').innerHTML = draft.checklist.map(function (c) {
      return '<div class="ck" data-ck="' + c.id + '"><div class="t"><span>' + esc(c.text) + '</span><button type="button" class="x" data-rmck="' + c.id + '" aria-label="Remover item">×</button></div>' +
        '<div class="seg">' + C.CHECK_STATES.map(function (s) { var k = s === 'N/A' ? 'NA' : s; return '<button type="button" data-setst="' + esc(s) + '" data-testid="ck-' + k + '" class="' + (c.state === s ? 'on-' + k : '') + '">' + esc(s) + '</button>'; }).join('') + '</div>' +
        '<input class="note" data-note="' + c.id + '" placeholder="Observação" value="' + esc(c.note) + '"></div>';
    }).join('') || '<p class="muted">Nenhum item ainda.</p>';
  }
  $('ckList').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    var row = b.closest('.ck'); var id = row.getAttribute('data-ck');
    if (b.hasAttribute('data-setst')) { C.setChecklistState(draft, id, b.getAttribute('data-setst')); renderChecklist(); }
    else if (b.hasAttribute('data-rmck')) { draft.checklist = draft.checklist.filter(function (c) { return c.id !== id; }); renderChecklist(); }
  });
  $('ckList').addEventListener('input', function (e) { var id = e.target.getAttribute('data-note'); if (!id) return; var it = draft.checklist.find(function (c) { return c.id === id; }); if (it) it.note = e.target.value; });
  function addCk() {
    var r = C.addChecklistItem(draft, $('ckNew').value, EDITION);
    if (!r.ok) { if (r.upgrade) upgrade(r.error); else toast(r.error); return; }
    $('ckNew').value = ''; renderChecklist();
  }
  $('ckAdd').onclick = addCk;
  $('ckNew').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); addCk(); } });

  function renderCosts() {
    if (!PRO) { $('costsBody').innerHTML = lockBar('Peças, materiais, mão de obra, desconto e total em R$ na versão completa.'); return; }
    var t = C.calcTotals(draft);
    $('costsBody').innerHTML =
      '<div class="row"><div><label for="pDesc">Peça / material</label><input id="pDesc" data-testid="p-desc"></div></div>' +
      '<div class="row"><div><label for="pQty">Qtd</label><input id="pQty" inputmode="decimal" value="1" data-testid="p-qty"></div><div><label for="pUnit">Valor unit. (R$)</label><input id="pUnit" inputmode="decimal" data-testid="p-unit"></div><div style="flex:0 0 auto;align-self:flex-end"><button type="button" class="sky" id="pAdd" data-testid="p-add">+ Peça</button></div></div>' +
      '<table class="mt" data-testid="parts-table"><thead><tr><th>Descrição</th><th class="r">Qtd</th><th class="r">Unit.</th><th class="r">Total</th><th></th></tr></thead><tbody>' +
      (draft.parts.map(function (p) { return '<tr><td>' + esc(p.desc) + '</td><td class="r">' + p.qty + '</td><td class="r">' + esc(C.formatBRL(p.unit)) + '</td><td class="r">' + esc(C.formatBRL(p.qty * p.unit)) + '</td><td><button type="button" class="x" data-rmp="' + p.id + '">×</button></td></tr>'; }).join('') || '<tr><td colspan="5" class="muted">Nenhuma peça.</td></tr>') + '</tbody></table>' +
      '<div class="row"><div><label for="f_labor">Mão de obra (R$)</label><input id="f_labor" inputmode="decimal" data-testid="f-labor" value="' + (draft.labor ? String(draft.labor).replace('.', ',') : '') + '"></div><div><label for="f_discount">Desconto (R$)</label><input id="f_discount" inputmode="decimal" data-testid="f-discount" value="' + (draft.discount ? String(draft.discount).replace('.', ',') : '') + '"></div></div>' +
      '<div class="totals" data-testid="totals"><div><span>Peças / materiais</span><span>' + esc(C.formatBRL(t.parts)) + '</span></div><div><span>Mão de obra</span><span>' + esc(C.formatBRL(t.labor)) + '</span></div><div><span>Desconto</span><span>- ' + esc(C.formatBRL(t.discount)) + '</span></div><div class="grand"><span>Total</span><span id="grandTotal">' + esc(t.totalBRL) + '</span></div></div>';
    $('pAdd').onclick = function () { var r = C.addPart(draft, { desc: $('pDesc').value, qty: $('pQty').value, unit: $('pUnit').value }, EDITION); if (!r.ok) return toast(r.error); renderCosts(); };
    $('costsBody').querySelectorAll('[data-rmp]').forEach(function (b) { b.onclick = function () { C.removePart(draft, b.getAttribute('data-rmp')); renderCosts(); }; });
    ['f_labor', 'f_discount'].forEach(function (id) { $(id).addEventListener('input', function () { draft.labor = Math.max(0, C.num($('f_labor').value)); draft.discount = Math.max(0, C.num($('f_discount').value)); var tt = C.calcTotals(draft); var box = $('costsBody').querySelector('.totals'); box.children[0].lastElementChild.textContent = C.formatBRL(tt.parts); box.children[1].lastElementChild.textContent = C.formatBRL(tt.labor); box.children[2].lastElementChild.textContent = '- ' + C.formatBRL(tt.discount); $('grandTotal').textContent = tt.totalBRL; }); });
  }

  // ---------- Fotos ----------
  function renderPhotos() {
    if (!PRO) { $('photosBody').innerHTML = lockBar('Anexe fotos de antes e depois (comprimidas automaticamente) na versão completa.'); return; }
    $('photosBody').innerHTML = '<div class="row"><div><label for="phAntes">Foto ANTES</label><input id="phAntes" type="file" accept="image/*" capture="environment" data-testid="ph-antes"></div><div><label for="phDepois">Foto DEPOIS</label><input id="phDepois" type="file" accept="image/*" capture="environment" data-testid="ph-depois"></div></div>' +
      '<div class="photos mt" id="phGrid">' + draft.photos.map(function (p) { return '<div class="ph"><img src="' + p.dataUrl + '" alt="Foto ' + p.kind + '"><span>' + p.kind.toUpperCase() + '</span><button type="button" data-rmph="' + p.id + '" aria-label="Remover foto">×</button></div>'; }).join('') + '</div><p class="muted">As fotos são reduzidas para até 800 px e comprimidas para economizar espaço no celular.</p>';
    $('phAntes').onchange = function () { addPhoto(this.files[0], 'antes'); };
    $('phDepois').onchange = function () { addPhoto(this.files[0], 'depois'); };
    $('phGrid').querySelectorAll('[data-rmph]').forEach(function (b) { b.onclick = function () { draft.photos = draft.photos.filter(function (p) { return p.id !== b.getAttribute('data-rmph'); }); renderPhotos(); }; });
  }
  function addPhoto(file, kind) {
    if (!file) return;
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {
      var s = C.fitSize(img.naturalWidth, img.naturalHeight, 800);
      var cv = document.createElement('canvas'); cv.width = s.w; cv.height = s.h;
      var ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, s.w, s.h); ctx.drawImage(img, 0, 0, s.w, s.h);
      URL.revokeObjectURL(url);
      draft.photos.push({ id: C.uid(), kind: kind, dataUrl: cv.toDataURL('image/jpeg', 0.72) });
      renderPhotos(); toast('Foto ' + kind + ' adicionada.');
    };
    img.onerror = function () { URL.revokeObjectURL(url); toast('Não foi possível ler a imagem.'); };
    img.src = url;
  }

  // ---------- Assinatura ----------
  var sigDirty = false;
  function renderSig() {
    sigDirty = false;
    if (!PRO) { $('sigBody').innerHTML = lockBar('Colete a assinatura do cliente na tela (toque ou caneta) na versão completa.'); return; }
    $('sigBody').innerHTML = (draft.signature ? '<p class="muted">Assinatura salva:</p><img class="sigprev" id="sigSaved" src="' + draft.signature + '" alt="Assinatura do cliente">' : '') +
      '<canvas class="sig" id="sigCanvas" data-testid="sig-canvas"></canvas><div class="actions"><button type="button" class="ghost" id="sigClear" data-testid="sig-clear">Limpar</button></div><p class="muted">Peça ao cliente para assinar com o dedo.</p>';
    setupSig($('sigCanvas'));
    $('sigClear').onclick = function () { draft.signature = ''; sigDirty = false; renderSig(); };
  }
  function setupSig(cv) {
    var ctx = cv.getContext('2d'), dpr = window.devicePixelRatio || 1, sized = false;
    function sizeCanvas() {
      var rect = cv.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return false;
      var w = Math.round(rect.width * dpr), h = Math.round(rect.height * dpr);
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0f172a';
      sized = true; return true;
    }
    sizeCanvas();
    if (!sized && window.ResizeObserver) { var ro = new ResizeObserver(function () { if (sizeCanvas()) ro.disconnect(); }); ro.observe(cv); }
    var drawing = false, last = null;
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function start(e) { e.preventDefault(); if (!sized && !sizeCanvas()) return; drawing = true; last = pos(e); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(last.x + 0.1, last.y + 0.1); ctx.stroke(); sigDirty = true; if (cv.setPointerCapture && e.pointerId != null) try { cv.setPointerCapture(e.pointerId); } catch (x) {} }
    function move(e) { if (!drawing) return; e.preventDefault(); var p = pos(e); ctx.beginPath(); ctx.moveTo(last.x, last.y); ctx.lineTo(p.x, p.y); ctx.stroke(); last = p; }
    function end() { if (!drawing) return; drawing = false; draft.signature = cv.toDataURL('image/png'); }
    if (window.PointerEvent) {
      cv.addEventListener('pointerdown', start); cv.addEventListener('pointermove', move);
      cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    } else {
      cv.addEventListener('mousedown', start); cv.addEventListener('mousemove', move); window.addEventListener('mouseup', end);
      cv.addEventListener('touchstart', function (e) { start(e.touches[0]); }, { passive: false });
      cv.addEventListener('touchmove', function (e) { move(e.touches[0]); }, { passive: false });
      cv.addEventListener('touchend', end);
    }
  }
  function commitSig() { if (PRO && sigDirty) { var cv = $('sigCanvas'); if (cv) draft.signature = cv.toDataURL('image/png'); } }

  // ---------- Salvar ----------
  $('btnSave').onclick = function () {
    readFields(); commitSig();
    if (editingId) {
      var patch = {}; FIELDS.forEach(function (k) { patch[k] = draft[k]; }); patch.status = draft.status;
      if (PRO) { patch.labor = draft.labor; patch.discount = draft.discount; }
      var r = C.updateOrder(state, editingId, patch, EDITION);
      if (!r.ok) return toast(r.error);
      var o = r.order;
      o.checklist = draft.checklist;
      if (PRO) { o.parts = draft.parts; o.signature = draft.signature; o.photos = draft.photos; }
      if (!save()) return;
      draft = JSON.parse(JSON.stringify(o)); toast('OS ' + o.number + ' atualizada.');
    } else {
      var data = {}; FIELDS.forEach(function (k) { data[k] = draft[k]; }); data.status = draft.status; data.checklist = draft.checklist;
      if (PRO) { data.labor = draft.labor; data.discount = draft.discount; data.parts = draft.parts; data.signature = draft.signature; data.photos = draft.photos; }
      var c = C.createOrder(state, data, EDITION);
      if (!c.ok) { if (c.upgrade) upgrade(c.error); else toast(c.error); return; }
      if (!save()) { state.orders.pop(); return; }
      editingId = c.order.id; draft = JSON.parse(JSON.stringify(c.order)); toast('OS ' + c.order.number + ' criada.');
    }
    renderForm(); renderList();
  };
  $('btnCancel').onclick = function () { renderList(); show('list'); };

  function renderAfterSave() {
    if (!editingId) { $('afterSave').innerHTML = ''; return; }
    var o = C.findOrder(state, editingId);
    $('afterSave').innerHTML = '<div class="card mt"><h3>Enviar e compartilhar</h3><div class="actions">' +
      '<button type="button" class="primary" id="waSend" data-testid="wa-send">Enviar resumo no WhatsApp</button>' +
      '<button type="button" id="waCopy" data-testid="wa-copy">Copiar resumo</button>' +
      (PRO ? '<button type="button" class="sky" id="rcOpen" data-testid="rc-open">Comprovante profissional</button>' : '<button type="button" data-upgrade="1" data-msg="O comprovante profissional em PDF faz parte da versão completa em ROCKET.DEV." data-testid="rc-locked">🔒 Comprovante PDF</button>') +
      '<button type="button" class="danger" id="delOs" data-testid="del-os">Excluir OS</button></div>' +
      '<label class="mt" style="margin-top:10px">Prévia do resumo</label><textarea id="waPreview" readonly data-testid="wa-preview" style="min-height:150px;font-size:13px">' + esc(C.formatWhatsApp(o, state.company, EDITION)) + '</textarea></div>';
    $('waSend').onclick = function () { window.open(C.whatsappLink(o, state.company, EDITION), '_blank', 'noopener'); };
    $('waCopy').onclick = function () { copyText(C.formatWhatsApp(o, state.company, EDITION)); };
    if (PRO) $('rcOpen').onclick = function () { openReceipt(o.id); };
    $('delOs').onclick = function () { if (!confirm('Excluir a ' + o.number + '?')) return; C.deleteOrder(state, o.id); save(); renderList(); show('list'); toast('OS excluída.'); };
  }
  function copyText(t) {
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(function () { toast('Resumo copiado.'); }, function () { fallbackCopy(t); });
    else fallbackCopy(t);
  }
  function fallbackCopy(t) { var ta = document.createElement('textarea'); ta.value = t; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); toast('Resumo copiado.'); } catch (e) { toast('Copie o texto da prévia.'); } ta.remove(); }

  // ---------- Comprovante ----------
  function openReceipt(id) { receiptId = id; renderReceipt(); show('receipt'); }
  $('rcBack').onclick = function () { if (receiptId) openOrder(receiptId); else { renderList(); show('list'); } };
  $('rcPrint').onclick = function () { window.print(); };
  function renderReceipt() {
    var o = C.findOrder(state, receiptId); if (!o) return;
    var co = state.company, t = C.calcTotals(o), cs = C.checklistSummary(o.checklist);
    var comp = '<div><h2>' + esc(co.name || 'ROKET OS Mobile') + '</h2><div class="muted">' + [co.doc ? 'CNPJ/CPF: ' + co.doc : '', co.phone, co.email, co.address].filter(Boolean).map(esc).join('<br>') + '</div></div>' +
      '<div style="text-align:right"><div style="font-size:18px;font-weight:800;color:#15803d">' + esc(o.number) + '</div><div class="muted">Comprovante de Ordem de Serviço</div><div class="muted">' + esc(C.fmtDate(o.createdAt)) + '</div></div>';
    var h = '<div class="receipt" data-testid="receipt"><div class="rh">' + comp + '</div>' +
      '<h4>Cliente</h4><div><b>' + esc(o.client) + '</b>' + (o.phone ? ' · ' + esc(o.phone) : '') + '</div>' + (o.address ? '<div>' + esc(o.address) + '</div>' : '') + '<div>Status: <b>' + esc(o.status) + '</b> · Atualizada em ' + esc(C.fmtDate(o.updatedAt)) + '</div>' +
      '<h4>Equipamento</h4><div>' + esc([o.equipment, o.model].filter(Boolean).join(' · ') || '—') + (o.serial ? ' · Nº de série: ' + esc(o.serial) : '') + '</div>' +
      '<h4>Defeito relatado</h4><div>' + esc(o.defect || '—').replace(/\n/g, '<br>') + '</div><h4>Diagnóstico / serviço executado</h4><div>' + esc(o.diagnosis || '—').replace(/\n/g, '<br>') + '</div>';
    if (o.checklist.length) h += '<h4>Checklist de campo</h4><table><tbody>' + o.checklist.map(function (c) { return '<tr><td>' + esc(c.text) + (c.note ? '<br><span class="muted">' + esc(c.note) + '</span>' : '') + '</td><td style="text-align:right;white-space:nowrap"><b>' + esc(c.state) + '</b></td></tr>'; }).join('') + '</tbody></table><div class="muted">Resumo: ' + esc(cs.text) + '</div>';
    if (o.parts.length || t.labor || t.discount) {
      h += '<h4>Peças, materiais e mão de obra</h4><table><thead><tr><th>Descrição</th><th style="text-align:right">Qtd</th><th style="text-align:right">Unit.</th><th style="text-align:right">Total</th></tr></thead><tbody>' +
        o.parts.map(function (p) { return '<tr><td>' + esc(p.desc) + '</td><td style="text-align:right">' + p.qty + '</td><td style="text-align:right">' + esc(C.formatBRL(p.unit)) + '</td><td style="text-align:right">' + esc(C.formatBRL(p.qty * p.unit)) + '</td></tr>'; }).join('') +
        (t.labor ? '<tr><td>Mão de obra</td><td></td><td></td><td style="text-align:right">' + esc(C.formatBRL(t.labor)) + '</td></tr>' : '') +
        (t.discount ? '<tr><td>Desconto</td><td></td><td></td><td style="text-align:right">- ' + esc(C.formatBRL(t.discount)) + '</td></tr>' : '') + '</tbody></table><div class="tot">Total: ' + esc(t.totalBRL) + '</div>';
    }
    if (o.photos.length) h += '<h4>Fotos</h4><div class="photos">' + o.photos.map(function (p) { return '<div class="ph"><img src="' + p.dataUrl + '" alt=""><span>' + p.kind.toUpperCase() + '</span></div>'; }).join('') + '</div>';
    h += '<div class="sign"><div>' + (o.signature ? '<img class="sigimg" src="' + o.signature + '" alt="Assinatura do cliente" data-testid="receipt-sig"><br>' : '<br><br><br>') + 'Assinatura do cliente</div><div><br><br><br>Responsável técnico</div></div>' +
      '<p class="muted" style="margin-top:16px;text-align:center">Documento gerado com ROKET OS Mobile · ROCKET.DEV · ' + esc(SITE) + '</p></div>';
    $('receiptBox').innerHTML = h;
  }

  // ---------- Painel ----------
  function renderPanel() {
    var s = C.summary(state.orders);
    if (!PRO) {
      $('panelBody').innerHTML = '<div class="kpis"><div class="kpi sky"><span>OS cadastradas</span><b>' + s.total + '/' + C.FREE_LIMITS.maxOS + '</b></div>' + C.STATUSES.map(function (st) { return '<div class="kpi"><span>' + esc(st) + '</span><b>' + s.byStatus[st] + '</b></div>'; }).join('') + '</div>' +
        '<div class="card mt" style="margin-top:12px"><h3>Recursos da versão completa</h3>' + lockBar('Faturamento, exportação CSV e backup/restauração JSON na versão completa.') + '</div>';
      return;
    }
    $('panelBody').innerHTML = '<div class="kpis" data-testid="kpis"><div class="kpi sky"><span>Total de OS</span><b>' + s.total + '</b></div>' + C.STATUSES.map(function (st) { return '<div class="kpi"><span>' + esc(st) + '</span><b data-kpi="' + esc(st) + '">' + s.byStatus[st] + '</b></div>'; }).join('') +
      '<div class="kpi em"><span>Faturamento total (todas)</span><b data-testid="fat-total">' + esc(C.formatBRL(s.faturamentoTotal)) + '</b></div><div class="kpi em"><span>Faturamento concluído</span><b data-testid="fat-conc">' + esc(C.formatBRL(s.faturamentoConcluido)) + '</b></div><div class="kpi"><span>Pendências em checklists</span><b>' + s.pendencias + '</b></div></div>' +
      '<div class="card mt" style="margin-top:12px"><h3>Dados</h3><div class="actions"><button type="button" class="sky" id="expCsv" data-testid="exp-csv">Exportar CSV (Excel)</button><button type="button" id="expJson" data-testid="exp-json">Backup JSON</button></div>' +
      '<label for="impJson">Restaurar backup JSON</label><input id="impJson" type="file" accept="application/json,.json" data-testid="imp-json"><p class="muted">A restauração substitui as OS atuais pelos dados do backup.</p></div>';
    $('expCsv').onclick = function () { download('roket-os-mobile-ordens.csv', C.exportCSV(state.orders), 'text/csv;charset=utf-8'); };
    $('expJson').onclick = function () { download('roket-os-mobile-backup-' + new Date().toISOString().slice(0, 10) + '.json', C.exportBackup(state), 'application/json'); };
    $('impJson').onchange = function () {
      var f = this.files[0]; if (!f) return; var rd = new FileReader();
      rd.onload = function () {
        var r = C.importBackup(rd.result, state);
        if (!r.ok) return toast(r.error);
        if (!confirm('Restaurar ' + r.count + ' OS do backup? As OS atuais serão substituídas.')) return;
        state = r.state; save(); renderPanel(); renderList(); toast('Backup restaurado: ' + r.count + ' OS.');
      };
      rd.readAsText(f, 'utf-8');
    };
  }
  function download(name, content, type) {
    if (window.RoketAndroid && window.RoketAndroid.saveFile) { // dentro do app Android (WebView)
      var fr = new FileReader();
      fr.onload = function () { window.RoketAndroid.saveFile(fr.result, name.replace(/\.[^.]+$/, ''), type); };
      fr.readAsDataURL(new Blob([content], { type: type }));
      return;
    }
    var blob = new Blob([content], { type: type }), url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    toast('Arquivo gerado: ' + name);
  }

  // ---------- Mais ----------
  function renderMore() {
    var co = state.company;
    var h = '';
    if (PRO) {
      h += '<div class="card"><h3>Dados da empresa (aparecem no comprovante)</h3>' +
        '<label for="co_name">Nome / razão social</label><input id="co_name" data-testid="co-name" value="' + esc(co.name) + '">' +
        '<div class="row"><div><label for="co_doc">CNPJ / CPF</label><input id="co_doc" value="' + esc(co.doc) + '"></div><div><label for="co_phone">Telefone</label><input id="co_phone" type="tel" value="' + esc(co.phone) + '"></div></div>' +
        '<label for="co_email">E-mail</label><input id="co_email" type="email" value="' + esc(co.email) + '"><label for="co_address">Endereço</label><input id="co_address" value="' + esc(co.address) + '">' +
        '<button type="button" class="primary full mt" id="coSave" data-testid="co-save">Salvar dados da empresa</button></div>' +
        '<div class="card"><h3>Demonstração</h3><p class="muted">Carrega 4 OS de <b>exemplo</b> (clientes fictícios, marcadas com EXEMPLO) para conhecer o app.</p><div class="actions"><button type="button" class="sky" id="demoLoad" data-testid="demo-load">Carregar dados de demonstração</button><button type="button" class="ghost" id="demoClear" data-testid="demo-clear">Limpar demonstração</button></div></div>';
    } else {
      h += '<div class="card"><h3>Amostra gratuita</h3><p class="muted">Até ' + C.FREE_LIMITS.maxOS + ' ordens de serviço e ' + C.FREE_LIMITS.maxChecklist + ' itens de checklist por OS, com resumo para WhatsApp.</p>' + lockBar('Desbloqueie a versão completa em ROCKET.DEV.') + '</div>';
    }
    h += '<div class="card"><h3>Instalar no Android</h3><p class="muted">No Chrome do Android, toque em ⋮ e escolha <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>. Depois de aberto uma vez, o app funciona 100% offline. Os dados ficam apenas neste aparelho.</p>' +
      (window.__rkInstall ? '<button type="button" class="primary full" id="btnInstall">Instalar app</button>' : '') + '</div>' +
      '<div class="card"><h3>Sobre</h3><p class="muted">ROKET OS Mobile ' + (PRO ? '— Versão Completa' : '— Amostra Gratuita') + ' v' + C.VERSION + '<br>ROCKET.DEV · <a href="' + SITE + '" target="_blank" rel="noopener" style="color:#38BDF8">' + SITE + '</a></p>' +
      '<button type="button" class="danger full" id="wipe" data-testid="wipe">Apagar todos os dados deste aparelho</button></div>';
    $('moreBody').innerHTML = h;
    if (PRO) {
      $('coSave').onclick = function () { ['name', 'doc', 'phone', 'email', 'address'].forEach(function (k) { state.company[k] = $('co_' + k).value.trim(); }); save(); toast('Dados da empresa salvos.'); };
      $('demoLoad').onclick = function () { var r = C.loadDemo(state, EDITION); save(); renderList(); toast(r.added ? r.added + ' OS de exemplo carregadas.' : 'Os dados de exemplo já estão carregados.'); };
      $('demoClear').onclick = function () { var r = C.clearDemo(state); save(); renderList(); toast(r.removed + ' OS de exemplo removidas.'); };
    }
    var bi = $('btnInstall'); if (bi) bi.onclick = function () { window.__rkInstall.prompt(); };
    $('wipe').onclick = function () { if (!confirm('Apagar todas as OS e configurações deste aparelho?')) return; state = C.defaultState(EDITION); save(); renderList(); renderMore(); toast('Dados apagados.'); };
  }

  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); window.__rkInstall = e; });

  // ---------- Início ----------
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }
  renderList();

  // API de diagnóstico para testes automatizados (somente leitura/ações locais)
  window.RoketApp = { edition: EDITION, getState: function () { return state; }, reload: function () { state = load(); renderList(); } };
})();
