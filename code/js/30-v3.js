// ═══════════════════════════════════════════════════════════
// Homepage hero (index.html) — the parts fly onto the board by themselves.
// On load, --p on #v3Scene runs 0 -> 1 once over ~1.3s; the CSS in 30-v3.css moves each
// part from off-screen to its slot as a function of --p (each part has its own start
// offset, so they arrive one after another). It plays ONCE and stops: no loop, and
// scrolling does nothing to it — the hero is a normal one-screen section and the page
// continues below it. prefers-reduced-motion gets the finished board with no motion.
// Every entry point checks for its own element, so on any other page this does nothing.
// ═══════════════════════════════════════════════════════════
(function v3Scene() {
  var scene = document.getElementById('v3Scene');
  if (!scene) return;
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  // Phones (owner 2026-12-07): no fly-in, the part plates are simply in place.
  var phone = !!(window.matchMedia && matchMedia('(max-width: 719px)').matches);
  if (reduce || phone || !window.requestAnimationFrame) { scene.style.setProperty('--p', '1'); return; }

  var DURATION = 1300;   // ms for the whole arrival, stagger included
  var DELAY = 30;        // the splash is only a ~100ms grey cover now, so start almost at once
  scene.style.setProperty('--p', '0');
  function run() {
    var t0 = null;
    function frame(now) {
      if (t0 === null) t0 = now;
      var p = Math.min(1, (now - t0) / DURATION);
      scene.style.setProperty('--p', p.toFixed(4));
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  setTimeout(run, DELAY);
})();

// Cars we fit: an endless strip. The seven cards are numbered, then cloned twice so
// the track is three identical sets; 30-v3.css slides it by exactly one set and
// repeats, which loops with no jump. Clones are hidden from assistive tech and the
// tab order (the originals stay reachable). Visitors who prefer reduced motion get
// the plain swipe row (the CSS hides the clones for them).
(function v3CarLoop() {
  var row = document.querySelector('.v3-car-row');
  if (!row) return;
  var originals = Array.prototype.slice.call(row.querySelectorAll('.v3-car-li'));
  originals.forEach(function (li, i) { li.style.setProperty('--n', String(i + 1)); });
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (var copy = 0; copy < 2; copy++) {
    originals.forEach(function (li) {
      var c = li.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      c.setAttribute('data-clone', '');
      Array.prototype.forEach.call(c.querySelectorAll('button'), function (b) { b.tabIndex = -1; });
      row.appendChild(c);
    });
  }
  carSwipe(row, originals.length);

  // Phones and tablets (owner 2026-12-06: "make the moving cars more mobile friendly"):
  // a CSS transform loop cannot be swiped and cannot be paused by a finger, so at
  // <= 900px the row becomes a real horizontal scroller (class v3-swipe) that a script
  // nudges along by itself. A touch / drag / wheel pauses it, it carries on 2.5s after
  // the visitor lets go, and it re-centres on the middle copy of the three identical
  // sets so scrolling either way never reaches an end.
  function carSwipe(rowEl, count) {
    if (!count || !window.matchMedia) return;
    var mq = matchMedia('(max-width: 900px)');
    var raf = 0, last = 0, pos = 0, paused = false, resume = 0, visible = true, mine = false;
    function setW() {
      var kids = rowEl.children;
      return kids.length > count ? kids[count].offsetLeft - kids[0].offsetLeft : 0;
    }
    function normalise() {
      var w = setW(); if (!w) return;
      var sl = rowEl.scrollLeft;
      if (sl >= 2 * w) { mine = true; rowEl.scrollLeft = sl - w; }
      else if (sl < w) { mine = true; rowEl.scrollLeft = sl + w; }
      pos = rowEl.scrollLeft;
    }
    function hold(ms) {
      paused = true; clearTimeout(resume);
      resume = setTimeout(function () { normalise(); paused = false; last = 0; }, ms);
    }
    function tick(ts) {
      raf = requestAnimationFrame(tick);
      if (!last) last = ts;
      var dt = Math.min(ts - last, 60); last = ts;
      if (paused || !visible || document.hidden) return;
      pos += dt * 0.07;                         // ~70 px a second
      if (pos >= 2 * setW()) pos -= setW();
      mine = true; rowEl.scrollLeft = pos;
    }
    function on() {
      rowEl.classList.add('v3-swipe');
      requestAnimationFrame(function () { rowEl.scrollLeft = setW(); pos = rowEl.scrollLeft; });
      if (!raf) raf = requestAnimationFrame(tick);
    }
    function off() {
      rowEl.classList.remove('v3-swipe');
      cancelAnimationFrame(raf); raf = 0; rowEl.scrollLeft = 0;
    }
    rowEl.addEventListener('touchstart', function () { hold(60000); }, { passive: true });
    rowEl.addEventListener('touchend', function () { hold(2500); }, { passive: true });
    rowEl.addEventListener('touchcancel', function () { hold(2500); }, { passive: true });
    rowEl.addEventListener('wheel', function () { hold(2500); }, { passive: true });
    rowEl.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse') hold(60000); });
    rowEl.addEventListener('pointerup', function (e) { if (e.pointerType === 'mouse') hold(2500); });
    rowEl.addEventListener('focusin', function () { hold(8000); });
    rowEl.addEventListener('scroll', function () {
      if (mine) { mine = false; return; }       // our own nudge, not the visitor
      pos = rowEl.scrollLeft; hold(2500);
    }, { passive: true });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }, { threshold: 0.05 }).observe(rowEl);
    }
    function sync() { if (mq.matches) on(); else off(); }
    if (mq.addEventListener) mq.addEventListener('change', sync); else if (mq.addListener) mq.addListener(sync);
    sync();
  }
})();

