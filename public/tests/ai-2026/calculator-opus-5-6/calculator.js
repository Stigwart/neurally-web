
(function(){
'use strict';
var $ = function(id){ return document.getElementById(id); };

// soft = usual slider maximum; hard = the most the number box accepts (the slider stretches to match)
var FIELDS = [
  {id:'people',  group:'Time saved', label:'People given the AI tools', name:'the number of people given the tools', soft:500, hard:100000, step:1, dp:0},
  {id:'regular', group:'Time saved', label:'Share who use them regularly', name:'the share of people who use the tools regularly', soft:100, hard:100, step:1, dp:1, suf:'%'},
  {id:'hours',   group:'Time saved', label:'Hours saved per regular user per week', name:'the hours each regular user saves per week', soft:20, hard:40, step:0.5, dp:2},
  {id:'weeks',   group:'Time saved', label:'Working weeks per year', name:'the number of working weeks per year', soft:52, hard:52, step:1, dp:1},
  {id:'good',    group:'What the time is worth', label:'Share of saved time put to good use', name:'the share of saved time put to good use', soft:100, hard:100, step:1, dp:1, suf:'%'},
  {id:'rate',    group:'What the time is worth', label:'Full cost of an hour of someone’s time', name:'the full cost of an hour of someone’s time', soft:150, hard:1000, step:1, dp:2, pre:'£'},
  {id:'licence', group:'Costs', label:'Licence per person per month', name:'the licence cost per person', soft:100, hard:1000, step:1, dp:2, pre:'£'},
  {id:'training',group:'Costs', label:'Yearly training and work redesign', name:'the yearly cost of training and redesigning the work', soft:200000, hard:10000000, step:1000, dp:0, pre:'£'},
  {id:'setup',   group:'Costs', label:'One-off setup cost', name:'the one-off setup cost', soft:250000, hard:10000000, step:1000, dp:0, pre:'£'}
];
var START = {people:120, regular:60, hours:5, weeks:44, good:30, rate:38, licence:25, training:40000, setup:60000};
var SCENARIOS = {
  cautious:  Object.assign({}, START, {regular:45, hours:3, good:20}),
  expected:  START,
  ambitious: Object.assign({}, START, {regular:75, hours:6, good:45})
};
var SCEN_NOTES = {
  cautious:'45% use the tools regularly, saving 3 hours a week, with 20% put to good use. Other inputs as expected.',
  expected:'The starting values: 60% use the tools regularly, saving 5 hours a week, with 30% put to good use.',
  ambitious:'75% use the tools regularly, saving 6 hours a week, with 45% put to good use. Other inputs as expected.'
};
var v = Object.assign({}, START), last = null, MONTHS = 36;

/* ---------- Formatting ---------- */
function num(n, dp){ return n.toLocaleString('en-GB', {maximumFractionDigits: dp || 0}); }
function money(n){
  var r = Math.round(n), a = Math.abs(r);
  var s = a >= 1e9 ? '£' + num(a / 1e9, 2) + 'bn' : '£' + num(a);
  return (r < 0 ? '−' : '') + s;
}
function shortMoney(n){
  var a = Math.abs(n), s;
  if (a >= 1e9) s = num(a / 1e9, 2) + 'bn';
  else if (a >= 1e6) s = num(a / 1e6, 2) + 'm';
  else if (a >= 1e3) s = num(a / 1e3, 2) + 'k';
  else s = num(a, 2);
  return (n < 0 ? '−£' : '£') + s;
}
function show(f, x){ return (f.pre || '') + num(x, f.dp) + (f.suf || ''); }
function monthsText(p){
  if (p === Infinity) return 'Never pays back';
  if (p === 0) return 'Nothing to pay back';
  if (p < 0.05) return 'Under 0.1 months';
  if (p > 12000) return 'Over 1,000 years';
  var t = num(p, 1);
  return t + (t === '1' ? ' month' : ' months');
}

/* ---------- The model ---------- */
function calc(x){
  var r = {};
  r.hours = x.people * x.regular * x.hours * x.weeks / 100;
  r.paper = r.hours * x.rate;
  r.counted = r.paper * x.good / 100;
  r.licences = x.people * x.licence * 12;
  r.running = r.licences + x.training;
  r.costs = r.running + x.setup;
  r.annual = r.counted - r.running;
  if (Math.abs(r.annual) < 0.005) r.annual = 0;
  r.first = r.annual - x.setup;
  if (x.setup === 0) r.payback = r.annual >= 0 ? 0 : Infinity;
  else r.payback = r.annual > 0 ? x.setup / (r.annual / 12) : Infinity;
  r.even = r.paper > 0 ? r.costs / r.paper * 100 : (r.costs > 0 ? Infinity : 0);
  return r;
}
function nudge(f, x){
  if (f.id === 'regular' || f.id === 'good') return 10;
  if (f.id === 'hours') return 1;
  if (f.id === 'weeks') return 2;
  if (f.id === 'rate' || f.id === 'licence') return 5;
  return Math.max(f.id === 'people' ? 10 : 10000, Math.round(x * 0.1));
}
function biggest(base){
  var best = null;
  FIELDS.forEach(function(f){
    var x = v[f.id], s = nudge(f, x), t = Object.assign({}, v);
    t[f.id] = x + s;
    var d = calc(t).first - base.first;      // the result is linear in each input
    var up = x + s <= f.hard, down = x - s >= 0, dir;
    if (d > 0) dir = up ? 1 : -1; else dir = down ? -1 : 1;
    if (!best || Math.abs(d) > Math.abs(best.effect) + 0.005)
      best = {f:f, from:x, to:x + dir * s, effect:d * dir};
  });
  return best;
}

/* ---------- Rendering ---------- */
function text(id, s){ $(id).textContent = s; }
function render(){
  var r = last = calc(v), first = Math.round(r.first), empty = r.paper === 0 && r.costs === 0;
  var never = r.payback === Infinity, pay = monthsText(r.payback);

  var big = $('first'), m = money(r.first);
  big.textContent = m;
  big.style.setProperty('--n', Math.max(7, m.length));
  big.classList.toggle('neg', first < 0);
  text('miniFirst', m);
  text('miniPay', never ? 'never' : r.payback === 0 ? 'none needed' : pay.toLowerCase());

  text('verdict', empty ? 'Nothing to compare yet'
    : first > 0 ? 'Pays for itself in the first year'
    : first === 0 ? 'Breaks even in the first year'
    : never ? 'Never pays back on these figures'
    : 'Doesn’t cover its costs in the first year');
  text('sum', money(r.counted) + ' counted − ' + money(r.running) + ' running − ' + money(v.setup) + ' setup');

  text('payback', pay);
  $('payback').classList.toggle('neg', never);
  text('paybackSub', never ? (r.annual === 0 ? 'Running it costs as much as the value you can count' : 'Running it costs more than the value you can count')
    : r.payback === 0 ? 'No setup cost has been entered'
    : 'to recover the ' + money(v.setup) + ' setup cost' + (r.payback > MONTHS ? ', beyond the 36 months charted' : ''));

  var cant = r.even > 100 + 1e-9, evenSub;
  if (empty) evenSub = 'No value and no costs have been entered';
  else if (r.even === Infinity) evenSub = 'There is no saved time of any value to count';
  else if (cant) evenSub = 'It would need ' + (r.even > 1000 ? 'more than 1,000%' : r.even < 100.1 ? 'just over 100%' : num(r.even, 1) + '%') + ' of saved time put to good use';
  else {
    var room = Math.round((v.good - r.even) * 10) / 10;
    evenSub = 'You’ve assumed ' + num(v.good, 1) + '%, ' + (room === 0 ? 'right at break-even'
      : num(Math.abs(room), 1) + (Math.abs(room) === 1 ? ' point ' : ' points ') + (room > 0 ? 'above' : 'below') + ' break-even');
  }
  text('even', empty ? 'Not applicable' : cant ? 'Can’t break even in year one' : num(r.even, 1) + '%');
  $('even').classList.toggle('neg', cant);
  text('evenSub', evenSub);

  // Explanation
  var s1;
  if (empty) s1 = 'With no value and no costs entered, there is no result to judge yet.';
  else if (first > 0) s1 = 'In its first year the rollout returns ' + money(r.first) + ' more than it costs: ' + money(r.counted) + ' of value you can count against ' + money(r.costs) + ' of spending.';
  else if (first === 0) s1 = 'In its first year the rollout returns exactly what it costs, ' + money(r.costs) + '.';
  else s1 = 'In its first year the rollout costs ' + money(-r.first) + ' more than it returns, ' + (never
      ? 'and it never pays back because the value you can count doesn’t exceed the running cost.'
      : r.payback === 0 ? 'so it falls just short.' : 'though it would pay back in ' + pay.toLowerCase() + ' if the figures hold.');
  var b = biggest(r), ex = $('explain'), st = document.createElement('strong');
  st.textContent = b.f.name;
  ex.textContent = s1 + ' The input that would change this most is ';
  ex.appendChild(st);
  ex.appendChild(document.createTextNode(': going from ' + show(b.f, b.from) + ' to ' + show(b.f, b.to) + ' would ' + (b.effect >= 0 ? 'improve' : 'worsen') + ' the result by ' + money(Math.abs(b.effect)) + '.'));

  drawBars(r);
  drawTotal(r);
  markScenario();
}

function drawBars(r){
  var max = Math.max(r.paper, r.costs), gap = r.paper - r.counted;
  function w(id, n){
    var e = $(id), p = max > 0 ? n / max * 100 : 0;
    e.style.width = p + '%';
    e.classList.toggle('flat', p === 0);
  }
  w('bPaper', r.paper); w('bCount', r.counted); w('bGap', gap);
  w('bLic', r.licences); w('bTrain', v.training); w('bSetup', v.setup);
  text('vPaper', money(r.paper)); text('vCount', money(r.counted)); text('vCost', money(r.costs));
  text('dPaper', num(r.hours) + ' hours a year at ' + show(FIELDS[5], v.rate));
  text('dCount', show(FIELDS[4], v.good) + ' put to good use');
  text('dCost', money(r.running) + ' running, ' + money(v.setup) + ' setup');
  text('kLic', money(r.licences)); text('kTrain', money(v.training)); text('kSetup', money(v.setup));
  text('gapText', r.paper === 0 ? 'No saved time of any value has been entered.'
    : Math.round(gap) === 0 ? 'All of the value on paper is being counted.'
    : money(gap) + ' of the value on paper never turns into something you can count.');
  var px = max > 0 ? gap / max * $('countTrack').clientWidth : 0;
  text('bGap', px > 170 ? 'Gap ' + money(gap) : '');
}

function niceStep(x){
  var p = Math.pow(10, Math.floor(Math.log10(x))), n = x / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}
function drawTotal(r){
  var box = $('plot'), W = Math.max(260, box.clientWidth), H = W < 520 ? 250 : 290;
  var vals = [], i, rows = '';
  for (i = 0; i <= MONTHS; i++) {
    vals.push(-v.setup + r.annual / 12 * i);
    rows += '<tr><th scope="row">' + (i === 0 ? 'Start' : i) + '</th><td>' + money(vals[i]) + '</td></tr>';
  }
  $('rows').innerHTML = rows;

  var lo = Math.min(0, vals[0], vals[MONTHS]), hi = Math.max(0, vals[0], vals[MONTHS]), ticks = [];
  if (hi - lo < 0.01) { lo = 0; hi = 1; ticks = [0]; }
  else {
    var s = niceStep((hi - lo) / 4), a = Math.floor(lo / s), z = Math.ceil(hi / s);
    for (i = a; i <= z; i++) ticks.push(i * s);
    lo = a * s; hi = z * s;
  }
  var labels = ticks.map(shortMoney);
  var L = Math.max.apply(null, labels.map(function(t){ return t.length; })) * 7.6 + 12;
  var T = 30, B = H - 44, R = W - 4, gapX = (R - L) / (MONTHS + 1), bw = gapX * 0.66;
  function X(mo){ return L + gapX * (mo + 0.5); }
  function Y(n){ return B - (n - lo) / (hi - lo) * (B - T); }
  var o = '';
  ticks.forEach(function(t, k){
    var y = Y(t).toFixed(1);
    o += '<line x1="' + L + '" x2="' + R + '" y1="' + y + '" y2="' + y + '" stroke="#d3dae2"/>' +
         '<text x="' + (L - 8) + '" y="' + (+y + 4.5) + '" text-anchor="end">' + labels[k] + '</text>';
  });
  vals.forEach(function(n, mo){
    var y0 = Y(0), y1 = Y(n), h = Math.abs(y1 - y0);
    if (n === 0) return;
    o += '<rect x="' + (X(mo) - bw / 2).toFixed(1) + '" y="' + Math.min(y0, y1).toFixed(1) + '" width="' + bw.toFixed(1) + '" height="' + Math.max(1, h).toFixed(1) + '" fill="' + (n < 0 ? '#a8431a' : '#1d4f91') + '"/>';
  });
  o += '<line x1="' + L + '" x2="' + R + '" y1="' + Y(0) + '" y2="' + Y(0) + '" stroke="#16202e" stroke-width="1.5"/>';
  for (i = 0; i <= MONTHS; i += 6) o += '<text x="' + X(i) + '" y="' + (B + 19) + '" text-anchor="middle">' + i + '</text>';
  o += '<text x="' + (L + R) / 2 + '" y="' + (H - 5) + '" text-anchor="middle">Months from the start</text>';

  var pb = r.payback, msg;
  if (pb > 0 && pb <= MONTHS) {
    msg = 'Pays back at ' + monthsText(pb).toLowerCase();
    var x = X(pb), right = x > L + (R - L) * 0.5;
    o += '<line x1="' + x + '" x2="' + x + '" y1="2" y2="' + B + '" stroke="#16202e" stroke-width="2"/>' +
         '<circle cx="' + x + '" cy="' + Y(0) + '" r="6.5" fill="#16202e" stroke="#fff" stroke-width="2.5"/>' +
         '<text class="mark" x="' + (right ? x - 8 : x + 8) + '" y="15" text-anchor="' + (right ? 'end' : 'start') + '">' + msg + '</text>';
  } else {
    msg = pb === 0 ? 'No setup cost to pay back' : pb === Infinity ? 'Never pays back' : 'Not paid back within 36 months';
    o += '<text class="mark' + (pb === 0 ? '' : ' bad') + '" x="' + L + '" y="15">' + msg + '</text>';
  }
  var end = money(vals[MONTHS]);
  text('totalText', 'After 36 months the running total is ' + end + '.');
  box.innerHTML = '<svg role="img" viewBox="0 0 ' + W + ' ' + H + '" height="' + H + '" aria-label="Column chart of the running total. It starts at ' + money(vals[0]) + ' and is ' + end + ' after 36 months. ' + msg + '.">' + o + '</svg>';
}

function markScenario(){
  var hit = null;
  Object.keys(SCENARIOS).forEach(function(k){
    if (FIELDS.every(function(f){ return SCENARIOS[k][f.id] === v[f.id]; })) hit = k;
  });
  document.querySelectorAll('[data-s]').forEach(function(b){ b.setAttribute('aria-pressed', String(b.dataset.s === hit)); });
  text('scenNote', hit ? SCEN_NOTES[hit] : 'Your own figures. Choose a scenario or reset to replace them.');
}

/* ---------- Screen reader summary, sent once changes settle ---------- */
var timer;
function announce(extra){
  clearTimeout(timer);
  timer = setTimeout(function(){
    text('status', (extra ? extra + ' ' : '') + 'First-year result ' + $('first').textContent + '. Payback: ' + $('payback').textContent + '. Break-even share: ' + $('even').textContent + '.');
  }, 800);
}

/* ---------- Inputs ---------- */
function tidy(f, x){ return +Math.min(f.hard, Math.max(0, x)).toFixed(f.dp); }
function parse(s){
  s = s.replace(/[,£%\s]/g, '').replace(/−/g, '-');
  var n = parseFloat(s);
  if (isNaN(n)) return null;
  if (/\dk$/i.test(s)) n *= 1e3; else if (/\dm$/i.test(s)) n *= 1e6;
  return n;
}
function put(f, x, from){
  v[f.id] = x;
  var n = $('n-' + f.id), s = $('s-' + f.id);
  if (from !== 'number') { n.value = num(x, f.dp); text('h-' + f.id, ''); }
  if (from !== 'slider') s.max = Math.max(f.soft, x);
  s.value = x;
  s.style.setProperty('--p', x / +s.max);
  s.setAttribute('aria-valuetext', show(f, x));
}
function load(set, msg){
  FIELDS.forEach(function(f){ put(f, set[f.id]); });
  render();
  if (msg) announce(msg);
}

var html = '', group = '';
FIELDS.forEach(function(f){
  if (f.group !== group) { html += (group ? '</fieldset>' : '') + '<fieldset><legend>' + f.group + '</legend>'; group = f.group; }
  var unit = f.pre ? ', in pounds' : f.suf ? ', per cent' : '';
  html += '<div class="field"><div class="field-top"><label id="l-' + f.id + '" for="n-' + f.id + '">' + f.label + '<span class="sr">' + unit + '</span></label>' +
    '<div class="box">' + (f.pre ? '<span aria-hidden="true">' + f.pre + '</span>' : '') +
    '<input type="text" inputmode="decimal" id="n-' + f.id + '" aria-describedby="h-' + f.id + '">' +
    (f.suf ? '<span aria-hidden="true">' + f.suf + '</span>' : '') + '</div></div>' +
    '<input type="range" min="0" max="' + f.soft + '" step="any" id="s-' + f.id + '" aria-labelledby="l-' + f.id + '">' +
    '<p class="hint" id="h-' + f.id + '"></p></div>';
});
$('form').innerHTML = html + '</fieldset>';
$('form').addEventListener('submit', function(e){ e.preventDefault(); });

FIELDS.forEach(function(f){
  var n = $('n-' + f.id), s = $('s-' + f.id);

  n.addEventListener('input', function(){
    var raw = parse(n.value), hint = '';
    if (raw === null) hint = n.value.trim() ? 'Enter a number. Using 0 for now.' : 'Blank counts as 0.';
    else if (raw > f.hard) hint = 'The most you can enter is ' + show(f, f.hard) + '.';
    else if (raw < 0) hint = 'This can’t be below 0.';
    text('h-' + f.id, hint);
    put(f, tidy(f, raw === null ? 0 : raw), 'number');
    render(); announce(hint);
  });
  n.addEventListener('blur', function(){
    n.value = num(v[f.id], f.dp);
    if (parse(n.value) === 0) text('h-' + f.id, '');
  });
  n.addEventListener('focus', function(){ n.select(); });
  n.addEventListener('keydown', function(e){
    var d = e.key === 'ArrowUp' ? 1 : e.key === 'ArrowDown' ? -1 : 0;
    if (e.key === 'Enter') { n.value = num(v[f.id], f.dp); return; }
    if (!d) return;
    e.preventDefault();
    put(f, tidy(f, v[f.id] + d * f.step)); render(); announce();
  });

  s.addEventListener('input', function(){
    var raw = +s.value, top = +s.max;
    put(f, tidy(f, raw >= top ? top : Math.min(top, Math.round(raw / f.step) * f.step)), 'slider');
    render(); announce();
  });
  s.addEventListener('keydown', function(e){
    var top = +s.max, x = v[f.id], k = e.key;
    if (k === 'ArrowRight' || k === 'ArrowUp') x += f.step;
    else if (k === 'ArrowLeft' || k === 'ArrowDown') x -= f.step;
    else if (k === 'PageUp') x += f.step * 10;
    else if (k === 'PageDown') x -= f.step * 10;
    else if (k === 'Home') x = 0;
    else if (k === 'End') x = top;
    else return;
    e.preventDefault();
    put(f, tidy(f, Math.min(top, x)), 'slider'); render(); announce();
  });
});

document.querySelectorAll('[data-s]').forEach(function(b){
  b.addEventListener('click', function(){ load(SCENARIOS[b.dataset.s], b.textContent + ' scenario.'); });
});
$('reset').addEventListener('click', function(){ load(START, 'Inputs reset to the starting values.'); });

load(START);

var width = $('plot').clientWidth;
function resized(){
  var w = $('plot').clientWidth;
  if (w !== width && last) { width = w; drawBars(last); drawTotal(last); }
}
if (window.ResizeObserver) new ResizeObserver(function(){ requestAnimationFrame(resized); }).observe($('plot'));
else window.addEventListener('resize', resized);
})();
