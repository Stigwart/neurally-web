
(function () {
  'use strict';

  var MINUS = '\u2212';
  var GROUPS = ['Who gets the tools', 'Time saved and what it is worth', 'What it costs'];
  var FIELDS = [
    { key: 'people', group: 0, label: 'People given the AI tools', unit: '', sr: '',
      def: 120, min: 0, max: 500, hard: 100000, step: 1, dp: 0,
      noun: 'the number of people given the tools' },
    { key: 'adoption', group: 0, label: 'Share of them who use the tools regularly', unit: '%', sr: ', per cent',
      def: 60, min: 0, max: 100, hard: 100, step: 1, dp: 1, cautious: 40, ambitious: 80,
      noun: 'the share of people who use the tools regularly' },
    { key: 'hours', group: 1, label: 'Hours saved per regular user per week', unit: 'hrs', sr: ', hours',
      def: 5, min: 0, max: 20, hard: 60, step: 0.5, dp: 2, cautious: 3, ambitious: 7,
      noun: 'the number of hours saved per regular user each week' },
    { key: 'weeks', group: 1, label: 'Working weeks per year', unit: 'wks', sr: ', weeks',
      def: 44, min: 0, max: 52, hard: 52, step: 1, dp: 1,
      noun: 'the number of working weeks per year' },
    { key: 'util', group: 1, label: 'Share of saved time put to good use', unit: '%', sr: ', per cent',
      hint: 'The rest is saved on paper but not counted',
      def: 30, min: 0, max: 100, hard: 100, step: 1, dp: 1, cautious: 15, ambitious: 45,
      noun: 'the share of saved time put to good use' },
    { key: 'rate', group: 1, label: 'Full cost of an hour of someone\u2019s time', unit: '£', sr: ', in pounds',
      def: 38, min: 0, max: 150, hard: 1000, step: 1, dp: 2,
      noun: 'the full cost of an hour of someone\u2019s time' },
    { key: 'licence', group: 2, label: 'Licence cost per person per month', unit: '£', sr: ', in pounds',
      hint: 'Paid for everyone given the tools',
      def: 25, min: 0, max: 100, hard: 1000, step: 1, dp: 2,
      noun: 'the licence cost per person per month' },
    { key: 'training', group: 2, label: 'Yearly cost of training and redesigning the work', unit: '£', sr: ', in pounds',
      def: 40000, min: 0, max: 200000, hard: 50000000, step: 1000, dp: 0, cautious: 55000, ambitious: 30000,
      noun: 'the yearly cost of training and redesigning the work' },
    { key: 'setup', group: 2, label: 'One-off setup cost', unit: '£', sr: ', in pounds',
      def: 60000, min: 0, max: 300000, hard: 50000000, step: 1000, dp: 0, cautious: 80000, ambitious: 50000,
      noun: 'the one-off setup cost' }
  ];
  var DRIVERS = ['people', 'adoption', 'hours', 'weeks', 'util', 'rate'];
  var LEVER_ORDER = ['util', 'adoption', 'hours', 'rate', 'weeks', 'people', 'licence', 'training', 'setup'];

  var byKey = {};
  FIELDS.forEach(function (f) { byKey[f.key] = f; });

  var state = {};
  var ui = {};
  var lastW = -1;
  var lastLive = null;
  var liveTimer = 0;
  var rafId = 0;

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function r2(x) { return Math.round(x * 100) / 100; }
  function rootK() {
    var px = parseFloat(window.getComputedStyle(document.documentElement).fontSize);
    return px > 0 ? px / 16 : 1;
  }

  /* ---------- Formatting ---------- */
  function group(n, dp) {
    var parts = Math.abs(n).toFixed(dp).split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  }
  function trimNum(x, dp) {
    var s = group(parseFloat(x.toFixed(dp)), dp);
    return s.indexOf('.') === -1 ? s : s.replace(/\.?0+$/, '');
  }
  function moneyAbs(n) {
    var a = Math.abs(n);
    if (a >= 1e9) { return '£' + trimNum(a / 1e9, 2) + 'bn'; }
    if (a >= 9999999.5) { return '£' + trimNum(a / 1e6, 1) + 'm'; }
    return '£' + group(Math.round(a), 0);
  }
  function money(n) { return (n < 0 && Math.abs(n) >= 0.5 ? MINUS : '') + moneyAbs(n); }
  function signed(n) {
    if (Math.abs(n) < 0.5) { return '£0'; }
    return (n > 0 ? '+' : MINUS) + moneyAbs(n);
  }
  function axisMoney(t) {
    var a = Math.abs(t), s;
    function num(x) { return String(parseFloat(x.toFixed(2))); }
    if (a >= 1e9) { s = num(a / 1e9) + 'bn'; }
    else if (a >= 1e6) { s = num(a / 1e6) + 'm'; }
    else if (a >= 1e3) { s = num(a / 1e3) + 'k'; }
    else { s = num(a); }
    return (t < 0 ? MINUS : '') + '£' + s;
  }
  function boxText(f, v) {
    if (Math.round(v) === v) { return group(v, 0); }
    if (f.unit === '£') { return group(v, 2); }
    return group(v, f.dp).replace(/\.?0+$/, '');
  }
  function valText(f, v) {
    var t = boxText(f, v);
    if (f.unit === '£') { return '£' + t; }
    if (f.unit === '%') { return t + '%'; }
    if (f.unit === 'hrs') { return t + (v === 1 ? ' hour' : ' hours'); }
    if (f.unit === 'wks') { return t + (v === 1 ? ' week' : ' weeks'); }
    return t + (v === 1 ? ' person' : ' people');
  }
  function monthsText(p) {
    if (p < 0.05) { return 'under 0.1 months'; }
    if (p < 100) { return p.toFixed(1) + ' months'; }
    return group(Math.round(p), 0) + ' months';
  }
  function hoursText(h) {
    if (h >= 100 || Math.round(h) === h) { return group(Math.round(h), 0); }
    return trimNum(h, 1);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function joinList(a) {
    if (a.length === 1) { return a[0]; }
    return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  }

  /* ---------- Parsing and limits ---------- */
  function parseNum(str) {
    var s = String(str).replace(/[£%,\s]/g, '').replace(/\u2212/g, '-');
    if (s === '') { return null; }
    var n = Number(s);
    if (isNaN(n)) { n = parseFloat(s); }
    return isNaN(n) ? null : n;
  }
  function norm(f, n) {
    if (n === null || typeof n !== 'number' || isNaN(n)) { n = 0; }
    if (n > f.hard) { n = f.hard; }
    if (n < f.min) { n = f.min; }
    var p = Math.pow(10, f.dp);
    return Math.round(n * p) / p;
  }

  /* ---------- The model ---------- */
  function compute(v) {
    var hours = v.people * v.adoption * v.hours * v.weeks / 100;
    var paper = r2(hours * v.rate);
    var counted = r2(paper * v.util / 100);
    var licences = r2(v.people * v.licence * 12);
    var running = r2(licences + v.training);
    var net = r2(counted - running);
    var result = r2(net - v.setup);
    var cost1 = r2(running + v.setup);
    return {
      hours: hours, paper: paper, counted: counted, licences: licences, running: running,
      net: net, result: result, cost1: cost1,
      payback: net > 0 ? v.setup / (net / 12) : null,
      breakeven: paper > 0 ? cost1 / paper * 100 : (cost1 > 0 ? Infinity : 0)
    };
  }
  function scenario(name) {
    var o = {};
    FIELDS.forEach(function (f) {
      o[f.key] = (name !== 'expected' && f[name] !== undefined) ? f[name] : f.def;
    });
    return o;
  }
  function findLever(v) {
    var zero = DRIVERS.filter(function (k) { return v[k] === 0; });
    if (zero.length) { return { zero: zero }; }
    var best = null;
    LEVER_ORDER.forEach(function (k) {
      var f = byKey[k], a, b, t = {}, key;
      if (f.cautious !== undefined) { a = f.cautious; b = f.ambitious; }
      else { a = norm(f, v[k] * 0.9); b = norm(f, v[k] * 1.1); }
      for (key in v) { if (Object.prototype.hasOwnProperty.call(v, key)) { t[key] = v[key]; } }
      var lo = Math.min(a, b), hi = Math.max(a, b);
      t[k] = lo; var rl = compute(t).result;
      t[k] = hi; var rh = compute(t).result;
      var swing = Math.abs(rh - rl);
      if (!best || swing > best.swing + 0.005) { best = { f: f, lo: lo, hi: hi, rl: rl, rh: rh, swing: swing }; }
    });
    return best && best.swing >= 1 ? best : null;
  }

  /* ---------- Views of the two side figures ---------- */
  function paybackView(v, r) {
    var p = r.payback;
    if (p === null) {
      if (r.net === 0 && v.setup === 0) {
        return { val: 'Nothing to pay back', text: true, short: 'None', sub: 'There is no setup cost and no yearly surplus.' };
      }
      return {
        val: 'Never pays back', text: true, short: 'Never',
        sub: r.net < 0 ? 'Running it costs more each year than the value you can count.'
                       : 'The value you can count only covers the running cost.'
      };
    }
    if (p === 0) { return { val: 'Immediate', text: true, short: 'Immediate', sub: 'There is no setup cost to earn back.' }; }
    if (p > 600) {
      return { val: 'Over 50 years', text: true, short: 'Over 50 years', sub: 'The yearly surplus is tiny next to the setup cost.' };
    }
    var m = cap(monthsText(p));
    return {
      val: m, text: m.length > 12, short: m,
      sub: p <= 36 ? 'Setup cost earned back during month ' + Math.max(1, Math.ceil(p - 1e-9)) + '.'
                   : 'About ' + (p / 12).toFixed(1) + ' years, beyond the 36 months charted.'
    };
  }
  function breakevenView(v, r) {
    var be = r.breakeven;
    if (r.cost1 <= 0) { return { val: '0%', text: false, short: '0%', sub: 'There are no costs to cover in year one.' }; }
    if (r.paper <= 0) {
      return { val: 'Can\u2019t break even in year one', text: true, short: 'Not in year one',
        sub: 'No time is saved, so there is nothing to set against the costs.' };
    }
    if (be > 100 + 1e-9) {
      var need = be < 100.05 ? 'just over 100%' : be < 110 ? be.toFixed(1) + '%' : be < 1000 ? Math.round(be) + '%' : 'more than 1,000%';
      return { val: 'Can\u2019t break even in year one', text: true, short: 'Not in year one',
        sub: 'It would need ' + need + ' of saved time put to good use.' };
    }
    return { val: be.toFixed(1) + '%', text: false, short: be.toFixed(1) + '%',
      sub: 'of saved time must be put to good use. You assume ' + boxText(byKey.util, v.util) + '%.' };
  }

  /* ---------- Plain English ---------- */
  function ends(x) {
    if (Math.abs(x) < 0.5) { return 'level'; }
    return moneyAbs(x) + (x > 0 ? ' ahead' : ' behind');
  }
  function storyHtml(v, r, lev) {
    var R = r.result, s1, s2 = '';
    var counting = r.counted >= r.paper
      ? 'counting all of the ' + moneyAbs(r.paper) + ' saved on paper'
      : 'counting ' + moneyAbs(r.counted) + ' of the ' + moneyAbs(r.paper) + ' saved on paper';
    if (lev && lev.zero) {
      s1 = r.cost1 > 0
        ? 'On these inputs there is no value to count, so the first year is a straight cost of <strong>' + moneyAbs(r.cost1) + '</strong>.'
        : 'On these inputs there is nothing to count and nothing to pay.';
      var nouns = lev.zero.map(function (k) { return byKey[k].noun; });
      s2 = 'Nothing can be counted while <strong>' + esc(joinList(nouns)) + '</strong> ' + (nouns.length > 1 ? 'are' : 'is') + ' zero.';
      return s1 + ' ' + s2;
    }
    if (Math.abs(R) < 0.5) {
      s1 = 'The rollout <strong>breaks even</strong> in its first year, ' + counting + '.';
    } else if (R > 0) {
      s1 = 'The rollout ends its first year <strong>' + moneyAbs(R) + ' ahead</strong>' +
        (v.setup > 0 ? ' and earns back its setup cost in ' + monthsText(r.payback) : ', with no setup cost to earn back') +
        ', ' + counting + '.';
    } else if (r.net > 0) {
      s1 = 'The rollout ends its first year <strong>' + moneyAbs(R) + ' behind</strong>, ' +
        (r.payback > 600 ? 'and would take more than 50 years to earn back its setup cost'
                         : 'but it does earn back its setup cost after ' + monthsText(r.payback)) +
        ', ' + counting + '.';
    } else {
      s1 = 'The rollout <strong>never pays back</strong> and ends its first year ' + moneyAbs(R) + ' behind: the ' +
        moneyAbs(r.counted) + ' a year you can count ' + (r.net < 0 ? 'is less than' : 'only matches') + ' the ' +
        moneyAbs(r.running) + ' a year it costs to run.';
    }
    if (lev) {
      s2 = ' The input that would change this most is <strong>' + esc(lev.f.noun) + '</strong>: at ' +
        valText(lev.f, lev.lo) + ' the first year ends ' + ends(lev.rl) + ', and at ' +
        valText(lev.f, lev.hi) + ' it ends ' + ends(lev.rh) + '.';
    }
    return s1 + s2;
  }

  /* ---------- Chart 1: bars ---------- */
  function renderBars(v, r) {
    var max = Math.max(r.paper, r.cost1);
    function w(x) { return max > 0 ? (Math.max(0, x) / max * 100).toFixed(3) + '%' : '0%'; }
    var gap = Math.max(0, r2(r.paper - r.counted));

    $('bPaperVal').textContent = moneyAbs(r.paper);
    $('bPaper').style.width = w(r.paper);
    $('bPaper').style.display = r.paper > 0 ? '' : 'none';
    $('nPaper').textContent = hoursText(r.hours) + ' hours saved a year \u00d7 ' + valText(byKey.rate, v.rate) + ' an hour';

    $('bCountedVal').textContent = moneyAbs(r.counted);
    $('bCounted').style.width = w(r.counted);
    $('bCounted').style.minWidth = r.counted > 0 ? '2px' : '0';
    var g = $('bGap');
    g.style.left = w(r.counted);
    g.style.width = w(gap);
    g.style.display = gap > 0 ? '' : 'none';
    var labelText = moneyAbs(gap) + ' not counted';
    var k = rootK();
    var gapPx = max > 0 ? gap / max * $('tCounted').clientWidth : 0;
    var lab = $('gapLabel');
    lab.textContent = labelText;
    lab.style.display = gapPx >= labelText.length * 7.2 * k + 24 * k ? '' : 'none';
    var utilTxt = boxText(byKey.util, v.util) + '%';
    $('nCounted').textContent = v.util >= 100
      ? 'All of the saved time is put to good use, so nothing stays on paper.'
      : v.util <= 0
        ? 'None of the saved time is put to good use, so all ' + moneyAbs(r.paper) + ' stays on paper.'
        : utilTxt + ' of saved time is put to good use. The other ' + moneyAbs(gap) + ' stays on paper.';

    $('bCostVal').textContent = moneyAbs(r.cost1);
    $('cLic').style.width = w(r.licences);
    $('cTrain').style.width = w(v.training);
    $('cSetup').style.width = w(v.setup);
    $('cLic').style.display = r.licences > 0 ? '' : 'none';
    $('cTrain').style.display = v.training > 0 ? '' : 'none';
    $('cSetup').style.display = v.setup > 0 ? '' : 'none';
    $('nCost').textContent = moneyAbs(r.running) + ' yearly running cost + ' + moneyAbs(v.setup) + ' one-off setup';
    $('lgLic').textContent = moneyAbs(r.licences);
    $('lgTrain').textContent = moneyAbs(v.training);
    $('lgSetup').textContent = moneyAbs(v.setup);
  }

  /* ---------- Chart 2: running total ---------- */
  function runCaption(v, r) {
    var mon = r.net / 12, end = -v.setup + mon * 36;
    if (r.net > 0) {
      if (v.setup <= 0) {
        return 'No setup cost to earn back: the running total rises by ' + moneyAbs(mon) + ' a month to ' + signed(end) + ' after 36 months.';
      }
      if (r.payback <= 36) {
        return 'Starts ' + moneyAbs(v.setup) + ' down, crosses zero after ' + monthsText(r.payback) + ' and stands at ' + signed(end) + ' after 36 months.';
      }
      return 'Starts ' + moneyAbs(v.setup) + ' down and is still at ' + money(end) + ' after 36 months. Payback comes later, ' +
        (r.payback > 600 ? 'in more than 50 years.' : 'after ' + monthsText(r.payback) + '.');
    }
    if (r.net < 0) {
      return (v.setup > 0 ? 'Starts ' + moneyAbs(v.setup) + ' down and falls' : 'Falls') + ' by ' + moneyAbs(mon) +
        ' every month, to ' + money(end) + ' after 36 months. It never pays back.';
    }
    return v.setup > 0
      ? 'Stays ' + moneyAbs(v.setup) + ' down: the value you can count only covers the running cost, so it never pays back.'
      : 'Stays at £0: there is no setup cost and no monthly surplus.';
  }
  function niceStep(x) {
    var p = Math.pow(10, Math.floor(Math.log(x) / Math.LN10));
    var f = x / p;
    var nf = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
    return nf * p;
  }
  function drawRun(v, r, caption) {
    var box = $('plot');
    var cw = Math.round(box.clientWidth);
    lastW = cw;
    var W = cw || 560;
    if (W < 220) { W = 220; }
    var k = rootK();
    var H = Math.round(Math.max(210 * k, Math.min(270 * k, W * 0.55)));
    var mL = 58 * k, mR = 14 * k, mT = 30 * k, mB = 42 * k, fs = 12 * k;
    var pw = W - mL - mR, ph = H - mT - mB;
    var mon = r.net / 12, start = -v.setup, end = start + mon * 36;
    var lo = Math.min(0, start, end), hi = Math.max(0, start, end), step, d0, d1;
    if (hi - lo < 1) { step = 100; d0 = -100; d1 = 100; }
    else {
      step = niceStep((hi - lo) / 4);
      d0 = Math.floor(lo / step + 1e-9) * step;
      d1 = Math.ceil(hi / step - 1e-9) * step;
    }
    function X(m) { return mL + pw * m / 36; }
    function Y(val) { return mT + ph * (1 - (val - d0) / (d1 - d0)); }
    function n(x) { return x.toFixed(1); }

    var INK = '#17212b', INK2 = '#4a5663', GRID = '#e6e2d8', TEAL = '#0b6b5d', RED = '#a5362b';
    var s = [], i, t, y, m;
    var bottom = mT + ph, y0 = Y(0);

    var count = Math.round((d1 - d0) / step);
    for (i = 0; i <= count; i++) {
      t = d0 + i * step;
      if (Math.abs(t) < step * 1e-6) { t = 0; }
      y = Y(t);
      s.push('<line x1="' + n(mL) + '" x2="' + n(W - mR) + '" y1="' + n(y) + '" y2="' + n(y) + '" stroke="' + GRID + '" stroke-width="1"/>');
      s.push('<text x="' + n(mL - 8 * k) + '" y="' + n(y + fs * 0.35) + '" text-anchor="end" font-size="' + n(fs) + '" fill="' + INK2 + '">' + axisMoney(t) + '</text>');
    }
    for (m = 12; m <= 24; m += 12) {
      s.push('<line x1="' + n(X(m)) + '" x2="' + n(X(m)) + '" y1="' + n(mT) + '" y2="' + n(bottom) + '" stroke="' + GRID + '" stroke-width="1" stroke-dasharray="2 3"/>');
    }
    s.push('<line x1="' + n(mL) + '" x2="' + n(W - mR) + '" y1="' + n(bottom) + '" y2="' + n(bottom) + '" stroke="#b9b4a7" stroke-width="1"/>');
    var labelEvery = pw < 300 * k ? 12 : 6;
    for (m = 0; m <= 36; m++) {
      var len = (m % 12 === 0 ? 6 : m % 6 === 0 ? 5 : 3) * k;
      s.push('<line x1="' + n(X(m)) + '" x2="' + n(X(m)) + '" y1="' + n(bottom) + '" y2="' + n(bottom + len) + '" stroke="' + INK2 + '" stroke-width="1"/>');
      if (m % labelEvery === 0) {
        s.push('<text x="' + n(X(m)) + '" y="' + n(bottom + 8 * k + fs) + '" text-anchor="middle" font-size="' + n(fs) + '" fill="' + INK2 + '">' + m + '</text>');
      }
    }
    s.push('<text x="' + n(mL + pw / 2) + '" y="' + n(H - 4 * k) + '" text-anchor="middle" font-size="' + n(fs) + '" fill="' + INK2 + '">Months after launch</text>');

    var cross = (mon > 0 && v.setup > 0) ? v.setup / mon : null;
    var segs = [];
    if (mon > 0 && v.setup <= 0) { segs.push([0, 36, TEAL]); }
    else if (cross !== null && cross < 36) { segs.push([0, cross, RED]); segs.push([cross, 36, TEAL]); }
    else if (start === 0 && mon === 0) { segs.push([0, 36, INK]); }
    else { segs.push([0, 36, RED]); }

    function val(mm) { return start + mon * mm; }
    segs.forEach(function (g) {
      var a = g[0], b = g[1], col = g[2];
      if (col !== INK) {
        s.push('<polygon points="' + n(X(a)) + ',' + n(y0) + ' ' + n(X(a)) + ',' + n(Y(val(a))) + ' ' + n(X(b)) + ',' + n(Y(val(b))) + ' ' + n(X(b)) + ',' + n(y0) + '" fill="' + col + '" fill-opacity="0.13"/>');
      }
    });
    s.push('<line x1="' + n(mL) + '" x2="' + n(W - mR) + '" y1="' + n(y0) + '" y2="' + n(y0) + '" stroke="' + INK + '" stroke-width="' + n(1.25 * k) + '"/>');
    segs.forEach(function (g) {
      s.push('<line x1="' + n(X(g[0])) + '" y1="' + n(Y(val(g[0]))) + '" x2="' + n(X(g[1])) + '" y2="' + n(Y(val(g[1]))) + '" stroke="' + g[2] + '" stroke-width="' + n(2.5 * k) + '" stroke-linecap="round"/>');
    });
    var startCol = start < -0.5 ? RED : segs[0][2];
    var endCol = end > 0.5 ? TEAL : end < -0.5 ? RED : INK;
    s.push('<circle cx="' + n(X(0)) + '" cy="' + n(Y(start)) + '" r="' + n(3.5 * k) + '" fill="' + startCol + '"/>');
    s.push('<circle cx="' + n(X(36)) + '" cy="' + n(Y(end)) + '" r="' + n(3.5 * k) + '" fill="' + endCol + '"/>');

    var mark = null, markText = '';
    if (mon > 0 && v.setup <= 0) { mark = 0; markText = 'Ahead from the start'; }
    else if (cross !== null && cross <= 36) { mark = cross; markText = 'Payback: ' + monthsText(cross); }
    if (mark !== null) {
      var px = X(mark);
      var est = markText.length * fs * 0.6;
      var cx = Math.min(Math.max(px, est / 2 + 2), W - est / 2 - 2);
      s.push('<line x1="' + n(px) + '" x2="' + n(px) + '" y1="' + n(20 * k) + '" y2="' + n(y0) + '" stroke="' + INK + '" stroke-width="' + n(1.25 * k) + '" stroke-dasharray="' + n(3 * k) + ' ' + n(3 * k) + '"/>');
      s.push('<circle cx="' + n(px) + '" cy="' + n(y0) + '" r="' + n(5 * k) + '" fill="#ffffff" stroke="' + INK + '" stroke-width="' + n(2 * k) + '"/>');
      s.push('<text x="' + n(cx) + '" y="' + n(14 * k) + '" text-anchor="middle" font-size="' + n(fs) + '" font-weight="700" fill="' + INK + '">' + esc(markText) + '</text>');
    }

    box.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H +
      '" role="img" focusable="false" aria-label="' + esc('Line chart of the running total over 36 months. ' + caption) + '">' + s.join('') + '</svg>';
  }
  function renderTable(v, r) {
    var mon = r.net / 12, start = -v.setup;
    var payM = (r.net > 0 && v.setup > 0 && r.payback <= 36) ? Math.max(1, Math.ceil(r.payback - 1e-9)) : 0;
    var h = '', m, y, idx, val, cls;
    for (m = 1; m <= 12; m++) {
      h += '<tr><th scope="row">' + m + '</th>';
      for (y = 0; y < 3; y++) {
        idx = y * 12 + m;
        val = start + mon * idx;
        cls = idx === payM ? 'pay' : (val < -0.5 ? 'neg' : '');
        h += '<td' + (cls ? ' class="' + cls + '"' : '') + '>' + money(val) +
          (idx === payM ? '<span class="vh"> (payback month)</span>' : '') + '</td>';
      }
      h += '</tr>';
    }
    $('tbody').innerHTML = h;
    $('tStart').textContent = money(start);
  }

  /* ---------- Render everything ---------- */
  function render() {
    var v = state, r = compute(v), lev = findLever(v);
    var R = r.result, flat = Math.abs(R) < 0.5;
    var tone = flat ? 'flat' : R > 0 ? 'pos' : 'neg';

    $('hero').className = 'hero ' + tone;
    $('chip').textContent = flat ? 'Break-even' : R > 0 ? 'Gain' : 'Loss';
    var fig = signed(R), figEl = $('figure');
    figEl.textContent = fig;
    figEl.className = 'figure' + (fig.length >= 10 ? ' long' : '');
    $('sum').innerHTML = '<b>' + moneyAbs(r.counted) + '</b> value you can count ' + MINUS + ' <b>' + moneyAbs(r.running) +
      '</b> yearly running cost ' + MINUS + ' <b>' + moneyAbs(v.setup) + '</b> setup cost';

    var p = paybackView(v, r), b = breakevenView(v, r);
    $('pb').textContent = p.val;
    $('pb').className = 'stat-val' + (p.text ? ' txt' : '');
    $('pbSub').textContent = p.sub;
    $('be').textContent = b.val;
    $('be').className = 'stat-val' + (b.text ? ' txt' : '');
    $('beSub').textContent = b.sub;

    var pin = $('pin');
    pin.classList.remove('pos', 'neg', 'flat');
    pin.classList.add(tone);
    $('pinR').textContent = fig;
    $('pinP').textContent = p.short;
    $('pinB').textContent = b.short;

    $('story').innerHTML = storyHtml(v, r, lev);

    renderBars(v, r);
    var caption = runCaption(v, r);
    $('runCap').textContent = caption;
    drawRun(v, r, caption);
    renderTable(v, r);

    var leverKeys = lev ? (lev.zero ? lev.zero : [lev.f.key]) : [];
    FIELDS.forEach(function (f) {
      var on = leverKeys.indexOf(f.key) !== -1;
      ui[f.key].field.classList.toggle('is-lever', on);
      ui[f.key].leverSr.textContent = on ? ' (would change the result most)' : '';
    });

    var buttons = document.querySelectorAll('.seg button');
    Array.prototype.forEach.call(buttons, function (btn) {
      var sc = scenario(btn.getAttribute('data-sc'));
      var match = FIELDS.every(function (f) { return state[f.key] === sc[f.key]; });
      btn.setAttribute('aria-pressed', match ? 'true' : 'false');
    });

    var liveText = 'First-year result: ' + (flat ? 'break-even' : moneyAbs(R) + (R > 0 ? ' ahead' : ' behind')) +
      '. Payback: ' + p.val + '. Break-even share: ' + b.val + '.';
    if (lastLive === null) { lastLive = liveText; }
    else if (liveText !== lastLive) {
      lastLive = liveText;
      window.clearTimeout(liveTimer);
      liveTimer = window.setTimeout(function () { $('live').textContent = liveText; }, 800);
    }
  }

  /* ---------- Inputs ---------- */
  function setField(f, val, src) {
    var u = ui[f.key];
    state[f.key] = val;
    if (src !== 'slider') {
      var smax = val > f.max ? Math.ceil(val / f.step) * f.step : f.max;
      u.slider.max = String(smax);
      u.slider.value = String(val);
    }
    if (src !== 'box') { u.box.value = boxText(f, val); }
    var top = parseFloat(u.slider.max) || f.max;
    var pct = top > f.min ? (Math.min(val, top) - f.min) / (top - f.min) * 100 : 0;
    u.slider.style.setProperty('--pct', pct.toFixed(2) + '%');
    u.slider.setAttribute('aria-valuetext', valText(f, val));
  }
  function applyAll(vals) {
    FIELDS.forEach(function (f) { setField(f, vals[f.key], 'set'); });
    render();
  }
  function build() {
    var html = '';
    GROUPS.forEach(function (g, gi) {
      html += '<fieldset><legend>' + g + '</legend>';
      FIELDS.forEach(function (f) {
        if (f.group !== gi) { return; }
        var k = f.key;
        html += '<div class="field" id="f-' + k + '">' +
          '<div class="field-top"><div class="field-text">' +
          '<label class="field-label" id="l-' + k + '" for="n-' + k + '">' + f.label +
          '<span class="vh">' + f.sr + '</span><span class="vh" id="lv-' + k + '"></span></label>' +
          (f.hint ? '<p class="hint" id="h-' + k + '">' + f.hint + '</p>' : '') +
          '</div><span class="num">' +
          (f.unit === '£' ? '<span class="affix" aria-hidden="true">£</span>' : '') +
          '<input id="n-' + k + '" type="text" inputmode="' + (f.dp ? 'decimal' : 'numeric') +
          '" autocomplete="off" autocorrect="off" spellcheck="false"' +
          (f.hint ? ' aria-describedby="h-' + k + '"' : '') + '>' +
          (f.unit && f.unit !== '£' ? '<span class="affix" aria-hidden="true">' + f.unit + '</span>' : '') +
          '</span></div>' +
          '<input class="range" id="s-' + k + '" type="range" min="' + f.min + '" max="' + f.max + '" step="' + f.step +
          '" aria-labelledby="l-' + k + '">' +
          '</div>';
      });
      html += '</fieldset>';
    });
    $('fields').innerHTML = html;

    FIELDS.forEach(function (f) {
      var u = ui[f.key] = {
        field: $('f-' + f.key), box: $('n-' + f.key), slider: $('s-' + f.key), leverSr: $('lv-' + f.key)
      };
      u.slider.addEventListener('input', function () {
        setField(f, norm(f, parseFloat(u.slider.value)), 'slider');
        render();
      });
      u.box.addEventListener('input', function () {
        var nVal = parseNum(u.box.value);
        var outside = nVal !== null && (nVal > f.hard || nVal < f.min);
        setField(f, norm(f, nVal), outside ? 'set' : 'box');
        render();
      });
      u.box.addEventListener('blur', function () {
        u.box.value = boxText(f, state[f.key]);
      });
      u.box.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') {
          u.box.value = boxText(f, state[f.key]);
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          var d = (e.key === 'ArrowUp' ? 1 : -1) * f.step * (e.shiftKey ? 10 : 1);
          setField(f, norm(f, state[f.key] + d), 'set');
          render();
        }
      });
    });
  }

  /* ---------- Start ---------- */
  build();
  applyAll(scenario('expected'));

  Array.prototype.forEach.call(document.querySelectorAll('.seg button'), function (btn) {
    btn.addEventListener('click', function () { applyAll(scenario(btn.getAttribute('data-sc'))); });
  });
  $('reset').addEventListener('click', function () { applyAll(scenario('expected')); });

  function queueRender() {
    if (rafId) { return; }
    rafId = window.requestAnimationFrame(function () { rafId = 0; render(); });
  }
  window.addEventListener('resize', queueRender);
  if ('ResizeObserver' in window) {
    new ResizeObserver(function () {
      if (Math.round($('plot').clientWidth) !== lastW) { queueRender(); }
    }).observe($('plot'));
  }
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var e = entries[entries.length - 1];
      $('pin').classList.toggle('on', !e.isIntersecting && e.boundingClientRect.top < 0);
    }, { threshold: 0 }).observe($('hero'));
  }
})();
