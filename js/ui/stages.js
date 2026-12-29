// The battle stages: pixel art painted for the exact size of the scene, one art pixel for each pixel of the Pokémon.
// Each stage has paint(s), which returns its layers from back to front, and pad(px, side), which paints a platform.
//   s: { W, H: the size in art pixels, hy: the horizon, K: how big the scenery is (1 on a computer) }
//   a layer: a canvas, or a function (ctx, t) that draws what moves. t counts seconds.
// Things stand at the horizon or below it. The foe's platform covers the right middle and yours the bottom left, so
// what should be seen goes in between, or above the horizon.

const _frames = (n, make) => Array.from({ length: n }, (_, i) => make(i).canvas());
// Grass that sways: tufts [x, base, size 0 to 2], drawn in 3 poses as the wind passes.
function swaying(tufts, pal, K, seed) {
  const sizes = [5, 8, 12].map((h, z) => [0, 1].map((v) => _frames(3, (p) => {
    const px = new Pix(h * K * 1.8 + 6, h * K + 2);
    paintTuft(px, px.w / 2, px.h - 1, h * K, 5 + z * 2, pal, seed + v * 5 + z, (p - 0.4) * (1 + z * 0.7));
    return px;
  })));
  return (ctx, t) => {
    for (let i = 0; i < tufts.length; i++) {
      const [x, y, z] = tufts[i], wind = Math.sin(t * 1.5 - x * 0.045 - y * 0.02);
      const pic = sizes[z][i & 1][wind > 0.45 ? 2 : wind > -0.35 ? 1 : 0];
      ctx.drawImage(pic, Math.round(x - pic.width / 2), Math.round(y - pic.height + 1));
    }
  };
}
// Clouds that drift to the left. pixels per second: speed.
function drifting(pix, speed) {
  const pic = pix.canvas();
  return (ctx, t) => {
    const x = -Math.floor((t * speed) % pic.width);
    ctx.drawImage(pic, x, 0);
    ctx.drawImage(pic, x + pic.width, 0);
  };
}
// Specks that float up slowly inside a box: dust in the light, sparks, pollen.
function floating(n, x, y, w, h, colors, speed, seed) {
  return (ctx, t) => {
    for (let i = 0; i < n; i++) {
      const p = (hash(i, 2, seed) + t * speed * (0.6 + hash(i, 3, seed) * 0.8)) % 1, a = Math.sin(p * Math.PI);
      ctx.globalAlpha = a * 0.8;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(Math.round(x + hash(i, 1, seed) * w + Math.sin(t * 0.7 + i) * 3), Math.round(y + h * (1 - p)), 1, 1);
    }
    ctx.globalAlpha = 1;
  };
}
function flames(spots, pal) {
  const cols = pal.map((c) => c);
  return (ctx, t) => {
    const f = Math.floor(t * 7);
    for (const [x, y, r] of spots) {
      for (let i = -r; i <= r; i++) {
        const h = (1 - Math.abs(i) / (r + 1)) * r * (2.1 + noise(i * 0.6 + f * 0.8, x + f * 0.5, 4) * 1.8);
        for (let k = 0; k < h; k++) {
          const heat = (k / (r * 4)) + Math.abs(i) / (r * 1.5);
          ctx.fillStyle = cols[Math.min(cols.length - 1, Math.floor(heat * cols.length))];
          ctx.fillRect(x + i, y - k, 1, 1);
        }
      }
    }
  };
}
// Lights that swell and fade slowly: [x, y, radius, color, how strong].
function glowing(spots, speed = 0.9) {
  const pics = spots.map(([x, y, r, c, k = 0.5]) => {
    const g = new Pix(r * 2, r * 2);
    for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) {
      const q = 1 - Math.hypot(i - r, j - r) / r, a = Math.round((q * q * 0.9 + BAYER[(j & 3) * 4 + (i & 3)] * 0.07) * 9) / 9;
      if (q > 0 && a > 0) g.veil(i, j, c, a * k);
    }
    return [g.canvas(), Math.round(x - r), Math.round(y - r)];
  });
  return (ctx, t) => {
    ctx.globalCompositeOperation = 'screen';
    pics.forEach(([pic, x, y], i) => { ctx.globalAlpha = 0.68 + 0.26 * Math.sin(t * speed + i * 1.7); ctx.drawImage(pic, x, y); });
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  };
}
// Light on water: short lines [x, y, longest width] that come and go.
function glinting(spots, colors) {
  return (ctx, t) => {
    spots.forEach(([x, y, w], i) => {
      const s = Math.sin(t * 1.2 + i * 2.1);
      if (s < -0.3) return;
      const n = Math.max(1, Math.round(w * (0.55 + 0.45 * s)));
      ctx.globalAlpha = 0.28 + 0.36 * Math.max(0, s);
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(Math.round(x - n / 2), Math.round(y), n, 1);
    });
    ctx.globalAlpha = 1;
  };
}
// Banks of mist that drift by between y and y + h, thickest in the middle.
function misting(W, y, h, color, alpha, seed, speed) {
  const m = new Pix(W * 1.5, h), c = ink(color);
  for (let j = 0; j < m.h; j++) for (let i = 0; i < m.w; i++) {
    const k = i / m.w, n = fbm(i * 0.022, j * 0.09, seed) * (1 - k) + fbm((i - m.w) * 0.022, j * 0.09, seed) * k; // the ends meet
    const a = clamp01((n - 0.36) * 3) * Math.sin(((j + 0.5) / m.h) * Math.PI), q = Math.floor((a + BAYER[(j & 3) * 4 + (i & 3)] * 0.16) * 5) / 5;
    if (q > 0) m.veil(i, j, c, q * alpha);
  }
  const pic = m.canvas(), top = Math.round(y);
  return (ctx, t) => {
    const x = -Math.floor((t * speed) % pic.width);
    ctx.drawImage(pic, x, top); ctx.drawImage(pic, x + pic.width, top);
  };
}
// Leaves or petals on the wind. dx, dy: pixels per second.
function falling(n, W, H, colors, dx, dy, seed) {
  return (ctx, t) => {
    for (let i = 0; i < n; i++) {
      const s = 0.7 + hash(i, 3, seed) * 0.6, y = (hash(i, 2, seed) * H + t * dy * s) % (H + 6), x = (((hash(i, 1, seed) * W + t * dx * s + Math.sin(t * 1.1 + i * 2) * 7) % (W + 8)) + W + 8) % (W + 8) - 4;
      const flip = Math.sin(t * 2 + i) > 0;
      ctx.fillStyle = colors[i % colors.length];
      ctx.fillRect(Math.round(x), Math.round(y) - 3, flip ? 2 : 1, 1);
      ctx.fillRect(Math.round(x) + (flip ? 1 : 0), Math.round(y) - 2, flip ? 2 : 1, 1);
    }
  };
}
// Falling water between x and x + w.
function pouring(x, y0, y1, w, colors, seed) {
  return (ctx, t) => {
    for (let i = 0; i < w; i++) for (let k = 0; k < 3; k++) {
      const len = 4 + hash(i, k, seed) * 9, p = (hash(i, k + 5, seed) + t * (0.35 + hash(i, 9, seed) * 0.15)) % 1, y = y0 - len + p * (y1 - y0 + len);
      const a = Math.max(y0, Math.round(y)), b = Math.min(y1, Math.round(y + len));
      if (b > a) { ctx.fillStyle = colors[(i + k) % colors.length]; ctx.fillRect(Math.round(x) + i, Math.round(a), 1, Math.round(b - a)); }
    }
  };
}
// Little stars that light up and go out, on ice, metal and crystals: [x, y].
function twinkling(spots, color) {
  return (ctx, t) => {
    ctx.fillStyle = color;
    spots.forEach(([x, y], i) => {
      const s = Math.sin(t * 0.9 + i * 1.9);
      if (s < 0.45) return;
      x = Math.round(x); y = Math.round(y);
      ctx.globalAlpha = (s - 0.45) * 1.5; ctx.fillRect(x, y, 1, 1);
      if (s > 0.75) { ctx.globalAlpha = (s - 0.75) * 2; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
    });
    ctx.globalAlpha = 1;
  };
}
// Thin threads of electricity from a to b that bend slowly: [ax, ay, bx, by].
function arcing(wires, colors) {
  return (ctx, t) => wires.forEach(([ax, ay, bx, by], w) => {
    const n = Math.max(4, Math.round(Math.hypot(bx - ax, by - ay) / 5)), len = Math.hypot(bx - ax, by - ay), nx = (ay - by) / len, ny = (bx - ax) / len;
    let q = null;
    for (let i = 0; i <= n; i++) {
      const u = i / n, k = (noise(i * 0.9, t * 2.2 + w * 9, 3) - 0.5) * Math.sin(u * Math.PI) * len * 0.42, p = [ax + (bx - ax) * u + nx * k, ay + (by - ay) * u + ny * k];
      if (q) {
        const m = Math.max(1, Math.ceil(Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]))));
        for (let j = 0; j < m; j++) { const x = Math.round(q[0] + ((p[0] - q[0]) * j) / m), y = Math.round(q[1] + ((p[1] - q[1]) * j) / m); ctx.globalAlpha = 0.35; ctx.fillStyle = colors[0]; ctx.fillRect(x - 1, y, 3, 1); ctx.globalAlpha = 1; ctx.fillStyle = colors[1]; ctx.fillRect(x, y, 1, 1); }
      }
      q = p;
    }
  });
}

