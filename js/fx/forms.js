// The transformations: Mega Evolution, Terastallizing, Dynamaxing and Gigantamaxing, each a scene of 4 to 7 seconds that
// a tap skips. First the item that starts it (never its trainer), then the change, then the new form. The Pokémon has two
// pictures here, its old look and its new one (play.js adds them); become() says when one takes the place of the other.
//
// Fx.formOf(e) finds the scene of an event from the battle engine. Without one, or without WebGL 2, battle-ui.js shows
// its simple effect.

Object.assign(Fx.Show.prototype, (() => {
  const { clamp, lerp, smooth, rnd } = Fx, RAD = Math.PI / 180, V = (x, k, ms) => (typeof x === 'function' ? x(k, ms) : x);
  const tint = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 1.6);
  const SCAPE = { prism: 0, night: 1, storm: 2 }, STONE = { mega: 0, key: 1, ball: 2 }, ITEM = { orb: 0, band: 1 }, BALL = { pokeball: 0, greatball: 1, ultraball: 2, masterball: 3, premierball: 4 };
  // The symbol of Mega Evolution, on a grid of 100 like the marks of the Z-Crystals.
  const px = (n) => ((n - 366) / 5.9 + 50).toFixed(1), path = (s) => s.replace(/\d+/g, px);
  const SIGIL = path('M412 92C330 95 250 140 190 195C155 230 142 265 142 300C142 370 190 410 245 448C310 492 345 530 352 620Q354 640 372 640C440 636 510 595 555 540C580 510 591 480 591 440C591 380 550 330 495 292C440 255 395 215 402 160C405 135 415 120 424 104Q426 92 412 92ZM340 168L270 200L355 237Q343 205 340 168ZM225 235L204 268Q330 350 510 390Q470 345 418 312Q310 285 225 235ZM206 330Q220 395 290 430Q390 480 517 500Q535 475 532 447Q340 420 206 330ZM381 514L472 540L397 578Q392 545 381 514Z');

  // The signs on the Blue Orb (alpha) and the Red Orb (omega), after the official pictures.
  const grid = (s) => { let i = 0; return s.replace(/-?[\d.]+/g, (v) => { const x = i++ % 2; return ((v - (x ? 40.4 : 39.5)) * 2 + 50).toFixed(1); }); }, round = (r) => `A${r} ${r} 0 1 `;
  const SIGNS = {
    alpha: `${grid('M48.2 50.6')}${round(33.2)}1 ${grid('48.6 30.2 Q47.4 27.8 48.4 26.2 Q51.2 22.4 51.4 20.4 Q54.6 17.4 57.4 20.4 Q61 24 57.4 26.6 Q54.6 28 53.6 29.2 Q55 31 53.4 33.6 L50.8 37 Q51.6 40.5 50.6 44 L53.6 47.6 Q55 50 53.6 52.2 Q55.6 53.6 57.6 55.2 Q61 58 57.4 61 Q54.4 63 51.6 60.6 Q50.6 57.4 48.4 54.8 Q47.2 53 48.2 50.6Z M45 40.4')}${round(19.6)}0 ${grid('25.4 40.4')}${round(19.6)}0 ${grid('45 40.4')}Z`,
    omega: `${grid('M37.7 48.6')}${round(21.6)}1 ${grid('41.3 48.6 Q46.6 51.6 50 58.2 Q56 52.8 67 52 Q60 49.6 56.2 47.2')}${round(36.4)}0 ${grid('22.8 47.2 Q19 49.6 12 52 Q23 52.8 29 58.2 Q32.4 51.6 37.7 48.6Z')}`,
  };

  return {
    // The Pokémon that changes, in this shot. was, is: spots [x, y (its feet), its height] from 0 to 1 of the scene, or a list of
    // them to move through; at: when it changes, in ms after the start of the shot. move: false if the script moves it itself. The shot has U: false.
    become(d, { was = null, is = null, at = was ? (is ? d / 2 : Infinity) : 0, move = true }) {
      const flip = this.U0.dir < 0, u = this.u, W = this.w, H = this.h;
      const cast = (A, spots, t, len) => {
        const P = (Array.isArray(spots[0]) ? spots : [spots]).map(([x, y, h]) => { const s = Math.min((h * H) / A.h, (0.94 * W) / A.w); return { X: (flip ? 1 - x : x) * W, Y: y * H, s }; });
        if (move) this.motions.push({ side: A.side, u, o: A.o, t: this.c + t, d: len, at: (k) => { const q = clamp(k) * (P.length - 1), i = Math.min(Math.floor(q), P.length - 1), a = P[i], b = P[Math.min(i + 1, P.length - 1)], m = smooth(q - i), s = lerp(a.s, b.s, m); return { x: (lerp(a.X, b.X, m) - A.x) / u, y: (lerp(a.Y, b.Y, m) - A.foot) / u, s }; } });
        const p = P[P.length - 1], w = A.w * p.s, h = A.h * p.s; return { ...A, x: p.X, y: p.Y - h * 0.5, w, h, top: p.Y - h, foot: p.Y, r: clamp((w + h) / 4, 6 * u, 26 * u), mouth: { x: p.X + A.dir * w * 0.2, y: p.Y - h * 0.68 } };
      };
      if (was) this.U = cast(this.U0, was, 0, Math.min(at, d + 30));
      if (is) { this.turnAt = this.c + at; this.N = cast(this.N0, is, at, d + 30 - at); if (!was) this.U = this.N; }
      return this;
    },
    // Where a scene plays (shaders-forms.js). on*: 0 to 1, how much is going on.
    scape({ kind, e = this.el, t = 0, d = 1000, horizon = 0.8, focus = [0.5, 0.5], on = 0.5, go = 0.2, gain = 1 }) {
      this.note('scape', [kind, e, d]);
      const f = this.pt(...focus);
      return this.pane('scape', e, t, d, this.all(), (k, ms) => ({ uKind: { i: SCAPE[kind] }, uFocus: [f.x / this.w, f.y / this.h, V(on, k, ms)], uHorizon: horizon, uGo: go }), { back: true, gain });
    },
    // A stone or a ball. at*: a place, s*: its radius. spin*, tip*: degrees. lit*: 0 to 1.
    orbit3d(shader, vals, e, { t = 0, d = 1000, at = 'mid', s = 8, spin = 0, tip = 0, lit = 0, alpha = 1, gain = 1, back = false }) {
      const u = this.u; // that of the scene; after it, this.u is another
      return this.pane(shader, e, t, d, (k, ms) => { const p = this.at(V(at, k, ms)), S = V(s, k, ms) * u; return [p.x, p.y, S, S]; }, (k, ms) => (V(s, k, ms) > 0.05 ? { ...V(vals, k, ms), uTurn: [V(spin, k, ms) * RAD, V(tip, k, ms) * RAD], uLit: V(lit, k, ms) } : null), { alpha, gain, back });
    },
    // kind: mega, key or ball. ball, into: the id of the ball, and of the one it turns into; mix*: 0 to 1, how far; grid*: how much light runs over it.
    stone(kind, { colors = ['#ffffff', '#ffffff', '#ffffff'], e = this.el, ball = 'premierball', into = 'premierball', mix = 0, grid = 0, ...o } = {}) {
      this.note('stone', [kind, colors, o.t, o.d]);
      const [a, b, c] = colors.map(tint), plain = { uKind: { i: STONE[kind] }, uTint: a, uInk: b, uGlint: c };
      if (kind === 'ball') { const pair = [BALL[ball] ?? 0, BALL[into]]; return this.orbit3d('stone', (k, ms) => ({ ...plain, uBall: pair, uMix: V(mix, k, ms), uGrid: V(grid, k, ms) }), e, o); }
      if (kind !== 'key') return this.orbit3d('stone', plain, e, o);
      return this.marked('stone', plain, e, o);
    },
    item(kind, { e = this.el, ...o } = {}) { this.note('item', [kind, o.t, o.d]); return this.orbit3d('item', { uKind: { i: ITEM[kind] } }, e, o); },
    // The same with the symbol of Mega Evolution on it: that is a picture on the graphics card, so it is asked for when it is drawn.
    marked(shader, vals, e, { t = 0, d = 1000, at = 'mid', s = 8, spin = 0, tip = 0, lit = 0, alpha = 1, gain = 1, show, sym = SIGIL }) {
      const q = rnd(40); return this.gpuLayer(t, d, false, (G, k, ms) => { const p = this.at(V(at, k, ms)), S = V(s, k, ms) * this.u, a = V(alpha, k, ms); if (S > 0.3 && a > 0.002) G.quad(shader, { pal: Fx.el(e).pal, seed: q, gain, alpha: a }, ms, [p.x, p.y, S, S], { ...vals, uTurn: [V(spin, k, ms) * RAD, V(tip, k, ms) * RAD], uLit: V(lit, k, ms), uShow: V(show ?? 1, k, ms), uSym: G.mark(sym) }); });
    },
    // Its symbol, made of light.
    sigil({ t = 0, d = 900, at = 'mid', s = 6, show = 1, alpha = 1, gain = 1.2 } = {}) { this.note('sigil', [t, d]); return this.marked('sigil', {}, 'light', { t, d, at, s, alpha, gain, show }); },
    // The Blue Orb (alpha) or the Red Orb (omega): a cut gem with its sign inside. s*: half its height. only: just the sign, made of light; show*: 0 to 1, how much of it.
    primalOrb(mark, { only = false, ...o } = {}) { this.note('primalorb', [mark, only, o.t, o.d]); return this.marked('primalorb', { uKind: { i: mark === 'alpha' ? 0 : 1 }, uOnly: only ? 1 : 0 }, 'light', { ...o, sym: SIGNS[mark] }); },
    // The shell a Pokémon Mega Evolves in. r*: its radius in units.
    shell({ t = 0, d = 1000, at = 'U', r = 20, crack = 0, gone = 0, alpha = 1, gain = 1 } = {}) {
      this.note('shell', [t, d]);
      const p = this.at(at), u = this.u; return this.pane('shell', 'fairy', t, d, (k, ms) => { const R = V(r, k, ms) * u * 2.25; return [p.x, p.y, R, R]; }, (k, ms) => ({ uAt: [p.x, p.y, V(r, k, ms) * u], uCrack: V(crack, k, ms), uGone: V(gone, k, ms) }), { alpha, gain });
    },
    // Tera crystals around a place on the ground. h: how high they close over it, in units.
    cluster({ t = 0, d = 1000, at = 'Ufoot', h = 40, color = '#ff6a50', grow = 1, lit = 0, alpha = 1 } = {}) {
      this.note('cluster', [t, d, color]);
      const p = this.at(at), S = (h * this.u) / 2, T = tint(color), s = rnd(40);
      for (const row of [0, 1]) this.pane('cluster', this.el, t, d, [p.x, p.y - S * 0.95, S * 1.7, S * 1.3], (k, ms) => ({ uAt: [p.x, p.y, S], uTint: T, uGrow: V(grow, k, ms), uLit: V(lit, k, ms), uRow: { i: row } }), { back: !row, alpha, s });
      return this;
    },
  };
})());

