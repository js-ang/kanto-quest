// Turn-based battle engine. The UI calls battle.start() once, then battle.turn(action), and plays back the returned events.
// Event shapes:
//   { t: 'msg', text }            a line for the text box
//   { t: 'hp', side, hp }         animate a side's HP bar to this value
//   { t: 'send', side, mon }      a new Pokémon comes out
//   { t: 'faint', side }          the active Pokémon faints
//   { t: 'attack', side, move, mtype, mcat, big } / { t: 'hit', side, eff, crit, move, mtype, big }   animation cues
//   { t: 'stat', side, up } / { t: 'statusfx', side, s } / { t: 'recall', side }   (trainers can recall too)
//   { t: 'mega', side, form } / { t: 'dmax', side, on } / { t: 'tera', side, type } / { t: 'zpower', side }
//   { t: 'field', weather, terrain } / { t: 'protect', side }
//   { t: 'ability', side, who, name }   an ability activates (the UI shows a banner)
//   { t: 'refresh' }              re-read level/status/xp from the live Pokémon
// Actions: {type:'move', idx, gimmick} (idx -1 = Struggle; gimmick 'mega'|'z'|'dmax'|'tera'), {type:'switch', idx},
//          {type:'item', item, target}, {type:'ball', item}, {type:'run'}
//
// Gimmicks: each side may use one gimmick once per battle. `keys` says which ones the player has unlocked;
// a trainer's `gimmick` ({ type, slot, item?, tera? }) is used only if the player has unlocked that gimmick too.
//
// Abilities: ab(side) is a side's working ability (null while the foe's Neutralizing Gas is out). tab(side) is the
// same, except during the other side's move when that side has Mold Breaker, which ignores defensive abilities.

const PINCH_ABILITY = { overgrow: 'Grass', blaze: 'Fire', torrent: 'Water', swarm: 'Bug' };

// The one healing item each trainer carries (trainer.item), used when its Pokémon is low on HP.
const TRAINER_HEALS = {
  potion:      { name: 'Potion', heal: 20 },
  superpotion: { name: 'Super Potion', heal: 60 },
  hyperpotion: { name: 'Hyper Potion', heal: 200 },
  fullrestore: { name: 'Full Restore', heal: Infinity, cure: true },
};
// rank: 'route' (route trainers and challenges), 'gym' or 'league'. badges: the player's badges
// (for a gym, the gym's index). Potion before 3 badges, Super Potion at 3-5, Hyper Potion at 6+;
// gym leaders get one tier better, and the Elite Four and Champion a Full Restore.
function trainerHealItem(rank, badges) {
  if (rank === 'league') return 'fullrestore';
  const tier = (badges >= 6 ? 2 : badges >= 3 ? 1 : 0) + (rank === 'gym' ? 1 : 0);
  return ['potion', 'superpotion', 'hyperpotion', 'fullrestore'][tier];
}

class Battle {
  // xp: { mult, share, cap }: an XP multiplier (Fast XP, Training Grounds, lucky Chansey), the Exp. Share
  // (benched Pokémon get full XP) and the level cap.
  constructor({ kind, playerParty, enemyParty, trainer, bag, keys, xp }) {
    this.kind = kind; // 'wild' | 'trainer'
    this.xp = { mult: 1, share: false, cap: 100, ...xp };
    this.capNoted = new Set(); // Pokémon already told they're at the level cap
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
    this.moldBreaking = null; // the side whose Mold Breaker move is being used
    this.events = [];
    // What the trainer AI has seen of your Pokémon this battle: moves used and abilities shown.
    this.seen = { moves: new Map(), abilities: new Set() };
    this.trainerItem = (trainer && trainer.item) || null;
    this.aiSwitched = false; // the trainer switched last turn (it won't switch twice in a row)
  }

  freshVol() {
    return { stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0 }, flinch: false, tf: null, moved: false,
      protect: false, protectChain: 0, usedMoves: new Set(),
      confused: 0, attract: false, disabled: null, flashFire: false, ability: null, unburden: false };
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

  // Entry abilities for both leads, faster first. The UI calls this after the send-out animation.
  start() {
    this.events = [];
    const order = ['p', 'e'].sort((a, b) => this.speed(b) - this.speed(a));
    for (const side of order) this.onEntry(side);
    for (const side of order) this.berryCheck(side);
    return this.events;
  }

  // ----- Abilities -----
  rawAbility(side) {
    const mon = this.active(side);
    if (!mon) return null;
    return this.sides[side].vol.ability || abilityOf(mon);
  }
  ab(side) {
    const a = this.rawAbility(side), f = this.foe(side);
    if (a !== 'neutralizinggas' && this.rawAbility(f) === 'neutralizinggas' && this.active(f).hp > 0) return null;
    return a;
  }
  tab(side) {
    const a = this.ab(side);
    return this.moldBreaking && this.moldBreaking !== side && BREAKABLE.has(a) ? null : a;
  }
  showAbility(side, a = this.ab(side)) {
    if (a && side === 'p' && this.active('p')) this.seen.abilities.add(this.active('p').uid);
    if (a) this.push({ t: 'ability', side, who: monName(this.active(side)), name: ABILITIES[a].name });
  }

  // Abilities that act when a Pokémon comes in (or Mega Evolves). alone: the foe's spot is empty.
  onEntry(side) {
    const a = this.ab(side), f = this.foe(side), mon = this.active(side), foe = this.active(f);
    if (!a || mon.hp <= 0) return;
    const foeHere = foe && foe.hp > 0;
    switch (a) {
      case 'intimidate': {
        if (!foeHere) return;
        this.showAbility(side);
        const fa = this.ab(f);
        if (['innerfocus', 'owntempo', 'oblivious', 'scrappy'].includes(fa)) {
          this.showAbility(f, fa);
          this.msg(`${this.label(f)}'s Attack was not lowered!`);
        } else this.changeStats(f, { atk: -1 }, { by: side });
        if (fa === 'rattled') { this.showAbility(f, fa); this.changeStats(f, { spe: 1 }); }
        break;
      }
      case 'drought':
        if (this.field.weather !== 'sun') { this.showAbility(side); this.setWeather('sun'); }
        break;
      case 'trace': {
        if (!foeHere) return;
        const fa = this.ab(f);
        if (!fa || UNTRACEABLE.has(fa)) return;
        this.showAbility(side);
        this.sides[side].vol.ability = fa;
        this.msg(`${this.label(side)} traced ${this.lower(f)}'s ${ABILITIES[fa].name}!`);
        this.onEntry(side);
        break;
      }
      case 'download': {
        if (!foeHere) return;
        this.showAbility(side);
        this.changeStats(side, this.stat(f, 'def') < this.stat(f, 'spd') ? { atk: 1 } : { spa: 1 });
        break;
      }
      case 'imposter':
        if (!foeHere || this.sides[f].vol.tf) return;
        this.showAbility(side);
        this.transform(side, f);
        break;
      case 'forewarn': {
        if (!foeHere) return;
        const power = (m) => (m.fixed ? 80 : m.cat === 'X' ? 0 : m.pow);
        const best = this.movesOf(f).map((m) => MOVES[m.id]).sort((x, y) => power(y) - power(x))[0];
        if (!best) return;
        this.showAbility(side);
        this.msg(`${this.label(side)} was alerted to ${this.lower(f)}'s ${best.name}!`);
        break;
      }
      case 'anticipation': {
        if (!foeHere) return;
        const scary = this.movesOf(f).some((m) => MOVES[m.id].cat !== 'X' && typeEffectiveness(MOVES[m.id].type, this.types(side)) > 1);
        if (scary) { this.showAbility(side); this.msg(`${this.label(side)} shuddered!`); }
        break;
      }
      case 'frisk':
        if (foeHere && foe.item) { this.showAbility(side); this.msg(`${this.label(side)} frisked ${this.lower(f)} and found its ${ITEMS[foe.item].name}!`); }
        break;
      case 'pressure': this.showAbility(side); this.msg(`${this.label(side)} is exerting its pressure!`); break;
      case 'moldbreaker': this.showAbility(side); this.msg(`${this.label(side)} breaks the mold!`); break;
      case 'unnerve': this.showAbility(side); this.msg(`${side === 'p' ? 'The opposing team is' : 'Your team is'} too nervous to eat Berries!`); break;
      case 'neutralizinggas': this.showAbility(side); this.msg('Neutralizing gas filled the area!'); break;
      case 'cloudnine':
        this.showAbility(side);
        this.msg('The effects of the weather disappeared.');
        break;
    }
  }

