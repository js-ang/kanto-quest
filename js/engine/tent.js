// The Battle Tent: Hoenn's signature place (GAME_DESIGN.md section 5). Its three tents and prizes are TENT in js/data/hoenn.js,
// the visit is in js/ui/tent.js. Here are the rules of battle of two of them (Battle's `rules`), as in Emerald:
// 'palace' (Verdanturf): Pokémon pick their own moves by their nature. 'arena' (Fallarbor): no switching, and after three
// turns a judge decides. In Slateport's tent the battles are normal ones, with rental Pokémon.

// ---------- Verdanturf: how a nature picks ----------
// Chance in % of an attack and of a defensive move (one the Pokémon uses on itself): first with half of its HP or more, then
// with less. What is left is the chance of a support move, one that works on the foe without damage.
const PALACE_NATURES = {
  hardy: [61, 7, 61, 7], lonely: [20, 25, 84, 8], brave: [70, 15, 32, 60], adamant: [38, 31, 70, 15], naughty: [20, 70, 70, 22],
  bold: [30, 20, 32, 58], docile: [56, 22, 56, 22], relaxed: [25, 15, 75, 15], impish: [69, 6, 28, 55], lax: [35, 10, 29, 6],
  timid: [62, 10, 30, 20], hasty: [58, 37, 88, 6], serious: [34, 11, 29, 11], jolly: [35, 5, 35, 60], naive: [56, 22, 56, 22],
  modest: [35, 45, 34, 60], mild: [44, 50, 34, 6], quiet: [56, 22, 56, 22], bashful: [30, 58, 30, 58], rash: [30, 13, 27, 6],
  calm: [40, 50, 25, 62], gentle: [18, 70, 90, 5], sassy: [88, 6, 22, 20], careful: [42, 50, 42, 5], quirky: [56, 22, 56, 22],
};
// What it says when its HP falls below half and it starts to pick differently.
const PALACE_MOOD = {
  glint: ['lonely', 'adamant', 'naughty', 'relaxed', 'hasty', 'gentle'], position: ['brave', 'bold', 'impish', 'jolly', 'modest', 'calm'],
  growl: ['lax', 'timid', 'mild', 'rash', 'sassy', 'careful'],
};
// Moves that depend on what the foe does count as support, although they do damage.
const PALACE_SUPPORT = new Set(['counter', 'mirrorcoat', 'metalburst', 'comeuppance', 'bide']);

// ---------- Fallarbor: the judge ----------
const ARENA_TURNS = 3;
const ARENA_TIMID = new Set(['protect', 'detect', 'endure', 'spikyshield', 'fakeout']); // they cost a point of Mind
const ARENA_PASSIVE = new Set(['counter', 'mirrorcoat', 'bide']); // they give none

