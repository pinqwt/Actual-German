// ═══════════════════════════════════════════════════════════
// Car view. Clicking a car in "Cars we fit" (openCarView(button, make), wired in index.html)
// opens a full-screen overlay: the window GROWS out of the clicked card (a clip-path inset
// animated from that card's rectangle to the whole screen, with the content scaling up from
// the card's centre), then the part types fly in. Closing reverses it back into the card.
// Idea: lusion.co's pinned reveals and 21st.dev's "hero-scrub" (a card that scales to cover the
// screen). The cars, photos and logos come from the "Cars we fit" cards, and the part types from
// the hero board (#v3Board), so there is nothing to maintain twice.
// A part tile filters the catalogue to that make + category; "Shop all" filters by make only.
// Esc / X / arrows work, focus is trapped while open, page scroll is locked. With
// prefers-reduced-motion it appears and disappears without the animation.
// ═══════════════════════════════════════════════════════════
(function carView() {
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var cars = null, parts = null, root = null, el = {}, idx = 0, isOpen = false, busy = false, srcBtn = null, lastFocus = null, curAnim = null;
  var OPEN_MS = 720, CLOSE_MS = 560, EASE = 'cubic-bezier(.76, 0, .24, 1)';

  function collect() {
    cars = [];
    Array.prototype.forEach.call(document.querySelectorAll('.v3-car-li:not([data-clone])'), function (li) {
      var b = li.querySelector('.v3-car'), im = li.querySelector('.v3-car-img'), lg = li.querySelector('.v3-car-logo'), nm = li.querySelector('.v3-car-name');
      if (!b || !im) return;
      cars.push({ make: b.getAttribute('data-make'), name: nm ? nm.textContent.trim() : b.getAttribute('data-make'), img: im.getAttribute('src'), w: im.getAttribute('width') || 760, h: im.getAttribute('height') || 380, logo: lg ? lg.getAttribute('src') : '' });
    });
    parts = [];
    Array.prototype.forEach.call(document.querySelectorAll('#v3Board .v3-part'), function (b) {
      var m = /filterProducts\('([^']+)'\)/.exec(b.getAttribute('onclick') || '');
      var im = b.querySelector('img'), pn = b.querySelector('.v3-pn'), pc = b.querySelector('.v3-pc');
      if (m && im) parts.push({ cat: m[1], img: im.getAttribute('src'), name: pn ? pn.textContent : m[1], label: pc ? pc.textContent : '' });
    });
  }

  function build() {
    root = document.createElement('div');
    root.className = 'cv'; root.id = 'carView'; root.hidden = true;
    root.setAttribute('role', 'dialog'); root.setAttribute('aria-modal', 'true'); root.setAttribute('aria-labelledby', 'cvTitle');
    root.innerHTML =
      '<div class="cv-card" id="cvCard"><div class="cv-inner" id="cvInner">' +
        '<div class="cv-stage" id="cvStage">' +
          '<div class="cv-word" id="cvWord" aria-hidden="true"></div><div class="cv-floor" aria-hidden="true"></div>' +
          '<img class="cv-car" id="cvCar" alt="" decoding="async">' +
          '<div class="cv-logo" aria-hidden="true"><img id="cvLogo" alt=""></div>' +
          '<div class="cv-no"><button type="button" class="cv-nav" id="cvPrev" aria-label="Previous car"><i class="fa fa-arrow-left" aria-hidden="true"></i></button><span id="cvNo"></span><button type="button" class="cv-nav" id="cvNext" aria-label="Next car"><i class="fa fa-arrow-right" aria-hidden="true"></i></button></div>' +
        '</div>' +
        '<aside class="cv-panel" id="cvPanel">' +
          '<p class="cv-kicker">Parts for your</p><h2 class="cv-h" id="cvTitle"></h2>' +
          '<p class="cv-sub">Pick a part type and we&rsquo;ll show what we stock. Not sure what you need? Message us your VIN on WhatsApp.</p>' +
          '<ul class="cv-parts" id="cvParts"></ul>' +
          '<button type="button" class="v3-btn v3-btn-solid cv-all" id="cvAll"></button>' +
        '</aside>' +
      '</div>' +
      '<button type="button" class="cv-close" id="cvClose" aria-label="Close"><i class="fa fa-xmark" aria-hidden="true"></i></button></div>';
    document.body.appendChild(root);
    ['Card', 'Inner', 'Stage', 'Word', 'Car', 'Logo', 'Prev', 'Next', 'No', 'Panel', 'Title', 'Parts', 'All', 'Close'].forEach(function (k) { el[k] = document.getElementById('cv' + k); });
    el.Parts.innerHTML = parts.map(function (p, i) {
      return '<li><button type="button" class="cv-part" data-i="' + i + '"><img src="' + p.img + '" alt="" width="58" height="46" loading="lazy" decoding="async"><span><b>' + p.name + '</b><small>' + p.label + '</small></span></button></li>';
    }).join('');
    el.Close.addEventListener('click', function () { close(); });
    el.Prev.addEventListener('click', function () { show(idx - 1); });
    el.Next.addEventListener('click', function () { show(idx + 1); });
    el.All.addEventListener('click', function () { var mk = cars[idx].make; close(function () { if (typeof window.rdPickMake === 'function') window.rdPickMake(mk); }); });
    el.Parts.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('.cv-part') : null; if (!b) return;
      var p = parts[+b.getAttribute('data-i')], mk = cars[idx].make;
      close(function () { shopParts(mk, p.cat); });
    });
    root.addEventListener('keydown', onKey);
  }

  // Make + category together: the catalogue's two filters combine.
  function shopParts(make, cat) {
    try {
      if (typeof setMakeFilter === 'function' && typeof activeMake !== 'undefined' && activeMake !== make) setMakeFilter(make);
      if (typeof window.markMakeTiles === 'function') window.markMakeTiles(make);
      filterProducts(cat);
    } catch (e) { if (typeof window.rdPickMake === 'function') window.rdPickMake(make); }
  }

  function fitWord() {
    el.Word.style.fontSize = '100px';
    var w = el.Word.scrollWidth || 1, sw = el.Stage.clientWidth || 800;
    el.Word.style.fontSize = Math.min(100 * (sw * 0.9) / w, el.Stage.clientHeight * 0.3, 260).toFixed(1) + 'px';
  }

  function show(i) {
    idx = (i + cars.length) % cars.length;
    var c = cars[idx], n = String(idx + 1); if (n.length < 2) n = '0' + n;
    el.Word.textContent = c.name; el.Title.textContent = c.name;
    el.No.textContent = 'No.' + n + ' / ' + (cars.length < 10 ? '0' : '') + cars.length;
    el.Car.alt = ''; el.Car.width = +c.w; el.Car.height = +c.h; el.Car.src = c.img;
    el.Logo.src = c.logo || ''; el.Logo.style.display = c.logo ? '' : 'none';
    el.All.textContent = 'Shop all ' + c.name + ' parts →';
    root.setAttribute('aria-label', 'Parts for ' + c.name);
    fitWord();
  }

  function rectOf(make) {
    // the card to grow from / shrink into: the visible one for this make nearest the screen centre (the row keeps scrolling)
    var best = null, bd = 1e9, W = window.innerWidth, H = window.innerHeight;
    Array.prototype.forEach.call(document.querySelectorAll('.v3-car[data-make="' + make + '"]'), function (b) {
      var r = b.getBoundingClientRect();
      if (r.width < 20 || r.right < 0 || r.left > W || r.bottom < 0 || r.top > H) return;
      var d = Math.abs(r.left + r.width / 2 - W / 2);
      if (d < bd) { bd = d; best = r; }
    });
    return best || { left: W / 2 - 120, top: H / 2 - 90, width: 240, height: 180, right: W / 2 + 120, bottom: H / 2 + 90 };
  }
  function inset(r) {
    var W = window.innerWidth, H = window.innerHeight;
    return 'inset(' + Math.max(0, r.top).toFixed(1) + 'px ' + Math.max(0, W - r.right).toFixed(1) + 'px ' + Math.max(0, H - r.bottom).toFixed(1) + 'px ' + Math.max(0, r.left).toFixed(1) + 'px round 3px)';
  }
  function innerFrom(r) {
    var W = window.innerWidth, H = window.innerHeight;
    return 'translate(' + (r.left + r.width / 2 - W / 2).toFixed(1) + 'px,' + (r.top + r.height / 2 - H / 2).toFixed(1) + 'px) scale(.5)';
  }
  function cancel() { if (curAnim) { curAnim.forEach(function (a) { try { a.cancel(); } catch (e) {} }); curAnim = null; } }

  function open(btn, make) {
    if (isOpen || busy) return;
    if (!cars) collect();
    if (!cars.length) { if (typeof window.rdPickMake === 'function') window.rdPickMake(make); return; }
    if (!root) build();
    var i = 0; cars.forEach(function (c, k) { if (c.make === make) i = k; });
    srcBtn = btn || null; lastFocus = document.activeElement;
    show(i);
    var from = rectOf(make);
    root.hidden = false; isOpen = true;
    document.documentElement.classList.add('cv-lock');
    fitWord();
    if (reduce || !el.Card.animate) { el.Close.focus(); return; }
    busy = true;
    var items = Array.prototype.slice.call(el.Parts.children);
    curAnim = [
      el.Card.animate([{ clipPath: inset(from) }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: OPEN_MS, easing: EASE, fill: 'both' }),
      el.Inner.animate([{ transform: innerFrom(from) }, { transform: 'none' }], { duration: OPEN_MS, easing: EASE, fill: 'both' }),
      // the panel and the part tiles arrive once the window is mostly open
      el.Panel.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: OPEN_MS * 0.55, easing: 'ease-out', fill: 'both' })
    ];
    items.forEach(function (li, k) {
      curAnim.push(li.animate([{ opacity: 0, transform: 'translateY(26px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: OPEN_MS * 0.6 + k * 45, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'both' }));
    });
    curAnim[0].onfinish = function () { busy = false; cancel(); el.Close.focus(); };
  }

  function finish(cb) {
    root.hidden = true; isOpen = false; busy = false; cancel();
    document.documentElement.classList.remove('cv-lock');
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus({ preventScroll: true }); } catch (e) {} }
    if (cb) cb();
  }
  function close(cb) {
    if (!isOpen || busy) return;
    if (reduce || !el.Card.animate) { finish(cb); return; }
    busy = true;
    var to = rectOf(cars[idx].make);
    cancel();
    // release the scroll lock right away so the follow-up scroll to the catalogue works under the closing animation
    document.documentElement.classList.remove('cv-lock');
    curAnim = [
      el.Card.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: inset(to) }], { duration: CLOSE_MS, easing: EASE, fill: 'both' }),
      el.Inner.animate([{ transform: 'none' }, { transform: innerFrom(to) }], { duration: CLOSE_MS, easing: EASE, fill: 'both' }),
      el.Panel.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: 'both' })
    ];
    if (cb) setTimeout(cb, 150);
    curAnim[0].onfinish = function () { finish(null); };
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'ArrowLeft') { show(idx - 1); return; }
    if (e.key === 'ArrowRight') { show(idx + 1); return; }
    if (e.key !== 'Tab') return;
    var f = root.querySelectorAll('button:not([disabled])'); if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  window.addEventListener('resize', function () { if (isOpen) fitWord(); });

  window.openCarView = open;
  window.closeCarView = function () { close(); };
})();
