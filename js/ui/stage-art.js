// Tools for painting the battle stages (stages.js) pixel by pixel, in the style of Black and White: layered scenery,
// a ground in perspective, and shading in a few flat tones per material (a palette from dark to light).

// ---------- Colors ----------
const _inks = new Map();
// '#rrggbb' as the number a pixel buffer holds.
function ink(hex) {
  let c = _inks.get(hex);
  if (c === undefined) {
    const n = parseInt(hex.slice(1), 16);
    c = (0xff000000 | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0;
    _inks.set(hex, c);
  }
  return c;
}
const inks = (...list) => list.map(ink);
function mixInk(a, b, k) {
  k = k < 0 ? 0 : k > 1 ? 1 : k;
  const f = (s) => Math.round(((a >>> s) & 255) + (((b >>> s) & 255) - ((a >>> s) & 255)) * k);
  return (0xff000000 | (f(16) << 16) | (f(8) << 8) | f(0)) >>> 0;
}

// ---------- Noise (always the same for the same numbers) ----------
function hash(x, y = 0, s = 0) {
  let h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263) ^ Math.imul(s | 0, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1103515245);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
function noise(x, y, s = 0) {
  const x0 = Math.floor(x), y0 = Math.floor(y), u = x - x0, v = y - y0;
  const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v);
  const top = hash(x0, y0, s) * (1 - a) + hash(x0 + 1, y0, s) * a;
  return top * (1 - b) + (hash(x0, y0 + 1, s) * (1 - a) + hash(x0 + 1, y0 + 1, s) * a) * b;
}
const fbm = (x, y, s = 0) => noise(x, y, s) * 0.55 + noise(x * 2.1, y * 2.1, s + 7) * 0.3 + noise(x * 4.3, y * 4.3, s + 13) * 0.15;
// Random numbers one after another.
function dice(seed) {
  let i = 0;
  const roll = (lo = 0, hi = 1) => lo + hash(++i, seed, 91) * (hi - lo);
  return roll;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16 - 0.5);
// The tone v (0 dark to 1 light) of a palette. dither mixes neighboring tones in a checker pattern.
function tone(pal, v, x = 0, y = 0, dither = 0) {
  const i = Math.round(v * (pal.length - 1) + (dither ? BAYER[(y & 3) * 4 + (x & 3)] * dither : 0));
  return pal[i < 0 ? 0 : i >= pal.length ? pal.length - 1 : i];
}
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

// ---------- A picture made of pixels ----------
class Pix {
  constructor(w, h) {
    this.w = Math.max(1, Math.ceil(w));
    this.h = Math.max(1, Math.ceil(h));
    this.d = new Uint32Array(this.w * this.h);
  }
  put(x, y, c) {
    x = Math.floor(x); y = Math.floor(y);
    if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c;
  }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : 0; }
  // Colors what is already there.
  tint(x, y, c, k) {
    x = Math.floor(x); y = Math.floor(y);
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    const i = y * this.w + x;
    if (this.d[i]) this.d[i] = mixInk(this.d[i], c, k);
  }
  // A see-through pixel on an empty layer.
  veil(x, y, c, alpha) { this.put(x, y, ((c & 0xffffff) | (Math.round(alpha * 255) << 24)) >>> 0); }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.put(x + i, y + j, c); }
  line(x0, y0, x1, y1, c) {
    const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0))));
    for (let i = 0; i <= n; i++) this.put(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n, c);
  }
  // Fills a shape given by its corners. paint: a color, or a function (x, y) => color (0 leaves the pixel).
  poly(pts, paint) {
    const ys = pts.map((p) => p[1]);
    for (let y = Math.max(0, Math.floor(Math.min(...ys))); y <= Math.min(this.h - 1, Math.max(...ys)); y++) {
      const cuts = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length], c = y + 0.5;
        if ((ay <= c) !== (by <= c)) cuts.push(ax + ((c - ay) / (by - ay)) * (bx - ax));
      }
      cuts.sort((a, b) => a - b);
      for (let k = 0; k + 1 < cuts.length; k += 2) {
        for (let x = Math.round(cuts[k]); x < Math.round(cuts[k + 1]); x++) {
          const c = typeof paint === 'function' ? paint(x, y) : paint;
          if (c) this.put(x, y, c);
        }
      }
    }
  }
  stamp(pic, x, y) {
    for (let j = 0; j < pic.h; j++) for (let i = 0; i < pic.w; i++) { const c = pic.d[j * pic.w + i]; if (c) this.put(x + i, y + j, c); }
  }
  canvas() {
    const c = document.createElement('canvas');
    c.width = this.w; c.height = this.h;
    c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(this.d.buffer), this.w, this.h), 0, 0);
    return c;
  }
}

