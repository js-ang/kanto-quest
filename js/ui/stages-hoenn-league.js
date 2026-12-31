// The battle stages of Hoenn's League: hoenn-league0 (Sidney), 1 (Phoebe), 2 (Glacia), 3 (Drake) and hoenn-league
// (Champion Wallace). Each room has the color of its master; pylons at the sides and a double door at the back join them.

// Pylons at both sides, far ones first, each with a stripe of light and a stone on top. Returns where the stones are.
function paintPylons(px, W, hy, K, cx, pal, gem, trim, list = [[70, 0.6], [104, 0.92], [156, 1.42]]) {
  const fit = Math.min(1, (W * 0.5) / (170 * K)), tips = [];
  for (const [d, z] of list) for (const s of [-1, 1]) {
    const x = Math.round(cx + s * d * K * (0.45 + 0.55 * fit)), y = Math.round(hy + (z * z * 17 + 1) * K), w = 7 * z * K, h = 52 * z * K;
    paintShade(px, x + w * 0.4, y, w * 2, w * 0.5, pal[0], 0.5);
    for (let k = 0; k < h; k++) { const q = w * (1 - (k / h) * 0.34); for (let i = Math.floor(-q); i < q; i++) { const u = i / q, line = Math.abs(u) < 0.2 && k > h * 0.16 && k < h * 0.86; px.put(x + i, y - k, line ? tone(gem, clamp01(0.5 + (k / h) * 0.4 - Math.abs(u))) : tone(pal, clamp01(0.52 - s * u * 0.3 - (Math.abs(u) < 0.32 && k > h * 0.13 && k < h * 0.89 ? 0.3 : 0) + (hash(i + 50, k >> 2, 5) - 0.5) * 0.08), i & 3, k & 3, 0.3)); } }
    for (const [a, b, q] of [[0, 0.09, 1.5], [0.09, 0.13, 1.28], [0.93, 1, 0.98]]) for (let k = h * a; k < h * b; k++) for (let i = Math.floor(-w * q); i < w * q; i++) px.put(x + i, y - k, tone(trim, clamp01(0.62 - s * (i / w / q) * 0.3 + (k > h * b - 1.6 ? 0.3 : 0) - (k < h * a + 1 ? 0.3 : 0))));
    paintBall(px, x, y - h - w * 0.66, w * 0.72, gem); tips.push([x, Math.round(y - h - w * 0.66), Math.round(w * 3), gem[gem.length - 2], 0.5]);
  }
  return tips;
}
// The double door at the back, below a gable with a stone, on three steps.
function paintDoors(px, x, y, K, frame, door, gem) {
  const w = 17 * K, h = 36 * K;
  for (let n = 0; n < 3; n++) for (let k = 0; k < 2 * K; k++) for (let i = Math.floor(-(30 - n * 3) * K); i < (30 - n * 3) * K; i++) px.put(x + i, y + (4 - n * 2) * K - k, tone(frame, k > K ? 0.92 : 0.42 - Math.abs(i / (90 * K))));
  for (let k = 0; k < h + 5 * K; k++) for (let i = Math.floor(-w - 5 * K); i < w + 5 * K; i++) {
    const a = Math.abs(i), Y = y - k; if (a > w || k > h) { px.put(x + i, Y, tone(frame, clamp01((a > w + 3.8 * K || k > h + 3.8 * K ? 0.4 : a < w + K && k < h + K ? 0.24 : 0.74) - (i / w) * 0.12))); continue; }
    const u = (a % w) / w, v = k / h, panel = u > 0.16 && u < 0.84 && ((v > 0.07 && v < 0.45) || (v > 0.53 && v < 0.93)), edge = panel && (u < 0.23 || u > 0.77 || (v < 0.11 || (v > 0.41 && v < 0.57) || v > 0.89));
    px.put(x + i, Y, a < 0.6 ? door[0] : tone(door, clamp01((edge ? 0.24 : panel ? 0.62 : 0.46) - (i / w) * 0.12 + (v - 0.5) * 0.12), i & 3, k & 3, 0.3));
  }
  for (const s of [-1, 1]) paintBall(px, x + s * 3 * K, y - h * 0.48, 1.6 * K, frame.slice(2));
  for (let k = 0; k < 13 * K; k++) { const q = (w + 8 * K) * (1 - k / (13.5 * K)); for (let i = Math.floor(-q); i < q; i++) px.put(x + i, y - h - 5 * K - k, tone(frame, clamp01(q - Math.abs(i) < 2 * K || k < 1.4 * K ? 0.9 : 0.46 - (i / w) * 0.1))); }
  paintBall(px, x, y - h - 10 * K, 3.4 * K, gem);
}
// A ring on the floor with the League's sign in it.
function paintLeagueSign(px, W, hy, K, cx, a, b, k = 0.75) {
  const rx = 40 * K * Math.min(1, W / (300 * K)), y = Math.round(hy + 47 * K);
  paintFloorBall(px, cx, y, rx, rx * 0.3, a, b, k);
  for (let j = Math.floor(-rx * 0.4); j <= rx * 0.4; j++) for (let i = Math.floor(-rx * 1.3); i <= rx * 1.3; i++) { const q = Math.hypot(i / (rx * 1.24), j / (rx * 0.37)); if (Math.abs(q - 1) < 0.028) px.tint(cx + i, y + j, a, k); }
}

