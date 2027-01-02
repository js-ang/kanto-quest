// Core helpers: random numbers, creating Pokémon, stats, experience, evolution, encounters, trainers.

const RNG = {
  next: Math.random,
  int(a, b) { return a + Math.floor(this.next() * (b - a + 1)); },
  chance(pct) { return this.next() * 100 < pct; },
  pick(arr) { return arr[Math.floor(this.next() * arr.length)]; },
  weighted(items, weightFn) {
    const total = items.reduce((s, it) => s + weightFn(it), 0);
    let r = this.next() * total;
    for (const it of items) { r -= weightFn(it); if (r <= 0) return it; }
    return items[items.length - 1];
  },
};

// Small seeded RNG so a location's trainers stay the same every time you visit.
function seededRng(seedStr) {
  let h = 1779033703;
  for (let i = 0; i < seedStr.length; i++) h = Math.imul(h ^ seedStr.charCodeAt(i), 3432918353), h = (h << 13) | (h >>> 19);
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
    const t = (h ^= h >>> 16) >>> 0;
    return t / 4294967296;
  };
}
function withRng(rngFn, fn) {
  const prev = RNG.next; RNG.next = rngFn;
  try { return fn(); } finally { RNG.next = prev; }
}

let _uid = Date.now();
// Medium-fast experience curve.
function xpForLevel(lv) { return lv <= 1 ? 0 : lv * lv * lv; }

// ---------- Natures, IVs and EVs ----------
const MAX_IV = 31, MAX_EV = 252, MAX_EVS = 510; // EVs: in one stat, and in all six together
const rollNature = () => RNG.pick(Object.keys(NATURES));
// Pokémon from before natures existed get one from their uid, so it's the same every time and on every device.
const natureFromUid = (uid) => withRng(seededRng('nature-' + uid), rollNature);
// A Mint changes which stats rise and fall (mon.mint), not the nature itself.
const natureEffect = (mon) => NATURES[mon.mint || mon.nature] || NATURES.hardy;
// Bottle Caps make an IV count as 31 (mon.hyper lists those stats).
const ivOf = (mon, k) => ((mon.hyper || []).includes(k) ? MAX_IV : mon.ivs[k]);
const noEvs = () => ({ hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 });
const evOf = (mon, k) => (mon.evs ? mon.evs[k] : 0);
const evTotal = (mon) => STAT_KEYS.reduce((s, k) => s + evOf(mon, k), 0);
const evRoom = (mon, k) => Math.max(0, Math.min(MAX_EV - evOf(mon, k), MAX_EVS - evTotal(mon)));
// Adds EVs to a stat (or takes them off if n is negative), within the limits. Its stats follow with updateStats.
function addEvs(mon, k, n) {
  mon.evs = mon.evs || noEvs();
  mon.evs[k] = Math.max(0, mon.evs[k] + Math.min(n, evRoom(mon, k)));
}
// The EVs for defeating a Pokémon: its species' own, plus 8 with a Power item.
function gainEvs(mon, defeatedId) {
  for (const [k, n] of Object.entries(POKEMON[defeatedId].evs)) addEvs(mon, k, n);
  if (mon.item && ITEMS[mon.item].power) addEvs(mon, ITEMS[mon.item].power, POWER_EVS);
  updateStats(mon);
}
// Works its stats out again. HP moves along with max HP, but nobody faints or wakes up from it.
function updateStats(mon) {
  const old = mon.stats.hp;
  mon.stats = calcStats(mon);
  if (mon.hp > 0) mon.hp = Math.max(1, Math.min(mon.stats.hp, mon.hp + mon.stats.hp - old));
}
// Gym leaders and the League train their Pokémon: a nature that fits its moves, and EVs in its better attacking stat and
// in Speed (HP if it's slow). evs: how many in each of the two.
const BOSS_FAST = 80; // base Speed from which it trains Speed
const bossEvs = (badges) => 18 * badges; // badges: how many you need to get to this boss (picked from the balance sim)
function trainBoss(mon, evs) {
  const { base, types } = POKEMON[mon.id];
  const hits = mon.moves.map((m) => MOVES[m.id]).filter((m) => m.cat !== 'X');
  const best = (cat, k) => Math.max(0, ...hits.filter((m) => m.cat === cat).map((m) => (m.pow || 60) * (types.includes(m.type) ? 1.5 : 1))) * base[k];
  const P = best('P', 'atk'), Sp = best('S', 'spa');
  const main = P || Sp ? (P >= Sp ? 'atk' : 'spa') : base.atk >= base.spa ? 'atk' : 'spa';
  const other = main === 'atk' ? 'spa' : 'atk', mixed = P > 0 && Sp > 0, fast = base.spe >= BOSS_FAST;
  const down = !mixed ? other : !fast ? 'spe' : base.def < base.spd ? 'def' : 'spd';
  mon.nature = Object.keys(NATURES).find((n) => NATURES[n].up === main && NATURES[n].down === down);
  mon.evs = { ...noEvs(), [main]: evs, [fast ? 'spe' : 'hp']: evs };
  mon.stats = calcStats(mon);
  mon.hp = mon.stats.hp;
}