// ---------- Sky ----------
function paintSky(px, bottom, pal) {
  for (let y = 0; y < bottom; y++) for (let x = 0; x < px.w; x++) px.put(x, y, tone(pal, y / bottom, x, y, 0.55));
}
// A heap of round puffs with a flat bottom, lit from the top left.
function paintCloud(px, cx, base, w, pal, seed) {
  const roll = dice(seed), puffs = [];
  const n = Math.max(4, Math.round(w / 7));
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, hump = Math.sin(t * Math.PI);
    const r = w * (0.09 + 0.13 * hump * roll(0.7, 1.25));
    puffs.push([cx + (t - 0.5) * w * 0.86, base - r * 0.55 - hump * w * roll(0.02, 0.13), r]);
  }
  const top = Math.min(...puffs.map((p) => p[1] - p[2]));
  for (let y = Math.floor(top); y <= base; y++) {
    for (let x = Math.floor(cx - w * 0.7); x < cx + w * 0.7; x++) {
      let best = -1, light = 0;
      for (const [ax, ay, r] of puffs) {
        const dx = (x - ax) / r, dy = (y - ay) / r, q = 1 - dx * dx - dy * dy;
        if (q > 0 && q + ay * 0.02 > best) { best = q + ay * 0.02; light = -dx * 0.35 - dy * 0.75 + Math.sqrt(q) * 0.35; }
      }
      if (best < 0) continue;
      const v = 0.42 + light * 0.45 - ((y - top) / (base - top)) * 0.28;
      const wrap = ((x % px.w) + px.w) % px.w; // a layer of clouds goes round
      px.put(wrap, y, tone(pal, clamp01(v), x, y, 0.45));
    }
  }
}

