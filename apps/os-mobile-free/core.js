// ROKET OS Mobile — núcleo compartilhado (ROCKET.DEV)
// Lógica pura, sem DOM: funciona no navegador (window.RoketCore) e no Node (module.exports).
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.RoketCore = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VERSION = '1.0.0';
  var SITE_URL = 'https://abirsotnas2020.github.io/ROCKET.DEV/';
  var STATUSES = ['Aberta', 'Em Andamento', 'Aguardando Peça', 'Concluída'];
  var CHECK_STATES = ['OK', 'Pendência', 'N/A'];
  var FREE_LIMITS = { maxOS: 5, maxChecklist: 5 };

  var TEMPLATES = {
    'TI & Redes': ['Computador liga e inicializa', 'Sistema operacional atualizado', 'Antivírus ativo e atualizado', 'Rede cabeada/Wi-Fi funcionando', 'Acesso à internet e DNS', 'Impressoras e compartilhamentos', 'Backup dos dados verificado', 'Limpeza física do equipamento'],
    'CFTV & Segurança': ['Câmeras com imagem nítida', 'Gravador (DVR/NVR) funcionando', 'HD com espaço e gravação contínua', 'Acesso remoto pelo aplicativo', 'Fonte de alimentação e nobreak', 'Cabeamento e conectores', 'Data e hora do gravador corretas', 'Limpeza das lentes'],
    'Elétrica & Ar-Condicionado': ['Disjuntores e quadro elétrico', 'Aterramento e tomadas', 'Tensão de alimentação', 'Filtros de ar limpos', 'Dreno e bandeja de condensado', 'Pressão do gás refrigerante', 'Ruído e vibração', 'Temperatura de insuflamento'],
    'Manutenção Geral': ['Inspeção visual do equipamento', 'Limpeza geral', 'Peças com desgaste verificadas', 'Lubrificação', 'Teste de funcionamento', 'Orientações passadas ao cliente']
  };

  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function num(v) {
    if (typeof v === 'number') return isFinite(v) ? v : 0;
    if (v == null) return 0;
    var s = String(v).trim().replace(/R\$\s?/g, '').replace(/\s/g, '');
    if (!s) return 0;
    if (s.indexOf(',') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    var n = parseFloat(s);
    return isFinite(n) ? n : 0;
  }

  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  function formatBRL(v) {
    var n = round2(num(v));
    var neg = n < 0; n = Math.abs(n);
    var parts = n.toFixed(2).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    return (neg ? '-' : '') + 'R$ ' + parts[0] + ',' + parts[1];
  }

  function isPro(edition) { return edition === 'pro'; }

  function defaultState(edition) {
    return {
      app: 'roket-os-mobile', version: VERSION, edition: isPro(edition) ? 'pro' : 'free',
      seq: 1, orders: [],
      company: { name: '', phone: '', doc: '', address: '', email: '' }
    };
  }

  function formatNumber(seq) { return 'OS-' + String(seq).padStart(4, '0'); }

  function maxSeq(orders) {
    var m = 0;
    (orders || []).forEach(function (o) {
      var k = parseInt(String(o.number || '').replace(/\D/g, ''), 10);
      if (isFinite(k) && k > m) m = k;
    });
    return m;
  }

  function normalizeChecklistItem(it) {
    if (typeof it === 'string') it = { text: it };
    it = it || {};
    var st = CHECK_STATES.indexOf(it.state) >= 0 ? it.state : 'N/A';
    return { id: it.id || uid(), text: String(it.text || '').trim(), state: st, note: String(it.note || '').trim() };
  }

  function normalizePart(p) {
    p = p || {};
    return { id: p.id || uid(), desc: String(p.desc || '').trim(), qty: Math.max(0, num(p.qty)), unit: Math.max(0, num(p.unit)) };
  }

  // Cria uma OS. Retorna { ok, order, error, upgrade }.
  function createOrder(state, data, edition, now) {
    data = data || {};
    if (!isPro(edition) && state.orders.length >= FREE_LIMITS.maxOS) {
      return { ok: false, upgrade: true, error: 'A amostra gratuita permite até ' + FREE_LIMITS.maxOS + ' ordens de serviço. Libere OS ilimitadas na versão completa em ROCKET.DEV.' };
    }
    if (!String(data.client || '').trim()) return { ok: false, error: 'Informe o nome do cliente.' };
    var t = (now || new Date()).toISOString();
    var seq = Math.max(state.seq || 1, maxSeq(state.orders) + 1);
    var checklist = (data.checklist || []).map(normalizeChecklistItem);
    if (!isPro(edition)) checklist = checklist.slice(0, FREE_LIMITS.maxChecklist);
    var order = {
      id: uid(), number: formatNumber(seq),
      client: String(data.client).trim(), phone: String(data.phone || '').trim(), address: String(data.address || '').trim(),
      equipment: String(data.equipment || '').trim(), model: String(data.model || '').trim(), serial: String(data.serial || '').trim(),
      defect: String(data.defect || '').trim(), diagnosis: String(data.diagnosis || '').trim(),
      status: STATUSES.indexOf(data.status) >= 0 ? data.status : 'Aberta',
      createdAt: data.createdAt || t, updatedAt: t,
      checklist: checklist,
      labor: isPro(edition) ? Math.max(0, num(data.labor)) : 0,
      parts: isPro(edition) ? (data.parts || []).map(normalizePart) : [],
      discount: isPro(edition) ? Math.max(0, num(data.discount)) : 0,
      signature: isPro(edition) ? (data.signature || '') : '',
      photos: isPro(edition) ? (data.photos || []) : [],
      demo: !!data.demo
    };
    state.orders.push(order);
    state.seq = seq + 1;
    return { ok: true, order: order };
  }

  var EDITABLE = ['client', 'phone', 'address', 'equipment', 'model', 'serial', 'defect', 'diagnosis'];

  function updateOrder(state, id, patch, edition, now) {
    var o = findOrder(state, id);
    if (!o) return { ok: false, error: 'OS não encontrada.' };
    patch = patch || {};
    if (patch.client !== undefined && !String(patch.client).trim()) return { ok: false, error: 'Informe o nome do cliente.' };
    EDITABLE.forEach(function (k) { if (patch[k] !== undefined) o[k] = String(patch[k]).trim(); });
    if (patch.status !== undefined) {
      if (STATUSES.indexOf(patch.status) < 0) return { ok: false, error: 'Status inválido.' };
      o.status = patch.status;
    }
    if (isPro(edition)) {
      if (patch.labor !== undefined) o.labor = Math.max(0, num(patch.labor));
      if (patch.discount !== undefined) o.discount = Math.max(0, num(patch.discount));
    }
    o.updatedAt = (now || new Date()).toISOString();
    return { ok: true, order: o };
  }

  function setStatus(state, id, status, now) {
    if (STATUSES.indexOf(status) < 0) return { ok: false, error: 'Status inválido.' };
    var o = findOrder(state, id);
    if (!o) return { ok: false, error: 'OS não encontrada.' };
    var from = o.status;
    o.status = status;
    o.updatedAt = (now || new Date()).toISOString();
    return { ok: true, order: o, from: from, to: status };
  }

  function deleteOrder(state, id) {
    var i = state.orders.findIndex(function (o) { return o.id === id; });
    if (i < 0) return { ok: false, error: 'OS não encontrada.' };
    state.orders.splice(i, 1);
    return { ok: true };
  }

  function findOrder(state, id) {
    return state.orders.find(function (o) { return o.id === id || o.number === id; }) || null;
  }

  function addChecklistItem(order, text, edition, templateState) {
    text = String(text || '').trim();
    if (!text) return { ok: false, error: 'Digite o item do checklist.' };
    if (!isPro(edition) && order.checklist.length >= FREE_LIMITS.maxChecklist) {
      return { ok: false, upgrade: true, error: 'A amostra gratuita permite até ' + FREE_LIMITS.maxChecklist + ' itens de checklist por OS. Libere checklists ilimitados e modelos prontos na versão completa em ROCKET.DEV.' };
    }
    var it = normalizeChecklistItem({ text: text, state: templateState || 'N/A' });
    order.checklist.push(it);
    return { ok: true, item: it };
  }

  function applyTemplate(order, name, edition) {
    if (!isPro(edition)) return { ok: false, upgrade: true, error: 'Os modelos prontos de checklist fazem parte da versão completa em ROCKET.DEV.' };
    var items = TEMPLATES[name];
    if (!items) return { ok: false, error: 'Modelo não encontrado.' };
    var added = 0;
    items.forEach(function (t) {
      if (!order.checklist.some(function (c) { return c.text === t; })) { order.checklist.push(normalizeChecklistItem({ text: t })); added++; }
    });
    return { ok: true, added: added };
  }

  function setChecklistState(order, itemId, st) {
    if (CHECK_STATES.indexOf(st) < 0) return { ok: false, error: 'Estado inválido.' };
    var it = order.checklist.find(function (c) { return c.id === itemId; });
    if (!it) return { ok: false, error: 'Item não encontrado.' };
    it.state = st;
    return { ok: true, item: it };
  }

  function checklistSummary(items) {
    var s = { total: 0, ok: 0, pendencia: 0, na: 0, percent: 0 };
    (items || []).forEach(function (c) {
      s.total++;
      if (c.state === 'OK') s.ok++; else if (c.state === 'Pendência') s.pendencia++; else s.na++;
    });
    var evaluated = s.ok + s.pendencia;
    s.percent = evaluated ? Math.round((s.ok / evaluated) * 100) : 0;
    s.text = s.total ? (s.ok + ' OK · ' + s.pendencia + ' pendência(s) · ' + s.na + ' N/A') : 'Sem itens';
    return s;
  }

  function addPart(order, part, edition) {
    if (!isPro(edition)) return { ok: false, upgrade: true, error: 'O cálculo de peças e mão de obra faz parte da versão completa em ROCKET.DEV.' };
    var p = normalizePart(part);
    if (!p.desc) return { ok: false, error: 'Informe a descrição da peça/material.' };
    if (p.qty <= 0) p.qty = 1;
    order.parts.push(p);
    return { ok: true, part: p };
  }

  function removePart(order, partId) {
    order.parts = order.parts.filter(function (p) { return p.id !== partId; });
    return { ok: true };
  }

  function calcTotals(order) {
    var parts = 0;
    (order.parts || []).forEach(function (p) { parts += num(p.qty) * num(p.unit); });
    parts = round2(parts);
    var labor = round2(Math.max(0, num(order.labor)));
    var subtotal = round2(parts + labor);
    var discount = round2(Math.min(subtotal, Math.max(0, num(order.discount))));
    var total = round2(subtotal - discount);
    return { parts: parts, labor: labor, subtotal: subtotal, discount: discount, total: total, totalBRL: formatBRL(total) };
  }

  function fmtDate(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    if (isNaN(d)) return String(iso);
    var p = function (n) { return String(n).padStart(2, '0'); };
    return p(d.getDate()) + '/' + p(d.getMonth() + 1) + '/' + d.getFullYear() + ' ' + p(d.getHours()) + ':' + p(d.getMinutes());
  }

  function formatWhatsApp(order, company, edition) {
    company = company || {};
    var L = [];
    L.push('*' + (company.name ? company.name + ' — ' : '') + 'Ordem de Serviço ' + order.number + '*');
    L.push('Status: ' + order.status);
    L.push('Data: ' + fmtDate(order.createdAt));
    L.push('');
    L.push('*Cliente:* ' + order.client + (order.phone ? ' (' + order.phone + ')' : ''));
    if (order.address) L.push('*Local:* ' + order.address);
    var eq = [order.equipment, order.model, order.serial ? 'S/N ' + order.serial : ''].filter(Boolean).join(' · ');
    if (eq) L.push('*Equipamento:* ' + eq);
    if (order.defect) L.push('*Defeito relatado:* ' + order.defect);
    if (order.diagnosis) L.push('*Serviço executado:* ' + order.diagnosis);
    if (order.checklist && order.checklist.length) {
      L.push('');
      L.push('*Checklist:*');
      order.checklist.forEach(function (c) {
        var mark = c.state === 'OK' ? '✅' : c.state === 'Pendência' ? '⚠️' : '➖';
        L.push(mark + ' ' + c.text + (c.note ? ' — ' + c.note : ''));
      });
      L.push('Resumo: ' + checklistSummary(order.checklist).text);
    }
    if (isPro(edition)) {
      var t = calcTotals(order);
      if (t.subtotal > 0) {
        L.push('');
        L.push('*Valores:*');
        (order.parts || []).forEach(function (p) { L.push('• ' + p.desc + ' — ' + p.qty + ' x ' + formatBRL(p.unit) + ' = ' + formatBRL(p.qty * p.unit)); });
        if (t.labor) L.push('• Mão de obra: ' + formatBRL(t.labor));
        if (t.discount) L.push('• Desconto: -' + formatBRL(t.discount));
        L.push('*Total: ' + t.totalBRL + '*');
      }
    }
    L.push('');
    L.push('_Gerado com ROKET OS Mobile · ROCKET.DEV_');
    return L.join('\n');
  }

  function phoneDigits(phone) {
    var d = String(phone || '').replace(/\D/g, '');
    if (!d) return '';
    if (d.length <= 11) d = '55' + d;
    return d;
  }

  function whatsappLink(order, company, edition) {
    var text = encodeURIComponent(formatWhatsApp(order, company, edition));
    var d = phoneDigits(order.phone);
    return d ? 'https://wa.me/' + d + '?text=' + text : 'https://wa.me/?text=' + text;
  }

  function csvCell(v) {
    var s = v == null ? '' : String(v);
    if (/^[=+\-@\t\r]/.test(s) && !/^-\d/.test(s)) s = "'" + s; // evita fórmulas em planilhas
    if (/[;"\n\r]/.test(s)) s = '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function decBR(n) { return round2(num(n)).toFixed(2).replace('.', ','); }

  function exportCSV(orders) {
    var head = ['Número', 'Status', 'Abertura', 'Atualização', 'Cliente', 'Telefone', 'Endereço', 'Equipamento', 'Modelo', 'Nº Série', 'Defeito', 'Diagnóstico/Serviço', 'Checklist OK', 'Checklist Pendências', 'Checklist N/A', 'Peças (R$)', 'Mão de obra (R$)', 'Desconto (R$)', 'Total (R$)', 'Assinatura'];
    var rows = [head.map(csvCell).join(';')];
    (orders || []).forEach(function (o) {
      var c = checklistSummary(o.checklist), t = calcTotals(o);
      rows.push([o.number, o.status, fmtDate(o.createdAt), fmtDate(o.updatedAt), o.client, o.phone, o.address, o.equipment, o.model, o.serial, o.defect, o.diagnosis,
        c.ok, c.pendencia, c.na, decBR(t.parts), decBR(t.labor), decBR(t.discount), decBR(t.total), o.signature ? 'Sim' : 'Não'].map(csvCell).join(';'));
    });
    return '\uFEFF' + rows.join('\r\n') + '\r\n';
  }

  function exportBackup(state) {
    return JSON.stringify({ app: 'roket-os-mobile', version: VERSION, exportedAt: new Date().toISOString(), seq: state.seq, company: state.company, orders: state.orders }, null, 2);
  }

  // Valida e importa backup JSON. Retorna { ok, state, count, error }.
  function importBackup(text, current) {
    var data;
    try { data = JSON.parse(String(text).replace(/^\uFEFF/, '')); } catch (e) { return { ok: false, error: 'Arquivo JSON inválido.' }; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return { ok: false, error: 'Formato de backup inválido.' };
    if (data.app !== 'roket-os-mobile') return { ok: false, error: 'Este arquivo não é um backup do ROKET OS Mobile.' };
    if (!Array.isArray(data.orders)) return { ok: false, error: 'Backup sem lista de ordens de serviço.' };
    var orders = [];
    for (var i = 0; i < data.orders.length; i++) {
      var o = data.orders[i];
      if (!o || typeof o !== 'object' || typeof o.client !== 'string' || !o.client.trim()) return { ok: false, error: 'OS inválida na posição ' + (i + 1) + '.' };
      if (!/^OS-\d{4,}$/.test(String(o.number || ''))) return { ok: false, error: 'Número de OS inválido na posição ' + (i + 1) + '.' };
      orders.push({
        id: o.id || uid(), number: o.number, client: o.client.trim(),
        phone: String(o.phone || ''), address: String(o.address || ''), equipment: String(o.equipment || ''), model: String(o.model || ''), serial: String(o.serial || ''),
        defect: String(o.defect || ''), diagnosis: String(o.diagnosis || ''),
        status: STATUSES.indexOf(o.status) >= 0 ? o.status : 'Aberta',
        createdAt: o.createdAt || new Date().toISOString(), updatedAt: o.updatedAt || o.createdAt || new Date().toISOString(),
        checklist: Array.isArray(o.checklist) ? o.checklist.map(normalizeChecklistItem) : [],
        labor: Math.max(0, num(o.labor)), parts: Array.isArray(o.parts) ? o.parts.map(normalizePart) : [], discount: Math.max(0, num(o.discount)),
        signature: typeof o.signature === 'string' && /^data:image\/png;base64,/.test(o.signature) ? o.signature : '',
        photos: Array.isArray(o.photos) ? o.photos.filter(function (p) { return p && typeof p.dataUrl === 'string' && /^data:image\/(jpeg|png|webp);base64,/.test(p.dataUrl); }).map(function (p) { return { id: p.id || uid(), kind: p.kind === 'depois' ? 'depois' : 'antes', dataUrl: p.dataUrl }; }) : [],
        demo: !!o.demo
      });
    }
    var st = defaultState('pro');
    st.orders = orders;
    st.seq = Math.max(parseInt(data.seq, 10) || 1, maxSeq(orders) + 1);
    var comp = data.company && typeof data.company === 'object' ? data.company : (current && current.company) || {};
    ['name', 'phone', 'doc', 'address', 'email'].forEach(function (k) { st.company[k] = String(comp[k] || ''); });
    return { ok: true, state: st, count: orders.length };
  }

  function summary(orders) {
    var s = { total: orders.length, byStatus: {}, faturamentoTotal: 0, faturamentoConcluido: 0, pendencias: 0 };
    STATUSES.forEach(function (st) { s.byStatus[st] = 0; });
    orders.forEach(function (o) {
      if (s.byStatus[o.status] !== undefined) s.byStatus[o.status]++;
      var t = calcTotals(o).total;
      s.faturamentoTotal += t;
      if (o.status === 'Concluída') s.faturamentoConcluido += t;
      s.pendencias += checklistSummary(o.checklist).pendencia;
    });
    s.faturamentoTotal = round2(s.faturamentoTotal);
    s.faturamentoConcluido = round2(s.faturamentoConcluido);
    return s;
  }

  function norm(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  function filterOrders(orders, query, status) {
    var q = norm(query).trim();
    return orders.filter(function (o) {
      if (status && status !== 'Todas' && o.status !== status) return false;
      if (!q) return true;
      return [o.number, o.client, o.phone, o.equipment, o.model, o.serial, o.status].some(function (f) { return norm(f).indexOf(q) >= 0; });
    });
  }

  function demoOrders() {
    var base = new Date(); base.setHours(9, 0, 0, 0);
    var d = function (daysAgo, h) { var x = new Date(base.getTime() - daysAgo * 86400000); x.setHours(h); return x.toISOString(); };
    return [
      { client: 'Cliente Exemplo — Mercado Bom Preço', phone: '(91) 90000-0001', address: 'Av. Exemplo, 100 — Belém/PA', equipment: 'Computador do caixa', model: 'Desktop i5', serial: 'DEMO-001', defect: 'Sem acesso à internet', diagnosis: 'Cabo de rede substituído e DNS reconfigurado.', status: 'Concluída', createdAt: d(3, 9), labor: 120, discount: 10,
        parts: [{ desc: 'Cabo de rede Cat6 3m', qty: 1, unit: 25 }, { desc: 'Conector RJ45', qty: 4, unit: 1.5 }],
        checklist: [{ text: 'Computador liga e inicializa', state: 'OK' }, { text: 'Rede cabeada/Wi-Fi funcionando', state: 'OK' }, { text: 'Acesso à internet e DNS', state: 'OK' }, { text: 'Backup dos dados verificado', state: 'Pendência', note: 'Backup não configurado; orientado o cliente.' }], demo: true },
      { client: 'Cliente Exemplo — Condomínio Jardins', phone: '(91) 90000-0002', address: 'Rua Modelo, 45 — Ananindeua/PA', equipment: 'DVR 8 canais', model: 'DVR-DEMO 1080p', serial: 'DEMO-002', defect: 'Câmera 3 sem imagem', diagnosis: 'Conector refeito; aguardando câmera reserva.', status: 'Aguardando Peça', createdAt: d(1, 14), labor: 180,
        parts: [{ desc: 'Câmera bullet 1080p', qty: 1, unit: 189.9 }, { desc: 'Conector BNC', qty: 2, unit: 4.5 }],
        checklist: [{ text: 'Câmeras com imagem nítida', state: 'Pendência', note: 'Câmera 3' }, { text: 'Gravador (DVR/NVR) funcionando', state: 'OK' }, { text: 'HD com espaço e gravação contínua', state: 'OK' }, { text: 'Acesso remoto pelo aplicativo', state: 'OK' }], demo: true },
      { client: 'Cliente Exemplo — Escritório Central', phone: '(91) 90000-0003', address: 'Trav. Fictícia, 12 — Belém/PA', equipment: 'Ar-condicionado split', model: 'Split 12.000 BTU', serial: 'DEMO-003', defect: 'Não gela e pinga água', diagnosis: 'Limpeza de filtros e desobstrução do dreno.', status: 'Em Andamento', createdAt: d(0, 10), labor: 150,
        parts: [{ desc: 'Higienização', qty: 1, unit: 60 }],
        checklist: [{ text: 'Filtros de ar limpos', state: 'OK' }, { text: 'Dreno e bandeja de condensado', state: 'OK' }, { text: 'Pressão do gás refrigerante', state: 'N/A' }], demo: true },
      { client: 'Cliente Exemplo — Padaria Aurora', phone: '(91) 90000-0004', address: 'Av. Demonstração, 780 — Belém/PA', equipment: 'Impressora fiscal', model: 'Térmica 80mm', serial: 'DEMO-004', defect: 'Papel travando', diagnosis: '', status: 'Aberta', createdAt: d(0, 11), checklist: [{ text: 'Inspeção visual do equipamento', state: 'N/A' }], demo: true }
    ];
  }

  function loadDemo(state, edition) {
    if (!isPro(edition)) return { ok: false, upgrade: true, error: 'Os dados de demonstração fazem parte da versão completa em ROCKET.DEV.' };
    var added = 0;
    demoOrders().forEach(function (o) {
      if (state.orders.some(function (x) { return x.demo && x.serial === o.serial; })) return;
      var r = createOrder(state, o, edition, new Date(o.createdAt));
      if (r.ok) added++;
    });
    return { ok: true, added: added };
  }

  function clearDemo(state) {
    var before = state.orders.length;
    state.orders = state.orders.filter(function (o) { return !o.demo; });
    return { ok: true, removed: before - state.orders.length };
  }

  // Dimensões finais de uma foto (máx. lado = max).
  function fitSize(w, h, max) {
    max = max || 800;
    var m = Math.max(w, h);
    if (m <= max) return { w: w, h: h };
    var k = max / m;
    return { w: Math.round(w * k), h: Math.round(h * k) };
  }

  return {
    VERSION: VERSION, SITE_URL: SITE_URL, STATUSES: STATUSES, CHECK_STATES: CHECK_STATES, FREE_LIMITS: FREE_LIMITS, TEMPLATES: TEMPLATES,
    uid: uid, num: num, round2: round2, formatBRL: formatBRL, defaultState: defaultState, formatNumber: formatNumber,
    createOrder: createOrder, updateOrder: updateOrder, setStatus: setStatus, deleteOrder: deleteOrder, findOrder: findOrder,
    addChecklistItem: addChecklistItem, applyTemplate: applyTemplate, setChecklistState: setChecklistState, checklistSummary: checklistSummary,
    addPart: addPart, removePart: removePart, calcTotals: calcTotals, fmtDate: fmtDate,
    formatWhatsApp: formatWhatsApp, whatsappLink: whatsappLink, phoneDigits: phoneDigits,
    exportCSV: exportCSV, csvCell: csvCell, exportBackup: exportBackup, importBackup: importBackup,
    summary: summary, filterOrders: filterOrders, demoOrders: demoOrders, loadDemo: loadDemo, clearDemo: clearDemo, fitSize: fitSize
  };
});
