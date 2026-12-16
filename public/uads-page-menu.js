/* UADS "On this page" menu (v1.4.72). Lists every visible section heading of the current page in the navigation bar. */
(function () {
  'use strict';
  var root = document.querySelector('main') || document.body;
  var siteNav = document.querySelector('nav.uads-site-nav');
  var holder = null, lastSig = '', timer = 0, items = [];
  var used = Object.create(null);

  function visible(el) {
    if (el.closest('nav,footer,dialog,template,[role="dialog"],[hidden],[aria-hidden="true"],.hidden,.uads-page-menu')) return false;
    return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
  }
  function clean(t) { return String(t || '').replace(/\s+/g, ' ').replace(/^\d+\.\s*/, '').trim(); }
  function targetId(h) {
    if (h.id) return h.id;
    if (h.hasAttribute('data-menu-label')) {
      if (!h.dataset.uadsSection) {
        var b = 'section-' + (clean(h.getAttribute('data-menu-label')).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'part'), x = b, k = 2;
        while (used[x] || document.getElementById(x)) x = b + '-' + k++;
        used[x] = 1; h.dataset.uadsSection = x; h.id = x;
      }
      return h.dataset.uadsSection;
    }
    var box = h.closest('section[id],article[id]');
    if (box && box.querySelector('h1,h2') === h) return box.id;
    if (!h.dataset.uadsSection) {
      var base = 'section-' + (clean(h.textContent).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40) || 'part');
      var id = base, n = 2;
      while (used[id] || document.getElementById(id)) id = base + '-' + n++;
      used[id] = 1; h.dataset.uadsSection = id; h.id = id;
    }
    return h.dataset.uadsSection;
  }
  function collect() {
    var out = [], seen = Object.create(null);
    Array.prototype.forEach.call(root.querySelectorAll('h1,h2,[data-menu-label]'), function (h) {
      var labelled = h.hasAttribute('data-menu-label');
      if (!labelled && h.closest('[data-menu-label]')) return;
      var text = labelled ? clean(h.getAttribute('data-menu-label')) : clean(h.textContent);
      if (!text || /^loading/i.test(text) || text.length > 90 || !visible(h)) return;
      var id = targetId(h);
      if (seen[id]) return; seen[id] = 1;
      out.push({ id: id, text: text.length > 44 ? text.slice(0, 41) + '…' : text, el: h });
    });
    return out;
  }
  function remove() { if (holder && holder.parentNode) holder.parentNode.removeChild(holder); holder = null; }
  function render() {
    items = collect();
    var sig = items.map(function (i) { return i.id + '|' + i.text; }).join('~');
    if (sig === lastSig) return; lastSig = sig;
    remove();
    if (items.length < 2) return;
    var d = document.createElement('details');
    d.className = 'uads-page-menu';
    if (items.length <= 6) d.open = true;
    var s = document.createElement('summary');
    s.textContent = 'On this page (' + items.length + ')';
    var ul = document.createElement('ul');
    items.forEach(function (i) {
      var li = document.createElement('li'), a = document.createElement('a');
      a.href = '#' + i.id; a.textContent = i.text; li.appendChild(a); ul.appendChild(li);
    });
    d.appendChild(s); d.appendChild(ul);
    if (siteNav) { holder = d; siteNav.appendChild(d); }
    else {
      var wrap = document.createElement('nav');
      wrap.className = 'uads-page-menu-wrap'; wrap.setAttribute('aria-label', 'On this page');
      wrap.appendChild(d); holder = wrap;
      var header = document.querySelector('body > header,header.top');
      if (header && header.parentNode) header.parentNode.insertBefore(wrap, header.nextSibling);
      else document.body.insertBefore(wrap, document.body.firstChild);
    }
    mark();
  }
  function mark() {
    if (!holder) return;
    var cur = null;
    items.forEach(function (i) { if (i.el.getBoundingClientRect().top <= 140) cur = i.id; });
    Array.prototype.forEach.call(holder.querySelectorAll('a'), function (a) {
      if (cur && a.getAttribute('href') === '#' + cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
    });
  }
  function later() { clearTimeout(timer); timer = setTimeout(render, 200); }
  var ticking = false;
  window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(function () { ticking = false; mark(); }); } }, { passive: true });
  window.addEventListener('hashchange', later);
  if (window.MutationObserver) {
    new MutationObserver(function (m) {
      for (var i = 0; i < m.length; i++) { if (!(holder && holder.contains(m[i].target))) { later(); return; } }
    }).observe(root, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class', 'style'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render); else render();
  setTimeout(render, 800);
})();