// ---------- Mountains and rocks ----------
// A row of peaks [x, height, half width]: the left faces are lit, with snow on top where `snow` is a palette.
function paintPeaks(px, base, peaks, pal, snow, seed) {
  for (const [cx, h, hw] of peaks) {
    for (let y = Math.floor(base - h); y < base; y++) {
      const t = (y - (base - h)) / h; // 0 at the top
      const ridge = cx + (noise(y * 0.16, cx, seed) - 0.5) * hw * 0.5 * Math.min(1, t * 3);
      const l = cx - hw * t - noise(y * 0.35, cx + 9, seed) * 4 * Math.min(1, t * 6);
      const r = cx + hw * t + noise(y * 0.35, cx + 5, seed) * 4 * Math.min(1, t * 6);
      for (let x = Math.floor(l); x <= r; x++) {
        // Smaller ridges run down both faces.
        const side = x < ridge ? -1 : 1, d = Math.abs(x - ridge);
        const rib = noise((d - (y - base + h) * 0.55) * 0.11, cx * 0.7 + side * 31, seed + 3);
        let v = (side < 0 ? 0.74 : 0.3) + (rib - 0.5) * 0.75;
        const line = 0.3 + (noise(x * 0.22, cx, seed + 8) - 0.5) * 0.34;
        const p = snow && t < line ? snow : pal;
        v = v * (1 - t * 0.12) + t * 0.16;
        px.put(x, y, tone(p, clamp01(v), x, y, 0.35));
      }
    }
  }
}
// A boulder cut into flat faces. Light comes from (lx, ly).
function paintRock(px, cx, cy, rx, ry, pal, seed, lx = -0.5, ly = -0.8) {
  const roll = dice(seed), faces = [];
  const n = 7 + Math.round(Math.min(8, rx / 5));
  for (let i = 0; i < n; i++) {
    const a = roll(0, 6.283), r = Math.sqrt(roll()) * 0.95;
    faces.push([Math.cos(a) * r, Math.sin(a) * r, roll(-0.13, 0.13)]);
  }
  for (let y = Math.floor(cy - ry); y <= cy + ry * 0.55; y++) {
    for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
      const u = (x - cx) / rx, w = (y - cy) / ry, a = Math.atan2(w, u);
      const edge = 0.8 + noise(a * 2.2 + 9, seed, 5) * 0.24;
      if (Math.hypot(u, w) > edge || w > 0.5) continue;
      let d1 = 9, d2 = 9, f = faces[0];
      for (const q of faces) {
        const d = Math.hypot(u - q[0], w - q[1]);
        if (d < d1) { d2 = d1; d1 = d; f = q; } else if (d < d2) d2 = d;
      }
      let v = 0.46 + (f[0] * lx + f[1] * ly) * 0.52 + f[2];
      if ((d2 - d1) * rx < 0.9) v -= 0.16; // the edge between two faces
      if (w > 0.28) v -= (w - 0.28) * 0.9;
      px.put(x, y, tone(pal, clamp01(v), x, y, 0.3));
    }
  }
}
// A wall of rock faces: shade(x, y) gives how light it is at a spot (0 to 1), or below 0 for nothing.
function paintRockWall(px, y0, y1, cell, pal, seed, shade) {
  for (let y = Math.max(0, Math.floor(y0)); y < y1; y++) {
    for (let x = 0; x < px.w; x++) {
      const l = shade(x, y);
      if (l < 0) continue;
      const u = x / cell + (noise(x * 0.07, y * 0.07, seed + 8) - 0.5) * 1.3, w = y / (cell * 1.25) + (noise(x * 0.06, y * 0.06, seed + 9) - 0.5) * 0.9, iu = Math.floor(u), iw = Math.floor(w);
      let d1 = 9, d2 = 9, id = 0, dy = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
        const a = iu + i, b = iw + j, ex = a + 0.15 + hash(a, b, seed) * 0.7 - u, ey = b + 0.15 + hash(a, b, seed + 1) * 0.7 - w;
        const d = Math.hypot(ex, ey);
        if (d < d1) { d2 = d1; d1 = d; id = hash(a, b, seed + 2); dy = ey; } else if (d < d2) d2 = d;
      }
      let v = l + (id - 0.5) * 0.3 + dy * 0.34 + (noise(x * 0.16, y * 0.1, seed + 5) - 0.5) * 0.26; // each face is lighter at its top
      if ((d2 - d1) * cell < 1.2 && id > 0.35) v -= 0.13; // not every edge is a crack
      px.put(x, y, tone(pal, clamp01(v), x, y, 0.4));
    }
  }
}

// Which stone of a wall of round stones is at (a, b)? Returns [distance to the joint, a random number for the stone].
function pebble(a, b, seed) {
  const ia = Math.floor(a), ib = Math.floor(b);
  let d1 = 9, d2 = 9, id = 0;
  for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) {
    const d = Math.hypot(ia + i + 0.1 + hash(ia + i, ib + j, seed) * 0.8 - a, ib + j + 0.1 + hash(ia + i, ib + j, seed + 1) * 0.8 - b);
    if (d < d1) { d2 = d1; d1 = d; id = hash(ia + i, ib + j, seed + 2); } else if (d < d2) d2 = d;
  }
  return [d2 - d1, id];
}
// A cone of rock or ice: hanging from y (up false) or standing on it. lit: the side the light comes from, -1 or 1.
function paintSpike(px, x, y, w, h, pal, lit = -1, base = 0.2, up = false) {
  for (let k = 0; k < h; k++) {
    const u = 1 - k / h, l = w * u ** 1.3 + (noise(k * 0.2, x, 7) - 0.5) * 2 * u;
    for (let q = Math.floor(x - l); q <= x + l; q++) {
      const s = ((q - x) / (l + 0.5)) * lit;
      px.put(q, up ? y - k : y + k, tone(pal, clamp01(base + Math.max(0, s) * 0.42 - Math.max(0, -s) * 0.1 + (hash(q, k >> 2, 5) - 0.5) * 0.1 + (s > 0.72 ? 0.14 : 0)), q, k, 0.3));
    }
  }
}
// The mouth of a tunnel standing on y.
function paintTunnel(px, x, y, w, h, pal, rim) {
  for (let j = Math.floor(y - h * 1.1); j < y; j++) for (let q = Math.floor(x - w * 1.1); q < x + w * 1.1; q++) {
    const u = (q - x) / w, v = (y - j) / h, r = Math.abs(u) ** 2.4 + v ** 3 + (noise(q * 0.2, j * 0.2, 4) - 0.5) * 0.3;
    if (r < 0.8) px.put(q, j, tone(pal, clamp01(1 - v), q, j, 0.6)); else if (r < 1) px.put(q, j, rim);
  }
}
// The floor of a cave: worn stone with cracks. light(x, y, d) says how bright it is there.
function paintCaveFloor(px, y0, cx, focal, pal, seed, light) {
  paintGround(px, y0, cx, focal, (x, y, X, Z, d) => {
    const crack = Math.abs(noise(X * 2.6, Z * 2.6, seed + 6) - 0.5);
    let v = light(x, y, d) + (fbm(X * 4, Z * 4, seed) - 0.5) * 0.6 * clamp01(d / 45);
    if (d > 7 && crack < 0.012 + 0.25 / d) v -= 0.22; else if (d > 7 && crack < 0.02 + 0.5 / d) v += 0.09;
    return tone(pal, clamp01(v), x, y, 0.35);
  });
}

