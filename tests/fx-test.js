// Checks the animations in js/fx without a browser: every move has one of its own, each one can be built and drawn from
// both sides, and none is too long, too bright or names something that doesn't exist.
//   node tests/fx-test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const { Worker, isMainThread, workerData, parentPort } = require('worker_threads');

// Both sides, each with the simple tools (kit.js) and with those of the graphics card (kit-rich.js, `deep`), in eight
// threads at the same time: two for each, which take turns with the animations.
if (isMainThread) {
  Promise.all(['p', 'e'].flatMap((user) => [false, true].flatMap((deep) => [0, 1].map((part) => ({ user, deep, part })))).map((job) => new Promise((resolve, reject) => { let out; new Worker(__filename, { workerData: job }).on('message', (m) => { out = m; }).on('error', reject).on('exit', () => resolve(out)); })))
    .then((outs) => {
      let failed = outs.reduce((n, o) => n + o.failed, 0);
      const logs = new Map(); // no two may look the same
      for (const [id, log] of outs.flatMap((o) => o.logs)) { if (logs.has(log)) { failed++; console.error(`FAIL ${id} looks the same as ${logs.get(log)}`); } logs.set(log, id); }
      const all = (kind) => outs.filter((o) => !o.deep).slice(0, 2).flatMap((o) => o.lens[kind]), mean = (l) => Math.round(l.reduce((a, b) => a + b, 0) / l.length);
      console.log(`${all('moves').length} moves (${mean(all('moves'))} ms on average), ${all('max').length} Max and G-Max Moves (${mean(all('max'))} ms), ${all('z').length} Z-Moves (${mean(all('z'))} ms), ${all('rich').length} rich ones, ${outs.filter((o) => o.deep).slice(0, 2).flatMap((o) => o.lens.forms).length} changes of form`);
      console.log(failed ? `${failed} checks failed` : 'All animation checks passed');
      process.exitCode = failed ? 1 : 0;
    });
  return;
}
const { user, deep, part } = workerData;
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
// Stands for the graphics card (js/fx/gpu.js): draws nothing either, and notices the same.
const numbers = (v) => (typeof v === 'number' ? Number.isFinite(v) : v === undefined || typeof v !== 'object' || Object.values(v).every(numbers));
const plane = Object.fromEntries(['quad', 'puffs', 'ribbon'].map((k) => [k, (...a) => { if (!a.every(numbers)) bad(k, [JSON.stringify(a)]); }]));
plane.mark = () => ({ i: 3 }); plane.solid = (k) => { if (!Fx.SHAPES[k]) bad('solid', [k]); return { i: 3 }; };
plane.batch = (name, o, ms, data, n, values) => { if (![o, ms, n, values].every(numbers) || !data.subarray(0, n * 12).every(Number.isFinite)) bad('batch ' + name, [n]); };
plane.strip = (o, ms, data, n, values) => { if (![o, ms, n, values].every(numbers) || !data.subarray(0, n * 5).every(Number.isFinite)) bad('strip', [n]); };
const W = 900, H = 420, all = {};
function element(id, box) {
  const e = { id, style: { setProperty() {}, removeProperty() {} }, classList: { add() {}, remove() {}, toggle() {} }, isConnected: true, clientWidth: W, clientHeight: H,
    getBoundingClientRect: () => ({ left: box[0], top: box[1], width: box[2], height: box[3], right: box[0] + box[2], bottom: box[1] + box[3] }),
    querySelector: (q) => all[id + ' ' + q] || null, after() {}, prepend() {}, getContext: (kind) => (kind === '2d' ? context() : null) }; // no WebGL here
  all[id] = e;
  return e;
}
element('arena', [0, 0, W, H]); element('fx', [0, 0, W, H]); element('arena .backdrop', [0, 0, W, H]);
element('pad-p', [30, 230, 410, 270]); element('pad-e', [480, 50, 360, 240]);
element('spr-p', [130, 210, 200, 230]); element('spr-e', [600, 80, 120, 130]);
element('pad-p .spr-wrap', [0, 100, 560, 350]); element('pad-e .spr-wrap', [410, -80, 500, 310]);
const box = vm.createContext({ console: { ...console, warn() {} }, performance: { now: () => 0 }, setTimeout, clearTimeout, requestAnimationFrame: () => 1, localStorage: { getItem: () => 'off', setItem() {} },
  getComputedStyle: () => ({ getPropertyValue: () => '' }), Path2D: class {},
  document: { getElementById: (id) => all[id] || null, createElement: () => element('canvas', [0, 0, 1, 1]), querySelector: () => null } });
