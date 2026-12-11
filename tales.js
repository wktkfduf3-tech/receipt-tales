/* Receipt Tales - pure story logic (no DOM). Works in the browser and in Node tests. */
(function (root) {
  'use strict';

  var KINDS = {
    bakery:   { label: 'Bakery',      color: '#c0763a', greet: 'The ovens were still warm', thanks: 'Bread tastes better when someone is waiting for it.' },
    cafe:     { label: 'Cafe',        color: '#8b5e3c', greet: 'The kettle sang', thanks: 'Come and sit a little longer next time.' },
    grocery:  { label: 'Grocery',     color: '#6b8f71', greet: 'The shelves were half restocked', thanks: 'We will keep your usual things in the front row.' },
    pharmacy: { label: 'Pharmacy',    color: '#4f7cac', greet: 'The counter light was on', thanks: 'Take care of yourself, neighbour.' },
    books:    { label: 'Books & paper', color: '#7a5c9e', greet: 'The pages smelled new', thanks: 'Tell us how the story ends.' },
    street:   { label: 'Street food', color: '#d0533f', greet: 'The pan was sizzling', thanks: 'The next one is already on the fire.' },
    repair:   { label: 'Repair & tools', color: '#5d6b74', greet: 'The tools were laid out', thanks: 'Things last longer when they get fixed.' },
    other:    { label: 'Other shop',  color: '#9a8a6a', greet: 'The door bell rang', thanks: 'We hope to see you again.' }
  };

  function kindOf(k) { return KINDS[k] ? k : 'other'; }

  function partOfDay(h) {
    if (h < 6) return 'before sunrise';
    if (h < 11) return 'in the morning';
    if (h < 15) return 'around lunchtime';
    if (h < 19) return 'in the afternoon';
    return 'near closing time';
  }

  function ordinal(n) {
    var s = ['th', 'st', 'nd', 'rd'], v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  function sameShop(a, b) { return a.trim().toLowerCase() === b.trim().toLowerCase(); }

  var DAY = 86400000;

  /* Build the shop's diary line for one receipt, using only receipts that came before it. */
  function tale(entry, history) {
    var k = KINDS[kindOf(entry.kind)];
    var before = history.filter(function (e) { return sameShop(e.shop, entry.shop) && e.at < entry.at; });
    var visit = before.length + 1;
    var when = partOfDay(new Date(entry.at).getHours());
    var parts = [];

    if (visit === 1) {
      parts.push(k.greet + ' ' + when + ' when a new face walked in.');
    } else {
      var last = before[before.length - 1];
      var gap = Math.floor((entry.at - last.at) / DAY);
      var gapText = gap <= 0 ? 'again the same day' : gap === 1 ? 'back after one day' : 'back after ' + gap + ' days';
      parts.push(k.greet + ' ' + when + '. Our ' + ordinal(visit) + ' visit from this neighbour, ' + gapText + '.');
    }

    var avg = before.length ? before.reduce(function (s, e) { return s + e.amount; }, 0) / before.length : 0;
    if (before.length && entry.amount > avg * 1.5) {
      parts.push('They took home ' + entry.item + ', more than usual. Something to celebrate?');
    } else if (before.length && entry.amount < avg * 0.5) {
      parts.push('Just ' + entry.item + ' today. Small visits still keep our lights on.');
    } else {
      parts.push('They chose ' + entry.item + '.');
    }

    if (visit >= 5) parts.push('By now we know the sound of their footsteps.');
    else if (visit >= 3) parts.push('We are starting to recognise them.');
    else parts.push(k.thanks);

    return { text: parts.join(' '), visit: visit, kind: kindOf(entry.kind) };
  }

  /* Summary of the last 7 days ending at `now`. */
  function week(entries, now) {
    var from = now - 7 * DAY;
    var recent = entries.filter(function (e) { return e.at > from && e.at <= now; });
    var byKind = {}, byShop = {}, total = 0;
    recent.forEach(function (e) {
      var k = kindOf(e.kind);
      byKind[k] = (byKind[k] || 0) + e.amount;
      var key = e.shop.trim();
      byShop[key] = (byShop[key] || 0) + 1;
      total += e.amount;
    });
    var shops = Object.keys(byShop);
    var regular = shops.sort(function (a, b) { return byShop[b] - byShop[a]; })[0] || null;
    var line;
    if (!recent.length) line = 'Add a receipt to hear from your first shop.';
    else if (shops.length === 1) line = 'Only ' + regular + ' heard from you this week. Maybe say hello to a neighbour shop too.';
    else line = shops.length + ' shops wrote in your diary this week. ' + regular + ' saw you most (' + byShop[regular] + ' visits).';
    return { count: recent.length, total: Math.round(total * 100) / 100, byKind: byKind, shops: shops.length, regular: regular, line: line };
  }

  function sample(now) {
    var h = 3600000;
    return [
      { shop: 'Corner Bakery', item: 'two rolls', amount: 40, kind: 'bakery', at: now - 6 * DAY - 15 * h },
      { shop: 'Maa Tara Tea Stall', item: 'ginger tea', amount: 15, kind: 'cafe', at: now - 5 * DAY - 8 * h },
      { shop: 'Corner Bakery', item: 'a loaf', amount: 45, kind: 'bakery', at: now - 4 * DAY - 15 * h },
      { shop: 'Fresh Basket', item: 'vegetables for the week', amount: 320, kind: 'grocery', at: now - 3 * DAY - 6 * h },
      { shop: 'Corner Bakery', item: 'a birthday cake', amount: 450, kind: 'bakery', at: now - 2 * DAY - 14 * h },
      { shop: 'Page Turner', item: 'a notebook', amount: 60, kind: 'books', at: now - 1 * DAY - 4 * h },
      { shop: 'Maa Tara Tea Stall', item: 'tea and biscuits', amount: 25, kind: 'cafe', at: now - 2 * h }
    ];
  }

  var api = { KINDS: KINDS, kindOf: kindOf, partOfDay: partOfDay, ordinal: ordinal, tale: tale, week: week, sample: sample, DAY: DAY };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Tales = api;
})(this);