// ---------- Light and shadow ----------
// A round light on what is already painted, in soft bands.
function paintGlow(px, cx, cy, rx, ry, c, k) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) {
    const q = 1 - Math.hypot((x - cx) / rx, (y - cy) / ry);
    if (q > 0) px.tint(x, y, c, (Math.floor((q * q + BAYER[(y & 3) * 4 + (x & 3)] * 0.08) * 9) / 9) * k);
  }
}
// The shadow under a thing.
function paintShade(px, cx, cy, rx, ry, c, k = 0.42) {
  for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1) px.tint(x, y, c, k);
}
// A polished floor: everything below y0 mirrors what stands above it. k: how strongly, reach: how far down.
function paintMirror(px, y0, k, reach, wave = 0.8) {
  const w = px.w, old = px.d.slice(0, Math.max(0, Math.floor(y0)) * w);
  for (let y = Math.floor(y0); y < px.h; y++) {
    const my = Math.round(y0 - 1 - (y - y0) * 0.85), a = k * clamp01(1 - (y - y0) / reach);
    if (my < 0 || a < 0.03) break;
    const shift = Math.round(Math.sin(y * 1.7) * wave);
    for (let x = 0; x < w; x++) { const c = old[my * w + Math.min(w - 1, Math.max(0, x + shift))]; if (c) px.d[y * w + x] = mixInk(px.d[y * w + x], c, a); }
  }
}
// A beam of light from (ax, ay), aw wide, to (bx, by), bw wide.
function paintBeam(px, ax, ay, aw, bx, by, bw, c, k) {
  for (let y = Math.max(0, Math.floor(ay)); y < by; y++) {
    const t = (y - ay) / (by - ay), m = ax + (bx - ax) * t, w = aw + (bw - aw) * t;
    for (let x = Math.floor(m - w); x < m + w; x++) {
      const u = (x - m) / w, a = ((1 - Math.abs(u) ** 3) * k + (Math.sin(u * 9) > 0.35 ? k * 0.18 : 0)) * (1 - t * 0.35) * (1 - t ** 4);
      px.tint(x, y, c, Math.floor(a * 24 + BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 24);
    }
  }
}

// ---------- Buildings and furniture ----------
// Which brick is at (x, y)? Returns [a random number for the brick, 0 on a joint, 1 below it, else 2].
function brick(x, y, w, h, seed = 3) {
  const row = Math.floor(y / h), sx = x + (row & 1) * (w >> 1), m = ((y % h) + h) % h;
  return [hash(Math.floor(sx / w), row, seed), ((sx % w) + w) % w === 0 || m === 0 ? 0 : m === 1 ? 1 : 2];
}
// An upright cylinder from y0 down to y1. lit: the side the light comes from; flutes: how many grooves.
function paintColumn(px, x, y0, y1, w, pal, { lit = -1, base = 0.42, flutes = 0, grain = 0, seed = 1 } = {}) {
  for (let y = Math.max(0, Math.floor(y0)); y < y1; y++) for (let q = Math.floor(x - w); q < x + w; q++) {
    const u = (q + 0.5 - x) / w, v = base + lit * u * 0.4 - Math.max(0, -lit * u - 0.5) * 0.3 + (flutes ? Math.cos(u * flutes) * 0.1 : 0) + (grain ? (noise(q * 0.5, y * 0.09, seed) - 0.5) * grain : 0);
    px.put(q, y, tone(pal, clamp01(v), q, y, 0.35));
  }
}
// A band around a column.
function paintBand(px, x, y, w, h, pal, lit = -1, base = 0.58) {
  for (let j = 0; j < h; j++) for (let q = Math.floor(x - w); q < x + w; q++) px.put(q, y + j, tone(pal, clamp01(base + lit * ((q + 0.5 - x) / w) * 0.38 - (j / h) * 0.28)));
}
// A box standing on y, seen from the front with its top and right side. face(u, v, x, y): a color for the front, or a tone from 0 to 1.
function paintBox(px, x, y, w, h, deep, pal, face = () => 0.5) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h); deep = Math.round(deep);
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = face(i / w, j / h, x + i, y - j); px.put(x + i, y - 1 - j, c > 1 ? c : tone(pal, clamp01(c), x + i, y - j, 0.35)); }
  for (let j = 0; j < deep; j++) {
    for (let i = 0; i < w; i++) px.put(x + i + j, y - 1 - h - j, tone(pal, j < 1 ? 1 : 0.84));
    for (let k = 0; k < h; k++) px.put(x + w + j, y - 1 - k - j, tone(pal, 0.14));
  }
}
function paintBall(px, cx, cy, r, pal, lx = -0.45, ly = -0.6) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const u = (x + 0.5 - cx) / r, v = (y + 0.5 - cy) / r, q = 1 - u * u - v * v;
    if (q > 0) px.put(x, y, tone(pal, clamp01(0.3 + (u * lx + v * ly) * 0.55 + Math.sqrt(q) * 0.38), x, y, 0.3));
  }
}
// The Poké Ball sign. r: its size; a, b: the colors of the drawing and of the space inside (0 leaves it open).
function paintBallSign(px, cx, cy, r, a, b = 0) {
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    const u = x + 0.5 - cx, v = y + 0.5 - cy, q = Math.hypot(u, v), t = Math.max(1, r * 0.16);
    if (q > r) continue;
    if (q > r - t || (Math.abs(v) < t * 0.6 && q > r * 0.3) || (q < r * 0.38 && q > r * 0.38 - t)) px.put(x, y, a); else if (b) px.put(x, y, b);
  }
}
// The tile at a spot of the ground: which one it is, whether it is an odd one, a joint, or too far away to see.
function tileAt(X, Z, d, s) {
  const i = Math.floor(X / s), j = Math.floor(Z / s), far = s * d < 5 || Z / d > s * 0.5;
  return { i, j, odd: (i + j) & 1, far, edge: !far && (joint(X, s, 1 / d) || joint(Z, s, Z / d)) };
}

