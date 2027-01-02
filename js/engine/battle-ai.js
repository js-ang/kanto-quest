// Trainer AI. Adds methods to Battle (battle.js).
// Wild Pokémon pick a random move. Trainers judge the situation each turn from what they can see: your
// Pokémon's species, types, level, HP bar and stat changes, plus the moves and ability it has shown this
// battle. Moves it hasn't used yet are guessed from its types.

Object.assign(Battle.prototype, {
  // Who is compared with whom: the trainer's Pokémon in one spot and yours in another. In double battles duel() sets them.
  aiMe: 'e', aiYou: 'p',
  // Runs fn with your active Pokémon replaced by the trainer's estimate of it: average IVs and EVs, a
  // neutral nature, no held item, and its ability hidden until it has shown.
  foeView(fn) {
    const out = this.teamSpots('p').map((s) => this.sides[s]), party = out[0].party, vols = out.map((s) => s.vol);
    const guess = party.slice();
    for (const sp of out) {
      sp.party = guess;
      const real = party[sp.active];
      if (!real) continue; // nobody there
      const ivs = {}, evs = {}, ev = Math.min(85, Math.round(real.level * 1.7)); // 510 EVs spread evenly by Lv 50
      for (const k of STAT_KEYS) { ivs[k] = 15; evs[k] = ev; }
      const g = sp.vol.guise;
      const est = { ...real, ...(g ? { id: g.id, shape: null, form: null, _form: null, ability: 0 } : {}), ivs, evs, hyper: null, nature: 'hardy', mint: null, item: null };
      est.stats = calcStats(est);
      est.hp = real.hp <= 0 ? 0 : Math.max(1, Math.round((real.hp / real.stats.hp) * est.stats.hp));
      guess[sp.active] = est;
      if (g || !this.seen.abilities.has(real.uid)) sp.vol = { ...sp.vol, ability: 'unknown' };
    }
    try { return fn(); } finally { out.forEach((sp, i) => { sp.party = party; sp.vol = vols[i]; }); }
  },
  // Runs fn as if the trainer's Pokémon at idx were out (fresh, with no stat changes).
  withEnemy(idx, fn) {
    const se = this.sides[this.aiMe];
    if (idx === se.active) return fn();
    const saved = { active: se.active, vol: se.vol };
    se.active = idx; se.vol = this.freshVol();
    try { return fn(); } finally { se.active = saved.active; se.vol = saved.vol; }
  },
  // Damage per turn of a move, and its hit chance (0-1). Two-turn moves count half, multi-hit moves all hits.
  aiHit(atk, def, raw) {
    const mv = this.resolveMove(atk, raw);
    if (mv.cat === 'X' || (this.targetsFoe(mv) && this.abilityBlocks(def, mv, atk))) return { dmg: 0, acc: 1 };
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
      const sunny = (mv.id === 'solarbeam' || mv.id === 'solarblade') && this.moveWeather(atk) === 'sun';
      if (mv.charge && !sunny) dmg *= 0.5;
    }
    if (this.sides[def].vol.sub && !mv.sound && !mv.bypassSub && !this.pastSub(atk)) dmg = Math.min(dmg, this.sides[def].vol.sub);
    const acc = this.accuracy(atk, mv, def);
    return { dmg, acc: (acc || 100) / 100 };
  },
  // Will this move fail right now for a reason anyone can see?
  aiFails(atk, def, mv) {
    const u = this.active(atk), t = this.active(def), v = this.sides[atk].vol, tv = this.sides[def].vol;
    if (this.primalStops(mv)) return true;
    if (mv.z || mv.max) return false;
    switch (mv.id) {
      case 'fakeout': return v.moveActions > 0;
      case 'upperhand': return true; // only works if the foe goes for a priority move
      case 'lastresort': return !this.movesOf(atk).every((m) => m.id === 'lastresort' || v.usedMoves.has(m.id)) || this.movesOf(atk).length < 2;
      case 'snore': return u.status !== 'slp';
      case 'spitup': case 'swallow': return !v.stockpile;
      case 'belch': return !this.ateBerry.has(u.uid);
      case 'counter': case 'mirrorcoat': case 'comeuppance': case 'metalburst': return true; // can't be planned on
      case 'futuresight': case 'doomdesire': return !!this.spotCond(def).future;
      case 'healingwish': case 'lunardance': case 'batonpass': return !this.benched(atk).length;
      case 'auroraveil': return !['hail', 'snow'].includes(this.weather());
      case 'bide': return !v.bide;
      case 'naturalgift': return !NATURAL_GIFTS[this.held(atk)];
      case 'gearup': case 'magneticflux': return !this.maxTargets(atk).some((s) => this.up(s) && ['plus', 'minus'].includes(this.ab(s)));
      case 'rototiller': return !this.tilled().length;
      case 'darkvoid': return (v.tf ? v.tf.id : u.id) !== DARKRAI;
      case 'venomdrench': return t.status !== 'psn' && t.status !== 'tox';
      case 'strengthsap': return tv.stages.atk <= -6;
      case 'flowershield': return ![atk, def].some((s) => this.types(s).includes('Grass'));
      case 'teleport': return this.kind !== 'wild' && !this.benched(atk).length;
      case 'poltergeist': return !t.item;
      case 'fling': return !this.flingPower(this.held(atk));
      case 'shedtail': return !this.benched(atk).length || !!v.sub || u.hp <= Math.ceil(u.stats.hp / 2);
      case 'simplebeam': return this.ab(def) === 'simple' || FIXED_ABILITIES.has(this.ab(def));
      case 'entrainment': return !this.ab(atk) || this.ab(atk) === this.ab(def) || FIXED_ABILITIES.has(this.ab(def)) || UNTRACEABLE.has(this.ab(atk)) || !!t._dmax;
      case 'dreameater': return t.status !== 'slp';
      case 'endeavor': return t.hp <= u.hp;
      case 'sketch': return !tv.lastUsed || u.moves.some((m) => m.id === tv.lastUsed);
      case 'attract': return tv.attract || !u.gender || !t.gender || u.gender === t.gender || this.ab(def) === 'oblivious';
      case 'psychoshift': return !u.status || !this.canStatus(def, u.status, atk);
      case 'torment': return tv.torment || !!t._dmax;
      case 'wish': return !!this.spotCond(atk).wish;
      case 'helpinghand': case 'coaching': case 'aromaticmist': case 'dragoncheer': case 'followme': case 'ragepowder':
      case 'afteryou': case 'allyswitch': case 'quash': return true;
    }
    if (WEIGHT_MOVES.has(mv.id) && t._dmax) return true;
    if (this.targetsFoe(mv) && tv.invuln) return true;
    if (mv.cat === 'X' && this.targetsFoe(mv) && tv.sub && !mv.bypassSub && !mv.sound) return true;
    if (mv.powder && this.types(def).includes('Grass')) return true;
    if (mv.cat === 'X' && this.targetsFoe(mv) && this.ab(atk) === 'prankster' && this.types(def).includes('Dark')) return true;
    if (mv.id === 'thunderwave' && typeEffectiveness(mv.type, this.types(def)) === 0) return true;
    return false;
  },
  // The moves the trainer expects from your Pokémon: those it has used, plus a guessed attack
  // of each of its types (its stronger attacking stat, power growing with level).
  foeMoves() {
    const mon = this.active(this.aiYou), v = this.sides[this.aiYou].vol;
    const ids = v.tf ? v.tf.moves.map((m) => m.id) : [...(this.seen.moves.get(mon.uid) || [])];
    const list = ids.map((id) => MOVES[id]);
    const base = baseOf(mon);
    const pow = Math.max(50, Math.min(90, 40 + mon.level));
    for (const type of this.types(this.aiYou)) {
      if (type === '???') continue;
      list.push({ id: 'guess', name: type, type, cat: base.atk >= base.spa ? 'P' : 'S', pow, acc: 100, prio: 0 });
    }
    return mon._dmax ? list.map((m) => (m.id === 'guess' ? { ...m, pow: 120, max: true } : this.maxMove(m, mon))) : list;
  },
  // The hardest hit your Pokémon is expected to land on the trainer's active Pokémon.
  foeThreat() {
    let best = { dmg: 0, mv: null };
    for (const mv of this.foeMoves()) {
      const { dmg, acc } = this.aiHit(this.aiYou, this.aiMe, mv);
      if (dmg * acc > best.dmg) best = { dmg: dmg * acc, mv };
    }
    return best;
  },
  // Does the trainer's move go before your expected move? Ties count as no.
  movesFirst(mv, foeMv) {
    const late = (s) => (this.ab(s) === 'stall' ? 0.1 : 0);
    const a = this.movePriority(this.aiMe, mv) - late(this.aiMe), b = (foeMv ? this.movePriority(this.aiYou, foeMv) : 0) - late(this.aiYou);
    if (a !== b) return a > b;
    const d = this.speed(this.aiMe) - this.speed(this.aiYou);
    return this.field.trickroom ? d < 0 : d > 0;
  },
  // How good a move is right now. threat: foeThreat() for the trainer's active Pokémon.
  scoreMove(raw, threat) {
    const me = this.active(this.aiMe), foe = this.active(this.aiYou);
    const mv = this.abilityMove(this.aiMe, this.resolveMove(this.aiMe, raw));
    if (this.targetsFoe(mv) && mv.cat !== 'X' && this.abilityBlocks(this.aiYou, mv)) return 0;
    const first = this.movesFirst(mv, threat.mv);
    const doomed = threat.dmg >= me.hp; // your next hit knocks it out
    if (mv.cat === 'X') {
      if (mv.id === 'destinybond' && doomed && first && !this.aiFails(this.aiMe, this.aiYou, mv)) return 0.9;
      if (doomed && !first) return 0.005; // it would faint before this move happens (an attack still helps if you miss)
      if (this.targetsFoe(mv) && this.abilityBlocks(this.aiYou, mv)) return 0;
      if (this.aiFails(this.aiMe, this.aiYou, mv)) return 0;
      if (mv.bounce && !mv.z && this.tab(this.aiYou) === 'magicbounce') return 0.001; // it would bounce back
      if (mv.zfx && mv.zfx.stat) return 0.6;
      if (doomed) return mv.stall && this.sides[this.aiMe].vol.protectChain === 0 ? 0.03 : 0.005;
      return this.scoreStatus(mv, threat);
    }
    if (doomed && !first) return 0.01;
    const { dmg, acc } = this.aiHit(this.aiMe, this.aiYou, mv);
    let score = (Math.min(dmg, foe.hp) / foe.hp) * acc;
    const ko = dmg >= foe.hp;
    if (ko) score += first ? 1.5 : 0.5; // a knockout before you can hit back is best
    if (!mv.z && !mv.max) {
      if (mv.recharge && !ko) score *= 0.7;
      if (mv.selfdestruct && !ko) score *= me.hp < me.stats.hp * 0.3 ? 0.8 : 0.15;
      if (mv.id === 'finalgambit' && !ko) score *= 0.2;
      if (mv.id === 'fakeout' && !this.sides[this.aiMe].vol.moveActions) score += 0.3;
      if (mv.id === 'focuspunch') score *= 0.6;
      if (mv.id === 'steelbeam' && !ko) score *= me.hp > me.stats.hp * 0.6 ? 0.8 : 0.3;
      if (mv.crash) score *= 0.6 + 0.4 * acc;
    }
    return score;
  },
  // Status moves: worth something only when they'd help now.
  scoreStatus(mv, threat) {
    const me = this.active(this.aiMe), foe = this.active(this.aiYou);
    const ev = this.sides[this.aiMe].vol, pv = this.sides[this.aiYou].vol, ec = this.sides[this.aiMe].cond, pc = this.sides[this.aiYou].cond;
    const safe = threat.dmg * 2 < me.hp; // time to set up
    const hpFrac = me.hp / me.stats.hp, foeFrac = foe.hp / foe.stats.hp;
    const foeBoosts = Object.values(pv.stages).reduce((s, x) => s + Math.max(0, x), 0);
    const myBoosts = Object.values(ev.stages).reduce((s, x) => s + Math.max(0, x), 0);
    const foePhysical = threat.mv ? threat.mv.cat === 'P' : true;
    const id = mv.id;
    if (mv.heal || ['synthesis', 'moonlight', 'morningsun', 'swallow', 'strengthsap', 'lunarblessing'].includes(id)) {
      if (id === 'lunarblessing' && me.status && hpFrac <= 0.9) return 0.35;
      if (ev.healBlock || hpFrac > 0.55) return 0.01;
      return threat.dmg < me.stats.hp * 0.5 ? 0.7 * (1 - hpFrac) + 0.2 : 0.1;
    }
    if (mv.stall) return ev.protectChain ? 0 : (foe.status === 'psn' || foe.status === 'tox' || foe.status === 'brn' || pv.leechSeed || pv.curse || pv.perish ? 0.35 : 0.04);
    if (mv.status) {
      const s = mv.status.s;
      if (!this.canStatus(this.aiYou, s, this.aiMe) || foeFrac < 0.35 || pc.safeguard) return 0;
      if (s === 'slp') return 0.5;
      if (s === 'par') return this.speed(this.aiYou) > this.speed(this.aiMe) ? 0.45 : 0.3;
      if (s === 'brn') return foePhysical ? 0.45 : 0.25;
      if (s === 'tox') return 0.4;
      return 0.25;
    }
    if (mv.weather) {
      if (this.field.weather === mv.weather || this.field.primal) return 0;
      const fits = { sun: 'Fire', rain: 'Water', sand: 'Rock', hail: 'Ice', snow: 'Ice' }[mv.weather];
      return this.movesOf(this.aiMe).some((m) => MOVES[m.id].type === fits) || this.types(this.aiMe).includes(fits) ? 0.25 : 0.03;
    }
    if (mv.terrain) {
      if (this.field.terrain === mv.terrain) return 0;
      return this.movesOf(this.aiMe).some((m) => MOVES[m.id].type === TERRAIN[mv.terrain].type) ? 0.2 : 0.03;
    }
    if (mv.side) {
      const key = mv.side;
      if (key === 'reflect' || key === 'lightscreen') return ec[key] ? 0 : (foePhysical === (key === 'reflect') ? 0.35 : 0.08);
      if (['spikes', 'stealthrock', 'toxicspikes', 'stickyweb'].includes(key)) {
        const full = key === 'spikes' ? pc.spikes >= 3 : key === 'toxicspikes' ? pc.toxicspikes >= 2 : pc[key];
        return full ? 0 : this.benched(this.aiYou).length >= 2 ? (key === 'stealthrock' ? 0.35 : 0.25) : 0.05;
      }
      if (key === 'auroraveil') return ec.auroraveil ? 0 : 0.45;
      if (key === 'tailwind') return ec.tailwind ? 0 : this.speed(this.aiMe) <= this.speed(this.aiYou) ? 0.3 : 0.05;
      if (key === 'safeguard' || key === 'mist') return ec[key] ? 0 : 0.06;
      return 0.02;
    }
    if (mv.field) {
      if (mv.field === 'trickroom') return this.field.trickroom ? 0 : this.speed(this.aiMe) < this.speed(this.aiYou) ? 0.3 : 0;
      if (mv.field === 'watersport') return !this.field.watersport && threat.mv && threat.mv.type === 'Fire' ? 0.25 : 0.01;
      return this.field[mv.field] ? 0 : 0.04;
    }
    if (mv.forceSwitch) return foeBoosts >= 2 && this.benched(this.aiYou).length ? 0.45 : 0.02;
    switch (id) {
      case 'transform': return 1;
      case 'splash': return 0.01;
      case 'haze': return foeBoosts >= 2 ? 0.5 : 0.01;
      case 'clearsmog': return 0;
      case 'substitute': return !ev.sub && hpFrac > 0.5 && threat.dmg < me.stats.hp / 4 ? 0.35 : 0;
      case 'leechseed': return !pv.leechSeed && !this.types(this.aiYou).includes('Grass') && foeFrac > 0.5 ? 0.35 : 0;
      case 'yawn': return !pv.yawn && this.canStatus(this.aiYou, 'slp', this.aiMe) && foeFrac > 0.5 ? 0.35 : 0;
      case 'taunt': return pv.taunt ? 0 : (this.foeMoves().some((m) => m.cat === 'X') ? 0.3 : 0.05);
      case 'encore': return pv.lastMove && MOVES[pv.lastMove].cat === 'X' && !pv.encore ? 0.4 : 0;
      case 'disable': return pv.lastMove && MOVES[pv.lastMove].cat !== 'X' && !pv.disabled ? 0.2 : 0;
      case 'curse': return this.types(this.aiMe).includes('Ghost') ? (!pv.curse && hpFrac > 0.6 && foeFrac > 0.6 ? 0.3 : 0) : (safe && ev.stages.atk < 2 ? 0.3 : 0);
      case 'destinybond': case 'grudge': return 0.02;
      case 'shedtail': return hpFrac > 0.8 && threat.dmg < me.hp / 2 ? 0.25 : 0.02;
      case 'entrainment': case 'simplebeam': case 'mindreader': return 0.03;
      case 'perishsong': return pv.perish ? 0 : 0.08;
      case 'painsplit': return foe.hp > me.hp ? Math.min(0.6, (foe.hp - me.hp) / (2 * me.stats.hp) + 0.1) : 0;
      case 'bellydrum': return safe && hpFrac > 0.6 && ev.stages.atk < 6 ? 0.45 : 0;
      case 'rest': return !this.statusBlock(this.aiMe, 'slp', null, true) && (hpFrac < 0.35 || (me.status && hpFrac < 0.6)) ? 0.5 : 0;
      case 'batonpass': return myBoosts >= 2 && this.benched(this.aiMe).length ? 0.4 : 0.01;
      case 'teleport': return 0.01;
      case 'healingwish': case 'lunardance': case 'memento': return hpFrac < 0.25 && this.benched(this.aiMe).length ? 0.4 : 0.01;
      case 'focusenergy': return ev.focusEnergy || !safe ? 0 : 0.15;
      case 'trick': case 'switcheroo': return 0.03;
      case 'aquaring': case 'ingrain': return ev[id === 'aquaring' ? 'aquaRing' : 'ingrain'] ? 0 : (safe ? 0.15 : 0.03);
      case 'stockpile': return ev.stockpile && ev.stockpile.n >= 3 ? 0 : (safe ? 0.2 : 0.02);
      case 'healpulse': return 0;
      case 'psychup': return foeBoosts >= 2 ? 0.4 : 0;
      case 'attract': return foeFrac > 0.4 ? 0.3 : 0.05;
      case 'healbell': case 'aromatherapy': { const sick = this.sides[this.aiMe].party.filter((m) => m.hp > 0 && m.status).length; return sick ? 0.15 + 0.1 * sick : 0; }
      case 'sketch': return 0.3;
      case 'wish': return safe && hpFrac < 0.75 ? 0.35 : 0.03;
      case 'psychoshift': return 0.45;
      case 'torment': return foeFrac > 0.5 ? 0.12 : 0.03;
      case 'defog': {
        const mine = ec.spikes || ec.toxicspikes || ec.stealthrock || ec.stickyweb;
        return mine && this.benched(this.aiMe).length ? 0.35 : pc.reflect || pc.lightscreen || pc.auroraveil ? 0.3 : 0.03;
      }
      case 'guardsplit': case 'powersplit': {
        const keys = id === 'guardsplit' ? ['def', 'spd'] : ['atk', 'spa'], sum = (s) => keys.reduce((n, k) => n + this.rawStats(s)[k], 0);
        return sum(this.aiYou) > sum(this.aiMe) * 1.3 ? 0.3 : 0;
      }
      case 'takeheart': return me.status ? 0.45 : safe && ev.stages.spa < 2 ? 0.35 : 0.01;
      case 'heartswap': return foeBoosts > myBoosts + 1 ? 0.5 : 0.01;
      case 'venomdrench': return pv.stages.atk > -2 ? 0.3 : 0.03;
      case 'partingshot': return this.benched(this.aiMe).length && pv.stages.atk > -2 && !pc.mist ? 0.3 : 0.03;
      case 'flowershield': return this.types(this.aiMe).includes('Grass') && !this.types(this.aiYou).includes('Grass') && safe && ev.stages.def < 2 ? 0.25 : 0.01;
      case 'magiccoat': return 0.04;
      case 'gearup': { const k = MOVES[id] && this.rawStats(this.aiMe); return safe && ev.stages[k.atk >= k.spa ? 'atk' : 'spa'] < 2 ? 0.3 : 0.01; }
      case 'magneticflux': return safe && ev.stages.def < 2 ? 0.25 : 0.01;
      case 'rototiller': return this.tilled().includes(this.aiMe) && !this.tilled().includes(this.aiYou) && safe && ev.stages.atk < 2 ? 0.3 : 0.01;
      case 'powertrick': { const r = this.rawStats(this.aiMe); return safe && !ev.powerTrick && r.def > r.atk * 1.3 ? 0.3 : 0; }
    }
    let score = 0.05;
    if (mv.confuse && !pv.confused && this.ab(this.aiYou) !== 'owntempo' && foeFrac > 0.4 && !pc.safeguard) score = Math.max(score, 0.25);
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
    const me = this.active(this.aiMe), foe = this.active(this.aiYou);
    const threat = this.foeThreat();
    let off = 0, koFirst = false;
    for (const i of this.usableMoves(this.aiMe)) {
      const mv = this.abilityMove(this.aiMe, this.moveFor(this.aiMe, i));
      const { dmg, acc } = this.aiHit(this.aiMe, this.aiYou, mv);
      off = Math.max(off, Math.min(1, (dmg * acc) / foe.hp));
      if (dmg >= foe.hp && this.movesFirst(mv, threat.mv)) koFirst = true;
    }
    const taken = Math.min(1, threat.dmg / Math.max(1, me.hp));
    let v = off - taken + (this.movesFirst({ prio: 0 }, null) ? 0.15 : 0) + (koFirst && !entering ? 0.5 : 0);
    if (entering) v -= taken * 0.5;
    // Entry hazards on its side cost HP on the way in.
    if (entering) {
      const c = this.sides[this.aiMe].cond;
      let lose = c.stealthrock ? typeEffectiveness('Rock', this.types(this.aiMe)) / 8 : 0;
      if (this.grounded(this.aiMe)) lose += [0, 1 / 8, 1 / 6, 1 / 4][c.spikes];
      v -= Math.min(1, (lose * me.stats.hp) / Math.max(1, me.hp)) * 0.5;
    }
    return v;
  },
  // Does the smarter AI choose now? trainer.smart is true, false, or how often it does (0.5: about half of the time).
  thinksAhead() { const s = this.trainer && this.trainer.smart; return typeof s === 'number' ? RNG.next() < s : !!s; },
  // The trainer's next Pokémon: the teammate that does best against yours.
  // benchOnly: pick among the ones not out now (U-turn, Volt Switch, Baton Pass).
  // spot: the one to fill, in double battles.
  pickSendOut(benchOnly = false, spot = 'e') {
    if (this.double) return this.pickPartner(spot);
    if (this.kind === 'trainer' && this.thinksAhead()) return this.smartSendOut(benchOnly);
    const se = this.sides[this.aiMe], party = se.party;
    const alive = party.map((m, i) => i).filter((i) => party[i].hp > 0 && (!benchOnly || i !== se.active));
    if (alive.length <= 1 || this.kind !== 'trainer' || this.active(this.aiYou).hp <= 0) return alive.length ? alive[0] : -1;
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
    const me = this.active(this.aiMe), item = TRAINER_HEALS[this.trainerItem];
    if (!item || me.hp <= 0 || me.hp > me.stats.hp / 3) return false;
    const gain = Math.min(me.stats.hp - me.hp, item.heal);
    if (gain < me.stats.hp * 0.2 && !(item.cure && me.status)) return false;
    return me.hp + gain > threat.dmg;
  },
  enemyItem(side = 'e') {
    const item = TRAINER_HEALS[this.trainerItem], mon = this.active(side);
    this.trainerItem = null;
    this.msg(T`${this.trainer ? this.trainer.title : T('The foe')} used a ${item.name}!`);
    const before = mon.hp;
    mon.hp = Math.min(mon.stats.hp, mon.hp + item.heal);
    if (mon.hp > before) { this.hpEvent(side); this.msg(T`${this.label(side)} recovered ${mon.hp - before} HP!`); }
    if (item.cure && (mon.status || this.sides[side].vol.confused)) {
      mon.status = null; mon.slp = 0; this.sides[side].vol.confused = 0;
      this.msg(T`${this.label(side)} is cured of its status!`);
    }
    this.push({ t: 'refresh' });
  },
  enemySwitch(idx, side = 'e') {
    this.msg(T`${this.trainer ? this.trainer.title : T('The foe')} withdrew ${this.shownName(side)}!`);
    this.endDynamax(side, true);
    this.switchOut(side);
    this.push({ t: 'recall', side });
    this.switchIn(side, idx);
  },

  // The trainer's action this turn: a move ({ idx, gimmick }), { type: 'switch', idx } or
  // { type: 'item' }. In order: a knockout it can land first, a healing item, a better teammate,
  // then the best move.
  chooseEnemyAction() {
    const moves = this.movesOf(this.aiMe);
    const usable = this.usableMoves(this.aiMe);
    if (this.kind === 'wild') return usable.length ? { idx: RNG.pick(usable) } : { idx: -1 };
    if (this.thinksAhead()) return this.smartAction();
    const g = this.trainer && this.trainer.gimmick;
    const gimmick = g && this.canGimmick(this.aiMe, g.type) ? g.type : null;
    const switched = this.aiSwitched;
    this.aiSwitched = false;
    this.moldBreaking = this.breaker(this.aiMe);
    try {
      return this.foeView(() => {
        const threat = this.foeThreat();
        let best = usable.length ? usable[0] : -1, bestScore = -1, bestZ = false, koFirst = false;
        for (const i of usable) {
          const options = [{ mv: this.moveFor(this.aiMe, i, gimmick === 'dmax' ? 'dmax' : null), z: false }];
          if (gimmick === 'z') { const zm = this.zMove(this.aiMe, MOVES[moves[i].id]); if (zm) options.push({ mv: zm, z: true }); }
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
        const se = this.sides[this.aiMe];
        if (!switched && !this.trapped(this.aiMe) && !this.active(this.aiMe)._dmax) {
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
