// The tools of kit.js and scenes-z.js once more, drawn by the graphics card (gpu.js, shaders.js). They take the same words
// and leave the clock in the same place, so every move script works with both: with WebGL 2 these are used, without it the
// simple ones. (kit3d.js has tools that only rich.js uses.)

Object.assign(Fx, (() => {
  const { rnd, pick, PAL } = Fx;
  // What the bits of an element are: names of materials (MAT) or of shapes in art.js. More often named: more of them.
  const flames = ['flame', 'flame', 'flame', 'ember'], drops = ['drop', 'drop', 'drop', 'mist'];
  const LOOK = {
    normal: ['spark', 'light'], fire: flames, bluefire: flames, water: drops, sea: drops, bubble: ['bubble'], steam: ['cloud'], grass: ['leaf', 'leaf', 'leaf', 'light'], petal: ['petal'], seed: ['seed'], spore: ['light', 'grain', 'mist'], lime: ['light', 'spark'],
    elec: ['crackle', 'crackle', 'spark', 'light'], ice: ['ice', 'ice', 'flake', 'light'], snow: ['flake', 'mist', 'light'], psy: ['light', 'spark'], ghost: ['flame', 'cloud'], dark: ['cloud', 'flame'], night: ['light', 'spark'], poison: ['goo', 'bubble', 'cloud'], acid: ['goo', 'goo', 'bubble'], smog: ['cloud'],
    ground: ['cloud', 'cloud', 'rock'], dust: ['cloud'], sand: ['grain', 'grain', 'mist'], mud: ['goo'], rock: ['rock'], lava: ['lava', 'goo', 'ember'], steel: ['metal', 'spark'], fight: ['spark', 'light'], fly: ['mist'], feather: ['feather'], bug: ['light', 'spark'], silk: ['light', 'mist'],
    dragon: flames, fairy: ['star', 'spark', 'light'], love: ['heart'], light: ['light', 'spark'], heal: ['light', 'spark'], smoke: ['cloud'], red: flames, gold: ['spark', 'light'], moon: ['light', 'spark'], sound: ['note', 'light'], rainbow: ['spark', 'light'], z: ['light', 'spark'], max: ['flame', 'cloud'],
  };
  // A material: its shader, its number there, how big it is drawn, how it covers what is behind it, and
  // aim: it points where it flies, and gets longer with speed (seconds).
  const MAT = {
    light: ['bits', 0, 1.35, 0.15], flame: ['bits', 1, 1.2, 0.55], cloud: ['bits', 2, 1.3, 1], mist: ['bits', 2, 1.45, 1, 0, 0.4], spark: ['bits', 3, 1.7, 0.2], ember: ['bits', 0, 0.45, 0.3, 0.022], drop: ['bits', 4, 0.5, 1, 0.012], bubble: ['bits', 5, 0.95, 0.8], leaf: ['bits', 6, 1.75, 1], petal: ['bits', 7, 1.3, 1],
    flake: ['bits', 8, 1, 0.7], feather: ['bits', 9, 1.55, 1], goo: ['bits', 10, 0.8, 1, 0.006], crackle: ['bits', 11, 1.7, 0.2], grain: ['bits', 12, 0.45, 1], rock: ['cut', 0, 0.85, 1], ice: ['cut', 1, 1.05, 1], metal: ['cut', 2, 0.95, 1], lava: ['cut', 3, 0.85, 1],
  };
  const WARM = ['#ffffff', '#ffeeb0', '#ffbe55', '#b5591c']; // plain light, warm like in the games
  const NAMES = { glow: 'light', puff: 'cloud', shard: 'ice', gem: 'ice', spark: 'spark' };
  // Light of a pale palette (fairy, steel, the moon…) would be plain white: its colors move up by about half a step.
  const seen = new Map(), SHINES = new Set(['light', 'spark', 'ember', 'crackle']);
  function vivid(pal) {
    const key = pal.join(); if (seen.has(key)) return seen.get(key);
    const C = pal.map((h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16))), mix = (a, b, q) => '#' + a.map((v, i) => Math.round(v + (b[i] - v) * q).toString(16).padStart(2, '0')).join(''), top = Math.max(...C[1]);
    const out = (top - Math.min(...C[1])) / top < 0.45 ? [mix(C[0], C[1], 0.7), mix(C[1], C[2], 0.55), mix(C[2], C[3], 0.12), pal[3]] : pal; seen.set(key, out); return out;
  }
  const make = (name, pal, ci = -1) => { const m = MAT[name]; if (SHINES.has(name)) pal = vivid(pal); return m ? { p: m[0], m: m[1], z: m[2], cover: m[3], aim: m[4] || 0, thin: m[5] || 1, pal, ci } : { p: 'shape', m: 0, z: 1.15, cover: 1, aim: 0, thin: 1, k: name, pal, ci }; };
  // These stand in for the pictures of art.js.
  function realBit(L, kind) {
    const all = L.multi && (!kind || kind !== 'note'), ci = all ? Math.floor(rnd(4)) : -1, name = kind || pick(LOOK[L.id] || ['light']);
    if (kind === 'glow' && L.lick) return make('flame', L.pal);
    if ((kind === 'shard' || kind === 'spark') && (L.id === 'rock' || L.id === 'ground')) return make('rock', L.pal);
    if (kind === 'spark' && (L.id === 'steel' || L.id === 'poison')) return make('metal', L.pal);
    if (kind === 'glow' && L.id === 'poison') return { ...make('grain', L.pal), z: 0.9 };
    if (name === 'star') return { ...make('star', L.id === 'normal' || L.id === 'light' || L.id === 'gold' ? ['#fffbe0', '#ffe94a', '#ffcc14', '#b06a00'] : L.pal, ci), z: 1.7 };
    if (kind === 'shard' && L.id === 'steel') return make('metal', L.pal);
    const small = make(NAMES[name] || name, name === 'spark' && (L.id === 'normal' || L.id === 'light') ? WARM : L.pal, ci);
    return small.k ? { ...small, z: 1.6 } : small;
  }
  const shade = (hex, q) => '#' + [1, 3, 5].map((i) => { const v = parseInt(hex.slice(i, i + 2), 16); return Math.round(q > 0 ? v + (255 - v) * q : v * (1 + q)).toString(16).padStart(2, '0'); }).join('');
  const around = (c) => [shade(c, 0.6), shade(c, 0.25), c, shade(c, -0.5)];
  const softBit = (kind, color) => make(kind === 'glow' ? 'light' : 'cloud', around(color));
  const solidBit = (k, pal) => make(MAT[k] ? k : NAMES[k] || k, pal);
  return { deep: false, WARM, vivid, realBit, softBit, solidBit, make, around, shade };
})());

