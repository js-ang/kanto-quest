// How moves work in battle: the order of checks when a move is used, damage and its side effects, and every
// status move. Adds methods to Battle (battle.js).
//
// Using a move, in order: can it move at all (sleep, freeze, flinch, Taunt..., confusion, love, paralysis),
// PP, Z-Move / Max Move, moves that call other moves, the first turn of two-turn moves, the move's own
// conditions (Fake Out, Sucker Punch...), then against the target: Fly/Dig dodge, Psychic Terrain, Protect,
// absorbing abilities, Magic Bounce, type immunity, accuracy, Substitute. Then the damage or the status effect.
// Two against two, aim() (battle-double.js) says who a move goes for, and a spread move does the part against the target for each.

const CHARGE_TEXT = {
  fly: (n) => T`${n} flew up high!`, dig: (n) => T`${n} burrowed its way under the ground!`, dive: (n) => T`${n} hid underwater!`,
  phantomforce: (n) => T`${n} vanished instantly!`, shadowforce: (n) => T`${n} vanished instantly!`, solarbeam: (n) => T`${n} absorbed light!`, solarblade: (n) => T`${n} absorbed light!`,
  skyattack: (n) => T`${n} became cloaked in a harsh light!`, razorwind: (n) => T`${n} whipped up a whirlwind!`,
  meteorbeam: (n) => T`${n} is overflowing with space power!`, bounce: (n) => T`${n} sprang up!`, freezeshock: (n) => T`${n} became cloaked in a freezing light!`, iceburn: (n) => T`${n} became cloaked in freezing air!`,
};
// Attacks that land two turns later, and how they are announced.
const FUTURE_MOVES = { futuresight: (n) => T`${n} foresaw an attack!`, doomdesire: (n) => T`${n} chose Doom Desire as its destiny!` };
const RAIN_SURE = new Set(['thunder', 'hurricane', 'bleakwindstorm', 'wildboltstorm', 'sandsearstorm']); // never miss in rain
const INVULN_MOVES = { fly: 'fly', bounce: 'fly', dig: 'dig', dive: 'dive', phantomforce: 'phantom', shadowforce: 'phantom' };
const BIND_TEXT = {
  bind: (t, u) => T`${t} was squeezed by ${u}!`, wrap: (t, u) => T`${t} was wrapped by ${u}!`,
  firespin: (t) => T`${t} became trapped in the fiery vortex!`, whirlpool: (t) => T`${t} became trapped in the vortex!`,
  sandtomb: (t) => T`${t} became trapped by the quicksand!`, infestation: (t, u) => T`${t} has been afflicted with an infestation by ${u}!`,
  magmastorm: (t) => T`${t} became trapped by swirling magma!`,
};
const SUN_MOVES = new Set(['solarbeam', 'solarblade', 'weatherball', 'synthesis', 'moonlight', 'morningsun']); // Mega Sol shows itself with these
let METRONOME_POOL = null;

