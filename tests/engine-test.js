// Headless sanity test for the data and battle engine. Run: node tests/engine-test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = vm.createContext({ console, Math, Date, JSON, Set, Map });
for (const f of ['data/types.js', 'data/pokemon.js', 'data/moves.js', 'data/gimmicks.js', 'data/world.js', 'engine/core.js', 'engine/battle.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx, { filename: f });
}
const run = (code) => vm.runInContext(code, ctx);
let failures = 0;
const check = (ok, msg) => { if (!ok) { failures++; console.log('FAIL:', msg); } };

const result = run(`(() => {
  const out = { problems: [] };
  // 1. Data integrity
  if (POKEMON.length !== 152) out.problems.push('expected 151 Pokémon, got ' + (POKEMON.length - 1));
  for (const p of POKEMON.slice(1)) {
    for (const t of p.types) if (!TYPE_CHART[t]) out.problems.push(p.name + ' has unknown type ' + t);
    for (const e of p.evolutions) if (!POKEMON[e.to]) out.problems.push(p.name + ' evolves into missing id ' + e.to);
    const ls = learnsetOf(p.id);
    if (!ls.length) out.problems.push(p.name + ' has no moves');
    for (const [lv, m] of ls) if (!MOVES[m]) out.problems.push(p.name + ' learns unknown move ' + m);
  }
  for (const g of [...GYMS, ...ELITE_FOUR]) for (const [id] of g.team) if (!POKEMON[id]) out.problems.push(g.leader + ' bad id ' + id);

  // 2. Every Pokémon obtainable (starters are given, so all 151 should be in some location or legendary slot)
  const obtainable = new Set();
  for (const l of LOCATIONS) {
    for (const p of locationPool(l)) obtainable.add(p.id);
    if (l.legendary) obtainable.add(l.legendary.id);
    if (l.legendary2) obtainable.add(l.legendary2.id);
  }
  out.missing = POKEMON.slice(1).filter(p => !obtainable.has(p.id)).map(p => p.name);

  // 3. Encounter distribution on Route 1 and Cerulean Cave
  const dist = (loc, n) => { const c = {}; for (let i = 0; i < n; i++) { const m = rollEncounter(loc, new Set()); c[POKEMON[m.id].name] = (c[POKEMON[m.id].name] || 0) + 1; } return Object.entries(c).sort((a,b)=>b[1]-a[1]); };
  out.route1 = dist(LOCATIONS[0], 5000);
  const cave = dist(LOCATIONS.find(l => l.id === 'ceruleancave'), 20000);
  out.caveTop = cave.slice(0, 5);
  out.caveRare = cave.filter(([n]) => ['Mewtwo','Mew','Dragonite','Snorlax','Pidgey','Caterpie'].includes(n));
  out.legendChance = LOCATIONS.filter(l => l.legendary).map(l => l.name + ': ' + legendaryChance(l).toFixed(3) + '%');
  // Legendary must be rarer than every regular species in its location
  for (const l of LOCATIONS.filter(l => l.legendary)) {
    const pool = locationPool(l); const tot = pool.reduce((s, p) => s + encounterWeight(p), 0);
    const rarest = Math.min(...pool.map(p => encounterWeight(p) / tot)) * 100;
    if (legendaryChance(l) > rarest) out.problems.push(l.name + ' legendary not rarest');
  }

  // 4. Random battles: no crashes, always terminate
  let turns = 0, results = {};
  for (let i = 0; i < 1500; i++) {
    const rid = () => 1 + Math.floor(Math.random() * 151);
    const lv = 5 + Math.floor(Math.random() * 60);
    const party = [createPokemon(rid(), lv), createPokemon(rid(), lv), createPokemon(rid(), lv)];
    const enemy = [createPokemon(rid(), lv), createPokemon(rid(), lv)];
    const kind = i % 2 ? 'wild' : 'trainer';
    const b = new Battle({ kind, playerParty: party, enemyParty: kind === 'wild' ? [enemy[0]] : enemy, trainer: { title: 'Tester' }, bag: { pokeball: 50, potion: 5 } });
    let n = 0;
    while (b.state !== 'over' && n < 400) {
      n++;
      if (b.state === 'forceSwitch') { b.turn({ type: 'switch', idx: party.findIndex(m => m.hp > 0) }); continue; }
      const r = Math.random();
      if (kind === 'wild' && r < 0.08) b.turn({ type: 'ball', item: 'pokeball' });
      else if (r < 0.1 && b.bag.potion > 0) b.turn({ type: 'item', item: 'potion', target: b.sides.p.active });
      else if (r < 0.13) {
        const idx = party.findIndex((m, j) => m.hp > 0 && j !== b.sides.p.active);
        if (idx >= 0) b.turn({ type: 'switch', idx }); else b.turn({ type: 'move', idx: 0 });
      } else {
        const moves = b.movesOf('p');
        const usable = moves.map((m, j) => j).filter(j => moves[j].pp > 0);
        b.turn({ type: 'move', idx: usable.length ? usable[Math.floor(Math.random() * usable.length)] : -1 });
      }
      for (const e of b.events) if (e.t === 'msg' && /undefined|NaN/.test(e.text)) out.problems.push('bad text: ' + e.text);
    }
    if (b.state !== 'over') out.problems.push('battle did not finish: ' + party.map(monName) + ' vs ' + enemy.map(monName));
    for (const m of [...party, ...enemy]) if (!(m.hp >= 0 && m.hp <= m.stats.hp) || Number.isNaN(m.hp)) out.problems.push('bad hp ' + monName(m) + ' ' + m.hp);
    turns += n; results[b.result] = (results[b.result] || 0) + 1;
  }
  out.avgTurns = (turns / 1500).toFixed(1);
  out.results = results;

  // 4b. Gimmicks: random battles where both sides can Mega Evolve, use Z-Moves, Dynamax or Terastallize.
  const allKeys = { mega: true, z: true, dmax: true, tera: true };
  const megaIds = Object.keys(MEGA_FORMS), zIds = Object.keys(ITEMS).filter(k => ITEMS[k].kind === 'zcrystal');
  const gimmickUse = { mega: 0, z: 0, dmax: 0, tera: 0, weather: 0, terrain: 0 };
  for (let i = 0; i < 800; i++) {
    const lv = 20 + Math.floor(Math.random() * 60);
    const mk = () => {
      if (Math.random() < 0.4) { const st = megaIds[Math.floor(Math.random() * megaIds.length)]; const m = createPokemon(MEGA_FORMS[st].species, lv); m.item = st; return m; }
      const m = createPokemon(1 + Math.floor(Math.random() * 151), lv);
      if (Math.random() < 0.5) m.item = zIds[Math.floor(Math.random() * zIds.length)];
      return m;
    };
    const party = [mk(), mk(), mk()], enemy = [mk(), mk(), mk()];
    const types = ['mega', 'z', 'dmax', 'tera'];
    const g = types[Math.floor(Math.random() * 4)];
    const b = new Battle({ kind: 'trainer', playerParty: party, enemyParty: enemy, trainer: { title: 'Boss', gimmick: { type: g, slot: 0, tera: 'Fairy' } }, bag: { potion: 2 }, keys: allKeys });
    let n = 0;
    while (b.state !== 'over' && n < 400) {
      n++;
      if (b.state === 'forceSwitch') { b.turn({ type: 'switch', idx: party.findIndex(m => m.hp > 0) }); continue; }
      const moves = b.movesOf('p');
      const usable = moves.map((m, j) => j).filter(j => moves[j].pp > 0);
      const opts = b.gimmicksFor('p');
      const gim = opts.length && Math.random() < 0.5 ? opts[Math.floor(Math.random() * opts.length)] : null;
      let idx = usable.length ? usable[Math.floor(Math.random() * usable.length)] : -1;
      if (gim === 'z') idx = moves.findIndex(m => m.pp > 0 && b.zMove('p', MOVES[m.id]));
      if (Math.random() < 0.05) { const s = party.findIndex((m, j) => m.hp > 0 && j !== b.sides.p.active); if (s >= 0) { b.turn({ type: 'switch', idx: s }); continue; } }
      b.turn({ type: 'move', idx, gimmick: gim });
      for (const e of b.events) {
        if (e.t === 'msg' && /undefined|NaN|null/.test(e.text)) out.problems.push('bad gimmick text: ' + e.text);
        if (e.t === 'mega') gimmickUse.mega++; if (e.t === 'zpower') gimmickUse.z++; if (e.t === 'dmax' && e.on) gimmickUse.dmax++; if (e.t === 'tera') gimmickUse.tera++;
        if (e.t === 'field' && e.weather) gimmickUse.weather++; if (e.t === 'field' && e.terrain) gimmickUse.terrain++;
      }
      for (const side of ['p', 'e']) { const m = b.active(side); if (!(m.hp >= 0 && m.hp <= m.stats.hp)) out.problems.push('gimmick hp out of range ' + monName(m) + ' ' + m.hp + '/' + m.stats.hp); }
    }
    if (b.state !== 'over') out.problems.push('gimmick battle did not finish');
    for (const m of [...party, ...enemy]) {
      if (m._mega || m._dmax || m._tera) out.problems.push('battle-only form left on ' + POKEMON[m.id].name);
      if (!(m.hp >= 0 && m.hp <= m.stats.hp)) out.problems.push('bad hp after gimmick battle ' + POKEMON[m.id].name + ' ' + m.hp + '/' + m.stats.hp);
    }
  }
  out.gimmickUse = gimmickUse;
  for (const [k, v] of Object.entries(gimmickUse)) if (!v) out.problems.push('gimmick never happened: ' + k);

  // 4c. Gimmick numbers and rules
  const eq = (a, b, what) => { if (a !== b) out.problems.push(what + ': expected ' + b + ', got ' + a); };
  eq(zPower(MOVES.flamethrower), 175, 'Z power of Flamethrower'); eq(zPower(MOVES.hydropump), 185, 'Z power of Hydro Pump');
  eq(maxPower(MOVES.flamethrower), 130, 'Max power of Flamethrower'); eq(maxPower(MOVES.closecombat), 95, 'Max power of Close Combat');
  eq(maxPower(MOVES.ember), 90, 'Max power of Ember'); eq(maxPower(MOVES.gigaimpact), 150, 'Max power of Giga Impact');
  eq(typeEffectiveness('Dragon', ['Fairy']), 0, 'Dragon vs Fairy'); eq(typeEffectiveness('Ghost', ['Steel']), 1, 'Ghost vs Steel');
  eq(typeEffectiveness('Fairy', ['Dragon', 'Fighting']), 4, 'Fairy vs Dragon/Fighting'); eq(typeEffectiveness('Poison', ['Fairy']), 2, 'Poison vs Fairy');
  {
    const z = createPokemon(6, 50); z.item = 'charizarditex';
    const b = new Battle({ kind: 'trainer', playerParty: [z], enemyParty: [createPokemon(3, 50)], trainer: { title: 'T' }, bag: {}, keys: allKeys });
    const atkBefore = z.stats.atk; b.activate('p', 'mega');
    eq(b.types('p').join('/'), 'Fire/Dragon', 'Mega Charizard X types'); if (!(z.stats.atk > atkBefore)) out.problems.push('Mega did not raise Attack');
    eq(b.canGimmick('p', 'tera'), false, 'second gimmick in one battle');
    b.end('win'); eq(z.stats.atk, atkBefore, 'stats after Mega reverts');
  }
  {
    const c = createPokemon(6, 50), v = createPokemon(3, 50);
    const b = new Battle({ kind: 'trainer', playerParty: [c], enemyParty: [v], trainer: { title: 'T' }, bag: {}, keys: allKeys });
    eq(b.stab('p', MOVES.flamethrower), 1.5, 'normal STAB');
    c._tera = 'Fire'; eq(b.stab('p', MOVES.flamethrower), 2, 'Tera STAB on own type'); eq(b.types('p').join(), 'Fire', 'Tera defensive type');
    c._tera = 'Water'; eq(b.stab('p', MOVES.flamethrower), 1.5, 'original STAB kept after Tera'); eq(b.stab('p', MOVES.watergun), 1.5, 'new Tera type STAB');
    delete c._tera;
    const plain = b.calcDamage('p', 'e', MOVES.flamethrower, { roll: 1 }).dmg;
    b.field.weather = 'sun'; const sun = b.calcDamage('p', 'e', MOVES.flamethrower, { roll: 1 }).dmg;
    b.field.weather = 'rain'; const rain = b.calcDamage('p', 'e', MOVES.flamethrower, { roll: 1 }).dmg;
    if (!(sun > plain && rain < plain)) out.problems.push('weather damage wrong ' + [plain, sun, rain]);
    b.field.weather = null;
    const hp = c.hp; b.activate('p', 'dmax'); eq(c.hp, hp * 2, 'Dynamax doubles HP'); eq(b.moveFor('p', 0).max, true, 'moves become Max Moves');
    b.endDynamax('p', true); eq(c.hp, hp, 'HP after Dynamax ends');
  }
  {
    const pika = createPokemon(25, 40); pika.item = 'pikaniumz';
    pika.moves = [{ id: 'volttackle', pp: 15 }, { id: 'thunderbolt', pp: 15 }];
    const foe = createPokemon(143, 60);
    const b = new Battle({ kind: 'trainer', playerParty: [pika], enemyParty: [foe], trainer: { title: 'T' }, bag: {}, keys: allKeys });
    eq(b.zMove('p', MOVES.volttackle).name, 'Catastropika', 'Pikanium Z move'); eq(b.zMove('p', MOVES.thunderbolt), null, 'Pikanium Z only upgrades Volt Tackle');
    const ev = b.turn({ type: 'move', idx: 0, gimmick: 'z' });
    if (!ev.some(e => e.t === 'msg' && e.text.includes('used Catastropika'))) out.problems.push('Catastropika not used');
    eq(b.used.p, true, 'Z-Move uses up the gimmick');
    const zap = createPokemon(6, 50); zap.item = 'firiumz'; zap.moves = [{ id: 'flamethrower', pp: 15 }];
    const b2 = new Battle({ kind: 'trainer', playerParty: [zap], enemyParty: [createPokemon(1, 50)], trainer: { title: 'T' }, bag: {}, keys: allKeys });
    eq(b2.moveFor('p', 0, 'z').name, 'Inferno Overdrive', 'Firium Z move'); eq(b2.moveFor('p', 0, 'z').pow, 175, 'Inferno Overdrive power');
    const b3 = new Battle({ kind: 'trainer', playerParty: [zap], enemyParty: [createPokemon(1, 50)], trainer: { title: 'T' }, bag: {}, keys: {} });
    eq(b3.canGimmick('p', 'z'), false, 'Z-Move needs the Z-Ring');
  }
  // Data for rewards, challenges and boss gimmicks
  for (const g of [...GYMS, ...ELITE_FOUR]) {
    for (const it of rewardItems(g.rewards, 4)) if (!ITEMS[it]) out.problems.push(g.leader + ' rewards unknown item ' + it);
    if (g.gimmick) {
      const mon = createPokemon(g.team[g.gimmick.slot][0], g.team[g.gimmick.slot][1]);
      if (g.gimmick.item) mon.item = g.gimmick.item;
      const b = new Battle({ kind: 'trainer', playerParty: [createPokemon(1, 50)], enemyParty: g.team.map(([id, lv], i) => i === g.gimmick.slot ? mon : createPokemon(id, lv)), trainer: { title: g.leader, gimmick: g.gimmick }, bag: {}, keys: allKeys });
      b.sides.e.active = g.gimmick.slot;
      if (!b.canGimmick('e', g.gimmick.type)) out.problems.push(g.leader + ' cannot use their ' + g.gimmick.type);
    }
  }
  for (const c of CHALLENGES) {
    if (!ITEMS[c.reward]) out.problems.push('challenge reward missing ' + c.reward);
    if (!LOCATIONS.find(l => l.id === c.loc)) out.problems.push('challenge location missing ' + c.loc);
    if (!ITEMS[c.needs]) out.problems.push('challenge needs unknown ' + c.needs);
    for (const [id] of c.team) if (!POKEMON[id]) out.problems.push('challenge bad id ' + id);
  }
  const rewarded = new Set([...CHALLENGES.map(c => c.reward), ...[...GYMS, ...ELITE_FOUR].flatMap(g => rewardItems(g.rewards, 4)), ...shopOrder(4), ...STARTER_STONES[1], ...STARTER_STONES[7]]);
  for (const k of Object.keys(ITEMS)) if (['mega', 'zcrystal', 'key'].includes(ITEMS[k].kind) && !rewarded.has(k)) out.problems.push('no way to get ' + ITEMS[k].name);
  for (const z of Object.values(Z_EXCLUSIVE)) if (!learnsetOf(z.species).some(([, m]) => m === z.from)) out.problems.push(POKEMON[z.species].name + " can't learn " + z.from);

  // 5. Damage sanity: L50 Charizard Flamethrower vs L50 Venusaur
  const c = createPokemon(6, 50), v = createPokemon(3, 50);
  const b = new Battle({ kind: 'wild', playerParty: [c], enemyParty: [v], bag: {} });
  const d = b.calcDamage('p', 'e', MOVES.flamethrower, { roll: 1 });
  out.charVsVenu = d.dmg + ' / ' + v.stats.hp + ' HP (x' + d.eff + ')';

  // 6. XP & level-up & evolution
  const s = createPokemon(7, 5);
  gainXp(s, xpForLevel(16) - s.xp);
  out.squirtle16 = s.level + ' evo->' + (levelEvolution(s) ? POKEMON[levelEvolution(s)].name : 'none');

  // 7. Catch rates
  out.catchRates = [16, 25, 1, 143, 149, 150].map(id => POKEMON[id].name + ':' + POKEMON[id].catchRate + ' (' + rarityOf(POKEMON[id]) + ')');
  out.trainers = locationTrainers(LOCATIONS[0]).map(t => t.cls + ' ' + t.name + ' ' + JSON.stringify(t.team));
  return out;
})()`);

for (const p of result.problems.slice(0, 30)) check(false, p);
check(result.missing.length === 0, 'not obtainable: ' + result.missing.join(', '));
console.log(JSON.stringify(result, null, 1).slice(0, 4000));
console.log(failures ? `\n${failures} problem(s)` : '\nAll checks passed');
process.exit(failures ? 1 : 0);
