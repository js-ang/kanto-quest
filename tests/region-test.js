// Tests the regions (GAME_DESIGN.md §22). Run: node tests/region-test.js
// 1. Kanto stays the same when regions are added: places, chances, trainers, gyms, the League, the Tower, the Mart and every
//    Pokémon are compared with kanto-snapshot.json, also with a made-up region added that gives Pikachu a baby and Golbat an
//    evolution. Only after a change to Kanto that the user asked for: node tests/region-test.js --write
// 2. A journey to that made-up region: old saves, what is put away, the locks, the Pokédex pages, and what joins at the end.
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const root = path.join(__dirname, '..'), file = path.join(__dirname, 'kanto-snapshot.json');
const scripts = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script src="(js\/(?:(?:i18n|data|engine)\/[^?"]+|ui\/(?:common|journey)\.js))/g)]
  .map(([, f]) => new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f }));
// The game without its screens.
function game() {
  const ctx = vm.createContext({ console, Math, Date, JSON, Set, Map, document: { addEventListener() {}, documentElement: {} }, localStorage: { getItem: () => null, setItem() {} } });
  scripts.forEach((s) => s.runInContext(ctx));
  return (code) => vm.runInContext(code, ctx);
}
// A second region with a new species of each kind: a baby (Pichu's place) and an evolution (Crobat's). It takes Johto's place:
// Johto and its Pokémon are taken out first.
const PRETEND = `(() => {
  delete REGIONS.johto; REGION_DEX.length = 1; POKEMON.length = 152;
  LOCATIONS.splice(0, LOCATIONS.length, ...LOCATIONS.filter((l) => l.region !== 'johto')); CHALLENGES.splice(0, CHALLENGES.length, ...CHALLENGES.filter((c) => LOCATIONS.some((l) => l.id === c.loc)));
  for (const list of [VERY_RARE_LINES, RARE_LINES, RARE_IDS, LEGENDARY_IDS]) list.splice(0, list.length, ...list.filter((id) => id <= 151));
  for (const p of POKEMON.slice(1)) { p.evolutions = p.evolutions.filter((e) => e.to <= 151); if (p.preEvo && p.preEvo.id > 151) p.preEvo = null; }
  const gen = REGION_DEX.length + 1, first = POKEMON.length, places = LOCATIONS.length;
  const add = (from, name) => { const id = POKEMON.length;
    POKEMON.push({ ...POKEMON[from], id, name, gen, preEvo: null, evolutions: [] });
    SPECIES_ABILITIES[id] = SPECIES_ABILITIES[from]; LEARNSETS[id] = LEARNSETS[from]; SPRITE_SIZES[id] = SPRITE_SIZES[from]; TM_COMPAT[id] = TM_COMPAT[from]; return POKEMON[id]; };
  const evolves = (from, to, level) => { from.evolutions.push({ to: to.id, level }); to.preEvo = { id: from.id, level }; };
  evolves(add(25, 'Babychu'), POKEMON[25], 10);
  evolves(POKEMON[42], add(42, 'Bigbat'), 40);
  REGION_DEX.push([first, first + 1]);
  LOCATIONS.push({ ...LOCATIONS[0], id: 'testfield', name: 'Test Field', region: 'test', types: null, species: undefined, extra: undefined, cap: 999 });
  addRegion('test', { ...REGIONS.kanto, name: 'Test', gen, places: LOCATIONS.slice(places), id: 'test', starters: [first, 25, 41] });
})()`;