const CLOUDS = inks('#a9cdec', '#c3def5', '#dcedfb', '#f2f9ff', '#ffffff');
const LEAVES = inks('#17502f', '#1f6a35', '#2f853a', '#4aa142', '#6fbd4c', '#9ad85f', '#c3ec7c');
const BARK = inks('#3f2a1e', '#5b3d28', '#7a5535', '#9a7046');
const MEADOW = inks('#4c9f3f', '#5fb149', '#74c153', '#8acd5e', '#a2da6c');
const BLADES = inks('#1f6b34', '#2f8a3b', '#4aa644', '#7cc653', '#b4e56d');
const LAWN = inks('#4a9c40', '#62b34b', '#7cc659', '#97d66a', '#b3e57f', '#cdf097');
const EARTH = inks('#573b25', '#74502f', '#936b3d', '#b28a53');

const STAGES = {
  // ---------- Route 1: a morning on the way to Viridian City ----------
  route1: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), roll = dice(11);
      paintSky(sky, hy + 4, inks('#3a8adf', '#4a97e4', '#5ba5ea', '#6eb3ef', '#82c0f3', '#98cdf6', '#afdaf9', '#c7e6fa', '#def1fb', '#eff9f6'));
      const far = new Pix(W * 1.6, hy), near = new Pix(W * 1.5, hy);
      for (let i = 0; i < 6; i++) paintCloud(far, (i + 0.4) * (far.w / 6), hy * (0.52 + roll(0, 0.16)), 34 * K * roll(0.8, 1.3), CLOUDS.slice(1, 4), 30 + i);
      for (let i = 0; i < 4; i++) paintCloud(near, (i + 0.3) * (near.w / 4), hy * (0.3 + roll(0, 0.2)), 66 * K * roll(0.8, 1.25), CLOUDS, 50 + i);

      const land = new Pix(W, H);
      paintPeaks(land, hy + 2, [[W * 0.2, 40 * K, 62 * K], [W * 0.62, 34 * K, 58 * K], [W * 0.95, 44 * K, 66 * K], [W * 0.42, 52 * K, 70 * K]],
        inks('#6f93c4', '#7ea3cf', '#92b5da', '#a9c8e5'), inks('#a9c4e2', '#d3e4f3', '#ffffff'), 3);
      paintForest(land, hy + 2, 5 * K, 3, inks('#3d7f74', '#4b9279', '#5ea680', '#79ba8a'), 21, (x) => 6 * K * noise(x * 0.02, 4));
      paintForest(land, hy + 4, 7 * K, 2, inks('#1f5f3a', '#2c7a41', '#439447', '#68b153', '#93cc66'), 22);
      // Viridian City's roofs at the end of the road.
      const house = (x, w, roof) => {
        const y = Math.round(hy + 2), h = Math.round(7 * K);
        land.rect(x, y - h, w, h, ink('#efe6cf')); land.rect(x + w - 2, y - h, 2, h, ink('#cbbd9f'));
        for (let k = 0; k < 5 * K; k++) land.rect(x - 2 + k, y - h - 1 - k, w + 4 - k * 2, 1, roof[k < 1 ? 0 : k > 3 * K ? 2 : 1]);
        for (let i = 2; i < w - 4; i += 5) land.rect(x + i, y - h + 2, 2, 2, ink('#5f8fc4'));
      };
      const h1 = Math.round(W * 0.455 - 3 * K), w1 = Math.round(17 * K);
      house(h1, w1, inks('#8e3b35', '#c9584a', '#e98468'));
      house(h1 + w1 + Math.round(11 * K), Math.round(13 * K), inks('#2f6a55', '#43906c', '#6fb98b'));

      // The meadow and the road through it.
      const road = (y) => { const t = (y - hy) / (H - hy); return [W * (0.5 + 0.055 * Math.sin(t * 5) + 0.16 * t * t), 3 * K + t ** 1.15 * W * 0.15]; };
      const sand = inks('#a97f4c', '#c49a61', '#d9b578', '#e8cb90', '#f3dda9');
      const edgeOf = (y, s) => (noise(y * 0.075, s * 9, 8) - 0.5) * (y - hy) * 0.2 + (noise(y * 0.4, s * 9, 9) - 0.5) * 2.5;
      paintGround(land, hy + 2, W * 0.5, 165 * K, (x, y, X, Z, d) => {
        const [c, half] = road(y), l = c - half + edgeOf(y, 1), r = c + half + edgeOf(y, 2);
        const hazy = Math.max(0, 1 - (y - hy) / (H * 0.12)) * 0.35;
        if (x > l && x < r) {
          const rim = Math.min(x - l, r - x);
          let v = 0.42 + (fbm(X * 3.2, Z * 3.2, 6) - 0.5) * 0.6 + hazy;
          if (x - l < 1.2) v = 0.02; else if (rim < 2.5 + d * 0.035) v -= 0.2; // the grass throws a little shadow
          if (d > 14 && hash(Math.floor(x / 2), y, 3) > 0.994) v = 0.05; // pebbles
          return tone(sand, clamp01(v), x, y, 0.5);
        }
        let v = 0.34 + (fbm(X * 2.2 + 5, Z * 1.7, 2) - 0.5) * 1.1 + hazy;
        if (d > 10 && hash(x, y >> 1, 12) > 0.93) v += 0.24;
        return tone(MEADOW, clamp01(v), x, y, 0.5);
      });
      // The ledges you can only jump down.
      const cliff = inks('#6d4a2c', '#8d6439', '#ab7f4a', '#c79c60');
      const ledge = (y0, from, to, h) => {
        for (let x = Math.max(0, Math.floor(from)); x < Math.min(W, to); x++) {
          const end = Math.min(x - from, to - x), y = y0 + Math.round((noise(x * 0.09, y0) - 0.5) * 3), k = Math.min(h, end * 0.8);
          land.put(x, y - 2, MEADOW[4]); land.put(x, y - 1, MEADOW[4]);
          for (let i = 0; i < k; i++) land.put(x, y + i, i < 1 + hash(x >> 1, y0) * 2 ? MEADOW[0] : tone(cliff, 0.75 - (i / k) * 0.55 + (hash(x >> 1, y0, 5) - 0.5) * 0.45));
          for (let i = 0; i < 2; i++) land.tint(x, y + k + i, BLADES[0], 0.45 - i * 0.2);
        }
      };
      const l1 = Math.round(hy + 15 * K), l2 = Math.round(hy + 27 * K);
      ledge(l1, -9, road(l1)[0] - road(l1)[1] - 7 * K, 6 * K);
      ledge(l2, road(l2)[0] + road(l2)[1] + 6 * K, W + 9, 8 * K);
      // A white fence, with the big trees in front of it.
      const wood = inks('#8fa0b8', '#c9d4e2', '#ffffff'), fy = Math.round(hy + 6 * K);
      const fence = (from, to) => {
        const h = Math.round(6 * K);
        for (let x = Math.round(from); x < to; x++) { land.put(x, fy - h + 2, wood[2]); land.put(x, fy - h + 3, wood[0]); land.put(x, fy - 2, wood[1]); }
        for (let x = Math.round(from); x < to; x += Math.round(8 * K)) { land.rect(x, fy - h, 2, h + 1, wood[2]); land.rect(x + 2, fy - h + 1, 1, h, wood[0]); land.tint(x, fy + 1, BLADES[0], 0.4); }
      };
      const [rc, rh] = road(fy);
      fence(W * 0.2, rc - rh - 3 * K); fence(rc + rh + 4 * K, W * 0.86);
      const shade = (x, y, rx) => { for (let j = -3 * K; j < 3 * K; j++) for (let i = -rx; i < rx; i++) if ((i / rx) ** 2 + (j / (3 * K)) ** 2 < 1) land.tint(x + i, y + j, BLADES[0], 0.4); };
      for (const [x, y, h, n] of [[0.3, 5, 40, 1], [0.8, 6, 44, 2], [0.2, 8, 54, 3], [0.9, 9, 60, 4], [0.09, 12, 68, 5], [1.0, 14, 74, 6], [-0.01, 17, 78, 7]]) {
        shade(W * x + 3, hy + y * K, h * 0.42 * K);
        paintTree(land, W * x, hy + y * K, h * K, LEAVES, BARK, 70 + n);
      }
      for (const [x, y, r] of [[0.255, 9, 9], [0.85, 10, 10], [0.15, 14, 11], [0.945, 16, 12]]) paintLeaves(land, W * x, hy + (y - r * 0.4) * K, r * 1.3 * K, r * 0.8 * K, LEAVES, 90 + r, 0.42);
      // Little tufts and flowers over the whole meadow.
      const onRoad = (x, y, m) => { const [c, half] = road(y); return Math.abs(x - c) < half + m; };
      const petals = [inks('#d8433f', '#ff8a7a', '#ffd84d'), inks('#e8b93a', '#fff07a', '#ffffff'), inks('#c9d8f2', '#ffffff', '#ffd84d'), inks('#8b5fd0', '#c79cf5', '#ffe27a')];
      for (let i = 0; i < W * H * 0.006; i++) {
        const x = roll(0, W), t = roll() ** 1.4, y = hy + 9 * K + t * (H - hy);
        if (y >= H || onRoad(x, y, 3)) continue;
        if (hash(Math.floor(x / 26), Math.floor(y / 13), 33) > 0.78 && t > 0.1) {
          const p = petals[Math.floor(hash(Math.floor(x / 26), Math.floor(y / 13), 34) * 4)], big = t > 0.4;
          land.put(x, y + 1, BLADES[1]); land.put(x, y, p[2]);
          for (const [a, b] of [[-1, 0], [1, 0], [0, -1]]) land.put(x + a, y + b, p[b ? 1 : 0]);
          if (big) { land.put(x, y + 1, p[0]); land.put(x, y + 2, BLADES[1]); land.put(x + 1, y + 3, BLADES[2]); }
        } else paintTuft(land, x, y, 2 + t * 4 * K, 3, inks('#4a9c40', '#5fb149', '#9ad966'), i, roll(-1, 1));
      }
      // Tall grass, where the wild Pokémon hide.
      const tall = [];
      const patch = (cx, cy, rx, ry, step) => {
        for (let y = cy - ry; y < cy + ry; y += step * 0.5) for (let x = cx - rx; x < cx + rx; x += step) {
          const q = x + roll(-1.5, 1.5), z = (q - cx) / rx, w = (y - cy) / ry;
          if (z * z + w * w < 1 && !onRoad(q, y, 4) && q > -6 && q < W + 6) tall.push([q, y, y < hy + 34 * K ? 0 : y < hy + 72 * K ? 1 : 2]);
        }
      };
      patch(W * 0.22, hy + 33 * K, W * 0.17, 8 * K, 5 * K);
      patch(W * 1.0, hy + 62 * K, W * 0.16, 12 * K, 7 * K);
      patch(W * 0.56, H + 2, W * 0.13, 15 * K, 9 * K);
      patch(W * 0.02, H * 0.86, W * 0.1, 14 * K, 9 * K);
      tall.sort((a, b) => a[1] - b[1]);
      for (const [x, y, z] of tall) for (let i = -3 - z * 2; i < 4 + z * 2; i++) land.tint(x + i, y + 1, BLADES[0], 0.5);

      const wings = [['#ffffff', '#ffe27a'], ['#ffb6d9', '#ff7fb6']];
      const butterflies = (ctx, t) => wings.forEach(([a, b], i) => {
        const x = Math.round(W * (0.4 + i * 0.1) + Math.sin(t * 0.33 + i * 2.4) * W * 0.1), y = Math.round(hy + (18 + i * 12) * K + Math.sin(t * 0.9 + i * 3) * 6 * K);
        const open = Math.floor(t * 5 + i) & 1;
        ctx.fillStyle = a; ctx.fillRect(x - (open ? 2 : 1), y - 1, open ? 2 : 1, 2); ctx.fillRect(x + 1, y - 1, open ? 2 : 1, 2);
        ctx.fillStyle = b; ctx.fillRect(x - 1, y + 1, 1, 1); ctx.fillRect(x + 1, y + 1, 1, 1);
        ctx.fillStyle = '#7a5c74'; ctx.fillRect(x, y - 1, 1, 3);
      });
      return [sky.canvas(), drifting(far, 0.9), drifting(near, 2), land.canvas(), swaying(tall, BLADES, K, 7), butterflies];
    },
    pad(px, side) {
      grassPad(px, side, LAWN, BLADES, EARTH);
    },
  },

  // ---------- Mt. Moon: moonlight falls on the Moon Stones ----------
  mtmoon: {
    paint({ W, H, hy, K }) {
      const wall = inks('#0e1028', '#181b3e', '#252a56', '#363e70', '#4b578c', '#6777a8', '#8d9dc6');
      const stone = inks('#171a3a', '#262b54', '#383f6f', '#4e588a', '#6a76a6', '#8f9bc2', '#b9c4e0');
      const p = new Pix(W, H), roll = dice(41);
      const mx = W * 0.49, my = hy * (H > W ? 0.55 : 0.3), hole = (x, y) => Math.hypot((x - mx) / (27 * K), (y - my) / (17 * K)) + (noise(Math.atan2(y - my, x - mx) * 2 + 8, 3, 6) - 0.5) * 0.5;
      // The night sky behind the hole in the roof, with the moon.
      for (let y = 0; y < hy; y++) for (let x = Math.floor(mx - 40 * K); x < mx + 40 * K; x++) {
        const m = Math.hypot(x - mx - 5 * K, y - my + K) / (8.5 * K);
        let c = tone(inks('#1b2a63', '#28408a', '#3f62b5'), y / (my * 2.2), x, y, 0.8);
        if (hash(x, y, 9) > 0.985) c = ink('#dfeaff');
        if (m < 1.5) c = mixInk(c, ink('#cfe2ff'), 0.22);
        if (m < 1) c = tone(inks('#c8cfe0', '#e8ebf0', '#fffdf0'), 0.95 - noise(x * 0.35, y * 0.35, 2) * 0.75 + (x - mx) * 0.01);
        p.put(x, y, c);
      }
      const lit = (x, y) => Math.max(0, 1 - Math.hypot((x - mx) / (W * 0.34), (y - my * 1.7) / (hy * 1.05)));
      paintRockWall(p, 0, hy + 5, 19 * K, wall, 5, (x, y) => (hole(x, y) < 1 ? -1 : 0.17 + lit(x, y) * 0.6 + (hole(x, y) < 1.16 ? 0.22 : 0)));
      // Darker tunnels lead further in.
      for (const [x, w, h] of [[0.17, 14, 25], [0.67, 14, 26]]) {
        for (let y = Math.floor(hy + 4 - h * K); y < hy + 4; y++) for (let q = Math.floor(W * x - w * K); q < W * x + w * K; q++) {
          const u = (q - W * x) / (w * K), v = (hy + 4 - y) / (h * K), r = Math.abs(u) ** 2.4 + v ** 3 + (noise(q * 0.2, y * 0.2, 4) - 0.5) * 0.3;
          if (r < 0.8) p.put(q, y, tone(inks('#05060f', '#0a0c1c', '#11142a'), 1 - v, q, y, 0.6)); else if (r < 1) p.put(q, y, wall[1]);
        }
      }
      // The floor: worn stone, brightest where the moonlight falls.
      const bx = W * 0.47, by = hy + 24 * K;
      const pool = (x, y) => clamp01(1.25 - Math.hypot((x - bx) / (W * 0.2), (y - by) / (19 * K)));
      paintGround(p, hy + 3, W * 0.48, 165 * K, (x, y, X, Z, d) => {
        const n = fbm(X * 4, Z * 4, 3), crack = Math.abs(noise(X * 2.6, Z * 2.6, 9) - 0.5), t = (y - hy) / (H - hy);
        let v = 0.34 + (n - 0.5) * 0.6 * clamp01(d / 45) + pool(x, y) * 0.44 - t * 0.04;
        if (d > 7 && crack < 0.012 + 0.25 / d) v -= 0.22; else if (d > 7 && crack < 0.02 + 0.5 / d) v += 0.09;
        return tone(stone, clamp01(v), x, y, 0.35);
      });
      // An underground pool.
      const wx = W * 0.25, wy = hy + 17 * K, inPool = (x, y) => Math.hypot((x - wx) / (44 * K), (y - wy) / (7.5 * K)) + (noise(x * 0.09, y * 0.3, 5) - 0.5) * 0.35;
      for (let y = Math.floor(wy - 10 * K); y < wy + 10 * K; y++) for (let x = Math.floor(wx - 56 * K); x < wx + 56 * K; x++) {
        const r = inPool(x, y);
        if (r < 1) p.put(x, y, r > 0.9 ? stone[1] : tone(inks('#13285a', '#1c3f7e', '#2b62a6', '#4a90cc'), 0.35 + (y - wy) * 0.03 + noise(x * 0.12, y * 0.8, 3) * 0.4, x, y, 0.7));
        else if (r < 1.1) p.tint(x, y, stone[5], 0.4);
      }
      // Stalactites, near ones bigger and darker, with a rim of light toward the moon.
      const spike = (x, w, h, dark) => {
        for (let k = 0; k < h; k++) {
          const u = 1 - k / h, l = w * u ** 1.3 + (noise(k * 0.2, x, 7) - 0.5) * 2 * u;
          for (let q = Math.floor(x - l); q <= x + l; q++) {
            const s = ((q - x) / (l + 0.5)) * (x < mx ? 1 : -1);
            p.put(q, k, tone(wall, clamp01((dark ? 0.02 : 0.16) + Math.max(0, s) * (dark ? 0.3 : 0.45) + (hash(q, k >> 2, 5) - 0.5) * 0.1 + (s > 0.75 ? 0.14 : 0)), q, k, 0.3));
          }
        }
      };
      for (let i = 0; i < 16; i++) { const x = (i + roll(0.2, 0.8)) * (W / 16); if (Math.abs(x - mx) > 34 * K) spike(x, roll(3, 5) * K, roll(9, 22) * K, false); }
      for (const [x, w, h] of [[0.02, 13, 42], [0.12, 8, 27], [0.36, 6, 20], [0.66, 7, 22], [0.9, 10, 34], [1, 14, 46]]) if (Math.abs(W * x - mx) > 32 * K) spike(W * x, w * K, h * K, true);
      // Boulders along the wall.
      for (const [x, y, r, n] of [[0.29, 4, 11, 1], [0.36, 5, 8, 2], [0.6, 4, 9, 3], [0.78, 5, 12, 9], [0.93, 6, 13, 4], [0.05, 10, 17, 5], [0.99, 14, 18, 6], [0.1, 12, 9, 7], [0.9, 19, 8, 8]]) {
        for (let i = -r * K; i < r * K; i++) for (let j = 0; j < 3 * K; j++) p.tint(W * x + i, hy + (y + r * 0.25) * K + j, wall[0], 0.5);
        paintRock(p, W * x, hy + y * K, r * K, r * 0.85 * K, stone, 100 + n, W * x < mx ? 0.6 : -0.6, -0.75);
      }
      // Moon Stones: crystals that glow from inside.
      const glow = [], gem = inks('#2a3f9e', '#3f6fd6', '#5fa8f2', '#93dcff', '#d8fbff'), rose = inks('#5a2f96', '#8a4fd0', '#b981f0', '#dcb5ff', '#fbeaff');
      const crystal = (x, y, h, w, lean, c) => {
        const tip = [x + lean, y - h], sh = h * 0.72, a = [x - w + lean * 0.7, y - sh], b = [x + w + lean * 0.7, y - sh * 0.94], m = [x + w * 0.15 + lean * 0.7, y - sh * 0.84];
        p.poly([a, tip, m, [x + w * 0.15, y], [x - w, y]], (q, r) => tone(c, 0.9 - (y - r) / h * 0.12 - ((q + r) % 9 === 0 ? 0.25 : 0)));
        p.poly([m, tip, b, [x + w, y], [x + w * 0.15, y]], (q, r) => tone(c, 0.42 - ((y - r) / h) * 0.15));
        p.line(a[0], a[1], m[0], m[1], c[4]); p.line(m[0], m[1], b[0], b[1], c[2]); p.line(tip[0], tip[1], m[0], m[1], c[4]);
      };
      const cluster = (x, y, s, c) => {
        for (const [dx, h, w, l] of [[-7, 11, 2.4, -4], [7, 13, 2.6, 4], [-3, 18, 3, -2], [3.5, 23, 3.4, 2], [0, 12, 2.6, 0]]) crystal(x + dx * s, y + Math.abs(dx) * 0.1 * s, h * s, w * s, l * s, c);
        glow.push([x, y - 9 * s, 24 * s, c]);
        for (let j = -3; j < 8 * s; j++) for (let i = -20 * s; i < 20 * s; i++) { const q = Math.hypot(i / (20 * s), j / (8 * s)); if (q < 1 && p.get(Math.floor(x + i), Math.floor(y + j)) && j > 1) p.tint(x + i, y + j, c[2], (1 - q) * 0.45); }
      };
      cluster(W * 0.4, hy + 7 * K, 0.85 * K, gem);
      cluster(W * 0.565, hy + 6 * K, 0.7 * K, rose);
      cluster(W * 0.06, hy + 30 * K, 1.1 * K, rose);
      cluster(W * 0.965, hy + 33 * K, 1.25 * K, gem);
      // Small stones on the floor.
      for (let i = 0; i < 46; i++) {
        const t = roll() ** 1.3, x = roll(0, W), y = hy + 10 * K + t * (H - hy), r = 1.5 + t * 4 * K;
        if (inPool(x, y) > 1.15) { for (let q = -r; q < r; q++) p.tint(x + q + 1, y + r * 0.35, wall[0], 0.4); paintRock(p, x, y, r, r * 0.7, stone, 300 + i); }
      }
      // The beam of moonlight.
      for (let y = Math.floor(my - 8 * K); y < by + 8 * K; y++) {
        const t = (y - my) / (by - my), c = mx + (bx - mx) * t, w = (17 + 27 * t) * K;
        for (let x = Math.floor(c - w); x < c + w; x++) {
          const u = Math.abs(x - c) / w, k = (1 - u ** 3) * (0.3 - t * 0.14) + (Math.sin(((x - c) / w) * 9) > 0.35 ? 0.05 : 0);
          if (hole(x, y) >= 1) p.tint(x, y, ink('#cfe4ff'), Math.round(k * 14) / 14);
        }
      }
      // The glow of the crystals comes and goes slowly.
      const halos = glow.map(([x, y, r, c]) => {
        const g = new Pix(r * 2, r * 2);
        for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) { const q = 1 - Math.hypot(i - r, j - r) / r; const a = Math.round((q * q * 0.9 + BAYER[(j & 3) * 4 + (i & 3)] * 0.07) * 9) / 9; if (q > 0 && a > 0) g.veil(i, j, c[2], a * 0.5); }
        return [g.canvas(), Math.round(x - r), Math.round(y - r)];
      });
      const shine = (ctx, t) => {
        ctx.globalCompositeOperation = 'screen';
        halos.forEach(([pic, x, y], i) => { ctx.globalAlpha = 0.62 + 0.3 * Math.sin(t * 0.9 + i * 1.7); ctx.drawImage(pic, x, y); });
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      };
      const ripples = (ctx, t) => {
        ctx.fillStyle = '#a9dcf5';
        for (let i = 0; i < 16; i++) {
          const x = wx + (hash(i, 1, 6) - 0.5) * 70 * K, y = Math.round(wy + (hash(i, 2, 6) - 0.5) * 9 * K), w = Math.round(3 + 4 * K * (0.5 + 0.5 * Math.sin(t * 1.1 + i * 2)));
          if (inPool(x, y) < 0.72 && inPool(x + w, y) < 0.8) { ctx.globalAlpha = 0.25 + 0.3 * Math.sin(t * 1.1 + i * 2) ** 2; ctx.fillRect(Math.round(x), y, w, 1); }
        }
        ctx.globalAlpha = 1;
      };
      return [p.canvas(), ripples, shine, floating(26, mx - 26 * K, my, 52 * K, by - my, ['#ffffff', '#bfe0ff'], 0.05, 3)];
    },
    pad(px, side) {
      const stone = inks('#1a1d3b', '#282d53', '#3b436e', '#545f8a', '#737ea6', '#97a2c3', '#bcc6dc');
      stonePad(px, stone);
      // A few small crystals grow on the rim.
      const s = px.w / 120, gem = inks('#3f6fd6', '#93dcff', '#e4fdff'), rose = inks('#8a4fd0', '#dcb5ff', '#fbeaff');
      for (const [a, h, c] of (side === 'e' ? [[2.75, 6, gem], [2.62, 4, gem], [0.5, 5, rose]] : [[0.42, 7, gem], [0.55, 4.5, gem], [2.6, 5, rose]])) {
        const x = px.w / 2 + Math.cos(a) * 54 * s, y = (12.5 + Math.sin(a) * 10) * s + 1;
        px.poly([[x - 1.6 * s, y], [x - 1.6 * s, y - h * 0.7 * s], [x, y - h * s], [x, y]], c[1]);
        px.poly([[x, y], [x, y - h * s], [x + 1.6 * s, y - h * 0.65 * s], [x + 1.6 * s, y]], c[0]);
        px.line(x, y - h * s, x, y - 1, c[2]);
      }
    },
  },

  // ---------- Vermilion Harbor: the S.S. Anne at the pier ----------
  vermilion: {
    paint({ W, H, hy, K }) {
      const sky = new Pix(W, H), roll = dice(23), hs = Math.round(hy - 5 * K), dock = Math.round(hy + 7 * K);
      paintSky(sky, hs + 1, inks('#2f86dc', '#4a9ce8', '#69b2f0', '#8cc8f6', '#b0dcfa', '#d6effc', '#f6f6e6'));
      const far = new Pix(W * 1.5, hs), near = new Pix(W * 1.6, hs);
      for (let i = 0; i < 7; i++) paintCloud(far, (i + 0.4) * (far.w / 7), hs * (0.86 + roll(0, 0.1)), 40 * K * roll(0.8, 1.3), CLOUDS.slice(1), 130 + i);
      for (let i = 0; i < 3; i++) paintCloud(near, (i + 0.5) * (near.w / 3), hs * (0.36 + roll(0, 0.2)), 72 * K * roll(0.8, 1.2), CLOUDS, 150 + i);
      const sea = new Pix(W, H), blue = inks('#1d5fae', '#2676c4', '#338dd6', '#49a4e4', '#6dbdf0', '#a4dcf8');
      for (let y = hs; y < H; y++) for (let x = 0; x < W; x++) {
        const t = (y - hs) / (dock - hs);
        sea.put(x, y, y === hs ? blue[5] : tone(blue, clamp01(0.72 - t * 0.5 + (noise(x * 0.07, y * 0.9, 4) - 0.5) * 0.4), x, y, 0.6));
      }
      // A green headland with a lighthouse.
      paintForest(sea, hs + 1, 4 * K, 2, inks('#4f8f86', '#62a68c', '#7fbd93', '#a2d2a0'), 24, (x) => Math.max(-9 * K, (x - W * 0.72) * 0.16));
      for (let x = Math.floor(W * 0.7); x < W; x++) for (let y = hs - 1; y < hs + 2 * K + noise(x * 0.12, 2) * 2 * K; y++) sea.put(x, y, tone(inks('#7a6a5a', '#a3917a', '#cdbb9c'), hash(x >> 1, y, 3)));
      const lx = Math.round(W * 0.945), ly = hs - Math.round(6 * K), lh = Math.round(34 * K);
      for (let k = 0; k < lh; k++) {
        const w = (4.6 - (k / lh) * 1.8) * K;
        for (let x = Math.floor(lx - w); x < lx + w; x++) { const u = (x - lx) / w; sea.put(x, ly - k, tone(Math.floor((k / lh) * 5) % 2 ? inks('#a83232', '#d64a42', '#f07a66') : inks('#b9c6d8', '#e6edf5', '#ffffff'), 0.6 - u * 0.55)); }
      }
      sea.rect(lx - 4 * K, ly - lh - 1, 8 * K, 2, ink('#4a5568'));
      sea.rect(lx - 2 * K, ly - lh - 6 * K, 4 * K, 5 * K, ink('#ffe98a')); sea.rect(lx - 2 * K, ly - lh - 6 * K, 1, 5 * K, ink('#fffbe0'));
      for (let k = 0; k < 4 * K; k++) sea.rect(lx - 3.4 * K + k, ly - lh - 6 * K - k, 6.8 * K - k * 2, 1, ink(k < 1 ? '#a83232' : '#d64a42'));

      // The ship, on a layer of its own: it rises and sinks with the sea.
      const L = Math.min(W * 0.66, 250 * K), x0 = W * 0.02 - 6 * K, wl = Math.round(hy + 4 * K), ship = new Pix(W, wl + 3);
      const white = inks('#8fa2be', '#bccade', '#dfe8f2', '#f7fafd', '#ffffff');
      const deckAt = (x) => wl - 15 * K - Math.max(0, (x - x0) / L - 0.62) ** 2 * 42 * K; // the bow sweeps up on the right
      const bowAt = (y) => x0 + L - (1 - (wl - y) / (22 * K)) * 13 * K;
      for (let y = Math.floor(wl - 24 * K); y <= wl; y++) for (let x = Math.floor(Math.max(0, x0)); x < Math.min(W, bowAt(y)); x++) {
        const top = deckAt(x);
        if (y < top) continue;
        const u = (wl - y) / (15 * K);
        let c = u < 0.2 ? tone(inks('#8f2f36', '#b8433f', '#d8635a'), 1 - u * 4) : tone(white, 0.86 - (0.9 - u) * 0.32 - ((x - x0) / L) * 0.12, x, y, 0.4);
        if (u > 0.2 && u < 0.29) c = ink('#2c4a86');
        if (y - top < 1.2) c = ink('#2c4a86');
        ship.put(x, y, c);
        if (u > 0.48 && u < 0.62 && x % Math.round(6 * K) < 2 && x < x0 + L * 0.9) ship.put(x, y, ink('#345a94'));
      }
      const deck = (from, to, y, h) => {
        for (let x = Math.floor(Math.max(0, from)); x < to; x++) for (let k = 0; k < h; k++) {
          const win = k > h * 0.3 && k < h * 0.72 && (x - Math.floor(from)) % Math.round(5 * K) > 1.4 * K && x > from + 2 && x < to - 3;
          ship.put(x, y - k, k > h - 1.6 ? white[4] : k < 1 ? white[0] : win ? ink(k > h * 0.55 ? '#9ed1f2' : '#4f86bd') : tone(white, x > to - 3 ? 0.35 : 0.72));
        }
      };
      const d0 = Math.round(wl - 15 * K), dh = Math.round(7 * K);
      deck(x0 + L * 0.1, x0 + L * 0.79, d0, dh); deck(x0 + L * 0.2, x0 + L * 0.75, d0 - dh, dh); deck(x0 + L * 0.34, x0 + L * 0.71, d0 - dh * 2, dh);
      deck(x0 + L * 0.6, x0 + L * 0.7, d0 - dh * 3, Math.round(dh * 0.9)); // the bridge
      const funnel = (x, h) => {
        for (let k = 0; k < h; k++) for (let i = Math.floor(-5 * K); i < 5 * K; i++) {
          const v = 0.62 - (i / (5 * K)) * 0.55, q = k / h;
          ship.put(x + i - k * 0.18, d0 - dh * 3 - k + 1, q > 0.84 ? tone(inks('#1d2233', '#333b52', '#55607c'), v) : q > 0.5 && q < 0.68 ? tone(white, v) : tone(inks('#8f2f36', '#c9473f', '#ef7a62'), v));
        }
      };
      for (const at of [0.41, 0.52]) funnel(x0 + L * at, 17 * K);
      for (const [x, h] of [[0.665, 17], [0.9, 22]]) { const mx = x0 + L * x, my = x > 0.7 ? deckAt(mx) : d0 - dh * 3.8; ship.line(mx, my, mx, my - h * K, ink('#5b6780')); ship.line(mx - 4 * K, my - h * 0.7 * K, mx + 4 * K, my - h * 0.7 * K, ink('#5b6780')); }
      // Little flags from mast to mast.
      const flags = ['#e34b45', '#f4c440', '#3f86d8', '#4fae5c'], fa = [x0 + L * 0.665, d0 - dh * 3.8 - 17 * K], fb = [x0 + L * 0.9, deckAt(x0 + L * 0.9) - 22 * K];
      for (let i = 0; i <= 14; i++) { const t = i / 14, x = fa[0] + (fb[0] - fa[0]) * t, y = fa[1] + (fb[1] - fa[1]) * t + Math.sin(t * Math.PI) * 6 * K; ship.put(x, y, ink('#5b6780')); ship.rect(x, y + 1, 2, 2, ink(flags[i % 4])); }
      for (let x = Math.floor(x0 + L * 0.8); x < x0 + L * 0.97; x++) { const y = deckAt(x) - 3 * K; ship.put(x, y, white[1]); if (x % 4 === 0) ship.rect(x, y, 1, 3 * K, white[1]); }

      // The pier.
      const land = new Pix(W, H), wood = inks('#5a4238', '#755746', '#8e6e56', '#a68768', '#bfa17e', '#d8bd98'), dark = ink('#41302b');
      paintGround(land, dock, W * 0.5, 165 * K, (x, y, X, Z, d) => {
        const w = 0.27, n = Math.floor(X / w), big = d > 9;
        if (joint(X, w, 1 / d)) return d > 22 ? dark : big ? wood[0] : wood[1];
        const len = 3.2, off = hash(n, 1, 4) * len, m = Math.floor((Z + off) / len), pz = Z / d; // one row covers this much of Z
        if (d > 16 && ((Z + off) % len) < pz) return d > 22 ? dark : wood[0];
        const along = ((X / w) % 1 + 1) % 1, at = ((Z + off) % len) / len;
        // Far away the boards melt together.
        const clear = clamp01((d - 6) / 34) * clamp01(1.2 - (pz * 3) / len);
        let v = 0.52 + (hash(n, m, 6) - 0.5) * 0.4 * clear + (noise(X * 38, Z * 1.8, 5) - 0.5) * 0.42 * clear;
        if (big && along * w * d < 2.2) v += 0.16; // each board catches the light on its left edge
        if (d > 26 && (at < 0.05 || at > 0.95) && (Math.abs(along - 0.25) * w * d < 1 || Math.abs(along - 0.75) * w * d < 1)) return dark; // nails
        return tone(wood, clamp01(v), x, y, 0.35);
      });
      for (let x = 0; x < W; x++) { // the beam along its edge, over the water
        land.put(x, dock, wood[5]); land.put(x, dock + 1, wood[4]); land.put(x, dock + 2, wood[1]);
        for (let k = 1; k < 3 * K; k++) if (x % Math.round(26 * K) < 4 * K) land.put(x, dock - k, wood[x % Math.round(26 * K) < 1.5 * K ? 2 : 0]);
      }
      const under = (x, y, rx, ry) => { for (let j = -ry; j < ry; j++) for (let i = -rx; i < rx; i++) if ((i / rx) ** 2 + (j / ry) ** 2 < 1) land.tint(x + i, y + j, dark, 0.45); };
      const bollard = (x, y, s) => {
        under(x + 1.5 * s, y, 5 * s, 1.6 * s);
        for (let k = 0; k < 7 * s; k++) { const w = (k > 5 * s ? 3.6 : 2.4) * s; for (let i = Math.floor(-w); i < w; i++) land.put(x + i, y - k, tone(inks('#252b3d', '#3d4660', '#5e6a88', '#8f9cb8'), 0.6 - (i / w) * 0.5 + (k > 6 * s ? 0.2 : 0))); }
      };
      const rope = (ax, ay, bx, by, sag) => { let q = null; for (let i = 0; i <= 24; i++) { const t = i / 24, n = [ax + (bx - ax) * t, ay + (by - ay) * t + Math.sin(t * Math.PI) * sag]; if (q) { land.line(q[0], q[1], n[0], n[1], ink('#e2cf9d')); land.line(q[0], q[1] + 1, n[0], n[1] + 1, ink('#9b8252')); } q = n; } };
      const bl = Math.round(W * 0.4), br = Math.round(W * 0.72);
      rope(x0 + L * 0.93, deckAt(x0 + L * 0.93) + 3 * K, br, dock - K, 5 * K); rope(x0 + L * 0.7, wl - 12 * K, bl, dock - K, 4 * K);
      bollard(bl, dock + 4 * K, K); bollard(br, dock + 4 * K, K); bollard(Math.round(W * 0.88), dock + 4 * K, K);
      const crate = (x, y, w, h) => {
        under(x + w * 0.6, y, w * 0.7, 2.5 * K);
        for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
          const rim = i < 1.6 * K || j < 1.6 * K || i > w - 1.7 * K - 1 || j > h - 1.7 * K - 1, cross = Math.abs(i / w - j / h) < 0.09;
          land.put(x + i, y - j, i < 1 || j < 1 || i > w - 2 || j > h - 1 ? wood[0] : rim || cross ? wood[4] : tone(wood, 0.42 - (Math.floor(j / 3) % 2) * 0.1));
        }
        for (let j = 0; j < 3 * K; j++) for (let i = 0; i < w; i++) land.put(x + i + j, y - h - j, j < 1 ? wood[5] : wood[4]);
        for (let j = 0; j < h; j++) for (let i = 0; i < 3 * K; i++) land.put(x + w + i, y - j - i, wood[i < 1 ? 0 : 1]);
      };
      const barrel = (x, y, s, c) => {
        under(x + 2, y, 6 * s, 2 * s);
        for (let k = 0; k < 12 * s; k++) { const u = k / (12 * s), w = (4 + Math.sin(u * Math.PI) * 1.2) * s; for (let i = Math.floor(-w); i < w; i++) land.put(x + i, y - k, (u > 0.2 && u < 0.3) || (u > 0.7 && u < 0.8) ? ink('#4a5268') : tone(c, 0.65 - (i / w) * 0.5)); }
        for (let i = Math.floor(-4 * s); i < 4 * s; i++) land.rect(x + i, y - 12 * s - 1, 1, 2, c[c.length - 1]);
      };
      const blueTin = inks('#1f4f86', '#2f6fb0', '#4f95d2', '#86bdea');
      crate(Math.round(W * 0.93), Math.round(dock + 17 * K), Math.round(17 * K), Math.round(15 * K)); crate(Math.round(W * 0.97), Math.round(dock + 26 * K), Math.round(20 * K), Math.round(18 * K));
      barrel(Math.round(W * 0.905), Math.round(dock + 21 * K), K, blueTin); barrel(Math.round(W * 0.03), Math.round(dock + 16 * K), K, blueTin);
      crate(Math.round(W * 0.055), Math.round(dock + 13 * K), Math.round(14 * K), Math.round(12 * K));
      // The famous truck nobody can explain.
      const tx = Math.round(W * 0.47), ty = Math.round(dock + 9 * K), k = K;
      under(tx + 13 * k, ty, 16 * k, 2.4 * k);
      land.rect(tx, ty - 13 * k, 18 * k, 11 * k, ink('#d8c9a0')); land.rect(tx, ty - 13 * k, 18 * k, 1.5 * k, ink('#f3ead0')); land.rect(tx + 17 * k, ty - 13 * k, k, 11 * k, ink('#a8956a'));
      for (let i = 3; i < 17; i += 4) land.rect(tx + i * k, ty - 11 * k, 1, 8 * k, ink('#bba97c'));
      land.rect(tx + 18 * k, ty - 10 * k, 8 * k, 8 * k, ink('#c9473f')); land.rect(tx + 18 * k, ty - 10 * k, 8 * k, 1, ink('#f08a72')); land.rect(tx + 21 * k, ty - 8 * k, 4 * k, 3 * k, ink('#a9dcf5')); land.rect(tx + 25 * k, ty - 4 * k, 2 * k, 2 * k, ink('#ffe98a'));
      land.rect(tx, ty - 2 * k, 26 * k, k, ink('#39404f'));
      for (const i of [4, 21]) { land.rect(tx + i * k, ty - 3 * k, 4 * k, 4 * k, ink('#22262f')); land.rect(tx + (i + 1) * k, ty - 2 * k, 2 * k, 2 * k, ink('#8f98a8')); }

      const glints = (ctx, t) => {
        for (let i = 0; i < 74; i++) {
          const y = Math.round(hs + 1 + hash(i, 1, 8) ** 1.3 * (dock - hs - 2)), w = 2 + ((y - hs) / (dock - hs)) * 9 * K * (0.6 + 0.4 * Math.sin(t * 1.3 + i));
          const x = ((hash(i, 2, 8) * (W + 30) + t * (0.6 + hash(i, 3, 8))) % (W + 30)) - 15;
          ctx.globalAlpha = 0.25 + 0.4 * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2.1));
          ctx.fillStyle = i % 3 ? '#a9def9' : '#ffffff';
          ctx.fillRect(Math.round(x), y, Math.round(w), 1);
        }
        ctx.globalAlpha = 1;
      };
      const shipPic = ship.canvas();
      const sailing = (ctx, t) => {
        const y = Math.round(Math.sin(t * 0.6) * 0.9);
        ctx.drawImage(shipPic, 0, y);
        ctx.fillStyle = '#d4effc'; // foam along the hull
        for (let x = 0; x < x0 + L - 14 * K; x += 7) ctx.fillRect(x + Math.round(Math.sin(t + x) * 1.5), wl + y, 5, 1);
      };
      const gulls = (ctx, t) => {
        for (let i = 0; i < 4; i++) {
          const x = Math.round(((hash(i, 1, 2) * W + t * (5 + i)) % (W + 20)) - 10), y = Math.round(hs * (0.45 + 0.12 * i) + Math.sin(t * 0.8 + i * 2) * 3), up = Math.sin(t * 5 + i * 2) > 0 ? 1 : 0;
          ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x - 3, y - up, 2, 1); ctx.fillRect(x + 2, y - up, 2, 1);
          ctx.fillStyle = '#6d7d95'; ctx.fillRect(x - 4, y - up * 2, 1, 1); ctx.fillRect(x + 4, y - up * 2, 1, 1);
        }
      };
      return [sky.canvas(), drifting(far, 0.7), drifting(near, 1.7), sea.canvas(), glints, sailing, gulls, land.canvas()];
    },
    pad(px) {
      const wood = inks('#6a4c35', '#8a6644', '#a98357', '#c6a173', '#ddbf90', '#efd8ae'), dark = ink('#4a3426'), iron = inks('#2f3750', '#4d5878', '#7886a6', '#b4c0d6');
      paintDisc(px, {
        thick: 5.5,
        top: (u, v, x, y) => {
          const r = Math.hypot(u, v);
          if (r > 0.93) return tone(iron, clamp01(0.55 - v * 0.1 - u * 0.25 + (r > 0.98 ? -0.25 : 0.12)));
          if (r > 0.9) return dark;
          const b = (u / (1 + v * 0.08)) * 7.5, n = Math.floor(b), m = b - n, w = (px.w * 0.475) / 7.5;
          if (m * w < 1) return dark;
          const cut = hash(n, 3, 5) * 1.2 - 0.6;
          if (Math.abs(v - cut) * px.h * 0.35 < 0.5) return dark;
          return tone(wood, clamp01(0.62 + (hash(n, v > cut ? 1 : 0, 2) - 0.5) * 0.34 + (noise(x * 0.9, y * 0.22, 4) - 0.5) * 0.35 + (m * w < 2 ? 0.16 : 0) + (1 - r) * 0.12), x, y, 0.35);
        },
        side: (u, k, x, y) => {
          if (k < 0.24) return tone(iron, 0.5 - u * 0.4);
          // a thick rope around it
          const turn = (x + y * 1.4) % 5;
          return turn < 1 ? ink('#7d6538') : tone(inks('#9b8252', '#c4aa70', '#e6d29e', '#f8ecc6'), clamp01(0.85 - Math.abs(k - 0.55) * 1.1 - u * 0.2));
        },
      });
    },
  },

  // ---------- The Pokémon League: the great hall ----------
  league: {
    paint({ W, H, hy, K }) {
      const p = new Pix(W, H), cx = Math.round(W * 0.47), f = 165 * K, roll = dice(61);
      const wall = inks('#120a2a', '#1c1140', '#291a58', '#392670', '#4d368a', '#6a4ea8', '#9074c8'), gold = inks('#5f3a12', '#8f5d1c', '#c08a2c', '#e6b845', '#f9df7c', '#fff6c4');
      const marble = inks('#1d1442', '#2a1f5a', '#3b2e76', '#4f4192', '#6a5cae', '#8f83ca', '#bdb4e4');
      const wy = Math.round(hy * 0.52), wr = Math.min(hy * 0.3, 30 * K);
      // The back wall, lighter around the window.
      for (let y = 0; y < hy + 3; y++) for (let x = 0; x < W; x++) {
        const l = Math.max(0, 1 - Math.hypot((x - cx) / (W * 0.42), (y - wy) / (hy * 0.95)));
        const bw = Math.round(12 * K), bh = Math.round(7 * K), row = Math.floor(y / bh), bx = (x + (row % 2) * (bw >> 1)) % bw;
        let v = 0.12 + l * 0.6 + (hash(Math.floor((x + (row % 2) * (bw >> 1)) / bw), row, 3) - 0.5) * 0.12;
        if (bx === 0 || y % bh === 0) v -= 0.12; else if (y % bh === 1) v += 0.06;
        p.put(x, y, tone(wall, clamp01(v), x, y, 0.5));
      }
      // The arched frame and the window: a Poké Ball in stained glass.
      const red = inks('#7a1230', '#b52040', '#e5404f', '#ff7a6e'), ice = inks('#4a5cb8', '#7f96e6', '#b9ccff', '#eef4ff');
      for (let y = Math.floor(wy - wr * 1.35); y < hy + 2; y++) for (let x = Math.floor(cx - wr * 1.6); x <= cx + wr * 1.6; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - wy, r = Math.hypot(dx, dy) / wr, a = Math.atan2(dy, dx);
        if (r < 1) {
          const pane = Math.floor(((a + Math.PI) / 6.2832) * 16), q = ((a + Math.PI) / 6.2832) * 16 - pane, lead = Math.min(q, 1 - q) * (6.2832 / 16) * r * wr < 0.5;
          let c;
          if (r < 0.2) c = tone(ice, 0.8 + (0.2 - r) * 2);
          else if (r < 0.3) c = gold[1];
          else if (Math.abs(dy) < 1.7 * K) c = gold[2];
          else if (lead || Math.abs(r - 0.64) * wr < 0.5) c = wall[0];
          else c = tone(dy < 0 ? red : ice, clamp01(0.52 + (hash(pane, r > 0.64 ? 1 : 0, 5) - 0.5) * 0.65 - dx / wr * 0.18), x, y, 0.3);
          p.put(x, y, c);
        } else if (r < 1.17) p.put(x, y, tone(gold, clamp01(0.55 - (dx + dy * 1.3) / wr * 0.28 + (r > 1.12 || r < 1.04 ? -0.25 : 0.12))));
        else if (r < 1.17 + 1.2 / wr) p.put(x, y, wall[0]);
      }
      // The door below it, on top of the stairs.
      const dw = Math.round(11 * K), dt = Math.round(wy + wr * 1.24);
      for (let y = dt; y < hy + 2; y++) for (let x = cx - dw; x <= cx + dw; x++) {
        const e = dw - Math.abs(x - cx);
        p.put(x, y, e < 2 || y - dt < 2 ? tone(gold, 0.7 - (y - dt) * 0.01) : Math.abs(x - cx) < 1 ? wall[0] : tone(inks('#3b1428', '#5a1f38', '#7c2f4a'), 0.6 - Math.abs(x - cx) / dw * 0.4));
      }

      // Banners on the wall, between the pillars.
      const banner = (x, w, top, h, c) => {
        for (let k = 0; k < h; k++) for (let i = -w; i <= w; i++) {
          if (k > h - w + Math.abs(i)) continue; // a pointed end
          const fold = Math.sin(i * 0.9 + k * 0.05) * 0.18, r = Math.hypot(i, k - h * 0.42) / (w * 0.62);
          let q = tone(c, clamp01(0.55 + fold - (k / h) * 0.15));
          if (Math.abs(i) > w - 1.5) q = gold[3];
          if (r < 1 && (r > 0.8 || Math.abs(k - h * 0.42) < 0.8 || r < 0.32)) q = gold[4];
          p.put(x + i, top + k, q);
        }
        p.rect(x - w - 1, top - 2, w * 2 + 3, 2, gold[3]);
      };
      const crimson = inks('#5a0f26', '#8a1a34', '#b82c44', '#dd5058'), azure = inks('#142a66', '#1f4290', '#3363bc', '#5a90de');
      for (const [d, c] of [[81, azure], [135, crimson], [203, azure]]) for (const s of [-1, 1]) banner(Math.round(cx + s * d * K), Math.round(7 * K), Math.round(hy * 0.2), Math.round(hy * 0.55), c);

      // The floor: polished marble that mirrors the wall, with a carpet to the stairs.
      const mirror = p.d.slice();
      paintGround(p, hy + 2, cx, f, (x, y, X, Z, d) => {
        const ax = Math.abs(X), ts = 0.62;
        if (ax < 0.62) {
          const edge = 0.62 - ax;
          if (edge < 0.035 + 1 / d) return tone(gold, 0.45);
          if (edge > 0.07 && edge < 0.1 + 1 / d) return tone(gold, 0.7);
          // a woven pattern of diamonds
          const a = (((X / 0.26) % 1) + 1) % 1 - 0.5, b = ((Z / 0.34) % 1) - 0.5, dia = Math.abs(a) + Math.abs(b);
          const woven = d > 26 ? (dia < 0.16 ? 0.24 : Math.abs(dia - 0.42) < 0.05 ? 0.14 : 0) : 0;
          return tone(crimson, clamp01(0.4 + woven + (noise(X * 6, Z * 2, 4) - 0.5) * 0.16), x, y, 0.3);
        }
        const i = Math.floor((ax - 0.62) / ts), j = Math.floor(Z / ts), odd = (i + j) & 1;
        const fine = ts * d < 5 || Z / d > ts * 0.5;
        let v = fine ? 0.36 : odd ? 0.27 : 0.5;
        const vein = Math.abs(noise(X * 5 + i * 9, Z * 5 + j * 7, 8) - 0.5);
        if (!fine && d > 24 && vein < 0.02) v += 0.14;
        if (!fine && (joint(ax - 0.62, ts, 1 / d) || joint(Z, ts, Z / d))) v = 0.08;
        let c = tone(marble, clamp01(v + (noise(x * 0.05, y * 0.1, 3) - 0.5) * 0.1), x, y, 0.45);
        const my = Math.round(hy - (y - hy) * 0.85), k = 0.42 * clamp01(1 - (y - hy) / (hy * 1.1));
        if (my >= 0 && k > 0.03) c = mixInk(c, mirror[my * W + Math.min(W - 1, Math.max(0, x + Math.round(Math.sin(y * 1.7) * 0.8)))], k);
        return c;
      });
      // The stairs to the door.
      for (let k = 0; k < 4; k++) {
        const w = (17 + k * 5) * K, y = Math.round(hy + (k - 0.5) * 2.4 * K), h = Math.ceil(2.4 * K);
        for (let x = Math.floor(cx - w); x <= cx + w; x++) for (let j = 0; j < h; j++) {
          const red2 = Math.abs(x - cx) < (9 + k * 1.2) * K;
          p.put(x, y + j, red2 ? crimson[j < h / 2 ? 3 : 1] : marble[j < h / 2 ? 6 : 3]);
        }
      }
      // Pillars on both sides, the far ones first.
      const fires = [];
      const pillar = (side, d) => {
        const x = Math.round(cx + side * 2.05 * d), base = Math.round(hy + 2 + d), w = 0.27 * d + 1.5 * K, top = Math.max(-20, Math.round(base - 4.6 * d - 14 * K));
        const light = -side; // toward the window
        const haze = clamp01(0.5 - d / (90 * K));
        const col = (u, y) => { const flute = Math.cos(u * 16) * 0.09; return 0.36 + light * u * 0.36 + flute - Math.max(0, -light * u - 0.5) * 0.3 + haze * 0.3; };
        for (let y = Math.max(0, top); y < base; y++) for (let q = Math.floor(x - w); q <= x + w; q++) p.put(q, y, tone(wall, clamp01(col((q - x) / w, y)), q, y, 0.4));
        const ring = (y, h, e) => { for (let j = 0; j < h; j++) for (let q = Math.floor(x - w - e); q <= x + w + e; q++) p.put(q, y + j, tone(gold, clamp01(0.6 + light * ((q - x) / (w + e)) * 0.38 - (j / h) * 0.3))); };
        const u = Math.max(2, d * 0.07);
        ring(base - u * 1.6, Math.ceil(u * 1.6), u * 0.9); ring(base - u * 2.9, Math.ceil(u), u * 0.3); ring(Math.round(base - 3.2 * d), Math.ceil(u * 0.8), u * 0.2);
        // its reflection on the floor
        for (let k = 0; k < d * 1.5; k++) for (let q = Math.floor(x - w); q <= x + w; q++) p.tint(q, base + k, k < u * 1.6 ? gold[2] : wall[light * (q - x) > 0 ? 4 : 1], 0.42 * (1 - k / (d * 1.5)));
        // a golden bowl of fire on the side of the hall
        const by = Math.round(base - 1.9 * d - 3 * K), r = Math.max(3, Math.round(0.1 * d + 2 * K)), bx = Math.round(x + light * (w + r * 0.7));
        for (let k = 0; k < r; k++) { const bw = r * Math.sqrt(1 - (k / r) ** 2); for (let q = Math.floor(bx - bw); q <= bx + bw; q++) p.put(q, by + k, tone(gold, clamp01(0.75 - (k / r) * 0.6 + (q - bx) / r * 0.15))); }
        for (let j = -r * 5; j < r * 4; j++) for (let i = -r * 5; i < r * 5; i++) { const q = 1 - Math.hypot(i, j * 1.1) / (r * 4.6); if (q > 0) p.tint(bx + i, by - r + j, ink('#ff9a4a'), Math.floor((q * q + BAYER[((by + j) & 3) * 4 + ((bx + i) & 3)] * 0.08) * 7) / 7 * 0.34); }
        fires.push([bx, by, Math.max(2, Math.round(r * 0.7))]);
      };
      for (const d of [18, 30, 50, 84]) for (const s of [-1, 1]) pillar(s, d * K);
      // Light through the window falls on the floor.
      for (let y = Math.floor(wy); y < H; y++) {
        const t = (y - wy) / (H - wy), c = cx + t * 26 * K, w = wr * (0.75 + t * 1.7);
        for (let x = Math.floor(c - w); x < c + w; x++) {
          if (y < hy && Math.hypot(x - cx, y - wy) < wr * 1.17) continue;
          const u = (x - c) / w, k = (1 - u ** 4) * 0.13 * (1 - t * 0.55) + (Math.sin(u * 11) > 0.5 ? 0.035 : 0);
          p.tint(x, y, ink(u < 0 ? '#ffd0c8' : '#cfdcff'), Math.round(k * 22) / 22);
        }
      }
      return [p.canvas(), flames(fires, ['#fff6c0', '#ffe070', '#ffb03a', '#f4722a', '#c23a2a']), floating(24, cx - wr, wy, wr * 3, H * 0.62 - wy, ['#fff6d0', '#ffffff'], 0.045, 5)];
    },
    pad(px) {
      const marble = inks('#4a3d8e', '#6456ac', '#8378c6', '#a69ddc', '#c9c2ee', '#e9e5fb'), gold = inks('#6b4315', '#a06c22', '#d29d36', '#f2cb58', '#ffeb9c', '#fffbe0');
      paintDisc(px, {
        thick: 6.5, shadow: 0.4,
        top: (u, v, x, y) => {
          const r = Math.hypot(u, v), row = 1 / (px.h * 0.35), shine = 0.55 - (u + v) * 0.22;
          if (r > 0.92) return tone(gold, clamp01(shine + (r > 0.97 ? -0.2 : 0.15)));
          if (r > 0.89) return marble[0];
          if (r > 0.7 && r < 0.75) return tone(gold, clamp01(shine + 0.05));
          // the Poké Ball in the middle
          if (r < 0.24) return r > 0.16 ? tone(gold, 0.6) : tone(marble, 1 - r);
          if (Math.abs(v) < Math.max(0.05, row) && r < 0.7) return tone(gold, 0.55);
          const glass = Math.abs(u * 1.2 + v * 0.5 + 0.35) < 0.12 || Math.abs(u * 1.2 + v * 0.5 + 0.08) < 0.04 ? 0.16 : 0; // polished
          if (r < 0.7 && v < 0) return tone(inks('#8a1a34', '#b82c44', '#dd5058', '#f58a80'), clamp01(0.45 + glass * 2 - v * 0.2 + (noise(x * 0.15, y * 0.4, 3) - 0.5) * 0.3), x, y, 0.35);
          return tone(marble, clamp01(0.62 + glass - r * 0.12 + (noise(x * 0.12, y * 0.4, 6) - 0.5) * 0.35), x, y, 0.4);
        },
        side: (u, k, x) => {
          if (k < 0.2 || k > 0.82) return tone(gold, clamp01(0.62 - u * 0.4 - (k > 0.5 ? 0.25 : 0)));
          return x % 8 < 1 ? marble[0] : tone(inks('#1c1140', '#33226a', '#4d368a', '#6a4ea8'), clamp01(0.6 - u * 0.35 - k * 0.3));
        },
      });
    },
  },
};

