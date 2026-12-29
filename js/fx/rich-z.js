// The rich Z-Moves of all types but Fire (that one is in rich.js), and of the Pokémon with one of their own: first the
// Z-Power (zpower-X), with the crystal, then the move (z-X) in the spirit of Ultra Sun and Ultra Moon. The simple ones for
// browsers without WebGL 2 are in scenes-z.js. Each is a row of shots, see shot() in kit3d.js.

Object.assign(Fx.RICH, (() => {
  const { clamp, smooth, easeOut, easeIn, swell, lerp, rnd, el, vivid, TAU } = Fx;
  const run = (ms, t0, t1, a = 0, b = 1, ease = smooth) => lerp(a, b, ease(clamp((ms - t0) / (t1 - t0))));
  const hue = (e) => vivid(el(el(e).multi ? 'light' : e).pal);
  const DUST = new Set(['rock', 'ground', 'dust', 'sand']); // these don't shine: their light is plain and warm
  const lamp = (e) => (DUST.has(e) ? 'light' : e === 'dark' ? 'ghost' : e);

  // ---------- Pieces that many scenes share ----------

  // Moves a Pokémon from one place to another, relative to where it is in this shot (parts of the scene's width and height).
  // It goes in `move` ms and stays there for `hold`. r, s: its turn and size, from and to.
  function go(f, who, t, move, a, b, { hold = 0, ease = smooth, r = [0, 0], s = [1, 1], wob = 0 } = {}) {
    const m = f.U.dir;
    return f.motion(who, t, move + hold, (k, ms) => { const q = ease(clamp(ms / move)); return { x: (lerp(a[0], b[0], q) * f.w * m) / f.u + (wob ? Math.sin(ms / 23) * wob : 0), y: (lerp(a[1], b[1], q) * f.h) / f.u, r: m * lerp(r[0], r[1], q), s: lerp(s[0], s[1], q) }; });
  }
  // Where that is, in pixels: for effects that follow it.
  const along = (f, base, move, a, b, ease = smooth) => (ms) => { const q = ease(clamp(ms / move)), m = f.U.dir; return { x: base.x + lerp(a[0], b[0], q) * f.w * m, y: base.y + lerp(a[1], b[1], q) * f.h }; };

  // Energy like flames: these elements are made of it, others only glow.
  const PLASMA = new Set(['fire', 'bluefire', 'dragon', 'ghost', 'dark', 'fight', 'red']);
  // What comes out of the ground where an element gathers. p: the ground, w: half as wide, h: how high (units), t, d: when.
  const RISE = {
    plasma: (f, { p, w, h, t, d, u, pal }) => f.body({ e: pal, t, d, at: p, to: { x: p.x, y: p.y - h * u }, r: w * 0.42, r2: w * 0.3, rough: 1.15, grain: 0.45, flow: [0, -1.8], eat: 0.22, heat: 0.88, alpha: (k) => 0.85 * swell(k, 0.15, 0.12), back: true })
      .puffs({ e: pal, t, n: 60, from: p, area: [w, 2], shape: 'line', spawn: d - 600, life: [420, 800], dir: -90, spread: 10, v: [12, 32], g: [0, -20], size: [7, 2.2], curl: 6, alpha: 0.8 }),
    light: (f, { p, w, h, t, d, u, pal, e }) => { for (let i = 0; i < 4; i++) f.wound({ e: pal, t: t + i * 170, d: d - i * 170, run: d * 0.45, coil: { at: p, r: w * (0.75 - i * 0.1), r2: w * (0.3 + i * 0.08), y0: 0, y1: -h * (0.9 + i * 0.08), turns: 1.3, a: i * 95 }, w: [0.8, e === 'normal' ? 1.6 : 2.2], gain: e === 'normal' ? 0.5 : 1 }); },
    water: (f, { p, w, h, t, d, u }) => { [-0.8, 0.8].forEach((q, i) => f.twister('water', { at: { x: p.x + q * w * u, y: p.y }, t: t + i * 160, d: d - i * 160, w: w * 0.24, h: h * 1.6, n: 40, s: 3, snd: i ? null : 'water' })); for (let i = 0; i < 4; i++) f.splash({ x: p.x + [-0.45, 0.5, -0.9, 0.95][i] * w * u, y: p.y - 4 * u }, 'water', { t: t + 100 + (i * (d - 900)) / 4, s: 0.9, d: 900 }); f.field('bubble', { t, n: 34, vx: 0, vy: -30, s: 3, d: d * 0.9 }); },
    poison: (f, { p, w, h, t, d, u }) => { [-0.85, 0.8, -0.5, 0.55, -0.95, 0.92].forEach((q, i) => f.splash({ x: p.x + q * w * u, y: p.y - (4 + (i % 3) * 4) * u }, i % 3 ? 'poison' : 'acid', { t: t + 60 + (i * (d - 1000)) / 6, s: 0.95, d: 1000 })); f.snd('goo', { t, d: d * 0.6 }).up({ x: p.x - w * 0.5 * u, y: p.y }, 'bubble', { t, n: 9, e: 'poison', d: d * 0.8, s: 5, w: 1.6, vy: -26 }).up({ x: p.x + w * 0.5 * u, y: p.y }, 'bubble', { t: t + 160, n: 9, e: 'poison', d: d * 0.8, s: 5, w: 1.6, vy: -26 }).puffs({ kind: 'smoke', e: el('smog').pal, t, n: 30, from: p, area: [w, 3], shape: 'line', spawn: d - 700, life: [600, 1000], dir: -90, spread: 20, v: [8, 20], size: [6, 14], alpha: 0.4, gain: 0, back: true }); },
    elec: (f, { p, w, t, d, u }) => { [-0.8, 0.7, -0.45, 0.95, 0.4].forEach((q, i) => f.bolt({ x: p.x + q * w * 0.8 * u, y: -4 * u }, { x: p.x + q * w * u, y: p.y - 3 * u }, { t: t + 90 + (i * (d - 700)) / 5, d: 560, w: 1.5, spread: 4, fork: 3, back: true, snd: i % 2 ? 'zap' : 'thunder' })); f.field('elec', { t, n: 34, vx: 0, vy: -26, s: 3.4, d: d * 0.9 }); },
    ice: (f, { p, w, h, t, d, u, pal }) => f.spikes('ice', { t, at: { x: p.x - w * 0.62 * u, y: p.y }, n: 7, h: h * 0.62, w: 9, spread: w * 0.36, gap: 60, d, lean: -0.3, snd: 'ice' }).spikes('ice', { t: t + 90, at: { x: p.x + w * 0.62 * u, y: p.y }, n: 7, h: h * 0.62, w: 9, spread: w * 0.36, gap: 60, d: d - 90, lean: 0.3, snd: null }).field('snow', { t, n: 70, vx: 40, vy: -6, s: 3, d: d * 0.95 }).puffs({ kind: 'smoke', e: ['#ffffff', '#eefaff', '#c4e8fb', '#7fb6dd'], t, n: 26, from: p, area: [w, 2], shape: 'line', spawn: d - 700, life: [600, 1000], dir: -90, spread: 30, v: [6, 16], size: [6, 13], alpha: 0.35, gain: 0 }),
    leaves: (f, { p, w, h, t, d, e, pal }) => f.twister(e, { t, at: p, w: w * 0.5, h: h * 0.95, d, n: 90, s: 3.4 }).puffs({ kind: 'glow', e: pal, t, n: 26, from: p, area: [w, 3], shape: 'line', spawn: d - 700, life: [600, 1000], dir: -90, spread: 20, v: [8, 24], size: [4, 9], alpha: 0.2 }),
    stones: (f, { p, w, h, t, d, u, e }) => { f.field('rock', { t, n: 40, vx: 0, vy: -46, s: 6, d: d * 0.95, back: true }).puffs({ kind: 'rock', e: el('rock').pal, t, n: 60, from: p, area: [w, 3], spawn: d - 700, life: [700, 1200], dir: -90, spread: 12, v: [14, 40], g: [0, -10], size: [1.8, 1.4], gain: 0 }).puffs({ kind: 'smoke', e: el('dust').pal, t, n: 40, from: p, area: [w, 2], shape: 'line', spawn: d - 700, life: [600, 1000], dir: -90, spread: 30, v: [8, 26], size: [6, 14], curl: 4, alpha: 0.6, gain: 0 }).snd('rock', { t, d: d * 0.8, p: 0.7 }); },
    metal: (f, { p, w, h, t, d, u }) => f.orbit({ x: p.x, y: p.y - h * 0.5 * u }, 'steel', { t, d, n: 26, turns: 3, s: 3.2, r: w / 14, rise: 0.3 }).twister('steel', { t, at: p, w: w * 0.5, h: h * 0.95, d, n: 50, snd: null }).snd('metal', { t, d: 600, p: 0.6 }).snd('metal', { t: t + d * 0.45, d: 600, p: 0.8 }),
    stars: (f, { p, w, t, d, u }) => { f.field('rainbow', { t, k: 'star', n: 40, vx: 0, vy: -34, s: 4.4, d: d * 0.95, back: true }).field('fairy', { t, n: 40, vx: 4, vy: -26, s: 3.4, d: d * 0.95 }).snd('chime', { t, p: 0.9 }).snd('chime', { t: t + d * 0.4, p: 1.1 }); [-0.7, 0.75, -0.3, 0.35].forEach((q, i) => f.up({ x: p.x + q * w * u, y: p.y }, 'heart', { t: t + i * 160, n: 3, e: 'love', d: d * 0.7, s: 5, vy: -30 })); },
    minds: (f, { p, h, t, d, u, w, pal, e }) => { f.rings({ x: p.x, y: p.y - h * 0.5 * u }, 'psy', { t, n: 5, form: 'hex', r: w * 1.05, r0: 5, d: d * 0.5, gap: d * 0.12, w: 0.9, back: true }); RISE.light(f, { p, h, t, d, u, w, pal, e }); },
  };
  const KIND = { water: 'water', poison: 'poison', elec: 'elec', ice: 'ice', grass: 'leaves', bug: 'leaves', fly: 'leaves', rock: 'stones', ground: 'stones', steel: 'metal', fairy: 'stars', psy: 'minds', normal: 'light' };
  // The power of an element comes up around a place: its light, its sparks, and what it is made of.
  function rise(f, e, { at, w = 40, h = 44, t = 0, d = 1900 }) {
    const u = f.u, p = f.at(at), pal = hue(e);
    f.shine(lamp(e), { kind: 'rays', t, d, at: { x: p.x, y: p.y - h * 0.5 * u }, s: Math.max(w, h) * 1.15, alpha: (k) => 0.55 * swell(k, 0.2, 0.2), back: true }).shine(lamp(e), { t, d, at: p, s: w * 1.4, flat: 0.5, alpha: (k) => 0.42 * swell(k, 0.2, 0.2), back: true })
      .puffs({ kind: 'ember', e: hue(lamp(e)), t, n: 110, from: p, area: [w, 3], shape: 'line', spawn: d - 600, life: [500, 1000], dir: -90, spread: 18, v: [14, 48], size: [0.55, 0.22], stretch: 0.02, curl: 12, gain: 2 });
    RISE[PLASMA.has(e) ? 'plasma' : KIND[e] || 'light'](f, { p, w, h, t, d, u, pal, e });
    return f;
  }

  // The great explosion at the end of a move. s: how big. stuff: names for burst(), what flies out.
  const CORE = { water: 'water', poison: 'poison', ice: 'ice', rock: 'dust', ground: 'dust' };
  function blast(f, e, { at = 'T', foot = 'Tfoot', t = 0, s = 1, d = 2700, stuff = [e], core = CORE[e] || 'cloud', heat = 0.86, pillar = 1, debris = 'rock', fast = 1 } = {}) {
    const u = f.u, p = f.at(at), g = f.at(foot), L = lamp(e), pal = hue(L), solid = core === 'dust';
    // Light, and waves over the ground and through the air
    f.shine(L, { kind: 'flare', t: t - 180, d: 1300, at: p, s: 58 * s, alpha: (k) => 0.28 * swell(k, 0.3, 0.6) }).shine(L, { t, d, at: p, s: 60 * s, alpha: (k) => 0.4 * swell(k, 0.2, 0.6), back: true }).shine(L, { kind: 'rays', t, d, at: p, s: 64 * s, alpha: (k) => 0.75 * swell(k, 0.15, 0.6), back: true })
      .shock({ e: pal, t, d: 1300, at: g, r: 88 * s, w: 5.5, flat: 0.24, rough: 0.8, trail: 2.4 }).shock({ e: pal, t: t + 260, d: 1500, at: g, r: 76 * s, w: 4, flat: 0.24, rough: 0.8, back: true }).shock({ e: hue('z'), t: t + 20, d: 900, at: p, r: 68 * s, w: 1.4, trail: 0.8, alpha: 0.7 }).shock({ e: pal, t: t + 420, d: 1100, at: p, r: 74 * s, w: 1.8, trail: 1.2, alpha: 0.6 });
    // Its heart
    if (core === 'cloud') {
      f.body({ e: pal, t: t - 30, d: d + 60, at: { x: g.x, y: g.y - 3 * u }, r: (k) => (5 + 24 * easeOut(clamp(k * 1.7 * fast))) * s, rough: 0.75, grain: 0.8, gain: 0.85, flow: [0, -0.4], eat: (k) => 0.72 * run(k, 0.5, 1.05), heat: (k) => heat - 0.3 * run(k, 0.3, 1), thick: 2.8, floor: { x: g.x, y: g.y + 1.6 * u }, alpha: (k) => clamp(k * 14) * clamp((1 - k) * 5) });
      if (pillar) f.body({ e: pal, t: t + 160, d: d - 100, at: { x: g.x, y: g.y - 4 * u }, to: (k) => ({ x: g.x, y: g.y - 64 * u * easeOut(clamp(k * 1.9)) }), r: (k) => 14 * pillar * s * swell(k, 0.16, 0.7), r2: (k) => (9 + 9 * k) * pillar * s, rough: 1, grain: 0.7, gain: 0.8, flow: [0, -1.9], eat: (k) => 0.08 + 0.55 * k * k, heat: (k) => heat - 0.22 * k, back: true });
    } else if (core === 'water') {
      f.splash(p, 'water', { t, s: 2.1 * s, d: 1300 }).splash(g, 'water', { t: t + 260, s: 1.7 * s, d: 1300 });
      for (const [x, z, q] of [[-0.22, 420, 1.4], [0.24, 560, 1.5], [-0.38, 760, 1.2], [0.38, 880, 1.2]]) f.splash({ x: g.x + x * f.w * s, y: g.y - 3 * u }, 'water', { t: t + z, s: q * s, d: 1200 });
      f.twister('water', { at: { x: g.x, y: g.y + 6 * u }, t: t + 120, d: d * 0.78, w: 17 * s, h: 62 * s, n: 90, s: 4, snd: null, veil: 0.35 });
      f.puffs({ kind: 'smoke', e: el('steam').pal, t: t + 80, n: 60, from: g, area: [26 * s, 3], shape: 'line', spawn: 700, life: [700, 1400], dir: -90, spread: 70, v: [10, 40], drag: 1.6, size: [6, 15], curl: 5, alpha: 0.4, gain: 0 });
    } else if (core === 'poison') {
      f.splash(p, 'poison', { t, s: 2 * s, d: 1300 }).splash(g, 'acid', { t: t + 280, s: 1.4 * s, d: 1200 });
      for (const [x, z, q, id] of [[-0.22, 380, 1.5, 'poison'], [0.24, 520, 1.6, 'poison'], [0.02, 700, 1.7, 'poison'], [-0.38, 860, 1.2, 'acid'], [0.38, 980, 1.2, 'poison']]) f.splash({ x: g.x + x * f.w * s, y: g.y - 3 * u }, id, { t: t + z, s: q * s, d: 1250 });
      f.puffs({ kind: 'smoke', e: el('smog').pal, t: t + 80, n: 70, from: g, area: [24 * s, 3], shape: 'line', spawn: 800, life: [700, 1400], dir: -90, spread: 70, v: [10, 36], drag: 1.6, size: [6, 16], curl: 6, alpha: 0.6, gain: 0 });
    } else if (core === 'ice') {
      f.puffs({ kind: 'smoke', e: ['#ffffff', '#eefaff', '#c4e8fb', '#7fb6dd'], t, n: 90, from: p, area: [9 * s, 8 * s], spawn: 180, life: [900, 1700], spread: 180, v: [20 * s, 74 * s], drag: 2.4, size: [7 * s, 17 * s], curl: 5, alpha: 0.6, gain: 0 }).burst(p, 'ice', { t, n: 90, k: 'ice', sp: 74 * s, s: 8 * s, d: 1500, r: 8 }).burst(p, 'snow', { t: t + 60, n: 60, sp: 46 * s, s: 5, d: 1700 });
      for (const q of [-1, 1]) f.spikes('ice', { t: t + 120, at: { x: g.x + q * 20 * s * u, y: g.y + 3 * u }, n: 6, h: 24 * s, w: 7, spread: 11 * s, gap: 40, lean: q * 0.45, d: d * 0.7, snd: null });
    } else {
      f.puffs({ kind: 'smoke', e: el('dust').pal, t, n: 110, from: g, area: [15 * s, 4], spawn: 260, life: [900, 1900], dir: -90, spread: 95, v: [20 * s, 70 * s], drag: 2, size: [8 * s, 20 * s], curl: 6, alpha: 0.8, gain: 0 }).puffs({ kind: 'smoke', e: el('dust').pal, t: t + 60, n: 60, from: g, area: [10, 2], shape: 'line', spawn: 300, life: [800, 1500], dir: 0, spread: 180, v: [30, 80], drag: 2.4, size: [6, 14], curl: 4, alpha: 0.6, gain: 0 }).burst(p, 'rock', { t, n: 60, sp: 66 * s, s: 9 * s, d: 1500, a: -90, arc: 210 });
    }
    // What flies out of it
    if (debris) f.puffs({ kind: 'rock', e: el(debris).pal, t: t + 20, n: 80, from: g, area: [16 * s, 2], spawn: 220, life: [900, 1900], dir: -90, spread: 72, v: [26, 94], g: [0, 82], size: [2 * s, 1.5 * s], gain: 0.4 });
    f.puffs({ kind: 'ember', e: pal, t, n: 300, from: p, area: [16 * s, 8], spawn: 900, life: [500, 1500], dir: -90, spread: 120, v: [34, 130], drag: 1.6, g: [0, 14], size: [0.6, 0.22], stretch: 0.02, curl: 14, gain: 1.6 });
    stuff.forEach((x, i) => { const [id, k] = x.split(':'); f.burst(p, id, { t: t + i * 90, n: 80, k, sp: (62 - i * 8) * s, s: 6.4 * s, d: 1700, r: 6 }); });
    if (!solid && core === 'cloud') f.puffs({ kind: 'smoke', e: e === 'ghost' || e === 'dark' ? el('ghost').pal : el('smoke').pal, t: t + 1000, n: 40, from: g, area: [36 * s, 3], shape: 'line', spawn: 800, life: [800, 1300], dir: -90, spread: 30, v: [5, 16], size: [5, 13], curl: 6, alpha: 0.4, gain: e === 'fire' ? 0.7 : 0 });
    f.shake(t, 1900, 2.8 * s, (k, ms) => clamp(ms / 60) * (1 - k) ** 2.2, 29).snd('boom', { t, d: 1600, p: 0.55 }).snd('boom', { t: t + 170, d: 1800, p: 0.4 }).snd('quake', { t, d: 2200, v: 0.9 });
    return f;
  }

  // The first shot of a move: the Pokémon, with its power all around it, and the name of the move.
  function open(f, e, place, { d = 1900 } = {}) {
    f.el = e; f.scene();
    f.shot(d, { U: [[0.5, 0.52, 0.66], [0.5, 0.5, 0.78]], place, wipe: false });
    rise(f, e, { at: f.pt(0.5, 1.06), w: Math.min(f.w / f.u / 2, 56), h: 52, d: d + 50 });
    return f.motion('U', 0, d + 50, (k, ms) => ({ x: Math.sin(ms / 25) * 0.18, y: Math.cos(ms / 31) * 0.18, b: 1.08 + 0.08 * Math.sin(ms / 300), glow: hue(lamp(e))[1] })).title({ t: 260, d: d - 400 }).snd('charge', { d: 1200, p: 0.8 }).snd('roar', { t: 200, d: 800, p: 0.8, v: 0.5 });
  }
  // Back on the battlefield, with what is left of it. more: what else happens there.
  function home(f, e, more) {
    f.shotEnd(); f.leave(); f.contact = f.c;
    const r = f.T.r / f.u, L = lamp(e);
    f.hit({ style: 'heavy', s: 1.1 }).puffs({ kind: 'ember', e: hue(L), n: 110, from: { x: f.T.x, y: f.T.top - 8 * f.u }, area: [24, 16], spawn: 500, life: [600, 1100], dir: 90, spread: 40, v: [4, 14], g: [0, 6], size: [0.4, 0.2], curl: 8, gain: 1.8 }).shine(L, { d: 1150, at: 'Tfoot', s: r * 3, flat: 0.4, alpha: (k) => 0.5 * (1 - k), back: true })
      .motion('T', 0, 1150, (k, ms) => ({ x: Math.sin(ms / 24) * 0.7 * Math.exp(-ms / 420) }));
    if (more) more(f, r);
    return f;
  }

  // ---------- Z-Power ----------
  // The crystal turns and lights up, then its power streams into the Pokémon. sky, ground: the second shot (see act()).
  function power(e, of, place) {
    return (f) => {
      f.el = e; f.scene();
      const L = lamp(e), pal = hue(L);
      f.shot(2500, { place: { e: L, kind: 'dark', glow: (k, ms) => 0.25 + 1.1 * run(ms, 700, 1700), focus: [0.5, 0.48] } });
      const C = f.pt(0.5, 0.46);
      f.puffs({ kind: 'ember', e: pal, n: 130, from: C, area: [44, 26], shape: 'ring', spawn: 1100, life: [500, 950], to: C, bend: 1.8, swirl: 0.35, size: [0.5, 0.25], stretch: 0.02, gain: 2 })
        .shine(L, { kind: 'rays', t: 1000, d: 1550, at: C, s: (k) => 34 + 26 * k, alpha: (k) => 0.75 * swell(k, 0.35, 0.2), back: true }).shine(L, { t: 0, d: 2550, at: C, s: (k, ms) => 15 + 12 * run(ms, 900, 1600), alpha: (k, ms) => 0.22 + 0.24 * run(ms, 900, 1600), back: true });
      rise(f, e, { at: f.pt(0.5, 1.08), w: 34, h: 40, t: 950, d: 1600 });
      f.wound({ e: 'z', t: 250, d: 1500, run: 1000, coil: { at: C, r: 19, r2: 13, y0: 10, y1: -9, turns: 1.6, a: 40 }, w: [0.5, 1.5], gain: 1.1 }).wound({ e: pal, t: 420, d: 1600, run: 1050, coil: { at: C, r: 16, r2: 17, y0: -9, y1: 9, turns: 1.5, a: 200 }, w: [0.5, 1.7] })
        .crystal({ e: pal, at: (k, ms) => ({ x: C.x, y: C.y + Math.sin(ms / 420) * 0.5 * f.u }), d: 2550, s: (k, ms) => 20 * run(ms, 0, 620, 0.15, 1, easeOut) * (1 + 0.06 * run(ms, 1400, 1750)) + 26 * run(ms, 2150, 2550, 0, 1, easeIn), of: Fx.CRYSTALS[of], spin: (k, ms) => run(ms, 0, 1350, -300, -14, easeOut) + 14 * Math.sin((ms - 1350) / 700) * clamp((ms - 1350) / 300), tip: (k, ms) => 10 + 6 * Math.sin(ms / 600), lit: (k, ms) => 0.1 + 0.9 * run(ms, 1050, 1700), shown: (k, ms) => run(ms, 1000, 1600), sweep: (k, ms) => run(ms, 1250, 1900, -1.4, 1.6), alpha: (k, ms) => 1 - run(ms, 2300, 2550) })
        .shock({ t: 1450, d: 900, at: C, r: 52, w: 1.6, trail: 0.9, e: 'z' }).shine(L, { kind: 'flare', t: 1300, d: 1200, at: C, s: 44, alpha: (k) => 0.12 * swell(k, 0.4, 0.5) })
        .puffs({ kind: 'ember', e: pal, t: 1500, n: 150, from: C, spawn: 700, life: [500, 1000], v: [18, 66], drag: 1.4, g: [0, -14], size: [0.5, 0.2], stretch: 0.022, gain: 2.2 })
        .snd('chime', { t: 150, p: 0.6 }).snd('charge', { d: 1500, p: 0.6 }).snd('chime', { t: 1350, p: 0.9 }).snd('boom', { t: 1450, p: 1.4, v: 0.5 });
      // It flows into the Pokémon
      f.shot(2300, { U: [[0.5, 0.56, 0.5], [0.5, 0.55, 0.56]], place });
      const G = { x: f.U.x, y: f.U.foot };
      f.light({ kind: 'shadow', d: 2350, at: G, s: 15, flat: 0.2, alpha: 0.5, back: true });
      [[-0.1, 0.1, 0.1, -0.1], [1.1, 0.05, 0.9, -0.05], [-0.08, 0.9, 0.2, 1.1], [1.08, 0.95, 0.8, 1.1], [0.2, -0.15, 0.35, 0.1], [0.82, -0.12, 0.66, 0.12]].forEach(([x, y, a, b], i) => f.ribbon({ e: i % 2 ? pal : 'z', t: i * 70, d: 1250, run: 620, path: [f.pt(x, y), f.pt(a, b), f.pt(0.5 + (x < 0.5 ? 0.22 : -0.22), 0.7 - b * 0.3), 'U'], w: [1.2, 2.6], wave: 1.6, gain: 1.05 }));
      f.wound({ e: 'z', t: 620, d: 1500, run: 900, coil: { at: 'Ufoot', r: 15, r2: 10, y0: 0, y1: -27, turns: 2.2 }, w: [1, 2.4] }).wound({ e: pal, t: 700, d: 1500, run: 900, coil: { at: 'Ufoot', r: 13, r2: 12, y0: 0, y1: -29, turns: 2.2, a: 180 }, w: [1, 2.6] });
      rise(f, e, { at: G, w: 30, h: 38, t: 950, d: 1400 });
      f.shock({ e: pal, t: 980, d: 900, at: G, r: 60, w: 4, flat: 0.22, back: true }).shine(L, { t: 900, d: 1450, at: 'U', s: 30, alpha: (k) => 0.36 * swell(k, 0.4, 0.3), back: true })
        .puffs({ kind: 'rock', e: el('rock').pal, t: 1000, n: 22, from: 'Ufoot', area: [26, 4], spawn: 700, life: [800, 1300], dir: -90, spread: 10, v: [6, 18], g: [0, -8], size: [1.1, 0.8], gain: 0.4 })
        .motion('U', 0, 2350, (k, ms) => ({ y: -1.4 * run(ms, 700, 1300) + Math.sin(ms / 23) * 0.25 * run(ms, 700, 1100), b: 1 + 0.35 * run(ms, 600, 1200), glow: ms > 620 ? pal[1] : null, sy: 1 + 0.05 * swell((ms - 900) / 500, 0.3, 0.5) }))
        .shake(980, 1200, 0.8, (k) => 1 - k, 27).snd('whoosh', { d: 700, p: 0.7 }).snd('charge', { d: 1000, p: 0.8 }).snd('boom', { t: 960, p: 0.9 });
      f.shotEnd();
    };
  }

  // The place where each element shows its power: sky from top to bottom, ground from far to near.
  const PLACE = {
    normal: { sky: ['#1e1a12', '#5a4c30', '#d0b67c'], ground: [0.78, ['#a48c56', '#3c3018']], land: 'earth' }, water: { sky: ['#020c28', '#0c4a98', '#74c4f4'], ground: [0.76, ['#2f86d8', '#062a66']] },
    elec: { sky: ['#0a081c', '#2e2850', '#b89830'], ground: [0.78, ['#5a5024', '#14100a']] }, grass: { sky: ['#0a2a20', '#2f8a4c', '#d4f09a'], ground: [0.76, ['#6fc048', '#1c5a20']] },
    ice: { sky: ['#041830', '#2470a4', '#bce8fc'], ground: [0.78, ['#d0eefc', '#4a8cba']] }, fight: { sky: ['#1a0604', '#6a200e', '#f08838'], ground: [0.78, ['#a4542a', '#34120a']] },
    poison: { sky: ['#0e0218', '#481070', '#a44cd0'], ground: [0.76, ['#8a34b4', '#2a083e']] }, ground: { sky: ['#1e1006', '#6a4418', '#dca65a'], ground: [0.78, ['#b07c3c', '#44280e']] },
    fly: { sky: ['#0a2468', '#4080dc', '#d4ecff'], land: 'grass', ground: [0.86, ['#7cb868', '#2c6430']], clouds: 1 }, psy: { sky: ['#10021e', '#541480', '#e060c8'], ground: [0.78, ['#8a3aa4', '#240a3a']] },
    bug: { sky: ['#141e06', '#4a6c12', '#c8e058'], ground: [0.77, ['#86a838', '#28400c']] }, rock: { sky: ['#1a160e', '#5c4e34', '#c8b080'], ground: [0.78, ['#94805a', '#362a18']] },
    ghost: { sky: ['#040008', '#1c0c3a', '#5c34a0'], ground: [0.78, ['#38205c', '#080412']] }, dragon: { sky: ['#030118', '#1a1260', '#6a58dc'], stars: 40, ground: [0.78, ['#40308c', '#0c0628']] },
    dark: { sky: ['#020004', '#140824', '#4a2874'], ground: [0.78, ['#2c1844', '#06020c']] }, steel: { sky: ['#10161e', '#465266', '#bccada'], ground: [0.78, ['#8a98ac', '#28303e']] },
    fairy: { sky: ['#4c1c5c', '#d470b4', '#ffe0ec'], ground: [0.78, ['#f0a8d0', '#8c3c7c']] },
  };
  const at = (e, o) => ({ ...PLACE[e], focus: [0.5, 0.55], ...o });

  const R = {};
  const TYPES = { Normal: 'normal', Water: 'water', Electric: 'elec', Grass: 'grass', Ice: 'ice', Fighting: 'fight', Poison: 'poison', Ground: 'ground', Flying: 'fly', Psychic: 'psy', Bug: 'bug', Rock: 'rock', Ghost: 'ghost', Dragon: 'dragon', Dark: 'dark', Steel: 'steel', Fairy: 'fairy' };
  for (const [type, e] of Object.entries(TYPES)) R['zpower-' + type] = power(e, e, at(e));
  for (const [item, e] of [['pikaniumz', 'elec'], ['snorliumz', 'normal'], ['eeviumz', 'normal'], ['mewniumz', 'psy']]) R['zpower-' + item] = power(e, item, at(e));

  // ---------- The moves ----------
  // Fists or feet of light, one after the other, from the Pokémon to the foe.
  function storm(f, k, { t, n, gap, s, tr = 340, r = 0 }) {
    const u = f.u, m = f.U.dir, A = f.U.mouth, B = f.T, list = Array.from({ length: n }, (_, i) => ({ t: i * gap, x: A.x + rnd(-9, 5) * u * m, y: A.y + rnd(-11, 13) * u, X: B.x + rnd(-7, 7) * u - 3 * m * u, Y: B.y + rnd(-9, 9) * u, c: rnd(-13, 13) * u, id: rnd() }));
    f.thing(Fx.solidBit(k, ['#fff4d8', '#ffc46a', '#f0782a', '#7a2408']), t, n * gap + tr, (_, ms) => list.flatMap((p) => [0.13, 0.07, 0].map((late, j) => { const q = (ms - p.t) / tr - late; if (q <= 0 || q >= 1) return null; const z = easeIn(q) * 0.5 + q * 0.5; return { x: lerp(p.x, p.X, z), y: lerp(p.y, p.Y, z) + Math.sin(z * Math.PI) * p.c, s: s * u * (0.7 + 0.4 * q), r: r * m, st: m, a: (j === 2 ? 1 : 0.22) * clamp(q * 8) * clamp((1 - q) * 9), id: p.id }; }).filter(Boolean)), { mat: 1, hot: 1 });
    f.thing(Fx.make('light', hue('fight')), t, n * gap + tr, (_, ms) => list.map((p) => { const q = (ms - p.t) / tr; if (q <= 0 || q >= 1) return null; const z = easeIn(q) * 0.5 + q * 0.5; return { x: lerp(p.x, p.X, z), y: lerp(p.y, p.Y, z) + Math.sin(z * Math.PI) * p.c, s: s * 1.9 * u, a: 0.55 * clamp(q * 8), id: p.id }; }).filter(Boolean), { back: true });
  }

  // Breakneck Blitz: a run that gets faster and faster, and a crash.
  R['z-Normal'] = (f) => {
    const W = '#ffffff', G = ['#fffbe6', '#ffe9a6', '#e8b45a', '#7a5626'];
    open(f, 'normal', at('normal'));
    // It runs, and the air starts to glow around it
    f.shot(2000, { U: [[0.2, 0.6, 0.36], [0.36, 0.58, 0.44], [0.46, 0.56, 0.52]], place: at('normal', { sky: ['#3a3018', '#b8965a', '#fff0c4'], go: [2.2, 0], rays: 'light' }) });
    for (let i = 0; i < 6; i++) f.snd('thud', { t: i * 300 - i * i * 12, p: 0.8 + i * 0.05, v: 0.6 }).puffs({ kind: 'smoke', e: el('dust').pal, t: i * 290, n: 16, from: { x: f.pt(0.24 + i * 0.045, 0).x, y: f.U.foot - 2 * f.u }, area: [3, 1], spawn: 120, life: [400, 800], dir: 180, spread: 30, v: [24, 60], size: [3, 9], alpha: 0.7, gain: 0 });
    f.streaks({ d: 2000, n: 60, e: 'light', len: 40, w: 0.5 }).motion('U', 0, 2030, (k, ms) => ({ y: -Math.abs(Math.sin(ms / (110 - 40 * k))) * 1.6, r: f.U.dir * (4 + 8 * k), b: 1 + 0.3 * k, glow: k > 0.4 ? G[1] : null }))
      .body({ e: G, t: 700, d: 1330, at: (k) => ({ x: f.U.x + f.U.dir * 3 * f.u, y: f.U.y }), to: (k) => ({ x: f.U.x - f.U.dir * (10 + 44 * k) * f.u, y: f.U.y }), r: (k) => 4 + 9 * smooth(k), r2: (k) => 2 + 4 * k, rough: 0.9, grain: 0.55, flow: [-2.8, 0], eat: (k) => 0.7 - 0.5 * smooth(clamp(k * 1.5)), heat: 0.84, alpha: 0.7, back: true })
      .puffs({ kind: 'ember', e: G, t: 500, n: 160, from: 'U', area: [6, 9], spawn: 1100, life: [260, 620], dir: 180, spread: 10, v: [70, 200], size: [0.6, 0.3], stretch: 0.02, gain: 2 }).shake(600, 1400, 0.7, (k) => k, 23).snd('whoosh', { d: 1800, p: 0.6 }).snd('charge', { t: 500, d: 1400, p: 0.9 });
    // Straight at you
    f.shot(1300, { U: [[0.5, 0.5, 0.3], [0.5, 0.5, 0.46], [0.5, 0.54, 0.95]], place: at('normal', { sky: ['#4a3c1c', '#d0ac6a', '#fff6d6'], ground: null, rays: 'light', focus: [0.5, 0.48] }) });
    f.tunnel('light', { d: 1330, n: 80 }).body({ e: G, d: 1330, at: f.pt(0.5, 0.5), r: (k) => 13 + 12 * k * k, rough: 0.8, grain: 0.6, flow: [0, -1.2], eat: 0.42, heat: 0.86, alpha: 0.75, back: true });
    for (let i = 0; i < 4; i++) f.shock({ e: G, t: i * 260, d: 620, at: f.pt(0.5, 0.5), r: 46, w: 1.6, trail: 1.4, back: i % 2 > 0 });
    f.puffs({ kind: 'ember', e: G, n: 200, from: f.pt(0.5, 0.5), area: [9, 9], shape: 'ring', spawn: 1100, life: [300, 700], v: [40, 140], size: [0.6, 0.3], stretch: 0.02, gain: 2 }).motion('U', 0, 1330, (k, ms) => ({ x: Math.sin(ms / 20) * 0.5, b: 1.25, glow: W })).snd('whoosh', { d: 1200, p: 0.45 }).snd('beam', { d: 1200, p: 0.5, v: 0.6 }).shake(0, 1300, 0.9, (k) => k, 23);
    // The crash
    f.shot(3300, { U: [0.42, 0.62, 0.4], T: [0.62, 0.64, 0.32], place: at('normal', { ground: [0.74, ['#c0a060', '#4a3a1c']] }) });
    const hit = 480, run0 = along(f, f.U, hit, [-0.8, 0], [0, 0], easeIn);
    go(f, 'U', 0, hit, [-0.8, 0], [0, 0], { ease: easeIn }); go(f, 'U', hit, 900, [0, 0], [-0.16, 0.02], { hold: 1960, ease: easeOut });
    f.body({ e: G, d: hit + 40, at: (k, ms) => run0(ms), to: (k, ms) => ({ x: run0(ms).x - f.U.dir * 40 * f.u, y: run0(ms).y }), r: 11, r2: 4, rough: 0.9, grain: 0.55, flow: [-2.6, 0], eat: 0.16, heat: 0.86 }).streaks({ d: 620, n: 50, e: 'light', len: 44, w: 0.6 }).snd('whoosh', { d: hit, p: 0.8 });
    blast(f, 'normal', { t: hit, stuff: ['light', 'gold'] }); f.crack('ground', { t: hit, d: 2300, all: true, w: 2, fork: 9 });
    go(f, 'T', hit, 1300, [0, 0], [0.5, -0.5], { hold: 1500, ease: easeOut, r: [0, 900], s: [1, 0.5] });
    return home(f, 'normal');
  };

  // All-Out Pummeling: a storm of fists and feet, then one gigantic punch.
  R['z-Fighting'] = (f) => {
    const P = hue('fight');
    open(f, 'fight', at('fight'));
    f.shot(2900, { U: [0.2, 0.6, 0.42], T: [0.76, 0.58, 0.4], place: at('fight', { rays: 'fight', focus: [0.2, 0.55] }) });
    rise(f, 'fight', { at: 'Ufoot', w: 13, h: 26, d: 2900 });
    f.motion('U', 0, 2930, (k, ms) => ({ x: Math.sin(ms / 55) * 1.6, r: Math.sin(ms / 70) * 5, b: 1.15, glow: P[1] }))
      ;
    storm(f, 'fist', { t: 150, n: 30, gap: 74, s: 12 }); storm(f, 'foot', { t: 330, n: 20, gap: 106, s: 12, r: -Math.PI / 2 });
    for (let i = 0; i < 9; i++) f.snd('whoosh', { t: 150 + i * 260, d: 260, p: 0.9 + (i % 3) * 0.12, v: 0.55 });
    for (let i = 0; i < 9; i++) f.hit({ t: 500 + i * 250, s: 0.8 + i * 0.05, at: { x: f.T.x + rnd(-6, 6) * f.u, y: f.T.y + rnd(-7, 7) * f.u }, p: 0.85 + (i % 3) * 0.15 });
    f.body({ e: P, t: 500, d: 2400, at: 'T', r: (k) => 8 + 8 * k, rough: 1.1, grain: 0.6, flow: [1.4, -0.6], eat: (k) => 0.75 - 0.35 * k, heat: 0.85, alpha: 0.7, back: true }).puffs({ kind: 'ember', e: P, t: 480, n: 240, from: 'T', area: [6, 8], spawn: 2100, life: [300, 700], dir: 0, spread: 70, v: [30, 110], drag: 1.6, size: [0.6, 0.2], stretch: 0.022, gain: 2 })
      .shiver('T', { t: 480, d: 2400, a: 1.8 }).shake(480, 2400, 1.1, (k) => 0.4 + 0.6 * k, 24);
    // One more, as big as a house
    const hit = 760;
    f.shot(3300, { U: null, T: [0.62, 0.58, 0.4], place: at('fight', { rays: 'gold', focus: [0.62, 0.55], ground: [0.78, ['#b8602c', '#3c140a']] }) });
    f.body({ e: P, d: hit + 60, at: (k, ms) => { const q = easeIn(clamp(ms / hit)); return { x: f.T.x - f.U.dir * (74 - 62 * q) * f.u, y: f.T.y }; }, to: (k, ms) => { const q = easeIn(clamp(ms / hit)); return { x: f.T.x - f.U.dir * (120 - 62 * q) * f.u, y: f.T.y }; }, r: 17, r2: 9, rough: 0.9, grain: 0.5, flow: [-2.4, 0], eat: 0.1, heat: 0.84 })
      .strike('fist', { s: 40, dist: 62, tr: hit, stay: 700, e: 'fight', snd: 'whoosh', p: 0.5 }).from(0).tunnel('fight', { d: hit + 200 }).snd('roar', { d: 700, p: 0.6, v: 0.7 }).motion('T', 0, hit, (k, ms) => ({ x: -Math.sin(ms / 20) * 0.6 }));
    blast(f, 'fight', { t: hit, heat: 0.8, stuff: ['fight', 'red'] }); f.crack('ground', { t: hit, d: 2100, all: true, w: 2.2, fork: 9 });
    go(f, 'T', hit, 1200, [0, 0], [0.5, -0.36], { hold: 1340, ease: easeOut, r: [0, 620], s: [1, 0.6] });
    return home(f, 'fight');
  };

  // Supersonic Skystrike: up through the clouds, and a dive from above them.
  R['z-Flying'] = (f) => {
    const B = Fx.PAL.bluefire, high = { sky: ['#06184e', '#3a78d8', '#dcf0ff'], ground: null, clouds: 1 };
    open(f, 'fly', at('fly'));
    // Up it goes
    f.shot(1700, { U: [[0.5, 0.86, 0.3], [0.5, 0.56, 0.42], [0.5, 0.42, 0.44], [0.5, 0.06, 0.2]], place: { ...high, go: [0, -1.6], focus: [0.5, 0.2], rays: 'fly' } });
    f.streaks({ d: 1700, a: 90, n: 60, len: 44, w: 0.5 }).field('fly', { k: 'puff', n: 70, vx: 0, vy: 170, s: 15, d: 1600 }).wound({ e: B, d: 1700, run: 900, coil: { at: f.pt(0.5, 1), r: 9, r2: 7, y0: 0, y1: -46, turns: 3 }, w: [0.8, 2] }).puffs({ kind: 'ember', e: B, n: 160, from: f.pt(0.5, 0.6), area: [10, 12], spawn: 1500, life: [300, 700], dir: 90, spread: 10, v: [50, 160], size: [0.6, 0.3], stretch: 0.02, gain: 2 })
      .spin('U', { t: 500, d: 1100, turns: 3 }).snd('wind', { d: 1700, p: 1.1 }).snd('whoosh', { d: 1200, p: 1 }).shake(0, 1700, 0.5, () => 1, 24);
    // Before the sun it turns, and lights up
    f.shot(1500, { U: [[0.5, 0.36, 0.26], [0.5, 0.4, 0.34], [0.5, 0.42, 0.36, 60]], place: { ...high, sky: ['#0a2468', '#5a98ea', '#fff2cc'], focus: [0.5, 0.36], rays: 'light', go: [0, 0.1] } });
    f.shine('light', { kind: 'rays', d: 1530, at: f.pt(0.5, 0.36), s: 56, alpha: 0.8, back: true }).shine('light', { d: 1530, at: f.pt(0.5, 0.36), s: 34, alpha: 0.5, back: true }).field('fly', { k: 'puff', n: 26, vx: 22, vy: 0, s: 15, d: 1300 })
      .body({ e: B, t: 500, d: 1030, at: 'U', r: (k) => 6 + 8 * k, rough: 0.9, grain: 0.6, flow: [0, -1.6], eat: (k) => 0.6 - 0.45 * k, heat: 0.88 }).puffs({ kind: 'ember', e: B, t: 200, n: 150, from: 'U', area: [40, 30], shape: 'ring', spawn: 900, life: [300, 600], to: 'U', bend: 1.8, swirl: 0.4, size: [0.5, 0.25], stretch: 0.022, gain: 2 }).burst('U', 'feather', { t: 500, n: 24, sp: 26, d: 1000 }).snd('charge', { d: 1300, p: 1 }).snd('screech', { t: 500, d: 700, p: 0.7, v: 0.7 });
    // The dive
    f.shot(1250, { U: [[0.2, 0.16, 0.3, 40], [0.44, 0.42, 0.44, 42], [0.52, 0.5, 0.5, 44]], place: { ...high, go: [-1.6, -1.2], focus: [0.1, 0.1], rays: 'light' } });
    const dive = (k) => { const q = smooth(clamp(k * 2)); return f.pt(q < 1 ? lerp(0.2, 0.44, q) : lerp(0.44, 0.52, smooth(clamp(k * 2 - 1))), q < 1 ? lerp(0.16, 0.42, q) : lerp(0.42, 0.5, smooth(clamp(k * 2 - 1)))); };
    f.streaks({ d: 1280, a: 42, n: 80, len: 48, w: 0.6 }).body({ e: B, d: 1280, at: (k) => { const p = dive(k); return { x: p.x + f.U.dir * 5 * f.u, y: p.y + 4.4 * f.u }; }, to: (k) => { const p = dive(k); return { x: p.x - f.U.dir * 50 * f.u, y: p.y - 44 * f.u }; }, r: (k) => 9 + 5 * k, r2: 5, rough: 0.95, grain: 0.55, flow: [-2, -1.8], eat: 0.2, heat: 0.88, alpha: 0.85, back: true })
      .shock({ e: B, t: 200, d: 800, at: f.pt(0.5, 0.48), r: 44, w: 1.8, trail: 1.4 }).shock({ e: B, t: 640, d: 700, at: f.pt(0.52, 0.5), r: 50, w: 1.8, trail: 1.4 }).puffs({ kind: 'ember', e: B, n: 220, from: f.pt(0.48, 0.46), area: [10, 10], spawn: 1100, life: [260, 560], dir: 223, spread: 10, v: [70, 220], size: [0.6, 0.3], stretch: 0.02, gain: 2 }).motion('U', 0, 1280, (k, ms) => ({ x: Math.sin(ms / 20) * 0.4, b: 1.2, glow: B[1] })).snd('whoosh', { d: 1200, p: 0.5 }).snd('fire', { d: 1200, p: 1.1, v: 0.7 }).shake(0, 1250, 0.9, (k) => k, 22);
    // The strike
    const hit = 520;
    f.shot(3200, { U: [0.6, 0.6, 0.34, 40], T: [0.62, 0.68, 0.3], place: at('fly', { sky: ['#3a78d8', '#a8d4ff', '#eaf8ff'], ground: [0.76, ['#8ac070', '#34702f']] }) });
    const down = along(f, f.U, hit, [-0.66, -0.9], [0, 0], easeIn); go(f, 'U', 0, hit, [-0.66, -0.9], [0, 0], { ease: easeIn }); go(f, 'U', hit, 900, [0, 0], [0.1, -1.1], { hold: 1810, ease: easeOut, r: [0, -110] });
    f.body({ e: B, d: hit + 40, at: (k, ms) => down(ms), to: (k, ms) => { const p = down(ms); return { x: p.x - f.U.dir * 40 * f.u, y: p.y - 34 * f.u }; }, r: 11, r2: 4, rough: 0.9, grain: 0.55, flow: [-2, -1.8], eat: 0.12, heat: 0.9 }).snd('whoosh', { d: hit, p: 0.8 });
    blast(f, 'bluefire', { t: hit, stuff: ['feather', 'bluefire'], debris: 'ground', heat: 0.92 }); f.crack('ground', { t: hit, d: 2300, all: true, w: 2.2, fork: 9 }).twister('fly', { t: hit + 300, d: 2000, w: 24, h: 46, n: 60, s: 4 });
    f.motion('T', hit, 2700, (k, ms) => ({ x: Math.sin(ms / 19) * 0.8 * (1 - k), y: 1.6 * clamp(ms / 160), sx: 1.12, sy: 0.84 }));
    return home(f, 'fly', () => f.burst('T', 'feather', { n: 14, sp: 24, d: 1000 }));
  };

  // Acid Downpour: a swamp of poison swallows the foe, and boils over.
  R['z-Poison'] = (f) => {
    const V = hue('poison');
    open(f, 'poison', at('poison'));
    const swamp = { sky: ['#0c0216', '#3e0e60', '#9a3ac8'], ground: [0.5, ['#a848d0', '#30084a']], land: 'water', focus: [0.5, 0.5] };
    f.shot(3000, { T: [[0.5, 0.46, 0.42], [0.5, 0.48, 0.42, 6], [0.5, 0.58, 0.42, -9], [0.5, 0.74, 0.42, 10], [0.5, 0.96, 0.4, -14]], place: { ...swamp, over: () => 0.68 } });
    f.field('poison', { k: 'drop', n: 130, vx: -8, vy: 110, s: 3.4, d: 2900 }).shiver('T', { d: 2700, a: 1 });
    // It sinks, with ripples and bubbles around it
        f.shine('poison', { d: 3030, at: f.pt(0.5, 0.7), s: 34, flat: 0.25, alpha: (k) => 0.2 + 0.35 * k }).puffs({ kind: 'ember', e: V, n: 90, from: f.pt(0.5, 0.7), area: [22, 3], spawn: 2600, life: [400, 800], dir: -90, spread: 40, v: [8, 26], g: [0, 40], size: [0.8, 0.4], gain: 1.2, cover: 0.9 });
    for (let i = 0; i < 5; i++) f.shock({ e: V, t: 300 + i * 480, d: 1000, at: f.pt(0.5, 0.69), r: 34, w: 1.4, flat: 0.2, trail: 1 });
    for (const [x, t] of [[0.2, 0], [0.78, 250], [0.36, 700], [0.64, 1000], [0.5, 1500]]) f.up(f.pt(x, 0.82), 'bubble', { n: 7, e: 'poison', d: 1500, s: 6.5, w: 1.6, t, vy: -20 }).splash(f.pt(x < 0.5 ? x - 0.12 : x + 0.12, 0.84), t % 500 ? 'poison' : 'acid', { t: t + 500, s: 0.6, d: 900 });
    f.puffs({ kind: 'smoke', e: el('smog').pal, n: 60, from: f.pt(0.5, 0.86), area: [f.w / f.u / 2, 4], shape: 'line', spawn: 2300, life: [700, 1200], dir: -90, spread: 30, v: [6, 18], size: [7, 17], curl: 5, alpha: 0.45, gain: 0 }).snd('goo', { d: 2800, p: 0.6 }).snd('bubble', { d: 2800, p: 0.55 }).snd('quake', { d: 2800, v: 0.5 });
    // It closes over the foe
    f.shot(1500, { place: swamp });
    f.ball('poison', 0, 1530, (k, ms) => ({ ...f.pt(0.5, 0.56), r: (4 + 13 * smooth(clamp(ms / 1300)) + 0.6 * Math.sin(ms / 70)) * f.u, a: clamp(ms / 200) }), { spin: 5 }).puffs({ e: V, kind: 'ember', n: 180, from: f.pt(0.5, 0.56), area: [44, 26], shape: 'ring', spawn: 1100, life: [300, 600], to: f.pt(0.5, 0.56), bend: 1.7, swirl: 0.5, size: [0.8, 0.4], stretch: 0.02, gain: 1.4, cover: 0.8 }).shine('poison', { kind: 'rays', d: 1530, at: f.pt(0.5, 0.56), s: (k) => 26 + 34 * k, alpha: (k) => 0.9 * k, back: true })
      .shake(200, 1300, 1, (k) => k, 26).snd('charge', { d: 1400, p: 0.4 }).snd('goo', { d: 1400, p: 0.4 }).snd('bubble', { d: 1300, p: 0.9 });
    for (let i = 0; i < 3; i++) f.shock({ e: V, t: i * 380, d: 900, at: f.pt(0.5, 0.78), r: 44, w: 2, flat: 0.2, back: true });
    f.shot(3000, { T: [0.5, 0.5, 0.34], place: { ...swamp, rays: 'poison' } });
    blast(f, 'poison', { t: 160, stuff: ['poison', 'acid'], debris: null }); go(f, 'T', 0, 1100, [0, 0.3], [0, -0.08], { ease: easeOut, hold: 1930, r: [0, 380], wob: 0.4 });
    return home(f, 'poison', () => f.burst('T', 'poison', { n: 30, sp: 24 }).puffs({ kind: 'smoke', e: el('smog').pal, n: 30, area: [8, 6], spawn: 600, life: [600, 1000], dir: -90, spread: 30, v: [6, 16], size: [4, 10], alpha: 0.6, gain: 0 }));
  };

  // Tectonic Rage: the ground opens, and the two fall towards its burning core.
  R['z-Ground'] = (f) => {
    const F = Fx.PAL.fire;
    open(f, 'ground', at('ground'));
    // One blow on the ground splits it
    f.shot(1900, { U: [0.24, 0.58, 0.38], T: [0.72, 0.58, 0.36], place: at('ground', { sky: ['#6a4a20', '#dcb878', '#f8e4b0'], ground: [0.7, ['#c08c48', '#4a2c10']] }) });
    go(f, 'U', 0, 420, [0, -0.7], [0, 0], { ease: easeIn });
    f.boom({ x: f.U.x, y: f.U.foot }, 'ground', { t: 400, s: 1.3, d: 1000 }).crater('lava', { t: 430, d: 1480, w: 5, fork: 12, at: f.pt(0.48, 0.84), r: 1.6 }).shine('fire', { t: 500, d: 1430, at: f.pt(0.5, 0.86), s: 60, flat: 0.4, alpha: (k) => 0.45 * smooth(k), back: true })
      .puffs({ e: F, t: 560, n: 90, from: f.pt(0.5, 0.86), area: [40, 2], shape: 'line', spawn: 800, life: [350, 700], dir: -90, spread: 8, v: [20, 54], g: [0, -24], size: [4.5, 1.2], curl: 4, alpha: 0.8 }).puffs({ kind: 'rock', e: el('rock').pal, t: 420, n: 70, from: f.pt(0.5, 0.88), area: [44, 3], shape: 'line', spawn: 1000, life: [700, 1300], dir: -90, spread: 24, v: [24, 76], g: [0, 60], size: [2.2, 1.6], gain: 1 })
      .shake(400, 1500, 2.6, (k) => 1 - 0.5 * k, 27).snd('boom', { t: 400, p: 0.6 }).snd('quake', { t: 400, d: 1500 }).motion('T', 420, 900, (k, ms) => ({ x: Math.sin(ms / 20) * 1.4, r: Math.sin(ms / 60) * 6 })).motion('T', 1320, 610, (k) => ({ y: 46 * k * k, r: 40 * k })).motion('U', 1420, 510, (k) => ({ y: 40 * k * k }));
    // Down
    f.shot(2500, { U: [[0.3, 0.0, 0.3], [0.32, 0.3, 0.36, 14], [0.42, 0.4, 0.38, 24], [0.46, 0.46, 0.4, 24]], T: [[0.64, 0.2, 0.34, 20], [0.66, 0.6, 0.34, 130], [0.6, 0.66, 0.34, 220], [0.56, 0.7, 0.34, 300]], place: { sky: ['#0c0502', '#34180a', '#c04a0c'], ground: null, go: [0, 1.8], clouds: 0.2, focus: [0.5, 1.1], rays: 'fire' } });
    // walls of rock rush up on both sides
    for (const [x, n] of [[0.03, 26], [0.97, 26], [0.16, 12], [0.85, 12]]) f.parts(Array.from({ length: n }, (_, i) => { const b = f.pt(x, 0), v = rnd(130, 190) * f.u, s = rnd(14, 24) * f.u * (n > 20 ? 1 : 0.6); return { t: (i / n) * 2300 - 300, d: 900, x: b.x + rnd(-5, 5) * f.u, y: f.h + s * 0.6, vx: 0, vy: -v, g: 0, s0: s, s1: s, r: rnd(TAU), fi: 40, fo: 40, img: Fx.solidBit('rock', ['#caa070', '#8a5c30', '#5a3818', '#1c0e06']) }; }), { back: n < 20 });
    f.puffs({ e: F, n: 90, from: f.pt(0.5, 1.1), area: [44, 2], shape: 'line', spawn: 2100, life: [500, 900], dir: -90, spread: 10, v: [40, 90], size: [6, 2], curl: 5, alpha: 0.8 }).puffs({ kind: 'ember', e: F, n: 260, from: f.pt(0.5, 1.1), area: [48, 3], shape: 'line', spawn: 2200, life: [500, 1000], dir: -90, spread: 12, v: [80, 200], size: [0.6, 0.3], stretch: 0.02, gain: 2 }).streaks({ d: 2500, a: -90, e: 'fire', n: 40, len: 44 }).shine('fire', { d: 2530, at: f.pt(0.5, 1.1), s: 70, flat: 0.6, alpha: (k) => 0.35 + 0.3 * k, back: true });
    f.from(1500).strike('fist', { a: 70, s: 20, dist: 24, tr: 170, stay: 320, e: 'fight' }).hit({ style: 'heavy', s: 1.4, snd: null }).snd('boom', { p: 0.8 }).from(0); go(f, 'T', 1680, 780, [0, 0], [0.04, 0.6], { ease: easeIn, hold: 70, r: [0, 260] }); f.shake(0, 2500, 0.8, () => 1, 24).snd('whoosh', { d: 2300, p: 0.4 }).snd('quake', { d: 2400 }).snd('fire', { d: 2300, p: 0.5 });
    // Into the core
    f.shot(3000, { T: [0.5, 0.62, 0.3], place: { sky: ['#2a0802', '#a02c06', '#ffb030'], ground: [0.7, ['#ff8a1c', '#5a1204']], land: 'lava', rays: 'fire', focus: [0.5, 0.7] } });
    go(f, 'T', 0, 420, [0, -0.9], [0, 0], { ease: easeIn }); f.streaks({ d: 460, a: 90, e: 'fire', n: 40 });
    f.splash('Tfoot', 'lava', { t: 420, s: 2, d: 1300 }); blast(f, 'fire', { t: 420, heat: 0.96, stuff: ['lava', 'rock'], debris: 'rock' });
    for (const [x, t] of [[0.18, 500], [0.82, 620], [0.33, 800], [0.68, 900]]) f.pillar('lava', { at: f.pt(x, 0.95), t, w: 7, h: 38, d: 1700, n: 30, back: true, snd: null });
    f.motion('T', 420, 2610, (k, ms) => ({ x: Math.sin(ms / 19) * 1 * (1 - k), warm: 1, b: 1 - 0.3 * k }));
    return home(f, 'ground', () => { f.pillar('ground', { w: 13, h: 24, d: 700, n: 30 }).crack('lava', { d: 1000, all: true, w: 1.8 }); go(f, 'T', 0, 380, [0, 0.3], [0, 0], { ease: easeOut }); });
  };

  // Continental Crush: a mountain of rock, dropped on the foe.
  R['z-Rock'] = (f) => {
    const L = hue('gold');
    open(f, 'rock', at('rock'));
    f.shot(2400, { U: [[0.5, 0.8, 0.28], [0.5, 0.78, 0.3]], place: at('rock', { sky: ['#1a150c', '#6a5a38', '#dcc690'], ground: [0.86, ['#94805a', '#362a18']], rays: 'gold', focus: [0.5, 0.34] }) });
    f.boulder('rock', 'rock', { build: 1900, d: 2450, from: f.pt(0.5, 0.33), to: f.pt(0.5, 0.33), r: 17, n: 74 }).shine('gold', { kind: 'rays', d: 2430, at: f.pt(0.5, 0.33), s: (k) => 30 + 34 * k, alpha: (k) => 0.9 * k, back: true }).wound({ e: L, t: 300, d: 2100, run: 1300, coil: { at: f.pt(0.5, 0.34), r: 24, r2: 21, y0: 7, y1: -7, turns: 2.4 }, w: [0.8, 2] })
      .puffs({ kind: 'rock', e: el('rock').pal, n: 120, from: f.pt(0.5, 0.95), area: [44, 4], spawn: 1700, life: [600, 1000], to: f.pt(0.5, 0.36), bend: 2.4, size: [2.2, 1.4], gain: 0.3 }).puffs({ kind: 'ember', e: L, n: 160, from: 'U', area: [20, 6], spawn: 2000, life: [500, 900], dir: -90, spread: 16, v: [20, 60], size: [0.55, 0.25], stretch: 0.02, gain: 2 }).motion('U', 0, 2430, (k, ms) => ({ x: Math.sin(ms / 22) * 0.3, b: 1.15, glow: L[1] })).shake(200, 2200, 1, (k) => k, 28).snd('quake', { d: 2400 }).snd('rock', { d: 2200, p: 0.6 }).snd('charge', { d: 2200, p: 0.4 });
    // It throws it
    f.shot(1300, { U: [[0.5, 0.84, 0.3], [0.5, 0.92, 0.3]], place: at('rock', { sky: ['#2a2214', '#8a7648', '#e8d6a4'], ground: null, go: [0, -1], rays: 'gold', focus: [0.5, 0.5] }) });
    const up = f.pt(0.5, 0.5), away = f.pt(0.62, -0.7); f.thing(Fx.solidBit('rock', el('rock').pal), 0, 1330, (k, ms) => { const q = easeIn(k); return Array.from({ length: 46 }, (_, i) => { const a = i * 2.4, R1 = Math.sqrt(i / 46) * 17 * f.u; return { x: lerp(up.x, away.x, q) + Math.cos(a) * R1, y: lerp(up.y, away.y, q) + Math.sin(a) * R1, s: 13 * f.u * (1 - 0.3 * Math.sqrt(i / 46)), a: 1, id: (i * 0.618) % 1, age: k * 0.8 }; }).reverse(); });
    f.puffs({ kind: 'smoke', e: el('dust').pal, n: 70, from: [up, away], area: [14, 8], spawn: 1100, life: [400, 800], dir: 90, spread: 24, v: [20, 60], size: [6, 14], alpha: 0.6, gain: 0 }).streaks({ d: 1300, a: 90, n: 46, e: 'light', len: 34 }).snd('whoosh', { d: 1200, p: 0.45 }).snd('roar', { d: 700, p: 0.6, v: 0.6 }).shake(0, 1300, 1, () => 1, 25);
    // Its shadow, then the mountain
    const hit = 1150;
    f.shot(3700, { T: [0.5, 0.74, 0.28], place: at('rock', { sky: ['#4a4028', '#a8925c', '#e8dab0'], ground: [0.76, ['#a08c60', '#3e3218']] }) });
    f.light({ kind: 'shadow', d: hit + 200, at: 'Tfoot', s: (k) => 10 + 34 * k, flat: 0.24, alpha: (k) => 0.9 * clamp(k * 2), back: true }).icon('bang', { s: 7, d: 640, e: 'light' }).shiver('T', { d: hit, a: 0.7 }).boulder('rock', 'rock', { t: 300, build: 1, d: hit - 280, from: f.pt(0.5, -0.8), to: f.pt(0.5, 0.56), r: 19, n: 84 }).puffs({ kind: 'rock', e: el('rock').pal, n: 50, from: f.pt(0.5, -0.05), area: [30, 2], spawn: hit - 300, life: [500, 800], dir: 90, spread: 10, v: [40, 80], g: [0, 60], size: [1.6, 1.4], gain: 0 }).snd('whoosh', { t: 300, d: 850, p: 0.4 });
    // the pile that stays
    const G = { x: f.T.x, y: f.T.foot }, pile = Array.from({ length: 130 }, () => { const h = rnd() ** 1.4, x = rnd(-1, 1) * (1 - h); return { x, h, s: rnd(8, 14), id: rnd() }; }).sort((a, b) => b.h - a.h);
    f.thing(Fx.solidBit('rock', el('rock').pal), hit - 20, 2600, (k, ms) => { const q = easeOut(clamp(ms / 260)); return pile.map((p) => ({ x: G.x + p.x * lerp(12, 30, q) * f.u, y: G.y + (2 - p.h * lerp(30, 17, q)) * f.u, s: p.s * f.u, a: clamp((1 - k) * 9), id: p.id, age: 0.3 * q })); }, { hot: 0.3 });
    blast(f, 'rock', { t: hit, d: 2500, s: 1.1, stuff: ['rock'], pillar: 0 }); f.crack('rock', { t: hit, d: 2500, all: true, w: 3, fork: 12 }).motion('T', hit, 2580, () => ({ sy: 0.5, sx: 1.2, y: 2 }));
    return home(f, 'rock', () => f.burst('T', 'rock', { n: 22, sp: 30, s: 6 }).boom('Tfoot', 'dust', { s: 0.9, smoke: null }).puff('T', { d: 700, sy: 0.6, sx: 1.2 }));
  };

  // Savage Spin-Out: wrapped in silk, swung around, and cut open.
  R['z-Bug'] = (f) => {
    const V = hue('bug');
    open(f, 'bug', at('bug'));
    f.shot(2500, { U: [0.18, 0.62, 0.42], T: [0.7, 0.56, 0.38], place: at('bug', { ground: [0.74, ['#93b53c', '#28400c']] }) });
    f.stream('silk', { d: 1900, n: 200, w: 5, helix: 3, s: 3.4, tr: 380, snd: 'goo', p: 1.5 }).beam('silk', { d: 2200, w: 1.6, style: 'helix', snd: null }).beam('silk', { t: 160, d: 2040, w: 1, from: 'U', to: 'Tfoot', snd: null }).beam('silk', { t: 260, d: 1940, w: 1, from: 'U', to: 'Ttop', snd: null }).cocoon({ t: 420, d: 2110 }).coil('silk', { t: 300, n: 7, d: 1700, w: 0.6 }).shiver('T', { t: 360, d: 1900, a: 0.9 })
      .puffs({ kind: 'ember', e: V, t: 300, n: 140, from: 'T', area: [14, 14], shape: 'ring', spawn: 1800, life: [400, 800], swirl: 0.7, size: [0.55, 0.25], stretch: 0.02, gain: 2 }).snd('whoosh', { t: 400, d: 700 }).snd('whoosh', { t: 1000, d: 700, p: 1.2 });
    // Swung around on a thread
    f.shot(1900, { U: [0.5, 0.56, 0.34], T: [0.5, 0.5, 0.36], place: at('bug', { sky: ['#1a2406', '#6a8a14', '#e4f58a'], ground: null, rays: 'bug', focus: [0.5, 0.55] }) });
    const C = { ...f.U }, m = f.U.dir, ring = (ms) => { const a = -0.6 + 9.5 * easeIn(clamp(ms / 1900)) + (ms / 1900) * 5; return { x: C.x + Math.cos(a) * f.w * 0.33 * m, y: C.y - 2 * f.u + Math.sin(a) * f.h * 0.24, a }; }, T0 = { ...f.T };
    f.motion('T', 0, 1930, (k, ms) => { const p = ring(ms); return { x: (p.x - T0.x) / f.u, y: (p.y - T0.y) / f.u, a: 0 }; });
    f.lines('silk', 6, 0, 1930, (k, ms) => { const p = ring(ms); return { pts: Array.from({ length: 12 }, (_, i) => { const q = i / 11; return [lerp(C.x, p.x, q), lerp(C.y - 4 * f.u, p.y, q) + Math.sin(q * Math.PI) * 3 * f.u]; }), w: 1.3 * f.u, a: 0.95 }; });
    f.silk(0, 1930, (k, ms) => { const p = ring(ms); return { x: p.x, y: p.y, R: 9.5 * f.u, r: 0.3 * Math.sin(p.a) }; });
    f.lines('lime', 2, 0, 1930, (k, ms) => ({ pts: Array.from({ length: 24 }, (_, i) => { const p = ring(Math.max(0, ms - (1 - i / 23) * 260)); return [p.x, p.y]; }), w: (z) => 6 * z * f.u, a: 0.6 * clamp(k * 5) }), { back: true });
    f.spin('U', { d: 1900, turns: 6 }).streaks({ d: 1900, n: 40, e: 'bug' }).shake(300, 1600, 0.8, (k) => k, 24); for (let i = 0; i < 5; i++) f.snd('whoosh', { t: i * 340, d: 320, p: 0.8 + i * 0.12 });
    // Cut
    const hit = 760;
    f.shot(3300, { U: [0.2, 0.62, 0.4], T: [0.6, 0.58, 0.36], place: at('bug', { rays: 'bug', focus: [0.6, 0.55], ground: [0.76, ['#93b53c', '#28400c']] }) });
    { const c = { ...f.T }; f.silk(0, hit, (k, ms) => ({ x: c.x + Math.sin(ms / 24) * 0.5 * f.u, y: c.y, R: c.r * 1.22 })); } go(f, 'T', 0, 420, [0.5, -0.4], [0, 0], { ease: easeIn }); go(f, 'U', 420, 300, [0, 0], [0.7, -0.2], { ease: easeIn, hold: 2600 });
    for (const [t, a] of [[hit - 180, -38], [hit - 90, 38], [hit, -4]]) f.slash({ t, a, len: 96, w: 1.9, bow: 0.06, e: 'lime', d: 560, p: 0.8 });
    blast(f, 'bug', { t: hit, stuff: ['silk', 'bug'], heat: 0.8 }); f.motion('T', hit, 2560, (k, ms) => ({ x: Math.sin(ms / 20) * (1 - k), r: 220 * easeOut(clamp(ms / 900)) * m, y: -12 * swell(clamp(ms / 1500), 0.4, 0.5) }));
    return home(f, 'bug', () => f.slash({ a: -38, len: 30, w: 2, e: 'lime' }).burst('T', 'silk', { n: 24, sp: 26 }));
  };

  // Never-Ending Nightmare: hands from the dark.
  R['z-Ghost'] = (f) => {
    const V = hue('ghost'), night = { sky: ['#020006', '#160830', '#44227c'], ground: [0.74, ['#2a1450', '#050010']], land: 'stone', focus: [0.5, 0.5] };
    open(f, 'ghost', at('ghost'));
    f.shot(3000, { T: [[0.5, 0.48, 0.42], [0.5, 0.48, 0.42], [0.5, 0.56, 0.42], [0.5, 0.66, 0.4]], place: night });
    f.body({ e: V, d: 3030, at: f.pt(-0.05, 0.96), to: f.pt(1.05, 0.96), r: 12, r2: 12, rough: 1.2, grain: 0.4, flow: [0, -1], eat: 0.35, heat: 0.8, alpha: 0.8, back: true }).field('ghost', { n: 60, vx: 4, vy: -20, s: 6, d: 2700, back: true }).hands('ghost', { t: 250, d: 2780, n: 17 }).hands('ghost', { t: 900, d: 2130, n: 9 });
    f.wound({ e: V, t: 900, d: 2100, run: 1200, coil: { at: 'Tfoot', r: 19, r2: 13, y0: 2, y1: -24, turns: 2 }, w: [1, 2.4] }).shiver('T', { t: 700, d: 2300, a: 1.2 }).motion('T', 700, 2330, (k) => ({ b: 1 - 0.45 * k })).snd('ghost', { d: 2700, p: 0.5 }).snd('screech', { t: 800, d: 800, p: 0.45, v: 0.5 }).snd('quake', { d: 2800, v: 0.6 }).shake(700, 2300, 0.8, (k) => k, 28);
    // Everything closes in on it
    f.shot(1600, { place: { ...night, ground: null, rays: 'ghost', focus: [0.5, 0.52] } });
    const C = f.pt(0.5, 0.52); f.ball('dark', 0, 1630, (k, ms) => ({ ...C, r: (17 - 12.5 * easeIn(clamp(ms / 1500)) + 0.5 * Math.sin(ms / 50)) * f.u, a: clamp(ms / 150) }), { spin: 6 }).body({ e: V, d: 1630, at: C, r: (k) => 22 - 13 * easeIn(k), rough: 1.1, grain: 0.6, flow: [0, 0.8], eat: 0.4, heat: 0.86, alpha: 0.9, back: true });
    for (let i = 0; i < 6; i++) f.rings(C, 'ghost', { t: i * 210, n: 1, inward: true, r: 48, r0: 4, d: 620, w: 1.6 });
    f.puffs({ e: V, n: 160, from: C, area: [50, 32], shape: 'ring', spawn: 1200, life: [300, 560], to: C, bend: 1.7, swirl: 0.6, size: [5, 1.5], alpha: 0.7 }).puffs({ kind: 'ember', e: V, n: 200, from: C, area: [52, 34], shape: 'ring', spawn: 1200, life: [300, 600], to: C, bend: 1.7, swirl: 0.6, size: [0.6, 0.3], stretch: 0.022, gain: 2 }).snd('warp', { d: 1500, p: 0.4 }).snd('charge', { d: 1500, p: 0.4 }).shake(0, 1600, 1.2, (k) => k, 25);
    f.shot(3000, { T: [0.5, 0.54, 0.36], place: { ...night, rays: 'ghost' } });
    blast(f, 'ghost', { t: 140, heat: 0.95, stuff: ['ghost', 'dark'] }); f.motion('T', 0, 3030, (k, ms) => ({ x: Math.sin(ms / 19) * (1 - k), b: 0.6 + 0.4 * k }));
    return home(f, 'ghost', () => f.burst('T', 'ghost', { n: 26, sp: 22, s: 4 }).body({ e: V, d: 900, at: 'T', r: (k) => 7 + 4 * k, rough: 1, eat: (k) => 0.2 + 0.7 * k, heat: 0.9 }));
  };

  // Corkscrew Crash: the whole Pokémon turns into a drill.
  R['z-Steel'] = (f) => {
    const V = hue('steel'), F = Fx.PAL.fire;
    open(f, 'steel', at('steel'));
    f.shot(2000, { U: [[0.5, 0.56, 0.42], [0.5, 0.5, 0.48], [0.5, 0.46, 0.5]], place: at('steel', { rays: 'steel', focus: [0.5, 0.5] }) });
    f.spin('U', { d: 2030, turns: 16 }).twister('steel', { at: f.pt(0.5, 0.96), d: 2000, w: 19, h: 44, n: 90, snd: 'whoosh' }).orbit('U', 'steel', { d: 1900, n: 46, turns: 6, s: 4 });
    for (let i = 0; i < 5; i++) f.wound({ e: V, t: i * 220, d: 1900 - i * 200, run: 700, coil: { at: f.pt(0.5, 0.92), r: 20 - i * 1.5, r2: 7 + i, y0: 0, y1: -38, turns: 2.6, a: i * 70 }, w: [0.8, 1.8] }).snd('metal', { t: i * 380, d: 500, p: 0.5 + i * 0.15 });
    f.puffs({ kind: 'ember', e: F, t: 300, n: 160, from: 'Ufoot', area: [8, 1], spawn: 1500, life: [250, 550], dir: -90, spread: 80, v: [30, 90], g: [0, 60], size: [0.5, 0.2], stretch: 0.02, gain: 2.4 }).shake(200, 1800, 0.9, (k) => k, 22);
    // The drill, on its way
    f.shot(1300, { place: at('steel', { ground: null, rays: 'steel', focus: [0.8, 0.5], go: [3, 0] }) });
    const fly = (k) => f.pt(0.34 + 0.18 * smooth(k), 0.52 + 0.02 * Math.sin(k * 20)); drill(f, 0, 1330, (k) => fly(k), 30); f.streaks({ d: 1300, n: 80, e: 'steel', len: 46, w: 0.5 }).puffs({ kind: 'ember', e: F, n: 220, from: [fly(0), fly(1)], area: [12, 10], spawn: 1200, life: [250, 560], dir: 180, spread: 16, v: [70, 200], size: [0.55, 0.25], stretch: 0.02, gain: 2.2 }).snd('metal', { d: 1200, p: 0.45 }).snd('whoosh', { d: 1200, p: 0.7 }).snd('buzz', { d: 1200, p: 0.6 }).shake(0, 1300, 0.9, () => 1, 21);
    // Right through
    const hit = 420, out = 1350;
    f.shot(3700, { T: [0.62, 0.56, 0.38], place: at('steel', { ground: [0.76, ['#96a4b8', '#2a323f']], rays: 'steel', focus: [0.62, 0.55] }) });
    const p0 = { ...f.T }, m = f.U.dir;
    drill(f, 0, out + 420, (k, ms) => ({ x: p0.x - m * (ms < hit ? lerp(80, 19, easeIn(ms / hit)) : ms < out ? lerp(19, 11, (ms - hit) / (out - hit)) : lerp(11, -90, easeIn((ms - out) / 420))) * f.u, y: p0.y + Math.sin(ms / 16) * 0.35 * f.u }), 32);
    f.puffs({ kind: 'ember', e: F, t: hit, n: 420, from: { x: p0.x - m * 3 * f.u, y: p0.y }, area: [3, 5], spawn: out - hit, life: [260, 620], dir: 180, spread: 70, v: [50, 170], g: [0, 60], size: [0.6, 0.25], stretch: 0.022, gain: 2.4 }).shine('fire', { kind: 'flare', t: hit - 100, d: out - hit + 300, at: { x: p0.x - m * 3 * f.u, y: p0.y }, s: 34, alpha: (k) => 0.55 * swell(k, 0.2, 0.2) }).snd('metal', { t: hit, d: 900, p: 0.45 }).snd('rock', { t: hit, d: 900, p: 1.4 }).snd('buzz', { t: hit, d: 900, p: 0.8 }).motion('T', hit, out - hit, (k, ms) => ({ x: Math.sin(ms / 15) * 1.6 + 4 * k, y: Math.cos(ms / 18) * 0.7, b: 1.1 })).shake(hit, out - hit, 1.4, () => 1, 21);
    blast(f, 'steel', { t: out + 120, d: 2150, stuff: ['steel'], heat: 0.8 }).puffs({ kind: 'ember', e: F, t: out + 120, n: 260, from: 'T', area: [6, 6], spawn: 500, life: [500, 1100], spread: 180, v: [40, 150], g: [0, 50], drag: 1.4, size: [0.65, 0.25], stretch: 0.022, gain: 2.2 }); f.slash({ t: out + 60, a: 0, len: 130, w: 1.8, bow: 0.03, e: 'steel', d: 600 }).motion('T', out, 2380, (k, ms) => ({ x: 4 + Math.sin(ms / 19) * (1 - k), r: 90 * m * easeOut(clamp(ms / 700)), y: 2 * clamp(ms / 300) }));
    return home(f, 'steel', () => f.slash({ a: 0, len: 34, w: 1.7, bow: 0.05, e: 'steel' }).burst('T', 'steel', { n: 20, sp: 26 }));
  };
  const V0 = hue('steel');
  // A Pokémon that turns as fast as a drill: a cone of steel with bright grooves, and the air that goes around with it.
  function drill(f, t, d, pos, len) {
    const u = f.u, m = f.U.dir, metal = ['#f4f8ff', '#c2cede', '#7f8da4', '#2c3444'], L = len * u;
    f.shine('steel', { t, d, at: pos, s: len * 1.1, alpha: 0.35, back: true });
    f.body({ e: hue('steel'), t, d, at: (k, ms) => { const p = pos(k, ms); return { x: p.x - m * L * 0.3, y: p.y }; }, to: (k, ms) => { const p = pos(k, ms); return { x: p.x - m * L * 1.9, y: p.y }; }, r: len * 0.36, r2: len * 0.12, rough: 0.9, grain: 0.5, flow: [-3, 0], eat: 0.35, heat: 0.8, alpha: 0.6, back: true });
    for (const front of [0, 1]) f.lines(V0, 0, t, d, (k, ms) => { const p = pos(k, ms); return Array.from({ length: 3 }, (_, j) => { const a0 = (j / 3) * TAU - ms / 60, pts = []; for (let i = 0; i <= 70; i++) { const q = i / 70, a = a0 + q * 7, w = L * 0.5 * (1 - q) ** 0.8; if (Math.sin(a) > 0 !== !!front) { if (pts.length > 6) break; pts.length = 0; continue; } pts.push([p.x + m * L * lerp(-0.75, 0.5, q), p.y + Math.cos(a) * w]); } return pts.length > 6 ? { pts, i: j, w: (z) => 1.1 * u * Math.sin(clamp(z) * Math.PI) + 0.05 * u, a: front ? 0.7 : 0.5 } : null; }).filter(Boolean); }, { back: !front });
    f.lines(metal, 9, t, d, (k, ms) => { const p = pos(k, ms); return { pts: Array.from({ length: 24 }, (_, i) => [p.x + m * L * lerp(-0.5, 0.54, i / 23), p.y]), w: (z) => L * 0.35 * (1 - z) ** 0.9 * Math.min(1, 0.8 + z * 4) + 0.1 * u, wide: L * 0.5, a: 1 }; });
  }

  // Hydro Vortex: drowned in a whirlpool, and rammed.
  R['z-Water'] = (f) => {
    const V = hue('water');
    open(f, 'water', at('water'));
    f.shot(1500, { U: [0.2, 0.46, 0.38], T: [0.76, 0.56, 0.34], place: at('water', { sky: ['#1c5cb0', '#86c4f4', '#e4f6ff'], ground: [0.62, ['#4aa4ec', '#0a3478']] }) });
    f.wall('water', { h: 74, d: 1900, p: 0.6 }).from(0).lift('T', { t: 500, h: 12, d: 1000, spin: 14 }).snd('water', { d: 1400, p: 0.5 }).snd('quake', { d: 1400 }).shake(200, 1300, 1.4, (k) => k, 26);
    // Under water
    const deep = { sky: ['#1468c4', '#0a3c8c', '#020c30'], ground: null, rays: 'water', focus: [0.5, -0.05], clouds: 0.4 };
    f.shot(3300, { U: [[-0.12, 0.8, 0.26], [0.1, 0.24, 0.3, -20], [0.86, 0.26, 0.24, 20], [0.9, 0.8, 0.28, 60], [0.12, 0.72, 0.34, 0], [0.5, 0.5, 0.42, 0], [1.2, 0.36, 0.4, 0]], T: [[0.5, 0.3, 0.36], [0.44, 0.36, 0.34, 220], [0.56, 0.42, 0.34, 460], [0.45, 0.46, 0.34, 700], [0.55, 0.5, 0.34, 900], [0.52, 0.5, 0.34, 1000], [0.62, 0.42, 0.34, 1300]], place: deep });
    f.twister('water', { at: f.pt(0.5, 1.08), w: 30, h: 58, d: 3200, n: 260, s: 4, veil: 0.3 }).twister('water', { t: 200, at: f.pt(0.5, 1.08), w: 17, h: 54, d: 3000, n: 60, s: 3, snd: null, veil: 0 }).field('bubble', { n: 130, vx: 0, vy: -44, s: 4.4, d: 3000 }).puffs({ kind: 'ember', e: V, n: 200, from: f.pt(0.5, 0.5), area: [34, 22], shape: 'ring', spawn: 2600, life: [500, 900], swirl: 0.8, flat: 0.6, size: [0.6, 0.3], stretch: 0.03, gain: 1.6 });
    f.from(2050).slash({ at: f.pt(0.5, 0.5), a: -8, len: 130, w: 5, e: 'water', d: 700 }).hit({ t: 420, style: 'heavy', s: 1.8, at: f.pt(0.52, 0.5) }).splash(f.pt(0.52, 0.5), 'water', { t: 420, s: 1.4 }).from(0).snd('water', { d: 3100, p: 0.5 }).snd('bubble', { d: 3000, p: 0.7 }).snd('whoosh', { t: 1900, d: 600, p: 0.6 }).shake(0, 3300, 0.7, (k) => 0.4 + k * 0.6, 30);
    // It bursts out of the sea
    f.shot(3000, { T: [0.5, 0.46, 0.34], place: at('water', { sky: ['#0c4aa0', '#5cb0f4', '#dcf4ff'], ground: [0.68, ['#4aa4ec', '#0a3478']], rays: 'water' }) });
    blast(f, 'water', { t: 160, at: f.pt(0.5, 0.6), foot: f.pt(0.5, 0.86), stuff: ['water', 'bubble'], debris: null, s: 1.1 }); go(f, 'T', 0, 1300, [0, 0.5], [0, -0.06], { ease: easeOut, hold: 1730, r: [0, 420], wob: 0.3 });
    return home(f, 'water', () => f.splash('T', 'water', { s: 1.2 }).field('water', { n: 60, vx: 0, vy: 90, s: 2.6, d: 900 }));
  };

  // Bloom Doom: a meadow bursts into bloom around the foe, then goes off.
  R['z-Grass'] = (f) => {
    const V = hue('lime'), meadow = { sky: ['#4aa8ea', '#b4e4fc', '#fbffe0'], ground: [0.6, ['#8ad85a', '#256a26']], land: 'grass', focus: [0.5, 0.2], rays: 'light' };
    open(f, 'grass', at('grass'));
    f.shot(2700, { U: [0.2, 0.6, 0.38], T: [0.72, 0.56, 0.36], place: meadow });
    f.garden('grass', { d: 2730, n: 170, y0: 0.62 }); for (let i = 0; i < 4; i++) f.shock({ e: V, t: 150 + i * 260, d: 1300, at: 'Ufoot', r: 96, w: 3, flat: 0.24, trail: 1.6, back: true });
    f.puffs({ kind: 'ember', e: V, n: 170, from: f.pt(0.5, 0.9), area: [f.w / f.u / 2, 10], spawn: 2100, life: [600, 1100], dir: -90, spread: 30, v: [8, 26], size: [0.7, 0.3], curl: 8, gain: 1.8 }).field('petal', { n: 110, vx: 16, vy: -14, d: 2500, s: 3.6 }).glow('U', 'lime', { d: 1500 }).snd('chime', { p: 0.7 }).snd('heal', { t: 200 }).snd('chime', { t: 520, p: 1 }).snd('chime', { t: 1100, p: 1.3 }).coil('grass', { t: 1300, n: 4, d: 1430, w: 1.4 }).shiver('T', { t: 1350, d: 1350, a: 0.7 });
    // The light of the sun gathers under it
    f.shot(1700, { T: [[0.5, 0.52, 0.4], [0.5, 0.5, 0.42]], place: { ...meadow, sky: ['#0e4a22', '#5ab848', '#f4ffc0'], rays: 'lime', focus: [0.5, 0.75], ground: [0.7, ['#7ad04a', '#1c5a20']] } });
    f.garden('grass', { t: -400, d: 2130, n: 80, y0: 0.72 }).coil('grass', { t: -300, n: 5, d: 2030, w: 1.5 }).body({ e: V, d: 1730, at: 'Tfoot', to: { x: f.T.x, y: f.T.foot - 20 * f.u }, r: (k) => 3 + 10 * k, r2: 6, rough: 0.9, grain: 0.5, flow: [0, -1.6], eat: (k) => 0.7 - 0.5 * k, heat: 0.86, back: true }).puffs({ kind: 'ember', e: V, n: 240, from: 'T', area: [52, 32], shape: 'ring', spawn: 1300, life: [350, 700], to: 'Tfoot', bend: 1.7, swirl: 0.35, size: [0.6, 0.3], stretch: 0.022, gain: 2 }).wound({ e: V, t: 200, d: 1530, run: 900, coil: { at: 'Tfoot', r: 18, r2: 13, y0: 3, y1: -26, turns: 2.2 }, w: [0.8, 2] })
      .shiver('T', { d: 1700, a: 1.1 }).snd('charge', { d: 1600, p: 0.7 }).snd('heal', { d: 900, p: 0.8 }).shake(300, 1400, 0.9, (k) => k, 26);
    f.shot(3200, { T: [0.5, 0.54, 0.34], place: { ...meadow, sky: ['#1c6a24', '#7ad04a', '#f8ffc8'], rays: 'lime', focus: [0.5, 0.6] } });
    f.garden('grass', { t: -300, d: 3530, n: 90, y0: 0.66 }); blast(f, 'lime', { t: 160, stuff: ['petal', 'grass'], heat: 0.8, debris: 'grass' }); f.beam('lime', { t: 200, from: f.pt(0.5, 1.1), to: f.pt(0.5, -0.1), w: 20, d: 2000, style: 'plain', snd: 'beam', p: 0.6, soft: 0.6 }).lift('T', { t: 160, h: 12, d: 2700 }).field('petal', { t: 900, n: 120, vx: 6, vy: 18, d: 2100, s: 4 });
    return home(f, 'grass', () => f.burst('T', 'petal', { n: 34, sp: 24, d: 1000 }));
  };

  // Gigavolt Havoc: lightning gathers in a ball, becomes a spear, and is thrown.
  R['z-Electric'] = (f) => {
    const V = hue('elec'), storm1 = { sky: ['#07061a', '#2c2656', '#b89830'], ground: [0.78, ['#5a5024', '#14100a']], clouds: 1, focus: [0.4, 0.3] };
    open(f, 'elec', at('elec'));
    f.shot(2700, { U: [[0.4, 0.74, 0.36], [0.4, 0.72, 0.38]], place: storm1 });
    const S = f.pt(0.42, 0.3);
    f.sky('clouds', { d: 2700 }); for (const [x, t] of [[0.2, 100], [0.62, 420], [0.36, 780], [0.52, 1120], [0.3, 1460]]) f.bolt(f.pt(x, -0.08), S, { t, d: 520, w: 1.8, spread: 4, fork: 4, snd: 'thunder' });
    f.ball('elec', 100, 1950, (k, ms) => ({ ...S, r: (1.5 + 8.5 * smooth(clamp(ms / 1500))) * (1 - 0.75 * run(ms, 1650, 1950)) * f.u, a: clamp(ms / 120) * clamp((1950 - ms) / 120) }), { spin: 5 }).shine('elec', { kind: 'rays', d: 2730, at: S, s: (k) => 20 + 40 * k, alpha: (k) => 0.9 * smooth(k), back: true }).puffs({ kind: 'ember', e: V, n: 260, from: S, area: [44, 28], shape: 'ring', spawn: 1700, life: [300, 620], to: S, bend: 1.7, swirl: 0.5, size: [0.6, 0.3], stretch: 0.024, gain: 2.2 }).orbit(S, 'elec', { d: 1900, n: 40, turns: 4, r: 1.2, s: 4 })
      .spear('elec', { t: 1750, from: S, to: f.pt(1.3, 0.24), hold: true, d: 980, len: 60, w: 3.6 }).motion('U', 0, 2730, (k, ms) => ({ x: Math.sin(ms / 20) * 0.3, b: 1.15 + 0.2 * k, glow: V[1] })).snd('zap', { d: 2300, p: 0.7 }).snd('charge', { d: 2000, p: 0.7 }).snd('zap', { t: 1750, d: 900, p: 1.1 }).shake(200, 2500, 0.9, (k) => k, 23);
    // It flies
    f.shot(1200, { place: { ...storm1, go: [3.2, 0], rays: 'elec', focus: [0.8, 0.45] } });
    f.spear('elec', { from: f.pt(0.42, 0.5), to: f.pt(1.4, 0.5), hold: true, d: 1230, len: 90, w: 5 }).streaks({ d: 1200, n: 80, e: 'elec', len: 50, w: 0.5 }).puffs({ kind: 'ember', e: V, n: 260, from: f.pt(0.45, 0.5), area: [30, 8], spawn: 1100, life: [250, 560], dir: 180, spread: 14, v: [80, 230], size: [0.6, 0.3], stretch: 0.02, gain: 2.2 });
    for (let i = 0; i < 4; i++) f.bolt(f.pt(0.05 + i * 0.12, 0.5 + (i % 2 ? 0.16 : -0.16)), f.pt(0.62 + i * 0.08, 0.5 + (i % 2 ? -0.1 : 0.1)), { t: i * 260, d: 460, w: 0.9, snd: i % 2 ? 'zap' : null }); f.snd('whoosh', { d: 1100, p: 0.6 }).snd('beam', { d: 1100, p: 1.2, v: 0.7 }).shake(0, 1200, 1, () => 1, 21);
    const hit = 420;
    f.shot(3300, { T: [0.62, 0.6, 0.34], place: { ...storm1, focus: [0.62, 0.5], rays: 'elec' } });
    f.spear('elec', { from: f.pt(-0.4, 0.2), to: 'T', d: hit + 30, len: 60, w: 4.4 }).snd('whoosh', { d: hit, p: 0.8 }); blast(f, 'elec', { t: hit, stuff: ['elec'], heat: 0.8 });
    for (let i = 0; i < 6; i++) f.bolt({ x: f.T.x + (i % 2 ? -1 : 1) * (4 + i * 4) * f.u, y: -5 * f.u }, { x: f.T.x + (i % 2 ? 1 : -1) * i * 3 * f.u, y: f.T.foot }, { t: hit + 160 + i * 230, d: 620, w: 2.2, spread: 5, fork: 5, back: i % 3 === 2, snd: i % 2 ? null : 'thunder' });
    f.orbit('T', 'elec', { t: hit, d: 2200, n: 60, turns: 5, s: 4.4, r: 1.6 }).motion('T', hit, 2900, (k, ms) => ({ x: Math.sin(ms / 17) * 1.4 * (1 - k), b: 1.25 - 0.35 * k, glow: V[1] }));
    return home(f, 'elec', () => f.bolt('Ttop', 'Tfoot', { n: 3, gap: 180, d: 420, spread: 6 }).orbit('T', 'elec', { d: 900, n: 24, turns: 2 }));
  };

  // Shattered Psyche: thrown from wall to wall until the world breaks.
  R['z-Psychic'] = (f) => {
    const V = hue('psy'), mind = { sky: ['#12022a', '#5c1690', '#e85ac8'], ground: null, rays: 'psy', focus: [0.5, 0.5] };
    open(f, 'psy', at('psy'));
    const spots = [[0.5, 0.5, 0.34], [0.88, 0.28, 0.3, 60], [0.13, 0.62, 0.32, -80], [0.84, 0.76, 0.32, 90], [0.24, 0.2, 0.32, -60], [0.6, 0.84, 0.32, 70], [0.5, 0.5, 0.42, 0]];
    f.shot(3300, { T: spots, place: mind });
    f.tunnel('psy', { d: 3300, n: 40 }).snd('psy', { d: 3000, p: 0.7 });
    spots.slice(1, 6).forEach(([x, y], i) => { const t = 550 * (i + 1), p = f.pt(clamp(x + (x > 0.5 ? 0.06 : -0.06), 0.03, 0.97), y); f.shake(t - 20, 420, 1.6 + i * 0.25).hit({ t: t - 20, at: p, s: 1.3 + i * 0.12, e: 'psy', p: 1 - i * 0.06 }).rings(p, 'psy', { t: t - 20, n: 3, form: 'hex', r: 24 + i * 2, d: 760, w: 1.2 }).burst(p, 'psy', { t: t - 20, k: 'shard', n: 16 + i * 5, sp: 34, s: 4.4, d: 900 }).snd('ice', { t: t - 20, p: 0.6 }).pane('impact', 'psy', t - 20, 600, [p.x, p.y, 30 * f.u, 30 * f.u], (k) => ({ uK: k }), { cover: 0.5 }); });
    f.wound({ e: V, d: 3300, run: 1200, coil: { at: f.pt(0.5, 0.5), r: 34, r2: 30, y0: 10, y1: -10, turns: 3 }, w: [0.8, 2] });
    // Held in the middle, while the glass around it cracks
    f.shot(1700, { T: [[0.5, 0.5, 0.42], [0.5, 0.5, 0.36]], place: mind });
    f.glass('psy', { d: 1730, cracks: 0.2 }).body({ e: V, d: 1730, at: 'T', r: (k) => 17 - 5 * k, rough: 0.9, grain: 0.6, flow: [0.6, 0.6], eat: (k) => 0.6 - 0.35 * k, heat: 0.82, back: true }).puffs({ kind: 'ember', e: V, n: 220, from: 'T', area: [50, 32], shape: 'ring', spawn: 1300, life: [300, 600], to: 'T', bend: 1.7, swirl: 0.6, size: [0.6, 0.3], stretch: 0.022, gain: 2 }).shiver('T', { d: 1700, a: 1.4 }).glow('T', 'psy', { d: 1700 }).snd('ice', { p: 0.5 }).snd('ice', { t: 500, p: 0.6 }).snd('ice', { t: 950, p: 0.7 }).snd('charge', { d: 1600, p: 0.6 }).shake(200, 1500, 1.2, (k) => k, 24);
    for (let i = 0; i < 4; i++) f.rings('T', 'psy', { t: i * 330, n: 1, form: 'hex', inward: true, r: 46, r0: 8, d: 700, w: 1.2 });
    f.shot(3100, { T: [0.5, 0.52, 0.36], place: { ...mind, sky: ['#0c0218', '#3a0c60', '#a83ab8'], ground: [0.8, ['#8a3aa4', '#240a3a']] } });
    f.snd('shatter', { p: 0.6 }).snd('shatter', { t: 120, p: 0.9 }); blast(f, 'psy', { t: 140, stuff: ['psy:shard', 'fairy:shard'], heat: 0.78, debris: null }); f.rings('T', 'psy', { t: 140, n: 4, form: 'hex', r: 66, d: 1100, gap: 200, w: 1.3 }).motion('T', 0, 3130, (k, ms) => ({ x: Math.sin(ms / 19) * (1 - k), r: Math.sin(ms / 240) * 14 }));
    return home(f, 'psy', () => f.burst('T', 'psy', { n: 24, k: 'shard', sp: 26 }).rings('T', 'psy', { n: 2, form: 'hex', r: 18 }));
  };

  // Subzero Slammer: frozen inside a pillar of ice, which then goes to pieces.
  R['z-Ice'] = (f) => {
    const V = hue('ice'), cold = at('ice', { ground: [0.72, ['#d8f2ff', '#4a8cba']] });
    open(f, 'ice', at('ice'));
    f.shot(1900, { U: [0.2, 0.6, 0.4], T: [0.74, 0.54, 0.36], place: cold });
    f.field('snow', { n: 150, vx: 80, vy: 20, d: 1800, s: 3.2, snd: 'wind' }).beam('ice', { d: 1850, w: 7, style: 'pulse', p: 1.4 }).wound({ e: V, t: 200, d: 1650, run: 700, coil: { at: 'T', r: 13, r2: 11, y0: 10, y1: -12, turns: 2 }, w: [0.8, 1.8] }).spikes('ice', { t: 420, n: 13, h: 20, w: 7, spread: 18, d: 1500 }).motion('T', 300, 1630, (k) => ({ b: 1 + 0.35 * k, glow: '#8adcff', y: -4 * smooth(k) })).shiver('T', { t: 250, d: 1300, a: 0.9 }).shake(300, 1600, 0.7, (k) => k, 25);
    // The pillar
    const hit = 2050, DEEP = ['#d8f2ff', '#6ebcec', '#2f80bc', '#0f3c6c'];
    f.shot(5000, { T: [[0.5, 0.52, 0.32], [0.5, 0.42, 0.32], [0.5, 0.42, 0.32], [0.5, 0.42, 0.32], [0.5, 0.42, 0.32], [0.5, 0.42, 0.32]], place: { ...cold, sky: ['#05162c', '#2c78ac', '#c0ecff'], ground: [0.8, ['#d8f2ff', '#4a8cba']], rays: 'ice', focus: [0.5, 0.4] } });
    f.spikes('ice', { at: f.pt(0.5, 1.02), n: 17, h: 72, w: 17, spread: 26, lean: 0.16, gap: 34, d: hit + 60, p: 0.6, pal: DEEP, clear: 0.72 }).spikes('ice', { t: 240, at: f.pt(0.5, 1.05), n: 13, h: 34, w: 13, spread: 44, lean: 0.55, gap: 40, d: hit - 180, snd: null, pal: DEEP, clear: 1 }).puffs({ kind: 'smoke', e: ['#ffffff', '#eefaff', '#c4e8fb', '#7fb6dd'], t: 100, n: 60, from: f.pt(0.5, 0.96), area: [40, 3], shape: 'line', spawn: 1300, life: [700, 1200], dir: -90, spread: 50, v: [8, 26], size: [6, 15], alpha: 0.45, gain: 0 }).field('snow', { n: 90, vx: 5, vy: 16, d: hit, s: 3.2 }).motion('T', 0, hit, () => ({ b: 1.12, glow: '#8adcff' }));
    f.shine('ice', { kind: 'rays', t: 700, d: hit - 600, at: f.pt(0.5, 0.42), s: 52, alpha: (k) => 0.5 * k, back: true }).snd('ice', { p: 0.5 }).snd('ice', { t: 300, p: 0.7 }).snd('ice', { t: 640, p: 0.9 }).snd('quake', { d: 1500 }).shake(0, 1500, 1.4, (k) => 1 - k, 26);
    for (const [t, a] of [[hit - 460, -60], [hit - 300, 42], [hit - 140, 5]]) f.slash({ t, a, len: 100, w: 1.5, bow: 0.04, e: 'ice', d: 480, p: 1 + t / 9000 });
    f.snd('shatter', { t: hit, p: 0.6 }).snd('shatter', { t: hit + 110, p: 0.9 }); blast(f, 'ice', { t: hit, foot: f.pt(0.5, 0.92), stuff: ['ice'], debris: null }); f.beam('ice', { t: hit, from: f.pt(0.5, 1.1), to: f.pt(0.5, -0.1), w: 8, d: 1300, style: 'plain', snd: null, soft: 0.5 }).field('snow', { t: hit + 500, n: 110, vx: 4, vy: 20, d: 2200, s: 3.4 }).motion('T', hit, 2980, (k, ms) => ({ x: Math.sin(ms / 19) * (1 - k), y: 9 * easeOut(clamp(ms / 1400)), r: 30 * easeOut(clamp(ms / 900)) }));
    return home(f, 'ice', () => f.burst('T', 'ice', { n: 30, sp: 28 }).puff('T', { d: 900, b: 1.3, glow: '#8adcff' }));
  };

  // Devastating Drake: a dragon of light comes down from the sky.
  R['z-Dragon'] = (f) => {
    const V = hue('dragon'), space = { sky: ['#04021c', '#1c1470', '#6a5ae0'], stars: 44, focus: [0.4, 0.4] };
    open(f, 'dragon', at('dragon'));
    f.shot(2700, { U: [0.24, 0.74, 0.36], place: { ...space, ground: [0.84, ['#40308c', '#0c0628']] } });
    rise(f, 'dragon', { at: 'Ufoot', w: 12, h: 28, d: 2700 }); f.motion('U', 0, 2730, (k, ms) => ({ x: Math.sin(ms / 22) * 0.35, b: 1.2, glow: V[1] })).body({ e: V, t: 100, d: 700, at: 'U', r: (k) => 5 + 13 * k, rough: 1, eat: (k) => 0.1 + 0.8 * k, heat: 0.95, back: true })
      .serpent('dragon', [[0.24, 0.72], [0.42, 0.46], [0.78, 0.66], [0.82, 0.24], [0.48, 0.16], [0.3, 0.42], [0.62, 0.5], [0.76, -0.3]], { t: 250, d: 2450, s: 10, n: 34 }).puffs({ kind: 'ember', e: V, n: 200, from: f.pt(0.55, 0.5), area: [40, 24], spawn: 2300, life: [500, 1000], v: [4, 18], swirl: 0.2, size: [0.6, 0.25], gain: 2 }).snd('roar', { t: 250, d: 1300, p: 0.5 }).snd('roar', { t: 1500, d: 900, p: 0.7, v: 0.7 }).snd('quake', { d: 2500 }).shake(200, 2400, 0.9, (k) => 0.5 + 0.5 * k, 27);
    // Across the sky
    f.shot(1500, { place: { ...space, go: [2.4, 0], rays: 'dragon', focus: [0.8, 0.4], clouds: 0.8 } });
    f.serpent('dragon', [[-0.4, 0.7], [0.0, 0.4], [0.3, 0.64], [0.56, 0.36], [0.8, 0.56], [1.5, 0.3]], { d: 1530, s: 18, n: 44 }).streaks({ d: 1500, n: 70, e: 'dragon', len: 46, w: 0.5 }).puffs({ e: V, n: 70, from: [f.pt(0.1, 0.5), f.pt(0.6, 0.5)], area: [14, 9], spawn: 1200, life: [300, 640], dir: 180, spread: 14, v: [50, 130], size: [4.5, 1.5], curl: 5, alpha: 0.6, back: true }).snd('whoosh', { d: 1400, p: 0.4 }).snd('fire', { d: 1400, p: 0.5 }).shake(0, 1500, 1, () => 1, 24);
    const hit = 1150;
    f.shot(4000, { T: [0.6, 0.66, 0.32], place: { ...space, sky: ['#04021c', '#2a1c90', '#8a7af0'], ground: [0.74, ['#4a38a0', '#0e0838']], focus: [0.6, 0.6], rays: 'dragon' } });
    f.icon('bang', { s: 7, d: 520 }).serpent('dragon', [[-0.3, -0.4], [0.02, 0.12], [0.2, 0.46], [0.44, 0.14], [0.6, 0.62], [0.6, 0.72]], { d: hit + 60, s: 15, n: 40 }).shine('dragon', { t: 300, d: hit - 200, at: 'T', s: 40, alpha: (k) => 0.5 * k, back: true }).motion('T', 200, hit - 200, (k, ms) => ({ x: Math.sin(ms / 21) * 0.7 }));
    blast(f, 'dragon', { t: hit, heat: 0.95, stuff: ['dragon'], s: 1.08 }); f.motion('T', hit, 2880, (k, ms) => ({ x: Math.sin(ms / 19) * 1 * (1 - k), y: 1.5 * clamp(ms / 200), sy: 0.9, sx: 1.08 })).crack('ground', { t: hit, d: 2800, all: true, w: 2, fork: 9 }).snd('roar', { t: hit, d: 1200, p: 0.45 });
    return home(f, 'dragon', (f1, r) => f.body({ e: V, d: 1000, at: 'Tfoot', to: { x: f.T.x, y: f.T.foot - r * 2 * f.u }, r: (k) => r * 0.8 * swell(k, 0.15, 0.6), r2: r * 0.4, rough: 1.05, flow: [0, -2], eat: (k) => 0.1 + 0.5 * k, heat: 0.95 }));
  };

  // Black Hole Eclipse: nothing gets away.
  R['z-Dark'] = (f) => {
    const V = hue('ghost'), void1 = { sky: ['#020004', '#0e041e', '#2c1450'], stars: 60, focus: [0.5, 0.45] };
    open(f, 'dark', at('dark'));
    const C = f.pt(0.5, 0.45);
    f.shot(3800, { T: [[0.84, 0.78, 0.4], [0.86, 0.72, 0.4, 14], [0.7, 0.9, 0.34, 90], [0.24, 0.72, 0.28, 230], [0.22, 0.26, 0.22, 400], [0.66, 0.2, 0.15, 620], [0.64, 0.56, 0.09, 860], [0.47, 0.47, 0.03, 1100], [0.5, 0.45, 0.005, 1300]], place: void1 });
    f.hole({ d: 3900, s: 15, at: C }).puffs({ kind: 'rock', e: el('rock').pal, n: 150, from: C, area: [56, 38], shape: 'ring', spawn: 2900, life: [600, 1000], to: C, bend: 1.6, swirl: 0.5, size: [2, 0.4], gain: 0 }).puffs({ kind: 'ember', e: V, n: 320, from: C, area: [58, 40], shape: 'ring', spawn: 3000, life: [450, 900], to: C, bend: 1.6, swirl: 0.55, size: [0.65, 0.25], stretch: 0.024, gain: 2 }).puffs({ e: V, n: 90, from: C, area: [54, 36], shape: 'ring', spawn: 2900, life: [500, 900], to: C, bend: 1.6, swirl: 0.55, size: [6, 1], alpha: 0.4, back: true });
    for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.4, p = (r, b) => ({ x: C.x + Math.cos(a + b) * r * f.u, y: C.y + Math.sin(a + b) * r * 0.62 * f.u }); f.ribbon({ e: V, t: 200 + i * 480, d: 1100, run: 700, path: [p(58, 0), p(44, 0.8), p(24, 1.7), C], w: [2, 0.8], wave: 0.8, alpha: 0.8, back: i % 2 > 0 }); }
    f.shiver('T', { d: 1500, a: 0.8 }).snd('warp', { t: 1800, d: 1600, p: 0.4 }).snd('wind', { d: 3300, p: 0.5 }).shake(300, 3500, 1, (k) => k, 26);
    // Too much
    f.shot(1300, { place: { ...void1, rays: 'ghost' } });
    f.ball('dark', 0, 1330, (k, ms) => ({ ...C, r: (15 * (1 - easeIn(clamp(ms / 1200))) + 1.6 + 0.4 * Math.sin(ms / 40)) * f.u, a: 1 }), { spin: 7 }).shine('ghost', { kind: 'flare', d: 1330, at: C, s: (k) => 14 + 40 * k * k, alpha: (k) => 0.7 * k, back: true });
    for (let i = 0; i < 6; i++) f.rings(C, 'ghost', { t: i * 160, n: 1, inward: true, r: 56, r0: 3, d: 520, w: 1.7 }); f.snd('charge', { d: 1200, p: 0.4 }).snd('warp', { d: 1200, p: 0.6 }).shake(0, 1300, 1.3, (k) => k, 24);
    f.shot(3000, { T: [0.5, 0.54, 0.36], place: { ...void1, sky: ['#060010', '#2c1450', '#8a5ad0'], rays: 'ghost', ground: [0.8, ['#2c1844', '#06020c']] } });
    blast(f, 'dark', { t: 150, heat: 1.05, stuff: ['dark', 'ghost'], s: 1.1 }); go(f, 'T', 0, 800, [0, -0.08], [0, 0], { hold: 2230, ease: easeOut, r: [900, 1080], s: [0.1, 1], wob: 0.4 });
    return home(f, 'dark', () => f.burst('T', 'dark', { n: 30, sp: 24 }).body({ e: V, d: 900, at: 'T', r: (k) => 7 + 5 * k, rough: 1, eat: (k) => 0.2 + 0.7 * k, heat: 0.8 }));
  };

  // Twinkle Tackle: a sweet, sparkling little world, and a very hard hit.
  R['z-Fairy'] = (f) => {
    const V = hue('fairy'), sweet = { sky: ['#9a7af4', '#ffa8dc', '#fff0c0'], ground: [0.72, ['#ffc4e8', '#d870b4']], land: 'grass', clouds: 1, focus: [0.5, 0.3] };
    open(f, 'fairy', at('fairy'));
    f.shot(3000, { U: [[0.14, 0.6, 0.34], [0.2, 0.44, 0.34, -8], [0.27, 0.6, 0.34, 8], [0.33, 0.44, 0.34, -8], [0.39, 0.6, 0.34, 8], [0.34, 0.5, 0.36]], T: [[0.74, 0.56, 0.36], [0.74, 0.52, 0.36, 6], [0.74, 0.56, 0.36, -6], [0.74, 0.52, 0.36, 6], [0.74, 0.56, 0.36, -6], [0.74, 0.54, 0.36]], place: sweet });
    f.hope('rainbow', { d: 3000, colors: ['#ff8ac0', '#ffe07a', '#8af0b8', '#8ab8ff'], a: 0.5 }).garden('fairy', { d: 3000, n: 80, y0: 0.74 }).field('rainbow', { k: 'star', n: 90, vx: 6, vy: 28, s: 4.4, d: 2700 }).orbit('T', 'light', { t: 300, d: 2500, n: 18, k: 'star', turns: 4, s: 4 }).orbit('U', 'love', { d: 2600, n: 12, k: 'heart', turns: 3, s: 4 }).glow('T', 'fairy', { t: 300, d: 2300 }).puffs({ kind: 'ember', e: V, n: 220, from: f.pt(0.5, 0.5), area: [f.w / f.u / 2, 20], spawn: 2400, life: [400, 900], v: [2, 10], size: [0.75, 0.3], gain: 2 });
    for (let i = 0; i < 5; i++) f.snd('chime', { t: 200 + i * 520, p: 0.9 + i * 0.12 }).shock({ e: V, t: 200 + i * 520, d: 900, at: i % 2 ? 'Tfoot' : 'Ufoot', r: 26, w: 1.4, flat: 0.26, back: true }); f.snd('song', { d: 2600, p: 1.4 });
    // Then it means it
    f.shot(1500, { U: [[0.5, 0.52, 0.36], [0.5, 0.5, 0.5], [0.5, 0.52, 0.74]], place: { ...sweet, ground: null, rays: 'light', sky: ['#b050c8', '#ff8ad0', '#fff4d0'] } });
    f.tunnel('fairy', { d: 1530, n: 70 }).body({ e: V, d: 1530, at: f.pt(0.5, 0.5), r: (k) => 15 + 9 * k, rough: 0.9, grain: 0.55, flow: [0, -1.4], eat: 0.42, heat: 0.8, alpha: 0.75, back: true }).orbit('U', 'rainbow', { d: 1500, n: 26, k: 'star', turns: 3, s: 5, r: 1.5 }).puffs({ kind: 'ember', e: V, n: 220, from: f.pt(0.5, 0.5), area: [9, 9], shape: 'ring', spawn: 1200, life: [350, 750], v: [40, 130], size: [0.6, 0.3], stretch: 0.02, gain: 2 });
    f.motion('U', 0, 1530, (k, ms) => ({ x: Math.sin(ms / 21) * 0.4, b: 1.15, glow: V[1] })).snd('charge', { d: 1400, p: 1.1 }).snd('whoosh', { t: 300, d: 1100, p: 0.8 }).snd('chime', { t: 900, p: 1.6 }).shake(0, 1500, 0.9, (k) => k, 23);
    const hit = 460;
    f.shot(3300, { U: [0.46, 0.6, 0.36], T: [0.62, 0.62, 0.32], place: { ...sweet, sky: ['#7a4ae0', '#ff96d4', '#fff0c8'], rays: 'light', focus: [0.6, 0.55] } });
    const run1 = along(f, f.U, hit, [-0.8, -0.5], [0, 0], easeIn), rain = ['#ff6b8a', '#ffd93d', '#4fe07a', '#4d9bff']; go(f, 'U', 0, hit, [-0.8, -0.5], [0, 0], { ease: easeIn, r: [-720, 0] }); go(f, 'U', hit, 900, [0, 0], [-0.16, 0], { ease: easeOut, hold: 1960 });
    rain.forEach((c, i) => f.lines([Fx.shade(c, 0.6), Fx.shade(c, 0.2), c, Fx.shade(c, -0.4)], 0, 0, 1100, (k, ms) => { const pts = Array.from({ length: 20 }, (_, j) => { const p = run1(Math.min(ms, hit) * (j / 19)); return [p.x, p.y + (i - 1.5) * 3 * f.u]; }); return ms > 30 ? { pts, w: 2.3 * f.u, i, a: clamp((1100 - ms) / 500) } : null; }, { back: true }));
    blast(f, 'fairy', { t: hit, stuff: ['rainbow:star', 'love:heart', 'fairy'], heat: 0.76, debris: null }); f.rings('T', 'light', { t: hit, n: 3, form: 'star', r: 62, d: 1000, gap: 180, w: 1.4 }).field('rainbow', { t: hit + 700, k: 'star', n: 60, vx: 4, vy: 30, s: 4.4, d: 1900 }).snd('chime', { t: hit, p: 0.7 }); go(f, 'T', hit, 1400, [0, 0], [0.3, -0.8], { ease: easeOut, hold: 1400, r: [0, 900], s: [1, 0.3] });
    return home(f, 'fairy', () => f.burst('T', 'rainbow', { n: 24, k: 'star', sp: 26 }));
  };

  // ---------- Only one Pokémon can use these ----------
  // Catastropika: Pikachu falls from the sky wrapped in lightning.
  R['z-pikaniumz'] = (f) => {
    const V = hue('elec'), high = { sky: ['#08144c', '#3464cc', '#ffe07a'], ground: null, clouds: 1 };
    open(f, 'elec', at('elec'));
    f.shot(1700, { U: [[0.5, 1.05, 0.3], [0.5, 0.52, 0.42, 180], [0.5, 0.4, 0.46, 360], [0.5, 0.38, 0.46, 360]], place: { ...high, go: [0, -1.2], focus: [0.5, 0.3], rays: 'elec' } });
    f.sky('clouds', { d: 1700 }).streaks({ d: 1000, a: 90, e: 'elec', n: 50, len: 40 }).snd('whoosh', { d: 800, p: 1.3 });
    for (let i = 0; i < 4; i++) f.bolt(f.pt(0.3 + i * 0.13, -0.08), 'U', { t: 760 + i * 180, d: 560, w: 1.6, spread: 6, fork: 4, back: i !== 2, snd: i % 2 ? null : 'thunder' });
    f.core('U', 'elec', { t: 760, d: 970, s: 22, grow: true, back: true }).orbit('U', 'elec', { t: 700, d: 1000, n: 44, turns: 3, s: 4.4 }).motion('U', 760, 970, (k, ms) => ({ x: Math.sin(ms / 18) * 0.7, b: 1.3, glow: V[1] })).shake(760, 950, 1.1, (k) => 0.5 + 0.5 * k, 23);
    // Down through the sky
    f.shot(1500, { U: [[0.24, 0.1, 0.3, 40], [0.44, 0.4, 0.48, 45], [0.52, 0.5, 0.56, 45]], place: { ...high, go: [-1.6, -1.4], focus: [0.1, 0.05], rays: 'light' } });
    const dive = (k) => { const q = smooth(clamp(k * 2)), z = smooth(clamp(k * 2 - 1)); return f.pt(lerp(lerp(0.24, 0.44, q), 0.52, z), lerp(lerp(0.1, 0.4, q), 0.5, z)); }, m = f.U.dir;
    f.ball('elec', 0, 1530, (k) => ({ ...dive(k), r: (11 + 8 * k) * f.u, a: 0.8 }), { spin: 6, back: true }).body({ e: V, d: 1530, at: dive, to: (k) => { const p = dive(k); return { x: p.x - m * 52 * f.u, y: p.y - 46 * f.u }; }, r: (k) => 10 + 5 * k, r2: 5, rough: 0.95, grain: 0.55, flow: [-2, -1.8], eat: 0.18, heat: 0.84, alpha: 0.85, back: true }).streaks({ d: 1530, a: 42, n: 80, e: 'elec', len: 48, w: 0.6 }).puffs({ kind: 'ember', e: V, n: 260, from: f.pt(0.48, 0.46), area: [12, 12], spawn: 1300, life: [260, 560], dir: 223, spread: 12, v: [80, 230], size: [0.6, 0.3], stretch: 0.02, gain: 2.2 });
    for (let i = 0; i < 5; i++) { const a = i * 2.2; f.bolt(f.pt(0.48, 0.46), { x: f.w * 0.5 + Math.cos(a) * 34 * f.u, y: f.h * 0.46 + Math.sin(a) * 24 * f.u }, { t: i * 270, d: 460, w: 1.1, snd: i % 2 ? 'zap' : null }); }
    f.snd('roar', { d: 800, p: 1.8, v: 0.5 }).snd('zap', { d: 1400, p: 0.8 }).snd('whoosh', { d: 1400, p: 0.5 }).shake(0, 1500, 1, (k) => 0.4 + 0.6 * k, 21);
    const hit = 460;
    f.shot(3700, { U: [0.6, 0.58, 0.34, 40], T: [0.62, 0.68, 0.3], place: at('elec', { sky: ['#0c0a2c', '#4c4488', '#ffd850'], ground: [0.76, ['#6a5c28', '#1c180a']], rays: 'elec', focus: [0.62, 0.6] }) });
    const down = along(f, f.U, hit, [-0.66, -0.9], [0, 0], easeIn); go(f, 'U', 0, hit, [-0.66, -0.9], [0, 0], { ease: easeIn }); go(f, 'U', hit, 1000, [0, 0], [-0.3, -0.1], { ease: easeOut, hold: 2260, r: [0, -400] });
    f.ball('elec', 0, hit + 40, (k, ms) => ({ ...down(ms), r: 13 * f.u, a: 0.8 }), { spin: 6, back: true }).snd('whoosh', { d: hit, p: 0.8 }); blast(f, 'elec', { t: hit, stuff: ['elec'], heat: 0.8, s: 1.05, d: 2900 });
    for (let i = 0; i < 7; i++) f.bolt({ x: f.T.x + (i % 2 ? -1 : 1) * (3 + i * 4) * f.u, y: -5 * f.u }, { x: f.T.x + (i % 2 ? 1 : -1) * i * 3 * f.u, y: f.T.foot }, { t: hit + 140 + i * 230, d: 640, w: 2.4, spread: 6, fork: 5, back: i % 3 === 2, snd: i % 2 ? null : 'thunder' });
    f.motion('T', hit, 3260, (k, ms) => ({ x: Math.sin(ms / 17) * 1.4 * (1 - k), y: 1.5, sy: 0.9, sx: 1.08, glow: V[1] }));
    return home(f, 'elec', () => f.bolt('Ttop', 'Tfoot', { n: 3, gap: 180, d: 420, spread: 6 }).orbit('T', 'elec', { d: 900, n: 24, turns: 2 }));
  };

  // Pulverizing Pancake: Snorlax gets serious, runs, jumps, and lands.
  R['z-snorliumz'] = (f) => {
    const field = { sky: ['#5ab4ec', '#c0e8ff', '#fff6d4'], ground: [0.74, ['#a8d070', '#3f7a30']], land: 'grass', focus: [0.5, 0.4] }, dust = el('dust').pal;
    open(f, 'normal', at('normal', { sky: ['#0e2430', '#2c6a80', '#c8e8d8'], ground: [0.78, ['#6aa078', '#1c3c34']], land: 'grass' }));
    // Each step shakes the ground
    f.shot(2100, { U: [[-0.1, 0.56, 0.5], [0.2, 0.52, 0.52, -7], [0.36, 0.56, 0.54, 7], [0.5, 0.52, 0.56, -7], [0.66, 0.56, 0.58, 7]], place: { ...field, go: [1.6, 0] } });
    for (let i = 0; i < 5; i++) f.boom({ x: f.pt(0.02 + i * 0.15, 0).x, y: f.U.foot }, 'dust', { t: i * 400 + 80, s: 0.7 + i * 0.1, smoke: null, p: 1.2 }).shake(i * 400 + 80, 380, 1.4 + i * 0.3).snd('thud', { t: i * 400 + 80, p: 0.55 });
    f.streaks({ d: 2100, n: 44, len: 34 }).puffs({ kind: 'smoke', e: dust, n: 100, from: [f.pt(0, 0.85), f.pt(0.6, 0.85)], area: [6, 2], spawn: 1900, life: [500, 1000], dir: 180, spread: 30, v: [20, 54], size: [4, 12], alpha: 0.7, gain: 0 }).snd('roar', { d: 900, p: 0.45, v: 0.7 });
    f.shot(1500, { U: [[0.4, 0.98, 0.5], [0.5, 0.4, 0.56, 10], [0.52, 0.32, 0.6, 0], [0.52, 0.32, 0.62, 0]], place: { sky: ['#1c5cb4', '#74c0fc', '#f0fbff'], ground: null, clouds: 1, go: [0, -0.8], rays: 'light', focus: [0.5, 0.3] } });
    f.shine('light', { kind: 'rays', d: 1530, at: f.pt(0.5, 0.3), s: 60, alpha: 0.9, back: true }).shine('light', { d: 1530, at: f.pt(0.5, 0.3), s: 38, alpha: 0.5, back: true }).streaks({ d: 900, a: -90, n: 50, len: 38 }).puffs({ kind: 'smoke', e: dust, n: 40, from: f.pt(0.44, 1.05), area: [14, 2], spawn: 300, life: [500, 900], dir: -90, spread: 50, v: [20, 60], size: [5, 14], alpha: 0.7, gain: 0 }).snd('whoosh', { d: 1000, p: 0.5 }).puff('U', { t: 760, d: 740, sx: 1.2, sy: 0.92 }).glow('U', 'gold', { t: 700, d: 800 }).snd('chime', { t: 800, p: 0.6 });
    // The landing
    const hit = 1100;
    f.shot(3900, { U: [0.5, 0.52, 0.72], T: [0.5, 0.78, 0.26], place: { ...field, ground: [0.72, ['#a8d070', '#34702c']], focus: [0.5, 0.7] } });
    f.light({ kind: 'shadow', d: hit + 200, at: 'Tfoot', s: (k) => 10 + 40 * k, flat: 0.24, alpha: (k) => 0.9 * clamp(k * 2), back: true }).icon('bang', { s: 8, d: 700, e: 'red' }).shiver('T', { d: hit, a: 0.8 }).snd('whoosh', { t: 300, d: 800, p: 0.35 }); go(f, 'U', 0, hit, [0, -1.6], [0, 0], { ease: (q) => q ** 3 });
    blast(f, 'dust', { t: hit, at: f.pt(0.5, 0.82), foot: 'Tfoot', core: 'dust', s: 1.25, d: 2700, stuff: ['ground', 'dust'], debris: 'ground' }); f.crack('ground', { t: hit, d: 2700, all: true, w: 3.4, fork: 14 }).snd('thud', { t: hit, p: 0.35 }).motion('U', hit, 700, (k) => ({ sy: 1 - 0.3 * Math.sin(k * Math.PI * 1.5) * (1 - k), sx: 1 + 0.24 * Math.sin(k * Math.PI * 1.5) * (1 - k), y: 4 * Math.sin(k * Math.PI) * (1 - k) })).motion('T', hit, 2830, () => ({ sy: 0.12, sx: 1.6, y: 2 })).shake(hit, 1500, 3.6, (k) => (1 - k) ** 2, 31);
    return home(f, 'normal', () => f.puff('T', { d: 900, sy: 0.4, sx: 1.4 }).boom('Tfoot', 'dust', { s: 0.9, smoke: null }));
  };

  // Extreme Evoboost: the power of Eevee's eight evolutions comes together.
  R['z-eeviumz'] = (f) => {
    const all = [['water', 'drop'], ['elec', 'bolt'], ['fire', 'glow'], ['psy', 'gem'], ['night', 'moon'], ['grass', 'leaf'], ['ice', 'flake'], ['fairy', 'heart']], spot = (i, R1) => { const a = (i / 8) * TAU - Math.PI / 2; return { x: f.w / 2 + Math.cos(a) * R1 * Math.min(f.w * 0.42, f.h * 0.9), y: f.h * 0.5 + Math.sin(a) * R1 * f.h * 0.78 }; };
    const sky = { sky: ['#0a0828', '#34266e', '#a87ad8'], stars: 50, focus: [0.5, 0.5] };
    open(f, 'normal', at('normal', { sky: ['#2a1a0c', '#9a7038', '#ffe8b8'], ground: [0.78, ['#b08850', '#4a3014']] }));
    f.shot(3300, { U: [0.5, 0.5, 0.36], place: sky }); f.snd('song', { d: 2900, p: 0.9 });
    all.forEach(([e, k], i) => { const p = spot(i, 0.52), t = 120 + i * 230, d = 3210 - i * 230; if (k === 'glow') f.puffs({ e: Fx.PAL.fire, t, n: 90, from: { x: p.x, y: p.y + 4 * f.u }, area: [2.6, 1], spawn: d - 400, life: [300, 560], dir: -90, spread: 8, v: [14, 26], g: [0, -10], size: [4.2, 1], curl: 2, alpha: 0.9 }); else f.icon(k, { at: p, t, s: 10, e, d, move: 'beat' }); f.shine(e === 'night' ? 'psy' : e, { t, d, at: p, s: 14, alpha: (q) => 0.55 * swell(q, 0.1, 0.1), back: true }).shine(e === 'night' ? 'psy' : e, { kind: 'rays', t, d: 900, at: p, s: 22, alpha: (q) => 0.7 * swell(q, 0.2, 0.6), back: true }).burst(p, e, { t, n: 20, sp: 22 }).snd('chime', { t, p: 0.7 + i * 0.1, v: 0.7 }); });
    for (let i = 0; i < 8; i++) { const a = spot(i, 0.52), b = spot(i + 1, 0.52), c = spot(i + 0.5, 0.58); f.ribbon({ e: hue(all[i][0]), t: 2000 + i * 60, d: 1300 - i * 60, run: 420, path: [a, c, c, b], w: [1.2, 1.6], stay: true, gain: 0.9 }); }
    // It all goes into Eevee
    f.shot(3300, { U: [[0.5, 0.54, 0.36], [0.5, 0.5, 0.46], [0.5, 0.48, 0.52], [0.5, 0.48, 0.52]], place: { ...sky, sky: ['#1c1248', '#6a44a8', '#e0a8d8'], rays: 'gold' } });
    all.forEach(([e], i) => { const a = spot(i, 0.75), b = spot(i + 1.1, 0.5), c = spot(i + 2, 0.22); f.ribbon({ e: hue(e), t: i * 60, d: 1500, run: 760, path: [a, b, c, { x: f.w / 2, y: f.h * 0.5 }], w: [2.4, 1.6], wave: 0.8, back: i % 2 > 0 }).puffs({ kind: 'ember', e: hue(e), t: i * 60, n: 40, from: a, area: [4, 4], spawn: 700, life: [420, 620], to: 'U', bend: 1.6, swirl: 0.3, size: [0.8, 0.4], stretch: 0.02, gain: 2 }).snd('whoosh', { t: i * 150, d: 300, p: 0.8 + i * 0.06, v: 0.5 }); });
    f.wait(1150).glow('U', 'gold', { d: 2100, b: 1.2 }).body({ e: hue('gold'), d: 2150, at: 'Ufoot', to: { x: f.U.x, y: f.U.foot - 44 * f.u }, r: 15, r2: 10, rough: 1.1, grain: 0.45, flow: [0, -2], eat: (k) => 0.4 + 0.4 * k * k, heat: 0.72, alpha: (k) => 0.8 * clamp(k * 8) * clamp((1 - k) * 3), back: true }).shine('light', { kind: 'flare', t: -150, d: 1500, at: 'U', s: 44, alpha: (k) => 0.1 * swell(k, 0.3, 0.6) }).shine('gold', { kind: 'rays', d: 2150, at: 'U', s: 64, alpha: (k) => 0.45 * swell(k, 0.15, 0.4), back: true });
    f.rings('U', 'rainbow', { n: 6, r: 64, d: 1000, gap: 130, w: 1.3 }).shock({ e: hue('gold'), at: 'Ufoot', d: 1300, r: 86, w: 5, flat: 0.24, back: true }).burst('U', 'rainbow', { n: 130, sp: 60, s: 5, d: 1600 }).puffs({ kind: 'ember', e: hue('gold'), n: 280, from: 'Ufoot', area: [22, 4], spawn: 1500, life: [500, 1000], dir: -90, spread: 24, v: [24, 80], size: [0.6, 0.25], stretch: 0.02, gain: 2 }).shake(0, 1500, 1.6).snd('buff', { p: 0.7 }).snd('buff', { t: 260, p: 1 }).snd('buff', { t: 520, p: 1.3 }).snd('boom', { p: 1.2, v: 0.7 });
    f.shotEnd(); f.leave(); f.contact = f.c;
    return f.aura('U', 'rainbow', { d: 900, n: 70, s: 4 }).rings('Ufoot', 'gold', { n: 3, form: 'ring', r: 34, d: 760 }).glow('U', 'gold', { d: 1100 }).snd('buff', { p: 1.2 });
  };

  // Genesis Supernova: Mew gathers a star of mind power and drops it.
  R['z-mewniumz'] = (f) => {
    const V = hue('psy'), space = { sky: ['#04010e', '#1c0a4a', '#7a2ca8'], stars: 60, focus: [0.5, 0.36] };
    open(f, 'psy', at('psy', { stars: 40 }));
    f.shot(2900, { U: [[0.5, 0.84, 0.24], [0.5, 0.8, 0.24], [0.5, 0.84, 0.24], [0.5, 0.82, 0.24]], place: space });
    const S = f.pt(0.5, 0.34);
    f.mass('psy', { from: S, d: 2930, s0: 2, s1: 21 }).body({ e: V, d: 2930, at: S, r: (k) => 2 + 17 * smooth(k), rough: 0.7, grain: 0.7, flow: [0.5, -0.1], eat: 0.42, heat: 0.84, alpha: 0.8 });
    for (let i = 0; i < 4; i++) f.wound({ e: i % 2 ? 'z' : V, t: 300 + i * 400, d: 2600 - i * 400, run: 1100, coil: { at: S, r: 25 - i * 2, r2: 23, y0: 8 - i * 3, y1: -8 + i * 3, turns: 2, a: i * 90 }, w: [0.7, 1.7] });
    for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.6, p = (r, b) => ({ x: S.x + Math.cos(a + b) * r * f.u, y: S.y + Math.sin(a + b) * r * 0.7 * f.u }); f.ribbon({ e: i % 3 ? V : 'z', t: 100 + i * 240, d: 1000, run: 600, path: [p(52, 0), p(36, 1), p(18, 1.8), S], w: [1, 2.6], wave: 1, back: i % 2 > 0 }); }
    f.puffs({ kind: 'ember', e: V, n: 320, from: S, area: [54, 36], shape: 'ring', spawn: 2300, life: [400, 800], to: S, bend: 1.7, swirl: 0.45, size: [0.6, 0.25], stretch: 0.022, gain: 2.2 }).motion('U', 0, 2930, (k, ms) => ({ b: 1.15 + 0.15 * k, glow: V[1] })).snd('psy', { d: 2700, p: 0.5 }).snd('charge', { d: 2700, p: 0.45 }).snd('quake', { d: 2700, v: 0.6 }).shake(300, 2600, 1, (k) => k, 27);
    const hit = 1250;
    f.shot(4300, { T: [0.5, 0.74, 0.26], place: { ...space, sky: ['#08021c', '#3a1270', '#c04ad0'], ground: [0.76, ['#6a2aa0', '#14042c']], focus: [0.5, 0.7] } });
    const from = f.pt(0.5, -0.6), to = f.pt(0.5, 0.58), fall = (k, ms) => ({ x: from.x, y: lerp(from.y, to.y, easeIn(clamp(ms / hit)) * 0.7 + clamp(ms / hit) * 0.3) });
    f.light({ kind: 'shadow', d: 700, at: 'Tfoot', s: 14, flat: 0.2, alpha: 0.6, back: true }).shine('psy', { d: hit, at: 'Tfoot', s: (k) => 10 + 60 * k, flat: 0.3, alpha: (k) => 0.7 * k, back: true }).ball('psy', 0, hit + 40, (k, ms) => ({ ...fall(k, ms), r: 16 * f.u, a: 1 }), { spin: 3 }).body({ e: V, d: hit + 40, at: fall, to: (k, ms) => { const p = fall(k, ms); return { x: p.x, y: p.y - 34 * f.u }; }, r: 19, r2: 8, rough: 0.9, grain: 0.6, flow: [0, -2], eat: 0.36, heat: 0.84, alpha: 0.85 }).puffs({ kind: 'ember', e: V, n: 200, from: [f.pt(0.5, -0.1), f.pt(0.5, 0.6)], area: [16, 10], spawn: hit, life: [300, 700], dir: -90, spread: 20, v: [40, 120], size: [0.6, 0.3], stretch: 0.02, gain: 2 }).motion('T', 0, hit, (k, ms) => ({ x: Math.sin(ms / 21) * 0.9 * k })).snd('warp', { d: hit, p: 0.35 }).snd('whoosh', { d: hit, p: 0.4 });
    blast(f, 'psy', { t: hit, s: 1.2, d: 3000, stuff: ['psy'], heat: 0.78, at: f.pt(0.5, 0.66) }); for (let i = 0; i < 4; i++) f.shock({ e: i % 2 ? hue('z') : V, t: hit + 200 + i * 260, d: 1400, at: 'Tfoot', r: 96, w: 3, flat: 0.24, trail: 1.6 });
    f.beam('psy', { t: hit, from: f.pt(0.5, 1.1), to: f.pt(0.5, -0.1), w: 20, d: 2200, style: 'plain', snd: 'beam', p: 0.5, soft: 0.5 }).motion('T', hit, 3080, (k, ms) => ({ x: Math.sin(ms / 19) * (1 - k), y: 1.4 }));
    return home(f, 'psy', () => f.rings('Tfoot', 'psy', { n: 3, form: 'ring', r: 50, d: 700, gap: 90 }).burst('T', 'psy', { n: 24, sp: 24 }));
  };

  for (const id in R) R[id].scene = true;
  return R;
})());
