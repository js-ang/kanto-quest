// Checks the animations in js/fx without a browser: every move has one of its own, each one can be built and drawn from
// both sides, and none is too long, too bright or names something that doesn't exist.
//   node tests/fx-test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');

// Each side is tested in a thread of its own, at the same time.
if (isMainThread) {
  Promise.all(['p', 'e'].map((user) => new Promise((resolve, reject) => { let out; new Worker(__filename, { workerData: user }).on('message', (m) => { out = m; }).on('error', reject).on('exit', () => resolve(out)); })))
    .then((outs) => {
      const failed = outs.reduce((n, o) => n + o.failed, 0);
      console.log(outs[0].text);
      console.log(failed ? `${failed} checks failed` : 'All animation checks passed');
      process.exitCode = failed ? 1 : 0;
    });
  return;
}
const user = workerData;
const root = path.join(__dirname, '..', 'js');
let failed = 0;
const check = (ok, what) => { if (!ok) { failed++; console.error('FAIL ' + what); } };

// A canvas that draws nothing, but notices numbers that aren't numbers.
let current = '';
const seen = new Set();
const bad = (fn, args) => { const key = current + fn; if (!seen.has(key)) { seen.add(key); check(false, `${current}: ${fn}(${args.map(String).join(', ')})`); } };
function context() {
  const grad = { addColorStop(at, color) { if (!(at >= 0 && at <= 1) || !/^#([0-9a-f]{6}|[0-9a-f]{8})$/i.test(color)) bad('addColorStop', [at, color]); } };
  return new Proxy({}, {
    get(o, k) {
      if (k === 'measureText') return () => ({ width: 200 });
      if (/^create.*Gradient$/.test(k)) return (...a) => { if (!a.every(Number.isFinite) || (k === 'createRadialGradient' && (a[2] < 0 || a[5] < 0))) bad(k, a); return grad; };
      if (k in o) return o[k];
      return (...a) => { if (a.some((x) => typeof x === 'number' && !Number.isFinite(x)) || (k === 'arc' && a[2] < 0) || (k === 'ellipse' && (a[2] < 0 || a[3] < 0)) || (k === 'drawImage' && !a[0])) bad(k, a); };
    },
    set(o, k, v) { if ((k === 'globalAlpha' || k === 'lineWidth') && !Number.isFinite(v)) bad(k + ' =', [v]); o[k] = v; return true; },
  });
}
const W = 900, H = 420, all = {};
function element(id, box) {
  const e = { id, style: { setProperty() {}, removeProperty() {} }, classList: { add() {}, remove() {}, toggle() {} }, isConnected: true, clientWidth: W, clientHeight: H,
    getBoundingClientRect: () => ({ left: box[0], top: box[1], width: box[2], height: box[3], right: box[0] + box[2], bottom: box[1] + box[3] }),
    querySelector: (q) => all[id + ' ' + q] || null, after() {}, prepend() {}, getContext: context };
  all[id] = e;
  return e;
}
element('arena', [0, 0, W, H]); element('fx', [0, 0, W, H]); element('arena .backdrop', [0, 0, W, H]);
element('pad-p', [30, 230, 410, 270]); element('pad-e', [480, 50, 360, 240]);
element('spr-p', [130, 210, 200, 230]); element('spr-e', [600, 80, 120, 130]);
element('pad-p .spr-wrap', [0, 100, 560, 350]); element('pad-e .spr-wrap', [410, -80, 500, 310]);
const box = vm.createContext({ console, performance: { now: () => 0 }, setTimeout, clearTimeout, requestAnimationFrame: () => 1, localStorage: { getItem: () => 'off', setItem() {} },
  getComputedStyle: () => ({ getPropertyValue: () => '' }), Path2D: class {},
  document: { getElementById: (id) => all[id] || null, createElement: () => element('canvas', [0, 0, 1, 1]), querySelector: () => null } });
box.window = box;
const load = (f) => new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f }).runInContext(box);
const loads = [...fs.readFileSync(path.join(root, '..', 'index.html'), 'utf8').matchAll(/<script src="js\/([^?"]+)/g)].map((m) => m[1]);
['data/moves.js', 'data/gimmicks.js'].forEach(load);
loads.filter((f) => f.startsWith('fx/')).forEach(load);
for (const f of fs.readdirSync(path.join(root, 'fx'))) check(loads.includes('fx/' + f), `index.html doesn't load js/fx/${f}`);
const { Fx, Snd, MOVES, MAX, GMAX, ZTYPES, ZITEMS } = vm.runInContext('({ Fx, Snd, MOVES, MAX: Object.keys(MAX_MOVES), GMAX: Object.keys(GMAX_FORMS), ZTYPES: Object.keys(Z_MOVE_NAMES), ZITEMS: Object.keys(Z_EXCLUSIVE) })', box);

