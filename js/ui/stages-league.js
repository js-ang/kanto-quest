// The battle stages of the Elite Four: league0 (Lorelei) to league3 (Lance). The Champion's hall is `league` in stages.js.

Object.assign(STAGES, {
  // ---------- Lorelei: a palace of ice under the northern lights ----------
  league0: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), roll = dice(3001), cx = Math.round(W * 0.49), f = 165 * K;
      paintSky(sky, hy + 3, inks('#070d34', '#0e1a4c', '#182c68', '#264684', '#3a689e', '#5e94b8'));
      for (let i = 0; i < W * 0.5; i++) sky.put(roll(0, W), roll(0, hy * 0.8), ink(i % 4 ? '#8fa8e0' : '#ffffff'));
      paintPeaks(sky, hy + 3, [[cx - 34 * K, 20 * K, 34 * K], [cx + 30 * K, 24 * K, 36 * K], [W * 0.12, 26 * K, 44 * K], [W * 0.86, 28 * K, 48 * K]], inks('#24407a', '#35588f', '#4c76a8'), inks('#7fa6cc', '#b8d8ec', '#e8f6fc'), 5);
      // The northern lights: curtains that wander slowly.
      const veils = [0, 1].map((n) => { const g = new Pix(W * 1.5, hy * 0.8), c = [inks('#3fe0b0', '#8ff4d0')[0], ink('#8a7cf4')][n]; for (let x = 0; x < g.w; x++) { const q = (x / g.w) * 6.2832, y0 = g.h * (0.42 + 0.17 * Math.sin(q * 2 + n) + 0.09 * Math.sin(q * 5 + n * 2)), ray = 0.55 + 0.45 * Math.sin(q * 34 + Math.sin(q * 9) * 3), len = g.h * 0.44 * (0.7 + 0.3 * ray); for (let k = 0; k < len; k++) { const y = y0 - k, a = (1 - k / len) ** 1.4 * ray * 0.62 * Math.min(1, k / 3 + 0.3), s = Math.floor(a * 9 + BAYER[(Math.floor(y) & 3) * 4 + (x & 3)] + 0.5) / 9; if (y > 0 && s > 0) g.veil(x, y, c, s); } } return drifting(g, n ? 1.6 : 2.6); });
      const p = new Pix(W, H), ice = inks('#122a5e', '#1e4482', '#3069a8', '#4e93c8', '#80c0e2', '#b8e4f4', '#ecfafe'), silver = inks('#34507e', '#5e80aa', '#94b4d0', '#c8dcea', '#f4fbff');
      const bay = 47 * K;
      // Arches of ice, open to the night.
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const a = ((x - cx) / bay + 100.5) % 1 - 0.5, n = Math.floor((x - cx) / bay + 100.5) - 100, h = n === 0 ? 0.92 : 0.8, half = n === 0 ? 0.43 : 0.36, v = (hy - 5 * K - y) / hy, top = v > h * 0.55 ? half * Math.sqrt(Math.max(0, 1 - ((v - h * 0.55) / (h * 0.45)) ** 2)) : half, e = (top - Math.abs(a)) * bay;
        if (e > 0 && v > 0 && v < h) continue;
        let c;
        if (v <= 0) c = tone(silver, clamp01(0.9 + v * 6));
        else if (e > -1.5 || (v < h && e > -3 * K && e < -2 * K)) c = tone(silver, 0.9);
        else c = tone(ice, clamp01(0.32 + clamp01(1 - Math.abs(x - cx) / (W * 0.42)) * 0.26 + (fbm(x * 0.07, y * 0.05, 4) - 0.5) * 0.7 + (Math.abs(noise(x * 0.05, y * 0.05, 8) - 0.5) < 0.02 ? 0.3 : 0)), x, y, 0.4);
        p.put(x, y, c);
      }
      for (const s of [-1, 1]) for (let i = 0; i < 7; i++) paintSpike(p, cx + s * (0.5 + i * 0.13) * bay * 1.6, 0, roll(2, 4) * K, roll(8, 20) * K, ice, -s, 0.45);
      // The floor is one clear sheet of ice with a snow crystal in it.
      const zc = f / (46 * K);
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => {
        const wide = Z / d, dz = (Z - zc) * 0.6, r = Math.hypot(X, dz), a = Math.atan2(dz, X), m = Math.abs((((a / 1.0472) % 1) + 1.5) % 1 - 0.5) * 1.0472, w = 0.02 + 0.45 / d + wide * 0.12, along = r * Math.cos(m), off = r * Math.sin(m);
        const flake = r < 0.98 && (off < w || [0.36, 0.58, 0.78].some((q) => along > q && Math.abs(off - (along - q) * 1.1) < w && off < 0.17));
        if (flake || Math.abs(r - 1.12) < w || Math.abs(Math.abs(X) - 1.66) < 0.02 + 0.5 / d) return ice[6];
        const far = clamp01(1 - d / (46 * K)), crack = Math.abs(noise(X * 1.6, Z * 1.6, 9) - 0.5);
        let v = 0.36 + far * 0.26 + (fbm(X * 1.5, Z * 1.2, 4) - 0.5) * 0.5; if (d > 9 && crack < 0.006 + 0.2 / d) v += 0.24; if (Math.abs(X) > 1.68) v -= 0.1;
        return tone(ice.slice(0, 6), clamp01(v), x, y, 0.45);
      });
      paintMirror(p, hy + 3, 0.36, hy);
      for (let y = Math.round(hy + 3); y < H; y++) for (let x = 0; x < W; x++) { const k = clamp01(1 - (y - hy) / (hy * 0.7)) * (0.5 + 0.5 * Math.sin(x * 0.05 + 2)); if (k > 0.1) p.tint(x, y, ink('#4fe0b8'), Math.floor(k * 6 + BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 6 * 0.16); }
      // Pillars, chandeliers and crystals.
      const lights = [], shine = [];
      const pillar = (x, y, w) => { const s = x < cx ? 1 : -1; paintShade(p, x, y, w * 2.1, w * 0.5, ice[0], 0.45); for (let j = 0; j < y; j++) for (let i = Math.floor(-w); i < w; i++) { const u = (i + 0.5) / w, facet = [0.72, 0.5, 0.3, 0.16][Math.max(0, Math.min(3, Math.floor((1 - u * s) * 2)))]; p.put(x + i, j, tone(ice, clamp01(facet + (noise(i * 0.5 + x, j * 0.05, 3) - 0.5) * 0.3 + (Math.abs(((u + 1) * 2) % 1) < 0.5 / w * 2 ? 0.25 : 0)), i, j, 0.3)); } paintBand(p, x, y - w * 0.9, w * 1.5, w * 0.9, silver, s, 0.62); paintBand(p, x, y - w * 1.35, w * 1.22, w * 0.5, silver, s, 0.8); for (let k = 0; k < y * 0.35 && y + k < H; k++) for (let i = Math.floor(-w); i < w; i++) p.tint(x + i, y + k, ice[(i * s > 0) ? 5 : 2], 0.4 * (1 - k / (y * 0.35))); };
      pillar(Math.round(W * 0.315), Math.round(hy + 9 * K), 4 * K); pillar(Math.round(W * 0.665), Math.round(hy + 9 * K), 4 * K); pillar(Math.round(W * 0.115), Math.round(hy + 18 * K), 7 * K); pillar(Math.round(W * 0.88), Math.round(hy + 18 * K), 7 * K);
      const chandelier = (x, y, s) => { for (let k = 0; k < y; k += 2) p.put(x, k, silver[2]); for (const [w, h] of [[13, 0], [8, -6]]) { p.rect(x - w * s, y + h * s, w * 2 * s, Math.max(1, 1.5 * s), silver[4]); for (let i = -w; i <= w; i += w / 3) { paintSpike(p, Math.round(x + i * s), y + (h + 1.5) * s, 1.5 * s, (6 - Math.abs(i / w) * 2) * s, ice, -1, 0.7); p.rect(x + i * s - 1, y + (h - 3) * s, 2, 3 * s, ink('#e8f8ff')); } } lights.push([x, y, 24 * s, ink('#9fe0ff'), 0.5]); for (const i of [-11, 0, 11]) shine.push([x + i * s, y + 6 * s]); };
      chandelier(Math.round(W * 0.4), Math.round(hy * 0.4), 0.8 * K); chandelier(Math.round(W * 0.58), Math.round(hy * 0.4), 0.8 * K);
      const shard = (x, y, h, w, lean) => { const tip = [x + lean, y - h], a = [x - w + lean * 0.6, y - h * 0.7], b = [x + w + lean * 0.6, y - h * 0.64], m = [x + w * 0.1 + lean * 0.6, y - h * 0.58]; p.poly([a, tip, m, [x + w * 0.1, y], [x - w, y]], (q, r) => tone(ice, 0.96 - ((y - r) / h) * 0.16)); p.poly([m, tip, b, [x + w, y], [x + w * 0.1, y]], (q, r) => tone(ice, 0.55 - ((y - r) / h) * 0.12)); p.line(tip[0], tip[1], m[0], m[1], ice[6]); shine.push([tip[0], tip[1] + 2]); };
      for (const [x, y, s] of [[0.22, 10, 0.95], [0.77, 10, 0.95], [0.02, 34, 1.6], [0.985, 38, 1.6]]) { paintShade(p, W * x, hy + (y + 1) * K, 14 * s * K, 3 * s * K, ice[0], 0.4); for (const [dx, h, w, l] of [[-8, 13, 2.6, -5], [8, 15, 2.8, 5], [-3, 24, 3.6, -2], [3, 31, 4, 2]]) shard(W * x + dx * s * K, hy + (y + Math.abs(dx) * 0.12) * K, h * s * K, w * s * K, l * s * K); lights.push([W * x, hy + (y - 13 * s) * K, 22 * s * K, ink('#6fc8f4'), 0.34]); }
      for (let i = 0; i < 26; i++) shine.push([roll(0, W), roll(hy, H)]);
      return [sky.canvas(), ...veils, p.canvas(), glowing(lights, 0.8), twinkling(shine, '#ffffff'), falling(18, W, H, ['#ffffff', '#d4f0fc'], 3, 6, 7)];
    },
    pad(px) {
      const silver = inks('#34507e', '#5e80aa', '#94b4d0', '#c8dcea', '#f4fbff', '#ffffff'), ice = inks('#2a5c9c', '#4488c2', '#6cb2dc', '#9cd4ee', '#cdeef9', '#f4fdff');
      rimPad(px, silver, (u, v, r, x, y) => {
        const a = Math.atan2(v, u), m = Math.abs((((a / 1.0472) % 1) + 1.5) % 1 - 0.5) * 1.0472, along = r * Math.cos(m), off = r * Math.sin(m), w = 0.026 + 0.05 * Math.abs(Math.sin(a)) * (Math.abs(u) > 0.2 ? 0.6 : 0);
        if (r < 0.8 && (off < w || [0.3, 0.52].some((q) => along > q && Math.abs(off - (along - q)) < w + 0.01 && off < 0.17))) return ice[5];
        return tone(ice, clamp01(0.42 - r * 0.1 + (fbm(x * 0.08, y * 0.3, 4) - 0.5) * 0.5 + (Math.abs(u * 1.1 + v * 0.5 + 0.45) < 0.08 ? 0.2 : 0)), x, y, 0.4);
      }, (u, k, x) => tone(ice, clamp01(0.5 - u * 0.25 - k * 0.3 + (noise(x * 0.4, k * 1.4, 6) - 0.5) * 0.45)), { thick: 6.5, shadow: 0.35 });
    },
  },

  // ---------- Bruno: a dojo cut into the mountain at sunrise ----------
  league1: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), roll = dice(3101), cx = Math.round(W * 0.49), f = 165 * K;
      paintSky(sky, hy + 3, inks('#5a3a6e', '#8a4a74', '#bc5f6c', '#e4825e', '#f7ab62', '#fdd080', '#fff0b4'));
      paintSun(sky, cx, Math.round(hy - 25 * K), Math.round(17 * K), ink('#fff8d8'), ink('#ffe08a'));
      const warm = inks('#a85a70', '#d47a6c', '#f4a878', '#ffd49a', '#fff0c8'), far = new Pix(W * 1.5, hy); for (let i = 0; i < 6; i++) paintCloud(far, (i + 0.4) * (far.w / 6), hy * (0.4 + roll(0, 0.4)), 50 * K * roll(0.7, 1.3), warm, 3110 + i);
      const hills = new Pix(W, H); paintPeaks(hills, hy + 3, [[W * 0.18, 34 * K, 46 * K], [W * 0.36, 23 * K, 36 * K], [W * 0.64, 26 * K, 40 * K], [W * 0.84, 37 * K, 50 * K]], inks('#7a4468', '#96566e', '#b46f72', '#d08e7a'), null, 5); paintPeaks(hills, hy + 4, [[W * 0.05, 26 * K, 40 * K], [W * 0.47, 12 * K, 44 * K], [W * 0.97, 28 * K, 44 * K]], inks('#4a2a4e', '#623856', '#804c5e'), null, 9);
      const p = new Pix(W, H), wood = inks('#200f14', '#3a1a1c', '#5c2a24', '#863e2e', '#b05a3c', '#d88458', '#f8b680'), rock = inks('#221620', '#3a2630', '#5a3c40', '#805a50', '#a87c62', '#cca27c', '#eccaa0');
      // Thick posts and beams; the hall is open to the valley.
      const beam = (x, y, w, h) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) p.put(x + i, y + j, j < 1 ? wood[6] : j > h - 2 ? wood[0] : tone(wood, clamp01(0.6 - (j / h) * 0.38 + (noise((x + i) * 0.06, j * 0.9, 4) - 0.5) * 0.4), i, j, 0.3)); };
      beam(0, 0, W, Math.round(9 * K)); beam(0, Math.round(14 * K), W, Math.round(4 * K)); for (let x = 5 * K; x < W; x += 21 * K) { paintBox(p, x, 14 * K, 5 * K, 5 * K, 0, wood, () => 0.4); }
      for (let x = 0; x < W; x++) for (let k = 0; k < 11 * K; k++) { const rail = k < 1.6 * K || (k > 8.6 * K), post = Math.floor(x - cx + 990 * K) % Math.round(15 * K) < 2.4 * K; if (rail || post) p.put(x, hy + 3 - k, tone(wood, clamp01((k % Math.round(8.6 * K) < 1 ? 0.3 : 0.62) - (post && !rail ? 0.16 : 0)))); }
      const post = (x, y, w) => { const s = x < cx ? 1 : -1; paintShade(p, x, y, w * 2, w * 0.5, wood[0], 0.5); paintColumn(p, x, 0, y, w, wood, { lit: s, base: 0.42, grain: 0.35, seed: 5 }); for (const q of [0.3, 0.55]) paintBand(p, x, y * q, w * 1.08, w * 0.7, inks('#3a2c34', '#6a5458', '#a08478', '#e0c0a0'), s, 0.5); paintColumn(p, x, y - w * 1.2, y, w * 1.35, rock, { lit: s, base: 0.5 }); };
      const inner = Math.max(W * 0.18, 39 * K); post(Math.round(cx - inner), Math.round(hy + 7 * K), 4.4 * K); post(Math.round(cx + inner), Math.round(hy + 7 * K), 4.4 * K); post(Math.round(W * 0.1), Math.round(hy + 15 * K), 7.4 * K); post(Math.round(W * 0.9), Math.round(hy + 15 * K), 7.4 * K);
      // The floor: broad boards around a ring of packed earth, tied with a rope.
      const earth = inks('#7a4430', '#9a5a3c', '#bc774c', '#d89862', '#f0bc84', '#ffdeae'), zc = f / (48 * K);
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => {
        const wide = Z / d, r = Math.hypot(X, (Z - zc) * 0.62), l = clamp01(1.15 - Math.hypot((x - cx) / (W * 0.34), (y - hy - 10 * K) / (68 * K))), w = 0.03 + 0.5 / d + wide * 0.2;
        if (Math.abs(r - 1.3) < 0.05 + w) { const a = Math.atan2(Z - zc, X); return Math.abs(r - 1.3) > 0.045 + w * 0.7 ? wood[1] : (((a * 30 + r * 9) % 1) + 1) % 1 < 0.28 ? ink('#a87c4a') : ink('#f4dca4'); }
        if (r < 1.3) { if ((Math.abs(Math.abs(X) - 0.22) < 0.03 + 0.4 / d) && Math.abs(Z - zc) < 0.34 + wide) return ink('#fff4dc'); return tone(earth, clamp01(0.32 + l * 0.38 + (fbm(X * 4, Z * 4, 5) - 0.5) * 0.6 + (hash(x, y, 4) > 0.97 ? -0.2 : 0) - (r > 1.18 ? 0.14 : 0)), x, y, 0.45); }
        const t = 0.36, n = Math.floor(X / t); if (joint(X, t, 1 / d)) return wood[0];
        return tone(wood, clamp01(0.36 + l * 0.3 + (d > 12 ? (hash(n, Math.floor((Z + hash(n, 1) * 3) / 2.6), 4) - 0.5) * 0.24 + (noise(X * 30, Z * 1.8, 5) - 0.5) * 0.3 : 0)), x, y, 0.35);
      });
      paintMirror(p, hy + 4, 0.12, hy * 0.5);
      paintGlow(p, cx, hy + 18 * K, 110 * K, 34 * K, ink('#ffd890'), 0.42);
      // The great gong in front of the sun.
      const gy = Math.round(hy - 21 * K), gr = 17 * K, bronze = inks('#5a2e14', '#8a4c1e', '#bc742c', '#e6a644', '#fcd678', '#fff4c0'), base = Math.round(hy + 9 * K);
      paintShade(p, cx, base, 32 * K, 3.4 * K, wood[0], 0.5);
      for (const s of [-1, 1]) { paintColumn(p, cx + s * 25 * K, gy - 22 * K, base, 2.6 * K, wood, { base: 0.4, lit: -s }); paintBox(p, cx + s * 25 * K - 5 * K, base, 10 * K, 3 * K, 1 * K, wood, () => 0.45); }
      for (let i = -33 * K; i < 33 * K; i++) { const y = gy - 25 * K - (Math.abs(i) / (33 * K)) ** 3 * 5 * K; for (let k = 0; k < 5 * K; k++) p.put(cx + i, y + k, tone(inks('#5a1418', '#94262a', '#cc443a', '#f4806a'), 0.85 - k / (5 * K) * 0.7)); } p.rect(cx - 27 * K, gy - 17 * K, 54 * K, 2.6 * K, wood[2]); p.rect(cx - 27 * K, gy - 17 * K, 54 * K, 1, wood[5]);
      for (const s of [-1, 1]) p.line(cx + s * 9 * K, gy - 15 * K, cx + s * 9 * K, gy - 13 * K, rock[0]);
      for (let y = Math.floor(gy - gr); y <= gy + gr; y++) for (let x = Math.floor(cx - gr); x <= cx + gr; x++) { const u = (x + 0.5 - cx) / gr, v = (y + 0.5 - gy) / gr, r = Math.hypot(u, v); if (r > 1) continue; p.put(x, y, tone(bronze, clamp01(0.52 - (u + v) * 0.24 + (r > 0.9 ? -0.22 : r > 0.82 ? 0.22 : r < 0.24 ? 0.26 - (u + v) * 0.4 : Math.abs(r - 0.52) < 0.04 ? -0.18 : 0) + (noise(x * 0.4, y * 0.4, 5) - 0.5) * 0.16), x, y, 0.35)); }
      // Weights, a cracked boulder and chains: this is where he trains.
      const iron = inks('#1c1822', '#363040', '#58505e', '#867c84', '#bcb0ac'), barbell = (x, y, s) => { paintShade(p, x, y, 21 * s, 2.6 * s, wood[0], 0.5); p.rect(x - 19 * s, y - 7 * s, 38 * s, 1.8 * s, iron[3]); p.rect(x - 19 * s, y - 7 * s, 38 * s, 1, iron[4]); for (const [i, r] of [[-17, 6], [-13.4, 7.6], [13.4, 7.6], [17, 6]]) for (let k = -r * s; k < r * s; k++) for (let j = -1.7 * s; j < 1.7 * s; j++) p.put(x + i * s + j, y - 6.4 * s + k, tone(iron, clamp01(0.55 - (k / (r * s)) * 0.3 - (j / (1.7 * s)) * 0.25))); };
      barbell(W * 0.2, hy + 14 * K, 0.85 * K); barbell(W * 0.79, hy + 12 * K, 0.8 * K);
      for (const [x, y, r, n] of [[0.02, 33, 18, 1], [0.985, 40, 21, 2], [0.09, 37, 8, 3], [0.375, 12, 5, 4], [0.61, 12, 6, 5], [0.93, 47, 8, 6]]) { paintShade(p, W * x + 2, hy + (y + r * 0.36) * K, r * 1.15 * K, r * 0.27 * K, wood[0], 0.5); paintRock(p, W * x, hy + y * K, r * K, r * 0.95 * K, rock, 3130 + n, W * x < cx ? 0.5 : -0.5, -0.75); if (r > 15) for (const [a, b] of [[0, 1], [0.25, -1]]) { let X = W * x + a * r * K, Y = hy + (y - r * 0.75) * K; for (let k = 0; k < r * K * 0.8; k++) { p.put(X, Y + k, rock[0]); p.put(X + 1, Y + k, rock[5]); X += (noise(k * 0.4, a * 9 + n) - 0.5) * 2 + b * 0.25; } } }
      for (const x of [0.205, 0.775]) for (let k = 0; k < 30 * K; k++) { const X = W * x + Math.sin(k * 0.05) * 1.4; if (Math.floor(k / (2.4 * K)) % 2) p.rect(X, 18 * K + k, Math.max(1, K), 1, iron[3]); else { p.put(X - K, 18 * K + k, iron[4]); p.put(X + K, 18 * K + k, iron[2]); } }
      const torch = []; for (const [x, y, s] of [[0.255, 11, 0.9], [0.725, 11, 0.9], [0.045, 58, 1.6]]) { const X = Math.round(W * x), Y = Math.round(hy + y * K); paintShade(p, X, Y, 7 * s * K, 2 * s * K, wood[0], 0.5); for (const i of [-1, 0, 1]) p.line(X + i * 6 * s * K, Y, X + i * 1.5 * s * K, Y - 15 * s * K, iron[2]); for (let k = 0; k < 5 * s * K; k++) { const w = (3 + k / (s * K) * 0.9) * s * K; for (let i = Math.floor(-w); i < w; i++) p.put(X + i, Y - 15 * s * K - k, tone(iron, clamp01(0.55 - (i / w) * 0.35 + (k > 3.6 * s * K ? 0.3 : 0)))); } torch.push([X, Math.round(Y - 20 * s * K), Math.max(2, Math.round(3.2 * s * K))]); paintGlow(p, X, Y - 24 * s * K, 24 * s * K, 21 * s * K, ink('#ff9a4a'), 0.36); }
      return [sky.canvas(), drifting(far, 1.3), hills.canvas(), p.canvas(), flames(torch, ['#fff6c0', '#ffe070', '#ffb03a', '#f4722a', '#c23a2a']), glowing(torch.map(([x, y, r]) => [x, y - r, r * 5, ink('#ff9a4a'), 0.42]), 1.4), floating(26, 0, hy * 0.3, W, H * 0.6, ['#ffe8b0', '#ffc878'], 0.05, 5)];
    },
    pad(px) {
      const earth = inks('#9a5a3c', '#bc774c', '#d89862', '#f0bc84', '#ffdeae'), wood = inks('#3a1a1c', '#5c2a24', '#863e2e', '#b05a3c', '#d88458'), rope = inks('#8a6236', '#bc9254', '#e4c280', '#fbe8b8');
      paintDisc(px, {
        thick: 6.5, shadow: 0.42,
        top: (u, v, x, y) => {
          const r = Math.hypot(u, v), a = Math.atan2(v, u);
          if (r > 0.86) { const m = ((a * 9 + r * 7) % 1 + 1) % 1; return r > 0.98 || r < 0.875 ? wood[0] : tone(rope, clamp01((m < 0.2 ? 0.05 : 0.72) - Math.abs(r - 0.92) * 3)); } // the rope of the ring
          if (Math.abs(Math.abs(u) - 0.16) < 0.02 && Math.abs(v) < 0.42) return ink('#fff4dc');
          return tone(earth, clamp01(0.58 - r * 0.1 + (fbm(x * 0.14, y * 0.45, 5) - 0.5) * 0.7 + (hash(x, y, 3) > 0.96 ? -0.2 : 0)), x, y, 0.4);
        },
        side: (u, k, x, y) => (x % 10 < 1 || Math.abs(k - 0.52) < 0.08 ? wood[0] : tone(wood, clamp01(0.62 - k * 0.3 - u * 0.22 + (noise(x * 0.2, y * 1.1, 4) - 0.5) * 0.4))),
      });
    },
  },

  // ---------- Agatha: a haunted manor at midnight ----------
  league2: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(3201), cx = Math.round(W * 0.49), f = 165 * K;
      const wall = inks('#080d12', '#0f1a20', '#182c30', '#254642', '#386456', '#56896c', '#8cb88c'), wood = inks('#100a12', '#1e131e', '#34222e', '#513642', '#745058', '#a07674'), ghost = inks('#2c6a34', '#4faa3e', '#8ee24e', '#ccfb84', '#f6ffd8'), violet = inks('#1a1038', '#2e1a5c', '#4c2c88', '#7446b8', '#a878e0');
      const wy = Math.round(hy - 39 * K), wr = 23 * K, lit = (x, y) => clamp01(1.05 - Math.hypot((x - cx) / (W * 0.3), (y - wy) / (hy * 0.95)));
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const l = lit(x, y); let v;
        if (y > hy - 15 * K) { const a = (x % Math.round(13 * K)) / (13 * K), q = (y - hy + 15 * K) / (19 * K); p.put(x, y, tone(wood, clamp01((q < 0.13 || q > 0.86 ? 0.72 : a < 0.08 ? 0.05 : a < 0.16 || q < 0.24 ? 0.3 : 0.44) + l * 0.2 - 0.04), x, y, 0.3)); continue; }
        const a = ((x / (9 * K)) % 1) - 0.5, b = ((y / (12 * K) + (Math.floor(x / (9 * K)) & 1) * 0.5) % 1) - 0.5, leaf = Math.hypot(a * 1.5, b) < 0.27 - Math.abs(a) * 0.35 || (Math.abs(a) < 0.05 && b > 0);
        v = 0.17 + l * 0.42 + (leaf ? 0.12 : 0) + (fbm(x * 0.03, y * 0.03, 6) - 0.5) * 0.3 - (Math.abs(noise(x * 0.09, y * 0.05, 8) - 0.5) < 0.008 ? 0.2 : 0);
        p.put(x, y, tone(wall, clamp01(v), x, y, 0.4));
      }
      // The rose window, with the moon and a dead tree behind it.
      for (let y = Math.floor(wy - wr - 4 * K); y < wy + wr + 4 * K; y++) for (let x = Math.floor(cx - wr - 4 * K); x < cx + wr + 4 * K; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - wy, r = Math.hypot(dx, dy) / wr, a = Math.atan2(dy, dx); if (r > 1.15) continue;
        if (r > 1) { p.put(x, y, tone(wood, clamp01(0.7 - (dx + dy) / wr * 0.22 + (r > 1.11 || r < 1.03 ? -0.35 : 0.1)))); continue; }
        const m = Math.hypot(dx + 3 * K, dy + 2 * K) / (13 * K);
        let c = tone(inks('#0e1a34', '#18304a', '#2a5260', '#4a8274'), clamp01(0.3 + (1 - r) * 0.5 + (fbm(x * 0.07, y * 0.15, 5) - 0.5) * 0.7), x, y, 0.6);
        if (m < 1) c = tone(inks('#b4c890', '#dcecb0', '#f8ffdc'), 0.95 - noise(x * 0.22, y * 0.22, 4) * 0.9);
        const pane = ((a / 0.7854 + 8.5) % 1); if (Math.abs(r - 0.42) * wr < 0.8 || (r > 0.42 && Math.min(pane, 1 - pane) * 0.7854 * r * wr < 0.8)) c = wood[0]; else if (r > 0.8) c = mixInk(c, tone(violet, 0.3 + (Math.floor(a / 0.7854 + 8.5) % 2) * 0.5), 0.55);
        p.put(x, y, c);
      }
      const branch = (x, y, a, n, w) => { for (let k = 0; k < n; k++) { x += Math.cos(a); y += Math.sin(a); a += (hash(Math.round(x * 3), Math.round(y * 3), 5) - 0.5) * 0.24; for (let j = 0; j < w * (1 - k / n * 0.5); j++) if (Math.hypot(x + j - cx, y - wy) < wr) p.put(x + j, y, ink('#0a1018')); if (w >= 1 && n > 5 && k === Math.floor(n * 0.4)) branch(x, y, a - 0.7, n * 0.55, w * 0.6); if (w >= 1 && n > 5 && k === Math.floor(n * 0.62)) branch(x, y, a + 0.75, n * 0.5, w * 0.6); } };
      branch(cx + 14 * K, wy + wr, -1.9, 29 * K, 3 * K); branch(cx + 15 * K, wy + wr * 0.7, -1.3, 17 * K, 2 * K);
      // The floor: dark boards, a worn carpet and green moonlight.
      const board = inks('#0e0b14', '#1b1722', '#2c2834', '#443f4a', '#625e64', '#8a8a82');
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => {
        const ax = Math.abs(X), l = clamp01(1.15 - Math.hypot((x - cx) / (W * 0.27), (y - hy - 26 * K) / (62 * K)));
        if (ax < 0.7) { const e = 0.7 - ax, torn = noise(X * 5, Z * 5, 7) > 0.77 && d > 16; if (!torn) { if (e < 0.04 + 1 / d) return violet[0]; if (e > 0.08 && e < 0.13 + 1 / d) return tone(ghost, 0.12 + l * 0.2); const a = Math.abs((((X / 0.35) % 1) + 1) % 1 - 0.5) + Math.abs(((Z / 0.5) % 1) - 0.5); return tone(violet, clamp01(0.26 + l * 0.3 + (d > 24 && Math.abs(a - 0.4) < 0.05 ? 0.22 : 0) + (noise(X * 6, Z * 3, 4) - 0.5) * 0.36), x, y, 0.4); } }
        const n = Math.floor(X / 0.3); if (joint(X, 0.3, 1 / d)) return board[0];
        if (d > 26 && hash(n, Math.floor((Z + hash(n, 1) * 2) / 1.8), 9) > 0.95) return tone(board, noise(x * 0.2, y * 0.2) * 0.12); // a missing board
        return tone(board, clamp01(0.28 + l * 0.34 + (d > 10 ? (hash(n, Math.floor((Z + hash(n, 1) * 2) / 1.8), 4) - 0.5) * 0.26 + (noise(X * 34, Z * 1.8, 5) - 0.5) * 0.3 : 0)), x, y, 0.35);
      });
      paintMirror(p, hy + 4, 0.15, hy * 0.7);
      paintBeam(p, cx, wy, wr * 0.9, cx - 8 * K, hy + 60 * K, 54 * K, ink('#ccfba4'), 0.27);
      // Portraits whose eyes follow you, a clock that stopped at midnight.
      const lights = [], eyes = [], frame = inks('#4a3014', '#7c5420', '#b48634', '#e8c060');
      const portrait = (x, y, w, h, n) => { x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); p.rect(x - 2, y - 2, w + 4, h + 4, frame[1]); p.rect(x - 2, y - 2, w + 4, 1, frame[3]); p.rect(x - 2, y - 2, 1, h + 4, frame[2]); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = (i + 0.5) / w - 0.5, v = (j + 0.5) / h, head = Math.hypot(u * 1.5, v - 0.42) < 0.2, ear = n % 2 && v < 0.34 && v > 0.14 && Math.abs(Math.abs(u) - 0.17) < (v - 0.12) * 0.3, body = v > 0.6 && Math.abs(u) < 0.14 + (v - 0.6) * 0.8; p.put(x + i, y + j, head || ear || body ? tone(violet, clamp01(0.3 + (0.5 - v) * 0.4 - u * 0.5)) : tone(wall, clamp01(0.2 + (1 - v) * 0.25), i, j, 0.5)); } for (const s of [-1, 1]) { p.rect(x + w / 2 + s * w * 0.1 - 1, y + h * 0.4, 2, 1, ink('#ff5a6a')); } eyes.push([x + w / 2, y + h * 0.42, w * 0.42, ink('#ff5a6a'), 0.32]); };
      const roomy = W * 0.07 > 18 * K; // two pictures on each side, or one
      portrait(W * (roomy ? 0.2 : 0.14), hy - 47 * K, 14 * K, 20 * K, 1); portrait(W * (roomy ? 0.7 : 0.82), hy - 47 * K, 14 * K, 20 * K, 3); if (roomy) { portrait(W * 0.27, hy - 38 * K, 11 * K, 15 * K, 2); portrait(W * 0.775, hy - 38 * K, 11 * K, 15 * K, 4); }
      const kx = Math.round(Math.max(W * 0.645, cx + wr + 14 * K)), ky = Math.round(hy + 9 * K); paintShade(p, kx, ky, 12 * K, 2.6 * K, wood[0], 0.55); paintBox(p, kx - 8 * K, ky, 15 * K, 4 * K, 2 * K, wood, () => 0.6); paintBox(p, kx - 6 * K, ky - 4 * K, 11 * K, 26 * K, 2 * K, wood, (u, v) => (u > 0.24 && u < 0.76 && v > 0.12 && v < 0.9 ? 0.06 : 0.55)); paintBox(p, kx - 8 * K, ky - 30 * K, 15 * K, 14 * K, 2 * K, wood, () => 0.6);
      for (let j = -5 * K; j < 5 * K; j++) for (let i = -5 * K; i < 5 * K; i++) if (Math.hypot(i, j) < 5 * K) p.put(kx - 0.5 * K + i, ky - 37 * K + j, Math.hypot(i, j) > 4.1 * K ? frame[2] : ink('#e8e8c4')); p.rect(kx - 0.5 * K, ky - 40.4 * K, 1, 3.8 * K, wood[0]); p.rect(kx - 0.5 * K + 1, ky - 39.4 * K, 1, 2.8 * K, wood[0]);
      const clockSwing = (ctx, t) => { const a = Math.sin(t * 1.6) * 0.2; ctx.fillStyle = '#b48634'; for (let k = 0; k < 13 * K; k++) ctx.fillRect(Math.round(kx - 0.5 * K + Math.sin(a) * k), Math.round(ky - 25 * K + k), 1, 1); ctx.fillStyle = '#e8c060'; const x = Math.round(kx - 0.5 * K + Math.sin(a) * 13 * K); ctx.fillRect(x - 2, Math.round(ky - 12 * K) - 2, 4, 4); };
      // Ghost fire on tall iron candlesticks, cobwebs in the corners.
      const fire = [], iron = inks('#0c1016', '#232c34', '#46545a', '#7e9088'), stick = (x, y, s) => { x = Math.round(x); y = Math.round(y); paintShade(p, x, y, 8 * s, 2.2 * s, board[0], 0.55); paintColumn(p, x, y - 26 * s, y, 1.1 * s, iron, { base: 0.62 }); p.rect(x - 5 * s, y - 1.6 * s, 10 * s, 1.8 * s, iron[2]); for (const [i, h] of [[-8, 27], [0, 32], [8, 27]]) { for (let k = 0; k <= Math.abs(i); k++) p.put(x + Math.sign(i) * k * s, y - (24 + (k / 8) ** 2 * 2) * s, iron[2]); p.rect(x + (i - 1.8) * s, y - (h - 1) * s, 3.6 * s, 1.2 * s, iron[3]); p.rect(x + (i - 1) * s, y - (h + 4) * s, 2 * s, 5 * s, ink('#d8dcc0')); fire.push([Math.round(x + i * s), Math.round(y - (h + 4.6) * s), Math.max(1, Math.round(1.5 * s))]); } paintGlow(p, x, y - 34 * s, 28 * s, 24 * s, ghost[2], 0.32); lights.push([x, y - 36 * s, 21 * s, ghost[2], 0.38]); };
      stick(W * 0.345, hy + 9 * K, 0.85 * K); stick(W * 0.875, hy + 13 * K, 1.0 * K); stick(W * 0.115, hy + 16 * K, 1.1 * K); stick(W * 0.985, hy + 44 * K, 1.6 * K);
      const web = (x, y, s, n) => { for (let a = 0; a <= 5; a++) { const q = (a / 5) * 1.5708; p.line(x, y, x + s * Math.cos(q) * n, y + Math.sin(q) * n, wall[4]); } for (let r = 0.25; r < 1; r += 0.24) for (let a = 0; a < 5; a++) { const q0 = (a / 5) * 1.5708, q1 = ((a + 1) / 5) * 1.5708, qm = (q0 + q1) / 2; p.line(x + s * Math.cos(q0) * n * r, y + Math.sin(q0) * n * r, x + s * Math.cos(qm) * n * r * 0.9, y + Math.sin(qm) * n * r * 0.9, wall[5]); p.line(x + s * Math.cos(qm) * n * r * 0.9, y + Math.sin(qm) * n * r * 0.9, x + s * Math.cos(q1) * n * r, y + Math.sin(q1) * n * r, wall[5]); } };
      web(0, 0, 1, 42 * K); web(W - 1, 0, -1, 46 * K);
      // An armchair turned to the wall, and a tomb nobody talks about.
      const ax = Math.round(W * 0.03), ay = Math.round(hy + 39 * K); paintShade(p, ax + 8 * K, ay, 21 * K, 4 * K, board[0], 0.55); for (let k = 0; k < 37 * K; k++) { const v = k / (37 * K), w = v > 0.66 ? 13 * K * Math.sqrt(Math.max(0, 1 - ((v - 0.66) / 0.34) ** 2)) : 13 * K; for (let i = Math.floor(-w); i < w; i++) p.put(ax + 6 * K + i, ay - 3 * K - k, i < -w + 2 || i > w - 2 || k > 35 * K ? frame[1] : tone(violet, clamp01(0.55 - (i / w) * 0.28 - (Math.abs(((i / (5 * K) + (Math.floor(k / (5 * K)) & 1) * 0.5) % 1)) < 0.16 && k % Math.round(5 * K) < 1.4 ? 0.35 : 0)), i, k, 0.35)); } for (const i of [-1, 1]) paintBox(p, ax + 6 * K + (i < 0 ? -17 : 11) * K, ay, 6 * K, 17 * K, 1 * K, violet, (u, v) => (v > 0.84 ? 0.85 : 0.42));
      const spirits = (ctx, t) => { for (let i = 0; i < 4; i++) { const u = (t * 0.03 + i * 0.27) % 1, x = Math.round(u * (W + 40) - 20), y = Math.round(hy * (0.5 + (i % 3) * 0.22) + Math.sin(t * 0.8 + i * 2) * 7 * K), s = Math.round((3 + (i % 2)) * K); ctx.globalAlpha = 0.34 * Math.sin(u * Math.PI); ctx.fillStyle = '#a878e0'; ctx.fillRect(x - s, y - s, s * 2, s * 2); ctx.fillRect(x - s + 1, y - s - 1, s * 2 - 2, 1); for (let k = 0; k < 4; k++) ctx.fillRect(x - s - 2 - k * 2, y - s + 2 + k + Math.round(Math.sin(t * 2 + k) * 1), 3, Math.max(1, s - k)); ctx.globalAlpha *= 2.4; ctx.fillStyle = '#f6ffd8'; ctx.fillRect(x, y - 2, 1, 2); ctx.fillRect(x + s - 2, y - 2, 1, 2); } ctx.globalAlpha = 1; };
      return [p.canvas(), clockSwing, spirits, misting(W, hy - 2 * K, 26 * K, '#5aa86a', 0.3, 7, 3), flames(fire, ['#f6ffd8', '#ccfb84', '#8ee24e', '#4faa3e']), glowing([...lights, ...eyes], 1.2), misting(W, H * 0.72, H * 0.28, '#6a4ab0', 0.4, 11, 5)];
    },
    pad(px) {
      const stone = inks('#141a20', '#263036', '#3e4c4e', '#5e706a', '#869a88', '#b4c6a8'), violet = inks('#1a1038', '#34206a', '#5a3a9c', '#8c62cc'), ghost = inks('#2c6a34', '#4faa3e', '#8ee24e', '#ccfb84', '#f6ffd8');
      rimPad(px, stone, (u, v, r, x, y) => {
        const a = Math.atan2(v, u), star = [0, 1, 2, 3, 4].some((n) => Math.abs(u * Math.cos(n * 1.2566 + 0.3) + v * Math.sin(n * 1.2566 + 0.3) - 0.22) < 0.022) && r < 0.72; // a magic circle
        if (Math.abs(r - 0.73) < 0.02 || Math.abs(r - 0.86) < 0.014 || star || (r > 0.75 && r < 0.84 && hash(Math.floor((a + 4) * 7), Math.floor(r * 30), 5) > 0.62)) return tone(ghost, clamp01(0.72 - r * 0.3));
        return tone(r > 0.73 ? violet : stone, clamp01(0.36 - (u + v) * 0.08 + (fbm(x * 0.14, y * 0.45, 5) - 0.5) * 0.5), x, y, 0.4);
      }, (u, k, x) => tone(stone, clamp01(0.45 - k * 0.3 - u * 0.15 + (hash(Math.floor(x / 9), 2) - 0.5) * 0.25 - (x % 9 < 1 ? 0.3 : 0))));
    },
  },

  // ---------- Lance: the dragons' hall in the storm ----------
  league3: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), roll = dice(3301), cx = Math.round(W * 0.49), f = 165 * K;
      paintSky(sky, hy + 3, inks('#0e1030', '#1a1c48', '#2c2c64', '#4a3e7c', '#7a5688', '#b87684', '#eca478'));
      const mx = cx + 4 * K, my = Math.round(hy - 45 * K); paintGlow(sky, mx, my, 44 * K, 44 * K, ink('#ffd8b0'), 0.6); for (let j = -16 * K; j < 16 * K; j++) for (let i = -16 * K; i < 16 * K; i++) if (Math.hypot(i, j) < 15 * K) sky.put(mx + i, my + j, tone(inks('#f0c8a0', '#fce4bc', '#fffae0'), 0.95 - noise((i + 40) * 0.17, (j + 40) * 0.17, 3) * 0.8));
      const storm = inks('#24204c', '#3c3464', '#5e4a7c', '#946a8c', '#d09a92'), far = new Pix(W * 1.6, hy), low = new Pix(W * 1.5, hy); for (let i = 0; i < 6; i++) paintCloud(far, (i + 0.4) * (far.w / 6), hy * (0.5 + roll(0, 0.25)), 62 * K * roll(0.8, 1.3), storm.slice(0, 4), 3310 + i); for (let i = 0; i < 8; i++) paintCloud(low, (i + 0.4) * (low.w / 8), hy * 1.02, 66 * K * roll(0.8, 1.3), storm, 3330 + i);
      const p = new Pix(W, H), wall = inks('#0e0d20', '#191834', '#28284e', '#3c3e6e', '#585c92', '#8286b6', '#b8bcdc'), gold = inks('#5f3a12', '#8f5d1c', '#c08a2c', '#e6b845', '#f9df7c', '#fff6c4'), crimson = inks('#3a0a1c', '#64142a', '#962438', '#c83e46', '#ee7a64'), blue = inks('#1a4ab8', '#3a84ee', '#7cc4ff', '#c8ecff', '#ffffff');
      // Broken arches, open to the storm; a dragon crosses the moon.
      const bay = 52 * K;
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const n = Math.floor((x - cx) / bay + 100.5) - 100, a = ((x - cx) / bay + 100.5) % 1 - 0.5, v = (hy - 9 * K - y) / hy, half = n === 0 ? 0.62 : 0.34, h = n === 0 ? 2 : 0.78, q = n === 0 ? a : a, wide = Math.abs(x - cx) < bay * 0.68;
        if (wide && v > 0) { if (Math.abs(x - cx) > bay * 0.68 - 2 * K) p.put(x, y, tone(gold, 0.4 + (x < cx ? 0.2 : 0))); continue; }
        const top = v > h * 0.5 ? half * Math.sqrt(Math.max(0, 1 - ((v - h * 0.5) / (h * 0.5)) ** 2)) : half, e = (top - Math.abs(q)) * bay;
        if (!wide && e > 0 && v > 0 && v < h) continue;
        if (!wide && e > -2 * K && v > 0 && v < h + 0.03) { p.put(x, y, tone(gold, clamp01(0.55 - a * 0.5))); continue; }
        const [id, j] = brick(x, y, Math.round(15 * K), Math.round(9 * K), 6), l = clamp01(1 - Math.abs(x - cx) / (W * 0.42));
        p.put(x, y, v <= 0 && v > -0.03 ? gold[3] : tone(wall, clamp01(0.2 + l * 0.34 + (id - 0.5) * 0.14 + (j === 0 ? -0.14 : j === 1 ? 0.08 : 0)), x, y, 0.4));
      }
      // The floor: black marble and a red carpet with golden scales.
      const marble = inks('#0c0c1e', '#181a36', '#262a52', '#3a4072', '#565e96', '#828abc');
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => {
        const ax = Math.abs(X), far = clamp01(1 - d / (36 * K));
        if (ax < 0.8) {
          const e = 0.8 - ax; if (e < 0.05 + 1 / d) return tone(gold, 0.5); if (e > 0.09 && e < 0.13 + 1 / d) return tone(gold, 0.78);
          const row = Math.floor(Z / 0.2), u = (((X / 0.26 + (row & 1) * 0.5) % 1) + 1) % 1 - 0.5, w = (Z / 0.2) % 1, scale = d > 24 && Math.abs(Math.hypot(u, (1 - w) * 0.62) - 0.5) < 0.06;
          return tone(crimson, clamp01(0.4 + far * 0.2 + (scale ? 0.24 : 0) + (noise(X * 6, Z * 3, 4) - 0.5) * 0.24), x, y, 0.35);
        }
        const t = tileAt(ax - 0.8, Z, d, 0.72); if (t.edge) return marble[0];
        return tone(marble, clamp01(0.28 + far * 0.24 + (t.far ? 0 : t.odd ? 0.14 : -0.06) + (d > 20 && Math.abs(noise(X * 4 + t.i * 7, Z * 4 + t.j * 5, 8) - 0.5) < 0.02 ? 0.2 : 0)), x, y, 0.4);
      });
      paintMirror(p, hy + 4, 0.32, hy * 0.9);
      // Steps up to a throne between two fires.
      for (let k = 0; k < 4; k++) { const w = (21 + k * 6.5) * K, y = Math.round(hy + (k * 3 - 4) * K); for (let x = Math.floor(cx - w); x < cx + w; x++) for (let j = 0; j < 3 * K; j++) p.put(x, y + j, Math.abs(x - cx) < (11 + k * 1.6) * K ? crimson[j < 1.4 * K ? 3 : 1] : tone(marble, clamp01((j < 1.4 * K ? 0.95 : 0.45) - Math.abs(x - cx) / w * 0.15))); }
      const ty = Math.round(hy - 4 * K); for (let k = 0; k < 31 * K; k++) { const v = k / (31 * K), w = (v > 0.8 ? 7.5 - (v - 0.8) * 16 : 7.5) * K; for (let i = Math.floor(-w); i < w; i++) p.put(cx + i, ty - k, i < -w + 1.6 * K || i > w - 1.7 * K || v > 0.94 ? tone(gold, 0.75 - (i / w) * 0.25) : tone(crimson, clamp01(0.5 - (i / w) * 0.2 + (v < 0.36 ? 0.2 : 0)))); } for (const s of [-1, 1]) { paintBox(p, cx + (s < 0 ? -10 : 7) * K, ty, 3 * K, 12 * K, K, gold, () => 0.5); for (let k = 0; k < 9 * K; k++) p.rect(cx + s * (6 + k / K * 0.55) * K, ty - 27 * K - k, Math.max(1, (3 - k / K * 0.28) * K), 1, gold[k % 3 ? 3 : 4]); } paintBall(p, cx, ty - 25 * K, 2.6 * K, blue);
      // Pillars with golden dragons wound around them.
      const fire = [], lights = [];
      const pillar = (x, y, w, turns) => {
        const s = x < cx ? 1 : -1; x = Math.round(x); y = Math.round(y); paintShade(p, x, y, w * 2.2, w * 0.5, wall[0], 0.55);
        paintColumn(p, x, 0, y, w, wall, { lit: s, base: 0.4, flutes: 11 }); paintBand(p, x, y - w * 0.8, w * 1.5, w * 0.8, gold, s, 0.55); paintBand(p, x, y - w * 1.2, w * 1.25, w * 0.4, gold, s, 0.8);
        const y0 = y - w * 1.6, y1 = Math.max(w * 2.4, y * 0.2), body = w * 0.46, n = Math.round((y0 - y1) * 3); let head = null;
        for (let i = 0; i <= n; i++) { const t = i / n, a = t * turns * 6.2832 + 0.4, yy = y0 + (y1 - y0) * t, xx = x + s * Math.sin(a) * (w + body * 0.45), r = body * Math.min(1, 0.3 + t * 2.4); if (Math.cos(a) > -0.12) { for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) if (Math.hypot(j, k) <= r) { const v = 0.55 - (j / r) * 0.38 + s * (k / r) * 0.14 - (Math.floor(i / Math.max(3, body * 1.1)) % 2 && j < r * 0.2 ? 0.16 : 0); p.put(xx + k, yy + j, j > r * 0.62 ? gold[0] : tone(gold, clamp01(v))); } if (i % Math.max(5, Math.round(body * 2.2)) === 0 && t > 0.1) for (let k = 0; k < body * 0.9; k++) p.put(xx - s * 0.5 * k * 0.4, yy - r - k, crimson[3]); } head = [xx, yy]; }
        const h = body * 1.5, [hx, hyy] = [x + s * w * 1.15, y1]; // the head looks into the hall
        const g = (pts, c, v) => p.poly(pts.map(([a, b]) => [hx + a * h * s, hyy + b * h]), (q, r) => tone(c, clamp01(v - (r - hyy) / h * 0.22)));
        g([[-1.7, -0.2], [-0.4, -1], [0.7, -0.75], [2, -0.1], [2, 0.35], [0.8, 0.45], [-0.3, 1], [-1.5, 0.9]], gold, 0.68); g([[0.5, 0.62], [1.8, 0.6], [1.5, 0.95], [-0.2, 1.25]], gold, 0.4); g([[-0.5, -0.9], [-2.4, -2.2], [-1.2, -0.5]], gold, 0.95); g([[0.1, -0.9], [-1, -2.5], [-0.4, -0.8]], gold, 0.85);
        p.rect(hx + 0.45 * h * s - 1, hyy - 0.4 * h, 2, Math.max(1, 0.3 * h), blue[2]); lights.push([hx + 0.45 * h * s, hyy - 0.3 * h, h * 1.8, blue[1], 0.42]);
      };
      pillar(W * 0.315, hy + 9 * K, 5 * K, 2.2); pillar(W * 0.665, hy + 9 * K, 5 * K, 2.2); pillar(W * 0.09, hy + 20 * K, 9 * K, 2); pillar(W * 0.915, hy + 20 * K, 9 * K, 2);
      // Bowls of blue dragon fire.
      const bowl = (x, y, s) => { x = Math.round(x); y = Math.round(y); paintShade(p, x, y, 9 * s, 2.4 * s, wall[0], 0.55); paintColumn(p, x, y - 13 * s, y, 2.2 * s, gold, { base: 0.42, lit: x < cx ? 1 : -1 }); p.rect(x - 5 * s, y - 2 * s, 10 * s, 2 * s, gold[2]); for (let k = 0; k < 6 * s; k++) { const w = 8 * s * Math.sqrt(Math.max(0.05, 1 - (1 - k / (6 * s)) ** 2)); for (let i = Math.floor(-w); i < w; i++) p.put(x + i, y - 12 * s - k, tone(gold, clamp01(0.55 - (i / w) * 0.3 + (k > 4.6 * s ? 0.3 : 0)))); } fire.push([x, Math.round(y - 18 * s), Math.max(2, Math.round(4 * s))]); paintGlow(p, x, y - 24 * s, 32 * s, 27 * s, blue[1], 0.4); paintGlow(p, x, y + 2 * s, 24 * s, 6 * s, blue[1], 0.4); lights.push([x, y - 23 * s, 24 * s, blue[1], 0.42]); };
      bowl(W * 0.405, hy + 9 * K, 0.7 * K); bowl(W * 0.575, hy + 9 * K, 0.7 * K); bowl(W * 0.215, hy + 14 * K, 0.95 * K); bowl(W * 0.765, hy + 14 * K, 0.95 * K); bowl(W * 0.99, hy + 52 * K, 1.5 * K);
      const wyrm = _frames(4, (n) => { const g = new Pix(23 * K, 17 * K), c = ink('#1a1838'), s = K * 0.85, up = [-6, -2, 4, -1][n], P = (pts) => g.poly(pts.map(([a, b]) => [(a + 13) * s, (b + 9) * s]), c); P([[-6, 0], [-2, -2], [5, -1], [8, -4], [11, -3], [9, 0], [5, 2], [-2, 2]]); P([[-6, 0], [-12, 3], [-6, 1.6]]); P([[-1, -1], [-4, up], [-8, up + 2], [-3, 1]]); P([[2, -1], [4, up * 0.8], [0, up * 0.8 + 1], [1, 1]]); return g; });
      const flight = (ctx, t) => { const u = (t * 0.022) % 1; ctx.drawImage(wyrm[Math.floor(t * 3) % 4], Math.round(-30 + u * (W + 60)), Math.round(my - 8 * K + Math.sin(t * 0.7) * 5 * K)); };
      return [sky.canvas(), drifting(far, 2), flight, drifting(low, 4), p.canvas(), flames(fire, ['#ffffff', '#c8ecff', '#7cc4ff', '#3a84ee', '#1a4ab8']), glowing(lights, 1.1), floating(30, W * 0.1, hy * 0.2, W * 0.8, H * 0.6, ['#c8ecff', '#f9df7c'], 0.05, 4)];
    },
    pad(px) {
      const gold = inks('#6b4315', '#a06c22', '#d29d36', '#f2cb58', '#ffeb9c', '#fffbe0'), marble = inks('#181a36', '#2a2e58', '#424a80', '#636ca4', '#949cc8', '#ccd2ea'), crimson = inks('#64142a', '#962438', '#c83e46', '#ee7a64', '#ffb498');
      rimPad(px, gold, (u, v, r, x, y) => {
        if (r > 0.78) { const m = ((Math.atan2(v, u) / 0.2618 + 40) % 1) - 0.5; return Math.abs(m) * 0.9 + Math.abs(r - 0.855) * 3 < 0.24 ? gold[3] : tone(marble, clamp01(0.36 - (u + v) * 0.12), x, y, 0.35); }
        if (r > 0.745) return gold[3];
        const row = Math.floor(v * 6.5 + 20), a = (((u * 6 + (row & 1) * 0.5) % 1) + 1) % 1 - 0.5, w = v * 6.5 + 20 - row, q = Math.hypot(a, 1 - w); // dragon scales
        return tone(crimson, clamp01((q < 0.62 ? 0.62 - q * 0.3 : 0.12) - (u + v) * 0.12 + (Math.abs(q - 0.5) < 0.08 ? 0.2 : 0)), x, y, 0.35);
      }, (u, k, x) => (x % 15 < 2 ? tone(gold, clamp01(0.6 - u * 0.3 - k * 0.2)) : tone(marble, clamp01(0.45 - u * 0.28 - k * 0.2))), { thick: 6.5 });
    },
  },
});
