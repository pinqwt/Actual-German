/*
 * landing-pages.js — static SEO landing pages for German Expert (Sharjah).
 * ---------------------------------------------------------------------------
 * Required by generate-product-pages.js, which passes in the live catalog and
 * writes whatever this returns. Pure functions, no I/O, no dependencies.
 *
 *   make/<make>.html            one per car make        ("BMW spare parts in Sharjah")
 *   make/<make>-<model>.html    one per model           (noindex, see INDEX_MODEL_PAGES)
 *   <category>/index.html       one per part category   ("Brake parts in Sharjah")
 *   <category>/<make>/index.html one per category x make that holds >= MIN_COMBO products
 *                               ("BMW brake parts in Sharjah")
 *   ar/index.html, ar/<category>/index.html, ar/make/<make>.html   Arabic versions (hreflang pairs)
 *   guides/index.html, guides/<slug>.html   buying / maintenance guides (scripts/guides-content.js)
 *
 * The make -> model -> generation data is the old WordPress site category
 * tree (scripts/data/vehicle-tree.json). The pages carry real, visible copy,
 * a FAQPage + BreadcrumbList + CollectionPage JSON-LD, internal links in every
 * direction and any in-catalog products that fit the make, so they are useful
 * landing pages rather than empty shells. All internal links and assets are
 * ABSOLUTE (SITE_BASE) so pages at any folder depth work the same.
 * ---------------------------------------------------------------------------
 */
'use strict';

const TREE = require('./data/vehicle-tree.json');
const GUIDES = require('./guides-content.js');

const CATEGORIES = [
  { slug: 'engine', label: 'Engine parts', ar: 'قطع المحرك', groups: [],
    items: ['V belts', 'Timing belts', 'Fuel injectors', 'Fuel pumps', 'Engine mountings', 'Gaskets and seals'],
    blurb: 'Belts, injectors, mountings, gaskets and the other wear items that keep a German engine running properly.' },
  { slug: 'brakes', label: 'Brake parts', ar: 'قطع الفرامل', groups: ['Brake system'],
    items: [], blurb: 'Brake pads, discs and related parts for Mercedes-Benz, BMW, Audi, Volkswagen, Porsche and Range Rover.' },
  { slug: 'suspension', label: 'Suspension parts', ar: 'قطع نظام التعليق', groups: [],
    items: ['Shock absorbers', 'Control arms', 'Tie rods', 'Rubber mounts and bushes', 'Stabiliser links'],
    blurb: 'Shock absorbers, control arms, tie rods and rubber mounts for a quiet, stable ride.' },
  { slug: 'filters', label: 'Filters', ar: 'الفلاتر', groups: [],
    items: ['Oil filters', 'Air filters', 'Fuel filters', 'AC / cabin filters'],
    blurb: 'Oil, air, fuel and cabin filters for routine servicing.' },
  { slug: 'electrical', label: 'Electrical parts', ar: 'الكهرباء', groups: ['Electrical system', 'Heating and ventilation'],
    items: [], blurb: 'Alternators, spark plugs, ignition coils, blower motors and other electrical parts.' },
  { slug: 'cooling', label: 'Cooling and A/C parts', ar: 'قطع التبريد والتكييف', groups: ['Engine cooling system', 'Air conditioning (A/C)'],
    items: [], blurb: 'Radiators, water pumps, thermostats, expansion tanks and A/C parts — important for Sharjah summers.' },
  { slug: 'oils-fluids', label: 'Oils and fluids', ar: 'الزيوت والسوائل', groups: [],
    items: ['Engine oil', 'Coolant / antifreeze', 'Brake fluid', 'Gear and transmission oil'],
    blurb: 'Engine oils, coolant and other fluids for servicing your car.' },
  { slug: 'transmission', label: 'Transmission parts', ar: 'قطع ناقل الحركة', groups: [],
    items: ['Gear mountings', 'Clutch parts', 'Gearbox seals'],
    blurb: 'Gearbox mountings, clutch parts and seals.' },
  { slug: 'exhaust', label: 'Exhaust parts', ar: 'قطع العادم', groups: ['Exhaust system'],
    items: [], blurb: 'Exhaust pipes and fittings.' },
  { slug: 'body-lights', label: 'Body parts and lighting', ar: 'قطع الهيكل والإضاءة', groups: ['Body components', 'Lighting and signaling'],
    items: ['Wipers'], blurb: 'Bumpers, grilles, mirrors, headlights, tail lamps and other body and lighting parts.' },
  { slug: 'accessories', label: 'Accessories', ar: 'الإكسسوارات', groups: ['Exterior', 'Interior'],
    items: [], blurb: 'Floor mats, roof racks, mud flaps, running boards and other accessories.' }
];

const GROUP = (name) => TREE.partGroups.find((g) => g.name === name);
const catItems = (c) => c.items.concat(...c.groups.map((n) => (GROUP(n) || { items: [] }).items));
// First guide that covers a category (used by product pages to link a relevant guide).
const guideFor = (catSlug) => GUIDES.find((g) => g.cats.indexOf(catSlug) !== -1) || null;

const UI_EN = { wa: 'Ask on WhatsApp', call: 'Call +971 52 536 4791', faqH: 'Common questions', brand: 'GERMAN EXPERT',
  foot: '<a href="__HOME__" style="color:inherit"><strong>German Expert</strong></a> (German Xpert) Auto Spare Parts Co. Sharjah — authorized auto spare parts distributor, Sharjah, United Arab Emirates. Tel +971 52 538 7296 · WhatsApp +971 52 536 4791' };
