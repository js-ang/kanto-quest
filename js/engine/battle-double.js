// Two against two. Adds to Battle and TryBattle what only happens in double battles: the turn of four Pokémon, who a move goes
// for, the moves that work with a partner, filling empty spots, and how wild Pokémon and trainers choose for a pair.
// None of this runs in single battles. The spots ('p', 'p2', 'e', 'e2') are explained in battle.js.

// How many plans the smarter AI (battle-smart.js) tries out, and against how many of yours. trust: how much a plan's first
// impression (pairValue) still counts after that, as you may do something else. worst: how much your best answer counts, the rest
// is the average of all of them.
const PAIR_LIMITS = { each: 6, plans: 10, yours: 5, trust: 0.15, worst: 0.5, next: 0.25 };

Object.assign(Battle.prototype, {
  // ----- The turn -----
  // action: { p: action, p2: action }, or { type: 'run' }.
  doubleTurn(action) {
    const running = action.type === 'run';
    const mine = this.teamSpots('p').filter((s) => this.up(s)), theirs = this.teamSpots('e').filter((s) => this.up(s));
    const acts = {};
    if (!running) {
      for (const s of mine) {
        const a = action[s] || { type: 'move', idx: 0 };
        acts[s] = this.forcedAction(s) || (a.type === 'move' ? this.checkChoice(s, a) : a);
      }
    }
    Object.assign(acts, this.chooseEnemyActions());
    if (running) {
      if (this.tryRun()) { this.msg(T('Got away safely!')); this.end('run'); return; }
      this.msg(T("Can't escape!"));
    }
    // Balls, items and switches come before any moves, yours first.
    for (const s of mine) {
      const a = acts[s];
      if (!a) continue;
      if (a.type === 'ball') { if (this.throwBall(a.item)) return; }
      else if (a.type === 'item') { if (this.bag[a.item] > 0) this.useItem(a.item, a.target); }
      else if (a.type === 'switch') {
        if (this.trapped(s)) this.msg(T`${monName(this.active(s))} can't be switched out!`);
        else if (this.benched(s).includes(a.idx)) { this.leave(s); this.switchIn(s, a.idx); }
      }
    }
    for (const s of theirs) {
      const a = acts[s];
      if (a.type === 'switch' && this.benched(s).includes(a.idx)) this.enemySwitch(a.idx, s);
      else if (a.type === 'item' && this.trainerItem) this.enemyItem(s);
    }
    const order = [...mine, ...theirs].filter((s) => acts[s] && acts[s].type === 'move' && this.up(s));
    for (const s of order) {
      const { gimmick: g } = acts[s];
      if (g && g !== 'z' && this.canGimmick(s, g)) this.activate(s, g);
    }
    // tie: who goes first at the same speed, decided once for the turn.
    this.queue = order.map((s) => ({ ...this.queueEntry(s, acts[s], acts[s].gimmick), target: acts[s].target || null, tie: RNG.next() }));
    this.sortQueue();
    this.noteOrder(this.queue);
    this.beginMoves(this.queue);
  },
  // The order is worked out again after every move, so Tailwind or a slowed foe counts at once.
  // now: After You. late: Quash.
  sortQueue() {
    this.queue = this.queue.filter((q) => this.up(q.side) && this.active(q.side).uid === q.uid)
      .sort((a, b) => !!b.now - !!a.now || !!a.late - !!b.late || this.entryPrio(b) - this.entryPrio(a) || this.speedOrder(a, b) || a.tie - b.tie);
  },
  // Fills the spots of fainted Pokémon, yours first and one at a time. A spot nobody is left for stays empty.
  fillSpots() {
    for (;;) {
      this.faintCheck();
      if (this.state === 'over') return;
      const open = (team) => this.teamSpots(team).find((s) => !this.up(s) && this.benched(s).length);
      const mine = open('p');
      if (mine) { this.state = 'forceSwitch'; this.choosing = mine; return; }
      const theirs = open('e');
      if (!theirs) break;
      this.switchIn(theirs, this.pickSendOut(false, theirs));
    }
    for (const s of this.spots) {
      if (this.up(s) || this.sides[s].active < 0) continue;
      Object.assign(this.sides[s], { active: -1, vol: this.freshVol() });
      this.forget(s);
    }
    this.choosing = 'p';
    this.state = 'choose';
  },
  // The Pokémon in this spot is gone: what it did to others ends (infatuation, binding, Block, Lock-On).
  forget(side) {
    for (const s of this.others(side)) {
      const v = this.sides[s].vol;
      if (v.attract === side) v.attract = false;
      if (v.bound && v.bound.by === side) v.bound = null;
      if (v.blocked === side) v.blocked = false;
      if (v.lockAt === side) { v.lockOn = 0; v.lockAt = null; }
    }
  },

  // ----- Who a move goes for -----
  // Does it hit several at once? Z-Moves and Max Moves never do.
  hitsMany(side, move) {
    if (move.max || (move.z && move.cat !== 'X')) return false;
    return !!move.spread || (move.id === 'expandingforce' && this.field.terrain === 'psychic' && this.grounded(side));
  },
  // The spots a move acts on, in order. A foe that fainted meanwhile is replaced by the other one, as in the official games.
  aim(side, move, base, { target: chosen, called } = {}) {
    const vol = this.sides[side].vol, ally = this.ally(side), up = (s) => this.up(s);
    const foes = this.foes(side).filter(up), across = this.foe(side);
    if (move.target) {
      if (move.target === 'ally') return [ally];
      if (move.target === 'foeSide') return [foes.find((s) => this.sides[s].vol.magicCoat || this.tab(s) === 'magicbounce') || across];
      return [base.id === 'acupressure' && chosen === ally && up(ally) ? ally : across];
    }
    if (this.hitsMany(side, move)) {
      const all = move.spread === 'all' && up(ally) ? [...foes, ally] : foes;
      return all.length ? all : [across];
    }
    let t = chosen && chosen !== side ? chosen : across;
    if (['counter', 'mirrorcoat', 'comeuppance', 'metalburst'].includes(base.id) && !move.z && !move.max) t = vol.hurt ? vol.hurt.by : across;
    // Outrage, Uproar, Struggle, a Ghost's Curse and moves that call another one pick a foe at random.
    else if (foes.length && (called || ['rampage', 'uproar'].includes(base.lock) || base.typeless || base.id === 'curse')) t = foes.length > 1 ? RNG.pick(foes) : foes[0];
    if (this.team(t) !== this.team(side) && !up(t)) t = across;
    if (this.ab(side) === 'stalwart') return [t];
    // Follow Me and Rage Powder draw in what's aimed at their team, Lightning Rod every Electric move and Storm Drain every Water move.
    const powderProof = this.types(side).includes('Grass') || this.ab(side) === 'overcoat';
    const lure = this.team(t) !== this.team(side) && foes.find((s) => this.sides[s].vol.redirect && !(this.sides[s].vol.redirect === 'ragepowder' && powderProof));
    if (lure) return [lure];
    const draws = !move.typeless && { Electric: 'lightningrod', Water: 'stormdrain' }[move.type];
    if (draws && this.tab(t) !== draws) {
      const rod = this.others(side).find((s) => up(s) && this.tab(s) === draws);
      if (rod) return [rod];
    }
    return [t];
  },
  // Can the player choose who this move goes for? Returns the spots to choose from, or none when it doesn't matter.
  // Z-Moves and Max Moves are only for foes: their scenes show one Pokémon from each side.
  targetChoices(side, move) {
    const pal = this.ally(side), up = (s) => !!s && this.up(s);
    if (!this.double) return [];
    if (move.id === 'acupressure') return [side, pal].filter(up);
    if (!this.targetsFoe(move) || this.hitsMany(side, move) || ['rampage', 'uproar'].includes(move.lock) || move.typeless || ['counter', 'mirrorcoat', 'comeuppance', 'metalburst'].includes(move.id)) return [];
    if (move.id === 'curse') return [];
    return [...this.teamSpots(this.team(side) === 'p' ? 'e' : 'p'), move.z || move.max ? null : pal].filter(up);
  },

  // ----- Moves with a partner -----
  // Can a move that needs a partner work now?
  canPartner(side, tSide, id) {
    const pal = this.ally(side), waits = (s) => this.up(s) && this.queue.some((q) => q.side === s);
    switch (id) {
      case 'followme': case 'ragepowder': return true;
      case 'magneticflux': return this.teamSpots(this.team(side)).some((s) => this.up(s) && ['plus', 'minus'].includes(this.ab(s)));
      case 'helpinghand': return waits(pal);
      case 'afteryou': case 'quash': return waits(tSide);
      case 'dragoncheer': return this.up(pal) && !this.sides[pal].vol.focusEnergy && !this.sides[pal].vol.cheer;
      case 'allyswitch': { // fails more often in a row, like Protect
        const v = this.sides[side].vol, ok = this.up(pal) && (!v.swapChain || RNG.next() < 1 / 3 ** v.swapChain);
        v.swapChain = ok ? v.swapChain + 1 : 0;
        return ok;
      }
    }
    return this.up(pal);
  },
  // Ally Switch: two partners change places. Foes keep aiming at the spot.
  swapSpots(a, b) {
    const x = this.sides[a], y = this.sides[b], other = (s) => (s === a ? b : s === b ? a : s);
    [x.active, y.active] = [y.active, x.active];
    [x.vol, y.vol] = [y.vol, x.vol];
    for (const s of this.spots) {
      const v = this.sides[s].vol;
      for (const k of ['attract', 'blocked', 'lockAt']) if (v[k]) v[k] = other(v[k]);
      if (v.bound) v.bound = { ...v.bound, by: other(v.bound.by) };
    }
    for (const q of this.queue) q.side = other(q.side);
    this.push({ t: 'swap', side: a, with: b });
  },

  // ----- How the other side chooses -----
  // Runs fn with the AI looking at two Pokémon only: `me` in one spot, `you` in another.
  duel(me, you, fn) {
    const saved = [this.aiMe, this.aiYou];
    this.aiMe = me; this.aiYou = you;
    try { return fn(); } finally { [this.aiMe, this.aiYou] = saved; }
  },
  // What each of its Pokémon does this turn, by spot.
  chooseEnemyActions() {
    const acts = {}, free = [];
    for (const s of this.teamSpots('e')) {
      if (!this.up(s)) continue;
      const forced = this.forcedAction(s);
      if (forced) acts[s] = forced; else free.push(s);
    }
    if (!free.length) return acts;
    const plan = this.kind === 'wild' ? this.wildPlan(free) : this.thinksAhead() ? this.smartPlan(free, acts) : this.trainerPlan(free);
    for (const s of free) {
      const a = { type: 'move', ...plan[s] };
      acts[s] = a.type === 'move' ? this.checkChoice(s, a) : a;
    }
    return acts;
  },
  // Wild Pokémon pick a random move and one of yours.
  wildPlan(free) {
    return Object.fromEntries(free.map((s) => {
      const can = this.usableMoves(s);
      return [s, { idx: can.length ? RNG.pick(can) : -1, target: RNG.pick(this.foes(s).filter((f) => this.up(f))) }];
    }));
  },
  // The hardest hits expected from the foes on the Pokémon in this spot. They won't always both go for it.
  pairThreat(me) {
    const each = Object.fromEntries(this.foes(me).filter((f) => this.up(f)).map((f) => [f, this.duel(me, f, () => this.foeThreat())]));
    const dmg = Object.values(each).map((t) => t.dmg).sort((a, b) => b - a);
    return { each, dmg: (dmg[0] || 0) + (dmg[1] || 0) / 2 };
  },
  // Everything the Pokémon in this spot could do with its moves, best first: { act, value, on, hits, same, help }.
  // on: the part of the value each foe stands for. hits: the share of its HP it loses. same: doing this twice is a waste.
  spotOptions(me, gimmick = null) {
    const foes = this.foes(me).filter((f) => this.up(f)), pal = this.up(this.ally(me)) ? this.ally(me) : null;
    const usable = this.usableMoves(me), mold = this.moldBreaking, list = [];
    if (!usable.length || !foes.length) return [{ act: { type: 'move', idx: -1, target: foes[0] }, value: 0.01, on: {}, hits: {} }];
    this.moldBreaking = this.ab(me) === 'moldbreaker' ? me : null;
    try {
      const threat = this.pairThreat(me), mon = this.active(me), left = (s) => this.active(s).hp / this.active(s).stats.hp;
      const score = (f, mv) => this.duel(me, f, () => this.scoreMove(mv, { dmg: threat.dmg, mv: threat.each[f].mv }));
      for (const idx of usable) {
        const base = MOVES[this.movesOf(me)[idx].id];
        for (const mode of gimmick === 'z' && this.zMove(me, base) ? [null, 'z'] : [gimmick === 'dmax' ? 'dmax' : null]) {
          const raw = this.moveFor(me, idx, mode), mv = this.abilityMove(me, this.resolveMove(me, raw));
          const add = (target, value, more = {}) => list.push({ act: { type: 'move', idx, target, gimmick: gimmick === 'z' ? mode : gimmick }, on: {}, hits: {}, value: value * (mode === 'z' ? 1.5 : 1), ...more });
          const partner = mv.z || mv.max ? null : this.partnerValue(me, pal, mv, threat);
          if (partner != null) { add(['afteryou', 'quash'].includes(mv.id) ? foes[0] : pal, partner, { help: mv.id === 'helpinghand' && !!pal, same: mv.id }); continue; }
          if (mv.stall && pal && threat.dmg >= mon.hp && !this.sides[me].vol.protectChain) { add(null, 0.3); continue; }
          if (!this.targetsFoe(mv)) { add(null, score(foes[0], raw), { same: ['side', 'foeSide', 'field'].includes(mv.target) ? mv.id : null }); continue; }
          // Healing the partner, when it needs it.
          if (pal && (mv.id === 'healpulse' || mv.id === 'pollenpuff') && left(pal) < 0.55) add(pal, 0.7 * (1 - left(pal)) + 0.15);
          const many = this.hitsMany(me, mv), hit = (s) => { const h = this.aiHit(me, s, raw), hp = this.active(s).hp; return { share: Math.min(1, ((many && foes.length + (mv.spread === 'all' && pal ? 1 : 0) > 1 ? 0.75 : 1) * h.dmg) / hp), acc: h.acc }; };
          if (!many) {
            for (const f of foes) {
              const v = score(f, raw);
              add(f, v, mv.cat === 'X' ? { same: (mv.status ? 'status' : mv.id) + f } : { on: { [f]: v }, hits: { [f]: hit(f).share } });
            }
            continue;
          }
          const on = {}, hits = {};
          for (const f of foes) {
            const v = score(f, raw), h = hit(f);
            hits[f] = mv.cat === 'X' ? 0 : h.share;
            on[f] = mv.cat === 'X' || h.share >= 1 ? v : Math.min(v, h.share * h.acc);
          }
          let value = Object.values(on).reduce((a, b) => a + b, 0);
          if (mv.spread === 'all' && pal) { // it hits the partner too
            if (mv.cat === 'X') value -= score(foes[0], raw);
            else { const h = hit(pal); value -= h.share * h.acc * 1.1 + (h.share >= 1 ? 0.8 : 0); }
          }
          add(null, value, { on, hits, same: mv.cat === 'X' ? mv.id : null });
        }
      }
    } finally { this.moldBreaking = mold; }
    return list.sort((a, b) => b.value - a.value);
  },
  // What a move that needs a partner is worth, or null for any other move.
  partnerValue(me, pal, mv, threat) {
    switch (mv.id) {
      case 'helpinghand': return 0; // worth what it adds to the partner's attack (pairValue)
      case 'followme': case 'ragepowder':
        return pal && this.pairThreat(pal).dmg > this.active(pal).hp * 0.5 && threat.dmg < this.active(me).hp ? 0.5 : 0.03;
      case 'coaching': return pal && this.sides[pal].vol.stages.atk < 2 ? 0.3 : 0.01;
      case 'aromaticmist': return pal && this.sides[pal].vol.stages.spd < 2 ? 0.15 : 0.01;
      case 'dragoncheer': return pal && !this.sides[pal].vol.cheer ? 0.2 : 0;
      case 'magneticflux': return [me, pal].some((s) => s && ['plus', 'minus'].includes(this.ab(s))) ? 0.25 : 0;
      case 'afteryou': case 'quash': case 'allyswitch': return pal ? 0.03 : 0;
    }
    return null;
  },
  // How good two choices are together.
  pairValue(a, b) {
    let v = a.value + b.value;
    if (a.act.type !== 'move' && a.act.type === b.act.type) return -1; // one switch or item a turn
    if (a.same && a.same === b.same) v -= Math.min(a.value, b.value);
    for (const f of Object.keys(a.hits)) {
      const x = a.hits[f], y = b.hits[f];
      if (!y) continue;
      if (x >= 1 && y >= 1) v -= 0.9 * Math.min(a.on[f], b.on[f]); // one knockout is enough
      else if (x < 1 && y < 1 && x + y >= 1) v += 0.6; // together they knock it out
    }
    for (const [x, y] of [[a, b], [b, a]]) if (x.help) v += Object.values(y.hits).reduce((n, h) => n + (h < 1 ? 0.45 * h + (h >= 0.67 ? 0.5 : 0) : 0), 0);
    return v;
  },
  // The options of a spot, with switching and the healing item where they make sense.
  spotChoices(me, gimmick, { stuck, switched }) {
    const list = this.spotOptions(me, gimmick), foes = this.foes(me).filter((f) => this.up(f)), plain = { on: {}, hits: {} };
    const threat = this.pairThreat(me);
    if (this.duel(me, foes[0], () => this.wantsHeal(threat))) list.push({ act: { type: 'item' }, value: 1.2, ...plain });
    if (!switched && !stuck && !this.active(me)._dmax && this.benched(me).length) {
      const v = this.sides[me].vol, with_ = (idx, entering) => foes.reduce((n, f) => n + this.duel(me, f, () => this.withEnemy(idx, () => this.matchup(entering))), 0) / foes.length;
      const keep = Object.values(v.stages).reduce((s, x) => s + Math.max(0, x), 0) * 0.1 + (v.sub ? 0.2 : 0), now = with_(this.sides[me].active, false);
      const [idx, best] = this.benched(me).map((i) => [i, with_(i, true)]).sort((a, b) => b[1] - a[1])[0];
      if (best > now + 0.3 + keep) list.push({ act: { type: 'switch', idx }, value: 0.4 + 0.4 * (best - now), ...plain });
    }
    return list.sort((a, b) => b.value - a.value);
  },
  gimmickNow(spot) { const g = this.trainer && this.trainer.gimmick; return g && this.canGimmick(spot, g.type) ? g.type : null; },
  // The best plans for the spots that can choose, best first: [{ value, acts: { spot: action } }].
  pairPlans(free, lists) {
    const plans = lists.length < 2 ? lists[0].map((a) => ({ value: a.value, acts: { [free[0]]: a.act } }))
      : lists[0].flatMap((a) => lists[1].map((b) => ({ value: this.pairValue(a, b), acts: { [free[0]]: a.act, [free[1]]: b.act } })));
    return plans.sort((a, b) => b.value - a.value);
  },
  trainerPlan(free) {
    const switched = this.aiSwitched;
    this.aiSwitched = false;
    const { acts } = this.foeView(() => {
      const lists = free.map((s) => this.spotChoices(s, this.gimmickNow(s), { switched, stuck: this.trapped(s) }).map((o) => ({ ...o, value: o.value * (0.85 + RNG.next() * 0.3) })));
      return this.pairPlans(free, lists)[0];
    });
    if (Object.values(acts).some((a) => a.type === 'switch')) this.aiSwitched = true;
    return acts;
  },
  // Who the trainer sends into this spot: the one that does best against yours on average.
  pickPartner(spot) {
    const can = this.benched(spot), foes = this.foes(spot).filter((f) => this.up(f)), mold = this.moldBreaking;
    if (can.length < 2 || !foes.length || this.kind !== 'trainer') return can.length ? can[0] : -1;
    this.moldBreaking = null;
    try {
      return this.foeView(() => {
        const value = (i) => foes.reduce((n, f) => n + this.duel(spot, f, () => this.withEnemy(i, () => this.matchup(false))), 0);
        return can.map((i) => [i, value(i)]).sort((a, b) => b[1] - a[1])[0][0];
      });
    } finally { this.moldBreaking = mold; }
  },
  // The smarter AI plays its best plans out in a copy of the battle, one turn, against what you're likely to do.
  smartPlan(free, forced) {
    const switched = this.aiSwitched, stuck = Object.fromEntries(free.map((s) => [s, this.trapped(s)]));
    this.aiSwitched = false;
    const { plans, value } = withRng(() => 0.5, () => {
      const v = this.smartView(), L = PAIR_LIMITS;
      const plans = v.pairPlans(free, free.map((s) => v.spotChoices(s, v.gimmickNow(s), { switched, stuck: stuck[s] }).slice(0, L.each))).slice(0, L.plans);
      if (plans.length < 2) return { plans, value: [0] };
      const spots = v.teamSpots('p').filter((s) => v.up(s)), set = spots.filter((s) => v.forcedAction(s)), open = spots.filter((s) => !set.includes(s));
      const fixed = Object.fromEntries(set.map((s) => [s, v.forcedAction(s)]));
      const yours = open.length ? v.pairPlans(open, open.map((s) => v.spotOptions(s).slice(0, L.each))).slice(0, L.yours).map((p) => ({ ...fixed, ...p.acts })) : [fixed];
      const value = plans.map(({ acts, value: first }) => {
        const vals = yours.map((y) => v.pairOutcome({ ...forced, ...acts }, y));
        return L.worst * Math.min(...vals) + ((1 - L.worst) * vals.reduce((a, b) => a + b, 0)) / vals.length + L.trust * Math.max(-2, Math.min(2, first));
      });
      return { plans, value };
    });
    const top = Math.max(...value), { acts } = plans[RNG.pick(value.map((x, i) => i).filter((i) => value[i] >= top - 0.02))];
    if (Object.values(acts).some((a) => a.type === 'switch')) this.aiSwitched = true;
    return acts;
  },
});