Object.assign(Battle.prototype, {
  // What the UI needs to pick a move's animation (js/fx). scene: a G-Max Move's own one; name: shown in a Z-Move's scene.
  fxInfo(move) { return { move: move.id, scene: move.scene, name: move.name, mtype: move.typeless ? 'Normal' : move.type, mcat: move.cat, big: !!(move.z || move.max) }; },
  // Does the move aim at the foe? (Data leaves `target` out when it does.)
  targetsFoe(move) { return !move.target; },
  noteSeen(side, id) {
    if (this.team(side) !== 'p') return;
    const uid = this.active(side).uid;
    if (!this.seen.moves.has(uid)) this.seen.moves.set(uid, new Set());
    this.seen.moves.get(uid).add(id);
  },

  // Status conditions and effects that stop a Pokémon from moving this turn. Returns true if it can't act.
  cantMove(side, base, q) {
    const mon = this.active(side), vol = this.sides[side].vol;
    if (mon.status === 'slp') {
      mon.slp -= this.ab(side) === 'earlybird' ? 2 : 1;
      if (mon.slp > 0) {
        this.msg(T`${this.label(side)} is fast asleep.`);
        if (!base.sleepUsable) return true;
      } else {
        mon.status = null; mon.slp = 0;
        this.msg(T`${this.label(side)} woke up!`);
        this.push({ t: 'refresh' });
      }
    }
    if (mon.status === 'frz') {
      if (base.defrost || RNG.chance(20)) {
        mon.status = null;
        this.msg(base.defrost ? T`${this.label(side)}'s ${base.name} melted the ice!` : T`${this.label(side)} thawed out!`);
        this.push({ t: 'refresh' });
      } else { this.msg(T`${this.label(side)} is frozen solid!`); return true; }
    }
    // Truant: it only moves every other turn.
    if (this.ab(side) === 'truant') {
      vol.truant = !vol.truant;
      if (!vol.truant) { this.showAbility(side); this.msg(T`${this.label(side)} is loafing around!`); return true; }
    }
    if (vol.flinch && !mon._dmax) {
      this.msg(T`${this.label(side)} flinched and couldn't move!`);
      if (this.ab(side) === 'steadfast') { this.showAbility(side); this.changeStats(side, { spe: 1 }); }
      return true;
    }
    // A move it chose but can't use any more (it was taunted, disabled... earlier this turn).
    if (q && !q.forced && q.idx >= 0) {
      const why = this.moveBlock(side, q.idx), L = this.label(side), n = base.name;
      const text = { disabled: T`${L}'s ${n} is disabled!`, taunt: T`${L} can't use ${n} after the taunt!`,
        imprison: T`${L} can't use its sealed ${n}!`, gravity: T`${L} can't use ${n} because of gravity!`,
        healblock: T`${L} can't use ${n} because of Heal Block!`, throatchop: T`The effects of Throat Chop prevent ${this.lower(side)} from using certain moves!` }[why];
      if (text) { this.msg(text); return true; }
    }
    if (vol.confused) {
      if (--vol.confused <= 0) { vol.confused = 0; this.msg(T`${this.label(side)} snapped out of its confusion!`); this.push({ t: 'refresh' }); }
      else {
        this.msg(T`${this.label(side)} is confused!`);
        if (RNG.chance(33.3)) {
          const A = this.stat(side, 'atk'), D = this.stat(side, 'def');
          const dmg = Math.max(1, Math.floor((Math.floor(Math.floor((Math.floor((2 * mon.level) / 5 + 2) * 40 * A) / D) / 50) + 2) * (0.85 + RNG.next() * 0.15)));
          this.msg(T('It hurt itself in its confusion!'));
          mon.hp = Math.max(0, mon.hp - dmg);
          this.push({ t: 'hit', side, eff: 1, crit: false, move: 'confusion', mtype: 'Normal', mcat: 'P', big: false });
          this.hpEvent(side);
          this.berryCheck(side);
          return true;
        }
      }
    }
    if (vol.attract) {
      this.msg(T`${this.label(side)} is in love with ${this.lower(this.double ? vol.attract : this.foe(side))}!`);
      if (RNG.chance(50)) { this.msg(T`${this.label(side)} is immobilized by love!`); return true; }
    }
    if (mon.status === 'par' && RNG.chance(25)) { this.msg(T`${this.label(side)} is paralyzed! It can't move!`); return true; }
    return false;
  },
  // Not being able to move cancels a two-turn move, Outrage, Rollout and Uproar.
  interrupt(side) {
    const v = this.sides[side].vol;
    if (v.invuln) this.push({ t: 'hide', side, on: false });
    v.charging = null; v.invuln = null; v.lock = null; v.bide = null; v.furyCutter = 0;
  },

  useMove(side, q) {
    const mon = this.active(side), vol = this.sides[side].vol;
    this.lastActor = side;
    vol.moved = true;
    vol.moveActions++;
    if (q.recharge) { vol.recharge = false; vol.truant = false; this.msg(T`${this.label(side)} must recharge!`); return; }
    if (q.dazed) { vol.lastFailed = true; this.msg(T`${this.label(side)} appears incapable of using its power!`); return; } // Battle Tent (tent.js)
    const cont = q.forced ? (vol.charging || vol.lock) : null;
    const idx = cont ? cont.idx : q.idx;
    const base = cont ? MOVES[cont.id] : idx < 0 ? MOVES.struggle : MOVES[this.movesOf(side)[idx].id];
    vol.destinyBond = false; vol.grudge = false;
    if (this.cantMove(side, base, q)) { this.interrupt(side); vol.lastFailed = true; return; }
    if (!cont && idx >= 0) {
      const slot = this.movesOf(side)[idx];
      const pressure = (this.targetsFoe(base) || base.target === 'foeSide') ? this.aimedFoes(side, base, q.target).filter((f) => this.ab(f) === 'pressure' && this.active(f).hp > 0).length : 0;
      slot.pp = Math.max(0, slot.pp - 1 - pressure);
    }
    if (!cont) vol.lastMove = base.id;
    if (!cont && idx >= 0 && !mon._dmax && this.held(side) && ITEMS[mon.item].choice) vol.choice = vol.choice || base.id;
    let move = base;
    if (mon._dmax && !cont) move = this.maxMove(base, mon);
    else if (q.z && !cont && this.canGimmick(side, 'z')) {
      const zm = this.zMove(side, base);
      if (zm) {
        this.used[side] = true;
        this.push({ t: 'zpower', side });
        this.msg(T`${this.label(side)} surrounded itself with its Z-Power!`);
        if (zm.cat !== 'X' || zm.zfx) this.msg(T`${this.label(side)} unleashes its full-force Z-Move!`);
        move = zm;
      }
    }
    this.executeMove(side, move, base, { cont: !!cont, idx, target: cont ? cont.target : q.target });
  },

  // The foes a move is aimed at, before anything draws it elsewhere (for Pressure).
  aimedFoes(side, base, chosen) {
    if (!this.double) return [this.foe(side)];
    if (base.spread || base.target) return this.foes(side);
    return !chosen ? [this.foe(side)] : this.team(chosen) === this.team(side) ? [] : [this.up(chosen) ? chosen : this.foe(side)];
  },
  // Runs a move once it's going ahead. ctx: { cont (second turn of a two-turn or locked move), idx, called, target (double battles) }.
  executeMove(side, move, base, ctx = {}) {
    const mon = this.active(side), vol = this.sides[side].vol;
    const special = !!(move.z || move.max);
    // Moves that call another move.
    if (base.calls && !move.max) {
      this.msg(T`${this.label(side)} used ${move.name}!`);
      if (move.zStatus) this.zStatusEffect(side, move.zStatus);
      vol.usedMoves.add(base.id);
      if (!ctx.called) this.noteSeen(side, base.id);
      const calledId = this.calledMove(side, base, ctx.target);
      if (calledId) this.push({ t: 'attack', side, ...this.fxInfo(base), result: 'hit', ...(this.double ? { target: [side], results: {} } : {}) });
      if (!calledId) { this.fail(); vol.prevMove = vol.lastUsed; vol.lastUsed = base.id; vol.lastFailed = true; return; }
      const called = MOVES[calledId];
      if (base.id === 'metronome') this.msg(T`Waggling a finger let it use ${called.name}!`);
      this.executeMove(side, called, called, { called: base.id });
      return;
    }
    move = this.abilityMove(side, this.resolveMove(side, move));
    if (!ctx.called) { vol.usedMoves.add(base.id); this.noteSeen(side, base.id); }
    if (!STALL_MOVES.has(move.id) && !STALL_MOVES.has(base.id)) vol.protectChain = 0;
    if (base.id !== 'allyswitch') vol.swapChain = 0;
    if (base.id !== 'rage') vol.rage = false;
    if (base.id !== 'furycutter') vol.furyCutter = 0;

    // Two-turn moves: the first turn charges up (Solar Beam and Solar Blade fire at once in sunshine).
    if (base.charge && !special && !ctx.cont) {
      const sunny = (base.id === 'solarbeam' || base.id === 'solarblade') && this.moveWeather(side) === 'sun';
      if (!sunny) {
        vol.charging = { id: base.id, idx: ctx.idx, target: ctx.target };
        const inv = INVULN_MOVES[base.id];
        this.push({ t: 'chargeup', side, move: base.id, mtype: move.type });
        if (inv) { vol.invuln = inv; this.push({ t: 'hide', side, on: true }); }
        this.msg((CHARGE_TEXT[base.id] || ((n) => T`${n} is charging up!`))(this.label(side)));
        if (base.id === 'meteorbeam') this.changeStats(side, { spa: 1 });
        return;
      }
    }
    if (ctx.cont && vol.charging) {
      vol.charging = null;
      if (vol.invuln) { vol.invuln = null; this.push({ t: 'hide', side, on: false }); }
    }

    if (ctx.called !== 'metronome') this.msg(T`${this.label(side)} used ${move.name}!`);
    if (SUN_MOVES.has(move.id) && this.ab(side) === 'megasol' && this.weather() !== 'sun') this.showAbility(side);
    vol.prevMove = vol.lastUsed; vol.prevFailed = vol.lastFailed;
    vol.lastUsed = base.id;
    this.field.lastMove = base.id;
    if (move.zStatus) this.zStatusEffect(side, move.zStatus);
    if (move.special === 'maxguard') {
      vol.lastFailed = !this.stall(side, 'maxguard');
      if (vol.lastFailed) this.fail();
      return;
    }
    if (base.id === 'bide' && !special && this.bide(side, ctx)) return;
    const targets = this.double ? this.aim(side, move, base, ctx) : [this.foe(side)];
    const cue = { t: 'attack', side, ...this.fxInfo(move), weather: this.moveWeather(side), result: 'fail' }; // the result is filled in below
    if (this.double) Object.assign(cue, { target: targets, results: {} });
    this.push(cue);

    // Explosion and Self-Destruct: the user faints whatever happens (Damp stops them).
    let selfKO = false;
    if (base.selfdestruct === 'always' && !special) {
      const damp = this.spots.find((s) => this.active(s).hp > 0 && this.ab(s) === 'damp');
      if (damp) {
        this.showAbility(damp, 'damp');
        this.msg(T`${this.label(side)} cannot use ${move.name}!`);
        vol.lastFailed = true;
        return;
      }
      selfKO = true;
    }
    // Locked moves start now (Rollout's power depends on the turn).
    if (base.lock && !special && !vol.lock) {
      vol.lock = { id: base.id, idx: ctx.idx, kind: base.lock, n: 0, target: ctx.target,
        turns: base.lock === 'rampage' ? RNG.int(2, 3) : base.lock === 'rollout' ? 5 : 3 };
      if (base.lock === 'uproar') this.msg(T`${this.label(side)} caused an uproar!`);
    }
    if (base.id === 'echoedvoice' && !special) this.field.echo = { turn: this.field.turn, n: this.echoCount() };

    let result = false;
    for (const tSide of targets) {
      if (this.state === 'over' || (mon.hp <= 0 && targets.length > 1)) break;
      this.fxWhy = 'fail';
      const r = this.runMove(side, tSide, move, base, targets.length > 1 ? { ...ctx, spread: true } : ctx);
      if (this.double) cue.results[tSide] = r === 'hit' ? 'hit' : r === 'quiet' ? 'none' : this.fxWhy;
      if (r && result !== 'hit') result = r; // a spread move worked if it did on anyone
    }
    if (targets.length > 1 && result === 'hit' && move.cat !== 'X') this.lifeOrb(side, move, 1); // once for all of them
    const hit = result === 'hit';
    cue.result = hit ? 'hit' : result === 'quiet' ? 'none' : this.fxWhy;
    vol.lastFailed = !hit;
    if (hit) this.field.fusion = { id: special ? null : base.id, turn: this.field.turn };
    if (base.id === 'bide') vol.bide = null;

    if (!special) {
      if (!result && base.crash && mon.hp > 0 && this.ab(side) !== 'magicguard') {
        this.msg(T`${this.label(side)} kept going and crashed!`);
        this.payHp(side, mon.stats.hp / 2);
      }
      if (base.id === 'steelbeam' && mon.hp > 0 && this.ab(side) !== 'magicguard') {
        this.payHp(side, Math.round(mon.stats.hp / 2));
        this.msg(T`${this.label(side)} was hurt by its Steel Beam!`);
      }
      if (vol.lock && vol.lock.id === base.id) {
        const lk = vol.lock;
        if (!hit) vol.lock = null;
        else {
          lk.n++;
          if (--lk.turns <= 0) {
            vol.lock = null;
            if (lk.kind === 'rampage' && mon.hp > 0 && !vol.confused) {
              if (this.ab(side) === 'owntempo') { /* stays clear-headed */ }
              else { vol.confused = RNG.int(2, 5); this.msg(T`${this.label(side)} became confused due to fatigue!`); this.push({ t: 'refresh' }); }
            }
            if (lk.kind === 'uproar') this.msg(T`${this.label(side)} calmed down.`);
          }
        }
      }
      if (base.id === 'charge' && hit) vol.charge = true;
      else if (move.type === 'Electric' && move.cat !== 'X' && hit) vol.charge = false;
      if (base.selfdestruct === 'ifHit' && result && mon.hp > 0) { mon.hp = 0; this.hpEvent(side); }
    }
    if (selfKO && mon.hp > 0) { mon.hp = 0; this.hpEvent(side); }
  },

  // Bide: it stores up energy for two turns, and attacks on the third. Returns true while it stores.
  bide(side, ctx) {
    const vol = this.sides[side].vol;
    if (!vol.bide) { vol.bide = { dmg: 0, by: null }; vol.lock = { id: 'bide', idx: ctx.idx, kind: 'bide', n: 0, turns: 3, target: ctx.target }; }
    if (--vol.lock.turns > 0) { this.msg(T`${this.label(side)} is storing energy!`); return true; }
    vol.lock = null;
    if (this.double && vol.bide.by) ctx.target = vol.bide.by;
    this.msg(T`${this.label(side)} unleashed its energy!`);
    return false;
  },
  // Metronome, Mirror Move, Copycat and Sleep Talk: the move they turn into, or null if they fail.
  calledMove(side, base, chosen) {
    const mon = this.active(side), tv = this.sides[this.double && chosen && chosen !== side ? chosen : this.foe(side)].vol;
    if (base.id === 'metronome') {
      if (!METRONOME_POOL) METRONOME_POOL = Object.values(MOVES).filter((m) => !m.noMetronome && !m.typeless).map((m) => m.id);
      return RNG.pick(METRONOME_POOL);
    }
    if (base.id === 'mirrormove') { const m = tv.lastUsed; return m && !MOVES[m].noMirror ? m : null; }
    if (base.id === 'copycat') { const m = this.field.lastMove; return m && !MOVES[m].noCopycat ? m : null; }
    if (base.id === 'sleeptalk') {
      if (mon.status !== 'slp') return null;
      const opts = this.movesOf(side).map((m) => m.id).filter((id) => !MOVES[id].noSleepTalk && !MOVES[id].charge);
      return opts.length ? RNG.pick(opts) : null;
    }
    return null;
  },

  // On false, fxWhy says what the animation shows: 'miss', 'blocked', 'none' (no effect) or 'fail' (nothing happens).
  // Returns 'hit' (it worked), 'quiet' (it got past the checks but did nothing; the message is shown) or
  // false (it failed or missed).
  runMove(side, tSide, move, base, ctx) {
    const mon = this.active(side), target = this.active(tSide), vol = this.sides[side].vol, tvol = this.sides[tSide].vol;
    const special = !!(move.z || move.max);
    const rid = special && move.cat !== 'X' ? null : base.id; // the id whose own rules apply
    let throughProtect = false;
    const pierces = !special && move.contact && move.cat !== 'X' && PIERCING.has(this.ab(side)); // Piercing Drill, Unseen Fist

    const tried = this.tryMove(side, tSide, move, rid);
    if (tried !== true) { if (tried === false) this.fail(); return false; }
    // Protean: once each time it's out, it becomes the type of the move it uses.
    if (this.ab(side) === 'protean' && !vol.protean && !ctx.bounced && !move.typeless && !mon._tera && !FUTURE_MOVES[rid] && this.types(side).join() !== move.type) {
      vol.protean = true; vol.types = [move.type];
      this.showAbility(side);
      this.msg(T`${this.label(side)} transformed into the ${typeName(move.type)} type!`);
      this.push({ t: 'refresh' });
    }

    // Magic Bounce and Magic Coat send status moves (and hazards) back at the user.
    if (move.bounce && !move.z && !ctx.bounced && (this.targetsFoe(move) || move.target === 'foeSide') &&
      target.hp > 0 && (tvol.magicCoat || this.tab(tSide) === 'magicbounce')) {
      if (!tvol.magicCoat) this.showAbility(tSide, 'magicbounce');
      this.msg(T`${this.label(tSide)} bounced the ${move.name} back!`);
      const r = this.applyStatusMove(tSide, side, move, base, { bounced: true });
      if (r === false) this.fail();
      return r ? 'hit' : false;
    }

    // Crafty Shield stops status moves from others, except those that go for everyone or for the ground.
    if (move.cat === 'X' && !special && side !== tSide && (this.targetsFoe(move) || move.target === 'ally') && this.sides[tSide].cond.craftyshield) {
      this.fxWhy = 'blocked'; this.msg(T`Crafty Shield protected ${this.lower(tSide)}!`); return false;
    }

    if (this.targetsFoe(move)) {
      if (target.hp <= 0) { this.msg(T('But there was no target...')); return false; }
      if (tvol.invuln && !this.hitsInvuln(side, tSide, rid)) { this.fxWhy = 'miss'; this.msg(T`${this.label(tSide)} avoided the attack!`); return false; }
      // Psychic Terrain blocks priority moves aimed at grounded Pokémon.
      const byFoe = this.team(side) !== this.team(tSide);
      if (byFoe && this.movePriority(side, move) > 0 && this.field.terrain === 'psychic' && this.grounded(tSide)) {
        this.fxWhy = 'blocked';
        this.msg(T`${this.label(tSide)} is protected by the Psychic Terrain!`); return false;
      }
      // Protect, Detect and Max Guard. Feint and Phantom Force break through; Z-Moves and Max Moves land a quarter.
      if (tvol.protect) {
        if (tvol.protect === 'maxguard') { this.fxWhy = 'blocked'; this.msg(T`${this.label(tSide)} protected itself!`); return false; }
        if (move.breaksProtect && !special) {
          tvol.protect = null;
          this.msg(rid === 'feint' ? T`${this.label(tSide)} fell for the feint!` : T`It broke through ${this.lower(tSide)}'s protection!`);
        } else if (!move.noProtect) {
          if (pierces) this.showAbility(side);
          if (pierces || (special && move.cat !== 'X')) throughProtect = true;
          else {
            this.fxWhy = 'blocked'; this.msg(T`${this.label(tSide)} protected itself!`);
            if (tvol.protect === 'spikyshield' && move.contact) this.indirect(side, this.baseMax(side) / 8, T`${this.label(side)} was hurt!`);
            return false;
          }
        }
      }
      const tc = this.sides[tSide].cond;
      if (pierces && !throughProtect && ((tc.quickguard && this.movePriority(side, move) > 0) || (tc.wideguard && move.spread))) { throughProtect = true; this.showAbility(side); }
      if (tc.quickguard && this.movePriority(side, move) > 0 && !special && !pierces) { this.fxWhy = 'blocked'; this.msg(T`Quick Guard protected ${this.lower(tSide)}!`); return false; }
      if (tc.wideguard && move.spread && !special && !pierces) { this.fxWhy = 'blocked'; this.msg(T`Wide Guard protected ${this.lower(tSide)}!`); return false; }
      // Abilities that absorb or ignore the move.
      this.fxWhy = 'none';
      const blockedBy = this.abilityBlocks(tSide, move, side);
      if (blockedBy) { this.absorb(tSide, blockedBy); return false; }
      if (byFoe && move.cat === 'X' && this.ab(side) === 'prankster' && this.types(tSide).includes('Dark')) { this.msg(T`It doesn't affect ${this.lower(tSide)}...`); return false; }
      if (move.powder && this.types(tSide).includes('Grass')) { this.msg(T`It doesn't affect ${this.lower(tSide)}...`); return false; }
      // Type immunity (status moves ignore it, except Thunder Wave).
      if (move.cat !== 'X' && !move.ignoreImmunity && this.effectiveness(side, tSide, move) === 0) { this.msg(T`It doesn't affect ${this.lower(tSide)}...`); return false; }
      if (rid === 'thunderwave' && typeEffectiveness(move.type, this.types(tSide)) === 0) { this.msg(T`It doesn't affect ${this.lower(tSide)}...`); return false; }
      this.fxWhy = 'fail';
      if (!this.preHitChecks(side, tSide, move, rid)) return false;
      // Accuracy.
      if (!this.hits(side, tSide, move)) { this.fxWhy = 'miss'; this.msg(T`${this.label(side)}'s attack missed!`); return false; }
      // A substitute blocks status moves (sound moves and some others get through).
      if (move.cat === 'X' && tvol.sub && !move.bypassSub && !move.sound && !this.pastSub(side)) { this.fail(); return false; }
    }

    if (move.cat === 'X') {
      const r = this.applyStatusMove(side, tSide, move, base, ctx);
      if (r === false) this.fail();
      return r === true ? 'hit' : r ? 'quiet' : false;
    }
    if (FUTURE_MOVES[rid]) {
      const est = this.calcDamage(side, tSide, { ...move, id: 'fs', type: '???' }, {});
      this.spotCond(tSide).future = rid === 'futuresight' ? { turns: 3, dmg: est.dmg } : { turns: 3, dmg: Math.floor(est.dmg * this.stab(side, move)), type: move.type, move: rid };
      this.msg(FUTURE_MOVES[rid](this.label(side)));
      return 'hit';
    }
    if (rid === 'present') {
      const roll = RNG.next();
      if (roll >= 0.8) {
        if (this.heal(tSide, target.stats.hp / 4, T`${this.label(tSide)}'s HP was restored.`)) return 'hit';
        this.fxWhy = 'none';
        this.msg(T`It doesn't affect ${this.lower(tSide)}...`);
        return false;
      }
      move = { ...move, pow: roll < 0.4 ? 40 : roll < 0.7 ? 80 : 120 };
    }
    // Pollen Puff heals a partner instead.
    if (rid === 'pollenpuff' && tSide === this.ally(side)) {
      if (this.heal(tSide, target.stats.hp / 2, T`${this.label(tSide)}'s HP was restored.`)) return 'hit';
      this.fail();
      return false;
    }
    return this.doDamage(side, tSide, move, base, rid, { throughProtect, spread: !!ctx.spread });
  },

  // A move's own conditions before it aims at anyone. Returns true to go ahead, false for "But it failed!",
  // or 'quiet' when it already explained why.
  tryMove(side, tSide, move, rid) {
    if (this.primalStops(move)) { this.msg(WEATHER[this.field.primal].stops); return 'quiet'; }
    if (!rid) return true;
    const mon = this.active(side), vol = this.sides[side].vol, target = this.active(tSide), tvol = this.sides[tSide].vol;
    const L = this.label(side);
    const queued = this.queue.find((q) => q.side === tSide);
    const foeMove = queued ? this.entryMove(queued) : null;
    switch (rid) {
      case 'lastresort': return this.movesOf(side).length > 1 && this.movesOf(side).every((m) => m.id === 'lastresort' || vol.usedMoves.has(m.id));
      case 'fakeout': return vol.moveActions <= 1;
      case 'upperhand': return !!foeMove && foeMove.cat !== 'X' && this.movePriority(tSide, foeMove) > 0;
      case 'suckerpunch': return !!foeMove && foeMove.cat !== 'X';
      case 'snore': return mon.status === 'slp';
      case 'spitup': case 'swallow': return !!vol.stockpile;
      case 'belch': return this.ateBerry.has(mon.uid);
      case 'focuspunch':
        if (vol.hurtThisTurn) { this.msg(T`${L} lost its focus and couldn't move!`); return 'quiet'; }
        return true;
      case 'counter': return !!vol.hurt && vol.hurt.cat === 'P' && vol.hurt.by === tSide;
      case 'mirrorcoat': return !!vol.hurt && vol.hurt.cat === 'S' && vol.hurt.by === tSide;
      case 'comeuppance': case 'metalburst': return !!vol.hurt && vol.hurt.by === tSide;
      case 'futuresight': case 'doomdesire': return !this.spotCond(tSide).future;
      case 'healingwish': case 'lunardance': case 'batonpass': case 'shedtail': return this.benched(side).length > 0;
      case 'auroraveil': return ['hail', 'snow'].includes(this.weather());
      case 'bide': return !!vol.bide && vol.bide.dmg > 0;
      case 'naturalgift':
        if (!NATURAL_GIFTS[this.held(side)]) return false;
        this.loseItem(side, 'used');
        return true;
      case 'gearup': case 'magneticflux': return this.maxTargets(side).some((s) => this.up(s) && ['plus', 'minus'].includes(this.ab(s)));
      case 'darkvoid':
        if ((vol.tf ? vol.tf.id : mon.id) === DARKRAI) return true;
        this.msg(T`But ${this.lower(side)} can't use the move!`);
        return 'quiet';
      case 'teleport': return this.kind === 'wild' || this.benched(side).length > 0;
      case 'poltergeist':
        if (!target.item || target.hp <= 0) return false;
        this.noteItem(tSide);
        this.msg(T`${this.label(tSide)} is about to be attacked by its ${ITEMS[target.item].name}!`);
        return true;
      case 'fling': {
        if (!this.flingPower(this.held(side)) || mon.hp <= 0) return false;
        this.flingItem = mon.item;
        this.msg(T`${L} flung its ${ITEMS[mon.item].name}!`);
        this.loseItem(side, 'used');
        return true;
      }
      case 'helpinghand': case 'coaching': case 'aromaticmist': case 'dragoncheer': case 'followme': case 'ragepowder':
      case 'afteryou': case 'allyswitch': case 'quash':
        return this.double ? this.canPartner(side, tSide, rid) : false; // they need a partner (double battles)
    }
    return true;
  },
  // Checks against the target just before accuracy: OHKO rules, Dynamax, Dream Eater, Endeavor.
  preHitChecks(side, tSide, move, rid) {
    if (!rid) return true;
    const mon = this.active(side), target = this.active(tSide);
    if (target._raid && (move.ohko || rid === 'endeavor' || rid === 'painsplit')) { this.msg(T`It doesn't affect ${this.lower(tSide)}...`); return false; }
    if (move.ohko) {
      if (target._dmax) { this.msg(T('The move was blocked by the power of Dynamax!')); return false; }
      if (move.ohko === 'Ice' && this.types(tSide).includes('Ice')) { this.msg(T`It doesn't affect ${this.lower(tSide)}...`); return false; }
      if (target.level > mon.level) { this.msg(T`${this.label(tSide)} is unaffected!`); return false; }
      if (this.tab(tSide) === 'sturdy') { this.showAbility(tSide, 'sturdy'); this.msg(T`${this.label(tSide)} was protected by Sturdy!`); return false; }
    }
    if ((WEIGHT_MOVES.has(rid) || move.forceSwitch && move.cat === 'X') && target._dmax) { this.msg(T('The move was blocked by the power of Dynamax!')); return false; }
    if (rid === 'dreameater' && target.status !== 'slp') { this.msg(T`It doesn't affect ${this.lower(tSide)}...`); return false; }
    if (rid === 'endeavor' && target.hp <= mon.hp) { this.fail(); return false; }
    return true;
  },
  hitsInvuln(side, tSide, rid) {
    const inv = this.sides[tSide].vol.invuln;
    if (!inv) return true;
    if (this.ab(side) === 'noguard' || this.ab(tSide) === 'noguard' || this.lockedOn(side, tSide)) return true;
    if (rid === 'toxic' && this.types(side).includes('Poison')) return true;
    return !!rid && (HITS_INVULN[inv] || []).includes(rid);
  },
  lockedOn(side, tSide) { const v = this.sides[side].vol; return !!v.lockOn && (!this.double || v.lockAt === tSide); },
  // Hit chance in percent; 0 = never misses.
  accuracy(side, move, tSide = this.foe(side)) {
    if (move.max || (move.z && move.cat !== 'X') || !move.acc) return 0; // Z status moves keep their accuracy
    const sv = this.sides[side].vol, tv = this.sides[tSide].vol;
    if (this.ab(side) === 'noguard' || this.ab(tSide) === 'noguard' || this.lockedOn(side, tSide)) return 0;
    const id = move.id, w = this.weather(), mw = this.moveWeather(side), ta = this.tab(tSide), aa = this.ab(side);
    if (move.ohko) return (move.ohko === 'Ice' && !this.types(side).includes('Ice') ? 20 : 30) + this.active(side).level - this.active(tSide).level;
    if (MINIMIZE_MOVES.has(id) && tv.minimize) return 0;
    if (id === 'toxic' && this.types(side).includes('Poison')) return 0;
    if (RAIN_SURE.has(id) && mw === 'rain') return 0;
    if (id === 'blizzard' && (mw === 'hail' || mw === 'snow')) return 0;
    let acc = move.acc;
    if ((id === 'thunder' || id === 'hurricane') && mw === 'sun') acc = 50;
    if (move.cat === 'X' && ta === 'wonderskin' && acc > 50) acc = 50;
    // Accuracy and evasion stages combine.
    const accSt = ta === 'unaware' ? 0 : sv.stages.acc;
    let evaSt = aa === 'unaware' ? 0 : tv.stages.eva;
    if (((aa === 'keeneye' || aa === 'illuminate') && evaSt > 0) || move.ignoreStages) evaSt = 0;
    const st = Math.max(-6, Math.min(6, accSt - evaSt));
    acc *= st >= 0 ? (3 + st) / 3 : 3 / (3 - st);
    if (this.field.gravity) acc *= 5 / 3;
    if (aa === 'compoundeyes') acc *= 1.3;
    for (const s of this.maxTargets(side)) if (this.up(s) && this.ab(s) === 'victorystar') acc *= 1.1;
    if (aa === 'hustle' && move.cat === 'P') acc *= 0.8;
    if ((ta === 'sandveil' && w === 'sand') || (ta === 'snowcloak' && (w === 'hail' || w === 'snow'))) acc *= 0.8;
    if (ta === 'tangledfeet' && tv.confused) acc *= 0.5;
    return acc;
  },
  hits(side, tSide, move) { const acc = this.accuracy(side, move, tSide); return !acc || RNG.chance(acc); },
  // An ability that makes the target immune to this move, or null.
  abilityBlocks(tSide, move, side = null) {
    if (move.special === 'maxguard' || move.typeless) return null;
    const a = this.tab(tSide);
    if (a === 'telepathy' && move.cat !== 'X' && side && side === this.ally(tSide)) return a;
    if (move.type === 'Ground' && move.cat !== 'X' && LEVITATING.has(a) && !this.forcedGround(tSide)) return a;
    if (move.type === 'Fire' && a === 'flashfire') return a;
    if (move.type === 'Water' && (a === 'waterabsorb' || a === 'dryskin')) return a;
    if (move.type === 'Electric' && (a === 'voltabsorb' || a === 'lightningrod' || a === 'motordrive')) return a;
    if (move.type === 'Grass' && a === 'sapsipper') return a;
    if (move.type === 'Water' && a === 'stormdrain') return a;
    if (move.wind && a === 'windrider') return a;
    if (a === 'wonderguard' && move.cat !== 'X' && this.effectiveness(side || this.foe(tSide), tSide, move) <= 1) return a;
    if (move.sound && a === 'soundproof') return a;
    if (move.powder && a === 'overcoat') return a;
    return null;
  },
  // For the move menu: how well your move at idx works on the foe that's out. 0: no effect, otherwise its type effectiveness,
  // or null when there's nothing to say (Struggle, and status moves that can work).
  // gimmick: the one picked in the menu, as it can change the move's type. The foe's ability only counts once you've seen it
  // this battle (abilities it got from a move or by copying are always told).
  // side, tSide: who uses it on whom, for double battles.
  moveHint(idx, gimmick = null, side = 'p', tSide = this.foe(side)) {
    if (idx < 0) return null;
    const me = this.active(side), foe = this.active(tSide), sp = this.sides[side], se = this.sides[tSide];
    const saved = { p: sp.vol, e: se.vol, tera: me._tera, mold: this.moldBreaking };
    if (gimmick === 'mega') sp.vol = { ...sp.vol, ability: MEGA_ABILITY[MEGA_FORMS[megaKey(me)].form] };
    if (gimmick === 'tera') me._tera = teraTypeOf(me);
    if (this.team(tSide) === 'e' && !se.vol.ability && !this.foeShown.has(`${foe.uid}:${this.rawAbility(tSide)}`)) se.vol = { ...se.vol, ability: 'unknown' };
    if (this.team(tSide) === 'e') se.vol = this.seemingVol(tSide);
    this.moldBreaking = this.breaker(side);
    try {
      const mv = this.abilityMove(side, this.resolveMove(side, this.moveFor(side, idx, gimmick === 'z' || gimmick === 'dmax' ? gimmick : null)));
      const types = this.types(tSide), special = mv.z || mv.max;
      if (!this.targetsFoe(mv)) return null;
      if (this.abilityBlocks(tSide, mv, side) || (mv.powder && types.includes('Grass'))) return 0;
      if (mv.cat === 'X') {
        if (mv.id === 'thunderwave' && typeEffectiveness('Electric', types) === 0) return 0;
        if (mv.id === 'leechseed' && types.includes('Grass')) return 0;
        return mv.status && ['type', 'ability'].includes(this.statusBlock(tSide, mv.status.s, null, true)) ? 0 : null;
      }
      if (mv.selfdestruct === 'always' && !special && [this.ab(side), this.ab(tSide)].includes('damp')) return 0;
      if (foe._raid && (mv.ohko || ['endeavor', 'painsplit'].includes(mv.id))) return 0;
      if (mv.ohko && !special && (foe._dmax || foe.level > me.level || this.tab(tSide) === 'sturdy' || (mv.ohko === 'Ice' && types.includes('Ice')))) return 0;
      if (mv.id === 'dreameater' && foe.status !== 'slp') return 0;
      if (mv.ignoreImmunity) return typeEffectiveness(mv.type, types); // Future Sight, which hits two turns later
      const eff = this.effectiveness(side, tSide, mv);
      return eff && this.fixedDamage(side, tSide, mv) != null ? 1 : eff;
    } finally {
      sp.vol = saved.p; se.vol = saved.e; this.moldBreaking = saved.mold;
      if (gimmick === 'tera') me._tera = saved.tera;
    }
  },
  // What each type does to the Pokémon of that side: { weak, resist, none }, lists of [type, damage factor], the furthest
  // from 1 first. idx: one of its party, also a benched one, which counts as if it had just come in.
  // As in moveHint, the foe's ability only counts once you've seen it, also when it attacks (Scrappy, Mold Breaker).
  matchups(side, idx = this.sides[side].active) {
    const atk = this.foe(side), eSide = this.team(side) === 'e' ? side : atk;
    const s = this.sides[side], se = this.sides[eSide], out = s.active, vol = s.vol, seVol = se.vol, mold = this.moldBreaking;
    try {
      if (idx !== out) { s.active = idx; s.vol = this.freshVol(); }
      if (!se.vol.ability && !this.foeShown.has(`${this.active(eSide).uid}:${this.rawAbility(eSide)}`)) se.vol = { ...se.vol, ability: 'unknown' };
      se.vol = this.seemingVol(eSide);
      this.moldBreaking = this.breaker(atk);
      const all = TYPES.map((type) => { const mv = { type, cat: 'P' }; return [type, this.abilityBlocks(side, mv) ? 0 : this.effectiveness(atk, side, mv)]; });
      return { weak: all.filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]), resist: all.filter(([, n]) => n > 0 && n < 1).sort((a, b) => a[1] - b[1]), none: all.filter(([, n]) => !n) };
    } finally { s.active = out; s.vol = vol; se.vol = seVol; this.moldBreaking = mold; }
  },
  absorb(tSide, a) {
    this.showAbility(tSide, a);
    const mon = this.active(tSide);
    if (a === 'flashfire') {
      this.sides[tSide].vol.flashFire = true;
      this.msg(T`The power of ${this.lower(tSide)}'s Fire-type moves rose!`);
    } else if (['lightningrod', 'stormdrain', 'sapsipper', 'windrider'].includes(a)) {
      this.changeStats(tSide, a === 'sapsipper' || a === 'windrider' ? { atk: 1 } : { spa: 1 });
    } else if (a === 'motordrive') this.changeStats(tSide, { spe: 1 });
    else if (a === 'waterabsorb' || a === 'dryskin' || a === 'voltabsorb') {
      if (mon.hp >= mon.stats.hp || this.sides[tSide].vol.healBlock) this.msg(T`${this.label(tSide)}'s HP is full!`);
      else this.heal(tSide, mon.stats.hp / 4, T`${this.label(tSide)} restored HP.`);
    } else this.msg(T`It doesn't affect ${this.lower(tSide)}...`);
  },

  transform(side, tSide) {
    const mon = this.active(side), target = this.active(tSide), vol = this.sides[side].vol;
    vol.guise = null;
    const src = this.sides[tSide].vol.tf;
    vol.tf = {
      id: src ? src.id : target.id, look: src ? src.look : lookOf(target), shiny: !!(src || target).shiny, kg: src ? src.kg : speciesWeight(target),
      types: [...this.types(tSide)],
      stats: { ...this.rawStats(tSide), hp: mon.stats.hp },
      moves: this.movesOf(tSide).map((m) => ({ id: m.id, pp: 5 })),
    };
    vol.types = null; vol.raw = null; vol.powerTrick = false;
    vol.stages = { ...this.sides[tSide].vol.stages };
    vol.focusEnergy = this.sides[tSide].vol.focusEnergy;
    vol.ability = this.ab(tSide);
    this.msg(T`${this.label(side)} transformed into ${monName(target)}!`);
    this.push({ t: 'send', side, mon, tfId: vol.tf.id, tfLook: vol.tf.look, tfShiny: vol.tf.shiny });
  },

  // ----- Damage -----
  doDamage(side, tSide, move, base, rid, { throughProtect, spread = false }) {
    const mon = this.active(side), target = this.active(tSide), vol = this.sides[side].vol, tvol = this.sides[tSide].vol;
    const special = !!(move.z || move.max), byFoe = this.team(side) !== this.team(tSide);
    const aA = this.ab(side);
    if (rid && SCREEN_BREAKERS.has(rid)) {
      const c = this.sides[tSide].cond;
      if (c.reflect || c.lightscreen || c.auroraveil) { c.reflect = 0; c.lightscreen = 0; c.auroraveil = 0; this.msg(T('The wall shattered!')); }
    }
    const eff = this.effectiveness(side, tSide, move);
    const fixed = this.fixedDamage(side, tSide, move);
    // How many hits: multi-hit moves (Skill Link: always 5), Parental Bond (a second, weaker hit).
    let hits = 1, parental = false;
    if (!special) {
      if (rid === 'beatup') hits = this.beatUpTeam(side).length;
      else if (move.hits === 2 || move.hits === 3) hits = move.hits;
      else if (move.hits === 5) hits = aA === 'skilllink' ? 5 : RNG.weighted([2, 3, 4, 5], (n) => (n <= 3 ? 35 : 15));
      else if (aA === 'parentalbond' && !move.selfdestruct && !move.lock && !move.charge && fixed == null && rid !== 'fling') { hits = 2; parental = true; }
    }
    let dealtTotal = 0, landed = 0, subHit = false;
    for (let i = 0; i < hits; i++) {
      if (target.hp <= 0 || mon.hp <= 0) break;
      if (i > 0 && move.multiacc && aA !== 'skilllink' && !this.hits(side, tSide, move)) break;
      const hitMove = parental && i === 1 ? { ...move, parentalHit: true } : move;
      const resist = i === 0 && this.resistBerry(tSide, move, eff);
      const crit = this.rollCrit(side, tSide, move);
      let { dmg } = this.calcDamage(side, tSide, hitMove, { crit, resist, hit: i + 1, spread });
      if (fixed == null) this.noteHit(side, tSide, hitMove, dmg, { crit, resist, hit: i + 1 });
      if (throughProtect) dmg = Math.max(1, Math.floor(dmg / 4));
      // A substitute takes the hit instead (sound moves, Infiltrator and Stalwart go around it).
      if (tvol.sub > 0 && !move.sound && !move.bypassSub && !this.pastSub(side)) {
        const d = Math.min(tvol.sub, dmg);
        tvol.sub -= d; dealtTotal += d; landed++; subHit = true;
        this.push({ t: 'hit', side: tSide, eff, crit, sub: true, ...this.fxInfo(move) });
        if (crit) this.msg(T('A critical hit!'));
        this.msg(T`The substitute took damage for ${this.lower(tSide)}!`);
        if (tvol.sub <= 0) { tvol.sub = 0; this.msg(T`${this.label(tSide)}'s substitute faded!`); this.push({ t: 'sub', side: tSide, on: false }); }
        continue;
      }
      let endured = null;
      if (rid === 'falseswipe' && dmg >= target.hp) dmg = target.hp - 1;
      if (dmg >= target.hp) {
        if (tvol.endure) { dmg = target.hp - 1; endured = 'endure'; }
        else if (this.tab(tSide) === 'sturdy' && target.hp >= target.stats.hp && target.hp > 1) { dmg = target.hp - 1; endured = 'sturdy'; }
        else if (this.held(tSide) === 'focussash' && target.hp >= target.stats.hp && target.hp > 1) { dmg = target.hp - 1; endured = 'sash'; }
      }
      const dealt = Math.max(0, Math.min(target.hp, dmg));
      target.hp -= dealt;
      dealtTotal += dealt; landed++;
      target._hits = (target._hits || 0) + 1;
      if (byFoe) tvol.hurt = { dmg: dealt, cat: move.cat, by: side, others: this.double && tvol.hurt ? [...tvol.hurt.others, tvol.hurt.by] : [] }; // Counter and Revenge don't mind a partner's hits
      tvol.hurtThisTurn = true;
      if (tvol.bide) Object.assign(tvol.bide, { dmg: tvol.bide.dmg + dealt, by: byFoe ? side : tvol.bide.by });
      if (throughProtect) this.msg(T`${this.label(tSide)} couldn't fully protect itself and got hurt!`);
      this.push({ t: 'hit', side: tSide, eff, crit, ...this.fxInfo(move) });
      this.hpEvent(tSide);
      if (crit) this.msg(T('A critical hit!'));
      if (endured === 'sturdy') { this.showAbility(tSide, 'sturdy'); this.msg(T`${this.label(tSide)} endured the hit!`); }
      else if (endured === 'sash') { this.msg(T`${this.label(tSide)} hung on using its Focus Sash!`); this.loseItem(tSide, 'used'); }
      else if (endured) this.msg(T`${this.label(tSide)} endured the hit!`);
      this.dropGuise(tSide);
      if (tvol.rage && target.hp > 0 && dealt > 0) { this.msg(T`${this.label(tSide)}'s rage is building!`); this.changeStats(tSide, { atk: 1 }); }
      if (target.status === 'frz' && target.hp > 0 && (move.type === 'Fire' || move.thaw)) {
        target.status = null; this.msg(T`${this.label(tSide)} thawed out!`); this.push({ t: 'refresh' });
      }
      this.afterHit(side, tSide, move, { crit, dealt, baseId: base.id });
      if (target.hp > 0) this.applySecondaries(side, tSide, move, rid);
      // Destiny Bond takes the attacker down too.
      if (target.hp <= 0 && tvol.destinyBond && byFoe && mon.hp > 0 && !mon._raid) {
        this.msg(T`${this.label(tSide)} took its attacker down with it!`);
        mon.hp = 0; this.hpEvent(side);
      }
      // Grudge takes the PP of the move that did it.
      const slot = target.hp <= 0 && tvol.grudge && byFoe && !move.z && this.movesOf(side).find((m) => m.id === base.id);
      if (slot && slot.pp > 0) { slot.pp = 0; this.msg(T`${this.label(side)}'s ${MOVES[slot.id].name} lost all of its PP due to the grudge!`); }
    }
    if (hits > 1) this.msg(T`The Pokémon was hit ${landed} time${landed === 1 ? '' : 's'}!`);
    if (fixed == null) {
      if (eff > 1) this.msg(T("It's super effective!"));
      else if (eff < 1) this.msg(T("It's not very effective..."));
    }
    if (move.ohko && target.hp <= 0) this.msg(T("It's a one-hit KO!"));

    // Aftermath, Innards Out and Moxie when the target faints.
    if (target.hp <= 0 && !subHit) {
      if (move.contact && this.ab(tSide) === 'aftermath' && mon.hp > 0 && aA !== 'damp') {
        this.showAbility(tSide, 'aftermath');
        this.indirect(side, mon.stats.hp / 4, T`${this.label(side)} was hurt!`);
      }
      if (this.ab(tSide) === 'innardsout' && mon.hp > 0 && dealtTotal > 0) {
        this.showAbility(tSide, 'innardsout');
        this.indirect(side, dealtTotal, T`${this.label(side)} was hurt!`);
      }
      if (aA === 'moxie' && mon.hp > 0) { this.showAbility(side); this.changeStats(side, { atk: 1 }); }
      if (aA === 'eelevate' && mon.hp > 0) { const s = this.rawStats(side); this.showAbility(side); this.changeStats(side, { [['atk', 'def', 'spa', 'spd', 'spe'].reduce((a, b) => (s[b] > s[a] ? b : a))]: 1 }); }
    }

    // Color Change: it becomes the type of the attack that hit it.
    if (target.hp > 0 && !subHit && dealtTotal > 0 && this.ab(tSide) === 'colorchange' && !move.typeless && !target._tera && !this.types(tSide).includes(move.type)
      && !(aA === 'sheerforce' && this.hasSecondary(move))) {
      tvol.types = [move.type];
      this.showAbility(tSide);
      this.msg(T`${this.label(tSide)} transformed into the ${typeName(move.type)} type!`);
      this.push({ t: 'refresh' });
    }

    // Max Moves and Z-Moves have their own effects instead of the base move's.
    if (move.max) {
      this.lifeOrb(side, move, landed);
      const fx = move.maxFx;
      // Both foes lose stats, and the partner gains them too.
      if (fx.foe) for (const s of this.maxTargets(tSide)) if (this.up(s) && !(s === tSide && subHit)) this.changeStats(s, fx.foe, { by: side });
      if (fx.self) for (const s of this.maxTargets(side)) if (this.up(s)) this.changeStats(s, fx.self);
      if (fx.weather) this.setWeather(fx.weather);
      if (fx.terrain) this.setTerrain(fx.terrain);
      this.gmaxEffect(side, tSide, fx, subHit);
      return 'hit';
    }
    if (move.z) { if (move.zfx && move.zfx.terrain) this.setTerrain(move.zfx.terrain); return 'hit'; }

    if (move.drain && dealtTotal > 0 && mon.hp > 0) {
      const h = Math.max(1, Math.round(dealtTotal * move.drain));
      if (this.ab(tSide) === 'liquidooze') {
        this.showAbility(tSide, 'liquidooze');
        this.indirect(side, h, T`${this.label(side)} sucked up the liquid ooze!`);
      } else if (mon.hp < mon.stats.hp && !vol.healBlock) {
        this.heal(side, h, T`${this.label(tSide)} had its energy drained!`);
      }
    }
    if (move.recoil && dealtTotal > 0 && mon.hp > 0 && aA !== 'rockhead') {
      this.indirect(side, Math.max(1, Math.round(dealtTotal * move.recoil)), T`${this.label(side)} is damaged by recoil!`);
    }
    if (move.typeless && mon.hp > 0) this.indirect(side, Math.round(mon.stats.hp / 4), T`${this.label(side)} is damaged by recoil!`); // Struggle
    // Stat changes on the user: Close Combat's drops, and added effects like Flame Charge's speed boost.
    if (move.stat && move.stat.who === 'self' && mon.hp > 0) {
      const secondary = !!move.sec;
      if (!(secondary && aA === 'sheerforce') && RNG.chance(move.stat.chance * (secondary && aA === 'serenegrace' ? 2 : 1))) this.changeStats(side, move.stat.ch);
    }
    if (move.selfStat && mon.hp > 0 && aA !== 'sheerforce' && RNG.chance(move.selfStat.chance * (aA === 'serenegrace' ? 2 : 1))) this.changeStats(side, move.selfStat.ch);
    if (rid) this.afterDamage(side, tSide, move, rid, { subHit, dealtTotal });
    if (move.recharge) vol.recharge = true;
    if (move.bind && !subHit && target.hp > 0 && !tvol.bound) {
      tvol.bound = { turns: RNG.int(4, 5), name: move.name, by: side };
      this.msg((BIND_TEXT[rid] || ((t) => T`${t} was trapped!`))(this.label(tSide), this.lower(side)));
    }
    if (!spread) this.lifeOrb(side, move, landed);
    if (move.forceSwitch && !subHit && target.hp > 0 && this.state !== 'over') this.dragOut(side, tSide, false);
    if (move.pivot && mon.hp > 0 && this.state !== 'over' && this.sides[tSide].party.some((m) => m.hp > 0)) this.startPivot(side, false);
    return 'hit';
  },

  // Life Orb takes its price once per attack that landed. Sheer Force waives it for the moves it powers up.
  lifeOrb(side, move, landed) {
    const mon = this.active(side);
    if (!landed || this.held(side) !== 'lifeorb' || mon.hp <= 0 || (this.ab(side) === 'sheerforce' && this.hasSecondary(move))) return;
    if (this.indirect(side, this.baseMax(side) / 10, T`${this.label(side)} lost some of its HP!`)) this.noteItem(side);
  },
  // Things that happen after each hit lands: abilities that react to being hit, contact abilities, berries.
  afterHit(side, tSide, move, { crit, dealt, baseId }) {
    const mon = this.active(side), target = this.active(tSide);
    const ta = this.ab(tSide), aA = this.ab(side);
    if (dealt > 0 && target.hp > 0) {
      if (crit && ta === 'angerpoint' && this.sides[tSide].vol.stages.atk < 6) {
        this.showAbility(tSide); this.sides[tSide].vol.stages.atk = 6;
        this.push({ t: 'stat', side: tSide, up: true });
        this.msg(T`${this.label(tSide)} maxed its Attack!`);
      }
      if (ta === 'weakarmor' && move.cat === 'P') { this.showAbility(tSide); this.changeStats(tSide, { def: -1, spe: 2 }); }
      if (ta === 'watercompaction' && move.type === 'Water') { this.showAbility(tSide); this.changeStats(tSide, { def: 2 }); }
      if (ta === 'justified' && move.type === 'Dark') { this.showAbility(tSide); this.changeStats(tSide, { atk: 1 }); }
      if (ta === 'rattled' && ['Bug', 'Ghost', 'Dark'].includes(move.type)) { this.showAbility(tSide); this.changeStats(tSide, { spe: 1 }); }
    }
    // Cursed Body can disable the move even if its holder faints.
    const svol = this.sides[side].vol;
    if (dealt > 0 && ta === 'cursedbody' && baseId !== 'struggle' && !move.z && !move.max && !mon._dmax && !svol.disabled &&
      this.movesOf(side).some((m) => m.id === baseId) && RNG.chance(30)) {
      this.showAbility(tSide);
      svol.disabled = { id: baseId, turns: 4 };
      this.msg(T`${this.label(side)}'s ${MOVES[baseId].name} was disabled!`);
    }
    // Contact abilities.
    if (dealt > 0 && move.contact && mon.hp > 0) {
      const roll = RNG.chance(30);
      if (roll && ta === 'static') this.contactStatus(tSide, side, 'par');
      if (roll && ta === 'flamebody') this.contactStatus(tSide, side, 'brn');
      if (roll && ta === 'poisonpoint') this.contactStatus(tSide, side, 'psn');
      if (roll && ta === 'effectspore' && !this.types(side).includes('Grass') && aA !== 'overcoat') this.contactStatus(tSide, side, RNG.pick(['psn', 'par', 'slp']));
      if (roll && ta === 'cutecharm') this.attract(side, tSide, true);
      if (aA === 'poisontouch' && target.hp > 0 && RNG.chance(30)) this.contactStatus(side, tSide, 'psn');
      if (ta === 'pickpocket' && target.hp > 0 && !target.item && this.removableItem(side) && aA !== 'stickyhold') {
        const it = mon.item;
        this.showAbility(tSide);
        this.loseItem(side, 'taken');
        target.item = it;
        if (this.team(tSide) === 'p' && this.kind === 'wild') this.kept.add(target.uid);
        this.msg(T`${this.label(tSide)} stole ${this.lower(side)}'s ${ITEMS[it].name}!`);
      }
      if (ta === 'mummy' && aA && aA !== 'mummy' && !FIXED_ABILITIES.has(aA)) {
        this.showAbility(tSide, 'mummy');
        svol.ability = 'mummy';
        this.msg(T`${this.label(side)}'s Ability became Mummy!`);
      }
      if ((ta === 'roughskin' || ta === 'ironbarbs') && aA !== 'magicguard') { this.showAbility(tSide); this.indirect(side, this.baseMax(side) / 8, T`${this.label(side)} was hurt!`); }
      if (this.held(tSide) === 'rockyhelmet') {
        this.noteItem(tSide);
        this.indirect(side, this.baseMax(side) / 6, T`${this.label(side)} was hurt by the Rocky Helmet!`);
      }
    }
    this.berryCheck(tSide);
  },
  // `owner`'s ability gives `victim` a status condition.
  contactStatus(owner, victim, s) {
    if (!this.canStatus(victim, s)) return;
    this.showAbility(owner);
    this.inflict(victim, s, false, owner);
  },

  // Who Rototiller makes stronger.
  tilled() { return this.spots.filter((s) => this.up(s) && this.types(s).includes('Grass') && this.grounded(s) && !this.sides[s].vol.invuln); },
  // Max Moves and G-Max Moves work on everyone of a team.
  maxTargets(side) { return this.double ? [side, this.ally(side)] : [side]; },
  // What a G-Max Move does besides damage (GMAX_FORMS). A substitute protects from what targets the Pokémon itself.
  gmaxEffect(side, tSide, fx, subHit) {
    const mon = this.active(side), open = this.maxTargets(tSide).filter((s) => this.up(s) && !(s === tSide && subHit));
    if (fx.lash && !this.sides[tSide].cond.lash) {
      this.sides[tSide].cond.lash = { type: fx.lash, name: fx.name, turns: GMAX_LASH_TURNS };
      this.msg(T`${this.SideName(tSide)} was surrounded by ${fx.name}!`);
    }
    for (const s of open) {
      if (fx.status) this.inflict(s, RNG.pick(fx.status), false, side);
      if (fx.confuse) this.confuse(s, false, side);
      if (fx.trap) STATUS_MOVES.block.call(this, side, s);
      if (fx.attract) this.attract(s, side);
    }
    if (fx.veil) this.setSideCond(side, 'auroraveil', side);
    if (mon.hp <= 0) return;
    if (fx.coins) {
      if (this.team(side) === 'p') this.payDay = Math.min(99999, this.payDay + 100 * mon.level * ++this.goldRushes);
      this.msg(T('Coins were scattered everywhere!'));
    }
    for (const s of this.maxTargets(side)) {
      const m = this.active(s);
      if (!this.up(s)) continue;
      if (fx.crit && this.sides[s].vol.critUp < 3) { this.sides[s].vol.critUp++; this.msg(T`${this.label(s)} is getting pumped!`); }
      if (fx.berry && m._eaten && ITEMS[m._eaten].kind === 'berry' && RNG.chance(50)) STATUS_MOVES.recycle.call(this, s);
    }
  },
  // Added effects of a damaging move on the target: status, confusion, flinching, stat drops (each hit).
  applySecondaries(side, tSide, move, rid) {
    const target = this.active(tSide), tvol = this.sides[tSide].vol;
    if (move.z || move.max) return;
    const sf = this.ab(side) === 'sheerforce' && this.hasSecondary(move);
    const dust = this.tab(tSide) === 'shielddust';
    const sg = this.ab(side) === 'serenegrace' ? 2 : 1;
    const canFlinch = !tvol.moved && !target._dmax && this.tab(tSide) !== 'innerfocus';
    if (!move.flinch && this.ab(side) === 'stench' && !dust && canFlinch && RNG.chance(10)) tvol.flinch = true;
    if (sf || dust || !move.sec) return;
    if (move.status && RNG.chance(move.status.chance * sg)) this.inflict(tSide, move.status.s, false, side);
    if (move.confuse && RNG.chance(move.confuse * sg)) this.confuse(tSide, false, side);
    if (move.flinch && canFlinch && RNG.chance(move.flinch * sg)) tvol.flinch = true;
    if (move.stat && move.stat.who === 'foe' && RNG.chance(move.stat.chance * sg)) this.changeStats(tSide, move.stat.ch, { by: side });
    if (target.hp <= 0) return;
    switch (rid) {
      case 'triattack': if (RNG.chance(20 * sg)) this.inflict(tSide, RNG.pick(['brn', 'par', 'frz']), false, side); break;
      case 'throatchop': tvol.throatChop = 2; break;
      case 'psychicnoise':
        if (!tvol.healBlock) { tvol.healBlock = 2; this.msg(T`${this.label(tSide)} was prevented from healing!`); }
        break;
      case 'burningjealousy': if (tvol.statsRose) this.inflict(tSide, 'brn', false, side); break;
      case 'alluringvoice': if (tvol.statsRose) this.confuse(tSide, false, side); break;
    }
  },

  // Move-specific effects after the damage.
  afterDamage(side, tSide, move, rid, { subHit }) {
    const mon = this.active(side), target = this.active(tSide), vol = this.sides[side].vol, tvol = this.sides[tSide].vol;
    const L = this.label(side), foe = this.lower(tSide);
    const sticky = () => {
      if (this.tab(tSide) !== 'stickyhold') return false;
      this.showAbility(tSide, 'stickyhold');
      this.msg(T`${this.label(tSide)}'s item cannot be removed!`);
      return true;
    };
    switch (rid) {
      case 'knockoff':
        if (!subHit && target.hp > 0 && mon.hp > 0 && this.removableItem(tSide) && !sticky()) {
          this.msg(T`${L} knocked off ${foe}'s ${ITEMS[target.item].name}!`);
          this.loseItem(tSide, 'taken');
        }
        break;
      case 'thief': case 'covet':
        if (!subHit && mon.hp > 0 && !mon.item && target.item && this.removableItem(tSide) && !sticky()) {
          const it = target.item;
          this.loseItem(tSide, 'taken');
          mon.item = it;
          if (this.team(side) === 'p' && this.kind === 'wild') this.kept.add(mon.uid);
          this.msg(T`${L} stole ${foe}'s ${ITEMS[it].name}!`);
        }
        break;
      case 'bugbite': case 'pluck':
        if (!subHit && mon.hp > 0 && target.item && ITEMS[target.item].kind === 'berry' && !sticky()) {
          const it = target.item;
          this.loseItem(tSide, 'gone');
          this.ateBerry.add(mon.uid);
          this.msg(T`${L} stole and ate its target's ${ITEMS[it].name}!`);
          this.berryEffect(side, it);
        }
        break;
      case 'incinerate':
        if (!subHit && target.item && ITEMS[target.item].kind === 'berry') {
          this.msg(T`${this.label(tSide)}'s ${ITEMS[target.item].name} was burned up!`);
          this.loseItem(tSide, 'gone');
        }
        break;
      case 'fling':
        if (!subHit && target.hp > 0 && this.flingItem && ITEMS[this.flingItem].kind === 'berry') this.berryEffect(tSide, this.flingItem);
        break;
      case 'rapidspin': {
        if (mon.hp <= 0) break;
        const c = this.sides[side].cond;
        if (vol.bound) { this.msg(T`${L} was freed from ${vol.bound.name}!`); vol.bound = null; }
        if (vol.leechSeed) { vol.leechSeed = false; this.msg(T`${L} blew away Leech Seed!`); }
        this.clearHazards(side);
        break;
      }
      case 'fellstinger': if (target.hp <= 0 && mon.hp > 0 && !subHit) this.changeStats(side, { atk: 3 }); break;
      case 'icespinner':
        if (this.field.terrain && mon.hp > 0) { this.msg(TERRAIN[this.field.terrain].end); this.field.terrain = null; this.fieldEvent(); }
        break;
      case 'smackdown':
        if (!subHit && target.hp > 0) {
          const air = !this.grounded(tSide) || tvol.invuln === 'fly';
          tvol.smackDown = true; tvol.magnetRise = 0;
          if (tvol.invuln === 'fly') { tvol.invuln = null; tvol.charging = null; this.push({ t: 'hide', side: tSide, on: false }); }
          if (air) this.msg(T`${this.label(tSide)} fell straight down!`);
        }
        break;
      case 'clearsmog':
        if (!subHit && target.hp > 0) { tvol.stages = this.freshVol().stages; this.msg(T`${this.label(tSide)}'s stat changes were removed!`); }
        break;
      case 'payday':
        if (this.team(side) === 'p') this.payDay += 5 * mon.level; // only your own Pay Day pays you
        this.msg(T('Coins were scattered everywhere!'));
        break;
      case 'relicsong': // Meloetta changes between its two forms
        if (mon.id !== MELOETTA || mon.hp <= 0 || vol.tf || vol.sang === this.field.turn) break;
        vol.sang = this.field.turn; // once, also when it hits two
        this.changeForm(side, mon._form ? null : 'pirouette');
        this.msg(T`${L} transformed!`);
        this.push({ t: 'refresh' });
        break;
      case 'furycutter': vol.furyCutter = Math.min(2, vol.furyCutter + 1); break;
      case 'rage': vol.rage = true; break;
      case 'spitup': this.endStockpile(side); break;
    }
  },

  giveAbility(side, a) {
    this.sides[side].vol.ability = a;
    this.msg(T`${this.label(side)} acquired ${ABILITIES[a].name}!`);
    this.onEntry(side);
    return true;
  },
  // Rapid Spin and Defog clear what lies on the ground of a side. Returns true if there was anything.
  clearHazards(side) {
    const c = this.sides[side].cond, any = c.spikes || c.toxicspikes || c.stealthrock || c.stickyweb;
    if (c.spikes) { c.spikes = 0; this.msg(T`The spikes disappeared from the ground around ${this.sideName(side)}!`); }
    if (c.toxicspikes) { c.toxicspikes = 0; this.msg(T`The poison spikes disappeared from the ground around ${this.sideName(side)}!`); }
    if (c.stealthrock) { c.stealthrock = false; this.msg(T`The pointed stones disappeared from around ${this.sideName(side)}!`); }
    if (c.stickyweb) { c.stickyweb = false; this.msg(T`The sticky web has disappeared from the ground around ${this.sideName(side)}!`); }
    return !!any;
  },

  zStatusEffect(side, fx) {
    if (!fx) return;
    const mon = this.active(side), v = this.sides[side].vol, st = v.stages;
    if (fx.stat) this.changeStats(side, fx.stat, { zPower: true });
    if (fx.reset) {
      for (const k of Object.keys(st)) if (st[k] < 0) st[k] = 0;
      this.msg(T`${this.label(side)} returned its decreased stats to normal using its Z-Power!`);
    }
    if (fx.heal || (fx.curse && this.types(side).includes('Ghost'))) {
      mon.hp = mon.stats.hp;
      this.msg(T`${this.label(side)} restored its HP using its Z-Power!`);
      this.hpEvent(side);
    } else if (fx.curse) this.changeStats(side, { atk: 1 }, { zPower: true });
    if (fx.crit2) { v.focusEnergy = true; this.msg(T`${this.label(side)} boosted its critical-hit ratio using its Z-Power!`); }
    if (fx.healNext) this.spotCond(side).zheal = true;
    if (fx.redirect) v.redirect = 'z';
    if (fx.redirect) this.msg(T`${this.label(side)} became the center of attention!`);
  },

  // Protect, Detect, Endure, Max Guard: they fail more often in a row, and when the user moves last.
  stall(side, kind) {
    const v = this.sides[side].vol;
    if (!this.queue.length || RNG.next() >= 1 / Math.pow(3, v.protectChain)) { v.protectChain = 0; return false; }
    v.protectChain++;
    if (kind === 'endure') { v.endure = true; this.msg(T`${this.label(side)} braced itself!`); }
    else { v.protect = kind; this.push({ t: 'protect', side, kind }); this.msg(T`${this.label(side)} protected itself!`); }
    return true;
  },
  endStockpile(side) {
    const v = this.sides[side].vol, s = v.stockpile;
    if (!s) return;
    v.stockpile = null;
    this.msg(T`${this.label(side)}'s stockpiled effect wore off!`);
    const back = {};
    if (s.def) back.def = -s.def;
    if (s.spd) back.spd = -s.spd;
    if (Object.keys(back).length) this.changeStats(side, back);
  },

  // Guard Split and Power Split: both Pokémon get the average of these stats.
  splitStats(side, tSide, keys) {
    const a = this.rawStats(side), b = this.rawStats(tSide), avg = Object.fromEntries(keys.map((k) => [k, Math.max(1, Math.floor((a[k] + b[k]) / 2))]));
    for (const s of [side, tSide]) this.sides[s].vol.raw = { ...this.sides[s].vol.raw, ...avg };
  },
  // A status move's effect. Returns true (worked), false ("But it failed!") or 'quiet' (failed; already said why).
  applyStatusMove(side, tSide, move, base, ctx = {}) {
    if (move.zfx && move.zfx.stat) { this.changeStats(side, move.zfx.stat); return true; } // Extreme Evoboost
    const handler = STATUS_MOVES[base.id];
    if (handler) return handler.call(this, side, tSide, move);
    if (move.weather) return this.setWeather(move.weather);
    if (move.terrain) return this.setTerrain(move.terrain);
    if (move.field) return this.setField(move.field, side);
    if (move.side) return this.setSideCond(move.target === 'foeSide' ? tSide : side, move.side, side);
    if (move.forceSwitch) return this.dragOut(side, tSide, true);
    if (move.pivot) return this.startPivot(side, move.pivot === 'pass');
    let did = false, tried = false;
    if (move.heal) {
      tried = true;
      const mon = this.active(side);
      if (mon.hp >= mon.stats.hp) this.msg(T`${this.label(side)}'s HP is full!`);
      else did = this.heal(side, mon.stats.hp * move.heal, T`${this.label(side)} restored HP.`) > 0 || did;
    }
    if (move.status) { tried = true; did = this.inflict(tSide, move.status.s, true, side) || did; }
    if (move.stat) {
      tried = true;
      const who = move.stat.who === 'self' ? side : tSide;
      did = this.changeStats(who, move.stat.ch, { by: who === side ? null : side }) || did;
    }
    if (move.confuse) { tried = true; did = this.confuse(tSide, true, side) || did; }
    if (!tried) return false;
    return did ? true : 'quiet';
  },
});

