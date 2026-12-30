// The battle stages of Johto's gyms: johto-gym0 (Falkner) to johto-gym7 (Clair). They follow the gyms of HeartGold and
// SoulSilver. See stages.js for how a stage works.

// A toothed wheel in n positions of one tooth, as pictures.
function gearFrames(r, teeth, pal, n = 6) {
  return _frames(n, (k) => {
    const g = new Pix(r * 2 + 2, r * 2 + 2), c = r + 1;
    for (let y = 0; y < g.h; y++) for (let x = 0; x < g.w; x++) {
      const u = (x + 0.5 - c) / r, v = (y + 0.5 - c) / r, q = Math.hypot(u, v), a = Math.atan2(v, u) + (k / n / teeth) * 6.2832, m = (((a / 6.2832) * teeth) % 1 + 1) % 1, spoke = Math.abs(((a / 1.0472) % 1 + 1) % 1 - 0.5) > 0.36;
      if (q > (m < 0.5 ? 0.99 : 0.82) || (q > 0.3 && q < 0.6 && !spoke)) continue;
      g.put(x, y, tone(pal, clamp01(0.58 - (u + v) * 0.22 + (q > 0.6 && q < 0.65 ? -0.25 : 0) + (q < 0.12 ? -0.4 : 0) + (noise(x * 0.3, y * 0.9, 4) - 0.5) * 0.24)));
    }
    return g;
  });
}
// A cobweb in an oval, n threads from the middle.
function paintWeb(px, cx, cy, rx, ry, n, c, seed) {
  const at = (i, r) => { const a = ((i + (hash(((i % n) + n) % n, 1, seed) - 0.5) * 0.5) / n) * 6.2832; return [cx + Math.cos(a) * rx * r, cy + Math.sin(a) * ry * r]; };
  for (let i = 0; i < n; i++) { px.line(cx, cy, ...at(i, 1), c); for (const r of [0.24, 0.42, 0.61, 0.82]) { const [ax, ay] = at(i, r), [bx, by] = at(i + 1, r), mx = (ax + bx) / 2 + (cx - (ax + bx) / 2) * 0.13, my = (ay + by) / 2 + (cy - (ay + by) / 2) * 0.13; px.line(ax, ay, mx, my, c); px.line(mx, my, bx, by, c); } }
}