  // Is `side` kept from switching out or fleeing by the foe's ability?
  trapped(side) {
    const f = this.foe(side), fa = this.ab(f);
    if (!fa || this.active(f).hp <= 0 || this.types(side).includes('Ghost')) return false;
    if (fa === 'shadowtag') return this.ab(side) !== 'shadowtag';
    if (fa === 'arenatrap') return this.grounded(side);
    if (fa === 'magnetpull') return this.types(side).includes('Steel');
    return false;
  }
  isDisabled(side, idx) {
    const d = this.sides[side].vol.disabled;
    return !!d && idx >= 0 && this.movesOf(side)[idx].id === d.id && !this.active(side)._dmax;
  }
  // Moves the side can pick this turn (with PP and not disabled).
  usableMoves(side) { return this.movesOf(side).map((m, i) => i).filter((i) => this.movesOf(side)[i].pp > 0 && !this.isDisabled(side, i)); }

  // ----- Effective values (Transform, Mega Evolution and Terastallization change them) -----
  baseTypes(side) {
    const v = this.sides[side].vol, mon = this.active(side);
    if (v.tf) return v.tf.types;
    return mon._mega ? MEGA_FORMS[mon._mega].types : POKEMON[mon.id].types;
  }
  types(side) { const mon = this.active(side); return mon._tera ? [mon._tera] : this.baseTypes(side); }
  grounded(side) { return !this.types(side).includes('Flying') && this.ab(side) !== 'levitate'; }
  movesOf(side) { const v = this.sides[side].vol; return v.tf ? v.tf.moves : this.active(side).moves; }
  stat(side, key, opts = {}) {
    const mon = this.active(side);
    const v = this.sides[side].vol;
    let base = v.tf ? v.tf.stats[key] : mon.stats[key];
    let st = opts.ignoreAll ? 0 : v.stages[key];
    if (opts.ignoreDrops && st < 0) st = 0;
    if (opts.ignoreBoosts && st > 0) st = 0;
    let val = base * (st >= 0 ? (2 + st) / 2 : 2 / (2 - st));
    if (key === 'spe' && mon.status === 'par' && this.ab(side) !== 'quickfeet') val *= 0.5;
    return Math.max(1, Math.floor(val));
  }
  speed(side) {
    const a = this.ab(side), w = this.weather(), mon = this.active(side);
    let s = this.stat(side, 'spe');
    if ((a === 'chlorophyll' && w === 'sun') || (a === 'swiftswim' && w === 'rain') || (a === 'sandrush' && w === 'sand')) s *= 2;
    if (a === 'quickfeet' && mon.status) s *= 1.5;
    if (a === 'unburden' && this.sides[side].vol.unburden) s *= 2;
    return Math.floor(s);
  }
  // Weather with its effects (Cloud Nine cancels them while it's out).
  weather() {
    const w = this.field.weather;
    if (!w) return null;
    if (['p', 'e'].some((s) => this.active(s).hp > 0 && this.ab(s) === 'cloudnine')) return null;
    return w;
  }