box.window = box;
const load = (f) => new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f }).runInContext(box);
const loads = [...fs.readFileSync(path.join(root, '..', 'index.html'), 'utf8').matchAll(/<script src="js\/([^?"]+)/g)].map((m) => m[1]);
['data/types.js', 'data/moves.js', 'data/gimmicks.js'].forEach(load);
loads.filter((f) => f.startsWith('fx/')).forEach(load);
for (const f of fs.readdirSync(path.join(root, 'fx'))) check(loads.includes('fx/' + f), `index.html doesn't load js/fx/${f}`);
const { Fx, Snd, MOVES, MAX, GMAX, ZTYPES, ZITEMS, MEGAS, GMAXES, TYPE_COLORS } = vm.runInContext('({ Fx, Snd, MOVES, TYPE_COLORS, MEGAS: Object.values(MEGA_FORMS).map((m) => m.form), GMAXES: Object.values(GMAX_FORMS).map((m) => m.form), MAX: Object.keys(MAX_MOVES), GMAX: Object.keys(GMAX_FORMS), ZTYPES: Object.keys(Z_MOVE_NAMES), ZITEMS: Object.keys(Z_EXCLUSIVE) })', box);

// One for everything, and nothing left over.
const same = (have, want, what) => { for (const id of want) check(have[id], `no animation for ${what} ${id}`); for (const id in have) check(want.includes(id), `${what} ${id} doesn't exist`); };
same(Fx.MOVES, [...Object.keys(MOVES), 'futuresight-hit', 'doomdesire-hit'], 'the move');
same(Fx.Z, [...ZTYPES, ...ZITEMS].map((x) => 'z-' + x), 'the Z-Move');
same(Fx.MAX, ['maxguard', ...MAX.map((x) => 'max-' + x), ...GMAX.map((x) => 'gmax-' + x)], 'the Max Move');
same(Fx.CHARGE, Object.values(MOVES).filter((m) => m.charge).map((m) => m.id), 'the first turn of');