// A Mega-Evolved Pokémon (mon._mega = stone id) uses its Mega form's base stats, and a
// Dynamaxed one (mon._dmax) has double max HP. Both last only for the battle.
const baseOf = (mon) => (mon._mega ? MEGA_FORMS[mon._mega].base : speciesBase(mon));
function calcStats(mon) {
  const b = baseOf(mon);
  const L = mon.level, { up, down } = natureEffect(mon);
  const s = {};
  for (const k of STAT_KEYS) {
    const core = Math.floor(((2 * b[k] + ivOf(mon, k) + Math.floor(evOf(mon, k) / 4)) * L) / 100);
    s[k] = k === 'hp' ? core + L + 10 : Math.floor(((core + 5) * (k === up ? 110 : k === down ? 90 : 100)) / 100);
  }
  if (b.hp === 1) s.hp = 1; // Shedinja
  else if (mon._dmax) s.hp *= 2;
  if (mon._raid) s.hp *= mon._raid; // tera-den.js
  return s;
}

// Moves a species knows at a level: the last 4 it learned. Evolution moves count as learned at the
// level the species evolves at.
function defaultMoves(id, level) {
  const evoLv = evoMoveLevel(id);
  const list = learnsetOf(id).map(([lv, m]) => [lv === 0 ? Math.min(evoLv, level) : lv, m]).sort((x, y) => x[0] - y[0]);
  const known = list.filter(([lv]) => lv <= level).map(([, m]) => m);
  return [...new Set(known)].slice(-4).map((m) => ({ id: m, pp: MOVES[m].pp }));
}

function createPokemon(id, level, opts = {}) {
  const ivs = {};
  for (const k of STAT_KEYS) ivs[k] = opts.strong ? RNG.int(20, 31) : RNG.int(0, 31);
  const mon = { uid: ++_uid, id, level, xp: xpForLevel(level), ivs, evs: noEvs(), nature: rollNature(), moves: defaultMoves(id, level), status: null, slp: 0, item: null,
    ability: opts.ability != null ? opts.ability : opts.noHidden ? rollAbilitySlot(id, 0) : rollAbilitySlot(id), gender: rollGender(id) };
  const shapes = SHAPES[id], shape = shapes && RNG.int(0, shapes.length); // Unown's letter, Burmy's cloak, Shellos's color: each is equally likely
  if (shape) mon.shape = shapes[shape - 1];
  if (learnKey(mon) !== id) mon.moves = defaultMoves(learnKey(mon), level);
  mon.stats = calcStats(mon);
  mon.hp = mon.stats.hp;
  return mon;
}

// Shiny Pokémon only look different (mon.shiny). Each has a chance of 1 in SHINY_ODDS. charm: the Shiny Charm makes it three
// times as good, for wild ones. Rolled when a battle starts (startBattle) and for your first Pokémon (newCarried), not in
// createPokemon, so the trainers made from a seed stay the same.
const SHINY_ODDS = 4096, SHINY_CHARM = 3;
function rollShiny(mon, charm = false) {
  if (RNG.int(1, SHINY_ODDS) <= (charm ? SHINY_CHARM : 1)) mon.shiny = true;
  return mon;
}