Object.assign(Battle.prototype, {
  // ----- Palace -----
  // 'attack', 'defense' or 'support'.
  palaceKind(mv) {
    if (mv.calls || PALACE_SUPPORT.has(mv.id) || mv.target === 'foeSide') return 'support';
    if (mv.cat !== 'X') return 'attack';
    return this.targetsFoe(mv) ? 'support' : 'defense';
  },
  // The move a Pokémon picks by itself. If it has none of the kind it wants, it takes any move or does nothing (dazed).
  palaceAction(side) {
    const usable = this.usableMoves(side), v = this.sides[side].vol, mon = this.active(side), foe = this.foe(side);
    if (!usable.length || v.encore) return this.checkChoice(side, { type: 'move', idx: usable.length ? usable[0] : -1 });
    const [attack, defense] = PALACE_NATURES[mon.nature].slice(mon.hp * 2 < mon.stats.hp ? 2 : 0);
    const roll = RNG.int(1, 100), kind = roll <= attack ? 'attack' : roll <= attack + defense ? 'defense' : 'support';
    const mvOf = (i) => MOVES[this.movesOf(side)[i].id], can = usable.filter((i) => this.palaceKind(mvOf(i)) === kind);
    if (!can.length) return RNG.chance(50) ? { type: 'move', idx: usable[0], dazed: true } : { type: 'move', idx: RNG.pick(usable) };
    if (kind !== 'attack') {
      const good = can.filter((i) => !this.aiFails(side, foe, mvOf(i)));
      return { type: 'move', idx: RNG.pick(good.length ? good : can) };
    }
    const value = (i) => { const h = this.aiHit(side, foe, this.abilityMove(side, this.moveFor(side, i))); return h.dmg * h.acc * (0.85 + RNG.next() * 0.3); };
    const best = () => can.map((i) => [i, value(i)]).sort((a, b) => b[1] - a[1])[0][0];
    return { type: 'move', idx: this.team(side) === 'e' ? this.foeView(best) : best() };
  },
  // The first time its HP falls below half.
  palaceMoods() {
    for (const side of this.spots) {
      const mon = this.active(side), v = this.sides[side].vol;
      if (mon.hp <= 0 || mon.hp * 2 >= mon.stats.hp || v.mood) continue;
      v.mood = true;
      const mood = Object.keys(PALACE_MOOD).find((k) => PALACE_MOOD[k].includes(mon.nature)), who = this.label(side);
      this.msg(mood === 'glint' ? T`A glint appears in ${this.lower(side)}'s eyes!` : mood === 'position' ? T`${who} is getting into position!`
        : mood === 'growl' ? T`${who} began growling deeply!` : T`${who} is eager for more!`);
    }
  },

  // ----- Arena -----
  // Three turns between the same two Pokémon are a round. It starts anew when someone new comes in.
  arenaStart() {
    const side = (s) => ({ mind: 0, skill: 0, hp: Math.max(1, this.active(s).hp) });
    this.arena = { turn: 0, p: side('p'), e: side('e') };
  },
  // Points for the move that was just used. told: the events since it began.
  arenaNote(side, told) {
    const mine = this.arena[side], used = told.filter((e) => (e.t === 'attack' || e.t === 'chargeup') && e.side === side);
    if (!used.length) return; // it couldn't move
    const id = used[0].move, mv = MOVES[id], last = used[used.length - 1];
    if (ARENA_TIMID.has(id)) mine.mind--; else if (mv && mv.cat !== 'X' && !ARENA_PASSIVE.has(id)) mine.mind++;
    if (last.t === 'chargeup' || last.result === 'blocked') return;
    if (last.result !== 'hit') { mine.skill -= told.some((e) => e.t === 'ability' && e.side !== side) ? 3 : 2; return; }
    if (STALL_MOVES.has(id)) return;
    const hit = told.find((e) => e.t === 'hit' && e.side !== side), eff = hit ? hit.eff : 1;
    mine.skill += eff > 1 ? 2 : eff < 1 ? -1 : 1;
  },
  // At the end of a turn. Whoever the judge puts second faints; if nobody is ahead, both do.
  arenaTurn() {
    if (!this.up('p') || !this.up('e')) return;
    if (++this.arena.turn < ARENA_TURNS) return;
    const { p, e } = this.arena, body = (s) => Math.floor((this.active(s).hp * 100) / this.arena[s].hp);
    const row = (key, a, b) => ({ key, p: a > b ? 2 : a === b ? 1 : 0, e: b > a ? 2 : a === b ? 1 : 0 });
    const rows = [row('mind', p.mind, e.mind), row('skill', p.skill, e.skill), row('body', body('p'), body('e'))];
    const sum = (s) => rows.reduce((n, r) => n + r[s], 0), mine = sum('p'), theirs = sum('e');
    this.msg(T('Three turns are over! The judge decides.'));
    this.push({ t: 'judge', rows, p: mine, e: theirs, names: { p: monName(this.active('p')), e: monName(this.active('e')) } });
    this.msg(mine === theirs ? T`${mine} to ${theirs}: it's a draw! Both Pokémon are out.`
      : T`${Math.max(mine, theirs)} to ${Math.min(mine, theirs)}: ${this.label(mine > theirs ? 'p' : 'e')} wins the round!`);
    for (const s of ['p', 'e']) if ((s === 'p' ? mine <= theirs : theirs <= mine)) { this.active(s).hp = 0; this.hpEvent(s); }
    this.lastActor = 'p'; // a draw between the last two is a loss
    this.faintCheck();
  },
});

// ---------- Who fights ----------
const tentLevel = (party) => teamLevel(party.reduce((s, m) => s + m.level, 0) / party.length);
// Your Pokémon that may enter, for the tents without rentals.
const tentAllowed = (party) => party.filter((m) => !POKEMON[m.id].legendary);
const tentHasTeam = (party) => new Set(tentAllowed(party).map((m) => m.id)).size >= TENT.team;
// Which tent it is today. Without three different Pokémon of your own it is always the one that lends them.
const rollTent = (party) => (tentHasTeam(party) ? RNG.pick(Object.keys(TENT.tents)) : Object.keys(TENT.tents).find((k) => TENT.tents[k].rental));
// The Pokémon the tent and its trainers have at a level: Hoenn's, as evolved as they can be, and none too weak for the level.
function tentPool(level) {
  const { gen } = REGIONS[TENT.region];
  const can = regionSpecies(TENT.region).filter((p) => !p.legendary && canAttack(p) && fitLevel(p, level, gen) === level
    && !evolutionsUpTo(p, gen).some((e) => fitLevel(POKEMON[e.to], level, gen) === level)).sort((a, b) => b.bst - a.bst);
  const strong = can.filter((p) => p.bst >= teamFloor(level));
  return strong.length >= 20 ? strong : can.slice(0, 20);
}
// n different ones, none of the species in `not`. planned: with moves that suit them, once they are strong enough.
function tentMons(n, level, not = [], planned = false) {
  const out = [];
  for (const p of shuffled(tentPool(level).filter((x) => !not.includes(x.id)))) {
    const mon = createPokemon(p.id, level);
    if (planned && level >= 40) mon.moves = plannedMoves(p.id, level);
    if (!mon.moves.some((m) => MOVES[m.id].pow > 0)) continue; // too young to have an attack
    mon.item = RNG.pick(TOWER_BERRIES);
    out.push(mon);
    if (out.length === n) break;
  }
  return out;
}
// The trainer of battle i, with a team that has none of the species you use.
function tentFoe(tent, level, mine) {
  const cls = RNG.pick(REGIONS[TENT.region].places.flatMap((l) => l.trainers));
  return { cls, name: RNG.pick(TRAINER_NAMES), team: tentMons(TENT.team, level, mine.map((m) => m.id), true) };
}
// Only copies fight, so your own Pokémon and their items stay as they are.
function tentCopy(mon) { const c = JSON.parse(JSON.stringify(mon)); healMon(c); return c; }