(() => {
  const { TAU, rnd, clamp, lerp, smooth, easeOut, easeIn, swell, el, make, shade, around, volumeSteps, LIGHT, PAL } = Fx, RAD = Math.PI / 180;
  const old = Fx.Show.prototype, seed = () => rnd(40), one = new Float32Array(12 * 600), many = new Float32Array(5 * 1200);
  const V = (x, k, ms) => (typeof x === 'function' ? x(k, ms) : x);

  // The light of a plain blow, and of fists and feet that have no color of their own.
  const BLOW = Fx.WARM, blow = (e) => (e === 'normal' || e === 'light' ? BLOW : L4(e));

  // What an element is when it is one body, not bits.
  const LIQUID = { water: 0, sea: 0, poison: 1, acid: 1, mud: 1, lava: 2 }, FIERY = new Set(['fire', 'bluefire', 'dragon', 'red', 'max', 'ghost', 'dark']);
  const BALL = { water: 3, sea: 3, bubble: 3, dark: 1, ghost: 1, night: 1, poison: 2, acid: 2, mud: 2, elec: 4, fly: 5, sand: 5, dust: 5, smoke: 5, steam: 5, lava: 6, rock: 6 };
  const CORD = { grass: 3, normal: 3, silk: 6, water: 5, sea: 5, poison: 5, ghost: 8, dark: 8, elec: 1, love: 5 };
  const WIND = { water: 2, sea: 2, fly: 1, sand: 1, dust: 1, grass: 1, petal: 1, steel: 1, smoke: 1, rock: 1 };
  const SPIKE = { ice: 0, rock: 1, ground: 1, steel: 2, grass: 3, poison: 4 };
  const DIRTY = new Set(['dust', 'ground', 'rock', 'sand', 'mud', 'smoke']);
  const LIMBS = new Set(['fist', 'palm', 'foot', 'sole', 'tail', 'claws', 'horn', 'drill', 'wing', 'beak', 'tongue', 'pincer']);

  const GLOWS = new Set(['ring', 'impact', 'shield', 'beam']);
  const rich = {
    // ---------- What everything below is drawn with ----------
    // list: { t, d, x, y, vx, vy, g, drag, s0, s1, r, vr, a, path, st, img } like in kit.js; img: a material (Fx.make)
    parts(list, { add = false, back = false } = {}) {
      const sets = new Map(), D = 12;
      for (const p of list) { const i = p.img, key = [i.p, i.m, i.k, i.pal.join(), i.aim].join('|'); if (!sets.has(key)) sets.set(key, []); sets.get(key).push(p); if (p.id === undefined) p.id = rnd(); }
      for (const set of sets.values()) {
        const m = set[0].img, t0 = Math.min(...set.map((p) => p.t)), end = Math.max(...set.map((p) => p.t + p.d)), vals = { uMat: { i: m.m }, uAim: { i: m.aim ? 1 : 0 }, uStretch: m.aim, uHot: 0.35 }, o = { pal: m.pal, cover: add && m.cover > 0.9 && m.p === 'bits' ? 0.6 : m.cover };
        this.gpuLayer(t0, end - t0, back, (G, k, ms) => {
          let n = 0;
          for (const p of set) {
            const q = (ms + t0 - p.t) / p.d; if (q < 0 || q >= 1 || n >= 600) continue;
            const s = (q * p.d) / 1000; let x, y, vx, vy;
            if (p.path) { [x, y] = p.path(q); const h = Math.min(q, 0.02), [x2, y2] = p.path(q - h); const w = (h * p.d) / 1000 || 1; vx = (x - x2) / w; vy = (y - y2) / w; if (x < -900) continue; }
            else { const f = p.drag ? Math.exp(-p.drag * s) : 1, e = p.drag ? (1 - f) / p.drag : s; x = p.x + p.vx * e; y = p.y + p.vy * e + 0.5 * (p.g || 0) * s * s; vx = p.vx * f; vy = p.vy * f + (p.g || 0) * s; }
            const i = n * D, fade = Math.min(1, q * (p.fi || 9)) * Math.min(1, (1 - q) * (p.fo || 2.5));
            one[i] = x; one[i + 1] = y; one[i + 2] = Math.max(0, lerp(p.s0, p.s1, q)) * 0.5 * m.z; one[i + 3] = (p.r || 0) + (p.vr || 0) * s;
            one[i + 4] = q; one[i + 5] = p.id; one[i + 6] = (p.a ?? 1) * fade * m.thin; one[i + 7] = p.img.ci; one[i + 8] = vx; one[i + 9] = vy; one[i + 10] = p.st || 1; one[i + 11] = s; n++;
          }
          G.batch(m.p, o, ms, one, n, m.k ? { ...vals, uSym: G.solid(m.k) } : vals);
        });
      }
      return this;
    },
    // One big thing that moves: look(k, ms) → { x, y, s (its size), r, a, st (-1: mirrored), age }, or a list of them, or null. m: a material.
    thing(m, t, d, look, { back = false, hot = 0.8, mat = m.m, dark = false } = {}) {
      const id = rnd(), vals = { uMat: { i: mat }, uAim: { i: 0 }, uStretch: 0, uHot: hot };
      return this.gpuLayer(t, d, back, (G, k, ms) => {
        const L = [].concat(look(k, ms) || []); let n = 0;
        for (const p of L) { if (!(p.a > 0.002)) continue; one.set([p.x, p.y, p.s * 0.5 * m.z, p.r || 0, k, p.id ?? id, p.a, p.ci ?? m.ci, 0, 0, p.st || 1, p.age ?? 0], n * 12); n++; }
        G.batch(m.p, { pal: m.pal, cover: m.cover, gain: dark ? 0.7 : 1 }, ms, one, n, m.k ? { ...vals, uSym: G.solid(m.k) } : vals);
      });
    },
    // Long things. look(k, ms) → { pts: [[x, y]…], w: half as wide (px), or w(q); a } or a list of them. mat: see `line` in shaders.js
    lines(e, mat, t, d, look, { back = false, gain = 1, cover = mat < 2 ? 0.55 : 0.95 } = {}) {
      const pal = (mat < 3 ? Fx.vivid : (p) => p)(Array.isArray(e) ? e : el(e).pal), s = seed();
      return this.gpuLayer(t, d, back, (G, k, ms) => {
        for (const L of [].concat(look(k, ms) || [])) {
          const P = L.pts, N = Math.min(P.length, 590); if (N < 2 || !(L.a > 0.002)) continue; let far = 0, n = 0;
          for (let i = 0; i < N; i++) {
            const a = P[Math.max(0, i - 1)], b = P[Math.min(N - 1, i + 1)], p = P[i]; let dx = b[0] - a[0], dy = b[1] - a[1]; const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
            const q = i / (N - 1), w = Math.max(0.01, typeof L.w === 'function' ? L.w(q) : L.w), W = L.wide || (typeof L.w === 'function' ? L.w(0.5) : L.w) || 1; if (i) far += Math.hypot(p[0] - a[0], p[1] - a[1]) / Math.max(W, 0.5);
            for (const v of [-1, 1]) { many[n++] = p[0] - dy * w * v; many[n++] = p[1] + dx * w * v; many[n++] = far; many[n++] = v; many[n++] = q; }
          }
          G.strip({ pal: L.pal || pal, seed: s + (L.i || 0) * 3.7, alpha: L.a, gain, cover }, ms, many, n / 5, { uMat: { i: L.mat ?? mat } });
        }
      });
    },
    // A shader over a rectangle around x, y. vals(k, ms): its values, or null.
    pane(name, e, t, d, box, vals, { back = false, alpha = 1, gain = 1, cover = 0.92, s = seed() } = {}) {
      const pal = (GLOWS.has(name) ? Fx.vivid : (p) => p)(Array.isArray(e) ? e : el(e).pal);
      return this.gpuLayer(t, d, back, (G, k, ms) => { const v = vals(k, ms), b = v && V(box, k, ms), a = V(alpha, k, ms); if (b && a > 0.002) G.quad(name, { pal, seed: s, alpha: a, gain, cover }, ms, b, v); });
    },
    all() { return [this.w / 2, this.h / 2, this.w / 2 + 2, this.h / 2 + 2]; },
    // A ball: how big (its radius in pixels) and where.
    ball(e, t, d, look, { mat = BALL[el(e).id] ?? 0, back = false, spin = 2.4, gain = 1, cover = mat === 0 || mat === 4 ? 0.8 : 1 } = {}) {
      let now; return this.pane('orb', e, t, d, (k, ms) => [now.x, now.y, now.r * 2.9, now.r * 2.9], (k, ms) => { now = look(k, ms); return now && now.r > 0.3 ? { uAt: [now.x, now.y, now.r, 0], uMat: { i: mat }, uSpin: spin } : null; }, { back, gain, cover, alpha: () => now?.a ?? 1 });
    },
    // Light at a place, as in kit3d.js, in the colors of any element.
    shine(e, o) { return this.light({ e: Fx.vivid(blow(e)), ...o }); },
    // Embers of any element fly out.
    sparks(at, e, { t = 0, n = 30, v = [14, 60], size = [0.45, 0.15], d = 600, dir = -90, spread = 180, g = [0, 50], drag = 2.4, area = [1, 1], spawn = 40, gain = 1.9, back = false } = {}) { return this.puffs({ kind: 'ember', e: el(e).pal, t, n, from: at, area, spawn, life: [d * 0.45, d], dir, spread, v, g, drag, size, stretch: 0.026, gain, back }); },

    // ---------- kit.js ----------
    core(at, e, { t = 0, d = 500, s = 6, grow = false, back = false } = {}) {
      const p = this.at(at), u = this.u, L = el(e), m = (k, ms) => (grow ? easeOut(clamp(k * 1.15)) : swell(k, 0.2, 0.3)) * s * u * 0.5 * (1 + 0.04 * Math.sin(ms / 70)), a = (k) => (grow ? clamp((1 - k) * 8) : 1);
      this.shine(e, { kind: 'flare', t, d, at: p, s: s * 2.1, alpha: (k) => 0.42 * swell(k, 0.3, 0.3), back });
      if (FIERY.has(L.id) && L.id !== 'ghost' && L.id !== 'dark') return this.body({ e: L.pal, t, d, at: p, r: (k, ms) => m(k, ms) / u * 1.1, rough: 0.5, grain: 0.7, flow: [0, -0.8], alpha: a, back });
      return this.ball(e, t, d, (k, ms) => ({ ...p, r: m(k, ms), a: a(k) }), { back });
    },

    stream(e, o = {}) {
      this.note('stream', [e, o]);
      const L = el(e), { t = 0, d = 800, n = 80, w = 5, w0 = 0.8, tr = 380, from = 'Umouth', to = 'T', wave = 0, helix = 0, arc = 0, k } = o, A = this.at(from), B = this.at(to), u = this.u, id = L.id, T = d + tr;
      const x1 = (ms) => clamp(ms / tr), x0 = (ms) => clamp((ms - d) / tr), P = (m) => ({ x: lerp(A.x, B.x, m), y: lerp(A.y, B.y, m) - Math.sin(m * Math.PI) * arc * u });
      if (!k && id in LIQUID && !helix) {
        const W = Math.min(w, 13) * 0.62 + 0.9, len = Math.hypot(B.x - A.x, B.y - A.y), pad = (W * 1.6 + wave + arc + 2) * u;
        this.pane('liquid', e, t, T, [(A.x + B.x) / 2, (A.y + B.y) / 2, Math.abs(A.x - B.x) / 2 + pad, Math.abs(A.y - B.y) / 2 + pad], (q, ms) => (x1(ms) > x0(ms) ? { uAB: [A.x, A.y, B.x, B.y], uR: [(w0 * 0.7 + 0.9) * u, W * u], uHT: [x0(ms), x1(ms)], uWob: [6, -11, wave * u, -arc * u * (this.U.dir > 0 ? 1 : -1)], uMat: { i: LIQUID[id] }, uRag: 1.25, uFast: 2.6 } : null));
        this.puffs({ e: L.pal, kind: 'ember', t: t + tr, n: 34, from: to, area: [W * 0.6, W * 0.6], spawn: d, life: [200, 480], dir: -90, spread: 100, v: [10, 38], g: [0, 90], size: [0.7, 0.35], stretch: 0.02, gain: 1.1, cover: 0.9 });
      } else if (!k && FIERY.has(id)) {
        const W = Math.min(w, 17) * 0.7 + 1;
        this.body({ e: L.pal, t, d: T, at: (q, ms) => P(x0(ms)), to: (q, ms) => P(x1(ms)), r: (q, ms) => lerp(w0 * 0.6 + 0.7, W, x0(ms)), r2: (q, ms) => lerp(w0 * 0.6 + 0.7, W, x1(ms)), rough: 0.95, grain: 0.62, flow: [2.6, -0.25], eat: (q, ms) => 0.08 + 0.4 * x0(ms) ** 2, alpha: (q, ms) => clamp(ms / 70) * (id === 'ghost' || id === 'dark' ? 0.9 : 0.95), cover: 0.95 });
        this.sparks(to, e, { t: t + tr, n: 40, spawn: d, v: [8, 40], g: [0, -20], d: 560 }).shine(e, { t: t + tr * 0.6, d, at: to, s: W * 3.4, alpha: (q) => 0.4 * swell(q), back: true });
      } else if (id === 'elec' && !k) this.beam('elec', { t, d: T, w: 1.2, style: 'rough', from, to, snd: null });
      else if ((id === 'fly' || id === 'sound') && !k) { // gusts: long pale streaks
        const list = Array.from({ length: 16 }, () => ({ o: rnd(-1, 1), t: rnd(d), v: rnd(0.8, 1.2), b: rnd(-2, 2) }));
        this.lines(e, 0, t, T, (q, ms) => list.map((g, i) => { const h = ((ms - g.t) / (tr * 1.3)) * g.v; if (h <= 0 || h > 1.35) return null; const pts = []; for (let j = 0; j <= 14; j++) { const m = clamp(h - 0.3 + (j / 14) * 0.3, 0, 1), off = lerp(w0, w, m) * g.o + Math.sin(m * 8 + g.b) * 0.8, c = P(m), a = Math.atan2(B.y - A.y, B.x - A.x); pts.push([c.x - Math.sin(a) * off * u, c.y + Math.cos(a) * off * u]); } return { pts, i, w: (z) => Math.sin(z * Math.PI) * 0.7 * u, a: 0.55 * clamp((1.35 - h) * 4) }; }).filter(Boolean), { gain: 0.8, cover: 0.4 });
      }
      const flow = L.flow; L.flow = false; const solid = id in LIQUID || FIERY.has(id); // the loose bits around it
      try { return simple.stream.call(this, e, { ...o, n: solid && !k ? Math.round(n * 0.7) : n, log: false }); } finally { L.flow = flow; }
    },

    beam(e, o = {}) {
      this.note('beam', [e, o]);
      const L = el(e), { t = 0, d = 800, w = 3.4, style = 'plain', from = 'Umouth', to = 'T', p: pitch = 1, snd = 'beam', grow = 0.16, soft = 1 } = o, A = this.at(from), B0 = this.at(to), u = this.u, id = L.id;
      const ang = Math.atan2(B0.y - A.y, B0.x - A.x), len = Math.hypot(B0.x - A.x, B0.y - A.y) + (this.result === 'miss' ? 30 * u : 0), B = { x: A.x + Math.cos(ang) * len, y: A.y + Math.sin(ang) * len }, mat = id in LIQUID ? 1 : id === 'dark' || id === 'ghost' ? 2 : 0;
      const st = { helix: 1, rings: 2, rough: 3, pulse: 4, bubbles: 5, rainbow: 6 }[id === 'rainbow' ? 'rainbow' : id === 'elec' && style === 'plain' ? 'rough' : style] || 0, all = style === 'split' ? [-1, 0, 1] : [0], W = w * u * (all.length > 1 ? 0.45 : 0.72) * (mat === 1 ? 1.15 : 1), pad = W * 5 + (all.length > 1 ? 6 * u : 0);
      for (const i of all) this.pane('beam', id === 'rainbow' ? 'light' : e, t, d, [(A.x + B.x) / 2, (A.y + B.y) / 2, Math.abs(A.x - B.x) / 2 + pad, Math.abs(A.y - B.y) / 2 + pad], (k, ms) => { const fat = Math.min(1, k * 12, (1 - k) * 9); return fat > 0.02 ? { uAB: [A.x, A.y, B.x, B.y], uSpan: [len * easeIn(clamp((k - 0.86) / 0.14)), len * easeOut(clamp(k / grow))], uW: W * (0.4 + 0.6 * fat), uBow: i * 5 * u, uStyle: { i: st }, uMat: { i: mat }, uHue: { colors: ['#ff5a7a', '#ffd84a', '#4fe08a', '#5aa8ff'] } } : null; }, { alpha: (k) => soft * Math.min(1, k * 14, (1 - k) * 10), cover: mat ? 1 : 0.75 });
      const c = id === 'rainbow' ? 'light' : e, on = t + d * grow * 0.7, stay = d * (0.9 - grow * 0.7);
      this.shine(c, { kind: 'flare', t, d, at: from, s: w * 2.6, alpha: (k) => 0.6 * swell(k, 0.12, 0.15) });
      if (this.result !== 'miss') { this.shine(c, { kind: 'flare', t: on, d: stay, at: B, s: w * 3.6 + 4, alpha: (k) => 0.55 * swell(k, 0.15, 0.2) }).sparks(B, c, { t: on, n: 26 + w * 7, spawn: stay * 0.8, v: [12, 30 + w * 6], d: 480, g: [0, mat === 1 ? 90 : 10], area: [w * 0.3, w * 0.3], gain: mat === 1 ? 1.2 : 2 }); if (mat === 1) this.puffs({ kind: 'glow', e: L.pal, t: on, n: 24, from: B, area: [w, w], spawn: stay, life: [300, 560], v: [4, 16], size: [2.5, 6], alpha: 0.25 }); }
      if (snd) this.snd(snd, { t, d, p: pitch });
      return this;
    },

    bolt(from, to, o = {}) {
      this.note('bolt', [from, to, o]);
      const { t = 0, d = 420, e = 'elec', n = 1, w = 0.9, jag = 5, gap = 90, fork = 2, spread = 0, p: pitch = 1, snd = 'zap', back } = o, u = this.u, A0 = this.at(from), B0 = this.at(to);
      for (let b = 0; b < n; b++) {
        const A = { x: A0.x + rnd(-spread, spread) * u, y: A0.y }, B = { x: B0.x + rnd(-spread, spread) * u * 0.6, y: B0.y + rnd(-spread, spread) * u * 0.3 };
        const line = (a, z, amp, N = 6) => { let pts = [[a.x, a.y], [z.x, z.y]]; for (let i = 0; i < N; i++, amp *= 0.54) pts = pts.flatMap((q, j) => (j ? [[(pts[j - 1][0] + q[0]) / 2 + rnd(-amp, amp) * u, (pts[j - 1][1] + q[1]) / 2 + rnd(-amp, amp) * u], q] : [q])); return pts; };
        const looks = Array.from({ length: Math.ceil(d / 130) + 2 }, () => { const main = line(A, B, jag); return [main, ...Array.from({ length: fork }, () => { const s = main[8 + Math.floor(rnd(44))], z = { x: s[0] + rnd(-11, 11) * u, y: s[1] + rnd(2, 13) * u }; return [...line({ x: s[0], y: s[1] }, z, jag * 0.45, 5)]; })]; });
        this.lines(e, 1, t + b * gap, d, (k, ms) => { // it glides from one shape into the next, and never goes dark
          const f = ms / 130, i = Math.floor(f), z = smooth(clamp((f - i) * 2.2 - 1.2)), grown = clamp(k * 7), fade = clamp((1 - k) * 3);
          return [[looks[i], 1 - z], [looks[i + 1], z]].flatMap(([set, a], q) => (a > 0.01 ? set.map((pts, j) => ({ pts: pts.slice(0, Math.max(2, Math.ceil(pts.length * grown))), w: (s) => w * (j ? 1.9 * (1 - s * 0.75) : 3.7) * u, a: a * fade, i: j + q * 9 })) : []));
        }, { back, gain: n > 2 ? 0.7 : 1, cover: n > 2 ? 0.8 : 0.55 });
        this.shine(e, { kind: 'flare', t: t + b * gap + d * 0.12, d: Math.max(d, 320), at: B, s: 7 + w * 5, alpha: (k) => 0.5 * swell(k, 0.2, 0.6), back }).sparks(B, e, { t: t + b * gap + d * 0.12, n: 14, v: [14, 52], d: 420 });
        if (snd) this.snd(snd, { t: t + b * gap, d: d * 0.8, p: pitch * rnd(0.9, 1.1), v: n > 2 ? 0.6 : 1 });
      }
      return this;
    },

    orb(e, o = {}) {
      this.note('orb', [e, o]);
      const L = el(e), { t = 0, s = 6, tr = 420, arc = 0, style = 'glow', from = 'Umouth', to = 'T', k = 'rock', trail = 22, spin = 0, wave = 0, grow = 0.6, ease = false, p: pitch = 1, snd = 'whoosh' } = o, A = this.at(from), B = this.at(to), u = this.u, id = L.id;
      const pos = (q) => { const m = ease ? easeIn(q) : q; return { x: lerp(A.x, B.x, m), y: lerp(A.y, B.y, m) - Math.sin(m * Math.PI) * arc * u + Math.sin(m * 9) * wave * u }; }, R = (q) => s * 0.62 * lerp(grow, 1, q);
      if (trail) this.parts(Array.from({ length: trail }, (_, i) => { const q = (i + 0.5) / trail, c = pos(q); return { t: t + q * tr, d: rnd(240, 460), x: c.x + rnd(-1, 1) * s * 0.25 * u, y: c.y + rnd(-1, 1) * s * 0.25 * u, vx: rnd(-3, 3) * u, vy: rnd(-3, 3) * u, g: L.g * u * 0.4, s0: s * 0.7 * u * L.size, s1: s * 0.15 * u, r: rnd(TAU), img: Fx.realBit(L) }; }), { add: L.add });
      if (style === 'solid') { const m = Fx.realBit(L, k); this.thing(m, t, tr, (q, ms) => ({ ...pos(q), s: s * u * lerp(grow, 1, q) * 1.5, r: m.p === 'cut' ? 0 : spin ? (ms / 1000) * spin : Math.atan2(B.y - A.y, B.x - A.x), a: 1, age: (ms / 1000) * (1 + Math.abs(spin) * 0.3) })); }
      else {
        const mat = style === 'dark' ? 1 : style === 'goo' ? 2 : BALL[id] ?? 0;
        this.shine(e, { t, d: tr, at: pos, s: (q) => R(q) * 3.6, alpha: mat === 1 || mat === 2 ? 0.2 : 0.5, back: true });
        if (FIERY.has(id) && mat !== 1) { const back = (q) => { const z = pos(Math.max(0, q - 0.16)), c = pos(q); return { x: lerp(c.x, z.x, 0.95), y: lerp(c.y, z.y, 0.95) }; }; this.body({ e: L.pal, t, d: tr, at: pos, to: back, r: R, r2: (q) => R(q) * 0.45, rough: 0.9, grain: 0.7, flow: [-2.2, -0.2], eat: 0.06 }).body({ e: L.pal, t, d: tr, at: pos, r: (q) => R(q) * 0.95, rough: 0.4, grain: 0.85, flow: [-0.8, 0], heat: 1.05, thick: 3 }); }
        else this.ball(e, t, tr, (q) => ({ ...pos(q), r: R(q) * u }), { mat, spin: 4 });
      }
      if (snd) this.snd(snd, { t, d: tr, p: pitch });
      return this.wait(t + tr);
    },

    wall(e, o = {}) {
      this.note('wall', [e, o]);
      const { t = 0, h = 26, d = 1100, p: pitch = 0.8, snd = el(e).snd, foam = e } = o, L = el(e), u = this.u, dir = this.U.dir, W = this.w, H = this.h, base = Math.max(this.T.foot, this.U.foot, H * 0.8) + 4 * u;
      const head = (k) => (dir > 0 ? lerp(-26 * u, W + 58 * u, k) : lerp(W + 26 * u, -58 * u, k)), tall = (k) => h * 1.12 * u * swell(k, 0.25, 0.2);
      this.pane('wave', e, t, d, () => this.all(), (k) => ({ uAt: [head(k), base, Math.max(tall(k), 1), dir], uMat: { i: LIQUID[L.id] ? 1 : 0 } }), { alpha: (k) => clamp(k * 6) * clamp((1 - k) * 5), cover: 1 });
      const pal = el(foam).pal; // spray from the crest
      this.parts(Array.from({ length: 90 }, () => { const q = rnd(0.05, 0.85), x = head(q) - dir * rnd(0, 0.5) * tall(q), y = base - tall(q) * rnd(0.75, 1.02); return { t: t + q * d, d: rnd(320, 620), x, y, vx: dir * rnd(10, 60) * u, vy: rnd(-34, 6) * u, g: 95 * u, s0: rnd(1.2, 3) * u, s1: 0.8 * u, r: 0, img: make(Math.random() < 0.7 ? (LIQUID[L.id] ? 'goo' : 'drop') : 'mist', pal) }; }));
      if (snd) this.snd(snd, { t, d, p: pitch, v: 1.2 });
      return this.wait(t + d * (dir > 0 ? 0.62 : 0.68));
    },

    pillar(e, o = {}) {
      this.note('pillar', [e, o]);
      const L = el(e), { t = 0, at = 'Tfoot', w = 9, h = 34, d = 800, n = 46, s = 3.4, k, p: pitch = 0.8, snd = L.snd, back } = o, p = this.at(at), u = this.u, id = L.id, up = (q) => h * easeOut(clamp(q * 4)), end = { x: p.x, y: p.y - h * u };
      if (id === 'water' || id === 'sea') { // a waterspout, and the splash at its foot
        this.twister(e, { t, at: p, w: w * 0.95, h: h * 1.1, d, n, s, snd: null, veil: 0.6 }).splash({ x: p.x, y: p.y - 2 * u }, e, { t, s: w / 9, d: Math.max(600, d * 0.8) }).shock({ e: L.pal, t, d: 620, at, r: w * 2.3, w: 2, flat: 0.26, back: true });
        return snd ? this.snd(snd, { t, d, p: pitch }) : this;
      }
      if (LIQUID[id] === 1) { // it is thick: it spurts, again and again
        for (let i = 0; i < 4; i++) this.splash({ x: p.x + rnd(-0.45, 0.45) * w * u, y: p.y - h * (0.1 + 0.17 * i) * u }, e, { t: t + i * d * 0.13, s: (w / 11) * (1 + i * 0.08), d: d * 0.62 });
        return snd ? this.snd(snd, { t, d, p: pitch }) : this;
      }
      if (id === 'lava') { // an eruption: a burning fountain, and molten rock thrown up from its foot
        this.body({ e: L.pal, t, d, at: { x: p.x, y: p.y - 2 * u }, to: (q) => ({ x: p.x, y: p.y - up(q) * u }), alpha: (q) => clamp((1 - q) * 4), r: (q) => w * 0.7 * Math.max(0.4 * clamp(q * 9), swell(q, 0.14, 0.45)), r2: (q) => w * 0.55 * Math.max(0.4 * clamp(q * 9), swell(q, 0.2, 0.45)), rough: 1.15, grain: 0.75, flow: [0, -2.6], eat: (q) => 0.1 + 0.4 * q * q, heat: 0.95, back });
        this.splash({ x: p.x, y: p.y - 2 * u }, e, { t, s: w / 10, d: d * 0.7 }).splash({ x: p.x, y: p.y - 3 * u }, e, { t: t + d * 0.22, s: w / 11, d: d * 0.7 }).shock({ e: L.pal, t, d: 620, at, r: w * 2.3, w: 2, flat: 0.26, back: true });
      } else if (id === 'light' || id === 'psy' || id === 'elec' || id === 'lime' || id === 'rainbow') this.beam(e, { t, d, w: w * 0.75, from: { x: p.x, y: p.y + 2 * u }, to: end, snd: null, style: id === 'elec' ? 'rough' : 'plain', grow: 0.25, soft: 0.6 });
      else if (FIERY.has(id) || id === 'gold') this.body({ e: L.pal, t, d, at: { x: p.x, y: p.y - 2 * u }, to: (q) => ({ x: p.x, y: p.y - up(q) * u }), alpha: (q) => clamp((1 - q) * 4), r: (q) => w * 0.78 * Math.max(0.4 * clamp(q * 9), swell(q, 0.14, 0.45)), r2: (q) => w * 0.5 * Math.max(0.4 * clamp(q * 9), swell(q, 0.2, 0.45)), rough: 1.05, grain: 0.6, flow: [0, -2.3], eat: (q) => 0.08 + 0.4 * q * q, floor: { x: p.x, y: p.y + 1.4 * u }, back }).shock({ e: L.pal, t, d: 620, at, r: w * 2.4, w: 2.4, flat: 0.26, back: true }).shine(e, { t, d, at, s: w * 3, flat: 0.42, alpha: (q) => 0.55 * swell(q, 0.2, 0.5), back: true });
      this.parts(Array.from({ length: Math.round(n * (id in LIQUID || FIERY.has(id) ? 0.8 : 1)) }, () => ({ t: t + rnd(d * 0.6), d: rnd(280, 480), x: p.x + rnd(-w, w) * 0.5 * u, y: p.y, vx: rnd(-9, 9) * u, vy: -h * u * rnd(1.8, 3), g: L.g > 20 ? 110 * u : 0, s0: s * u * L.size, s1: s * u * 0.7, r: L.lick ? 0 : rnd(TAU), vr: L.spin ? 6 : 0, img: Fx.realBit(L, k) })), { add: L.add && !k, back });
      if (DIRTY.has(id)) this.puffs({ kind: 'rock', e: L.pal, t, n: 26, from: at, area: [w, 1], spawn: d * 0.4, life: [500, 900], dir: -90, spread: 34, v: [h * 0.9, h * 2], g: [0, 95], size: [1.6, 1.3], gain: 0 });
      if (snd) this.snd(snd, { t, d, p: pitch });
      return this;
    },

    twister(e, o = {}) {
      this.note('twister', [e, o]);
      const L = el(e), { t = 0, at = 'Tfoot', w = 11, h = 30, d = 1100, n = 90, s = 2.8, k, p: pitch = 1, snd = L.snd, veil = 1 } = o, p = this.at(at), u = this.u, m = (q) => swell(q, 0.2, 0.25), W = w * 1.12 * u;
      for (const side of [-1, 1]) this.pane('whirl', e, t, d, [p.x, p.y - h * 0.5 * u, W * 1.35, h * 0.64 * u], (q) => ({ uAt: [p.x, p.y, W * (0.4 + 0.6 * m(q)), h * u * (0.35 + 0.65 * m(q))], uHalf: side, uMat: { i: WIND[L.id] ?? 0 } }), { alpha: (q) => m(q) * (side < 0 ? 1 : veil), back: side < 0 }); // veil: how much of its front there is
      const bits = (front) => Array.from({ length: Math.round(n / 2) }, () => { const a0 = rnd(TAU), v = rnd(2.2, 3.6), f0 = rnd(0.5); return { t: t + rnd(d * 0.6), d: rnd(380, 620), path: (q) => { const f = f0 + q * 0.6, a = a0 + q * v * 2.6, r = w * u * (0.35 + 0.8 * f); return (Math.sin(a) > 0) === front ? [p.x + Math.cos(a) * r, p.y - f * h * u + Math.sin(a) * r * 0.3] : [-999, 0]; }, s0: s * u * L.size, s1: s * u * L.size, r: L.lick ? 0 : rnd(TAU), vr: L.spin ? 8 : 0, img: Fx.realBit(L, k) }; });
      this.parts(bits(true), { add: L.add && !k }).parts(bits(false), { add: L.add && !k, back: true });
      if (!(L.id in LIQUID)) this.puffs({ kind: 'glow', e: DIRTY.has(L.id) || WIND[L.id] === 1 ? el('dust').pal : L.pal, t, n: 26, from: at, area: [w * 0.7, 1], spawn: d * 0.8, life: [300, 600], dir: -90, spread: 80, v: [6, 20], size: [3, 6], alpha: 0.25 });
      if (snd) this.snd(snd, { t, d, p: pitch });
      return this;
    },

    rings(at, e, o = {}) {
      this.note('rings', [at, e, o]);
      const { t = 0, n = 3, gap = 130, d = 620, r = 14, r0 = 1, w = 0.8, form = 'round', back, inward = false, snd, p: pitch = 1 } = o, p = this.at(at), u = this.u, L = el(e), size = (k) => lerp(r0, r, inward ? 1 - easeOut(k) : easeOut(k)) * u, a = (k) => (inward ? clamp(k * 3) * clamp((1 - k) * 4) : clamp((1 - k) * 1.6) * clamp(k * 9));
      for (let i = 0; i < n; i++) {
        if (form === 'round' || form === 'ring') { const flat = form === 'ring' ? 0.32 : 1, box = (k) => { const B = size(k) + w * 8 * u; return [p.x, p.y, B, B * flat]; }; for (const side of flat < 1 ? [1, -1] : [0]) this.pane('ring', L.multi ? around(L.pal[i % 4]) : blow(e), t + i * gap, d, box, (k) => ({ uAt: [p.x, p.y, size(k), w * 1.5 * u * (1 - k * 0.45)], uSq: flat, uRough: DIRTY.has(L.id) ? 1.2 : 0.35, uBand: 1.5, uHalf: side }), { alpha: (k) => a(k) * clamp((size(k) / u - 1) / (w * 5)), back: back || side < 0, gain: 1.1, cover: 0.5 }); continue; }
        const N = form === 'hex' ? 6 : form === 'star' ? 10 : 48, pts = [];
        for (let j = 0; j <= N; j++) { const c = (j / N) * TAU - Math.PI / 2; if (form === 'heart') { const h = (j / N) * TAU; pts.push([Math.sin(h) ** 3, -(13 * Math.cos(h) - 5 * Math.cos(2 * h) - 2 * Math.cos(3 * h) - Math.cos(4 * h)) / 16]); } else { const q = form === 'star' && j % 2 ? 0.45 : 1; pts.push([Math.cos(c) * q, Math.sin(c) * q]); } }
        const fine = pts.flatMap((q, j) => (j && N < 40 ? [1, 2, 3, 4, 5, 6].map((z) => [lerp(pts[j - 1][0], q[0], z / 6), lerp(pts[j - 1][1], q[1], z / 6)]) : [q]));
        this.lines(L.multi ? around(L.pal[i % 4]) : e, 0, t + i * gap, d, (k) => { const R = size(k); return { pts: fine.map(([x, y]) => [p.x + x * R, p.y + y * R]), w: w * 1.7 * u * (1 - k * 0.5), a: a(k) }; }, { back });
      }
      if (snd) this.snd(snd, { t, d: d + gap * n, p: pitch });
      return this;
    },

    waves(e, o = {}) {
      this.note('waves', [e, o]);
      const { t = 0, n = 5, gap = 110, tr = 420, r = 7, w = 0.8, from = 'Umouth', to = 'T', flat = 0.38, form = 'round', p: pitch = 1, snd = 'psy' } = o, A = this.at(from), B = this.at(to), L = el(e), u = this.u, ang = Math.atan2(B.y - A.y, B.x - A.x), co = Math.cos(ang), si = Math.sin(ang);
      const shape = form === 'arc' ? Array.from({ length: 17 }, (_, j) => { const a = lerp(-0.9, 0.9, j / 16); return [Math.cos(a) - 0.6, Math.sin(a)]; }) : form === 'zig' ? Array.from({ length: 13 }, (_, j) => [(j % 2 ? 1 : -1) * 0.18, (j - 6) / 6]) : Array.from({ length: 33 }, (_, j) => [Math.cos((j / 32) * TAU) * flat, Math.sin((j / 32) * TAU)]);
      for (let i = 0; i < n; i++) for (const far of form === 'round' ? [0, 1] : [0]) this.lines(L.multi ? around(L.pal[i % 4]) : blow(e), 0, t + i * gap, tr, (k) => { const X = lerp(A.x, B.x, k), Y = lerp(A.y, B.y, k), R = lerp(1.5, r, k) * u, P = form === 'round' ? shape.slice(far * 16, far * 16 + 17) : shape; return { pts: P.map(([x, y]) => [X + (x * co - y * si) * R, Y + (x * si + y * co) * R]), w: form === 'arc' ? (z) => w * 2.6 * u * (0.35 + 0.65 * Math.sin(z * Math.PI)) : w * 2.3 * u, a: clamp(k * 6) * clamp((1 - k) * 4) * (far ? 1 : 0.95) }; }, {});
      if (snd) this.snd(snd, { t, d: n * gap + tr * 0.6, p: pitch });
      return this;
    },

    slash(o = {}) {
      this.note('slash', [o]);
      const { t = 0, at = 'T', a = -40, n = 1, gap = 130, turn = 95, len = 20, w = 1.7, e = this.el, claw = 1, bow = 0.24, d = 300, p: pitch = 1, snd = 'slash', space = 3.6 } = o, p = this.at(at), u = this.u, flip = this.U.dir, D = d * 1.15;
      for (let i = 0; i < n; i++) {
        const A = (a + i * turn) * RAD, co = Math.cos(A), si = Math.sin(A);
        this.lines(e, 2, t + i * gap, D + claw * 22, (_, ms) => Array.from({ length: claw }, (_, j) => {
          const k = (ms - j * 22) / D; if (k <= 0 || k >= 1) return null; const head = easeOut(clamp(k * 2.4)), tail = easeIn(clamp((k - 0.24) / 0.76)), pts = [];
          for (let m = 0; m <= 22; m++) { const q = lerp(tail, head, m / 22), x = (q - 0.5) * len * u, y = -Math.sin(q * Math.PI) * bow * len * u + (bow * len * u) / 2 + (j - (claw - 1) / 2) * space * u; pts.push([p.x + (x * co - y * si) * flip, p.y + x * si + y * co]); }
          return { pts, i: j, w: (z) => Math.pow(Math.sin(clamp(z) * Math.PI), 0.8) * w * 2.5 * u * (0.55 + 0.45 * z), a: clamp((1 - k) * 3) };
        }).filter(Boolean), { cover: 0.6 });
        this.sparks({ x: p.x + co * len * 0.32 * u * flip, y: p.y + si * len * 0.32 * u }, e, { t: t + i * gap + d * 0.3, n: 12 + claw * 4, dir: A / RAD, spread: 26, v: [20, 80], d: 380, g: [0, 40], area: [len * 0.1, 1] });
        if (snd) this.snd(snd, { t: t + i * gap, p: pitch * (1 + i * 0.07) });
      }
      return this;
    },

    strike(k, o = {}) {
      this.note('strike', [k, o]);
      const { t = 0, a = 0, s = 11, e = this.el, dist = 13, tr = 150, stay = 230, at = 'T', turn = 0, tilt = 0, n = 1, gap = 110, spread = 0, p: pitch = 1, snd = 'whoosh' } = o, u = this.u, dir = this.U.dir, base = this.at(at), limb = LIMBS.has(k), m = Fx.solidBit(k, limb ? blow(e) : el(e).pal);
      for (let i = 0; i < n; i++) {
        const ang = a + (n > 1 && spread ? rnd(-spread, spread) : 0), p = { x: base.x + (n > 1 ? rnd(-3, 3) * u : 0), y: base.y + (n > 1 ? rnd(-4, 4) * u : 0) }, vx = -Math.cos(ang * RAD) * dir, vy = -Math.sin(ang * RAD);
        const pose = (ms, fade) => { const q = clamp(ms / tr), back = 1 - easeIn(q), over = ms > tr ? clamp((ms - tr) / stay) : 0, r = tilt * RAD + turn * RAD * back * dir * dir + (a > 45 ? 80 * RAD : a * RAD); return { x: p.x + vx * dist * u * back, y: p.y + vy * dist * u * back, s: s * u * (1.45 + over * 0.22), r: dir * r, st: dir, a: clamp(q * 3) * clamp((1 - over) * 2.2) * fade }; };
        this.thing(m, t + i * gap, tr + stay, (q, ms) => [0.16, 0.3, 0].map((f, j) => (j < 2 ? (ms < tr * 1.5 ? pose(Math.max(0, ms - f * tr * 1.2), 0.32 - j * 0.1) : null) : pose(ms, 1))).filter(Boolean), { mat: m.p === 'shape' ? (limb ? 1 : 0) : m.m, hot: 1 });
        if (snd) this.snd(snd, { t: t + i * gap, d: tr, p: pitch * rnd(0.95, 1.1), v: 0.6 });
      }
      return this.wait(t + tr);
    },

    jaws(e, o = {}) {
      this.note('jaws', [e, o]);
      const { t = 0, s = 17, tr = 200, stay = 260, k = 'jaw', p: pitch = 1, snap = 'hit' } = o, u = this.u, p = this.at('T'), L = el(e);
      if (k === 'jaw' || k === 'fangs') {
        const hot = { fire: 1, red: 0.6, elec: 0.85, ice: 0.7, psy: 0.7, ghost: 0.75 }[L.id] ?? 0.4;
        this.fangs({ e: L.pal, t, d: tr + stay + 160, s: s * 0.98, open: (_, ms) => (ms < tr ? 1.1 - 1.12 * easeIn(clamp(ms / tr)) : -0.02 + 0.04 * Math.exp(-(ms - tr) / 60) * Math.cos((ms - tr) / 22)), burn: (_, ms) => smooth(clamp((ms - tr - 90) / (stay + 60))), hot, alpha: (_, ms) => clamp(ms / 70) });
        this.sparks('T', e, { t: t + tr, n: 26, area: [s * 0.6, 0.6], v: [16, 62], d: 480 });
      } else for (const v of [1, -1]) this.thing(Fx.solidBit(k, L.pal), t, tr + stay, (_, ms) => { const m = clamp(ms / tr), over = clamp((ms - tr) / stay), z = s * u * 1.4; return { x: p.x, y: p.y - v * ((1 - easeIn(m)) * s * 0.75 * u + z * 0.13), s: z, r: v > 0 ? 0 : Math.PI, st: v > 0 ? 1 : -1, a: clamp(m * 3) * clamp((1 - over) * 2) }; }, { mat: 1 });
      this.snd(snap, { t: t + tr, p: pitch * 1.3 });
      return this.wait(t + tr);
    },

    whip(e, o = {}) {
      this.note('whip', [e, o]);
      const { t = 0, n = 1, gap = 170, w = 1.3, d = 330, from = 'U', p: pitch = 1, bend = 14, snd = 'slash' } = o, u = this.u, A = this.at(from), B = this.at('T'), dir = this.U.dir;
      for (let i = 0; i < n; i++) {
        this.lines(e, CORD[el(e).id] ?? 0, t + i * gap, d, (k) => { const reach = easeOut(clamp(k * 2.6)), side = (i % 2 ? 1 : -1) * bend * u * (1 - 1.7 * clamp(k * 2)), X = lerp(A.x, B.x, reach) + 4 * u * dir * reach, Y = lerp(A.y, B.y, reach), pts = []; for (let j = 0; j <= 36; j++) { const s = j / 36, q = 1 - s; pts.push([q ** 3 * A.x + 3 * q * q * s * lerp(A.x, X, 0.3) + 3 * q * s * s * lerp(A.x, X, 0.75) + s ** 3 * X, q ** 3 * A.y + 3 * q * q * s * (lerp(A.y, Y, 0.3) + side) + 3 * q * s * s * (lerp(A.y, Y, 0.75) + side * 1.2) + s ** 3 * Y + Math.sin(s * 14 - k * 9) * 0.5 * u * s]); } return { pts, w: (z) => w * 1.15 * u * (1 - 0.72 * z), wide: w * u, a: clamp((1 - k) * 3.5) }; });
        this.sparks('T', e, { t: t + i * gap + 120, n: 12, v: [14, 50], d: 360 });
        if (e === 'grass') this.parts(Array.from({ length: 7 }, () => { const q = rnd(0.3, 1), a = rnd(TAU); return { t: t + i * gap + 60 + rnd(90), d: rnd(400, 700), x: lerp(A.x, B.x, q), y: lerp(A.y, B.y, q), vx: Math.cos(a) * 9 * u, vy: Math.sin(a) * 9 * u, g: 16 * u, s0: 2.4 * u, s1: 1.6 * u, r: rnd(TAU), vr: rnd(-4, 4), img: Fx.realBit(el('grass'), 'leaf') }; }));
        if (snd) this.snd(snd, { t: t + i * gap + 90, p: pitch * 0.8 });
      }
      return this.wait(t + 130);
    },

    coil(e, o = {}) {
      this.note('coil', [e, o]);
      const { t = 0, n = 3, d = 900, w = 1.6, who = 'T', p: pitch = 1, snd = 'whoosh', r = 1 } = o, u = this.u, A = who === 'T' ? this.T : this.U, mat = CORD[el(e).id] ?? 0, fat = mat < 2 ? 2.2 : mat === 8 || mat === 6 ? 1.9 : 0.95;
      for (const front of [false, true]) this.lines(e, mat, t, d, (k) => { const m = 1.7 - 0.8 * easeOut(clamp(k * 2.6)) + 0.03 * Math.sin(k * 40); return Array.from({ length: n }, (_, i) => { const y = A.y + ((i + 0.5) / n - 0.5) * A.r * 1.5, tilt = i % 2 ? 0.16 : -0.16, pts = []; for (let j = 0; j <= 24; j++) { const a = (front ? 0 : Math.PI) + (j / 24) * Math.PI, x = Math.cos(a) * A.r * m * r, z = Math.sin(a) * A.r * 0.26 * m; pts.push([A.x + x * Math.cos(tilt) - z * Math.sin(tilt), y + x * Math.sin(tilt) + z * Math.cos(tilt)]); } return { pts, i, w: w * fat * u, a: clamp(k * 6) * clamp((1 - k) * 4) }; }); }, { back: !front });
      if (snd) this.snd(snd, { t, d: 300, p: pitch });
      return this;
    },

    // Cracks that run out from the foe over the ground of a scene.
    crater(e, { t = 0, d = 2000, w = 2, fork = 9, at = 'Tfoot', r = 1 } = {}) {
      const u = this.u, C = this.at(at), pal = el(e).pal, n = Math.round(fork * 1.3);
      const list = Array.from({ length: n }, (_, i) => { const a = ((i + rnd(0.2, 0.8)) / n) * TAU, R1 = rnd(30, 62) * r * u, pts = []; let b = a; for (let j = 0; j <= 9; j++) { const q = j / 9; if (j) b = a + rnd(-0.2, 0.2) * (1 - q * 0.4); pts.push([C.x + Math.cos(b) * R1 * q, C.y + 1.5 * u + Math.sin(b) * R1 * q * (Math.sin(b) < 0 ? 0.13 : 0.26)]); } return pts; });
      this.lines(e === 'lava' ? 'lava' : [shade(pal[3], -0.9), shade(pal[3], -0.1), shade(pal[3], -0.45), shade(pal[3], -0.7)], 4, t, d, (k, ms) => { const m = easeOut(clamp(ms / 420)), a = clamp((1 - k) * 5); return list.map((pts, i) => ({ pts: pts.slice(0, Math.max(2, Math.ceil(pts.length * m))), i, w: (z) => w * 1.3 * u * (1 - z) ** 0.8 + 0.05 * u, wide: w * u, a })); }, { back: true });
      return this.snd('quake', { t, d: d * 0.6 });
    },

    crack(e, o = {}) {
      this.note('crack', [e, o]);
      const { t = 0, d = 900, w = 1.6, all = false, fork = 5 } = o, u = this.u, wide = 0.05, A = all ? { x: this.w * -wide, y: this.T.foot + 2 * u } : { x: this.U.x + this.U.dir * 6 * u, y: Math.min(this.U.foot, this.h - 3 * u) }, B = all ? { x: this.w * (1 + wide), y: this.T.foot + 3 * u } : { x: this.T.x, y: this.T.foot };
      const line = (a, b, amp, N) => { const c = Array.from({ length: N + 1 }, (_, i) => [lerp(a[0], b[0], i / N) + (i && i < N ? rnd(-amp, amp) * u : 0), lerp(a[1], b[1], i / N) + (i && i < N ? rnd(-amp, amp) * 0.6 * u : 0)]); return c.flatMap((q, i) => (i ? [0.34, 0.67, 1].map((z) => [lerp(c[i - 1][0], q[0], z), lerp(c[i - 1][1], q[1], z)]) : [q])); };
      if (all && this.home && this.U !== this.home[0]) return this.crater(e, o);
      const main = line([A.x, A.y], [B.x, B.y], all ? 5 : 3, all ? 22 : 13), arms = Array.from({ length: fork }, () => { const i = Math.floor(rnd(main.length)), s = main[i]; return [i / main.length, line(s, [s[0] + rnd(-13, 13) * u, s[1] + rnd(-4, 5) * u], 1.5, 4)]; }), pal = el(e).pal;
      this.lines(e === 'lava' ? 'lava' : [shade(pal[3], -0.9), pal[2], shade(pal[3], -0.3), shade(pal[3], -0.6)], 4, t, d, (k) => { const m = clamp(k * 3.5), fade = clamp((1 - k) * 4), cut = (pts, z) => pts.slice(0, Math.max(2, Math.ceil(pts.length * z))); return [...arms.filter(([at]) => m > at).map(([at, pts], i) => ({ pts: cut(pts, clamp((m - at) * 3)), i, w: (z) => w * 1.7 * u * (1 - z * 0.85), a: fade })), { pts: cut(main, m), i: 9, w: (z) => (all ? w * 1.8 * u * (0.35 + 0.65 * Math.abs(Math.sin(z * 17 + 1))) * Math.min(1, z * 6 + 0.1, (1 - z) * 6 + 0.1) : w * 2.9 * u * (1 - 0.5 * z)), a: fade }]; }, { back: true });
      const P = main.filter((_, i) => i % 6 === 0).map(([x, y]) => ({ x, y })), three = [P[0], P[Math.floor(P.length / 2)], P[P.length - 1]];
      this.puffs({ kind: 'rock', e: el(e === 'lava' ? 'rock' : e).pal, t: t + 40, n: 34, from: three, pass: d * 0.28, area: [3, 1], spawn: d * 0.4, life: [360, 720], dir: -90, spread: 36, v: [16, 46], g: [0, 110], size: [1, 0.8], gain: e === 'lava' ? 1.4 : 0 }).puffs({ kind: 'glow', e: e === 'lava' ? 'lava' : 'dust', t: t + 40, n: 26, from: three, pass: d * 0.28, area: [3, 1], spawn: d * 0.5, life: [400, 700], dir: -90, spread: 50, v: [6, 18], size: [3, 6.5], alpha: 0.28 });
      this.snd('quake', { t, d: d * 0.8 });
      return this;
    },

    spikes(e, o = {}) {
      this.note('spikes', [e, o]);
      const { t = 0, at = 'Tfoot', n = 7, h = 15, w = 5, d = 850, spread = 11, gap = 35, lean = 0.5, p: pitch = 1, snd = el(e).snd, back = true, pal = el(e).pal, clear = 0 } = o, p = this.at(at), L = el(e), u = this.u, m = { p: 'spike', m: SPIKE[L.id] ?? 1, z: 1, cover: 1, pal, ci: -1 }; // clear: you see through those in the middle
      const list = Array.from({ length: n }, (_, i) => { const x = ((i + 0.5) / n - 0.5) * 2 * spread; return { x: p.x + x * u, y: p.y + rnd(0, 2) * u, h: h * u * rnd(0.6, 1.1) * (1 - Math.abs(x / spread) * 0.45), w: w * u * rnd(0.7, 1.1), r: (x / spread) * lean, t: i * gap, id: rnd(), v: Math.abs(x / spread) < 0.5 ? 1 - clear : 1 }; });
      const show = (set, behind) => set.length && this.thing(m, t, d, (k, ms) => set.map((s) => { const z = easeOut(clamp((ms - s.t) / 130)) * clamp((1 - k) * 5), H = s.h * z; return z > 0.01 ? { x: s.x + Math.sin(s.r) * H * 0.5, y: s.y - Math.cos(s.r) * H * 0.5, s: H, st: s.w / Math.max(H, 1) * (0.6 + 0.4 * z), r: s.r, a: clamp((1 - k) * 9) * (behind ? 1 : s.v), id: s.id } : null; }).filter(Boolean), { back: behind });
      show(list.filter((_, i) => !(i % 2) && back), true); show(list.filter((_, i) => i % 2 || !back), false);
      this.burst(at, e === 'ice' ? 'snow' : 'dust', { t, n: 14, sp: 16, s: 3, a: -90, arc: 180 }).puffs({ kind: e === 'ice' ? 'ember' : 'rock', e: L.pal, t, n: 30, from: at, area: [spread, 1], shape: 'line', spawn: n * gap, life: [340, 680], dir: -90, spread: 40, v: [16, 48], g: [0, 105], size: e === 'ice' ? [0.6, 0.3] : [1, 0.8], gain: e === 'ice' ? 1.6 : 0 });
      if (snd) this.snd(snd, { t, d: 380, p: pitch });
      return this;
    },

    shield(who, e, o = {}) {
      this.note('shield', [who, e, o]);
      const { t = 0, d = 950, style = 'dome', s = 1.45, p: pitch = 1, snd = 'chime' } = o, A = who === 'T' ? this.T : this.U, u = this.u, R = A.r * s, round = style === 'dome' || style === 'hex', X = A.x + (round ? 0 : A.dir * A.r * 0.9), kind = { dome: 0, hex: 1, wall: 2, mirror: 3 }[style] ?? 0, B = R * (round ? 1.12 : 1.22);
      this.pane('shield', L4(e), t, d, [X, A.y, B, B], (k) => ({ uKind: { i: kind }, uOpen: clamp(k * 5), uLean: A.dir * -0.22 }), { alpha: (k) => clamp((1 - k) * 4), cover: 0.85 });
      this.shine(e, { kind: 'glow', t, d, at: { x: X, y: A.y }, s: (R / u) * 1.7, alpha: (k) => 0.22 * swell(k, 0.2, 0.4), back: true });
      if (snd) this.snd(snd, { t, d: 500, p: pitch, v: 0.8 });
      return this;
    },

    icon(k, o = {}) {
      this.note('icon', [k, o]);
      const { t = 0, at = 'Ttop', s = 9, d = 800, e = this.el, move = 'pop', dx = 0, dy = 0, r = 0, a = 1, snd, p: pitch = 1, back } = o, p = this.at(at), u = this.u, dir = (typeof at === 'string' && at[0] === 'T' ? this.T : this.U).dir, m = { ...Fx.realBit(e === 'normal' ? { ...el(e), pal: BLOW } : el(e), k) }; if (m.k) m.z = 1.1;
      this.thing(m, t, d, (q, ms) => { const g = easeOut(clamp(q * 5)), over = q < 0.25 ? 1 + 0.16 * Math.sin(clamp(q * 4) * Math.PI) : 1, beat = move === 'beat' ? 1 + 0.18 * Math.abs(Math.sin(q * 9)) : 1; return { x: p.x + dx * u * dir, y: p.y + dy * u + (move === 'rise' ? -q * 11 * u : move === 'drop' ? -(1 - easeIn(clamp(q * 2))) * 16 * u : 0), s: (s * u * 1.45 * (move === 'zoom' ? lerp(0.4, 1.7, q) : g * over) * beat) / (m.p === 'shape' ? 1 : 1.1), r: r * RAD + (move === 'swing' ? Math.sin(q * 14) * 0.4 : move === 'spin' ? q * 9 : 0), a: a * clamp(q * 7) * clamp((1 - q) * 3.5), age: ms / 1000 }; }, { back, hot: 0.7 });
      if (snd) this.snd(snd, { t, d: Math.min(d, 600), p: pitch });
      return this;
    },

    hit(o = {}) {
      this.note('hit', [o]);
      if (this.result === 'miss') return this;
      this.contact ??= this.c + (o.t || 0);
      const { t = 0, s = 1, e = this.el, style = 'star', n = 14, at = 'T', p: pitch = 1, snd = style === 'heavy' ? 'thud' : 'hit', push = style === 'heavy' ? 2.6 : 1.5 } = o, p = this.at(at), u = this.u, L = el(e), c = DIRTY.has(L.id) || L.id === 'dark' ? 'light' : e;
      if (style !== 'soft') this.pane('impact', blow(c), t, 420, () => { const R = 15 * s * u; return [p.x, p.y, R, R]; }, (k) => ({ uK: k }), { cover: 0.6 }).shine(c, { t, d: 420, at: p, s: 11 * s, alpha: (k) => 0.24 * swell(k, 0.15, 0.7) });
      if (style === 'heavy') this.shock({ e: blow(c), t, d: 460, at: p, r: 18 * s, w: 1.1, trail: 1.2, alpha: 0.8 }).puffs({ kind: 'glow', e: 'dust', t, n: 14, from: at === 'T' ? 'Tfoot' : p, area: [4, 1], spawn: 60, life: [300, 560], dir: -90, spread: 95, v: [8, 26], drag: 3, size: [2.5, 5.5], alpha: 0.3 }).quake({ t, a: 1.1 * s, d: 340 });
      this.burst(at, e, { t, n: Math.round(n * 0.8), sp: 26 * s, s: 2.1 * s, d: 480, r: 5 * s }).sparks(p, c, { t, area: [4 * s, 4 * s], n: 16 + 10 * s, v: [20 * s, 80 * s], d: 440 });
      if (snd) this.snd(snd, { t, d: 250, p: pitch });
      return this.knock({ t, a: push * s });
    },

    boom(at, e, o = {}) {
      this.note('boom', [at, e, o]);
      if (at === 'T') this.contact ??= this.c + (o.t || 0);
      const { t = 0, s = 1, p: pitch = 1, smoke = 'smoke', n = 36, d = 900 } = o, L = el(e), id = L.id, p = this.at(at), u = this.u, pal = L4(e), D = Math.max(620, d * 0.85);
      if (smoke) this.puffs({ kind: 'smoke', e: smoke === 'smoke' ? 'smoke' : el(smoke).pal, t: t + 90, n: 26, from: p, area: [5 * s, 4 * s], spawn: 160, life: [d * 0.7, d], spread: 180, v: [8 * s, 26 * s], drag: 2.2, g: [0, -12], size: [4.5 * s, 9 * s], curl: 4, alpha: 0.55, gain: id === 'fire' || id === 'red' || id === 'lava' ? 0.9 : 0 });
      if (id in LIQUID) this.splash(p, e, { t, s, d: D });
      else if (DIRTY.has(id)) { this.puffs({ kind: 'smoke', e: el(id === 'rock' ? 'dust' : id).pal, t, n: 44, from: p, area: [4 * s, 3 * s], spawn: 60, life: [D * 0.6, D], spread: 180, v: [16 * s, 52 * s], drag: 2.8, size: [4 * s, 10 * s], curl: 4, alpha: 0.85, gain: 0 }).puffs({ kind: 'rock', e: el('rock').pal, t, n: 26 * s, from: p, area: [3, 3], spawn: 40, life: [420, 820], dir: -90, spread: 110, v: [26, 78], g: [0, 100], size: [1.5 * s, 1.2 * s], gain: 0 }); }
      else if (id === 'ice' || id === 'snow') this.puffs({ kind: 'smoke', e: ['#ffffff', '#eefaff', '#c4e8fb', '#7fb6dd'], t, n: 32, from: p, area: [3 * s, 3 * s], spawn: 60, life: [D * 0.6, D], spread: 180, v: [14 * s, 44 * s], drag: 2.8, size: [4 * s, 9 * s], curl: 3, alpha: 0.6, gain: 0 }).burst(p, 'ice', { t, n: 26, k: 'ice', sp: 44 * s, s: 5 * s, d: D });
      else if (id === 'dark' || id === 'ghost') this.ball(e, t, D * 0.7, (k) => ({ ...p, r: (3 + 11 * easeOut(k)) * s * u, a: clamp((1 - k) * 2.2) }), { mat: 1, spin: 5 }).body({ e: pal, t: t + 40, d: D, at: p, r: (k) => (4 + 13 * easeOut(k)) * s, rough: 1, grain: 0.7, eat: (k) => 0.15 + 0.7 * k * k, flow: [0, -0.8], alpha: (k) => clamp(k * 9) });
      else if (!FIERY.has(id) && id !== 'lava') this.ball(e, t, D * 0.6, (k) => ({ ...p, r: (3 + 9 * easeOut(k)) * s * u, a: 0.8 * clamp((1 - k) * 1.8) * clamp(k * 8) }), { spin: 5, cover: 0.6 }).pane('impact', pal, t, D * 0.8, [p.x, p.y, 26 * s * u, 26 * s * u], (k) => ({ uK: k }), { cover: 0.5 });
      else this.body({ e: pal, t, d: D, at: p, r: (k) => (3 + 11.5 * easeOut(clamp(k * 1.3))) * s, rough: 0.85, grain: 0.6, gain: 0.95, flow: [0, -0.7], eat: (k) => 0.04 + 0.85 * k * k, heat: (k) => 1 - 0.4 * k, cool: (k) => smooth(clamp((k - 0.45) / 0.6)), alpha: (k) => clamp(k * 12) });
      const hue = DIRTY.has(id) || id === 'dark' ? 'light' : e;
      this.shine(hue, { kind: 'flare', t, d: Math.max(620, D * 0.8), at: p, s: 27 * s, alpha: (k) => 0.4 * swell(k, 0.25, 0.7) }).shock({ e: L4(hue), t: t + 30, d: 560, at: p, r: 27 * s, w: 1.5, trail: 1, alpha: 0.8 }).sparks(p, hue, { t, n: 50 * Math.min(s, 1.6), v: [26 * s, 100 * s], d: D * 0.8, area: [2, 2], size: [0.6, 0.2] });
      if (typeof at === 'string') this.shock({ e: L4(hue), t: t + 60, d: 700, at: at[0] + 'foot', r: 30 * s, w: 3, flat: 0.26, back: true, alpha: 0.8 });
      if (!(id in LIQUID)) this.burst(at, e, { t, n: Math.round(n * 0.55), sp: 34 * s, s: 4.4 * s, d: d * 0.75, g: Math.min(L.g, 0), r: 2 });
      return this.quake({ t, a: 1.5 * s, d: 480 }).snd('boom', { t, d, p: pitch }).knock({ t, a: 3 * s });
    },
    // A lot of liquid that bursts: a crown of jets, drops and mist.
    splash(at, e, { t = 0, s = 1, d = 800 } = {}) {
      const p = this.at(at), u = this.u, L = el(e), mat = LIQUID[L.id] ?? 0, pad = 7 * s * u;
      if (mat === 2) this.body({ e: L.pal, t, d: d * 0.55, at: p, r: (k) => (3 + 5 * easeOut(k)) * s, rough: 1.2, grain: 0.9, flow: [0, -1.4], eat: (k) => 0.05 + 0.6 * k * k, heat: 0.95 });
      else this.ball(e, t, d * (mat ? 0.26 : 0.42), (k) => ({ ...p, r: (3 + (mat ? 4 : 8) * easeOut(k)) * s * u, a: clamp((1 - k) * 2.6) }), { mat: mat ? 2 : 3 });
      if (!mat) for (let i = 0; i < 9; i++) { const a = -90 + (i - 4) * 27 + rnd(-8, 8), l = rnd(15, 25) * s * u * (1 - Math.abs(i - 4) * 0.06), b = { x: p.x + Math.cos(a * RAD) * l, y: p.y + Math.sin(a * RAD) * l }, w = rnd(2, 3.4) * s * u; this.pane('liquid', e, t + rnd(60), d * 0.72, [(p.x + b.x) / 2, (p.y + b.y) / 2, Math.abs(b.x - p.x) / 2 + pad, Math.abs(b.y - p.y) / 2 + pad], (k) => ({ uAB: [p.x, p.y, b.x, b.y + 13 * k * k * s * u], uR: [w * 1.3 * (1 - k * 0.6), w * (1 - k * 0.5)], uHT: [clamp(k * 1.5 - 0.25), easeOut(clamp(k * 2.4))], uWob: [4, -6, 0.5 * u, 0], uMat: { i: 0 }, uRag: 1.5, uFast: 1.6 }), { alpha: (k) => clamp((1 - k) * 3) }); }
      this.parts(Array.from({ length: Math.round(46 * Math.min(s, 1.8)) }, () => { const a = rnd(-160, -20) * RAD, v = rnd(24, 74) * s * u; return { t: t + rnd(70), d: d * rnd(0.6, 1), x: p.x + rnd(-3, 3) * u, y: p.y + rnd(-3, 3) * u, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 120 * u, s0: rnd(1.6, 4) * s * u, s1: 1 * u, r: 0, img: make(mat ? 'goo' : 'drop', L.pal) }; }));
      if (mat) this.parts(Array.from({ length: Math.round((mat === 1 ? 34 : 14) * Math.min(s, 1.8)) }, (_, i) => { const a = rnd(TAU), v = rnd(8, 40) * s * u; return { t: t + rnd(50), d: d * rnd(0.7, 1), x: p.x + Math.cos(a) * 2 * s * u, y: p.y + Math.sin(a) * 2 * s * u, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 8 * s * u, g: 70 * u, drag: 1.6, s0: rnd(4, mat === 1 ? 11 : 6) * s * u, s1: rnd(2, 4) * s * u, r: 0, fo: 4, img: make('goo', L.pal) }; }));
      return this.puffs({ kind: 'glow', e: L.pal, t, n: 24, from: p, area: [4 * s, 4 * s], spawn: 100, life: [d * 0.5, d], spread: 180, v: [8, 30], drag: 2.4, size: [3 * s, 8 * s], alpha: 0.3 });
    },

    streaks(o = {}) {
      this.note('streaks', [o]);
      const { t = 0, d = 700, n = 26, a = 0, e = 'fly', back = true, len = 22, w = 0.35 } = o, u = this.u, W = this.w, H = this.h, dir = this.U.dir, m = { ...make('light', el(e).pal), z: 1 }, S = Math.hypot(W, H), A = a * RAD * dir, list = Array.from({ length: n }, () => ({ y: rnd(-0.6, 0.6), o: rnd(), v: rnd(1.4, 2.6), l: rnd(0.5, 1.4), ci: Math.floor(rnd(3)) }));
      return this.thing(m, t, d, (k, ms) => list.map((q) => { const x = (((q.o + (ms / 1000) * q.v) % 1) * (S + len * u) - S / 2 - (len * q.l * u) / 2) * -dir, y = q.y * S, z = w * 3.4 * u * q.l; return { x: W / 2 + x * Math.cos(A) - y * Math.sin(A), y: H / 2 + x * Math.sin(A) + y * Math.cos(A), s: z, st: (len * q.l * 1.5 * u) / z, r: A, a: 0.8 * swell(k), ci: q.ci }; }), { back });
    },

    sky(kind, o = {}) {
      this.note('sky', [kind, o]);
      const { t = 0, d = 1300, x = 0.5, s = 11 } = o, u = this.u, W = this.w, H = this.h;
      if (kind === 'clouds') return this.shade('#0c1024', { t, d, a: 0.5 }).pane('sky', 'night', t, d, [W / 2, H * 0.31, W / 2 + 2, H * 0.31 + 2], () => ({ uKind: { i: 0 }, uAt: [0, 0, 1] }), { alpha: (k) => 0.95 * swell(k, 0.25, 0.3), back: true });
      if (kind === 'moon') this.shade('#070b26', { t, d, a: 0.6 });
      const X = W * x, Y = 12 * u, R = s * u * (kind === 'sun' ? 0.62 : 0.55);
      return this.pane('sky', kind === 'sun' ? 'light' : 'moon', t, d, [X, Y, R * 6, R * 6], (k) => ({ uKind: { i: kind === 'sun' ? 1 : 2 }, uAt: [X, Y, R * (0.6 + 0.4 * swell(k, 0.3, 0.3))] }), { alpha: (k) => swell(k, 0.3, 0.3), back: true });
    },

    // ---------- scenes-z.js ----------
    wipe(e) { this.actStart = this.c; return this.curtain({ e: el(e === 'dark' || e === 'ghost' ? 'ghost' : e).pal }); },
    paint(d, { sky = ['#101028', '#282850'], ground, rays, stars = 0, land, clouds, hills, go = [0, 0], focus = [0.5, 0.45], over }) {
      const e = this.el, kind = land ?? { grass: 'grass', bug: 'grass', fairy: 'grass', water: 'water', poison: 'water', ice: 'ice', rock: 'stone', steel: 'stone', fire: 'lava', dragon: 'stone', dark: 'stone', ghost: 'stone', psy: 'stone' }[e] ?? 'earth', S = sky.length === 2 ? [sky[0], sky[0], sky[1]] : sky, dir = this.U.dir;
      const pal = [S[0], S[1], S[S.length - 1], shade(S[1], -0.45)], G = ground ? [ground[1][ground[1].length - 1], ground[1][0]] : ['#000000', '#000000'], rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
      const vals = () => ({ uG: { colors: G }, uKind: { i: ground ? ['', 'earth', 'grass', 'water', 'stone', 'ice', 'lava'].indexOf(kind) : 0 }, uHorizon: ground ? ground[0] : 1, uStars: stars ? clamp(stars / 60, 0.3, 1.4) : 0, uRays: rays ? 0.8 : 0, uRayC: rgb(rays ? el(rays).pal[1] : '#ffffff'), uClouds: clouds ?? (stars || rays ? 0.35 : 0.75), uHills: hills ?? (ground ? 1 : 0), uGo: [go[0] * dir, go[1]], uFocus: [dir < 0 ? 1 - focus[0] : focus[0], focus[1], 0] }), s = seed();
      this.pane('land', pal, 0, d + 30, this.all(), vals, { back: true, cover: 1, s });
      // over(ms): the ground from this height down (0 to 1) also covers the Pokémon, so they sink into it
      return over ? this.pane('land', pal, 0, d + 30, (k, ms) => { const y = over(ms) * this.h; return [this.w / 2, (y + this.h + 2) / 2, this.w / 2 + 2, (this.h + 2 - y) / 2]; }, vals, { cover: 1, s }) : this;
    },
    title({ t = 0, d = 1350, y = 0.79 } = {}) { return this.nameplate({ e: this.el === 'dark' ? 'ghost' : this.el, t, d, y }); },
    mass(e, { t = 0, d = 900, from = 'U', to = from, s0 = 2, s1 = 14, ease = smooth, dark = false } = {}) {
      this.note('mass', [e, t, d, s0, s1, dark]);
      const A = this.at(from), B = this.at(to), u = this.u, L = el(e), pos = (k) => { const m = ease(k); return { x: lerp(A.x, B.x, m), y: lerp(A.y, B.y, m) }; }, R = (k, ms) => lerp(s0, s1, ease(k)) * 0.72 * (1 + 0.03 * Math.sin(ms / 70)), a = (k) => clamp(k * 9) * clamp((1 - k) * 12);
      this.shine(e, { kind: 'rays', t, d, at: pos, s: (k, ms) => R(k, ms) * 4.2, alpha: (k) => 0.7 * a(k), back: true }).shine(e, { t, d, at: pos, s: (k, ms) => R(k, ms) * 3.2, alpha: (k) => 0.45 * a(k), back: true });
      if (FIERY.has(L.id) && !dark) return this.body({ e: L.pal, t, d, at: pos, r: R, rough: 0.36, grain: 0.85, flow: [0.35, -0.12], heat: 1.05, thick: 3, alpha: a });
      return this.ball(e, t, d, (k, ms) => ({ ...pos(k), r: R(k, ms) * u, a: a(k) }), { mat: dark ? 1 : BALL[L.id] ?? 0 });
    },
    boulder(k, e, { t = 0, build = 800, d = 1500, from, to, r = 12, n = 34 } = {}) {
      this.note('boulder', [k, e, t, build, d, r, n]);
      const u = this.u, m = Fx.solidBit(k, el(e).pal), list = Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = Math.sqrt(i / n) * r; return { x: Math.cos(a) * q, y: Math.sin(a) * q, a: rnd(TAU), far: rnd(30, 60), s: rnd(9, 14) * (1 - 0.3 * (q / r)), t: rnd(0.55), id: rnd(), q }; }).sort((a, b) => b.q - a.q);
      return this.thing(m, t, d, (_, ms) => { const b = clamp(ms / build), f = easeIn(clamp((ms - build) / Math.max(1, d - build))), X = lerp(from.x, to.x, f), Y = lerp(from.y, to.y, f) + Math.sin(ms / 60) * 0.25 * u; return list.map((p) => { const q = easeOut(clamp((b - p.t) / 0.42)); return q ? { x: X + (p.x + Math.cos(p.a) * p.far * (1 - q)) * u, y: Y + (p.y + Math.sin(p.a) * p.far * (1 - q)) * u, s: p.s * u, r: f * 0.5, a: clamp(q * 3), id: p.id, age: (1 - q) * 1.6 + f * 0.25 } : null; }).filter(Boolean); })
        .puffs({ kind: 'glow', e: 'dust', t: t + build * 0.2, n: 40, from, area: [r, r], spawn: build, life: [400, 800], v: [2, 10], size: [4, 8], alpha: 0.25 }).snd('rock', { t, d: 300 }).snd('rock', { t: t + 260, d: 300, p: 0.8 }).snd('quake', { t, d: build });
    },
    hands(e, { t = 0, d = 1700, n = 9, to = 'T' } = {}) {
      this.note('hands', [e, t, d, n]);
      const B = this.at(to), R = this.T.r, u = this.u, H = this.h, pal = el(e).pal, m = make('palm', [pal[1], pal[2], shade(pal[3], 0.08), '#05020c']), list = Array.from({ length: n }, (_, i) => { const s = (i + 0.5) / n - 0.5; return { x0: B.x + s * 74 * u, x1: B.x + s * 2.1 * R, y1: B.y + rnd(-0.7, 0.6) * R, t: rnd(0.22), b: rnd(-9, 9) * u, s, i }; });
      const arm = (p, k, ms) => { const g = easeOut(clamp((k - p.t) / 0.4)), y0 = H + 3 * u, x = lerp(p.x0, p.x1, g), y = lerp(y0, p.y1, g) + Math.sin(ms / 140 + p.i) * u; return { x, y, y0, mx: (p.x0 + x) / 2 + p.b, my: (y0 + y) / 2, a: 0.96 * clamp((1 - k) * 8) }; };
      for (const front of [false, true]) {
        const set = list.filter((p) => !!(p.i % 2) === front);
        this.lines(e, 8, t, d, (k, ms) => set.map((p) => { const A = arm(p, k, ms), pts = []; for (let j = 0; j <= 20; j++) { const s = j / 20, q = 1 - s; pts.push([q * q * p.x0 + 2 * q * s * A.mx + s * s * A.x + Math.sin(s * 6 + ms / 170 + p.i) * 0.7 * u, q * q * A.y0 + 2 * q * s * A.my + s * s * A.y]); } return { pts, i: p.i, w: (z) => (4.2 - 1.4 * z) * u, a: A.a }; }), { back: !front });
        this.thing(m, t, d, (k, ms) => set.map((p) => { const A = arm(p, k, ms); return { x: A.x, y: A.y - u, s: 11 * u, r: Math.atan2(A.y - A.my, A.x - A.mx) + Math.PI / 2, a: A.a }; }), { back: !front, mat: 1, hot: 0.9 });
      }
      return this.snd('ghost', { t, d, p: 0.6 });
    },
    // A cocoon. look(k, ms) gives { x, y, R: half as wide, r: how it leans, m: how much of it is wrapped, a }
    silk(t, d, look) {
      return this.lines(['#ffffff', '#f4f6ff', '#cfd6e6', '#6c7694'], 10, t, d, (k, ms) => { const p = look(k, ms), pts = [], N = 44, c = Math.cos(p.r || 0), s = Math.sin(p.r || 0); for (let i = 0; i <= N; i++) { const h = Math.cos((i / N) * Math.PI) * 1.22 * p.R; pts.push([p.x - h * s, p.y + h * c]); } return { pts, w: (z) => 0.02 + p.R * 0.98 * Math.sin(z * Math.PI) ** 0.85 * Math.sqrt(clamp(((p.m ?? 1) * 1.15 - z) * 8)), wide: p.R, a: p.a ?? 1 }; });
    },
    cocoon({ t = 0, d = 1700 } = {}) {
      this.note('cocoon', [t, d]);
      const { x, y, r } = this.T, R = r * 1.22;
      return this.silk(t, d, (k, ms) => ({ x, y, R, m: clamp(k * 1.7), a: clamp((1 - k) * 12) })).lines('silk', 6, t, d, (k) => [0, 1, 2].map((i) => ({ pts: Array.from({ length: 12 }, (_, j) => [x + lerp(-1, 1, j / 11) * R * 0.95, y + (i - 1) * R * 0.6 + Math.sin(j * 0.5 + i) * R * 0.2]), i, w: R * 0.36, a: 0.6 * clamp(k * 3 - i * 0.5) * clamp((1 - k) * 12) })), {});
    },
    hole({ t = 0, d = 2000, at = 'mid', s = 15 } = {}) {
      this.note('hole', [t, d, s]);
      const p = this.at(at), u = this.u, R = (k) => easeOut(clamp(k * 1.8)) * clamp((1 - k) * 9) * s * u;
      return this.pane('hole', 'dark', t, d, (k) => [p.x, p.y, R(k) * 4.2, R(k) * 4.2], (k) => (R(k) > 1 ? { uAt: [p.x, p.y, R(k)] } : null), { back: true }).snd('warp', { t, d, p: 0.4 }).snd('quake', { t, d, p: 0.6, v: 0.6 });
    },
    serpent(e, pts, { t = 0, d = 1500, s = 9, n = 26 } = {}) {
      this.note('serpent', [e, pts, t, d, s]);
      const L = el(e), u = this.u, P = pts.map(([x, y]) => this.pt(x, y)), head = make('drake', L.pal), wing = make('dwing', L.pal), N = 46;
      const pos = (q) => { q = clamp(q) * (P.length - 1); const i = Math.min(Math.floor(q), P.length - 2), a = P[Math.max(0, i - 1)], b = P[i], z = P[i + 1], y2 = P[Math.min(P.length - 1, i + 2)], f = q - i, cr = (w, x, y, v) => 0.5 * (2 * x + (y - w) * f + (2 * w - 5 * x + 4 * y - v) * f * f + (3 * x - w - 3 * y + v) * f ** 3); return [cr(a.x, b.x, z.x, y2.x), cr(a.y, b.y, z.y, y2.y)]; };
      const a = (k) => clamp(k * 8) * clamp((1 - k) * 8), long = n * 0.016, at = (k, ms, j) => { const q = k * 1.05 - long * (1 - j / N), c = pos(Math.max(q, 0)); return [c[0], c[1] + Math.sin(ms / 90 - (1 - j / N) * n * 0.6) * u]; };
      this.lines(e, 0, t, d, (k, ms) => ({ pts: Array.from({ length: N + 1 }, (_, j) => at(k, ms, j)), w: (z) => s * u * 1.5 * (0.15 + 0.85 * z), a: a(k) * 0.8 }), { gain: 0.75 }).lines(e, 7, t, d, (k, ms) => ({ pts: Array.from({ length: N + 1 }, (_, j) => at(k, ms, j)), w: (z) => s * u * 0.52 * Math.pow(z, 0.6), wide: s * u * 0.45, a: a(k) }));
      const face = (k, ms) => { const [x, y] = at(k, ms, N), [x0, y0] = at(k, ms, N - 4), r = Math.atan2(y - y0, x - x0), up = Math.cos(r) < 0; return { x, y, r, up }; };
      this.thing(wing, t, d, (k, ms) => { const f = face(k, ms), [x, y] = at(k, ms, N - 9), v = f.up ? -1 : 1, flap = Math.sin(ms / 110) * 0.3; return [0, 1].map((i) => ({ x: x - Math.cos(f.r) * s * 0.5 * u + Math.sin(f.r) * v * s * (0.75 + i * 0.1) * u, y: y - Math.sin(f.r) * s * 0.5 * u - Math.cos(f.r) * v * s * (0.75 + i * 0.1) * u, s: s * 2.1 * u, r: v > 0 ? f.r + 0.35 + flap + i * 0.3 : f.r + Math.PI - 0.35 - flap - i * 0.3, st: v > 0 ? -1 : 1, a: a(k) * (i ? 0.6 : 0.95) })); }, { mat: 1 });
      this.thing(head, t, d, (k, ms) => { const f = face(k, ms); return { x: f.x, y: f.y, s: s * 2.3 * u, r: f.up ? f.r + Math.PI : f.r, st: f.up ? -1 : 1, a: a(k) }; }, { mat: 1, hot: 1 });
      return this.parts(Array.from({ length: 60 }, () => { const q = rnd(), [x, y] = pos(q); return { t: t + (q / 1.05) * d, d: rnd(300, 600), x: x + rnd(-2, 2) * u, y: y + rnd(-2, 2) * u, vx: rnd(-8, 8) * u, vy: rnd(-8, 8) * u, g: -8 * u, s0: s * 0.26 * u, s1: 0.4 * u, r: 0, img: Fx.realBit(L) }; }), { add: true }).snd('roar', { t, d: d * 0.6, p: 0.6 });
    },
    glass(e, { t = 0, d = 1500, cracks = 0.55, n = 7 } = {}) {
      this.note('glass', [e, t, d, cracks, n]);
      const p = this.at('T'); return this.pane('glass', e, t, d, this.all(), (k) => ({ uAt: [p.x, p.y, 0], uK: clamp((k - cracks) / 0.3) }), { alpha: (k) => clamp((1 - k) * 9) * clamp(k * 5) });
    },
    spear(e, { t = 0, d = 420, from = 'U', to = 'T', len = 34, w = 2.6, hold = false } = {}) {
      this.note('spear', [e, t, d, len, w, hold]);
      const A = this.at(from), B = this.at(to), u = this.u, ang = Math.atan2(B.y - A.y, B.x - A.x), co = Math.cos(ang), si = Math.sin(ang), at = (k) => { const m = hold ? 0 : easeIn(k); return [lerp(A.x, B.x, m), lerp(A.y, B.y, m), len * u * (hold ? easeOut(clamp(k * 1.4)) : 1)]; }, a = (k) => clamp((1 - k) * 14) * clamp(k * 9), S = Math.hypot(this.w, this.h);
      this.pane('beam', e, t, d, () => this.all(), (k) => { const [x, y, l] = at(k), X = x - co * S, Y = y - si * S; return { uAB: [X, Y, x + co * S, y + si * S], uSpan: [S - l * 0.5, S + l * 0.2], uW: w * 0.8 * u, uBow: 0, uStyle: { i: 3 }, uMat: { i: 0 }, uHue: { colors: ['#ffffff', '#ffffff', '#ffffff', '#ffffff'] } }; }, { alpha: a, cover: 0.7 });
      return this.lines(e, 0, t, d, (k, ms) => { const [x, y, l] = at(k), pts = (q0, q1) => Array.from({ length: 13 }, (_, j) => { const q = lerp(q0, q1, j / 12) * l; return [x + co * q, y + si * q]; }); return [{ pts: pts(0.14, 0.62), w: (z) => w * 4.6 * u * (z < 0.25 ? z * 4 : (1 - z) / 0.75), a: a(k) }, { pts: pts(0.16, 0.6), w: (z) => w * 2.6 * u * (z < 0.25 ? z * 4 : (1 - z) / 0.75), a: a(k), i: 2 }]; }, { gain: 1.2 }).shine(e, { t, d, kind: 'flare', at: (k) => { const [x, y, l] = at(k); return { x: x + co * l * 0.3, y: y + si * l * 0.3 }; }, s: w * 9, alpha: (k) => 0.5 * a(k) });
    },
    tunnel(e, { t = 0, d = 900, n = 60 } = {}) { this.note('tunnel', [e, t, d, n]); return this.pane('rush', e, t, d, this.all(), () => ({ uFocus: [this.w / 2, this.h * 0.45, 0] }), { alpha: (k) => swell(k) * clamp(n / 60, 0.6, 1.2), back: true }); },
    hope(e, o) { return this.pane('aurora', e, o.t || 0, o.d, this.all(), () => ({ uHue: { colors: o.colors } }), { alpha: (k) => swell(k, 0.25, 0.3) * (o.a ?? 0.8), back: true }); },
  };
  // The colors of an element. All colors together shine white here.
  function L4(e) { const L = Array.isArray(e) ? null : el(e); return L ? (L.multi ? PAL.light : L.pal) : e; }

  // With the graphics card, the tools above take the place of the simple ones.
  const simple = {};
  for (const [name, tool] of Object.entries(rich)) {
    simple[name] = old[name]; if (!simple[name]) { old[name] = tool; continue; }
    old[name] = function (...a) { return (Fx.deep ? tool : simple[name]).apply(this, a); };
  }
})();