// The ball a Pokémon lives in: the one it was caught with. Your first Pokémon, and those caught before this was kept, have a Poké Ball.
const ballOf = (mon) => (mon.ball && ITEMS[mon.ball] ? mon.ball : 'pokeball');
// Trainers use better balls the further you are: badges: how many you need to get to them.
const trainerBall = (badges) => (badges >= 5 ? 'ultraball' : badges >= 2 ? 'greatball' : 'pokeball');

function monName(mon) { return mon._mega ? MEGA_FORMS[mon._mega].name : POKEMON[mon.id].name; }

function healMon(mon) {
  mon.stats = calcStats(mon);
  mon.hp = mon.stats.hp;
  mon.status = null; mon.slp = 0;
  for (const m of mon.moves) m.pp = MOVES[m.id].pp;
}

// Experience a defeated Pokémon gives.
function xpYield(defeated, trainer) {
  const p = POKEMON[defeated.id];
  return Math.max(1, Math.floor(((p.bst / 3) * defeated.level / 7) * (trainer ? 1.5 : 1)));
}

// Adds XP. Returns a list of events: {levelUp: n} and {learn: moveId}. Moves are learned automatically
// when there's room; otherwise they're returned as {learnPending: moveId} for the UI to ask about.
// cap: the level cap. XP past it is lost.
function gainXp(mon, amount, cap = 100) {
  const events = [];
  cap = Math.min(100, cap);
  if (mon.level >= cap) return events;
  mon.xp = Math.min(mon.xp + amount, xpForLevel(cap));
  while (mon.level < cap && mon.xp >= xpForLevel(mon.level + 1)) {
    const oldMax = mon.stats.hp;
    mon.level++;
    mon.stats = calcStats(mon);
    mon.hp = Math.min(mon.stats.hp, mon.hp + (mon.stats.hp - oldMax));
    events.push({ levelUp: mon.level });
    for (const [lv, m] of learnsetOf(learnKey(mon))) {
      if (lv !== mon.level || mon.moves.some((x) => x.id === m)) continue;
      if (mon.moves.length < 4) { mon.moves.push({ id: m, pp: MOVES[m].pp }); events.push({ learn: m }); }
      else events.push({ learnPending: m });
    }
  }
  return events;
}