// ---------- Showing a stage ----------
const stageHtml = (cls) => `<canvas class="${cls}" aria-hidden="true"></canvas>`;
const _painted = new Map(); // the last stages painted, so the next battle in the same place starts at once
const CALM_STAGE = matchMedia('(prefers-reduced-motion: reduce)');

function mountStage(key) {
  const arena = $id('arena'), stage = STAGES[key], back = arena.querySelector('.backdrop');
  let layers = [], ctx = null, size = '';
  const t0 = performance.now();
  const draw = () => { if (ctx) for (const l of layers) if (typeof l === 'function') l(ctx, CALM_STAGE.matches ? 0 : (performance.now() - t0) / 1000 + 20); else ctx.drawImage(l, 0, 0); };
  const fit = () => {
    const w = arena.clientWidth, h = arena.clientHeight;
    if (!w || !h || size === w + '×' + h) return;
    size = w + '×' + h;
    // One art pixel is about one pixel of the foe's sprite, in whole pixels of the screen so all are the same size.
    const probe = document.createElement('i');
    probe.style.cssText = 'position:absolute;visibility:hidden;width:calc(var(--fpx) * 100)';
    arena.append(probe);
    const dpr = window.devicePixelRatio || 1, cell = Math.max(1, Math.round((probe.getBoundingClientRect().width / 100) * dpr)) / dpr;
    probe.remove();
    const paintOn = (c, W, H) => { c.width = W; c.height = H; c.style.width = W * cell + 'px'; c.style.height = H * cell + 'px'; return c.getContext('2d'); };
    const W = Math.ceil(w / cell), H = Math.ceil(h / cell), id = [key, W, H].join(' ');
    if (!_painted.has(id)) {
      if (_painted.size > 3) _painted.delete(_painted.keys().next().value);
      const hy = Math.round(H * 0.4);
      _painted.set(id, stage.paint({ W, H, hy, K: Math.max(0.8, Math.min(1.35, hy / 82)) }));
    }
    layers = _painted.get(id);
    ctx = paintOn(back, W, H);
    draw();
    for (const side of ['e', 'p']) {
      const c = $id('pad-' + side).querySelector('.platform'), px = new Pix(Math.round(c.parentElement.offsetWidth / cell), Math.round(c.parentElement.offsetWidth / cell / 4));
      stage.pad(px, side);
      paintOn(c, px.w, px.h).drawImage(px.canvas(), 0, 0);
    }
  };
  fit();
  new ResizeObserver(fit).observe(arena);
  const timer = setInterval(() => {
    if (!back.isConnected) clearInterval(timer);
    else if (!document.hidden && !CALM_STAGE.matches) draw();
  }, 110);
}
