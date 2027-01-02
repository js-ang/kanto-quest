// Headless sanity test for the data and battle engine. Run: node tests/engine-test.js
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ctx = vm.createContext({ console, Math, Date, JSON, Set, Map });
for (const f of ['i18n/lang.js', 'i18n/zh-text.js', 'i18n/zh-names.js', 'i18n/zh-moves.js', 'data/types.js', 'data/pokemon.js', 'data/sprite-sizes.js', 'data/moves.js', 'data/move-desc.js', 'data/learnsets.js', 'data/gimmicks.js', 'data/abilities.js', 'data/world.js', 'data/regions.js', 'data/johto.js', 'data/hoenn.js', 'data/sinnoh.js', 'data/unova.js', 'engine/core.js', 'engine/battle.js', 'engine/battle-moves.js', 'engine/battle-ai.js', 'engine/battle-smart.js', 'engine/battle-double.js', 'engine/tower.js', 'engine/tent.js', 'engine/dig.js', 'engine/pwt.js', 'engine/tera-den.js', 'i18n/zh-data.js', 'ui/tera-sprite.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx, { filename: f });
}
const run = (code) => vm.runInContext(code, ctx);
let failures = 0;
const check = (ok, msg) => { if (!ok) { failures++; console.log('FAIL:', msg); } };

const result = run(`(() => {
  const out = { problems: [] };
  // 1. Data integrity
  if (POKEMON.length !== 650) out.problems.push('expected 649 Pokémon, got ' + (POKEMON.length - 1));
  const everyRegion = Object.values(REGIONS), leaders = everyRegion.flatMap((r) => [...r.gyms, ...r.four]);
  const newest = everyRegion.length; // Pokémon of a region that isn't in the game yet have no place to live
  for (const p of POKEMON.slice(1)) {
    for (const t of p.types) if (!TYPE_CHART[t]) out.problems.push(p.name + ' has unknown type ' + t);
    for (const e of p.evolutions) if (!POKEMON[e.to]) out.problems.push(p.name + ' evolves into missing id ' + e.to);
    const ls = learnsetOf(p.id);
    if (!ls.length) out.problems.push(p.name + ' has no moves');
    for (const [lv, m] of ls) if (!MOVES[m]) out.problems.push(p.name + ' learns unknown move ' + m);
  }
  for (const g of leaders) for (const [id] of g.team) if (!POKEMON[id]) out.problems.push(g.leader + ' bad id ' + id);

  // 2. Every Pokémon obtainable (starters are given, so everyone else should be in some location or in LEGENDS)
  const obtainable = new Set();
  for (const l of LOCATIONS) {
    for (const p of wildPool(l)) { obtainable.add(p.id); if (p.legendary) out.problems.push(p.name + ' lives in the grass at ' + l.name); }
  }
  for (const l of LEGENDS) { obtainable.add(l.id); if (l.along) obtainable.add(l.along); }
  for (const k of DIG.fossils) obtainable.add(ITEMS[k].revives);
  // Evolved ones can be had by evolving. In the wild they're only where a place has "evolved" set, and never the Very Rare ones.
  for (const p of POKEMON.slice(1)) if (p.preEvo && obtainable.has(p.preEvo.id)) obtainable.add(p.id);
  for (const l of LOCATIONS) for (const p of wildPool(l)) if (preEvoOf(p, regionOf(l).gen) && (!l.evolved || (rarityTier(p, regionOf(l).gen) >= 3 && !(l.id === 'route223' && p.id === 226)))) /* Mantine is on Sinnoh's own list */ out.problems.push(p.name + ' should not live at ' + l.name);
  out.missing = POKEMON.slice(1).filter(p => p.gen <= newest && !obtainable.has(p.id)).map(p => p.name);

  // 3. Encounter distribution on Route 1 and Cerulean Cave
  const dist = (loc, n) => { const c = {}; for (let i = 0; i < n; i++) { const m = rollEncounter(loc); c[POKEMON[m.id].name] = (c[POKEMON[m.id].name] || 0) + 1; } return Object.entries(c).sort((a,b)=>b[1]-a[1]); };
  out.route1 = dist(LOCATIONS[0], 5000);
  const cave = dist(LOCATIONS.find(l => l.id === 'ceruleancave'), 20000);
  out.caveTop = cave.slice(0, 5);
  out.caveRare = cave.filter(([n]) => ['Dragonite','Snorlax','Pidgey','Caterpie'].includes(n));
  // Legendaries: each has its trainers, with six Pokémon that share no type (except the single last trainers', Oak's, Red's, Steven's, Cyrus's, N's and Ghetsis's), a gimmick that works, and names in Chinese.
  for (const l of LEGENDS) {
    const bad = (m) => out.problems.push(l.key + ' ' + m);
    if (!POKEMON[l.id].legendary || !LOCATIONS.some((x) => x.id === l.loc)) bad('id or place');
    if (l.needs.includes(l.id)) bad('needs itself');
    const gims = [], gen = regionOf(LOCATIONS.find((x) => x.id === l.loc)).gen, solo = legendFoes(l, 1).length === 1;
    for (const starter of l.oak ? [1, 4, 7] : [1]) for (const f of legendFoes(l, starter)) {
      const g = f.gimmick, ids = f.team.map(([id]) => id), types = ids.flatMap((id) => POKEMON[id].types);
      if (ids.length !== 6 || new Set(ids).size !== 6 || ids.some((id) => POKEMON[id].legendary)) bad(f.name + "'s team");
      if (/^Ace/.test(f.sprite) && new Set(types).size !== types.length) bad(f.name + ' repeats a type');
      if (!TRAINER_SPRITES[f.sprite] || (!l.oak && !ZH_NAMES.people[f.name])) bad(f.name + ' has no picture or Chinese name');
      if (ids.some((id) => !bossAbility(id, gen))) bad(f.name + ' lacks a boss ability');
      const team = buildTeam(f.team, true, true, 8, f.evs, gen);
      if (team.some((m) => evTotal(m) !== 2 * (f.evs || bossEvs(8)))) bad(f.name + "'s EVs");
      if (team.some((m) => !m.moves.some((x) => MOVES[x.id].cat !== 'X'))) bad(f.name + ' has a Pokémon without an attack');
      team[g.slot].item = g.item || null;
      if (g.type === 'z') { ensureZAttack(team[g.slot], g.item); if (!team[g.slot].moves.some((m) => MOVES[m.id].type === ITEMS[g.item].ztype && MOVES[m.id].cat !== 'X')) bad(f.name + ' has no attack for the Z-Crystal'); }
      const b = new Battle({ kind: 'trainer', playerParty: [createPokemon(143, 70)], enemyParty: [team[g.slot]], trainer: { title: 'T', smart: true, gimmick: { ...g, slot: 0 } }, bag: {}, keys: { mega: 1, z: 1, dmax: 1, tera: 1 } });
      if (!b.canGimmick('e', g.type)) bad(f.name + "'s gimmick doesn't work");
      if (/^Ace/.test(f.sprite)) gims.push(g.type);
    }
    if (legendFoes(l, 1).length !== (solo ? 1 : l.key === 'lg-kyurem' ? 4 : 3)) bad('number of trainers');
    if (!solo && (gims.length !== 3 || new Set(gims).size !== 3)) bad('gimmicks: ' + gims.join());
  }
  if (LEGENDS.flatMap((l) => [l.id, ...(l.along ? [l.along] : [])]).sort().join() !== LEGENDARY_IDS.filter((id) => genOf(id) <= newest).join()) out.problems.push('legendaries without a challenge');
  for (const l of LEGENDS) for (const id of [l.id, ...l.needs]) if (!belongsTo(id, regionOf(LOCATIONS.find((x) => x.id === l.loc)).id)) out.problems.push(l.key + ': ' + POKEMON[id].name + ' is from another region');
  if (LEGENDS.map((l) => l.key + ' ' + l.needs.length).filter((x) => !x.endsWith(' 0')).join() !== 'lg-mewtwo 3,lg-mew 150,lg-hooh 3,lg-celebi 130,lg-rayquaza 2,lg-deoxys 1,lg-jirachi 137,lg-dialga 3,lg-palkia 3,lg-giratina 2,lg-darkrai 1,lg-arceus 150,lg-landorus 2,lg-kyurem 2,lg-keldeo 3,lg-genesect 155') out.problems.push('what the legendaries need');
  for (const l of LEGENDS) { const m = legendMon(l); if (m.level !== l.level || m.moves.length !== 4 || (l.knows && !m.moves.some((x) => x.id === l.knows)) || [l.gift || []].flat().some((k) => !ITEMS[k])) out.problems.push(l.key + ': the Pokémon itself'); }
  if (!legendMon(LEGENDS.find((l) => l.id === 384)).moves.some((m) => m.id === 'dragonascent')) out.problems.push('Rayquaza without Dragon Ascent');

  // 4. Random battles: no crashes, always terminate
  let turns = 0, results = {}, aiBattles = 0, aiSwitches = 0, aiItems = 0;
  for (let i = 0; i < 1500; i++) {
    const rid = () => 1 + Math.floor(Math.random() * (POKEMON.length - 1));
    const lv = 5 + Math.floor(Math.random() * 60);
    const party = [createPokemon(rid(), lv), createPokemon(rid(), lv), createPokemon(rid(), lv)];
    const enemy = [createPokemon(rid(), lv), createPokemon(rid(), lv)];
    const kind = i % 2 ? 'wild' : 'trainer';
    const b = new Battle({ kind, playerParty: party, enemyParty: kind === 'wild' ? [enemy[0]] : enemy, trainer: { title: 'Tester', item: ['potion', 'superpotion', 'hyperpotion', 'fullrestore'][i % 4] }, bag: { pokeball: 50, potion: 5 }, easy: i % 4 === 0 });
    if (kind === 'trainer') aiBattles++;
    let n = 0;
    while (b.state !== 'over' && n < 400) {
      n++;
      if (b.state === 'offer') { b.turn(Math.random() < 0.5 ? { type: 'stay' } : { type: 'switch', idx: b.benched('p')[0] }); continue; }
      if (b.state === 'forceSwitch' || b.state === 'pivot') { b.turn({ type: 'switch', idx: party.findIndex((m, j) => m.hp > 0 && j !== b.sides.p.active) }); continue; }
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
      for (const e of b.events) if (e.t === 'msg' && /withdrew/.test(e.text)) aiSwitches++; else if (e.t === 'msg' && /^Tester used a/.test(e.text)) aiItems++;
    }
    if (b.state !== 'over') out.problems.push('battle did not finish: ' + party.map(monName) + ' vs ' + enemy.map(monName));
    for (const m of [...party, ...enemy]) if (!(m.hp >= 0 && m.hp <= m.stats.hp) || Number.isNaN(m.hp)) out.problems.push('bad hp ' + monName(m) + ' ' + m.hp);
    turns += n; results[b.result] = (results[b.result] || 0) + 1;
  }
  out.avgTurns = (turns / 1500).toFixed(1);
  out.aiInRandomBattles = aiSwitches + ' switches, ' + aiItems + ' items in ' + aiBattles + ' trainer battles';
  if (!aiSwitches || !aiItems) out.problems.push('trainers never switched or used items in random battles');
  out.results = results;

  // 4b. Gimmicks: random battles where both sides can Mega Evolve, use Z-Moves, Dynamax or Terastallize.
  const allKeys = { mega: true, z: true, dmax: true, tera: true };
  const megaIds = Object.keys(MEGA_FORMS), zIds = Object.keys(ITEMS).filter(k => ITEMS[k].kind === 'zcrystal');
  const gimmickUse = { mega: 0, z: 0, dmax: 0, tera: 0, weather: 0, terrain: 0 };
  for (let i = 0; i < 800; i++) {
    const lv = 20 + Math.floor(Math.random() * 60);
    const mk = () => {
      if (Math.random() < 0.4) { const st = megaIds[Math.floor(Math.random() * megaIds.length)]; const m = createPokemon(MEGA_FORMS[st].species, lv); if (MEGA_FORMS[st].move) m.moves[0] = { id: st, pp: MOVES[st].pp }; else m.item = st; return m; }
      const m = createPokemon(1 + Math.floor(Math.random() * (POKEMON.length - 1)), lv);
      // Half of the crystals suit one of its moves, so that there are enough Z-Moves.
      const own = zIds.filter((z) => m.moves.some((x) => MOVES[x.id].type === ITEMS[z].ztype)), zs = own.length && Math.random() < 0.5 ? own : zIds;
      if (Math.random() < 0.5) m.item = zs[Math.floor(Math.random() * zs.length)];
      return m;
    };
    const party = [mk(), mk(), mk()], enemy = [mk(), mk(), mk()];
    const types = ['mega', 'z', 'dmax', 'tera'];
    const g = types[Math.floor(Math.random() * 4)];
    const b = new Battle({ kind: 'trainer', playerParty: party, enemyParty: enemy, trainer: { title: 'Boss', gimmick: { type: g, slot: 0, tera: 'Fairy' } }, bag: { potion: 2 }, keys: allKeys });
    let n = 0;
    while (b.state !== 'over' && n < 400) {
      n++;
      if (b.state === 'forceSwitch' || b.state === 'pivot') { b.turn({ type: 'switch', idx: party.findIndex((m, j) => m.hp > 0 && j !== b.sides.p.active) }); continue; }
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
  // Gigantamax: every form's G-Max Move and what it does
  {
    const fight = (id, moveId, foeId = 143) => {
      const g = createPokemon(id, 50), f = createPokemon(foeId, 100);
      g.gmax = true; g.ability = 0; g.gender = 'M'; f.gender = 'F'; f.ability = 0; f.item = g.item = null; f.status = null;
      g.moves = [{ id: moveId, pp: 15 }]; f.moves = [{ id: 'splash', pp: 40 }];
      const b = new Battle({ kind: 'wild', playerParty: [g], enemyParty: [f], bag: {}, keys: allKeys });
      return { b, g, f, go: (gimmick = null) => b.turn({ type: 'move', idx: 0, gimmick }) };
    };
    const texts = (evs) => evs.filter((e) => e.t === 'msg').map((e) => e.text).join(' | ');
    const plain = fight(6, 'flamethrower'); delete plain.g.gmax;
    eq(plain.b.moveFor('p', 0, 'dmax').name, 'Max Flare', 'no Gigantamax without Max Soup');
    const other = fight(6, 'airslash');
    eq(other.b.moveFor('p', 0, 'dmax').name, 'Max Airstream', 'only moves of its own type become G-Max Moves');
    const moveOf = { 3: 'razorleaf', 6: 'flamethrower', 9: 'surf', 12: 'bugbuzz', 25: 'thunderbolt', 52: 'swift', 68: 'crosschop', 94: 'shadowball', 99: 'surf', 131: 'icebeam', 133: 'swift', 143: 'bodyslam', 569: 'sludgebomb' };
    for (const [id, form] of Object.entries(GMAX_FORMS)) {
      eq(MOVES[moveOf[id]].type, form.type, 'test move for ' + POKEMON[id].name);
      const x = fight(+id, moveOf[id], +id === 94 ? 65 : +id === 12 || +id === 569 ? 6 : 143); // Snorlax is immune to poison and Ghost
      if (+id === 143) { x.g._eaten = 'sitrusberry'; }
      const hp = x.f.hp, ev = x.go('dmax'), c = x.b.sides.e.cond, v = x.b.sides.e.vol, own = x.b.sides.p, said = texts(ev);
      const on = ev.find((e) => e.t === 'dmax' && e.on);
      eq(on && on.form, form.form, form.move.name + ' form'); if (!said.includes('Gigantamaxed!')) out.problems.push('no Gigantamax text for ' + id);
      if (!said.includes('used ' + form.move.name)) out.problems.push(form.move.name + ' not used: ' + said);
      if (!(x.f.hp < hp)) out.problems.push(form.move.name + ' did no damage');
      const m = form.move;
      if (m.lash) {
        eq(c.lash && c.lash.turns, 3, m.name + ' turns left'); x.go(); x.go(); x.f.hp = x.f.stats.hp; x.g.moves[0].id = 'splash'; delete x.g._dmax; x.g.stats = calcStats(x.g);
        const last = texts(x.go()); eq(c.lash, null, m.name + ' ends after four turns');
        if (!last.includes('hurt by ' + m.name)) out.problems.push(m.name + ' does no lasting damage: ' + last);
        eq(x.f.hp, x.f.stats.hp - Math.floor(x.f.stats.hp / 6), m.name + ' takes 1/6');
      }
      if (m.status && !m.status.includes(x.f.status)) out.problems.push(m.name + ' gave no status: ' + x.f.status);
      if (m.confuse && !v.confused) out.problems.push(m.name + ' did not confuse');
      if (m.coins) { eq(x.b.payDay, 5000, 'Gold Rush coins'); x.f.hp = x.f.stats.hp; x.go(); eq(x.b.payDay, 15000, 'Gold Rush coins, second time'); }
      if (m.crit) eq(own.vol.critUp, 1, 'Chi Strike');
      if (m.trap) eq(!!v.blocked, true, 'Terror traps');
      if (m.foe) eq(v.stages.spe, -2, 'Foam Burst');
      if (m.attract) eq(!!v.attract, true, 'Cuddle');
      if (m.veil) {
        eq(own.cond.auroraveil, FIELD_TURNS - 1, 'Aurora Veil turns');
        const hit = (mv) => x.b.calcDamage('e', 'p', MOVES[mv], { roll: 1 }).dmg;
        const a = [hit('tackle'), hit('swift')]; own.cond.auroraveil = 0; const n = [hit('tackle'), hit('swift')];
        if (!(a[0] < n[0] * 0.6 && a[1] < n[1] * 0.6)) out.problems.push('Aurora Veil does not halve damage ' + [a, n]);
      }
    }
    // A foe of the same type isn't hurt by it.
    const same = fight(6, 'flamethrower', 59); same.f.ability = 0; same.go('dmax');
    const fhp = same.f.hp; same.g.moves[0].id = 'splash'; delete same.g._dmax; same.g.stats = calcStats(same.g);
    same.go(); eq(same.f.hp, fhp, 'G-Max Wildfire spares Fire types');
    // Replenish brings the Berry back about half the time.
    let back = 0;
    for (let i = 0; i < 200; i++) { const x = fight(143, 'bodyslam'); x.g._eaten = 'lumberry'; x.go('dmax'); if (x.g.item === 'lumberry') back++; }
    if (back < 70 || back > 130) out.problems.push('G-Max Replenish worked ' + back + ' of 200 times');
  }
  // Terastallized sprites: a jewel for every type, and the GIF reader and writer agree.
  {
    for (const t of TYPES) if (!TERA_JEWEL_ART[t] || !teraJewel(t).px.some((c) => c)) out.problems.push('no Tera jewel for ' + t);
    const finish = (it) => { let s; do s = it.next(); while (!s.done); return s.value; };
    const w = 40, h = 30, frames = [0, 1, 2].map((n) => ({ delay: 7, px: Uint32Array.from({ length: w * h }, (_, i) => {
      const x = i % w - n * 2, y = i / w | 0; return x > 8 && x < 26 && y > 6 ? rgbNum(x * 9, (y >> 2) * 32, 80) : 0; }) }));
    const bytes = finish(encodeGif(w, h, frames)), read = decodeGif(bytes);
    eq(read.frames.length, 3, 'GIF frames'); eq([read.w, read.h, read.frames[1].delay].join(), '40,30,7', 'GIF size and timing');
    if (frames.some((f, n) => f.px.some((c, i) => (c ? colorGap(c, read.frames[n].px[i]) > 40 || !read.frames[n].px[i] : read.frames[n].px[i])))) out.problems.push('GIF pixels changed on the way');
    const made = finish(teraGif(bytes, 'Water', null)), tera = decodeGif(made.gif);
    eq(tera.h, h + made.top, 'the picture grows by the jewel');
    if (!(made.top > 10)) out.problems.push('the jewel is not above the head');
    const first = (px, W) => { let x = W; px.forEach((c, i) => { if (c && i / W < 5) x = Math.min(x, i % W); }); return x; };
    eq(first(tera.frames[2].px, tera.w) - first(tera.frames[0].px, tera.w), 4, 'the jewel follows the head');
    eq(finish(trackHead(read.frames, w, h, [17, 7, 17, 14, 5, { 1: [9, -3] }]))[1].join(), '9,-3', 'a frame with a known head position');
    for (const [side, table] of [['back', HEAD_BACK], ['front', HEAD_FRONT]]) for (const [id, at] of Object.entries(table)) if (![2, 4, 5, 6].includes(at.length)) out.problems.push('odd head position: ' + side + ' ' + id);
  }
  // Sizes: every species and Mega form has one, and evolving never makes a Pokémon smaller unless its official height does.
  {
    const ids = [...POKEMON.slice(1).map((p) => p.id), ...Object.values(MEGA_FORMS).map((f) => f.form)];
    for (const id of ids) {
      const s = SPRITE_SIZES[id];
      if (!s || s.length !== 4 || s.some((x) => !(x > 0))) { out.problems.push('no sprite size for ' + id); continue; }
      if (!(menuScale(id) > 0.3 && menuScale(id) <= 1.25)) out.problems.push('odd menu size for ' + id);
    }
    for (const p of POKEMON.slice(1)) for (const e of p.evolutions) {
      if (SPRITE_SIZES[e.to][0] > SPRITE_SIZES[p.id][0] && drawnSize(e.to) < drawnSize(p.id)) out.problems.push(p.name + ' is drawn bigger than ' + POKEMON[e.to].name);
    }
    if (!(drawnSize(1) < drawnSize(2) && drawnSize(2) < drawnSize(3))) out.problems.push('Bulbasaur, Ivysaur and Venusaur do not grow');
    eq(battleScale(10196, false), 1, 'Gigantamax forms keep their own size');
  }
  // Data for rewards, challenges and boss gimmicks
  for (const g of [...GYMS, ...ELITE_FOUR]) {
    for (const it of rewardItems(g.rewards, 4)) if (!ITEMS[it]) out.problems.push(g.leader + ' rewards unknown item ' + it);
    if (g.gimmick) {
      const mon = createPokemon(g.team[g.gimmick.slot][0], g.team[g.gimmick.slot][1]);
      if (g.gimmick.gmax) { mon.gmax = true; if (!gmaxOf(mon)) out.problems.push(g.leader + "'s Pokémon has no Gigantamax form"); }
      if (g.gimmick.item) mon.item = g.gimmick.item;
      const b = new Battle({ kind: 'trainer', playerParty: [createPokemon(1, 50)], enemyParty: g.team.map(([id, lv], i) => i === g.gimmick.slot ? mon : createPokemon(id, lv)), trainer: { title: g.leader, gimmick: g.gimmick }, bag: {}, keys: allKeys });
      b.sides.e.active = g.gimmick.slot;
      if (!b.canGimmick('e', g.gimmick.type)) out.problems.push(g.leader + ' cannot use their ' + g.gimmick.type);
    }
  }
  if (new Set(CHALLENGES.map((c) => c.key)).size !== CHALLENGES.length || new Set(LOCATIONS.map((l) => l.id)).size !== LOCATIONS.length) out.problems.push('two challenges or places with the same id');
  // Johto: 131 species, each at home there; the wild lists; trainers and challenges with Pokémon from there, at levels they can have.
  {
    const j = REGIONS.johto, got = new Set(j.places.flatMap(wildPool).map((p) => p.id)), dex = regionSpecies('johto');
    for (let k = 0; k < 3; k++) for (const p of dex) if (preEvoOf(p, 2) && got.has(p.preEvo.id)) got.add(p.id);
    const left = dex.filter((p) => !p.legendary && !got.has(p.id)).map((p) => p.name);
    if (dex.length !== 131 || j.places.length !== 15 || left.length) out.problems.push('Johto: ' + dex.length + ' species, ' + j.places.length + ' places, missing ' + left);
    for (const l of j.places) {
      if (l.wild && wildPool(l).map((p) => p.id).join() !== l.wild.join()) out.problems.push('wild Pokémon of ' + l.name);
      for (const t of locationTrainers(l)) for (const [id, lv] of t.team) if (!belongsTo(id, 'johto') || POKEMON[id].legendary || fitLevel(POKEMON[id], lv, 2) !== lv || lv > l.levels[1] + 6) out.problems.push(t.key + ' has ' + POKEMON[id].name + ' ' + lv);
    }
    for (const c of CHALLENGES.filter((x) => isIn(x, 'johto'))) for (const [id, lv] of c.team) if (!belongsTo(id, 'johto') || fitLevel(POKEMON[id], lv, 2) !== lv) out.problems.push(c.key + ' has ' + POKEMON[id].name + ' ' + lv);
    if ([0, 1, 2, 3, 4, 5, 6, 7, 8].map((b) => levelCap(b, false, 152, 'johto')).join() !== '15,22,26,31,40,42,49,52,65') out.problems.push('level caps of Johto');
    // A journey starts from nothing, so Johto itself must give every key item, type crystal, stone of its Pokémon and TM.
    for (const s of j.starters) {
      const has = new Set([...CHALLENGES.filter((c) => isIn(c, 'johto')).map((c) => c.reward), ...[...j.gyms, ...j.four].flatMap((g) => rewardItems(g.rewards, s)), ...shopOrder(s, 'johto')]);
      const need = Object.keys(ITEMS).filter((k) => { const it = ITEMS[k]; return (it.kind === 'key' && !it.use && !it.passive) || (it.kind === 'tm' && +k.slice(2) <= LAST_TMS[1]) || (it.kind === 'stone' && POKEMON.some((p) => p && evolutionsOf(p.id, 2).some((e) => e.item && stoneId(e.item) === k))) || (it.kind === 'zcrystal' && (!it.zexclusive || belongsTo(Z_EXCLUSIVE[k].species, 'johto'))) || (it.kind === 'mega' && belongsTo(MEGA_FORMS[k].species, 'johto')); });
      const none = need.filter((k) => !has.has(k)), free = shopOrder(s, 'johto').filter((k) => !ITEMS[k] || !ITEMS[k].price);
      if (none.length || free.length || new Set(j.shop).size !== j.shop.length) out.problems.push('Johto with ' + POKEMON[s].name + ': no source for ' + none + ', no price for ' + free);
      if (STARTER_STONES[s].some((k) => shopOrder(s, 'johto').includes(k))) out.problems.push('the Mart sells the stone of ' + POKEMON[s].name);
    }
    j.gyms.forEach((g) => { if (ITEMS[g.rewards[0]].kind !== 'tm' || j.shop.includes(g.rewards[0])) out.problems.push(g.leader + "'s TM"); });
  }
  // Hoenn: the same for its 138 species.
  {
    const h = REGIONS.hoenn, got = new Set(h.places.flatMap(wildPool).map((p) => p.id)), dex = regionSpecies('hoenn');
    for (let k = 0; k < 3; k++) for (const p of dex) if ((preEvoOf(p, 3) && got.has(p.preEvo.id)) || (p.id === 292 && got.has(290))) got.add(p.id); // Shedinja comes with Ninjask
    const left = dex.filter((p) => !p.legendary && !got.has(p.id)).map((p) => p.name);
    if (dex.length !== 138 || h.places.length !== 17 || left.length) out.problems.push('Hoenn: ' + dex.length + ' species, ' + h.places.length + ' places, missing ' + left);
    for (const l of h.places) {
      if (l.wild && wildPool(l).map((p) => p.id).join() !== l.wild.join()) out.problems.push('wild Pokémon of ' + l.name);
      if (Math.abs([...wildChances(l).values()].reduce((a, b) => a + b) - 100) > 0.01) out.problems.push('chances of ' + l.name);
      for (const t of locationTrainers(l)) for (const [id, lv] of t.team) if (!belongsTo(id, 'hoenn') || id === 360 || POKEMON[id].legendary || fitLevel(POKEMON[id], lv, 3) !== lv || lv > l.levels[1] + 6) out.problems.push(t.key + ' has ' + POKEMON[id].name + ' ' + lv);
    }
    if (wildChances(h.places[16]).get(POKEMON[360]) !== 10) out.problems.push('Wynaut on Mirage Island');
    for (const c of CHALLENGES.filter((x) => isIn(x, 'hoenn'))) for (const [id, lv] of c.team) if ((!belongsTo(id, 'hoenn') && !(id === 169 || id === 184)) || fitLevel(POKEMON[id], lv, 3) !== lv) out.problems.push(c.key + ' has ' + POKEMON[id].name + ' ' + lv);
    if (CHALLENGES.filter((c) => c.champion).map((c) => c.reward).join() !== 'redorb,blueorb') out.problems.push('challenges for the Champion');
    if ([0, 1, 2, 3, 4, 5, 6, 7, 8].map((b) => levelCap(b, false, 252, 'hoenn')).join() !== '15,22,26,31,40,42,49,52,65') out.problems.push('level caps of Hoenn');
    for (const s of h.starters) {
      const has = new Set([...CHALLENGES.filter((c) => isIn(c, 'hoenn')).map((c) => c.reward), ...[...h.gyms, ...h.four].flatMap((g) => rewardItems(g.rewards, s)), ...shopOrder(s, 'hoenn')]);
      const need = Object.keys(ITEMS).filter((k) => { const it = ITEMS[k]; return (it.kind === 'key' && !it.use && !it.passive) || (it.kind === 'tm' && +k.slice(2) <= LAST_TMS[2]) || (it.kind === 'stone' && dex.some((p) => evolutionsOf(p.id, 3).some((e) => e.item && stoneId(e.item) === k))) || (it.kind === 'zcrystal' && Object.values(Z_CRYSTAL_OF_TYPE).includes(k)) || (it.kind === 'mega' && MEGA_FORMS[k] && belongsTo(MEGA_FORMS[k].species, 'hoenn')); });
      const none = need.filter((k) => !has.has(k)), free = shopOrder(s, 'hoenn').filter((k) => !ITEMS[k] || !ITEMS[k].price);
      if (none.length || free.length || new Set(h.shop).size !== h.shop.length) out.problems.push('Hoenn with ' + POKEMON[s].name + ': no source for ' + none + ', no price for ' + free);
      if (STARTER_STONES[s].some((k) => shopOrder(s, 'hoenn').includes(k))) out.problems.push('the Mart sells the stone of ' + POKEMON[s].name);
    }
    h.gyms.forEach((g) => { if (ITEMS[g.rewards[0]].kind !== 'tm' || h.shop.includes(g.rewards[0])) out.problems.push(g.leader + "'s TM"); });
    for (const g of [...h.gyms, ...h.four, h.champion]) if (!TRAINER_SPRITES[g.leader] || !ZH_NAMES.people[g.leader] || (g.city && !ZH_NAMES.cities[g.city]) || (g.badge && !ZH_NAMES.badges[g.badge])) out.problems.push('picture or Chinese name of ' + g.leader);
    for (const c of CHALLENGES.filter((x) => isIn(x, 'hoenn'))) if (!TRAINER_SPRITES[c.cls] || !ZH_NAMES.people[c.name] || !ZH_NAMES.classes[c.cls]) out.problems.push('picture or Chinese name of ' + c.name);
  }
  // Sinnoh and Unova: the same for their 151 and 156 species. Cranidos and Shieldon come from fossils, Phione with Manaphy.
  for (const [rg, count, caps] of [['sinnoh', 151, '15,22,26,31,40,42,49,52,65'], ['unova', 156, '15,22,26,31,40,42,49,52,65']]) {
    const h = REGIONS[rg], { gen } = h, got = new Set([...h.places.flatMap(wildPool).map((p) => p.id), ...(rg === 'sinnoh' ? DIG.fossils.map((k) => ITEMS[k].revives) : [])]), dex = regionSpecies(rg);
    for (let k = 0; k < 3; k++) for (const p of dex) if (preEvoOf(p, gen) && got.has(preEvoOf(p, gen).id)) got.add(p.id);
    const left = dex.filter((p) => !p.legendary && !got.has(p.id)).map((p) => p.name);
    if (dex.length !== count || h.places.length !== 18 || left.length) out.problems.push(h.name + ': ' + dex.length + ' species, ' + h.places.length + ' places, missing ' + left);
    for (const l of h.places) {
      if (l.wild && wildPool(l).map((p) => p.id).join() !== l.wild.join()) out.problems.push('wild Pokémon of ' + l.name);
      if (l.wild && !l.evolved && wildPool(l).some((p) => preEvoOf(p, gen) && l.badges < 8)) out.problems.push('evolved Pokémon at ' + l.name);
      if (Math.abs([...wildChances(l).values()].reduce((a, b) => a + b) - 100) > 0.01) out.problems.push('chances of ' + l.name);
      for (const t of locationTrainers(l)) for (const [n, lv] of t.team) if (!belongsTo(n, rg) || POKEMON[n].legendary || fitLevel(POKEMON[n], lv, gen) !== lv || lv > l.levels[1] + 6) out.problems.push(t.key + ' has ' + POKEMON[n].name + ' ' + lv);
      if (!l.trainers.every((c) => TRAINER_SPRITES[c] && ZH_NAMES.classes[c])) out.problems.push('trainer classes of ' + l.name);
    }
    for (const c of CHALLENGES.filter((x) => isIn(x, rg))) for (const [n, lv] of c.team) if (!belongsTo(n, rg) || fitLevel(POKEMON[n], lv, gen) !== lv) out.problems.push(c.key + ' has ' + POKEMON[n].name + ' ' + lv);
    if ([0, 1, 2, 3, 4, 5, 6, 7, 8].map((b) => levelCap(b, false, h.starters[0], rg)).join() !== caps) out.problems.push('level caps of ' + h.name);
    for (const s of h.starters) {
      const has = new Set([...CHALLENGES.filter((c) => isIn(c, rg)).map((c) => c.reward), ...[...h.gyms, ...h.four].flatMap((g) => rewardItems(g.rewards, s)), ...shopOrder(s, rg)]);
      const need = Object.keys(ITEMS).filter((k) => { const it = ITEMS[k]; return (it.kind === 'key' && !it.use && !it.passive) || (it.kind === 'tm' && +k.slice(2) <= LAST_TMS[gen - 1]) || (it.kind === 'stone' && dex.some((p) => evolutionsOf(p.id, gen).some((e) => e.item && stoneId(e.item) === k))) || (it.kind === 'zcrystal' && (!it.zexclusive || belongsTo(Z_EXCLUSIVE[k].species, rg))) || (it.kind === 'mega' && MEGA_FORMS[k] && belongsTo(MEGA_FORMS[k].species, rg)); });
      const none = need.filter((k) => !has.has(k)), free = shopOrder(s, rg).filter((k) => !ITEMS[k] || !ITEMS[k].price);
      if (none.length || free.length || new Set(h.shop).size !== h.shop.length) out.problems.push(h.name + ' with ' + POKEMON[s].name + ': no source for ' + none + ', no price for ' + free);
      if (STARTER_STONES[s].some((k) => shopOrder(s, rg).includes(k))) out.problems.push('the Mart sells the stone of ' + POKEMON[s].name);
    }
    for (const g of [...h.gyms, ...h.four, { leader: h.champion.leader, team: h.champion.team(h.starters[0]) }]) for (const [n] of g.team) if (!bossAbility(n, gen)) out.problems.push(g.leader + "'s " + POKEMON[n].name + ' has no boss ability');
    h.gyms.forEach((g) => { if (ITEMS[g.rewards[0]].kind !== 'tm' || h.shop.includes(g.rewards[0])) out.problems.push(g.leader + "'s TM"); });
    for (const g of [...h.gyms, ...h.four, h.champion]) if (!TRAINER_SPRITES[g.leader] || !ZH_NAMES.people[g.leader] || (g.city && !ZH_NAMES.cities[g.city]) || (g.badge && !ZH_NAMES.badges[g.badge])) out.problems.push('picture or Chinese name of ' + g.leader);
    for (const c of CHALLENGES.filter((x) => isIn(x, rg))) if (!(TRAINER_SPRITES[c.cls] || TRAINER_SPRITES[c.name]) || !ZH_NAMES.people[c.name] || !ZH_NAMES.classes[c.cls]) out.problems.push('picture or Chinese name of ' + c.name);
  }
  for (const c of CHALLENGES) {
    if (!ITEMS[c.reward]) out.problems.push('challenge reward missing ' + c.reward);
    if (!LOCATIONS.find(l => l.id === c.loc)) out.problems.push('challenge location missing ' + c.loc);
    if (!ITEMS[c.needs]) out.problems.push('challenge needs unknown ' + c.needs);
    for (const [id] of c.team) if (!POKEMON[id]) out.problems.push('challenge bad id ' + id);
  }
  const rewarded = new Set([...CHALLENGES.map(c => c.reward), ...leaders.flatMap(g => rewardItems(g.rewards, 4)), ...shopOrder(4), ...shopOrder(155, 'johto'), ...STARTER_STONES[155], ...shopOrder(252, 'hoenn'), ...STARTER_STONES[252], ...shopOrder(387, 'sinnoh'), ...STARTER_STONES[387], ...shopOrder(495, 'unova'), ...STARTER_STONES[495], 'rotomcatalog', /* with the first Rotom (battle-ui.js) */ ...STARTER_STONES[1], ...STARTER_STONES[7], ...LEGENDS.flatMap((l) => l.gift || []), 'shinycharm']); // the Shiny Charm is for a complete Pokédex (region-test.js)
  const later = (k) => { const who = MEGA_FORMS[k] ? MEGA_FORMS[k].species : ITEMS[k] && ITEMS[k].use ? FORM_ITEMS[ITEMS[k].use].ids[0] : ITEMS[k] && ITEMS[k].drive ? GENESECT : 1; return genOf(who) > newest; }; // the stones, and the items that change a form, of a region that isn't in the game yet
  for (const k of Object.keys(ITEMS)) if (!later(k) && (ITEMS[k].drive || ['mega', 'zcrystal', 'key'].includes(ITEMS[k].kind)) && !rewarded.has(k)) out.problems.push('no way to get ' + ITEMS[k].name);
  for (const z of Object.values(Z_EXCLUSIVE)) if (!learnsetOf(z.species).some(([, m]) => m === z.from)) out.problems.push(POKEMON[z.species].name + " can't learn " + z.from);

  // 4d. Abilities, genders, berries, confusion, infatuation, multi-hit moves, Disable
  for (let id = 1; id < POKEMON.length; id++) {
    const [reg, h] = SPECIES_ABILITIES[id] || [[]];
    if (!reg.length) out.problems.push('no abilities for ' + id);
    for (const a of [...reg, h].filter(Boolean)) if (!ABILITIES[a]) out.problems.push('unknown ability ' + a);
  }
  for (const m of Object.values(MEGA_FORMS)) if (!ABILITIES[MEGA_ABILITY[m.form]]) out.problems.push('no ability for ' + m.name);
  for (const [id, a] of Object.entries(BOSS_ABILITY)) if (abilitySlotFor(+id, a) === null) out.problems.push(POKEMON[id].name + " can't have boss ability " + a);
  eq(BERRY_LIST.length, 32, 'number of berries');
  for (const id of Object.keys(MOVES)) { const mv = MOVES[id]; if (mv.hits && ![2, 3, 5].includes(mv.hits)) out.problems.push('bad hits on ' + id); }
  let hidden = 0; for (let i = 0; i < 5000; i++) if (createPokemon(37, 10).ability === 'H') hidden++;
  if (hidden < 60 || hidden > 150) out.problems.push('hidden ability rate off: ' + hidden + '/5000');
  if (createPokemon(1, 5, { noHidden: true }).ability === 'H') out.problems.push('noHidden gave a hidden ability');
  eq(createPokemon(32, 5).gender, 'M', 'Nidoran♂ gender'); eq(createPokemon(113, 5).gender, 'F', 'Chansey gender'); eq(createPokemon(81, 5).gender, null, 'Magnemite gender');
  const mkAb = (id, lv, ability, moves) => {
    const m = createPokemon(id, lv, { ability: abilitySlotFor(id, ability) });
    if (abilityOf(m) !== ability) out.problems.push(POKEMON[id].name + ' did not get ' + ability);
    if (moves) m.moves = moves.map(x => ({ id: x, pp: MOVES[x].pp }));
    return m;
  };
  const duel = (p, e, opts = {}) => new Battle({ kind: opts.kind || 'trainer', playerParty: Array.isArray(p) ? p : [p], enemyParty: Array.isArray(e) ? e : [e], trainer: { title: 'T' }, bag: {}, keys: {} });
  const texts = (b) => b.events.filter(e => e.t === 'msg').map(e => e.text).join(' | ');
  const always = (fn) => withRng(() => 0, fn); // every chance succeeds, lowest damage roll
  const never = (fn) => withRng(() => 0.999, fn);
  {
    const b = duel(mkAb(25, 30, 'static'), mkAb(130, 30, 'intimidate'));
    b.start(); eq(b.sides.p.vol.stages.atk, -1, 'Intimidate lowers Attack');
    if (!b.events.some(e => e.t === 'ability' && e.name === 'Intimidate')) out.problems.push('no Intimidate banner');
    const b2 = duel(mkAb(72, 30, 'clearbody'), mkAb(130, 30, 'intimidate')); b2.start(); eq(b2.sides.p.vol.stages.atk, 0, 'Clear Body blocks Intimidate');
    const b3 = duel(mkAb(56, 30, 'defiant'), mkAb(130, 30, 'intimidate')); b3.start(); eq(b3.sides.p.vol.stages.atk, 1, 'Defiant after Intimidate');
    const b4 = duel(mkAb(37, 30, 'drought'), mkAb(1, 30, 'overgrow')); b4.start(); eq(b4.field.weather, 'sun', 'Drought sets sun');
    const b5 = duel(mkAb(110, 40, 'neutralizinggas'), mkAb(130, 30, 'intimidate')); b5.start(); eq(b5.sides.p.vol.stages.atk, 0, 'Neutralizing Gas stops Intimidate');
  }
  {
    const quake = mkAb(111, 50, 'rockhead', ['earthquake']);
    const b = duel(quake, mkAb(92, 50, 'levitate', ['lick']));
    const hp = b.active('e').hp; never(() => b.turn({ type: 'move', idx: 0 }));
    eq(b.active('e').hp, hp, 'Levitate dodges Earthquake');
    const pinsir = mkAb(127, 50, 'moldbreaker', ['earthquake']);
    const b2 = duel(pinsir, mkAb(92, 50, 'levitate', ['lick']));
    const hp2 = b2.active('e').hp; never(() => b2.turn({ type: 'move', idx: 0 }));
    if (!(b2.active('e').hp < hp2)) out.problems.push('Mold Breaker should hit through Levitate');
    const jolt = mkAb(135, 50, 'voltabsorb', ['tackle']); jolt.hp = 50;
    const b3 = duel(mkAb(25, 50, 'static', ['thunderbolt']), jolt);
    never(() => b3.turn({ type: 'move', idx: 0 }));
    if (!(jolt.hp > 50)) out.problems.push('Volt Absorb should heal: ' + jolt.hp);
    const vul = mkAb(37, 40, 'flashfire', ['ember']);
    const b4 = duel(mkAb(4, 40, 'blaze', ['ember']), vul);
    never(() => b4.turn({ type: 'move', idx: 0 })); eq(b4.sides.e.vol.flashFire, true, 'Flash Fire activates');
    const geo = mkAb(74, 5, 'sturdy', ['tackle']);
    const b5 = duel(createPokemon(9, 80), geo); b5.sides.p.party[0].moves = [{ id: 'surf', pp: 15 }];
    never(() => b5.turn({ type: 'move', idx: 0 })); eq(geo.hp, 1, 'Sturdy survives from full HP');
  }
  {
    const fat = mkAb(143, 50, 'thickfat'), imm = mkAb(143, 50, 'immunity');
    imm.stats = { ...fat.stats }; // the same Snorlax but for its ability
    const zard = createPokemon(6, 50);
    const d1 = duel(zard, fat).calcDamage('p', 'e', MOVES.flamethrower, { roll: 1 }).dmg;
    const d2 = duel(zard, imm).calcDamage('p', 'e', MOVES.flamethrower, { roll: 1 }).dmg;
    if (!(d1 < d2 * 0.6)) out.problems.push('Thick Fat should halve Fire damage ' + d1 + ' vs ' + d2);
    const eevee = mkAb(133, 50, 'adaptability'); eq(duel(eevee, createPokemon(1, 50)).stab('p', MOVES.tackle), 2, 'Adaptability STAB');
    const sc = mkAb(123, 50, 'technician'), sw = mkAb(123, 50, 'swarm'); sc.ivs = sw.ivs; sc.stats = calcStats(sc); sw.stats = sc.stats;
    const bulba = createPokemon(1, 50); // the same target for both, so only the ability differs
    const t1 = duel(sc, bulba).calcDamage('p', 'e', MOVES.quickattack, { roll: 1 }).dmg;
    const t2 = duel(sw, bulba).calcDamage('p', 'e', MOVES.quickattack, { roll: 1 }).dmg;
    if (!(t1 > t2 * 1.2)) out.problems.push('Technician boost missing ' + t1 + ' vs ' + t2);
  }
  {
    const clo = mkAb(91, 100, 'skilllink', ['iciclespear']);
    const b = duel(clo, createPokemon(143, 100));
    never(() => b.turn({ type: 'move', idx: 0 }));
    if (!texts(b).includes('hit 5 times')) out.problems.push('Skill Link should hit 5 times: ' + texts(b));
    const k = createPokemon(115, 100); k.item = 'kangaskhanite'; k.moves = [{ id: 'tackle', pp: 35 }];
    const b2 = new Battle({ kind: 'trainer', playerParty: [k], enemyParty: [createPokemon(143, 100)], trainer: { title: 'T' }, bag: {}, keys: allKeys });
    never(() => b2.turn({ type: 'move', idx: 0, gimmick: 'mega' }));
    eq(b2.ab('p'), 'parentalbond', 'Mega Kangaskhan ability');
    if (!texts(b2).includes('hit 2 times')) out.problems.push('Parental Bond should hit twice: ' + texts(b2));
  }
  {
    const zubat = mkAb(41, 30, 'innerfocus', ['supersonic']);
    const b = duel(zubat, mkAb(1, 30, 'overgrow', ['growl']));
    always(() => b.turn({ type: 'move', idx: 0 }));
    if (!(b.sides.e.vol.confused > 0 || texts(b).includes('snapped out'))) out.problems.push('Supersonic should confuse: ' + texts(b));
    const b2 = duel(mkAb(41, 30, 'innerfocus', ['supersonic']), mkAb(79, 30, 'owntempo', ['growl']));
    always(() => b2.turn({ type: 'move', idx: 0 })); eq(b2.sides.e.vol.confused, 0, 'Own Tempo blocks confusion');
    const per = mkAb(1, 30, 'overgrow', ['growl']); per.item = 'persimberry';
    const b3 = duel(mkAb(41, 30, 'innerfocus', ['supersonic']), per);
    always(() => b3.turn({ type: 'move', idx: 0 })); eq(b3.sides.e.vol.confused, 0, 'Persim Berry cures confusion'); eq(per.item, null, 'Persim Berry eaten');
  }
  {
    const sit = mkAb(1, 50, 'overgrow', ['growl']); sit.item = 'sitrusberry'; sit.hp = Math.ceil(sit.stats.hp * 0.55);
    const b = duel(createPokemon(6, 50), sit); b.sides.p.party[0].moves = [{ id: 'tackle', pp: 35 }];
    never(() => b.turn({ type: 'move', idx: 0 }));
    if (sit.item || !texts(b).includes('Sitrus')) out.problems.push('Sitrus Berry not eaten: ' + texts(b));
    const sit2 = mkAb(1, 50, 'overgrow', ['growl']); sit2.item = 'sitrusberry';
    const b2 = duel(mkAb(23, 50, 'unnerve', ['tackle']), sit2); sit2.hp = 10; b2.berryCheck('e'); eq(sit2.item, 'sitrusberry', 'Unnerve stops berries');
    const oc = mkAb(1, 50, 'overgrow'); oc.item = 'occaberry';
    const bo = duel(createPokemon(6, 50), oc);
    const full = bo.calcDamage('p', 'e', MOVES.flamethrower, { roll: 1 }).dmg, half = bo.calcDamage('p', 'e', MOVES.flamethrower, { roll: 1, resist: true }).dmg;
    if (!(half <= Math.ceil(full / 2))) out.problems.push('resist berry should halve');
    eq(bo.resistBerry('e', MOVES.flamethrower, 2), true, 'Occa Berry eaten on a super-effective Fire hit');
    const gl = mkAb(143, 50, 'gluttony'); gl.item = 'liechiberry'; gl.hp = Math.floor(gl.stats.hp * 0.45);
    const bg = duel(createPokemon(1, 50), gl); bg.berryCheck('e'); eq(bg.sides.e.vol.stages.atk, 1, 'Gluttony eats a pinch berry at half HP');
  }
  {
    const f = mkAb(35, 30, 'cutecharm'); f.gender = 'F';
    const m = createPokemon(19, 30); m.gender = 'M'; m.moves = [{ id: 'tackle', pp: 35 }];
    const b = duel(m, f); always(() => b.turn({ type: 'move', idx: 0 }));
    eq(!!b.sides.p.vol.attract, true, 'Cute Charm infatuates the opposite gender');
    const m2 = createPokemon(19, 30); m2.gender = 'F'; m2.moves = [{ id: 'tackle', pp: 35 }];
    const b2 = duel(m2, f); always(() => b2.turn({ type: 'move', idx: 0 })); eq(b2.sides.p.vol.attract, false, 'Cute Charm needs opposite genders');
    const gengar = mkAb(94, 50, 'cursedbody', ['splash']); const hitter = createPokemon(143, 50); hitter.moves = [{ id: 'bite', pp: 25 }];
    const b3 = duel(hitter, gengar); always(() => b3.turn({ type: 'move', idx: 0 }));
    eq(b3.isDisabled('p', 0), true, 'Cursed Body disables the move'); eq(b3.usableMoves('p').length, 0, 'disabled move not usable');
  }
  {
    const g = createPokemon(94, 50); g.item = 'gengarite';
    const b = new Battle({ kind: 'wild', playerParty: [createPokemon(1, 50), createPokemon(4, 50)], enemyParty: [g], bag: {}, keys: allKeys });
    g._mega = 'gengarite'; g.stats = calcStats(g);
    eq(b.trapped('p'), true, 'Shadow Tag traps'); b.turn({ type: 'switch', idx: 1 }); eq(b.sides.p.active, 0, "can't switch out of Shadow Tag");
    const b2 = new Battle({ kind: 'wild', playerParty: [createPokemon(92, 50)], enemyParty: [g], bag: {}, keys: {} }); eq(b2.trapped('p'), false, 'Ghosts escape Shadow Tag');
    delete g._mega;
    const run = mkAb(19, 5, 'runaway'); const b3 = duel(run, createPokemon(150, 90), { kind: 'wild' });
    let fled = 0; for (let i = 0; i < 20; i++) if (b3.tryRun()) fled++; eq(fled, 20, 'Run Away always escapes');
    const ab = mkAb(63, 30, 'synchronize', ['growl']); const thw = createPokemon(25, 30); thw.moves = [{ id: 'thunderwave', pp: 20 }];
    const b4 = duel(thw, ab); always(() => b4.turn({ type: 'move', idx: 0 }));
    eq(ab.status, 'par', 'Thunder Wave paralyzes'); eq(thw.status, null, 'Electric types are immune to Synchronize paralysis');
    const ab2 = mkAb(63, 30, 'synchronize', ['growl']); const tox = createPokemon(19, 30); tox.moves = [{ id: 'toxic', pp: 10 }];
    const b5 = duel(tox, ab2); always(() => b5.turn({ type: 'move', idx: 0 })); eq(ab2.status, 'tox', 'Toxic badly poisons'); eq(tox.status, 'tox', 'Synchronize passes bad poison back');
  }
  // Random battles with random abilities and berries.
  const berryIds = BERRY_LIST.map(x => x[0]);
  const abilitySeen = new Set();
  for (let i = 0; i < 600; i++) {
    const mk = () => { const m = createPokemon(1 + Math.floor(Math.random() * (POKEMON.length - 1)), 20 + Math.floor(Math.random() * 50));
      const [reg, h] = SPECIES_ABILITIES[m.id]; m.ability = Math.random() < 0.3 && h ? 'H' : Math.floor(Math.random() * reg.length);
      if (Math.random() < 0.5) m.item = berryIds[Math.floor(Math.random() * berryIds.length)]; return m; };
    const party = [mk(), mk(), mk()], enemy = [mk(), mk(), mk()];
    const b = new Battle({ kind: Math.random() < 0.5 ? 'wild' : 'trainer', playerParty: party, enemyParty: enemy, trainer: { title: 'T' }, bag: {}, keys: {} });
    b.start();
    let n = 0;
    while (b.state !== 'over' && n < 400) {
      n++;
      if (b.state === 'forceSwitch' || b.state === 'pivot') { b.turn({ type: 'switch', idx: party.findIndex((m, j) => m.hp > 0 && j !== b.sides.p.active) }); continue; }
      const usable = b.usableMoves('p');
      if (Math.random() < 0.05) { const s2 = party.findIndex((m, j) => m.hp > 0 && j !== b.sides.p.active); if (s2 >= 0) { b.turn({ type: 'switch', idx: s2 }); continue; } }
      b.turn({ type: 'move', idx: usable.length ? usable[Math.floor(Math.random() * usable.length)] : -1 });
      for (const e of b.events) {
        if (e.t === 'msg' && /undefined|NaN|null|\\[object/.test(e.text)) out.problems.push('bad ability text: ' + e.text);
        if (e.t === 'ability') abilitySeen.add(e.name);
      }
      for (const side of ['p', 'e']) { const m = b.active(side); if (!(m.hp >= 0 && m.hp <= m.stats.hp)) out.problems.push('ability hp out of range ' + monName(m) + ' ' + m.hp + '/' + m.stats.hp); }
    }
    if (b.state !== 'over' && b.result !== 'run') out.problems.push('ability battle did not finish');
  }
  out.abilityBanners = abilitySeen.size;
  if (abilitySeen.size < 25) out.problems.push('few abilities activated in random battles: ' + abilitySeen.size);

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
  // Rarity: evolving is always at least as rare, and one tier up unless strong ones are Rare already. A tier up is met less often.
  for (const p of POKEMON.slice(1)) {
    for (let gen = p.gen; gen <= REGION_DEX.length; gen++) if (preEvoOf(p, gen) && rarityTier(p, gen) <= rarityTier(POKEMON[p.preEvo.id], gen)) out.problems.push(p.name + ' is not rarer than what it evolves from');
  }
  // Encounter chances: 100% in every place, 1% for each Very Rare one, 60 / 30 / 9 for the rest, and the wild follows them.
  for (const l of LOCATIONS) {
    const own = l.also || {}, c = [...wildChances(l)].filter(([p]) => !own[p.id]), left = 100 - Object.values(own).reduce((a, b) => a + b, 0), tier = (p) => rarityTier(p, regionOf(l).gen), sum = (f) => c.filter(([p]) => f(p)).reduce((s, [, x]) => s + x, 0), v = sum((p) => tier(p) >= 3), near = (a, b) => Math.abs(a - b) < 1e-9;
    const rares = c.filter(([p]) => tier(p) === 2), has = [0, 1, 2].map((t) => c.some(([p]) => tier(p) === t));
    if (!near(sum(() => true), left) || c.some(([p, x]) => tier(p) >= 3 && x !== 1) || (rares.length && !near(sum((p) => tier(p) === 2) / (left - v), (l.rares || 9) / 99))) out.problems.push('chances at ' + l.name);
    if (has.every(Boolean) && !near(sum((p) => tier(p) === 0), 2 * sum((p) => tier(p) === 1))) out.problems.push('Common and Uncommon at ' + l.name);
    if (v && rares.some(([, x]) => x <= 1)) out.problems.push('a Rare is harder to find than a Very Rare at ' + l.name);
    const n = 20000, met = {};
    for (let i = 0; i < n; i++) { const m = rollEncounter(l); met[m.id] = (met[m.id] || 0) + 1; }
    for (const [p, x] of c) if (Math.abs(((met[p.id] || 0) / n) * 100 - x) > 5 * Math.sqrt((x * (100 - x)) / n) + 0.05) out.problems.push(p.name + ' is met ' + (met[p.id] || 0) + ' times in ' + n + ' at ' + l.name + ', not ' + x + '%');
  }
  out.rarity = [16, 17, 18, 130, 143, 1, 3, 147, 149, 150].map((id) => POKEMON[id].name + ': ' + rarityOf(POKEMON[id])).join(', ');
  if (out.rarity !== 'Pidgey: Common, Pidgeotto: Uncommon, Pidgeot: Rare, Gyarados: Rare, Snorlax: Rare, Bulbasaur: Very Rare, Venusaur: Very Rare, Dratini: Very Rare, Dragonite: Very Rare, Mewtwo: Legendary') out.problems.push('rarity: ' + out.rarity);
  // Gym rematches: the team follows the level cap and the badges; every species fits its level; the gimmick is the ace's.
  // Then the first battles of the leaders, the Elite Four and the Champion: a picture, names in Chinese, abilities and a gimmick that works.
  for (const { id: region, gen, gyms, four, champion, starters, name: regionName } of everyRegion) gyms.forEach((g, i) => {
    const bad = (m) => out.problems.push(regionName + ': ' + g.leader + "'s rematch " + m), stone = g.gimmick && g.gimmick.item && MEGA_FORMS[g.gimmick.item];
    for (let badges = i + 1; badges <= 8; badges++) {
      const cap = levelCap(badges, false, starters[0], region), t = gymRematchTeam(i, badges, false, starters[0], region);
      if (t.length !== Math.max(g.team.length, Math.min(6, 2 + Math.ceil(badges / 2))) || t[t.length - 1][1] !== cap || t.some(([id, lv]) => lv > cap || lv < cap - 3 || fitLevel(POKEMON[id], lv, gen) !== lv || POKEMON[id].gen > gen)
        || new Set(t.map((x) => x[0])).size !== t.length) bad('with ' + badges + ' badges: ' + JSON.stringify(t));
      if (stone && t[t.length - 1][0] !== stone.species) bad('cannot Mega Evolve');
    }
    // As the Champion: six fully evolved Lv 90 Pokémon, four of the leader's type, and an answer to everything that beats that type.
    const t = gymRematchTeam(i, 8, true, starters[0], region), ids = t.map((x) => x[0]), types = ids.map((id) => POKEMON[id].types);
    if (new Set(ids).size !== 6 || t.some((x) => x[1] !== 90) || ids.some((id) => evolutionsUpTo(POKEMON[id], gen).length || POKEMON[id].legendary || POKEMON[id].gen > gen)) bad('at Lv 90: ' + ids);
    // Four, or as many as there are: only two fully evolved Ghosts and Dragons exist in Johto.
    const most = Math.min(4, POKEMON.slice(1).filter((p) => p.gen <= gen && !p.legendary && p.types.includes(g.type) && !evolutionsUpTo(p, gen).length).length);
    if (types.filter((x) => x.includes(g.type)).length !== most || !types[5].includes(g.type) || (stone && ids[5] !== stone.species)) bad('at Lv 90 has the wrong types');
    const team = buildTeam(t, true, true, 8, bossEvs(8), gen);
    if (stone || g.gimmick && g.gimmick.item) team[5].item = g.gimmick.item;
    gearTeam(team, bossEvs(8));
    for (const w of Object.keys(TYPE_CHART).filter((x) => typeEffectiveness(x, [g.type]) > 1)) {
      if (!types.some((x) => x.some((y) => TYPE_CHART[y].x2.includes(w)))) bad('has nothing against ' + w);
    }
    if (new Set(team.map((m) => m.item)).size !== 6 || team.some((m) => !m.item)) bad('items: ' + team.map((m) => m.item));
    for (const m of team) {
      const hits = m.moves.map((x) => MOVES[x.id]).filter((x) => x.cat !== 'X');
      if (m.moves.length !== 4 || new Set(hits.map((x) => x.type)).size < 3 || evTotal(m) !== 2 * bossEvs(8)) bad(POKEMON[m.id].name + ': ' + m.moves.map((x) => x.id));
    }
    if (g.gimmick && g.gimmick.type === 'z' && !team[5].moves.some((x) => MOVES[x.id].type === ITEMS[g.gimmick.item].ztype)) bad('has no move for its Z-Crystal');
    if (i) return;
    // Once for each region: everyone's first battle.
    const champ = { ...champion, team: champion.team(starters[0]) };
    for (const [f, badges] of [...gyms.map((x, k) => [x, k]), ...[...four, champ].map((x) => [x, 8])]) {
      const no = (m) => out.problems.push(regionName + ': ' + f.leader + ' ' + m), gim = f.gimmick;
      if (!TRAINER_SPRITES[f.sprite || f.leader] || !ZH_NAMES.people[f.leader]) no('has no picture or Chinese name');
      if (gen > 1 && f.team.some(([id]) => !bossAbility(id, gen) || POKEMON[id].gen > gen)) no('has a Pokémon without a boss ability, or from a later region');
      if (!gim) continue;
      const mon = buildTeam([f.team[gim.slot]], true, true, badges, bossEvs(badges), gen)[0];
      mon.item = gim.item || null; if (gim.gmax) mon.gmax = true;
      if (!bossAbility(mon.id, gen) || (gim.gmax && !gmaxOf(mon))) no('ability or Gigantamax');
      const b = new Battle({ kind: 'trainer', playerParty: [createPokemon(143, 70)], enemyParty: [mon], trainer: { title: 'T', gimmick: { ...gim, slot: 0 } }, bag: {}, keys: { mega: 1, z: 1, dmax: 1, tera: 1 } });
      if (!b.canGimmick('e', gim.type)) no("can't use " + gim.type);
    }
  });
  // The League when you defend your title: everyone of the first battle, fully evolved, in a team of six at Lv 90 that has an answer
  // to everything that beats the type, with a battle item each and a gimmick that works.
  for (const { id: region, gen, four, champion, starters, name: regionName } of everyRegion) for (const s of starters) [...four, { ...champion, team: champion.team(s) }].forEach((f, stage) => {
    const bad = (m) => out.problems.push(regionName + ': ' + f.leader + "'s Lv 90 team " + m), gim = { ...f.gimmick, slot: 5 };
    const grown = (id) => { const e = evolutionsUpTo(POKEMON[id], gen); return e.length ? grown(e[0].to) : id; };
    const t = leagueRematchTeam(stage, s, region), ids = t.map((x) => x[0]), types = ids.map((id) => POKEMON[id].types);
    if (new Set(ids).size !== 6 || t.some((x) => x[1] !== 90) || ids.some((id) => grown(id) !== id || POKEMON[id].legendary || POKEMON[id].gen > gen)) bad('is ' + ids);
    if (f.team.some(([id]) => !ids.includes(grown(id))) || ids[5] !== grown(f.team[f.gimmick.slot][0])) bad('lacks someone of the first battle: ' + ids);
    if (f.type) for (const w of Object.keys(TYPE_CHART).filter((x) => typeEffectiveness(x, [f.type]) > 1)) if (!types.some((x) => x.some((y) => TYPE_CHART[y].x2.includes(w)))) bad('has nothing against ' + w);
    const team = buildTeam(t, true, true, 8, bossEvs(8), gen);
    if (gim.item) team[5].item = gim.item;
    if (gim.gmax) team[5].gmax = true;
    gearTeam(team, bossEvs(8));
    if (new Set(team.map((m) => m.item)).size !== 6 || team.some((m) => !m.item)) bad('items: ' + team.map((m) => m.item));
    for (const m of team) if (m.moves.length !== 4 || new Set(m.moves.map((x) => MOVES[x.id]).filter((x) => x.cat !== 'X').map((x) => x.type)).size < 3 || evTotal(m) !== 2 * bossEvs(8)) bad(POKEMON[m.id].name + ': ' + m.moves.map((x) => x.id));
    if (gim.type === 'z' && !team[5].moves.some((x) => MOVES[x.id].type === ITEMS[gim.item].ztype)) bad('has no move for its Z-Crystal');
    const b = new Battle({ kind: 'trainer', playerParty: [createPokemon(143, 90)], enemyParty: [team[5]], trainer: { title: 'T', smart: true, gimmick: { ...gim, slot: 0 } }, bag: {}, keys: { mega: 1, z: 1, dmax: 1, tera: 1 } });
    if (!b.canGimmick('e', gim.type)) bad("can't use " + gim.type);
  });
  // Boss abilities that only count from a later region on don't touch those before it.
  for (const [g, list] of Object.entries(LATER_BOSS_ABILITY)) for (const [id, a] of Object.entries(list)) if (POKEMON[id].gen >= g || abilitySlotFor(+id, a) === null || BOSS_ABILITY[id] || bossAbility(+id, g - 1) || bossAbility(+id, +g) !== a) out.problems.push('later boss ability of ' + POKEMON[id].name);
  if ([1, 3, 4, 6, 7, 8].map((n) => rematchSmart(n, false)).join() !== 'false,false,0.5,0.5,true,true' || rematchSmart(8, true) !== true) out.problems.push('rematchSmart');
  {
    const n = 4000, count = (smart) => { const b = new Battle({ kind: 'trainer', playerParty: [createPokemon(25, 20)], enemyParty: [createPokemon(74, 20)], trainer: { title: 'T', smart }, bag: {}, keys: {} }); let c = 0; for (let i = 0; i < n; i++) c += b.thinksAhead(); return c / n; };
    if (count(true) !== 1 || count(false) !== 0 || Math.abs(count(0.5) - 0.5) > 0.05) out.problems.push('thinksAhead');
  }
  // The Pokédex tells where every Mega Stone comes from: a challenge, Misty (the starter's own) or the Mart.
  for (const [stone, f] of Object.entries(MEGA_FORMS)) {
    if (!ABILITIES[MEGA_ABILITY[f.form]] || STAT_KEYS.some((k) => !(f.base[k] > 0))) out.problems.push(f.name + ' lacks an ability or a stat');
    if (!CHALLENGES.some((c) => c.reward === stone && LOCATIONS.some((l) => l.id === c.loc)) && !(everyRegion.some((r) => r.shop.includes(stone)) && ITEMS[stone].badges) && !later(stone) && !MOVES[stone]) out.problems.push('no source for ' + stone);
  }
  if (!GYMS[1].rewards.includes('starterstone')) out.problems.push('Misty should give the starter its Mega Stone');
  if (LOSS_PAYOUT.length !== GYMS.length + 1) out.problems.push('LOSS_PAYOUT needs one number for each count of badges');
  out.catchRates = [16, 25, 1, 143, 149, 150].map(id => POKEMON[id].name + ':' + POKEMON[id].catchRate + ' (' + rarityOf(POKEMON[id]) + ')');
  // Catching follows Scarlet and Violet.
  {
    const near = (a, b) => Math.abs(a - b) < 1e-9;
    const wild = (id, lv, hp = 1, status = null) => { const m = createPokemon(id, lv); m.hp = Math.max(1, Math.round(m.stats.hp * hp)); m.status = status; return m; };
    const odds = (m, ball = 1, badges = 8, caught = 0) => catchOdds(m, ball, { badges, caught });
    const rate = (m, n, ...a) => { let c = 0; for (let i = 0; i < n; i++) if (tryCatch(m, ...a).caught) c++; return c / n; };
    const full = wild(149, 60), x = 45 / 3;
    const c = out.catching = {
      official: [1, 16, 25, 143, 149, 150, 151].map(id => POKEMON[id].catchRate).join() === '45,255,190,25,45,3,45',
      base: near(odds(full).x, x) && near(odds(full).hold, (x / 255) ** (3 / 16)),
      ball: near(odds(full, 2).x, x * 2),
      status: near(odds(wild(149, 60, 1, 'slp')).x, x * 2.5) && near(odds(wild(149, 60, 1, 'frz')).x, x * 2.5) && near(odds(wild(149, 60, 1, 'par')).x, x * 1.5),
      low: near(odds(wild(149, 1)).x, x * 3.4) && near(odds(wild(149, 12)).x, x * 1.2) && near(odds(wild(149, 13)).x, x),
      badges: near(odds(wild(149, 46), 1, 2).x, x * 0.8 ** 3) && near(odds(wild(149, 25), 1, 0).x, x) && near(odds(wild(149, 26), 1, 0).x, x * 0.8) && near(odds(wild(149, 61), 1, 0).x, x * 0.8 ** 8),
      critical: odds(full, 1, 8, 30).crit === 0 && odds(full, 1, 8, 31).crit === 1 / 256 && odds(full, 1, 8, 151).crit === 2 / 256,
      master: rate(wild(150, 70), 200, 255) === 1,
      sure: rate(wild(16, 5, 0.1), 200, 2, { badges: 0, caught: 1 }) === 1,
      chance: Math.abs(rate(full, 40000, 1, { badges: 8, caught: 0 }) - (x / 255) ** 0.75) < 0.01,
      shakes: Array.from({ length: 3000 }, () => tryCatch(full, 2, { badges: 8, caught: 151 })).every(r => (r.caught ? r.shakes === (r.critical ? 1 : 3) : r.critical ? r.shakes === 0 : r.shakes <= 3)),
    };
    // A caught Pokémon keeps its ball, also when it evolves. Trainers use better balls later on.
    const foe = wild(16, 5, 0.1), b = new Battle({ kind: 'wild', playerParty: [wild(149, 60)], enemyParty: [foe], bag: { ultraball: 1, masterball: 1 }, keys: {}, catching: { badges: 8, caught: 0 } });
    b.start(); b.turn({ type: 'ball', item: 'masterball' });
    c.keepsBall = foe.ball === 'masterball' && ballOf(foe) === 'masterball' && (evolve(foe, 17), ballOf(foe) === 'masterball');
    c.noBall = ballOf(wild(1, 5)) === 'pokeball' && ballOf({ ball: 'nothing' }) === 'pokeball';
    c.trainerBall = [0, 1, 2, 4, 5, 8].map((n) => buildTeam([[16, 10]], false, false, n)[0].ball).join() === 'pokeball,pokeball,greatball,greatball,ultraball,ultraball';
    for (const k in c) if (!c[k]) throw new Error('catching: ' + k);
  }
  // 8. Trainer AI: a few clear situations.
  const aiBattle = (party, enemy, item = null) => new Battle({ kind: 'trainer', playerParty: party, enemyParty: enemy, trainer: { title: 'AI', item }, bag: {}, keys: {} });
  const withMoves = (mon, ids) => { mon.moves = ids.map(id => ({ id, pp: MOVES[id].pp })); mon.ability = 0; return mon; };
  const ai = {};
  {
    // Switch: Charmander facing a Squirtle that has shown Water Gun, with Bulbasaur on the bench.
    const b = aiBattle([withMoves(createPokemon(7, 20), ['watergun', 'tackle'])], [withMoves(createPokemon(4, 20), ['ember', 'tackle']), withMoves(createPokemon(1, 20), ['vinewhip', 'tackle'])]);
    b.seen.moves.set(b.active('p').uid, new Set(['watergun']));
    const a = b.chooseEnemyAction(); ai.switchOut = JSON.stringify(a);
    if (!(a.type === 'switch' && a.idx === 1)) out.problems.push('AI did not switch Charmander out to Bulbasaur vs Squirtle: ' + JSON.stringify(a));
  }
  {
    // Heal: a trainer Pokémon at 25% HP with a Hyper Potion, facing a sturdy foe it can't knock out
    // this turn and that hits weakly.
    const foe = withMoves(createPokemon(11, 30), ['tackle']), me = withMoves(createPokemon(20, 30), ['tackle']);
    me.hp = Math.floor(me.stats.hp * 0.25);
    const b = aiBattle([foe], [me, withMoves(createPokemon(19, 30), ['tackle'])], 'hyperpotion');
    const a = b.chooseEnemyAction(); ai.heal = JSON.stringify(a);
    if (a.type !== 'item') out.problems.push('AI did not heal at 25% HP: ' + JSON.stringify(a));
    b.turn({ type: 'move', idx: 0 });
    if (!b.events.some(e => e.t === 'msg' && /AI used a Hyper Potion/.test(e.text)) || b.trainerItem) out.problems.push('AI heal did not happen or the item was not used up');
  }
  {
    // Turn order: a slow Rattata can finish a faster, nearly fainted foe only with Quick Attack.
    const foe = withMoves(createPokemon(101, 30), ['tackle']); foe.hp = 3;
    const b = aiBattle([foe], [withMoves(createPokemon(19, 20), ['tackle', 'quickattack', 'tailwhip'])]);
    const a = b.chooseEnemyAction(); ai.priority = JSON.stringify(a);
    if (a.idx !== 1) out.problems.push('AI did not pick Quick Attack to finish a faster foe: ' + JSON.stringify(a));
  }
  {
    // About to faint but faster: attack instead of a stat move that would never pay off.
    const foe = withMoves(createPokemon(76, 50), ['rockslide']);
    const me = withMoves(createPokemon(53, 40), ['swordsdance', 'tackle']); me.hp = 5;
    const b = aiBattle([foe], [me]);
    b.seen.moves.set(foe.uid, new Set(['rockslide']));
    let setup = 0;
    for (let k = 0; k < 20; k++) if (b.chooseEnemyAction().idx === 0) setup++;
    ai.doomedSetup = setup + '/20';
    if (setup) out.problems.push('AI used a stat move while about to faint: ' + setup + '/20');
  }
  {
    // Send-out: when Geodude faints vs Squirtle, Oddish comes out instead of the next in line (Charmander).
    const foe = withMoves(createPokemon(7, 25), ['watergun']);
    const b = aiBattle([foe], [withMoves(createPokemon(74, 20), ['tackle']), withMoves(createPokemon(4, 20), ['ember']), withMoves(createPokemon(43, 20), ['megadrain'])]);
    b.seen.moves.set(foe.uid, new Set(['watergun']));
    b.active('e').hp = 0;
    b.events = []; b.faintCheck(); b.replacements();
    ai.sendOut = monName(b.active('e'));
    if (b.active('e').id !== 43) out.problems.push('AI sent out ' + monName(b.active('e')) + ' instead of Oddish vs Squirtle');
  }
  {
    // Hidden moves: a Pikachu that hasn't used a move is only expected to have Electric attacks,
    // so a Ground-type trainer Pokémon stays in.
    const foe = withMoves(createPokemon(25, 30), ['surf', 'thunderbolt']);
    const b = aiBattle([foe], [withMoves(createPokemon(50, 30), ['dig', 'tackle']), withMoves(createPokemon(60, 30), ['watergun'])]);
    const a = b.chooseEnemyAction(); ai.hiddenMoves = JSON.stringify(a);
    if (a.type === 'switch') out.problems.push('AI reacted to a move it has not seen: ' + JSON.stringify(a));
  }
  out.ai = ai;
  // 9. XP rules: multiplier, Exp. Share, Lucky Egg, level cap and the Training Grounds.
  {
    const xpRun = (xp, egg = false) => {
      const lead = createPokemon(4, 20), bench = createPokemon(7, 20);
      if (egg) lead.item = 'luckyegg';
      const foe = createPokemon(19, 20); foe.hp = 1;
      const b = new Battle({ kind: 'wild', playerParty: [lead, bench], enemyParty: [foe], bag: {}, xp });
      const x0 = lead.xp, y0 = bench.xp;
      b.active('e').hp = 0; b.faintCheck();
      return [lead.xp - x0, bench.xp - y0];
    };
    const base = xpRun({}), fast = xpRun({ mult: 2 }), shared = xpRun({ share: true }), egg = xpRun({}, true);
    out.xpRules = { base, fast, shared, egg };
    if (fast[0] !== Math.floor(base[0] * 2) && fast[0] !== Math.floor(xpYield(createPokemon(19, 20), false) * 2)) out.problems.push('Fast XP did not double XP: ' + fast + ' vs ' + base);
    if (base[1] !== Math.floor(base[0] / 2)) out.problems.push('benched Pokémon should get half XP: ' + base);
    if (shared[1] !== shared[0]) out.problems.push('Exp. Share should give benched Pokémon full XP: ' + shared);
    if (egg[0] !== Math.floor(base[0] * 1.5)) out.problems.push('Lucky Egg should give 1.5x XP: ' + egg + ' vs ' + base);
    // Level cap: XP stops at the cap and the extra is lost.
    const m = createPokemon(4, 12);
    gainXp(m, 100000, 13);
    if (m.level !== 13 || m.xp !== xpForLevel(13)) out.problems.push('level cap did not stop at 13: Lv ' + m.level + ', ' + m.xp + ' XP');
    if (gainXp(m, 5000, 13).length || m.xp !== xpForLevel(13)) out.problems.push('a Pokémon at the cap still gained XP');
    out.caps = [0, 1, 7, 8].map(bd => levelCap(bd, false, 1)).concat(levelCap(8, true, 1));
    if (out.caps.join() !== '15,22,52,65,100') out.problems.push('unexpected level caps: ' + out.caps);
    // XP Candies are gone, and old ones in a save are refunded at their Mart price.
    for (const k of ['xpcandys', 'xpcandym', 'xpcandyl']) if (ITEMS[k]) out.problems.push(k + ' should be removed');
    // Training Grounds team: size by badges, at the given level (who can be in it is tested with the Nugget Bridge).
    const tt = trainingTeam(3, false, 27.4);
    out.trainingTeam = JSON.stringify(tt);
    if (tt.length !== 2 || tt.some(([id, lv]) => lv < 27 || !POKEMON[id])) out.problems.push('bad Training Grounds team: ' + out.trainingTeam);
  }
  // 10. New Megas (Legends: Z-A) and their abilities, and forfeiting.
  {
    const allKeys2 = { mega: true, z: true, dmax: true, tera: true };
    const megaBattle = (stone, lv, foeMon, moves) => {
      const m = createPokemon(MEGA_FORMS[stone].species, lv); m.item = stone; m.ability = 0;
      if (moves) m.moves = moves.map(id => ({ id, pp: MOVES[id].pp }));
      const b = new Battle({ kind: 'trainer', playerParty: [m], enemyParty: [foeMon], trainer: { title: 'T' }, bag: {}, keys: allKeys2 });
      b.start();
      return { b, m };
    };
    const quiet = (id, lv) => { const f = createPokemon(id, lv); f.moves = [{ id: 'splash', pp: 40 }]; f.ability = 0; return f; };
    for (const st of ['raichunitex', 'raichunitey', 'clefablite', 'victreebelite', 'starminite', 'dragoninite']) {
      if (!ITEMS[st] || !ITEMS[st].name) out.problems.push('no item for ' + st);
      if (!CHALLENGES.some(c => c.reward === st)) out.problems.push('no challenge gives ' + st);
    }
    // Electric Surge: Mega Raichu X sets Electric Terrain when it Mega Evolves.
    { const { b } = megaBattle('raichunitex', 50, quiet(129, 50), ['thunderbolt']);
      b.turn({ type: 'move', idx: 0, gimmick: 'mega' });
      if (b.field.terrain !== 'electric') out.problems.push('Electric Surge did not set Electric Terrain'); }
    // Huge Power: Mega Starmie's physical hits are about twice as strong as plain Starmie's Attack would give.
    { const { b, m } = megaBattle('starminite', 50, quiet(143, 80), ['waterfall']);
      b.turn({ type: 'move', idx: 0, gimmick: 'mega' });
      const withHP = b.calcDamage('p', 'e', MOVES.waterfall, { roll: 1 }).dmg;
      b.sides.p.vol.ability = 'illuminate';
      const without = b.calcDamage('p', 'e', MOVES.waterfall, { roll: 1 }).dmg;
      out.hugePower = withHP + ' vs ' + without;
      if (!(withHP > without * 1.8)) out.problems.push('Huge Power did not double Attack: ' + out.hugePower); }
    // Magic Bounce: Hypnosis aimed at Mega Clefable puts the user to sleep instead.
    { const foe = createPokemon(94, 50); foe.moves = [{ id: 'hypnosis', pp: 20 }]; foe.ability = 0;
      const { b, m } = megaBattle('clefablite', 50, foe, ['splash']);
      m._mega = 'clefablite'; m.stats = calcStats(m);
      b.useMove('e', { idx: 0, uid: b.active('e').uid });
      out.magicBounce = (m.status || 'none') + ' / ' + (foe.status || 'none');
      if (m.status === 'slp' || foe.status !== 'slp') out.problems.push('Magic Bounce did not reflect Hypnosis: ' + out.magicBounce); }
    // Innards Out: knocking out Mega Victreebel hurts the attacker by the HP it had left.
    { const foe = createPokemon(6, 70); foe.moves = [{ id: 'flamethrower', pp: 15 }]; foe.ability = 0;
      const { b, m } = megaBattle('victreebelite', 40, foe, ['splash']);
      m._mega = 'victreebelite'; m.stats = calcStats(m); m.hp = 30;
      const hp0 = foe.hp;
      b.useMove('e', { idx: 0, uid: b.active('e').uid });
      out.innardsOut = hp0 - foe.hp;
      if (m.hp > 0) out.problems.push('Innards Out test: Victreebel did not faint');
      else if (hp0 - foe.hp !== 30) out.problems.push('Innards Out should deal 30, dealt ' + (hp0 - foe.hp)); }
    // Johto's Mega forms, and the three abilities that came with them.
    for (const [stone, id, ability] of [['meganiumite', 154, 'megasol'], ['feraligite', 160, 'dragonize'], ['ampharosite', 181, 'moldbreaker'], ['steelixite', 208, 'sandforce'], ['scizorite', 212, 'technician'],
      ['heracronite', 214, 'skilllink'], ['skarmorite', 227, 'stalwart'], ['houndoominite', 229, 'solarpower'], ['tyranitarite', 248, 'sandstream']]) {
      const { b, m } = megaBattle(stone, 50, quiet(129, 50), ['splash']), sum = (x) => STAT_KEYS.reduce((s, k) => s + x[k], 0);
      b.turn({ type: 'move', idx: 0, gimmick: 'mega' });
      if (m.id !== id || m._mega !== stone || b.ab('p') !== ability || b.types('p') !== MEGA_FORMS[stone].types) out.problems.push(MEGA_FORMS[stone].name + ' does not work');
      eq(sum(MEGA_FORMS[stone].base) - POKEMON[id].bst, 100, MEGA_FORMS[stone].name + "'s base total rises by");
      if (stone === 'tyranitarite') eq(b.field.weather, 'sand', 'Mega Tyranitar sets a sandstorm');
    }
    { const same = (a, b, what) => { if (Math.abs(a - b) > 2 + b * 0.02) out.problems.push(what + ': ' + a + ' instead of ' + b); };
      const made = (stone, foe, moves) => { const x = megaBattle(stone, 50, foe, moves); x.m._mega = stone; x.m.stats = calcStats(x.m); return x; }, dmg = (b, id, side = 'p') => b.calcDamage(side, b.foe(side), b.abilityMove(side, b.resolveMove(side, MOVES[id])), { roll: 1 }).dmg;
      const without = (b, id) => { b.sides.p.vol.ability = 'illuminate'; const d = dmg(b, id); b.sides.p.vol.ability = null; return d; }; // the same Pokémon with an ability that does nothing here
      const sol = made('meganiumite', quiet(143, 50), ['solarbeam', 'synthesis', 'weatherball']).b;
      same(dmg(sol, 'flamethrower'), without(sol, 'flamethrower') * 1.5, 'Mega Sol, Fire moves'); same(dmg(sol, 'surf'), without(sol, 'surf') * 0.5, 'Mega Sol, Water moves');
      sol.field.weather = 'rain';
      same(dmg(sol, 'solarbeam'), without(sol, 'solarbeam') * 2, 'Mega Sol, Solar Beam in rain'); eq(sol.resolveMove('p', MOVES.weatherball).type, 'Fire', 'Mega Sol, Weather Ball'); eq(sol.accuracy('p', MOVES.thunder), 50, 'Mega Sol, Thunder');
      const foeSurf = dmg(sol, 'surf', 'e'); sol.field.weather = null; same(foeSurf, dmg(sol, 'surf', 'e') * 1.5, "Mega Sol leaves the foe's moves alone");
      const hp = sol.active('e').hp; sol.events = []; sol.useMove('p', { idx: 0, uid: sol.active('p').uid }); if (sol.active('e').hp >= hp || sol.sides.p.vol.charging) out.problems.push('Mega Sol: Solar Beam should fire at once');
      if (!sol.events.some((e) => e.t === 'ability')) out.problems.push('Mega Sol shows no banner');
      const me = sol.active('p'); me.hp = 1; sol.useMove('p', { idx: 1, uid: me.uid }); same(me.hp - 1, me.stats.hp * 2 / 3, 'Mega Sol, Synthesis');
      const croc = made('feraligite', quiet(143, 50), ['bodyslam']).b;
      eq(croc.abilityMove('p', MOVES.bodyslam).type, 'Dragon', 'Dragonize'); eq(croc.abilityMove('p', MOVES.crunch).type, 'Dark', 'Dragonize on other moves'); same(dmg(croc, 'bodyslam'), without(croc, 'bodyslam') * 1.2 * 1.5, 'Dragonize, power');
      for (const [ability, past] of [['stalwart', true], ['keeneye', false]]) { const foe = quiet(143, 80), { b } = made('skarmorite', foe, ['drillpeck']); b.sides.p.vol.ability = ability; b.sides.e.vol.sub = 60; const was = foe.hp; withRng(() => 0.5, () => b.useMove('p', { idx: 0, uid: b.active('p').uid })); eq(foe.hp < was, past, ability + ' against a substitute'); } }
    // Hoenn's Mega forms. Rayquaza needs no stone but the move Dragon Ascent, and a Z-Crystal keeps it from changing.
    { const sum = (x) => STAT_KEYS.reduce((s, k) => s + x[k], 0), hoenn = Object.entries(MEGA_FORMS).filter(([, f]) => genOf(f.species) === 3);
      const ability = { sceptilite: 'lightningrod', blazikenite: 'speedboost', swampertite: 'swiftswim', gardevoirite: 'pixilate', sablenite: 'magicbounce', mawilite: 'hugepower', aggronite: 'filter', medichamite: 'purepower', manectite: 'intimidate',
        sharpedonite: 'strongjaw', cameruptite: 'sheerforce', altarianite: 'pixilate', banettite: 'prankster', absolite: 'magicbounce', glalitite: 'refrigerate', salamencite: 'aerilate', metagrossite: 'toughclaws', latiasite: 'levitate', latiosite: 'levitate',
        blueorb: 'primordialsea', redorb: 'desolateland', dragonascent: 'deltastream' };
      eq(hoenn.length, 24, "Hoenn's Mega and Primal forms");
      for (const [key, f] of hoenn) {
        eq(sum(f.base) - POKEMON[f.species].bst, 100, f.name + "'s base total rises by"); eq(f.base.hp, POKEMON[f.species].base.hp, f.name + "'s HP");
        if (ability[key]) eq(MEGA_ABILITY[f.form], ability[key], f.name + "'s ability");
        const m = createPokemon(f.species, 50), b = new Battle({ kind: 'trainer', playerParty: [m], enemyParty: [quiet(129, 50)], trainer: { title: 'T' }, bag: {}, keys: allKeys2 }), hp = m.stats.hp;
        m.moves = ['splash', ...(f.move ? [key] : [])].map((id) => ({ id, pp: MOVES[id].pp })); m.item = f.move ? null : key; b.start();
        eq(!!m._mega, !!f.primal, f.name + ' on entry'); eq(b.gimmicksFor('p').includes('mega'), !f.primal, f.name + ' and the Mega button');
        if (f.primal) { eq(b.gimmicksFor('p').join(), '', f.name + "'s gimmicks"); eq(b.used.p, new Battle({ kind: 'trainer', playerParty: [createPokemon(1, 5)], enemyParty: [quiet(129, 5)], trainer: { title: 'T' }, bag: {} }).used.p, "Primal Reversion doesn't use up the gimmick"); if (b.events.filter((e) => e.t === 'mega' && e.primal && e.form === f.form).length !== 1) out.problems.push(f.name + ' has no change of form on screen'); }
        else { if (f.move) { m.item = 'dragoniumz'; eq(megaKey(m), null, 'Rayquaza with a Z-Crystal'); m.item = 'sitrusberry'; eq(megaKey(m), key, 'Rayquaza with a berry'); } b.turn({ type: 'move', idx: 0, gimmick: 'mega' }); }
        if (m._mega !== key || b.ab('p') !== MEGA_ABILITY[f.form] || b.types('p') !== f.types || m.stats.hp !== hp) out.problems.push(f.name + ' does not work');
        if (f.primal || f.move) eq(b.field.primal, ability[key], f.name + "'s weather");
      }
      // Without the orb, or with the wrong one, nothing happens; an ally on the bench reverts when it comes in, and only once.
      for (const [id, item] of [[382, null], [382, 'redorb'], [383, 'blueorb'], [384, 'redorb']]) { const m = createPokemon(id, 50); m.item = item; const b = new Battle({ kind: 'wild', playerParty: [m], enemyParty: [quiet(129, 50)], bag: {} }); b.start(); if (m._mega) out.problems.push(POKEMON[id].name + ' reverted with ' + item); }
      { const k = createPokemon(382, 50), g = quiet(383, 50), first = quiet(129, 50); k.item = 'blueorb'; k.moves = [{ id: 'splash', pp: 40 }]; g.item = 'redorb'; const b = new Battle({ kind: 'trainer', playerParty: [first, k], enemyParty: [g], trainer: { title: 'T' }, bag: {}, keys: allKeys2 }); b.start();
        eq([g._mega, b.field.primal].join(), 'redorb,desolateland', "a trainer's Primal Groudon"); let n = 0; for (const idx of [1, 0, 1]) { b.events = []; b.turn({ type: 'switch', idx }); n += b.events.filter((e) => e.t === 'mega').length; }
        eq([k._mega, n, b.field.primal].join(), 'blueorb,1,primordialsea', 'Primal Kyogre comes in'); } }
    // Deoxys changes its Forme for good, with its stats and its look. The total stays the same.
    { const m = createPokemon(DEOXYS, 50), normal = { ...m.stats }; eq(lookOf(m), DEOXYS, 'Normal Forme');
      for (const [k, base] of Object.entries(DEOXYS_FORMS)) { m.form = k; eq(STAT_KEYS.reduce((s, x) => s + base[x], 0), POKEMON[DEOXYS].bst, k + ' Forme total'); eq(lookOf(m), '386-' + k, k + ' Forme look'); const s = calcStats(m); if (STAT_KEYS.some((x) => Math.sign(s[x] - normal[x]) !== Math.sign(base[x] - POKEMON[DEOXYS].base[x]))) out.problems.push(k + ' Forme stats'); if (!FORM_ITEMS.deoxys.forms[k] || !SPRITE_SIZES['386-' + k]) out.problems.push(k + ' Forme has no name or size'); }
      const saved = JSON.parse(JSON.stringify(m)); eq(saved.form, 'speed', 'the Forme is saved'); }
    // Forfeit: ends a trainer battle as a loss; wild battles ignore it.
    { const b = new Battle({ kind: 'trainer', playerParty: [createPokemon(4, 10)], enemyParty: [createPokemon(19, 10)], trainer: { title: 'T' }, bag: {} });
      b.turn({ type: 'forfeit' });
      if (b.result !== 'lose' || !b.forfeited) out.problems.push('forfeit did not end the battle as a loss');
      const w = new Battle({ kind: 'wild', playerParty: [createPokemon(4, 10)], enemyParty: [createPokemon(19, 10)], bag: {} });
      w.turn({ type: 'forfeit' });
      if (w.state === 'over') out.problems.push('a wild battle can be forfeited'); }
  }
  // 11. Moves that work as in the real games.
  {
    const mon = (id, lv, moves, ability = 0) => { const m = createPokemon(id, lv); m.moves = moves.map(x => ({ id: x, pp: MOVES[x].pp })); m.ability = ability; m.ivs = Object.fromEntries(STAT_KEYS.map(k => [k, 15])); m.stats = calcStats(m); m.hp = m.stats.hp; return m; };
    const fight = (p, e) => new Battle({ kind: 'trainer', playerParty: Array.isArray(p) ? p : [p], enemyParty: Array.isArray(e) ? e : [e], trainer: { title: 'T' }, bag: {}, keys: {} });
    const say = (b) => b.events.filter(e => e.t === 'msg').map(e => e.text).join(' | ');
    const mid = (fn) => withRng(() => 0.5, fn);
    // Toxic: damage grows by 1/16 each turn.
    { const foe = mon(143, 50, ['splash'], 1), b = fight(mon(89, 50, ['toxic', 'splash']), foe);
      always(() => b.turn({ type: 'move', idx: 0 }));
      eq(foe.status, 'tox', 'Toxic badly poisons');
      const hp1 = foe.hp; mid(() => b.turn({ type: 'move', idx: 1 })); const hp2 = foe.hp; mid(() => b.turn({ type: 'move', idx: 1 }));
      const n = Math.floor(foe.stats.hp / 16);
      if (!((foe.stats.hp - hp1) === n && hp1 - hp2 === 2 * n && hp2 - foe.hp === 3 * n)) out.problems.push('Toxic damage should grow 1/16, 2/16, 3/16: ' + [foe.stats.hp - hp1, hp1 - hp2, hp2 - foe.hp] + ' n=' + n); }
    // Outrage: locked in for 2-3 turns, then confused.
    { const user = mon(149, 60, ['outrage', 'splash']), b = fight(user, mon(143, 100, ['splash']));
      let turns = 0; mid(() => { do { b.turn({ type: 'move', idx: 0 }); turns++; } while (b.sides.p.vol.lock && turns < 6); });
      if (turns < 2 || turns > 3) out.problems.push('Outrage should last 2-3 turns, lasted ' + turns);
      if (!b.sides.p.vol.confused) out.problems.push('Outrage should confuse at the end: ' + say(b)); }
    // Hyper Beam: the user must recharge.
    { const b = fight(mon(130, 60, ['hyperbeam', 'splash']), mon(143, 100, ['splash']));
      mid(() => b.turn({ type: 'move', idx: 0 }));
      const f = b.forcedAction('p'); if (!f || !f.recharge) out.problems.push('Hyper Beam should force a recharge turn');
      mid(() => b.turn({ type: 'move', idx: 1 })); if (!say(b).includes('must recharge')) out.problems.push('no recharge message: ' + say(b)); }
    // Fly: gone for a turn, then hits. The foe's attack misses meanwhile.
    { const flyer = mon(18, 50, ['fly']), foe = mon(143, 50, ['tackle']), b = fight(flyer, foe);
      const hp0 = foe.hp, my0 = flyer.hp;
      never(() => b.turn({ type: 'move', idx: 0 }));
      if (!b.events.some(e => e.t === 'hide' && e.on)) out.problems.push('Fly should hide the user');
      eq(foe.hp, hp0, 'Fly does no damage on turn 1'); eq(flyer.hp, my0, 'a Pokémon in the air dodges Tackle');
      mid(() => b.turn(b.forcedAction('p')));
      if (!(foe.hp < hp0)) out.problems.push('Fly should hit on turn 2: ' + say(b)); }
    // U-turn: the player picks who comes in.
    { const b = fight([mon(123, 50, ['uturn']), mon(1, 50, ['tackle'])], mon(143, 50, ['splash']));
      never(() => b.turn({ type: 'move', idx: 0 }));
      eq(b.state, 'pivot', 'U-turn asks for a switch');
      b.turn({ type: 'switch', idx: 1 }); eq(b.sides.p.active, 1, 'U-turn switched in the chosen Pokémon'); eq(b.state, 'choose', 'battle goes on after U-turn'); }
    // Stealth Rock: 4x weak Charizard (Fire/Flying) loses half its HP switching in.
    { const zard = mon(6, 50, ['splash']), b = fight([mon(1, 50, ['splash']), zard], mon(76, 50, ['stealthrock']));
      b.sides.p.cond.stealthrock = true;
      never(() => b.turn({ type: 'switch', idx: 1 }));
      eq(zard.stats.hp - zard.hp, Math.floor(zard.stats.hp / 2), 'Stealth Rock on Charizard'); }
    // Substitute: takes the hit and blocks status moves.
    { const user = mon(143, 50, ['substitute', 'splash']), b = fight(user, mon(25, 50, ['thunderwave']));
      never(() => b.turn({ type: 'move', idx: 0 }));
      const v = b.sides.p.vol;
      if (!v.sub) out.problems.push('Substitute not made: ' + say(b));
      eq(user.hp, user.stats.hp - Math.floor(user.stats.hp / 4), 'Substitute costs 1/4 HP');
      always(() => b.turn({ type: 'move', idx: 1 })); eq(user.status, null, 'Substitute blocks Thunder Wave'); }
    // Protect blocks, and fails more often in a row.
    { const foe = mon(143, 50, ['tackle']), user = mon(1, 50, ['protect']), b = fight(user, foe);
      never(() => b.turn({ type: 'move', idx: 0 })); eq(user.hp, user.stats.hp, 'Protect blocks Tackle'); }
    // Taunt blocks status moves; Encore locks the last move.
    { const b = fight(mon(1, 50, ['growl', 'tackle']), mon(52, 50, ['taunt']));
      never(() => b.turn({ type: 'move', idx: 1 }));
      eq(b.moveBlock('p', 0), 'taunt', 'Taunt blocks Growl'); eq(b.moveBlock('p', 1), null, 'Taunt allows Tackle');
      const b2 = fight(mon(1, 50, ['growl', 'tackle']), mon(35, 50, ['encore']));
      b2.sides.e.party[0].stats.spe = 999;
      never(() => b2.turn({ type: 'move', idx: 0 })); never(() => b2.turn({ type: 'move', idx: 1 }));
      eq(b2.moveBlock('p', 1), 'encore', 'Encore locks the last move'); }
    // Baton Pass carries stat changes.
    { const b = fight([mon(133, 50, ['swordsdance', 'batonpass']), mon(1, 50, ['tackle'])], mon(143, 50, ['splash']));
      never(() => b.turn({ type: 'move', idx: 0 })); never(() => b.turn({ type: 'move', idx: 1 }));
      if (b.state === 'pivot') b.turn({ type: 'switch', idx: 1 });
      eq(b.sides.p.active, 1, 'Baton Pass switched'); eq(b.sides.p.vol.stages.atk, 2, 'Baton Pass passes +2 Attack'); }
    // Easy mode: after a trainer's Pokémon faints you may switch, before the next one is out.
    { const team = () => [mon(65, 50, ['psychic']), mon(59, 50, ['tackle'], 0)], foes = () => { const f = [mon(66, 5, ['splash']), mon(143, 50, ['splash'])]; f[0].hp = 1; return f; };
      const make = (easy, p = team()) => { const b = new Battle({ kind: 'trainer', playerParty: p, enemyParty: foes(), trainer: { title: 'T' }, bag: {}, keys: {}, easy }); b.chooseEnemyAction = () => ({ type: 'move', idx: 0 }); never(() => b.turn({ type: 'move', idx: 0 })); return b; };
      eq(make(false).state, 'choose', 'without easy mode there is no offer');
      const stay = make(true); eq(stay.state, 'offer', 'easy mode offers a switch'); eq(stay.sides.e.active, 0, 'the next Pokémon is not out yet');
      if (stay.events.some((e) => e.t === 'send' || (e.t === 'msg' && e.text.includes('Snorlax')))) out.problems.push('the offer gives away the next Pokémon');
      stay.turn({ type: 'stay' }); eq(stay.sides.p.active, 0, 'staying keeps your Pokémon in'); eq(stay.sides.e.active, 1, 'the trainer sends its next Pokémon'); eq(stay.state, 'choose', 'the battle goes on after staying');
      const sw = make(true); sw.nextFoe = 1; sw.turn({ type: 'switch', idx: 1 });
      eq(sw.sides.p.active, 1, 'the offer switches your Pokémon'); eq(sw.state, 'choose', 'the battle goes on after the switch');
      eq(sw.sides.e.vol.stages.atk, -1, 'Intimidate works on the Pokémon that comes in'); eq(sw.active('e').hp, sw.active('e').stats.hp, 'the switch costs no turn');
      const told = sw.events.filter((e) => e.t === 'stages').pop(); if (!told || told.e.atk !== -1) out.problems.push('no stages event for Intimidate');
      eq(make(true, [team()[0]]).state, 'choose', 'no offer without a healthy teammate');
      const bad = make(true); bad.turn({ type: 'switch', idx: 0 }); eq(bad.sides.p.active, 0, 'a switch to the Pokémon in battle counts as staying'); }
    // Stat changes: the events carry the stages of that moment, also when they are reset.
    { const b = fight(mon(1, 50, ['swordsdance', 'haze', 'splash']), mon(143, 50, ['splash']));
      never(() => b.turn({ type: 'move', idx: 0 })); eq(b.events.find((e) => e.t === 'stages').p.atk, 2, 'Swords Dance shows +2 Attack');
      if (b.events.findIndex((e) => e.t === 'stages') > b.events.findIndex((e) => e.t === 'stat')) out.problems.push('stages should come before the arrows');
      never(() => b.turn({ type: 'move', idx: 1 })); eq(b.events.filter((e) => e.t === 'stages').pop().p.atk, 0, 'Haze clears the stat tags');
      never(() => b.turn({ type: 'move', idx: 2 })); eq(b.events.filter((e) => e.t === 'stages').length, 0, 'no stages event when nothing changed'); }
    // Leech Seed drains 1/8 each turn.
    { const foe = mon(143, 50, ['splash']), user = mon(1, 50, ['leechseed', 'splash']); user.hp = 10;
      const b = fight(user, foe);
      mid(() => b.turn({ type: 'move', idx: 0 }));
      eq(foe.stats.hp - foe.hp, Math.floor(foe.stats.hp / 8), 'Leech Seed drains 1/8'); if (!(user.hp > 10)) out.problems.push('Leech Seed should heal the user'); }
    // Snow: Ice types take less physical damage; Blizzard never misses.
    { const b = fight(mon(68, 50, ['closecombat']), mon(124, 50, ['snowscape', 'blizzard']));
      const plain = b.calcDamage('p', 'e', MOVES.tackle, { roll: 1 }).dmg;
      b.field.weather = 'snow'; const snowy = b.calcDamage('p', 'e', MOVES.tackle, { roll: 1 }).dmg;
      if (!(snowy < plain * 0.75)) out.problems.push('Snow should raise Ice-type Defense: ' + plain + ' vs ' + snowy);
      eq(b.accuracy('e', MOVES.blizzard, 'p'), 0, 'Blizzard never misses in snow'); }
    // Variable power: Low Kick by weight, Gyro Ball by speed, Seismic Toss by level.
    { const b = fight(mon(68, 50, ['lowkick']), mon(143, 50, ['splash']));
      eq(b.movePower('p', 'e', MOVES.lowkick), 120, 'Low Kick vs Snorlax');
      const b2 = fight(mon(68, 37, ['seismictoss']), mon(143, 50, ['splash']));
      eq(b2.fixedDamage('p', 'e', MOVES.seismictoss), 37, 'Seismic Toss = level'); }
    // Fire Fang: 10% burn, 10% flinch.
    eq(MOVES.firefang.status.s, 'brn', 'Fire Fang burns'); eq(MOVES.firefang.flinch, 10, 'Fire Fang flinches');
    // Pay Day: money after the battle.
    { const b = fight(mon(52, 50, ['payday']), mon(143, 50, ['splash']));
      never(() => b.turn({ type: 'move', idx: 0 })); eq(b.payDay, 250, 'Pay Day at Lv 50'); }
    // Critical hits: 1 in 24 at stage 0.
    { let crits = 0; const b = fight(mon(1, 50, ['tackle']), mon(143, 50, ['splash']));
      for (let i = 0; i < 24000; i++) if (b.rollCrit('p', 'e', MOVES.tackle)) crits++;
      out.critRate = (crits / 240).toFixed(2) + '%';
      if (crits < 850 || crits > 1150) out.problems.push('crit rate off: ' + out.critRate); }
    // The moves that came with Johto.
    { const use = (move, { me = 143, foe = 143, reply = 'splash', party = [], before, after = 0, at = 0.5 } = {}) => {
        const b = fight([mon(me, 50, [move, 'splash', 'tackle']), ...party], mon(foe, 50, [reply, 'splash'])), P = b.sides.p, E = b.sides.e; b.events.length = 0;
        if (before) before(b, P, E);
        withRng(() => at, () => { b.turn({ type: 'move', idx: 0 }); for (let i = 0; i < after; i++) b.turn(b.forcedAction('p') || { type: 'move', idx: 1 }); });
        return { b, P, E, me: b.active('p'), foe: b.active('e'), text: say(b) }; };
      let r = use('sketch', { me: 235, before: (b) => { b.sides.e.vol.lastUsed = 'psychic'; } });
      eq([r.me.moves[0].id, r.me.moves[0].pp].join(), 'psychic,10', 'Sketch keeps the move for good');
      r = use('wish', { before: (b) => { b.active('p').hp = 20; }, after: 1 });
      eq(r.me.hp, 20 + Math.floor(r.me.stats.hp / 2), 'Wish heals half at the end of the next turn');
      r = use('healbell', { party: [mon(1, 50, ['tackle'])], before: (b, P) => { P.party[0].status = 'psn'; P.party[1].status = 'par'; } });
      eq(r.P.party.map((m) => m.status || '-').join(), '-,-', 'Heal Bell cures the party');
      r = use('stickyweb', { foe: 19 }); eq(!!r.E.cond.stickyweb, true, 'Sticky Web lies on its side');
      { const b = fight([mon(143, 50, ['splash']), mon(19, 50, ['splash']), mon(16, 50, ['splash'])], mon(143, 50, ['splash'])); b.sides.p.cond.stickyweb = true;
        never(() => b.turn({ type: 'switch', idx: 1 })); eq(b.sides.p.vol.stages.spe, -1, 'Sticky Web slows who comes in');
        never(() => b.turn({ type: 'switch', idx: 2 })); eq(b.sides.p.vol.stages.spe, 0, 'Sticky Web misses a Flying type'); }
      r = use('defog', { before: (b, P, E) => { P.cond.stickyweb = P.cond.stealthrock = true; E.cond.reflect = 5; } });
      eq([!!r.P.cond.stickyweb, !!r.P.cond.stealthrock, !!r.E.cond.reflect, r.E.vol.stages.eva].join(), 'false,false,false,-1', 'Defog');
      r = use('powertrick', { me: 213 }); { const raw = r.b.rawStats('p'); eq([raw.atk, raw.def].join(), [r.me.stats.def, r.me.stats.atk].join(), 'Power Trick swaps Attack and Defense'); }
      r = use('guardsplit', { me: 213, foe: 65 }); eq(r.b.rawStats('p').def, r.b.rawStats('e').def, 'Guard Split shares Defense'); eq(r.b.rawStats('e').def, Math.floor((r.me.stats.def + r.foe.stats.def) / 2), 'Guard Split takes the average');
      r = use('powersplit', { me: 213, foe: 65 }); eq(r.b.rawStats('p').spa, r.b.rawStats('e').spa, 'Power Split shares Sp. Atk');
      r = use('psychoshift', { before: (b) => { b.active('p').status = 'par'; } }); eq([r.me.status, r.foe.status].join(), ',par', 'Psycho Shift passes the status on');
      r = use('torment', { reply: 'tackle', before: (b) => { b.sides.e.vol.torment = true; b.sides.e.vol.lastUsed = 'tackle'; } }); eq(r.b.canUse ? r.b.canUse('e', 0) : false, false, 'Torment');
      r = use('attract', { me: 241, foe: 128 }); eq(!!r.E.vol.attract, true, 'Attract on the opposite gender: ' + r.text);
      r = use('attract', { me: 241, foe: 241 }); eq(!!r.E.vol.attract, false, 'Attract on the same gender');
      r = use('autotomize', { me: 208 }); eq([r.P.vol.stages.spe, r.b.weightOf('p')].join(), '2,300', 'Autotomize');
      r = use('chillyreception', { me: 199, party: [mon(1, 50, ['tackle'])] }); eq([r.b.weather(), r.b.state].join(), 'snow,pivot', 'Chilly Reception brings snow and lets another in');
      r = use('bounce', { me: 189, reply: 'tackle', before: (b) => { b.active('p').stats.spe = 999; } }); eq(r.me.hp, r.me.stats.hp, 'Bounce dodges in the air'); eq(r.foe.hp, r.foe.stats.hp, 'Bounce does nothing on turn 1');
      r = use('bounce', { me: 189, after: 1 }); eq(r.foe.hp < r.foe.stats.hp, true, 'Bounce lands on turn 2');
      r = use('fellstinger', { me: 168, foe: 50, before: (b) => { b.active('e').hp = 1; } }); eq(r.P.vol.stages.atk, 3, 'Fell Stinger raises Attack after a knockout');
      r = use('beatup', { party: [mon(1, 50, ['tackle']), mon(4, 50, ['tackle'])] }); eq((r.text.match(/3 time/) || []).length, 1, 'Beat Up hits once for each healthy member: ' + r.text);
      r = use('present', { at: 0.85, before: (b) => { b.active('e').hp = 50; } }); eq(r.foe.hp > 50, true, 'Present can heal: ' + r.text);
      r = use('infestation'); eq(!!r.E.vol.trap || r.text.includes('infestation'), true, 'Infestation traps: ' + r.text);
      { const b = fight(mon(155, 50, ['eruption']), mon(143, 50, ['splash'])), full = b.movePower('p', 'e', MOVES.eruption); b.active('p').hp = Math.floor(b.active('p').stats.hp / 2); const half = b.movePower('p', 'e', MOVES.eruption);
        if (!(full === 150 && half > 70 && half <= 75)) out.problems.push('Eruption power: ' + full + ', ' + half); }
      eq([[31, 31, 31, 31, 31, 31], [31, 30, 30, 31, 31, 31], [30, 30, 30, 30, 30, 30]].map(([hp, atk, def, spa, spd, spe]) => hiddenPowerType({ hp, atk, def, spa, spd, spe })).join(), 'Dark,Ice,Fighting', 'Hidden Power types');
      // Abilities. set: gives an ability for this battle.
      const set = (side, a) => (b) => { b.sides[side].vol.ability = a; };
      r = use('splash', { before: set('p', 'speedboost'), after: 1 }); eq(r.P.vol.stages.spe > 0, true, 'Speed Boost');
      r = use('splash', { before: set('p', 'moody') }); eq(Object.values(r.P.vol.stages).filter(Boolean).sort().join(), '-1,2', 'Moody');
      r = use('absorb', { before: set('e', 'sapsipper') }); eq([r.foe.hp === r.foe.stats.hp, r.E.vol.stages.atk].join(), 'true,1', 'Sap Sipper');
      r = use('growl', { before: set('e', 'contrary') }); eq(r.E.vol.stages.atk, 1, 'Contrary');
      r = use('thunderwave', { foe: 197, before: set('p', 'prankster') }); eq(!!r.foe.status, false, "Prankster doesn't work on Dark types");
      r = use('tackle', { before: (b) => { set('e', 'pickpocket')(b); b.active('p').item = 'oranberry'; } }); eq([r.me.item, r.foe.item].join(), ',oranberry', 'Pickpocket');
      for (const [id, w] of [[248, 'sand'], [186, 'rain']]) { const m = mon(id, 50, ['splash'], id === 186 ? 'H' : 0); const b = fight(m, mon(143, 50, ['splash'])); b.start(); eq(b.weather(), w, POKEMON[id].name + ' brings its weather'); }
      { const b = fight(mon(143, 50, ['splash']), mon(143, 50, ['splash'])); set('e', 'lightmetal')(b); eq(b.weightOf('e'), 230, 'Light Metal'); }
      // Tyrogue's evolution follows its stats, and the relatives from Johto wait for Johto.
      const gen = openGen; openGen = 2;
      eq([[60, 40], [40, 60], [50, 50]].map(([atk, def]) => { const m = createPokemon(236, 20); m.stats = { ...m.stats, atk, def }; return POKEMON[levelEvolution(m)].name; }).join(), 'Hitmonlee,Hitmonchan,Hitmontop', 'Tyrogue evolves by its stats');
      eq(levelEvolution(createPokemon(236, 19)), null, 'Tyrogue at 19');
      eq([[133, 'sunstone'], [133, 'moonstone'], [44, 'sunstone'], [61, 'kingsrock'], [79, 'kingsrock'], [95, 'metalcoat'], [123, 'metalcoat'], [117, 'dragonscale'], [137, 'upgrade'], [191, 'sunstone']].map(([id, item]) => (POKEMON[stoneEvolution(createPokemon(id, 30), item)] || { name: '-' }).name).join(),
        'Espeon,Umbreon,Bellossom,Politoed,Slowking,Steelix,Scizor,Kingdra,Porygon2,Sunflora', 'the evolution items of Johto');
      openGen = 1; eq(stoneEvolution(createPokemon(133, 30), 'sunstone') || null, null, 'Eevee has no Espeon before Johto'); openGen = gen;
      // The moves that came with Hoenn.
      r = use('entrainment', { before: set('p', 'levitate') }); eq(r.b.ab('e'), 'levitate', 'Entrainment');
      r = use('entrainment', { before: (b) => { set('p', 'levitate')(b); set('e', 'truant')(b); } }); eq(r.b.ab('e'), 'truant', "Entrainment can't change Truant");
      r = use('simplebeam'); eq(r.b.ab('e'), 'simple', 'Simple Beam');
      r = use('mindreader'); eq(!!r.P.vol.lockOn || JSON.stringify(r.P.vol) !== JSON.stringify(use('splash').P.vol), true, 'Mind Reader');
      r = use('shedtail', { party: [mon(1, 50, ['tackle'])] }); eq([r.b.state, r.me.hp].join(), 'pivot,' + (r.me.stats.hp - Math.ceil(r.me.stats.hp / 2)), 'Shed Tail costs half');
      { r.b.turn({ type: 'switch', idx: 1 }); eq(r.P.vol.sub > 0, true, 'Shed Tail leaves a substitute for the next one: ' + say(r.b)); }
      r = use('shedtail'); eq(r.me.hp, r.me.stats.hp, 'Shed Tail fails alone');
      r = use('aromatherapy', { party: [mon(1, 50, ['tackle'])], before: (b, P) => { P.party[0].status = 'psn'; P.party[1].status = 'par'; } }); eq(r.P.party.map((m) => m.status || '-').join(), '-,-', 'Aromatherapy cures the party');
      r = use('spikyshield', { reply: 'tackle', before: (b) => { b.active('p').stats.spe = 999; } }); eq([r.me.hp === r.me.stats.hp, r.foe.stats.hp - r.foe.hp].join(), 'true,' + Math.floor(r.foe.stats.hp / 8), 'Spiky Shield');
      r = use('spikyshield', { reply: 'surf' }); eq([r.me.hp === r.me.stats.hp, r.foe.hp === r.foe.stats.hp].join(), 'true,true', 'Spiky Shield hurts only on contact');
      r = use('hail'); eq(r.b.weather(), 'hail', 'Hail');
      r = use('frostbreath'); eq(/critical hit/.test(r.text), true, 'Frost Breath always lands a critical hit');
      r = use('tailglow'); eq(r.P.vol.stages.spa, 3, 'Tail Glow'); r = use('nobleroar'); eq([r.E.vol.stages.atk, r.E.vol.stages.spa].join(), '-1,-1', 'Noble Roar');
      r = use('psychoboost'); eq(r.P.vol.stages.spa, -2, 'Psycho Boost'); r = use('headlongrush'); eq([r.P.vol.stages.def, r.P.vol.stages.spd].join(), '-1,-1', 'Headlong Rush');
      r = use('grudge', { reply: 'tackle', before: (b) => { b.active('p').hp = 1; b.active('p').stats.spe = 999; } }); eq([r.me.hp, r.foe.moves[0].pp].join(), '0,0', 'Grudge takes all the PP');
      r = use('metalburst', { reply: 'tackle', before: (b) => { b.active('e').stats.spe = 999; } }); eq(r.foe.stats.hp - r.foe.hp, Math.floor((r.me.stats.hp - r.me.hp) * 1.5), 'Metal Burst');
      r = use('doomdesire', { after: 2 }); eq([r.foe.hp < r.foe.stats.hp, /took the Doom Desire attack/.test(r.text)].join(), 'true,true', 'Doom Desire lands two turns later: ' + r.text);
      r = use('doomdesire', { after: 1 }); eq(r.foe.hp, r.foe.stats.hp, "Doom Desire doesn't land after one turn");
      { const b = fight(mon(320, 50, ['waterspout']), mon(143, 50, ['powertrip'])), full = b.movePower('p', 'e', MOVES.waterspout); b.active('p').hp = Math.floor(b.active('p').stats.hp / 2);
        eq([full, b.movePower('p', 'e', MOVES.waterspout) <= 75].join(), '150,true', 'Water Spout'); b.sides.e.vol.stages.atk = 2; b.sides.e.vol.stages.spe = 1; eq(b.movePower('e', 'p', MOVES.powertrip), 80, 'Power Trip'); }
      r = use('magicroom', { before: (b) => { b.active('p').item = 'leftovers'; b.active('p').hp = 50; } }); eq([r.b.field.magicroom > 0, r.me.hp, r.b.held('p')].join(), 'true,50,', 'Magic Room stops Leftovers');
      { r.b.turn({ type: 'move', idx: 0 }); eq(!!r.b.field.magicroom, false, 'Magic Room again ends it'); }
      // The abilities that came with Hoenn.
      const power = (a, move, other = 'insomnia', foe = 143) => { const b = fight(mon(143, 50, [move]), mon(foe, 50, ['splash'])), d = (x) => { set('p', x)(b); return b.calcDamage('p', 'e', MOVES[move], { roll: 1 }).dmg; }; return Math.round(d(a) / d(other) * 10) / 10; };
      eq([power('strongjaw', 'crunch'), power('strongjaw', 'tackle'), power('sharpness', 'leafblade'), power('sharpness', 'tackle'), power('purepower', 'crunch')].join(), '1.5,1,1.5,1,2', 'Strong Jaw, Sharpness, Pure Power');
      r = use('tackle', { foe: 94, before: set('p', 'pixilate') }); eq(r.foe.hp < r.foe.stats.hp, true, 'Pixilate: Tackle hits a Ghost: ' + r.text);
      r = use('tackle', { foe: 94, before: set('p', 'refrigerate') }); eq(r.foe.hp < r.foe.stats.hp, true, 'Refrigerate: Tackle hits a Ghost');
      r = use('psychic', { foe: 94, before: set('p', 'normalize') }); eq(r.foe.hp, r.foe.stats.hp, "Normalize: Psychic can't hit a Ghost");
      r = use('tackle', { before: set('p', 'truant') }); { const hp = [r.foe.hp]; let said = ''; for (let i = 0; i < 2; i++) { r.b.events.length = 0; mid(() => r.b.turn({ type: 'move', idx: 0 })); hp.push(r.foe.hp); said += say(r.b); } eq([hp[0] < r.foe.stats.hp, hp[1] === hp[0], hp[2] < hp[1], /loafing around/.test(said)].join(), 'true,true,true,true', 'Truant rests every other turn'); }
      { const b = fight(mon(143, 50, ['surf', 'shadowball', 'toxic']), mon(292, 50, ['splash'])); eq([b.active('e').stats.hp, b.ab('e')].join(), '1,wonderguard', 'Shedinja has 1 HP and Wonder Guard');
        mid(() => b.turn({ type: 'move', idx: 0 })); eq(b.active('e').hp, 1, 'Wonder Guard stops Surf'); mid(() => b.turn({ type: 'move', idx: 1 })); eq(b.active('e').hp, 0, 'Shadow Ball gets through'); }
      r = use('toxic', { foe: 292 }); eq(r.foe.hp, 0, 'Poison hurts Shedinja: ' + r.text);
      r = use('splash', { before: (b) => { set('p', 'poisonheal')(b); b.active('p').status = 'psn'; b.active('p').hp = 50; } }); eq(r.me.hp, 50 + Math.floor(r.me.stats.hp / 8), 'Poison Heal');
      r = use('surf', { before: set('e', 'stormdrain') }); eq([r.foe.hp === r.foe.stats.hp, r.E.vol.stages.spa].join(), 'true,1', 'Storm Drain');
      r = use('twister', { before: set('e', 'windrider') }); eq([r.foe.hp === r.foe.stats.hp, r.E.vol.stages.atk].join(), 'true,1', 'Wind Rider');
      r = use('tailwind', { before: set('p', 'windrider') }); eq(r.P.vol.stages.atk, 1, 'Wind Rider in a Tailwind');
      r = use('growl', { before: set('e', 'whitesmoke') }); eq(r.E.vol.stages.atk, 0, 'White Smoke'); r = use('growl', { before: set('e', 'simple') }); eq(r.E.vol.stages.atk, -2, 'Simple');
      r = use('tackle', { before: set('e', 'roughskin') }); eq(r.me.stats.hp - r.me.hp, Math.floor(r.me.stats.hp / 8), 'Rough Skin');
      r = use('surf', { before: set('e', 'colorchange') }); eq(r.b.types('e').join(), 'Water', 'Color Change');
      r = use('surf', { before: set('p', 'protean'), after: 1 }); eq(r.b.types('p').join(), 'Water', 'Protean changes the type once');
      { const b = fight(mon(143, 50, ['splash']), mon(143, 50, ['splash'])), w = b.weightOf('e'); set('e', 'heavymetal')(b); eq(b.weightOf('e'), w * 2, 'Heavy Metal'); }
      { const b = fight(mon(143, 50, ['closecombat']), mon(143, 50, ['splash'])), d = () => b.calcDamage('p', 'e', MOVES.closecombat, { roll: 1 }).dmg, plain = d(); set('e', 'solidrock')(b); eq(Math.round(d() / plain * 100), 75, 'Solid Rock'); }
      { const b = fight(mon(143, 50, ['tackle']), mon(143, 50, ['splash'])), d = () => b.calcDamage('p', 'e', MOVES.tackle, { roll: 1 }).dmg; b.active('p').status = 'psn'; const plain = d(); set('p', 'toxicboost')(b); eq(Math.round(d() / plain * 10), 15, 'Toxic Boost'); }
      r = use('tackle', { reply: 'tackle', before: (b) => { set('p', 'stall')(b); b.active('p').stats.spe = 999; b.active('p').hp = 1; } }); eq([r.me.hp, r.foe.hp === r.foe.stats.hp].join(), '0,true', 'Stall moves last');
      // Castform and the weather; Air Lock.
      { const b = fight(mon(351, 50, ['sunnyday', 'raindance', 'hail', 'splash']), mon(143, 50, ['splash'])), look = [];
        for (const i of [0, 1, 2]) { mid(() => b.turn({ type: 'move', idx: i })); look.push(lookOf(b.active('p')) + ' ' + b.types('p')); }
        eq(look.join(), '351-sunny Fire,351-rainy Water,351-snowy Ice', 'Castform'); set('e', 'airlock')(b); b.updateForms(); eq([lookOf(b.active('p')), b.types('p')].join(), '351,Normal', 'Air Lock and Castform');
        Battle.revert(b.active('p')); eq('_form' in b.active('p'), false, 'no form after the battle'); }
      // The primal weathers last as long as their Pokémon is out, and nothing but another one of them replaces them.
      { const b = fight([mon(383, 50, ['splash', 'raindance']), mon(143, 50, ['splash'])], mon(143, 50, ['surf', 'splash'])); set('p', 'desolateland')(b); b.onEntry('p');
        eq([b.field.primal, b.weather()].join(), 'desolateland,sun', 'Desolate Land'); mid(() => b.turn({ type: 'move', idx: 1 }));
        eq([b.weather(), b.active('p').hp === b.active('p').stats.hp].join(), 'sun,true', 'Rain Dance and Surf fail in it: ' + say(b)); mid(() => b.turn({ type: 'switch', idx: 1 })); eq([b.field.primal, b.weather()].join(), ',', 'it ends when its Pokémon leaves'); }
      { const b = fight(mon(384, 50, ['splash']), mon(143, 50, ['icebeam'])); set('p', 'deltastream')(b); b.onEntry('p'); eq([b.effectiveness('e', 'p', MOVES.icebeam), b.weather()].join(), '2,', 'Delta Stream takes away the weakness of Flying'); }
      // Hoenn's evolutions: Wurmple's two halves, Shedinja's place and ball, the new items.
      { const gen3 = openGen; openGen = 3;
        eq([0, 1].map((i) => { const m = createPokemon(265, 7); m.uid = 10 + i; return POKEMON[levelEvolution(m)].name; }).sort().join(), 'Cascoon,Silcoon', 'Wurmple becomes either');
        const n = createPokemon(290, 20), bag = { pokeball: 1 }; eq(POKEMON[levelEvolution(n)].name, 'Ninjask', 'Nincada at 20'); evolve(n, 291);
        const shed = shedOf(n, 290, [n], bag); eq([shed && shed.id, shed && shed.stats.hp, shed && shed.hp, shed && shed.uid !== n.uid].join(), '292,1,1,true', 'Shedinja');
        eq([shedOf(n, 290, [n], {}), shedOf(n, 290, Array(6).fill(n), bag), shedOf(createPokemon(291, 30), 291, [n], bag)].join(), ',,', 'no Shedinja without a ball or a place');
        eq([[349, 'prismscale'], [366, 'deepseatooth'], [366, 'deepseascale'], [271, 'waterstone'], [274, 'leafstone'], [300, 'moonstone']].map(([id, item]) => (POKEMON[stoneEvolution(createPokemon(id, 30), item)] || { name: '-' }).name).join(), 'Milotic,Huntail,Gorebyss,Ludicolo,Shiftry,Delcatty', 'the evolution items of Hoenn');
        openGen = gen3; }
      // The moves that came with Sinnoh.
      r = use('crushgrip'); { const P = (hp) => { const b = fight(mon(486, 50, ['crushgrip']), mon(143, 50, ['splash'])); b.active('e').hp = Math.max(1, Math.floor(b.active('e').stats.hp * hp)); return b.movePower('p', 'e', MOVES.crushgrip); }; eq([P(1), P(0.5) >= 59 && P(0.5) <= 60, P(0)].join(), '120,true,1', 'Crush Grip'); }
      r = use('strengthsap', { before: (b) => { b.active('p').hp = 1; } }); eq([r.me.hp, r.E.vol.stages.atk].join(), [Math.min(r.me.stats.hp, 1 + r.foe.stats.atk), -1].join(), 'Strength Sap');
      r = use('strengthsap', { before: (b) => { b.active('p').hp = 1; b.sides.e.vol.stages.atk = -6; } }); eq(r.me.hp, 1, 'Strength Sap fails at -6');
      r = use('auroraveil'); eq(!!r.P.auroraveil || !!(r.P.cond && r.P.cond.auroraveil), false, 'Aurora Veil needs snow');
      { const b = fight(mon(460, 50, ['auroraveil']), mon(143, 50, ['splash'])); b.onEntry('p'); eq(b.weather(), 'snow', 'Snow Warning'); mid(() => b.turn({ type: 'move', idx: 0 })); eq(/Aurora Veil/.test(say(b)) && !/failed/.test(say(b)), true, 'Aurora Veil in snow: ' + say(b)); }
      r = use('venomdrench'); eq(r.E.vol.stages.atk, 0, 'Venom Drench needs poison'); r = use('venomdrench', { before: (b) => { b.active('e').status = 'psn'; } }); eq([r.E.vol.stages.atk, r.E.vol.stages.spa, r.E.vol.stages.spe].join(), '-1,-1,-1', 'Venom Drench');
      r = use('partingshot', { party: [mon(1, 50, ['tackle'])] }); eq([r.b.state, r.E.vol.stages.atk, r.E.vol.stages.spa].join(), 'pivot,-1,-1', 'Parting Shot');
      r = use('partingshot', { party: [mon(1, 50, ['tackle'])], before: (b) => { b.sides.e.vol.stages.atk = b.sides.e.vol.stages.spa = -6; } }); eq(r.b.state === 'pivot', false, 'Parting Shot stays when nothing drops');
      r = use('heartswap', { before: (b) => { b.sides.p.vol.stages.atk = -2; b.sides.e.vol.stages.spe = 3; } }); eq([r.P.vol.stages.atk, r.P.vol.stages.spe, r.E.vol.stages.atk, r.E.vol.stages.spe].join(), '0,3,-2,0', 'Heart Swap');
      r = use('lunarblessing', { before: (b) => { b.active('p').hp = 1; b.active('p').status = 'par'; } }); eq([r.me.hp, r.me.status || '-'].join(), [1 + Math.floor(r.me.stats.hp / 4), '-'].join(), 'Lunar Blessing');
      r = use('lunardance'); eq(r.me.hp > 0, true, 'Lunar Dance fails alone');
      r = use('lunardance', { party: [mon(1, 50, ['tackle'])], before: (b, P) => { P.party[1].hp = 1; P.party[1].status = 'psn'; P.party[1].moves[0].pp = 1; } }); eq(r.me.hp, 0, 'Lunar Dance: its user faints');
      { r.b.turn({ type: 'switch', idx: 1 }); const n = r.b.active('p'); eq([n.id, n.hp === n.stats.hp, n.status || '-', n.moves[0].pp >= MOVES.tackle.pp].join(), '1,true,-,true', 'Lunar Dance heals the next one and its PP: ' + say(r.b)); }
      r = use('takeheart', { before: (b) => { b.active('p').status = 'brn'; } }); eq([r.me.status || '-', r.P.vol.stages.spa, r.P.vol.stages.spd].join(), '-,1,1', 'Take Heart');
      r = use('magiccoat', { reply: 'thunderwave' }); eq([r.me.status || '-', r.foe.status || '-'].join(), '-,par', 'Magic Coat sends Thunder Wave back'); r.b.turn({ type: 'move', idx: 0 });
      r = use('magiccoat', { reply: 'tackle' }); eq(r.me.hp < r.me.stats.hp, true, "Magic Coat doesn't stop attacks");
      r = use('flowershield'); eq(r.P.vol.stages.def, 0, 'Flower Shield without a Grass type'); r = use('flowershield', { me: 1, foe: 43 }); eq([r.P.vol.stages.def, r.E.vol.stages.def].join(), '1,1', 'Flower Shield: every Grass type');
      r = use('darkvoid', { before: set('e', 'owntempo'), at: 0 }); eq(r.foe.status || '-', '-', 'Dark Void: only Darkrai'); r = use('darkvoid', { me: 491, before: set('e', 'owntempo'), at: 0 }); eq(r.foe.status, 'slp', 'Dark Void');
      r = use('shadowforce'); eq([r.foe.hp === r.foe.stats.hp, r.P.vol.invuln].join(), 'true,phantom', 'Shadow Force vanishes first');
      r = use('shadowforce', { me: 487, foe: 94, reply: 'protect', after: 1 }); eq(r.foe.hp < r.foe.stats.hp, true, 'Shadow Force gets past Protect: ' + r.text);
      r = use('rockwrecker'); eq(!!(r.b.forcedAction('p') || {}).recharge, true, 'Rock Wrecker recharges'); r = use('ragingfury'); eq(!!r.P.vol.lock, true, 'Raging Fury goes on');
      r = use('magmastorm', { at: 0 }); eq(/swirling magma/.test(r.text), true, 'Magma Storm traps: ' + r.text); r = use('chatter', { before: set('e', 'insomnia'), at: 0 }); eq(!!r.E.vol.confused, true, 'Chatter confuses');
      r = use('defendorder'); eq([r.P.vol.stages.def, r.P.vol.stages.spd].join(), '1,1', 'Defend Order'); r = use('confide'); eq(r.E.vol.stages.spa, -1, 'Confide');
      { const b = fight(mon(448, 50, ['sacredsword']), mon(143, 50, ['splash'])), d = () => b.calcDamage('p', 'e', MOVES.sacredsword, { roll: 1 }).dmg, plain = d(); b.sides.e.vol.stages.def = 6; eq(d(), plain, 'Sacred Sword ignores Defense changes'); }
      // The abilities that came with Sinnoh.
      r = use('thunderbolt', { before: set('e', 'motordrive') }); eq([r.foe.hp === r.foe.stats.hp, r.E.vol.stages.spe].join(), 'true,1', 'Motor Drive');
      { const b = fight(mon(6, 50, ['fireblast']), mon(143, 50, ['splash'])), d = () => b.calcDamage('p', 'e', MOVES.fireblast, { roll: 1 }).dmg, plain = d(); set('e', 'heatproof')(b); eq(Math.abs(d() / plain - 0.5) < 0.04, true, 'Heatproof'); }
      r = use('splash', { before: (b) => { set('p', 'heatproof')(b); b.active('p').status = 'brn'; } }); eq(r.me.stats.hp - r.me.hp, Math.floor(r.me.stats.hp / 32), 'Heatproof: burns');
      { const b = fight(mon(426, 50, ['airslash']), mon(143, 50, ['splash'])), d = () => b.calcDamage('p', 'e', MOVES.airslash, { roll: 1 }).dmg; b.active('p').status = 'brn'; const plain = d(); set('p', 'flareboost')(b); eq(Math.round(d() / plain * 10), 15, 'Flare Boost'); }
      r = use('splash', { before: (b) => { set('p', 'klutz')(b); b.active('p').item = 'leftovers'; b.active('p').hp = 50; } }); eq(r.me.hp, 50, 'Klutz: Leftovers do nothing');
      r = use('splash', { before: (b) => { set('p', 'baddreams')(b); b.active('e').status = 'slp'; b.active('e').slp = 3; } }); eq(r.foe.stats.hp - r.foe.hp, Math.floor(r.foe.stats.hp / 8), 'Bad Dreams');
      r = use('splash', { before: set('p', 'baddreams') }); eq(r.foe.hp, r.foe.stats.hp, 'Bad Dreams leaves those awake alone');
      { const b = fight(mon(486, 50, ['splash']), mon(143, 50, ['splash'])), full = b.speed('p'); b.onEntry('p'); eq(b.speed('p'), Math.floor(full / 2), 'Slow Start'); for (let i = 0; i < 5; i++) mid(() => b.turn({ type: 'move', idx: 0 })); eq(b.speed('p'), full, 'Slow Start ends after five turns'); }
      r = use('gastroacid', { foe: 493 }); eq(r.b.ab('e'), 'multitype', "Gastro Acid can't take Multitype"); r = use('worryseed', { foe: 493 }); eq(r.b.ab('e'), 'multitype', "Worry Seed can't change Multitype");
      { const b = fight(mon(421, 50, ['sunnyday', 'raindance']), mon(143, 50, ['splash'])), a = b.stat('p', 'atk'); b.updateForms(); eq(String(lookOf(b.active('p'))), '421', 'Cherrim is closed'); mid(() => b.turn({ type: 'move', idx: 0 }));
        eq([lookOf(b.active('p')), b.types('p'), b.flowerGift('p')].join(), '421-sunshine,Grass,true', 'Cherrim opens in the sun'); mid(() => b.turn({ type: 'move', idx: 1 })); eq([lookOf(b.active('p')), b.flowerGift('p')].join(), '421,false', 'Cherrim closes in the rain'); Battle.revert(b.active('p')); eq('_form' in b.active('p'), false, 'no Cherrim form after the battle'); }
      // The moves that came with Unova.
      r = use('bide', { reply: 'tackle' }); eq([r.P.vol.bide && r.P.vol.bide.dmg > 0, r.foe.hp === r.foe.stats.hp, (r.b.forcedAction('p') || {}).idx].join(), 'true,true,0', 'Bide stores energy');
      r = use('bide', { reply: 'tackle', after: 2 }); eq([r.foe.stats.hp - r.foe.hp > 0, !!r.P.vol.bide, !!r.P.vol.lock].join(), 'true,false,false', 'Bide pays back: ' + r.text); eq(r.foe.stats.hp - r.foe.hp <= 2 * (r.me.stats.hp - r.me.hp), true, 'Bide pays back twice the damage');
      r = use('bide', { foe: 94, reply: 'shadowball', after: 2, before: set('e', 'owntempo') }); eq(r.foe.hp, r.foe.stats.hp, 'Bide without damage fails: ' + r.text);
      r = use('naturalgift'); eq(r.foe.hp, r.foe.stats.hp, 'Natural Gift needs a Berry'); r = use('naturalgift', { foe: 94, before: (b) => { b.active('p').item = 'liechiberry'; } }); eq([r.foe.hp < r.foe.stats.hp, !!r.me.item].join(), 'true,false', 'Natural Gift uses up the Berry and takes its type: ' + r.text);
      for (const id of Object.keys(ITEMS).filter((i) => /berry$/.test(i))) eq(!!NATURAL_GIFTS[id] && TYPES.includes(NATURAL_GIFTS[id][0]), true, 'Natural Gift with ' + id);
      r = use('relicsong', { me: 648 }); eq([lookOf(r.me), r.me.stats.atk > r.me.stats.spa, r.b.types('p')].join(), '648-pirouette,true,Normal,Fighting', "Relic Song changes Meloetta's form"); withRng(() => 0.5, () => r.b.turn({ type: 'move', idx: 0 })); eq([lookOf(r.me), r.b.types('p')].join(), '648,Normal,Psychic', 'Relic Song changes it back');
      Battle.revert(r.me); eq('_form' in r.me, false, 'no Pirouette Forme after the battle'); r = use('relicsong'); eq(lookOf(r.me), 143, 'Relic Song changes only Meloetta');
      { const b = fight(mon(643, 50, ['fusionflare']), mon(143, 50, ['splash'])), p = () => b.movePower('p', 'e', MOVES.fusionflare), plain = p(); b.field.fusion = { id: 'fusionbolt', turn: b.field.turn }; eq([plain, p()].join(), '100,200', 'Fusion Flare after Fusion Bolt'); b.field.fusion = { id: 'fusionbolt', turn: b.field.turn - 1 }; eq(p(), 100, 'Fusion Flare the turn after'); b.field.fusion = { id: 'fusionflare', turn: b.field.turn }; eq(p(), 100, 'Fusion Flare after another'); }
      { const b = fight(mon(6, 50, ['fireblast']), mon(143, 50, ['splash'])), d = () => b.calcDamage('p', 'e', MOVES.fireblast, { roll: 1 }).dmg, plain = d(); b.field.watersport = 5; const off = d() - plain / 3; eq(off > -2 && off < 3, true, 'Water Sport weakens Fire'); /* every hit has 2 points that don't depend on the power */ }
      r = use('watersport'); eq(r.b.field.watersport, 4, 'Water Sport'); r = use('watersport', { after: 4 }); eq([r.b.field.watersport, /Water Sport have faded/.test(r.text)].join(), '0,true', 'Water Sport ends');
      r = use('craftyshield', { reply: 'thunderwave' }); eq(r.me.status || '-', '-', 'Crafty Shield stops status moves: ' + r.text); r = use('craftyshield', { reply: 'tackle' }); eq(r.me.hp < r.me.stats.hp, true, 'Crafty Shield lets attacks through');
      r = use('craftyshield', { reply: 'perishsong' }); eq(!!r.P.vol.perish, true, 'Crafty Shield lets Perish Song through');
      r = use('rototiller'); eq(r.P.vol.stages.atk, 0, 'Rototiller without a Grass type'); r = use('rototiller', { me: 1, foe: 43 }); eq([r.P.vol.stages.atk, r.P.vol.stages.spa, r.E.vol.stages.atk, r.E.vol.stages.spa].join(), '1,1,1,1', 'Rototiller: every Grass type');
      for (const [id, x, y] of [['gearup', 'atk', 'spa'], ['magneticflux', 'def', 'spd']]) { for (const a of ['plus', 'minus']) { r = use(id, { before: set('p', a) }); eq([r.P.vol.stages[x], r.P.vol.stages[y]].join(), '1,1', id + ' with ' + a); } r = use(id); eq(r.P.vol.stages[x], 0, id + ' without Plus or Minus'); }
      r = use('shiftgear'); eq([r.P.vol.stages.spe, r.P.vol.stages.atk].join(), '2,1', 'Shift Gear'); r = use('vcreate'); eq([r.P.vol.stages.def, r.P.vol.stages.spd, r.P.vol.stages.spe].join(), '-1,-1,-1', 'V-create');
      r = use('glaciate'); eq(r.E.vol.stages.spe, -1, 'Glaciate'); r = use('firelash'); eq(r.E.vol.stages.def, -1, 'Fire Lash'); r = use('fierydance', { at: 0.3 }); eq(r.P.vol.stages.spa, 1, 'Fiery Dance');
      r = use('hornleech', { before: (b) => { b.active('p').hp = 1; } }); eq(r.me.hp > 1, true, 'Horn Leech heals'); r = use('headcharge'); eq(r.me.hp < r.me.stats.hp, true, 'Head Charge hurts its user');
      { const b = fight(mon(143, 50, ['circlethrow']), [mon(143, 50, ['splash']), mon(1, 50, ['splash'])]); mid(() => b.turn({ type: 'move', idx: 0 })); eq(b.active('e').id, 1, 'Circle Throw drags the next one out: ' + say(b)); }
      { const b = fight(mon(647, 50, ['secretsword']), mon(143, 50, ['splash'])), d = () => b.calcDamage('p', 'e', MOVES.secretsword, { roll: 1 }).dmg, plain = d(); b.sides.e.vol.stages.spd = 6; eq(d(), plain, 'Secret Sword ignores Sp. Def'); b.sides.e.vol.stages.def = 6; eq(d() < plain, true, 'Secret Sword counts Defense'); }
      for (const id of ['bleakwindstorm', 'wildboltstorm', 'sandsearstorm']) { const b = fight(mon(641, 50, [id]), mon(143, 50, ['splash'])); const c = () => withRng(() => 0.995, () => { b.active('e').hp = b.active('e').stats.hp; b.turn({ type: 'move', idx: 0 }); return b.active('e').hp < b.active('e').stats.hp; }); const dry = c(); b.field.weather = 'rain'; b.field.weatherTurns = 5; eq([dry, c()].join(), 'false,true', id + ' never misses in rain'); }
      // The abilities that came with Unova.
      r = use('tackle', { before: set('e', 'ironbarbs') }); eq(r.me.stats.hp - r.me.hp, Math.floor(r.me.stats.hp / 8), 'Iron Barbs'); r = use('tackle', { before: set('e', 'mummy') }); eq(r.b.ab('p'), 'mummy', 'Mummy spreads by contact'); r = use('earthquake', { before: set('e', 'mummy') }); eq(r.b.ab('p') === 'mummy', false, 'Mummy needs contact');
      r = use('tackle', { me: 493, before: set('e', 'mummy') }); eq(r.b.ab('p'), 'multitype', "Mummy can't change Multitype");
      { const b = fight(mon(566, 50, ['tackle', 'psychic']), mon(143, 50, ['splash'])), d = (i) => b.calcDamage('p', 'e', MOVES[i], { roll: 1 }).dmg; set('p', 'defeatist')(b); const full = [d('tackle'), d('psychic')]; b.active('p').hp = Math.floor(b.active('p').stats.hp / 2); eq([d('tackle') / full[0], d('psychic') / full[1]].every((x) => Math.abs(x - 0.5) < 0.05), true, 'Defeatist'); }
      { const b = fight(mon(614, 50, ['splash']), mon(143, 50, ['splash'])); set('p', 'slushrush')(b); const full = b.speed('p'); b.field.weather = 'snow'; eq(b.speed('p'), full * 2, 'Slush Rush in snow'); b.field.weather = 'hail'; b.field.weatherTurns = 5; mid(() => b.turn({ type: 'move', idx: 0 })); eq(b.active('p').hp, b.active('p').stats.hp, 'Slush Rush: no harm from hail'); }
      for (const a of ['teravolt', 'turboblaze']) { r = use('earthquake', { foe: 92, before: (b) => { set('p', a)(b); set('e', 'levitate')(b); } }); eq(r.foe.hp < r.foe.stats.hp, true, a + ' goes past Levitate'); }
      { const miss = (a) => { const b = fight(mon(494, 50, ['zapcannon']), mon(143, 50, ['splash'])); set('p', a)(b); return withRng(() => 0.52, () => { b.turn({ type: 'move', idx: 0 }); return b.active('e').hp === b.active('e').stats.hp; }); }; eq([miss('pickup'), miss('victorystar')].join(), 'true,false', 'Victory Star: 50% becomes 55%'); }
      { const b = fight(mon(555, 50, ['splash', 'recover']), mon(143, 50, ['splash'])), me = b.active('p'); set('p', 'zenmode')(b); mid(() => b.turn({ type: 'move', idx: 0 })); eq(lookOf(me), 555, 'Zen Mode waits'); me.hp = Math.floor(me.stats.hp / 2); const hp = me.stats.hp, atk = me.stats.atk; mid(() => b.turn({ type: 'move', idx: 0 }));
        eq([lookOf(me), b.types('p'), me.stats.hp === hp, me.stats.atk < atk, me.stats.spa > atk / 2].join(), '555-zen,Fire,Psychic,true,true,true', 'Zen Mode at half HP: ' + say(b)); mid(() => b.turn({ type: 'move', idx: 1 })); eq([lookOf(me), me.stats.atk === atk].join(), '555,true', 'Zen Mode ends above half'); me._form = 'zen'; Battle.revert(me); eq(['_form' in me, me.stats.atk === atk].join(), 'false,true', 'no Zen Mode after the battle'); }
      // Illusion: the last teammate's name, look and types, until an attack hits. Wild ones and those without a team have none.
      { const pair = () => { const z = mon(571, 50, ['splash']), b = new Battle({ kind: 'trainer', playerParty: [mon(143, 50, ['tackle', 'splash', 'transform'])], enemyParty: [z, mon(1, 50, ['splash']), mon(9, 50, ['splash'])], trainer: { title: 'T' }, bag: {}, keys: {} }); b.start(); b.chooseEnemyAction = () => ({ type: 'move', idx: 0 }); return b; };
        let b = pair(); eq(abilityOf(b.active('e')), 'illusion', 'Zoroark has Illusion'); eq([b.sides.e.vol.guise && b.sides.e.vol.guise.id, b.shownName('e'), b.label('e').includes('Blastoise')].join(), '9,Blastoise,true', 'Illusion shows the last one');
        mid(() => b.turn({ type: 'move', idx: 1 })); eq(!!b.sides.e.vol.guise, true, 'Illusion stays'); mid(() => b.turn({ type: 'move', idx: 2 })); eq(!!b.sides.p.vol.tf, false, "Transform can't copy an Illusion");
        b.events.length = 0; mid(() => b.turn({ type: 'move', idx: 0 })); eq([!!b.sides.e.vol.guise, b.events.some((x) => x.t === 'form' && x.unmask && String(x.look) === '571'), /illusion wore off/.test(say(b)), b.shownName('e')].join(), 'false,true,true,Zoroark', 'an attack ends the Illusion: ' + say(b));
        b = pair(); b.sides.e.vol.ability = 'pickup'; b.updateForms(); eq(!!b.sides.e.vol.guise, false, 'Illusion ends without the ability');
        b = new Battle({ kind: 'trainer', playerParty: [mon(143, 50, ['tackle'])], enemyParty: [mon(571, 50, ['splash'])], trainer: { title: 'T' }, bag: {}, keys: {} }); b.start(); eq(!!b.sides.e.vol.guise, false, 'no Illusion alone');
        b = new Battle({ kind: 'wild', playerParty: [mon(571, 50, ['tackle']), mon(25, 50, ['tackle'])], enemyParty: [mon(571, 50, ['splash'])], bag: {}, keys: {} }); b.start(); eq([!!b.sides.e.vol.guise, (b.sides.p.vol.guise || {}).id].join(), 'false,25', 'a wild Zoroark shows itself, yours is disguised'); }
      // Weather Ball and Judgment keep their own type with Pixilate.
      for (const id of ['weatherball', 'judgment']) { const b = fight(mon(493, 50, [id]), mon(143, 50, ['splash'])); set('p', 'pixilate')(b); eq(b.abilityMove('p', MOVES[id]).type, 'Normal', id + ' with Pixilate'); }
      // Sinnoh's evolutions, and the looks a Pokémon is made with.
      { const before = openGen; openGen = 4; const made = (id, lv, o) => Object.assign(createPokemon(id, lv), o), name = (id) => (POKEMON[id] || { name: '-' }).name;
        eq(['M', 'F'].map((gender) => name(levelEvolution(made(412, 20, { gender })))).join(), 'Mothim,Wormadam', 'Burmy by gender'); eq(['M', 'F'].map((gender) => name(levelEvolution(made(415, 21, { gender })))).join(), '-,Vespiquen', 'Combee: only females');
        eq(['M', 'F'].map((gender) => name(stoneEvolution(made(281, 30, { gender }), 'dawnstone'))).join(), 'Gallade,-', 'Kirlia and the Dawn Stone'); eq(['M', 'F'].map((gender) => name(stoneEvolution(made(361, 30, { gender }), 'dawnstone'))).join(), '-,Froslass', 'Snorunt and the Dawn Stone');
        eq([[198, 'duskstone'], [200, 'duskstone'], [176, 'shinystone'], [315, 'shinystone'], [112, 'protector'], [125, 'electirizer'], [126, 'magmarizer'], [233, 'dubiousdisc'], [356, 'reapercloth'], [215, 'razorclaw'], [207, 'razorfang'], [133, 'leafstone'], [133, 'icestone']].map(([id, item]) => name(stoneEvolution(createPokemon(id, 40), item))).join(),
          'Honchkrow,Mismagius,Togekiss,Roserade,Rhyperior,Electivire,Magmortar,Porygon-Z,Dusknoir,Weavile,Gliscor,Leafeon,Glaceon', 'the evolution items of Sinnoh');
        openGen = 3; eq([stoneEvolution(createPokemon(112, 50), 'protector'), stoneEvolution(createPokemon(133, 40), 'leafstone')].map((x) => x || '-').join(), '-,-', 'no Rhyperior or Leafeon before Sinnoh'); openGen = 4;
        const w = made(412, 20, { gender: 'F', shape: 'trash' }), m = made(412, 20, { gender: 'M', shape: 'sandy' }); evolve(w, 413); evolve(m, 414);
        eq([lookOf(w), speciesTypes(w), speciesBase(w).def, learnKey(w), lookOf(m)].join(), '413-trash,Bug,Steel,95,413-trash,414', "Wormadam keeps Burmy's cloak, Mothim drops it");
        const seen = new Set(Array.from({ length: 200 }, () => [412, 422].map((id) => lookOf(createPokemon(id, 10)))).flat()); eq([...seen].sort().join(), '412,412-sandy,412-trash,422,422-east', 'every cloak and both seas');
        openGen = before; }
    }
  }
  // 12. Learnsets, TMs and old saves.
  {
    for (const [n, id] of TM_LIST) if (!MOVES[id] || !ITEMS[tmId(n)]) out.problems.push('TM' + n + ' broken: ' + id);
    eq(TM_LIST.length, 534, 'number of TMs');
    eq(TM_LIST.every(([n], i) => n === i + 1) && new Set(TM_LIST.map(([, m]) => m)).size === TM_LIST.length, true, 'TM numbers in order, each move once');
    for (const id of Object.keys(MOVES)) if (!TM_LIST.some(([, m]) => m === id) && !SIGNATURE_MOVES.includes(id) && !['struggle', 'spiritbreak'].includes(id)) out.problems.push('no TM for ' + id);
    for (const id of SIGNATURE_MOVES) if (!MOVES[id] || TM_LIST.some(([, m]) => m === id)) out.problems.push('a TM for the signature move ' + id);
    // Whoever learns a move by level-up can use its new TM too, and so can its evolutions. Babies from a later region don't add to
    // what an older Pokémon learns from the older TMs (a finished region doesn't change).
    for (const [n, m] of TM_LIST.slice(OFFICIAL_TMS)) for (const p of POKEMON.slice(1)) {
      if (learnsetOf(p.id).some(([, x]) => x === m) && !tmNumbersOf(p.id).has(n)) out.problems.push(p.name + ' learns ' + m + ' but not from its TM');
      if (p.preEvo && (n > LAST_TMS[0] || preEvoOf(p, p.gen)) && tmNumbersOf(p.preEvo.id).has(n) && !tmNumbersOf(p.id).has(n)) out.problems.push(p.name + ' lost ' + m + ' when evolving');
    }
    // Every region has its own last TM, so a new region's TMs can't show up in a finished one.
    eq(LAST_TMS.length === REGION_DEX.length && LAST_TMS.at(-1) === TM_LIST.length, true, 'the last TM of each region');
    const shop = new Set(shopOrder(1));
    for (const tm of GYM_TMS) if (shop.has(tm)) out.problems.push(tm + ' is a gym TM but sold in the Mart');
    GYMS.forEach((g, i) => { if (!g.rewards.includes(GYM_TMS[i])) out.problems.push(g.leader + ' does not give ' + GYM_TMS[i]); });
    for (const [n] of tmsUpTo(1)) { const k = tmId(n); if (!shop.has(k) && !GYM_TMS.includes(k)) out.problems.push('no way to get ' + k); }
    const can = (id, tm) => canLearnTm(createPokemon(id, 50), tm);
    eq(can(6, 'tm141'), true, 'Charizard learns Fire Blast'); eq(can(25, 'tm048'), true, 'Pikachu learns Volt Switch'); eq(can(129, 'tm149'), false, "Magikarp can't learn Earthquake");
    eq(ITEMS.tm001.price, 6000, 'Take Down (power 90) TM price'); eq(ITEMS.tm002.price, 3000, 'Charm (status) TM price'); eq(ITEMS.tm141.badges, 6, 'Fire Blast TM needs 6 badges');
    eq(learnsetOf(25).find(([, m]) => m === 'volttackle')[0], 30, 'Pikachu learns Volt Tackle at 30');
    eq(learnsetOf(151).find(([, m]) => m === 'psychic')[0], 50, 'Mew learns Psychic at 50');
    if (!learnsetOf(4).some(([lv, m]) => m === 'metalclaw' && lv === 10)) out.problems.push('Charmander should keep Metal Claw at 10');
    const dm = defaultMoves(6, 36).map(m => m.id);
    eq(dm.length, 4, 'Charizard at 36 knows 4 moves');
    for (let id = 1; id < POKEMON.length; id++) for (const lv of [5, 30, 70]) {
      const ms = defaultMoves(id, lv); if (!ms.length || ms.some(m => !MOVES[m.id])) out.problems.push('bad default moves for ' + id + ' at ' + lv);
    }
  }
  out.trainers = locationTrainers(LOCATIONS[0]).map(t => t.cls + ' ' + t.name + ' ' + JSON.stringify(t.team));
  return out;
})()`);

for (const p of result.problems.slice(0, 30)) check(false, p);

// 13. Events carry the HP and max HP of their moment, so the HP box is right when Dynamax starts or ends mid-turn.
{
  const r = run(`(() => {
    const bad = new Set(); let on = 0, off = 0, faint = 0;
    for (let n = 0; n < 600; n++) {
      // Full HP EVs, so defeating a Pokémon can't raise max HP (nothing else but Dynamax may change it here).
      const side = () => [0, 1].map(() => { const m = createPokemon(RNG.int(1, POKEMON.length - 1), 45); addEvs(m, 'hp', 252); updateStats(m); return m; });
      const b = new Battle({ kind: 'trainer', playerParty: side(), enemyParty: side(), bag: {}, trainer: { title: 'x', gimmick: { type: 'dmax', slot: 0 } }, keys: { dmax: true }, xp: { cap: 1 } });
      const max = {};
      const read = (evs) => {
        for (const e of evs) {
          if (e.t === 'send') max[e.side] = e.max;
          if (e.t === 'dmax') { if (e.max !== max[e.side] * (max[e.side] === 1 ? 1 : e.on ? 2 : 0.5)) /* Shedinja stays at 1 */ bad.add('dmax max ' + e.on); max[e.side] = e.max; e.on ? on++ : off++; if (!e.on && e.hp <= 0) faint++; }
          if (e.t === 'hp' && (e.max !== max[e.side] || e.hp > e.max)) bad.add('hp event over its max');
          if (e.t === 'refresh') for (const s of ['p', 'e']) if (max[s] && e.max[s] !== max[s]) bad.add('refresh max');
        } };
      max.p = b.active('p').stats.hp; max.e = b.active('e').stats.hp;
      read(b.start());
      for (let t = 0; t < 20 && b.state !== 'over'; t++) {
        if (b.state === 'forceSwitch' || b.state === 'pivot') { read(b.turn({ type: 'switch', idx: b.benched('p')[0] })); continue; }
        const can = b.usableMoves('p');
        read(b.turn(b.forcedAction('p') || { type: 'move', idx: can.length ? RNG.pick(can) : -1, gimmick: b.gimmicksFor('p').includes('dmax') ? 'dmax' : null }));
      }
    }
    return { bad: [...bad], on, off, faint };
  })()`);
  for (const p of r.bad) check(false, 'Dynamax HP: ' + p);
  check(r.on > 100 && r.off > 100 && r.faint > 10, 'Dynamax HP test saw too few cases');
}

// Natures, IVs and EVs: the stat formula against the real games, the limits, who gains EVs, the items and trained bosses.
{
  const r = run(`(() => {
    const bad = [], ok = (c, m) => { if (!c) bad.push(m); }, eq = (x, y, m) => ok(JSON.stringify(x) === JSON.stringify(y), m + ': ' + JSON.stringify(x) + ', expected ' + JSON.stringify(y));
    // Bulbapedia's example: a Lv 78 Adamant Garchomp (its base stats put on another species for the test).
    const real = POKEMON[6].base;
    POKEMON[6].base = { hp: 108, atk: 130, def: 95, spa: 80, spd: 85, spe: 102 };
    const g = createPokemon(6, 78); g.nature = 'adamant';
    g.ivs = { hp: 24, atk: 12, def: 30, spa: 16, spd: 23, spe: 5 }; g.evs = { hp: 74, atk: 190, def: 91, spa: 48, spd: 84, spe: 23 };
    eq(calcStats(g), { hp: 289, atk: 278, def: 193, spa: 135, spd: 171, spe: 171 }, 'Garchomp');
    POKEMON[6].base = real;
    // Natures and species EVs
    const n = Object.values(NATURES);
    eq([n.length, n.filter((x) => !x.up).length, new Set(n.filter((x) => x.up).map((x) => x.up + x.down)).size], [25, 5, 20], 'natures');
    for (const p of POKEMON.slice(1)) { const s = Object.entries(p.evs).reduce((q, [k, v]) => q + (STAT_KEYS.includes(k) ? v : 99), 0); ok(s >= 1 && s <= 3, p.name + ' gives ' + JSON.stringify(p.evs)); }
    eq([POKEMON[25].evs, POKEMON[143].evs, POKEMON[3].evs], [{ spe: 2 }, { hp: 2 }, { spa: 2, spd: 1 }], 'species EVs');
    // Limits
    const m = createPokemon(1, 50);
    addEvs(m, 'atk', 300); addEvs(m, 'spe', 300); addEvs(m, 'hp', 300);
    eq([m.evs.atk, m.evs.spe, m.evs.hp, evTotal(m)], [252, 252, 6, 510], 'EV limits');
    addEvs(m, 'hp', -10); eq(m.evs.hp, 0, 'EVs below 0');
    // Everyone still standing gains EVs, also at Lv 100 and at the level cap; a Power item adds 8.
    const lead = createPokemon(4, 100), bench = createPokemon(7, 15), out = createPokemon(1, 15), foe = createPokemon(94, 10);
    bench.item = 'poweranklet'; out.hp = 0;
    const b = new Battle({ kind: 'wild', playerParty: [lead, bench, out], enemyParty: [foe], bag: {}, xp: { cap: 15 } });
    foe.hp = 0; b.faintCheck();
    eq([lead.evs.spa, bench.evs.spa, bench.evs.spe, evTotal(out)], [3, 3, 8, 0], 'EVs after a battle');
    ok(lead.hp === lead.stats.hp && lead.stats.spa === calcStats(lead).spa, 'stats not updated after gaining EVs');
    const s1 = b.speed('p'); lead.item = 'powerband'; eq(b.speed('p'), Math.floor(s1 / 2), 'Power item halves Speed');
    // Mints and Bottle Caps
    const q = createPokemon(65, 50); q.ivs.atk = 0; q.nature = 'adamant'; const a1 = calcStats(q);
    q.mint = 'timid'; q.hyper = ['spa']; const a2 = calcStats(q);
    ok(a2.atk < a1.atk && a2.spe > a1.spe && ivOf(q, 'spa') === 31 && ivOf(q, 'atk') === 0, 'Mint or Bottle Cap');
    // HP moves along when stats change, and a fainted Pokémon stays down.
    const h = createPokemon(143, 100); h.hp -= 50; const lost = h.stats.hp - h.hp; addEvs(h, 'hp', 252); updateStats(h); eq(h.stats.hp - h.hp, lost, 'HP lost');
    h.hp = 0; addEvs(h, 'hp', -252); updateStats(h); eq(h.hp, 0, 'fainted');
    // Every training item is sold; old Pokémon always get the same nature.
    ok(TRAINING_ITEMS.length === 6 * 3 + 21 + 2 && TRAINING_ITEMS.every((k) => SHOP_ORDER.includes(k)), 'training items: ' + TRAINING_ITEMS.length);
    ok(natureFromUid(12345) === natureFromUid(12345) && new Set(Array.from({ length: 300 }, (_, i) => natureFromUid(1e12 + i))).size === 25, 'natures of old Pokémon');
    // Bosses are trained, more with each gym; other trainers aren't.
    const teams = [...GYMS.map((x, i) => [x.team, i]), ...ELITE_FOUR.map((x) => [x.team, 8]), [championTeam(1), 8]];
    const trained = teams.map(([team, i]) => buildTeam(team, false, true, i).map((x) => {
      ok(NATURES[x.nature] && NATURES[x.nature].up, 'boss nature ' + x.nature);
      eq(evTotal(x), bossEvs(i) * 2, 'EVs of a boss at ' + i);
      return POKEMON[x.id].name + ' ' + x.nature + ' ' + Object.keys(x.evs).filter((k) => x.evs[k]).join('+');
    }));
    eq(evTotal(buildTeam([[19, 20]], true, false, 8)[0]), 0, 'EVs of a route trainer');
    return { bad, trained };
  })()`);
  for (const p of r.bad) check(false, 'training: ' + p);
  console.log('Trained bosses:\n' + r.trained.map((x) => '  ' + x.join(', ')).join('\n'));
}

// Battle items: each does what it does in the real games.
{
  const bad = run(`(() => {
    const bad = [], ok = (c, m) => { if (!c) bad.push(m); }, eq = (x, y, m) => ok(JSON.stringify(x) === JSON.stringify(y), m + ': ' + JSON.stringify(x) + ', expected ' + JSON.stringify(y));
    const mk = (id, item, moves, lv = 50) => { const m = createPokemon(id, lv, { ability: 0 }); m.nature = 'hardy'; for (const k of STAT_KEYS) m.ivs[k] = 31; m.item = item; m.moves = moves.map((x) => ({ id: x, pp: MOVES[x].pp })); m.stats = calcStats(m); m.hp = m.stats.hp; return m; };
    const duel = (p, e) => new Battle({ kind: 'trainer', playerParty: [p].flat(), enemyParty: [e].flat(), trainer: { title: 'T' }, bag: {}, keys: { dmax: true } });
    const text = (b) => b.events.filter((x) => x.t === 'msg').map((x) => x.text).join(' | ');
    const mid = (fn) => withRng(() => 0.5, fn); // average rolls, no critical hits
    const hit = (item, move, foe = 143, foeItem = null, id = 20) => { const b = duel(mk(id, item, [move]), mk(foe, foeItem, ['splash'])); return b.calcDamage('p', 'e', MOVES[move], { roll: 1 }).dmg; };
    const near = (a, b, f, m) => ok(Math.abs(a - b * f) <= 2, m + ': ' + a + ' against ' + b);
    near(hit('lifeorb', 'crunch'), hit(null, 'crunch'), 1.3, 'Life Orb'); near(hit('choiceband', 'crunch'), hit(null, 'crunch'), 1.5, 'Choice Band');
    near(hit('choicespecs', 'swift'), hit(null, 'swift'), 1.5, 'Choice Specs'); eq(hit('choicespecs', 'crunch'), hit(null, 'crunch'), 'Choice Specs on a physical move');
    near(hit('expertbelt', 'crunch', 65), hit(null, 'crunch', 65), 1.2, 'Expert Belt'); eq(hit('expertbelt', 'crunch'), hit(null, 'crunch'), 'Expert Belt without super effective');
    near(hit(null, 'swift', 143, 'assaultvest'), hit(null, 'swift'), 2 / 3, 'Assault Vest'); eq(hit(null, 'crunch', 143, 'assaultvest'), hit(null, 'crunch'), 'Assault Vest and physical moves');
    near(hit(null, 'crunch', 113, 'eviolite'), hit(null, 'crunch', 113), evolutionsOf(113).length ? 2 / 3 : 1, 'Eviolite on Chansey');
    near(hit(null, 'crunch', 2, 'eviolite'), hit(null, 'crunch', 2), 2 / 3, 'Eviolite'); eq(hit(null, 'crunch', 3, 'eviolite'), hit(null, 'crunch', 3), 'Eviolite on a fully evolved Pokémon');
    { const a = duel(mk(20, null, ['tackle']), mk(143, null, ['splash'])), s = a.speed('p'); a.active('p').item = 'choicescarf'; eq(a.speed('p'), Math.floor(s * 1.5), 'Choice Scarf'); a.active('p')._dmax = { turns: 3 }; eq(a.speed('p'), s, 'Choice Scarf while Dynamaxed'); }
    // Life Orb's price, once per attack, not for status moves, waived by Sheer Force and Magic Guard.
    const price = (move, ability) => { const m = mk(143, 'lifeorb', [move]); const b = duel(m, mk(143, null, ['splash'])); if (ability) b.sides.p.vol.ability = ability; mid(() => b.turn({ type: 'move', idx: 0 })); return m.stats.hp - m.hp; };
    const tenth = Math.floor(mk(143, null, ['tackle']).stats.hp / 10);
    ok(Math.abs(price('tackle') - tenth) <= 4 && price('tackle') > 0 && price('doublekick') < tenth * 1.5, 'Life Orb price'); eq([price('growl'), price('bite', 'sheerforce'), price('tackle', 'magicguard')], [0, 0, 0], 'Life Orb for free');
    // Focus Sash: once, from full HP only.
    { const e = mk(16, 'focussash', ['splash'], 5), b = duel(mk(143, null, ['earthquake', 'bodyslam'], 90), e); mid(() => b.turn({ type: 'move', idx: 1 })); eq([e.hp, e.item], [1, null], 'Focus Sash'); ok(text(b).includes('Focus Sash'), 'Focus Sash message'); mid(() => b.turn({ type: 'move', idx: 1 })); eq(e.hp, 0, 'Focus Sash works once'); }
    { const e = mk(16, 'focussash', ['splash'], 5), b = duel(mk(143, null, ['bodyslam'], 90), e); e.hp--; mid(() => b.turn({ type: 'move', idx: 0 })); eq(e.hp, 0, 'Focus Sash below full HP'); }
    { const p = mk(16, 'focussash', ['splash'], 5), b = duel([p, mk(1, null, ['tackle'])], mk(143, null, ['bodyslam'], 90)); mid(() => b.turn({ type: 'move', idx: 0 })); b.turn({ type: 'forfeit' }); eq(p.item, null, 'a used Focus Sash is gone after the battle'); }
    // Leftovers and Rocky Helmet
    { const p = mk(143, 'leftovers', ['splash']), b = duel(p, mk(143, null, ['splash'])); p.hp = 50; mid(() => b.turn({ type: 'move', idx: 0 })); eq(p.hp, 50 + Math.floor(p.stats.hp / 16), 'Leftovers'); }
    { const p = mk(143, null, ['tackle', 'swift']), b = duel(p, mk(143, 'rockyhelmet', ['splash'])); mid(() => b.turn({ type: 'move', idx: 0 })); eq(p.stats.hp - p.hp, Math.floor(p.stats.hp / 6), 'Rocky Helmet'); const h = p.hp; mid(() => b.turn({ type: 'move', idx: 1 })); eq(p.hp, h, 'Rocky Helmet and moves without contact'); }
    // Choice items lock the first move until the holder switches or loses the item; not while Dynamaxed.
    { const p = mk(143, 'choiceband', ['tackle', 'growl', 'swift']), q = mk(20, null, ['tackle']), b = duel([p, q], mk(143, null, ['splash']));
      eq(b.usableMoves('p').length, 3, 'Choice Band before a move'); mid(() => b.turn({ type: 'move', idx: 2 })); eq(b.usableMoves('p'), [2], 'locked by Choice Band'); eq(b.moveBlock('p', 0), 'choice', 'why it is locked');
      mid(() => b.turn({ type: 'move', idx: 0 })); eq(p.moves.map((m) => m.pp), [MOVES.tackle.pp, MOVES.growl.pp, MOVES.swift.pp - 2], 'the locked move is used instead');
      p.moves[2].pp = 0; eq(b.usableMoves('p'), [], 'locked move out of PP: Struggle'); p.moves[2].pp = 5;
      p._dmax = { turns: 3 }; eq(b.usableMoves('p').length, 3, 'Choice Band while Dynamaxed'); delete p._dmax;
      mid(() => b.turn({ type: 'switch', idx: 1 })); mid(() => b.turn({ type: 'switch', idx: 0 })); eq(b.usableMoves('p').length, 3, 'free again after switching');
      mid(() => b.turn({ type: 'move', idx: 0 })); b.loseItem('p', 'taken'); eq(b.usableMoves('p').length, 3, 'free again without the item'); }
    { const p = mk(143, 'assaultvest', ['tackle', 'growl']), b = duel(p, mk(143, null, ['splash'])); eq([b.usableMoves('p'), b.moveBlock('p', 1)], [[0], 'vest'], 'Assault Vest and status moves'); }
    // Every region's Mart sells them from 8 badges on, and they can be held.
    ok(BATTLE_ITEMS.length === 10 && BATTLE_ITEMS.every((k) => Object.keys(REGIONS).every((r) => shopOrder(r).includes(k)) && ITEMS[k].price >= 20000 && ITEMS[k].badges === 8 && ITEMS[k].kind === 'hold' && !isTraining(ITEMS[k])), 'battle items: ' + BATTLE_ITEMS);
    return bad;
  })()`);
  for (const p of bad) check(false, 'battle items: ' + p);
}

// The smarter AI: it leaves the battle as it was, uses nothing it hasn't seen, handles anything that can happen, and sees the obvious.
{
  const r = run(`(() => {
    const bad = [], ok = (c, m) => { if (!c) bad.push(m); };
    const all = Object.keys(MOVES).filter((k) => k !== 'struggle'), holds = Object.keys(ITEMS).filter((k) => ['mega', 'zcrystal', 'berry', 'hold'].includes(ITEMS[k].kind)), megas = Object.keys(MEGA_FORMS);
    const any = (item) => { const st = RNG.pick(megas), mega = RNG.chance(25); const m = createPokemon(mega ? MEGA_FORMS[st].species : RNG.int(1, POKEMON.length - 1), RNG.int(45, 60)); m.moves = [0, 1, 2, 3].map(() => { const id = RNG.pick(all); return { id, pp: MOVES[id].pp }; }); m.item = mega ? st : RNG.pick(holds); if (mega && MEGA_FORMS[st].move) { m.item = null; m.moves[0] = { id: st, pp: MOVES[st].pp }; } m.gmax = true; return m; };
    const mk = (id, moves, item = null) => { const m = createPokemon(id, 50); m.item = item; m.moves = moves.map((x) => ({ id: x, pp: MOVES[x].pp })); return m; };
    const battle = (p, e, trainer = {}) => new Battle({ kind: 'trainer', playerParty: p, enemyParty: e, trainer: { title: 'T', smart: true, ...trainer }, bag: {}, keys: { mega: true, z: true, dmax: true, tera: true } });
    const plain = (b) => JSON.stringify([b.sides, b.field, b.used, b.state, b.queue, [...b.ateBerry], [...b.consumed], [...b.participants], b.trainerItem, b.pivot, b.result, [...b.seen.stats], [...b.seen.out], [...b.seen.items]], (k, v) => (v instanceof Set ? [...v] : v));
    let choices = 0, switches = 0, ms = 0, max = 0;
    for (let n = 0; n < 16; n++) {
      const g = ['mega', 'z', 'dmax', 'tera'][n % 4], b = battle([any(), any(), any()], [any(), any(), any()], { gimmick: { type: g, slot: 0 }, item: n % 2 ? 'hyperpotion' : null });
      b.start();
      for (let t = 0; t < 25 && b.state !== 'over'; t++) {
        if (b.state === 'forceSwitch' || b.state === 'pivot') { b.turn({ type: 'switch', idx: b.benched('p')[0] }); continue; }
        // Asking for a choice changes nothing in the battle.
        const before = plain(b), said = b.events.length, t0 = Date.now(), a = b.smartAction(); ms += Date.now() - t0; max = Math.max(max, Date.now() - t0); choices++;
        b.aiSwitched = false;
        if (a.type === 'switch') { switches++; ok(b.benched('e').includes(a.idx) && !b.trapped('e'), 'impossible switch'); }
        else if (!a.type) ok(a.idx === -1 || b.forcedAction('e') || b.usableMoves('e').includes(a.idx), 'unusable move ' + a.idx);
        const now = plain(b), at = [...now].findIndex((c, i) => c !== before[i]);
        if (now !== before || b.events.length !== said) { bad.push('choosing changed the battle: ...' + before.slice(Math.max(0, at - 90), at + 30) + ' became ...' + now.slice(Math.max(0, at - 10), at + 30)); break; }
        const u = b.usableMoves('p'), gs = b.gimmicksFor('p'), idx = u.length ? RNG.pick(u) : -1;
        b.turn(b.forcedAction('p') || (RNG.chance(15) && b.benched('p').length && !b.trapped('p') ? { type: 'switch', idx: RNG.pick(b.benched('p')) } : { type: 'move', idx, gimmick: gs.length && RNG.chance(30) && gs[0] !== 'z' ? gs[0] : null }));
        for (const s of ['p', 'e']) { const m = b.active(s); ok(m.hp >= 0 && m.hp <= m.stats.hp, 'HP out of range'); }
      }
    }
    // No peeking: the same battle with everything it can't see changed gives the same values, and so the same choices.
    let same = 0;
    for (let n = 0; n < 12; n++) {
      const seed = 'peek' + n, team = () => withRng(seededRng(seed), () => [[any(), any(), any()], [any(), any(), any()]]);
      const pick = (change) => {
        const [p, e] = team(); let uid = 1; for (const m of [...p, ...e]) { m.uid = uid++; m.status = null; }
        if (change) {
          const lead = p[0];
          lead.ivs = { hp: lead.ivs.hp, atk: 31, def: 0, spa: 31, spd: 0, spe: 31 }; lead.nature = 'timid'; lead.evs = { hp: 0, atk: 252, def: 0, spa: 252, spd: 0, spe: 0 };
          lead.item = 'choicescarf'; lead.moves = ['spore', 'explosion', 'icebeam', 'earthquake'].map((id) => ({ id, pp: 1 })); updateStats(lead); lead.hp = lead.stats.hp;
          if (!['shadowtag', 'arenatrap', 'magnetpull'].includes(abilityOf(lead))) lead.ability = lead.ability === 'H' ? 0 : 'H'; // a trap shows itself: no way out
          for (const i of [1, 2]) p[i] = { ...createPokemon(150, 70), uid: p[i].uid };
        }
        const b = battle(p, e);
        return withRng(seededRng(seed), () => JSON.stringify([b.smartAction(), b.smartAction(), b.smartSendOut(true)]));
      };
      if (pick(false) === pick(true)) same++; else bad.push('it used something it cannot have seen (' + seed + ')');
    }
    // Obvious choices.
    const act = (p, e, fix, trainer) => { const b = battle(p, e, trainer); if (fix) fix(b); const a = b.smartAction(); return a.type === 'switch' ? 'switch ' + a.idx : a.type || b.movesOf('e')[a.idx].id; };
    const weak = mk(143, ['tackle']); weak.hp = 5; const slow = mk(143, ['tackle', 'quickattack', 'swordsdance']); slow.hp = 60;
    ok(['tackle', 'quickattack'].includes(act([weak], [slow])), 'finish off a weak foe');
    ok(act([mk(6, ['flamethrower'])], [mk(3, ['tackle']), mk(9, ['surf', 'icebeam'])]) === 'switch 1', 'switch to a counter: ' + act([mk(6, ['flamethrower'])], [mk(3, ['tackle']), mk(9, ['surf', 'icebeam'])]));
    { const dig = mk(51, ['tackle']); dig.ability = abilitySlotFor(51, 'arenatrap'); const a = act([dig], [mk(25, ['thunderbolt', 'growl']), mk(9, ['surf'])]); ok(!a.startsWith('switch'), 'no switching out of an unseen Arena Trap: ' + a); }
    ok(act([mk(74, ['tackle'])], [mk(25, ['thunderbolt', 'surf'])]) === 'surf', 'no Electric move on a Ground type');
    return { bad, choices, switches, same, avg: Math.round(ms / choices), max };
  })()`);
  for (const p of [...new Set(r.bad)]) check(false, 'smart AI: ' + p);
  check(r.choices > 100 && r.switches > 5, 'smart AI test saw too little: ' + JSON.stringify(r));
  console.log(`Smart AI: ${r.choices} choices, ${r.switches} switches, ${r.avg} ms each (longest ${r.max} ms)`);
}

// 14. Battle Tower: opponents follow the rules, are the same each time, get stronger, and your own Pokémon are never changed.
{
  const bad = run(`(() => {
    const bad = [], ok = (c, m) => { if (!c) bad.push(m); }, dup = (l) => new Set(l).size !== l.length;
    const met = { 1: new Set(), 2: new Set(), 3: new Set(), 4: new Set(), 5: new Set() };
    // size: 6, or 4 for the streak of double battles.
    for (const [gen, sets, size] of [[1, 22, 6], [2, 32, 6], [3, 45, 6], [3, 45, 4], [4, 60, 6], [4, 60, 4], [5, 75, 6], [5, 75, 4]]) for (let s = 0; s < (gen > 2 ? 4 : 6); s++) for (let won = 0; won < 7 * sets; won++) {
      const foeAt = () => towerFoe(won, 's' + s, [1, 4, 7][s % 3], gen, size), boss = (n) => towerBossName(n, 's' + s, gen);
      const set = towerSetOf(won), r = towerRules(set), f = foeAt(), at = gen + ' regions, ' + size + ' each, seed ' + s + ' battle ' + (won + 1) + ': ';
      if (f.boss) met[gen].add(f.name);
      ok(f.team.every((m) => POKEMON[m.id].gen <= gen), at + 'a Pokémon from a region that is not finished');
      ok(f.team.length === size && (!f.gimmick || f.gimmick.slot === size - 1) && !dup(f.team.map((m) => m.id)) && !dup(f.team.map((m) => m.item)) && !f.team.some((m) => POKEMON[m.id].legendary), at + 'breaks the Tower rules');
      ok(f.team.every((m) => m.item && ITEMS[m.item] && m.level === r.level && m.moves.length && !dup(m.moves.map((x) => x.id)) && m.moves.some((x) => MOVES[x.id].cat !== 'X')), at + 'level, item or moves');
      ok(f.team.every((m) => evTotal(m) === 2 * r.evs && m.hp === m.stats.hp), at + 'EVs or HP');
      ok(!f.team.some((m) => (ITEMS[m.item].choice || ITEMS[m.item].noStatus) && m.moves.some((x) => MOVES[x.id].cat === 'X')), at + 'a status move with a Choice item or Assault Vest');
      ok(f.boss === (won % 7 === 6) && (!f.boss || f.role === (set <= 4 ? 'gym' : set <= 6 ? 'four' : set === 7 ? 'champion' : f.role)), at + 'boss ' + f.name);
      ok(!!f.gimmick === (f.boss || set >= 4) && f.smart === (set >= 4) && TRAINER_SPRITES[f.sprite], at + 'gimmick, AI or picture');
      if (f.gimmick) {
        const b = new Battle({ kind: 'trainer', playerParty: [createPokemon(143, 50)], enemyParty: [f.team[size - 1]], trainer: { title: 'T', gimmick: { ...f.gimmick, slot: 0 } }, bag: {}, keys: { mega: 1, z: 1, dmax: 1, tera: 1 } });
        ok(b.canGimmick('e', f.gimmick.type), at + f.name + ' cannot use ' + f.gimmick.type + ' with ' + POKEMON[f.team[size - 1].id].name);
      }
      const plain = (x) => JSON.stringify({ ...x, team: x.team.map((m) => ({ ...m, uid: 0 })) });
      if (won % 5 === 0) ok(plain(f) === plain(foeAt()), at + 'another opponent the second time');
      if (f.boss && set > 1) ok(boss(set) !== boss(set - 1), at + 'the same boss twice in a row');
    }
    const roles = (gen, role) => Object.entries(towerBosses(gen)).filter(([, b]) => b.role === role).map(([n]) => n).join();
    ok([...met[1]].sort().join() === [...GYMS, ...ELITE_FOUR, { leader: 'Blue' }].map((x) => x.leader).sort().join(), 'bosses with Kanto only: ' + [...met[1]]);
    ok(met[2].size === 23, 'bosses with Johto: ' + [...met[2]]);
    ok(met[3].size === 36 && HOENN_GYMS.concat(HOENN_FOUR, { leader: 'Wallace' }).every((x) => met[3].has(x.leader)), 'bosses with Hoenn: ' + [...met[3]]);
    ok(roles(3, 'champion') === 'Lance,Blue,Wallace' || roles(3, 'champion').split(',').sort().join() === 'Blue,Lance,Wallace', 'Champions with Hoenn: ' + roles(3, 'champion'));
    ok(met[4].size === 49 && SINNOH_GYMS.concat(SINNOH_FOUR, { leader: 'Cynthia' }).every((x) => met[4].has(x.leader)) && roles(4, 'champion').split(',').sort().join() === 'Blue,Cynthia,Lance,Wallace', 'bosses with Sinnoh: ' + [...met[4]]);
    ok(met[5].size === 62 && UNOVA_GYMS.concat(UNOVA_FOUR, { leader: 'Iris' }).every((x) => met[5].has(x.leader)) && roles(5, 'champion').split(',').sort().join() === 'Blue,Cynthia,Iris,Lance,Wallace', 'bosses with Unova: ' + [...met[5]]);
    ok(roles(2, 'champion') === 'Lance,Blue' && roles(2, 'four') === 'Koga,Lorelei,Bruno,Agatha,Will,Karen' && roles(2, 'gym').split(',').length === 15, 'who is what with Johto');
    ok([0, 6, 7, 13, 21, 27, 28, 34, 48, 60].map(towerPoints).join() === '1,5,2,10,4,20,5,25,25,5', 'points');
    ok([1, 7, 8, 17, 30].map((s) => towerRules(s).level).join() === '50,50,51,60,60', 'levels');
    ok(Object.keys(TOWER_SHOP).length === 6 + 21 + 4 + 10 && Object.keys(TOWER_SHOP).every((k) => ITEMS[k]) && Object.values(TOWER_PRIZES).every((k) => ITEMS[k]), 'shop or prizes');
    for (const p of POKEMON.slice(1)) for (const only of [false, true]) {
      const m = plannedMoves(p.id, 50, only);
      ok(m.length && m.length <= 4 && !dup(m.map((x) => x.id)) && (only || p.id !== 6 || m.length === 4), 'planned moves of ' + p.name);
    }
    // Who may enter, and copies that leave the real Pokémon alone.
    const party = [3, 6, 9, 65, 94, 143].map((id) => createPokemon(id, 30));
    ok(!towerProblems(party).length, 'a good party');
    ok(towerProblems(party.slice(1)).join() === 'size', 'five Pokémon');
    party[0].item = party[1].item = 'lumberry'; ok(towerProblems(party).join() === 'item', 'the same item twice'); party[1].item = null;
    ok(towerProblems([...party.slice(1), createPokemon(6, 9)]).join() === 'species' && towerProblems([...party.slice(1), createPokemon(150, 9)]).join() === 'legendary', 'species or legendary');
    party[0].hp = 0; party[0].status = 'brn'; party[0].moves[0].pp = 0;
    const before = JSON.stringify(party);
    for (let i = 0; i < 12; i++) {
      const mine = party.map(towerCopy), f = towerFoe(i * 3, 'x', 1);
      ok(mine.every((m) => m.level === 50 && m.hp === m.stats.hp && !m.status && m.moves.every((x) => x.pp === MOVES[x.id].pp)), 'a copy that is not ready');
      const b = new Battle({ kind: 'trainer', playerParty: mine, enemyParty: f.team, trainer: { title: 'T', gimmick: f.gimmick }, bag: {}, keys: { mega: 1, z: 1, dmax: 1, tera: 1 }, xp: { none: true } });
      b.start();
      let n = 0;
      while (b.state !== 'over' && n++ < 500) {
        if (b.state === 'forceSwitch' || b.state === 'pivot') { b.turn({ type: 'switch', idx: mine.findIndex((m, k) => m.hp > 0 && k !== b.sides.p.active) }); continue; }
        const u = b.usableMoves('p'); b.turn(b.forcedAction('p') || { type: 'move', idx: u.length ? RNG.pick(u) : -1 });
      }
      ok(b.state === 'over' && !b.pendingLearn.length && mine.every((m, k) => m.level === 50 && m.xp === party[k].xp && evTotal(m) === evTotal(party[k])), 'XP or EVs in the Tower');
    }
    ok(JSON.stringify(party) === before, 'the real Pokémon changed');
    // Double battles: who can go together, and four against four to the end.
    const four = (ids, items = []) => ids.map((id, i) => Object.assign(createPokemon(id, 60), { item: items[i] || null }));
    ok(!towerHasDoubles(1) && !towerHasDoubles(2) && towerHasDoubles(3), 'when double battles open');
    ok(towerHasFour(four([3, 6, 9, 65])) && towerHasFour(four([3, 3, 6, 9, 65, 150])) && !towerHasFour(four([3, 6, 9])) && !towerHasFour(four([3, 6, 9, 150])) && !towerHasFour(four([3, 6, 9, 9, 3])), 'four that can enter');
    ok(!towerHasFour(four([3, 6, 9, 65], ['lumberry', 'lumberry'])) && towerHasFour(four([3, 6, 9, 65, 94], ['lumberry', 'lumberry'])), 'four with different items');
    for (let i = 0; i < 12; i++) {
      const mine = party.slice(0, 4).map(towerCopy), f = towerFoe(i * 4 + 2, 'd', 1, 3, 4);
      const b = new Battle({ kind: 'trainer', playerParty: mine, enemyParty: f.team, trainer: { title: 'T', gimmick: f.gimmick, smart: f.smart }, bag: {}, keys: { mega: 1, z: 1, dmax: 1, tera: 1 }, xp: { none: true }, double: true });
      b.start();
      ok(b.double, 'the Tower did not start a double battle');
      let n = 0;
      while (b.state !== 'over' && n++ < 300) {
        if (b.state === 'forceSwitch' || b.state === 'pivot') { b.turn({ type: 'switch', idx: b.benched('p')[0] }); continue; }
        const act = {}; for (const s of ['p', 'p2']) if (b.up(s)) { const u = b.usableMoves(s); act[s] = b.forcedAction(s) || { type: 'move', idx: u.length ? RNG.pick(u) : -1 }; }
        b.turn(act);
      }
      ok(b.state === 'over', 'a double battle in the Tower that never ends');
    }
    return bad;
  })()`);
  for (const p of bad.slice(0, 15)) check(false, 'tower: ' + p);
}

// 14b. The numbers in the full move texts are the ones the battle uses.
{
  const bad = run(`(() => {
    const bad = [], full = (id) => [moveDesc(id, true), ...(fieldInfo(MOVES[id].weather || MOVES[id].terrain || id) || [])].join(' ');
    const says = (id, text, ok) => { if (!full(id).includes(text)) bad.push(id + ' does not say "' + text + '"'); if (!ok) bad.push(id + ': "' + text + '" is not what the battle does'); };
    const near = (a, b) => Math.abs(a - b) < 0.02;
    const fresh = (me = 143, foe = 143) => { // Snorlax against Snorlax unless told otherwise
      const b = new Battle({ kind: 'wild', playerParty: [createPokemon(me, 100)], enemyParty: [createPokemon(foe, 100)], bag: {}, keys: {} });
      b.start();
      for (const s of ['p', 'e']) { const m = b.active(s); m.item = null; m.status = null; b.sides[s].vol.ability = 'pickup'; }
      return b;
    };
    const dmg = (b, id, crit = false) => { const r = RNG.next; try { return b.calcDamage('p', 'e', { ...MOVES[id], pow: 120, id: 'x' + id, from: id }, { roll: 1, crit }).dmg; } finally { RNG.next = r; } };
    const ratio = (id, change, me, foe, crit) => { const b = fresh(me, foe), before = dmg(b, id); change(b); return dmg(b, id, crit) / before; };
    const weather = (w) => (b) => { b.field.weather = w; b.field.weatherTurns = 5; };
    const terrain = (t) => (b) => { b.field.terrain = t; b.field.terrainTurns = 5; };
    // Weather and terrain damage.
    says('raindance', 'Water moves do 50% more damage and Fire moves 50% less', near(ratio('surf', weather('rain')), 1.5) && near(ratio('flamethrower', weather('rain')), 0.5));
    says('sunnyday', 'Fire moves do 50% more damage and Water moves 50% less', near(ratio('surf', weather('sun')), 0.5) && near(ratio('flamethrower', weather('sun')), 1.5));
    says('sandstorm', '50% more Sp. Def', near(ratio('psychic', weather('sand'), 143, 95), 1 / 1.5));
    says('snowscape', '50% more Defense', near(ratio('bodyslam', weather('snow'), 143, 87), 1 / 1.5));
    for (const [id, t, mv] of [['electricterrain', 'electric', 'thunderbolt'], ['grassyterrain', 'grassy', 'energyball'], ['psychicterrain', 'psychic', 'psychic']]) {
      says(id, '30% more damage', near(ratio(mv, terrain(t)), 1.3) && near(ratio(mv, terrain(t), 18), 1)); // Pidgeot is in the air
    }
    says('mistyterrain', 'half damage from Dragon', near(ratio('dragonpulse', terrain('misty')), 0.5));
    says('grassyterrain', 'Earthquake and Bulldoze do half', near(ratio('earthquake', terrain('grassy')), 0.5) && near(ratio('bulldoze', terrain('grassy')), 0.5));
    says('electricterrain', "can't fall asleep", (() => { const b = fresh(); terrain('electric')(b); return !b.canStatus('e', 'slp') && b.canStatus('e', 'par'); })());
    says('mistyterrain', "can't get status conditions", (() => { const b = fresh(); terrain('misty')(b); return !b.canStatus('e', 'par'); })());
    // Weather and accuracy or healing.
    const acc = (id, w, me = 143) => { const b = fresh(me); if (w) weather(w)(b); return b.accuracy('p', MOVES[id], 'e'); };
    says('raindance', 'Thunder, Hurricane, Bleakwind Storm, Wildbolt Storm and Sandsear Storm never miss', ['thunder', 'hurricane', 'bleakwindstorm', 'wildboltstorm', 'sandsearstorm'].every((id) => acc(id, 'rain') === 0));
    says('sunnyday', 'only 50% accurate', acc('thunder', 'sun') === 50 && acc('hurricane', 'sun') === 50);
    says('snowscape', 'Blizzard never misses', acc('blizzard', 'snow') === 0 && acc('blizzard', 'hail') === 0);
    const healed = (w) => { const b = fresh(), m = b.active('p'); if (w) weather(w)(b); m.hp = 1; STATUS_MOVES.synthesis.call(b, 'p'); return (m.hp - 1) / m.stats.hp; };
    says('synthesis', '2/3', near(healed('sun'), 2 / 3) && near(healed(null), 1 / 2)); says('moonlight', '1/4', near(healed('rain'), 1 / 4) && near(healed('sand'), 1 / 4));
    const pow = (id, change = () => {}, hit = 1) => { const b = fresh(); change(b); return b.movePower('p', 'e', MOVES[id], hit); };
    says('solarbeam', 'only 60 power', pow('solarbeam', weather('rain')) === 60); says('solarblade', 'only 62 power', pow('solarblade', weather('sand')) === 62);
    says('weatherball', '100 power', pow('weatherball', weather('sun')) === 100 && pow('weatherball') === 50);
    // Power that depends on something.
    for (const [f, p] of [[1, 20], [0.7, 20], [0.6, 40], [0.36, 40], [0.3, 80], [0.22, 80], [0.18, 100], [0.11, 100], [0.08, 150], [0.045, 150], [0.03, 200]]) {
      for (const id of ['flail', 'reversal']) says(id, String(p), pow(id, (b) => { const m = b.active('p'); m.hp = Math.ceil(m.stats.hp * f); }) === p);
    }
    for (const [kg, p] of [[5, 20], [10, 40], [25, 60], [50, 80], [100, 100], [200, 120]]) for (const id of ['lowkick', 'grassknot']) says(id, String(p), pow(id, (b) => { b.weightOf = () => kg; }) === p);
    for (const [x, p] of [[1, 40], [2, 60], [3, 80], [4, 100], [5, 120]]) for (const id of ['heatcrash', 'heavyslam']) says(id, String(p), pow(id, (b) => { b.weightOf = (s) => (s === 'p' ? 10 * x : 10); }) === p);
    for (const [x, p] of [[0.5, 40], [1, 60], [2, 80], [3, 120], [4, 150]]) says('electroball', String(p), pow('electroball', (b) => { b.speed = (s) => (s === 'p' ? 100 * x : 100); }) === p);
    says('gyroball', 'plus 1, up to 150', pow('gyroball', (b) => { b.speed = (s) => (s === 'p' ? 50 : 100); }) === 51 && pow('gyroball', (b) => { b.speed = (s) => (s === 'p' ? 1 : 100); }) === 150);
    for (const [f, p] of [[1, 100], [0.5, 50]]) says('hardpress', String(p), Math.abs(pow('hardpress', (b) => { const m = b.active('e'); m.hp = Math.round(m.stats.hp * f); }) - p) <= 1);
    [40, 80, 160].forEach((p, n) => says('furycutter', String(p), pow('furycutter', (b) => { b.sides.p.vol.furyCutter = n; }) === p));
    [30, 60, 120, 240, 480].forEach((p, n) => says('rollout', String(p), pow('rollout', (b) => { b.sides.p.vol.lock = { id: 'rollout', n }; }) === p));
    [100, 200, 300].forEach((p, n) => says('spitup', String(p), pow('spitup', (b) => { b.sides.p.vol.stockpile = { n: n + 1 }; }) === p));
    // Stat stages, accuracy and evasion.
    const b = fresh(), v = b.sides.p.vol, base = b.stat('p', 'atk');
    for (const n of [1, 2, 3, 6, -1, -2]) { v.stages.atk = n; if (!near(b.stat('p', 'atk') / base, +stageMul(n).slice(1))) bad.push('stage ' + n + ' is not ' + stageMul(n)); }
    for (const n of [1, 2, -1, -2]) { const c = fresh(), a0 = c.accuracy('p', MOVES.tackle, 'e'); c.sides.p.vol.stages.acc = n; if (!near(c.accuracy('p', MOVES.tackle, 'e') / a0, +stageMul(n, 3).slice(1))) bad.push('accuracy stage ' + n);
      c.sides.p.vol.stages.acc = 0; c.sides.e.vol.stages.eva = n; if (!near(c.accuracy('p', MOVES.tackle, 'e') / a0, +stageMul(-n, 3).slice(1))) bad.push('evasion stage ' + n); }
    says('swordsdance', '(+2 stages: ×2)', true); says('growl', '(−1 stage: ×0.67)', true); says('bellydrum', '×4', stageMul(6) === '×4');
    says('gravity', '×1.67', (() => { const c = fresh(), a0 = c.accuracy('p', MOVES.tackle, 'e'); c.field.gravity = 5; return near(c.accuracy('p', MOVES.tackle, 'e') / a0, 1.67); })());
    says('gravity', 'Fly, Bounce, High Jump Kick, Magnet Rise or Splash', Object.values(MOVES).filter((m) => m.gravity).map((m) => m.name).sort().join() === 'Bounce,Fly,High Jump Kick,Magnet Rise,Splash');
    // Critical hits: 4%, 12.5% and 50%, for 50% more damage.
    says('slash', '12.5% instead of 4%, for 50% more damage', Math.round(CRIT_CHANCE[0] * 100) === 4 && CRIT_CHANCE[1] === 0.125 && near(ratio('surf', () => {}, 143, 143, true), 1.5));
    says('focusenergy', 'from 4% to 50%', CRIT_CHANCE[2] === 0.5 && CRIT_CHANCE[3] === 1);
    says('sheercold', '20% for others', acc('sheercold') === 20 && acc('sheercold', null, 87) === 30); says('fissure', 'hits 30%', acc('fissure') === 30);
    // What a burn, poison and hazards take, and how long sleep and confusion last.
    const lost = (setup, me = 143) => { const c = fresh(me), m = c.active('p'); setup(c, m); const h = m.hp; c.endOfTurn(); return (h - m.hp) / m.stats.hp; };
    says('willowisp', '1/16 of max HP each turn', near(lost((c, m) => { m.status = 'brn'; }), 1 / 16)); says('poisonpowder', '1/8 of max HP each turn', near(lost((c, m) => { m.status = 'psn'; }), 1 / 8));
    says('toxic', '2/16 on the second', near(lost((c, m) => { m.status = 'tox'; c.sides.p.vol.toxCount = 1; }), 2 / 16)); says('sandstorm', 'lose 1/16', near(lost((c) => weather('sand')(c)), 1 / 16));
    const spiked = (n) => { const c = fresh(), m = c.active('p'); c.sides.p.cond.spikes = n; c.hazards('p'); return 1 - m.hp / m.stats.hp; };
    says('spikes', '1/8, 1/6 or 1/4', near(spiked(1), 1 / 8) && near(spiked(2), 1 / 6) && near(spiked(3), 1 / 4));
    const turns = { slp: new Set(), conf: new Set() };
    for (let i = 0; i < 400; i++) { const c = fresh(); c.inflict('p', 'slp'); c.confuse('p'); turns.slp.add(c.active('p').slp - 1); turns.conf.add(c.sides.p.vol.confused - 1); }
    says('hypnosis', '1 to 3 turns', [...turns.slp].sort().join() === '1,2,3'); says('confuseray', '1 to 4 turns', [...turns.conf].sort().join() === '1,2,3,4');
    // Each weather and terrain has a text, and every Ability that sets one is known.
    for (const k of [...Object.keys(WEATHER), ...Object.keys(TERRAIN)]) if (!fieldInfo(k)) bad.push('no text for ' + k);
    for (const k of ['trickroom', 'wonderroom', 'gravity', 'reflect', 'lightscreen', 'auroraveil', 'tailwind', 'safeguard', 'mist', 'spikes', 'toxicspikes', 'stealthrock']) if (!fieldInfo(k)) bad.push('no text for ' + k);
    const wall = (k) => (b) => { b.sides.e.cond[k] = 5; };
    says('reflect', 'Halves the damage of physical', near(ratio('bodyslam', wall('reflect')), 0.5) && near(ratio('surf', wall('reflect')), 1) && near(ratio('bodyslam', wall('reflect'), 143, 143, true), 1.5));
    says('lightscreen', 'Halves the damage of special', near(ratio('surf', wall('lightscreen')), 0.5) && near(ratio('bodyslam', wall('lightscreen')), 1));
    says('tailwind', "Doubles this side's Speed", (() => { const c = fresh(), s = c.speed('p'); c.sides.p.cond.tailwind = 4; return near(c.speed('p') / s, 2); })());
    for (const [id, f] of Object.entries({ drought: { weather: 'sun' }, electricsurge: { terrain: 'electric' } })) { const c = fresh(); c.sides.p.vol.ability = id; c.onEntry('p'); if (c.field.weather !== (f.weather || null) || c.field.terrain !== (f.terrain || null)) bad.push('ability ' + id + ' sets something else'); }
    return [...new Set(bad)];
  })()`);
  for (const p of bad) check(false, 'move text: ' + p);
}

// 15. Chinese: every text in the code and every name in the data has a translation, and battles show no English.
{
  const { textKeys } = require('./text-keys');
  const keys = textKeys(['data/move-desc.js', 'engine/core.js', 'engine/battle.js', 'engine/battle-moves.js', 'engine/battle-ai.js', 'engine/battle-smart.js', 'engine/battle-double.js', 'engine/tower.js', 'ui/tower.js', 'ui/bridge.js', 'ui/common.js', 'ui/journey.js', 'ui/account.js', 'ui/guide.js', 'ui/screens.js', 'ui/battle-ui.js']);
  check(keys.length > 500, 'text-keys.js found only ' + keys.length + ' texts');
  const zhText = run('ZH_TEXT');
  for (const { key, file } of keys) check(key in zhText, `no Chinese text in zh-text.js for "${key}" (${file})`);
  for (const [key, zh] of Object.entries(zhText)) for (const v of zh.match(/\{\d+\}/g) || []) check(key.includes(v), `Chinese text for "${key}" uses ${v}, which it doesn't have`);
  // Texts kept in tables and passed to T() by name.
  const { ui, problems, shown } = run(`(() => {
    const ui = [...Object.values(TOWER_PROBLEM), ...Object.values(BLOCK_TEXT), ...Object.values(STATUS_NAME), ...Object.values(GIMMICK_NAME), ...Object.values(CAT_NAME),
      ...POKEMON.slice(1).map(rarityOf)];
    const problems = [], shown = new Set();
    const latin = (s) => /[A-Za-z]{2}/.test(String(s).replace(/HP|PP|Lv/g, ''));
    const en = MOVES.tackle.name, save = JSON.stringify(createPokemon(25, 20));
    // Every move, and the Max Moves and Z-Moves made from them, has a description.
    const probe = new Battle({ kind: 'wild', playerParty: [createPokemon(25, 50)], enemyParty: [createPokemon(1, 50)], bag: {}, keys: {} });
    const powered = [];
    for (const m of Object.values(MOVES)) {
      if (!MOVE_DESC[m.id]) problems.push('no description for ' + m.id);
      powered.push(probe.maxMove(m), ...Object.keys(GMAX_FORMS).map((id) => probe.maxMove(m, { id: +id, gmax: true })).filter((x) => x.name.startsWith('G-Max')));
      for (const [k, it] of Object.entries(ITEMS)) {
        if (it.kind !== 'zcrystal') continue;
        const mon = probe.active('p');
        mon.item = k; mon.id = it.zexclusive ? Z_EXCLUSIVE[k].species : 25;
        const z = probe.zMove('p', m);
        if (z) powered.push(z);
      }
    }
    for (const m of [...Object.values(MOVES), ...powered]) {
      const text = moveDesc(m);
      if (!/^[A-Z].*\.$/.test(text) || /undefined|  /.test(text)) problems.push('bad description for ' + m.id + ': ' + text);
    }
    for (const id of Object.keys(MOVE_DESC)) if (!MOVES[id]) problems.push('description for unknown move ' + id);
    // The full texts.
    for (const m of [...Object.values(MOVES), ...powered]) {
      const text = moveDesc(m, true);
      if (!/^[A-Z].*\.$/.test(text) || /undefined|NaN|null|  /.test(text)) problems.push('bad full description for ' + m.id + ': ' + text);
    }
    for (const id of Object.keys(MOVE_FULL)) if (!ZH_MOVE_FULL[id]) problems.push('no Chinese full text for ' + id);
    for (const id of Object.keys(ZH_MOVE_FULL)) if (!MOVE_FULL[id]) problems.push('Chinese full text without an English one: ' + id);
    LANG = 'zh';
    const need = (what, s) => { if (!s || latin(s)) problems.push('not in Chinese: ' + what + ' = ' + s); };
    POKEMON.slice(1).forEach((p) => need('Pokémon ' + p.id, p.name));
    for (const m of [...Object.values(MOVES), ...powered]) { need('description of ' + m.id, moveDesc(m)); need('full description of ' + m.id, moveDesc(m, true)); }
    for (const k of [...Object.keys(WEATHER), ...Object.keys(TERRAIN), 'trickroom', 'wonderroom', 'gravity', 'reflect', 'lightscreen', 'auroraveil', 'tailwind', 'safeguard', 'mist', 'spikes', 'toxicspikes', 'stealthrock']) need('text of ' + k, fieldInfo(k).join(''));
    for (const id of Object.keys(ITEMS)) need('text of ' + id, itemDesc(id));
    for (const [table, list] of Object.entries({ MOVES, ABILITIES, ITEMS, MEGA_FORMS, MAX_MOVES, WEATHER, TERRAIN, LOCATIONS, TRAINER_HEALS })) {
      for (const [id, x] of Object.entries(list)) for (const k of ['name', 'desc', 'start', 'end', 'tick']) if (x[k] !== undefined && typeof x[k] === 'string') need(table + '.' + id + '.' + k, x[k]);
    }
    for (const t of TYPES) { need('type ' + t, typeName(t)); need('Z-Move ' + t, Z_MOVE_NAMES[t]); }
    for (const z of Object.values(Z_EXCLUSIVE)) need('Z-Move', z.move.name);
    for (const g of Object.values(GMAX_FORMS)) need('G-Max Move', g.move.name);
    for (const k of Object.keys(STAT_NAMES)) if (k !== 'hp') need('stat ' + k, STAT_NAMES[k]);
    for (const r of Object.values(REGIONS)) for (const k of ['name', 'professor', 'offer', 'championIntro', 'afterwards']) need('region ' + k, r[k]);
    for (const g of Object.values(REGIONS).flatMap((r) => r.gyms)) { need('city', g.city); need('badge', g.badge); }
    for (const g of Object.values(REGIONS).flatMap((r) => [...r.gyms, ...r.four, r.champion])) need('leader', personName(g.leader));
    for (const n of TRAINER_NAMES) need('trainer', personName(n));
    for (const c of CHALLENGES) need('challenge', trainerName(c));
    for (const l of LOCATIONS) for (const c of l.trainers) need('class', className(c));
    // Battles: every message must be Chinese.
    const all = Object.keys(MOVES);
    for (let n = 0; n < 1500; n++) {
      const side = () => [0, 1, 2].map(() => {
        const m = createPokemon(RNG.chance(30) ? +RNG.pick(Object.keys(GMAX_FORMS)) : RNG.int(1, POKEMON.length - 1), RNG.int(30, 60));
        m.gmax = true;
        m.moves = [0, 1, 2, 3].map(() => { const id = RNG.pick(all); return { id, pp: MOVES[id].pp }; });
        m.item = RNG.pick(Object.keys(ITEMS).filter((k) => ['mega', 'zcrystal', 'berry', 'hold'].includes(ITEMS[k].kind)));
        return m;
      });
      const b = new Battle({ kind: n % 3 ? 'trainer' : 'wild', playerParty: side(), enemyParty: n % 3 ? side() : side().slice(0, 1), bag: { potion: 3, pokeball: 5 },
        trainer: n % 3 ? { title: trainerName(CHALLENGES[n % CHALLENGES.length]), item: 'fullrestore', gimmick: { type: ['mega', 'z', 'dmax', 'tera'][n % 4], slot: 0 } } : null,
        keys: { mega: true, z: true, dmax: true, tera: true } });
      const read = (evs) => { for (const e of evs) { if (e.t === 'msg') shown.add(e.text); if (e.t === 'ability') shown.add(e.name + e.who); } };
      read(b.start());
      for (let t = 0; t < 25 && b.state !== 'over'; t++) {
        if (b.state === 'forceSwitch' || b.state === 'pivot') { read(b.turn({ type: 'switch', idx: b.benched('p')[0] })); continue; }
        const forced = b.forcedAction('p'), can = b.usableMoves('p'), gims = b.gimmicksFor('p');
        const idx = can.length ? RNG.pick(can) : -1;
        let gimmick = gims.length && RNG.chance(40) ? RNG.pick(gims) : null;
        if (gimmick === 'z' && !(idx >= 0 && b.moveFor('p', idx, 'z').z)) gimmick = null;
        read(b.turn(forced || (RNG.chance(5) && b.kind === 'wild' ? { type: 'ball', item: 'pokeball' } : { type: 'move', idx, gimmick })));
      }
    }
    for (const s of shown) if (latin(s) || /undefined|\\{\\d/.test(s)) problems.push('battle message not in Chinese: ' + s);
    LANG = 'en';
    if (MOVES.tackle.name !== en) problems.push('names did not switch back to English');
    if (/[\\u4e00-\\u9fff]/.test(save)) problems.push('Chinese text in a saved Pokémon');
    return { ui, problems, shown: shown.size };
  })()`);
  for (const k of new Set(ui)) check(k in zhText, 'no Chinese text in zh-text.js for "' + k + '"');
  for (const p of problems.slice(0, 30)) check(false, p);
  console.log(`Chinese: ${keys.length} texts checked, ${shown} different battle messages`);
}
// Pictures: the game has its own copy of every one. Calm sprites aren't the originals, and Gigantamax Butterfree's brightness stays steady (it used to strobe).
{
  const dir = path.join(__dirname, '..', 'img', 'sprites');
  const urls = JSON.parse(vm.runInContext(`JSON.stringify([
    ...[...POKEMON.slice(1).map((p) => p.id), ...Object.values(MEGA_FORMS).map((f) => f.form), ...Object.values(GMAX_FORMS).map((f) => f.form), ...LOOKS].flatMap((id) => [spriteUrl(id), spriteUrl(id, true), spriteUrl(id, false, true), spriteUrl(id, true, true)]),
    ...Object.keys(ITEMS).map(itemPicUrl),
    ...Object.values(REGIONS).flatMap((r) => r.gyms.map((g, i) => badgeUrl(i, r.id))), ...Object.keys(TRAINER_SPRITES).map(trainerSpriteUrl)])`, ctx));
  for (const kind of ['pokeball', 'greatball', 'ultraball', 'masterball']) urls.push(`img/balls/${kind}.png`, `img/balls/${kind}-open.png`);
  for (const url of urls) check(fs.existsSync(path.join(__dirname, '..', url)), 'no picture ' + url);
  for (const n of vm.runInContext('[...CALM_SPRITES]', ctx)) check(fs.existsSync(path.join(dir, n + '.gif')), 'no calm sprite ' + n);
  for (const n of vm.runInContext('[...CALM_SPRITES, ...SHINY_CALM]', ctx)) check(fs.existsSync(path.join(dir, (n.startsWith('back/') ? 'back/shiny/' + n.slice(5) : 'shiny/' + n) + '.gif')), 'no calm shiny sprite ' + n);
  for (const f of ['10198.gif', 'back/10198.gif', 'shiny/10198.gif', 'back/shiny/10198.gif']) {
    ctx.calmBytes = new Uint8Array(fs.readFileSync(path.join(dir, f)));
    const light = vm.runInContext(`decodeGif(calmBytes).frames.map(({ px }) => {
      let sum = 0, n = 0;
      for (const c of px) if (c) { sum += (c & 255) * .3 + (c >> 8 & 255) * .59 + (c >> 16 & 255) * .11; n++; }
      return sum / n / 255; })`, ctx);
    check(Math.max(...light) - Math.min(...light) < .06, f + ' flashes: brightness ' + light.map((x) => x.toFixed(2)));
  }
}
// A back sprite has the colors of its own front: normal ones on the normal back, shiny ones on the shiny back.
// (PokeAPI's shiny backs of Plusle, Clamperl and some of Unova had the normal colors.)
{
  const dir = path.join(__dirname, '..', 'img', 'sprites');
  // The GIF up to its first picture, which is enough and much faster.
  const first = (name) => {
    const b = fs.readFileSync(path.join(dir, name + '.gif')), skip = (p) => { while (b[p]) p += b[p] + 1; return p + 1; };
    let p = 13 + (b[10] & 128 ? 3 * (2 << (b[10] & 7)) : 0);
    while (b[p] === 0x21) p = skip(p + 2);
    return new Uint8Array(Buffer.concat([b.subarray(0, skip(p + 11 + (b[p + 9] & 128 ? 3 * (2 << (b[p + 9] & 7)) : 0))), Buffer.from([0x3b])]));
  };
  ctx.firstGif = first;
  const bad = vm.runInContext(`(() => {
    const colors = (name) => { const m = new Map(); for (const c of decodeGif(firstGif(name)).frames[0].px) if (c) m.set(c, (m.get(c) || 0) + 1); return m; };
    const gap = (a, b) => { let sum = 0, n = 0; for (const [c, k] of a) { let d = 1e9; for (const q of b.keys()) d = Math.min(d, Math.hypot((c & 255) - (q & 255), (c >> 8 & 255) - (q >> 8 & 255), (c >> 16 & 255) - (q >> 16 & 255))); sum += d * k; n += k; } return sum / n; };
    const wrong = [];
    for (let id = 1; id < POKEMON.length; id++) {
      const front = colors(id), shiny = colors('shiny/' + id), back = colors('back/' + id), shinyBack = colors('back/shiny/' + id);
      if (gap(back, front) > gap(back, shiny) + 2) wrong.push('the back of ' + POKEMON[id].name + ' has shiny colors');
      if (gap(shinyBack, shiny) > gap(shinyBack, front) + 2) wrong.push('the shiny back of ' + POKEMON[id].name + ' has normal colors');
    }
    return JSON.stringify(wrong);
  })()`, ctx);
  for (const w of JSON.parse(bad)) check(false, w);
}
// Unown: all 28 shapes turn up, each has its size, a saved one keeps it, nobody else has one, and Transform copies it.
{
  const bad = vm.runInContext(`(() => {
    const bad = [], looks = new Set(Array.from({ length: 1500 }, () => lookOf(createPokemon(UNOWN, 10))));
    if (looks.size !== 28) bad.push(looks.size + ' shapes of Unown');
    for (const look of looks) if (!(battleScale(look) > 0 && battleScale(look, true) > 0 && menuScale(look) > 0)) bad.push('no size for ' + look);
    if (createPokemon(25, 10).shape) bad.push('Pikachu has a shape');
    const ditto = createPokemon(132, 30), unown = { ...createPokemon(UNOWN, 5), shape: 'q' };
    if (lookOf(JSON.parse(JSON.stringify(unown))) !== '201-q') bad.push('a saved Unown lost its shape');
    const b = new Battle({ kind: 'wild', playerParty: [ditto], enemyParty: [unown], bag: {} });
    b.start();
    b.events = [];
    b.transform('p', 'e');
    const sent = b.events.find((e) => e.t === 'send');
    if (!sent || sent.tfId !== UNOWN || sent.tfLook !== '201-q') bad.push('Ditto did not take the shape: ' + JSON.stringify(sent && [sent.tfId, sent.tfLook]));
    return bad;
  })()`, ctx);
  for (const p of bad) check(false, p);
}
// Sinnoh's Mega forms, and the forms that an item gives: Rotom, Shaymin, the Origin Formes and Arceus with its Plates.
{
  const bad = vm.runInContext(`(() => {
    const bad = [], ok = (v, what) => { if (!v) bad.push(what); }, sum = (b) => STAT_KEYS.reduce((s, k) => s + b[k], 0);
    const mk = (id, moves, more = {}) => { const m = createPokemon(id, 50); m.ability = 0; m.nature = 'hardy'; m.ivs = Object.fromEntries(STAT_KEYS.map((k) => [k, 31])); m.moves = moves.map((x) => ({ id: x, pp: MOVES[x].pp })); Object.assign(m, more); updateStats(m); m.hp = m.stats.hp; return m; };
    const fight = (p, e) => { const b = new Battle({ kind: 'trainer', playerParty: [].concat(p), enemyParty: [].concat(e), trainer: { title: 'T' }, bag: {}, keys: { mega: true } }); b.start(); return b; };
    const real = { staraptite: [10308, 'Fighting,Flying', 'contrary'], lopunnite: [10088, 'Normal,Fighting', 'scrappy'], garchompite: [10058, 'Dragon,Ground', 'sandforce'], garchompitez: [10309, 'Dragon', 'levitate'], lucarionite: [10059, 'Fighting,Steel', 'adaptability'], lucarionitez: [10310, 'Fighting,Steel', 'auraguard'],
      abomasite: [10060, 'Grass,Ice', 'snowwarning'], galladite: [10068, 'Psychic,Fighting', 'innerfocus'], froslassite: [10285, 'Ice,Ghost', 'snowwarning'], heatranite: [10311, 'Fire,Steel', 'watercompaction'], darkranite: [10312, 'Dark', 'baddreams'] };
    for (const [key, [form, types, ability]] of Object.entries(real)) {
      const f = MEGA_FORMS[key], m = mk(f.species, ['splash'], { item: key }), b = fight(m, mk(129, ['splash']));
      b.turn({ type: 'move', idx: 0, gimmick: 'mega' });
      ok(f.form === form && genOf(f.species) === 4 && m._mega === key && b.types('p').join() === types && b.ab('p') === ability, f.name + ': ' + b.types('p') + ' ' + b.ab('p'));
      ok(sum(f.base) === POKEMON[f.species].bst + 100 && f.base.hp === POKEMON[f.species].base.hp, f.name + "'s base stats");
    }
    // Every look has its data, its size and a total like the species (the Sky and Origin Formes keep it, Rotom's appliances gain 80).
    for (const look of LOOKS) { const id = parseInt(look), d = LOOK_DATA[look]; ok(SPRITE_SIZES[look], look + ' has no size'); if (d && d.base) ok(sum(d.base) === POKEMON[id].bst + ({ [ROTOM]: 80, [DARMANITAN]: 60, [KYUREM]: 40 }[id] || 0), look + ' total ' + sum(d.base)); }
    // Rotom: types, stats and its own move; the same Rotom afterwards.
    for (const [form, move] of Object.entries(ROTOM_MOVES)) { const m = mk(ROTOM, ['shockwave'], { form }); ok(speciesTypes(m).join() === 'Electric,' + { heat: 'Fire', wash: 'Water', frost: 'Ice', fan: 'Flying', mow: 'Grass' }[form] && lookOf(m) === '479-' + form && MOVES[move] && abilityOf(m) === 'levitate' && m.stats.spa > mk(ROTOM, ['shockwave']).stats.spa, form + ' Rotom'); }
    // Shaymin: its Sky Forme, until it freezes.
    { const m = mk(SHAYMIN, ['splash'], { form: 'sky' }), spe = m.stats.spe, b = fight(m, mk(129, ['splash']));
      ok(b.types('p').join() === 'Grass,Flying' && b.ab('p') === 'serenegrace' && learnsetOf(learnKey(m)).some(([, x]) => x === 'airslash') && !learnsetOf(SHAYMIN).some(([, x]) => x === 'airslash') && learnsetOf(SHAYMIN).some(([, x]) => x === 'synthesis'), 'Sky Forme');
      b.events = []; b.inflict('p', 'frz', false, null);
      ok(m.status === 'frz' && !m.form && b.types('p').join() === 'Grass' && b.ab('p') === 'naturalcure' && m.stats.spe < spe && b.events.some((e) => e.t === 'form' && e.look === SHAYMIN), 'a frozen Shaymin'); }
    // The Origin Formes: what they hold makes them, boosts two types, and stays with them.
    for (const [id, item, types, mv, ability] of [[483, 'adamantcrystal', 'Steel,Dragon', 'flashcannon', 'pressure'], [484, 'lustrousglobe', 'Water,Dragon', 'surf', 'pressure'], [487, 'griseouscore', 'Ghost,Dragon', 'shadowball', 'levitate']]) {
      const m = mk(id, [mv], { item }), b = fight(m, mk(143, ['knockoff'])), plain = mk(id, [mv]);
      ok(lookOf(m) === id + '-origin' && b.types('p').join() === types && b.ab('p') === ability && lookOf(plain) === id, POKEMON[id].name + "'s Origin Forme " + b.types('p') + ' ' + b.ab('p'));
      ok(boosts(item, m, MOVES[mv]) && boosts(item, m, MOVES.dragonclaw) && !boosts(item, m, MOVES.tackle) && !boosts(item, mk(149, ['splash']), MOVES.dragonclaw), POKEMON[id].name + "'s boost");
      b.turn({ type: 'move', idx: 0 }); ok(m.item === item && !b.removableItem('p'), POKEMON[id].name + ' loses its item'); ok(lookOf(mk(483, ['splash'], { item: 'flameplate' })) === 483, 'a Plate does nothing for Dialga');
    }
    // Arceus: 17 Plates, 17 types, Judgment follows; a boost of a fifth for anyone.
    ok(Object.keys(HELD_FORMS[ARCEUS]).length === 17 && TYPES.filter((t) => t !== 'Normal').every((t) => ITEMS[plateId(t)]), 'the Plates');
    for (const t of TYPES.filter((x) => x !== 'Normal')) { const m = mk(ARCEUS, ['judgment'], { item: plateId(t) }), b = fight(m, mk(143, ['splash'])); ok(b.types('p').join() === t && lookOf(m) === '493-' + t.toLowerCase() && b.resolveMove('p', MOVES.judgment).type === t && sum(speciesBase(m)) === 720, 'Arceus with the ' + ITEMS[plateId(t)].name); }
    { const m = mk(ARCEUS, ['judgment']), b = fight(m, mk(143, ['splash'])); ok(b.types('p').join() === 'Normal' && b.resolveMove('p', MOVES.judgment).type === 'Normal' && lookOf(m) === ARCEUS, 'Arceus without a Plate'); }
    const hit = (me, foe, i = 0) => withRng(() => 0.5, () => { const b = fight(me, foe); b.turn({ type: 'move', idx: i }); return foe.stats.hp - foe.hp; });
    { const a = hit(mk(6, ['flamethrower']), mk(143, ['splash'])), b = hit(mk(6, ['flamethrower'], { item: 'flameplate' }), mk(143, ['splash'])); ok(Math.abs(b / a - 1.2) < 0.04, 'the Flame Plate: ' + a + ' ' + b); }
    // Aura Guard halves contact moves only; Water Compaction raises Defense by two stages.
    { const z = (mv, mega) => withRng(() => 0.5, () => { const foe = mk(448, ['splash'], { item: 'lucarionitez' }), b = fight(mk(143, [mv, 'splash']), foe); foe._mega = mega ? 'lucarionitez' : null; if (mega) foe.stats = calcStats(foe); const ab = b.ab('e'), hp = foe.hp; if (mega === 2) b.sides.e.vol.ability = 'innerfocus'; b.turn({ type: 'move', idx: 0 }); return [hp - foe.hp, ab]; });
      const [a, ab] = z('bodyslam', 1), [b] = z('bodyslam', 2), [c] = z('earthquake', 1), [d] = z('earthquake', 2); ok(ab === 'auraguard' && Math.abs(a / b - 0.5) < 0.06 && c === d, 'Aura Guard: ' + [a, b, c, d]); }
    { const foe = mk(485, ['splash'], { item: 'heatranite' }), b = fight(mk(129, ['watergun', 'splash'], { }), foe); foe._mega = 'heatranite'; foe.stats = calcStats(foe); withRng(() => 0.5, () => b.turn({ type: 'move', idx: 0 })); ok(b.sides.e.vol.stages.def === 2, 'Water Compaction'); }
    // Ditto weighs what the form it copies weighs, and looks like it.
    { const b = fight(mk(132, ['transform']), mk(487, ['splash'], { item: 'griseouscore' })); b.turn({ type: 'move', idx: 0 }); ok(b.sides.p.vol.tf && b.sides.p.vol.tf.kg === 650 && b.sides.p.vol.tf.look === '487-origin' && b.types('p').join() === 'Ghost,Dragon', 'Ditto as Origin Giratina'); }
    return bad;
  })()`, ctx);
  for (const p of bad) check(false, 'forms: ' + p);
}
// Unova's Mega forms, its Gigantamax form, and the forms that last: the Therian Formes, Kyurem with a partner, Keldeo, Genesect's Drives,
// Basculin's stripes, the seasons of Deerling and Sawsbuck, and the females that look different.
{
  const bad = vm.runInContext(`(() => {
    const bad = [], ok = (v, what) => { if (!v) bad.push(what); }, sum = (b) => STAT_KEYS.reduce((s, k) => s + b[k], 0);
    const mk = (id, moves, more = {}) => { const m = createPokemon(id, 50); m.ability = 0; m.nature = 'hardy'; m.ivs = Object.fromEntries(STAT_KEYS.map((k) => [k, 31])); m.moves = moves.map((x) => ({ id: x, pp: MOVES[x].pp })); Object.assign(m, more); updateStats(m); m.hp = m.stats.hp; return m; };
    const fight = (p, e, keys = { mega: true, dynamax: true }) => { const b = new Battle({ kind: 'trainer', playerParty: [].concat(p), enemyParty: [].concat(e), trainer: { title: 'T' }, bag: {}, keys }); b.start(); return b; };
    const real = { emboarite: [10286, 'Fire,Fighting', 'moldbreaker'], excadrite: [10287, 'Ground,Steel', 'piercingdrill'], audinite: [10069, 'Normal,Fairy', 'healer'], scolipite: [10288, 'Bug,Poison', 'shellarmor'], scraftinite: [10289, 'Dark,Fighting', 'intimidate'],
      eelektrossite: [10290, 'Electric', 'eelevate'], chandelurite: [10291, 'Ghost,Fire', 'infiltrator'], golurkite: [10313, 'Ground,Ghost', 'unseenfist'] };
    for (const [key, [form, types, ability]] of Object.entries(real)) {
      const f = MEGA_FORMS[key], m = mk(f.species, ['splash'], { item: key }), b = fight(m, mk(129, ['splash']));
      b.turn({ type: 'move', idx: 0, gimmick: 'mega' });
      ok(f.form === form && genOf(f.species) === 5 && m._mega === key && b.types('p').join() === types && b.ab('p') === ability, f.name + ': ' + b.types('p') + ' ' + b.ab('p'));
      ok(sum(f.base) === POKEMON[f.species].bst + 100 && f.base.hp === POKEMON[f.species].base.hp, f.name + "'s base stats");
    }
    ok(Object.values(MEGA_FORMS).filter((f) => genOf(f.species) === 5).length === 8, 'eight Mega forms');
    for (const s of [495, 498, 501]) ok(STARTER_STONES[s].length === 1 && real[STARTER_STONES[s][0]], 'the stone of starter ' + s);
    // Through Protect: contact moves of Piercing Drill and Unseen Fist, with a quarter of the damage; nothing else, and not through Max Guard.
    const dealt = (ability, mv, guard) => withRng(() => 0.5, () => { const foe = mk(143, [guard, 'splash']), b = fight(mk(149, [mv]), foe); b.sides.p.vol.ability = ability; b.turn({ type: 'move', idx: 0 }); return foe.stats.hp - foe.hp; });
    for (const a of ['piercingdrill', 'unseenfist']) {
      const full = dealt(a, 'bodyslam', 'splash'), part = dealt(a, 'bodyslam', 'protect');
      ok(full > 0 && Math.abs(part / full - 0.25) < 0.05, a + ' through Protect: ' + part + ' of ' + full); ok(dealt(a, 'earthquake', 'protect') === 0, a + ' without contact');
    }
    ok(dealt('innerfocus', 'bodyslam', 'protect') === 0, 'Protect holds against everyone else');
    // Eelevate: no Ground moves, and the best stat rises with a knockout.
    { const m = mk(604, ['thunderbolt'], { item: 'eelektrossite' }), foe = mk(129, ['splash']), b = fight(m, foe); foe.hp = 1;
      b.turn({ type: 'move', idx: 0, gimmick: 'mega' }); ok(foe.hp === 0 && b.sides.p.vol.stages.atk === 1, 'Eelevate after a knockout: ' + JSON.stringify(b.sides.p.vol.stages));
      const c = fight(m, mk(143, ['earthquake'])); m._mega = 'eelektrossite'; m.stats = calcStats(m); m.hp = m.stats.hp; c.turn({ type: 'move', idx: 0 }); ok(c.ab('p') === 'eelevate' && m.hp === m.stats.hp && !c.grounded('p'), 'Eelevate and Earthquake'); }
    // Gigantamax Garbodor poisons with its Poison move.
    { const g = GMAX_FORMS[569]; ok(g && g.form === 10207 && g.type === 'Poison' && g.move.name === 'G-Max Malodor' && g.move.status.join() === 'psn', 'G-Max Malodor'); }
    // The Therian Formes: same total, other ability.
    for (const [id, types, ability] of [[641, 'Flying', 'regenerator'], [642, 'Electric,Flying', 'voltabsorb'], [645, 'Ground,Flying', 'intimidate']]) { const m = mk(id, ['splash'], { form: 'therian' }), b = fight(m, mk(129, ['splash'])); ok(lookOf(m) === id + '-therian' && b.types('p').join() === types && b.ab('p') === ability && sum(speciesBase(m)) === POKEMON[id].bst, POKEMON[id].name + "'s Therian Forme"); }
    // Kyurem takes its partner out of the party and gives it back as it was; its moves come and go with the form.
    for (const [form, id, mine, theirs, ability] of [['white', 643, 'iceburn', 'fusionflare', 'turboblaze'], ['black', 644, 'freezeshock', 'fusionbolt', 'teravolt']]) {
      const pal = mk(id, ['dragonclaw']), k = mk(KYUREM, ['glaciate', 'scaryface', 'dragonpulse']), other = mk(129, ['splash']), party = [other, k, pal], hp = k.hp, uid = pal.uid;
      pal.hp = 0; ok(!joinPartner(form, party) && !joinKyurem(k, form, party) && party.length === 3, 'a fainted partner'); pal.hp = 7;
      ok(joinKyurem(k, form, party) && party.length === 2 && !party.includes(pal) && k.hp === hp && k.moves.map((m) => m.id).join() === [mine, theirs, 'dragonpulse'].join(), form + ' Kyurem joins: ' + k.moves.map((m) => m.id));
      ok(lookOf(k) === '646-' + form && sum(speciesBase(k)) === 700 && abilityOf(k) === ability && learnsetOf(learnKey(k)).some(([, x]) => x === mine) && !learnsetOf(KYUREM).some(([, x]) => x === mine), form + ' Kyurem');
      ok(!joinKyurem(k, form === 'white' ? 'black' : 'white', [mk(form === 'white' ? 644 : 643, ['splash'])]), 'only one partner at a time');
      const saved = JSON.parse(JSON.stringify(k)), back = partKyurem(saved); ok(back.uid === uid && back.hp === 7 && !saved.joined && !saved.form && lookOf(saved) === KYUREM && saved.moves.map((m) => m.id).join() === 'glaciate,scaryface,dragonpulse' && abilityOf(saved) === 'pressure', form + ' Kyurem parts, also after saving');
    }
    { const k = mk(KYUREM, ['glaciate', 'fusionflare', 'iceburn'], { form: 'white', joined: mk(643, ['splash']) }); k.moves.push({ id: 'scaryface', pp: 1 }); partKyurem(k); ok(new Set(k.moves.map((m) => m.id)).size === k.moves.length && k.moves.length === 2, 'no move twice'); }
    // Both moves take a turn to charge.
    for (const mv of ['freezeshock', 'iceburn']) { const foe = mk(143, ['splash']), b = fight(mk(KYUREM, [mv]), foe); withRng(() => 0.5, () => b.turn({ type: 'move', idx: 0 })); const first = foe.hp; withRng(() => 0.5, () => b.turn({ type: 'move', idx: 0 })); ok(first === foe.stats.hp && foe.hp < first, mv + ' takes two turns'); }
    // Keldeo looks resolute while it knows Secret Sword, and is as strong as before.
    { const a = mk(KELDEO, ['secretsword']), b = mk(KELDEO, ['splash']); ok(lookOf(a) === '647-resolute' && lookOf(b) === KELDEO && STAT_KEYS.every((s) => a.stats[s] === b.stats[s]), 'Keldeo'); }
    // The Drives: Techno Blast's type, only for Genesect, and they can't be knocked off.
    for (const [type, d] of Object.entries(DRIVES)) { const m = mk(GENESECT, ['technoblast'], { item: d + 'drive' }), b = fight(m, mk(143, ['knockoff'])); ok(lookOf(m) === '649-' + d && b.resolveMove('p', MOVES.technoblast).type === type && b.types('p').join() === 'Bug,Steel' && !b.removableItem('p'), ITEMS[d + 'drive'].name); }
    { const b = fight(mk(GENESECT, ['technoblast']), mk(143, ['splash'])); ok(b.resolveMove('p', MOVES.technoblast).type === 'Normal', 'Techno Blast without a Drive'); ok(lookOf(mk(143, ['splash'], { item: 'burndrive' })) === 143, 'a Drive does nothing for others'); }
    // Basculin's blue stripes come with other abilities; the seasons and stripes are looks that stay.
    ok(abilityOf(mk(550, ['splash'], { shape: null })) === 'reckless' && abilityOf(mk(550, ['splash'], { shape: 'blue' })) === 'rockhead', "Basculin's ability");
    { const d = mk(585, ['splash'], { shape: 'winter' }); evolve(d, 586); ok(d.id === 586 && lookOf(d) === '586-winter', 'a Deerling keeps its season'); }
    for (const id of FEMALE_LOOKS) ok(lookOf(mk(id, ['splash'], { gender: 'F' })) === id + '-female' && lookOf(mk(id, ['splash'], { gender: 'M' })) === id, 'the female ' + POKEMON[id].name);
    return bad;
  })()`, ctx);
  for (const p of bad) check(false, 'Unova: ' + p);
}
// Shiny Pokémon: 1 in 4,096, three times as often with the Shiny Charm, never from createPokemon itself (trainers made from a
// seed would change). Evolving, a Shedinja left behind, saving and the Tower's and the Tent's copies keep it, and Transform copies it.
{
  const bad = vm.runInContext(`(() => {
    const bad = [], ok = (v, what) => { if (!v) bad.push(what); }, next = RNG.next;
    let n = [0, 0], i = 0;
    RNG.next = () => (i++ + 0.5) / SHINY_ODDS; // every number of the roll once
    for (const charm of [false, true]) { i = 0; for (let k = 0; k < SHINY_ODDS; k++) if (rollShiny({}, charm).shiny) n[+charm]++; }
    RNG.next = next;
    ok(SHINY_ODDS === 4096 && n.join() === '1,3', 'odds ' + n);
    ok(Array.from({ length: 300 }, () => createPokemon(25, 10)).every((m) => !('shiny' in m)), 'createPokemon makes shinies');
    const nincada = { ...createPokemon(290, 20), shiny: true }, before = openGen; openGen = 3;
    evolve(nincada, 291); const shell = shedOf(nincada, 290, [nincada], { pokeball: 1 }); openGen = before;
    ok(nincada.shiny && shell && shell.id === 292 && shell.shiny, 'evolving');
    ok([JSON.parse(JSON.stringify(nincada)), towerCopy(nincada), tentCopy(nincada)].every((m) => m.shiny), 'copies');
    ok(spriteUrl(6, false, true).endsWith('shiny/6.gif') && spriteUrl(6, true, true).endsWith('back/shiny/6.gif') && !spriteUrl(6, true).includes('shiny'), 'its picture');
    ok(crystalPace(spriteUrl(94, true, true)) === crystalPace(spriteUrl(94, true)) && crystalPace(spriteUrl(94, true)) === 2, 'the pace of its crystal');
    for (const [me, foe] of [[false, true], [true, false]]) {
      const b = new Battle({ kind: 'wild', playerParty: [Object.assign(createPokemon(132, 30), me ? { shiny: true } : {})], enemyParty: [Object.assign(createPokemon(25, 5), foe ? { shiny: true } : {})], bag: {} });
      b.start(); b.events = []; b.transform('p', 'e');
      ok(b.events.find((e) => e.t === 'send').tfShiny === foe, 'Transform into ' + (foe ? 'a shiny' : 'a normal') + ' Pokémon');
    }
    return bad;
  })()`, ctx);
  for (const p of bad) check(false, 'shiny: ' + p);
}
// Nugget Bridge: five trainers with pictures and Chinese names, a prize that grows with every win in a row, trainers
// that grow with it up to the level cap, a Nugget for crossing, and teams at the trainer's own level.
{
  const bad = JSON.parse(run(`JSON.stringify((() => {
    const bad = [], ok = (v, what) => { if (!v) bad.push(what); };
    ok(BRIDGE_TRAINERS.length === 5, 'five trainers');
    for (const t of BRIDGE_TRAINERS) ok(TRAINER_SPRITES[t.cls] && ZH_NAMES.people[t.name], 'picture or Chinese name of ' + t.name);
    ok([0, 1, 2, 3, 4, 5].map((n) => bridgePrize(n, 20)).join() === '0,400,1200,2400,4000,6000', 'prizes at Lv 20');
    ok(bridgePrize(5, 50) === 15000 && bridgePrize(5, 90) === 27000, 'prizes at Lv 50 and 90'); // a whole run still pays level x 300
    for (let n = 1; n < 5; n++) ok(bridgePrize(n + 1, 30) - bridgePrize(n, 30) > bridgePrize(n, 30) - bridgePrize(n - 1, 30), 'win ' + n + ' pays more than the one before');
    ok(bridgeLevels(20, 40).join() === '20,25,30,35,40', 'levels climb to the cap');
    ok(bridgeLevels(40, 40).join() === '40,41,42,43,44', 'levels climb even without room under the cap');
    ok(bridgeLevels(99, 100).join() === '99,100,100,100,100' && bridgeLevels(2, 8).every((l) => l >= 2 && l <= 100), 'levels stay in 1-100');
    ok(bridgeNugget(0, false) === 'nugget' && bridgeNugget(7, false) === 'nugget', 'a Nugget early');
    ok(bridgeNugget(8, false) === 'bignugget' && bridgeNugget(0, true) === 'bignugget', 'a Big Nugget with 8 badges or as the Champion');
    for (const id of ['nugget', 'bignugget']) ok(ITEMS[id].kind === 'treasure' && ITEMS[id].price > 0, id + ' can be sold');
    for (const region of Object.keys(REGIONS)) for (const [badges, champ, lv] of [[0, false, 5], [1, false, 15], [4, false, 33], [8, false, 60], [8, true, 90]]) {
      const size = trainingTeam(badges, champ, lv, region).length;
      for (let i = 0; i < 5; i++) for (let n = 0; n < 20; n++) {
        const t = bridgeTeam(i, badges, champ, lv, region), want = i > 2 && size > 1 ? size + 1 : size;
        ok(t.length === want && t.length <= 6 && t.every(([id, l]) => l === lv && belongsTo(id, region)), region + ' trainer ' + i + ' with ' + badges + ' badges: ' + JSON.stringify(t));
        for (const t of [bridgeTeam(i, badges, champ, lv, region), trainingTeam(badges, champ, lv, region)]) ok(new Set(t.map(([id]) => id)).size === t.length && t.every(([id]) => !POKEMON[id].legendary && fitLevel(POKEMON[id], lv, REGIONS[region].gen) === lv), region + ': a Pokemon twice, a legendary, or one too evolved for Lv ' + lv + ': ' + JSON.stringify(t));
      }
    }
    // The Pokemon there and at the Training Grounds grow with the level too: evolved, and never the weak ones later on.
    for (const region of Object.keys(REGIONS)) {
      const mean = (badges, champ, lv) => { const p = grownPool(badges, champ, lv, region); return p.reduce((s, x) => s + x.bst, 0) / p.length; };
      const steps = [[0, false, 10], [2, false, 26], [4, false, 40], [6, false, 49], [8, false, 65], [8, true, 90]].map((x) => mean(...x));
      ok(steps.every((x, k) => !k || x > steps[k - 1]), region + ': stronger Pokemon at every stage: ' + steps.map(Math.round));
      for (const lv of [70, 85, 100]) for (const p of grownPool(8, true, lv, region)) ok(p.bst >= teamFloor(lv) && !evolutionsUpTo(p, REGIONS[region].gen).some((e) => fitLevel(POKEMON[e.to], lv, REGIONS[region].gen) <= lv && !POKEMON[e.to].legendary), region + ': ' + p.name + ' is too weak for Lv ' + lv);
    }
    return [...new Set(bad)].slice(0, 10);
  })())`));
  for (const x of bad) check(false, 'Nugget Bridge: ' + x);
}
// Bug-Catching Contest: Johto's signature place. Its Pokemon are Johto's own bugs, its rivals have pictures and Chinese
// names, its prizes are real items, and a catch is worth more when it is rarer, higher or healthier.
{
  const bad = JSON.parse(run(`JSON.stringify((() => {
    const bad = [], ok = (v, what) => { if (!v) bad.push(what); };
    ok(signatureOf('kanto').id === 'nuggetbridge' && signatureOf('johto').id === CONTEST.id, 'one signature place per region');
    for (const region of Object.keys(REGIONS)) ok(signatureOf(region) && isSignature(signatureOf(region).id), region + ' has a signature place');
    for (const id of CONTEST.wild) ok(POKEMON[id].types.includes('Bug') && belongsTo(id, 'johto') && !preEvoOf(POKEMON[id], REGIONS.johto.gen), 'contest Pokemon ' + id);
    for (const t of CONTEST.rivals) ok(TRAINER_SPRITES[t.cls] && ZH_NAMES.people[t.name], 'picture or Chinese name of ' + t.name);
    for (const id of CONTEST.prizes) ok(ITEMS[id], 'prize item ' + id);
    ok(CONTEST.money[0] <= 300, 'first prize pays no more than a whole bridge run');
    const mon = (id, level, hurt) => { const m = createPokemon(id, level); m.hp = Math.ceil(m.stats.hp * hurt); return m; };
    const full = (id, level) => contestScore(mon(id, level, 1));
    ok(full(214, 20) > full(165, 20), 'a rare catch beats a common one');
    ok(full(165, 25) > full(165, 20), 'a higher catch beats a lower one');
    ok(full(165, 20) > contestScore(mon(165, 20, 0.2)), 'a healthy catch beats a hurt one');
    const levels = [10, 40, 80];
    for (const lv of levels) { let wins = 0; for (let n = 0; n < 400; n++) if (full(214, lv) > contestRivalScore(lv)) wins++; ok(wins > 300, 'a rare catch usually wins at Lv ' + lv); }
    for (const lv of levels) { let wins = 0; for (let n = 0; n < 400; n++) if (full(165, lv) > contestRivalScore(lv)) wins++; ok(wins < 220, 'a common catch does not usually win at Lv ' + lv); }
    return [...new Set(bad)].slice(0, 10);
  })())`));
  for (const x of bad) check(false, 'Bug-Catching Contest: ' + x);
}
let contestCheck;
// Whole contests with a stand-in for the screens: however a run ends, no Park Ball is left and none ever enters the Bag.
{
  const source = fs.readFileSync(path.join(__dirname, '..', 'js', 'ui', 'contest.js'), 'utf8');
  contestCheck = run(`(async () => {
    const bad = [], ok = (v, what) => { if (!v) bad.push(what); };
    for (let n = 0; n < 120; n++) {
      const S = { party: [createPokemon(155, 20)], pc: [], bag: { pokeball: 5 }, money: 0 }, ui = {}, runs = [];
      for (let i = 0; i < n % 7 && i < 5; i++) S.party.push(createPokemon(19, 20));
      const T = (s, ...v) => (typeof s === 'string' ? s : String.raw(s, ...v)), size = S.party.length;
      const money = String, trainerName = (t) => t.name, saveGame = () => {}, render = () => {}, markCaught = () => {}, itemPic = () => '', shinyStar = () => '', teamReady = () => true, teamAverage = () => 20, firstAlive = () => 0, alertModal = async () => {};
      const modal = async () => RNG.chance(80);
      const startBattle = (o) => {
        runs.push(o); ok(o.bag !== S.bag && Object.keys(o.bag).join() === 'parkball', 'the battle uses balls that are not only those of the contest');
        let result = RNG.pick(['caught', 'win', 'run', 'lose']);
        ok(o.party.length === 1 && o.party[0] === S.party[0] && o.party[0].hp > 0, 'only the lead fights, and only while it can');
        if (result === 'lose' || (result === 'win' && RNG.chance(30))) o.party[0].hp = 0; // Self-Destruct: both faint
        if (result === 'caught') o.contest.catches.push(o.enemy[0]);
        o.bag.parkball = Math.max(0, o.bag.parkball - RNG.int(1, 2));
        done = o.onEnd(result);
      };
      let done = null;
      ${source}
      contestEnter();
      for (let last = null; last !== done;) { last = done; await last; }
      ok(contestRun === null && runs.length >= 1 && runs.length <= CONTEST.rounds, 'the run ends');
      ok(!('parkball' in S.bag), 'a Park Ball is in the Bag');
      ok(runs[0].bag.parkball === undefined, 'Park Balls are left after the contest');
      ok(S.party.length + S.pc.length === size + (runs[0].contest.catches.length ? 1 : 0), 'only the best catch is kept');
    }
    return JSON.stringify([...new Set(bad)]);
  })()`);
}
// Battle Tent: Hoenn's signature place. Its tents always let the player in, whole battles by its rules end, and they keep to those rules.
{
  const bad = JSON.parse(run(`JSON.stringify((() => {
    const bad = [], ok = (v, what) => { if (!v) bad.push(what); };
    ok(signatureOf('hoenn').id === TENT.id && ITEMS[TENT.prize] && TENT.pay <= 300, 'the signature place and its prize');
    ok(Object.keys(PALACE_NATURES).sort().join() === Object.keys(NATURES).sort().join() && Object.values(PALACE_NATURES).every(([a, d, b, e]) => a + d <= 100 && b + e <= 100), 'every nature has its taste');
    for (const t of Object.values(TENT.tents)) ok(ZH_NAMES.cities[t.town], 'Chinese name of ' + t.town);
    const lone = [createPokemon(252, 5)], three = [252, 255, 258].map((id) => createPokemon(id, 5)), twins = [252, 252, 382].map((id) => createPokemon(id, 50));
    for (let n = 0; n < 40; n++) ok(TENT.tents[rollTent(lone)].rental && TENT.tents[rollTent(twins)].rental, 'too few Pokemon get rentals');
    ok(new Set(Array.from({ length: 80 }, () => rollTent(three))).size === 3, 'all three tents come up');
    for (const lv of [2, 5, 12, 25, 40, 70, 100]) {
      const six = tentMons(TENT.rentals, lv, [], true), foe = tentFoe(null, lv, six);
      ok(six.length === 6 && foe.team.length === 3 && new Set([...six, ...foe.team].map((m) => m.id)).size === 9, 'nine different Pokemon at Lv ' + lv);
      for (const m of [...six, ...foe.team]) ok(m.level === lv && belongsTo(m.id, 'hoenn') && !POKEMON[m.id].legendary && m.moves.some((x) => MOVES[x.id].pow > 0), POKEMON[m.id].name + ' in the tent at Lv ' + lv);
    }
    const kinds = new Battle({ kind: 'trainer', playerParty: three, enemyParty: twins, trainer: { title: 'X' }, bag: {}, keys: {}, rules: 'palace' });
    for (const [id, kind] of [['tackle', 'attack'], ['swordsdance', 'defense'], ['toxic', 'support'], ['counter', 'support'], ['spikes', 'support'], ['recover', 'defense'], ['raindance', 'defense']]) ok(kinds.palaceKind(MOVES[id]) === kind, id + ' is ' + kind);
    // A nature that nearly always attacks does, and one move of the wrong kind leaves it dazed about half of the time.
    const pick = (nature, moves, n = 600) => { const m = createPokemon(289, 50); m.nature = nature; m.moves = moves.map((id) => ({ id, pp: 10 })); const b = new Battle({ kind: 'trainer', playerParty: [m], enemyParty: [createPokemon(306, 50)], trainer: { title: 'X' }, bag: {}, keys: {}, rules: 'palace' }); return Array.from({ length: n }, () => b.palaceAction('p')); };
    const sassy = pick('sassy', ['tackle', 'swordsdance', 'toxic']).filter((a) => a.idx === 0 && !a.dazed).length / 600;
    ok(sassy > 0.82 && sassy < 0.94, 'a Sassy Pokemon attacks 88%: ' + sassy);
    const idle = pick('sassy', ['swordsdance']).filter((a) => a.dazed).length / 600;
    ok(idle > 0.38 && idle < 0.56, 'the wrong kind of move leaves it dazed: ' + idle);
    for (const rules of ['palace', 'arena']) for (let n = 0; n < 150; n++) {
      const lv = RNG.pick([5, 30, 60]), me = tentMons(3, lv, [], true), foe = tentFoe(null, lv, me).team, order = me.map((m) => m.uid);
      const b = new Battle({ kind: 'trainer', playerParty: me, enemyParty: foe, trainer: { title: 'X' }, bag: {}, keys: {}, xp: { none: true }, rules });
      b.start();
      let turns = 0, at = 0, since = 0;
      while (b.state !== 'over' && turns++ < 300) {
        const u = b.usableMoves('p');
        const a = b.state !== 'choose' ? { type: 'switch', idx: b.benched('p')[0] } : rules === 'arena' && n % 3 === 0 ? { type: 'switch', idx: (b.sides.p.active + 1) % 3 } : { type: 'move', idx: u.length ? RNG.pick(u) : -1 };
        const out = b.active('p').uid + b.active('e').uid, told = b.turn(a);
        if (rules !== 'arena') continue;
        ok(b.state === 'choose' || b.state === 'over', 'the arena never asks who comes in');
        ok(b.sides.p.active >= at, 'the arena keeps the order'); at = b.sides.p.active;
        since = b.state === 'over' || out !== b.active('p').uid + b.active('e').uid ? 0 : since + 1;
        ok(since < 3, 'three turns are the most a round has');
        for (const e of told.filter((x) => x.t === 'judge')) ok(e.p + e.e === 6 && e.rows.length === 3, 'the judge gives six points');
      }
      ok(b.state === 'over' && turns < 300, rules + ' battles end');
    }
    return [...new Set(bad)].slice(0, 10);
  })())`));
  for (const x of bad) check(false, 'Battle Tent: ' + x);
}
// The Underground: what a wall holds never goes over the limit, blows do what they should, and a visit gives exactly what was dug out.
{
  const bad = JSON.parse(run(`JSON.stringify((() => {
    const bad = [], ok = (v, what) => { if (!v) bad.push(what); }, { cols, rows } = DIG;
    ok(signatureOf('sinnoh').id === DIG.id && DIG.pay <= 300, 'the signature place');
    ok([...DIG.fossils, ...DIG.stones, 'heartscale', 'rarebone', 'starpiece'].every((k) => ITEMS[k]) && DIG.fossils.every((k) => belongsTo(ITEMS[k].revives, 'sinnoh')), 'the finds');
    const plates = Object.keys(PLATES).map(plateId), kinds = new Set();
    for (const [lv, badges, own, least, most] of [[5, 0, [], 0.3, 0.55], [25, 3, [], 0.3, 0.55], [60, 8, plates, 0.3, 0.55], [90, 8, plates, 0.28, 0.55]]) {
      let sum = 0; const runs = 300;
      for (let n = 0; n < runs; n++) {
        const dig = digWall(lv, badges, own), worth = (l) => l.reduce((s, f) => s + digWorth(f), 0);
        ok(dig.finds.length >= 1 && dig.finds.length <= 4 && worth(dig.finds) <= DIG.pay * lv, 'the limit at Lv ' + lv);
        ok(dig.dirt.length === cols * rows && dig.dirt.every((d) => d >= 1 && d <= 6), 'every square is covered');
        ok(dig.finds.every((f) => f.x >= 0 && f.y >= 0 && f.x + f.w <= cols && f.y + f.h <= rows), 'finds lie inside the wall');
        for (const a of dig.finds) { kinds.add(digKind(a.item)); for (const b of dig.finds) ok(a === b || a.x + a.w <= b.x || b.x + b.w <= a.x || a.y + a.h <= b.y || b.y + b.h <= a.y, 'finds overlap'); }
        ok(badges >= 3 || !dig.finds.some((f) => digKind(f.item) === 'stone'), 'stones before the third badge');
        ok(own.length || !dig.finds.some((f) => digKind(f.item) === 'plate'), 'Plates only for the Champion');
        // A player who uncovers what they have seen a part of, and otherwise digs where the dirt is thin.
        while (!digOver(dig)) {
          const want = dig.dirt.map((d) => (d ? 0.25 + 0.5 / d : 0));
          for (const f of dig.finds) { const at = []; for (let y = f.y; y < f.y + f.h; y++) for (let x = f.x; x < f.x + f.w; x++) at.push(y * cols + x); if (!f.found && at.some((i) => !dig.dirt[i])) for (const i of at) if (dig.dirt[i]) want[i] = 3; }
          let best = [-1];
          for (const t in DIG.tools) for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
            let v = 0;
            for (const [a, b, k] of DIG.tools[t].hits) if (x + a >= 0 && x + a < cols && y + b >= 0 && y + b < rows) { const i = (y + b) * cols + x + a; v += want[i] * Math.min(k, dig.dirt[i]); }
            v = (v / DIG.tools[t].cost) * (0.7 + RNG.next() * 0.6);
            if (v > best[0]) best = [v, t, x, y];
          }
          const wall = dig.wall, before = dig.dirt.reduce((a, b) => a + b);
          const fresh = digHit(dig, ...best.slice(1));
          ok(dig.wall === Math.max(0, wall - DIG.tools[best[1]].cost) && dig.dirt.reduce((a, b) => a + b) <= before, 'a blow costs strength');
          ok(fresh.every((f) => f.found), 'what a blow uncovers is found');
        }
        for (const f of dig.finds) { let open = true; for (let y = f.y; y < f.y + f.h; y++) for (let x = f.x; x < f.x + f.w; x++) if (dig.dirt[y * cols + x]) open = false; ok(open === f.found, 'found means completely uncovered'); }
        ok(digHit(dig, 'hammer', 1, 1).length === 0, 'nothing more after the end');
        sum += worth(dig.finds.filter((f) => f.found)) / (DIG.pay * lv) / runs;
      }
      ok(sum > least && sum < most, 'a dig at Lv ' + lv + ' pays ' + sum.toFixed(2) + ' of the most');
    }
    ok(['heartscale', 'rarebone', 'starpiece', 'stone', 'fossil', 'plate'].every((k) => kinds.has(k)), 'everything turns up: ' + [...kinds]);
    return [...new Set(bad)].slice(0, 10);
  })())`));
  for (const x of bad) check(false, 'The Underground: ' + x);
}
let digCheck;
// Whole digs and fossils with a stand-in for the screens.
{
  const source = fs.readFileSync(path.join(__dirname, '..', 'js', 'ui', 'dig.js'), 'utf8');
  digCheck = run(`(async () => {
    const bad = [], ok = (v, what) => { if (!v) bad.push(what); };
    for (let n = 0; n < 60; n++) {
      const S = { party: Array.from({ length: 1 + (n % 6) }, () => createPokemon(387, 12 + n)), pc: [], bag: {}, badges: n % 9, champion: n % 9 === 8 }, ui = {}, CALM_STAGE = { matches: true };
      const before = JSON.stringify(S.party), T = (s, ...v) => (typeof s === 'string' ? s : String.raw(s, ...v)), money = String, teamAverage = () => S.party.reduce((s, m) => s + m.level, 0) / S.party.length;
      const ownsItem = (k) => S.bag[k] > 0, saveGame = () => {}, render = () => {}, itemPic = () => '', spriteImg = () => '', scrollTo = () => {}, sleep = async () => {}, listText = (l) => l.join(), markCaught = (id) => { S.caught = id; };
      const el = { style: {}, classList: { add() {} } }, $id = (id) => (id === 'dig-canvas' ? null : el), modal = async () => false, alertModal = async () => {}, confirmModal = async () => true;
      ${source}
      digEnter();
      const dig = digRun.dig;
      for (let k = 0; digRun && !digRun.over && k < 99; k++) { digRun.tool = RNG.pick(['hammer', 'pickaxe']); if (n % 5 === 4 && k === 6) await digStop(); else digBlow(RNG.int(0, 9), RNG.int(0, 7)); }
      for (let k = 0; k < 20; k++) await null;
      const got = {};
      for (const f of dig.finds) if (f.found) got[f.item] = (got[f.item] || 0) + f.count;
      ok(digRun === null && ui.screen === 'hub' && JSON.stringify(got) === JSON.stringify(S.bag), 'the Bag gets what was dug out');
      ok(JSON.stringify(S.party) === before, 'the party stays the same');
      const fossil = RNG.pick(DIG.fossils), room = S.party.length < 6;
      S.bag[fossil] = 1;
      await reviveFossil(fossil);
      const mon = (room ? S.party : S.pc).slice(-1)[0];
      ok(mon && mon.id === ITEMS[fossil].revives && mon.level === Math.min(20, 12 + n) && !S.bag[fossil] && S.caught === mon.id, 'a fossil comes back to life');
    }
    return JSON.stringify([...new Set(bad)]);
  })()`);
}
let tentCheck;
// Whole visits with a stand-in for the screens: your own Pokémon stay as they were, and only three wins pay.
{
  const source = fs.readFileSync(path.join(__dirname, '..', 'js', 'ui', 'tent.js'), 'utf8');
  tentCheck = run(`(async () => {
    const bad = [], ok = (v, what) => { if (!v) bad.push(what); };
    for (let n = 0; n < 90; n++) {
      const S = { party: [252, 255, 258, 261].slice(0, 1 + (n % 4)).map((id) => createPokemon(id, 30)), bag: {}, money: 0 }, ui = {}, runs = [];
      S.party[0].hp = 3;
      const before = JSON.stringify(S.party), T = (s, ...v) => (typeof s === 'string' ? s : String.raw(s, ...v)), money = String, esc = String;
      const trainerName = (t) => t.name, trainerSpriteUrl = () => '', saveGame = () => {}, render = () => {}, itemPic = () => '', toast = () => {}, partySprite = () => '', shinyStar = () => '', typeBadges = () => '', monCard = () => '';
      const alertModal = async () => {}, confirmModal = async () => true, document = { querySelector: () => ({ addEventListener() {} }) };
      const modal = async (o) => { const can = o.buttons.filter((b) => b.value !== null && (b.value !== 'leave' || RNG.chance(10))); return can.length ? RNG.pick(can).value : null; };
      let done = null;
      const startBattle = (o) => {
        runs.push(o);
        ok(o.party.length === 3 && o.enemy.length === 3 && o.tower && o.party.every((m) => !S.party.includes(m) && m.hp === m.stats.hp), 'three healed copies fight');
        for (const m of o.party) m.hp = 0;
        done = o.onEnd(RNG.chance(75) ? 'win' : 'lose');
      };
      ${source.replace('return answer.then((ok) => (ok ? chosen : null));', 'return [0, 1, 2];')}
      await tentEnter();
      for (let last = null; last !== done;) { last = done; await last; }
      const all = S.money > 0;
      ok(tentRun === null && runs.length >= 1 && runs.length <= 3, 'the visit ends');
      ok(JSON.stringify(S.party) === before, 'your own Pokemon changed');
      ok(all ? runs.length === 3 && S.money === 9000 && S.bag.lavacookie === 3 : !S.bag.lavacookie, 'the prize');
    }
    return JSON.stringify([...new Set(bad)]);
  })()`);
}
// The Pokémon World Tournament: who takes part, the leaders' teams, and whole tournaments with a stand-in for the screens. Your
// own Pokémon stay as they were, a battle starts as the last one ended, and only the winner and the second get something.
{
  const bad = JSON.parse(run(`JSON.stringify((() => {
    const bad = [], ok = (v, what) => { if (!v) bad.push(what); };
    ok(signatureOf('unova').id === PWT.id && PWT.pay <= 300 && PWT.second < PWT.pay, 'the signature place');
    ok(PWT.wings.length === 6 && PWT.wings.every((k) => ITEMS[k].evs === 1 && !ITEMS[k].price) && new Set(PWT.wings.map((k) => ITEMS[k].stat)).size === 6, 'the Wings');
    ok(!PWT.wings.some((k) => Object.keys(REGIONS).some((r) => shopOrder(REGIONS[r].starters[0], r).includes(k)) || k in TOWER_SHOP), 'nobody sells Wings');
    for (const region of Object.keys(REGIONS)) for (let n = 0; n < 40; n++) {
      const level = [20, 35, 50, 65, 80, 100][n % 6], cup = pwtDraw(region), gen = REGIONS[region].gen;
      ok(cup.rounds[0].length === 8 && new Set(cup.rounds[0]).size === 8 && cup.rounds[0].includes('you'), 'eight take part');
      for (let r = 0; r < 3; r++) {
        const gym = pwtRival(cup), team = pwtTeam(region, gym, level, 8, true);
        ok(Number.isInteger(gym) && REGIONS[region].gyms[gym], 'a leader is next');
        ok(team.length === 3 && new Set(team.map((m) => m.id)).size === 3 && team.every((m) => m.level === level && m.hp === m.stats.hp && genOf(m.id) <= gen && !POKEMON[m.id].legendary && fitLevel(POKEMON[m.id], level, gen) === level), REGIONS[region].gyms[gym].leader + "'s team at level " + level);
        ok(new Set(team.map((m) => m.item)).size === 3 && team.every((m) => TOWER_BERRIES.includes(m.item) && m.moves.length && m.moves.some((x) => MOVES[x.id].cat !== 'X')), 'Berries and moves');
        pwtAdvance(cup);
        const now = cup.rounds[r + 1], was = cup.rounds[r];
        ok(now.length === was.length / 2 && now.includes('you') && now.every((x, i) => x === was[2 * i] || x === was[2 * i + 1]), 'who goes on');
      }
    }
    ok(!pwtHasTeam([createPokemon(495, 20), createPokemon(495, 20), createPokemon(504, 20)]) && !pwtHasTeam([createPokemon(495, 20), createPokemon(504, 20), createPokemon(150, 70)]) && pwtHasTeam([495, 504, 506].map((x) => createPokemon(x, 20))), 'three different ones, no legendary');
    return [...new Set(bad)].slice(0, 10);
  })())`));
  for (const x of bad) check(false, 'World Tournament: ' + x);
}
let pwtCheck;
{
  const source = fs.readFileSync(path.join(__dirname, '..', 'js', 'ui', 'pwt.js'), 'utf8');
  pwtCheck = run(`(async () => {
    const bad = [], ok = (v, what) => { if (!v) bad.push(what); }, seen = new Set();
    for (let n = 0; n < 120; n++) {
      const S = { party: [495, 504, 506, 509].map((id) => createPokemon(id, 20 + n % 9)), bag: {}, money: 0, badges: 8, champion: true }, ui = {}, runs = [], REGION = ['kanto', 'unova'][n % 2];
      S.party[0].hp = 3; S.party[1].item = 'sitrusberry';
      const before = JSON.stringify(S.party), T = (s, ...v) => (typeof s === 'string' ? s : String.raw(s, ...v)), money = String, finished = () => true, personName = String;
      const trainerSpriteUrl = () => '', saveGame = () => {}, render = () => {}, itemPic = () => '', toast = () => {}, partySprite = () => '', alertModal = async () => {}, confirmModal = async () => true;
      const tentPick = async () => [0, 1, 2], rematchSmart = () => true;
      const modal = async (o) => { const wing = o.buttons.length === 6; return wing ? RNG.pick(o.buttons).value : RNG.chance(95); };
      let done = null, left = null, lastWin = true;
      const startBattle = (o) => {
        ok(o.party.length === 3 && o.enemy.length === 3 && o.tower && o.pwt && o.party.every((m) => !S.party.includes(m)), 'three copies fight');
        ok(left ? JSON.stringify(o.party) === left : o.party.every((m) => m.hp === m.stats.hp && m.level === pwtLevel(S.party)), 'nobody heals between the rounds');
        o.party[runs.length].hp = runs.length ? 1 : 0; o.party[1].item = null; left = JSON.stringify(o.party);
        runs.push(o); lastWin = RNG.chance(75); done = o.onEnd(lastWin ? 'win' : 'lose');
      };
      ${source}
      await pwtEnter(REGION);
      for (let last = null; last !== done;) { last = done; await last; }
      const lv = pwtLevel(S.party), wings = Object.entries(S.bag), won = runs.length - (lastWin ? 0 : 1);
      ok(pwtRun === null && runs.length <= 3, 'the tournament ends');
      ok(JSON.stringify(S.party) === before, 'your own Pokemon changed');
      if (won === 3) ok(S.money === lv * 300 && wings.length === 1 && wings[0][1] === 10 && PWT.wings.includes(wings[0][0]), 'the prize');
      else ok(S.money === (won === 2 ? lv * 100 : 0) && !wings.length, 'the prize after ' + won + ' wins');
      seen.add(won);
    }
    ok(seen.size === 4, 'every ending came up');
    return JSON.stringify([...new Set(bad)]);
  })()`);
}
// Items between the Bag, the party and the PC, through the real buttons of the Party page and the PC (screens.js) with a
// stand-in for the page: whatever is tapped, also in between saves, no item is lost or doubled.
// The Tera Den: who waits there, whole raids, and the rules of a raid Pokémon.
{
  const bad = JSON.parse(run(`JSON.stringify((() => {
    const bad = [], ok = (x, what) => { if (!x) bad.push(what); };
    ok(TYPES.every((t) => ITEMS[typeShard(t)].tera === t && !sellPrice(typeShard(t)) && !SHOP_ORDER.includes(typeShard(t))), 'every type has a shard that the Mart neither buys nor sells');
    const raid = (foe, moves, opts = {}) => { const me = opts.party || [createPokemon(143, 60), createPokemon(143, 60)]; if (moves) me.forEach((m) => { m.moves = moves.map((id) => ({ id, pp: 20 })); });
      const b = new Battle({ kind: 'trainer', playerParty: me, enemyParty: [foe], trainer: { title: 'X', gimmick: { type: 'tera', slot: 0, tera: foe.teraType }, smart: true }, bag: {}, keys: { tera: true }, xp: { none: true } }); b.start(); return b; };
    for (const R of Object.values(REGIONS)) {
      const pool = denPool(R.gen); openGen = R.gen;
      ok(pool.length >= 20 && pool.every((p) => p.gen <= R.gen && !p.legendary && p.bst >= DEN.minBst && p.id !== 289), 'the pool of ' + R.name + ': ' + pool.length);
      TYPES.forEach((type, n) => { const lv = 48 + n * 3, foe = denFoe(type, lv, R.gen), first = foe.moves[0].id, normal = calcStats({ ...foe, _raid: 0 });
        ok(foe.level === lv && foe.hp === foe.stats.hp && foe.stats.hp === normal.hp * DEN.hp && foe.stats.atk === normal.atk, 'HP of a raid Pokemon');
        ok(first === 'terablast' || MOVES[first].type === type, type + ' raid starts with ' + first);
        ok(foe.moves.length === 4 && new Set(foe.moves.map((m) => m.id)).size === 4 && foe.moves.every((m) => MOVES[m.id]), POKEMON[foe.id].name + ' has four moves: ' + foe.moves.map((m) => m.id)); });
      for (let n = 0; n < 30; n++) {
        const type = TYPES[n % 18], lv = RNG.pick([50, 70, 95]), me = trainingTeam(8, true, lv, R.id, 3).map(([id, l]) => createPokemon(id, l)), b = raid(denFoe(type, lv, R.gen), null, { party: me });
        ok(b.active('e')._tera === type && b.types('e').join() === type, 'it is Terastallized from the start');
        ok(b.gimmicksFor('p').includes('tera'), 'you keep your own gimmick');
        let turns = 0;
        while (b.state !== 'over' && turns++ < 300) { const u = b.usableMoves('p'), said = b.turn(b.state !== 'choose' ? { type: 'switch', idx: b.benched('p')[0] } : b.forcedAction('p') || { type: 'move', idx: u.length ? RNG.pick(u) : -1 });
          for (const e of said) if (e.t === 'msg' && /undefined|NaN|The foe's/.test(e.text)) bad.push(e.text); }
        ok(b.state === 'over', 'a raid ends');
      }
    }
    const still = () => { const foe = denFoe('Normal', 60, 3); foe.id = 143; foe.ability = 0; foe.teraType = 'Normal'; foe.stats = calcStats(foe); foe.hp = foe.stats.hp; foe.moves = [{ id: 'splash', pp: 40 }]; return foe; };
    const use = (b, id) => b.turn({ type: 'move', idx: b.movesOf('p').findIndex((m) => m.id === id) });
    // Shares of max HP count with its normal HP.
    { const foe = still(), b = raid(foe, ['splash']), one = foe.stats.hp / DEN.hp; foe.status = 'brn'; use(b, 'splash'); ok(Math.abs(foe.stats.hp - foe.hp - one / 16) <= 1, 'burn takes a sixteenth of its normal HP: ' + (foe.stats.hp - foe.hp)); }
    { const foe = still(), b = raid(foe, ['superfang']); for (let i = 0; i < 12 && foe.hp === foe.stats.hp; i++) use(b, 'superfang'); const lost = foe.stats.hp - foe.hp; ok(lost === 0 || Math.abs(lost - foe.stats.hp / DEN.hp / 2) <= 1, 'Super Fang: ' + lost); }
    { const b = raid(still(), ['fissure', 'endeavor', 'painsplit', 'perishsong']), foe = b.active('e'); b.active('p').hp = 20; for (let i = 0; i < 3; i++) for (const id of ['fissure', 'endeavor', 'painsplit']) use(b, id);
      ok(foe.hp === foe.stats.hp, 'nothing that ignores its HP works: ' + foe.hp + '/' + foe.stats.hp); use(b, 'perishsong'); ok(!b.sides.e.vol.perish && b.sides.p.vol.perish, 'Perish Song only counts for you'); }
    // At half its HP, once.
    { const foe = still(), b = raid(foe, ['splash']), v = b.sides.e.vol, mine = b.sides.p.vol;
      const weaken = () => { foe.status = 'par'; v.stages.def = -3; v.stages.spa = 2; v.confused = 3; mine.stages.atk = 4; mine.stages.spe = -1; };
      weaken(); use(b, 'splash'); ok(foe.status && v.stages.def === -3 && mine.stages.atk === 4, 'nothing happens above half');
      foe.hp = Math.floor(foe.stats.hp / 2); weaken(); use(b, 'splash');
      ok(!foe.status && !v.confused && v.stages.def === 0 && v.stages.spa === 2 && mine.stages.atk === 0 && mine.stages.spe === -1, 'at half its HP: ' + JSON.stringify([foe.status, v.stages, mine.stages]));
      weaken(); use(b, 'splash'); ok(foe.status && v.stages.def === -3 && mine.stages.atk === 4, 'only once'); }
    return [...new Set(bad)].slice(0, 12);
  })())`));
  for (const x of bad) check(false, 'Tera Den: ' + x);
}
let itemCheck;
{
  const store = {}, el = () => ({ classList: { add() {}, remove() {} }, dataset: {}, style: {}, addEventListener() {}, querySelector: () => null, querySelectorAll: () => [], remove() {}, appendChild() {} });
  const hub = vm.createContext({ console, Math, Date, JSON, Set, Map, URLSearchParams, AbortController, setTimeout, clearTimeout,
    localStorage: { getItem: (k) => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: (k) => { delete store[k]; } },
    document: { addEventListener() {}, getElementById: el, querySelector: () => null, querySelectorAll: () => [], createElement: el, body: el(), documentElement: {} },
    addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), Image: function () {}, fetch: async () => { throw new TypeError('offline'); } });
  hub.window = hub;
  for (const [, f] of fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8').matchAll(/<script src="(js\/[^?"]+)/g)) {
    if (!/battle-ui|stage-art|stages|tera-sprite|\/fx\//.test(f)) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), hub, { filename: f });
  }
  itemCheck = vm.runInContext(`(async () => {
    const bad = [], is = (what, got, want) => { got = JSON.stringify(got); want = JSON.stringify(want); if (got !== want) bad.push(what + ': ' + got + ', not ' + want); };
    let said = '', window_ = null, answer = null; // the last message, the last window, and what the player taps in it
    render = () => { partyTab(); pcTab(); }; toast = (t) => { said = t; };
    modal = async (o) => { window_ = o; return answer; };
    pickPartyMember = async (title, filter, note, info) => { window_ = { title, ok: S.party.map(filter), info: info && S.party.map(info) }; return answer; };
    const all = () => { const n = {}; for (const [k, v] of [...Object.entries(S.bag), ...[...S.party, ...S.pc].filter((m) => m.item).map((m) => [m.item, 1])]) if (v) n[k] = (n[k] || 0) + v; return JSON.stringify(Object.entries(n).sort()); };
    const start = () => { S = newGameState(4); ui.screen = 'hub'; ui.pcSel = null; ui.pcHeld = false;
      S.party = [4, 25, 143].map((id) => createPokemon(id, 20)); S.pc = [1, 7, 94, 130].map((id) => createPokemon(id, 20));
      S.bag = { pokeball: 5, potion: 1, leftovers: 1, oranberry: 2, charizarditex: 1 }; saveGame(); };
    const held = () => S.party.map((m) => m.item), names = (html) => S.pc.filter((m, i) => html.includes('data-from="pc" data-idx="' + i + '"')).map((m) => m.id);
    const load = () => { S = readSave(localStorage.getItem(SAVE_KEY)); };

    // Give, from the Party page: only what can be held, and what it held goes back to the Bag.
    start(); let before = all();
    answer = 'leftovers'; await ACT.giveto({ idx: '1' });
    is('what can be given', window_.buttons.filter((b) => b.inBody).map((b) => b.value).sort(), ['charizarditex', 'leftovers', 'oranberry']);
    is('given', [held(), S.bag.leftovers, said], [[null, 'leftovers', null], 0, 'Pikachu is now holding the Leftovers.']);
    const shown = (q) => { ui.search.give = q; return [...giveBody().matchAll(/data-mi="(\\d+)"/g)].map((x) => window_.buttons[x[1]].value).sort(); };
    ui.search.give = 'x'; answer = null; await ACT.giveto({ idx: '0' });
    is('the search starts empty', ui.search.give, '');
    is('the search', [shown(''), shown('BERRY'), shown('char'), shown('potion')], [['charizarditex', 'oranberry'], ['oranberry'], ['charizarditex'], []]);
    answer = 'oranberry'; await ACT.giveto({ idx: '1' });
    is('given instead', [held(), S.bag.leftovers, S.bag.oranberry, window_.body.includes('will go back to your Bag')], [[null, 'oranberry', null], 1, 1, true]);
    answer = null; await ACT.giveto({ idx: '1' }); is('cancelled', held(), [null, 'oranberry', null]);
    answer = 'leftovers'; await ACT.giveto({ idx: '0' }); await ACT.giveto({ idx: '2' });
    is('the last one is given only once', [held(), S.bag.leftovers], [['leftovers', 'oranberry', null], 0]);
    answer = 2; await ACT.give({ item: 'charizarditex' }); is('Give from the Bag', held(), ['leftovers', 'oranberry', 'charizarditex']);
    // Move: trades when both hold something.
    answer = 1; await ACT.moveitem({ idx: '0' });
    is('traded', [held(), window_.ok, said], [['oranberry', 'leftovers', 'charizarditex'], [false, true, true], 'Charmander and Pikachu traded items.']);
    ACT.take({ idx: '1' }); answer = 1; await ACT.moveitem({ idx: '2' });
    is('moved', [held(), window_.info[1], said], [['oranberry', 'charizarditex', null], 'No item', 'Pikachu is now holding the Charizardite X.']);
    answer = null; await ACT.moveitem({ idx: '0' }); is('move cancelled', held(), ['oranberry', 'charizarditex', null]);
    is('nothing lost', all(), before); load(); is('after loading', [all(), held()], [before, ['oranberry', 'charizarditex', null]]);
    // The buttons on the cards.
    const card = (i) => ['take', 'giveto', 'moveitem'].filter((a) => monCard(S.party[i], i).includes('data-act="' + a + '"'));
    is('buttons', [card(0), card(2), ['take', 'giveto', 'moveitem'].some((a) => monCard(S.party[0], -1, true).includes('data-act="' + a + '"'))], [['take', 'giveto', 'moveitem'], ['giveto'], false]);
    const rest = S.party.splice(1); is('nobody to move it to', card(0), ['take', 'giveto']); S.party.push(...rest);
    start(); S.bag = { potion: 1, leftovers: 0 }; window_ = null; await ACT.giveto({ idx: '0' });
    is('nothing to give', [window_, said, held()], [null, 'You have no item in your Bag that a Pokémon can hold.', [null, null, null]]);

    // Use item on a Party card: only what works on that Pokémon now, and it gets it without another question.
    const usable = async (i) => { window_ = null; answer = null; await ACT.useon({ idx: String(i) }); return window_ && window_.buttons.filter((b) => b.inBody).map((b) => b.value).sort(); };
    const real = pickPartyMember; pickPartyMember = async () => { bad.push('asked which Pokémon'); return null; };
    start(); S.party[1].hp = 3; S.party[2].hp = 0; S.party[0].status = 'brn'; for (const m of S.party) m.nature = 'hardy'; // a Jolly one can't use a Jolly Mint
    S.bag = { pokeball: 3, potion: 2, fullheal: 1, revive: 1, thunderstone: 1, rarecandy: 0, hpup: 1, jollymint: 1, bottlecap: 1, oranberry: 1, leftovers: 1, teraorb: 1, tm036: 1, terashard: 1, fireterashard: 5, waterterashard: 4 };
    is('what can be used', [await usable(0), await usable(1), await usable(2)], [['fullheal', 'hpup', 'jollymint', 'terashard'], ['fireterashard', 'hpup', 'jollymint', 'potion', 'terashard', 'thunderstone'], ['fireterashard', 'hpup', 'jollymint', 'revive', 'terashard']]);
    answer = 'revive'; await ACT.useon({ idx: '2' }); is('revived', [S.party[2].hp > 0, S.bag.revive], [true, 0]);
    answer = 'potion'; await ACT.useon({ idx: '1' }); is('healed', [S.party[1].hp > 3, S.bag.potion], [true, 1]);
    answer = 'fireterashard'; await ACT.useon({ idx: '1' }); is('five shards', [S.party.map(teraTypeOf), S.bag.fireterashard, said], [['Fire', 'Fire', 'Normal'], 0, "Pikachu's Tera type is now Fire!"]);
    await ACT.useitem({ item: 'waterterashard', on: '1' }); is('four shards are not enough', [teraTypeOf(S.party[1]), S.bag.waterterashard], ['Fire', 4]);
    S.party[0].status = null; S.bag = { pokeball: 1, revive: 1, leftovers: 1 }; is('nothing to use', [await usable(0), said], [null, 'Nothing in your Bag can be used on Charmander right now.']);
    is('no button in the details', monCard(S.party[0], -1, true).includes('data-act="useon"'), false);
    pickPartyMember = real;
    // The Tera Den opens with the Tera Orb, and a won raid gives one shard.
    start(); const den = () => [denDetail().includes('locked-box'), denDetail().includes('data-act="den"')]; is('closed den', den(), [true, false]); S.bag.teraorb = 1; is('open den', den(), [false, true]);
    { let opts = null; startBattle = (o) => { opts = o; }; ui.denType = 'Ice'; S.party[0].level = 64; ACT.den(); const cash = S.money;
      is('the raid', [opts.enemy.length, opts.enemy[0].level, opts.trainer.gimmick.tera, opts.noXp, opts.noLoss, opts.trainer.reward], [1, 64, 'Ice', true, true, 0]);
      answer = null; await opts.onEnd('lose'); is('lost', S.bag.iceterashard, undefined); await opts.onEnd('win'); is('won', [S.bag.iceterashard, S.money - cash], [1, 0]); }

    // The PC: Take shows for a stored Pokémon that holds something, and the filter goes with the search and the type.
    start(); S.pc[1].item = 'leftovers'; S.pc[3].item = 'oranberry'; S.party[0].item = 'lifeorb'; before = all();
    const take = () => pcTab().includes('data-act="take"');
    is('nobody picked', take(), false);
    ACT.pcpick({ from: 'party', idx: '0' }); is('one of the party picked', take(), false); ACT.pcpick({ from: 'party', idx: '0' });
    ACT.pcpick({ from: 'pc', idx: '0' }); is('one with nothing picked', take(), false); ACT.pcpick({ from: 'pc', idx: '0' });
    is('filter off', names(pcTab()), [1, 7, 94, 130]);
    ACT.pcheld(); is('filter on', [names(pcTab()), pcTab().includes('aria-pressed="true">Holding an item')], [[7, 130], true]);
    ui.pcType = 'Flying'; is('with a type', names(pcTab()), [130]); ui.pcType = '';
    ui.search.pc = 'squir'; is('with a search', names(pcTab()), [7]); ui.search.pc = '';
    ui.pcSort = 'dex'; is('with an order', names(pcTab()), [7, 130]); ui.pcSort = 'box';
    ACT.pcpick({ from: 'pc', idx: '1' }); is('one with an item picked', take(), true);
    ACT.take({ from: 'pc', idx: '1' });
    is('taken', [S.pc[1].item, S.pc[3].item, S.party[0].item, S.bag.leftovers, ui.pcSel, said, names(pcTab())], [null, 'oranberry', 'lifeorb', 2, null, 'Took the Leftovers from Squirtle.', [130]]);
    ACT.take({ from: 'pc', idx: '1' }); is('taken once', [S.bag.leftovers, all()], [2, before]);
    load(); is('after loading the PC', all(), before);
    ACT.pcheld(); is('filter off again', names(pcTab()), [1, 7, 94, 130]);

    // Releasing: asks first, the item goes to the Bag, the Pokédex keeps it, and never the last healthy one or a legendary.
    const who = () => [S.party.map((m) => m.id), S.pc.map((m) => m.id)], pick = (from, idx) => ACT.pcpick({ from, idx: String(idx) });
    start(); S.pc[1].item = 'leftovers'; markCaught(7); before = all();
    is('no Release without a pick', pcTab().includes('data-act="release"'), false);
    pick('pc', 1); is('Release with a pick', pcTab().includes('data-act="release" >'), true);
    answer = false; await ACT.release(); is('kept', [who(), !!ui.pcSel], [[[4, 25, 143], [1, 7, 94, 130]], true]);
    answer = null; await ACT.release(); is('window closed', who(), [[4, 25, 143], [1, 7, 94, 130]]);
    is('the window', [window_.title, window_.body.includes('Leftovers'), window_.buttons[0].value], ['Release Squirtle?', true, false]);
    answer = true; await ACT.release();
    is('released', [who(), all(), S.dex.caught[7], ui.pcSel, said], [[[4, 25, 143], [1, 94, 130]], before, 1, null, 'Squirtle was released. Bye-bye, Squirtle!']);
    load(); is('after loading a release', [who(), all()], [[[4, 25, 143], [1, 94, 130]], before]);
    await ACT.release(); is('nothing picked', who(), [[4, 25, 143], [1, 94, 130]]);
    pick('party', 0); await ACT.release(); is('one of the party', who(), [[25, 143], [1, 94, 130]]);
    S.party[0].hp = 0; window_ = null; pick('party', 1); await ACT.release();
    is('the last healthy one', [who(), window_, said], [[[25, 143], [1, 94, 130]], null, 'You need at least one healthy Pokémon in your party.']); pick('party', 1);
    pick('party', 0); await ACT.release(); is('a fainted one', who(), [[143], [1, 94, 130]]);
    S.pc.push(createPokemon(150, 70)); pick('pc', 3); await ACT.release();
    is('a legendary', [who(), window_.title, said.startsWith('Legendary'), pcTab().includes('data-act="release" aria-disabled')], [[[143], [1, 94, 130, 150]], 'Release Pikachu?', true, true]); pick('pc', 3);
    // Several at once, also with a filter on.
    start(); S.pc[0].item = 'leftovers'; S.pc[3].item = 'oranberry'; S.pc.push(createPokemon(150, 70)); before = all();
    ACT.freemode(); await ACT.freepicked(); pick('party', 0); pick('pc', 4); pick('pc', -1);
    is('nothing marked', [ui.pcFree, who()], [[], [[4, 25, 143], [1, 7, 94, 130, 150]]]);
    pick('pc', 0); pick('pc', 1); pick('pc', 1); ui.pcType = 'Flying'; pick('pc', 3); ui.pcType = '';
    is('marked', [ui.pcFree.map((m) => m.id), pcTab().includes('Release (2)')], [[1, 130], true]);
    answer = false; await ACT.freepicked(); is('still marked', [ui.pcFree.length, who()[1]], [2, [1, 7, 94, 130, 150]]);
    answer = true; await ACT.freepicked();
    is('several released', [who(), all(), ui.pcFree, said], [[[4, 25, 143], [7, 94, 150]], before, null, '2 Pokémon were released. Bye-bye!']);
    load(); is('after loading several', [who(), all()], [[[4, 25, 143], [7, 94, 150]], before]);
    ACT.freemode(); pick('pc', 0); ACT.freemode(); is('cancelled', [ui.pcFree, who()[1]], [null, [7, 94, 150]]);
    ACT.freemode(); pick('pc', 0); ACT.tab({ tab: 'bag' }); is('another tab', ui.pcFree, null); ui.tab = 'pc';

    // Anything in any order.
    for (let n = 0; n < 40; n++) {
      start(); before = all(); const p = () => String(RNG.int(0, S.party.length - 1));
      for (let i = 0; i < 60; i++) {
        answer = RNG.chance(15) ? null : RNG.pick(['leftovers', 'oranberry', 'charizarditex']);
        const what = RNG.pick(['giveto', 'give', 'moveitem', 'take', 'takepc', 'swap', 'deposit', 'load', 'release']);
        if (what === 'giveto') await ACT.giveto({ idx: p() });
        else if (what === 'take') ACT.take({ idx: p() });
        else if (what === 'takepc') { if (S.pc.length) ACT.take({ from: 'pc', idx: String(RNG.int(0, S.pc.length - 1)) }); }
        else if (what === 'deposit') ACT.deposit({ idx: p() });
        else if (what === 'load') load();
        else if (what === 'release') { const pc = S.pc.length && RNG.chance(50); if (!ui.pcSel) pick(pc ? 'pc' : 'party', RNG.int(0, S[pc ? 'pc' : 'party'].length - 1)); answer = RNG.chance(50); await ACT.release(); ui.pcSel = null; if (!S.party.some((m) => m.hp > 0)) { bad.push('no healthy Pokemon left'); break; } }
        else if (what === 'swap') { if (S.pc.length) { ACT.pcpick({ from: 'pc', idx: String(RNG.int(0, S.pc.length - 1)) }); ACT.pcpick({ from: 'party', idx: S.party.length < 6 && RNG.chance(50) ? '-1' : p() }); } }
        else { const id = answer, from = p(), others = S.party.map((m, k) => k).filter((k) => what === 'give' || k !== +from); answer = others.length && id ? RNG.pick(others) : null; if (what === 'give') await ACT.give({ item: id }); else await ACT.moveitem({ idx: from }); }
        if (all() !== before) { is(what + ' in any order', all(), before); break; }
        if (Object.values(S.bag).some((v) => !(v >= 0))) { bad.push('a count below 0 after ' + what); break; }
      }
    }
    return JSON.stringify([...new Set(bad)].slice(0, 12));
  })()`, hub);
}
// Selling: half the price, all of it for treasure, and nothing the player can't get back.
{
  const bad = JSON.parse(run(`JSON.stringify((() => {
    const bad = [], ok = (v, what) => { if (!v) bad.push(what); };
    for (const [id, it] of Object.entries(ITEMS)) {
      const p = sellPrice(id), never = ['key', 'mega', 'zcrystal', 'tm'].includes(it.kind) || !it.price;
      ok(Number.isInteger(p) && p >= 0 && (never ? p === 0 : p > 0), id + ' sells for ' + p);
      ok(it.kind === 'treasure' || p * 2 <= (it.price || 0), id + ' sells for more than half');
    }
    ok(sellPrice('potion') === 150 && sellPrice('nugget') === 5000 && sellPrice('bignugget') === 20000, 'prices');
    ok(!sellPrice('parkball') && !sellPrice('masterball') && !sellPrice('expshare'), 'what stays');
    for (const region of Object.keys(REGIONS)) for (const id of ['parkball', 'nugget', 'bignugget', 'everstone']) ok(!shopOrder(REGIONS[region].starters[0], region).includes(id), id + ' is in the Mart of ' + region);
    return bad.slice(0, 10);
  })())`));
  for (const x of bad) check(false, 'Selling: ' + x);
}
// What the foe is weak to, resists and isn't affected by, and who the events say is confused.
{
  const bad = JSON.parse(run(`JSON.stringify((() => {
    const bad = [], is = (what, got, want) => { got = JSON.stringify(got); want = JSON.stringify(want); if (got !== want) bad.push(what + ': ' + got + ', not ' + want); };
    const mk = (id, moves, o = {}) => { const m = createPokemon(id, 50, { ability: o.ab ? abilitySlotFor(id, o.ab) : 0 }); m.moves = moves.map((x) => ({ id: x, pp: 20 })); m.item = o.item || null; if (o.tera) m._tera = o.tera; return m; };
    const fight = (me, foe) => new Battle({ kind: 'trainer', playerParty: [me], enemyParty: [foe], trainer: { title: 'T' }, bag: {}, keys: {} });
    const weak = (foe, me = mk(143, ['splash'])) => fight(me, foe).matchups('e').weak;
    is('Gyarados', weak(mk(130, ['splash'])), [['Electric', 4], ['Rock', 2]]);
    is('Pikachu', weak(mk(25, ['splash'])), [['Ground', 2]]);
    is('Pikachu as a Water Tera type', weak(mk(25, ['splash'], { tera: 'Water' })), [['Electric', 2], ['Grass', 2]]);
    const all = (foe, me = mk(143, ['splash'])) => fight(me, foe).matchups('e');
    is('Magneton', all(mk(82, ['splash'])).resist.slice(0, 2).map((x) => x[1]), [0.25, 0.25]);
    is('Magneton and Poison', all(mk(82, ['splash'])).none, [['Poison', 0]]);
    is('Gengar', all(mk(94, ['splash'])).none.map((x) => x[0]).sort(), ['Fighting', 'Normal']);
    is('Gengar against Scrappy', all(mk(94, ['splash']), mk(115, ['splash'], { ab: 'scrappy' })).none, []);
    for (let id = 1; id < POKEMON.length; id++) {
      const one = mk(id, ['splash']), got = all(one), want = TYPES.map((t) => [t, typeEffectiveness(t, speciesTypes(one))]), text = (l) => l.map(([t, n]) => t + n).sort();
      is(POKEMON[id].name + ' weak', text(got.weak), text(want.filter((x) => x[1] > 1)));
      is(POKEMON[id].name + ' resists', text(got.resist), text(want.filter((x) => x[1] > 0 && x[1] < 1)));
      is(POKEMON[id].name + ' no effect', text(got.none), text(want.filter((x) => x[1] === 0)));
    }
    const b = fight(mk(143, ['splash']), mk(93, ['splash'], { ab: 'levitate' })), ground = () => b.matchups('e').weak.some(([t]) => t === 'Ground'), vols = JSON.stringify([b.sides.p.vol, b.sides.e.vol]);
    is('Ground before Levitate is seen', ground(), true);
    is('the sides stay as they were', JSON.stringify([b.sides.p.vol, b.sides.e.vol]), vols);
    b.showAbility('e'); is('Ground once Levitate is seen', [ground(), b.matchups('e').none.some(([t]) => t === 'Ground')], [false, true]);
    // Your own side: the foe's Scrappy and Mold Breaker count once seen, your ability always does, and a benched one as it would come in.
    const mine = (me, foe = mk(143, ['splash'])) => { const f = fight(me, foe); return { f, m: f.matchups('p') }; };
    is('your Gyarados', mine(mk(130, ['splash'])).m.weak, [['Electric', 4], ['Rock', 2]]);
    is('your Levitate', mine(mk(93, ['splash'], { ab: 'levitate' })).m.none.some(([t]) => t === 'Ground'), true);
    is('your Pikachu as a Water Tera type', mine(mk(25, ['splash'], { tera: 'Water' })).m.weak, [['Electric', 2], ['Grass', 2]]);
    const scr = mine(mk(94, ['splash']), mk(115, ['splash'], { ab: 'scrappy' })), fighting = () => scr.f.matchups('p').none.some(([t]) => t === 'Fighting');
    is('Fighting before Scrappy is seen', fighting(), true); scr.f.showAbility('e'); is('Fighting once Scrappy is seen', fighting(), false);
    const two = new Battle({ kind: 'trainer', playerParty: [mk(93, ['splash'], { ab: 'levitate' }), mk(130, ['splash'])], enemyParty: [mk(143, ['splash'])], trainer: { title: 'T' }, bag: {}, keys: {} });
    two.sides.p.vol.magnetRise = 5; two.sides.p.vol.types = ['Fire'];
    const before = JSON.stringify([two.sides.p.vol, two.sides.e.vol, two.sides.p.active]);
    is('a benched Gyarados', two.matchups('p', 1).weak, [['Electric', 4], ['Rock', 2]]);
    is('the battle stays as it was', JSON.stringify([two.sides.p.vol, two.sides.e.vol, two.sides.p.active]), before);
    // Confusion: the last event of every turn that tells it agrees with the battle.
    let seen = 0, over = 0;
    for (let n = 0; n < 40; n++) {
      const c = fight(mk(143, n % 2 ? ['confuseray'] : ['splash', 'outrage']), mk(143, n % 2 ? ['splash'] : ['confuseray']));
      c.start(); const shown = { p: false, e: false };
      for (let t = 0; t < 12 && c.state !== 'over'; t++) {
        c.events.length = 0; // turn() may give its own list
        const evs = c.turn(c.forcedAction('p') || { type: 'move', idx: 0 }) || c.events;
        for (const e of evs) { if (e.t === 'refresh') for (const s of ['p', 'e']) { if (shown[s] && !e.confused[s]) over++; shown[s] = e.confused[s]; } if (e.t === 'send') shown[e.side] = e.confused; }
        for (const s of ['p', 'e']) { if (shown[s]) seen++; if (c.active(s).hp > 0 && shown[s] !== !!c.sides[s].vol.confused) bad.push('confusion of ' + s + ' in turn ' + t + ' of battle ' + n); }
      }
    }
    if (!seen || !over) bad.push('confusion seen ' + seen + ' times, over ' + over + ' times');
    return bad.slice(0, 10);
  })())`));
  for (const x of bad) check(false, 'foe window: ' + x);
}
// The effectiveness on the move buttons: types, special rules, the gimmick you picked, and the foe's ability only once it has shown.
{
  const bad = JSON.parse(run(`JSON.stringify((() => {
    const bad = [], is = (what, got, want) => { if (got !== want) bad.push(what + ': ' + got + ', not ' + want); };
    const mk = (id, moves, o = {}) => { const m = createPokemon(id, o.level || 50, { ability: o.ab ? abilitySlotFor(id, o.ab) : 0 }); m.moves = moves.map((x) => ({ id: x, pp: 5 })); m.item = o.item || null; if (o.tera) m.teraType = o.tera; return m; };
    const fight = (me, foe) => new Battle({ kind: 'trainer', playerParty: [me], enemyParty: [foe], trainer: { title: 'T' }, bag: {}, keys: { mega: true, z: true, dmax: true, tera: true } });
    const hint = (me, foe, g) => fight(me, foe).moveHint(0, g);
    const foe = (id, ab) => mk(id, ['splash'], { ab });
    is('Thunderbolt on Gyarados', hint(mk(25, ['thunderbolt']), foe(130)), 4);
    is('Thunderbolt on Venusaur', hint(mk(25, ['thunderbolt']), foe(3)), 0.5);
    is('Body Slam on Pikachu', hint(mk(143, ['bodyslam']), foe(25)), 1);
    is('Body Slam on Gengar', hint(mk(143, ['bodyslam']), foe(94)), 0);
    is('Freeze-Dry on Blastoise', hint(mk(131, ['freezedry']), foe(9)), 2);
    is('Seismic Toss on Snorlax', hint(mk(68, ['seismictoss']), foe(143)), 1);
    is('Seismic Toss on Gengar', hint(mk(68, ['seismictoss']), foe(94)), 0);
    is('Future Sight on Machamp', hint(mk(65, ['futuresight']), foe(68)), 2);
    is('Dream Eater on a foe that is awake', hint(mk(97, ['dreameater']), foe(68)), 0);
    is('Swords Dance', hint(mk(15, ['swordsdance']), foe(25)), null);
    is('Thunder Wave on Pikachu', hint(mk(26, ['thunderwave']), foe(25)), 0);
    is('Thunder Wave on Sandslash', hint(mk(26, ['thunderwave']), foe(28)), 0);
    is('Thunder Wave on Snorlax', hint(mk(26, ['thunderwave']), foe(143)), null);
    is('Sleep Powder on Venusaur', hint(mk(3, ['sleeppowder']), foe(3)), 0);
    is('Toxic on Muk', hint(mk(143, ['toxic']), foe(89)), 0);
    is('Leech Seed on Venusaur', hint(mk(3, ['leechseed']), foe(3)), 0);
    is('Horn Drill on a higher level', hint(mk(112, ['horndrill']), mk(143, ['splash'], { level: 60 })), 0);
    is('Mega Pinsir, Body Slam on Venusaur', hint(mk(127, ['bodyslam'], { item: 'pinsirite' }), foe(3), 'mega'), 2);
    is('Pinsir, Body Slam on Venusaur', hint(mk(127, ['bodyslam'], { item: 'pinsirite' }), foe(3)), 1);
    is('Mega Feraligatr with Dragonize, Body Slam on Dragonite', hint(mk(160, ['bodyslam'], { item: 'feraligite' }), foe(149), 'mega'), 2);
    is('Mega Meganium with Mega Sol, Weather Ball on Scizor', hint(mk(154, ['weatherball'], { item: 'meganiumite' }), foe(212), 'mega'), 4);
    const tb = mk(143, ['terablast']), was = JSON.stringify(tb), fire = teraTypeOf(tb);
    is('Tera Blast', hint(tb, foe(94), 'tera'), typeEffectiveness(fire, POKEMON[94].types));
    is('Tera Blast leaves the Pokémon as it was', JSON.stringify(tb), was);
    const b = fight(mk(28, ['earthquake']), foe(93, 'levitate')), vols = JSON.stringify([b.sides.p.vol, b.sides.e.vol]);
    is('Levitate not seen yet', b.moveHint(0), 2);
    is('the sides stay as they were', JSON.stringify([b.sides.p.vol, b.sides.e.vol]), vols);
    b.turn({ type: 'move', idx: 0 });
    is('Levitate seen', b.moveHint(0), 0);
    const g = fight(mk(130, ['earthquake'], { item: 'gyaradosite' }), foe(93, 'levitate'));
    g.showAbility('e');
    is('Levitate seen, Gyarados', g.moveHint(0), 0);
    is('Levitate seen, Mega Gyarados with Mold Breaker', g.moveHint(0, 'mega'), 2);
    return bad;
  })())`));
  for (const x of bad) check(false, 'move menu: ' + x);
}
// Double battles (battle-double.js): who is out, who a move hits, moves and abilities with a partner, empty spots, catching, and how
// trainers choose for a pair.
{
  const bad = JSON.parse(run(`(() => JSON.stringify(withRng(seededRng('doubles'), () => {
    const bad = [], is = (what, got, want) => { if (JSON.stringify(got) !== JSON.stringify(want)) bad.push(what + ': ' + JSON.stringify(got) + ', not ' + JSON.stringify(want)); };
    const near = (what, got, want, by = 0.03) => { if (!(Math.abs(got / want - 1) <= by)) bad.push(what + ': ' + got + ', not about ' + want); };
    const mk = (id, moves, o = {}) => { const m = createPokemon(id, o.level || 50); Object.assign(m, { ivs: Object.fromEntries(STAT_KEYS.map((k) => [k, 15])), nature: 'hardy', gender: null, item: o.item || null, gmax: !!o.gmax, moves: moves.map((x) => ({ id: x, pp: MOVES[x].pp })) }); m.stats = calcStats(m); m.hp = m.stats.hp; return m; };
    const idle = () => mk(143, ['splash']);
    // acts: what the foes do. ab: abilities by spot; everyone else has one that does nothing here.
    const fight = (mine, foes, { ab = {}, acts = {}, ...o } = {}) => {
      const b = new Battle({ kind: 'trainer', playerParty: mine, enemyParty: foes, trainer: { title: 'T', ...o.trainer }, bag: { potion: 5, revive: 5, pokeball: 5 }, keys: { mega: 1, z: 1, dmax: 1, tera: 1 }, double: true, ...o.battle });
      for (const s of b.spots) b.sides[s].vol.ability = ab[s] || 'pickup';
      b.chooseEnemyActions = () => Object.fromEntries(['e', 'e2'].filter((s) => b.up(s)).map((s) => [s, { type: 'move', idx: 0, ...acts[s] }]));
      return b;
    };
    const mv = (idx = 0, target = null, gimmick = null) => ({ type: 'move', idx, target, gimmick });
    const go = (b, p, p2) => withRng(() => 0.5, () => b.turn({ p: p || mv(), p2: p2 || mv() }));
    const lost = (b, s) => b.active(s).stats.hp - b.active(s).hp, said = (b) => b.events.filter((e) => e.t === 'msg').map((e) => e.text).join(' / ');
    const four = (b) => ['p', 'p2', 'e', 'e2'].map((s) => lost(b, s) > 0 ? 1 : 0).join('');

    // Who is out, and when it stays a single battle.
    const down = (m) => { m.hp = 0; return m; };
    is('one healthy Pokémon', fight([idle(), down(idle())], [idle(), idle()]).double, false);
    is('a foe alone', fight([idle(), idle()], [idle()]).double, false);
    { const b = fight([down(idle()), idle(), idle()], [idle(), idle()]); is('who starts', [b.double, b.sides.p.active, b.sides.p2.active, b.sides.e.active, b.sides.e2.active], [true, 1, 2, 0, 1]); }
    { const b = new Battle({ kind: 'trainer', playerParty: [idle(), idle()], enemyParty: [idle(), idle()], trainer: { title: 'T' }, bag: {}, keys: {} }); is('single unless asked for', [b.double, b.spots, Object.keys(b.sides)], [false, ['p', 'e'], ['p', 'e']]); }

    // Spread moves: whom they hit, 75% each, all of it with one target left.
    is('Rock Slide', four((() => { const b = fight([mk(143, ['rockslide']), idle()], [idle(), idle()]); go(b); return b; })()), '0011');
    is('Earthquake', four((() => { const b = fight([mk(143, ['earthquake']), idle()], [idle(), idle()]); go(b); return b; })()), '0111');
    is('Tackle at the second foe', four((() => { const b = fight([mk(143, ['tackle']), idle()], [idle(), idle()]); go(b, mv(0, 'e2')); return b; })()), '0001');
    is('Tackle at the partner', four((() => { const b = fight([mk(143, ['tackle']), idle()], [idle(), idle()]); go(b, mv(0, 'p2')); return b; })()), '0100');
    { const hit = (foes) => { const b = fight([mk(143, ['rockslide']), idle()], [idle(), idle()]); if (foes < 2) { b.sides.e2.active = -1; } go(b); return lost(b, 'e'); }; near('spread damage', hit(2) / hit(1), 0.75); }
    { const b = fight([mk(143, ['explosion']), idle()], [idle(), idle()]); go(b); is('Explosion', [b.active('p').hp, lost(b, 'p2') > 0, lost(b, 'e') > 0, lost(b, 'e2') > 0], [0, true, true, true]); }
    { const b = fight([mk(143, ['growl']), idle()], [idle(), idle()]); go(b); is('Growl', ['p2', 'e', 'e2'].map((s) => b.sides[s].vol.stages.atk), [0, -1, -1]); }
    { const b = fight([mk(143, ['rockslide'], { item: 'lifeorb' }), idle()], [idle(), idle()]); go(b); is('Life Orb once for a spread move', lost(b, 'p'), Math.floor(b.active('p').stats.hp / 10)); }
    { const b = fight([mk(65, ['expandingforce']), idle()], [idle(), idle()]); b.setTerrain('psychic'); go(b); is('Expanding Force on Psychic Terrain', four(b), '0011'); }
    { const b = fight([mk(143, ['rockslide']), idle()], [mk(143, ['protect']), idle()]); go(b); is('Protect covers one', four(b), '0001'); is('what the picture shows', b.events.find((e) => e.t === 'attack' && e.move === 'rockslide').results, { e: 'blocked', e2: 'hit' }); }
    { const b = fight([mk(143, ['rockslide']), idle()], [mk(143, ['wideguard']), idle()]); go(b); is('Wide Guard covers both', four(b), '0000'); }
    { const plain = fight([mk(143, ['tackle']), idle()], [idle(), idle()]); go(plain); const b = fight([mk(143, ['tackle']), idle()], [idle(), idle()]); b.sides.e2.cond.reflect = 5; go(b); near('Reflect takes a third off', lost(b, 'e') / lost(plain, 'e'), 2 / 3); }

    // Targets that change.
    { const weak = idle(); weak.hp = 1; const b = fight([mk(135, ['tackle']), mk(143, ['tackle'])], [weak, idle()]); go(b, mv(0, 'e'), mv(0, 'e')); is('goes on to the other foe', [b.active('e').hp, lost(b, 'e2') > 0], [0, true]); }
    { const b = fight([mk(143, ['tackle']), mk(143, ['rockslide'])], [mk(143, ['followme']), idle()]); go(b, mv(0, 'e2'), mv()); const both = lost(b, 'e2'); const c = fight([mk(143, ['tackle']), idle()], [mk(143, ['followme']), idle()]); go(c, mv(0, 'e2')); is('Follow Me', [four(c), both > 0], ['0010', true]); }
    { const b = fight([mk(143, ['tackle']), idle()], [mk(143, ['followme']), idle()], { ab: { p: 'stalwart' } }); go(b, mv(0, 'e2')); is('Stalwart and Follow Me', four(b), '0001'); }
    { const run = (id) => { const b = fight([mk(id, ['tackle']), idle()], [mk(143, ['ragepowder']), idle()]); go(b, mv(0, 'e2')); return four(b); }; is('Rage Powder, and Grass types', [run(143), run(3)], ['0010', '0001']); }
    { const b = fight([mk(143, ['thunderbolt']), idle()], [idle(), idle()], { ab: { e2: 'lightningrod' } }); go(b, mv(0, 'e')); is('Lightning Rod draws it in', [four(b), b.sides.e2.vol.stages.spa], ['0000', 1]); }
    { const b = fight([mk(143, ['thunderbolt']), idle()], [idle(), idle()], { ab: { p2: 'lightningrod' } }); go(b, mv(0, 'e')); is("a partner's Lightning Rod too", [four(b), b.sides.p2.vol.stages.spa], ['0000', 1]); }
    { const b = fight([mk(143, ['counter']), idle()], [idle(), mk(143, ['tackle'])], { acts: { e2: { target: 'p' } } }); go(b, mv(0, 'e')); is('Counter hits whoever hit', [lost(b, 'e'), lost(b, 'e2')], [0, 2 * lost(b, 'p')]); }
    { const b = fight([mk(143, ['fly']), idle()], [idle(), idle()]); go(b, mv(0, 'e2')); go(b); is('Fly keeps its target', four(b), '0001'); }
    { const b = fight([mk(143, ['tackle']), idle()], [idle(), idle()], { ab: { e: 'pressure' } }); go(b, mv(0, 'e')); const one = MOVES.tackle.pp - b.active('p').moves[0].pp; go(b, mv(0, 'e2')); is('Pressure counts for its own holder', [one, MOVES.tackle.pp - b.active('p').moves[0].pp], [2, 3]); }

    // Moves with a partner.
    { const dmg = (m) => { const b = fight([mk(143, ['tackle']), mk(143, [m])], [idle(), idle()]); go(b); return lost(b, 'e'); }; near('Helping Hand', dmg('helpinghand') / dmg('splash'), 1.5, 0.05); }
    { const b = fight([mk(143, ['tackle']), mk(143, ['afteryou'])], [mk(135, ['tackle']), idle()], { acts: { e: { target: 'p' } } }); b.active('p2').stats.spe = 999; go(b, mv(), mv(0, 'p')); is('After You', b.events.filter((e) => e.t === 'attack').map((e) => e.side), ['p2', 'p', 'e', 'e2']); }
    { const b = fight([mk(143, ['quash']), idle()], [mk(135, ['splash']), idle()]); b.active('p').stats.spe = 999; go(b, mv(0, 'e')); is('Quash', b.events.filter((e) => e.t === 'attack').pop().side, 'e'); }
    { const b = fight([mk(143, ['allyswitch']), mk(94, ['splash'])], [mk(143, ['bodyslam']), idle()], { acts: { e: { target: 'p' } } }), [a, c] = b.sides.p.party; go(b); is('Ally Switch', [b.active('p') === c, b.active('p2') === a, a.hp === a.stats.hp, c.hp === c.stats.hp, b.events.some((e) => e.t === 'swap')], [true, true, true, true, true]); is('Ally Switch, the text', said(b).includes('Snorlax and Gengar switched places!'), true); }
    { const b = fight([mk(143, ['coaching']), idle()], [idle(), idle()]); go(b); is('Coaching', [b.sides.p.vol.stages.atk, b.sides.p2.vol.stages.atk, b.sides.p2.vol.stages.def], [0, 1, 1]); }
    { const b = fight([mk(143, ['howl']), idle()], [idle(), idle()]); go(b); is('Howl', ['p', 'p2', 'e'].map((s) => b.sides[s].vol.stages.atk), [1, 1, 0]); }
    { const b = fight([mk(143, ['dragoncheer']), mk(149, ['splash'])], [idle(), idle()]); go(b); is('Dragon Cheer', b.sides.p2.vol.cheer, 2); }
    { const b = fight([mk(181, ['magneticflux']), mk(181, ['splash'])], [idle(), idle()], { ab: { p2: 'plus' } }); go(b); is('Magnetic Flux', [b.sides.p.vol.stages.def, b.sides.p2.vol.stages.def], [0, 1]); }
    for (const [m, share] of [['healpulse', 0.5], ['pollenpuff', 0.5], ['lifedew', 0.25]]) { const pal = idle(); pal.hp = 50; const b = fight([mk(113, [m]), pal], [idle(), idle()]); go(b, mv(0, 'p2')); is(m + ' on the partner', pal.hp, 50 + Math.floor(pal.stats.hp * share)); }
    for (const id of ['helpinghand', 'coaching', 'dragoncheer', 'followme', 'ragepowder', 'afteryou', 'allyswitch', 'magneticflux', 'quash']) {
      const s = new Battle({ kind: 'trainer', playerParty: [mk(143, [id])], enemyParty: [idle()], trainer: { title: 'T' }, bag: {}, keys: {} }); withRng(() => 0.5, () => s.turn(mv())); if (!said(s).includes('But it failed!')) bad.push(id + ' should fail in a single battle');
      const b = fight([mk(143, [id]), idle()], [idle(), idle()]); b.sides.p2.active = -1; go(b); if (!['followme', 'ragepowder', 'quash', 'afteryou'].includes(id) && !said(b).includes('But it failed!')) bad.push(id + ' should fail without a partner');
    }

    // Abilities.
    { const b = fight([mk(143, ['earthquake']), idle()], [idle(), idle()], { ab: { p2: 'telepathy' } }); go(b); is('Telepathy', four(b), '0011'); }
    { const dmg = (a) => { const b = fight([mk(143, ['tackle']), idle()], [idle(), idle()], { ab: { e2: a } }); go(b); return lost(b, 'e'); }; near('Friend Guard', dmg('friendguard') / dmg('pickup'), 0.75); }
    { const dmg = (a) => { const b = fight([mk(143, ['swift']), idle()], [idle(), idle()], { ab: { p: 'plus', p2: a } }); go(b); return lost(b, 'e'); }; near('Plus', dmg('plus') / dmg('pickup'), 1.5, 0.05); }
    { const b = fight([idle(), idle()], [idle(), idle()], { ab: { p: 'healer' } }); b.active('p2').status = 'par'; withRng(() => 0.1, () => b.turn({ p: mv(), p2: mv() })); is('Healer', b.active('p2').status, null); }
    { const b = fight([idle(), idle()], [idle(), idle()], { ab: { p: 'intimidate' } }); b.start(); is('Intimidate', ['p2', 'e', 'e2'].map((s) => b.sides[s].vol.stages.atk), [0, -1, -1]); }

    // Effects that belong to a spot, and the Pokémon that caused them.
    { const b = fight([mk(3, ['leechseed']), idle()], [idle(), idle()]); b.active('p').hp = 50; b.active('p2').hp = 50; go(b, mv(0, 'e2')); is('Leech Seed heals who sowed it', [b.active('p').hp > 50, b.active('p2').hp, lost(b, 'e'), lost(b, 'e2') > 0], [true, 50, 0, true]); }
    { const b = fight([mk(65, ['futuresight', 'splash']), idle()], [idle(), idle()]); go(b, mv(0, 'e2')); go(b, mv(1)); go(b, mv(1)); is('Future Sight', four(b), '0001'); }
    { const b = fight([mk(113, ['wish', 'splash']), idle()], [idle(), idle()]); b.active('p').hp = 10; b.active('p2').hp = 10; go(b); go(b, mv(1)); is('Wish', [b.active('p').hp > 10, b.active('p2').hp], [true, 10]); }
    { const b = fight([mk(143, ['block']), idle(), idle()], [idle(), idle()]); go(b, mv(0, 'e')); const held = [b.trapped('e'), b.trapped('e2')]; go(b, mv(), { type: 'switch', idx: 2 }); held.push(b.trapped('e')); go(b, { type: 'switch', idx: 1 }); held.push(b.trapped('e')); is('Block ends with who used it', held, [true, false, true, false]); }
    { const b = fight([mk(143, ['reflect']), idle()], [idle(), idle()]); for (let i = 0; i < 4; i++) go(b, i ? mv(0) : mv()); is('screens count down once a turn', b.sides.p2.cond.reflect, 1); }

    // One gimmick for each side, and Max Moves work on everyone of a team.
    { const b = fight([mk(143, ['tackle']), mk(143, ['tackle'])], [idle(), idle()]); go(b, mv(0, 'e', 'dmax'), mv(0, 'e2', 'dmax')); is('one gimmick', [!!b.active('p')._dmax, !!b.active('p2')._dmax], [true, false]); is('Max Strike slows both', ['e', 'e2'].map((s) => b.sides[s].vol.stages.spe), [-1, -1]); }
    { const b = fight([mk(68, ['brickbreak']), idle()], [idle(), idle()]); go(b, mv(0, 'e', 'dmax')); is('Max Knuckle strengthens both', ['p', 'p2'].map((s) => b.sides[s].vol.stages.atk), [1, 1]); }

    // Fainting: replacements one at a time, then fighting on alone, and coming back with a Revive.
    { const a = idle(), c = idle(), d = idle(), b = fight([a, c, d], [mk(143, ['earthquake']), mk(41, ['splash'])]); a.hp = c.hp = 1; go(b);
      is('both fainted', [b.state, b.choosing, b.benched('p')], ['forceSwitch', 'p', [2]]);
      b.turn({ type: 'switch', idx: 2 }); is('one is left', [b.state, b.active('p') === d, b.up('p2'), b.sides.p2.active], ['choose', true, false, -1]);
      go(b); is('it fights on alone', [b.state, lost(b, 'p') > 0], ['choose', true]);
      withRng(() => 0.5, () => b.turn({ p: { type: 'item', item: 'revive', target: 0 } })); is('a revived Pokémon can come in', [b.state, b.choosing, b.benched('p')], ['forceSwitch', 'p2', [0]]);
      b.turn({ type: 'switch', idx: 0 }); is('two again', [b.state, b.active('p2') === a], ['choose', true]); }
    { const x = idle(), y = idle(), z = idle(), b = fight([mk(143, ['rockslide']), idle()], [x, y, z], { battle: { easy: true } }); x.hp = y.hp = 1; go(b); is('the trainer fills one spot, without an offer in easy mode', [b.state, [b.sides.e.active, b.sides.e2.active].sort()], ['choose', [-1, 2]]); }
    { const x = idle(), y = idle(), b = fight([mk(143, ['rockslide']), idle()], [x, y]); x.hp = y.hp = 1; go(b); is('winning', [b.state, b.result], ['over', 'win']); }
    { const e = [idle(), idle()], me = [mk(143, ['tackle'], { level: 20 }), mk(143, ['splash'], { level: 20 })], b = fight(me, e); e[0].hp = 1; const xp = me.map((m) => m.xp); go(b); is('XP for both', me.map((m, i) => m.xp > xp[i]), [true, true]); is('and as much', me[0].xp - xp[0], me[1].xp - xp[1]); }
    { const b = fight([mk(143, ['uturn']), idle(), idle()], [idle(), idle()]); go(b); is('U-turn', [b.state, b.choosing, b.benched('p')], ['pivot', 'p', [2]]); b.turn({ type: 'switch', idx: 2 }); is('after U-turn', [b.state, b.sides.p.active, b.sides.p2.active], ['choose', 2, 1]); }
    { const b = fight([idle(), mk(143, ['uturn']), idle()], [idle(), idle()]); go(b); is('U-turn from the second spot', [b.state, b.choosing], ['pivot', 'p2']); }

    // Wild pairs: no Poké Balls while both are there.
    { const w = [idle(), idle()], b = fight([mk(143, ['tackle']), idle()], w, { battle: { kind: 'wild', trainer: null } }); go(b, { type: 'ball', item: 'pokeball' }); is('two wild Pokémon', [b.bag.pokeball, b.canThrow(), said(b).includes('impossible to aim')], [5, false, true]); w[0].hp = 1; go(b, mv(0, 'e')); go(b, { type: 'ball', item: 'pokeball' }); is('one left', [b.bag.pokeball, b.events.some((e) => e.t === 'catch' && e.side === 'e2') || b.result === 'caught'], [4, true]); }
    { const b = fight([mk(135, ['tackle']), idle()], [idle(), idle()], { battle: { kind: 'wild', trainer: null } }); b.active('p').stats.spe = 999; b.turn({ type: 'run' }); is('running away', [b.state, b.result], ['over', 'run']); }

    // The target menu.
    { const b = fight([mk(143, ['tackle', 'rockslide', 'splash', 'acupressure']), idle()], [idle(), idle()]); is('who you can choose', b.active('p').moves.map((m) => b.targetChoices('p', MOVES[m.id])), [['e', 'e2', 'p2'], [], [], ['p', 'p2']]); is('a Max Move has one target, a foe', b.targetChoices('p', b.moveFor('p', 1, 'dmax')), ['e', 'e2']); }
    { const b = fight([mk(26, ['thunderbolt']), mk(130, ['splash'])], [mk(28, ['splash']), mk(9, ['splash'])]); is('how well it works on each', ['e', 'e2', 'p2'].map((s) => b.moveHint(0, null, 'p', s)), [0, 2, 4]); }

    // What the events carry.
    { const b = fight([mk(143, ['growl']), idle()], [idle(), idle()]); go(b); const st = b.events.find((e) => e.t === 'stages'), at = b.events.find((e) => e.t === 'attack'); is('events', [Object.keys(st), at.target, at.results], [['t', 'p', 'e', 'p2', 'e2'], ['e', 'e2'], { e: 'hit', e2: 'hit' }]); }

    // Trainers: they spare the partner, don't both waste a knockout on one foe, and never do something impossible.
    const plan = (mine, foes, smart) => { const b = fight(mine, foes, { trainer: { smart } }); delete b.chooseEnemyActions; return [b, b.chooseEnemyActions()]; };
    for (const smart of [false, true]) {
      const who = smart ? 'the smarter AI' : 'a trainer';
      let boom = 0, same = 0, n = smart ? 6 : 20;
      for (let i = 0; i < n; i++) {
        const [b, a] = plan([idle(), idle()], [mk(143, ['earthquake', 'bodyslam']), mk(101, ['splash'])], smart); if (b.movesOf('e')[a.e.idx].id === 'earthquake') boom++;
        const low = [idle(), idle()]; low.forEach((m) => { m.hp = 5; }); const [, c] = plan(low, [mk(143, ['bodyslam']), mk(143, ['bodyslam'])], smart); if (!smart && c.e.target === c.e2.target) same++; // the second attack moves on to the other foe anyway, as the smarter AI knows
      }
      if (boom) bad.push(who + ' hit its own Electrode with Earthquake ' + boom + ' times'); if (same) bad.push(who + ' knocked the same Pokémon out twice ' + same + ' times');
    }
    return bad;
  })))()`));
  for (const x of bad) check(false, 'double battles: ' + x);
}
check(result.missing.length === 0, 'not obtainable: ' + result.missing.join(', '));
console.log(JSON.stringify(result, null, 1).slice(0, 4000));
digCheck.then((bad) => { for (const x of JSON.parse(bad)) check(false, 'A dig: ' + x); }, (e) => check(false, 'A dig: ' + e.stack))
  .then(() => tentCheck).then((bad) => { for (const x of JSON.parse(bad)) check(false, 'Battle Tent visit: ' + x); }, (e) => check(false, 'Battle Tent visit: ' + e.stack))
  .then(() => pwtCheck).then((bad) => { for (const x of JSON.parse(bad)) check(false, 'World Tournament run: ' + x); }, (e) => check(false, 'World Tournament run: ' + e.stack))
  .then(() => contestCheck).then((bad) => { for (const x of JSON.parse(bad)) check(false, 'Contest run: ' + x); }, (e) => check(false, 'Contest run: ' + e.stack))
  .then(() => itemCheck).then((bad) => { for (const x of JSON.parse(bad)) check(false, 'Held items: ' + x); }, (e) => check(false, 'Held items: ' + e.stack)).then(() => {
  console.log(failures ? `\n${failures} problem(s)` : '\nAll checks passed');
  process.exit(failures ? 1 : 0);
});