Object.assign(TryBattle, {
  // How a turn ends for the trainer, over its own hits and misses. Yours hit when they're more likely to than not.
  pairOutcome(mine, yours) {
    let cases = [[1, {}]];
    for (const [s, a] of Object.entries(mine)) {
      const c = this.hitChance(s, a);
      cases = cases.flatMap(([w, hit]) => [[w * c, { ...hit, [s]: true }], [w * (1 - c), { ...hit, [s]: false }]]).filter(([w]) => w > 0);
    }
    const you = Object.fromEntries(Object.entries(yours).map(([s, a]) => [s, this.hitChance(s, a) >= 0.5]));
    return cases.reduce((v, [w, hit]) => {
      const s = this.fork();
      s.simAction = mine;
      s.simHit = { p: true, p2: true, e: true, e2: true, ...you, ...hit };
      s.turn(yours);
      return v + w * s.evaluatePair();
    }, 0);
  },
  // How good a position is for the trainer, in Pokémon (evaluate() does it for single battles).
  evaluatePair() {
    const { p, e } = this.sides, sum = (party) => party.reduce((n, m) => n + this.monValue(m), 0);
    let v = sum(e.party) - sum(p.party);
    if (this.result) return v + (this.result === 'lose' ? 5 : -5); // 'lose' is your loss
    const traps = (c) => c.spikes * 0.04 + c.toxicspikes * 0.04 + (c.stealthrock ? 0.07 : 0) + (c.stickyweb ? 0.05 : 0);
    v += traps(p.cond) * this.benched('p').length - traps(e.cond) * this.benched('e').length;
    for (const [team, sign] of [['e', 1], ['p', -1]]) {
      const c = this.sides[team].cond;
      v += sign * ((c.reflect || c.lightscreen || c.auroraveil ? 0.12 : 0) + (c.tailwind ? 0.12 : 0));
      for (const s of this.teamSpots(team)) {
        if (!this.up(s)) continue;
        const x = this.sides[s].vol, foes = this.foes(s).filter((f) => this.up(f));
        v += sign * ((x.sub ? 0.15 : 0) - (x.leechSeed ? 0.12 : 0) - (x.confused ? 0.08 : 0) - (x.yawn ? 0.15 : 0) - (x.curse ? 0.2 : 0) - (x.recharge ? 0.2 : 0));
        // The most it could do next turn, and to whom.
        let best = 0;
        for (const i of this.usableMoves(s)) for (const f of foes) { const h = this.aiHit(s, f, this.abilityMove(s, this.moveFor(s, i))); best = Math.max(best, Math.min(1, h.dmg / this.active(f).hp) * h.acc); }
        v += sign * PAIR_LIMITS.next * best;
      }
    }
    return v;
  },
});