// Status moves with their own rules. `this` is the battle; each returns true, false or 'quiet'.
const STATUS_MOVES = {
  protect(side) { return this.stall(side, 'protect'); },
  detect(side) { return this.stall(side, 'protect'); },
  spikyshield(side) { return this.stall(side, 'spikyshield'); },
  endure(side) { return this.stall(side, 'endure'); },
  // The partner feels these two as well.
  howl(side) {
    let did = false;
    for (const s of this.maxTargets(side)) if (this.up(s)) did = this.changeStats(s, { atk: 1 }) || did;
    return did || 'quiet';
  },
  lifedew(side) {
    let did = false;
    for (const s of this.maxTargets(side)) {
      if (!this.up(s)) continue;
      const mon = this.active(s);
      if (mon.hp >= mon.stats.hp) this.msg(T`${this.label(s)}'s HP is full!`);
      else did = this.heal(s, mon.stats.hp / 4, T`${this.label(s)} restored HP.`) > 0 || did;
    }
    return did || 'quiet';
  },
  splash() {
    this.msg(T('But nothing happened!'));
    return true;
  },
  haze() {
    for (const s of this.spots) this.sides[s].vol.stages = this.freshVol().stages;
    this.msg(T('All stat changes were eliminated!'));
    return true;
  },
  transform(side, tSide) {
    if (this.sides[side].vol.tf || this.sides[tSide].vol.guise) return false;
    this.transform(side, tSide);
    return true;
  },
  acupressure(side, tSide) {
    if (this.double && tSide === this.ally(side)) side = tSide; // on the partner
    const st = this.sides[side].vol.stages;
    const keys = ['atk', 'def', 'spa', 'spd', 'spe', 'acc', 'eva'].filter((k) => st[k] < 6);
    if (!keys.length) return false;
    this.changeStats(side, { [RNG.pick(keys)]: 2 });
    return true;
  },
  bellydrum(side) {
    const mon = this.active(side), v = this.sides[side].vol;
    const cost = Math.floor(mon.stats.hp / 2);
    if (mon.hp <= cost || v.stages.atk >= 6) return false;
    this.payHp(side, cost);
    v.stages.atk = 6; v.statsRose = true;
    this.push({ t: 'stat', side, up: true });
    this.msg(T`${this.label(side)} cut its own HP and maximized its Attack!`);
    return true;
  },
  block(side, tSide) {
    const tv = this.sides[tSide].vol;
    if (tv.blocked || this.types(tSide).includes('Ghost')) return false;
    tv.blocked = side;
    this.msg(T`${this.label(tSide)} can no longer escape!`);
    return true;
  },
  meanlook(side, tSide) { return STATUS_MOVES.block.call(this, side, tSide); },
  conversion(side) {
    const t = MOVES[this.movesOf(side)[0].id].type;
    if (this.active(side)._tera || this.types(side).includes(t)) return false;
    this.sides[side].vol.types = [t];
    this.msg(T`${this.label(side)} transformed into the ${typeName(t)} type!`);
    this.push({ t: 'refresh' });
    return true;
  },
  conversion2(side, tSide) {
    const last = this.sides[tSide].vol.lastUsed;
    if (!last || this.active(side)._tera) return false;
    const lt = MOVES[last].type;
    const opts = TYPES.filter((t) => typeEffectiveness(lt, [t]) < 1 && !this.types(side).includes(t));
    if (!opts.length) return false;
    const t = RNG.pick(opts);
    this.sides[side].vol.types = [t];
    this.msg(T`${this.label(side)} transformed into the ${typeName(t)} type!`);
    this.push({ t: 'refresh' });
    return true;
  },
  reflecttype(side, tSide) {
    const t = this.types(tSide);
    if (this.active(side)._tera || t.join() === this.types(side).join() || t.includes('???')) return false;
    this.sides[side].vol.types = [...t];
    this.msg(T`${this.label(side)}'s type became the same as ${this.lower(tSide)}'s type!`);
    this.push({ t: 'refresh' });
    return true;
  },
  soak(side, tSide) {
    if (this.active(tSide)._tera || this.types(tSide).join() === 'Water') return false;
    this.sides[tSide].vol.types = ['Water'];
    this.msg(T`${this.label(tSide)} transformed into the ${typeName('Water')} type!`);
    this.push({ t: 'refresh' });
    return true;
  },
  worryseed(side, tSide) {
    const a = this.ab(tSide);
    if (a === 'insomnia' || FIXED_ABILITIES.has(a)) return false;
    this.sides[tSide].vol.ability = 'insomnia';
    this.msg(T`${this.label(tSide)} acquired Insomnia!`);
    if (this.active(tSide).status === 'slp') this.cureStatus(tSide, T`${this.label(tSide)} woke up!`);
    return true;
  },
  gastroacid(side, tSide) {
    const tv = this.sides[tSide].vol;
    if (tv.gastroAcid || LASTING_ABILITIES.has(this.rawAbility(tSide))) return false;
    tv.gastroAcid = true;
    this.msg(T`${this.label(tSide)}'s Ability was suppressed!`);
    return true;
  },
  roleplay(side, tSide) {
    const a = this.ab(tSide);
    if (!a || a === this.ab(side) || UNTRACEABLE.has(a) || a === 'wonderguard') return false;
    this.sides[side].vol.ability = a;
    this.msg(T`${this.label(side)} copied ${this.lower(tSide)}'s ${ABILITIES[a].name} Ability!`);
    this.onEntry(side);
    return true;
  },
  skillswap(side, tSide) {
    const a = this.ab(side), b = this.ab(tSide);
    const bad = (x) => !x || (UNTRACEABLE.has(x) && x !== 'forecast') || x === 'wonderguard';
    if (bad(a) || bad(b)) return false;
    this.sides[side].vol.ability = b;
    this.sides[tSide].vol.ability = a;
    this.msg(T`${this.label(side)} swapped Abilities with its target!`);
    this.onEntry(side); this.onEntry(tSide);
    return true;
  },
  disable(side, tSide) {
    const tv = this.sides[tSide].vol, last = tv.lastMove;
    const slot = last && this.movesOf(tSide).find((m) => m.id === last);
    if (!slot || slot.pp <= 0 || tv.disabled || last === 'struggle' || this.active(tSide)._dmax) return false;
    tv.disabled = { id: last, turns: 4 };
    this.msg(T`${this.label(tSide)}'s ${MOVES[last].name} was disabled!`);
    return true;
  },
  encore(side, tSide) {
    const tv = this.sides[tSide].vol, last = tv.lastMove;
    const i = last ? this.movesOf(tSide).findIndex((m) => m.id === last) : -1;
    if (i < 0 || tv.encore || MOVES[last].noEncore || this.active(tSide)._dmax || this.movesOf(tSide)[i].pp <= 0) return false;
    tv.encore = { id: last, turns: 3 };
    this.msg(T`${this.label(tSide)} must do an encore!`);
    // If it hasn't moved yet this turn, it uses the encored move instead.
    const q = this.queue.find((e) => e.side === tSide && !e.forced && !e.recharge);
    if (q) { q.idx = i; q.z = false; q.target = null; }
    return true;
  },
  taunt(side, tSide) {
    const tv = this.sides[tSide].vol;
    if (tv.taunt) return false;
    if (this.tab(tSide) === 'oblivious') { this.showAbility(tSide, 'oblivious'); this.msg(T`It doesn't affect ${this.lower(tSide)}...`); return 'quiet'; }
    tv.taunt = tv.moved ? 4 : 3;
    this.msg(T`${this.label(tSide)} fell for the taunt!`);
    return true;
  },
  spite(side, tSide) {
    const tv = this.sides[tSide].vol;
    const slot = tv.lastMove && this.movesOf(tSide).find((m) => m.id === tv.lastMove);
    if (!slot || slot.pp <= 0) return false;
    const n = Math.min(4, slot.pp);
    slot.pp -= n;
    this.msg(T`It reduced the PP of ${this.lower(tSide)}'s ${MOVES[slot.id].name} by ${n}!`);
    return true;
  },
  mimic(side, tSide) {
    const v = this.sides[side].vol, last = this.sides[tSide].vol.lastUsed;
    const moves = this.movesOf(side);
    const i = moves.findIndex((m) => m.id === 'mimic');
    if (!last || i < 0 || v.tf || ['mimic', 'struggle', 'transform', 'metronome'].includes(last) || moves.some((m) => m.id === last)) return false;
    v.moves = moves.slice();
    v.moves[i] = { id: last, pp: MOVES[last].pp };
    this.msg(T`${this.label(side)} learned ${MOVES[last].name}!`);
    return true;
  },
  imprison(side) {
    const v = this.sides[side].vol;
    if (v.imprison) return false;
    v.imprison = true;
    this.msg(T`${this.label(side)} sealed any moves its target shares with it!`);
    return true;
  },
  focusenergy(side) {
    const v = this.sides[side].vol;
    if (v.focusEnergy) return false;
    v.focusEnergy = true;
    this.msg(T`${this.label(side)} is getting pumped!`);
    return true;
  },
  lockon(side, tSide) {
    this.sides[side].vol.lockOn = 2;
    this.sides[side].vol.lockAt = tSide;
    this.msg(T`${this.label(side)} took aim at ${this.lower(tSide)}!`);
    return true;
  },
  mindreader(side, tSide) { return STATUS_MOVES.lockon.call(this, side, tSide); },
  grudge(side) {
    this.sides[side].vol.grudge = true;
    this.msg(T`${this.label(side)} wants its target to bear a grudge!`);
    return true;
  },
  entrainment(side, tSide) {
    const a = this.ab(side), b = this.ab(tSide);
    if (!a || a === b || FIXED_ABILITIES.has(b) || UNTRACEABLE.has(a) || a === 'wonderguard' || this.active(tSide)._dmax) return false;
    return this.giveAbility(tSide, a);
  },
  simplebeam(side, tSide) { const a = this.ab(tSide); return a === 'simple' || FIXED_ABILITIES.has(a) ? false : this.giveAbility(tSide, 'simple'); },
  // Half of its HP buys the teammate that comes in a substitute.
  shedtail(side) {
    const mon = this.active(side), cost = Math.ceil(mon.stats.hp / 2);
    if (this.sides[side].vol.sub || mon.hp <= cost) { this.msg(T('But it does not have enough HP left to make a substitute!')); return 'quiet'; }
    this.payHp(side, cost);
    this.msg(T`${this.label(side)} shed its tail to create a decoy!`);
    return this.startPivot(side, 'shed');
  },
  minimize(side) {
    this.sides[side].vol.minimize = true;
    return this.changeStats(side, { eva: 2 }) || 'quiet';
  },
  defensecurl(side) {
    this.sides[side].vol.defenseCurl = true;
    return this.changeStats(side, { def: 1 }) || 'quiet';
  },
  charge(side) {
    this.msg(T`${this.label(side)} began charging power!`);
    this.changeStats(side, { spd: 1 });
    return true;
  },
  stockpile(side) {
    const v = this.sides[side].vol, s = v.stockpile || { n: 0, def: 0, spd: 0 };
    if (s.n >= 3) return false;
    s.n++;
    v.stockpile = s;
    this.msg(T`${this.label(side)} stockpiled ${s.n}!`);
    const d0 = v.stages.def, s0 = v.stages.spd;
    this.changeStats(side, { def: 1, spd: 1 });
    s.def += v.stages.def - d0; s.spd += v.stages.spd - s0;
    return true;
  },
  swallow(side) {
    const mon = this.active(side), s = this.sides[side].vol.stockpile;
    const h = this.heal(side, mon.stats.hp * [0, 0.25, 0.5, 1][s.n], T`${this.label(side)} restored HP.`);
    if (!h) this.msg(T`${this.label(side)}'s HP is full!`);
    this.endStockpile(side);
    return h ? true : 'quiet';
  },
  substitute(side) {
    const mon = this.active(side), v = this.sides[side].vol;
    const cost = Math.floor(mon.stats.hp / 4);
    if (v.sub) { this.msg(T`${this.label(side)} already has a substitute!`); return 'quiet'; }
    if (mon.hp <= cost || cost < 1) { this.msg(T('But it does not have enough HP left to make a substitute!')); return 'quiet'; }
    this.payHp(side, cost);
    v.sub = cost;
    v.bound = null;
    this.push({ t: 'sub', side, on: true });
    this.msg(T`${this.label(side)} put in a substitute!`);
    return true;
  },
  painsplit(side, tSide) {
    const a = this.active(side), b = this.active(tSide);
    const avg = Math.floor((a.hp + b.hp) / 2);
    a.hp = Math.min(a.stats.hp, avg); b.hp = Math.min(b.stats.hp, avg);
    this.hpEvent(side); this.hpEvent(tSide);
    this.msg(T('The battlers shared their pain!'));
    return true;
  },
  psychup(side, tSide) {
    const v = this.sides[side].vol, tv = this.sides[tSide].vol;
    v.stages = { ...tv.stages };
    v.focusEnergy = tv.focusEnergy;
    this.push({ t: 'stat', side, up: true });
    this.msg(T`${this.label(side)} copied ${this.lower(tSide)}'s stat changes!`);
    return true;
  },
  powerswap(side, tSide) {
    const a = this.sides[side].vol.stages, b = this.sides[tSide].vol.stages;
    [a.atk, b.atk] = [b.atk, a.atk]; [a.spa, b.spa] = [b.spa, a.spa];
    this.msg(T`${this.label(side)} switched all changes to its Attack and Sp. Atk with its target!`);
    return true;
  },
  guardswap(side, tSide) {
    const a = this.sides[side].vol.stages, b = this.sides[tSide].vol.stages;
    [a.def, b.def] = [b.def, a.def]; [a.spd, b.spd] = [b.spd, a.spd];
    this.msg(T`${this.label(side)} switched all changes to its Defense and Sp. Def with its target!`);
    return true;
  },
  recycle(side) {
    const mon = this.active(side);
    if (mon.item || !mon._eaten) return false;
    mon.item = mon._eaten; delete mon._eaten;
    this.consumed.delete(mon.uid);
    this.noteItem(side);
    this.msg(T`${this.label(side)} found one ${ITEMS[mon.item].name}!`);
    this.berryCheck(side);
    return true;
  },
  rest(side) {
    const mon = this.active(side);
    if (mon.hp >= mon.stats.hp || mon.status === 'slp') return false;
    const why = this.statusBlock(side, 'slp', null, true);
    if (why && why !== 'type') return false;
    mon.status = 'slp'; mon.slp = 3;
    this.sides[side].vol.toxCount = 0;
    this.push({ t: 'statusfx', side, s: 'slp' });
    mon.hp = mon.stats.hp;
    this.hpEvent(side);
    this.msg(T`${this.label(side)} slept and became healthy!`);
    this.push({ t: 'refresh' });
    return true;
  },
  synthesis(side) {
    const mon = this.active(side), w = this.moveWeather(side);
    if (mon.hp >= mon.stats.hp) { this.msg(T`${this.label(side)}'s HP is full!`); return 'quiet'; }
    const frac = w === 'sun' ? 2 / 3 : w ? 1 / 4 : 1 / 2;
    return this.heal(side, mon.stats.hp * frac, T`${this.label(side)} restored HP.`) > 0;
  },
  moonlight(side) { return STATUS_MOVES.synthesis.call(this, side); },
  morningsun(side) { return STATUS_MOVES.synthesis.call(this, side); },
  attract(side, tSide) {
    if (this.tab(tSide) === 'oblivious') { this.showAbility(tSide, 'oblivious'); this.msg(T`It doesn't affect ${this.lower(tSide)}...`); return 'quiet'; }
    return this.attract(tSide, side);
  },
  aromatherapy(side) { return STATUS_MOVES.healbell.call(this, side, side, { id: 'aromatherapy' }); },
  healbell(side, _, move) {
    this.msg(move && move.id === 'aromatherapy' ? T('A soothing aroma wafted through the area!') : T('A bell chimed!'));
    for (const m of this.sides[side].party) {
      if (m === this.active(side)) this.cureStatus(side);
      else if (m.hp > 0 && m.status) { m.status = null; m.slp = 0; this.msg(T`${monName(m)} was cured of its status condition!`); }
    }
    return true;
  },
  // The move is learned for good: the Pokémon's own list of moves changes.
  sketch(side, tSide) {
    const v = this.sides[side].vol, mon = this.active(side), last = this.sides[tSide].vol.lastUsed;
    const i = mon.moves.findIndex((m) => m.id === 'sketch');
    if (!last || i < 0 || v.tf || v.moves || ['sketch', 'struggle'].includes(last) || mon.moves.some((m) => m.id === last)) return false;
    mon.moves[i] = { id: last, pp: MOVES[last].pp };
    this.msg(T`${this.label(side)} sketched ${MOVES[last].name}!`);
    this.push({ t: 'refresh' });
    return true;
  },
  wish(side) {
    const c = this.spotCond(side), mon = this.active(side);
    if (c.wish) return false;
    c.wish = { turns: 2, hp: Math.floor(this.baseMax(side) / 2), name: monName(mon) };
    this.msg(T`${this.label(side)} made a wish!`);
    return true;
  },
  chillyreception(side) {
    this.msg(T`${this.label(side)} is preparing to tell a chillingly bad joke!`);
    const snow = this.setWeather('snow'), out = this.startPivot(side, false);
    return snow || out;
  },
  defog(side, tSide) {
    const c = this.sides[tSide].cond, blocked = this.sides[tSide].vol.sub && !this.pastSub(side);
    let did = blocked ? false : this.changeStats(tSide, { eva: -1 }, { by: side });
    const walls = ['reflect', 'lightscreen', 'auroraveil', 'safeguard', 'mist'].filter((k) => c[k]);
    if (walls.length) { for (const k of walls) c[k] = 0; this.msg(T`${this.SideName(tSide)} lost its protection!`); did = true; }
    for (const s of [tSide, side]) did = this.clearHazards(s) || did;
    if (this.field.terrain) { this.msg(TERRAIN[this.field.terrain].end); this.field.terrain = null; this.fieldEvent(); did = true; }
    return did || (blocked ? false : 'quiet');
  },
  guardsplit(side, tSide) {
    this.splitStats(side, tSide, ['def', 'spd']);
    this.msg(T`${this.label(side)} shared its guard with the target!`);
    return true;
  },
  powersplit(side, tSide) {
    this.splitStats(side, tSide, ['atk', 'spa']);
    this.msg(T`${this.label(side)} shared its power with the target!`);
    return true;
  },
  powertrick(side) {
    const v = this.sides[side].vol, { atk, def } = this.rawStats(side);
    v.raw = { ...v.raw, atk: def, def: atk };
    v.powerTrick = !v.powerTrick;
    this.msg(T`${this.label(side)} switched its Attack and Defense!`);
    return true;
  },
  psychoshift(side, tSide) {
    const s = this.active(side).status;
    if (!s) return false;
    if (!this.inflict(tSide, s, true, side)) return 'quiet';
    this.cureStatus(side);
    return true;
  },
  torment(side, tSide) {
    const tv = this.sides[tSide].vol;
    if (tv.torment || this.active(tSide)._dmax) return false;
    tv.torment = true;
    this.msg(T`${this.label(tSide)} was subjected to torment!`);
    return true;
  },
  autotomize(side) {
    if (!this.changeStats(side, { spe: 2 })) return 'quiet';
    this.sides[side].vol.lighter++;
    this.msg(T`${this.label(side)} became nimble!`);
    return true;
  },
  healpulse(side, tSide) {
    const t = this.active(tSide);
    if (t.hp >= t.stats.hp) return false;
    return this.heal(tSide, t.stats.hp * (this.ab(side) === 'megalauncher' ? 0.75 : 0.5), T`${this.label(tSide)}'s HP was restored.`) > 0;
  },
  aquaring(side) {
    const v = this.sides[side].vol;
    if (v.aquaRing) return false;
    v.aquaRing = true;
    this.msg(T`${this.label(side)} surrounded itself with a veil of water!`);
    return true;
  },
  ingrain(side) {
    const v = this.sides[side].vol;
    if (v.ingrain) return false;
    v.ingrain = true;
    this.msg(T`${this.label(side)} planted its roots!`);
    return true;
  },
  magnetrise(side) {
    const v = this.sides[side].vol;
    if (v.magnetRise || v.ingrain || v.smackDown || this.field.gravity) return false;
    v.magnetRise = 5;
    this.msg(T`${this.label(side)} levitated with electromagnetism!`);
    return true;
  },
  leechseed(side, tSide) {
    const tv = this.sides[tSide].vol;
    if (this.types(tSide).includes('Grass')) { this.msg(T`It doesn't affect ${this.lower(tSide)}...`); return 'quiet'; }
    if (tv.leechSeed) return false;
    tv.leechSeed = side;
    this.msg(T`${this.label(tSide)} was seeded!`);
    return true;
  },
  yawn(side, tSide) {
    const tv = this.sides[tSide].vol;
    if (tv.yawn || this.statusBlock(tSide, 'slp', side)) return false;
    tv.yawn = 2;
    this.msg(T`${this.label(side)} made ${this.lower(tSide)} drowsy!`);
    return true;
  },
  curse(side, tSide) {
    if (!this.types(side).includes('Ghost')) return this.changeStats(side, { spe: -1, atk: 1, def: 1 }) || 'quiet';
    const tv = this.sides[tSide].vol, mon = this.active(side);
    if (this.active(tSide).hp <= 0 || tv.curse) return false;
    this.payHp(side, mon.stats.hp / 2);
    tv.curse = true;
    this.msg(T`${this.label(side)} cut its own HP and put a curse on ${this.lower(tSide)}!`);
    return true;
  },
  destinybond(side) {
    const v = this.sides[side].vol;
    if (v.prevMove === 'destinybond' && !v.prevFailed) return false;
    v.destinyBond = true;
    this.msg(T`${this.label(side)} is hoping to take its attacker down with it!`);
    return true;
  },
  perishsong() {
    let any = false;
    for (const s of this.spots) {
      const v = this.sides[s].vol;
      if (this.active(s).hp <= 0 || this.active(s)._raid || v.perish || this.ab(s) === 'soundproof') continue;
      v.perish = 4; any = true;
    }
    if (!any) return false;
    this.msg(T('All Pokémon that heard the song will faint in three turns!'));
    return true;
  },
  trick(side, tSide) {
    const a = this.active(side), b = this.active(tSide);
    const megaFor = (item) => MEGA_FORMS[item] && [a.id, b.id].includes(MEGA_FORMS[item].species);
    const ok = (item) => !item || (ITEMS[item].kind !== 'zcrystal' && !megaFor(item));
    if ((!a.item && !b.item) || !ok(a.item) || !ok(b.item)) return false;
    if (this.tab(tSide) === 'stickyhold') { this.showAbility(tSide, 'stickyhold'); this.msg(T`${this.label(tSide)}'s item cannot be removed!`); return 'quiet'; }
    const ia = a.item, ib = b.item;
    a.item = ib; b.item = ia;
    this.sides[side].vol.choice = null; this.sides[tSide].vol.choice = null;
    this.noteItem(side); this.noteItem(tSide);
    if (ia && !ib) this.sides[side].vol.unburden = true;
    if (ib && !ia) this.sides[tSide].vol.unburden = true;
    this.msg(T`${this.label(side)} switched items with its target!`);
    if (ib) this.msg(T`${this.label(side)} obtained one ${ITEMS[ib].name}.`);
    if (ia) this.msg(T`${this.label(tSide)} obtained one ${ITEMS[ia].name}.`);
    this.berryCheck(side); this.berryCheck(tSide);
    return true;
  },
  switcheroo(side, tSide) { return STATUS_MOVES.trick.call(this, side, tSide); },
  // ----- Sinnoh -----
  strengthsap(side, tSide) {
    const atk = this.stat(tSide, 'atk'), st = this.sides[tSide].vol.stages;
    if (st.atk <= -6) return false;
    this.changeStats(tSide, { atk: -1 }, { by: side });
    if (this.ab(tSide) === 'liquidooze') {
      this.showAbility(tSide, 'liquidooze');
      this.indirect(side, atk, T`${this.label(side)} sucked up the liquid ooze!`);
    } else this.heal(side, atk, T`${this.label(tSide)} had its energy drained!`);
    return true;
  },
  venomdrench(side, tSide) {
    if (!['psn', 'tox'].includes(this.active(tSide).status)) return false;
    return this.changeStats(tSide, { atk: -1, spa: -1, spe: -1 }, { by: side }) || 'quiet';
  },
  partingshot(side, tSide) {
    if (!this.changeStats(tSide, { atk: -1, spa: -1 }, { by: side })) return 'quiet';
    this.startPivot(side, false);
    return true;
  },
  heartswap(side, tSide) {
    const a = this.sides[side].vol, b = this.sides[tSide].vol;
    [a.stages, b.stages] = [b.stages, a.stages];
    this.msg(T`${this.label(side)} switched stat changes with its target!`);
    return true;
  },
  lunarblessing(side) {
    let did = false;
    for (const s of this.maxTargets(side)) {
      if (!this.up(s)) continue;
      const mon = this.active(s), sick = !!mon.status;
      if (this.heal(s, mon.stats.hp / 4, T`${this.label(s)} restored HP.`) || sick) did = true;
      this.cureStatus(s);
    }
    return did;
  },
  lunardance(side) {
    this.spotCond(side).lunardance = true;
    return true;
  },
  takeheart(side) {
    const sick = !!this.active(side).status;
    this.cureStatus(side);
    return this.changeStats(side, { spa: 1, spd: 1 }) || sick || 'quiet';
  },
  magiccoat(side) {
    this.sides[side].vol.magicCoat = true;
    this.msg(T`${this.label(side)} shrouded itself with Magic Coat!`);
    return true;
  },
  flowershield() {
    const who = this.spots.filter((s) => this.up(s) && this.types(s).includes('Grass') && !this.sides[s].vol.invuln);
    let did = false;
    for (const s of who) did = this.changeStats(s, { def: 1 }) || did;
    return who.length ? did || 'quiet' : false;
  },
  // Everyone's grounded Grass types.
  rototiller() {
    const who = this.tilled();
    let did = false;
    for (const s of who) did = this.changeStats(s, { atk: 1, spa: 1 }) || did;
    return who.length ? did || 'quiet' : false;
  },
  gearup(side) {
    let did = false;
    for (const s of this.maxTargets(side)) if (this.up(s) && ['plus', 'minus'].includes(this.ab(s))) did = this.changeStats(s, { atk: 1, spa: 1 }) || did;
    return did || 'quiet';
  },
  healingwish(side) {
    this.spotCond(side).healingwish = true;
    return true;
  },
  teleport(side) {
    if (this.kind === 'wild') {
      this.msg(this.team(side) === 'p' ? T('Got away safely!') : T`${this.label(side)} fled!`);
      this.end('run');
      return true;
    }
    return this.startPivot(side, false);
  },
};
