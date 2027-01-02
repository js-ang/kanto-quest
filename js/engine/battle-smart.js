// The smarter trainer AI, for trainers with `smart: true` (or a number: how often they use it, see thinksAhead). Adds methods to Battle (battle.js).
// It plays the next two turns out in a copy of the battle: each of its good options against each of yours, switches
// included. Then it picks what works best against the likely answers. It knows only what it has seen, like the other
// trainers (battle-ai.js): your Pokémon's stats are estimated, moves it hasn't used are guessed from what the species
// can learn, and Pokémon that haven't been out are unknown.

const SMART_LIMITS = { moves: 4, switches: 3, foeMoves: 4, foeSwitches: 2, laterMoves: 3, laterFoeMoves: 2 };
const SMART_STATUS = { slp: 0.25, frz: 0.3, tox: 0.18, brn: 0.12, par: 0.14, psn: 0.1 }; // what a status costs, in Pokémon
const SMART_WEIGHTS = { race: 0.35, dmax: 0.4 }; // what winning the race between the two that are out is worth, and being Dynamaxed, in Pokémon
const EXPECTED_MOVES = {}; // species-level-newest generation -> its best move of each type

// The moves a Pokémon of this species and level most likely has: its best attack of each of its types, then its best other one.
function likelyMoves(id, level) {
  const key = id + '-' + level + '-' + openGen;
  if (EXPECTED_MOVES[key]) return EXPECTED_MOVES[key];
  const { base, types } = POKEMON[id];
  const ids = new Set(learnsetOf(id).filter(([lv]) => lv <= level).map(([, m]) => m));
  if (level >= 40) for (const [n, m] of tmsUpTo(openGen)) if (tmNumbersOf(id).has(n)) ids.add(m);
  const score = (m) => m.pow * Math.min(3, m.hits || 1) * ((m.acc || 100) / 100) * (types.includes(m.type) ? 1.5 : 1) * (m.cat === 'P' ? base.atk : base.spa);
  const good = [...ids].map((x) => MOVES[x]).filter((m) => m.cat !== 'X' && m.pow && !m.charge && !m.recharge && !m.selfdestruct && !m.lock && !m.ohko
    && !['dreameater', 'snore', 'lastresort', 'belch', 'focuspunch', 'futuresight', 'doomdesire', 'suckerpunch', 'fakeout', 'fling', 'steelbeam', 'poltergeist', 'present'].includes(m.id))
    .sort((a, b) => score(b) - score(a));
  const own = types.map((t) => good.find((m) => m.type === t)).filter(Boolean);
  const other = good.find((m) => !types.includes(m.type));
  return (EXPECTED_MOVES[key] = [...own, ...(other ? [other] : [])].map((m) => m.id));
}
// A boss with a Z-Crystal needs an attack of its type: if none of its moves is one, it knows its best in place of the oldest.
function ensureZAttack(mon, crystal) {
  const { ztype } = ITEMS[crystal];
  if (!ztype || mon.moves.some((m) => MOVES[m.id].type === ztype && MOVES[m.id].cat !== 'X')) return;
  const own = likelyMoves(mon.id, mon.level).find((m) => MOVES[m].type === ztype);
  if (own) mon.moves[0] = { id: own, pp: MOVES[own].pp };
}

// A copy of the effects on a Pokémon. NESTED: the ones that are more than a number, a word or yes/no (see freshVol).
const NESTED = ['stages', 'disabled', 'charging', 'lock', 'encore', 'bound', 'stockpile', 'hurt', 'bide'];
function copyVol(x) {
  const o = { ...x, usedMoves: new Set(x.usedMoves) };
  for (const k of NESTED) if (o[k]) o[k] = { ...o[k] };
  if (o.moves) o.moves = o.moves.map((m) => ({ ...m })); // Mimic
  if (o.tf) o.tf = { ...o.tf, moves: o.tf.moves.map((m) => ({ ...m })) };
  return o;
}

