/* mahandis.com site script. Needs mh-engine.js (window.MH) loaded before it. No trackers, no network calls. */
(function () {
  'use strict';
  var D = document, H = D.documentElement, MH = window.MH;
  window.MHREADY = 1;
  function $(s, r) { return (r || D).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function put(k, v) { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* storage unavailable */ } }
  var UID = 5000;

  /* ---------- menu ---------- */
  var burger = $('.burger'), nav = $('#nav');
  if (burger && nav) {
    burger.addEventListener('click', function () { var o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape') { nav.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); var m = $('.mega[open]'); if (m) m.removeAttribute('open'); } });
    D.addEventListener('click', function (e) { var m = $('.mega[open]'); if (m && !m.contains(e.target)) m.removeAttribute('open'); });
  }
  var cur = $('.ribbon a[aria-current=page]');
  if (cur && cur.scrollIntoView) { var ul = cur.closest('ul'); ul.scrollLeft = Math.max(0, cur.offsetLeft - ul.offsetLeft - 16); }

  /* ---------- reveal on scroll ---------- */
  if (H.classList.contains('anim') && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    $$('.rv').forEach(function (el) { io.observe(el); });
  } else { $$('.rv').forEach(function (el) { el.classList.add('in'); }); }

  /* ---------- skin tone ---------- */
  var pageTone = D.body.getAttribute('data-tone') || 'brown', tone = get('mh-tone');
  if (tone !== 'brown' && tone !== 'fair') tone = null;
  function curTone() { return tone || pageTone; }
  function recipe(el) { try { return JSON.parse(el.getAttribute('data-r')); } catch (e) { return null; } }
  function paint(el) {
    var want = tone || el.getAttribute('data-t') || 'brown', has = el.getAttribute('data-now') || el.getAttribute('data-t') || 'brown', r, img, sv, box = el.classList.contains('card') ? $('.pic', el) : el;
    if (want === has) return;
    img = $('img', box); sv = $('svg', box);
    if (want === (el.getAttribute('data-t') || 'brown')) { if (sv) sv.remove(); if (img) img.hidden = false; }
    else if (MH) { r = recipe(el); if (!r) return; if (sv) sv.remove(); if (img) img.hidden = true; box.insertAdjacentHTML('afterbegin', MH.svg(r, want, { uid: ++UID, attrs: 'role="img" aria-label="' + esc(img ? img.alt : '') + '" preserveAspectRatio="xMidYMid slice"' })); }
    el.setAttribute('data-now', want);
  }
  function paintAll() { $$('[data-r]').forEach(paint); }
  var tb = $('.tone');
  function toneLabel() { if (!tb) return; var t = curTone(); tb.setAttribute('data-tone', t); tb.setAttribute('aria-label', 'Skin tone shown: ' + (t === 'fair' ? 'fair' : 'brown') + '. Press to switch.'); $('span', tb).textContent = t === 'fair' ? 'Fair skin' : 'Brown skin'; }
  if (tb) {
    tb.hidden = !MH; toneLabel();
    tb.addEventListener('click', function () { tone = curTone() === 'fair' ? 'brown' : 'fair'; put('mh-tone', tone); toneLabel(); paintAll(); if (LB.open) LB.draw(); if (MK) MK.draw(); });
  }
  if (tone) paintAll();

  /* ---------- my designs (shortlist) ---------- */
  var list = [];
  try { list = JSON.parse(get('mh-short') || '[]'); if (!Array.isArray(list)) list = []; } catch (e) { list = []; }
  var sb = $('.short'), dr = $('#mine');
  function has(no) { return list.some(function (x) { return x.no === no; }); }
  function saveList() { put('mh-short', JSON.stringify(list.slice(0, 80))); if (sb) $('b', sb).textContent = list.length; $$('.fav').forEach(function (b) { var c = b.closest('.card'); if (c) b.setAttribute('aria-pressed', has(+c.getAttribute('data-no')) ? 'true' : 'false'); }); }
  function toggle(it, btn) {
    if (has(it.no)) list = list.filter(function (x) { return x.no !== it.no; }); else list.unshift(it);
    saveList();
    if (btn) { btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop'); }
    if (sb) { sb.classList.remove('pop'); void sb.offsetWidth; sb.classList.add('pop'); }
  }
  function item(card) { return { no: +card.getAttribute('data-no'), n: $('h3', card).textContent, w: card.getAttribute('data-w'), l: card.getAttribute('data-l'), u: location.pathname + '#d-' + card.getAttribute('data-no'), i: $('img', card).getAttribute('src') }; }
  function drawMine() {
    var ul = $('.mylist', dr), em = $('.empty', dr);
    ul.innerHTML = list.map(function (x) { return '<li><img src="' + esc(x.i) + '" alt="" width="64" height="80" loading="lazy"><div><a href="' + esc(x.u) + '">' + esc(x.n) + '</a><small>No. ' + x.no + ' &middot; ' + esc(x.w) + ' &middot; ' + esc(x.l) + '</small></div><button type="button" data-no="' + x.no + '" aria-label="Remove ' + esc(x.n) + '">&times;</button></li>'; }).join('');
    em.hidden = list.length > 0; $('.clear', dr).hidden = !list.length;
  }
  if (sb && dr && dr.showModal) {
    sb.hidden = false;
    sb.addEventListener('click', function () { drawMine(); dr.showModal(); });
    dr.addEventListener('click', function (e) {
      var t = e.target;
      if (t === dr || t.classList.contains('x')) dr.close();
      else if (t.classList.contains('clear')) { list = []; saveList(); drawMine(); }
      else if (t.getAttribute('data-no')) { var no = +t.getAttribute('data-no'); list = list.filter(function (x) { return x.no !== no; }); saveList(); drawMine(); }
      else if (t.tagName === 'A') dr.close();
    });
  }
  $$('.fav').forEach(function (b) { b.hidden = false; b.addEventListener('click', function () { toggle(item(b.closest('.card')), b); }); });
  saveList();

  /* ---------- how-to-draw steps ---------- */
  var S = {
    c: { tikki: 'Place a dot in the centre, ring it with rounded petals, then add an outer ring of small leaf shapes and dots.', dottikki: 'Place one large filled dot in the centre, draw a circle round it and add a ring of small dots.', petaltikki: 'Draw a small centre dot, surround it with petals and close them in a scalloped border.', ringtikki: 'Draw three circles inside one another with a dot in the middle, and space dots round the outside.', suntikki: 'Draw a circle, set a many-pointed sun inside it and add dots round the outside.', jaaltikki: 'Draw a large circle with a scalloped edge and fill it with a criss-cross net of fine lines.', checktikki: 'Draw a large circle, rule it into small squares, fill every other square and add petals round the edge.', spiraltikki: 'Start at the centre, wind a spiral outward and close it with a circle and a ring of dots.', startikki: 'Draw a filled star in the centre, enclose it in a circle and add dots round the outside.', daisy: 'Place a centre dot and draw eight filled, rounded petals around it.', fivepetal: 'Place a centre dot, draw five open petals around it and add a leaf on each side.', lotus: 'Draw one upright petal, add two pointed petals on each side, and finish with a curved base line.', rose: 'Draw a small spiral, wrap three curved petals around it, then five longer ones, and add two leaves.', roses: 'Draw three small spiral roses in a triangle and tuck two leaves beneath them.', butterfly: 'Draw a thin body, then a large upper wing and a smaller lower wing on each side, and two curled antennae.', heart: 'Draw a filled heart with its point towards the wrist and a thin outline around it.', twinheart: 'Draw one filled heart and one open heart side by side, with a curved line beneath.', moon: 'Draw a crescent as two curves that meet in points, fill it, and place one small star beside it.', moonstar: 'Draw a filled crescent, set stars in its open side and close the group in a ring of dots.', peacock: 'Draw an S-shaped neck, a teardrop body and a small head with a crest. Fan five feathers behind the body and put an eye in each.', paisley: 'Draw a teardrop with a curled tip, repeat a small filled one inside it and add dots along the edge.', twinpaisley: 'Draw two paisleys curling towards each other and place a dot below where they meet.', star: 'Draw a five-point star and fill it. Add a dot beyond each point.', diya: 'Draw a shallow bowl with a flat rim, a teardrop flame above it and a half ring of dots for the glow.', leafwheel: 'Draw a centre dot and arrange pointed leaves around it like a wheel, filling every other leaf.', diamond: 'Draw a diamond with four straight strokes, a smaller filled diamond inside it and a dot at each corner.' },
    f: { tips: 'Cap each fingertip in solid mehndi down to the first joint.', rings: 'Draw thin bands across each finger.', dots: 'Run a line of dots down the middle of each finger.', chevron: 'Stack V-shaped chevrons along each finger.', leafy: 'Draw a short stem with small leaves along each finger.', jaal: 'Cap the tips, then cover each finger with a fine net between two bands.', full: 'Cap the tips and fill each finger with bands and small patterns down to the knuckle.', hearts: 'Draw a tiny heart on each finger.', stars: 'Draw a small star on each finger.', flowers: 'Draw a small flower on each finger with a thin band below it.', index: 'Run a leafy vine along the index finger only and leave the other fingers bare.', middle: 'Draw a flower ring on the middle finger and a line of dots from it down to the centre.' },
    k: { band: 'Draw a line of dots between two thin lines at the wrist.', bangles: 'Draw thin parallel lines round the wrist, like bangles.', scallop: 'Draw a band at the wrist and add a row of scallops along its edge.', chain: 'Draw a curved chain across the wrist with small drops hanging from it.', lace: 'Draw a wide band at the wrist and fill it with a fine, lace-like pattern.', leaves: 'Draw a vine with leaves across the wrist.', flowers: 'Draw a row of small flowers across the wrist.' },
    t: { diag: 'Grow a vine with leaves out of the centre towards the index finger, and a second one towards the outer wrist.', diag2: 'Grow a vine with leaves out of the centre towards the little finger, and a second one towards the inner wrist.', bel: 'Run a vine through the centre, from the middle finger down to the wrist.', corner: 'Add a small paisley at two corners of the centre motif.', drops: 'Hang three lines below the centre, the middle one longest, and end each with a dot.' },
    o: { bands: 'Draw spaced bands up the forearm.', bel: 'Run a long vine with leaves up the forearm.', tikkis: 'Draw a row of small tikkis up the forearm.', jaal: 'Fill the forearm with a net pattern between two borders.', paisleys: 'Draw a trail of paisleys up the forearm.' },
    x: { sideleaf: 'Add a pair of leaves on each side of the centre.', cornerdots: 'Finish with a small group of dots at each corner of the hand.', crown: 'Add a small crown of petals above the centre.' }
  };
  function steps(r) {
    var a = [], st = r.st, foot = st === 'ft' || st === 'ftp' || st === 'leg', sh = st === 'sh';
    if (r.c && S.c[r.c]) a.push(S.c[r.c] + (r.cs === 2 ? ' Make it large enough to fill most of the space.' : r.cs === 0 ? ' Keep it small.' : ''));
    if (r.ch) a.push('Leave the middle of the centre open and write the letter ' + String(r.ch).toUpperCase() + ' in it.');
    if (r.ex && S.x[r.ex]) a.push(S.x[r.ex]);
    if (r.tr && S.t[r.tr]) a.push(S.t[r.tr]);
    if (r.fg && S.f[r.fg]) a.push(S.f[r.fg]);
    if (r.th) a.push('Repeat the finger pattern on the thumb.');
    if (r.cf && S.k[r.cf]) a.push(S.k[r.cf]);
    if (r.col && S.o[r.col]) a.push(S.o[r.col]);
    if (st === 'pp' || st === 'ftp') a.push('Repeat the design on the other ' + (st === 'pp' ? 'hand' : 'foot') + ' as a mirror image.');
    a.push('Let the paste dry fully, keep it on for several hours, then scrape it off instead of washing.');
    return a.map(function (t) {
      if (foot) t = t.replace(/index finger/g, 'big toe').replace(/little finger/g, 'little toe').replace(/middle finger/g, 'middle toe').replace(/fingertip/g, 'toe tip').replace(/first joint/g, 'base of the nail').replace(/down to the knuckle/g, 'along its length').replace(/finger pattern/g, 'toe pattern').replace(/fingers/g, 'toes').replace(/finger/g, 'toe').replace(/outer wrist/g, 'outer ankle').replace(/inner wrist/g, 'inner ankle').replace(/wrist/g, 'ankle').replace(/forearm/g, 'shin').replace(/of the hand/g, 'of the foot');
      if (sh) t = t.replace(/towards the index finger/g, 'upward').replace(/towards the outer wrist/g, 'down the arm').replace(/from the middle finger down to the wrist/g, 'and on down the upper arm').replace(/at the wrist|across the wrist|round the wrist/g, 'round the upper arm').replace(/of the hand/g, 'of the design');
      return t;
    });
  }

  /* ---------- save a picture ---------- */
  function savePng(r, t, name, no, say) {
    if (!MH) return;
    var inner = MH.svg(r, t, { uid: ++UID }).replace('<svg ', '<svg x="0" y="0" width="600" height="750" '),
      svg = '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1630" viewBox="0 0 600 815"><rect width="600" height="815" fill="#fffaf1"/>' + inner + '<text x="300" y="781" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="20" fill="#4a120c">' + esc(name) + '</text><text x="300" y="803" text-anchor="middle" font-family="Arial,sans-serif" font-size="13" fill="#6a4a3a">' + (no ? 'Design No. ' + no + ' \u00b7 ' : '') + 'mahandis.com</text></svg>',
      img = new Image(), file = 'mahandis-' + (no ? no + '-' : '') + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) + '.png';
    function dl(href) { var a = D.createElement('a'); a.href = href; a.download = file; D.body.appendChild(a); a.click(); a.remove(); }
    img.onload = function () {
      try {
        var c = D.createElement('canvas'); c.width = 1200; c.height = 1630; c.getContext('2d').drawImage(img, 0, 0, 1200, 1630);
        c.toBlob(function (b) { if (!b) { if (say) say('Could not make the picture on this device.'); return; } var u = URL.createObjectURL(b); dl(u); setTimeout(function () { URL.revokeObjectURL(u); }, 4000); if (say) say('Picture saved to your downloads.'); }, 'image/png');
      } catch (e) { if (say) say('Could not make the picture on this device.'); }
    };
    img.onerror = function () { if (say) say('Could not make the picture on this device.'); };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }
  function inkIn(box) { if (!H.classList.contains('anim')) return; var k = 0; $$('.ink', box).forEach(function (g) { Array.prototype.forEach.call(g.children, function (el) { el.style.setProperty('--i', Math.min(k++, 90)); }); }); box.classList.remove('draw'); void box.offsetWidth; box.classList.add('draw'); }

  /* ---------- lightbox ---------- */
  var cards = $$('.card[data-r]'), lb = $('#lb'), LB = { open: false, i: 0, draw: function () {} };
  if (lb && lb.showModal && MH && cards.length) {
    var pic = $('.lbpic .art', lb), say = function (t) { $('.said', lb).textContent = t; };
    var vis = function () { return cards.filter(function (c) { return !c.hidden; }); };
    LB.draw = function () {
      var c = cards[LB.i], r = recipe(c), t = tone || c.getAttribute('data-t') || 'brown', it = item(c), st = steps(r);
      pic.innerHTML = MH.svg(r, t, { uid: ++UID, attrs: 'role="img" aria-label="' + esc($('img', c).alt) + '"' }); inkIn(pic);
      $('.no', lb).textContent = 'Design No. ' + it.no; $('h2', lb).textContent = it.n;
      $('.meta', lb).innerHTML = esc(it.w) + ' &middot; <span class="lv ' + esc(it.l) + '">' + esc(it.l) + '</span> &middot; ' + st.length + ' steps';
      $('.steps', lb).innerHTML = st.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
      var f = $('.lbfav', lb); f.setAttribute('aria-pressed', has(it.no) ? 'true' : 'false'); f.textContent = has(it.no) ? 'Saved in my designs' : 'Add to my designs';
      say(''); if (history.replaceState) history.replaceState(null, '', '#d-' + it.no);
    };
    var show = function (i) { LB.i = i; LB.open = true; LB.draw(); if (!lb.open) lb.showModal(); };
    var step = function (d) { var v = vis(), k = v.indexOf(cards[LB.i]); if (!v.length) return; k = (k + d + v.length) % v.length; LB.i = cards.indexOf(v[k]); LB.draw(); };
    cards.forEach(function (c, i) { $('.pic', c).addEventListener('click', function (e) { e.preventDefault(); show(i); }); });
    lb.addEventListener('click', function (e) {
      var t = e.target, c = cards[LB.i];
      if (t === lb || t.classList.contains('x')) lb.close();
      else if (t.classList.contains('prev')) step(-1);
      else if (t.classList.contains('next')) step(1);
      else if (t.classList.contains('lbfav')) { toggle(item(c), null); LB.draw(); }
      else if (t.classList.contains('lbsave')) { var it = item(c); savePng(recipe(c), tone || c.getAttribute('data-t') || 'brown', it.n, it.no, say); }
      else if (t.classList.contains('lbcopy')) { var u = location.href.split('#')[0] + '#d-' + c.getAttribute('data-no'); if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { say('Link copied.'); }, function () { say(u); }); else say(u); }
      else if (t.classList.contains('lbredo')) inkIn(pic);
    });
    lb.addEventListener('close', function () { LB.open = false; if (history.replaceState) history.replaceState(null, '', location.pathname + location.search); var c = cards[LB.i]; if (c) $('.pic', c).focus(); });
    lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
    var fromHash = function () { var m = /^#d-(\d+)$/.exec(location.hash); if (m) cards.forEach(function (c, i) { if (c.getAttribute('data-no') === m[1]) { c.hidden = false; show(i); } }); };
    window.addEventListener('hashchange', fromHash); fromHash();
  }

  /* ---------- filters ---------- */
  var bar = $('.bar');
  if (bar && cards.length) {
    bar.hidden = false;
    var f = { l: '', w: '' }, cnt = $('.count', bar);
    var apply = function () { var k = 0; cards.forEach(function (c) { var ok = (!f.l || c.getAttribute('data-l') === f.l) && (!f.w || c.getAttribute('data-w') === f.w); c.hidden = !ok; if (ok) { k++; c.classList.add('in'); } }); cnt.textContent = 'Showing ' + k + ' of ' + cards.length + ' designs'; };
    $$('.fchip', bar).forEach(function (b) { b.addEventListener('click', function () { var g = b.getAttribute('data-g'); f[g] = b.getAttribute('data-v'); $$('.fchip[data-g=' + g + ']', bar).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); }); apply(); }); });
  }

  /* ---------- hero fan ---------- */
  var fan = $('.fan[data-cycle]');
  if (fan && H.classList.contains('anim')) {
    var figs = $$('figure', fan);
    if (figs.length === 3) setInterval(function () { if (D.hidden) return; fan.appendChild(fan.firstElementChild); }, 3600);
  }

  /* ---------- design maker ---------- */
  var MK = null, mk = $('#maker');
  if (mk && MK === null && MH) {
    var form = $('form', mk), art = $('.frame', mk), nm = $('.mkname', mk), mt = $('.mkmeta', mk), ms = $('.mksteps', mk), sayM = function (t) { $('.said', mk).textContent = t; };
    var opt = function (sel, o, first) { var s = form.elements[sel], h = first ? '<option value="none">' + first + '</option>' : ''; Object.keys(o).forEach(function (k) { if (k !== 'none' && o[k][0]) h += '<option value="' + k + '">' + esc(o[k][0]) + '</option>'; }); s.innerHTML = h; };
    opt('c', MH.CEN, 'No centre motif'); opt('fg', MH.FIN, 'Bare fingers'); opt('cf', MH.CUF, 'Nothing at the wrist'); opt('col', MH.COL, 'Nothing on the arm');
    var norm = function (r) {
      var foot = r.st === 'ft' || r.st === 'ftp' || r.st === 'leg', o = { st: r.st };
      if (r.st === 'sh') { r.fg = 'none'; r.th = 0; r.ex = 'none'; r.col = 'none'; if (r.tr === 'diag2') r.tr = 'diag'; }
      if (foot) { r.th = 0; if (['tips', 'rings', 'dots', 'none'].indexOf(r.fg) < 0) r.fg = 'rings'; if (r.ex === 'crown') r.ex = 'none'; }
      if (['arm', 'leg', 'pp'].indexOf(r.st) < 0) r.col = 'none';
      if (r.st === 'leg') r.tr = 'none';
      if (r.fg === 'index' || r.fg === 'middle') r.th = 0;
      if (r.tr !== 'none' && r.tr !== 'drops') r.ex = 'none';
      ['c', 'fg', 'cf', 'tr', 'col', 'ex'].forEach(function (k) { if (r[k] && r[k] !== 'none') o[k] = r[k]; });
      if (o.c) o.cs = r.cs; if (r.th) o.th = 1; if (r.ch && o.c) o.ch = r.ch;
      return o;
    };
    var read = function () { var e = form.elements; return norm({ st: e.st.value, c: e.c.value, cs: +e.cs.value, fg: e.fg.value, th: e.th.checked ? 1 : 0, cf: e.cf.value, tr: e.tr.value, col: e.col.value, ex: e.ex.value, ch: (e.ch.value || '').replace(/[^A-Za-z]/g, '').slice(0, 1).toUpperCase() }); };
    var name = function (r) { var t = MH.title(r), p = MH.parts(r), n = t || p[0] || 'Bare Skin', s = t ? p : p.slice(1); return n + (s.length ? ' with ' + (s.length > 1 ? s.slice(0, -1).join(', ') + ' and ' + s[s.length - 1] : s[0]) : ''); };
    MK = { r: null, draw: function (anim) {
      var r = MK.r = read(), t = curTone(), st = steps(r);
      art.innerHTML = MH.svg(r, t, { uid: ++UID, attrs: 'role="img" aria-label="Preview of your mehndi design"' }); if (anim) inkIn(art);
      nm.textContent = name(r); mt.innerHTML = esc(MH.STAGE[r.st][0]) + ' &middot; <span class="lv ' + MH.level(r) + '">' + MH.level(r) + '</span>';
      ms.innerHTML = st.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join(''); sayM('');
      if (history.replaceState) history.replaceState(null, '', '#' + encodeURIComponent(JSON.stringify(r)));
    } };
    var fill = function (r) { var e = form.elements; e.st.value = r.st || 'hb'; e.c.value = r.c || 'none'; e.cs.value = r.cs === 0 ? 0 : r.cs === 2 ? 2 : 1; e.fg.value = r.fg || 'none'; e.th.checked = !!r.th; e.cf.value = r.cf || 'none'; e.tr.value = r.tr || 'none'; e.col.value = r.col || 'none'; e.ex.value = r.ex || 'none'; e.ch.value = r.ch || ''; };
    var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; }, keys = function (o) { return Object.keys(o); };
    form.addEventListener('input', function () { MK.draw(false); });
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    mk.addEventListener('click', function (e) {
      var t = e.target;
      if (t.classList.contains('mkrand')) { fill({ st: pick(['hb', 'hb', 'hp', 'hp', 'arm', 'ft', 'leg', 'sh', 'men', 'kid']), c: pick(keys(MH.CEN)), cs: pick([0, 1, 1, 2]), fg: pick(keys(MH.FIN)), th: pick([0, 1]), cf: pick(keys(MH.CUF)), tr: pick(['none', 'none', 'diag', 'diag2', 'bel', 'corner', 'drops']), col: pick(keys(MH.COL)), ex: pick(['none', 'none', 'sideleaf', 'cornerdots', 'crown']) }); MK.draw(true); }
      else if (t.classList.contains('mksave')) savePng(MK.r, curTone(), name(MK.r), 0, sayM);
      else if (t.classList.contains('mkredo')) inkIn(art);
      else if (t.classList.contains('mkcopy')) { var u = location.href; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { sayM('Link to this design copied.'); }, function () { sayM(u); }); else sayM(u); }
    });
    var start = null; try { start = JSON.parse(decodeURIComponent(location.hash.slice(1))); } catch (e) { start = null; }
    if (!start || !start.st || !MH.STAGE[start.st]) start = { st: 'hb', c: 'lotus', cs: 1, fg: 'leafy', cf: 'leaves', tr: 'diag' };
    if (start && start.st && MH.STAGE[start.st]) { ['c', 'fg', 'cf', 'col'].forEach(function (k) { var m = { c: MH.CEN, fg: MH.FIN, cf: MH.CUF, col: MH.COL }[k]; if (start[k] && !m[start[k]]) delete start[k]; }); fill(start); }
    mk.classList.add('on'); MK.draw(true);
  }
})();
