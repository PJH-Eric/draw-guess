(function (root) {
  'use strict';
  var R = root.ReferenceRecipes || require('../reference-recipes.js');
  var K = root.ReferenceKit || require('../reference-kit.js');
  var Q0 = K.Q;
  function flat(x) {
    if (typeof x === 'string') return [x];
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
  function star(x, y, R1, c) {
    var pts = [], i, a, rr;
    for (i = 0; i < 10; i++) { a = -Math.PI / 2 + i * Math.PI / 5; rr = i % 2 ? R1 * 0.45 : R1; pts.push([x + rr * Math.cos(a), y + rr * Math.sin(a)]); }
    return poly(c, pts);
  }
  function wheel(x, y, rr) { return [e('k', x, y, rr, rr, 'b'), e('v', x, y, rr * 0.5, rr * 0.5, 'n'), e('w', x, y, rr * 0.18, rr * 0.18, 'n')]; }
  function win(x, y, w, h) { return r('s', x, y, w, h, 8); }
  function cloud(x, y, s) {
    return [e('w', x, y, 90 * s, 45 * s, 'b'), e('w', x - 70 * s, y + 10 * s, 60 * s, 35 * s, 'b'), e('w', x + 70 * s, y + 10 * s, 60 * s, 35 * s, 'b'), e('w', x, y + 12 * s, 110 * s, 30 * s, 'n')];
  }
  function arch(x, y, w, h) {
    return p('k', 'M' + P(x) + ' ' + P(y + h) + 'L' + P(x) + ' ' + P(y + w / 2) + 'A' + P(w / 2) + ' ' + P(w / 2) + ' 0 0 1 ' + P(x + w) + ' ' + P(y + w / 2) + 'L' + P(x + w) + ' ' + P(y + h) + 'Z', 'n');
  }
  function heart(x, y, s, c) {
    return p(c, 'M' + P(x) + ' ' + P(y + 60 * s) + 'C' + P(x - 90 * s) + ' ' + P(y) + ' ' + P(x - 60 * s) + ' ' + P(y - 60 * s) + ' ' + P(x - 30 * s) + ' ' + P(y - 60 * s) + 'C' + P(x - 10 * s) + ' ' + P(y - 60 * s) + ' ' + P(x) + ' ' + P(y - 40 * s) + ' ' + P(x) + ' ' + P(y - 30 * s) + 'C' + P(x) + ' ' + P(y - 40 * s) + ' ' + P(x + 10 * s) + ' ' + P(y - 60 * s) + ' ' + P(x + 30 * s) + ' ' + P(y - 60 * s) + 'C' + P(x + 60 * s) + ' ' + P(y - 60 * s) + ' ' + P(x + 90 * s) + ' ' + P(y) + ' ' + P(x) + ' ' + P(y + 60 * s) + 'Z', 'b');
  }

  function frond(x, y, rot) { return e('g', x, y, 120, 34, 'b', rot); }
  var boracay = ['@bg s', e('y', 160, 140, 70, 70, 'b'), cloud(620, 150, 1), cloud(900, 260, 0.7), '@gr m 480', ln('b', 7, 'M520 540Q570 510 620 540'), ln('b', 7, 'M80 600Q130 570 180 600'), ln('b', 7, 'M300 520Q350 490 400 520'),
    ln('n', 16, 'M40 640L460 640'), p('n', 'M120 600L420 600L370 660L170 660Z', 'b'), poly('w', [[270, 590], [270, 330], [150, 590]], 'b'), poly('r', [[285, 590], [285, 380], [400, 590]], 'b'), ln('k', 7, 'M270 330L270 600'),
    p('y', 'M-40 760Q300 700 600 740Q850 770 1040 700L1040 1040L-40 1040Z', 'b'), tb('M820 840Q800 620 720 440', 34, 'n'),
    frond(600, 440, -25), frond(840, 430, 25), frond(640, 350, -65), frond(790, 340, 65), frond(720, 300, 0), e('n', 700, 460, 26, 26, 'b'), e('n', 745, 470, 26, 26, 'b'),
    e('o', 300, 860, 60, 22, 'n'), ln('o', 7, 'M200 900Q300 880 400 900')];

  function pagoda(x, yb) {
    var o = [], i, w, y = yb;
    for (i = 0; i < 4; i++) {
      w = 90 - i * 12;
      o.push(r('r', x - w / 2, y - 70 + i * 6, w, 70 - i * 6, 0, 'b'));
      o.push(p('v', 'M' + (x - w / 2 - 40) + ' ' + (y - 66 + i * 6) + 'L' + x + ' ' + (y - 126 + i * 10) + 'L' + (x + w / 2 + 40) + ' ' + (y - 66 + i * 6) + 'Z', 'b'));
      y -= 110 - i * 12;
    }
    o.push(ln('k', 7, 'M' + x + ' ' + (y - 40) + 'L' + x + ' ' + (y - 110)));
    return o;
  }
  var sensoji = ['@bg s', cloud(220, 130, 0.9), cloud(760, 170, 0.8), '@gr w 820', r('v', 40, 780, 700, 44, 6, 'b'), r('r', 110, 610, 540, 170, 0, 'b'), r('k', 160, 610, 20, 170, 0, 'n'), r('k', 330, 610, 20, 170, 0, 'n'), r('k', 470, 610, 20, 170, 0, 'n'), r('k', 580, 610, 20, 170, 0, 'n'),
    r('n', 360, 650, 100, 130, 6, 'b'), p('v', 'M30 630L180 440L580 440L730 630Z', 'b'), ln('k', 7, 'M110 560L650 560'), ln('k', 7, 'M70 600L690 600'), p('v', 'M200 440L380 290L560 440Z', 'b'), ln('k', 7, 'M290 380L470 380'), e('y', 380, 280, 16, 16, 'b'),
    e('r', 410, 700, 30, 40, 'b'), ln('k', 7, 'M410 650L410 660'), pagoda(850, 780), r('v', 770, 780, 160, 44, 6, 'b')];

  var kaminarimon = ['@bg s', cloud(180, 130, 0.9), cloud(820, 170, 0.8), '@gr v 830', r('v', 150, 800, 700, 36, 4, 'b'), r('r', 200, 420, 110, 390, 0, 'b'), r('r', 690, 420, 110, 390, 0, 'b'), r('k', 190, 770, 130, 40, 4, 'b'), r('k', 680, 770, 130, 40, 4, 'b'),
    r('r', 160, 390, 680, 60, 6, 'b'), r('r', 230, 310, 540, 60, 6, 'b'), p('v', 'M70 300L250 140L750 140L930 300Z', 'b'), ln('k', 7, 'M130 240L870 240'), ln('k', 7, 'M300 160L270 290'), ln('k', 7, 'M500 150L500 290'), ln('k', 7, 'M700 160L730 290'),
    r('k', 420, 440, 160, 36, 6, 'b'), e('r', 500, 600, 150, 190, 'b'), ln('k', 7, 'M430 460Q380 600 430 740'), ln('k', 7, 'M470 450Q450 600 470 750'), ln('k', 7, 'M530 450Q550 600 530 750'), ln('k', 7, 'M570 460Q620 600 570 740'),
    ln('k', 16, 'M370 530Q500 560 630 530'), ln('k', 16, 'M370 670Q500 700 630 670'), r('k', 430, 760, 140, 36, 6, 'b'), e('r', 255, 500, 22, 34, 'b'), e('r', 745, 500, 22, 34, 'b')];

  function pillar(x, top, w, bot, col) {
    return [p(col, 'M' + P(x - w * 0.6) + ' ' + bot + 'L' + P(x - w / 2) + ' ' + (top + 60) + 'Q' + P(x - w / 2) + ' ' + top + ' ' + x + ' ' + top + 'Q' + P(x + w / 2) + ' ' + top + ' ' + P(x + w / 2) + ' ' + (top + 60) + 'L' + P(x + w * 0.6) + ' ' + bot + 'Z', 'b'),
      ln('k', 7, 'M' + P(x - w / 2) + ' ' + (top + 160) + 'L' + P(x + w / 2) + ' ' + (top + 150)), ln('k', 7, 'M' + P(x - w / 2) + ' ' + (top + 300) + 'L' + P(x + w / 2) + ' ' + (top + 310)),
      e('g', x, top + 10, w * 0.62, 36, 'b'), poly('g', [[x - 12, top - 20], [x, top - 90], [x + 12, top - 20]], 'b')];
  }
  var zhang = ['@bg s', cloud(160, 120, 0.9), cloud(860, 160, 0.8), pillar(700, 280, 120, 880, 'v'), pillar(870, 360, 100, 880, 'v'), pillar(220, 230, 150, 880, 'v'), pillar(470, 330, 110, 880, 'v'), pillar(90, 440, 90, 880, 'v'),
    e('w', 500, 700, 160, 40, 'b'), e('w', 230, 780, 180, 45, 'b'), e('w', 760, 760, 180, 45, 'b'), e('w', 500, 740, 260, 40, 'n'), '@gr g 850', poly('g', [[50, 850], [80, 770], [110, 850]], 'b'), poly('g', [[880, 850], [910, 760], [940, 850]], 'b'), poly('g', [[560, 850], [590, 780], [620, 850]], 'b')];

  var jiuzhai = ['@bg s', p('v', 'M-40 520L200 200L440 520Z', 'b'), p('w', 'M200 200L270 300L230 280L200 330L170 280L130 300Z', 'b'), p('v', 'M300 520L560 150L800 520Z', 'b'), p('w', 'M560 150L650 280L600 260L560 320L520 260L470 280Z', 'b'),
    p('v', 'M640 520L860 280L1040 520L1040 560L640 560Z', 'b'), p('g', 'M-40 640Q100 470 260 520Q420 440 600 540Q780 460 1040 560L1040 700L-40 700Z', 'b'),
    e('o', 120, 520, 70, 60, 'b'), e('r', 250, 540, 60, 50, 'b'), e('y', 420, 530, 60, 48, 'b'), e('o', 620, 530, 70, 54, 'b'), e('r', 800, 540, 60, 50, 'b'), e('y', 930, 540, 70, 54, 'b'), e('g', 520, 520, 50, 40, 'b'),
    p('m', 'M-40 640Q300 590 600 650Q850 700 1040 620L1040 1040L-40 1040Z', 'b'), e('s', 300, 800, 200, 60, 'n'), e('s', 700, 880, 220, 60, 'n'), e('o', 140, 700, 60, 18, 'n'), e('r', 270, 710, 50, 16, 'n'), e('y', 440, 700, 50, 16, 'n'), e('o', 640, 720, 60, 18, 'n'),
    p('w', 'M780 440L880 440L900 620L760 620Z', 'b'), ln('s', 7, 'M800 460L790 610'), ln('s', 7, 'M840 460L840 610'), ln('s', 7, 'M870 460L880 610'), e('w', 830, 640, 90, 24, 'b'), p('w', 'M860 690L940 690L950 780L850 780Z', 'b'), e('w', 900, 790, 70, 18, 'b'),
    e('k', 120, 900, 70, 24, 'n'), e('v', 520, 960, 100, 30, 'b'), e('v', 900, 930, 70, 24, 'b')];

  var A = {
    '長灘島': boracay, '淺草寺': sensoji, '雷門': kaminarimon, '張家界': zhang, '九寨溝': jiuzhai
  };
  var out = {}, k;
  for (k in A) out[k] = Q(A[k]);
  Object.assign(R, K.N(out));
})(typeof globalThis !== 'undefined' ? globalThis : this);
