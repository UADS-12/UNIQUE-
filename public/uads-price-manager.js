/* UADS admin price setter (v1.4.72): set a price with one small form; only prices that have been set are listed. */
(function () {
  'use strict';
  var LABELS = { MTN: 'MTN', TELECEL: 'Telecel', AT: 'AT' };
  var NETS = ['MTN', 'TELECEL', 'AT'];
  var S = { P: [], NB: [], CB: [], CN: [], pr: { mode: 'normal', markupPercent: 0 }, filter: 'ALL', busy: false, all: false };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function $id(i) { return document.getElementById(i); }
  function netKey(name) {
    var n = String(name || '').trim().toLowerCase();
    if (n === 'mtn') return 'MTN';
    if (/telecel|vodafone/.test(n)) return 'TELECEL';
    if (/^(at|airteltigo|airtel ?tigo|airtel-tigo)$/.test(n)) return 'AT';
    return String(name || '').trim() || 'Other';
  }
  function netLabel(k) { return LABELS[k] || k; }
  function art(k) { return k === 'AT' ? 'an ' : 'a '; }
  function num(v) { var s = String(v == null ? '' : v).trim().replace(',', '.'); if (s === '') return null; var n = Number(s); return isFinite(n) ? n : NaN; }
  function customer(base) {
    var b = Number(base); if (!isFinite(b) || b <= 0) return null;
    var v = S.pr.mode === 'percentage' ? b * (1 + Number(S.pr.markupPercent || 0) / 100) : b;
    return Number(v.toFixed(2));
  }
  function money(n) { return 'GH₵ ' + Number(n).toFixed(2); }
  function mtnRow(gb) { for (var i = 0; i < S.P.length; i++) if (Number(S.P[i].gb) === Number(gb)) return S.P[i]; return null; }
  function nbRow(net, gb) { for (var i = 0; i < S.NB.length; i++) if (netKey(S.NB[i].network) === net && Number(S.NB[i].gb) === Number(gb)) return S.NB[i]; return null; }
  function baseOf(net, gb) { var r = net === 'MTN' ? mtnRow(gb) : nbRow(net, gb); var p = r ? Number(r.price) : NaN; return isFinite(p) && p > 0 ? p : null; }

  /* The list: only bundles that already have a price. */
  function items() {
    var out = [];
    S.P.forEach(function (p) { if (Number(p.price) > 0) out.push({ kind: 'mtn', net: 'MTN', id: p.gb, size: p.gb, label: p.gb + 'GB', base: Number(p.price), active: !!p.active, code: p.supplier_code || '', desc: p.description || '' }); });
    S.NB.forEach(function (b) { if (Number(b.price) > 0) out.push({ kind: 'nb', net: netKey(b.network), id: b.id, size: b.gb, label: b.gb + 'GB', base: Number(b.price), active: !!b.active, code: b.code || '', desc: b.description || '' }); });
    S.CB.forEach(function (b) { if (Number(b.base_price) > 0) out.push({ kind: 'flex', net: netKey(b.network), id: b.id, size: b.data_size_value, label: (b.bundle_name || 'Bundle') + (b.data_size_label ? ' · ' + b.data_size_label : ''), base: Number(b.base_price), active: !!b.active, code: '', desc: b.description || '' }); });
    out.sort(function (a, b) {
      var x = NETS.indexOf(a.net), y = NETS.indexOf(b.net); x = x < 0 ? 9 : x; y = y < 0 ? 9 : y;
      return x - y || String(a.net).localeCompare(String(b.net)) || (Number(a.size) || 0) - (Number(b.size) || 0);
    });
    return out;
  }
  var CUR = [];

  function sizeOptions(net, keep) {
    var h = '<option value="">Choose a size</option>';
    for (var g = 1; g <= 30; g++) {
      var b = baseOf(net, g);
      h += '<option value="' + g + '"' + (String(keep) === String(g) ? ' selected' : '') + '>' + g + 'GB' + (b ? ' — set: ' + money(b) : '') + '</option>';
    }
    return h;
  }
  function formHtml() {
    return '<div class="pm-form">' +
      '<div><label for="pmNet">Network</label><select id="pmNet" onchange="pmNetChange()">' + NETS.map(function (k) { return '<option value="' + k + '">' + esc(netLabel(k)) + '</option>'; }).join('') + '</select></div>' +
      '<div><label for="pmSize">Size</label><select id="pmSize" onchange="pmSizeChange()">' + sizeOptions('MTN') + '</select></div>' +
      '<div><label for="pmPrice">Base price (GH₵)</label><input id="pmPrice" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 27.50" oninput="pmLive()"></div>' +
      '<div id="pmCodeBox"><label for="pmCode" id="pmCodeLabel">Supplier bundle code (optional)</label><input id="pmCode" maxlength="300" autocomplete="off" placeholder="Only needed for automatic delivery"></div>' +
      '<p class="pm-live" id="pmLive" aria-live="polite">Customer will pay: —</p>' +
      '<div class="pm-go"><button type="button" class="o" id="pmSet" onclick="pmSet()">Set price</button></div>' +
      '</div>';
  }
  function manyHtml() {
    return '<details class="pm-tools"><summary>Set many sizes at once</summary><div class="pm-form">' +
      '<div><label for="pmMNet">Network</label><select id="pmMNet">' + NETS.map(function (k) { return '<option value="' + k + '">' + esc(netLabel(k)) + '</option>'; }).join('') + '</select></div>' +
      '<div><label for="pmFrom">From (GB)</label><input id="pmFrom" type="number" min="1" max="30" step="1" inputmode="numeric" value="1"></div>' +
      '<div><label for="pmTo">To (GB)</label><input id="pmTo" type="number" min="1" max="30" step="1" inputmode="numeric" value="30"></div>' +
      '<div><label for="pmPerGb">Price per GB (GH₵)</label><input id="pmPerGb" type="text" inputmode="decimal" placeholder="e.g. 5.50"></div>' +
      '<div class="pm-go"><button type="button" class="o" onclick="pmMany()">Set these sizes</button></div></div>' +
      '<p class="small">Each size gets price × GB. For Telecel and AT, only sizes that already exist (from your supplier catalogue or added before) are changed.</p></details>';
  }
  function chip(r) { return r.active ? '<span class="pm-chip pm-on">On sale</span>' : '<span class="pm-chip pm-off">Hidden</span>'; }
  function listHtml() {
    CUR = items();
    var counts = { ALL: CUR.length }; CUR.forEach(function (r) { counts[r.net] = (counts[r.net] || 0) + 1; });
    if (S.filter !== 'ALL' && !counts[S.filter]) S.filter = 'ALL';
    var show = CUR.map(function (r, i) { return { r: r, i: i }; }).filter(function (x) { return S.filter === 'ALL' || x.r.net === S.filter; });
    var on = CUR.filter(function (r) { return r.active; }).length, total = show.length;
    if (!S.all && show.length > 8) show = show.slice(0, 8);
    var h = '<h4>Prices you have set (' + CUR.length + ')</h4>';
    if (!CUR.length) return h + '<p class="pm-empty">No prices set yet. Use the form above to set your first price.</p>';
    h += '<p class="small">' + on + ' on sale · ' + (CUR.length - on) + ' hidden. Sizes with no price are not listed.</p>';
    if (Object.keys(counts).length > 2) {
      h += '<div class="pm-filters" role="group" aria-label="Show prices for">' + ['ALL'].concat(Object.keys(counts).filter(function (k) { return k !== 'ALL'; })).map(function (k) {
        return '<button type="button" class="pm-filter" aria-pressed="' + (k === S.filter) + '" onclick="pmFilter(' + esc(JSON.stringify(k)) + ')">' + (k === 'ALL' ? 'All' : esc(netLabel(k))) + ' (' + counts[k] + ')</button>';
      }).join('') + '</div>';
    }
    h += '<div class="pm-scroll"><table class="pm-table"><caption class="pm-sr">Prices you have set</caption><thead><tr><th scope="col">Bundle</th><th scope="col">Customer pays</th><th scope="col">Status</th><th scope="col">Actions</th></tr></thead><tbody>';
    show.forEach(function (x) {
      var r = x.r, c = customer(r.base);
      h += '<tr><th scope="row">' + esc(netLabel(r.net)) + ' ' + esc(r.label) + '</th>' +
        '<td><b>' + (c === null ? '—' : money(c)) + '</b>' + (S.pr.mode === 'percentage' ? '<br><span class="small">Base ' + money(r.base) + '</span>' : '') + '</td>' +
        '<td>' + chip(r) + '</td>' +
        '<td class="pm-actions"><button type="button" class="g" onclick="pmEditRow(' + x.i + ')">Edit</button><button type="button" class="g" onclick="pmToggle(' + x.i + ')">' + (r.active ? 'Hide' : 'Show') + '</button><button type="button" class="g" onclick="pmRemove(' + x.i + ')">Remove</button></td></tr>';
    });
    h += '</tbody></table></div>';
    if (total > 8) h += '<button type="button" class="g pm-more-btn" onclick="pmToggleAll()">' + (S.all ? 'Show fewer' : 'Show all ' + total) + '</button>';
    return h;
  }
  function view() {
    return '<h3>Set prices</h3><p class="small">1. Choose the network and size. 2. Type your base price. 3. Press <b>Set price</b>. ' +
      (S.pr.mode === 'percentage' ? 'Customers pay the base price plus ' + Number(S.pr.markupPercent || 0) + '%.' : 'Customers pay the price you type.') + ' The price then shows in the list below.</p>' +
      formHtml() + manyHtml() + '<div id="pmOut" class="msg" aria-live="polite"></div><div id="pmList">' + listHtml() + '</div>';
  }
  function say(msg, err) { var o = $id('pmOut'); if (o) { o.innerHTML = msg; o.className = err ? 'msg err' : 'msg'; } }
  function paintList() { var l = $id('pmList'); if (l) l.innerHTML = listHtml(); }
  function paintSizes() { var n = $id('pmNet'), s = $id('pmSize'); if (n && s) { var keep = s.value; s.innerHTML = sizeOptions(n.value, keep); } }

  async function reload() {
    var a = await Promise.all([api('GET', '/admin/products'), api('GET', '/admin/network-bundles'), api('GET', '/admin/catalogue/bundles'), api('GET', '/admin/catalogue/networks')]);
    if (a[0].ok) S.P = a[0].j || []; if (a[1].ok) S.NB = a[1].j || []; if (a[2].ok) S.CB = a[2].j || []; if (a[3].ok) S.CN = a[3].j || [];
    paintSizes(); paintList();
  }
  function busy(on) { S.busy = on; ['pmSet'].forEach(function (i) { var b = $id(i); if (b) b.disabled = on; }); }

  async function saveMtn(gb, price, active, code) {
    var p = mtnRow(gb); if (!p) return { ok: false, j: { error: 'Bundle not found.' } };
    return api('PUT', '/admin/products/' + gb, { price: price, active: active, supplier_code: code == null ? (p.supplier_code || '') : code, description: p.description || '' });
  }

  window.pmShell = function (P, NB, CB, CN, PR) {
    S.P = P || []; S.NB = NB || []; S.CB = CB || []; S.CN = CN || []; if (PR) S.pr = PR; S.busy = false;
    return '<div class="box pm" id="pmRoot">' + view() + '</div>';
  };
  window.pmNetChange = function () { paintSizes(); $id('pmPrice').value = ''; window.pmSizeChange(); };
  window.pmSizeChange = function () {
    var net = $id('pmNet').value, gb = $id('pmSize').value, b = gb ? baseOf(net, gb) : null, code = $id('pmCode'), lab = $id('pmCodeLabel');
    $id('pmPrice').value = b ? String(b) : '';
    if (net === 'MTN') { var p = gb ? mtnRow(gb) : null; lab.textContent = 'Supplier bundle code (optional)'; code.disabled = false; code.value = p && p.supplier_code ? p.supplier_code : ''; code.placeholder = 'Only needed for automatic delivery'; }
    else { var r = gb ? nbRow(net, gb) : null; if (r) { lab.textContent = 'Supplier bundle code (already saved)'; code.value = r.code; code.disabled = true; } else { lab.textContent = 'Supplier bundle code (required for a new size)'; code.value = ''; code.disabled = false; code.placeholder = 'Exact code from your supplier'; } }
    window.pmLive();
  };
  window.pmLive = function () {
    var v = num(($id('pmPrice') || {}).value), el = $id('pmLive'); if (!el) return;
    var c = v === null || isNaN(v) ? null : customer(v);
    el.textContent = 'Customer will pay: ' + (c === null ? '—' : money(c));
  };
  window.pmFilter = function (k) { S.filter = k; S.all = false; paintList(); };
  window.pmToggleAll = function () { S.all = !S.all; paintList(); };
  window.pmSet = async function () {
    if (S.busy) return;
    var net = $id('pmNet').value, gb = Number($id('pmSize').value), price = num($id('pmPrice').value), code = String($id('pmCode').value || '').trim();
    if (!gb) { say('Choose a size first.', true); return; }
    if (price === null || isNaN(price) || price <= 0 || price > 10000) { say('Type a price above 0 (up to 10000).', true); return; }
    var res, exists = net !== 'MTN' && nbRow(net, gb);
    if (net !== 'MTN' && !exists && !/^[A-Za-z0-9_-]{2,60}$/.test(code)) { say('Enter the supplier bundle code for this new size (letters, numbers, - or _).', true); return; }
    busy(true); say('Saving…', false);
    try {
      if (net === 'MTN') res = await saveMtn(gb, price, true, code);
      else if (exists) res = await api('PATCH', '/admin/network-bundles/' + exists.id, { price: price, active: true });
      else res = await api('POST', '/admin/network-bundles', { network: net, code: code.toUpperCase(), gb: gb, price: price, description: '' });
    } catch (e) { res = { ok: false, j: { error: 'Network problem. Try again.' } }; }
    busy(false);
    if (!res.ok) { say(esc((res.j && res.j.error) || 'Could not save the price.'), true); return; }
    await reload();
    var c = customer(price);
    say('Saved: ' + esc(netLabel(net)) + ' ' + gb + 'GB base price ' + money(price) + ' (customer pays ' + money(c) + '). It is now in the list below.', false);
    window.pmSizeChange();
  };
  window.pmEditRow = function (i) {
    var r = CUR[i]; if (!r) return;
    if (r.kind === 'flex') { say('Edit this bundle in “Flexible catalogue manager” below, or press Hide/Remove here.', false); return; }
    $id('pmNet').value = r.net; paintSizes(); $id('pmSize').value = String(r.size); window.pmSizeChange();
    var f = $id('pmPrice'); f.scrollIntoView({ block: 'center' }); f.focus(); f.select();
    say('Editing ' + esc(netLabel(r.net)) + ' ' + esc(r.label) + '. Change the price and press Set price.', false);
  };
  window.pmToggle = async function (i) {
    var r = CUR[i]; if (!r || S.busy) return; var res;
    busy(true);
    try {
      if (r.kind === 'mtn') res = await saveMtn(r.id, r.base, !r.active, null);
      else if (r.kind === 'nb') res = await api('PATCH', '/admin/network-bundles/' + r.id, { active: !r.active });
      else res = await api('PATCH', '/admin/catalogue/bundles/' + r.id, { active: !r.active });
    } catch (e) { res = { ok: false, j: { error: 'Network problem. Try again.' } }; }
    busy(false);
    if (!res.ok) { say(esc((res.j && res.j.error) || 'Could not change this bundle.'), true); return; }
    await reload(); say(esc(netLabel(r.net)) + ' ' + esc(r.label) + (r.active ? ' is now hidden from customers.' : ' is now on sale.'), false);
  };
  window.pmRemove = async function (i) {
    var r = CUR[i]; if (!r || S.busy) return;
    if (!window.confirm('Remove the price for ' + netLabel(r.net) + ' ' + r.label + '? It will be hidden from customers until you set a price again.')) return;
    var res; busy(true);
    try {
      if (r.kind === 'mtn') res = await saveMtn(r.id, null, false, null);
      else if (r.kind === 'nb') res = await api('PATCH', '/admin/network-bundles/' + r.id, { price: null, active: false });
      else res = await api('PATCH', '/admin/catalogue/bundles/' + r.id, { base_price: null, active: false });
    } catch (e) { res = { ok: false, j: { error: 'Network problem. Try again.' } }; }
    busy(false);
    if (!res.ok) { say(esc((res.j && res.j.error) || 'Could not remove the price.'), true); return; }
    await reload(); say('Price removed for ' + esc(netLabel(r.net)) + ' ' + esc(r.label) + '.', false);
  };
  window.pmMany = async function () {
    if (S.busy) return;
    var net = $id('pmMNet').value, from = Number($id('pmFrom').value), to = Number($id('pmTo').value), per = num($id('pmPerGb').value);
    if (!Number.isInteger(from) || !Number.isInteger(to) || from < 1 || to > 30 || from > to) { say('Choose a size range between 1 and 30 GB (From must not be above To).', true); return; }
    if (per === null || isNaN(per) || per <= 0) { say('Type a price per GB above 0.', true); return; }
    var todo = [], skipped = 0;
    for (var g = from; g <= to; g++) {
      var price = Number((per * g).toFixed(2)); if (price > 10000) { skipped++; continue; }
      if (net === 'MTN') todo.push({ g: g, price: price }); else { var r = nbRow(net, g); if (r) todo.push({ g: g, price: price, id: r.id }); else skipped++; }
    }
    if (!todo.length) { say('Nothing to set. ' + (net === 'MTN' ? '' : 'No ' + esc(netLabel(net)) + ' sizes exist in that range yet; add them one by one first.'), true); return; }
    if (!window.confirm('Set ' + todo.length + ' ' + netLabel(net) + ' sizes (' + todo[0].g + 'GB to ' + todo[todo.length - 1].g + 'GB) at GH₵ ' + per + ' per GB?')) return;
    busy(true); var ok = 0, fail = [];
    for (var n = 0; n < todo.length; n++) {
      var t = todo[n], res;
      try { res = net === 'MTN' ? await saveMtn(t.g, t.price, true, null) : await api('PATCH', '/admin/network-bundles/' + t.id, { price: t.price, active: true }); }
      catch (e) { res = { ok: false, j: { error: 'Network problem.' } }; }
      if (res.ok) ok++; else fail.push(t.g + 'GB: ' + esc((res.j && res.j.error) || 'not saved'));
    }
    busy(false); await reload();
    say('Set ' + ok + ' ' + esc(netLabel(net)) + ' size' + (ok === 1 ? '' : 's') + '.' + (skipped ? ' ' + skipped + ' skipped (no such size yet).' : '') + (fail.length ? '<br>Not saved:<br>' + fail.join('<br>') : ''), fail.length > 0);
  };
})();
