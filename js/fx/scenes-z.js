// Z-Moves: the Z-Power intro, and a full scene for each of the 22 moves in the spirit of Ultra Sun and Ultra Moon.
//
// A scene is a row of acts. Each act paints a backdrop of its own over the battlefield (class `cinema` hides the
// platforms and boxes), puts the two Pokémon somewhere, and a wipe leads to the next one. Spots are [x, y, size, turn]:
// x and y from 0 to 1 across the scene, size as a part of the scene's height, turn in degrees. They are written for
// your side; for the foe they are mirrored.

Object.assign(Fx.Show.prototype, (() => {
  const { TAU, rnd, clamp, lerp, smooth, easeOut, easeIn, swell, el, dot, shape, alpha } = Fx;
  const WIPE = 480;

  return {
    // Makes the show a scene: one unit fits the whole picture, not the sprites.
    scene() {
      this.u = Math.min(this.w / 72, this.h / 46);
      this.home = [this.U, this.T]; this.U0 = Fx.anchor(this.user, true); this.T0 = Fx.anchor(this.target, true); this.N0 = Fx.anchor(this.user, 'next'); // N0: with the look it changes to (forms.js)
      this.c = WIPE / 2; this.actEnd = null;
      return this;
    },
    // The next act, d ms long. o: { U, T: a spot, a list of spots to pass through, or null (not in the picture) } and
    // the backdrop: { sky: colors from top to bottom, ground: [height from 0 to 1, colors], rays: element, stars, wipe }
    act(d, o) {
      if (this.actEnd !== null) this.c = this.actEnd; else this.cinema = [this.c, this.c];
      this.wipe(o.wipe || this.el);
      this.actEnd = this.cinema[1] = this.c + d;
      this.note('act', [d, o]);
      this.paint(d, o);
      for (const who of ['U', 'T']) this.cast(who, d, o[who]);
      return this;
    },
    // Back to the battlefield.
    close() {
      this.c = this.actEnd; this.wipe(this.el);
      [this.U, this.T] = this.home;
      this.u = this.st.u;
      return this.add(0, 520, () => {});
    },
    // Moves the clock to `ms` after the start of this act.
    from(ms) { this.c = this.actStart + ms; return this; },
    wipe(e) {
      const L = el(e), W = this.w, H = this.h, u = this.u, dir = this.U.dir, sk = H * 0.35, bw = W * 1.7 + 2 * sk;
      this.actStart = this.c;
      return this.add(-WIPE / 2, WIPE, (c, k) => {
        if (dir < 0) { c.translate(W, 0); c.scale(-1, 1); }
        const x = lerp(-bw - sk, W + sk, k), g = c.createLinearGradient(x, 0, x + bw, 0);
        for (const [at, i] of [[0, 1], [0.12, 2], [0.5, 3], [0.88, 2], [1, 1]]) g.addColorStop(at, L.pal[i]);
        c.fillStyle = g; c.beginPath(); c.moveTo(x + sk, -1); c.lineTo(x + bw + sk, -1); c.lineTo(x + bw - sk, H + 1); c.lineTo(x - sk, H + 1); c.fill();
        c.strokeStyle = L.pal[0]; c.lineWidth = u; for (const q of [x, x + bw]) { c.beginPath(); c.moveTo(q + sk, -1); c.lineTo(q - sk, H + 1); c.stroke(); }
      }).snd('whoosh', { d: 380, v: 0.6 });
    },
    paint(d, { sky = ['#101028', '#282850'], ground, rays, stars = 0 }) {
      const W = this.w, H = this.h, u = this.u, D = this.st.D, ph = rnd(TAU);
      const dots = Array.from({ length: stars }, () => [rnd(W), rnd(H), rnd(0.5, 1.7) * u, rnd(TAU)]), glow = dot('glow', '#ffffff');
      return this.add(0, d + 30, (c, k, ms) => {
        const g = c.createLinearGradient(0, 0, 0, H); sky.forEach((col, i) => g.addColorStop(i / (sky.length - 1), col));
        c.fillStyle = g; c.fillRect(-W * 0.1, -H * 0.1, W * 1.2, H * 1.2);
        if (rays) {
          const pal = el(rays).pal, R = Math.hypot(W, H); c.save(); c.translate(W / 2, H * 0.45); c.rotate(ph + ms / 5200);
          for (let i = 0; i < 14; i++) { c.rotate(TAU / 14); c.globalAlpha = i % 2 ? 0.2 : 0.1; c.fillStyle = pal[1]; c.beginPath(); c.moveTo(0, 0); c.lineTo(R, -R * 0.12); c.lineTo(R, R * 0.12); c.fill(); }
          c.restore();
        }
        for (const [x, y, s, p] of dots) { c.globalAlpha = 0.65 + 0.3 * Math.sin(ms / 700 + p); c.drawImage(glow, x - s, y - s, s * 2, s * 2); }
        c.globalAlpha = 1;
        if (ground) { const y = H * ground[0], q = c.createLinearGradient(0, y, 0, H); ground[1].forEach((col, i, l) => q.addColorStop(l.length > 1 ? i / (l.length - 1) : 0, col)); c.fillStyle = q; c.fillRect(-W * 0.1, y, W * 1.2, H * 1.1 - y); c.fillStyle = '#ffffff30'; c.fillRect(-W * 0.1, y, W * 1.2, u * 0.4); }
      }, true);
    },
    cast(who, d, spots) {
      const A = who === 'U' ? this.U0 : this.T0;
      if (!spots) { this.motions.push({ side: A.side, u: this.u, o: A.o, t: this.c, d: d + 30, at: () => ({ a: 0 }) }); return; }
      const flip = this.U0.dir < 0, u = this.u, H = this.h;
      const pts = (Array.isArray(spots[0]) ? spots : [spots]).map(([x, y, size, r = 0]) => {
        const s = Math.min(3, (this.w * 0.6) / A.w, ((size * H) / A.h) * clamp((A.h / (0.35 * H)) ** 0.35, 0.72, 1.15));
        return { X: (flip ? 1 - x : x) * this.w, Y: y * H, s, r: flip ? -r : r };
      });
      this.motions.push({ side: A.side, u, o: A.o, t: this.c, d: d + 30, at: (k) => {
        const q = clamp(k) * (pts.length - 1), i = Math.min(Math.floor(q), pts.length - 1), a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)], m = smooth(q - i), s = lerp(a.s, b.s, m);
        return { x: (lerp(a.X, b.X, m) - A.x) / u, y: (lerp(a.Y, b.Y, m) - (A.top + A.h / 2) - (A.h / 2) * (1 - s)) / u, s, r: lerp(a.r, b.r, m) };
      } });
      const p = pts[pts.length - 1], w = A.w * p.s, h = A.h * p.s;
      this[who] = { ...A, x: p.X, y: p.Y, w, h, top: p.Y - h / 2, foot: p.Y + h / 2, r: clamp((w + h) / 4, 6 * u, 15 * u), mouth: { x: p.X + A.dir * w * 0.22, y: p.Y - h * 0.16 } };
    },
    // A spot in pixels, for effects.
    pt(x, y) { return { x: (this.U.dir < 0 ? 1 - x : x) * this.w, y: y * this.h }; },

    // The move's name sweeps in on a band of color.
    title({ t = 0, d = 1350, y = 0.77 } = {}) {
      const L = el(this.el), W = this.w, H = this.h, u = this.u, dir = this.U.dir, name = this.name, font = getComputedStyle(this.st.arena).getPropertyValue('--display').trim() || 'sans-serif', cy = y * H, hh = 5.4 * u;
      const lines = Array.from({ length: 12 }, () => [rnd(-0.85, 0.85), rnd(), rnd(0.8, 1.6)]);
      return this.add(t, d, (c, k, ms) => {
        const open = easeOut(clamp(ms / 260)) * clamp((d - ms) / 200), slide = (1 - easeOut(clamp(ms / 340))) * W * 0.5 * -dir - dir * (k - 0.5) * 3 * u;
        c.translate(W / 2, cy); c.rotate(-0.035 * dir);
        c.globalAlpha = 0.94; const g = c.createLinearGradient(-W / 2, 0, W / 2, 0); g.addColorStop(0, alpha(L.pal[3], 0.75)); g.addColorStop(0.5, L.pal[3]); g.addColorStop(1, alpha(L.pal[3], 0.75)); c.fillStyle = g; c.fillRect(-W, -hh * open, W * 2, hh * 2 * open);
        c.fillStyle = L.pal[1]; c.fillRect(-W, -hh * open - 0.5 * u, W * 2, 0.55 * u); c.fillRect(-W, hh * open, W * 2, 0.55 * u);
        c.strokeStyle = alpha(L.pal[2], 0.7); c.lineWidth = 0.4 * u; for (const [a, o, v] of lines) { const x = (((o + (ms / 1100) * v) % 1) * 1.6 - 0.8) * W * dir; c.beginPath(); c.moveTo(x, a * hh * open); c.lineTo(x - 13 * u * dir, a * hh * open); c.stroke(); }
        if (open <= 0.3) return;
        let size = 7.4 * u; c.font = `800 ${size}px ${font}`; const wide = c.measureText(name).width; if (wide > W * 0.88) { size *= (W * 0.88) / wide; c.font = `800 ${size}px ${font}`; }
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.globalAlpha = clamp(open * 1.4 - 0.4);
        c.strokeStyle = '#0c0c18'; c.lineWidth = size * 0.2; c.strokeText(name, slide, size * 0.05); c.fillStyle = '#ffffff'; c.fillText(name, slide, size * 0.05);
      }).snd('boom', { t: t + 120, p: 1.5, v: 0.5 });
    },
    // The first act of every Z-Move: the Pokémon, full of power, and the name of the move.
    open(sky, o = {}) {
      this.scene().act(1650, { U: [[0.5, 0.5, 0.52], [0.5, 0.42, 0.64]], T: null, sky, rays: this.el, wipe: 'z', ...o });
      return this.aura('U', this.el, { d: 1200, n: 46, s: 4, sp: 24 }).aura('U', 'z', { d: 1200, n: 24, s: 3 }).glow('U', this.el, { d: 1500, b: 1.25 }).snd('charge', { d: 1000, p: 0.8 }).title({ t: 220 });
    },

    // A ball of energy that moves and grows. s0 → s1 is its size.
    mass(e, { t = 0, d = 900, from = 'U', to = from, s0 = 2, s1 = 14, ease = smooth, dark = false } = {}) {
      this.note('mass', [e, t, d, s0, s1, dark]);
      const A = this.at(from), B = this.at(to), L = el(e), u = this.u, im = [dot('glow', L.pal[2]), dot('glow', L.pal[1]), dot('puff', dark ? '#05020a' : L.pal[0])];
      return this.add(t, d, (c, k, ms) => {
        const m = ease(k), x = lerp(A.x, B.x, m), y = lerp(A.y, B.y, m), s = lerp(s0, s1, m) * u * (1 + 0.04 * Math.sin(ms / 70)), pic = (img, z) => c.drawImage(img, x - (s * z) / 2, y - (s * z) / 2, s * z, s * z);
        c.globalAlpha = clamp(k * 9) * clamp((1 - k) * 12); if (!dark) c.globalCompositeOperation = 'lighter'; pic(im[0], 3); pic(im[1], 2.1); c.globalCompositeOperation = 'source-over'; pic(im[2], dark ? 1.9 : 1.25);
      });
    },
    // Rocks (or anything) fly together into one big lump, which then falls from `from` to `to`.
    boulder(k, e, { t = 0, build = 800, d = 1500, from, to, r = 12, n = 34 } = {}) {
      this.note('boulder', [k, e, t, build, d, r, n]);
      const u = this.u, img = shape(k, el(e).pal), list = Array.from({ length: n }, (_, i) => { const a = i * 2.4, q = Math.sqrt(i / n) * r; return { x: Math.cos(a) * q, y: Math.sin(a) * q, a: rnd(TAU), far: rnd(30, 60), s: rnd(6, 10), t: rnd(0.55), r: rnd(TAU) }; });
      return this.add(t, d, (c, _, ms) => {
        const b = clamp(ms / build), f = easeIn(clamp((ms - build) / (d - build))), X = lerp(from.x, to.x, f), Y = lerp(from.y, to.y, f) + Math.sin(ms / 60) * 0.25 * u;
        for (const p of list) { const q = easeOut(clamp((b - p.t) / 0.42)); if (!q) continue; const x = X + (p.x + Math.cos(p.a) * p.far * (1 - q)) * u, y = Y + (p.y + Math.sin(p.a) * p.far * (1 - q)) * u; c.save(); c.globalAlpha = clamp(q * 3); c.translate(x, y); c.rotate(p.r + (1 - q) * 5 + f * 1.2); c.drawImage(img, (-p.s / 2) * u, (-p.s / 2) * u, p.s * u, p.s * u); c.restore(); }
      }).snd('rock', { t, d: 300 }).snd('rock', { t: t + 260, d: 300, p: 0.8 }).snd('quake', { t, d: build });
    },
    // Hands reach out of the ground.
    hands(e, { t = 0, d = 1700, n = 9, to = 'T' } = {}) {
      this.note('hands', [e, t, d, n]);
      const B = this.at(to), R = this.T.r, u = this.u, H = this.h, L = el(e), img = shape('palm', L.pal), list = Array.from({ length: n }, (_, i) => { const s = (i + 0.5) / n - 0.5; return { x0: B.x + s * 74 * u, x1: B.x + s * 2.1 * R, y1: B.y + rnd(-0.7, 0.6) * R, t: rnd(0.22), b: rnd(-9, 9) * u, s, i }; });
      const draw = (front) => (c, k, ms) => { for (const p of list) { if (!!(p.i % 2) !== front) continue; const m = easeOut(clamp((k - p.t) / 0.4)), y0 = H + 3 * u, x = lerp(p.x0, p.x1, m), y = lerp(y0, p.y1, m) + Math.sin(ms / 140 + p.i) * u, mx = (p.x0 + x) / 2 + p.b; c.globalAlpha = 0.94 * clamp((1 - k) * 8); c.lineCap = 'round'; for (const [w, col] of [[4.4, L.pal[1]], [3.4, L.pal[3]]]) { c.strokeStyle = col; c.lineWidth = w * u; c.beginPath(); c.moveTo(p.x0, y0); c.quadraticCurveTo(mx, (y0 + y) / 2, x, y); c.stroke(); } c.save(); c.translate(x, y); c.rotate(Math.atan2(y - (y0 + y) / 2, x - mx) + Math.PI / 2); c.drawImage(img, -5 * u, -7 * u, 10 * u, 10 * u); c.restore(); } };
      return this.add(t, d, draw(true)).add(t, d, draw(false), true).snd('ghost', { t, d, p: 0.6 });
    },
    // A cocoon spins around the target.
    cocoon({ t = 0, d = 1700 } = {}) {
      this.note('cocoon', [t, d]);
      const { x, y, r } = this.T, u = this.u, pal = el('silk').pal, R = r * 1.25;
      return this.add(t, d, (c, k, ms) => { const m = clamp(k * 1.7); c.translate(x, y); c.globalAlpha = 0.9 * clamp((1 - k) * 12); c.save(); c.beginPath(); c.rect(-R * 2, R * 1.3 - 2.6 * R * m, R * 4, 2.6 * R * m + u); c.clip(); const g = c.createRadialGradient(-R * 0.3, -R * 0.4, 0, 0, 0, R * 1.3); g.addColorStop(0, '#ffffff'); g.addColorStop(0.6, pal[1]); g.addColorStop(1, pal[2]); c.fillStyle = g; c.beginPath(); c.ellipse(0, 0, R * 0.95, R * 1.25, 0, 0, TAU); c.fill(); c.strokeStyle = alpha(pal[2], 0.8); c.lineWidth = u * 0.35; c.clip(); for (let i = -9; i < 10; i++) { c.beginPath(); c.moveTo(-R, i * 0.16 * R + Math.sin(i * 5) * u); c.quadraticCurveTo(0, i * 0.16 * R + 3 * u * Math.sin(i * 3 + ms / 400), R, i * 0.16 * R - Math.sin(i * 4) * u * 2); c.stroke(); } c.restore(); });
    },
    // A hole that swallows light.
    hole({ t = 0, d = 2000, at = 'mid', s = 15 } = {}) {
      this.note('hole', [t, d, s]);
      const p = this.at(at), u = this.u, pal = el('dark').pal;
      return this.add(t, d, (c, k, ms) => { const m = easeOut(clamp(k * 1.8)) * clamp((1 - k) * 9) * s * u; if (m < 1) return; c.translate(p.x, p.y); for (let i = 0; i < 3; i++) { c.save(); c.rotate(-0.3); c.scale(1, 0.36); c.rotate(ms / (260 + i * 90)); const g = c.createConicGradient(0, 0, 0); g.addColorStop(0, '#b06bff00'); g.addColorStop(0.5, '#c79bff'); g.addColorStop(1, '#ff7ad400'); c.strokeStyle = g; c.globalAlpha = 0.8 - i * 0.2; c.lineWidth = m * (0.34 - i * 0.07); c.beginPath(); c.arc(0, 0, m * (1.35 + i * 0.32), 0, TAU); c.stroke(); c.restore(); } c.globalAlpha = 1; const g = c.createRadialGradient(0, 0, m * 0.72, 0, 0, m * 1.18); g.addColorStop(0, '#000000'); g.addColorStop(0.35, pal[2]); g.addColorStop(1, '#7a3ad000'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, m * 1.18, 0, TAU); c.fill(); }, true).snd('warp', { t, d, p: 0.4 }).snd('quake', { t, d, p: 0.6, v: 0.6 });
    },
    // A dragon of light swims along a line of points (0 to 1).
    serpent(e, pts, { t = 0, d = 1500, s = 9, n = 26 } = {}) {
      this.note('serpent', [e, pts, t, d, s]);
      const L = el(e), u = this.u, P = pts.map(([x, y]) => this.pt(x, y)), body = [dot('glow', L.pal[2]), dot('puff', L.pal[1])], wing = shape('wing', L.pal), head = new Path2D('M4 54Q22 26 56 28L40 6Q66 8 76 30Q92 36 98 48L82 55L92 64Q70 76 52 68Q24 78 4 54Z');
      const pos = (q) => { q = clamp(q) * (P.length - 1); const i = Math.min(Math.floor(q), P.length - 2), a = P[Math.max(0, i - 1)], b = P[i], z = P[i + 1], e2 = P[Math.min(P.length - 1, i + 2)], f = q - i, cr = (w, x, y, v) => 0.5 * (2 * x + (y - w) * f + (2 * w - 5 * x + 4 * y - v) * f * f + (3 * x - w - 3 * y + v) * f ** 3); return [cr(a.x, b.x, z.x, e2.x), cr(a.y, b.y, z.y, e2.y)]; };
      return this.add(t, d, (c, k, ms) => {
        const hq = k * 1.05; c.globalAlpha = clamp(k * 8) * clamp((1 - k) * 8);
        for (let i = n; i > 0; i--) { const q = hq - i * 0.016; if (q < 0) continue; const [x, y] = pos(q), z = s * u * (1.5 - i / n) * 0.95, w = Math.sin(ms / 90 - i * 0.6) * u; c.globalCompositeOperation = 'lighter'; c.drawImage(body[0], x - z, y - z + w, z * 2, z * 2); c.globalCompositeOperation = 'source-over'; c.drawImage(body[1], x - z * 0.45, y - z * 0.45 + w, z * 0.9, z * 0.9); }
        const [x, y] = pos(hq), [x0, y0] = pos(hq - 0.03), a = Math.atan2(y - y0, x - x0), up = Math.cos(a) < 0 ? -1 : 1; c.translate(x, y); c.rotate(a); c.scale(1, up);
        c.save(); c.translate(-s * 0.8 * u, -s * 0.5 * u); c.rotate(-0.5 + Math.sin(ms / 110) * 0.35); c.scale(-1, 1); c.drawImage(wing, 0, -s * 1.3 * u, s * 1.8 * u, s * 1.6 * u); c.restore();
        const z = (s * 2 * u) / 100; c.scale(z, z); c.translate(-50, -50); const g = c.createLinearGradient(0, 10, 90, 80); g.addColorStop(0, L.pal[2]); g.addColorStop(1, L.pal[0]); c.fillStyle = g; c.fill(head); c.strokeStyle = L.pal[3]; c.lineWidth = 3; c.stroke(head); c.fillStyle = '#ffffff'; c.beginPath(); c.ellipse(70, 42, 5, 3, 0.4, 0, TAU); c.fill();
      }).snd('roar', { t, d: d * 0.6, p: 0.6 });
    },
    // Panes of glass, then a web of cracks, then pieces.
    glass(e, { t = 0, d = 1500, cracks = 0.55, n = 7 } = {}) {
      this.note('glass', [e, t, d, cracks, n]);
      const L = el(e), W = this.w, H = this.h, u = this.u, p = this.at('T'), arms = Array.from({ length: 15 }, (_, i) => { let a = (i / 15) * TAU + rnd(-0.15, 0.15), x = p.x, y = p.y; return [[x, y], ...Array.from({ length: 6 }, () => { a += rnd(-0.35, 0.35); const l = rnd(5, 13) * u; x += Math.cos(a) * l; y += Math.sin(a) * l; return [x, y]; })]; });
      return this.add(t, d, (c, k) => { c.globalAlpha = 0.3 * clamp((1 - k) * 9) * clamp(k * 5); const g = c.createLinearGradient(0, 0, W, H); for (let i = 0; i <= n; i++) g.addColorStop(i / n, i % 2 ? alpha(L.pal[1], 0.75) : alpha(L.pal[2], 0.2)); c.fillStyle = g; c.fillRect(0, 0, W, H); const m = clamp((k - cracks) / 0.3); if (!m) return; c.globalAlpha = clamp((1 - k) * 9); c.strokeStyle = '#ffffff'; c.lineWidth = 0.4 * u; c.lineJoin = 'bevel'; arms.forEach((a) => { c.beginPath(); a.slice(0, Math.ceil(a.length * m)).forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke(); }); for (let r = 1; r < 5; r++) { if (r / 5 > m) break; c.beginPath(); arms.forEach((a, i) => c[i ? 'lineTo' : 'moveTo'](...a[r])); c.closePath(); c.stroke(); } });
    },
    // Flowers grow all over the ground.
    garden(e, { t = 0, d = 2000, n = 60, y0 = 0.68, k = 'flower' } = {}) {
      this.note('garden', [e, t, d, n, k]);
      const u = this.u, pals = [el('fairy').pal, el('light').pal, el('love').pal, el(e).pal];
      return this.parts(Array.from({ length: n }, (_, i) => { const q = i / n, x = rnd(-0.05, 1.05) * this.w, y = lerp(y0, 1, q) * this.h, s = lerp(3, 8, q) * u, at = t + rnd(450); return { t: at, d: d - (at - t), path: (z) => [x + Math.sin(z * 9 + i) * 0.4 * u, y - s * 0.35], s0: s, s1: s, fi: 7, fo: 14, r: rnd(-0.4, 0.4), img: shape(k, pals[i % 4]) }; }), { back: true });
    },
    // A long spear of light, first raised, then thrown.
    spear(e, { t = 0, d = 420, from = 'U', to = 'T', len = 34, w = 2.6, hold = false } = {}) {
      this.note('spear', [e, t, d, len, w, hold]);
      const A = this.at(from), B = this.at(to), L = el(e), u = this.u, ang = Math.atan2(B.y - A.y, B.x - A.x);
      return this.add(t, d, (c, k, ms) => { const m = hold ? 0 : easeIn(k), g = hold ? easeOut(clamp(k * 1.4)) : 1; c.translate(lerp(A.x, B.x, m), lerp(A.y, B.y, m)); c.rotate(ang); c.globalAlpha = clamp((1 - k) * 14); for (const [z, col, a] of [[2.8, L.pal[2], 0.35], [1.7, L.pal[1], 0.7], [0.8, L.pal[0], 1]]) { c.globalCompositeOperation = a < 1 ? 'lighter' : 'source-over'; c.globalAlpha = a * clamp((1 - k) * 14); c.fillStyle = col; c.beginPath(); const l = len * u * g, b = w * z * u; c.moveTo(l * 0.55, 0); c.lineTo(l * 0.24, -b * 1.7); c.lineTo(l * 0.28, -b * 0.5); c.lineTo(-l * 0.5, -b * 0.28 + Math.sin(ms / 60) * u * 0.2); c.lineTo(-l * 0.5, b * 0.28); c.lineTo(l * 0.28, b * 0.5); c.lineTo(l * 0.24, b * 1.7); c.fill(); } });
    },
    // Lines that rush out from the middle: the picture flies forward.
    tunnel(e, { t = 0, d = 900, n = 60 } = {}) {
      this.note('tunnel', [e, t, d, n]);
      const pal = el(e).pal, W = this.w, H = this.h, u = this.u, R = Math.hypot(W, H) / 2, list = Array.from({ length: n }, () => [rnd(TAU), rnd(), rnd(1.2, 2.2), Fx.pick(pal.slice(0, 3))]);
      return this.add(t, d, (c, k, ms) => { c.translate(W / 2, H * 0.45); c.lineCap = 'round'; for (const [a, o, v, col] of list) { const q = (o + (ms / 1000) * v) % 1, r0 = lerp(9 * u, R, q * q), r1 = r0 + (4 + q * 22) * u; c.globalAlpha = swell(k) * clamp(q * 4) * 0.8; c.strokeStyle = col; c.lineWidth = (0.2 + q * 0.8) * u; c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke(); } }, true);
    },
    // Z-Power: a crest of light behind the Pokémon, and streams that flow into it.
    crest({ t = 0, d = 1800, s = 17 } = {}) {
      this.note('crest', [t, d, s]);
      const { x, y } = this.U, pal = el('z').pal, u = this.u;
      return this.add(t, d, (c, k, ms) => { const m = swell(k, 0.25, 0.25), R = s * u * (0.55 + 0.45 * easeOut(clamp(k * 2.4))); c.translate(x, y); c.globalCompositeOperation = 'lighter'; c.lineJoin = 'round'; for (let i = 0; i < 2; i++) { c.save(); c.rotate((i ? -1 : 1) * (ms / 1500)); for (const [w, a, col] of [[2.6, 0.3, pal[2]], [0.9, 0.95, pal[1]]]) { c.globalAlpha = a * m; c.strokeStyle = col; c.lineWidth = w * u; c.beginPath(); for (let j = 0; j <= 8; j++) { const q = (j / 8) * TAU, r = R * (i ? 0.7 : 1) * (j % 2 ? 0.74 : 1); c[j ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r); } c.stroke(); } c.restore(); } }, true);
    },
  };
})());

