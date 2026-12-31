// The battle stages of the places in Hoenn (see stages.js for how a stage works). They follow the maps of Ruby, Sapphire
// and Emerald, and use the tools of stages-johto-wild.js too.

// ---------- Tools for Hoenn's stages ----------
// Water from hs down. only(x, y): is there water at this spot?
function paintWater(px, hs, cx, H, K, pal, { base = 0.58, deep = 0.22, rough = 0.46, only = () => true } = {}) {
  paintGround(px, hs, cx, 165 * K, (x, y, X, Z) => {
    if (!only(x, y)) return 0;
    if (y === hs) return pal[pal.length - 2];
    const n = noise(X * 3 + noise(X, Z, 3) * 2, Z * 8, 4) * 0.6 + noise(X * 8, Z * 22, 5) * 0.4;
    return tone(pal, clamp01(base - ((y - hs) / (H - hs)) * deep + (n - 0.5) * rough), x, y, 0.5);
  });
}
// How far a spot is from the nearest of some ponds [x, y, rx, ry]: below 1 is water, a little more is the bank.
const pondAt = (list, seed) => (x, y) => {
  let q = 9;
  for (const [a, b, rx, ry] of list) q = Math.min(q, inOval(x, y, a, b, rx, ry));
  return q > 1.6 ? q : q + (noise(x * 0.07, y * 0.16, seed) - 0.5) * 0.3;
};
function paintPonds(px, list, at, water, bank) {
  for (const [a, b, rx, ry] of list) for (let y = Math.floor(b - ry * 1.4); y < b + ry * 1.4; y++) for (let x = Math.floor(a - rx * 1.4); x < a + rx * 1.4; x++) {
    const q = at(x, y);
    if (q > 1.17) continue;
    if (q > 1) px.put(x, y, tone(bank, clamp01(0.95 - (q - 1) * 4 + (hash(x, y, 4) - 0.5) * 0.3), x, y, 0.4));
    else if (at(x, y - 2) > 1) px.put(x, y, water[1]);
    else if (at(x, y + 1) > 1) px.put(x, y, water[water.length - 1]);
    else px.put(x, y, tone(water, clamp01(0.62 - ((y - b) / ry) * 0.2 + (noise(x * 0.09, y * 0.5, 6) - 0.5) * 0.5), x, y, 0.5));
  }
}
// A ledge you can only jump down, from x0 to x1.
function paintLedge(px, x0, x1, y0, h, grass, cliff, shade) {
  for (let x = Math.max(0, Math.floor(x0)); x < Math.min(px.w, x1); x++) {
    const y = Math.round(y0 + (noise(x * 0.09, y0) - 0.5) * 3), k = Math.min(h, Math.min(x - x0, x1 - x) * 0.8);
    px.put(x, y - 2, grass[grass.length - 1]); px.put(x, y - 1, grass[grass.length - 1]);
    for (let i = 0; i < k; i++) px.put(x, y + i, i < 1 + hash(x >> 1, y0) * 2 ? grass[0] : tone(cliff, clamp01(0.78 - (i / k) * 0.55 + (hash(x >> 1, y0, 5) - 0.5) * 0.45)));
    for (let i = 0; i < 2; i++) px.tint(x, y + k + i, shade, 0.45 - i * 0.2);
  }
}
// A palm tree that bends by lean.
function paintPalm(px, x, base, h, lean, leaf, bark, seed) {
  const tx = x + lean, ty = base - h;
  for (let k = 0; k < h; k++) { const t = k / h, w = h * (0.05 - t * 0.02) + (k < 3 ? 1 : 0), c = x + lean * t * t; for (let i = Math.floor(-w); i <= w; i++) px.put(c + i, base - k, tone(bark, clamp01(0.6 - (i / (w + 0.5)) * 0.32 - ((k % Math.max(3, Math.round(h / 11))) < 1 ? 0.28 : 0)))); }
  const n = 9;
  for (let q = 0; q < n; q++) { // the back fronds first
    const i = (q * 4) % n, a = Math.PI * (1 + (i + 0.5) / n) + (hash(i, seed) - 0.5) * 0.25, len = h * (0.44 + hash(i, seed, 2) * 0.12), m = Math.ceil(len * 1.3);
    for (let j = 0; j <= m; j++) {
      const s = j / m, fx = tx + Math.cos(a) * len * s, fy = ty + Math.sin(a) * len * 0.62 * s * (1 - s * 0.35) + len * 0.62 * s * s, drop = h * 0.15 * Math.sin(Math.min(1, s * 1.15 + 0.12) * 2.9) * (0.75 + hash(j >> 1, i, seed) * 0.4);
      for (let k = 0; k < drop; k++) px.put(fx + (Math.cos(a) > 0 ? -1 : 1) * k * 0.25, fy + k, tone(leaf, clamp01(0.86 - (k / (drop + 1)) * 0.6 - (q < 4 ? 0.24 : 0) - (j % 3 === 0 ? 0.15 : 0))));
    }
  }
}
function paintFlower(px, x, y, r, c, stem) {
  x = Math.round(x); y = Math.round(y);
  for (let k = 1; k <= r + 1; k++) px.put(x, y + k, stem);
  if (r < 1.6) { px.put(x, y, c[1]); px.put(x + 1, y, c[0]); px.put(x, y - 1, c[1]); return; }
  for (const [i, j] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px.put(x + i, y + j, c[i + j > 0 ? 0 : 1]);
  px.put(x, y, c[2]);
}
// Rain that falls a little to the left.
function raining(n, W, H, len, color, speed, seed) {
  return (ctx, t) => {
    ctx.fillStyle = color; ctx.globalAlpha = 0.42;
    for (let i = 0; i < n; i++) {
      const u = (hash(i, 2, seed) + t * speed * (0.85 + hash(i, 3, seed) * 0.3)) % 1, y = u * (H + len * 2) - len, x = ((hash(i, 1, seed) * (W + 60) - y * 0.24) % (W + 60) + W + 60) % (W + 60) - 30;
      for (let k = 0; k < len; k += 2) ctx.fillRect(Math.round(x - k * 0.24), Math.round(y + k), 1, 2);
    }
    ctx.globalAlpha = 1;
  };
}
// Grains of sand that the wind blows to the left, between y0 and y1.
function blowing(n, W, y0, y1, colors, speed, seed) {
  return (ctx, t) => {
    for (let i = 0; i < n; i++) {
      const z = hash(i, 2, seed), len = Math.round(3 + z * 9), x = ((hash(i, 1, seed) * (W + 40) - t * speed * (0.6 + z)) % (W + 40) + W + 40) % (W + 40) - 20, y = y0 + (y1 - y0) * hash(i, 3, seed) + Math.sin(t * 0.8 + i) * 3;
      ctx.globalAlpha = 0.3 + z * 0.3; ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(Math.round(x), Math.round(y), len, 1);
    }
    ctx.globalAlpha = 1;
  };
}
// Smoke that rises from (x, y) in puffs, up to h high, and leans to one side.
function smoking(x, y, h, r, colors, lean, seed, n = 9) {
  const pics = [0.4, 0.6, 0.8, 1].map((q, i) => { const R = Math.max(2, Math.round(r * q)), g = new Pix(R * 2 + 1, R * 2 + 1); for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) { const d = Math.hypot(a, b) / R + (noise(a * 0.3, b * 0.3, seed + i) - 0.5) * 0.4; if (d < 0.95) g.put(R + a, R + b, tone(colors, clamp01(0.62 - (a + b * 1.3) / R * 0.3), a & 3, b & 3, 0.4)); } return g.canvas(); });
  return (ctx, t) => {
    for (let i = 0; i < n; i++) {
      const u = (i / n + t * 0.045) % 1, pic = pics[Math.min(3, Math.floor(u * 5))];
      ctx.globalAlpha = Math.min(1, (1 - u) * 1.3) * Math.min(1, u * 8) * 0.75;
      ctx.drawImage(pic, Math.round(x + lean * u * u + Math.sin(i * 2.4 + t * 0.3) * r * 0.3 - pic.width / 2), Math.round(y - h * u - pic.height / 2));
    }
    ctx.globalAlpha = 1;
  };
}
// The old drawings of Kyogre and Groudon. s: the size of one unit, the drawings are about 20 wide. paint: as for poly.
const SEA_SIGN = [[[-10, 1], [-8, -3], [-3, -5], [3, -4], [7, -1], [10, -5], [12, -4], [9.5, 0], [12, 4], [10, 5], [7, 1.5], [3, 3.5], [-3, 4], [-8, 3]], [[-4, 3], [-8, 8], [-6.5, 10], [-4.5, 8], [-3.5, 10], [-2, 8], [0, 9], [1, 3]], [[-2, -4], [0, -9], [2, -7], [3, -9], [5, -3]]];
const LAND_SIGN = [[[-14, 3], [-11, 5], [-8, 4], [-6, 0], [-3, -4], [1, -6], [3, -10], [7, -10], [11, -8], [11, -6.5], [7, -6], [6, -4], [6, 1], [5, 5], [6, 8], [8, 9], [2, 9], [1.5, 5.5], [-2, 5.5], [-2, 9], [-7, 9], [-5.5, 7], [-8, 7], [-12, 7]], [[5, -4], [10, -3], [12, -5], [11.5, -1], [9, -0.5], [5.5, -1]], [[-7, 1], [-9.5, -2], [-5.4, -1.5]], [[-4.5, -3], [-6.5, -6.5], [-2.5, -5]], [[-1, -5.4], [-1.5, -9.5], [1.5, -7.5]]];
function paintSign(px, sign, x, y, s, flip, paint) { for (const part of sign) px.poly(part.map(([a, b]) => [x + a * s * flip, y + b * s]), paint); }
// A wooden or stone house seen from the front, with a roof that slopes to both sides.
function paintHut(px, x, y, w, h, wall, roof, K, windows = true) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  px.rect(x, y - h, w, h, wall[2]); px.rect(x + w - Math.round(2 * K), y - h, Math.round(2 * K), h, wall[1]); px.rect(x, y - 1, w, 1, wall[0]);
  const dw = Math.round(5 * K), dh = Math.round(h * 0.66), dx = x + Math.round(w * 0.5 - dw / 2);
  px.rect(dx, y - dh, dw, dh, roof[0]); px.put(dx + dw - 2, y - Math.round(dh * 0.5), ink('#ffe08a'));
  if (windows) for (const q of [0.12, 0.7]) { const a = x + Math.round(w * q), b = Math.round(w * 0.17), c = Math.round(h * 0.34); px.rect(a, y - Math.round(h * 0.78), b, c, ink('#5f9ad0')); px.rect(a, y - Math.round(h * 0.78), b, 1, ink('#c8e6f8')); px.rect(a, y - Math.round(h * 0.78) + c, b, 1, wall[0]); }
  const rh = Math.round(h * 0.85); for (let k = 0; k < rh; k++) { const a = Math.round(x - 3 * K + k * 0.8); px.rect(a, y - h - k, Math.round(w + 6 * K - k * 1.6), 1, roof[k < 1 ? 0 : k % Math.max(3, Math.round(3 * K)) ? 2 : 1]); }
}
const HOENN_TREES = inks('#1a5a3a', '#26783f', '#3c9746', '#5fb64e', '#8bd05c', '#b8e67a', '#e0f4a4');

