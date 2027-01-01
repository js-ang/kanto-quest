// The battle stages of the other places in Kanto (see stages.js for how a stage works).

// A thick old trunk with roots, standing on `base` and going up out of the picture. moss grows on its left side.
function paintTrunk(px, x, base, w, pal, moss, seed, light = 0.5) {
  for (let y = 0; y <= base; y++) {
    const f = Math.max(0, 1 - (base - y) / (w * 2.2)), wide = w * (1 + f * f * 1.1), bend = Math.sin(y * 0.03 + seed) * w * 0.12;
    for (let q = Math.floor(x + bend - wide); q < x + bend + wide; q++) {
      const u = (q + 0.5 - x - bend) / wide, bark = noise(q * 0.45 + bend, y * 0.07, seed), root = f > 0.3 && noise(u * 5 + 9, seed, 3) > 0.62;
      if (f > 0.75 && root) continue;
      const v = light - u * 0.36 + (bark - 0.5) * 0.55 - (bark < 0.3 ? 0.12 : 0) + f * 0.05;
      const green = moss && u < -0.1 + (noise(q * 0.2, y * 0.06, seed + 4) - 0.5) * 1.6 - (base - y) / (w * 14);
      px.put(q, y, tone(green ? moss : pal, clamp01(green ? v + 0.05 + (hash(q, y >> 1, seed) - 0.5) * 0.25 : v), q, y, 0.3));
    }
  }
}
// A road that starts at the horizon and gets wider toward the viewer: [middle, half its width] at y.
const roadAt = (W, H, hy, K, at, bend, wide = 0.15) => (y) => { const t = Math.max(0, (y - hy) / (H - hy)); return [W * (at + 0.055 * Math.sin(t * 5) + bend * t * t), 3 * K + t ** 1.15 * W * wide]; };
const roadEdge = (y, hy, s) => (noise(y * 0.075, s * 9, 8) - 0.5) * (y - hy) * 0.2 + (noise(y * 0.4, s * 9, 9) - 0.5) * 2.5;
// Tufts of tall grass inside an oval, for swaying().
function grassPatch(list, cx, cy, rx, ry, step, hy, K, roll, W) {
  for (let y = cy - ry; y < cy + ry; y += step * 0.5) for (let x = cx - rx; x < cx + rx; x += step) {
    const q = x + roll(-1.5, 1.5), z = (q - cx) / rx, w = (y - cy) / ry;
    if (z * z + w * w < 1 && q > -6 && q < W + 6) list.push([q, y, y < hy + 34 * K ? 0 : y < hy + 72 * K ? 1 : 2]);
  }
  list.sort((a, b) => a[1] - b[1]);
}
const paintSun = (px, x, y, r, c, glow) => { paintGlow(px, x, y, r * 5, r * 5, glow, 0.8); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (Math.hypot(i, j) <= r) px.put(x + i, y + j, c); };

