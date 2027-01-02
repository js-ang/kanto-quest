// What each form shows of itself when it appears, in the scenes of forms.js: Mega forms by PokeAPI id (with the colors of
// their Mega Stone: glass, wide twist, thin twist, from the official art), Tera types, and Gigantamax forms.
// A power is (f, T, N): the show, when it starts (ms into the shot) and the Pokémon in its new look. The last bit of a Mega
// form has to be gone 1950 ms after T, that of a Gigantamax form 1550 ms after it.

Fx.POWERS = (() => {
  const { clamp, lerp, smooth, swell, easeOut, rnd, TAU } = Fx, RAD = Math.PI / 180, bit = (e, k) => Fx.realBit(Array.isArray(e) ? { id: 'own', pal: e } : Fx.el(e), k);
  const pal = (e) => (Array.isArray(e) ? e : Fx.el(e).pal), at = (N) => ({ x: N.x, y: N.foot }), wide = (f, N) => N.w / f.u, high = (f, N) => N.h / f.u;

  // ---------- Pieces ----------
  // Light behind the Pokémon, or on the ground (flat < 1).
  const halo = (f, t, P, e, s, { d = 1700, a = 0.5, flat = 1, kind = 'glow' } = {}) => f.light({ kind, e: pal(e), t, d, at: P, s, flat, alpha: (k) => a * swell(k, 0.2, 0.35), back: true });
  // Flames or smoke that rise around its feet.
  const fount = (f, t, P, e, w, { n = 110, kind = 'flame', v = [10, 32], size = [4.6, 1.2], a = 0.9, d = 1250, life = [340, 640], front = 0.4 } = {}) => {
    const o = { kind, gain: kind === 'smoke' ? 0 : 1, e: pal(e), t, spawn: d, dir: -90, spread: 14, v, g: [0, -26], curl: 5, alpha: a };
    f.puffs({ ...o, n, from: P, area: [w, 2], shape: 'ring', life, size, back: true }); if (front) f.puffs({ ...o, n: Math.round(n * front), from: { x: P.x, y: P.y + f.u }, area: [w * 1.1, 1.5], shape: 'line', life: life.map((x) => x * 0.75), size: size.map((x) => x * 0.75) }); return f;
  };
  // Sparks that rise.
  const motes = (f, t, P, e, w, { n = 110, v = [12, 44], d = 1100, size = [0.55, 0.2], back = false } = {}) => f.puffs({ kind: 'ember', e: pal(e), t, n, from: P, area: [w, 4], spawn: d, life: [420, 800], dir: -90, spread: 24, v, g: [0, -8], size, stretch: 0.02, curl: 10, gain: 2.1, back });
  // Things that circle the Pokémon, climbing.
  const swarm = (f, t, N, e, k, { n = 26, d = 1500, turns = 1.3, r = 0.68, s = 4, flat = 0.3, rise = 0.5, y0 = 0.25 } = {}) => {
    const R = r * N.w, set = Array.from({ length: n }, (_, i) => { const a0 = (i / n) * TAU + rnd(0.3), h = N.foot - N.h * lerp(y0 - 0.2, y0 + 0.45, rnd()), q0 = rnd(0.85, 1.2), up = rise * N.h * rnd(0.6, 1.2), sz = s * f.u * rnd(0.7, 1.25); return { t: t + rnd(280), d: d * rnd(0.8, 1), a0, h, q0, up, s0: sz, s1: sz * 0.8, r: rnd(TAU), vr: rnd(-3, 3), fi: 6, fo: 3, img: bit(e, k) }; });
    for (const front of [true, false]) f.parts(set.map((p) => ({ ...p, path: (q) => { const a = p.a0 + q * turns * TAU * f.home[0].dir; return Math.sin(a) > 0 === front ? [N.x + Math.cos(a) * R * p.q0, p.h - q * p.up + Math.sin(a) * R * flat * p.q0] : [-999, -999]; } })), { back: !front });
    return f;
  };
  // Things that fall (or, with vy < 0, rise) all over the scene. share: how many of them are in front.
  const rain = (f, t, e, k, { n = 40, d = 1700, vy = 26, vx = 0, s = 3.4, sway = 2, share = 0.35, spin = 2, r = null } = {}) => {
    const list = Array.from({ length: n }, () => { const len = rnd(900, 1300), x = rnd(-0.05, 1.05) * f.w, y = vy > 0 ? rnd(-0.15, 0.55) * f.h : rnd(0.5, 1.1) * f.h, ph = rnd(TAU), sz = s * f.u * rnd(0.6, 1.3), v = rnd(0.8, 1.25) * f.u; return { t: t + rnd(Math.max(d - len, 1)), d: Math.min(len, d), path: (q) => [x + Math.sin(ph + q * 5) * sway * f.u + vx * v * q, y + vy * v * q * (len / 1000)], s0: sz, s1: sz, r: r ?? rnd(TAU), vr: rnd(-spin, spin), fi: 6, fo: 4, img: bit(e, k) }; });
    const m = Math.round(n * share); return f.parts(list.slice(0, m)).parts(list.slice(m), { back: true });
  };
  // Things that fly out of a place.
  const fling = (f, t, P, e, k, { n = 26, v = [24, 70], a = -90, arc = 150, g = 60, d = [600, 1100], s = 3.2, area = [4, 3], drag = 1, spin = 6, back = false, over = 90 } = {}) => f.parts(Array.from({ length: n }, () => { const dir = (a + rnd(-arc / 2, arc / 2)) * RAD, V = rnd(...v) * f.u, sz = s * f.u * rnd(0.7, 1.3); return { t: t + rnd(over), d: rnd(...d), x: P.x + rnd(-area[0], area[0]) * f.u, y: P.y + rnd(-area[1], area[1]) * f.u, vx: Math.cos(dir) * V, vy: Math.sin(dir) * V, g: g * f.u, drag, s0: sz, s1: sz * 0.7, r: rnd(TAU), vr: rnd(-spin, spin), fo: 3, img: bit(e, k) }; }), { back });
  // Vines that grow out of the ground on both sides and curl at their ends. h, reach: units.
  const vines = (f, t, P, { n = 6, h = 34, reach = 22, w = 1.5, d = 1700, from = 10, back = true } = {}) => {
    const u = f.u, list = Array.from({ length: n }, (_, i) => { const s = i % 2 ? 1 : -1, q = (Math.floor(i / 2) + 1) / Math.ceil(n / 2), x0 = P.x + s * (from + q * reach * 0.35) * u, H = h * rnd(0.75, 1.1) * (1.15 - 0.4 * q) * u, R = reach * q * u, ph = rnd(TAU); return { s, x0, H, R, ph, w: w * rnd(0.8, 1.2), t: i * 45 }; });
    return f.lines('grass', 3, t, d, (k, ms) => list.map((v, i) => { const m = easeOut(clamp((ms - v.t) / 620)) * (1 - smooth(clamp((k - 0.86) / 0.14))), pts = []; for (let j = 0; j <= 30; j++) { const z = (j / 30) * m, c = Math.max(0, z - 0.72) / 0.28, a = c * 4.6, r = 4.5 * u * c * (1 - c * 0.45); pts.push([v.x0 + v.s * (Math.min(z, 0.72) * v.R * 1.1 + Math.sin(a) * r) + Math.sin(ms / 260 + v.ph + z * 4) * u * z * 1.3, P.y + 1.5 * u - Math.sin(Math.min(z, 0.72) * 2.1) * v.H + (1 - Math.cos(a)) * r]); } return { pts, i, w: (q) => v.w * u * (1.25 - q), wide: v.w * u, a: m > 0.04 ? 1 : 0 }; }), { back }).snd('slash', { t, p: 0.7, v: 0.6 });
  };
  // Lightning from the sky to the ground beside the Pokémon.
  const strike = (f, t, P, xs, { e = 'elec', gap = 260, w = 1.1, d = 520, back = true } = {}) => { xs.forEach((x, i) => f.bolt({ x: P.x + x * 0.8 * f.u, y: -4 * f.u }, { x: P.x + x * f.u, y: P.y - 1 * f.u }, { t: t + i * gap, e, w, d, jag: 7, back, p: rnd(0.8, 1.1) }).shock({ e: pal(e), t: t + i * gap + 60, d: 520, at: { x: P.x + x * f.u, y: P.y }, r: 16, w: 1.6, flat: 0.26, back: true })); return f; };
  // A jet of water that shoots up, and falls down again as drops and mist. h, w: units; lean: how far its top is to the side.
  const geyser = (f, t, P, { e = 'water', h = 38, w = 3.2, lean = 0, d = 1450, back = true } = {}) => {
    const u = f.u, L = pal(e), FOAM = ['#ffffff', '#eef9ff', L[1], L[2]], up = Math.sqrt(2 * 100 * h), a = Math.atan2(lean, h) / RAD, pad = w * 2.6 * u, rise = (up / 100) * 1000, on = Math.max(d - rise * 1.15, 260);
    const spray = (o) => f.puffs({ kind: 'ember', e: ['#ffffff', L[0], L[1], L[2]], t, from: P, area: [w * 0.45, 1], spawn: on, dir: -90 + a * f.home[0].dir, g: [0, 100], stretch: 0.017, gain: 1.15, cover: 0.85, back, ...o });
    f.pane('liquid', e, t, d, [P.x + (lean / 2) * u, P.y - (h / 2) * u, Math.abs(lean / 2) * u + pad, (h / 2) * u + pad], (k, ms) => { const m = easeOut(clamp(ms / (rise * 0.95))) * (1 - smooth(clamp((ms - on) / (d - on)))), H = Math.max(h * 0.8 * m, 0.5); return { uAB: [P.x, P.y + 2 * u, P.x + ((lean * H) / h) * u, P.y - H * u], uR: [w * 0.72 * u, w * 0.16 * u], uHT: [0, 1], uWob: [4, -9, 0.5 * u, 0], uMat: { i: 0 }, uRag: 1.3, uFast: 2.4 }; }, { alpha: (k, ms) => 0.6 * clamp(ms / 120) * clamp((on + 80 - ms) / 260), back });
    spray({ n: 230, life: [rise * 1.1, rise * 1.7], spread: 5, v: [up * 0.72, up * 1.04], size: [1.05, 0.5] }); spray({ n: 130, life: [rise * 0.8, rise * 1.5], spread: 15, v: [up * 0.45, up * 0.85], size: [0.75, 0.35] });
    f.puffs({ kind: 'smoke', gain: 0, e: FOAM, t, n: 46, from: P, area: [w * 0.4, 1], spawn: on, life: [rise * 0.9, rise * 1.35], dir: -90 + a * f.home[0].dir, spread: 6, v: [up * 0.6, up * 0.98], g: [0, 92], size: [w * 0.5, w * 1.7], alpha: 0.42, back });
    return f.puffs({ kind: 'smoke', gain: 0, e: FOAM, t, n: 26, from: P, area: [w * 1.3, 1], shape: 'line', spawn: on, life: [320, 560], dir: -90, spread: 80, v: [6, 22], g: [0, 30], size: [2, 5], alpha: 0.45, back }).shock({ e: L, t, d: 640, at: P, r: w * 5, w: 1.6, flat: 0.26, back: true });
  };
  // Rings of light or water that close around it, one above the other.
  const hoops = (f, t, N, e, { n = 3, w = [0.8, 1.9], r = 0.62, gap = 130, d = 1200, run = 620, turns = 1.5, gain = 1.05 } = {}) => { const R = (r * N.w) / f.u, H = N.h / f.u; for (let i = 0; i < n; i++) f.wound({ e: pal(e), t: t + i * gap, d, run, coil: { at: at(N), r: R * 1.08, r2: R * 0.86, y0: 0, y1: -H * 0.92, turns, a: i * (360 / n) }, w, gain }); return f; };
  // Dust and stones thrown up where it stands.
  const stomp = (f, t, P, w, { n = 40, e = 'rock', dust = 'sand' } = {}) => f.shock({ e: pal(dust), t, d: 900, at: P, r: w * 1.9, w: 3.4, flat: 0.22, rough: 1, back: true }).puffs({ kind: 'smoke', gain: 0, e: pal(dust), t, n: 44, from: P, area: [w, 1.5], shape: 'line', spawn: 240, life: [600, 1150], dir: -90, spread: 86, v: [10, 40], drag: 2, size: [4, 10], curl: 4, alpha: 0.55, back: true }).puffs({ kind: 'rock', e: pal(e), t, n, from: P, area: [w, 1], shape: 'line', spawn: 160, life: [600, 1000], dir: -90, spread: 50, v: [24, 78], g: [0, 95], size: [1.4, 1], gain: 0.4 }).snd('quake', { t, d: 700, v: 0.8 });
  // Balls of an element that circle it.
  const orbs = (f, t, N, e, { n = 4, r = 0.72, s = 2.6, d = 1600, turns = 1.1, y = 0.5, flat = 0.3 } = {}) => { const dir = f.home[0].dir; for (let i = 0; i < n; i++) for (const front of [true, false]) f.ball(e, t, d, (k, ms) => { const a = (i / n) * TAU + k * turns * TAU * dir; return Math.sin(a) > 0 === front ? { x: N.x + Math.cos(a) * N.w * r, y: N.foot - N.h * y + Math.sin(a) * N.w * r * flat, r: s * f.u * (0.85 + 0.2 * Math.sin(a)) * smooth(clamp(ms / 260)), a: clamp((1 - k) * 6) } : null; }, { back: !front }); return f; };

  // What Latias and Latios share: down that glitters like glass, and the power of the mind.
  const sky2 = (f, T, N, e, k, ring) => { const C = { x: N.x, y: N.y }; swarm(f, T + 100, N, ['#ffffff', '#f4f4ff', '#c8ccf4', '#8c88cc'], 'feather', { n: 20, s: 4.4, r: 0.78, turns: 1.6 }); swarm(f, T + 200, N, e, k, { n: 12, s: 3.2, r: 0.64 }); f.rings(C, ring, { t: T + 60, n: 4, gap: 340, d: 820, r: 48, w: 0.8, back: true }); motes(f, T, at(N), e, wide(f, N) * 0.8, { n: 140 }); halo(f, T, C, e, 44).snd('wind', { t: T, d: 1600, p: 1.2 }).snd('chime', { t: T + 160, p: 1.1 }).snd('psy', { t: T + 200, d: 1200, p: 1.1, v: 0.6 }); };

  // ---------- Mega Evolution ----------
  const M = {
    10033: { stone: ['#5ab4ca', '#177a72', '#f54ea2'], power(f, T, N) { // Venusaur: its flower opens, and vines
      const G = at(N), W = wide(f, N);
      vines(f, T + 60, G, { from: W * 0.42, h: high(f, N) * 0.95, reach: 18 }); swarm(f, T + 120, N, 'petal', 'petal', { n: 30, s: 4.6, r: 0.72 }); swarm(f, T + 200, N, 'grass', 'leaf', { n: 14, s: 3.8, r: 0.6 });
      motes(f, T, G, 'lime', W * 0.7); halo(f, T, G, 'grass', 40, { flat: 0.4 });
    } },
    10034: { stone: ['#5cb4ea', '#1c1a22', '#5ad4ff'], power(f, T, N) { // Charizard X: blue flames from both corners of its mouth, and it stands in them
      const jaw = { x: N.x + N.dir * N.w * 0.4, y: N.top + N.h * 0.36 }, G = at(N), W = wide(f, N);
      for (const a of [-120, -40]) f.puffs({ e: 'bluefire', t: T + 330, n: 60, from: jaw, area: [0.7, 0.5], spawn: 1150, life: [200, 360], dir: a, spread: 9, v: [16, 34], g: [0, -46], size: [2.6, 0.6], curl: 3 });
      fount(f, T + 60, G, 'bluefire', W * 0.55); motes(f, T + 40, G, 'bluefire', W * 0.7, { n: 130 }); halo(f, T, G, 'bluefire', 40, { flat: 0.4 }).snd('fire', { t: T + 300, d: 1300, p: 0.9 });
    } },
    10035: { stone: ['#f68848', '#ea1a2c', '#f2ee2a'], power(f, T, N) { // Charizard Y: the sun comes out, and fire winds around it
      const G = at(N), W = wide(f, N), S = f.pt(0.84, 0.14);
      f.light({ kind: 'flare', e: pal('light'), t: T + 60, d: 1800, at: S, s: 30, alpha: (k) => 0.65 * swell(k, 0.3, 0.25), back: true }).light({ kind: 'rays', e: pal('fire'), t: T + 60, d: 1800, at: S, s: 62, alpha: (k) => 0.55 * swell(k, 0.3, 0.25), back: true });
      hoops(f, T + 80, N, 'fire', { n: 3, w: [1.4, 3] }); fount(f, T + 60, G, 'fire', W * 0.55); motes(f, T + 40, G, 'fire', W * 0.7, { n: 140 }); halo(f, T, G, 'fire', 42, { flat: 0.4 }).snd('fire', { t: T + 200, d: 1400, p: 0.7 });
    } },
    10036: { stone: ['#cfd0c6', '#4a96d0', '#7a5026'], power(f, T, N) { // Blastoise: water shoots up on both sides
      const G = at(N), W = wide(f, N);
      for (const s of [-1, 1]) for (const [x, h, w] of [[0.66, 40, 3.2], [1.02, 27, 2.3]]) geyser(f, T + 90 + (s + 1) * 70 + (x > 1 ? 160 : 0), { x: G.x + s * W * x * f.u, y: G.y }, { h, w, lean: s * 5 });
      hoops(f, T + 60, N, 'water', { n: 2, w: [1.2, 2.6] }); rain(f, T + 420, 'water', 'drop', { n: 46, vy: 46, s: 2, sway: 0.4, spin: 0, d: 1450 }); halo(f, T, G, 'water', 42, { flat: 0.4 }).snd('water', { t: T + 120, d: 1300, p: 0.7 });
    } },
    10090: { stone: ['#c0b4e0', '#33323a', '#f8c420'], power(f, T, N) { // Beedrill: faster than the eye, with five stings
      const G = at(N), M0 = { x: N.x, y: N.y }, YEL = ['#fffbe0', '#ffe24a', '#f5b40c', '#7a5200'];
      for (let i = 0; i < 6; i++) { const a = i * 60 + 15, c = Math.cos(a * RAD), s = Math.sin(a * RAD); f.ribbon({ e: i % 2 ? pal('poison') : YEL, t: T + 140 + i * 190, d: 420, run: 190, path: [{ x: M0.x - c * 50 * f.u, y: M0.y - s * 32 * f.u }, { x: M0.x + c * 50 * f.u, y: M0.y + s * 32 * f.u }], w: [0.5, 1.5], gain: 1.2, back: i % 3 === 0 }); }
      motes(f, T, G, 'poison', wide(f, N) * 0.7, { n: 80 }); f.puffs({ kind: 'smoke', gain: 0, e: pal('poison'), t: T + 60, n: 40, from: G, area: [18, 2], shape: 'line', spawn: 900, life: [500, 900], dir: -90, spread: 50, v: [6, 20], size: [4, 9], alpha: 0.35, back: true }); halo(f, T, G, YEL, 38, { flat: 0.4 }).snd('buzz', { t: T + 80, d: 1400, p: 1.1 });
    } },
    10073: { stone: ['#f89848', '#f8ee70', '#e03a6a'], power(f, T, N) { // Pidgeot: a storm of wind and feathers
      const G = at(N);
      f.twister('fly', { t: T, at: G, w: wide(f, N) * 0.5, h: 46, d: 1700, n: 40, k: 'puff', snd: null, veil: 0.35 }); swarm(f, T + 60, N, 'feather', 'feather', { n: 26, s: 5, r: 0.75, turns: 1.8 }); rain(f, T + 200, 'feather', 'feather', { n: 18, s: 4, vy: 16, d: 1650 });
      hoops(f, T + 100, N, 'fly', { n: 2, w: [0.4, 1.2], r: 0.78 }); halo(f, T, { x: N.x, y: N.y }, 'fly', 38, { a: 0.35 }).snd('wind', { t: T, d: 1700, p: 0.9 });
    } },
    10037: { stone: ['#cfe0d0', '#e4d850', '#8a2c54'], power(f, T, N) { // Alakazam: the power of its mind, and spoons in the air
      const C = { x: N.x, y: N.y }, u = f.u, dir = f.home[0].dir, SP = ['#ffffff', '#e8edf6', '#aab6ca', '#5a6780'];
      f.rings(C, 'psy', { t: T + 60, n: 5, gap: 230, d: 780, r: 44, w: 0.8, back: true }); motes(f, T, at(N), 'psy', wide(f, N) * 0.8, { n: 130 }); halo(f, T, C, 'psy', 40);
      for (const front of [true, false]) f.lines(SP, 6, T + 160, 1700, (k, ms) => Array.from({ length: 5 }, (_, i) => { const a = (i / 5) * TAU + k * 3.6 * dir; if (Math.sin(a) > 0 !== front) return null; const x = C.x + Math.cos(a) * N.w * 0.72, y = C.y + Math.sin(a) * N.w * 0.2 + Math.sin(ms / 240 + i) * u, m = smooth(clamp(ms / 260)) * clamp((1 - k) * 6), L = 9.5 * u; return { pts: Array.from({ length: 19 }, (_, j) => [x, y - L / 2 + (j / 18) * L]), i, w: (q) => (q < 0.36 ? 1.85 * Math.sqrt(Math.max(0.02, 1 - ((q - 0.18) / 0.18) ** 2)) : 0.42) * u + 0.1 * u, wide: 1.4 * u, a: m }; }).filter(Boolean), { back: !front });
      f.snd('psy', { t: T + 100, d: 1500, p: 0.9 });
    } },
    10071: { stone: ['#b8ccb8', '#f47c88', '#f4ee80'], power(f, T, N) { // Slowbro: water spins around its shell
      const G = at(N), W = wide(f, N);
      f.twister('water', { t: T, at: G, w: W * 0.56, h: high(f, N) * 0.9, d: 1700, n: 60, snd: null, veil: 0.28 }); rain(f, T + 60, 'bubble', 'bubble', { n: 34, vy: -20, s: 3.4, sway: 2.4, spin: 0, d: 1800 }); f.rings({ x: N.x, y: N.y }, 'psy', { t: T + 160, n: 3, gap: 330, d: 850, r: 42, w: 0.7, back: true });
      halo(f, T, G, 'water', 40, { flat: 0.4 }).snd('water', { t: T, d: 1500, p: 0.6 }).snd('bubble', { t: T + 300, d: 1200 });
    } },
    10038: { stone: ['#a0a4cc', '#463a62', '#ec1c38'], power(f, T, N) { // Gengar: it rises out of the shadows
      const G = at(N), W = wide(f, N);
      f.light({ kind: 'shadow', t: T, d: 1900, at: G, s: 36, flat: 0.3, alpha: (k) => 0.9 * swell(k, 0.15, 0.2), back: true }); fount(f, T + 40, G, 'ghost', W * 0.6, { n: 130, size: [6, 1.6] }); f.puffs({ kind: 'smoke', gain: 0, e: ['#8a5ac8', '#4a2878', '#22103c', '#080410'], t: T, n: 70, from: G, area: [W * 0.9, 2], shape: 'line', spawn: 1000, life: [500, 900], dir: -90, spread: 60, v: [6, 24], size: [5, 11], curl: 5, alpha: 0.6, back: true });
      f.rings(G, 'ghost', { t: T + 60, n: 4, gap: 300, d: 800, r: 46, w: 1.1, form: 'ring', back: true }); orbs(f, T + 160, N, 'ghost', { n: 4, s: 2.7, r: 0.78 }); motes(f, T, G, 'ghost', W * 0.8); f.snd('ghost', { t: T + 80, d: 1500, p: 0.7 });
    } },
    10039: { stone: ['#f6dc7c', '#9ca4d0', '#4a5256'], power(f, T, N) { // Kangaskhan: mother and child stamp the ground, one after the other
      const G = at(N), W = wide(f, N);
      stomp(f, T + 60, G, W * 0.6); f.crater('ground', { t: T + 60, d: 1850, at: G, r: 0.7, w: 1.6 }).shake(T + 60, 420, 1.6); stomp(f, T + 620, { x: G.x + N.dir * W * 0.3 * f.u, y: G.y }, W * 0.34, { n: 22 }); f.shake(T + 620, 340, 0.9);
      for (const [t, r] of [[60, 58], [620, 36]]) f.shock({ e: pal('fight'), t: T + t, d: 760, at: { x: N.x, y: N.y }, r, w: 1.8, trail: 1 }); motes(f, T, G, 'fight', W * 0.7); halo(f, T, { x: N.x, y: N.y }, 'fight', 42);
    } },
    10040: { stone: ['#f8dc38', '#a06a64', '#f07030'], power(f, T, N) { // Pinsir: it takes to the air on humming wings
      const G = at(N), W = wide(f, N);
      f.shock({ e: pal('sand'), t: T + 40, d: 900, at: G, r: 56, w: 3, flat: 0.22, rough: 1, back: true }).puffs({ kind: 'smoke', gain: 0, e: pal('sand'), t: T + 40, n: 70, from: G, area: [W * 0.4, 1], shape: 'line', spawn: 1100, life: [400, 750], dir: -90, spread: 88, v: [16, 44], drag: 2.4, size: [3, 8], alpha: 0.45, back: true });
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) f.shock({ e: pal('bug'), t: T + 180 + i * 330, d: 560, at: { x: N.x + s * W * 0.3 * f.u, y: N.y - N.h * 0.12 }, r: 25, w: 1, trail: 0.8, alpha: 0.55, back: true });
      f.streaks({ t: T + 100, d: 1700, n: 20, a: -90, e: 'fly', len: 16 }); motes(f, T, G, 'lime', W * 0.8, { n: 140, v: [20, 60] }); halo(f, T, { x: N.x, y: N.y }, 'bug', 40).snd('buzz', { t: T + 100, d: 1500, p: 0.7 }).snd('wind', { t: T, d: 1200 });
    } },
    10041: { stone: ['#c88c28', '#2c84d0', '#e01848'], power(f, T, N) { // Gyarados: a raging storm at sea
      const G = at(N), W = wide(f, N);
      f.twister('water', { t: T, at: G, w: W * 0.5, h: high(f, N) * 0.8, d: 1700, n: 50, snd: null, veil: 0.2 }); rain(f, T + 80, 'water', 'drop', { n: 70, vy: 90, vx: -14, s: 1.7, sway: 0, spin: 0, d: 1750 }); strike(f, T + 260, G, [-38, 36], { gap: 640 });
      for (const s of [-1, 1]) geyser(f, T + 160 + (s + 1) * 50, { x: G.x + s * W * 0.7 * f.u, y: G.y }, { e: 'sea', h: 31, w: 2.8, lean: s * 6 }); motes(f, T, G, 'red', W * 0.6, { n: 90 }); f.snd('water', { t: T, d: 1600, p: 0.5 });
    } },
    10042: { stone: ['#b4a8d0', '#6040a0', '#4a4a4c'], power(f, T, N) { // Aerodactyl: stone breaks through the ground
      const G = at(N), W = wide(f, N);
      for (const s of [-1, 1]) f.spikes('rock', { t: T + 60 + (s + 1) * 60, at: { x: G.x + s * W * 0.62 * f.u, y: G.y + f.u }, n: 6, h: 19, w: 7, d: 1700, spread: 11, lean: 0.35 * s, snd: null }); stomp(f, T + 60, G, W * 0.7); swarm(f, T + 200, N, 'rock', 'rock', { n: 20, s: 4, r: 0.75 }); hoops(f, T + 120, N, 'fly', { n: 2, w: [0.4, 1.1], r: 0.8 });
      halo(f, T, G, 'ground', 40, { flat: 0.4 }).snd('rock', { t: T + 80, d: 800 }).snd('wind', { t: T + 200, d: 1300 });
    } },
    10043: { stone: ['#cecece', '#8c68a0', '#2484b8'], power(f, T, N) { // Mewtwo X: strength of body and of mind breaks the ground
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y };
      f.crater('rock', { t: T + 40, d: 1880, at: G, r: 0.8, w: 1.8 }).shake(T + 40, 900, 1.1); fount(f, T + 40, G, ['#f4f0ff', '#b8a0ff', '#6a58e8', '#2a1a80'], W * 0.75, { n: 130, size: [5.4, 1.4], v: [20, 52] }); rain(f, T + 160, 'rock', 'rock', { n: 26, vy: -20, s: 3, sway: 0.4, d: 1750 });
      f.rings(C, 'psy', { t: T + 60, n: 3, gap: 360, d: 800, r: 52, w: 1.3, back: true }); f.rings(G, 'fight', { t: T + 60, n: 3, gap: 360, d: 800, r: 50, w: 1.2, form: 'ring', back: true }); motes(f, T, G, 'psy', W); halo(f, T, C, 'psy', 40).snd('psy', { t: T, d: 1500, p: 0.6 }).snd('quake', { t: T, d: 1300 });
    } },
    10044: { stone: ['#cecece', '#9068a4', '#e0b8e8'], power(f, T, N) { // Mewtwo Y: spheres of mind power
      const C = { x: N.x, y: N.y };
      orbs(f, T + 60, N, 'psy', { n: 6, s: 2.8, r: 0.95, turns: 1.4, d: 1750 }); f.pane('shield', pal('psy'), T + 80, 1700, [C.x, C.y, N.h * 0.72, N.h * 0.72], (k) => ({ uKind: { i: 0 }, uOpen: clamp(k * 5), uLean: 0 }), { alpha: (k) => 0.55 * clamp((1 - k) * 4), cover: 0.5, back: true }); f.rings(C, 'psy', { t: T + 80, n: 5, gap: 260, d: 820, r: 54, w: 0.8, back: true });
      f.puffs({ kind: 'ember', e: pal('psy'), t: T + 60, n: 160, from: C, area: [44, 30], shape: 'ring', spawn: 1200, life: [360, 640], to: C, bend: 1.8, swirl: 0.4, size: [0.55, 0.25], stretch: 0.02, gain: 2 }); halo(f, T, C, 'psy', 44).snd('psy', { t: T, d: 1600, p: 1.1 });
    } },
    10304: { stone: ['#fcd800', '#343436', '#e41c34'], power(f, T, N) { // Raichu X: thunderbolts all around
      const G = at(N), W = wide(f, N);
      strike(f, T + 120, G, [-34, 32, -20, 26], { gap: 370, w: 1.25, d: 620 }); hoops(f, T + 60, N, 'elec', { n: 2, w: [0.5, 1.5] }); f.crater('rock', { t: T + 60, d: 1860, at: G, r: 0.6, w: 1.3 }); f.sparks({ x: N.x, y: N.y }, 'elec', { t: T, n: 90, v: [20, 90], d: 900, spawn: 700 }); motes(f, T, G, 'elec', W * 0.8); halo(f, T, { x: N.x, y: N.y }, 'elec', 40);
    } },
    10305: { stone: ['#f4a800', '#fcdc00', '#1c1a18'], power(f, T, N) { // Raichu Y: balls of electricity
      const G = at(N), C = { x: N.x, y: N.y };
      orbs(f, T + 60, N, 'elec', { n: 5, s: 3.1, r: 0.86, turns: 1.6, d: 1750 }); f.rings(C, 'elec', { t: T + 60, n: 5, gap: 270, d: 700, r: 48, w: 0.8, back: true }); hoops(f, T + 80, N, 'elec', { n: 2, w: [0.4, 1.1], r: 0.78 }); motes(f, T, G, 'elec', wide(f, N) * 0.9, { n: 130 }); halo(f, T, C, 'elec', 42).snd('zap', { t: T + 60, d: 800, p: 1.2 }).snd('charge', { t: T + 200, d: 1200, p: 1.4 });
    } },
    10278: { stone: ['#f88ca0', '#fbe0d4', '#e84a80'], power(f, T, N) { // Clefable: stars and moonlight
      const G = at(N), S = f.pt(0.83, 0.17);
      f.pane('sky', pal('moon'), T + 40, 1880, [S.x, S.y, 30 * f.u, 30 * f.u], (k) => ({ uKind: { i: 2 }, uAt: [S.x, S.y, 5.4 * f.u * (0.6 + 0.4 * swell(k, 0.3, 0.3))] }), { alpha: (k) => swell(k, 0.25, 0.25), back: true });
      swarm(f, T + 100, N, 'fairy', 'star', { n: 18, s: 3.6, r: 0.75 }); rain(f, T + 100, 'fairy', 'star', { n: 22, vy: 14, s: 2.4, d: 1750, share: 0.25 }); motes(f, T, G, 'fairy', wide(f, N) * 0.9, { n: 150 }); halo(f, T, { x: N.x, y: N.y }, 'fairy', 42).snd('chime', { t: T + 120 }).snd('chime', { t: T + 420, p: 1.3 }).snd('chime', { t: T + 760, p: 1.6 });
    } },
    10279: { stone: ['#e6dc54', '#98c850', '#fc9068'], power(f, T, N) { // Victreebel: its acid boils over, between leaves
      const G = at(N), W = wide(f, N);
      vines(f, T + 40, G, { n: 6, from: W * 0.45, h: 30, reach: 17, w: 1.3 }); for (let i = 0; i < 4; i++) f.splash({ x: G.x + (i % 2 ? 1 : -1) * W * (0.42 + 0.14 * i) * f.u, y: G.y - 2 * f.u }, 'acid', { t: T + 140 + i * 260, s: 0.8, d: 900 }); swarm(f, T + 120, N, 'grass', 'leaf', { n: 24, s: 4.4, r: 0.72 }); rain(f, T + 60, 'acid', 'bubble', { n: 26, vy: -18, s: 3, spin: 0, d: 1800 });
      halo(f, T, G, 'acid', 42, { flat: 0.4 }).snd('goo', { t: T + 140, d: 1100 });
    } },
    10280: { stone: ['#7c74d0', '#f6dc40', '#c81838'], power(f, T, N) { // Starmie: its core shines in all colors over the water
      const C = { x: N.x, y: N.y }, G = at(N);
      ['#ff8a9c', '#ffd25e', '#7df0b0', '#6fb8ff', '#d08aff'].forEach((c, i) => f.shock({ e: Fx.around(c), t: T + 100 + i * 230, d: 820, at: C, r: 52, w: 1.3, trail: 0.8, alpha: 0.7, back: true })); f.light({ kind: 'rays', e: pal('sea'), t: T + 60, d: 1800, at: C, s: 48, alpha: (k) => 0.6 * swell(k, 0.25, 0.3), back: true });
      rain(f, T + 60, 'bubble', 'bubble', { n: 30, vy: -20, s: 3.2, spin: 0, d: 1800 }); hoops(f, T + 80, N, 'water', { n: 2, w: [0.9, 2] }); f.puffs({ kind: 'ember', e: pal('sea'), t: T, n: 120, from: C, area: [8, 8], spawn: 1000, life: [500, 850], spread: 180, v: [16, 50], size: [0.55, 0.2], stretch: 0.02, gain: 2 }); halo(f, T, G, 'water', 40, { flat: 0.4 }).snd('chime', { t: T + 100, p: 1.2 }).snd('water', { t: T, d: 1200 });
    } },
    10281: { stone: ['#eeb868', '#faf4d4', '#2aa898'], power(f, T, N) { // Dragonite: wings of light above the clouds
      const G = at(N), W = wide(f, N);
      f.puffs({ kind: 'smoke', gain: 0, e: ['#ffffff', '#f2f4fc', '#c4cce4', '#8a94b8'], t: T, n: 80, from: { x: G.x, y: G.y + 3 * f.u }, area: [48, 2], shape: 'line', spawn: 800, life: [700, 1100], dir: -90, spread: 86, v: [4, 16], size: [7, 13], alpha: 0.6, back: true }); swarm(f, T + 80, N, 'feather', 'feather', { n: 22, s: 4.8, r: 0.75 });
      hoops(f, T + 80, N, ['#ffffff', '#ffe0a0', '#ffae42', '#a85a10'], { n: 2, w: [1, 2.4] }); hoops(f, T + 200, N, ['#f0fffb', '#8af0dc', '#2ec4ac', '#0c5e58'], { n: 1, w: [0.8, 2], r: 0.74 }); motes(f, T, G, 'light', W * 0.8, { n: 130 }); halo(f, T, { x: N.x, y: N.y }, 'light', 42).snd('wind', { t: T, d: 1500 });
    } },
    // Johto
    10282: { stone: ['#ccfc9c', '#e45454', '#fce4f0'], power(f, T, N) { // Meganium: its flower blooms in sunlight that it makes itself
      const G = at(N), C = { x: N.x, y: N.y }, W = wide(f, N), S = f.pt(0.84, 0.15), GOLD = ['#fffce8', '#ffef9a', '#ffc83c', '#a06a10'];
      f.pane('sky', pal('light'), T + 40, 1880, [S.x, S.y, 34 * f.u, 34 * f.u], (k) => ({ uKind: { i: 1 }, uAt: [S.x, S.y, 5.6 * f.u * (0.6 + 0.4 * swell(k, 0.3, 0.3))] }), { alpha: (k) => 0.9 * swell(k, 0.25, 0.25), back: true });
      fling(f, T + 40, C, 'petal', 'petal', { n: 34, v: [30, 64], arc: 360, g: 14, d: [900, 1500], s: 5.4, area: [4, 4], drag: 1.6, spin: 3, back: true }); swarm(f, T + 160, N, 'petal', 'petal', { n: 28, s: 4.8, r: 0.78 }); swarm(f, T + 240, N, 'grass', 'leaf', { n: 10, s: 3.8, r: 0.6 });
      motes(f, T, G, GOLD, W, { n: 170, size: [0.7, 0.3] }); halo(f, T, G, 'petal', 44, { flat: 0.4 }).snd('chime', { t: T + 120, p: 0.9 }).snd('chime', { t: T + 520, p: 1.2 }).snd('whoosh', { t: T + 60, d: 900, v: 0.6 });
    } },
    10283: { stone: ['#6cb4e4', '#e03c5c', '#fce8bc'], power(f, T, N) { // Feraligatr: a second pair of jaws snaps shut, and the water foams with rage
      const G = at(N), W = wide(f, N), RED = ['#fff0ec', '#ff9aa0', '#e8364e', '#7a1024'];
      for (const s of [-1, 1]) { geyser(f, T + 60 + (s + 1) * 50, { x: G.x + s * W * 0.78 * f.u, y: G.y }, { e: 'sea', h: 36, w: 3, lean: s * 7 }); geyser(f, T + 240 + (s + 1) * 50, { x: G.x + s * W * 1.1 * f.u, y: G.y }, { e: 'water', h: 22, w: 2.2, lean: s * 6, d: 1350 }); }
      f.slash({ t: T + 420, at: { x: N.x + N.dir * N.w * 0.62, y: N.y + N.h * 0.08 }, a: -52, n: 2, gap: 260, turn: 104, claw: 3, len: high(f, N) * 0.72, w: 1.3, e: RED, d: 420 }); fount(f, T + 40, G, 'dragon', W * 0.6, { n: 110 }); rain(f, T + 200, 'water', 'drop', { n: 50, vy: 60, s: 1.9, sway: 0.3, spin: 0, d: 1650 });
      motes(f, T, G, RED, W * 0.8, { n: 100 }); halo(f, T, G, 'sea', 42, { flat: 0.4 }).snd('water', { t: T, d: 1500, p: 0.5 });
    } },
    10045: { stone: ['#ccd0e8', '#f8cc18', '#e83c54'], power(f, T, N) { // Ampharos: a lighthouse in a storm, with a mane like clouds
      const G = at(N), C = { x: N.x, y: N.y }, W = wide(f, N), H = { x: N.x + N.dir * N.w * 0.06, y: N.top + N.h * 0.16 };
      f.light({ kind: 'rays', e: pal('light'), t: T + 60, d: 1820, at: H, s: 58, alpha: (k) => 0.6 * swell(k, 0.25, 0.3), back: true }).light({ kind: 'flare', e: pal('elec'), t: T + 60, d: 1800, at: H, s: 18, alpha: (k) => 0.5 * swell(k, 0.25, 0.3) });
      f.puffs({ kind: 'smoke', gain: 0, e: ['#ffffff', '#f6f6fc', '#d4d6ea', '#9a9cc0'], t: T, n: 50, from: { x: G.x, y: G.y + f.u }, area: [W * 0.9, 1.5], shape: 'line', spawn: 1000, life: [500, 850], dir: -90, spread: 80, v: [6, 22], size: [4, 9], alpha: 0.5, back: true });
      strike(f, T + 200, G, [-37, 35], { gap: 560, w: 1.2, d: 600 }); hoops(f, T + 80, N, 'elec', { n: 2, w: [0.5, 1.4], r: 0.74 }); hoops(f, T + 260, N, 'dragon', { n: 1, w: [0.8, 2.2], r: 0.68 }); f.sparks(C, 'elec', { t: T, n: 70, v: [20, 80], d: 900, spawn: 700 }); motes(f, T, G, 'elec', W * 0.8); f.snd('charge', { t: T + 60, d: 1000, p: 1.1 });
    } },
    10072: { stone: ['#a4a8bc', '#1c98dc', '#d4ecf8'], power(f, T, N) { // Steelix: the ground bursts, and splinters of its armor fly around it
      const G = at(N), W = wide(f, N), IRON = ['#f4faff', '#c4d2e2', '#8494ac', '#3c4860'];
      stomp(f, T + 40, G, W * 0.7, { n: 50 }); f.crater('ground', { t: T + 40, d: 1860, at: G, r: 0.9, w: 2 }).shake(T + 40, 620, 1.8);
      for (const s of [-1, 1]) f.spikes('ice', { t: T + 140 + (s + 1) * 70, at: { x: G.x + s * W * 0.6 * f.u, y: G.y + f.u }, n: 5, h: 20, w: 6, d: 1600, spread: 9, lean: 0.4 * s, pal: ['#ffffff', '#d8f0fc', '#7cc0e8', '#2c5c8c'], snd: null }); swarm(f, T + 120, N, IRON, 'shard', { n: 30, s: 4.2, r: 0.72, turns: 1 }); rain(f, T + 260, 'steel', 'shard', { n: 22, vy: -18, s: 2.8, sway: 0.5, d: 1600 });
      motes(f, T, G, ['#ffffff', '#c8f0ff', '#48b8f0', '#1c5c98'], W * 0.8); halo(f, T, G, IRON, 42, { flat: 0.4 }).snd('metal', { t: T + 160, d: 900, p: 0.5 }).snd('rock', { t: T + 60, d: 900 });
    } },
    10046: { stone: ['#b4dce0', '#a01414', '#3c3a3c'], power(f, T, N) { // Scizor: hot steam, and its pincers cut the air
      const G = at(N), W = wide(f, N), RED = ['#fff4f0', '#ff8a78', '#d8242c', '#5c0a12'], P = { x: N.x, y: N.y };
      for (const s of [-1, 1]) f.puffs({ kind: 'smoke', gain: 0, e: pal('steam'), t: T + 40, n: 46, from: { x: N.x + s * N.w * 0.26, y: N.y - N.h * 0.06 }, area: [2, 3], spawn: 1050, life: [450, 800], dir: s > 0 ? -28 : -152, spread: 16, v: [26, 58], drag: 2, g: [0, -14], size: [2.6, 8.5], alpha: 0.5, back: true });
      f.slash({ t: T + 260, at: P, a: -48, n: 2, gap: 230, turn: 96, len: high(f, N) * 1.15, w: 2.1, e: RED, d: 440, snd: 'metal' }); f.sparks(P, 'fire', { t: T + 380, n: 90, v: [30, 110], d: 800, spawn: 420, area: [6, 6] }); swarm(f, T + 100, N, 'steel', 'shard', { n: 16, s: 3, r: 0.74, turns: 1.6 });
      hoops(f, T + 80, N, RED, { n: 2, w: [0.6, 1.8], r: 0.72 }); motes(f, T, G, RED, W * 0.8, { n: 130 }); halo(f, T, P, RED, 42).snd('wind', { t: T + 40, d: 1300, p: 1.4, v: 0.6 });
    } },
    10047: { stone: ['#fce040', '#3462c8', '#fc5424'], power(f, T, N) { // Heracross: its armor opens and lets off steam, then five blows in a row
      const G = at(N), W = wide(f, N), GOLD = ['#fffbe4', '#ffe458', '#f0a014', '#7c4400'];
      for (const s of [-1, 1]) f.puffs({ kind: 'smoke', gain: 0, e: pal('steam'), t: T, n: 44, from: { x: N.x + s * N.w * 0.34, y: N.y + N.h * 0.16 }, area: [2, 2], spawn: 1000, life: [450, 800], dir: s > 0 ? -50 : -130, spread: 18, v: [24, 56], drag: 2, g: [0, -16], size: [2.6, 8.5], alpha: 0.5, back: true });
      [[-0.62, 0.24], [0.6, 0.4], [-0.5, 0.72], [0.52, 0.1], [0, -0.02]].forEach(([x, y], i) => { const P = { x: N.x + x * N.w, y: N.top + y * N.h }; f.shock({ e: i % 2 ? pal('fight') : GOLD, t: T + 200 + i * 190, d: 560, at: P, r: 19, w: 1.6, trail: 1, back: true }).sparks(P, 'gold', { t: T + 200 + i * 190, n: 18, v: [24, 80], d: 480 }).snd('hit', { t: T + 200 + i * 190, p: 0.8 + i * 0.09, v: 0.6 }); });
      stomp(f, T + 40, G, W * 0.55, { n: 26 }); motes(f, T, G, GOLD, W * 0.8, { n: 130 }); halo(f, T, { x: N.x, y: N.y }, 'bluefire', 42);
    } },
    10284: { stone: ['#e4c83c', '#4a68b0', '#ec4434'], power(f, T, N) { // Skarmory: feathers of sharp steel in the wind
      const G = at(N), C = { x: N.x, y: N.y }, GOLD = ['#fffbe0', '#ffe470', '#d8a420', '#6c4a0c'], NAVY = ['#e8ecff', '#98a4e0', '#4a4c90', '#1c1c44'];
      swarm(f, T + 60, N, GOLD, 'feather', { n: 22, s: 5, r: 0.74, turns: 1.8 }); swarm(f, T + 180, N, NAVY, 'feather', { n: 14, s: 4.6, r: 0.62, turns: 1.6 }); rain(f, T + 200, GOLD, 'feather', { n: 16, s: 3.8, vy: 18, d: 1650 });
      f.slash({ t: T + 300, at: C, a: -24, n: 3, gap: 220, turn: 58, len: Math.min(wide(f, N) * 1.2, 52), w: 1.2, e: GOLD, d: 400, snd: 'metal', p: 1.3 }).streaks({ t: T + 60, d: 1700, n: 20, a: -12, e: 'fly', len: 20 }); hoops(f, T + 100, N, 'fly', { n: 2, w: [0.4, 1.2], r: 0.78 });
      motes(f, T, G, GOLD, wide(f, N) * 0.8); halo(f, T, C, GOLD, 40, { a: 0.4 }).snd('wind', { t: T, d: 1700, p: 1.1 });
    } },
    10048: { stone: ['#8c7474', '#3c3a42', '#fc2424'], power(f, T, N) { // Houndoom: the fire of the underworld, through cracks in the ground
      const G = at(N), W = wide(f, N);
      f.light({ kind: 'shadow', t: T, d: 1900, at: G, s: 38, flat: 0.3, alpha: (k) => 0.8 * swell(k, 0.15, 0.2), back: true }).crater('lava', { t: T + 40, d: 1860, at: G, r: 0.85, w: 1.7 }); fount(f, T + 40, G, 'fire', W * 0.8, { n: 160, size: [6, 1.6], v: [16, 46] });
      f.puffs({ kind: 'smoke', gain: 0, e: ['#6a5058', '#3c2a34', '#1c1218', '#080408'], t: T, n: 60, from: G, area: [W * 1.1, 2], shape: 'line', spawn: 1000, life: [500, 900], dir: -90, spread: 50, v: [14, 40], size: [5, 11], curl: 5, alpha: 0.6, back: true }); hoops(f, T + 160, N, 'red', { n: 2, w: [1, 2.4], r: 0.74 });
      motes(f, T, G, 'fire', W, { n: 170, v: [20, 66] }); halo(f, T, { x: N.x, y: N.y }, 'red', 42).snd('fire', { t: T + 60, d: 1500, p: 0.5 });
    } },
    10049: { stone: ['#849c6c', '#444644', '#fc2424'], power(f, T, N) { // Tyranitar: a sandstorm, and the mountain breaks under its feet
      const G = at(N), W = wide(f, N);
      f.twister('sand', { t: T, at: G, w: W * 0.6, h: high(f, N) * 0.95, d: 1750, n: 70, k: 'puff', snd: null, veil: 0.25 }); stomp(f, T + 60, G, W * 0.65, { n: 46 }); f.crater('rock', { t: T + 60, d: 1850, at: G, r: 1, w: 2.2 }).shake(T + 60, 760, 2); f.streaks({ t: T + 60, d: 1750, n: 26, a: 4, e: 'sand', len: 18 });
      for (const s of [-1, 1]) f.spikes('rock', { t: T + 220 + (s + 1) * 60, at: { x: G.x + s * W * 0.68 * f.u, y: G.y + f.u }, n: 6, h: 22, w: 8, d: 1560, spread: 11, lean: 0.4 * s, snd: null }); rain(f, T + 200, 'rock', 'rock', { n: 24, vy: -18, s: 3, sway: 0.4, d: 1700 });
      f.puffs({ kind: 'smoke', gain: 0, e: pal('dark'), t: T, n: 40, from: G, area: [W * 0.8, 2], shape: 'line', spawn: 900, life: [500, 850], dir: -90, spread: 50, v: [10, 30], size: [4, 9], alpha: 0.45, back: true }); motes(f, T, G, 'red', W * 0.7, { n: 100 }); halo(f, T, G, 'ground', 44, { flat: 0.4 }).snd('rock', { t: T + 80, d: 900, p: 0.7 }).snd('wind', { t: T, d: 1600, p: 0.6 });
    } },
    // Hoenn
    10065: { stone: ['#73bd73', '#294a29', '#de6352'], power(f, T, N) { // Sceptile: the seeds on its back burst, and leaves cut the air like blades
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y };
      fling(f, T + 140, { x: N.x - N.dir * N.w * 0.16, y: N.top + N.h * 0.3 }, 'gold', 'seed', { n: 26, v: [40, 96], arc: 170, g: 70, s: 3.6, d: [700, 1200] }); swarm(f, T + 60, N, 'grass', 'leaf', { n: 32, s: 5, r: 0.74, turns: 1.8 });
      f.slash({ t: T + 340, at: C, a: -38, n: 3, gap: 220, turn: 74, len: high(f, N) * 0.95, w: 1.3, e: pal('lime'), d: 400 }); fount(f, T + 40, G, 'dragon', W * 0.55, { n: 90 }); hoops(f, T + 100, N, 'lime', { n: 2, w: [0.5, 1.5], r: 0.72 });
      motes(f, T, G, 'lime', W * 0.8); halo(f, T, G, 'grass', 42, { flat: 0.4 });
    } },
    10050: { stone: ['#decebd', '#3a3a3a', '#d63a3a'], power(f, T, N) { // Blaziken: ribbons of fire from its wrists, and kicks that burn
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y };
      for (const s of [-1, 1]) for (const i of [0, 1]) f.ribbon({ e: 'fire', t: T + 60 + i * 420 + (s + 1) * 60, d: 900, run: 460, path: [{ x: N.x + s * N.w * 0.24, y: N.top + N.h * 0.34 }, { x: N.x + s * N.w * 0.56, y: N.top + N.h * 0.12 }, { x: N.x + s * N.w * 0.78, y: N.top + N.h * 0.42 }, { x: N.x + s * N.w * 1.02, y: N.top + N.h * 0.1 }], w: [0.7, 2.2], wave: 1.2, back: i > 0 });
      f.slash({ t: T + 420, at: { x: C.x, y: C.y + N.h * 0.12 }, a: -30, n: 2, gap: 300, turn: 60, len: high(f, N), w: 2, e: pal('fire'), d: 420, snd: 'fire' }); fount(f, T + 40, G, 'fire', W * 0.62, { n: 140, v: [16, 44] });
      motes(f, T, G, 'fire', W * 0.8, { n: 150, v: [18, 60] }); halo(f, T, G, 'fire', 42, { flat: 0.4 }).snd('fire', { t: T + 120, d: 1500, p: 0.8 });
    } },
    10064: { stone: ['#73b5de', '#4a525a', '#ef6b5a'], power(f, T, N) { // Swampert: its arms slam the ground, and a wave of mud and water breaks out
      const G = at(N), W = wide(f, N);
      for (const [t, w] of [[40, 0.7], [560, 0.5]]) { stomp(f, T + t, G, W * w, { n: 24, dust: 'mud' }); f.shake(T + t, 420, 1.9); }
      for (const s of [-1, 1]) { geyser(f, T + 80 + (s + 1) * 50, { x: G.x + s * W * 0.72 * f.u, y: G.y }, { h: 30, w: 3.4, lean: s * 9 }); f.splash({ x: G.x + s * W * 0.5 * f.u, y: G.y - f.u }, 'mud', { t: T + 580, s: 0.9, d: 900 }); }
      hoops(f, T + 120, N, 'water', { n: 2, w: [1, 2.4], r: 0.7 }); rain(f, T + 300, 'water', 'drop', { n: 44, vy: 52, s: 2, sway: 0.3, spin: 0, d: 1500 }); halo(f, T, G, 'water', 42, { flat: 0.4 }).snd('water', { t: T + 60, d: 1400, p: 0.5 });
    } },
    10051: { stone: ['#b5c5ef', '#c5316b', '#52bd73'], power(f, T, N) { // Gardevoir: it opens its heart, in a gown of light
      const G = at(N), C = { x: N.x, y: N.top + N.h * 0.36 }, W = wide(f, N);
      for (let i = 0; i < 3; i++) f.icon('heart', { t: T + 160 + i * 420, at: C, s: 7 + i * 1.6, e: 'love', d: 700, move: 'grow', a: 0.75, back: true, snd: null }); f.light({ kind: 'rays', e: pal('fairy'), t: T + 60, d: 1800, at: C, s: 50, alpha: (k) => 0.45 * swell(k, 0.25, 0.3), back: true });
      hoops(f, T + 80, N, 'fairy', { n: 2, w: [0.35, 1], r: 0.72 }); swarm(f, T + 160, N, 'petal', 'petal', { n: 22, s: 4, r: 0.76 }); rain(f, T + 120, 'fairy', 'star', { n: 20, vy: 14, s: 2.4, d: 1750, share: 0.25 });
      motes(f, T, G, 'fairy', W * 0.8, { n: 130 }); halo(f, T, C, 'fairy', 42).snd('chime', { t: T + 140, p: 0.9 }).snd('chime', { t: T + 560, p: 1.2 }).snd('heal', { t: T + 260, d: 1100, p: 1.1 });
    } },
    10066: { stone: ['#ffde7b', '#7b5a9c', '#e6295a'], power(f, T, N) { // Sableye: the red jewel on its chest grew into a shield, and gems glitter in the dark
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, RUBY = ['#fff0f4', '#ff8aa4', '#e6294e', '#6a0a24'];
      f.light({ kind: 'shadow', t: T, d: 1900, at: G, s: 34, flat: 0.3, alpha: (k) => 0.8 * swell(k, 0.15, 0.2), back: true }).pane('shield', RUBY, T + 80, 1700, [C.x, C.y, N.h * 0.78, N.h * 0.78], (k) => ({ uKind: { i: 0 }, uOpen: clamp(k * 5), uLean: 0 }), { alpha: (k) => 0.5 * clamp((1 - k) * 4), cover: 0.4, back: true });
      swarm(f, T + 80, N, RUBY, 'ice', { n: 22, s: 4.2, r: 0.8 }); swarm(f, T + 220, N, ['#fffbe0', '#ffe47b', '#e8b02c', '#7a5200'], 'ice', { n: 10, s: 3.2, r: 0.66 }); fount(f, T + 40, G, 'ghost', W * 0.55, { n: 90 });
      f.light({ kind: 'flare', e: RUBY, t: T + 260, d: 1300, at: { x: N.x, y: N.top + N.h * 0.4 }, s: 26, alpha: (k) => 0.5 * swell(k, 0.25, 0.4) }); halo(f, T, C, RUBY, 42).snd('ghost', { t: T + 60, d: 1300, p: 1 }).snd('ice', { t: T + 240, p: 0.9 }).snd('ice', { t: T + 620, p: 1.2, v: 0.6 });
    } },
    10052: { stone: ['#ce7bad', '#424252', '#ffff63'], power(f, T, N) { // Mawile: two pairs of steel jaws snap at the air
      const G = at(N), W = wide(f, N), IRON = ['#f6f4ff', '#b8b4cc', '#6a6680', '#262434'];
      for (const [s, t] of [[-1, 180], [1, 640]]) f.fangs({ e: IRON, t: T + t, d: 820, at: { x: N.x + s * N.w * 0.5, y: N.top + N.h * 0.34 }, s: 13, hot: 0.2, open: (k) => (k < 0.45 ? 1 - smooth(clamp(k / 0.45)) * 0.1 : Math.max(0, 0.9 - (k - 0.45) * 12)), alpha: (k) => clamp(k * 6) * clamp((1 - k) * 4) }).sparks({ x: N.x + s * N.w * 0.5, y: N.top + N.h * 0.36 }, 'steel', { t: T + t + 420, n: 34, v: [24, 90], d: 520 }).snd('metal', { t: T + t + 400, p: 1.5 });
      swarm(f, T + 100, N, IRON, 'shard', { n: 16, s: 3.2, r: 0.76 }); swarm(f, T + 220, N, 'fairy', 'star', { n: 12, s: 3, r: 0.62 }); motes(f, T, G, 'fairy', W * 0.8); halo(f, T, { x: N.x, y: N.y }, 'fairy', 42).snd('metal', { t: T + 200, d: 700, p: 1.2 });
    } },
    10053: { stone: ['#d6d6ff', '#5a5a5a', '#9c9c9c'], power(f, T, N) { // Aggron: a mountain of steel; the ground gives way under it
      const G = at(N), W = wide(f, N), IRON = ['#ffffff', '#d8dcec', '#8c92a8', '#3a3e50'];
      stomp(f, T + 40, G, W * 0.72, { n: 50 }); f.crater('rock', { t: T + 40, d: 1860, at: G, r: 1, w: 2.2 }).shake(T + 40, 780, 2.2); for (const [i, t] of [140, 520, 900].entries()) f.shock({ e: IRON, t: T + t, d: 760, at: { x: N.x, y: N.y }, r: 40 + i * 8, w: 1.8, trail: 1, back: true });
      for (const s of [-1, 1]) f.spikes('rock', { t: T + 160 + (s + 1) * 60, at: { x: G.x + s * W * 0.66 * f.u, y: G.y + f.u }, n: 5, h: 18, w: 8, d: 1600, spread: 9, lean: 0.35 * s, pal: IRON, snd: null }); swarm(f, T + 140, N, IRON, 'shard', { n: 22, s: 4.4, r: 0.74, turns: 1 });
      f.sparks({ x: N.x, y: N.y }, 'gold', { t: T + 160, n: 60, v: [26, 96], d: 800, spawn: 500 }); motes(f, T, G, IRON, W * 0.8); halo(f, T, G, IRON, 44, { flat: 0.4 }).snd('metal', { t: T + 140, d: 900, p: 0.4 }).snd('rock', { t: T + 60, d: 900, p: 0.8 });
    } },
    10054: { stone: ['#7bb5d6', '#c5216b', '#ff8c3a'], power(f, T, N) { // Medicham: arms made of its spirit, and blows from all of them
      const G = at(N), C = { x: N.x, y: N.top + N.h * 0.4 }, W = wide(f, N), AURA = ['#ffffff', '#ffd4ec', '#ff7ab8', '#a01c68'];
      [[-0.62, 0.02], [0.62, 0.02], [-0.72, 0.4], [0.72, 0.4], [-0.46, 0.7], [0.46, 0.7]].forEach(([x, y], i) => { const Q = { x: N.x + x * N.w, y: N.top + y * N.h }; f.ribbon({ e: AURA, t: T + 120 + i * 130, d: 760, run: 300, path: [C, { x: (C.x + Q.x) / 2, y: Math.min(C.y, Q.y) - 3 * f.u }, Q], w: [0.6, 1.8], gain: 1.1, back: i % 2 > 0 }).shock({ e: i % 2 ? pal('fight') : AURA, t: T + 380 + i * 130, d: 540, at: Q, r: 15, w: 1.3, trail: 1 }).snd('hit', { t: T + 380 + i * 130, p: 0.9 + i * 0.07, v: 0.5 }); });
      f.rings(C, 'psy', { t: T + 60, n: 4, gap: 330, d: 820, r: 46, w: 0.8, back: true }); fount(f, T + 40, G, AURA, W * 0.55, { n: 100 }); motes(f, T, G, 'fight', W * 0.8); halo(f, T, C, AURA, 42).snd('psy', { t: T + 60, d: 1500, p: 0.9 });
    } },
    10055: { stone: ['#ffff84', '#4a9cc5', '#e63a3a'], power(f, T, N) { // Manectric: it is a bolt of lightning, and thunder answers
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y };
      strike(f, T + 100, G, [-30, 36, -42, 24], { gap: 340, w: 1.4, d: 580 }); f.puffs({ kind: 'smoke', gain: 0, e: ['#8a92b8', '#565e88', '#2c3254', '#121630'], t: T, n: 40, from: { x: N.x, y: -1 * f.u }, area: [W * 1.6, 3], shape: 'line', spawn: 1000, life: [500, 850], dir: 90, spread: 80, v: [2, 10], size: [6, 12], curl: 4, alpha: 0.6, back: true });
      f.sparks(C, 'elec', { t: T, n: 120, v: [24, 110], d: 850, spawn: 900 }); hoops(f, T + 60, N, 'elec', { n: 3, w: [0.4, 1.3], r: 0.7, turns: 2 }); f.streaks({ t: T + 60, d: 1600, n: 16, a: 6, e: 'elec', len: 18 }); motes(f, T, G, 'elec', W * 0.8); halo(f, T, G, 'elec', 42, { flat: 0.4 }).snd('zap', { t: T + 60, d: 700, p: 0.8 });
    } },
    10070: { stone: ['#cecee6', '#2173ad', '#ffde7b'], power(f, T, N) { // Sharpedo: it shoots out of the water, and its teeth close
      const G = at(N), W = wide(f, N), SEA = pal('sea');
      for (const s of [-1, 1]) geyser(f, T + 40 + (s + 1) * 40, { x: G.x + s * W * 0.6 * f.u, y: G.y }, { e: 'sea', h: 36, w: 3, lean: s * 8 }); f.fangs({ e: ['#ffffff', '#e8f4ff', '#8cb8dc', '#1c3c64'], t: T + 360, d: 950, at: { x: N.x + N.dir * N.w * 1.02, y: N.y }, s: 12, hot: 0.15, open: (k) => (k < 0.5 ? 1 : Math.max(0, 1 - (k - 0.5) * 11)), alpha: (k) => 0.9 * clamp(k * 5) * clamp((1 - k) * 4) }).snd('hit', { t: T + 840, p: 0.55 });
      f.shock({ e: SEA, t: T + 860, d: 640, at: { x: N.x, y: N.y }, r: 46, w: 1.5, trail: 1 }).streaks({ t: T + 40, d: 1500, n: 26, a: -14, e: 'water', len: 22 }); rain(f, T + 200, 'water', 'drop', { n: 56, vy: 66, s: 1.9, sway: 0.2, spin: 0, d: 1600 });
      f.puffs({ kind: 'smoke', gain: 0, e: pal('steam'), t: T, n: 44, from: G, area: [W, 1.5], shape: 'line', spawn: 1000, life: [420, 760], dir: -90, spread: 80, v: [8, 26], size: [3, 7], alpha: 0.5, back: true }); halo(f, T, G, 'sea', 42, { flat: 0.4 }).snd('water', { t: T, d: 1500, p: 0.7 });
    } },
    10087: { stone: ['#bdad9c', '#4a4a42', '#ef7352'], power(f, T, N) { // Camerupt: the volcano on its back erupts
      const G = at(N), W = wide(f, N), TOP = { x: N.x - N.dir * N.w * 0.04, y: N.top + N.h * 0.08 };
      f.puffs({ e: 'fire', t: T + 100, n: 200, from: TOP, area: [3, 1], spawn: 1050, life: [380, 640], dir: -90, spread: 12, v: [34, 78], g: [0, 20], size: [4.6, 1.6], back: true }); fling(f, T + 160, TOP, 'lava', 'rock', { n: 34, v: [44, 104], arc: 80, g: 105, s: 3.4, d: [800, 1300], over: 700 });
      f.puffs({ kind: 'smoke', gain: 0, e: ['#8c7c78', '#5a4c4c', '#342a2c', '#140e10'], t: T + 60, n: 60, from: TOP, area: [4, 1], spawn: 1050, life: [500, 800], dir: -90, spread: 26, v: [26, 60], size: [3, 9], curl: 5, alpha: 0.65, back: true }); f.crater('lava', { t: T + 60, d: 1860, at: G, r: 0.9, w: 2 }).shake(T + 60, 1000, 1.7);
      for (const s of [-1, 1]) f.splash({ x: G.x + s * W * 0.62 * f.u, y: G.y }, 'lava', { t: T + 320 + (s + 1) * 90, s: 0.8, d: 900 }); motes(f, T, G, 'fire', W, { n: 150 }); halo(f, T, G, 'lava', 44, { flat: 0.4 }).snd('boom', { t: T + 120, p: 0.5 }).snd('fire', { t: T + 160, d: 1400, p: 0.5 });
    } },
    10067: { stone: ['#efadde', '#e6e6e6', '#6bd6ff'], power(f, T, N) { // Altaria: clouds as soft as cotton, a song, and a rainbow
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, BOW = ['#ff8a9c', '#ffd25e', '#7df0b0', '#6fb8ff', '#d08aff'];
      f.lines(pal('fairy'), 0, T + 120, 1720, (k, ms) => { const m = easeOut(clamp(ms / 760)); return BOW.map((c, i) => { const R = (37 - i * 2.3) * f.u, n = Math.max(2, Math.round(40 * m)); return { pal: Fx.around(c), pts: Array.from({ length: n + 1 }, (_, j) => { const a = Math.PI * (1 - (j / 40)); return [G.x + Math.cos(a) * R * 1.3, G.y - Math.sin(a) * R * 1.12]; }), i, w: 1.25 * f.u, a: 0.6 * clamp((1 - k) * 4) }; }); }, { back: true });
      f.puffs({ kind: 'smoke', gain: 0, e: ['#ffffff', '#f8faff', '#dce8f8', '#a8c4e4'], t: T, n: 80, from: { x: G.x, y: G.y + f.u }, area: [W * 1.1, 2], shape: 'line', spawn: 1050, life: [500, 850], dir: -90, spread: 70, v: [5, 20], size: [5, 11], curl: 3, alpha: 0.6, back: true });
      swarm(f, T + 120, N, 'feather', 'feather', { n: 18, s: 4.6, r: 0.76 }); swarm(f, T + 240, N, 'sound', 'note', { n: 9, s: 5, r: 0.62 }); motes(f, T, G, 'fairy', W * 0.8); halo(f, T, C, 'fairy', 42, { a: 0.35 }).snd('song', { t: T + 120, d: 1400, p: 1 }).snd('wind', { t: T, d: 1300, v: 0.5 });
    } },
    10056: { stone: ['#f794ce', '#424242', '#ffce19'], power(f, T, N) { // Banette: its zippers open, and the curse gets out
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, HEX = ['#fff0fa', '#ff9ad8', '#c83c9c', '#4a0c44'];
      f.light({ kind: 'shadow', t: T, d: 1900, at: G, s: 38, flat: 0.3, alpha: (k) => 0.85 * swell(k, 0.15, 0.2), back: true }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.4; f.ribbon({ e: HEX, t: T + 100 + i * 130, d: 900, run: 520, path: [C, { x: C.x + Math.cos(a) * N.w * 0.5, y: C.y + Math.sin(a) * N.h * 0.4 }, { x: C.x + Math.cos(a + 0.7) * N.w * 0.9, y: C.y + Math.sin(a + 0.7) * N.h * 0.62 }], w: [0.5, 2], wave: 2, back: i % 2 > 0 }); }
      fount(f, T + 40, G, 'ghost', W * 0.7, { n: 130, size: [5.6, 1.5] }); orbs(f, T + 160, N, 'ghost', { n: 4, s: 2.6, r: 0.82 }); fling(f, T + 200, C, 'gold', 'spark', { n: 22, v: [30, 80], arc: 360, g: 20, s: 2.4 }); motes(f, T, G, HEX, W * 0.8); f.rings(G, 'ghost', { t: T + 60, n: 3, gap: 380, d: 820, r: 46, w: 1.1, form: 'ring', back: true }).snd('ghost', { t: T + 60, d: 1600, p: 0.8 });
    } },
    10306: { stone: ['#f4dc70', '#e54262', '#cee7ef'], power(f, T, N) { // Chimecho: its bells ring, and every ring can be seen
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.top + N.h * 0.5 }, GOLD = ['#fffbe4', '#ffe890', '#dcae34', '#74500c'];
      for (const [i, t] of [80, 420, 760, 1080].entries()) f.shock({ e: i % 2 ? pal('psy') : GOLD, t: T + t, d: 820, at: C, r: 50, w: 1.4, trail: 0.9, alpha: 0.8, back: true }).snd('chime', { t: T + t, p: [0.8, 1.2, 1, 1.5][i] });
      swarm(f, T + 100, N, GOLD, 'note', { n: 12, s: 5.4, r: 0.76, turns: 1 }); hoops(f, T + 80, N, GOLD, { n: 2, w: [0.5, 1.6], r: 0.72 }); for (const s of [-1, 1]) f.ribbon({ e: ['#ffffff', '#ffb8c8', '#e54262', '#8a1430'], t: T + 160, d: 1500, run: 700, path: [{ x: N.x, y: N.top }, { x: N.x + s * N.w * 0.62, y: N.top + N.h * 0.1 }, { x: N.x + s * N.w * 0.72, y: N.y }, { x: N.x + s * N.w * 0.9, y: N.foot }], w: [0.6, 1.7], wave: 1.6, gain: 0.9, back: true });
      motes(f, T, G, GOLD, W * 0.8); halo(f, T, C, 'psy', 42);
    } },
    10057: { stone: ['#9cb5ef', '#424a8c', '#ffffff'], power(f, T, N) { // Absol: white feathers in the wind, and a cut that splits the dark
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, SNOW = ['#ffffff', '#f2f6ff', '#c8d4f4', '#7c88bc'], DUSK = ['#dce4ff', '#8c9ce8', '#424a9c', '#14183c'];
      f.light({ kind: 'shadow', t: T, d: 1900, at: G, s: 34, flat: 0.3, alpha: (k) => 0.7 * swell(k, 0.15, 0.2), back: true }); swarm(f, T + 60, N, SNOW, 'feather', { n: 28, s: 5.2, r: 0.76, turns: 1.7 }); rain(f, T + 180, SNOW, 'feather', { n: 20, s: 4, vy: 16, d: 1650 });
      f.slash({ t: T + 380, at: C, a: -50, n: 2, gap: 260, turn: 100, len: high(f, N) * 1.15, w: 1.9, e: DUSK, d: 440 }); hoops(f, T + 100, N, DUSK, { n: 2, w: [0.5, 1.6], r: 0.74 }); motes(f, T, G, DUSK, W * 0.8); halo(f, T, C, DUSK, 42).snd('wind', { t: T, d: 1600, p: 0.9 });
    } },
    10307: { stone: ['#0d2d46', '#2e6195', '#e64e8c'], power(f, T, N) { // Absol Z: spirits burn like a mane behind it, and it is gone and back in a blink
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, ROSE = ['#fff0f6', '#ff8ab4', '#dc1c64', '#50082c'], NIGHT = ['#c4dcff', '#5c8cc8', '#1c3c70', '#060c20'];
      f.light({ kind: 'shadow', t: T, d: 1900, at: G, s: 40, flat: 0.3, alpha: (k) => 0.9 * swell(k, 0.15, 0.2), back: true }); fount(f, T + 40, G, NIGHT, W * 0.7, { n: 120, size: [6, 1.6] }); f.puffs({ e: ROSE, t: T + 60, n: 130, from: { x: N.x + N.dir * N.w * 0.26, y: N.top + N.h * 0.2 }, area: [5, 4], spawn: 1100, life: [360, 640], dir: N.dir > 0 ? -40 : -140, spread: 22, v: [20, 56], size: [4.8, 1.2], curl: 5, back: true });
      f.slash({ t: T + 300, at: C, a: -20, n: 4, gap: 190, turn: 52, len: high(f, N) * 1.1, w: 1.4, e: ROSE, d: 380 }).streaks({ t: T + 80, d: 1500, n: 18, a: 4, e: 'ghost', len: 24 }); swarm(f, T + 140, N, ROSE, 'feather', { n: 16, s: 4.4, r: 0.8, turns: 2 }); motes(f, T, G, ROSE, W * 0.8); halo(f, T, C, NIGHT, 44).snd('ghost', { t: T + 40, d: 1500, p: 0.6 });
    } },
    10074: { stone: ['#d6deef', '#3a3a3a', '#429cbd'], power(f, T, N) { // Glalie: its jaw broke open, and a blizzard pours out
      const G = at(N), W = wide(f, N), JAW = { x: N.x, y: N.y + N.h * 0.12 };
      f.puffs({ kind: 'smoke', gain: 0, e: ['#ffffff', '#e8f8ff', '#a8dcf4', '#5c9cc8'], t: T + 160, n: 120, from: JAW, area: [5, 3], spawn: 1050, life: [420, 740], dir: 90, spread: 88, v: [22, 64], size: [2.6, 8], curl: 4, alpha: 0.5 }); fling(f, T + 160, JAW, 'ice', 'ice', { n: 30, v: [36, 100], arc: 360, g: 40, s: 3.6, over: 600 });
      for (const s of [-1, 1]) f.spikes('ice', { t: T + 80 + (s + 1) * 70, at: { x: G.x + s * W * 0.72 * f.u, y: G.y + f.u }, n: 6, h: 22, w: 7, d: 1700, spread: 11, lean: 0.4 * s, snd: null }); rain(f, T + 80, 'snow', 'flake', { n: 50, vy: 30, vx: -22, s: 3, d: 1750 });
      hoops(f, T + 80, N, 'ice', { n: 2, w: [0.6, 1.8], r: 0.76 }); halo(f, T, G, 'ice', 44, { flat: 0.4 }).snd('ice', { t: T + 100, p: 0.6 }).snd('ice', { t: T + 460, p: 0.9 }).snd('wind', { t: T, d: 1700, p: 1.1 });
    } },
    10089: { stone: ['#c5c5c5', '#0894bd', '#e65a5a'], power(f, T, N) { // Salamence: its wings are one red blade that cuts whatever it passes
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, EDGE = ['#fff4f0', '#ff9a90', '#e03c40', '#6a0c1c'];
      f.ribbon({ e: EDGE, t: T + 120, d: 1000, run: 480, path: [{ x: N.x - N.w * 1.1, y: N.foot }, { x: N.x - N.w * 0.5, y: N.top }, { x: N.x + N.w * 0.5, y: N.top }, { x: N.x + N.w * 1.1, y: N.foot }], w: [0.8, 3.2], gain: 1.1 }).ribbon({ e: EDGE, t: T + 620, d: 1000, run: 480, path: [{ x: N.x + N.w * 1.2, y: N.y }, { x: N.x + N.w * 0.4, y: N.foot }, { x: N.x - N.w * 0.4, y: N.foot }, { x: N.x - N.w * 1.2, y: N.top }], w: [0.8, 3], gain: 1.1, back: true });
      f.streaks({ t: T + 40, d: 1700, n: 28, a: -8, e: 'fly', len: 24 }); f.twister('fly', { t: T, at: G, w: W * 0.55, h: 40, d: 1600, n: 30, k: 'puff', snd: null, veil: 0.25 }); fount(f, T + 40, G, 'dragon', W * 0.6, { n: 120 }); motes(f, T, G, EDGE, W * 0.8, { v: [20, 66] }); halo(f, T, C, 'dragon', 42).snd('wind', { t: T, d: 1700, p: 0.7 }).snd('slash', { t: T + 160, p: 0.6 }).snd('slash', { t: T + 660, p: 0.75 });
    } },
    10076: { stone: ['#84bdd6', '#cecece', '#de9c52'], power(f, T, N) { // Metagross: four arms in a field of its own, and a mind like many computers
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, IRON = ['#f4fbff', '#a8d0e8', '#4c80b0', '#182c50'], GOLD = ['#fff8e0', '#ffd87a', '#e09a2c', '#6c3c08'];
      f.rings(C, 'psy', { t: T + 60, n: 4, gap: 320, d: 860, r: 52, w: 1, back: true }).crater('rock', { t: T + 60, d: 1850, at: G, r: 0.7, w: 1.6 }); rain(f, T + 100, 'rock', 'rock', { n: 26, vy: -20, s: 3, sway: 0.4, d: 1750 }); orbs(f, T + 100, N, 'elec', { n: 4, s: 2.3, r: 0.86, turns: 1.4, d: 1700 });
      for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + (i * Math.PI) / 2, Q = { x: C.x + Math.cos(a) * N.w * 0.72, y: C.y + Math.sin(a) * N.h * 0.66 }; f.ribbon({ e: GOLD, t: T + 240 + i * 90, d: 1100, run: 360, path: [Q, C], w: [0.5, 1.5], stay: true, gain: 1.1 }).shock({ e: IRON, t: T + 420 + i * 90, d: 520, at: Q, r: 15, w: 1.2, trail: 1 }); }
      swarm(f, T + 160, N, IRON, 'shard', { n: 18, s: 3.6, r: 0.8, turns: 1.2 }); motes(f, T, G, 'psy', W * 0.8); halo(f, T, C, 'psy', 44).snd('metal', { t: T + 240, d: 900, p: 0.6 }).snd('psy', { t: T + 40, d: 1500, p: 0.6 });
    } },
    10062: { stone: ['#bdc5ff', '#8c63d6', '#ff313a'], power(f, T, N) { // Latias: down that bends the light, and red trails of its flight
      const C = { x: N.x, y: N.y };
      f.wound({ e: ['#fff4f6', '#ff9aa8', '#f0304c', '#6a0a24'], t: T + 80, d: 1500, run: 760, coil: { at: C, r: (N.w / f.u) * 0.72, r2: (N.w / f.u) * 0.6, y0: 10, y1: -14, turns: 1.8, a: 0 }, w: [0.5, 1.8], gain: 1.1 }); sky2(f, T, N, ['#ffe4f4', '#e8a8ff', '#9a6cf0', '#40208c'], 'heart', 'love');
    } },
    10063: { stone: ['#bdc5ff', '#8c63d6', '#2984f7'], power(f, T, N) { // Latios: faster than a jet, with blue trails
      const C = { x: N.x, y: N.y };
      f.wound({ e: ['#f0f8ff', '#8ac4ff', '#2474f0', '#0c1c74'], t: T + 80, d: 1500, run: 620, coil: { at: C, r: (N.w / f.u) * 0.76, r2: (N.w / f.u) * 0.56, y0: 12, y1: -14, turns: 2.4, a: 180 }, w: [0.5, 1.8], gain: 1.1 }).streaks({ t: T + 60, d: 1600, n: 26, a: -10, e: 'fly', len: 26 }); sky2(f, T, N, ['#e8f0ff', '#a8b4ff', '#6c64e8', '#24206c'], 'spark', 'psy');
    } },
    10079: { wish: [['#fffce4', '#ffec8c', '#f4b82c', '#7c4c04'], ['#f0fff4', '#8cf4b8', '#1cb478', '#04503c']], power(f, T, N) { // Rayquaza: golden streams in the wind of the high sky, and all other weather is swept away
      const G = at(N), C = { x: N.x, y: N.y }, W = wide(f, N), GOLD = ['#fffce4', '#ffec8c', '#f4b82c', '#7c4c04'], JADE = ['#f0fff4', '#8cf4b8', '#1cb478', '#04503c'];
      f.twister('fly', { t: T, at: G, w: W * 0.66, h: 54, d: 1750, n: 46, k: 'puff', snd: null, veil: 0.35 }).light({ kind: 'rays', e: JADE, t: T + 40, d: 1850, at: { x: N.x, y: 0 }, s: 66, alpha: (k) => 0.6 * swell(k, 0.25, 0.3), back: true });
      for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, y = N.top + N.h * (0.08 + 0.24 * i); f.ribbon({ e: GOLD, t: T + 60 + i * 170, d: 1150, run: 620, path: [{ x: N.x - s * N.w * 0.9, y: y + 8 * f.u }, { x: N.x - s * N.w * 0.3, y: y - 5 * f.u }, { x: N.x + s * N.w * 0.4, y: y + 5 * f.u }, { x: N.x + s * N.w, y: y - 9 * f.u }], w: [0.4, 1.5], wave: 2.2, gain: 1.15, back: i % 2 > 0 }); }
      hoops(f, T + 100, N, JADE, { n: 3, w: [0.7, 2], r: 0.7 }); fount(f, T + 40, G, 'dragon', W * 0.7, { n: 110 }); f.streaks({ t: T + 80, d: 1650, n: 24, a: -90, e: 'fly', len: 22 }); motes(f, T, G, GOLD, W, { n: 160, v: [22, 74] }); f.shock({ e: JADE, t: T + 240, d: 1000, at: C, r: 78, w: 2, trail: 1, back: true }).snd('wind', { t: T, d: 1800, p: 0.6 }).snd('roar', { t: T + 200, d: 1300, p: 0.5 });
    } },
    // Sinnoh
    10308: { stone: ['#c9bcbc', '#f8623a', '#4a4a44'], power(f, T, N) { // Staraptor: a gale of dark feathers, and its claws come down like a falling star
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, PLUME = ['#f4ecec', '#b4a6a8', '#5c5256', '#241e22'], COMB = ['#fff2ec', '#ffa486', '#f0502c', '#70180c'];
      f.twister('fly', { t: T, at: G, w: W * 0.5, h: 42, d: 1650, n: 30, k: 'puff', snd: null, veil: 0.25 }); swarm(f, T + 60, N, PLUME, 'feather', { n: 26, s: 5.4, r: 0.72, turns: 1.8 }); rain(f, T + 200, PLUME, 'feather', { n: 16, s: 4, vy: 18, vx: -10, d: 1600 });
      for (const s of [-1, 1]) f.ribbon({ e: COMB, t: T + 200 + (s + 1) * 170, d: 1000, run: 440, path: [{ x: N.x + s * N.w * 0.7, y: N.top - 4 * f.u }, { x: N.x + s * N.w * 0.56, y: N.y }, { x: N.x - s * N.w * 0.1, y: N.foot - 3 * f.u }, { x: N.x - s * N.w * 0.72, y: N.y + N.h * 0.2 }], w: [0.6, 2.4], gain: 1.1, back: s > 0 });
      f.streaks({ t: T + 40, d: 1650, n: 24, a: 62, e: 'fly', len: 22 }).shock({ e: COMB, t: T + 640, d: 760, at: G, r: 44, w: 2, flat: 0.26, back: true }).shake(T + 640, 380, 1.5); motes(f, T, G, 'fight', W * 0.7); halo(f, T, C, COMB, 42).snd('wind', { t: T, d: 1700, p: 0.9 }).snd('slash', { t: T + 220, p: 0.8 }).snd('hit', { t: T + 640, p: 0.6 });
    } },
    10088: { stone: ['#fff0b0', '#a06a4c', '#4a3434'], power(f, T, N) { // Lopunny: its ears lash out like whips, and kick follows kick
      const G = at(N), W = wide(f, N), HEAD = { x: N.x, y: N.top + N.h * 0.16 }, FUR = ['#fffbe8', '#f4dca0', '#b47c50', '#4c2c1c'];
      for (const s of [-1, 1]) f.ribbon({ e: FUR, t: T + 100 + (s + 1) * 150, d: 1000, run: 420, path: [HEAD, { x: N.x + s * N.w * 0.66, y: N.top - 3 * f.u }, { x: N.x + s * N.w * 1.04, y: N.top + N.h * 0.34 }, { x: N.x + s * N.w * 0.74, y: N.top + N.h * 0.7 }], w: [0.9, 2.6], wave: 1.1, gain: 0.95, back: s < 0 }).snd('slash', { t: T + 200 + (s + 1) * 150, p: 1.1 });
      for (const [i, [x, y]] of [[-0.72, 0.62], [0.78, 0.44], [-0.6, 0.24], [0.66, 0.8]].entries()) { const Q = { x: N.x + x * N.w, y: N.top + y * N.h }; f.shock({ e: pal('fight'), t: T + 420 + i * 230, d: 560, at: Q, r: 17, w: 1.4, trail: 1 }).sparks(Q, 'gold', { t: T + 420 + i * 230, n: 16, v: [20, 70], d: 460 }).snd('hit', { t: T + 420 + i * 230, p: 1 + i * 0.1, v: 0.6 }); }
      swarm(f, T + 120, N, FUR, 'puff', { n: 16, s: 3.6, r: 0.74, turns: 1.3 }); hoops(f, T + 80, N, 'fight', { n: 2, w: [0.5, 1.5], r: 0.76 }); motes(f, T, G, 'fight', W * 0.8); halo(f, T, G, FUR, 42, { flat: 0.4, a: 0.4 });
    } },
    10058: { stone: ['#4a56a8', '#d62a2a', '#f8d030'], power(f, T, N) { // Garchomp: its arms are scythes now; sand whirls where they cut the ground
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, EDGE = ['#fff4ea', '#ff9a78', '#dc2c2c', '#5c0c18'];
      f.twister('sand', { t: T, at: G, w: W * 0.64, h: 38, d: 1700, n: 40, k: 'puff', snd: null, veil: 0.35 }); stomp(f, T + 60, G, W * 0.6, { n: 34, e: 'ground' });
      for (const s of [-1, 1]) f.ribbon({ e: EDGE, t: T + 260 + (s + 1) * 200, d: 940, run: 380, path: [{ x: N.x + s * N.w * 0.9, y: N.top }, { x: N.x + s * N.w * 1.06, y: N.top + N.h * 0.55 }, { x: N.x + s * N.w * 0.5, y: N.foot }, { x: N.x - s * N.w * 0.2, y: N.foot + 2 * f.u }], w: [0.8, 3.2], gain: 1.1, back: s < 0 }).snd('slash', { t: T + 280 + (s + 1) * 200, p: 0.6 });
      for (const s of [-1, 1]) f.spikes('ground', { t: T + 460 + (s + 1) * 150, at: { x: G.x + s * W * 0.72 * f.u, y: G.y + f.u }, n: 5, h: 17, w: 7, d: 1300, spread: 10, lean: 0.4 * s, snd: null }); fount(f, T + 40, G, 'dragon', W * 0.5, { n: 90 }); motes(f, T, G, 'ground', W * 0.8); halo(f, T, G, 'ground', 44, { flat: 0.4 }).snd('wind', { t: T, d: 1700, p: 0.6 }).snd('rock', { t: T + 460, d: 800, p: 0.8 });
    } },
    10309: { stone: ['#4a4060', '#f04010', '#ffffff'], power(f, T, N) { // Garchomp Z: it shoots across the sky, and its blade wings leave burning lines
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, GLOW = ['#fff6ec', '#ffb07a', '#f04810', '#5c0e0c'], NIGHT = ['#ece8ff', '#9088d8', '#443a90', '#141034'];
      for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, y = N.top + N.h * (0.1 + 0.22 * i); f.ribbon({ e: i % 2 ? NIGHT : GLOW, t: T + 80 + i * 210, d: 960, run: 340, path: [{ x: N.x - s * N.w * 1.15, y: y + 9 * f.u }, { x: N.x - s * N.w * 0.3, y: y + 1 * f.u }, { x: N.x + s * N.w * 0.4, y: y - 3 * f.u }, { x: N.x + s * N.w * 1.15, y: y - 11 * f.u }], w: [0.5, 2.2], gain: 1.1, back: i > 1 }).snd('slash', { t: T + 100 + i * 210, p: 0.8 + i * 0.1, v: 0.7 }); }
      f.streaks({ t: T + 40, d: 1700, n: 30, a: -12, e: 'dragon', len: 28 }).shock({ e: NIGHT, t: T + 120, d: 900, at: C, r: 58, w: 1.8, trail: 1, back: true }).shock({ e: GLOW, t: T + 760, d: 820, at: C, r: 48, w: 1.5, trail: 1, back: true });
      swarm(f, T + 140, N, ['#ffffff', '#dce0f4', '#8c90b4', '#343452'], 'shard', { n: 16, s: 3.6, r: 0.8, turns: 2 }); fount(f, T + 40, G, 'dragon', W * 0.6, { n: 110 }); motes(f, T, G, GLOW, W * 0.8, { v: [20, 66] }); halo(f, T, C, NIGHT, 44).snd('wind', { t: T, d: 1700, p: 1.2 }).snd('boom', { t: T + 120, p: 0.9, v: 0.6 });
    } },
    10059: { stone: ['#f8b060', '#4a8cc0', '#8a2424'], power(f, T, N) { // Lucario: its aura boils over, blue fire with black streaks
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, AURA = ['#f0fbff', '#8ad0ff', '#2c84e0', '#0a2468'], INK = ['#7c8cb4', '#3c4668', '#181c30', '#05060c'];
      fount(f, T + 40, G, AURA, W * 0.62, { n: 170, size: [6, 1.6], v: [18, 48] }); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3; f.ribbon({ e: i % 2 ? AURA : INK, t: T + 120 + i * 120, d: 900, run: 460, path: [C, { x: C.x + Math.cos(a) * N.w * 0.5, y: C.y + Math.sin(a) * N.h * 0.36 }, { x: C.x + Math.cos(a + 0.5) * N.w * 0.96, y: C.y + Math.sin(a + 0.5) * N.h * 0.56 - 4 * f.u }], w: [0.5, 1.9], wave: 1.6, back: i % 2 > 0 }); }
      orbs(f, T + 140, N, AURA, { n: 3, s: 2.8, r: 0.84, turns: 1.4 }); f.rings(C, AURA, { t: T + 60, n: 4, gap: 330, d: 820, r: 48, w: 0.9, back: true }).shake(T + 80, 600, 1.2); motes(f, T, G, AURA, W * 0.8, { n: 140 }); halo(f, T, C, AURA, 44).snd('psy', { t: T + 40, d: 1500, p: 0.7 }).snd('fire', { t: T + 100, d: 1300, p: 1.1, v: 0.6 });
    } },
    10310: { stone: ['#e4e884', '#3a9cb0', '#9a9ea4'], power(f, T, N) { // Lucario Z: it wears its aura like armor, and nothing that touches it gets through
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, AURA = ['#f2ffff', '#98f0f4', '#2ca8c0', '#0c3c54'], LIME = ['#fdffe8', '#eef49c', '#b4c03c', '#48500c'];
      f.pane('shield', AURA, T + 80, 1700, [C.x, C.y, N.h * 0.76, N.h * 0.76], (k) => ({ uKind: { i: 0 }, uOpen: clamp(k * 5), uLean: 0 }), { alpha: (k) => 0.5 * clamp((1 - k) * 4), cover: 0.4, back: true }); hoops(f, T + 80, N, AURA, { n: 3, w: [0.8, 2.2], r: 0.66 });
      for (const s of [-1, 1]) for (const i of [0, 1]) f.ribbon({ e: i ? LIME : AURA, t: T + 180 + i * 300 + (s + 1) * 70, d: 1050, run: 520, path: [{ x: N.x, y: N.top + N.h * 0.3 }, { x: N.x + s * N.w * 0.5, y: N.top + N.h * (0.06 + 0.2 * i) }, { x: N.x + s * N.w * 0.9, y: N.top + N.h * (0.36 + 0.2 * i) }, { x: N.x + s * N.w * 1.08, y: N.top + N.h * (0.16 + 0.3 * i) }], w: [0.5, 1.8], wave: 1.7, back: i > 0 });
      swarm(f, T + 160, N, LIME, 'spark', { n: 16, s: 3, r: 0.74, turns: 1.5 }); f.shock({ e: AURA, t: T + 700, d: 820, at: C, r: 46, w: 1.6, trail: 1, back: true }); motes(f, T, G, LIME, W * 0.8); halo(f, T, C, AURA, 42).snd('psy', { t: T + 40, d: 1500, p: 1.1 }).snd('metal', { t: T + 260, d: 700, p: 1.1, v: 0.6 });
    } },
    10060: { stone: ['#8ca8ec', '#2e8a70', '#ffffff'], power(f, T, N) { // Abomasnow: two peaks of ice grow out of its back, and an avalanche comes down
      const G = at(N), W = wide(f, N);
      for (const s of [-1, 1]) f.spikes('ice', { t: T + 60 + (s + 1) * 80, at: { x: G.x + s * W * 0.62 * f.u, y: G.y + f.u }, n: 7, h: 30, w: 8, d: 1720, spread: 12, lean: 0.35 * s, snd: null });
      f.puffs({ kind: 'smoke', gain: 0, e: ['#ffffff', '#f2faff', '#cce4f6', '#8cb4d8'], t: T + 120, n: 110, from: { x: G.x, y: G.y - 1 * f.u }, area: [W * 1.3, 2], shape: 'line', spawn: 1050, life: [460, 760], dir: -90, spread: 78, v: [10, 40], size: [4, 11], curl: 4, alpha: 0.55 }).crater('ice', { t: T + 60, d: 1850, at: G, r: 0.8, w: 1.8 }).shake(T + 60, 900, 1.9);
      rain(f, T + 60, 'snow', 'flake', { n: 60, vy: 34, vx: -20, s: 3.2, d: 1780 }); fling(f, T + 220, { x: N.x, y: N.top + N.h * 0.3 }, 'ice', 'ice', { n: 24, v: [34, 84], arc: 160, g: 90, s: 3.8, over: 420 }); swarm(f, T + 160, N, 'grass', 'leaf', { n: 12, s: 4, r: 0.72 }); halo(f, T, G, 'ice', 46, { flat: 0.4 }).snd('ice', { t: T + 80, p: 0.5 }).snd('quake', { t: T + 60, d: 1000, v: 0.8 }).snd('wind', { t: T, d: 1700, p: 0.8 });
    } },
    10068: { stone: ['#ece8dc', '#54a890', '#e06a78'], power(f, T, N) { // Gallade: a knight with a cape in the wind, and two swords drawn to protect
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, CAPE = ['#ffffff', '#e4f6f0', '#8cccb8', '#2c6858'], BLADE = ['#fff8f8', '#ffc0c8', '#e85c74', '#701c34'];
      f.light({ kind: 'rays', e: CAPE, t: T + 60, d: 1800, at: { x: N.x, y: 0 }, s: 60, alpha: (k) => 0.42 * swell(k, 0.25, 0.3), back: true }); for (let i = 0; i < 4; i++) f.ribbon({ e: CAPE, t: T + 80 + i * 110, d: 1400, run: 640, path: [{ x: N.x - N.dir * N.w * 0.08, y: N.top + N.h * 0.3 }, { x: N.x - N.dir * N.w * 0.5, y: N.top + N.h * (0.28 + i * 0.1) }, { x: N.x - N.dir * N.w * 0.9, y: N.top + N.h * (0.5 + i * 0.1) }, { x: N.x - N.dir * N.w * 1.2, y: N.top + N.h * (0.36 + i * 0.16) }], w: [0.6, 2.1], wave: 1.6, gain: 0.85, back: true });
      f.slash({ t: T + 380, at: C, a: -52, n: 2, gap: 330, turn: 104, len: high(f, N) * 1.05, w: 1.6, e: BLADE, d: 460 }); swarm(f, T + 160, N, BLADE, 'petal', { n: 18, s: 3.6, r: 0.76, turns: 1.3 }); hoops(f, T + 80, N, 'psy', { n: 2, w: [0.4, 1.3], r: 0.72 });
      motes(f, T, G, CAPE, W * 0.8, { n: 130 }); halo(f, T, C, CAPE, 42, { a: 0.4 }).snd('metal', { t: T + 340, d: 600, p: 1.7 }).snd('metal', { t: T + 680, d: 600, p: 2, v: 0.7 }).snd('wind', { t: T, d: 1500, p: 1.1, v: 0.7 });
    } },
    10285: { stone: ['#8cc4ec', '#ffffff', '#7a6ad8'], power(f, T, N) { // Froslass: it comes with the mist of a snowy night, and what it breathes on freezes
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, FROST = ['#ffffff', '#dcf2ff', '#8cc4f0', '#3c6cb0'], SOUL = ['#f4f0ff', '#b4a4f8', '#6c54d0', '#241868'];
      f.puffs({ kind: 'smoke', gain: 0, e: ['#ffffff', '#ecf6ff', '#bcd8f4', '#8498d0'], t: T, n: 90, from: { x: G.x, y: G.y + f.u }, area: [W * 1.3, 2], shape: 'line', spawn: 1050, life: [520, 860], dir: -90, spread: 74, v: [5, 22], size: [5, 12], curl: 4, alpha: 0.55, back: true }); fount(f, T + 60, G, SOUL, W * 0.66, { n: 100 }); orbs(f, T + 140, N, SOUL, { n: 4, s: 2.3, r: 0.84, turns: 1 });
      f.wound({ e: FROST, t: T + 100, d: 1500, run: 760, coil: { at: G, r: W * 0.74, r2: W * 0.5, y0: 0, y1: -high(f, N) * 1.02, turns: 2, a: 0 }, w: [0.5, 1.8], gain: 1 }); swarm(f, T + 180, N, FROST, 'ice', { n: 16, s: 3.4, r: 0.72 }); rain(f, T + 60, 'snow', 'flake', { n: 50, vy: 20, vx: -10, s: 3, d: 1780 });
      f.rings(C, FROST, { t: T + 80, n: 3, gap: 420, d: 880, r: 48, w: 0.9, back: true }); halo(f, T, C, FROST, 42).snd('ice', { t: T + 120, p: 1.1 }).snd('ghost', { t: T + 60, d: 1500, p: 1.2, v: 0.6 }).snd('wind', { t: T, d: 1700, p: 1.2, v: 0.7 });
    } },
    10311: { stone: ['#d02c10', '#c8c8c8', '#ffc01c'], power(f, T, N) { // Heatran: its body melts, and molten iron sprays out with hissing steam
      const G = at(N), W = wide(f, N), TOP = { x: N.x, y: N.top + N.h * 0.2 }, IRON = ['#ffffff', '#dcdcdc', '#949494', '#3c3a3c'];
      f.crater('lava', { t: T + 20, d: 1900, at: G, r: 1.1, w: 2.6 }).shake(T + 40, 900, 1.9); for (const s of [-1, 1]) { f.puffs({ e: 'lava', t: T + 100 + (s + 1) * 70, n: 100, from: { x: G.x + s * W * 0.62 * f.u, y: G.y }, area: [2.5, 1], spawn: 1000, life: [420, 700], dir: -90 + s * 12, spread: 12, v: [34, 78], g: [0, 46], size: [4.4, 1.6], back: true }); f.splash({ x: G.x + s * W * 0.56 * f.u, y: G.y }, 'lava', { t: T + 300 + (s + 1) * 110, s: 1, d: 950 }); }
      for (const s of [-1, 1]) f.puffs({ kind: 'smoke', gain: 0, e: pal('steam'), t: T + 260, n: 40, from: { x: TOP.x + s * N.w * 0.16, y: TOP.y }, area: [2, 1], spawn: 850, life: [420, 740], dir: -90 + s * 34, spread: 15, v: [30, 66], drag: 1.6, size: [2.4, 9], curl: 4, alpha: 0.5, back: true }); fling(f, T + 180, TOP, 'lava', 'rock', { n: 22, v: [36, 86], arc: 120, g: 100, s: 3, over: 600 });
      swarm(f, T + 160, N, IRON, 'shard', { n: 16, s: 3.8, r: 0.72, turns: 1 }); motes(f, T, G, 'fire', W, { n: 150 }); halo(f, T, G, 'lava', 48, { flat: 0.4 }).snd('fire', { t: T, d: 1700, p: 0.45 }).snd('metal', { t: T + 120, d: 900, p: 0.4 }).snd('wind', { t: T + 260, d: 900, p: 1.5, v: 0.5 });
    } },
    10312: { stone: ['#2c2c2c', '#ffffff', '#ff28e0'], power(f, T, N) { // Darkrai: the eye of the nightmare opens, and darkness creeps over the ground
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, EYE = ['#fff0fc', '#ff8cf0', '#e01cb8', '#50084c'], VOID = ['#a8a0d0', '#4c4474', '#1c1834', '#06040e'];
      f.light({ kind: 'shadow', t: T, d: 1900, at: G, s: 50, flat: 0.32, alpha: (k) => 0.95 * swell(k, 0.15, 0.2), back: true }).light({ kind: 'shadow', t: T, d: 1900, at: C, s: 56, alpha: (k) => 0.55 * swell(k, 0.2, 0.25), back: true }); fount(f, T + 40, G, VOID, W * 0.8, { n: 130, kind: 'smoke', size: [4, 9], v: [10, 34], a: 0.6 });
      for (let i = 0; i < 8; i++) { const s = i % 2 ? 1 : -1, q = (Math.floor(i / 2) + 1) / 4; f.ribbon({ e: i % 4 < 2 ? VOID : EYE, t: T + 100 + i * 90, d: 1150, run: 620, path: [{ x: N.x, y: N.foot }, { x: N.x + s * N.w * 0.5 * q, y: N.foot - N.h * 0.25 }, { x: N.x + s * N.w * (0.4 + 0.5 * q), y: N.foot - N.h * (0.3 + 0.5 * (1 - q)) }, { x: N.x + s * N.w * (0.5 + 0.7 * q), y: N.top + N.h * (0.55 - 0.5 * (1 - q)) }], w: [0.5, 1.9], wave: 2.2, gain: 0.95, back: i < 6 }); }
      f.rings(C, EYE, { t: T + 120, n: 3, gap: 430, d: 900, r: 50, w: 1, back: true }); orbs(f, T + 160, N, 'dark', { n: 5, s: 2.5, r: 0.86, turns: 0.9 }); motes(f, T, G, EYE, W * 0.8); halo(f, T + 60, C, EYE, 34, { a: 0.4 }).snd('ghost', { t: T + 20, d: 1700, p: 0.5 }).snd('psy', { t: T + 120, d: 1400, p: 0.5, v: 0.7 });
    } },
    // Unova
    10286: { stone: ['#dc5050', '#3c3838', '#f4cc3c'], power(f, T, N) { // Emboar: it whirls its staff of fire, and the flames on its shoulders flare up like banners
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, BLAZE = ['#fff6c0', '#ffc838', '#ec3a1c', '#6c0c0c'], SOOT = ['#b8a8a4', '#5c504e', '#2c2626', '#0c0a0a'];
      for (const s of [-1, 1]) for (const i of [0, 1]) f.ribbon({ e: BLAZE, t: T + 80 + i * 240 + (s + 1) * 60, d: 1250, run: 560, path: [{ x: N.x + s * N.w * 0.24, y: N.top + N.h * 0.42 }, { x: N.x + s * N.w * (0.62 + 0.1 * i), y: N.top + N.h * 0.3 }, { x: N.x + s * N.w * (0.74 + 0.14 * i), y: N.top - N.h * 0.02 }, { x: N.x + s * N.w * (0.98 + 0.1 * i), y: N.top - N.h * (0.16 - 0.14 * i) }], w: [1.2, 3.4], wave: 1.8, speed: 1.6, back: i > 0 });
      f.wound({ e: BLAZE, t: T + 120, d: 1500, run: 820, coil: { at: { x: C.x, y: C.y + 2 * f.u }, r: W * 0.78, r2: W * 0.7, y0: 0, y1: -3, turns: 2.2, a: 0 }, w: [0.8, 2.4], gain: 1.05 }); f.crater('lava', { t: T + 40, d: 1850, at: G, r: 0.8, w: 2 }).shake(T + 40, 620, 1.5); fount(f, T + 40, G, 'fire', W * 0.6, { n: 130, size: [5.4, 1.4], v: [14, 42] });
      f.puffs({ kind: 'smoke', gain: 0, e: SOOT, t: T + 160, n: 34, from: { x: N.x, y: N.top + N.h * 0.2 }, area: [W * 0.4, 1], shape: 'line', spawn: 900, life: [480, 780], dir: -90, spread: 24, v: [14, 34], size: [3, 8], curl: 4, alpha: 0.4, back: true }); motes(f, T, G, 'fire', W * 0.9, { n: 160, v: [18, 62] }); halo(f, T, G, 'fire', 46, { flat: 0.4 }).snd('fire', { t: T, d: 1700, p: 0.55 }).snd('whoosh', { t: T + 120, d: 700, p: 0.7 }).snd('roar', { t: T + 300, d: 800, p: 0.5, v: 0.6 });
    } },
    10287: { stone: ['#b4b8b8', '#4c3c3c', '#f05040'], power(f, T, N) { // Excadrill: its three drills turn at full speed and tear the ground open
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, IRON = ['#ffffff', '#dce2e6', '#98a2aa', '#40464c'], RED = ['#fff0e8', '#ff9a80', '#ec4430', '#661410'];
      stomp(f, T + 60, G, W * 0.6, { n: 52, e: 'ground' }); f.crater('ground', { t: T + 40, d: 1850, at: G, r: 1.05, w: 2.4 }).shake(T + 60, 1100, 1.7);
      for (const i of [0, 1]) f.wound({ e: i ? RED : IRON, t: T + 80 + i * 120, d: 1500, run: 700, coil: { at: { x: N.x, y: N.foot }, r: W * (0.82 - 0.06 * i), r2: W * 0.12, y0: 0, y1: -high(f, N) * 1.16, turns: 3.4, a: i * 180 }, w: [0.7, 2.1], gain: 1.05 });
      for (const s of [-1, 1]) fling(f, T + 120, { x: G.x + s * W * 0.62 * f.u, y: G.y }, 'ground', 'rock', { n: 20, v: [34, 92], a: -90 + s * 22, arc: 60, g: 110, s: 3.4, over: 760 }); f.sparks({ x: G.x, y: G.y - 2 * f.u }, 'gold', { t: T + 160, n: 60, v: [26, 92], d: 620, spawn: 900 }); swarm(f, T + 160, N, IRON, 'shard', { n: 14, s: 3.2, r: 0.76, turns: 1.8 });
      halo(f, T, G, RED, 42, { flat: 0.4, a: 0.4 }); motes(f, T, G, 'ground', W * 0.8, { n: 100 }).snd('metal', { t: T + 80, d: 1300, p: 0.6 }).snd('quake', { t: T + 60, d: 1200, v: 0.8 }).snd('rock', { t: T + 220, d: 900, p: 0.9 });
    } },
    10069: { stone: ['#fbe4e4', '#f0688c', '#f8f4c0'], power(f, T, N) { // Audino: soft light and the beat of a kind heart; whoever hears it feels well
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, SILK = ['#ffffff', '#fff2f4', '#ffc8d6', '#d8849c'], CREAM = ['#ffffff', '#fffbe0', '#f8eeb0', '#c0a860'];
      f.light({ kind: 'rays', e: SILK, t: T + 60, d: 1800, at: { x: N.x, y: 0 }, s: 58, alpha: (k) => 0.42 * swell(k, 0.28, 0.3), back: true }); for (const [i, t] of [0, 190, 640, 830].entries()) f.rings(C, i % 2 ? SILK : CREAM, { t: T + 100 + t, n: 1, d: 860, r: 46, w: 0.9, back: true });
      for (const s of [-1, 1]) f.ribbon({ e: SILK, t: T + 140 + (s + 1) * 90, d: 1350, run: 700, path: [{ x: N.x + s * N.w * 0.3, y: N.top + N.h * 0.1 }, { x: N.x + s * N.w * 0.84, y: N.top + N.h * 0.12 }, { x: N.x + s * N.w * 0.72, y: N.top + N.h * 0.66 }, { x: N.x + s * N.w * 1.06, y: N.top + N.h * 0.92 }], w: [0.5, 1.9], wave: 1.5, gain: 0.95, back: s < 0 });
      rain(f, T + 80, 'heal', 'spark', { n: 22, vy: -22, s: 2.8, sway: 2.4, d: 1760 }); swarm(f, T + 140, N, 'love', 'heart', { n: 12, s: 3.4, r: 0.72, turns: 1.1 }); swarm(f, T + 60, N, CREAM, 'feather', { n: 14, s: 3.8, r: 0.84 });
      motes(f, T, G, CREAM, W * 0.9, { n: 130 }); halo(f, T, C, SILK, 42).snd('heal', { t: T + 80, p: 1 }).snd('chime', { t: T + 240, p: 1.2 }).snd('chime', { t: T + 740, p: 1.5, v: 0.7 });
    } },
    10288: { stone: ['#807080', '#a8489c', '#58f0d0'], power(f, T, N) { // Scolipede: venom glows in its horns, and it is too fast for the eye
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, GLOW = ['#f4fffc', '#98fce4', '#2cd8b0', '#0c5448'], VENOM = ['#ffe8ff', '#f08cf0', '#b83cb0', '#4c1050'];
      for (const s of [-1, 1]) f.spikes('poison', { t: T + 100 + (s + 1) * 90, at: { x: G.x + s * W * 0.66 * f.u, y: G.y + f.u }, n: 6, h: 24, w: 6, d: 1620, spread: 12, lean: 0.4 * s, snd: null });
      for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, y = N.foot - N.h * (0.08 + 0.2 * i); f.ribbon({ e: i % 2 ? VENOM : GLOW, t: T + 160 + i * 190, d: 900, run: 320, path: [{ x: N.x - s * N.w * 1.02, y: y + 3 * f.u }, { x: N.x - s * N.w * 0.3, y: y - 1 * f.u }, { x: N.x + s * N.w * 0.4, y: y + 1 * f.u }, { x: N.x + s * N.w * 1.02, y: y - 5 * f.u }], w: [0.5, 2], gain: 1.1, back: i > 1 }).snd('whoosh', { t: T + 160 + i * 190, p: 1.1 + i * 0.1, v: 0.7 }); }
      f.streaks({ t: T + 40, d: 1650, n: 22, a: 0, e: 'poison', len: 24 }); fount(f, T + 40, G, VENOM, W * 0.7, { n: 90, kind: 'smoke', size: [3, 7], v: [8, 28], a: 0.5 }); rain(f, T + 100, 'poison', 'bubble', { n: 22, vy: -24, s: 3.4, spin: 0, d: 1700 }); orbs(f, T + 140, N, GLOW, { n: 3, s: 2, r: 0.8, turns: 1.6 });
      motes(f, T, G, GLOW, W * 0.9, { n: 130, v: [18, 58] }); halo(f, T, G, VENOM, 44, { flat: 0.4 }).snd('goo', { t: T + 80, d: 900, p: 0.6 }).snd('bubble', { t: T + 200, d: 1200, p: 0.8, v: 0.7 });
    } },
    10289: { stone: ['#ece8e8', '#e89058', '#6a5450'], power(f, T, N) { // Scrafty: its old skin bursts off, and it kicks at the sky
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, SKIN = ['#ffffff', '#f0ecf0', '#c0b8c4', '#686070'], HIDE = ['#fff2e0', '#ffb878', '#ec6c24', '#70280c'];
      fling(f, T + 60, C, SKIN, 'shard', { n: 38, v: [30, 88], arc: 300, g: 44, s: 4.6, area: [W * 0.3, high(f, N) * 0.3], d: [800, 1400], over: 260 }); f.puffs({ kind: 'smoke', gain: 0, e: SKIN, t: T + 40, n: 40, from: C, area: [W * 0.4, high(f, N) * 0.3], spawn: 260, life: [460, 820], dir: -90, spread: 180, v: [10, 34], drag: 2, size: [3, 9], alpha: 0.5, back: true }).shock({ e: SKIN, t: T + 60, d: 820, at: C, r: 48, w: 1.6, trail: 1, back: true });
      for (const [i, s] of [-1, 1, -1].entries()) { f.ribbon({ e: i % 2 ? SKIN : HIDE, t: T + 420 + i * 270, d: 800, run: 300, path: [{ x: N.x - s * N.w * 0.5, y: N.foot - 2 * f.u }, { x: N.x + s * N.w * 0.5, y: N.foot - N.h * 0.1 }, { x: N.x + s * N.w * 1.02, y: N.top + N.h * 0.56 }, { x: N.x + s * N.w * 0.66, y: N.top - 3 * f.u }], w: [0.8, 3], gain: 1.1, back: i === 1 }).snd('slash', { t: T + 420 + i * 270, p: 0.7 + i * 0.12 }); }
      stomp(f, T + 300, G, W * 0.6, { n: 26 }); hoops(f, T + 80, N, 'dark', { n: 2, w: [0.6, 1.8], r: 0.78 }); motes(f, T, G, 'fight', W * 0.9); halo(f, T, C, HIDE, 42, { a: 0.45 }).snd('shatter', { t: T + 60, d: 500, p: 0.7, v: 0.7 }).snd('hit', { t: T + 300, p: 0.6 });
    } },
    10290: { stone: ['#ffffff', '#1c5468', '#f4d04c'], power(f, T, N) { // Eelektross: it swims through the air now, in a current of its own
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, DEEP = ['#e8fbff', '#74bcd0', '#20647c', '#08222e'], SPARK = ['#fffff0', '#fff09c', '#f4cc30', '#8c6404'];
      for (let i = 0; i < 4; i++) { const s = i % 2 ? 1 : -1, y = N.y + N.h * (0.36 * (i - 1.5)); f.ribbon({ e: i % 2 ? SPARK : DEEP, t: T + 60 + i * 150, d: 1350, run: 760, path: [{ x: N.x - s * N.w * 1, y }, { x: N.x - s * N.w * 0.4, y: y - 11 * f.u }, { x: N.x + s * N.w * 0.3, y: y + 11 * f.u }, { x: N.x + s * N.w * 1, y: y - 5 * f.u }], w: [0.6, 2.3], wave: 2.4, speed: 1.6, back: i % 3 > 0 }); }
      strike(f, T + 260, G, [-38, 40], { e: SPARK, gap: 560, w: 1 }); f.wound({ e: DEEP, t: T + 100, d: 1500, run: 800, coil: { at: G, r: W * 0.62, r2: W * 0.5, y0: 0, y1: -high(f, N) * 1.1, turns: 2, a: 0 }, w: [0.7, 2.2], gain: 1 }); orbs(f, T + 140, N, SPARK, { n: 4, s: 2.2, r: 0.76, turns: 1.5 });
      f.sparks(C, 'elec', { t: T + 60, n: 70, v: [24, 84], d: 620, spawn: 1000 }); rain(f, T + 80, 'bubble', 'bubble', { n: 20, vy: -24, s: 3, spin: 0, d: 1740 }); motes(f, T, G, SPARK, W * 0.8, { n: 130 }); halo(f, T, C, DEEP, 44).snd('zap', { t: T + 60, d: 1200, p: 0.7 }).snd('thunder', { t: T + 260, p: 1.1, v: 0.6 }).snd('water', { t: T, d: 1600, p: 0.7, v: 0.6 });
    } },
    10291: { stone: ['#6c38f8', '#2c2c30', '#f4fbff'], power(f, T, N) { // Chandelure: all its candles light up, and lost souls come to them
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.y }, SOUL = ['#f8f4ff', '#b89cff', '#6a3cf4', '#240c78'];
      f.light({ kind: 'shadow', t: T, d: 1900, at: G, s: 48, flat: 0.32, alpha: (k) => 0.85 * swell(k, 0.15, 0.2), back: true });
      for (const [i, [x, y]] of [[-0.78, 0.3], [0.78, 0.3], [-0.56, 0.02], [0.56, 0.02], [-0.96, 0.66], [0.96, 0.66]].entries()) { const Q = { x: N.x + x * N.w, y: N.top + y * N.h }; f.puffs({ e: SOUL, t: T + 80 + i * 110, n: 44, from: Q, area: [1, 0.6], spawn: 1150 - i * 90, life: [300, 520], dir: -90, spread: 10, v: [12, 30], g: [0, -18], size: [3.4, 0.9], curl: 5, back: i > 3 }).snd('fire', { t: T + 80 + i * 110, d: 260, p: 1.3, v: 0.4 }); }
      for (const s of [-1, 1]) f.ribbon({ e: SOUL, t: T + 220 + (s + 1) * 160, d: 1250, run: 700, path: [{ x: N.x + s * N.w * 1.2, y: N.foot }, { x: N.x + s * N.w * 0.94, y: N.y }, { x: N.x + s * N.w * 0.36, y: N.foot - N.h * 0.2 }, { x: N.x, y: N.top + N.h * 0.3 }], w: [0.5, 1.9], wave: 2.2, gain: 1, back: true });
      fount(f, T + 40, G, SOUL, W * 0.7, { n: 120, size: [5, 1.4] }); swarm(f, T + 160, N, 'ghost', 'ghosty', { n: 7, s: 4.2, r: 0.84, turns: 1 }); f.rings(C, SOUL, { t: T + 100, n: 3, gap: 430, d: 900, r: 48, w: 0.9, back: true }); motes(f, T, G, SOUL, W * 0.9, { n: 140 }); halo(f, T, C, SOUL, 44).snd('ghost', { t: T + 40, d: 1600, p: 0.8 }).snd('chime', { t: T + 240, p: 0.5, v: 0.6 });
    } },
    10313: { stone: ['#78a8b0', '#f0d070', '#a050b0'], power(f, T, N) { // Golurk: the seal on its chest breaks, and the power inside streams out as wings
      const G = at(N), W = wide(f, N), C = { x: N.x, y: N.top + N.h * 0.4 }, GOLD = ['#fffff0', '#fff6a8', '#f0d050', '#8c6c14'], VIOLET = ['#fbeaff', '#e49cf4', '#b450cc', '#441054'];
      for (const s of [-1, 1]) for (const i of [0, 1, 2]) f.ribbon({ e: i === 1 ? GOLD : VIOLET, t: T + 120 + i * 130, d: 1350, run: 520, path: [{ x: C.x + s * N.w * 0.14, y: C.y }, { x: C.x + s * N.w * (0.44 + 0.08 * i), y: N.top + N.h * (0.02 + 0.16 * i) }, { x: C.x + s * N.w * (0.78 + 0.06 * i), y: N.top - N.h * (0.14 - 0.18 * i) }, { x: C.x + s * N.w * (0.94 + 0.06 * i), y: N.top + N.h * (0.14 + 0.22 * i) }], w: [1.3, 3.2], wave: 1.3, speed: 1.4, back: true });
      f.crater(GOLD, { t: T + 40, d: 1850, at: G, r: 0.95, w: 2.2 }).shake(T + 60, 820, 2); stomp(f, T + 60, G, W * 0.6, { n: 36 }); f.shock({ e: GOLD, t: T + 100, d: 840, at: C, r: 50, w: 1.8, trail: 1, back: true }); fling(f, T + 120, C, 'rock', 'rock', { n: 16, v: [30, 78], arc: 220, g: 100, s: 3, over: 200 });
      hoops(f, T + 160, N, GOLD, { n: 2, w: [0.5, 1.5], r: 0.66 }); fount(f, T + 40, G, VIOLET, W * 0.6, { n: 100 }); motes(f, T, G, GOLD, W * 0.9, { n: 150, v: [16, 58] }); halo(f, T, C, VIOLET, 46).snd('boom', { t: T + 100, p: 0.5, v: 0.8 }).snd('ghost', { t: T + 100, d: 1500, p: 0.5, v: 0.7 }).snd('metal', { t: T + 60, d: 900, p: 0.4 });
    } },
    // Primal Reversion (forms.js). e: the element that floods the scene, mark: the sign on the orb.
    10077: { primal: true, e: 'sea', mark: 'alpha', power(f, T, N) { // Kyogre: the sea rises, and heavy rain falls
      const G = at(N), W = wide(f, N), DEEP = ['#f4ffff', '#8ce0ff', '#2070f0', '#081c70'];
      for (const s of [-1, 1]) for (const [x, h, w] of [[0.62, 44, 3.8], [0.98, 30, 2.8]]) geyser(f, T + 60 + (s + 1) * 50 + (x > 0.9 ? 150 : 0), { x: G.x + s * W * x * f.u, y: G.y }, { e: 'sea', h, w, lean: s * 7 });
      rain(f, T + 40, 'water', 'drop', { n: 110, vy: 100, vx: -12, s: 1.8, sway: 0, spin: 0, d: 1800 }); hoops(f, T + 80, N, DEEP, { n: 3, w: [1, 2.8], r: 0.68 }); strike(f, T + 420, G, [-40, 42], { gap: 560, w: 1 }); motes(f, T, G, 'gold', W * 0.8, { n: 90 }); halo(f, T, G, DEEP, 50, { flat: 0.4 }).snd('water', { t: T, d: 1800, p: 0.4 });
    } },
    10078: { primal: true, e: 'lava', mark: 'omega', power(f, T, N) { // Groudon: magma breaks out of the land, under a burning sun
      const G = at(N), W = wide(f, N), S = f.pt(0.82, 0.13);
      f.light({ kind: 'flare', e: pal('light'), t: T + 60, d: 1800, at: S, s: 34, alpha: (k) => 0.6 * swell(k, 0.3, 0.25), back: true }).light({ kind: 'rays', e: pal('fire'), t: T + 60, d: 1800, at: S, s: 70, alpha: (k) => 0.55 * swell(k, 0.3, 0.25), back: true }).crater('lava', { t: T + 20, d: 1900, at: G, r: 1.25, w: 2.8 }).shake(T + 20, 900, 2.2);
      for (const s of [-1, 1]) { f.puffs({ e: 'fire', t: T + 80 + (s + 1) * 60, n: 130, from: { x: G.x + s * W * 0.74 * f.u, y: G.y }, area: [2.5, 1], spawn: 1050, life: [420, 700], dir: -90 + s * 6, spread: 9, v: [44, 96], g: [0, 40], size: [5, 1.8], back: true }); f.splash({ x: G.x + s * W * 0.6 * f.u, y: G.y }, 'lava', { t: T + 260 + (s + 1) * 100, s: 1, d: 950 }); }
      rain(f, T + 160, 'lava', 'rock', { n: 26, vy: -24, s: 3.2, sway: 0.4, d: 1700 }); fount(f, T + 40, G, 'fire', W * 0.75, { n: 150, size: [6, 1.6] }); motes(f, T, G, 'fire', W, { n: 180, v: [20, 72] }); halo(f, T, G, 'lava', 50, { flat: 0.4 }).snd('fire', { t: T, d: 1700, p: 0.4 }).snd('rock', { t: T + 40, d: 900, p: 0.6 });
    } },
  };

  // ---------- Terastallizing ----------
  // color: of the crystals. bits: what flies around the Pokémon as they break ([element, shape]).
  const R = {
    Normal: { color: '#e4dccb', bits: ['normal', 'star'] }, Fire: { color: '#ff5638' }, Water: { color: '#3c96ff', bits: ['bubble', 'bubble'] }, Electric: { color: '#ffce1e', bits: ['elec', 'spark'] },
    Grass: { color: '#46d04a', bits: ['grass', 'leaf'] }, Ice: { color: '#7ae2ff', bits: ['ice', 'flake'] }, Fighting: { color: '#ff8a2a', bits: ['fight', 'spark'] }, Poison: { color: '#b452f0', bits: ['poison', 'bubble'] },
    Ground: { color: '#d68a48', bits: ['ground', 'rock'] }, Flying: { color: '#8cbcff', bits: ['feather', 'feather'] }, Psychic: { color: '#ff5a9c', bits: ['psy', 'glow'] }, Bug: { color: '#b4d428', bits: ['bug', 'glow'] },
    Rock: { color: '#d2bc88', bits: ['rock', 'rock'] }, Ghost: { color: '#8c5ad2', bits: ['ghost', 'flame'] }, Dragon: { color: '#5a6cff', bits: ['dragon', 'flame'] }, Dark: { color: '#6c5a80', bits: ['dark', 'cloud'] },
    Steel: { color: '#9cc4d8', bits: ['steel', 'metal'] }, Fairy: { color: '#ff8af0', bits: ['fairy', 'star'] },
  };

  // ---------- Gigantamax ----------
  const D = {
    10195(f, T, N) { // Venusaur: vines as thick as trees, and petals
      vines(f, T - 60, { x: N.x, y: f.h }, { n: 8, from: 24, h: 46, reach: 26, w: 3, d: 1640 }); rain(f, T, 'petal', 'petal', { n: 54, vy: 24, s: 5, d: 1550 }); rain(f, T, 'grass', 'leaf', { n: 18, vy: 22, s: 4, d: 1550 }); motes(f, T, at(N), 'lime', 44, { n: 160, v: [18, 60], d: 750 });
      halo(f, T, at(N), 'grass', 60, { flat: 0.5, d: 1550 });
    },
    10196(f, T, N) { // Charizard: its wings, horn and belly are on fire, and so is everything around it
      const u = f.u, W = f.w / u;
      f.light({ kind: 'rays', e: 'fire', t: T - 60, d: 1600, at: { x: N.x, y: 0.42 * f.h }, s: 62, alpha: (k) => 0.7 * swell(k, 0.2, 0.3), back: true });
      for (const s of [-1, 1]) f.puffs({ e: 'fire', t: T - 60, n: 200, from: { x: N.x + s * W * 0.39 * u, y: 1.04 * f.h }, area: [6, 2], spawn: 950, life: [420, 680], dir: -90, spread: 7, v: [52, 104], g: [0, -20], size: [10, 2.6], curl: 9, gain: 0.95, back: true })
        .ribbon({ e: 'fire', t: T + 120 + (s + 1) * 60, d: 1150, run: 520, path: [{ x: N.x + s * 8 * u, y: 0.9 * f.h }, { x: N.x + s * 46 * u, y: 0.8 * f.h }, { x: N.x + s * 40 * u, y: 0.2 * f.h }, { x: N.x + s * 12 * u, y: 0.03 * f.h }], w: [3.4, 1.4], wave: 2, speed: 2 });
      f.puffs({ e: 'fire', t: T - 40, n: 120, from: { x: N.x, y: f.h * 1.01 }, area: [W * 0.5, 2], shape: 'line', spawn: 950, life: [380, 640], dir: -90, spread: 12, v: [16, 42], g: [0, -24], size: [7, 2], curl: 6, alpha: 0.8, back: true })
        .puffs({ kind: 'ember', e: 'fire', t: T, n: 240, from: { x: N.x, y: f.h }, area: [W * 0.5, 4], spawn: 700, life: [450, 800], dir: -90, spread: 22, v: [30, 95], size: [0.65, 0.25], stretch: 0.02, curl: 14, gain: 2.1 }).snd('fire', { t: T, d: 1400, p: 0.45 });
    },
    10197(f, T, N) { // Blastoise: water shoots into the sky from all its cannons
      const u = f.u, W = f.w / u;
      [-0.36, 0.36, -0.45, 0.45].forEach((x, i) => geyser(f, T + i * 80, { x: N.x + x * W * u, y: 1.0 * f.h }, { h: i < 2 ? 42 : 29, w: i < 2 ? 4.4 : 3, lean: Math.sign(x) * 4, d: 1500 - i * 80 })); rain(f, T + 260, 'water', 'drop', { n: 80, vy: 80, s: 2.6, sway: 0.3, spin: 0, d: 1290 });
      halo(f, T, at(N), 'water', 60, { flat: 0.5, d: 1550 }).snd('water', { t: T, d: 1400, p: 0.4 });
    },
    10198(f, T, N) { // Butterfree: glowing scales snow from its wings
      const u = f.u; for (const s of [-1, 1]) f.puffs({ kind: 'ember', e: s < 0 ? pal('lime') : ['#f4ffff', '#9af4ff', '#4cc8f0', '#1a6aa8'], t: T, n: 170, from: { x: N.x + s * N.w * 0.32, y: N.top + N.h * 0.4 }, area: [14, 12], spawn: 850, life: [500, 700], dir: 90, spread: 70, v: [6, 26], g: [0, 16], size: [0.8, 0.35], curl: 12, gain: 1.6 });
      swarm(f, T, N, 'spore', 'glow', { n: 28, s: 3, r: 0.6, d: 1400 }); for (const s of [-1, 1]) f.shock({ e: pal('lime'), t: T + 120 + (s + 1) * 200, d: 900, at: { x: N.x + s * N.w * 0.25, y: N.top + N.h * 0.4 }, r: 44, w: 1.3, trail: 1, alpha: 0.45, back: true });
      halo(f, T, { x: N.x, y: N.top + N.h * 0.45 }, 'lime', 56, { a: 0.3, d: 1550 }).snd('chime', { t: T + 100, p: 0.7 }).snd('wind', { t: T, d: 1400, p: 0.6 });
    },
    10199(f, T, N) { // Pikachu: its tail is a bolt of lightning
      const G = { x: N.x, y: 0.97 * f.h }; strike(f, T + 40, G, [-36, 37, -28, 30], { gap: 280, w: 1.7, d: 560 }); motes(f, T, G, 'elec', 46, { n: 190, v: [20, 80], d: 750 }); f.sparks({ x: N.x, y: N.y }, 'elec', { t: T, n: 90, v: [30, 110], d: 800, spawn: 600 }); halo(f, T, { x: N.x, y: N.y }, 'elec', 58, { d: 1550, a: 0.42 });
    },
    10200(f, T, N) { // Meowth: gold rains down
      rain(f, T, 'gold', 'coin', { n: 60, vy: 62, s: 5, sway: 0.5, spin: 6, d: 1550, share: 0.4 }); fling(f, T, { x: N.x, y: f.h }, 'gold', 'coin', { n: 36, v: [50, 130], arc: 110, g: 90, s: 4.6, area: [30, 1], d: [800, 1300] });
      f.light({ kind: 'rays', e: pal('gold'), t: T - 40, d: 1580, at: { x: N.x, y: 0.4 * f.h }, s: 60, alpha: (k) => 0.7 * swell(k, 0.2, 0.3), back: true }); motes(f, T, at(N), 'gold', 46, { n: 170, v: [18, 66], d: 750 }); f.snd('coin', { t: T + 60, d: 900 }).snd('coin', { t: T + 420, d: 900, p: 0.8 });
    },
    10201(f, T, N) { // Machamp: four fists full of power
      const u = f.u, G = at(N); fount(f, T - 40, { x: N.x, y: f.h }, ['#fff4dc', '#ffc06a', '#f2682a', '#8a1b12'], 40, { n: 190, size: [8, 2.2], v: [34, 86], d: 850, life: [360, 640], front: 0.25 });
      [[-0.4, 0.3], [0.4, 0.3], [-0.38, 0.62], [0.38, 0.62]].forEach(([x, y], i) => { const P = { x: N.x + x * N.w, y: N.top + y * N.h }; f.shock({ e: pal('fight'), t: T + 120 + i * 150, d: 640, at: P, r: 24, w: 1.6, trail: 1 }).light({ kind: 'flare', e: pal('fight'), t: T + 60 + i * 150, d: 760, at: P, s: 20, alpha: (k) => 0.55 * swell(k, 0.25, 0.6) }); });
      f.shake(T + 120, 700, 1.4); f.crater('rock', { t: T, d: 1560, at: G, r: 1.1, w: 2.4 }); motes(f, T, G, 'fight', 46, { n: 170, v: [22, 80], d: 750 }).snd('hit', { t: T + 120, p: 0.5 }).snd('hit', { t: T + 270, p: 0.6 }).snd('hit', { t: T + 420, p: 0.5 }).snd('hit', { t: T + 570, p: 0.6 });
    },
    10202(f, T, N) { // Gengar: its mouth is a gate to the other world
      const u = f.u, G = { x: N.x, y: 0.97 * f.h }; f.light({ kind: 'shadow', t: T, d: 1560, at: G, s: 66, flat: 0.34, alpha: (k) => 0.9 * swell(k, 0.15, 0.2), back: true }); fount(f, T - 40, { x: N.x, y: f.h }, 'ghost', 46, { n: 170, size: [9, 2.4], v: [22, 66], d: 850, front: 0.3 });
      f.rings(G, 'ghost', { t: T, n: 4, gap: 230, d: 780, r: 60, w: 1.6, form: 'ring', back: true }); orbs(f, T + 60, { ...N, w: 62 * u }, 'ghost', { n: 5, s: 4, r: 0.62, d: 1450, y: 0.4 }); f.puffs({ kind: 'smoke', gain: 0, e: ['#9a5ad0', '#54288a', '#260e44', '#080410'], t: T, n: 70, from: G, area: [46, 3], shape: 'line', spawn: 750, life: [500, 800], dir: -90, spread: 60, v: [10, 36], size: [8, 16], curl: 6, alpha: 0.55, back: true }).snd('ghost', { t: T, d: 1400, p: 0.4 });
    },
    10203(f, T, N) { // Kingler: foam and waves
      const u = f.u; rain(f, T, 'bubble', 'bubble', { n: 70, vy: -34, s: 5, sway: 3, spin: 0, d: 1550, share: 0.4 }); [-0.37, 0.37, -0.45, 0.45].forEach((x, i) => geyser(f, T + i * 80, { x: N.x + x * f.w, y: 1.0 * f.h }, { e: 'sea', h: i < 2 ? 33 : 22, w: i < 2 ? 4 : 3, lean: Math.sign(x) * 5, d: 1480 - i * 80 }));
      f.puffs({ kind: 'smoke', gain: 0, e: ['#ffffff', '#eefaff', '#c4e4f4', '#86b8d8'], t: T, n: 90, from: { x: N.x, y: f.h }, area: [50, 2], shape: 'line', spawn: 700, life: [500, 850], dir: -90, spread: 70, v: [10, 40], g: [0, 26], size: [4, 8], alpha: 0.6, back: true }); halo(f, T, at(N), 'sea', 60, { flat: 0.5, d: 1550 }).snd('water', { t: T, d: 1200, p: 0.5 }).snd('bubble', { t: T + 200, d: 1200, p: 0.7 });
    },
    10204(f, T, N) { // Lapras: its song, ice and northern lights
      f.hope('ice', { t: T - 40, d: 1580, a: 0.7, colors: ['#7af0d0', '#6ac0ff', '#a88aff', '#ff9ae0'] }); [-0.37, 0.37].forEach((x, i) => f.spikes('ice', { t: T + i * 90, at: { x: N.x + x * f.w, y: 1.0 * f.h }, n: 7, h: 30, w: 9, d: 1450, spread: 15, lean: 0.25 * Math.sign(x), snd: 'ice' }));
      rain(f, T, 'snow', 'flake', { n: 50, vy: 22, s: 3.4, d: 1550 }); swarm(f, T + 100, N, 'sound', 'note', { n: 10, s: 6, r: 0.6, d: 1350 }); f.snd('song', { t: T + 100, d: 1300, p: 0.8 });
    },
    10205(f, T, N) { // Eevee: its fur is fluffier than ever
      f.puffs({ kind: 'smoke', gain: 0, e: ['#fffaf0', '#fdeccf', '#eccb9a', '#b88a58'], t: T, n: 80, from: { x: N.x, y: 0.98 * f.h }, area: [40, 2], shape: 'line', spawn: 700, life: [500, 800], dir: -90, spread: 80, v: [10, 32], size: [6, 12], alpha: 0.45, back: true }); rain(f, T, 'love', 'heart', { n: 30, vy: -26, s: 5, sway: 2.6, spin: 0, r: 0, d: 1550 }); swarm(f, T + 60, N, 'light', 'star', { n: 18, s: 4, r: 0.6, d: 1400 });
      motes(f, T, at(N), 'light', 46, { n: 160, v: [16, 56], d: 750 }); f.light({ kind: 'rays', e: pal('love'), t: T - 40, d: 1580, at: { x: N.x, y: 0.42 * f.h }, s: 58, alpha: (k) => 0.55 * swell(k, 0.2, 0.3), back: true }).snd('chime', { t: T + 80 }).snd('pop', { t: T + 300 }).snd('chime', { t: T + 520, p: 1.4 });
    },
    10206(f, T, N) { // Snorlax: a whole forest grows on its belly, and the ground shakes
      const G = at(N); rain(f, T, 'grass', 'leaf', { n: 46, vy: 28, s: 5, d: 1550 }); fling(f, T + 40, { x: N.x, y: N.top + N.h * 0.35 }, 'red', 'berry', { n: 16, v: [30, 80], arc: 150, s: 5.4, area: [16, 4], g: 80, d: [900, 1300] }); f.crater('ground', { t: T, d: 1560, at: G, r: 1.3, w: 2.8 }).shake(T + 420, 620, 2); stomp(f, T + 420, { x: N.x, y: 0.98 * f.h }, 44, { n: 50 });
      motes(f, T, G, 'lime', 46, { n: 130, v: [16, 56], d: 750 }); halo(f, T, G, 'grass', 60, { flat: 0.5, d: 1550 }).snd('boom', { t: T + 420, p: 0.4 });
    },
    10207(f, T, N) { // Garbodor: trash piles up, and its breath hangs over everything as thick fog
      const u = f.u, G = { x: N.x, y: 0.98 * f.h }, FUME = ['#f4ffc4', '#bcd85c', '#6c8c28', '#2a3a10'], MUCK = ['#f0c8f4', '#b45cc8', '#6c2c84', '#2c0c3c'];
      for (const [e, k, n, s] of [['steel', 'gear', 12, 5.4], ['gold', 'bottle', 14, 5.4], ['poison', 'bag', 18, 6.2], ['normal', 'bone', 10, 5]]) rain(f, T, e, k, { n, vy: 58, s, sway: 0.5, spin: 4, d: 1550, share: 0.4 });
      for (const s of [-1, 1]) f.puffs({ kind: 'smoke', gain: 0, e: FUME, t: T - 20, n: 70, from: { x: N.x + s * 42 * u, y: f.h }, area: [12, 3], spawn: 800, life: [480, 760], dir: -90 + s * 4, spread: 30, v: [20, 56], size: [8, 18], curl: 7, alpha: 0.5, back: true });
      f.puffs({ kind: 'smoke', gain: 0, e: MUCK, t: T, n: 50, from: G, area: [50, 2], shape: 'line', spawn: 750, life: [460, 780], dir: -90, spread: 70, v: [6, 24], size: [6, 13], curl: 5, alpha: 0.5 }); [-34, 34].forEach((x, i) => f.splash({ x: N.x + x * u, y: 0.97 * f.h }, 'poison', { t: T + 160 + i * 260, s: 1.5, d: 980 }));
      rain(f, T + 60, 'poison', 'bubble', { n: 30, vy: -30, s: 4.4, spin: 0, d: 1480 }); f.shake(T + 120, 760, 1.5); stomp(f, T + 120, G, 44, { n: 40 }); halo(f, T, at(N), FUME, 60, { flat: 0.5, d: 1550, a: 0.4 }).snd('rock', { t: T + 60, d: 900, p: 0.7 }).snd('metal', { t: T + 240, d: 700, p: 0.6, v: 0.7 }).snd('goo', { t: T + 160, d: 1000, p: 0.4 });
    },
  };

  return { mega: M, tera: R, gmax: D, swarm };
})();