Object.assign(STATUS_MOVES, {
  helpinghand(side, tSide) {
    this.sides[tSide].vol.helped++;
    this.msg(T`${this.label(side)} is ready to help ${this.lower(tSide)}!`);
    return true;
  },
  coaching(side, tSide) { return this.changeStats(tSide, { atk: 1, def: 1 }) || 'quiet'; },
  aromaticmist(side, tSide) { return this.changeStats(tSide, { spd: 1 }) || 'quiet'; },
  dragoncheer(side, tSide) {
    this.sides[tSide].vol.cheer = this.types(tSide).includes('Dragon') ? 2 : 1;
    this.msg(T`${this.label(tSide)} is getting pumped!`);
    return true;
  },
  followme(side) {
    this.sides[side].vol.redirect = 'followme';
    this.msg(T`${this.label(side)} became the center of attention!`);
    return true;
  },
  ragepowder(side) {
    this.sides[side].vol.redirect = 'ragepowder';
    this.msg(T`${this.label(side)} became the center of attention!`);
    return true;
  },
  afteryou(side, tSide) {
    this.queue.find((q) => q.side === tSide).now = true;
    this.msg(T`${this.label(tSide)} took the kind offer!`);
    return true;
  },
  quash(side, tSide) {
    this.queue.find((q) => q.side === tSide).late = true;
    this.msg(T`${this.label(tSide)}'s move was postponed!`);
    return true;
  },
  allyswitch(side) {
    const pal = this.ally(side);
    this.swapSpots(side, pal); // from here on the user is in the other spot
    this.msg(T`${this.label(pal)} and ${this.lower(side)} switched places!`);
    return true;
  },
  magneticflux(side) {
    let did = false;
    for (const s of this.maxTargets(side)) if (this.up(s) && this.ab(s) === 'plus') did = this.changeStats(s, { def: 1, spd: 1 }) || did;
    return did || 'quiet';
  },
});
