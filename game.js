{
const $ = id => document.getElementById(id), KEY = 'word-wonders-v1';
const ORDER = PLACES.flatMap(pl => LEVELS[pl.id].map((l, i) => ({ id: pl.id + '-' + (i + 1), pl, n: i + 1, l })));
const pad = n => String(n).padStart(2, '0');
const dayId = (d = new Date()) => `d-${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayBefore = id => { const [y, m, d] = id.slice(2).split('-').map(Number); return dayId(new Date(y, m - 1, d - 1)); };
const ICON = {
  on: '<svg class="ico"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/></svg>',
  off: '<svg class="ico"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM16 9.500l5 5M21 9.500l-5 5"/></svg>',
  ok: '<svg class="ico"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>',
  lock: '<svg class="ico"><rect x="5" y="11" width="14" height="9.500" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
};

// ---- saved state: coins, finished levels, and progress inside each unfinished level
const S = { coins: 100, done: {}, prog: {}, cur: ORDER[0].id, mute: false, streak: 0, lastDaily: '' };
const load = d => { if (d && typeof d === 'object') for (const k in S) if (typeof d[k] === typeof S[k]) S[k] = d[k]; };
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };
let L, G, cells, pr, order, sel = [], drag = null, over = false, aiming = false, timer, size = 40;

const getLevel = id => {
  if (/^d-\d+-\d+-\d+$/.test(id)) {
    const [y, m, d] = id.slice(2).split('-').map(Number), k = Math.round(Date.UTC(y, m - 1, d) / 864e5);
    return { id, daily: true, pl: PLACES[k % PLACES.length], l: DAILY[k % DAILY.length] };
  }
  return ORDER.find(o => o.id === id);
};
const openTo = () => { const i = ORDER.findIndex(o => !S.done[o.id]); return i < 0 ? ORDER.length : i; };

// ---- sound
let ac;
const tone = (f, t = 0, len = .22, v = .13, type = 'triangle') => {
  if (S.mute) return;
  try {
    ac ||= new AudioContext(); if (ac.state === 'suspended') ac.resume();
    const o = ac.createOscillator(), g = ac.createGain(), at = ac.currentTime + t;
    o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(v, at + .012); g.gain.exponentialRampToValueAtTime(.001, at + len);
    o.connect(g).connect(ac.destination); o.start(at); o.stop(at + len + .02);
  } catch {}
};
const NOTES = [262, 294, 330, 392, 440, 523, 587, 659, 784];
const chime = (a, gap = .07, len = .4) => a.forEach((n, i) => tone(NOTES[n], i * gap, len));

// ---- level
const wordCells = ([w, x, y, d]) => [...w].map((_, i) => (d ? x : x + i) + ',' + (d ? y + i : y));
function start(id) {
  L = getLevel(id) || ORDER[0];
  if (S.done[L.id]) delete S.prog[L.id];              // replaying a finished level starts it afresh
  S.cur = L.id;
  G = L.l;
  const old = S.prog[L.id] || {};
  pr = S.prog[L.id] = { w: (old.w || []).filter(w => G.g.some(g => g[0] === w)), r: old.r || [], x: old.x || [] };
  const st = document.documentElement.style;
  for (const k of ['tile', 'ink', 'paper', 'deep']) st.setProperty('--' + k, L.pl[k]);
  $('scene').innerHTML = sceneSVG(L.pl);
  document.querySelector('#place b').textContent = L.daily ? 'Daily puzzle' : `${L.pl.name} ${L.n}`;
  document.body.classList.remove('done'); $('win').hidden = true; over = false; setAim(false);
  cells = {};
  G.g.forEach(g => wordCells(g).forEach((k, i) => cells[k] ||= { c: g[0][i], on: false, hint: false }));
  $('grid').innerHTML = Object.keys(cells).map(k => `<div class="cell" data-k="${k}">${cells[k].c}</div>`).join('');
  $('grid').querySelectorAll('.cell').forEach(e => cells[e.dataset.k].el = e);
  pr.r = pr.r.filter(k => cells[k]);
  pr.r.forEach(k => cells[k].hint = true);
  pr.w.forEach(w => wordCells(G.g.find(g => g[0] === w)).forEach(k => cells[k].on = true));
  paint();
  order = [...G.b].map((_, i) => i); mix();
  document.querySelectorAll('.let').forEach(e => e.remove());
  $('wheel').insertAdjacentHTML('beforeend', [...G.b].map((c, i) => `<button class="let" data-i="${i}" aria-label="${c}">${c}</button>`).join(''));
  place(); pick([]); fit(); hud(); save();
  if (pr.w.length === G.g.length) win();
  else if (L === ORDER[0] && !pr.w.length) say('Swipe across the letters to spell a word', 9000);
}
function paint() {
  for (const k in cells) { const c = cells[k]; c.el.classList.toggle('on', c.on); c.el.classList.toggle('hint', c.hint && !c.on); }
  $('grid').setAttribute('role', 'img');
  $('grid').setAttribute('aria-label', `${pr.w.length} of ${G.g.length} words found. ` + G.g.map(g => pr.w.includes(g[0]) ? g[0] : wordCells(g).map(k => cells[k].on || cells[k].hint ? cells[k].c : 'blank').join(' ')).join('. '));
}
function hud() { $('coins').textContent = S.coins; $('nb').textContent = pr.x.length; $('mute').innerHTML = S.mute ? ICON.off : ICON.on; $('mute').setAttribute('aria-pressed', !S.mute); }
function fit() {
  const b = $('board'), cs = getComputedStyle(b), w = b.clientWidth - parseFloat(cs.paddingLeft) * 2, h = b.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  size = Math.max(16, Math.min(62, Math.floor(Math.min(w / G.c, h / G.r))));
  const gap = size > 34 ? 4 : 3;
  Object.assign($('grid').style, { width: size * G.c + 'px', height: size * G.r + 'px' });
  for (const k in cells) { const [x, y] = k.split(','); Object.assign(cells[k].el.style, { left: x * size + 'px', top: y * size + 'px', width: size - gap + 'px', height: size - gap + 'px', fontSize: size * .62 + 'px' }); }
}

// ---- wheel
const spot = slot => { const a = slot / G.b.length * Math.PI * 2 - Math.PI / 2; return [50 + 34 * Math.cos(a), 50 + 34 * Math.sin(a)]; };
const letEls = () => [...document.querySelectorAll('.let')];
function mix() {
  const before = order.map(i => G.b[i]).join('');
  for (let t = 0; t < 12; t++) {
    for (let i = order.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [order[i], order[j]] = [order[j], order[i]]; }
    const now = order.map(i => G.b[i]).join('');
    if (now !== before && now !== G.b) break;
  }
}
function place() { letEls().forEach((e, i) => { const [x, y] = spot(order.indexOf(i)); e.style.transform = `translate(${(x - 50) / .27}%,${(y - 50) / .27}%)`; }); }
const word = () => sel.map(i => G.b[i]).join('');
function pick(s, end) {
  if (s.length > sel.length) tone(NOTES[Math.min(s.length - 1, 8)], 0, .16, .09);
  sel = s;
  const tapped = s.length && !drag;
  if (s.length) { hush(); $('word').innerHTML = word() + (tapped ? ICON.ok : ''); }
  else if (!end) $('word').innerHTML = '';
  letEls().forEach((e, i) => e.classList.toggle('sel', s.includes(i)));
  trail(end);
}
function trail(end) {
  const pts = sel.map(i => spot(order.indexOf(i)));
  if (drag && end && sel.length) pts.push(end);
  $('trail').setAttribute('d', pts.length > 1 ? 'M' + pts.map(q => q.map(n => n.toFixed(1)).join(' ')).join('L') : '');
}
const at = e => { const b = $('wheel').getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 100, (e.clientY - b.top) / b.height * 100]; };
const hit = ([x, y], rad) => order.findIndex((_, s) => { const [a, b] = spot(s); return Math.hypot(a - x, b - y) < rad; });
$('wheel').addEventListener('pointerdown', e => {
  if (over || drag || e.button) return;
  const q = at(e), s = hit(q, 15);
  if (s < 0) return pick([]);
  e.preventDefault();
  const i = order[s], had = sel.includes(i);
  drag = { id: e.pointerId, from: i, moved: false, had };
  $('wheel').setPointerCapture(e.pointerId);
  if (!had) pick([...sel, i], q);
});
$('wheel').addEventListener('pointermove', e => {
  if (!drag || drag.id !== e.pointerId) return;
  const q = at(e), s = hit(q, 11.5);
  if (s >= 0) {
    const i = order[s], n = sel.length;
    if (i !== drag.from && !drag.moved) { drag.moved = true; if (drag.had) sel = [drag.from]; }
    if (sel[n - 2] === i && drag.moved) return pick(sel.slice(0, -1), q);
    if (!sel.includes(i)) return pick([...sel, i], q);
  }
  trail(q);
});
const lift = e => {
  if (!drag || drag.id !== e.pointerId) return;
  const d = drag; drag = null;
  if (e.type === 'pointercancel') return pick([]);
  if (d.moved) return submit();
  if (d.had) { if (sel.at(-1) !== d.from) return pick(sel.slice(0, sel.indexOf(d.from) + 1)); return sel.length > 2 ? submit() : pick(sel.slice(0, -1)); }
  pick(sel);
};
$('wheel').addEventListener('pointerup', lift);
$('wheel').addEventListener('pointercancel', lift);
$('wheel').addEventListener('click', e => {            // keyboard and screen-reader activation only
  const b = e.target.closest('.let'); if (!b || e.detail || over) return;
  const i = +b.dataset.i; pick(sel.includes(i) ? sel.filter(j => j !== i) : [...sel, i]);
});
$('word').onclick = () => submit();

// ---- messages
function hush() { clearTimeout(timer); $('toast').classList.remove('show'); $('word').classList.remove('no'); }
function say(t, ms = 1500) { hush(); $('word').innerHTML = ''; $('toast').textContent = t; $('toast').classList.add('show'); timer = setTimeout(hush, ms); }
function nope() {
  tone(150, 0, .16, .1, 'square');
  $('word').classList.remove('no'); void $('word').offsetWidth; $('word').classList.add('no');
  clearTimeout(timer); timer = setTimeout(() => { if (!sel.length) $('word').innerHTML = ''; hush(); }, 420);
}

// ---- answers
const animate = (keys, cls, step) => keys.forEach((k, i) => {
  const e = cells[k].el; e.classList.remove('pop', 'again'); void e.offsetWidth;
  e.style.animationDelay = i * step + 'ms'; e.classList.add(cls);
});
const pay = n => { if (!S.done[L.id]) S.coins += n; };
function submit() {
  const w = word(); if (!w || over) return;
  pick([], [0, 0]); $('trail').setAttribute('d', '');
  $('word').textContent = w;
  if (w.length < 3) return nope();
  const g = G.g.find(g => g[0] === w);
  if (g && !pr.w.includes(w)) { $('word').innerHTML = ''; chime([2, 4, 5]); return solve(g); }
  if (g) { animate(wordCells(g), 'again', 25); return say('Already found'); }
  if (pr.x.includes(w)) return say('Bonus word already found');
  if (G.x.split(' ').includes(w)) { pr.x.push(w); pay(5); chime([5, 7]); hud(); save(); return say(S.done[L.id] ? 'Bonus word' : 'Bonus word, 5 coins'); }
  nope();
}
function solve(g) {
  const ks = wordCells(g);
  pr.w.push(g[0]); ks.forEach(k => cells[k].on = true); animate(ks, 'pop', 45); pay(2);
  sweep();
}
// Words whose squares have all been filled by others or by hints count as found.
function sweep() {
  for (const g of G.g) if (!pr.w.includes(g[0]) && wordCells(g).every(k => cells[k].on || cells[k].hint)) { pr.w.push(g[0]); wordCells(g).forEach(k => cells[k].on = true); }
  paint(); hud(); save();
  if (pr.w.length === G.g.length) { over = true; setTimeout(win, 650); }
}

// ---- hints
const blanks = () => Object.keys(cells).filter(k => !cells[k].on && !cells[k].hint);
function reveal(k, cost) { S.coins -= cost; cells[k].hint = true; pr.r.push(k); animate([k], 'pop', 0); chime([4, 6]); sweep(); }
const broke = cost => S.coins < cost && (say('Not enough coins. Bonus words earn 5 each.', 2400), true);
function setAim(v) { aiming = v; $('aim').setAttribute('aria-pressed', v); $('grid').classList.toggle('aim', v); }
$('hint').onclick = () => { if (over || broke(25)) return; setAim(false); const b = blanks(); if (b.length) reveal(b[Math.random() * b.length | 0], 25); };
$('aim').onclick = () => { if (over || (!aiming && broke(50))) return; setAim(!aiming); if (aiming) say('Tap the square you want to reveal', 2600); };
$('grid').onclick = e => { const k = e.target.dataset.k; if (!aiming || !k || over || cells[k].on || cells[k].hint) return; setAim(false); hush(); reveal(k, 50); };
$('shuffle').onclick = () => { if (over) return; pick([]); mix(); place(); tone(440, 0, .1, .07); tone(587, .07, .1, .07); };

// ---- finishing
function win() {
  over = true;
  const first = !S.done[L.id], prize = L.daily ? 50 : 20;
  if (first) {
    S.coins += prize; S.done[L.id] = 1;
    if (L.daily && L.id > S.lastDaily) { S.streak = S.lastDaily === dayBefore(L.id) ? S.streak + 1 : 1; S.lastDaily = L.id; }
  }
  delete S.prog[L.id];
  const i = ORDER.indexOf(L), last = !L.daily && L.n === 6, all = openTo() === ORDER.length;
  S.cur = (!L.daily && ORDER[i + 1] || ORDER[openTo()] || ORDER[0]).id;
  save(); hud();
  chime([0, 2, 3, 5, 7, 8], .1, .7);
  document.body.classList.add('done');
  Object.values(cells).forEach(c => { c.el.classList.remove('pop', 'again'); c.el.style.animationDelay = Math.random() * 350 + 'ms'; });
  const [h, f, got] = $('win').querySelectorAll('h2,p');
  h.textContent = L.daily ? 'Daily puzzle done' : last ? `${L.pl.name} complete` : 'Level complete';
  f.textContent = L.daily ? `You are on a ${S.streak}-day streak. A new puzzle arrives at midnight.` : L.pl.facts[L.n - 1];
  got.innerHTML = first ? `<i class="coin"></i>${prize} coins earned` : ''; got.hidden = !first;
  $('next').textContent = L.daily ? 'Back to the journey' : last ? (all ? 'See your postcards' : ORDER[i + 1] ? `Travel to ${ORDER[i + 1].pl.name}` : 'Open the map') : 'Next level';
  $('win').hidden = false;
  setTimeout(() => { if (over) $('next').focus({ preventScroll: true }); }, 900);
}
$('next').onclick = () => { const map = !L.daily && L.n === 6 && !ORDER[ORDER.indexOf(L) + 1]; start(S.cur); if (map) showMap(); };

// ---- map, bonus list, help
function showMap() {
  const open = openTo(), t = dayId(), live = S.streak && (S.lastDaily === t || S.lastDaily === dayBefore(t)) ? S.streak : 0;
  $('tinfo').textContent = (S.done[t] ? 'Done for today. Play it again?' : 'One a day, worth 50 coins.') + (live ? ` Streak: ${live} ${live > 1 ? 'days' : 'day'}.` : '');
  $('cards').innerHTML = PLACES.map((pl, p) => {
    const shut = p * 6 > open, n = ORDER.slice(p * 6, p * 6 + 6).filter(o => S.done[o.id]).length;
    return `<article class="${shut ? 'shut' : ''}"><div class="pic">${sceneSVG(pl)}${shut ? ICON.lock : ''}</div><h3>${pl.name}<small>${n === 6 ? 'Complete' : pl.where}</small></h3><div class="lv">` +
      ORDER.slice(p * 6, p * 6 + 6).map((o, i) => { const j = p * 6 + i, d = S.done[o.id]; return `<button data-id="${o.id}" class="${o === L ? 'now' : d ? 'ok' : ''}" ${j > open ? 'disabled' : ''} aria-label="${pl.name} level ${o.n}${d ? ', done' : ''}">${o.n}</button>`; }).join('') + '</div></article>';
  }).join('');
  if (!$('mapBox').open) $('mapBox').showModal();
  $('mapBox').scrollTop = 0;
}
$('place').onclick = showMap;
$('cards').onclick = e => { const id = e.target.dataset.id; if (id) { $('mapBox').close(); start(id); } };
$('today').onclick = () => { $('mapBox').close(); start(dayId()); };
$('bonus').onclick = () => {
  $('binfo').textContent = pr.x.length ? `${pr.x.length} found in this level so far.` : 'Real words that aren’t in the crossword land here and earn 5 coins each. None found in this level yet.';
  $('found').innerHTML = pr.x.map(w => `<li>${w}</li>`).join('');
  $('bonusBox').showModal();
};
$('help').onclick = () => $('helpBox').showModal();
$('mute').onclick = () => { S.mute = !S.mute; hud(); save(); tone(523); };
document.querySelectorAll('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('.x:not(#help)')) d.close(); }));

addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey || over || document.querySelector('dialog[open]')) return;
  const k = e.key.toLowerCase(), onBtn = document.activeElement?.closest?.('button');
  if (/^[a-z]$/.test(k)) { const i = order.find(i => G.b[i] === k && !sel.includes(i)); if (i !== undefined) pick([...sel, i]); }
  else if (k === 'backspace') { e.preventDefault(); pick(sel.slice(0, -1)); }
  else if (k === 'escape') { setAim(false); pick([]); }
  else if (k === 'enter' && sel.length) { e.preventDefault(); submit(); }
  else if (k === ' ' && !onBtn) { e.preventDefault(); $('shuffle').click(); }
});
const boardRO = new ResizeObserver(() => G && fit()); boardRO.observe($('board'));

// ---- boot: browser storage first, then the state handed over when a new version reloads the page
const boot = d => { let s; try { s = JSON.parse(localStorage.getItem(KEY)); } catch {} load(s || d); start(S.cur); };
const hot = window.claude?.hot;
hot?.snapshot?.(() => S);
hot?.ready ? hot.ready(boot) : boot(hot?.data);
}