// The Z-Power flows into the Pokémon. It plays before the move, still on the battlefield.
Fx.zpower = (f) => f.shade('#06061e', { d: 2200, a: 0.75 }).crest({ d: 2100 }).snd('charge', { d: 1500, p: 0.7 }).snd('chime', { t: 200, p: 0.6 })
  .stream('z', { from: { x: f.U.x - f.U.dir * 34 * f.u, y: f.h }, to: 'U', d: 1100, n: 60, w: 3, helix: 4, tr: 520, snd: null }).stream('z', { from: { x: f.U.x + f.U.dir * 34 * f.u, y: f.h }, to: 'U', d: 1100, n: 60, w: 3, helix: -4, tr: 520, snd: null })
  .wait(520).orbit('U', 'z', { d: 1100, n: 30, turns: 2, rise: 0.6 }).glow('U', 'z', { d: 1500, b: 1.55, s: 1.05 }).wait(700).aura('U', 'z', { d: 760, n: 60, s: 4.4, sp: 30 }).rings('Ufoot', 'z', { n: 3, form: 'ring', r: 34, d: 640, gap: 110 }).rings('U', 'z', { n: 1, r: 30, d: 620, w: 1.4 }).snd('boom', { p: 1.3, v: 0.7 }).quake({ d: 420, a: 0.7 });