// The newest generation the player has: that of their latest region (enterGame in common.js). An evolution from a later
// region doesn't work yet.
let openGen = 1;
const evolutionsOf = (id, gen = openGen) => evolutionsUpTo(POKEMON[id], gen);
// Tyrogue's evolution depends on which of its Attack and Defense is higher: '>', '<' or '='.
const atkDefSign = (mon) => (mon.stats.atk > mon.stats.def ? '>' : mon.stats.atk < mon.stats.def ? '<' : '=');
// Wurmple becomes Silcoon or Cascoon: which one is settled for each of them when it's met.
const halfOf = (mon) => (mon.uid % 2) + 1;
// Some evolutions are only for one gender (Combee, Burmy, Gallade, Froslass).
const rightGender = (e, mon) => !e.gender || e.gender === mon.gender;
// Level-based evolution target (or null). `extra` ones aren't what it becomes, see shedOf.
function levelEvolution(mon) {
  const e = evolutionsOf(mon.id).find((x) => x.level && mon.level >= x.level && !x.extra && (!x.atkDef || x.atkDef === atkDefSign(mon)) && (!x.half || x.half === halfOf(mon)) && rightGender(x, mon));
  return e ? e.to : null;
}
// Evolutions name their item in English ('Fire Stone', "King's Rock"); its id is firestone, kingsrock.
const stoneId = (name) => name.toLowerCase().replace(/[^a-z]/g, '');
function stoneEvolution(mon, itemId) {
  const e = evolutionsOf(mon.id).find((x) => x.item && stoneId(x.item) === itemId && rightGender(x, mon));
  return e ? e.to : null;
}
function evolve(mon, toId) {
  const hpLost = mon.stats.hp - mon.hp;
  mon.id = toId;
  if (mon.shape && !(SHAPES[toId] || []).includes(mon.shape)) delete mon.shape; // Mothim has no cloak
  mon.stats = calcStats(mon);
  mon.hp = Math.max(mon.hp > 0 ? 1 : 0, mon.stats.hp - hpLost);
}
// Joins Kyurem with the healthy Reshiram or Zekrom of the party, which waits in mon.joined, or parts them and returns that one. The moves
// of the form come and go. Its HP is the same in every form.
function changeMoves(mon, map) {
  for (const m of mon.moves) if (map[m.id]) { m.id = map[m.id]; m.pp = Math.min(m.pp, MOVES[m.id].pp); }
  mon.moves = mon.moves.filter((m, i) => mon.moves.findIndex((x) => x.id === m.id) === i);
  mon.stats = calcStats(mon);
}
const joinPartner = (form, party) => party.find((m) => m.id === FUSIONS[form].id && m.hp > 0);
function joinKyurem(mon, form, party) {
  const pal = joinPartner(form, party);
  if (!pal || mon.joined) return false;
  party.splice(party.indexOf(pal), 1);
  mon.joined = pal;
  mon.form = form;
  changeMoves(mon, FUSIONS[form].moves);
  return true;
}
function partKyurem(mon) {
  const pal = mon.joined, back = Object.fromEntries(Object.entries(FUSIONS[mon.form].moves).map(([a, b]) => [b, a]));
  delete mon.joined; delete mon.form;
  changeMoves(mon, back);
  return pal;
}
// The Pokémon that appears when this one, which has just evolved from fromId, leaves its shell behind (Nincada: Shedinja), or null.
// It needs a free place in the party and a Poké Ball, and is a copy of the other one, without its item.
function shedOf(mon, fromId, party, bag) {
  const e = evolutionsOf(fromId).find((x) => x.extra);
  if (!e || mon.id === fromId || party.length >= 6 || !(bag.pokeball > 0)) return null;
  const m = createPokemon(e.to, mon.level, { noHidden: true });
  Object.assign(m, { xp: mon.xp, ivs: { ...mon.ivs }, evs: { ...mon.evs }, nature: mon.nature, moves: mon.moves.map((x) => ({ ...x })), ...(mon.hyper ? { hyper: [...mon.hyper] } : {}), ...(mon.mint ? { mint: mon.mint } : {}), ...(mon.shiny ? { shiny: true } : {}) });
  m.stats = calcStats(m);
  m.hp = m.stats.hp;
  return m;
}
// Strongest move the new species can learn at its level that it doesn't know (offered after evolving
// when the species has no evolution moves).
function evolutionMove(mon) {
  const known = new Set(mon.moves.map((m) => m.id));
  const options = learnsetOf(learnKey(mon)).filter(([lv, m]) => lv > 0 && lv <= mon.level && !known.has(m) && MOVES[m].cat !== 'X');
  options.sort((a, b) => MOVES[b[1]].pow - MOVES[a[1]].pow);
  return options.length ? options[0][1] : null;
}
// All moves a Pokémon could relearn at its level.
function relearnableMoves(mon) {
  const known = new Set(mon.moves.map((m) => m.id));
  return [...new Set(learnsetOf(learnKey(mon)).filter(([lv, m]) => lv <= mon.level && !known.has(m)).map(([, m]) => m))];
}

// ---------- Encounters ----------

// How often you meet each rarity, in % of the encounters in a place: Common, Uncommon and Rare Pokémon share these, and
// every Very Rare one has VERY_RARE_CHANCE of its own (wildChances).
const RARITY_SHARE = [60, 30, 9];
const VERY_RARE_CHANCE = 1;
// How often route trainers pick a species: drops steeply as base stat total rises.
function trainerWeight(p) {
  let w = Math.pow(300 / p.bst, 4);
  if (p.rare) w *= 0.3;
  return w;
}

