// Builds ../levels.js. Usage: node build-levels.cjs <dir>
// <dir> holds enable1.txt, en_50k.txt (hermitdave/FrequencyWords) and package/ (npm wordlist-english, SCOWL).
// Grid words are common words only; every other valid ENABLE word counts as a bonus word.
const fs = require('fs'), path = require('path'), dir = process.argv[2];
let seed = 20261;
const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const PLACES = {
  giza: ['sand', 'stone', 'giant', 'desert', 'camels', 'sunrise'],
  chichen: ['steps', 'forest', 'priest', 'parrot', 'planet', 'serpent'],
  wall: ['tower', 'border', 'dragon', 'signal', 'lantern', 'soldier'],
  petra: ['trader', 'shadow', 'market', 'silent', 'carving', 'scarlet'],
  taj: ['palace', 'flower', 'marble', 'pearls', 'gardens', 'romance'],
  henge: ['sunset', 'winter', 'meadow', 'nights', 'ritual', 'heather'],
};
// Never placed in a grid (crude, or not something to make people hunt for).
const NOGRID = new Set('ass slut sluts slit tit tits rut retard anal urine whore rape raped rapes raper semen penis porn sex sexy piss pissed crap damn hell bra bras boob dick cock tart tarts err unto con cons nun kill killed murder slain suicide nigh ere spic dos gin gins ale ales rum fag fags dyke hoe turd fart farts poop pee peed anus vagina breast breasts slave slaves maria gay chi peter peters papa hag ass bass mars nun'.split(' '));
// Not recognised at all.
const BANNED = /^(nig|fag|spic|kike|dyke|coon|gook|wog|cunt|fuck|shit|slut|whore|rape|rapin|retard|tard|darkie|darky|honk(y|ie)|paki|gyp|jew|twat|wank|dago|wop|lez|lesb|homo|tits?$|titt|cum|jism|jizz|pussy|pussi)/;
const enable = fs.readFileSync(dir + '/enable1.txt', 'utf8').split(/\s+/).filter(w => w.length > 2 && w.length < 8 && !BANNED.test(w));
const rank = new Map(fs.readFileSync(dir + '/en_50k.txt', 'utf8').split('\n').map((l, i) => [l.split(' ')[0], i]));
const scowl = new Set();
for (const p of ['english', 'american']) for (const n of [10, 20, 35]) JSON.parse(fs.readFileSync(`${dir}/package/${p}-words-${n}.json`)).forEach(w => scowl.add(w));
const common = new Set(enable.filter(w => scowl.has(w) && (rank.get(w) ?? 1e9) < 14000 && !NOGRID.has(w)));
const fits = (w, base) => { const b = [...base]; return [...w].every(c => { const i = b.indexOf(c); return i >= 0 && b.splice(i, 1); }); };

