// The Battle Tower: who you meet, with what team, and what you win. The screens are in js/ui/tower.js.
// There are two kinds of streaks: six against six, and four against four in double battles (TOWER_TEAM).
// Everything about an opponent comes from the streak's seed and how many battles were won, so the same battle
// always has the same opponent, also after the game was closed.

const TOWER_SET = 7;     // battles in a set; the last one is a boss
const TOWER_LEVEL = 50;  // your Pokémon always fight at this level
const TOWER_TEAM = { single: 6, double: 4 }; // Pokémon on each side
// One row per set, the last one goes on forever. pool: which Pokémon (see TOWER_POOLS). evs: in each of two stats.
// ivs: 'any', 'strong' (20-31) or 'best'. items: 'berry' or 'battle'. planned: picked movesets instead of the last four
// level-up moves. smart: the smarter AI. gimmick: everyone uses one, not only the boss. From set 8 on, opponents gain a
// level each set, up to 10 above yours. With full training from set 4, that set was a sudden jump.
// win, boss: the Battle Points for a win.
const TOWER_SETS = [
  { pool: 'average', evs: 0, ivs: 'any', items: 'berry', win: 1, boss: 5 },
  { pool: 'evolved', evs: 126, ivs: 'any', items: 'berry', win: 2, boss: 10 },
  { pool: 'evolved', evs: 252, ivs: 'strong', items: 'battle', win: 3, boss: 15 },
  { pool: 'evolved', evs: 126, ivs: 'any', items: 'battle', planned: true, smart: true, gimmick: true, win: 4, boss: 20 },
  { pool: 'evolved', evs: 190, ivs: 'any', items: 'battle', planned: true, smart: true, gimmick: true, win: 5, boss: 25 },
  { pool: 'evolved', evs: 190, ivs: 'strong', items: 'battle', planned: true, smart: true, gimmick: true, win: 5, boss: 25 },
  { pool: 'evolved', evs: 252, ivs: 'best', items: 'battle', planned: true, smart: true, gimmick: true, win: 5, boss: 25 },
];
const TOWER_POOLS = {
  average: (p) => p.bst >= 330 && p.bst <= 450,
  evolved: (p, gen) => !evolutionsUpTo(p, gen).length && p.bst >= 400,
};
// Battles are counted from 0: won = how many you've won so far in this streak.
const towerSetOf = (won) => Math.floor(won / TOWER_SET) + 1;
const towerRules = (set) => ({ ...TOWER_SETS[Math.min(set, TOWER_SETS.length) - 1], level: TOWER_LEVEL + Math.max(0, Math.min(10, set - 7)) });
const isTowerBoss = (won) => won % TOWER_SET === TOWER_SET - 1;
const towerPoints = (won) => { const r = towerRules(towerSetOf(won)); return isTowerBoss(won) ? r.boss : r.win; };

// One-time prizes, by battles won in a row.
const TOWER_PRIZES = { 7: 'leftovers', 21: 'goldbottlecap', 35: 'masterball', 49: 'abilitypatch' };
const TOWER_TITLE = 49; // wins in a row that make you a Tower Master
const TOWER_SHOP = {};  // item → Battle Points
for (const [k, it] of Object.entries(ITEMS)) if (it.kind === 'vitamin' && it.price) TOWER_SHOP[k] = 2; // not the Wings
for (const [k, it] of Object.entries(ITEMS)) if (it.kind === 'mint') TOWER_SHOP[k] = 15;
Object.assign(TOWER_SHOP, { abilitycapsule: 15, bottlecap: 20, abilitypatch: 40, goldbottlecap: 80 });
for (const k of BATTLE_ITEMS) TOWER_SHOP[k] = 25;

