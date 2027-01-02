// Tests the regions (GAME_DESIGN.md §22). Run: node tests/region-test.js
// 1. Finished regions stay the same when others are added: places, chances, trainers, gyms, the League, the Tower, the Mart and
//    every Pokémon are compared with the snapshot of its region (kanto-snapshot.json and so on), also with a made-up region added that gives
//    one of their Pokémon a baby and another one an evolution. Only for a newly finished region, or after a change to a region
//    that the user asked for: node tests/region-test.js --write sinnoh
// 2. A journey to that made-up region: old saves, what is put away, the locks, the Pokédex pages, and what joins at the end.
const fs = require('fs'), path = require('path'), vm = require('vm'), crypto = require('crypto');
const root = path.join(__dirname, '..'), snapshot = (region) => path.join(__dirname, region + '-snapshot.json');
const LAST_TM = { kanto: 462, johto: 495, hoenn: 515, sinnoh: 527, unova: 534 }; // the finished regions, and the last TM there was when each was finished
const scripts = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script src="(js\/(?:(?:i18n|data|engine)\/[^?"]+|ui\/(?:common|journey)\.js))/g)]
  .map(([, f]) => new vm.Script(fs.readFileSync(path.join(root, f), 'utf8'), { filename: f }));
// The game without its screens.
function game() {
  const ctx = vm.createContext({ console, Math, Date, JSON, Set, Map, document: { addEventListener() {}, documentElement: {} }, localStorage: { getItem: () => null, setItem() {} } });
  scripts.forEach((s) => s.runInContext(ctx));
  return (code) => vm.runInContext(code, ctx);
}
// A new region with a new species of each kind: a baby for one Pokémon and an evolution for another. instead: it takes Johto's
// place, so Johto, every region after it and their Pokémon are taken out first.
const addPretend = (baby, grows, instead) => `(() => {
  if (${instead}) {
  for (const r of Object.keys(REGIONS)) if (r !== 'kanto') delete REGIONS[r]; REGION_DEX.length = 1; POKEMON.length = 152;
  LOCATIONS.splice(0, LOCATIONS.length, ...LOCATIONS.filter((l) => !l.region)); CHALLENGES.splice(0, CHALLENGES.length, ...CHALLENGES.filter((c) => LOCATIONS.some((l) => l.id === c.loc)));
  for (const list of [VERY_RARE_LINES, RARE_LINES, RARE_IDS, LEGENDARY_IDS]) list.splice(0, list.length, ...list.filter((id) => id <= 151));
  for (const p of POKEMON.slice(1)) { p.evolutions = p.evolutions.filter((e) => e.to <= 151); if (p.preEvo && p.preEvo.id > 151) p.preEvo = null; }
  }
  const gen = REGION_DEX.length + 1, first = POKEMON.length, places = LOCATIONS.length;
  const add = (from, name) => { const id = POKEMON.length;
    POKEMON.push({ ...POKEMON[from], id, name, gen, preEvo: null, evolutions: [] });
    SPECIES_ABILITIES[id] = SPECIES_ABILITIES[from]; LEARNSETS[id] = LEARNSETS[from]; SPRITE_SIZES[id] = SPRITE_SIZES[from]; TM_COMPAT[id] = TM_COMPAT[from]; return POKEMON[id]; };
  const evolves = (from, to, level) => { from.evolutions.push({ to: to.id, level }); to.preEvo = { id: from.id, level }; };
  evolves(add(${baby}, 'Baby'), POKEMON[${baby}], 10);
  evolves(POKEMON[${grows}], add(${grows}, 'Big'), 40);
  REGION_DEX.push([first, first + 1]);
  LOCATIONS.push({ ...LOCATIONS[0], id: 'testfield', name: 'Test Field', region: 'test', types: null, species: undefined, extra: undefined, cap: 999 });
  addRegion('test', { ...REGIONS.kanto, name: 'Test', gen, places: LOCATIONS.slice(places), id: 'test', starters: [first, ${baby}, ${grows}] });
})()`;

