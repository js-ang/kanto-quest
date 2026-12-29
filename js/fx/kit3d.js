// Tools for the rich animations (rich.js): the same words as kit.js, but drawn by the graphics card (gpu.js).
//
// Sizes and distances are in units (stage.js), times in ms, speeds in units per second, angles in degrees (0: the way the
// user faces, 90: down). A value marked * may also be a function of k (0 to 1 over the effect's time) and ms.
// Places are those of kit.js ('T', 'Umouth', { x, y }). back: behind the Pokémon.

Object.assign(Fx.Show.prototype, (() => {
  const { rnd, clamp, volumeSteps, LIGHT, PLACE } = Fx, RAD = Math.PI / 180;
  const V = (x, k, ms) => (typeof x === 'function' ? x(k, ms) : x);
  const seed = () => rnd(40);

  return {
    gpuLayer(t, d, back, draw) { this.add(t, d, draw, back); Object.assign(this.layers[this.layers.length - 1], { gpu: true }); return this; },
    // An angle as the user sees it: mirrored for the foe.
    turn(deg) { return (this.U.dir > 0 ? deg : 180 - deg) * RAD; },

    // Particles. kind: flame, smoke, ember, glow or rock. spawn: how long new ones appear. life: [shortest, longest].
    // from: a place, or up to three to pass by while they appear (in `pass` ms). area: [x, y] around it; shape: disc, ring or line.
    // dir ± spread, v: [slowest, fastest]; radial: away from the middle (1) or not (0). g: pull [x, y]. drag: how fast they slow.
    // swirl: turns per second around `round`; pull: 0 to 1, how far they are drawn in to it; flat: a lying circle; half: 1 front, -1 far half.
    // to: where they all end up, and how late they turn there (bend). size: [at first, at last]. curl: how much the air pushes them about.
    puffs({ kind = 'flame', e = 'fire', t = 0, n = 40, from = 'T', pass = 0, spawn = 300, life = [400, 800], area = [0, 0], shape = 'disc', tilt = 0, dir = -90, spread = 180, v = [0, 0], radial = 0, g = [0, 0], drag = 0,
      swirl = 0, round = null, pull = 0, flat = 1, half = 0, to = null, bend = 2, size = [3, 6], vary = 0.8, stretch = 0, curl = 0, gain = 1, alpha = 1, cover, back = false } = {}) {
      const u = this.u, P = (Array.isArray(from) ? from : [from]).map((p) => this.at(p)), [A, B, C] = P.length === 1 ? [P[0], P[0], P[0]] : P.length === 2 ? [P[0], { x: (P[0].x + P[1].x) / 2, y: (P[0].y + P[1].y) / 2 }, P[1]] : P;
      const c = this.at(round || P[0]), q = to && this.at(to), mir = this.U.dir;
      this.note('puffs', [kind, e, t, n, spawn, life, area, dir, spread, v, swirl, size, back]);
      const o = { kind, pal: e, n: Math.round(n), seed: seed(), gain, alpha, cover, values: {
        uSpawn: Math.max(spawn, 1) / 1000, uLife: life.map((x) => x / 1000), uPA: [A.x, A.y, B.x, B.y], uPB: [C.x, C.y, 0, 0], uPathT: Math.max(pass || spawn, 1) / 1000, uShape: [area[0] * u, area[1] * u, tilt * RAD * mir, 0], uRound: { disc: 0, ring: 1, line: 2 }[shape],
        uVel: [this.turn(dir), spread * RAD, v[0] * u, v[1] * u], uRadial: radial, uG: [g[0] * u * mir, g[1] * u], uDrag: drag, uSwirl: [c.x, c.y, swirl * 6.283 * mir, pull], uSquash: flat, uHalf: half, uTo: q ? [q.x, q.y, bend] : [0, 0, 0],
        uTurb: [curl * u, 0.006, 0.12], uSize: size.map((x) => x * u), uVary: vary, uStretch: stretch,
      } };
      return this.gpuLayer(t, spawn + life[1], back, (G, k, ms) => G.puffs(o, ms));
    },

    // A body of fire: a ball at `at`, or everything between `at` and `to`. r*, r2*: how big at each end. flow: [x, y] how its
    // surface moves. rough: how ragged. eat*: 0 to 1, how much is gone. heat*: 0 to 1. cool*: 0 fire to 1 smoke. floor: cut off below this height (a place).
    body({ e = 'fire', t = 0, d = 800, at = 'T', to = null, r = 6, r2 = null, flow = [0, -0.5], rough = 0.6, grain = 0.55, eat = 0, heat = 1, cool = 0, thick = 1.6, floor = null, gain = 1, alpha = 1, cover = 0.97, steps = volumeSteps(), back = false } = {}) {
      this.note('body', [e, t, d, typeof r === 'function' ? 0 : r, rough, back]);
      if (typeof at !== 'function') at = this.at(at); if (to && typeof to !== 'function') to = this.at(to); // where it is now, not in a later shot
      const u = this.u, s = seed(), mir = this.U.dir, fl = floor === null ? 1e5 : this.at(floor).y;
      return this.gpuLayer(t, d, back, (G, k, ms) => {
        const A = this.at(V(at, k, ms)), B = to ? this.at(V(to, k, ms)) : A, ra = Math.max(V(r, k, ms) * u, 0.1), rb = r2 === null ? ra : Math.max(V(r2, k, ms) * u, 0.1), R = Math.max(ra, rb) * (1 + rough * 0.8);
        const x0 = Math.min(A.x, B.x) - R, x1 = Math.max(A.x, B.x) + R, y0 = Math.min(A.y, B.y) - R, y1 = Math.min(Math.max(A.y, B.y) + R, fl + 4), a = V(alpha, k, ms);
        if (a <= 0 || y1 <= y0) return;
        G.quad('vol', { pal: e, seed: s, gain: V(gain, k, ms), alpha: a, cover }, ms, [(x0 + x1) / 2, (y0 + y1) / 2, (x1 - x0) / 2, (y1 - y0) / 2], {
          uAB: [A.x, A.y, B.x, B.y], uR: [ra, rb], uFlow: [flow[0] * mir, flow[1]], uDisp: rough, uFreq: grain, uErode: V(eat, k, ms) * 1.7, uDens: thick, uHeat: V(heat, k, ms), uCool: V(cool, k, ms), uFloor: fl, uSteps: { i: steps } });
      });
    },

    // A ribbon of fire. path: 2 to 4 places, or coil: { at, r, r2, y0, y1 (units from `at`, up is negative), turns, a }. It runs from
    // its start to its end in `run` ms and then its tail follows (stay: only at the end). half: only the near (1) or far (-1) half of a coil.
    ribbon({ e = 'fire', t = 0, d = 900, run = 500, path = null, coil = null, w = [2, 2], wave = 0, speed = 1.6, tail = 1, stay = false, half = 0, gain = 1, alpha = 1, cover = 0.7, back = false } = {}) {
      this.note('ribbon', [e, t, d, run, w, half, back, coil ? coil.turns : 0]);
      const u = this.u, s = seed(), P = path ? path.map((p) => this.at(p)) : [this.at(coil.at)], [A, B, C, D] = P.length === 2 ? [P[0], P[0], P[1], P[1]] : P.length === 3 ? [P[0], P[1], P[1], P[2]] : P.length === 4 ? P : [P[0], P[0], P[0], P[0]];
      const vals = { uW: w.map((x) => x * u), uPA: [A.x, A.y, B.x, B.y], uPB: [C.x, C.y, D.x, D.y], uWave: wave * u, uSpeed: speed, uHalf: half,
        uCoil: coil ? [coil.r * u, (coil.r2 ?? coil.r) * u, coil.turns * this.U.dir, (coil.a || 0) * RAD] : [0, 0, 0, 0], uAxis: coil ? [A.x, A.y + coil.y0 * u, A.y + coil.y1 * u] : [0, 0, 0] };
      return this.gpuLayer(t, d, back, (G, k, ms) => { const head = clamp(ms / run), end = clamp(1 - (d - ms) / Math.max(stay ? run : d - run * tail, 1)); if (head - end > 0.01) G.ribbon({ pal: e, seed: s, gain: V(gain, k, ms), alpha: V(alpha, k, ms), cover }, ms, { ...vals, uLen: [end, head] }); });
    },
    // Both halves of a coil, so it goes around the Pokémon.
    wound(o) { return this.ribbon({ ...o, half: 1 }).ribbon({ ...o, half: -1, back: true }); },

    // A shock wave. r*: how far it is, w: how thick, flat: < 1 lies on the ground.
    shock({ e = 'fire', t = 0, d = 600, at = 'T', r = 30, r0 = 2, w = 2.5, flat = 1, rough = 0.5, trail = 2, half = 0, gain = 1.2, alpha = 1, cover = 0.5, back = false } = {}) {
      this.note('shock', [e, t, d, r, w, flat, back]);
      const u = this.u, s = seed(), c = this.at(at);
      return this.gpuLayer(t, d, back, (G, k, ms) => { const q = 1 - (1 - k) ** 2.6, R = (r0 + (r - r0) * q) * u, W = w * u * (0.4 + 0.6 * q), B = R + W * 3 + rough * W * 2; G.quad('ring', { pal: e, seed: s, gain, alpha: alpha * (1 - k) ** 1.2 * clamp(k * 6), cover }, ms, [c.x, c.y, B, B * flat], { uAt: [c.x, c.y, R, W], uSq: flat, uRough: rough, uBand: trail, uHalf: half }); });
    },

    // Light. kind: glow, flare (with a flat streak), rays or shadow. s*: how big; flat: squashed.
    light({ kind = 'glow', e = 'fire', t = 0, d = 600, at = 'T', s = 14, flat = 1, gain = 1, alpha = 0.6, cover = 0.3, back = false } = {}) {
      this.note('light', [kind, e, t, d, back]);
      if (typeof at !== 'function') at = this.at(at);
      const u = this.u, q = seed();
      return this.gpuLayer(t, d, back, (G, k, ms) => { const c = this.at(V(at, k, ms)), S = V(s, k, ms) * u, a = V(alpha, k, ms); if (a > 0) G.quad('light', { pal: e, seed: q, gain, alpha: a, cover }, ms, [c.x, c.y, S, S * flat], { uKind: { i: LIGHT[kind] } }); });
    },

    // Fangs around the target. open*: 1 to 0. burn*: 0 whole to 1 gone. The far row is behind the Pokémon.
    fangs({ e = 'fire', t = 0, d = 1500, at = 'T', s = 14, open = 0, burn = 0, hot = 1, alpha = 1 } = {}) {
      this.note('fangs', [e, t, d]);
      const u = this.u, q = seed();
      for (const far of [1, 0]) this.gpuLayer(t, d, !!far, (G, k, ms) => { const c = this.at(at), S = V(s, k, ms) * u * (far ? 0.86 : 1); G.quad('fangs', { pal: e, seed: q, alpha: V(alpha, k, ms), gain: 1 }, ms, [c.x, c.y - (far ? S * 0.05 : 0), S, S], { uOpen: V(open, k, ms), uBurn: V(burn, k, ms), uHot: V(hot, k, ms), uRow: far }); });
      return this;
    },

    // A Z-Crystal. of: one of Fx.CRYSTALS. s*: half as wide as it is. spin*, tip*: degrees. lit*: how much the glass glows. shown*: the mark, 0 black to 1 alight. sweep*: a glint, -1 to 1.
    crystal({ e = 'fire', t = 0, d = 1500, at = 'mid', s = 10, of, spin = 0, tip = 0, lit = 0.5, sweep = 9, shown = 0, alpha = 1, gain = 1 } = {}) {
      this.note('crystal', [e, t, d, of.color]);
      const u = this.u, tint = [1, 3, 5].map((i) => (parseInt(of.color.slice(i, i + 2), 16) / 255) ** 1.5);
      return this.gpuLayer(t, d, false, (G, k, ms) => { const c = this.at(V(at, k, ms)), S = V(s, k, ms) * u; if (S > 0) G.quad('gem', { pal: e, alpha: V(alpha, k, ms), gain: V(gain, k, ms) }, ms, [c.x, c.y, S, S], { uTurn: [V(spin, k, ms) * RAD, V(tip, k, ms) * RAD], uTint: tint, uSym: G.mark(of.mark), uLit: V(lit, k, ms), uSweep: V(sweep, k, ms), uMark: V(shown, k, ms) }); });
    },

    // The camera shakes: a wide, at speed (ms per swing). size(k, ms): 0 to 1. It zooms in a little, so that the edge of the picture never shows.
    shake(t, d, a, size = (k) => (1 - k) ** 2, speed = 25) { return this.camera(t, d, (k, ms) => { const q = a * size(k, ms); return { x: Math.sin(ms / speed) * q, y: Math.cos(ms / (speed * 0.83)) * q, s: 1 + (2.2 * q * this.u) / Math.min(this.w, this.h) }; }); },

    // ---------- Scenes ----------
    // What sweeps over the scene between two shots: the element, but where that would only be black, something that glows.
    wave() { return this.el === 'dark' ? 'ghost' : this.el; },
    // The next shot of a scene, d ms long. U, T: where the Pokémon are (see act() in scenes-z.js). place: the backdrop, in
    // the words of place() below, of act() when it has a sky, or of scape() in forms.js. U: false: it is moved some other way.
    shot(d, { U = null, T = null, place, wipe = true } = {}) {
      this.c = this.actEnd ?? this.c - 240; if (this.actEnd === null) this.cinema = [Math.max(0, this.c), 0]; // scene() left room for a wipe
      if (wipe) this.curtain({ e: this.wave() }); this.actStart = this.c; this.actEnd = this.cinema[1] = this.c + d;
      this.note('shot', [d, U, T]);
      if (place.sky) this.paint(d, place); else if (place.scape) this.scape({ ...place, kind: place.scape, d: d + 30 }); else this.place({ e: this.wave(), d: d + 30, ...place });
      for (const [who, spot] of [['U', U], ['T', T]]) if (spot !== false) this.cast(who, d, spot);
      return this;
    },
    shotEnd() { this.c = this.actEnd; return this.curtain({ e: this.wave() }); },
    // Back to the battlefield, after shotEnd().
    leave() { [this.U, this.T] = this.home; this.u = this.st.u; return this; },
    // Flames sweep over the scene; the picture changes when they cover it.
    curtain({ e = 'fire', d = 560 } = {}) {
      const s = seed();
      return this.gpuLayer(-d / 2, d, false, (G, k, ms) => G.quad('curtain', { pal: e, seed: s }, ms, [this.w / 2, this.h / 2, this.w / 2, this.h / 2], { uK: k, uDir: this.home[0].dir })).snd('fire', { t: -200, d: 500, p: 1.1, v: 0.6 });
    },
    // The name of the move: its letters fly in over burning ground.
    nameplate({ e = 'fire', t = 0, d = 1500, y = 0.8 } = {}) {
      this.note('nameplate', [t, d]);
      const W = this.w, H = this.h, u = this.u, dir = this.U.dir, pal = Fx.el(e).pal, name = this.name || ' ', font = getComputedStyle(this.st.arena).getPropertyValue('--display').trim() || 'sans-serif', cy = y * H, tilt = -0.035 * dir;
      this.ribbon({ e, t: t - 120, d: d + 260, run: 300, path: [{ x: W * (0.5 - 0.72 * dir), y: cy - tilt * 0.72 * W * dir }, { x: W * (0.5 + 0.72 * dir), y: cy + tilt * 0.72 * W * dir }], w: [6, 6], speed: 1.1, gain: 0.5, cover: 1, stay: true });
      this.puffs({ e, t: t - 60, n: 150, from: { x: W / 2, y: cy + 2.5 * u }, area: [(W / u) * 0.46, 1.6], tilt: tilt / RAD * dir, spawn: d - 300, life: [380, 640], dir: -90, spread: 14, v: [6, 16], g: [0, -26], size: [5, 1.4], curl: 5, gain: 0.9 });
      return this.add(t, d, (c, k, ms) => {
        let size = 8.4 * u; c.font = `800 ${size}px ${font}`; const wide = c.measureText(name).width; if (wide > W * 0.86) { size *= (W * 0.86) / wide; c.font = `800 ${size}px ${font}`; }
        const total = c.measureText(name).width, out = clamp((d - ms) / 220), g = c.createLinearGradient(0, -size * 0.45, 0, size * 0.42); g.addColorStop(0, '#ffffff'); g.addColorStop(0.45, pal[0]); g.addColorStop(0.75, pal[1]); g.addColorStop(1, pal[2]);
        c.translate(W / 2 + (k - 0.5) * 3 * u * dir, cy); c.rotate(tilt); c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
        let x = -total / 2; const n = name.length;
        for (let pass = 0; pass < 2; pass++) { x = -total / 2; for (let i = 0; i < n; i++) { const q = clamp((ms - (dir > 0 ? i : n - i) * 16) / 240), z = 1 + 1.6 * (1 - q) ** 3, w = c.measureText(name[i]).width; if (q > 0) { c.save(); c.globalAlpha = q * out; c.translate(x + w / 2 - (1 - q) ** 3 * 26 * u * dir, 0); c.scale(z, z); if (pass) { c.fillStyle = g; c.fillText(name[i], -w / 2, 0); } else { c.strokeStyle = '#1c0502'; c.lineWidth = size * 0.2; c.strokeText(name[i], -w / 2, size * 0.05); } c.restore(); } x += w; } }
      }).snd('boom', { t: t + 120, p: 1.3, v: 0.5 });
    },

    // The place where a scene plays. kind: dark, plain (cracked lava) or rush (the same, racing past). focus*: the brightest spot,
    // [x, y] from 0 to 1. glow*: how bright it is there. go: speed. haze: how much the air shimmers.
    place({ kind = 'plain', e = 'fire', t = 0, d = 1000, horizon = 0.6, focus = [0.5, 0.5], glow = 0.4, go = 0.15, haze = 1, gain = 1, alpha = 1 } = {}) {
      this.note('place', [kind, e, t, d]);
      const s = seed(), W = this.w, H = this.h;
      return this.gpuLayer(t, d, true, (G, k, ms) => { const f = V(focus, k, ms), fx = this.U.dir < 0 ? 1 - f[0] : f[0]; G.quad('place', { pal: e, seed: s, gain: V(gain, k, ms), alpha: V(alpha, k, ms) }, ms, [W / 2, H / 2, W / 2, H / 2], { uKind: { i: PLACE[kind] }, uFocus: [fx, f[1], 0], uHorizon: V(horizon, k, ms), uGo: go * (kind === 'rush' ? this.U.dir : 1), uGlow: V(glow, k, ms), uHaze: haze }); });
    },
  };
})());
