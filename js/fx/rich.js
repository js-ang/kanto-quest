// The rich animations: made of the effects in kit3d.js. A move that isn't here, or a browser without WebGL 2, uses its
// simpler animation (moves-*.js, scenes-z.js). A tap skips these.

Fx.RICH = (() => {
  const { clamp, smooth, easeOut, easeIn, swell, lerp } = Fx;
  // From a to b while ms goes from t0 to t1.
  const run = (ms, t0, t1, a = 0, b = 1, ease = smooth) => lerp(a, b, ease(clamp((ms - t0) / (t1 - t0))));

  const R = {
    // Fire Fang: fire flares up in the mouth, a jaw of glowing fangs opens around the target and snaps shut, and the bite bursts into flames.
    // One quick movement: the bite lands after half a second, and it's over after one and a half.
    firefang: (f) => {
      const SHUT = 540, END = 1500, S = clamp((f.T.r / f.u) * 1.55, 12, 22), dir = f.U.dir, near = clamp(Math.abs(f.T.x - f.U.x) / f.u - 24, 6, 34), up = (f.T.y - f.U.y) / f.u;
      const T = f.T, r = T.r / f.u;
      f.shade('#0d0204', { d: END, a: 0.55 });
      // The breath catches fire
      f.puffs({ kind: 'ember', n: 60, from: 'Umouth', area: [12, 10], shape: 'ring', spawn: 140, life: [140, 260], to: 'Umouth', bend: 1.4, swirl: 0.4, size: [0.4, 0.2], stretch: 0.03, gain: 2.2 })
        .body({ at: 'Umouth', d: 420, r: (k) => 3.8 * swell(k, 0.5, 0.3), rough: 0.5, flow: [0, -0.9] })
        .light({ kind: 'flare', at: 'Umouth', d: 460, s: (k) => 15 * swell(k, 0.5, 0.3), alpha: (k) => 0.6 * swell(k, 0.5, 0.35), gain: 1.1 })
        .motion('U', 0, 1060, (k, ms) => {
          const go = run(ms, 230, 400, 0, 1, easeIn) * (1 - run(ms, 660, 1040)), back = run(ms, 0, 170) * (1 - run(ms, 210, 300));
          return { x: dir * (near * go - 3 * back), y: up * 0.45 * go - 1.2 * back, r: dir * (9 * go - 6 * back), sx: 1 + 0.08 * go, warm: 0.5 * swell(k, 0.2, 0.5), b: 1 + 0.1 * swell(k, 0.2, 0.5) };
        })
        .puffs({ t: 230, n: 60, from: ['U', { x: f.U.x + dir * near * f.u, y: f.U.y + up * 0.45 * f.u }], area: [4, 6], spawn: 180, life: [200, 420], v: [1, 6], g: [0, -26], size: [4.4, 1.6], curl: 3, back: true })
        .snd('fire', { d: 420, p: 0.85, v: 0.8 }).snd('whoosh', { t: 230, d: 200, p: 0.8 });
      // The jaw
      const JAW = 170, open = (k, m) => { const ms = m + JAW; return ms < 440 ? run(ms, JAW, 370, 0.25, 1.1, easeOut) + run(ms, 370, 440, 0, 0.06) : ms < SHUT ? run(ms, 440, SHUT, 1.16, -0.03, (q) => q * q * q) : -0.03 + 0.05 * Math.exp(-(ms - SHUT) / 60) * Math.cos((ms - SHUT) / 22); };
      f.fangs({ t: JAW, d: 850, s: (k, ms) => S * (0.8 + 0.2 * run(ms, 0, 190, 0, 1, easeOut) + 0.05 * run(ms, 200, 280)), open, burn: (k, ms) => run(ms, 480, 840, 0, 1), alpha: (k, ms) => clamp(ms / 90), hot: (k, ms) => 0.75 + 0.6 * swell((ms - 250) / 480, 0.2, 0.6) });
      for (const y of [-1, 1]) {
        f.puffs({ t: JAW + 20, n: 60, from: { x: T.x, y: T.y + y * S * (y < 0 ? 0.86 : 0.7) * f.u }, area: [S * 0.78, S * 0.05], shape: 'line', spawn: 260, life: [180, 340], dir: -90, spread: 20, v: [4, 14], g: [0, -24], size: [2.6, 0.8], curl: 3, gain: 0.8, alpha: 0.75, back: true })
          .puffs({ t: JAW + 20, n: 20, kind: 'ember', from: { x: T.x, y: T.y + y * S * 0.72 * f.u }, area: [S * 0.8, S * 0.1], shape: 'line', spawn: 280, life: [240, 520], dir: -90, spread: 50, v: [6, 22], g: [0, -10], size: [0.4, 0.2], stretch: 0.02, curl: 6, gain: 2.4 });
      }
      f.snd('roar', { t: JAW, d: 340, p: 0.9, v: 0.4 }).snd('slash', { t: SHUT - 40, p: 0.6 }).snd('hit', { t: SHUT, p: 0.8 }).snd('boom', { t: SHUT + 40, p: 1, v: 0.9 }).snd('fire', { t: SHUT + 30, d: 800, p: 0.7 });
      // The bite
      f.contact = SHUT;
      f.light({ kind: 'flare', t: SHUT - 120, d: 700, s: (k) => 26 + 12 * k, alpha: (k) => 0.34 * swell(k, 0.35, 0.6), gain: 0.9 })
        .puffs({ t: SHUT, n: 120, kind: 'ember', area: [S * 0.7, 0.6], shape: 'line', spawn: 50, life: [220, 700], spread: 180, v: [22, 88], g: [0, 62], drag: 2.2, size: [0.55, 0.15], stretch: 0.028, gain: 2 })
        .puffs({ t: SHUT + 10, n: 24, kind: 'rock', area: [S * 0.6, 1], shape: 'line', spawn: 50, life: [380, 760], dir: -90, spread: 80, v: [16, 46], g: [0, 110], size: [0.9, 0.7], gain: 1.6 })
        .shock({ t: SHUT, d: 420, r: S * 2.1, w: 1.3, flat: 0.8, trail: 0.7, alpha: 0.7 }).shock({ t: SHUT + 60, d: 560, at: 'Tfoot', r: S * 2.5, w: 3, flat: 0.26, back: true });
      f.body({ t: SHUT + 10, d: 560, r: (k) => r * (0.5 + 1.15 * easeOut(k)), rough: 0.95, grain: 0.5, flow: [0, -1.2], eat: (k) => 0.05 + 0.75 * k * k, heat: (k) => 0.98 - 0.4 * k, cool: (k) => run(k, 0.5, 1.1), alpha: (k) => 0.96 * clamp(k * 6) }).shake(SHUT, 420, 1.4);
      f.wait(END).add(-10, 10, () => {}).wait(-END);
      if (f.still) { f.wait(END); return; } // it did not get through: nothing burns
      // It goes up in flames
      f.body({ t: SHUT + 60, d: 890, at: { x: T.x, y: T.foot - 2 * f.u }, to: (k) => ({ x: T.x, y: T.foot - (r * 3 * swell(k, 0.25, 0.5) + 3) * f.u }), r: (k) => r * 1.3 * swell(k, 0.16, 0.5), r2: (k) => r * 0.6 * swell(k, 0.2, 0.5), rough: 1.05, grain: 0.55, flow: [0, -2], eat: (k) => 0.1 + 0.4 * k * k, thick: 1.2, floor: { x: T.x, y: T.foot + 0.6 * f.u }, back: true })
        .body({ t: SHUT + 90, d: 860, at: { x: T.x, y: T.foot - 1.5 * f.u }, to: (k) => ({ x: T.x, y: T.foot - (r * 2.2 * swell(k, 0.22, 0.55) + 3) * f.u }), r: (k) => r * 0.95 * swell(k, 0.16, 0.5), r2: (k) => r * 0.4 * swell(k, 0.2, 0.5), rough: 1.15, grain: 0.7, flow: [0, -2.4], eat: (k) => 0.2 + 0.3 * k * k, heat: (k) => 0.95 - 0.2 * k, thick: 0.9, alpha: 0.8, floor: 'Tfoot' })
        .puffs({ t: SHUT + 100, n: 40, from: 'Tfoot', area: [r * 0.9, 1.5], spawn: 420, life: [260, 440], dir: -90, spread: 14, v: [12, 34], g: [0, -30], size: [3.6, 1], curl: 6, alpha: 0.9 })
        .puffs({ t: SHUT + 80, n: 80, kind: 'ember', area: [r, r], spawn: 420, life: [260, 460], dir: -90, spread: 45, v: [10, 36], g: [0, -14], size: [0.42, 0.18], stretch: 0.02, curl: 10, gain: 2.6 })
        .puffs({ t: SHUT + 200, n: 16, kind: 'smoke', e: 'smoke', from: { x: T.x, y: T.y - r * 0.9 * f.u }, area: [r * 0.7, 2], spawn: 260, life: [340, 500], dir: -90, spread: 20, v: [12, 22], size: [3.2, 7.5], curl: 4, alpha: 0.5, gain: 0.9 })
        .light({ t: SHUT, d: 960, at: 'Tfoot', s: r * 3.4, flat: 0.42, alpha: (k) => 0.6 * swell(k, 0.35, 0.6), back: true })
        .motion('T', SHUT - 10, 960, (k, ms) => ({ x: dir * 3.2 * Math.exp(-ms / 200) * clamp(ms / 40), sx: 1 - 0.16 * Math.exp(-ms / 110), sy: 1 + 0.08 * Math.exp(-ms / 110), warm: 0.95 * swell(k, 0.12, 0.6), b: 1 + 0.16 * swell(k, 0.3, 0.6), haze: 5 * swell(k, 0.15, 0.4) }));
      f.wait(END);
    },

    // Z-Power for a Fire Z-Move: the Firium Z turns and lights up, and its power streams into the Pokémon.
    'zpower-Fire': (f) => {
      f.el = 'fire'; f.scene();
      f.shot(2500, { place: { kind: 'dark', glow: (k, ms) => 0.25 + 1.1 * run(ms, 700, 1700), focus: [0.5, 0.48] } });
      const C = f.pt(0.5, 0.46);
      f.puffs({ kind: 'ember', n: 130, from: C, area: [44, 26], shape: 'ring', spawn: 1100, life: [500, 950], to: C, bend: 1.8, swirl: 0.35, size: [0.5, 0.25], stretch: 0.02, gain: 2 })
        .body({ t: 900, d: 1650, gain: 0.7, at: { x: C.x, y: f.h * 1.06 }, to: (k) => ({ x: C.x, y: C.y - 16 * f.u * smooth(clamp(k * 2)) }), r: 15, r2: 9, rough: 1.15, grain: 0.5, flow: [0, -1.5], eat: (k) => 0.75 - 0.5 * smooth(clamp(k * 2.4)), heat: 0.86, alpha: (k) => 0.75 * clamp(k * 4), back: true })
        .light({ kind: 'rays', t: 1000, d: 1550, at: C, s: (k) => 34 + 26 * k, alpha: (k) => 0.75 * swell(k, 0.35, 0.2), back: true })
        .light({ kind: 'glow', t: 0, d: 2550, at: C, s: (k, ms) => 15 + 12 * run(ms, 900, 1600), alpha: (k, ms) => 0.25 + 0.3 * run(ms, 900, 1600), back: true })
        .wound({ e: 'z', t: 250, d: 1500, run: 1000, coil: { at: C, r: 19, r2: 13, y0: 10, y1: -9, turns: 1.6, a: 40 }, w: [0.5, 1.5], gain: 1.1 })
        .wound({ t: 420, d: 1600, run: 1050, coil: { at: C, r: 16, r2: 17, y0: -9, y1: 9, turns: 1.5, a: 200 }, w: [0.5, 1.7] })
        .crystal({ at: (k, ms) => ({ x: C.x, y: C.y + Math.sin(ms / 420) * 0.5 * f.u }), d: 2550, s: (k, ms) => 20 * run(ms, 0, 620, 0.15, 1, easeOut) * (1 + 0.06 * run(ms, 1400, 1750)) + 26 * run(ms, 2150, 2550, 0, 1, easeIn), of: Fx.CRYSTALS.fire, spin: (k, ms) => run(ms, 0, 1350, -300, -14, easeOut) + 14 * Math.sin((ms - 1350) / 700) * clamp((ms - 1350) / 300), tip: (k, ms) => 10 + 6 * Math.sin(ms / 600), lit: (k, ms) => 0.1 + 0.9 * run(ms, 1050, 1700), shown: (k, ms) => run(ms, 1000, 1600), sweep: (k, ms) => run(ms, 1250, 1900, -1.4, 1.6), alpha: (k, ms) => 1 - run(ms, 2300, 2550) })
        .shock({ t: 1450, d: 900, at: C, r: 52, w: 1.6, trail: 0.9, e: 'z' }).light({ kind: 'flare', t: 1300, d: 1200, at: C, s: 44, alpha: (k) => 0.13 * swell(k, 0.4, 0.5) })
        .puffs({ kind: 'ember', t: 1500, n: 150, from: C, spawn: 700, life: [500, 1000], v: [18, 66], drag: 1.4, g: [0, -14], size: [0.5, 0.2], stretch: 0.022, gain: 2.2 })
        .snd('chime', { t: 150, p: 0.6 }).snd('charge', { d: 1500, p: 0.6 }).snd('chime', { t: 1350, p: 0.9 }).snd('fire', { t: 1250, d: 1200, p: 0.7, v: 0.7 }).snd('boom', { t: 1450, p: 1.4, v: 0.5 });
      // Its power flows into the Pokémon
      f.shot(2300, { U: [[0.5, 0.56, 0.5], [0.5, 0.55, 0.56]], place: { kind: 'plain', horizon: 0.74, focus: [0.5, 0.74], glow: (k, ms) => 0.15 + 1.1 * run(ms, 900, 1500) } });
      const G = { x: f.U.x, y: f.U.foot };
      f.light({ kind: 'shadow', d: 2350, at: G, s: 15, flat: 0.2, alpha: 0.6, back: true });
      [[-0.1, 0.1, 0.1, -0.1], [1.1, 0.05, 0.9, -0.05], [-0.08, 0.9, 0.2, 1.1], [1.08, 0.95, 0.8, 1.1], [0.2, -0.15, 0.35, 0.1], [0.82, -0.12, 0.66, 0.12]].forEach(([x, y, a, b], i) => f.ribbon({ e: i % 2 ? 'fire' : 'z', t: i * 70, d: 1250, run: 620, path: [f.pt(x, y), f.pt(a, b), f.pt(0.5 + (x < 0.5 ? 0.22 : -0.22), 0.7 - b * 0.3), 'U'], w: [1.2, 2.6], wave: 1.6, gain: 1.05 }));
      f.wound({ e: 'z', t: 620, d: 1500, run: 900, coil: { at: 'Ufoot', r: 15, r2: 10, y0: 0, y1: -27, turns: 2.2 }, w: [1, 2.4] })
        .wound({ t: 700, d: 1500, run: 900, coil: { at: 'Ufoot', r: 13, r2: 12, y0: 0, y1: -29, turns: 2.2, a: 180 }, w: [1, 2.6] })
        .body({ t: 980, d: 1370, at: G, to: (k) => ({ x: G.x, y: G.y - 34 * f.u * smooth(clamp(k * 3)) }), r: (k) => 13 * smooth(clamp(k * 3.5)), r2: 8, rough: 1.1, grain: 0.55, flow: [0, -2.2], eat: 0.16, heat: 0.95, floor: { x: G.x, y: G.y + 2 * f.u }, back: true })
        .puffs({ t: 1000, n: 90, from: 'Ufoot', area: [13, 2.5], shape: 'ring', spawn: 1050, life: [350, 650], dir: -90, spread: 12, v: [16, 40], g: [0, -30], size: [4.4, 1.2], curl: 5, alpha: 0.9 })
        .puffs({ kind: 'ember', t: 950, n: 160, from: 'Ufoot', area: [22, 4], spawn: 1150, life: [500, 1100], dir: -90, spread: 24, v: [14, 46], g: [0, -10], size: [0.5, 0.2], stretch: 0.02, curl: 12, gain: 2.3 })
        .puffs({ kind: 'rock', t: 1000, n: 22, from: 'Ufoot', area: [26, 4], spawn: 700, life: [800, 1300], dir: -90, spread: 10, v: [6, 18], g: [0, -8], size: [1.1, 0.8], gain: 1.4 })
        .shock({ t: 980, d: 900, at: G, r: 60, w: 4, flat: 0.22, back: true }).light({ t: 900, d: 1450, at: 'U', s: 30, alpha: (k) => 0.4 * swell(k, 0.4, 0.3), back: true })
        .motion('U', 0, 2350, (k, ms) => ({ y: -1.4 * run(ms, 700, 1300) + Math.sin(ms / 23) * 0.25 * run(ms, 700, 1100), warm: 0.55 * run(ms, 500, 1200), b: 1 + 0.25 * swell((ms - 600) / 1700, 0.35, 0.4), sy: 1 + 0.05 * swell((ms - 900) / 500, 0.3, 0.5) }))
        .shake(980, 1200, 0.8, (k) => 1 - k, 27)
        .snd('whoosh', { d: 700, p: 0.7 }).snd('charge', { d: 1000, p: 0.8 }).snd('boom', { t: 960, p: 0.9 }).snd('fire', { t: 950, d: 1350, p: 0.55 });
      f.shotEnd(); // the next scene starts under the same curtain
    },

    // Inferno Overdrive: a ball of fire that grows into a small sun, races over the burning plain, and swallows the target.
    'z-Fire': (f) => {
      f.scene();
      f.shot(1900, { U: [[0.5, 0.52, 0.66], [0.5, 0.5, 0.78]], place: { kind: 'plain', horizon: 0.82, focus: [0.5, 0.6], glow: 1, go: 0.5 }, wipe: false });
      f.body({ d: 1950, at: f.pt(0.5, 1.1), to: f.pt(0.5, 0.1), r: 24, r2: 17, rough: 1.2, grain: 0.42, flow: [0, -1.9], eat: 0.2, heat: 0.9, back: true })
        .puffs({ n: 60, from: f.pt(0.5, 1.12), area: [f.w / f.u / 2, 3], shape: 'line', spawn: 1500, life: [500, 850], dir: -90, spread: 10, v: [14, 34], g: [0, -20], size: [8, 2.5], curl: 6, alpha: 0.85 })
        .puffs({ kind: 'ember', n: 150, from: f.pt(0.5, 1.05), area: [f.w / f.u / 2, 6], shape: 'line', spawn: 1700, life: [600, 1300], dir: -90, spread: 20, v: [16, 60], size: [0.6, 0.25], stretch: 0.02, curl: 16, gain: 2.2 })
        .motion('U', 0, 1950, (k, ms) => ({ x: Math.sin(ms / 25) * 0.18, y: Math.cos(ms / 31) * 0.18, warm: 0.45, b: 1.08 + 0.08 * Math.sin(ms / 300) }))
        .nameplate({ t: 260, d: 1500 }).snd('roar', { t: 200, d: 900, p: 0.7, v: 0.8 }).snd('fire', { d: 1800, p: 0.5 });
      // It gathers
      f.shot(2400, { U: [[0.2, 0.66, 0.32], [0.18, 0.66, 0.34]], place: { kind: 'plain', horizon: 0.66, focus: [0.62, 0.62], glow: (k) => 0.15 + 1.25 * k * k, haze: 2, go: 0.05 } });
      const S = f.pt(0.62, 0.4), sun = (k, ms) => 1.2 + 11.5 * smooth(clamp(ms / 2250)) + 0.35 * Math.sin(ms / 60) * k;
      f.light({ kind: 'shadow', d: 2450, at: 'Ufoot', s: 10, flat: 0.2, alpha: 0.6, back: true })
        .light({ kind: 'rays', d: 2450, at: S, s: (k) => 22 + 36 * k, alpha: (k) => 0.75 * k, back: true }).light({ d: 2450, at: S, s: (k) => 10 + 30 * k, alpha: (k) => 0.25 + 0.35 * k, back: true });
      for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.6, far = 40 + (i % 3) * 10, x = S.x + Math.cos(a) * far * f.u, y = S.y + Math.sin(a) * far * 0.7 * f.u, b = a + 1.25; f.ribbon({ e: i % 3 ? 'fire' : 'z', t: 60 + i * 175, d: 950, run: 560, path: [{ x, y }, { x: S.x + Math.cos(b) * far * 0.7 * f.u, y: S.y + Math.sin(b) * far * 0.55 * f.u }, { x: S.x + Math.cos(b + 0.8) * far * 0.35 * f.u, y: S.y + Math.sin(b + 0.8) * far * 0.3 * f.u }, S], w: [1, 2.8], wave: 1, back: i % 2 === 0 }); }
      f.ribbon({ t: 100, d: 2150, run: 420, path: ['Umouth', { x: lerp(f.U.mouth.x, S.x, 0.4), y: S.y + 9 * f.u }, { x: lerp(f.U.mouth.x, S.x, 0.75), y: S.y + 4 * f.u }, S], w: [1.6, 3.4], wave: 1.2, speed: 2.6 })
        .body({ d: 2450, at: S, r: sun, rough: 0.34, grain: 0.85, flow: [0.35, -0.12], heat: (k) => 0.98 + 0.1 * k, thick: 3 })
        .puffs({ t: 200, n: 150, from: S, area: [15, 15], shape: 'ring', spawn: 1950, life: [260, 460], swirl: 0.7, pull: 0.55, size: [4.2, 1.4], alpha: 0.75, back: true })
        .puffs({ kind: 'ember', n: 220, from: S, area: [42, 30], shape: 'ring', spawn: 1900, life: [400, 800], to: S, bend: 1.7, swirl: 0.4, size: [0.55, 0.25], stretch: 0.022, gain: 2.2 })
        .puffs({ kind: 'rock', t: 500, n: 40, from: f.pt(0.6, 0.93), area: [34, 5], spawn: 1500, life: [900, 1500], dir: -90, spread: 14, v: [5, 20], g: [0, -10], size: [1.5, 0.9], gain: 1.5 })
        .wound({ e: 'z', t: 700, d: 1700, run: 1100, coil: { at: S, r: 17, r2: 16, y0: 5, y1: -5, turns: 2.4 }, w: [0.8, 1.8] })
        .motion('U', 0, 2450, (k, ms) => ({ x: -1.6 * smooth(k) + Math.sin(ms / 21) * 0.3 * k, y: 0.5 * k, r: -3 * f.U.dir * smooth(k), warm: 0.35 + 0.25 * k, b: 1.05 + 0.15 * k }))
        .shake(300, 2100, 0.8, (k) => k, 28).snd('fire', { d: 2300, p: 0.45 }).snd('charge', { d: 2200, p: 0.45 }).snd('quake', { d: 2300, v: 0.7 });
      // It flies, and grows
      f.shot(1350, { place: { kind: 'rush', horizon: 0.72, focus: [0.62, 0.5], glow: 1, go: 1.5, haze: 1.5 } });
      const fly = (k) => f.pt(0.3 + 0.4 * smooth(k), 0.5 + 0.03 * Math.sin(k * 9)), end = f.pt(-0.35, 0.44);
      f.light({ d: 1400, at: fly, s: 40, alpha: 0.5, back: true })
        .body({ d: 1400, at: fly, to: (k) => ({ x: fly(k).x + (end.x - f.pt(0.3, 0).x) * 0.9, y: fly(k).y - 2.5 * f.u }), r: (k) => 7 + 8 * k, r2: (k) => 2.5 + 3 * k, rough: 1.05, grain: 0.62, flow: [-2.6, -0.1], eat: 0.12, heat: 0.92 })
        .body({ d: 1400, at: fly, r: (k) => 6.5 + 7.5 * k, rough: 0.4, grain: 0.8, flow: [-0.9, 0], heat: 1.08, thick: 3 })
        .puffs({ n: 170, from: [fly(0), fly(0.5), fly(1)], area: [6, 9], spawn: 1300, life: [240, 520], dir: 180, spread: 12, v: [50, 150], size: [5, 1.6], curl: 5, alpha: 0.85 })
        .puffs({ kind: 'ember', n: 260, from: [fly(0), fly(0.5), fly(1)], area: [8, 14], spawn: 1300, life: [300, 700], dir: 180, spread: 16, v: [70, 220], size: [0.6, 0.3], stretch: 0.02, curl: 8, gain: 2.2 })
        .shake(0, 1350, 0.7, () => 1, 23).snd('whoosh', { d: 1200, p: 0.45 }).snd('fire', { d: 1300, p: 0.6 }).snd('beam', { d: 1200, p: 0.4, v: 0.5 });
      // It hits
      const HIT = 560;
      f.shot(3300, { T: [0.6, 0.68, 0.27], place: { kind: 'plain', horizon: 0.64, focus: [0.6, 0.66], glow: (k, ms) => 0.2 + 0.4 * run(ms, 0, HIT) + 1.5 * run(ms, HIT, HIT + 500) * (1 - 0.55 * run(ms, HIT + 900, 3300)), haze: 2 } });
      const T = { x: f.T.x, y: f.T.y }, G = { x: T.x, y: f.T.foot }, from = f.pt(-0.25, -0.35), u = f.u;
      const drop = (k, ms) => { const q = easeIn(clamp(ms / HIT)) * 0.6 + clamp(ms / HIT) * 0.4; return { x: lerp(from.x, T.x, q), y: lerp(from.y, T.y, q) }; };
      f.light({ kind: 'shadow', d: HIT + 200, at: G, s: 9, flat: 0.2, alpha: 0.6, back: true })
        .body({ d: HIT + 60, at: drop, to: (k, ms) => { const p = drop(k, ms); return { x: p.x + (from.x - T.x) * 0.5, y: p.y + (from.y - T.y) * 0.5 }; }, r: (k) => 9 + 6 * k, r2: 3, rough: 1, grain: 0.6, flow: [-1.8, -1.4], eat: 0.1, heat: 0.95 })
        .body({ d: HIT + 60, at: drop, r: (k) => 8 + 6 * k, rough: 0.4, grain: 0.8, heat: 1.08, thick: 3 })
        .puffs({ kind: 'ember', n: 120, from: [from, T], area: [8, 8], spawn: HIT, life: [300, 700], dir: -140, spread: 25, v: [20, 90], size: [0.6, 0.25], stretch: 0.02, gain: 2.2 });
      // The dome, the pillar, and what flies out of them
      f.body({ t: HIT - 30, d: 2790, at: { x: G.x, y: G.y - 2 * u }, r: (k) => 5 + 27 * easeOut(clamp(k * 1.7)), rough: 0.7, grain: 0.85, gain: 0.85, flow: [0, -0.35], eat: (k) => 0.7 * run(k, 0.6, 1.08), heat: (k) => 0.98 - 0.36 * run(k, 0.25, 1), cool: (k) => run(k, 0.55, 1.15), thick: 3.2, floor: { x: G.x, y: G.y + 1.6 * u }, alpha: (k) => clamp(k * 14) * clamp((1 - k) * 6) })
        .body({ t: HIT + 180, d: 2600, at: { x: G.x, y: G.y - 4 * u }, to: (k) => ({ x: G.x, y: G.y - 64 * u * easeOut(clamp(k * 1.9)) }), r: (k) => 16 * swell(k, 0.16, 0.7), r2: (k) => 11 + 9 * k, rough: 1, grain: 0.7, gain: 0.8, flow: [0, -1.9], eat: (k) => 0.08 + 0.5 * k * k, heat: (k) => 0.92 - 0.26 * k, cool: (k) => run(k, 0.5, 1.1), back: true })
        .body({ t: HIT + 420, d: 2350, at: (k) => ({ x: G.x, y: G.y - (10 + 34 * easeOut(k)) * u }), r: (k) => 6 + 17 * easeOut(k), rough: 0.85, grain: 0.8, flow: [0, 0.5], eat: (k) => 0.08 + 0.45 * k * k, heat: (k) => 0.98 - 0.4 * k, cool: (k) => run(k, 0.3, 1), alpha: (k) => clamp(k * 6) * clamp((1 - k) * 5) })
        .shock({ t: HIT, d: 1300, at: G, r: 88, w: 6, flat: 0.24, rough: 0.8, trail: 2.4 }).shock({ t: HIT + 260, d: 1500, at: G, r: 76, w: 4, flat: 0.24, rough: 0.8, back: true }).shock({ t: HIT + 20, d: 900, at: T, r: 70, w: 1.6, trail: 0.8, e: 'z', alpha: 0.8 })
        .light({ kind: 'flare', t: HIT - 180, d: 1300, at: T, s: 60, alpha: (k) => 0.3 * swell(k, 0.3, 0.6) }).light({ t: HIT, d: 2700, at: T, s: 62, alpha: (k) => 0.4 * swell(k, 0.2, 0.6), back: true })
        .puffs({ kind: 'rock', t: HIT + 20, n: 80, from: G, area: [16, 2], spawn: 220, life: [900, 1900], dir: -90, spread: 72, v: [26, 92], g: [0, 82], size: [2, 1.5], gain: 1.2 })
        .puffs({ kind: 'ember', t: HIT, n: 340, from: G, area: [22, 3], spawn: 900, life: [500, 1500], dir: -90, spread: 100, v: [34, 130], drag: 1.6, g: [0, 14], size: [0.6, 0.22], stretch: 0.02, curl: 14, gain: 1.6 })
        .puffs({ t: HIT + 30, n: 130, from: G, area: [12, 1], shape: 'line', spawn: 380, life: [400, 850], dir: -90, spread: 88, v: [34, 86], drag: 2.2, g: [0, -10], size: [4.6, 1.4], curl: 6, alpha: 0.6 })
        .puffs({ kind: 'smoke', e: 'smoke', t: HIT + 1000, n: 44, from: G, area: [38, 3], shape: 'line', spawn: 900, life: [800, 1300], dir: -90, spread: 30, v: [5, 16], size: [5, 13], curl: 6, alpha: 0.5, gain: 0.8 })
        .motion('T', 0, HIT, (k) => ({ y: 0, sx: 1 + 0.05 * k, warm: 0.5 * k })).motion('T', HIT, 2780, (k, ms) => ({ x: Math.sin(ms / 19) * 0.9 * (1 - k), y: 1.5 * clamp(ms / 200), sx: 1.08, sy: 0.9, warm: 1, b: 1 - 0.35 * run(k, 0.3, 0.9), a: 1 }))
        .shake(HIT, 1900, 3, (k, ms) => clamp(ms / 60) * (1 - k) ** 2.2, 29)
        .snd('whoosh', { d: HIT, p: 0.4 }).snd('fire', { d: HIT, p: 0.5 }).snd('boom', { t: HIT, d: 1600, p: 0.55 }).snd('boom', { t: HIT + 170, d: 1800, p: 0.4 }).snd('quake', { t: HIT, d: 2200, v: 0.9 }).snd('fire', { t: HIT + 80, d: 2500, p: 0.4 }).snd('rock', { t: HIT + 300, d: 1200, p: 0.7 });
      // Back on the field, still burning
      f.shotEnd(); f.leave();
      const r = f.T.r / f.u;
      f.contact = f.c;
      f.puffs({ n: 60, from: 'Tfoot', area: [r, 1.5], spawn: 700, life: [350, 700], dir: -90, spread: 14, v: [8, 22], g: [0, -22], size: [3.6, 1], curl: 6 })
        .puffs({ kind: 'ember', n: 110, from: f.at({ x: f.T.x, y: f.T.top - 10 * f.u }), area: [24, 16], spawn: 500, life: [700, 1100], dir: 90, spread: 40, v: [4, 14], g: [0, 6], size: [0.4, 0.2], curl: 8, gain: 2 })
        .puffs({ kind: 'smoke', e: 'smoke', n: 26, area: [r, r * 0.6], spawn: 600, life: [700, 1050], dir: -90, spread: 20, v: [8, 16], size: [4, 10], curl: 4, alpha: 0.55 })
        .light({ d: 1200, at: 'Tfoot', s: r * 3, flat: 0.4, alpha: (k) => 0.55 * (1 - k), back: true })
        .motion('T', 0, 1200, (k, ms) => ({ x: f.U.dir * 2.4 * Math.exp(-ms / 240) + Math.sin(ms / 24) * 0.5 * Math.exp(-ms / 380), warm: 0.8 * (1 - k), haze: 4 * (1 - k) })).snd('fire', { d: 900, p: 0.8, v: 0.6 });
    },
  };
  for (const id of ['z-Fire', 'zpower-Fire']) R[id].scene = true; // full scenes, with your Pokémon seen from the front
  return R;
})();
