// The Tera Den (GAME_DESIGN.md §5): a raid against one strong Pokémon that is Terastallized into the type the player picked.
// A win gives a Tera Shard of that type. Here are who waits there and what is special about a raid Pokémon in battle
// (mon._raid: how many times its normal HP it has). The page is in js/ui/tera-den.js, the shards are in world.js (DEN).

// Strong Pokémon of the regions up to gen, as evolved as they can be and never legendary. Slaking would rest every other turn.
const denPool = (gen) => POKEMON.slice(1).filter((p) => p.gen <= gen && !p.legendary && p.bst >= DEN.minBst && !evolutionsUpTo(p, gen).length
  && canAttack(p) && !SPECIES_ABILITIES[p.id][0].includes('truant'));
// The raid Pokémon is at the level of your strongest one.
const denLevel = (party) => Math.max(...party.map((m) => m.level));
// The move of its Tera type: the best one it can have at its level, or Tera Blast, which takes that type.
function denMove(id, level, type) {
  const { base } = POKEMON[id];
  const worth = (m) => m.pow * ((m.acc || 100) / 100) * (m.id === 'terablast' ? Math.max(base.atk, base.spa) : m.cat === 'P' ? base.atk : base.spa);
  return [MOVES.terablast, ...plannable(id, level).filter((m) => m.type === type)].sort((a, b) => worth(b) - worth(a))[0].id;
}
function denFoe(type, level, gen) {
  const { id } = RNG.pick(denPool(gen)), ability = bossAbility(id, gen);
  const mon = createPokemon(id, level, { ability: ability ? abilitySlotFor(id, ability) : null });
  const first = denMove(id, level, type), rest = plannedMoves(id, level, false, { cover: true }).filter((m) => m.id !== first);
  mon.moves = [{ id: first, pp: MOVES[first].pp }, ...rest.slice(0, 3)];
  for (const k of STAT_KEYS) mon.ivs[k] = MAX_IV;
  mon.teraType = type;
  mon.item = null;
  mon._raid = DEN.hp;
  trainBoss(mon, MAX_EV);
  return mon;
}

Object.assign(Battle.prototype, {
  // What takes or restores a share of max HP counts with a raid Pokémon's normal HP, or Toxic would beat it alone.
  raidShare(mon, amount) { return mon._raid ? amount / mon._raid : amount; },
  // Once, at the end of the turn in which it falls to half its HP: it shakes off what weakens it, and your team's boosts are gone.
  raidBurst() {
    const mon = this.active('e'), v = this.sides.e.vol;
    if (!mon._raid || mon.hp <= 0 || mon.hp * 2 > mon.stats.hp || v.raidBurst) return;
    v.raidBurst = true;
    this.msg(T`${this.label('e')} is overflowing with Terastal energy!`);
    const low = Object.keys(v.stages).filter((k) => v.stages[k] < 0), mine = this.sides.p.vol, high = Object.keys(mine.stages).filter((k) => mine.stages[k] > 0);
    if (low.length || mon.status || v.confused || v.leechSeed || v.curse || v.taunt || v.encore || v.disabled) {
      for (const k of low) v.stages[k] = 0;
      mon.status = null; mon.slp = 0;
      Object.assign(v, { confused: 0, leechSeed: false, curse: false, taunt: 0, encore: null, disabled: null, toxCount: 0 });
      this.msg(T`${this.label('e')} shook off everything that weakened it!`);
    }
    if (high.length && this.up('p')) {
      for (const k of high) mine.stages[k] = 0;
      this.msg(T`${this.label('p')}'s stat boosts were wiped away!`);
    }
    this.push({ t: 'refresh' });
  },
});
