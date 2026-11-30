// ═══════════════════════════════════════════════════════════
// Scroll hero (index.html #carScrub). Pinned: the section is ~11 screens tall and its stage
// is position:sticky. Scroll progress is split into one chapter per car. In each chapter a
// card grows from a thumbnail to the full stage (showing the car, its logo and make name),
// holds while the car and the outlined make word drift past each other, then shrinks back;
// the next chapter swaps in the next car while the card is at its smallest. Mercedes first.
//
// Reference: lusion.co (pinned, paced scenes, oversized type) and the 21st.dev "hero-scrub"
// card-scales-to-cover idea. The original component's source needs a 21st.dev login, so this
// is a from-scratch vanilla version: no GSAP, no canvas, one rAF per scroll tick. The cars come
// from the existing "Cars we fit" cards (same photos/logos), so there is one list to maintain.
// With prefers-reduced-motion (or no JS) the section stays hidden and the parts hero is first.
// ═══════════════════════════════════════════════════════════
(function carScrub() {
  var sec = document.getElementById('carScrub');
  if (!sec) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var stick = sec.querySelector('.cs-stick'), card = document.getElementById('csCard'), comp = document.getElementById('csComp');
  var word = document.getElementById('csWord'), carsBox = document.getElementById('csCars'), logos = document.getElementById('csLogos');
  var noEl = document.getElementById('csNo'), cta = document.getElementById('csCta'), ticks = document.getElementById('csTicks');
  var countEl = document.getElementById('csCount'), nameEl = document.getElementById('csName'), live = document.getElementById('csLive');
  var meta = sec.querySelector('.cs-meta'), intro = sec.querySelector('.cs-intro'), hint = sec.querySelector('.cs-hint');
  var skip = sec.querySelector('.cs-skip');

  // The cars: read from the "Cars we fit" cards, originals only (30-v3.js adds aria-hidden clones).
  var cars = [];
  Array.prototype.forEach.call(document.querySelectorAll('.v3-car-li:not([data-clone])'), function (li) {
    var b = li.querySelector('.v3-car'), im = li.querySelector('.v3-car-img'), lg = li.querySelector('.v3-car-logo'), nm = li.querySelector('.v3-car-name');
    if (!b || !im) return;
    cars.push({ make: b.getAttribute('data-make'), name: nm ? nm.textContent.trim() : b.getAttribute('data-make'), img: im.getAttribute('src'), w: im.getAttribute('width'), h: im.getAttribute('height'), logo: lg ? lg.getAttribute('src') : '' });
  });
  var N = cars.length;
  if (!N) return;
  sec.style.setProperty('--n', String(N));
  var total = String(N); if (total.length < 2) total = '0' + total;
  sec.querySelector('.cs-count span').textContent = '/ ' + total;

  var W = 0, H = 0, secTop = 0, scrollable = 1, thumb = null, f0 = 0.5, cw = 600, cur = -1, ticking = false;

  var imgs = [], logoEls = [], tickEls = [];
  cars.forEach(function (c, i) {
    var im = document.createElement('img');
    im.className = 'cs-car'; im.alt = ''; im.decoding = 'async'; im.width = +c.w || 760; im.height = +c.h || 380;
    im.setAttribute('data-src', c.img);
    carsBox.appendChild(im); imgs.push(im);
    if (c.logo) { var lg = document.createElement('img'); lg.alt = ''; lg.src = c.logo; logos.appendChild(lg); logoEls.push(lg); } else logoEls.push(null);
    var t = document.createElement('button'); t.type = 'button'; t.setAttribute('aria-label', c.name);
    t.addEventListener('click', function () { window.scrollTo(0, secTop + (i + 0.5) / N * scrollable); });
    ticks.appendChild(t); tickEls.push(t);
  });
  function hydrate(i) { var im = imgs[i]; if (im && !im.src) im.src = im.getAttribute('data-src'); }
  hydrate(0); hydrate(1);
  (window.requestIdleCallback || function (f) { setTimeout(f, 600); })(function () { for (var i = 2; i < N; i++) hydrate(i); }, { timeout: 4000 });

  function measure() {
    W = stick.clientWidth; H = stick.clientHeight;
    var mob = W < 720;
    var tw = mob ? Math.min(W * 0.66, 300) : Math.min(Math.max(W * 0.26, 300), 440);
    var th = mob ? Math.min(H * 0.27, 240) : Math.min(Math.max(H * 0.3, 210), 300);
    var cy = H * 0.6;
    thumb = { l: (W - tw) / 2, r: (W - tw) / 2, t: cy - th / 2, b: H - (cy + th / 2) };
    cw = mob ? W * 0.92 : Math.min(W * 0.58, 820);
    f0 = Math.min(0.62, (tw * 0.88) / cw);
    comp.style.width = W + 'px'; comp.style.height = H + 'px';
    comp.style.marginLeft = (-W / 2) + 'px'; comp.style.marginTop = (-H / 2) + 'px';
    comp.style.setProperty('--cw', cw + 'px');
    var r = sec.getBoundingClientRect();
    secTop = r.top + (window.pageYOffset || document.documentElement.scrollTop);
    scrollable = Math.max(1, sec.offsetHeight - H);
    fitWord(Math.max(0, cur));
  }
  function fitWord(i) {
    word.textContent = cars[i].name;
    word.style.fontSize = '100px';
    var w = word.scrollWidth || 1;
    var size = 100 * (W * 0.9) / w;
    size = Math.min(size, H * 0.34, 340);
    word.style.fontSize = size.toFixed(1) + 'px';
  }

  function ease(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * x * (x * (x * 6 - 15) + 10); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  // Chapter envelope: open 0-.28, hold .28-.72, close .72-1 (symmetrical, like the original).
  function env(t) { return t < 0.28 ? ease(t / 0.28) : t > 0.72 ? ease((1 - t) / 0.28) : 1; }

  function setCurrent(i) {
    if (i === cur) return;
    cur = i;
    imgs.forEach(function (im, k) { im.classList.toggle('is-cur', k === i); });
    logoEls.forEach(function (lg, k) { if (lg) lg.classList.toggle('is-cur', k === i); });
    tickEls.forEach(function (t, k) { t.classList.toggle('is-cur', k === i); if (k === i) t.setAttribute('aria-current', 'true'); else t.removeAttribute('aria-current'); });
    hydrate(i); hydrate(i + 1);
    fitWord(i);
    var n = String(i + 1); if (n.length < 2) n = '0' + n;
    countEl.textContent = n; nameEl.textContent = cars[i].name;
    noEl.textContent = 'No.' + n + ' / ' + total;
    cta.textContent = 'Shop ' + cars[i].name + ' parts →';
    cta.onclick = function () { if (typeof window.rdPickMake === 'function') window.rdPickMake(cars[i].make); };
    live.textContent = cars[i].name;
  }

  function render() {
    ticking = false;
    var y = window.pageYOffset || document.documentElement.scrollTop;
    var p = (y - secTop) / scrollable; p = p < 0 ? 0 : p > 1 ? 1 : p;
    var c = Math.min(N - 1e-6, p * N), i = Math.floor(c), t = c - i, e = env(t);
    setCurrent(i);
    card.style.left = lerp(thumb.l, 0, e).toFixed(1) + 'px';
    card.style.right = lerp(thumb.r, 0, e).toFixed(1) + 'px';
    card.style.top = lerp(thumb.t, 0, e).toFixed(1) + 'px';
    card.style.bottom = lerp(thumb.b, 0, e).toFixed(1) + 'px';
    card.style.borderTopWidth = lerp(4, 0, e).toFixed(1) + 'px';
    // In the thumbnail the whole car is centred in the card (the car sits low in the full-size layout,
    // so the scaled composition is lifted by its offset); the lift fades to 0 as the card opens.
    var s = lerp(f0, 1, e), ch = cw * ((+cars[i].h || 380) / (+cars[i].w || 760));
    var dy = H * (W < 720 ? 0.74 : 0.86) - ch / 2 - H / 2;     // car bottom sits at 14% (26% on phones) from the stage bottom
    comp.style.transform = 'translate(0px,' + (-dy * f0 * (1 - e)).toFixed(1) + 'px) scale(' + s.toFixed(4) + ')';
    // "Scrubbing": the car and the outlined make word drift in opposite directions across the chapter
    // (damped while the card is small so the car stays inside it).
    var amp = 0.2 + 0.8 * e;
    carsBox.style.transform = 'translate3d(' + ((0.5 - t) * W * 0.1 * amp).toFixed(1) + 'px,0,0)';
    word.style.transform = 'translateX(calc(-50% + ' + ((t - 0.5) * W * 0.16 * amp).toFixed(1) + 'px))';
    var m = (e - 0.72) / 0.28; m = m < 0 ? 0 : m > 1 ? 1 : m;
    meta.style.opacity = m.toFixed(3);
    cta.disabled = m < 0.9;
    var io = 1 - e * 3; io = io < 0 ? 0 : io;
    intro.style.opacity = io.toFixed(3);
    hint.style.opacity = (p < 0.02 ? 1 : 0).toFixed(0);
  }
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(render); } }

  // Show it, then lay it out. The first render happens before the next paint so the card never flashes at its CSS default.
  sec.hidden = false;
  document.documentElement.classList.add('cs-on');
  measure(); setCurrent(0); render();
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', function () { measure(); schedule(); });
  window.addEventListener('load', function () { measure(); schedule(); });
  // Fonts change the word's width; refit once they are in.
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); schedule(); });
  if (skip) skip.addEventListener('click', function (ev) {
    var tgt = document.getElementById('v3Scene'); if (!tgt) return;
    ev.preventDefault(); tgt.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
})();