const regionNow = (run, region) => JSON.parse(run(`(() => {
  const region = '${region}', R = REGIONS[region], { gen, starters } = R;
  const seeded = (seed, fn) => withRng(seededRng(region + '-' + seed), fn), out = {};
  const mon = (m) => [m.id, m.level, m.moves.map((x) => x.id), m.item, m.ability, m.nature, m.gender, m.ivs, m.evs, m.stats, m.gmax];
  const add = (section, key, value) => { (out[section] = out[section] || {})[key] = value; };
  for (const l of R.places) {
    add('places', l.id, [l.name, l.badges, l.levels, l.champion, l.trainers, l.desc]);
    add('wild pools', l.id, locationPool(l).map((p) => p.id));
    add('chances', l.id, [...wildChances(l)].map(([p, x]) => [p.id, x.toFixed(9)]));
    add('route trainers', l.id, locationTrainers(l));
    add('encounters', l.id, seeded(l.id, () => [null, 'static', 'hustle'].map((a) => Array.from({ length: 60 }, () => mon(rollEncounter(l, a))))));
    add('challenges', l.id, CHALLENGES.filter((c) => c.loc === l.id));
    add('legendaries', l.id, LEGENDS.filter((x) => x.loc === l.id).map((x) => [x, starters.map((s) => legendFoes(x, s))]));
  }
  for (let b = 0; b <= 8; b++) {
    add('level caps', b, starters.map((s) => [levelCap(b, false, s, region), levelCap(b, true, s, region)]));
    add('training teams', b, seeded('t' + b, () => [2, 7, 16, 25, 40, 70, 100].map((lv) => [trainingTeam(b, false, lv, region), trainingTeam(b, b === 8, lv, region)])));
    for (let i = 0; i < b; i++) add('gym rematches', i + ' with ' + b, starters.map((s) => [gymRematchTeam(i, b, false, s, region), gymRematchTeam(i, b, true, s, region)]));
  }
  for (let i = 0; i < 5; i++) add('League rematches', i, starters.map((s) => leagueRematchTeam(i, s, region)));
  R.gyms.forEach((g, i) => add('gyms', g.leader, [g, R.rematch[i], R.champions[i], g.rewards.find((k) => ITEMS[k] && ITEMS[k].kind === 'tm'), badgeUrl(i, region), rewardItems(g.rewards, starters[1])]));
  R.four.forEach((g) => add('league', g.leader, g));
  for (const s of starters) { add('league', 'champion ' + s, [R.champion.team(s), R.champion.gimmick]); add('mart', s, shopOrder(s, region).map((k) => [k, ITEMS[k].price, ITEMS[k].badges])); }
  for (let won = 0; won < 70; won++) add('tower', won, ['a', 'b'].map((seed) => { const f = towerFoe(won, seed, starters[1], gen); return [f.cls, f.name, f.sprite, f.boss, f.gimmick, f.team.map(mon)]; }));
  for (const p of regionSpecies(region)) {
    add('species', p.name, [p.types, p.base, p.tier, rarityOf(p, gen), p.rare, p.legendary, p.catchRate, SPECIES_ABILITIES[p.id], learnsetOf(p.id), evoMoveLevel(p.id),
      [1, 5, 12, 20, 36, 55, 100].map((lv) => [fitLevel(p, lv, gen), defaultMoves(p.id, lv).map((m) => m.id)]), TM_LIST.filter(([n]) => n <= ${LAST_TM[region]} && tmNumbersOf(p.id).has(n)).map(([n]) => n),
      evolutionsUpTo(p, gen), drawnSize(p.id), menuScale(p.id)]);
  }
  return JSON.stringify(out);
})()`));

