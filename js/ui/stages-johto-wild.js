// The battle stages of the places in Johto (see stages.js for how a stage works). They follow the pictures HeartGold and
// SoulSilver show when you enter a place.

// ---------- Tools for Johto's stages ----------
// Rolling hills from top(x) down to base, lit from the left.
function paintHills(px, base, top, pal, seed, rough = 0.5) {
  for (let x = 0; x < px.w; x++) {
    const y0 = top(x), slope = top(x + 2) - top(x - 2);
    for (let y = Math.floor(y0); y < base; y++) {
      const v = 0.62 - slope * 0.11 - ((y - y0) / (base - y0 + 8)) * 0.32 + (fbm(x * 0.05, y * 0.13, seed) - 0.5) * rough;
      px.put(x, y, y - y0 < 1 ? pal[pal.length - 1] : tone(pal, clamp01(v), x, y, 0.5));
    }
  }
}
// A pine: skirts of needles from the bottom up. snow: a palette for what lies on them.
function paintPine(px, x, base, h, pal, bark, seed, snow = null) {
  const n = Math.max(4, Math.round(h / 9)), tw = Math.max(1, h * 0.04);
  for (let k = 0; k < h * 0.2; k++) for (let i = Math.floor(-tw); i < tw; i++) px.put(x + i, base - k, tone(bark, 0.6 - (i / tw) * 0.35));
  for (let i = 0; i < n; i++) {
    const t = i / n, yb = base - h * (0.09 + t * 0.78), lh = (h / n) * 1.75, w = h * 0.27 * (1 - t * 0.8);
    for (let k = 0; k < lh; k++) {
      const u = k / lh, half = w * u ** 0.8 + 0.5;
      for (let q = Math.floor(x - half); q <= x + half; q++) {
        const s = (q + 0.5 - x) / (half + 0.5), rag = noise(q * 0.7, i * 7, seed) * lh * 0.34;
        if (k > lh - rag * (0.4 + Math.abs(s))) continue;
        let v = 0.5 - s * 0.3 - u * 0.12 + (hash(q, (yb - lh + k) >> 1, seed) - 0.5) * 0.34;
        if (k > lh - rag * 0.6 - 2) v = 0.1;
        const white = snow && s < 0.45 && noise(q * 0.35, i * 5 + k * 0.12, seed + 3) > 0.42 && u > 0.12 && u < 0.86;
        px.put(q, yb - lh + k, white ? tone(snow, clamp01(0.85 - s * 0.5 - u * 0.2)) : tone(pal, clamp01(v), q, k, 0.3));
      }
    }
  }
}
// One long crystal standing on y. Returns its tip.
function paintShard(px, x, y, h, w, lean, pal) {
  const tip = [x + lean, y - h], a = [x - w + lean * 0.6, y - h * 0.72], b = [x + w + lean * 0.6, y - h * 0.66], m = [x + w * 0.1 + lean * 0.6, y - h * 0.6], top = pal[pal.length - 1];
  px.poly([a, tip, m, [x + w * 0.1, y], [x - w, y]], (q, r) => tone(pal, clamp01(0.94 - ((y - r) / h) * 0.16)));
  px.poly([m, tip, b, [x + w, y], [x + w * 0.1, y]], (q, r) => tone(pal, clamp01(0.5 - ((y - r) / h) * 0.12)));
  px.line(tip[0], tip[1], m[0], m[1], top); px.line(m[0], m[1], x + w * 0.1, y, pal[pal.length - 2]);
  return tip;
}
// Meadow and road below the horizon. road: see roadAt. blocked(x, y): 'nothing painted here'.
function paintMeadow(px, { W, hy, H, K }, road, grass, sand, seed, blocked = () => false) {
  paintGround(px, hy + 2, W * 0.5, 165 * K, (x, y, X, Z, d) => {
    if (blocked(x, y)) return 0;
    const [c, half] = road(y), l = c - half + roadEdge(y, hy, 1), r = c + half + roadEdge(y, hy, 2), hazy = Math.max(0, 1 - (y - hy) / (H * 0.12)) * 0.32;
    if (x > l && x < r) {
      let v = 0.44 + (fbm(X * 3.2, Z * 3.2, seed) - 0.5) * 0.6 + hazy;
      if (x - l < 1.2) v = 0.02; else if (Math.min(x - l, r - x) < 2.5 + d * 0.035) v -= 0.2;
      if (d > 14 && hash(Math.floor(x / 2), y, 3) > 0.994) v = 0.05;
      return tone(sand, clamp01(v), x, y, 0.5);
    }
    return tone(grass, clamp01(0.36 + (fbm(X * 2.2 + seed, Z * 1.7, 2) - 0.5) * 1.05 + hazy + (d > 10 && hash(x, y >> 1, 12) > 0.93 ? 0.22 : 0)), x, y, 0.5);
  });
}
// Tufts all over a meadow, with flowers in groups. taken(x, y, margin): is something else there?
function plantMeadow(px, { W, H, hy, K }, taken, tufts, petals, seed, dense = 0.006) {
  const roll = dice(seed);
  for (let i = 0; i < W * H * dense; i++) {
    const x = roll(0, W), t = roll() ** 1.4, y = hy + 8 * K + t * (H - hy), g = hash(Math.floor(x / 26), Math.floor(y / 13), seed), lean = roll(-1, 1);
    if (y >= H || taken(x, y, 3)) continue;
    if (petals && g > 0.74 && t > 0.08) {
      const c = petals[Math.floor(g * 97) % petals.length];
      px.put(x, y + 1, tufts[0]); px.put(x, y, c[2]); px.put(x - 1, y, c[1]); px.put(x + 1, y, c[1]); px.put(x, y - 1, c[1]);
      if (t > 0.4) { px.put(x, y + 1, c[0]); px.put(x, y + 2, tufts[0]); px.put(x + 1, y + 3, tufts[1]); }
    } else paintTuft(px, x, y, 2 + t * 4 * K, 3, tufts, i, lean);
  }
}
const onRoad = (road) => (x, y, m) => { const [c, half] = road(y); return Math.abs(x - c) < half + m; };
const inOval = (x, y, cx, cy, rx, ry) => Math.hypot((x - cx) / rx, (y - cy) / ry);
// A row of clouds on a layer of its own that drifts by.
function cloudBank(W, h, n, at, size, pal, seed, speed, long = 1.5) {
  const g = new Pix(W * long, h), roll = dice(seed);
  for (let i = 0; i < n; i++) paintCloud(g, (i + 0.4) * (g.w / n), h * (at[0] + roll(0, at[1])), size * roll(0.7, 1.3), pal, seed + i);
  return drifting(g, speed);
}
// Rings that grow on water where drops or fish touch it: [x, y, size].
function rippling(spots, color, speed = 0.5) {
  return (ctx, t) => {
    ctx.fillStyle = color;
    spots.forEach(([x, y, r], i) => {
      const u = (t * speed + hash(i, 3, 8)) % 1, a = Math.max(1, Math.round(r * u)), b = Math.max(1, Math.round(a * 0.3));
      ctx.globalAlpha = (1 - u) * 0.6; x = Math.round(x); y = Math.round(y);
      ctx.fillRect(x - Math.round(a * 0.5), y - b, a, 1); ctx.fillRect(x - Math.round(a * 0.5), y + b, a, 1);
      ctx.fillRect(x - a, y - Math.floor(b * 0.5), Math.max(1, Math.round(a * 0.3)), 1); ctx.fillRect(x + a - Math.round(a * 0.3), y - Math.floor(b * 0.5), Math.max(1, Math.round(a * 0.3)), 1);
    });
    ctx.globalAlpha = 1;
  };
}
// An Unown sign: an eye with strokes around it. s: its size in pixels, dark and light: the colors of the groove and its edge.
const UNOWN_SIGNS = [
  [[-2, 2, -4, 6], [2, 2, 4, 6], [0, -3, 0, -6]], [[0, 3, 0, 7], [-4, 7, 4, 7]], [[0, -3, 0, -7], [-3, -7, 3, -7], [0, 3, 0, 7], [-3, 7, 3, 7]],
  [[-3, -2, -6, -6], [3, -2, 6, -6], [-3, 2, -6, 6], [3, 2, 6, 6]], [[-3, 0, -6, 0], [-6, 0, -6, 6], [3, 0, 6, 0], [6, 0, 6, 6]],
  [[3, -1, 6, -4], [-3, 1, -6, 4], [-6, 4, -3, 7]], [[-3, 0, -7, 0], [3, 0, 7, 0], [0, 3, 0, 7]], [[0, -3, 0, -7], [0, -7, 5, -7], [0, 3, 0, 5]],
];
function paintUnown(px, x, y, s, kind, dark, light) {
  const u = s / 14, wide = Math.max(1, Math.round(u * 1.7));
  const draw = (o, c) => {
    for (const [a, b, e, f] of UNOWN_SIGNS[kind % UNOWN_SIGNS.length]) for (let i = 0; i < wide; i++) px.line(x + a * u + i + o, y + b * u + o, x + e * u + i + o, y + f * u + o, c);
    for (let j = Math.floor(-3.4 * u); j <= 3.4 * u; j++) for (let i = Math.floor(-3.4 * u); i <= 3.4 * u; i++) { const r = Math.hypot(i, j) / u; if (r < 3.5 && (r > 2 || r < 0.9)) px.put(x + i + o, y + j + o, c); }
  };
  draw(1, light); draw(0, dark);
}