// Hero side reels (owner 2026-12-06: "make couple products rotate vertically on both
// sides continuously"). Two columns of real catalogue products, one drifting up on
// the left, one drifting down on the right, built once the catalogue has loaded.
// iTrust first, then Febi (same order as the catalogue grid), one category at a time
// so the columns are not eight brake discs in a row. Wide screens only (the CSS
// hides them below 1200px); a tap opens the product. Clones are aria-hidden.
(function v3SideReels() {
  var scene = document.querySelector('.v3-stick');
  if (!scene) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // SPEED 2026-12-07: the CSS hides the columns below 1200px, but they were still built there
  // (32 items, 32 image requests). Do not build what cannot be seen.
  if (window.matchMedia && !matchMedia('(min-width: 1200px)').matches) return;
  function rank(p) {
    var b = String(p.brand || '').toLowerCase().replace(/[^a-z]/g, '');
    return (b === 'itrust' || b === 'trust') ? 0 : (b.indexOf('febi') === 0 ? 1 : 2);
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function pick() {
    if (typeof getAllProducts !== 'function' || typeof productPhoto !== 'function') return null;
    var all;
    try { all = getAllProducts(); } catch (e) { return null; }
    all = all.filter(function (p) { return p && p.id && productPhoto(p); });
    if (all.length < 16) return null;
    var byCat = {}, order = [];
    all.sort(function (a, b) { return rank(a) - rank(b); }).forEach(function (p) {
      var k = p.category || 'x';
      if (!byCat[k]) { byCat[k] = []; order.push(k); }
      byCat[k].push(p);
    });
    var out = [], i = 0;
    while (out.length < 16 && i < 40) {
      order.forEach(function (k) { if (out.length < 16 && byCat[k][i]) out.push(byCat[k][i]); });
      i++;
    }
    return out.length >= 12 ? out : null;
  }
  function item(p, clone) {
    var brand = p.brand && p.brand !== 'Generic' ? '<em>' + esc(p.brand) + '</em>' : '';
    return '<li class="v3-sr-li"' + (clone ? ' aria-hidden="true"' : '') + '><button type="button" class="v3-sr-item"' + (clone ? ' tabindex="-1"' : '') +
      ' onclick="openProduct(' + Number(p.id) + ')"><img src="' + esc(productPhoto(p)) + '" alt="" width="120" height="120" loading="lazy" decoding="async" onerror="this.closest(\'li\').style.display=\'none\'">' +
      brand + '<span>' + esc(p.name) + '</span></button></li>';
  }
  function build(list) {
    [['l', 0], ['r', 1]].forEach(function (side) {
      var mine = list.filter(function (_, i) { return i % 2 === side[1]; });
      var html = mine.map(function (p) { return item(p, false); }).join('') + mine.map(function (p) { return item(p, true); }).join('');
      var box = document.createElement('div');
      box.className = 'v3-sr v3-sr-' + side[0];
      box.setAttribute('role', 'group');
      box.setAttribute('aria-label', 'Featured parts');
      box.innerHTML = '<ul class="v3-sr-track">' + html + '</ul>';
      scene.appendChild(box);
      requestAnimationFrame(function () { box.classList.add('is-on'); });
    });
  }
  var tries = 0;
  (function wait() {
    var list = pick();
    if (list) return build(list);
    if (++tries < 100) setTimeout(wait, 200);
  })();
})();
