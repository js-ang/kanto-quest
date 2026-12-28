// Turn-based battle engine. The UI calls battle.turn(action) and plays back the returned events.
// Event shapes:
//   { t: 'msg', text }            a line for the text box
//   { t: 'hp', side, hp }         animate a side's HP bar to this value
//   { t: 'send', side, mon }      a new Pokémon comes out
//   { t: 'faint', side }          the active Pokémon faints
//   { t: 'attack', side, move, mtype, mcat, big } / { t: 'hit', side, eff, crit, move, mtype, big }   animation cues
//   { t: 'stat', side, up } / { t: 'statusfx', side, s } / { t: 'recall', side }
//   { t: 'mega', side, form } / { t: 'dmax', side, on } / { t: 'tera', side, type } / { t: 'zpower', side }
//   { t: 'field', weather, terrain } / { t: 'protect', side }
//   { t: 'refresh' }              re-read level/status/xp from the live Pokémon
// Actions: {type:'move', idx, gimmick} (idx -1 = Struggle; gimmick 'mega'|'z'|'dmax'|'tera'), {type:'switch', idx},
//          {type:'item', item, target}, {type:'ball', item}, {type:'run'}
//
// Gimmicks: each side may use one gimmick once per battle. `keys` says which ones the player has unlocked;
// a trainer's `gimmick` ({ type, slot, item?, tera? }) is used only if the player has unlocked that gimmick too.

class Battle {
  constructor({ kind, playerParty, enemyParty, trainer, bag, keys }) {
    this.kind = kind; // 'wild' | 'trainer'
    this.trainer = trainer || null;
    this.bag = bag;
    this.keys = keys || {};
    this.sides = {
      p: { party: playerParty, active: playerParty.findIndex((m) => m.hp > 0), vol: this.freshVol() },
      e: { party: enemyParty, active: 0, vol: this.freshVol() },
    };
    this.used = { p: false, e: false }; // gimmick used this battle
    this.field = { weather: null, weatherTurns: 0, terrain: null, terrainTurns: 0 };
    this.state = 'choose'; // 'choose' | 'forceSwitch' | 'over'
    this.result = null; // 'win' | 'lose' | 'run' | 'caught'
    this.runAttempts = 0;
    this.pendingLearn = []; // [{ mon, move }]
    this.participants = new Set([this.active('p').uid]);
    this.events = [];
  }