// ---------- Plants ----------
// A crown of leaves: clumps from the top down, each lit from the top left.
function paintLeaves(px, cx, cy, rx, ry, pal, seed, size = 0.34) {
  const roll = dice(seed), clumps = [];
  const n = Math.round(9 + 5 / size);
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283 + roll(-0.3, 0.3), r = i % 3 ? roll(0.55, 0.8) : roll(0, 0.45);
    clumps.push([cx + Math.cos(a) * r * rx, cy + Math.sin(a) * r * ry, Math.min(rx, ry * 1.2) * size * roll(0.85, 1.2)]);
  }
  clumps.sort((a, b) => a[1] - b[1]);
  for (const [ax, ay, r] of clumps) {
    const place = clamp01(0.62 - ((ax - cx) / rx) * 0.2 - ((ay - cy) / ry) * 0.36); // how light this part of the crown is
    for (let y = Math.floor(ay - r - 1); y <= ay + r + 1; y++) {
      for (let x = Math.floor(ax - r - 1); x <= ax + r + 1; x++) {
        const dx = (x + 0.5 - ax) / r, dy = (y + 0.5 - ay) / r, q = Math.hypot(dx, dy);
        const rag = 0.86 + hash(Math.floor(Math.atan2(dy, dx) * r * 0.55), Math.round(ax), seed) * 0.26; // leafy edge
        if (q > rag) continue;
        let v = place * 0.62 + (-dx * 0.18 - dy * 0.34) + 0.12;
        if (q > rag - 1.3 / r && dy > 0.1) v = place * 0.3; // the shadow under each clump
        else if (hash(x, y >> 1, seed + 4) > 0.86) v += 0.17; // single leaves catch the light
        px.put(x, y, tone(pal, clamp01(v), x, y, 0.25));
      }
    }
  }
}
function paintTree(px, cx, base, h, pal, bark, seed) {
  const tw = Math.max(2, h * 0.085), top = base - h * 0.55;
  for (let y = Math.floor(top); y <= base; y++) {
    const w = tw * (1 + Math.max(0, (y - base + h * 0.12) / (h * 0.12)) ** 2 * 0.9);
    for (let x = Math.floor(cx - w); x < cx + w; x++) {
      const u = (x - cx) / w;
      px.put(x, y, tone(bark, clamp01(0.62 - u * 0.4 + (hash(x, y >> 2, seed) - 0.5) * 0.35)));
    }
  }
  paintLeaves(px, cx, base - h * 0.62, h * 0.42, h * 0.38, pal, seed);
}
// Rows of small round trees, for a forest far away.
function paintForest(px, base, r, rows, pal, seed, hill = () => 0) {
  for (let k = 0; k < rows; k++) {
    for (let x = -r, i = 0; x < px.w + r; i++) {
      const s = r * (0.8 + hash(i, k, seed) * 0.5), cy = base - (rows - 1 - k) * r * 0.75 - s * 0.6 - hill(x), cx = x;
      for (let y = Math.floor(cy - s); y < base; y++) {
        for (let q = Math.floor(cx - s); q <= cx + s; q++) {
          const dx = (q + 0.5 - cx) / s, dy = (y + 0.5 - cy) / s;
          if (dy < 0 ? dx * dx + dy * dy > 1 - hash(q, y, seed) * 0.18 : Math.abs(dx) > 1) continue;
          const v = dy > 0.5 ? 0.05 : 0.5 - dx * 0.32 - dy * 0.42 + (hash(q >> 1, y, seed) - 0.5) * 0.24;
          px.put(q, y, tone(pal, clamp01(v)));
        }
      }
      x += s * 1.25;
    }
  }
}
// A tuft of grass, n blades and h tall. lean: how far the tips bend.
function paintTuft(px, cx, base, h, n, pal, seed, lean = 0) {
  for (let i = 0; i < n; i++) {
    const t = n > 1 ? (i / (n - 1)) * 2 - 1 : 0, bh = h * (1 - Math.abs(t) * 0.4) * (0.75 + hash(i, seed, 3) * 0.35);
    for (let k = 0; k < bh; k++) {
      const u = k / bh, x = cx + t * n * 0.42 + (t * h * 0.3 + lean) * u * u;
      px.put(x, base - k, tone(pal, clamp01(0.2 + u * 0.75 - (t > 0 ? 0.12 : 0))));
    }
  }
}

