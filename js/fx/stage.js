// The stage for move animations: two canvases (behind and in front of the Pokémon), a clock, and the movement of the
// sprites. An animation is a Show: a script (moves.js, scenes.js) fills it with layers using the tools in kit.js.
//
// Flashing hurts people's eyes. Nothing here may blink: light swells and fades (see flash() in kit.js), and lightning
// changes shape without going dark in between.

const Fx = (() => {
  const TAU = Math.PI * 2;
  const rnd = (a = 1, b) => (b === undefined ? Math.random() * a : a + Math.random() * (b - a));
  const pick = (list) => list[Math.floor(Math.random() * list.length)];
  const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (k) => k * k * (3 - 2 * k);
  const easeOut = (k) => 1 - (1 - k) ** 3;
  const easeIn = (k) => k * k * k;
  // 0 → 1 → 0: up during the first `a`, down during the last `b` of the time.
  const swell = (k, a = 0.2, b = 0.3) => smooth(clamp(Math.min(k / a, (1 - k) / b)));

  let st = null; // the stage of the battle on screen
  function stage() {
    const arena = document.getElementById('arena');
    if (!arena) return null;
    if (!st || st.arena !== arena) {
      const canvas = (cls) => { const c = document.createElement('canvas'); c.className = 'fx-canvas ' + cls; return c; };
      const back = canvas('behind'), front = canvas('front');
      arena.querySelector('.backdrop').after(back);
      document.getElementById('fx').prepend(front);
      st = { arena, back, front, bc: back.getContext('2d'), fc: front.getContext('2d'), shows: new Set(), raf: 0 };
    }
    const w = arena.clientWidth, h = arena.clientHeight;
    const D = Math.min(window.devicePixelRatio || 1, 1.5);
    if (st.w !== w || st.h !== h || st.D !== D) {
      Object.assign(st, { w, h, D });
      for (const c of [st.back, st.front]) { c.width = Math.round(w * D); c.height = Math.round(h * D); }
    }
    const planes = Fx.gpu && Fx.gpu(); // the rich animations (gpu.js), under the drawn ones
    if (planes) {
      if (!planes[0].canvas.isConnected || planes[0].canvas.parentNode !== arena) { st.back.after(planes[0].canvas); st.front.before(planes[1].canvas); }
      for (const p of planes) p.size(w, h, D);
    }
    st.planes = planes; Fx.deep = !!planes; // the tools in kit-rich.js, or the simple ones
    // One unit is 1% of the scene's width, or a bit more on phones, whose scene is narrow.
    const phone = getComputedStyle(arena).getPropertyValue('--stand').trim() === '1';
    st.u = phone ? Math.min(w, 0.83 * h) * 0.0135 : w / 100;
    return st;
  }

  // Where a side's Pokémon is, in pixels of the scene. In a Z-Move scene yours is shown from the front: a picture of its
  // own (class `cine`, added by play.js). scene: true, or 'next' for the look a Pokémon changes to (class `next`).
  // side: a spot of the battle ('p', 'e', and in double battles 'p2', 'e2').
  function anchor(side, scene = false) {
    const a = st.arena.getBoundingClientRect(), pad = document.getElementById('pad-' + side), img = (scene && pad.querySelector(scene === 'next' ? '.cine.next' : '.cine:not(.next)')) || document.getElementById('spr-' + side);
    const wrap = pad.querySelector('.spr-wrap').getBoundingClientRect(), dir = side[0] === 'p' ? 1 : -1, u = st.u;
    let r = img.getBoundingClientRect();
    if (r.width < 4) r = { left: wrap.left + wrap.width / 2 - 8 * u, right: wrap.left + wrap.width / 2 + 8 * u, top: wrap.bottom - 16 * u, bottom: wrap.bottom, width: 16 * u };
    const whole = scene && pad.querySelector('.cine.next'); // in a change of form, also what sticks out of the scene counts
    const top = whole ? r.top - a.top : Math.max(r.top - a.top, 0), foot = whole ? r.bottom - a.top : Math.max(top + 4 * u, Math.min(r.bottom - a.top, st.h));
    const x = r.left + r.width / 2 - a.left, h = foot - top, w = r.width;
    // o: its middle inside the wrapper that gets moved, and its height, so that it turns around its middle and shrinks onto its feet
    return { side, dir, o: [x + a.left - wrap.left, top + h / 2 + a.top - wrap.top, h], x, y: top + h * 0.52, w, h, top, foot, r: clamp((w + h) / 4, 6 * u, 15 * u),
      mouth: { x: x + dir * Math.min(w * 0.24, 9 * u), y: top + h * 0.34 } };
  }

  // One place for all targets of a move that hits several: the middle between them.
  function middle(list) {
    const mean = (f) => list.reduce((n, A) => n + f(A), 0) / list.length;
    return { ...list[0], x: mean((A) => A.x), y: mean((A) => A.y), top: Math.min(...list.map((A) => A.top)), foot: Math.max(...list.map((A) => A.foot)), mouth: { x: mean((A) => A.mouth.x), y: mean((A) => A.mouth.y) } };
  }

  class Show {
    // o: { user, target (sides; also: the other targets of a move that hits several), el (the move's element), name, i / n (which hit of how many),
    //      result: 'hit' | 'miss' (the target dodges) | 'blocked' (it's shielded) | 'none' (it doesn't react) }
    constructor(o) {
      this.st = st; this.u = st.u; this.w = st.w; this.h = st.h;
      if (st.shows.size) pose({}); // measure the Pokémon where they stand
      Object.assign(this, { el: 'normal', name: '', i: 0, n: 1, result: 'hit' }, o);
      this.U = anchor(o.user); this.T = anchor(o.target);
      this.self = o.user === o.target;
      this.shaken = [this.T, ...(this.also || []).map((s) => anchor(s))]; // who moves when the target does
      if (this.shaken.length > 1) { const foes = this.shaken.filter((A) => A.side[0] !== o.user[0]); this.T = middle(foes.length ? foes : this.shaken); }
      if (!this.self && o.user[0] === o.target[0]) { // at its own partner: it turns that way
        const dir = Math.sign(this.T.x - this.U.x) || 1;
        this.U = { ...this.U, dir, mouth: { x: this.U.x + dir * Math.abs(this.U.mouth.x - this.U.x), y: this.U.mouth.y } };
      }
      this.c = 0; this.len = 0; this.layers = []; this.motions = []; this.sounds = []; this.log = [];
      if (this.result === 'miss' && !this.self) { // the attack goes past, over the target's shoulder
        const far = { x: this.U.dir * 13 * this.u, y: -7 * this.u };
        this.motions.push({ side: o.target, t: 0, d: 1500, u: this.u, o: this.T.o, at: (k) => ({ x: this.U.dir * -9 * swell(k, 0.15, 0.25) }) });
        this.T = { ...this.T, x: this.T.x + far.x, y: this.T.y + far.y, mouth: { x: this.T.mouth.x + far.x, y: this.T.mouth.y + far.y } };
      }
    }
    get still() { return this.result !== 'hit'; } // the target doesn't react
    wait(ms) { this.c += ms; return this; }
    // A layer draws itself: draw(ctx, k, ms) with k from 0 to 1. back: behind the Pokémon.
    add(t, d, draw, back = false) {
      t = Math.max(0, t + this.c);
      this.layers.push({ t, d, draw, back, on: this.now() });
      this.len = Math.max(this.len, t + d);
      return this;
    }
    // The unit and the places of the Pokémon at this point of the script. Every layer is drawn with those it was made
    // with: a scene has others than the battlefield, on phones above all.
    now() { return [this.u, this.U, this.T]; }
    with(on, go) { const old = this.now(); if (on) [this.u, this.U, this.T] = on; try { return go(); } finally { [this.u, this.U, this.T] = old; } }
    // Moves a Pokémon: at(k) → { x, y (units), r (degrees), s, sx, sy (scale), a (opacity), b (brightness), glow (color) }
    motion(who, t, d, at) {
      if (who === 'T' && this.still && !this.self) return this;
      t = Math.max(0, t + this.c);
      const A = who === 'T' ? this.T : this.U;
      for (const B of who === 'T' && this.shaken.length > 1 ? this.shaken : [A]) this.motions.push({ side: B.side, u: this.u, o: B.o, t, d, at, on: this.now() });
      this.len = Math.max(this.len, t + d);
      return this;
    }
    // Last in the first turn of Fly and the like: the last motion keeps its final pose until the show is over, so its
    // Pokémon isn't back for a moment before the battle hides it.
    gone() { const m = this.motions.at(-1), { d, at } = m; m.d = this.len - m.t; m.at = (k, ms) => at(Math.min(1, ms / d), ms); return this; }
    camera(t, d, at) { t = Math.max(0, t + this.c); this.motions.push({ side: 'cam', u: this.u, t, d, at, on: this.now() }); this.len = Math.max(this.len, t + d); return this; }
    snd(name, o = {}) { this.sounds.push({ name, ...o, t: Math.max(0, (o.t || 0) + this.c) }); return this; }

    // Plays faster (rate above 1) or slower. Light over the whole scene still takes its time.
    tempo(rate) { this.rate = rate; for (const l of this.layers) if (l.light) { l.d = Math.max(l.d, 600 * rate); this.len = Math.max(this.len, l.t + l.d); } return this; }
    // How long it is to watch, in ms.
    get time() { return this.len / (this.rate || 1); }

    // Plays it. Resolves a little before the last smoke is gone, so the battle keeps its pace.
    run() {
      this.start = performance.now(); this.bare = this.layers.some((l) => l.gpu);
      if (this.bare) st.arena.classList.add('bare');
      st.shows.add(this);
      if (!st.raf) st.raf = requestAnimationFrame(frame);
      const q = this.rate || 1; this.voice = Snd.start(q === 1 ? this.sounds : this.sounds.map((s) => ({ ...s, t: s.t / q, ...(s.d ? { d: s.d / q } : {}) })));
      return new Promise((resolve) => {
        const hold = Math.max(this.time - 220, this.time * 0.85);
        const end = setTimeout(resolve, hold / Fx.speed);
        this.gone = setTimeout(() => this.remove(), (this.time + 40) / Fx.speed);
        this.skip = () => { clearTimeout(end); Snd.stop(this.voice); this.remove(); resolve(); };
      });
    }
    remove() {
      clearTimeout(this.gone);
      st.shows.delete(this);
      if (this.cinema) st.arena.classList.remove('cinema');
      if (this.turnAt !== undefined) document.getElementById('pad-' + this.user).classList.remove('turned');
      if (this.bare) st.arena.classList.remove('bare');
      if (!st.shows.size) settle();
    }
    draw(ms) {
      if (this.cinema) st.arena.classList.toggle('cinema', ms > this.cinema[0] && ms < this.cinema[1]);
      if (this.turnAt !== undefined) document.getElementById('pad-' + this.user).classList.toggle('turned', ms >= this.turnAt); // its new look (forms.js)
      if (this.onHome && this.cinema && ms >= this.cinema[1]) { const go = this.onHome; this.onHome = null; pose({}); go(); } // the scene is over, but a curtain still hides the battlefield
      for (const l of this.layers) {
        if (l.gpu || ms < l.t || ms >= l.t + l.d) continue;
        const c = l.back ? st.bc : st.fc;
        c.save();
        this.with(l.on, () => l.draw(c, (ms - l.t) / l.d, ms - l.t));
        c.restore();
      }
    }
    // The layers of the graphics card that are on now. A layer's draw(plane, k, ms) may be behind and in front.
    drawGpu(plane, back, ms) { for (const l of this.layers) if (l.gpu && l.back === back && ms >= l.t && ms < l.t + l.d) this.with(l.on, () => l.draw(plane, (ms - l.t) / l.d, ms - l.t)); }
    onGpu(back, ms) { return this.layers.some((l) => l.gpu && l.back === back && ms >= l.t && ms < l.t + l.d); }
  }

  function frame() {
    st.raf = 0;
    const now = performance.now();
    if (!st.arena.isConnected) { st.shows.clear(); return; }
    if (st.planes && Fx.pace()) for (const p of st.planes) p.size(st.w, st.h, st.D);
    paint([...st.shows].map((s) => [s, (now - s.start) * Fx.speed * (s.rate || 1)]));
    if (st.shows.size) st.raf = requestAnimationFrame(frame);
  }
  // Draws the shows, each at its own time: [show, ms].
  function paint(list) {
    const sum = {};
    for (const c of [st.bc, st.fc]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, st.back.width, st.back.height); c.setTransform(st.D, 0, 0, st.D, 0, 0); }
    if (st.planes) st.planes.forEach((p, i) => {
      if (!list.some(([s, ms]) => s.onGpu(!i, ms))) { p.clear(); return; }
      p.begin(); for (const [s, ms] of list) s.drawGpu(p, !i, ms); p.end();
    });
    for (const [s, ms] of list) {
      s.draw(ms);
      for (const m of s.motions) {
        if (ms < m.t || ms >= m.t + m.d) continue;
        const v = s.with(m.on, () => m.at((ms - m.t) / m.d, ms - m.t)), t = (sum[m.side] = sum[m.side] || { x: 0, y: 0, r: 0, sx: 1, sy: 1, a: 1, b: 1, glow: null });
        t.x += (v.x || 0) * m.u; t.y += (v.y || 0) * m.u; t.o = m.o || t.o; t.r += v.r || 0;
        t.sx *= (v.s ?? 1) * (v.sx ?? 1); t.sy *= (v.s ?? 1) * (v.sy ?? 1);
        t.a *= v.a ?? 1; t.b *= v.b ?? 1; t.glow = v.glow || t.glow; t.warm = Math.max(t.warm || 0, v.warm || 0); t.haze = Math.max(t.haze || 0, v.haze || 0);
      }
    }
    pose(sum);
  }
  function pose(sum) {
    for (const side of ['p', 'e', 'p2', 'e2']) {
      const pad = document.getElementById('pad-' + side), v = sum[side];
      const wrap = pad && pad.querySelector('.spr-wrap'), box = pad && pad.querySelector('.float-box');
      if (!wrap || (!v && !wrap._posed)) continue;
      wrap._posed = !!v;
      if (v) wrap.style.transformOrigin = `${v.o[0].toFixed(1)}px ${v.o[1].toFixed(1)}px`;
      wrap.style.translate = v ? `${v.x.toFixed(1)}px ${(v.y + (v.o[2] / 2) * (1 - v.sy)).toFixed(1)}px` : '';
      wrap.style.rotate = v && v.r ? v.r.toFixed(1) + 'deg' : '';
      wrap.style.scale = v && (v.sx !== 1 || v.sy !== 1) ? `${v.sx.toFixed(3)} ${v.sy.toFixed(3)}` : '';
      wrap.style.opacity = v && v.a !== 1 ? v.a.toFixed(2) : '';
      wrap.classList.toggle('fx-free', !!v); // may leave its platform
      box.style.filter = v && (v.b !== 1 || v.glow || v.warm || v.haze) ? `${v.haze ? hazy(v.haze) : ''}${v.warm ? `sepia(${(v.warm * 0.75).toFixed(2)}) saturate(${(1 + v.warm * 1.9).toFixed(2)}) hue-rotate(${(v.warm * -5).toFixed(0)}deg) ` : ''}brightness(${v.b.toFixed(2)})${v.glow ? ` drop-shadow(0 0 ${(st.u * 0.8).toFixed(1)}px ${v.glow})` : ''}` : '';
    }
    const c = sum.cam, a = st.arena.style, s = c ? c.sx : 1;
    a.translate = c ? `${c.x.toFixed(1)}px ${c.y.toFixed(1)}px` : '';
    a.scale = s !== 1 ? s.toFixed(4) : '';
    // Zoomed in, only what is inside its own frame may show
    const cut = (size, to) => Math.max(0, size / 2 - (size / 2 + to) / s).toFixed(1) + 'px';
    a.clipPath = s !== 1 ? `inset(${cut(st.h, c.y)} ${cut(st.w, -c.x)} ${cut(st.h, -c.y)} ${cut(st.w, c.x)})` : '';
  }
  // Hot air: the Pokémon shimmers. How much, in pixels.
  function hazy(px) {
    let f = document.getElementById('fx-haze');
    if (!f) {
      st.arena.insertAdjacentHTML('beforeend', '<svg width="0" height="0" style="position:absolute"><filter id="fx-haze" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.06" numOctaves="1" seed="4" result="n"/><feOffset in="n" dy="0" result="m"/><feDisplacementMap in="SourceGraphic" in2="m" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter></svg>');
      f = document.getElementById('fx-haze');
    }
    f.lastElementChild.setAttribute('scale', px.toFixed(1)); f.children[1].setAttribute('dy', (-8 * Math.sin(performance.now() / 160)).toFixed(1));
    return 'url(#fx-haze) ';
  }
  function settle() {
    if (st.planes) for (const p of st.planes) p.clear();
    pose({});
    for (const c of [st.bc, st.fc]) { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, st.back.width, st.back.height); }
  }

  return { TAU, rnd, pick, clamp, lerp, smooth, easeOut, easeIn, swell, stage, anchor, paint, Show, speed: 1 }; // speed: 0.5 is slow motion (tools/fx-review.html)
})();
