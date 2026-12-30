// Trainer AI. Adds methods to Battle (battle.js).
// Wild Pokémon pick a random move. Trainers judge the situation each turn from what they can see: your
// Pokémon's species, types, level, HP bar and stat changes, plus the moves and ability it has shown this
// battle. Moves it hasn't used yet are guessed from its types.

Object.assign(Battle.prototype, {
  // Runs fn with your active Pokémon replaced by the trainer's estimate of it: average IVs and EVs, a
  // neutral nature, no held item, and its ability hidden until it has shown.
  foeView(fn) {
    const sp = this.sides.p, real = this.active('p');
    const saved = { party: sp.party, vol: sp.vol };
    const ivs = {}, evs = {}, ev = Math.min(85, Math.round(real.level * 1.7)); // 510 EVs spread evenly by Lv 50
    for (const k of STAT_KEYS) { ivs[k] = 15; evs[k] = ev; }
    const est = { ...real, ivs, evs, hyper: null, nature: 'hardy', mint: null, item: null };
    est.stats = calcStats(est);
    est.hp = real.hp <= 0 ? 0 : Math.max(1, Math.round((real.hp / real.stats.hp) * est.stats.hp));
    sp.party = sp.party.slice();
    sp.party[sp.active] = est;
    if (!this.seen.abilities.has(real.uid)) sp.vol = { ...sp.vol, ability: 'unknown' };
    try { return fn(); } finally { sp.party = saved.party; sp.vol = saved.vol; }
  },
  // Runs fn as if the trainer's Pokémon at idx were out (fresh, with no stat changes).
  withEnemy(idx, fn) {
    const se = this.sides.e;
    if (idx === se.active) return fn();
    const saved = { active: se.active, vol: se.vol };
    se.active = idx; se.vol = this.freshVol();
    try { return fn(); } finally { se.active = saved.active; se.vol = saved.vol; }
  },
  // Damage per turn of a move, and its hit chance (0-1). Two-turn moves count half, multi-hit moves all hits.
  aiHit(atk, def, raw) {
    const mv = this.resolveMove(atk, raw);
    if (mv.cat === 'X' || (this.targetsFoe(mv) && this.abilityBlocks(def, mv))) return { dmg: 0, acc: 1 };
    if (mv.id !== 'guess' && this.aiFails(atk, def, mv)) return { dmg: 0, acc: 1 };
    const t = this.active(def), u = this.active(atk);
    if (mv.ohko) {
      const ok = !t._dmax && t.level <= u.level && this.tab(def) !== 'sturdy' && !(mv.ohko === 'Ice' && this.types(def).includes('Ice'));
      return { dmg: ok && this.effectiveness(atk, def, mv) ? t.hp : 0, acc: ok ? Math.min(1, this.accuracy(atk, mv, def) / 100) : 1 };
    }
    let { dmg } = this.calcDamage(atk, def, mv, { roll: 0.92 });
    if (!mv.z && !mv.max) {
      if (mv.id === 'tripleaxel' || mv.id === 'triplekick') dmg *= 6;
      else if (mv.id === 'beatup') dmg *= this.beatUpTeam(atk).length;
      else if (mv.hits === 5) dmg *= this.ab(atk) === 'skilllink' ? 5 : 3;
      else if (mv.hits === 2 || mv.hits === 3) dmg *= mv.hits;
      const sunny = (mv.id === 'solarbeam' || mv.id === 'solarblade') && this.weather() === 'sun';
      if (mv.charge && !sunny) dmg *= 0.5;
    }
    if (this.sides[def].vol.sub && !mv.sound && !mv.bypassSub && this.ab(atk) !== 'infiltrator') dmg = Math.min(dmg, this.sides[def].vol.sub);
    const acc = this.accuracy(atk, mv, def);
    return { dmg, acc: (acc || 100) / 100 };
  },
  // Will this move fail right now for a reason anyone can see?
  aiFails(atk, def, mv) {
    const u = this.active(atk), t = this.active(def), v = this.sides[atk].vol, tv = this.sides[def].vol;
    if (mv.z || mv.max) return false;
    switch (mv.id) {
      case 'fakeout': return v.moveActions > 0;
      case 'upperhand': return true; // only works if the foe goes for a priority move
      case 'lastresort': return !this.movesOf(atk).every((m) => m.id === 'lastresort' || v.usedMoves.has(m.id)) || this.movesOf(atk).length < 2;
      case 'snore': return u.status !== 'slp';
      case 'spitup': case 'swallow': return !v.stockpile;
      case 'belch': return !this.ateBerry.has(u.uid);
      case 'counter': case 'mirrorcoat': case 'comeuppance': return true; // can't be planned on
      case 'futuresight': return !!this.sides[def].cond.future;
      case 'healingwish': case 'batonpass': return !this.benched(atk).length;
      case 'teleport': return this.kind !== 'wild' && !this.benched(atk).length;
      case 'poltergeist': return !t.item;
      case 'fling': return !this.flingPower(u.item);
      case 'dreameater': return t.status !== 'slp';
      case 'endeavor': return t.hp <= u.hp;
      case 'sketch': return !tv.lastUsed || u.moves.some((m) => m.id === tv.lastUsed);
      case 'attract': return tv.attract || !u.gender || !t.gender || u.gender === t.gender || this.ab(def) === 'oblivious';
      case 'psychoshift': return !u.status || !this.canStatus(def, u.status, atk);
      case 'torment': return tv.torment || !!t._dmax;
      case 'wish': return !!this.sides[atk].cond.wish;
      case 'helpinghand': case 'coaching': case 'dragoncheer': case 'followme': case 'ragepowder':
      case 'afteryou': case 'allyswitch': case 'magneticflux': case 'quash': return true;
    }
    if (WEIGHT_MOVES.has(mv.id) && t._dmax) return true;
    if (this.targetsFoe(mv) && tv.invuln) return true;
    if (mv.cat === 'X' && this.targetsFoe(mv) && tv.sub && !mv.bypassSub && !mv.sound) return true;
    if (mv.powder && this.types(def).includes('Grass')) return true;
    if (mv.cat === 'X' && this.targetsFoe(mv) && this.ab(atk) === 'prankster' && this.types(def).includes('Dark')) return true;
    if (mv.id === 'thunderwave' && typeEffectiveness('Electric', this.types(def)) === 0) return true;
    return false;
  },
  // The moves the trainer expects from your Pokémon: those it has used, plus a guessed attack
  // of each of its types (its stronger attacking stat, power growing with level).
  foeMoves() {
    const mon = this.active('p'), v = this.sides.p.vol;
    const ids = v.tf ? v.tf.moves.map((m) => m.id) : [...(this.seen.moves.get(mon.uid) || [])];
    const list = ids.map((id) => MOVES[id]);
    const base = mon._mega ? MEGA_FORMS[mon._mega].base : POKEMON[mon.id].base;
    const pow = Math.max(50, Math.min(90, 40 + mon.level));
    for (const type of this.types('p')) {
      if (type === '???') continue;
      list.push({ id: 'guess', name: type, type, cat: base.atk >= base.spa ? 'P' : 'S', pow, acc: 100, prio: 0 });
    }
    return mon._dmax ? list.map((m) => (m.id === 'guess' ? { ...m, pow: 120, max: true } : this.maxMove(m, mon))) : list;
  },
  // The hardest hit your Pokémon is expected to land on the trainer's active Pokémon.
  foeThreat() {
    let best = { dmg: 0, mv: null };
    for (const mv of this.foeMoves()) {
      const { dmg, acc } = this.aiHit('p', 'e', mv);
      if (dmg * acc > best.dmg) best = { dmg: dmg * acc, mv };
    }
    return best;
  },
  // Does the trainer's move go before your expected move? Ties count as no.
  movesFirst(mv, foeMv) {
    const a = this.movePriority('e', mv), b = foeMv ? this.movePriority('p', foeMv) : 0;
    if (a !== b) return a > b;
    const d = this.speed('e') - this.speed('p');
    return this.field.trickroom ? d < 0 : d > 0;
  },
  // How good a move is right now. threat: foeThreat() for the trainer's active Pokémon.
  scoreMove(raw, threat) {
    const me = this.active('e'), foe = this.active('p');
    const mv = this.abilityMove('e', this.resolveMove('e', raw));
    if (this.targetsFoe(mv) && mv.cat !== 'X' && this.abilityBlocks('p', mv)) return 0;
    const first = this.movesFirst(mv, threat.mv);
    const doomed = threat.dmg >= me.hp; // your next hit knocks it out
    if (mv.cat === 'X') {
      if (mv.id === 'destinybond' && doomed && first && !this.aiFails('e', 'p', mv)) return 0.9;
      if (doomed && !first) return 0.005; // it would faint before this move happens (an attack still helps if you miss)
      if (this.targetsFoe(mv) && this.abilityBlocks('p', mv)) return 0;
      if (this.aiFails('e', 'p', mv)) return 0;
      if ((mv.bounce) && !mv.z && this.tab('p') === 'magicbounce') return 0.001; // it would bounce back
      if (mv.zfx && mv.zfx.stat) return 0.6;
      if (doomed) return mv.stall && this.sides.e.vol.protectChain === 0 ? 0.03 : 0.005;
      return this.scoreStatus(mv, threat);
    }
    if (doomed && !first) return 0.01;
    const { dmg, acc } = this.aiHit('e', 'p', mv);
    let score = (Math.min(dmg, foe.hp) / foe.hp) * acc;
    const ko = dmg >= foe.hp;
    if (ko) score += first ? 1.5 : 0.5; // a knockout before you can hit back is best
    if (!mv.z && !mv.max) {
      if (mv.recharge && !ko) score *= 0.7;
      if (mv.selfdestruct && !ko) score *= me.hp < me.stats.hp * 0.3 ? 0.8 : 0.15;
      if (mv.id === 'finalgambit' && !ko) score *= 0.2;
      if (mv.id === 'fakeout' && !this.sides.e.vol.moveActions) score += 0.3;
      if (mv.id === 'focuspunch') score *= 0.6;
      if (mv.id === 'steelbeam' && !ko) score *= me.hp > me.stats.hp * 0.6 ? 0.8 : 0.3;
      if (mv.crash) score *= 0.6 + 0.4 * acc;
    }
    return score;
  },
  // Status moves: worth something only when they'd help now.
  scoreStatus(mv, threat) {
    const me = this.active('e'), foe = this.active('p');
    const ev = this.sides.e.vol, pv = this.sides.p.vol, ec = this.sides.e.cond, pc = this.sides.p.cond;
    const safe = threat.dmg * 2 < me.hp; // time to set up
    const hpFrac = me.hp / me.stats.hp, foeFrac = foe.hp / foe.stats.hp;
    const foeBoosts = Object.values(pv.stages).reduce((s, x) => s + Math.max(0, x), 0);
    const myBoosts = Object.values(ev.stages).reduce((s, x) => s + Math.max(0, x), 0);
    const foePhysical = threat.mv ? threat.mv.cat === 'P' : true;
    const id = mv.id;
    if (mv.heal || ['synthesis', 'moonlight', 'morningsun', 'swallow'].includes(id)) {
      if (ev.healBlock || hpFrac > 0.55) return 0.01;
      return threat.dmg < me.stats.hp * 0.5 ? 0.7 * (1 - hpFrac) + 0.2 : 0.1;
    }
    if (mv.stall) return ev.protectChain ? 0 : (foe.status === 'psn' || foe.status === 'tox' || foe.status === 'brn' || pv.leechSeed || pv.curse || pv.perish ? 0.35 : 0.04);
    if (mv.status) {
      const s = mv.status.s;
      if (!this.canStatus('p', s, 'e') || foeFrac < 0.35 || pc.safeguard) return 0;
      if (s === 'slp') return 0.5;
      if (s === 'par') return this.speed('p') > this.speed('e') ? 0.45 : 0.3;
      if (s === 'brn') return foePhysical ? 0.45 : 0.25;
      if (s === 'tox') return 0.4;
      return 0.25;
    }
    if (mv.weather) {
      if (this.field.weather === mv.weather) return 0;
      const fits = { sun: 'Fire', rain: 'Water', sand: 'Rock', snow: 'Ice' }[mv.weather];
      return this.movesOf('e').some((m) => MOVES[m.id].type === fits) || this.types('e').includes(fits) ? 0.25 : 0.03;
    }
    if (mv.terrain) {
      if (this.field.terrain === mv.terrain) return 0;
      return this.movesOf('e').some((m) => MOVES[m.id].type === TERRAIN[mv.terrain].type) ? 0.2 : 0.03;
    }
    if (mv.side) {
      const key = mv.side;
      if (key === 'reflect' || key === 'lightscreen') return ec[key] ? 0 : (foePhysical === (key === 'reflect') ? 0.35 : 0.08);
      if (['spikes', 'stealthrock', 'toxicspikes', 'stickyweb'].includes(key)) {
        const full = key === 'spikes' ? pc.spikes >= 3 : key === 'toxicspikes' ? pc.toxicspikes >= 2 : pc[key];
        return full ? 0 : this.benched('p').length >= 2 ? (key === 'stealthrock' ? 0.35 : 0.25) : 0.05;
      }
      if (key === 'tailwind') return ec.tailwind ? 0 : this.speed('e') <= this.speed('p') ? 0.3 : 0.05;
      if (key === 'safeguard' || key === 'mist') return ec[key] ? 0 : 0.06;
      return 0.02;
    }
    if (mv.field) {
      if (mv.field === 'trickroom') return this.field.trickroom ? 0 : this.speed('e') < this.speed('p') ? 0.3 : 0;
      return this.field[mv.field] ? 0 : 0.04;
    }
    if (mv.forceSwitch) return foeBoosts >= 2 && this.benched('p').length ? 0.45 : 0.02;
    switch (id) {
      case 'transform': return 1;
      case 'splash': return 0.01;
      case 'haze': return foeBoosts >= 2 ? 0.5 : 0.01;
      case 'clearsmog': return 0;
      case 'substitute': return !ev.sub && hpFrac > 0.5 && threat.dmg < me.stats.hp / 4 ? 0.35 : 0;
      case 'leechseed': return !pv.leechSeed && !this.types('p').includes('Grass') && foeFrac > 0.5 ? 0.35 : 0;
      case 'yawn': return !pv.yawn && this.canStatus('p', 'slp', 'e') && foeFrac > 0.5 ? 0.35 : 0;
      case 'taunt': return pv.taunt ? 0 : (this.foeMoves().some((m) => m.cat === 'X') ? 0.3 : 0.05);
      case 'encore': return pv.lastMove && MOVES[pv.lastMove].cat === 'X' && !pv.encore ? 0.4 : 0;
      case 'disable': return pv.lastMove && MOVES[pv.lastMove].cat !== 'X' && !pv.disabled ? 0.2 : 0;
      case 'curse': return this.types('e').includes('Ghost') ? (!pv.curse && hpFrac > 0.6 && foeFrac > 0.6 ? 0.3 : 0) : (safe && ev.stages.atk < 2 ? 0.3 : 0);
      case 'destinybond': return 0.02;
      case 'perishsong': return pv.perish ? 0 : 0.08;
      case 'painsplit': return foe.hp > me.hp ? Math.min(0.6, (foe.hp - me.hp) / (2 * me.stats.hp) + 0.1) : 0;
      case 'bellydrum': return safe && hpFrac > 0.6 && ev.stages.atk < 6 ? 0.45 : 0;
      case 'rest': return !this.statusBlock('e', 'slp', null, true) && (hpFrac < 0.35 || (me.status && hpFrac < 0.6)) ? 0.5 : 0;
      case 'batonpass': return myBoosts >= 2 && this.benched('e').length ? 0.4 : 0.01;
      case 'teleport': return 0.01;
      case 'healingwish': case 'memento': return hpFrac < 0.25 && this.benched('e').length ? 0.4 : 0.01;
      case 'focusenergy': return ev.focusEnergy || !safe ? 0 : 0.15;
      case 'trick': case 'switcheroo': return 0.03;
      case 'aquaring': case 'ingrain': return ev[id === 'aquaring' ? 'aquaRing' : 'ingrain'] ? 0 : (safe ? 0.15 : 0.03);
      case 'stockpile': return ev.stockpile && ev.stockpile.n >= 3 ? 0 : (safe ? 0.2 : 0.02);
      case 'healpulse': return 0;
      case 'psychup': return foeBoosts >= 2 ? 0.4 : 0;
      case 'attract': return foeFrac > 0.4 ? 0.3 : 0.05;
      case 'healbell': { const sick = this.sides.e.party.filter((m) => m.hp > 0 && m.status).length; return sick ? 0.15 + 0.1 * sick : 0; }
      case 'sketch': return 0.3;
      case 'wish': return safe && hpFrac < 0.75 ? 0.35 : 0.03;
      case 'psychoshift': return 0.45;
      case 'torment': return foeFrac > 0.5 ? 0.12 : 0.03;
      case 'defog': {
        const mine = ec.spikes || ec.toxicspikes || ec.stealthrock || ec.stickyweb;
        return mine && this.benched('e').length ? 0.35 : pc.reflect || pc.lightscreen || pc.auroraveil ? 0.3 : 0.03;
      }
      case 'guardsplit': case 'powersplit': {
        const keys = id === 'guardsplit' ? ['def', 'spd'] : ['atk', 'spa'], sum = (s) => keys.reduce((n, k) => n + this.rawStats(s)[k], 0);
        return sum('p') > sum('e') * 1.3 ? 0.3 : 0;
      }
      case 'powertrick': { const r = this.rawStats('e'); return safe && !ev.powerTrick && r.def > r.atk * 1.3 ? 0.3 : 0; }
    }
    let score = 0.05;
    if (mv.confuse && !pv.confused && this.ab('p') !== 'owntempo' && foeFrac > 0.4 && !pc.safeguard) score = Math.max(score, 0.25);
    // A boost only pays off if the Pokémon will live long enough to use it.
    if (mv.stat && mv.stat.who === 'self') {
      const keys = Object.keys(mv.stat.ch).filter((k) => mv.stat.ch[k] > 0);
      const room = keys.some((k) => ev.stages[k] < 2);
      score = safe && room ? 0.25 + 0.05 * keys.length : 0.01;
    }
    if (mv.stat && mv.stat.who === 'foe') {
      const k = Object.keys(mv.stat.ch)[0];
      if (pv.stages[k] > -2 && !pc.mist) score = Math.max(score, 0.1);
    }
    return score;
  },
  // How well the trainer's active Pokémon does against yours: damage it deals (share of your HP)
  // minus damage it takes (share of its own), plus bonuses for speed and a first-strike knockout.
  // entering: it switches in now and takes a hit before it can act.
  matchup(entering) {
    const me = this.active('e'), foe = this.active('p');
    const threat = this.foeThreat();
    let off = 0, koFirst = false;
    for (const i of this.usableMoves('e')) {
      const mv = this.abilityMove('e', this.moveFor('e', i));
      const { dmg, acc } = this.aiHit('e', 'p', mv);
      off = Math.max(off, Math.min(1, (dmg * acc) / foe.hp));
      if (dmg >= foe.hp && this.movesFirst(mv, threat.mv)) koFirst = true;
    }
    const taken = Math.min(1, threat.dmg / Math.max(1, me.hp));
    let v = off - taken + (this.movesFirst({ prio: 0 }, null) ? 0.15 : 0) + (koFirst && !entering ? 0.5 : 0);
    if (entering) v -= taken * 0.5;
    // Entry hazards on its side cost HP on the way in.
    if (entering) {
      const c = this.sides.e.cond;
      let lose = c.stealthrock ? typeEffectiveness('Rock', this.types('e')) / 8 : 0;
      if (this.grounded('e')) lose += [0, 1 / 8, 1 / 6, 1 / 4][c.spikes];
      v -= Math.min(1, (lose * me.stats.hp) / Math.max(1, me.hp)) * 0.5;
    }
    return v;
  },
  // Does the smarter AI choose now? trainer.smart is true, false, or how often it does (0.5: about half of the time).
  thinksAhead() { const s = this.trainer && this.trainer.smart; return typeof s === 'number' ? RNG.next() < s : !!s; },
  // The trainer's next Pokémon: the teammate that does best against yours.
  // benchOnly: pick among the ones not out now (U-turn, Volt Switch, Baton Pass).
  pickSendOut(benchOnly = false) {
    if (this.kind === 'trainer' && this.thinksAhead()) return this.smartSendOut(benchOnly);
    const se = this.sides.e, party = se.party;
    const alive = party.map((m, i) => i).filter((i) => party[i].hp > 0 && (!benchOnly || i !== se.active));
    if (alive.length <= 1 || this.kind !== 'trainer' || this.active('p').hp <= 0) return alive.length ? alive[0] : -1;
    const saved = this.moldBreaking;
    this.moldBreaking = null;
    try {
      return this.foeView(() => {
        let best = alive[0], bestV = -Infinity;
        for (const i of alive) {
          const v = this.withEnemy(i, () => this.matchup(false));
          if (v > bestV) { bestV = v; best = i; }
        }
        return best;
      });
    } finally { this.moldBreaking = saved; }
  },
  // Heal now? Only when HP is low, the item makes a real difference, and the Pokémon would
  // survive your next hit afterwards.
  wantsHeal(threat) {
    const me = this.active('e'), item = TRAINER_HEALS[this.trainerItem];
    if (!item || me.hp <= 0 || me.hp > me.stats.hp / 3) return false;
    const gain = Math.min(me.stats.hp - me.hp, item.heal);
    if (gain < me.stats.hp * 0.2 && !(item.cure && me.status)) return false;
    return me.hp + gain > threat.dmg;
  },
  enemyItem() {
    const item = TRAINER_HEALS[this.trainerItem], mon = this.active('e');
    this.trainerItem = null;
    this.msg(T`${this.trainer ? this.trainer.title : T('The foe')} used a ${item.name}!`);
    const before = mon.hp;
    mon.hp = Math.min(mon.stats.hp, mon.hp + item.heal);
    if (mon.hp > before) { this.hpEvent('e'); this.msg(T`${this.label('e')} recovered ${mon.hp - before} HP!`); }
    if (item.cure && (mon.status || this.sides.e.vol.confused)) {
      mon.status = null; mon.slp = 0; this.sides.e.vol.confused = 0;
      this.msg(T`${this.label('e')} is cured of its status!`);
    }
    this.push({ t: 'refresh' });
  },
  enemySwitch(idx) {
    this.msg(T`${this.trainer ? this.trainer.title : T('The foe')} withdrew ${monName(this.active('e'))}!`);
    this.endDynamax('e', true);
    this.switchOut('e');
    this.push({ t: 'recall', side: 'e' });
    this.switchIn('e', idx);
  },

  // The trainer's action this turn: a move ({ idx, gimmick }), { type: 'switch', idx } or
  // { type: 'item' }. In order: a knockout it can land first, a healing item, a better teammate,
  // then the best move.
  chooseEnemyAction() {
    const moves = this.movesOf('e');
    const usable = this.usableMoves('e');
    if (this.kind === 'wild') return usable.length ? { idx: RNG.pick(usable) } : { idx: -1 };
    if (this.thinksAhead()) return this.smartAction();
    const g = this.trainer && this.trainer.gimmick;
    const gimmick = g && this.canGimmick('e', g.type) ? g.type : null;
    const switched = this.aiSwitched;
    this.aiSwitched = false;
    this.moldBreaking = this.ab('e') === 'moldbreaker' ? 'e' : null;
    try {
      return this.foeView(() => {
        const threat = this.foeThreat();
        let best = usable.length ? usable[0] : -1, bestScore = -1, bestZ = false, koFirst = false;
        for (const i of usable) {
          const options = [{ mv: this.moveFor('e', i, gimmick === 'dmax' ? 'dmax' : null), z: false }];
          if (gimmick === 'z') { const zm = this.zMove('e', MOVES[moves[i].id]); if (zm) options.push({ mv: zm, z: true }); }
          for (const o of options) {
            const raw = this.scoreMove(o.mv, threat);
            if (raw >= 1.5) koFirst = true;
            const score = raw * (0.85 + RNG.next() * 0.3) * (o.z ? 1.5 : 1);
            if (score > bestScore) { bestScore = score; best = i; bestZ = o.z; }
          }
        }
        const moveAction = { idx: best, gimmick: gimmick === 'z' ? (bestZ ? 'z' : null) : gimmick };
        if (koFirst) return moveAction;
        if (this.wantsHeal(threat)) return { type: 'item' };
        const se = this.sides.e;
        if (!switched && !this.trapped('e') && !this.active('e')._dmax) {
          const now = this.matchup(false);
          // Stat boosts and a substitute are lost on switching, so it stays in more readily with them.
          const keep = Object.values(se.vol.stages).reduce((s, x) => s + Math.max(0, x), 0) * 0.1 + (se.vol.sub ? 0.2 : 0);
          let pick = -1, pickV = now + 0.1 + keep; // switch whenever a teammate does better
          se.party.forEach((m, i) => {
            if (i === se.active || m.hp <= 0) return;
            const v = this.withEnemy(i, () => this.matchup(true));
            if (v > pickV) { pickV = v; pick = i; }
          });
          if (pick >= 0) { this.aiSwitched = true; return { type: 'switch', idx: pick }; }
        }
        return moveAction;
      });
    } finally { this.moldBreaking = null; }
  },
});