// A copy of a battle to try things out in. It runs the real rules (Battle.turn), without messages, XP or the real random
// numbers: every roll is average, and simHit says whose moves hit.
const TryBattle = Object.assign(Object.create(Battle.prototype), {
  msg() {}, push() {}, noteSeen() {}, noteItem() {}, noteOrder() {}, noteHit() {}, showAbility() {}, awardXp() {},
  label() { return ''; }, lower() { return ''; }, sideName() { return ''; }, SideName() { return ''; },
  foeView(fn) { return fn(); }, // your Pokémon are estimates already
  end(result) { this.result = result; this.state = 'over'; this.queue = []; },
  replacements() { this.state = this.active('p').hp <= 0 || this.active('e').hp <= 0 ? 'fainted' : 'choose'; },
  chooseEnemyAction() { return this.simAction; },
  chooseEnemyActions() { return this.simAction; }, // double battles
  hits(side) { return this.simHit[side]; },
  pickSendOut() { const can = this.benched('e'); return this.benchOrder.find((i) => can.includes(i)) ?? -1; },
  startPivot(side, pass) { return this.team(side) === 'p' ? true : Battle.prototype.startPivot.call(this, side, pass); },
  // Your Pokémon's ability stays unknown until it has shown, unless its species has only one.
  rawAbility(side) {
    const mon = this.active(side);
    if (mon && mon._hidden && !mon._mega && !this.sides[side].vol.ability) return null;
    return Battle.prototype.rawAbility.call(this, side);
  },
  foeMoves() {
    const mon = this.active(this.aiYou), list = this.movesOf(this.aiYou).map((m) => MOVES[m.id]);
    return mon._dmax ? list.map((m) => this.maxMove(m, mon)) : list;
  },
  placeIn(side, idx, carry, dragged) {
    Battle.prototype.placeIn.call(this, side, idx, carry, dragged);
    const m = this.active(side);
    m.moves = m.moves.map((v) => ({ ...v }));
  },
  fork() {
    const s = Object.create(TryBattle);
    Object.assign(s, this);
    const side = (x) => {
      const c = { party: x.party.map((m) => (m._dmax ? { ...m, _dmax: { ...m._dmax } } : { ...m })), active: x.active, vol: copyVol(x.vol), cond: { ...x.cond, future: x.cond.future && { ...x.cond.future }, lash: x.cond.lash && { ...x.cond.lash }, wish: x.cond.wish && { ...x.cond.wish } } };
      const m = c.party[c.active];
      if (m) m.moves = m.moves.map((v) => ({ ...v })); // only the one that's out uses PP
      return c;
    };
    s.sides = { p: side(this.sides.p), e: side(this.sides.e) };
    if (this.double) for (const [a, b] of [['p', 'p2'], ['e', 'e2']]) {
      const x = this.sides[b], { party, cond } = s.sides[a], m = party[x.active], { future, wish } = x.spot;
      s.sides[b] = { party, cond, active: x.active, vol: copyVol(x.vol), spot: { ...x.spot, future: future && { ...future }, wish: wish && { ...wish } } };
      if (m) m.moves = m.moves.map((v) => ({ ...v }));
    }
    s.used = { ...this.used };
    s.field = { ...this.field, echo: { ...this.field.echo } };
    s.participants = new Set(); s.ateBerry = new Set(this.ateBerry); s.consumed = new Set(); s.events = []; s.queue = [];
    return s;
  },

  // ----- How good a position is for the trainer, in Pokémon -----
  monValue(mon) {
    if (mon.hp <= 0) return 0;
    return 0.4 + 0.6 * (mon.hp / mon.stats.hp) - (SMART_STATUS[mon.status] || 0) + (mon._dmax ? SMART_WEIGHTS.dmax * (mon.hp / mon.stats.hp) : 0);
  },
  evaluate() {
    if (this.double) return this.evaluatePair();
    const { p, e } = this.sides, me = this.active('e'), foe = this.active('p');
    let v = 0;
    for (const m of e.party) v += this.monValue(m);
    for (const m of p.party) v -= this.monValue(m);
    if (this.result) return v + (this.result === 'lose' ? 5 : -5); // 'lose' is your loss
    const traps = (c) => c.spikes * 0.04 + c.toxicspikes * 0.04 + (c.stealthrock ? 0.07 : 0) + (c.stickyweb ? 0.05 : 0);
    v += traps(p.cond) * this.benched('p').length - traps(e.cond) * this.benched('e').length;
    // Whoever just lost a Pokémon brings in a good answer for free.
    if (foe.hp <= 0 || me.hp <= 0) return v + (me.hp > 0 ? -0.1 : foe.hp > 0 ? 0.1 : 0);
    for (const [side, sign] of [['e', 1], ['p', -1]]) {
      const x = this.sides[side].vol, c = this.sides[side].cond;
      v += sign * ((x.sub ? 0.15 : 0) - (x.leechSeed ? 0.12 : 0) - (x.confused ? 0.08 : 0) - (x.yawn ? 0.15 : 0) - (x.curse ? 0.2 : 0) - (x.recharge ? 0.2 : 0)
        + (c.reflect || c.lightscreen || c.auroraveil ? 0.08 : 0) + (c.tailwind ? 0.05 : 0));
    }
    // The race between the two that are out: how many hits each needs, and who goes first.
    const best = (a, d) => {
      let dmg = 0;
      for (const i of this.usableMoves(a)) { const h = this.aiHit(a, d, this.abilityMove(a, this.moveFor(a, i))); dmg = Math.max(dmg, h.dmg * h.acc); }
      return dmg;
    };
    const turns = (hp, dmg) => { if (!(dmg > 0)) return 6; const n = Math.max(1, hp / dmg); return Math.min(6, (n + Math.ceil(n)) / 2); };
    const mine = turns(foe.hp, best('e', 'p')), yours = turns(me.hp, best('p', 'e'));
    return v + SMART_WEIGHTS.race * Math.tanh((yours - mine + (this.movesFirst({ prio: 0 }, null) ? 0.5 : -0.5)) / 1.5);
  },

  // ----- Options -----
  // The trainer's: its moves (best first), with its gimmick where it can use it.
  myMoves(limit) {
    if (this.forcedAction('e')) return [{ type: 'move', idx: -1 }];
    const g = this.trainer.gimmick, gimmick = g && this.canGimmick('e', g.type) ? g.type : null;
    const usable = this.usableMoves('e');
    if (!usable.length) return [{ type: 'move', idx: -1 }];
    const threat = this.foeThreat(), list = [];
    for (const i of usable) {
      const plain = { type: 'move', idx: i, gimmick: gimmick === 'mega' ? 'mega' : null };
      list.push([this.scoreMove(this.moveFor('e', i), threat), plain]);
      if (!gimmick || gimmick === 'mega') continue;
      if (gimmick === 'z' && !this.zMove('e', MOVES[this.movesOf('e')[i].id])) continue;
      list.push([this.scoreMove(this.moveFor('e', i, gimmick === 'tera' ? null : gimmick), threat), { type: 'move', idx: i, gimmick }]);
    }
    list.sort((a, b) => b[0] - a[0]);
    const good = list.filter(([s]) => s > 0);
    return (good.length ? good : list.slice(0, 1)).slice(0, gimmick && gimmick !== 'mega' ? limit * 2 : limit).map(([, a]) => a);
  },
  // Yours, as the trainer expects them: your strongest attacks, and status moves it has seen.
  yourMoves(limit) {
    if (this.forcedAction('p')) return [{ type: 'move', idx: -1 }];
    const list = this.usableMoves('p').map((i) => {
      const mv = this.abilityMove('p', this.moveFor('p', i)), h = this.aiHit('p', 'e', mv);
      return [mv.cat === 'X' ? (this.aiFails('p', 'e', mv) ? 0 : this.active('e').stats.hp * 0.3) : h.dmg * h.acc, { type: 'move', idx: i }];
    }).sort((a, b) => b[0] - a[0]);
    return list.length ? list.slice(0, limit).map(([, a]) => a) : [{ type: 'move', idx: -1 }];
  },
  mySwitches(limit) {
    if (this.trapped('e') || this.active('e')._dmax || this.forcedAction('e')) return [];
    return this.benched('e').map((idx) => [this.withEnemy(idx, () => this.matchup(true)), { type: 'switch', idx }])
      .sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, a]) => a);
  },
  yourSwitches(limit) {
    if (this.trapped('p') || this.active('p')._dmax || this.forcedAction('p')) return [];
    const sp = this.sides.p, saved = { active: sp.active, vol: sp.vol };
    const list = [];
    for (const idx of this.benched('p')) {
      if (sp.party[idx]._unknown) continue;
      sp.active = idx; sp.vol = this.freshVol();
      list.push([this.matchup(false), { type: 'switch', idx }]);
    }
    sp.active = saved.active; sp.vol = saved.vol;
    return list.sort((a, b) => a[0] - b[0]).slice(0, limit).map(([, a]) => a);
  },

  // ----- Playing turns out -----
  hitChance(side, a) {
    if (a.type !== 'move' || a.idx < 0 || this.forcedAction(side)) return 1;
    const acc = this.accuracy(side, this.moveFor(side, a.idx, ['z', 'dmax'].includes(a.gimmick) ? a.gimmick : null), a.target || undefined);
    return acc ? Math.min(1, acc / 100) : 1;
  },
  after(mine, yours, hitE, hitP) {
    const s = this.fork();
    s.simAction = mine;
    s.simHit = { e: hitE, p: hitP };
    s.turn(yours);
    return s;
  },
  // The value of a turn: the average over hits and misses, each looked at one turn further.
  valueOf(mine, yours) {
    const ce = this.hitChance('e', mine), cp = this.hitChance('p', yours);
    let v = 0;
    for (const [hitE, we] of [[true, ce], [false, 1 - ce]]) {
      for (const [hitP, wp] of [[true, cp], [false, 1 - cp]]) {
        if (we * wp <= 0) continue;
        const s = this.after(mine, yours, hitE, hitP);
        v += we * wp * (s.state === 'choose' ? s.nextTurn() : s.evaluate());
      }
    }
    return v;
  },
  // The value of a position, half as it stands and half by playing one more turn from it. (Looking only at the second turn
  // plays worse: it's a guess about a guess.)
  nextTurn() {
    const now = this.evaluate(), yours = this.yourMoves(SMART_LIMITS.laterFoeMoves).map((b) => [b, this.hitChance('p', b)]);
    let best = -Infinity;
    for (const a of this.myMoves(SMART_LIMITS.laterMoves)) {
      const ce = this.hitChance('e', a);
      const vals = yours.map(([b, cp]) => {
        let v = 0;
        for (const [hitE, hitP, w] of [[true, true, ce * cp], [true, false, ce * (1 - cp)], [false, true, (1 - ce) * cp], [false, false, (1 - ce) * (1 - cp)]]) {
          if (w > 0) v += w * (w > 0.02 && (hitE || hitP) ? this.after(a, b, hitE, hitP).evaluate() : now);
        }
        return v;
      });
      best = Math.max(best, 0.5 * Math.min(...vals) + (0.5 * vals.reduce((s, x) => s + x, 0)) / vals.length);
    }
    return 0.5 * now + 0.5 * best;
  },
});