const UI_AR = { wa: 'اسأل عبر واتساب', call: 'اتصل +971 52 536 4791', faqH: 'أسئلة شائعة', brand: 'جيرمان إكسبرت',
  foot: '<a href="__HOME__ar/" style="color:inherit"><strong>جيرمان إكسبرت</strong></a> لقطع غيار السيارات — موزع معتمد لقطع غيار السيارات في الشارقة، الإمارات العربية المتحدة. هاتف +971 52 538 7296 · واتساب +971 52 536 4791' };

const MIN_COMBO = 3;   // a category x make page needs at least this many products, or it is not written

module.exports = function buildLandingPages(ctx) {
  const { SITE_BASE, products, wa, esc, clip, slugify } = ctx;
  const pages = [];
  // Model pages (/make/<make>-<model>.html) list the SAME products as their make
  // page (fitment is make-level only), so 66 of them differ by one word: thin,
  // near-duplicate "doorway" pages that dilute the site and compete with the
  // homepage for brand searches. They stay reachable but are noindex and out of
  // the sitemap. Set true only once models have their own fitment data.
  const INDEX_MODEL_PAGES = false;
  const waLink = (text) => 'https://wa.me/' + wa + '?text=' + encodeURIComponent(text);
  const jsonld = (o) => JSON.stringify(o);
  const makes = TREE.makes;
  const makeUrl = (m) => SITE_BASE + 'make/' + m.slug + '.html';
  const modelSlug = (m, md) => m.slug + '-' + slugify(md.name);
  const modelUrl = (m, md) => SITE_BASE + 'make/' + modelSlug(m, md) + '.html';
  // Category pages live at /<slug>/ (owner 2026-12-08: germanxpert.com/<category>/<product>);
  // the old /category/<slug>.html files are redirect stubs written by generate-product-pages.js.
  const catUrl = (c) => SITE_BASE + c.slug + '/';
  const comboUrl = (c, m) => SITE_BASE + c.slug + '/' + m.slug + '/';
  const arHome = SITE_BASE + 'ar/';
  const arCatUrl = (c) => SITE_BASE + 'ar/' + c.slug + '/';
  const arMakeUrl = (m) => SITE_BASE + 'ar/make/' + m.slug + '.html';
  const guideUrl = (g) => SITE_BASE + 'guides/' + g.slug + '.html';

  const fitsMake = (p, m) => (p.makes || []).indexOf(m.fitSlug || m.slug) !== -1;
  // iTrust first, then Febi, then the rest (owner 2026-12-06); the storefront
  // grid in code/js/02-catalog-render.js uses the same order.
  const brandRank = (p) => {
    const b = String(p.brand || '').toLowerCase().replace(/[^a-z]/g, '');
    if (b === 'itrust' || b === 'trust') return 0;
    if (b.indexOf('febi') === 0) return 1;
    return 2;
  };
  const altOf = (p) => {
    const b = p.brand && p.brand !== 'Generic' ? p.brand : '';
    const has = (s) => String(p.name).toLowerCase().indexOf(String(s).toLowerCase()) !== -1;
    return ((b && !has(b) ? b + ' ' : '') + p.name + (p.sku && !/^SKU-d+$/.test(p.sku) && !has(p.sku) ? ' ' + p.sku : '')).trim();
  };
  const productList = (list, heading) => {
    if (!list.length) return '';
    list = list.slice().sort((a, b) => brandRank(a) - brandRank(b));
    return `<section class="blk"><h2>${esc(heading)}</h2><ul class="plist">${list.slice(0, 24).map((p) =>
      `<li><a href="${esc(SITE_BASE + p.href)}">${esc(p.name)}</a><span>${esc(p.sku)}</span></li>`).join('')}</ul></section>`;
  };
  // Photo-card grid of every product in a list (p.href = path from the site root, set by the
  // generator), with a small search box. Same iTrust -> Febi -> rest order as the storefront.
  // o = { h: heading, ph: search placeholder, none: "nothing matches" text }
  const productGrid = (list, o) => {
    if (!list.length) return '';
    list = list.slice().sort((a, b) => brandRank(a) - brandRank(b));
    const items = list.map((p) => {
      const brand = p.brand && p.brand !== 'Generic' ? p.brand : '';
      const img = /^https?:\/\//.test(p.image || '')
        ? `<img src="${esc(p.image)}" alt="${esc(altOf(p))}" width="160" height="160" loading="lazy" decoding="async" />` : '<span class="noimg"></span>';
      return `<li data-t="${esc((p.name + ' ' + brand + ' ' + p.sku).toLowerCase())}"><a href="${esc(SITE_BASE + p.href)}">${img}` +
        (brand ? `<em>${esc(brand)}</em>` : '') + `<b>${esc(p.name)}</b><small>${esc(p.sku)}</small></a></li>`;
    }).join('');
    return `<section class="blk"><h2>${esc(o.h)} <span class="cnt" id="cnt">${list.length}</span></h2>
<input class="fil" id="fil" type="search" placeholder="${esc(o.ph)}" aria-label="${esc(o.ph)}" autocomplete="off" />
<ul class="pgrid" id="pg">${items}</ul>
<p id="none" hidden>${esc(o.none)}</p>
<script>(function(){var i=document.getElementById('fil'),l=document.querySelectorAll('#pg li'),n=document.getElementById('cnt'),z=document.getElementById('none');i.addEventListener('input',function(){var q=i.value.toLowerCase().trim().split(/\\s+/).filter(Boolean),c=0;l.forEach(function(li){var t=li.getAttribute('data-t'),ok=q.every(function(w){return t.indexOf(w)>-1});li.hidden=!ok;if(ok)c++});n.textContent=c;z.hidden=c>0})})();</script></section>`;
  };
  const gridEn = (list, label) => productGrid(list, { h: label + ' in our catalogue', ph: 'Search ' + label.toLowerCase() + ' by name or part number', none: 'Nothing matches. Message us on WhatsApp and we will find it for you.' });
  const gridAr = (list, label) => productGrid(list, { h: label + ' في الكتالوج', ph: 'ابحث بالاسم أو رقم القطعة', none: 'لا توجد نتائج. راسلنا على واتساب وسنجد لك القطعة.' });

  const BIZ = {
    '@type': ['AutoPartsStore', 'AutoRepair'], '@id': SITE_BASE + '#business',
    name: 'German Expert Auto Spare Parts Co. Sharjah', url: SITE_BASE, telephone: ['+971 52 536 4791', '+971 52 538 7296'],
    address: { '@type': 'PostalAddress', streetAddress: 'Industrial Area', addressLocality: 'Sharjah', addressRegion: 'Sharjah', addressCountry: 'AE' },
    openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'], opens: '08:00', closes: '21:00' }],
    hasMap: 'https://www.google.com/maps/search/?api=1&query=German+Expert+Auto+Spare+Parts+Co+Sharjah+Industrial+Area+Sharjah'
  };

  function shell(o) {
    const lang = o.lang || 'en';
    const ui = lang === 'ar' ? UI_AR : UI_EN;
    const crumbs = o.crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c[0], item: c[1] }));
    const hasFaq = !!(o.faq && o.faq.length);
    const faq = hasFaq ? {
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: o.faq.map((f) => ({ '@type': 'Question', name: f[0], acceptedAnswer: { '@type': 'Answer', text: f[1] } }))
    } : null;
    const coll = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: o.h1, description: o.desc, url: o.url, inLanguage: lang,
      isPartOf: { '@type': 'WebSite', name: 'German Expert', alternateName: ['German Xpert', 'GermanXpert'], url: SITE_BASE },
      about: BIZ };
    const bc = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: crumbs };
    const lds = [coll, bc].concat(hasFaq ? [faq] : []).concat(o.ld || []);
    const alts = (o.alts || []).map((a) => `<link rel="alternate" hreflang="${a[0]}" href="${esc(a[1])}" />`).join('\n  ');
    const out = `<!DOCTYPE html>
<html lang="${lang}" dir="${lang === 'ar' ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="color-scheme" content="light" />
  <title>${esc(o.title)}</title>
  <meta name="description" content="${esc(o.desc)}" />
  <meta name="keywords" content="${esc(o.keywords)}" />
  <link rel="canonical" href="${esc(o.url)}" />
  ${alts}
  <meta name="robots" content="${o.noindex ? 'noindex, follow' : 'index, follow'}" />
  <meta name="geo.region" content="AE-SH" />
  <meta name="geo.placename" content="Sharjah" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="German Expert" />
  <meta property="og:locale" content="${lang === 'ar' ? 'ar_AE' : 'en_US'}" />
  <meta property="og:title" content="${esc(o.title)}" />
  <meta property="og:description" content="${esc(o.desc)}" />
  <meta property="og:url" content="${esc(o.url)}" />
  <meta property="og:image" content="${SITE_BASE}og-image.jpg" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(o.title)}" />
  <meta name="twitter:description" content="${esc(o.desc)}" />
  <meta name="twitter:image" content="${SITE_BASE}og-image.jpg" />
  <link rel="icon" href="${SITE_BASE}favicon.png" sizes="any" />
  <link rel="apple-touch-icon" href="${SITE_BASE}apple-touch-icon.png" />
${lds.map((l) => `  <script type="application/ld+json">${jsonld(l)}</script>`).join('\n')}
  <style>
    :root{--red:#c1121f;--ink:#1a1a1a;--mut:#6b7280;--line:#e5e7eb}
    body{margin:0;font-family:system-ui,-apple-system,Segoe UI,Roboto,Arial,sans-serif;color:var(--ink);background:#f6f7f9;line-height:1.65}
    .hd{display:flex;align-items:center;gap:12px;padding:12px 20px;background:#16191f;border-bottom:3px solid var(--red)}
    .hd a{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:800;letter-spacing:1px;font-size:15px}
    .hd img{height:40px;width:40px;border-radius:50%}
    main{max-width:960px;margin:0 auto;padding:22px 20px 40px}
    .crumb{font-size:13px;color:var(--mut);margin:0 0 16px}.crumb a{color:var(--mut);text-decoration:none}
    h1{font-size:28px;line-height:1.25;margin:0 0 6px}
    .ar{font-size:18px;color:var(--mut);margin:0 0 14px}
    h2{font-size:20px;margin:0 0 10px}
    .blk{background:#fff;border:1px solid var(--line);border-radius:14px;padding:20px;margin:16px 0}
    .lead{font-size:16px;color:#374151;margin:0 0 14px}
    .chips{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:8px}
    .chips li a,.chips li span{display:inline-block;font-size:14px;color:#1f2937;background:#f3f4f6;border:1px solid var(--line);border-radius:8px;padding:6px 12px;text-decoration:none}
    .chips li a:hover{border-color:var(--red);color:var(--red)}
    .plist{list-style:none;margin:0;padding:0}.plist li{display:flex;justify-content:space-between;gap:12px;padding:8px 0;border-bottom:1px solid #f0f0f0}
    .plist a{color:var(--ink);font-weight:600;text-decoration:none}.plist span{color:var(--mut);font-size:13px}
    .fil{width:100%;box-sizing:border-box;padding:11px 14px;font-size:15px;border:1px solid var(--line);border-radius:8px;margin:0 0 14px}
    .pgrid{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(168px,1fr));gap:12px}
    .pgrid li[hidden]{display:none}
    .pgrid a{display:flex;flex-direction:column;gap:3px;height:100%;box-sizing:border-box;padding:10px;background:#fff;border:1px solid var(--line);border-radius:8px;text-decoration:none;color:var(--ink)}
    .pgrid a:hover{border-color:var(--red)}
    .pgrid img,.pgrid .noimg{width:100%;aspect-ratio:1;object-fit:contain;background:#fafafa;border-radius:6px;display:block}
    .pgrid em{font-style:normal;font-size:11px;font-weight:700;letter-spacing:.5px;color:var(--red);text-transform:uppercase}
    .pgrid b{font-size:13px;line-height:1.35}
    .pgrid small{font-size:12px;color:var(--mut)}
    .cnt{font-size:14px;color:var(--mut);font-weight:600}
    .btn{display:inline-block;background:var(--red);color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:10px;margin:4px 8px 4px 0}
    html[dir=rtl] .btn{margin:4px 0 4px 8px}
    .btn.alt{background:#16191f}
    .gl{list-style:none;margin:0;padding:0;display:grid;gap:12px}
    .gl a{display:block;padding:14px 16px;background:#fff;border:1px solid var(--line);border-radius:10px;text-decoration:none;color:var(--ink)}
    .gl a:hover{border-color:var(--red)}.gl b{display:block;font-size:16px}.gl span{font-size:14px;color:var(--mut)}
    .blk p{margin:0 0 12px}
    details{border-top:1px solid var(--line);padding:10px 0}summary{cursor:pointer;font-weight:700}
    footer{max-width:960px;margin:0 auto;padding:20px;color:var(--mut);font-size:13px}
    @media(max-width:640px){h1{font-size:23px}}
  </style>
</head>
<body>
  <header class="hd"><a href="${lang === 'ar' ? arHome : SITE_BASE}"><img src="${SITE_BASE}logo.jpg" alt="" width="40" height="40" /> ${ui.brand}</a></header>
  <main>
    <nav class="crumb">${o.crumbs.map((c, i) => i === o.crumbs.length - 1 ? esc(c[0]) : `<a href="${esc(c[1])}">${esc(c[0])}</a>`).join(' &rsaquo; ')}</nav>
    <h1>${esc(o.h1)}</h1>
    ${o.ar ? `<p class="ar" lang="ar" dir="rtl">${esc(o.ar)}</p>` : ''}
    <div class="blk"><p class="lead">${o.lead}</p>
      <a class="btn" href="${esc(waLink(o.waText))}">${ui.wa}</a><a class="btn alt" href="tel:+${wa}">${ui.call}</a></div>
${o.body}
${hasFaq ? `    <section class="blk"><h2>${ui.faqH}</h2>
${o.faq.map((f) => `      <details><summary>${esc(f[0])}</summary><p>${esc(f[1])}</p></details>`).join('\n')}
    </section>` : ''}
  </main>
  <footer>${ui.foot.replace(/__HOME__/g, SITE_BASE)}</footer>
</body>
</html>
`;
    // Right-to-left pages: keep phone numbers in left-to-right order (a bare "+971 52 536 4791" renders reversed).
    if (lang !== 'ar') return out;
    const i = out.indexOf('<body>');
    return out.slice(0, i) + out.slice(i).replace(/\+971 \d\d \d{3} \d{4}/g,'<bdi dir="ltr">$&</bdi>');
  }

  // Brand name as the anchor text of the breadcrumb link to the homepage: it tells
  // Google which page is "German Expert", so the homepage wins that search.
  const home = ['German Expert', SITE_BASE];
  // Only categories that actually hold products get a page or a link: the empty
  // ones (accessories, exhaust...) used to rank in Google ahead of the homepage.
  const liveCats = CATEGORIES.filter((c) => products.some((p) => p.category === c.slug));
  const catLinks = () => liveCats.map((c) => `<li><a href="${catUrl(c)}">${esc(c.label)}</a></li>`).join('');
  // Category x make pages that have enough products to be worth a page.
  const comboList = (c, m) => products.filter((p) => p.category === c.slug && fitsMake(p, m));
  const combos = new Set();
  for (const c of liveCats) for (const m of makes) if (comboList(c, m).length >= MIN_COMBO) combos.add(c.slug + '|' + m.slug);
  const hasCombo = (c, m) => combos.has(c.slug + '|' + m.slug);
  const guideChips = (list) => list.length
    ? `<section class="blk"><h2>Helpful guides</h2><ul class="chips">${list.map((g) => `<li><a href="${guideUrl(g)}">${esc(g.h1)}</a></li>`).join('')}</ul></section>` : '';
  const faqCommon = (what) => [
    ['How do I make sure I get the right part for my ' + what + '?',
      'Send us your chassis (VIN) number or a photo of the old part on WhatsApp at +971 52 536 4791 and we will match the exact part number for your ' + what + ' before you buy.'],
    ['Where can I buy ' + what + ' spare parts in Sharjah?',
      'German Expert Auto Spare Parts Co. is in Sharjah. You can visit us, call +971 52 538 7296, or message us on WhatsApp.'],
    ['Do you deliver across Sharjah?', 'Yes — message us on WhatsApp with your area and we will confirm the delivery time.'],
    ['Do you sell genuine parts?', 'We are an authorized distributor of auto spare parts in Sharjah, supplying genuine and OEM-quality parts. Tell us which you prefer and we will quote accordingly.']
  ];
  const faqAr = (what) => [
    ['كيف أتأكد من القطعة المناسبة لسيارتي' + (what ? ' ' + what : '') + '؟',
      'أرسل لنا رقم الشاصيه (VIN) أو صورة القطعة القديمة على واتساب +971 52 536 4791 وسنطابق رقم القطعة قبل الشراء.'],
    ['أين أشتري قطع غيار ' + (what || 'السيارات الألمانية') + ' في الشارقة؟',
      'جيرمان إكسبرت لقطع غيار السيارات في الشارقة. يمكنك زيارتنا أو الاتصال على +971 52 538 7296 أو مراسلتنا على واتساب.'],
    ['هل توصلون داخل الشارقة؟', 'نعم، أرسل لنا منطقتك على واتساب وسنؤكد موعد التوصيل.'],
    ['هل تبيعون قطعاً أصلية؟', 'نحن موزع معتمد لقطع غيار السيارات في الشارقة ونوفر قطعاً أصلية وبجودة الأصلية. أخبرنا بما تفضله وسنعطيك السعر المناسب.']
  ];

  // ── make pages + model pages ──────────────────────────────────────────────
  for (const m of makes) {
    const fit = products.filter((p) => fitsMake(p, m));
    const modelList = m.models.length
      ? `<section class="blk"><h2>${esc(m.label)} models we supply parts for</h2><ul class="chips">${m.models.map((md) =>
          `<li><a href="${modelUrl(m, md)}">${esc(m.label + ' ' + md.name)}</a></li>`).join('')}</ul></section>`
      : '';
    const trucks = m.trucks ? ' We also stock Mercedes truck and commercial vehicle parts.' : '';
    const kwEn = [`${m.label} spare parts Sharjah`, `${m.short} auto parts Sharjah`, `${m.label} genuine parts Sharjah`, `${m.short} parts Sharjah`,
      `${m.label} service parts Sharjah`, 'auto spare parts Sharjah', 'German Expert Auto Spare Parts Sharjah'];
    const byType = liveCats.map((c) => hasCombo(c, m)
      ? `<li><a href="${comboUrl(c, m)}">${esc(m.label + ' ' + c.label.toLowerCase())}</a></li>`
      : `<li><a href="${catUrl(c)}">${esc(c.label)}</a></li>`).join('');
    pages.push({
      rel: 'make/' + m.slug + '.html', priority: '0.8', changefreq: 'weekly',
      html: shell({
        url: makeUrl(m),
        alts: [['en', makeUrl(m)], ['ar', arMakeUrl(m)], ['x-default', makeUrl(m)]],
        title: clip(`${m.label} Spare Parts Sharjah | German Expert`, 65),
        desc: clip(`Genuine ${m.label} spare parts in Sharjah from German Expert Auto Spare Parts Co., Sharjah — brakes, engine, suspension, cooling, electrical and more.`, 158),
        keywords: kwEn.concat([`قطع غيار ${m.ar} الشارقة`, `${m.ar} قطع غيار السيارات الشارقة`, 'جيرمان إكسبرت قطع غيار السيارات الشارقة']).join(', '),
        h1: `${m.label} Spare Parts in Sharjah`,
        ar: `قطع غيار ${m.ar} في الشارقة — جيرمان إكسبرت لقطع غيار السيارات`,
        lead: `German Expert Auto Spare Parts Co. supplies ${esc(m.label)} spare parts from Sharjah — service items such as filters and brake pads, and engine, suspension, cooling and electrical parts.${esc(trucks)} Tell us your model and chassis number and we will find the right part.`,
        waText: `Hi, I need parts for my ${m.label}`,
        crumbs: [home, [m.label + ' parts', makeUrl(m)]],
        faq: faqCommon(m.label),
        body: modelList +
          productList(fit, `${m.label} parts in our catalogue`) +
          `<section class="blk"><h2>Browse ${esc(m.label)} parts by type</h2><ul class="chips">${byType}</ul></section>` +
          guideChips(GUIDES)
      })
    });

    for (const md of m.models) {
      const full = m.label + ' ' + md.name;
      const gens = md.gens.length
        ? `<section class="blk"><h2>${esc(full)} generations</h2><p>We can supply parts for these ${esc(full)} versions:</p><ul class="chips">${md.gens.map((g) => `<li><span>${esc(g)}</span></li>`).join('')}</ul></section>`
        : '';
      const sib = m.models.filter((x) => x !== md);
      const siblings = sib.length
        ? `<section class="blk"><h2>Other ${esc(m.label)} models</h2><ul class="chips">${sib.map((x) => `<li><a href="${modelUrl(m, x)}">${esc(x.name)}</a></li>`).join('')}</ul></section>`
        : '';
      pages.push({
        rel: 'make/' + modelSlug(m, md) + '.html', priority: '0.7', changefreq: 'weekly',
        noindex: !INDEX_MODEL_PAGES,
        html: shell({
          noindex: !INDEX_MODEL_PAGES,
          url: modelUrl(m, md),
          title: clip(`${full} Spare Parts Sharjah | German Expert`, 65),
          desc: clip(`${full} spare parts in Sharjah${md.gens.length ? ' (' + md.gens.slice(0, 3).join(', ') + (md.gens.length > 3 ? ' and more' : '') + ')' : ''} — German Expert Auto Spare Parts Co., Sharjah.`, 158),
          keywords: [`${full} parts Sharjah`, `${full} spare parts Sharjah`, `${m.short} ${md.name} auto parts Sharjah`, `${m.label} parts Sharjah`, 'auto spare parts Sharjah']
            .concat(md.gens.slice(0, 4).map((g) => `${full} ${g.replace(/\s*\(.*$/, '')} parts Sharjah`)).concat([`قطع غيار ${m.ar} الشارقة`]).join(', '),
          h1: `${full} Spare Parts in Sharjah`,
          ar: `قطع غيار ${m.ar} ${md.name} في الشارقة`,
          lead: `Looking for ${esc(full)} spare parts in Sharjah? German Expert Auto Spare Parts Co. in Sharjah supplies brake, engine, suspension, cooling, electrical and service parts for the ${esc(full)}. Send us your chassis (VIN) number on WhatsApp and we will match the exact part.`,
          waText: `Hi, I need parts for my ${full}`,
          crumbs: [home, [m.label + ' parts', makeUrl(m)], [md.name, modelUrl(m, md)]],
          faq: faqCommon(full),
          body: gens + productList(fit, `${m.label} parts in our catalogue`) + siblings +
            `<section class="blk"><h2>Parts for the ${esc(full)} by type</h2><ul class="chips">${catLinks()}</ul></section>`
        })
      });
    }
  }

  // ── category pages ────────────────────────────────────────────────────────
  for (const c of liveCats) {
    const items = catItems(c);
    const list = products.filter((p) => p.category === c.slug);
    const makeChips = makes.map((m) => hasCombo(c, m)
      ? `<li><a href="${comboUrl(c, m)}">${esc(m.label + ' ' + c.label.toLowerCase())}</a></li>`
      : `<li><a href="${makeUrl(m)}">${esc(m.label)}</a></li>`).join('');
    pages.push({
      rel: c.slug + '/index.html', loc: c.slug + '/', catSlug: c.slug, priority: '0.7', changefreq: 'weekly',
      html: shell({
        url: catUrl(c),
        alts: [['en', catUrl(c)], ['ar', arCatUrl(c)], ['x-default', catUrl(c)]],
        title: clip(`${c.label} Sharjah | German Expert`, 65),
        desc: clip(`${c.label} for German and European cars in Sharjah — ${c.blurb}`, 158),
        keywords: [`${c.label} Sharjah`, `${c.label.toLowerCase()} for German cars Sharjah`, 'European auto parts Sharjah', 'auto spare parts Sharjah', 'Sharjah industrial area'].concat(items.slice(0, 6).map((i) => `${i} Sharjah`)).concat([`${c.ar} الشارقة`]).join(', '),
        h1: `${c.label} in Sharjah`,
        ar: `${c.ar} في الشارقة — جيرمان إكسبرت لقطع غيار السيارات`,
        lead: esc(c.blurb) + ' Available from German Expert Auto Spare Parts Co., Sharjah — send us your car and chassis number and we will find the right part.',
        waText: `Hi, I need ${c.label.toLowerCase()} for my car`,
        crumbs: [home, [c.label, catUrl(c)]],
        faq: faqCommon('car'),
        body: (items.length ? `<section class="blk"><h2>What we supply</h2><ul class="chips">${items.map((i) => `<li><span>${esc(i)}</span></li>`).join('')}</ul></section>` : '') +
          gridEn(list, c.label) +
          `<section class="blk"><h2>Shop ${esc(c.label.toLowerCase())} by car make</h2><ul class="chips">${makeChips}</ul></section>` +
          guideChips(GUIDES.filter((g) => g.cats.indexOf(c.slug) !== -1).concat(GUIDES.filter((g) => g.cats.indexOf(c.slug) === -1)).slice(0, 3))
      })
    });
  }

  // ── category x make pages ("BMW brake parts in Sharjah") ───────────────────
  for (const c of liveCats) {
    for (const m of makes) {
      if (!hasCombo(c, m)) continue;
      const list = comboList(c, m);
      const lc = c.label.toLowerCase();
      const full = `${m.label} ${lc}`;
      const brands = [];
      list.slice().sort((a, b) => brandRank(a) - brandRank(b)).forEach((p) => {
        if (p.brand && p.brand !== 'Generic' && brands.indexOf(p.brand) === -1) brands.push(p.brand);
      });
      const sup = catItems(c).slice(0, 4).map((s) => s.toLowerCase());
      const otherMakes = makes.filter((x) => x !== m && hasCombo(c, x));
      const otherCats = liveCats.filter((x) => x !== c);
      const g = guideFor(c.slug);
      pages.push({
        rel: c.slug + '/' + m.slug + '/index.html', loc: c.slug + '/' + m.slug + '/', priority: '0.7', changefreq: 'weekly',
        html: shell({
          url: comboUrl(c, m),
          title: clip(`${m.label} ${lc} Sharjah | German Expert`, 65),
          desc: clip(`${full} in Sharjah: ${list.length} items${brands.length ? ' from ' + brands.slice(0, 3).join(', ') : ''}. German Expert Auto Spare Parts Co., Sharjah. Send your VIN on WhatsApp.`, 158),
          keywords: [`${full} Sharjah`, `${m.short} ${lc} Sharjah`, `${m.label} ${lc} genuine Sharjah`, `${m.label} spare parts Sharjah`, 'auto spare parts Sharjah'].concat([`${c.ar} ${m.ar} الشارقة`]).join(', '),
          h1: `${m.label} ${c.label} in Sharjah`,
          ar: `${c.ar} ${m.ar} في الشارقة — جيرمان إكسبرت لقطع غيار السيارات`,
          lead: `German Expert Auto Spare Parts Co. in Sharjah lists ${list.length} ${esc(full)} in its catalogue${brands.length ? ', from brands including ' + esc(brands.slice(0, 3).join(', ')) : ''}.${sup.length ? ' Typical items: ' + esc(sup.join(', ')) + '.' : ''} Send us your ${esc(m.label)} model and chassis number and we will confirm the exact part.`,
          waText: `Hi, I need ${lc} for my ${m.label}`,
          crumbs: [home, [c.label, catUrl(c)], [`${m.label} ${lc}`, comboUrl(c, m)]],
          faq: [
            [`Do you have ${full} in Sharjah?`, `Our catalogue lists ${list.length} items for ${m.label} in this category. Stock changes, so message us on WhatsApp to confirm the part you need is available.`],
            [`How do I know which ${m.label} part fits my car?`, 'Send the chassis (VIN) number or a photo of the old part on WhatsApp at +971 52 536 4791 and we will match the exact part number before you buy.']
          ].concat(faqCommon(m.label).slice(2)),
          body: gridEn(list, `${m.label} ${c.label}`) +
            (otherMakes.length ? `<section class="blk"><h2>${esc(c.label)} for other makes</h2><ul class="chips">${otherMakes.map((x) => `<li><a href="${comboUrl(c, x)}">${esc(x.label)}</a></li>`).join('')}</ul></section>` : '') +
            `<section class="blk"><h2>Other ${esc(m.label)} parts</h2><ul class="chips">${otherCats.map((x) => hasCombo(x, m)
              ? `<li><a href="${comboUrl(x, m)}">${esc(m.label + ' ' + x.label.toLowerCase())}</a></li>`
              : `<li><a href="${catUrl(x)}">${esc(x.label)}</a></li>`).join('')}<li><a href="${makeUrl(m)}">All ${esc(m.label)} parts</a></li></ul></section>` +
            guideChips(g ? [g] : [])
        })
      });
    }
  }

  // ── Arabic pages (hreflang pairs of the English ones) ──────────────────────
  const arCats = liveCats.map((c) => `<li><a href="${arCatUrl(c)}">${esc(c.ar)}</a></li>`).join('');
  const arMakes = makes.map((m) => `<li><a href="${arMakeUrl(m)}">${esc('قطع غيار ' + m.ar)}</a></li>`).join('');
  pages.push({
    rel: 'ar/index.html', loc: 'ar/', priority: '0.7', changefreq: 'weekly',
    html: shell({
      lang: 'ar', url: arHome,
      alts: [['en', SITE_BASE], ['ar', arHome], ['x-default', SITE_BASE]],
      title: 'قطع غيار السيارات الألمانية في الشارقة | جيرمان إكسبرت',
      desc: 'جيرمان إكسبرت لقطع غيار السيارات في الشارقة: مرسيدس، بي إم دبليو، أودي، فولكس فاجن، بورشه، جاكوار، رنج روفر وتويوتا. تصفح حسب نوع القطعة أو الماركة.',
      keywords: 'قطع غيار السيارات الشارقة, قطع غيار مرسيدس الشارقة, قطع غيار بي ام دبليو الشارقة, قطع غيار أودي الشارقة, قطع غيار فولكس فاجن الشارقة, جيرمان إكسبرت, الشارقة الصناعية',
      h1: 'قطع غيار السيارات الألمانية في الشارقة',
      lead: 'جيرمان إكسبرت لقطع غيار السيارات في الشارقة توفر قطع غيار مرسيدس وبي إم دبليو وأودي وفولكس فاجن وبورشه وجاكوار ورنج روفر وتويوتا. أرسل لنا طراز سيارتك ورقم الشاصيه وسنجد لك القطعة المناسبة.',
      waText: 'مرحباً، أحتاج قطع غيار لسيارتي',
      crumbs: [['جيرمان إكسبرت', SITE_BASE], ['العربية', arHome]],
      faq: faqAr(''),
      body: `<section class="blk"><h2>تصفح حسب نوع القطعة</h2><ul class="chips">${arCats}</ul></section>` +
        `<section class="blk"><h2>تصفح حسب الماركة</h2><ul class="chips">${arMakes}</ul></section>` +
        `<section class="blk"><p><a href="${SITE_BASE}">English version</a></p></section>`
    })
  });
  for (const c of liveCats) {
    const list = products.filter((p) => p.category === c.slug);
    pages.push({
      rel: 'ar/' + c.slug + '/index.html', loc: 'ar/' + c.slug + '/', priority: '0.6', changefreq: 'weekly',
      html: shell({
        lang: 'ar', url: arCatUrl(c),
        alts: [['en', catUrl(c)], ['ar', arCatUrl(c)], ['x-default', catUrl(c)]],
        title: clip(`${c.ar} في الشارقة | جيرمان إكسبرت`, 65),
        desc: clip(`${c.ar} للسيارات الألمانية والأوروبية في الشارقة من جيرمان إكسبرت لقطع غيار السيارات. أرسل لنا طراز سيارتك ورقم الشاصيه وسنجد القطعة المناسبة.`, 158),
        keywords: `${c.ar} الشارقة, ${c.ar} للسيارات الألمانية, قطع غيار السيارات الشارقة, جيرمان إكسبرت`,
        h1: `${c.ar} في الشارقة`,
        lead: `${esc(c.ar)} لسيارات مرسيدس وبي إم دبليو وأودي وفولكس فاجن وبورشه من جيرمان إكسبرت لقطع غيار السيارات في الشارقة. أرسل لنا طراز سيارتك ورقم الشاصيه وسنجد لك القطعة المناسبة.`,
        waText: `مرحباً، أحتاج ${c.ar} لسيارتي`,
        crumbs: [['جيرمان إكسبرت', SITE_BASE], ['العربية', arHome], [c.ar, arCatUrl(c)]],
        faq: faqAr(''),
        body: gridAr(list, c.ar) +
          `<section class="blk"><h2>تصفح حسب الماركة</h2><ul class="chips">${arMakes}</ul></section>` +
          `<section class="blk"><p><a href="${catUrl(c)}">English version</a></p></section>`
      })
    });
  }
  for (const m of makes) {
    const fit = products.filter((p) => fitsMake(p, m));
    pages.push({
      rel: 'ar/make/' + m.slug + '.html', loc: 'ar/make/' + m.slug + '.html', priority: '0.6', changefreq: 'weekly',
      html: shell({
        lang: 'ar', url: arMakeUrl(m),
        alts: [['en', makeUrl(m)], ['ar', arMakeUrl(m)], ['x-default', makeUrl(m)]],
        title: clip(`قطع غيار ${m.ar} الشارقة | جيرمان إكسبرت`, 65),
        desc: clip(`قطع غيار ${m.ar} في الشارقة من جيرمان إكسبرت لقطع غيار السيارات: فرامل ومحرك وتعليق وتبريد وكهرباء وأكثر. تواصل معنا عبر واتساب.`, 158),
        keywords: `قطع غيار ${m.ar} الشارقة, ${m.ar} قطع غيار السيارات الشارقة, جيرمان إكسبرت قطع غيار السيارات الشارقة`,
        h1: `قطع غيار ${m.ar} في الشارقة`,
        lead: `جيرمان إكسبرت لقطع غيار السيارات في الشارقة توفر قطع غيار ${esc(m.ar)}: فلاتر وفحمات فرامل وقطع المحرك والتعليق والتبريد والكهرباء. أرسل لنا طراز سيارتك ورقم الشاصيه وسنجد لك القطعة المناسبة.`,
        waText: `مرحباً، أحتاج قطع غيار لسيارتي ${m.ar}`,
        crumbs: [['جيرمان إكسبرت', SITE_BASE], ['العربية', arHome], [`قطع غيار ${m.ar}`, arMakeUrl(m)]],
        faq: faqAr(m.ar),
        body: productList(fit, `قطع غيار ${m.ar} في الكتالوج`) +
          `<section class="blk"><h2>تصفح حسب نوع القطعة</h2><ul class="chips">${arCats}</ul></section>` +
          `<section class="blk"><p><a href="${makeUrl(m)}">English version</a></p></section>`
      })
    });
  }

  // ── guides ───────────────────────────────────────────────────────────────
  const guidesIndexUrl = SITE_BASE + 'guides/';
  const guidesCrumb = ['Guides', guidesIndexUrl];
  pages.push({
    rel: 'guides/index.html', loc: 'guides/', priority: '0.6', changefreq: 'monthly',
    html: shell({
      url: guidesIndexUrl,
      title: 'Car Parts Guides for German Cars in Sharjah | German Expert',
      desc: 'Plain-language guides from German Expert, Sharjah: finding the right part, brakes, filters and oil, cooling and A/C, suspension, and genuine vs OEM parts.',
      keywords: 'car parts guide Sharjah, German car maintenance Sharjah, brake pads guide, air filter UAE, A/C care UAE summer',
      h1: 'Car Parts Guides for German Cars',
      lead: 'Short, practical guides from the German Expert parts counter in Sharjah: what to check, what wears out, and how to order the right part.',
      waText: 'Hi, I have a question about a part',
      crumbs: [home, guidesCrumb],
      faq: [],
      body: `<section class="blk"><ul class="gl">${GUIDES.map((g) => `<li><a href="${guideUrl(g)}"><b>${esc(g.h1)}</b><span>${esc(g.desc)}</span></a></li>`).join('')}</ul></section>`
    })
  });
  for (const g of GUIDES) {
    const gcats = (g.cats.length ? liveCats.filter((c) => g.cats.indexOf(c.slug) !== -1) : liveCats);
    const others = GUIDES.filter((x) => x !== g);
    pages.push({
      rel: 'guides/' + g.slug + '.html', loc: 'guides/' + g.slug + '.html', priority: '0.6', changefreq: 'monthly',
      html: shell({
        url: guideUrl(g),
        title: clip(g.title, 70),
        desc: clip(g.desc, 158),
        keywords: [g.h1, 'German car parts Sharjah', 'auto spare parts Sharjah'].join(', '),
        h1: g.h1,
        lead: esc(g.lead),
        waText: 'Hi, I read your guide and need a part',
        crumbs: [home, guidesCrumb, [g.h1, guideUrl(g)]],
        faq: g.faq,
        ld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: g.h1, description: g.desc, inLanguage: 'en', mainEntityOfPage: guideUrl(g),
          author: { '@id': SITE_BASE + '#business' }, publisher: { '@id': SITE_BASE + '#business' }, image: SITE_BASE + 'og-image.jpg' }],
        body: g.sections.map((s) => `<section class="blk"><h2>${esc(s.h)}</h2>${s.p.map((t) => `<p>${esc(t)}</p>`).join('')}</section>`).join('') +
          `<section class="blk"><h2>Shop the parts</h2><ul class="chips">${gcats.map((c) => `<li><a href="${catUrl(c)}">${esc(c.label)}</a></li>`).join('')}${makes.map((m) => `<li><a href="${makeUrl(m)}">${esc(m.label)} parts</a></li>`).join('')}</ul></section>` +
          `<section class="blk"><h2>More guides</h2><ul class="chips">${others.map((x) => `<li><a href="${guideUrl(x)}">${esc(x.h1)}</a></li>`).join('')}</ul></section>`
      })
    });
  }
  return pages;
};
module.exports.CATEGORIES = CATEGORIES;
module.exports.MAKES = TREE.makes;
module.exports.GUIDES = GUIDES;
module.exports.guideFor = guideFor;
