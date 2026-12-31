// The tools that move animations are built from. Each one adds layers to a Show at its clock (f.c).
//
// Tools that travel (dash, orb, shots, fall, strike, jaws, wall, gather, whip) move the clock on to the moment they
// arrive, so whatever comes next happens on contact. The others leave the clock alone; use wait().
//
// Common words: e = element (art.js), k = a shape (art.js), n = how many, s = size, d = how long (ms), t = later than
// the clock by this many ms, a = angle in degrees or strength, w = width, p = pitch of the sound, back = behind the
// Pokémon. Sizes are in units (stage.js). Places: 'T' target, 'U' user, with 'top', 'foot' or 'mouth' after it
// ('Tfoot'); 'mid' middle of the scene; 'sky' above the target; or { x, y } in pixels.

Object.assign(Fx.Show.prototype, (() => {
  const { TAU, rnd, pick, clamp, lerp, smooth, easeOut, easeIn, swell, el, bit, dot, shape, alpha } = Fx;
  const RAD = Math.PI / 180;

  // Draws picture `img` centered at x, y with size s, turned by r (radians).
  function put(c, D, img, x, y, s, r = 0, stretch = 1) {
    const co = Math.cos(r) * D * s, si = Math.sin(r) * D * s;
    c.setTransform(co * stretch, si * stretch, -si, co, D * x, D * y);
    c.drawImage(img, -0.5, -0.5, 1, 1);
  }

  return {
    at(p) {
      if (typeof p !== 'string') return p;
      if (p === 'mid') return { x: this.w / 2, y: this.h * 0.45 };
      if (p === 'sky') return { x: this.T.x, y: -6 * this.u };
      const a = p[0] === 'T' ? this.T : this.U, part = p.slice(1);
      return part === 'mouth' ? a.mouth : part === 'top' ? { x: a.x, y: a.top } : part === 'foot' ? { x: a.x, y: a.foot } : { x: a.x, y: a.y };
    },
    size(p) { return typeof p === 'string' && p !== 'mid' && p !== 'sky' ? (p[0] === 'T' ? this.T : this.U).r : 9 * this.u; },
    note(name, args) { this.log.push(name + JSON.stringify(args)); },

    // ---------- Particles ----------
    // Each: { t, d, x, y, vx, vy, g, drag, s0, s1, r, vr, a, img (picture or list), path(q) → [x, y] }
    parts(list, { add = false, back = false } = {}) {
      if (!list.length) return this;
      const D = this.st.D, t0 = Math.min(...list.map((p) => p.t)), end = Math.max(...list.map((p) => p.t + p.d));
      return this.add(t0, end - t0, (c, k, ms) => {
        if (add) c.globalCompositeOperation = 'lighter';
        for (const p of list) {
          const q = (ms + t0 - p.t) / p.d;
          if (q < 0 || q >= 1) continue;
          const s = (q * p.d) / 1000;
          let x, y;
          if (p.path) [x, y] = p.path(q);
          else { const e = p.drag ? (1 - Math.exp(-p.drag * s)) / p.drag : s; x = p.x + p.vx * e; y = p.y + p.vy * e + 0.5 * (p.g || 0) * s * s; }
          c.globalAlpha = (p.a ?? 1) * Math.min(1, q * (p.fi || 9)) * Math.min(1, (1 - q) * (p.fo || 2.5));
          const img = Array.isArray(p.img) ? p.img[Math.min(p.img.length - 1, Math.floor(q * p.img.length))] : p.img;
          put(c, D, img, x, y, lerp(p.s0, p.s1, q), (p.r || 0) + (p.vr || 0) * s, p.st || 1);
        }
      }, back);
    },
    // Things fly out from a place.
    burst(at, e, o = {}) {
      this.note('burst', [at, e, o]);
      const L = el(e), { t = 0, n = 26, sp = 26, d = 650, s = 3, g = L.g, k, a = 0, arc = 360, drag = 2.4, r = 0, back, grow = 0.5 } = o, p = this.at(at), u = this.u;
      const list = Array.from({ length: n }, () => {
        const dir = (a + rnd(-arc / 2, arc / 2)) * RAD, v = sp * u * rnd(0.35, 1.15), sz = s * u * L.size * rnd(0.8, 1.7);
        return { t: t + rnd(60), d: d * rnd(0.65, 1.1), x: p.x + rnd(-r, r) * u, y: p.y + rnd(-r, r) * u, vx: Math.cos(dir) * v, vy: Math.sin(dir) * v, g: g * u, drag, s0: sz, s1: sz * grow, r: L.aim ? dir : rnd(TAU), vr: L.spin ? rnd(-7, 7) : rnd(-1, 1), img: bit(L, k) };
      });
      return this.parts(list, { add: L.add && !k, back });
    },
    // Rises around a Pokémon's body: flames, light, bubbles.
    aura(who, e, o = {}) {
      this.note('aura', [who, e, o]);
      const L = el(e), { t = 0, n = 34, d = 800, s = 3, sp = 16, k, w = 1, back } = o, A = who === 'T' ? this.T : this.U, u = this.u;
      const list = Array.from({ length: n }, () => ({ t: t + rnd(d * 0.7), d: rnd(350, 620), x: A.x + rnd(-1, 1) * A.r * w, y: A.y + rnd(-0.3, 1.05) * A.r, vx: rnd(-2, 2) * u, vy: -sp * u * rnd(0.5, 1.2), g: 0, s0: s * u * L.size * rnd(1, 1.8), s1: s * u * 0.5, r: L.lick ? rnd(-0.25, 0.25) : rnd(TAU), vr: L.spin ? rnd(-4, 4) : 0, img: bit(L, k) }));
      return this.parts(list, { add: L.add && !k, back });
    },
    up(at, k, o = {}) { return this.drift(at, k, { vy: -11, ...o }, 'up'); },
    down(at, k, o = {}) { return this.drift(at, k, { vy: 11, from: -1, ...o }, 'down'); },
    // Shapes that float up or down beside a Pokémon.
    drift(at, k, o, name) {
      this.note(name, [at, k, o]);
      const { t = 0, n = 6, d = 900, s = 4, e = this.el, vy, from = 0.4, sway = 1.4, r = 0, gap = 90, w = 1 } = o, p = this.at(at), R = this.size(at) * w, u = this.u;
      return this.parts(Array.from({ length: n }, (_, i) => {
        const x0 = p.x + ((i + 0.5) / n - 0.5) * 2 * R + rnd(-1, 1) * u, y0 = p.y + from * R + rnd(-2, 2) * u, ph = rnd(TAU);
        return { t: t + ((i * 3) % n) * gap, d: d * rnd(0.85, 1.1), path: (q) => [x0 + Math.sin(ph + q * 5) * sway * u, y0 + vy * u * q * (d / 700)], s0: s * u * 0.9, s1: s * u * 1.3, r, fo: 2, img: bit(e, k) };
      }), {});
    },
    // Bits circle around a Pokémon. rise: they climb like a whirl.
    orbit(at, e, o = {}) {
      this.note('orbit', [at, e, o]);
      const L = el(e), { t = 0, n = 26, d = 1000, turns = 2, r = 1.15, s = 3, k, rise = 0, flat = 0.34, shrink = 1 } = o, p = this.at(at), R = this.size(at) * r, u = this.u;
      const make = (front) => Array.from({ length: n }, (_, i) => {
        const a0 = (i / n) * TAU, h = rise ? rnd(-0.4, 1) : rnd(-0.12, 0.12);
        return { t: t + rnd(d * 0.25), d: d * 0.75, a: 1, path: (q) => { const a = a0 + q * turns * TAU, m = lerp(1, shrink, q) * R, show = (Math.sin(a) > 0) === front; return show ? [p.x + Math.cos(a) * m, p.y + Math.sin(a) * m * flat + (h - q * rise) * R] : [-999, -999]; }, s0: s * u * L.size * rnd(1, 1.6), s1: s * u * L.size, r: rnd(TAU), vr: L.spin ? 6 : 0, img: bit(L, k) };
      });
      return this.parts(make(true), { add: L.add && !k }).parts(make(false), { add: L.add && !k, back: true });
    },
    // Light or bits are drawn in to one point. Moves the clock on.
    gather(e, o = {}) {
      this.note('gather', [e, o]);
      const L = el(e), { t = 0, at = 'U', n = 26, d = 520, r = 16, s = 2.4, k, ball = 0, p: pitch = 1, snd = 'charge' } = o, p = this.at(at), u = this.u;
      this.parts(Array.from({ length: n }, () => { const a = rnd(TAU), R = r * u * rnd(0.7, 1.2), w = rnd(0.5, 1.2); return { t: t + rnd(d * 0.6), d: d * 0.5, path: (q) => { const m = R * (1 - easeIn(q)); return [p.x + Math.cos(a + q * w) * m, p.y + Math.sin(a + q * w) * m]; }, s0: s * u * L.size, s1: s * u * 0.5, r: a, img: bit(L, k) }; }), { add: L.add && !k });
      if (ball) this.core(p, e, { t, d: d * 1.1, s: ball, grow: true });
      if (snd) this.snd(snd, { t, d, p: pitch, v: 0.7 });
      return this.wait(t + d);
    },
    // A ball of energy that stays in place.
    core(at, e, { t = 0, d = 500, s = 6, grow = false, back = false } = {}) {
      const p = this.at(at), L = el(e), u = this.u, D = this.st.D, imgs = [dot('glow', L.pal[2]), dot('glow', L.pal[1]), dot('glow', '#ffffff')];
      return this.add(t, d, (c, k, ms) => {
        const m = (grow ? easeOut(clamp(k * 1.15)) : swell(k, 0.2, 0.3)) * (1 + 0.06 * Math.sin(ms / 55)) * s * u;
        c.globalCompositeOperation = 'lighter'; c.globalAlpha = grow ? clamp((1 - k) * 8) : 1;
        put(c, D, imgs[0], p.x, p.y, m * 2.6); put(c, D, imgs[1], p.x, p.y, m * 1.7); put(c, D, imgs[2], p.x, p.y, m * 0.95);
      }, back);
    },

    // ---------- From the user to the target ----------
    // A steady flow: flames, water, wind, powder. wave: snakes; helix: turns around its middle; arc: height of a bow.
    stream(e, o = {}) {
      this.note('stream', [e, o]);
      const L = el(e), { t = 0, d = 800, n = 80, s = 3, w = 5, w0 = 0.8, tr = 380, from = 'Umouth', to = 'T', wave = 0, helix = 0, arc = 0, over = 0.1, k, p: pitch = 1, snd = L.snd, grow = 1.7 } = o, A = this.at(from), B = this.at(to), u = this.u;
      const dx = B.x - A.x, dy = B.y - A.y, len = Math.hypot(dx, dy), nx = -dy / len, ny = dx / len, ang = Math.atan2(dy, dx);
      // Flames and water pour out as one body, with the loose bits around it.
      const flow = !k && !helix && w <= 11 && L.flow, N = flow ? Math.round(n * 1.5) : n;
      if (flow) this.add(t, d + tr, (c, _, ms) => {
        const x1 = clamp(ms / tr), x0 = clamp((ms - d) / tr);
        if (x1 <= x0) return;
        const mid = (m) => [A.x + dx * m + nx * wave * Math.sin(m * 6 + ms / 90) * u, A.y + dy * m + ny * wave * Math.sin(m * 6 + ms / 90) * u - Math.sin(m * Math.PI) * arc * u];
        const half = (m, z) => (lerp(w0, w * 0.62, m) + 0.7 + 0.5 * Math.sin(m * 17 - ms / 34) + 0.35 * Math.sin(m * 31 - ms / 21)) * z * u * Math.min(1, (x1 - m) * 7 + 0.25, (m - x0) * 9 + 0.15);
        if (L.add) c.globalCompositeOperation = 'lighter';
        for (const [z, i, a] of L.add ? [[1.25, 3, 0.4], [0.9, 2, 0.6], [0.5, 1, 0.75], [0.2, 0, 0.8]] : [[1.1, 3, 0.45], [0.95, 2, 0.75], [0.55, 1, 0.75], [0.2, 0, 0.85]]) {
          c.globalAlpha = a; c.fillStyle = L.pal[i]; c.beginPath();
          for (const q of [1, -1]) for (let j = 0; j <= 16; j++) { const m = lerp(x0, x1, q > 0 ? j / 16 : 1 - j / 16), [x, y] = mid(m), h = half(m, z) * q; c[j || q < 0 ? 'lineTo' : 'moveTo'](x + nx * h, y + ny * h); }
          c.fill();
        }
      });
      this.parts(Array.from({ length: N }, (_, i) => {
        const side = rnd(-1, 1), f = rnd(0.9, 1.1), born = (i / N) * d, ph = born / 90, sz = s * u * L.size * rnd(0.8, 1.5);
        return { t: t + born, d: tr * f * (1 + over), path: (q) => { const m = q * (1 + over); const off = (helix ? Math.sin(m * 9 + ph + (i % 2) * Math.PI) * helix * Math.min(1, m * 2) : side * lerp(w0, w, m)) + wave * Math.sin(m * 6 + ph); return [A.x + dx * m + nx * off * u, A.y + dy * m + ny * off * u - Math.sin(clamp(m) * Math.PI) * arc * u]; }, s0: sz * 0.55, s1: sz * grow, r: L.aim || L.lick ? ang + Math.PI / 2 : rnd(TAU), vr: L.spin ? rnd(-8, 8) : 0, fo: 3.5, img: bit(L, k) };
      }), { add: L.add && !k });
      if (snd) this.snd(snd, { t, d: d + tr * 0.5, p: pitch });
      return this;
    },
    // A ray. style: 'plain', 'helix' (two strands wind around it), 'rings', 'rough' (crackles), 'split' (three rays),
    // 'pulse' (swells run along it), 'bubbles', 'rainbow', 'thin'.
    beam(e, o = {}) {
      this.note('beam', [e, o]);
      const L = el(e), { t = 0, d = 800, w = 3.4, style = 'plain', from = 'Umouth', to = 'T', p: pitch = 1, snd = 'beam', grow = 0.16 } = o, A = this.at(from), B = this.at(to), u = this.u, pal = L.pal;
      const ang = Math.atan2(B.y - A.y, B.x - A.x), len = Math.hypot(B.x - A.x, B.y - A.y) + (this.result === 'miss' ? 30 * u : 0);
      const rays = style === 'split' ? [-1, 0, 1] : [0];
      this.add(t, d, (c, k, ms) => {
        const x1 = len * easeOut(clamp(k / grow)), x0 = len * easeIn(clamp((k - 0.86) / 0.14)), fat = Math.min(1, k * 12, (1 - k) * 9) * (1 + 0.1 * Math.sin(ms / 38));
        c.translate(A.x, A.y); c.rotate(ang); c.lineCap = 'round'; c.lineJoin = 'round';
        const line = (width, color, off = () => 0, a = 1) => {
          c.globalAlpha = a; c.strokeStyle = color; c.lineWidth = Math.max(0.5, width * u * fat); c.beginPath();
          for (let i = 0; i <= 26; i++) { const x = lerp(x0, x1, i / 26), y = off(x / u) * u; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
          c.stroke();
        };
        for (const ray of rays) {
          const fan = (x) => ray * Math.sin(Math.min(1, (x * u) / len) * Math.PI) * 5, W = rays.length > 1 ? w * 0.55 : w;
          const body = style === 'rough' ? (x) => fan(x) + Math.sin(x * 1.9 + ms / 23) * 0.5 + Math.sin(x * 0.8 - ms / 17) * 0.6 : fan;
          c.globalCompositeOperation = e === 'dark' || e === 'ghost' ? 'source-over' : 'lighter';
          line(W * 2.5, pal[3], body, 0.28); line(W * 1.6, pal[2], body, 0.55); line(W, pal[1], body, 0.85);
          c.globalCompositeOperation = 'source-over'; line(W * 0.45, pal[0], body, 0.95);
          c.globalCompositeOperation = 'lighter';
          if (style === 'helix') for (const s of [0, Math.PI]) line(w * 0.22, pal[1], (x) => Math.sin(x * 0.42 - ms / 70 + s) * w * 1.15, 0.9);
          if (style === 'rainbow') ['#ff5a7a', '#ffd84a', '#5affa0', '#5ab8ff'].forEach((color, i) => line(w * 0.3, color, (x) => (i - 1.5) * w * 0.42 + Math.sin(x * 0.2 - ms / 90 + i) * 0.7, 0.8));
        }
        if (style === 'rings' || style === 'pulse' || style === 'bubbles') for (let i = 0; i < 7; i++) {
          const x = ((i / 7 + ms / 620) % 1) * len; if (x < x0 || x > x1) continue;
          c.globalAlpha = 0.8 * fat; c.strokeStyle = pal[i % 2]; c.lineWidth = u * 0.5; c.beginPath();
          if (style === 'rings') c.ellipse(x, 0, w * u * 0.55, w * u * 1.5, 0, 0, TAU); else if (style === 'pulse') { c.fillStyle = pal[0]; c.ellipse(x, 0, w * u * 1.1, w * u * 0.8, 0, 0, TAU); c.fill(); } else c.arc(x, Math.sin(i * 2.4 + ms / 120) * w * u, u * 0.9, 0, TAU);
          c.stroke();
        }
      });
      this.core(from, e, { t, d, s: w * 1.1 });
      if (snd) this.snd(snd, { t, d, p: pitch });
      return this;
    },
    // Lightning between two places. It changes shape slowly and never goes dark in between.
    bolt(from, to, o = {}) {
      this.note('bolt', [from, to, o]);
      const { t = 0, d = 420, e = 'elec', n = 1, w = 0.9, jag = 5, gap = 90, fork = 2, spread = 0, p: pitch = 1, snd = 'zap', back } = o, L = el(e), u = this.u, A0 = this.at(from), B0 = this.at(to);
      for (let b = 0; b < n; b++) {
        const A = { x: A0.x + rnd(-spread, spread) * u, y: A0.y }, B = { x: B0.x + rnd(-spread, spread) * u * 0.6, y: B0.y + rnd(-spread, spread) * u * 0.3 };
        const line = (a, z, amp) => { let pts = [a, z]; for (let i = 0; i < 5; i++, amp *= 0.55) pts = pts.flatMap((q, j) => (j ? [{ x: (pts[j - 1].x + q.x) / 2 + rnd(-amp, amp) * u, y: (pts[j - 1].y + q.y) / 2 + rnd(-amp, amp) * u }, q] : [q])); return pts; };
        const looks = Array.from({ length: Math.ceil(d / 110) + 1 }, () => { const main = line(A, B, jag); return [main, ...Array.from({ length: fork }, () => { const s = main[4 + Math.floor(rnd(24))]; return line(s, { x: s.x + rnd(-9, 9) * u, y: s.y + rnd(1, 10) * u }, jag * 0.4); })]; });
        this.add(t + b * gap, d, (c, k, ms) => {
          const grown = clamp(k * 7), fade = clamp((1 - k) * 3), i = Math.floor(ms / 110);
          c.globalCompositeOperation = 'lighter'; c.lineJoin = c.lineCap = 'round';
          looks[i].forEach((pts, j) => {
            const thin = j ? 0.45 : 1, upto = Math.ceil(pts.length * grown);
            const go = () => { c.beginPath(); pts.slice(0, upto).forEach((q, m) => (m ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke(); };
            c.globalAlpha = 0.3 * fade; c.strokeStyle = L.pal[2]; c.lineWidth = w * 4.2 * u * thin; go();
            c.globalAlpha = 0.65 * fade; c.strokeStyle = L.pal[1]; c.lineWidth = w * 1.8 * u * thin; go();
            c.globalAlpha = fade; c.strokeStyle = L.pal[0]; c.lineWidth = w * 0.7 * u * thin; go();
          });
        }, back);
        if (snd) this.snd(snd, { t: t + b * gap, d: d * 0.8, p: pitch * rnd(0.9, 1.1), v: n > 2 ? 0.6 : 1 });
      }
      return this;
    },
    // A ball flies over. style: 'glow', 'dark', 'goo', 'solid' (a shape k). Moves the clock on.
    orb(e, o = {}) {
      this.note('orb', [e, o]);
      const L = el(e), { t = 0, s = 6, tr = 420, arc = 0, style = 'glow', from = 'Umouth', to = 'T', k = 'rock', trail = 22, spin = 0, wave = 0, grow = 0.6, ease = false, p: pitch = 1, snd = 'whoosh' } = o, A = this.at(from), B = this.at(to), u = this.u, D = this.st.D, pal = L.pal;
      const pos = (q) => { const m = ease ? easeIn(q) : q; return [lerp(A.x, B.x, m), lerp(A.y, B.y, m) - Math.sin(m * Math.PI) * arc * u + Math.sin(m * 9) * wave * u]; };
      if (trail) this.parts(Array.from({ length: trail }, (_, i) => { const q = (i + 0.5) / trail, [x, y] = pos(q); return { t: t + q * tr, d: rnd(220, 420), x: x + rnd(-1, 1) * s * 0.25 * u, y: y + rnd(-1, 1) * s * 0.25 * u, vx: rnd(-3, 3) * u, vy: rnd(-3, 3) * u, g: L.g * u * 0.4, s0: s * 0.6 * u * L.size, s1: s * 0.15 * u, r: rnd(TAU), img: bit(L) }; }), { add: L.add });
      const imgs = style === 'solid' ? [k === 'bubble' ? bit(L, k) : shape(k, pal)] : [dot('glow', pal[2]), dot('glow', pal[1]), dot('puff', pal[style === 'dark' ? 3 : 0]), dot('puff', pal[2])];
      this.add(t, tr, (c, q, ms) => {
        const [x, y] = pos(q), m = s * u * lerp(grow, 1, q);
        if (style === 'solid') { put(c, D, imgs[0], x, y, m * 1.5, spin ? (ms / 1000) * spin : Math.atan2(B.y - A.y, B.x - A.x)); return; }
        if (style === 'dark' || style === 'goo') { put(c, D, imgs[3], x, y, m * 1.9, 0, 1 + 0.12 * Math.sin(ms / 40)); put(c, D, imgs[2], x, y, m * (style === 'dark' ? 1.3 : 0.6)); if (style === 'dark') { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.6; put(c, D, imgs[0], x, y, m * 2.3); } return; }
        c.globalCompositeOperation = 'lighter';
        put(c, D, imgs[0], x, y, m * 2.5); put(c, D, imgs[1], x, y, m * 1.7); c.globalCompositeOperation = 'source-over'; put(c, D, imgs[2], x, y, m * 0.95);
      });
      if (snd) this.snd(snd, { t, d: tr, p: pitch });
      return this.wait(t + tr);
    },
    // Several small things fly over, one after the other. Moves the clock on to the first one's arrival.
    shots(k, o = {}) {
      this.note('shots', [k, o]);
      const { t = 0, n = 5, gap = 60, tr = 280, s = 4, e = this.el, arc = 0, from = 'Umouth', to = 'T', spread = 3, fan = 0, spin = 0, land = 1, p: pitch = 1, snd = 'whoosh', back = 0 } = o, A = this.at(from), B = this.at(to), u = this.u, L = el(e);
      this.parts(Array.from({ length: n }, (_, i) => {
        const x0 = A.x + rnd(-back, back) * u, y0 = A.y + rnd(-back, back) * u, x1 = B.x + rnd(-spread, spread) * u, y1 = B.y + rnd(-spread, spread) * u, side = fan * (((i % 3) - 1) || (i % 2 ? 0.5 : -0.5));
        return { t: t + i * gap, d: tr, fi: 20, fo: 20, path: (q) => [lerp(x0, x1, q), lerp(y0, y1, q) - Math.sin(q * Math.PI) * (arc + side) * u], s0: s * u * 0.8, s1: s * u, r: spin ? rnd(TAU) : Math.atan2(y1 - y0, x1 - x0) + (k === 'leaf' || k === 'needle' || k === 'icicle' ? 0 : Math.PI / 2), vr: spin, img: bit(L, k) };
      }));
      if (snd) for (let i = 0; i < Math.min(n, 5); i++) this.snd(snd, { t: t + i * gap * Math.max(1, n / 5), d: tr * 0.8, p: pitch * rnd(0.9, 1.15), v: 0.55 });
      if (land) this.burst(to, e, { t: t + tr, n: 5 + n * 2, sp: 15, s: s * 0.5, d: 420 });
      return this.wait(t + tr);
    },
    // Things drop from the sky onto the target. Moves the clock on to the first landing.
    fall(k, o = {}) {
      this.note('fall', [k, o]);
      const { t = 0, n = 5, gap = 90, tr = 330, s = 7, e = this.el, spread = 8, spin = 3, slant = 0, dust = 'dust', trail = null, p: pitch = 1, snd = 'rock' } = o, u = this.u, L = el(e), B = this.at('Tfoot');
      for (let i = 0; i < n; i++) {
        const x = B.x + (n > 1 ? rnd(-spread, spread) * u : 0), y = B.y - rnd(0.05, 0.35) * this.T.h, x0 = x - slant * u * this.U.dir, at = t + i * gap, sz = s * rnd(0.75, 1.2) * u;
        this.parts([{ t: at, d: tr, fi: 20, fo: 40, path: (q) => [lerp(x0, x, q), lerp(-sz, y, easeIn(q) * 0.6 + q * 0.4)], s0: sz, s1: sz, r: slant ? Math.atan2(y, x - x0) : rnd(TAU), vr: spin * rnd(-1, 1), img: bit(L, k) }]);
        if (trail) this.parts(Array.from({ length: 9 }, (_, j) => { const q = j / 9; return { t: at + q * tr, d: 300, x: lerp(x0, x, q), y: lerp(-sz, y, q), vx: 0, vy: 0, g: 0, s0: sz * 0.8, s1: sz * 0.2, img: bit(trail) }; }), { add: el(trail).add });
        if (dust) this.burst({ x, y }, dust, { t: at + tr, n: 8, sp: 14, s: s * 0.45, d: 450, a: -90, arc: 200 });
        if (snd && i < 6) this.snd(snd, { t: at + tr, d: 200, p: pitch * rnd(0.85, 1.15), v: 0.8 });
      }
      return this.wait(t + tr);
    },
    // A wall of water, sludge, heat... rolls over the scene. Moves the clock on to when it reaches the target.
    wall(e, o = {}) {
      this.note('wall', [e, o]);
      const { t = 0, h = 26, d = 1100, foam = e, a = 0.86, curl = 1, p: pitch = 0.8, snd = el(e).snd } = o, L = el(e), u = this.u, dir = this.U.dir, W = this.w, H = this.h, pal = L.pal, D = this.st.D;
      const base = Math.max(this.T.foot, this.U.foot, H * 0.8) + 4 * u, puffs = [dot('puff', el(foam).pal[0]), dot('puff', el(foam).pal[1])], ph = rnd(TAU);
      this.add(t, d, (c, k, ms) => {
        const head = dir > 0 ? lerp(-20 * u, W + 40 * u, k) : lerp(W + 20 * u, -40 * u, k), tall = h * u * swell(k, 0.25, 0.2), g = c.createLinearGradient(0, base - tall * 1.1, 0, base);
        g.addColorStop(0, pal[1]); g.addColorStop(0.35, pal[2]); g.addColorStop(1, pal[3]);
        const F = (n) => head - dir * n * u, ripple = (x) => Math.sin(x / (5 * u) + ph + ms / 130) * 0.8 * u; // n units behind its foot
        const back = (n) => base - tall * (1 - 0.66 * smooth(clamp((n - 15) / 55)));
        c.globalAlpha = a * clamp(k * 6) * clamp((1 - k) * 5); c.fillStyle = g; c.beginPath(); c.moveTo(F(-5), H + 9); c.lineTo(F(-5), base + u);
        c.quadraticCurveTo(F(9), base - tall * 0.08, F(9.5), base - tall * 0.5); c.quadraticCurveTo(F(9), base - tall * 0.82, F(1), base - tall * (0.68 - 0.06 * curl)); c.quadraticCurveTo(F(3), base - tall * 1.08, F(15), base - tall);
        for (let n = 17; n < (W + 60 * u) / u; n += 2) c.lineTo(F(n), back(n) + ripple(F(n)));
        c.lineTo(F((W + 60 * u) / u), H + 9); c.fill();
        c.lineCap = 'round'; c.lineWidth = 0.5 * u; c.strokeStyle = pal[0]; const keep = c.globalAlpha; c.globalAlpha = keep * 0.4;
        for (let i = 1; i < 6; i++) { c.beginPath(); c.moveTo(F(9.5 + i * 4.5), H); c.quadraticCurveTo(F(13 + i * 3), base - tall * 0.55, F(11 + i * 3.4), back(11 + i * 3.4) + 2 * u); c.stroke(); }
        c.globalAlpha = keep;
        for (let i = 0; i < 46; i++) {
          const wob = Math.sin(i * 7 + ms / 90), lip = i < 18, n = lip ? 1 + i * 0.85 : 15 + (i - 18) * 1.9, q = clamp((n - 1) / 14);
          const y = lip ? base - tall * lerp(0.64, 1.02, Math.sin(q * Math.PI * 0.5)) : back(n) + ripple(F(n)), z = u * (lip ? 5.4 - q * 1.6 : 3.6) * (0.8 + 0.3 * Math.sin(i * 3 + ms / 60));
          put(c, D, puffs[i % 2], F(n) + wob * 0.6 * u, y + (lip ? Math.abs(wob) * u : 0), z);
        }
        for (let i = 0; i < 9; i++) put(c, D, puffs[0], F(-5 + i * 1.4) + Math.sin(i * 5 + ms / 70) * u, base - Math.abs(Math.sin(i * 2 + ms / 110)) * 2.4 * u, u * 4);
      });
      if (snd) this.snd(snd, { t, d, p: pitch, v: 1.2 });
      return this.wait(t + d * (dir > 0 ? 0.62 : 0.68));
    },

    // ---------- At one place ----------
    // A column bursts out of the ground.
    pillar(e, o = {}) {
      this.note('pillar', [e, o]);
      const L = el(e), { t = 0, at = 'Tfoot', w = 9, h = 34, d = 800, n = 46, s = 3.4, k, p: pitch = 0.8, snd = L.snd, back } = o, p = this.at(at), u = this.u, D = this.st.D, g = [dot(L.add ? 'glow' : 'puff', L.pal[2]), dot('glow', L.pal[1])];
      this.add(t, d, (c, q) => {
        const m = swell(q, 0.15, 0.35); if (L.add) c.globalCompositeOperation = 'lighter';
        for (let i = 0; i < 9; i++) { const y = p.y - (i / 8) * h * u * easeOut(clamp(q * 4)); c.globalAlpha = 0.5 * m; put(c, D, g[i % 2], p.x, y, w * u * (1.5 - i * 0.07) * m + 1); }
      }, back);
      this.parts(Array.from({ length: n }, () => ({ t: t + rnd(d * 0.6), d: rnd(280, 480), x: p.x + rnd(-w, w) * 0.5 * u, y: p.y, vx: rnd(-7, 7) * u, vy: -h * u * rnd(1.8, 3), g: L.g > 20 ? 110 * u : 0, s0: s * u * L.size, s1: s * u * 0.7, r: L.lick ? 0 : rnd(TAU), vr: L.spin ? 6 : 0, img: bit(L, k) })), { add: L.add && !k, back });
      if (snd) this.snd(snd, { t, d, p: pitch });
      return this;
    },
    // A whirl standing on the ground: wind, fire, sand, water.
    twister(e, o = {}) {
      this.note('twister', [e, o]);
      const L = el(e), { t = 0, at = 'Tfoot', w = 11, h = 30, d = 1100, n = 90, s = 2.8, k, bands = 7, p: pitch = 1, snd = L.snd } = o, p = this.at(at), u = this.u;
      const ring = (front) => (c, q, ms) => {
        const m = swell(q, 0.2, 0.25); if (L.add) c.globalCompositeOperation = 'lighter'; c.lineCap = 'round';
        for (let i = 0; i < bands; i++) { const f = i / (bands - 1), r = w * u * (0.35 + 0.65 * f) * m, x = p.x + Math.sin(ms / 160 + f * 4) * 1.6 * u, y = p.y - f * h * u * m, a = ms / 75 + i * 1.7; c.globalAlpha = 0.42 * m; c.strokeStyle = L.pal[1 + (i % 2)]; c.lineWidth = u * (0.9 + f); c.beginPath(); c.ellipse(x, y, r, r * 0.3, 0, front ? 0.1 : Math.PI + 0.1, (front ? Math.PI : TAU) - 0.1); c.stroke(); c.globalAlpha = 0.8 * m; c.strokeStyle = L.pal[0]; c.lineWidth = u * 0.5; const s0 = front ? a % Math.PI : Math.PI + (a % Math.PI); c.beginPath(); c.ellipse(x, y, r, r * 0.3, 0, s0, s0 + 0.7); c.stroke(); }
      };
      this.add(t, d, ring(true)).add(t, d, ring(false), true);
      const bits = (front) => Array.from({ length: n / 2 }, () => { const a0 = rnd(TAU), v = rnd(2.2, 3.6), f0 = rnd(0.5); return { t: t + rnd(d * 0.6), d: rnd(380, 620), path: (q) => { const f = f0 + q * 0.6, a = a0 + q * v * 2.6, r = w * u * (0.35 + 0.7 * f); return (Math.sin(a) > 0) === front ? [p.x + Math.cos(a) * r, p.y - f * h * u + Math.sin(a) * r * 0.3] : [-999, 0]; }, s0: s * u * L.size, s1: s * u * L.size, r: L.lick ? 0 : rnd(TAU), vr: L.spin ? 8 : 0, img: bit(L, k) }; });
      this.parts(bits(true), { add: L.add && !k }).parts(bits(false), { add: L.add && !k, back: true });
      if (snd) this.snd(snd, { t, d, p: pitch });
      return this;
    },
    // Circles that widen from one place. shape: 'ring' (flat on the ground), 'round', 'hex', 'heart', 'star'.
    rings(at, e, o = {}) {
      this.note('rings', [at, e, o]);
      const { t = 0, n = 3, gap = 130, d = 620, r = 14, r0 = 1, w = 0.8, form = 'round', back, inward = false, snd, p: pitch = 1 } = o, p = this.at(at), u = this.u, L = el(e);
      for (let i = 0; i < n; i++) this.add(t + i * gap, d, (c, k) => {
        const m = inward ? 1 - easeOut(k) : easeOut(k), R = lerp(r0, r, m) * u; c.globalAlpha = inward ? clamp(k * 3) * clamp((1 - k) * 4) : clamp((1 - k) * 1.6);
        if (L.add) c.globalCompositeOperation = 'lighter';
        c.translate(p.x, p.y); if (form === 'ring') c.scale(1, 0.32); c.beginPath();
        if (form === 'hex' || form === 'star') { const N = form === 'hex' ? 6 : 10; for (let j = 0; j <= N; j++) { const a = (j / N) * TAU - Math.PI / 2, q = form === 'star' && j % 2 ? 0.45 : 1; c[j ? 'lineTo' : 'moveTo'](Math.cos(a) * R * q, Math.sin(a) * R * q); } } else if (form === 'heart') { for (let j = 0; j <= 30; j++) { const a = (j / 30) * TAU, x = 16 * Math.sin(a) ** 3, y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); c[j ? 'lineTo' : 'moveTo']((x * R) / 16, (y * R) / 16); } } else c.arc(0, 0, Math.max(0.1, R), 0, TAU);
        c.strokeStyle = L.pal[2]; c.lineWidth = w * 2.4 * u * (1 - k * 0.5); const keep = c.globalAlpha; c.globalAlpha = keep * 0.45; c.stroke(); c.globalAlpha = keep; c.strokeStyle = L.pal[i % 2]; c.lineWidth = w * u * (1 - k * 0.5); c.stroke();
      }, back);
      if (snd) this.snd(snd, { t, d: d + gap * n, p: pitch });
      return this;
    },
    // Rings of sound or mind power that travel to the target.
    waves(e, o = {}) {
      this.note('waves', [e, o]);
      const { t = 0, n = 5, gap = 110, tr = 420, r = 7, w = 0.8, from = 'Umouth', to = 'T', flat = 0.38, form = 'round', p: pitch = 1, snd = 'psy' } = o, A = this.at(from), B = this.at(to), L = el(e), u = this.u, ang = Math.atan2(B.y - A.y, B.x - A.x);
      for (let i = 0; i < n; i++) this.add(t + i * gap, tr, (c, k) => {
        c.translate(lerp(A.x, B.x, k), lerp(A.y, B.y, k)); c.rotate(ang); c.globalAlpha = clamp(k * 6) * clamp((1 - k) * 4); if (L.add) c.globalCompositeOperation = 'lighter';
        const R = lerp(1.5, r, k) * u; c.beginPath();
        if (form === 'arc') c.arc(-R * 0.6, 0, R, -0.9, 0.9); else if (form === 'zig') for (let j = -6; j <= 6; j++) c[j > -6 ? 'lineTo' : 'moveTo']((j % 2 ? 1 : -1) * R * 0.18, (j / 6) * R); else c.ellipse(0, 0, R * flat, R, 0, 0, TAU);
        c.strokeStyle = L.pal[2]; c.lineWidth = w * 2.6 * u; const keep = c.globalAlpha; c.globalAlpha = keep * 0.4; c.stroke(); c.globalAlpha = keep; c.strokeStyle = L.pal[i % 2]; c.lineWidth = w * u; c.stroke();
      });
      if (snd) this.snd(snd, { t, d: n * gap + tr * 0.6, p: pitch });
      return this;
    },
    // Cuts across a place. a: angle; n cuts `gap` apart; turn: each cut turns by this much; claw: parallel marks.
    slash(o = {}) {
      this.note('slash', [o]);
      const { t = 0, at = 'T', a = -40, n = 1, gap = 130, turn = 95, len = 20, w = 1.7, e = this.el, claw = 1, bow = 0.24, d = 300, p: pitch = 1, snd = 'slash', space = 3.6 } = o, p = this.at(at), u = this.u, L = el(e), flip = this.U.dir;
      for (let i = 0; i < n; i++) for (let j = 0; j < claw; j++) this.add(t + i * gap + j * 22, d, (c, k) => {
        c.translate(p.x, p.y); c.scale(flip, 1); c.rotate((a + i * turn) * RAD); c.translate(0, (j - (claw - 1) / 2) * space * u);
        const head = easeOut(clamp(k * 2.4)), tail = easeIn(clamp((k - 0.2) / 0.8)), X = (q) => (q - 0.5) * len * u, Y = (q) => -Math.sin(q * Math.PI) * bow * len * u + (bow * len * u) / 2;
        const blade = (width) => { c.beginPath(); for (let m = 0; m <= 18; m++) { const q = lerp(tail, head, m / 18); c[m ? 'lineTo' : 'moveTo'](X(q), Y(q) - Math.sin((m / 18) * Math.PI) * width * u); } for (let m = 18; m >= 0; m--) { const q = lerp(tail, head, m / 18); c.lineTo(X(q), Y(q) + Math.sin((m / 18) * Math.PI) * width * 0.35 * u); } c.closePath(); c.fill(); };
        c.globalAlpha = 0.5 * clamp((1 - k) * 3); c.fillStyle = L.pal[2]; blade(w * 1.9); c.globalAlpha = 0.9 * clamp((1 - k) * 3); c.fillStyle = L.pal[1]; blade(w); c.fillStyle = '#ffffff'; blade(w * 0.5);
      });
      if (snd) for (let i = 0; i < n; i++) this.snd(snd, { t: t + i * gap, p: pitch * (1 + i * 0.07) });
      return this;
    },
    // A limb or weapon swings in and lands. a: where it comes from (0 = from the user's side, 90 = from above).
    // Moves the clock on to contact.
    strike(k, o = {}) {
      this.note('strike', [k, o]);
      const { t = 0, a = 0, s = 11, e = this.el, dist = 13, tr = 150, stay = 230, at = 'T', turn = 0, tilt = 0, n = 1, gap = 110, spread = 0, p: pitch = 1, snd = 'whoosh' } = o, u = this.u, D = this.st.D, img = shape(k, el(e).pal), dir = this.U.dir, base = this.at(at);
      for (let i = 0; i < n; i++) {
        const ang = a + (n > 1 && spread ? rnd(-spread, spread) : 0), p = { x: base.x + (n > 1 ? rnd(-3, 3) * u : 0), y: base.y + (n > 1 ? rnd(-4, 4) * u : 0) }, vx = -Math.cos(ang * RAD) * dir, vy = -Math.sin(ang * RAD);
        this.add(t + i * gap, tr + stay, (c, q, ms) => {
          const m = clamp(ms / tr), back = 1 - easeIn(m), over = ms > tr ? clamp((ms - tr) / stay) : 0;
          const x = p.x + vx * dist * u * back, y = p.y + vy * dist * u * back, r = tilt * RAD * dir + (dir > 0 ? 0 : 0) + turn * RAD * back * dir;
          c.globalAlpha = clamp(m * 3) * clamp((1 - over) * 2.2);
          c.translate(x, y); c.scale(dir, 1); c.rotate(r * dir + (a > 45 ? 80 * RAD : a * RAD)); const z = s * u * (1.45 + over * 0.12);
          c.drawImage(img, -z / 2, -z / 2, z, z);
        });
        if (snd) this.snd(snd, { t: t + i * gap, d: tr, p: pitch * rnd(0.95, 1.1), v: 0.6 });
      }
      return this.wait(t + tr);
    },
    // Jaws close on the target. Moves the clock on to the bite.
    jaws(e, o = {}) {
      this.note('jaws', [e, o]);
      const { t = 0, s = 17, tr = 200, stay = 260, k = 'jaw', p: pitch = 1, snap = 'hit' } = o, u = this.u, img = shape(k, el(e).pal), p = this.at('T');
      this.add(t, tr + stay, (c, q, ms) => {
        const m = clamp(ms / tr), open = (1 - easeIn(m)) * s * 0.75 * u, over = clamp((ms - tr) / stay), z = s * u * 1.4; c.globalAlpha = clamp(m * 3) * clamp((1 - over) * 2);
        for (const v of [1, -1]) { c.save(); c.translate(p.x, p.y - v * (open + z * 0.13)); c.scale(1, v); c.drawImage(img, -z / 2, -z / 2, z, z); c.restore(); }
      });
      this.snd(snap, { t: t + tr, p: pitch * 1.3 });
      return this.wait(t + tr);
    },
    // A vine, tail or tongue lashes across the target. Moves the clock on to the first hit.
    whip(e, o = {}) {
      this.note('whip', [e, o]);
      const { t = 0, n = 1, gap = 170, w = 1.3, d = 330, from = 'U', p: pitch = 1, bend = 14, snd = 'slash' } = o, L = el(e), u = this.u, A = this.at(from), B = this.at('T');
      for (let i = 0; i < n; i++) this.add(t + i * gap, d, (c, k) => {
        const reach = easeOut(clamp(k * 2.6)), side = (i % 2 ? 1 : -1) * bend * u * (1 - 1.7 * clamp(k * 2)), X = lerp(A.x, B.x, reach) + 4 * u * this.U.dir * reach, Y = lerp(A.y, B.y, reach); c.lineCap = 'round'; c.globalAlpha = clamp((1 - k) * 3);
        for (const [m, color] of [[2.1, L.pal[3]], [1.4, L.pal[2]], [0.5, L.pal[1]]]) { c.strokeStyle = color; c.lineWidth = w * m * u; c.beginPath(); c.moveTo(A.x, A.y); c.bezierCurveTo(lerp(A.x, X, 0.3), lerp(A.y, Y, 0.3) + side, lerp(A.x, X, 0.75), lerp(A.y, Y, 0.75) + side * 1.2, X, Y); c.stroke(); }
      });
      if (snd) for (let i = 0; i < n; i++) this.snd(snd, { t: t + i * gap + 90, p: pitch * 0.8 });
      return this.wait(t + 130);
    },
    // Rings close around a Pokémon and hold it.
    coil(e, o = {}) {
      this.note('coil', [e, o]);
      const { t = 0, n = 3, d = 900, w = 1.6, who = 'T', p: pitch = 1, snd = 'whoosh', r = 1 } = o, L = el(e), u = this.u, A = who === 'T' ? this.T : this.U;
      const ring = (front) => (c, k) => { const m = 1.7 - 0.8 * easeOut(clamp(k * 2.6)) + 0.03 * Math.sin(k * 40); c.globalAlpha = clamp(k * 6) * clamp((1 - k) * 4); for (let i = 0; i < n; i++) { const y = A.y + ((i + 0.5) / n - 0.5) * A.r * 1.5; for (const [z, color] of [[1.7, L.pal[3]], [1.1, L.pal[2]], [0.4, L.pal[0]]]) { c.strokeStyle = color; c.lineWidth = w * z * u; c.beginPath(); c.ellipse(A.x, y, A.r * m * r, A.r * 0.26 * m, i % 2 ? 0.16 : -0.16, front ? 0 : Math.PI, front ? Math.PI : TAU); c.stroke(); } } };
      this.add(t, d, ring(true)).add(t, d, ring(false), true);
      if (snd) this.snd(snd, { t, d: 300, p: pitch });
      return this;
    },
    // Energy flows from the target back to the user.
    drain(e, o = {}) {
      this.note('drain', [e, o]);
      const { t = 0, n = 22, d = 750, s = 3.4, arc = 9, k, snd = 'heal' } = o, L = el(e), A = this.at('T'), B = this.at('U'), u = this.u;
      this.parts(Array.from({ length: n }, () => { const h = rnd(-arc, arc), x0 = A.x + rnd(-4, 4) * u, y0 = A.y + rnd(-4, 4) * u; return { t: t + rnd(d * 0.5), d: d * 0.5, path: (q) => { const m = smooth(q); return [lerp(x0, B.x, m), lerp(y0, B.y, m) - Math.sin(m * Math.PI) * h * u]; }, s0: s * u * L.size, s1: s * 0.7 * u, img: bit(L, k) }; }), { add: L.add && !k });
      this.rings('U', e, { t: t + d * 0.75, n: 1, r: 11 });
      if (snd) this.snd(snd, { t: t + d * 0.4, d: 500, v: 0.7 });
      return this;
    },
    // The ground tears open towards the target.
    crack(e, o = {}) {
      this.note('crack', [e, o]);
      const { t = 0, d = 900, w = 1.6, all = false, fork = 5 } = o, L = el(e), u = this.u, A = all ? { x: this.w * 0.05, y: this.T.foot + 2 * u } : { x: this.U.x + this.U.dir * 6 * u, y: Math.min(this.U.foot, this.h - 3 * u) }, B = all ? { x: this.w * 0.95, y: this.T.foot + 3 * u } : { x: this.T.x, y: this.T.foot };
      const line = (a, b, amp, N) => Array.from({ length: N + 1 }, (_, i) => ({ x: lerp(a.x, b.x, i / N) + (i && i < N ? rnd(-amp, amp) * u : 0), y: lerp(a.y, b.y, i / N) + (i && i < N ? rnd(-amp, amp) * 0.6 * u : 0) }));
      const main = line(A, B, 3, 13), arms = Array.from({ length: fork }, () => { const s = pick(main); return line(s, { x: s.x + rnd(-13, 13) * u, y: s.y + rnd(-4, 5) * u }, 1.5, 4); });
      this.add(t, d, (c, k) => { const m = clamp(k * 3.5), fade = clamp((1 - k) * 4); c.lineJoin = c.lineCap = 'round'; for (const [z, color, a] of [[3, L.pal[1], 0.5], [1.7, L.pal[3], 1], [0.6, L.pal[0], 0.8]]) for (const pts of [main, ...arms]) { const N = Math.ceil(pts.length * m); c.globalAlpha = a * fade; c.strokeStyle = color; c.lineWidth = w * z * u * (pts === main ? 1 : 0.55); c.beginPath(); pts.slice(0, N).forEach((q, i) => (i ? c.lineTo(q.x, q.y) : c.moveTo(q.x, q.y))); c.stroke(); } }, true);
      this.snd('quake', { t, d: d * 0.8 });
      return this;
    },
    // Spikes of rock, ice, roots or steel shoot out of the ground.
    spikes(e, o = {}) {
      this.note('spikes', [e, o]);
      const { t = 0, at = 'Tfoot', n = 7, h = 15, w = 5, d = 850, spread = 11, gap = 35, lean = 0.5, p: pitch = 1, snd = el(e).snd, back = true } = o, p = this.at(at), L = el(e), u = this.u;
      const list = Array.from({ length: n }, (_, i) => { const x = ((i + 0.5) / n - 0.5) * 2 * spread; return { x: p.x + x * u, y: p.y + rnd(0, 2) * u, h: h * u * rnd(0.6, 1.1) * (1 - Math.abs(x / spread) * 0.45), w: w * u * rnd(0.6, 1), r: (x / spread) * lean, t: i * gap }; });
      const draw = (set) => (c, k, ms) => { for (const s of set) { const m = easeOut(clamp((ms - s.t) / 130)) * clamp((1 - k) * 5); if (m <= 0) continue; c.save(); c.translate(s.x, s.y); c.rotate(s.r); const H = s.h * m; for (const [side, color] of [[-1, L.pal[1]], [1, L.pal[2]]]) { c.fillStyle = color; c.beginPath(); c.moveTo((side * s.w) / 2, 0); c.lineTo(0, -H); c.lineTo(-side * s.w * 0.08, 0); c.fill(); } c.strokeStyle = L.pal[0]; c.lineWidth = u * 0.25; c.beginPath(); c.moveTo(0, -H); c.lineTo(s.w * 0.08, 0); c.stroke(); c.restore(); } };
      this.add(t, d, draw(list.filter((_, i) => i % 2 || !back)), false); if (back) this.add(t, d, draw(list.filter((_, i) => !(i % 2))), true);
      this.burst(at, e === 'ice' ? 'snow' : 'dust', { t, n: 14, sp: 16, s: 3, a: -90, arc: 180 });
      if (snd) this.snd(snd, { t, d: 380, p: pitch });
      return this;
    },
    // A barrier. style: 'dome', 'wall' (a pane of light in front), 'hex' (honeycomb), 'mirror'.
    shield(who, e, o = {}) {
      this.note('shield', [who, e, o]);
      const { t = 0, d = 950, style = 'dome', s = 1.45, p: pitch = 1, snd = 'chime' } = o, A = who === 'T' ? this.T : this.U, L = el(e), u = this.u, R = A.r * s;
      this.add(t, d, (c, k, ms) => {
        const m = swell(k, 0.18, 0.25), X = A.x + (style === 'dome' || style === 'hex' ? 0 : A.dir * A.r * 0.9);
        c.translate(X, A.y); c.globalAlpha = m; c.beginPath();
        if (style === 'dome' || style === 'hex') c.arc(0, 0, R * (0.8 + 0.2 * m), 0, TAU); else { c.transform(1, A.dir * -0.22, 0, 1, 0, 0); c.rect(-R * 0.5, -R * m, R, 2 * R * m); }
        const g = style === 'dome' || style === 'hex' ? c.createRadialGradient(-R * 0.3, -R * 0.4, 0, 0, 0, R) : c.createLinearGradient(-R * 0.5, -R, R * 0.5, R);
        const sheen = clamp((ms / d) * 1.4 - 0.2); g.addColorStop(0, alpha(L.pal[0], 0.12)); if (style !== 'dome' && style !== 'hex') { g.addColorStop(clamp(sheen - 0.12, 0.01, 0.98), alpha(L.pal[1], 0.2)); g.addColorStop(clamp(sheen, 0.02, 0.985), alpha(L.pal[0], style === 'mirror' ? 0.95 : 0.7)); g.addColorStop(clamp(sheen + 0.12, 0.03, 0.99), alpha(L.pal[1], 0.2)); } else g.addColorStop(0.7, alpha(L.pal[1], 0.2)); g.addColorStop(1, alpha(L.pal[2], 0.6));
        c.fillStyle = g; c.fill(); c.strokeStyle = L.pal[0]; c.lineWidth = u * 0.5; c.stroke();
        if (style === 'hex') { c.clip(); c.lineWidth = u * 0.28; c.globalAlpha = m * 0.7; const q = R * 0.27; for (let i = -4; i <= 4; i++) for (let j = -4; j <= 4; j++) { const x = i * q * 1.5, y = (j + (i % 2 ? 0.5 : 0)) * q * 1.73; c.beginPath(); for (let v = 0; v <= 6; v++) c[v ? 'lineTo' : 'moveTo'](x + Math.cos((v * TAU) / 6) * q, y + Math.sin((v * TAU) / 6) * q); c.stroke(); } }
      });
      if (snd) this.snd(snd, { t, d: 500, p: pitch, v: 0.8 });
      return this;
    },
    // One big picture. move: 'pop' (swells and fades), 'rise', 'drop', 'swing', 'spin', 'beat', 'zoom' (comes closer).
    icon(k, o = {}) {
      this.note('icon', [k, o]);
      const { t = 0, at = 'Ttop', s = 9, d = 800, e = this.el, move = 'pop', dx = 0, dy = 0, r = 0, a = 1, snd, p: pitch = 1, back } = o, p = this.at(at), u = this.u, D = this.st.D, img = k === 'bubble' || k === 'flake' ? bit(e, k) : shape(k, el(e).pal), dir = (typeof at === 'string' && at[0] === 'T' ? this.T : this.U).dir;
      this.add(t, d, (c, q) => {
        const m = easeOut(clamp(q * 5)), beat = move === 'beat' ? 1 + 0.18 * Math.abs(Math.sin(q * 9)) : 1, y = p.y + dy * u + (move === 'rise' ? -q * 11 * u : move === 'drop' ? -(1 - easeIn(clamp(q * 2))) * 16 * u : 0); c.globalAlpha = a * clamp(q * 7) * clamp((1 - q) * 3.5);
        put(c, D, img, p.x + dx * u * dir, y, s * u * 1.45 * (move === 'zoom' ? lerp(0.4, 1.7, q) : m) * beat, r * RAD + (move === 'swing' ? Math.sin(q * 14) * 0.4 : move === 'spin' ? q * 9 : 0));
      }, back);
      if (snd) this.snd(snd, { t, d: Math.min(d, 600), p: pitch });
      return this;
    },

    // ---------- Contact ----------
    // The moment it lands: a star of light, a shock ring, a jolt. style: 'star', 'heavy', 'light', 'soft' (no star).
    hit(o = {}) {
      this.note('hit', [o]);
      if (this.result === 'miss') return this;
      this.contact ??= this.c + (o.t || 0);
      const { t = 0, s = 1, e = this.el, style = 'star', n = 14, at = 'T', p: pitch = 1, snd = style === 'heavy' ? 'thud' : 'hit', push = style === 'heavy' ? 2.6 : 1.5 } = o, p = this.at(at), u = this.u, L = el(e), D = this.st.D, r0 = rnd(TAU);
      if (style !== 'soft') this.add(t, 300, (c, k) => {
        const R = 9 * s * u * easeOut(clamp(k * 2.2)); c.globalAlpha = clamp((1 - k) * 1.8); c.globalCompositeOperation = 'lighter'; put(c, D, dot('glow', L.pal[1]), p.x, p.y, R * 2.4); c.setTransform(D, 0, 0, D, D * p.x, D * p.y); c.globalCompositeOperation = 'source-over';
        for (const [z, color] of [[1, L.pal[1]], [0.62, '#ffffff']]) { c.fillStyle = color; c.beginPath(); for (let i = 0; i < 16; i++) { const a = r0 + (i / 16) * TAU, q = R * z * (i % 2 ? 0.36 : i % 4 ? 0.8 : 1.1); c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } c.fill(); }
      });
      if (style === 'heavy') { this.rings(at, e, { t, n: 1, r: 17 * s, d: 420, w: 1.1 }); this.quake({ t, a: 1.1 * s, d: 340 }); }
      this.burst(at, e, { t, n, sp: 24 * s, s: 2.4 * s, d: 480 });
      if (snd) this.snd(snd, { t, d: 250, p: pitch });
      return this.knock({ t, a: push * s });
    },
    boom(at, e, o = {}) {
      this.note('boom', [at, e, o]);
      if (at === 'T') this.contact ??= this.c + (o.t || 0);
      const { t = 0, s = 1, p: pitch = 1, smoke = 'smoke', n = 36, d = 900 } = o, L = el(e);
      if (smoke) { // puffs that roll out from under the fire and drift up
        const pal = el(smoke).pal, imgs = (smoke === 'smoke' ? ['#77727a', '#57535e', '#3c3944'] : pal.slice(1)).map((x) => dot('puff', x)), p = this.at(at), u = this.u;
        this.parts(Array.from({ length: 22 }, (_, i) => {
          const dir = (i / 22) * TAU + rnd(-0.3, 0.3), v = rnd(18, 46) * s * u, z = rnd(5, 9) * s * u;
          return { t: t + rnd(80, 240), d: d * rnd(0.8, 1.15), a: 0.5, x: p.x + Math.cos(dir) * 3 * s * u, y: p.y + Math.sin(dir) * 3 * s * u, vx: Math.cos(dir) * v, vy: Math.sin(dir) * v * 0.75, g: -16 * u, drag: 3, s0: z, s1: z * 1.7, r: rnd(TAU), vr: rnd(-0.6, 0.6), fi: 5, fo: 1.6, img: imgs[i % imgs.length] };
        }));
      }
      this.core(at, e, { t, d: 420, s: 12 * s }).burst(at, e, { t, n, sp: 34 * s, s: 6 * s, d: d * 0.75, g: Math.min(L.g, 0), r: 2 });
      this.rings(at, e, { t: t + 40, n: 1, r: 25 * s, d: 520, w: 1.4 }).quake({ t, a: 1.5 * s, d: 480 }).snd('boom', { t, d, p: pitch });
      return this.knock({ t, a: 3 * s });
    },

    // ---------- Moving the Pokémon ----------
    // Runs into the target and comes back. Moves the clock on to contact.
    dash(o = {}) {
      this.note('dash', [o]);
      const { t = 0, d = 190, reach = 0.62, stay = 130, back = 260, hop = 0, spin = 0, wind = 90, trail = null, snd = 'whoosh', p: pitch = 1 } = o, u = this.u, X = ((this.T.x - this.U.x) * reach) / u, Y = ((this.T.y - this.U.y) * reach) / u, far = this.U.side[0] === this.T.side[0] ? 1 : this.U.side[0] === 'p' ? 0.76 : 1.2, dir = this.U.dir, all = wind + d + stay + back;
      this.motion('U', t, all, (k) => {
        const ms = k * all; if (ms < wind) { const q = smooth(ms / wind); return { x: -dir * 1.6 * q, r: -dir * 3 * q }; }
        const go = ms < wind + d ? easeIn((ms - wind) / d) * 0.5 + ((ms - wind) / d) * 0.5 : ms < wind + d + stay ? 1 : 1 - smooth((ms - wind - d - stay) / back);
        return { x: X * go, y: Y * go - Math.sin(clamp((ms - wind) / d) * Math.PI) * hop, s: lerp(1, far, go), r: ms < wind + d ? spin * go * dir : 0 };
      });
      if (trail) { const L = el(trail), w = this.U.r; this.parts(Array.from({ length: 30 }, () => { const q = rnd(), at = wind + q * d; return { t: t + at, d: rnd(260, 460), x: this.U.x + X * u * q + rnd(-w, w) * 0.5, y: this.U.y + Y * u * q + rnd(-w, w) * 0.6, vx: -dir * rnd(3, 9) * u, vy: rnd(-3, 3) * u, g: L.g * u * 0.4, s0: 5 * u * L.size, s1: 1.5 * u, r: rnd(TAU), img: bit(L) }; }), { add: L.add }); }
      if (snd) this.snd(snd, { t: t + wind, d, p: pitch });
      return this.wait(t + wind + d);
    },
    hop(who = 'U', { t = 0, h = 8, d = 420, n = 1 } = {}) { this.note('hop', [who, t, h, d, n]); return this.motion(who, t, d, (k) => { const q = (k * n) % 1, y = Math.sin(q * Math.PI); return { y: -h * y, sy: 1 + 0.06 * y, sx: 1 - 0.04 * y }; }); },
    spin(who = 'U', { t = 0, d = 600, turns = 2, s = 1 } = {}) { this.note('spin', [who, t, d, turns, s]); return this.motion(who, t, d, (k) => ({ sx: Math.cos(smooth(k) * turns * TAU), s: 1 + (s - 1) * swell(k) })); },
    roll(who = 'U', { t = 0, d = 500, turns = 1 } = {}) { this.note('roll', [who, t, d, turns]); return this.motion(who, t, d, (k) => ({ r: 360 * turns * smooth(k) * this.U.dir, s: 1 - 0.18 * swell(k) })); },
    shiver(who = 'T', { t = 0, d = 600, a = 0.8, f = 1 } = {}) { this.note('shiver', [who, t, d, a, f]); return this.motion(who, t, d, (k, ms) => ({ x: Math.sin((ms / 21) * f) * a * swell(k, 0.1, 0.3) })); },
    sway(who = 'U', { t = 0, d = 900, a = 3, r = 6, n = 2 } = {}) { this.note('sway', [who, t, d, a, r, n]); return this.motion(who, t, d, (k) => { const q = Math.sin(k * n * TAU) * swell(k, 0.1, 0.1); return { x: q * a, r: q * r }; }); },
    puff(who = 'U', { t = 0, d = 600, s = 1.15, sx = 1, sy = 1, a = 1, b = 1, glow = null, y = 0, x = 0 } = {}) { this.note('puff', [who, t, d, s, sx, sy, a, b, glow, x, y]); return this.motion(who, t, d, (k) => { const m = swell(k, 0.3, 0.35); return { s: lerp(1, s, m), sx: lerp(1, sx, m), sy: lerp(1, sy, m), a: lerp(1, a, m), b: lerp(1, b, m), glow: glow && m > 0.1 ? glow : null, x: x * m * this.U.dir, y: y * m }; }); },
    glow(who, e, o = {}) { return this.puff(who, { s: 1.03, b: 1.35, glow: el(e).pal[1], ...o }); },
    lift(who = 'T', { t = 0, h = 12, d = 900, drop = 0.75, spin = 0 } = {}) { this.note('lift', [who, t, h, d, drop, spin]); return this.motion(who, t, d, (k) => ({ y: -h * (k < drop ? easeOut(clamp(k / (drop * 0.6))) : 1 - easeIn((k - drop) / (1 - drop))), r: Math.sin(k * 9) * spin })); },
    knock({ t = 0, a = 1.5, d = 330 } = {}) { const dir = this.U.dir; return this.motion('T', t, d, (k, ms) => ({ x: dir * a * swell(k, 0.12, 0.7) + Math.sin(ms / 17) * a * 0.3 * (1 - k), r: dir * a * 1.4 * swell(k, 0.12, 0.7) })); },
    quake({ t = 0, a = 1, d = 420 } = {}) { this.note('quake', [t, a, d]); return this.camera(t, d, (k, ms) => ({ x: Math.sin(ms / 19) * a * (1 - k), y: Math.cos(ms / 23) * a * 0.5 * (1 - k) })); },
    // Copies of the sprite follow it, or stand beside it.
    ghosts(who = 'U', o = {}) {
      this.note('ghosts', [who, o]);
      const { t = 0, n = 3, d = 700, gap = 5, a = 0.45, move = 'side' } = o, A = who === 'T' ? this.T : this.U, img = document.getElementById('spr-' + A.side), u = this.u, a0 = document.getElementById('arena').getBoundingClientRect(), r = img.getBoundingClientRect(), box = [r.left - a0.left, r.top - a0.top, r.width, r.height];
      return this.add(t, d, (c, k) => { c.imageSmoothingEnabled = false; for (let i = 1; i <= n; i++) { const v = i % 2 ? 1 : -1, m = Math.ceil(i / 2) * gap * u, q = move === 'side' ? v * m * swell(k, 0.3, 0.4) : move === 'swap' ? v * m * Math.sin(k * 11 + i) : A.dir * -m * k; c.globalAlpha = a * swell(k, 0.15, 0.4) * (1 - i * 0.1); try { c.drawImage(img, box[0] + q, box[1] + (move === 'rise' ? -m * k * 2 : 0), box[2], box[3]); } catch (e) { return; } } }, who === 'U');
    },

    // ---------- The whole scene ----------
    // Tints the scene, behind the Pokémon (front: over everything).
    shade(color, { t = 0, d = 900, a = 0.45, front = false } = {}) { this.note('shade', [color, t, d, a, front]); return this.add(t, d, (c, k) => { c.globalAlpha = a * swell(k, 0.18, 0.25); c.fillStyle = color; c.fillRect(-20, -20, this.w + 40, this.h + 40); }, !front).dims(); },
    // Remembers the shade that ends last: it stays until the show is over (play.js).
    dims() { const l = this.layers[this.layers.length - 1]; if (!this.dim || l.t + l.d > this.dim.t + this.dim.d) this.dim = l; return this; },
    // Light over the whole scene. Always soft: it takes time to rise and to fade, and a show may use it only sparingly.
    flash({ t = 0, d = 700, a = 0.5, color = '#ffffff' } = {}) { this.note('flash', [t, d, a, color]); return this.add(t, Math.max(d, 600), (c, k) => { c.globalAlpha = Math.min(a, 0.75) * swell(k, 0.25, 0.6); c.fillStyle = color; c.fillRect(-20, -20, this.w + 40, this.h + 40); }).lit(); },
    lit() { this.layers[this.layers.length - 1].light = true; return this; },
    // Bits blow across or fall over the whole scene.
    field(e, o = {}) {
      this.note('field', [e, o]);
      const L = el(e), { t = 0, d = 1100, n = 60, vx = 60, vy = 6, s = 3, k, back, a = 1, snd = null, p: pitch = 1 } = o, u = this.u, W = this.w, H = this.h, dir = this.U.dir;
      if (snd) this.snd(snd, { t, d, p: pitch });
      return this.parts(Array.from({ length: n }, () => { const life = rnd(500, 900), VX = vx * dir * u * rnd(0.7, 1.3), VY = vy * u * rnd(0.6, 1.4); return { t: t + rnd(Math.max(1, d - 500)), d: life, a, x: rnd(W) - (VX * life) / 2000, y: rnd(H) - (VY * life) / 2000, vx: VX, vy: VY, g: 0, s0: s * u * L.size * rnd(0.6, 1.4), s1: s * u * L.size, r: rnd(TAU), vr: L.spin ? rnd(-5, 5) : 0, img: bit(L, k) }; }), { add: L.add && !k, back });
    },
    // Streaks of speed.
    streaks(o = {}) {
      this.note('streaks', [o]);
      const { t = 0, d = 700, n = 26, a = 0, e = 'fly', back = true, len = 22, w = 0.35 } = o, u = this.u, W = this.w, H = this.h, pal = el(e).pal, dir = this.U.dir, list = Array.from({ length: n }, () => ({ y: rnd(-0.6, 0.6), o: rnd(), v: rnd(1.4, 2.6), l: rnd(0.5, 1.4), c: pick(pal.slice(0, 3)) }));
      return this.add(t, d, (c, k, ms) => { c.globalAlpha = 0.75 * swell(k); c.lineCap = 'round'; c.translate(W / 2, H / 2); c.rotate(a * RAD * dir); c.scale(-dir, 1); const S = Math.hypot(W, H); for (const q of list) { const x = ((q.o + (ms / 1000) * q.v) % 1) * (S + len * u) - S / 2; c.strokeStyle = q.c; c.lineWidth = w * u * q.l; c.beginPath(); c.moveTo(x, q.y * S); c.lineTo(x - len * q.l * u, q.y * S); c.stroke(); } }, back);
    },
    // Dark clouds, a sun or a moon in the sky.
    sky(kind, o = {}) {
      this.note('sky', [kind, o]);
      const { t = 0, d = 1300, x = 0.5, s = 11 } = o, u = this.u, D = this.st.D, W = this.w, H = this.h;
      if (kind === 'clouds') { const p = [dot('puff', '#4a4e62'), dot('puff', '#2b2d3d')], list = Array.from({ length: 20 }, () => [rnd(W), rnd(-3, 7) * u, rnd(16, 30) * u]); return this.shade('#0c1024', { t, d, a: 0.5 }).add(t, d, (c, k) => { c.globalAlpha = 0.9 * swell(k, 0.25, 0.3); list.forEach(([a, b, z], i) => put(c, D, p[i % 2], a + Math.sin(k * 3 + i) * u, b, z, 0, 1.6)); }, true); }
      const pal = kind === 'sun' ? el('light').pal : el('moon').pal, X = W * x, Y = 12 * u;
      return this.add(t, d, (c, k, ms) => { const m = swell(k, 0.3, 0.3); c.globalCompositeOperation = 'lighter'; c.globalAlpha = m; put(c, D, dot('glow', pal[2]), X, Y, s * u * 5 * m); put(c, D, dot('glow', pal[1]), X, Y, s * u * 3 * m); c.globalCompositeOperation = 'source-over'; c.setTransform(D, 0, 0, D, D * X, D * Y); if (kind === 'sun') { c.rotate(ms / 1800); c.fillStyle = pal[2]; for (let i = 0; i < 12; i++) { c.rotate(TAU / 12); c.beginPath(); c.moveTo(-0.6 * u, s * 0.6 * u); c.lineTo(0, s * 0.98 * u * m); c.lineTo(0.6 * u, s * 0.6 * u); c.fill(); } } c.fillStyle = pal[0]; c.beginPath(); c.arc(0, 0, s * 0.5 * u * m, 0, TAU); c.fill(); if (kind === 'moon') { c.fillStyle = alpha(pal[3], 0.3); for (const [a, b, r] of [[-1.6, -1.2, 1.1], [1.4, 0.6, 1.4], [-0.6, 2, 0.8]]) { c.beginPath(); c.arc(a * u, b * u, r * u, 0, TAU); c.fill(); } } }, true);
    },
  };
})());
