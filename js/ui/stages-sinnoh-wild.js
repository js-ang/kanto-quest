// The battle stages of the places in Sinnoh (see stages.js for how a stage works). They follow the maps of Diamond, Pearl
// and Platinum, and use the tools of stages-johto-wild.js and stages-hoenn-wild.js too.

// ---------- Tools for Sinnoh's stages ----------
// The near bank of a lake: everything below shore(x) is land, with foam, a strip of sand and then grass.
function paintBank(px, { W, H, hy, K }, shore, grass, sand, foam, seed) {
  paintGround(px, hy + 2, W * 0.5, 165 * K, (x, y, X, Z, d) => {
    const e = y - shore(x), strip = 3 * K + d * 0.07 + (noise(x * 0.11, y * 0.2, seed) - 0.5) * 5 * K;
    if (e < 0) return 0;
    if (e < 1.4) return foam;
    if (e < strip) return tone(sand, clamp01(0.34 + e / strip * 0.5 + (hash(x, y, 4) - 0.5) * 0.24), x, y, 0.4);
    return tone(grass, clamp01((e < strip + 2 ? 0.1 : 0.38) + (fbm(X * 2.2 + seed, Z * 1.7, 2) - 0.5) * 1.05 + (d > 10 && hash(x, y >> 1, 12) > 0.93 ? 0.2 : 0)), x, y, 0.5);
  });
}
// An island: an oval of land with its foam. Returns whether a spot is on it.
function paintIsle(px, cx, cy, rx, ry, land, foam, seed) {
  const on = (x, y) => inOval(x, y, cx, cy, rx, ry) + (noise(x * 0.1, y * 0.25, seed) - 0.5) * 0.24;
  for (let y = Math.floor(cy - ry * 1.2); y < cy + ry * 1.25; y++) for (let x = Math.floor(cx - rx * 1.2); x < cx + rx * 1.2; x++) {
    const q = on(x, y);
    if (q < 1) px.put(x, y, tone(land, clamp01(0.62 - ((y - cy) / ry) * 0.24 + (noise(x * 0.2, y * 0.5, seed + 2) - 0.5) * 0.5), x, y, 0.45));
    else if (on(x, y - 1.5) < 1 && y > cy - ry * 0.4) px.put(x, y, foam);
  }
}
// Things that turn: [x, y, first step], all with the same frames, which show one full turn.
function turning(spots, frames, speed) {
  return (ctx, t) => spots.forEach(([x, y, at]) => { const pic = frames[(Math.floor(t * speed) + at) % frames.length]; ctx.drawImage(pic, Math.round(x - pic.width / 2), Math.round(y - pic.height / 2)); });
}
// The three blades of a wind turbine, r long. A third of a turn brings the next blade to the same place.
function bladeFrames(r, pal, n = 16) {
  return _frames(n, (i) => {
    const R = Math.ceil(r) + 1, px = new Pix(R * 2 + 1, R * 2 + 1);
    for (let b = 0; b < 3; b++) {
      const a = (b + i / n) * 2.0944, c = Math.cos(a), s = Math.sin(a), w = Math.max(1, r * 0.085), at = (u, v) => [R + c * u * r - s * v * w, R + s * u * r + c * v * w];
      px.poly([at(0.04, -0.7), at(0.22, -1.25), at(1, -0.25), at(1, 0.25), at(0.04, 0.7)], (x, y) => ((x - R) * -s + (y - R) * c > 0 ? pal[1] : pal[2]));
      px.line(...at(0.04, 0), ...at(1, 0), pal[2]);
    }
    paintBall(px, R, R, Math.max(1.6, r * 0.11), pal);
    return px;
  });
}
// A hedge cut straight, from x0 to x1, standing on y.
function paintHedge(px, x0, x1, y, h, pal, seed) {
  for (let x = Math.max(0, Math.floor(x0)); x < Math.min(px.w, x1); x++) for (let k = 0; k < h; k++) {
    const rag = k > h - 1.5 - hash(x >> 1, seed) * 1.6; if (rag) continue;
    px.put(x, y - k, tone(pal, clamp01(0.24 + (k / h) * 0.42 + (k > h * 0.78 ? 0.16 : 0) + (noise(x * 0.35, k * 0.45, seed) - 0.5) * 0.6), x, k, 0.3));
  }
}
// A panel of wood or metal planks running away to the horizon: rails or planks for tileAt-like floors.
const SINNOH_TREES = inks('#154a3e', '#1f6746', '#2f854e', '#4ba456', '#76c062', '#a8da78', '#d6f0a4');
const SINNOH_GRASS = inks('#3c9250', '#52aa58', '#6cc062', '#8cd272', '#b4e48c');