function layout(words, max, W, H) {
  const g = new Map(), at = (x, y) => g.get(x + ',' + y), placed = [];
  let x0 = 0, y0 = 0, x1 = -1, y1 = 0;
  const can = (w, x, y, d) => {
    const dx = d ? 0 : 1, dy = d ? 1 : 0, n = w.length;
    if (at(x - dx, y - dy) || at(x + dx * n, y + dy * n)) return 0;
    const ex = x + dx * (n - 1), ey = y + dy * (n - 1);
    if (Math.max(x1, ex) - Math.min(x0, x) >= W || Math.max(y1, ey) - Math.min(y0, y) >= H) return 0;
    let cross = 0, prev = false;
    for (let i = 0; i < n; i++) {
      const cx = x + dx * i, cy = y + dy * i, c = at(cx, cy);
      if (c) { if (c !== w[i] || prev) return 0; cross++; prev = true; continue; }
      else if (at(cx + dy, cy + dx) || at(cx - dy, cy - dx)) return 0;
      prev = false;
    }
    return cross < n ? cross : 0;
  };
  const put = (w, x, y, d) => {
    [...w].forEach((c, i) => g.set((d ? x : x + i) + ',' + (d ? y + i : y), c));
    x0 = Math.min(x0, x); y0 = Math.min(y0, y);
    x1 = Math.max(x1, d ? x : x + w.length - 1); y1 = Math.max(y1, d ? y + w.length - 1 : y);
    placed.push([w, x, y, d]);
  };
  put(words[0], 0, 0, rnd() < .5 ? 0 : 1);
  let crosses = 0;
  for (const w of words.slice(1)) {
    if (placed.length >= max) break;
    if (placed.some(p => p[0] === w + 's' || w === p[0] + 's') && rnd() < .85) continue;
    const opts = [];
    for (const [k, c] of g) for (let i = 0; i < w.length; i++) if (w[i] === c) {
      const [cx, cy] = k.split(',').map(Number);
      for (const d of [0, 1]) { const x = d ? cx : cx - i, y = d ? cy - i : cy, n = can(w, x, y, d); if (n) opts.push([n + rnd() * .9, x, y, d]); }
    }
    if (!opts.length) continue;
    opts.sort((a, b) => b[0] - a[0]);
    crosses += opts[0][0] | 0;
    put(w, ...opts[0].slice(1));
  }
  const cols = x1 - x0 + 1, rows = y1 - y0 + 1;
  return { words: placed.map(([w, x, y, d]) => [w, x - x0, y - y0, d]), cols, rows, score: placed.length * 12 + crosses * 3 - cols * rows * .35 - Math.abs(cols - rows) * 1.5 };
}
function build(base, max) {
  const pool = [...common].filter(w => fits(w, base)), size = base.length < 6 ? 8 : 9;
  let best;
  for (let t = 0; t < 400; t++) {
    const rest = pool.filter(w => w !== base).map(w => [w.length * .8 + rnd() * 3, w]).sort((a, b) => b[0] - a[0]).map(a => a[1]);
    const l = layout([base, ...rest], max, size, size);
    if (!best || l.score > best.score) best = l;
  }
  const used = new Set(best.words.map(w => w[0]));
  return { b: base, c: best.cols, r: best.rows, g: best.words, x: enable.filter(w => fits(w, base) && !used.has(w)).join(' ') };
}
const levels = {}; let n = 0;
for (const p in PLACES) levels[p] = PLACES[p].map((b, i) => build(b, Math.min(13, 4 + Math.floor(n++ / 3) + Math.floor(i / 2))));
const themed = new Set(Object.values(PLACES).flat());
const dailyPool = [...common].filter(w => w.length >= 6 && !themed.has(w) && rank.get(w) < 6000 && !/(s|ed|ing|er)$/.test(w))
  .filter(w => { const k = [...common].filter(x => fits(x, w)).length; return k >= 14 && k < 60; })
  .map(w => [rnd(), w]).sort((a, b) => a[0] - b[0]).map(a => a[1]).slice(0, 90);
const daily = dailyPool.map(b => build(b, 11));
// check: every horizontal/vertical run of 2+ cells is exactly one placed word, and the grid is connected
for (const l of [...Object.values(levels).flat(), ...daily]) {
  const g = {}; l.g.forEach(([w, x, y, d]) => [...w].forEach((c, i) => { const k = (d ? x : x + i) + ',' + (d ? y + i : y); if (g[k] && g[k] !== c) throw Error('clash ' + l.b); g[k] = c; }));
  const runs = [];
  for (const d of [0, 1]) for (let a = 0; a < 10; a++) { let s = ''; for (let i = 0; i < 11; i++) { const c = g[d ? a + ',' + i : i + ',' + a]; if (c) s += c; else { if (s.length > 1) runs.push(s); s = ''; } } }
  if (runs.sort().join() !== l.g.map(w => w[0]).sort().join()) throw Error('bad runs ' + l.b);
  if (!l.g.every(w => fits(w[0], l.b))) throw Error('letters ' + l.b);
}
const js = a => '[\n' + a.map(l => JSON.stringify(l)).join(',\n') + '\n]';
fs.writeFileSync(path.join(__dirname, '../levels.js'),
  '// Generated by tools/build-levels.cjs. b: wheel letters, c/r: grid size, g: [word, x, y, 1=down], x: bonus words\n' +
  'const LEVELS={\n' + Object.entries(levels).map(([k, v]) => k + ':' + js(v)).join(',\n') + '};\nconst DAILY=' + js(daily) + ';\n');
for (const [k, v] of Object.entries(levels)) for (const l of v) console.log(k, l.b, `${l.c}x${l.r}`, l.g.length, l.g.map(w => w[0]).join(' '));
console.log('daily', daily.length, daily.map(l => l.b + ':' + l.g.length + ' ' + l.g.slice(1).map(w=>w[0]).join(',')).join(' | '));