// ---------- The ground ----------
// Fills everything below y0. paint(x, y, X, Z, d) gets the spot on the ground (X to the side, Z away from the viewer,
// both in units of the viewer's height) and d, the size of one unit in pixels there.
function paintGround(px, y0, cx, focal, paint) {
  for (let y = Math.max(0, Math.floor(y0)); y < px.h; y++) {
    const d = y - y0 + 0.75;
    for (let x = 0; x < px.w; x++) { const c = paint(x, y, (x - cx) / d, focal / d, d); if (c) px.put(x, y, c); }
  }
}
// Is a joint between tiles here? Joints stay one pixel wide, and disappear where the tiles get too small.
function joint(at, tile, perPixel) {
  if (tile < perPixel * 3) return false;
  const m = ((at % tile) + tile) % tile;
  return m < perPixel;
}

// ---------- Platforms ----------
// A round plate seen from the side: the top is painted by top(u, v, x, y) with u and v from -1 to 1, the edge by
// side(u, k, x, y) with k from 0 to 1 down. The picture is 120 × 30 units, like the box it fills.
function paintDisc(px, { rx = 57, ry = 10.5, cy = 12.5, thick = 5, shadow = 0.3, top, side }) {
  const s = px.w / 120, X = px.w / 2, Y = cy * s, A = rx * s, B = ry * s, T = thick * s;
  const dark = ink('#000000');
  for (let y = 0; y < px.h; y++) {
    for (let x = 0; x < px.w; x++) {
      const u = (x + 0.5 - X) / A, v = (y + 0.5 - Y) / B, r = u * u + v * v;
      if (r <= 1) { px.put(x, y, top(u, v, x, y)); continue; }
      const edge = Math.abs(u) < 1 ? Y + B * Math.sqrt(1 - u * u) : -1;
      if (edge > 0 && y > Y && y < edge + T) { px.put(x, y, side(u, (y - edge) / T, x, y)); continue; }
      const su = (x + 0.5 - X) / (A + 2.5 * s), sv = (y + 0.5 - Y - T) / (B + 1.6 * s);
      if (su * su + sv * sv < 1) px.veil(x, y, dark, shadow);
    }
  }
}

