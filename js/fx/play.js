// Plays the animation of a move: finds its script (moves-*.js, scenes-*.js), sets the stage and runs it.

Object.assign(Fx, (() => {
  // A move's type → the element its effects are made of (art.js).
  const ELEMENT = {
    Normal: 'normal', Fire: 'fire', Water: 'water', Grass: 'grass', Electric: 'elec', Ice: 'ice', Fighting: 'fight', Poison: 'poison',
    Ground: 'ground', Flying: 'fly', Psychic: 'psy', Bug: 'bug', Rock: 'rock', Ghost: 'ghost', Dragon: 'dragon', Dark: 'dark', Steel: 'steel', Fairy: 'fairy',
  };
  const WEATHER_EL = { sun: 'fire', rain: 'water', sand: 'rock', hail: 'ice', snow: 'ice' }; // Weather Ball

  // e: a cue from the battle engine, with move, scene, big and mtype.
  function scriptOf(e) {
    if (Fx.RICH[e.move] && Fx.gpu()) return Fx.RICH[e.move];
    if (Fx.Z[e.move]) return Fx.Z[e.move];
    return Fx.MAX[e.scene] || Fx.MAX[e.move] || Fx.MOVES[e.move] || Fx.MOVES.tackle;
  }
  const isScene = (e, script) => !!Fx.Z[e.move] || !!(script && script.scene);
  // The Z-Power before a Z-Move, in the look of that move. next: its cue.
  const zpowerOf = (next) => (next && Fx.RICH[next.move] && Fx.gpu() && Fx.RICH[next.move.replace('z-', 'zpower-')]) || Fx.zpower;

  // A Pokémon as seen from the front, for scenes: yours, or both looks of one that changes (next: the new one).
  async function addFront(url, side = 'p', next = false) {
    const box = document.querySelector(`#pad-${side} .float-box`);
    if (!box || !url) return null;
    const img = document.createElement('img');
    img.className = next ? 'cine next' : 'cine'; img.alt = '';
    const ready = new Promise((resolve) => { img.onload = () => resolve(true); img.onerror = () => resolve(false); setTimeout(() => resolve(false), 2500); });
    img.src = url;
    if (!(await ready)) return null; // then the scene shows its back
    img.style.setProperty('--nw', img.naturalWidth);
    box.appendChild(img);
    return img;
  }

  // Sets up a show. o: { user, target, e (the cue), i, n, result, weather }. In double battles also: its other targets that
  // react, and shielded: those that are protected.
  function build(script, o) {
    const e = o.e || {}, scene = isScene(e, script), result = scene && o.result && o.result !== 'hit' ? 'none' : o.result || 'hit';
    const show = new Fx.Show({ user: o.user, target: o.target, also: scene ? [] : o.also, el: ELEMENT[e.mtype] || 'normal', name: e.name || '', i: o.i || 0, n: o.n || 1, result, spot: o.spot, caughtIn: o.caughtIn, wx: WEATHER_EL[o.weather] });
    script(show);
    if (result === 'blocked') { show.c = Math.max(0, (show.contact ?? show.len * 0.5) - 220); show.shield('T', e.big ? 'max' : 'light', { d: 900, style: e.big ? 'hex' : 'dome' }); }
    for (const s of (!scene && result !== 'blocked' && o.shielded) || []) { // next to a target that is hit
      const c = show.c; show.c = Math.max(0, (show.contact ?? show.len * 0.5) - 220);
      show.with([show.u, show.U, Fx.anchor(s)], () => show.shield('T', 'light', { d: 900, style: 'dome' })); show.c = c;
    }
    if (!scene && show.dim) show.dim.d = Math.max(show.dim.d, show.len - show.dim.t);
    else if (!scene && !show.log.some((x) => x.startsWith('sky'))) { // light shows better when the scene is a little darker
      show.c = 0; show.shade('#0a1030', { d: show.len, a: 0.34 }); show.layers.unshift(show.layers.pop());
    }
    // About 1.5 seconds for a move: long ones play faster, very short ones slower. Each hit of a move with many stays short.
    if (!scene && !e.big && show.n === 1) show.tempo(show.len > 1600 ? Math.min(show.len / 1600, 1.5) : show.len < 1100 ? Math.max(show.len / 1100, 0.75) : 1);
    return show;
  }
  // Runs one script. o: the same as above, and front (your Pokémon's picture for scenes), onShow(show). For a change of form
  // (forms.js): looks: its [old, new] picture, spot: where its Tera Jewel is in the new one, caughtIn: its ball, change(): does it on the battlefield. That is called in any case, once.
  async function perform(script, o) {
    const e = o.e || {}, pics = await Promise.all(o.looks ? o.looks.map((url, i) => addFront(url, o.user, i > 0)) : isScene(e, script) ? [addFront(o.front, o.frontSide)] : []);
    // Only two Pokémon are in a scene. In double battles the others wait outside.
    const away = isScene(e, script) || o.looks ? [...document.querySelectorAll('.battle.double .pad')].filter((pad) => ![o.user, o.target].some((s) => pad.id === 'pad-' + s)) : [];
    for (const pad of away) pad.classList.add('away');
    let changed; const change = () => (changed = changed || Promise.resolve(o.change && o.change()));
    try {
      if (!Fx.stage() || (o.looks && !pics.every(Boolean))) return;
      const show = build(script, o);
      if (o.change) show.onHome = change;
      if (o.onShow) o.onShow(show);
      await show.run();
    } catch (err) {
      console.error('Animation of', e.move, err); // the battle goes on without it
    } finally {
      for (const p of pics) if (p) p.remove();
      for (const pad of away) pad.classList.remove('away');
      await change();
    }
  }

  // A shiny Pokémon comes out: stars of light twinkle in a ring around it, then fly off.
  const shiny = (f) => {
    f.shade('#0a1030', { d: 1150, a: 0.2 });
    const R = Math.max(12, (f.U.r / f.u) * 1.1);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
      f.icon(i % 2 ? 'spark' : 'star', { at: 'U', dx: Math.cos(a) * R, dy: Math.sin(a) * R * 0.9, s: i % 2 ? 4.6 : 3.4, e: 'light', t: i * 55, d: 560, move: i % 2 ? 'pop' : 'spin' });
    }
    f.burst('U', 'light', { t: 430, n: 24, k: 'spark', sp: 34, s: 2.6, d: 700, g: 6 }).burst('U', 'light', { t: 470, n: 10, k: 'star', sp: 28, s: 2.4, d: 680, g: 10 });
    f.snd('chime', { p: 1.35 }).snd('chime', { t: 400, p: 1.8 });
  };

  return { ELEMENT, scriptOf, zpowerOf, isScene, build, perform, shiny };
})());
