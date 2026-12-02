// ═══════════════════════════════════════════════════════════
// "Special" layer (2026-11-30, owner: add 3D, 21st.dev-style components, new fonts).
//   1. A real-time 3D brake disc + red caliper in the hero (Three.js r128, pinned + SRI,
//      loaded after the page is idle so it never touches LCP). Procedural geometry, no
//      model file. It spins, follows the pointer, pauses off-screen / in a hidden tab,
//      and shows one still frame for prefers-reduced-motion. If WebGL or the CDN is
//      unavailable the canvas is removed and the hero is exactly what it was.
//   2. Card effects ported by hand from 21st.dev-style components (they are React/Tailwind,
//      this site is plain JS): a cursor spotlight + a 3D tilt on the part plates, car cards
//      and product cards, and a scroll reveal on section headings.
// Every entry point checks for its own element; nothing here touches data or checkout.
// ═══════════════════════════════════════════════════════════
(function fxSpecial() {
  var reduce = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var fine = !!(window.matchMedia && matchMedia('(hover: hover) and (pointer: fine)').matches);

  /* ── 1. 3D brake disc ──────────────────────────────────────────────── */
  var THREE_SRC = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  var THREE_SRI = 'sha384-CI3ELBVUz9XQO+97x6nwMDPosPR5XvsxW2ua7N1Xeygeh1IxtgqtCkGfQY9WWdHu';
  // GLTFLoader is not on cdnjs for r128, so it comes from jsDelivr (same release, SRI-pinned).
  var LOADER_SRC = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js';
  var LOADER_SRI = 'sha384-fljlqkjWlmSFjkESkQvm77heIZpoWmXEOzlCA7kOpGUH+95Zk0yGfQieWM2q136E';
  var MODEL_URL = 'img/3d/brake-disc.glb';

  function initDisc() {
    var stick = document.querySelector('.v3-stick');
    if (!stick || document.querySelector('.fx3d')) return;
    var box = document.createElement('div');
    box.className = 'fx3d';
    box.setAttribute('aria-hidden', 'true');
    var canvas = document.createElement('canvas');
    box.appendChild(canvas);
    stick.insertBefore(box, stick.firstChild);

    function bail() { if (box.parentNode) box.parentNode.removeChild(box); }
    var s = document.createElement('script');
    s.src = THREE_SRC; s.integrity = THREE_SRI; s.crossOrigin = 'anonymous'; s.async = true;
    s.onerror = bail;
    s.onload = function () { try { build(box, canvas); } catch (e) { bail(); } };
    document.head.appendChild(s);
  }

  function build(box, canvas) {
    var T = window.THREE;
    var renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.LinearToneMapping;   // ACES washed the red out to pink
    renderer.toneMappingExposure = 0.92;
    renderer.setClearColor(0x000000, 0);

    var scene = new T.Scene();
    var camera = new T.PerspectiveCamera(30, 1, 0.1, 50);
    camera.position.set(0, 0, 6.2);

    // A small studio "environment" painted on a canvas: soft boxes and one red strip give
    // the steel something to reflect (a metal with no environment renders black).
    var ec = document.createElement('canvas'); ec.width = 1024; ec.height = 512;
    var g = ec.getContext('2d');
    var grd = g.createLinearGradient(0, 0, 0, 512);
    grd.addColorStop(0, '#c6ccd3'); grd.addColorStop(0.45, '#737a83'); grd.addColorStop(1, '#14171a');
    g.fillStyle = grd; g.fillRect(0, 0, 1024, 512);
    g.fillStyle = '#ffffff'; g.fillRect(120, 90, 190, 120); g.fillRect(640, 60, 260, 90); g.fillRect(420, 250, 120, 40);
    g.fillStyle = '#eef2f6'; g.fillRect(850, 170, 90, 150);   // (a red strip here used to tint flat steel pink)
    var envTex = new T.CanvasTexture(ec);
    envTex.mapping = T.EquirectangularReflectionMapping; envTex.encoding = T.sRGBEncoding;
    var pmrem = new T.PMREMGenerator(renderer);
    scene.environment = pmrem.fromEquirectangular(envTex).texture;
    envTex.dispose(); pmrem.dispose();

    var key = new T.DirectionalLight(0xffffff, 0.7); key.position.set(-3, 4, 5); scene.add(key);
    var rim = new T.DirectionalLight(0xdfe8ff, 0.5); rim.position.set(4, -1, -3); scene.add(rim);

    var steel = new T.MeshStandardMaterial({ color: 0xc3c9d1, metalness: 1, roughness: 0.34 });
    var steelDark = new T.MeshStandardMaterial({ color: 0x4b5058, metalness: 1, roughness: 0.55 });
    var cast = new T.MeshStandardMaterial({ color: 0x8c929a, metalness: 1, roughness: 0.62 });
    var red = new T.MeshPhysicalMaterial({ color: 0xb80f1a, metalness: 0.1, roughness: 0.34, clearcoat: 1, clearcoatRoughness: 0.12 });
    var chrome = new T.MeshStandardMaterial({ color: 0xeef1f4, metalness: 1, roughness: 0.18 });

    var root = new T.Group();        // tilts with the pointer
    var disc = new T.Group();        // spins
    root.add(disc); scene.add(root);

    // The real model: a ventilated disc (two friction rings joined by 28 vanes, hat, studs) with
    // its caliper, pads, pistons and guide pins, 10.5k triangles, CC0 (AI Object Lab "Disc brake
    // educational model"), self-hosted in img/3d/. The rotor parts go in `disc` (they spin), the
    // caliper hardware stays on `root`. Materials are ours; the file ships none.
    var rotorMat = new T.MeshStandardMaterial({ color: 0xe9edf1, metalness: 1, roughness: 0.3, envMapIntensity: 1.55 });
    var pad = new T.MeshStandardMaterial({ color: 0x26272a, metalness: 0.2, roughness: 0.92 });
    var vane = new T.MeshStandardMaterial({ color: 0x6a7079, metalness: 1, roughness: 0.58 });
    var hubMat = new T.MeshStandardMaterial({ color: 0x2b2e33, metalness: 0.9, roughness: 0.5 });
    var hose = new T.MeshStandardMaterial({ color: 0x121315, metalness: 0, roughness: 0.7 });
    function addModel(gltf) {
      var S = 1 / 2.15, parts = [];
      gltf.scene.traverse(function (o) { if (o.isMesh) parts.push(o); });
      parts.forEach(function (m) {
        var n = m.name, mat;
        if (/^rotor_/.test(n)) mat = rotorMat;
        else if (/^vent_vane/.test(n)) mat = vane;
        else if (/^hub_bell|^axle_opening/.test(n)) mat = hubMat;
        else if (/^wheel_stud|^lug_recess|^guide_pin|^hydraulic_piston/.test(n)) mat = chrome;
        else if (/^surface_mark/.test(n)) mat = steelDark;
        else if (/friction_pad|pad_backing/.test(n)) mat = pad;
        else if (/^brake_hose/.test(n)) mat = hose;
        else mat = red;                                   // caliper_body
        m.material = mat;
        if (m.geometry && !m.geometry.attributes.normal) m.geometry.computeVertexNormals();   // the file ships none (unlit = black)
        var spins = /^(rotor_|vent_vane|hub_bell|axle_opening|wheel_stud|lug_recess|surface_mark)/.test(n);
        m.parent.remove(m);
        m.scale.setScalar(S);
        (spins ? disc : root).add(m);
      });
    }
    function addProcedural() {
    // Fallback (no GLTFLoader / model file): a drilled disc + caliper built from plain geometry.
    // Friction ring: outer R 1, hub opening .44, two staggered rows of cross-drilled holes.
    var ringShape = new T.Shape(); ringShape.absarc(0, 0, 1, 0, Math.PI * 2, false);
    var hub = new T.Path(); hub.absarc(0, 0, 0.44, 0, Math.PI * 2, true); ringShape.holes.push(hub);
    [[24, 0.7, 0], [24, 0.86, 0.5]].forEach(function (row) {
      for (var i = 0; i < row[0]; i++) {
        var a = (i + row[2]) / row[0] * Math.PI * 2, p = new T.Path();
        p.absarc(Math.cos(a) * row[1], Math.sin(a) * row[1], 0.04, 0, Math.PI * 2, true);
        ringShape.holes.push(p);
      }
    });
    var ringGeo = new T.ExtrudeGeometry(ringShape, { depth: 0.14, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 1, curveSegments: 28 });
    ringGeo.translate(0, 0, -0.07);
    disc.add(new T.Mesh(ringGeo, steel));
    // Machined bands on the friction face
    [[0.5, 0.53, steelDark], [0.955, 0.985, chrome]].forEach(function (b) {
      var m = new T.Mesh(new T.RingGeometry(b[0], b[1], 64), b[2]); m.position.z = 0.0835; disc.add(m);
    });

    // Hat: a sleeve behind the ring and a bolt-hole mounting plate.
    var sleeve = new T.Mesh(new T.CylinderGeometry(0.46, 0.5, 0.22, 48, 1, true), new T.MeshStandardMaterial({ color: 0x8c929a, metalness: 1, roughness: 0.6, side: T.DoubleSide }));
    sleeve.rotation.x = Math.PI / 2; sleeve.position.z = -0.17; disc.add(sleeve);
    var capShape = new T.Shape(); capShape.absarc(0, 0, 0.5, 0, Math.PI * 2, false);
    var cHole = new T.Path(); cHole.absarc(0, 0, 0.17, 0, Math.PI * 2, true); capShape.holes.push(cHole);
    for (var b = 0; b < 5; b++) {
      var ba = b / 5 * Math.PI * 2 + Math.PI / 2, bp = new T.Path();
      bp.absarc(Math.cos(ba) * 0.33, Math.sin(ba) * 0.33, 0.05, 0, Math.PI * 2, true);
      capShape.holes.push(bp);
    }
    var cap = new T.Mesh(new T.ExtrudeGeometry(capShape, { depth: 0.045, bevelEnabled: false, curveSegments: 36 }), cast);
    cap.position.z = -0.3; disc.add(cap);

    // Caliper: an annular sector in glossy red that straddles the disc (static; the disc spins inside it).
    var r1 = 0.62, r2 = 1.17, a1 = -0.12, a2 = 0.95;
    var cs = new T.Shape();
    cs.moveTo(Math.cos(a1) * r1, Math.sin(a1) * r1);
    cs.lineTo(Math.cos(a1) * r2, Math.sin(a1) * r2);
    cs.absarc(0, 0, r2, a1, a2, false);
    cs.lineTo(Math.cos(a2) * r1, Math.sin(a2) * r1);
    cs.absarc(0, 0, r1, a2, a1, true);
    var calGeo = new T.ExtrudeGeometry(cs, { depth: 0.46, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4, curveSegments: 36 });
    calGeo.translate(0, 0, -0.23);
    var caliper = new T.Mesh(calGeo, red); root.add(caliper);
    [0.2, 0.75].forEach(function (a) {
      var bolt = new T.Mesh(new T.CylinderGeometry(0.055, 0.055, 0.06, 6), chrome);
      bolt.rotation.x = Math.PI / 2; bolt.position.set(Math.cos(a) * 0.93, Math.sin(a) * 0.93, 0.30); root.add(bolt);
    });
    }

    // Load the model, then start. Any failure (loader script, file, parse) falls back to the
    // procedural disc, so the hero never ends up empty.
    var started = false;
    function begin(gltf) {
      if (started) return; started = true;
      try { if (gltf) addModel(gltf); else addProcedural(); }
      catch (e) { while (disc.children.length) disc.remove(disc.children[0]); while (root.children.length > 1) root.remove(root.children[1]); addProcedural(); }
      start();
    }
    function loadModel() {
      var s = document.createElement('script');
      s.src = LOADER_SRC; s.integrity = LOADER_SRI; s.crossOrigin = 'anonymous'; s.async = true;
      s.onerror = function () { begin(null); };
      s.onload = function () {
        try { new T.GLTFLoader().load(MODEL_URL, begin, undefined, function () { begin(null); }); }
        catch (e) { begin(null); }
      };
      document.head.appendChild(s);
      setTimeout(function () { begin(null); }, 8000);   // slow network: show the simple disc rather than nothing
    }
    loadModel();

    function start() {
    root.rotation.set(0.22, -0.5, 0);

    // Sizing follows the box (CSS decides how big it is).
    function resize() {
      var w = box.clientWidth, h = box.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    resize();
    if (window.ResizeObserver) new ResizeObserver(resize).observe(box); else window.addEventListener('resize', resize);

    // Pointer parallax (fine pointers only; touch screens just drift on their own).
    var tx = 0, ty = 0, cx = 0, cy = 0;
    if (fine && !reduce) {
      window.addEventListener('pointermove', function (e) {
        tx = (e.clientX / window.innerWidth - 0.5) * 2;
        ty = (e.clientY / window.innerHeight - 0.5) * 2;
      }, { passive: true });
    }

    var running = false, visible = true, last = 0, t0 = performance.now();
    function frame(now) {
      if (!running) return;
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      var t = (now - t0) / 1000;
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      var idle = fine ? 0 : Math.sin(t * 0.6) * 0.18;
      root.rotation.y = -0.5 + cx * 0.4 + idle;
      root.rotation.x = 0.22 + cy * 0.25;
      disc.rotation.z -= dt * 1.1;
      renderer.render(scene, camera);
      requestAnimationFrame(frame);
    }
    function setRun(on) {
      on = on && visible && !document.hidden && !reduce;
      if (on && !running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
      else if (!on) running = false;
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; setRun(true); }, { threshold: 0.01 }).observe(box);
    }
    document.addEventListener('visibilitychange', function () { setRun(true); });
    renderer.render(scene, camera);          // first frame (and the only one under reduced motion)
    box.classList.add('is-on');
    setRun(true);
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); running = false; if (box.parentNode) box.parentNode.removeChild(box); });
    }
  }

  // Start once the page has settled, on a wide enough screen (the CSS hides the box on phones).
  if (window.matchMedia && matchMedia('(min-width: 901px)').matches) {
    var go = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 400); })(initDisc, { timeout: 2500 }); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
  }

  /* ── 2. Card spotlight + tilt (delegated, so JS-rendered product cards get it too) ── */
  if (fine && !reduce) {
    var SEL = '.v3-part, .v3-car, .product-card, .cat-card, .svc-card';
    var cur = null, raf = 0, ev = null;
    function apply() {
      raf = 0;
      if (!cur || !ev) return;
      var r = cur.getBoundingClientRect();
      var x = ev.clientX - r.left, y = ev.clientY - r.top;
      cur.style.setProperty('--mx', x + 'px'); cur.style.setProperty('--my', y + 'px');
      var px = x / r.width - 0.5, py = y / r.height - 0.5;
      var max = cur.classList.contains('product-card') ? 4 : 7;
      cur.style.transform = 'perspective(900px) translateY(-4px) rotateX(' + (-py * max).toFixed(2) + 'deg) rotateY(' + (px * max).toFixed(2) + 'deg)';
    }
    function leave(el) {
      if (!el) return;
      el.style.transform = ''; el.classList.remove('fx-on');
    }
    document.addEventListener('pointermove', function (e) {
      var el = e.target.closest ? e.target.closest(SEL) : null;
      if (el !== cur) {
        leave(cur); cur = el;
        if (cur) {
          if (!cur.querySelector(':scope > .fx-spot')) {
            if (getComputedStyle(cur).position === 'static') cur.style.position = 'relative';
            var sp = document.createElement('span'); sp.className = 'fx-spot'; sp.setAttribute('aria-hidden', 'true');
            cur.appendChild(sp);
          }
          cur.classList.add('fx-on');
        }
      }
      ev = e;
      if (cur && !raf) raf = requestAnimationFrame(apply);
    }, { passive: true });
    document.addEventListener('pointerleave', function () { leave(cur); cur = null; }, true);
    window.addEventListener('blur', function () { leave(cur); cur = null; });
  }

  /* ── 3. Scroll reveal for section headings (added by JS, so no-JS visitors see everything) ── */
  if (!reduce && 'IntersectionObserver' in window) {
    var heads = document.querySelectorAll('.v3-h2, .rd-h2, #services .section-header, .v3-finder-copy');
    var io = new IntersectionObserver(function (items) {
      items.forEach(function (it) { if (it.isIntersecting) { it.target.classList.add('fx-in'); io.unobserve(it.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });
    Array.prototype.forEach.call(heads, function (h) {
      var r = h.getBoundingClientRect();
      if (r.top < window.innerHeight) return;           // already on screen: leave alone
      h.classList.add('fx-rv'); io.observe(h);
    });
  }
})();