Object.assign(STAGES, {
  // ---------- Sidney: black walls, red light ----------
  'hoenn-league0': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), cx = Math.round(W * 0.47), f = 165 * K, base = Math.round(hy + 5 * K);
      const black = inks('#0a0810', '#15111e', '#221c2e', '#332a42', '#4a3e5c', '#6a5c7c'), red = inks('#3c0818', '#6c1024', '#a81c30', '#e03c40', '#ff7c64', '#ffd0b0'), steel = inks('#1c1a28', '#34323f', '#54525f', '#7c7a86', '#aca8b0', '#e0dcdc');
      const lit = (x, y) => clamp01(1.1 - Math.hypot((x - cx) / (W * 0.46), (y - hy * 0.7) / (hy * 1.2)));
      paintBlocks(p, 0, base, 30 * K, 13 * K, black, (x, y) => 0.2 + lit(x, y) * 0.4, 6);
      // Slashes of red paint on the wall, like claws, and tubes of light.
      for (const [d, n] of [[-118, 1], [118, 2], [-186, 3], [190, 4]]) for (let i = 0; i < 3; i++) for (let k = 0; k < 50 * K; k++) { const t = k / (50 * K), w = 3 * K * Math.sin(t * 3.14) ** 0.7, X = cx + d * K + (i - 1) * 10 * K + (t - 0.5) * (d < 0 ? -20 : 20) * K; for (let a = Math.floor(-w); a < w; a++) if (noise((X + a) * 0.4, k * 0.4, n) > 0.2) p.put(X + a, hy * 0.2 + k, tone(red, clamp01(0.36 + lit(X, k) * 0.3 - (a / w) * 0.12))); }
      const tubes = []; for (const y of [0.09, 0.87]) for (let x = 0; x < W; x++) { if (Math.abs(x - cx) < 34 * K && y > 0.5) continue; const Y = Math.round(hy * y); for (let k = -2; k < 3 * K; k++) p.put(x, Y + k, k < 0 || k > 2 * K ? steel[1] : red[k < K ? 5 : 4]); for (let k = 1; k < 10 * K; k++) for (const q of [-1, 1]) p.tint(x, Y + q * k + (q > 0 ? 3 * K : -2), red[3], 0.3 * (1 - k / (10 * K))); }
      for (const d of [-150, -84, 88, 152]) { const x = cx + d * K; for (let k = 0; k < hy * (0.42 + hash(d, 4) * 0.2); k++) { const n = Math.floor(k / (4 * K)), m = k % (4 * K); for (let i = Math.floor(-1.6 * K); i <= 1.6 * K; i++) if (n & 1 ? Math.abs(i) < 0.7 * K : Math.abs(i) > 0.6 * K || m < K || m > 3 * K) p.put(x + i, k, tone(steel, clamp01(0.7 - i / (4 * K)))); } } // chains
      paintGround(p, base, cx, f, (x, y, X, Z, d) => {
        const t = tileAt(X, Z, d, 0.54), l = clamp01(1.08 - inOval(x, y, cx, hy + 32 * K, W * 0.44, 76 * K)), a = Math.abs(X);
        if (Math.abs(a - 1.62) < 0.035 + 0.7 / d) return red[4]; if (a > 1.62) { const g = clamp01(1 - (a - 1.62) * 1.1) * 0.5; return tone(black, clamp01(0.14 + l * 0.1 + (t.edge ? -0.1 : 0)), x, y, 0.3) && mixInk(tone(black, clamp01(0.2 + l * 0.14 - (t.edge ? 0.12 : 0)), x, y, 0.4), red[2], g * 0.6); }
        return t.odd ? tone(red, clamp01(0.18 + l * 0.32 - (t.edge ? 0.1 : 0) + (noise(X * 4, Z * 4, 4) - 0.5) * 0.08), x, y, 0.4) : tone(black, clamp01(0.26 + l * 0.4 - (t.edge ? 0.12 : 0) + (noise(X * 4, Z * 4, 6) - 0.5) * 0.1), x, y, 0.4);
      });
      paintMirror(p, base, 0.2, 36 * K, 0.7); paintGlow(p, cx, hy * 0.7, 62 * K, 46 * K, red[3], 0.34); paintDoors(p, cx, base, K, steel, red.slice(0, 4), red.slice(2)); paintLeagueSign(p, W, hy, K, cx, red[5], black[1], 0.72);
      const front = new Pix(W, H), tips = paintPylons(front, W, hy, K, cx, black.slice(1), red.slice(2), steel);
      for (const [a, b] of [[-64, -30], [70, 40]]) paintBeam(p, cx + a * K, 0, 4 * K, cx + b * K, hy + 62 * K, 40 * K, ink('#ff9080'), 0.22);
      return [p.canvas(), front.canvas(), glowing(tips, 0.9), glowing([[cx, hy * 0.6, Math.round(44 * K), red[2], 0.3]], 0.6), floating(26, W * 0.1, hy * 0.3, W * 0.8, H * 0.6, ['#ff7c64', '#ffd0b0'], 0.05, 101)];
    },
    pad(px) {
      const black = inks('#15111e', '#221c2e', '#332a42', '#4a3e5c', '#6a5c7c'), red = inks('#6c1024', '#a81c30', '#e03c40', '#ff7c64', '#ffd0b0'), steel = inks('#34323f', '#54525f', '#7c7a86', '#aca8b0', '#e0dcdc');
      rimPad(px, steel, (u, v, r, x, y) => { if (r > 0.78) return tone(red, clamp01(0.42 - (u + v) * 0.12), x, y, 0.3); if (r > 0.75) return black[0]; const m = [-0.3, 0, 0.3].some((c) => { const t = (v + 0.5), w = t > 0 && t < 1 ? 0.07 * Math.sin(t * 3.14) : 0; return Math.abs(u - c - (v * -0.3)) < w; }); return m ? red[3] : tone(black, clamp01(0.5 - (u + v) * 0.16), x, y, 0.35); }, (u, k, x) => (k > 0.4 && k < 0.62 ? red[2] : tone(black, clamp01(0.5 - k * 0.3 - u * 0.2))), { shadow: 0.5 });
    },
  },

  // ---------- Phoebe: candles and flowers in the dusk ----------
  'hoenn-league1': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), cx = Math.round(W * 0.47), f = 165 * K, base = Math.round(hy + 5 * K);
      const night = inks('#0e0c2c', '#1a1644', '#2a2264', '#403488', '#5c4cac', '#8878cc'), stone = inks('#241c44', '#3a2e60', '#56467e', '#7864a0', '#a08cc0', '#ccbce0', '#f0e6f8'), pink = inks('#7c1c5c', '#b83484', '#ec60a8', '#ff9cc8', '#ffd8ea'), leaf = inks('#103c48', '#1c5c58', '#308468', '#58b080', '#98d8a0'), wax = inks('#a894b8', '#dcd0e4', '#fff8f4');
      for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) p.put(x, y, tone(night, clamp01(0.12 + clamp01(1.1 - Math.hypot((x - cx) / (W * 0.5), (y - hy * 0.9) / (hy * 1.2))) * 0.6 + (fbm(x * 0.022 / K, y * 0.05 / K, 5) - 0.5) * 0.44), x, y, 0.6));
      for (let i = 0; i < 60; i++) p.put(hash(i, 1, 9) * W, hash(i, 2, 9) * hy * 0.7, night[4 + (i % 2)]);
      for (let n = 0; n < 2; n++) for (let x = 0; x < W; x++) { const h = (15 - n * 6) * K + noise(x * 0.02 / K, n, 4) * (22 - n * 7) * K - clamp01(1 - Math.abs(x - cx) / (52 * K)) * 14 * K; for (let k = 0; k < h; k++) p.put(x, base - k, tone(night, clamp01((n ? 0.14 : 0.3) + (h - k < 1.4 ? 0.14 : 0) + (k / h) * 0.05), x, k, 0.3)); }
      // Old stones with moss, and big hibiscus flowers that glow.
      for (const [d, h, w, n] of [[-60, 21, 7, 1], [64, 20, 7, 2], [-132, 30, 9, 3], [134, 31, 9, 4], [-94, 14, 6, 5], [96, 15, 6, 6]]) { const X = cx + d * K; for (let k = 0; k < h * K; k++) { const o = k - (h - w) * K, q = o > 0 ? Math.sqrt(Math.max(0, (w * K) ** 2 - o * o)) : w * K; for (let i = Math.floor(-q); i < q; i++) p.put(X + i, base + 1 - k, tone(noise(i * 0.12 + n, k * 0.12, 5) > 0.7 ? leaf : stone, clamp01(0.4 - (i / (w * K)) * 0.24 + (fbm(i * 0.2, k * 0.2, n) - 0.5) * 0.3), i & 3, k & 3, 0.35)); } }
      paintGround(p, base, cx, f, (x, y, X, Z, d) => { const a = Math.abs(X), l = clamp01(1.08 - inOval(x, y, cx, hy + 30 * K, W * 0.46, 88 * K)), [g, id] = d > 6 ? pebble(X * 2.6, Z * 2.6, 72) : [1, 0.5]; if (a < 0.92) { if (a > 0.86) return tone(stone, 0.86, x, y, 0.2); return tone(pink, clamp01(0.08 + l * 0.3 + (Z / d < 0.2 && Math.abs((((X * 2.4) % 1) + 1) % 1 - 0.5) + Math.abs((Z * 2) % 1 - 0.5) < 0.2 ? 0.26 : 0) + (noise(X * 20, Z * 20, 4) - 0.5) * 0.1), x, y, 0.4); } return tone(stone, clamp01(0.18 + l * 0.42 + (id - 0.5) * 0.2 - (g < 0.1 ? 0.24 : 0)), x, y, 0.4); });
      paintGlow(p, cx, hy * 0.7, 66 * K, 46 * K, ink('#c890ff'), 0.36); paintDoors(p, cx, base, K, stone.slice(1), pink.slice(0, 4), inks('#4c2c9c', '#8c64e4', '#c8b0ff', '#ffffff')); paintLeagueSign(p, W, hy, K, cx, pink[4], night[1], 0.66);
      const front = new Pix(W, H), tips = paintPylons(front, W, hy, K, cx, stone, inks('#5c2cac', '#9464f0', '#c8a8ff', '#f4ecff'), pink);
      const bloom = (g, x, y, r) => { for (const [a, b] of [[-1, 0.3], [1, 0.25], [-0.6, 0.75], [0.7, 0.7]]) for (let k = 0; k < r * 1.7; k++) { const w = r * 0.34 * Math.sin((k / (r * 1.7)) * 3.14), X = x + a * k, Y = y + r * 0.2 + b * k * 0.6; for (let i = Math.floor(-w); i <= w; i++) g.put(X, Y + i, tone(leaf, clamp01(0.55 - (i / (w + 1)) * 0.35))); } for (let j = Math.floor(-r); j <= r; j++) for (let i = Math.floor(-r); i <= r; i++) { const q = Math.hypot(i, j * 1.12) / r, a = Math.atan2(j, i), m = Math.abs((((a / 1.2566) + 0.75) % 1 + 1) % 1 - 0.5) * 2, edge = 0.66 + 0.34 * Math.sqrt(1 - Math.min(1, m) ** 2); if (q < edge) g.put(x + i, y + j, tone(pink, clamp01(0.26 + q * 0.66 - (m > 0.86 ? 0.24 : 0) - (i + j) / r * 0.08), i & 3, j & 3, 0.3)); } for (let k = 0; k < r * 0.6; k++) { g.put(x + k * 0.6, y - k, ink('#ffe680')); g.put(x + k * 0.6 + 1, y - k, ink('#fff8c8')); } };
      for (const [x, y, r] of [[0.3, 7, 7], [0.655, 6, 7], [0.06, 20, 12], [0.215, 13, 8], [0.955, 17, 12], [0.02, 64, 15], [0.985, 58, 15], [0.13, 25, 8], [0.85, 11, 7]]) { const X = Math.round(W * x), Y = Math.round(hy + y * K); paintShade(front, X, Y + r * 0.9 * K, r * 1.4 * K, r * 0.4 * K, night[0], 0.4); bloom(front, X, Y, r * K); }
      // Candles that float in the air.
      const lights = [[0.23, 0.34, 1], [0.34, 0.2, 0.8], [0.6, 0.16, 0.8], [0.7, 0.36, 1], [0.09, 0.2, 1.3], [0.88, 0.14, 1.3], [0.39, 0.5, 0.7], [0.55, 0.48, 0.7], [0.965, 0.5, 1.2]].map(([x, y, z], n) => { const g = new Pix(7 * z * K, 13 * z * K); for (let k = 0; k < g.h; k++) for (let i = 0; i < g.w; i++) { const u = (i + 0.5) / g.w * 2 - 1; if (k > hash(i, n) * 2 && !(k > g.h - 3 && Math.abs(u) > 0.7)) g.put(i, k, tone(wax, clamp01(0.7 - u * 0.4 + (k < 3 ? 0.3 : 0)))); } return [g.canvas(), Math.round(W * x), hy * y, z, n, g.w, g.h]; });
      const candle = (ctx, t) => lights.forEach(([pic, x, y, z, n, w, h]) => { const Y = Math.round(y + Math.sin(t * 0.8 + n * 1.7) * 3), r = Math.max(1, Math.round(2 * z * K)); ctx.drawImage(pic, x, Y); const m = x + Math.floor(w / 2); for (let i = -r; i <= r; i++) { const a = Math.round((1 - Math.abs(i) / (r + 1)) * r * (2.6 + Math.sin(t * 5 + n + i) * 0.5)); ctx.fillStyle = Math.abs(i) < r * 0.5 ? '#fffbe0' : '#ffb870'; ctx.fillRect(m + i, Y - a, 1, a); } });
      return [p.canvas(), glowing(lights.map(([, x, y, z, , w]) => [x + w / 2, Math.round(y), Math.round(17 * z * K), ink('#ffa860'), 0.5]), 1), candle, front.canvas(), glowing(tips, 0.8), misting(W, base - 9 * K, Math.round(24 * K), '#b8a4e0', 0.36, 102, 3), misting(W, H * 0.7, Math.round(H * 0.26), '#8878cc', 0.26, 103, 5), falling(8, W, H, ['#ff9cc8', '#ec60a8'], -6, 7, 104)];
    },
    pad(px) {
      const stone = inks('#3a2e60', '#56467e', '#7864a0', '#a08cc0', '#ccbce0', '#f0e6f8'), pink = inks('#7c1c5c', '#b83484', '#ec60a8', '#ff9cc8', '#ffd8ea'), night = inks('#1a1644', '#2a2264', '#403488', '#5c4cac', '#8878cc');
      rimPad(px, stone, (u, v, r, x, y) => { const a = Math.atan2(v, u), m = Math.abs((((a / 1.2566) + 0.25) % 1 + 1) % 1 - 0.5) * 2, e = 0.36 + 0.26 * Math.sqrt(1 - Math.min(1, m) ** 2); if (r < 0.13) return ink('#ffe680'); if (r < e) return tone(pink, clamp01(0.3 + r * 0.8 - (m > 0.84 ? 0.24 : 0)), x, y, 0.3); if (r > 0.78) return tone(night, clamp01(0.6 + (((a / 0.2618 + 24) % 1) < 0.3 ? 0.4 : 0)), x, y, 0.2); return tone(night, clamp01(0.36 - (u + v) * 0.14), x, y, 0.35); }, (u, k) => tone(stone, clamp01(0.4 - k * 0.26 - u * 0.2)), { shadow: 0.42 });
    },
  },

  // ---------- Glacia: a ballroom of ice ----------
  'hoenn-league2': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), cx = Math.round(W * 0.47), f = 165 * K, base = Math.round(hy + 5 * K);
      const ice = inks('#2c5c9c', '#4484c0', '#6cace0', '#9cd0f0', '#ccecfa', '#f0fcff', '#ffffff'), deep = inks('#14285c', '#1e3c80', '#2c58a4', '#4480c4', '#70acdc'), silver = inks('#4c6890', '#7c9cbc', '#b0c8dc', '#dcecf4', '#ffffff'), lilac = inks('#5c5cac', '#8c8cd4', '#bcbcf0', '#e4e4fc');
      const lit = (x, y) => clamp01(1.1 - Math.hypot((x - cx) / (W * 0.52), (y - hy * 0.5) / (hy * 1.3)));
      // Tall windows with a night of northern lights between walls of ice.
      const step = 48 * K; for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) { const n = Math.floor((x - cx) / step + 50), u = (((x - cx) / step + 50) % 1 - 0.5) * step, w = 15 * K, t = hy * 0.14, o = t + 22 * K - y, q = o > 0 ? Math.abs(u) + o * o / (22 * K) * 0.66 : Math.abs(u); if (q < w && y < base - 9 * K) { const a = noise(x * 0.016 / K, y * 0.004, 5) * 0.8 + Math.sin(x * 0.05 / K + y * 0.02) * 0.14, g = clamp01(1 - Math.abs(y / hy - 0.32 - a * 0.3) * 3.4); p.put(x, y, q > w - 1.3 * K ? silver[4] : Math.abs(u) < 0.6 || Math.abs(y - hy * 0.5) < 0.6 ? silver[2] : hash(x, y, 6) > 0.99 ? ink('#ffffff') : mixInk(tone(deep, clamp01(0.1 + (y / hy) * 0.4), x, y, 0.5), ink(n & 1 ? '#7cf0d0' : '#b0a4ff'), Math.floor(g * 6) / 6 * 0.6)); } else p.put(x, y, tone(ice, clamp01(0.36 + lit(x, y) * 0.34 + (fbm(x * 0.04 / K, y * 0.09 / K, 6) - 0.5) * 0.5 - (q < w + 1.6 * K ? 0.2 : 0)), x, y, 0.45)); }
      for (let x = 0; x < W; x++) for (let k = 0; k < 8 * K; k++) p.put(x, base - 1 - k, tone(silver, clamp01(0.66 + (k > 6.6 * K ? 0.3 : 0) - (k < 1 ? 0.4 : 0) - (Math.abs(((x / (12 * K)) % 1) - 0.5) + Math.abs(k / (6 * K) - 0.5) < 0.3 ? 0.34 : 0))));
      // Curtains of pale silk.
      for (let n = -5; n < 6; n++) for (const s of [-1, 1]) { const x = cx + n * step; if (n === 0) continue; for (let k = 0; k < hy * 0.72; k++) { const t = k / (hy * 0.72), w = (9 - Math.sin(Math.min(1, t * 1.5) * 1.57) * 5 + (t > 0.7 ? (t - 0.7) * 9 : 0)) * K; for (let i = 0; i < w; i++) p.put(x + s * (15 * K - i), hy * 0.1 + k, tone(lilac, clamp01(0.62 + Math.sin(i * 1.4 / K) * 0.24 - (Math.abs(t - 0.68) < 0.03 ? 0.4 : 0)))); } }
      paintGround(p, base, cx, f, (x, y, X, Z, d) => { const l = clamp01(1.05 - inOval(x, y, cx, hy + 30 * K, W * 0.5, 96 * K)), t = tileAt(X * 0.7071 + Z * 0.7071 + 20, Z * 0.7071 - X * 0.7071 + 20, d, 0.52), a = Math.abs(X), vein = Math.abs(noise(X * 1.4, Z * 1.4, 7) - 0.5); if (Math.abs(a - 1.5) < 0.05 + 0.6 / d) return tone(silver, 0.92); return tone(ice, clamp01(0.42 + l * 0.32 + (Z / d < 0.24 && t.odd ? 0.13 : 0) - (Z / d < 0.24 && t.edge ? 0.16 : 0) + (vein < 0.014 ? 0.3 : 0) + (noise(X * 2, Z * 1.4, 5) - 0.5) * 0.22), x, y, 0.4); });
      paintMirror(p, base, 0.32, 60 * K, 0.8); paintDoors(p, cx, base, K, silver, deep.slice(1), ice.slice(1)); paintLeagueSign(p, W, hy, K, cx, ink('#ffffff'), deep[3], 0.62);
      const front = new Pix(W, H), tips = paintPylons(front, W, hy, K, cx, ice, inks('#3c78dc', '#7cb8f8', '#c8ecff', '#ffffff'), silver);
      const gems = []; for (const [x, y, h, w, l] of [[0.31, 8, 16, 3, -2], [0.325, 9, 10, 2.4, 2], [0.65, 8, 15, 3, 2], [0.635, 9, 10, 2.4, -2], [0.045, 26, 30, 5.4, -5], [0.075, 28, 19, 4.4, 4], [0.965, 22, 28, 5, 5], [0.935, 24, 18, 4, -3]]) gems.push(paintShard(front, W * x, hy + y * K, h * K, w * K, l * K, ice.slice(1)));
      // The chandelier.
      const ly = Math.round(hy * 0.2), lamps = []; for (let k = 0; k < ly; k++) front.put(cx, k, silver[1]); for (const [r, y, n] of [[30, 0, 9], [18, -7, 5]]) { for (let i = Math.floor(-r * K); i <= r * K; i++) { const Y = ly + y * K + Math.sqrt(1 - (i / (r * K + 0.5)) ** 2) * 4 * K; for (let k = 0; k < 2 * K; k++) front.put(cx + i, Y + k, tone(silver, 0.95 - k / (2 * K) * 0.6)); } for (let j = 0; j < n; j++) { const a = (j / (n - 1)) * 2 - 1, X = Math.round(cx + a * r * 0.96 * K), Y = ly + y * K + Math.sqrt(Math.max(0, 1 - a * a * 0.92)) * 4 * K; paintSpike(front, X, Y + 2 * K, 1.8 * K, (7 + (1 - Math.abs(a)) * 5) * K, ice.slice(2), -1, 0.4); front.rect(X - 0.6 * K, Y - 4 * K, 1.4 * K, 4 * K, ice[5]); lamps.push([X, Math.round(Y - 5 * K), Math.round(8 * K), ink('#d8f0ff'), 0.6]); front.put(X, Y - 5 * K, ink('#ffffff')); } }
      return [p.canvas(), front.canvas(), glowing([...lamps, ...tips], 0.8), twinkling([...gems, ...lamps.map(([x, y]) => [x, y]), [cx - 52 * K, hy + 60 * K], [cx + 44 * K, hy + 74 * K]], '#ffffff'), misting(W, base - 6 * K, Math.round(18 * K), '#f0fcff', 0.34, 105, 3), falling(24, W, H, ['#ffffff', '#dcecf4'], -5, 10, 106)];
    },
    pad(px) {
      const ice = inks('#4484c0', '#6cace0', '#9cd0f0', '#ccecfa', '#f0fcff', '#ffffff'), silver = inks('#4c6890', '#7c9cbc', '#b0c8dc', '#dcecf4', '#ffffff'), deep = inks('#1e3c80', '#2c58a4', '#4480c4', '#70acdc');
      rimPad(px, silver, (u, v, r, x, y) => { const a = Math.atan2(v, u); if (r > 0.8) return tone(deep, clamp01(0.5 + (((a / 0.2618 + 24) % 1) < 0.3 ? 0.5 : 0)), x, y, 0.2); if (r > 0.77) return silver[4]; const s = (((a / 1.0472) % 1 + 1) % 1 - 0.5) * 1.0472, o = r * Math.cos(s), q = Math.abs(r * Math.sin(s)); if (r < 0.62 && (q < 0.03 || (o > 0.28 && o < 0.5 && Math.abs(q - (o - 0.28) * 0.8) < 0.03))) return deep[1]; return tone(ice, clamp01(0.62 - (u + v) * 0.12 + (noise(x * 0.12, y * 0.3, 4) - 0.5) * 0.36), x, y, 0.4); }, (u, k, x) => tone(ice, clamp01(0.56 - k * 0.36 - u * 0.2 + (x % 7 < 1 ? 0.2 : 0))), { shadow: 0.3 });
    },
  },

  // ---------- Drake: on the deck of the dragon ship ----------
  'hoenn-league3': {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), p = new Pix(W, H), cx = Math.round(W * 0.47), f = 165 * K, base = Math.round(hy + 8 * K);
      paintSky(sky, hy + 3, inks('#24305c', '#3c4474', '#645c88', '#987494', '#d0948c', '#f4b87c', '#ffe09c'));
      const sea = inks('#142448', '#1c3860', '#2c507c', '#48708c', '#88949c', '#d8b890', '#ffe4b0'), wood = inks('#2c1a18', '#4a2e22', '#6e4630', '#946240', '#ba8454', '#daa874', '#f4d0a0'), gold = inks('#6c4414', '#a87424', '#e0ac3c', '#ffdc74', '#fff6c8'), jade = inks('#0c3438', '#14504c', '#207464', '#38a07c', '#70cc94', '#b8f0b8'), sail = inks('#7c4c4c', '#a87464', '#d4a888', '#f0d4b0', '#fff0d4'), red = inks('#5c1424', '#90242c', '#c84038', '#f07c54');
      paintSun(sky, Math.round(cx + 74 * K), Math.round(hy * 0.78), Math.round(9 * K), ink('#fff4c4'), ink('#ffc878'));
      paintWater(p, Math.round(hy), cx, H, K, sea, { base: 0.6, deep: 0.5 }); for (let y = Math.round(hy); y < hy + 20 * K; y++) for (let i = Math.floor(-12 * K); i < 12 * K; i++) if (hash(i >> 2, y, 6) > 0.5) p.put(cx + 74 * K + i, y, sea[6]);
      // The deck, wider toward the player, with a rail of round posts.
      const half = (y) => 50 * K * Math.min(1, W / (330 * K)) + (y - base) * 2.1;
      paintGround(p, base, cx, f, (x, y, X, Z, d) => { if (Math.abs(x - cx) > half(y)) return 0; const s = 0.23, n = Math.floor(X / s + 60), z = Z * 0.9 + hash(n, 4) * 3, l = clamp01(1.05 - inOval(x, y, cx + 20 * K, hy + 30 * K, W * 0.5, 96 * K)); return tone(wood, clamp01(0.34 + l * 0.32 + (d > 7 ? (hash(n, Math.floor(z), 5) - 0.5) * 0.18 + (noise(X * 28, Z * 2, 6) - 0.5) * 0.2 : 0) - (d > 7 && (joint(X, s, 1 / d) || joint(z, 1, Z / d)) ? 0.24 : 0)), x, y, 0.35); });
      const rail = (s) => { const pts = []; for (let n = 0; n < 9; n++) { const y = base + (n * 2.2 + n * n * 1.5) * K, z = 1 + (y - base) / (62 * K); pts.push([cx + s * half(y), y, z]); if (y > H + 40 * K) break; } for (let i = 1; i < pts.length; i++) { const [ax, ay, az] = pts[i - 1], [bx, by, bz] = pts[i], n = Math.ceil(Math.max(Math.abs(bx - ax), Math.abs(by - ay))); for (let k = 0; k <= n; k++) { const u = k / n, z = az + (bz - az) * u, x = ax + (bx - ax) * u, y = ay + (by - ay) * u; for (let j = 0; j < 3 * z * K; j++) p.put(x, y - 13 * z * K + j, tone(gold, clamp01(0.9 - (j / (3 * z * K)) * 0.7))); for (let j = 0; j < 4 * z * K; j++) p.put(x, y - 3 * z * K + j, tone(wood, clamp01(0.62 - (j / (4 * z * K)) * 0.5))); } } for (const [x, y, z] of pts) { paintColumn(p, x, y - 14 * z * K, y + K, 2.2 * z * K, wood, { lit: -1, base: 0.56 }); paintBall(p, x, y - 15 * z * K, 3 * z * K, gold); } };
      rail(-1); rail(1);
      // The bow: a dragon's head on a long neck, seen from the side against the evening sky.
      const bx = cx, by = base + 1; for (let k = 0; k < 12 * K; k++) { const w = (47 - k * 0.4 / K) * K * Math.min(1, W / (330 * K)); for (let i = Math.floor(-w); i < w; i++) p.put(bx + i, by - k, k > 10 * K ? tone(gold, 0.8 - i / w * 0.1) : tone(wood, clamp01(0.46 - (i / w) * 0.14 - (k % Math.round(4 * K) < 1 ? 0.24 : 0) + (noise(i * 0.05, k, 4) - 0.5) * 0.2))); }
      const neck = (t) => [bx - 14 * K + Math.sin(t * 3.0) * -9 * K + t * 22 * K, by - 10 * K - t * 47 * K], nw = (t) => (10 - t * 4) * K; for (let i = 0; i < 90; i++) { const t = i / 90, [x, y] = neck(t), w = nw(t); for (let j = 0; j < 2 * K; j++) for (let a = Math.floor(-w); a < w; a++) { const u = a / w; p.put(x + a, y + j, u > 0.36 ? tone(gold, clamp01(0.7 - (Math.floor(i / 6) & 1) * 0.24 - u * 0.12)) : tone(jade, clamp01(0.62 - Math.abs(u + 0.2) * 0.5 + (((a >> 1) + (i >> 1)) & 1 ? 0.1 : -0.06)))); } } for (let i = 0; i < 8; i++) { const [x, y] = neck(i / 8 + 0.05), w = nw(i / 8); p.poly([[x - w + K, y + 4 * K], [x - w - 6 * K, y - 4 * K], [x - w + K, y - 3 * K]], (a, b) => tone(red, 0.8 - (b - y) / (12 * K))); }
      const [hx, hy0] = neck(1), P = (l) => l.map(([a, b]) => [hx + a * K, hy0 + b * K]); p.poly(P([[-9, 6], [-10, -4], [-4, -10], [6, -10], [14, -6], [25, -4], [27, 0], [24, 2], [12, 2], [6, 7]]), (x, y) => tone(jade, clamp01(0.78 - ((y - hy0 + 10 * K) / (17 * K)) * 0.5), x, y, 0.3)); p.poly(P([[5, 6], [12, 4], [23, 6], [21, 9], [10, 10], [2, 10]]), (x, y) => tone(jade, clamp01(0.6 - ((y - hy0 - 4 * K) / (6 * K)) * 0.4), x, y, 0.3)); p.poly(P([[10, 2], [22, 2], [20, 5], [10, 5]]), red[1]); for (let i = 0; i < 4; i++) p.poly(P([[12 + i * 3, 2], [14 + i * 3, 2], [13 + i * 3, 4.6]]), ink('#fff8e8')); for (const [l, c] of [[[[-3, -9], [-15, -20], [-19, -19], [-8, -5]], gold], [[[3, -10], [-5, -23], [-9, -23], [-2, -8]], gold]]) p.poly(P(l), (x, y) => tone(c, clamp01(0.5 + (hy0 - y) / (40 * K)))); paintBall(p, hx + 6 * K, hy0 - 5 * K, 2.4 * K, inks('#c83020', '#ffb040', '#fff4b0')); p.rect(hx + 6 * K, hy0 - 6 * K, 1, 3 * K, wood[0]); for (let k = 0; k < 17 * K; k++) p.put(hx + 24 * K + k * 0.4 + Math.sin(k * 0.26 / K) * 2 * K, hy0 - 2 * K + k * 0.7, gold[3]);
      // Masts with sails and ropes.
      const fit = Math.min(1, W / (400 * K) + 0.12), front = new Pix(W, H); for (const [d, y, w, sw] of [[-118, 24, 4.6, 40], [122, 22, 4.6, 40]]) { const X = cx + d * K * fit, Y = hy + y * K; paintColumn(p, X, -4, Y, w * K, wood, { lit: d < 0 ? 1 : -1, base: 0.5, grain: 0.4 }); for (const b of [0.3, 0.86]) paintBand(p, X, Y * b, w * 1.3 * K, 3 * K, gold); const top = 7 * K, h = hy * 0.56; for (let k = 0; k < h; k++) { const t = k / h, a = sw * K * (0.92 + Math.sin(t * 3.14) * 0.12); for (let i = Math.floor(-a); i < a; i++) { const u = i / a; if (k > h - 1 - (1 - Math.sin((u * 0.5 + 0.5) * 3.14)) * 7 * K) continue; const c = Math.hypot(u * 1.1, (t - 0.5) * 1.5), mark = (c < 0.42 && c > 0.34) || (Math.abs(u * 1.1) < 0.3 && Math.abs((t - 0.5) * 1.5 - Math.sin(u * 9) * 0.1) < 0.07); p.put(X + i, top + k, mark ? red[2] : tone(sail, clamp01(0.42 + Math.sin(t * 3.14) * 0.34 - u * (d < 0 ? -0.16 : 0.16) - (Math.abs(((u + 1) * 2.5) % 1) < 0.05 ? 0.16 : 0)), i & 3, k & 3, 0.35)); } } for (let i = Math.floor(-sw * 1.06 * K); i < sw * 1.06 * K; i++) for (let k = 0; k < 3 * K; k++) p.put(X + i, top - 2 * K + k, tone(wood, 0.8 - k / (3 * K) * 0.5)); p.line(X - sw * K, top, X - sw * 0.4 * K, Y - 6 * K, wood[1]); p.line(X + sw * K, top, X + sw * 0.4 * K, Y - 6 * K, wood[1]); }
      paintLeagueSign(p, W, hy, K, cx, gold[3], wood[0], 0.66); for (const [d, y, r] of [[-90, 34, 8], [150, 52, 11]]) { const X = cx + d * K * fit, Y = hy + y * K; paintShade(p, X + 2, Y, r * 1.3 * K, r * 0.36 * K, wood[0], 0.5); for (let k = 0; k < r * 2.1 * K; k++) { const t = k / (r * 2.1 * K), w = r * K * (0.84 + Math.sin(t * 3.14) * 0.2); for (let i = Math.floor(-w); i < w; i++) p.put(X + i, Y - k, Math.abs(t - 0.2) < 0.05 || Math.abs(t - 0.8) < 0.05 ? tone(gold, 0.6 - i / w * 0.3) : tone(wood, clamp01(0.6 - (i / w) * 0.34 - ((i + 90) % Math.round(r * 0.4 * K) < 1 ? 0.2 : 0)))); } }
      const lamps = [], tips = paintPylons(front, W, hy, K, cx, wood.slice(1), jade.slice(2), gold, [[156, 1.3]]); lamps.push(...tips, [hx + 6 * K, hy0 - 5 * K, Math.round(9 * K), ink('#ffb040'), 0.6]);
      const spots = []; for (let i = 0; i < 40; i++) { const y = hy + 3 * K + hash(i, 2, 4) * (H - hy) * 0.5, x = hash(i, 1, 4) * W; if (y < base || Math.abs(x - cx) > half(y) + 8 * K) spots.push([x, y, (3 + hash(i, 3, 4) * 7) * K]); }
      return [sky.canvas(), cloudBank(W, hy, 6, [0.5, 0.36], 70 * K, inks('#645c88', '#987494', '#d0948c', '#f4b88c', '#ffe4b4'), 1070, 3), p.canvas(), glinting(spots, ['#ffe4b0', '#f4b87c']), front.canvas(), glowing(lamps, 0.8), floating(18, W * 0.1, hy * 0.4, W * 0.8, H * 0.5, ['#ffdc74', '#ffe4b0'], 0.04, 107)];
    },
    pad(px) {
      const wood = inks('#4a2e22', '#6e4630', '#946240', '#ba8454', '#daa874', '#f4d0a0'), gold = inks('#6c4414', '#a87424', '#e0ac3c', '#ffdc74', '#fff6c8'), jade = inks('#0c3438', '#14504c', '#207464', '#38a07c', '#70cc94');
      rimPad(px, gold, (u, v, r, x, y) => { if (r < 0.6) { if (r > 0.55) return gold[3]; const eye = Math.abs(v) < 0.26 * (1 - (u / 0.46) ** 2); if (eye) return Math.abs(u) < 0.05 + 0.03 * (1 - Math.abs(v) * 4) ? wood[0] : tone(gold, clamp01(0.85 - Math.abs(u) * 0.9), x, y, 0.3); const s = ((((x >> 1) + (y >> 0) * 2) % 7) + 7) % 7 < 1; return tone(jade, clamp01(0.5 - (u + v) * 0.16 + (s ? 0.2 : 0)), x, y, 0.3); } const row = Math.floor((v + 1) * 5); if (((v + 1) * 5) % 1 < 0.12) return wood[0]; return tone(wood, clamp01(0.6 + (hash(row, 5) - 0.5) * 0.18 + (noise(x * 0.09, y * 1.7, 4) - 0.5) * 0.3), x, y, 0.35); }, (u, k, x) => tone(wood, clamp01(0.42 - k * 0.26 - u * 0.2 - (x % 13 < 1 ? 0.3 : 0))), { shadow: 0.36 });
    },
  },

  // ---------- Champion Wallace: the hall of water ----------
  'hoenn-league': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), cx = Math.round(W * 0.47), f = 165 * K, base = Math.round(hy + 5 * K);
      const teal = inks('#083848', '#0c5464', '#147884', '#2ca0a4', '#64c8c0', '#a8e8dc', '#e4fcf4'), aqua = inks('#083468', '#0c5090', '#1878b8', '#3ca4d4', '#80d0e8', '#c4f0f8', '#ffffff'), pearl = inks('#8888a8', '#b4b4c8', '#d8d8e4', '#f0f0f6', '#ffffff'), gold = inks('#7c5418', '#b88428', '#f0bc48', '#ffe48c', '#fffad0'), violet = inks('#342464', '#50389c', '#7c5cc8', '#b094ec');
      const lit = (x, y) => clamp01(1.12 - Math.hypot((x - cx) / (W * 0.52), (y - hy * 0.5) / (hy * 1.3)));
      paintBlocks(p, 0, base, 26 * K, 12 * K, teal, (x, y) => 0.2 + lit(x, y) * 0.46, 8);
      // Great falls between pearl columns, below a frieze of waves.
      const fit = Math.min(1, W / (400 * K) + 0.1), falls = [[-128, 40], [128, 40], [-196, 34], [196, 34], [-70, 24], [70, 24]].map(([d, w]) => [Math.round(cx + d * K * fit - (w * K) / 2), Math.round(15 * K), base + 2, Math.round(w * K)]);
      for (const [x, a, b, w] of falls) for (let y = a; y < b; y++) for (let i = 0; i < w; i++) p.put(x + i, y, i < 1.4 * K || i > w - 1.4 * K ? teal[0] : tone(aqua, clamp01(0.46 + (noise(i * 0.5, y * 0.028, x) - 0.5) * 0.86 + (y - a < 3 ? 0.3 : 0)), i & 3, y & 3, 0.3));
      for (const d of [-164, -96, -44, 44, 96, 164]) { const x = cx + d * K * fit; paintColumn(p, x, 14 * K, base, 5.6 * K, pearl, { base: 0.62, flutes: 8 }); paintBand(p, x, 14 * K, 8 * K, 4 * K, gold, -1, 0.62); paintBand(p, x, base - 6 * K, 8 * K, 6 * K, gold, -1, 0.56); }
      for (let x = 0; x < W; x++) for (let k = 0; k < 15 * K; k++) { const u = ((x - cx) / (17 * K) % 1 + 1) % 1, w = 0.5 + Math.sin(u * 6.28) * 0.26, v = k / (12 * K); p.put(x, k, k > 12.4 * K ? gold[k > 14 * K ? 1 : 3] : Math.abs(v - w) < 0.08 ? gold[3] : tone(v > w ? aqua : violet, clamp01(0.4 + v * 0.3), x, k, 0.3)); }
      // The window above the door: a drop of water in glass.
      const wy = Math.round(12 * K), wr = 11 * K; for (let j = Math.floor(-wr); j <= wr; j++) for (let i = Math.floor(-wr); i <= wr; i++) { const q = Math.hypot(i, j) / wr, a = Math.atan2(j, i); if (q > 1) continue; const v = j / wr, u = i / wr, drop = v > -0.66 && Math.hypot(u, v - 0.16) < (v < 0.16 ? 0.44 * (1 - ((0.16 - v) / 0.82) ** 1.3) : 0.44); p.put(cx + i, wy + j, q > 0.86 ? tone(gold, clamp01(0.7 - (i + j) / wr * 0.24)) : drop ? tone(aqua, clamp01(0.72 - u * 0.7 - v * 0.2)) : Math.abs((((a / 0.7854) % 1) + 1) % 1 - 0.5) > 0.45 ? gold[1] : tone(violet, clamp01(0.62 - q * 0.2), i & 3, j & 3, 0.3)); }
      // Pools at both sides, a shining walk with a blue carpet of tiles in the middle.
      const half = (y) => 54 * K * Math.min(1, W / (330 * K)) + (y - base) * 1.62;
      paintGround(p, base, cx, f, (x, y, X, Z, d) => {
        const e = half(y) - Math.abs(x - cx), l = clamp01(1.05 - inOval(x, y, cx, hy + 28 * K, W * 0.48, 96 * K)), w = 3.4 * K + d * 0.07;
        if (e < 0) { const n = noise(X * 3 + noise(X, Z, 3) * 2, Z * 8, 4) * 0.6 + noise(X * 8, Z * 22, 5) * 0.4; return e > -2.4 ? aqua[0] : tone(aqua, clamp01(0.36 + l * 0.2 + (n - 0.5) * 0.5), x, y, 0.45); } if (e < w) return e < w * 0.24 ? gold[1] : e < w * 0.8 ? tone(gold, 0.72) : gold[1];
        const t = tileAt(X, Z, d, 0.56), a = Math.abs(X), vein = Math.abs(noise(X * 1.6, Z * 1.6, 7) - 0.5); if (Math.abs(a - 0.8) < 0.03 + 0.5 / d) return gold[3]; if (a < 0.8) { const m = ((Z * 2.2 + Math.sin(X * 7.8) * 0.12) % 1 + 1) % 1; return tone(aqua, clamp01(0.3 + l * 0.24 + (Z / d < 0.16 && m < 0.16 ? 0.4 : 0)), x, y, 0.4); }
        return tone(pearl, clamp01(0.4 + l * 0.34 + (t.odd ? 0.1 : 0) - (t.edge ? 0.24 : 0) - (vein < 0.016 ? 0.14 : 0)), x, y, 0.4);
      });
      paintMirror(p, base, 0.26, 48 * K, 1); paintGlow(p, cx, hy * 0.66, 50 * K, 44 * K, teal[6], 0.3); paintDoors(p, cx, base, K, gold, aqua.slice(0, 4), aqua.slice(2)); paintLeagueSign(p, W, hy, K, cx, gold[4], aqua[0], 0.74);
      const front = new Pix(W, H), tips = paintPylons(front, W, hy, K, cx, pearl, aqua.slice(2), gold, [[84, 0.72], [158, 1.36]]);
      const spots = []; for (let i = 0; i < 50; i++) { const y = base + 3 * K + hash(i, 2, 3) ** 1.3 * (H - base - 5 * K), s = i & 1 ? 1 : -1, x = cx + s * (half(y) + hash(i, 1, 3) * 90 * K + 8 * K); if (x > 0 && x < W) spots.push([x, y, (3 + hash(i, 3, 3) * 8) * K]); }
      // Jets that rise from the pools.
      const jets = [[-104, 13, 1], [108, 12, 1], [-190, 34, 1.6], [196, 32, 1.6]].map(([d, y, z]) => [cx + d * K * fit, hy + y * K, z * K]).filter(([x, y]) => Math.abs(x - cx) > half(y) + 5 * K), spraying = (ctx, t) => { jets.forEach(([x, y, z], n) => { for (let i = 0; i < 24; i++) { const u = (hash(i, n, 5) + t * 0.5) % 1, v = (hash(i, n, 6) - 0.5) * 2; ctx.globalAlpha = 0.9 - u * 0.4; ctx.fillStyle = i % 3 ? '#ffffff' : '#80d0e8'; ctx.fillRect(Math.round(x + v * u * 11 * z), Math.round(y - Math.sin(u * 3.14) * 23 * z * (0.8 + hash(i, n, 7) * 0.3)), 1, 2); } }); ctx.globalAlpha = 1; };
      return [p.canvas(), ...falls.map(([x, a, b, w], i) => pouring(x + 2, a, b, w - 4, ['#ffffff', '#c4f0f8', '#80d0e8'], 1080 + i)), glinting(spots, ['#ffffff', '#c4f0f8']), rippling(jets.map(([x, y, z]) => [x, y, 13 * z]), '#ffffff', 0.5), spraying, front.canvas(), glowing([...tips, [cx, wy, Math.round(wr * 1.7), ink('#a8e8f8'), 0.4]], 0.7), misting(W, base - 10 * K, Math.round(18 * K), '#e4fcfc', 0.36, 108, 3), twinkling([[cx - 66 * K, hy + 58 * K], [cx + 60 * K, hy + 80 * K], [cx, wy - 8 * K], ...tips.map(([x, y]) => [x - 2, y - 2])], '#ffffff'), floating(26, W * 0.1, hy * 0.3, W * 0.8, H * 0.55, ['#ffffff', '#fffad0'], 0.035, 108)];
    },
    pad(px) {
      const pearl = inks('#8888a8', '#b4b4c8', '#d8d8e4', '#f0f0f6', '#ffffff'), aqua = inks('#083468', '#0c5090', '#1878b8', '#3ca4d4', '#80d0e8', '#c4f0f8'), gold = inks('#7c5418', '#b88428', '#f0bc48', '#ffe48c', '#fffad0');
      rimPad(px, gold, (u, v, r, x, y) => { const a = Math.atan2(v, u); if (r > 0.8) return tone(pearl, clamp01(0.62 - (u + v) * 0.14 - (((a / 0.2618 + 24) % 1) < 0.12 ? 0.4 : 0)), x, y, 0.2); if (r > 0.76) return gold[2]; const drop = v > -0.44 && Math.hypot(u, v - 0.14) < (v < 0.14 ? 0.3 * (1 - ((0.14 - v) / 0.58) ** 1.3) : 0.3); if (drop) return tone(aqua, clamp01(0.92 - u * 0.7 - v * 0.2), x, y, 0.3); const w = Math.abs(((v * 4 + Math.sin(u * 8) * 0.24) % 1 + 1) % 1 - 0.5); return tone(aqua, clamp01(0.36 - (u + v) * 0.12 + (w < 0.07 ? 0.24 : 0)), x, y, 0.35); }, (u, k) => tone(pearl, clamp01(0.5 - k * 0.36 - u * 0.2)), { shadow: 0.36, thick: 7 });
    },
  },
});