// How often you'd pick each of your options (columns) if both sides played perfectly: regret matching on the table of values.
function smartMix(table) {
  const rows = table.length, cols = table[0].length;
  const rr = Array(rows).fill(0), rc = Array(cols).fill(0), sum = Array(cols).fill(0);
  const mix = (r) => { const t = r.reduce((s, x) => s + Math.max(0, x), 0); return r.map((x) => (t > 0 ? Math.max(0, x) / t : 1 / r.length)); };
  for (let n = 0; n < 300; n++) {
    const a = mix(rr), b = mix(rc);
    const va = table.map((row) => row.reduce((s, x, j) => s + x * b[j], 0));
    const vb = rc.map((_, j) => table.reduce((s, row, i) => s + row[j] * a[i], 0));
    const v = va.reduce((s, x, i) => s + x * a[i], 0);
    va.forEach((x, i) => { rr[i] += x - v; });
    vb.forEach((x, j) => { rc[j] += v - x; sum[j] += b[j]; });
  }
  return sum.map((x) => x / 300);
}

Object.assign(Battle.prototype, {
  // ----- Learning from what happens, as a good player would -----
  // spot: which of yours, in double battles.
  seenStats(spot = 'p') {
    const mon = this.active(spot), key = mon.uid + (mon._mega || '');
    if (!this.seen.stats.has(key)) this.seen.stats.set(key, {});
    return this.seen.stats.get(key);
  },
  // Who moved first tells how fast your Pokémon is, or at least how fast it must be.
  noteOrder(queue) {
    if (!this.trainer || !this.trainer.smart) return;
    queue.forEach((a, i) => queue.slice(i + 1).forEach((b) => { // a moves before b
      if (this.team(a.side) === this.team(b.side) || this.entryPrio(a) !== this.entryPrio(b)) return;
      const first = this.team(a.side) === 'p', p = first ? a.side : b.side, mon = this.active(p), s = this.seenStats(p);
      const seen = (this.stat(p, 'spe') / mon.stats.spe) * (this.sides[p].cond.tailwind ? 2 : 1); // stat changes, paralysis and Tailwind are plain to see
      const limit = this.speed(first ? b.side : a.side) / seen;
      if (first !== !!this.field.trickroom) s.min = Math.max(s.min || 0, limit); else s.max = Math.min(s.max || Infinity, limit);
    }));
  },
  // How much a hit did tells how strong the attacker is, or how sturdy the target. The luck of the damage roll stays in it.
  noteHit(side, tSide, move, dmg, opts) {
    const attacks = this.team(side) === 'p', p = attacks ? side : tSide; // yours of the two
    if (!this.trainer || !this.trainer.smart || move.foeAtk || move.atkStat || this.team(side) === this.team(tSide) || this.sides[p].vol.tf) return;
    const mon = this.active(p), s = this.seenStats(p), luck = dmg / this.calcDamage(side, tSide, move, { ...opts, roll: 0.925 }).dmg;
    if (!(luck > 0)) return;
    const key = attacks ? (move.cat === 'P' ? 'atk' : 'spa') : move.cat === 'P' || move.defStat === 'def' ? 'def' : 'spd';
    const item = this.itemMul(p, key) * (attacks && this.held(p) === 'lifeorb' ? 1.3 : 1);
    const old = s[key] || { value: 0, n: 0 }, value = attacks ? mon.stats[key] * luck : mon.stats[key] / luck;
    s[key] = { value: (old.value * old.n + value) / (old.n + 1), n: old.n + 1, item, hp: this.baseMax(p) };
  },
  // What the trainer believes about one of your Pokémon.
  smartGuess(real) {
    const out = this.teamSpots('p').find((s) => this.active(s) === real), g = out && this.sides[out].vol.guise;
    if (g) real = { ...real, id: g.id, shape: null, form: null, _form: null, ability: 0 }; // it believes an Illusion
    const known = this.seen.out.has(real.uid);
    if (!known) { // a stand-in with a full HP bar, like the one that's out
      const g = this.smartGuess({ ...this.active(this.double && this.sides.p.active < 0 ? 'p2' : 'p'), _dmax: null, _mega: null, _tera: null });
      return { ...g, uid: real.uid, hp: real.hp > 0 ? g.stats.hp : 0, status: null, _unknown: true };
    }
    const ivs = {};
    for (const k of STAT_KEYS) ivs[k] = 15;
    const ids = [...(this.seen.moves.get(real.uid) || [])];
    for (const id of likelyMoves(real.id, real.level)) {
      if (ids.length < 4 && !ids.some((x) => x === id || (MOVES[x].type === MOVES[id].type && MOVES[x].cat !== 'X'))) ids.push(id);
    }
    const [reg, hidden] = SPECIES_ABILITIES[real.id];
    const est = { ...real, ivs, hyper: null, mint: null, moves: ids.map((id) => ({ id, pp: MOVES[id].pp })),
      item: real.item && this.seen.items.get(real.uid) === real.item ? real.item : null,
      _hidden: !this.seen.abilities.has(real.uid) && new Set([...reg, hidden].filter(Boolean)).size > 1 };
    trainBoss(est, 252); // it expects a well-trained Pokémon until it has seen otherwise
    const s = this.seen.stats.get(real.uid + (real._mega || ''));
    if (s) {
      const hp = est.stats.hp / (est._dmax ? 2 : 1), hidden = (x) => (est.item ? 1 : x.item);
      for (const k of ['atk', 'spa']) if (s[k]) est.stats[k] = Math.max(1, Math.round(s[k].value * hidden(s[k])));
      for (const k of ['def', 'spd']) if (s[k]) est.stats[k] = Math.max(1, Math.round((s[k].value * hidden(s[k]) * s[k].hp) / hp));
      est.stats.spe = Math.max(1, Math.round(Math.max(s.min ? s.min + 1 : 0, Math.min(s.max ? s.max - 1 : Infinity, est.stats.spe))));
    }
    est.hp = real.hp <= 0 ? 0 : Math.max(1, Math.round((real.hp / real.stats.hp) * est.stats.hp));
    return est;
  },
  // The battle as the trainer sees it, ready to try things out in.
  smartView() {
    const s = Object.create(TryBattle);
    Object.assign(s, this);
    s.keepForms = true;
    Object.assign(s, { moldBreaking: null, state: 'choose', pivot: null, pendingEnemy: false }); // it may be asked in the middle of a turn
    s.seen = { moves: new Map(), abilities: new Set(), items: new Map(), stats: new Map(), out: new Set() }; // what happens in a try-out isn't seen
    s.sides = { p: { ...this.sides.p, party: this.sides.p.party.map((m) => this.smartGuess(m)) }, e: { ...this.sides.e } };
    if (this.double) { s.sides.p2 = { ...this.sides.p2, party: s.sides.p.party }; s.sides.e2 = this.sides.e2; }
    s.benchOrder = this.sides.e.party.map((_, i) => i);
    const v = s.fork();
    for (const side of this.teamSpots('p')) v.sides[side].vol.moves = null;
    // Nobody can see how long a Pokémon will sleep.
    for (const side of ['p', 'e']) for (const m of v.sides[side].party) if (m.status === 'slp') m.slp = 2;
    if (v.active('p').hp > 0) {
      const rank = v.benchOrder.map((i) => [i, v.sides.e.party[i].hp > 0 ? v.withEnemy(i, () => v.matchup(false)) : -99]);
      v.benchOrder = rank.sort((a, b) => b[1] - a[1]).map(([i]) => i);
    }
    return v;
  },
  smartAction() {
    if (this.forcedAction('e')) return { idx: -1 };
    const switched = this.aiSwitched;
    this.aiSwitched = false;
    const stuck = this.trapped('e'); // it notices that it can't switch, even if it hasn't seen the ability that keeps it in
    const { mine, value } = withRng(() => 0.5, () => {
      const v = this.smartView(), L = SMART_LIMITS;
      const mine = [...v.myMoves(L.moves), ...(stuck ? [] : v.mySwitches(L.switches))];
      if (v.wantsHeal(v.foeThreat())) mine.push({ type: 'item' });
      if (mine.length === 1) return { mine, value: [0] };
      const yours = [...v.yourMoves(L.foeMoves), ...v.yourSwitches(L.foeSwitches)];
      const table = mine.map((a) => yours.map((b) => v.valueOf(a, b)));
      // Your likely answer: half perfect play, half simply what looks best for you on average.
      const perfect = smartMix(table);
      const avg = yours.map((_, j) => table.reduce((s, row) => s + row[j], 0) / table.length), low = Math.min(...avg);
      const w = avg.map((x) => Math.exp((low - x) / 0.15)), total = w.reduce((s, x) => s + x, 0);
      const odds = perfect.map((x, j) => 0.5 * x + (0.5 * w[j]) / total);
      const value = table.map((row, i) => {
        let x = row.reduce((s, y, j) => s + y * odds[j], 0);
        if (mine[i].type === 'switch') x -= switched ? 0.25 : 0.03;
        return x;
      });
      return { mine, value };
    });
    const top = Math.max(...value);
    const pick = mine[RNG.pick(value.map((x, i) => i).filter((i) => value[i] >= top - 0.02))]; // about as good: any of them
    if (pick.type === 'switch') this.aiSwitched = true;
    return pick.type === 'move' ? { idx: pick.idx, gimmick: pick.gimmick } : pick;
  },
  // The trainer's next Pokémon: the one whose next turn looks best.
  smartSendOut(benchOnly) {
    const se = this.sides.e;
    const alive = se.party.map((m, i) => i).filter((i) => se.party[i].hp > 0 && (!benchOnly || i !== se.active));
    if (alive.length <= 1 || this.active('p').hp <= 0) return alive.length ? alive[0] : -1;
    return withRng(() => 0.5, () => {
      const v = this.smartView();
      let best = alive[0], top = -Infinity;
      for (const i of alive) {
        const s = v.fork();
        s.simHit = { e: true, p: true };
        s.switchIn('e', i);
        s.faintCheck();
        const x = s.active('e').hp > 0 && s.active('p').hp > 0 && !s.result ? s.nextTurn() : s.evaluate();
        if (x > top) { top = x; best = i; }
      }
      return best;
    });
  },
});
