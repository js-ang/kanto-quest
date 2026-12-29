// The battle stages of the 8 gyms, in gym order: gym0 (Brock) to gym7 (Giovanni). See stages.js for how a stage works.

// The lines of a battle court on the ground: is there one at (X, Z)? zc: how far away the middle is.
function courtLine(X, Z, d, zc, half = 1.5) {
  const wide = Z / d, w = 0.024 + 0.4 / d, r = Math.hypot(X, (Z - zc) * 0.6);
  return Math.abs(r - 0.72) < w + wide * 0.18 || Math.abs(r - 0.18) < w + wide * 0.15 || (Math.abs(Z - zc) < 0.02 + wide * 0.45 && r > 0.18 && Math.abs(X) < half) || Math.abs(Math.abs(X) - half) < w;
}

Object.assign(STAGES, {
  // ---------- Pewter Gym: Brock's hall of stone and fossils ----------
  gym0: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(2001), cx = Math.round(W * 0.49), f = 165 * K;
      const wall = inks('#1e2230', '#303647', '#474e60', '#64697a', '#868793', '#aba7ab', '#d2cabf'), sand = inks('#7d6248', '#9d7f5b', '#bd9d70', '#d8bb8a', '#ecd6a9', '#faecc9'), stone = inks('#2a2a36', '#45434f', '#66616b', '#8b8284', '#b0a49c', '#d5c8b6', '#f3e8d2');
      const fy = hy - 34 * K, fr = 23 * K, lit = (x, y) => clamp01(1.05 - Math.hypot((x - cx) / (W * 0.36), (y - fy) / (hy * 0.95)));
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const [id, e] = brick(x, y, Math.round(25 * K), Math.round(13 * K), 4);
        let v = 0.2 + lit(x, y) * 0.42 + (id - 0.5) * 0.16 + (fbm(x * 0.12, y * 0.12, 5) - 0.5) * 0.3; if (e === 0) v -= 0.2; else if (e === 1) v += 0.12;
        p.put(x, y, tone(wall, clamp01(v), x, y, 0.4));
      }
      // A giant ammonite, still half inside the wall.
      for (let y = Math.floor(fy - fr * 1.35); y < fy + fr * 1.35; y++) for (let x = Math.floor(cx - fr * 1.45); x < cx + fr * 1.45; x++) {
        const dx = (x + 0.5 - cx) / fr, dy = (y + 0.5 - fy) / fr, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), rim = 1.2 + (noise(a * 3 + 9, 4, 5) - 0.5) * 0.28;
        if (r > rim) continue;
        let c = tone(wall, clamp01(0.36 + lit(x, y) * 0.2 - (r > rim - 0.08 ? 0.3 : 0) + (fbm(x * 0.2, y * 0.2, 7) - 0.5) * 0.4), x, y, 0.4);
        const turn = Math.log(Math.max(r, 0.04)) / 0.62 - a / 6.2832, m = ((turn % 1) + 1) % 1; // the spiral
        if (r < 1 && r > 0.05) c = tone(sand, clamp01(0.72 - Math.abs(m - 0.5) * 1.25 - (dx + dy) * 0.18 + (Math.cos(a * 22 + m * 2.4) > 0.5 ? -0.2 : 0.06) - (m < 0.12 ? 0.5 : 0)), x, y, 0.3); else if (r <= 0.05) c = sand[1];
        p.put(x, y, c);
      }
      // Bones to the left and right of it: a long spine with ribs.
      const aside = Math.max(W * 0.265, fr * 1.4 + 23 * K);
      for (const [bx, s] of [[cx - aside, 1], [cx + aside, -1]]) for (let i = 0; i < 9; i++) {
        const x = bx + s * (i - 4) * Math.min(5.6 * K, (cx - aside - 14 * K) / 4), y = fy + 9 * K + Math.sin(i * 0.55) * 4 * K, n = (10 - Math.abs(i - 3) * 1.8) * K;
        paintShade(p, x, y, 4 * K, 2 * K, wall[0], 0.4); p.rect(x - 1.8 * K, y - 1.5 * K, 4 * K, 3 * K, sand[4]); p.rect(x - 1.8 * K, y + 1 * K, 4 * K, 1, sand[1]);
        for (let k = 0; k < n; k++) { const q = Math.sin(k / n * 2.4) * 3 * K * s; p.put(x + q, y + 2 * K + k, sand[k > n - 3 ? 2 : 4]); p.put(x + q + 1, y + 2 * K + k, sand[1]); }
        if (i === 0) for (let j = -4 * K; j < 4 * K; j++) for (let k = -6 * K; k < 6 * K; k++) if ((k / 6) ** 2 + (j / 4) ** 2 < K * K) p.put(x - s * 7 * K + k, y + j, Math.hypot(k + s * 2 * K, j + K) < 1.5 * K ? wall[0] : tone(sand, clamp01(0.8 - (j / K) * 0.1)));
      }
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => {
        const far = clamp01(1 - d / (30 * K)) * 0.18, l = clamp01(1.2 - Math.hypot((x - cx) / (W * 0.36), (y - hy - 30 * K) / (74 * K)));
        const v = 0.3 + l * 0.26 + (fbm(X * 3, Z * 3, 4) - 0.5) * 0.62 + far + (hash(x, y, 6) > 0.96 ? -0.22 : 0);
        if (d > 6 * K && courtLine(X, Z, d, f / (50 * K), 1.7) && noise(X * 9, Z * 9, 3) > 0.3) return tone(sand, clamp01(v + 0.42));
        return tone(sand, clamp01(v), x, y, 0.45);
      });
      // Boulders everywhere, stacked up to climb on.
      const pile = [[0.33, 5, 8, 1], [0.405, 4, 5, 2], [0.62, 4, 7, 3], [0.69, 7, 11, 4], [0.24, 8, 12, 5], [0.79, 9, 13, 6], [0.13, 12, 17, 7], [0.9, 14, 18, 8], [0.02, 21, 22, 9], [1.0, 26, 24, 10], [0.2, 19, 7, 11], [0.845, 25, 8, 12], [0.08, 34, 9, 13]];
      for (const [x, y, r, n] of pile) { paintShade(p, W * x + r * 0.3 * K, hy + (y + r * 0.34) * K, r * 1.2 * K, r * 0.28 * K, wall[0], 0.45); paintRock(p, W * x, hy + y * K, r * K, r * 0.95 * K, stone, 2010 + n, W * x < cx ? 0.35 : -0.35, -0.85); }
      for (let i = 0; i < 40; i++) { const t = roll() ** 1.3, x = roll(0, W), y = hy + 10 * K + t * (H - hy), r = 1.4 + t * 3.4 * K; paintShade(p, x + 1, y + r * 0.35, r, 1.3, sand[0]); paintRock(p, x, y, r, r * 0.7, stone, 2050 + i); }
      // Lamps under the roof.
      for (const [x, to] of [[0.27, -4], [0.49, 0], [0.71, 4]]) { const X = Math.round(W * x); for (let k = 0; k < 5 * K; k++) p.rect(X - (4 + k / K) * K, k, (8 + 2 * k / K) * K, 1, tone(inks('#1a1c28', '#3a4052', '#6a7084'), 0.8 - k * 0.1)); p.rect(X - 8 * K, 5 * K, 16 * K, 2, ink('#fff6d8')); paintBeam(p, X, 5 * K, 8 * K, X + to * 6 * K, hy + 40 * K, 44 * K, ink('#fff0cc'), 0.24); }
      return [p.canvas(), floating(34, W * 0.1, hy * 0.2, W * 0.8, H * 0.6, ['#fff6d8', '#e8d6ac'], 0.04, 4)];
    },
    pad(px) { stonePad(px, inks('#3a3640', '#5a545c', '#7f767a', '#a59a96', '#c8bcae', '#e6dac4', '#fbf2de')); },
  },

  // ---------- Cerulean Gym: Misty's pool ----------
  gym1: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(2101), cx = Math.round(W * 0.49), f = 165 * K;
      const tiles = inks('#3f8fc0', '#5aaad4', '#7cc4e4', '#a2daf0', '#c8edf8', '#e8f9fd', '#ffffff'), steel = inks('#4a6a8c', '#7898b8', '#aac4da', '#d8e8f2', '#ffffff'), water = inks('#0f6eb4', '#1a86c8', '#2b9fd8', '#48b9e6', '#74d2f0', '#a8e8f8', '#dcf8fd');
      const tank = { x0: Math.round(cx - 34 * K), x1: Math.round(cx + 34 * K), y0: Math.round(hy - 52 * K), y1: Math.round(hy - 12 * K) };
      for (let y = 0; y < hy + 3; y++) for (let x = 0; x < W; x++) {
        const s = Math.round(6 * K), e = x % s === 0 || y % s === 0, band = y > hy - 8 * K, l = clamp01(1.1 - Math.hypot((x - cx) / (W * 0.5), (y - hy * 0.3) / hy));
        let v = 0.42 + l * 0.32 + (hash(Math.floor(x / s), Math.floor(y / s), 4) - 0.5) * 0.1 + (e ? 0.1 : 0);
        if (band) v = (Math.floor(x / s) + Math.floor(y / s)) & 1 ? 0.12 : 0.8;
        const wave = Math.abs(y - hy * 0.86 + 11 * K - Math.sin(x * 0.06) * 3 * K) < 2 * K; if (wave && !band) v = 0.08;
        p.put(x, y, tone(tiles, clamp01(v), x, y, 0.3));
      }
      // An aquarium behind the pool; the fish swim on their own layer behind the glass.
      const deep = new Pix(W, tank.y1);
      for (let y = tank.y0; y < tank.y1; y++) for (let x = tank.x0; x < tank.x1; x++) { const v = (y - tank.y0) / (tank.y1 - tank.y0); deep.put(x, y, tone(inks('#0c3f7c', '#12579c', '#1b74b8', '#3298d0', '#62bee4', '#a0def2'), clamp01(0.95 - v * 0.85 + (Math.sin((x + y * 0.5) * 0.17) > 0.55 ? 0.12 * (1 - v) : 0)), x, y, 0.6)); p.put(x, y, 0); }
      for (let i = 0; i < 9; i++) { const x = tank.x0 + roll(2, 66) * K, c = [inks('#a83a6a', '#f07aa8'), inks('#c8702a', '#ffb45a'), inks('#1f7a5a', '#4fc088')][i % 3], h = roll(5, 13) * K; for (let k = 0; k < h; k++) for (const s of [-1, 0, 1]) deep.put(x + s * (k * 0.35) + Math.sin(k * 0.6 + i) * 1.2, tank.y1 - 1 - k, c[(k + s) & 1]); }
      for (let x = tank.x0; x < tank.x1; x++) for (let k = 0; k < 3 * K + noise(x * 0.12, 4) * 3 * K; k++) deep.put(x, tank.y1 - 1 - k, tone(inks('#b08a5a', '#d8b880', '#f2dcae'), hash(x, k, 3)));
      const deepPic = deep.canvas(), room = tank.x1 - tank.x0;
      const fish = (ctx, t) => {
        ctx.drawImage(deepPic, 0, 0);
        for (let i = 0; i < 7; i++) {
          const dir = i & 1 ? 1 : -1, u = (hash(i, 1, 5) + t * (0.018 + hash(i, 2, 5) * 0.02)) % 1, x = Math.round(tank.x0 + 5 + (dir > 0 ? u : 1 - u) * (room - 11)), y = Math.round(tank.y0 + (6 + i * 4.2) * K + Math.sin(t * 0.8 + i) * 2);
          const c = [['#ff7a4a', '#ffffff'], ['#ffd25a', '#c8702a'], ['#8f7af0', '#d8ccff']][i % 3];
          ctx.fillStyle = c[0]; ctx.fillRect(x - 2, y - 1, 5, 3); ctx.fillRect(x - 1, y - 2, 3, 5); ctx.fillRect(x - dir * 4, y - 1, 2, 1); ctx.fillRect(x - dir * 4, y + 1, 2, 1); ctx.fillStyle = c[1]; ctx.fillRect(x, y - 2, 1, 5); ctx.fillStyle = '#1a2440'; ctx.fillRect(x + dir * 2, y - 1, 1, 1);
        }
        ctx.fillStyle = '#dcf8fd';
        for (let i = 0; i < 9; i++) { const u = (hash(i, 7, 5) + t * 0.09) % 1; ctx.globalAlpha = 0.6; ctx.fillRect(Math.round(tank.x0 + (0.15 + Math.floor(i / 3) * 0.33) * room + Math.sin(t + i * 2) * 2), Math.round(tank.y1 - 4 - u * (tank.y1 - tank.y0 - 8)), 1 + (i % 2), 1 + (i % 2)); }
        ctx.globalAlpha = 1;
      };
      for (let k = 0; k < 3 * K; k++) { const c = tone(steel, 0.95 - k * 0.12); p.rect(tank.x0 - k, tank.y0 - k, room + k * 2, 1, c); p.rect(tank.x0 - k, tank.y1 + k, room + k * 2, 1, steel[k < 1 ? 0 : 1]); p.rect(tank.x0 - k, tank.y0 - k, 1, tank.y1 - tank.y0 + k * 2, c); p.rect(tank.x1 + k, tank.y0 - k, 1, tank.y1 - tank.y0 + k * 2, steel[1]); }
      for (const i of [1, 2]) p.rect(tank.x0 + (room * i) / 3, tank.y0, Math.max(1, 1.4 * K), tank.y1 - tank.y0, steel[2]);
      // Round windows, and the star of the gym.
      for (const [x, r] of [[0.21, 13], [0.8, 13], [0.965, 9]]) for (let j = -(r + 3) * K; j < (r + 3) * K; j++) for (let i = -(r + 3) * K; i < (r + 3) * K; i++) { const q = Math.hypot(i, j) / K; if (q < r) p.put(W * x + i, hy - 33 * K + j, Math.abs(i) < 0.8 || Math.abs(j) < 0.8 ? steel[3] : tone(inks('#6cbcf0', '#94d2f6', '#c2e8fb', '#f4fcff'), clamp01(0.5 - j / r / K * 0.4 + (Math.abs(i + j + 4) < 2.5 * K ? 0.4 : 0)), i | 0, j | 0, 0.5)); else if (q < r + 2.4) p.put(W * x + i, hy - 33 * K + j, tone(steel, clamp01(0.62 - (i + j) / (r * K) * 0.3))); }
      // The pool with its lanes. The light makes a net of bright lines on the bottom.
      const net = (X, Z) => { const a = noise(X * 3.4 + noise(X * 2, Z * 2, 8) * 1.6, Z * 3.4 + noise(X * 2 + 5, Z * 2, 9) * 1.6, 4); return Math.abs(a - 0.5); };
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => {
        if (d < 6 * K) return tone(tiles, clamp01(((Math.floor(X * 4) + Math.floor(Z / 4)) & 1 ? 0.75 : 0.95) - (d > 5 * K ? 0.4 : 0)));
        const t = (y - hy) / (H - hy), far = clamp01(1 - d / (50 * K)), n = net(X, Z);
        let v = 0.36 + far * 0.34 - t * 0.12 + (noise(X * 1.4, Z * 1.2, 5) - 0.5) * 0.34;
        if (n < 0.03 + 0.2 / d) v += 0.3; else if (n < 0.07) v += 0.1;
        if (Math.abs(X) < 0.07) v -= 0.22; // the line on the bottom
        return tone(water, clamp01(v), x, y, 0.4);
      });
      paintMirror(p, hy + 3 + 6 * K, 0.2, hy * 0.7, 2);
      for (let x = 0; x < W; x++) { p.put(x, hy + 3 + 6 * K, tiles[6]); p.put(x, hy + 4 + 6 * K, tiles[0]); }
      for (const X of [-1.7, -0.62, 0.62, 1.7]) for (let d = 7 * K, n = 0; d < H - hy + 8; n++) { // the ropes between the lanes
        const r = Math.max(1, d * 0.032), x = cx + X * d, y = hy + 3 + d, c = n % 6 < 3 ? inks('#a8303a', '#e2504a', '#ff9a86') : inks('#b8cada', '#f0f6fa', '#ffffff');
        p.tint(x - 1, y + r, water[0], 0.5); p.tint(x + 1, y + r, water[0], 0.5); paintBall(p, x, y, r, c); d += Math.max(1.2, r * 1.5);
      }
      // The diving tower and a lifeguard's chair.
      const tx = Math.round(W * 0.9), ty = Math.round(hy + 9 * K);
      for (const i of [0, 13]) paintColumn(p, tx + i * K, hy - 26 * K, ty, 1.8 * K, steel, { base: 0.6 });
      for (let k = 3; k < 34; k += 5) p.rect(tx, ty - k * K, 13 * K, 1.5 * K, steel[3]);
      paintBox(p, tx - 26 * K, hy - 26 * K, 44 * K, 3 * K, 3 * K, inks('#1a86c8', '#48b9e6', '#a8e8f8', '#ffffff'), () => 0.6);
      for (const i of [-2, 7, 16]) p.rect(tx + i * K, hy - 38 * K, Math.max(1, 1.2 * K), 10 * K, steel[2]); p.rect(tx - 2 * K, hy - 38 * K, 19 * K, 1.4 * K, steel[4]);
      const board = Math.round(hy + 16 * K); paintShade(p, W * 0.1, board + 9 * K, 24 * K, 4 * K, water[0], 0.4);
      paintBox(p, 0, board + 5 * K, W * 0.085, 7 * K, 3 * K, tiles, (u, v) => (v > 0.75 ? 0.95 : 0.55)); paintBox(p, 0, board - 2 * K, W * 0.17, 2 * K, 4 * K, inks('#a8303a', '#e2504a', '#ff9a86', '#ffd0c0'), () => 0.4);
      for (const [x, y, s] of [[0.335, 34, 1], [0.985, 62, 1.3]]) { const X = W * x, Y = hy + y * K; for (let j = -5 * s * K; j < 5 * s * K; j++) for (let i = -11 * s * K; i < 11 * s * K; i++) { const q = Math.hypot(i / (11 * s * K), j / (4.6 * s * K)); if (q < 1 && q > 0.45) p.put(X + i, Y + j, (Math.floor((Math.atan2(j * 2.4, i) + 3.3) * 1.27) & 1) ? tone(inks('#c23a44', '#f0605a', '#ffa898'), clamp01(0.8 - q * 0.5 - j * 0.03)) : tone(steel, clamp01(1 - j * 0.04))); else if (q < 1.1 && q > 1) p.tint(X + i, Y + j, water[0], 0.4); } } // swim rings
      const spots = []; for (let i = 0; i < 90; i++) { const t = roll() ** 1.3; spots.push([roll(0, W), hy + 11 * K + t * (H - hy - 11 * K), (3 + t * 13) * K]); }
      return [fish, p.canvas(), glinting(spots, ['#ffffff', '#dcf8fd', '#a8e8f8'])];
    },
    pad(px) { // a floating island
      const foam = inks('#c8902a', '#eab840', '#ffdc6a', '#fff0a8', '#ffffff'), blue = inks('#1a6ab0', '#2f8ed0', '#5cb4e8', '#98d8f6', '#d8f4fd');
      rimPad(px, foam, (u, v, r, x, y) => {
        const star = Math.cos(Math.atan2(v, u) * 5 + 1.57), s = r < 0.3 + star * 0.16;
        if (s) return r < 0.12 ? ink('#e2504a') : tone(foam, clamp01(0.75 - v * 0.4));
        return tone(blue, clamp01(0.62 - (u + v) * 0.12 + (Math.floor(r * 9) % 2 ? 0.07 : -0.05) + (hash(x, y, 4) > 0.94 ? 0.2 : 0)), x, y, 0.35);
      }, (u, k) => tone(k > 0.75 ? inks('#a8e8f8', '#ffffff') : foam, clamp01(0.42 - u * 0.2 - k * 0.3)), { thick: 5, shadow: 0.25, width: 0.1 });
    },
  },

  // ---------- Vermilion Gym: Lt. Surge's electric barracks ----------
  gym2: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(2201), cx = Math.round(W * 0.49), f = 165 * K;
      const wall = inks('#101530', '#1a2246', '#293460', '#3d4a7c', '#586798', '#7e8db6', '#b0bcd6'), steel = inks('#1a2036', '#333c58', '#566182', '#828eac', '#b4bed2', '#e4e9f2'), volt = inks('#a86c10', '#e0a41c', '#ffd23a', '#fff08a', '#ffffff');
      const by = hy - 38 * K, lit = (x, y) => clamp01(1 - Math.hypot((x - cx) / (W * 0.3), (y - by) / (hy * 0.8)));
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const rib = x % Math.round(9 * K), l = lit(x, y); // corrugated iron
        let v = 0.24 + l * 0.4 + Math.cos((rib / (9 * K)) * 6.283) * 0.1 - (y / hy) * 0.04 + (noise(x * 0.05, y * 0.05, 3) - 0.5) * 0.12;
        if (y > hy - 17 * K) { v = 0.3 + l * 0.2 + ((x % Math.round(20 * K)) < 1 ? -0.2 : 0); if (y < hy - 15 * K) { p.put(x, y, (x + y) % Math.round(9 * K) < 4.5 * K ? volt[1] : wall[0]); continue; } }
        p.put(x, y, tone(wall, clamp01(v), x, y, 0.35));
      }
      for (const x of [0.02, 0.32, 0.66, 0.97]) { const X = Math.round(W * x); paintBox(p, X - 4 * K, hy + 4, 8 * K, hy + 4, 0, steel, (u, v) => (u < 0.18 || u > 0.82 ? 0.72 : (Math.abs(((v * 7) % 1) - Math.abs(u - 0.5) * 1.6) < 0.13 ? 0.7 : 0.18))); }
      p.rect(0, 5 * K, W, 6 * K, steel[2]); p.rect(0, 5 * K, W, 1, steel[4]); p.rect(0, 11 * K, W, 1, steel[0]); for (let x = 3; x < W; x += Math.round(11 * K)) p.rect(x, 7 * K, 2, 2, steel[4]);
      // The bolt over the door, made of light tubes.
      const bolt = [[4, -21], [-11, 3], [-2, 3], [-6, 21], [12, -5], [3, -5], [9, -21]].map(([x, y]) => [cx + x * K, by + y * K]);
      paintGlow(p, cx, by, 62 * K, 52 * K, ink('#ffd23a'), 0.42);
      const grow = (k) => bolt.map(([x, y]) => [cx + (x - cx) * k, by + (y - by) * k]);
      p.poly(grow(1.24), volt[0]); p.poly(grow(1.1), volt[2]); p.poly(grow(0.8), (x, y) => tone(volt, clamp01(0.95 - (y - by) / (40 * K))));
      // Posters and crates of the army.
      for (const [x, c] of [[0.2, '#b8443e'], [0.785, '#3c7a5a']]) { const X = Math.round(W * x), w = Math.round(17 * K), h = Math.round(22 * K), Y = Math.round(hy - 43 * K); p.rect(X, Y, w, h, ink('#efe4c4')); p.rect(X + 1, Y + 1, w - 2, h - 2, ink(c)); paintBallSign(p, X + w / 2, Y + h * 0.38, 5.4 * K, ink('#efe4c4')); for (const i of [0, 1]) p.rect(X + 3 * K, Y + h * (0.72 + i * 0.12), w - 6 * K, 1.4 * K, ink('#ffd23a')); }
      // The electric gate: two posts with coils, arcs in between.
      const gate = [], gy = Math.round(hy + 9 * K);
      p.rect(cx - 15 * K, hy - 17 * K, 30 * K, 21 * K, ink('#070a18')); for (const i of [-1, 1]) p.rect(cx + i * 15 * K - (i > 0 ? 2 : 0), hy - 17 * K, 2, 21 * K, steel[4]); p.rect(cx - 15 * K, hy - 17 * K, 30 * K, 1.4 * K, steel[4]);
      for (const s of [-1, 1]) { const x = Math.round(cx + s * 22 * K); paintShade(p, x, gy, 10 * K, 2.4 * K, wall[0], 0.5); paintColumn(p, x, gy - 6 * K, gy, 7 * K, steel, { lit: -s, base: 0.45 }); paintColumn(p, x, gy - 36 * K, gy - 6 * K, 3.4 * K, steel, { lit: -s, base: 0.5 }); for (let k = 0; k < 4; k++) { const y = Math.round(gy - (11 + k * 7) * K); paintBand(p, x, y, 5.6 * K, Math.round(3 * K), volt, -s, 0.55); gate.push([x - s * 5 * K, y + 1]); } paintBall(p, x, gy - 39 * K, 4.4 * K, volt, -s * 0.4, -0.5); }
      const arcs = [0, 1, 2, 3].map((k) => [gate[k][0], gate[k][1], gate[k + 4][0], gate[k + 4][1]]);
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => {
        const t = tileAt(X, Z, d, 0.9), far = clamp01(1 - d / (30 * K)) * 0.2, l = clamp01(1.1 - Math.hypot((x - cx) / (W * 0.32), (y - hy - 20 * K) / (64 * K)));
        const ax = Math.abs(X);
        if (ax > 1.62 && ax < 1.78) return Math.floor(X * 7 + Z * 3.4) & 1 ? tone(volt, 0.36 + far) : ink('#1b1c2c');
        let v = 0.3 + far + l * 0.2 + (fbm(X * 3, Z * 3, 5) - 0.5) * 0.44; if (t.edge) v -= 0.18;
        if (courtLine(X, Z, d, f / (50 * K), 1.5)) return tone(volt, clamp01(0.36 + l * 0.2 - (noise(X * 9, Z * 9, 6) < 0.32 ? 0.36 : 0)));
        return tone(steel.slice(0, 5), clamp01(v), x, y, 0.4);
      });
      paintMirror(p, hy + 4, 0.18, hy * 0.7);
      // The famous trash cans: the switches are in two of them.
      const tin = inks('#2a3a4a', '#4a6274', '#7a96a4', '#b0c8d0', '#e4f2f4');
      const can = (x, y, s, open) => { x = Math.round(x); y = Math.round(y); paintShade(p, x + 2 * s, y, 7.5 * s, 2.2 * s, wall[0], 0.5); for (let k = 0; k < 12 * s; k++) { const w = (4.6 + (k / 12 / s) * 1.1) * s; for (let i = Math.floor(-w); i < w; i++) p.put(x + i, y - k, tone(tin, clamp01(0.62 - (i / w) * 0.42 + (((i + 40) % Math.max(2, Math.round(2.6 * s))) < 1 ? -0.16 : 0) - (k < 2 ? 0.2 : 0)))); } const top = y - 12 * s; for (let j = -2 * s; j < 2 * s; j++) for (let i = -6 * s; i < 6 * s; i++) { const r = Math.hypot(i / (6 * s), j / (2 * s)); if (r < 1) p.put(x + i, top + j, open ? (r > 0.8 ? tin[4] : ink('#0c1220')) : tone(tin, clamp01(0.85 - r * 0.3 - (i / (6 * s)) * 0.2))); } if (!open) p.rect(x - 1.5 * s, top - 2.6 * s, 3 * s, 2 * s, tin[3]); else p.rect(x - 1, top - s, 2 * s, 1.4 * s, ink('#ff6a5a')); };
      for (const [y, s, xs] of [[11, 0.72, [0.16, 0.235, 0.31, 0.665, 0.74, 0.815]], [21, 0.95, [0.1, 0.2, 0.3, 0.86, 0.96]], [37, 1.3, [0.03, 0.165]], [58, 1.7, [0.985]]]) xs.forEach((x, i) => can(W * x, hy + y * K, s * K, (i + Math.round(y)) % 7 === 5));
      const lamps = [[cx, by, 34 * K, ink('#ffd23a'), 0.4], ...gate.filter((g, i) => i % 2).map(([x, y]) => [x, y, 12 * K, ink('#8fd8ff'), 0.35])];
      return [p.canvas(), glowing(lamps, 1.2), arcing(arcs, ['#5aa8ff', '#f4fbff']), floating(16, cx - 50 * K, hy * 0.4, 100 * K, hy, ['#fff08a', '#ffffff'], 0.07, 5)];
    },
    pad(px) {
      const steel = inks('#232b48', '#3f4a6c', '#657294', '#95a0bc', '#c6cedf', '#eef2f8'), volt = inks('#a86c10', '#e0a41c', '#ffd23a', '#fff08a', '#ffffff');
      rimPad(px, volt, (u, v, r, x, y) => {
        const a = u * 1.15, b = v * 1.15, bolt = (b < 0.08 && b > -0.62 && a > -0.36 - b * 0.7 - 0.12 && a < 0.12 - b * 0.42) || (b > -0.1 && b < 0.62 && a < 0.34 - b * 0.85 && a > -0.02 - b * 0.36);
        if (bolt) return tone(volt, clamp01(0.62 - v * 0.3));
        return tone(steel, clamp01((r > 0.72 ? 0.62 : 0.4) - (u + v) * 0.12 + (Math.abs(r - 0.72) < 0.025 ? -0.3 : 0) + (noise(x * 0.3, y * 0.5, 5) - 0.5) * 0.12), x, y, 0.35);
      }, (u, k, x) => (Math.floor((x + k * 5) / 7) & 1 ? tone(volt, clamp01(0.45 - u * 0.2 - k * 0.15)) : ink('#1f2338')));
    },
  },

  // ---------- Celadon Gym: Erika's glass garden ----------
  gym3: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), roll = dice(2301), cx = Math.round(W * 0.49), f = 165 * K;
      paintSky(sky, hy + 3, inks('#6abcf0', '#86ccf4', '#a4daf7', '#c2e8f9', '#def4fa', '#f4fbf2'));
      const far = new Pix(W * 1.5, hy); for (let i = 0; i < 5; i++) paintCloud(far, (i + 0.4) * (far.w / 5), hy * (0.44 + roll(0, 0.3)), 54 * K * roll(0.7, 1.3), CLOUDS.slice(2), 2310 + i);
      const p = new Pix(W, H), iron = inks('#7fa89a', '#abcabc', '#d6e8dc', '#ffffff'), leaf = inks('#1c5a3c', '#287244', '#3b904a', '#5caf54', '#8acb62', '#bfe57e');
      paintForest(p, hy + 3, 6 * K, 2, inks('#5aa886', '#74bc90', '#94d09c', '#bce4b0'), 2320, (x) => 5 * K * noise(x * 0.025, 4));
      // The iron frame of the greenhouse: ribs that meet over the middle.
      const span = W * 0.62, top = -hy * 0.35;
      for (let i = -8; i <= 8; i++) { const w = i % 2 ? 1 : Math.max(2, 1.6 * K); for (let y = 0; y < hy; y++) { const t = (y - top) / (hy - top), x = cx + (i / 8) * span * Math.sqrt(t) * 1.15; for (let k = 0; k < w; k++) p.put(x + k, y, iron[k < 1 ? 3 : 1]); } }
      for (const v of [0.22, 0.5, 0.78]) for (let x = 0; x < W; x++) { const y = hy * v + ((x - cx) / span) ** 2 * 13 * K; p.put(x, y, iron[3]); p.put(x, y + 1, iron[1]); }
      for (let i = 0; i < 10; i++) { const x0 = roll(0, W), y0 = roll(0, hy * 0.6); for (let k = 0; k < 17 * K; k++) for (let j = 0; j < 3; j++) if (!p.get(Math.floor(x0 - k * 0.6 + j), Math.floor(y0 + k))) p.veil(x0 - k * 0.6 + j, y0 + k, ink('#ffffff'), 0.4); }
      const lawn = inks('#3a9446', '#4fae4e', '#6cc458', '#8dd766', '#b4e87e', '#dcf6a4'), path = inks('#b49a86', '#cdb59c', '#e4d0b4', '#f4e6cc', '#fffaec');
      const half = (d) => 0.5 * d + 2 * K;
      paintGround(p, hy + 2, cx, f, (x, y, X, Z, d) => {
        const e = half(d) - Math.abs(x - cx), far = clamp01(1 - d / (28 * K)) * 0.2;
        if (e > 0) { const [gap, id] = pebble(X * 5.4, Z * 2.6, 6); return e < 1.2 ? path[0] : tone(path, clamp01(0.55 + (d > 14 ? (id - 0.5) * 0.45 - (gap < 0.09 ? 0.42 : 0) : 0) + far), x, y, 0.35); }
        return tone(lawn, clamp01(0.38 + (fbm(X * 2.4, Z * 1.8, 3) - 0.5) * 0.7 + far + (d > 10 && hash(x, y >> 1, 12) > 0.93 ? 0.18 : 0) - (e > -2 ? 0.2 : 0)), x, y, 0.5);
      });
      const petals = [inks('#b03468', '#ee6f9c', '#ffc0d6'), inks('#c83a3c', '#f4716a', '#ffc8b0'), inks('#c8901e', '#ffd24a', '#fff4b4'), inks('#7450c4', '#ae8cf4', '#e6dcff'), inks('#a8b8d8', '#ffffff', '#ffe27a')];
      const bloom = (x, y, s, c) => { if (s < 1.4) { p.put(x, y, c[2]); p.put(x - 1, y, c[1]); p.put(x + 1, y, c[1]); p.put(x, y - 1, c[1]); p.put(x, y + 1, c[0]); return; } for (let i = 0; i < 6; i++) { const a = i * 1.047; for (let j = -s; j <= s; j++) for (let k = -s; k <= s; k++) if (Math.hypot(j, k) <= s * 0.62) p.put(x + Math.cos(a) * s * 0.85 + k, y + Math.sin(a) * s * 0.7 + j, c[Math.sin(a) > 0.3 ? 0 : 1]); } for (let j = -s; j <= s; j++) for (let k = -s; k <= s; k++) if (Math.hypot(j, k) <= s * 0.5) p.put(x + k, y + j, c[2]); };
      const bush = (x, y, r, c, n) => { paintShade(p, x, y, r * 1.35, r * 0.28, leaf[0], 0.45); paintLeaves(p, x, y - r * 0.5, r * 1.25, r * 0.75, leaf, 2330 + n, 0.4); if (c) for (let i = 0; i < r * 1.1; i++) { const a = roll(0, 6.283), q = Math.sqrt(roll()) * 0.85; bloom(x + Math.cos(a) * q * r * 1.1, y - r * 0.55 + Math.sin(a) * q * r * 0.62, r > 13 * K ? 1.6 * K : 1, c); } };
      // Trees in tubs, hedges full of flowers and an arch of roses.
      const pot = inks('#8a4a34', '#b8674a', '#df9068', '#f8c49a');
      const tub = (x, y, s, c, n) => { paintShade(p, x + 2 * s, y, 9 * s, 2.4 * s, leaf[0], 0.45); for (let k = 0; k < 8 * s; k++) { const w = (5 + (k / 8 / s) * 2) * s; for (let i = Math.floor(-w); i < w; i++) p.put(x + i, y - k, tone(pot, clamp01(0.62 - (i / w) * 0.4 + (k > 6 * s ? 0.2 : 0)))); } paintColumn(p, x, y - 22 * s, y - 8 * s, 1.5 * s, BARK, { base: 0.6 }); paintLeaves(p, x, y - 28 * s, 11 * s, 10 * s, leaf, 2360 + n, 0.36); if (c) for (let i = 0; i < 13; i++) { const a = roll(0, 6.283), q = Math.sqrt(roll()) * 0.85; bloom(x + Math.cos(a) * q * 10 * s, y - 28 * s + Math.sin(a) * q * 9 * s, 1, c); } };
      tub(W * 0.29, hy + 6 * K, 0.95 * K, petals[1], 1); tub(W * 0.69, hy + 6 * K, 0.95 * K, petals[2], 2);
      const ay = Math.round(hy + 7 * K), aw = 19 * K, ah = 36 * K;
      for (let i = 0; i <= 60; i++) { const a = Math.PI * (i / 60), x = cx - Math.cos(a) * aw, y = ay - ah * 0.42 - Math.sin(a) * ah * 0.58; paintLeaves(p, x, y, 4 * K, 3.6 * K, leaf, 2370 + i, 0.5); }
      for (const s of [-1, 1]) for (let y = ay - ah * 0.44; y < ay; y += 3 * K) paintLeaves(p, cx + s * aw, y, 4 * K, 3.6 * K, leaf, 2440 + Math.round(y) + s, 0.5);
      for (let i = 0; i < 46; i++) { const a = roll(-0.55, 3.7), q = aw + roll(-2.6, 2.6) * K, side = a < 0 || a > Math.PI; bloom(side ? cx + (a < 0 ? 1 : -1) * q : cx - Math.cos(a) * q, side ? ay - roll(2, ah / K * 0.42) * K : ay - ah * 0.42 - Math.sin(a) * (ah * 0.58 + roll(-2, 2) * K), i % 3 ? 1 : 1.5 * K, petals[i % 4 === 0 ? 4 : 0]); }
      // A fountain under the arch.
      const stone = inks('#7f8fa4', '#a8b6c6', '#cfd9e2', '#f0f5f8', '#ffffff'), wy = Math.round(hy + 13 * K);
      paintShade(p, cx, wy + 2 * K, 18 * K, 4 * K, path[0], 0.6);
      for (let j = -4 * K; j < 6 * K; j++) for (let i = -16 * K; i < 16 * K; i++) { const q = Math.hypot(i / (16 * K), j / (3.6 * K)), low = Math.hypot(i / (16 * K), (j - 3 * K) / (3.6 * K)); if (q < 1) p.put(cx + i, wy - 2 * K + j, q > 0.84 ? stone[4] : tone(inks('#3f9cc8', '#6cc0e0', '#a8e2f2'), 0.6 - j * 0.05, i | 0, j | 0, 0.7)); else if (low < 1 && j > 0) p.put(cx + i, wy - 2 * K + j, tone(stone, clamp01(0.55 - i / (16 * K) * 0.35))); }
      paintColumn(p, cx, wy - 15 * K, wy - 2 * K, 2 * K, stone, { base: 0.62 }); for (let j = -1.6 * K; j < 3 * K; j++) for (let i = -8 * K; i < 8 * K; i++) if (Math.hypot(i / (8 * K), j / ((j < 0 ? 1.6 : 3) * K)) < 1) p.put(cx + i, wy - 15 * K + j, j < 0 ? ink('#a8e2f2') : tone(stone, clamp01(0.7 - i / (8 * K) * 0.35 - j * 0.05)));
      const jets = [[cx - 7 * K, wy - 13 * K], [cx + 6 * K, wy - 13 * K]].map(([x, y], i) => pouring(Math.round(x), Math.round(y), Math.round(wy - 3 * K), 2, ['#ffffff', '#d4f2fb', '#8fd4ec'], 5 + i)), spout = pouring(cx - 1, Math.round(wy - 21 * K), Math.round(wy - 15 * K), 3, ['#ffffff', '#d4f2fb'], 9);
      [[0.36, 8, 8, 3], [0.625, 8, 8, 0], [0.2, 10, 10, 2], [0.78, 10, 10, 3], [0.1, 15, 14, 0], [0.89, 15, 14, 1], [0.0, 24, 18, 3], [1.0, 28, 20, 0], [0.25, 22, 8, 4], [0.835, 27, 9, 2], [0.09, 41, 10, 1], [0.99, 76, 15, 2]].forEach(([x, y, r, c], n) => bush(W * x, hy + y * K, r * K, petals[c], n));
      for (let i = 0; i < W * H * 0.008; i++) { const t = roll() ** 1.3, x = roll(0, W), y = hy + 9 * K + t * (H - hy), d = y - hy; if (y >= H || Math.abs(x - cx) < half(d) + 3) continue; const g = hash(Math.floor(x / 22), Math.floor(y / 11), 33); if (g > 0.6) { p.put(x, y + 2, leaf[2]); bloom(x, y, t > 0.45 ? 1.5 : 1, petals[Math.floor(g * 97) % 5]); } else paintTuft(p, x, y, 2 + t * 4 * K, 3, lawn, i, roll(-1, 1)); }
      const tall = []; grassPatch(tall, W * 0.13, hy + 57 * K, W * 0.1, 6 * K, 7 * K, hy, K, roll, W);
      return [sky.canvas(), drifting(far, 1), p.canvas(), ...jets, spout, swaying(tall, BLADES, K, 17), falling(22, W, H, ['#ffc0d6', '#ee6f9c', '#ffffff', '#ffd9e6'], -8, 9, 6), floating(14, W * 0.2, hy * 0.5, W * 0.6, H * 0.4, ['#fffbe0', '#fff4b4'], 0.05, 4)];
    },
    pad(px, side) {
      grassPad(px, side, inks('#4fae4e', '#6cc458', '#8dd766', '#a9e27a', '#c6ee94', '#e4f9b8'), inks('#1c5a3c', '#2f8044', '#4fa84e', '#84cc60', '#c0e880'), inks('#8a6a5a', '#b08e76', '#d2b496', '#efd8b8'));
      const s = px.w / 120, roll = dice(side === 'e' ? 31 : 32), c = [inks('#ee6f9c', '#ffe27a'), inks('#ffffff', '#ffd24a'), inks('#ae8cf4', '#fff4b4')];
      for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283 + roll(-0.1, 0.1), x = px.w / 2 + Math.cos(a) * 54 * s, y = (12.5 + Math.sin(a) * 9.6) * s, q = c[i % 3]; for (const [b, d] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) px.put(x + b, y + d, q[0]); px.put(x, y, q[1]); }
    },
  },

  // ---------- Fuchsia Gym: Koga's ninja house ----------
  gym4: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(2401), cx = Math.round(W * 0.49), f = 165 * K;
      const wood = inks('#1a0f1e', '#2c1a2e', '#452a3e', '#643f4a', '#8a5c56', '#b48266', '#dcb084'), paper = inks('#8a7296', '#b498ac', '#d8bcbc', '#f0d9c6', '#fdf0d8');
      const mr = 24 * K, my = hy - 32 * K, ln = 26 * K;
      // Paper doors with the garden's shadows on them, and a round window to the moon.
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const a = ((x - cx + 9999 * 1) % 1 + Math.floor(x - cx) + ln * 100 + ln / 2) % ln, b = (y - 13 * K) % (9.6 * K), l = clamp01(1.1 - Math.abs(x - cx) / (W * 0.52));
        let c;
        if (y < 12 * K) c = tone(wood, clamp01(0.2 + (y % Math.round(4 * K) < 1 ? -0.14 : 0) + l * 0.12), x, y, 0.3);
        else if (y < 15 * K || a < 2.6 * K || y > hy - 3 * K) c = tone(wood, clamp01((a < 1 || Math.abs(y - 12 * K) < 1 ? 0.75 : 0.46) - (a > 1.7 * K && a < 2.6 * K ? 0.24 : 0)));
        else if (y > hy - 15 * K) c = tone(wood, clamp01(0.36 + (noise(x * 0.05, y * 0.7, 4) - 0.5) * 0.4), x, y, 0.3);
        else if (Math.abs(a - ln * 0.36) < 0.6 || Math.abs(a - ln * 0.7) < 0.6 || b < 1) c = wood[3];
        else {
          const cane = [0.1, 0.17, 0.255, 0.74, 0.83, 0.93].some((q, i) => Math.abs(x - W * q - Math.sin(y * 0.03 + i) * 3) < 1.7 * K && (y + i * 11) % Math.round(15 * K) > 1); // shadows of bamboo
          c = tone(paper, clamp01(0.34 + l * 0.42 - (y / hy) * 0.1 - (cane ? 0.34 : 0)), x, y, 0.4);
        }
        p.put(x, y, c);
      }
      for (let y = Math.floor(my - mr - 5 * K); y < my + mr + 5 * K; y++) for (let x = Math.floor(cx - mr - 5 * K); x < cx + mr + 5 * K; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - my, r = Math.hypot(dx, dy);
        if (r > mr + 4.4 * K) continue;
        if (r > mr) { p.put(x, y, tone(wood, clamp01(0.62 - (dx + dy) / mr * 0.3 + (r > mr + 3.6 * K || r < mr + 1 ? -0.3 : 0.05)))); continue; }
        const m = Math.hypot(dx - 5 * K, dy + 5 * K) / (11 * K);
        let c = tone(inks('#1c1648', '#2e2468', '#4a3a8c', '#7458ac'), clamp01(0.4 + dy / mr * 0.5), x, y, 0.6);
        if (m < 1.35) c = mixInk(c, ink('#ffe6c8'), 0.25); if (m < 1) c = tone(inks('#e8c8b0', '#fbe8c8', '#fffbe8'), 0.95 - noise(x * 0.25, y * 0.25, 4) * 0.8);
        for (const [q, w, n] of [[-0.55, 1.7, 1], [-0.28, 1.2, 2], [0.62, 1.9, 3]]) if (Math.abs(dx - q * mr - Math.sin(y * 0.05 + n)) < w * K) c = tone(inks('#16323a', '#25564a', '#3f8058', '#74aa62'), clamp01(0.66 - (dx - q * mr) / (w * K) * 0.4 - ((y + n * 5) % Math.round(10 * K) < 1 ? 0.5 : 0)));
        p.put(x, y, c);
      }
      for (let i = 0; i < 26; i++) { const x = cx + [-0.55, -0.28, 0.62][i % 3] * mr, y = my + roll(-0.9, 0.7) * mr, s = roll() > 0.5 ? 1 : -1, n = roll(4, 8) * K; for (let k = 0; k < n; k++) for (let j = 0; j < 2; j++) { const a = x + s * k, b = y + k * 0.45 + j; if (Math.hypot(a - cx, b - my) < mr) p.put(a, b, ink(j ? '#25564a' : '#5a9a5c')); } }
      const tatami = inks('#5a5a3c', '#77774a', '#97965c', '#b6b272', '#d2cc8e', '#eae4ae'), trim = inks('#1f1838', '#342858', '#51407c');
      paintGround(p, hy + 4, cx, f, (x, y, X, Z, d) => {
        const w = 0.92, row = Math.floor(Z / 0.62), u = X + (row & 1) * w * 0.5, a = ((u % w) + w) % w, b = Z % 0.62, wide = Z / d, far = clamp01(1 - d / (26 * K)) * 0.16, id = hash(Math.floor(u / w), row, 5);
        if (wide < 0.3 && (a < 0.035 + 1 / d || a > w - 0.035 - 0.6 / d)) return tone(trim, clamp01(0.5 + ((Math.floor(Z * 14) & 1) ? 0.3 : 0) * (d > 26 ? 1 : 0)));
        if (wide < 0.3 && b < wide) return tatami[0];
        const l = clamp01(1.1 - Math.hypot((x - cx) / (W * 0.3), (y - hy - 26 * K) / (60 * K)));
        return tone(tatami, clamp01(0.3 + l * 0.26 + far + (wide < 0.3 ? (id - 0.5) * 0.2 : 0) + (noise(X * 2, Z * 40, 4) - 0.5) * 0.34), x, y, 0.4);
      });
      paintBeam(p, cx, my, mr * 0.9, cx - 6 * K, hy + 58 * K, 52 * K, ink('#ffe6d0'), 0.26);
      // Scrolls, crossed blades, straw dummies, lanterns.
      const straw = inks('#6a4a24', '#977036', '#c49a50', '#e6c47a');
      const hang = Math.max(W * 0.165, mr + 25 * K), glowAt = Math.max(W * 0.087, mr + 12 * K);
      for (const [s, n] of [[-1, 1], [1, 2]]) { const X = Math.round(cx + s * hang), w = Math.round(8 * K), h = Math.round(30 * K), Y = Math.round(hy - 49 * K); p.rect(X - w / 2 - 2, Y - 2 * K, w + 4, 2 * K, wood[5]); p.rect(X - w / 2 - 2, Y + h, w + 4, 2 * K, wood[5]); p.rect(X - w / 2, Y, w, h, ink('#5a3a86')); p.rect(X - w / 2 + 1, Y + 3 * K, w - 2, h - 6 * K, ink('#f6e8cc')); for (let k = 0; k < 3; k++) { const y = Y + (7 + k * 7) * K; for (let i = 0; i < 9; i++) p.rect(X + roll(-2.6, 1.4) * K, y + roll(-2.2, 2.2) * K, n > 1 && i % 2 ? 1 : 2, 1, ink('#2c1a2e')); } }
      const lights = [], lantern = (x, y, s) => { p.line(x, 0, x, y - 9 * s, wood[1]); for (let k = -8 * s; k < 8 * s; k++) { const w = 6.4 * s * Math.sqrt(1 - (k / (9.4 * s)) ** 2); for (let i = Math.floor(-w); i < w; i++) p.put(x + i, y + k, tone(inks('#a83a2c', '#e0683c', '#ffa65a', '#ffd890', '#fff6cc'), clamp01(0.86 - Math.abs(i / w) * 0.5 - (Math.floor(k + 99) % Math.max(2, Math.round(2.6 * s)) < 1 ? 0.2 : 0)))); } for (const k of [-9, 8]) p.rect(x - 3 * s, y + k * s, 6 * s, 1.6 * s, wood[1]); paintGlow(p, x, y, 30 * s, 26 * s, ink('#ffa04a'), 0.32); lights.push([x, y, 20 * s, ink('#ffa04a'), 0.42]); };
      lantern(Math.round(cx - glowAt), Math.round(hy - 40 * K), 0.72 * K); lantern(Math.round(cx + glowAt), Math.round(hy - 40 * K), 0.72 * K); lantern(Math.round(W * 0.945), Math.round(hy - 33 * K), 1.1 * K); lantern(Math.round(W * 0.04), Math.round(hy - 26 * K), 1.1 * K);
      const dummy = (x, y, s) => { x = Math.round(x); paintShade(p, x + 2 * s, y, 9 * s, 2.4 * s, wood[0], 0.5); paintColumn(p, x, y - 14 * s, y, 1.6 * s, wood, { base: 0.6 }); paintColumn(p, x, y - 28 * s, y - 11 * s, 5 * s, straw, { base: 0.6, grain: 0.6, seed: 4 }); for (let k = 0; k < 3 * s; k++) p.rect(x - 12 * s, y - 24 * s + k, 24 * s, 1, tone(straw, 0.85 - k / s * 0.2)); paintBall(p, x, y - 32 * s, 4.6 * s, straw); paintBand(p, x, y - 34 * s, 4.8 * s, 2 * s, inks('#4a2a7a', '#7a4ab8', '#b08ae8')); paintBand(p, x, y - 18 * s, 5.2 * s, 2 * s, inks('#4a2a7a', '#7a4ab8', '#b08ae8')); };
      dummy(W * 0.2, hy + 11 * K, 0.85 * K); dummy(W * 0.79, hy + 9 * K, 0.8 * K); dummy(W * 0.96, hy + 33 * K, 1.35 * K);
      const star = (x, y, s) => { for (let j = -5 * s; j <= 5 * s; j++) for (let i = -5 * s; i <= 5 * s; i++) { const a = Math.atan2(j, i), r = Math.hypot(i, j) / s; if (r < 2 + 3 * Math.abs(Math.cos(a * 2)) ** 5 && r > 0.9) p.put(x + i, y + j, tone(inks('#3a3c58', '#7a80a0', '#c4cade', '#ffffff'), clamp01(0.55 - (i + j) / s * 0.1))); } }; // shuriken stuck in the wood
      star(Math.round(W * 0.435), Math.round(hy - 9 * K), 0.8 * K); star(Math.round(W * 0.56), Math.round(hy - 7 * K), 0.8 * K); star(Math.round(W * 0.73), Math.round(hy - 9 * K), 0.8 * K); star(Math.round(W * 0.27), Math.round(hy - 6 * K), 0.8 * K);
      for (const [x, y, s] of [[0.055, 31, 1.3], [0.1, 35, 1], [0.335, 13, 0.7], [0.655, 11, 0.7]]) { const X = W * x, Y = hy + y * K, r = 8 * s * K; paintShade(p, X + 2, Y, r * 1.2, r * 0.3, wood[0], 0.5); paintColumn(p, X, Y - r * 1.5, Y, r * 0.8, inks('#2a1a48', '#46307a', '#6c4cae', '#a07ee0'), { base: 0.5 }); paintBand(p, X, Y - r * 1.6, r * 0.9, r * 0.3, wood, -1, 0.8); paintBand(p, X, Y - r * 0.8, r * 0.84, r * 0.3, paper, -1, 0.7); } // jars of poison
      const glass = []; for (const x of [0.3, 0.44, 0.62, 0.86]) for (let k = 0; k < 6; k++) glass.push([W * x + (k % 2) * 3, hy + (6 + k * 9) * K]); // the invisible walls glint
      return [p.canvas(), misting(W, hy + 2 * K, 26 * K, '#a06ad0', 0.4, 5, 4), glowing(lights, 1.1), twinkling(glass, '#ffffff'), misting(W, H * 0.74, H * 0.26, '#8a54c0', 0.42, 9, 6)];
    },
    pad(px) {
      const tatami = inks('#77774a', '#97965c', '#b6b272', '#d2cc8e', '#eae4ae'), wood = inks('#2c1a2e', '#4e3044', '#7a5054', '#ac7a64', '#dcb084', '#f8dcae'), plum = inks('#3a2468', '#5c3c96', '#8a62c8', '#bc98ee');
      rimPad(px, wood, (u, v, r, x, y) => {
        if (r > 0.8) return tone(plum, clamp01(0.5 - (u + v) * 0.15));
        if (r > 0.775) return wood[0];
        if (Math.abs(u) < 0.02 || (Math.abs(v) < 0.04 && u > 0)) return plum[0];
        return tone(tatami, clamp01(0.62 + (noise(u > 0 ? x * 0.1 : x * 0.9, u > 0 ? y * 1.2 : y * 0.15, 4) - 0.5) * 0.6 - r * 0.1), x, y, 0.35);
      }, (u, k, x) => tone(wood, clamp01(0.46 - k * 0.26 - u * 0.18 + (x % 14 < 1 ? -0.3 : 0))));
    },
  },

  // ---------- Saffron Gym: Sabrina's space between the rooms ----------
  gym5: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(2501), cx = Math.round(W * 0.49), f = 165 * K;
      const deep = inks('#0e0826', '#1c0f40', '#30185c', '#4c257c', '#743a9c', '#a65cba', '#dc92d4'), glow = inks('#6a1f8a', '#b03cb8', '#ee74d8', '#ffb8ec', '#fff0fc'), gold = inks('#7a4a28', '#b87c34', '#eab850', '#ffe89a', '#fffbe0');
      const ey = Math.round(hy - 30 * K), R = 34 * K;
      for (let y = 0; y < hy + 3; y++) for (let x = 0; x < W; x++) {
        const dx = x - cx, dy = y - ey, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), swirl = fbm(Math.cos(a + r * 0.018 / K) * 2.4 + 5, Math.sin(a + r * 0.018 / K) * 2.4 + r * 0.02 / K + 5, 4);
        let c = tone(deep, clamp01(0.12 + clamp01(1 - r / (W * 0.4)) * 0.45 + (swirl - 0.5) * 0.75), x, y, 0.55);
        if (hash(x, y, 9) > 0.993 && r > R) c = ink(hash(x, y, 4) > 0.5 ? '#ffd8f6' : '#b8a8ff');
        p.put(x, y, c);
      }
      // The eye that sees everything.
      for (let y = Math.floor(ey - R * 1.1); y < ey + R * 1.1; y++) for (let x = Math.floor(cx - R * 1.5); x < cx + R * 1.5; x++) {
        const dx = (x + 0.5 - cx) / R, dy = (y + 0.5 - ey) / R, lid = 0.62 * (1 - (dx / 1.35) ** 2), r = Math.hypot(dx, dy);
        if (Math.abs(dx) < 1.35 && Math.abs(dy) < lid) {
          let c = tone(inks('#e0b8f0', '#f4dcfc', '#ffffff'), clamp01(0.75 - Math.abs(dy) / lid * 0.7), x, y, 0.4);
          if (r < 0.52) c = r < 0.17 ? deep[0] : tone(glow, clamp01((0.52 - r) * 2 + (hash(Math.floor((Math.atan2(dy, dx) + 4) * 7), 2, 5) - 0.5) * 0.45 + 0.1)); if (r > 0.48 && r < 0.53) c = deep[1];
          if (Math.hypot(dx + 0.13, dy + 0.15) < 0.075) c = ink('#ffffff');
          if (Math.abs(dy) > lid - 0.05) c = gold[1];
          p.put(x, y, c);
        } else if (Math.abs(dx) < 1.42 && Math.abs(dy) < lid + 0.09) p.put(x, y, gold[dy < 0 ? 3 : 2]);
        else if (dy < 0 && dy > -1.05 && r > 0.8 && r < 1.02) { const q = ((Math.atan2(dy, dx) / 0.2618) % 1 + 1) % 1; if (q < 0.2 || q > 0.8) p.put(x, y, gold[3]); } // rays
      }
      // The floor: tiles of light over nothing.
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => {
        const t = tileAt(X, Z, d, 0.55), far = clamp01(1 - d / (34 * K)), id = hash(t.i, t.j, 7), l = clamp01(1.1 - Math.hypot((x - cx) / (W * 0.32), (y - hy - 14 * K) / (56 * K)));
        if (t.edge) return tone(glow, clamp01(0.12 + l * 0.6));
        if (!t.far && id > 0.86) return tone(deep, hash(x, y, 3) > 0.985 ? 1 : 0.02 + noise(x * 0.1, y * 0.2, 5) * 0.14, x, y, 0.4); // a hole into the stars
        return tone(deep, clamp01(0.22 + far * 0.24 + l * 0.2 + (t.far ? 0 : (id - 0.5) * 0.22 + (t.odd ? 0.08 : -0.02))), x, y, 0.45);
      });
      paintMirror(p, hy + 3, 0.34, hy * 0.95, 1.2);
      // Teleport pads.
      const lights = [], warp = (x, y, r) => { for (let j = -r * 0.4; j < r * 0.4 + 2 * K; j++) for (let i = -r; i < r; i++) { const q = Math.hypot(i / r, j / (r * 0.36)), low = Math.hypot(i / r, (j - 2 * K) / (r * 0.36)); if (q < 1) p.put(x + i, y + j, q > 0.86 ? gold[2] : tone(glow, clamp01((Math.floor(q * 6) % 2 ? 0.3 : 0.75) + (1 - q) * 0.25))); else if (low < 1 && j > 0) p.put(x + i, y + j, gold[0]); } const h = r * 2.1; for (let k = 0; k < h; k++) for (let i = Math.floor(-r * 0.84); i < r * 0.84; i++) { const a = (1 - k / h) * (0.2 + 0.4 * Math.abs(i / r) ** 2), q = Math.floor(a * 9 + BAYER[((y - k) & 3) * 4 + ((x + i) & 3)] + 0.5) / 9; if (q > 0) p.tint(x + i, y - k, glow[2], q); } lights.push([x, y - r * 0.6, r * 1.7, glow[2], 0.4]); };
      for (const [x, y, r] of [[0.325, 9, 9], [0.655, 9, 9], [0.12, 17, 13], [0.875, 14, 12], [0.02, 48, 19], [0.985, 50, 18]]) warp(Math.round(W * x), Math.round(hy + y * K), Math.round(r * K));
      // Pillars that end in the air, bent spoons and blocks that float.
      const things = [], add = (g, x, y, k) => { if (Math.abs(x - cx) > R * 1.45 || Math.abs(y - ey) > R * 0.8) things.push([g.canvas(), x - g.w / 2, y - g.h / 2, k]); }; // never in front of the eye
      for (const [x, y, w, h] of [[0.2, 0.3, 8, 34], [0.79, 0.34, 8, 36], [0.055, 0.55, 11, 46], [0.945, 0.5, 11, 46]]) { const g = new Pix(w * 2.8 * K, h * K); paintColumn(g, g.w / 2, 3 * K, g.h - 3 * K, w * 0.8 * K, deep.slice(1), { flutes: 9, base: 0.5, lit: x < 0.5 ? 1 : -1 }); paintBand(g, g.w / 2, 0, w * 1.15 * K, 3 * K, gold, x < 0.5 ? 1 : -1, 0.7); paintBand(g, g.w / 2, g.h - 4 * K, w * 1.15 * K, 3 * K, gold, x < 0.5 ? 1 : -1, 0.6); for (let i = 0; i < g.w; i++) for (let k = 0; k < 9 * K; k++) if (noise(i * 0.3, x * 90) * 9 * K > 9 * K - k) g.put(i, g.h - 1 - (9 * K - k) * 0.4, 0); add(g, W * x, hy * y, 3); }
      const silver = inks('#5a5888', '#9a9cc4', '#d8dcf0', '#ffffff');
      for (const [x, y, s, n] of [[0.345, 0.3, 0.9, 1], [0.64, 0.24, 0.9, 2], [0.7, 0.62, 0.8, 3], [0.29, 0.7, 0.8, 4], [0.885, 0.22, 1, 5]]) { const g = new Pix(16 * s * K, 24 * s * K), bend = (n % 2 ? 1 : -1) * 0.35; for (let j = 0; j < 9 * s * K; j++) for (let i = -4 * s * K; i < 4 * s * K; i++) if (Math.hypot(i / 3.4, (j - 4.6 * s * K) / 4.4) < s * K) g.put(g.w / 2 + i, j, tone(silver, clamp01(0.62 - i / (4 * s * K) * 0.4))); for (let k = 0; k < 14 * s * K; k++) { const q = Math.max(0, k - 5 * s * K) * bend; g.put(g.w / 2 + q, 8.6 * s * K + k, silver[3]); g.put(g.w / 2 + q + 1, 8.6 * s * K + k, silver[1]); } add(g, W * x, hy * y, 4); }
      for (const [x, y, s] of [[0.4, 0.86, 5], [0.59, 0.9, 5], [0.14, 0.95, 6], [0.72, 0.95, 5]]) { const g = new Pix(s * 1.6 * K, s * 1.7 * K); paintBox(g, 0, g.h, s * K, s * K, s * 0.45 * K, deep.slice(2), (u, v) => (Math.abs(u - 0.5) < 0.12 || Math.abs(v - 0.5) < 0.12 ? glow[2] : 0.5)); add(g, W * x, hy * y, 5); }
      const hovering = (ctx, t) => things.forEach(([pic, x, y, k], i) => ctx.drawImage(pic, Math.round(x), Math.round(y + Math.sin(t * 0.6 + i * 1.7) * k)));
      const ring = new Pix(R * 3.4, R * 2.6); // a ring of light that breathes around the eye
      for (let y = 0; y < ring.h; y++) for (let x = 0; x < ring.w; x++) { const r = Math.hypot((x - ring.w / 2) / 1.18, y - ring.h / 2) / R; for (const [q, k] of [[0.98, 0.5], [1.16, 0.32]]) { const a = 1 - Math.abs(r - q) / 0.05; if (a > 0) ring.veil(x, y, glow[3], a * k); } }
      const ringPic = ring.canvas(), rings = (ctx, t) => { ctx.globalAlpha = 0.6 + 0.3 * Math.sin(t * 0.8); ctx.drawImage(ringPic, Math.round(cx - ring.w / 2), Math.round(ey - ring.h / 2)); ctx.globalAlpha = 1; };
      return [p.canvas(), rings, hovering, glowing([[cx, ey, 40 * K, glow[1], 0.36], ...lights], 0.8), floating(36, 0, hy * 0.2, W, H * 0.75, ['#ffb8ec', '#fff0fc', '#c8b0ff'], 0.05, 6)];
    },
    pad(px) {
      const gold = inks('#7a4a28', '#b87c34', '#eab850', '#ffe89a', '#fffbe0'), deep = inks('#1c0f40', '#38206c', '#5c3594', '#8a56ba', '#c088dc'), glow = inks('#8a2c9c', '#d058c8', '#ff9ae4', '#ffe0f8');
      rimPad(px, gold, (u, v, r, x, y) => {
        const a = Math.atan2(v, u), m = (r * 5.2 + a / 6.2832 + 9) % 1; // the pattern winds inward
        if (r < 0.1) return glow[3];
        if (m < 0.2 && r < 0.86) return tone(glow, clamp01(0.75 - r * 0.6));
        return tone(deep, clamp01(0.58 - r * 0.3 + (Math.cos(a * 8) > 0.92 ? 0.2 : 0)), x, y, 0.4);
      }, (u, k) => (k > 0.45 && k < 0.7 ? tone(glow, clamp01(0.62 - u * 0.4)) : tone(deep, clamp01(0.42 - u * 0.25 - k * 0.2))));
    },
  },

  // ---------- Cinnabar Gym: Blaine's quiz inside the volcano ----------
  gym6: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(2601), cx = Math.round(W * 0.49), f = 165 * K;
      const wall = inks('#120a10', '#22121a', '#3a1c22', '#5c2c2a', '#864432', '#b8683c', '#e8984e'), rock = inks('#160f16', '#291c24', '#423038', '#62484a', '#88665c', '#b08c74', '#dab694'), lava = inks('#a81c10', '#d83c14', '#f4681c', '#ff9c2e', '#ffca4e', '#fff0a0');
      const falls = [[0.255, 13, 11], [0.725, 14, 11], [0.955, 10, 9]].map(([x, w, top]) => [Math.round(W * x), Math.round(w * K), Math.round(top * K)]);
      const lit = (x, y) => { let v = clamp01(1 - (hy - y) / (hy * 0.75)) * 0.75; for (const [a, w] of falls) v = Math.max(v, 1 - Math.abs(x - a - w / 2) / (36 * K)); return clamp01(v); };
      // Columns of basalt.
      for (let x = 0; x < W; x++) { const w = 7 * K, n = Math.floor(x / w + noise(x * 0.02, 4) * 1.2), u = ((x / w + noise(x * 0.02, 4) * 1.2) % 1), top = hash(n, 3, 7) * 16 * K; for (let y = 0; y < hy + 4; y++) { const seg = Math.floor((y + hash(n, 1, 3) * 30) / (21 * K)); p.put(x, y, tone(wall, clamp01((y < top ? 0.02 : 0.12) + lit(x, y) * 0.52 + (u < 0.4 ? 0.1 : u > 0.82 ? -0.13 : -0.02) + (hash(n, seg, 5) - 0.5) * 0.14 - ((y + hash(n, 1, 3) * 30) % (21 * K) < 1 ? 0.14 : 0)), x, y, 0.4)); } }
      const heat = (x, y) => clamp01(0.55 + (noise(x * 0.14, y * 0.04, 6) - 0.5) * 1.2);
      for (const [a, w, top] of falls) for (let y = top; y < hy + 6; y++) for (let x = a - 2; x < a + w + 2; x++) { const e = Math.min(x - a, a + w - x) + (noise(y * 0.2, x < a + w / 2 ? 1 : 2, a) - 0.5) * 3; if (e < -0.6) continue; p.put(x, y, e < 1 ? lava[0] : tone(lava, clamp01(heat(x * 2.4, y) * 0.8 + Math.min(0.35, e * 0.05)), x, y, 0.4)); }
      // A lake of lava with a floor of stone plates in front of it.
      const edge = (x) => hy + (13 + (noise(x * 0.03, 5) - 0.5) * 7) * K;
      const flow = (X, Z) => fbm(X * 2.2 + noise(X, Z, 3) * 1.4, Z * 1.7, 8);
      paintGround(p, hy + 3, cx, f, (x, y, X, Z, d) => {
        const n = flow(X, Z), bridge = Math.abs(X) < 0.55 + 2 / d;
        if (!bridge && y < edge(x)) return n < 0.36 ? tone(inks('#3a1210', '#6a1e12'), n * 2.6, x, y, 0.4) : tone(lava, clamp01((n - 0.3) * 1.9 + 0.12), x, y, 0.5);
        const [gap, id] = pebble(X * 1.25 + 9, Z * 1.25, 12), w = 0.06 + 1.2 / d;
        const l = clamp01(1.1 - Math.hypot((x - cx) / (W * 0.4), (y - hy - 10 * K) / (62 * K)));
        if (!bridge && d > 20 && gap < w) return tone(lava, clamp01(0.95 - (gap / w) * 0.95)); // lava between the plates
        let v = 0.26 + l * 0.2 + (id - 0.5) * 0.12 + (fbm(X * 5, Z * 5, 4) - 0.5) * 0.5;
        if (bridge) { const t = tileAt(X, Z, d, 0.55); v = 0.42 + (t.far ? 0 : (hash(t.i, t.j, 5) - 0.5) * 0.2) - (t.edge ? 0.28 : 0) + (Math.abs(X) > 0.48 ? 0.16 : 0) + (noise(X * 5, Z * 5, 4) - 0.5) * 0.2; } else if (gap < w * 2.4) v += 0.22;
        const c = tone(rock, clamp01(v), x, y, 0.4);
        return !bridge && gap < w * 3.4 && d > 20 ? mixInk(c, lava[2], 0.3) : c;
      });
      for (const s of [-1, 1]) for (let d = 1; d < 40 * K; d++) { const x = cx + s * (0.55 * d + 2), y = hy + 3 + d; if (y < edge(x)) for (let k = 0; k < 2.4 * K; k++) p.put(x + s * k * 0.3, y + k, rock[1]); }
      for (let i = 0; i < 24; i++) { const x = roll(0, W); if (Math.abs(x - cx) < 16 * K) continue; const r = roll(3, 8) * K, y = edge(x) + 1; paintRock(p, x, y, r, r * 0.8, rock, 2610 + i, 0, -0.5); for (let k = -r; k < r; k++) p.tint(x + k, y - r * 0.5, lava[3], 0.3); }
      // The quiz machines ask their questions beside the way.
      const signs = [], quiz = (x, y, s) => {
        x = Math.round(x); y = Math.round(y); const w = Math.round(25 * s), h = Math.round(20 * s), steel = inks('#2a2230', '#4c4250', '#7a6e78', '#b0a2a4', '#e8dcd4');
        paintShade(p, x, y, w * 0.7, 2.6 * s, rock[0], 0.5); paintColumn(p, x, y - 9 * s, y, 3 * s, steel, { base: 0.5 }); paintBox(p, x - 7 * s, y, 13 * s, 2.4 * s, 2 * s, steel, () => 0.5);
        paintBox(p, x - w / 2, y - 9 * s, w, h, 3 * s, steel, (u, v, a, b) => (u < 0.1 || u > 0.9 || v < 0.12 || v > 0.88 ? 0.66 : tone(inks('#0c2c3c', '#125064', '#1c7c8c'), b % 2 ? 0.3 : 0.75)));
        const q = ['.###.', '#...#', '....#', '..##.', '..#..', '.....', '..#..'], c = Math.max(1, Math.round(1.7 * s)), qx = x - Math.round(2.5 * c), qy = y - Math.round(9 * s + h * 0.5 + 3.5 * c);
        q.forEach((row, j) => [...row].forEach((o, i) => { if (o === '#') p.rect(qx + i * c, qy + j * c, c, c, ink('#fff3a0')); }));
        signs.push([x, y - 9 * s - h / 2, 21 * s, ink('#4ad0e0'), 0.36]);
      };
      quiz(W * 0.375, hy + 10 * K, 0.85 * K); quiz(W * 0.605, hy + 10 * K, 0.85 * K); quiz(W * 0.085, hy + 30 * K, 1.35 * K);
      for (const [x, y, w, h] of [[0.97, 40, 13, 34], [0.905, 33, 7, 17], [0.0, 62, 14, 26]]) paintSpike(p, W * x, hy + y * K, w * K, h * K, rock, x < 0.5 ? 1 : -1, 0.22, true);
      for (let i = 0; i < 12; i++) { const x = (i + roll(0.2, 0.8)) * (W / 12); paintSpike(p, x, 0, roll(4, 8) * K, roll(9, 26) * K, wall, x < cx ? 1 : -1, 0.02); }
      for (let y = Math.floor(hy * 0.4); y < hy + 40 * K; y++) for (let x = 0; x < W; x++) { const k = 1 - Math.abs(y - hy - 6 * K) / (40 * K); if (k > 0) p.tint(x, y, lava[2], Math.floor(k * k * 6 + BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 6 * 0.2); }
      const hot = [], bubbles = []; for (let i = 0; i < 60; i++) { const x = roll(0, W), y = hy + roll(5, 15) * K; if (y < edge(x) - 1 && Math.abs(x - cx) > 14 * K) (i % 3 ? hot : bubbles).push([x, y, 9 * K]); }
      const boiling = (ctx, t) => bubbles.forEach(([x, y], i) => { const u = (t * 0.35 + hash(i, 4, 8)) % 1, r = u < 0.8 ? 1 + Math.floor(u * 3) : 0; if (!r) return; ctx.fillStyle = '#ffca4e'; ctx.fillRect(Math.round(x) - r, Math.round(y) - r, r * 2, r); ctx.fillStyle = '#fff0a0'; ctx.fillRect(Math.round(x) - r + 1, Math.round(y) - r, 1, 1); });
      return [p.canvas(), ...falls.map(([a, w, top], i) => pouring(a + 1, top, Math.round(hy + 6), w - 2, ['#ff9c2e', '#ffca4e', '#f4681c', '#fff0a0'], 8 + i)), glinting(hot, ['#fff0a0', '#ffca4e']), boiling, glowing([...falls.map(([a, w]) => [a + w / 2, hy - 6 * K, 30 * K, lava[2], 0.4]), ...signs], 0.9), floating(44, 0, hy * 0.1, W, H * 0.85, ['#ffca4e', '#ff9c2e', '#f4681c'], 0.07, 4)];
    },
    pad(px) {
      const rock = inks('#221820', '#3c2b32', '#5c4448', '#826458', '#aa8872', '#d4b090', '#f2d8b4'), lava = inks('#c42c12', '#f4681c', '#ffa836', '#ffe27a');
      paintDisc(px, {
        thick: 6.5, shadow: 0.45,
        top: (u, v, x, y) => {
          const r = Math.hypot(u, v), [gap, id] = pebble(u * 3.4 + 5, v * 2 + 5, 9);
          if (r > 0.94) return tone(rock, v > 0 ? 0.92 : 0.5);
          if (r > 0.6 && r < 0.92 && gap < 0.1) return tone(lava, clamp01(1 - gap * 9));
          let l = 0.5 + (id - 0.5) * 0.18 + (fbm(x * 0.2, y * 0.5, 3) - 0.5) * 0.4; if (gap < 0.07) l -= 0.25; else if (gap < 0.13) l += 0.12;
          return tone(rock, clamp01(l), x, y, 0.4);
        },
        side: (u, k, x, y) => (noise(x * 0.25, 3, 5) > 0.6 && Math.abs(noise(x * 0.3, k * 2, 7) - 0.5) < 0.1 ? tone(lava, 0.6 - k * 0.4) : tone(rock, clamp01(0.4 - k * 0.3 - u * 0.12 + (hash(x >> 2, k > 0.5 ? 1 : 0, 3) - 0.5) * 0.25))),
      });
    },
  },

  // ---------- Viridian Gym: Giovanni's palace of earth ----------
  gym7: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), roll = dice(2701), cx = Math.round(W * 0.49), f = 165 * K;
      const wall = inks('#170e12', '#28181c', '#402829', '#5f3e36', '#835a46', '#ab7f5c', '#d6ac7c'), gold = inks('#5f3a12', '#8f5d1c', '#c08a2c', '#e6b845', '#f9df7c', '#fff6c4'), sand = inks('#6a4630', '#8b613f', '#ad7f51', '#cca068', '#e4c088', '#f8e0b0'), velvet = inks('#2a0812', '#4c101e', '#781c2c', '#a83040', '#d85a5c');
      const lit = (x, y) => clamp01(1.05 - Math.hypot((x - cx) / (W * 0.34), (y - hy * 0.55) / (hy * 0.95)));
      for (let y = 0; y < hy + 4; y++) for (let x = 0; x < W; x++) {
        const w = Math.round(17 * K), h = Math.round(11 * K), [id, e] = brick(x, y, w, h, 8), l = lit(x, y);
        let v = 0.14 + l * 0.5 + (id - 0.5) * 0.12 + (noise(x * 0.05, y * 0.35, 4) - 0.5) * 0.2; if (e === 0) v -= 0.14; else if (e === 1) v += 0.08;
        if (y < 9 * K) { const u = Math.abs(((x / (8 * K)) % 1) - 0.5) * 2; p.put(x, y, y > 7.6 * K || y < 1.6 * K ? tone(gold, 0.3 + l * 0.4) : Math.abs(y - 4.6 * K) / (3 * K) < u ? tone(gold, 0.12 + l * 0.35) : wall[1]); continue; }
        p.put(x, y, tone(wall, clamp01(v), x, y, 0.4));
      }
      // Heavy curtains around the emblem of the earth.
      const ey = Math.round(hy - 31 * K), er = 19 * K;
      for (let y = Math.round(9 * K); y < hy - K; y++) for (let x = Math.floor(cx - 52 * K); x < cx + 52 * K; x++) {
        const s = Math.abs(x + 0.5 - cx) / (52 * K), t = (y - 9 * K) / (hy - 10 * K), open = 0.52 + 0.3 * Math.sin(Math.min(1, t * 1.25) * 2.4) * 0.6 + (t > 0.62 ? (t - 0.62) * -0.35 : 0), valance = 0.2 + 0.09 * Math.abs(Math.sin((x - cx) / (52 * K) * 6.283));
        if (t < valance) p.put(x, y, t > valance - 0.045 ? gold[3] : tone(velvet, clamp01(0.62 - t * 1.2 + Math.sin((x - cx) * 0.36 / K) * 0.2)));
        else if (s > open) p.put(x, y, s < open + 0.03 ? gold[2] : tone(velvet, clamp01(0.44 + Math.sin(s * 34 + t * 2) * 0.3 - t * 0.1 + (Math.abs(t - 0.62) < 0.025 ? 0.4 : 0)), x, y, 0.25));
        else p.put(x, y, tone(wall, clamp01(0.3 + lit(x, y) * 0.4 + (noise(x * 0.06, y * 0.3, 7) - 0.5) * 0.24), x, y, 0.4));
      }
      for (let y = Math.floor(ey - er - 1); y < ey + er + 1; y++) for (let x = Math.floor(cx - er - 1); x < cx + er + 1; x++) {
        const dx = (x + 0.5 - cx) / er, dy = (y + 0.5 - ey) / er, r = Math.hypot(dx, dy); if (r > 1) continue;
        const m = Math.abs(dx * 1.1) * 0.9 - 0.42, peak = dy > m && dy < 0.62, small = dy > Math.abs(dx - 0.36) * 1.1 - 0.08 && dy < 0.62; // mountains
        p.put(x, y, r > 0.86 ? tone(gold, clamp01(0.6 - (dx + dy) * 0.3 + (r > 0.95 ? -0.25 : 0.1))) : r > 0.82 ? gold[0] : peak || small ? tone(gold, clamp01((dx < (peak ? 0 : 0.36) ? 0.78 : 0.42) - (dy + 0.4) * 0.12)) : dy > 0.62 && Math.floor((dy + 1) * 14) % 2 ? gold[2] : tone(inks('#2c1a18', '#4a2c22', '#6a4230'), 0.5 - dy * 0.4, x, y, 0.4));
      }
      const mirrorTop = hy + 4;
      // Marble along the walls, and a field of dry earth in the middle.
      const marble = inks('#241618', '#3a2526', '#573a36', '#7a564a', '#a27c66', '#ceaa8c');
      paintGround(p, mirrorTop, cx, f, (x, y, X, Z, d) => {
        const ax = Math.abs(X), far = clamp01(1 - d / (30 * K)) * 0.14, l = clamp01(1.15 - Math.hypot((x - cx) / (W * 0.34), (y - hy - 22 * K) / (66 * K)));
        const inside = ax < 1.72 && d > 9 * K, e = Math.min(1.72 - ax, 1);
        if (inside) {
          if (e < 0.05 + 1 / d || d < 10.4 * K) return tone(gold, clamp01(0.42 + l * 0.35));
          if (e < 0.1 + 1.6 / d) return sand[0];
          const [gap, id] = pebble(X * 3.2 + 7, Z * 3.2, 15); // cracked by the heat
          let v = 0.36 + l * 0.28 + far + (id - 0.5) * 0.14 + (fbm(X * 4, Z * 4, 5) - 0.5) * 0.42; if (d > 20 && gap < 0.035 + 0.8 / d) v -= 0.36; else if (d > 20 && gap < 0.08 + 1.4 / d) v += 0.1;
          if (courtLine(X, Z, d, f / (50 * K), 9) && noise(X * 9, Z * 9, 3) > 0.32) v += 0.36;
          return tone(sand, clamp01(v), x, y, 0.4);
        }
        const t = tileAt(X, Z, d, 0.6);
        return tone(marble, clamp01((t.edge ? 0.06 : 0.34 + (t.far ? 0 : t.odd ? 0.14 : -0.06)) + l * 0.12 + far + (Math.abs(noise(X * 5 + t.i * 7, Z * 5 + t.j * 5, 6) - 0.5) < 0.03 && d > 20 ? 0.16 : 0)), x, y, 0.4);
      });
      paintMirror(p, mirrorTop, 0.17, hy * 0.6);
      // Columns, golden Persian, and sand that runs from the wall.
      const falls = [[0.215, 8], [0.77, 8]].map(([x, w]) => [Math.round(W * x), Math.round(w * K), Math.round(hy - 40 * K)]);
      for (const [x, w, top] of falls) { p.rect(x - 3 * K, top - 7 * K, w + 6 * K, 8 * K, gold[1]); p.rect(x - 3 * K, top - 7 * K, w + 6 * K, 1, gold[4]); p.rect(x - K, top - 4 * K, w + 2 * K, 5 * K, wall[0]); for (let y = top; y < hy + 6 * K; y++) for (let i = 0; i < w; i++) p.put(x + i, y, tone(sand, clamp01(0.62 + (noise(i * 0.8, y * 0.1, x) - 0.5) * 0.7))); for (let j = 0; j < 11 * K; j++) { const q = (j / (11 * K)) * 19 * K; for (let i = Math.floor(-q); i < q; i++) p.put(x + w / 2 + i, hy - 2 * K + j, tone(sand, clamp01(0.86 - (i / (q + 1)) * 0.3 - (j / (11 * K)) * 0.25 + (hash(x + i, j, 4) - 0.5) * 0.24))); } paintShade(p, x + w / 2, hy + 9.5 * K, 20 * K, 2 * K, wall[0], 0.4); }
      const column = (x, y, w) => { paintShade(p, x, y, w * 2.1, w * 0.5, wall[0], 0.5); paintColumn(p, x, 0, y, w, wall.slice(1), { lit: x < cx ? 1 : -1, base: 0.5, flutes: 13 }); paintBand(p, x, y - w * 0.7, w * 1.5, w * 0.7, gold, x < cx ? 1 : -1, 0.55); paintBand(p, x, y - w * 1.1, w * 1.25, w * 0.4, gold, x < cx ? 1 : -1, 0.8); paintBand(p, x, y * 0.24, w * 1.12, w * 0.45, gold, x < cx ? 1 : -1, 0.65); };
      for (const [x, y, w] of [[0.325, 8, 4.4], [0.655, 8, 4.4], [0.125, 16, 7], [0.865, 16, 7]]) column(Math.round(W * x), Math.round(hy + y * K), w * K);
      const eyes = [], cat = (x, y, s, m) => { // m: 1 looks right, -1 looks left
        x = Math.round(x); y = Math.round(y); paintShade(p, x, y, 17 * s, 3.6 * s, wall[0], 0.55);
        paintBox(p, x - 13 * s, y, 25 * s, 9 * s, 4 * s, wall.slice(1), (u, v) => (v > 0.82 || v < 0.14 ? 0.85 : 0.5 - u * 0.2));
        const g = (pts, v) => p.poly(pts.map(([a, b]) => [x + a * s * m, y - 9 * s - b * s]), (a, b) => tone(gold, clamp01(v - (b - y + 40 * s) / (90 * s) * 0.3 - ((a - x) / (12 * s)) * 0.12), a, b, 0.25));
        g([[-9, 0], [-10, 8], [-7, 17], [-1, 24], [5, 23], [6, 12], [7, 0]], 0.62); g([[-9, 0], [-9, 7], [-3, 9], [0, 0]], 0.86); g([[2, 0], [2, 16], [6, 17], [8, 1], [10, 0]], 0.95); // body, thigh, front leg
        g([[-2, 21], [-3, 32], [0, 35], [7, 35], [12, 30], [12, 26], [7, 21]], 0.86); g([[-3, 32], [-3, 41], [2, 35]], 0.7); g([[4, 35], [7, 41], [9, 34]], 0.95); // head and ears
        for (let k = 0; k < 17; k++) p.rect(x + (-9 - Math.sin(k * 0.24) * 5) * s * m, y - 9 * s - k * s, 2 * s, s + 1, gold[k > 14 ? 4 : 2]);
        p.rect(x + 7 * s * m - 1, y - 9 * s - 30 * s, 2 * s, 1.6 * s, ink('#ff5a4a')); p.rect(x + 1.5 * s * m - 1, y - 9 * s - 33.5 * s, 2 * s, 2 * s, ink('#e2404a')); eyes.push([x + 7 * s * m, y - 38 * s, 8 * s, ink('#ff5a4a'), 0.5]);
      };
      cat(W * 0.385, hy + 9 * K, 0.62 * K, 1); cat(W * 0.6, hy + 9 * K, 0.62 * K, -1); cat(W * 0.045, hy + 33 * K, 1.2 * K, 1); cat(W * 0.96, hy + 36 * K, 1.25 * K, -1);
      for (const [x, to] of [[0.36, -20], [0.62, 20]]) paintBeam(p, W * x, 0, 4 * K, cx + to * K, hy + 62 * K, 46 * K, ink('#ffe2a8'), 0.22);
      return [p.canvas(), ...falls.map(([x, w, top], i) => pouring(x, top, Math.round(hy + 2 * K), w, ['#f8e0b0', '#e4c088', '#cca068'], 5 + i)), glowing(eyes, 0.9), floating(30, W * 0.15, hy * 0.2, W * 0.7, H * 0.7, ['#f8e0b0', '#ffe2a8'], 0.04, 4)];
    },
    pad(px) {
      const gold = inks('#6b4315', '#a06c22', '#d29d36', '#f2cb58', '#ffeb9c', '#fffbe0'), sand = inks('#8b613f', '#ad7f51', '#cca068', '#e4c088', '#f8e0b0'), wall = inks('#28181c', '#4a2e2c', '#74503f', '#a27a58', '#d6ac7c');
      rimPad(px, gold, (u, v, r, x, y) => {
        if (r > 0.8) return Math.abs(((Math.atan2(v, u) / 0.1964 + 40) % 1) - 0.5) > 0.36 ? gold[2] : tone(wall, clamp01(0.4 - (u + v) * 0.1));
        if (r > 0.77) return gold[3];
        const [gap, id] = pebble(u * 5 + 5, v * 3 + 5, 9);
        let l = 0.6 + (id - 0.5) * 0.2 + (fbm(x * 0.16, y * 0.5, 4) - 0.5) * 0.4; if (gap < 0.07) l -= 0.4; else if (gap < 0.13) l += 0.1;
        return tone(sand, clamp01(l), x, y, 0.35);
      }, (u, k, x) => (x % 13 < 1.5 ? gold[1] : tone(wall, clamp01(0.45 - u * 0.25 - k * 0.2))));
    },
  },
});