  freshVol() {
    return { stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0 }, flinch: false, tf: null, moved: false,
      protect: false, protectChain: 0, usedMoves: new Set() };
  }
  active(side) { const s = this.sides[side]; return s.party[s.active]; }
  foe(side) { return side === 'p' ? 'e' : 'p'; }
  push(e) { this.events.push(e); }
  msg(text) { this.push({ t: 'msg', text }); }
  label(side) {
    const name = monName(this.active(side));
    if (side === 'p') return name;
    return this.kind === 'wild' ? `The wild ${name}` : `The foe's ${name}`;
  }
  lower(side) { return this.label(side).replace(/^The/, 'the'); }
  hpEvent(side) { this.push({ t: 'hp', side, hp: this.active(side).hp }); }
  fieldEvent() { this.push({ t: 'field', weather: this.field.weather, terrain: this.field.terrain }); }

  // ----- Effective values (Transform, Mega Evolution and Terastallization change them) -----
  baseTypes(side) {
    const v = this.sides[side].vol, mon = this.active(side);
    if (v.tf) return v.tf.types;
    return mon._mega ? MEGA_FORMS[mon._mega].types : POKEMON[mon.id].types;
  }
  types(side) { const mon = this.active(side); return mon._tera ? [mon._tera] : this.baseTypes(side); }
  grounded(side) { return !this.types(side).includes('Flying'); }
  movesOf(side) { const v = this.sides[side].vol; return v.tf ? v.tf.moves : this.active(side).moves; }
  stat(side, key, opts = {}) {
    const mon = this.active(side);
    const v = this.sides[side].vol;
    let base = v.tf ? v.tf.stats[key] : mon.stats[key];
    let st = v.stages[key];
    if (opts.ignoreDrops && st < 0) st = 0;
    if (opts.ignoreBoosts && st > 0) st = 0;
    let val = base * (st >= 0 ? (2 + st) / 2 : 2 / (2 - st));
    if (key === 'spe' && mon.status === 'par') val *= 0.5;
    return Math.max(1, Math.floor(val));
  }

  // ----- Gimmick moves -----
  maxMove(base) {
    if (base.typeless) return base;
    if (base.cat === 'X') return { id: 'maxguard', name: 'Max Guard', type: 'Normal', cat: 'X', pow: 0, acc: 0, prio: 4, special: 'maxguard', max: true, from: base.id };
    const fx = MAX_MOVES[base.type];
    return { id: 'max-' + base.type, name: fx.name, type: base.type, cat: base.cat, pow: maxPower(base), acc: 0, prio: 0, max: true, maxFx: fx, from: base.id };
  }
  // The Z-Move a move becomes with the active Pokémon's held Z-Crystal, or null.
  zMove(side, base) {
    const mon = this.active(side);
    const item = ITEMS[mon.item];
    if (!item || item.kind !== 'zcrystal' || base.typeless) return null;
    if (item.zexclusive) {
      const z = Z_EXCLUSIVE[mon.item];
      if (mon.id !== z.species || base.id !== z.from) return null;
      return { id: 'z-' + mon.item, ...z.move, acc: 0, prio: 0, z: true, zfx: z.move, from: base.id };
    }
    if (item.ztype !== base.type) return null;
    if (base.cat === 'X') return { ...base, name: 'Z-' + base.name, z: true, zStatus: Z_STATUS_EFFECTS[base.id] || null, from: base.id };
    return { id: 'z-' + base.type, name: Z_MOVE_NAMES[base.type], type: base.type, cat: base.cat, pow: zPower(base), acc: 0, prio: 0, z: true, from: base.id };
  }
  // The move a slot would use: Max Moves while Dynamaxed (or about to be), Z-Moves when chosen.
  moveFor(side, idx, mode = null) {
    const base = idx < 0 ? MOVES.struggle : MOVES[this.movesOf(side)[idx].id];
    if (this.active(side)._dmax || mode === 'dmax') return this.maxMove(base);
    if (mode === 'z') return this.zMove(side, base) || base;
    return base;
  }
  // Can this side use a gimmick right now?
  canGimmick(side, type) {
    if (this.used[side] || !this.keys[type]) return false;
    if (side === 'e') {
      const g = this.trainer && this.trainer.gimmick;
      if (!g || g.type !== type || this.sides.e.active !== g.slot) return false;
    }
    const mon = this.active(side), vol = this.sides[side].vol;
    if (!mon || mon.hp <= 0) return false;
    if (type === 'mega') { const f = MEGA_FORMS[mon.item]; return !!f && f.species === mon.id && !mon._mega && !vol.tf; }
    if (type === 'z') return this.movesOf(side).some((m, i) => m.pp > 0 && !!this.zMove(side, MOVES[m.id]));
    if (type === 'dmax') return !mon._dmax;
    if (type === 'tera') return !mon._tera;
    return false;
  }
  gimmicksFor(side) { return ['mega', 'z', 'dmax', 'tera'].filter((g) => this.canGimmick(side, g)); }

  activate(side, type) {
    const mon = this.active(side);
    this.used[side] = true;
    const owner = side === 'p' ? 'your' : `${this.trainer ? this.trainer.title : 'the foe'}'s`;
    if (type === 'mega') {
      this.msg(`${this.label(side)}'s ${ITEMS[mon.item].name} is reacting to ${owner} ${side === 'p' ? 'Mega Bracelet' : 'Key Stone'}!`);
      const before = this.label(side);
      mon._mega = mon.item;
      mon.stats = calcStats(mon);
      mon.hp = Math.min(mon.hp, mon.stats.hp);
      this.push({ t: 'mega', side, form: MEGA_FORMS[mon._mega].form });
      this.msg(`${before} has Mega Evolved into ${MEGA_FORMS[mon._mega].name}!`);
      this.push({ t: 'refresh' });
    } else if (type === 'dmax') {
      mon._dmax = { turns: DYNAMAX_TURNS };
      mon.stats = calcStats(mon);
      mon.hp *= 2;
      this.push({ t: 'dmax', side, on: true });
      this.push({ t: 'refresh' });
      this.hpEvent(side);
      this.msg(`${this.label(side)} Dynamaxed!`);
    } else if (type === 'tera') {
      const g = side === 'e' && this.trainer && this.trainer.gimmick;
      mon._tera = (g && g.tera) || teraTypeOf(mon);
      this.push({ t: 'tera', side, type: mon._tera });
      this.msg(`${this.label(side)} has Terastallized into the ${mon._tera} type!`);
      this.push({ t: 'refresh' });
    }
  }
  endDynamax(side, silent = false) {
    const mon = this.active(side);
    if (!mon._dmax) return;
    delete mon._dmax;
    mon.stats = calcStats(mon);
    mon.hp = Math.ceil(mon.hp / 2);
    this.push({ t: 'dmax', side, on: false });
    this.push({ t: 'refresh' });
    this.hpEvent(side);
    if (!silent) this.msg(`${this.label(side)} returned to its normal size!`);
  }
  // Undo every battle-only change on a Pokémon (Mega form, Dynamax, Tera).
  static revert(mon) {
    if (mon._dmax) { delete mon._dmax; mon.hp = Math.ceil(mon.hp / 2); }
    delete mon._mega; delete mon._tera;
    mon.stats = calcStats(mon);
    mon.hp = Math.min(mon.hp, mon.stats.hp);
  }

  // ----- Weather and terrain -----
  setWeather(w) {
    if (this.field.weather === w) return;
    this.field.weather = w; this.field.weatherTurns = FIELD_TURNS;
    this.msg(WEATHER[w].start);
    this.fieldEvent();
  }
  setTerrain(t) {
    if (this.field.terrain === t) return;
    this.field.terrain = t; this.field.terrainTurns = FIELD_TURNS;
    this.msg(TERRAIN[t].start);
    this.fieldEvent();
  }

  // ----- Damage -----
  stab(side, move) {
    if (move.typeless) return 1;
    const orig = this.baseTypes(side), tera = this.active(side)._tera;
    if (tera && move.type === tera) return orig.includes(tera) ? 2 : 1.5;
    return orig.includes(move.type) ? 1.5 : 1;
  }
  calcDamage(atkSide, defSide, move, { crit = false, roll = null } = {}) {
    const atk = this.active(atkSide);
    const eff = move.typeless ? 1 : typeEffectiveness(move.type, this.types(defSide));
    if (eff === 0) return { dmg: 0, eff };
    if (move.fixed === 'level') return { dmg: atk.level, eff: 1 };
    const phys = move.cat === 'P';
    const w = this.field.weather, terr = this.field.terrain;
    let pow = move.pow;
    // Terastallized: weak moves of the Tera type are raised to 60 power.
    if (atk._tera === move.type && pow < 60 && !move.prio && !move.z && !move.max) pow = 60;
    if (move.id === 'solarbeam' && (w === 'rain' || w === 'sand' || w === 'hail')) pow = Math.floor(pow / 2);
    const A = this.stat(atkSide, phys ? 'atk' : 'spa', { ignoreDrops: crit });
    let D = this.stat(defSide, phys ? 'def' : 'spd', { ignoreBoosts: crit });
    if (!phys && w === 'sand' && this.types(defSide).includes('Rock')) D = Math.floor(D * 1.5);
    let dmg = Math.floor(Math.floor((Math.floor((2 * atk.level) / 5 + 2) * pow * A) / D) / 50) + 2;
    if (w === 'sun') dmg *= move.type === 'Fire' ? 1.5 : move.type === 'Water' ? 0.5 : 1;
    if (w === 'rain') dmg *= move.type === 'Water' ? 1.5 : move.type === 'Fire' ? 0.5 : 1;
    if (terr && terr !== 'misty' && TERRAIN[terr].type === move.type && this.grounded(atkSide)) dmg *= 1.3;
    if (terr === 'misty' && move.type === 'Dragon' && this.grounded(defSide)) dmg *= 0.5;
    if (terr === 'grassy' && ['earthquake', 'bulldoze'].includes(move.from || move.id) && this.grounded(defSide)) dmg *= 0.5;
    if (crit) dmg *= 1.5;
    dmg *= roll == null ? 0.85 + RNG.next() * 0.15 : roll;
    dmg *= this.stab(atkSide, move);
    dmg *= eff;
    if (phys && atk.status === 'brn') dmg *= 0.5;
    return { dmg: Math.max(1, Math.floor(dmg)), eff };
  }

  // ----- Turn -----
  turn(action) {
    this.events = [];
    if (this.state === 'over') return this.events;
    if (this.state === 'forceSwitch') {
      this.switchIn('p', action.idx);
      this.state = 'choose';
      return this.events;
    }
    for (const side of ['p', 'e']) Object.assign(this.sides[side].vol, { moved: false, flinch: false, protect: false });

    const enemyAction = this.chooseEnemyAction();

    // Non-move player actions happen first.
    if (action.type === 'run') {
      if (this.tryRun()) { this.msg('Got away safely!'); this.end('run'); return this.events; }
      this.msg("Can't escape!");
    } else if (action.type === 'ball') {
      if (this.throwBall(action.item)) return this.events;
    } else if (action.type === 'item') {
      this.useItem(action.item, action.target);
    } else if (action.type === 'switch') {
      this.msg(`${monName(this.active('p'))}, come back!`);
      this.endDynamax('p', true);
      this.push({ t: 'recall', side: 'p' });
      this.switchIn('p', action.idx);
    }

    // Mega Evolution, Dynamax and Terastallization happen before anyone moves.
    const pG = action.type === 'move' ? action.gimmick : null;
    if (pG && pG !== 'z' && this.canGimmick('p', pG)) this.activate('p', pG);
    if (enemyAction.gimmick && enemyAction.gimmick !== 'z' && this.canGimmick('e', enemyAction.gimmick)) this.activate('e', enemyAction.gimmick);

    // Moves, ordered by priority then speed.
    const queue = [];
    if (action.type === 'move') queue.push({ side: 'p', idx: action.idx, z: pG === 'z' });
    queue.push({ side: 'e', idx: enemyAction.idx, z: enemyAction.gimmick === 'z' });
    const prio = (q) => this.moveFor(q.side, q.idx, q.z ? 'z' : null).prio || 0;
    queue.sort((a, b) => prio(b) - prio(a) || this.stat(b.side, 'spe') - this.stat(a.side, 'spe') || (RNG.next() < 0.5 ? -1 : 1));
    for (const q of queue) {
      if (this.active(q.side).hp <= 0 || this.active(this.foe(q.side)).hp <= 0) continue;
      this.useMove(q.side, q.idx, { z: q.z });
      this.sides[q.side].vol.moved = true;
      if (this.checkFaints()) return this.events;
    }

    this.endOfTurn();
    this.checkFaints();
    return this.events;
  }

  endOfTurn() {
    const alive = ['p', 'e'].filter((s) => this.active(s).hp > 0);
    const f = this.field;
    // Weather damage, then weather countdown.
    if (f.weather === 'sand' || f.weather === 'hail') {
      this.msg(WEATHER[f.weather].tick);
      for (const side of alive) {
        const types = this.types(side), mon = this.active(side);
        const immune = f.weather === 'sand' ? types.some((t) => ['Rock', 'Ground', 'Steel'].includes(t)) : types.includes('Ice');
        if (immune || mon.hp <= 0) continue;
        mon.hp = Math.max(0, mon.hp - Math.max(1, Math.floor(mon.stats.hp / 16)));
        this.msg(`${this.label(side)} is ${f.weather === 'sand' ? 'buffeted by the sandstorm' : 'pelted by hail'}!`);
        this.hpEvent(side);
      }
    }
    if (f.weather && --f.weatherTurns <= 0) { this.msg(WEATHER[f.weather].end); f.weather = null; this.fieldEvent(); }
    // Grassy Terrain heals grounded Pokémon.
    if (f.terrain === 'grassy') {
      for (const side of alive) {
        const mon = this.active(side);
        if (mon.hp <= 0 || mon.hp >= mon.stats.hp || !this.grounded(side)) continue;
        mon.hp = Math.min(mon.stats.hp, mon.hp + Math.max(1, Math.floor(mon.stats.hp / 16)));
        this.msg(`${this.label(side)}'s HP was restored by the Grassy Terrain.`);
        this.hpEvent(side);
      }
    }
    // Burn and poison.
    for (const side of alive) {
      const mon = this.active(side);
      if (mon.hp <= 0) continue;
      if (mon.status === 'brn' || mon.status === 'psn') {
        const d = Math.max(1, Math.floor(mon.stats.hp / (mon.status === 'brn' ? 16 : 8)));
        mon.hp = Math.max(0, mon.hp - d);
        this.msg(`${this.label(side)} is hurt by its ${mon.status === 'brn' ? 'burn' : 'poison'}!`);
        this.hpEvent(side);
      }
    }
    // Dynamax wears off after three turns.
    for (const side of alive) {
      const mon = this.active(side);
      if (mon.hp > 0 && mon._dmax && --mon._dmax.turns <= 0) this.endDynamax(side);
    }
    if (f.terrain && --f.terrainTurns <= 0) { this.msg(TERRAIN[f.terrain].end); f.terrain = null; this.fieldEvent(); }
  }

  // Returns true if the battle ended or the player must pick a replacement.
  checkFaints() {
    let stop = false;
    const e = this.active('e');
    if (e.hp <= 0 && !e._fainted) {
      e._fainted = true;
      this.endDynamax('e', true);
      this.msg(`${this.label('e')} fainted!`);
      this.push({ t: 'faint', side: 'e' });
      this.awardXp(e);
      const next = this.sides.e.party.findIndex((m) => m.hp > 0);
      if (next < 0) { this.end('win'); return true; }
      stop = true;
      this.switchIn('e', next);
    }
    const p = this.active('p');
    if (p.hp <= 0 && !p._fainted) {
      p._fainted = true;
      this.endDynamax('p', true);
      this.msg(`${monName(p)} fainted!`);
      this.push({ t: 'faint', side: 'p' });
      if (!this.sides.p.party.some((m) => m.hp > 0)) {
        this.msg('You have no more Pokémon that can fight!');
        this.end('lose');
        return true;
      }
      this.state = 'forceSwitch';
      stop = true;
    }
    return stop;
  }

  end(result) {
    this.result = result;
    this.state = 'over';
    for (const m of this.sides.p.party) delete m._fainted;
    if (!this.keepForms) this.revertAll();
  }
  // The UI sets keepForms so the last messages still show Mega forms etc., then calls this itself.
  revertAll() { for (const m of [...this.sides.p.party, ...this.sides.e.party]) Battle.revert(m); }

  awardXp(defeated) {
    const total = xpYield(defeated, this.kind === 'trainer');
    const party = this.sides.p.party;
    const lead = this.active('p');
    for (const mon of party) {
      if (mon.hp <= 0 || mon.level >= 100) continue;
      const fought = mon === lead || this.participants.has(mon.uid);
      const amount = fought ? total : Math.floor(total / 2);
      const evs = gainXp(mon, amount);
      if (fought) this.msg(`${monName(mon)} gained ${amount} Exp. Points!`);
      for (const ev of evs) {
        if (ev.levelUp) this.msg(`${monName(mon)} grew to level ${ev.levelUp}!`);
        if (ev.learn) this.msg(`${monName(mon)} learned ${MOVES[ev.learn].name}!`);
        if (ev.learnPending) this.pendingLearn.push({ mon, move: ev.learnPending });
      }
    }
    if (party.some((m) => m !== lead && m.hp > 0 && !this.participants.has(m.uid))) this.msg('The rest of your team gained Exp. Points too.');
    this.push({ t: 'refresh' });
  }

  switchIn(side, idx) {
    const s = this.sides[side];
    s.active = idx;
    s.vol = this.freshVol();
    const mon = this.active(side);
    delete mon._fainted;
    if (side === 'p') { this.participants.add(mon.uid); this.msg(`Go, ${monName(mon)}!`); }
    else this.msg(`${this.trainer ? this.trainer.title : 'The foe'} sent out ${monName(mon)}!`);
    this.push({ t: 'send', side, mon });
  }

  tryRun() {
    if (this.kind !== 'wild') return false;
    this.runAttempts++;
    const ps = this.stat('p', 'spe'), es = this.stat('e', 'spe');
    if (ps >= es) return true;
    return RNG.next() * 256 < (ps * 128) / es + 30 * this.runAttempts;
  }

  throwBall(itemId) {
    const item = ITEMS[itemId];
    this.bag[itemId]--;
    const target = this.active('e');
    this.msg(`You threw a ${item.name}!`);
    const caught = tryCatch(target, item.ball);
    this.push({ t: 'catch', caught, shakes: caught ? 3 : RNG.int(0, 2) });
    if (caught) {
      this.msg(`Gotcha! ${monName(target)} was caught!`);
      this.end('caught');
      return true;
    }
    this.msg(RNG.pick(['Oh no! The Pokémon broke free!', 'Aww! It appeared to be caught!', 'Argh! Almost had it!']));
    return false;
  }

  useItem(itemId, targetIdx) {
    const item = ITEMS[itemId];
    const mon = this.sides.p.party[targetIdx];
    this.bag[itemId]--;
    this.msg(`You used a ${item.name} on ${monName(mon)}.`);
    if (item.kind === 'heal') {
      const before = mon.hp;
      mon.hp = Math.min(mon.stats.hp, mon.hp + item.heal);
      this.msg(`${monName(mon)} recovered ${mon.hp - before} HP.`);
    } else if (item.kind === 'cure') {
      mon.status = null; mon.slp = 0;
      this.msg(`${monName(mon)} is cured!`);
    } else if (item.kind === 'revive') {
      mon.hp = Math.floor(mon.stats.hp / 2);
      this.msg(`${monName(mon)} was revived!`);
    }
    if (mon === this.active('p')) this.hpEvent('p');
    this.push({ t: 'refresh' });
  }

  // ----- Moves -----
  fxInfo(move) { return { move: move.id, mtype: move.typeless ? 'Normal' : move.type, mcat: move.cat, big: !!(move.z || move.max) }; }
  targetsFoe(move) { return move.cat !== 'X' || !!move.status || !!(move.stat && move.stat.who === 'foe') || move.special === 'transform'; }
  accuracy(side, move) {
    if (move.max || (move.z && move.cat !== 'X') || !move.acc) return 0; // never misses (Z status moves keep their accuracy)
    const w = this.field.weather;
    let acc = move.acc;
    if ((move.id === 'thunder' || move.id === 'hurricane') && w === 'rain') return 0;
    if ((move.id === 'thunder' || move.id === 'hurricane') && w === 'sun') acc = 50;
    if (move.id === 'blizzard' && w === 'hail') return 0;
    const st = this.sides[side].vol.stages.acc;
    return acc * (st >= 0 ? (3 + st) / 3 : 3 / (3 - st));
  }

  useMove(side, idx, opts = {}) {
    const mon = this.active(side);
    const vol = this.sides[side].vol;
    const tSide = this.foe(side);
    const target = this.active(tSide);

    // Status checks.
    if (mon.status === 'slp') {
      mon.slp--;
      if (mon.slp > 0) { this.msg(`${this.label(side)} is fast asleep.`); return; }
      mon.status = null;
      this.msg(`${this.label(side)} woke up!`);
      this.push({ t: 'refresh' });
    }
    if (mon.status === 'frz') {
      if (RNG.chance(20)) { mon.status = null; this.msg(`${this.label(side)} thawed out!`); this.push({ t: 'refresh' }); }
      else { this.msg(`${this.label(side)} is frozen solid!`); return; }
    }
    if (vol.flinch && !mon._dmax) { this.msg(`${this.label(side)} flinched and couldn't move!`); return; }
    if (mon.status === 'par' && RNG.chance(25)) { this.msg(`${this.label(side)} is paralyzed! It can't move!`); return; }

    let base;
    if (idx < 0) base = MOVES.struggle;
    else {
      const slot = this.movesOf(side)[idx];
      base = MOVES[slot.id];
      slot.pp = Math.max(0, slot.pp - 1);
    }
    let move = base;
    if (mon._dmax) move = this.maxMove(base);
    else if (opts.z && this.canGimmick(side, 'z')) {
      const zm = this.zMove(side, base);
      if (zm) {
        this.used[side] = true;
        this.push({ t: 'zpower', side });
        this.msg(`${this.label(side)} surrounded itself with its Z-Power!`);
        if (zm.cat !== 'X' || zm.zfx) this.msg(`${this.label(side)} unleashes its full-force Z-Move!`);
        move = zm;
      }
    }
    const lastResortFails = base.special === 'lastresort' && !move.z &&
      !this.movesOf(side).every((m) => m.id === base.id || vol.usedMoves.has(m.id));
    vol.usedMoves.add(base.id);
    if (move.special !== 'maxguard') vol.protectChain = 0;

    this.msg(`${this.label(side)} used ${move.name}!`);
    this.push({ t: 'attack', side, ...this.fxInfo(move) });

    if (lastResortFails) { this.msg('But it failed!'); return; }
    if (move.special === 'maxguard') {
      if (RNG.next() < 1 / Math.pow(3, vol.protectChain)) {
        vol.protect = true; vol.protectChain++;
        this.push({ t: 'protect', side });
        this.msg(`${this.label(side)} protected itself!`);
      } else { vol.protectChain = 0; this.msg('But it failed!'); }
      return;
    }
    if (move.special === 'splash' && !move.z) { this.msg('But nothing happened!'); return; }
    if (move.special === 'haze' && !move.z) {
      this.sides.p.vol.stages = this.freshVol().stages; this.sides.e.vol.stages = this.freshVol().stages;
      this.msg('All stat changes were eliminated!');
      return;
    }

    // Psychic Terrain blocks priority moves aimed at grounded Pokémon; Max Guard blocks everything.
    if (this.targetsFoe(move) && (move.prio || 0) > 0 && this.field.terrain === 'psychic' && this.grounded(tSide)) {
      this.msg(`${this.label(tSide)} is protected by the Psychic Terrain!`); return;
    }
    let throughProtect = false;
    if (this.targetsFoe(move) && this.sides[tSide].vol.protect) {
      if (!move.z || move.cat === 'X') { this.msg(`${this.label(tSide)} protected itself!`); return; }
      throughProtect = true; // Z-Moves break through for a quarter of the damage
    }

    if (move.special === 'transform') {
      if (move.zStatus) this.zStatusEffect(side, move.zStatus);
      const src = this.sides[tSide].vol.tf;
      vol.tf = {
        id: target.id,
        types: [...this.types(tSide)],
        stats: { ...(src ? src.stats : target.stats), hp: mon.stats.hp },
        moves: this.movesOf(tSide).map((m) => ({ id: m.id, pp: 5 })),
      };
      this.msg(`${this.label(side)} transformed into ${monName(target)}!`);
      this.push({ t: 'send', side, mon, tfId: target.id });
      return;
    }

    // Accuracy.
    const acc = this.accuracy(side, move);
    if (acc && !RNG.chance(acc)) { this.msg(`${this.label(side)}'s attack missed!`); return; }

    if (move.cat === 'X') {
      if (move.zStatus) this.zStatusEffect(side, move.zStatus);
      if (move.zfx && move.zfx.stat) { this.changeStats(side, move.zfx.stat); return; } // Extreme Evoboost
      if (move.special === 'splash') { this.msg('But nothing happened!'); return; }
      if (move.special === 'haze') {
        this.sides.p.vol.stages = this.freshVol().stages; this.sides.e.vol.stages = this.freshVol().stages;
        this.msg('All stat changes were eliminated!');
        return;
      }
      this.applyStatusMove(side, tSide, move);
      return;
    }

    const crit = !move.fixed && RNG.chance(move.crit ? 12.5 : 6.25);
    const { dmg, eff } = this.calcDamage(side, tSide, move, { crit });
    if (eff === 0) { this.msg(`It doesn't affect ${this.lower(tSide)}...`); return; }
    const dealt = Math.min(target.hp, throughProtect ? Math.max(1, Math.floor(dmg / 4)) : dmg);
    target.hp -= dealt;
    if (throughProtect) this.msg(`${this.label(tSide)} couldn't fully protect itself and got hurt!`);
    this.push({ t: 'hit', side: tSide, eff, crit, ...this.fxInfo(move) });
    this.hpEvent(tSide);
    if (crit) this.msg('A critical hit!');
    if (eff > 1) this.msg("It's super effective!");
    else if (eff < 1) this.msg("It's not very effective...");

    // Max Moves and Z-Moves have their own effects instead of the base move's.
    if (move.max) {
      const fx = move.maxFx;
      if (fx.foe && target.hp > 0) this.changeStats(tSide, fx.foe);
      if (fx.self && mon.hp > 0) this.changeStats(side, fx.self);
      if (fx.weather) this.setWeather(fx.weather);
      if (fx.terrain) this.setTerrain(fx.terrain);
      return;
    }
    if (move.z) { if (move.zfx && move.zfx.terrain) this.setTerrain(move.zfx.terrain); return; }

    if (move.drain && dealt > 0 && mon.hp < mon.stats.hp) {
      const h = Math.max(1, Math.floor(dealt * move.drain));
      mon.hp = Math.min(mon.stats.hp, mon.hp + h);
      this.msg(`${this.label(tSide)} had its energy drained!`);
      this.hpEvent(side);
    }
    if (move.recoil && dealt > 0) {
      const r = Math.max(1, Math.floor(dealt * move.recoil));
      mon.hp = Math.max(0, mon.hp - r);
      this.msg(`${this.label(side)} is damaged by recoil!`);
      this.hpEvent(side);
    }
    if (target.hp > 0) {
      if (move.status && RNG.chance(move.status.chance)) this.inflict(tSide, move.status.s, false);
      if (move.flinch && !this.sides[tSide].vol.moved && !target._dmax && RNG.chance(move.flinch)) this.sides[tSide].vol.flinch = true;
      if (move.stat && move.stat.who === 'foe' && RNG.chance(move.stat.chance)) this.changeStats(tSide, move.stat.ch);
    }
    if (move.stat && move.stat.who === 'self' && mon.hp > 0) this.changeStats(side, move.stat.ch);
  }

  zStatusEffect(side, fx) {
    if (!fx) return;
    const mon = this.active(side), st = this.sides[side].vol.stages;
    if (fx.stat) this.changeStats(side, fx.stat, ' using its Z-Power');
    if (fx.reset) {
      for (const k of Object.keys(st)) if (st[k] < 0) st[k] = 0;
      this.msg(`${this.label(side)} returned its decreased stats to normal using its Z-Power!`);
    }
    if (fx.heal) {
      mon.hp = mon.stats.hp;
      this.msg(`${this.label(side)} restored its HP using its Z-Power!`);
      this.hpEvent(side);
    }
  }

  applyStatusMove(side, tSide, move) {
    if (move.status) {
      if (move.type === 'Electric' && typeEffectiveness('Electric', this.types(tSide)) === 0) {
        this.msg(`It doesn't affect ${this.lower(tSide)}...`);
        return;
      }
      this.inflict(tSide, move.status.s, true);
    }
    if (move.stat) this.changeStats(move.stat.who === 'self' ? side : tSide, move.stat.ch);
  }

  inflict(side, s, announceFail) {
    const mon = this.active(side);
    const types = this.types(side);
    const immune = (s === 'brn' && types.includes('Fire')) || (s === 'psn' && (types.includes('Poison') || types.includes('Steel'))) ||
      (s === 'par' && types.includes('Electric')) || (s === 'frz' && (types.includes('Ice') || this.field.weather === 'sun'));
    if (!mon.status && this.grounded(side) && (this.field.terrain === 'misty' || (s === 'slp' && this.field.terrain === 'electric'))) {
      if (announceFail) this.msg(`${this.label(side)} surrounds itself with ${this.field.terrain === 'misty' ? 'a protective mist' : 'electrified terrain'}!`);
      return;
    }
    if (mon.status || immune) {
      if (announceFail) this.msg('But it failed!');
      return;
    }
    mon.status = s;
    this.push({ t: 'statusfx', side, s });
    if (s === 'slp') mon.slp = RNG.int(1, 3) + 1;
    const text = { brn: 'was burned', psn: 'was poisoned', par: 'is paralyzed! It may be unable to move', slp: 'fell asleep', frz: 'was frozen solid' }[s];
    this.msg(`${this.label(side)} ${text}!`);
    this.push({ t: 'refresh' });
  }

  changeStats(side, changes, suffix = '') {
    const st = this.sides[side].vol.stages;
    for (const [k, d] of Object.entries(changes)) {
      const before = st[k];
      st[k] = Math.max(-6, Math.min(6, st[k] + d));
      const name = STAT_NAMES[k];
      if (st[k] !== before) this.push({ t: 'stat', side, up: d > 0 });
      if (st[k] === before) this.msg(`${this.label(side)}'s ${name} won't go any ${d > 0 ? 'higher' : 'lower'}!`);
      else if (d >= 3) this.msg(`${this.label(side)}'s ${name} rose drastically${suffix}!`);
      else if (d >= 2) this.msg(`${this.label(side)}'s ${name} sharply rose${suffix}!`);
      else if (d > 0) this.msg(`${this.label(side)}'s ${name} rose${suffix}!`);
      else if (d <= -2) this.msg(`${this.label(side)}'s ${name} harshly fell!`);
      else this.msg(`${this.label(side)}'s ${name} fell!`);
    }
  }

  // ----- Enemy AI -----
  scoreMove(mv) {
    const me = this.active('e'), foe = this.active('p');
    if (mv.cat === 'X') {
      if (mv.special === 'maxguard') return 0.05;
      let score = 0;
      if (mv.status && !foe.status && foe.hp > foe.stats.hp * 0.4) score = 0.3;
      if (mv.stat && mv.stat.who === 'self' && me.hp > me.stats.hp * 0.6) {
        const k = Object.keys(mv.stat.ch)[0];
        if (this.sides.e.vol.stages[k] < 2) score = 0.25;
      }
      if (mv.stat && mv.stat.who === 'foe' && this.sides.p.vol.stages[Object.keys(mv.stat.ch)[0]] > -2) score = Math.max(score, 0.1);
      if (mv.zfx && mv.zfx.stat) score = 0.6;
      if (mv.special === 'transform') score = 1;
      if (mv.special === 'splash') score = 0.01;
      return score;
    }
    const { dmg } = this.calcDamage('e', 'p', mv, { roll: 0.92 });
    const acc = this.accuracy('e', mv);
    let score = Math.min(dmg, foe.hp) / foe.hp * ((acc || 100) / 100);
    if (dmg >= foe.hp) score += 0.5;
    return score;
  }
  chooseEnemyAction() {
    const moves = this.movesOf('e');
    const usable = moves.map((m, i) => i).filter((i) => moves[i].pp > 0);
    if (!usable.length) return { idx: -1 };
    if (this.kind === 'wild') return { idx: RNG.pick(usable) };
    // Trainers: pick the move with the best expected value, with a little randomness.
    // A boss uses its gimmick as soon as its chosen Pokémon is out.
    const g = this.trainer && this.trainer.gimmick;
    const gimmick = g && this.canGimmick('e', g.type) ? g.type : null;
    let best = usable[0], bestScore = -1, bestZ = false;
    for (const i of usable) {
      const options = [{ mv: this.moveFor('e', i, gimmick === 'dmax' ? 'dmax' : null), z: false }];
      if (gimmick === 'z') { const zm = this.zMove('e', MOVES[moves[i].id]); if (zm) options.push({ mv: zm, z: true }); }
      for (const o of options) {
        const score = this.scoreMove(o.mv) * (0.85 + RNG.next() * 0.3) * (o.z ? 1.5 : 1);
        if (score > bestScore) { bestScore = score; best = i; bestZ = o.z; }
      }
    }
    if (gimmick === 'z') return { idx: best, gimmick: bestZ ? 'z' : null };
    return { idx: best, gimmick };
  }
}
