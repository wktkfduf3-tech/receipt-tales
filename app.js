/* Receipt Tales - DOM layer. Only textContent / createElement, never innerHTML. */
(function () {
  'use strict';
  var T = window.Tales;
  var KEY = 'receipt-tales-v2';
  var $ = function (id) { return document.getElementById(id); };

  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(raw) ? raw.filter(valid) : [];
    } catch (e) { return []; }
  }
  function valid(e) {
    return e && typeof e.shop === 'string' && typeof e.item === 'string' &&
      typeof e.amount === 'number' && isFinite(e.amount) && typeof e.at === 'number';
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(entries)); }

  var entries = load();

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  Object.keys(T.KINDS).forEach(function (k) {
    var o = el('option', null, T.KINDS[k].label);
    o.value = k;
    $('kind').appendChild(o);
  });

  function renderWeek() {
    var w = T.week(entries, Date.now());
    var box = $('week');
    box.textContent = '';
    box.appendChild(el('div', null, w.line));
    if (w.count) {
      box.appendChild(el('div', null, w.count + ' receipts, ' + w.total.toFixed(2) + ' spent across ' + w.shops + ' shops.'));
      var bar = el('div', 'bar');
      Object.keys(w.byKind).forEach(function (k) {
        var seg = el('span');
        seg.style.flex = String(w.byKind[k] || 0.0001);
        seg.style.background = T.KINDS[k].color;
        seg.title = T.KINDS[k].label + ': ' + w.byKind[k].toFixed(2);
        bar.appendChild(seg);
      });
      box.appendChild(bar);
    }
  }

  function renderList() {
    var list = $('list');
    list.textContent = '';
    var sorted = entries.slice().sort(function (a, b) { return b.at - a.at; });
    var lastDay = '';
    sorted.forEach(function (e) {
      var day = new Date(e.at).toDateString();
      if (day !== lastDay) { list.appendChild(el('div', 'day', day)); lastDay = day; }
      var t = T.tale(e, entries);
      var card = el('div', 'tale');
      card.style.setProperty('--c', T.KINDS[t.kind].color);
      var x = el('button', 'x', '×');
      x.title = 'Remove this receipt';
      x.addEventListener('click', function () {
        entries = entries.filter(function (o) { return o !== e; });
        save(); render();
      });
      card.appendChild(x);
      card.appendChild(el('span', 'amt', e.amount.toFixed(2)));
      card.appendChild(el('div', 'who', e.shop + ' writes:'));
      card.appendChild(el('div', null, t.text));
      list.appendChild(card);
    });
  }

  function render() { renderWeek(); renderList(); }

  $('f').addEventListener('submit', function (ev) {
    ev.preventDefault();
    var amount = parseFloat($('amt').value);
    var shop = $('shop').value.trim(), item = $('item').value.trim();
    if (!shop || !item || !isFinite(amount) || amount < 0) return;
    entries.push({ shop: shop.slice(0, 40), item: item.slice(0, 60), amount: amount, kind: T.kindOf($('kind').value), at: Date.now() });
    save();
    $('item').value = ''; $('amt').value = '';
    render();
  });

  $('exp').addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(entries, null, 2)], { type: 'application/json' });
    var a = el('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'receipt-tales.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });

  $('demo').addEventListener('click', function () {
    entries = entries.concat(T.sample(Date.now()));
    save(); render();
  });

  render();
})();