// The families of the Pokémon in loc.wild, without those that only exist above the place's levels or are weaker than minBst.
function familyPool(loc) {
  const { id, gen } = regionOf(loc), root = (p) => { const pre = preEvoOf(p, gen); return pre ? root(POKEMON[pre.id]) : p; };
  const roots = new Set(loc.wild.map((x) => root(POKEMON[x])));
  return regionSpecies(id).filter((p) => roots.has(root(p)) && p.bst >= (loc.minBst || 0) && (loc.wild.includes(p.id) || fitLevel(p, 1, gen) <= loc.levels[1]));
}
// Who a place's trainers have.
const _poolCache = {};
function locationPool(loc) {
  if (_poolCache[loc.id]) return _poolCache[loc.id];
  const pool = loc.species ? loc.species.map((id) => POKEMON[id]) : loc.wild ? familyPool(loc)
    : regionSpecies(regionOf(loc).id).filter((p) => !p.legendary && p.bst <= loc.cap && p.bst >= (loc.minBst || 0) &&
      (!loc.types || p.types.some((t) => loc.types.includes(t))));
  for (const id of loc.extra || []) if (!pool.includes(POKEMON[id])) pool.push(POKEMON[id]);
  return (_poolCache[loc.id] = pool);
}

// The Pokémon you can meet in the wild there: locationPool without the evolved ones. Places with `evolved` keep them,
// but never those of a Very Rare family, Omastar, Kabutops or Eevee's. A place with `wild` lists them itself.
// also: who else lives there with what chance in % ({ 360: 10 }). They aren't in the trainers' teams.
const wildPool = (loc) => { if (loc.wild) return loc.wild.map((id) => POKEMON[id]); const { gen } = regionOf(loc); return [...Object.keys(loc.also || {}).map((id) => POKEMON[id]), ...locationPool(loc).filter((p) => !preEvoOf(p, gen) || (loc.evolved && rarityTier(p, gen) < 3))]; };
const _chanceCache = {};
// Each one's chance in %, as a Map. A place without one of the first three rarities gives its share to its most common one.
function wildChances(loc) {
  if (_chanceCache[loc.id]) return _chanceCache[loc.id];
  const tier = (p) => rarityTier(p, regionOf(loc).gen), fixed = (p) => (loc.also ? loc.also[p.id] : 0);
  const everyone = wildPool(loc), pool = everyone.filter((p) => !fixed(p)), count = RARITY_SHARE.map((_, t) => pool.filter((p) => tier(p) === t).length);
  const share = [...RARITY_SHARE];
  if (loc.rares) for (const t of [0, 1]) share[t] -= ((loc.rares - share[2]) * RARITY_SHARE[t]) / (RARITY_SHARE[0] + RARITY_SHARE[1]);
  if (loc.rares) share[2] = loc.rares;
  const all = share.reduce((s, x) => s + x), have = share.map((x, t) => (count[t] ? x : 0)), first = count.findIndex((n) => n);
  have[first] += all - have.reduce((s, x) => s + x);
  const rest = 100 - VERY_RARE_CHANCE * pool.filter((p) => tier(p) >= 3).length - everyone.reduce((s, p) => s + (fixed(p) || 0), 0);
  return (_chanceCache[loc.id] = new Map(everyone.map((p) => [p, fixed(p) ? fixed(p) : tier(p) >= 3 ? VERY_RARE_CHANCE : ((have[tier(p)] / all) * rest) / count[tier(p)]])));
}

// Raise the level of an evolved Pokémon so it isn't below the level its pre-evolution evolves at.
// gen: that of the region it's met in, which decides whether it has a pre-evolution yet.
function fitLevel(p, level, gen = p.gen) {
  let min = 1;
  for (let pre = preEvoOf(p, gen); pre; pre = preEvoOf(POKEMON[pre.id], gen)) {
    if (pre.level) { min = Math.max(min, pre.level); break; }
    min = Math.max(min, 20);
  }
  return Math.max(level, min);
}

// Rolls a wild Pokémon for a location (never a legendary: see LEGENDS).
// leadAbility: the lead's ability. Static, Magnet Pull and Flash Fire draw their type half the time;
// Hustle, Pressure and Vital Spirit make the area's top level more likely.
const MAGNET_TYPE = { static: 'Electric', magnetpull: 'Steel', flashfire: 'Fire' };
function rollEncounter(loc, leadAbility = null) {
  const chances = wildChances(loc);
  let pool = [...chances.keys()];
  const magnet = MAGNET_TYPE[leadAbility];
  if (magnet && RNG.chance(50)) {
    const typed = pool.filter((x) => x.types.includes(magnet));
    if (typed.length) pool = typed;
  }
  const p = RNG.weighted(pool, (x) => chances.get(x));
  const top = ['hustle', 'pressure', 'vitalspirit'].includes(leadAbility) && RNG.chance(50);
  const level = Math.min(100, fitLevel(p, top ? loc.levels[1] : RNG.int(loc.levels[0], loc.levels[1]), regionOf(loc).gen));
  return createPokemon(p.id, level);
}