const kantoNow = (run) => JSON.parse(run(`(() => {
  const seeded = (seed, fn) => withRng(seededRng('kanto-' + seed), fn), out = {};
  const mon = (m) => [m.id, m.level, m.moves.map((x) => x.id), m.item, m.ability, m.nature, m.gender, m.ivs, m.evs, m.stats, m.gmax];
  const add = (section, key, value) => { (out[section] = out[section] || {})[key] = value; };
  const kanto = POKEMON.slice(1, 152), places = LOCATIONS.slice(0, 14);
  for (const l of places) {
    add('places', l.id, [l.name, l.badges, l.levels, l.champion, l.trainers, l.desc]);
    add('wild pools', l.id, locationPool(l).map((p) => p.id));
    add('chances', l.id, [...wildChances(l)].map(([p, x]) => [p.id, x.toFixed(9)]));
    add('route trainers', l.id, locationTrainers(l));
    add('encounters', l.id, seeded(l.id, () => [null, 'static', 'hustle'].map((a) => Array.from({ length: 60 }, () => mon(rollEncounter(l, a))))));
    add('challenges', l.id, CHALLENGES.filter((c) => c.loc === l.id));
    add('legendaries', l.id, LEGENDS.filter((x) => x.loc === l.id).map((x) => [x, [1, 4, 7].map((s) => legendFoes(x, s))]));
  }
  for (let b = 0; b <= 8; b++) {
    add('level caps', b, [1, 4, 7].map((s) => [levelCap(b, false, s), levelCap(b, true, s)]));
    add('training teams', b, seeded('t' + b, () => [2, 7, 16, 25, 40, 70, 100].map((lv) => [trainingTeam(b, false, lv), trainingTeam(b, b === 8, lv)])));
    for (let i = 0; i < b; i++) add('gym rematches', i + ' with ' + b, [1, 4, 7].map((s) => [gymRematchTeam(i, b, false, s), gymRematchTeam(i, b, true, s)]));
  }
  GYMS.forEach((g, i) => add('gyms', g.leader, [g, GYM_REMATCH[i], GYM_CHAMPION[i], GYM_TMS[i], badgeUrl(i), rewardItems(g.rewards, 4)]));
  ELITE_FOUR.forEach((g) => add('league', g.leader, g));
  for (const s of [1, 4, 7]) { add('league', 'champion ' + s, [championTeam(s), CHAMPION_GIMMICK]); add('mart', s, shopOrder(s).map((k) => [k, ITEMS[k].price, ITEMS[k].badges])); }
  for (let won = 0; won < 70; won++) add('tower', won, ['a', 'b'].map((seed) => { const f = towerFoe(won, seed, 4); return [f.cls, f.name, f.sprite, f.boss, f.gimmick, f.team.map(mon)]; }));
  for (const p of kanto) {
    add('species', p.name, [p.types, p.base, p.tier, rarityOf(p), p.rare, p.legendary, p.catchRate, SPECIES_ABILITIES[p.id], learnsetOf(p.id), evoMoveLevel(p.id),
      [1, 5, 12, 20, 36, 55, 100].map((lv) => [fitLevel(p, lv), defaultMoves(p.id, lv).map((m) => m.id)]), TM_LIST.filter(([n]) => n <= 462 && tmNumbersOf(p.id).has(n)).map(([n]) => n),
      p.evolutions.filter((e) => e.to <= 151), drawnSize(p.id), menuScale(p.id)]);
  }
  return JSON.stringify(out);
})()`));

