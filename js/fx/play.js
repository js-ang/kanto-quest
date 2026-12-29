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
    if (Fx.Z[e.move]) return Fx.Z[e.move];
    return Fx.MAX[e.scene] || Fx.MAX[e.move] || Fx.MOVES[e.move] || Fx.MOVES.tackle;
  }
  const isScene = (e) => !!Fx.Z[e.move];

  // Your Pokémon as seen from the front, for the scenes of Z-Moves.
  async function addFront(url) {
    const box = document.querySelector('#pad-p .float-box');
    if (!box || !url) return null;
    const img = document.createElement('img');
    img.className = 'cine'; img.alt = '';
    const ready = new Promise((resolve) => { img.onload = () => resolve(true); img.onerror = () => resolve(false); setTimeout(() => resolve(false), 2500); });
    img.src = url;
    if (!(await ready)) return null; // then the scene shows its back
    img.style.setProperty('--nw', img.naturalWidth);
    box.appendChild(img);
    return img;
  }

  // Sets up a show. o: { user, target, e (the cue), i, n, result, weather }
  function build(script, o) {
    const e = o.e || {}, scene = isScene(e), result = scene && o.result && o.result !== 'hit' ? 'none' : o.result || 'hit';
    const show = new Fx.Show({ user: o.user, target: o.target, el: ELEMENT[e.mtype] || 'normal', name: e.name || '', i: o.i || 0, n: o.n || 1, result, wx: WEATHER_EL[o.weather] });
    script(show);
    if (result === 'blocked') { show.c = Math.max(0, (show.contact ?? show.len * 0.5) - 220); show.shield('T', e.big ? 'max' : 'light', { d: 900, style: e.big ? 'hex' : 'dome' }); }
    if (!scene && show.dim) show.dim.d = Math.max(show.dim.d, show.len - show.dim.t);
    else if (!scene && !show.log.some((x) => x.startsWith('sky'))) { // light shows better when the scene is a little darker
      show.c = 0; show.shade('#0a1030', { d: show.len, a: 0.34 }); show.layers.unshift(show.layers.pop());
    }
    return show;
  }
  // Runs one script. o: the same as above, and front (your Pokémon's picture for scenes), onShow(show)
  async function perform(script, o) {
    const e = o.e || {}, front = isScene(e) ? await addFront(o.front) : null;
    try {
      if (!Fx.stage()) return;
      const show = build(script, o);
      if (o.onShow) o.onShow(show);
      await show.run();
    } catch (err) {
      console.error('Animation of', e.move, err); // the battle goes on without it
    } finally {
      if (front) front.remove();
    }
  }

  return { ELEMENT, scriptOf, isScene, build, perform };
})());