Fx.Z = {
  // Breakneck Blitz: a run that gets faster and faster, and a crash.
  'z-Normal': (f) => f.open(['#3a3426', '#8a7a4e', '#d8c68e'])
    .act(1500, { U: [[0.15, 0.55, 0.3], [0.45, 0.5, 0.42], [0.5, 0.48, 0.5]], T: null, sky: ['#5a4c30', '#c9b272', '#fff2c4'] }).tunnel('light', { d: 1500, n: 80 }).snd('whoosh', { d: 1200, p: 0.7 }).shiver('U', { d: 1400, a: 0.6 }).wait(350).aura('U', 'light', { d: 900, n: 50, s: 4 }).wait(350).aura('U', 'normal', { d: 600, n: 50, s: 5 })
    .act(1900, { U: [-0.1, 0.55, 0.42], T: [0.68, 0.55, 0.4], sky: ['#6b5a38', '#d9c080', '#fff6d6'], ground: [0.8, ['#b59a58', '#6f5a2c']] }).streaks({ d: 900, n: 50, e: 'light', len: 34, w: 0.5 }).wait(320).dash({ d: 260, wind: 0, reach: 1, stay: 900, trail: 'light' }).boom('T', 'light', { s: 1.7, smoke: 'dust' }).hit({ style: 'heavy', s: 2, e: 'light' }).motion('T', 0, 1200, (k) => ({ x: f.U.dir * 44 * k, y: -16 * k, r: 500 * k })).quake({ d: 700, a: 2 })
    .close().hit({ style: 'heavy', s: 1.2, e: 'light' }),
  // All-Out Pummeling: a storm of fists and feet.
  'z-Fighting': (f) => f.open(['#2c0a06', '#7a2412', '#e06a2c'])
    .act(2500, { U: [0.2, 0.55, 0.44], T: [0.76, 0.52, 0.42], sky: ['#2a0c08', '#8a2c14', '#ff8a3c'], rays: 'fight' }).sway('U', { d: 2200, a: 2, r: 5, n: 8 }).aura('U', 'fight', { d: 2000, n: 60, s: 4 }).shots('fist', { t: 150, n: 22, gap: 80, tr: 330, s: 11, fan: 12, back: 9, spread: 8, e: 'fight', snd: 'whoosh' }).wait(-480).shots('foot', { t: 220, n: 14, gap: 120, tr: 330, s: 11, fan: 16, back: 10, spread: 9, e: 'gold', snd: 'whoosh', p: 0.8 }).shiver('T', { d: 1700, a: 1.8 }).hit({ t: 0, s: 0.9 }).hit({ t: 260, s: 0.9, p: 1.1 }).hit({ t: 520, s: 1, p: 0.9 }).hit({ t: 780, s: 1, p: 1.2 }).hit({ t: 1040, s: 1.1 }).hit({ t: 1300, s: 1.2, p: 0.9 })
    .act(1500, { U: null, T: [0.62, 0.5, 0.46], sky: ['#1c0604', '#a03414', '#ffb05a'], rays: 'gold' }).tunnel('fight', { d: 600 }).wait(120).strike('fist', { s: 38, dist: 58, tr: 360, stay: 700, e: 'fight', snd: 'whoosh', p: 0.6 }).boom('T', 'fight', { s: 1.7 }).hit({ style: 'heavy', s: 1.9 }).motion('T', 0, 1000, (k) => ({ x: f.U.dir * 40 * k * k, r: 260 * k }))
    .close().hit({ style: 'heavy', s: 1.2 }),
  // Supersonic Skystrike: up through the clouds, and a dive from above them.
  'z-Flying': (f) => f.open(['#1c4a9a', '#5a9ae8', '#d8efff'])
    .act(1400, { U: [[0.5, 0.95, 0.3], [0.5, 0.45, 0.4], [0.5, 0.12, 0.2]], T: null, sky: ['#0c2a74', '#4a8ae0', '#cfe8ff'] }).field('fly', { k: 'puff', n: 60, vx: 0, vy: 130, s: 13, d: 1300, back: true }).streaks({ d: 1300, a: 90, n: 40 }).snd('wind', { d: 1300, p: 1.1 })
    .act(1300, { U: [[0.12, 0.05, 0.3, 30], [0.42, 0.42, 0.46, 40], [0.55, 0.55, 0.5, 45]], T: null, sky: ['#0a1c5c', '#3a78d8', '#fff0c8'] }).sky('sun', { d: 1300, x: f.U.dir > 0 ? 0.14 : 0.86, s: 13 }).streaks({ d: 1300, a: 42, n: 60, len: 34, w: 0.5 }).aura('U', 'bluefire', { d: 1100, n: 70, s: 5, sp: 26 }).core('U', 'fly', { d: 1200, s: 14, back: true }).snd('whoosh', { d: 1100, p: 0.6 })
    .act(1700, { U: [-0.05, -0.2, 0.36, 40], T: [0.64, 0.66, 0.36], sky: ['#3a78d8', '#a8d4ff', '#eaf8ff'], ground: [0.8, ['#8ac070', '#3f7a3a']] }).wait(220).dash({ d: 240, wind: 0, reach: 1, stay: 700, trail: 'bluefire' }).boom('T', 'fly', { s: 1.8, smoke: 'dust' }).boom('T', 'bluefire', { s: 1.2, smoke: null }).crack('ground', { d: 1000, all: true, w: 1.6 }).rings('Tfoot', 'fly', { n: 3, form: 'ring', r: 60, d: 700 }).hit({ style: 'heavy', s: 1.8 }).burst('T', 'feather', { n: 26, sp: 40, d: 1100 })
    .close().hit({ style: 'heavy', s: 1.2 }),
  // Acid Downpour: a swamp of poison swallows the foe.
  'z-Poison': (f) => f.open(['#1a0428', '#5a1880', '#b04ad8'])
    .act(2700, { U: null, T: [[0.5, 0.45, 0.42], [0.5, 0.5, 0.42, 8], [0.5, 0.66, 0.42, -10], [0.5, 0.92, 0.4, 14]], sky: ['#12021c', '#4a1070', '#9a3ac8'], ground: [0.72, ['#a848d0', '#3c0c58']] }).snd('bubble', { d: 2400, p: 0.6 }).snd('goo', { d: 2400, p: 0.6 }).field('poison', { k: 'drop', n: 60, vx: 0, vy: 80, s: 3, d: 2200 }).add(0, 2700, (c, k, ms) => { const y = f.h * Fx.lerp(0.8, 0.55, k); c.fillStyle = '#7a22a8e0'; c.beginPath(); c.moveTo(0, f.h); for (let x = 0; x <= f.w; x += 2 * f.u) c.lineTo(x, y + Math.sin(x / (6 * f.u) + ms / 260) * 1.4 * f.u + Math.sin(x / (2.7 * f.u) - ms / 190) * 0.6 * f.u); c.lineTo(f.w, f.h); c.fill(); }).shiver('T', { d: 2400, a: 0.9 }).up({ x: f.w * 0.3, y: f.h * 0.8 }, 'bubble', { n: 9, e: 'poison', d: 1900, s: 6, w: 2 }).up({ x: f.w * 0.72, y: f.h * 0.8 }, 'bubble', { n: 9, e: 'poison', d: 1900, s: 6, w: 2, t: 200 })
    .act(1300, { U: null, T: [0.5, 0.46, 0.4], sky: ['#12021c', '#5a1488', '#c050e8'], ground: [0.72, ['#a848d0', '#3c0c58']] }).pillar('poison', { at: f.pt(0.5, 0.95), w: 24, h: 46, n: 90, d: 1000, s: 6 }).boom('T', 'poison', { s: 1.8, smoke: 'smog' }).pillar('acid', { at: f.pt(0.25, 0.95), w: 9, h: 30, d: 800, t: 120 }).pillar('acid', { at: f.pt(0.75, 0.95), w: 9, h: 30, d: 800, t: 220, snd: null }).lift('T', { h: 16, d: 1100 }).hit({ style: 'heavy', s: 1.6 })
    .close().hit({ style: 'heavy', s: 1.1 }).burst('T', 'poison', { n: 24 }),
  // Tectonic Rage: the ground opens, and the two fall towards its burning core.
  'z-Ground': (f) => f.open(['#2a1606', '#7a4a18', '#d8a050'])
    .act(1200, { U: [[0.26, 0.3, 0.38], [0.26, 0.58, 0.38]], T: [0.72, 0.58, 0.38], sky: ['#8a6a3a', '#e0c080', '#f8e8b8'], ground: [0.78, ['#b08040', '#5a3812']] }).wait(330).snd('boom', { p: 0.7 }).crack('lava', { d: 900, all: true, w: 3.4, fork: 9 }).quake({ d: 900, a: 2.4 }).shiver('T', { d: 800, a: 1.4 }).burst('Ufoot', 'ground', { n: 30, a: -90, arc: 170, sp: 34 }).wait(330).motion('T', 0, 560, (k) => ({ y: 40 * k * k })).motion('U', 60, 500, (k) => ({ y: 40 * k * k }))
    .act(1800, { U: [[0.34, -0.1, 0.34], [0.36, 0.34, 0.36, 12], [0.44, 0.44, 0.38, 20]], T: [[0.6, 0.1, 0.36, 20], [0.62, 0.62, 0.36, 120], [0.56, 0.72, 0.36, 200]], sky: ['#1c0e04', '#4a2a0e', '#a83c0c'] }).field('rock', { n: 90, vx: 0, vy: -150, s: 6, d: 1700, back: true }).field('lava', { n: 40, vx: 0, vy: -120, s: 4, d: 1700 }).streaks({ d: 1700, a: -90, e: 'ground', n: 40 }).snd('quake', { d: 1700, p: 0.7 }).snd('fire', { d: 1700, p: 0.5 }).wait(1150).strike('fist', { a: 88, s: 18, dist: 20, tr: 160, e: 'ground' }).hit({ style: 'heavy', s: 1.3 })
    .act(1500, { U: null, T: [[0.5, 0.2, 0.32], [0.5, 0.6, 0.3], [0.5, 0.62, 0.3]], sky: ['#3a0c02', '#b83408', '#ffb028'], rays: 'lava' }).mass('lava', { from: f.pt(0.5, 1), d: 700, s0: 22, s1: 34 }).wait(420).boom('T', 'lava', { s: 2.1, p: 0.7 }).pillar('lava', { at: f.pt(0.5, 1), w: 26, h: 50, n: 110, d: 900, s: 6 }).quake({ d: 900, a: 2.6 }).hit({ style: 'heavy', s: 1.8, e: 'fire' })
    .close().pillar('ground', { w: 12, h: 22, d: 420, n: 24 }).hit({ style: 'heavy', s: 1.1 }),
  // Continental Crush: a mountain of rock, dropped on the foe.
  'z-Rock': (f) => f.open(['#1e1a10', '#5a4e30', '#b8a470'])
    .act(1700, { U: [[0.5, 0.86, 0.3], [0.5, 0.8, 0.32]], T: null, sky: ['#2a2416', '#7a6a42', '#d8c690'] }).boulder('rock', 'rock', { build: 1300, d: 1650, from: f.pt(0.5, 0.34), to: f.pt(0.5, 0.2), r: 15, n: 46 }).glow('U', 'gold', { d: 1500 }).quake({ t: 300, d: 1200, a: 0.8 }).field('dust', { n: 30, vx: 0, vy: -30, d: 1400 })
    .act(2300, { U: null, T: [0.5, 0.76, 0.32], sky: ['#4a4028', '#a8925c', '#e8dab0'], ground: [0.86, ['#8a7444', '#3e3218']] }).add(0, 900, (c, k) => { c.fillStyle = '#1a140a'; c.globalAlpha = 0.55 * k; c.beginPath(); c.ellipse(f.w / 2, f.h * 0.94, 26 * f.u * k, 4 * f.u * k, 0, 0, Fx.TAU); c.fill(); }, true).icon('bang', { s: 7, d: 600, e: 'light' }).shiver('T', { d: 800, a: 0.6 }).boulder('rock', 'rock', { build: 1, d: 960, from: f.pt(0.5, -0.5), to: f.pt(0.5, 0.62), r: 17, n: 52 }).wait(930).snd('boom', { p: 0.5 }).crack('rock', { d: 1100, all: true, w: 2.4, fork: 9 }).burst('T', 'rock', { n: 60, sp: 50, s: 7, d: 1100 }).burst('T', 'dust', { n: 50, sp: 34, s: 8, d: 1200 }).rings('Tfoot', 'rock', { n: 2, form: 'ring', r: 64, d: 700, w: 1.6 }).quake({ d: 1000, a: 3 }).puff('T', { d: 1200, sy: 0.35, sx: 1.3 }).hit({ style: 'heavy', s: 1.8, snd: null })
    .close().hit({ style: 'heavy', s: 1.1 }).burst('T', 'rock', { n: 14 }),
  // Savage Spin-Out: wrapped in silk, pulled in, and cut open.
  'z-Bug': (f) => f.open(['#1c2606', '#5a7a10', '#c0dc3c'])
    .act(2100, { U: [0.18, 0.6, 0.4], T: [0.7, 0.5, 0.36], sky: ['#26340a', '#7a9a20', '#dcf078'] }).stream('silk', { d: 1500, n: 160, w: 4, helix: 3, s: 3.4, tr: 380, snd: 'goo', p: 1.5 }).beam('silk', { d: 1700, w: 1.4, style: 'helix', snd: null }).wait(360).cocoon({ d: 1700 }).coil('silk', { n: 6, d: 1400, w: 0.6 }).shiver('T', { d: 1400, a: 0.7 })
    .act(2100, { U: [0.14, 0.55, 0.42], T: [[0.86, 0.5, 0.34, 0], [0.6, 0.48, 0.38, 360], [0.5, 0.5, 0.44, 720]], sky: ['#1a2406', '#6a8a14', '#e4f58a'], rays: 'bug' }).cocoon({ t: -300, d: 1300 }).streaks({ d: 800, n: 40, e: 'bug' }).snd('whoosh', { d: 700 }).wait(780).slash({ a: -38, len: 90, w: 5, e: 'lime', d: 520, p: 0.7 }).slash({ t: 110, a: 38, len: 90, w: 4, e: 'light', d: 520, p: 0.9 }).wait(200).burst('T', 'silk', { n: 60, sp: 42, s: 5, d: 1000 }).boom('T', 'bug', { s: 1.4, smoke: null }).hit({ style: 'heavy', s: 1.6 })
    .close().hit({ style: 'heavy', s: 1.1 }),
  // Never-Ending Nightmare: hands from the dark.
  'z-Ghost': (f) => f.open(['#06020e', '#24104a', '#6a3ab0'])
    .act(2600, { U: null, T: [[0.5, 0.42, 0.42], [0.5, 0.42, 0.42], [0.5, 0.56, 0.4], [0.5, 0.72, 0.38]], sky: ['#020006', '#160830', '#3a1c6e'], ground: [0.84, ['#1c0c3a', '#050010']] }).field('ghost', { n: 40, vx: 4, vy: -14, s: 5, d: 2300, back: true }).hands('ghost', { d: 2550, n: 12 }).wait(900).shiver('T', { d: 1500, a: 1.1 }).puff('T', { d: 1700, b: 0.45, s: 0.95 }).snd('screech', { d: 700, p: 0.5, v: 0.5 })
    .act(1500, { U: null, T: [0.5, 0.5, 0.4], sky: ['#0a0418', '#3a1a78', '#8a4ae0'] }).mass('ghost', { from: 'T', d: 620, s0: 30, s1: 8, dark: true }).rings('T', 'ghost', { n: 4, r: 3, r0: 38, d: 460, gap: 60 }).snd('warp', { d: 560, p: 0.5 }).wait(580).boom('T', 'ghost', { s: 2, smoke: 'dark', p: 0.7 }).burst('T', 'ghost', { n: 70, sp: 46, s: 7, d: 900 }).rings('T', 'ghost', { n: 2, r: 50, w: 1.8 }).hit({ style: 'heavy', s: 1.6 })
    .close().hit({ style: 'heavy', s: 1.1 }).burst('T', 'ghost', { n: 20 }),
  // Corkscrew Crash: the whole Pokémon turns into a drill.
  'z-Steel': (f) => f.open(['#141a24', '#4a5668', '#b4c2d4'])
    .act(1600, { U: [[0.2, 0.55, 0.4], [0.35, 0.5, 0.46], [0.5, 0.48, 0.5]], T: null, sky: ['#1a2230', '#5a6880', '#d4deea'] }).spin('U', { d: 1600, turns: 12 }).tunnel('steel', { d: 1600, n: 70 }).orbit('U', 'steel', { d: 1500, n: 40, turns: 5, s: 4 }).twister('steel', { at: f.pt(0.5, 0.86), d: 1500, w: 13, h: 34, n: 60, snd: 'whoosh' }).snd('metal', { d: 500, p: 0.5 }).snd('metal', { t: 500, d: 500, p: 0.7 }).snd('metal', { t: 1000, d: 500, p: 0.9 })
    .act(2100, { U: [-0.1, 0.5, 0.36], T: [0.64, 0.5, 0.42], sky: ['#0e141e', '#46546a', '#c4d0e0'], rays: 'steel' }).streaks({ d: 1500, n: 50, e: 'steel', len: 30 }).wait(260).strike('drill', { s: 30, dist: 62, tr: 330, stay: 900, e: 'steel' }).orbit('T', 'steel', { d: 900, n: 44, turns: 5, s: 4 }).orbit('T', 'fire', { d: 900, n: 26, turns: 4, s: 3 }).shiver('T', { d: 900, a: 1.8 }).snd('metal', { d: 700, p: 0.45 }).snd('rock', { d: 700, p: 1.4 }).quake({ d: 900, a: 1 }).wait(860).boom('T', 'steel', { s: 1.7 }).slash({ a: 0, len: 110, w: 4, e: 'light', d: 500, snd: null }).hit({ style: 'heavy', s: 1.8, e: 'light' })
    .close().hit({ style: 'heavy', s: 1.1 }),
  // Inferno Overdrive: one gigantic ball of fire.
  'z-Fire': (f) => f.open(['#2a0602', '#a82a06', '#ff9a2c'])
    .act(1700, { U: [0.5, 0.82, 0.32], T: null, sky: ['#1c0402', '#7a1c04', '#ff7a1c'] }).mass('fire', { from: f.pt(0.5, 0.36), d: 1700, s0: 3, s1: 17 }).stream('fire', { from: 'Utop', to: f.pt(0.5, 0.36), d: 1400, n: 90, w: 3, helix: 3, s: 4, tr: 300 }).orbit(f.pt(0.5, 0.36), 'fire', { t: 300, d: 1300, n: 40, turns: 2, r: 2, s: 5 }).glow('U', 'fire', { d: 1500 }).quake({ t: 500, d: 1100, a: 0.7 })
    .act(2300, { U: null, T: [0.62, 0.6, 0.36], sky: ['#3a0a02', '#c03c08', '#ffc04a'], ground: [0.82, ['#8a2c0a', '#2c0a04']] }).mass('fire', { from: f.pt(-0.15, 0.1), to: 'T', d: 720, s0: 13, s1: 19, ease: Fx.easeIn }).snd('fire', { d: 900, p: 0.5 }).icon('bang', { s: 7, d: 460 }).wait(700).boom('T', 'fire', { s: 2.2, p: 0.6 }).pillar('fire', { w: 26, h: 56, n: 130, s: 7, d: 1300, p: 0.5 }).flash({ a: 0.35, d: 900, color: '#ffd090' }).rings('Tfoot', 'fire', { n: 3, form: 'ring', r: 70, d: 800, w: 1.8 }).quake({ d: 1000, a: 2.4 }).shiver('T', { d: 1200, a: 1.6 }).hit({ style: 'heavy', s: 1.6, snd: null })
    .close().aura('T', 'fire', { d: 380, n: 30 }).hit({ style: 'heavy', s: 1.1 }),
  // Hydro Vortex: drowned in a whirlpool.
  'z-Water': (f) => f.open(['#02143c', '#0c5ab0', '#7ad0ff'])
    .act(1000, { U: [0.2, 0.42, 0.4], T: [0.74, 0.5, 0.36], sky: ['#3a8ad8', '#a8dcff', '#e8faff'], ground: [0.8, ['#3f9ff5', '#0c3c8a']] }).wall('water', { h: 62, d: 1300, p: 0.6 }).lift('T', { h: 8, d: 700, spin: 14 })
    .act(2700, { U: [[-0.1, 0.8, 0.26], [-0.1, 0.8, 0.26], [0.2, 0.3, 0.32, -10], [0.5, 0.5, 0.34, 30], [1.1, 0.3, 0.3, 10]], T: [[0.5, 0.5, 0.36], [0.46, 0.44, 0.34, 200], [0.54, 0.5, 0.34, 420], [0.47, 0.46, 0.34, 640], [0.5, 0.5, 0.34, 860]], sky: ['#0a5ab8', '#0a3a8a', '#03103c'] }).twister('water', { at: f.pt(0.5, 1), w: 27, h: 48, d: 2600, n: 220, bands: 12, s: 4 }).field('bubble', { n: 70, vx: 0, vy: -40, s: 4, d: 2300 }).snd('water', { d: 2500, p: 0.5 }).snd('bubble', { d: 2400, p: 0.7 }).wait(1900).slash({ at: f.pt(0.5, 0.5), a: -14, len: 100, w: 4, e: 'water', d: 460 }).hit({ style: 'heavy', s: 1.5, at: f.pt(0.5, 0.5) })
    .act(1100, { U: null, T: [0.5, 0.5, 0.38], sky: ['#1c6ac8', '#5ab4f8', '#d8f4ff'] }).pillar('water', { at: f.pt(0.5, 1), w: 26, h: 54, n: 130, s: 7, d: 1000, p: 0.6 }).boom('T', 'water', { s: 1.8, smoke: 'steam' }).lift('T', { h: 12, d: 900 }).hit({ style: 'heavy', s: 1.5 })
    .close().burst('T', 'water', { n: 40, sp: 28 }).hit({ style: 'heavy', s: 1.1 }),
  // Bloom Doom: a meadow bursts into bloom around the foe, then goes off.
  'z-Grass': (f) => f.open(['#0a2a0c', '#2a8a30', '#c8f078'])
    .act(2500, { U: [0.2, 0.62, 0.38], T: [0.7, 0.56, 0.38], sky: ['#5ab8f0', '#c8f0ff', '#f8ffe0'], ground: [0.66, ['#8ad85a', '#2c7a2c']] }).garden('grass', { d: 2500, n: 90 }).snd('chime', { p: 0.7 }).snd('heal', { t: 200 }).snd('chime', { t: 420, p: 1 }).rings('Ufoot', 'lime', { n: 4, form: 'ring', r: 80, d: 1000, gap: 160 }).glow('U', 'lime', { d: 1200 }).field('petal', { n: 60, vx: 12, vy: -14, d: 2200, s: 3 }).wait(1100).coil('grass', { n: 4, d: 1300, w: 1.4 }).core('Tfoot', 'lime', { d: 1250, s: 14, grow: true, back: true }).snd('charge', { d: 1100 }).shiver('T', { d: 1200, a: 0.8 })
    .act(1700, { U: null, T: [0.5, 0.52, 0.38], sky: ['#1c6a24', '#7ad04a', '#f8ffc8'], rays: 'lime' }).beam('lime', { from: f.pt(0.5, 1.1), to: f.pt(0.5, -0.1), w: 22, d: 1400, style: 'plain', snd: 'beam', p: 0.7 }).boom('T', 'lime', { s: 2, smoke: null, p: 0.8 }).burst('T', 'petal', { n: 90, sp: 48, s: 5, d: 1400 }).burst('T', 'grass', { n: 50, sp: 40, s: 5, d: 1200 }).lift('T', { h: 12, d: 1300 }).hit({ style: 'heavy', s: 1.5 })
    .close().burst('T', 'petal', { n: 26 }).hit({ style: 'heavy', s: 1.1 }),
  // Gigavolt Havoc: a spear of lightning.
  'z-Electric': (f) => f.open(['#1c1602', '#a88208', '#fff06a'])
    .act(1700, { U: [0.42, 0.68, 0.42], T: null, sky: ['#0e0c22', '#3a3460', '#c8a830'] }).sky('clouds', { d: 1700 }).bolt(f.pt(0.42, -0.1), 'U', { t: 150, n: 4, gap: 280, d: 460, w: 1.6, spread: 5, snd: 'thunder' }).aura('U', 'elec', { d: 1400, n: 60, s: 4 }).wait(480).spear('elec', { from: 'Utop', to: f.pt(1.2, 0.2), hold: true, d: 1180, len: 46, w: 3 }).snd('zap', { d: 1100, p: 0.7 }).quake({ d: 1000, a: 0.6 })
    .act(2200, { U: null, T: [0.68, 0.55, 0.4], sky: ['#0c0a20', '#4a4478', '#e8c840'], ground: [0.84, ['#4a4420', '#16120a']] }).streaks({ d: 560, a: 10, e: 'elec', n: 44, len: 30 }).spear('elec', { from: f.pt(-0.2, 0.3), to: 'T', d: 440, len: 54, w: 4 }).snd('whoosh', { d: 420, p: 0.8 }).wait(430).boom('T', 'elec', { s: 2, p: 0.8 }).bolt('sky', 'Tfoot', { n: 5, gap: 150, d: 560, w: 2.4, spread: 9, fork: 4, snd: 'thunder' }).orbit('T', 'elec', { d: 1200, n: 44, turns: 3, s: 4 }).shiver('T', { d: 1400, a: 2 }).rings('Tfoot', 'elec', { n: 3, form: 'ring', r: 60, d: 700 }).hit({ style: 'heavy', s: 1.7 })
    .close().bolt('Ttop', 'Tfoot', { n: 2, d: 330, spread: 5 }).hit({ style: 'heavy', s: 1.1 }),
  // Shattered Psyche: thrown from wall to wall until the world breaks.
  'z-Psychic': (f) => f.open(['#220430', '#8a1c8a', '#ff8ae0'])
    .act(2700, { U: null, T: [[0.5, 0.5, 0.36], [0.9, 0.3, 0.32, 60], [0.12, 0.6, 0.34, -80], [0.84, 0.74, 0.34, 90], [0.3, 0.2, 0.32, -60], [0.5, 0.5, 0.42, 0]], sky: ['#1a0430', '#6a1c9a', '#e85ac8'], rays: 'psy' }).snd('psy', { d: 2400, p: 0.7 }).glass('psy', { d: 2700, cracks: 0.78 }).shade('#ff5ac8', { d: 2500, a: 0.12, front: true }).hit({ t: 540, at: f.pt(0.94, 0.3), s: 1.2 }).rings(f.pt(0.94, 0.3), 'psy', { t: 540, n: 2, form: 'hex', r: 18 }).hit({ t: 1080, at: f.pt(0.06, 0.6), s: 1.3, p: 0.9 }).rings(f.pt(0.06, 0.6), 'psy', { t: 1080, n: 2, form: 'hex', r: 18 }).hit({ t: 1620, at: f.pt(0.9, 0.78), s: 1.4, p: 0.8 }).rings(f.pt(0.9, 0.78), 'psy', { t: 1620, n: 2, form: 'hex', r: 20 }).hit({ t: 2160, at: f.pt(0.26, 0.14), s: 1.4, p: 0.75 }).rings(f.pt(0.26, 0.14), 'psy', { t: 2160, n: 2, form: 'hex', r: 20 }).snd('ice', { t: 2160, p: 0.7 })
    .act(1400, { U: null, T: [0.5, 0.5, 0.42], sky: ['#0c0218', '#3a0c60', '#a83ab8'] }).snd('shatter', { p: 0.6 }).snd('shatter', { t: 90, p: 0.9 }).boom('T', 'psy', { s: 1.9, smoke: null }).burst('T', 'light', { n: 90, k: 'shard', sp: 60, s: 8, d: 1300 }).burst('T', 'psy', { n: 60, k: 'shard', sp: 46, s: 7, d: 1300 }).rings('T', 'psy', { n: 3, form: 'hex', r: 60, d: 800 }).hit({ style: 'heavy', s: 1.7 })
    .close().burst('T', 'psy', { n: 20, k: 'shard' }).hit({ style: 'heavy', s: 1.1 }),
  // Subzero Slammer: frozen inside a pillar of ice.
  'z-Ice': (f) => f.open(['#04203c', '#2a86c0', '#d8f6ff'])
    .act(1500, { U: [0.2, 0.6, 0.42], T: [0.74, 0.5, 0.36], sky: ['#0a2a4a', '#4aa0d0', '#e0f8ff'], ground: [0.82, ['#d8f2ff', '#7ab8dc']] }).field('snow', { n: 90, vx: 50, vy: 20, d: 1300, s: 3, snd: 'wind' }).beam('ice', { d: 1300, w: 6, style: 'pulse', p: 1.4 }).wait(240).spikes('ice', { n: 9, h: 16, w: 7, spread: 15, d: 1200 }).puff('T', { d: 1200, b: 1.3, glow: '#8adcff' }).lift('T', { h: 5, d: 1100, drop: 0.95 })
    .act(2600, { U: null, T: [0.5, 0.45, 0.36], sky: ['#06182e', '#2c78ac', '#c0ecff'], ground: [0.88, ['#d8f2ff', '#6aa8d0']] }).spikes('ice', { at: f.pt(0.5, 1.02), n: 15, h: 62, w: 17, spread: 27, lean: 0.16, gap: 24, d: 1500, p: 0.6 }).spikes('ice', { at: f.pt(0.5, 1.04), n: 9, h: 30, w: 12, spread: 36, lean: 0.5, gap: 20, d: 1500, snd: null }).puff('T', { d: 1700, b: 1.5, glow: '#ffffff' }).snd('ice', { p: 0.5 }).snd('ice', { t: 300, p: 0.8 }).field('snow', { n: 50, vx: 5, vy: 14, d: 1500, s: 3 }).wait(1180).slash({ a: -60, len: 90, w: 2, e: 'light', d: 420 }).slash({ t: 90, a: 40, len: 90, w: 2, e: 'light', d: 420 }).wait(300).snd('shatter', { p: 0.6 }).snd('shatter', { t: 80, p: 0.9 }).burst('T', 'ice', { n: 110, sp: 54, s: 8, d: 1100, r: 12 }).boom('T', 'ice', { s: 1.7, smoke: 'snow' }).hit({ style: 'heavy', s: 1.7 })
    .close().burst('T', 'ice', { n: 26 }).hit({ style: 'heavy', s: 1.1 }),
  // Devastating Drake: a dragon of light comes down from the sky.
  'z-Dragon': (f) => f.open(['#0c0438', '#3a2ab8', '#a89aff'])
    .act(1700, { U: [0.24, 0.72, 0.38], T: null, sky: ['#04021c', '#1c1470', '#6a5ae0'], stars: 40 }).aura('U', 'dragon', { d: 1400, n: 70, s: 5, sp: 28 }).glow('U', 'dragon', { d: 1500 }).serpent('dragon', [[0.24, 0.7], [0.45, 0.5], [0.8, 0.6], [0.72, 0.2], [0.35, 0.25], [0.6, -0.3]], { t: 200, d: 1500, s: 8 }).quake({ t: 200, d: 1200, a: 0.6 })
    .act(2300, { U: null, T: [0.62, 0.64, 0.36], sky: ['#04021c', '#2a1c90', '#8a7af0'], stars: 40, ground: [0.84, ['#3a2c88', '#0e0838']] }).icon('bang', { s: 7, d: 520 }).serpent('dragon', [[-0.2, -0.3], [0.1, 0.1], [0.2, 0.5], [0.45, 0.3], [0.62, 0.66]], { d: 960, s: 13, n: 34 }).wait(900).boom('T', 'dragon', { s: 2.1, p: 0.7 }).pillar('dragon', { w: 22, h: 54, n: 110, s: 6, d: 1100 }).rings('Tfoot', 'dragon', { n: 3, form: 'ring', r: 64, d: 760, w: 1.6 }).shiver('T', { d: 1000, a: 1.6 }).quake({ d: 900, a: 2.2 }).hit({ style: 'heavy', s: 1.7 })
    .close().hit({ style: 'heavy', s: 1.1 }),
  // Black Hole Eclipse: nothing gets away.
  'z-Dark': (f) => f.open(['#040008', '#1c0c30', '#5a3480'])
    .act(2900, { U: null, T: [[0.82, 0.74, 0.4], [0.84, 0.66, 0.38, 20], [0.5, 0.86, 0.3, 160], [0.24, 0.42, 0.22, 340], [0.5, 0.2, 0.14, 560], [0.6, 0.44, 0.07, 760], [0.5, 0.45, 0.01, 1000]], sky: ['#020004', '#120624', '#2c1450'], stars: 60 }).hole({ d: 2900, s: 13, at: f.pt(0.5, 0.45) }).parts(Array.from({ length: 80 }, () => { const a = Fx.rnd(6.28), R = Fx.rnd(40, 70) * f.u, p = f.pt(0.5, 0.45), v = Fx.rnd(2, 4); return { t: Fx.rnd(2200), d: 760, path: (q) => { const m = R * (1 - q * q); return [p.x + Math.cos(a + q * v) * m, p.y + Math.sin(a + q * v) * m * 0.7]; }, s0: 4 * f.u, s1: 0.6 * f.u, r: a, img: Fx.bit(Math.random() < 0.5 ? 'dark' : 'rock') }; })).streaks({ d: 2600, e: 'dark', n: 18 }).quake({ d: 2500, a: 0.7 })
    .act(1500, { U: null, T: [0.5, 0.48, 0.38], sky: ['#0a0214', '#3a1c60', '#9a6ad8'] }).rings('T', 'dark', { n: 4, r: 2, r0: 50, d: 420, gap: 50, w: 1.6 }).wait(360).boom('T', 'dark', { s: 2.2, p: 0.55, smoke: 'dark' }).burst('T', 'psy', { n: 60, sp: 50, s: 5, d: 900 }).rings('T', 'psy', { n: 3, r: 60, d: 760, w: 1.8 }).quake({ d: 900, a: 2.8 }).hit({ style: 'heavy', s: 1.8 })
    .close().burst('T', 'dark', { n: 26 }).hit({ style: 'heavy', s: 1.1 }),
  // Twinkle Tackle: a sweet, sparkling little world, and a very hard hit.
  'z-Fairy': (f) => f.open(['#7a2a6a', '#ff93cf', '#fff0fa'])
    .act(2300, { U: [[0.12, 0.62, 0.34], [0.22, 0.4, 0.34, -8], [0.32, 0.62, 0.34, 8], [0.42, 0.42, 0.36, -8]], T: [[0.74, 0.56, 0.38], [0.74, 0.52, 0.38, 6], [0.74, 0.56, 0.38, -6], [0.74, 0.52, 0.38, 6]], sky: ['#b89aff', '#ffb8e4', '#fff4c8'], ground: [0.8, ['#ffd3ef', '#ff93cf']] }).snd('song', { d: 1900, p: 1.4 }).field('rainbow', { k: 'star', n: 70, vx: 6, vy: 26, s: 4, d: 2000 }).garden('fairy', { d: 2300, n: 30, y0: 0.82, k: 'star' }).orbit('T', 'light', { t: 300, d: 1800, n: 16, k: 'star', turns: 3, s: 4 }).orbit('U', 'love', { d: 2000, n: 10, k: 'heart', turns: 2, s: 4 }).glow('T', 'fairy', { t: 300, d: 1700 }).snd('chime', { t: 300 }).snd('chime', { t: 900, p: 1.2 }).snd('chime', { t: 1500, p: 1.4 })
    .act(1900, { U: [-0.15, -0.1, 0.38], T: [0.6, 0.56, 0.4], sky: ['#ff8ad0', '#ffc8ec', '#fffbe0'], rays: 'light' }).streaks({ d: 900, a: 24, e: 'rainbow', n: 50, len: 30, w: 0.6 }).wait(260).dash({ d: 330, wind: 0, reach: 1, stay: 700, trail: 'rainbow', spin: 720 }).boom('T', 'fairy', { s: 1.9, smoke: null }).burst('T', 'rainbow', { n: 90, k: 'star', sp: 52, s: 6, d: 1200 }).rings('T', 'light', { n: 3, form: 'star', r: 60, d: 800, w: 1.4 }).motion('T', 0, 1000, (k) => ({ x: f.U.dir * 30 * k, y: -34 * k, r: 700 * k, s: 1 - 0.7 * k })).hit({ style: 'heavy', s: 1.8, e: 'light' })
    .close().burst('T', 'rainbow', { n: 24, k: 'star' }).hit({ style: 'heavy', s: 1.1 }),

  // ---------- Only one Pokémon can use these ----------
  // Catastropika: Pikachu falls from the sky wrapped in lightning.
  'z-pikaniumz': (f) => f.open(['#2a2004', '#e0a808', '#fff8a0'])
    .act(1400, { U: [[0.5, 1.1, 0.3], [0.5, 0.5, 0.42, 180], [0.5, 0.36, 0.46, 360]], T: null, sky: ['#0a1a5c', '#3a6ad0', '#ffe27a'] }).sky('clouds', { d: 1400 }).streaks({ d: 900, a: 90, e: 'elec', n: 34 }).snd('whoosh', { d: 700, p: 1.3 }).wait(800).bolt('sky', 'U', { n: 3, gap: 130, d: 440, w: 2, spread: 10, snd: 'thunder' }).core('U', 'elec', { d: 600, s: 16, grow: true, back: true })
    .act(1300, { U: [[0.2, -0.1, 0.3, 40], [0.44, 0.38, 0.52, 45], [0.5, 0.48, 0.6, 45]], T: null, sky: ['#1c2a80', '#5a8ae8', '#fff0a0'] }).tunnel('elec', { d: 1300, n: 80 }).aura('U', 'elec', { d: 1100, n: 90, s: 6, sp: 30 }).mass('elec', { from: f.pt(0.5, 0.48), d: 1300, s0: 13, s1: 20 }).snd('zap', { d: 1100, p: 0.8 }).snd('roar', { d: 700, p: 1.8, v: 0.5 }).shiver('U', { d: 1100, a: 0.7 })
    .act(1900, { U: [-0.1, -0.2, 0.34], T: [0.62, 0.62, 0.36], sky: ['#141038', '#5a5090', '#ffd850'], ground: [0.84, ['#6a5c28', '#1c180a']] }).wait(160).dash({ d: 260, wind: 0, reach: 1, stay: 800, trail: 'elec', spin: 360 }).boom('T', 'elec', { s: 2.1, p: 0.7 }).bolt(f.pt(0.62, -0.1), 'Tfoot', { n: 4, gap: 160, d: 560, w: 2.6, spread: 12, snd: 'thunder' }).pillar('elec', { w: 20, h: 54, n: 90, s: 5, d: 1100 }).shiver('T', { d: 1300, a: 2 }).rings('Tfoot', 'elec', { n: 4, form: 'ring', r: 70, d: 760 }).hit({ style: 'heavy', s: 1.8 })
    .close().bolt('Ttop', 'Tfoot', { n: 2, d: 330, spread: 6 }).hit({ style: 'heavy', s: 1.1 }),
  // Pulverizing Pancake: Snorlax gets serious, runs, jumps, and lands.
  'z-snorliumz': (f) => f.open(['#0e2430', '#2c6a80', '#c8e8d8'])
    .act(1500, { U: [[-0.2, 0.58, 0.5], [0.2, 0.52, 0.5, -6], [0.45, 0.58, 0.52, 6], [0.72, 0.5, 0.54, -6]], T: null, sky: ['#6ac0f0', '#c8ecff', '#fff8dc'], ground: [0.82, ['#a8d070', '#4a8a3a']] }).streaks({ d: 1500, n: 26 }).snd('thud', { p: 0.6 }).snd('thud', { t: 330, p: 0.6 }).snd('thud', { t: 660, p: 0.6 }).snd('thud', { t: 990, p: 0.6 }).quake({ d: 420, a: 1.3 }).quake({ t: 420, d: 420, a: 1.4 }).quake({ t: 840, d: 500, a: 1.6 }).field('dust', { n: 40, vx: -50, vy: -8, d: 1300, s: 6 })
    .act(1100, { U: [[0.4, 0.9, 0.5], [0.5, 0.3, 0.56, 10], [0.54, 0.24, 0.6, 0]], T: null, sky: ['#2a6ac0', '#8ad0ff', '#f0fbff'] }).sky('sun', { d: 1100, x: 0.5, s: 17 }).streaks({ d: 700, a: -90, n: 34 }).snd('whoosh', { d: 800, p: 0.6 }).wait(560).puff('U', { d: 520, sx: 1.18, sy: 0.92 })
    .act(2100, { U: [[0.5, -1, 0.7], [0.5, -0.8, 0.7], [0.5, 0.56, 0.7], [0.5, 0.6, 0.7], [0.5, 0.6, 0.7], [0.5, 0.6, 0.7]], T: [0.5, 0.8, 0.28], sky: ['#6ac0f0', '#d8f2ff', '#fff8dc'], ground: [0.86, ['#a8d070', '#3e7a30']] }).add(0, 860, (c, k) => { c.fillStyle = '#10200c'; c.globalAlpha = 0.6 * k; c.beginPath(); c.ellipse(f.w / 2, f.h * 0.94, 32 * f.u * k, 5 * f.u * k, 0, 0, Fx.TAU); c.fill(); }, true).icon('bang', { s: 8, d: 620, e: 'red' }).shiver('T', { d: 700, a: 0.8 }).wait(780).snd('boom', { p: 0.4 }).snd('thud', { p: 0.4 }).quake({ d: 1100, a: 4 }).puff('U', { d: 420, sy: 0.72, sx: 1.2 }).puff('T', { d: 1300, sy: 0.12, sx: 1.6 }).crack('ground', { d: 1200, all: true, w: 3, fork: 9 }).rings('Tfoot', 'dust', { n: 3, form: 'ring', r: 76, d: 800, w: 2 }).burst('Tfoot', 'dust', { n: 80, sp: 54, s: 8, d: 1200, a: -90, arc: 200 }).burst('Tfoot', 'rock', { n: 30, sp: 50, s: 6, a: -90, arc: 170, d: 1000 }).hit({ style: 'heavy', s: 1.9, snd: null })
    .close().puff('T', { d: 520, sy: 0.4, sx: 1.4 }).hit({ style: 'heavy', s: 1.1 }),
  // Extreme Evoboost: the power of Eevee's eight evolutions comes together.
  'z-eeviumz': (f) => {
    const all = [['water', 'drop'], ['elec', 'bolt'], ['fire', 'sword'], ['psy', 'gem'], ['night', 'moon'], ['grass', 'leaf'], ['ice', 'ice'], ['fairy', 'heart']], spot = (i, R) => { const a = (i / 8) * 6.283 - 1.571; return f.pt(0.5 + Math.cos(a) * R * 0.62 * Math.min(1.1, f.h / f.w * 1.55), 0.5 + Math.sin(a) * R); };
    f.open(['#3a2410', '#b88a4a', '#fff0c8']).act(2600, { U: [0.5, 0.5, 0.36], T: null, sky: ['#0c0a2c', '#3a2c7a', '#a87ad8'], stars: 50 }).snd('song', { d: 2200, p: 0.9 });
    all.forEach(([e, k], i) => f.icon(k, { at: spot(i, 0.38), t: 120 + i * 190, s: 9, e, d: 2380 - i * 190, move: 'beat' }).core(spot(i, 0.38), e, { t: 120 + i * 190, d: 2380 - i * 190, s: 5, back: true }).burst(spot(i, 0.38), e, { t: 120 + i * 190, n: 14, sp: 16 }).snd('chime', { t: 120 + i * 190, p: 0.7 + i * 0.1, v: 0.7 }));
    f.rings('U', 'rainbow', { t: 1700, n: 3, r: 24, inward: true, gap: 160 }).act(1900, { U: [[0.5, 0.52, 0.36], [0.5, 0.48, 0.5], [0.5, 0.46, 0.56]], T: null, sky: ['#2a1c60', '#a86ad8', '#fff0c8'], rays: 'light' });
    all.forEach(([e], i) => f.stream(e, { from: spot(i, 0.42), to: 'U', t: i * 40, d: 620, n: 22, w: 2, helix: 2, tr: 380, snd: i % 4 ? null : 'whoosh' }));
    f.wait(720).glow('U', 'light', { d: 1100, b: 1.7 }).core('U', 'light', { d: 1000, s: 17, back: true }).rings('U', 'rainbow', { n: 5, r: 58, d: 800, gap: 90, w: 1.3 }).burst('U', 'rainbow', { n: 90, sp: 50, s: 5, d: 1100 }).snd('buff', { p: 0.7 }).snd('buff', { t: 200, p: 1 }).snd('buff', { t: 400, p: 1.3 }).snd('boom', { p: 1.4, v: 0.6 });
    return f.close().aura('U', 'rainbow', { d: 460, n: 40, s: 4 });
  },
  // Genesis Supernova: Mew gathers a star of mind power and drops it.
  'z-mewniumz': (f) => f.open(['#1c0438', '#a83ac0', '#ffc8f4'])
    .act(1900, { U: [[0.5, 0.86, 0.26], [0.5, 0.82, 0.26], [0.5, 0.86, 0.26]], T: null, sky: ['#04010e', '#1c0a4a', '#7a2ca8'], stars: 90 }).mass('psy', { from: f.pt(0.5, 0.36), d: 1900, s0: 2, s1: 22 }).orbit(f.pt(0.5, 0.36), 'psy', { t: 200, d: 1600, n: 50, turns: 2, r: 2.2, s: 4 }).orbit(f.pt(0.5, 0.36), 'light', { t: 200, d: 1600, n: 30, turns: -2, r: 1.8, s: 3 }).snd('psy', { d: 1700, p: 0.5 }).snd('charge', { d: 1700, p: 0.5 }).quake({ t: 600, d: 1200, a: 0.8 })
    .act(2500, { U: null, T: [0.5, 0.78, 0.28], sky: ['#0a0220', '#3a1270', '#c04ad0'], stars: 60, ground: [0.86, ['#5a2090', '#14042c']] }).mass('psy', { from: f.pt(0.5, -0.5), to: 'T', d: 980, s0: 21, s1: 26, ease: Fx.easeIn }).snd('warp', { d: 940, p: 0.4 }).shiver('T', { d: 900, a: 0.7 }).wait(960).boom('T', 'psy', { s: 2.4, smoke: null, p: 0.5 }).flash({ a: 0.4, d: 1000, color: '#ffc8f4' }).rings('T', 'psy', { n: 4, r: 72, d: 900, gap: 120, w: 1.8 }).rings('Tfoot', 'psy', { n: 4, form: 'ring', r: 84, d: 1000, gap: 120, w: 1.8 }).burst('T', 'rainbow', { n: 80, k: 'star', sp: 56, s: 5, d: 1200 }).pillar('psy', { w: 24, h: 60, n: 110, s: 5, d: 1200 }).quake({ d: 1100, a: 2.6 }).hit({ style: 'heavy', s: 1.7, snd: null })
    .close().rings('Tfoot', 'psy', { n: 3, form: 'ring', r: 50, d: 460, gap: 60 }).hit({ style: 'heavy', s: 1.1 }),
};