  // ----- Gimmick moves -----
  maxMove(base) {
    if (base.typeless) return base;
    if (base.cat === 'X') return { id: 'maxguard', name: 'Max Guard', type: 'Normal', cat: 'X', pow: 0, acc: 0, prio: 4, special: 'maxguard', max: true, from: base.id };
    const fx = MAX_MOVES[base.type];
    return { id: 'max-' + base.type, name: fx.name, type: base.type, cat: base.cat, pow: maxPower(base), acc: 0, prio: 0, max: true, maxFx: fx, from: base.id, contact: !!base.contact };
  }
  // The Z-Move a move becomes with the active Pokémon's held Z-Crystal, or null.
  zMove(side, base) {
    const mon = this.active(side);
    const item = ITEMS[mon.item];
    if (!item || item.kind !== 'zcrystal' || base.typeless) return null;
    if (item.zexclusive) {
      const z = Z_EXCLUSIVE[mon.item];
      if (mon.id !== z.species || base.id !== z.from) return null;
      return { id: 'z-' + mon.item, ...z.move, acc: 0, prio: 0, z: true, zfx: z.move, from: base.id, contact: !!base.contact };
    }
    if (item.ztype !== base.type) return null;
    if (base.cat === 'X') return { ...base, name: 'Z-' + base.name, z: true, zStatus: Z_STATUS_EFFECTS[base.id] || null, from: base.id };
    return { id: 'z-' + base.type, name: Z_MOVE_NAMES[base.type], type: base.type, cat: base.cat, pow: zPower(base), acc: 0, prio: 0, z: true, from: base.id, contact: !!base.contact };
  }
  // The move a slot would use: Max Moves while Dynamaxed (or about to be), Z-Moves when chosen.
  moveFor(side, idx, mode = null) {
    const base = idx < 0 ? MOVES.struggle : MOVES[this.movesOf(side)[idx].id];
    if (this.active(side)._dmax || mode === 'dmax') return this.maxMove(base);
    if (mode === 'z') return this.zMove(side, base) || base;
    return base;
  }
  // Aerilate turns Normal moves into Flying moves.
  abilityMove(side, move) {
    if (this.ab(side) === 'aerilate' && move.type === 'Normal' && !move.typeless && !move.z && !move.max) return { ...move, type: 'Flying', aerilated: true };
    return move;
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
    if (type === 'z') return this.movesOf(side).some((m, i) => m.pp > 0 && !this.isDisabled(side, i) && !!this.zMove(side, MOVES[m.id]));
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
      this.sides[side].vol.ability = null; // the Mega form's own ability takes over
      this.push({ t: 'mega', side, form: MEGA_FORMS[mon._mega].form });
      this.msg(`${before} has Mega Evolved into ${MEGA_FORMS[mon._mega].name}!`);
      this.push({ t: 'refresh' });
      this.onEntry(side);
    } else if (type === 'dmax') {
      mon._dmax = { turns: DYNAMAX_TURNS };
      mon.stats = calcStats(mon);
      mon.hp *= 2;
      this.sides[side].vol.disabled = null;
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
  // Undo every battle-only change on a Pokémon (Mega form, Dynamax, Tera, a remembered eaten berry).
  static revert(mon) {
    if (mon._dmax) { delete mon._dmax; mon.hp = Math.ceil(mon.hp / 2); }
    delete mon._mega; delete mon._tera; delete mon._eaten;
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
    const ad = this.ab(side) === 'adaptability';
    const orig = this.baseTypes(side), tera = this.active(side)._tera;
    if (tera && move.type === tera) return orig.includes(tera) ? (ad ? 2.25 : 2) : (ad ? 2 : 1.5);
    return orig.includes(move.type) ? (ad ? 2 : 1.5) : 1;
  }
  // Type effectiveness, with Scrappy letting Normal and Fighting moves hit Ghosts.
  effectiveness(atkSide, defSide, move) {
    if (move.typeless) return 1;
    let types = this.types(defSide);
    if (this.ab(atkSide) === 'scrappy' && (move.type === 'Normal' || move.type === 'Fighting')) types = types.filter((t) => t !== 'Ghost');
    return types.length ? typeEffectiveness(move.type, types) : 1;
  }
  hasSecondary(move) { return move.cat !== 'X' && !!(move.status || move.flinch || move.confuse || (move.stat && move.stat.who === 'foe')); }
  calcDamage(atkSide, defSide, move, { crit = false, roll = null, resist = false } = {}) {
    const atk = this.active(atkSide), def = this.active(defSide);
    const aA = this.ab(atkSide), dA = this.tab(defSide);
    const eff = this.effectiveness(atkSide, defSide, move);
    if (eff === 0) return { dmg: 0, eff };
    if (move.fixed === 'level') return { dmg: atk.level, eff: 1 };
    const phys = move.cat === 'P';
    const w = this.weather(), terr = this.field.terrain;
    let pow = move.pow;
    // Terastallized: weak moves of the Tera type are raised to 60 power.
    if (atk._tera === move.type && pow < 60 && !move.prio && !move.z && !move.max) pow = 60;
    if (move.id === 'solarbeam' && (w === 'rain' || w === 'sand' || w === 'hail')) pow = Math.floor(pow / 2);
    // Power-changing abilities.
    let pm = 1;
    if (aA === 'technician' && pow <= 60) pm *= 1.5;
    if (aA === 'ironfist' && move.punch) pm *= 1.2;
    if (aA === 'megalauncher' && move.pulse) pm *= 1.5;
    if (aA === 'toughclaws' && move.contact) pm *= 1.3;
    if (aA === 'reckless' && move.recoil && !move.typeless) pm *= 1.2;
    if (aA === 'sheerforce' && this.hasSecondary(move)) pm *= 1.3;
    if (aA === 'sandforce' && w === 'sand' && ['Rock', 'Ground', 'Steel'].includes(move.type)) pm *= 1.3;
    if (aA === 'analytic' && this.sides[defSide].vol.moved) pm *= 1.3;
    if (aA === 'rivalry' && atk.gender && def.gender) pm *= atk.gender === def.gender ? 1.25 : 0.75;
    if (move.aerilated) pm *= 1.2;
    if (dA === 'dryskin' && move.type === 'Fire') pm *= 1.25;
    if (move.parentalHit) pm *= 0.25;
    pow = Math.max(1, Math.floor(pow * pm));
    // Attack and defense, with Unaware ignoring stat changes.
    let A = this.stat(atkSide, phys ? 'atk' : 'spa', { ignoreDrops: crit, ignoreAll: dA === 'unaware' });
    let D = this.stat(defSide, phys ? 'def' : 'spd', { ignoreBoosts: crit, ignoreAll: aA === 'unaware' });
    if (phys && (aA === 'hustle' || (aA === 'guts' && atk.status))) A *= 1.5;
    if (!phys && aA === 'solarpower' && w === 'sun') A *= 1.5;
    if (PINCH_ABILITY[aA] === move.type && atk.hp <= atk.stats.hp / 3) A *= 1.5;
    if (move.type === 'Fire' && this.sides[atkSide].vol.flashFire && aA === 'flashfire') A *= 1.5;
    if (dA === 'thickfat' && (move.type === 'Fire' || move.type === 'Ice')) A *= 0.5;
    if (phys && dA === 'marvelscale' && def.status) D *= 1.5;
    if (!phys && w === 'sand' && this.types(defSide).includes('Rock')) D *= 1.5;
    A = Math.max(1, Math.floor(A)); D = Math.max(1, Math.floor(D));
    let dmg = Math.floor(Math.floor((Math.floor((2 * atk.level) / 5 + 2) * pow * A) / D) / 50) + 2;
    if (w === 'sun') dmg *= move.type === 'Fire' ? 1.5 : move.type === 'Water' ? 0.5 : 1;
    if (w === 'rain') dmg *= move.type === 'Water' ? 1.5 : move.type === 'Fire' ? 0.5 : 1;
    if (terr && terr !== 'misty' && TERRAIN[terr].type === move.type && this.grounded(atkSide)) dmg *= 1.3;
    if (terr === 'misty' && move.type === 'Dragon' && this.grounded(defSide)) dmg *= 0.5;
    if (terr === 'grassy' && ['earthquake', 'bulldoze'].includes(move.from || move.id) && this.grounded(defSide)) dmg *= 0.5;
    if (crit) dmg *= aA === 'sniper' ? 2.25 : 1.5;
    dmg *= roll == null ? 0.85 + RNG.next() * 0.15 : roll;
    dmg *= this.stab(atkSide, move);
    dmg *= eff;
    if (phys && atk.status === 'brn' && aA !== 'guts') dmg *= 0.5;
    if (aA === 'tintedlens' && eff < 1) dmg *= 2;
    if (dA === 'filter' && eff > 1) dmg *= 0.75;
    if (dA === 'multiscale' && def.hp >= def.stats.hp) dmg *= 0.5;
    if (resist) dmg *= 0.5;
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
      if (this.trapped('p')) {
        this.msg(`${monName(this.active('p'))} can't be switched out!`);
      } else {
        this.msg(`${monName(this.active('p'))}, come back!`);
        this.endDynamax('p', true);
        this.switchOut('p');
        this.push({ t: 'recall', side: 'p' });
        this.switchIn('p', action.idx);
      }
    }

    // A trainer's switch or healing item, also before any moves.
    const enemyMoves = !enemyAction.type;
    if (enemyAction.type === 'switch') this.enemySwitch(enemyAction.idx);
    else if (enemyAction.type === 'item') this.enemyItem();

    // Mega Evolution, Dynamax and Terastallization happen before anyone moves.
    const pG = action.type === 'move' ? action.gimmick : null;
    if (pG && pG !== 'z' && this.canGimmick('p', pG)) this.activate('p', pG);
    if (enemyMoves && enemyAction.gimmick && enemyAction.gimmick !== 'z' && this.canGimmick('e', enemyAction.gimmick)) this.activate('e', enemyAction.gimmick);

    // Moves, ordered by priority then speed.
    const queue = [];
    if (action.type === 'move') queue.push({ side: 'p', idx: action.idx, z: pG === 'z' });
    if (enemyMoves) queue.push({ side: 'e', idx: enemyAction.idx, z: enemyAction.gimmick === 'z' });
    const prio = (q) => this.moveFor(q.side, q.idx, q.z ? 'z' : null).prio || 0;
    queue.sort((a, b) => prio(b) - prio(a) || this.speed(b.side) - this.speed(a.side) || (RNG.next() < 0.5 ? -1 : 1));
    for (const q of queue) {
      if (this.active(q.side).hp <= 0 || this.active(this.foe(q.side)).hp <= 0) continue;
      this.moldBreaking = this.ab(q.side) === 'moldbreaker' ? q.side : null;
      try { this.useMove(q.side, q.idx, { z: q.z }); } finally { this.moldBreaking = null; }
      this.sides[q.side].vol.moved = true;
      if (this.checkFaints()) return this.events;
    }

    this.endOfTurn();
    this.checkFaints();
    return this.events;
  }

  // HP loss that isn't from an attack; Magic Guard blocks it. Returns the amount lost.
  indirect(side, amount, text) {
    const mon = this.active(side);
    if (mon.hp <= 0 || this.ab(side) === 'magicguard') return 0;
    const d = Math.min(mon.hp, Math.max(1, Math.floor(amount)));
    mon.hp -= d;
    if (text) this.msg(text);
    this.hpEvent(side);
    this.berryCheck(side);
    return d;
  }
  heal(side, amount, text) {
    const mon = this.active(side);
    if (mon.hp <= 0 || mon.hp >= mon.stats.hp) return 0;
    const h = Math.min(mon.stats.hp - mon.hp, Math.max(1, Math.floor(amount)));
    mon.hp += h;
    if (text) this.msg(text);
    this.hpEvent(side);
    return h;
  }
  cureStatus(side, text) {
    const mon = this.active(side);
    if (!mon.status) return;
    const what = { brn: 'burn', psn: 'poison', par: 'paralysis', slp: 'sleep', frz: 'freeze' }[mon.status];
    mon.status = null; mon.slp = 0;
    this.msg(text || `${this.label(side)}'s ${what} was cured!`);
    this.push({ t: 'refresh' });
  }