const short = (x) => crypto.createHash('md5').update(JSON.stringify(x)).digest('hex').slice(0, 10);
const hashesOf = (now) => Object.fromEntries(Object.entries(now).map(([s, list]) => [s, Object.fromEntries(Object.entries(list).map(([k, v]) => [k, short(v)]))]));
const at = process.argv.indexOf('--write'), write = process.argv[at + 1];
if (at > 0 && !LAST_TM[write]) {
  console.log('Which region? ' + Object.keys(LAST_TM).join(' or '));
  process.exit(1);
} else if (at > 0) {
  fs.writeFileSync(snapshot(write), JSON.stringify(hashesOf(regionNow(game(), write)), null, 1) + '\n');
  console.log('Wrote', path.basename(snapshot(write)));
} else {
  let failures = 0;
  const check = (ok, msg) => { if (!ok) { failures++; console.log('FAIL:', msg); } };
  const real = game(), pretend = game(), third = game(), fourth = game(), fifth = game(), sixth = game();
  pretend(addPretend(25, 42, true)); // Pichu's and Crobat's places
  third(addPretend(209, 206, false)); // a baby for Snubbull, an evolution for Dunsparce
  fourth(addPretend(315, 299, false)); // Budew's and Probopass's places
  fifth(addPretend(441, 455, false)); // a baby for Chatot, an evolution for Carnivine
  sixth(addPretend(531, 538, false)); // a baby for Audino, an evolution for Throh
  for (const [region, who, run] of [['kanto', 'Kanto', real], ['kanto', 'Kanto next to a new region', pretend], ['kanto', 'Kanto next to a third region', third],
    ['johto', 'Johto', real], ['johto', 'Johto next to a third region', third], ['johto', 'Johto next to a fourth region', fourth],
    ['hoenn', 'Hoenn', real], ['hoenn', 'Hoenn next to a fourth region', fourth],
    ['sinnoh', 'Sinnoh', real], ['sinnoh', 'Sinnoh next to a fifth region', fifth],
    ['unova', 'Unova', real], ['unova', 'Unova next to a sixth region', sixth]]) {
    const before = JSON.parse(fs.readFileSync(snapshot(region), 'utf8')), hashes = hashesOf(regionNow(run, region));
    for (const s of new Set([...Object.keys(before), ...Object.keys(hashes)])) {
      const a = before[s] || {}, b = hashes[s] || {}, changed = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]);
      check(!changed.length, `${who}: ${s} changed: ${changed.slice(0, 12).join(', ')}${changed.length > 12 ? ` and ${changed.length - 12} more` : ''}`);
    }
  }
  if (!failures) console.log('Kanto, Johto, Hoenn, Sinnoh and Unova are unchanged');

  // ---------- A journey ----------
  const run = pretend, is = (code, want, msg) => { const got = JSON.stringify(run(code)); check(got === JSON.stringify(want), `${msg}: ${got}`); };
  run('Test = REGIONS.test; B = Test.starters[0]; C = B + 1;');
  // The new region's own Pokémon: two families, and Pikachu is an evolved Pokémon there but not in Kanto.
  is('regionSpecies("test").map((p) => p.id - (p.id > 151 ? B : 0))', [25, 26, 41, 42, 0, 1], 'who belongs to the region');
  is('regionSpecies("kanto").length', 151, 'who belongs to Kanto');
  is('wildPool(Test.places[0]).map((p) => p.name)', ['Zubat', 'Baby'], 'wild Pokémon there');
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
  // The Shiny Dex follows the same pages, also in a save from before it. The Shiny Charm is for a complete page, and waits for the end of a journey.
  is('(() => { const old = shiniesOf("kanto"); markCaught(41); const none = shiniesOf("kanto"); markCaught(41, true); markCaught(1, true); markCaught(41); return [old, none, shiniesOf("kanto"), shiniesOf("test")]; })()', [{}, {}, { 1: 1, 41: 1 }, { 41: 1 }], 'the Shiny Dex');
  is(`(() => { const saved = JSON.stringify(S), all = [charmDue()]; for (const p of regionSpecies('kanto')) markCaught(p.id); all.push(charmDue()); S.away = {}; all.push(charmDue()); S.away = null; giveItem('shinycharm'); all.push(charmDue(), S.bag.shinycharm);
    enterGame(JSON.parse(saved)); return all; })()`, [false, true, false, false, 1], 'when the Shiny Charm is due');
  // Double battles: only in a region that has them (doubles), and for a gym that is one.
  run('matchMedia = () => ({ matches: false, addEventListener() {} }); window = globalThis;');
  run(fs.readFileSync(path.join(root, 'js/ui/screens.js'), 'utf8').replace(/applyLang\(\);\s*startAccount\(\);\s*render\(\);\s*$/, '')); // without starting the page
  run(`fights = []; startBattle = (o) => fights.push(o); render = saveGame = toast = () => {};
    explore = (n) => { fights = []; S.party.forEach((m) => { m.hp = m.stats.hp; }); for (let i = 0; i < n; i++) ACT.explore(); return fights; };
    trainers = () => { let all = 0, two = 0; for (let i = 0; i < 1500; i++) for (const t of locationTrainers({ ...Test.places[0], id: 'try' + i, badges: 5 })) { all++; if (t.double) two++; } return two / all; };
    S.party = [createPokemon(41, 20), createPokemon(B, 20)]; ui.loc = null;`);
  is('[explore(400).some((o) => o.double || o.enemy.length > 1), trainers()]', [false, 0], 'no double battles without doubles');
  run('Test.doubles = { wild: 10, trainers: 20 };');
  const share = run('(() => { const f = explore(6000), two = f.filter((o) => o.double); return [two.length / f.length, two.every((o) => o.enemy.length === 2) && f.every((o) => o.double || o.enemy.length === 1), trainers()]; })()');
  check(share[0] > 0.08 && share[0] < 0.12 && share[1] && share[2] > 0.17 && share[2] < 0.23, 'how often there are double battles: ' + JSON.stringify(share));
  is('(() => { S.party[1].hp = 0; fights = []; for (let i = 0; i < 400; i++) ACT.explore(); return fights.some((o) => o.double); })()', false, 'two wild Pokémon against one');
  is('(() => { fights = []; Test.gyms = [{ ...Test.gyms[0], double: true }, ...Test.gyms.slice(1)]; S.badges = 0; ACT.gym({ idx: 0 }); S.badges = 8; gymRematch(0); gymRematch(1); return fights.map((o) => !!o.double); })()', [true, true, false], 'a gym with a double battle');
  // The League: its first teams until you're the Champion, then six at Lv 90 with items and the smarter AI.
  is(`(() => { const all = [false, true].map((c) => { S.champion = c; fights = []; for (let i = 0; i < 5; i++) leagueBattle(i);
    return fights.map((o, i) => [o.enemy.length, o.enemy.every((m) => m.level === 90), o.enemy.every((m) => m.item), !!o.trainer.smart, o.trainer.gimmick.slot === o.enemy.length - 1, o.trainer.reward === Math.max(...o.enemy.map((m) => m.level)) * (i === 4 ? 200 : 120)].join()); });
    return [[...new Set(all[0])], [...new Set(all[1])]]; })()`, [['5,false,false,false,true,true', '6,false,false,false,true,true'], ['6,true,true,true,true,true']], 'the League before and after');
  // The Ace Trainers: the team is healed after each of them, also with Auto heal off, and also when both last Pokémon fainted together.
  run(`l = LEGENDS.find((x) => x.key === 'lg-zapdos'); S.autoHeal = false; S.beaten = {}; S.dex.caught = {}; modal = async () => true;
    hurt = () => S.party.forEach((m) => { m.hp = 0; m.status = 'psn'; m.moves[0].pp = 0; }); fit = () => S.party.every((m) => m.hp === m.stats.hp && !m.status && m.moves[0].pp > 0);
    fights = []; legendBattle(l, 0); healed = []; done = (async () => { for (let i = 0; i < 3; i++) { hurt(); await fights[i].onEnd('win'); healed.push(fit()); } })();`);
  // The Tower: opponents from later regions only once they're finished.
  is('(() => { const ids = (gen) => { const all = new Set(); for (let s = 0; s < 40; s++) for (let w = 7; w < 13; w++) towerFoe(w, "x" + s, 4, gen).team.forEach((m) => all.add(m.id)); return all.has(C); }; return [ids(1), ids(2)]; })()', [false, true], 'Tower opponents');
  run('done').catch((e) => check(false, 'the Ace Trainers: ' + e.stack)).then(() => {
    is('[healed, fights.map((o) => o.kind), S.beaten]', [[true, true, true], ['trainer', 'trainer', 'trainer', 'wild'], { 'lg-zapdos': 1 }], 'healing between the Ace Trainers');
    // A Pokémon that comes along with a legendary (Phione with Manaphy) joins the party or goes to the PC.
    is(`[1, 6].map((n) => { S.party = Array.from({ length: n }, () => createPokemon(25, 50)); S.pc = []; S.dex.caught = {}; fights = []; legendEncounter({ key: 'pair', loc: 'seafoam', id: 131, level: 80, along: 133 });
      fights[0].onEnd('caught'); return [S.party.length, [...S.party, ...S.pc].filter((m) => m.id === 133 && m.level === 80 && progressIn('kanto').dex.caught[133]).length, S.pc.length]; })`, [[2, 1, 0], [6, 1, 1]], 'a Pokémon that comes along');
    run("LOCATIONS.push({ ...LOCATIONS[0], id: 'giantchasm', name: 'Giant Chasm' }); bossTeam = () => [createPokemon(25, 50)]; lk = { ...LEGENDS.find((x) => x.key === 'lg-kyurem'), id: 131 }"); // the later regions' Pokémon aren't in this test
    // Kyurem has three Ace Trainers and then N, with his own title, words and prize. Genesect brings all of its items, but only once.
    is(`(() => { const l = lk, all = []; for (let i = 0; i < 4; i++) { fights = []; legendBattle(l, i); const t = fights[0].trainer; all.push([t.title, !!t.intro, t.reward / 30, fights[0].run].join()); } return all; })()`,
      ['Ace Trainer Blanche,false,360,true', 'Ace Trainer Cornelius,false,360,true', 'Ace Trainer Drusilla,false,360,true', 'Pokémon Trainer N,true,620,false'], 'N after the Ace Trainers');
    is(`(() => { const was = S.champion; S.champion = true; S.beaten = {}; S.dex.caught = {}; const l = lk, a = legendLock(l); S.dex.caught = { 643: 1, 644: 1 }; const b = [legendLock(l), legendCard(l).includes('3 Ace Trainers and N')];
      S.beaten['lg-kyurem'] = 1; b.push(legendCard(l).includes('Beat Pokémon Trainer N again')); const g = LEGENDS.find((x) => x.key === 'lg-genesect'), c = legendLock(g); S.champion = was; return [a, ...b, c]; })()`,
      ['🔒 Catch Reshiram and Zekrom first', '', true, true, '🔒 Catch the other 155 Pokémon first (2/155)'], "Kyurem's and Genesect's cards");
    is(`(() => { S.bag = { burndrive: 1 }; S.party = [createPokemon(25, 50)]; fights = []; legendEncounter({ ...LEGENDS.find((x) => x.key === 'lg-genesect'), id: 131, knows: undefined }); fights[0].onEnd('caught'); return ['dousedrive', 'shockdrive', 'burndrive', 'chilldrive'].map((k) => S.bag[k]); })()`, [1, 1, 1, 1], "Genesect's Drives");
    console.log(failures ? failures + ' PROBLEMS' : 'All region checks passed');
    process.exit(failures ? 1 : 0);
  });
}
