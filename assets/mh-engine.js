/* Mahandis design engine. Draws mehndi designs as SVG on an illustrated hand, palm, arm, foot, leg or shoulder.
   Runs in the browser (window.MH) and in node (module.exports). A design is a small recipe; the same recipe always draws the same picture. */
(function (root) {
  'use strict';
  var L = '#3d1806', F = '#5c2a0d', SK = '#b17650', UID = 0;
  var TONE = {
    brown: { skin: '#b17650', shade: '#98613f', lite: '#c58c64', palm: '#c69874', nail: '#dcb098', crease: '#8a5536', bg1: '#fbf3e6', bg2: '#f1e2cc', L: '#3a1605', F: '#5a280c' },
    fair: { skin: '#efcbb0', shade: '#dfb597', lite: '#f6dbc6', palm: '#f6dcc8', nail: '#fae6da', crease: '#cf9f80', bg1: '#fbf3e6', bg2: '#f1e2cc', L: '#5a240a', F: '#8c4416' }
  };
  function n(v) { return Math.round(v * 10) / 10; }
  function P(d, fill, w) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + L + '" stroke-width="' + (w || 2.6) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function C(x, y, r, fill, w) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '" fill="' + (fill || 'none') + '"' + (fill && !w ? '' : ' stroke="' + L + '" stroke-width="' + (w || 2.6) + '"') + '/>'; }
  function G(t, s) { return '<g transform="' + t + '">' + s + '</g>'; }
  function at(x, y, rot, sc, s) { return G('translate(' + n(x) + ' ' + n(y) + ')' + (rot ? ' rotate(' + n(rot) + ')' : '') + (sc && sc !== 1 ? ' scale(' + n(sc * 100) / 100 + ')' : ''), s); }
  function ring(x, y, r, w, dash) { return '<circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '" fill="none" stroke="' + L + '" stroke-width="' + (w || 2.6) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>'; }
  function dots(x, y, r, k, dr, ph) { var s = '', i, a; for (i = 0; i < k; i++) { a = Math.PI * 2 / k * i + (ph || 0); s += C(x + r * Math.cos(a), y + r * Math.sin(a), dr, L); } return s; }
  function petals(x, y, r0, r1, k, wid, fill, ph) { // pointed petals from radius r0 to r1
    var s = '', i, m = (r0 + r1) / 2;
    for (i = 0; i < k; i++) s += G('rotate(' + n(360 / k * i + (ph || 0)) + ' ' + n(x) + ' ' + n(y) + ')', P('M' + n(x) + ',' + n(y - r0) + ' Q' + n(x + wid) + ',' + n(y - m) + ' ' + n(x) + ',' + n(y - r1) + ' Q' + n(x - wid) + ',' + n(y - m) + ' ' + n(x) + ',' + n(y - r0) + 'Z', fill, 2.2));
    return s;
  }
  function ovals(x, y, r, k, len, wid, fill, ph) { var s = '', i; for (i = 0; i < k; i++) s += '<ellipse cx="' + n(x) + '" cy="' + n(y - r) + '" rx="' + n(wid) + '" ry="' + n(len) + '" fill="' + (fill || 'none') + '" stroke="' + L + '" stroke-width="2.2" transform="rotate(' + n(360 / k * i + (ph || 0)) + ' ' + n(x) + ' ' + n(y) + ')"/>'; return s; }
  function scallop(x, y, r, k, h) { var d = '', i, a0, a1, am; for (i = 0; i < k; i++) { a0 = Math.PI * 2 / k * i; a1 = Math.PI * 2 / k * (i + 1); am = (a0 + a1) / 2; d += (i ? ' ' : 'M' + n(x + r * Math.cos(a0)) + ',' + n(y + r * Math.sin(a0))) + ' Q' + n(x + (r + h) * Math.cos(am)) + ',' + n(y + (r + h) * Math.sin(am)) + ' ' + n(x + r * Math.cos(a1)) + ',' + n(y + r * Math.sin(a1)); } return P(d, null, 2.4); }
  function rays(x, y, r0, r1, k, w) { var d = '', i, a; for (i = 0; i < k; i++) { a = Math.PI * 2 / k * i; d += 'M' + n(x + r0 * Math.cos(a)) + ',' + n(y + r0 * Math.sin(a)) + ' L' + n(x + r1 * Math.cos(a)) + ',' + n(y + r1 * Math.sin(a)) + ' '; } return P(d, null, w || 2.2); }
  function leaf(x, y, len, ang, fill) { return at(x, y, ang, 1, P('M0,0 Q' + n(len * 0.45) + ',' + n(-len * 0.42) + ' ' + n(len) + ',0 Q' + n(len * 0.45) + ',' + n(len * 0.42) + ' 0,0Z', fill, 2) + P('M2,0 L' + n(len * 0.8) + ',0', null, 1.4)); }
  function paisley(x, y, s, rot) { var d = 'M26,-38 C4,-42 -24,-24 -26,6 C-28,28 -9,41 8,37 C25,33 31,14 21,2 C11,-10 3,-23 26,-38Z'; return at(x, y, rot, s, P(d, null, 3) + G('translate(-1 11) scale(.5)', P(d, F, 3.6)) + C(-17, -8, 2.6, L) + C(-9, -22, 2.6, L) + C(4, -31, 2.6, L) + C(-19, 8, 2.6, L) + C(31, -44, 3.2, L)); }
  function lotus(x, y, s) { var g = '', a = [-52, -26, 0, 26, 52], i; for (i = 0; i < 5; i++) g += G('rotate(' + a[i] + ')', P('M0,0 C-14,-26 -10,-52 0,-68 C10,-52 14,-26 0,0', i % 2 ? null : F, 2.4)); return at(x, y, 0, s, g + P('M-54,8 Q0,34 54,8 Q0,20 -54,8', null, 2.6) + C(0, -20, 4.5, L)); }
  function rose(x, y, s) { var g = '', i, a0, a1, am, q = Math.PI / 180; function arc(r, a, sp, w) { a0 = a * q; a1 = (a + sp) * q; am = (a0 + a1) / 2; return P('M' + n(r * Math.cos(a0)) + ',' + n(r * Math.sin(a0)) + ' Q' + n(r * 1.5 * Math.cos(am)) + ',' + n(r * 1.5 * Math.sin(am)) + ' ' + n(r * Math.cos(a1)) + ',' + n(r * Math.sin(a1)), null, w); } for (i = 0; i < 5; i++) g += arc(27, i * 72 - 100, 96, 2.8); for (i = 0; i < 3; i++) g += arc(16, i * 120 - 40, 140, 2.6); return at(x, y, 0, s, C(0, 0, 33, F) + C(0, 0, 33, SK, 0.01).replace('fill="' + SK + '"', 'fill="' + SK + '" opacity=".78"') + g + P('M0,0 C4,-6 11,-2 8,5 C5,11 -6,10 -8,3 C-10,-5 -3,-12 5,-11', null, 2.6)); }
  function butterfly(x, y, s, rot) { var w = P('M4,-6 C14,-46 52,-52 58,-27 C62,-8 36,4 4,0Z', null, 2.6) + P('M14,-12 C21,-35 44,-39 48,-25 C50,-15 33,-8 14,-12Z', F, 1.6) + P('M4,3 C30,2 47,16 41,34 C35,49 12,41 4,11Z', null, 2.6) + C(25, 23, 6.5, F, 1.6) + C(53, -36, 2.4, L) + C(60, -18, 2.4, L) + C(44, 38, 2.4, L); return at(x, y, rot, s, w + G('scale(-1 1)', w) + '<ellipse cx="0" cy="3" rx="4.5" ry="22" fill="' + L + '"/>' + C(0, -23, 5.5, L) + P('M-2,-27 Q-12,-48 -23,-46 M2,-27 Q12,-48 23,-46', null, 2.2) + C(-24, -46, 2.6, L) + C(24, -46, 2.6, L)); }
  function heart(x, y, s, fill) { return P('M' + n(x) + ',' + n(y + s * 0.62) + ' C' + n(x - s * 1.25) + ',' + n(y - s * 0.2) + ' ' + n(x - s * 0.62) + ',' + n(y - s * 1.05) + ' ' + n(x) + ',' + n(y - s * 0.38) + ' C' + n(x + s * 0.62) + ',' + n(y - s * 1.05) + ' ' + n(x + s * 1.25) + ',' + n(y - s * 0.2) + ' ' + n(x) + ',' + n(y + s * 0.62) + 'Z', fill, 2.8); }
  function moon(x, y, r, rot) { var px = r * 0.42, py = r * 0.908; return at(x, y, rot, 1, P('M' + n(px) + ',' + n(-py) + ' A' + n(r) + ',' + n(r) + ' 0 1,0 ' + n(px) + ',' + n(py) + ' A' + n(r * 1.28) + ',' + n(r * 1.28) + ' 0 0,1 ' + n(px) + ',' + n(-py) + 'Z', F, 2.6)); }
  function star(x, y, s, k, fill) { var p = '', i, a, r; k = k || 5; for (i = 0; i < k * 2; i++) { a = -Math.PI / 2 + i * Math.PI / k; r = i % 2 ? s * 0.45 : s; p += n(x + r * Math.cos(a)) + ',' + n(y + r * Math.sin(a)) + ' '; } return '<polygon points="' + p + '" fill="' + (fill === 0 ? 'none' : F) + '" stroke="' + L + '" stroke-width="2.2" stroke-linejoin="round"/>'; }
  function peacock(x, y, s, flip) {
    var g = '', a = [-116, -90, -64, -38, -12], i;
    for (i = 0; i < 5; i++) g += G('rotate(' + a[i] + ' -4 8)', P('M-4,8 C-15,-14 -14,-42 -4,-58 C6,-42 7,-14 -4,8', null, 2.2) + C(-4, -40, 8.5, null, 1.6) + C(-4, -40, 4.6, L));
    g += P('M8,31 C-13,31 -21,10 -7,-2 C6,-13 27,-6 29,10 C31,25 21,31 8,31Z', F, 2.6) + P('M20,1 C35,-12 35,-30 25,-40 C19,-46 19,-54 25,-58', null, 6) + C(28, -63, 8, F, 2.2) + C(29, -64, 2, SK) + P('M35,-66 l13,3 l-12,5Z', L, 1.4) + P('M25,-70 l-5,-12 M28,-71 l1,-14 M32,-70 l7,-11', null, 1.8) + C(20, -83, 2.4, L) + C(29, -86, 2.4, L) + C(39, -82, 2.4, L) + P('M3,31 l-2,11 M13,31 l2,11', null, 2.2) + P('M-34,46 Q4,56 40,46', null, 2.4);
    return G('translate(' + n(x) + ' ' + n(y) + ') scale(' + n((flip ? -1 : 1) * s * 100) / 100 + ' ' + n(s * 100) / 100 + ')', g);
  }
  function sun(x, y, r) { var p = '', i, a0, a1, am, k = 12; for (i = 0; i < k; i++) { a0 = Math.PI * 2 / k * i; a1 = Math.PI * 2 / k * (i + 1); am = (a0 + a1) / 2; p += (i ? 'L' : 'M') + n(x + r * 0.62 * Math.cos(a0)) + ',' + n(y + r * 0.62 * Math.sin(a0)) + ' L' + n(x + r * Math.cos(am)) + ',' + n(y + r * Math.sin(am)) + ' '; } return P(p + 'Z', F, 2.2) + C(x, y, r * 0.46, null, 2.6) + C(x, y, r * 0.2, L); }
  function diya(x, y, s) { return at(x, y, 0, s, P('M-40,0 Q0,46 40,0 Q0,12 -40,0Z', F, 2.6) + P('M0,-4 C-16,-26 -4,-44 0,-58 C4,-44 16,-26 0,-4Z', null, 2.6) + C(0, -20, 4, L) + P('M-52,6 h-12 M52,6 h12 M-30,34 l-8,10 M30,34 l8,10 M0,44 v12', null, 2) + dots(0, -34, 40, 7, 2.6, Math.PI + 0.45)); }
  function net(x, y, r, step) { var id = 'k' + (++UID), d = '', v; for (v = -r * 2; v <= r * 2; v += step) d += 'M' + n(x + v - r) + ',' + n(y - r) + ' L' + n(x + v + r) + ',' + n(y + r) + ' M' + n(x + v + r) + ',' + n(y - r) + ' L' + n(x + v - r) + ',' + n(y + r) + ' '; return '<clipPath id="' + id + '"><circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '"/></clipPath><g clip-path="url(#' + id + ')">' + P(d, null, 1.8) + '</g>'; }
  function checker(x, y, r, cell) { var id = 'k' + (++UID), s = '', i, j, k = Math.ceil(r / cell); for (i = -k; i < k; i++) for (j = -k; j < k; j++) { if ((i + j) % 2 === 0) s += '<rect x="' + n(x + i * cell) + '" y="' + n(y + j * cell) + '" width="' + cell + '" height="' + cell + '" fill="' + F + '"/>'; else s += C(x + i * cell + cell / 2, y + j * cell + cell / 2, 2.2, L); } return '<clipPath id="' + id + '"><circle cx="' + n(x) + '" cy="' + n(y) + '" r="' + n(r) + '"/></clipPath><g clip-path="url(#' + id + ')">' + s + '</g>'; }
  function spiral(x, y, R) { var d = 'M' + n(x) + ',' + n(y), a = 0, r = 2; while (r < R) { a += 0.5; r += 1.9; d += ' L' + n(x + r * Math.cos(a)) + ',' + n(y + r * Math.sin(a)); } return P(d, null, 2.6); }
  function flower(x, y, r, k, fill) { return ovals(x, y, r * 0.52, k, r * 0.42, r * 0.24, fill ? F : null) + C(x, y, r * 0.2, L); }
  function vine(x0, y0, x1, y1, x2, y2, k, sz, bud) { // quadratic stem with leaves on both sides
    var s = P('M' + n(x0) + ',' + n(y0) + ' Q' + n(x1) + ',' + n(y1) + ' ' + n(x2) + ',' + n(y2), null, 3), i, t, x, y, dx, dy, ang;
    for (i = 1; i <= k; i++) { t = i / (k + 1); x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * x1 + t * t * x2; y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * y1 + t * t * y2; dx = 2 * (1 - t) * (x1 - x0) + 2 * t * (x2 - x1); dy = 2 * (1 - t) * (y1 - y0) + 2 * t * (y2 - y1); ang = Math.atan2(dy, dx) * 180 / Math.PI; s += leaf(x, y, sz, ang + (i % 2 ? -55 : 55), i % 2 ? F : null); if (bud) s += C(x, y, 2.6, L); }
    return s;
  }
  // ---- round centre motifs: each draws inside radius R around (x, y)
  var CEN = {
    tikki: ['Classic Tikki', 3, function (x, y, R) { return C(x, y, R * 0.1, L) + ring(x, y, R * 0.2, 2.6) + ovals(x, y, R * 0.36, 8, R * 0.15, R * 0.085, F) + ring(x, y, R * 0.56, 2.4) + dots(x, y, R * 0.66, 16, R * 0.035) + petals(x, y, R * 0.72, R * 0.98, 12, R * 0.09) + dots(x, y, R * 1.06, 12, R * 0.03, Math.PI / 12); }],
    dottikki: ['Dot Tikki', 1, function (x, y, R) { return C(x, y, R * 0.3, F, 2.6) + dots(x, y, R * 0.5, 10, R * 0.055) + ring(x, y, R * 0.68, 2.6) + dots(x, y, R * 0.86, 16, R * 0.045); }],
    petaltikki: ['Petal Tikki', 2, function (x, y, R) { return C(x, y, R * 0.14, L) + petals(x, y, R * 0.18, R * 0.62, 8, R * 0.17, F) + scallop(x, y, R * 0.72, 12, R * 0.16) + dots(x, y, R * 1.0, 12, R * 0.035, Math.PI / 12); }],
    ringtikki: ['Ring Tikki', 1, function (x, y, R) { return C(x, y, R * 0.16, L) + ring(x, y, R * 0.36, 3) + ring(x, y, R * 0.58, 2.2, '5 6') + ring(x, y, R * 0.8, 3.2) + dots(x, y, R * 0.98, 14, R * 0.04); }],
    suntikki: ['Sun Tikki', 2, function (x, y, R) { return sun(x, y, R * 0.7) + ring(x, y, R * 0.84, 2.2) + dots(x, y, R * 1.0, 18, R * 0.032); }],
    jaaltikki: ['Jaal Tikki', 3, function (x, y, R) { return net(x, y, R * 0.66, R * 0.2) + ring(x, y, R * 0.66, 3) + scallop(x, y, R * 0.74, 14, R * 0.14) + dots(x, y, R * 0.98, 14, R * 0.032, Math.PI / 14); }],
    checktikki: ['Chess Tikki', 3, function (x, y, R) { return checker(x, y, R * 0.62, R * 0.2) + ring(x, y, R * 0.62, 3) + petals(x, y, R * 0.68, R * 0.96, 14, R * 0.085); }],
    spiraltikki: ['Spiral Tikki', 2, function (x, y, R) { return spiral(x, y, R * 0.62) + ring(x, y, R * 0.72, 2.4) + dots(x, y, R * 0.9, 16, R * 0.04); }],
    startikki: ['Star Tikki', 2, function (x, y, R) { return star(x, y, R * 0.6, 8) + C(x, y, R * 0.14, L) + ring(x, y, R * 0.74, 2.4) + dots(x, y, R * 0.92, 16, R * 0.035); }],
    daisy: ['Daisy', 1, function (x, y, R) { return flower(x, y, R * 0.92, 8, 1) + dots(x, y, R * 1.02, 8, R * 0.04, Math.PI / 8); }],
    fivepetal: ['Five Petal Flower', 1, function (x, y, R) { return ovals(x, y, R * 0.46, 5, R * 0.4, R * 0.27, null) + ovals(x, y, R * 0.4, 5, R * 0.2, R * 0.1, F) + C(x, y, R * 0.16, L) + leaf(x - R * 0.6, y + R * 0.7, R * 0.5, 150, F) + leaf(x + R * 0.6, y + R * 0.7, R * 0.5, 30, F); }],
    lotus: ['Lotus', 2, function (x, y, R) { return lotus(x, y + R * 0.42, R / 62) + dots(x, y - R * 0.1, R * 0.98, 7, R * 0.035, Math.PI + 0.45); }],
    rose: ['Rose', 2, function (x, y, R) { return rose(x, y, R / 44) + leaf(x - R * 0.7, y + R * 0.55, R * 0.48, 160, F) + leaf(x + R * 0.7, y + R * 0.55, R * 0.48, 20, F) + leaf(x, y - R * 0.78, R * 0.4, -90, null); }],
    roses: ['Three Roses', 3, function (x, y, R) { return rose(x, y - R * 0.42, R / 78) + rose(x - R * 0.5, y + R * 0.38, R / 88) + rose(x + R * 0.5, y + R * 0.38, R / 88) + leaf(x - R * 0.2, y + R * 0.92, R * 0.36, 110, F) + leaf(x + R * 0.2, y + R * 0.92, R * 0.36, 70, F) + dots(x, y, R * 1.05, 10, R * 0.03); }],
    butterfly: ['Butterfly', 2, function (x, y, R) { return butterfly(x, y, R / 62, 0) + dots(x, y - R * 0.95, R * 0.12, 3, R * 0.03); }],
    heart: ['Heart', 1, function (x, y, R) { return heart(x, y, R * 0.66, F) + heart(x, y, R * 0.9, null) + dots(x, y - R * 0.05, R * 1.08, 9, R * 0.035, 0.35); }],
    twinheart: ['Twin Hearts', 2, function (x, y, R) { return heart(x - R * 0.36, y, R * 0.46, F) + heart(x + R * 0.36, y + R * 0.1, R * 0.46, null) + P('M' + n(x - R * 0.9) + ',' + n(y + R * 0.75) + ' Q' + n(x) + ',' + n(y + R * 1.1) + ' ' + n(x + R * 0.9) + ',' + n(y + R * 0.75), null, 2.4) + dots(x, y - R * 0.86, R * 0.16, 3, R * 0.035); }],
    moon: ['Chand', 1, function (x, y, R) { return moon(x - R * 0.12, y, R * 0.78, -18) + star(x + R * 0.38, y - R * 0.12, R * 0.26) + dots(x, y, R * 1.02, 9, R * 0.035, 0.9); }],
    moonstar: ['Chand Sitara', 2, function (x, y, R) { return moon(x - R * 0.1, y + R * 0.05, R * 0.72, -24) + star(x + R * 0.36, y - R * 0.2, R * 0.22) + star(x + R * 0.62, y + R * 0.36, R * 0.13) + star(x + R * 0.06, y - R * 0.74, R * 0.12) + ring(x, y, R * 1.0, 2, '3 7'); }],
    peacock: ['Peacock', 3, function (x, y, R) { return peacock(x + R * 0.08, y + R * 0.3, R / 74) + dots(x, y, R * 1.08, 10, R * 0.03, 0.3); }],
    paisley: ['Paisley', 1, function (x, y, R) { return paisley(x, y, R / 44, -12) + dots(x + R * 0.62, y - R * 0.5, R * 0.2, 6, R * 0.035); }],
    twinpaisley: ['Twin Paisley', 2, function (x, y, R) { return paisley(x - R * 0.36, y - R * 0.1, R / 72, -24) + G('translate(' + n(x + R * 0.36) + ' ' + n(y + R * 0.1) + ') scale(-1 1)', paisley(0, 0, R / 72, -24)) + C(x, y + R * 0.78, R * 0.07, L) + dots(x, y, R * 1.02, 8, R * 0.03, Math.PI / 8); }],
    star: ['Star', 1, function (x, y, R) { return star(x, y, R * 0.78) + star(x, y, R * 0.34, 5, 0) + dots(x, y, R * 0.98, 10, R * 0.035, Math.PI / 10); }],
    diya: ['Diya', 2, function (x, y, R) { return diya(x, y + R * 0.3, R / 60); }],
    leafwheel: ['Leaf Wheel', 2, function (x, y, R) { var s = C(x, y, R * 0.14, L), i; for (i = 0; i < 6; i++) s += G('rotate(' + i * 60 + ' ' + n(x) + ' ' + n(y) + ')', leaf(x + R * 0.2, y, R * 0.7, 0, i % 2 ? F : null)); return s + dots(x, y, R * 1.02, 12, R * 0.032, Math.PI / 12); }],
    diamond: ['Diamond', 2, function (x, y, R) { return P('M' + n(x) + ',' + n(y - R * 0.95) + ' L' + n(x + R * 0.7) + ',' + n(y) + ' L' + n(x) + ',' + n(y + R * 0.95) + ' L' + n(x - R * 0.7) + ',' + n(y) + 'Z', null, 3) + P('M' + n(x) + ',' + n(y - R * 0.62) + ' L' + n(x + R * 0.44) + ',' + n(y) + ' L' + n(x) + ',' + n(y + R * 0.62) + ' L' + n(x - R * 0.44) + ',' + n(y) + 'Z', F, 2.2) + C(x, y, R * 0.12, L) + C(x - R * 0.86, y, R * 0.05, L) + C(x + R * 0.86, y, R * 0.05, L); }]
  };
  // ---- finger styles, drawn in finger space: base at 0,0, tip at 0,-len, half width hw
  function capTip(len, hw, from) { var y = -len * from; return P('M' + n(-hw) + ',' + n(y) + ' L' + n(-hw) + ',' + n(-(len - hw - 3)) + ' A' + n(hw) + ',' + n(hw) + ' 0 0 1 ' + n(hw) + ',' + n(-(len - hw - 3)) + ' L' + n(hw) + ',' + n(y) + ' Q0,' + n(y + hw * 0.7) + ' ' + n(-hw) + ',' + n(y) + 'Z', F, 2.2); }
  function band(y, hw, dot) { return P('M' + n(-hw) + ',' + n(y) + ' q' + n(hw) + ',7 ' + n(hw * 2) + ',0', null, 2.6) + P('M' + n(-hw) + ',' + n(y - 9) + ' q' + n(hw) + ',7 ' + n(hw * 2) + ',0', null, 2.2) + (dot ? C(0, y - 17, 2.8, L) : ''); }
  function zig(y0, y1, hw, step) { var d = 'M' + n(-hw) + ',' + n(y0), y, s = 1; for (y = y0 - step; y >= y1; y -= step) { d += ' L' + n(hw * s) + ',' + n(y); s = -s; } return P(d, null, 2); }
  var FIN = {
    none: ['', 0, function () { return ''; }],
    tips: ['Dark Tips', 1, function (len, hw) { return capTip(len, hw, 0.72); }],
    rings: ['Ring Bands', 1, function (len, hw) { return band(-len * 0.3, hw, 1) + band(-len * 0.6, hw, 0); }],
    dots: ['Dot Lines', 1, function (len, hw) { var s = '', i; for (i = 0; i < 5; i++) s += C(0, -len * (0.16 + i * 0.15), 5 - i * 0.6, L); return s; }],
    chevron: ['Chevrons', 2, function (len, hw) { var s = '', i, y; for (i = 0; i < 4; i++) { y = -len * (0.2 + i * 0.16); s += P('M' + n(-hw) + ',' + n(y) + ' L0,' + n(y - hw * 0.8) + ' L' + n(hw) + ',' + n(y), null, 2.4); } return s + C(0, -len * 0.84, 3.4, L); }],
    leafy: ['Leaf Fingers', 2, function (len, hw) { var s = P('M0,-6 L0,' + n(-len * 0.82), null, 2.4), i; for (i = 0; i < 4; i++) s += leaf(0, -len * (0.16 + i * 0.17), hw * 0.95, i % 2 ? -145 : -35, i % 2 ? F : null); return s + C(0, -len * 0.88, 3, L); }],
    jaal: ['Jaal Fingers', 3, function (len, hw) { return band(-len * 0.14, hw, 0) + zig(-len * 0.2, -len * 0.66, hw, hw * 0.9) + G('scale(-1 1)', zig(-len * 0.2, -len * 0.66, hw, hw * 0.9)) + capTip(len, hw, 0.74); }],
    full: ['Full Fingers', 3, function (len, hw) { return band(-len * 0.16, hw, 0) + P('M' + n(-hw) + ',' + n(-len * 0.3) + ' L0,' + n(-len * 0.3 - hw) + ' L' + n(hw) + ',' + n(-len * 0.3) + ' L0,' + n(-len * 0.3 + hw * 0.6) + 'Z', F, 2) + band(-len * 0.5, hw, 1) + capTip(len, hw, 0.7); }],
    hearts: ['Tiny Hearts', 1, function (len, hw) { return heart(0, -len * 0.3, hw * 0.6, F) + C(0, -len * 0.52, 3, L) + C(0, -len * 0.64, 2.4, L) + C(0, -len * 0.74, 2, L); }],
    stars: ['Star Tips', 1, function (len, hw) { return star(0, -len * 0.34, hw * 0.85) + C(0, -len * 0.58, 3, L) + C(0, -len * 0.7, 2.4, L); }],
    flowers: ['Flower Rings', 2, function (len, hw) { return flower(0, -len * 0.36, hw * 0.95, 6, 1) + band(-len * 0.64, hw, 0); }],
    index: ['Index Bel', 2, function (len, hw, i) { if (i !== 1) return ''; var s = P('M0,0 L0,' + n(-len * 0.8), null, 2.6), k; for (k = 0; k < 4; k++) s += leaf(0, -len * (0.14 + k * 0.17), hw, k % 2 ? -145 : -35, k % 2 ? null : F); return s + capTip(len, hw, 0.8); }],
    middle: ['Ring Chain', 2, function (len, hw, i) { if (i !== 2) return ''; return band(-len * 0.3, hw, 0) + flower(0, -len * 0.46, hw * 0.8, 6, 1) + P('M0,0 L0,' + n(-len * 0.2), null, 2.2) + C(0, -6, 2.6, L); }]
  };
  // ---- bands across a wrist or ankle: from x0 to x1 at height y
  function cuffLine(x0, x1, y, w) { return P('M' + n(x0) + ',' + n(y) + ' Q' + n((x0 + x1) / 2) + ',' + n(y + 9) + ' ' + n(x1) + ',' + n(y), null, w || 2.8); }
  var CUF = {
    none: ['', 0, function () { return ''; }],
    band: ['Dot Band', 1, function (x0, x1, y) { var s = cuffLine(x0, x1, y) + cuffLine(x0, x1, y + 22), x, k = 7, i; for (i = 0; i < k; i++) { x = x0 + (x1 - x0) * (i + 0.5) / k; s += C(x, y + 14 + 4 * Math.sin(Math.PI * (i + 0.5) / k), 3.2, L); } return s; }],
    bangles: ['Bangles', 1, function (x0, x1, y) { return cuffLine(x0, x1, y, 4.2) + cuffLine(x0, x1, y + 14, 2) + cuffLine(x0, x1, y + 28, 4.2) + cuffLine(x0, x1, y + 42, 2); }],
    scallop: ['Scallop Cuff', 2, function (x0, x1, y) { var s = cuffLine(x0, x1, y) + cuffLine(x0, x1, y + 8, 1.8), k = 6, i, a, b, w = (x1 - x0) / k; for (i = 0; i < k; i++) { a = x0 + w * i; b = y + 10 + 5 * Math.sin(Math.PI * (i + 0.5) / k); s += P('M' + n(a) + ',' + n(b) + ' q' + n(w / 2) + ',' + n(w * 0.8) + ' ' + n(w) + ',0', null, 2.2) + C(a + w / 2, b + w * 0.62, 2.6, L); } return s; }],
    chain: ['Hanging Chain', 2, function (x0, x1, y) { var s = P('M' + n(x0) + ',' + n(y) + ' Q' + n((x0 + x1) / 2) + ',' + n(y + 40) + ' ' + n(x1) + ',' + n(y), null, 2.6), k = 7, i, t, x, yy; for (i = 1; i < k; i++) { t = i / k; x = x0 + (x1 - x0) * t; yy = y + 80 * t * (1 - t); s += P('M' + n(x) + ',' + n(yy) + ' v10', null, 1.8) + C(x, yy + 14, 3.6, i % 2 ? F : L, i % 2 ? 1.6 : 0); } return s; }],
    lace: ['Lace Cuff', 3, function (x0, x1, y) { var s = cuffLine(x0, x1, y) + cuffLine(x0, x1, y + 34), k = 8, i, w = (x1 - x0) / k, d = ''; for (i = 0; i < k; i++) d += 'M' + n(x0 + w * i) + ',' + n(y + 6) + ' L' + n(x0 + w * (i + 0.5)) + ',' + n(y + 30) + ' L' + n(x0 + w * (i + 1)) + ',' + n(y + 6) + ' '; s += P(d, null, 1.8); for (i = 0; i < k; i++) s += C(x0 + w * (i + 0.5), y + 14, 2.4, L); return s + CUF.scallop[2](x0, x1, y + 34); }],
    leaves: ['Leaf Band', 2, function (x0, x1, y) { var s = cuffLine(x0, x1, y + 14, 2.2), k = 6, i, w = (x1 - x0) / k; for (i = 0; i < k; i++) s += leaf(x0 + w * (i + 0.15), y + 16 + 4 * Math.sin(Math.PI * (i + 0.5) / k), w * 0.72, i % 2 ? 28 : -28, i % 2 ? F : null); return s; }],
    flowers: ['Flower Bracelet', 2, function (x0, x1, y) { var s = '', k = 5, i, w = (x1 - x0) / k, x; for (i = 0; i < k; i++) { x = x0 + w * (i + 0.5); s += flower(x, y + 18 + 5 * Math.sin(Math.PI * (i + 0.5) / k), w * 0.46, 6, i % 2 === 0); } return s + cuffLine(x0, x1, y - 2, 1.8) + cuffLine(x0, x1, y + 40, 1.8); }]
  };
  // ---- a long column of pattern for a forearm or shin: centre x, from y0 down to y1, half width hw
  var COL = {
    none: ['', 0, function () { return ''; }],
    bands: ['Arm Bands', 2, function (x, y0, y1, hw) { var s = '', y, i = 0, ks = ['scallop', 'band', 'leaves', 'bangles']; for (y = y0 + 40; y < y1 - 60; y += 170) { s += CUF[ks[i % 4]][2](x - hw - i * 4, x + hw + i * 4, y); i++; } return s; }],
    bel: ['Long Bel', 2, function (x, y0, y1, hw) { var s = '', y, i = 0, step = 210; for (y = y0 + 10; y < y1 - step * 0.6; y += step) { s += vine(x + (i % 2 ? hw * 0.5 : -hw * 0.5), y, x + (i % 2 ? -hw * 1.1 : hw * 1.1), y + step / 2, x + (i % 2 ? hw * 0.5 : -hw * 0.5) * -1, y + step, 4, hw * 0.42, 1); i++; } return s; }],
    tikkis: ['Tikki Row', 2, function (x, y0, y1, hw) { var s = '', y, r = hw * 0.7, ks = ['petaltikki', 'ringtikki', 'dottikki', 'daisy'], i = 0; for (y = y0 + r + 40; y < y1 - r; y += r * 2.9) { s += CEN[ks[i % 4]][2](x, y, r); if (y + r * 1.45 < y1 - r) s += C(x, y + r * 1.45, 4, L) + C(x, y + r * 1.2, 2.6, L) + C(x, y + r * 1.7, 2.6, L); r *= 0.9; i++; } return s; }],
    jaal: ['Jaal Sleeve', 3, function (x, y0, y1, hw) { var top = y0 + 50, bot = Math.min(y1 - 40, top + 420), id = 'k' + (++UID), d = '', v, st = 34; for (v = -hw * 2 - (bot - top); v <= hw * 2 + (bot - top); v += st) d += 'M' + n(x + v) + ',' + n(top) + ' l' + n(bot - top) + ',' + n(bot - top) + ' M' + n(x + v) + ',' + n(top) + ' l' + n(-(bot - top)) + ',' + n(bot - top) + ' '; return '<clipPath id="' + id + '"><rect x="' + n(x - hw - 14) + '" y="' + n(top) + '" width="' + n(hw * 2 + 28) + '" height="' + n(bot - top) + '"/></clipPath><g clip-path="url(#' + id + ')">' + P(d, null, 1.8) + '</g>' + CUF.band[2](x - hw - 10, x + hw + 10, top - 30) + CUF.scallop[2](x - hw - 16, x + hw + 16, bot + 4); }],
    paisleys: ['Paisley Trail', 2, function (x, y0, y1, hw) { var s = '', y, i = 0; for (y = y0 + 80; y < y1 - 60; y += 150) { s += (i % 2 ? G('translate(' + n(x + hw * 0.25) + ' ' + n(y) + ') scale(-1 1)', paisley(0, 0, hw / 62, -20)) : paisley(x - hw * 0.25, y, hw / 62, -20)) + C(x + (i % 2 ? -hw * 0.6 : hw * 0.6), y + 30, 3.4, L) + C(x + (i % 2 ? -hw * 0.75 : hw * 0.75), y + 50, 2.6, L); i++; } return s; }]
  };
  // ---- skin shapes. Hand space: fingers up, thumb on the right, wrist at y 600, forearm runs down to y 1400.
  var HAND = { c: [300, 478], R: 96, f: [[196, 398, -16, 150, 42], [244, 372, -7, 195, 50], [300, 364, 0, 215, 52], [358, 374, 8, 190, 50], [408, 500, 52, 150, 56]], wx: [226, 374], wy: 612 }; // little, ring, middle, index, thumb
  var FOOT = { c: [304, 440], R: 80, f: [[226, 250, -3, 84, 60], [286, 238, 0, 76, 42], [333, 244, 3, 70, 40], [375, 256, 7, 62, 38], [409, 274, 11, 52, 34]], wx: [250, 362], wy: 640 }; // big toe first
  var PALM_D = 'M186,1400 C192,1100 214,800 222,600 C190,560 178,470 186,402 C190,372 215,356 250,352 L350,352 C392,354 412,380 414,420 C418,490 408,560 378,600 C386,800 408,1100 414,1400Z';
  var FOOT_D = 'M214,1400 C210,1100 232,820 246,650 C226,600 200,500 192,400 C186,330 190,270 212,238 C224,222 242,216 262,214 L398,234 C422,246 430,292 426,352 C420,452 392,560 366,650 C380,820 402,1100 398,1400Z';
  function skinHand(T, palmSide) {
    var s = '<path d="' + PALM_D + '"/>', d = '', i, f;
    for (i = 0; i < 5; i++) { f = HAND.f[i]; s += G('translate(' + f[0] + ' ' + f[1] + ') rotate(' + f[2] + ')', '<rect x="' + (-f[4] / 2) + '" y="' + (-f[3]) + '" width="' + f[4] + '" height="' + (f[3] + 40) + '" rx="' + f[4] / 2 + '"/>'); }
    s = '<g fill="' + (palmSide ? T.palm : T.skin) + '">' + s + '</g>';
    for (i = 0; i < 5; i++) {
      f = HAND.f[i];
      if (palmSide) d += G('translate(' + f[0] + ' ' + f[1] + ') rotate(' + f[2] + ')', '<path d="M' + n(-f[4] * 0.36) + ',' + n(-f[3] * 0.36) + ' q' + n(f[4] * 0.36) + ',6 ' + n(f[4] * 0.72) + ',0 M' + n(-f[4] * 0.36) + ',' + n(-f[3] * 0.66) + ' q' + n(f[4] * 0.36) + ',5 ' + n(f[4] * 0.72) + ',0 M' + n(-f[4] * 0.4) + ',-6 q' + n(f[4] * 0.4) + ',7 ' + n(f[4] * 0.8) + ',0" fill="none" stroke="' + T.crease + '" stroke-width="1.6" opacity=".55"/>');
      else d += G('translate(' + f[0] + ' ' + f[1] + ') rotate(' + f[2] + ')', '<rect x="' + n(-f[4] * 0.3) + '" y="' + n(-f[3] + 7) + '" width="' + n(f[4] * 0.6) + '" height="' + n(f[4] * 0.62) + '" rx="' + n(f[4] * 0.26) + '" fill="' + T.nail + '" opacity=".9"/><path d="M' + n(-f[4] * 0.3) + ',' + n(-f[3] * 0.52) + ' q' + n(f[4] * 0.3) + ',-6 ' + n(f[4] * 0.6) + ',0 M' + n(-f[4] * 0.3) + ',' + n(-f[3] * 0.46) + ' q' + n(f[4] * 0.3) + ',-6 ' + n(f[4] * 0.6) + ',0" fill="none" stroke="' + T.crease + '" stroke-width="1.5" opacity=".5"/>');
    }
    if (palmSide) d += '<path d="M196,470 C240,430 310,420 392,440 M200,520 C250,480 320,480 380,505 M286,600 C262,540 280,470 352,428" fill="none" stroke="' + T.crease + '" stroke-width="2" opacity=".5" stroke-linecap="round"/>';
    else d += '<path d="M210,412 q14,-9 28,0 M262,392 q14,-9 28,0 M318,388 q14,-9 28,0 M370,402 q13,-8 26,0" fill="none" stroke="' + T.crease + '" stroke-width="1.6" opacity=".45" stroke-linecap="round"/>';
    return s + d;
  }
  function skinFoot(T) {
    var s = '<path d="' + FOOT_D + '"/>', d = '', i, f;
    for (i = 0; i < 5; i++) { f = FOOT.f[i]; s += G('translate(' + f[0] + ' ' + f[1] + ') rotate(' + f[2] + ')', '<rect x="' + (-f[4] / 2) + '" y="' + (-f[3]) + '" width="' + f[4] + '" height="' + (f[3] + 40) + '" rx="' + f[4] / 2 + '"/>'); d += G('translate(' + f[0] + ' ' + f[1] + ') rotate(' + f[2] + ')', '<rect x="' + n(-f[4] * 0.32) + '" y="' + n(-f[3] + 6) + '" width="' + n(f[4] * 0.64) + '" height="' + n(f[4] * 0.56) + '" rx="' + n(f[4] * 0.24) + '" fill="' + T.nail + '" opacity=".9"/>'); }
    return '<g fill="' + T.skin + '">' + s + '</g>' + d + '<path d="M262,640 q38,14 84,0" fill="none" stroke="' + T.crease + '" stroke-width="1.8" opacity=".4"/>';
  }
  var SH_D = 'M96,0 C146,96 250,128 360,142 C462,160 520,240 524,340 C528,480 512,620 502,750 L0,750 L0,0Z';
  function skinShoulder(T) { return '<path d="' + SH_D + '" fill="' + T.skin + '"/><path d="M0,214 C90,196 190,172 264,150 C276,262 290,384 322,472 C330,560 322,660 312,750 L0,750Z" fill="#fbf6ec"/><path d="M0,214 C90,196 190,172 264,150 C276,262 290,384 322,472 C330,560 322,660 312,750" fill="none" stroke="#e0d3bd" stroke-width="3"/><path d="M322,472 C336,520 340,560 338,600" fill="none" stroke="' + T.crease + '" stroke-width="2.4" opacity=".4" stroke-linecap="round"/><path d="M96,0 C146,96 250,128 360,142" fill="none" stroke="' + T.shade + '" stroke-width="2" opacity=".35"/>'; }
  // ---- drawing a recipe on a hand or a foot (in hand or foot space)
  function onLimb(B, r, isFoot) {
    var s = '', x = B.c[0], y = B.c[1], R = B.R * (r.cs === 0 ? 0.62 : r.cs === 2 ? 1.08 : 0.88), i, f, lim = isFoot ? 5 : (r.th ? 5 : 4), fs = FIN[r.fg] || FIN.none;
    if (r.tr === 'diag' || r.tr === 'diag2') {
      var m = r.tr === 'diag2' ? -1 : 1, fx = B.f[isFoot ? 1 : (m > 0 ? 3 : 1)], x0 = x - m * 62, y0 = B.wy + 10;
      s += vine(x0, y0, x - m * 86, y - 20, fx[0], fx[1] + 8, 5, 30, 1) + (m > 0 ? paisley(x0 + 26, y0 - 52, 0.62, -30) : G('translate(' + n(x0 - 26) + ' ' + n(y0 - 52) + ') scale(-1 1)', paisley(0, 0, 0.62, -30)));
      x -= m * 18; y -= 8; R = Math.min(R, B.R * 0.6);
    } else if (r.tr === 'bel') {
      s += vine(x, B.wy + 6, x + 70, y + 60, x - 4, y + R * 0.9, 3, 26, 1) + vine(x - 4, y - R * 0.9, x - 40, y - R * 1.3, B.f[2][0], B.f[2][1] + 10, 2, 22, 0);
    } else if (r.tr === 'corner') {
      s += paisley(x - B.R * 0.72, B.wy - 46, 0.7, -34) + G('translate(' + n(x + B.R * 0.72) + ' ' + n(B.wy - 46) + ') scale(-1 1)', paisley(0, 0, 0.7, -34)) + C(x, B.wy - 20, 4, L) + C(x - 16, B.wy - 12, 2.8, L) + C(x + 16, B.wy - 12, 2.8, L);
      y -= 14; R = Math.min(R, B.R * 0.8);
    } else if (r.tr === 'drops') {
      for (i = 0; i < 4; i++) { f = B.f[isFoot ? i + 1 : i]; s += P('M' + n(x + (f[0] - x) * 0.42) + ',' + n(y - R * 0.86) + ' Q' + n(f[0]) + ',' + n(y - R * 1.2) + ' ' + n(f[0]) + ',' + n(f[1] + 6), null, 1.8) + C(f[0], f[1] + 2, 3.2, L); }
    }
    if (r.c && CEN[r.c]) s += CEN[r.c][2](x, y, R);
    if (r.ch) s += C(x, y, R * 0.4, SK) + ring(x, y, R * 0.4, 2.2) + '<text x="' + n(x) + '" y="' + n(y + R * 0.2) + '" text-anchor="middle" font-family="Georgia,Times New Roman,serif" font-weight="700" font-style="italic" font-size="' + n(R * 0.58) + '" fill="' + L + '">' + String(r.ch).replace(/[^A-Za-z]/g, '').slice(0, 1).toUpperCase() + '</text>';
    for (i = 0; i < lim; i++) { f = B.f[i]; if (!isFoot && i === 4 && (r.fg === 'index' || r.fg === 'middle')) continue; s += G('translate(' + f[0] + ' ' + f[1] + ') rotate(' + f[2] + ')', fs[2](f[3], f[4] / 2 - 4, isFoot ? i + 1 : i)); }
    if (r.cf && CUF[r.cf]) s += CUF[r.cf][2](B.wx[0] + 4, B.wx[1] - 4, B.wy + (isFoot ? 6 : 14));
    if (r.ex === 'sideleaf') s += leaf(x - B.R * 1.02, y + 10, 34, 200, F) + leaf(x + B.R * 1.02, y + 10, 34, -20, F);
    if (r.ex === 'cornerdots') s += dots(x, y, B.R * 1.12, 4, 4.2, Math.PI / 4);
    if (r.ex === 'crown') s += P('M' + n(x - 30) + ',' + n(y - R - 10) + ' l12,-16 l9,12 l9,-20 l9,20 l9,-12 l12,16', null, 2.2);
    if (r.col && COL[r.col]) s += COL[r.col][2](300, B.wy + (r.cf && r.cf !== 'none' ? 70 : 30), isFoot ? 1380 : 1300, 66);
    return s;
  }
  function onShoulder(r) {
    var R = r.cs === 0 ? 66 : r.cs === 2 ? 100 : 84, X = 418, Y = 292, s = CEN[r.c] ? CEN[r.c][2](X, Y, R) : '', i;
    if (r.tr === 'drops') for (i = -1; i <= 1; i++) s += P('M' + n(X + i * 40) + ',' + n(Y + R + 22 - Math.abs(i) * 12) + ' v' + n(70 - Math.abs(i) * 18), null, 1.8) + C(X + i * 40, Y + R + 100 - Math.abs(i) * 30, 4.4, F, 1.8) + C(X + i * 40, Y + R + 116 - Math.abs(i) * 30, 2.4, L);
    if (r.tr === 'bel') s += vine(X + 4, Y + R + 16, X + 58, Y + R + 110, X + 6, Y + R + 220, 5, 30, 1);
    if (r.tr === 'diag') s += vine(300, 160, 352, 150, X - 20, Y - R - 8, 3, 24, 0) + vine(X + 4, Y + R + 16, X + 50, Y + R + 90, X + 10, Y + R + 170, 3, 28, 1);
    if (r.tr === 'corner') s += paisley(X - R - 6, Y + R + 30, 0.6, -150) + paisley(X + R - 6, Y + R + 40, 0.6, 150);
    if (r.cf && r.cf !== 'none') s += CUF[r.cf][2](336, 506, 640);
    return s;
  }
  var STAGE = {
    hb: ['Back Hand', 'matrix(1 0 0 1 0 0)'], hp: ['Front Hand', 'matrix(1 0 0 1 0 0)'], men: ['Gents Hand', 'matrix(1.08 0 0 1 -24 0)'], kid: ['Kids Hand', 'matrix(.82 0 0 .82 54 128)'],
    arm: ['Full Hand', 'matrix(.62 0 0 .62 114 -78)'], ft: ['Foot', 'matrix(1 0 0 1 0 12)'], leg: ['Leg', 'matrix(-.6 0 0 -.6 482 836)'], sh: ['Shoulder', ''], pp: ['Both Hands', ''], ftp: ['Both Feet', '']
  };
  function body(r, T) {
    var st = r.st, palm = st === 'hp' || st === 'arm' || st === 'pp';
    SK = palm ? T.palm : T.skin;
    function limb(tf, foot, rr) { return G(tf, (foot ? skinFoot(T) : skinHand(T, palm)) + '<g class="ink">' + onLimb(foot ? FOOT : HAND, rr || r, foot) + '</g>'); }
    if (st === 'sh') return skinShoulder(T) + '<g class="ink">' + onShoulder(r) + '</g>';
    if (st === 'pp') return limb('matrix(.56 0 0 .56 218 150)', 0) + limb('matrix(-.56 0 0 .56 382 150)', 0);
    if (st === 'ftp') return limb('matrix(.6 0 0 .6 -62 176)', 1) + limb('matrix(-.6 0 0 .6 662 176)', 1);
    return limb(STAGE[st][1], st === 'ft' || st === 'leg');
  }
  function svg(r, tone, opt) {
    var T = TONE[tone === 'fair' ? 'fair' : 'brown'], id; L = T.L; F = T.F; UID = (opt && opt.uid) || 0; id = 'b' + ((opt && opt.uid) || 0);
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 750"' + (opt && opt.attrs ? ' ' + opt.attrs : '') + '><defs><radialGradient id="' + id + '" cx="50%" cy="42%" r="75%"><stop offset="0" stop-color="' + T.bg1 + '"/><stop offset="1" stop-color="' + T.bg2 + '"/></radialGradient></defs><rect width="600" height="750" fill="url(#' + id + ')"/><ellipse cx="300" cy="742" rx="230" ry="16" fill="#000" opacity=".06"/>' + body(r, T) + '</svg>';
  }
  function level(r) { var k = 0; k += r.c ? CEN[r.c][1] + (r.cs === 2 ? 1 : 0) : 0; k += (FIN[r.fg] || FIN.none)[1] * 1.2; k += (CUF[r.cf] || CUF.none)[1]; k += r.tr && r.tr !== 'none' ? 2 : 0; k += r.col && r.col !== 'none' ? 3 : 0; k += r.th ? 0.5 : 0; return k <= 3.2 ? 'Easy' : k <= 6.4 ? 'Medium' : 'Detailed'; }
  var TRN = { diag: 'Arabic Bel', diag2: 'Reverse Bel', bel: 'Centre Bel', corner: 'Paisley Corners', drops: 'Drop Lines' };
  function title(r) { var a = [], c = r.c && CEN[r.c] ? CEN[r.c][0] : '', sz = r.cs === 2 ? 'Big ' : r.cs === 0 ? 'Small ' : ''; if (r.ch) c = 'Letter ' + String(r.ch).toUpperCase() + (c ? ' ' + c : ''); if (r.tr && TRN[r.tr]) a.push(c ? sz + c + ' ' + TRN[r.tr] : TRN[r.tr]); else if (c) a.push(sz + c); return a.join(' '); }
  function parts(r) { var a = []; if (r.fg && FIN[r.fg] && FIN[r.fg][0]) a.push(FIN[r.fg][0]); if (r.th) a.push('Thumb'); if (r.cf && CUF[r.cf] && CUF[r.cf][0]) a.push(CUF[r.cf][0]); if (r.col && COL[r.col] && COL[r.col][0]) a.push(COL[r.col][0]); if (r.ex === 'sideleaf') a.push('Side Leaves'); if (r.ex === 'crown') a.push('Crown'); if (r.ex === 'cornerdots') a.push('Corner Dots'); return a; }
  var API = { svg: svg, level: level, title: title, parts: parts, CEN: CEN, FIN: FIN, CUF: CUF, COL: COL, STAGE: STAGE };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.MH = API;
})(this);