// A platform of grass on earth: tops are its greens, blades those of the tufts around it.
function grassPad(px, side, tops, blades, earth) {
  paintDisc(px, {
    top: (u, v, x, y) => {
      const r = Math.hypot(u, v);
      const l = 0.6 + (1 - r) * 0.32 + (fbm(x * 0.12, y * 0.4, 5) - 0.5) * 0.5 - (r > 0.9 ? 0.4 : 0) + (hash(x, y >> 1, 4) > 0.9 ? 0.18 : 0);
      return tone(tops, clamp01(l), x, y, 0.5);
    },
    side: (u, k, x, y) => (k < 0.3 + hash(x >> 1, 7) * 0.35 ? blades[k < 0.2 ? 2 : 1] : tone(earth, 0.7 - k * 0.5 - u * 0.2 + (hash(x >> 1, y >> 1, 3) - 0.5) * 0.3)),
  });
  const s = px.w / 120, roll = dice(side === 'e' ? 5 : 6);
  for (let i = 0; i < 54; i++) { // tufts all around the rim, the back ones shorter
    const a = (i / 54) * 6.283 + roll(-0.05, 0.05), back = Math.sin(a) < 0;
    paintTuft(px, px.w / 2 + Math.cos(a) * 55.5 * s, (12.5 + Math.sin(a) * 10.2) * s + 1, (back ? 2.2 : 3.4) * s * roll(0.8, 1.3), 4, blades, i, roll(-1, 1));
  }
}
// A platform of flat stones.
function stonePad(px, stone, shadow = 0.45) {
  paintDisc(px, {
    thick: 6.5, shadow,
    top: (u, v, x, y) => {
      const [gap, id] = pebble(u * 4.2, v * 2.6, 5), r = Math.hypot(u, v);
      let l = 0.62 + (id - 0.5) * 0.2 + (fbm(x * 0.2, y * 0.5, 3) - 0.5) * 0.35 - v * 0.05;
      if (gap < 0.07) l -= 0.3; else if (gap < 0.13) l += 0.1;
      if (r > 0.94) l = v > 0 ? 0.95 : 0.4;
      return tone(stone, clamp01(l), x, y, 0.45);
    },
    side: (u, k, x, y) => tone(stone, clamp01(0.42 - k * 0.32 - u * 0.12 + (hash(Math.floor(x / 5 + (k > 0.5 ? 0.5 : 0)), k > 0.5 ? 1 : 0, 3) - 0.5) * 0.28 - (x % 5 === (k > 0.5 ? 2 : 0) ? 0.15 : 0))),
  });
}
// A platform with a rim: top(u, v, r, x, y) and side(u, k, x, y) return a color, rim is a palette.
function rimPad(px, rim, top, side, { thick = 6, shadow = 0.4, width = 0.07 } = {}) {
  paintDisc(px, {
    thick, shadow,
    top: (u, v, x, y) => {
      const r = Math.hypot(u, v);
      if (r > 1 - width) return tone(rim, clamp01(0.58 - (u + v) * 0.24 + (r > 1 - width * 0.4 ? -0.2 : 0.14)));
      if (r > 0.97 - width) return rim[0];
      return top(u, v, r, x, y);
    },
    side: (u, k, x, y) => (k < 0.2 ? tone(rim, clamp01(0.62 - u * 0.4)) : side(u, k, x, y)),
  });
}