Object.assign(STAGES, {
  // ---------- Lake Verity: an island in the morning mist ----------
  lakeverity: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(12001), cx = Math.round(W * 0.47), hs = Math.round(hy + 3 * K);
      paintSky(sky, hs + 1, inks('#5a9cdc', '#78b2e6', '#9ac8ee', '#bcdcf2', '#dcebf0', '#f8f0e2', '#ffe8cc'));
      paintPeaks(p, hy + 2, [[W * 0.14, 40 * K, 60 * K], [W * 0.34, 30 * K, 50 * K], [W * 0.82, 46 * K, 66 * K], [W * 0.99, 34 * K, 50 * K]], inks('#8caacc', '#9cb8d6', '#b2cae0', '#cadcea'), inks('#c4d6ea', '#e6f0f8', '#ffffff'), 12);
      paintHills(p, hs, (x) => hy - 7 * K - noise(x * 0.014, 5, 5) * 16 * K, inks('#6ca6a8', '#84baae', '#a4ceb6', '#c8e2c6'), 120, 0.3);
      paintForest(p, hs, 6 * K, 3, inks('#1f6250', '#2f7c54', '#4b985c', '#74b66a', '#a6d484'), 12002, (x) => 5 * K * noise(x * 0.025, 4));
      // The lake mirrors its shores.
      const lake = inks('#1c5484', '#2c70a0', '#4690ba', '#6cb0cc', '#9cd0dc', '#d0ecec', '#ffffff');
      paintWater(p, hs, cx, H, K, lake, { base: 0.66, deep: 0.38, rough: 0.34 }); paintMirror(p, hs, 0.42, 34 * K, 1.2);
      // The island with Verity Cavern.
      const ix = Math.round(cx + 2 * K), iy = Math.round(hy + 14 * K), rock = inks('#2c3240', '#485062', '#687082', '#8c94a0', '#b4bab8', '#dcdcc8');
      for (let y = iy; y < iy + 15 * K; y++) for (let x = ix - 42 * K; x < ix + 42 * K; x++) if (inOval(x, y, ix, iy, 38 * K + Math.sin(y * 1.9) * 2, 15 * K) < 1) p.tint(x, y, lake[0], 0.34);
      paintIsle(p, ix, iy, 42 * K, 6.5 * K, SINNOH_GRASS, lake[6], 121);
      paintTree(p, ix - 27 * K, iy - K, 30 * K, SINNOH_TREES, BARK, 12011); paintTree(p, ix + 28 * K, iy - K, 27 * K, SINNOH_TREES, BARK, 12012);
      paintRock(p, ix - 10 * K, iy - 4 * K, 18 * K, 21 * K, rock, 12013); paintRock(p, ix + 12 * K, iy - 3 * K, 17 * K, 17 * K, rock, 12014); paintRock(p, ix + K, iy - 6 * K, 17 * K, 23 * K, rock, 12015);
      paintTunnel(p, ix + K, iy + 2 * K, 9 * K, 15 * K, inks('#0c1020', '#161c30', '#242c44'), rock[1]);
      for (const [x, y, r] of [[-19, 1, 5], [20, 2, 5], [-36, 1, 4], [36, 1, 3]]) paintLeaves(p, ix + x * K, iy + (y - 2) * K, r * 1.4 * K, r * 0.8 * K, SINNOH_TREES, 12020 + r + x, 0.45);
      // The near bank, with reeds and a path.
      const shore = (x) => hy + (H > W ? 66 : 52) * K - Math.max(0, W * 0.4 - x) / W * 62 * K + Math.sin(x * 0.024 / K) * 4 * K + (noise(x * 0.05, 3, 7) - 0.5) * 7 * K;
      paintBank(p, s, shore, SINNOH_GRASS, inks('#a08a5c', '#c4ac78', '#e0cc98', '#f4e6bc'), lake[6], 122);
      for (let i = 0; i < 46; i++) { const x = W * hash(i, 1, 122), y = shore(x) + roll(-2, 5) * K; paintTuft(p, x, y, roll(6, 13) * K, 4, BLADES, i, roll(-1, 1)); if (i % 4 === 0) for (let k = 0; k < 12 * K; k++) p.put(x + 1, y - k, k > 8.5 * K ? ink('#7a4c2c') : BLADES[2]); }
      for (const [x, y, h, n] of [[0.1, 6, 46, 1], [0.01, 14, 64, 2], [0.93, 7, 44, 3], [1.0, 12, 62, 4]]) { paintIsle(p, W * x, hy + y * K, h * 0.55 * K, 4 * K, SINNOH_GRASS, lake[6], 123 + n); paintShade(p, W * x + 2, hy + y * K, h * 0.4 * K, 2.6 * K, BLADES[0], 0.4); paintTree(p, W * x, hy + y * K, h * K, SINNOH_TREES, BARK, 12030 + n); }
      plantMeadow(p, s, (x, y) => y < shore(x) + 9 * K, BLADES, [inks('#7c8cd8', '#b8c4ff', '#fff6c0'), inks('#d880a8', '#ffc0d8', '#fff6c0')], 124, 0.008);
      const spots = []; for (let i = 0; i < 70; i++) { const x = roll(0, W), y = hs + 4 * K + roll() * (shore(x) - hs - 8 * K); if (inOval(x, y, ix, iy, 46 * K, 9 * K) > 1) spots.push([x, y, 2 + roll(1, 7) * K]); }
      const tall = []; grassPatch(tall, W * 0.66, H * 0.84, W * 0.12, 8 * K, 7 * K, hy, K, roll, W); if (H > W) grassPatch(tall, W * 0.14, H * 0.68, W * 0.12, 8 * K, 8 * K, hy, K, roll, W);
      return [sky.canvas(), cloudBank(W, hy, 5, [0.32, 0.26], 58 * K, inks('#b8cce4', '#d4e0ec', '#ecf0f0', '#fff8ec', '#ffffff'), 12040, 1.6), p.canvas(), glinting(spots, ['#ffffff', '#d0ecec']), rippling([[W * 0.3, hy + 24 * K, 9 * K], [W * 0.6, hy + 34 * K, 11 * K]], '#ffffff', 0.4), misting(W, hy - 4 * K, Math.round(18 * K), '#ffffff', 0.5, 120, 2.2), misting(W, hy + 16 * K, Math.round(16 * K), '#f4fcff', 0.3, 121, 3.4), swaying(tall, BLADES, K, 41)];
    },
    pad(px, side) { grassPad(px, side, LAWN, BLADES, EARTH); },
  },

  // ---------- Route 204: the cliff with the Ravaged Path ----------
  route204: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(12101), cx = Math.round(W * 0.47);
      paintSky(sky, hy + 3, inks('#2c84dc', '#4a9ce6', '#70b6ee', '#9cd0f4', '#c8e6f8', '#eef8f2'));
      const rock = inks('#4a3a34', '#6c5646', '#90765c', '#b49874', '#d4bc94', '#eedcb8', '#fcf2dc'), grass = SINNOH_GRASS;
      // The upper meadow with its flowers, above a cliff in two levels.
      const top = (x) => hy * 0.52 + (noise(x * 0.016, 3, 131) - 0.5) * 12 * K;
      paintPeaks(p, hy * 0.6, [[W * 0.16, 30 * K, 46 * K], [W * 0.78, 34 * K, 56 * K]], inks('#7c9cc4', '#90aed0', '#aac4dc', '#c8dae8'), inks('#c4d6ea', '#e8f0f8', '#ffffff'), 14);
      paintForest(p, hy * 0.6, 6 * K, 2, inks('#25704c', '#378a52', '#56a65a', '#84c46c', '#b6de8c'), 12102, (x) => 3 * K * noise(x * 0.03, 4));
      paintRockWall(p, 0, hy + 4, 12 * K, rock, 131, (x, y) => (y < top(x) ? -1 : clamp01(0.68 - ((y - top(x)) / (hy - top(x))) * 0.36 + (x < cx ? 0.05 : -0.04))));
      for (let x = 0; x < W; x++) { const y = Math.round(top(x)); for (let k = -4; k < 3 * K + hash(x >> 1, 131) * 4 * K; k++) p.put(x, y + k, tone(grass, clamp01(0.84 - k * 0.12 + (hash(x, k, 4) - 0.5) * 0.3))); if (hash(x, 5, 132) > 0.8) paintFlower(p, x, y - 5, 1, [inks('#e05070', '#ff90a8'), inks('#e8b020', '#ffe070'), inks('#d0d8f0', '#ffffff')][x % 3], BLADES[2]); }
      // A fall from the upper meadow, and the pool below it.
      const fx = Math.round(W * 0.245), fw = Math.round(15 * K), fy = Math.round(top(fx)), water = inks('#15588c', '#1f74ac', '#3494c8', '#5cb4dc', '#94d6ec', '#d8f4f8', '#ffffff');
      for (let y = fy - 2; y < hy + 8 * K; y++) for (let i = 0; i < fw; i++) p.put(fx - fw / 2 + i, y, i < 1 || i > fw - 2 ? rock[1] : tone(water, clamp01(0.6 + (noise(i * 0.5, y * 0.03, 5) - 0.5) * 0.8 + (y < fy + 2 ? 0.3 : 0))));
      paintGlow(p, cx, hy - 6 * K, 38 * K, 30 * K, rock[0], 0.45); paintTunnel(p, cx, hy + 5 * K, 17 * K, 29 * K, inks('#0c0a10', '#1a1620', '#2e262e'), rock[1]);
      const road = roadAt(W, H, hy, K, 0.47, 0.11, 0.13), path = (y) => { const [c, h] = road(y); return [c, h + Math.max(0, 11 * K - (y - hy) * 0.8)]; };
      paintMeadow(p, s, path, grass, inks('#a08458', '#c0a274', '#dcc292', '#eedab0', '#faf0d2'), 133);
      const ponds = [[fx, hy + 14 * K, 42 * K, 8 * K]], at = pondAt(ponds, 134); paintPonds(p, ponds, at, water.slice(0, 6), inks('#8a6a40', '#b08c54', '#d4b474', '#ecd89c'));
      paintLedge(p, -9, path(hy + 32 * K)[0] - path(hy + 32 * K)[1] - 10 * K, hy + 34 * K, 7 * K, grass, rock.slice(1, 6), BLADES[0]); paintLedge(p, W * 0.69, W + 9, hy + 64 * K, 9 * K, grass, rock.slice(1, 6), BLADES[0]);
      for (const [x, y, r, n] of [[0.345, 9, 7, 1], [0.15, 8, 7, 2], [0.57, 6, 6, 3], [0.7, 7, 9, 4], [0.955, 54, 9, 5], [0.38, 50, 4, 6]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, BLADES[0], 0.5); paintRock(p, X, Y, r * K, r * 0.85 * K, rock.slice(1), 12110 + n); }
      for (const [x, y, h, n] of [[0.84, 8, 42, 1], [0.07, 10, 50, 2], [0.95, 12, 54, 3], [-0.01, 20, 70, 4]]) { paintShade(p, W * x + 3, hy + y * K, h * 0.42 * K, 3 * K, BLADES[0], 0.42); paintTree(p, W * x, hy + y * K, h * K, SINNOH_TREES, BARK, 12120 + n); }
      plantMeadow(p, s, (x, y, m) => onRoad(path)(x, y, m) || at(x, y) < 1.3, BLADES, [inks('#c84a6a', '#ff86a4', '#ffe48a'), inks('#d8a020', '#ffd84a', '#fff6c8'), inks('#c0c8e8', '#ffffff', '#ffd84a')], 135, 0.009);
      const tall = []; grassPatch(tall, W * 0.13, hy + 58 * K, W * 0.1, 7 * K, 7 * K, hy, K, roll, W); grassPatch(tall, W * 0.9, H * 0.94, W * 0.11, 8 * K, 8 * K, hy, K, roll, W);
      return [sky.canvas(), cloudBank(W, hy, 5, [0.16, 0.22], 58 * K, CLOUDS, 12130, 2.4), p.canvas(), pouring(Math.round(fx - fw / 2) + 2, fy, Math.round(hy + 9 * K), fw - 4, ['#ffffff', '#d8f4f8', '#94d6ec'], 1213), rippling([[fx, hy + 11 * K, 16 * K]], '#ffffff', 0.6), swaying(tall, BLADES, K, 42), falling(7, W, H, ['#ff86a4', '#ffd84a', '#ffffff'], -9, 7, 16)];
    },
    pad(px, side) { grassPad(px, side, LAWN, BLADES, inks('#6c5646', '#90765c', '#b49874', '#d4bc94')); },
  },

  // ---------- Valley Windworks: turbines on a windy meadow ----------
  windworks: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), front = new Pix(W, H), roll = dice(12201), cx = Math.round(W * 0.47);
      paintSky(sky, hy + 3, inks('#1c78d8', '#3890e2', '#5cacec', '#8accf4', '#bce4fa', '#e6f6f8'));
      paintPeaks(p, hy + 2, [[W * 0.05, 44 * K, 62 * K], [W * 0.3, 28 * K, 48 * K], [W * 0.7, 32 * K, 54 * K], [W * 0.97, 50 * K, 68 * K]], inks('#6890bc', '#7ca2c8', '#98b8d6', '#bad0e4'), inks('#bcd0e6', '#e4eef8', '#ffffff'), 15);
      const ridge = (x) => hy - 9 * K - noise(x * 0.011, 7, 5) * 22 * K; paintHills(p, hy + 3, ridge, inks('#3c9468', '#52aa6c', '#74c078', '#a2d890'), 141, 0.4); paintHills(p, hy + 3, (x) => hy - K - noise(x * 0.02, 9, 5) * 10 * K, inks('#3c9450', '#54ac58', '#78c466', '#a8dc80'), 142, 0.4);
      // The turbines, far ones first.
      const steel = inks('#7c90ac', '#b4c4d4', '#e0e8ee', '#ffffff'), mills = [[0.06, 0, 30, 15], [0.31, 1, 27, 13], [0.635, 1, 28, 14], [0.78, 2, 34, 17], [0.17, 5, 52, 27], [0.945, 6, 56, 29]].map(([x, y, h, r]) => [Math.round(W * x), Math.round(hy + y * K), h * K, r * K]);
      for (const [x, y, h, r] of mills) { const px0 = h > 40 * K ? front : p; for (let k = 0; k < h; k++) { const w = r * (0.1 - (k / h) * 0.045); for (let i = Math.floor(-w); i <= w; i++) px0.put(x + i, y - k, tone(steel, clamp01(0.72 - (i / (w + 0.5)) * 0.42))); } px0.rect(x - Math.round(r * 0.12), y - h - Math.round(r * 0.1), Math.round(r * 0.32), Math.round(r * 0.18), steel[1]); }
      // The power station, with its roof of blue and a fence.
      const by = Math.round(hy + 6 * K), bw = Math.round(54 * K), bh = Math.round(17 * K), bx = Math.round(cx - bw / 2), wall = inks('#8c98a8', '#bcc8d0', '#e8ecec', '#ffffff'), roof = inks('#1c4478', '#2c64a0', '#4888c4', '#78b0dc');
      paintShade(p, cx + 3 * K, by, 32 * K, 3 * K, BLADES[0], 0.4);
      for (let k = 0; k < bh; k++) for (let i = 0; i < bw; i++) p.put(bx + i, by - k, tone(wall, clamp01((k < 2 * K ? 0.24 : 0.7) - (i > bw * 0.86 ? 0.28 : 0) - (i % Math.round(9 * K) < 1 ? 0.16 : 0))));
      for (let k = 0; k < 9 * K; k++) for (let i = Math.round(-4 * K + k * 0.8); i < bw + 4 * K - k * 0.8; i++) p.put(bx + i, by - bh - k, k < 1 ? roof[0] : tone(roof, clamp01(0.5 + k / (9 * K) * 0.3 - (i % Math.round(5 * K) < 1 ? 0.25 : 0))));
      for (const q of [0.08, 0.26, 0.64, 0.82]) { const a = bx + Math.round(bw * q), w = Math.round(6 * K), h = Math.round(6 * K), b = by - Math.round(12 * K); p.rect(a - 1, b - 1, w + 2, h + 2, wall[0]); p.rect(a, b, w, h, ink('#4c90c8')); p.line(a, b + h - 1, a + w * 0.6, b, ink('#c8ecfc')); }
      p.rect(cx - Math.round(4.5 * K), by - Math.round(12 * K), Math.round(9 * K), Math.round(12 * K), roof[0]); p.rect(cx - Math.round(3.5 * K), by - Math.round(11 * K), Math.round(7 * K), Math.round(11 * K), ink('#8cb4cc')); p.rect(cx, by - Math.round(11 * K), 1, Math.round(11 * K), roof[0]);
      p.poly([[0.5, -5], [-3, 0.6], [-0.4, 0.6], [-1, 5], [3, -1], [0.3, -1]].map(([a, b]) => [cx + a * K, by - bh - 4.5 * K + b * 0.8 * K]), ink('#ffe060'));
      const road = roadAt(W, H, hy, K, 0.47, 0.1, 0.13), path = (y) => { const [c, h] = road(y); return [c, h + Math.max(0, 7 * K - (y - hy) * 0.6)]; }, grass = inks('#3c9a4c', '#54b254', '#72c85e', '#98da72', '#c2ea90');
      paintMeadow(p, s, path, grass, inks('#a88c5c', '#c8aa78', '#e0c898', '#f2e0b8', '#fcf4da'), 143);
      const wood = inks('#8fa0b8', '#c9d4e2', '#ffffff'), fence = (x0, x1, y, h) => { for (let x = Math.floor(x0); x < x1; x++) { const post = (x - Math.floor(x0)) % Math.max(4, Math.round(h * 1.1)) < Math.max(1, h * 0.18); for (let k = 0; k < h; k++) if (post || Math.abs(k - h * 0.4) < h * 0.09 || Math.abs(k - h * 0.76) < h * 0.09) p.put(x, y - k, post ? wood[2] : wood[1]); p.tint(x, y + 1, BLADES[0], 0.4); } };
      fence(-2, cx - 34 * K, hy + 9 * K, 7 * K); fence(cx + 34 * K, W + 2, hy + 9 * K, 7 * K);
      // The stream that runs through the valley.
      const water = inks('#15588c', '#1f74ac', '#3494c8', '#5cb4dc', '#94d6ec', '#d8f4f8'), ponds = H > W ? [[W * 0.06, hy + 62 * K, 52 * K, 12 * K]] : [[W * 0.1, hy + 34 * K, 62 * K, 9 * K], [W * 0.95, hy + 74 * K, 70 * K, 13 * K]], at = pondAt(ponds, 144); paintPonds(p, ponds, at, water, inks('#8a6a40', '#b08c54', '#d4b474', '#ecd89c'));
      for (const [x, y, r] of [[0.28, 9, 7], [0.69, 8, 8], [0.03, 12, 10], [0.87, 10, 8]]) paintLeaves(p, W * x, hy + (y - 2) * K, r * 1.4 * K, r * 0.8 * K, SINNOH_TREES, 12210 + r, 0.42);
      plantMeadow(p, s, (x, y, m) => onRoad(path)(x, y, m) || at(x, y) < 1.3, BLADES, [inks('#d8a020', '#ffd84a', '#fff6c8'), inks('#c0c8e8', '#ffffff', '#ffd84a')], 145, 0.01);
      const tall = []; grassPatch(tall, W * 0.34, hy + 30 * K, W * 0.06, 5 * K, 6 * K, hy, K, roll, W); grassPatch(tall, W * 0.7, H * 0.86, W * 0.1, 8 * K, 7 * K, hy, K, roll, W);
      const big = bladeFrames(28 * K, steel, 24), small = bladeFrames(14.5 * K, steel, 16), at2 = (list, n) => list.map(([x, y, h], i) => [x, y - h, (i * 7) % n]);
      return [sky.canvas(), cloudBank(W, hy, 6, [0.22, 0.3], 60 * K, CLOUDS, 12230, 5), p.canvas(), turning(at2(mills.slice(0, 4), 16), small, 9), front.canvas(), turning(at2(mills.slice(4), 24), big, 11), glinting(ponds.flatMap(([a, b, rx]) => [[a - rx * 0.3, b, 7 * K], [a + rx * 0.3, b + 3, 8 * K]]), ['#ffffff']), swaying(tall, BLADES, K, 43), blowing(7, W, hy * 0.3, H * 0.8, ['#ffffff'], 46, 122), falling(8, W, H, ['#a8dc80', '#ffffff'], -34, 8, 17)];
    },
    pad(px, side) { grassPad(px, side, LAWN, BLADES, EARTH); },
  },

  // ---------- Eterna Forest: old trees around the mossy rock ----------
  eternaforest: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, p = new Pix(W, H), roll = dice(12301), cx = Math.round(W * 0.47), base = Math.round(hy + 3 * K);
      const leaf = inks('#08262c', '#0e3a38', '#185446', '#2a7252', '#4a9460', '#7cb876', '#b4d89c', '#e4f4cc'), bark = inks('#1a1a24', '#2c2a34', '#443c42', '#605250', '#847064', '#b09a80'), moss = inks('#1a5040', '#2e7448', '#58a054', '#9ccc70');
      const lit = (x, y) => clamp01(1.1 - Math.hypot((x - cx) / (W * 0.3), (y - hy * 0.6) / (hy * 1.05)));
      for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) p.put(x, y, tone(leaf, clamp01(0.1 + lit(x, y) * 0.72 + (fbm(x * 0.06, y * 0.08, 5) - 0.5) * 0.5), x, y, 0.6));
      // Behind the trees stands the Old Chateau.
      const hx = cx + 3 * K, hb = base - 3 * K, far = inks('#3c6c68', '#4c7e76', '#5e9084'), part = (x, w, h, r) => { for (let k = 0; k < h * K; k++) for (let i = Math.floor(-w * K); i < w * K; i++) p.put(hx + x * K + i, hb - k, far[i < 0 ? 1 : 0]); for (let k = 0; k < r * K; k++) { const q = (w + 2) * K * (1 - k / (r * K)); for (let i = Math.floor(-q); i < q; i++) p.put(hx + x * K + i, hb - h * K - k, far[i < 0 ? 2 : 1]); } };
      part(0, 19, 20, 10); part(-20, 7, 27, 13); part(20, 7, 27, 13); for (const [x, y] of [[-20, 20], [20, 20], [-10, 12], [0, 12], [10, 12]]) p.rect(hx + x * K - K, hb - y * K - 2 * K, 2 * K, 4 * K, ink('#a8c8a0')); p.rect(hx - 2 * K, hb - 7 * K, 4 * K, 7 * K, ink('#345c5c'));
      for (let n = 0; n < 3; n++) for (let i = 0; i < 13 - n * 2; i++) {
        const x = W * (i + 0.5 + (hash(i, n, 17) - 0.5) * 0.7) / (13 - n * 2); if (Math.abs(x - cx) < (30 + n * 16) * K) continue;
        paintTrunk(p, x, base + n * 3 * K, (2.4 + n * 3 + roll(0, 1.6)) * K, n === 0 ? inks('#1f4c48', '#2e6454', '#4c8464', '#7ca47c') : bark, n ? moss : null, 12310 + i + n * 20, 0.28 + lit(x, hy * 0.5) * 0.36);
      }
      const tops = Math.round(W / 32), low = Math.round(W / 19); // as dense on a phone as on a computer
      for (let n = 0; n < 2; n++) for (let i = 0; i < tops; i++) { const x = W * (i + roll(0, 1)) / tops, side = Math.abs(x - cx) / (W * 0.5); paintLeaves(p, x, hy * (side * 0.26 - 0.02 - n * 0.05), 26 * K, 12 * K, leaf.slice(0, n ? 5 : 6), 12340 + i + n * 20, 0.36); }
      for (let i = 0; i < low; i++) { const x = W * (i + 0.5) / low + roll(-3, 3); if (Math.abs(x - cx) > 26 * K) paintLeaves(p, x, base - 3 * K, 14 * K, 7 * K, leaf.slice(0, 6), 12380 + i, 0.5); }
      const road = roadAt(W, H, hy, K, 0.465, 0.06, 0.11), grass = inks('#12443c', '#1c5c46', '#307a50', '#549a5c', '#86bc70', '#bcdc94'), soil = inks('#38343a', '#544a48', '#74665a', '#988870', '#bcae8c');
      paintGround(p, base, cx, 165 * K, (x, y, X, Z, d) => {
        const [c, half] = road(y), l = c - half + roadEdge(y, hy, 1), r = c + half + roadEdge(y, hy, 2), g = clamp01(1.05 - inOval(x, y, cx, hy + 20 * K, W * 0.34, 62 * K)) * 0.34;
        if (x > l && x < r) return tone(soil, clamp01((x - l < 1.2 ? 0 : 0.28) + g + (fbm(X * 3.2, Z * 3.2, 6) - 0.5) * 0.5), x, y, 0.5);
        return tone(grass, clamp01(0.2 + g + (fbm(X * 2.2, Z * 1.7, 2) - 0.5) * 0.8 + (d > 10 && hash(x, y >> 1, 12) > 0.93 ? 0.16 : 0)), x, y, 0.5);
      });
      // The Moss Rock glows softly.
      const rx = W * (H > W ? 0.2 : 0.27), ry = hy + (H > W ? 34 : 24) * K; paintShade(p, rx, ry + 4 * K, 27 * K, 6 * K, leaf[0], 0.6); paintRock(p, rx, ry, 22 * K, 21 * K, inks('#1c2c34', '#2c4448', '#44645c', '#648874', '#90b08c', '#c4d8b0'), 12391, 0.3, -0.9);
      for (let y = Math.floor(ry - 24 * K); y < ry + 12 * K; y++) for (let x = Math.floor(rx - 24 * K); x < rx + 24 * K; x++) { const u = (x - rx) / (22 * K), v = (y - ry) / (21 * K); if (Math.hypot(u, v) < 0.84 && v < 0.5 && v < -0.06 + (noise(x * 0.16, y * 0.1, 17) - 0.5) * 1.5) p.put(x, y, tone(inks('#1f6044', '#348450', '#62ac5c', '#a0d478', '#dcf4a4'), clamp01(0.5 - v * 0.44 - u * 0.1 + (hash(x, y >> 1, 5) - 0.5) * 0.4))); }
      for (const [x, y, w, n] of [[0.1, 14, 11, 1], [0.7, 9, 9, 2], [0.96, 26, 14, 3], [-0.01, 34, 16, 4]]) { const X = W * x, Y = hy + y * K; paintShade(p, X, Y, w * 2.1 * K, 3 * K, leaf[0], 0.55); paintTrunk(p, X, Y, w * K, bark, moss, 12400 + n, 0.36); }
      plantMeadow(p, s, (x, y, m) => onRoad(road)(x, y, m) || inOval(x, y, rx, ry, 26 * K, 12 * K) < 1, grass.slice(0, 5), [inks('#8c70c8', '#c8a8f4', '#fff0c0')], 155, 0.01);
      for (const [ax, bx, w, k] of [[-14, -60, 12, 0.24], [10, -6, 15, 0.26], [44, 46, 11, 0.2]]) paintBeam(p, cx + ax * K + 16 * K, 0, w * 0.45 * K, cx + bx * K, hy + 34 * K, w * K, ink('#dcf8d0'), k);
      const tall = [], pal = inks('#0e3a38', '#185446', '#2a7252', '#4a9460', '#7cb876'); grassPatch(tall, W * 0.12, H * 0.7, W * 0.1, 8 * K, 7 * K, hy, K, roll, W); grassPatch(tall, W * 0.74, H * 0.84, W * 0.12, 8 * K, 7 * K, hy, K, roll, W);
      return [p.canvas(), swaying(tall, pal, K, 44), glowing([[rx, ry - 6 * K, Math.round(34 * K), ink('#a8f09c'), 0.34]], 0.6), misting(W, hy - 2 * K, Math.round(22 * K), '#c8ecd8', 0.34, 123, 2.4), floating(34, W * 0.06, hy * 0.3, W * 0.88, H * 0.6, ['#e4f4a0', '#b8f0c0'], 0.035, 123), falling(5, W, H, ['#7cb876', '#4a9460'], -5, 7, 18)];
    },
    pad(px, side) { grassPad(px, side, inks('#1c5c46', '#307a50', '#549a5c', '#7cb46c', '#a8d084', '#d0e8a4'), inks('#08262c', '#12443c', '#1c5c46', '#549a5c', '#86bc70'), inks('#2c2a34', '#443c42', '#605250', '#847064')); },
  },

  // ---------- Wayward Cave: a dark maze below the Cycling Road ----------
  waywardcave: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(12501), cx = Math.round(W * 0.47), f = 165 * K;
      const wall = inks('#0e0c12', '#1c1719', '#332823', '#52402f', '#7a6040', '#a88858', '#d8b87c'), stone = inks('#120f13', '#231d1e', '#3e322b', '#5e4c3a', '#86704e', '#b49a6c', '#e0cc98');
      const lamps = [[cx - 62 * K, hy * 0.5], [cx + 66 * K, hy * 0.46], [cx - 168 * K, hy * 0.62], [cx + 172 * K, hy * 0.6]].filter(([x]) => x > -10 && x < W + 10);
      const lit = (x, y) => { let v = 0; for (const [a, b] of lamps) v = Math.max(v, 1 - Math.hypot((x - a) / (74 * K), (y - b) / (62 * K))); return v; };
      paintRockWall(p, 0, hy + 5, 17 * K, wall, 151, (x, y) => 0.08 + lit(x, y) * 0.66);
      // Passages in every direction, and one higher up with a ladder.
      for (const [d, w, h] of [[0, 17, 34], [-112, 13, 25], [114, 13, 26]]) { paintGlow(p, cx + d * K, hy - h * 0.4 * K, w * 1.8 * K, h * K, wall[0], 0.5); paintTunnel(p, cx + d * K, hy + 5, w * K, h * K, inks('#040306', '#0a080b', '#141013'), wall[2]); }
      const ux = Math.round(cx - 150 * K), uy = Math.round(hy * 0.46); if (ux > 12 * K) { paintTunnel(p, ux, uy, 11 * K, 18 * K, inks('#040306', '#0a080b', '#141013'), wall[3]); for (let i = Math.floor(-15 * K); i < 15 * K; i++) for (let k = 0; k < 3 * K; k++) p.put(ux + i, uy + k, tone(wall, clamp01(0.66 - k / K * 0.14 + (hash(i >> 1, 3) - 0.5) * 0.2))); for (let y = uy + 1; y < hy + 6 * K; y++) { p.put(ux - 4 * K, y, ink('#b08850')); p.put(ux - 4 * K + 1, y, ink('#6c4c2c')); p.put(ux + 4 * K, y, ink('#b08850')); p.put(ux + 4 * K + 1, y, ink('#6c4c2c')); if ((y - uy) % Math.round(4 * K) < 1.5) p.rect(ux - 4 * K, y, 8 * K, 1, ink('#d8b070')); } }
      paintCaveFloor(p, hy + 3, cx, f, stone, 152, (x, y) => 0.2 + clamp01(1.05 - inOval(x, y, cx - 10 * K, hy + 26 * K, W * 0.4, 84 * K)) * 0.44);
      // A ditch to jump over, with planks across it.
      for (let x = 0; x < W; x++) { const a = (x - cx) / K; if (Math.abs(a) < 20) continue; const y0 = hy + 12 * K + (noise(x * 0.06, 2, 15) - 0.5) * 5 * K, h = (5 + Math.min(1, (Math.abs(a) - 20) / 20) * 4) * K; for (let k = 0; k < h; k++) p.put(x, y0 + k, k < 1 ? wall[4] : tone(wall, clamp01(0.3 - k / h * 0.34 + (hash(x >> 1, k >> 1, 6) - 0.5) * 0.1))); p.put(x, y0 + h, stone[5]); }
      // Stalactites and stalagmites.
      for (let i = 0; i < 16; i++) { const x = W * (i + roll(0, 1)) / 16; paintSpike(p, x, 0, roll(4, 9) * K, roll(12, 34) * K * (0.6 + Math.abs(x - cx) / W), wall, x < cx ? 1 : -1, 0.08 + lit(x, 10) * 0.3); }
      for (const [x, y, w, h] of [[0.2, 8, 6, 22], [0.235, 10, 4, 13], [0.72, 7, 6, 20], [0.06, 30, 10, 40], [0.97, 34, 11, 46]]) { paintShade(p, W * x, hy + y * K, w * 1.5 * K, w * 0.4 * K, stone[0], 0.6); paintSpike(p, W * x, hy + y * K, w * K, h * K, stone, x < 0.47 ? 1 : -1, 0.24, true); }
      for (const [x, y, r, n] of [[0.35, 7, 6, 1], [0.6, 6, 6, 2], [0.13, 46, 9, 3], [0.91, 66, 11, 4], [0.33, 52, 5, 5], [0.62, 74, 6, 6]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, wall[0], 0.55); paintRock(p, X, Y, r * K, r * 0.85 * K, stone, 12510 + n, X < cx ? 0.5 : -0.5, -0.7); }
      // Torches on the wall, and eyes that look out of the dark passages.
      const torches = lamps.map(([x, y]) => { x = Math.round(x); y = Math.round(y); for (let k = 0; k < 11 * K; k++) p.rect(x - K, y + k, 2 * K, 1, tone(inks('#3a2418', '#6c4628', '#a87440'), 0.7 - k / (16 * K))); p.rect(x - 2.4 * K, y, 5 * K, 2 * K, wall[5]); return [x, y - 1, Math.round(3 * K)]; });
      const eyes = (ctx, t) => [[-112, -8, 0], [114, -9, 2.6], [1, -13, 4.4]].forEach(([d, y, at]) => { const u = (t * 0.5 + at) % 7; if (u > 4.4 || (u > 2 && u < 2.1)) return; ctx.fillStyle = '#ffd860'; const X = Math.round(cx + d * K), Y = Math.round(hy + y * K); ctx.fillRect(X - 3, Y, 2, 1); ctx.fillRect(X + 2, Y, 2, 1); });
      return [p.canvas(), flames(torches, ['#fff6c0', '#ffd860', '#ff9a30', '#d84818']), glowing(torches.map(([x, y]) => [x, y - 3 * K, Math.round(46 * K), ink('#ffb050'), 0.42]), 1.8), eyes, floating(20, W * 0.1, hy * 0.2, W * 0.8, hy, ['#ffd860', '#d8b87c'], 0.04, 125)];
    },
    pad(px) { stonePad(px, inks('#120f13', '#231d1e', '#3e322b', '#5e4c3a', '#86704e', '#b49a6c', '#e0cc98')); },
  },

  // ---------- Route 209: the Lost Tower in the fog ----------
  route209: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(12601), cx = Math.round(W * 0.47);
      paintSky(sky, hy + 3, inks('#7c94b4', '#90a6c2', '#a6bacf', '#bcccd9', '#d2dce0', '#e6e6e0'));
      paintHills(p, hy + 3, (x) => hy - 12 * K - noise(x * 0.012, 3, 5) * 24 * K, inks('#94a8b8', '#a6b8c2', '#bccacc', '#d2dcd6'), 161, 0.26);
      paintForest(p, hy + 3, 6 * K, 3, inks('#3c6c64', '#4e8070', '#6a9a7c', '#8eb48c', '#b4cca4'), 12602, (x) => 5 * K * noise(x * 0.025, 4));
      // The tower of five floors, each a little smaller.
      const tx = Math.round(W * 0.25), stone = inks('#3c4050', '#565c6c', '#767e8c', '#98a2aa', '#bcc4c4', '#dce0d8'), roof = inks('#3a3454', '#524c70', '#70698e', '#9890ac');
      let ty = Math.round(hy + 7 * K); paintShade(p, tx + 4 * K, ty, 26 * K, 3.4 * K, BLADES[0], 0.5);
      for (let n = 0; n < 5; n++) { const w = (17 - n * 2.3) * K, h = (12.5 - n * 0.9) * K; for (let k = 0; k < h; k++) for (let i = Math.floor(-w); i < w; i++) { const [id, m] = brick(i + 90, k + n * 40, Math.round(5 * K), Math.round(3 * K), 5), win = Math.abs(Math.abs(i) - w * 0.5) < 1.7 * K && k > h * 0.3 && k < h * 0.75; p.put(tx + i, ty - k, win ? (k > h * 0.68 ? stone[0] : ink(n % 2 ? '#f8dc8c' : '#2c3044')) : tone(stone, clamp01(0.6 - (i / w) * 0.26 + (id - 0.5) * 0.12 - (m === 0 ? 0.16 : 0)))); } ty -= Math.round(h); const e = Math.round(4 * K); for (let k = 0; k < e; k++) { const q = w + 3.4 * K - k * 1.1; for (let i = Math.floor(-q); i < q; i++) p.put(tx + i, ty - k, tone(roof, k < 1 ? 0 : clamp01(0.7 - (i / q) * 0.3))); } ty -= e - 1; }
      for (let k = 0; k < 11 * K; k++) { const q = 6.4 * K * (1 - k / (11 * K)); for (let i = Math.floor(-q); i <= q; i++) p.put(tx + i, ty - k, tone(roof, clamp01(0.7 - (i / (q + 1)) * 0.4))); } p.rect(tx - 3 * K, hy + 7 * K - 7 * K, 6 * K, 7.5 * K, ink('#20222e'));
      const road = roadAt(W, H, hy, K, 0.5, 0.06, 0.12), grass = inks('#46906c', '#5aa474', '#74b880', '#94cc8e', '#bce0a8');
      paintMeadow(p, s, road, grass, inks('#8c8468', '#aaa082', '#c6bc9c', '#dcd4b6', '#eee8d0'), 163);
      // A river with a bridge of planks.
      const ry = (x) => hy + 21 * K + Math.sin(x * 0.014 / K + 1) * 3 * K, rh = 9 * K, water = inks('#2a5c84', '#3c789c', '#5896b4', '#80b4c8', '#acd0d8', '#dceef0');
      for (let x = 0; x < W; x++) { const y = ry(x); for (let k = -2; k < rh + 3; k++) p.put(x, y + k, k < 0 || k > rh ? tone(inks('#6c6448', '#948a64', '#bcb084'), 0.5 + hash(x, k, 3) * 0.4) : k < 1.5 ? water[0] : tone(water, clamp01(0.56 + (noise(x * 0.07, k * 0.6, 5) - 0.5) * 0.7), x, k, 0.4)); }
      const [bc, bh] = road(hy + 25 * K), bw = bh + 5 * K, wood = inks('#4a3628', '#6e5238', '#967248', '#bc9460', '#dcb880'); for (let y = Math.round(ry(bc) - 4 * K); y < ry(bc) + rh + 5 * K; y++) { const u = (y - ry(bc) + 4 * K) / (rh + 9 * K), w = bw + u * 3 * K; for (let i = Math.floor(-w); i < w; i++) p.put(bc + i, y, Math.round(u * 18) % 3 === 0 ? wood[1] : tone(wood, clamp01(0.7 + (noise(i * 0.1, Math.floor(u * 6) * 7, 5) - 0.5) * 0.5))); for (const q of [-1, 1]) for (let k = 0; k < 5 * K; k++) if (k > 3.6 * K || Math.round(u * 18) % 6 === 0) p.put(bc + q * w, y - k, wood[k > 3.6 * K ? 4 : 2]); }
      // The Hallowed Tower: a small stack of stones at the side of the road.
      const hx = W * (H > W ? 0.16 : 0.35), h0 = hy + 46 * K; paintShade(p, hx, h0 + 2 * K, 15 * K, 3.6 * K, BLADES[0], 0.55); for (const [y, r, n] of [[0, 12, 1], [-10, 10, 2], [-19, 8, 3], [-26, 5.6, 4]]) paintRock(p, hx + (n % 2) * K, h0 + y * K, r * K, r * 0.72 * K, stone, 12610 + n); p.rect(hx - 2 * K, h0 - 10 * K, 4 * K, 4 * K, ink('#1c1a28'));
      for (const [x, y, h, n] of [[0.72, 8, 40, 1], [0.86, 9, 48, 2], [0.1, 9, 46, 3], [0.98, 13, 62, 4], [-0.01, 15, 66, 5]]) { paintShade(p, W * x + 3, hy + y * K, h * 0.42 * K, 3 * K, BLADES[0], 0.42); paintTree(p, W * x, hy + y * K, h * K, inks('#1f4e4a', '#2f6858', '#488466', '#6ca478', '#98c28c', '#c4dca8'), inks('#3a3230', '#544640', '#705e50', '#90795e'), 12620 + n); }
      const taken = (x, y, m) => onRoad(road)(x, y, m) || (y > ry(x) - 5 * K && y < ry(x) + rh + 7 * K) || inOval(x, y, hx, h0 - 6 * K, 15 * K, 18 * K) < 1;
      plantMeadow(p, s, taken, inks('#2c6c50', '#40845c', '#5ca06c', '#88c088', '#b8dca0'), [inks('#8c98c8', '#d0d8f4', '#ffffff')], 165, 0.008);
      const tall = [], pal = inks('#2c6c50', '#40845c', '#5ca06c', '#88c088', '#b8dca0'); grassPatch(tall, W * 0.1, H * 0.7, W * 0.1, 8 * K, 7 * K, hy, K, roll, W); grassPatch(tall, W * 0.84, H * 0.84, W * 0.12, 8 * K, 7 * K, hy, K, roll, W);
      return [sky.canvas(), cloudBank(W, hy, 6, [0.2, 0.4], 70 * K, inks('#a4b4c8', '#b8c6d4', '#ccd6de', '#dee4e6', '#eceeea'), 12630, 1.8), p.canvas(), glinting([[W * 0.12, hy + 25 * K, 8 * K], [W * 0.66, hy + 23 * K, 8 * K], [W * 0.9, hy + 26 * K, 9 * K]], ['#ffffff']), swaying(tall, pal, K, 45), glowing([[hx, h0 - 8 * K, Math.round(17 * K), ink('#b090f0'), 0.34]], 0.9), misting(W, hy - 12 * K, Math.round(30 * K), '#eef2f4', 0.58, 126, 3), misting(W, hy + 34 * K, Math.round(34 * K), '#eef4f4', 0.34, 127, 5)];
    },
    pad(px, side) { grassPad(px, side, inks('#46906c', '#5aa474', '#74b880', '#94cc8e', '#b4dc9e', '#d4ecbc'), inks('#2c6c50', '#40845c', '#5ca06c', '#88c088', '#b8dca0'), EARTH); },
  },

  // ---------- Old Chateau: the dining hall where nobody eats ----------
  oldchateau: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), front = new Pix(W, H), cx = Math.round(W * 0.47), f = 165 * K, base = Math.round(hy + 4 * K);
      const paper = inks('#14141f', '#20212f', '#303242', '#454a59', '#606a74', '#84928f'), wood = inks('#120d12', '#231820', '#3a2830', '#563c3e', '#785650', '#a07c66', '#c8a888'), moon = inks('#2c3c68', '#446094', '#6c90c0', '#a4c4e0', '#dcecf8'), red = inks('#240c18', '#441424', '#6c2034', '#943c48', '#bc6c68');
      const wins = [-150, -76, 76, 150].map((d) => Math.round(cx + d * K * Math.min(1, W / (380 * K) + 0.05)));
      const lit = (x, y) => clamp01(Math.max(...wins.map((w) => 1 - Math.hypot((x - w) / (44 * K), (y - hy * 0.48) / (hy * 0.8)))));
      for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) { const u = ((x - cx) / (11 * K) % 1 + 1) % 1, torn = noise(x * 0.05, y * 0.07, 17) > 0.74, mark = Math.hypot(u - 0.5, ((y / (11 * K)) % 1) - 0.5) < 0.17; p.put(x, y, tone(paper, clamp01(0.18 + lit(x, y) * 0.34 + (Math.abs(u - 0.5) > 0.44 ? -0.08 : 0) + (mark ? 0.1 : 0) + (torn ? -0.14 : 0) + (fbm(x * 0.04, y * 0.06, 6) - 0.5) * 0.3), x, y, 0.4)); }
      for (let x = 0; x < W; x++) for (let k = 0; k < 24 * K; k++) { const u = ((x - cx) / (19 * K) % 1 + 1) % 1, v = k / (24 * K), edge = Math.abs(u - 0.5) > 0.36 || v < 0.2 || v > 0.8; p.put(x, base - 1 - k, k > 22 * K ? wood[4] : tone(wood, clamp01(0.24 + lit(x, base - k) * 0.24 + (edge ? 0.12 : 0) - (Math.abs(Math.abs(u - 0.5) - 0.36) < 0.03 ? 0.2 : 0) - (k < 3 * K ? 0.1 : 0)))); }
      for (let x = 0; x < W; x++) for (let k = 0; k < 6 * K; k++) p.put(x, k, tone(wood, clamp01(0.5 - k / (6 * K) * 0.4)));
      // Tall windows; the moon shines in, one pane is broken.
      for (const [n, x] of wins.entries()) { const w = 13 * K, t = Math.round(hy * 0.16), b = Math.round(hy * 0.74); for (let y = t; y < b; y++) for (let i = Math.floor(-w); i <= w; i++) { const o = t + w - y, q = o > 0 ? Math.hypot(i, o) : Math.abs(i); if (q > w) continue; const bar = q > w - 1.8 * K || Math.abs(i) < K || Math.abs((y - t) % Math.round(13 * K)) < 1.4; const hole = n === 1 && Math.hypot(i - 5 * K, y - hy * 0.5) < (5 + noise(Math.atan2(y - hy * 0.5, i - 5 * K) * 3, 2, 4) * 5) * K; p.put(x + i, y, bar ? wood[q > w - 1.8 * K ? 3 : 2] : hole ? ink('#1a2444') : tone(moon, clamp01(0.62 - (y - t) / (b - t) * 0.4 + (noise(i * 0.08 + n * 9, y * 0.1, 5) - 0.5) * 0.5), i & 3, y & 3, 0.5)); } for (const q of [-1, 1]) for (let y = t - 4 * K; y < b + 8 * K; y++) { const e = w * (1.02 + Math.abs(Math.sin((y - t) / (b - t) * 2.8)) * -0.24); for (let i = 0; i < 9 * K; i++) { if (y > b + (noise(i * 0.3, n * 7 + q, 5) * 13 - 6) * K) continue; p.put(x + q * (e + i), y, tone(red, clamp01(0.5 + Math.sin(i * 1.1 / K) * 0.28 - (y - t) / (b - t) * 0.1))); } } p.rect(x - 24 * K, t - 5 * K, 48 * K, 2 * K, ink('#a08448')); }
      // Paintings whose eyes follow you, around a cold fireplace.
      const gold = inks('#4c3818', '#806028', '#b89040', '#e8cc78'), eyes = []; for (const d of [-113, 113]) { const x = Math.round(cx + d * K * Math.min(1, W / (380 * K) + 0.05)), y = Math.round(hy * 0.42), w = 10 * K, h = 13 * K; for (let j = Math.floor(-h); j < h; j++) for (let i = Math.floor(-w); i < w; i++) { const e = Math.min(w - Math.abs(i), h - Math.abs(j)), face = Math.hypot(i / (4.6 * K), (j + 2 * K) / (5.6 * K)) < 1, body = j > 4 * K && Math.abs(i) < 7.6 * K; p.put(x + i, y + j, e < 2.2 * K ? tone(gold, clamp01(0.6 - (i + j) / (40 * K) - (e < 1 ? 0.3 : 0))) : face ? tone(inks('#5c4c54', '#84706c', '#a89484'), clamp01(0.6 - i / (9 * K))) : body ? wood[1] : tone(red, 0.24 + (hash(i >> 1, j >> 1, 5) - 0.5) * 0.2)); } eyes.push([x, y - 2.6 * K]); }
      const w0 = 23 * K, h0 = 33 * K; for (let k = 0; k < h0; k++) for (let i = Math.floor(-w0); i < w0; i++) { const inn = Math.abs(i) < 14 * K && k < 21 * K - Math.abs(i) * 0.2, [id, m] = brick(i + 90, k, Math.round(8 * K), Math.round(4 * K), 6); p.put(cx + i, base - k, k > h0 - 4 * K ? tone(wood, 0.84) : inn ? tone(inks('#06060a', '#100e14', '#1c1820'), 1 - k / (21 * K)) : tone(inks('#26242e', '#3a3843', '#545260', '#747280'), clamp01(0.5 + (id - 0.5) * 0.3 - (m === 0 ? 0.3 : 0) - (i / w0) * 0.1))); }
      for (let i = Math.floor(-27 * K); i < 27 * K; i++) for (let k = 0; k < 3 * K; k++) p.put(cx + i, base - h0 - k, tone(wood, k > 2 * K ? 1 : 0.6)); for (const i of [-8, -2, 4]) for (let k = 0; k < 10 * K; k++) p.rect(cx + i * K + k * 0.5 - 1, base - 2 * K - (i < 0 ? 0 : 2 * K) + (k & 1), 2, 2 * K, wood[2]);
      // The floor: old boards, a worn carpet, moonlight in the shape of the windows.
      paintGround(p, base, cx, f, (x, y, X, Z, d) => {
        const a = Math.abs(X), plank = Math.floor(X / 0.2), cut = ((Z * 0.8 + hash(plank, 7) * 2) % 1), seam = 0.2 * d > 3 && joint(X, 0.2, 1 / d);
        let g = 0; for (const w of wins) { const wx = (w - cx) / (110 * K), u = (X - wx * 2.3 - (Z - 2.4) * 0.12) / 0.5, v = (Z - 2.7) / 1.25; if (Math.abs(u) < 1 && Math.abs(v) < 1 && Math.abs(u) > 0.1 && Math.abs(Math.abs(v) - 0.4) > 0.05) g = 0.3; }
        if (a < 0.62 && noise(X * 6, Z * 6, 5) < 0.86) return a > 0.55 ? gold[1] : a > 0.5 ? red[1] : tone(red, clamp01(0.3 + g + (noise(X * 9, Z * 9, 4) - 0.5) * 0.4 + ((Math.floor(X * 5 + 50) + Math.floor(Z * 5)) & 1 ? 0.07 : 0)), x, y, 0.4);
        return tone(wood, clamp01(0.3 + g * 0.9 + (hash(plank, Math.floor(Z * 0.8 + hash(plank, 7) * 2), 3) - 0.5) * 0.18 + (noise(X * 14, Z * 1.6, 5) - 0.5) * 0.3 - (seam || (cut < 0.02 && d > 20) ? 0.2 : 0) - (hash(plank, Math.floor(Z * 2), 9) > 0.985 && d > 20 ? 0.3 : 0)), x, y, 0.4);
      });
      // The long table with its candles, chairs around it, and webs in the corners.
      const tx = Math.round(W * (H > W ? 0.2 : 0.235)), ty = Math.round(hy + 33 * K), tw = 50 * K, leg = 15 * K; paintShade(p, tx, ty + K, tw * 1.05, 5 * K, wood[0], 0.6);
      const chair = (x, y, z) => { for (let k = 0; k < 24 * z * K; k++) for (let i = Math.floor(-4 * z * K); i <= 4 * z * K; i++) if (Math.abs(i) > 2.8 * z * K || (k > 9 * z * K && k < 11.5 * z * K) || (k > 20 * z * K && Math.abs(i) < 4 * z * K) || (k > 11 * z * K && Math.abs(i) < 0.8 * z * K)) p.put(x + i, y - k, tone(wood, clamp01(0.5 - i / (12 * z * K)))); }; for (const d of [-31, -3, 26]) chair(tx + d * K, ty - 6 * K, 0.95);
      for (let i = Math.floor(-tw); i < tw; i++) { for (let j = 0; j < 8 * K; j++) { const sl = (8 * K - j) * 0.7; if (Math.abs(i) < tw - sl) p.put(tx + i, ty - leg - 8 * K + j, tone(inks('#58545e', '#84808a', '#b0aeb4', '#d8d8dc'), clamp01(0.62 - (i / tw) * 0.14 + (Math.abs(i) < tw * 0.94 - sl && j > 1.6 * K && j < 6 * K ? 0 : 0.14) + (noise(i * 0.12, j * 0.4, 7) - 0.5) * 0.3))); } for (let k = 0; k < (5 + Math.abs(Math.sin(i * 0.13 / K)) * 3) * K; k++) p.put(tx + i, ty - leg + k, tone(inks('#58545e', '#84808a', '#b0aeb4'), clamp01(0.55 + Math.sin(i * 0.5 / K) * 0.26 - k / (18 * K)))); } for (const q of [-0.86, 0.82]) for (let k = 0; k < leg - 6 * K; k++) p.rect(tx + q * tw, ty - k, 3 * K, 1, wood[2]);
      const wicks = [-30, 0, 30].map((d) => { const x = Math.round(tx + d * K), y = Math.round(ty - leg - 4 * K); p.rect(x - 3 * K, y, 6 * K, K, gold[3]); p.rect(x - K, y - 7 * K, 2 * K, 7 * K, ink('#e8e0cc')); p.rect(x + 1, y - 7 * K, 1, 7 * K, ink('#a89c90')); return [x, Math.round(y - 7 * K), Math.max(1, Math.round(1.6 * K))]; });
      for (const d of [-16, 15]) for (let j = -2; j <= 1; j++) p.rect(tx + d * K - 5 * K + Math.abs(j) * 2, ty - leg - 4 * K + j, 10 * K - Math.abs(j) * 4, 1, j < 0 ? ink('#e4ecf0') : ink('#8890a0'));
      for (const q of [-1, 1]) paintWeb(front, q < 0 ? 0 : W, 0, 44 * K, 34 * K, 11, ink('#8c94a4'), 12650 + q);
      // An old lamp of iron hangs from the ceiling.
      const ly = Math.round(hy * 0.2); front.rect(cx, 0, 1, ly, paper[4]); for (let i = Math.floor(-22 * K); i <= 22 * K; i++) { const y = ly + Math.sqrt(1 - (i / (22.1 * K)) ** 2) * 6 * K; front.rect(cx + i, y, 1, 2, gold[1]); } for (const i of [-20, -10, 0, 10, 20]) { const y = ly + Math.sqrt(1 - (i / 22.1) ** 2) * 6 * K; front.rect(cx + i * K - 1, y - 5 * K, 2, 5 * K, ink('#b8b0a4')); front.line(cx, ly - 6 * K, cx + i * K, y, gold[0]); }
      const look = (ctx, t) => { const a = Math.round(Math.sin(t * 0.4) * 1.3), on = (t % 9) < 6; if (!on) return; ctx.fillStyle = '#ff5040'; for (const [x, y] of eyes) { ctx.fillRect(Math.round(x - 2 * K) + a, Math.round(y), 1, 1); ctx.fillRect(Math.round(x + 2 * K) + a, Math.round(y), 1, 1); } };
      return [p.canvas(), look, flames(wicks, ['#ffffff', '#d8e8ff', '#8cb0ff', '#6070e0']), glowing(wicks.map(([x, y]) => [x, y - 2, Math.round(20 * K), ink('#8cb0ff'), 0.5]), 1.6), front.canvas(), misting(W, H * 0.62, Math.round(36 * K), '#a8b4d8', 0.24, 128, 3), floating(30, W * 0.08, hy * 0.2, W * 0.84, H * 0.5, ['#dcecf8', '#a4c4e0'], 0.022, 128)];
    },
    pad(px) {
      const wood = inks('#231820', '#3a2830', '#563c3e', '#785650', '#a07c66', '#c8a888'), red = inks('#240c18', '#441424', '#6c2034', '#943c48', '#bc6c68'), gold = inks('#4c3818', '#806028', '#b89040', '#e8cc78');
      rimPad(px, gold, (u, v, r, x, y) => { if (r > 0.8) return tone(red, clamp01(0.5 - (u + v) * 0.16), x, y, 0.3); if (r > 0.77) return gold[2]; const a = Math.atan2(v, u), leaf = Math.abs(Math.sin(a * 4)) * 0.3 + 0.24; return Math.abs(r - leaf) < 0.04 || r < 0.1 ? gold[2] : tone(red, clamp01((r < leaf ? 0.56 : 0.32) + (fbm(x * 0.2, y * 0.5, 3) - 0.5) * 0.4), x, y, 0.4); }, (u, k, x) => tone(wood, clamp01(0.44 - k * 0.3 - u * 0.16 - (x % 11 < 1 ? 0.2 : 0))), { shadow: 0.5 });
    },
  },

  // ---------- Trophy Garden: behind the Pokémon Mansion ----------
  trophygarden: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(12801), cx = Math.round(W * 0.47);
      paintSky(sky, hy + 3, inks('#3494e4', '#54aeee', '#7cc6f4', '#a8dcf8', '#d2eefa', '#fbf6ea'));
      paintForest(p, hy + 3, 7 * K, 3, inks('#1d6a48', '#2c8649', '#48a24e', '#74c05a', '#a6da70'), 12802, (x) => 6 * K * noise(x * 0.022, 4));
      // The mansion: a long front with a gable, tall windows and a balcony.
      const wall = inks('#a08878', '#ccb49c', '#ecdcc0', '#fff6e0'), roof = inks('#4c2438', '#783850', '#a45468', '#cc8088'), y0 = Math.round(hy + 4 * K), block = (x0, x1, h, rh) => {
        for (let k = 0; k < h; k++) for (let x = Math.round(x0); x < x1; x++) p.put(x, y0 - k, tone(wall, clamp01((k < 2 * K || k > h - 1.6 * K || Math.abs(k - h * 0.52) < 0.8 * K ? 0.95 : 0.66) - (x > x1 - 3 * K ? 0.35 : 0))));
        for (let k = 0; k < rh; k++) for (let x = Math.round(x0 - 3 * K + k * 0.7); x < x1 + 3 * K - k * 0.7; x++) p.put(x, y0 - h - k, k < 1 ? roof[0] : tone(roof, clamp01(0.5 + (k / rh) * 0.34 - (k % Math.round(3 * K) < 1 ? 0.24 : 0))));
        const n = Math.round((x1 - x0) / (13 * K)); for (let i = 0; i < n; i++) for (const v of [0.14, 0.62]) { const x = Math.round(x0 + ((i + 0.5) / n) * (x1 - x0)), w = Math.round(2.6 * K), y = Math.round(y0 - h * v), hh = Math.round(h * 0.25); p.rect(x - w - 1, y - hh - 1, w * 2 + 2, hh + 2, wall[0]); p.rect(x - w, y - hh, w * 2, hh, ink('#5c98cc')); p.line(x - w, y - 1, x + w - 1, y - hh, ink('#c0e4f8')); p.rect(x, y - hh, 1, hh, wall[3]); } };
      block(cx - 104 * K, cx + 104 * K, 27 * K, 10 * K); block(cx - 27 * K, cx + 27 * K, 33 * K, 4 * K);
      for (let k = 0; k < 16 * K; k++) { const q = 31 * K * (1 - k / (16.5 * K)); for (let i = Math.floor(-q); i < q; i++) p.put(cx + i, y0 - 36 * K - k, q - Math.abs(i) < 2 * K || k < 1.4 * K ? roof[2] : wall[2]); } paintBallSign(p, cx, y0 - 41 * K, 4 * K, roof[1], wall[3]);
      p.rect(cx - 6 * K, y0 - 15 * K, 12 * K, 15 * K, wall[0]); p.rect(cx - 5 * K, y0 - 14 * K, 10 * K, 14 * K, roof[0]); p.rect(cx, y0 - 14 * K, 1, 14 * K, roof[2]); for (const q of [-1, 1]) paintColumn(p, cx + q * 9 * K, y0 - 18 * K, y0, 1.8 * K, wall); for (let i = Math.floor(-12 * K); i < 12 * K; i++) p.rect(cx + i, y0 - 20 * K, 1, 2 * K, wall[3]);
      const hedge = inks('#124a34', '#1f6840', '#33884a', '#54a854', '#88cc68', '#bce88c'), lawn = inks('#48a452', '#62b85a', '#80cc66', '#a2de78', '#c8ee98');
      for (const q of [-1, 1]) { paintHedge(p, q < 0 ? -2 : cx + 20 * K, q < 0 ? cx - 20 * K : W + 2, hy + 7 * K, 8 * K, hedge, 171); }
      const road = (y) => { const t = Math.max(0, (y - hy) / (H - hy)); return [cx + W * 0.035 * t, 9 * K + t * W * 0.12]; };
      paintMeadow(p, s, road, lawn, inks('#a89070', '#c8b08c', '#e2ceac', '#f2e4c8', '#fdf6e4'), 173);
      paintHedge(p, -2, cx - 15 * K, hy + 9 * K, 9 * K, hedge, 172); paintHedge(p, cx + 15 * K, W + 2, hy + 9 * K, 9 * K, hedge, 174);
      // A round fountain where the path begins.
      const fy = Math.round(hy + 19 * K), stone = inks('#70788c', '#98a2b0', '#bcc4cc', '#dce2e2', '#f8faf4'), water = inks('#1f74ac', '#3494c8', '#5cb4dc', '#94d6ec', '#d8f4f8'); paintShade(p, cx + 2, fy + 3 * K, 29 * K, 7 * K, BLADES[0], 0.4);
      for (let j = Math.floor(-7 * K); j < 11 * K; j++) for (let i = Math.floor(-26 * K); i <= 26 * K; i++) { const q = Math.hypot(i / (26 * K), j / (7 * K)); if (q < 0.84) p.put(cx + i, fy + j, tone(water, clamp01(0.5 + (noise(i * 0.12, j * 0.5, 5) - 0.5) * 0.6), i & 3, j & 3, 0.4)); else if (q <= 1) p.put(cx + i, fy + j, tone(stone, clamp01(0.85 - i / (60 * K)))); else if (j > 0 && Math.abs(i) < 26 * K && j < 7 * K * Math.sqrt(1 - (i / (26 * K)) ** 2) + 3.4 * K) p.put(cx + i, fy + j, tone(stone, clamp01(0.42 - i / (70 * K)))); }
      paintColumn(p, cx, fy - 15 * K, fy + K, 2.4 * K, stone); for (let j = 0; j < 3 * K; j++) { const w = (10 - j * 1.6 / K) * K; for (let i = Math.floor(-w); i < w; i++) p.put(cx + i, fy - 15 * K + j, j < 1 ? water[3] : tone(stone, clamp01(0.7 - i / (26 * K)))); } const jet = (ctx, t) => { for (let i = 0; i < 40; i++) { const u = (hash(i, 1, 17) + t * 0.55) % 1, v = (hash(i, 2, 17) - 0.5) * 2; ctx.globalAlpha = 0.9 - u * 0.4; ctx.fillStyle = i % 3 ? '#ffffff' : '#94d6ec'; ctx.fillRect(Math.round(cx + v * u * 15 * K), Math.round(fy - 15 * K - (u * 2.4 - u * u * 3.2) * 21 * K), 1, 2); } ctx.globalAlpha = 1; };
      // Flower beds cut into shapes, in low hedges, and bushes cut like balls and cones.
      const petals = [inks('#c02c48', '#f4546c', '#ffe08a'), inks('#d88a18', '#ffc83c', '#fff6c0'), inks('#b84a9c', '#f48cd0', '#fff0a8'), inks('#c8d0e8', '#ffffff', '#ffd84a'), inks('#5a4cc0', '#9488f4', '#fff0a8')];
      const beds = (H > W ? [[0.17, 34, 46, 9], [0.1, 86, 52, 13], [0.94, 96, 44, 13]] : [[0.2, 30, 62, 8.5], [0.12, 62, 62, 11], [0.86, 78, 78, 12]]).map(([x, y, a, b]) => [W * x, hy + y * K, a * K, b * K]), bedAt = (x, y, m = 0) => Math.min(...beds.map(([a, b, rx, ry]) => inOval(x, y, a, b, rx + m, ry + m * 0.5)));
      beds.forEach(([a, b, rx, ry], n) => {
        paintShade(p, a + 2, b + 3 * K, rx * 1.04, ry * 1.1, BLADES[0], 0.4);
        for (let j = Math.floor(-ry - 3 * K); j < ry + 4 * K; j++) for (let i = Math.floor(-rx); i < rx; i++) { const q = Math.hypot(i / rx, j / ry), e = Math.hypot(i / rx, (j + 3 * K) / ry); if (e < 1 && e > 0.86) p.put(a + i, b + j, tone(hedge, clamp01(0.74 + (hash(i >> 1, j, 5) - 0.5) * 0.4))); else if (q < 1 && e >= 1) p.put(a + i, b + j, tone(hedge, clamp01(0.3 + (hash(i >> 1, j, 6) - 0.5) * 0.34))); else if (q < 1) p.put(a + i, b + j, tone(hedge, clamp01(0.2 + hash(i, j, 7) * 0.3))); }
        for (let y = b - ry * 0.86 - K, r = 0; y < b + ry * 0.56; r++) { const z = 1.5 + (y - hy) * 0.02; for (let x = a - rx; x < a + rx; x += z * 2.5) { const X = x + (r & 1) * z, q = Math.hypot((X - a) / rx, (y + 3 * K - b) / ry); if (q < 0.8) paintFlower(p, X, y + hash(Math.round(x), r) * 1.5, z, petals[(n * 2 + Math.floor(q * 3.6)) % 5], BLADES[2]); } y += 2.6 + (y - hy) * 0.03; }
      });
      const ball = (x, y, r) => { paintShade(p, x + 2, y, r * 1.1, r * 0.32, BLADES[0], 0.45); p.rect(x - 1, y - r * 0.5, 3, r * 0.5, BARK[1]); paintLeaves(p, x, y - r * 1.15, r, r * 0.92, hedge, Math.round(x), 0.3); }, cone = (x, y, h) => { paintShade(p, x + 2, y, h * 0.32, h * 0.1, BLADES[0], 0.45); for (let k = 0; k < h; k++) { const w = h * 0.28 * (1 - k / h) + 0.6; for (let i = Math.floor(-w); i <= w; i++) p.put(x + i, y - k, tone(hedge, clamp01(0.58 - (i / w) * 0.3 + (hash(i >> 1, k >> 1, 5) - 0.5) * 0.3))); } };
      for (const [x, y, r] of [[0.36, 12, 7], [0.585, 12, 7], [0.06, 14, 9], [0.74, 11, 8], [0.95, 14, 9]]) ball(W * x, hy + y * K, r * K); for (const [x, y, h] of [[0.3, 13, 28], [0.645, 13, 28], [0.135, 14, 32], [0.84, 13, 31], [0.02, 40, 42]]) cone(W * x, hy + y * K, h * K);
      plantMeadow(p, s, (x, y, m) => onRoad(road)(x, y, m) || bedAt(x, y, 7 * K) < 1, BLADES, null, 175, 0.004);
      const flies = (ctx, t) => { for (let i = 0; i < 5; i++) { const x = Math.round(W * (0.08 + hash(i, 1, 19) * 0.84) + Math.sin(t * 0.5 + i * 2) * 18), y = Math.round(hy + (16 + hash(i, 2, 19) * 50) * K + Math.sin(t * 1.1 + i) * 5), open = Math.sin(t * 7 + i) > 0; ctx.fillStyle = ['#ffffff', '#ffe86a', '#a8c8ff'][i % 3]; ctx.fillRect(x - 1, y - (open ? 1 : 0), 1, 2); ctx.fillRect(x + 1, y - (open ? 1 : 0), 1, 2); ctx.fillStyle = '#4a3a40'; ctx.fillRect(x, y, 1, 1); } };
      return [sky.canvas(), cloudBank(W, hy, 5, [0.2, 0.2], 56 * K, CLOUDS, 12830, 2.2), p.canvas(), jet, rippling([[cx - 12 * K, fy, 8 * K], [cx + 12 * K, fy + K, 8 * K]], '#ffffff', 0.6), flies, falling(9, W, H, ['#f48cd0', '#ffc83c', '#ffffff'], -8, 6, 19)];
    },
    pad(px, side) { grassPad(px, side, LAWN, BLADES, EARTH); },
  },

  // ---------- Great Marsh: boardwalks over deep mud ----------
  greatmarsh: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(12901), cx = Math.round(W * 0.47);
      paintSky(sky, hy + 3, inks('#6c9484', '#86aa92', '#a2bea0', '#c0d0b0', '#dce0c4', '#f0ead0'));
      paintHills(p, hy + 3, (x) => hy - 9 * K - noise(x * 0.012, 3, 5) * 18 * K, inks('#88a894', '#9cb8a0', '#b4c8b0', '#ccd8c0'), 181, 0.26);
      paintForest(p, hy + 3, 7 * K, 3, inks('#2c5444', '#3e6a4c', '#5a8656', '#82a468', '#acc486'), 12902, (x) => 7 * K * noise(x * 0.022, 4));
      // The lookout of the Safari Game in the distance.
      const wood = inks('#3a2c24', '#5c4632', '#846444', '#ac8858', '#d0ac78', '#ecd0a0'), lx = Math.round(W * 0.3), lb = Math.round(hy + 5 * K), lh = 42 * K;
      for (const q of [-8, 7]) { for (let k = 0; k < lh; k++) p.rect(lx + q * K * (1 - k / lh * 0.25), lb - k, Math.max(2, Math.round(1.6 * K)), 1, wood[q < 0 ? 3 : 2]); } for (let n = 0; n < 4; n++) { const a = lb - n * lh / 4, b = lb - (n + 1) * lh / 4; p.line(lx - 7 * K, a, lx + 7 * K, b, wood[1]); p.line(lx + 7 * K, a, lx - 7 * K, b, wood[2]); }
      p.rect(lx - 12 * K, lb - lh - 2 * K, 25 * K, 3 * K, wood[3]); p.rect(lx - 9 * K, lb - lh - 12 * K, 19 * K, 10 * K, wood[2]); p.rect(lx - 7 * K, lb - lh - 10 * K, 15 * K, 5 * K, ink('#28382c')); for (let k = 0; k < 8 * K; k++) { const q = 14 * K - k * 1.5; p.rect(lx - q, lb - lh - 12 * K - k, q * 2, 1, inks('#2c5c4c', '#40806a', '#68a688')[k < 1 ? 0 : k < 5 * K ? 1 : 2]); }
      const grass = inks('#4a7844', '#5e8e4c', '#78a658', '#98be6a', '#c0d68c'), mud = inks('#2c2c24', '#40402e', '#585638', '#747048', '#949060', '#b8b484', '#dcdcb4');
      const list = H > W ? [[0.08, 22, 50, 9], [0.98, 30, 60, 10], [0.04, 74, 44, 13], [0.94, 112, 60, 18]] : [[0.16, 20, 74, 8], [0.66, 15, 50, 5], [0.95, 26, 60, 9], [0.1, 62, 74, 13], [0.74, 82, 92, 14]];
      const ponds = list.map(([x, y, a, b]) => [W * x, hy + y * K, a * K, b * K]), near = pondAt(ponds, 182), known = new Float32Array(W * H).fill(-1), at = (x, y) => { const i = y * W + x; if (x < 0 || y < 0 || x >= W || y >= H || !Number.isInteger(i)) return near(x, y); return known[i] < 0 ? (known[i] = near(x, y)) : known[i]; }; // paintPonds asks for every spot three times
      const walk = (y) => { const t = Math.max(0, (y - hy) / (H - hy)); return [cx + W * (0.02 * Math.sin(t * 4) + 0.05 * t), 5 * K + t * W * 0.1]; };
      paintMeadow(p, s, () => [-999, 1], grass, mud, 183); paintPonds(p, ponds, at, mud.slice(1), mud.slice(0, 5));
      for (const [a, b, rx, ry] of ponds) { for (let i = 0; i < 14; i++) { const u = roll(0, 6.28), r = roll(0.3, 0.84), x = a + Math.cos(u) * rx * r, y = b + Math.sin(u) * ry * r, w = roll(2, 6) * K; for (let j = Math.floor(-w * 0.3); j <= w * 0.3; j++) for (let k = Math.floor(-w); k <= w; k++) if (Math.hypot(k / w, j / (w * 0.32)) < 1) p.put(x + k, y + j, tone(grass, 0.5 + (hash(k >> 1, j, 3) - 0.5) * 0.5)); } for (let i = 0; i < 30; i++) { const u = roll(2.9, 6.5), x = a + Math.cos(u) * rx * 1.05, y = b + Math.sin(u) * ry * 1.04, h = roll(7, 17) * K; paintTuft(p, x, y, h, 4, inks('#3c6040', '#547c48', '#749a54', '#a0bc6c', '#ccdc98'), i, roll(-1, 1)); if (i % 3 === 0) for (let k = 0; k < h * 1.1; k++) p.rect(x, y - k, k > h * 0.74 ? 2 : 1, 1, k > h * 0.74 ? wood[1] : grass[1]); } }
      // The boardwalk.
      for (let y = Math.round(hy + 4 * K); y < H; y++) { const [c, h] = walk(y), n = Math.floor(Math.log(y - hy) * 10), cut = Math.floor(Math.log(y + 1 - hy) * 10) !== n && y > hy + 12 * K; for (let x = Math.floor(c - h); x < c + h; x++) { const e = Math.min(x - c + h, c + h - x), loose = hash(n, 5, 18) > 0.86 && x > c + h * 0.4; if (loose) continue; p.put(x, y, cut ? wood[0] : e < 1.5 ? wood[1] : tone(wood, clamp01(0.62 + (hash(n, 3, 18) - 0.5) * 0.3 + (noise(x * 0.12, n * 7, 5) - 0.5) * 0.4))); } for (const q of [-1, 1]) { const X = c + q * h; p.tint(X + (q > 0 ? 1 : -1), y, mud[0], 0.5); } }
      for (const q of [-1, 1]) for (const z of [8, 15, 28, 50, 88]) { const y = hy + z * K; if (y > H + 20 * K) continue; const [c, h] = walk(y), X = Math.round(c + q * h), hh = (4 + z * 0.16) * K, w = Math.max(2, Math.round(z * 0.045 * K + 1)); for (let k = -2 * K; k < hh; k++) p.rect(X - w / 2, y - k, w, 1, tone(wood, 0.62 - (q > 0 ? 0.16 : 0))); p.rect(X - w / 2 - 1, y - hh, w + 2, Math.max(1, K), wood[5]); }
      // Dead and crooked trees.
      const bark = inks('#2a2622', '#443c30', '#665a42', '#8c7e5c', '#b4a680'), limb = (x, y, a, len, w, n) => { for (let i = 0; i < len; i++) { x += Math.cos(a); y += Math.sin(a); a += (noise(i * 0.14, n, 5) - 0.5) * 0.14; const q = w * (1 - i / len * 0.6); for (let j = -q; j <= q; j++) p.put(x + j, y, tone(bark, clamp01(0.55 - (j / (q + 0.5)) * 0.35))); } if (w > 1.2 && n < 600) for (const e of [-0.6, 0.5]) limb(x, y, a + e, len * 0.62, w * 0.5, n * 3 + Math.round(e * 2)); };
      for (const [x, y, h, n] of [[0.08, 11, 26, 11], [0.72, 7, 20, 17], [0.97, 14, 30, 23], [0.19, 7, 16, 29]]) { paintShade(p, W * x, hy + y * K, 9 * K, 2 * K, mud[0], 0.5); limb(W * x, hy + y * K, -1.57, h * K, 3 * K, n); }
      plantMeadow(p, s, (x, y, m) => onRoad(walk)(x, y, m + 3) || at(x, y) < 1.2, inks('#3c6040', '#547c48', '#749a54', '#a0bc6c', '#ccdc98'), [inks('#b07cb8', '#e0b4e4', '#fff6c0')], 184, 0.01);
      const bub = ponds.flatMap(([a, b, rx], i) => [[a - rx * 0.4, b, 6 * K], [a + rx * 0.3, b + 2 * K, 7 * K]]), tall = []; grassPatch(tall, W * 0.3, hy + 42 * K, W * 0.07, 6 * K, 7 * K, hy, K, roll, W);
      const fly = (ctx, t) => { for (let i = 0; i < 4; i++) { const x = Math.round(W * hash(i, 1, 23) + Math.sin(t * 0.8 + i * 2) * 26), y = Math.round(hy + (12 + hash(i, 2, 23) * 30) * K + Math.sin(t * 1.7 + i) * 4); ctx.fillStyle = '#e04838'; ctx.fillRect(x - 2, y, 4, 1); ctx.fillStyle = '#f4fcf0'; if (Math.sin(t * 16 + i) > 0) ctx.fillRect(x + 1, y - 1, 2, 1); else ctx.fillRect(x + 1, y + 1, 2, 1); } };
      return [sky.canvas(), cloudBank(W, hy, 5, [0.3, 0.3], 62 * K, inks('#a8bca4', '#bccab0', '#d0d8c0', '#e4e6d0', '#f4f0e0'), 12930, 1.6), p.canvas(), rippling(bub, '#dcdcb4', 0.3), swaying(tall, inks('#3c6040', '#547c48', '#749a54', '#a0bc6c', '#ccdc98'), K, 46), fly, misting(W, hy - 4 * K, Math.round(24 * K), '#e4ecd4', 0.44, 129, 2.2), misting(W, hy + 44 * K, Math.round(30 * K), '#dce8cc', 0.2, 130, 3.4)];
    },
    pad(px, side) { grassPad(px, side, inks('#4a7844', '#5e8e4c', '#78a658', '#94bc68', '#b4d082', '#d4e4a4'), inks('#2c5040', '#446a44', '#5e8a4c', '#98be6a', '#c0d68c'), inks('#2c2c24', '#40402e', '#585638', '#747048')); },
  },

  // ---------- Lake Valor: the great lake below the hotel, in the evening ----------
  lakevalor: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(13001), cx = Math.round(W * 0.47), hs = Math.round(hy + 2 * K);
      paintSky(sky, hs + 1, inks('#4a5cae', '#6c74c0', '#9488c8', '#c09cc4', '#e8b0b4', '#fcc89c', '#ffe0a0', '#fff2c4'));
      const sx = Math.round(cx - 4 * K), sy = Math.round(hy - 12 * K); paintSun(sky, sx, sy, Math.round(8 * K), ink('#fffbe0'), ink('#ffe8a0'));
      paintPeaks(p, hy + 2, [[W * 0.08, 48 * K, 66 * K], [W * 0.26, 34 * K, 50 * K], [W * 0.7, 36 * K, 54 * K], [W * 0.9, 54 * K, 72 * K]], inks('#6c64a0', '#8478b0', '#a890bc', '#d0b0c4'), inks('#a89cc8', '#d4c0d4', '#fce4d4'), 19);
      const low = (x) => hy - (Math.abs(x - cx) < 40 * K ? 1 : 1 + Math.min(1, (Math.abs(x - cx) / K - 40) / 40) * 5) * K - noise(x * 0.016, 5, 5) * 5 * K; paintHills(p, hs, low, inks('#4c5c84', '#647094', '#8888a0', '#b8a4a4'), 191, 0.3);
      const pine = inks('#23405c', '#32586c', '#4a7478', '#70948a', '#a4b496', '#e0d0a0'); for (let i = 0; i < 60; i++) { const x = W * (i + roll(0, 1)) / 60; if (Math.abs(x - cx) > 46 * K) paintPine(p, x, hs, roll(13, 24) * K, pine, BARK, 13010 + i); }
      // The Grand Lake hotel with its lights.
      const wall = inks('#846c84', '#b89ca0', '#e8cbb4', '#fff0d0'), roof = inks('#3c3460', '#58487c', '#806894'), house = (x, w, h, y) => { x = Math.round(x); y = Math.round(y); for (let k = 0; k < h * K; k++) for (let i = 0; i < w * K; i++) { const win = (i / K) % 5 > 1.6 && (i / K) % 5 < 3.6 && (k / K) % 6 > 2 && (k / K) % 6 < 4.6; p.put(x + i, y - k, win ? ink(hash(Math.floor(i / K / 5), Math.floor(k / K / 6), x) > 0.3 ? '#ffe894' : '#5c5c8c') : tone(wall, clamp01(0.72 - (i / (w * K)) * 0.3))); } for (let k = 0; k < 5 * K; k++) p.rect(x - 2 * K + k, y - h * K - k, w * K + 4 * K - k * 2, 1, roof[k < 1 ? 0 : k < 3 * K ? 1 : 2]); };
      house(W * 0.73, 40, 17, hy + 4 * K); house(W * 0.73 + 12 * K, 16, 26, hy + 3 * K); house(W * 0.655, 15, 9, hy + 4 * K); house(W * 0.86, 17, 10, hy + 4 * K);
      const lake = inks('#2c3874', '#3e4c8c', '#5c68a4', '#8884b4', '#bc9cb4', '#ecbcac', '#ffe0a8', '#fff6d4');
      paintWater(p, hs, cx, H, K, lake, { base: 0.46, deep: 0.24, rough: 0.34 }); paintMirror(p, hs, 0.46, 40 * K, 1.3);
      for (let y = hs; y < hs + 66 * K; y++) { const w = (8 + (y - hs) / K * 0.34) * K; for (let x = Math.floor(sx - w); x < sx + w; x++) { const u = Math.abs(x - sx) / w, n = noise(x * 0.16, y * 0.9, 21); if (n > 0.36 + u * 0.4) p.tint(x, y, lake[n > 0.62 ? 7 : 6], 0.8 - u * 0.4); } }
      const shore = (x) => hy + (H > W ? 74 : 56) * K + Math.max(0, x - W * 0.56) / W * 52 * K - Math.max(0, W * 0.3 - x) / W * 100 * K + (noise(x * 0.04, 3, 9) - 0.5) * 8 * K, grass = inks('#3c5c5c', '#527460', '#748e64', '#a4a86c', '#dcc880');
      paintBank(p, s, shore, grass, inks('#8c6c6c', '#b48c78', '#dcb08c', '#f8d8a8'), lake[7], 192);
      // A jetty with a rowing boat.
      const wood = inks('#3c2c3c', '#64484c', '#946c5c', '#c4946c', '#ecc48c'), jx = W * (H > W ? 0.24 : 0.3), j1 = shore(jx) + 3 * K, j0 = hy + 23 * K; for (let y = Math.round(j0); y < j1; y++) { const u = (y - j0) / (j1 - j0), c = jx + (1 - u) * 15 * K, w = (5 + u * 5) * K; for (let i = Math.floor(-w); i < w; i++) p.put(c + i, y, Math.floor(u * u * 9 + u * 7) !== Math.floor(((y + 1 - j0) / (j1 - j0)) ** 2 * 9 + (y + 1 - j0) / (j1 - j0) * 7) ? wood[0] : tone(wood, clamp01(0.68 + (noise(i * 0.1, Math.floor(u * 9) * 5, 4) - 0.5) * 0.4))); } for (const [u, q] of [[0, -1], [0, 1], [0.5, -1], [0.5, 1]]) { const y = j0 + u * (j1 - j0), c = jx + (1 - u) * 15 * K + q * (5 + u * 5) * K; p.rect(c - K, y - 5 * K, 2 * K, 11 * K, wood[q < 0 ? 3 : 1]); p.rect(c - K, y - 5 * K, 2 * K, K, wood[4]); }
      const bx = jx + 42 * K, by = hy + 29 * K; paintShade(p, bx, by + 2 * K, 15 * K, 2.6 * K, lake[0], 0.5); for (let j = 0; j < 7 * K; j++) { const w = (14 - (j / K) * 0.9) * K; for (let i = Math.floor(-w); i < w; i++) p.put(bx + i, by - 4 * K + j, j < 1.4 * K ? wood[4] : j < 2.6 * K && Math.abs(i) < w * 0.84 ? wood[0] : tone(inks('#6c2c44', '#a84c54', '#dc7c68'), clamp01(0.6 - i / (30 * K)))); }
      for (const [x, y, h, n] of [[0.02, 15, 66, 1], [0.1, 9, 48, 2], [0.985, 9, 50, 3]]) { if (hy + y * K < shore(W * x) - 3 * K) paintIsle(p, W * x, hy + y * K, h * 0.55 * K, 4 * K, grass, lake[7], 193 + n); paintPine(p, W * x, hy + y * K, h * 1.1 * K, pine, BARK, 13090 + n); }
      for (let i = 0; i < 30; i++) { const x = W * hash(i, 1, 192), y = shore(x) + roll(-1, 5) * K; if (Math.abs(x - jx) > 12 * K) paintTuft(p, x, y, roll(6, 12) * K, 4, inks('#2c4854', '#40605c', '#648064', '#9ca46c', '#e4cc84'), i, roll(-1, 1)); }
      plantMeadow(p, s, (x, y) => y < shore(x) + 9 * K, inks('#2c4854', '#40605c', '#648064', '#9ca46c', '#e4cc84'), [inks('#c0605c', '#f49c80', '#ffe8a8')], 194, 0.008);
      const spots = []; for (let i = 0; i < 60; i++) { const x = roll(0, W), y = hs + 3 * K + roll() * (shore(x) - hs - 8 * K); spots.push([x, y, 2 + roll(1, 7) * K]); }
      return [sky.canvas(), cloudBank(W, hy, 5, [0.3, 0.3], 64 * K, inks('#8478b0', '#b090bc', '#dca8b4', '#fcc8a8', '#ffe8c0'), 13040, 1.6), p.canvas(), glinting(spots, ['#fff6d4', '#ffe0a8']), rippling([[bx - 16 * K, by + 4 * K, 9 * K], [W * 0.6, hy + 44 * K, 10 * K]], '#fff6d4', 0.35), glowing([[W * 0.73 + 20 * K, hy - 8 * K, Math.round(30 * K), ink('#ffd070'), 0.3]], 0.5), floating(20, W * 0.05, hy, W * 0.9, H * 0.5, ['#fff6a8', '#ffe070'], 0.03, 131)];
    },
    pad(px, side) { grassPad(px, side, inks('#3c5c5c', '#527460', '#748e64', '#98a468', '#c0b874', '#e8d490'), inks('#2c4854', '#40605c', '#648064', '#9ca46c', '#e4cc84'), inks('#4c3840', '#6c5050', '#946c5c', '#bc9470')); },
  },

  // ---------- Iron Island: the old mine and its lift ----------
  ironisland: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), front = new Pix(W, H), roll = dice(13101), cx = Math.round(W * 0.47), f = 165 * K;
      const wall = inks('#141a24', '#212a36', '#34404c', '#4c5a64', '#6c7c80', '#96a49c', '#c8ccb4'), stone = inks('#181e28', '#28323c', '#3e4a52', '#58666a', '#7c8a86', '#a8b0a0', '#d8d8c0'), rust = inks('#3a1c18', '#643024', '#945030', '#c47c48', '#e8b078'), steel = inks('#28323c', '#48565f', '#70808a', '#a0aeb2', '#d4dcd8', '#ffffff'), wood = inks('#3a2a20', '#604630', '#8a6640', '#b48c58', '#d8b47c');
      const lit = (x, y) => clamp01(1.08 - Math.hypot((x - cx) / (W * 0.44), (y - hy * 0.5) / (hy * 1.2)));
      paintRockWall(p, 0, hy + 5, 18 * K, wall, 201, (x, y) => 0.13 + lit(x, y) * 0.5);
      // Veins of iron run through the rock.
      for (let y = 0; y < hy + 3; y++) for (let x = 0; x < W; x++) { const c = Math.abs(noise(x * 0.03 + 4, y * 0.045, 20) - 0.5); if (c < 0.02) p.put(x, y, tone(rust, clamp01(0.4 + lit(x, y) * 0.5 - c * 12 + (hash(x, y, 5) - 0.5) * 0.3))); }
      paintCaveFloor(p, hy + 3, cx, f, stone, 202, (x, y) => 0.24 + clamp01(1.05 - inOval(x, y, cx, hy + 28 * K, W * 0.4, 78 * K)) * 0.42);
      // The shaft of the lift: a frame of steel with a cage, cables and a wheel.
      const lw = 21 * K, lt = 6 * K, lb = Math.round(hy + 6 * K); for (let y = 0; y < lb; y++) for (let i = Math.floor(-lw); i < lw; i++) p.put(cx + i, y, tone(inks('#06080e', '#0c1018', '#161c26'), clamp01(y / lb), i & 3, y & 3, 0.6));
      for (let n = 0; n < 5; n++) { const a = lb - n * 18 * K, b = a - 18 * K; p.line(cx - lw, a, cx + lw, b, steel[1]); p.line(cx + lw, a, cx - lw, b, steel[1]); p.rect(cx - lw, b, lw * 2, Math.round(1.6 * K), steel[2]); }
      for (const q of [-1, 1]) paintColumn(p, cx + q * lw, 0, lb, 3 * K, steel, { base: 0.5 }); for (let y = 0; y < lb; y += Math.round(6 * K)) for (const q of [-1, 1]) p.put(cx + q * lw, y, steel[0]);
      const cage = (() => { const g = new Pix(34 * K, 31 * K); for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) { const e = Math.min(i, g.w - 1 - i), rail = j < 4 * K || j > g.h - 4 * K || e < 2 * K; g.put(i, j, rail ? tone(inks('#7c5410', '#c08c1c', '#f4c430', '#ffec80'), clamp01(0.7 - i / g.w * 0.4 - ((i + j) % Math.round(8 * K) < 3 * K && j > g.h - 4 * K ? 0.7 : 0))) : i % Math.round(5 * K) < 1 && j > g.h * 0.55 ? steel[2] : tone(inks('#4c3c20', '#a07c34', '#e4bc5c', '#fff0b0'), clamp01(0.9 - Math.hypot(i / g.w - 0.5, j / g.h - 0.3) * 1.3), i & 3, j & 3, 0.3)); } return g.canvas(); })();
      const lift = (ctx, t) => { const u = (1 - Math.cos(t * 0.3)) / 2, y = Math.round(lb - cage.height - 1 - u * 30 * K); ctx.fillStyle = '#a0aeb2'; ctx.fillRect(Math.round(cx - 6 * K), 0, 1, y); ctx.fillRect(Math.round(cx + 6 * K), 0, 1, y); ctx.drawImage(cage, Math.round(cx - cage.width / 2), y); };
      // Rails that run to the player, with a tub full of ore.
      const rail = (y) => cx + W * 0.03 * ((y - hy) / (H - hy)), gauge = (y) => 5 * K + (y - hy) * 0.27; for (let y = Math.round(hy + 7 * K), n = -1; y < H; y++) { const m = Math.floor(Math.log(y - hy) * 8), g = gauge(y), c = rail(y), th = Math.max(1, Math.round((y - hy) * 0.03)); if (m !== n) { n = m; const h = Math.max(1, (y - hy) * 0.055); for (let k = 0; k < h; k++) for (let i = Math.floor(-g * 1.4); i < g * 1.4; i++) p.put(c + i, y + k, tone(wood, clamp01(0.56 - (k / h) * 0.4 + (noise(i * 0.1, n * 5, 5) - 0.5) * 0.3))); } } for (let y = Math.round(hy + 7 * K); y < H; y++) { const g = gauge(y), c = rail(y), th = Math.max(1, Math.round((y - hy) * 0.035)); for (const q of [-1, 1]) for (let i = 0; i < th + 1; i++) p.put(c + q * g + i, y, i < th * 0.6 ? steel[4] : steel[1]); }
      const tx = Math.round(W * (H > W ? 0.16 : 0.27)), ty = Math.round(hy + 21 * K), tw = 20 * K, thh = 17 * K; paintShade(p, tx, ty, tw * 1.2, 4 * K, stone[0], 0.6); for (let i = 0; i < 9; i++) paintRock(p, tx + (i - 4) * 4 * K, ty - thh - 1 * K - (i % 3) * 2 * K, 5 * K, 5 * K, i % 2 ? rust : stone.slice(1), 13110 + i); for (let k = 0; k < thh; k++) { const w = tw * (0.78 + (k / thh) * 0.22); for (let i = Math.floor(-w); i < w; i++) p.put(tx + i, ty - 3 * K - k, k > thh - 2.4 * K ? steel[3] : Math.abs(Math.abs(i) - w * 0.5) < K ? steel[1] : tone(rust, clamp01(0.56 - (i / w) * 0.24 + (noise(i * 0.2, k * 0.2, 7) - 0.5) * 0.4))); } for (const q of [-0.56, 0.56]) { paintBall(p, tx + q * tw, ty - 2 * K, 4 * K, steel); p.put(tx + q * tw, ty - 2 * K, steel[0]); }
      // Beams, lamps on a cable, heaps of ore.
      const beam = (x, y, h, w) => { for (const q of [-1, 1]) paintColumn(p, x + q * w, y - h, y, 2.6 * K, wood, { base: 0.5, grain: 0.3 }); for (let k = 0; k < 5 * K; k++) for (let i = Math.floor(-w - 5 * K); i < w + 5 * K; i++) p.put(x + i, y - h - k, tone(wood, clamp01(0.4 + k / (7 * K) + (noise(i * 0.1, k, 5) - 0.5) * 0.3))); };
      for (const d of [-112, 112]) { paintTunnel(p, cx + d * K, hy + 6 * K, 16 * K, 31 * K, inks('#06080e', '#0c1018', '#161c26'), wall[1]); beam(cx + d * K, hy + 7 * K, 32 * K, 17 * K); }
      const lamps = [-168, -74, 74, 168].map((d) => [Math.round(cx + d * K), Math.round(hy * 0.34)]).filter(([x]) => x > 0 && x < W); for (let x = 0; x < W; x++) front.put(x, hy * 0.2 + Math.abs(Math.sin((x - cx) * 0.0334 / K)) * 7 * K, wall[0]); for (const [x, y] of lamps) { front.rect(x, hy * 0.2, 1, y - hy * 0.2, wall[0]); for (let k = 0; k < 4 * K; k++) front.rect(x - K - k, y + k, 2 * K + k * 2, 1, steel[k < 1 ? 4 : 2]); front.rect(x - 2 * K, y + 4 * K, 4 * K, 2 * K, ink('#fff8cc')); }
      for (const [x, y, r, n] of [[0.37, 8, 7, 1], [0.58, 7, 7, 2], [0.06, 20, 13, 3], [0.11, 24, 8, 4], [0.95, 17, 11, 5], [0.9, 62, 10, 6], [0.04, 62, 12, 7], [0.34, 62, 5, 8]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, wall[0], 0.55); paintRock(p, X, Y, r * K, r * 0.85 * K, n % 3 === 0 ? rust : stone, 13120 + n); }
      for (const [x] of lamps) paintBeam(p, x, hy * 0.42, 3 * K, x, hy + 30 * K, 36 * K, ink('#ffe8a8'), 0.16);
      return [p.canvas(), lift, front.canvas(), glowing(lamps.map(([x, y]) => [x, y + 5 * K, Math.round(32 * K), ink('#ffdc8c'), 0.46]), 0.7), twinkling([[W * 0.07, hy + 12 * K], [W * 0.945, hy + 10 * K], [tx - 4 * K, ty - 21 * K], [cx - 90 * K, hy * 0.5], [cx + 84 * K, hy * 0.62]], '#ffe8c0'), floating(26, W * 0.06, hy * 0.2, W * 0.88, H * 0.6, ['#ffe8a8', '#a8b0a0'], 0.03, 132)];
    },
    pad(px) { stonePad(px, inks('#181e28', '#28323c', '#3e4a52', '#58666a', '#7c8a86', '#a8b0a0', '#d8d8c0')); },
  },

  // ---------- Fuego Ironworks: furnaces and streams of molten iron ----------
  fuegoironworks: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), front = new Pix(W, H), cx = Math.round(W * 0.47), f = 165 * K, base = Math.round(hy + 4 * K);
      const iron = inks('#120e14', '#221a20', '#382a2e', '#54403e', '#7a5c50', '#a88468', '#dcb890'), lava = inks('#6c1410', '#b42c14', '#ec5c1c', '#fc9c30', '#ffd868', '#fff8c8'), steel = inks('#241e28', '#403840', '#645a5e', '#92867e', '#c8b8a0', '#f4e4c4');
      const pots = [-116, 116].map((d) => Math.round(cx + d * K * Math.min(1, W / (330 * K) + 0.04))), lit = (x, y) => clamp01(Math.max(...[cx, ...pots].map((w, i) => 1 - Math.hypot((x - w) / ((i ? 70 : 84) * K), (y - hy * 0.9) / (hy * 1.05)))));
      for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) { const a = ((x - cx) / (22 * K) % 1 + 1) % 1, b = (y / (15 * K)) % 1, e = Math.min(a, 1 - a) * 22 * K < 1 || b * 15 * K < 1, rivet = Math.hypot((Math.min(a, 1 - a) * 22 - 2.6) * K, (Math.min(b, 1 - b) * 15 - 2.6) * K) < 0.9; p.put(x, y, tone(iron, clamp01(0.14 + lit(x, y) * 0.52 + (hash(Math.floor((x - cx) / (22 * K)), Math.floor(y / (15 * K)), 5) - 0.5) * 0.1 - (e ? 0.14 : 0) + (rivet ? 0.2 : 0) + (noise(x * 0.06, y * 0.05, 5) - 0.5) * 0.2), x, y, 0.35)); }
      // Pipes below the roof.
      for (const [y, r, c] of [[0.08, 4.4, 0], [0.19, 3, 1]]) for (let x = 0; x < W; x++) { const Y = Math.round(hy * y); for (let k = Math.floor(-r * K); k <= r * K; k++) { const ring = (x + c * 30) % Math.round(44 * K) < 4 * K; p.put(x, Y + k, tone(c ? inks('#3c1410', '#7c2c1c', '#b85430', '#e89058') : steel, clamp01(0.62 - (k / (r * K)) * 0.44 + (ring ? 0.16 : 0)))); } if (c) p.tint(x, Y + r * K + 1, iron[0], 0.5); }
      // The blast furnace in the middle.
      const fw = 35 * K, fh = hy * 0.92; for (let k = 0; k < fh; k++) { const w = fw * (k < fh * 0.5 ? 1 : 1 - ((k / fh) - 0.5) * 0.9); for (let i = Math.floor(-w); i < w; i++) { const ring = Math.abs(((k / (fh * 0.25)) % 1) - 0.5) > 0.42; p.put(cx + i, base - k, tone(steel, clamp01(0.42 - (i / w) * 0.26 + (ring ? 0.16 : 0) - Math.max(0, Math.abs(i / w) - 0.8) * 0.9 - (ring && i % Math.round(5 * K) === 0 ? 0.3 : 0) + (1 - k / fh) * 0.1), i & 3, k & 3, 0.3)); } }
      const mouth = (x, y, w, h) => { for (let k = 0; k < h; k++) for (let i = Math.floor(-w); i <= w; i++) { const o = k - (h - w), q = o > 0 ? Math.hypot(i, o) : Math.abs(i); if (q > w) continue; p.put(x + i, y - k, q > w - 2.4 * K ? iron[q > w - 1.2 * K ? 5 : 1] : tone(lava, clamp01(1.05 - q / w * 0.5 - (k / h) * 0.34 + (noise(i * 0.2, k * 0.2, 5) - 0.5) * 0.3), i & 3, k & 3, 0.4)); } }; mouth(cx, base, 15 * K, 25 * K);
      const gauge = [cx, Math.round(base - 42 * K)]; paintBall(p, gauge[0], gauge[1], 6 * K, inks('#8c7c6c', '#e4d8c0', '#fffcf0')); p.line(gauge[0], gauge[1], gauge[0] + 3 * K, gauge[1] - 3 * K, lava[1]);
      // Two ladles that pour iron into the channels.
      const streams = pots.map((x, n) => { const y = Math.round(hy * 0.44), w = 18 * K, h = 19 * K; for (const q of [-1, 1]) for (let j = 0; j < y; j++) p.put(x + q * w * 0.9, j, (j >> 1) & 1 ? steel[3] : steel[1]); for (let k = 0; k < h; k++) { const a = w * (1 - (k / h) ** 2 * 0.34); for (let i = Math.floor(-a); i < a; i++) p.put(x + i, y + k, k < 3 * K ? tone(steel, 0.8 - (i / a) * 0.2) : tone(steel, clamp01(0.4 - (i / a) * 0.26 - (k / h) * 0.14))); } for (let i = Math.floor(-w * 0.86); i < w * 0.86; i++) p.rect(x + i, y - 1, 1, 2, lava[4]); return [x, y + Math.round(h)]; });
      // The floor of plates, channels of iron, and the arrows that push you on.
      const chan = (x, y) => { for (const [n, s] of streams.entries()) { const c = s[0] + (n ? 1 : -1) * (y - base) * 1.05, w = 5 * K + (y - base) * 0.16; if (Math.abs(x - c) < w * 1.5) return Math.abs(x - c) / w; } return 9; };
      paintGround(p, base, cx, f, (x, y, X, Z, d) => {
        const q = chan(x, y), t = tileAt(X, Z, d, 0.6), l = clamp01(1.05 - inOval(x, y, cx, hy + 22 * K, W * 0.42, 74 * K)), glow = Math.max(0, 1 - (q - 1.2) * 0.5) * 0.26;
        if (q < 1) return tone(lava, clamp01(0.72 - q * 0.34 + (noise(X * 5, Z * 7, 5) - 0.5) * 0.7), x, y, 0.4); if (q < 1.24) return tone(steel, q < 1.1 ? 0.2 : 0.8);
        const a = Math.abs(X), u = (((Z * 1.5) % 1) + 1) % 1; if (a < 0.44 && d > 7) { const arrow = a < 0.3 && Math.abs(u - 0.5 - a * 0.7 + 0.1) < 0.14; return a > 0.4 ? lava[3] : arrow ? tone(lava, 0.72) : tone(iron, clamp01(0.3 + l * 0.2), x, y, 0.3); }
        const dot = d > 14 && ((X * 9 % 1 + 1) % 1 < 0.3) && ((Z * 9 % 1) < 0.3) && Z / d < 0.03; return tone(iron, clamp01(0.24 + l * 0.3 + (q < 9 ? glow : 0) + (t.odd ? 0.07 : 0) - (t.edge ? 0.18 : 0) + (dot ? 0.12 : 0) + (noise(X * 3, Z * 3, 4) - 0.5) * 0.12), x, y, 0.35);
      });
      paintGlow(p, cx, base + 4 * K, 60 * K, 22 * K, lava[3], 0.4);
      // Heaps of bars, a hook on a chain, railings.
      for (const [x, y, z] of H > W ? [[0.1, 30, 1]] : [[0.335, 15, 0.8], [0.03, 15, 1]]) for (let n = 0; n < 3; n++) for (let i = 0; i < 4 - n; i++) paintBox(p, W * x + (i * 11 + n * 5.5 - 18) * z * K, hy + y * K - n * 6 * z * K, 10 * z * K, 5 * z * K, 4 * z * K, steel, (u, v) => 0.5 + v * 0.3 - u * 0.15);
      for (const d of [-46, 52]) { const x = Math.round(cx + d * K), y = Math.round(hy * 0.5); for (let j = 0; j < y; j++) front.rect(x + ((j >> 1) & 1), j, 1, 1, steel[3]); for (let a = 0; a < 5; a += 0.1) front.rect(x + Math.cos(a - 1.57) * 4 * K, y + 4 * K + Math.sin(a - 1.57) * 4 * K, 2, 2, steel[3]); }
      const channels = (ctx, t) => { for (const [n, s] of streams.entries()) for (let i = 0; i < 16; i++) { const u = (i / 16 + t * 0.05) % 1, y = base + 3 * K + u * u * (H - base), c = s[0] + (n ? 1 : -1) * (y - base) * 1.05, w = (5 * K + (y - base) * 0.16) * (0.3 + hash(i, n, 5) * 0.5); ctx.globalAlpha = 0.5; ctx.fillStyle = i % 2 ? '#fff8c8' : '#ec5c1c'; ctx.fillRect(Math.round(c - w * 0.5 + (hash(i, n, 6) - 0.5) * w), Math.round(y), Math.round(w), 1); } ctx.globalAlpha = 1; };
      const sparks = (ctx, t) => { for (let i = 0; i < 44; i++) { const [x] = streams[i & 1], u = (hash(i, 1, 21) + t * 0.6) % 1, v = (hash(i, 2, 21) - 0.5) * 2; ctx.globalAlpha = 1 - u; ctx.fillStyle = i % 3 ? '#ffd868' : '#fff8c8'; ctx.fillRect(Math.round(x + v * u * 26 * K), Math.round(base + 3 * K - Math.sin(u * 2.6) * 22 * K * hash(i, 3, 21)), 1, 1); } ctx.globalAlpha = 1; };
      for (const [x, y] of streams) for (let j = y - 2; j < base + 4 * K; j++) for (let i = Math.floor(-3.4 * K); i <= 3.4 * K; i++) p.put(x + i, j, tone(lava, clamp01(0.95 - Math.abs(i / (3.4 * K)) * 0.5 + (noise(i * 0.4, j * 0.06, 5) - 0.5) * 0.3)));
      return [p.canvas(), ...streams.map(([x, y], i) => pouring(Math.round(x - 3 * K), y, Math.round(base + 4 * K), Math.round(6 * K), ['#fff8c8', '#ffd868', '#fc9c30'], 1310 + i)), channels, sparks, glowing([[cx, Math.round(base - 10 * K), Math.round(36 * K), ink('#ff9c40'), 0.5], ...streams.map(([x]) => [x, Math.round(base - 4 * K), Math.round(40 * K), ink('#ff8430'), 0.5])], 1.3), front.canvas(), floating(40, W * 0.06, hy * 0.2, W * 0.88, hy * 1.3, ['#ffd868', '#ec5c1c'], 0.07, 133)];
    },
    pad(px) {
      const iron = inks('#221a20', '#382a2e', '#54403e', '#7a5c50', '#a88468'), lava = inks('#b42c14', '#ec5c1c', '#fc9c30', '#ffd868', '#fff8c8'), steel = inks('#403840', '#645a5e', '#92867e', '#c8b8a0', '#f4e4c4');
      rimPad(px, steel, (u, v, r, x, y) => { const a = Math.atan2(v, u); if (r > 0.78) return ((a / 0.2618 + 24 + r * 2) % 1) < 0.5 ? tone(lava, 0.5) : iron[0]; if (r > 0.74) return steel[0]; const g = Math.abs(((u * 7) % 1 + 1) % 1 - 0.5) < 0.1 || Math.abs(((v * 4) % 1 + 1) % 1 - 0.5) < 0.1; return g ? tone(iron, 0.3) : tone(lava, clamp01(0.3 - r * 0.2 + (fbm(x * 0.14, y * 0.4, 5) - 0.5) * 0.6), x, y, 0.4); }, (u, k, x) => (k > 0.4 && k < 0.64 && x % 9 < 5 ? lava[1] : tone(steel, clamp01(0.42 - k * 0.26 - u * 0.18))), { shadow: 0.5 });
    },
  },

  // ---------- Mt. Coronet: the Spear Pillar on the summit ----------
  mtcoronet: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), p = new Pix(W, H), roll = dice(13301), cx = Math.round(W * 0.47), f = 165 * K;
      paintSky(sky, hy + 20 * K, inks('#1c2050', '#2c3474', '#424e98', '#606eb4', '#868eca', '#b0acda', '#dcc8e0', '#f8e0e0')); for (let i = 0; i < 90; i++) { const x = roll(0, W), y = roll(0, hy * 0.7); sky.put(x, y, ink(i % 3 ? '#a8b4ec' : '#ffffff')); }
      for (let y = Math.floor(hy + 12 * K); y < H; y++) for (let x = 0; x < W; x++) sky.put(x, y, tone(inks('#9ca0d0', '#c0bce0', '#dcdcf2', '#f2eef8'), clamp01(0.2 + (y - hy) / (40 * K) + (noise(x * 0.03, y * 0.09, 27) - 0.5) * 0.8), x, y, 0.5));
      paintPeaks(p, hy + 16 * K, [[W * 0.05, 52 * K, 64 * K], [W * 0.3, 40 * K, 52 * K], [W * 0.68, 44 * K, 56 * K], [W * 0.95, 58 * K, 70 * K]], inks('#4c5490', '#606aa6', '#7c86bc', '#a0a6d0'), inks('#98a4d4', '#ccd4f0', '#ffffff'), 23);
      const stone = inks('#2c3050', '#444a6c', '#62698a', '#868ea8', '#aeb4c6', '#d4d6de', '#f6f2ee'), snow = inks('#8c9cc8', '#b4c4e4', '#dce6f6', '#ffffff'), gold = inks('#7c5a30', '#b88c44', '#ecc870', '#fff0b8');
      // The floor of the temple ends at a cliff; clouds lie below it.
      const edge = (y) => 92 * K * Math.min(1, W / (360 * K) + 0.1) + (y - hy) * 2.9, sy = hy + 30 * K;
      paintGround(p, hy + 2, cx, f, (x, y, X, Z, d) => {
        const e = edge(y) - Math.abs(x - cx) + (noise(y * 0.3, x < cx ? 3 : 8, 5) - 0.5) * 14 * K; if (e < 0) return 0; if (e < 5 * K) return tone(stone, clamp01(0.24 + e / (12 * K) + (hash(x >> 1, y >> 1, 4) - 0.5) * 0.3));
        const t = tileAt(X, Z, d, 0.5), l = clamp01(1.05 - inOval(x, y, cx, sy, W * 0.42, 70 * K)), cover = noise(X * 1.5 + 4, Z * 1.5, 24) + Math.min(0.24, Math.abs(X) * 0.07);
        if (cover > 0.7) return tone(snow, clamp01(0.62 + l * 0.2 + (noise(X * 4, Z * 4, 5) - 0.5) * 0.4 - (cover < 0.72 ? 0.4 : 0)), x, y, 0.4);
        const crack = hash(t.i, t.j, 25) > 0.72 && Math.abs(noise(X * 5, Z * 5, 9) - 0.5) < 0.03; return tone(stone, clamp01(0.42 + l * 0.28 + (hash(t.i, t.j, 5) - 0.5) * 0.14 - (t.edge ? 0.22 : 0) - (crack ? 0.2 : 0) + (noise(X * 4, Z * 4, 6) - 0.5) * 0.14), x, y, 0.35);
      });
      // The old sign on the floor: rings around three points.
      const rx = Math.min(72 * K, W * 0.24); for (let j = Math.floor(-rx * 0.34); j <= rx * 0.34; j++) for (let i = Math.floor(-rx); i <= rx; i++) { const q = Math.hypot(i / rx, j / (rx * 0.32)), a = Math.atan2(j / 0.32, i); if (q > 1) continue; const tri = [0, 1, 2].some((n) => Math.hypot(i / rx - Math.cos(n * 2.0944 - 1.5708) * 0.46, j / (rx * 0.32) - Math.sin(n * 2.0944 - 1.5708) * 0.46) < 0.13), on = Math.abs(q - 0.96) < 0.04 || Math.abs(q - 0.72) < 0.03 || tri || (q > 0.74 && q < 0.92 && ((a / 0.3927 + 16) % 1) < 0.16) || Math.abs(q - 0.16) < 0.06; if (on) p.tint(cx + i, sy + j, gold[2], 0.72); }
      // Pillars like spears, most of them broken, far ones first.
      const fit = Math.min(1, W / (400 * K) + 0.06), list = [[-58, 4, 62, 0], [58, 4, 62, 0], [-88, 7, 40, 1], [90, 7, 72, 0], [-122, 12, 88, 0], [126, 12, 34, 1], [-164, 20, 48, 1], [172, 20, 104, 0], [-202, 32, 130, 0]];
      for (const [d, y, h, broken] of list) { const X = Math.round(cx + d * K * fit), Y = Math.round(hy + y * K), w = (4.6 + y * 0.17) * K, hh = h * K, top = Y - hh; paintShade(p, X + w * 0.6, Y, w * 2, w * 0.55, stone[0], 0.5); paintColumn(p, X, top, Y, w, stone, { lit: d < 0 ? 1 : -1, base: 0.56, flutes: 8, grain: 0.16, seed: d }); paintBand(p, X, Y - w * 0.9, w * 1.45, w * 0.9, stone, d < 0 ? 1 : -1, 0.62);
        if (broken) { for (let i = Math.floor(-w); i < w; i++) { const c = (noise(i * 0.35, d, 5) * 1.5) * w; for (let k = -1; k < c; k++) p.put(X + i, top + k, 0); if (hash(i, d, 3) > 0.3) p.rect(X + i, Math.ceil(top + c) + 1, 1, 2, snow[3]); } paintRock(p, X + w * 2.4, Y + w * 0.5, w * 1.1, w * 0.8, stone, 13310 + d); }
        else { paintBand(p, X, top, w * 1.4, w * 0.9, stone, d < 0 ? 1 : -1, 0.7); for (let k = 0; k < w * 2.6; k++) { const q = w * 1.1 * (1 - k / (w * 2.6)); for (let i = Math.floor(-q); i <= q; i++) p.put(X + i, top - k, tone(stone, clamp01(0.62 + (d < 0 ? 1 : -1) * (i / (q + 1)) * 0.34))); } for (let i = Math.floor(-w * 1.4); i < w * 1.4; i++) if (hash(i, d, 6) > 0.25) p.rect(X + i, top - 1, 1, 2, snow[3]); } }
      for (const [x, y, r, n] of [[0.36, 9, 5, 1], [0.59, 10, 5, 2], [0.08, 66, 10, 3], [0.9, 68, 10, 4], [0.34, 74, 5, 5]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, stone[0], 0.5); paintRock(p, X, Y, r * K, r * 0.8 * K, stone, 13330 + n); }
      // A rift of light where time and space meet.
      const ry = Math.round(hy * 0.5), rift = (ctx, t) => { ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 90; i++) { const u = i / 90, a = u * 21 + t * 0.35, r = (3 + u * 27) * K; ctx.globalAlpha = (1 - u) * 0.75; ctx.fillStyle = i % 3 === 0 ? '#ffffff' : i % 3 === 1 ? '#8cb8ff' : '#f4a8e4'; ctx.fillRect(Math.round(cx + Math.cos(a) * r), Math.round(ry + Math.sin(a) * r * 0.62), u < 0.4 ? 2 : 1, u < 0.4 ? 2 : 1); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; };
      const snowing = (ctx, t) => { ctx.fillStyle = '#ffffff'; for (let i = 0; i < 46; i++) { const z = hash(i, 3, 26), y = ((hash(i, 2, 26) + t * (0.03 + z * 0.04)) % 1) * H, x = (((hash(i, 1, 26) * W - t * (6 + z * 9) + Math.sin(t + i) * 5) % W) + W) % W; ctx.globalAlpha = 0.4 + z * 0.5; const s = z > 0.7 ? 2 : 1; ctx.fillRect(Math.round(x), Math.round(y), s, s); } ctx.globalAlpha = 1; };
      return [sky.canvas(), cloudBank(W, hy + 16 * K, 5, [0.5, 0.2], 66 * K, inks('#7c84c0', '#9ca0d0', '#c0bce0', '#e4d8ec', '#fbf0f0'), 13340, 1.8), glowing([[cx, ry, Math.round(46 * K), ink('#a8b8ff'), 0.7]], 0.6), rift, p.canvas(), cloudBank(W, hy + 46 * K, 7, [0.9, 0.08], 64 * K, inks('#a4acd8', '#c0c4e6', '#dcdcf2', '#f2eef8', '#ffffff'), 13350, 3.2), p.canvas(), glowing([[cx, sy, Math.round(50 * K), ink('#ffe8a8'), 0.26]], 0.7), snowing, floating(20, cx - 60 * K, hy * 0.3, 120 * K, hy, ['#fff0b8', '#a8b8ff'], 0.04, 134)];
    },
    pad(px) {
      const stone = inks('#2c3050', '#444a6c', '#62698a', '#868ea8', '#aeb4c6', '#d4d6de', '#f6f2ee'), gold = inks('#7c5a30', '#b88c44', '#ecc870', '#fff0b8');
      rimPad(px, stone.slice(1), (u, v, r, x, y) => { const a = Math.atan2(v, u), on = Math.abs(r - 0.8) < 0.025 || Math.abs(r - 0.56) < 0.025 || (r > 0.58 && r < 0.78 && ((a / 0.3927 + 16) % 1) < 0.16) || [0, 1, 2].some((n) => Math.hypot(u - Math.cos(n * 2.0944 - 1.5708) * 0.3, v - Math.sin(n * 2.0944 - 1.5708) * 0.3) < 0.1); return on ? gold[2] : tone(stone, clamp01(0.62 - v * 0.08 + (fbm(x * 0.2, y * 0.5, 3) - 0.5) * 0.44), x, y, 0.4); }, (u, k, x, y) => tone(stone, clamp01(0.42 - k * 0.3 - u * 0.14 + (hash(Math.floor(x / 7), k > 0.5 ? 1 : 0, 3) - 0.5) * 0.2)), { shadow: 0.42 });
    },
  },

  // ---------- Lake Acuity: snow over dark water ----------
  lakeacuity: {
    paint({ W, H, hy, K }) {
      const s = { W, H, hy, K }, sky = new Pix(W, H), p = new Pix(W, H), roll = dice(13501), cx = Math.round(W * 0.47), hs = Math.round(hy + 3 * K);
      paintSky(sky, hs + 1, inks('#7c98bc', '#92acca', '#aac0d8', '#c2d4e4', '#dae6ee', '#eef4f6'));
      const snow = inks('#7c9cc8', '#a0bce0', '#c4d8f0', '#e0ecf8', '#f6fafe', '#ffffff'), pine = inks('#16344c', '#20485c', '#305f6a', '#4a7c7c', '#74a096'), rock = inks('#2c3850', '#465670', '#667890', '#8c9eb0', '#b8c6d0', '#e0e8ec');
      paintPeaks(p, hy + 2, [[W * 0.12, 58 * K, 70 * K], [W * 0.36, 42 * K, 54 * K], [W * 0.6, 48 * K, 60 * K], [W * 0.86, 66 * K, 78 * K]], inks('#8ca0c4', '#9cb0d0', '#b4c6de', '#cedcea'), inks('#c0d2e8', '#e4eef8', '#ffffff'), 29);
      paintHills(p, hs, (x) => hy - 5 * K - noise(x * 0.014, 5, 7) * 10 * K, snow.slice(1, 5), 211, 0.3);
      for (let n = 0; n < 2; n++) for (let i = 0; i < 40; i++) { const x = W * (i + roll(0, 1)) / 40; paintPine(p, x, hs - (1 - n) * 4 * K, roll(14, 24) * K * (0.8 + n * 0.3), n ? pine : inks('#486880', '#5c7c90', '#7c9ca8', '#a0bcc0'), BARK, 13510 + i + n * 50, snow); }
      const lake = inks('#16305c', '#204270', '#305c8a', '#4c7ea6', '#7ca8c4', '#b8d4e4', '#f4faff');
      paintWater(p, hs, cx, H, K, lake, { base: 0.5, deep: 0.3, rough: 0.34 }); paintMirror(p, hs, 0.42, 40 * K, 1.1);
      // Plates of ice on the water.
      const floes = H > W ? [[0.2, 30, 26, 5], [0.72, 64, 30, 7], [0.1, 58, 22, 6]] : [[0.24, 24, 34, 4.4], [0.4, 37, 26, 4.6], [0.98, 30, 34, 6], [0.62, 10, 24, 2.6]]; for (const [x, y, a, b] of floes) { const X = W * x, Y = hy + y * K; for (let j = Math.floor(-b * 1.3 * K); j < b * 1.9 * K; j++) for (let i = Math.floor(-a * 1.2 * K); i < a * 1.2 * K; i++) { const e = (v) => Math.hypot(i / (a * K), v / (b * K)) + (noise(i * 0.1, v * 0.2, x * 50) - 0.5) * 0.34; if (e(j) < 1) p.put(X + i, Y + j, tone(snow, clamp01(0.74 - (j / b / K) * 0.12 + (noise(i * 0.12, j * 0.5, 5) - 0.5) * 0.4), i & 3, j & 3, 0.4)); else if (e(j - 2 * K) < 1 && j > 0) p.put(X + i, Y + j, lake[4]); } }
      // The island with Acuity Cavern.
      const ix = Math.round(cx + 2 * K), iy = Math.round(hy + 15 * K); paintIsle(p, ix, iy, 44 * K, 6.5 * K, snow.slice(1), lake[6], 212);
      paintRock(p, ix - 11 * K, iy - 4 * K, 18 * K, 20 * K, rock, 13561); paintRock(p, ix + 13 * K, iy - 3 * K, 17 * K, 17 * K, rock, 13562); paintRock(p, ix + K, iy - 6 * K, 18 * K, 24 * K, rock, 13563);
      for (let x = ix - 30 * K; x < ix + 32 * K; x++) for (let y = iy - 32 * K; y < iy; y++) { const c = p.get(Math.floor(x), Math.floor(y)); if (rock.includes(c)) { const n = (4 + noise(x * 0.25, 3, 6) * 7) * K; for (let k = 0; k < n; k++) p.put(x, y + k, tone(snow, clamp01(1 - k / n * 0.5))); break; } }
      paintTunnel(p, ix + K, iy + 2 * K, 9 * K, 15 * K, inks('#0a1224', '#122038', '#203450'), rock[1]); paintPine(p, ix - 33 * K, iy, 28 * K, pine, BARK, 13564, snow); paintPine(p, ix + 35 * K, iy, 25 * K, pine, BARK, 13565, snow);
      const shore = (x) => hy + (H > W ? 70 : 54) * K - Math.max(0, W * 0.34 - x) / W * 80 * K + Math.max(0, x - W * 0.62) / W * 30 * K + (noise(x * 0.04, 3, 11) - 0.5) * 9 * K;
      paintGround(p, hy + 2, cx, 165 * K, (x, y, X, Z, d) => { const e = y - shore(x); if (e < 0) return 0; if (e < 1.4) return lake[6]; if (e < 4 * K) return tone(snow, clamp01(0.06 + e / (9 * K))); const drift = Math.sin(Z * 9 + X * 2 + fbm(X, Z, 6) * 7); return tone(snow, clamp01(0.6 + drift * 0.13 + (fbm(X * 2, Z * 1.6, 5) - 0.5) * 0.7), x, y, 0.5); });
      // Tracks in the snow, rocks with white caps, tall pines.
      for (let i = 0; i < 9; i++) { const u = i / 9, x = W * (0.52 + u * 0.1) + (i & 1 ? 4 : -4) * K * (0.6 + u), y = hy + (64 + u * u * 52) * K, r = (1.4 + u * 2) * K; if (y < H) for (let j = Math.floor(-r * 0.5); j <= r * 0.5; j++) for (let k = Math.floor(-r); k <= r; k++) if (Math.hypot(k / r, j / (r * 0.5)) < 1) p.put(x + k, y + j, snow[j < 0 ? 0 : 1]); }
      for (const [x, y, r, n] of [[0.07, 40, 9, 1], [0.93, 72, 9, 2], [0.33, 62, 5, 3], [0.68, 84, 6, 4]]) { const X = W * x, Y = hy + y * K; if (Y < shore(X)) continue; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, snow[0], 0.7); paintRock(p, X, Y, r * K, r * 0.9 * K, rock, 13570 + n); for (let i = Math.floor(-r * 0.7 * K); i < r * 0.7 * K; i++) { const t = Y - r * 0.9 * K * Math.sqrt(1 - (i / (r * K)) ** 2) * 0.88, h = (1.5 + noise(i * 0.4, n, 5) * 3) * K; for (let k = -1; k < h; k++) p.put(X + i, t + k, snow[5]); } }
      for (const [x, y, h, n] of [[0.015, 30, 92, 1], [0.1, 24, 70, 2], [0.985, 10, 62, 3], [0.92, 7, 46, 4]]) { if (hy + y * K < shore(W * x) - 3 * K) paintIsle(p, W * x, hy + y * K, h * 0.4 * K, 4 * K, snow.slice(1), lake[6], 213 + n); paintShade(p, W * x + 2, hy + y * K, h * 0.24 * K, 2.6 * K, snow[0], 0.6); paintPine(p, W * x, hy + y * K, h * K, pine, BARK, 13580 + n, snow); }
      const spots = []; for (let i = 0; i < 40; i++) { const x = roll(0, W), y = hs + 4 * K + roll() * (shore(x) - hs - 8 * K); if (inOval(x, y, ix, iy, 48 * K, 10 * K) > 1) spots.push([x, y, 2 + roll(1, 6) * K]); }
      const snowing = (n, speed, seed) => (ctx, t) => { ctx.fillStyle = '#ffffff'; for (let i = 0; i < n; i++) { const z = hash(i, 3, seed), y = ((hash(i, 2, seed) + t * speed * (0.7 + z * 0.6)) % 1) * (H + 4) - 2, x = (((hash(i, 1, seed) * W - t * (9 + z * 12) + Math.sin(t * 0.8 + i) * 7) % W) + W) % W, q = z > 0.66 ? 2 : 1; ctx.globalAlpha = 0.5 + z * 0.5; ctx.fillRect(Math.round(x), Math.round(y), q, q); } ctx.globalAlpha = 1; };
      return [sky.canvas(), cloudBank(W, hy, 6, [0.24, 0.36], 74 * K, inks('#98aec8', '#b0c4d8', '#c8d8e6', '#dee8f0', '#f2f6fa'), 13590, 2), p.canvas(), glinting(spots, ['#ffffff', '#b8d4e4']), misting(W, hy - 2 * K, Math.round(20 * K), '#f4faff', 0.44, 135, 3), snowing(90, 0.06, 31), twinkling([[W * 0.2, H * 0.72], [W * 0.56, H * 0.66], [W * 0.84, H * 0.9]], '#ffffff')];
    },
    pad(px) { // a plate of packed snow on ice
      const snow = inks('#7c9cc8', '#a0bce0', '#c4d8f0', '#e0ecf8', '#f6fafe', '#ffffff'), ice = inks('#305c8a', '#4c7ea6', '#7ca8c4', '#a8cce0', '#d8ecf4');
      paintDisc(px, { thick: 6, shadow: 0.28, top: (u, v, x, y) => { const r = Math.hypot(u, v); return r > 0.95 ? snow[v > 0 ? 5 : 2] : tone(snow, clamp01(0.72 + (fbm(x * 0.12, y * 0.4, 5) - 0.5) * 0.5 - v * 0.05), x, y, 0.45); }, side: (u, k, x) => (k < 0.3 + noise(x * 0.25, 4) * 0.36 ? snow[3] : tone(ice, clamp01(0.7 - k * 0.5 - u * 0.2 + (hash(x >> 2, 5) - 0.5) * 0.3))) });
    },
  },

  // ---------- Route 223: the sea road, with the League on its cliff ----------
  route223: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), p = new Pix(W, H), roll = dice(13701), cx = Math.round(W * 0.47), hs = Math.round(hy + 1);
      paintSky(sky, hs + 1, inks('#1470cc', '#2c8adc', '#50a4e8', '#80bef0', '#b2daf6', '#e0f2f8', '#fff4e0'));
      const sea = inks('#06304c', '#0a4a6c', '#10688c', '#1e8aa8', '#44aebe', '#88d0d0', '#d0f0e8', '#ffffff'), rock = inks('#33303c', '#504c58', '#726e78', '#98949a', '#bfbab8', '#e2dcd2', '#faf6ea'), leaf = inks('#1c5c40', '#2c7c4a', '#48a054', '#78c464');
      paintWater(p, hs, cx, H, K, sea, { base: 0.62, deep: 0.38, rough: 0.52 });
      // The cliff with the great fall and the Pokémon League above it.
      const qx = cx, half = 58 * K, top = (x) => hy * 0.42 + Math.max(0, Math.abs(x - qx) - 38 * K) * 1.5 + (noise(x * 0.08, 3, 22) - 0.5) * 7 * K;
      const t = new Pix(W, H); paintRockWall(t, 0, hs + 2, 11 * K, rock, 221, (x, y) => (Math.abs(x - qx) > half || y < top(x) ? -1 : clamp01(0.7 - ((y - top(x)) / (hs - top(x))) * 0.34 - ((x - qx) / half) * 0.12))); p.stamp(t, 0, 0);
      for (let x = Math.floor(qx - half); x < qx + half; x++) { const y = Math.round(top(x)); if (y < hs) for (let k = -2; k < (2 + hash(x >> 1, 9) * 3) * K; k++) p.put(x, y + k, tone(leaf, clamp01(0.84 - k * 0.14 + (hash(x, k, 4) - 0.5) * 0.3))); }
      const wall = inks('#9098b0', '#c4c8d4', '#eceae4', '#ffffff'), roof = inks('#6c2430', '#a83c40', '#dc6458', '#f8a088'), tower = (x, w, h, r) => { const b = Math.round(top(qx)) + 2 * K; x = qx + x * K; for (let k = 0; k < h * K; k++) for (let i = Math.floor(-w * K); i < w * K; i++) p.put(x + i, b - k, (k > h * 0.6 * K && Math.abs(i) < 0.9 * K && k < h * 0.84 * K) ? ink('#4c80b8') : tone(wall, clamp01(0.68 - (i / (w * K)) * 0.3))); for (let k = 0; k < r * K; k++) { const q = (w + 1.6) * K * (1 - k / (r * K)); for (let i = Math.floor(-q); i <= q; i++) p.put(x + i, b - h * K - k, tone(roof, k < 1 ? 0 : clamp01(0.6 - (i / (q + 1)) * 0.34))); } };
      tower(-19, 4, 11, 7); tower(19, 4, 11, 7); tower(0, 15, 9, 5); tower(-8, 3.4, 15, 8); tower(8, 3.4, 15, 8); tower(0, 4.4, 20, 10); p.rect(qx - 2 * K, top(qx) - 4 * K, 4 * K, 6 * K, roof[0]);
      const fw = Math.round(15 * K), fy = Math.round(top(qx) + 3 * K), fx = Math.round(qx - fw / 2); for (let y = fy; y < hs + 3 * K; y++) for (let i = 0; i < fw; i++) p.put(fx + i, y, tone(sea, clamp01(0.7 + (noise(i * 0.5, y * 0.03, 5) - 0.5) * 0.7 + (y < fy + 2 ? 0.3 : 0) - (i < 1.5 || i > fw - 2.5 ? 0.3 : 0))));
      // Stacks of rock in the sea, buoys and the lighthouse of Sunyshore.
      const foam = (X, Y, w) => { for (let i = Math.floor(-w); i < w; i++) { const q = Math.sqrt(1 - (i / w) ** 2) * w * 0.2; if (noise(i * 0.25, X, 3) > 0.3) p.put(X + i, Y + q, sea[7]); if (noise(i * 0.25, X, 4) > 0.5) p.put(X + i, Y + q + 1, sea[6]); } };
      for (const [x, y, r, h, n] of [[0.2, 4, 11, 26, 1], [0.15, 6, 7, 15, 2], [0.72, 4, 9, 20, 3], [0.97, 8, 15, 40, 4], [0.05, 17, 14, 32, 5], [0.33, 26, 8, 10, 6], [0.62, 64, 7, 8, 7], [0.97, 76, 14, 20, 8]]) { const X = W * x, Y = hy + y * K; for (let q = Math.floor(Y); q < Y + h * 0.5 * K; q++) for (let i = Math.floor(-r * K); i < r * K; i++) if (hash(q, 4) > 0.3) p.tint(X + i, q, sea[1], 0.35 * (1 - (q - Y) / (h * 0.5 * K))); paintRock(p, X, Y, r * K, h * K, rock, 13720 + n); if (h > 18) { for (let i = Math.floor(-r * 0.6 * K); i < r * 0.6 * K; i++) { const ty = Y - h * 0.84 * K * Math.sqrt(1 - (i / (r * K)) ** 2); for (let k = -1; k < (1 + hash(Math.floor(X + i) >> 1, 8) * 3) * K; k++) p.put(X + i, ty + k, tone(leaf, clamp01(0.84 - k * 0.14))); } } foam(X, Y + r * 0.2 * K, r * 1.2 * K); }
      const lx = Math.round(W * 0.845), ly = Math.round(hy + 3 * K), lh = 40 * K, steel = inks('#8c98b0', '#c8d0dc', '#f4f4ee', '#ffffff'); paintRock(p, lx, ly + 2 * K, 16 * K, 8 * K, rock, 13740); foam(lx, ly + 4 * K, 18 * K); for (let k = 0; k < lh; k++) { const w = (4.4 - (k / lh) * 1.4) * K; for (let i = Math.floor(-w); i < w; i++) p.put(lx + i, ly - 4 * K - k, Math.floor(k / (9 * K)) % 2 ? tone(inks('#1c4c8c', '#3474b8', '#64a4dc'), clamp01(0.6 - (i / w) * 0.44)) : tone(steel, clamp01(0.62 - (i / w) * 0.44))); } const ty = Math.round(ly - lh - 5 * K); p.rect(lx - 5 * K, ty, 10 * K, 1.6 * K, rock[1]); p.rect(lx - 3 * K, ty - 6 * K, 6 * K, 6 * K, ink('#ffe890')); for (const i of [-3, 0, 2.6]) p.rect(lx + i * K, ty - 6 * K, 1, 6 * K, rock[1]); for (let k = 0; k < 4 * K; k++) p.rect(lx - 4 * K + k, ty - 6 * K - k, 8 * K - k * 2, 1, ink(k < 1 ? '#1c4c8c' : '#3474b8'));
      const buoys = [[0.3, 13, 1], [0.58, 12, 1], [0.24, 42, 1.7]].map(([x, y, z]) => [W * x, hy + y * K, z]), bob = (() => { const make = (z) => { const g = new Pix(9 * z * K, 13 * z * K), c = g.w / 2; for (let j = 0; j < g.h; j++) { const v = j / g.h, w = v < 0.16 ? 0.9 * z * K : v < 0.66 ? (0.1 + v * 0.55) * g.w * 0.62 : g.w * 0.5; for (let i = Math.floor(c - w); i < c + w; i++) g.put(i, j, v < 0.16 ? ink('#ffe890') : v < 0.66 ? tone(inks('#8c2430', '#d8443c', '#ff8c70'), clamp01(0.7 - ((i - c) / w) * 0.4)) : tone(steel, clamp01(0.6 - ((i - c) / w) * 0.4 - (v > 0.9 ? 0.4 : 0)))); } return g.canvas(); }; return buoys.map(([, , z]) => make(z)); })();
      const floats = (ctx, t2) => buoys.forEach(([x, y], i) => { const pic = bob[i]; ctx.drawImage(pic, Math.round(x - pic.width / 2 + Math.sin(t2 * 0.9 + i) * 1.2), Math.round(y - pic.height + Math.sin(t2 * 1.3 + i * 2) * 1.6)); });
      const spots = []; for (let i = 0; i < 100; i++) { const u = roll() ** 1.4; spots.push([roll(0, W), hs + 5 * K + u * (H - hs - 7 * K), 2 + u * 11 * K]); }
      const gulls = (ctx, t2) => { for (let i = 0; i < 5; i++) { const x = Math.round(((hash(i, 1, 14) * W + t2 * (5 + i)) % (W + 20)) - 10), y = Math.round(hy * (0.12 + hash(i, 2, 14) * 0.4) + Math.sin(t2 * 0.7 + i) * 3), up = Math.sin(t2 * 4 + i * 2) > 0 ? 1 : 0; ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 3, y - up, 2, 1); ctx.fillRect(x - 1, y, 2, 1); ctx.fillRect(x + 1, y - up, 2, 1); ctx.fillStyle = '#8ca4c0'; ctx.fillRect(x - 1, y + 1, 2, 1); } };
      return [sky.canvas(), cloudBank(W, hs, 6, [0.3, 0.4], 62 * K, CLOUDS, 13760, 2.4), p.canvas(), pouring(fx + 2, fy, Math.round(hs + 3 * K), fw - 4, ['#ffffff', '#d0f0e8', '#88d0d0'], 1375), misting(W, hs - 5 * K, Math.round(11 * K), '#ffffff', 0.34, 136, 2), glinting(spots, ['#ffffff', '#d0f0e8']), floats, rippling(buoys.map(([x, y, z]) => [x, y, 9 * z * K]), '#d0f0e8', 0.5), glowing([[lx, ty - 3 * K, Math.round(18 * K), ink('#ffe890'), 0.6]], 1.6), gulls];
    },
    pad(px) { // a flat rock washed by the sea
      const rock = inks('#33303c', '#504c58', '#726e78', '#98949a', '#bfbab8', '#e2dcd2', '#faf6ea'), foam = inks('#44aebe', '#88d0d0', '#d0f0e8', '#ffffff');
      paintDisc(px, { thick: 6, shadow: 0.25, top: (u, v, x, y) => { const [gap, id] = pebble(u * 3.4, v * 2, 9), r = Math.hypot(u, v); return tone(rock, clamp01(0.62 + (id - 0.5) * 0.16 + (fbm(x * 0.16, y * 0.45, 5) - 0.5) * 0.4 - (gap < 0.06 ? 0.24 : 0) + (r > 0.94 && v > 0 ? 0.24 : 0)), x, y, 0.45); }, side: (u, k, x, y) => (k > 0.5 + noise(x * 0.25, 4) * 0.3 ? foam[Math.floor(hash(x >> 1, y, 3) * 3) + 1] : tone(rock, clamp01(0.4 - k * 0.3 - u * 0.14 + (hash(x >> 2, y >> 2, 4) - 0.5) * 0.2))) });
    },
  },

  // ---------- Sinnoh's Victory Road: bridges over a misty gorge ----------
  sinnohvictoryroad: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(13801), cx = Math.round(W * 0.47), f = 165 * K;
      const wall = inks('#1a1626', '#2a2438', '#40384c', '#5c5260', '#807274', '#aa9a8c', '#dccca8'), stone = inks('#1e1a2a', '#322c3e', '#4c4452', '#6a606a', '#8e8280', '#b8aa98', '#e4d8b8'), gold = inks('#a47830', '#e0b450', '#fff0a8', '#fffbe4');
      const lit = (x, y) => clamp01(1.12 - Math.hypot((x - cx) / (W * 0.4), (y - hy * 0.5) / (hy * 1.1)));
      paintRockWall(p, 0, hy + 6, 18 * K, wall, 231, (x, y) => 0.1 + lit(x, y) * 0.6);
      // The way out: daylight at the top of a long stair.
      const dy = Math.round(hy * 0.52), dw = 22 * K, dh = hy * 0.4; for (let y = Math.floor(dy - dh * 1.1); y < dy; y++) for (let x = Math.floor(cx - dw * 1.2); x < cx + dw * 1.2; x++) { const u = (x - cx) / dw, v = (dy - y) / dh, r = Math.abs(u) ** 2.4 + v ** 3 + (noise(x * 0.2, y * 0.2, 4) - 0.5) * 0.24; if (r < 0.84) p.put(x, y, tone(inks('#8cc4f0', '#bce0f8', '#ecf6f0', '#fffbe4'), clamp01(1 - v * 0.9), x, y, 0.5)); else if (r < 1) p.put(x, y, wall[6]); }
      const flag = inks('#9c2c38', '#dc5048', '#ff9478'); for (const q of [-1, 1]) { p.rect(cx + q * 10 * K, dy - 16 * K, 1, 16 * K, wall[2]); for (let i = 0; i < 6 * K; i++) for (let k = 0; k < 4 * K; k++) p.put(cx + q * 10 * K + i, dy - 16 * K + k + Math.round(Math.sin(i * 0.9)), flag[k < 1 ? 2 : 1]); }
      const sb = hy + 13 * K; for (let y = dy; y < sb; y++) { const u = (y - dy) / (sb - dy), w = (12 + u * 16) * K, n = Math.floor(u ** 1.3 * 13), e = Math.floor(((y + 1 - dy) / (sb - dy)) ** 1.3 * 13) !== n; for (let i = Math.floor(-w - 4 * K); i < w + 4 * K; i++) { const rim = Math.abs(i) > w; p.put(cx + i, y, rim ? tone(stone, clamp01(0.62 + lit(cx, y) * 0.2 + (i < 0 ? 0.1 : -0.16))) : e ? stone[1] : tone(stone, clamp01(0.5 + lit(cx, y) * 0.3 + (noise(i * 0.1, n * 5, 5) - 0.5) * 0.2))); } }
      paintCaveFloor(p, hy + 4, cx, f, stone, 232, (x, y) => (Math.abs(x - cx) < 30 * K && y < sb ? 2 : 0.26 + clamp01(1.05 - inOval(x, y, cx, hy + 26 * K, W * 0.38, 76 * K)) * 0.46)); for (let y = dy; y < sb; y++) { const u = (y - dy) / (sb - dy), w = (12 + u * 16) * K, n = Math.floor(u ** 1.3 * 13), e = Math.floor(((y + 1 - dy) / (sb - dy)) ** 1.3 * 13) !== n; if (y > hy + 2) for (let i = Math.floor(-w - 4 * K); i < w + 4 * K; i++) { const rim = Math.abs(i) > w; p.put(cx + i, y, rim ? tone(stone, clamp01(0.62 + lit(cx, y) * 0.2 + (i < 0 ? 0.1 : -0.16))) : e ? stone[1] : tone(stone, clamp01(0.56 + lit(cx, y) * 0.3 + (noise(i * 0.1, n * 5, 5) - 0.5) * 0.2))); } }
      // The gorge on both sides, with mist in it and a hanging bridge.
      const gorge = (x, y) => { const a = Math.abs(x - cx) / K, top = hy + 9 * K + (noise(x * 0.05, 3, 23) - 0.5) * 5 * K, w = clamp01((a - 42) / 40) * 15 * K; return a > 42 && y > top && y < top + w ? (y - top) / w : -1; };
      for (let y = Math.floor(hy); y < hy + 32 * K; y++) for (let x = 0; x < W; x++) { const g = gorge(x, y); if (g >= 0) p.put(x, y, g < 0.12 ? stone[5] : tone(inks('#0c0a16', '#181426', '#2c2840', '#4c4864'), clamp01(0.1 + g * 0.5 + (noise(x * 0.1, y * 0.2, 5) - 0.5) * 0.3), x, y, 0.5)); else if (gorge(x, y - 1) >= 0) p.put(x, y, stone[6]); }
      const falls = [[W * 0.1, hy * 0.06, 15 * K], [W * 0.865, hy * 0.1, 17 * K]].map(([x, y, w]) => [Math.round(x), Math.round(y), Math.round(w), Math.round(hy + 20 * K)]), water = inks('#1c3c64', '#2c5c8c', '#4c88b4', '#80b8d4', '#c0e4ec', '#ffffff'); for (const [x, y, w, e] of falls) for (let j = y; j < e; j++) for (let i = 0; i < w; i++) { const r = noise(j * 0.12, x, 4) * Math.min(3, w * 0.16); if (i >= r && i <= w - r) p.put(x - w / 2 + i, j, tone(water, clamp01(0.54 + (noise(i * 0.55, j * 0.03, x) - 0.5) * 0.8 + (j - y < 2 ? 0.3 : 0)), i & 3, j & 3, 0.3)); }
      const wood = inks('#3a2820', '#64462e', '#94703e', '#c49c58', '#ecc884'), b0 = [cx - 122 * K, hy * 0.5], b1 = [cx - 32 * K, hy * 0.62], n = 34; for (let i = 0; i <= n; i++) { const u = i / n, x = b0[0] + (b1[0] - b0[0]) * u, y = b0[1] + (b1[1] - b0[1]) * u + Math.sin(u * 3.14) * 13 * K; p.rect(x, y, Math.max(2, (b1[0] - b0[0]) / n - 1), 2.6 * K, tone(wood, clamp01(0.62 + (hash(i, 5) - 0.5) * 0.4))); if (i < n) { const v = (i + 1) / n, x2 = b0[0] + (b1[0] - b0[0]) * v, y2 = b0[1] + (b1[1] - b0[1]) * v + Math.sin(v * 3.14) * 13 * K; p.line(x, y - 8 * K, x2, y2 - 8 * K, wood[4]); if (i % 3 === 0) p.line(x, y, x, y - 8 * K, wood[1]); } } for (const [x, y] of [b0, b1]) { p.rect(x - K, y - 11 * K, 3 * K, 14 * K, wood[2]); for (let i = Math.floor(-16 * K); i < 16 * K; i++) { const h = (5 - Math.abs(i) / (4 * K)) * K; for (let k = 0; k < h; k++) p.put(x + i + (x < cx - 60 * K ? -9 : 4) * K, y + 2 * K + k, tone(stone, clamp01(0.74 - (k / h) * 0.5))); } }
      // Statues of Gyms' champions guard the stair: two columns with a ball.
      for (const q of [-1, 1]) { const x = cx + q * 40 * K, y = hy + 9 * K; paintShade(p, x + 2 * K, y, 11 * K, 2.6 * K, stone[0], 0.6); paintColumn(p, x, y - 24 * K, y, 5 * K, stone.slice(1), { lit: -q, base: 0.6, flutes: 7 }); paintBand(p, x, y - 4 * K, 7.4 * K, 4 * K, stone.slice(1), -q, 0.6); paintBand(p, x, y - 26 * K, 7 * K, 3.6 * K, stone.slice(1), -q, 0.7); paintBall(p, x, y - 32 * K, 5.6 * K, gold, q * 0.4, -0.6); }
      for (let i = 0; i < 14; i++) { const x = W * (i + roll(0, 1)) / 14; if (Math.abs(x - cx) > 30 * K) paintSpike(p, x, 0, roll(4, 8) * K, roll(10, 26) * K, wall, x < cx ? 1 : -1, 0.1); }
      for (const [x, y, r, m] of [[0.25, 31, 7, 1], [0.05, 42, 13, 2], [0.1, 45, 8, 3], [0.95, 38, 12, 4], [0.33, 60, 5, 5], [0.68, 78, 7, 6], [0.96, 80, 13, 7]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, wall[0], 0.55); paintRock(p, X, Y, r * K, r * 0.85 * K, stone, 13810 + m, X < cx ? 0.5 : -0.5, -0.7); }
      paintBeam(p, cx, dy - dh * 0.5, 16 * K, cx, hy + 44 * K, 64 * K, ink('#fff4c4'), 0.26);
      return [p.canvas(), ...falls.map(([x, y, w, e], i) => pouring(Math.round(x - w / 2) + 2, y, e, w - 4, ['#ffffff', '#c0e4ec', '#80b8d4'], 1385 + i)), misting(W, hy + 6 * K, Math.round(20 * K), '#c8d0e8', 0.4, 137, 3.4), glowing([[cx, Math.round(dy - dh * 0.4), Math.round(44 * K), ink('#fff0b8'), 0.34]], 0.5), floating(30, cx - 70 * K, hy * 0.3, 140 * K, hy, ['#fffbe4', '#fff0a8'], 0.035, 137)];
    },
    pad(px) { stonePad(px, inks('#1e1a2a', '#322c3e', '#4c4452', '#6a606a', '#8e8280', '#b8aa98', '#e4d8b8')); },
  },

  // ---------- Turnback Cave: pillars in a fog that leads you astray ----------
  turnbackcave: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), front = new Pix(W, H), roll = dice(14001), cx = Math.round(W * 0.47), f = 165 * K;
      const wall = inks('#08070f', '#12101e', '#1f1b33', '#30294c', '#473c66', '#665684', '#9080a8'), stone = inks('#0c0b16', '#19162a', '#2b2642', '#423a5c', '#5f5478', '#867a9c', '#bcb0c8'), red = inks('#3c0c24', '#7c1834', '#c83448', '#ff7464'), gold = inks('#5c4424', '#a07c38', '#dcb858', '#fff0a8');
      const lit = (x, y) => clamp01(1.05 - Math.hypot((x - cx) / (W * 0.34), (y - hy * 0.56) / (hy * 0.95)));
      paintRockWall(p, 0, hy + 6, 20 * K, wall, 241, (x, y) => 0.08 + lit(x, y) * 0.6);
      // The portal: a whirl of dark light in a ring of stone.
      const py = Math.round(hy * 0.55), pr = hy * 0.37; for (let j = Math.floor(-pr * 1.3); j <= pr * 1.3; j++) for (let i = Math.floor(-pr * 1.3); i <= pr * 1.3; i++) { const q = Math.hypot(i, j) / pr, a = Math.atan2(j, i); if (q < 1) { const s = ((a / 6.2832) * 3 + q * 2.2 + 9) % 1; p.put(cx + i, py + j, tone(inks('#050308', '#1c0c2c', '#3c1a54', '#6c3488', '#a860b8', '#e4a8e0'), clamp01(0.1 + q * 0.42 + (Math.abs(s - 0.5) < 0.16 ? 0.28 : 0) - (q < 0.24 ? 0.3 : 0)), i & 3, j & 3, 0.5)); } else if (q < 1.24) { const n = ((a / 0.5236 + 12) % 1); p.put(cx + i, py + j, n < 0.06 || q > 1.21 || q < 1.03 ? stone[1] : Math.abs(n - 0.53) < 0.13 && Math.abs(q - 1.12) < 0.04 ? gold[2] : tone(stone, clamp01(0.62 - (i + j) / pr * 0.14), i & 3, j & 3, 0.3)); } }
      for (let y = Math.floor(hy + 4); y < hy + 11 * K; y++) for (let x = 0; x < W; x++) p.put(x, y, tone(stone, clamp01(0.24 + lit(x, hy * 0.6) * 0.3 + (noise(x * 0.1, y * 0.4, 5) - 0.5) * 0.3), x, y, 0.4));
      for (let n = 0; n < 4; n++) paintBox(p, cx - (46 - n * 6) * K, hy + (10 - n * 3.6) * K, (92 - n * 12) * K, 3.6 * K, 0, stone, (u) => 0.62 - Math.abs(u - 0.5) * 0.4);
      paintCaveFloor(p, hy + 10 * K, cx, f, stone, 242, (x, y) => 0.22 + clamp01(1.05 - inOval(x, y, cx, hy + 28 * K, W * 0.36, 70 * K)) * 0.42);
      // The pillars that show the way, with three rings of gold; some have fallen.
      const fit = Math.min(1, W / (380 * K) + 0.06), list = [[-74, 9, 48, 5], [78, 9, 48, 5], [-122, 16, 66, 7], [132, 15, 64, 7], [-186, 34, 104, 11], [196, 30, 98, 10]].map(([d, y, h, w]) => [Math.round(cx + d * K * fit), Math.round(hy + y * K), h * K, w * K, d]), eyes = [];
      for (const [x, y, h, w, d] of list) { paintShade(front, x, y, w * 2.2, w * 0.6, stone[0], 0.6); paintColumn(front, x, y - h, y, w, stone, { lit: d < 0 ? 1 : -1, base: 0.48, grain: 0.3, seed: d }); paintBand(front, x, y - w * 0.9, w * 1.4, w * 0.9, stone, d < 0 ? 1 : -1, 0.54); paintBand(front, x, y - h, w * 1.3, w * 0.8, stone, d < 0 ? 1 : -1, 0.62); for (const q of [0.3, 0.52, 0.74]) { paintBand(front, x, y - h * q, w * 1.06, Math.max(2, w * 0.3), gold, d < 0 ? 1 : -1, 0.56); } const e = Math.round(y - h * 0.86); paintBall(front, x, e, w * 0.5, red); eyes.push([x, e, Math.round(w * 3), ink('#ff6070'), 0.5]); }
      for (const [x, y, l] of H > W ? [[0.1, 76, 40]] : [[0.13, 62, 46]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + l * 0.3 * K, Y + 2 * K, l * 0.9 * K, 5 * K, stone[0], 0.6); for (let i = 0; i < l * K; i++) for (let j = Math.floor(-7 * K); j < 7 * K; j++) if (i < l * K - noise(j * 0.4, 5) * 9 * K) p.put(X + i - 10 * K, Y - 6 * K + j + i * 0.06, tone(Math.abs((i / K) % 16 - 8) < 1.4 ? gold : stone, clamp01(0.58 - (j / (7 * K)) * 0.4 + (noise(i * 0.1, j * 0.4, 6) - 0.5) * 0.3))); }
      for (const [x, y, r, m] of [[0.36, 13, 5, 1], [0.6, 14, 5, 2], [0.28, 30, 6, 3], [0.94, 62, 12, 4], [0.36, 70, 5, 5], [0.66, 82, 6, 6]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, wall[0], 0.6); paintRock(p, X, Y, r * K, r * 0.85 * K, stone, 14010 + m, X < cx ? 0.5 : -0.5, -0.6); }
      for (let i = 0; i < 14; i++) { const x = W * (i + roll(0, 1)) / 14; if (Math.abs(x - cx) > 34 * K) paintSpike(p, x, 0, roll(4, 9) * K, roll(10, 30) * K, wall, x < cx ? 1 : -1, 0.08); }
      const whirl = (ctx, t) => { ctx.globalCompositeOperation = 'screen'; for (let i = 0; i < 70; i++) { const u = 1 - (hash(i, 1, 24) + t * 0.045) % 1, a = hash(i, 2, 24) * 6.28 + (1 - u) * 7; ctx.globalAlpha = Math.min(1, u * 1.6) * 0.7; ctx.fillStyle = i % 3 ? '#a860d8' : '#ffb0e8'; ctx.fillRect(Math.round(cx + Math.cos(a) * u * pr * 0.96), Math.round(py + Math.sin(a) * u * pr * 0.96), i % 4 ? 1 : 2, 1); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; };
      const wisps = [[0.2, 0.5], [0.66, 0.34], [0.84, 0.62]], souls = (ctx, t) => wisps.forEach(([x, y], i) => { const X = Math.round(W * x + Math.sin(t * 0.4 + i * 2) * 16 * K), Y = Math.round(hy * (0.3 + y) + Math.sin(t * 0.8 + i) * 6 * K); for (const [r, a, c] of [[4, 0.25, '#6040c0'], [2, 0.5, '#a890ff'], [1, 0.95, '#f4ecff']]) { const q = Math.max(1, Math.round(r * K)); ctx.globalAlpha = a; ctx.fillStyle = c; ctx.fillRect(X - q, Y - Math.round(q / 2), q * 2, q); ctx.fillRect(X - Math.round(q / 2), Y - q, q, q * 2); } ctx.globalAlpha = 1; });
      return [p.canvas(), whirl, glowing([[cx, py, Math.round(pr * 1.7), ink('#a050d0'), 0.4]], 0.6), front.canvas(), glowing(eyes, 0.9), souls, misting(W, hy - 10 * K, Math.round(32 * K), '#a89cc8', 0.5, 138, 3), misting(W, hy + 30 * K, Math.round(40 * K), '#9488b8', 0.36, 139, 5), floating(24, W * 0.08, hy * 0.3, W * 0.84, hy * 1.4, ['#a890ff', '#ffb0e8'], 0.03, 138)];
    },
    pad(px) {
      const stone = inks('#0c0b16', '#19162a', '#2b2642', '#423a5c', '#5f5478', '#867a9c', '#bcb0c8'), gold = inks('#5c4424', '#a07c38', '#dcb858', '#fff0a8');
      rimPad(px, stone.slice(2), (u, v, r, x, y) => { const a = Math.atan2(v, u); if (Math.abs(r - 0.82) < 0.025 || Math.abs(r - 0.62) < 0.02 || Math.abs(r - 0.42) < 0.025) return gold[2]; const [gap, id] = pebble(u * 4, v * 2.5, 7); return tone(stone, clamp01(0.5 + (id - 0.5) * 0.16 - (gap < 0.06 ? 0.22 : 0) + (r < 0.4 && Math.abs(((a / 6.2832) * 3 + r * 4 + 9) % 1 - 0.5) < 0.12 ? 0.3 : 0) + (fbm(x * 0.2, y * 0.5, 3) - 0.5) * 0.3), x, y, 0.4); }, (u, k, x) => tone(stone, clamp01(0.44 - k * 0.3 - u * 0.14 - (x % 11 < 1 ? 0.14 : 0))), { shadow: 0.55 });
    },
  },

  // ---------- Stark Mountain: inside the volcano ----------
  starkmountain: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(14101), cx = Math.round(W * 0.47), f = 165 * K;
      const wall = inks('#1c0c10', '#34161a', '#542424', '#7c3a2e', '#a85a3c', '#d48a54', '#f4c080'), stone = inks('#1e1014', '#38201f', '#583630', '#7c5244', '#a4765c', '#cca27c', '#f0d0a4'), lava = inks('#8c1c10', '#d43c14', '#f87420', '#fcac38', '#ffdc70', '#fff8cc');
      const lit = (x, y) => clamp01(Math.max(1.05 - Math.hypot((x - cx) / (W * 0.3), (y - hy * 0.9) / (hy * 1.05)), 0.8 - Math.hypot((x - cx) / (W * 0.16), y / (hy * 0.5))));
      paintRockWall(p, 0, hy + 6, 19 * K, wall, 251, (x, y) => 0.12 + lit(x, y) * 0.62);
      // The crater opens to a sky full of ash.
      const hole = (x, y) => Math.hypot((x - cx) / (46 * K), (y + 3 * K) / (19 * K)) + (noise(x * 0.11, y * 0.12, 6) - 0.5) * 0.35; for (let y = 0; y < 26 * K; y++) for (let x = Math.floor(cx - 62 * K); x < cx + 62 * K; x++) { const e = hole(x, y); if (e < 1) p.put(x, y, tone(inks('#4c3440', '#7c5450', '#b48060', '#e8b478'), clamp01(0.3 + y / (24 * K) * 0.5 + (fbm(x * 0.05, y * 0.12, 7) - 0.5) * 0.9), x, y, 0.5)); else if (e < 1.1) p.put(x, y, wall[6]); }
      // Falls of lava that feed a lake.
      const falls = [[W * 0.16, hy * 0.18, 15 * K, 9], [W * 0.8, hy * 0.22, 17 * K, 9], [W * 0.3, hy * 0.5, 7 * K, 6], [W * 0.655, hy * 0.46, 8 * K, 6]].map(([x, y, w, e]) => [Math.round(x), Math.round(y), Math.round(w), Math.round(hy + e * K)]), shore = (x) => hy + (29 - 15 * Math.exp(-(((x - cx) / (48 * K)) ** 2)) + Math.abs((x - cx) / (W * 0.5)) * 13) * K + (noise(x * 0.05, 4, 16) - 0.5) * 12 * K;
      paintCaveFloor(p, hy + 3, cx, f, stone, 252, (x, y) => 0.24 + clamp01(1.05 - inOval(x, y, cx, hy + 26 * K, W * 0.4, 72 * K)) * 0.42);
      paintGround(p, hy + 4 * K, cx, f, (x, y, X, Z) => { const e = shore(x) - y; if (e < 0) return 0; if (e < 2.4 * K) return tone(stone, e < 1.2 * K ? 0.05 : 0.9); const crust = noise(X * 2.4, Z * 3.4, 25); return crust > 0.64 ? tone(stone, clamp01(0.1 + (crust - 0.64) * 1.6)) : crust > 0.61 ? lava[4] : tone(lava, clamp01(0.5 + (noise(X * 5, Z * 9, 5) - 0.5) * 0.9), x, y, 0.5); });
      for (let y = Math.floor(hy + 8 * K); y < H; y++) for (let x = 0; x < W; x++) { const e = y - shore(x); if (e >= 0 && e < 16 * K) p.tint(x, y, lava[2], 0.34 * (1 - e / (16 * K))); }
      for (const [x, y, w, e] of falls) for (let j = y; j < e; j++) for (let i = 0; i < w; i++) { const u = i / w, r = noise(j * 0.12, x, 4) * Math.min(3, w * 0.16); if (i >= r && i <= w - r) p.put(x - w / 2 + i, j, tone(lava, clamp01(0.6 + (noise(i * 0.5, j * 0.04, x) - 0.5) * 0.7 - Math.abs(u - 0.5) * 0.5), i & 3, j & 3, 0.3)); }
      // The altar of the Magma Stone in the middle of the lake.
      const ay = Math.round(hy + 13 * K); for (let n = 0; n < 3; n++) { const w = (30 - n * 7) * K, h = (7 - n) * K, y = ay - n * 6 * K; for (let j = Math.floor(-h * 0.5); j < h; j++) for (let i = Math.floor(-w); i < w; i++) { const q = Math.hypot(i / w, Math.min(0, j) / (h * 0.5)); if (q < 1 && (j < 0 || Math.abs(i) < w * Math.sqrt(1 - (j / h * 0.3) ** 2))) p.put(cx + i, y + j, j < 0 ? tone(stone, clamp01(0.8 - i / w * 0.14)) : tone(stone, clamp01(0.5 - (j / h) * 0.3 - Math.abs(i / w) * 0.24 - (Math.abs(i) % Math.round(7 * K) < 1 ? 0.2 : 0)))); } }
      const my = ay - 22 * K; paintColumn(p, cx, my + 5 * K, ay - 11 * K, 4 * K, stone, { base: 0.5 }); paintBall(p, cx, my, 5.4 * K, inks('#6c1410', '#c43818', '#fc8c30', '#ffe890')); for (const q of [-1, 1]) { const x = cx + q * 23 * K; paintSpike(p, x, ay + K, 4 * K, 22 * K, stone, -q, 0.3, true); }
      for (const [x, y, r, m] of [[0.07, 31, 14, 1], [0.13, 36, 8, 2], [0.95, 27, 13, 3], [0.3, 39, 6, 4], [0.68, 76, 7, 5], [0.95, 74, 13, 6], [0.35, 72, 5, 7]]) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, wall[0], 0.6); paintRock(p, X, Y, r * K, r * 0.9 * K, stone, 14110 + m, X < cx ? 0.5 : -0.5, -0.6); }
      for (let i = 0; i < 16; i++) { const x = W * (i + roll(0, 1)) / 16; if (Math.abs(x - cx) > 60 * K) paintSpike(p, x, 0, roll(5, 9) * K, roll(12, 32) * K, wall, x < cx ? 1 : -1, 0.1); }
      paintBeam(p, cx, 12 * K, 30 * K, cx, ay, 40 * K, ink('#ffd8a0'), 0.18);
      const pops = [[0.22, 15], [0.4, 9], [0.58, 9], [0.74, 13], [0.9, 12], [0.1, 16]].map(([x, y], i) => [Math.round(W * x), Math.round(hy + y * K), i]), bubbles = (ctx, t) => { for (const [x, y, i] of pops) { const u = (t * 0.34 + hash(i, 5)) % 1, r = Math.round((u < 0.7 ? u * 5 : 0) * K); if (r > 0) { ctx.fillStyle = '#ffdc70'; ctx.fillRect(x - r, y - Math.round(r * 0.6), r * 2, Math.round(r * 0.6) + 1); ctx.fillStyle = '#fff8cc'; ctx.fillRect(x - Math.round(r * 0.5), y - Math.round(r * 0.6) - 1, r, 1); } else if (u > 0.7) for (let k = 0; k < 5; k++) { const v = (u - 0.7) / 0.3; ctx.globalAlpha = 1 - v; ctx.fillStyle = '#fcac38'; ctx.fillRect(Math.round(x + (k - 2) * v * 5 * K), Math.round(y - Math.sin(v * 3.14) * (7 + (k & 1) * 4) * K), 1, 1); ctx.globalAlpha = 1; } } };
      const ash = (ctx, t) => { for (let i = 0; i < 40; i++) { const z = hash(i, 3, 27), y = ((hash(i, 2, 27) + t * (0.02 + z * 0.02)) % 1) * H, x = (((hash(i, 1, 27) * W - t * (3 + z * 5) + Math.sin(t * 0.7 + i) * 6) % W) + W) % W; ctx.globalAlpha = 0.35 + z * 0.3; ctx.fillStyle = i % 3 ? '#a89890' : '#ffac50'; ctx.fillRect(Math.round(x), Math.round(y), 1, 1); } ctx.globalAlpha = 1; };
      return [p.canvas(), ...falls.map(([x, y, w, e], i) => pouring(Math.round(x - w / 2) + 2, y, e, w - 4, ['#fff8cc', '#ffdc70', '#fcac38'], 1411 + i)), bubbles, glowing([[cx, Math.round(my), Math.round(26 * K), ink('#ffa040'), 0.6], ...falls.slice(0, 2).map(([x, , , e]) => [x, e, Math.round(44 * K), ink('#ff7020'), 0.42])], 1.1), ash, floating(44, W * 0.05, hy * 0.2, W * 0.9, hy * 1.2, ['#ffdc70', '#f87420'], 0.06, 140)];
    },
    pad(px) { stonePad(px, inks('#1e1014', '#38201f', '#583630', '#7c5244', '#a4765c', '#cca27c', '#f0d0a4')); },
  },

  // ---------- The Underground: a tunnel with treasure in its walls ----------
  'sinnoh-underground': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), front = new Pix(W, H), cx = Math.round(W * 0.47), f = 165 * K, base = Math.round(hy + 4 * K);
      const wall = inks('#22160f', '#3a271a', '#563c27', '#785636', '#9e774a', '#c49e68', '#e8cc98'), soil = inks('#2a1b12', '#442e1e', '#644630', '#866244', '#aa845c', '#ceac7c', '#ecd4a8'), wood = inks('#3c2416', '#623e22', '#8c5e32', '#b88648', '#e0b470'), steel = inks('#3c424c', '#68707c', '#a0a8b0', '#dce0e0');
      const lit = (x, y) => clamp01(1.06 - Math.hypot((x - cx) / (W * 0.5), (y - hy * 0.6) / (hy * 1.2)));
      // Layers of earth, with stones in them.
      for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) { const g = y + (noise(x * 0.018, 3, 26) - 0.5) * 24 * K, lay = Math.floor(g / (13 * K)), e = ((g / (13 * K)) % 1 + 1) % 1, [gap, id] = pebble(x / (7 * K), y / (6 * K), 27), rock = id > 0.8; p.put(x, y, tone(wall, clamp01(0.16 + lit(x, y) * 0.44 + (hash(lay, 5, 26) - 0.5) * 0.16 - (e < 0.06 ? 0.14 : 0) + (rock ? (gap < 0.16 ? -0.16 : 0.16) : 0) + (fbm(x * 0.09, y * 0.11, 6) - 0.5) * 0.34), x, y, 0.4)); }
      // Things that stick out of the wall: fossils, bones, plates and colored spheres.
      const ax = cx - 108 * K, ay = hy * 0.54; paintAmmonite(p, ax, ay, 14 * K, inks('#4c3828', '#84684c', '#b89c74', '#e8d4ac', '#fff6dc')); const bone = inks('#a09078', '#d8ccae', '#fffbe8'), bx = cx + 92 * K, by = hy * 0.38; for (let i = 0; i < 26 * K; i++) for (let k = Math.floor(-2 * K); k < 2 * K; k++) p.put(bx + i, by + k + i * 0.3, bone[k < 0 ? 2 : 1]); for (const [i, j] of [[0, -2], [-1, 2], [26, 6], [25, 10]]) paintBall(p, bx + i * K, by + j * K, 3 * K, bone);
      const ball = [inks('#7c1828', '#d83c48', '#ff9c98', '#ffffff'), inks('#183c84', '#3c78d8', '#98c4ff', '#ffffff'), inks('#1c6434', '#3cac54', '#a4eca4', '#ffffff'), inks('#8c9098', '#c8ccd0', '#f4f6f4', '#ffffff')], gems = [[-58, 0.3, 4, 0], [66, 0.66, 4.6, 1], [-152, 0.3, 4, 2], [140, 0.72, 4.4, 3], [-66, 0.68, 3.4, 1], [178, 0.4, 4, 0], [-176, 0.7, 4, 3]].map(([d, y, r, c]) => { const x = cx + d * K, Y = hy * y; for (let j = Math.floor(-r * 1.5 * K); j <= r * 1.5 * K; j++) for (let i = Math.floor(-r * 1.6 * K); i <= r * 1.6 * K; i++) if (Math.hypot(i / 1.06, j) < r * 1.44 * K + hash(i, j, 5)) p.tint(x + i, Y + j, wall[0], 0.6); paintBall(p, x, Y, r * K, ball[c]); return [x - r * 0.4 * K, Y - r * 0.4 * K]; });
      // The tunnel goes on in the middle, held by beams.
      paintGlow(p, cx, hy - 10 * K, 50 * K, 40 * K, wall[0], 0.5); paintTunnel(p, cx, base + 1, 27 * K, 48 * K, inks('#0c0706', '#1a100b', '#2e1e14', '#4a3220'), wall[1]); paintTunnel(p, cx + 2 * K, base - K, 12 * K, 23 * K, inks('#3c2818', '#6c4a2a', '#a87c44', '#ecc47c'), wall[1]);
      for (const q of [-1, 1]) paintColumn(p, cx + q * 27 * K, base - 42 * K, base + 2 * K, 3.4 * K, wood, { base: 0.52, grain: 0.34 }); for (let k = 0; k < 7 * K; k++) for (let i = Math.floor(-34 * K); i < 34 * K; i++) p.put(cx + i, base - 42 * K - k, tone(wood, clamp01(0.34 + k / (9 * K) * 0.6 + (noise(i * 0.08, k, 5) - 0.5) * 0.3)));
      // A spot where someone has begun to dig, with tools.
      const pit = (x, y, w, h) => { for (let j = Math.floor(-h); j <= h; j++) for (let i = Math.floor(-w); i <= w; i++) { const q = Math.max(Math.abs(i) / w, Math.abs(j) / h) + (hash(Math.floor(i / (4 * K)), Math.floor(j / (4 * K)), 9) - 0.5) * 0.44; if (q < 0.9) p.put(x + i, y + j, tone(wall, clamp01(0.05 + hash(Math.floor(i / (4 * K)), Math.floor(j / (4 * K)), 10) * 0.16 + (j / h) * 0.08))); } }; pit(cx - 108 * K, hy * 0.9 - 4 * K, 17 * K, 9 * K); paintShard(p, cx - 112 * K, hy * 0.95, 12 * K, 2.6 * K, -2 * K, inks('#1c5470', '#3c94b4', '#8cd8e8', '#ecfcff')); paintShard(p, cx - 104 * K, hy * 0.95, 9 * K, 2.2 * K, 2 * K, inks('#1c5470', '#3c94b4', '#8cd8e8', '#ecfcff'));
      paintGround(p, base, cx, f, (x, y, X, Z, d) => { const l = clamp01(1.05 - inOval(x, y, cx, hy + 26 * K, W * 0.46, 84 * K)), step = Math.abs(X) < 0.9 ? 0.08 : 0, pebbles = d > 9 && hash(Math.floor(X * 26), Math.floor(Z * 20), 28) > 0.965; return tone(soil, clamp01(0.24 + l * 0.34 + step + (fbm(X * 3, Z * 3, 6) - 0.5) * 0.56 + (pebbles ? 0.2 : 0)), x, y, 0.45); });
      const rocks = [[0.37, 8, 5, 1], [0.57, 7, 5, 2], [0.14, 15, 9, 3], [0.085, 18, 7, 4], [0.95, 20, 10, 5], [0.05, 60, 10, 6], [0.95, 76, 11, 7], [0.36, 66, 4, 8]]; for (const [x, y, r, n] of rocks) { const X = W * x, Y = hy + y * K; paintShade(p, X + 2, Y + r * 0.35 * K, r * 1.25 * K, r * 0.34 * K, wall[0], 0.55); paintRock(p, X, Y, r * K, r * 0.85 * K, soil, 14210 + n); }
      // A pickaxe and a hammer lean on a crate; a flag marks a Secret Base.
      const kx = W * (H > W ? 0.15 : 0.235), ky = hy + 30 * K; paintShade(p, kx + 4 * K, ky, 20 * K, 4 * K, wall[0], 0.5); paintBox(p, kx - 13 * K, ky, 25 * K, 15 * K, 6 * K, wood, (u, v) => (u < 0.08 || u > 0.92 || v < 0.13 || v > 0.87 || Math.abs(u - v) < 0.07 ? 0.78 : 0.48)); for (const [i, c] of [[-7, 0], [0, 1], [6, 2]]) paintBall(p, kx + i * K, ky - 19 * K, 3.6 * K, ball[c]);
      const tool = (x, y, lean, h, head) => { for (let k = 0; k < h; k++) p.rect(x + lean * k / h, y - k, 2 * K, 1, wood[k & 1 ? 3 : 2]); head(x + lean, y - h); }; tool(kx + 33 * K, ky + 3 * K, -5 * K, 27 * K, (x, y) => { for (let i = Math.floor(-11 * K); i <= 11 * K; i++) { const c = (i / (11 * K)) ** 2 * 6 * K, t = (2.4 - Math.abs(i / (11 * K)) * 1.6) * K; for (let k = 0; k < t; k++) p.put(x + i + K, y + c + k - K, steel[k < t * 0.4 ? 3 : 1]); } }); tool(kx - 29 * K, ky + 3 * K, 4 * K, 22 * K, (x, y) => { for (let j = Math.floor(-3.4 * K); j < 3.4 * K; j++) for (let i = Math.floor(-7 * K); i < 7 * K; i++) p.put(x + i + K, y + j, tone(steel, clamp01(0.7 - j / (7 * K) - (Math.abs(i) > 5 * K ? -0.2 : 0)))); });
      const fx = Math.round(cx + 52 * K), fy = Math.round(hy + 9 * K), fh = Math.round(30 * K); p.rect(fx, fy - fh, Math.max(1, Math.round(1.4 * K)), fh, steel[2]); const flag = (ctx, t) => { for (let i = 0; i < 17 * K; i++) { const y = Math.round(fy - fh + Math.sin(i * 0.34 - t * 2.4) * (0.4 + i * 0.05)), h = Math.round(11 * K); ctx.fillStyle = Math.sin(i * 0.34 - t * 2.4) > 0.3 ? '#f06458' : '#d03c40'; ctx.fillRect(fx + 2 + i, y, 1, h); ctx.fillStyle = '#fff4e0'; if (Math.abs(i - 8 * K) < 3 * K) ctx.fillRect(fx + 2 + i, y + Math.round(h * 0.34), 1, Math.round(h * 0.34)); } };
      // Lamps hang from the beams of the roof.
      for (let x = 0; x < W; x++) for (let k = 0; k < 6 * K; k++) front.put(x, k, tone(wood, clamp01(0.5 - k / (6 * K) * 0.4 + (noise(x * 0.06, k, 5) - 0.5) * 0.3))); const lamps = [-148, -46, 46, 148].map((d) => [Math.round(cx + d * K), Math.round(hy * 0.2)]).filter(([x]) => x > 2 && x < W - 2); for (const [x, y] of lamps) { front.rect(x, 5 * K, 1, y - 5 * K, steel[0]); front.rect(x - 3 * K, y, 6 * K, 1.5 * K, steel[1]); front.rect(x - 2.4 * K, y + 1.5 * K, 5 * K, 6 * K, ink('#ffe89c')); front.rect(x - 2.4 * K, y + 7 * K, 5 * K, 1, steel[0]); for (const i of [-2.4, 0, 2]) front.rect(x + i * K, y + 1.5 * K, 1, 6 * K, steel[1]); }
      return [p.canvas(), flag, front.canvas(), glowing([...lamps.map(([x, y]) => [x, y + 4 * K, Math.round(36 * K), ink('#ffcc70'), 0.5]), [cx + 2 * K, base - 10 * K, Math.round(20 * K), ink('#ffc870'), 0.4]], 1), twinkling([...gems, [cx - 113 * K, hy * 0.85], [ax - 4 * K, ay - 6 * K], [kx - 8 * K, ky - 21 * K], [kx + 5 * K, ky - 21 * K]], '#ffffff'), floating(28, W * 0.06, hy * 0.2, W * 0.88, H * 0.6, ['#ffe89c', '#c49e68'], 0.03, 141)];
    },
    pad(px) { stonePad(px, inks('#2a1b12', '#442e1e', '#644630', '#866244', '#aa845c', '#ceac7c', '#ecd4a8')); },
  },
});