// Deterministic route trainers for a location. In regions with double battles (doubles in addRegion), some of those with two
// Pokémon or more fight one.
function locationTrainers(loc) {
  const { doubles } = regionOf(loc);
  return withRng(seededRng('trainers-' + loc.id), () => {
    const pool = locationPool(loc);
    return loc.trainers.map((cls, i) => {
      const size = Math.min(6, 1 + Math.floor((loc.badges + 1) / 3) + (i % 2));
      const team = [];
      for (let k = 0; k < size; k++) {
        const p = RNG.weighted(pool, trainerWeight);
        const lv = Math.min(100, fitLevel(p, loc.levels[1] - 1 + RNG.int(0, 2) + k, regionOf(loc).gen));
        team.push([p.id, lv]);
      }
      return { key: loc.id + '-' + i, cls, name: TRAINER_NAMES[(RNG.int(0, TRAINER_NAMES.length - 1) + i * 7) % TRAINER_NAMES.length], team, ...(doubles && size > 1 && RNG.chance(doubles.trainers) ? { double: true } : {}) };
    });
  });
}

// Who the trainers at the Training Grounds and on the Nugget Bridge can have at a level: Pokémon of every area you've unlocked,
// as evolved as they can be at that level, and with a base stat total of at least teamFloor.
const teamFloor = (level) => Math.min(480, 200 + 3.2 * level);
const teamLevel = (level) => Math.max(2, Math.min(100, Math.round(level)));
function grownPool(badges, champion, level, region = 'kanto') {
  const { places, gen } = REGIONS[region], lv = teamLevel(level), byId = new Map();
  for (const l of places) if (badges >= l.badges && (!l.champion || champion)) for (const p of locationPool(l)) if (fitLevel(p, lv, gen) === lv) byId.set(p.id, p);
  const grown = [...byId.values()].filter((p) => !evolutionsUpTo(p, gen).some((e) => byId.has(e.to))).sort((a, b) => b.bst - a.bst);
  const strong = grown.filter((p) => p.bst >= teamFloor(lv));
  return strong.length >= 6 ? strong : grown.slice(0, 6);
}

// Training Grounds: a team at your team's average level, all different and as big as those of the route trainers.
// more: how many Pokémon to add to that.
function trainingTeam(badges, champion, level, region = 'kanto', more = 0) {
  const size = Math.min(6, 1 + Math.floor((badges + 1) / 3) + more);
  return shuffled(grownPool(badges, champion, level, region)).slice(0, size).map((p) => [p.id, teamLevel(level)]);
}

// Nugget Bridge: the team of trainer i (0 to 4), like those of the Training Grounds. The last two bring one Pokémon more, once
// you have two badges. Every trainer is stronger than the one before: `level` is that trainer's own level, from the team's
// average up to the player's level cap (bridgeLevels in world.js).
const bridgeTeam = (i, badges, champion, level, region = 'kanto') =>
  trainingTeam(badges, champion, level, region, i >= BRIDGE_TRAINERS.length - 2 && badges >= 2 ? 1 : 0);

// A gym leader's team for a rematch. It follows your level cap: the ace is at the cap and the others 1-3 levels below, each
// as evolved as its level allows, and your badges add Pokémon (3 with one badge, 6 from the seventh). Once you're the
// Champion there's no cap, and it's their team from GYM_CHAMPION (`champions` in regions.js). The ace is last.
function gymRematchTeam(i, badges, champion, starterId, region = 'kanto') {
  const { gyms, rematch, champions, gen } = REGIONS[region];
  if (champion) return champions[i].map((id) => [id, REMATCH_LEVEL]);
  const cap = levelCap(badges, false, starterId, region), size = Math.max(gyms[i].team.length, Math.min(6, 2 + Math.ceil(badges / 2)));
  return rematch[i].slice(0, size).map((id, k) => {
    const lv = cap - Math.ceil(k / 2);
    let p = POKEMON[id];
    while (preEvoOf(p, gen) && fitLevel(p, lv, gen) > lv) p = POKEMON[p.preEvo.id];
    return [p.id, lv];
  }).reverse();
}

