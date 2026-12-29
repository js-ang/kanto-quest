// Sound effects for moves, made in code with Web Audio (no sound files). The button in battle turns them off.

const Snd = (() => {
  const KEY = 'kanto-quest-sound';
  let on = true, ac = null, master = null, hiss = null;
  try { on = localStorage.getItem(KEY) !== 'off'; } catch (e) { /* storage unavailable */ }

  function ready() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!on || !AC) return false;
    if (!ac) {
      ac = new AC();
      const soft = ac.createDynamicsCompressor(); // keeps many sounds at once from getting too loud
      master = ac.createGain(); master.gain.value = 0.32;
      master.connect(soft); soft.connect(ac.destination);
      hiss = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = hiss.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
    return true;
  }
  const R = (a, b) => a + Math.random() * (b - a);
  // Volume from 0 up to g and back to 0, over d seconds. a: how long it takes to rise.
  function env(v, t, d, g, a) {
    const n = ac.createGain();
    n.gain.setValueAtTime(0.0001, t);
    n.gain.exponentialRampToValueAtTime(Math.max(g, 0.001), t + a);
    n.gain.exponentialRampToValueAtTime(0.0001, t + d);
    n.connect(v);
    return n;
  }
  const sweep = (p, f, t, d) => f.forEach((x, i) => (i ? p.exponentialRampToValueAtTime(x, t + (d * i) / (f.length - 1)) : p.setValueAtTime(x, t)));
  // Noise through a filter that sweeps over the frequencies f, and a plain tone that does the same.
  function noise(v, t, d, f, { type = 'bandpass', q = 0.8, g = 0.5, a = 0.01 } = {}) {
    const s = ac.createBufferSource(), k = ac.createBiquadFilter();
    s.buffer = hiss; s.loop = true;
    k.type = type; k.Q.value = q; sweep(k.frequency, f, t, d);
    s.connect(k); k.connect(env(v, t, d, g, Math.min(a, d / 2)));
    s.start(t, R(0, 1.5)); s.stop(t + d + 0.02);
  }
  function tone(v, t, d, f, { w = 'sine', g = 0.3, a = 0.01, vib = 0, rate = 7 } = {}) {
    const s = ac.createOscillator();
    s.type = w; sweep(s.frequency, f, t, d);
    if (vib) { const l = ac.createOscillator(), n = ac.createGain(); l.frequency.value = rate; n.gain.value = vib; l.connect(n); n.connect(s.frequency); l.start(t); l.stop(t + d); }
    s.connect(env(v, t, d, g, Math.min(a, d / 2)));
    s.start(t); s.stop(t + d + 0.02);
  }

  // (v: where to play, t: when, d: seconds, p: pitch, 1 = normal)
  const VOICES = {
    fire(v, t, d, p) { noise(v, t, d, [300 * p, 1100 * p, 380 * p], { q: 0.5, g: 0.75, a: 0.08 }); noise(v, t, d, [150, 260, 90], { type: 'lowpass', g: 0.8, a: 0.05 }); },
    water(v, t, d, p) { noise(v, t, d, [700 * p, 1500 * p, 600 * p], { q: 0.7, g: 0.5, a: 0.06 }); for (let i = 0; i < d * 9; i++) tone(v, t + R(0, d * 0.85), 0.07, [R(400, 700) * p, R(800, 1300) * p], { g: 0.07 }); },
    bubble(v, t, d, p) { for (let i = 0; i < Math.max(4, d * 14); i++) tone(v, t + R(0, d * 0.9), 0.06, [R(300, 600) * p, R(900, 1500) * p], { g: 0.16 }); },
    zap(v, t, d, p) { for (let i = 0; i < d * 22; i++) { const at = t + i / 22 + R(0, 0.02); tone(v, at, 0.05, [R(500, 1800) * p, R(120, 500) * p], { w: 'sawtooth', g: 0.13 }); } noise(v, t, d, [4200 * p, 2400 * p], { type: 'highpass', g: 0.16 }); },
    thunder(v, t, d, p) { noise(v, t, 0.18, [6000 * p, 900 * p], { type: 'highpass', g: 0.5, a: 0.004 }); noise(v, t + 0.04, d, [700 * p, 70], { type: 'lowpass', g: 1.1 }); },
    ice(v, t, d, p) { for (let i = 0; i < 4 + d * 6; i++) tone(v, t + R(0, d * 0.7), 0.3, [R(1700, 3600) * p], { g: 0.07 }); noise(v, t, d, [5200 * p, 3200 * p], { type: 'highpass', g: 0.12, a: 0.05 }); },
    shatter(v, t, d, p) { noise(v, t, 0.25, [7000 * p, 2500 * p], { type: 'highpass', g: 0.5, a: 0.003 }); for (let i = 0; i < 12; i++) tone(v, t + R(0, d * 0.6), 0.2, [R(1900, 5200) * p], { g: 0.07 }); },
    wind(v, t, d, p) { noise(v, t, d, [280 * p, 900 * p, 320 * p], { q: 2.6, g: 1, a: d * 0.3 }); },
    whoosh(v, t, d, p) { noise(v, t, Math.max(d, 0.18), [350 * p, 2300 * p, 500 * p], { q: 1.4, g: 0.7, a: d * 0.4 }); },
    slash(v, t, d, p) { noise(v, t, 0.16, [6500 * p, 1700 * p], { q: 1.1, g: 0.8, a: 0.01 }); tone(v, t, 0.12, [2600 * p, 900 * p], { w: 'triangle', g: 0.09 }); },
    hit(v, t, d, p) { noise(v, t, 0.12, [2600 * p, 260 * p], { type: 'lowpass', g: 1, a: 0.003 }); tone(v, t, 0.17, [230 * p, 52], { g: 0.7, a: 0.004 }); },
    thud(v, t, d, p) { tone(v, t, 0.34, [140 * p, 34], { g: 1, a: 0.005 }); noise(v, t, 0.2, [600 * p, 90], { type: 'lowpass', g: 0.8, a: 0.004 }); },
    boom(v, t, d, p) { noise(v, t, Math.max(0.9, d), [1500 * p, 240, 50], { type: 'lowpass', g: 1.3, a: 0.01 }); tone(v, t, Math.max(0.8, d), [110 * p, 26], { g: 1, a: 0.01 }); },
    quake(v, t, d, p) { noise(v, t, d, [90 * p, 160 * p, 60 * p], { type: 'lowpass', q: 3, g: 1.6, a: 0.08 }); },
    rock(v, t, d, p) { for (let i = 0; i < 2 + d * 7; i++) { const at = t + R(0, d * 0.8); noise(v, at, 0.13, [R(500, 1100) * p, 130], { type: 'lowpass', g: 0.7, a: 0.003 }); } },
    metal(v, t, d, p) { for (const m of [1, 1.52, 2.41, 3.37]) tone(v, t, Math.max(0.5, d) / m ** 0.5, [620 * p * m], { w: 'triangle', g: 0.16 / m, a: 0.003 }); noise(v, t, 0.05, [5000], { type: 'highpass', g: 0.35, a: 0.002 }); },
    beam(v, t, d, p) { tone(v, t, d, [320 * p, 520 * p, 420 * p], { w: 'sawtooth', g: 0.12, a: 0.05, vib: 14, rate: 19 }); tone(v, t, d, [160 * p, 200 * p], { w: 'square', g: 0.08, a: 0.05 }); noise(v, t, d, [2400 * p, 1500 * p], { q: 1.5, g: 0.22, a: 0.06 }); },
    charge(v, t, d, p) { tone(v, t, d, [180 * p, 900 * p], { w: 'triangle', g: 0.2, a: d * 0.7, vib: 12, rate: 14 }); noise(v, t, d, [500 * p, 3500 * p], { q: 3, g: 0.2, a: d * 0.8 }); },
    psy(v, t, d, p) { tone(v, t, d, [520 * p, 760 * p, 430 * p], { g: 0.24, a: 0.06, vib: 60, rate: 9 }); tone(v, t, d, [783 * p, 1130 * p, 650 * p], { g: 0.1, a: 0.06, vib: 45, rate: 6 }); },
    ghost(v, t, d, p) { tone(v, t, d, [340 * p, 210 * p, 260 * p], { g: 0.24, a: d * 0.3, vib: 16, rate: 5 }); tone(v, t, d, [355 * p, 150 * p], { w: 'triangle', g: 0.16, a: d * 0.3, vib: 10, rate: 4 }); noise(v, t, d, [500, 260], { q: 4, g: 0.35, a: d * 0.4 }); },
    goo(v, t, d, p) { for (let i = 0; i < 3 + d * 6; i++) tone(v, t + R(0, d * 0.8), 0.13, [R(130, 260) * p, R(60, 110) * p], { g: 0.36 }); noise(v, t, d, [420 * p, 180 * p], { type: 'lowpass', g: 0.45, a: 0.04 }); },
    chime(v, t, d, p) { [1, 1.25, 1.5, 2, 2.5].forEach((m, i) => tone(v, t + i * 0.06, 0.4, [880 * p * m], { g: 0.1 })); },
    buff(v, t, d, p) { [1, 1.25, 1.5, 2].forEach((m, i) => tone(v, t + i * 0.08, 0.26, [330 * p * m, 350 * p * m], { w: 'triangle', g: 0.2 })); },
    debuff(v, t, d, p) { [2, 1.5, 1.2, 1].forEach((m, i) => tone(v, t + i * 0.09, 0.26, [300 * p * m, 260 * p * m], { w: 'triangle', g: 0.22 })); },
    heal(v, t, d, p) { [1, 1.5, 2, 3].forEach((m, i) => tone(v, t + i * 0.12, 0.5, [440 * p * m], { g: 0.13, a: 0.04 })); },
    song(v, t, d, p) { [1, 1.2, 1.5, 1.33, 1.2, 1].forEach((m, i) => tone(v, t + (i * d) / 6, d / 5, [587 * p * m], { g: 0.16, a: 0.03, vib: 8 })); },
    roar(v, t, d, p) { tone(v, t, d, [130 * p, 210 * p, 80 * p], { w: 'sawtooth', g: 0.36, a: 0.05, vib: 24, rate: 27 }); noise(v, t, d, [500 * p, 950 * p, 300 * p], { q: 1, g: 0.7, a: 0.05 }); },
    screech(v, t, d, p) { tone(v, t, d, [1500 * p, 2100 * p, 1300 * p], { w: 'sawtooth', g: 0.09, a: 0.04, vib: 150, rate: 31 }); noise(v, t, d, [3200 * p, 4400 * p], { q: 3, g: 0.25, a: 0.04 }); },
    pop(v, t, d, p) { tone(v, t, 0.09, [420 * p, 1150 * p], { g: 0.3, a: 0.004 }); },
    coin(v, t, d, p) { tone(v, t, 0.07, [1319 * p], { w: 'square', g: 0.09 }); tone(v, t + 0.07, 0.32, [1760 * p], { w: 'square', g: 0.09 }); },
    snore(v, t, d, p) { noise(v, t, d * 0.6, [150 * p, 420 * p], { q: 3, g: 1.1, a: d * 0.3 }); tone(v, t + d * 0.6, d * 0.4, [520 * p, 320 * p], { g: 0.12, a: 0.05 }); },
    buzz(v, t, d, p) { tone(v, t, d, [190 * p, 230 * p, 180 * p], { w: 'sawtooth', g: 0.2, a: 0.04, vib: 30, rate: 40 }); tone(v, t, d, [382 * p, 455 * p, 365 * p], { w: 'square', g: 0.07, a: 0.04, vib: 40, rate: 36 }); },
    warp(v, t, d, p) { tone(v, t, d, [900 * p, 120 * p], { g: 0.28, a: 0.02, vib: 50, rate: 12 }); },
  };

  // Plays a list of { name, t, d (ms), p (pitch), v (volume) }. Returns what stop() needs to silence them early.
  function start(list) {
    if (!list.length || !ready()) return null;
    const v = ac.createGain();
    v.connect(master);
    const now = ac.currentTime + 0.02;
    for (const s of list) {
      const g = ac.createGain(); g.gain.value = s.v ?? 1; g.connect(v);
      VOICES[s.name](g, now + s.t / 1000, (s.d || 400) / 1000, s.p || 1);
    }
    return v;
  }
  function stop(v) { if (v) { v.gain.setTargetAtTime(0, ac.currentTime, 0.03); setTimeout(() => v.disconnect(), 200); } }
  function toggle() {
    on = !on;
    if (!on && ac) ac.suspend();
    try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* storage unavailable */ }
    return on;
  }
  return { start, stop, toggle, VOICES, get on() { return on; } };
})();