// One for everything, and nothing left over.
const same = (have, want, what) => { for (const id of want) check(have[id], `no animation for ${what} ${id}`); for (const id in have) check(want.includes(id), `${what} ${id} doesn't exist`); };
same(Fx.MOVES, [...Object.keys(MOVES), 'futuresight-hit'], 'the move');
same(Fx.Z, [...ZTYPES, ...ZITEMS].map((x) => 'z-' + x), 'the Z-Move');
same(Fx.MAX, ['maxguard', ...MAX.map((x) => 'max-' + x), ...GMAX.map((x) => 'gmax-' + x)], 'the Max Move');
same(Fx.CHARGE, Object.values(MOVES).filter((m) => m.charge).map((m) => m.id), 'the first turn of');

const logs = new Map();
function test(id, script, el, [min, max], own = true) {
  let len = 0;
  for (const result of ['hit', 'miss', 'blocked', 'none']) for (const i of result === 'hit' ? [0, 1, 4] : [0]) {
    current = `${id} (${user}, ${result}, ${i})`;
    let show;
    try {
      Fx.stage();
      show = new Fx.Show({ user, target: user === 'p' ? 'e' : 'p', el, name: id, i, n: 5, result });
      script(show);
      for (let ms = 0; ms < show.len; ms += 45) { show.draw(ms); for (const m of show.motions) if (ms >= m.t && ms < m.t + m.d) for (const [k, v] of Object.entries(m.at((ms - m.t) / m.d, ms - m.t))) if (k !== 'glow' && !Number.isFinite(v)) bad('motion ' + k, [v]); }
    } catch (err) { check(false, `${current}: ${err.message} ${String(err.stack).split('\n')[1]}`); return; }
    for (const s of show.sounds) check(Snd.VOICES[s.name], `${id} uses a sound that doesn't exist: ${s.name}`);
    len = Math.max(len, show.len);
    if (user === 'p' && result === 'hit' && i === 0 && own) {
      const log = show.log.join('|');
      check(!logs.has(log), `${id} looks the same as ${logs.get(log)}`);
      logs.set(log, id);
      check(show.layers.length || show.motions.length, `${id} shows nothing`);
      check(show.sounds.length, `${id} makes no sound`);
      // Soft on the eyes: at most two swells of light over the whole scene.
      check(show.log.filter((x) => x.startsWith('flash')).length <= 2, `${id} lights up the scene too often`);
    }
  }
  check(len >= min && len <= max, `${id} takes ${Math.round(len)} ms (${min} to ${max})`);
  return len;
}
const total = (list) => Math.round(list.reduce((a, b) => a + b, 0) / list.length);
const elOf = (type) => Fx.ELEMENT[type] || 'normal';
const moves = Object.values(MOVES).map((m) => test(m.id, Fx.MOVES[m.id], elOf(m.type), m.hits ? [300, 1300] : [500, 3200]));
test('futuresight-hit', Fx.MOVES['futuresight-hit'], 'psy', [500, 2600]);
for (const [id, s] of Object.entries(Fx.CHARGE)) test('first turn of ' + id, s, elOf(MOVES[id].type), [400, 1700]);
const max = Object.entries(Fx.MAX).map(([id, s]) => test(id, s, elOf(id.startsWith('max-') ? id.slice(4) : 'Normal'), [1200, 4600]));
const intro = test('Z-Power', Fx.zpower, 'normal', [1500, 2600]);
const z = Object.entries(Fx.Z).map(([id, s]) => test(id, s, elOf(id.slice(2)), [4800, 7800]));

parentPort.postMessage({ failed, text: `${moves.length} moves (${total(moves)} ms on average), ${max.length} Max and G-Max Moves (${total(max)} ms), ${z.length} Z-Moves (${Math.round(intro + total(z))} ms with the Z-Power)` });