const logs = [];
let turn = 0;
function test(id, script, el, [min, max], own = true) {
  if (turn++ % 2 !== part) return null;
  let len = 0;
  for (const result of ['hit', 'miss', 'blocked', 'none']) for (const i of result === 'hit' ? [0, 1, 4] : [0]) {
    current = `${id} (${user}, ${result}, ${i})`;
    let show;
    try {
      Fx.stage(); Fx.deep = deep;
      show = new Fx.Show({ user, target: user === 'p' ? 'e' : 'p', el, name: id, i, n: 5, result });
      script(show);
      for (let ms = 0; ms < show.len; ms += 45) { show.draw(ms); for (const back of [true, false]) show.drawGpu(plane, back, ms); for (const m of show.motions) if (ms >= m.t && ms < m.t + m.d) for (const [k, v] of Object.entries(m.at((ms - m.t) / m.d, ms - m.t))) if (k !== 'glow' && !Number.isFinite(v)) bad('motion ' + k, [v]); }
    } catch (err) { check(false, `${current}: ${err.message} ${String(err.stack).split('\n')[1]}`); return; }
    for (const s of show.sounds) check(Snd.VOICES[s.name], `${id} uses a sound that doesn't exist: ${s.name}`);
    len = Math.max(len, show.len);
    if (user === 'p' && !deep && result === 'hit' && i === 0 && own) {
      const log = show.log.join('|');
      logs.push([id, log]);
      check(show.layers.length || show.motions.length, `${id} shows nothing`);
      check(show.sounds.length, `${id} makes no sound`);
      // Soft on the eyes: at most two swells of light over the whole scene.
      check(show.log.filter((x) => x.startsWith('flash')).length <= 2, `${id} lights up the scene too often`);
    }
  }
  check(len >= min && len <= max, `${id} takes ${Math.round(len)} ms (${min} to ${max})`);
  return len;
}
const elOf = (type) => Fx.ELEMENT[type] || 'normal';
const moves = Object.values(MOVES).map((m) => test(m.id, Fx.MOVES[m.id], elOf(m.type), m.hits ? [300, 1300] : [500, 3200]));
test('futuresight-hit', Fx.MOVES['futuresight-hit'], 'psy', [500, 2600]);
for (const [id, s] of Object.entries(Fx.CHARGE)) test('first turn of ' + id, s, elOf(MOVES[id].type), [400, 1700]);
// Who leaves the screen stays out of sight until the battle hides it: the battle goes on a little before the show is over (Show.run).
const LEAVES = Object.keys(new Function('return ' + /const INVULN_MOVES = (\{.*?\});/.exec(fs.readFileSync(path.join(root, 'engine/battle-moves.js'), 'utf8'))[1])());
check(LEAVES.length >= 6, 'moves that leave the screen: ' + LEAVES);
for (const id of LEAVES) {
  Fx.stage(); Fx.deep = deep;
  const show = new Fx.Show({ user, target: user === 'p' ? 'e' : 'p', el: elOf(MOVES[id].type), name: id, i: 0, n: 1, result: 'hit' });
  Fx.CHARGE[id](show);
  for (let ms = Math.floor(show.len * 0.85 - 1); ms < show.len; ms += 5) {
    const at = show.motions.filter((m) => m.side === user && ms >= m.t && ms < m.t + m.d).map((m) => m.at((ms - m.t) / m.d, ms - m.t));
    const a = at.reduce((n, m) => n * (m.a ?? 1), 1), y = at.reduce((n, m) => n + (m.y || 0), 0);
    if (a > 0.3 && y > -90) { check(false, `first turn of ${id}: its user can be seen at ${ms} of ${Math.round(show.len)} ms`); break; }
  }
}
const max = Object.entries(Fx.MAX).map(([id, s]) => test(id, s, elOf(id.startsWith('max-') ? id.slice(4) : 'Normal'), [1200, 4600]));
test('Z-Power', Fx.zpower, 'normal', [1500, 2600]);
test('a shiny Pokémon', Fx.shiny, 'normal', [900, 1500], false);
const z = Object.entries(Fx.Z).map(([id, s]) => test(id, s, elOf(id.slice(2)), [4800, 7800]));
// The rich ones (js/fx/rich.js). Each also has one of the above, for browsers without WebGL 2.
check(Fx.gpu() === null, 'rich animations need WebGL 2');
const rich = Object.entries(Fx.RICH).map(([id, s]) => {
  const kind = id.startsWith('zpower-') ? 'power' : id.startsWith('z-') ? 'z' : 'move', type = kind === 'move' ? MOVES[id] && MOVES[id].type : id.split('-')[1];
  check(kind === 'move' ? Fx.MOVES[id] : Fx.Z['z-' + type], `the rich animation ${id} has no simple one`);
  check(kind === 'move' || (s.scene && Fx.RICH[(kind === 'z' ? 'zpower-' : 'z-') + type]), `${id} is not a scene, or lacks its other half`);
  if (kind === 'move') check(Fx.scriptOf({ move: id }) === Fx.MOVES[id], `${id} does not fall back to the simple animation`);
  return test(id, s, elOf(type), kind === 'move' ? [1000, 1700] : kind === 'z' ? [7000, 12000] : [3000, 6000]);
});

// The changes of form (js/fx/forms.js): Mega Evolution takes about 6 seconds, Terastallization 5, Dynamax and Gigantamax 7. Every form has one. They need the graphics card; without it
// battle-ui.js shows its simple effect.
check(Fx.formOf({ t: 'dmax', on: true }) === undefined, 'changes of form need WebGL 2');
const forms = Object.entries(Fx.FORMS).map(([id, s]) => {
  const [kind, of] = id.split('-');
  check(kind === 'mega' ? MEGAS.includes(+of) : kind === 'tera' ? Fx.ELEMENT[of] : kind === 'gmax' ? GMAXES.includes(+of) : id === 'dmax', `there is no form for ${id}`);
  check(s.scene && s.form, `${id} is not a scene`);
  return deep ? test(id, s, 'normal', kind === 'mega' ? [5400, 6200] : kind === 'tera' ? [4400, 5200] : [6300, 7000]) : null;
});
for (const id of [...MEGAS.map((m) => 'mega-' + m), ...Object.keys(TYPE_COLORS).map((t) => 'tera-' + t), ...GMAXES.map((g) => 'gmax-' + g), 'dmax']) check(Fx.FORMS[id], `${id} has no scene`);

const mine = (l) => l.filter((x) => x !== null);
parentPort.postMessage({ failed, deep, logs, lens: { moves: mine(moves), max: mine(max), z: mine(z), rich: mine(rich), forms: mine(forms) } });