Object.assign(STAGES, {
  // ---------- Violet Gym: Falkner's platform high in the sky ----------
  'johto-gym0': {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), p = new Pix(W, H), roll = dice(6001), cx = Math.round(W * 0.48), f = 165 * K;
      paintSky(sky, hy + 4, inks('#1c6cd0', '#2f86de', '#4ca0ea', '#74bbf2', '#a2d6f8', '#d0ecfc', '#f0f9fc'));
      for (let y = Math.round(hy); y < H; y++) for (let x = 0; x < W; x++) sky.put(x, y, tone(inks('#2a72c0', '#3c88d0', '#54a0de', '#78bae8', '#a4d4f2'), clamp01(1 - (y - hy) / (H - hy) * 0.85), x, y, 0.6));
      // Clouds below the glass: the town is far down.
      const under = new Pix(W * 1.5, H); for (let i = 0; i < 9; i++) paintCloud(under, (i + 0.4) * (under.w / 9), hy + (H - hy) * (0.36 + (i % 3) * 0.27 + roll(0, 0.1)), (46 + (i % 3) * 38) * K, inks('#8cc0ea', '#acd4f2', '#d0e8f9', '#ecf7fd', '#ffffff'), 6010 + i);
      const below = drifting(under, 3.5);
      const red = inks('#4a1410', '#7c2214', '#b0361a', '#dc5422', '#f47c3a', '#ffac6c'), black = inks('#0e0f16', '#1c1e28', '#30333f', '#4c505e', '#74798a'), wood = inks('#38221a', '#573624', '#7c5032', '#a47044', '#c8925c', '#e8ba80', '#fbdcaa');
      // Glass tiles all around, a wooden walk in the middle that turns twice like in the gym.
      const base = hy + 4, half = 0.56;
      paintGround(p, base, cx, f, (x, y, X, Z, d) => {
        const wide = Z / d, a = Math.abs(X), z = d / K, plat = z < 15 ? a < 3.1 : z < 32 ? a < half : z < 43 ? X > -half * 1 && X < 1.9 || (a < half) : z < 66 ? X > -1.75 && X < half : z < 74 ? X > -1.75 && X < 0.5 : a < half * 1.2;
        const under2 = z < 15 ? false : (z - 2 < 15 && a < 3.1);
        if (plat) {
          const n = Math.floor(Z / 0.21); if (d > 9 && wide < 0.09 && joint(Z, 0.21, wide)) return wood[0];
          const e = z < 15 ? 3.1 - a : a > half * 0.8 && a < half ? half - a : 9;
          return tone(wood, clamp01(0.6 + (d > 9 ? (hash(n, 2, 4) - 0.5) * 0.24 + (noise(X * 3 + n * 7, Z * 30, 5) - 0.5) * 0.26 : 0) + (e < 0.05 + 1 / d ? 0.25 : 0)), x, y, 0.35);
        }
        if (under2) return wood[0];
        const t = tileAt(X, Z, d, 0.62); if (Math.abs(X) > 4.6) return 0;
        const shine = Math.abs(((X * 0.7 + Z * 0.5) % 1.9 + 1.9) % 1.9 - 0.5) < 0.13;
        p.veil(x, y, t.edge || (t.far && (y & 3) === 0) ? ink('#ffffff') : ink(shine ? '#ffffff' : t.odd ? '#d8f0fc' : '#7cb8e8'), t.edge ? 0.8 : shine ? 0.42 : 0.24); return 0;
      });
      // The edges of the walk have a little thickness.
      const rims = []; for (let y = Math.floor(base + 6 * K); y < H; y++) for (let x = 0; x < W; x++) if ((p.get(x, y) >>> 24) < 255 && (p.get(x, y - 1) >>> 24) === 255) rims.push([x, y]);
      for (const [x, y] of rims) for (let k = 0, h = Math.max(2, (y - hy) * 0.075); k < h; k++) if ((p.get(x, y + k) >>> 24) < 255) p.put(x, y + k, tone(wood, clamp01(0.26 - (k / h) * 0.24 + (x % 7 < 1 ? -0.1 : 0))));
      // Falkner's place: a green mat before a white wall with the wing of the gym.
      const wy = Math.round(hy + 4), wall = inks('#8a98b8', '#b0bcd4', '#d4dcea', '#f0f4fa', '#ffffff'), ww = 46 * K, wh = 25 * K;
      for (let k = 0; k < wh; k++) for (let i = Math.floor(-ww); i < ww; i++) { const e = Math.min(ww - Math.abs(i), wh - k); p.put(cx + i, wy - k, e < 3 * K ? tone(red, clamp01(0.62 - (i / ww) * 0.12 - (e < 1 ? 0.35 : 0))) : k < 5 * K ? tone(wood, k % 3 ? 0.4 : 0.2) : Math.abs(Math.abs(i) - ww * 0.5) < K ? red[2] : tone(wall, clamp01(0.62 + (k / wh) * 0.2 - (i / ww) * 0.14), i & 3, k & 3, 0.4)); }
      const ex = cx, ey = Math.round(wy - wh * 0.56), er = 8.6 * K; for (let j = Math.floor(-er * 0.8); j <= er * 0.8; j++) for (let i = Math.floor(-er * 1.25); i <= er * 1.25; i++) { const q = Math.hypot(i / (er * 1.25), j / (er * 0.8)); if (q < 1) p.put(ex + i, ey + j, q > 0.84 ? ink('#4a4fa4') : tone(inks('#7a86d8', '#a4b0ee', '#d4dcfc'), 0.6 - j / er * 0.4)); }
      for (const s of [-1, 1]) for (let n = 0; n < 3; n++) p.poly([[ex + s * K, ey + (2.6 - n * 1.5) * K], [ex + s * (8.6 - n * 1.6) * K, ey + (-3.4 + n * 2.3) * K], [ex + s * (6.4 - n * 1.2) * K, ey + (0.2 + n * 1.5) * K]], ink(n % 2 ? '#3c48a0' : '#28307c'));
      for (let j = 0; j < 7 * K; j++) { const w = (23 + j / K * 1.5) * K; for (let i = Math.floor(-w); i < w; i++) p.put(cx + i, wy + 3 * K + j, w - Math.abs(i) < 2 * K || j < 1 || j > 6 * K ? ink('#5a9468') : tone(inks('#84bc84', '#a4d49c', '#c8ecbc'), clamp01(0.55 + (((i + 900) >> 1) % 2 ? 0.1 : -0.1) + (Math.abs(i) < K ? -0.5 : 0)))); }
      // The red pillars with their round black tops, far ones first, and the beams between them.
      const pillar = (s, d, w, up) => {
        const x = Math.round(cx + s * d), y = Math.round(up[1]), top = Math.round(up[0]); paintColumn(p, x, top, y, w, red, { lit: -s, base: 0.46, grain: 0.14, seed: 3 });
        for (const [q, h] of [[0.34, 0.8], [0.7, 0.8]]) paintBand(p, x, top + (y - top) * q, w * 1.12, w * h, black, -s, 0.45); paintColumn(p, x, y - w * 1.5, y, w * 1.24, black, { lit: -s, base: 0.42 });
        if (top > -w * 2) { for (let k = 0; k < w * 1.5; k++) { const u = k / (w * 1.5), r = w * (1.75 - Math.max(0, 0.45 - u) * 1.3); for (let i = Math.floor(-r); i < r; i++) p.put(x + i, top - w * 1.2 + k, tone(black, clamp01(0.5 - s * -1 * (i / r) * -0.3 + (u < 0.3 ? 0.3 : 0) - (u > 0.85 ? 0.3 : 0)))); } }
      };
      const beam = (ax, ay, bx, by, h0, h1, pal) => { const n = Math.ceil(Math.abs(bx - ax)); for (let i = 0; i <= n; i++) { const t = i / Math.max(1, n), x = ax + (bx - ax) * t, y = ay + (by - ay) * t, h = h0 + (h1 - h0) * t; for (let k = 0; k < h; k++) p.put(x, y + k, tone(pal, clamp01(0.75 - (k / h) * 0.55 + (noise(x * 0.07, k * 0.6, 5) - 0.5) * 0.2))); } };
      const fit = Math.min(1, (W * 0.5) / (170 * K)), D = [62, 98, 160].map((d) => d * K * (0.62 + 0.38 * fit)), T = [hy * 0.34, hy * 0.2, -hy * 0.12], B = [hy + 5 * K, hy + 14 * K, hy + 36 * K], P = [4.2 * K, 6 * K, 10 * K];
      beam(cx - D[0], T[0] + 3 * K, cx + D[0], T[0] + 3 * K, 4 * K, 4 * K, red); beam(cx - D[0], T[0] + 9 * K, cx + D[0], T[0] + 9 * K, 2 * K, 2 * K, black);
      for (const s of [-1, 1]) { for (const i of [0, 1]) { beam(cx + s * D[i], T[i] + 3 * K, cx + s * D[i + 1], T[i + 1] + 4 * K, P[i], P[i + 1], red); beam(cx + s * D[i], B[i] - 13 * K, cx + s * D[i + 1], B[i + 1] - 20 * K, P[i] * 0.4, P[i + 1] * 0.4, red); } for (const i of [0, 1, 2]) pillar(s, D[i], P[i], [T[i], B[i]]); }
      const feathers = (ctx, t) => { for (let i = 0; i < 7; i++) { const y = (hash(i, 2, 6) * H + t * (5 + hash(i, 3, 6) * 4)) % (H + 10) - 5, x = Math.round(hash(i, 1, 6) * W + Math.sin(t * 0.9 + i * 2) * 9), s = Math.cos(t * 0.9 + i * 2) > 0 ? 1 : -1; ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 2, Math.round(y), 4, 1); ctx.fillRect(x - 2 + s, Math.round(y) - 1, 4, 1); ctx.fillStyle = '#a8c4e4'; ctx.fillRect(x - 3 * s, Math.round(y) + 1, 2, 1); } };
      return [sky.canvas(), cloudBank(W, hy, 5, [0.36, 0.3], 58 * K, CLOUDS, 6030, 2.4), cloudBank(W, hy + 6, 7, [0.98, 0.04], 70 * K, inks('#8cc0ea', '#b4d8f4', '#dceffb', '#f6fcff', '#ffffff'), 6050, 4), below, p.canvas(), feathers];
    },
    pad(px) {
      const wood = inks('#38221a', '#573624', '#7c5032', '#a47044', '#c8925c', '#e8ba80', '#fbdcaa'), red = inks('#7c2214', '#b0361a', '#dc5422', '#f47c3a', '#ffac6c');
      rimPad(px, red, (u, v, r, x, y) => {
        const e = Math.hypot(u, v * 1.02); if (e < 0.44) { const wing = Math.abs(u) < 0.36 && v > -0.3 + Math.abs(u) * 0.2 && [0, 1, 2].some((n) => Math.abs(v - (0.2 - n * 0.12) + Math.abs(u) * (0.75 - n * 0.42)) < 0.045); return e > 0.39 ? ink('#4a4fa4') : wing ? ink('#28307c') : tone(inks('#7a86d8', '#a4b0ee', '#d4dcfc'), clamp01(0.4 - v * 0.4), x, y, 0.3); }
        const row = Math.floor((v + 1) * 5); if (((v + 1) * 5) % 1 < 0.12) return wood[1]; return tone(wood, clamp01(0.64 + (hash(row, 5) - 0.5) * 0.18 + (noise(x * 0.09, y * 1.7, 4) - 0.5) * 0.3), x, y, 0.35);
      }, (u, k, x) => tone(wood, clamp01(0.4 - k * 0.26 - u * 0.2 - (x % 13 < 1 ? 0.3 : 0))), { shadow: 0.25 });
    },
  },

  // ---------- Azalea Gym: Bugsy's hollow tree full of webs ----------
  'johto-gym1': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(6101), cx = Math.round(W * 0.48), f = 165 * K;
      const bark = inks('#4a351c', '#6e5028', '#957038', '#ba924c', '#d8b468', '#eed48e', '#fcecb8'), hedge = inks('#12361e', '#1c4d24', '#2c682c', '#458538', '#6ca548', '#9cc660'), leaf = inks('#6a4a18', '#94701e', '#bc962c', '#dcb840', '#f2d660', '#fff09a'), dark = inks('#07080c', '#0f1114', '#1b1d1c', '#2c2c26');
      const lit = (x, y) => clamp01(1.1 - Math.hypot((x - cx) / (W * 0.46), (y - hy * 0.3) / (hy * 1.2)));
      // The inside of the tree: folds of wood, bright where the light comes from above.
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) { const q = x / (15 * K) + (noise(y * 0.03, x * 0.012, 5) - 0.5) * 1.6, m = ((q % 1) + 1) % 1, n = Math.floor(q); p.put(x, y, tone(bark, clamp01(0.12 + lit(x, y) * 0.5 + Math.sin(m * 3.14) * 0.3 - (m < 0.09 ? 0.25 : 0) + (hash(n, 2, 4) - 0.5) * 0.12 + (noise(x * 0.4, y * 0.05, 7) - 0.5) * 0.3), x, y, 0.4)); }
      for (const [x, y, r] of [[0.2, 0.42, 6], [0.72, 0.3, 7], [0.92, 0.55, 6]]) for (let j = -r * 1.6 * K; j < r * 1.6 * K; j++) for (let i = -r * K; i < r * K; i++) { const q = Math.hypot(i / (r * K), j / (r * 1.6 * K)); if (q < 1) p.put(W * x + i, hy * y + j, q < 0.45 ? bark[0] : tone(bark, Math.floor(q * 6) % 2 ? 0.55 : 0.28)); }
      // Hedges at the foot of the wall.
      for (let k = 0; k < 2; k++) for (let i = 0; i < 26; i++) { const x = (i + 0.5 * k + roll(-0.2, 0.2)) * (W / 25); if (Math.abs(x - cx) > 26 * K) paintLeaves(p, x, hy - (k ? 1 : 7) * K, 11 * K, 7.5 * K, k ? hedge : hedge.slice(0, 5), 6110 + i + k * 30, 0.44); }
      // The floor: earth under dry golden leaves, with two pits that only threads and beams cross.
      const earth = inks('#4e3a22', '#6e5432', '#927244', '#b4925a', '#d2b47a', '#ead4a0'), pits = [[W * 0.2, hy + 25 * K, 74 * K, 9 * K], [W * 0.9, hy + 17 * K, 70 * K, 5.5 * K]];
      if (H > W) { pits[0] = [W * 0.17, hy + 26 * K, 50 * K, 10 * K]; pits.push([W * 0.9, hy + 100 * K, 52 * K, 13 * K]); }
      const inPit = (x, y) => Math.min(...pits.map(([a, b, rx, ry]) => Math.max(Math.abs((x - a) - (y - b) * (a - cx) / (hy * 0.6)) / rx, Math.abs(y - b) / ry) + (noise(x * 0.12, y * 0.3, 6) - 0.5) * 0.1));
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => {
        const q = inPit(x, y), l = clamp01(1.15 - inOval(x, y, cx, hy + 20 * K, W * 0.36, 82 * K)); if (q < 1) return inPit(x, y - 4 * K) >= 1 ? tone(earth, clamp01(0.12 + l * 0.2 + (noise(x * 0.3, y * 0.5, 4) - 0.5) * 0.3)) : tone(dark, clamp01(0.1 + (y - hy) / (H - hy) * 0.3), x, y, 0.8);
        const heap = fbm(X * 1.3 + 4, Z * 1.2, 8) + (Math.abs(X) < 1 ? 0.06 : -0.03), v = 0.3 + l * 0.32 + (fbm(X * 4, Z * 4, 5) - 0.5) * 0.5 - (q < 1.05 ? -0.24 : 0);
        if (heap > 0.55 && q > 1.12) return tone(leaf, clamp01(v + (hash(x >> 1, y, 7) - 0.5) * 0.62), x, y, 0.3); return tone(earth, clamp01(v), x, y, 0.45);
      });
      // Beams and webs over the pits.
      const wood = inks('#3a2616', '#5c4024', '#846036', '#ac844c', '#d0aa6c', '#ecd098'), silk = ink('#dfe4e0'), pole = (ax, ay, bx, by, w) => { const n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))), flat = Math.abs(bx - ax) > Math.abs(by - ay); for (let i = 0; i <= n; i++) for (let k = 0; k < w; k++) { const x = ax + ((bx - ax) * i) / n + (flat ? 0 : k), y = ay + ((by - ay) * i) / n + (flat ? k : 0); p.put(x, y, tone(wood, clamp01(0.8 - (k / w) * 0.6 + (noise(i * 0.12, k, 5) - 0.5) * 0.3))); } };
      const riders = [];
      for (const [a, b, rx, ry] of pits) { paintWeb(p, a, b, rx * 0.9, ry * 0.92, 9, ink('#7c847c'), 5); pole(a - rx * 1.04, b + ry * 0.35, a + rx * 1.04, b - ry * 0.1, 2.4 * K); pole(a - rx * 0.5, b - ry * 1.05, a - rx * 0.4, b + ry * 1.1, 2.4 * K); pole(a + rx * 0.45, b - ry * 1.05, a + rx * 0.4, b + ry * 1.1, 2.4 * K); riders.push([a, b]); }
      // A huge old bush in the middle, and round ones beside it.
      const olive = inks('#26280e', '#3c3e16', '#585820', '#7a762e', '#a09a44', '#c8c068'), bush = (x, y, r, n) => { paintShade(p, x + r * 0.1, y, r * 1.2, r * 0.24, earth[0], 0.55); paintColumn(p, x, y - r * 0.6, y, r * 0.16, wood, { base: 0.45, grain: 0.4 }); paintLeaves(p, x, y - r * 0.85, r, r * 0.8, olive, 6170 + n, 0.3); };
      const by = Math.round(hy + 7 * K); paintShade(p, cx, by, 34 * K, 5 * K, earth[0], 0.5); paintTrunk0(p, cx, by, 9 * K, 28 * K, wood); paintLeaves(p, cx, by - 38 * K, 32 * K, 20 * K, olive, 6160, 0.27); paintLeaves(p, cx, by - 26 * K, 27 * K, 9 * K, olive.slice(0, 5), 6165, 0.4);
      for (const [x, y, r, n] of [[0.335, 7, 10, 1], [0.625, 7, 10, 2], [0.72, 6, 8, 3], [0.03, 11, 14, 4], [0.985, 32, 15, 5], [0.05, 48, 17, 6], [0.385, 14, 6, 7]]) bush(W * x, hy + y * K, r * K, n);
      for (const [x, y, r] of [[0.42, 11, 7], [0.545, 11, 7], [0.31, 52, 11], [0.71, 66, 12], [0.14, 44, 9]]) for (let i = 0; i < r * r * K * 0.9; i++) { const a = roll(0, 6.283), q = Math.sqrt(roll()), X = W * x + Math.cos(a) * q * r * 1.8 * K, Y = hy + y * K + Math.sin(a) * q * r * 0.36 * K - (1 - q) * r * 0.45 * K, c = leaf[1 + Math.floor(roll(0, 5))]; p.put(X, Y, c); p.put(X + 1, Y, c); p.put(X, Y + 1, leaf[0]); }
      // Webs in the corners of the hollow, and hanging threads.
      const web = Math.min(W * 0.15, 48 * K); for (const s of [-1, 1]) { const x = s < 0 ? 0 : W, n = 6; for (let i = 0; i <= n; i++) { const a = (i / n) * 1.57; p.line(x, 0, x - s * Math.cos(a) * web, Math.sin(a) * web, silk); if (i < n) for (const r of [0.3, 0.5, 0.7, 0.9]) { const b = ((i + 1) / n) * 1.57, m = ((i + 0.5) / n) * 1.57; p.line(x - s * Math.cos(a) * web * r, Math.sin(a) * web * r, x - s * Math.cos(m) * web * r * 0.9, Math.sin(m) * web * r * 0.9, silk); p.line(x - s * Math.cos(m) * web * r * 0.9, Math.sin(m) * web * r * 0.9, x - s * Math.cos(b) * web * r, Math.sin(b) * web * r, silk); } } }
      // The Spinarak carts wait on their threads, and small Spinarak come down from the roof.
      const spider = (g, x, y, z) => { const body = inks('#2c5a1e', '#4a8a2c', '#74b440', '#a4d860', '#d4f090'), leg = ink('#e8c038'); for (const s of [-1, 1]) for (const [a, b] of [[8, -4], [9.6, 1], [8, 5]]) { g.line(x + s * 3 * z, y, x + s * a * 0.7 * z, y + (b - 3.4) * z, leg); g.line(x + s * a * 0.7 * z, y + (b - 3.4) * z, x + s * a * z, y + b * z, leg); } paintBall(g, x, y, 5.4 * z, body); g.rect(x - 2.8 * z, y - 1.4 * z, Math.max(1, 1.5 * z), Math.max(1, 1.3 * z), ink('#20201c')); g.rect(x + 1.4 * z, y - 1.4 * z, Math.max(1, 1.5 * z), Math.max(1, 1.3 * z), ink('#20201c')); g.rect(x - 1.6 * z, y + 1.6 * z, 3.4 * z, Math.max(1, 0.9 * z), ink('#20201c')); g.rect(x - 0.5 * z, y - 5.8 * z, Math.max(1, 1.2 * z), 1.8 * z, ink('#e8e4d0')); };
      riders.forEach(([a, b], i) => spider(p, a + (i ? -0.1 : 0.1) * W * 0.3, b - 2 * K, (i ? 0.9 : 1.25) * K));
      const crawl = new Pix(22 * K, 18 * K); spider(crawl, 11 * K, 9 * K, 0.85 * K); const crawlPic = crawl.canvas(), hang = [[0.3, 0.5], [0.665, 0.42], [0.86, 0.6]];
      const climbing = (ctx, t) => hang.forEach(([x, y], i) => { const X = Math.round(W * x), Y = Math.round(hy * (y + 0.1 * Math.sin(t * 0.5 + i * 2.2))); ctx.fillStyle = '#e8ece4'; ctx.fillRect(X, 0, 1, Y); ctx.drawImage(crawlPic, X - Math.round(11 * K), Y - Math.round(5 * K)); });
      paintBeam(p, cx - 24 * K, 0, 12 * K, cx - 40 * K, hy + 44 * K, 40 * K, ink('#fff8cc'), 0.2); paintBeam(p, cx + 34 * K, 0, 9 * K, cx + 16 * K, hy + 62 * K, 38 * K, ink('#fff8cc'), 0.17);
      return [p.canvas(), climbing, falling(12, W, H, ['#f2d660', '#dcb840', '#fff09a'], -4, 8, 17), floating(26, cx - 60 * K, hy * 0.2, 120 * K, H * 0.55, ['#fff8cc', '#e8d898'], 0.04, 6)];
    },
    pad(px, side) {
      grassPad(px, side, inks('#94701e', '#bc962c', '#d4ae3a', '#e6c84e', '#f4de70', '#fff2a4'), inks('#2c4a1c', '#466a26', '#6c8e34', '#a0b048', '#dcd468'), inks('#3a2616', '#5c4024', '#846036', '#ac844c'));
    },
  },

  // ---------- Goldenrod Gym: Whitney's pink hall ----------
  'johto-gym2': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(6201), cx = Math.round(W * 0.48), f = 165 * K;
      const pink = inks('#a8446e', '#cc6488', '#e88aa4', '#f8b0bc', '#ffd2d2', '#ffeae4', '#fffaf4'), plum = inks('#3c1c50', '#5c2c74', '#80449a', '#a868c0', '#cc98dc'), gold = inks('#8a5a18', '#c08a28', '#ecbc44', '#ffe080', '#fff6c8'), teal = inks('#1f6470', '#358a90', '#56b0ac', '#84d0c4', '#b8ecdc', '#e4fcf2'), cream = inks('#b08878', '#d4b09c', '#f0d4bc', '#fff0dc');
      const lit = (x) => clamp01(1.1 - Math.abs(x - cx) / (W * 0.6)), step = Math.round(12 * K);
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const l = lit(x), v = y / hy; let c;
        if (v > 0.74) { const m = ((x - cx) / step % 1 + 1) % 1, h = (hy + 4 - y) / (hy * 0.26 + 4); c = Math.abs(m - 0.5) * 2 < 1 - h ? tone(pink, clamp01(0.86 + l * 0.1)) : tone(pink, clamp01(0.3 + l * 0.12)); if (h > 0.93) c = gold[2]; }
        else { const stripe = Math.floor((x - cx + step * 200) / step) & 1; c = tone(pink, clamp01((stripe ? 0.62 : 0.5) + l * 0.16 - (v < 0.32 ? 0.08 : 0)), x, y, 0.35); const a = ((x - cx) / (step * 2) % 1 + 1) % 1 - 0.5, b = (y / (step * 2) + (Math.floor((x - cx) / (step * 2)) & 1) * 0.5) % 1 - 0.5; if (Math.hypot(a, b) < 0.09) c = pink[6]; }
        p.put(x, y, c);
      }
      // Purple curtains along the top, with golden fringe.
      const bay = 40 * K; for (let x = 0; x < W; x++) { const m = ((x - cx) / bay + 100.5) % 1 - 0.5, h = hy * 0.17 + (0.25 - m * m) * 40 * K, fold = Math.cos(m * 31) * 0.16; for (let y = 0; y < h; y++) p.put(x, y, y > h - 3 * K ? gold[(x % 3 ? 2 : 1) + (y > h - 2 ? 0 : 1)] : tone(plum, clamp01(0.52 + fold - (y / h) * 0.14 + lit(x) * 0.14), x, y, 0.3)); if (Math.abs(m) > 0.485) for (let y = 0; y < hy * 0.36; y++) p.put(x, y, tone(gold, 0.8 - (y / hy))); }
      for (let i = -4; i <= 4; i++) paintBall(p, cx + (i + 0.5) * bay, hy * 0.17 + K, 3.4 * K, gold);
      // The sign of the gym: a golden diamond in an oval.
      const ey = Math.round(hy * 0.55), er = 15 * K; paintGlow(p, cx, ey, 46 * K, 36 * K, ink('#fff4d8'), 0.6);
      for (let j = Math.floor(-er); j <= er; j++) for (let i = Math.floor(-er * 1.3); i <= er * 1.3; i++) { const q = Math.hypot(i / (er * 1.3), j / er), m = Math.abs(i) / (er * 0.62) + Math.abs(j) / (er * 0.56); if (q < 1) p.put(cx + i, ey + j, q > 0.86 ? tone(gold, clamp01(0.62 - (i + j) / er * 0.24)) : q > 0.8 ? plum[0] : m < 1 ? (m < 0.5 ? plum[2] : tone(gold, clamp01(0.7 - j / er * 0.4))) : tone(plum, clamp01(0.55 - (i + j) / er * 0.16), i & 3, j & 3, 0.3)); }
      // The floor: cream with big pink dots.
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => {
        const row = Math.floor(Z / 0.62), a = (((X / 0.72 + (row & 1) * 0.5) % 1) + 1) % 1 - 0.5, b = (Z / 0.62) % 1 - 0.5, far = clamp01(1 - d / (24 * K)), dot = Z / d > 0.24 ? 0 : Math.hypot(a, b) < 0.34;
        return tone(dot ? pink.slice(1, 5) : pink.slice(3), clamp01((dot ? 0.52 : 0.6) + far * 0.14 + (Z / d > 0.24 ? -0.3 : 0) + (noise(X * 2, Z * 2, 4) - 0.5) * 0.3 + lit(x) * 0.1), x, y, 0.4);
      });
      paintMirror(p, hy + 4, 0.16, hy * 0.6, 1);
      // Raised ways in blue-green checks on both sides, with an arch to walk through and stairs.
      const way = (x0, x1, y, h, deep, arch, z) => {
        x0 = Math.round(x0); x1 = Math.round(x1); y = Math.round(y); h = Math.round(h); const ds = Math.round(deep); paintShade(p, (x0 + x1) / 2, y + 1, (x1 - x0) * 0.52, 3 * z, pink[0], 0.35);
        for (let x = x0; x < x1; x++) for (let k = 0; k < h; k++) { const q = arch ? Math.hypot((x - arch) / (9 * z), k / (h * 0.78)) : 9; if (q < 1) { p.put(x, y - k, q > 0.8 ? cream[3] : tone(pink, 0.1 + (k / h) * 0.12)); continue; } p.put(x, y - k, q < 1.22 ? cream[2] : k > h - 2 * z ? cream[3] : tone(teal, clamp01(0.3 + (Math.floor((x - x0) / (6 * z)) & 1) * 0.12 - (k < 1.5 * z ? 0.18 : 0)))); }
        for (let k = 0; k < ds; k++) for (let x = x0; x < x1; x++) { const c = 5 * z, t = k / ds, i = Math.floor((x - x0) / c), j = Math.floor(t * 3); p.put(x, y - h - k, k > ds - 2 ? cream[2] : tone(teal, (i + j) & 1 ? 0.62 : 0.86)); }
      };
      const L = Math.max(-9, cx - 178 * K), R = Math.min(W + 9, cx + 190 * K);
      way(L, cx - 36 * K, hy + 9 * K, 11 * K, 5 * K, cx - 60 * K, K); way(cx + 36 * K, R, hy + 9 * K, 11 * K, 5 * K, cx + 60 * K, K);
      const stairs = (x, y, w, h, z, s) => { const n = 6; for (let i = 0; i < n; i++) { const X = x + s * (i * w) / n, hh = h * (1 - i / n); paintBox(p, s > 0 ? X : X - w / n, y + 2 * z, w / n + 1, hh, 0, inks('#7a4a5c', '#b8788a', '#ecb49c', '#ffe0b8'), (u, v) => (v > 0.94 - 0.4 / Math.max(1, hh / 6) ? 1 : 0.45 - i * 0.03)); } };
      stairs(cx - 36 * K, hy + 9 * K, 17 * K, 15 * K, K, 1); stairs(cx + 36 * K, hy + 9 * K, 17 * K, 15 * K, K, -1);
      // Small trees in pots, on the ways and beside them.
      const leaf = inks('#144a38', '#1f6a42', '#33904c', '#5cb45c', '#94d678'), pot = inks('#9a3c2c', '#cc6040', '#f09464', '#ffc89c');
      const tree = (x, y, z, n) => { x = Math.round(x); y = Math.round(y); paintShade(p, x + z, y, 6 * z, 1.8 * z, pink[0], 0.4); for (let k = 0; k < 6 * z; k++) { const w = (3.4 + (k / z) * 0.35) * z; for (let i = Math.floor(-w); i < w; i++) p.put(x + i, y - k, tone(pot, clamp01(0.6 - (i / w) * 0.4 + (k > 4.4 * z ? 0.24 : 0)))); } paintLeaves(p, x, y - 13 * z, 5.6 * z, 8 * z, leaf, 6230 + n, 0.42); };
      [-78, -88, -112, -124, 78, 88, 112, 124, 150, -150].forEach((x, i) => { if (cx + x * K > -9 && cx + x * K < W + 9) tree(cx + x * K, hy - 3 * K, 0.72 * K, i); });
      for (const [x, y, z, n] of [[0.3, 15, 1, 20], [0.24, 17, 1.05, 21], [0.05, 31, 1.5, 22], [-0.01, 34, 1.6, 23], [0.99, 40, 1.6, 24], [0.095, 30, 1.45, 25]]) tree(W * x, hy + y * K, z * K, n);
      const orange = inks('#a8481c', '#dc6c28', '#f89848', '#ffc484', '#ffe8c4'); for (const [x, y, w, h] of [[0.155, 22, 24, 8], [0.97, 70, 30, 11], [0.0, 66, 26, 11]]) paintBox(p, W * x - w * 0.5 * K, hy + y * K, w * K, h * 0.55 * K, h * 0.6 * K, orange, (u, v) => (v > 0.8 ? 0.9 : Math.floor(u * 6) & 1 ? 0.4 : 0.56));
      const lamps = []; for (const s of [-1, 1]) { const x = Math.round(cx + s * 27 * K), y = Math.round(hy * 0.5); p.rect(x - 2 * K, y, 4 * K, 1.4 * K, gold[2]); for (const i of [-1, 1]) { paintBall(p, x + i * 3 * K, y - 2.4 * K, 2.2 * K, inks('#ffd8a0', '#fff4d8', '#ffffff')); } lamps.push([x, y - 2 * K, 17 * K, ink('#ffe8b0'), 0.35]); }
      const hearts = (ctx, t) => { for (let i = 0; i < 8; i++) { const u = (hash(i, 2, 9) + t * (0.035 + hash(i, 3, 9) * 0.025)) % 1, x = Math.round(W * (0.12 + hash(i, 1, 9) * 0.76) + Math.sin(t * 0.8 + i) * 4), y = Math.round(H * (0.78 - u * 0.6)); ctx.globalAlpha = Math.sin(u * 3.14) * 0.75; ctx.fillStyle = i % 2 ? '#ffffff' : '#ff8cb4'; ctx.fillRect(x - 2, y - 1, 2, 2); ctx.fillRect(x + 1, y - 1, 2, 2); ctx.fillRect(x - 2, y, 5, 1); ctx.fillRect(x - 1, y + 1, 3, 1); ctx.fillRect(x, y + 2, 1, 1); } ctx.globalAlpha = 1; };
      return [p.canvas(), glowing(lamps, 0.9), hearts, floating(20, W * 0.1, hy * 0.3, W * 0.8, H * 0.6, ['#ffffff', '#fff0c0'], 0.045, 8)];
    },
    pad(px) {
      const pink = inks('#cc6488', '#e88aa4', '#f8b0bc', '#ffd2d2', '#ffeae4', '#fffaf4'), gold = inks('#a8702c', '#d8a03c', '#ffd468', '#fff0a8', '#fffbe0'), teal = inks('#1f6470', '#358a90', '#56b0ac', '#84d0c4', '#b8ecdc');
      rimPad(px, gold, (u, v, r, x, y) => {
        const m = Math.abs(u) / 0.36 + Math.abs(v) / 0.42; if (m < 1) return m > 0.8 || m < 0.42 ? tone(gold, clamp01(0.65 - v * 0.4)) : ink('#80449a'); if (r > 0.72) return (Math.floor(((Math.atan2(v, u) + 3.15) / 6.2832) * 28) & 1) ? teal[3] : teal[4];
        if (r > 0.69) return teal[1]; const a = (((u * 3.2 + (Math.floor(v * 3.4 + 9) & 1) * 0.5) % 1) + 1) % 1 - 0.5, b = ((v * 3.4 + 9) % 1) - 0.5; return tone(pink, clamp01((Math.hypot(a, b) < 0.3 ? 0.34 : 0.78) - (u + v) * 0.06), x, y, 0.35);
      }, (u, k) => tone(teal, clamp01(0.5 - u * 0.25 - k * 0.25)), { shadow: 0.28 });
    },
  },

  // ---------- Ecruteak Gym: Morty's path over the dark ----------
  'johto-gym3': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(6301), cx = Math.round(W * 0.48), f = 165 * K;
      const night = inks('#0a0c18', '#12172a', '#1d2440', '#2c3658', '#425074', '#607296'), stone = inks('#17141e', '#2a2530', '#443a42', '#645456', '#86726c', '#ac968a', '#d4c0ac'), violet = inks('#241448', '#40247c', '#6a40b8', '#a070ec', '#d4b4ff', '#f8ecff');
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const t = Math.abs(y - hy) / (y < hy ? hy : H - hy), g = clamp01(1 - inOval(x, y, cx, hy - 14 * K, W * 0.4, hy * 0.9)); p.put(x, y, tone(night, clamp01(0.1 + (1 - t) * 0.22 + g * 0.42 + (fbm(x * 0.022, y * (y < hy ? 0.05 : 0.09), 6) - 0.5) * 0.62), x, y, 0.7)); }
      // Rocks float in the mist, far away and near.
      const boulder = inks('#0f1120', '#1c2034', '#2e344c', '#475066', '#687284', '#8f98a4');
      const drift = [[0.2, 0.62, 9, 1], [0.31, 0.36, 5, 2], [0.7, 0.42, 8, 3], [0.8, 0.72, 12, 4], [0.92, 0.38, 6, 5], [0.08, 0.34, 7, 6], [0.62, 0.68, 4, 7]].map(([x, y, r, n]) => { const g = new Pix(r * 2.6 * K, r * 2.6 * K); paintRock(g, g.w / 2, g.h * 0.45, r * K, r * 0.8 * K, boulder, 6310 + n, W * x < cx ? 0.6 : -0.6, -0.4); for (let k = 0; k < r * 0.9 * K; k++) { const w = r * 0.75 * K * (1 - k / (r * 0.9 * K)) ** 0.7; for (let i = Math.floor(-w); i < w; i++) if (!g.get(Math.floor(g.w / 2 + i), Math.floor(g.h * 0.62 + k))) g.put(g.w / 2 + i, g.h * 0.62 + k, tone(boulder, clamp01(0.24 - k / (r * K) * 0.2 + (noise(i * 0.4, k * 0.3, n) - 0.5) * 0.3))); } return [g.canvas(), Math.round(W * x - g.w / 2), Math.round(hy * y - g.h / 2)]; });
      const hovering = (ctx, t) => drift.forEach(([pic, x, y], i) => ctx.drawImage(pic, x, y + Math.round(Math.sin(t * 0.45 + i * 1.7) * 2.4)));
      const q = new Pix(W, H), lights = [], fires = [], ghosts = [];
      // The path: old bricks with nothing below them. It bends on its way to Morty.
      const mid = (d) => { const z = d / K; return cx + (z < 22 ? 0 : z < 60 ? -(z - 22) * 0.5 : -(60 - 22) * 0.5 + (z - 60) * 0.62) * K; }, half = (d) => 0.42 * d + 2 * K, base = Math.round(hy + 7 * K);
      const on = (x, y) => { const d = y - base + 1; return d > 0 && Math.abs(x - mid(d)) < half(d); };
      const drop = (y) => Math.max(3, (y - base) * 0.17 + 2 * K);
      for (let y = base; y < H; y++) { const d = y - base + 1, c = mid(d), h = half(d), Z = f / d; for (let x = Math.floor(c - h); x < c + h; x++) { const u = (x - c) / h, e = h - Math.abs(x - c), row = Math.floor(Z / 0.3), wide = Z / d, X = (u * 3 + (row & 1) * 0.5) % 1, glow = clamp01(0.95 - d / (150 * K)); let v = 0.34 + glow * 0.2 + (hash(Math.floor(u * 3 + (row & 1) * 0.5 + 9), row, 4) - 0.5) * 0.26 + (fbm(x * 0.12, y * 0.2, 5) - 0.5) * 0.3; if (d > 9 && ((wide < 0.13 && joint(Z, 0.3, wide)) || Math.abs((X + 1) % 1) < 1.8 / h * 1.5)) v = 0.05; if (e < 1.4 + d * 0.03) v += 0.24; q.put(x, y, tone(stone, clamp01(v), x, y, 0.4)); } }
      for (let x = 0; x < W; x++) for (let y = base; y < H; y++) if (!on(x, y) && on(x, y - 1)) { const h = drop(y); for (let k = 0; k < h; k++) if (!on(x, y + k)) q.put(x, y + k, k > h * 0.6 ? tone(night, 0.1) : tone(stone, clamp01(0.24 - (k / h) * 0.2 + (hash(x >> 2, k >> 2, 3) - 0.5) * 0.12))); }
      // The platform at the end, with steps, a mat and an altar.
      const ax = cx, aw = 45 * K, ah = 9 * K; for (let k = 0; k < 9 * K; k++) for (let i = Math.floor(-aw); i < aw; i++) { const v = Math.sqrt(Math.max(0, 1 - (i / aw) ** 2)) * 3 * K; q.put(ax + i, base + v + k, tone(stone, clamp01(0.3 - (k / (9 * K)) * 0.26 + (hash(Math.floor((i + 500) / (6 * K)), Math.floor(k / (3 * K)), 5) - 0.5) * 0.2))); }
      for (let j = Math.floor(-ah * 0.75); j < 3 * K; j++) for (let i = Math.floor(-aw); i < aw; i++) { if (Math.hypot(i / aw, j / (j < 0 ? ah * 0.75 : 3 * K)) >= 1) continue; const r = Math.hypot(i / aw, j / (ah * 0.75)); q.put(ax + i, base + j, r > 0.86 ? stone[6] : r < 0.6 ? tone(inks('#8a7434', '#b89c4c', '#dcc46c', '#f4e49c'), clamp01(0.6 - i / aw * 0.3 + (Math.abs(r - 0.42) < 0.05 ? -0.5 : 0)), i & 3, j & 3, 0.35) : tone(stone, clamp01(0.6 + (hash(Math.floor(i / 5), j >> 1, 4) - 0.5) * 0.3))); }
      // A crooked gate behind it, hung with paper, that frames a purple flame.
      const gate = inks('#120c1c', '#241a34', '#3c2c50', '#5c4674', '#8468a0'), gy = base - 3 * K; for (const s of [-1, 1]) paintColumn(q, ax + s * 24 * K, gy - 41 * K, gy, 2.8 * K, gate, { lit: -s, base: 0.5, grain: 0.4 }); for (let i = Math.floor(-35 * K); i < 35 * K; i++) { const y = gy - 45 * K - (Math.abs(i) / (35 * K)) ** 3 * 5 * K; for (let k = 0; k < 5 * K; k++) q.put(ax + i, y + k, tone(gate, clamp01(0.95 - k / (5 * K) * 0.7))); } q.rect(ax - 28 * K, gy - 35 * K, 56 * K, 2.6 * K, gate[2]); q.rect(ax - 28 * K, gy - 35 * K, 56 * K, 1, gate[4]);
      for (const i of [-16, -8, 8, 16]) for (let k = 0; k < 9 * K; k++) q.rect(ax + i * K + (Math.floor(k / (3 * K)) % 2 ? 1.4 * K : 0), gy - 32 * K + k, 2.2 * K, 1, ink(k % Math.round(3 * K) ? '#d8d4ec' : '#8f88b0'));
      const fy = Math.round(gy - 13 * K); paintColumn(q, ax, fy, gy, 2.2 * K, stone, { base: 0.5 }); for (let k = 0; k < 4 * K; k++) q.rect(ax - (3 + k / K) * K, fy - k, (6 + 2 * k / K) * K, 1, stone[k > 3 * K - 1 ? 6 : 3]); ghosts.push([ax, fy - Math.round(4 * K), Math.round(5 * K)]); lights.push([ax, fy - 9 * K, 40 * K, violet[2], 0.6]);
      // Tall candles light the way.
      const candle = (x, y, z) => { x = Math.round(x); y = Math.round(y); for (let k = 0; k < 17 * z; k++) q.rect(x - Math.max(1, z), y - k, Math.max(2, 2 * z), 1, stone[k % 4 ? 2 : 4]); q.rect(x - 3 * z, y - 1.6 * z, 6 * z, 2 * z, stone[4]); q.rect(x - 3 * z, y - 18 * z, 6 * z, 1.6 * z, stone[5]); q.rect(x - 1.4 * z, y - 24 * z, 2.8 * z, 6 * z, ink('#ece4d4')); q.rect(x + 0.5 * z, y - 24 * z, 0.9 * z, 6 * z, ink('#b0a4b4')); fires.push([x, Math.round(y - 25 * z), Math.max(1, Math.round(1.6 * z))]); lights.push([x, y - 28 * z, 20 * z, ink('#ffa850'), 0.5]); };
      for (const s of [-1, 1]) { candle(ax + s * 37 * K, base + K, 0.85 * K); candle(ax + s * 15 * K, base - 4 * K, 0.6 * K); }
      for (const d of [17, 40, 84]) for (const s of [-1, 1]) { const y = base + d * K, x = mid(d * K) + s * (half(d * K) - 3 * K * (0.4 + d / 90)); if (s > 0 && d === 40 && W > H) continue; if (y < H + 9 * K) candle(x, y, (0.55 + d * 0.0125) * K); }
      for (const [x, y, r, n] of [[0.06, 34, 15, 1], [0.985, 62, 16, 2], [0.24, 15, 7, 3], [0.69, 13, 6, 4]]) { const X = W * x, Y = hy + y * K; for (let k = 0; k < r * K; k++) { const w = r * 0.8 * K * (1 - k / (r * K)) ** 0.7; for (let i = Math.floor(-w); i < w; i++) q.put(X + i, Y + r * 0.2 * K + k, tone(boulder, clamp01(0.26 - (k / (r * K)) * 0.24 + (noise(i * 0.3, k * 0.2, n) - 0.5) * 0.3))); } paintRock(q, X, Y, r * K, r * 0.8 * K, boulder, 6340 + n, X < cx ? 0.6 : -0.6, -0.6); }
      const wisps = (ctx, t) => { for (let i = 0; i < 6; i++) { const x = Math.round(W * (0.08 + i * 0.17) + Math.sin(t * 0.4 + i * 2) * 13 * K), y = Math.round(hy * (0.62 + (i % 3) * 0.3) + Math.sin(t * 0.7 + i * 1.7) * 7 * K); ctx.fillStyle = '#6a40b8'; ctx.globalAlpha = 0.45; ctx.fillRect(x - 2, y - 3, 5, 6); ctx.fillRect(x - 1, y - 5, 2, 2); ctx.globalAlpha = 0.9; ctx.fillStyle = '#c79cff'; ctx.fillRect(x - 1, y - 2, 3, 4); ctx.fillStyle = '#f8ecff'; ctx.fillRect(x, y - 1, 1, 2); } ctx.globalAlpha = 1; };
      return [p.canvas(), hovering, misting(W, hy * 0.42, hy * 0.62, '#5a6a94', 0.42, 4, 3), misting(W, hy + 2 * K, H - hy, '#46547c', 0.42, 9, -4 + 9), q.canvas(), flames(ghosts, ['#f8ecff', '#d4b4ff', '#a070ec', '#6a40b8', '#40247c']), flames(fires, ['#fff6c0', '#ffe070', '#ffb03a', '#f4722a']), glowing(lights, 1.3), wisps];
    },
    pad(px) { stonePad(px, inks('#221c28', '#3a323c', '#5a4c50', '#7e6c68', '#a49084', '#c8b4a2', '#ecdcc8'), 0.5); },
  },

  // ---------- Cianwood Gym: Chuck's cave with the waterfall ----------
  'johto-gym4': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(6401), cx = Math.round(W * 0.48), f = 165 * K;
      const rock = inks('#1c2028', '#2e343e', '#464e58', '#646c72', '#868c8c', '#a8aca4', '#cccabc'), sand = inks('#5c4a34', '#806848', '#a68a60', '#c8ac7c', '#e4cc9c', '#f8e8c0'), wood = inks('#3a2418', '#5c3c26', '#84583a', '#ac7a4e', '#d0a06c', '#ecc894'), water = inks('#1c4c84', '#2c70ac', '#4a98cc', '#7cc0e4', '#b4e0f4', '#eefaff');
      paintRockWall(p, 0, hy + 5, 17 * K, rock, 45, (x, y) => 0.14 + 0.5 * clamp01(1.1 - Math.hypot((x - cx) / (W * 0.5), (y - hy * 0.35) / hy)));
      for (let i = 0; i < 9; i++) paintSpike(p, W * (i + roll(0.2, 0.8)) / 9, 0, roll(4, 8) * K, roll(9, 22) * K, rock, 1, 0.3);
      // Terraces of stone with sand on top, left and right of the falls.
      const fw = 15 * K, terrace = (s, x0, x1, y, h, n) => { const a = Math.round(Math.min(cx + s * x0, cx + s * x1)), b = Math.round(Math.max(cx + s * x0, cx + s * x1)), top = Math.round(y - h), deep = Math.round(4.5 * K); for (let x = Math.max(0, a); x < Math.min(W, b); x++) { const e = Math.min(x - a, b - x); for (let k = 0; k < h; k++) { const c = Math.floor(k / (5.5 * K)), m = (x + (c & 1) * 6 * K) / (12 * K), q = k % (5.5 * K); p.put(x, top + k, tone(rock, clamp01(0.52 + (hash(Math.floor(m), c, n) - 0.5) * 0.22 - (k / h) * 0.2 - (q < 1 || (m % 1) * 12 * K < 1 ? 0.3 : q < 2 ? -0.12 : 0) - (e < 2 ? 0.14 : 0)), x, y, 0.3)); } for (let k = 0; k < deep; k++) p.put(x, top - k, tone(sand, clamp01(0.72 + (k < 1 ? 0.2 : 0) - (k > deep - 2 ? 0.3 : 0) + (noise(x * 0.3, k, n) - 0.5) * 0.34), x, k, 0.4)); } };
      const far = Math.max(W * 0.54, 190 * K); terrace(-1, fw + 2 * K, far, hy + 5 * K, 44 * K, 1); terrace(1, fw + 2 * K, far, hy + 5 * K, 44 * K, 2); terrace(-1, fw + 16 * K, far, hy + 7 * K, 27 * K, 3); terrace(1, fw + 16 * K, far, hy + 7 * K, 27 * K, 4); terrace(-1, fw + 38 * K, far, hy + 10 * K, 13 * K, 5); terrace(1, fw + 38 * K, far, hy + 10 * K, 13 * K, 6);
      // Ladders between the terraces.
      const ladder = (x, y, h) => { x = Math.round(x); for (let k = 0; k < h; k++) { p.put(x - 4 * K, y - k, wood[4]); p.put(x + 4 * K, y - k, wood[2]); if (Math.floor(k) % Math.round(4 * K) === 1) for (let i = Math.floor(-4 * K); i <= 4 * K; i++) p.put(x + i, y - k, wood[i < 0 ? 5 : 4]); } }; ladder(cx - 76 * K, hy + 10 * K, 18 * K); ladder(cx + 88 * K, hy + 10 * K, 18 * K); ladder(cx + 45 * K, hy - 6 * K, 19 * K); ladder(cx - 43 * K, hy - 6 * K, 19 * K);
      // Statues of fighters on the terraces.
      const statue = (x, y, z, s) => { x = Math.round(x); y = Math.round(y); const c = (v) => tone(rock, clamp01(v)); p.rect(x - 6 * z, y - 4 * z, 12 * z, 4 * z, c(0.5)); p.rect(x - 6 * z, y - 4 * z, 12 * z, 1, c(0.95)); for (let k = 0; k < 8 * z; k++) for (const q of [-1, 1]) p.rect(x + q * (2.4 + (8 - k / z) * 0.1) * z - 1.4 * z, y - 4 * z - k, 2.8 * z, 1, c(q === s ? 0.8 : 0.42)); for (let k = 0; k < 10 * z; k++) { const w = (3.4 + (k / (10 * z)) * 2) * z; for (let i = Math.floor(-w); i < w; i++) p.put(x + i, y - 12 * z - k, c(0.6 + s * (i / w) * 0.26 - (k < 1.4 * z ? 0.3 : 0))); } for (const q of [-1, 1]) { p.poly([[x + q * 4.6 * z, y - 21 * z], [x + q * 8.6 * z, y - 18 * z], [x + q * 7.6 * z, y - 15.4 * z], [x + q * 4 * z, y - 17.6 * z]], c(q === s ? 0.84 : 0.42)); p.poly([[x + q * 7 * z, y - 18 * z], [x + q * 9 * z, y - 18 * z], [x + q * 8 * z, y - 23.6 * z], [x + q * 6 * z, y - 23.4 * z]], c(q === s ? 0.9 : 0.46)); } paintBall(p, x, y - 25 * z, 3.2 * z, rock.slice(1)); p.rect(x - 3.2 * z, y - 26.4 * z, 6.4 * z, 1.4 * z, c(0.95)); };
      statue(cx - 60 * K, hy - 22 * K, 0.78 * K, 1); statue(cx + 64 * K, hy - 22 * K, 0.78 * K, -1); statue(cx - 104 * K, hy - 3 * K, 1.05 * K, 1); statue(cx + 122 * K, hy - 3 * K, 1.05 * K, -1);
      // The bed of the falls, and the winch with its gears that lifts the gate over it.
      for (let y = 0; y < hy + 8 * K; y++) for (let i = Math.floor(-fw - 2 * K); i < fw + 2 * K; i++) p.put(cx + i, y, Math.abs(i) > fw ? tone(rock, 0.72 - (i > 0 ? 0.3 : 0) + (noise(i, y * 0.3, 4) - 0.5) * 0.3) : tone(water, 0.3));
      // The floor: planks in the middle, sandy stone at the sides, a pool under the falls.
      const pool = [cx, hy + 12 * K, 52 * K, 7 * K];
      paintGround(p, hy + 6 * K, cx, f, (x, y, X, Z, d) => {
        const l = clamp01(1.2 - inOval(x, y, cx, hy + 26 * K, W * 0.42, 95 * K)) * 0.26, a = Math.abs(X); if (a < 1.75 && d > 3) { const n = Math.floor((X + 9) / 0.29), m = ((X + 9) / 0.29) % 1, w = Z / d / 0.29, c = (Z / 1.9 + hash(n, 4, 5)) % 1; if (a > 1.62) return tone(wood, 0.86, x, y, 0.4); if (m < Math.min(0.3, w * 0.0042 * f / Z * 4) || c < 0.03) return wood[0]; return tone(wood, clamp01(0.42 + l + (hash(n, Math.floor(Z / 1.9 + hash(n, 4, 5)), 6) - 0.5) * 0.24 + (noise(X * 34, Z * 1.8, 4) - 0.5) * 0.24), x, y, 0.35); }
        return tone(sand, clamp01(0.32 + l + (fbm(X * 2.4, Z * 2.4, 5) - 0.5) * 0.7 - (a < 1.95 ? 0.2 : 0)), x, y, 0.5);
      });
      const mx = cx, my = hy + 57 * K, mr = 58 * K; for (let j = Math.floor(-mr * 0.34); j <= mr * 0.34; j++) for (let i = Math.floor(-mr); i <= mr; i++) { const r = Math.hypot(i / mr, j / (mr * 0.34)), u = i / mr, v = j / (mr * 0.34); if (r > 1) continue; const ring = r > 0.93 || (r > 0.74 && r < 0.8), fist = r < 0.62 && ((Math.abs(u) < 0.42 && v > -0.34 && v < 0.12 && ((u + 0.42) * 4.76) % 1 > 0.14) || (Math.abs(u + 0.02) < 0.36 && v > 0.17 && v < 0.42)); if (ring || fist) p.tint(mx + i, my + j, ink('#8c2c20'), 0.72); }
      for (let j = Math.floor(-pool[3] - 2 * K); j <= pool[3] + 2 * K; j++) for (let i = Math.floor(-pool[2] - 5 * K); i <= pool[2] + 5 * K; i++) { const q = Math.hypot(i / pool[2], j / pool[3]) + (noise(i * 0.12, j * 0.3, 3) - 0.5) * 0.1; if (q < 1) p.put(pool[0] + i, pool[1] + j, tone(water, clamp01(0.34 + (1 - Math.abs(i) / (30 * K)) * 0.3 + (Math.abs((j * 0.9 + noise(i * 0.09, j * 0.4, 7) * 5) % 4) < 1 ? 0.2 : 0)), i & 3, j & 3, 0.3)); else if (q < 1.14) p.put(pool[0] + i, pool[1] + j, tone(rock, clamp01(0.5 + (j < 0 ? -0.1 : 0.22) + (hash(Math.floor((i + 999) / (5 * K)), 3, 4) - 0.5) * 0.4))); }
      for (const s of [-1, 1]) { paintColumn(p, cx + s * (fw + 3 * K), hy * 0.05, hy - 27 * K, 2.4 * K, wood, { lit: -s, base: 0.55, grain: 0.4 }); }
      for (let i = Math.floor(-fw - 6 * K); i < fw + 6 * K; i++) for (let k = 0; k < 5 * K; k++) p.put(cx + i, hy * 0.1 + k, tone(wood, clamp01(0.85 - (k / (5 * K)) * 0.6 + (noise(i * 0.1, k, 5) - 0.5) * 0.3)));
      for (const [x, y, r, n] of [[0.02, 20, 11, 1], [0.985, 36, 13, 2], [0.045, 60, 15, 3], [0.72, 17, 6, 4], [0.24, 17, 7, 5], [0.93, 75, 12, 6]]) paintRock(p, W * x, hy + y * K, r * K, r * 0.74 * K, rock, 6440 + n, W * x < cx ? 0.6 : -0.6, -0.6, sand[1]);
      // Weights that Chuck and his fighters train with.
      for (const [x, y, z] of [[0.135, 33, 1], [0.8, 66, 1.35]]) { const X = Math.round(W * x), Y = Math.round(hy + y * K); paintShade(p, X, Y + 5 * z * K, 21 * z * K, 3 * z * K, sand[0], 0.5); p.rect(X - 16 * z * K, Y - 1 * z * K, 32 * z * K, 2 * z * K, rock[5]); for (const s of [-1, 1]) for (const [q, r] of [[12, 5.4], [15, 4]]) { const w = Math.max(2, Math.round(2.4 * z * K)); p.rect(X + s * q * z * K - w / 2, Y - r * z * K, w, r * 2 * z * K, rock[1]); p.rect(X + s * q * z * K - w / 2, Y - r * z * K, 1, r * 2 * z * K, rock[4]); } }
      const gears = [[-1, 9, gearFrames(Math.round(9 * K), 10, wood)], [1, 7, gearFrames(Math.round(7 * K), 8, inks('#2e343e', '#464e58', '#6c7478', '#949a98', '#c0c4bc'))]], turning = (ctx, t) => { for (const [s, r, pics] of gears) { const n = Math.floor(t * 5) % pics.length; ctx.drawImage(pics[s > 0 ? pics.length - 1 - n : n], Math.round(cx + s * (fw + 9 * K) - (r + 1) * K), Math.round(hy * 0.13 - r * K)); } };
      const spray = (ctx, t) => { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 26; i++) { const u = (hash(i, 1, 5) + t * (0.7 + hash(i, 2, 5) * 0.5)) % 1; ctx.globalAlpha = 0.75 * (1 - u); ctx.fillRect(Math.round(cx + (hash(i, 3, 5) - 0.5) * 2 * (fw + u * 9 * K)), Math.round(hy + 9 * K - Math.sin(u * 3.14) * (3 + hash(i, 4, 5) * 7) * K), 2, 1); } ctx.globalAlpha = 1; };
      paintBeam(p, cx - 8 * K, 0, 9 * K, cx - 30 * K, hy + 60 * K, 44 * K, ink('#fff4cc'), 0.13);
      return [p.canvas(), pouring(Math.round(cx - fw), Math.round(hy * 0.1 + 5 * K), Math.round(hy + 9 * K), Math.round(fw * 2), ['#ffffff', '#b4e0f4', '#7cc0e4', '#4a98cc'], 9), turning, spray, misting(W, hy + 2 * K, 12 * K, '#e8f6ff', 0.3, 5, 5)];
    },
    pad(px) { stonePad(px, inks('#2a2c30', '#464844', '#6c6858', '#968c70', '#bcae88', '#dccda2', '#f6ebc6'), 0.52); },
  },

  // ---------- Olivine Gym: Jasmine's hall of steel ----------
  'johto-gym5': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), cx = Math.round(W * 0.48), f = 165 * K;
      const steel = inks('#3c4656', '#5a687c', '#8090a4', '#a8b6c6', '#ccd8e2', '#e8f0f4', '#ffffff'), blue = inks('#1c3050', '#2e4c78', '#4c74a4', '#7ca4cc', '#b4d4ec'), brown = inks('#3c2e28', '#5c483c', '#806654', '#a88c74', '#ccb498'), yellow = inks('#a87818', '#e0ac30', '#ffe070', '#fff8d0'), teal = inks('#12605c', '#26988c', '#60d4c0', '#c8fcec');
      const lit = (x, y) => clamp01(1.1 - Math.hypot((x - cx) / (W * 0.55), (y - hy * 0.6) / (hy * 1.3)));
      // Walls of steel plates with round-arched niches, a statue of light in each.
      const bay = 38 * K, lamps = []; for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const l = lit(x, y), m = ((x - cx) / bay + 100.5) % 1 - 0.5, X = m * bay, top = hy * 0.42, r = 11 * K, Y = y - top, q = Y < 0 ? Math.hypot(X, Y) : Math.abs(X), floor = hy - 5 * K; let c;
        if (y < 5 * K) c = tone(steel, clamp01(0.8 - y / (5 * K) * 0.5)); else if (y > floor + 2) c = tone(steel, clamp01(0.5 + l * 0.2 - (y - floor) / (14 * K)));
        else if (q < r && y < floor) c = tone(blue, clamp01(0.2 + l * 0.2 + clamp01(1 - Math.hypot(X, y - floor + 9 * K) / (20 * K)) * 0.5 - (X > r * 0.4 ? 0 : 0.1) - (q > r - 1.6 ? 0.2 : 0)), x, y, 0.4); else if (q < r + 2.6 * K && y < floor) c = tone(steel, clamp01(0.74 + (X < 0 ? 0.2 : -0.06) - (q > r + 2 * K ? 0.3 : 0)));
        else { const row = 13 * K, j = y % row; c = tone(steel, clamp01(0.46 + l * 0.24 - (j < 1 ? 0.24 : j < 2 ? -0.14 : 0) - (Math.abs(Math.abs(m) - 0.5) * bay < 0.7 ? 0.26 : 0) + (noise(x * 0.02, y * 0.9, 5) - 0.5) * 0.12), x, y, 0.35); if (Math.hypot(Math.abs(Math.abs(X) - bay / 2) - 3 * K, j - 4 * K) < 0.8 * K) c = steel[6]; }
        p.put(x, y, c);
      }
      for (let i = -6; i <= 6; i++) { const x = Math.round(cx + i * bay), y = Math.round(hy - 5 * K); if (!i || x < -9 || x > W + 9) continue; paintColumn(p, x, y - 8 * K, y, 3 * K, steel, { lit: x < cx ? 1 : -1, base: 0.5 }); paintBall(p, x, y - 11.6 * K, 3.6 * K, i & 1 ? yellow : teal); lamps.push([x, y - 11 * K, 14 * K, ink(i & 1 ? '#ffe070' : '#60d4c0'), 0.38]); }
      // Polished tiles, and brown lattice at the sides.
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => {
        const l = lit(x, y), a = Math.abs(X), t = tileAt(X, Z, d, 0.5); if (a > 2.7) { const u = ((X * 2.4 + Z * 2.4) % 1 + 1) % 1, v = ((X * 2.4 - Z * 2.4) % 1 + 1) % 1, far = Z / d > 0.12; return far ? brown[1] : tone(brown, u < 0.2 || v < 0.2 ? 0.76 : 0.16, x, y, 0.3); }
        if (a > 2.55) return tone(steel, a > 2.64 ? 0.35 : 0.95); if (a > 1.02 && a < 1.12) return tone(blue, 0.62, x, y, 0.3);
        const streak = Math.abs(((x - cx) / W * 9 + (y - hy) * 0.012) % 1) < 0.1 ? 0.07 : 0; return tone(steel, clamp01(0.6 + (t.odd ? 0.1 : 0) + l * 0.14 + streak - (t.edge ? 0.24 : 0) + (noise(X * 5, Z * 5, 4) - 0.5) * 0.08), x, y, 0.35);
      }); paintMirror(p, hy + 3, 0.24, hy * 0.8, 1);
      // The hexagonal platform with its roof and a round mirror of steel, where Jasmine stands.
      const by = Math.round(hy + 8 * K), hex = (w, h) => [[-w, 0], [-w * 0.55, -h], [w * 0.55, -h], [w, 0], [w * 0.55, h], [-w * 0.55, h]]; for (let k = 0; k < 5 * K; k++) p.poly(hex(40 * K, 6 * K).map(([a, b]) => [cx + a, by + 4 * K - k + b]), tone(steel, 0.2 + (k / (5 * K)) * 0.4)); p.poly(hex(40 * K, 6 * K).map(([a, b]) => [cx + a, by - K + b]), steel[5]); p.poly(hex(35 * K, 5 * K).map(([a, b]) => [cx + a, by - K + b]), blue[3]); p.poly(hex(33 * K, 4.6 * K).map(([a, b]) => [cx + a, by - K + b]), steel[4]);
      for (const s of [-1, 1]) paintColumn(p, cx + s * 20 * K, hy * 0.36, by - 5 * K, 2 * K, steel, { lit: -s, base: 0.44 });
      const my = Math.round(hy * 0.68), mr = 13 * K; paintDiscUp(p, cx, my, mr, steel, blue);
      for (const s of [-1, 1]) { paintColumn(p, cx + s * 33 * K, hy * 0.34, by - K, 2.9 * K, steel, { lit: -s, base: 0.62 }); p.rect(cx + s * 33 * K - 4.4 * K, by - 3 * K, 8.8 * K, 2.4 * K, steel[5]); }
      p.poly([[cx - 42 * K, hy * 0.36], [cx - 25 * K, hy * 0.17], [cx + 25 * K, hy * 0.17], [cx + 42 * K, hy * 0.36]], steel[4]); p.poly([[cx - 25 * K, hy * 0.36], [cx - 13 * K, hy * 0.17], [cx + 13 * K, hy * 0.17], [cx + 25 * K, hy * 0.36]], steel[6]); p.rect(cx - 42 * K, hy * 0.36, 84 * K, 2.6 * K, blue[2]); p.rect(cx - 42 * K, hy * 0.36, 84 * K, 1, steel[6]); for (let k = 0; k < 6 * K; k++) p.rect(cx - (6 - k * 0.7 / K) * K, hy * 0.17 - k, (12 - (k * 1.4) / K) * K, 1, tone(steel, 0.4 + k / (12 * K)));
      const gem = (x, y, r, pal) => { for (let j = Math.floor(-r * 1.3); j <= r * 1.3; j++) for (let i = Math.floor(-r); i <= r; i++) { const q = Math.abs(i) / r + Math.abs(j) / (r * 1.3); if (q < 1) p.put(x + i, y + j, pal[q > 0.82 ? 0 : i < 0 ? (j < 0 ? 3 : 2) : j < 0 ? 2 : 1]); } }; gem(cx, Math.round(hy * 0.275), 3.4 * K, yellow);
      // White arches over the way, each with a gem: a small one far away, a big one near.
      const arch = (y, w, z, pal) => { const r = 5.2 * z, top = y - 46 * z; for (let j = Math.floor(-w * 0.42); j <= 0; j++) for (let i = Math.floor(-w - r); i <= w + r; i++) { const o = Math.hypot(i / (w + r), j / (w * 0.42)), n = Math.hypot(i / (w - r * 0.4), j / (w * 0.42 - r * 1.1)); if (o < 1 && n >= 1) p.put(cx + i, top + j, tone(steel, clamp01(0.78 - (i / w) * 0.16 - (o > 0.965 ? -0.2 : 0) - (n < 1.04 ? 0.34 : 0)), i & 3, j & 3, 0.3)); } for (const s of [-1, 1]) { const x = Math.round(cx + s * (w + r * 0.3)); paintShade(p, x + 3 * z, y, 9 * z, 2 * z, steel[0], 0.4); paintColumn(p, x, top, y, r * 0.68, steel, { lit: -s, base: 0.64 }); for (const q of [0.1, 0.55]) paintBand(p, x, top + (y - top) * q, r * 0.86, 2.4 * z, blue, -s, 0.55); paintColumn(p, x, y - 4 * z, y, r * 1.05, steel, { lit: -s, base: 0.42 }); } gem(cx, Math.round(top - w * 0.42 + r * 0.4), 5 * z, pal); lamps.push([cx, top - w * 0.42 + r * 0.4, 17 * z, pal[2], 0.4]); };
      arch(hy + 17 * K, Math.min(80 * K, W * 0.38), 1.08 * K, teal);
      for (const s of [-1, 1]) { const w = Math.max(W * 0.5, 0), x = s < 0 ? cx - W * 0.47 : cx + W * 0.51, y = hy + 34 * K, z = 1.5 * K; paintShade(p, x, y, 13 * z, 2.6 * z, steel[0], 0.45); paintColumn(p, x, -4, y, 5 * z, steel, { lit: -s, base: 0.62 }); for (const q of [0.2, 0.62]) paintBand(p, x, y * q, 5.8 * z, 3 * z, blue, -s, 0.55); paintColumn(p, x, y - 6 * z, y, 6.8 * z, steel, { lit: -s, base: 0.44 }); gem(Math.round(x), Math.round(y * 0.42), 3.4 * z, s < 0 ? yellow : teal); }
      const shine = (ctx, t) => { const u = (t * 0.16) % 1.7; if (u > 1) return; ctx.globalAlpha = Math.sin(u * 3.14) * 0.34; ctx.fillStyle = '#ffffff'; for (let k = Math.floor(-mr * 0.74); k < mr * 0.74; k++) { const h = Math.sqrt((mr * 0.74) ** 2 - k * k), a = Math.max(-h, (u * 2.6 - 1.3) * mr - k * 0.6 - 3 * K), b = Math.min(h, a + 5 * K); if (b > a) ctx.fillRect(Math.round(cx + a), my + k, Math.round(b - a), 1); } ctx.globalAlpha = 1; };
      return [p.canvas(), glowing(lamps, 0.8), shine, twinkling([[cx - 33 * K, hy * 0.4], [cx + 60 * K, hy * 0.5], [cx - 70 * K, hy * 0.62], [cx + 24 * K, hy * 0.2], [cx - 40 * K, hy + 44 * K], [cx + 52 * K, hy + 78 * K]], '#ffffff'), floating(16, W * 0.1, hy * 0.4, W * 0.8, H * 0.5, ['#ffffff', '#d8ecf8'], 0.04, 6)];
    },
    pad(px) {
      const steel = inks('#5a687c', '#8090a4', '#a8b6c6', '#ccd8e2', '#e8f0f4', '#ffffff'), blue = inks('#1c3050', '#2e4c78', '#4c74a4', '#7ca4cc', '#b4d4ec');
      rimPad(px, steel, (u, v, r, x, y) => { const a = Math.atan2(v, u), h = Math.cos(((a + 6.8068) % 1.0472) - 0.5236) * r; if (r > 0.74) return tone(steel, clamp01((Math.abs(((a / 0.5236) % 1 + 1) % 1 - 0.5) > 0.47 ? 0.2 : 0.66) - u * 0.14 + (Math.hypot((((a / 0.5236) % 1 + 1) % 1 - 0.5) * 0.5, r - 0.83) < 0.03 ? 0.4 : 0)), x, y, 0.3); if (r > 0.7) return blue[1]; if (h < 0.4) return h > 0.35 ? blue[1] : h > 0.31 ? steel[5] : tone(blue, clamp01(0.62 - (u + v) * 0.6), x, y, 0.3); return tone(steel, clamp01(0.74 - (u + v) * 0.12 + (noise(x * 0.03, y * 1.5, 5) - 0.5) * 0.24), x, y, 0.35); }, (u, k) => tone(steel, clamp01(0.46 - u * 0.3 - k * 0.3 + (k < 0.15 ? 0.3 : 0))), { shadow: 0.34 });
    },
  },

  // ---------- Mahogany Gym: Pryce's sliding ice ----------
  'johto-gym6': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(6601), cx = Math.round(W * 0.48), f = 165 * K;
      const ice = inks('#1a6ca4', '#2e94c4', '#54bcdc', '#88dcec', '#baf0f6', '#e2fbfb', '#ffffff'), deep = inks('#0e4478', '#1a649c', '#2c88bc', '#4cacd4', '#80d0e8'), gold = inks('#8a5c14', '#c48c24', '#f0c040', '#ffe88c', '#fffbdc'), pine = inks('#0c3434', '#14504a', '#20705c', '#3a9470', '#78c090');
      const lit = (x, y) => clamp01(1.15 - Math.hypot((x - cx) / (W * 0.56), (y - hy * 0.7) / (hy * 1.4)));
      // Walls of big frosted blocks, with snow lying on the ledge.
      const bw = 34 * K, bh = 17 * K, ledge = hy * 0.34; for (let y = 0; y < hy + 10 * K; y++) for (let x = 0; x < W; x++) {
        const row = Math.floor(y / bh), X = (x - cx) / bw + (row & 1) * 0.5 + 60, m = X % 1, q = y % bh, l = lit(x, y), edge = Math.min(m * bw, (1 - m) * bw, q, bh - q), frost = clamp01(1 - edge / (5 * K)) * (0.22 + noise(x * 0.2, y * 0.2, 5) * 0.4), sheen = Math.abs((x * 0.7 + y + hash(Math.floor(X), row, 3) * 60) % (30 * K) - 9 * K) < 2.4 * K ? 0.13 : 0;
        p.put(x, y, tone(ice, clamp01(edge < 1 ? 0.2 : 0.2 + l * 0.32 + (hash(Math.floor(X), row, 4) - 0.5) * 0.14 + frost + sheen - (y < ledge ? 0.12 : 0)), x, y, 0.4));
      }
      // Pillars of clear ice, and icicles from the ceiling.
      for (let x = 0; x < W; x++) { const h = (4 + noise(x * 0.09, 1, 5) * 6 + noise(x * 0.35, 3, 5) * 3) * K; for (let y = 0; y < h; y++) p.put(x, y, tone(ice, clamp01(1 - (y / h) ** 4 * 0.42))); }
      for (let i = 0; i < 22; i++) paintSpike(p, W * (i + roll(0.1, 0.9)) / 22, 5 * K, roll(1.6, 4) * K, roll(8, 26) * K, ice, 1, 0.56);
      const post = (x, y, z, n) => { paintShade(p, x, y, 13 * z, 2.8 * z, deep[0], 0.4); paintColumn(p, x, -3, y, 6 * z, ice, { lit: x < cx ? 1 : -1, base: 0.5 }); for (let k = 0; k < 9 * z; k++) { const w = (6 + (1 - k / (9 * z)) ** 2 * 5) * z; for (let i = Math.floor(-w); i < w; i++) if (noise(i * 0.3, k * 0.3, n) > (k / (9 * z)) * 0.7) p.put(x + i, y - k, tone(ice, clamp01(0.95 - Math.max(0, i / w) * 0.3))); } };
      // Behind Pryce a golden door on steps of ice.
      const dw = 15 * K, dt = Math.round(hy * 0.4), db = Math.round(hy - 5 * K); paintGlow(p, cx, hy * 0.62, 60 * K, 46 * K, ink('#fff4c4'), 0.5);
      for (let y = Math.round(dt - 12 * K); y < db; y++) for (let i = Math.floor(-dw - 5 * K); i < dw + 5 * K; i++) { const Y = y - dt, q = Y < 0 ? Math.hypot(i / (dw + 5 * K), Y / (12 * K)) * (dw + 5 * K) : Math.abs(i); if (q > dw + 5 * K) continue; if (q > dw) { p.put(cx + i, y, tone(ice, clamp01(0.96 - (q - dw) / (5 * K) * 0.36 - (i > 0 ? 0.1 : 0)))); continue; } const m = Math.abs(i) / dw, panel = Math.abs(m - 0.52) < 0.34 && ((y - dt + 90 * K) % (13 * K)) > 2.4 * K; p.put(cx + i, y, tone(gold, clamp01((Math.abs(i) < 0.8 ? 0.05 : panel ? 0.44 : 0.7) - (i / dw) * 0.16 + (panel && m < 0.24 ? 0.24 : 0)), i & 3, y & 3, 0.3)); }
      for (let n = 0; n < 4; n++) paintBox(p, cx - (22 + n * 7) * K, hy - 2 * K + n * 3.4 * K, (44 + n * 14) * K, 2.6 * K, 1.6 * K, ice, (u, v) => (v > 0.75 ? 0.98 : 0.56 - u * 0.12));
      // The ice to slide on, with long scratches and things frozen far below.
      paintGround(p, hy + 9 * K, cx, f, (x, y, X, Z, d) => {
        const l = lit(x, y), t = tileAt(X, Z, d, 1.05), crack = Math.abs(fbm(X * 1.5 + 5, Z * 1.5, 8) - 0.5) < 0.006 + 0.0016 * (Z / d) * 20 ? 0.26 : 0, sk = Math.abs(((X * 0.8 + Z * 0.62 + noise(X, Z, 3) * 0.3) % 1.3 + 1.3) % 1.3 - 0.4) < 0.045 ? 0.15 : 0, snow = Math.abs(X) > 2.5 + noise(Z * 1.4, X > 0 ? 3 : 7, 5) * 0.9;
        if (snow) return tone(ice, clamp01(0.83 + (fbm(X * 3, Z * 3, 5) - 0.5) * 0.5), x, y, 0.4); return tone(ice, clamp01(0.3 + l * 0.2 + (fbm(X * 0.9, Z * 0.9, 6) - 0.5) * 0.4 + crack + sk + (t.edge ? 0.2 : t.odd ? 0.04 : 0)), x, y, 0.45);
      }); paintMirror(p, hy + 9 * K, 0.34, hy * 0.9, 2);
      // Blocks of ice stop those who slide.
      const cube = (x, y, w, n) => { x = Math.round(x); y = Math.round(y); w = Math.round(w); const h = Math.round(w * 0.78), dp = Math.round(w * 0.32), sk = Math.round(w * 0.2) * (x + w / 2 < cx ? 1 : -1); paintShade(p, x + w / 2, y + 1, w * 0.72, w * 0.14, deep[0], 0.42); if (sk > 0) p.poly([[x + w, y], [x + w + sk, y - dp], [x + w + sk, y - dp - h], [x + w, y - h]], ice[1]); else p.poly([[x, y], [x + sk, y - dp], [x + sk, y - dp - h], [x, y - h]], ice[1]); for (let k = 0; k < dp; k++) p.rect(x + (sk * k) / dp, y - h - k, w, 1, tone(ice, 0.97 - (k / dp) * 0.1)); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const e = Math.min(i, w - 1 - i, j, h - 1 - j), g = Math.abs((i + j * 0.8) / w - 0.72) < 0.07 || Math.abs((i + j * 0.8) / w - 0.92) < 0.03; p.put(x + i, y - 1 - j, tone(ice, clamp01(e < 1 ? 0.92 : 0.34 + (j / h) * 0.24 + (g ? 0.32 : 0) + (noise(i * 0.12, j * 0.12, n) - 0.5) * 0.24), i & 3, j & 3, 0.3)); } };
      const tree = (x, y, z, n) => { x = Math.round(x); y = Math.round(y); paintShade(p, x, y, 11 * z, 2.4 * z, deep[0], 0.36); paintPine(p, x, y, 36 * z, pine, inks('#2c1e1c', '#4c3428', '#74543c'), 660 + n, ice.slice(3)); };
      post(W * 0.5 - Math.min(W * 0.33, 96 * K) - W * 0.02, hy + 4 * K, 0.85 * K, 3); post(W * 0.5 + Math.min(W * 0.33, 96 * K) - W * 0.02, hy + 4 * K, 0.85 * K, 4);
      for (const [x, y, z, n] of [[0.16, 9, 0.9, 1], [0.12, 11, 1, 2], [0.81, 9, 0.9, 3], [0.86, 11, 1.05, 4], [0.05, 20, 1.35, 5], [0.945, 19, 1.3, 6], [0.0, 44, 1.8, 7], [0.99, 72, 1.7, 8]]) tree(W * x, hy + y * K, z * K, n);
      for (const [x, y, w, n] of [[0.27, 17, 13, 1], [0.31, 19, 14, 2], [0.635, 14, 12, 3], [0.13, 34, 21, 4], [0.11, 64, 28, 5]]) cube(W * x, hy + y * K, w * K, n);
      post(W * 0.012, hy + 27 * K, 1.45 * K, 5); post(W * 0.985, hy + 30 * K, 1.45 * K, 6);
      paintBeam(p, cx - 10 * K, 0, 12 * K, cx - 40 * K, hy + 70 * K, 50 * K, ink('#ffffff'), 0.14);
      return [p.canvas(), twinkling([[0.3, 0.3], [0.62, 0.52], [0.76, 0.24], [0.2, 0.6], [0.46, 1.5], [0.32, 1.9], [0.6, 2.1], [0.9, 1.3]].map(([a, b]) => [W * a, hy * b]), '#ffffff'), misting(W, hy, 24 * K, '#ffffff', 0.32, 4, 5), falling(34, W, H, ['#ffffff', '#e2fbfb'], -5, 9, 31)];
    },
    pad(px) {
      const ice = inks('#1a6ca4', '#2e94c4', '#54bcdc', '#88dcec', '#baf0f6', '#e2fbfb', '#ffffff');
      rimPad(px, ice.slice(2), (u, v, r, x, y) => { const a = Math.atan2(v, u), k = Math.abs(((a / 1.0472 + 9.5) % 1) - 0.5) * 1.0472 * r, along = r, arm = r < 0.62 && (k < 0.03 || [0.26, 0.42].some((q) => Math.abs(along - k * 1.1 - q) < 0.028 && k < 0.15)); if (arm) return ice[6]; if (r > 0.8 + noise(x * 0.14, y * 0.3, 5) * 0.14) return tone(ice, clamp01(0.9 + (noise(x * 0.3, y * 0.6, 3) - 0.5) * 0.3)); return tone(ice, clamp01(0.42 - (u + v) * 0.1 + (fbm(x * 0.05, y * 0.12, 4) - 0.5) * 0.4 + (Math.abs((u * 2.2 + v * 1.4 + 9) % 1 - 0.3) < 0.05 ? 0.16 : 0)), x, y, 0.4); }, (u, k, x) => tone(ice, clamp01(0.5 - k * 0.36 - u * 0.2 + (x % 17 < 1 ? 0.24 : 0))), { shadow: 0.3 });
    },
  },

  // ---------- Blackthorn Gym: Clair's hall over the lava ----------
  'johto-gym7': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(6701), cx = Math.round(W * 0.48), f = 165 * K;
      const wall = inks('#120e16', '#1e1822', '#2e2630', '#443840', '#5e4e52', '#7e6a68'), stone = inks('#241e20', '#3c3432', '#5c5048', '#7e6f60', '#a2917c', '#c6b49a', '#e6d8bc'), lava = inks('#7a1408', '#b42c0a', '#e4540e', '#fb8a1e', '#ffc040', '#fff0a0'), blue = inks('#141e4c', '#243680', '#3c58b8', '#6488e4', '#a4c0fc', '#e4eeff');
      const base = Math.round(hy + 5 * K), river = (y) => { const d = y - hy; return [cx - (30 * K + d * 1.0) + Math.sin(d * 0.07 / K) * 3 * K, cx + (30 * K + d * 1.0) + Math.sin(d * 0.06 / K + 1) * 3 * K]; };
      const heat = (x, y) => clamp01(1 - Math.hypot((x - cx) / (W * 0.42), (y - hy - 4 * K) / (hy * 0.95)));
      // Dark walls with pointed arches, lit from below.
      paintRockWall(p, 0, base + 1, 18 * K, wall, 67, (x, y) => 0.2 + heat(x, y) * 0.44);
      for (let i = -4; i <= 4; i++) { if (!i) continue; const x = Math.round(cx + i * 45 * K); if (x < -20 || x > W + 20) continue; paintColumn(p, x, -2, base, 5.4 * K, stone, { lit: x < cx ? 1 : -1, base: 0.26, grain: 0.3, seed: i + 9 }); for (const q of [0.24, 0.94]) paintBand(p, x, base * q, 7 * K, 4 * K, stone, x < cx ? 1 : -1, 0.36); }
      for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) { const h = heat(x, y); if (h > 0.05) p.tint(x, y, lava[2], h * h * 0.3); }
      // The shrine: a dragon of blue stone between banners.
      const sy = base - 2 * K; paintGlow(p, cx, hy * 0.52, 54 * K, 46 * K, blue[3], 0.42);
      for (const s of [-1, 1]) { const bx = cx + s * 31 * K; for (let k = 0; k < 40 * K; k++) for (let i = Math.floor(-5.6 * K); i < 5.6 * K; i++) { const t = k / (40 * K); if (k > 34 * K && Math.abs(i) < (k - 34 * K) * 0.9) continue; const e = 5.6 * K - Math.abs(i); p.put(bx + i, hy * 0.2 + k, e < 1.3 * K ? ink('#e8b848') : Math.abs(i) / (3 * K) + Math.abs(k - 17 * K) / (6 * K) < 1 ? ink('#ffe08c') : tone(blue, clamp01(0.42 - t * 0.14 + Math.sin(i * 0.8 / K) * 0.12))); } }
      for (let n = 0; n < 3; n++) paintBox(p, cx - (17 + n * 5) * K, sy - 9 * K + n * 4 * K, (34 + n * 10) * K, 4 * K, 1.8 * K, stone, (u, v) => (v > 0.8 ? 0.95 : 0.52 - u * 0.2));
      dragonStatue(p, cx, Math.round(sy - 10 * K), 1.02 * K, blue);
      // Lava between two banks of old flagstones.
      const heatAt = (X, Z, x, y) => fbm(X * 1.7 + 3, Z * 1.5, 7);
      paintGround(p, base, cx, f, (x, y, X, Z, d) => {
        const [a, b] = river(y), e = Math.min(x - a, b - x); if (e > 0) { const h = heatAt(X, Z), crust = h > 0.56 && e > 5; return crust ? tone(inks('#3a1410', '#5c1e12', '#8c2c10'), clamp01(0.3 + (0.62 - h) * 6), x, y, 0.4) : tone(lava, clamp01(0.8 - Math.abs(h - 0.48) * 3.4 + (e < 3 ? 0.2 : 0) + (noise(X * 6, Z * 6, 4) - 0.5) * 0.22), x, y, 0.4); }
        const glow = clamp01(1 + e / (44 * K)), t = tileAt(X + 0.2, Z, d, 0.55), g = hash(t.i ?? Math.floor(X / 0.55), t.j ?? Math.floor(Z / 0.55), 5), c = tone(stone, clamp01(0.36 + (g - 0.5) * 0.2 + glow * 0.16 - (t.edge ? 0.28 : 0) + (fbm(X * 5, Z * 5, 4) - 0.5) * 0.3), x, y, 0.45); return e > -2.4 * K ? stone[e > -1.2 * K ? 1 : 5] : mixInk(c, lava[2], glow * 0.2);
      });
      // Spikes along the banks.
      for (let d = 8 * K; d < H - hy; d *= 1.32) for (const s of [0, 1]) { const y = Math.round(hy + d), z = 0.45 * K + d / 115, x = Math.round(river(y)[s] + (s ? 4 : -4) * z); if (x < -9 || x > W + 9) continue; for (let k = 0; k < 13 * z; k++) { const w = 2.7 * z * (1 - k / (13 * z)); for (let i = Math.floor(-w); i <= w; i++) p.put(x + i, y - k, tone(stone, clamp01(0.6 + (s ? -1 : 1) * (i / (w + 1)) * 0.36 - (k < 2 ? 0.2 : 0)))); } }
      // Stones float over the lava, with the dragon sign: on them you cross.
      const slabs = (H > W ? [[-24, 21, 17, 1], [30, 118, 30, 2]] : [[0, 21, 21, 1], [-26, 46, 30, 2]]).map(([x, y, r, n]) => { const R = Math.round(r * K), g = new Pix(R * 2 + 2, R * 1.3 + 2), gx = R + 1, gy = Math.round(R * 0.36); for (let k = 0; k < R * 0.75; k++) { const w = R * (1 - (k / (R * 0.75)) ** 1.6 * 0.75); for (let i = Math.floor(-w); i < w; i++) { const e = Math.sqrt(Math.max(0, 1 - (i / R) ** 2)) * R * 0.33; g.put(gx + i, gy + e * (1 - k / R) + k * 0.8, tone(stone, clamp01(0.32 - (i / w) * 0.18 + (k / R) * 0.1 + (hash(i >> 2, k >> 2, n) - 0.5) * 0.24))); } } for (let j = Math.floor(-R * 0.33); j <= R * 0.33; j++) for (let i = -R; i <= R; i++) { const u = i / R, v = j / (R * 0.33), q = Math.hypot(u, v); if (q < 1) g.put(gx + i, gy + j, q > 0.88 ? stone[6] : q > 0.8 ? stone[2] : dragonMark(u, v) ? blue[3] : tone(stone, clamp01(0.62 - u * 0.12 + (noise(i * 0.2, j * 0.4, n) - 0.5) * 0.3), i & 3, j & 3, 0.3)); } return [g.canvas(), Math.round(cx + x * K - gx), Math.round(hy + y * K - gy), n]; });
      const riding = (ctx, t) => slabs.forEach(([pic, x, y, n]) => ctx.drawImage(pic, x + Math.round(Math.sin(t * 0.3 + n * 2) * 5 * K), y + Math.round(Math.sin(t * 0.8 + n) * 1.4)));
      const bubbles = (ctx, t) => { for (let i = 0; i < 9; i++) { const u = (t * 0.4 + hash(i, 1, 6)) % 1, n = Math.floor(t * 0.4 + hash(i, 1, 6)), y = Math.round(hy + (14 + hash(i, n, 7) * 82) * K), [a, b] = river(y), x = Math.round(a + (b - a) * (0.12 + hash(i, n, 8) * 0.76)), r = Math.round(u * 3 * (0.6 + (y - hy) / (80 * K))); if (y > H - 2) continue; ctx.globalAlpha = 0.8 * Math.sin(u * 3.14); ctx.fillStyle = '#ffc040'; ctx.fillRect(x - r - 1, y, r * 2 + 2, 1); ctx.fillStyle = '#fff0a0'; ctx.fillRect(x - r, y - r, r * 2, Math.max(1, r)); } ctx.globalAlpha = 1; };
      const fires = [], lights = []; for (const s of [-1, 1]) for (const [d, y, z] of [[62, 6, 0.8], [118, 26, 1.35]]) { const x = Math.round(cx + s * Math.min(d * K, W * (d > 100 ? 0.45 : 0.36))), Y = Math.round(hy + y * K); paintShade(p, x, Y, 9 * z * K, 2 * z * K, stone[0], 0.5); paintColumn(p, x, Y - 14 * z * K, Y, 2.6 * z * K, stone, { lit: -s, base: 0.42 }); for (let k = 0; k < 5 * z * K; k++) { const w = (3 + k / (z * K)) * z * K; for (let i = Math.floor(-w); i < w; i++) p.put(x + i, Y - 14 * z * K - k, tone(stone, clamp01(0.55 + (s * -i) / w * 0.24 + (k > 4 * z * K ? 0.3 : 0)))); } fires.push([x, Math.round(Y - 19 * z * K), Math.max(2, Math.round(4 * z * K))]); lights.push([x, Y - 24 * z * K, 34 * z * K, blue[3], 0.5]); }
      return [p.canvas(), glowing([[cx, base + 14 * K, 90 * K, lava[3], 0.24]], 1), bubbles, riding, flames(fires, ['#e4eeff', '#a4c0fc', '#6488e4', '#3c58b8', '#243680']), glowing(lights, 1.2), floating(30, cx - W * 0.4, hy * 0.4, W * 0.8, H * 0.6, ['#ffc040', '#fb8a1e'], 0.09, 5)];
    },
    pad(px) {
      const stone = inks('#3c3432', '#5c5048', '#7e6f60', '#a2917c', '#c6b49a', '#e6d8bc'), blue = inks('#141e4c', '#243680', '#3c58b8', '#6488e4', '#a4c0fc');
      rimPad(px, stone, (u, v, r, x, y) => { if (r > 0.74) { const m = ((Math.atan2(v, u) / 0.314) % 1 + 1) % 1; return tone(stone, clamp01((m < 0.06 ? 0.1 : 0.56) - u * 0.12 + (noise(x * 0.2, y * 0.5, 4) - 0.5) * 0.3), x, y, 0.35); } if (r > 0.69) return blue[2]; if (dragonMark(u / 0.72, v / 0.72)) return tone(blue, clamp01(0.66 - v * 0.3)); return tone(stone, clamp01(0.42 - (u + v) * 0.06 + (fbm(x * 0.1, y * 0.24, 5) - 0.5) * 0.4), x, y, 0.4); }, (u, k, x) => tone(stone, clamp01(0.34 - k * 0.24 - u * 0.18 - (x % 15 < 1 ? 0.2 : 0))), { shadow: 0.4 });
    },
  },
});
// A short trunk that spreads at its foot.
function paintTrunk0(px, x, base, w, h, pal) {
  for (let k = 0; k < h; k++) { const t = k / h, r = w * (0.7 + (1 - t) ** 4 * 0.9 + t ** 3 * 0.4); for (let i = Math.floor(-r); i < r; i++) px.put(x + i, base - k, tone(pal, clamp01(0.5 - (i / r) * 0.32 + (noise((x + i) * 0.4, k * 0.06, 5) - 0.5) * 0.6), i & 3, k & 3, 0.3)); }
}
// A round mirror of steel, standing.
function paintDiscUp(px, cx, cy, r, steel, blue) {
  for (let j = Math.floor(-r); j <= r; j++) for (let i = Math.floor(-r); i <= r; i++) { const q = Math.hypot(i, j) / r; if (q < 1) px.put(cx + i, cy + j, q > 0.8 ? tone(steel, clamp01(0.62 - ((i + j) / r) * 0.34)) : q > 0.74 ? blue[0] : tone(blue, clamp01(0.6 - ((i + j) / r) * 0.32 + (Math.abs((i + j) / r + 0.35) < 0.11 ? 0.3 : 0)), i & 3, j & 3, 0.3)); }
}
// The dragon of the Blackthorn Gym as a flat sign, in a circle of 1 around the middle.
function dragonMark(u, v) {
  const a = Math.abs(u), wing = v > -0.42 + (a - 0.55) ** 2 * 1.6 && v < 0.02 + Math.abs(((a * 5.2) % 1) - 0.5) * 0.34 + (0.62 - a) * 0.16 && a > 0.1 && a < 0.64, body = a < 0.13 - Math.max(0, v) * 0.14 && v > -0.3 && v < 0.62, head = a < 0.11 && v > -0.6 && v < -0.24, horn = a > 0.05 && a < 0.2 && Math.abs(v + 0.6 + (a - 0.05) * 0.9) < 0.07;
  return wing || body || head || horn;
}
// A sitting dragon with raised wings, z = 1 is about 42 pixels high. (x, y) is the middle of its foot.
function dragonStatue(px, x, y, z, pal) {
  const c = (v) => tone(pal, clamp01(v)), at = (list, s = 1) => list.map(([a, b]) => [x + s * a * z, y - b * z]);
  for (const s of [-1, 1]) {
    px.poly(at([[4, 20], [12, 37], [25, 41], [22, 31], [20, 22], [16, 25], [13, 16], [9, 19], [5, 12]], s), c(s < 0 ? 0.5 : 0.3));
    for (const [a, b] of [[24, 40], [20, 23], [13, 17]]) px.line(x + s * 11 * z, y - 35 * z, x + s * a * z, y - b * z, c(s < 0 ? 0.86 : 0.6));
    px.line(x + s * 4 * z, y - 20 * z, x + s * 12 * z, y - 37 * z, c(0.9)); px.line(x + s * 12 * z, y - 37 * z, x + s * 25 * z, y - 41 * z, c(0.9));
  }
  for (let k = 0; k < 24 * z; k++) { const t = k / (24 * z), w = (7.6 - t * 3.6 + Math.sin(t * 3.14) * 1.6) * z; for (let i = Math.floor(-w); i < w; i++) px.put(x + i, y - k, c(Math.abs(i) < w * 0.45 ? 0.74 - (Math.floor(k / (2.4 * z)) & 1) * 0.12 : 0.5 - (i / w) * 0.24)); }
  for (const s of [-1, 1]) { px.poly(at([[4, 0], [12, 0], [11, 4], [9, 9], [5, 9]], s), c(s < 0 ? 0.68 : 0.36)); px.poly(at([[4.6, 18], [8, 14], [7, 9], [5, 10], [5.6, 13]], s), c(s < 0 ? 0.78 : 0.4)); }
  for (let k = 0; k < 9 * z; k++) { const w = (3.4 + Math.sin((k / (9 * z)) * 3.14) * 1.6) * z; for (let i = Math.floor(-w); i < w; i++) px.put(x + i, y - 23 * z - k, c(0.64 - (i / w) * 0.24)); }
  px.poly(at([[-3, 27], [3, 27], [2.2, 22.6], [-2.2, 22.6]]), c(0.86)); for (const s of [-1, 1]) { px.poly(at([[2, 31], [4.6, 30], [8, 39]], s), c(s < 0 ? 0.98 : 0.74)); px.rect(x + s * 2.4 * z - 0.6 * z, y - 29 * z, Math.max(1, 1.3 * z), Math.max(1, 1.2 * z), ink('#ffe08c')); }
}