  endOfTurn() {
    const alive = () => ['p', 'e'].filter((s) => this.active(s).hp > 0);
    const f = this.field, w = this.weather();
    // Weather damage, then weather countdown.
    if (f.weather === 'sand' || f.weather === 'hail') {
      this.msg(WEATHER[f.weather].tick);
      if (w) {
        for (const side of alive()) {
          const types = this.types(side), a = this.ab(side);
          const immune = a === 'overcoat' || (w === 'sand'
            ? types.some((t) => ['Rock', 'Ground', 'Steel'].includes(t)) || ['sandveil', 'sandrush', 'sandforce'].includes(a)
            : types.includes('Ice') || a === 'icebody' || a === 'snowcloak');
          if (immune) continue;
          this.indirect(side, this.active(side).stats.hp / 16, `${this.label(side)} is ${w === 'sand' ? 'buffeted by the sandstorm' : 'pelted by hail'}!`);
        }
      }
    }
    // Weather abilities.
    for (const side of alive()) {
      const a = this.ab(side), max = this.active(side).stats.hp;
      if ((a === 'raindish' && w === 'rain') || (a === 'icebody' && w === 'hail') || (a === 'dryskin' && w === 'rain')) {
        if (this.active(side).hp < max) { this.showAbility(side); this.heal(side, max / (a === 'dryskin' ? 8 : 16), `${this.label(side)} restored HP.`); }
      } else if ((a === 'dryskin' || a === 'solarpower') && w === 'sun') {
        if (this.ab(side) !== 'magicguard') { this.showAbility(side); this.indirect(side, max / 8, `${this.label(side)} was hurt by the harsh sunlight!`); }
      }
    }
    if (f.weather && --f.weatherTurns <= 0) { this.msg(WEATHER[f.weather].end); f.weather = null; this.fieldEvent(); }
    // Grassy Terrain heals grounded Pokémon.
    if (f.terrain === 'grassy') {
      for (const side of alive()) {
        if (this.grounded(side)) this.heal(side, this.active(side).stats.hp / 16, `${this.label(side)}'s HP was restored by the Grassy Terrain.`);
      }
    }
    // Shed Skin and Hydration.
    for (const side of alive()) {
      const a = this.ab(side), mon = this.active(side);
      if (mon.status && ((a === 'shedskin' && RNG.chance(33.3)) || (a === 'hydration' && w === 'rain'))) { this.showAbility(side); this.cureStatus(side); }
    }
    // Burn and poison.
    for (const side of alive()) {
      const mon = this.active(side);
      if (mon.status === 'brn' || mon.status === 'psn') {
        this.indirect(side, mon.stats.hp / (mon.status === 'brn' ? 16 : 8), `${this.label(side)} is hurt by its ${mon.status === 'brn' ? 'burn' : 'poison'}!`);
      }
    }
    // Harvest regrows an eaten berry.
    for (const side of alive()) {
      const mon = this.active(side);
      if (this.ab(side) === 'harvest' && !mon.item && mon._eaten && (w === 'sun' || RNG.chance(50))) {
        mon.item = mon._eaten; delete mon._eaten;
        this.showAbility(side);
        this.msg(`${this.label(side)} harvested one ${ITEMS[mon.item].name}!`);
        this.berryCheck(side);
      }
    }
    // Disable wears off.
    for (const side of alive()) {
      const v = this.sides[side].vol;
      if (v.disabled && --v.disabled.turns <= 0) { v.disabled = null; this.msg(`${this.label(side)}'s move is no longer disabled!`); }
    }
    // Dynamax wears off after three turns.
    for (const side of alive()) {
      const mon = this.active(side);
      if (mon._dmax && --mon._dmax.turns <= 0) this.endDynamax(side);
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
      const next = this.pickSendOut();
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
    const { mult, share, cap } = this.xp;
    const total = Math.max(1, Math.floor(xpYield(defeated, this.kind === 'trainer') * mult));
    const party = this.sides.p.party;
    const lead = this.active('p');
    for (const mon of party) {
      if (mon.hp <= 0 || mon.level >= 100) continue;
      const fought = mon === lead || this.participants.has(mon.uid);
      if (mon.level >= cap) {
        if (fought && !this.capNoted.has(mon.uid)) {
          this.capNoted.add(mon.uid);
          this.msg(`${monName(mon)} is at the level cap (Lv ${cap}). Earn the next badge to raise it.`);
        }
        continue;
      }
      let amount = fought || share ? total : Math.floor(total / 2);
      if (mon.item && ITEMS[mon.item].xpBoost) amount = Math.floor(amount * ITEMS[mon.item].xpBoost);
      const before = mon.xp;
      const evs = gainXp(mon, amount, cap);
      if (fought) this.msg(`${monName(mon)} gained ${mon.xp - before} Exp. Points!`);
      for (const ev of evs) {
        if (ev.levelUp) this.msg(`${monName(mon)} grew to level ${ev.levelUp}!`);
        if (ev.learn) this.msg(`${monName(mon)} learned ${MOVES[ev.learn].name}!`);
        if (ev.learnPending) this.pendingLearn.push({ mon, move: ev.learnPending });
      }
    }
    if (party.some((m) => m !== lead && m.hp > 0 && !this.participants.has(m.uid))) this.msg('The rest of your team gained Exp. Points too.');
    this.push({ t: 'refresh' });
  }

  // Regenerator and Natural Cure act when a Pokémon is withdrawn.
  switchOut(side) {
    const a = this.ab(side), mon = this.active(side);
    if (mon.hp <= 0) return;
    if (a === 'regenerator') mon.hp = Math.min(mon.stats.hp, mon.hp + Math.floor(mon.stats.hp / 3));
    if (a === 'naturalcure' && mon.status) { mon.status = null; mon.slp = 0; }
  }

  switchIn(side, idx) {
    const s = this.sides[side];
    const hadGas = this.rawAbility(side) === 'neutralizinggas';
    s.active = idx;
    s.vol = this.freshVol();
    this.sides[this.foe(side)].vol.attract = false; // infatuation ends when the Pokémon it loves leaves
    const mon = this.active(side);
    delete mon._fainted;
    if (hadGas && this.rawAbility(side) !== 'neutralizinggas') {
      this.msg('The effects of the neutralizing gas wore off!');
      this.onEntry(this.foe(side));
    }
    if (side === 'p') { this.participants.add(mon.uid); this.msg(`Go, ${monName(mon)}!`); }
    else this.msg(`${this.trainer ? this.trainer.title : 'The foe'} sent out ${monName(mon)}!`);
    this.push({ t: 'send', side, mon });
    this.onEntry(side);
    this.berryCheck(side);
  }

  tryRun() {
    if (this.kind !== 'wild') return false;
    if (this.ab('p') === 'runaway') return true;
    if (this.trapped('p')) return false;
    this.runAttempts++;
    const ps = this.speed('p'), es = this.speed('e');
    if (ps >= es) return true;
    return RNG.next() * 256 < (ps * 128) / es + 30 * this.runAttempts;
  }

  throwBall(itemId) {
    const item = ITEMS[itemId];
    this.bag[itemId]--;
    const target = this.active('e');
    this.msg(`You threw a ${item.name}!`);
    const caught = tryCatch(target, item.ball);
    this.push({ t: 'catch', caught, shakes: caught ? 3 : RNG.int(0, 2), ball: itemId });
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

  // ----- Berries -----
  canEatBerry(side) {
    const f = this.foe(side);
    return !(this.ab(f) === 'unnerve' && this.active(f).hp > 0);
  }
  eatBerry(side) {
    const mon = this.active(side);
    const name = ITEMS[mon.item].name;
    mon._eaten = mon.item;
    mon.item = null;
    this.sides[side].vol.unburden = true;
    return name;
  }
  // HP, status and pinch berries: eaten as soon as their condition is met.
  berryCheck(side) {
    const mon = this.active(side), it = ITEMS[mon.item], v = this.sides[side].vol;
    if (!it || it.kind !== 'berry' || mon.hp <= 0 || !this.canEatBerry(side)) return;
    if (it.heal || it.healFrac) {
      if (mon.hp > mon.stats.hp / 2) return;
      const name = this.eatBerry(side);
      this.heal(side, it.heal || mon.stats.hp * it.healFrac, `${this.label(side)} restored its health using its ${name}!`);
    } else if (it.cure) {
      const st = mon.status;
      const hit = (it.cure === 'any' && (st || v.confused)) || it.cure === st || (it.cure === 'conf' && v.confused);
      if (!hit) return;
      const name = this.eatBerry(side);
      if (it.cure === 'conf' || (it.cure === 'any' && v.confused)) { v.confused = 0; }
      if (it.cure !== 'conf' && st) { mon.status = null; mon.slp = 0; }
      this.msg(`${this.label(side)}'s ${name} cured its ${it.cure === 'conf' ? 'confusion' : 'status'}!`);
      this.push({ t: 'refresh' });
    } else if (it.pinch) {
      if (mon.hp > mon.stats.hp / (this.ab(side) === 'gluttony' ? 2 : 4) || v.stages[it.pinch] >= 6) return;
      const name = this.eatBerry(side);
      this.msg(`${this.label(side)} ate its ${name}!`);
      this.changeStats(side, { [it.pinch]: 1 });
    }
  }
  // A type-resist berry about to weaken a hit. Returns true if it was eaten.
  resistBerry(tSide, move, eff) {
    const mon = this.active(tSide), it = ITEMS[mon.item];
    if (!it || it.kind !== 'berry' || !it.resist || move.typeless || move.type !== it.resist) return false;
    if (it.resist !== 'Normal' && eff <= 1) return false;
    if (!this.canEatBerry(tSide)) return false;
    const name = this.eatBerry(tSide);
    this.msg(`The ${name} weakened the damage to ${this.lower(tSide)}!`);
    return true;
  }

  // ----- Moves -----
  fxInfo(move) { return { move: move.id, mtype: move.typeless ? 'Normal' : move.type, mcat: move.cat, big: !!(move.z || move.max) }; }
  targetsFoe(move) { return move.cat !== 'X' || !!move.status || !!move.confuse || !!(move.stat && move.stat.who === 'foe') || move.special === 'transform'; }
  accuracy(side, move, tSide = this.foe(side)) {
    if (move.max || (move.z && move.cat !== 'X') || !move.acc) return 0; // never misses (Z status moves keep their accuracy)
    if (this.ab(side) === 'noguard' || this.ab(tSide) === 'noguard') return 0;
    const w = this.weather(), ta = this.tab(tSide);
    let acc = move.acc;
    if ((move.id === 'thunder' || move.id === 'hurricane') && w === 'rain') return 0;
    if ((move.id === 'thunder' || move.id === 'hurricane') && w === 'sun') acc = 50;
    if (move.id === 'blizzard' && w === 'hail') return 0;
    if (move.cat === 'X' && ta === 'wonderskin' && acc > 50) acc = 50;
    const st = ta === 'unaware' ? 0 : this.sides[side].vol.stages.acc;
    acc *= st >= 0 ? (3 + st) / 3 : 3 / (3 - st);
    if (this.ab(side) === 'compoundeyes') acc *= 1.3;
    if (this.ab(side) === 'hustle' && move.cat === 'P') acc *= 0.8;
    if ((ta === 'sandveil' && w === 'sand') || (ta === 'snowcloak' && w === 'hail')) acc *= 0.8;
    if (ta === 'tangledfeet' && this.sides[tSide].vol.confused) acc *= 0.5;
    return acc;
  }
  // An ability that makes the target immune to this move, or null.
  abilityBlocks(tSide, move) {
    if (move.special === 'maxguard' || move.typeless) return null;
    const a = this.tab(tSide);
    if (move.type === 'Ground' && move.cat !== 'X' && a === 'levitate') return a;
    if (move.type === 'Fire' && a === 'flashfire') return a;
    if (move.type === 'Water' && (a === 'waterabsorb' || a === 'dryskin')) return a;
    if (move.type === 'Electric' && (a === 'voltabsorb' || a === 'lightningrod')) return a;
    if (move.sound && a === 'soundproof') return a;
    if (move.powder && a === 'overcoat') return a;
    return null;
  }
  absorb(tSide, a) {
    this.showAbility(tSide, a);
    const mon = this.active(tSide);
    if (a === 'flashfire') {
      this.sides[tSide].vol.flashFire = true;
      this.msg(`The power of ${this.lower(tSide)}'s Fire-type moves rose!`);
    } else if (a === 'lightningrod') {
      this.changeStats(tSide, { spa: 1 });
    } else if (a === 'waterabsorb' || a === 'dryskin' || a === 'voltabsorb') {
      if (mon.hp >= mon.stats.hp) this.msg(`${this.label(tSide)}'s HP is full!`);
      else this.heal(tSide, mon.stats.hp / 4, `${this.label(tSide)} restored HP.`);
    } else this.msg(`It doesn't affect ${this.lower(tSide)}...`);
  }

  // Status conditions that can't move this turn: sleep, freeze, flinch, confusion, love, paralysis.
  // Returns true if the Pokémon can't act.
  cantMove(side) {
    const mon = this.active(side), vol = this.sides[side].vol;
    if (mon.status === 'slp') {
      mon.slp -= this.ab(side) === 'earlybird' ? 2 : 1;
      if (mon.slp > 0) { this.msg(`${this.label(side)} is fast asleep.`); return true; }
      mon.status = null; mon.slp = 0;
      this.msg(`${this.label(side)} woke up!`);
      this.push({ t: 'refresh' });
    }
    if (mon.status === 'frz') {
      if (RNG.chance(20)) { mon.status = null; this.msg(`${this.label(side)} thawed out!`); this.push({ t: 'refresh' }); }
      else { this.msg(`${this.label(side)} is frozen solid!`); return true; }
    }
    if (vol.flinch && !mon._dmax) {
      this.msg(`${this.label(side)} flinched and couldn't move!`);
      if (this.ab(side) === 'steadfast') { this.showAbility(side); this.changeStats(side, { spe: 1 }); }
      return true;
    }
    if (vol.confused) {
      if (--vol.confused <= 0) { vol.confused = 0; this.msg(`${this.label(side)} snapped out of its confusion!`); }
      else {
        this.msg(`${this.label(side)} is confused!`);
        if (RNG.chance(33.3)) {
          const A = this.stat(side, 'atk'), D = this.stat(side, 'def');
          const dmg = Math.max(1, Math.floor((Math.floor(Math.floor((Math.floor((2 * mon.level) / 5 + 2) * 40 * A) / D) / 50) + 2) * (0.85 + RNG.next() * 0.15)));
          mon.hp = Math.max(0, mon.hp - dmg);
          this.msg('It hurt itself in its confusion!');
          this.push({ t: 'hit', side, eff: 1, crit: false, move: 'confusion', mtype: 'Normal', mcat: 'P', big: false });
          this.hpEvent(side);
          this.berryCheck(side);
          return true;
        }
      }
    }
    if (vol.attract) {
      this.msg(`${this.label(side)} is in love with ${this.lower(this.foe(side))}!`);
      if (RNG.chance(50)) { this.msg(`${this.label(side)} is immobilized by love!`); return true; }
    }
    if (mon.status === 'par' && RNG.chance(25)) { this.msg(`${this.label(side)} is paralyzed! It can't move!`); return true; }
    return false;
  }

  transform(side, tSide) {
    const mon = this.active(side), target = this.active(tSide), vol = this.sides[side].vol;
    const src = this.sides[tSide].vol.tf;
    vol.tf = {
      id: target.id,
      types: [...this.types(tSide)],
      stats: { ...(src ? src.stats : target.stats), hp: mon.stats.hp },
      moves: this.movesOf(tSide).map((m) => ({ id: m.id, pp: 5 })),
    };
    vol.stages = { ...this.sides[tSide].vol.stages };
    vol.ability = this.ab(tSide);
    this.msg(`${this.label(side)} transformed into ${monName(target)}!`);
    this.push({ t: 'send', side, mon, tfId: target.id });
  }

  useMove(side, idx, opts = {}) {
    const mon = this.active(side);
    const vol = this.sides[side].vol;
    const tSide = this.foe(side);
    const target = this.active(tSide);
    const tvol = this.sides[tSide].vol;

    if (this.cantMove(side)) return;

    let base;
    if (idx < 0) base = MOVES.struggle;
    else {
      const slot = this.movesOf(side)[idx];
      base = MOVES[slot.id];
      if (this.isDisabled(side, idx)) { this.msg(`${this.label(side)}'s ${base.name} is disabled!`); return; }
      slot.pp = Math.max(0, slot.pp - (this.ab(tSide) === 'pressure' && this.targetsFoe(base) ? 2 : 1));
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
    move = this.abilityMove(side, move);
    const lastResortFails = base.special === 'lastresort' && !move.z &&
      !this.movesOf(side).every((m) => m.id === base.id || vol.usedMoves.has(m.id));
    vol.usedMoves.add(base.id);
    if (side === 'p') {
      if (!this.seen.moves.has(mon.uid)) this.seen.moves.set(mon.uid, new Set());
      this.seen.moves.get(mon.uid).add(base.id);
    }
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
    if (this.targetsFoe(move) && tvol.protect) {
      if (!move.z || move.cat === 'X') { this.msg(`${this.label(tSide)} protected itself!`); return; }
      throughProtect = true; // Z-Moves break through for a quarter of the damage
    }

    if (move.special === 'transform') {
      if (move.zStatus) this.zStatusEffect(side, move.zStatus);
      this.transform(side, tSide);
      return;
    }

    // Abilities that absorb or ignore the move.
    if (this.targetsFoe(move)) {
      const blockedBy = this.abilityBlocks(tSide, move);
      if (blockedBy) { if (move.zStatus) this.zStatusEffect(side, move.zStatus); this.absorb(tSide, blockedBy); return; }
      if (move.powder && this.types(tSide).includes('Grass')) { this.msg(`It doesn't affect ${this.lower(tSide)}...`); return; }
    }

    // Accuracy.
    const acc = this.accuracy(side, move, tSide);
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

    const eff = this.effectiveness(side, tSide, move);
    if (eff === 0) { this.msg(`It doesn't affect ${this.lower(tSide)}...`); return; }

    // How many hits: multi-hit moves (Skill Link: always 5), Parental Bond (a second, weaker hit).
    let hits = 1, parental = false;
    if (!move.z && !move.max) {
      if (move.hits === 2) hits = 2;
      else if (move.hits === 5) hits = this.ab(side) === 'skilllink' ? 5 : RNG.weighted([2, 3, 4, 5], (n) => (n <= 3 ? 35 : 15));
      else if (this.ab(side) === 'parentalbond') { hits = 2; parental = true; }
    }
    const aA = this.ab(side);
    let dealtTotal = 0, landed = 0;
    for (let i = 0; i < hits; i++) {
      if (target.hp <= 0 || mon.hp <= 0) break;
      const hitMove = parental && i === 1 ? { ...move, parentalHit: true } : move;
      const resist = this.resistBerry(tSide, move, eff);
      const crit = !move.fixed && !['shellarmor', 'battlearmor'].includes(this.tab(tSide)) && RNG.chance(move.crit ? 12.5 : 6.25);
      let { dmg } = this.calcDamage(side, tSide, hitMove, { crit, resist });
      if (throughProtect) dmg = Math.max(1, Math.floor(dmg / 4));
      let endured = false;
      if (this.tab(tSide) === 'sturdy' && target.hp >= target.stats.hp && dmg >= target.hp) { dmg = target.hp - 1; endured = true; }
      const dealt = Math.min(target.hp, dmg);
      target.hp -= dealt;
      dealtTotal += dealt; landed++;
      if (throughProtect) this.msg(`${this.label(tSide)} couldn't fully protect itself and got hurt!`);
      this.push({ t: 'hit', side: tSide, eff, crit, ...this.fxInfo(move) });
      this.hpEvent(tSide);
      if (crit) this.msg('A critical hit!');
      if (endured) { this.showAbility(tSide, 'sturdy'); this.msg(`${this.label(tSide)} endured the hit!`); }
      this.afterHit(side, tSide, move, { crit, dealt, baseId: base.id });
    }
    if (hits > 1) this.msg(`The Pokémon was hit ${landed} time${landed === 1 ? '' : 's'}!`);
    if (eff > 1) this.msg("It's super effective!");
    else if (eff < 1) this.msg("It's not very effective...");

    // Aftermath and Moxie when the target faints.
    if (target.hp <= 0) {
      if (move.contact && this.ab(tSide) === 'aftermath' && mon.hp > 0 && this.ab(side) !== 'damp') {
        this.showAbility(tSide, 'aftermath');
        this.indirect(side, mon.stats.hp / 4, `${this.label(side)} was hurt!`);
      }
      if (aA === 'moxie' && mon.hp > 0) { this.showAbility(side); this.changeStats(side, { atk: 1 }); }
    }

    // Max Moves and Z-Moves have their own effects instead of the base move's.
    if (move.max) {
      const fx = move.maxFx;
      if (fx.foe && target.hp > 0) this.changeStats(tSide, fx.foe, { by: side });
      if (fx.self && mon.hp > 0) this.changeStats(side, fx.self);
      if (fx.weather) this.setWeather(fx.weather);
      if (fx.terrain) this.setTerrain(fx.terrain);
      return;
    }
    if (move.z) { if (move.zfx && move.zfx.terrain) this.setTerrain(move.zfx.terrain); return; }

    if (move.drain && dealtTotal > 0) {
      const h = Math.max(1, Math.floor(dealtTotal * move.drain));
      if (this.ab(tSide) === 'liquidooze') {
        this.showAbility(tSide, 'liquidooze');
        this.indirect(side, h, `${this.label(side)} sucked up the liquid ooze!`);
      } else if (mon.hp < mon.stats.hp) {
        this.heal(side, h, `${this.label(tSide)} had its energy drained!`);
      }
    }
    if (move.recoil && dealtTotal > 0 && mon.hp > 0) {
      const r = Math.max(1, Math.floor(dealtTotal * move.recoil));
      if (move.typeless) { // Struggle's recoil gets through Rock Head and Magic Guard
        mon.hp = Math.max(0, mon.hp - r);
        this.msg(`${this.label(side)} is damaged by recoil!`);
        this.hpEvent(side);
      } else if (aA !== 'rockhead') this.indirect(side, r, `${this.label(side)} is damaged by recoil!`);
    }
    if (target.hp > 0) this.applySecondaries(side, tSide, move);
    if (move.stat && move.stat.who === 'self' && mon.hp > 0) this.changeStats(side, move.stat.ch);
  }

  // Things that happen after each hit lands: contact abilities, abilities that react to being hit, berries.
  afterHit(side, tSide, move, { crit, dealt, baseId }) {
    const mon = this.active(side), target = this.active(tSide);
    const ta = this.ab(tSide), aA = this.ab(side);
    if (dealt > 0 && target.hp > 0) {
      if (crit && ta === 'angerpoint' && this.sides[tSide].vol.stages.atk < 6) {
        this.showAbility(tSide); this.sides[tSide].vol.stages.atk = 6;
        this.push({ t: 'stat', side: tSide, up: true });
        this.msg(`${this.label(tSide)} maxed its Attack!`);
      }
      if (ta === 'weakarmor' && move.cat === 'P') { this.showAbility(tSide); this.changeStats(tSide, { def: -1, spe: 2 }); }
      if (ta === 'justified' && move.type === 'Dark') { this.showAbility(tSide); this.changeStats(tSide, { atk: 1 }); }
      if (ta === 'rattled' && ['Bug', 'Ghost', 'Dark'].includes(move.type)) { this.showAbility(tSide); this.changeStats(tSide, { spe: 1 }); }
    }
    // Cursed Body can disable the move even if its holder faints.
    const svol = this.sides[side].vol;
    if (dealt > 0 && ta === 'cursedbody' && baseId !== 'struggle' && !move.z && !move.max && !mon._dmax && !svol.disabled && RNG.chance(30)) {
      this.showAbility(tSide);
      svol.disabled = { id: baseId, turns: 4 };
      this.msg(`${this.label(side)}'s ${MOVES[baseId].name} was disabled!`);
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
    }
    this.berryCheck(tSide);
  }
  // `owner`'s ability gives `victim` a status condition.
  contactStatus(owner, victim, s) {
    if (!this.canStatus(victim, s)) return;
    this.showAbility(owner);
    this.inflict(victim, s, false, owner);
  }

  // Added effects of a damaging move: status, confusion, flinching and stat drops.
  applySecondaries(side, tSide, move) {
    const target = this.active(tSide), tvol = this.sides[tSide].vol;
    if (this.ab(side) === 'sheerforce' && this.hasSecondary(move)) return;
    const dust = this.tab(tSide) === 'shielddust';
    const sg = this.ab(side) === 'serenegrace' ? 2 : 1;
    if (!dust && move.status && RNG.chance(move.status.chance * sg)) this.inflict(tSide, move.status.s, false, side);
    if (!dust && move.confuse && RNG.chance(move.confuse * sg)) this.confuse(tSide, false);
    let flinch = move.flinch || 0;
    if (!flinch && this.ab(side) === 'stench') flinch = 10;
    if (!dust && flinch && !tvol.moved && !target._dmax && this.tab(tSide) !== 'innerfocus' && RNG.chance(flinch * sg)) tvol.flinch = true;
    if (!dust && move.stat && move.stat.who === 'foe' && RNG.chance(move.stat.chance * sg)) this.changeStats(tSide, move.stat.ch, { by: side });
  }

  zStatusEffect(side, fx) {
    if (!fx) return;
    const mon = this.active(side), st = this.sides[side].vol.stages;
    if (fx.stat) this.changeStats(side, fx.stat, { suffix: ' using its Z-Power' });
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
      this.inflict(tSide, move.status.s, true, side);
    }
    if (move.confuse) this.confuse(tSide, true);
    if (move.stat) this.changeStats(move.stat.who === 'self' ? side : tSide, move.stat.ch, { by: move.stat.who === 'self' ? null : side });
  }

  // Why `side` can't get status `s` right now: 'type', 'ability', 'terrain', 'has' — or null if it can.
  statusBlock(side, s) {
    const mon = this.active(side), types = this.types(side), a = this.tab(side);
    if (mon.status) return 'has';
    if ((s === 'brn' && types.includes('Fire')) || (s === 'psn' && (types.includes('Poison') || types.includes('Steel'))) ||
      (s === 'par' && types.includes('Electric')) || (s === 'frz' && (types.includes('Ice') || this.weather() === 'sun'))) return 'type';
    if ((s === 'par' && a === 'limber') || (s === 'slp' && (a === 'insomnia' || a === 'vitalspirit')) || (s === 'psn' && a === 'immunity') ||
      (s === 'brn' && a === 'waterveil') || (a === 'leafguard' && this.weather() === 'sun')) return 'ability';
    if (this.grounded(side) && (this.field.terrain === 'misty' || (s === 'slp' && this.field.terrain === 'electric'))) return 'terrain';
    return null;
  }
  canStatus(side, s) { return !this.statusBlock(side, s); }

  // by: the side that caused it (Synchronize passes burns, poison and paralysis back).
  inflict(side, s, announceFail, by = null) {
    const mon = this.active(side);
    const why = this.statusBlock(side, s);
    if (why) {
      if (!announceFail) return;
      if (why === 'terrain') this.msg(`${this.label(side)} surrounds itself with ${this.field.terrain === 'misty' ? 'a protective mist' : 'electrified terrain'}!`);
      else if (why === 'ability') { this.showAbility(side, this.tab(side)); this.msg(`It doesn't affect ${this.lower(side)}...`); }
      else this.msg('But it failed!');
      return;
    }
    mon.status = s;
    this.push({ t: 'statusfx', side, s });
    if (s === 'slp') mon.slp = RNG.int(1, 3) + 1;
    const text = { brn: 'was burned', psn: 'was poisoned', par: 'is paralyzed! It may be unable to move', slp: 'fell asleep', frz: 'was frozen solid' }[s];
    this.msg(`${this.label(side)} ${text}!`);
    this.push({ t: 'refresh' });
    if (by && by !== side && this.ab(side) === 'synchronize' && ['brn', 'psn', 'par'].includes(s) && this.canStatus(by, s)) {
      this.showAbility(side);
      this.inflict(by, s, false, null);
    }
    this.berryCheck(side);
  }

  confuse(side, announceFail) {
    const vol = this.sides[side].vol;
    if (vol.confused) { if (announceFail) this.msg(`${this.label(side)} is already confused!`); return; }
    if (this.tab(side) === 'owntempo') { if (announceFail) { this.showAbility(side); this.msg(`${this.label(side)} doesn't become confused!`); } return; }
    if (this.grounded(side) && this.field.terrain === 'misty') { if (announceFail) this.msg(`${this.label(side)} surrounds itself with a protective mist!`); return; }
    vol.confused = RNG.int(2, 5);
    this.msg(`${this.label(side)} became confused!`);
    this.berryCheck(side);
  }

  // `side` falls in love with `by` (Cute Charm). Needs opposite genders.
  attract(side, by, fromAbility) {
    const a = this.active(side), b = this.active(by), vol = this.sides[side].vol;
    if (vol.attract || !a.gender || !b.gender || a.gender === b.gender) return;
    if (this.ab(side) === 'oblivious') return;
    if (fromAbility) this.showAbility(by);
    vol.attract = true;
    this.msg(`${this.label(side)} fell in love!`);
  }

  // opts: { by: side that caused it (for Clear Body, Defiant...), suffix } (a string is taken as the suffix).
  changeStats(side, changes, opts = {}) {
    if (typeof opts === 'string') opts = { suffix: opts };
    const suffix = opts.suffix || '';
    const fromFoe = !!opts.by && opts.by !== side;
    const st = this.sides[side].vol.stages;
    const a = fromFoe ? this.tab(side) : null;
    let lowered = false, blockedAll = false;
    for (const [k, d] of Object.entries(changes)) {
      if (d < 0 && fromFoe) {
        if (a === 'clearbody') { if (!blockedAll) { this.showAbility(side, a); this.msg(`${this.label(side)}'s stats were not lowered!`); } blockedAll = true; continue; }
        if ((a === 'hypercutter' && k === 'atk') || (a === 'bigpecks' && k === 'def') || ((a === 'keeneye' || a === 'illuminate') && k === 'acc')) {
          this.showAbility(side, a); this.msg(`${this.label(side)}'s ${STAT_NAMES[k]} was not lowered!`); continue;
        }
      }
      const before = st[k];
      st[k] = Math.max(-6, Math.min(6, st[k] + d));
      const name = STAT_NAMES[k];
      if (st[k] !== before) this.push({ t: 'stat', side, up: d > 0 });
      if (st[k] < before) lowered = true;
      if (st[k] === before) this.msg(`${this.label(side)}'s ${name} won't go any ${d > 0 ? 'higher' : 'lower'}!`);
      else if (d >= 3) this.msg(`${this.label(side)}'s ${name} rose drastically${suffix}!`);
      else if (d >= 2) this.msg(`${this.label(side)}'s ${name} sharply rose${suffix}!`);
      else if (d > 0) this.msg(`${this.label(side)}'s ${name} rose${suffix}!`);
      else if (d <= -2) this.msg(`${this.label(side)}'s ${name} harshly fell!`);
      else this.msg(`${this.label(side)}'s ${name} fell!`);
    }
    if (lowered && fromFoe && this.active(side).hp > 0) {
      const own = this.ab(side);
      if (own === 'defiant') { this.showAbility(side); this.changeStats(side, { atk: 2 }); }
      if (own === 'competitive') { this.showAbility(side); this.changeStats(side, { spa: 2 }); }
    }
  }

  // ----- Enemy AI -----
  // ----- Trainer AI -----
  // Wild Pokémon pick a random move. Trainers judge the situation each turn from what they can
  // see: your Pokémon's species, types, level, HP bar and stat changes, plus the moves and ability
  // it has shown this battle. Moves it hasn't used yet are guessed from its types.

  // Runs fn with your active Pokémon replaced by the trainer's estimate of it: average IVs, no
  // held item, and its ability hidden until it has shown. eIdx puts that trainer Pokémon in.
  foeView(fn) {
    const sp = this.sides.p, real = this.active('p');
    const saved = { party: sp.party, vol: sp.vol };
    const ivs = {};
    for (const k of STAT_KEYS) ivs[k] = 15;
    const est = { ...real, ivs, item: null };
    est.stats = calcStats(est);
    est.hp = real.hp <= 0 ? 0 : Math.max(1, Math.round((real.hp / real.stats.hp) * est.stats.hp));
    sp.party = sp.party.slice();
    sp.party[sp.active] = est;
    if (!this.seen.abilities.has(real.uid)) sp.vol = { ...sp.vol, ability: 'unknown' };
    try { return fn(); } finally { sp.party = saved.party; sp.vol = saved.vol; }
  }
  // Runs fn as if the trainer's Pokémon at idx were out (fresh, with no stat changes).
  withEnemy(idx, fn) {
    const se = this.sides.e;
    if (idx === se.active) return fn();
    const saved = { active: se.active, vol: se.vol };
    se.active = idx; se.vol = this.freshVol();
    try { return fn(); } finally { se.active = saved.active; se.vol = saved.vol; }
  }
  // Damage of one use of a move, and its hit chance (0-1).
  aiHit(atk, def, mv) {
    if (mv.cat === 'X' || (this.targetsFoe(mv) && this.abilityBlocks(def, mv))) return { dmg: 0, acc: 1 };
    let { dmg } = this.calcDamage(atk, def, mv, { roll: 0.92 });
    if (mv.hits === 5) dmg *= this.ab(atk) === 'skilllink' ? 5 : 3;
    else if (mv.hits === 2) dmg *= 2;
    const acc = this.accuracy(atk, mv, def);
    return { dmg, acc: (acc || 100) / 100 };
  }
  // The moves the trainer expects from your Pokémon: those it has used, plus a guessed attack
  // of each of its types (its stronger attacking stat, power growing with level).
  foeMoves() {
    const mon = this.active('p'), v = this.sides.p.vol;
    const ids = v.tf ? v.tf.moves.map((m) => m.id) : [...(this.seen.moves.get(mon.uid) || [])];
    const list = ids.map((id) => MOVES[id]);
    const base = mon._mega ? MEGA_FORMS[mon._mega].base : POKEMON[mon.id].base;
    const pow = Math.max(50, Math.min(90, 40 + mon.level));
    for (const type of this.types('p')) {
      list.push({ id: 'guess', name: type, type, cat: base.atk >= base.spa ? 'P' : 'S', pow, acc: 100, prio: 0 });
    }
    return mon._dmax ? list.map((m) => (m.id === 'guess' ? { ...m, pow: 120, max: true } : this.maxMove(m))) : list;
  }
  // The hardest hit your Pokémon is expected to land on the trainer's active Pokémon.
  foeThreat() {
    let best = { dmg: 0, mv: null };
    for (const mv of this.foeMoves()) {
      const { dmg, acc } = this.aiHit('p', 'e', mv);
      if (dmg * acc > best.dmg) best = { dmg: dmg * acc, mv };
    }
    return best;
  }
  // Does the trainer's move go before your expected move? Ties count as no.
  movesFirst(mv, foeMv) {
    const a = mv.prio || 0, b = (foeMv && foeMv.prio) || 0;
    return a !== b ? a > b : this.speed('e') > this.speed('p');
  }
  // How good a move is right now. threat: foeThreat() for the trainer's active Pokémon.
  scoreMove(raw, threat) {
    const me = this.active('e'), foe = this.active('p');
    const mv = this.abilityMove('e', raw);
    if (this.targetsFoe(mv) && this.abilityBlocks('p', mv)) return 0;
    const first = this.movesFirst(mv, threat.mv);
    const doomed = threat.dmg >= me.hp; // your next hit knocks it out
    if (doomed && !first) return 0.01; // it would faint before this move happens
    if (mv.cat === 'X') {
      if (mv.special === 'maxguard') return 0.05;
      if (mv.special === 'transform') return 1;
      if (mv.special === 'splash') return 0.01;
      if (doomed) return 0.005; // no time for status or set-up moves
      let score = 0;
      if (mv.status && this.canStatus('p', mv.status.s) && foe.hp > foe.stats.hp * 0.4) score = 0.3;
      if (mv.confuse && !this.sides.p.vol.confused && this.ab('p') !== 'owntempo' && foe.hp > foe.stats.hp * 0.4) score = Math.max(score, 0.25);
      // A boost only pays off if the Pokémon will live long enough to use it.
      if (mv.stat && mv.stat.who === 'self' && threat.dmg * 2 < me.hp) {
        const k = Object.keys(mv.stat.ch)[0];
        if (this.sides.e.vol.stages[k] < 2) score = 0.25;
      }
      if (mv.stat && mv.stat.who === 'foe' && this.sides.p.vol.stages[Object.keys(mv.stat.ch)[0]] > -2) score = Math.max(score, 0.1);
      if (mv.zfx && mv.zfx.stat) score = 0.6;
      return score;
    }
    const { dmg, acc } = this.aiHit('e', 'p', mv);
    let score = (Math.min(dmg, foe.hp) / foe.hp) * acc;
    if (dmg >= foe.hp) score += first ? 1.5 : 0.5; // a knockout before you can hit back is best
    return score;
  }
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
    let v = off - taken + (this.speed('e') > this.speed('p') ? 0.15 : 0) + (koFirst && !entering ? 0.5 : 0);
    if (entering) v -= taken * 0.5;
    return v;
  }
  // When a trainer's Pokémon faints: send out the teammate that does best against yours.
  pickSendOut() {
    const party = this.sides.e.party;
    const alive = party.map((m, i) => i).filter((i) => party[i].hp > 0);
    if (alive.length <= 1 || this.kind !== 'trainer' || this.active('p').hp <= 0) return alive.length ? alive[0] : -1;
    this.moldBreaking = null;
    return this.foeView(() => {
      let best = alive[0], bestV = -Infinity;
      for (const i of alive) {
        const v = this.withEnemy(i, () => this.matchup(false));
        if (v > bestV) { bestV = v; best = i; }
      }
      return best;
    });
  }
  // Heal now? Only when HP is low, the item makes a real difference, and the Pokémon would
  // survive your next hit afterwards.
  wantsHeal(threat) {
    const me = this.active('e'), item = TRAINER_HEALS[this.trainerItem];
    if (!item || me.hp <= 0 || me.hp > me.stats.hp / 3) return false;
    const gain = Math.min(me.stats.hp - me.hp, item.heal);
    if (gain < me.stats.hp * 0.2 && !(item.cure && me.status)) return false;
    return me.hp + gain > threat.dmg;
  }
  enemyItem() {
    const item = TRAINER_HEALS[this.trainerItem], mon = this.active('e');
    this.trainerItem = null;
    this.msg(`${this.trainer ? this.trainer.title : 'The foe'} used a ${item.name}!`);
    const before = mon.hp;
    mon.hp = Math.min(mon.stats.hp, mon.hp + item.heal);
    if (mon.hp > before) { this.hpEvent('e'); this.msg(`${this.label('e')} recovered ${mon.hp - before} HP!`); }
    if (item.cure && (mon.status || this.sides.e.vol.confused)) {
      mon.status = null; mon.slp = 0; this.sides.e.vol.confused = 0;
      this.msg(`${this.label('e')} is cured of its status!`);
    }
    this.push({ t: 'refresh' });
  }
  enemySwitch(idx) {
    this.msg(`${this.trainer ? this.trainer.title : 'The foe'} withdrew ${monName(this.active('e'))}!`);
    this.switchOut('e');
    this.push({ t: 'recall', side: 'e' });
    this.switchIn('e', idx);
  }

  // The trainer's action this turn: a move ({ idx, gimmick }), { type: 'switch', idx } or
  // { type: 'item' }. In order: a knockout it can land first, a healing item, a better teammate,
  // then the best move.
  chooseEnemyAction() {
    const moves = this.movesOf('e');
    const usable = this.usableMoves('e');
    if (this.kind === 'wild') return usable.length ? { idx: RNG.pick(usable) } : { idx: -1 };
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
          let pick = -1, pickV = now + 0.1; // switch whenever a teammate does better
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
  }
}