Object.assign(STAGES, {
  // ---------- Route 29: a country road below New Bark Town's windmills ----------
  route29: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), roll = dice(4001), p = new Pix(W, H);
      paintSky(sky, hy + 3, inks('#4796e0', '#5faaea', '#7dbff0', '#a0d3f5', '#c5e5f5', '#e6f1e4', '#fdf2c8', '#ffe9ac'));
      const pale = inks('#c8d8ec', '#e2e8ee', '#f8f2e2', '#fffbee', '#ffffff');
      paintHills(p, hy + 3, (x) => hy - 9 * K - noise(x * 0.012, 3, 5) * 21 * K, inks('#7fa9c4', '#93bccb', '#abced0', '#c8dfd4'), 4, 0.3);
      const ridge = (x) => hy - 5 * K - noise(x * 0.017 + 4, 9, 6) * 17 * K - Math.exp(-(((x - W * 0.47) / (46 * K)) ** 2)) * 8 * K;
      paintHills(p, hy + 3, ridge, inks('#4f9a5c', '#66ad5f', '#83c065', '#a6d272', '#cbe48a'), 7, 0.5);
      // Windmills on the ridge. Their sails turn on a layer of their own.
      const mills = [[0.345, 25, 12], [0.475, 34, 16], [0.61, 27, 13]].map(([x, h, r]) => {
        const X = Math.round(W * x), y = Math.round(ridge(X) + 2);
        for (let k = 0; k < h * K; k++) { const w = Math.max(1, (1.9 - (k / h / K) * 1.1) * K); for (let i = Math.floor(-w); i < w; i++) p.put(X + i, y - k, tone(inks('#9db2cc', '#d5e0ec', '#ffffff'), i < 0 ? 0.95 : 0.2)); }
        return [X, Math.round(y - h * K), Math.round(r * K)];
      });
      const sails = mills.map(([, , r]) => _frames(10, (n) => {
        const g = new Pix(r * 2 + 3, r * 2 + 3), c = r + 1;
        for (let b = 0; b < 3; b++) { const a = (b / 3 + n / 30) * 6.2832; for (let k = 0; k <= r; k++) { const x = c + Math.sin(a) * k, y = c - Math.cos(a) * k; g.put(x, y, ink('#ffffff')); if (k > r * 0.15 && k < r * 0.75) g.put(x + Math.cos(a), y + Math.sin(a), ink('#b9cadf')); } }
        g.rect(c - 1, c - 1, 2, 2, ink('#7f97b6')); return g;
      }));
      const turning = (ctx, t) => mills.forEach(([x, y, r], i) => ctx.drawImage(sails[i][Math.floor(t * (3.4 + i * 0.5) + i * 3) % 10], x - r - 1, y - r - 1));
      paintForest(p, hy + 3, 5.5 * K, 2, inks('#23683c', '#338044', '#4f9c49', '#7cbb55', '#a9d468'), 402, (x) => 3 * K * noise(x * 0.03, 4) - (Math.abs(x - W * 0.46) < 12 * K ? 7 * K : 0));
      // New Bark Town's first houses.
      const house = (x, w, h, roof) => {
        x = Math.round(x); w = Math.round(w); h = Math.round(h); const y = Math.round(hy + 3);
        p.rect(x, y - h, w, h, ink('#f6ecd4')); p.rect(x + w - 2, y - h, 2, h, ink('#d0c0a2')); p.rect(x + Math.round(w * 0.42), y - Math.round(h * 0.62), 3, Math.round(h * 0.62), ink('#8a5f40'));
        for (let i = 2; i < w - 3; i += Math.round(w * 0.62)) p.rect(x + i, y - h + 2, 3, 2, ink('#6fa3d0'));
        for (let k = 0; k < h * 0.75; k++) p.rect(x - 2 + k * 0.7, y - h - k, w + 4 - k * 1.4, 1, roof[k < 1 ? 0 : k % 3 ? 1 : 2]);
      };
      house(W * 0.4, 15 * K, 7 * K, inks('#7a4a2e', '#a86a3c', '#cf9358')); house(W * 0.525, 13 * K, 6 * K, inks('#7a4a2e', '#b0713f', '#d99c5e'));

      const road = roadAt(W, H, hy, K, 0.465, 0.1, 0.13), sand = inks('#9d7a4a', '#bd9a62', '#d8b87c', '#ead19a', '#f8e8bc'), grass = inks('#4d9a3c', '#66b045', '#80c451', '#9dd464', '#bfe37e');
      paintMeadow(p, s, road, grass, sand, 7);
      // Ledges to jump down.
      const cliff = inks('#7a5630', '#9c743e', '#bd9450', '#dab56c');
      const ledge = (y0, from, to, h) => {
        for (let x = Math.max(0, Math.floor(from)); x < Math.min(W, to); x++) {
          const end = Math.min(x - from, to - x), y = y0 + Math.round((noise(x * 0.09, y0) - 0.5) * 3), k = Math.min(h, end * 0.8);
          p.put(x, y - 2, grass[4]); p.put(x, y - 1, grass[4]);
          for (let i = 0; i < k; i++) p.put(x, y + i, i < 1 + hash(x >> 1, y0) * 2 ? grass[0] : tone(cliff, 0.78 - (i / k) * 0.55 + (hash(x >> 1, y0, 5) - 0.5) * 0.45));
          for (let i = 0; i < 2; i++) p.tint(x, y + k + i, BLADES[0], 0.45 - i * 0.2);
        }
      };
      const l1 = Math.round(hy + 13 * K), l2 = Math.round(hy + 30 * K);
      ledge(l1, road(l1)[0] + road(l1)[1] + 6 * K, W + 9, 5 * K); ledge(l2, -9, road(l2)[0] - road(l2)[1] - 12 * K, 8 * K);
      // Trees, and the small ones that carry Apricorns.
      const crown = inks('#245c30', '#34763a', '#4d9341', '#71b14d', '#9acb5e', '#c2e07a', '#e4f2a2');
      const apricorns = [inks('#a82c34', '#f0605a'), inks('#c8901e', '#ffdc5a')];
      for (const [x, y, h, n, c] of [[0.27, 5, 34, 1], [0.7, 5, 32, 2], [0.8, 7, 40, 3], [0.18, 8, 46, 4], [0.34, 9, 25, 5, 0], [0.9, 10, 52, 6], [0.08, 12, 58, 7], [0.245, 15, 29, 8, 1], [0.985, 15, 64, 9], [-0.01, 18, 66, 10]]) {
        paintShade(p, W * x + 3, hy + y * K, h * 0.42 * K, 3 * K, BLADES[0], 0.42); paintTree(p, W * x, hy + y * K, h * K, crown, BARK, 410 + n);
        if (c !== undefined) for (const [a, b] of [[-0.24, -0.62], [0.04, -0.76], [0.22, -0.56], [-0.06, -0.48]]) paintBall(p, W * x + a * h * K, hy + (y + b * h) * K, Math.max(1.5, 1.6 * K), apricorns[c]);
      }
      // A signpost.
      const sx = Math.round(W * 0.375), sy = Math.round(hy + 24 * K); paintShade(p, sx + 2, sy, 7 * K, 1.6 * K, BLADES[0], 0.45);
      p.rect(sx - K, sy - 11 * K, 2 * K, 11 * K, BARK[1]); paintBox(p, sx - 7 * K, sy - 6 * K, 14 * K, 7 * K, 1, inks('#6b4627', '#96683a', '#c08f52', '#e2b878'), (u, v) => (v > 0.3 && v < 0.75 && u > 0.14 && u < 0.86 && Math.floor(v * 7) % 2 ? 0.2 : 0.75));
      const taken = onRoad(road);
      plantMeadow(p, s, taken, inks('#4a9c40', '#6ab54b', '#b3e06c'), [inks('#d8a020', '#ffe05a', '#fff6b0'), inks('#d06a9a', '#ffb0d0', '#ffffff'), inks('#c9d8f2', '#ffffff', '#ffd84d')], 33);
      const tall = [];
      for (const [x, y, rx, ry, st] of [[0.13, 46, 0.12, 8, 6], [1.0, 60, 0.15, 11, 7], [0.02, 88, 0.1, 13, 9]]) grassPatch(tall, W * x, Math.min(H - 8, hy + y * K), W * rx, ry * K, st * K, hy, K, roll, W);
      return [sky.canvas(), cloudBank(W, hy, 6, [0.42, 0.24], 40 * K, pale, 4010, 0.9), p.canvas(), turning, swaying(tall, inks('#2d7a34', '#459740', '#68b54a', '#97d05c', '#cdec80'), K, 17), falling(8, W, H, ['#ffffff', '#fff6b0'], 8, 3, 12)];
    },
    pad(px, side) { grassPad(px, side, inks('#5aa840', '#76bc4e', '#93ce5e', '#b0dd72', '#cdea90', '#e6f6b4'), inks('#2d7a34', '#459740', '#68b54a', '#97d05c', '#cdec80'), inks('#6a4a2a', '#8d6738', '#b08848', '#d0ab64')); },
  },

  // ---------- Dark Cave: only the light you carry ----------
  darkcave: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(4101), cx = Math.round(W * 0.48), f = 165 * K;
      const wall = inks('#070608', '#110f10', '#211c18', '#383024', '#554833', '#786749', '#a08c66'), stone = inks('#0b0a0c', '#191614', '#2d271f', '#4a4030', '#6e6047', '#978565', '#c0ae88', '#e4d8b4');
      const ly = hy + 34 * K, lit = (x, y) => clamp01(1 - Math.hypot((x - cx) / (W * 0.5), (y - ly) / (hy * 1.35)));
      const mouth = (x, y) => inOval(x, y, cx + 6 * K, hy - 13 * K, 47 * K, 40 * K) + (noise(x * 0.07, y * 0.07, 6) - 0.5) * 0.35;
      paintRockWall(p, 0, hy + 5, 15 * K, wall, 41, (x, y) => { const m = mouth(x, y); return m < 1 ? Math.max(0, (m - 0.72) * 0.7) : 0.1 + lit(x, y) ** 1.1 - (m < 1.12 ? 0.1 : 0); });
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => {
        const l = clamp01(1.18 - inOval(x, y, cx, ly, W * 0.36, 45 * K)), crack = Math.abs(noise(X * 2.6, Z * 2.6, 47) - 0.5);
        let v = 0.12 + Math.floor(l * 7 + BAYER[(y & 3) * 4 + (x & 3)] * 0.9) / 7 * 0.66 + (fbm(X * 4, Z * 4, 43) - 0.5) * 0.42 * (0.35 + l) * clamp01(d / 40);
        if (d > 7 && crack < 0.012 + 0.25 / d) v -= 0.2; else if (d > 7 && crack < 0.02 + 0.5 / d) v += 0.07;
        return tone(stone, clamp01(v), x, y, 0.35);
      });
      for (let i = 0; i < 17; i++) { const x = (i + roll(0.2, 0.8)) * (W / 17); if (Math.abs(x - cx) > 30 * K) paintSpike(p, x, 0, roll(3, 6) * K, roll(8, 22) * K, wall, x < cx ? 1 : -1, 0.03); }
      for (const [x, w, h] of [[0.02, 14, 44], [0.15, 8, 27], [0.3, 6, 19], [0.68, 7, 21], [0.85, 9, 31], [1, 15, 47]]) paintSpike(p, W * x, 0, w * K, h * K, wall, x < 0.5 ? 1 : -1, 0);
      // Boulders heaped against the walls, bright toward the light.
      for (const [x, y, r, n] of [[0.36, 5, 8, 1], [0.6, 5, 8, 2], [0.29, 6, 13, 3], [0.68, 6, 12, 4], [0.2, 8, 16, 5], [0.79, 8, 16, 6], [0.1, 13, 20, 7], [0.9, 13, 20, 8], [0.25, 13, 8, 9], [0.0, 24, 24, 10], [1.0, 27, 24, 11], [0.13, 23, 9, 12], [0.885, 28, 9, 13]]) {
        const near = clamp01(1.1 - Math.abs(W * x - cx) / (W * 0.55)), pal = [0, 1, 2, 3, 4, 5, 6].map((i) => tone(stone, clamp01((i / 7) * (0.62 + near * 0.55))));
        paintShade(p, W * x, hy + (y + r * 0.35) * K, r * 1.2 * K, r * 0.28 * K, stone[0], 0.6); paintRock(p, W * x, hy + y * K, r * K, r * 0.9 * K, pal, 4110 + n, W * x < cx ? 0.75 : -0.75, -0.15);
      }
      for (let i = 0; i < 44; i++) { const t = roll() ** 1.2, x = roll(0, W), y = hy + 11 * K + t * (H - hy), r = 1.4 + t * 3.8 * K; if (inOval(x, y, cx, ly, W * 0.33, 40 * K) < 1) { paintShade(p, x + 1, y + r * 0.35, r, 1.4, stone[0]); paintRock(p, x, y, r, r * 0.7, stone.slice(1), 4130 + i); } }
      // Something watches from the dark: pairs of eyes that open and close.
      const eyes = [[-19, -20, 2], [13, -27, 1], [27, -10, 2], [-4, -9, 1]].map(([x, y, w]) => [Math.round(cx + (6 + x) * K), Math.round(hy + y * K), w]);
      const watching = (ctx, t) => eyes.forEach(([x, y, w], i) => {
        const open = Math.sin(t * 0.55 + i * 1.9), blink = (t * 0.31 + i * 0.37) % 1 < 0.04; if (open < -0.1) return;
        ctx.globalAlpha = Math.min(0.9, (open + 0.1) * 1.6); ctx.fillStyle = i % 2 ? '#ffcf6a' : '#e86a5a'; const gap = w * 2 + 2, h = blink ? 1 : w + 1;
        ctx.fillRect(x - gap, y, w + 1, h); ctx.fillRect(x + gap - w, y, w + 1, h); ctx.globalAlpha = 1;
      });
      const drops = [[W * 0.33, hy + 26 * K, 7 * K], [W * 0.43, hy + 58 * K, 10 * K]];
      for (const [x, y, r] of drops) for (let j = -r * 0.45; j < r * 0.45; j++) for (let i = -r * 1.9; i < r * 1.9; i++) if (inOval(i, j, 0, 0, r * 1.8, r * 0.42) + (noise(i * 0.2, j * 0.5, 4) - 0.5) * 0.4 < 1) p.put(x + i, y + j, tone(inks('#1c2530', '#33424e', '#5a7078', '#93a9a4'), clamp01(0.4 + (j / r) * 0.6 + i / r * 0.08), i | 0, j | 0, 0.6));
      return [p.canvas(), watching, rippling(drops, '#d4e4d8', 0.32), glowing([[cx, Math.round(ly + 4 * K), Math.round(48 * K), ink('#ffe9b0'), 0.16]], 0.7), floating(20, W * 0.25, hy * 0.6, W * 0.5, H * 0.4, ['#fff2cc', '#c8b48a'], 0.04, 4)];
    },
    pad(px) { stonePad(px, inks('#1d1814', '#37301f', '#574b34', '#7c6c4e', '#a3916c', '#c8b78f', '#ebdfbc'), 0.6); },
  },

  // ---------- Ruins of Alph: a chamber full of signs ----------
  alph: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(4201), cx = Math.round(W * 0.48), f = 165 * K;
      const wall = inks('#1f1712', '#33271c', '#4e3d29', '#6d573a', '#8e744e', '#b19567', '#d4bb8a'), stone = inks('#261c15', '#43331f', '#66502f', '#8a6f45', '#ae9160', '#cfb482', '#ecd8ac');
      const dw = 15 * K, dh = 41 * K, lit = (x, y) => clamp01(1.05 - Math.hypot((x - cx) / (W * 0.36), (y - hy + dh * 0.4) / (hy * 1.05)));
      const bw = Math.round(24 * K), bh = Math.round(12 * K);
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const [id, e] = brick(x + 7, y + 3, bw, bh, 5);
        let v = 0.14 + lit(x, y) * 0.5 + (id - 0.5) * 0.15 + (fbm(x * 0.1, y * 0.1, 5) - 0.5) * 0.32; if (e === 0) v -= 0.17; else if (e === 1) v += 0.09;
        if (y < 7 * K) v = 0.05 + (y / (7 * K)) * 0.1;
        p.put(x, y, tone(wall, clamp01(v), x, y, 0.4));
      }
      // Tall panels with signs cut into them.
      const signs = [], panel = (x, w, h, k) => {
        x = Math.round(x); w = Math.round(w); h = Math.round(h); const y = Math.round(hy - 9 * K - h);
        for (let j = -2; j < h + 2; j++) for (let i = -2; i < w + 2; i++) { const e = Math.min(i, j, w - 1 - i, h - 1 - j); p.put(x + i, y + j, e < 0 ? tone(wall, clamp01((i < 0 || j < 0 ? 0.18 : 0.86) * (0.5 + lit(x + i, y + j) * 0.6))) : tone(wall, clamp01(0.24 + lit(x + i, y + j) * 0.5 + (fbm((x + i) * 0.13, j * 0.13, 9) - 0.5) * 0.34), i, j, 0.4)); }
        const size = Math.min(w * 0.72, h * 0.3); for (let i = 0; i < 3; i++) { const X = Math.round(x + w / 2), Y = Math.round(y + h * (0.19 + i * 0.31)); paintUnown(p, X, Y, size, k + i * 3, wall[0], wall[lit(X, Y) > 0.4 ? 6 : 4]); signs.push([X, Y, Math.round(size * 0.85), ink('#ffd98a'), 0.3]); }
      };
      const side = Math.max(W * 0.115, dw + 20 * K);
      for (const s of [-1, 1]) for (let i = 0; i < 4; i++) panel(cx + s * (side + i * 33 * K) - 11 * K, 22 * K, 52 * K, i * 2 + (s > 0 ? 1 : 0));
      // The way out: daylight behind a heavy door frame.
      for (let k = 0; k < dh + 7 * K; k++) for (let i = Math.floor(-dw - 7 * K); i < dw + 7 * K; i++) {
        const w = dw * (1 - (k / dh) * 0.12) + (noise(k * 0.2, i > 0 ? 3 : 8, 5) - 0.5) * 3, x = cx + i, y = hy + 4 - k;
        if (Math.abs(i) < w && k < dh) p.put(x, y, tone(inks('#cfc79c', '#ece6c0', '#fdfae2', '#ffffff'), clamp01(0.45 + (k / dh) * 0.5 - (Math.abs(i) / w) ** 4 * 0.6), x, y, 0.6));
        else if (k < dh) p.put(x, y, tone(stone, clamp01((Math.abs(i) < w + 2 ? 0.98 : 0.62) - (k % Math.round(11 * K) < 1 ? 0.4 : 0) + (fbm(x * 0.2, y * 0.2, 4) - 0.5) * 0.3)));
        else p.put(x, y, tone(stone, clamp01(0.55 + (k - dh < 1 ? 0.35 : k - dh > 6 * K - 1 ? 0.3 : 0) + (fbm(x * 0.2, y * 0.2, 4) - 0.5) * 0.3)));
      }
      paintUnown(p, cx, Math.round(hy - dh - K), 6 * K, 2, wall[0], stone[6]);
      // The floor: worn slabs, and the stone picture you put together in the middle.
      const zc = f / (52 * K);
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => {
        const l = clamp01(1.15 - inOval(x, y, cx, hy + 6 * K, W * 0.26, 72 * K)), t = tileAt(X + (Math.floor(Z / 0.62) & 1) * 0.31, Z, d, 0.62), a = Math.abs(X), b = Math.abs(Z - zc) * 0.62, wide = Z / d, e = Math.max(a, b);
        let v = 0.26 + l * 0.42 + (t.far ? 0 : (hash(t.i, t.j, 4) - 0.5) * 0.2) + (fbm(X * 4, Z * 4, 5) - 0.5) * 0.4; if (t.edge) v -= 0.2;
        if (e < 0.92) { // the panel: a frame, four by four tiles, and a shell like Kabuto's
          const g = 0.46, u = (((X % g) + g) % g) / g, w2 = ((((Z - zc) * 0.62) % g + g) % g) / g;
          v = 0.4 + l * 0.3 + (fbm(X * 5, Z * 5, 8) - 0.5) * 0.3;
          if (e > 0.84) v += 0.2; else if (e > 0.8) v = 0.08; else if (u < 0.05 + 1 / d || w2 < 0.05 + wide * 0.7) v = 0.1;
          else { const q = (Z - zc) * 0.62, shell = Math.hypot(X, (q + 0.1) * 1.1); if (Math.abs(shell - 0.6) < 0.045 + 0.4 / d || (shell < 0.6 && Math.abs(q + 0.22) < 0.03 + wide * 0.4) || (shell < 0.6 && Math.abs(Math.hypot(Math.abs(X) - 0.24, q - 0.16) - 0.09) < 0.045)) v = 0.12; }
        }
        return tone(stone, clamp01(v), x, y, 0.4);
      });
      // Stone guardians on their blocks.
      const guard = (x, y, z, flip) => {
        x = Math.round(x); y = Math.round(y); const g = (pts, v) => p.poly(pts.map(([a, b]) => [x + a * z * flip, y - 9 * z - b * z]), (q, r) => tone(stone, clamp01(v + ((y - r) / (30 * z)) * 0.3 - ((q - x) * flip) / (9 * z) * 0.1 + (noise(q * 0.4, r * 0.4, 6) - 0.5) * 0.34)));
        paintShade(p, x + 2 * z, y, 13 * z, 3 * z, wall[0], 0.55); paintBox(p, x - 9 * z, y, 17 * z, 9 * z, 3 * z, stone, (u, v) => (v > 0.82 || v < 0.12 ? 0.66 : 0.4));
        g([[-6, 0], [-7, 6], [-4, 12], [-9, 21], [-6, 20], [-2, 15], [1, 20], [5, 21], [9, 18], [6, 16], [4, 13], [5, 6], [7, 0]], 0.42); // body, wing and head
        g([[1, 20], [0, 24], [3, 21.5]], 0.6); g([[4, 21], [5, 25], [6, 20]], 0.6); g([[1, 0], [2, 7], [5, 7], [6, 0]], 0.62); g([[-5, 0], [-4, 5], [-1, 5], [-1, 0]], 0.56);
        p.rect(x + (flip > 0 ? 4 : -5) * z, y - 28 * z, Math.max(1, 1.2 * z), Math.max(1, 1.2 * z), ink('#ffd98a')); p.line(x - 5 * z * flip, y - 20 * z, x - 8 * z * flip, y - 29 * z, stone[6]);
      };
      const gx = Math.max(W * 0.145, 33 * K); guard(cx - gx, hy + 11 * K, 0.92 * K, 1); guard(cx + gx, hy + 11 * K, 0.92 * K, -1); guard(W * 0.09, hy + 22 * K, 1.35 * K, 1); guard(W * 0.965, hy + 24 * K, 1.35 * K, -1);
      for (const [x, y, r, n] of [[0.23, 9, 5, 1], [0.27, 11, 3, 2], [0.73, 8, 5, 3], [0.02, 40, 10, 4], [0.2, 26, 5, 5], [0.99, 58, 9, 6], [0.05, 47, 5, 7]]) { paintShade(p, W * x + 1, hy + (y + r * 0.35) * K, r * 1.2 * K, r * 0.3 * K, wall[0], 0.5); paintRock(p, W * x, hy + y * K, r * K, r * 0.8 * K, stone, 4220 + n, W * x < cx ? 0.5 : -0.5, -0.7); }
      paintBeam(p, cx, hy - dh * 0.5, dw * 0.9, cx - 4 * K, H * 0.96, 66 * K, ink('#fffbe0'), 0.24);
      return [p.canvas(), glowing(signs, 0.6), floating(34, cx - 60 * K, hy * 0.4, 120 * K, H * 0.55, ['#fffbe0', '#f0dca0'], 0.045, 6)];
    },
    pad(px) {
      const stone = inks('#33261a', '#574328', '#7d643e', '#a48858', '#c8ad7b', '#e6d0a0', '#f8ecca');
      rimPad(px, stone.slice(2), (u, v, r, x, y) => {
        const a = Math.atan2(v, u), m = (((a / 0.7854) % 1) + 1) % 1;
        if (r > 0.6 && r < 0.64) return stone[1];
        if (r > 0.64 && (m < 0.03 || m > 0.97)) return stone[1];
        if (r > 0.64) { const q = Math.hypot((m - 0.5) * 0.7854 * 0.78, (r - 0.78) * 1.1); if ((q < 0.12 && q > 0.065) || q < 0.025) return stone[1]; }
        else if (Math.abs(r - 0.34) < 0.045 || r < 0.12) return stone[1];
        return tone(stone, clamp01(0.62 - (u + v) * 0.1 + (fbm(x * 0.18, y * 0.5, 4) - 0.5) * 0.5), x, y, 0.4);
      }, (u, k, x) => tone(stone, clamp01(0.42 - k * 0.3 - u * 0.12 + (hash(Math.floor(x / 9), 2, 3) - 0.5) * 0.26 - (x % 9 < 1 ? 0.2 : 0))), { thick: 6.5, shadow: 0.45 });
    },
  },

  // ---------- Route 32: a long road by the water ----------
  route32: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(4301), hs = Math.round(hy - 3 * K), f = 165 * K;
      paintSky(sky, hs + 2, inks('#2a80da', '#4496e4', '#64aeec', '#8ac6f3', '#b2dcf8', '#d8effb', '#f2f9f4'));
      const shore = (y) => { const t = clamp01((y - hs) / (H - hs)); return W * (0.425 + 0.05 * Math.sin(t * 4.2)) + t * W * 0.1 + (noise(y * 0.06, 3, 7) - 0.5) * 12 * K * t; };
      // Hills on the left with Sprout Tower on top, low land far across the water.
      paintHills(p, hs + 3, (x) => hs - Math.max(0, 1 - x / (W * 0.5)) ** 0.7 * 31 * K - noise(x * 0.02, 5) * 7 * K + Math.max(0, x - W * 0.42) * 0.5, inks('#5c94ae', '#74aab4', '#92c0b8', '#b4d6c0'), 5, 0.3);
      paintHills(p, hs + 3, (x) => hs + 2 - Math.max(0, x - W * 0.66) * 0.1 - noise(x * 0.04, 8) * 6 * K * clamp01((x - W * 0.6) / (40 * K)), inks('#6fa6bc', '#86bac2', '#a4d0ca', '#c4e2d2'), 6, 0.25);
      const wood = inks('#4a2c22', '#6f4530', '#966342', '#bd875a', '#dcb07e'), roofs = inks('#2f4a4a', '#446860', '#64907a', '#92b898'), tx = Math.round(W * 0.335), ty = Math.round(hs - 13 * K);
      for (let i = 0; i < 4; i++) { // the tower's floors
        const w = (8 - i * 1.15) * K, h = 6.4 * K, y = ty - i * 8.4 * K; p.rect(tx - w, y - h, w * 2, h, wood[3]); for (let q = -w; q < w; q += 3 * K) p.rect(tx + q, y - h, Math.max(1, 0.9 * K), h, wood[1]); p.rect(tx + w - 1.5 * K, y - h, 1.5 * K, h, wood[2]);
        for (let k = 0; k < 3.4 * K; k++) { const r = w + (4.4 - k / K * 1.1) * K; p.rect(tx - r, y - h - k, r * 2, 1, roofs[k < 1 ? 0 : k > 2.3 * K ? 3 : 1]); } p.put(tx - w - 4.4 * K, y - h - 1, roofs[3]); p.put(tx + w + 4 * K, y - h - 1, roofs[2]);
      }
      p.rect(tx, ty - 41 * K, 1, 8 * K, ink('#e8c860'));
      paintForest(p, hs + 5, 5 * K, 2, inks('#246248', '#347a4b', '#4f9a50', '#7cb95c', '#aad26e'), 432, (x) => (x < W * 0.44 ? 9 * K * (1 - x / (W * 0.44)) + 1 : -30 * K));
      // The sea, clear and green near the shore.
      const sea = inks('#125a94', '#1a76b0', '#2794c4', '#40b0d0', '#6ccad6', '#a4e2dc', '#e0f8ec');
      const water = new Pix(W, H);
      paintGround(water, hs, W * 0.6, f, (x, y, X, Z, d) => {
        const e = (x - shore(y)) / (d * 0.5 + 6 * K), t = (y - hs) / (H - hs), n = noise(X * 3 + noise(X, Z, 3) * 2, Z * 8, 4) * 0.6 + noise(X * 8, Z * 22, 5) * 0.4;
        return y === hs ? sea[5] : tone(sea, clamp01(0.5 - t * 0.22 + (n - 0.5) * 0.5 + Math.max(0, 0.42 - e * 0.32)), x, y, 0.45);
      });
      const road = (y) => { const t = Math.max(0, (y - hy) / (H - hy)); return [W * (0.36 - 0.1 * t + 0.03 * Math.sin(t * 6)), 2.5 * K + t ** 1.1 * W * 0.13]; };
      const grass = inks('#429a48', '#58b04e', '#72c358', '#92d468', '#b8e584'), sand = inks('#a8875a', '#c8a872', '#e0c690', '#f2deb0', '#fff2d0');
      const dry = (x, y) => shore(y) - x; // how far inland
      paintMeadow(p, s, road, grass, sand, 9, (x, y) => dry(x, y) < 0);
      for (let y = Math.floor(hy + 2); y < H; y++) { const d = y - hy, e = shore(y); for (let k = -1.5 * K - d * 0.05; k < 3 * K + d * 0.16; k++) { const x = Math.floor(e - k); p.put(x, y, k < 0 ? ink('#e8fbf4') : tone(sand, clamp01(0.55 + (k / (3 * K + d * 0.16)) * 0.35 + (hash(x, y, 4) - 0.5) * 0.3))); } }
      // The fishermen's pier: posts and planks far out over the water.
      const plank = inks('#6a4a38', '#8c674a', '#ae875f', '#ccab7c', '#e8ce9e'), pier = (d) => [W * 0.505 + d * 0.62, 0.3 * d + 1.5 * K];
      paintGround(p, hy - K, 0, f, (x, y, X, Z, d) => {
        const [c, half] = pier(d), u = (x - c) / half; if (Math.abs(u) > 1 || d > (H - hy) * 1.2) return 0; const wide = Z / d;
        if (Math.abs(u) > 1 - 0.06 - 1 / half) return u < 0 ? plank[4] : plank[0]; if (wide < 0.13 && joint(Z, 0.3, wide)) return plank[0];
        return tone(plank, clamp01(0.62 + (wide < 0.13 ? (hash(Math.floor(Z / 0.3), 2, 4) - 0.5) * 0.4 : 0) + (noise(x * 0.12, y * 0.8, 4) - 0.5) * 0.24), x, y, 0.4);
      });
      for (const d of [7, 11, 17, 26, 39, 58, 86, 126].map((d) => d * K)) for (const i of [-1, 1]) { const [c, half] = pier(d), x = c + i * half, y = hy - K + d, w = Math.max(1, d * 0.035), h = d * 0.2 + 2 * K; paintColumn(p, x, y - h, y + d * 0.1, w, wood, { base: 0.55, grain: 0.3 }); p.rect(x - w, y - h, w * 2, 1, plank[4]); for (let k = 0; k < d * 0.12; k++) water.tint(x + i * 2, y + d * 0.1 + k, sea[0], 0.5); }
      // Trees and bushes by the road, rocks in the shallow water.
      for (const [x, y, h, n] of [[0.24, 5, 34, 1], [0.16, 8, 44, 2], [0.075, 11, 54, 3], [-0.015, 16, 66, 4]]) { paintShade(p, W * x + 3, hy + y * K, h * 0.42 * K, 3 * K, BLADES[0], 0.42); paintTree(p, W * x, hy + y * K, h * K, LEAVES, BARK, 440 + n); }
      for (const [x, y, r] of [[0.2, 10, 8], [0.115, 15, 10], [0.03, 24, 11]]) paintLeaves(p, W * x, hy + (y - r * 0.4) * K, r * 1.3 * K, r * 0.8 * K, LEAVES, 450 + r, 0.42);
      const rock = inks('#3c4656', '#5a6474', '#7e8690', '#a6aaaa', '#cecbc0', '#efe9d8');
      for (const [x, y, r, n] of [[0.7, 2, 7, 1], [0.74, 3, 5, 2], [0.95, 7, 14, 3], [1.0, 10, 11, 4], [0.965, 52, 12, 5], [0.92, 57, 6, 6]]) { const X = W * x, Y = hy + y * K; for (let i = -r * 1.2 * K; i < r * 1.2 * K; i++) for (let j = 0; j < 2; j++) p.put(X + i, Y + r * 0.42 * K + j - Math.abs(i) * 0.06, ink(j ? '#a4e2dc' : '#e0f8ec')); paintRock(p, X, Y, r * K, r * 0.85 * K, rock, 460 + n); }
      const taken = (x, y, m) => dry(x, y) < 9 * K || onRoad(road)(x, y, m);
      plantMeadow(p, s, taken, inks('#3a8f42', '#58b04e', '#a9e070'), [inks('#d8433f', '#ff8a7a', '#ffd84d'), inks('#5a78d0', '#9ab8f8', '#ffffff'), inks('#e8b93a', '#fff07a', '#ffffff')], 35, 0.008);
      const tall = []; grassPatch(tall, W * 0.07, hy + 46 * K, W * 0.1, 8 * K, 6 * K, hy, K, roll, W); grassPatch(tall, W * 0.0, H * 0.9, W * 0.09, 12 * K, 9 * K, hy, K, roll, W);
      const spots = []; for (let i = 0; i < 90; i++) { const t = roll() ** 1.5, y = hs + 4 * K + t * (H - hs - 5 * K), x = roll(0, W); if (x > shore(y) + 4 * K) spots.push([x, y, 2 + t * 10 * K]); }
      // Gulls, and floats of the fishermen that bob on the water.
      const bob = [[0.6, 13], [0.86, 24], [0.79, 64]].map(([x, y]) => [Math.round(W * x), Math.round(hy + y * K)]);
      const floats = (ctx, t) => bob.forEach(([x, y], i) => { const q = y + Math.round(Math.sin(t * 1.4 + i * 2)); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, q, 3, 2); ctx.fillStyle = '#e8483e'; ctx.fillRect(x - 1, q - 2, 3, 2); ctx.fillStyle = '#3a3a4a'; ctx.fillRect(x, q - 4, 1, 2); });
      const gulls = (ctx, t) => { for (let i = 0; i < 3; i++) { const x = Math.round(W * (0.62 + i * 0.1) + Math.sin(t * 0.22 + i * 2) * W * 0.09), y = Math.round(hy * (0.42 + i * 0.1) + Math.sin(t * 0.6 + i) * 4), up = Math.sin(t * 3 + i * 2) > 0 ? 1 : 0; ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 2, 1); ctx.fillRect(x - 2, y - up, 2, 1); ctx.fillRect(x + 2, y - up, 2, 1); ctx.fillStyle = '#7f97b6'; ctx.fillRect(x - 3, y - up * 2, 1, 1); ctx.fillRect(x + 4, y - up * 2, 1, 1); } };
      return [sky.canvas(), cloudBank(W, hs, 5, [0.4, 0.3], 50 * K, CLOUDS, 4320, 1.2), water.canvas(), glinting(spots, ['#ffffff', '#c8f2ea', '#8cd8e4']), p.canvas(), rippling(bob.map(([x, y]) => [x, y + 2, 9 * K]), '#e0f8ec', 0.4), floats, gulls, swaying(tall, BLADES, K, 19)];
    },
    pad(px, side) { grassPad(px, side, inks('#58b04e', '#72c358', '#8ed266', '#aee07c', '#ccec98', '#e8f8bc'), BLADES, inks('#8a6a48', '#ac8a5e', '#ccab78', '#ead09c')); },
  },

  // ---------- Ilex Forest: the shrine among the trees ----------
  ilex: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(4401), cx = Math.round(W * 0.47), f = 165 * K;
      const deep = inks('#04202c', '#07303a', '#0c4446', '#135c50', '#1f7a56', '#38995a', '#64b95e');
      for (let y = 0; y < hy + 5; y++) for (let x = 0; x < W; x++) { const l = clamp01(1 - inOval(x, y, cx, hy * 0.3, W * 0.4, hy * 0.95)); p.put(x, y, tone(deep, clamp01(0.06 + l * 0.62 + (fbm(x * 0.06, y * 0.06, 3) - 0.5) * 0.3 - clamp01((y - hy * 0.55) / (hy * 0.45)) * 0.16), x, y, 0.6)); }
      const thin = inks('#062430', '#0a343c', '#114a48', '#1c6450'); // rows of trunks fade into the dark
      for (let i = 0; i < 34; i++) { const x = (i + roll(0.1, 0.9)) * (W / 34); paintColumn(p, x, hy * 0.45, hy + 4, roll(0.8, 2.1) * K, i % 3 ? thin.slice(0, 3) : thin, { grain: 0.5, seed: i }); }
      paintForest(p, hy + 4, 4.5 * K, 2, inks('#0a3a3c', '#115044', '#1c6c4a', '#368a50'), 445, (x) => 3 * K * noise(x * 0.04, 8));
      const floor = inks('#083434', '#0e4a3c', '#176444', '#26804a', '#429e50', '#70bd5a', '#aada72'), dirt = inks('#2c3230', '#454438', '#625a42', '#847650', '#a89a68'), road = roadAt(W, H, hy + 5 * K, K, 0.47, 0.06, 0.1);
      const sunny = (x, y) => clamp01(1.2 - inOval(x, y, cx, hy + 17 * K, 74 * K, 27 * K));
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => {
        const [c, half] = road(y), l = c - half + roadEdge(y, hy, 3), r = c + half + roadEdge(y, hy, 4), sun = sunny(x, y), spot = noise(X * 1.7 + 3, Z * 1.5, 25) > 0.64 && noise(X * 6, Z * 5, 26) > 0.4 ? 0.18 : 0;
        if (y > hy + 13 * K && x > l && x < r) return tone(dirt, clamp01((Math.min(x - l, r - x) < 2 + d * 0.03 ? 0.12 : 0.34) + (fbm(X * 3, Z * 3, 6) - 0.5) * 0.6 + spot + sun * 0.4), x, y, 0.4);
        return tone(floor, clamp01(0.22 + (fbm(X * 2.4, Z * 1.9, 4) - 0.5) * 0.8 + spot + sun * 0.48 + (d > 10 && hash(x, y >> 1, 12) > 0.92 ? 0.14 : 0)), x, y, 0.5);
      });
      const bark = inks('#0e1a1e', '#1b2a2a', '#2f4036', '#4a5a42', '#6c7650', '#959a68'), moss = inks('#0d4438', '#186044', '#2b8048', '#55a454', '#94cc66');
      for (const [x, y, w, n] of [[0.35, 4, 3.6, 1], [0.6, 4, 3.4, 2], [0.28, 7, 5, 3], [0.68, 7, 5, 4], [0.205, 10, 6.5, 5], [0.77, 10, 6.5, 6], [0.115, 15, 8.5, 7], [0.875, 16, 8.5, 8], [0.01, 23, 13, 9], [0.995, 26, 14, 10]]) { paintShade(p, W * x + w * K, hy + y * K, w * 3.4 * K, w * 0.8 * K, floor[0], 0.55); paintTrunk(p, W * x, hy + y * K, w * K, bark, moss, 450 + n, 0.3 + (x > 0.25 && x < 0.7 ? 0.14 : 0)); }
      // The roof of leaves with a hole in the middle, where the sky shows.
      const roof = inks('#062a30', '#0a3f38', '#125a40', '#218048', '#46a452', '#7cc85e', '#b8e87e');
      for (let y = 0; y < hy * 0.34; y++) for (let x = Math.floor(cx - 50 * K); x < cx + 50 * K; x++) { const r = inOval(x, y, cx, -3 * K, 38 * K, 23 * K) + (noise(x * 0.16, y * 0.16, 8) - 0.5) * 0.4; if (r < 1) p.put(x, y, tone(inks('#2a8ee0', '#4aaaee', '#7cc8f6', '#c0e8fb'), clamp01(1 - r * 0.9), x, y, 0.6)); }
      for (let k = 0; k < 3; k++) for (let i = 0; i < 11; i++) { const u = (i + roll(0.1, 0.9)) / 11, x = W * u, gap = Math.exp(-(((x - cx) / (40 * K)) ** 2)); if (gap > 0.62) continue; const lit = Math.abs(x - cx) < 70 * K; paintLeaves(p, x, hy * [0.3, 0.17, 0.03][k] - gap * hy * 0.12 + roll(-3, 3), W * 0.07 + 7 * K, hy * 0.17, lit ? roof.slice(1) : roof.slice(0, 5), 470 + i + k * 20, 0.36); }
      // The shrine of the forest's guardian.
      const wood = inks('#3a2418', '#5c3c26', '#845c38', '#ac8250', '#d2ab70', '#f0d49c'), tile = inks('#3a2a28', '#5e4238', '#8a6248', '#b88c60', '#e2bc84'), stone = inks('#2e4444', '#4a625a', '#6e8672', '#9cae8e', '#ccd6b0');
      const sy = Math.round(hy + 13 * K), z = K * 1.05, sx = cx; paintShade(p, sx + 3 * z, sy + z, 22 * z, 5 * z, floor[0], 0.55);
      paintBox(p, sx - 15 * z, sy, 28 * z, 4 * z, 4 * z, stone, (u, v, x, y) => 0.5 + (hash(Math.floor(x / 5), Math.floor(y / 3), 3) - 0.5) * 0.4); for (let i = 0; i < 40; i++) p.put(sx + roll(-15, 15) * z, sy - roll(0, 8) * z, moss[2 + (i % 3)]);
      const by = Math.round(sy - 5.5 * z); paintBox(p, sx - 10 * z, by, 19 * z, 16 * z, 3 * z, wood, (u, v) => (u < 0.1 || u > 0.9 || v > 0.92 || v < 0.08 ? 0.72 : Math.abs(u - 0.5) < 0.03 ? 0.05 : u > 0.2 && u < 0.8 && v < 0.78 ? (v > 0.42 && (Math.floor(u * 19) % 2 || Math.floor(v * 14) % 3 === 0) ? 0.12 : 0.5) : 0.4));
      for (let k = 0; k < 13 * z; k++) { const u = k / (13 * z), w = (17 * (1 - u ** 1.25) + 1.5) * z; for (let i = Math.floor(-w); i < w; i++) p.put(sx + i + z, by - 15 * z - k, tone(tile, clamp01((k < 1.5 * z ? 0.15 : 0.62) - (i / w) * 0.24 + (Math.abs(i) > w - 1.6 ? 0.3 : 0) + (Math.floor(k / (2.2 * z)) % 2 ? 0.1 : -0.06)))); }
      p.rect(sx - 2.5 * z, by - 29.5 * z, 7 * z, 2 * z, tile[4]); for (let k = 0; k < 9 * z; k++) for (const s of [-1, 1]) p.put(sx + z + s * (17 - k * 0.1 / z) * z, by - 14.5 * z - (k < 3 * z ? k : 3 * z), tile[4]);
      for (let i = -9 * z; i < 9 * z; i++) { const y = by - 12 * z + Math.cos((i / (9 * z)) * 1.57) * 2.2 * z; p.rect(sx + i, y, 1, 1.6 * z, ink(Math.floor(i / 2) % 2 ? '#e8dcb0' : '#c0ac78')); } // the rope, with its paper
      for (const i of [-5, 0, 5]) { p.rect(sx + i * z - z * 0.6, by - 9.6 * z, 1.8 * z, 1.8 * z, ink('#ffffff')); p.rect(sx + i * z, by - 7.8 * z, 1.8 * z, 1.8 * z, ink('#e6eef0')); }
      // Ferns and lit leaves in front, mushrooms by the way.
      const fern = (x, y, h, n, c) => { for (let i = 0; i < n; i++) { const a = -1.57 + (i / (n - 1) - 0.5) * 2.5, l = h * (0.75 + hash(i, n, Math.round(x)) * 0.35); let X = x, Y = y; for (let k = 0; k < l; k++) { const u = k / l; X += Math.cos(a) * (0.55 + u * 0.5); Y += Math.sin(a) * (1 - u * 0.9) + u * u * 0.6; p.put(X, Y, c[2]); if (k % 2) { const w = (1 - u) * h * 0.13 + 1; for (let j = 1; j < w; j++) { p.put(X + j * 0.8, Y + j * 0.5, c[j < 2 ? 3 : 2]); p.put(X - j * 0.8, Y + j * 0.5, c[j < 2 ? 4 : 1]); } } } } };
      for (const [x, y, h, n] of [[0.37, 9, 11, 7], [0.575, 9, 10, 7], [0.24, 17, 15, 7], [0.155, 25, 18, 7], [0.945, 32, 18, 7], [0.06, 42, 24, 9], [1.0, 66, 26, 9], [0.4, 88, 20, 7]]) { paintShade(p, W * x, hy + y * K, h * 0.9 * K, 2 * K, floor[0], 0.4); fern(W * x, hy + y * K, h * K, n, floor.slice(1)); }
      for (const [x, y, r] of [[0.31, 9, 8], [0.645, 8, 8], [0.72, 12, 9], [0.09, 21, 11]]) paintLeaves(p, W * x, hy + (y - r * 0.4) * K, r * 1.25 * K, r * 0.75 * K, floor.slice(0, 6), 490 + r, 0.42);
      plantMeadow(p, { W, H, hy, K }, (x, y, m) => y < hy + 14 * K && Math.abs(x - cx) < 24 * K || onRoad(road)(x, y, m), floor.slice(2, 6), null, 36, 0.006);
      const tall = []; grassPatch(tall, W * 0.14, hy + 48 * K, W * 0.11, 7 * K, 6 * K, hy, K, roll, W); grassPatch(tall, W * 0.98, hy + 92 * K, W * 0.12, 10 * K, 8 * K, hy, K, roll, W);
      const beams = new Pix(W, H), gold = ink('#e8ffc8'); // light through the hole falls on the shrine
      for (const [a, b, w, k] of [[-14, -16, 6, 0.2], [-2, -3, 10, 0.27], [13, 15, 6, 0.2]]) for (let y = 0; y < hy + 24 * K; y++) { const t = y / (hy + 24 * K), m = cx + (a + (b - a) * t) * K, half = (w + t * w * 1.1) * K; for (let x = Math.floor(m - half); x < m + half; x++) { const q = Math.round((1 - Math.abs(x - m) / half) ** 0.6 * (1 - t * 0.75) * k * 18) / 18; if (q > 0) beams.veil(x, y, gold, Math.min(0.42, q + (beams.get(x, y) >>> 24) / 255)); } }
      const beam = beams.canvas(), light = (ctx, t) => { ctx.globalAlpha = 0.78 + 0.2 * Math.sin(t * 0.5); ctx.drawImage(beam, 0, 0); ctx.globalAlpha = 1; };
      return [p.canvas(), swaying(tall, inks('#0d4438', '#186044', '#2b8048', '#55a454', '#94cc66'), K, 21), light, floating(34, cx - 60 * K, hy * 0.2, 120 * K, H * 0.5, ['#f0ffc8', '#b8f08a', '#8ff0c0'], 0.05, 7), falling(8, W, H, ['#70bd5a', '#aada72'], -5, 8, 6)];
    },
    pad(px, side) { grassPad(px, side, inks('#176444', '#26804a', '#429e50', '#66b658', '#8ecb64', '#b8e27e'), inks('#0d4438', '#186044', '#2b8048', '#55a454', '#94cc66'), inks('#22282a', '#363c36', '#525444', '#747054')); },
  },

  // ---------- Goldenrod Outskirts: the Magnet Train passes the golden city ----------
  goldenrod: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), back = new Pix(W, H), p = new Pix(W, H), roll = dice(4501), cx = Math.round(W * 0.48), base = Math.round(hy + 3);
      paintSky(sky, hy + 3, inks('#3f8edc', '#5ea4e4', '#86bdea', '#b0d4ec', '#d8e6e2', '#f8ebc4', '#ffe2a0'));
      const warm = inks('#c8b8c4', '#e4cfc4', '#f8e4c4', '#fff4d8', '#ffffff');
      // The city: cream walls, golden roofs, windows in the sun.
      const cream = inks('#a8805a', '#caa276', '#e8c894', '#f8e2b2', '#fff4d4'), haze = inks('#b49c98', '#ccb4a0', '#e2ccaa', '#f2e0ba'), glass = inks('#4a7cac', '#74a6cc', '#a8d0e4', '#e4f4f4'), gold = inks('#8a5a18', '#b88024', '#e0a838', '#f8cc5c', '#ffec9c');
      const block = (x, w, h, pal, n, roof) => {
        x = Math.round(x); w = Math.round(w); h = Math.round(h); const cw = Math.max(3, Math.round(4 * K)), ch = Math.max(4, Math.round(5 * K));
        for (let k = 0; k < h; k++) for (let i = 0; i < w; i++) { const ox = (i - 2) % cw, oy = (h - k - 3) % ch, win = i > 1 && i < w - 2 && k < h - 3 && k > 2 && ox >= 0 && ox < cw - 1 && oy >= 0 && oy < ch - 2; back.put(x + i, base - 1 - k, win ? (roof ? glass[1 + Math.floor(hash(Math.floor((i - 2) / cw), Math.floor((h - k - 3) / ch), n) * 2.6)] : pal[1]) : tone(pal, i > w * 0.74 ? 0.32 : 0.78, i, k, 0.2)); }
        if (roof) for (let k = 0; k < 4 * K; k++) back.rect(x - 1 + k * 0.6, base - 1 - h - k, w + 2 - k * 1.2, 1, roof[k < 1 ? 0 : k > 2.6 * K ? 4 : 2]);
      };
      for (let x = -4, i = 0; x < W; i++) { const w = roll(10, 18) * K; block(x, w, roll(16, 33) * K, haze, i, null); x += w + roll(-1, 2); }
      for (let x = -6, i = 0; x < W; i++) { const w = roll(14, 23) * K; if (Math.abs(x + w / 2 - cx) > 27 * K) block(x, w, roll(13, 25) * K, cream, 40 + i, i % 2 ? gold : inks('#7a3a2c', '#a8543a', '#d07a50', '#eca070', '#ffd0a0')); x += w + roll(1, 5); }
      // The Radio Tower, the tallest of them all.
      const rw = Math.round(13 * K), rh = Math.round(52 * K);
      for (let k = 0; k < rh; k++) { const v = k / rh, w = Math.round(rw * (v < 0.12 ? 1.25 : v < 0.72 ? 1 : v < 0.8 ? 1.3 : 0.62)); for (let i = -w; i < w; i++) { const u = i / w, fl = k % Math.round(6 * K), band = v > 0.72 && v < 0.8; back.put(cx + i, base - 1 - k, band ? tone(gold, clamp01(0.75 - u * 0.4 - (v - 0.72) * 2)) : fl < 1.6 * K || Math.abs(u) > 0.86 ? tone(cream, clamp01(0.8 - u * 0.45)) : i % Math.round(4 * K) === 0 ? cream[2] : tone(glass, clamp01(0.55 - u * 0.5 + (hash(Math.floor(i / 4 / K), Math.floor(k / 6 / K), 5) - 0.5) * 0.4))); } }
      for (let k = 0; k < 5 * K; k++) back.rect(cx - 8 * K + k * 1.4, base - rh - k, 16 * K - k * 2.8, 1, gold[k < 1 ? 1 : 3]);
      for (let k = 0; k < 15 * K; k++) back.rect(cx - Math.max(0.5, (2 - k / K / 7) * K * 0.6), base - rh - 5 * K - k, Math.max(1, (2 - k / K / 7) * K * 1.2), 1, Math.floor(k / (3 * K)) % 2 ? ink('#ffffff') : ink('#e0564a'));
      paintBallSign(back, cx, base - rh * 0.76, 4 * K, ink('#fffbe8'), ink('#c8503c'));
      // The viaduct of the Magnet Train; the train has a layer of its own.
      const ry = Math.round(hy - 12 * K), slab = inks('#7a7690', '#a09cae', '#c8c2c4', '#ece4d8', '#fffaf0');
      for (let x = ((cx % 34) - 34) * K; x < W; x += 31 * K) for (let k = ry; k < base; k++) for (let i = -2.4 * K; i < 2.4 * K; i++) back.put(x + i, k, tone(slab, clamp01(0.6 - (i / K) * 0.18 - (k - ry < 3 * K ? 0.3 : 0))));
      for (let k = 0; k < 4 * K; k++) back.rect(0, ry + k, W, 1, slab[k < 1 ? 4 : k < 2.6 * K ? 3 : 1]);
      const cars = 5, cl = Math.round(25 * K), th = Math.round(9 * K), train = new Pix(cl * cars + 12 * K, th + 2);
      for (let c = 0; c < cars; c++) for (let i = 0; i < cl - 2; i++) for (let k = 0; k < th; k++) { const x = c * cl + i, nose = c === cars - 1 ? Math.max(0, i - cl * 0.45) / (cl * 0.55) : c === 0 ? Math.max(0, cl * 0.55 - i) / (cl * 0.55) : 0; if (k > th * (1 - nose ** 2.2 * 0.72)) continue; const v = k / th, win = v > 0.45 && v < 0.78 && (nose > 0.2 ? nose < 0.62 : i % Math.round(6 * K) > 1.4 * K && i > 2 && i < cl - 5); train.put(x, th - k, win ? ink(v > 0.65 ? '#5a86b4' : '#2c4a78') : v < 0.16 ? ink('#4a4a66') : v < 0.34 ? ink('#e04a4a') : v > 0.92 ? ink('#ffffff') : ink('#e8eef6')); }
      const trainPic = train.canvas(), passing = (ctx, t) => { const u = ((t + 4) * 13) % (W + train.w + 260 * K); ctx.drawImage(trainPic, Math.round(u - train.w), ry - th - 1); };
      // Routes 34 and 35: a paved way between lawns and flower beds.
      paintForest(p, base + 1, 5 * K, 2, inks('#3a7440', '#549046', '#7cb052', '#aace66', '#d8e88a'), 452, (x) => (Math.abs(x - cx) < 14 * K ? -14 * K : 1 * K));
      const lawn = inks('#549838', '#70b044', '#90c853', '#b2dc6a', '#d8f090'), pave = inks('#9a7858', '#b89672', '#d4b48c', '#ead0a6', '#f8e8c4', '#fff8e0');
      const way = (y) => { const d = y - base + 0.75; return [cx + 0.05 * d, 0.58 * d + 2 * K]; };
      paintGround(p, base, cx, 165 * K, (x, y, X, Z, d) => {
        const [c, half] = way(y), e = half - Math.abs(x - c), far = clamp01(1 - d / (26 * K)) * 0.3;
        if (e > 0) { if (e < 1 + d * 0.05) return tone(pave, e < 1 ? 0.1 : 0.95); const t = tileAt((x - c) / d + (Math.floor(Z / 0.29) & 1) * 0.145, Z, d, 0.29); return tone(pave, clamp01((t.edge ? 0.12 : 0.52 + (t.far ? 0 : (hash(t.i, t.j, 5) - 0.5) * 0.34)) + far * 0.5), x, y, 0.4); }
        return tone(lawn, clamp01(0.36 + (fbm(X * 2.4, Z * 1.8, 3) - 0.5) * 0.85 + far + (d > 10 && hash(x, y >> 1, 12) > 0.93 ? 0.18 : 0) - (e > -2 ? 0.22 : 0)), x, y, 0.5);
      });
      const petals = [inks('#c03a3a', '#f4706a', '#ffd0b0'), inks('#c88a1c', '#ffcc48', '#fff2a8'), inks('#b8508a', '#f48cc0', '#ffe0f0')];
      const bed = (x, y, rx, r2, n) => { paintShade(p, x, y + 1, rx + 2, r2 + 2, ink('#5a3f28'), 0.75); for (let i = 0; i < rx * r2 * 0.6; i++) { const a = roll(0, 6.283), r = Math.sqrt(roll()), qx = x + Math.cos(a) * r * rx, qy = y + Math.sin(a) * r * r2, c = petals[(n + (i % 7 === 0 ? 1 : 0)) % 3]; p.put(qx, qy + 1, lawn[0]); p.put(qx, qy, c[2]); p.put(qx - 1, qy, c[1]); p.put(qx + 1, qy, c[1]); p.put(qx, qy - 1, c[1]); p.put(qx - 1, qy + 1, c[0]); } };
      bed(W * 0.27, hy + 17 * K, 25 * K, 3.8 * K, 1); bed(W * 0.77, hy + 11 * K, 25 * K, 3 * K, 0); bed(W * 0.05, hy + 46 * K, 25 * K, 7 * K, 0); bed(W * 0.985, hy + 74 * K, 25 * K, 8 * K, 2);
      const crown = inks('#2f6234', '#437c38', '#649a42', '#8cb850', '#b8d468', '#dcec90');
      for (const [x, y, h, n] of [[0.235, 6, 32, 1], [0.72, 6, 30, 2], [0.145, 9, 42, 3], [0.835, 8, 38, 4], [0.05, 14, 54, 5], [0.945, 14, 52, 6]]) { paintShade(p, W * x + 3, hy + y * K, h * 0.42 * K, 3 * K, BLADES[0], 0.42); paintTree(p, W * x, hy + y * K, h * K, crown, BARK, 460 + n); }
      const iron = inks('#2f3a4a', '#4e5e70', '#8494a0', '#c4d0d0');
      for (const [d, sz] of [[10, 0.55], [21, 0.85], [44, 1.35]]) for (const i of [-1, 1]) { if (i > 0 && d > 15 && d < 60) continue; const y = Math.round(base + d * K), [c, half] = way(y), x = Math.round(c + i * (half + 4 * sz * K)), z = sz * K; paintShade(p, x + z, y, 4 * z, 1.4 * z, BLADES[0], 0.45); paintColumn(p, x, y - 27 * z, y, Math.max(1, 1.2 * z), iron, { base: 0.5 }); p.rect(x - 3 * z, y - 2 * z, 6 * z, 2 * z, iron[1]); paintBall(p, x, y - 30 * z, 4 * z, inks('#d8b868', '#f8e4a4', '#fffbe0')); p.rect(x - 3 * z, y - 35 * z, 6 * z, 1.4 * z, iron[1]); }
      plantMeadow(p, s, (x, y, m) => { const [c, half] = way(y); return Math.abs(x - c) < half + m; }, inks('#549838', '#74b448', '#c4e67c'), petals, 37);
      const tall = []; grassPatch(tall, W * 0.17, hy + 34 * K, W * 0.12, 6 * K, 6 * K, hy, K, roll, W); grassPatch(tall, W * 0.0, H * 0.92, W * 0.09, 12 * K, 9 * K, hy, K, roll, W);
      return [sky.canvas(), cloudBank(W, hy, 5, [0.3, 0.3], 54 * K, warm, 4520, 1), back.canvas(), passing, p.canvas(), swaying(tall, inks('#3f8034', '#5c9c3e', '#84ba4c', '#b0d662', '#e0f090'), K, 23)];
    },
    pad(px, side) { grassPad(px, side, inks('#70b044', '#8cc550', '#a8d662', '#c4e678', '#dcf296', '#f2fabc'), inks('#3f8034', '#5c9c3e', '#84ba4c', '#b0d662', '#e0f090'), inks('#7a5636', '#a07646', '#c4985c', '#e2bc7c')); },
  },

  // ---------- National Park: flower beds, a fountain and the Bug-Catching Contest ----------
  nationalpark: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(4601), cx = Math.round(W * 0.47), f = 165 * K;
      paintSky(sky, hy + 3, inks('#1f86e0', '#3a9aec', '#5cb0f4', '#86c8f8', '#b2defa', '#dcf2fc'));
      paintHills(p, hy + 4, (x) => hy + 2 - 25 * K * clamp01((x - W * 0.3) / (W * 0.5)) ** 1.1 - 10 * K * clamp01(1 - x / (W * 0.4)) - noise(x * 0.02, 5) * 5 * K, inks('#3f9a4c', '#55b050', '#74c45a', '#9ad86c', '#c4ec8c'), 6, 0.42);
      paintForest(p, hy + 4, 5.5 * K, 2, inks('#1a6a4a', '#24804a', '#3c9c4c', '#66bc56', '#9cd868'), 462, (x) => (x < W * 0.4 ? 7 * K * (1 - x / (W * 0.4)) : (x - W * 0.6) / (W * 0.4) * 9 * K) + 2 * K * noise(x * 0.04, 4) - (Math.abs(x - cx) < W * 0.09 ? 6 * K : 0));
      const lawn = inks('#3a9a42', '#50b04a', '#6cc454', '#8ed868', '#b8ec88'), pave = inks('#9c8468', '#bca282', '#d8c09a', '#ecd8b4', '#f8ecd0', '#fffaec'), hedge = inks('#17543a', '#1f6c40', '#30884a', '#50a850', '#80c85e', '#b4e47c');
      const py = hy + 17 * K, plaza = (x, y) => inOval(x, y, cx, py, 62 * K, 12.5 * K), half = (d) => 0.5 * d + K;
      paintGround(p, hy + 2, cx, f, (x, y, X, Z, d) => {
        const q = plaza(x, y), e = Math.max((1 - q) * 30 * K, y > py ? half(d) - Math.abs(x - cx) : -99), far = clamp01(1 - d / (26 * K)) * 0.25;
        if (e > 0) { if (e < 1 + d * 0.04) return tone(pave, e < 1 ? 0.05 : 1); const t = tileAt(X + (Math.floor(Z / 0.26) & 1) * 0.2, Z, d, 0.4), jn = d > 9 && (joint(X + (Math.floor(Z / 0.26) & 1) * 0.2, 0.4, 1 / d) || (Z / d < 0.13 && joint(Z, 0.26, Z / d))); return tone(pave, clamp01((jn ? 0.16 : 0.56 + (t.far ? 0 : (hash(t.i, Math.floor(Z / 0.26), 5) - 0.5) * 0.3)) + (fbm(X * 3, Z * 3, 4) - 0.5) * 0.12), x, y, 0.35); }
        return tone(lawn, clamp01(0.38 + (fbm(X * 2.4, Z * 1.8, 3) - 0.5) * 0.75 + far + (d > 10 && hash(x, y >> 1, 12) > 0.93 ? 0.18 : 0) - (e > -2 ? 0.2 : 0)), x, y, 0.5);
      });
      // Trees; the big one on the right gives shade to a bench.
      for (const [x, y, h, n] of [[0.3, 5, 32, 1], [0.66, 5, 32, 2], [0.2, 7, 42, 3], [0.77, 6, 44, 4], [0.09, 11, 56, 5], [0.905, 11, 66, 6], [-0.01, 16, 66, 7], [1.03, 17, 72, 8]]) { paintShade(p, W * x + 3, hy + y * K, h * 0.46 * K, 3.4 * K, hedge[0], 0.45); paintTree(p, W * x, hy + y * K, h * K, LEAVES, BARK, 470 + n); }
      // Low hedges with beds of orange and yellow flowers.
      const petals = [inks('#d0641c', '#ff9c38', '#fff0a0'), inks('#d89a18', '#ffd83c', '#c87820'), inks('#c8407a', '#ff88b0', '#fff0c0')];
      const bloom = (x, y, r, c) => { if (r < 1.6) { p.put(x, y, c[2]); for (const [a, b] of [[-1, 0], [1, 0], [0, -1]]) p.put(x + a, y + b, c[1]); p.put(x, y + 1, c[0]); return; } for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) if (Math.hypot(j, k) <= r * 0.6) p.put(x + Math.cos(a) * r * 0.9 + k, y + Math.sin(a) * r * 0.75 + j, c[Math.sin(a) > 0.3 ? 0 : 1]); } p.rect(x - r * 0.4, y - r * 0.4, r * 0.9, r * 0.9, c[2]); };
      const bed = (x, y, w, h, c, r, n) => { paintShade(p, x, y + h * 0.5, w * 1.05, h * 0.6, hedge[0], 0.5); for (let i = 0; i < w / (h * 0.32); i++) paintLeaves(p, x - w * 0.88 + (i + 0.5) * (w * 1.76 / Math.floor(w / (h * 0.32) + 1)), y - h * 0.12, h * 0.75, h * 0.62, hedge, 480 + n + i, 0.46); for (let i = 0; i < (w * h) / (r * r * 9 + 5); i++) bloom(x + roll(-0.9, 0.9) * w, y + roll(-0.62, 0.32) * h, r, petals[(c + (i % 6 === 0 ? 1 : 0)) % 3]); };
      bed(W * 0.285, hy + 11 * K, 25 * K, 6 * K, 1, 1, 1); bed(W * 0.665, hy + 9 * K, 23 * K, 5.5 * K, 0, 1, 20); bed(W * 0.17, hy + 26 * K, 34 * K, 9 * K, 0, 1.6 * K, 40); bed(W * 0.02, hy + 52 * K, 34 * K, 13 * K, 1, 2.3 * K, 60); bed(W * 0.99, hy + 72 * K, 27 * K, 13 * K, 2, 2.3 * K, 80);
      // The fountain: a round basin with a stone Poké Ball in it.
      const stone = inks('#6a7a90', '#94a4b6', '#bccad6', '#e0e9ee', '#ffffff'), water = inks('#2a86c0', '#48a8d8', '#80cce8', '#c0ecf6', '#ffffff'), fy = Math.round(py - 2 * K), R = 25 * K, r2 = 5 * K;
      paintShade(p, cx, fy + 5 * K, R * 1.12, r2 * 1.1, pave[0], 0.55);
      for (let j = Math.floor(-r2); j < r2 + 6 * K; j++) for (let i = Math.floor(-R); i < R; i++) { const q = Math.hypot(i / R, j / r2), low = Math.hypot(i / R, (j - 5 * K) / r2); if (q < 1) p.put(cx + i, fy + j, q > 0.88 ? stone[4] : q > 0.82 ? stone[1] : tone(water, clamp01(0.4 - j / r2 * 0.12 + (noise(i * 0.12, j * 0.8, 4) - 0.5) * 0.6), i & 3, j & 3, 0.6)); else if (j > 0 && (low < 1 || Math.abs(i) < R)) { if (low < 1 || j < 5 * K * Math.sqrt(Math.max(0, 1 - (i / R) ** 2))) p.put(cx + i, fy + j, tone(stone, clamp01(0.62 - (i / R) * 0.35 - (i % Math.round(6 * K) === 0 ? 0.28 : 0)))); } }
      paintColumn(p, cx, fy - 13 * K, fy + K, 3 * K, stone, { base: 0.62 }); paintBand(p, cx, fy - 14 * K, 6 * K, 2 * K, stone);
      const br = 7 * K, bly = fy - 20 * K; for (let y = Math.floor(bly - br); y <= bly + br; y++) for (let x = Math.floor(cx - br); x <= cx + br; x++) { const u = (x + 0.5 - cx) / br, v = (y + 0.5 - bly) / br, q = 1 - u * u - v * v; if (q <= 0) continue; const l = 0.34 - (u * 0.45 + v * 0.6) * 0.55 + Math.sqrt(q) * 0.36, core = Math.hypot(u, v); p.put(x, y, core < 0.2 ? stone[4] : core < 0.33 || Math.abs(v) < 0.09 ? stone[0] : tone(v < 0 ? inks('#a83038', '#d84a48', '#f47c6c', '#ffb8a4') : stone, clamp01(l), x, y, 0.3)); }
      const jets = [-15, -9, 9, 14].map((x, i) => pouring(Math.round(cx + x * K), Math.round(fy - (i % 3 ? 9 : 6) * K), Math.round(fy + K), Math.max(2, Math.round(1.6 * K)), ['#ffffff', '#d0f0fa', '#90d4ec'], 15 + i));
      // Lamps, a bench, and flags for the contest.
      const iron = inks('#2c4450', '#47636c', '#7a9698', '#bcd0c8');
      const lamp = (x, y, z) => { x = Math.round(x); y = Math.round(y); paintShade(p, x + z, y, 5 * z, 1.5 * z, hedge[0], 0.45); paintColumn(p, x, y - 32 * z, y, Math.max(1, 1.2 * z), iron, { base: 0.55 }); p.rect(x - 2.6 * z, y - 2 * z, 5 * z, 2 * z, iron[1]); for (let k = 0; k < 8 * z; k++) { const w = (2.2 + k / z * 0.24) * z; for (let i = Math.floor(-w); i < w; i++) p.put(x + i, y - 32 * z - k, i < -w + 1 || i > w - 2 ? iron[1] : tone(inks('#cfe4ec', '#f4fbfc', '#ffffff'), 0.6 - i / w * 0.4)); } p.rect(x - 5 * z, y - 41 * z, 10 * z, 1.6 * z, iron[1]); p.rect(x - 2.6 * z, y - 42.6 * z, 5 * z, 1.6 * z, iron[2]); };
      const L = [[cx - 52 * K, hy + 9 * K, 0.72 * K], [cx + 50 * K, hy + 9 * K, 0.72 * K]]; for (const l of L) lamp(...l); lamp(W * 0.325, hy + 40 * K, 1.2 * K);
      const flags = inks('#f0544c', '#ffd23c', '#4aa8f0', '#6cd05c'); for (let i = 0; i <= 100; i++) { const t = i / 100, x = L[0][0] + (L[1][0] - L[0][0]) * t, y = L[0][1] - 29 * K + Math.sin(t * Math.PI * 2 - 1.57) * -3 * K + 3 * K; p.put(x, y, ink('#ffffff')); if (i % 10 === 5) for (let k = 0; k < 5 * K; k++) for (let j = -2.4 * K * (1 - k / (5 * K)); j < 2.4 * K * (1 - k / (5 * K)); j++) p.put(x + j, y + 1 + k, flags[Math.floor(i / 10) % 4]); }
      const bx = W * 0.79, b0 = hy + 12 * K; paintShade(p, bx + 11 * K, b0 + K, 15 * K, 2 * K, hedge[0], 0.5); for (const i of [2, 20]) p.rect(bx + i * K, b0 - 4 * K, 2 * K, 5 * K, iron[1]); p.rect(bx, b0 - 5 * K, 24 * K, 1.8 * K, stone[4]); p.rect(bx, b0 - 3.2 * K, 24 * K, 1, stone[1]); p.rect(bx, b0 - 10 * K, 24 * K, 3 * K, stone[3]);
      plantMeadow(p, s, (x, y, m) => plaza(x, y) < 1.1 || (y > py && Math.abs(x - cx) < half(y - hy - 2) + m), inks('#3a9a42', '#58b84e', '#aee880'), [petals[1], inks('#c9d8f2', '#ffffff', '#ffd84d')], 38);
      const tall = []; grassPatch(tall, W * 0.13, hy + 82 * K, W * 0.1, 7 * K, 8 * K, hy, K, roll, W); if (H > W) grassPatch(tall, W * 0.9, hy + 100 * K, W * 0.12, 8 * K, 8 * K, hy, K, roll, W);
      const wings = [['#fff6c0', '#ffd23c', 0], ['#ffc4dc', '#f07ab0', 2], ['#d4ecff', '#6cb0f4', 4]], butterflies = (ctx, t) => wings.forEach(([a, b, q], i) => { const x = Math.round(W * (0.24 + i * 0.09) + Math.sin(t * 0.33 + q) * W * 0.09), y = Math.round(hy + (10 + i * 9) * K + Math.sin(t * 0.9 + q) * 7 * K), o = Math.floor(t * 5 + i) & 1 ? 2 : 1; ctx.fillStyle = a; ctx.fillRect(x - o, y - 1, o, 2); ctx.fillRect(x + 1, y - 1, o, 2); ctx.fillStyle = b; ctx.fillRect(x - 1, y + 1, 1, 1); ctx.fillRect(x + 1, y + 1, 1, 1); ctx.fillStyle = '#5a4a54'; ctx.fillRect(x, y - 1, 1, 3); });
      return [sky.canvas(), cloudBank(W, hy, 5, [0.36, 0.3], 56 * K, CLOUDS, 4620, 1.3), p.canvas(), ...jets, glinting([[cx - 12 * K, fy + K, 8 * K], [cx + 9 * K, fy + 2 * K, 9 * K], [cx - 2 * K, fy + 3 * K, 8 * K]], ['#ffffff']), swaying(tall, BLADES, K, 25), butterflies, falling(7, W, H, ['#ff9c38', '#ffd83c'], 7, 5, 14)];
    },
    pad(px, side) {
      grassPad(px, side, inks('#50b04a', '#6cc454', '#8ad664', '#a8e67c', '#c8f29c', '#e6fac0'), BLADES, inks('#7a5636', '#a07646', '#c4985c', '#e2bc7c'));
      const z = px.w / 120, c = [inks('#d0641c', '#ff9c38', '#fff0a0'), inks('#d89a18', '#ffd83c', '#c87820')];
      for (const [a, k] of [[0.5, 0], [0.72, 1], [2.5, 0], [2.68, 1], [3.6, 1], [5.8, 0]]) { const x = px.w / 2 + Math.cos(a) * 54 * z, y = (12.5 + Math.sin(a) * 10) * z - z; for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px.rect(x + i * z, y + j * z, Math.max(1, z), Math.max(1, z), c[k][j > 0 ? 0 : 1]); px.rect(x, y, Math.max(1, z), Math.max(1, z), c[k][2]); }
    },
  },

  // ---------- Burned Tower: charred beams under the open sky ----------
  burnedtower: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), sky = new Pix(W, H), roll = dice(4701), cx = Math.round(W * 0.48), f = 165 * K;
      const char = inks('#0b090c', '#17131a', '#262027', '#3a3036', '#544548', '#74605c', '#9a8274'), wood = inks('#1c1416', '#34251f', '#523a2a', '#765438', '#9c7450', '#c29a6c', '#e4c494');
      paintSky(sky, hy, inks('#1f78d4', '#3a90e4', '#64acf0', '#98ccf6', '#d0e8fa'));
      // Burnt boards stand along the back; above their broken edge is the sky.
      const edge = (x) => hy * 0.27 + (noise(x * 0.028, 3, 5) - 0.5) * hy * 0.42 - (hash(Math.floor(x / (5 * K)), 2, 7) - 0.5) * 9 * K + (Math.abs(x - cx - 10 * K) < 60 * K ? hy * 0.1 : -hy * 0.05);
      for (let x = 0; x < W; x++) { const n = Math.floor(x / (6 * K)), q = (x / (6 * K)) % 1, e = edge(x); for (let y = Math.max(0, Math.floor(e)); y < hy + 4; y++) { const v = (y - e) / (hy - e), low = clamp01((y - hy * 0.55) / (hy * 0.45)), gone = hash(n, 5, 9) > 0.86 && v > 0.25 && v < 0.62; let l = 0.14 + low * 0.3 + (hash(n, 1, 4) - 0.5) * 0.18 + (noise(x * 0.5, y * 0.05, 5) - 0.5) * 0.24; if (q < 0.1) l = 0.02; if (y - e < 1.5) l += 0.24; p.put(x, y, gone ? char[0] : tone(low + noise(x * 0.06, y * 0.09, 6) * 0.7 > 0.98 ? wood : char, clamp01(l), x, y, 0.35)); } }
      const beam = (ax, ay, bx, by, w, pal, seed) => { const len = Math.hypot(bx - ax, by - ay), nx = (ay - by) / len, ny = (bx - ax) / len, up = Math.abs(nx) > Math.abs(ny); const c = [[ax + nx * w, ay + ny * w], [bx + nx * w, by + ny * w], [bx - nx * w, by - ny * w], [ax - nx * w, ay - ny * w]]; p.poly(c, (x, y) => { const s = ((x - ax) * nx + (y - ay) * ny) / w, t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / (len * len), crack = noise(t * len * 0.09, s * 3, seed); return tone(crack > 0.64 ? pal : char, clamp01(0.42 + (up ? (nx > 0 ? s : -s) * -0.28 : (ny > 0 ? -s : s) * 0.28) + (crack - 0.5) * 0.5), x, y, 0.3); }); };
      for (const y of [0.5, 0.78]) beam(0, hy * y, W, hy * y + 2 * K, 2.2 * K, wood, 5);
      for (const x of [0.335, 0.6, 0.735]) beam(W * x, hy * (0.16 + (x * 7) % 0.2), W * x + 2 * K, hy + 5 * K, 3 * K, wood, 6 + x * 9);
      // The floor: scorched boards, with a hole down to the cellar.
      const hx = W * 0.3, h0 = hy + 23 * K, hole = (x, y) => inOval(x, y, hx, h0, 54 * K, 10 * K) + (noise(Math.floor(x / (4 * K)) * 0.7, y * 0.3, 5) - 0.5) * 0.7;
      const lx = cx + 6 * K, l0 = hy + 26 * K;
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => {
        const l = clamp01(1.15 - inOval(x, y, lx, l0, W * 0.27, 52 * K)), n = Math.floor(Z / 0.2), wide = Z / d, scorch = fbm(X * 1.3 + 4, Z * 1.1, 8), q = hole(x, y);
        if (q < 1) { const v = clamp01((y - h0 + 11 * K) / (20 * K)); return hole(x, y - 3 * K) >= 1 ? tone(wood, 0.26 + l * 0.2) : tone(inks('#08080e', '#0f1018', '#1a1d28', '#2a303c'), clamp01(v * 0.6 + (noise(x * 0.1, y * 0.3, 4) - 0.5) * 0.4), x, y, 0.6); }
        let v = 0.24 + l * 0.44 + (d > 10 ? (hash(n, Math.floor((X + hash(n, 1) * 3) / 1.7), 4) - 0.5) * 0.24 + (noise(X * 2, Z * 34, 5) - 0.5) * 0.24 : 0) - (q < 1.12 ? 0.2 : 0); if (wide < 0.09 && joint(Z, 0.2, wide)) return char[0];
        return tone(scorch > 0.56 ? char : wood, clamp01(v + (scorch > 0.56 ? 0.05 : 0)), x, y, 0.4);
      });
      // Fallen beams, rubble and two old statues' blocks.
      beam(W * 0.115, hy + 25 * K, W * 0.265, hy * 0.3, 4.4 * K, wood, 21); beam(W * 0.2, hy + 17 * K, W * 0.03, hy * 0.42, 3.4 * K, wood, 22); beam(W * 0.955, hy + 22 * K, W * 0.8, hy * 0.24, 4.8 * K, wood, 23); beam(W * 0.71, hy + 10 * K, W * 0.86, hy * 0.62, 3 * K, wood, 24);
      beam(W * 0.05, 0, W * 0.05, hy + 26 * K, 6 * K, wood, 25); beam(W * 0.945, 0, W * 0.945, hy + 21 * K, 6 * K, wood, 26); beam(0, 7 * K, W * 0.24, 3 * K, 4 * K, wood, 27); beam(W * 0.76, 2 * K, W, 7 * K, 4 * K, wood, 28);
      const plank = (x, y, w, h, a, n) => { paintShade(p, x, y + h, w * 0.55, h * 1.4, char[0], 0.5); beam(x - (w / 2) * Math.cos(a), y - (w / 2) * Math.sin(a), x + (w / 2) * Math.cos(a), y + (w / 2) * Math.sin(a), h, wood, n); };
      for (const [x, y, w, h, a, n] of [[0.42, 9, 22, 1.4, 0.1, 1], [0.37, 6, 15, 1.2, -0.2, 2], [0.585, 7, 18, 1.4, -0.12, 3], [0.65, 9, 15, 1.3, 0.24, 4], [0.14, 46, 30, 2.4, 0.16, 5], [0.05, 53, 26, 2.2, -0.3, 6], [0.97, 56, 34, 2.6, 0.2, 7], [0.48, 84, 26, 2.2, -0.08, 8]]) plank(W * x, hy + y * K, w * K, h * K, a, 40 + n);
      for (let i = 0; i < 60; i++) { const t = roll() ** 1.3, x = roll(0, W), y = hy + 8 * K + t * (H - hy), r = 1 + t * 2.8 * K; if (hole(x, y) > 1.2) paintRock(p, x, y, r, r * 0.7, i % 3 ? char.slice(1) : wood, 4720 + i); }
      paintBeam(p, cx + 40 * K, 0, 15 * K, lx, l0 + 24 * K, 66 * K, ink('#fff2d0'), 0.26); paintBeam(p, W * 0.33, hy * 0.05, 6 * K, W * 0.23, hy + 42 * K, 28 * K, ink('#fff2d0'), 0.15);
      // Embers that still glow under the ash.
      const embers = [[0.43, 11, 7], [0.115, 49, 11], [0.655, 11, 7], [0.95, 60, 12], [0.225, 19, 7]].map(([x, y, r]) => { const X = Math.round(W * x), Y = Math.round(hy + y * K); for (let i = 0; i < r; i++) p.put(X + roll(-r, r) * 0.8, Y + roll(-2, 2), ink(i % 3 ? '#e8602c' : '#ffc05a')); return [X, Y, Math.round(r * K), ink('#ff6a2c'), 0.5]; });
      return [sky.canvas(), cloudBank(W, hy, 4, [0.3, 0.25], 60 * K, CLOUDS, 4740, 1.6), p.canvas(), glowing(embers, 0.8), floating(16, W * 0.1, hy * 0.7, W * 0.8, H * 0.4, ['#ff9a4a', '#ffd08a'], 0.05, 5), floating(40, cx - 40 * K, 0, 100 * K, H * 0.7, ['#fff6dc', '#e8d8b8'], 0.035, 9)];
    },
    pad(px) {
      const wood = inks('#1c1416', '#34251f', '#523a2a', '#765438', '#9c7450', '#c29a6c', '#e4c494');
      paintDisc(px, {
        thick: 6.5, shadow: 0.5,
        top: (u, v, x, y) => { const row = Math.floor((v + 1) * 4.2), r = Math.hypot(u, v), j = ((v + 1) * 4.2) % 1, burnt = fbm(u * 2.4 + 9, v * 3, 6); if (r > 0.95) return tone(wood, v > 0 ? 0.92 : 0.5); if (j < 0.14 || Math.abs(((u + hash(row, 3) * 2) % 0.9) - 0.45) < 0.008) return wood[0]; return tone(wood, clamp01(0.58 + (hash(row, 5) - 0.5) * 0.2 + (noise(x * 0.09, y * 1.7, 4) - 0.5) * 0.34 - (burnt > 0.58 ? 0.34 : 0)), x, y, 0.35); },
        side: (u, k, x, y) => (x % 11 < 1 || k > 0.92 ? wood[0] : tone(wood, clamp01(0.46 - k * 0.26 - u * 0.15 + (noise(x * 0.3, y * 0.9, 5) - 0.5) * 0.4))),
      });
    },
  },

  // ---------- Whirl Islands: four islands among the whirlpools ----------
  whirlislands: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), p = new Pix(W, H), roll = dice(4801), cx = Math.round(W * 0.48), f = 165 * K, hs = Math.round(hy - 2 * K);
      paintSky(sky, hs + 1, inks('#1c6aa8', '#2f84bc', '#4e9fcc', '#7abcd8', '#acd6de', '#dceee2'));
      const grey = inks('#7ea2b8', '#a0c0cc', '#c4dadc', '#e4f0ea', '#ffffff');
      const sea = inks('#04283e', '#073c56', '#0c5470', '#14708a', '#2590a4', '#4cb4bc', '#90dad4', '#e4fbf2');
      const pools = [[W * 0.33, hy + 15 * K, 54 * K, 9.5 * K], [W * 0.505, hy + 57 * K, 78 * K, 20 * K], [W * 0.93, hy + 9 * K, 40 * K, 6 * K], [W * 0.06, hy + 48 * K, 52 * K, 13 * K]];
      if (H > W) pools.push([W * 0.12, H * 0.9, 74 * K, 24 * K]);
      const seaAt = (x, y) => { // the swell bends around each whirlpool
        const d = y - hs + 0.75, X = (x - cx) / d, Z = f / d, t = (y - hs) / (H - hs), n = noise(X * 3 + noise(X, Z, 3) * 2, Z * 8, 4) * 0.6 + noise(X * 8, Z * 22, 5) * 0.4; let v = 0.55 - t * 0.2 + (n - 0.5) * 0.46;
        for (const [a, b, rx, ry] of pools) { const q = inOval(x, y, a, b, rx, ry); if (q < 1.5) { const w = clamp01((1.5 - q) * 1.6), ring = Math.sin(q * 15 + Math.atan2((y - b) / ry, (x - a) / rx)); v = v * (1 - w) + w * (0.4 + ring * 0.13); } } return v;
      };
      paintGround(p, hs, cx, f, (x, y) => (y === hs ? sea[6] : tone(sea, clamp01(seaAt(x, y)), x, y, 0.5)));
      // The islands: steep rock with a cave each and a little green on top.
      const rock = inks('#1f2430', '#38404e', '#566070', '#7a8490', '#a2aaac', '#ccd0c4', '#ece8d4'), green = inks('#2a6a48', '#3f8a4e', '#66ac58', '#9ccc70');
      const isle = (x, w, h, cave, n) => {
        const base = Math.round(hs + w * 0.06 + 2 * K), top = (i) => h * (1 - Math.abs(i / w) ** 2.6) * (0.74 + noise(i * 0.07 / K + n * 9, n, 5) * 0.42);
        for (let i = Math.floor(-w); i < w; i++) { const t = top(i), slope = top(i + 3) - top(i - 3); for (let k = 0; k < t; k++) { const g = t - k < 3.4 * K + noise(i * 0.3, n) * 3 * K - 1.6 * K; p.put(x + i, base - k, g ? tone(green, clamp01(0.62 + slope * 0.05 + (hash(i, k, 4) - 0.5) * 0.5)) : tone(rock, clamp01(0.42 + slope * 0.07 + (noise(i * 0.22, k * 0.09, n + 3) - 0.5) * 0.7 - (k < 2 * K ? 0.25 : 0)), i & 3, k & 3, 0.35)); } }
        if (cave) paintTunnel(p, x + cave * w, base + 1, w * 0.17, h * 0.5, inks('#04070d', '#0a121c', '#14202c'), rock[1]);
        for (let i = Math.floor(-w * 1.05); i < w * 1.05; i++) { const q = noise(i * 0.2, n, 6); if (q > 0.3) p.put(x + i, base + 1, ink('#e4fbf2')); if (q > 0.55) p.put(x + i, base + 2, ink('#90dad4')); }
      };
      isle(W * 0.17, 30 * K, 23 * K, 0.1, 1); isle(W * 0.69, 24 * K, 18 * K, -0.05, 2); isle(W * 0.91, 36 * K, 31 * K, -0.2, 3); isle(cx, 33 * K, 34 * K, 0.02, 4);
      const near = [[0.62, 6, 7, 1], [0.57, 8, 4, 2], [0.02, 18, 13, 3], [0.09, 21, 7, 4], [0.985, 38, 14, 5], [0.24, 38, 6, 6], [0.93, 47, 7, 7]];
      for (const [x, y, r, n] of near) { const X = W * x, Y = hy + y * K; paintRock(p, X, Y, r * K, r * 0.95 * K, rock, 4820 + n, -0.5, -0.8); for (let i = Math.floor(-r * 1.15 * K); i < r * 1.15 * K; i++) { const w = r * 0.42 * K * Math.sqrt(Math.max(0, 1 - (i / (r * 1.15 * K)) ** 2)) * 0.5 + r * 0.24 * K; p.put(X + i, Y + w, sea[7]); if (noise(i * 0.3, n) > 0.4) p.put(X + i, Y + w + 1, sea[6]); } }
      // The whirlpools turn: arms of foam that wind toward a dark eye.
      const spin = pools.map(([x, y, rx, ry], n) => { const arms = 3, F = 10, dir = n % 2 ? -1 : 1; return [_frames(F, (k) => { const g = new Pix(rx * 2, ry * 2); for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) { const u = (i + 0.5 - rx) / rx, v = (j + 0.5 - ry) / ry, r = Math.hypot(u, v); if (r > 1 || r < 0.02) continue; const a = Math.atan2(v, u) * dir, m = (((a / 6.2832) * arms + Math.log(r + 0.06) * 1.5 - k / F) % 1 + 1) % 1, rag = noise(i * 0.35, j * 0.8, n) * 0.18; if (r < 0.15) g.put(i, j, sea[r < 0.1 ? 0 : 1]); else if (m < 0.13 + rag * (1.2 - r) && r < 0.97 - rag) g.put(i, j, sea[m < 0.07 ? 7 : 6]); else if (m < 0.3 && r < 0.9) g.veil(i, j, sea[5], 0.5); else if (m > 0.78 && r < 0.86) g.veil(i, j, sea[0], 0.4); } return g; }), Math.round(x - rx), Math.round(y - ry)]; });
      const turning = (ctx, t) => spin.forEach(([pics, x, y], i) => ctx.drawImage(pics[Math.floor(t * 4 + i * 3) % 10], x, y));
      const spots = []; for (let i = 0; i < 80; i++) { const t = roll() ** 1.4, x = roll(0, W), y = hs + 4 * K + t * (H - hs - 6 * K); if (!pools.some(([a, b, rx, ry]) => inOval(x, y, a, b, rx, ry) < 1.05) && !near.some(([a, b, r]) => inOval(x, y, W * a, hy + b * K, r * 1.3 * K, r * 1.1 * K) < 1) && y > hy + 5 * K) spots.push([x, y, 2 + t * 9 * K]); }
      return [sky.canvas(), cloudBank(W, hs, 6, [0.45, 0.35], 60 * K, grey, 4840, 2.2), p.canvas(), glinting(spots, ['#e4fbf2', '#90dad4']), turning];
    },
    pad(px) { // a flat rock with foam around it
      const rock = inks('#38404e', '#566070', '#7a8490', '#a2aaac', '#ccd0c4', '#ece8d4'), foam = inks('#4cb4bc', '#90dad4', '#e4fbf2', '#ffffff');
      paintDisc(px, {
        thick: 6.5, shadow: 0.3,
        top: (u, v, x, y) => { const [gap, id] = pebble(u * 3.2, v * 2, 7), r = Math.hypot(u, v), moss = fbm(u * 2 + 5, v * 2.4, 9) > 0.58; if (r > 0.94) return tone(rock, v > 0 ? 0.95 : 0.45); return tone(moss ? inks('#2a6a48', '#3f8a4e', '#66ac58', '#9ccc70', '#c4e48c') : rock, clamp01(0.58 + (id - 0.5) * 0.2 - (gap < 0.05 ? 0.3 : 0) + (fbm(x * 0.2, y * 0.5, 3) - 0.5) * 0.45), x, y, 0.4); },
        side: (u, k, x, y) => (k > 0.6 + noise(x * 0.25, 4) * 0.3 ? foam[Math.floor(hash(x >> 1, y, 3) * 2) + 1] : tone(rock, clamp01(0.42 - k * 0.3 - u * 0.12 + (noise(x * 0.3, y * 0.5, 5) - 0.5) * 0.5))),
      });
    },
  },

  // ---------- Lake of Rage: rain without end ----------
  lakeofrage: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(4901), cx = Math.round(W * 0.5), f = 165 * K, hs = Math.round(hy + 2 * K);
      paintSky(sky, hy + 3, inks('#38465e', '#465872', '#5a6e88', '#74899e', '#94a6b2', '#b4c2c4'));
      const storm = inks('#2c374e', '#3c4a62', '#52637a', '#6f8296', '#94a6b2');
      paintPeaks(p, hs, [[W * 0.16, 36 * K, 62 * K], [W * 0.37, 25 * K, 50 * K], [W * 0.63, 33 * K, 58 * K], [W * 0.87, 40 * K, 64 * K]], inks('#46586e', '#566a80', '#6a8092', '#8498a4'), null, 11);
      const needles = inks('#10282e', '#183a3a', '#245044', '#38684e', '#568458', '#80a468'), bark = inks('#1f1a20', '#382c2c', '#544038'), farPine = inks('#203c44', '#2c4e52', '#3c6460', '#52796c');
      for (let i = 0; i < 40; i++) { const x = (i + roll(0.1, 0.9)) * (W / 40); paintPine(p, x, hs + 1, roll(11, 19) * K, farPine, bark, 490 + i); }
      const water = inks('#142a4a', '#1c3a60', '#284e78', '#3a6690', '#5480a4', '#7a9eb6', '#aac2c8');
      // The lake fills the middle; you stand on the south shore.
      const shore = (x) => hy + (47 + 17 * ((x - cx) / (W * 0.5)) ** 2 * (x < cx ? -1.5 : -0.35)) * K + (noise(x * 0.035, 4, 6) - 0.5) * 15 * K;
      const grass = inks('#1f4a3c', '#2c6042', '#3f784a', '#5a9052', '#80ac62', '#a8c67a'), mud = inks('#3a3430', '#544a3e', '#72644e', '#928264');
      paintGround(p, hs, cx, f, (x, y, X, Z, d) => {
        const e = y - shore(x), t = (y - hs) / (H - hs);
        if (e < 0) { const n = noise(X * 3 + noise(X, Z, 3) * 2, Z * 8, 4) * 0.6 + noise(X * 8, Z * 22, 5) * 0.4; return y === hs ? water[6] : e > -1.6 ? ink('#b8ccd0') : tone(water, clamp01(0.68 - t * 0.7 + (n - 0.5) * 0.46), x, y, 0.45); }
        if (e < 4 * K + noise(x * 0.1, 3) * 4 * K) return tone(mud, clamp01(0.3 + e * 0.06 + (hash(x, y, 4) - 0.5) * 0.35), x, y, 0.4);
        return tone(grass, clamp01(0.32 + (fbm(X * 2.2, Z * 1.7, 2) - 0.5) * 0.95 + (d > 10 && hash(x, y >> 1, 12) > 0.93 ? 0.2 : 0)), x, y, 0.5);
      });
      paintMirror(p, hs, 0.24, 30 * K, 2);
      // Dark pines on both sides, and the fisherman's hut.
      for (const [x, y, h, n] of [[0.27, 6, 38, 1], [0.215, 7, 47, 2], [0.72, 5, 34, 3], [0.77, 6, 42, 4], [0.155, 10, 56, 5], [0.86, 9, 54, 6], [0.09, 15, 68, 7], [0.94, 13, 66, 8], [0.02, 24, 86, 9], [1.0, 20, 82, 10]]) { for (let i = 0; i < h * 0.36 * K; i++) for (const q of [-1, 1]) p.put(W * x + q * i, hy + y * K + 1, tone(grass, 0.15 + hash(i, n) * 0.3)); paintShade(p, W * x, hy + y * K + 1, h * 0.34 * K, 2.6 * K, needles[0], 0.6); paintPine(p, W * x, hy + (y + 1) * K, h * K, needles, bark, 500 + n); }
      const hx = Math.round(W * 0.315), h0 = Math.round(hy + 7 * K), wood = inks('#33272a', '#4e3c38', '#6e564a', '#927460', '#b4967a'); paintShade(p, hx + 9 * K, h0 + K, 15 * K, 2.4 * K, needles[0], 0.55);
      paintBox(p, hx, h0, 16 * K, 8 * K, 2 * K, wood, (u, v) => (u > 0.56 && u < 0.78 && v < 0.75 ? 0.05 : u > 0.14 && u < 0.4 && v > 0.32 && v < 0.74 ? ink('#ffd98a') : v * 7 % 1 < 0.2 ? 0.25 : 0.55)); for (let k = 0; k < 7 * K; k++) p.rect(hx - 2 * K + k * 0.9, h0 - 8 * K - k, 22 * K - k * 1.8, 1, tone(inks('#263440', '#3c4e5a', '#587078'), k < 1 ? 0 : 0.4 + k / (12 * K)));
      for (const [x, y, r, n] of [[0.66, 5, 6, 1], [0.24, 21, 6, 2], [0.96, 41, 11, 3], [0.89, 46, 6, 4], [0.06, 45, 9, 5]]) { paintShade(p, W * x + 1, hy + (y + r * 0.35) * K, r * 1.2 * K, r * 0.3 * K, needles[0], 0.5); paintRock(p, W * x, hy + y * K, r * K, r * 0.8 * K, inks('#2e3644', '#48525e', '#66727a', '#8a9696', '#b0bab0'), 4920 + n); }
      for (let i = 0; i < 40; i++) { const x = roll(0, W), y = shore(x) + roll(-3, 2) * K; if (noise(x * 0.03, 8) > 0.5) paintTuft(p, x, y, roll(6, 11) * K, 3, inks('#2c5040', '#4c7a4c', '#86a860'), i, roll(-1, 1)); } // reeds
      plantMeadow(p, s, (x, y) => y < shore(x) + 9 * K, grass.slice(1, 5), null, 39, 0.01);
      const tall = []; grassPatch(tall, W * 0.04, H * 0.86, W * 0.1, 12 * K, 8 * K, hy, K, roll, W); grassPatch(tall, W * 0.97, H * 0.62, W * 0.1, 8 * K, 7 * K, hy, K, roll, W); if (H > W) grassPatch(tall, W * 0.6, H * 0.99, W * 0.16, 10 * K, 9 * K, hy, K, roll, W);
      const rings = []; for (let i = 0; i < 46; i++) { const x = roll(0, W), t = roll(), y = hs + 4 * K + t * (shore(x) - hs - 8 * K); if (y > hs + 6 * K || Math.abs(x - cx) < W * 0.14) rings.push([x, y, 3 + ((y - hs) / K) * 0.16 * K]); }
      const rain = (n, len, dark, speed, seed) => (ctx, t) => { ctx.fillStyle = dark; ctx.globalAlpha = 0.42; for (let i = 0; i < n; i++) { const u = (hash(i, 2, seed) + t * speed * (0.85 + hash(i, 3, seed) * 0.3)) % 1, y = u * (H + len * 2) - len, x = ((hash(i, 1, seed) * (W + 60) - y * 0.24) % (W + 60) + W + 60) % (W + 60) - 30; for (let k = 0; k < len; k += 2) ctx.fillRect(Math.round(x - k * 0.24), Math.round(y + k), 1, 2); } ctx.globalAlpha = 1; };
      return [sky.canvas(), cloudBank(W, hy, 7, [0.36, 0.3], 78 * K, storm, 4940, 2.6), p.canvas(), rippling(rings, '#c4d8dc', 0.9), swaying(tall, inks('#1c4438', '#2a5c42', '#40784a', '#6a9a58', '#9cc07a'), K, 27), misting(W, hs - 8 * K, 20 * K, '#a8bac4', 0.4, 5, 3), rain(46, 6, '#b8ccd8', 1.15, 4), rain(34, Math.round(11 * K), '#dce8ee', 1.5, 9)];
    },
    pad(px, side) { grassPad(px, side, inks('#2c6042', '#3f784a', '#5a9052', '#7aa85e', '#9cc070', '#bcd48a'), inks('#1c4438', '#2a5c42', '#40784a', '#6a9a58', '#9cc07a'), inks('#2e2a2a', '#463e38', '#62564a', '#807260')); },
  },

  // ---------- Mt. Mortar: waterfalls inside the mountain ----------
  mtmortar: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(5001), cx = Math.round(W * 0.47), f = 165 * K;
      const wall = inks('#17120f', '#2a211b', '#43352a', '#61503d', '#826e54', '#a59072', '#cbb998'), stone = inks('#1c1714', '#322821', '#4e4033', '#6e5c49', '#927d64', '#b7a386', '#dccdb0'), moss = inks('#22402c', '#335c36', '#4f8042', '#7ca652', '#b0cc74');
      const water = inks('#0a2c4c', '#0f426a', '#186088', '#2a82a8', '#50a8c4', '#94d2dc', '#e4f8f6');
      const lit = (x, y) => clamp01(1.05 - Math.hypot((x - cx - 30 * K) / (W * 0.44), (y - hy * 0.42) / (hy * 1.1)));
      const cave = (x, y) => inOval(x, y, cx - 48 * K, hy + 4, 27 * K, 36 * K) + (noise(x * 0.1, y * 0.1, 6) - 0.5) * 0.3;
      paintRockWall(p, 0, hy + 5, 18 * K, wall, 51, (x, y) => { const c = cave(x, y); return c < 1 ? Math.max(0, (c - 0.75) * 0.5) : 0.13 + lit(x, y) * 0.56 + (c < 1.12 ? 0.12 : 0); });
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) if (noise(x * 0.06, y * 0.09, 14) > 0.68 && p.get(x, y) !== wall[0] && cave(x, y) > 1.15) p.put(x, y, tone(moss, clamp01(0.1 + lit(x, y) * 0.6 + (hash(x, y >> 1, 3) - 0.5) * 0.4), x, y, 0.4));
      // The falls come out of clefts in the rock and end in the pool.
      const falls = [[cx + 9 * K, hy * 0.16, 21 * K, 9], [W * 0.76, hy * 0.3, 13 * K, 6], [W * 0.13, hy * 0.24, 12 * K, 9], [W * 0.955, hy * 0.42, 8 * K, 12]].map(([x, y, w, end]) => [Math.round(x), Math.round(y), Math.round(w), Math.round(hy + end * K)]);
      const shore = (x) => hy + (42 + 13 * Math.abs((x - cx + 20 * K) / (W * 0.5)) ** 1.4 * -1) * K + (noise(x * 0.04, 4, 6) - 0.5) * 16 * K;
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => {
        const e = y - shore(x), t = (y - hy) / (H - hy), l = lit(x, y - hy * 0.55), n = noise(X * 3 + noise(X, Z, 3) * 2, Z * 7, 4) * 0.6 + noise(X * 8, Z * 20, 5) * 0.4;
        if (e < 0) return e > -1.5 ? water[6] : tone(water, clamp01(0.3 + l * 0.34 - t * 0.1 + (n - 0.5) * 0.5 + clamp01(1 + e / (9 * K)) * 0.2), x, y, 0.45);
        const crack = Math.abs(noise(X * 2.6, Z * 2.6, 56) - 0.5); let v = 0.28 + l * 0.3 + (fbm(X * 4, Z * 4, 53) - 0.5) * 0.62 * clamp01(d / 45) - (e < 4 * K ? 0.16 : 0);
        if (d > 7 && crack < 0.012 + 0.25 / d) v -= 0.2; else if (d > 7 && crack < 0.02 + 0.5 / d) v += 0.09;
        return tone(fbm(X * 1.6 + 4, Z * 1.5, 9) > 0.62 ? moss : stone, clamp01(v), x, y, 0.35);
      });
      for (const [x, y, w, b] of falls) {
        for (let j = y; j < b; j++) { const t = (j - y) / (b - y), half = (w / 2) * (0.82 + t * 0.3); for (let i = Math.floor(-half - 2); i < half + 2; i++) { const u = i / half, streak = noise(i * 0.55, j * 0.035, w); if (Math.abs(u) > 1) p.tint(x + i, j, wall[0], 0.45); else p.put(x + i, j, tone(water, clamp01(0.62 + (streak - 0.5) * 0.75 - Math.abs(u) ** 3 * 0.3 + (t < 0.06 ? 0.2 : 0)), i & 3, j & 3, 0.4)); } }
        for (let i = 0; i < w * 5; i++) { const a = roll(0, 6.283), r = Math.sqrt(roll()); p.put(x + Math.cos(a) * r * w * 0.95, b + Math.sin(a) * r * w * 0.17, water[6 - (i % 3 ? 0 : 1)]); }
        paintRock(p, x - w * 0.72, b - K, w * 0.32, w * 0.3, stone, 5010 + w, 0.4, -0.75); paintRock(p, x + w * 0.74, b, w * 0.28, w * 0.26, stone, 5030 + w, -0.4, -0.75); paintRock(p, x - w * 0.55, y + K, w * 0.4, w * 0.24, stone, 5050 + w, 0.3, -0.8); paintRock(p, x + w * 0.55, y + K, w * 0.4, w * 0.22, stone, 5070 + w, 0.3, -0.8);
      }
      paintMirror(p, hy + 9 * K, 0.12, 24 * K, 2);
      for (let i = 0; i < 15; i++) { const x = (i + roll(0.2, 0.8)) * (W / 15); if (!falls.some(([a, , w]) => Math.abs(x - a) < w)) paintSpike(p, x, 0, roll(3, 6) * K, roll(7, 17) * K, wall, x < cx ? 1 : -1, 0.14); }
      for (const [x, w, h] of [[0.02, 13, 40], [0.24, 7, 20], [0.64, 8, 23], [0.87, 9, 27], [1, 14, 42]]) paintSpike(p, W * x, 0, w * K, h * K, wall, x < 0.5 ? 1 : -1, 0.05);
      for (const [x, y, r, n] of [[0.245, 5, 9, 1], [0.6, 4, 8, 2], [0.66, 6, 10, 3], [0.85, 7, 12, 4], [0.03, 13, 15, 5], [0.4, 21, 6, 6], [0.3, 30, 5, 7], [1.0, 20, 16, 8], [0.97, 45, 11, 9], [0.03, 48, 13, 10], [0.115, 53, 7, 11]]) { paintShade(p, W * x + 1, hy + (y + r * 0.35) * K, r * 1.15 * K, 2.6 * K, y > 40 ? stone[0] : water[0], 0.5); paintRock(p, W * x, hy + y * K, r * K, r * 0.85 * K, stone, 5090 + n, W * x < cx ? 0.55 : -0.3, -0.75); }
      for (let i = 0; i < 34; i++) { const x = roll(0, W), y = shore(x) + roll(4, 90) * K, r = 1.4 + (y - hy) / K * 0.03 * K; if (y < H) { paintShade(p, x + 1, y + r * 0.35, r, 1.4, stone[0]); paintRock(p, x, y, r, r * 0.7, stone, 5120 + i); } }
      // Daylight finds its way in from the top right.
      for (const [a, w, b, k] of [[0.7, 7, 0.44, 0.2], [0.79, 12, 0.52, 0.22], [0.88, 6, 0.62, 0.17]]) paintBeam(p, W * a, 0, w * K, W * b, hy + 46 * K, w * 2.6 * K, ink('#f4ffd8'), k);
      const spots = []; for (let i = 0; i < 80; i++) { const x = roll(0, W), y = hy + 8 * K + roll() * (shore(x) - hy - 11 * K); if (y > hy + 6 * K) spots.push([x, y, (3 + (y - hy) / K * 0.13) * K]); }
      const streams = falls.map(([x, y, w, b], i) => pouring(Math.round(x - w * 0.42), y + 2, b, Math.round(w * 0.84), ['#ffffff', '#d4f2f4', '#94d2dc', '#50a8c4'], 21 + i));
      const spray = falls.map(([x, , w, b], i) => floating(12, x - w * 0.8, b - w * 0.9, w * 1.6, w, ['#ffffff', '#d4f2f4'], 0.22, 31 + i));
      return [p.canvas(), glinting(spots, ['#e4f8f6', '#94d2dc']), ...streams, misting(W, hy - 5 * K, 22 * K, '#c4e4e8', 0.42, 9, 4), ...spray, floating(24, W * 0.4, 0, W * 0.4, H * 0.6, ['#f4ffd8', '#d8e8b0'], 0.04, 8)];
    },
    pad(px) { stonePad(px, inks('#241c17', '#3f332a', '#625242', '#887460', '#ae9a80', '#d2c2a6', '#f0e4cc')); },
  },

  // ---------- Ice Path: a white light at the end of the tunnel ----------
  icepath: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(5101), cx = Math.round(W * 0.48), f = 165 * K;
      const frost = inks('#4a5a9c', '#6478b6', '#8598cc', '#a9b9de', '#ccd8ee', '#e8f0fa', '#ffffff'), ice = inks('#1f6aa8', '#3a90c8', '#5eb4de', '#8fd4ee', '#c0ecf8', '#eafcff', '#ffffff');
      const gy = hy * 0.62, lit = (x, y) => clamp01(1.12 - Math.hypot((x - cx) / (W * 0.43), (y - gy) / (hy * 1.15)));
      const hole = (x, y) => inOval(x, y, cx, hy + 3, 33 * K, 58 * K) + (noise(x * 0.09, y * 0.09, 6) - 0.5) * 0.32;
      for (let y = 0; y < hy + 5; y++) for (let x = Math.floor(cx - 50 * K); x < cx + 50 * K; x++) p.put(x, y, tone(inks('#c4d4f0', '#dce8f8', '#f0f6fc', '#ffffff'), clamp01(1.15 - inOval(x, y, cx, hy - 14 * K, 40 * K, 60 * K) * 0.8 + (fbm(x * 0.06, y * 0.06, 4) - 0.5) * 0.3), x, y, 0.6));
      paintRockWall(p, 0, hy + 5, 22 * K, frost, 61, (x, y) => { const h = hole(x, y); return h < 1 ? -1 : 0.16 + lit(x, y) * 0.62 + (h < 1.14 ? 0.24 : 0) + (noise(x * 0.4, y * 0.4, 8) > 0.72 ? 0.12 : 0); });
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => {
        const l = clamp01(1.2 - inOval(x, y, cx, hy + 4 * K, W * 0.27, 84 * K)), snow = fbm(X * 1.5 + 9, Z * 1.3, 12), crack = Math.abs(noise(X * 1.9, Z * 1.9, 9) - 0.5);
        if (snow > 0.57 && Math.abs(X) > 0.42 * (0.6 + snow)) return tone(frost.slice(2), clamp01(0.46 + l * 0.42 + (fbm(X * 6, Z * 6, 3) - 0.5) * 0.7), x, y, 0.4);
        let v = 0.3 + l * 0.52 + (fbm(X * 1.7, Z * 1.3, 4) - 0.5) * 0.46; if (d > 9 && crack < 0.008 + 0.22 / d) v += 0.24; else if (d > 9 && crack < 0.016 + 0.5 / d) v -= 0.1;
        return tone(inks('#5474b4', '#6c90c8', '#8cb0da', '#aeccea', '#d0e4f4', '#eef8fe', '#ffffff'), clamp01(v), x, y, 0.4);
      });
      paintMirror(p, hy + 3, 0.34, hy * 0.9, 1);
      // Frost flowers: stars of small needles on the walls.
      const shine = [], flower = (x, y, r, n) => { for (let i = 0; i < n; i++) { const a = (i / n) * 6.283 + roll(-0.25, 0.25), l = r * roll(0.6, 1.1); for (let k = 0; k < l; k++) { const w = (1 - k / l) * r * 0.15; for (let j = -w; j <= w; j++) p.put(x + Math.cos(a) * k - Math.sin(a) * j, y + Math.sin(a) * k + Math.cos(a) * j, frost[k > l * 0.7 ? 6 : j > 0 ? 3 : 5]); } } p.put(x, y, frost[6]); shine.push([x, y]); };
      for (const [x, y, r] of [[-60, 0.22, 8], [-78, 0.5, 11], [-52, 0.72, 9], [-104, 0.3, 9], [-118, 0.68, 13], [58, 0.3, 9], [74, 0.6, 12], [50, 0.78, 8], [98, 0.24, 9], [122, 0.5, 13], [150, 0.74, 11], [-160, 0.52, 12]]) flower(Math.round(cx + x * K), Math.round(hy * y), r * K, 11);
      // Great blue crystals frame the way, from the ground and from the roof.
      const cluster = (x, y, s, list) => { paintShade(p, x, y + s, 14 * s, 3 * s, frost[0], 0.45); for (const [dx, h, w, l] of list) { const t = paintShard(p, Math.round(x + dx * s), Math.round(y + Math.abs(dx) * 0.12 * s), h * s, w * s, l * s, ice); shine.push([t[0], t[1] + 2]); } };
      const bunch = [[-11, 14, 3, -8], [11, 16, 3.2, 8], [-6, 25, 4, -7], [6, 28, 4.2, 6], [0, 36, 5, -1], [-3, 13, 3, -1]], small = [[-6, 9, 2.4, -4], [6, 11, 2.6, 4], [-2, 17, 3, -2], [2.5, 20, 3, 2]];
      cluster(W * 0.345, hy + 5 * K, 0.7 * K, small); cluster(W * 0.61, hy + 5 * K, 0.72 * K, small); cluster(W * 0.235, hy + 9 * K, 0.85 * K, bunch); cluster(W * 0.735, hy + 8 * K, 0.8 * K, bunch); cluster(W * 0.115, hy + 17 * K, 1.2 * K, bunch); cluster(W * 0.885, hy + 14 * K, 1.1 * K, bunch); cluster(W * 0.0, hy + 40 * K, 1.9 * K, bunch); cluster(W * 1.0, hy + 46 * K, 1.8 * K, bunch); cluster(W * 0.205, hy + 32 * K, 0.7 * K, small);
      for (const [x, y, s, a] of [[1.0, 0, 1.6, -1], [0.93, -4, 1.25, -1], [0.0, 0, 1.5, 1], [0.075, -4, 1.1, 1], [0.8, -7, 0.9, -1], [0.18, -7, 0.85, 1]]) for (const [dx, h, w, l] of [[-9, 24, 4, 8], [8, 28, 4.5, 11], [0, 38, 5.5, 13]]) { const X = W * x + dx * s * K, Y = y * K, tip = [X + a * l * s * K, Y + h * s * K], q = w * s * K; p.poly([[X - q, Y], [X, Y], tip, [X - q + a * l * 0.6 * s * K, Y + h * 0.66 * s * K]], (i, j) => tone(ice, clamp01((a > 0 ? 0.42 : 0.72) + ((j - Y) / (h * s * K)) * 0.2))); p.poly([[X, Y], [X + q, Y], [X + q + a * l * 0.6 * s * K, Y + h * 0.7 * s * K], tip], (i, j) => tone(ice, clamp01((a > 0 ? 0.8 : 0.4) + ((j - Y) / (h * s * K)) * 0.2))); p.line(X, Y, tip[0], tip[1], ice[5]); shine.push([tip[0], tip[1] - 3]); }
      // Blocks of ice and heaps of snow.
      for (const [x, y, r] of [[0.3, 6, 11], [0.665, 6, 12], [0.8, 11, 13], [0.17, 16, 13], [0.94, 24, 16], [0.05, 28, 16], [0.4, 4, 6], [0.56, 4, 6]]) for (let j = -r * 0.42 * K; j < 1; j++) for (let i = -r * K; i < r * K; i++) if ((i / (r * K)) ** 2 + (j / (r * 0.42 * K)) ** 2 < 1) p.put(W * x + i, hy + y * K + j, tone(frost.slice(2), clamp01(0.66 - ((W * x - cx) / W) * (i / (r * K)) * 0.9 - (j / (r * K)) * 0.6), i | 0, j | 0, 0.3));
      paintGlow(p, cx, hy - 10 * K, 95 * K, 78 * K, ink('#ffffff'), 0.42);
      for (let i = 0; i < 28; i++) shine.push([roll(0, W), roll(hy, H)]);
      return [p.canvas(), misting(W, hy - 12 * K, 34 * K, '#ffffff', 0.4, 6, 3), twinkling(shine, '#ffffff'), falling(26, W, H, ['#ffffff', '#eafcff', '#ccd8ee'], -5, 7, 11)];
    },
    pad(px) {
      const ice = inks('#5474b4', '#7898cc', '#9cbce0', '#c0d8ee', '#dff0fa', '#f6fcff', '#ffffff');
      paintDisc(px, {
        thick: 7, shadow: 0.3,
        top: (u, v, x, y) => { const r = Math.hypot(u, v), a = Math.atan2(v, u), crack = Math.abs(noise(u * 3 + 9, v * 2.2, 15) - 0.5), snow = r > 0.8 - noise(a * 3 + 9, 4) * 0.3; if (snow) return tone(ice, clamp01(0.9 - (fbm(x * 0.2, y * 0.5, 4) - 0.5) * 0.4), x, y, 0.4); return tone(ice, clamp01(0.42 + (fbm(x * 0.07, y * 0.3, 4) - 0.5) * 0.46 + (Math.abs(u * 1.1 + v * 0.6 + 0.3) < 0.07 ? 0.24 : 0) + (crack < 0.018 ? 0.3 : crack < 0.04 ? -0.08 : 0)), x, y, 0.4); },
        side: (u, k, x) => (k < 0.2 + hash(x >> 1, 5) * 0.3 ? ice[6] : tone(ice, clamp01(0.5 - k * 0.4 - u * 0.15 + (noise(x * 0.4, k * 1.5, 6) - 0.5) * 0.5), x, 0, 0.3)),
      });
    },
  },

  // ---------- Bell Tower: old wood, clear bells and the phoenix ----------
  belltower: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), p = new Pix(W, H), roll = dice(5201), cx = Math.round(W * 0.48), f = 165 * K;
      const wood = inks('#1a0f10', '#2e1a16', '#4a2a1e', '#6c402a', '#935c3a', '#ba8050', '#e0ac72'), gold = inks('#5f3a12', '#8f5d1c', '#c08a2c', '#e6b845', '#f9df7c', '#fff6c4'), paper = inks('#a8683c', '#cc8c50', '#e8b26c', '#f8d290', '#fff0bc');
      // Outside the open door: evening, and the maples of Ecruteak City.
      paintSky(sky, hy + 3, inks('#c0584a', '#dc7850', '#f09a58', '#fabc6c', '#ffdc94', '#fff2c4'));
      const maple = inks('#6a1c1c', '#98301e', '#c84c22', '#ea742c', '#fa9e40', '#ffca64');
      paintHills(sky, hy + 4, (x) => hy - 12 * K - noise(x * 0.05, 3) * 8 * K, inks('#a85048', '#bc6450', '#d0805c'), 4, 0.3);
      for (const [x, y, h] of [[-22, 0, 34], [21, 1, 36], [-9, -2, 20], [10, -2, 19]]) paintTree(sky, cx + x * K, hy + y * K + 2, h * K, maple, inks('#3a1c18', '#562c20', '#74402c'), 5210 + x);
      for (let y = Math.round(hy - 1); y < hy + 6; y++) for (let x = Math.floor(cx - 40 * K); x < cx + 40 * K; x++) sky.put(x, y, tone(maple, 0.4 + hash(x >> 1, y, 3) * 0.55));
      // The wall: paper windows between dark posts, a carved panel above and a railing in front.
      const door = 19 * K, bay = Math.round(43 * K), top = Math.round(13 * K);
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const a = Math.abs(x + 0.5 - cx); if (a < door && y > top + 5 * K) continue;
        const q = ((a - door) % bay + bay) % bay, l = clamp01(1.1 - a / (W * 0.56));
        if (a < door + 5 * K || q < 4.4 * K) { const u = a < door + 5 * K ? (a - door) / (5 * K) : q / (4.4 * K); p.put(x, y, tone(wood, clamp01(0.5 - u * 0.34 * (a < door + 5 * K ? 1 : 0.6) + (noise(x * 0.9, y * 0.07, 4) - 0.5) * 0.24 - (y < 5 * K ? 0.2 : 0)), x, y, 0.3)); continue; }
        if (y < top) { const g = Math.round(4 * K), m = (x + y) % g === 0 || (x - y + 999 * g) % g === 0; p.put(x, y, y < 2 * K || y > top - 2 * K ? wood[y % 3 ? 2 : 3] : m ? wood[4] : wood[0]); continue; }
        if (y < top + 4 * K) { p.put(x, y, tone(wood, clamp01(0.66 - ((y - top) / (4 * K)) * 0.4 + (noise(x * 0.06, y * 0.9, 5) - 0.5) * 0.3))); continue; }
        if (y > hy - 17 * K) { p.put(x, y, tone(wood, clamp01((q % Math.round(8 * K) < 1 ? 0.12 : 0.36) + l * 0.12 + (y < hy - 15.4 * K ? 0.24 : 0) + (noise(x * 0.8, y * 0.08, 6) - 0.5) * 0.2), x, y, 0.3)); continue; }
        const gx = Math.floor(q - 4.4 * K) % Math.round(7 * K) === 0, gyy = (y - top - 4 * K) % (8 * K) < 1, leaf = noise(x * 0.09, y * 0.1, 7) > 0.6 + (y / hy) * 0.1;
        p.put(x, y, gx || gyy ? wood[2] : tone(paper, clamp01(0.4 + l * 0.46 - (leaf ? 0.26 : 0) - (y / hy) * 0.14 + (hash(x, y, 4) - 0.5) * 0.08), x, y, 0.4));
      }
      for (let i = -door; i < door; i++) for (let k = 0; k < 5 * K; k++) p.put(cx + i, top + k, tone(wood, clamp01(0.72 - (k / (5 * K)) * 0.45)));
      // Boards worn smooth, with the evening light on them.
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => {
        const t = 0.32, n = Math.floor(X / t), l = clamp01(1.2 - Math.hypot((x - cx) / ((26 + (y - hy) / K * 0.62) * K), (y - hy) / (120 * K))); if (joint(X, t, 1 / d)) return wood[0];
        return tone(wood, clamp01(0.3 + l * 0.42 + (d > 10 ? (hash(n, Math.floor((Z + hash(n, 1) * 3) / 2.2), 4) - 0.5) * 0.2 + (noise(X * 32, Z * 1.8, 5) - 0.5) * 0.24 : 0)), x, y, 0.35);
      });
      paintMirror(p, hy + 4, 0.26, hy * 0.8, 1);
      for (let y = Math.round(hy + 4); y < H; y++) { const t = (y - hy) / (H - hy), w = door * (1 + t * 1.5); for (let x = Math.floor(cx - w); x < cx + w; x++) p.tint(x, y, ink('#ffcf80'), Math.floor((1 - (Math.abs(x - cx) / w) ** 4) * (1 - t) * 3 + BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 3 * 0.34); }
      // The railing on both sides.
      for (const s of [-1, 1]) for (let i = door + 9 * K; i < W; i++) for (let k = 0; k < 12 * K; k++) { const rail = k > 10 * K || (k > 5 * K && k < 6.6 * K), post = (i - door - 9 * K) % Math.round(17 * K) < 2.6 * K; if (rail || post) p.put(cx + s * i, hy + 7 * K - k, tone(inks('#5a1814', '#8c2c20', '#bc4c30', '#e88054'), clamp01(rail ? 0.72 - (k % 5) * 0.08 : 0.4))); }
      // Bronze birds with spread wings, the guardians of the tower.
      const bronze = inks('#1c1a1e', '#332c2c', '#54453a', '#806448', '#b08e5c', '#dcbc80');
      const phoenix = (x, y, z, flip) => {
        x = Math.round(x); y = Math.round(y); paintShade(p, x, y, 13 * z, 3 * z, wood[0], 0.6); paintBox(p, x - 9 * z, y, 17 * z, 8 * z, 3 * z, bronze, (u, v) => (v > 0.8 || v < 0.14 ? 0.62 : 0.3));
        const g = (pts, v) => p.poly(pts.map(([a, b]) => [x + a * z * flip, y - 8 * z - b * z]), (q, r) => tone(bronze, clamp01(v + ((y - r) / (44 * z)) * 0.36 + (noise(q * 0.5, r * 0.5, 6) - 0.5) * 0.2)));
        g([[-3, 8], [-9, 4], [-7, 2], [-5, 3], [-4, 0], [0, 1], [4, 0], [5, 3], [7, 2], [9, 4], [3, 8]], 0.3); // tail
        for (const q of [-1, 1]) { // wings held high, each feather a step of the edge
          g([[2, 17], [5, 26], [10, 33], [17, 38], [16.6, 34], [20, 33], [18, 29.5], [20, 27], [17, 24.5], [18, 21.5], [14, 20], [14, 17], [9, 16], [8, 12.5], [3, 10]].map(([a, c]) => [a * q, c]), q > 0 ? 0.24 : 0.4);
          for (const [a, c] of [[16, 34.5], [17.4, 29], [16, 23.6], [12, 18.6]]) p.line(x + q * flip * 4 * z, y - 25 * z, x + q * flip * a * z, y - (8 + c) * z, bronze[q > 0 ? 0 : 1]);
          p.line(x + q * flip * 2 * z, y - 25 * z, x + q * flip * 10 * z, y - 41 * z, bronze[4]); p.line(x + q * flip * 10 * z, y - 41 * z, x + q * flip * 17 * z, y - 46 * z, bronze[5]);
        }
        g([[-3.6, 9], [-4, 14], [-2.4, 19], [-1.6, 23], [2, 23], [2.6, 19], [4, 14], [3.4, 9], [0, 6]], 0.5); // body
        g([[-2, 22], [-1.6, 26.4], [1, 27.6], [3, 26], [3, 23]], 0.62); g([[2.8, 26], [6.6, 24], [2.8, 23.6]], 0.85); for (const [a, c] of [[-4.6, 30], [-2.4, 32.4], [0.4, 33]]) g([[-1.4, 26], [a, c], [0.8, 27]], 0.8); // head, beak and crest
        p.rect(x + (flip > 0 ? 1 : -2) * z, y - 33.4 * z, Math.max(1, z), Math.max(1, z), ink('#ffd060'));
      };
      const gx = Math.max(W * 0.17, door + 24 * K); phoenix(cx - gx, hy + 11 * K, 0.98 * K, 1); phoenix(cx + gx, hy + 11 * K, 0.98 * K, -1);
      // Great posts at the sides; the bells swing on a layer of their own.
      for (const [x, y, w] of [[0.055, 26, 9], [0.965, 26, 9]]) { const X = Math.round(W * x), Y = Math.round(hy + y * K), s = x < 0.5 ? 1 : -1; paintShade(p, X, Y, w * 2 * K, w * 0.5 * K, wood[0], 0.6); paintColumn(p, X, 0, Y, w * K, wood, { lit: s, base: 0.42, grain: 0.35, seed: 5 }); for (const q of [0.24, 0.62]) paintBand(p, X, Y * q, w * 1.06 * K, 3.4 * K, gold, s, 0.5); paintBand(p, X, Y - 6 * K, w * 1.2 * K, 6 * K, bronze, s, 0.5); }
      const bells = [[-door - 45 * K, 0.13, 1], [door + 45 * K, 0.13, 1], [-6 * K, 0.1, 0.8], [7 * K, 0.1, 0.8], [-door - 88 * K, 0.13, 1.1], [door + 88 * K, 0.13, 1.1]].map(([x, y, z]) => [Math.round(cx + x), Math.round(hy * y), z * K]);
      const swing = bells.map(([, , z]) => _frames(5, (n) => { const g = new Pix(20 * z, 26 * z), a = (n - 2) * 0.09, X = 10 * z, at = (i, k) => [X + i * Math.cos(a) + k * Math.sin(a), k * Math.cos(a) - i * Math.sin(a)]; for (let k = 0; k < 9 * z; k += 0.5) { const [x, y] = at(0, k); g.put(x, y, wood[4]); } for (let k = 0; k < 11 * z; k += 0.5) { const u = k / (11 * z), w = (2.2 + 3.4 * u ** 0.55 + (u > 0.84 ? 1.3 : 0)) * z; for (let i = -w; i < w; i += 0.5) { const [x, y] = at(i, 9 * z + k); g.put(x, y, tone(gold, clamp01(0.62 - (i / w) * 0.42 - (Math.abs(u - 0.7) < 0.05 ? 0.3 : 0)))); } } const [x, y] = at(0, 21 * z); g.rect(x - z, y, 2 * z, 2 * z, gold[1]); return g; }));
      const ringing = (ctx, t) => bells.forEach(([x, y, z], i) => ctx.drawImage(swing[i][Math.round(2 + 2 * Math.sin(t * 1.1 + i * 1.3))], Math.round(x - 10 * z), y));
      return [sky.canvas(), falling(9, W, hy + 2, ['#ea742c', '#ffca64', '#c84c22'], -5, 7, 8), p.canvas(), ringing, falling(7, W, H, ['#ea742c', '#ffca64', '#c84c22'], -6, 8, 15), floating(28, cx - 50 * K, hy * 0.5, 100 * K, H * 0.5, ['#fff0bc', '#ffd890'], 0.04, 6)];
    },
    pad(px) {
      const wood = inks('#2e1a16', '#4a2a1e', '#6c402a', '#935c3a', '#ba8050', '#e0ac72', '#f8d4a0'), gold = inks('#6b4315', '#a06c22', '#d29d36', '#f2cb58', '#ffeb9c');
      rimPad(px, gold, (u, v, r, x, y) => {
        const a = Math.atan2(v, u), m = Math.abs((((a / 0.7854) % 1) + 1) % 1 - 0.5); // feathers around a sun
        if (r < 0.2) return tone(gold, clamp01(0.75 - r * 1.5)); if (r < 0.62 && r > 0.24 && m < 0.34 * Math.sin(((r - 0.24) / 0.38) * 3.14) ** 0.6) return m < 0.04 ? wood[1] : tone(gold, clamp01(0.55 - v * 0.3)); if (Math.abs(r - 0.72) < 0.025) return gold[2];
        const row = Math.floor((v + 1) * 5); if (((v + 1) * 5) % 1 < 0.12) return wood[0]; return tone(wood, clamp01(0.5 + (hash(row, 5) - 0.5) * 0.16 + (noise(x * 0.09, y * 1.7, 4) - 0.5) * 0.3), x, y, 0.35);
      }, (u, k, x) => tone(wood, clamp01(0.42 - k * 0.24 - u * 0.2 - (x % 13 < 1 ? 0.3 : 0))));
    },
  },

  // ---------- Route 45: the steep mountain road ----------
  route45: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(5301), cx = Math.round(W * 0.47), f = 165 * K;
      paintSky(sky, hy + 3, inks('#3a78c4', '#5492d0', '#76acda', '#9cc4e0', '#c4d8de', '#e8e4cc', '#fbe6b4'));
      const warm = inks('#b0a8c0', '#d0c0c4', '#ecd8c8', '#fbecd4', '#ffffff');
      paintPeaks(p, hy + 3, [[W * 0.36, 36 * K, 48 * K], [W * 0.61, 31 * K, 46 * K], [cx + 4 * K, 47 * K, 54 * K]], inks('#6a7ca8', '#8292b6', '#9ea9c4', '#c0c4d0'), inks('#c0cce0', '#e4eaf0', '#ffffff'), 21);
      paintHills(p, hy + 4, (x) => hy - 3 * K - noise(x * 0.02, 5) * 9 * K, inks('#4a7a7c', '#5e907e', '#7ca884', '#a0c090'), 6, 0.35);
      const rock = inks('#4a2a24', '#6e4230', '#94603e', '#ba8250', '#d8a468', '#f0c888', '#fde8b4'), grass = inks('#4a8238', '#629a42', '#80b450', '#a4cc64', '#cce484');
      // Cliffs of layered rock on both sides, step above step.
      const cliff = (edge, top, base, n, side) => { // edge(k): how far the cliff reaches at height k (0 to 1)
        for (let y = Math.max(0, Math.floor(top)); y < base; y++) { const v = (base - y) / (base - top), e = edge(v) + (noise(y * 0.13, n, 5) - 0.5) * 11 * K; for (let x = side < 0 ? 0 : Math.max(0, Math.floor(e)); x < (side < 0 ? Math.min(W, e) : W); x++) { const lay = Math.floor((y + noise(x * 0.03, n, 7) * 16 * K) / (5 * K)), a = side < 0 ? e - x : x - e, face = noise(x * 0.09, lay * 3.1, n); p.put(x, y, tone(rock, clamp01(0.42 + (hash(lay, n, 3) - 0.5) * 0.24 + (face - 0.5) * 0.52 + (a < 3 * K ? (side < 0 ? -0.16 : 0.2) : 0) + (((y + noise(x * 0.03, n, 7) * 16 * K) / (5 * K)) % 1 < 0.2 ? 0.17 : 0)), x, y, 0.35)); } for (let q = 0; q < 1; q++) p.put(side < 0 ? e : e - 1, y, rock[side < 0 ? 0 : 5]); }
        for (let x = side < 0 ? 0 : Math.floor(edge(1) - 5 * K); x < (side < 0 ? edge(1) + 5 * K : W); x++) { const h = (2.4 + noise(x * 0.2, n) * 3) * K; for (let k = -2 * K; k < h; k++) p.put(x, top + k, tone(grass, clamp01(k < 0 ? 0.95 : 0.6 - (k / h) * 0.5))); }
      };
      cliff((v) => W * (0.27 - v * 0.05), hy * 0.52, hy + 4, 1, -1); cliff((v) => W * (0.715 + v * 0.04), hy * 0.42, hy + 4, 2, 1);
      const pine = inks('#1c4238', '#285840', '#3a7444', '#5a944c', '#86b45c', '#b4d078'), bark = inks('#3a241c', '#5a3a28', '#7c5438');
      for (const [x, y, h, n] of [[0.245, 0.53, 22, 1], [0.2, 0.52, 27, 2], [0.77, 0.43, 23, 3], [0.82, 0.42, 28, 4]]) paintPine(p, W * x, hy * y + 1, h * K, pine, bark, 5310 + n);
      cliff((v) => W * (0.155 - v * 0.05), hy * 0.22, hy + 8 * K, 3, -1); cliff((v) => W * (0.86 + v * 0.05), hy * 0.14, hy + 8 * K, 4, 1);
      // The road goes down over ledge after ledge.
      const road = roadAt(W, H, hy, K, 0.47, 0.08, 0.19), sand = inks('#8a5c38', '#b07c4a', '#ce9c62', '#e6bc82', '#f8dcaa');
      paintMeadow(p, s, road, grass, sand, 11);
      const ledge = (y0, from, to, h) => { for (let x = Math.max(0, Math.floor(from)); x < Math.min(W, to); x++) { const end = Math.min(x - from, to - x), y = y0 + Math.round((noise(x * 0.07, y0) - 0.5) * 5), k = Math.min(h, end * 0.9 + 1); p.put(x, y - 2, grass[4]); p.put(x, y - 1, grass[4]); for (let i = 0; i < k; i++) p.put(x, y + i, i < 1 + hash(x >> 1, y0) * 2 ? grass[0] : tone(rock, clamp01(0.74 - (i / k) * 0.5 + (noise(x * 0.3, i * 0.3, y0) - 0.5) * 0.6))); for (let i = 0; i < 3; i++) p.tint(x, y + k + i, ink('#2a3a24'), 0.5 - i * 0.14); } };
      const at = (y) => road(y); for (const [d, side, h] of [[9, 1, 5], [15, -1, 7], [34, -1, 11], [66, 1, 14]]) { const y = Math.round(hy + d * K), [c, r] = at(y); if (side < 0) ledge(y, -9, c - r - 3 * K, h * K); else ledge(y, c + r + 3 * K, W + 9, h * K); }
      for (const [x, y, r, n] of [[0.33, 7, 8, 1], [0.375, 6, 5, 2], [0.63, 6, 8, 3], [0.29, 27, 8, 4], [0.05, 28, 13, 5], [0.97, 34, 13, 6], [0.92, 38, 7, 7], [0.13, 30, 6, 8], [0.03, 62, 13, 9], [0.985, 86, 13, 10]]) { paintShade(p, W * x + 2, hy + (y + r * 0.35) * K, r * 1.15 * K, r * 0.28 * K, ink('#2a3a24'), 0.45); paintRock(p, W * x, hy + y * K, r * K, r * 0.85 * K, rock, 5330 + n); }
      for (const [x, y, h, n] of [[0.305, 6, 27, 1], [0.665, 6, 26, 2], [0.22, 12, 38, 3], [0.785, 10, 35, 4], [0.09, 25, 58, 5], [0.955, 20, 54, 6]]) { paintShade(p, W * x + 2, hy + y * K, h * 0.32 * K, 2.6 * K, ink('#2a3a24'), 0.5); paintPine(p, W * x, hy + y * K, h * K, pine, bark, 5350 + n); }
      plantMeadow(p, s, onRoad(road), inks('#4a8238', '#6ea648', '#c0dc78'), [inks('#d88a20', '#ffc048', '#fff0b0'), inks('#a86ac8', '#d8a4f0', '#ffffff')], 41, 0.007);
      const tall = []; grassPatch(tall, W * 0.17, hy + 57 * K, W * 0.12, 8 * K, 7 * K, hy, K, roll, W); grassPatch(tall, W * 0.99, hy + 58 * K, W * 0.11, 7 * K, 7 * K, hy, K, roll, W); if (H > W) grassPatch(tall, W * 0.1, H * 0.95, W * 0.12, 9 * K, 9 * K, hy, K, roll, W);
      const kite = (ctx, t) => { for (let i = 0; i < 2; i++) { const a = t * 0.16 + i * 2.6, x = Math.round(cx + Math.sin(a) * W * 0.13 + i * 14 * K), y = Math.round(hy * (0.3 + i * 0.1) + Math.cos(a) * 5 * K), up = Math.sin(t * 1.3 + i) > 0.6 ? 1 : 0; ctx.fillStyle = '#4c4468'; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x - 4, y - 1 - up, 3, 1); ctx.fillRect(x + 2, y - 1 - up, 3, 1); ctx.fillRect(x - 5, y - up * 2, 1, 1); ctx.fillRect(x + 5, y - up * 2, 1, 1); ctx.fillRect(x, y + 1, 1, 1); } }; // a Skarmory or two far up
      return [sky.canvas(), cloudBank(W, hy, 5, [0.4, 0.3], 52 * K, warm, 5380, 1.8), p.canvas(), kite, swaying(tall, inks('#2e6434', '#468240', '#6ca04c', '#9cc460', '#d0e488'), K, 29), falling(8, W, H, ['#ffc048', '#c0dc78'], -10, 6, 13)];
    },
    pad(px, side) { grassPad(px, side, inks('#629a42', '#7cb04e', '#98c65e', '#b6d874', '#d4ea94', '#eef8bc'), inks('#2e6434', '#468240', '#6ca04c', '#9cc460', '#d0e488'), inks('#6e4230', '#94603e', '#ba8250', '#d8a468')); },
  },

  // ---------- Mt. Silver: snow and silence near the top ----------
  mtsilver: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), p = new Pix(W, H), roll = dice(5401), cx = Math.round(W * 0.48), f = 165 * K;
      paintSky(sky, hy + 3, inks('#0c1238', '#141d50', '#1f2f6c', '#30488a', '#4a68a6', '#7090c0', '#a0b8d8'));
      for (let i = 0; i < W * 0.6; i++) sky.put(roll(0, W), roll(0, hy * 0.75), ink(i % 4 ? '#8fa4dc' : '#ffffff'));
      const mx = Math.round(cx + 74 * K), my = Math.round(hy * 0.24); paintGlow(sky, mx, my, 34 * K, 30 * K, ink('#c8dcff'), 0.55); for (let j = -9 * K; j < 9 * K; j++) for (let i = -9 * K; i < 9 * K; i++) if (Math.hypot(i, j) < 8 * K) sky.put(mx + i, my + j, tone(inks('#c4d0e8', '#e4ecf6', '#fffef4'), 0.95 - noise((i + 40) * 0.2, (j + 40) * 0.2, 3) * 0.7));
      const rock = inks('#1c2244', '#2c3560', '#414e7c', '#5c6c9a', '#8090b8'), snow = inks('#5a78b4', '#7e9ccc', '#a8c2e2', '#d0e2f2', '#eef6fc', '#ffffff'), dusk = inks('#3c5694', '#506ca6', '#6a88bc', '#8caad0');
      paintPeaks(p, hy + 3, [[W * 0.1, 34 * K, 60 * K], [W * 0.88, 40 * K, 66 * K], [W * 0.68, 26 * K, 48 * K]], dusk, inks('#8caad0', '#b4cce6', '#dceaf6'), 5);
      // The summit itself, white with ribs of dark rock, lit by the moon on the right.
      const ph = hy * 0.92, pw = 104 * K; for (let y = Math.floor(hy + 4 - ph); y < hy + 4; y++) { const t = (y - hy - 4 + ph) / ph, ridge = cx + 3 * K + (noise(y * 0.07, 3, 5) - 0.5) * 34 * K * t, l = cx - pw * t ** 1.15 - noise(y * 0.2, 1) * 7 * K * t, r = cx + pw * t ** 1.15 + noise(y * 0.2, 2) * 7 * K * t; for (let x = Math.floor(l); x <= r; x++) { const side = x < ridge ? -1 : 1, d = Math.abs(x - ridge), rib = noise((d - (y - hy) * 0.6) * 0.13 / K, side * 31, 8), fine = noise((d - (y - hy) * 0.75) * 0.32 / K, side * 17 + y * 0.03, 6), bare = noise((d - (y - hy) * 0.55) * 0.16 / K, y * 0.055 / K + side * 9, 9) > 0.72 - t * 0.1 && t > 0.16; const v = (side > 0 ? 0.78 : 0.32) + (rib - 0.5) * 0.55 + (fine - 0.5) * 0.3; p.put(x, y, tone(bare ? rock : snow, clamp01(bare ? v * 0.75 : v), x, y, 0.4)); } }
      // A cave leads on, up to the last trainer.
      const ty = hy + 5; for (let k = 0; k < 29 * K; k++) for (let i = Math.floor(-25 * K); i < 25 * K; i++) { const q = Math.abs(i / (23 * K)) ** 2.6 + (k / (26 * K)) ** 2.6 + (noise(i * 0.12, k * 0.12, 5) - 0.5) * 0.3; if (q < 1) p.put(cx + i, ty - k, tone(k / K > 18 + (noise(i * 0.2, 3) - 0.5) * 8 ? snow : rock, clamp01(0.5 + (i / (23 * K)) * 0.3 + (noise(i * 0.3, k * 0.3, 7) - 0.5) * 0.5), i & 3, k & 3, 0.35)); }
      paintTunnel(p, cx, ty, 12 * K, 17 * K, inks('#050818', '#0a0f28', '#121a3c'), rock[0]);
      const road = roadAt(W, H, hy, K, 0.48, 0.05, 0.13), field = inks('#5c7cb8', '#7898cc', '#98b6de', '#bcd2ec', '#dceaf6', '#f6fbff', '#ffffff'), path = inks('#4a5c94', '#6078ac', '#7c96c2', '#a0b6d6', '#c4d4e8');
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => { const [c, half] = road(y), a = x - (c - half + roadEdge(y, hy, 5)), b = c + half + roadEdge(y, hy, 6) - x, n = fbm(X * 1.5 + 3, Z * 1.2, 4), t = (y - hy) / (H - hy); if (a > 0 && b > 0) return tone(path, clamp01((Math.min(a, b) < 2 + d * 0.03 ? 0.08 : 0.5) + (fbm(X * 4, Z * 4, 6) - 0.5) * 0.7), x, y, 0.45); return tone(field, clamp01(0.52 + (n - 0.5) * 1.1 - t * 0.06 + (Math.min(-a, 99) > 0 && -a < 3 ? 0.24 : 0) + (hash(x, y, 9) > 0.988 ? 0.3 : 0)), x, y, 0.45); });
      const steps = []; for (let d = 12; d < 170; d *= 1.24) steps.push(d); steps.forEach((d, i) => { const y = hy + d * K, [c, half] = road(y), z = d * 0.02 * K; if (y < H) for (const q of [0, 1]) { const x = c + (i % 2 ? -1 : 1) * half * 0.22; for (let j = -z; j < z; j++) for (let k = -z * 1.1; k < z * 1.1; k++) if (Math.hypot(j / z, k / (z * 1.1)) < 1) p.put(x + k, y + j + q * 0, path[0]); } }); // somebody's footprints
      const needles = inks('#101c3c', '#1a2c50', '#284464', '#3c6078', '#5c8490'), bark = inks('#1a1830', '#2e2a48', '#48425e');
      for (const [x, y, h, n] of [[0.3, 5, 30, 1], [0.665, 5, 28, 2], [0.235, 8, 41, 3], [0.74, 7, 38, 4], [0.16, 12, 52, 5], [0.83, 10, 49, 6], [0.07, 19, 68, 7], [0.925, 15, 63, 8], [-0.01, 28, 84, 9], [1.01, 24, 80, 10]]) { paintShade(p, W * x - 3 * K, hy + y * K, h * 0.4 * K, 3 * K, field[0], 0.6); paintPine(p, W * x, hy + (y + 1) * K, h * K, needles, bark, 5410 + n, snow.slice(1)); }
      const pal = [...rock, snow[2]]; for (const [x, y, r, n] of [[0.385, 5, 6, 1], [0.59, 5, 6, 2], [0.2, 26, 9, 3], [0.98, 44, 13, 4], [0.03, 58, 14, 5], [0.11, 63, 7, 6]]) { const X = W * x, Y = hy + y * K; paintShade(p, X - 2, Y + r * 0.35 * K, r * 1.2 * K, r * 0.3 * K, field[0], 0.6); paintRock(p, X, Y, r * K, r * 0.9 * K, pal, 5430 + n, 0.5, -0.75); for (let i = Math.floor(-r * 0.75 * K); i < r * 0.75 * K; i++) { const w = (1 - (i / (r * 0.75 * K)) ** 2) * r * 0.42 * K; for (let k = 0; k < w + noise(i * 0.3, n) * 2; k++) p.put(X + i, Y - r * 0.8 * K + (r * 0.42 * K - w) * 0.8 + k, snow[k < 2 ? 5 : 4]); } }
      const shine = []; for (let i = 0; i < 46; i++) shine.push([roll(0, W), roll(hy + 5 * K, H)]); for (let i = 0; i < 14; i++) shine.push([roll(0, W), roll(0, hy * 0.5)]);
      return [sky.canvas(), cloudBank(W, hy, 4, [0.62, 0.25], 58 * K, inks('#30488a', '#4a68a6', '#7090c0', '#a8c0de'), 5480, 1.4), p.canvas(), misting(W, hy - 4 * K, 22 * K, '#dceaf6', 0.36, 8, 5), twinkling(shine, '#ffffff'), falling(40, W, H, ['#ffffff', '#dceaf6', '#bcd2ec'], -9, 10, 16)];
    },
    pad(px) {
      const snow = inks('#7e9ccc', '#a4bee2', '#c6d8ee', '#e2eef8', '#f8fcff', '#ffffff'), rock = inks('#1c2244', '#2c3560', '#414e7c', '#5c6c9a', '#8090b8');
      paintDisc(px, {
        thick: 7, shadow: 0.35,
        top: (u, v, x, y) => tone(snow, clamp01(0.68 + (fbm(x * 0.09, y * 0.34, 5) - 0.5) * 0.8 - (Math.hypot(u, v) > 0.93 && v < 0 ? 0.2 : 0) + (hash(x, y, 4) > 0.97 ? 0.3 : 0)), x, y, 0.45),
        side: (u, k, x, y) => (k < 0.3 + noise(x * 0.22, 5) * 0.4 ? tone(snow, 0.85 - k * 0.5) : tone(rock, clamp01(0.55 - k * 0.35 + u * 0.2 + (noise(x * 0.3, y * 0.6, 5) - 0.5) * 0.5))),
      });
    },
  },
  // ---------- The Bug-Catching Contest ----------
  // Johto's signature place (GAME_DESIGN.md section 5): the National Park dressed for the contest. The park itself is
  // painted by its own stage, and the contest's banner and bunting are strung over the plaza on top of it.
  'johto-contest': {
    paint(s) {
      const { W, H, hy, K } = s, base = STAGES.nationalpark.paint(s), p = new Pix(W, H);
      const rope = inks('#4a3420', '#6b4a2a', '#8f6a3e'), cloth = inks('#c08030', '#e0b060', '#f4e0b0', '#fdf4d8', '#ffffff');
      const red = inks('#a02820', '#d04030', '#f06850'), leaf = inks('#1f6c40', '#30884a', '#50a850', '#80c85e');
      const x0 = Math.round(W * 0.06), x1 = Math.round(W * 0.94), top = Math.round(hy * 0.26), sag = Math.max(3, Math.round(6 * K));
      const ropeY = (x) => Math.round(top + sag * Math.sin((Math.PI * (x - x0)) / (x1 - x0)));
      for (let x = x0; x <= x1; x++) { const y = ropeY(x); p.put(x, y, rope[2]); p.put(x, y + 1, rope[0]); }
      // Bunting on both sides of the banner.
      const flag = [red[1], ink('#ffd83c'), ink('#4a98e0'), leaf[2]];
      const fw = Math.max(4, Math.round(7 * K)), fh = Math.max(5, Math.round(8 * K));
      const bx0 = Math.round(W * 0.37), bx1 = Math.round(W * 0.63);
      for (let i = 0; x0 + i * fw * 1.6 < x1; i++) {
        const fx = Math.round(x0 + i * fw * 1.6);
        if (fx + fw > bx0 - fw && fx < bx1 + fw) continue; // the banner hangs here
        const fy = ropeY(fx) + 2, c = flag[i % 4];
        for (let k = 0; k < fh; k++) { const half = Math.round((fw / 2) * (1 - k / fh)); for (let j = -half; j <= half; j++) p.put(fx + j, fy + k, j < -half + 1 ? mixInk(c, ink('#000000'), 0.25) : c); }
      }
      // The banner: cloth under the rope, with red bands, a scalloped hem and the sign of the contest on it.
      const by = ropeY(Math.round(W * 0.5)) + 2, bh = Math.max(12, Math.round(17 * K)), bw = bx1 - bx0;
      const band = Math.max(2, Math.round(2.5 * K)), hem = Math.max(2, Math.round(3 * K)), wave = Math.max(5, Math.round(7 * K));
      for (let x = bx0; x <= bx1; x++) {
        const u = (x - bx0) / bw, hang = Math.round(Math.sin(Math.PI * u) * 1.5 * K);
        const dip = Math.round(Math.sin(Math.PI * (((x - bx0) % wave) / wave)) * hem);
        const end = bh + hang + dip;
        for (let k = 0; k < end; k++) {
          const top2 = k < band, low = k >= end - Math.max(1, Math.round(1.6 * K));
          const side = x < bx0 + 1 || x > bx1 - 1;
          p.put(x, by + k, top2 ? red[k < 1 ? 0 : 1] : low ? red[1] : side ? cloth[1] : tone(cloth, clamp01(0.8 - Math.abs(u - 0.5) * 0.26), x, k, 0.3));
        }
        if ((x - bx0) % Math.max(5, Math.round(8 * K)) === 0) { p.put(x, by - 1, rope[2]); p.put(x, by - 2, rope[1]); }
      }
      // A catching net on the cloth: a ring with a handle, with two leaves beside it.
      const nx = Math.round((bx0 + bx1) / 2), ny = Math.round(by + bh * 0.5), r = Math.max(5, Math.round(7 * K));
      for (const [q, c] of [[r, leaf[0]], [r - 1, leaf[2]]]) for (let a = 0; a < 64; a++) { const t = (a / 64) * Math.PI * 2; p.put(Math.round(nx + Math.cos(t) * q), Math.round(ny + Math.sin(t) * q * 0.9), c); }
      for (let a = 0; a < 64; a++) { const t = (a / 64) * Math.PI * 2; p.put(Math.round(nx + Math.cos(t) * (r - 2)), Math.round(ny + Math.sin(t) * (r - 2) * 0.9), leaf[3]); }
      for (let k = 0; k < r * 1.7; k++) { const hx = Math.round(nx + r * 0.72 + k * 0.7), hy2 = Math.round(ny + r * 0.62 + k * 0.6); p.put(hx, hy2, rope[1]); p.put(hx, hy2 + 1, rope[0]); }
      for (const dir of [-1, 1]) for (let k = 0; k < r; k++) { const q = k / r; p.put(Math.round(nx + dir * (r + 2 + k * 0.9)), Math.round(ny - r * 0.5 + k * 0.5), tone(leaf, clamp01(0.7 - q * 0.4))); }
      return [...base, p.canvas()];
    },
    pad(px, side) { STAGES.nationalpark.pad(px, side); },
  },
});