Object.assign(STAGES, {
  // ---------- Route 102: a short road past small ponds, with Petalburg City at its end ----------
  route102: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(8001);
      paintSky(sky, hy + 3, inks('#1f86dc', '#38a0e8', '#5cb8f0', '#88cff6', '#b4e2fa', '#dcf2fb', '#f8fbf0'));
      paintHills(p, hy + 3, (x) => hy - 10 * K - noise(x * 0.014, 5, 5) * 20 * K, inks('#6cb0c0', '#86c4c4', '#a4d6c8', '#c8e8d0'), 81, 0.3);
      paintForest(p, hy + 3, 7 * K, 3, inks('#1d6a48', '#2c8649', '#48a24e', '#74c05a', '#a6da70'), 8002, (x) => 8 * K * noise(x * 0.022, 4) - (Math.abs(x - W * 0.47) < 30 * K ? 11 * K : 0));
      paintHut(p, W * 0.405, hy + 4 * K, 20 * K, 9 * K, inks('#b89a78', '#d8c8a4', '#faf0d4'), inks('#7a3428', '#c05a3c', '#e8825a'), K);
      paintHut(p, W * 0.485, hy + 3 * K, 16 * K, 7 * K, inks('#b89a78', '#d8c8a4', '#faf0d4'), inks('#7a3428', '#b85038', '#dc7450'), K);
      const road = roadAt(W, H, hy, K, 0.465, 0.12, 0.13), grass = inks('#3f9a48', '#58b24e', '#76c858', '#98da68', '#bdea84'), sand = inks('#a8844c', '#c8a464', '#e0c480', '#f0da9e', '#faecc0');
      paintMeadow(p, s, road, grass, sand, 81);
      const cliff = inks('#7a5630', '#a07844', '#c49c5c', '#e0c07c');
      paintLedge(p, W * 0.72, W + 9, hy + 13 * K, 5 * K, grass, cliff, BLADES[0]);
      const ponds = [[W * 0.225, hy + 27 * K, 52 * K, 9.5 * K], [W * 0.69, hy + 71 * K, 60 * K, 12 * K]]; if (H > W) { ponds[0][0] = W * 0.2; ponds[1] = [W * 0.86, H * 0.86, 60 * K, 17 * K]; }
      const at = pondAt(ponds, 82), water = inks('#15588c', '#1f74ac', '#3494c8', '#5cb4dc', '#94d6ec', '#d8f4f8'), bank = inks('#8a6a40', '#b08c54', '#d4b474', '#ecd89c');
      paintPonds(p, ponds, at, water, bank);
      ponds.forEach(([a, b, rx, ry], n) => { // lily pads and reeds
        for (let i = 0; i < 9; i++) { const u = roll(0, 6.28), r = roll(0.3, 0.78), x = a + Math.cos(u) * rx * r, y = b + Math.sin(u) * ry * r, w = (2.4 + n * 1.4) * K; for (let j = Math.floor(-w * 0.4); j <= w * 0.4; j++) for (let k = Math.floor(-w); k <= w; k++) if (Math.hypot(k / w, j / (w * 0.42)) < 1 && !(k > 0 && Math.abs(j) < k * 0.16)) p.put(x + k, y + j, HOENN_TREES[j < 0 ? 4 : 3]); if (i % 3 === 0) { p.put(x, y - 1, ink('#ff9ac4')); p.put(x + 1, y - 1, ink('#ffd8e8')); p.put(x, y - 2, ink('#ffe8f2')); } }
        for (let i = 0; i < 22; i++) { const u = roll(3.3, 6.1), x = a + Math.cos(u) * rx * 1.08, y = b + Math.sin(u) * ry * 1.02; paintTuft(p, x, y, roll(5, 10) * K * (1 + n * 0.3), 3, BLADES, i, roll(-1, 1)); }
      });
      for (const [x, y, h, n] of [[0.33, 6, 36, 1], [0.61, 5, 33, 2], [0.7, 7, 40, 3], [0.255, 8, 44, 4], [0.8, 9, 47, 5], [0.17, 11, 52, 6], [0.9, 12, 56, 7], [0.075, 15, 62, 8], [0.99, 17, 66, 9], [-0.01, 23, 74, 10]]) { paintShade(p, W * x + 3, hy + y * K, h * 0.42 * K, 3 * K, BLADES[0], 0.42); paintTree(p, W * x, hy + y * K, h * K, HOENN_TREES, BARK, 8010 + n); }
      plantMeadow(p, s, (x, y, m) => onRoad(road)(x, y, m) || at(x, y) < 1.3, [...BLADES], [inks('#c84a6a', '#ff86a4', '#ffe48a'), inks('#d8a020', '#ffd84a', '#fff6c8')], 83, 0.006);
      const tall = []; grassPatch(tall, W * 0.4, hy + 45 * K, W * 0.05, 5 * K, 7 * K, hy, K, roll, W); grassPatch(tall, W * 0.95, H * 0.6, W * 0.09, 8 * K, 7 * K, hy, K, roll, W); if (H > W) grassPatch(tall, W * 0.15, H * 0.62, W * 0.14, 9 * K, 8 * K, hy, K, roll, W);
      return [sky.canvas(), cloudBank(W, hy, 5, [0.36, 0.28], 60 * K, CLOUDS, 8030, 2.4), p.canvas(), glinting(ponds.flatMap(([a, b, rx, ry], i) => [[a - rx * 0.4, b, 7 * K], [a + rx * 0.3, b - ry * 0.4, 6 * K], [a + rx * 0.1, b + ry * 0.45, 9 * K]]), ['#ffffff', '#d8f4f8']), swaying(tall, BLADES, K, 31), falling(5, W, H, ['#8bd05c', '#b8e67a'], -9, 7, 12)];
    },
    pad(px, side) { grassPad(px, side, LAWN, BLADES, EARTH); },
  },

  // ---------- Petalburg Woods: sunbeams between old trees ----------
  petalburgwoods: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, p = new Pix(W, H), roll = dice(8101), cx = Math.round(W * 0.47), base = Math.round(hy + 3 * K);
      const leaf = inks('#0c3a2c', '#155034', '#22703c', '#3c9444', '#68b84e', '#a4d862', '#dcf28c', '#fdfcc8'), bark = inks('#2a1c1a', '#442e24', '#644530', '#8a6440', '#b48a58', '#dcb880'), moss = inks('#22603a', '#3c8a42', '#72b450', '#b0dc6c');
      const lit = (x, y) => clamp01(1.12 - Math.hypot((x - cx) / (W * 0.36), (y - hy * 0.45) / (hy * 1.05)));
      for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) p.put(x, y, tone(leaf, clamp01(0.16 + lit(x, y) * 0.78 + (fbm(x * 0.07, y * 0.09, 5) - 0.5) * 0.6), x, y, 0.6));
      // Trunks from far to near; the light falls between them.
      for (let n = 0; n < 3; n++) for (let i = 0; i < 12 - n; i++) {
        const x = W * (i + 0.5 + (hash(i, n, 7) - 0.5) * 0.7) / (12 - n); if (Math.abs(x - cx) < (15 + n * 19) * K) continue;
        const pal = n === 0 ? inks('#3c7048', '#5a9050', '#86b05c', '#b4cc74') : bark;
        paintTrunk(p, x, base + n * 3 * K, (2.2 + n * 2.6 + roll(0, 1.4)) * K, pal, n ? moss : null, 8110 + i + n * 20, 0.34 + lit(x, hy * 0.5) * 0.36);
      }
      for (let n = 0; n < 2; n++) for (let i = 0; i < 14; i++) { const x = W * (i + roll(0, 1)) / 14, side = Math.abs(x - cx) / (W * 0.5); paintLeaves(p, x, hy * (side * 0.22 - 0.02 - n * 0.05), 24 * K, 11 * K, leaf.slice(0, n ? 6 : 7), 8140 + i + n * 20, 0.36); }
      for (let i = 0; i < 20; i++) { const x = W * (i + 0.5) / 20 + roll(-3, 3); if (Math.abs(x - cx) > 24 * K) paintLeaves(p, x, base - 3 * K, 14 * K, 7 * K, leaf.slice(0, 7), 8180 + i, 0.5); }
      const road = roadAt(W, H, hy, K, 0.462, 0.07, 0.12), grass = inks('#1c5a38', '#2a743e', '#439344', '#6cb24e', '#a0d062', '#d4ec88'), soil = inks('#5a4430', '#7a5f3e', '#9c7e50', '#bfa068', '#e0c88c');
      const patch = (X, Z) => noise(X * 1.7 + 3, Z * 1.5, 88) > 0.6 ? 0.3 : 0; // light that falls through the leaves
      paintGround(p, base, cx, 165 * K, (x, y, X, Z, d) => {
        const [c, half] = road(y), l = c - half + roadEdge(y, hy, 1), r = c + half + roadEdge(y, hy, 2), g = patch(X, Z) + lit(x, hy * 0.6) * 0.12;
        if (x > l && x < r) return tone(soil, clamp01((x - l < 1.2 ? 0 : 0.36) + g + (fbm(X * 3.2, Z * 3.2, 6) - 0.5) * 0.5), x, y, 0.5);
        return tone(grass, clamp01(0.24 + g + (fbm(X * 2.2, Z * 1.7, 2) - 0.5) * 0.7 + (d > 10 && hash(x, y >> 1, 12) > 0.93 ? 0.16 : 0)), x, y, 0.5);
      });
      // Roots and mushrooms.
      for (const [x, y, w, n] of [[0.29, 12, 9, 1], [0.68, 10, 9, 2], [0.13, 24, 14, 3], [0.94, 30, 13, 4]]) { const X = W * x, Y = hy + y * K; paintShade(p, X, Y, w * 2.1 * K, 3 * K, leaf[0], 0.55); paintTrunk(p, X, Y, w * K, bark, moss, 8210 + n, 0.42 + lit(X, hy * 0.5) * 0.2); for (const q of [-1, 1]) for (let k = 0; k < w * 1.3 * K; k++) p.rect(X + q * (w * 0.7 * K + k), Y - w * 0.3 * K * (1 - k / (w * 1.3 * K)), 1, Math.max(1, w * 0.3 * K * (1 - k / (w * 1.3 * K))), tone(bark, clamp01(0.5 - q * 0.15 - (k / w) * 0.05))); }
      const cap = [inks('#8c3a2c', '#c8583c', '#f08a5c', '#ffd8b0'), inks('#9a7634', '#cfa04c', '#f0d080', '#fff4cc')];
      for (const [x, y, r, c] of [[0.345, 15, 4, 0], [0.365, 17, 2.6, 0], [0.625, 13, 3.4, 1], [0.2, 33, 6, 1], [0.225, 36, 4, 1], [0.555, 58, 5, 0], [0.86, 49, 6, 0], [0.89, 52, 4, 0]]) { const X = W * x, Y = hy + y * K, R = r * K; paintShade(p, X + 1, Y, R * 1.3, R * 0.35, leaf[0], 0.5); for (let k = 0; k < R * 1.1; k++) for (let i = Math.floor(-R * 0.32); i <= R * 0.32; i++) p.put(X + i, Y - k, ink(i > 0 ? '#d4bc94' : '#f4e6c4')); for (let k = 0; k < R; k++) { const w = R * Math.sqrt(1 - (k / R) ** 2); for (let i = Math.floor(-w); i <= w; i++) p.put(X + i, Y - R * 0.9 - k, hash(i >> 1, k >> 1, r * 9) > 0.86 ? cap[c][3] : tone(cap[c].slice(0, 3), clamp01(0.55 - (i / R) * 0.3 + (k / R) * 0.3))); } }
      plantMeadow(p, s, onRoad(road), grass.slice(0, 5), [inks('#8c9adc', '#c0ccff', '#ffffff')], 84, 0.01);
      for (const [ax, bx, w, k] of [[-20, -74, 13, 0.4], [4, -30, 16, 0.42], [40, 22, 12, 0.36], [70, 74, 10, 0.3]]) paintBeam(p, cx + ax * K + 20 * K, 0, w * 0.45 * K, cx + bx * K, hy + 34 * K, w * K, ink('#fffbc4'), k);
      const tall = []; grassPatch(tall, W * 0.09, H * 0.74, W * 0.09, 8 * K, 7 * K, hy, K, roll, W); grassPatch(tall, W * 0.72, H * 0.8, W * 0.11, 7 * K, 7 * K, hy, K, roll, W);
      return [p.canvas(), swaying(tall, inks('#155034', '#22703c', '#3c9444', '#68b84e', '#a4d862'), K, 32), floating(30, W * 0.15, hy * 0.2, W * 0.7, H * 0.55, ['#fdfcc8', '#dcf28c'], 0.04, 81), falling(6, W, H, ['#a4d862', '#68b84e'], -5, 8, 13)];
    },
    pad(px, side) { grassPad(px, side, inks('#2a743e', '#439344', '#6cb24e', '#94ca5c', '#c0e078', '#e4f49c'), inks('#0c3a2c', '#1c5a38', '#2a743e', '#6cb24e', '#a0d062'), EARTH); },
  },

  // ---------- Granite Cave: the room with the old drawings ----------
  granitecave: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(8201), cx = Math.round(W * 0.475), f = 165 * K;
      const wall = inks('#14131e', '#24232f', '#393843', '#54525c', '#747078', '#9c9696', '#c8c0b4'), stone = inks('#1a1822', '#2c2a34', '#454250', '#625e68', '#868088', '#b0a8a4', '#dcd4c4');
      const lit = (x, y) => clamp01(1.15 - Math.hypot((x - cx) / (W * 0.4), (y - hy * 0.55) / (hy * 1.15)));
      paintRockWall(p, 0, hy + 5, 17 * K, wall, 82, (x, y) => 0.1 + lit(x, y) * 0.52);
      // The smooth wall with the drawings: the land and the sea.
      const rw = 74 * K, rt = hy * 0.12, slab = inks('#34303a', '#4e4848', '#6c6258', '#8c7e6a', '#ac9c80', '#ccbc9a', '#e8dab8');
      const on = (x, y) => { const e = Math.max(Math.abs(x - cx) / rw, (hy - y) / (hy - rt)) + (noise(x * 0.05, y * 0.05, 5) - 0.5) * 0.36 + (noise(x * 0.22, y * 0.22, 6) - 0.5) * 0.1; return e; };
      for (let y = Math.floor(rt - 8 * K); y < hy + 4; y++) for (let x = Math.floor(cx - rw * 1.1); x < cx + rw * 1.1; x++) { const e = on(x, y); if (e < 1) { const crack = Math.abs(noise(x * 0.05, y * 0.07, 9) - 0.5) < 0.012; p.put(x, y, tone(slab, clamp01((e > 0.93 ? 0.12 : 0.34) + lit(x, y) * 0.34 + (fbm(x * 0.05, y * 0.07, 7) - 0.5) * 0.7 - (crack ? 0.2 : 0)), x, y, 0.45)); } }
      const daub = (c, seed) => (x, y) => (on(x, y) < 0.95 && hash(x >> 1, y >> 1, seed) > 0.07 ? mixInk(p.get(x, y), c, 0.8) : 0);
      const sy = hy * 0.6, z = Math.min(2.1 * K, rw / 26);
      paintSign(p, LAND_SIGN, cx - 32 * K, sy, z, 1, daub(ink('#9c2f22'), 3)); paintSign(p, SEA_SIGN, cx + 34 * K, sy, z, 1, daub(ink('#1f4a86'), 4));
      const white = ink('#fff4d8'), eye = (x, y) => { p.put(x, y, white); p.put(x + 1, y, white); };
      eye(cx - 32 * K + 6 * z, sy - 8.4 * z); eye(cx + 34 * K - 7 * z, sy - z);
      for (let i = 0; i < 7; i++) p.line(cx - 32 * K - 9 * z + i * 3 * z, sy + 10.5 * z, cx - 32 * K - 8 * z + i * 3 * z, sy + 9.6 * z, ink('#6a3a24')); // hills and waves under them
      for (let i = 0; i < 24 * z; i++) p.put(cx + 34 * K - 12 * z + i, sy + 11 * z + Math.sin(i / z * 1.7) * 0.8 * z, ink('#2a5a94'));
      for (let i = 0; i < 9; i++) { const x = cx + (i - 4) * 15 * K, y = hy * 0.22 + hash(i, 5) * 3 * K; if (i % 2) for (let k = 0; k < 12; k++) p.put(x + Math.cos(k / 12 * 6.28) * 2.6 * K, y + Math.sin(k / 12 * 6.28) * 2.6 * K, daub(ink('#a06a20'), 5)(x, y) || slab[1]); else { p.line(x, y - 3 * K, x, y + 2 * K, ink('#5a2a1c')); p.line(x - 2 * K, y, x + 2 * K, y - K, ink('#5a2a1c')); p.line(x, y + 2 * K, x - 2 * K, y + 5 * K, ink('#5a2a1c')); p.line(x, y + 2 * K, x + 2 * K, y + 5 * K, ink('#5a2a1c')); } }
      for (let i = 0; i < 20; i++) { const x = W * (i + roll(0, 1)) / 20, e = Math.abs(x - cx) / (W * 0.5); paintSpike(p, x, -2, roll(3, 7) * K, roll(8, 18) * K * (0.5 + e), wall, x < cx ? 1 : -1, 0.16 + e * 0.05); }
      paintCaveFloor(p, hy + 3, cx, f, stone, 83, (x, y) => 0.2 + clamp01(1.05 - inOval(x, y, cx, hy + 20 * K, W * 0.34, 62 * K)) * 0.52);
      const pools = [[W * 0.29, hy + 30 * K, 26 * K, 4.6 * K]], at = pondAt(pools, 84); paintPonds(p, pools, at, inks('#0c1a34', '#16305a', '#245084', '#4a80ac', '#8cb8cc', '#d8eef0'), stone.slice(2, 6));
      for (const [x, y, r, n] of [[0.24, 5, 9, 1], [0.71, 4, 8, 2], [0.17, 9, 14, 3], [0.8, 7, 13, 4], [0.07, 17, 20, 5], [0.93, 13, 19, 6], [0.36, 8, 4, 7], [0.61, 6, 4, 8], [0.4, 47, 5, 9], [0.985, 50, 14, 10]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.3 * K, r * 1.25 * K, r * 0.34 * K, wall[0], 0.6); paintRock(p, X, Y, r * K, r * 0.85 * K, wall.slice(1), 8220 + n, X < cx ? 0.5 : -0.5, -0.7); }
      paintBeam(p, cx + 66 * K, 0, 7 * K, cx - 4 * K, hy + 34 * K, 44 * K, ink('#ffeec0'), 0.34); // the sun through a hole in the roof
      return [p.canvas(), glinting([[pools[0][0] - 8 * K, pools[0][1], 6 * K], [pools[0][0] + 9 * K, pools[0][1] + 2 * K, 5 * K]], ['#d8eef0']), floating(26, cx - 44 * K, hy * 0.2, 110 * K, hy * 1.3, ['#fff4d8', '#dcc89c'], 0.035, 82), rippling([[pools[0][0], pools[0][1], 9 * K]], '#d8eef0', 0.3)];
    },
    pad(px) { stonePad(px, inks('#1a1822', '#2c2a34', '#454250', '#625e68', '#868088', '#b0a8a4', '#dcd4c4')); },
  },

  // ---------- Route 116: the mountain road to the Rusturf Tunnel ----------
  route116: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(8301), cx = Math.round(W * 0.475);
      paintSky(sky, hy + 3, inks('#2a78d4', '#4694e2', '#6cb0ec', '#98ccf2', '#c4e2f6', '#ecf4ee'));
      const rock = inks('#3e2e2c', '#5e463a', '#80644c', '#a48662', '#c6aa80', '#e2cca4', '#f8ecd0'), grass = inks('#4a9440', '#62ac48', '#80c454', '#a2d666', '#c8e884');
      paintPeaks(p, hy, [[W * 0.1, 60 * K, 70 * K], [W * 0.9, 64 * K, 74 * K], [W * 0.66, 58 * K, 60 * K], [W * 0.3, 56 * K, 58 * K]], inks('#7488a8', '#8ca0b8', '#a8bac8', '#c8d4d8'), null, 9);
      // The mountain side in two steps, each with grass on it.
      const step = (top, base, shift, seed) => {
        const at = (x) => top + (noise(x * 0.02, 3, seed) - 0.5) * 12 * K + Math.max(0, shift - Math.abs(x - cx)) * 0.12;
        paintRockWall(p, 0, base, 11 * K, rock, seed, (x, y) => (y < at(x) ? -1 : clamp01(0.62 - ((y - at(x)) / (base - at(x))) * 0.34 + (x < cx ? 0.05 : -0.05))));
        for (let x = 0; x < W; x++) { const y = Math.round(at(x)); for (let k = -2; k < 3 * K + hash(x >> 1, seed) * 3 * K; k++) p.put(x, y + k, tone(grass, clamp01(0.8 - k * 0.14 + (hash(x, k, 4) - 0.5) * 0.3))); if (hash(x, 6, seed) > 0.72) paintTuft(p, x, y - 1, 4 * K, 3, BLADES, x, 0); }
      };
      step(hy * 0.4, hy + 4, 0, 831); for (const [x, h, n] of [[0.2, 25, 1], [0.27, 20, 2], [0.7, 23, 3], [0.79, 27, 4], [0.6, 18, 5], [0.36, 17, 6]]) paintTree(p, W * x, hy * 0.56, h * K, HOENN_TREES, BARK, 8320 + n);
      step(hy * 0.68, hy + 4, 40 * K, 832);
      // The mouth of the tunnel with its beams.
      const wood = inks('#3a2418', '#5e3c26', '#8a5c38', '#b48450', '#dcb078'), th = 33 * K, tw = 20 * K; paintGlow(p, cx, hy - 8 * K, 40 * K, 30 * K, rock[0], 0.4); paintTunnel(p, cx, hy + 5, tw, th, inks('#0a080c', '#181218', '#2a2022'), rock[1]);
      for (const q of [-1, 1]) { paintColumn(p, cx + q * tw * 0.95, hy - th * 0.86, hy + 5, 2.6 * K, wood, { lit: -1, base: 0.5, grain: 0.3 }); }
      for (let k = 0; k < 5 * K; k++) for (let i = Math.floor(-tw * 1.25); i < tw * 1.25; i++) p.put(cx + i, hy - th * 0.92 + k, tone(wood, clamp01(0.82 - (k / 5 / K) * 0.6 + (noise(i * 0.1, k, 5) - 0.5) * 0.3)));
      for (let i = 0; i < 4; i++) p.put(cx - tw * 1.05 + (i & 1) * 2, hy - th * 0.86 + (i >> 1) * 2, wood[0]);
      const road = roadAt(W, H, hy, K, 0.47, 0.1, 0.14), sand = inks('#96744a', '#b89262', '#d4b27e', '#e8cc9c', '#f6e6c0');
      const half0 = road; const path = (y) => { const [c, h] = half0(y); return [c, h + Math.max(0, 12 * K - (y - hy) * 0.9)]; };
      paintMeadow(p, s, path, grass, sand, 85);
      paintLedge(p, W * 0.6, W + 9, hy + 11 * K, 6 * K, grass, rock.slice(1, 6), BLADES[0]); paintLedge(p, -9, path(hy + 26 * K)[0] - path(hy + 26 * K)[1] - 12 * K, hy + 26 * K, 8 * K, grass, rock.slice(1, 6), BLADES[0]); paintLedge(p, W * 0.72, W + 9, hy + 62 * K, 10 * K, grass, rock.slice(1, 6), BLADES[0]);
      for (const [x, y, r, n] of [[0.36, 6, 6, 1], [0.6, 5, 5, 2], [0.25, 15, 8, 3], [0.68, 28, 5, 4], [0.05, 47, 13, 5], [0.93, 42, 7, 6], [0.4, 60, 4, 7]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, BLADES[0], 0.5); paintRock(p, X, Y, r * K, r * 0.85 * K, rock.slice(1), 8340 + n); }
      for (const [x, y, h, n] of [[0.16, 9, 40, 1], [0.85, 8, 38, 2], [0.06, 14, 54, 3], [0.96, 13, 52, 4]]) { paintShade(p, W * x + 3, hy + y * K, h * 0.42 * K, 3 * K, BLADES[0], 0.42); paintTree(p, W * x, hy + y * K, h * K, HOENN_TREES, BARK, 8350 + n); }
      plantMeadow(p, s, onRoad(path), BLADES, [inks('#c86a2a', '#ffa04a', '#fff0a0'), inks('#8c8cc8', '#e4e8ff', '#ffe07a')], 86, 0.007);
      const tall = []; grassPatch(tall, W * 0.17, hy + 50 * K, W * 0.08, 7 * K, 7 * K, hy, K, roll, W); grassPatch(tall, W * 0.97, H * 0.6, W * 0.06, 6 * K, 7 * K, hy, K, roll, W);
      return [sky.canvas(), cloudBank(W, hy, 5, [0.2, 0.24], 62 * K, CLOUDS, 8360, 2.6), p.canvas(), swaying(tall, BLADES, K, 33), falling(5, W, H, ['#e2cca4', '#c8e884'], -10, 6, 14)];
    },
    pad(px, side) { grassPad(px, side, LAWN, BLADES, inks('#5e463a', '#80644c', '#a48662', '#c6aa80')); },
  },

  // ---------- Route 117: flower beds and the Pokémon Day Care ----------
  route117: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(8401), cx = Math.round(W * 0.47);
      paintSky(sky, hy + 3, inks('#3c9ce8', '#5cb4f0', '#84ccf6', '#aee0fa', '#d6f0fc', '#fdf8ee'));
      paintHills(p, hy + 3, (x) => hy - 12 * K - noise(x * 0.012 + 2, 5, 5) * 24 * K, inks('#7cb8c8', '#98cccc', '#b8e0d0', '#dcf0d8'), 86, 0.3); paintHills(p, hy + 3, (x) => hy - 4 * K - noise(x * 0.018 + 8, 9, 6) * 14 * K, inks('#4ca45c', '#6cbc62', '#90d06c', '#bce484'), 87, 0.4);
      paintForest(p, hy + 3, 5.5 * K, 2, inks('#23784a', '#389450', '#5cb058', '#8ccc68', '#bce488'), 8402, (x) => 3 * K * noise(x * 0.03, 4) - (Math.abs(x - cx) < 32 * K ? 8 * K : 0));
      const grass = inks('#46a048', '#60b850', '#80cc5c', '#a2de70', '#c8ee90'), path = inks('#b09468', '#ccb284', '#e4cea0', '#f4e4c0', '#fff6dc');
      const road = (y) => { const t = Math.max(0, (y - hy) / (H - hy)); return [cx + W * 0.03 * t, 5 * K + t * W * 0.13]; }; paintMeadow(p, s, road, grass, path, 88);
      // The Day Care: a wide house with a green roof and a sign with a Poké Ball.
      const hx = Math.round(cx - 25 * K), hw = Math.round(50 * K), hh = Math.round(15 * K), y0 = Math.round(hy + 5 * K), wall = inks('#b09a7c', '#dccaa8', '#fdf4dc'), roof = inks('#1c5a4c', '#2c8068', '#4aa884', '#84d0a8');
      paintShade(p, cx + 3 * K, y0, 31 * K, 3 * K, BLADES[0], 0.4); p.rect(hx, y0 - hh, hw, hh, wall[2]); p.rect(hx + hw - Math.round(3 * K), y0 - hh, Math.round(3 * K), hh, wall[1]); for (let i = 0; i < hw; i++) { p.put(hx + i, y0 - 1, wall[0]); p.put(hx + i, y0 - Math.round(4 * K), wall[1]); }
      for (let k = 0; k < 14 * K; k++) { const a = Math.round(-5 * K + k * 0.75), row = Math.floor(k / (3.4 * K)); for (let i = a; i < hw - a; i++) p.put(hx + i, y0 - hh - k, k < 1 ? roof[0] : tone(roof, clamp01(0.62 + (k / 14 / K) * 0.2 - (k % Math.round(3.4 * K) < 1 ? 0.35 : 0) - ((i + row * 2 * K) % (5 * K) < 1 ? 0.14 : 0) - (i > hw * 0.8 ? 0.14 : 0)))); }
      for (const q of [0.1, 0.28, 0.64, 0.82]) { const a = Math.round(hx + hw * q), w = Math.round(6 * K), h = Math.round(6 * K), b = Math.round(y0 - 12 * K); p.rect(a - 1, b - 1, w + 2, h + 2, ink('#a0704a')); p.rect(a, b, w, h, ink('#6cb0dc')); p.line(a, b + h - 1, a + w * 0.6, b, ink('#d8f0fc')); p.rect(a - 1, b + h, w + 2, Math.round(2 * K), ink('#8a5636')); for (let i = -1; i < w + 1; i += 2) p.put(a + i, b + h - 1, ink(i % 4 === 1 ? '#ff7a96' : '#ffd84a')); }
      p.rect(cx - Math.round(3.6 * K), y0 - Math.round(11 * K), Math.round(7.2 * K), Math.round(11 * K), ink('#8a5636')); p.rect(cx - Math.round(2.6 * K), y0 - Math.round(10 * K), Math.round(5.2 * K), Math.round(10 * K), ink('#b87c4c')); p.put(cx + 1 * K, y0 - 5 * K, ink('#ffe08a'));
      paintBall(p, cx, y0 - hh - 6 * K, 5.4 * K, inks('#a08860', '#fdf4dc', '#ffffff')); for (let j = Math.floor(-4.4 * K); j < 0; j++) for (let i = Math.floor(-4.4 * K); i <= 4.4 * K; i++) if (Math.hypot(i, j) < 4.4 * K) p.put(cx + i, y0 - hh - 6 * K + j, ink(i < -K && j < -2 * K ? '#ff8a7a' : '#e0483c')); p.rect(cx - Math.round(4.4 * K), y0 - hh - Math.round(6 * K), Math.round(8.8 * K), 1, ink('#3c3438')); p.rect(cx - 1, y0 - hh - Math.round(6 * K) - 1, 3, 3, ink('#ffffff'));
      // White fences around the yard.
      const fence = (x0, x1, y, h) => { for (let x = Math.floor(x0); x < x1; x++) { const post = (x - Math.floor(x0)) % Math.max(4, Math.round(h * 0.8)) < Math.max(1, h * 0.18); for (let k = 0; k < h; k++) if (post || Math.abs(k - h * 0.35) < h * 0.09 || Math.abs(k - h * 0.72) < h * 0.09) p.put(x, y - k, ink(k > h * 0.8 ? '#ffffff' : post ? '#f4f2ea' : '#d8dce0')); p.tint(x, y + 1, BLADES[0], 0.4); } };
      fence(-2, cx - 32 * K, hy + 7 * K, 7 * K); fence(cx + 33 * K, W + 2, hy + 7 * K, 7 * K);
      for (const [x, y, h, n] of [[0.24, 5, 32, 1], [0.76, 5, 34, 2], [0.13, 6, 42, 3], [0.88, 6, 44, 4], [0.03, 6, 50, 5], [0.99, 6, 50, 6]]) paintTree(p, W * x, hy + y * K, h * K, HOENN_TREES, BARK, 8410 + n);
      fence(-2, W * 0.2, hy + 9 * K, 8 * K); fence(W * 0.8, W + 2, hy + 9 * K, 8 * K);
      // Flower beds: rows of one color each, in frames of earth.
      const soil = inks('#1f6b34', '#2a7c38', '#3c9440'), petals = [inks('#c02c48', '#f4546c', '#ffe08a'), inks('#d88a18', '#ffc83c', '#fff6c0'), inks('#b84a9c', '#f48cd0', '#fff0a8'), inks('#c8d0e8', '#ffffff', '#ffd84a'), inks('#5a4cc0', '#9488f4', '#fff0a8')];
      const beds = H > W ? [[-1, 14, 27, 0], [1, 14, 25, 2], [-1, 52, 74, 3], [1, 92, 122, 1]] : [[-1, 14, 26, 0], [1, 13, 21, 2], [-1, 36, 54, 3], [1, 74, 96, 1]];
      for (const [q, a, b, c] of beds) for (let y = Math.floor(hy + a * K); y < Math.min(H, hy + b * K); y++) { const [m, h] = road(y), d = y - hy, near = m + q * (h + 5 * K + d * 0.1), out = m + q * (h + 5 * K + d * 0.1 + 30 * K + d * 1.7); for (let x = Math.floor(Math.min(near, out)); x < Math.max(near, out); x++) p.put(x, y, Math.min(Math.abs(x - near), Math.abs(x - out)) < 1.5 || y < hy + a * K + 1 || y > hy + b * K - 2 ? ink('#c8b48c') : tone(soil, 0.5 + (hash(x >> 1, y, 4) - 0.5) * 0.8)); }
      for (const [q, a, b, c] of beds) for (let y = hy + a * K + 2, r = 0; y < Math.min(H, hy + b * K - 1); r++) { const d = y - hy, [m, h] = road(y), near = h + 5 * K + d * 0.1, z = 1.6 + d * 0.028; for (let i = 0; i < 30 * K + d * 1.7 - 4; i += 1.2 + z * 1.3) { const x = m + q * (near + 3 + i + (r & 1) * z); if (hash(Math.round(i), r, 5) > 0.5) paintTuft(p, x, y + z + 1, 2 + z, 3, BLADES.slice(1), r + Math.round(i), 0); paintFlower(p, x, y - z * 0.6 + hash(Math.round(i), r) * 1.4, z, petals[(c + r) % 5], BLADES[1]); } y += 2.4 + d * 0.05; }
      plantMeadow(p, s, (x, y, m) => onRoad(road)(x, y, m) || beds.some(([q, a, b]) => y > hy + a * K - 5 && y < hy + b * K + 4 && (x - road(y)[0]) * q > road(y)[1]), BLADES, null, 89, 0.005);
      const flies = (ctx, t) => { for (let i = 0; i < 6; i++) { const x = Math.round(W * hash(i, 1, 9) + Math.sin(t * 0.5 + i * 2) * 18), y = Math.round(hy + (10 + hash(i, 2, 9) * 34) * K + Math.sin(t * 1.1 + i) * 5), open = Math.sin(t * 7 + i) > 0; ctx.fillStyle = ['#ffffff', '#ffe86a', '#ffb0d4'][i % 3]; ctx.fillRect(x - 1, y - (open ? 1 : 0), 1, 2); ctx.fillRect(x + 1, y - (open ? 1 : 0), 1, 2); ctx.fillStyle = '#4a3a40'; ctx.fillRect(x, y, 1, 1); } };
      return [sky.canvas(), cloudBank(W, hy, 5, [0.3, 0.28], 58 * K, inks('#b4d4f0', '#cce4f8', '#e4f2fc', '#f8fcff', '#ffffff'), 8430, 2.2), p.canvas(), flies, falling(9, W, H, ['#ff9ab8', '#ffe07a', '#ffffff'], -8, 6, 15)];
    },
    pad(px, side) { grassPad(px, side, LAWN, BLADES, EARTH); },
  },

  // ---------- Route 110: the Cycling Road above grass and sea ----------
  route110: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), up = new Pix(W, H), roll = dice(8501), cx = Math.round(W * 0.47), hs = Math.round(hy + 2 * K);
      paintSky(sky, hy + 3, inks('#1c80dc', '#389ae6', '#60b4ee', '#90ccf4', '#c0e4f8', '#ecf8f8'));
      // Mt. Chimney far away.
      paintPeaks(sky, hs, [[W * 0.2, 45 * K, 82 * K]], inks('#7c8cb0', '#94a4c0', '#b0bcd0', '#ccd4dc'), null, 12); for (let i = Math.floor(-7 * K); i < 7 * K; i++) for (let k = 0; k < 4 * K; k++) if (noise(i * 0.3, 4) * 4 * K > k) sky.put(W * 0.2 + i, hs - 45 * K + k, ink('#7c8cb0'));
      paintForest(p, hs + 1, 5 * K, 2, inks('#2c7c5c', '#409664', '#64b068', '#94cc78', '#c0e494'), 8502, (x) => (x < W * 0.5 ? 6 * K * noise(x * 0.03, 4) : -20 * K));
      const sea = inks('#0f5a94', '#1a74b0', '#2c90c8', '#50acdc', '#84cce8', '#c0e8f2', '#f0fcfa');
      paintWater(p, hs, cx, H, K, sea, { deep: 0.14 });
      const shore = (y) => W * 0.5 + (y - hy) * 0.52 + (noise(y * 0.05, 4, 6) - 0.5) * (y - hy) * 0.5, road = roadAt(W, H, hy, K, 0.4, 0.02, 0.12);
      const grass = inks('#3f9a48', '#58b24e', '#78c858', '#9cdc6a', '#c4ec88'), sand = inks('#b08c58', '#ccac74', '#e4cc98', '#f4e4bc', '#fff6dc');
      const q = new Pix(W, H); paintMeadow(q, s, road, grass, sand, 90);
      for (let y = Math.floor(hs); y < H; y++) for (let x = 0; x < W; x++) { const e = shore(y) - x, z = 3 * K + (y - hy) * 0.16; if (e > z) p.put(x, y, q.get(x, y) || p.get(x, y)); else if (e > 0) p.put(x, y, tone(sand, clamp01(0.35 + (e / z) * 0.5 + (hash(x, y, 4) - 0.5) * 0.4), x, y, 0.4)); else if (e > -2 || (e > -2 - z * 0.4 && noise(x * 0.12, y * 0.3, 7) > 0.55)) p.put(x, y, sea[6]); }
      // The bridge: a deck on pairs of pillars.
      const top = hy * 0.4, dk = 9 * K, conc = inks('#5c6c84', '#8494a8', '#acbac8', '#d0dae2', '#f0f4f6'), red = inks('#8c2c30', '#d0484a', '#f47c70');
      for (let i = -1; i < 8; i++) { const x = W * (0.02 + i * 0.156), foot = x < W * 0.5 ? hy + 5 * K : hy + 6 * K; for (const o of [7 * K, 0]) { paintColumn(up, x + o, top + dk, foot - (o ? 2 * K : 0), 2.8 * K, conc, { lit: -1, base: o ? 0.22 : 0.46 }); } up.rect(x - 4 * K, top + dk, 15 * K, 3 * K, conc[1]); up.rect(x - 4 * K, foot - 2 * K, 9 * K, 2.4 * K, conc[2]); if (x > W * 0.5) for (let k = Math.floor(-7 * K); k < 10 * K; k++) if (noise(k * 0.3, i, 6) > 0.35) up.put(x + k, foot + 1, sea[6]); }
      for (let x = 0; x < W; x++) { for (let k = 0; k < dk; k++) up.put(x, top + k, k < 1.4 * K ? red[k < 1 ? 2 : 1] : tone(conc, clamp01(0.86 - (k / dk) * 0.62 - (x % Math.round(26 * K) < 1 ? 0.25 : 0)), x, k, 0.2)); for (const k of [3.5, 6.5]) up.put(x, top - k * K, conc[4]); if (x % Math.round(6 * K) < 1) for (let k = 0; k < 7 * K; k++) up.put(x, top - k, conc[3]); }
      for (let i = 0; i < 5; i++) { const x = Math.round(W * (0.1 + i * 0.22)); for (let k = 0; k < 19 * K; k++) up.put(x, top - k, conc[1]); up.rect(x - 3 * K, top - 19 * K, 6 * K, 1.6 * K, conc[0]); up.rect(x - 2.4 * K, top - 17.6 * K, 4.8 * K, 1, ink('#fff4b0')); }
      // Cyclists ride along behind the railing.
      const rider = (c, f) => _frames(2, (n) => { const g = new Pix(13 * K, 13 * K), u = K, y = g.h - 1, w = [[3, 2.6], [9.6, 2.6]]; for (const [a, r] of w) for (let k = 0; k < 24; k++) g.put(a * u + Math.cos(k / 12 * 3.1416) * r * u, y - 2.6 * u + Math.sin(k / 12 * 3.1416) * r * u, ink('#2c3040')); g.line(3 * u, y - 2.6 * u, 6 * u, y - 5 * u, ink(c)); g.line(6 * u, y - 5 * u, 9.6 * u, y - 2.6 * u, ink(c)); g.line(6 * u, y - 5 * u, 6.4 * u, y - (n ? 1 : 2.4) * u, ink('#3c4468')); g.rect(5.4 * u, y - 9 * u, 2.6 * u, 4 * u, ink(f)); g.line(5.4 * u, y - 8 * u, 3 * u, y - 5.6 * u, ink('#f4c8a0')); g.rect(4.8 * u, y - 11.6 * u, 3 * u, 2.8 * u, ink('#f4c8a0')); g.rect(4.8 * u, y - 12.4 * u, 3.2 * u, 1.6 * u, ink(c)); return g; });
      const crew = [['#e04848', '#4878d8'], ['#48a860', '#f0b840'], ['#4868d0', '#e8e8f0']].map(([a, b]) => rider(a, b)), riding = (ctx, t) => crew.forEach((pics, i) => { const x = W + 20 - ((t * (15 + i * 4) + i * W * 0.4) % (W + 50)); ctx.drawImage(pics[Math.floor(t * 4 + i) & 1], Math.round(x), Math.round(top - 13 * K + 1)); });
      for (const [x, y, h, n] of [[0.13, 9, 40, 1], [0.03, 13, 54, 2], [0.225, 7, 30, 3]]) { paintShade(up, W * x + 3, hy + y * K, h * 0.42 * K, 3 * K, BLADES[0], 0.42); paintTree(up, W * x, hy + y * K, h * K, HOENN_TREES, BARK, 8510 + n); }
      for (const [x, y, r, n] of [[0.965, 14, 9, 1], [0.6, 9, 4, 2], [0.93, 48, 8, 3], [0.995, 60, 12, 4]]) { const X = W * x, Y = hy + y * K; paintRock(up, X, Y, r * K, r * 0.9 * K, inks('#3c4458', '#5c667a', '#808a98', '#a8b0b4', '#d4d8d0'), 8520 + n); for (let k = Math.floor(-r * 1.1 * K); k < r * 1.1 * K; k++) if (noise(k * 0.3, n) > 0.3) up.put(X + k, Y + r * 0.45 * K, sea[6]); }
      plantMeadow(up, s, (x, y, m) => onRoad(road)(x, y, m) || shore(y) - x < 6 * K + (y - hy) * 0.18, BLADES, [inks('#d8a020', '#ffd84a', '#fff6c8'), inks('#c84a6a', '#ff86a4', '#ffe48a')], 91, 0.007);
      const tall = []; grassPatch(tall, W * 0.12, hy + 36 * K, W * 0.1, 7 * K, 7 * K, hy, K, roll, W); grassPatch(tall, W * 0.05, H * 0.72, W * 0.08, 7 * K, 7 * K, hy, K, roll, W);
      const spots = []; for (let i = 0; i < 60; i++) { const t = roll() ** 1.4, y = hs + 4 * K + t * (H - hs - 6 * K), x = roll(shore(y) + 8 * K, W); if (x < W) spots.push([x, y, 2 + t * 10 * K]); }
      return [sky.canvas(), cloudBank(W, hy, 5, [0.3, 0.3], 60 * K, CLOUDS, 8530, 2.4), p.canvas(), glinting(spots, ['#ffffff', '#c0e8f2']), riding, up.canvas(), swaying(tall, BLADES, K, 34)];
    },
    pad(px, side) { grassPad(px, side, LAWN, BLADES, EARTH); },
  },

  // ---------- Jagged Pass: ledges below the smoking crater of Mt. Chimney ----------
  jaggedpass: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), p = new Pix(W, H), roll = dice(8601), cx = Math.round(W * 0.47), f = 165 * K;
      paintSky(sky, hy + 3, inks('#5c6484', '#7c7c94', '#a0949c', '#c4aca0', '#e4c4a0', '#f8dca8'));
      const rock = inks('#2e1e22', '#4a2e2c', '#6c4438', '#926048', '#b8825c', '#d8aa7c', '#f2d4a4'), soil = inks('#5c3e36', '#7c5644', '#9c7254', '#bc9068', '#d8b084', '#ecd0a4'), dry = inks('#5a5a34', '#84823e', '#b0ac54', '#d8d47c');
      paintPeaks(p, hy + 4, [[W * 0.08, 30 * K, 60 * K], [W * 0.9, 34 * K, 66 * K]], inks('#74586c', '#8c6c78', '#a88484', '#c4a094'), null, 14);
      // The cone, cut off at the top, with a red glow in the crater.
      const ct = hy * 0.2, cone = (y) => 17 * K + ((y - ct) / (hy + 6 - ct)) ** 1.35 * 104 * K;
      for (let y = Math.floor(ct); y < hy + 6; y++) for (let x = Math.floor(cx - cone(y) - 5); x < cx + cone(y) + 5; x++) { const l = cone(y) + (noise(y * 0.2, x < cx ? 1 : 2, 5) - 0.5) * 7 * K, u = (x - cx) / l; if (Math.abs(u) > 1) continue; if (y < ct + 5 * K * (0.4 + noise(x * 0.12, 3) * 0.6) * (1 - u * u * 0.6)) { p.put(x, y, y < ct + 2 * K ? 0 : ink(hash(x, y) > 0.5 ? '#f4743a' : '#c8402c')); continue; } const rib = noise(u * 9 + y * 0.02, y * 0.03, 8); p.put(x, y, tone(rock, clamp01(0.5 - u * 0.2 + (rib - 0.5) * 0.75 + ((y - ct) / hy) * 0.12), x, y, 0.4)); }
      for (const [a, b] of [[-3, 5], [6, -7]]) for (let k = 0; k < 26 * K; k++) { const x = cx + a * K + (b * k) / 26 + (noise(k * 0.12, a, 4) - 0.5) * 9 * K, w = 1.5 * K * (1 - k / (30 * K)); for (let i = Math.floor(-w); i <= w; i++) p.put(x + i, ct + 3 * K + k, ink(Math.abs(i) < w * 0.5 ? '#ffb45a' : '#e0502c')); } // thin streams of lava
      const road = roadAt(W, H, hy, K, 0.47, -0.05, 0.12);
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => { const [c, h] = road(y), a = Math.abs(x - c - roadEdge(y, hy, 1)), on = a < h; let v = (on ? 0.62 : 0.34) + (fbm(X * 2.8, Z * 2.4, 5) - 0.5) * 0.7 - (Math.abs(a - h) < 1.5 ? 0.16 : 0); if (d > 9 && hash(x >> 1, y, 3) > 0.985) v -= 0.4; return tone(soil, clamp01(v), x, y, 0.5); });
      // Ledge below ledge; the path cuts through them.
      const n = H > W ? 7 : 5; for (let i = 0; i < n; i++) { const t = (i + 0.7) / n, y = hy + 8 * K + t ** 1.35 * (H - hy - 14 * K), h = (4 + t * 12) * K, [c, w] = road(y), side = i % 2 ? 1 : -1, gap = w + 5 * K; paintLedge(p, -9, c - gap - (side > 0 ? 0 : 12 * K), y + (side > 0 ? 3 * K : 0), h, soil.slice(1, 6), rock.slice(1, 6), rock[0]); paintLedge(p, c + gap + (side > 0 ? 12 * K : 0), W + 9, y + (side > 0 ? 0 : 4 * K), h, soil.slice(1, 6), rock.slice(1, 6), rock[0]); }
      for (const [x, y, r, m] of [[0.3, 5, 8, 1], [0.65, 5, 9, 2], [0.2, 9, 13, 3], [0.78, 8, 13, 4], [0.07, 14, 21, 5], [0.95, 14, 20, 6], [0.38, 19, 5, 7], [0.31, 44, 7, 8], [0.97, 63, 12, 9], [0.05, 52, 12, 10]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.3 * K, r * 0.34 * K, rock[0], 0.5); paintRock(p, X, Y, r * K, r * 0.95 * K, rock.slice(1), 8610 + m, X < cx ? 0.4 : -0.4, -0.8); }
      for (let i = 0; i < 70; i++) { const x = roll(0, W), t = roll() ** 1.3, y = hy + 9 * K + t * (H - hy - 12 * K), [c, w] = road(y); if (Math.abs(x - c) > w + 5) paintTuft(p, x, y, (2.5 + t * 5) * K, 4, dry, i, roll(-1, 1)); }
      paintGlow(p, cx, ct + 2 * K, 46 * K, 26 * K, ink('#ff7a3a'), 0.4);
      return [sky.canvas(), cloudBank(W, hy, 6, [0.34, 0.3], 66 * K, inks('#7c7484', '#948894', '#b4a49c', '#d4bca4', '#f0d4ac'), 8630, 1.8), smoking(cx, ct + 3 * K, hy * 0.5, 13 * K, inks('#4c4650', '#6c646c', '#908488', '#b4a49c'), 34 * K, 86, 10), p.canvas(), glowing([[cx, ct + 3 * K, Math.round(20 * K), ink('#ff8a4a'), 0.5]], 0.9), falling(26, W, H, ['#d8d0cc', '#a89c9c', '#f0e8e0'], -7, 9, 16), floating(14, W * 0.2, hy * 0.6, W * 0.6, H * 0.6, ['#ffb45a', '#ff7a3a'], 0.06, 86)];
    },
    pad(px, side) { grassPad(px, side, inks('#7c5644', '#9c7254', '#bc9068', '#d8b084', '#ecd0a4', '#f8e4c0'), inks('#4a3a28', '#6c6434', '#94903e', '#bcb858', '#e0dc88'), inks('#4a2e2c', '#6c4438', '#926048', '#b8825c')); },
  },

  // ---------- Route 111 Desert: the Mirage Tower in a sandstorm ----------
  route111: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), p = new Pix(W, H), q = new Pix(W, H), roll = dice(8701), cx = Math.round(W * 0.46), f = 165 * K;
      paintSky(sky, hy + 3, inks('#b8904c', '#c89e58', '#d8b068', '#e4c07c', '#eed094', '#f6e0ac'));
      const sand = inks('#8c6434', '#ac7e42', '#c89a54', '#deb46c', '#eecc8a', '#f8e2ac', '#fff4d0'), ruin = inks('#6c4c30', '#8c6844', '#ac865a', '#c8a474', '#e0c494', '#f4e0b8');
      for (let j = Math.floor(-10 * K); j <= 10 * K; j++) for (let i = Math.floor(-10 * K); i <= 10 * K; i++) { const r = Math.hypot(i, j) / K; if (r < 9) sky.put(W * 0.72 + i, hy * 0.28 + j, ink(r < 7.6 ? '#fff6d4' : '#fcecc0')); }
      // Far dunes, then the tower: steps of brick that lean out at the top, with dark windows.
      paintHills(p, hy + 3, (x) => hy - 5 * K - noise(x * 0.013, 3, 5) * 19 * K, inks('#cca464', '#dcb878', '#e8c88c', '#f2d8a0'), 91, 0.25);
      const tw = 21 * K, tt = hy * 0.06, floors = 5, fh = (hy + 4 - tt) / floors;
      for (let y = Math.floor(tt); y < hy + 4; y++) { const n = Math.floor((y - tt) / fh), k = (y - tt) % fh, w = tw * (0.78 + n * 0.09) + (k < 3 * K ? 3 * K : 0); for (let i = Math.floor(-w); i < w; i++) { if (n === 0 && noise(i * 0.16, 3) * fh * 0.9 > k) continue; const u = i / w, [id, m] = brick(i + 400, Math.floor(y), Math.round(7 * K), Math.max(3, Math.round(3.5 * K)), 5), win = k > 7 * K && k < fh - 2 * K && [-0.55, 0, 0.55].some((c) => Math.abs(i - c * w) < 2.6 * K && (k > 9 * K || Math.abs(i - c * w) < 1.6 * K)); q.put(cx + i, y, win ? ruin[0] : tone(ruin, clamp01(0.62 - u * 0.3 + (id - 0.5) * 0.18 - (m === 0 ? 0.16 : 0) + (k < 3 * K ? 0.16 - (k > 2 * K ? 0.4 : 0) : 0)), i & 3, y & 3, 0.3)); } }
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) q.tint(x, y, ink('#ecd098'), 0.3); p.stamp(q, 0, 0);
      const dune = (x) => hy + 1 * K - noise(x * 0.02 + 5, 9, 6) * 13 * K + Math.max(0, 1 - Math.abs(x - cx) / (40 * K)) * 5 * K; paintHills(p, hy + 6, dune, sand.slice(1, 6), 92, 0.3);
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => { const r = Math.sin(Z * 26 + X * 5 + fbm(X * 1.6, Z * 1.6, 6) * 11), big = fbm(X * 0.7 + 3, Z * 1.1, 5); return tone(sand, clamp01(0.52 + (big - 0.5) * 0.9 + (d > 9 ? r * 0.085 : 0)), x, y, 0.45); });
      // Broken columns, half under the sand, and the ribs of something old.
      const drift = (X, Y, w) => { for (let i = Math.floor(-w); i < w; i++) for (let k = 0; k < (1 - (i / w) ** 2) * w * 0.26; k++) p.put(X + i, Y + 1 - k + w * 0.05, tone(sand, clamp01(0.74 - (i / w) * 0.24 - (k < 1 ? 0.2 : 0)), i & 3, k & 3, 0.4)); };
      for (const [x, y, h, w, n] of [[0.29, 7, 26, 4.4, 1], [0.235, 10, 15, 5, 2], [0.66, 6, 19, 4, 3], [0.85, 11, 34, 6, 4], [0.09, 17, 40, 7.4, 5]]) { const X = Math.round(W * x), Y = hy + y * K, W0 = w * K; paintShade(p, X + 4 * K, Y, W0 * 2, W0 * 0.4, sand[0], 0.4); for (let i = Math.floor(-W0); i < W0; i++) { const top = h * K - noise(i * 0.3, n, 5) * 6 * K; for (let k = 0; k < top; k++) p.put(X + i, Y - k, tone(ruin, clamp01(0.6 - (i / W0) * 0.36 + Math.cos((i / W0) * 9) * 0.09 - (k % Math.round(9 * K) < 1 ? 0.25 : 0) + (top - k < 1.5 ? 0.3 : 0)), i & 3, k & 3, 0.35)); } drift(X - 2 * K, Y + 2 * K, W0 * 2.2); }
      const bone = inks('#a89070', '#d8c8a4', '#fbf4dc'); for (let n = 0; n < 5; n++) { const X = W * 0.335 + n * 9 * K, Y = hy + 33 * K, h = (16 - Math.abs(n - 1.8) * 3) * K; for (let k = 0; k < h; k++) { const u = k / h, w = Math.max(1, 1.6 * K * (1 - u * 0.6)); for (let i = 0; i < w; i++) p.put(X + Math.sin(u * 2.4) * 7 * K + i, Y - k * 0.95, bone[i < 1 ? 2 : i < w - 1 ? 1 : 0]); } } drift(W * 0.335 + 18 * K, hy + 35 * K, 32 * K);
      for (const [x, y, r, n] of [[0.955, 18, 11, 1], [0.4, 9, 5, 2], [0.95, 58, 12, 3], [0.05, 48, 8, 4], [0.58, 66, 5, 5]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 3, Y + r * 0.35 * K, r * 1.3 * K, r * 0.34 * K, sand[0], 0.45); paintRock(p, X, Y, r * K, r * 0.8 * K, ruin, 8720 + n); drift(X - r * 0.6 * K, Y + r * 0.5 * K, r * 1.1 * K); }
      const wind = ['#f8e2ac', '#fff4d0', '#deb46c'];
      return [sky.canvas(), misting(W, hy * 0.1, Math.round(hy * 0.8), '#f0d49c', 0.6, 87, 16), p.canvas(), misting(W, hy - 26 * K, 44 * K, '#e8c88c', 0.55, 88, 26), blowing(60, W, 0, hy * 1.1, wind, 70, 87), blowing(60, W, hy, H, wind, 110, 88), misting(W, H * 0.62, Math.round(H * 0.34), '#f4dca4', 0.3, 89, 40)];
    },
    pad(px) {
      const sand = inks('#8c6434', '#ac7e42', '#c89a54', '#deb46c', '#eecc8a', '#f8e2ac', '#fff4d0');
      paintDisc(px, { thick: 5.5, shadow: 0.25, top: (u, v, x, y) => { const r = Math.hypot(u, v); return tone(sand, clamp01(0.74 + (r > 0.93 ? (v > 0 ? 0.2 : -0.16) : Math.sin(v * 17 + Math.sin(u * 5) * 1.6) * 0.09) + (fbm(x * 0.12, y * 0.4, 5) - 0.5) * 0.3), x, y, 0.45); }, side: (u, k, x, y) => tone(sand, clamp01(0.42 - k * 0.3 - u * 0.12 + (noise(x * 0.2, y * 0.6, 4) - 0.5) * 0.4), x, y, 0.3) });
    },
  },

  // ---------- Meteor Falls: a great waterfall and the crater of a meteorite ----------
  meteorfalls: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(8801), cx = Math.round(W * 0.47), f = 165 * K;
      const wall = inks('#0c1a2c', '#14293e', '#203e54', '#32586a', '#4c7680', '#74989a', '#a8c0b8'), stone = inks('#101e2e', '#1c3244', '#2e4a5a', '#466672', '#66888c', '#94b0ac', '#ccdcd0');
      const water = inks('#0a3050', '#0f4a74', '#1a6c98', '#3094b8', '#5cbcd0', '#a0e0e4', '#eafcf8');
      const lit = (x, y) => clamp01(1.1 - Math.hypot((x - cx) / (W * 0.42), (y - hy * 0.4) / (hy * 1.15)));
      paintRockWall(p, 0, hy + 5, 19 * K, wall, 88, (x, y) => 0.14 + lit(x, y) * 0.62);
      // The hole the meteorite made, with stars behind it.
      const hx = cx + 2 * K, hole = (x, y) => Math.hypot((x - hx) / (34 * K), (y + 2 * K) / (15 * K)) + (noise(x * 0.12, y * 0.12, 6) - 0.5) * 0.35;
      for (let y = 0; y < 20 * K; y++) for (let x = Math.floor(hx - 46 * K); x < hx + 46 * K; x++) { const e = hole(x, y); if (e < 1) p.put(x, y, hash(x, y, 7) > 0.985 ? ink('#ffffff') : tone(inks('#141c58', '#20307c', '#3450a4', '#5478c8'), clamp01(y / (15 * K)), x, y, 0.6)); else if (e < 1.1) p.put(x, y, wall[6]); }
      // Falls on both sides.
      const falls = [[W * 0.2, hy * 0.1, 24 * K, 10], [W * 0.79, hy * 0.16, 27 * K, 9], [W * 0.335, hy * 0.34, 8 * K, 6], [W * 0.655, hy * 0.38, 9 * K, 6], [W * 0.02, hy * 0.2, 13 * K, 14]].map(([x, y, w, e]) => [Math.round(x), Math.round(y), Math.round(w), Math.round(hy + e * K)]);
      const shore = (x) => hy + (30 - 14 * Math.exp(-(((x - cx) / (54 * K)) ** 2)) + Math.abs((x - cx) / (W * 0.5)) * 14) * K + (noise(x * 0.05, 4, 6) - 0.5) * 12 * K;
      paintCaveFloor(p, hy + 3, cx, f, stone, 89, (x, y) => 0.26 + clamp01(1.05 - inOval(x, y, cx, hy + 24 * K, W * 0.36, 64 * K)) * 0.46);
      paintWater(p, Math.round(hy + 4 * K), cx, H, K, water, { base: 0.62, deep: 0.3, only: (x, y) => y < shore(x) });
      for (let y = Math.floor(hy + 4 * K); y < H; y++) for (let x = 0; x < W; x++) { const e = y - shore(x); if (e >= 0 && e < 1.5) p.put(x, y, water[6]); else if (e >= 1.5 && e < 4 * K) p.tint(x, y, stone[0], 0.4); }
      for (const [x, y, w, e] of falls) for (let j = y; j < e; j++) for (let i = 0; i < w; i++) { const u = i / w, r = noise(j * 0.12, x, 4) * Math.min(3, w * 0.16); if (i < r || i > w - r) continue; p.put(x - w / 2 + i, j, tone(water, clamp01(0.56 + (noise(i * 0.55, j * 0.03, x) - 0.5) * 0.8 - Math.abs(u - 0.5) * 0.2 + (j - y < 2 ? 0.3 : 0)), i & 3, j & 3, 0.3)); }
      // The crater in the middle and what is left of the meteorite.
      const mx = cx + 1 * K, my = Math.round(hy + 15 * K), crust = inks('#1c1226', '#38224a', '#583870', '#8458a0', '#b888d4', '#ecccff');
      for (let j = Math.floor(-9 * K); j <= 9 * K; j++) for (let i = Math.floor(-32 * K); i <= 32 * K; i++) { const q = Math.hypot(i / (32 * K), j / (9 * K)) + (noise(i * 0.12, j * 0.3, 7) - 0.5) * 0.24; if (q < 1) p.put(mx + i, my + j, tone(stone, clamp01(q > 0.8 ? 0.86 - (j > 0 ? 0 : 0.2) : 0.12 + q * 0.4 + j / (9 * K) * 0.22), i & 3, j & 3, 0.4)); }
      paintShade(p, mx, my + 2 * K, 15 * K, 3.4 * K, crust[0], 0.6); paintRock(p, mx, my - 3 * K, 13 * K, 12 * K, crust, 8841, -0.3, -0.9); for (const [i, j, r] of [[-4, -7, 1.8], [3, -3, 2.2], [6, -8, 1.3], [-6, -1, 1.4]]) for (let b = Math.floor(-r * K); b <= r * K; b++) for (let a = Math.floor(-r * K); a <= r * K; a++) if (Math.hypot(a, b) < r * K) p.put(mx + i * K + a, my + j * K + b, b > 0 ? crust[4] : crust[0]);
      const gems = [[0.29, 11, 13, 2.4, -2], [0.645, 10, 14, 2.6, 2], [0.12, 21, 20, 3.4, -4], [0.135, 22, 13, 3, 3], [0.9, 19, 21, 3.6, 4], [0.92, 21, 13, 3, 7], [0.37, 5, 8, 1.6, -1]].map(([x, y, h, w, l]) => paintShard(p, W * x, hy + y * K, h * K, w * K, l * K, inks('#38224a', '#6a4494', '#a07ad0', '#d4b4f4', '#f8ecff')));
      for (const [x, y, r, n] of [[0.26, 7, 7, 1], [0.7, 8, 7, 2], [0.06, 30, 14, 3], [0.95, 28, 13, 4], [0.3, 43, 5, 5], [0.62, 60, 5, 6], [0.95, 62, 10, 7]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, wall[0], 0.55); paintRock(p, X, Y, r * K, r * 0.8 * K, stone, 8820 + n, X < cx ? 0.5 : -0.5, -0.7); }
      paintBeam(p, hx, 9 * K, 22 * K, mx, my + 5 * K, 34 * K, ink('#c0dcff'), 0.3);
      return [p.canvas(), ...falls.map(([x, y, w, e], i) => pouring(Math.round(x - w / 2) + 2, y, e, w - 4, ['#eafcf8', '#a0e0e4', '#5cbcd0'], 8850 + i)), rippling(falls.map(([x, , w, e]) => [x, e, w * 0.7]), '#eafcf8', 0.6), ...falls.slice(0, 2).map(([, , , e], i) => misting(W, e - 9 * K, Math.round(14 * K), '#d8f4f4', 0.3, 90 + i, 3 + i)), twinkling([...gems, [mx - 5 * K, my - 9 * K], [mx + 6 * K, my - 6 * K]], '#ffffff'), glowing([[mx, my - 4 * K, Math.round(24 * K), ink('#b888f4'), 0.42]], 0.8), floating(18, cx - 26 * K, hy * 0.2, 52 * K, hy, ['#ecccff', '#ffffff'], 0.04, 88)];
    },
    pad(px) { stonePad(px, inks('#101e2e', '#1c3244', '#2e4a5a', '#466672', '#66888c', '#94b0ac', '#ccdcd0')); },
  },

  // ---------- Fortree: tree houses in the rain, above a river and tall grass ----------
  fortree: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(8901), cx = Math.round(W * 0.47), hs = Math.round(hy + 3 * K);
      paintSky(sky, hy + 3, inks('#5c84a4', '#7098b0', '#8cb0bc', '#a8c8c8', '#c8dcd0'));
      const leaf = inks('#0c3a34', '#14523e', '#227048', '#3c9050', '#64ae5a', '#98cc6c', '#c8e48c'), bark = inks('#2c201e', '#483428', '#6a4c34', '#907048', '#b89464'), plank = inks('#4a3020', '#74502f', '#a07444', '#c89a60', '#e8c488');
      paintForest(p, hs + 1, 9 * K, 3, inks('#2c6458', '#3c7c62', '#58966a', '#80b078'), 8902, (x) => 17 * K * noise(x * 0.02, 4) + 7 * K);
      paintForest(p, hs + 1, 7 * K, 2, inks('#184a3c', '#246448', '#3a8052', '#5c9c5c', '#88b86c'), 8903, (x) => 6 * K * noise(x * 0.03, 8));
      // Two great trees, each with a house around its trunk, and a bridge of ropes between them.
      const fit = Math.min(1, W / (400 * K) + 0.18), trees = [[cx - 74 * K * fit, 0.5, 1], [cx + 58 * K * fit, 0.44, 2], [cx - 158 * K * fit, 0.4, 3], [cx + 152 * K * fit, 0.42, 4]], deck = trees.map(([, q]) => Math.round(hy * q + 12 * K));
      const rope = (a, b, sag) => { const [ax, ay] = a, [bx, by] = b, n = Math.ceil(bx - ax); for (let i = 0; i <= n; i++) { const u = i / n, y = ay + (by - ay) * u + Math.sin(u * 3.1416) * sag; for (let k = 0; k < 2.6 * K; k++) p.put(ax + i, y + k, i % Math.round(3 * K) < 1 ? plank[0] : tone(plank, 0.8 - (k / 2.6 / K) * 0.5)); p.put(ax + i, y - 7 * K, plank[3]); if (i % Math.round(8 * K) < 1) for (let k = 0; k < 7 * K; k++) p.put(ax + i, y - k, plank[2]); } };
      for (const [x, , n] of trees) { const base = hy + 6 * K; paintTrunk(p, x, base, 8.6 * K, bark, inks('#1c5a3c', '#3a8048', '#6cac58', '#a8d070'), 8910 + n, 0.46); }
      rope([trees[2][0] + 14 * K, deck[2]], [trees[0][0] - 14 * K, deck[0]], 8 * K); rope([trees[0][0] + 14 * K, deck[0]], [trees[1][0] - 14 * K, deck[1]], 10 * K); rope([trees[1][0] + 14 * K, deck[1]], [trees[3][0] - 14 * K, deck[3]], 8 * K);
      trees.forEach(([x, , n], i) => {
        const y = deck[i], w = 17 * K; for (let k = 0; k < 4 * K; k++) for (let a = Math.floor(-w); a < w; a++) p.put(x + a, y + k, tone(plank, clamp01(0.86 - (k / 4 / K) * 0.6 - (((a + 400) % Math.round(4 * K)) < 1 ? 0.2 : 0)))); for (const q of [-1, 1]) p.line(x + q * w * 0.8, y + 4 * K, x + q * 6 * K, y + 12 * K, plank[1]);
        const h = 13 * K, r = 11.5 * K; for (let k = 0; k < h; k++) for (let a = Math.floor(-r); a < r; a++) p.put(x + a, y - 1 - k, tone(plank, clamp01(0.62 - (a / r) * 0.32 - (((a + 400) % Math.round(3 * K)) < 1 ? 0.14 : 0)))); p.rect(x - 2.6 * K, y - 9 * K, 5.2 * K, 9 * K, plank[0]); for (const q of [-1, 1]) { p.rect(x + q * 7 * K - 2 * K, y - 9 * K, 4 * K, 4 * K, ink('#ffdc8a')); p.rect(x + q * 7 * K - 0.5, y - 9 * K, 1, 4 * K, plank[1]); }
        for (let k = 0; k < 9 * K; k++) { const q = 15 * K * (1 - k / (11 * K)); for (let a = Math.floor(-q); a < q; a++) p.put(x + a, y - h - k, tone(inks('#1c5240', '#2c7450', '#48985c', '#78bc6c'), clamp01(0.62 - (a / q) * 0.3 + (hash(a >> 1, Math.floor(k / 2), n) - 0.5) * 0.35 - (k < 1.5 ? 0.35 : 0)))); }
        for (let k = 0; k < hy + 5 * K - y - 4 * K; k++) { const a = x + 11 * K; p.put(a, y + 4 * K + k, plank[2]); p.put(a + 4 * K, y + 4 * K + k, plank[2]); if (k % Math.round(3 * K) < 1) p.rect(a, y + 4 * K + k, 4 * K, 1, plank[3]); } // a ladder
        paintLeaves(p, x, y - 31 * K, 36 * K, 15 * K, leaf, 8920 + n, 0.34);
      });
      const grass = inks('#24704a', '#368850', '#54a254', '#7cbc60', '#a8d474'), water = inks('#164a6c', '#206484', '#34809c', '#549eb0', '#84bec4', '#c0e0dc', '#ecfaf4');
      const bank = (x) => hy + 9 * K + (noise(x * 0.03, 4, 6) - 0.5) * 5 * K, far = (x) => bank(x) + 21 * K + (noise(x * 0.025, 9, 6) - 0.5) * 11 * K; // the river runs from side to side
      paintGround(p, hs, cx, 165 * K, (x, y, X, Z, d) => tone(grass, clamp01(0.34 + (fbm(X * 2.2, Z * 1.7, 2) - 0.5) + (d > 10 && hash(x, y >> 1, 12) > 0.93 ? 0.2 : 0)), x, y, 0.5));
      paintWater(p, hs, cx, H, K, water, { base: 0.6, only: (x, y) => y > bank(x) && y < far(x) });
      for (let x = 0; x < W; x++) { const a = Math.round(bank(x)), b = Math.round(far(x)); for (let k = 0; k < 3 * K; k++) p.put(x, a - 1 + k, tone(inks('#4a3a30', '#6c5640', '#947850'), 0.9 - (k / 3 / K) * 0.8)); p.put(x, b, water[6]); p.put(x, b + 1, grass[0]); }
      const bx = Math.round(W * 0.385); for (let y = Math.floor(hy + 6 * K); y < hy + 36 * K; y++) { const t = y - hy, w = 7 * K + t * 0.12, x0 = bx - t * 0.12; for (let i = Math.floor(-w); i < w; i++) p.put(x0 + i, y, y % Math.max(3, Math.round(3 + t * 0.05)) < 1 || w - Math.abs(i) < 1.3 ? plank[0] : tone(plank, 0.68 + (hash(Math.floor(y / 3), 4) - 0.5) * 0.3)); } // a small bridge
      for (const [x, y, r, n] of [[0.6, 17, 4, 1], [0.27, 22, 4, 2], [0.13, 19, 5, 3]]) { paintRock(p, W * x, hy + y * K, r * K, r * 0.8 * K, inks('#34404c', '#54626a', '#7c8c8c', '#a8b8b0', '#d4e0d0'), 8930 + n); for (let i = Math.floor(-r * 1.2 * K); i < r * 1.2 * K; i++) if (noise(i * 0.4, n) > 0.35) p.put(W * x + i, hy + (y + r * 0.42) * K, water[6]); }
      plantMeadow(p, s, (x, y) => y < far(x) + 4 * K, leaf.slice(1, 6), null, 92, 0.008);
      const tall = []; for (const [x, y, w, h] of H > W ? [[0.12, 0.62, 0.14, 9], [0.9, 0.86, 0.14, 12], [0.4, 0.7, 0.1, 7]] : [[0.1, 0.72, 0.12, 10], [0.39, 0.72, 0.06, 5], [0.93, 0.68, 0.1, 9], [0.63, 0.83, 0.09, 7]]) grassPatch(tall, W * x, H * y, W * w, h * K, 7 * K, hy, K, roll, W);
      const rings = []; for (let i = 0; i < 26; i++) { const x = roll(0, W), y = bank(x) + roll(0.25, 0.85) * (far(x) - bank(x)); if (Math.abs(x - bx) > 12 * K) rings.push([x, y, 5 * K]); }
      return [sky.canvas(), cloudBank(W, hy, 6, [0.24, 0.26], 74 * K, inks('#5c7890', '#7490a0', '#94aeb4', '#b8ccc8', '#d8e4d8'), 8940, 2.4), p.canvas(), rippling(rings, '#ecfaf4', 0.8), swaying(tall, inks('#14523e', '#227048', '#3c9050', '#64ae5a', '#a8d474'), K, 35), misting(W, hy - 22 * K, Math.round(26 * K), '#c8dcd8', 0.34, 93, 3), raining(46, W, H, 6, '#c8dce4', 1.1, 5), raining(26, W, H, Math.round(10 * K), '#ecf6f8', 1.4, 10)];
    },
    pad(px, side) { grassPad(px, side, inks('#24704a', '#368850', '#54a254', '#7cbc60', '#a8d474', '#cce890'), inks('#0c3a34', '#14523e', '#227048', '#64ae5a', '#98cc6c'), EARTH); },
  },

  // ---------- Mt. Pyre: the graves on the top, and the altar of the two orbs ----------
  mtpyre: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(9001), cx = Math.round(W * 0.47), f = 165 * K;
      paintSky(sky, hy + 3, inks('#3c4270', '#4e5688', '#6870a0', '#8a90b4', '#aeb0c8', '#d0ccd8'));
      const grass = inks('#2a4a4c', '#3a6254', '#527c60', '#72986e', '#9cb888'), stone = inks('#2c2c44', '#484a64', '#6a6e88', '#9096a8', '#b8bec8', '#dce0e2', '#f6f6f2'), path = inks('#5a5870', '#7a788c', '#9c9aa8', '#bebcc4', '#dcdadc');
      paintPeaks(p, hy + 4, [[W * 0.08, 24 * K, 60 * K], [W * 0.3, 15 * K, 48 * K], [W * 0.72, 18 * K, 52 * K], [W * 0.95, 27 * K, 60 * K]], inks('#626a94', '#767ea4', '#8c94b4', '#a6acc4'), null, 15);
      const road = (y) => { const t = Math.max(0, (y - hy) / (H - hy)); return [cx + W * 0.02 * t, 8 * K + t * W * 0.12]; };
      paintGround(p, hy + 2, cx, f, (x, y, X, Z, d) => {
        const [c, h] = road(y), a = Math.abs(x - c); if (a < h) { const t = tileAt(X, Z, d, 0.4); return tone(path, clamp01((a > h - 1.5 ? 0.1 : 0.5) - (t.edge ? 0.26 : 0) + (hash(t.i, t.j, 5) - 0.5) * 0.24 + (noise(X * 5, Z * 5, 4) - 0.5) * 0.3), x, y, 0.4); }
        return tone(grass, clamp01(0.36 + (fbm(X * 2.2, Z * 1.7, 2) - 0.5) * 0.9 + (d > 10 && hash(x, y >> 1, 12) > 0.93 ? 0.2 : 0)), x, y, 0.5);
      });
      // The altar: three steps, two pedestals with the orbs, and tall stones behind them.
      const y0 = Math.round(hy + 9 * K); for (const [i, h, w, n] of [[-46, 30, 6, 1], [46, 30, 6, 2], [-27, 37, 6.5, 3], [27, 37, 6.5, 4], [0, 44, 8, 5]]) { const X = cx + i * K, Y = y0 - 8 * K; for (let k = 0; k < h * K; k++) { const q = w * K * (k > (h - 5) * K ? Math.sqrt(Math.max(0, 1 - ((k / K - h + 5) / 5.4) ** 2)) : 1); for (let a = Math.floor(-q); a < q; a++) p.put(X + a, Y - k, tone(stone, clamp01(0.52 - (a / q) * 0.3 + (fbm(a * 0.2, k * 0.12, n) - 0.5) * 0.4), a & 3, k & 3, 0.35)); } for (let k = 0; k < 4; k++) p.rect(X - 3 * K, Y - (h - 11 - k * 4) * K, 6 * K, 1, stone[1]); }
      for (const [w, a, h] of [[60, 0, 4], [52, 4, 4], [44, 8, 3]]) for (let k = 0; k < h * K; k++) for (let i = Math.floor(-w * K); i < w * K; i++) p.put(cx + i, y0 - a * K - k, tone(stone, clamp01(k > (h - 1.3) * K ? 0.9 : 0.5 - (i / w / K) * 0.12 + (hash(Math.floor((i + 900) / (8 * K)), a, 4) - 0.5) * 0.14 - ((((i + 900 + a * 3) % Math.round(8 * K)) + 9) % Math.round(8 * K) < 1 ? 0.24 : 0))));
      const orbs = [[-15, inks('#6c1420', '#b8283a', '#f05a58', '#ffb0a0', '#ffffff'), '#ff5a5a'], [15, inks('#142c7c', '#2850c0', '#4c8cf0', '#a4d0ff', '#ffffff'), '#5a9cff']].map(([i, c, g]) => { const X = cx + i * K, Y = y0 - 11 * K; paintColumn(p, X, Y - 9 * K, Y, 3 * K, stone, { base: 0.5 }); for (const [b, w] of [[0, 5], [8, 5.4]]) paintBand(p, X, Y - (b + 2) * K, w * K, 2 * K, stone); paintBall(p, X, Y - 14 * K, 4.4 * K, c); return [X, Math.round(Y - 14 * K), Math.round(17 * K), ink(g), 0.6]; });
      // Graves in rows, bigger toward you, with flowers in front of some.
      const grave = (x, y, z, n) => { const w = 5.2 * z, h = 10.5 * z; paintShade(p, x + 2 * z, y, w * 1.5, 1.8 * z, stone[0], 0.45); for (let k = 0; k < h; k++) { const over = k - (h - w), q = n % 3 ? (over > 0 ? Math.sqrt(Math.max(0, w * w - over * over)) : w) : w - (k > h - 1.5 * z ? 1.5 * z : 0); for (let a = Math.floor(-q); a < q; a++) p.put(x + a, y - k, tone(stone, clamp01(0.6 - (a / w) * 0.24 + (fbm(a * 0.3, k * 0.3, n) - 0.5) * 0.3 - (q - Math.abs(a) < 1.2 ? 0.2 : 0)), a & 3, k & 3, 0.3)); } paintBallSign(p, x, y - h * 0.62, 2.4 * z, stone[1]); p.rect(x - 2.6 * z, y - h * 0.26, 5.2 * z, 1, stone[2]); p.rect(x - w - z, y - 1.6 * z, w * 2 + 2 * z, 1.6 * z, stone[2]); p.rect(x - w - z, y - 1.6 * z, w * 2 + 2 * z, 1, stone[5]); if (n % 2) for (const q of [-1.6, 0, 1.6]) paintFlower(p, x + q * z, y - 0.5 * z, z > 1.5 ? 2 : 1, inks('#8c5ab0', '#d8a8f0', '#fff0c0'), grass[0]); };
      const rows = H > W ? [[14, 21, 0.9], [28, 28, 1.2], [50, 36, 1.7], [84, 54, 2.4]] : [[14, 24, 0.9], [27, 33, 1.2], [47, 46, 1.7]]; rows.forEach(([d, gap, z], r) => { const Y = hy + d * K; for (const q of [-1, 1]) for (let i = 0; i < 6; i++) { const X = road(Y)[0] + q * (road(Y)[1] + (11 + r * 5 + i * gap) * K); if (r === 0 && Math.abs(X - cx) < 66 * K) continue; if (X > -10 * K && X < W + 10 * K) grave(Math.round(X), Math.round(Y), z * K, i + r * 3 + (q > 0 ? 1 : 0)); } });
      for (const [x, y, h, n] of [[0.18, 5, 44, 1], [0.8, 5, 42, 2], [0.02, 8, 56, 3], [0.975, 8, 54, 4]]) { const X = W * x, Y = hy + y * K; paintTree(p, X, Y, h * K, inks('#1c3044', '#28444e', '#3a5e58', '#547a66', '#789878'), inks('#241e30', '#3c3444', '#5a5060', '#7c7080'), 9010 + n); }
      plantMeadow(p, s, onRoad(road), grass, [inks('#8c5ab0', '#d8a8f0', '#ffffff')], 93, 0.007);
      const wisps = (ctx, t) => { for (let i = 0; i < 5; i++) { const x = Math.round(W * (0.1 + i * 0.2) + Math.sin(t * 0.4 + i * 2) * 12), y = Math.round(hy + (4 + hash(i, 3, 9) * 26) * K + Math.sin(t * 0.8 + i) * 4); ctx.globalAlpha = 0.3; ctx.fillStyle = '#b0a0f0'; ctx.fillRect(x - 2, y - 1, 5, 3); ctx.fillRect(x - 1, y - 2, 3, 5); ctx.globalAlpha = 0.9; ctx.fillStyle = '#f0ecff'; ctx.fillRect(x, y, 1, 1); } ctx.globalAlpha = 1; };
      return [sky.canvas(), cloudBank(W, hy, 6, [0.36, 0.3], 72 * K, inks('#5c6490', '#767ea4', '#989cb8', '#bcbccc', '#dcd8e0'), 9040, 1.8), p.canvas(), glowing(orbs, 0.8), misting(W, hy - 20 * K, Math.round(34 * K), '#dcdce8', 0.55, 94, 3), wisps, misting(W, hy + 22 * K, Math.round(40 * K), '#d0d4e4', 0.42, 95, 5), misting(W, H * 0.78, Math.round(H * 0.2), '#d0d4e4', 0.34, 96, 7)];
    },
    pad(px, side) { grassPad(px, side, inks('#3a6254', '#527c60', '#72986e', '#8cac7c', '#a8c490', '#c8dcac'), inks('#1c3a40', '#2a4a4c', '#3a6254', '#72986e', '#9cb888'), inks('#2c2c44', '#484a64', '#6a6e88', '#9096a8')); },
  },

  // ---------- Lilycove Sea: open water, and a Wailord that blows ----------
  lilycovesea: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), p = new Pix(W, H), roll = dice(9101), cx = Math.round(W * 0.47), hs = Math.round(hy + 1);
      paintSky(sky, hs + 1, inks('#0f6cd0', '#2488e0', '#46a4ea', '#78c0f2', '#acdaf6', '#dcf2f8', '#fbf8e8'));
      const sea = inks('#083c78', '#0c5494', '#1470b0', '#2690c8', '#4cb0da', '#8cd4e8', '#d4f4f4', '#ffffff');
      paintWater(p, hs, cx, H, K, sea, { base: 0.62, deep: 0.36, rough: 0.5 });
      // Lilycove City on its hills, with the lighthouse and the big store.
      const land = (x) => (x < W * 0.44 ? (0.3 + 0.7 * clamp01((W * 0.44 - x) / (W * 0.3))) * 13 * K * (0.7 + noise(x * 0.03, 4) * 0.6) * clamp01((W * 0.44 - x) / (8 * K)) : 0); paintHills(p, hs + 1, (x) => hs + 1 - land(x), inks('#3c8a68', '#54a474', '#78c080', '#a8d894'), 101, 0.5);
      for (let x = 0; x < W * 0.44; x++) for (let k = 0; k < 2.4 * K; k++) p.put(x, hs - k, ink(k < 1 ? '#c8b088' : '#f0dcb0'));
      const block = (x, w, h, c, up = 0) => { const y = Math.round(hs - land(x) * 0.6 - up * K); x = Math.round(x); for (let k = 0; k < h * K; k++) for (let i = 0; i < w * K; i++) p.put(x + i, y - k, c[i > w * K - 2 ? 0 : (i % 3 === 1 && k % 4 === 2 && k < h * K - 2) ? 2 : 1]); p.rect(x - 1, y - h * K, w * K + 2, 1, c[3]); };
      const pale = inks('#b8bcc8', '#f0ece0', '#6ca4d0', '#ffffff'), pink = inks('#c08c88', '#f0c0b0', '#7c90b8', '#fff0e4'), tan = inks('#b09c7c', '#e4d0a8', '#6c90b0', '#fff4d8');
      block(W * 0.03, 12, 9, tan); block(W * 0.09, 9, 13, pink); block(W * 0.15, 15, 22, pale); block(W * 0.225, 10, 10, tan); block(W * 0.27, 9, 7, pink); block(W * 0.315, 8, 6, pale); p.rect(W * 0.15 + 2 * K, hs - land(W * 0.15) * 0.6 - 25 * K, 11 * K, 3 * K, ink('#e8605a'));
      const lx = Math.round(W * 0.405), ly = Math.round(hs - 1), lh = 31 * K; paintRock(p, lx, ly, 10 * K, 5 * K, inks('#4c5464', '#707a88', '#98a0a8', '#c4c8c4'), 9110); for (let k = 0; k < lh; k++) { const w = (3.4 - (k / lh) * 1.3) * K; for (let i = Math.floor(-w); i < w; i++) p.put(lx + i, ly - 3 * K - k, tone(Math.floor(k / (6 * K)) % 2 ? inks('#a83038', '#e0504c', '#ff8c7c') : inks('#a8b4c8', '#e8ecf0', '#ffffff'), clamp01(0.62 - (i / w) * 0.45))); } p.rect(lx - 3 * K, ly - lh - 4 * K, 6 * K, K, ink('#3c4458')); p.rect(lx - 1.6 * K, ly - lh - 8 * K, 3.4 * K, 4 * K, ink('#ffe68a')); for (let k = 0; k < 3 * K; k++) p.rect(lx - 2.4 * K + k * 0.8, ly - lh - 8 * K - k, 5 * K - k * 1.6, 1, ink('#c83c40'));
      // The Wailord's back above the water.
      const wx = Math.round(W * 0.585), wy = Math.round(hs + 7 * K), ww = 29 * K, blue = inks('#1c3c7c', '#2c5aa4', '#447cc4', '#70a4dc', '#a8ccee');
      for (let i = Math.floor(-ww); i < ww; i++) { const u = i / ww, h = 11 * K * Math.sqrt(Math.max(0, 1 - Math.abs(u) ** 2.6)) * (u < 0 ? 1 : 1 - u * 0.35); for (let k = 0; k < h; k++) p.put(wx + i, wy - k, k < 2.6 * K * (1 - Math.abs(u)) ? tone(inks('#b0a890', '#e8e0c4', '#fff8e0'), clamp01(0.3 + k / (3 * K))) : tone(blue, clamp01(0.2 + (k / h) * 0.66 - u * 0.14), i & 3, k & 3, 0.35)); if (noise(i * 0.2, 5) > 0.3) p.put(wx + i, wy + 1, sea[7]); p.put(wx + i, wy, sea[6]); }
      p.rect(wx - ww * 0.72, wy - 4.6 * K, 2 * K, K, ink('#0c1c40')); p.put(wx - ww * 0.72, wy - 4.6 * K, sea[7]);
      p.poly([[wx + ww + 9 * K, wy], [wx + ww + 11 * K, wy - 8 * K], [wx + ww + 3 * K, wy - 12 * K], [wx + ww + 12 * K, wy - 10 * K], [wx + ww + 20 * K, wy - 13 * K], [wx + ww + 14 * K, wy - 7 * K], [wx + ww + 14 * K, wy]], (x, y) => tone(blue, clamp01(0.75 - (y - wy + 13 * K) / (15 * K) * 0.6))); for (let i = 0; i < 9 * K; i++) p.put(wx + ww + 7 * K + i, wy + 1, sea[7]);
      const bx = wx - Math.round(ww * 0.3), by = Math.round(wy - 11 * K), spray = (ctx, t) => { for (let i = 0; i < 44; i++) { const u = (hash(i, 1, 6) + t * 0.42) % 1, v = (hash(i, 2, 6) - 0.5) * 2, x = bx + v * u * 15 * K, y = by - (u * 2 - u * u * 2.1) * 34 * K * (0.72 + hash(i, 3, 6) * 0.4); ctx.globalAlpha = 0.85 - u * 0.5; ctx.fillStyle = i % 3 ? '#ffffff' : '#b8e4f4'; ctx.fillRect(Math.round(x), Math.round(y), u < 0.5 ? 2 : 1, u < 0.5 ? 2 : 1); } ctx.globalAlpha = 1; };
      // Rocks and an islet with palms.
      const rock = inks('#2c3a54', '#4a5c74', '#728494', '#a0aeb4', '#ccd4cc', '#f0f0dc'), foam = (X, Y, w) => { for (let i = Math.floor(-w); i < w; i++) { const q = Math.sqrt(1 - (i / w) ** 2) * w * 0.2; if (noise(i * 0.25, X, 3) > 0.3) p.put(X + i, Y + q, sea[7]); if (noise(i * 0.25, X, 4) > 0.5) p.put(X + i, Y + q + 1, sea[6]); } };
      const ix = Math.round(W * 0.93), iy = Math.round(hy + 9 * K), iw = 36 * K; for (let j = Math.floor(-6 * K); j < 6 * K; j++) for (let i = Math.floor(-iw); i < iw; i++) if (Math.hypot(i / iw, j / (6 * K)) < 1) p.put(ix + i, iy + j, tone(inks('#c09c60', '#dcc084', '#f2dca8', '#fff2cc'), clamp01(0.75 - (j / K) * 0.05 + (hash(i, j, 3) - 0.5) * 0.3))); foam(ix, iy + 5 * K, iw);
      const palm = inks('#1a6040', '#2c8448', '#4caa50', '#80cc60', '#b8e880'), trunk = inks('#5c4030', '#84603c', '#b08850', '#d8b47c'); paintPalm(p, ix - 13 * K, iy, 40 * K, -11 * K, palm, trunk, 5); paintPalm(p, ix + 5 * K, iy + 2 * K, 48 * K, 7 * K, palm, trunk, 6);
      for (const [x, y, r, n] of [[0.33, 9, 4, 1], [0.72, 6, 3, 2], [0.19, 24, 10, 3], [0.23, 28, 5, 4], [0.62, 62, 5, 5], [0.97, 62, 12, 6], [0.04, 56, 7, 7]]) { const X = W * x, Y = hy + y * K; paintRock(p, X, Y, r * K, r * 0.95 * K, rock, 9120 + n); foam(X, Y + r * 0.34 * K, r * 1.25 * K); }
      const spots = []; for (let i = 0; i < 100; i++) { const t = roll() ** 1.4; spots.push([roll(0, W), hs + 5 * K + t * (H - hs - 7 * K), 2 + t * 11 * K]); }
      const gulls = (ctx, t) => { for (let i = 0; i < 5; i++) { const x = Math.round(((hash(i, 1, 4) * W + t * (5 + i)) % (W + 20)) - 10), y = Math.round(hy * (0.14 + hash(i, 2, 4) * 0.34) + Math.sin(t * 0.7 + i) * 3), up = Math.sin(t * 4 + i * 2) > 0 ? 1 : 0; ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 3, y - up, 2, 1); ctx.fillRect(x - 1, y, 2, 1); ctx.fillRect(x + 1, y - up, 2, 1); ctx.fillStyle = '#8ca4c0'; ctx.fillRect(x - 1, y + 1, 2, 1); } };
      return [sky.canvas(), cloudBank(W, hs, 6, [0.45, 0.35], 62 * K, CLOUDS, 9130, 2.4), p.canvas(), glinting(spots, ['#ffffff', '#d4f4f4']), spray, gulls];
    },
    pad(px) { // a sandbank with foam around it
      const sand = inks('#b08c54', '#ccac70', '#e4c890', '#f4e0b0', '#fff4d0'), foam = inks('#4cb0da', '#8cd4e8', '#d4f4f4', '#ffffff');
      paintDisc(px, { thick: 5, shadow: 0.25, top: (u, v, x, y) => { const r = Math.hypot(u, v); return r > 0.95 ? ink('#fff8dc') : tone(sand, clamp01(0.66 + Math.sin(v * 13 + Math.sin(u * 4) * 1.4) * 0.07 + (fbm(x * 0.14, y * 0.4, 5) - 0.5) * 0.44 - (hash(x >> 1, y, 6) > 0.99 ? 0.4 : 0)), x, y, 0.45); }, side: (u, k, x, y) => (k > 0.45 + noise(x * 0.25, 4) * 0.3 ? foam[Math.floor(hash(x >> 1, y, 3) * 3) + 1] : tone(sand, clamp01(0.36 - k * 0.3 - u * 0.12))) });
    },
  },

  // ---------- Shoal Cave: tide pools, and the frozen room behind them ----------
  shoalcave: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(9201), cx = Math.round(W * 0.47), f = 165 * K;
      const wall = inks('#121e38', '#1c2e50', '#2c446c', '#426088', '#6284a4', '#90b0c0', '#c8dcdc'), stone = inks('#1a2844', '#2c4060', '#486080', '#6c869c', '#98b0b8', '#c8d8d4', '#f0f4e8'), ice = inks('#3c7cb8', '#64a8d8', '#94ccec', '#c4e8f8', '#e8f8fc', '#ffffff'), water = inks('#0c3860', '#125484', '#1e78a8', '#38a0c4', '#70c8d8', '#b8ecec', '#f4fffc');
      const lit = (x, y) => clamp01(1.12 - Math.hypot((x - cx) / (W * 0.38), (y - hy * 0.62) / (hy * 1.05)));
      paintRockWall(p, 0, hy + 5, 18 * K, wall, 92, (x, y) => 0.12 + lit(x, y) * 0.5);
      // The opening to the ice room, pale and bright.
      const arch = (x, y) => Math.abs((x - cx) / (43 * K)) ** 2.4 + Math.max(0, (hy + 5 - y) / (56 * K)) ** 2.6 + (noise(x * 0.11, y * 0.11, 6) - 0.5) * 0.24, room = new Pix(W, H);
      paintRockWall(room, 0, hy + 5, 13 * K, ice, 93, (x, y) => (arch(x, y) < 1.05 ? 0.5 + clamp01(1 - inOval(x, y, cx, hy * 0.75, 40 * K, 44 * K)) * 0.44 : -1));
      for (const [i, h, w, l, n] of [[-29, 20, 3.4, -3], [-21, 27, 4, -1], [23, 24, 4, 2], [31, 17, 3.2, 4], [-13, 13, 2.6, 1], [14, 12, 2.4, -1]]) paintShard(room, cx + i * K, hy + 5, h * K, w * K, l * K, ice);
      for (let y = 0; y < hy + 5; y++) for (let x = Math.floor(cx - 52 * K); x < cx + 52 * K; x++) { const e = arch(x, y); if (e < 1) p.put(x, y, room.get(x, y) || ice[3]); else if (e < 1.12) p.put(x, y, tone(ice, 0.32 + (1.12 - e) * 3, x, y, 0.5)); }
      for (let i = 0; i < 24; i++) { const x = W * (i + roll(0, 1)) / 24, near = Math.abs(x - cx) < 60 * K; paintSpike(p, x, -2, roll(2.4, 5) * K, roll(9, 26) * K, near ? ice : wall, x < cx ? 1 : -1, near ? 0.3 : 0.2); }
      paintCaveFloor(p, hy + 3, cx, f, stone, 94, (x, y) => 0.32 + clamp01(1.05 - inOval(x, y, cx, hy + 14 * K, W * 0.36, 64 * K)) * 0.44);
      for (let y = Math.floor(hy + 3); y < hy + 26 * K; y++) for (let x = 0; x < W; x++) { const e = inOval(x, y, cx, hy + 3, 58 * K, 21 * K) + (noise(x * 0.08, y * 0.2, 4) - 0.5) * 0.4; if (e < 1) p.put(x, y, tone(ice, clamp01(0.86 - e * 0.5 + (noise(x * 0.05, y * 0.3, 8) - 0.5) * 0.3), x, y, 0.5)); } // ice creeps out over the floor
      const pools = H > W ? [[W * 0.2, hy + 40 * K, 50 * K, 10 * K], [W * 0.92, hy + 66 * K, 46 * K, 12 * K], [W * 0.62, H * 0.93, 44 * K, 12 * K]] : [[W * 0.2, hy + 29 * K, 62 * K, 10 * K], [W * 0.985, hy + 24 * K, 40 * K, 8 * K], [W * 0.74, hy + 80 * K, 74 * K, 13 * K]], at = pondAt(pools, 95); paintPonds(p, pools, at, water, stone.slice(2));
      // Shells and salt that the tide leaves behind.
      const shell = (x, y, r, c) => { for (let k = 0; k < r * 1.5; k++) { const w = r * Math.sin((k / (r * 1.5)) * 2.4 + 0.5); for (let i = Math.floor(-w); i <= w; i++) p.put(x + i, y - k, tone(c, clamp01(0.62 + (Math.round(Math.atan2(i, r * 1.7 - k) * 9) & 1 ? 0.24 : -0.2) - (i / r) * 0.1))); } };
      for (const [x, y, r, c] of [[0.35, 22, 2, 0], [0.33, 40, 3, 1], [0.375, 43, 2.2, 0], [0.09, 47, 3.4, 0], [0.57, 57, 3, 1], [0.9, 62, 3.6, 0], [0.86, 14, 2, 1]]) shell(Math.round(W * x), Math.round(hy + y * K), r * K, c ? inks('#b06a84', '#f0a8b4', '#ffdcd8') : inks('#b09468', '#ecd4a4', '#fff8e4'));
      for (const [x, y, r] of [[0.41, 34, 6], [0.285, 47, 7], [0.61, 11, 5]]) for (let i = 0; i < r * 14; i++) { const a = roll(0, 6.28), q = Math.sqrt(roll()); p.put(W * x + Math.cos(a) * q * r * 1.8 * K, hy + y * K + Math.sin(a) * q * r * 0.4 * K, i % 3 ? stone[6] : stone[5]); }
      for (const [x, y, r, n] of [[0.29, 6, 9, 1], [0.665, 5, 9, 2], [0.12, 11, 15, 3], [0.83, 8, 14, 4], [0.02, 18, 19, 5], [0.965, 12, 18, 6], [0.03, 58, 10, 7]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, wall[0], 0.5); paintRock(p, X, Y, r * K, r * 0.9 * K, stone, 9220 + n, X < cx ? 0.6 : -0.6, -0.6); }
      const spots = pools.flatMap(([a, b, rx, ry]) => [[a - rx * 0.4, b - ry * 0.2, 7 * K], [a + rx * 0.3, b + ry * 0.3, 9 * K], [a, b - ry * 0.5, 6 * K]]);
      return [p.canvas(), glinting(spots, ['#f4fffc', '#b8ecec']), rippling(pools.map(([a, b, rx]) => [a, b, rx * 0.3]), '#f4fffc', 0.35), twinkling([[-22, -20], [24, -17], [-30, -11], [32, -9], [2, -30], [-8, -44], [14, -40]].map(([i, j]) => [cx + i * K, hy + j * K]), '#ffffff'), glowing([[cx, hy - 14 * K, Math.round(50 * K), ink('#a8dcf8'), 0.3]], 0.6), misting(W, hy - 8 * K, Math.round(22 * K), '#d8f0f8', 0.36, 97, 3), floating(16, cx - 40 * K, hy * 0.3, 80 * K, hy * 0.9, ['#ffffff', '#c4e8f8'], 0.03, 92)];
    },
    pad(px) { stonePad(px, inks('#2c4060', '#486080', '#6c869c', '#98b0b8', '#c8d8d4', '#f0f4e8')); },
  },

  // ---------- Seafloor Cavern: the old rock in the shape of Kyogre, with signs that glow ----------
  seafloor: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(9301), cx = Math.round(W * 0.47), f = 165 * K;
      const wall = inks('#050a1c', '#0a1430', '#122248', '#1e3664', '#305080', '#4c749c', '#84a8b8'), stone = inks('#0a1228', '#14203c', '#223456', '#364e70', '#54708c', '#809ca8', '#b8ccc8'), water = inks('#041430', '#06204c', '#0a3470', '#125094', '#2478b4', '#58acd0', '#b8e8f0');
      const lit = (x, y) => clamp01(1.1 - Math.hypot((x - cx) / (W * 0.44), (y - hy * 0.8) / (hy * 1.1)));
      paintRockWall(p, 0, hy + 5, 21 * K, wall, 93, (x, y) => 0.12 + lit(x, y) * 0.44);
      for (const [q, w] of [[0.11, 12], [0.235, 8], [0.72, 8], [0.87, 13]]) { const X = W * q; for (let y = 0; y < hy + 6 * K; y++) { const t = y / (hy + 6 * K), r = w * K * (0.62 + Math.abs(t - 0.5) ** 2 * 3) + (noise(y * 0.1, w, 4) - 0.5) * 4; for (let i = Math.floor(-r); i < r; i++) p.put(X + i, y, tone(wall, clamp01(0.3 + (X < cx ? 1 : -1) * (i / r) * 0.24 + lit(X, y) * 0.2 + (noise(i * 0.2, y * 0.06, w) - 0.5) * 0.4), i & 3, y & 3, 0.4)); } }
      for (let i = 0; i < 22; i++) { const x = W * (i + roll(0, 1)) / 22; paintSpike(p, x, -2, roll(3, 7) * K, roll(9, 30) * K, wall, x < cx ? 1 : -1, 0.14); }
      const shore = (x) => hy + (31 + 13 * ((x - cx) / (W * 0.5)) ** 2 * -1) * K + (noise(x * 0.045, 4, 6) - 0.5) * 13 * K;
      paintCaveFloor(p, hy + 3, cx, f, stone, 94, (x, y) => 0.2 + clamp01(1.05 - inOval(x, y, cx, hy + 34 * K, W * 0.4, 60 * K)) * 0.44);
      paintWater(p, Math.round(hy + 3 * K), cx, H, K, water, { base: 0.5, deep: 0.3, only: (x, y) => y < shore(x) });
      for (let y = Math.floor(hy + 3 * K); y < H; y++) for (let x = 0; x < W; x++) { const e = y - shore(x); if (e >= 0 && e < 1.4) p.put(x, y, water[5]); }
      // The rock: a back and fins out of the dark water, with the lines of the ancient Pokémon on them.
      const kx = cx, ky = Math.round(hy + 8 * K), body = inks('#121e3c', '#20325a', '#344c78', '#506e94', '#7c9cb4', '#a8c4cc'), z = 3.1 * K, up = [], back = (i) => 9.6 * z * Math.sqrt(Math.max(0, 1 - Math.abs(i / (17 * z)) ** 2.1));
      for (let i = Math.floor(-17 * z); i < 17 * z; i++) { const h = back(i); for (let k = 0; k < h; k++) p.put(kx + i, ky - k, tone(body, clamp01(0.12 + (k / h) * 0.56 - Math.abs(i / (17 * z)) * 0.12 + (fbm(i * 0.09, k * 0.12, 7) - 0.5) * 0.5), i & 3, k & 3, 0.4)); if (noise(i * 0.12, 5) > 0.35) p.put(kx + i, ky + 1, water[5]); }
      for (const q of [-1, 1]) { p.poly([[kx + q * 12 * z, ky], [kx + q * 15 * z, ky - 6 * z], [kx + q * 22 * z, ky - 11 * z], [kx + q * 21 * z, ky - 6 * z], [kx + q * 23.5 * z, ky - 4 * z], [kx + q * 21 * z, ky]], (x, y) => tone(body, clamp01(0.24 + ((ky - y) / (11 * z)) * 0.5 + (fbm(x * 0.12, y * 0.12, 8) - 0.5) * 0.5), x, y, 0.4)); }
      p.poly([[kx - 2.4 * z, ky - 9 * z], [kx, ky - 13 * z], [kx + 2.4 * z, ky - 9 * z]], (x, y) => tone(body, 0.7, x, y, 0.3));
      const line = (g, pts, c) => pts.forEach((a, i) => { if (i) { const b = pts[i - 1]; for (let w = 0; w < Math.max(1, Math.round(0.5 * z)); w++) g.line(b[0], b[1] + w, a[0], a[1] + w, c); } }), marks = new Pix(W, hy + 20 * K), glow = ink('#ff6a6a'), arcOf = (r, a, b) => Array.from({ length: 13 }, (_, i) => { const u = a + (b - a) * (i / 12); return [kx + Math.cos(u) * r * 1.6 * z, ky - Math.sin(u) * r * 0.94 * z]; });
      for (const g of [p, marks]) { const c = g === p ? ink('#a83c54') : glow; line(g, arcOf(8, 0.35, 1.2), c); line(g, arcOf(8, 1.94, 2.79), c); line(g, arcOf(5.2, 0.1, 3.04), c); line(g, [[kx, ky - 5 * z], [kx, ky - 11.6 * z]], c); for (const q of [-1, 1]) { line(g, [[kx + q * 14.6 * z, ky - 2 * z], [kx + q * 17 * z, ky - 5.4 * z], [kx + q * 20.4 * z, ky - 8 * z]], c); for (let j = -1; j < 1; j++) for (let i = -1; i <= 1; i++) g.put(kx + q * 2.6 * z + i, ky - 2.4 * z + j, c); } }
      const pic = marks.canvas(), breathing = (ctx, t) => { ctx.globalAlpha = 0.42 + 0.38 * Math.sin(t * 0.8); ctx.drawImage(pic, 0, 0); ctx.globalAlpha = 1; };
      for (const [x, y, r, n] of [[0.29, 8, 8, 1], [0.665, 8, 8, 2], [0.15, 24, 15, 3], [0.86, 14, 14, 4], [0.03, 34, 19, 5], [0.98, 26, 18, 6], [0.38, 46, 5, 7], [0.96, 68, 11, 8]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, wall[0], 0.55); paintRock(p, X, Y, r * K, r * 0.9 * K, stone, 9320 + n, X < cx ? 0.6 : -0.6, -0.4); }
      const coral = [inks('#6c2450', '#b83c74', '#f07ca0'), inks('#1c5c6c', '#2c98a0', '#74dccc')]; for (const [x, y, h, c] of [[0.255, 13, 9, 0], [0.1, 38, 13, 1], [0.13, 40, 10, 0], [0.71, 12, 8, 1], [0.91, 34, 12, 0], [0.34, 50, 7, 1]]) for (let i = -2; i <= 2; i++) for (let k = 0; k < h * K * (1 - Math.abs(i) * 0.16); k++) { const X = W * x + i * 1.3 * K + Math.sin(k * 0.24 + i) * K + i * k * 0.16; p.put(X, hy + y * K - k, tone(coral[c], 0.25 + (k / h / K) * 0.7)); p.put(X + 1, hy + y * K - k, coral[c][0]); }
      const spots = []; for (let i = 0; i < 26; i++) { const x = roll(0, W); spots.push([x, roll(hy + 6 * K, shore(x) - 3 * K), roll(3, 9) * K]); }
      return [p.canvas(), glinting(spots, ['#b8e8f0', '#58acd0']), breathing, glowing([[kx, ky - 6 * K, Math.round(50 * K), ink('#3c78e0'), 0.4], [W * 0.12, hy + 28 * K, Math.round(18 * K), ink('#3cb0c0'), 0.4], [W * 0.92, hy + 24 * K, Math.round(18 * K), ink('#c05090'), 0.34]], 0.8), rippling([[kx, ky + 3 * K, 40 * K], [kx, ky + 3 * K, 30 * K]], '#58acd0', 0.2), floating(34, 0, hy * 0.2, W, H * 0.7, ['#b8e8f0', '#58acd0'], 0.05, 93)];
    },
    pad(px) { stonePad(px, inks('#0a1228', '#14203c', '#223456', '#364e70', '#54708c', '#809ca8', '#b8ccc8')); },
  },

  // ---------- Victory Road: over the bridge to the light of Ever Grande City ----------
  evergrande: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(9401), cx = Math.round(W * 0.47), f = 165 * K;
      const wall = inks('#1c1420', '#342430', '#523a40', '#765650', '#9c7864', '#c4a080', '#ecd0a8'), stone = inks('#241a26', '#3e2e38', '#60484c', '#866862', '#ac8c78', '#d0b494', '#f4e0bc'), water = inks('#10264c', '#183e70', '#245c94', '#3c84b4', '#6cb0cc', '#b0dce0', '#f0fcf4');
      const ex = cx, ew = 20 * K, eh = 40 * K, lit = (x, y) => clamp01(1.12 - Math.hypot((x - ex) / (W * 0.4), (y - hy * 0.66) / (hy * 1.1)));
      paintRockWall(p, 0, hy + 5, 18 * K, wall, 94, (x, y) => 0.12 + lit(x, y) * 0.6);
      // Outside: the sky, flowers and the towers of the League.
      const out = (x, y) => Math.abs((x - ex) / ew) ** 2.6 + Math.max(0, (hy + 2 - y) / eh) ** 3 + (noise(x * 0.16, y * 0.16, 6) - 0.5) * 0.2;
      for (let y = Math.floor(hy - eh * 1.2); y < hy + 4; y++) for (let x = Math.floor(ex - ew * 1.3); x < ex + ew * 1.3; x++) { const e = out(x, y), d = hy + 4 - y; if (e < 1) p.put(x, y, d < 7 * K ? (hash(x >> 1, y >> 1, 6) > 0.7 ? ink(['#ff8cac', '#ffe07a', '#ffffff'][Math.floor(hash(x >> 1, y >> 1, 7) * 3)]) : tone(MEADOW, 0.6 + hash(x, y) * 0.4)) : tone(inks('#6cbcf0', '#a0d8f6', '#d4f0fa', '#fff8e0'), clamp01(1 - (d - 6 * K) / (eh * 0.8)), x, y, 0.6)); else if (e < 1.16) p.put(x, y, tone(wall, 0.95 - (e - 1) * 2)); }
      const hall = inks('#b8a488', '#e8dcc4', '#fffaf0'), red = inks('#a83c40', '#e0645c'); for (const [i, w, h] of [[0, 9, 15], [-8, 3, 19], [8, 3, 19]]) for (let k = 0; k < h * K; k++) for (let a = Math.floor(-w * K); a < w * K; a++) if (out(ex + a + i * K, hy - 3 * K - k) < 0.95) p.put(ex + i * K + a, hy - 3 * K - k, k > (h - 3.4) * K ? red[a < 0 ? 1 : 0] : hall[a > w * K * 0.4 ? 0 : k % Math.round(5 * K) < 1 ? 1 : 2]);
      for (let i = 0; i < 20; i++) { const x = W * (i + roll(0, 1)) / 20; if (Math.abs(x - ex) > 24 * K) paintSpike(p, x, -2, roll(3, 7) * K, roll(9, 25) * K, wall, x < cx ? 1 : -1, 0.18); }
      // A deep river on both sides, and a causeway of stone with steps up to the way out.
      const half = (y) => 27 * K + (y - hy) * 0.95, near = Math.round(hy + 55 * K); paintCaveFloor(p, hy + 3, cx, f, stone, 95, (x, y) => 0.26 + clamp01(1.05 - inOval(x, y, cx, hy + 20 * K, W * 0.36, 74 * K)) * 0.5);
      const wet = (x, y) => y > hy + 12 * K + (noise(x * 0.05, 3, 6) - 0.5) * 7 * K && y < near + (noise(x * 0.05, 8, 6) - 0.5) * 9 * K && Math.abs(x - cx) > half(y);
      paintWater(p, Math.round(hy + 8 * K), cx, H, K, water, { base: 0.52, deep: 0.3, only: wet });
      for (let y = Math.floor(hy + 8 * K); y < Math.min(H, near + 9 * K); y++) for (let x = 0; x < W; x++) if (wet(x, y)) { if (!wet(x, y - 1)) for (let k = 0; k < 4 * K; k++) if (wet(x, y + k)) p.put(x, y + k, tone(wall, clamp01(0.42 - (k / 4 / K) * 0.34 + (hash(x >> 1, 4) - 0.5) * 0.2))); if (!wet(x, y + 1)) p.put(x, y, water[5]); }
      for (let n = 0; n < 5; n++) { const y = Math.round(hy + (3 + n * 2.6) * K), w = (24 + n * 2.6) * K; for (let i = Math.floor(-w); i < w; i++) for (let k = 0; k < 2.6 * K; k++) p.put(cx + i, y + k, tone(stone, clamp01(k < 1.2 * K ? 0.92 - n * 0.05 : 0.4 - Math.abs(i / w) * 0.1))); }
      for (let y = Math.floor(hy + 19 * K), n = 0; y < near; y += Math.max(6, Math.round(5 * K + n * 2.4 * K)), n++) for (const q of [-1, 1]) { const x = cx + q * (half(y) - 1.6 * K - n * 0.3 * K), h = (7 + n * 2.2) * K, w = (2 + n * 0.5) * K; if (n % 2) continue; paintShade(p, x + w, y, w * 1.8, w * 0.6, wall[0], 0.5); paintColumn(p, x, y - h, y, w, stone, { lit: -q, base: 0.56, grain: 0.3 }); paintBand(p, x, y - h - w * 0.4, w * 1.3, w, stone, -q, 0.7); }
      const falls = [[W * 0.155, hy * 0.22, 15 * K, 15], [W * 0.82, hy * 0.28, 14 * K, 14]].map(([x, y, w, e]) => [Math.round(x), Math.round(y), Math.round(w), Math.round(hy + e * K)]);
      for (const [x, y, w, e] of falls) for (let j = y; j < e; j++) for (let i = 0; i < w; i++) { const r = noise(j * 0.12, x, 4) * 2.4; if (i >= r && i <= w - r) p.put(x - w / 2 + i, j, tone(water, clamp01(0.56 + (noise(i * 0.55, j * 0.03, x) - 0.5) * 0.8 + (j - y < 2 ? 0.3 : 0)), i & 3, j & 3, 0.3)); }
      for (const [x, y, r, n] of [[0.32, 5, 8, 1], [0.625, 5, 8, 2], [0.235, 9, 12, 3], [0.73, 8, 12, 4], [0.05, 13, 20, 5], [0.95, 13, 20, 6], [0.03, 66, 13, 7], [0.62, 72, 5, 8], [0.96, 70, 12, 9]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, wall[0], 0.55); paintRock(p, X, Y, r * K, r * 0.9 * K, stone, 9420 + n, X < cx ? 0.6 : -0.6, -0.6); }
      paintBeam(p, ex, hy - eh * 0.5, 15 * K, cx, hy + 62 * K, 52 * K, ink('#fff4cc'), 0.36);
      const spots = []; for (let i = 0; i < 60; i++) { const x = roll(0, W), y = roll(hy + 14 * K, near); if (wet(x, y) && wet(x - 5, y) && wet(x + 5, y) && wet(x, y - 5 * K)) spots.push([x, y, roll(3, 9) * K]); }
      return [p.canvas(), ...falls.map(([x, y, w, e], i) => pouring(Math.round(x - w / 2) + 2, y, e, w - 4, ['#f0fcf4', '#b0dce0', '#6cb0cc'], 9430 + i)), rippling(falls.map(([x, , w, e]) => [x, e, w * 0.8]), '#f0fcf4', 0.6), glinting(spots, ['#f0fcf4', '#b0dce0']), glowing([[ex, hy - eh * 0.4, Math.round(40 * K), ink('#ffecb0'), 0.42]], 0.6), floating(26, cx - 48 * K, hy * 0.3, 96 * K, hy * 1.2, ['#fff4cc', '#ecd0a8'], 0.035, 94), falling(5, W, hy * 1.3, ['#ff8cac', '#ffffff'], 5, 7, 17)];
    },
    pad(px) { stonePad(px, inks('#241a26', '#3e2e38', '#60484c', '#866862', '#ac8c78', '#d0b494', '#f4e0bc')); },
  },

  // ---------- Sky Pillar: the top of the tower, above the clouds ----------
  skypillar: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), p = new Pix(W, H), roll = dice(9501), cx = Math.round(W * 0.47), f = 165 * K, base = Math.round(hy + 8 * K);
      paintSky(sky, hy + 16 * K, inks('#0c3c98', '#1656b4', '#2674cc', '#4496de', '#74b8ec', '#acd8f4', '#dcf0f8', '#fff8e0'));
      for (let i = 0; i < 50; i++) { const x = Math.floor(hash(i, 1, 5) * W), y = Math.floor(hash(i, 2, 5) ** 1.6 * hy * 0.5); sky.put(x, y, ink(i % 3 ? '#5c8cd4' : '#c4e0ff')); }
      const stone = inks('#3a3c38', '#5a5c50', '#7e7e6a', '#a4a288', '#c8c4a4', '#e4dfc0', '#fcf8e0'), jade = inks('#0c4c38', '#14704c', '#249c64', '#54c884', '#a4f0b0', '#e8ffe0'), gold = inks('#8c6420', '#d0a038', '#f8dc70', '#fff8c0'), moss = inks('#38603c', '#548048', '#80a858', '#b4d078');
      // Rayquaza's sign in the floor: a long coil. Returns 1 on its body, 2 on its yellow marks.
      const coil = (u, v) => { const r = Math.hypot(u, v), a = Math.atan2(v, u); if (r > 0.86 && r < 0.93) return 2; if (r > 0.8) return 0; const m = ((r - 0.1) - ((a + 3.1416) / 6.2832) * 0.26) / 0.26, k = m - Math.floor(m); if (r < 0.12) return 2; if (m > 0 && m < 2.6 && k < 0.56) return Math.abs(k - 0.28) < 0.09 && ((a * (3 + m * 2)) % 1 + 1) % 1 < 0.4 ? 2 : 1; return 0; };
      const half = (y) => 78 * K * Math.min(1, W / (330 * K)) + (y - base) * 1.75, on = (x, y) => y >= base && Math.abs(x - cx) < half(y) + (noise(y * 0.09, x < cx ? 1 : 2, 5) - 0.5) * 9 * K, sx = cx, sy = hy + 42 * K, sr = 66 * K;
      paintGround(p, base, cx, f, (x, y, X, Z, d) => {
        if (!on(x, y)) return 0; const t = tileAt(X, Z, d, 0.5), c = coil((x - sx) / sr, (y - sy) / (sr * 0.36)), id = hash(t.i, t.j, 5), worn = fbm(X * 2 + 4, Z * 2, 7);
        const v = 0.56 + (id - 0.5) * 0.2 - (t.edge ? 0.24 : 0) + (worn - 0.5) * 0.5; if (c) return tone(c > 1 ? gold : jade, clamp01(v * 0.8 + (c > 1 ? 0.12 : 0)), x, y, 0.35);
        return tone(worn > 0.66 && !t.edge ? moss : stone, clamp01(v), x, y, 0.4);
      });
      // The edge of the floor breaks off into the sky.
      const rims = []; for (let y = base; y < H; y++) for (let x = 0; x < W; x++) if (!p.get(x, y) && p.get(x, y - 1)) rims.push([x, y]); for (const [x, y] of rims) for (let k = 0, h = (4 + (y - hy) * 0.1) * K; k < h; k++) if (!p.get(x, y + k)) p.put(x, y + k, tone(stone, clamp01(0.34 - (k / h) * 0.3 + (hash(x >> 2, 4) - 0.5) * 0.16)));
      // Pillars around it, some broken, and an arch at the back.
      const pillar = (x, y, h, w, broken, n) => { const q = x < cx ? 1 : -1; paintShade(p, x + 2 * w, y, w * 2.6, w * 0.6, stone[0], 0.4); for (let i = Math.floor(-w); i < w; i++) { const top = h - (broken ? noise(i * 0.4, n, 5) * h * 0.24 : 0); for (let k = 0; k < top; k++) { const seg = k % Math.round(w * 2.6) < 1; p.put(x + i, y - k, tone(noise(i * 0.12 + n, k * 0.05, 8) > 0.74 ? moss : stone, clamp01(0.54 - (i / w) * 0.32 - (seg ? 0.26 : 0) + (fbm(i * 0.25, k * 0.12, n) - 0.5) * 0.34 + (broken && top - k < 1.5 ? 0.3 : 0)), i & 3, k & 3, 0.35)); } } paintBand(p, x, y - w * 0.8, w * 1.4, w, stone); if (!broken) { paintBand(p, x, y - h - w * 0.7, w * 1.45, w * 1.1, stone); paintBand(p, x, y - h + w * 0.8, w * 1.12, Math.max(1, w * 0.5), jade); } return q; };
      const fit = Math.min(1, W / (330 * K)), ah = 47 * K; for (const q of [-1, 1]) pillar(cx + q * 27 * K, base + 1 * K, ah, 5 * K, false, 1 + q); for (let k = 0; k < 9 * K; k++) for (let i = Math.floor(-37 * K); i < 37 * K; i++) p.put(cx + i, base - ah - 4 * K - k, tone(stone, clamp01(0.62 - (i / 37 / K) * 0.12 - (k < 1.4 * K ? 0.24 : 0) + (k > 7.6 * K ? 0.3 : 0) + (fbm(i * 0.1, k * 0.3, 4) - 0.5) * 0.3), i & 3, k & 3, 0.35)); paintBall(p, cx, base - ah - 8.5 * K, 5.4 * K, jade); for (const q of [-1, 1]) for (let i = 0; i < 20 * K; i++) for (let w = 0; w < 1.4 * K; w++) p.put(cx + q * (8 * K + i), base - ah - 8.5 * K + Math.sin(i / K * 0.6) * 1.8 * K + w, gold[2]);
      for (const [d, y, h, w, b, n] of [[60, 11, 26, 5, 1, 4], [-62, 11, 44, 5, 0, 5], [92, 22, 58, 7, 0, 6], [-96, 23, 24, 7, 1, 7], [146, 47, 40, 10, 1, 8], [-150, 46, 86, 10, 0, 9]]) pillar(cx + d * K * (0.5 + 0.5 * fit), hy + y * K, h * K, w * K, b, n);
      for (const [x, y, r, n] of [[0.37, 14, 4, 1], [0.6, 62, 6, 2], [0.31, 40, 5, 3], [0.77, 70, 5, 4]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 1, Y + r * 0.3 * K, r * 1.3 * K, r * 0.34 * K, stone[0], 0.45); paintRock(p, X, Y, r * K, r * 0.75 * K, stone, 9520 + n); }
      const white = inks('#8cb0e0', '#b0ccee', '#d4e4f6', '#f0f7fc', '#ffffff'), below = new Pix(W * 1.5, H); for (let i = 0; i < 10; i++) paintCloud(below, (i + 0.4) * (below.w / 10), hy + (H - hy) * (0.3 + (i % 3) * 0.3 + roll(0, 0.1)), (64 + (i % 3) * 40) * K, white, 9530 + i);
      const floor = new Pix(W, H); for (let y = Math.floor(hy + 14 * K); y < H; y++) for (let x = 0; x < W; x++) floor.put(x, y, tone(white, clamp01(0.86 - ((y - hy) / (H - hy)) * 0.6 + (fbm(x * 0.02, y * 0.06, 6) - 0.5) * 0.4), x, y, 0.6));
      return [sky.canvas(), cloudBank(W, hy + 16 * K, 8, [0.96, 0.05], 86 * K, white, 9550, 2.2), floor.canvas(), drifting(below, 4), p.canvas(), glowing([[cx, base - ah - 8.5 * K, Math.round(18 * K), ink('#7cf4b0'), 0.5]], 0.8), twinkling([[sx - sr * 0.5, sy], [sx + sr * 0.4, sy + 7 * K], [sx, sy - 14 * K], [cx, base - ah - 10 * K]], '#ffffff'), blowing(16, W, hy * 0.2, H * 0.9, ['#ffffff', '#dcf0f8'], 60, 95)];
    },
    pad(px) {
      const stone = inks('#3a3c38', '#5a5c50', '#7e7e6a', '#a4a288', '#c8c4a4', '#e4dfc0', '#fcf8e0'), jade = inks('#0c4c38', '#14704c', '#249c64', '#54c884', '#a4f0b0');
      rimPad(px, jade, (u, v, r, x, y) => { const a = Math.atan2(v, u), key = r > 0.66 && r < 0.84; if (key) return tone(((a / 0.2094 + 60) % 1) < 0.55 === (r > 0.75) ? jade : stone, 0.62 + (hash(x >> 1, y, 3) - 0.5) * 0.2, x, y, 0.3); const [gap, id] = pebble(u * 4, v * 2.5, 6); return tone(stone, clamp01(0.62 + (id - 0.5) * 0.2 - (gap < 0.07 ? 0.3 : 0) + (fbm(x * 0.2, y * 0.5, 3) - 0.5) * 0.3), x, y, 0.4); }, (u, k, x) => tone(stone, clamp01(0.46 - k * 0.3 - u * 0.14 - (x % 11 < 1 ? 0.2 : 0))), { shadow: 0.3 });
    },
  },

  // ---------- Mirage Island: a beach that shimmers in the light of another time ----------
  mirageisland: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(9601), cx = Math.round(W * 0.47), hs = Math.round(hy + 1), f = 165 * K;
      paintSky(sky, hs + 1, inks('#5858b8', '#7c70cc', '#a88cd8', '#d4a8dc', '#f4c4d4', '#ffdcc8', '#fff4d0'));
      paintSun(sky, Math.round(cx + 3 * K), Math.round(hy * 0.74), Math.round(9 * K), ink('#fffbe4'), ink('#fff0c0'));
      const bow = inks('#f49cb0', '#f8c49c', '#f8f0a8', '#b4ecb8', '#a4d4f4', '#c4b0f4'); for (let y = 0; y < hs; y++) for (let x = 0; x < W; x++) { const r = Math.hypot(x - cx, (y - hy * 1.15) * 1.25) / (104 * K), i = Math.floor((1.12 - r) / 0.024); if (i >= 0 && i < 6) sky.tint(x, y, bow[i], 0.5); }
      const sea = inks('#3c4ca0', '#5470bc', '#7498d0', '#9cc0e0', '#c8dcec', '#f4ecec', '#fffbe8'), sand = inks('#b48c7c', '#d4b094', '#ecd0ac', '#fae8c8', '#fff8e4'), grass = inks('#3c8c74', '#58ac7c', '#80c888', '#b0e09c', '#e0f4b8');
      paintWater(p, hs, cx, H, K, sea, { base: 0.66, deep: 0.3 });
      for (let y = hs; y < hy + 24 * K; y++) { const w = (6 + (y - hs) * 0.24) * K; for (let i = Math.floor(-w); i < w; i++) if (hash(i >> 2, y, 6) > 0.42) p.put(cx + 3 * K + i, y, sea[6]); }
      const shore = (x) => hy + (19 + 25 * Math.exp(-(((x - cx) / (W * 0.2)) ** 2))) * K + (noise(x * 0.035, 4, 6) - 0.5) * 9 * K;
      const lawn = (x) => shore(x) + (17 + 9 * noise(x * 0.03, 7, 5)) * K + Math.max(0, 1 - Math.abs(x - cx - 12 * K) / (W * 0.17)) * H * 0.44;
      paintGround(p, hs, cx, f, (x, y, X, Z, d) => {
        const e = y - shore(x); if (e < 0) return 0; if (e < 1.6) return sea[6]; if (e < 4 * K + noise(x * 0.08, 3) * 4 * K) return tone(sand, clamp01(0.2 + (hash(x, y, 4) - 0.5) * 0.2), x, y, 0.4);
        if (y > lawn(x) + noise(x * 0.3, 5) * 3 * K) return y < lawn(x) + 2 + noise(x * 0.3, 5) * 3 * K ? grass[4] : tone(grass, clamp01(0.4 + (fbm(X * 2.2, Z * 1.7, 2) - 0.5) + (d > 10 && hash(x, y >> 1, 12) > 0.93 ? 0.2 : 0)), x, y, 0.5);
        return tone(sand, clamp01(0.62 + (fbm(X * 1.7, Z * 2, 5) - 0.5) * 0.7 + (d > 9 ? Math.sin(Z * 26 + X * 6) * 0.05 : 0)), x, y, 0.45);
      });
      const palm = inks('#2c6464', '#3c8870', '#5cac7c', '#90d08c', '#d0f0a4'), trunk = inks('#604458', '#8c6868', '#b89480', '#e4c4a0');
      for (const [x, y, h, l, n] of [[0.24, 24, 52, 10, 1], [0.18, 29, 66, -9, 2], [0.76, 21, 50, -10, 3], [0.83, 24, 62, 9, 4], [0.05, 38, 84, 12, 5], [0.965, 32, 78, -13, 6]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 5 * K, Y, h * 0.2 * K, 2.4 * K, trunk[0], 0.35); paintPalm(p, X, Y, h * K, l * K, palm, trunk, 9610 + n); }
      // Liechi Berries on their bushes, big flowers and shells.
      for (const [x, y, r, n] of [[0.305, 33, 9, 1], [0.12, 45, 12, 2], [0.89, 43, 12, 3], [0.66, 72, 11, 4]]) { const X = W * x, Y = hy + y * K; paintShade(p, X, Y + r * 0.6 * K, r * 1.2 * K, r * 0.3 * K, palm[0], 0.45); paintLeaves(p, X, Y, r * K, r * 0.74 * K, palm, 9620 + n, 0.42); for (let i = 0; i < 6; i++) { const a = roll(0, 6.28), q = roll(0.2, 0.75), bx = X + Math.cos(a) * r * q * K, by = Y + Math.sin(a) * r * 0.6 * q * K; paintBall(p, bx, by, Math.max(1.6, r * 0.17 * K), inks('#a02c50', '#f0587c', '#ffc0c8')); p.put(bx, by - r * 0.17 * K, ink('#fff0a0')); } }
      plantMeadow(p, s, (x, y) => y < lawn(x) + 5 * K, inks('#2c7464', '#3c8c74', '#58ac7c', '#90d08c', '#d0f0a4'), [inks('#d85c94', '#ff9cc4', '#fff0a8'), inks('#8c74d8', '#c4b0ff', '#fff8d0')], 96, 0.012);
      for (const [x, y] of [[0.37, 38], [0.6, 52], [0.42, 62], [0.71, 33]]) { const X = Math.round(W * x), Y = Math.round(hy + y * K); if (Y < lawn(X)) { paintBall(p, X, Y, 2 * K, inks('#c08098', '#f4bcc4', '#fff4ec')); p.rect(X - 2 * K, Y + 2 * K, 4 * K, 1, sand[0]); } }
      const spots = []; for (let i = 0; i < 70; i++) { const x = roll(0, W); spots.push([x, hs + 3 * K + roll() * (shore(x) - hs - 6 * K), roll(2, 9) * K]); }
      const heat = (ctx, t) => { for (let i = 0; i < 16; i++) { const x = Math.round(hash(i, 1, 8) * W + Math.sin(t * 0.6 + i) * 6), y = Math.round(hy + (hash(i, 2, 8) * 24 - 9) * K), w = Math.round((8 + hash(i, 3, 8) * 26) * K); ctx.globalAlpha = 0.16 + 0.14 * Math.sin(t * 1.3 + i * 1.7); ctx.fillStyle = i % 2 ? '#fff4e0' : '#e8c8f4'; ctx.fillRect(x - w, y, w * 2, 1); } ctx.globalAlpha = 1; };
      return [sky.canvas(), cloudBank(W, hs, 6, [0.45, 0.4], 58 * K, inks('#a890d8', '#ccaee0', '#f0c8dc', '#ffe0d8', '#fff6e4'), 9640, 1.8), p.canvas(), glinting(spots, ['#fffbe8', '#ffffff']), heat, misting(W, hs - 12 * K, Math.round(26 * K), '#fce8ec', 0.42, 98, 3), floating(30, 0, hy * 0.5, W, H * 0.55, ['#ffffff', '#ffe0f0', '#fff4b8'], 0.04, 96), twinkling(Array.from({ length: 12 }, (_, i) => [hash(i, 5, 3) * W, hy * 0.08 + hash(i, 6, 3) * hy * 0.7]), '#fff8e4')];
    },
    pad(px, side) { grassPad(px, side, inks('#58ac7c', '#74c084', '#94d490', '#b0e09c', '#d0f0ac', '#f0fcd0'), inks('#2c6464', '#3c8c74', '#58ac7c', '#90d08c', '#d0f0a4'), inks('#8c6868', '#b48c7c', '#d4b094', '#ecd0ac')); },
  },

  // ---------- The Battle Tent: a ring below the big striped top ----------
  'hoenn-tent': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), front = new Pix(W, H), cx = Math.round(W * 0.47), f = 165 * K, base = Math.round(hy + 5 * K);
      const red = inks('#6c1c30', '#9c2c3c', '#c84448', '#e86c5c', '#ff9c80'), cream = inks('#a8886c', '#ccb08c', '#ecd8b0', '#fff0cc', '#fffbec'), wood = inks('#3c241c', '#644030', '#906044', '#bc8858', '#e0b480'), sand = inks('#a07444', '#c0925a', '#d8b074', '#ecca94', '#fae4b8'), gold = inks('#8c5c1c', '#d09830', '#ffd460', '#fff4b4');
      // Cloth in stripes that run together at the pole.
      const ay = -hy * 0.34; for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) { const roof = y < hy * 0.5, a = roof ? Math.atan2(x - cx, y - ay) : Math.atan2(x - cx, hy * 0.5 - ay) , n = a * 9.6 + 100, u = n % 1, l = clamp01(1.02 - Math.hypot((x - cx) / (W * 0.62), (y - hy * 0.5) / (hy * 1.4))); const sag = roof ? Math.sin(u * 3.14) * 0.14 : Math.sin(u * 3.14) * 0.2 - ((y - hy * 0.5) / hy) * 0.1; p.put(x, y, tone(Math.floor(n) & 1 ? red : cream, clamp01(0.22 + l * 0.5 + sag - (u < 0.05 ? 0.14 : 0)), x, y, 0.45)); }
      for (let x = 0; x < W; x++) { const u = (x / (15 * K)) % 1, h = (3 + Math.sin(u * 3.14) * 5) * K, y0 = Math.round(hy * 0.5 - 3 * K); for (let k = 0; k < h; k++) p.put(x, y0 + k, k < 1.4 * K ? gold[2] : h - k < 1.4 ? gold[1] : tone(inks('#1c4c6c', '#2c7498', '#4ca4c0'), 0.7 - (k / h) * 0.4 - (u < 0.06 ? 0.3 : 0))); p.tint(x, y0 + h, red[0], 0.5); p.tint(x, y0 + h + 1, red[0], 0.3); }
      // The way in, with daylight outside, and the stands on both sides.
      const dw = 15 * K, dt = hy * 0.62; for (let y = Math.floor(dt); y < base; y++) { const t = (y - dt) / (base - dt), w = dw * (0.12 + 0.88 * t ** 0.6); for (let i = Math.floor(-w); i < w; i++) p.put(cx + i, y, y > base - 5 * K ? tone(MEADOW, 0.8) : tone(inks('#8cd0f4', '#c4e8fa', '#fff8dc'), clamp01(t * 1.2), i & 3, y & 3, 0.5)); for (const q of [-1, 1]) for (let k = 0; k < 6 * K * (1 - t * 0.3); k++) p.put(cx + q * (w + k), y, tone(cream, clamp01(0.86 - k / (6 * K) * 0.6))); }
      const skin = inks('#f4c8a0', '#d8a078', '#a87050'), cloth = ['#4878d8', '#e8b030', '#48a870', '#c85898', '#e86048', '#f0ece4', '#7858b8'], fans = [];
      for (let r = 0; r < 3; r++) for (const q of [-1, 1]) { const y = base - (18 - r * 7.5) * K, x0 = (27 + (2 - r) * 3) * K; for (let d = x0; d < W; d++) { const x = Math.round(cx + q * d); if (x < 0 || x >= W) break; for (let k = 0; k < 7.5 * K; k++) p.put(x, y + k, k < 1.6 * K ? tone(wood, 0.86) : tone(wood, clamp01(0.36 - (k / 7.5 / K) * 0.2 - (d % Math.round(14 * K) < 1 ? 0.2 : 0)))); } for (let i = 0; x0 + (5 + i * 9) * K < W * 0.6; i++) { const n = i + r * 40 + (q > 0 ? 200 : 0); if (hash(n, 3) < 0.16) continue; const X = Math.round(cx + q * (x0 + (5 + i * 9 + hash(n, 4) * 2) * K)); fans.push([X, y, n]); } }
      const crowd = fans.map(([x, y, n]) => { const g = new Pix(7 * K, 10 * K), m = g.w / 2; for (let k = 0; k < 5 * K; k++) for (let i = Math.floor(-3 * K); i < 3 * K; i++) if (Math.abs(i) < (3 - Math.max(0, k / K - 3.6)) * K) g.put(m + i, g.h - 1 - k, mixInk(ink(cloth[n % 7]), ink('#2c1c30'), i > K ? 0.4 : 0.16)); paintBall(g, m, g.h - 7 * K, 2.3 * K, [skin[2], skin[1], skin[0]]); for (let k = 0; k < 2 * K; k++) for (let i = Math.floor(-2.2 * K); i <= 2.2 * K; i++) if (Math.hypot(i, k) < 2.4 * K) g.put(m + i, g.h - 7.6 * K - k, ink(['#3c2820', '#7c4c28', '#2c2c3c', '#c89448'][n % 4])); return [g.canvas(), Math.round(x - m), Math.round(y - g.h + 1.6 * K), n]; });
      const cheering = (ctx, t) => crowd.forEach(([pic, x, y, n]) => ctx.drawImage(pic, x, y - (Math.sin(t * 2.2 + n * 1.7) > 0.72 ? 1 : 0)));
      for (const q of [-1, 1]) for (let d = 22 * K; d < W; d++) { const x = Math.round(cx + q * d); if (x < 0 || x >= W) break; for (let k = 0; k < 6 * K; k++) front.put(x, base - 1 - k + 2 * K, k > 4.8 * K ? gold[2] : tone(red, clamp01(0.62 - (k < 1 ? 0.3 : 0) - (d % Math.round(18 * K) < 1 ? 0.3 : 0)))); }
      // The ring: sand inside a round border, painted with the marks for the Trainers.
      paintGround(p, base, cx, f, (x, y, X, Z, d) => { const q = inOval(x, y, cx, hy + 46 * K, Math.min(W * 0.6, 176 * K), 37 * K), n = (fbm(X * 3, Z * 3, 6) - 0.5) * 0.5; if (q > 1) return q < 1.035 ? gold[2] : q < 1.09 ? tone(((Math.atan2(y - hy - 46 * K, (x - cx) * 0.23) * 7 + 50) % 1) < 0.5 ? red : cream, 0.66, x, y, 0.3) : q < 1.12 ? gold[1] : tone(wood, clamp01(0.5 + (hash(Math.floor(X / 0.22), 5) - 0.5) * 0.24 + (noise(X * 20, Z * 3, 4) - 0.5) * 0.2 - (d > 8 && joint(X, 0.22, 1 / d) ? 0.24 : 0)), x, y, 0.35); if (Math.abs(q - 0.9) < 0.016) return cream[4]; return tone(sand, clamp01(0.62 + n - Math.max(0, q - 0.93) * 2), x, y, 0.45); });
      for (let j = Math.floor(-11 * K); j <= 11 * K; j++) for (let i = Math.floor(-36 * K); i <= 36 * K; i++) { const q = Math.hypot(i / (36 * K), j / (11 * K)), v = Math.abs(j / (11 * K)); if (q <= 1 && (q > 0.9 || (v < 0.07 && q > 0.3) || (q < 0.34 && q > 0.22))) p.tint(cx + i, hy + 44 * K + j, cream[4], 0.8); }
      // Poles with flags, and lamps on strings.
      const pole = (x, y, w) => { paintColumn(front, x, -4, y, w, wood, { lit: x < cx ? 1 : -1, base: 0.56, grain: 0.3 }); for (let k = 0; k < y; k += Math.round(9 * K)) for (let i = Math.floor(-w); i < w; i++) front.put(x + i, k + (i + w) * 0.6, red[3]); paintBand(front, x, y - 5 * K, w * 1.5, 5 * K, gold); }; pole(cx - 86 * K * Math.min(1, W / (400 * K) + 0.1), hy + 9 * K, 3.4 * K); pole(cx + 86 * K * Math.min(1, W / (400 * K) + 0.1), hy + 9 * K, 3.4 * K); pole(cx - 176 * K, hy + 26 * K, 5 * K); pole(cx + 176 * K, hy + 26 * K, 5 * K);
      const lamps = []; for (const [y0, sag] of [[0.05, 0.2], [0.12, 0.3]]) { for (let x = 0; x < W; x++) { const u = (x - cx) / (W * 0.55), y = Math.round(hy * (y0 + sag * (1 - u * u))); front.put(x, y, wood[0]); if (Math.abs(x - cx) % Math.round(19 * K) === Math.round(9 * K)) { paintBall(front, x + 0.5, y + 2.6 * K, 1.9 * K, gold.slice(1)); lamps.push([x, Math.round(y + 2.6 * K), Math.round(10 * K), ink('#ffc860'), 0.42]); } } }
      return [p.canvas(), cheering, front.canvas(), glowing(lamps, 0.8), floating(22, W * 0.15, hy * 0.5, W * 0.7, H * 0.45, ['#fff4b4', '#fffbec'], 0.035, 97)];
    },
    pad(px) {
      const red = inks('#6c1c30', '#9c2c3c', '#c84448', '#e86c5c', '#ff9c80'), cream = inks('#ccb08c', '#ecd8b0', '#fff0cc', '#fffbec'), gold = inks('#8c5c1c', '#d09830', '#ffd460', '#fff4b4');
      rimPad(px, gold, (u, v, r, x, y) => { const n = (Math.atan2(v, u) / 6.2832) * 16 + 32; if (r < 0.34) return r > 0.29 ? gold[1] : Math.abs(v) < 0.05 && r > 0.1 ? gold[0] : tone(v < 0 ? red : cream, 0.62 - v * 0.6, x, y, 0.3); return tone(Math.floor(n) & 1 ? red : cream, clamp01(0.66 - (u + v) * 0.12 + (fbm(x * 0.2, y * 0.5, 4) - 0.5) * 0.2), x, y, 0.3); }, (u, k, x) => tone(red, clamp01(0.5 - k * 0.3 - u * 0.2 - (x % 12 < 1 ? 0.2 : 0))), { shadow: 0.34 });
    },
  },
});