Fx.FORMS = (() => {
  const { clamp, smooth, easeOut, easeIn, swell, lerp } = Fx;
  const run = (ms, t0, t1, a = 0, b = 1, ease = smooth) => lerp(a, b, ease(clamp((ms - t0) / (t1 - t0))));
  const RAINBOW = ['#ff7a9c', '#ffd25e', '#7df0b0', '#6fb8ff', '#d08aff'], bow = (c) => ['#ffffff', c, c, Fx.shade(c, -0.55)];

  // Sparks in all colors.
  const confetti = (f, o) => { RAINBOW.forEach((c) => f.puffs({ kind: 'ember', gain: 1.9, ...o, e: bow(c), n: Math.round(o.n / 5) })); return f; };

  // Mega Evolution. The Key Stone answers the Mega Stone: light runs from one to the other, wraps the Pokémon in a shell of
  // all colors, and the shell cracks open. stone: the colors of the Mega Stone (glass, dark twist, bright twist).
  // roar(f, t, p): what is special about this form when it appears, t ms into the shot.
  // wish: Rayquaza needs no Mega Stone. The Key Stone calls it alone, and jade and golden light comes down from the sky.
  const mega = ({ stone, roar, wish }) => (f) => {
    f.el = 'psy'; f.scene();
    const A = 1550, B = 3700, u = f.u;
    // The two stones
    f.shot(A, { place: { scape: 'prism', on: (k, ms) => 0.12 + 0.75 * run(ms, 550, 1300), go: 0.12, horizon: 1.2, focus: [0.5, 0.48] }, wipe: false });
    const near = (ms) => 0.045 * run(ms, 1050, A, 0, 1, easeIn), K = (ms) => f.pt(wish ? 0.5 : 0.25 + near(ms), (wish ? 0.54 : 0.5) + 0.012 * Math.sin(ms / 260)), M = (ms) => (wish ? f.pt(0.5, -0.08) : f.pt(0.75 - near(ms), 0.46 - 0.012 * Math.sin(ms / 260))), C = f.pt(0.5, wish ? 0.54 : 0.48);
    for (const [P, e] of [[K, bow('#ffb0e0')], [M, bow('#8ad0ff')]]) f.light({ e, d: A, at: (k, ms) => P(ms), s: (k, ms) => 18 + 10 * run(ms, 300, 900), alpha: (k, ms) => 0.2 + 0.3 * run(ms, 300, 900), back: true }).light({ kind: 'rays', e, t: 250, d: A - 250, at: (k, ms) => P(ms + 250), s: 34, alpha: (k) => 0.6 * swell(k, 0.4, 0.1), back: true });
    if (wish) for (let i = 0; i < 6; i++) { const s = i % 2 ? 1 : -1, q = 0.12 + 0.13 * i; f.ribbon({ e: wish[i % wish.length], t: 260 + i * 70, d: A - 260 - i * 70, run: 520, path: [f.pt(0.5 + s * q, -0.06), f.pt(0.5 + s * (q + 0.1), 0.3), f.pt(0.5 + s * 0.26, 0.86 - i * 0.03), C], w: [0.7, 1.7], wave: 1.4, speed: 2.2, gain: 1.15, stay: true, back: true }); }
    else RAINBOW.forEach((c, i) => { const y = (i - 2) * 0.2, a = K(600), b = M(600); f.ribbon({ e: bow(c), t: 330 + i * 60, d: A - 330 - i * 60, run: 420, path: [i % 2 ? a : b, { x: lerp(a.x, b.x, i % 2 ? 0.33 : 0.67), y: C.y + y * f.h }, { x: lerp(a.x, b.x, i % 2 ? 0.67 : 0.33), y: C.y - y * f.h }, i % 2 ? b : a], w: [0.8, 1.3], wave: 0.9, speed: 2.2, gain: 1.15, stay: true, back: i > 2 }); });
    confetti(f, { t: 250, n: 120, from: [K(500), C, M(500)], area: [12, 9], spawn: 1050, life: [350, 700], spread: 180, v: [4, 22], drag: 1, size: [0.5, 0.2], stretch: 0.02, curl: 8 });
    f.stone('key', { d: A, at: (k, ms) => K(ms), s: (k, ms) => (wish ? 15 : 12) * run(ms, 0, 380, 0.3, 1, easeOut), spin: (k, ms) => run(ms, 0, 650, -200, 12, easeOut), tip: 8, lit: (k, ms) => run(ms, 180, 620), alpha: (k, ms) => clamp(ms / 160) });
    if (!wish) f.stone('mega', { colors: stone, d: A, at: (k, ms) => M(ms), s: (k, ms) => 12 * run(ms, 60, 440, 0.3, 1, easeOut), spin: (k, ms) => run(ms, 0, 720, 210, -14, easeOut), tip: 8, lit: (k, ms) => run(ms, 420, 900), alpha: (k, ms) => clamp((ms - 60) / 160) });
    f.light({ kind: 'flare', e: bow('#ffd0f0'), t: 620, d: A - 620, at: C, s: (k) => 12 + 26 * k, alpha: (k) => 0.42 * smooth(clamp(k * 1.5)), back: true })
      .snd('chime', { t: 60, p: 0.7 }).snd('chime', { t: 420, p: 1 }).snd('charge', { t: 150, d: 1450, p: 0.9 }).snd('beam', { t: 400, d: 1100, p: 1.1, v: 0.4 });

    // The Pokémon in its shell, and what comes out of it
    const SHUT = 760, OPEN = 1660, TURN = OPEN - 20; // the shell is closed; it bursts; the new look is there
    f.shot(B, { U: false, place: { scape: 'prism', on: (k, ms) => 0.25 + 0.6 * run(ms, 200, 1600) - 0.3 * run(ms, OPEN + 700, 3300), go: 0.22, horizon: 0.86, focus: [0.5, 0.52] } });
    f.become(B, { was: [[0.5, 0.88, 0.58], [0.5, 0.88, 0.6]], is: [[0.5, 0.92, 0.66], [0.5, 0.92, 0.71]], at: TURN });
    const P = f.U, N = f.N, mid = { x: P.x, y: lerp(P.y, N.y, 0.5) }, foot = { x: P.x, y: N.foot }, R = clamp(Math.max(P.h, N.h * 0.9, P.w * 0.92) / u * 0.6, 14, 21);
    f.light({ kind: 'shadow', d: B, at: foot, s: 17, flat: 0.2, alpha: 0.6, back: true });
    RAINBOW.forEach((c, i) => { const s = i % 2 ? 1 : -1, y = 0.08 + 0.2 * i; f.ribbon({ e: bow(c), t: i * 50, d: 900, run: 480, path: [{ x: f.w * (0.5 + s * 0.6), y: y * f.h }, { x: f.w * (0.5 + s * 0.2), y: (y - 0.12) * f.h }, { x: f.w * (0.5 - s * 0.24), y: (0.3 + 0.1 * i) * f.h }, mid], w: [1, 2.2], wave: 1.2, gain: 1.05, back: i > 2 }); f.wound({ e: bow(c), t: 230 + i * 60, d: 700, run: 460, coil: { at: mid, r: R * 0.98, r2: R * 0.8, y0: (2 - i) * R * 0.4, y1: (1.4 - i) * R * 0.4, turns: 1.2, a: i * 72 }, w: [0.7, 1.5], gain: 1.1 }); });
    f.motion('U', 0, TURN, (k, ms) => ({ b: 1 + 0.9 * run(ms, 260, SHUT), y: -1.2 * run(ms, 200, SHUT) }))
      .shell({ t: 380, d: 1830, at: mid, r: (k, ms) => R * (run(ms, 0, 420, 0.55, 1, easeOut) + 0.04 * Math.sin(ms / 95) * run(ms, 480, 1300) + 0.35 * run(ms, 1280, 1710, 0, 1, easeOut)), crack: (k, ms) => run(ms, 520, 1290, 0, 1, (q) => q), gone: (k, ms) => run(ms, 1270, 1530, 0, 1.05, (q) => q), alpha: (k, ms) => smooth(clamp(ms / 330)) })
      .puffs({ kind: 'ember', e: bow('#ffb8ea'), t: 200, n: 190, from: mid, area: [40, 28], shape: 'ring', spawn: 1250, life: [300, 560], to: mid, bend: 1.7, swirl: 0.4, size: [0.55, 0.25], stretch: 0.022, gain: 2 })
      .light({ e: bow('#ffc6ee'), t: 350, d: 1830, at: mid, s: (k) => R * (1.6 + 0.9 * k), alpha: (k) => 0.5 * swell(k, 0.6, 0.3), back: true })
      .shake(SHUT, OPEN - SHUT, 0.9, (k) => k, 24).snd('charge', { d: 1600, p: 0.6 }).snd('ice', { t: 1080, p: 0.7, v: 0.6 }).snd('ice', { t: 1320, p: 0.8, v: 0.7 }).snd('ice', { t: 1540, p: 0.95, v: 0.8 });
    // A heart beats inside: rings of light, one with every beat
    for (const [i, t] of [820, 1130, 1400].entries()) f.shock({ e: bow(RAINBOW[i * 2]), t, d: 560, at: mid, r0: R, r: R * 2.3, w: 0.9, trail: 0.8, alpha: 0.6, back: true });
    // It bursts
    f.contact = f.c + OPEN;
    const T = OPEN;
    f.light({ kind: 'flare', e: bow('#ffd8f2'), t: T - 200, d: 1100, at: mid, s: 58, alpha: (k) => 0.42 * swell(k, 0.35, 0.6) })
      .light({ kind: 'rays', e: bow('#ff9ad8'), t: T, d: 2000, at: mid, s: (k) => 40 + 22 * k, alpha: (k) => 0.75 * swell(k, 0.12, 0.6), back: true })
      .parts(Array.from({ length: 70 }, (_, i) => { const a = Fx.rnd(Fx.TAU), v = Fx.rnd(26, 86) * u, c = RAINBOW[i % 5]; return { t: T + Fx.rnd(60), d: Fx.rnd(620, 1250), x: mid.x + Math.cos(a) * R * 0.8 * u, y: mid.y + Math.sin(a) * R * 0.8 * u, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 10 * u, g: 60 * u, drag: 1.4, s0: Fx.rnd(2.4, 6) * u, s1: 1.4 * u, r: Fx.rnd(6), vr: Fx.rnd(-7, 7), img: Fx.make('ice', ['#ffffff', Fx.shade(c, 0.5), c, Fx.shade(c, -0.35)]) }; }))
      .puffs({ kind: 'glow', e: bow('#ff8fd0'), t: T, n: 30, from: mid, area: [R * 0.7, R * 0.7], spawn: 120, life: [420, 800], spread: 180, v: [14, 40], drag: 2, size: [6, 13], alpha: 0.3 });
    confetti(f, { t: T, n: 260, from: mid, area: [R, R], spawn: 160, life: [500, 1300], spread: 180, v: [22, 96], drag: 1.7, g: [0, 12], size: [0.65, 0.2], stretch: 0.024 });
    RAINBOW.forEach((c, i) => f.shock({ e: bow(c), t: T + i * 55, d: 800, at: mid, r: 66 - i * 4, w: 1.5, trail: 0.7, alpha: 0.75 }));
    f.shock({ e: bow('#ff9ad8'), t: T + 30, d: 1100, at: foot, r: 80, w: 4, flat: 0.22, back: true }).shake(T, 700, 2.4)
      .snd('shatter', { t: T, p: 0.8 }).snd('boom', { t: T, p: 0.8 }).snd('roar', { t: T + 330, d: 1200, p: 0.75 }).snd('chime', { t: T + 380, p: 1.2 });
    // The new form, and the symbol above it
    const U = f.U; f.U = N;
    f.motion('U', TURN, B + 30 - TURN, (k, ms) => { const q = ms + TURN - T, r = run(q, 330, 520) * (1 - run(q, 1350, 1750)); return { b: 1 + 0.9 * (1 - run(q, 0, 520)), s: 1 + 0.045 * r, x: Math.sin(ms / 17) * 0.35 * r }; });
    roar(f, T, N); f.U = U;
    const S = f.pt(0.5, 0.125);
    f.sigil({ t: T + 420, d: B - T - 390, at: S, s: (k, ms) => 8.4 * run(ms, 0, 320, 1.7, 1, easeOut), show: (k, ms) => run(ms, 0, 380), alpha: (k, ms) => clamp(ms / 160) })
      .light({ e: bow('#ffe0f4'), t: T + 420, d: B - T - 390, at: S, s: 14, alpha: (k) => 0.2 * swell(k, 0.3, 0.05), back: true });
    f.shotEnd(); f.leave();
    confetti(f, { n: 90, from: 'U', area: [f.U.r / f.u, f.U.r / f.u], spawn: 200, life: [250, 420], dir: -90, spread: 60, v: [6, 24], size: [0.45, 0.2], curl: 6 }).shock({ e: bow('#ff9ad8'), t: 0, d: 600, at: 'U', r: 30, w: 1.4, trail: 0.7 });
  };

  // Primal Reversion. No stones and no bracelet: the orb glows with its sign, the power of nature floods in and closes over the
  // Pokémon, and it comes out as it was in the old days. e: the element; mark: alpha (Kyogre) or omega (Groudon).
  const primal = ({ roar, e, mark }) => (f) => {
    f.el = e; f.scene();
    const A = 1550, B = 3700, u = f.u, sea = e === 'sea', HOT = sea ? ['#f4ffff', '#8ce0ff', '#2070f0', '#081c70'] : ['#fffbe0', '#ffc45c', '#f04c1c', '#5c0c08'], LIGHT = ['#ffffff', '#ffffff', HOT[1], HOT[2]], RAGE = sea ? 'water' : 'fire';
    // The orb
    f.shot(A, { place: { scape: 'storm', on: (k, ms) => 0.15 + 0.7 * run(ms, 450, 1300), go: 0.12, horizon: 1.2, focus: [0.5, 0.48] }, wipe: false });
    const C = f.pt(0.5, 0.48), O = (ms) => ({ x: C.x, y: C.y - 0.01 * f.h * Math.sin(ms / 260) }), size = (ms) => 15 * run(ms, 0, 420, 0.3, 1, easeOut) + 5 * run(ms, 1000, A, 0, 1, easeIn);
    f.light({ e: HOT, d: A, at: C, s: (k, ms) => 24 + 24 * run(ms, 300, 1300), alpha: (k, ms) => 0.25 + 0.3 * run(ms, 300, 1000), back: true }).light({ kind: 'rays', e: HOT, t: 300, d: A - 300, at: C, s: 58, alpha: (k) => 0.65 * swell(k, 0.5, 0.05), back: true })
      .primalOrb(mark, { d: A, at: (k, ms) => O(ms), s: (k, ms) => size(ms), spin: (k, ms) => 15 * Math.sin(ms / 430 - 1.9), tip: (k, ms) => 6 * Math.sin(ms / 610), lit: (k, ms) => run(ms, 380, 1050), alpha: (k, ms) => clamp(ms / 160) })
      .puffs({ kind: 'ember', e: HOT, t: 150, n: 220, from: C, area: [58, 38], shape: 'ring', spawn: 1050, life: [320, 600], to: C, bend: 1.7, swirl: 0.5, size: [0.6, 0.25], stretch: 0.022, gain: 2 });
    for (const [i, t] of [560, 900, 1200].entries()) f.shock({ e: HOT, t, d: 620, at: C, r0: 14, r: 52 + i * 8, w: 1.4, trail: 0.9, alpha: 0.7, back: true });
    f.snd('charge', { t: 100, d: 1450, p: 0.55 }).snd('chime', { t: 380, p: 0.5 }).snd('quake', { t: 500, d: 1100, v: 0.8 });

    // Nature takes it back
    const SHUT = 820, OPEN = 1660, TURN = OPEN - 20;
    f.shot(B, { U: false, place: { scape: 'storm', on: (k, ms) => 0.3 + 0.6 * run(ms, 200, 1600) - 0.3 * run(ms, OPEN + 700, 3300), go: 0.22, horizon: 0.86, focus: [0.5, 0.52] } });
    f.become(B, { was: [[0.5, 0.9, 0.56], [0.5, 0.9, 0.6]], is: [[0.5, 0.94, 0.7], [0.5, 0.94, 0.75]], at: TURN });
    const P = f.U, N = f.N, mid = { x: P.x, y: lerp(P.y, N.y, 0.5) }, foot = { x: P.x, y: N.foot }, R = clamp(Math.max(P.h, N.h * 0.9, P.w * 0.92) / u * 0.6, 14, 23);
    f.light({ kind: 'shadow', d: B, at: foot, s: 20, flat: 0.2, alpha: 0.6, back: true }).motion('U', 0, TURN, (k, ms) => ({ b: 1 + 1.1 * run(ms, 300, SHUT + 300), y: -1 * run(ms, 200, SHUT), x: Math.sin(ms / 15) * 0.5 * run(ms, 500, 1500) }));
    for (let i = 0; i < 5; i++) f.wound({ e: i % 2 ? RAGE : HOT, t: 80 + i * 170, d: 1080, run: 700, coil: { at: foot, r: R * (1.5 - i * 0.1), r2: R * 0.75, y0: 0, y1: -R * (1.1 + 0.28 * i), turns: 2, a: i * 74 }, w: [1.2, 3.4], gain: 1.05 });
    const full = (ms) => R * (0.2 + 0.9 * easeOut(clamp(ms / 520)) + 0.12 * run(ms, 700, 1000)), veil = (ms) => clamp(ms / 220) * (1 - run(ms, OPEN - SHUT + 190, OPEN - SHUT + 330));
    if (sea) f.ball('water', SHUT - 180, OPEN - SHUT + 340, (k, ms) => ({ x: mid.x, y: mid.y, r: full(ms) * u, a: veil(ms) })); else f.body({ e: HOT, t: SHUT - 180, d: OPEN - SHUT + 340, at: mid, r: (k, ms) => full(ms) * 1.04, rough: 0.5, grain: 0.7, flow: [0, -0.8], alpha: (k, ms) => veil(ms) });
    f.puffs({ kind: 'ember', e: HOT, t: 120, n: 240, from: mid, area: [46, 32], shape: 'ring', spawn: 1250, life: [300, 560], to: mid, bend: 1.8, swirl: 0.5, size: [0.6, 0.25], stretch: 0.022, gain: 2 })
      .puffs({ kind: sea ? 'smoke' : 'flame', gain: sea ? 0 : 1, e: sea ? ['#ffffff', '#dcf4ff', '#5cb0f0', '#1c4ca8'] : 'fire', t: 60, n: 170, from: foot, area: [R * 1.7, 2], shape: 'ring', spawn: 1350, life: [360, 640], dir: -90, spread: 14, v: [20, 56], size: [5, 1.8], curl: 4, alpha: sea ? 0.5 : 0.9, back: true })
      .light({ e: HOT, t: 250, d: 1700, at: mid, s: (k) => R * (1.7 + 1.1 * k), alpha: (k) => 0.55 * swell(k, 0.6, 0.3), back: true }).crater(sea ? 'rock' : 'lava', { t: 240, d: B - 280, at: foot, r: 0.9, w: 1.8 })
      .shake(300, OPEN - 300, 1.2, (k) => 0.3 + 0.7 * k, 24).snd(sea ? 'water' : 'fire', { d: 1700, p: 0.5 }).snd('charge', { t: 200, d: 1450, p: 0.45 });
    // It bursts
    f.contact = f.c + OPEN;
    const T = OPEN;
    f.light({ kind: 'flare', e: LIGHT, t: T - 200, d: 1100, at: mid, s: 60, alpha: (k) => 0.42 * swell(k, 0.35, 0.6) }).light({ kind: 'rays', e: HOT, t: T, d: 2000, at: mid, s: (k) => 44 + 24 * k, alpha: (k) => 0.75 * swell(k, 0.12, 0.6), back: true })
      .puffs({ kind: 'ember', e: HOT, t: T, n: 300, from: mid, area: [R, R], spawn: 160, life: [500, 1300], spread: 180, v: [24, 104], drag: 1.7, g: [0, 26], size: [0.75, 0.25], stretch: 0.024, gain: 2 })
      .puffs({ kind: 'rock', e: 'rock', t: T, n: 46, from: foot, area: [R, 1], shape: 'line', spawn: 140, life: [600, 1000], dir: -90, spread: 58, v: [30, 84], g: [0, 90], size: [1.3, 0.9], gain: 0.4 });
    for (let i = 0; i < 3; i++) f.shock({ e: i === 1 ? LIGHT : HOT, t: T + i * 90, d: 860, at: mid, r: 74 - i * 8, w: 2.2, trail: 0.9, alpha: 0.8 });
    f.shock({ e: HOT, t: T + 30, d: 1200, at: foot, r: 92, w: 5, flat: 0.2, rough: 0.7, back: true }).shake(T, 900, 2.8).snd('boom', { t: T, p: 0.55 }).snd('roar', { t: T + 300, d: 1300, p: 0.45 });
    // The old form, and its sign above it
    const U = f.U; f.U = N;
    f.motion('U', TURN, B + 30 - TURN, (k, ms) => { const q = ms + TURN - T, r = run(q, 300, 520) * (1 - run(q, 1350, 1750)); return { b: 1 + 0.9 * (1 - run(q, 0, 520)), s: 1 + 0.05 * r, x: Math.sin(ms / 17) * 0.45 * r }; });
    roar(f, T, N); f.U = U;
    const S = f.pt(0.5, 0.125);
    f.primalOrb(mark, { only: true, t: T + 420, d: B - T - 390, at: S, s: (k, ms) => 6 * run(ms, 0, 320, 1.7, 1, easeOut), show: (k, ms) => run(ms, 0, 420), alpha: (k, ms) => clamp(ms / 160) }); f.light({ e: HOT, t: T + 420, d: B - T - 390, at: S, s: 17, alpha: (k) => 0.4 * swell(k, 0.3, 0.05), back: true });
    f.shotEnd(); f.leave();
    f.puffs({ kind: 'ember', e: HOT, n: 100, from: 'U', area: [f.U.r / f.u, f.U.r / f.u], spawn: 200, life: [250, 420], dir: -90, spread: 60, v: [6, 26], size: [0.5, 0.2], curl: 6, gain: 2 }).shock({ e: HOT, t: 0, d: 600, at: 'U', r: 32, w: 1.6, trail: 0.7 });
  };

  // Terastallizing. The Tera Orb fills with light and bursts above the Pokémon, crystals grow out of the ground and close
  // over it, and it breaks out of them as a crystal, with its Tera Jewel on its head. e: the element of the type; color: of its crystals; bits: what flies around it then.
  const tera = ({ e, color, bits }) => (f) => {
    f.el = e; f.scene();
    const A = 1200, B = 3050, u = f.u, glow = e === 'fire' ? 'fire' : ['#ffffff', Fx.shade(color, 0.45), color, Fx.shade(color, -0.45)], TEAL = ['#ffffff', '#c4fff2', '#4fe8d0', '#12788c'];
    f.shot(A, { place: { scape: 'night', on: (k, ms) => 0.1 + 0.6 * run(ms, 300, 1000), horizon: 0.88, focus: [0.5, 0.5] }, wipe: false });
    const O = (ms) => { const q = run(ms, 960, A, 0, 1, easeIn); return f.pt(0.5, 0.5 - 0.75 * q + 0.03 * swell((ms - 780) / 220, 0.5, 0.5) + 0.008 * Math.sin(ms / 230)); }, C = f.pt(0.5, 0.5);
    f.light({ e: TEAL, d: A, at: (k, ms) => O(ms), s: (k, ms) => 18 + 16 * run(ms, 250, 900), alpha: (k, ms) => 0.12 + 0.42 * run(ms, 250, 900), back: true })
      .light({ kind: 'rays', e: TEAL, t: 300, d: A - 300, at: (k, ms) => O(ms + 300), s: (k) => 30 + 14 * k, alpha: (k) => 0.7 * swell(k, 0.45, 0.1), back: true })
      .item('orb', { d: A, at: (k, ms) => O(ms), s: (k, ms) => 17 * run(ms, 0, 360, 0.35, 1, easeOut), spin: (k, ms) => run(ms, 0, 620, 150, 24, easeOut) - 14 * run(ms, 620, 1100), tip: (k, ms) => 14 + 3 * Math.sin(ms / 300), lit: (k, ms) => run(ms, 330, 760), alpha: (k, ms) => clamp(ms / 160) });
    // Energy is drawn in from all around, and two rings of light turn about it
    for (let i = 0; i < 6; i++) { const a = i * 1.047 + 0.3, x = C.x + Math.cos(a) * 58 * u, y = C.y + Math.sin(a) * 36 * u, b = a + 1.1; f.ribbon({ e: i % 3 ? TEAL : e, t: 130 + i * 65, d: 640, run: 420, path: [{ x, y }, { x: C.x + Math.cos(b) * 36 * u, y: C.y + Math.sin(b) * 24 * u }, { x: C.x + Math.cos(b + 0.9) * 18 * u, y: C.y + Math.sin(b + 0.9) * 13 * u }, C], w: [0.5, 1.4], wave: 0.6, gain: 1.1, back: i % 2 === 0 }); }
    f.wound({ e: TEAL, t: 420, d: 760, run: 460, coil: { at: C, r: 22, r2: 20, y0: 3, y1: -1, turns: 1.7, a: 30 }, w: [0.5, 0.9], gain: 1.3 })
      .puffs({ kind: 'ember', e: TEAL, t: 60, n: 120, from: C, area: [44, 30], shape: 'ring', spawn: 750, life: [320, 620], to: C, bend: 1.8, swirl: 0.35, size: [0.5, 0.25], stretch: 0.02, gain: 2.1 })
      .snd('chime', { t: 80, p: 0.8 }).snd('charge', { d: 950, p: 1 }).snd('chime', { t: 620, p: 1.3 }).snd('whoosh', { t: 950, d: 300, p: 1.2 });

    const POP = 310, FULL = 1020, OPEN = 1400;
    f.shot(B, { U: false, place: { scape: 'night', on: (k, ms) => 0.2 + 0.45 * run(ms, POP, FULL) + 0.35 * run(ms, OPEN - 100, OPEN + 500), horizon: 0.84, focus: [0.5, 0.72] } });
    f.become(B, { was: [[0.5, 0.88, 0.54], [0.5, 0.88, 0.56]], is: [[0.5, 0.9, 0.76], [0.5, 0.9, 0.84]], at: OPEN - 30 });
    const P = f.U, N = f.N, G = { x: P.x, y: P.foot }, high = clamp((P.h / u) * 1.4, 38, 50), top = { x: P.x, y: P.top - 5 * u }, mid = { x: P.x, y: P.y };
    f.light({ kind: 'shadow', e: glow, d: B, at: G, s: 16, flat: 0.2, alpha: 0.6, back: true })
      .item('orb', { d: POP, at: (k) => { const s = f.pt(0.12, 1.05); return { x: lerp(s.x, top.x, k), y: lerp(s.y, top.y, k) - Math.sin(k * Math.PI) * 14 * u }; }, s: 3.4, spin: (k) => 700 * k, tip: 20, lit: 1 })
      .puffs({ kind: 'ember', e: TEAL, n: 50, from: [f.pt(0.12, 1.05), { x: lerp(f.pt(0.12, 0).x, top.x, 0.5), y: top.y + 6 * u }, top], area: [1, 1], spawn: POP, life: [240, 460], spread: 180, v: [1, 8], size: [0.5, 0.2], gain: 2.2 })
      .light({ kind: 'flare', e: TEAL, t: POP - 90, d: 850, at: top, s: 34, alpha: (k) => 0.62 * swell(k, 0.3, 0.6) }).shock({ e: TEAL, t: POP, d: 620, at: top, r: 40, w: 1.2, trail: 0.7 })
      .puffs({ kind: 'ember', e: TEAL, t: POP, n: 90, from: top, spawn: 60, life: [400, 800], spread: 180, v: [12, 48], drag: 1.6, g: [0, 60], size: [0.6, 0.2], stretch: 0.02, gain: 2.2 })
      .snd('whoosh', { d: 300, p: 1.1 }).snd('chime', { t: POP, p: 1.4 }).snd('shatter', { t: POP, p: 1.4, v: 0.5 });
    // The crystals close over it
    f.cluster({ t: POP + 80, d: OPEN - POP - 40, at: { x: G.x, y: G.y + 1.5 * u }, h: high, color, grow: (k, ms) => run(ms, 0, 720, 0, 1, (q) => q), lit: (k, ms) => 0.1 + 0.3 * run(ms, 300, 700) + 0.75 * run(ms, 780, OPEN - POP - 80), alpha: (k) => clamp((1 - k) * 22) })
      .motion('U', 0, OPEN - 30, (k, ms) => ({ b: 1 + 0.5 * run(ms, POP + 300, FULL), s: 1 - (1 - Math.min(0.92, (high * 0.6 * u) / P.w)) * run(ms, POP + 150, FULL), x: Math.sin(ms / 19) * 0.25 * run(ms, POP + 100, POP + 400) }))
      .puffs({ kind: 'ember', e: glow, t: POP + 80, n: 90, from: G, area: [22, 2], shape: 'line', spawn: 520, life: [420, 800], dir: -90, spread: 40, v: [16, 56], g: [0, 95], size: [0.7, 0.3], stretch: 0.02, gain: 2 })
      .shock({ e: glow, t: POP + 100, d: 800, at: G, r: 48, w: 2.4, flat: 0.22, back: true })
      .puffs({ kind: 'ember', e: glow, t: POP + 350, n: 150, from: mid, area: [40, 28], shape: 'ring', spawn: 560, life: [260, 480], to: mid, bend: 1.7, swirl: 0.3, size: [0.55, 0.25], stretch: 0.022, gain: 2.1 })
      .light({ e: glow, t: FULL - 100, d: OPEN - FULL + 700, at: mid, s: high * 1.05, alpha: (k) => 0.55 * swell(k, 0.5, 0.5), back: true })
      .shake(POP + 80, 700, 0.8, (k) => 1 - k, 26).shake(FULL, OPEN - FULL, 0.8, (k) => k, 22)
      .snd('ice', { t: POP + 90, p: 0.7 }).snd('ice', { t: POP + 270, p: 0.85 }).snd('ice', { t: POP + 450, p: 1 }).snd('charge', { t: FULL - 200, d: 600, p: 1.2 });
    // They break, and it stands there as a crystal
    f.contact = f.c + OPEN; const T = OPEN, pal = Fx.el(e).pal, shard = [Fx.shade(color, 0.7), Fx.shade(color, 0.2), color, Fx.shade(color, -0.45)];
    f.light({ kind: 'flare', e: glow, t: T - 200, d: 1050, at: mid, s: 60, alpha: (k) => 0.4 * swell(k, 0.35, 0.6) }).light({ kind: 'rays', e: glow, t: T, d: 1750, at: { x: N.x - N.dir * ((f.spot || [0.4])[0] - 0.5) * N.w, y: N.top + (f.spot || [0, 0.14])[1] * N.h }, s: (k) => 40 + 16 * k, alpha: (k) => 0.7 * swell(k, 0.15, 0.4), back: true })
      .parts(Array.from({ length: 86 }, (_, i) => { const a = Fx.rnd(Fx.TAU), v = Fx.rnd(24, 96) * u, q = Math.sqrt(Fx.rnd()); return { t: T + Fx.rnd(50), d: Fx.rnd(700, 1400), x: mid.x + Math.cos(a) * q * high * 0.36 * u, y: mid.y + Math.sin(a) * q * high * 0.45 * u, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 16 * u, g: 85 * u, drag: 1.1, s0: Fx.rnd(2.4, i % 6 ? 6 : 11) * u, s1: 1.6 * u, r: Fx.rnd(6), vr: Fx.rnd(-8, 8), img: Fx.make('ice', i % 4 ? shard : TEAL) }; }))
      .puffs({ kind: 'ember', e: glow, t: T, n: 150, from: mid, area: [high * 0.3, high * 0.4], spawn: 140, life: [450, 1200], spread: 180, v: [34, 110], drag: 1.7, g: [0, 16], size: [0.55, 0.2], stretch: 0.024, gain: 2 })
      .shock({ e: TEAL, t: T, d: 800, at: mid, r: 68, w: 1.6, trail: 0.8 }).shock({ e: glow, t: T + 90, d: 900, at: mid, r: 60, w: 1.8, trail: 0.9 }).shock({ e: glow, t: T + 20, d: 1100, at: G, r: 82, w: 4, flat: 0.22, back: true })
      .shake(T, 650, 2.2).snd('shatter', { t: T, p: 0.7 }).snd('boom', { t: T, p: 0.95 }).snd('chime', { t: T + 260, p: 1 }).snd('chime', { t: T + 520, p: 1.4 }).snd('roar', { t: T + 380, d: 800, p: 0.85, v: 0.8 });
    const U = f.U, at = f.spot || [0.4, 0.14], J = { x: N.x - N.dir * (at[0] - 0.5) * N.w, y: N.top + at[1] * N.h }; f.U = N; // J: where its jewel is
    f.motion('U', OPEN - 30, B + 60 - OPEN, (k, ms) => { const q = ms - 30, r = run(q, 380, 560) * (1 - run(q, 1100, 1450)); return { b: 1 + 0.75 * (1 - run(q, 0, 600)) + 0.12 * Math.sin(q / 300) ** 2, s: 1 + 0.035 * r }; }); f.U = U;
    f.light({ kind: 'flare', e: glow, t: T + 330, d: 1350, at: J, s: 24, alpha: (k) => 0.55 * swell(k, 0.35, 0.45) }).light({ e: glow, t: T, d: B - T, at: { x: N.x, y: N.y }, s: high * 0.95, alpha: (k) => 0.36 * swell(k, 0.2, 0.05), back: true })
      .parts(Array.from({ length: 26 }, (_, i) => ({ t: T + 250 + i * 48, d: Fx.rnd(650, 900), x: N.x + Fx.rnd(-0.62, 0.62) * N.w, y: N.top + Fx.rnd(0, 0.95) * N.h, vx: 0, vy: -3 * u, s0: Fx.rnd(2.2, 5.2) * u, s1: 1 * u, r: 0, fi: 4, fo: 2.4, img: Fx.make('spark', i % 3 ? ['#ffffff', '#ffffff', pal[1], pal[2]] : TEAL) })), { add: true });
    if (bits) Fx.POWERS.swarm(f, T + 120, N, bits[0], bits[1], { n: 24, d: B - T - 160, s: 4, r: 0.62 });
    f.shotEnd(); f.leave();
    f.puffs({ kind: 'ember', e: glow, n: 90, from: 'U', area: [f.U.r / f.u, f.U.r / f.u], spawn: 200, life: [250, 420], dir: -90, spread: 60, v: [6, 24], size: [0.45, 0.2], curl: 6, gain: 2 }).shock({ e: glow, t: 0, d: 600, at: 'U', r: 30, w: 1.4, trail: 0.7 });
  };

  // Dynamaxing. The Pokémon goes back into the ball it was caught in (f.caughtIn), the power of the Dynamax Band makes that ball
  // gigantic and turns it into a Premier Ball of light, it is thrown, and the Pokémon comes out and grows as tall as a tower
  // under a storm. giga: what a Gigantamax form adds (f, t, p), t ms into the last shot.
  const dmax = ({ giga } = {}) => (f) => {
    f.el = 'max'; f.scene();
    const R = 820, A = 1650, B = 720, D = 2900, u = f.u, HOT = ['#fff0f6', '#ff8fbc', '#f0246e', '#6a0a3c'], CLOUD = ['#ffc4da', '#ff6a9e', '#b02058', '#5c0e30'], DUST = ['#d8a8bc', '#a8708c', '#6a3c56', '#2c1424'], own = f.caughtIn || 'pokeball', dir = f.home[0].dir;
    // It goes back into its own ball, as red light
    f.shot(R, { U: false, place: { scape: 'storm', on: (k) => 0.05 + 0.15 * k, horizon: 0.86, focus: [0.5, 0.3], go: 0.08, gain: 0.7 }, wipe: false });
    f.become(R, { was: [0.68, 0.86, 0.56] });
    const S = f.U, S0 = { x: S.x, y: S.y }, H = f.pt(0.2, 0.6), PULL = 330, IN = 680; // PULL: the light has hold of it; IN: it is inside
    f.light({ kind: 'shadow', d: IN - 60, at: { x: S.x, y: S.foot }, s: 17, flat: 0.2, alpha: (k) => 0.6 * (1 - smooth(clamp(k * 2.4 - 1.2))), back: true })
      .motion('U', 0, R + 30, (k, ms) => { const q = run(ms, PULL, IN, 0, 1, easeIn); return { x: ((H.x - S0.x) * q) / u, y: ((H.y - S0.y) * q - S.h * 0.5 * 0.97 * q) / u - 4 * Math.sin(q * Math.PI), s: 1 - 0.97 * q, r: -24 * q * dir, a: 1 - run(ms, IN - 50, IN), b: 1 + 1.5 * run(ms, 170, PULL + 60), glow: ms > 150 ? '#ff2038' : null }; })
      .ribbon({ e: 'red', t: 130, d: 400, run: 210, path: [H, { x: lerp(H.x, S0.x, 0.35), y: H.y - 7 * u }, { x: lerp(H.x, S0.x, 0.7), y: S0.y - 5 * u }, S0], w: [1.2, 5], wave: 0.8, speed: 3, gain: 1.1, stay: true, alpha: (k) => 1 - smooth(clamp(k * 4 - 3)) })
      .ribbon({ e: 'red', t: 170, d: 360, run: 210, path: [H, { x: lerp(H.x, S0.x, 0.35), y: H.y + 5 * u }, { x: lerp(H.x, S0.x, 0.7), y: S0.y + 7 * u }, S0], w: [0.8, 3], wave: 1.1, speed: 3.4, gain: 1, stay: true, alpha: (k) => 1 - smooth(clamp(k * 4 - 3)), back: true })
      .ribbon({ e: 'red', t: PULL + 60, d: IN - PULL + 40, run: 130, path: [{ x: lerp(H.x, S0.x, 0.85), y: S0.y }, { x: lerp(H.x, S0.x, 0.6), y: S0.y - 5 * u }, { x: lerp(H.x, S0.x, 0.3), y: H.y - 4 * u }, H], w: [3.4, 1.2], wave: 0.8, speed: 3, gain: 1.1, alpha: (k) => smooth(clamp(k * 5)) })
      .light({ e: 'red', t: 180, d: 520, at: (k) => ({ x: lerp(S0.x, H.x, run(k, 0.35, 0.95, 0, 1, easeIn)), y: lerp(S0.y, H.y, run(k, 0.35, 0.95, 0, 1, easeIn)) }), s: (k) => 26 - 16 * k, alpha: (k) => 0.75 * swell(k, 0.35, 0.3) })
      .puffs({ kind: 'ember', e: 'red', t: 200, n: 130, from: S0, area: [(S.w / u) * 0.42, (S.h / u) * 0.42], spawn: 330, life: [220, 380], to: H, bend: 2.2, size: [0.7, 0.3], stretch: 0.024, gain: 2.1 })
      .light({ e: 'red', t: 60, d: R - 60, at: H, s: 15, alpha: (k) => 0.55 * swell(k, 0.3, 0.2), back: true }).shock({ e: 'red', t: IN - 20, d: 420, at: H, r: 20, w: 1, trail: 0.7 })
      .stone('ball', { e: 'red', ball: own, into: own, d: R, at: (k, ms) => { const q = run(ms, 0, 200, 0, 1, easeOut); return { x: lerp(-0.1 * dir * f.w + (dir < 0 ? f.w : 0), H.x, q) - 1.2 * u * dir * swell((ms - IN) / 150, 0.3, 0.7), y: H.y - 5 * u * Math.sin(q * Math.PI) }; }, s: (k, ms) => 8 + 0.7 * swell((ms - IN) / 170, 0.3, 0.7), spin: (k, ms) => 24 - 260 * (1 - run(ms, 0, 240, 0, 1, easeOut)), tip: 6, lit: (k, ms) => 0.75 * run(ms, 110, 220) - 0.45 * run(ms, IN, R) })
      .snd('whoosh', { d: 220, p: 1.2 }).snd('beam', { t: 130, d: 520, p: 1.3, v: 0.5 }).snd('pop', { t: IN, p: 0.7 });

    // The Dynamax Band sends its power into the ball. It swells up, and from its button on it turns into a Premier Ball of light
    const GROW = 560, FULL = 1420, TURNS = [820, 1330];
    f.shot(A, { place: { scape: 'storm', on: (k) => 0.15 + 0.55 * k, horizon: 0.95, focus: [0.62, 0.3], go: 0.12, gain: 0.75 }, wipe: false });
    const L = f.pt(0.22, 0.6), Q = f.pt(0.65, 0.5), size = (ms) => 7 + 6 * run(ms, GROW, 960) + 8.2 * run(ms, 980, FULL) + 0.35 * Math.sin(ms / 45) * run(ms, GROW, 900);
    f.light({ e: HOT, t: 300, d: A - 300, at: L, s: (k) => 14 + 12 * k, alpha: (k) => 0.6 * smooth(clamp(k * 2)), back: true }).light({ e: HOT, t: 480, d: A - 480, at: Q, s: (k, ms) => size(ms + 480) * 2.4, alpha: (k) => 0.6 * smooth(clamp(k * 2)), back: true })
      .light({ kind: 'rays', e: HOT, t: 620, d: A - 620, at: Q, s: (k, ms) => size(ms + 620) * 2.8, alpha: (k) => 0.7 * smooth(clamp(k * 1.8)), back: true })
      .item('band', { d: A, at: (k, ms) => ({ x: L.x, y: L.y + Math.sin(ms / 240) * 0.5 * u }), s: (k, ms) => 15 * run(ms, 0, 360, 0.4, 1, easeOut), spin: (k, ms) => run(ms, 0, 600, -150, 8, easeOut) + 6 * Math.sin(ms / 420), tip: 16, lit: (k, ms) => run(ms, 280, 680), alpha: (k, ms) => clamp(ms / 160), e: HOT });
    for (let i = 0; i < 7; i++) { const y = (i - 3) * 0.13; f.ribbon({ e: HOT, t: 440 + i * 75, d: A - 440 - i * 75, run: 440, path: [{ x: L.x + 3 * u * dir, y: L.y }, { x: lerp(L.x, Q.x, 0.4), y: L.y + (y - 0.1) * f.h }, { x: lerp(L.x, Q.x, 0.75), y: Q.y + y * 1.3 * f.h }, Q], w: [0.7, 2.1], wave: 1, speed: 2.4, gain: 1.05, stay: true, back: i % 2 === 0 }); }
    f.stone('ball', { e: HOT, ball: own, d: A, at: (k, ms) => ({ x: Q.x + Math.sin(ms / 21) * 0.4 * u * run(ms, 850, 1450), y: Q.y + Math.sin(ms / 260) * 0.4 * u }), s: (k, ms) => size(ms) * run(ms, 0, 220, 0.6, 1), spin: (k, ms) => -18 + 6 * Math.sin(ms / 300), tip: 8, lit: (k, ms) => 0.08 + 0.8 * run(ms, GROW, 1300), alpha: (k, ms) => clamp(ms / 120), mix: (k, ms) => run(ms, ...TURNS, 0, 1, (q) => q), grid: (k, ms) => run(ms, 1050, 1500) })
      .wound({ e: HOT, t: 760, d: A - 760, run: 520, coil: { at: Q, r: 21, r2: 24, y0: 14, y1: -15, turns: 2.1 }, w: [0.8, 1.9], stay: true })
      .puffs({ kind: 'ember', e: HOT, t: 460, n: 200, from: [L, Q], pass: 560, area: [9, 9], spawn: 1150, life: [350, 700], spread: 180, v: [8, 34], drag: 1, size: [0.55, 0.2], stretch: 0.022, gain: 2.1 })
      .shock({ e: HOT, t: 960, d: 560, at: Q, r0: 12, r: 36, w: 1.2, trail: 0.8, alpha: 0.7, back: true }).shock({ e: HOT, t: FULL - 20, d: 560, at: Q, r0: 20, r: 58, w: 1.8, trail: 0.9, alpha: 0.8, back: true })
      .shake(700, A - 700, 0.9, (k) => k, 25).snd('chime', { t: 340, p: 0.6 }).snd('charge', { t: 420, d: 1250, p: 0.5 }).snd('chime', { t: 830, p: 1.1, v: 0.7 }).snd('quake', { t: 700, d: 1000, v: 0.7 });

    // The giant ball is thrown up into the storm
    f.shot(B, { place: { scape: 'storm', on: 0.75, horizon: 0.93, focus: [0.5, 0.3], go: 0.3 }, wipe: false });
    const fly = (k) => { const q = easeOut(k); return f.pt(0.2 + 0.3 * q, 1.25 - 0.89 * q); }, ball = { e: HOT, grid: 1, lit: 0.9 };
    f.light({ e: HOT, d: B, at: fly, s: (k) => 40 - 18 * k, alpha: 0.5, back: true }).stone('ball', { ...ball, d: B, at: fly, s: (k) => 29 - 20 * easeOut(k), spin: (k) => 40 * k, tip: (k) => -560 * easeOut(k) })
      .ribbon({ e: HOT, t: 60, d: B - 60, run: 460, path: [fly(0), fly(0.12), fly(0.4), fly(1)], w: [9, 2.4], wave: 0.8, speed: 2.4, gain: 0.8, back: true })
      .puffs({ kind: 'ember', e: HOT, n: 170, from: [fly(0), fly(0.4), fly(1)], area: [9, 9], spawn: B, life: [240, 480], dir: 105, spread: 26, v: [20, 80], size: [0.6, 0.25], stretch: 0.022, gain: 2.1 }).snd('whoosh', { d: 700, p: 0.5 });

    // It opens high up, and what comes out of it grows in three steps, with lightning in the clouds
    const OUT = 170, UP = 1300, tall = giga ? 0.98 : 0.94, STEPS = [[OUT, 520, 0.13, 0.36], [610, 860, 0.36, 0.6], [950, UP, 0.6, 1]];
    f.shot(D, { U: false, place: { scape: 'storm', on: (k, ms) => 0.75 + 0.25 * swell((ms - 200) / 1700, 0.3, 0.5), horizon: 0.93, focus: [0.5, 0.3], go: 0.3 }, wipe: false });
    const CHANGE = UP - 260; f.become(D, { was: [0.5, 0.97, 0.13], is: [0.5, 0.985, tall], at: CHANGE, move: false });
    const N = f.N, P0 = f.U, G = { x: f.w / 2, y: 0.965 * f.h }, O = fly(1), W = clamp(N.w / u, 26, 60);
    const frac = (ms) => { let q = STEPS[0][2]; for (const [t0, t1, a, b] of STEPS) if (ms > t0) q = run(ms, t0, t1, a, b, (x) => x * x * (3 - 2 * x)); return q * tall; };
    // It grows from the ground up, and changes its look on the way
    const hold = (A, t, d) => f.motions.push({ side: A.side, u, o: A.o, t: f.c + t, d, at: (k, m) => { const ms = m + t, s = Math.min((frac(ms) * f.h) / A.h, (0.94 * f.w) / A.w), q = ms - UP, r = run(q, 420, 600) * (1 - run(q, 1150, 1450)); return { x: (G.x - A.x) / u + Math.sin(ms / 17) * (0.35 * r + 0.3 * swell((ms - OUT) / (UP - OUT), 0.3, 0.2)), y: (0.985 * f.h - A.foot) / u, s: s * (1 + 0.03 * r + 0.05 * Math.exp(-Math.max(q, 0) / 130) * Math.cos(q / 45) * clamp(q / 30)), a: clamp((ms - OUT) / 90), b: 1 + 1.1 * run(ms, OUT, 500, 1, 0.45) * (1 - run(ms, UP - 60, UP + 460)), glow: '#ff4d94' }; } });
    hold(f.U0, 0, CHANGE); hold(f.N0, CHANGE, D + 30 - CHANGE);
    f.stone('ball', { ...ball, d: OUT + 180, at: O, s: (k, ms) => 9 + 2 * run(ms, 0, OUT), spin: 40, tip: -560, alpha: (k, ms) => 1 - run(ms, OUT - 20, OUT + 180) })
      .light({ kind: 'flare', e: HOT, t: OUT - 160, d: 1150, at: O, s: 52, alpha: (k) => 0.5 * swell(k, 0.3, 0.6) }).shock({ e: HOT, t: OUT, d: 700, at: O, r: 60, w: 1.6, trail: 0.8, back: true })
      .puffs({ e: HOT, t: OUT, n: 230, from: O, area: [4, 3], spawn: UP - OUT - 330, life: [260, 420], to: G, bend: 1.3, size: [6, 7.5], curl: 7, alpha: 0.75, back: true })
      .light({ e: HOT, t: OUT, d: D - OUT, at: { x: G.x, y: 0.5 * f.h }, s: (k) => 34 + 26 * k, alpha: (k) => 0.55 * swell(k, 0.35, 0.1), back: true })
      .puffs({ kind: 'ember', e: HOT, t: OUT, n: 300, from: { x: G.x, y: 0.6 * f.h }, area: [46, 34], shape: 'ring', spawn: UP - OUT - 100, life: [300, 560], to: { x: G.x, y: 0.62 * f.h }, bend: 1.7, swirl: 0.5, size: [0.6, 0.25], stretch: 0.022, gain: 2.1 })
      .shake(OUT, UP - OUT, 1, (k) => 0.3 + 0.7 * k, 26).snd('boom', { t: OUT, p: 1.1 }).snd('warp', { t: OUT, d: UP, p: 0.6 }).snd('quake', { t: OUT, d: 2000, v: 0.9 });
    STEPS.forEach(([t0], i) => { const w = 0.34 + 0.2 * i; f.shock({ e: HOT, t: t0 + 60, d: 760, at: G, r: 44 + 18 * i, w: 2.4 + i, flat: 0.17, rough: 0.7, back: true }).puffs({ kind: 'smoke', e: DUST, gain: 0, t: t0 + 60, n: 34, from: G, area: [W * w, 1.5], shape: 'line', spawn: 200, life: [500, 850], dir: -90, spread: 87, v: [10, 26 + 8 * i], drag: 2, size: [3, 8], curl: 4, alpha: 0.5, back: true }); if (i) f.snd('boom', { t: t0, p: 0.95 - i * 0.18, v: 0.7 }); });
    for (let i = 0; i < 4; i++) f.wound({ e: HOT, t: OUT + 120 + i * 190, d: 900, run: 620, coil: { at: G, r: W * (0.28 + 0.05 * i), r2: W * (0.4 + 0.08 * i), y0: 0, y1: -((0.4 + 0.14 * i) * f.h) / u, turns: 1.7, a: i * 100 }, w: [1, 2.6] });
    // Lightning, far away behind it
    for (const [t, x, y, to] of [[640, 0.16, 0.1, 0.03], [1010, 0.86, 0.08, 0.95], [1980, 0.08, 0.06, 0.2]]) f.bolt(f.pt(x, y), f.pt(to, 0.9), { t, d: 560, e: 'max', w: 0.8, n: 1, jag: 7, back: true, snd: null });
    f.snd('boom', { t: 700, p: 0.6, v: 0.4 }).snd('boom', { t: 2040, p: 0.5, v: 0.4 });
    // The ground takes its weight: it breaks, with dust and rocks, small next to it
    const T = UP; f.contact = f.c + T;
    f.shock({ e: HOT, t: T, d: 1300, at: G, r: 96, w: 5, flat: 0.16, rough: 0.8, trail: 2 }).shock({ e: HOT, t: T + 60, d: 900, at: { x: G.x, y: 0.45 * f.h }, r: 78, w: 1.8, trail: 0.9, back: true })
      .crater('lava', { t: T, d: D - T - 30, at: { x: G.x, y: 0.955 * f.h }, w: W * 0.05, r: 1.2 })
      .puffs({ kind: 'smoke', e: DUST, gain: 0, t: T, n: 90, from: { x: G.x, y: G.y + 1.5 * u }, area: [W * 0.6, 1.5], shape: 'line', spawn: 260, life: [700, 1250], dir: -90, spread: 88, v: [14, 58], drag: 2, g: [0, -4], size: [4, 12], curl: 4, alpha: 0.7, back: true })
      .puffs({ kind: 'smoke', e: DUST, gain: 0, t: T, n: 26, from: { x: G.x, y: G.y + 3 * u }, area: [W * 0.7, 1], shape: 'line', spawn: 200, life: [500, 850], dir: -90, spread: 89, v: [10, 34], drag: 3, size: [3, 8], curl: 4, alpha: 0.5 })
      .puffs({ kind: 'rock', e: 'rock', t: T, n: 60, from: G, area: [W * 0.6, 1], shape: 'line', spawn: 160, life: [600, 1000], dir: -90, spread: 60, v: [26, 84], g: [0, 90], size: [1.2, 0.8], gain: 0.4 })
      .light({ kind: 'flare', e: HOT, t: T - 150, d: 1000, at: { x: G.x, y: G.y - 4 * u }, s: 60, alpha: (k) => 0.32 * swell(k, 0.35, 0.6) })
      .shake(T, 900, 2.8).snd('boom', { t: T, d: 1200, p: 0.5 }).snd('roar', { t: T + 420, d: 1200, p: 0.5 });
    // Red clouds that circle over its head, its aura, and pieces of ground that float around it
    const TOP = { x: G.x, y: 0.06 * f.h };
    f.puffs({ kind: 'smoke', e: CLOUD, t: T - 450, n: 130, from: TOP, area: [W * 0.85, W * 0.85], shape: 'ring', spawn: 1250, life: [650, 1050], swirl: 0.34, round: TOP, flat: 0.16, size: [5, 9.5], curl: 3, alpha: 0.8, gain: 0, back: true });
    f.puffs({ e: HOT, t: T, n: 80, from: { x: G.x, y: G.y + u }, area: [W * 0.55, 2], shape: 'line', spawn: D - T - 760, life: [420, 760], dir: -90, spread: 12, v: [18, 46], g: [0, -18], size: [6, 1.6], curl: 5, alpha: 0.5, back: true })
      .puffs({ kind: 'ember', e: HOT, t: T, n: 150, from: G, area: [54, 5], spawn: D - T - 760, life: [500, 900], dir: -90, spread: 14, v: [18, 60], size: [0.6, 0.25], stretch: 0.016, curl: 10, gain: 2 })
      .puffs({ kind: 'rock', e: 'rock', t: T + 100, n: 26, from: G, area: [50, 3], spawn: 420, life: [850, 1100], dir: -90, spread: 8, v: [12, 30], size: [1.5, 1.1], gain: 0.3 });
    if (giga) giga(f, T, { ...N, x: G.x, y: 0.5 * f.h, foot: G.y, top: G.y - tall * f.h });
    f.U = P0; f.shotEnd(); f.leave();
    f.shock({ e: HOT, d: 600, at: 'Ufoot', r: 50, w: 3, flat: 0.28, back: true }).puffs({ kind: 'ember', e: HOT, n: 100, from: 'U', area: [f.U.r / f.u * 1.4, f.U.r / f.u * 1.4], spawn: 200, life: [250, 420], dir: -90, spread: 50, v: [8, 28], size: [0.5, 0.2], curl: 6, gain: 2 });
  };

  // One for every form there is. What each of them shows of itself: form-powers.js
  const F = { dmax: dmax() }, P = Fx.POWERS;
  for (const [id, m] of Object.entries(P.mega)) F['mega-' + id] = (m.primal ? primal : mega)({ ...m, roar: m.power });
  for (const [type, t] of Object.entries(P.tera)) F['tera-' + type] = tera({ e: Fx.ELEMENT[type], ...t });
  for (const [id, giga] of Object.entries(P.gmax)) F['gmax-' + id] = dmax({ giga });
  for (const s of Object.values(F)) s.scene = s.form = true;
  return F;
})();

// The scene of a transformation, or undefined. e: 'mega', 'tera' or 'dmax' from the battle engine.
Fx.formOf = (e) => (Fx.gpu() ? Fx.FORMS[e.t === 'mega' ? 'mega-' + e.form : e.t === 'tera' ? 'tera-' + e.type : !e.on ? '' : e.form ? 'gmax-' + e.form : 'dmax'] : undefined);
