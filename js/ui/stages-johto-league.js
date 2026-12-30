// The battle stages of Johto's League: johto-league0 (Will), 1 (Koga), 2 (Bruno), 3 (Karen) and johto-league (Champion
// Lance). They follow the rooms of HeartGold and SoulSilver, which share ribs at the sides and a gate at the back.

// The ribs that bow over a room from both sides, far ones first.
function paintRibs(px, W, hy, K, cx, pal, trim, list = [[74, 0.62], [104, 0.92], [150, 1.4]]) {
  const fit = Math.min(1, (W * 0.5) / (165 * K));
  for (const [d, z] of list) for (const s of [-1, 1]) {
    const w = 6 * z * K, foot = hy + (z * z * 17 - 1) * K, top = -6, h = foot - top, x0 = d * K * (0.45 + 0.55 * fit);
    if (px.get(Math.round(cx + s * x0), Math.round(foot + 1))) paintShade(px, cx + s * x0, foot, w * 2, w * 0.4, pal[0], 0.5);
    for (let k = 0; k < h; k++) {
      const t = k / h, x = cx + s * (x0 + Math.sin(t * 3.14) * 9 * z * K - t * t * 20 * z * K), ring = (k / (9 * z * K)) % 1, r = w * (1 + (ring < 0.22 ? 0.14 : 0));
      for (let i = Math.floor(-r); i < r; i++) { const u = (i + 0.5) / r; px.put(x + i, foot - k, tone(ring < 0.22 ? trim : pal, clamp01(0.5 - s * u * 0.36 - (ring < 0.04 ? 0.3 : 0) + (ring > 0.18 && ring < 0.22 ? 0.16 : 0) - u * u * 0.12 + (hash(i + 40, k >> 2, 5) - 0.5) * 0.08), i & 3, k & 3, 0.3)); }
    }
    for (let k = 0; k < 7 * z * K; k++) { const r = w * (1.55 - (k / (7 * z * K)) * 0.35); for (let i = Math.floor(-r); i < r; i++) px.put(cx + s * x0 + i, foot - k, tone(trim, clamp01(0.58 - s * (i / r) * 0.34 + (k > 5.6 * z * K ? 0.3 : 0) - (k < 1 ? 0.3 : 0)))); }
  }
}
// The gate at the back: a round frame with a door like a barrel, on a step.
function paintGate(px, x, y, K, frame, door, gem) {
  const w = 15 * K, h = 36 * K;
  paintBox(px, x - 27 * K, y + 2 * K, 54 * K, 3 * K, 0, frame, (u, v) => (v > 0.6 ? 0.95 : 0.5 - Math.abs(u - 0.5) * 0.4));
  for (let j = 0; j < h + 7 * K; j++) for (let i = Math.floor(-w - 7 * K); i < w + 7 * K; i++) {
    const over = j - (h - w), q = over > 0 ? Math.hypot(i, over) : Math.abs(i), o = q - w;
    if (o > 6 * K) continue;
    if (o > 0) { px.put(x + i, y - 1 - j, tone(frame, clamp01((o < 1.4 * K ? 0.26 : o > 4.8 * K ? 0.42 : 0.74) - (i / w) * 0.14 - ((over > 0 ? Math.abs(((Math.atan2(over, i) * 3.2) % 1) - 0.5) > 0.44 : (j % (8 * K)) < 1) ? 0.26 : 0)), i & 3, j & 3, 0.3)); continue; }
    const u = i / w, band = [0.12, 0.5, 0.86].some((b) => Math.abs(j / h - b) < 0.045), stave = Math.abs(((Math.asin(Math.max(-1, Math.min(1, u))) * 3.4 + 20) % 1) - 0.5) > 0.42;
    px.put(x + i, y - 1 - j, band ? tone(frame, clamp01(0.6 - u * 0.3 - u * u * 0.3)) : tone(door, clamp01(0.62 - u * 0.2 - u * u * 0.42 - (stave ? 0.24 : 0) + (noise(i * 0.8, j * 0.06, 5) - 0.5) * 0.24), i & 3, j & 3, 0.3));
  }
  paintBall(px, x, y - h * 0.5, 4 * K, gem);
}
// The sign of the League lying on the floor: a Poké Ball in an oval. a: its lines, b: the space inside.
function paintFloorBall(px, cx, cy, rx, ry, a, b, k = 0.8) {
  for (let j = Math.floor(-ry); j <= ry; j++) for (let i = Math.floor(-rx); i <= rx; i++) { const q = Math.hypot(i / rx, j / ry), v = Math.abs(j / ry); if (q > 1) continue; const line = q > 0.88 || (v < 0.06 && q > 0.3) || (q < 0.34 && q > 0.22); px.tint(cx + i, cy + j, line ? a : b, line ? k : k * 0.45); }
}