// Bosses of each region: their best-known Pokémon, fully evolved, and partners that cover their weakness. The gimmick is always the
// last one's. In double battles only the last four come. Without a team it's the Champion's from the League.
const TOWER_BOSSES = { kanto: {
  'Brock': { team: [95, 139, 103, 59, 76, 142], gimmick: { type: 'mega', item: 'aerodactylite' } },
  'Misty': { team: [62, 34, 131, 78, 130, 121], gimmick: { type: 'mega', item: 'starminite' } },
  'Lt. Surge': { team: [101, 82, 130, 125, 103, 26], gimmick: { type: 'mega', item: 'raichunitey' } },
  'Erika': { team: [114, 76, 45, 134, 103, 71], gimmick: { type: 'mega', item: 'victreebelite' } },
  'Koga': { team: [49, 42, 89, 130, 97, 110], gimmick: { type: 'z', item: 'poisoniumz' } },
  'Sabrina': { team: [122, 49, 143, 124, 59, 65], gimmick: { type: 'mega', item: 'alakazite' } },
  'Blaine': { team: [38, 78, 103, 126, 130, 59], gimmick: { type: 'z', item: 'firiumz' } },
  'Giovanni': { team: [51, 53, 31, 59, 34, 112], gimmick: { type: 'dmax' } },
  'Lorelei': { team: [87, 124, 80, 91, 112, 131], gimmick: { type: 'dmax', gmax: true } },
  'Bruno': { team: [107, 95, 135, 106, 62, 68], gimmick: { type: 'dmax', gmax: true } },
  'Agatha': { team: [42, 24, 143, 110, 121, 94], gimmick: { type: 'mega', item: 'gengarite' } },
  'Lance': { team: [142, 117, 6, 34, 130, 149], gimmick: { type: 'mega', item: 'dragoninite' } },
  'Blue': { gimmick: { type: 'tera' } }, // the Champion's team
}, johto: {
  'Falkner': { team: [164, 178, 181, 227, 232, 18], gimmick: { type: 'mega', item: 'pidgeotite' } },
  'Bugsy': { team: [15, 12, 171, 127, 214, 212], gimmick: { type: 'mega', item: 'scizorite' } },
  'Whitney': { team: [36, 203, 40, 128, 196, 241], gimmick: { type: 'dmax' } },
  'Morty': { team: [164, 97, 197, 210, 200, 94], gimmick: { type: 'mega', item: 'gengarite' } },
  'Chuck': { team: [57, 237, 82, 214, 68, 62], gimmick: { type: 'z', item: 'fightiniumz' } },
  'Jasmine': { team: [82, 227, 171, 205, 181, 208], gimmick: { type: 'mega', item: 'steelixite' } },
  'Pryce': { team: [87, 124, 199, 91, 215, 221], gimmick: { type: 'z', item: 'iciumz' } },
  'Clair': { team: [6, 130, 181, 208, 149, 230], gimmick: { type: 'dmax' } },
  'Will': { team: [124, 103, 80, 210, 196, 178], gimmick: { type: 'dmax' } },
  'Koga': { team: [168, 49, 205, 89, 110, 169], gimmick: { type: 'z', item: 'poisoniumz' } },
  'Bruno': { team: [237, 106, 107, 208, 214, 68], gimmick: { type: 'dmax', gmax: true } },
  'Karen': { team: [197, 45, 198, 94, 248, 229], gimmick: { type: 'mega', item: 'houndoominite' } },
  'Lance': { team: [130, 142, 6, 230, 248, 149], gimmick: { type: 'tera', tera: 'Dragon' } },
}, hoenn: {
  'Roxanne': { team: [299, 344, 142, 346, 348, 306], gimmick: { type: 'mega', item: 'aggronite' } },
  'Brawly': { team: [237, 302, 82, 286, 297, 308], gimmick: { type: 'mega', item: 'medichamite' } },
  'Wattson': { team: [101, 279, 171, 82, 181, 310], gimmick: { type: 'mega', item: 'manectite' } },
  'Flannery': { team: [219, 229, 38, 357, 324, 323], gimmick: { type: 'mega', item: 'cameruptite' } },
  'Norman': { team: [327, 264, 354, 335, 295, 289], gimmick: { type: 'z', item: 'normaliumz' } },
  'Winona': { team: [357, 277, 376, 279, 227, 334], gimmick: { type: 'mega', item: 'altarianite' } },
  'Tate & Liza': { team: [282, 326, 344, 178, 337, 338], gimmick: { type: 'z', item: 'psychiumz' } }, // the last four are their gym's
  'Juan': { team: [370, 171, 342, 340, 365, 230], gimmick: { type: 'dmax' } },
  'Sidney': { team: [262, 319, 332, 342, 275, 359], gimmick: { type: 'mega', item: 'absolite' } },
  'Phoebe': { team: [282, 295, 302, 94, 354, 356], gimmick: { type: 'z', item: 'ghostiumz' } },
  'Glacia': { team: [124, 221, 131, 91, 362, 365], gimmick: { type: 'dmax' } },
  'Drake': { team: [227, 149, 334, 230, 330, 373], gimmick: { type: 'mega', item: 'salamencite' } },
  'Wallace': { team: [321, 73, 340, 272, 130, 350], gimmick: { type: 'tera', tera: 'Water' } },
}, sinnoh: {
  'Roark': { team: [208, 272, 76, 348, 142, 409], gimmick: { type: 'z', item: 'rockiumz' } },
  'Gardenia': { team: [59, 421, 130, 470, 389, 407], gimmick: { type: 'dmax' } },
  'Fantina': { team: [448, 354, 426, 94, 477, 429], gimmick: { type: 'z', item: 'ghostiumz' } },
  'Maylene': { team: [237, 454, 82, 68, 308, 448], gimmick: { type: 'mega', item: 'lucarionite' } },
  'Crasher Wake': { team: [272, 466, 130, 195, 423, 419], gimmick: { type: 'z', item: 'wateriumz' } },
  'Byron': { team: [227, 476, 82, 437, 208, 411], gimmick: { type: 'z', item: 'steeliumz' } },
  'Candice': { team: [308, 471, 461, 473, 460, 478], gimmick: { type: 'mega', item: 'froslassite' } },
  'Volkner': { team: [224, 479, 135, 26, 405, 466], gimmick: { type: 'dmax' } },
  'Aaron': { team: [267, 416, 469, 212, 452, 214], gimmick: { type: 'mega', item: 'heracronite' } },
  'Bertha': { team: [195, 340, 472, 76, 450, 464], gimmick: { type: 'z', item: 'groundiumz' } },
  'Flint': { team: [208, 426, 136, 78, 392, 467], gimmick: { type: 'dmax' } }, // Steelix and Drifblim: his team in Diamond and Pearl
  'Lucian': { team: [308, 122, 437, 196, 65, 475], gimmick: { type: 'mega', item: 'galladite' } },
  'Cynthia': { team: [442, 407, 350, 468, 448, 445], gimmick: { type: 'tera', tera: 'Dragon' } },
}, unova: {
  'Cheren': { team: [598, 609, 573, 626, 628, 508], gimmick: { type: 'z', item: 'normaliumz' } },
  'Roxie': { team: [530, 593, 110, 591, 545, 569], gimmick: { type: 'dmax' } },
  'Burgh': { team: [530, 565, 637, 617, 589, 542], gimmick: { type: 'z', item: 'buginiumz' } },
  'Elesa': { team: [497, 623, 587, 181, 523, 604], gimmick: { type: 'mega', item: 'eelektrossite' } },
  'Clay': { team: [598, 609, 553, 537, 450, 530], gimmick: { type: 'mega', item: 'excadrite' } },
  'Skyla': { team: [604, 530, 528, 227, 628, 581], gimmick: { type: 'z', item: 'flyiniumz' } },
  'Drayden': { team: [625, 598, 621, 330, 635, 612], gimmick: { type: 'z', item: 'dragoniumz' } },
  'Marlon': { team: [553, 598, 565, 321, 537, 593], gimmick: { type: 'z', item: 'wateriumz' } },
  'Shauntal': { team: [553, 478, 563, 426, 623, 609], gimmick: { type: 'mega', item: 'chandelurite' } },
  'Grimsley': { team: [637, 510, 553, 625, 630, 560], gimmick: { type: 'mega', item: 'scraftinite' } },
  'Caitlin': { team: [625, 518, 561, 579, 475, 576], gimmick: { type: 'dmax' } },
  'Marshal': { team: [561, 609, 538, 539, 620, 534], gimmick: { type: 'z', item: 'fightiniumz' } },
  'Iris': { team: [635, 621, 567, 306, 131, 612], gimmick: { type: 'tera', tera: 'Dragon' } },
} };
const TOWER_BERRIES = BERRY_LIST.map(([id]) => id);
function shuffled(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) { const j = RNG.int(0, i); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// Opponents only come from the regions the player has finished: gen is the newest one's number.
const towerRegions = (gen) => Object.values(REGIONS).filter((r) => r.gen <= gen);
// Everyone who can be a boss, by name: { role: 'gym', 'four' or 'champion', sprite, team, gimmick }. Who is in several regions
// (Koga, Bruno, Lance) is there once, as in the newest one.
function towerBosses(gen = 1) {
  const all = {};
  for (const r of towerRegions(gen)) for (const [role, list] of [['gym', r.gyms], ['four', r.four], ['champion', [r.champion]]]) {
    for (const f of list) all[f.leader] = { ...all[f.leader], role, sprite: f.sprite || f.leader, ...(TOWER_BOSSES[r.id] || {})[f.leader] };
  }
  return all;
}
// Sets 1-4: gym leaders. 5 and 6: the Elite Four. 7: a Champion. Then everyone in turn, in a new order each time.
function towerBossName(set, seed, gen = 1) {
  const bosses = towerBosses(gen), all = Object.keys(bosses), only = (role) => all.filter((n) => bosses[n].role === role);
  const order = (tag, list) => withRng(seededRng(`tower-${seed}-${tag}`), () => shuffled(list));
  if (set <= 4) return order('gyms', only('gym'))[set - 1];
  if (set <= 6) return order('four', only('four'))[set - 5];
  if (set === 7) return order('champions', only('champion'))[0];
  const round = Math.floor((set - 8) / all.length), at = (set - 8) % all.length;
  const list = order('all' + round, all);
  if (list[0] === towerBossName(8 + round * all.length - 1, seed, gen)) list.push(list.shift()); // never twice in a row
  return list[at];
}

// ---------- Movesets and items ----------
// Useful status moves, best first: for a physical attacker, a special one, a bulky Pokémon, and anyone.
const TOWER_STATUS = {
  atk: ['shellsmash', 'dragondance', 'swordsdance', 'bulkup'], spa: ['shellsmash', 'quiverdance', 'nastyplot', 'calmmind'],
  bulky: ['recover', 'softboiled', 'slackoff', 'roost', 'moonlight', 'synthesis', 'stealthrock', 'toxic'],
  any: ['spore', 'sleeppowder', 'lovelykiss', 'willowisp', 'thunderwave', 'hypnosis', 'taunt'],
};
const towerBulk = (id) => { const b = POKEMON[id].base; return b.hp + b.def + b.spd; };
const TOWER_SKIP = ['dreameater', 'snore', 'lastresort', 'belch', 'focuspunch', 'futuresight', 'doomdesire', 'suckerpunch', 'fakeout', 'fling', 'steelbeam', 'poltergeist'];
// Every move a Pokémon can know at a level, by level-up or TM.
function movesToPlan(id, level) {
  const learns = new Set(learnsetOf(id).filter(([lv]) => lv <= level).map(([, m]) => m));
  for (const [n, m] of TM_LIST) if (n <= OFFICIAL_TMS && tmNumbersOf(id).has(n)) learns.add(m); // the others would change how hard the Tower is
  return learns;
}
const plannable = (id, level) => [...movesToPlan(id, level)].map((m) => MOVES[m]).filter((m) => m.cat !== 'X' && m.pow >= 40 && !m.charge && !m.recharge && !m.selfdestruct
  && !m.lock && !m.ohko && !TOWER_SKIP.includes(m.id)); // the attacks worth having
// A planned moveset: the best attack of each of its types, a status move that suits it, and attacks that hit what those don't.
// It keeps to the Pokémon's better attacking stat where it can. cover: prefer moves that are super effective against types
// the others don't hit. Only gym leaders ask for it: the Tower never had it, and its difficulty was measured without.
// stats: base stats to plan with, if not its own (a Mega form's).
function plannedMoves(id, level, attacksOnly = false, { cover = false, stats } = {}) {
  const learns = movesToPlan(id, level);
  const { types } = POKEMON[id], base = stats || POKEMON[id].base, main = base.atk >= base.spa ? 'atk' : 'spa';
  const attacks = plannable(id, level);
  const list = []; // the moves picked so far
  const hits = (t) => (cover ? TYPE_CHART[t].x2 : []); // the types it's super effective against
  const value = (m) => {
    const stat = m.cat === 'P' ? 'atk' : 'spa', weakens = m.stat && m.stat.who === 'self' && m.stat.ch[stat] < 0; // like Overheat
    const chosen = list.filter((x) => x.cat !== 'X'), covered = new Set(chosen.flatMap((x) => hits(x.type)));
    return m.pow * Math.min(3, m.hits || 1) * ((m.acc || 100) / 100) * (types.includes(m.type) ? 1.5 : 1) * base[stat] * (stat === main ? 1 : 0.6)
      * (weakens ? 0.7 : 1) * (1 + 0.4 * hits(m.type).filter((t) => !covered.has(t)).length) * (chosen.some((x) => x.type === m.type) ? 0.3 : 1);
  };
  const add = (from) => { const m = from.filter((x) => !list.includes(x)).sort((x, y) => value(y) - value(x))[0]; if (m) list.push(m); return !!m; };
  for (const t of types) add(attacks.filter((m) => m.type === t));
  if (!attacksOnly) {
    const fits = [...TOWER_STATUS[main], ...(towerBulk(id) >= 250 ? TOWER_STATUS.bulky : []), ...TOWER_STATUS.any].filter((m) => learns.has(m)).slice(0, 2);
    if (fits.length) list.push(MOVES[RNG.pick(fits)]);
  }
  while (list.length < 4 && (add(attacks) || add([...learns].map((m) => MOVES[m]))));
  return list.map((m) => ({ id: m.id, pp: m.pp }));
}
// The battle items that suit a Pokémon. known: its moves, if they're already fixed.
function towerItemsFor(id, known) {
  const { base } = POKEMON[id], bulk = towerBulk(id), phys = base.atk >= base.spa, power = Math.max(base.atk, base.spa);
  const attacks = known ? known.map((m) => MOVES[m.id]).filter((m) => m.cat !== 'X') : null, noStatus = !known || attacks.length === known.length;
  const main = !attacks || attacks.every((m) => (m.cat === 'P') === phys);
  return [bulk >= 240 && 'leftovers', base.def >= 95 && 'rockyhelmet', bulk >= 240 && noStatus && 'assaultvest', bulk <= 215 && 'focussash',
    power >= 90 && 'lifeorb', power >= 80 && (!attacks || new Set(attacks.map((m) => m.type)).size >= 3) && 'expertbelt',
    power >= 95 && noStatus && main && (phys ? 'choiceband' : 'choicespecs'), power >= 90 && base.spe >= 65 && base.spe <= 105 && noStatus && 'choicescarf'].filter(Boolean);
}

// Gives a gym leader's team what fits it: a battle item each, unless it holds one already, planned moves and training.
function gearTeam(mons, evs) {
  const taken = new Set(mons.map((m) => m.item)), given = new Map();
  // Everyone gets the first one that suits them and is free. If all of theirs are gone, someone who has one of them takes another.
  const give = (m, tried) => {
    const fits = towerItemsFor(m.id), free = fits.find((k) => !taken.has(k));
    if (free) { m.item = free; taken.add(free); given.set(free, m); return true; }
    for (const k of fits) {
      if (!given.has(k) || tried.has(k)) continue;
      tried.add(k);
      if (give(given.get(k), tried)) { m.item = k; given.set(k, m); return true; }
    }
    return false;
  };
  for (const m of mons) if (!m.item) { m.item = null; give(m, new Set()); }
  for (const m of mons) {
    m.moves = plannedMoves(m.id, m.level, !!m.item && !!(ITEMS[m.item].choice || ITEMS[m.item].noStatus), { cover: true, stats: MEGA_FORMS[m.item] && MEGA_FORMS[m.item].base });
    trainBoss(m, evs);
  }
  return mons;
}

// ---------- Opponents ----------
// Up to six different species (or size), no two with the same first type, and never a legendary or one without a real attack (Wobbuffet).
const canAttack = (p) => learnsetOf(p.id).some(([, m]) => MOVES[m].pow > 0);
function towerSpecies(pool, gen, size = 6) {
  const out = [], used = new Set();
  for (const p of shuffled(POKEMON.slice(1).filter((x) => x.gen <= gen && !x.legendary && canAttack(x) && TOWER_POOLS[pool](x, gen)))) {
    if (used.has(p.types[0])) continue;
    used.add(p.types[0]); out.push(p.id);
    if (out.length === size) break;
  }
  return out;
}
// A gimmick for a normal opponent. Its Pokémon goes last in the team.
function towerGimmick(ids) {
  const stones = Object.entries(MEGA_FORMS).filter(([, f]) => ids.includes(f.species));
  const type = RNG.pick([...(stones.length ? ['mega'] : []), 'z', 'dmax', 'tera']);
  const toEnd = (id) => { ids.splice(ids.indexOf(id), 1); ids.push(id); };
  if (type === 'mega') { const [item, form] = RNG.pick(stones); toEnd(form.species); return { type, item }; }
  if (type === 'z') return { type, item: Z_CRYSTAL_OF_TYPE[POKEMON[ids[ids.length - 1]].types[0]] };
  return { type };
}
// The opponent after `won` wins, with size Pokémon: { cls, name, sprite, role, boss, smart, gimmick, team }.
function towerFoe(won, seed, starterId, gen = 1, size = TOWER_TEAM.single) {
  const last = size - 1, set = towerSetOf(won), rules = towerRules(set), boss = isTowerBoss(won);
  return withRng(seededRng(`tower-${seed}-${won}`), () => {
    let who, ids, gimmick = null;
    if (boss) {
      const name = towerBossName(set, seed, gen), b = towerBosses(gen)[name];
      ids = (b.team || championTeam(starterId).map(([id]) => id)).slice(-size);
      gimmick = b.gimmick;
      who = { name, sprite: b.sprite, role: b.role };
    } else {
      ids = towerSpecies(rules.pool, gen, size);
      if (rules.gimmick) gimmick = towerGimmick(ids);
      const ace = rules.smart && RNG.chance(50), cls = ace ? 'Ace Trainer' : RNG.pick(towerRegions(gen).flatMap((r) => r.places.flatMap((l) => l.trainers)));
      who = { cls, name: RNG.pick(TRAINER_NAMES), sprite: ace ? RNG.pick(['Ace Trainer', 'Ace Trainer F']) : cls };
    }
    const taken = new Set(gimmick && gimmick.item ? [gimmick.item] : []);
    const team = ids.map((id, i) => {
      const mon = createPokemon(id, rules.level, { strong: rules.ivs === 'strong', ability: bossAbility(id, gen) ? abilitySlotFor(id, bossAbility(id, gen)) : null });
      ensureAttack(mon);
      if (rules.ivs === 'best') for (const k of STAT_KEYS) mon.ivs[k] = MAX_IV;
      if (gimmick && i === last && gimmick.item) mon.item = gimmick.item;
      else {
        const fits = rules.items === 'battle' ? towerItemsFor(id, rules.planned ? null : mon.moves).filter((k) => !taken.has(k)) : [];
        mon.item = RNG.pick(fits.length ? fits : TOWER_BERRIES.filter((k) => !taken.has(k)));
        taken.add(mon.item);
      }
      if (rules.planned) mon.moves = plannedMoves(id, rules.level, !!(ITEMS[mon.item].choice || ITEMS[mon.item].noStatus));
      if (gimmick && i === last && gimmick.type === 'z') ensureZAttack(mon, mon.item);
      if (gimmick && i === last && gimmick.gmax) mon.gmax = true;
      if (rules.evs) trainBoss(mon, rules.evs); else { mon.stats = calcStats(mon); mon.hp = mon.stats.hp; }
      mon.ball = 'ultraball';
      return mon;
    });
    return { ...who, boss, smart: !!rules.smart, gimmick: gimmick && { ...gimmick, slot: last }, team };
  });
}

// ---------- Your team ----------
// Why these Pokémon can't enter, as keys of TOWER_PROBLEM. An empty list means they can.
const TOWER_PROBLEM = {
  size: 'You need 6 Pokémon in your party.', legendary: "Legendary Pokémon can't enter.",
  species: "You can't bring two of the same Pokémon.", item: 'Two of your Pokémon hold the same item.',
  four: 'You need 4 Pokémon in your party that may enter together.',
};
// Double battles: you choose four of your party. Whether two of them can't go together, and whether there are four that can.
const towerClash = (a, b) => a.id === b.id || (!!a.item && a.item === b.item);
const towerAllowed = (party) => party.filter((m) => !POKEMON[m.id].legendary);
function towerHasFour(party) {
  const more = (chosen, rest) => chosen.length === TOWER_TEAM.double
    || rest.some((m, i) => !chosen.some((x) => towerClash(x, m)) && more([...chosen, m], rest.slice(i + 1)));
  return more([], towerAllowed(party));
}
// Double battles are for players who have finished a region that has them (Hoenn is the first).
const towerHasDoubles = (gen) => towerRegions(gen).some((r) => r.doubles);
function towerProblems(party) {
  const twice = (list) => new Set(list).size !== list.length;
  return [party.length !== 6 && 'size', party.some((m) => POKEMON[m.id].legendary) && 'legendary',
    twice(party.map((m) => m.id)) && 'species', twice(party.map((m) => m.item).filter(Boolean)) && 'item'].filter(Boolean);
}
// A copy at Lv 50 with full HP and PP. The Tower only ever changes copies, so the real Pokémon and their items stay as they are.
function towerCopy(mon) {
  const c = JSON.parse(JSON.stringify(mon));
  c.level = TOWER_LEVEL;
  healMon(c);
  return c;
}