const short = (x) => crypto.createHash('md5').update(JSON.stringify(x)).digest('hex').slice(0, 10);
const hashesOf = (now) => Object.fromEntries(Object.entries(now).map(([s, list]) => [s, Object.fromEntries(Object.entries(list).map(([k, v]) => [k, short(v)]))]));
if (process.argv.includes('--write')) {
  fs.writeFileSync(file, JSON.stringify(hashesOf(kantoNow(game())), null, 1) + '\n');
  console.log('Wrote', path.basename(file));
} else {
  let failures = 0;
  const check = (ok, msg) => { if (!ok) { failures++; console.log('FAIL:', msg); } };
  const before = JSON.parse(fs.readFileSync(file, 'utf8')), pretend = game();
  pretend(PRETEND);
  for (const [who, run] of [['Kanto', game()], ['Kanto next to a new region', pretend]]) {
    const hashes = hashesOf(kantoNow(run));
    for (const s of new Set([...Object.keys(before), ...Object.keys(hashes)])) {
      const a = before[s] || {}, b = hashes[s] || {}, changed = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]);
      check(!changed.length, `${who}: ${s} changed: ${changed.slice(0, 12).join(', ')}${changed.length > 12 ? ` and ${changed.length - 12} more` : ''}`);
    }
  }
  if (!failures) console.log('Kanto is unchanged');

  // ---------- A journey ----------
  const run = pretend, is = (code, want, msg) => { const got = JSON.stringify(run(code)); check(got === JSON.stringify(want), `${msg}: ${got}`); };
  run('Test = REGIONS.test; B = Test.starters[0]; C = B + 1;');
  // The new region's own Pokémon: two families, and Pikachu is an evolved Pokémon there but not in Kanto.
  is('regionSpecies("test").map((p) => p.id - (p.id > 151 ? B : 0))', [25, 26, 41, 42, 0, 1], 'who belongs to the region');
  is('regionSpecies("kanto").length', 151, 'who belongs to Kanto');
  is('wildPool(Test.places[0]).map((p) => p.name)', ['Zubat', 'Babychu'], 'wild Pokémon there');
  is('[rarityOf(POKEMON[25]), rarityOf(POKEMON[25], 2)]', ['Common', 'Uncommon'], 'the rarity of Pikachu in each region');
  is('[fitLevel(POKEMON[25], 5), fitLevel(POKEMON[25], 5, 2)]', [5, 10], 'the lowest level of Pikachu in each region');
  is('locationTrainers(Test.places[0]).every((t) => t.team.every(([id]) => belongsTo(id, "test")))', true, 'route trainers there');
  // An old save becomes a Kanto save with nothing lost.
  run(`old = { version: 5, starter: 4, party: [createPokemon(42, 50), createPokemon(25, 20)], pc: [createPokemon(6, 60), createPokemon(94, 60)], bag: { pokeball: 7, megabracelet: 1, tm024: 1, charizarditex: 1, potion: 2 },
    money: 5000, badges: 8, champion: true, autoHeal: false, fastXp: true, dex: { seen: { 1: 1, 25: 1, 42: 1 }, caught: { 25: 1, 42: 1 } }, beaten: { 'route1-0': 1 }, gyms: { 0: 3 }, tower: { points: 9, best: null, prizes: {}, run: null } };
    old.pc[1].item = 'gengarite'; text = JSON.stringify(old); enterGame(readSave(text));`);
  is('[S.version, S.region, S.regions, S.away, openGen]', [6, 'kanto', {}, null, 1], 'an old save');
  is('Object.keys(old).filter((k) => k !== "version" && JSON.stringify(S[k]) !== JSON.stringify(old[k]))', [], 'an old save lost something');
  is('levelEvolution(S.party[0])', null, 'Golbat evolves before the new region is open');
  is('evolutionsOf(42).length', 0, 'Eviolite sees the new evolution too early');
  // Only the Champion can start, and only the next region.
  is('(() => { S.champion = false; const no = canStart("test"), why = regionLock("test"); S.champion = true; return [no, why, canStart("test"), regionLock("test"), canStart("kanto")]; })()',
    [false, 'Needs the Champion of Kanto', true, '', false], 'who can start');
  run('before = JSON.stringify(pick(S, CARRIED)); startJourney("test", B); S = readSave(JSON.stringify(S)); enterGame(S);');
  is('[S.region, S.party.map((m) => [m.id - B, m.level]), S.pc, S.bag, S.money, S.badges, S.champion, S.beaten, S.gyms, currentCap()]',
    ['test', [[0, 5]], [], { pokeball: 5, potion: 3 }, 3000, 0, false, {}, {}, 13 + 2], 'the start of the journey');
  is('[S.fastXp, S.autoHeal, S.tower.points, S.regions.kanto.badges, JSON.stringify(S.away) === before]', [true, false, 9, 8, true], 'what is kept and put away');
  is('[ownsItem("megabracelet"), playerKeys().mega, ownsItem("tm024")]', [false, false, false], 'items during the journey');
  is('[goTo("kanto"), regionLock("kanto"), openRegions(), S.region]', [false, "Opens when you're the Champion of Test", ['test'], 'test'], 'going back during the journey');
  is('evolutionsOf(42).length', 1, 'the new evolution in its region');
  // The Pokédex pages: Snorlax isn't on the new one, and during a journey Kanto's doesn't change.
  run('markCaught(41); markSeen(143); S.badges = 8; S.champion = true; S.money = 700; S.bag = { pokeball: 1, megabracelet: 1, tm024: 0, charizarditex: 0, gengarite: 1 }; S.party[0].item = "charizarditex"; markCaught(C);');
  is('[Object.keys(S.dex.caught).length, S.dex.seen[143], S.regions.kanto.dex.caught[41]]', [3, undefined, undefined], 'the Pokédex during the journey');
  // The end: everything joins, one of each unique item.
  run('endJourney(); S = readSave(JSON.stringify(S)); enterGame(S);');
  is('[S.away, S.party.length, S.pc.map((m) => m.id), S.money, new Set([...S.party, ...S.pc].map((m) => m.uid)).size]', [null, 1, [42, 25, 6, 94], 5700, 5], 'the Pokémon and money that join');
  is('S.bag', { pokeball: 8, megabracelet: 1, tm024: 1, charizarditex: 0, gengarite: 0, potion: 2 }, 'the Bags that join');
  is('[S.party[0].item, S.pc[3].item]', ['charizarditex', 'gengarite'], 'unique items in the hands of Pokémon');
  is('[openRegions(), nextRegion(), canStart("test")]', [['kanto', 'test'], undefined, false], 'after the journey');
  // Travelling: the progress changes, the rest comes along.
  is('[goTo("kanto"), S.region, S.badges, S.beaten, S.gyms, S.starter, S.party.length, S.money, Object.keys(S.regions)]', [true, 'kanto', 8, { 'route1-0': 1 }, { 0: 3 }, 4, 1, 5700, ['test']], 'back in Kanto');
  is('(markCaught(41), markCaught(1), [S.dex.caught[41], S.regions.test.dex.caught[41], S.regions.test.dex.caught[1]])', [1, 1, undefined], 'both Pokédex pages');
  is('(S.party.push(S.pc[0]), levelEvolution(S.party[1]) === C)', true, 'the new evolution in Kanto once its region is finished');
  is('(goTo("test"), [S.region, S.starter === B, Object.keys(S.regions)])', ['test', true, ['kanto']], 'and there again');
  // The Tower: opponents from later regions only once they're finished.
  is('(() => { const ids = (gen) => { const all = new Set(); for (let s = 0; s < 40; s++) for (let w = 7; w < 13; w++) towerFoe(w, "x" + s, 4, gen).team.forEach((m) => all.add(m.id)); return all.has(C); }; return [ids(1), ids(2)]; })()', [false, true], 'Tower opponents');
  console.log(failures ? failures + ' PROBLEMS' : 'All region checks passed');
  process.exit(failures ? 1 : 0);
}