// The team of the Elite Four (stage 0-3) or the Champion (4) when you defend your title: like the gym leaders', six at Lv 90.
function leagueRematchTeam(stage, starterId, region = 'kanto') {
  const { league, champion } = REGIONS[region];
  return (league[stage] || champion.team(starterId).map(([id]) => id)).map((id) => [id, REMATCH_LEVEL]);
}

// How a leader thinks in a rematch (trainer.smart): the normal AI, the smarter one on about half of the turns, or always.
const rematchSmart = (badges, champion) => (champion || badges >= 7 ? true : badges >= 4 ? 0.5 : false);

// The newest four level-up moves can all be status moves (Medicham at Lv 47-52). A boss and an opponent in the Tower then
// get the newest attack they have learned in place of the oldest of the four.
function ensureAttack(mon) {
  if (mon.moves.some((m) => MOVES[m.id].cat !== 'X')) return;
  const own = learnsetOf(learnKey(mon)).filter(([lv, m]) => lv <= mon.level && MOVES[m].cat !== 'X' && MOVES[m].pow).sort((x, y) => x[0] - y[0]).pop();
  if (own) mon.moves[0] = { id: own[1], pp: MOVES[own[1]].pp };
}

// boss: gym leaders, the League, Ace Trainers and Professor Oak use the abilities in BOSS_ABILITY and trained Pokémon (trainBoss).
// badges: how many you need to get to this trainer. evs: in each of the two stats a boss trains. gen: the boss's region.
function buildTeam(spec, strong, boss = false, badges = 0, evs = bossEvs(badges), gen = 1) {
  return spec.map(([id, lv]) => {
    const slot = boss && bossAbility(id, gen) ? abilitySlotFor(id, bossAbility(id, gen)) : null;
    const mon = createPokemon(id, lv, { strong, ability: slot });
    if (boss) { ensureAttack(mon); trainBoss(mon, evs); }
    mon.ball = trainerBall(badges);
    return mon;
  });
}

// Catching as in Scarlet and Violet. badges: how many the player has; caught: how many species.
// Returns { x, hold, crit }: the catch rate for this throw, the chance that one shake check holds, and the chance of a
// critical capture.
const catchLevel = (badges) => (badges >= 8 ? 100 : 25 + 5 * badges); // above it, wild Pokémon are harder to catch
function catchOdds(mon, ballMult, { badges = 8, caught = 0 } = {}) {
  const max = mon.stats.hp;
  let missing = 0;
  while (mon.level > catchLevel(badges + missing)) missing++;
  const low = mon.level < 13 ? (36 - 2 * mon.level) / 10 : 1;
  const status = mon.status === 'slp' || mon.status === 'frz' ? 2.5 : mon.status ? 1.5 : 1;
  const x = ((3 * max - 2 * mon.hp) * POKEMON[mon.id].catchRate * ballMult * 0.8 ** missing) / (3 * max) * low * status;
  const dex = [[600, 2.5], [450, 2], [300, 1.5], [150, 1], [30, 0.5]].find(([n]) => caught > n);
  return { x, hold: x >= 255 ? 1 : (x / 255) ** (3 / 16), crit: dex ? Math.floor((Math.min(255, x) * dex[1]) / 6) / 256 : 0 };
}
// Throws a ball: { caught, shakes, critical }. All 4 checks must hold, or just 1 in a critical capture.
function tryCatch(mon, ballMult, player) {
  if (ballMult >= 255) return { caught: true, shakes: 3, critical: false };
  const { hold, crit } = catchOdds(mon, ballMult, player);
  const critical = RNG.next() < crit, checks = critical ? 1 : 4;
  let held = 0;
  while (held < checks && RNG.next() < hold) held++;
  return { caught: held === checks, shakes: Math.min(3, held), critical }; // the ball shakes 3 times, the 4th check is the click
}