Object.assign(STAGES, {
  // ---------- Viridian Forest: light falls through the leaves ----------
  viridian: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(201), cx = W * 0.5;
      const mist = inks('#173f35', '#21563f', '#33744a', '#529655', '#80ba68', '#b4dc8c', '#e6f5bf');
      for (let y = 0; y < hy + 5; y++) for (let x = 0; x < W; x++) {
        const l = 1.05 - Math.hypot((x - cx) / (W * 0.42), (y - hy * 0.72) / (hy * 0.95));
        p.put(x, y, tone(mist, clamp01(0.1 + l * 0.85 + (fbm(x * 0.05, y * 0.05, 3) - 0.5) * 0.22), x, y, 0.6));
      }
      const pale = inks('#4f8f58', '#6aa962', '#8bc270'), dim = inks('#1d4a3b', '#275c42', '#357349');
      for (let i = 0; i < 24; i++) { const x = (i + roll(0.1, 0.9)) * (W / 24), near = 1 - Math.abs(x - cx) / (W * 0.5); paintColumn(p, x, 0, hy + 4, roll(0.9, 2) * K, near > 0.55 ? pale : dim, { grain: 0.5, seed: i }); }
      paintForest(p, hy + 4, 5 * K, 2, inks('#265f43', '#35794b', '#529655', '#7db866'), 205, (x) => 4 * K * noise(x * 0.03, 8) * Math.min(1, Math.abs(x - cx) / (W * 0.15)));
      const bark = inks('#2a1d1c', '#432d25', '#5f4231', '#7f5b40', '#a07a55', '#c39c70'), moss = inks('#1f4d2c', '#2f6e38', '#479243', '#6fb652', '#a2d768');

      const road = roadAt(W, H, hy, K, 0.49, 0.1, 0.12), dirt = inks('#5a432d', '#76593a', '#93724a', '#b0905f', '#cdb07b');
      const floor = inks('#17402a', '#215632', '#2f7039', '#438c42', '#63a94d', '#8fca60', '#c0e680');
      paintGround(p, hy + 3, cx, 165 * K, (x, y, X, Z, d) => {
        const [c, half] = road(y), l = c - half + roadEdge(y, hy, 1), r = c + half + roadEdge(y, hy, 2);
        const sun = noise(X * 1.7 + 3, Z * 1.5, 15) > 0.62 && noise(X * 6, Z * 5, 16) > 0.36 ? 0.26 : 0; // light between the leaves
        const far = clamp01(1 - (y - hy) / (22 * K)) * 0.35;
        if (x > l && x < r) return tone(dirt, clamp01((Math.min(x - l, r - x) < 2 + d * 0.03 ? 0.14 : 0.36) + (fbm(X * 3, Z * 3, 6) - 0.5) * 0.6 + sun + far), x, y, 0.4);
        return tone(floor, clamp01(0.3 + (fbm(X * 2.4, Z * 1.9, 4) - 0.5) * 0.9 + sun + far + (d > 10 && hash(x, y >> 1, 12) > 0.92 ? 0.16 : 0)), x, y, 0.5);
      });
      const shade = (x, y, r) => paintShade(p, x + r * 0.2, y, r, r * 0.22, floor[0], 0.5);
      for (const [x, y, w, n] of [[0.36, 5, 4, 1], [0.6, 5, 3.6, 2], [0.68, 8, 5, 3], [0.28, 9, 6, 4], [0.79, 11, 6.5, 5], [0.17, 13, 7.5, 6], [0.9, 17, 9, 7], [0.05, 22, 12, 8], [1.0, 27, 14, 9]]) {
        shade(W * x, hy + y * K, w * 3.4 * K);
        paintTrunk(p, W * x, hy + y * K, w * K, bark, moss, 210 + n, 0.34 + 0.16 * (1 - w / 14) + (x > 0.3 && x < 0.7 ? 0.1 : 0));
      }
      for (const [x, y, r] of [[0.31, 9, 8], [0.63, 7, 7], [0.73, 12, 9], [0.22, 15, 10], [0.84, 20, 11], [0.12, 26, 13]]) paintLeaves(p, W * x, hy + (y - r * 0.4) * K, r * 1.25 * K, r * 0.75 * K, floor.slice(0, 6), 230 + r, 0.42);
      // The roof of leaves, open in the middle.
      const roof = inks('#0f3428', '#17482f', '#226138', '#357e40', '#56a04a', '#86c45c');
      for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) {
        const u = (i + roll(0.1, 0.9)) / 9, gap = 1 - clamp01(Math.abs(u - 0.5) / 0.24), y = hy * (k ? 0.02 : 0.13) - gap * hy * 0.2 + roll(-3, 3);
        paintLeaves(p, W * u, y, W * 0.09 + 6 * K, hy * 0.17, k ? roof.slice(0, 5) : roof, 240 + i + k * 20, 0.36);
      }
      for (let i = 0; i < 9; i++) { // vines
        const x = roll(0, W), n = roll(0.18, 0.42) * hy; if (Math.abs(x - cx) < W * 0.12) continue;
        for (let k = 0; k < n; k++) { const q = x + Math.sin(k * 0.12 + i) * 1.6; p.put(q, hy * 0.12 + k, roof[k % 5 < 2 ? 3 : 1]); if (k % 5 === 0) p.put(q + (k % 2 ? 1 : -1), hy * 0.12 + k, roof[5]); }
      }
      // A fallen log and mushrooms.
      const lx = W * 0.4, ly = hy + 21 * K, lw = 30 * K;
      paintShade(p, lx + lw * 0.5, ly + 1, lw * 0.6, 3 * K, floor[0], 0.5);
      for (let i = 0; i < lw; i++) for (let k = 0; k < 9 * K; k++) { const u = k / (9 * K); p.put(lx + i, ly - k, tone(u > 0.72 + noise(i * 0.2, 4) * 0.2 - 0.1 ? moss : bark, clamp01(0.15 + u * 0.7 + (noise(i * 0.08, k * 0.6, 3) - 0.5) * 0.4), i, k, 0.3)); }
      for (let j = -4.5 * K; j < 4.5 * K; j++) for (let i = -2.6 * K; i < 2.6 * K; i++) { const r = Math.hypot(i / 2.6, j / 4.5) / K; if (r < 1) p.put(lx + i, ly - 4.5 * K + j, r > 0.8 ? bark[1] : tone(inks('#a07a55', '#d4b384', '#ecd6a8'), Math.floor(r * 5) % 2 ? 0.2 : 0.8)); }
      const shroom = (x, y, s, c) => {
        p.rect(x - s * 0.3, y - s, Math.max(1, s * 0.6), s, ink('#f0e6cc'));
        for (let j = 0; j < s; j++) { const w = s * Math.sqrt(1 - (j / s) ** 2); for (let i = Math.floor(-w); i < w; i++) p.put(x + i, y - s - j, tone(c, 0.6 - (i / s) * 0.4 + (j / s) * 0.2)); }
        p.put(x - s * 0.4, y - s * 1.4, ink('#ffffff')); p.put(x + s * 0.3, y - s * 1.6, ink('#ffffff'));
      };
      const red = inks('#8f2230', '#cc3b3a', '#f07058'), tan = inks('#8a5a30', '#c08a4c', '#e6bd7c');
      for (const [x, y, s, c] of [[0.47, 24, 4, red], [0.445, 26, 2.8, red], [0.2, 40, 5, tan], [0.71, 46, 5.5, red], [0.735, 49, 3.6, red], [0.97, 62, 6, tan], [0.02, 46, 5, red]]) shroom(Math.round(W * x), Math.round(hy + y * K), s * K, c);
      for (let i = 0; i < W * H * 0.005; i++) { const t = roll() ** 1.3, x = roll(0, W), y = hy + 8 * K + t * (H - hy), [c, half] = road(y); if (y < H && Math.abs(x - c) > half + 3) paintTuft(p, x, y, 2 + t * 5 * K, 4, floor.slice(1), i, roll(-1, 1)); }
      const tall = [];
      grassPatch(tall, W * 0.16, hy + 36 * K, W * 0.13, 7 * K, 6 * K, hy, K, roll, W); grassPatch(tall, W * 0.98, hy + 66 * K, W * 0.14, 11 * K, 7 * K, hy, K, roll, W);
      grassPatch(tall, W * 0.02, H * 0.9, W * 0.09, 12 * K, 9 * K, hy, K, roll, W); grassPatch(tall, W * 0.55, H + 3, W * 0.08, 9 * K, 9 * K, hy, K, roll, W);
      // Sunbeams, on a layer of their own: they get stronger and weaker very slowly.
      const beams = new Pix(W, H), gold = ink('#f4ffc0');
      for (const [a, w, len, k] of [[0.45, 5, 0.78, 0.26], [0.52, 9, 0.9, 0.3], [0.6, 4, 0.7, 0.22], [0.66, 7, 0.84, 0.2]]) for (let y = 0; y < H * len; y++) {
        const t = y / (H * len), m = W * a - y * 0.45, half = (w + t * w * 1.6) * K;
        for (let x = Math.floor(m - half); x < m + half; x++) { const q = Math.round((1 - Math.abs(x - m) / half) ** 0.6 * (1 - t) * k * 18) / 18; if (q > 0) beams.veil(x, y, gold, Math.min(0.5, q + (beams.get(x, y) >>> 24) / 255)); }
      }
      const beam = beams.canvas(), sunbeams = (ctx, t) => { ctx.globalAlpha = 0.78 + 0.2 * Math.sin(t * 0.5); ctx.drawImage(beam, 0, 0); ctx.globalAlpha = 1; };
      return [p.canvas(), swaying(tall, inks('#17502f', '#26703a', '#3c9143', '#6cb950', '#a9dc68'), K, 9), sunbeams, floating(30, W * 0.2, hy * 0.3, W * 0.6, H * 0.6, ['#f6ffc8', '#d8f59a'], 0.05, 6), falling(9, W, H, ['#8fca60', '#c0e680', '#e8c65a'], -7, 9, 5)];
    },
    pad(px, side) { grassPad(px, side, inks('#2f7039', '#438c42', '#5ba44b', '#7bbd57', '#9dd56a', '#bfe886'), inks('#17502f', '#26703a', '#3c9143', '#6cb950', '#a9dc68'), inks('#3b2a22', '#543c2c', '#6f5239', '#8d6b49')); },
  },

  // ---------- Nugget Bridge: evening gold over the river ----------
  cerulean: {
    paint({ W, H, hy, K }) {
      const cx = Math.round(W * 0.47), f = 165 * K, roll = dice(301), sky = new Pix(W, H);
      paintSky(sky, hy + 2, inks('#4a78c8', '#6b8fd6', '#93a6dc', '#c0b6d8', '#e8bfc0', '#f9cf9f', '#fde19a', '#fff2c0'));
      const sx = Math.round(W * 0.49), sy = Math.round(hy - 17 * K);
      paintSun(sky, sx, sy, Math.round(9 * K), ink('#fffbe0'), ink('#fff0b0'));
      const warm = inks('#b79ac0', '#dcb0ba', '#f8cdb0', '#ffe6c4', '#fffaea'), far = new Pix(W * 1.5, hy);
      for (let i = 0; i < 6; i++) paintCloud(far, (i + 0.4) * (far.w / 6), hy * (0.34 + roll(0, 0.3)), 52 * K * roll(0.7, 1.3), warm, 310 + i);
      const p = new Pix(W, H);
      paintPeaks(p, hy + 2, [[W * 0.12, 26 * K, 60 * K], [W * 0.32, 17 * K, 44 * K], [W * 0.75, 22 * K, 54 * K], [W * 0.98, 32 * K, 62 * K]], inks('#8c86b8', '#a197c4', '#bba9cb', '#d9bfca'), null, 5);
      paintForest(p, hy + 3, 5 * K, 2, inks('#3f6f6a', '#548a70', '#7aa673', '#adc07c'), 311, (x) => 6 * K * noise(x * 0.018, 3) * Math.min(1, Math.abs(x - cx) / (W * 0.12)));
      paintForest(p, hy + 4, 6.5 * K, 1, inks('#2a5f4a', '#3f7f50', '#69a257', '#a9c767'), 312, (x) => (Math.abs(x - cx) < 16 * K ? -9 * K : 2 * K));
      // Bill's cottage on the cape.
      const hx = Math.round(W * 0.86), h0 = Math.round(hy + 3);
      paintBox(p, hx, h0, 18 * K, 8 * K, 3 * K, inks('#8a7a78', '#c9b7a0', '#f3e4c0', '#fff6dc'), (u, v) => (u > 0.42 && u < 0.6 && v < 0.7 ? ink('#7a5138') : (u > 0.12 && u < 0.3) || (u > 0.72 && u < 0.9) ? (v > 0.35 && v < 0.75 ? ink('#ffe07a') : 0.7) : 0.7));
      for (let k = 0; k < 7 * K; k++) p.rect(hx - 2 + k * 1.2, h0 - 9 * K - k, 24 * K - k * 2.4, 1, tone(inks('#5d3f86', '#8159ab', '#b08bd0'), k < 1 ? 0 : 0.4 + k / (12 * K)));
      // The river carries the light of the evening.
      const blue = inks('#28508f', '#3568ac', '#4d86c4', '#7ba3cf', '#b7b8cc', '#f2cfa4', '#ffeebc');
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => {
        const t = (y - hy) / (H - hy), shine = clamp01(1 - Math.abs(x - sx) / ((44 + t * 80) * K));
        const n = noise(X * 3.2 + noise(X, Z, 3) * 2, Z * 9, 4) * 0.6 + noise(X * 9, Z * 26, 5) * 0.4;
        return tone(blue, clamp01(0.6 - t * 0.5 + (n - 0.5) * 0.62 + shine * 0.55 * (1 - t * 0.3)), x, y, 0.4);
      });
      for (let x = 0; x < W; x++) for (let k = 0; k < 3 * K; k++) p.put(x, hy + 2 + k, tone(inks('#4a6f4a', '#7fa055', '#c4a574', '#f1dba2'), clamp01(k < 1 ? 0.35 : 0.95 - k * 0.12 + (hash(x >> 1, k, 3) - 0.5) * 0.3)));
      // The bridge, planks across, with its golden rails.
      const gold = inks('#7a4a16', '#ad7420', '#dca233', '#f7ca50', '#ffe98c', '#fffbd8'), plank = inks('#6d4630', '#8d5f3c', '#ad7d4e', '#cb9c66', '#e4bd86', '#f7dcab'), half = 0.72;
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => {
        const ax = Math.abs(X), n = Math.floor(Z / 0.34), wide = Z / d;
        if (ax > half + 0.12 && ax < half + 0.4) { p.tint(x, y, blue[0], 0.42); return 0; } // its shadow on the water
        if (ax > half + 0.12) return 0;
        if (ax > half) return tone(gold, ax > half + 0.06 ? 0.12 : 0.62 - (X > 0 ? 0.12 : 0));
        if (ax > half - 0.05) return tone(gold, 0.84);
        const gone = wide > 0.17;
        if (!gone && joint(Z, 0.34, wide)) return plank[0];
        let v = 0.56 + (gone ? 0 : (hash(n, 2, 4) - 0.5) * 0.36) + (noise(X * 3 + n * 7, Z * 30, 5) - 0.5) * (gone ? 0 : 0.3) + clamp01(1 - (y - hy) / (H * 0.2)) * 0.25;
        if (!gone && d > 24 && ax > half - 0.13 && ax < half - 0.13 + 1.6 / d) return plank[0]; // nails
        if (ax < 0.12) v += 0.07;
        return tone(plank, clamp01(v), x, y, 0.4);
      });
      const posts = [6, 9, 13.5, 20, 30, 45, 68, 102, 153].map((d) => d * K);
      for (const s of [-1, 1]) {
        const at = (d) => [cx + s * (half + 0.03) * d, hy + 4 + d];
        for (let i = 0; i + 1 < posts.length; i++) for (const h of [0.34, 0.2]) {
          const [ax, ay] = at(posts[i]), [bx, by] = at(posts[i + 1]), n = Math.ceil(by - ay) + 1;
          for (let k = 0; k <= n; k++) { const t = k / n, d = posts[i] + (posts[i + 1] - posts[i]) * t, x = ax + (bx - ax) * t, y = ay + (by - ay) * t - h * d, th = Math.max(1, d * 0.035); for (let j = 0; j < th; j++) p.put(x, y + j, tone(gold, 0.85 - (j / th) * 0.5)); if (d > 16) p.put(x + s, y, gold[h > 0.3 ? 4 : 2]); }
        }
        for (const d of posts) {
          const [x, y] = at(d), w = Math.max(1, d * 0.045), top = y - d * 0.4;
          paintColumn(p, x, top, y + d * 0.03, w, gold, { lit: x < sx ? 1 : -1, base: 0.5 });
          if (d > 10) paintBall(p, x, top - w * 0.8, w * 1.7, gold, x < sx ? 0.5 : -0.5, -0.5); // a nugget on every post
        }
      }
      const spots = [];
      for (let i = 0; i < 150; i++) { const t = roll() ** 1.5, x = roll(0, W), y = hy + 7 * K + t * (H - hy - 8 * K), d = y - hy - 3; if (Math.abs(x - cx) > (half + 0.42) * d) spots.push([x, y, 2 + t * 9 * K]); }
      for (const [x, y, s] of [[0.06, 44, 1], [0.11, 50, 0.7], [0.94, 66, 1.3], [0.88, 72, 0.9], [0.2, 26, 0.6]]) { // lily pads
        const r = 8 * s * K, X = W * x, Y = hy + y * K;
        for (let j = Math.floor(-r * 0.35); j < r * 0.35; j++) for (let i = Math.floor(-r); i < r; i++) { const q = Math.hypot(i / r, j / (r * 0.35)); if (q < 1 && !(i > 0 && Math.abs(j) < i * 0.2)) p.put(X + i, Y + j, q > 0.82 ? ink('#2f6e4a') : tone(inks('#3f8a50', '#6fae5a', '#a9d070'), 0.6 - i / r * 0.4)); }
        if (s >= 1) { p.rect(X - 2, Y - 3, 4, 3, ink('#ffb8c8')); p.rect(X - 1, Y - 4, 2, 3, ink('#fff0f0')); }
      }
      return [sky.canvas(), drifting(far, 0.9), p.canvas(), glinting(spots, ['#fff6cf', '#ffe3a0', '#cfe0f2']), falling(7, W, H, ['#ffe98c', '#fff6cf'], 9, 4, 8)];
    },
    pad(px, side) { grassPad(px, side, inks('#5a9440', '#78ac49', '#97c255', '#b5d565', '#d2e57c', '#ecf3a0'), inks('#2f6b3c', '#4a8a42', '#74a84c', '#a9c85c', '#dfe884'), inks('#6a4a3a', '#8d6749', '#b38a5e', '#d8b27c')); },
  },

  // ---------- Rock Tunnel: an old mine by lantern light ----------
  rocktunnel: {
    paint({ W, H, hy, K }) {
      const wall = inks('#120c10', '#22161a', '#382422', '#54382d', '#74513b', '#977150', '#bd966c'), stone = inks('#1a1216', '#2e1f20', '#483128', '#664835', '#876547', '#ab8760', '#d0ad80');
      const p = new Pix(W, H), roll = dice(401), cx = Math.round(W * 0.49), f = 165 * K;
      const beside = Math.max(W * 0.085, 34 * K); // the inner two hang next to the gate, however narrow the picture is
      const lamps = [[cx - beside, 25], [cx + beside, 25], [W * 0.09, 31], [W * 0.92, 29]].map(([x, y]) => [x, hy - y * K]);
      const lit = (x, y) => { let v = 0; for (const [a, b] of lamps) v = Math.max(v, 1 - Math.hypot((x - a) / (64 * K), (y - b) / (52 * K))); return v; };
      paintRockWall(p, 0, hy + 5, 17 * K, wall, 45, (x, y) => 0.13 + clamp01(lit(x, y)) * 0.62);
      paintTunnel(p, W * 0.2, hy + 4, 12 * K, 21 * K, inks('#050406', '#0d090c', '#171013'), wall[1]);
      paintTunnel(p, W * 0.77, hy + 4, 13 * K, 23 * K, inks('#050406', '#0d090c', '#171013'), wall[1]);
      paintCaveFloor(p, hy + 3, cx, f, stone, 43, (x, y, d) => 0.25 + clamp01(1.2 - Math.hypot((x - cx) / (W * 0.36), (y - hy - 14 * K) / (62 * K))) * 0.32);
      // The gate of the mine: thick beams around the dark.
      const wood = inks('#2e1b14', '#4b2f1f', '#6e482c', '#936540', '#ba8a5a', '#dcb27e'), gw = 19 * K, gh = 38 * K, gy = Math.round(hy + 5);
      for (let y = Math.floor(gy - gh); y < gy; y++) for (let x = Math.floor(cx - gw); x < cx + gw; x++) p.put(x, y, tone(inks('#040305', '#0a0709', '#140d0f', '#20151a'), clamp01(Math.abs(x - cx) / gw * 0.7 + (gy - y < 5 ? 0.3 : 0)), x, y, 0.6));
      const beam = (x, y, w, h, across) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = across ? j / h : i / w, g = across ? noise((x + i) * 0.09, j * 0.9, 4) : noise(i * 0.9, (y + j) * 0.09, 4); p.put(x + i, y + j, i < 1 || j < 1 ? wood[5] : i > w - 2 || j > h - 2 ? wood[0] : tone(wood, clamp01(0.66 - u * 0.4 + (g - 0.5) * 0.45), i, j, 0.3)); } };
      const bw = Math.round(5.5 * K);
      beam(Math.round(cx - gw - bw), Math.round(gy - gh), bw, Math.round(gh + 2), false); beam(Math.round(cx + gw), Math.round(gy - gh), bw, Math.round(gh + 2), false);
      beam(Math.round(cx - gw - bw * 1.9), Math.round(gy - gh - bw), Math.round(gw * 2 + bw * 3.8), Math.round(bw * 1.2), true);
      for (const s of [-1, 1]) for (let k = 0; k < 9 * K; k++) for (let j = 0; j < 3 * K; j++) p.put(cx + s * (gw - k), gy - gh + bw * 0.2 + 9 * K - k + j, wood[j < 1 ? 4 : j > 2 * K ? 0 : 2]);
      // Rails run out of it.
      paintGround(p, gy, cx, f, (x, y, X, Z, d) => {
        const ax = Math.abs(X), iron = inks('#3c3440', '#7a7484', '#c8c4d0');
        if (ax > 0.4) return 0;
        if (Math.abs(ax - 0.24) < 0.02 + 0.5 / d) return iron[Math.abs(ax - 0.24) < 0.012 + 0.2 / d ? 2 : 1];
        if (Math.abs(ax - 0.275) < 0.015 + 0.3 / d) return stone[0];
        const m = Z % 0.46, wide = Z / d;
        if (wide < 0.3 && m < 0.16) return m < wide ? wood[4] : tone(wood, clamp01(0.4 + (noise(X * 9, Math.floor(Z / 0.46) * 5, 3) - 0.5) * 0.7), x, y, 0.3);
        if (wide < 0.3 && m > 0.46 - wide) return stone[0];
        return 0;
      });
      // A mine cart full of ore waits beside the gate.
      const mx = Math.round(W * 0.27), my = Math.round(hy + 13 * K), iron = inks('#221f2b', '#3b3745', '#5b5767', '#85808f', '#b4afba');
      paintShade(p, mx + 11 * K, my + K, 16 * K, 3 * K, wall[0], 0.55);
      for (const [x, r, c] of [[5, 4.5, 0], [11, 5.5, 1], [17, 4.5, 0], [8, 4, 1], [14.5, 4, 0]]) paintRock(p, mx + x * K, my - 14 * K, r * K, r * K, c ? inks('#3f6fd6', '#5fa8f2', '#93dcff', '#d8fbff') : stone, 420 + x);
      paintBox(p, mx, my - 2 * K, 22 * K, 11 * K, 0, iron, (u, v) => (v > 0.86 || v < 0.1 ? 0.8 : u < 0.06 || u > 0.94 || Math.abs(u - 0.5) < 0.04 ? 0.2 : 0.56 - u * 0.2));
      for (const x of [5, 17]) paintBall(p, mx + x * K, my - K, 3 * K, iron);
      for (let i = 0; i < 15; i++) { const x = (i + roll(0.2, 0.8)) * (W / 15); paintSpike(p, x, 0, roll(3, 6) * K, roll(7, 18) * K, wall, x < cx ? 1 : -1, 0.12); }
      for (const [x, w, h] of [[0.01, 13, 38], [0.13, 7, 22], [0.31, 6, 15], [0.68, 7, 18], [0.86, 9, 27], [1, 14, 42]]) paintSpike(p, W * x, 0, w * K, h * K, wall, x < 0.5 ? 1 : -1, 0.04);
      for (const [x, y, r, n] of [[0.35, 4, 7, 1], [0.64, 4, 9, 2], [0.7, 6, 6, 3], [0.88, 7, 14, 4], [0.04, 11, 17, 5], [0.99, 15, 17, 6], [0.13, 12, 9, 7]]) { paintShade(p, W * x, hy + (y + r * 0.35) * K, r * 1.1 * K, 3 * K, wall[0], 0.5); paintRock(p, W * x, hy + y * K, r * K, r * 0.85 * K, stone, 430 + n, W * x < cx ? 0.55 : -0.55, -0.7); }
      for (const [x, y, w, h] of [[0.095, 26, 5, 15], [0.945, 32, 6, 19], [0.905, 35, 4, 11]]) paintSpike(p, W * x, hy + y * K, w * K, h * K, stone, x < 0.5 ? 1 : -1, 0.3, true);
      for (let i = 0; i < 40; i++) { const t = roll() ** 1.3, x = roll(0, W), y = hy + 12 * K + t * (H - hy), r = 1.5 + t * 4 * K; if (Math.abs(x - cx) > 0.45 * (y - hy) + r) { paintShade(p, x + 1, y + r * 0.35, r, 1.4, wall[0]); paintRock(p, x, y, r, r * 0.7, stone, 450 + i); } }
      const glow = ink('#ffb04a');
      for (const [x, y] of lamps) { // the lanterns
        const s = K; paintGlow(p, x, y, 34 * s, 30 * s, glow, 0.4);
        p.line(x, y - 14 * s, x, y - 6 * s, wall[0]);
        p.rect(x - 3 * s, y - 6 * s, 6 * s, 2, iron[1]); p.rect(x - 2.4 * s, y - 4 * s, 5 * s, 8 * s, ink('#ffd36a')); p.rect(x - 1, y - 3 * s, 2, 6 * s, ink('#fffbe0'));
        p.rect(x - 3 * s, y + 4 * s, 6 * s, 2, iron[1]); p.rect(x - 3 * s, y - 4 * s, 1, 8 * s, iron[0]); p.rect(x + 3 * s - 1, y - 4 * s, 1, 8 * s, iron[0]);
      }
      const bats = (ctx, t) => { for (let i = 0; i < 3; i++) { // Zubat far up under the roof
        const x = Math.round(cx + Math.sin(t * 0.32 + i * 2.2) * W * 0.3), y = Math.round(hy * (0.26 + i * 0.09) + Math.sin(t * 1.3 + i) * 5), up = Math.sin(t * 9 + i * 2) > 0 ? 1 : -1;
        ctx.fillStyle = '#4a5f9c'; ctx.fillRect(x - 1, y, 3, 3); ctx.fillStyle = '#7a5aa6'; ctx.fillRect(x - 4, y - up, 3, 2); ctx.fillRect(x + 2, y - up, 3, 2); ctx.fillStyle = '#4a5f9c'; ctx.fillRect(x - 5, y - up * 2, 1, 2); ctx.fillRect(x + 5, y - up * 2, 1, 2);
      } };
      return [p.canvas(), bats, glowing(lamps.map(([x, y]) => [x, y, 22 * K, glow, 0.5]), 1.3), floating(22, W * 0.3, hy * 0.4, W * 0.4, H * 0.45, ['#ffd99a', '#e8b878'], 0.05, 4)];
    },
    pad(px) { stonePad(px, inks('#24181a', '#3c2925', '#5a3f30', '#7c5b41', '#a07b57', '#c39e74', '#e3c598')); },
  },

  // ---------- Celadon Outskirts: the lights of the big city ----------
  celadon: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(501), sky = new Pix(W, H), cx = W * 0.5;
      paintSky(sky, hy + 3, inks('#262a68', '#3d3882', '#5c4a9a', '#8660ab', '#b478b0', '#dd93a8', '#f7b597', '#fdd9a2'));
      for (let i = 0; i < W * 0.22; i++) { const x = roll(0, W), y = roll(0, hy * 0.5); sky.put(x, y, ink(i % 4 ? '#b9b2e6' : '#ffffff')); }
      const far = new Pix(W * 1.5, hy), rosy = inks('#6a4f96', '#9a66a6', '#cf86a8', '#f3ac9e', '#ffd9b0');
      for (let i = 0; i < 6; i++) paintCloud(far, (i + 0.4) * (far.w / 6), hy * (0.42 + roll(0, 0.25)), 50 * K * roll(0.7, 1.3), rosy, 510 + i);
      const base = Math.round(hy + 3);
      const block = (x, w, h, pal, lights, chance, n) => {
        x = Math.round(x); w = Math.round(w); h = Math.round(h);
        const cw = Math.max(3, Math.round(4 * K)), ch = Math.max(4, Math.round(5 * K));
        for (let k = 0; k < h; k++) for (let i = 0; i < w; i++) {
          const ox = (i - 2) % cw, oy = (h - k - 3) % ch, win = i > 1 && i < w - 2 && k < h - 3 && k > 2 && ox >= 0 && ox < cw - 1 && oy >= 0 && oy < ch - 2;
          const on = hash(Math.floor((i - 2) / cw), Math.floor((h - k - 3) / ch), n) < chance;
          p.put(x + i, base - 1 - k, win ? (on ? lights[Math.floor(hash(i >> 2, k >> 2, n) * lights.length)] : pal[0]) : k > h - 2 ? pal[3] : tone(pal, i > w * 0.72 ? 0.3 : 0.62, i, k, 0.2));
        }
      };
      const lamp = inks('#ffd98a', '#ffe9b4', '#ffc46a'), hazy = inks('#5a4a90', '#6f58a0', '#8a69ac', '#a87cb4'), near = inks('#262452', '#38336c', '#4d4486', '#7a66a8');
      for (let x = -4, i = 0; x < W; i++) { const w = roll(9, 17) * K; block(x, w, roll(13, 30) * K, hazy, inks('#f0b8a8', '#ffd9a8'), 0.3, i); x += w + roll(-1, 2); }
      for (let x = -6, i = 0; x < W; i++) { const w = roll(13, 22) * K; if (Math.abs(x + w / 2 - cx) > 25 * K) block(x, w, roll(12, 25) * K, near, lamp, 0.55, 40 + i); x += w + roll(1, 5); }
      // The Celadon Department Store, taller than all the others, and the Game Corner.
      const dw = Math.round(38 * K), dh = Math.round(44 * K), dx = Math.round(cx - dw * 0.5), store = inks('#2f4a52', '#4a7a72', '#74a888', '#b3d6a4', '#eaf5cf');
      for (let k = 0; k < dh; k++) for (let i = 0; i < dw; i++) {
        const fl = k % Math.round(7 * K), edge = i < 2 || i > dw - 3;
        let c = edge ? store[i < 2 ? 3 : 0] : fl < 1.4 * K ? store[3] : (i % Math.round(5 * K) < 1 ? store[1] : tone(inks('#ffcf74', '#ffe6a4', '#fff7d6'), hash(Math.floor(i / (5 * K)), Math.floor(k / (7 * K)), 7)));
        if (k > dh - 9 * K) c = k > dh - 2 ? store[4] : store[1];
        if (k < 6 * K && Math.abs(i - dw / 2) < 5 * K) c = Math.abs(i - dw / 2) < 0.6 ? store[0] : ink('#fffbe0');
        p.put(dx + i, base - 1 - k, c);
      }
      for (let i = 0; i < 4; i++) p.rect(dx + 4 * K + i * 8 * K, base - dh + 3 * K, 5 * K, 3 * K, ink(['#ff7a8a', '#ffe27a', '#8fe0ff', '#b4f08a'][i])); // the sign
      p.line(dx + dw * 0.5, base - dh, dx + dw * 0.5, base - dh - 9 * K, store[3]);
      const gx = Math.round(dx + dw + 7 * K), gw = Math.round(30 * K), gh = Math.round(17 * K);
      for (let k = 0; k < gh; k++) for (let i = 0; i < gw; i++) p.put(gx + i, base - 1 - k, k > gh - 8 * K ? tone(inks('#5a1f5e', '#8a2f7a', '#c04a92'), 0.8 - i / gw * 0.6) : k < 6 * K && Math.abs(i - gw / 2) < 4 * K ? ink('#ffe9b4') : tone(near, i % 6 < 1 ? 0.2 : 0.55));
      for (let i = 0; i < gw - 4; i += 3) { p.put(gx + 2 + i, base - gh + 1, ink(i % 2 ? '#ffe27a' : '#ff9ad0')); p.put(gx + 2 + i, base - gh + 6 * K, ink(i % 2 ? '#ff9ad0' : '#ffe27a')); }
      for (const i of [0, 1, 2]) p.rect(gx + (7 + i * 6.5) * K, base - gh + 3 * K, 3 * K, 2 * K, ink('#fff2b0')); // 7 7 7
      paintForest(p, base + 1, 4.5 * K, 1, inks('#1c3a4a', '#28524e', '#3d6f54', '#6a8f5e'), 520, (x) => (Math.abs(x - cx) < 9 * K ? -8 * K : 0));

      // The road into the city, between lawns and flower beds.
      const lawn = inks('#1d3f48', '#28564c', '#38704f', '#528a55', '#7ba65c', '#b0c06c'), pave = inks('#54456c', '#6f5c80', '#8d7694', '#ad93a4', '#d0b4b2', '#efd6c2');
      const ry = (y) => { const d = y - base + 0.75; return [cx + 0.06 * d, 0.62 * d + 2 * K]; };
      paintGround(p, base, cx, 165 * K, (x, y, X, Z, d) => {
        const [c, half] = ry(y), u = (x - c) / d, far = clamp01(1 - d / (26 * K)) * 0.3, e = half - Math.abs(x - c);
        if (e > 0) {
          if (e < 1 + d * 0.05) return tone(pave, e < 1 ? 0.95 : 0.75);
          const t = tileAt(u + (Math.floor(Z / 0.3) & 1) * 0.15, Z, d, 0.3);
          return tone(pave, clamp01((t.edge ? 0.14 : 0.42 + (t.far ? 0 : (hash(t.i, t.j, 5) - 0.5) * 0.28)) + far + clamp01(1 - Math.abs(u) * 2.4) * 0.12), x, y, 0.4);
        }
        return tone(lawn, clamp01(0.3 + (fbm(X * 2.4, Z * 1.8, 3) - 0.5) * 0.8 + far + (d > 10 && hash(x, y >> 1, 12) > 0.93 ? 0.16 : 0)), x, y, 0.5);
      });
      const petals = [inks('#a83a72', '#f078a8', '#ffc4d8'), inks('#b8862e', '#ffd25a', '#fff2b0'), inks('#6a58c0', '#a890f4', '#e0d4ff')];
      const bed = (x, y, rx, ryy, n) => { paintShade(p, x, y + 1, rx + 2, ryy + 2, lawn[0], 0.6); for (let i = 0; i < rx * ryy * 0.55; i++) { const a = roll(0, 6.283), r = Math.sqrt(roll()), qx = x + Math.cos(a) * r * rx, qy = y + Math.sin(a) * r * ryy, c = petals[(n + (i % 7 === 0 ? 1 : 0)) % 3]; p.put(qx, qy + 1, lawn[3]); p.put(qx, qy, c[2]); p.put(qx - 1, qy, c[1]); p.put(qx + 1, qy, c[1]); p.put(qx, qy - 1, c[1]); p.put(qx - 1, qy + 1, c[0]); } };
      bed(W * 0.24, hy + 19 * K, 24 * K, 4 * K, 0); bed(W * 0.8, hy + 21 * K, 26 * K, 4.5 * K, 2); bed(W * 0.05, hy + 48 * K, 24 * K, 7 * K, 1); bed(W * 0.98, hy + 72 * K, 24 * K, 8 * K, 0);
      for (const [x, y, r] of [[0.04, 13, 10], [0.14, 10, 8], [0.96, 13, 11], [0.87, 9, 8]]) { paintShade(p, W * x, hy + y * K, r * 1.3 * K, 3 * K, lawn[0], 0.5); paintLeaves(p, W * x, hy + (y - r * 0.5) * K, r * 1.3 * K, r * 0.85 * K, inks('#173444', '#22504e', '#357052', '#5a9058', '#98b464'), 530 + r, 0.4); }
      const lights = [], iron = inks('#1c1a3c', '#38356a', '#6a65a4');
      for (const d of [9, 19, 38, 72]) for (const s of [-1, 1]) { // street lamps
        const y = base + d * K, [c, half] = ry(y), x = Math.round(c + s * (half + d * 0.12 * K + 2)), h = d * 0.95 * K + 8 * K, w = Math.max(1, d * 0.022 * K), r = Math.max(2, d * 0.07 * K + 1);
        paintGlow(p, x, y, h * 0.5, h * 0.14, ink('#ffd98a'), 0.5);
        paintColumn(p, x + 0.5, y - h, y, w, iron, { base: 0.6 }); p.rect(x - w * 2, y - 2, w * 4 + 1, 2, iron[0]);
        paintGlow(p, x, y - h, r * 6, r * 6, ink('#ffcf7a'), 0.5);
        paintBall(p, x + 0.5, y - h - r * 0.6, r, inks('#ffcf74', '#ffeaa8', '#fffbe6'), -0.2, -0.3);
        lights.push([x, y - h - r * 0.5, r * 5, ink('#ffc870'), 0.42]);
      }
      for (let i = 0; i < W * H * 0.004; i++) { const t = roll() ** 1.3, x = roll(0, W), y = hy + 9 * K + t * (H - hy), [c, half] = ry(y); if (y < H && Math.abs(x - c) > half + 4) paintTuft(p, x, y, 2 + t * 4 * K, 3, lawn.slice(1), i, roll(-1, 1)); }
      const tall = [];
      grassPatch(tall, W * 0.12, hy + 33 * K, W * 0.12, 6 * K, 6 * K, hy, K, roll, W); grassPatch(tall, W * 0.93, hy + 47 * K, W * 0.12, 8 * K, 7 * K, hy, K, roll, W);
      lights.push([gx + gw / 2, base - gh * 0.7, 26 * K, ink('#ff7ac0'), 0.34], [dx + dw / 2, base - dh + 4 * K, 26 * K, ink('#ffe6a4'), 0.3]);
      return [sky.canvas(), drifting(far, 0.8), p.canvas(), swaying(tall, inks('#173a44', '#265850', '#3d7853', '#6a9a58', '#aebf6c'), K, 11), glowing(lights, 0.8), floating(20, 0, hy, W, H * 0.4, ['#ffe98a', '#d8ff9a'], 0.04, 9)];
    },
    pad(px, side) { grassPad(px, side, inks('#2c5f4c', '#3f7852', '#589258', '#78aa60', '#9cbf6c', '#c4d282'), inks('#173a44', '#265850', '#3d7853', '#6a9a58', '#aebf6c'), inks('#3b2c48', '#55405a', '#755a6c', '#9a7c82')); },
  },

  // ---------- Pokémon Tower: a floor full of graves ----------
  tower: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(601), cx = Math.round(W * 0.49), f = 165 * K;
      const wall = inks('#120d22', '#1d1633', '#2c2248', '#3e3260', '#55477c', '#74659c', '#9c8fc0'), stone = inks('#1f1b36', '#332d50', '#4c456c', '#6b648a', '#8e88a8', '#b5b1c8', '#dedbe8');
      const wins = [[cx, 13, 34], [W * 0.2, 9, 25], [W * 0.78, 9, 25], [W * 0.97, 9, 25]].map(([x, w, h]) => [Math.round(x), w * K, h * K, hy - 13 * K]);
      const lit = (x, y) => { let v = 0; for (const [a, w, h, b] of wins) v = Math.max(v, 1 - Math.hypot((x - a) / (w * 4), (y - b + h * 0.5) / (h * 1.5))); return clamp01(v); };
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const [id, e] = brick(x, y, Math.round(11 * K), Math.round(6 * K), 6);
        let v = 0.14 + lit(x, y) * 0.5 + (id - 0.5) * 0.16; if (e === 0) v -= 0.12; else if (e === 1) v += 0.06;
        p.put(x, y, tone(wall, clamp01(v), x, y, 0.45));
      }
      // Pointed windows: the moon stands in the biggest one.
      const night = inks('#241f56', '#383079', '#5a4aa0', '#8a72c4', '#bba4e2');
      for (const [a, w, h, b] of wins) for (let y = Math.floor(b - h - 2); y <= b + 2; y++) for (let x = Math.floor(a - w - 3); x <= a + w + 3; x++) {
        const v = (b - y) / h, arch = v > 0.5 ? w * (1 - ((v - 0.5) / 0.5) ** 1.7) : w, e = arch - Math.abs(x + 0.5 - a);
        if (e > 0 && v > 0 && v < 1) {
          const m = Math.hypot(x - a - w * 0.22, y - b + h * 0.6) / (w * 0.5);
          let c = tone(night, clamp01(0.75 - v * 0.6 + (fbm(x * 0.06, y * 0.12, 4) - 0.5) * 0.5), x, y, 0.6);
          if (a === cx && m < 1.5) c = mixInk(c, ink('#d8ccff'), 0.35);
          if (a === cx && m < 1) c = tone(inks('#cfc8e6', '#ece6f6', '#fffdf4'), 0.9 - noise(x * 0.4, y * 0.4, 3) * 0.7);
          if (Math.abs(x + 0.5 - a) < 0.7 || Math.abs(v - 0.5) * h < 0.6 || (w > 11 * K && Math.abs(Math.abs(x + 0.5 - a) - w * 0.5) < 0.5)) c = wall[0];
          p.put(x, y, c);
        } else if (v > -0.07 && v < 1.08 && e > -2.6) p.put(x, y, tone(stone, x < a ? 0.66 : 0.4));
      }
      const mirrorAt = hy + 4;
      paintGround(p, mirrorAt, cx, f, (x, y, X, Z, d) => {
        const t = tileAt(X, Z, d, 0.5), far = clamp01(1 - d / (30 * K));
        let v = 0.3 + (t.far ? 0.02 : (hash(t.i, t.j, 4) - 0.5) * 0.22 + (t.odd ? 0.06 : 0)) + far * 0.14 + (fbm(X * 4, Z * 4, 5) - 0.5) * 0.22;
        if (t.edge) v -= 0.2;
        if (!t.far && d > 26 && Math.abs(noise(X * 3, Z * 3, 17) - 0.5) < 0.012) v -= 0.18;
        return tone(stone.slice(0, 5), clamp01(v), x, y, 0.4);
      });
      paintMirror(p, mirrorAt, 0.2, hy * 0.7);
      for (const [a, w, h, b] of wins) paintBeam(p, a, b - h * 0.5, w * 0.8, a + (a === cx ? -10 : a < cx ? 16 : -16) * K, hy + 46 * K, w * 2.2, ink('#c4b0ff'), 0.22);
      // Graves in rows, each with a Poké Ball cut into the stone.
      const flameSpots = [], lights = [];
      const grave = (x, y, s, kind) => {
        x = Math.round(x); y = Math.round(y);
        const w = 7 * s, h = (kind === 2 ? 13 : 16) * s;
        paintShade(p, x + 3 * s, y + s, w * 1.7, 3 * s, wall[0], 0.5);
        paintBox(p, x - w * 1.25, y, w * 2.5, 3 * s, 2 * s, stone, (u, v) => 0.52 - u * 0.16 + v * 0.1);
        for (let k = 0; k < h; k++) {
          const v = k / h, half = kind === 1 ? (v > 0.86 ? w * 0.75 : w) : v > 0.55 ? w * Math.sqrt(Math.max(0, 1 - ((v - 0.55) / 0.45) ** 2)) : w;
          for (let i = Math.floor(-half); i < half; i++) p.put(x + i, y - 3 * s - k, tone(stone, clamp01((i < -half + 1.2 ? 0.86 : i > half - 2 ? 0.2 : 0.6 - (i / w) * 0.14) + (noise((x + i) * 0.3, k * 0.3, x) - 0.5) * 0.3), i, k, 0.35));
        }
        if (s > 0.7) paintBallSign(p, x, y - 3 * s - h * 0.62, Math.max(3, 3.6 * s), stone[1]);
        for (let i = 0; i < 2; i++) if (s > 0.6) p.rect(x - w * 0.6, y - 3 * s - h * (0.3 - i * 0.12), w * 1.2, 1, stone[2]);
        if (s > 0.9 && (x * 7) % 3 < 1.5) { const q = petal[(x + y) % 3]; for (const [a, b] of [[-3, 0], [0, -1], [3, 0]]) { p.rect(x + a * s - 1, y - 3 * s + b, 3, 2, q); p.put(x + a * s, y - 3 * s + b, ink('#ffffff')); } }
      };
      const petal = inks('#e889b4', '#f4e08a', '#9ab8f8');
      const candle = (x, y, s) => { x = Math.round(x); y = Math.round(y); p.rect(x - s, y - 6 * s, Math.max(2, 2 * s), 6 * s, ink('#e9dfc8')); p.rect(x + s - 1, y - 6 * s, 1, 6 * s, ink('#a99bb0')); p.rect(x - 2 * s, y - 1, 4 * s, 2, stone[1]); paintGlow(p, x, y - 7 * s, 15 * s, 13 * s, ink('#ffb060'), 0.38); flameSpots.push([x, y - Math.round(6 * s) - 1, Math.max(1, Math.round(1.3 * s))]); lights.push([x, y - 8 * s, 11 * s, ink('#ffa850'), 0.4]); };
      const free = (x, m) => Math.abs(x - cx) > m; // the way in the middle stays open
      for (const [y, s, n] of [[9, 0.52, 13], [17, 0.75, 9], [30, 1.1, 6]]) for (let i = 0; i <= n; i++) { const x = W * ((i + 0.5 * (n % 2)) / n) + roll(-2, 2); if (free(x, (y * 0.42 + 9) * K)) grave(x, hy + y * K, s * K, Math.floor(roll(0, 3))); }
      grave(W * 0.02, hy + 58 * K, 1.6 * K, 0); grave(W * 0.985, hy + 74 * K, 1.8 * K, 1);
      for (const [x, y, s] of [[0.41, 8, 0.7], [0.57, 8, 0.7], [0.35, 21, 0.95], [0.64, 20, 0.95], [0.125, 35, 1.2], [0.93, 40, 1.3]]) candle(W * x, hy + y * K, s * K);
      const wisps = (ctx, t) => { for (let i = 0; i < 5; i++) { // little lights nobody lit
        const x = Math.round(W * (0.12 + i * 0.2) + Math.sin(t * 0.4 + i * 2) * 13 * K), y = Math.round(hy * (0.75 + (i % 3) * 0.22) + Math.sin(t * 0.7 + i * 1.7) * 7 * K);
        ctx.fillStyle = '#7a4fd0'; ctx.globalAlpha = 0.4; ctx.fillRect(x - 2, y - 3, 5, 6); ctx.fillRect(x - 1, y - 5, 2, 2); ctx.globalAlpha = 0.85; ctx.fillStyle = '#c79cff'; ctx.fillRect(x - 1, y - 2, 3, 4); ctx.fillStyle = '#f4e8ff'; ctx.fillRect(x, y - 1, 1, 2);
      } ctx.globalAlpha = 1; };
      return [p.canvas(), misting(W, hy - 6 * K, 30 * K, '#8f7cc8', 0.42, 3, 3), flames(flameSpots, ['#fff6c0', '#ffe070', '#ffb03a', '#f4722a']), glowing(lights, 1.5), wisps, misting(W, H * 0.68, H * 0.32, '#6d5ca8', 0.34, 8, 5)];
    },
    pad(px) { stonePad(px, inks('#241d3c', '#393056', '#544a76', '#746a96', '#988fb4', '#bdb6d0', '#e2deec')); },
  },

  // ---------- Safari Zone: the wide savanna ----------
  safari: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), roll = dice(701);
      paintSky(sky, hy + 3, inks('#3d95e0', '#58a8e8', '#7bbdee', '#a3d2f0', '#cbe4ec', '#ecefd9', '#fbf0c2'));
      const far = new Pix(W * 1.6, hy);
      for (let i = 0; i < 6; i++) paintCloud(far, (i + 0.4) * (far.w / 6), hy * (0.36 + roll(0, 0.34)), 50 * K * roll(0.6, 1.4), CLOUDS, 710 + i);
      const p = new Pix(W, H), rock = inks('#a8705a', '#bf8763', '#d6a274', '#e9bf8e', '#f7dcae');
      const mesa = (x, w, h) => { for (let k = 0; k < h; k++) { const t = k / h, half = w * (t < 0.45 ? 1.35 - t * 0.7 : 1) + (noise(k * 0.3, x) - 0.5) * 4; for (let q = Math.floor(x - half); q < x + half; q++) p.put(q, hy + 2 - k, tone(rock, clamp01((t < 0.45 ? 0.42 : 0.62) - ((q - x) / half) * 0.26 + (Math.floor(k / (3 * K)) % 2 ? 0.08 : -0.04) + (noise(q * 0.25, 2, x) - 0.5) * 0.4 + (k > h - 2 ? 0.25 : 0)), q, k, 0.35)); } };
      mesa(W * 0.22, 32 * K, 20 * K); mesa(W * 0.6, 20 * K, 25 * K); mesa(W * 0.68, 32 * K, 15 * K); mesa(W * 0.98, 30 * K, 27 * K);
      paintForest(p, hy + 3, 3.5 * K, 1, inks('#7f8f4c', '#97a452', '#b4bb62', '#d2d27c'), 711, (x) => 3 * K * noise(x * 0.03, 5));
      const dry = inks('#7f8a35', '#9aa03e', '#b5b54a', '#cdc75c', '#e3d977', '#f4eb9c'), dust = inks('#a0703c', '#bd8a4c', '#d6a762', '#eac684', '#f7e0aa');
      const wx = W * 0.4, wy = hy + 21 * K, inPond = (x, y) => Math.hypot((x - wx) / (54 * K), (y - wy) / (9 * K)) + (noise(x * 0.07, y * 0.25, 5) - 0.5) * 0.4;
      paintGround(p, hy + 3, W * 0.5, 165 * K, (x, y, X, Z, d) => {
        const r = inPond(x, y), far = clamp01(1 - (y - hy) / (24 * K)) * 0.3, n = fbm(X * 1.6 + 7, Z * 1.3, 3);
        if (r < 1) return r > 0.93 ? ink('#6a5a34') : tone(inks('#1f6a8c', '#2e88a8', '#48a8c0', '#7ccbd4', '#b8e6e0'), clamp01(0.72 - (y - wy + 9 * K) / (18 * K) * 0.5 + (noise(x * 0.07, y * 0.7, 3) - 0.5) * 0.5), x, y, 0.5);
        if (r < 1.16) return tone(dust, clamp01(0.35 + (r - 1) * 2.4), x, y, 0.4);
        if (n > 0.63) return tone(dust, clamp01(0.3 + (n - 0.63) * 2.4 + (fbm(X * 6, Z * 6, 4) - 0.5) * 0.5 + far), x, y, 0.4);
        return tone(dry, clamp01(0.36 + (n - 0.4) * 0.7 + (fbm(X * 5, Z * 3, 8) - 0.5) * 0.45 + far + (n > 0.605 ? -0.2 : 0) + (d > 10 && hash(x, y >> 1, 12) > 0.92 ? 0.18 : 0)), x, y, 0.5);
      });
      // Acacias: flat crowns on thin forked trunks.
      const bark = inks('#4a3226', '#6d4a34', '#936a48', '#b88f64'), crown = inks('#3f5f24', '#567a2b', '#739636', '#97b246', '#bfcd62', '#e2e58c');
      const acacia = (x, y, h, n) => {
        paintShade(p, x + h * 0.1, y, h * 0.55, h * 0.07, inks('#6b6a2a')[0], 0.5);
        const w = Math.max(1, h * 0.045);
        for (let k = 0; k < h * 0.75; k++) { const t = k / (h * 0.75), b = t > 0.4 ? (t - 0.4) * h * 0.42 : 0; for (const s of t > 0.4 ? [-1, 0.75] : [0]) for (let i = -w * (1.4 - t * 0.6); i < w * (1.4 - t * 0.6); i++) p.put(x + s * b + i + Math.sin(t * 3 + n) * h * 0.03, y - k, tone(bark, clamp01(0.6 - (i / w) * 0.35))); }
        paintLeaves(p, x - h * 0.24, y - h * 0.76, h * 0.42, h * 0.11, crown, 720 + n, 0.62); paintLeaves(p, x + h * 0.22, y - h * 0.8, h * 0.44, h * 0.12, crown, 740 + n, 0.62); paintLeaves(p, x, y - h * 0.9, h * 0.36, h * 0.1, crown, 760 + n, 0.6);
      };
      acacia(W * 0.54, hy + 6 * K, 26 * K, 1); acacia(W * 0.83, hy + 7 * K, 34 * K, 2); acacia(W * 0.12, hy + 9 * K, 42 * K, 3); acacia(W * 0.97, hy + 15 * K, 62 * K, 4);
      // The rest house, on stilts with a straw roof.
      const hx = Math.round(W * 0.645), h0 = Math.round(hy + 10 * K), hw = Math.round(24 * K);
      paintShade(p, hx + hw * 0.55, h0, hw * 0.75, 2.4 * K, ink('#6b6a2a'), 0.5);
      for (const i of [0.06, 0.35, 0.64, 0.9]) p.rect(hx + hw * i, h0 - 5 * K, Math.max(2, 1.6 * K), 5 * K, bark[1]);
      for (let k = 0; k < 9 * K; k++) for (let i = 0; i < hw; i++) p.put(hx + i, h0 - 5 * K - k, i > hw * 0.4 && i < hw * 0.6 && k < 7 * K ? ink('#3a261e') : (i > hw * 0.13 && i < hw * 0.29) || (i > hw * 0.71 && i < hw * 0.87) ? (k > 3 * K && k < 7 * K ? ink('#8fd0dc') : bark[2]) : tone(bark, k % 3 < 1 ? 0.3 : 0.82 - (i / hw) * 0.3));
      for (let k = 0; k < 10 * K; k++) { const u = k / (10 * K), a = (1 - u) * (hw * 0.62) + 3 * K; for (let i = Math.floor(-a); i < a; i++) p.put(hx + hw / 2 + i, h0 - 14 * K - k + 1, tone(inks('#8a6528', '#b88d3c', '#dbb458', '#f3d886'), clamp01(0.62 - (i / a) * 0.25 + (hash(Math.floor(i / 1.5 + k * 0.2), k >> 2, 4) - 0.5) * 0.6 - (k < 2 ? 0.35 : 0)))); }
      for (const [x, y, r, n] of [[0.29, 13, 8, 1], [0.33, 15, 5, 2], [0.9, 24, 9, 3], [0.03, 26, 13, 4], [0.09, 30, 7, 5]]) { paintShade(p, W * x + 2, hy + (y + r * 0.35) * K, r * 1.15 * K, 2.6 * K, ink('#6b6a2a'), 0.5); paintRock(p, W * x, hy + y * K, r * K, r * 0.8 * K, inks('#6e5a4c', '#8d7560', '#ac9478', '#cbb594', '#e8d8b8'), 770 + n); }
      for (let i = 0; i < W * H * 0.006; i++) { const t = roll() ** 1.3, x = roll(0, W), y = hy + 8 * K + t * (H - hy); if (y < H && inPond(x, y) > 1.2) paintTuft(p, x, y, 2 + t * 5 * K, 4, dry.slice(i % 3 ? 0 : 1), i, roll(-1, 1)); }
      for (let i = 0; i < 26; i++) { const a = roll(2.4, 6.8), x = wx + Math.cos(a) * 53 * K, y = wy + Math.sin(a) * 8.6 * K; paintTuft(p, x, y + 1, roll(6, 11) * K, 3, inks('#3f6f2c', '#5c9238', '#8ab84e'), i, roll(-1, 1)); } // reeds
      const tall = [];
      grassPatch(tall, W * 0.13, hy + 40 * K, W * 0.13, 7 * K, 6 * K, hy, K, roll, W); grassPatch(tall, W * 0.98, hy + 58 * K, W * 0.15, 11 * K, 7 * K, hy, K, roll, W); grassPatch(tall, W * 0.57, H + 2, W * 0.12, 13 * K, 9 * K, hy, K, roll, W); grassPatch(tall, W * 0.01, H * 0.88, W * 0.09, 13 * K, 9 * K, hy, K, roll, W);
      const spots = []; for (let i = 0; i < 34; i++) { const x = wx + roll(-46, 46) * K, y = wy + roll(-7, 7) * K; if (inPond(x, y) < 0.7) spots.push([x, y, 7 * K]); }
      const birds = (ctx, t) => { for (let i = 0; i < 5; i++) { const x = Math.round((W * 1.2 + i * 9 - ((t * 6) % (W * 1.5)))), y = Math.round(hy * 0.44 + Math.abs(i - 2) * 4 + Math.sin(t + i) * 2), up = Math.sin(t * 4 + i) > 0 ? 1 : 0; ctx.fillStyle = '#6a5a6e'; ctx.fillRect(x, y, 2, 1); ctx.fillRect(x - 2, y - up, 2, 1); ctx.fillRect(x + 2, y - up, 2, 1); } };
      return [sky.canvas(), drifting(far, 1), birds, p.canvas(), glinting(spots, ['#e8fbf4', '#b8e6e0']), swaying(tall, inks('#6f7a2c', '#929638', '#b9b448', '#dccf66', '#f6eca0'), K, 13)];
    },
    pad(px, side) { grassPad(px, side, inks('#9aa03e', '#b0b048', '#c6c156', '#d9d06a', '#eae086', '#f8f0aa'), inks('#6f7a2c', '#929638', '#b9b448', '#dccf66', '#f6eca0'), inks('#7a4f30', '#9c6b3e', '#be8a50', '#dcae70')); },
  },

  // ---------- Power Plant: the old machines still run ----------
  powerplant: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(801), cx = Math.round(W * 0.49), f = 165 * K;
      const wall = inks('#0c1820', '#14262f', '#1f3843', '#2f505b', '#456c76', '#658e94', '#93b6b6'), steel = inks('#1c2430', '#303c4b', '#4b5a6b', '#6d7f8f', '#97a8b4', '#c5d1d8', '#eef4f5');
      const hot = inks('#b8761c', '#e8ac2c', '#ffd95a', '#fff3b0', '#ffffff'), yellow = inks('#8a6414', '#c8961e', '#f2c53a', '#ffe88a');
      const core = [cx, hy - 23 * K], lit = (x, y) => clamp01(1 - Math.hypot((x - core[0]) / (W * 0.36), (y - core[1]) / (hy * 0.95)));
      const pw = Math.round(27 * K), ph = Math.round(21 * K);
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const a = x % pw, b = y % ph, id = hash(Math.floor(x / pw), Math.floor(y / ph), 4);
        let v = 0.18 + lit(x, y) * 0.42 + (id - 0.5) * 0.12 - (b / ph) * 0.05;
        if (a === 0 || b === 0) v -= 0.16; else if (a === 1 || b === 1) v += 0.1;
        if ((a === 4 || a === pw - 4) && (b === 4 || b === ph - 4)) v += 0.24;
        v -= clamp01(noise(x * 0.3, 2, 8) - 0.62) * (b / ph) * 1.2; // streaks of rust and rain
        p.put(x, y, tone(wall, clamp01(v), x, y, 0.4));
      }
      // Pipes under the roof and down the wall.
      const pipe = (x0, x1, y, r) => { for (let j = -r; j < r; j++) for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, x1); x++) p.put(x, y + j, tone(steel, clamp01(0.62 - (j / r) * 0.5 + lit(x, y) * 0.15 - (x % Math.round(34 * K) < 2 ? 0.25 : 0)), x, y + j, 0.3)); for (let x = Math.floor(x0 / (34 * K)) * 34 * K; x < x1; x += Math.round(34 * K)) if (x > x0) p.rect(x, y - r - 1, 3 * K, r * 2 + 2, steel[3]); };
      pipe(0, W, 7 * K, 3 * K); pipe(0, W, 15 * K, 2 * K); pipe(W * 0.6, W, hy - 42 * K, 2.5 * K);
      for (const x of [0.03, 0.345, 0.665]) paintColumn(p, W * x, 9 * K, hy + 4, 3 * K, steel, { base: 0.45, lit: x < 0.49 ? 1 : -1 });
      for (let x = 0; x < W; x++) for (let k = 0; k < 5 * K; k++) p.put(x, hy - 1 * K + k, (x + k) % Math.round(10 * K) < 5 * K ? tone(yellow, 0.75 - k * 0.08) : ink('#1c1a20'));
      // Two big turbines; their blades turn slowly.
      const fans = [];
      for (const [x, r] of [[0.215, 17], [0.79, 17]]) {
        const X = Math.round(W * x), Y = Math.round(hy - 18 * K), R = Math.round(r * K);
        for (let j = -R - 3; j <= R + 3; j++) for (let i = -R - 3; i <= R + 3; i++) { const q = Math.hypot(i, j); if (q <= R + 3) p.put(X + i, Y + j, q > R ? tone(steel, clamp01(0.62 - (i + j) / R * 0.3 + (q > R + 2 ? -0.25 : 0))) : tone(inks('#070d12', '#101c24', '#1a2c36'), clamp01(1 - q / R + 0.1), i, j, 0.5)); }
        const pics = _frames(6, (n) => { const g = new Pix(R * 2 + 1, R * 2 + 1); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const q = Math.hypot(i, j), a = ((Math.atan2(j, i) + 7 - n * 0.2618 - q * 0.02) % 1.5708) / 1.5708; if (q < R - 1 && q > R * 0.2 && a < 0.45) g.put(i + R, j + R, tone(steel, clamp01(0.62 - a * 0.9 - (q / R) * 0.12))); else if (q <= R * 0.24) g.put(i + R, j + R, tone(steel, 0.8 - (i + j) / R)); } return g; });
        fans.push([pics, X - R, Y - R]);
        for (let a = 0; a < 6.283; a += 0.785) p.rect(X + Math.cos(a) * (R + 1.5) - 1, Y + Math.sin(a) * (R + 1.5) - 1, 2, 2, steel[6]);
      }
      const turning = (ctx, t) => fans.forEach(([pics, x, y], i) => ctx.drawImage(pics[Math.floor(t * 4 * (i ? 1 : -1) % 6 + 6) % 6], x, y));
      // The floor: steel plates with a painted path.
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => {
        const ax = Math.abs(X), t = tileAt(X, Z, d, 0.7), far = clamp01(1 - d / (34 * K));
        if (ax > 0.5 && ax < 0.58 + 1 / d) return tone(yellow, clamp01(0.62 + (hash(Math.floor(X * 40), Math.floor(Z * 30), 3) > 0.84 ? -0.5 : 0) - (1 - far) * 0.1));
        let v = 0.34 + far * 0.24 + (t.far ? 0 : (hash(t.i, t.j, 5) - 0.5) * 0.16);
        const u = (((X / 0.7) % 1) + 1) % 1, w = (Z / 0.7) % 1;
        if (t.edge) v -= 0.2;
        else if (d > 24) { // rivets, and the raised pattern of the plates
          if (Math.abs(Math.abs(u - 0.5) - 0.42) * 0.7 * d < 1 && Math.abs(Math.abs(w - 0.5) - 0.42) < 0.03) v += 0.32;
          const a = Math.floor(u * 12), b = Math.floor(w * 12); if (ax < 0.5 && (a + b) % 2 && Math.abs((u * 12) % 1 - 0.5) < 0.3 && Math.abs((w * 12) % 1 - 0.5) < 0.2) v += 0.09;
        }
        return tone(steel.slice(0, 6), clamp01(v + (fbm(X * 3, Z * 3, 6) - 0.5) * 0.2), x, y, 0.35);
      });
      paintMirror(p, hy + 4, 0.2, hy * 0.6);
      // The reactor in the middle: a glass tube full of light.
      const ry = Math.round(hy + 9 * K), rw = 12 * K, top = Math.round(hy - 52 * K);
      paintShade(p, cx, ry, rw * 2.1, 4 * K, steel[0], 0.6);
      paintColumn(p, cx, top + 10 * K, ry - 12 * K, rw, hot, { base: 0.66, lit: 0, flutes: 3 });
      for (let y = Math.round(top + 10 * K); y < ry - 12 * K; y++) { p.put(cx - rw + 1, y, ink('#ffffff')); p.put(cx + rw - 2, y, hot[0]); for (let i = -2; i < 1; i++) p.put(cx - rw * 0.55 + i, y, hot[4]); }
      for (let i = 0; i < 5; i++) paintBand(p, cx, Math.round(top + (11 + i * 9.4) * K), rw + 2 * K, Math.round(2.4 * K), steel, -1, 0.6);
      paintColumn(p, cx, ry - 12 * K, ry - 5 * K, rw * 1.25, steel, { base: 0.5 }); paintColumn(p, cx, ry - 5 * K, ry, rw * 1.6, steel, { base: 0.4 }); paintBand(p, cx, ry - 12 * K, rw * 1.3, 2 * K, steel, -1, 0.85); paintBand(p, cx, ry - 5 * K, rw * 1.65, 2 * K, steel, -1, 0.8);
      paintColumn(p, cx, top - 20 * K, top + 4 * K, rw * 0.55, steel, { base: 0.45 }); paintColumn(p, cx, top + 2 * K, top + 10 * K, rw * 1.25, steel, { base: 0.5 }); paintBand(p, cx, top + 9 * K, rw * 1.3, 2 * K, steel, -1, 0.85);
      // Coils with copper windings.
      const copper = inks('#5a2c1c', '#8f4a28', '#c4743c', '#eca866', '#ffd6a0'), tips = [];
      const coil = (x, y, s) => {
        paintShade(p, x + 2 * s, y, 11 * s, 3 * s, steel[0], 0.55);
        paintColumn(p, x, y - 6 * s, y, 8 * s, steel, { base: 0.42 }); paintBand(p, x, y - 7 * s, 8.6 * s, 2 * s, steel, -1, 0.85);
        for (let k = 0; k < 24 * s; k++) for (let i = Math.floor(-4.6 * s); i < 4.6 * s; i++) p.put(x + i, y - 7 * s - k, tone(copper, clamp01((Math.floor(k + i * 0.2) % Math.max(2, Math.round(3 * s)) < 1 ? 0.12 : 0.66) - (i / (4.6 * s)) * 0.4)));
        paintBand(p, x, y - 32 * s, 7 * s, 2 * s, steel, -1, 0.8); paintBall(p, x, y - 38 * s, 6.5 * s, steel); tips.push([x, y - 38 * s, s]);
      };
      coil(W * 0.345, hy + 13 * K, 0.95 * K); coil(W * 0.635, hy + 13 * K, 0.95 * K); coil(W * 0.955, hy + 27 * K, 1.35 * K); coil(W * 0.05, hy + 27 * K, 1.35 * K);
      // Voltorb pretend to be items here.
      for (const [x, y, r] of [[0.43, 21, 4], [0.145, 25, 5], [0.7, 58, 6.5], [0.5, 96, 7]]) { const X = Math.round(W * x), Y = Math.round(hy + y * K), R = r * K; paintShade(p, X + 1, Y + R * 0.9, R * 1.1, R * 0.35, steel[0], 0.55); paintBall(p, X, Y, R, inks('#7a1a24', '#b52a30', '#e24a42', '#ff8f7a')); for (let j = 0; j < R; j++) { const w = Math.sqrt(R * R - j * j); for (let i = Math.floor(-w); i < w; i++) p.put(X + i, Y + j, j < 1 ? ink('#4a1a24') : tone(inks('#a8b0c0', '#dfe4ec', '#ffffff'), 0.7 - (i + j) / R * 0.4)); } }
      const lamps = []; // the panel lights
      for (const [x, y, w, h] of [[W < 300 ? 0.25 : 0.415, 5, 13, 15], [0.725, 6, 14, 16]]) {
        const X = Math.round(W * x), Y = Math.round(hy + y * K);
        paintShade(p, X + w * K * 0.6, Y, w * K * 0.7, 2 * K, steel[0], 0.5);
        paintBox(p, X, Y, w * K, h * K, 3 * K, steel, (u, v) => (u > 0.12 && u < 0.88 && v > 0.5 && v < 0.86 ? tone(inks('#0c2a2c', '#1c5a50', '#5ad69a'), Math.abs(v - 0.68 - Math.sin(u * 11) * 0.09) < 0.04 ? 1 : 0.3) : 0.52));
        for (let i = 0; i < 4; i++) { const q = [X + (2.4 + i * 2.7) * K, Y - 4 * K]; p.rect(q[0], q[1], 2, 2, ink(['#ff6a5a', '#ffd95a', '#7af0a0', '#ffd95a'][i])); lamps.push([q[0], q[1], 5 * K, ink(['#ff6a5a', '#ffd95a', '#7af0a0', '#ffd95a'][i]), 0.45]); }
      }
      paintGlow(p, core[0], core[1], 70 * K, 60 * K, ink('#ffe07a'), 0.34); paintGlow(p, cx, hy + 14 * K, 60 * K, 12 * K, ink('#ffe07a'), 0.3);
      const wires = [[tips[0][0], tips[0][1], cx - rw, core[1] - 8 * K], [tips[1][0], tips[1][1], cx + rw, core[1] - 8 * K]];
      return [p.canvas(), turning, glowing([[core[0], core[1], 44 * K, ink('#ffd95a'), 0.36], ...lamps, ...tips.map(([x, y, s]) => [x, y, 14 * s, ink('#8fd8ff'), 0.4])], 1.1), arcing(wires, ['#6ab8ff', '#f4fbff']), floating(16, cx - 40 * K, hy * 0.3, 80 * K, hy, ['#ffe98a', '#ffffff'], 0.07, 4)];
    },
    pad(px) {
      const steel = inks('#26303e', '#3f4d5e', '#617283', '#8a9baa', '#b5c3cd', '#e0e9ed'), yellow = inks('#8a6414', '#c8961e', '#f2c53a', '#ffe88a');
      rimPad(px, steel, (u, v, r, x, y) => {
        if (r > 0.76) return (Math.floor((Math.atan2(v, u) + 4) * 7.64) & 1) ? tone(yellow, clamp01(0.7 - (u + v) * 0.15)) : ink('#23222a');
        if (r > 0.735) return steel[0];
        const grid = Math.abs(((u * 13 + 40) % 1) - 0.5) > 0.4 || Math.abs(((v * 7 + 40) % 1) - 0.5) > 0.36;
        return tone(steel, clamp01((grid ? 0.72 : 0.42) - (u + v) * 0.1 + (r < 0.2 ? 0.14 : 0)), x, y, 0.35);
      }, (u, k, x) => (k > 0.8 ? steel[0] : (x % 9 < 1 ? steel[0] : tone(steel, clamp01(0.42 - u * 0.25 - k * 0.2)))));
    },
  },

  // ---------- Seafoam Islands: a cave of blue ice ----------
  seafoam: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(901), cx = W * 0.49, f = 165 * K;
      const ice = inks('#143a6e', '#1f5590', '#3176b2', '#4f9bd0', '#7fc0e6', '#b4e0f4', '#e2f6fc'), snow = inks('#7fb4dc', '#a9d2ec', '#cfe8f6', '#eaf6fc', '#ffffff');
      const mx = cx, my = hy * 0.63, hole = (x, y) => Math.hypot((x - mx) / (25 * K), Math.max(0, my - y) / (27 * K)) + (noise(x * 0.12, y * 0.12, 6) - 0.5) * 0.3;
      // Through the opening: daylight, the sea and a rock with snow on it.
      for (let y = 0; y < hy + 4; y++) for (let x = Math.floor(mx - 40 * K); x < mx + 40 * K; x++) p.put(x, y, y > hy - 5 * K ? tone(inks('#3a8fd0', '#6cb8e6', '#aee0f6'), 0.3 + noise(x * 0.15, y * 1.1, 3) * 0.6, x, y, 0.5) : tone(inks('#7cc4f0', '#a8dcf6', '#d2effb', '#fbfdf4'), (y / hy) ** 1.2 + 0.06, x, y, 0.7));
      paintPeaks(p, hy - 4 * K, [[mx - 12 * K, 13 * K, 14 * K], [mx + 13 * K, 9 * K, 12 * K]], inks('#5a8fc0', '#82b2d8', '#b0d4ea'), inks('#cfe8f6', '#ffffff'), 5);
      const lit = (x, y) => clamp01(1 - Math.hypot((x - mx) / (W * 0.42), (y - my) / (hy * 1.05)));
      paintRockWall(p, 0, hy + 5, 21 * K, ice, 95, (x, y) => (hole(x, y) < 1 && y < hy + 1 ? -1 : 0.2 + lit(x, y) * 0.52 + (hole(x, y) < 1.12 ? 0.24 : 0)));
      for (const x of [0.2, 0.8]) paintTunnel(p, W * x, hy + 4, 11 * K, 19 * K, inks('#0c2450', '#12336a', '#1b4a88'), ice[2]);
      // The frozen floor, with a channel of open water.
      const wx = W * 0.27, wy = hy + 25 * K, inWater = (x, y) => Math.hypot((x - wx) / (62 * K), (y - wy) / (8.5 * K)) + (noise(x * 0.08, y * 0.3, 5) - 0.5) * 0.5;
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => {
        const far = clamp01(1 - d / (40 * K)), crack = Math.abs(noise(X * 2, Z * 2, 9) - 0.5), glass = clamp01(1.1 - Math.hypot((x - cx) / (W * 0.24), (y - hy - 16 * K) / (46 * K)));
        let v = 0.5 + (fbm(X * 1.8, Z * 1.4, 4) - 0.5) * 0.6 + glass * 0.3 + far * 0.05;
        if (noise(X * 1.4 + 9, Z * 1.2, 12) > 0.64) return tone(snow, clamp01(0.62 + (fbm(X * 6, Z * 6, 3) - 0.5) * 0.8), x, y, 0.4);
        if (d > 9 && crack < 0.008 + 0.22 / d) v += 0.26; else if (d > 9 && crack < 0.016 + 0.5 / d) v -= 0.12;
        return tone(ice.slice(1), clamp01(v), x, y, 0.4);
      });
      paintMirror(p, hy + 3, 0.3, hy * 0.9);
      for (let y = Math.floor(wy - 13 * K); y < wy + 13 * K; y++) for (let x = Math.floor(wx - 76 * K); x < wx + 76 * K; x++) { const r = inWater(x, y); if (r < 1) p.put(x, y, inWater(x, y - 2 * K) > 1 ? snow[1] : tone(inks('#0f3468', '#174a86', '#2468aa', '#3d8cc8'), 0.4 + noise(x * 0.1, y * 0.8, 3) * 0.5 - 0.1, x, y, 0.6)); else if (r < 1.1) p.put(x, y, snow[4]); }
      for (const [x, y, r] of [[0.23, 24, 11], [0.35, 28, 8]]) for (let j = -2.4 * K; j < 4 * K; j++) for (let i = -r * K; i < r * K; i++) { const q = Math.hypot(i / (r * K), j / (2.4 * K)), under = Math.hypot(i / (r * K), (j - 2 * K) / (2.4 * K)); if (q < 1) p.put(W * x + i, hy + y * K + j, tone(snow, 0.9 - (i / r / K) * 0.2)); else if (under < 1 && j > 0) p.put(W * x + i, hy + y * K + j, ice[4]); }
      // Icicles, and pillars where they reached the floor.
      for (let i = 0; i < 26; i++) { const x = (i + roll(0.2, 0.8)) * (W / 26); if (Math.abs(x - mx) > 20 * K) paintSpike(p, x, 0, roll(2, 4) * K, roll(8, 24) * K, ice, x < mx ? 1 : -1, 0.4); }
      for (const [x, w, h] of [[0.02, 11, 44], [0.13, 6, 28], [0.33, 5, 22], [0.665, 6, 25], [0.88, 8, 36], [0.99, 12, 50]]) paintSpike(p, W * x, 0, w * K, h * K, ice, x < 0.5 ? 1 : -1, 0.24);
      const pillar = (x, y, w) => { paintShade(p, x, y, w * 2, w * 0.45, ice[0], 0.4); for (let j = 0; j < y; j++) { const t = j / y, q = w * (0.55 + 1.1 * Math.abs(t - 0.55) ** 1.6 * 2.2) + (noise(j * 0.12, x, 4) - 0.5) * w * 0.35; for (let i = Math.floor(-q); i < q; i++) { const u = i / q; p.put(x + i, j, tone(ice, clamp01(0.52 - u * 0.36 * (x < mx ? -1 : 1) + (noise(i * 0.6 + x, j * 0.05, 3) - 0.5) * 0.5 + (Math.abs(u + (x < mx ? -0.5 : 0.5)) < 0.12 ? 0.2 : 0)), i, j, 0.3)); } } };
      pillar(W * 0.665, hy + 7 * K, 5 * K); pillar(W * 0.095, hy + 13 * K, 8 * K); pillar(W * 0.93, hy + 17 * K, 9 * K);
      const shine = [], shard = (x, y, h, w, lean) => { const tip = [x + lean, y - h], a = [x - w + lean * 0.6, y - h * 0.7], b = [x + w + lean * 0.6, y - h * 0.64], m = [x + w * 0.1 + lean * 0.6, y - h * 0.58]; p.poly([a, tip, m, [x + w * 0.1, y], [x - w, y]], (q, r) => tone(ice, 0.96 - ((y - r) / h) * 0.18)); p.poly([m, tip, b, [x + w, y], [x + w * 0.1, y]], (q, r) => tone(ice, 0.56 - ((y - r) / h) * 0.12)); p.line(tip[0], tip[1], m[0], m[1], ice[6]); shine.push([tip[0], tip[1] + 3]); };
      for (const [x, y, s] of [[0.395, 7, 0.75], [0.585, 7, 0.75], [0.02, 34, 1.4], [0.985, 42, 1.5], [0.76, 8, 0.9], [0.46, 74, 0.8]]) for (const [dx, h, w, l] of [[-7, 12, 2.6, -4], [7, 14, 2.8, 4], [-2.5, 20, 3.4, -1.5], [3, 25, 3.6, 2]]) shard(W * x + dx * s * K, hy + (y + Math.abs(dx) * 0.12) * K, h * s * K, w * s * K, l * s * K);
      for (const [x, y, r] of [[0.31, 6, 12], [0.7, 8, 13], [0.86, 12, 15], [0.04, 15, 16], [0.62, 4, 8]]) for (let j = -r * 0.42 * K; j < 1; j++) for (let i = -r * K; i < r * K; i++) if ((i / (r * K)) ** 2 + (j / (r * 0.42 * K)) ** 2 < 1) p.put(W * x + i, hy + y * K + j, tone(snow, clamp01(0.62 - (i / (r * K)) * 0.25 - (j / (r * K)) * 0.7), i | 0, j | 0, 0.3)); // heaps of snow
      paintBeam(p, mx, my, 18 * K, cx - 6 * K, hy + 66 * K, 60 * K, ink('#ffffff'), 0.2);
      const spots = []; for (let i = 0; i < 40; i++) { const x = wx + roll(-54, 54) * K, y = wy + roll(-7, 7) * K; if (inWater(x, y) < 0.75) spots.push([x, y, 8 * K]); }
      for (let i = 0; i < 26; i++) shine.push([roll(0, W), roll(hy * 0.15, H * 0.95)]);
      return [p.canvas(), glinting(spots, ['#c4ecfa', '#ffffff']), twinkling(shine, '#ffffff'), falling(20, W, H, ['#ffffff', '#e2f6fc'], 4, 7, 6)];
    },
    pad(px) {
      const ice = inks('#1f5590', '#3a80bb', '#5fa8d8', '#90cbea', '#bfe5f6', '#e6f7fd', '#ffffff');
      paintDisc(px, {
        thick: 7, shadow: 0.35,
        top: (u, v, x, y) => {
          const r = Math.hypot(u, v), crack = Math.abs(noise(u * 4 + 9, v * 2.4, 5) - 0.5), glass = Math.abs(u * 1.1 + v * 0.6 + 0.4) < 0.1 || Math.abs(u * 1.1 + v * 0.6 + 0.16) < 0.035;
          if (r > 0.93 - noise(Math.atan2(v, u) * 4 + 9, 3) * 0.12) return tone(ice, 0.96 - (v > 0 ? 0 : 0.08)); // snow on the rim
          return tone(ice, clamp01(0.56 + (fbm(x * 0.08, y * 0.3, 4) - 0.5) * 0.5 + (glass ? 0.26 : 0) + (crack < 0.018 ? 0.3 : crack < 0.04 ? -0.1 : 0)), x, y, 0.4);
        },
        side: (u, k, x, y) => (k < 0.18 + hash(x >> 1, 5) * 0.3 ? ice[6] : tone(ice, clamp01(0.55 - k * 0.4 - u * 0.15 + (noise(x * 0.4, k * 1.5, 6) - 0.5) * 0.5), x, y, 0.3)),
      });
    },
  },

  // ---------- Cinnabar Mansion: a burnt house under the volcano ----------
  cinnabar: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(1001), cx = Math.round(W * 0.49), f = 165 * K;
      const paper = inks('#1f1014', '#37191d', '#552628', '#773833', '#985040', '#b87052', '#d89a70'), wood = inks('#1c100e', '#331d17', '#523024', '#754632', '#9a6344', '#bf885c'), soot = ink('#0d080a');
      const wins = [[cx, 20, 45], [W * 0.215, 13, 36], [W * 0.775, 13, 36]].map(([x, w, h]) => [Math.round(x), w * K, h * K, hy - 11 * K]);
      const wain = hy - 13 * K, lit = (x, y) => { let v = 0; for (const [a, w, h, b] of wins) v = Math.max(v, 1 - Math.hypot((x - a) / (w * 3.4), (y - b + h * 0.5) / (h * 1.35))); return clamp01(v); };
      const burn = (x, y) => fbm(x * 0.03 / K, y * 0.035 / K, 17) + (1 - y / hy) * 0.12;
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const l = lit(x, y), b = burn(x, y);
        let c;
        if (y > wain) { const a = (x % Math.round(15 * K)) / (15 * K), q = (y - wain) / (hy + 4 - wain); c = tone(wood, clamp01((q < 0.12 || q > 0.88 ? 0.74 : a < 0.08 ? 0.08 : a < 0.16 || q < 0.24 ? 0.34 : 0.48) + l * 0.2 - 0.06), x, y, 0.3); }
        else if (b > 0.69) { const [id, e] = brick(x, y, Math.round(9 * K), Math.round(5 * K), 7); c = tone(inks('#2a1a1c', '#4a2c2a', '#6e4038', '#93584a', '#b87c62'), clamp01((e ? 0.4 : 0.05) + (id - 0.5) * 0.3 + l * 0.35), x, y, 0.3); if (b < 0.7) c = wood[5]; }
        else { // wallpaper with a pattern of diamonds
          const u = Math.abs(((x / (11 * K)) % 1) - 0.5) + Math.abs(((y / (15 * K)) % 1) - 0.5);
          c = tone(paper, clamp01(0.3 + l * 0.42 + (Math.abs(u - 0.5) < 0.05 ? 0.12 : u < 0.13 ? 0.17 : 0) - clamp01((b - 0.6) * 4) * 0.3), x, y, 0.35);
        }
        const smoke = clamp01((noise(x * 0.025, y * 0.02, 23) - 0.5) * 2 + (1 - y / hy) * 0.55 - l * 0.5);
        p.put(x, y, mixInk(c, soot, Math.round(smoke * 7) / 7 * 0.6));
      }
      // Tall windows. Behind the middle one the volcano glows.
      const dusk = inks('#3a1c3c', '#6c2c40', '#a84640', '#e07a44', '#ffb45a', '#ffe08c');
      wins.forEach(([a, w, h, b], n) => {
        for (let y = Math.floor(b - h - 3); y < b + 3; y++) for (let x = Math.floor(a - w - 3); x <= a + w + 3; x++) {
          const v = (b - y) / h, arch = v > 0.78 ? w * Math.sqrt(Math.max(0, 1 - ((v - 0.78) / 0.22) ** 2)) : w, e = arch - Math.abs(x + 0.5 - a);
          if (e > 0 && v > 0 && v < 1) {
            let c = tone(dusk, clamp01(1 - v * 0.95 + (fbm(x * 0.05, y * 0.12, 5) - 0.5) * 0.35), x, y, 0.6);
            if (n === 0) {
              const s = (y - (b - h * 0.6)) / (h * 0.6), half = (4 + s * 21) * K + (noise(y * 0.4, x < a ? 1 : 2) - 0.5) * 3;
              if (s > 0 && Math.abs(x - a) < half) c = Math.abs(x - a - Math.sin(y * 0.2) * 2) < 1.4 + s * 1.5 && s < 0.9 ? ink(s < 0.4 ? '#ffd35a' : '#ff8a3a') : tone(inks('#2a1624', '#452232', '#6a3440'), clamp01(0.7 - (x - a) / half * 0.45), x, y, 0.4);
              else if (s < 0.1 && s > -0.55 && Math.abs(x - a - s * 6) < (4 - s * 11) * K * (0.6 + noise(y * 0.3, x * 0.05, 3) * 0.6)) c = mixInk(c, ink(s > -0.12 ? '#ff9a4a' : '#5a3440'), 0.55);
            }
            const bars = Math.abs(((x + 0.5 - a) / w * 2 + 9) % 1 - 0.5) > 0.5 - 0.9 / w || Math.abs((v * 4) % 1 - 0.5) > 0.5 - 1.8 / h;
            const broken = hash(Math.floor((x - a) / w * 2 + 9), Math.floor(v * 4), 11 + n) < 0.35;
            if (bars) c = wood[0]; else if (!broken && ((x + y) % 23 < 3)) c = mixInk(c, ink('#fff0c0'), 0.3);
            else if (broken && noise(x * 0.4, y * 0.4, 9) > 0.62) c = wood[1];
            p.put(x, y, c);
          } else if (v > -0.06 && v < 1.06 && e > -2.6) p.put(x, y, tone(wood, x < a ? 0.9 : 0.55));
        }
        // what is left of the curtains
        for (const s of [-1, 1]) for (let i = 0; i < w * 0.4; i++) { const x = a + s * (w + 3 - i), len = h * (1.05 - i / w * 1.1) * (0.55 + noise(i * 0.35 + n * 9, s + 3, 4) * 0.6); for (let k = 0; k < len; k++) p.put(x, b - h - 3 * K + k, k > len - 2 ? soot : tone(inks('#2a0f1c', '#4c1a2a', '#77293a', '#a54850'), clamp01(0.5 + Math.sin(i * 1.1) * 0.35 - k / h * 0.2))); }
        p.rect(a - w - 5 * K, b - h - 4 * K, w * 2 + 10 * K, 2 * K, inks('#8a5a28')[0]); p.rect(a - w - 5 * K, b - h - 4 * K, w * 2 + 10 * K, 1, ink('#e0ac5a'));
      });
      // The chessboard floor, with holes where it burnt through.
      const light = inks('#4a2e28', '#6e483a', '#94684e', '#b98c68', '#dab488'), dark = inks('#170c0f', '#2a161a', '#43242a', '#613438');
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => {
        const t = tileAt(X, Z, d, 0.46), l = clamp01(1.15 - Math.hypot((x - cx) / (W * 0.33), (y - hy - 24 * K) / (54 * K))), n = noise(X * 1.5 + 4, Z * 1.5, 27);
        if (n > 0.72 && d > 18) return n < 0.735 ? wood[4] : tone(inks('#080506', '#140b0d', '#23130f'), clamp01((n - 0.72) * 3), x, y, 0.4);
        if (t.edge) return dark[0];
        const gone = !t.far && hash(t.i, t.j, 9) > 0.9;
        const v = 0.36 + l * 0.42 + (fbm(X * 4, Z * 4, 6) - 0.5) * 0.45 - clamp01((n - 0.6) * 6) * 0.3;
        if (gone) return tone(wood, clamp01(v * 0.8), x, y, 0.3);
        if (t.far) return tone(light, clamp01(v * 0.72), x, y, 0.4);
        return tone(t.odd ? light : dark, clamp01(v), x, y, 0.35);
      });
      paintMirror(p, hy + 4, 0.14, hy * 0.7);
      for (const [a, w, h, b] of wins) paintBeam(p, a, b - h * 0.3, w * 0.8, a + (a === cx ? -8 : a < cx ? 18 : -18) * K, hy + 56 * K, w * 2, ink('#ff9a4a'), 0.24);
      // A bookcase, a statue with a hidden switch, and rubble.
      const bx = Math.round(W * 0.335), by = Math.round(hy + 7 * K), spines = ['#7a2e34', '#2e4a5e', '#8a6a34', '#3f5a3c', '#5a3a5e'];
      paintShade(p, bx + 10 * K, by, 15 * K, 2.4 * K, soot, 0.55);
      paintBox(p, bx, by, 19 * K, 34 * K, 3 * K, wood, (u, v, x, y) => { const s = (v * 4) % 1, book = hash(Math.floor(u * 9), Math.floor(v * 4), 5); return u < 0.08 || u > 0.92 || s < 0.14 ? 0.62 : book > 0.72 || s > 0.5 + book * 0.45 ? 0.04 : (u * 9) % 1 < 0.2 ? 0.1 : ink(spines[Math.floor(book * 6.9) % 5]); });
      const sx = Math.round(W * 0.945), sy = Math.round(hy + 26 * K), grey = inks('#2a2226', '#463a3c', '#6a5a58', '#93807a', '#bfaca0', '#e2d3c2');
      paintShade(p, sx, sy, 20 * K, 4 * K, soot, 0.55);
      paintBox(p, sx - 14 * K, sy, 26 * K, 8 * K, 4 * K, grey, (u) => 0.5 - u * 0.2); paintBox(p, sx - 10 * K, sy - 9 * K, 19 * K, 14 * K, 3 * K, grey, (u, v) => (u > 0.3 && u < 0.7 && v > 0.3 && v < 0.62 ? 0.16 : v > 0.88 ? 0.85 : 0.55 - u * 0.2));
      p.rect(sx - 2 * K, sy - 16 * K, 3 * K, 3 * K, ink('#e2503a')); p.rect(sx - 2 * K, sy - 16 * K, 3 * K, 1, ink('#ff9a7a'));
      paintBall(p, sx, sy - 35 * K, 12 * K, grey); paintBallSign(p, sx, sy - 35 * K, 12 * K, grey[1]); for (let y = -4; y < 4; y++) for (let x = -4; x < 4; x++) if (Math.hypot(x, y) < 2.6 * K) p.put(sx + x, sy - 35 * K + y, grey[5]);
      for (const [x, y, n, s] of [[0.61, 5, 7, 1], [0.09, 13, 9, 1.5], [0.44, 9, 5, 0.8], [0.86, 12, 6, 1.1]]) for (let i = 0; i < n; i++) { const a = W * x + roll(-9, 9) * s * K, b = hy + y * K + roll(-2, 2) * s * K, r = roll(2, 5) * s * K; paintShade(p, a + 1, b + r * 0.4, r * 1.1, r * 0.35, soot, 0.45); paintRock(p, a, b, r, r * 0.75, i % 3 ? grey : wood, 1020 + i + n); }
      for (const [x0, y0, x1, y1, w] of [[0.63, 4, 0.7, -16, 3], [0.03, 20, 0.12, -22, 4.5]]) for (let i = 0; i < 70 * K; i++) { const t = i / (70 * K); for (let k = 0; k < w * K; k++) p.put(W * (x0 + (x1 - x0) * t), hy + (y0 + (y1 - y0) * t) * K + k, tone(wood, clamp01(0.7 - (k / w / K) * 0.6 + (hash(i >> 2, k, 4) - 0.5) * 0.3))); } // fallen beams
      const fire = [[Math.round(W * 0.625), Math.round(hy + 3 * K), 2], [Math.round(W * 0.105), Math.round(hy + 10 * K), 3]];
      for (const [x, y] of fire) paintGlow(p, x, y, 24 * K, 18 * K, ink('#ff8a3a'), 0.4);
      return [p.canvas(), flames(fire, ['#fff0b0', '#ffd25a', '#ff9a3a', '#d8502a']), glowing([[cx, hy - 34 * K, 22 * K, ink('#ff8a3a'), 0.36], ...fire.map(([x, y]) => [x, y, 15 * K, ink('#ff8a3a'), 0.4])], 1.2), floating(34, 0, hy * 0.2, W, H * 0.75, ['#ffb45a', '#ff7a3a', '#ffe08c'], 0.05, 7)];
    },
    pad(px) {
      const light = inks('#6e483a', '#94684e', '#b98c68', '#dab488', '#f2d6ae'), dark = inks('#2a161a', '#43242a', '#613438', '#80484a'), wood = inks('#331d17', '#5a3526', '#845036', '#b0764c', '#dba872', '#f6d6a4');
      rimPad(px, wood, (u, v, r, x, y) => {
        const a = u * 5 + 20, b = v * 3.4 + 20, odd = (Math.floor(a) + Math.floor(b)) & 1;
        if ((a % 1) * px.w * 0.095 < 1 || (b % 1) * px.h * 0.1 < 0.6) return dark[0];
        if (r > 0.72 && hash(Math.floor(a), Math.floor(b), 6) > 0.8) return tone(wood, 0.25, x, y);
        return tone(odd ? light : dark, clamp01(0.62 - r * 0.12 + (fbm(x * 0.14, y * 0.4, 5) - 0.5) * 0.6), x, y, 0.4);
      }, (u, k, x) => (x % 11 < 1 ? wood[0] : tone(wood, clamp01(0.42 - k * 0.28 - u * 0.15 + (hash(Math.floor(x / 11), 2) - 0.5) * 0.2))));
    },
  },

  // ---------- Victory Road: the last climb to the League ----------
  victory: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(1101), cx = Math.round(W * 0.49), f = 165 * K;
      const wall = inks('#1f1420', '#352230', '#54363e', '#7a5048', '#a37355', '#c99c6a', '#ecc98c'), stone = inks('#2a1d2a', '#463240', '#6b4e52', '#957060', '#bd9672', '#dfbd8c', '#f8e2b2');
      const gx = cx, gb = Math.round(hy - 5 * K), gw = 19 * K, gh = 45 * K;
      // Daylight, and the League on its mountain.
      for (let y = Math.floor(gb - gh - 2); y < hy + 5; y++) for (let x = Math.floor(gx - gw); x < gx + gw; x++) p.put(x, y, tone(inks('#7ab8ea', '#a6d4f2', '#d2ecf6', '#fdf6d8', '#fffdf0'), clamp01((y - gb + gh) / gh * 1.1), x, y, 0.7));
      paintPeaks(p, gb, [[gx - 11 * K, 17 * K, 18 * K], [gx + 12 * K, 13 * K, 17 * K], [gx, 21 * K, 20 * K]], inks('#8fa8cc', '#abc2dc', '#c9dbea'), inks('#e4f0f8', '#ffffff'), 5);
      const keep = inks('#7a6a9c', '#a294bc', '#d0c6dc', '#f6f0f2'), ky = gb - 18 * K;
      p.rect(gx - 7 * K, ky - 7 * K, 14 * K, 8 * K, keep[2]); p.rect(gx + 3 * K, ky - 7 * K, 4 * K, 8 * K, keep[1]); p.rect(gx - 1.5 * K, ky - 4 * K, 3 * K, 5 * K, keep[0]);
      for (const i of [-8, 6]) { p.rect(gx + i * K, ky - 11 * K, 3 * K, 12 * K, keep[i < 0 ? 3 : 1]); for (let k = 0; k < 4 * K; k++) p.rect(gx + (i - 0.6) * K + k * 0.5, ky - 11 * K - k, Math.max(1, 4 * K - k), 1, ink('#d8564a')); }
      const lit = (x, y) => clamp01(1 - Math.hypot((x - gx) / (W * 0.4), (y - gb + gh * 0.4) / (hy * 1.15)));
      const inGate = (x, y) => { const v = (gb + 4 * K - y) / gh, a = v > 0.62 ? gw * Math.sqrt(Math.max(0, 1 - ((v - 0.62) / 0.38) ** 2)) : gw; return v > 0 && v < 1 ? a - Math.abs(x + 0.5 - gx) : -9; };
      paintRockWall(p, 0, hy + 5, 20 * K, wall, 115, (x, y) => (inGate(x, y) > 0 ? -1 : 0.16 + lit(x, y) * 0.62));
      // The gate, cut from the rock.
      for (let y = Math.floor(gb - gh - 4 * K); y < hy + 4; y++) for (let x = Math.floor(gx - gw - 8 * K); x < gx + gw + 8 * K; x++) {
        const e = inGate(x, y), v = (gb + 4 * K - y) / gh, side = Math.abs(x + 0.5 - gx) - gw, near = v > 0.62 ? Math.hypot((x + 0.5 - gx) / gw, (v - 0.62) / 0.38) : side / gw + 1;
        if (e > 0 || near > 1.3 || near < 1) continue;
        const a = v > 0.62 ? Math.atan2((v - 0.62) / 0.38, (x - gx) / gw) * 4.2 : Math.floor(y / (7 * K)) + 0.5;
        p.put(x, y, near < 1.05 ? stone[6] : near > 1.26 || (v > 0.62 ? ((a % 1) + 1) % 1 < 0.09 : Math.round(y) % Math.round(7 * K) === 0) ? stone[1] : tone(stone, clamp01(0.66 - (near - 1) * 0.8 + (hash(Math.floor(a), x < gx ? 1 : 2, 6) - 0.5) * 0.25), x, y, 0.3));
      }
      paintCaveFloor(p, hy + 3, cx, f, stone, 113, (x, y, d) => 0.32 + clamp01(1.2 - Math.hypot((x - cx) / (W * 0.27), (y - hy - 8 * K) / (68 * K))) * 0.36);
      for (let k = 0; k < 5; k++) { const y = Math.round(gb + (3.4 + k * 2.6) * K), w = gw + (k + 1) * 4.4 * K; for (let x = Math.floor(cx - w); x < cx + w; x++) for (let j = 0; j < 2.7 * K; j++) p.put(x, y + j, tone(stone, clamp01((j < 1.2 * K ? 0.95 : 0.42) - Math.abs(x - cx) / w * 0.2 - k * 0.03))); } // steps
      // Cliffs on both sides, with a waterfall on the left.
      const cliff = (x0, x1, top, base) => { for (let x = Math.max(0, Math.floor(x0)); x < Math.min(W, x1); x++) { const y0 = top + (noise(x * 0.06, base) - 0.5) * 5 * K, yb = base + (noise(x * 0.08, base + 4) - 0.5) * 3 * K; for (let y = Math.floor(y0); y < yb; y++) { const v = (y - y0) / (yb - y0); p.put(x, y, y - y0 < 2.5 * K ? tone(stone, 0.86 - (hash(x >> 1, y, 3) - 0.5) * 0.15) : tone(wall, clamp01(0.62 - v * 0.38 + (noise(x * 0.16, y * 0.05, base) - 0.5) * 0.7 - (noise(x * 0.35, y * 0.03, 3) > 0.7 ? 0.14 : 0)), x, y, 0.35)); } for (let k = 0; k < 3 * K; k++) p.tint(x, yb + k, wall[0], 0.45); } };
      cliff(-5, W * 0.29, hy - 31 * K, hy + 9 * K); cliff(W * 0.79, W + 5, hy - 27 * K, hy + 9 * K); cliff(W * 0.89, W + 5, hy - 10 * K, hy + 22 * K);
      const fw = Math.round(15 * K), fx = Math.round(Math.min(W * 0.2, gx - gw - 26 * K - fw)), f0 = Math.round(hy - 31 * K), f1 = Math.round(hy + 12 * K), aqua = inks('#1f5a8c', '#3480b4', '#5caad4', '#97d2ec', '#d4f0fa');
      for (let y = f0; y < f1; y++) for (let x = fx; x < fx + fw; x++) p.put(x, y, tone(aqua, clamp01(0.5 + (noise(x * 0.6, y * 0.08, 4) - 0.5) * 0.8 - ((x - fx) / fw) * 0.1), x, y, 0.4));
      const inPool = (x, y) => Math.hypot((x - fx - fw / 2) / (40 * K), (y - f1 - 3 * K) / (7 * K)) + (noise(x * 0.09, y * 0.3, 5) - 0.5) * 0.3;
      for (let y = Math.floor(f1 - 6 * K); y < f1 + 13 * K; y++) for (let x = Math.floor(fx - 45 * K); x < fx + fw + 45 * K; x++) { const r = inPool(x, y); if (r < 1 && y > f1 - 2 * K) p.put(x, y, r > 0.9 ? stone[1] : tone(aqua, clamp01(0.35 + (noise(x * 0.1, y * 0.7, 3) - 0.5) * 0.5 + clamp01(1 - Math.hypot((x - fx - fw / 2) / (fw * 0.8), (y - f1) / (4 * K))) * 0.7), x, y, 0.5)); }
      const lx = Math.round(W * 0.845); // a ladder up the cliff
      for (let k = 0; k < 37 * K; k++) for (const i of [0, 7]) p.rect(lx + i * K, hy + 9 * K - k, Math.max(1, 1.4 * K), 1, ink(i ? '#7a4f30' : '#c08a52')); for (let k = 2; k < 36; k += 4) p.rect(lx, hy + 9 * K - k * K, 8 * K, 1.4 * K, ink('#e0b070'));
      for (let i = 0; i < 14; i++) { const x = (i + roll(0.2, 0.8)) * (W / 14); if (Math.abs(x - gx) > 26 * K) paintSpike(p, x, 0, roll(3, 7) * K, roll(8, 22) * K, wall, x < cx ? 1 : -1, 0.12); }
      paintSpike(p, W * 0.01, 0, 14 * K, 40 * K, wall, 1, 0.05); paintSpike(p, W * 0.99, 0, 15 * K, 44 * K, wall, -1, 0.05); paintSpike(p, W * 0.68, 0, 8 * K, 25 * K, wall, -1, 0.08); paintSpike(p, W * 0.32, 0, 7 * K, 20 * K, wall, 1, 0.08);
      // Banners of the League, and round boulders to push.
      const torch = [];
      for (const s of [-1, 1]) {
        const x = Math.round(gx + s * (gw + 17 * K)), y = Math.round(hy + 8 * K);
        paintShade(p, x + 2, y, 10 * K, 2.4 * K, wall[0], 0.5); paintBox(p, x - 6 * K, y, 11 * K, 5 * K, 2 * K, stone, (u) => 0.6 - u * 0.25); paintColumn(p, x, y - 24 * K, y - 5 * K, 3.4 * K, stone, { lit: -s, base: 0.55, flutes: 7 }); paintBand(p, x, y - 25 * K, 5 * K, 3 * K, stone, -s, 0.8);
        for (let k = 0; k < 4 * K; k++) { const w = (2.5 + k / K * 0.8) * K; for (let i = Math.floor(-w); i < w; i++) p.put(x + i, y - 25 * K - k, tone(inks('#6a4318', '#a87224', '#e0ac3e', '#ffe08a'), clamp01(0.6 - s * -(i / w) * 0.3))); }
        torch.push([x, Math.round(y - 29 * K), Math.max(2, Math.round(2.6 * K))]); paintGlow(p, x, y - 32 * K, 24 * K, 20 * K, ink('#ffb04a'), 0.36);
      }
      for (const [x, y, r, n] of [[0.64, 12, 8, 1], [0.955, 38, 13, 2], [0.05, 32, 14, 3], [0.36, 22, 6.5, 4]]) { paintShade(p, W * x + 3, hy + (y + r * 0.85) * K, r * 1.15 * K, r * 0.3 * K, wall[0], 0.5); paintBall(p, W * x, hy + y * K, r * K, stone); for (let i = 0; i < r * r * 0.5 * K; i++) { const a = roll(0, 6.283), q = Math.sqrt(roll()) * 0.85 * r * K; p.tint(W * x + Math.cos(a) * q, hy + y * K + Math.sin(a) * q, stone[i % 3 ? 1 : 6], 0.35); } }
      for (let i = 0; i < 36; i++) { const t = roll() ** 1.3, x = roll(0, W), y = hy + 14 * K + t * (H - hy), r = 1.4 + t * 4 * K; if (inPool(x, y) > 1.1) { paintShade(p, x + 1, y + r * 0.35, r, 1.4, wall[0]); paintRock(p, x, y, r, r * 0.7, stone, 1150 + i); } }
      paintBeam(p, gx, gb - gh * 0.4, gw * 0.9, cx - 8 * K, hy + 70 * K, 62 * K, ink('#fff2c8'), 0.36);
      const foam = []; for (let i = 0; i < 26; i++) { const x = fx + fw / 2 + roll(-34, 34) * K, y = f1 + roll(-1, 8) * K; if (inPool(x, y) < 0.8) foam.push([x, y, 7 * K]); }
      return [p.canvas(), pouring(fx, f0, f1 + 1, fw, ['#ffffff', '#d4f0fa', '#97d2ec', '#5caad4'], 4), glinting(foam, ['#ffffff', '#d4f0fa']), flames(torch, ['#fff6c0', '#ffe070', '#ffb03a', '#f4722a', '#c23a2a']), glowing(torch.map(([x, y]) => [x, y - 3, 15 * K, ink('#ffb04a'), 0.4]), 1.4), floating(26, gx - 40 * K, hy * 0.4, 80 * K, H * 0.5, ['#fff6d0', '#ffffff'], 0.05, 3)];
    },
    pad(px) { stonePad(px, inks('#3a2835', '#5c4248', '#846258', '#ae8769', '#d2ac80', '#eed09c', '#fdeec4')); },
  },

  // ---------- Cerulean Cave: something strong is waiting ----------
  ceruleancave: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(1201), cx = Math.round(W * 0.49), f = 165 * K;
      const wall = inks('#070d1e', '#0d1a34', '#15304e', '#1f4c68', '#307183', '#52a09f', '#95d6c4'), stone = inks('#0c1328', '#162440', '#243c5a', '#385a74', '#547f90', '#80a9ac', '#bcdbd0'), aura = inks('#3a2070', '#6236a8', '#9458dc', '#c890ff', '#f2dcff');
      const sy = hy - 22 * K, lit = (x, y) => clamp01(1 - Math.hypot((x - cx) / (W * 0.34), (y - sy) / (hy * 0.95)));
      paintRockWall(p, 0, hy + 3, 20 * K, wall, 125, (x, y) => 0.12 + lit(x, y) * 0.66);
      for (let y = 0; y < hy + 3; y++) for (let x = 0; x < W; x++) { const l = lit(x, y); if (l > 0.12) p.tint(x, y, aura[2], Math.round(l * l * 8) / 8 * 0.42); }
      for (const [x, w, h] of [[0.18, 13, 22], [0.72, 12, 20], [0.9, 14, 26]]) paintTunnel(p, W * x, hy + 2, w * K, h * K, inks('#03060f', '#060c1a', '#0b1528'), wall[1]);
      // The spire in the lake, with light inside it.
      const base = Math.round(hy + 2);
      const prism = (x, y, h, w, lean, c) => { const tip = [x + lean, y - h], a = [x - w + lean * 0.7, y - h * 0.8], b = [x + w + lean * 0.7, y - h * 0.76], m = [x + w * 0.1 + lean * 0.7, y - h * 0.7]; p.poly([a, tip, m, [x + w * 0.1, y], [x - w, y]], (q, r) => tone(c, 0.92 - ((y - r) / h) * 0.2 - ((q * 2 + r) % 13 === 0 ? 0.2 : 0), q, r, 0.3)); p.poly([m, tip, b, [x + w, y], [x + w * 0.1, y]], (q, r) => tone(c, 0.52 - ((y - r) / h) * 0.14, q, r, 0.3)); p.line(tip[0], tip[1], m[0], m[1], c[4]); p.line(m[0], m[1], x + w * 0.1, y, c[4]); };
      for (const [dx, h, w, l] of [[-19, 20, 3.4, -7], [18, 23, 3.6, 7], [-11, 33, 4.4, -5], [11, 37, 4.6, 5], [0, 58, 6.4, 0], [-5, 24, 4, -2], [6, 21, 4, 2]]) prism(cx + dx * K, base, h * K, w * K, l * K, aura);
      for (let i = 0; i < 18; i++) { const x = cx + roll(-28, 28) * K, r = roll(3, 6) * K; paintRock(p, x, base - 1, r, r * 0.8, stone, 1210 + i, x < cx ? 0.6 : -0.6, -0.6); }
      for (let i = 0; i < 17; i++) { const x = (i + roll(0.2, 0.8)) * (W / 17); if (Math.abs(x - cx) > 14 * K) paintSpike(p, x, 0, roll(3, 6) * K, roll(8, 24) * K, wall, x < cx ? 1 : -1, 0.12); }
      for (const [x, w, h] of [[0.02, 14, 46], [0.12, 8, 30], [0.33, 7, 24], [0.66, 7, 24], [0.86, 9, 33], [0.99, 14, 48]]) paintSpike(p, W * x, 0, w * K, h * K, wall, x < 0.5 ? 1 : -1, 0.03);
      // The lake is a black mirror; the shore is in front.
      const shore = (x) => hy + (25 + (noise(x * 0.022, 4) - 0.5) * 17 + (noise(x * 0.1, 7) - 0.5) * 4) * K;
      const water = inks('#08142c', '#0e2546', '#173e62', '#256280', '#3f8f9c');
      paintGround(p, hy + 2, cx, f, (x, y, X, Z, d) => tone(water, clamp01(0.34 + (noise(x * 0.05, y * 0.6, 3) - 0.5) * 0.4), x, y, 0.4));
      paintMirror(p, hy + 2, 0.62, hy * 0.75, 1.3);
      paintGround(p, hy + 2, cx, f, (x, y, X, Z, d) => {
        const s = shore(x); if (y < s) return 0;
        if (y < s + 1) return stone[6];
        const crack = Math.abs(noise(X * 2.6, Z * 2.6, 19) - 0.5), l = clamp01(1.1 - Math.hypot((x - cx) / (W * 0.34), (y - s) / (52 * K)));
        let v = (y < s + 3 * K ? 0.66 : 0.3) + l * 0.22 + (fbm(X * 4, Z * 4, 13) - 0.5) * 0.55;
        if (crack < 0.012 + 0.25 / d) v -= 0.2; else if (crack < 0.02 + 0.5 / d) v += 0.08;
        const c = tone(stone, clamp01(v), x, y, 0.35);
        return l > 0.1 ? mixInk(c, aura[2], Math.round(l * 6) / 6 * 0.26) : c;
      });
      for (const [x, y, r] of [[0.38, 9, 9], [0.43, 15, 11], [0.6, 10, 9]]) { const X = W * x, Y = hy + y * K; for (let j = -r * 0.3 * K; j < r * 0.55 * K; j++) for (let i = -r * K; i < r * K; i++) { const q = Math.hypot(i / (r * K), j / (r * 0.3 * K)); if (q < 1) p.put(X + i, Y + j, tone(stone, clamp01(0.74 + (noise(i * 0.2 + r, j * 0.5, 4) - 0.5) * 0.5 - (i / r / K) * 0.1))); else if (j > 0 && Math.abs(i) < r * K * 0.97 && Math.hypot(i / (r * K), (j - r * 0.22 * K) / (r * 0.3 * K)) < 1) p.put(X + i, Y + j, stone[1]); } } // stepping stones
      // Crystals and glowing mushrooms on the shore.
      const lights = [[cx, base - 30 * K, 44 * K, aura[2], 0.5]], teal = inks('#125a6a', '#1f8f94', '#4fcabc', '#a6f4dc', '#effff4');
      for (const [x, y, s, c] of [[0.035, 36, 1.3, teal], [0.965, 40, 1.4, aura], [0.27, 33, 0.8, aura], [0.7, 27, 0.7, teal]]) { for (const [dx, h, w, l] of [[-7, 12, 2.4, -4], [7, 14, 2.6, 4], [-2.5, 20, 3, -1.5], [3, 26, 3.4, 2]]) prism(W * x + dx * s * K, hy + (y + Math.abs(dx) * 0.1) * K, h * s * K, w * s * K, l * s * K, c); lights.push([W * x, hy + (y - 10 * s) * K, 24 * s * K, c[2], 0.45]); }
      for (const [x, y, s] of [[0.12, 50, 1.2], [0.15, 53, 0.8], [0.88, 62, 1.2], [0.5, 60, 0.9], [0.525, 63, 0.6], [0.02, 78, 1.5]]) { const X = Math.round(W * x), Y = Math.round(hy + y * K), S1 = s * K; p.rect(X - S1, Y - 6 * S1, 2 * S1, 6 * S1, ink('#a8d8cc')); for (let j = 0; j < 4 * S1; j++) { const w = 5.5 * S1 * Math.sqrt(1 - (j / (4 * S1)) ** 2); for (let i = Math.floor(-w); i < w; i++) p.put(X + i, Y - 6 * S1 - j, tone(teal, clamp01(0.5 + (j / S1) * 0.12 - (i / S1) * 0.05))); } lights.push([X, Y - 7 * S1, 13 * S1, teal[2], 0.42]); }
      for (let i = 0; i < 40; i++) { const t = roll() ** 1.2, x = roll(0, W), y = hy + 30 * K + t * (H - hy - 30 * K), r = 1.6 + t * 4 * K; if (y > shore(x) + 5 * K) { paintShade(p, x + 1, y + r * 0.35, r, 1.4, wall[0]); paintRock(p, x, y, r, r * 0.7, stone, 1250 + i, 0.2, -0.8); } }
      // Stones that float around the spire.
      const rocks = [[-44, 0.38, 6], [-30, 0.72, 4], [36, 0.55, 5], [52, 0.34, 7], [66, 0.75, 4], [-62, 0.62, 5]].map(([x, y, r], i) => { const g = new Pix(r * 2.4 * K, r * 2.4 * K); paintRock(g, g.w / 2, g.h / 2, r * K, r * 0.9 * K, stone, 1290 + i, x < 0 ? 0.6 : -0.6, -0.4); return [g.canvas(), cx + x * K - g.w / 2, hy * y - g.h / 2]; });
      const hovering = (ctx, t) => rocks.forEach(([pic, x, y], i) => ctx.drawImage(pic, Math.round(x), Math.round(y + Math.sin(t * 0.7 + i * 1.3) * 3 * K)));
      const spots = []; for (let i = 0; i < 70; i++) { const x = roll(0, W), y = hy + 4 + roll(0, 26) * K; if (y < shore(x) - 2) spots.push([x, y, 9 * K]); }
      return [p.canvas(), glinting(spots, ['#c890ff', '#95d6c4', '#f2dcff']), hovering, glowing(lights, 0.7), misting(W, hy - 5 * K, 24 * K, '#7a5ac8', 0.36, 6, 2.5), floating(34, cx - 60 * K, 0, 120 * K, hy * 1.2, ['#f2dcff', '#c890ff', '#a6f4dc'], 0.045, 5)];
    },
    pad(px) { stonePad(px, inks('#101a34', '#1d3150', '#30506c', '#4c768a', '#74a1a8', '#a4cabf', '#daf0dc')); },
  },

  // ---------- The Tera Den: a cave of Terastal crystals, with a great one in the middle ----------
  teraden: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(1401), cx = Math.round(W * 0.48), f = 165 * K;
      const wall = inks('#0c0a24', '#17133a', '#261f56', '#3a3076', '#554a98', '#7d74bc', '#b4aee0'), stone = inks('#14122e', '#242048', '#3a3466', '#564e88', '#7a72aa', '#a8a2cc', '#dcd8f0');
      const GEMS = [['#5a1a3a', '#a02c56', '#e0507a', '#ff94a8', '#ffe2e6'], ['#5a3410', '#a8641a', '#eca030', '#ffd468', '#fff6cc'], ['#12503a', '#1f8a58', '#44c878', '#98f0a4', '#e6ffe4'], ['#10406a', '#1c70ac', '#3cacec', '#90dcff', '#e6f8ff'], ['#36207a', '#6038b8', '#9468ec', '#c8a4ff', '#f2e6ff'], ['#5c1c68', '#9a34a8', '#d860dc', '#ffa0f4', '#ffe6fc']].map((c) => inks(...c));
      const ty = hy * 0.46, lit = (x, y) => clamp01(1.05 - Math.hypot((x - cx) / (W * 0.4), (y - ty) / (hy * 1.05)));
      paintRockWall(p, 0, hy + 4, 20 * K, wall, 141, (x, y) => 0.1 + lit(x, y) * 0.68);
      for (const [x, w, h] of [[0.15, 15, 26], [0.83, 16, 28]]) paintTunnel(p, W * x, hy + 3, w * K, h * K, inks('#05040f', '#0a0820', '#121030'), wall[1]);
      for (let i = 0; i < 15; i++) { const x = (i + roll(0.2, 0.8)) * (W / 15); if (Math.abs(x - cx) > 30 * K) paintSpike(p, x, 0, roll(3, 7) * K, roll(9, 27) * K, wall, x < cx ? 1 : -1, 0.12); }
      paintCaveFloor(p, hy + 2, cx, f, stone, 142, (x, y) => 0.24 + clamp01(1.08 - Math.hypot((x - cx) / (W * 0.42), (y - hy - 16 * K) / (62 * K))) * 0.5);
      // A crystal with two lit faces and a dark one.
      const tips = [], lights = [];
      const gem = (x, y, h, w, lean, c) => {
        const tip = [x + lean, y - h], a = [x - w + lean * 0.75, y - h * 0.78], m = [x + w * 0.15 + lean * 0.75, y - h * 0.68], b = [x + w + lean * 0.75, y - h * 0.76], foot = x + w * 0.15;
        p.poly([a, tip, m, [foot, y], [x - w * 0.8, y]], (q, r) => tone(c, clamp01(0.9 - ((y - r) / h) * 0.05 - (((q + r * 2) % 17) < 2 ? 0.24 : 0) - ((r - y + h) / h) * 0.34), q, r, 0.35));
        p.poly([m, tip, b, [x + w * 0.8, y], [foot, y]], (q, r) => tone(c, clamp01(0.56 - ((r - y + h) / h) * 0.34 + (((q - r + 900) % 19) < 1 ? 0.2 : 0)), q, r, 0.35));
        p.line(a[0], a[1], tip[0], tip[1], c[4]); p.line(tip[0], tip[1], m[0], m[1], c[4]); p.line(m[0], m[1], foot, y, c[3]); p.line(a[0], a[1], m[0], m[1], c[4]); p.line(m[0], m[1], b[0], b[1], c[3]);
        tips.push([tip[0], tip[1] + 2]);
      };
      const cluster = (x, y, s, c) => { paintShade(p, x, y + 1, 15 * s * K, 3.4 * s * K, wall[0], 0.55); for (const [dx, h, w, l] of [[-9, 13, 2.8, -5], [9, 15, 3, 5], [-4, 24, 3.7, -3], [5, 20, 3.4, 3], [0, 32, 4.4, 0.6], [-2.6, 11, 2.8, -1]]) gem(x + dx * s * K, y + Math.abs(dx) * 0.1 * K, h * s * K, w * s * K, l * s * K, c); lights.push([x, y - 14 * s * K, 27 * s * K, c[2], 0.42]); };
      // The great crystal: one color for each facet, like a Terastal jewel.
      const base = Math.round(hy + 5 * K), r = 25 * K, top = ty - 27 * K, mid = ty - 4 * K, low = base - 2 * K, ring = [-1, -0.56, 0.06, 0.64, 1];
      for (let i = 0; i < 20; i++) { const x = cx + roll(-44, 44) * K, q = roll(3.5, 8) * K; paintRock(p, x, base + roll(-2, 2) * K, q, q * 0.85, stone, 1410 + i, x < cx ? 0.6 : -0.6, -0.7); }
      for (const [dx, h, w, l, c] of [[-33, 25, 4.4, -10, 3], [34, 27, 4.6, 10, 0], [-24, 39, 5, -9, 2], [25, 42, 5.2, 9, 5]]) gem(cx + dx * K, base, h * K, w * K, l * K, GEMS[c]);
      ring.slice(0, 4).forEach((u, i) => {
        const a = cx + u * r, b = cx + ring[i + 1] * r, ya = mid - (1 - u * u) * -5 * K, yb = mid - (1 - ring[i + 1] ** 2) * -5 * K, up = GEMS[[4, 3, 2, 1][i]], down = GEMS[[5, 4, 3, 0][i]], v = [0.72, 0.92, 0.66, 0.42][i];
        p.poly([[cx - 7 * K + i * 4.6 * K, top], [cx - 7 * K + (i + 1) * 4.6 * K, top], [b, yb], [a, ya]], (q, s) => tone(up, clamp01(v + 0.1 - ((s - top) / (mid - top)) * 0.3 - (((q * 2 + s) % 23) < 2 ? 0.16 : 0)), q, s, 0.35));
        p.poly([[a, ya], [b, yb], [cx + ring[i + 1] * 7 * K, low], [cx + u * 7 * K, low]], (q, s) => tone(down, clamp01(v - 0.02 - ((s - mid) / (low - mid)) * 0.34 + (((q - s + 900) % 21) < 1 ? 0.18 : 0)), q, s, 0.35));
      });
      ring.forEach((u, i) => { const a = cx + u * r, y = mid + (1 - u * u) * 5 * K; p.line(cx - 7 * K + i * 4.6 * K, top, a, y, GEMS[4][4]); p.line(a, y, cx + u * 7 * K, low, GEMS[4][3]); if (i < 4) p.line(a, y, cx + ring[i + 1] * r, mid + (1 - ring[i + 1] ** 2) * 5 * K, ink('#ffffff')); });
      p.line(cx - 7 * K, top, cx + 11.4 * K, top, ink('#ffffff'));
      tips.push([cx - 7 * K, top], [cx - r, mid], [cx + r, mid], [cx + 0.06 * r, mid + 5 * K]);
      lights.push([cx, mid, 62 * K, GEMS[4][2], 0.5]);
      paintRock(p, cx - 7 * K, base + 1, 9 * K, 6 * K, stone, 1440, 0.4, -0.8); paintRock(p, cx + 8 * K, base + 1, 8 * K, 5 * K, stone, 1441, -0.4, -0.8);
      // Six colors around the cave.
      for (const [x, y, s, c] of [[0.05, 12, 1.1, 0], [0.265, 9, 0.66, 1], [0.72, 9, 0.7, 3], [0.95, 13, 1.15, 2], [0.09, 47, 1.25, 4], [0.97, 54, 1.3, 1], [0.36, 62, 0.5, 5]]) cluster(W * x, hy + y * K, s, GEMS[c]);
      for (let i = 0; i < 34; i++) { const t = roll() ** 1.2, x = roll(0, W), y = hy + 16 * K + t * (H - hy - 16 * K), q = (1.6 + t * 3.6) * K; paintShade(p, x + 1, y + q * 0.35, q, 1.4, wall[0]); if (i % 3) paintRock(p, x, y, q, q * 0.7, stone, 1450 + i, 0.2, -0.8); else gem(x, y + q * 0.4, q * 2.6, q * 0.6, (i % 2 ? 1 : -1) * q * 0.5, GEMS[(i / 3) % 6]); }
      return [p.canvas(), glowing(lights, 0.7), twinkling(tips, '#ffffff'), misting(W, Math.round(hy - 5 * K), Math.round(22 * K), '#9a7af0', 0.3, 14, 2.5), floating(38, cx - 80 * K, 0, 160 * K, hy * 1.3, ['#ffffff', '#ffa0f4', '#90dcff', '#98f0a4', '#ffd468'], 0.045, 14)];
    },
    pad(px) { stonePad(px, inks('#14122e', '#2a2550', '#453e74', '#675f9a', '#9088bc', '#bcb6dc', '#eae6fa')); },
  },

  // ---------- Training Grounds: a clay court on a clear morning ----------
  training: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), roll = dice(1301), cx = Math.round(W * 0.49), f = 165 * K;
      paintSky(sky, hy + 3, inks('#3f93e4', '#5ba6ec', '#7cbbf2', '#a0d0f6', '#c4e4fa', '#e6f5fa'));
      const far = new Pix(W * 1.5, hy); for (let i = 0; i < 5; i++) paintCloud(far, (i + 0.4) * (far.w / 5), hy * (0.4 + roll(0, 0.3)), 58 * K * roll(0.7, 1.3), CLOUDS, 1310 + i);
      const p = new Pix(W, H), base = Math.round(hy + 3);
      paintForest(p, base - 6 * K, 7 * K, 2, inks('#2a6e48', '#3a8a4c', '#58a852', '#84c662', '#b4e07c'), 1311, (x) => 7 * K * noise(x * 0.02, 6) + 5 * K);
      const plank = inks('#5a3a26', '#7e5433', '#a47243', '#c79559', '#e4b97c', '#f8dca8'), steel = inks('#3a4660', '#5f6f8c', '#93a3ba', '#cbd6e2', '#ffffff');
      // Stands for the crowd on both sides, a scoreboard in the middle.
      for (const [x0, x1] of [[-0.02, 0.33], [0.66, 1.02]]) for (let r = 0; r < 5; r++) for (let x = Math.max(0, Math.floor(W * x0 + r * 2)); x < Math.min(W, W * x1 - r * 2); x++) for (let k = 0; k < 4.6 * K; k++) p.put(x, base - 5 * K - r * 4.6 * K - k, k > 3 * K ? tone(inks('#a83a40', '#d85a50', '#f08a70'), 0.75 - (x % Math.round(13 * K) < 1 ? 0.6 : 0)) : tone(steel, clamp01(0.32 - r * 0.02 + (x % Math.round(26 * K) < 2 * K ? 0.3 : 0))));
      const fence = Math.round(9 * K);
      for (let x = 0; x < W; x++) for (let k = 0; k < fence; k++) { const w = Math.round(6 * K), a = x % w; p.put(x, base - k, k === fence - 1 ? plank[5] : a === 0 ? plank[0] : tone(plank, clamp01(0.62 + (hash(Math.floor(x / w), 3) - 0.5) * 0.3 - (k < 2 ? 0.25 : 0) + (noise(x * 0.9, k * 0.2, 4) - 0.5) * 0.3 + (a === 1 ? 0.15 : 0)), x, k, 0.3)); }
      const bw = Math.round(27 * K), bh = Math.round(22 * K), bx = cx - Math.round(bw / 2), by = base - Math.round(13 * K);
      for (const i of [4, 21]) paintColumn(p, bx + i * K + 1, by, base, 1.5 * K, steel, { base: 0.5 });
      paintBox(p, bx, by, bw, bh, 2 * K, inks('#142a3c', '#1f4058', '#2c5a74', '#4a86a0', '#9ad0dc'), (u, v) => (u < 0.06 || u > 0.94 || v < 0.08 || v > 0.92 ? 0.8 : 0.22));
      paintBallSign(p, cx, by - bh * 0.62, 5.5 * K, ink('#ffd95a')); for (const i of [-1, 1]) for (let k = 0; k < 3; k++) p.rect(cx + i * 8.5 * K - 1.5 * K, by - (4 + k * 5) * K, 3 * K, 1.6 * K, ink(k < 2 ? '#ffd95a' : '#ff7a5a')); p.rect(cx - 5 * K, by - 4.4 * K, 10 * K, 1.4 * K, ink('#9ad0dc'));
      const clay = inks('#9a5836', '#b87046', '#d18a58', '#e4a672', '#f3c592'), lawn = inks('#3f8f42', '#54a84a', '#70bf55', '#90d268'), chalk = ink('#fff6e4');
      const zc = f / (52 * K), zr = 0.78;
      paintGround(p, base, cx, f, (x, y, X, Z, d) => {
        const ax = Math.abs(X), wide = Z / d, far = clamp01(1 - d / (30 * K)) * 0.2, line = (v, at) => Math.abs(v - at);
        if (ax > 1.95 || d < 7 * K) return tone(lawn, clamp01(0.42 + (fbm(X * 2.4, Z * 1.8, 3) - 0.5) * 0.8 + far + (hash(x, y >> 1, 12) > 0.93 ? 0.18 : 0)), x, y, 0.5);
        let v = 0.52 + (fbm(X * 2.6, Z * 2.6, 5) - 0.5) * 0.6 + far + (hash(x, y, 4) > 0.97 ? -0.22 : 0);
        if (ax > 1.9 || d < 7.8 * K) v -= 0.3;
        const r = Math.hypot(X, (Z - zc) * 0.62), w = 0.03 + 0.4 / d, wz = 0.03 + wide * 0.4;
        const mark = line(ax, 1.55) < w || (ax < 1.55 && (line(Z, f / (12 * K)) < 0.12 + wide * 0.5 || line(Z, zc) < wz && r > 0.2)) || line(r, zr) < w + wide * 0.2 || line(r, 0.2) < w + wide * 0.2;
        if (mark && noise(X * 14, Z * 14, 8) > 0.24) return ax > 1.56 + w ? tone(clay, v) : chalk;
        return tone(clay, clamp01(v), x, y, 0.45);
      });
      // Things to train with: sandbags, targets, dummies and tyres.
      const dirt = ink('#6a3a28'), canvasBag = inks('#7a2c34', '#a8424a', '#d46a62', '#f0a08a');
      const bag = (x, y, s) => { paintShade(p, x + 2 * s, y, 11 * s, 2.4 * s, dirt, 0.45); for (const i of [-10, 10]) paintColumn(p, x + i * s, y - 34 * s, y, 1.3 * s, plank, { base: 0.55 }); p.rect(x - 12 * s, y - 35 * s, 24 * s, 2 * s, plank[4]); p.rect(x - 12 * s, y - 33 * s, 24 * s, 1, plank[1]); p.line(x, y - 33 * s, x, y - 27 * s, steel[1]); paintColumn(p, x, y - 27 * s, y - 8 * s, 4.6 * s, canvasBag, { base: 0.58 }); paintBand(p, x, y - 24 * s, 4.7 * s, 2 * s, canvasBag, -1, 0.95); paintBand(p, x, y - 12 * s, 4.7 * s, 2 * s, canvasBag, -1, 0.95); };
      const target = (x, y, s) => { paintShade(p, x + 2 * s, y, 9 * s, 2 * s, dirt, 0.45); p.line(x - 5 * s, y, x, y - 14 * s, plank[1]); p.line(x + 5 * s, y, x, y - 14 * s, plank[1]); p.line(x - 5 * s + 1, y, x + 1, y - 14 * s, plank[3]); for (let j = -9 * s; j < 9 * s; j++) for (let i = -9 * s; i < 9 * s; i++) { const r = Math.hypot(i, j) / (9 * s); if (r < 1) p.put(x + i, y - 17 * s + j, r > 0.92 ? ink('#8a3a3a') : Math.floor(r * 4.4) % 2 ? ink('#f6ece0') : tone(inks('#b83a40', '#e0584e'), 0.6 - i / s * 0.06)); } };
      const tyres = (x, y, s, n) => { paintShade(p, x + 2 * s, y, 9 * s, 2.4 * s, dirt, 0.45); for (let k = 0; k < n; k++) { const Y = y - k * 4.6 * s; paintColumn(p, x, Y - 4.4 * s, Y, 7.5 * s, inks('#1c202c', '#30384a', '#4c566c', '#78849a'), { base: 0.48, flutes: 22 }); } const Y = y - n * 4.6 * s; for (let j = -2.4 * s; j < 2.4 * s; j++) for (let i = -7.5 * s; i < 7.5 * s; i++) { const r = Math.hypot(i / (7.5 * s), j / (2.4 * s)); if (r < 1) p.put(x + i, Y + j, r < 0.5 ? ink('#11141c') : ink('#5a667e')); } };
      bag(W * 0.345, hy + 13 * K, 0.8 * K); target(W * 0.265, hy + 11 * K, 0.75 * K); target(W * 0.64, hy + 11 * K, 0.75 * K); tyres(W * 0.18, hy + 12 * K, 0.8 * K, 3);
      bag(W * 0.955, hy + 30 * K, 1.25 * K); tyres(W * 0.045, hy + 31 * K, 1.3 * K, 2); tyres(W * 0.885, hy + 14 * K, 0.9 * K, 2);
      const poles = [0.375, 0.61, 0.13, 0.86].map((x) => [Math.round(W * x), Math.round(hy - 45 * K)]);
      for (const [x, y] of poles) { paintColumn(p, x, y, base - 6 * K, 1.1 * K, steel, { base: 0.7 }); paintBall(p, x, y - 1, 1.8 * K, inks('#c8901e', '#ffd95a', '#fff3b0')); }
      const flags = (ctx, t) => poles.forEach(([x, y], n) => { for (let i = 0; i < 17 * K; i++) { const w = Math.round(Math.sin(t * 2.6 - i * 0.32 + n) * (i / (17 * K)) * 2.4), h = Math.round((10 - i / K * 0.26) * K); ctx.fillStyle = Math.sin(t * 2.6 - i * 0.32 + n + 1.2) > 0.2 ? ['#f07a62', '#6ab0f0'][n % 2] : ['#d64a42', '#3f86d8'][n % 2]; ctx.fillRect(x + 1 + i, y + 1 + w, 1, h); if (i > 3 * K && i < 9 * K) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x + 1 + i, y + 1 + w + Math.round(h * 0.42), 1, Math.max(1, Math.round(h * 0.2))); } } });
      const tall = []; grassPatch(tall, W * 0.02, hy + 16 * K, W * 0.09, 4 * K, 6 * K, hy, K, roll, W);
      return [sky.canvas(), drifting(far, 1.2), p.canvas(), swaying(tall, BLADES, K, 15), flags, floating(12, 0, hy, W, H * 0.5, ['#fff0d8', '#f3c592'], 0.04, 8)];
    },
    pad(px) {
      const clay = inks('#b87046', '#cf8856', '#e2a26c', '#f0bd88', '#fad8ac'), stone = inks('#6a6478', '#8f8a9c', '#b6b2c0', '#dad8e0', '#ffffff'), chalk = ink('#fff8ea');
      rimPad(px, stone, (u, v, r, x, y) => {
        if (r > 0.7 && r < 0.75 || r > 0.2 && r < 0.26 || (Math.abs(v) < 0.045 && r > 0.26 && r < 0.7)) return chalk;
        return tone(clay, clamp01(0.55 + (fbm(x * 0.14, y * 0.45, 5) - 0.5) * 0.6 + (hash(x, y, 3) > 0.95 ? -0.2 : 0)), x, y, 0.4);
      }, (u, k, x) => (Math.round(x + (k > 0.6 ? 6 : 0)) % 12 < 1 || Math.abs(k - 0.6) < 0.08 ? stone[0] : tone(stone, clamp01(0.5 - u * 0.2 - k * 0.2))));
    },
  },

  // ---------- Battle Tower: the arena above the clouds ----------
  // Nugget Bridge, north of Cerulean City: golden planks and a railing over the river. Across the water is the cliff with the mouth
  // of Cerulean Cave.
  nuggetbridge: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), roll = dice(2401), bank = Math.round(hy - 13 * K), dock = Math.round(hy + 7 * K), f = 165 * K;
      paintSky(sky, bank + 3, inks('#3a8fe2', '#55a3ec', '#78baf2', '#9ecff6', '#c6e6fb', '#eaf6f4'));
      const far = new Pix(W * 1.5, bank), near = new Pix(W * 1.6, bank);
      for (let i = 0; i < 6; i++) paintCloud(far, (i + 0.4) * (far.w / 6), bank * (0.74 + roll(0, 0.12)), 38 * K * roll(0.8, 1.3), CLOUDS.slice(1), 2410 + i);
      for (let i = 0; i < 3; i++) paintCloud(near, (i + 0.5) * (near.w / 3), bank * (0.36 + roll(0, 0.2)), 66 * K * roll(0.8, 1.2), CLOUDS, 2420 + i);
      const p = new Pix(W, H), green = inks('#1f5f46', '#2f7f48', '#4a9c4c', '#74bd58', '#a8da72'), rock = inks('#4a4458', '#6a6274', '#8f8690', '#b5aca8', '#d8d0c0', '#f2ecdc');
      paintPeaks(p, bank, [[W * 0.1, 26 * K, 46 * K], [W * 0.62, 30 * K, 58 * K], [W * 0.93, 24 * K, 44 * K]], inks('#6f93b8', '#82a6c6', '#9abbd4', '#b6d1e2'), null, 2430);
      paintForest(p, bank - 2 * K, 5.5 * K, 2, inks('#357a5a', '#4a9460', '#68ae68', '#90c87c', '#badf96'), 2431, (x) => 5 * K * noise(x * 0.025, 5) + 3 * K);
      // The cliff and the cave.
      const cx = Math.round(W * 0.36), cw = 44 * K, top = (x) => bank - (25 + noise(x * 0.09, 2, 7) * 5) * K * clamp01((1 - Math.abs(x - cx) / cw) * 3.2);
      paintRockWall(p, bank - 32 * K, bank + 1, 8 * K, rock, 2432, (x, y) => (Math.abs(x - cx) > cw || y < top(x) ? -1 : 0.62 - (x - cx) / cw * 0.16 - ((y - top(x)) / (26 * K)) * 0.18));
      for (let x = Math.floor(cx - cw); x < cx + cw; x++) { const y = Math.round(top(x)), h = (2.4 + noise(x * 0.3, 4, 3) * 3) * K; if (bank - y > 3 * K) for (let k = -1; k < h; k++) p.put(x, y + k, tone(green, clamp01(0.9 - (k / h) * 0.6 + (hash(x, k, 5) - 0.5) * 0.3))); }
      paintTunnel(p, cx - 3 * K, bank + 1, 9 * K, 14 * K, inks('#0c0b16', '#171526', '#2a2638'), rock[0]);
      for (const [x, h, s] of [[0.03, 25, 1], [0.12, 21, 2], [0.19, 26, 3], [0.55, 24, 4], [0.61, 20, 5], [0.7, 27, 6], [0.78, 22, 7], [0.87, 26, 8], [0.96, 23, 9]]) paintTree(p, W * x, bank + 1, h * K, green, inks('#4a3428', '#6f4f38', '#98724e'), 2440 + s);
      // The river, with the far bank mirrored in it.
      const blue = inks('#1f69b4', '#2a80cc', '#3f9ade', '#5fb4ea', '#8cd0f4', '#c2eafb');
      for (let y = bank; y < H; y++) for (let x = 0; x < W; x++) {
        const t = clamp01((y - bank) / (dock - bank));
        p.put(x, y, tone(blue, clamp01(0.66 - t * 0.42 + (noise(x * 0.06, y * 0.9, 4) - 0.5) * 0.42), x, y, 0.6));
      }
      paintMirror(p, bank, 0.34, 14 * K, 1.4);
      for (let x = 0; x < W; x++) { const h = Math.round((1.6 + noise(x * 0.12, 3, 9) * 1.6) * K); for (let k = 0; k < h; k++) p.put(x, bank - 1 + k, k > h - 2 ? ink('#c9a870') : k < 1 ? green[3] : ink('#e8cf98')); }

      // The bridge: boards laid away from us, and a railing with golden balls.
      const land = new Pix(W, H), gold = inks('#7a4a16', '#a3691f', '#c98a2c', '#e6ac42', '#f8cd68', '#fff0ae'), wood = inks('#6e4420', '#93602c', '#b57e3c', '#d09c54', '#e6bb74', '#f6d99c'), dark = ink('#4a2c18');
      paintGround(land, dock, W * 0.5, f, (x, y, X, Z, d) => {
        const w = 0.34, n = Math.floor(X / w), big = d > 9;
        if (joint(X, w, 1 / d)) return d > 22 ? dark : big ? wood[0] : wood[1];
        const pz = Z / d, clear = clamp01((d - 6) / 34), len = 2.6, off = hash(n, 1, 24) * len;
        if (d > 16 && ((Z + off) % len) < pz) return d > 22 ? dark : wood[0];
        const along = (((X / w) % 1) + 1) % 1;
        let v = 0.6 + (hash(n, Math.floor((Z + off) / len), 26) - 0.5) * 0.36 * clear + (noise(X * 34, Z * 1.8, 25) - 0.5) * 0.36 * clear;
        if (big && along * w * d < 2.2) v += 0.16;
        return tone(wood, clamp01(v), x, y, 0.35);
      });
      for (let x = 0; x < W; x++) { land.put(x, dock, gold[5]); land.put(x, dock + 1, gold[4]); for (let k = 2; k < 3.4 * K + 1; k++) land.put(x, dock + Math.floor(k), gold[k < 3 * K ? 2 : 0]); }
      const rail = (y, h) => { for (let x = 0; x < W; x++) for (let k = 0; k < h; k++) land.put(x, y + k, k < 1 ? gold[5] : k >= h - 1 ? gold[1] : gold[3]); };
      const up = Math.round(14 * K), step = 27 * K;
      rail(dock - up + Math.round(2 * K), Math.max(3, Math.round(2.6 * K))); rail(dock - Math.round(6 * K), Math.max(2, Math.round(1.8 * K)));
      for (let x = W * 0.5 - step * Math.ceil(W / step); x < W + step; x += step) {
        for (let q = 1; q < 4; q++) paintColumn(land, x + (q * step) / 4, dock - up + 4 * K, dock, 0.9 * K, gold, { base: 0.45 });
        paintShade(land, x + 2 * K, dock + 3 * K, 5 * K, 1.4 * K, dark, 0.4);
        paintColumn(land, x, dock - up, dock + 3 * K, 2.4 * K, gold, { base: 0.5 });
        paintBand(land, x, dock - up, 3.2 * K, 1.8 * K, gold, -1, 0.75); paintBand(land, x, dock + 1.4 * K, 3.2 * K, 2 * K, gold, -1, 0.6);
        paintBall(land, x, dock - up - 2.8 * K, 3.4 * K, inks('#a8671a', '#dc9a28', '#f8c848', '#ffe88a', '#fffbe0'));
      }
      const glints = (ctx, t) => {
        for (let i = 0; i < 54; i++) {
          const y = Math.round(bank + 3 * K + hash(i, 1, 8) * (dock - bank - 4 * K)), w = 2 + ((y - bank) / (dock - bank)) * 7 * K * (0.6 + 0.4 * Math.sin(t * 1.3 + i));
          const x = ((hash(i, 2, 8) * (W + 30) + t * (2 + hash(i, 3, 8) * 2)) % (W + 30)) - 15;
          ctx.globalAlpha = 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.1)); ctx.fillStyle = i % 3 ? '#b8e6fb' : '#ffffff'; ctx.fillRect(Math.round(x), y, Math.round(w), 1);
        }
        ctx.globalAlpha = 1;
      };
      return [sky.canvas(), drifting(far, 0.7), drifting(near, 1.6), p.canvas(), glints, land.canvas(), floating(12, 0, hy, W, H * 0.5, ['#fff3c0', '#ffe08a'], 0.04, 24)];
    },
    pad(px) {
      const gold = inks('#7a4a16', '#a3691f', '#c98a2c', '#e6ac42', '#f8cd68', '#fff0ae'), wood = inks('#7c4e24', '#a06c32', '#c48c46', '#dcac62', '#f0cb88', '#fce6b4'), dark = ink('#5a3618');
      rimPad(px, gold, (u, v, r, x, y) => {
        const b = (u / (1 + v * 0.08)) * 7.5, n = Math.floor(b), m = (b - n) * ((px.w * 0.475) / 7.5);
        if (m < 1) return dark;
        return tone(wood, clamp01(0.62 + (hash(n, 2, 4) - 0.5) * 0.3 + (noise(x * 0.9, y * 0.22, 4) - 0.5) * 0.32 + (m < 2 ? 0.16 : 0) + (1 - r) * 0.1), x, y, 0.35);
      }, (u, k, x) => (Math.round(x) % 14 < 1 ? gold[0] : tone(gold, clamp01(0.52 - u * 0.25 - k * 0.3))));
    },
  },
  battletower: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), roll = dice(1401), cx = Math.round(W * 0.49), f = 165 * K;
      paintSky(sky, hy + 3, inks('#0f1546', '#1a2768', '#28428c', '#3c66b0', '#5c92cc', '#8fbfdc', '#d2d8dc', '#fbd9b8'));
      for (let i = 0; i < W * 0.4; i++) { const y = roll(0, hy * 0.62); sky.put(roll(0, W), y, ink(i % 3 ? '#a9bcec' : '#ffffff')); }
      const evening = inks('#4a62a4', '#7c8cc0', '#b4b0d0', '#eccfd0', '#fff0dc'), low = new Pix(W * 1.6, hy + 4), high = new Pix(W * 1.5, hy);
      for (let i = 0; i < 4; i++) paintCloud(high, (i + 0.4) * (high.w / 4), hy * (0.44 + roll(0, 0.12)), 46 * K * roll(0.6, 1.2), evening, 1410 + i);
      for (let k = 0; k < 2; k++) for (let i = 0; i < 9; i++) paintCloud(low, (i + (k ? 0.9 : 0.4)) * (low.w / 9), hy + (k ? 4 : -4) * K, (k ? 74 : 60) * K * roll(0.8, 1.25), k ? evening : evening.slice(0, 4), 1420 + i + k * 20);
      const p = new Pix(W, H), steel = inks('#0f1638', '#1c2858', '#30427e', '#4e68a8', '#7e9acc', '#b6cbe8', '#ecf4fc'), cyan = inks('#1a6a9c', '#2ea6d4', '#6fe0f4', '#d8fcff'), gold = inks('#7a5418', '#b88428', '#eabc48', '#ffe898');
      // The floor mirrors the sky.
      const sheen = inks('#0c1236', '#141f50', '#20346e', '#345492', '#5880b4', '#94b4d4');
      const zc = f / (46 * K);
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => {
        const t = tileAt(X, Z, d, 0.8), far = clamp01(1 - d / (52 * K)), wide = Z / d, r = Math.hypot(X, (Z - zc) * 0.55), w = 0.022 + 0.4 / d;
        if (Math.abs(r - 1.02) < w + wide * 0.18 || Math.abs(r - 0.3) < w + wide * 0.15 || (Math.abs(Z - zc) < wide * 0.6 + 0.02 && r > 0.3 && r < 1.02) || (Math.abs(Math.abs(X) - 1.5) < w)) return cyan[2];
        if (Math.abs(r - 1.02) < 0.07 + w + wide * 0.2) return cyan[0];
        let v = 0.3 + far * 0.5 + (t.far ? 0 : (hash(t.i, t.j, 4) - 0.5) * 0.12) + (noise(x * 0.03, y * 0.12, 3) - 0.5) * 0.24;
        if (t.edge) v -= 0.16;
        return tone(sheen, clamp01(v), x, y, 0.4);
      });
      // A wall of glass between steel ribs.
      const sill = Math.round(hy - 2 * K);
      for (let x = 0; x < W; x++) for (let y = sill; y < hy + 4; y++) p.put(x, y, tone(steel, y < sill + 1.5 ? 0.95 : 0.5 - (y - sill) * 0.05));
      for (let i = -6; i <= 6; i++) { const x = Math.round(cx + (i + 0.5) * 38 * K); if (x < -9 || x > W + 9) continue; paintColumn(p, x, 0, sill, 1.8 * K, steel, { base: 0.62, lit: x < cx ? 1 : -1 }); }
      for (const v of [0.34, 0.7]) p.rect(0, sill * v, W, Math.max(1, 1.2 * K), steel[4]);
      for (let i = -6; i <= 6; i++) for (let k = 0; k < 3; k++) { const x0 = cx + (i - 0.36) * 38 * K, y0 = sill * [0, 0.36, 0.72][k]; for (let q = 0; q < sill * 0.25; q++) for (let j = 0; j < 3 * K; j++) if (hash(i, k, 3) > 0.45) p.veil(x0 + 14 * K - q * 0.7 + j, y0 + 2 + q, ink('#ffffff'), 0.16); }
      // The board over the arena.
      const bw = Math.round(46 * K), bh = Math.round(23 * K), bx = cx - (bw >> 1), by = Math.round(hy - 26 * K);
      for (const i of [-15, 15]) paintColumn(p, cx + i * K, 0, by - bh, 1.3 * K, steel, { base: 0.5 });
      paintBox(p, bx, by, bw, bh, 2 * K, steel, (u, v, x, y) => { if (u < 0.04 || u > 0.96 || v < 0.08 || v > 0.92) return 0.86; const n = noise(x * 0.12, y * 0.2, 6); return tone(inks('#0a1a44', '#123070', '#1c4c98', '#2c70bc'), clamp01(0.3 + v * 0.3 + (n - 0.5) * 0.4 + (y % 3 ? 0 : 0.12)), x, y, 0.4); });
      paintBallSign(p, cx, by - bh / 2, 8 * K, cyan[3], cyan[1]); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) p.rect(cx + s * 16 * K - 4 * K, by - (5 + i * 4.2) * K, (i % 2 ? 6 : 8) * K, 1.4 * K, i === 3 ? gold[2] : cyan[2]);
      paintMirror(p, hy + 3, 0.34, hy);
      // Pillars with a strip of light, and golden trim.
      const lights = [[cx, by - bh / 2, 32 * K, ink('#4fc0f4'), 0.34]];
      for (const d of [15, 34, 70]) for (const s of [-1, 1]) {
        const x = Math.round(cx + s * (1.72 * d + 24) * K), y = Math.round(hy + 3 + d * K), w = (3.4 + d * 0.12) * K;
        paintShade(p, x, y, w * 1.9, w * 0.5, steel[0], 0.5);
        paintColumn(p, x, 0, y, w, steel, { lit: -s, base: 0.46 });
        for (let q = 0; q < y - w; q++) { p.put(x - 1, q, cyan[1]); p.put(x, q, cyan[3]); p.put(x + 1, q, cyan[2]); }
        paintBand(p, x, y - w * 0.9, w * 1.35, Math.ceil(w * 0.9), gold, -s, 0.6); paintBand(p, x, y - w * 1.3, w * 1.15, Math.ceil(w * 0.4), gold, -s, 0.85);
        for (let k = 0; k < d * K; k++) for (let q = Math.floor(x - w); q < x + w; q++) p.tint(q, y + k, Math.abs(q - x) < 2 ? cyan[2] : steel[Math.abs(q - x) < w * 0.5 ? 3 : 1], 0.4 * (1 - k / (d * K)));
        lights.push([x, y - 30 * K, 24 * K, ink('#4fc0f4'), 0.26]);
      }
      for (const [x, to] of [[0.3, -26], [0.7, 26]]) paintBeam(p, W * x, 0, 3 * K, cx + to * K, hy + 58 * K, 46 * K, ink('#d8f4ff'), 0.2);
      const spots = []; for (let i = 0; i < 22; i++) spots.push([roll(0, W), roll(hy + 8 * K, H)]);
      return [sky.canvas(), drifting(high, 1.2), drifting(low, 2.6), p.canvas(), glowing(lights, 0.8), twinkling(spots, '#d8fcff'), floating(18, cx - 60 * K, hy * 0.4, 120 * K, hy * 1.2, ['#d8fcff', '#ffe898'], 0.05, 5)];
    },
    pad(px) {
      const steel = inks('#1c2858', '#3a508e', '#6480bc', '#9ab2da', '#ccdcf0', '#f6fbff'), gold = inks('#7a5418', '#b88428', '#eabc48', '#ffe898', '#fffbe0'), cyan = inks('#2ea6d4', '#6fe0f4', '#d8fcff');
      rimPad(px, gold, (u, v, r, x, y) => {
        if (r > 0.8 && r < 0.86) return tone(cyan, clamp01(0.6 - v * 0.4));
        if (r > 0.26 && r < 0.32 || (Math.abs(v) < 0.05 && r > 0.32 && r < 0.8)) return cyan[1];
        const glass = Math.abs(u * 1.1 + v * 0.5 + 0.42) < 0.1 || Math.abs(u * 1.1 + v * 0.5 + 0.18) < 0.035 ? 0.2 : 0;
        return tone(steel, clamp01((r < 0.26 ? 0.8 : v < 0 ? 0.42 : 0.6) + glass - r * 0.1), x, y, 0.4);
      }, (u, k, x) => (k > 0.5 && k < 0.75 ? tone(cyan, clamp01(0.55 - u * 0.4)) : tone(steel, clamp01(0.34 - u * 0.25 - k * 0.12))), { thick: 6.5 });
    },
  },
});