Object.assign(STAGES, {
  // ---------- Will: pale tiles in a violet nowhere ----------
  'johto-league0': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), cx = Math.round(W * 0.48), f = 165 * K, base = Math.round(hy + 6 * K);
      const space = inks('#0c0824', '#181040', '#2a1c66', '#443092', '#6850c0', '#9c84e8'), pale = inks('#5c4c8c', '#8878b8', '#b0a2d8', '#d0c6ee', '#e8e2fa', '#fcfaff'), violet = inks('#2c1a5c', '#4c3090', '#7450c4', '#a47cec', '#d0b4ff', '#f4e8ff'), gold = inks('#8a5c20', '#c89438', '#f4cc60', '#fff0b0');
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = Math.hypot((x - cx) / (W * 0.5), (y - hy * 0.7) / (hy * 1.25)), a = Math.atan2((y - hy * 0.7) * 1.8, x - cx), sw = Math.sin(a * 3 + q * 7) * 0.5 + 0.5; let v = clamp01(0.62 - q * 0.5) + (sw - 0.5) * 0.16 + (fbm(x * 0.03, y * 0.05, 4) - 0.5) * 0.42; p.put(x, y, tone(space, clamp01(v), x, y, 0.6)); }
      for (let i = 0; i < 90; i++) { const x = Math.floor(hash(i, 1, 3) * W), y = Math.floor(hash(i, 2, 3) * H); p.put(x, y, violet[3 + (i % 3)]); }
      const q = new Pix(W, H);
      // The floor hangs in the dark: tiles with a white battlement as a rim.
      const edge = (d) => 1.5 * d + 34 * K, on = (x, y) => y >= base && Math.abs(x - cx) < edge(y - base + 1);
      paintGround(q, base, cx, f, (x, y, X, Z, d) => {
        const e = edge(y - base + 1) - Math.abs(x - cx); if (e < 0) return 0; const t = tileAt(X, Z, d, 0.46), g = clamp01(1.1 - inOval(x, y, cx, hy + 22 * K, W * 0.4, 80 * K));
        if (e < 3 * K + d * 0.07) return tone(pale, clamp01(0.95 - (e < 1.5 ? 0.5 : 0))); if (e < 4.4 * K + d * 0.1) return violet[1];
        return tone(pale, clamp01(0.44 + g * 0.2 + (t.odd ? 0.13 : 0) - (t.edge ? 0.26 : 0) + (noise(X * 3, Z * 3, 5) - 0.5) * 0.14), x, y, 0.4);
      });
      for (let y = base; y < H; y++) for (const s of [-1, 1]) { const d = y - base + 1, x = Math.round(cx + s * edge(d)), z = f / d, up = (z / 0.3) % 1 < 0.55, h = up ? 1.5 * K + d * 0.075 : 0; for (let k = 0; k < h; k++) for (let i = 0; i < 2.4 * K + d * 0.05; i++) q.put(x - s * i, y - k, tone(pale, k > h - 2 ? 1 : 0.62 - (s > 0 ? 0.16 : 0))); }
      for (let i = Math.floor(-34 * K); i < 34 * K; i++) if (Math.floor((i + 340 * K) / (4 * K)) & 1) for (let k = 0; k < 3 * K; k++) q.put(cx + i, base - k, pale[k > 2 * K ? 5 : 4]);
      // The wall with the gate stands on it.
      const ww = 40 * K, wt = Math.round(hy * 0.2); for (let y = wt; y < base; y++) for (let i = Math.floor(-ww); i < ww; i++) { const m = Math.floor((i + 400 * K) / (5 * K)) & 1; if (y < wt + 4 * K && m) continue; const row = Math.floor((y - wt) / (7 * K)), X = (i / (11 * K) + (row & 1) * 0.5 + 50) % 1; q.put(cx + i, y, tone(violet, clamp01(0.4 + (1 - Math.abs(i) / ww) * 0.2 - ((y - wt) % (7 * K) < 1 || X * 11 * K < 1 ? 0.24 : 0) + (y < wt + 5.5 * K ? 0.3 : 0)), i & 3, y & 3, 0.3)); }
      paintGate(q, cx, base, K, pale, violet, gold);
      paintFloorBall(q, cx, hy + 52 * K, 42 * K, 13 * K, violet[2], violet[4], 0.72); const ribs = new Pix(W, H); paintRibs(ribs, W, hy, K, cx, violet, pale);
      // Cubes of light turn in the air.
      const cubes = [[0.2, 0.42, 11, 0], [0.8, 0.36, 13, 1], [0.32, 0.2, 7, 2], [0.655, 0.18, 7, 3], [0.93, 0.7, 10, 4], [0.05, 0.76, 11, 5]].map(([x, y, r, n]) => [_frames(24, (k) => { const R = Math.round(r * K), g = new Pix(R * 2 + 5, R * 2 + 5), c = R + 2, a0 = (k / 24) * 1.5708, pts = [-1, 1].map((v) => [0, 1, 2, 3].map((i) => { const a = a0 + i * 1.5708; return [c + Math.cos(a) * R * 0.86, c + v * R * 0.62 + Math.sin(a) * R * 0.3, Math.sin(a)]; })); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; for (const e of [[pts[0][i], pts[0][j]], [pts[1][i], pts[1][j]], [pts[0][i], pts[1][i]]]) { const front = e[0][2] + e[1][2] > 0; g.line(e[0][0], e[0][1], e[1][0], e[1][1], violet[front ? 5 : 3]); if (front) g.line(e[0][0] + 1, e[0][1], e[1][0] + 1, e[1][1], violet[4]); } } paintBall(g, c, c, R * 0.24, violet.slice(3)); return g; }), Math.round(W * x), Math.round(hy * y), n, r * K]);
      const turning = (ctx, t) => cubes.forEach(([pics, x, y, n, r]) => ctx.drawImage(pics[Math.floor(t * 5 + n * 5) % 24], Math.round(x - r), Math.round(y - r + Math.sin(t * 0.7 + n * 1.3) * 3)));
      return [p.canvas(), twinkling(Array.from({ length: 16 }, (_, i) => [hash(i, 5, 2) * W, hash(i, 6, 2) * hy * 0.9]), '#f4e8ff'), ribs.canvas(), q.canvas(), glowing(cubes.map(([, x, y, , r]) => [x, y, r * 2.2, violet[3], 0.32]), 0.8), turning, floating(26, W * 0.1, hy * 0.3, W * 0.8, H * 0.6, ['#d0b4ff', '#ffffff'], 0.05, 6)];
    },
    pad(px) {
      const pale = inks('#8878b8', '#b0a2d8', '#d0c6ee', '#e8e2fa', '#fcfaff'), violet = inks('#2c1a5c', '#4c3090', '#7450c4', '#a47cec', '#d0b4ff', '#f4e8ff');
      rimPad(px, pale, (u, v, r, x, y) => { const a = Math.atan2(v, u); if (r > 0.76) return (((a / 0.2618 + 24) % 1) < 0.5) ? pale[4] : violet[2]; if (r > 0.72) return violet[0]; const eye = Math.abs(v) < 0.34 * (1 - (u / 0.6) ** 2); if (eye) return Math.hypot(u, v) < 0.14 ? violet[0] : Math.hypot(u, v) < 0.27 ? violet[3] : pale[4]; return tone(violet, clamp01(0.5 - (u + v) * 0.12 + (Math.abs((r * 9) % 1 - 0.5) < 0.1 ? 0.14 : 0)), x, y, 0.35); }, (u, k) => tone(violet, clamp01(0.5 - u * 0.26 - k * 0.3)), { shadow: 0.36 });
    },
  },

  // ---------- Koga: the blue wood with its poison pools ----------
  'johto-league1': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(7101), cx = Math.round(W * 0.48), f = 165 * K, base = Math.round(hy + 5 * K);
      const leaf = inks('#071426', '#0c223a', '#143652', '#1f506c', '#34708a', '#5898a8'), bark = inks('#080e1a', '#111c2c', '#1d2e40', '#2e4656', '#486470'), cob = inks('#1c2632', '#2c3a48', '#435462', '#60727e', '#82949c', '#a8b8bc'), rug = inks('#4c2438', '#6e3850', '#94506c', '#b87088', '#d898a8'), slime = inks('#0c3a20', '#146030', '#2a9040', '#5cc850', '#a4f070', '#e4ffb8'), rib = inks('#0c1c30', '#16324c', '#24506c', '#3a7488', '#64a0a8', '#a0d0cc');
      const lit = (x, y) => clamp01(1.15 - Math.hypot((x - cx) / (W * 0.42), (y - hy * 0.55) / hy));
      for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) p.put(x, y, tone(leaf, clamp01(0.04 + lit(x, y) * 0.42 + (fbm(x * 0.05, y * 0.07, 5) - 0.5) * 0.4), x, y, 0.5));
      // Trunks and leaves, layer before layer.
      for (let n = 0; n < 2; n++) { for (let i = 0; i < 13; i++) { const x = W * (i + roll(0.15, 0.85)) / 13; if (Math.abs(x - cx) < (32 - n * 2) * K) continue; paintColumn(p, x, -2, base, (2.4 + n * 2.6 + roll(0, 1.6)) * K, bark, { lit: x < cx ? 1 : -1, base: 0.3 + n * 0.12 + lit(x, hy * 0.5) * 0.2, grain: 0.5, seed: i + n * 20 }); } for (let i = 0; i < 13; i++) { const x = W * (i + roll(0, 1)) / 13, side = Math.abs(x - cx) / (W * 0.5); paintLeaves(p, x, hy * (0.05 + side * 0.12 + n * 0.02), 22 * K, 10 * K, n ? leaf : leaf.slice(0, 5), 7110 + i + n * 20, 0.4); } }
      for (let i = 0; i < 19; i++) { const x = W * (i + 0.5) / 19 + roll(-3, 3); if (Math.abs(x - cx) > 27 * K) paintLeaves(p, x, base - 4 * K, 15 * K, 7.5 * K, leaf, 7150 + i, 0.5); }
      // Round cobbles, a rug of dusty rose, and pools of poison.
      const pools = (H > W ? [[0.13, 19, 27, 5.6], [0.9, 62, 32, 10], [0.16, 112, 40, 14]] : [[0.16, 19, 40, 5.6], [0.86, 82, 54, 9], [0.985, 21, 30, 4], [0.03, 50, 34, 8]]).map(([x, y, a, b]) => [W * x, hy + y * K, a * K, b * K]);
      const pool = (x, y) => { let q = 9; for (const [a, b, rx, ry] of pools) q = Math.min(q, Math.hypot((x - a) / rx, (y - b) / ry)); return q > 1.5 ? q : q + (noise(x * 0.09, y * 0.2, 5) - 0.5) * 0.34; };
      paintGround(p, base, cx, f, (x, y, X, Z, d) => {
        const a = Math.abs(X), l = clamp01(1.1 - inOval(x, y, cx, hy + 26 * K, W * 0.42, 90 * K)), e = pool(x, y);
        if (e < 1) return e > 0.93 ? slime[4] : tone(slime, clamp01(0.42 + (1 - e) * 0.16 + (Math.abs((noise(x * 0.06, y * 0.24, 7) * 5) % 1 - 0.5) < 0.1 ? 0.3 : 0)), x, y, 0.4);
        if (a < 0.86) { if (a > 0.8) return rug[1]; if (a > 0.72) return tone(inks('#7c5a34', '#b08c54', '#dcc088'), 0.4 + l * 0.4, x, y, 0.3); const m = Math.abs((((X * 2.6) % 1) + 1) % 1 - 0.5) + Math.abs((Z * 2.2) % 1 - 0.5); return tone(rug, clamp01(0.36 + l * 0.32 + (Z / d < 0.2 && m < 0.24 ? 0.24 : 0) + (noise(X * 20, Z * 20, 4) - 0.5) * 0.12), x, y, 0.4); }
        const [w, id] = d > 7 ? pebble(X * 3.4, Z * 3.4, 71) : [1, 0.5]; return tone(cob, clamp01(0.3 + l * 0.3 + (id - 0.5) * 0.26 - (w < 0.12 ? 0.34 : 0) + (e < 1.3 ? -0.08 : 0)), x, y, 0.4);
      });
      paintGlow(p, cx, hy * 0.66, 58 * K, 42 * K, rib[4], 0.34); paintGate(p, cx, base, K, rib, inks('#1c1428', '#382440', '#5c3c60', '#84607c', '#b4909c'), slime.slice(1)); paintRibs(p, W, hy, K, cx, rib, inks('#1c1830', '#3c2c50', '#604878', '#8c6ca0', '#c0a0c8'));
      paintFloorBall(p, cx, hy + 52 * K, 40 * K, 12 * K, ink('#f0c8c8'), rug[1], 0.6);
      const spots = pools.flatMap(([a, b, rx, ry], i) => [[a - rx * 0.4, b, rx * 0.2], [a + rx * 0.3, b + ry * 0.4, rx * 0.16], [a + rx * 0.05, b - ry * 0.45, rx * 0.14]]);
      const bubbling = (ctx, t) => { pools.forEach(([a, b, rx, ry], i) => { for (let k = 0; k < 4; k++) { const c = t * 0.45 + hash(i, k, 5), n = Math.floor(c), u = c - n, x = Math.round(a + (hash(n, k, i + 7) - 0.5) * rx * 1.1), y = Math.round(b + (hash(n, k, i + 9) - 0.5) * ry * 0.9), r = Math.max(1, Math.round(u * (1.4 + ry * 0.14))); if (u > 0.92) continue; ctx.fillStyle = '#146030'; ctx.fillRect(x - r, y, r * 2 + 1, 1); ctx.fillStyle = '#5cc850'; ctx.fillRect(x - r, y - r, r * 2 + 1, r); ctx.fillStyle = '#e4ffb8'; ctx.fillRect(x - r + 1, y - r, 1, 1); } }); };
      const flies = (ctx, t) => { for (let i = 0; i < 9; i++) { const x = Math.round(W * hash(i, 1, 8) + Math.sin(t * 0.5 + i * 2) * 12), y = Math.round(hy * (0.3 + hash(i, 2, 8) * 0.8) + Math.sin(t * 0.8 + i) * 5), a = 0.5 + 0.5 * Math.sin(t * 1.3 + i * 1.8); ctx.globalAlpha = a * 0.35; ctx.fillStyle = '#5cc850'; ctx.fillRect(x - 1, y - 1, 3, 3); ctx.globalAlpha = a; ctx.fillStyle = '#e4ffb8'; ctx.fillRect(x, y, 1, 1); } ctx.globalAlpha = 1; };
      return [p.canvas(), glinting(spots, ['#e4ffb8', '#a4f070']), bubbling, glowing(pools.map(([a, b, rx]) => [Math.round(a), Math.round(b), rx * 0.9, slime[3], 0.26]), 0.8), misting(W, hy - 4 * K, 34 * K, '#3c8c78', 0.4, 7, 4), flies];
    },
    pad(px) { stonePad(px, inks('#1c2632', '#2c3a48', '#435462', '#60727e', '#82949c', '#a8b8bc', '#d4e0dc'), 0.52); },
  },

  // ---------- Bruno: stone over a sea of fire ----------
  'johto-league2': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), cx = Math.round(W * 0.48), f = 165 * K, base = Math.round(hy + 5 * K);
      const wall = inks('#220c0c', '#3c1612', '#5e241a', '#883a24', '#b25c34', '#d88a50'), sand = inks('#4c3426', '#765640', '#a07c5c', '#c4a07a', '#e0c49c', '#f6e4c4'), lava = inks('#7a1408', '#b42c0a', '#e4540e', '#fb8a1e', '#ffc040', '#fff0a0'), pipe = inks('#6c4410', '#a87420', '#dcac38', '#ffdc6c', '#fff6c4'), rib = inks('#3c1414', '#642420', '#90382c', '#bc5c40', '#e08c60', '#f8c090');
      const heat = (x, y) => clamp01(1.1 - Math.hypot((x - cx) / (W * 0.6), (y - base) / (hy * 1.1)));
      for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) { const bh = 11 * K, bw = 23 * K, row = Math.floor(y / bh), X = (x - cx) / bw + (row & 1) * 0.5 + 60, e = Math.min((X % 1) * bw, y % bh); p.put(x, y, tone(wall, clamp01(0.2 + heat(x, y) * 0.46 + (hash(Math.floor(X), row, 5) - 0.5) * 0.2 - (e < 1 ? 0.24 : e < 2 ? -0.12 : 0) + (fbm(x * 0.1, y * 0.14, 5) - 0.5) * 0.26), x, y, 0.4)); }
      // Yellow pipes along the wall.
      const tube = (x0, x1, y, r) => { for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, x1); x++) for (let k = 0; k < r * 2; k++) p.put(x, y + k, tone(pipe, clamp01(0.82 - (k / (r * 2)) * 0.74 - ((x - Math.floor(cx) + 999 * 4) % Math.round(26 * K) < 2 * K ? -0.18 : 0)))); };
      tube(0, cx - 36 * K, hy * 0.26, 2.6 * K); tube(cx + 36 * K, W, hy * 0.26, 2.6 * K); tube(0, cx - 36 * K, hy * 0.4, 1.7 * K); tube(cx + 36 * K, W, hy * 0.4, 1.7 * K);
      for (const i of [-4, -3, -2, -1, 1, 2, 3, 4]) { const x = cx + (i * 31 + Math.sign(i) * 14) * K; paintColumn(p, x, hy * 0.26, base, 2.4 * K, pipe, { lit: x < cx ? 1 : -1, base: 0.46 }); for (const q of [0.26, 0.6]) paintBand(p, x, hy * q - K, 3.6 * K, 4 * K, pipe, x < cx ? 1 : -1, 0.62); }
      // Stone tiles between two lava channels.
      const half = 1.72; paintGround(p, base, cx, f, (x, y, X, Z, d) => {
        const a = Math.abs(X), l = clamp01(1.1 - inOval(x, y, cx, hy + 26 * K, W * 0.45, 90 * K)); if (a > half + 0.1 && a < half + 1.35) { const h = fbm(X * 1.9 + 7, Z * 1.6, 7), crust = h > 0.6; if (a < half + 0.14) return lava[4]; return crust ? tone(inks('#3a1410', '#5c1e12', '#8c2c10'), clamp01(0.3 + (0.66 - h) * 6), x, y, 0.4) : tone(lava, clamp01(0.84 - Math.abs(h - 0.5) * 3.2 + (noise(X * 6, Z * 6, 4) - 0.5) * 0.2), x, y, 0.4); }
        const rim = a > half - 0.12 && a <= half + 0.1; if (rim) return tone(sand, a > half ? 0.12 : 0.95, x, y, 0.3); if (a >= half + 1.35 && a < half + 1.5) return sand[5];
        const t = tileAt(X, Z, d, 0.58), glow = clamp01(1 - Math.abs(a - half) * 1.7) * 0.34, c = tone(sand, clamp01(0.44 + l * 0.2 + (hash(t.i, t.j, 5) - 0.5) * (t.far ? 0 : 0.16) - (t.edge ? 0.3 : 0) + (fbm(X * 4, Z * 4, 4) - 0.5) * 0.24), x, y, 0.4); return glow > 0 ? mixInk(c, lava[3], glow) : c;
      });
      paintGlow(p, cx, hy * 0.62, 60 * K, 44 * K, lava[4], 0.36); paintGate(p, cx, base, K, sand, wall.slice(1), pipe); paintRibs(p, W, hy, K, cx, rib, sand);
      paintFloorBall(p, cx, hy + 52 * K, 42 * K, 13 * K, ink('#a03420'), ink('#e08c50'), 0.76);
      // Great bowls of lava that spill over.
      const lights = [], pours = [], bowl = (x, y, z) => { x = Math.round(x); y = Math.round(y); const h = 19 * z, r = 14 * z; paintShade(p, x, y, r * 1.15, 3 * z, sand[0], 0.55); for (let k = 0; k < 6 * z; k++) { const w = (6 + (1 - k / (6 * z)) * 4) * z; for (let i = Math.floor(-w); i < w; i++) p.put(x + i, y - k, tone(sand, clamp01(0.42 + (x < cx ? -1 : 1) * -1 * (i / w) * 0.26 - (k < 1 ? 0.3 : 0)))); } for (let k = 0; k < h; k++) { const t = k / h, w = r * Math.sqrt(1 - (1 - t) ** 2.4); for (let i = Math.floor(-w); i < w; i++) { const m = Math.abs(t - 0.62) < 0.1 && Math.abs((((i / w) * 5 + 50) % 1) - 0.5) < 0.3; p.put(x + i, y - 5 * z - k, tone(sand, clamp01((m ? 0.24 : 0.54) + (x < cx ? 1 : -1) * (i / w) * 0.3 - (1 - t) * 0.18 + (t > 0.9 ? 0.2 : 0)), i & 3, k & 3, 0.3)); } } const ty = y - 5 * z - h; for (let j = Math.floor(-3.6 * z); j <= 3.6 * z; j++) for (let i = Math.floor(-r); i <= r; i++) { const q = Math.hypot(i / r, j / (3.6 * z)); if (q < 1) p.put(x + i, ty + j, q > 0.86 ? sand[5] : tone(lava, clamp01(0.86 - q * 0.36 + (noise(i * 0.3, j * 0.6, 5) - 0.5) * 0.3))); } lights.push([x, ty, 25 * z, lava[4], 0.5]); const w = Math.max(3, Math.round(5 * z)); pours.push(pouring(Math.round(x - w / 2), Math.round(ty + 2.4 * z), Math.round(y - 3 * z), w, ['#fb8a1e', '#ffc040', '#fff0a0', '#e4540e'], Math.round(x) % 40)); for (let j = 0; j < y - 3 * z - ty - 2.4 * z; j++) p.rect(x - w / 2, ty + 2.4 * z + j, w, 1, lava[3]); };
      const side = Math.min(W * 0.4, 128 * K); bowl(cx - Math.min(W * 0.27, 76 * K), hy + 13 * K, 0.8 * K); bowl(cx + Math.min(W * 0.27, 76 * K), hy + 13 * K, 0.8 * K); bowl(cx - side - (W > H ? 40 : 4) * K, hy + 34 * K, 1.35 * K); if (W > H) bowl(cx + side + 52 * K, hy + 26 * K, 1.35 * K);
      const bubbles = (ctx, t) => { for (let i = 0; i < 10; i++) { const c = t * 0.42 + hash(i, 1, 6), n = Math.floor(c), u = c - n, y = Math.round(hy + (14 + hash(i, n, 7) * 80) * K), x = Math.round(cx + (i & 1 ? 1 : -1) * (half + 0.3 + hash(i, n, 8) * 0.8) * (y - base)), r = Math.round(u * 3 * (0.6 + (y - hy) / (80 * K))); if (y > H - 2 || x < 4 || x > W - 4) continue; ctx.globalAlpha = 0.8 * Math.sin(u * 3.14); ctx.fillStyle = '#ffc040'; ctx.fillRect(x - r - 1, y, r * 2 + 2, 1); ctx.fillStyle = '#fff0a0'; ctx.fillRect(x - r, y - r, r * 2, Math.max(1, r)); } ctx.globalAlpha = 1; };
      return [p.canvas(), ...pours, glowing(lights, 1), bubbles, floating(38, 0, hy * 0.3, W, H * 0.7, ['#ffc040', '#fb8a1e'], 0.09, 5)];
    },
    pad(px) {
      const sand = inks('#765640', '#a07c5c', '#c4a07a', '#e0c49c', '#f6e4c4'), red = inks('#4c1410', '#7c241a', '#ac3c24', '#d86838', '#f8a468');
      rimPad(px, sand, (u, v, r, x, y) => { if (r > 0.78) return tone(sand, clamp01((Math.abs((((Math.atan2(v, u) / 0.349) % 1) + 1) % 1 - 0.5) > 0.46 ? 0.1 : 0.62) - u * 0.12 + (noise(x * 0.2, y * 0.5, 4) - 0.5) * 0.3), x, y, 0.35); if (r > 0.73) return red[0]; const line = (Math.abs(v) < 0.045 && r > 0.24) || (r < 0.27 && r > 0.18); return line ? sand[4] : tone(red, clamp01((v < 0 ? 0.62 : 0.4) - u * 0.14 + (fbm(x * 0.1, y * 0.24, 5) - 0.5) * 0.3), x, y, 0.4); }, (u, k, x) => tone(sand, clamp01(0.36 - k * 0.26 - u * 0.2 - (x % 15 < 1 ? 0.2 : 0))), { shadow: 0.42 });
    },
  },

  // ---------- Karen: a night of purple and gold ----------
  'johto-league3': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), cx = Math.round(W * 0.48), f = 165 * K, base = Math.round(hy + 5 * K);
      const night = inks('#0c0416', '#1a0a2c', '#2e1248', '#481e68', '#6c3490', '#9a5cc0'), red = inks('#2c0414', '#580c20', '#8c1a30', '#bc3044', '#e4606c', '#ffa4a0'), gold = inks('#7c4c14', '#bc8428', '#f0c048', '#ffe890', '#fffbdc'), white = inks('#8878a8', '#b4a8d0', '#dcd4ec', '#fbf8ff'), blue = inks('#142868', '#2450b0', '#4488e4', '#88c4fc', '#dcf4ff');
      for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) p.put(x, y, tone(night, clamp01(0.12 + clamp01(1 - Math.hypot((x - cx) / (W * 0.5), (y - hy * 0.6) / hy)) * 0.46 + (fbm(x * 0.03, y * 0.05, 5) - 0.5) * 0.24), x, y, 0.5));
      // Crimson curtains under white arcs.
      const bay = 46 * K; for (let x = 0; x < W; x++) { const q = (x - cx) / bay + 0.5, n = Math.floor(q), m = q - n - 0.5; if (n === 0) continue; const arc = hy * 0.32 - Math.sqrt(Math.max(0, 0.25 - m * m)) * hy * 0.42; for (let y = Math.max(0, Math.floor(arc)); y < base; y++) { const t = (y - arc) / (base - arc), part = t < 0.62 ? 0.02 + (t / 0.62) ** 2 * 0.2 : 0.22 - ((t - 0.62) / 0.38) * 0.08; if (Math.abs(m) < part) continue; const fold = Math.sin((Math.abs(m) - part) * (44 - t * 8) + (m > 0 ? 1 : 0)) * 0.24; p.put(x, y, y < arc + 3 * K ? white[y < arc + 1.4 * K ? 3 : 1] : Math.abs(t - 0.62) < 0.022 ? gold[2] : tone(red, clamp01(0.46 + fold - Math.abs(t - 0.5) * 0.24 + clamp01(1 - Math.abs(x - cx) / (W * 0.5)) * 0.16 + (Math.abs(m) - part < 0.02 ? 0.24 : 0)), x, y, 0.35)); } }
      for (let n = -5; n <= 5; n++) { const x = Math.round(cx + (n + 0.5) * bay); if (x < -9 || x > W + 9) continue; paintColumn(p, x, hy * 0.28, base, 2.3 * K, white, { lit: x < cx ? 1 : -1, base: 0.5 }); paintBall(p, x, hy * 0.27, 3.6 * K, gold); }
      // Dark tiles with golden stars in them.
      paintGround(p, base, cx, f, (x, y, X, Z, d) => {
        const s = 0.72, t = tileAt(X, Z, d, s), l = clamp01(1.12 - inOval(x, y, cx, hy + 24 * K, W * 0.44, 88 * K)), u = (((X / s) % 1) + 1) % 1 - 0.5, v = (Z / s) % 1 - 0.5, a = Math.abs(u), b = Math.abs(v), star = !t.far && d > 9 && a * b < 0.0042 && a + b < 0.34;
        if (star) return a + b < 0.12 ? gold[4] : gold[2]; return tone(night, clamp01(0.3 + l * 0.34 + (t.odd ? 0.1 : 0) + (t.edge ? 0.16 : 0) + (noise(X * 3, Z * 3, 5) - 0.5) * 0.18), x, y, 0.45);
      }); paintMirror(p, base, 0.26, hy * 0.8, 1);
      paintGlow(p, cx, hy * 0.62, 56 * K, 42 * K, ink('#e07cd0'), 0.34); paintGate(p, cx, base, K, inks('#3c1c54', '#64348c', '#9c5cc4', '#d49cf0', '#f8e0ff'), red, gold); paintRibs(p, W, hy, K, cx, night.slice(1), gold);
      paintFloorBall(p, cx, hy + 52 * K, 42 * K, 13 * K, gold[2], red[2], 0.8);
      // Blue crystals on golden stands.
      const lights = [], crystal = (x, y, z) => { x = Math.round(x); y = Math.round(y); paintShade(p, x, y, 10 * z, 2.2 * z, night[0], 0.6); paintColumn(p, x, y - 11 * z, y, 2 * z, gold, { lit: x < cx ? 1 : -1, base: 0.5 }); for (let k = 0; k < 3 * z; k++) { p.rect(x - (6 - k / z) * z, y - k, (12 - (2 * k) / z) * z, 1, gold[k > 2 * z ? 3 : 1]); p.rect(x - (3 + k / z) * z, y - 11 * z - k, (6 + (2 * k) / z) * z, 1, gold[k > 2 * z ? 3 : 1]); } const h = 17 * z, w = 5.2 * z; for (let k = 0; k < h; k++) { const t = k / h, r = w * (t < 0.62 ? 0.34 + (t / 0.62) * 0.66 : (1 - t) / 0.38); for (let i = Math.floor(-r); i < r; i++) p.put(x + i, y - 14 * z - k, i / r < -0.3 ? tone(blue, 0.88) : i / r < 0.34 ? tone(blue, t < 0.62 ? 0.62 : 0.8) : tone(blue, t < 0.62 ? 0.26 : 0.44)); } lights.push([x, y - 22 * z, 24 * z, blue[2], 0.55]); };
      const a = Math.min(W * 0.29, 82 * K), b = Math.min(W * 0.43, 134 * K); for (const s of [-1, 1]) { crystal(cx + s * a, hy + 11 * K, 0.8 * K); if (s < 0 || W > H) crystal(cx + s * (b + (s > 0 ? 40 * K : 0)), hy + (s < 0 ? 30 : 44) * K, 1.3 * K); }
      const petals = falling(16, W, H, ['#e4606c', '#bc3044', '#ffa4a0'], -4, 9, 33);
      return [p.canvas(), glowing(lights, 0.9), twinkling(Array.from({ length: 18 }, (_, i) => [hash(i, 5, 4) * W, hy * 0.2 + hash(i, 6, 4) * H * 0.7]), '#ffe890'), petals, floating(18, W * 0.1, hy * 0.4, W * 0.8, H * 0.5, ['#ffe890', '#d49cf0'], 0.045, 8)];
    },
    pad(px) {
      const night = inks('#1a0a2c', '#2e1248', '#481e68', '#6c3490', '#9a5cc0'), gold = inks('#7c4c14', '#bc8428', '#f0c048', '#ffe890', '#fffbdc');
      rimPad(px, gold, (u, v, r, x, y) => { const moon = Math.hypot(u, v) < 0.46 && Math.hypot(u - 0.2, v + 0.06) > 0.38, a = Math.abs(u - 0.26), b = Math.abs(v + 0.02), star = a * b < 0.003 && a + b < 0.22; if (moon || star) return tone(gold, clamp01(0.75 - v * 0.5)); if (r > 0.8) return Math.abs((((Math.atan2(v, u) / 0.2618) % 1) + 1) % 1 - 0.5) < 0.16 ? gold[2] : night[1]; if (r > 0.76) return gold[1]; return tone(night, clamp01(0.52 - (u + v) * 0.14 + (fbm(x * 0.05, y * 0.12, 5) - 0.5) * 0.4), x, y, 0.4); }, (u, k) => tone(night, clamp01(0.62 - u * 0.3 - k * 0.4)), { shadow: 0.5 });
    },
  },

  // ---------- Champion Lance: the golden hall of the dragons ----------
  'johto-league': {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), cx = Math.round(W * 0.48), f = 165 * K, base = Math.round(hy + 6 * K);
      const gold = inks('#5c3410', '#8c5a1c', '#c08a2c', '#e8b848', '#ffe080', '#fff6c8'), cream = inks('#8a6848', '#b49470', '#d8bc98', '#f2dfc0', '#fff8e8'), brown = inks('#3c2014', '#5e3620', '#865030', '#ae7448', '#d29c68'), red = inks('#380810', '#5e0f18', '#8a1a20', '#b42e2c', '#dc5844'), bronze = inks('#33200f', '#5a3a18', '#885c26', '#b88a3c', '#e4c068', '#fff0b4'), blue = inks('#142058', '#2440a0', '#4470dc', '#8cb4fc');
      const lit = (x, y) => clamp01(1.15 - Math.hypot((x - cx) / (W * 0.52), (y - hy * 0.55) / (hy * 1.1)));
      // Golden walls with carved panels, a coffered roof above.
      const roof = hy * 0.24; for (let y = 0; y < base; y++) for (let x = 0; x < W; x++) {
        const l = lit(x, y); let v; if (y < roof) { const t = 1.25 - y / roof, u = (x - cx) / (30 * K * (0.35 + t)) + 0.5, w = t * 2.4 + 0.1, a = Math.abs((((u % 1) + 1) % 1) - 0.5), b = Math.abs((w % 1) - 0.5); v = a > 0.42 || b > 0.38 ? 0.6 + l * 0.2 : a > 0.34 || b > 0.28 ? 0.16 : a + b < 0.16 ? 0.76 : 0.34 + l * 0.12; }
        else { const bay = 27 * K, m = Math.abs(((((x - cx) / bay) % 1) + 1) % 1 - 0.5) * 2, q = (y - roof) / (base - roof), arch = q < 0.34 ? Math.hypot(m / 0.74, (0.34 - q) / 0.24) : m / 0.74; v = q < 0.05 ? 0.86 - q * 8 : q > 0.9 ? 0.34 + (q > 0.92 ? 0.12 : -0.2) : arch < 0.86 ? 0.36 + l * 0.2 + (noise(x * 0.3, y * 0.3, 5) - 0.5) * 0.16 + (Math.abs((m * 5 + q * 11) % 1 - 0.5) < 0.09 || Math.abs((m * 5 - q * 11 + 40) % 1 - 0.5) < 0.09 ? 0.13 : 0) : arch < 1 ? 0.8 : 0.48 + l * 0.2; }
        p.put(x, y, tone(gold, clamp01(v), x, y, 0.4));
      }
      // The emblem of the Champion above the gate, half blue and half red, with its wings.
      const ey = Math.round(hy * 0.2), er = 9.4 * K; paintGlow(p, cx, hy * 0.5, 74 * K, 56 * K, ink('#fff4c0'), 0.5);
      // Brown tiles, laid as diamonds, and the red carpet.
      paintGround(p, base, cx, f, (x, y, X, Z, d) => {
        const a = Math.abs(X), l = clamp01(1.1 - inOval(x, y, cx, hy + 26 * K, W * 0.46, 92 * K)); if (a < 0.98) { if (a > 0.92) return gold[1]; if (a > 0.83) return tone(gold, 0.6 + l * 0.3, x, y, 0.3); if (a > 0.79) return red[0]; const z = (Z / 0.9) % 1, m = Math.abs(z - 0.5) * 2 + a / 0.55, sign = Z / d < 0.12 && a > 0.4 && a < 0.7 && Math.abs(a - 0.55) + Math.abs(z - 0.5) * 0.9 < 0.12; return sign ? gold[3] : tone(red, clamp01(0.44 + l * 0.22 + (noise(X * 24, Z * 24, 5) - 0.5) * 0.14 + (m < 0 ? 0.1 : 0)), x, y, 0.4); }
        const u = (X + Z) / 0.78, v = (Z - X) / 0.78, far = Z / d > 0.3, iu = Math.floor(u), iv = Math.floor(v), e = Math.min(u - iu, iu + 1 - u, v - iv, iv + 1 - v), wide = 0.012 + (Z / d) * 0.7; return tone(brown, clamp01(0.38 + l * 0.26 + (far ? 0 : ((iu + iv) & 1 ? 0.13 : -0.05) + (hash(iu, iv, 5) - 0.5) * 0.12 - (e < wide ? 0.22 : 0)) + (noise(X * 5, Z * 5, 5) - 0.5) * 0.12), x, y, 0.4);
      }); paintMirror(p, base, 0.2, hy * 0.9, 1);
      paintGate(p, cx, base, 1.08 * K, cream, bronze, inks('#8c1a1a', '#d83c34', '#ff9484', '#ffe4dc'));
      const wing = (s) => { for (let n = 0; n < 4; n++) p.poly([[cx + s * er * 0.7, ey + (n * 2.6 - 4) * K], [cx + s * (33 - n * 5.4) * K, ey + (-9 + n * 4.6) * K], [cx + s * (29 - n * 5) * K, ey + (-3.6 + n * 4.4) * K], [cx + s * er * 0.7, ey + (n * 2.6 - 0.6) * K]], tone(bronze, (s < 0 ? 0.9 : 0.7) - n * 0.13)); }; wing(-1); wing(1);
      for (let j = Math.floor(-er); j <= er; j++) for (let i = Math.floor(-er); i <= er; i++) { const q = Math.hypot(i, j) / er; if (q < 1) p.put(cx + i, ey + j, q > 0.8 ? tone(gold, clamp01(0.75 - ((i + j) / er) * 0.34)) : q > 0.72 ? bronze[0] : tone(i + Math.sin((j / er) * 3.14) * 2.6 * K < 0 ? blue : red.slice(1), clamp01(0.55 - ((i + j) / er) * 0.24))); }
      // Cream columns with white heads, and bronze dragons between them.
      const D = [70, 100, 146], fit = Math.min(1, (W * 0.5) / (165 * K));
      const column = (x, y, z) => { const lt = x < cx ? 1 : -1; paintShade(p, x, y, 11 * z, 2.6 * z, brown[0], 0.5); paintColumn(p, x, -2, y, 5 * z, cream, { lit: lt, base: 0.56, flutes: 5 }); paintColumn(p, x, y - 8 * z, y, 7 * z, gold, { lit: lt, base: 0.5 }); paintBand(p, x, y - 9.6 * z, 7.6 * z, 2 * z, cream, lt, 0.8); const top = Math.max(0, y - 78 * z); for (let k = 0; k < 9 * z; k++) { const w = (5.2 + (1 - k / (9 * z)) ** 1.4 * 5) * z; for (let i = Math.floor(-w); i < w; i++) p.put(x + i, top + k, tone(inks('#b8a488', '#e0d0b4', '#fbf2de', '#ffffff'), clamp01(0.66 + lt * (i / w) * 0.3 - (Math.floor(k / (1.6 * z)) % 3 === 2 ? 0.3 : 0)))); } for (const s of [-1, 1]) paintBall(p, x + s * 8 * z, top + 5 * z, 2.7 * z, cream); };
      const spots = []; for (const s of [-1, 1]) { [[D[0], 8, 0.72], [D[1], 16, 1], [D[2], 34, 1.5]].forEach(([d, y, z]) => column(Math.round(cx + s * d * K * (0.45 + 0.55 * fit)), Math.round(hy + y * K), z * K)); }
      const drag = (x, y, z) => { x = Math.round(x); y = Math.round(y); paintShade(p, x, y, 14 * z, 3 * z, brown[0], 0.55); paintBox(p, x - 10 * z, y, 20 * z, 8 * z, 2 * z, cream, (u, v) => (v > 0.84 || v < 0.12 ? 0.86 : Math.abs(u - 0.5) + Math.abs(v - 0.5) < 0.26 ? 0.3 : 0.56 - u * 0.16)); dragonStatue(p, x, y - 9 * z, z * 0.86, inks('#2a180c', '#4a2c14', '#70481e', '#9a6c2c', '#ecc86c')); };
      if (W > H) { const d = Math.min(121 * K, W * 0.305); drag(cx - d, hy + 24 * K, 0.95 * K); drag(cx + d, hy + 22 * K, 0.9 * K); } else { drag(cx - W * 0.29, hy + 24 * K, 0.8 * K); drag(cx + W * 0.32, hy + 15 * K, 0.7 * K); }
      const vase = (x, y, z) => { x = Math.round(x); y = Math.round(y); paintShade(p, x, y, 6 * z, 1.6 * z, brown[0], 0.5); for (let k = 0; k < 15 * z; k++) { const t = k / (15 * z), w = (t < 0.1 ? 3 : t < 0.7 ? 2.2 + Math.sin(((t - 0.1) / 0.6) * 3.14) * 3.4 : t < 0.86 ? 1.9 : 3.2) * z; for (let i = Math.floor(-w); i < w; i++) p.put(x + i, y - k, Math.abs(t - 0.44) < 0.06 ? red[3] : tone(gold, clamp01(0.62 + (x < cx ? 1 : -1) * (i / w) * 0.34))); } spots.push([x - 1.5 * z, y - 9 * z]); };
      for (const s of [-1, 1]) { vase(cx + s * 31 * K, hy + 9 * K, 0.85 * K); vase(cx + s * 41 * K, hy + 10 * K, 0.7 * K); }
      paintBeam(p, cx - 26 * K, 0, 9 * K, cx - 62 * K, hy + 60 * K, 32 * K, ink('#fff4c0'), 0.16); paintBeam(p, cx + 30 * K, 0, 9 * K, cx + 66 * K, hy + 66 * K, 32 * K, ink('#fff4c0'), 0.16);
      const far = [-1, 1].map((s) => cx + s * 52 * K); return [p.canvas(), glowing([[cx, ey, 26 * K, ink('#ffe890'), 0.36]], 0.8), twinkling([...spots, ...far.map((x) => [x, hy * 0.5]), [cx - 20 * K, hy * 0.12], [cx + 24 * K, hy * 0.18], [cx, hy + 60 * K]], '#ffffff'), floating(44, W * 0.08, hy * 0.2, W * 0.84, H * 0.75, ['#fff6c8', '#ffe080'], 0.045, 9)];
    },
    pad(px) {
      const gold = inks('#8c5a1c', '#c08a2c', '#e8b848', '#ffe080', '#fff6c8'), red = inks('#5e0f18', '#8a1a20', '#b42e2c', '#dc5844'), cream = inks('#8a6848', '#b49470', '#d8bc98', '#f2dfc0', '#fff8e8');
      rimPad(px, gold, (u, v, r, x, y) => { if (r > 0.8) return tone(cream, clamp01((Math.abs((((Math.atan2(v, u) / 0.2618) % 1) + 1) % 1 - 0.5) > 0.45 ? 0.16 : 0.74) - u * 0.12), x, y, 0.3); if (r > 0.74) return gold[2]; if (r > 0.71) return red[0]; if (dragonMark(u / 0.7, v / 0.7)) return tone(gold, clamp01(0.66 - v * 0.5)); return tone(red, clamp01(0.5 - (u + v) * 0.12 + (noise(x * 0.5, y, 5) - 0.5) * 0.16), x, y, 0.4); }, (u, k) => tone(cream, clamp01(0.56 - u * 0.26 - k * 0.34)), { shadow: 0.36 });
    },
  },
});
