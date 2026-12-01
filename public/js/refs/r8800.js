(function (root) {
  'use strict';
  var R = root.ReferenceRecipes || require('../reference-recipes.js');
  var K = root.ReferenceKit || require('../reference-kit.js');
  var Q0 = K.Q;
  var G = K.guy;
  function isLayer(x) {
    return Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'string' && (x[0].charAt(0) === '#' || x[0] === 'none');
  }
  function flat(x) {
    if (typeof x === 'string') return [x];
    if (isLayer(x)) return [x];
    var o = [], j;
    for (j = 0; j < x.length; j++) o = o.concat(flat(x[j]));
    return o;
  }
  function Q(list) { return Q0(flat(list)); }
  function P(v) { return Math.round(v); }
  function e(c, x, y, rx, ry, fl, rot) {
    return c + '|E' + P(x) + ' ' + P(y) + ' ' + P(rx) + ' ' + P(ry) + (rot ? ' ' + P(rot) : '') + (fl ? '|' + fl : '');
  }
  function r(c, x, y, w, h, rad, fl) {
    return c + '|R' + P(x) + ' ' + P(y) + ' ' + P(w) + ' ' + P(h) + (rad ? ' ' + P(rad) : '') + (fl ? '|' + fl : '');
  }
  function p(c, d, fl) { return c + '|' + d + (fl ? '|' + fl : ''); }
  function ln(c, w, d) { return '-' + c + w + '|' + d; }
  function tb(d, w, c) { return [ln('k', w + 14, d), ln(c, w, d)]; }
  function pp(a) {
    var s = '', i;
    for (i = 0; i < a.length; i++) s += (i ? 'L' : 'M') + P(a[i][0]) + ' ' + P(a[i][1]);
    return s;
  }
  function poly(c, pts, fl) { return p(c, pp(pts) + 'Z', fl); }
  function sd(x, y) { return e('w', x, y, 9, 9, 'n'); }
  function star(x, y, R1, c) {
    var pts = [], i, a, rr;
    for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; rr = i % 2 ? R1 * 0.45 : R1; pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
    return poly(c, pts);
  }
  function heart(x, y, s, c) {
    return p(c, 'M' + P(x) + ' ' + P(y + 60 * s) + 'C' + P(x - 90 * s) + ' ' + P(y - 10 * s) + ' ' + P(x - 70 * s) + ' ' + P(y - 80 * s) + ' ' + P(x - 10 * s) + ' ' + P(y - 50 * s) + 'Q' + P(x) + ' ' + P(y - 42 * s) + ' ' + P(x) + ' ' + P(y - 30 * s) + 'Q' + P(x) + ' ' + P(y - 42 * s) + ' ' + P(x + 10 * s) + ' ' + P(y - 50 * s) + 'C' + P(x + 70 * s) + ' ' + P(y - 80 * s) + ' ' + P(x + 90 * s) + ' ' + P(y - 10 * s) + ' ' + P(x) + ' ' + P(y + 60 * s) + 'Z');
  }
  function face(c) { return e(c, 500, 500, 340, 340, 'w16'); }
  function cloud(x, y, s) { return [e('w', x, y, 90 * s, 45 * s), e('w', x - 60 * s, y + 10 * s, 60 * s, 35 * s), e('w', x + 60 * s, y + 10 * s, 65 * s, 36 * s), e('w', x, y + 14 * s, 100 * s, 30 * s, 'n')]; }

  var boro = ['@bg s', cloud(180, 150, 1.2), cloud(830, 220, 1), '@gr g 900', e('w', 500, 910, 420, 30, 'n'), r('v', 100, 760, 800, 120, 0), r('n', 100, 740, 800, 24, 0), r('v', 170, 640, 660, 120, 0), r('n', 170, 620, 660, 24, 0), r('v', 240, 520, 520, 120, 0), r('n', 240, 500, 520, 24, 0),
    r('v', 310, 420, 380, 100, 0), r('n', 310, 402, 380, 20, 0)];
  (function () {
    var i, xs = [140, 250, 360, 470, 580, 690, 800];
    for (i = 0; i < xs.length; i++) boro.push(p('n', 'M' + (xs[i] - 36) + ' 740Q' + xs[i] + ' 660 ' + (xs[i] + 36) + ' 740Z'), e('k', xs[i], 715, 8, 8, 'n'));
    for (i = 0; i < 5; i++) boro.push(p('n', 'M' + (230 + i * 130 - 34) + ' 620Q' + (230 + i * 130) + ' 545 ' + (230 + i * 130 + 34) + ' 620Z'), e('k', 230 + i * 130, 595, 8, 8, 'n'));
  })();
  boro.push(p('n', 'M370 500Q500 410 630 500Z'), e('k', 440, 470, 8, 8, 'n'), e('k', 560, 470, 8, 8, 'n'), p('n', 'M410 402Q500 270 590 402Z'), e('k', 500, 360, 10, 10, 'n'), poly('n', [[480, 290], [500, 220], [520, 290]]), ln('n', 9, 'M500 220L500 170'),
    tb('M60 880L60 560', 26, 'n'), p('g', 'M60 570Q10 520 -20 540Q30 500 60 540Q100 480 140 510Q100 540 60 570Z'), tb('M940 880L940 600', 26, 'n'), p('m', 'M940 610Q990 560 1020 580Q970 540 940 580Q900 520 860 550Q900 580 940 610Z'), poly('v', [[840, 360], [870, 330], [900, 360]], 'n'));

  Object.assign(R, K.N({
    '婆羅浮屠': Q(boro)
  }));
})(typeof globalThis !== 'undefined' ? globalThis : this);
