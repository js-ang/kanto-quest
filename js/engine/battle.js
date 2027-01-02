// Turn-based battle engine. The UI calls battle.start() once, then battle.turn(action), and plays back the returned events.
// This file has the core rules (state, stats, damage, the turn order, switching, status). battle-moves.js adds how
// each move works, battle-ai.js how trainers choose, and battle-double.js what only happens two against two.
//
// Spots: every Pokémon that's out has one, 'p' (yours) and 'e' (the foe's), and in double battles also 'p2' and 'e2'. The two
// spots of a team share its party and the effects on its whole side (cond), and each has its own Pokémon and the effects on it
// (vol). Rules that ask "yours or the foe's?" go through team(spot), never through spot === 'p'. `side` in this code is a spot.
//
// Event shapes:
//   { t: 'msg', text }            a line for the text box
// A whole turn is worked out before the UI plays it, so events carry the HP and max HP of that moment: `hp` and
// `max` on hp, send and dmax events, and { p, e } pairs of both on refresh.
//   { t: 'hp', side }             animate a side's HP bar to this value
//   { t: 'send', side, mon }      a new Pokémon comes out (guise: who it looks like with Illusion, see disguise)
//   { t: 'faint', side }          the active Pokémon faints
//   { t: 'attack', side, move, scene, name, mtype, mcat, big, weather, result } / { t: 'hit', side, eff, crit, move, mtype, big, sub }
//                                 animation cues. result: 'hit', 'miss', 'blocked', 'none' (no effect) or 'fail'
//   { t: 'chargeup', side, move } the first turn of a two-turn move
//   { t: 'stages', p, e }          the stat stages of both sides, whenever they changed (before the event that shows it)
//   { t: 'stat', side, up } / { t: 'statusfx', side, s } / { t: 'recall', side }   (trainers can recall too)
//   { t: 'mega', side, form, primal } / { t: 'dmax', side, on } / { t: 'tera', side, type } / { t: 'zpower', side }
//   { t: 'field', weather, terrain } / { t: 'protect', side, kind }
//   { t: 'form', side, look }     a Pokémon takes on another look (Castform in the weather)
//   { t: 'hide', side, on }       the Pokémon vanishes (Fly, Dig, Dive, Phantom Force) or comes back
//   { t: 'sub', side, on }        a substitute appears or fades
//   { t: 'ability', side, who, name }   an ability activates (the UI shows a banner)
//   { t: 'refresh' }              re-read level/status/xp from the live Pokémon. confused: who is
// Double battles: `side` can be any spot, stages and refresh have all four, attack has `target` (a list of spots) and
// `results` (what became of each), and { t: 'swap', side, with } is Ally Switch.
// Actions: {type:'move', idx, gimmick} (idx -1 = Struggle; gimmick 'mega'|'z'|'dmax'|'tera'), {type:'switch', idx},
//          {type:'item', item, target}, {type:'ball', item}, {type:'run'}, {type:'forfeit'} (trainer battles: counts as a loss)
// Double battles take one for each of your Pokémon that can fight, { p: action, p2: action }, or {type:'run'} / {type:'forfeit'}
// for both. A move also has `target`, a spot; without one it goes for the foe across.
// States: 'choose' (pick an action), 'forceSwitch' (your Pokémon fainted: pick a replacement), 'pivot' (U-turn,
// Volt Switch, Baton Pass...: pick who comes in, then the turn carries on), 'offer' (easy mode: the trainer's Pokémon
// fainted, and you may switch before the next one comes: {type:'switch', idx} or {type:'stay'}), 'over'.
// In 'forceSwitch' and 'pivot', `choosing` is the spot you pick someone for.
// When forcedAction('p') returns an action (recharging, a two-turn move, Outrage...), the UI sends that instead.
//
// Gimmicks: each side may use one gimmick once per battle. `keys` says which ones the player has unlocked;
// a trainer's `gimmick` ({ type, slot, item?, tera?, gmax? }) is used only if the player has unlocked that gimmick too.
//
// Abilities: ab(side) is a side's working ability (null while the foe's Neutralizing Gas is out, or after Gastro Acid).
// tab(side) is the same, except during the other side's move when that side has Mold Breaker, which ignores
// defensive abilities.

const SPOT_TEAM = { p: 'p', p2: 'p', e: 'e', e2: 'e' };
const SPOT_PARTNER = { p: 'p2', p2: 'p', e: 'e2', e2: 'e' };
const SPOT_ACROSS = { p: 'e', e: 'p', p2: 'e2', e2: 'p2' };
const SPOT_OTHERS = { p: ['e'], e: ['p'] };
const SPOT_OTHERS_DOUBLE = { p: ['e', 'e2', 'p2'], p2: ['e2', 'e', 'p'], e: ['p', 'p2', 'e2'], e2: ['p2', 'p', 'e'] }; // foes first, the one across before the other
// Stands in for the Pokémon of an empty spot: in a double battle, when a team has only one left.
const NOBODY = { uid: 0, id: 0, level: 1, hp: 0, stats: { hp: 1, atk: 1, def: 1, spa: 1, spd: 1, spe: 1 }, ivs: {}, moves: [], status: null, slp: 0, item: null, gender: null, _tera: '???', _fainted: true };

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

// Critical-hit chance by stage (Gen 7+): stage 0 = 1/24. Slash-type moves add 1, Focus Energy 2.
const CRIT_CHANCE = [1 / 24, 1 / 8, 1 / 2, 1];
// Moves that still hit a Pokémon in the middle of Fly, Dig or Dive, and the ones that do double damage then.
const HITS_INVULN = { fly: ['gust', 'twister', 'thunder', 'hurricane', 'smackdown'], dig: ['earthquake', 'fissure'], dive: ['surf', 'whirlpool'], phantom: [] };
const DOUBLE_VS_INVULN = { fly: ['gust', 'twister'], dig: ['earthquake'], dive: ['surf', 'whirlpool'] };
// Moves that never miss and do double damage against a Pokémon that used Minimize.
const MINIMIZE_MOVES = new Set(['stomp', 'bodyslam', 'dragonrush', 'heatcrash', 'heavyslam']);
// Weight-based moves (they fail against a Dynamaxed Pokémon).
// Hidden Power's type by the last bits of the user's IVs.
const HIDDEN_TYPES = ['Fighting', 'Flying', 'Poison', 'Ground', 'Rock', 'Bug', 'Ghost', 'Steel', 'Fire', 'Water', 'Grass', 'Electric', 'Psychic', 'Ice', 'Dragon', 'Dark'];
const hiddenPowerType = (ivs) => HIDDEN_TYPES[Math.floor((['hp', 'atk', 'def', 'spe', 'spa', 'spd'].reduce((n, k, i) => n + (ivs[k] % 2) * 2 ** i, 0) * 15) / 63)];
const WEIGHT_MOVES = new Set(['lowkick', 'grassknot', 'heatcrash', 'heavyslam']);
const SCREEN_BREAKERS = new Set(['brickbreak', 'psychicfangs', 'ragingbull']);
// Moves that find their type themselves, so Pixilate, Normalize and the like leave them alone.
const OWN_TYPE = new Set(['hiddenpower', 'weatherball', 'judgment', 'naturalgift', 'technoblast']);
// Natural Gift's type and power with each Berry.
const NATURAL_GIFTS = {
  oranberry: ['Poison', 80], sitrusberry: ['Psychic', 80], cheriberry: ['Fire', 80], chestoberry: ['Water', 80], pechaberry: ['Electric', 80],
  rawstberry: ['Grass', 80], aspearberry: ['Ice', 80], persimberry: ['Ground', 80], lumberry: ['Flying', 80], liechiberry: ['Grass', 100],
  ganlonberry: ['Ice', 100], salacberry: ['Fighting', 100], petayaberry: ['Poison', 100], apicotberry: ['Ground', 100], occaberry: ['Fire', 80],
  passhoberry: ['Water', 80], wacanberry: ['Electric', 80], rindoberry: ['Grass', 80], yacheberry: ['Ice', 80], chopleberry: ['Fighting', 80],
  kebiaberry: ['Poison', 80], shucaberry: ['Ground', 80], cobaberry: ['Flying', 80], payapaberry: ['Psychic', 80], tangaberry: ['Bug', 80],
  chartiberry: ['Rock', 80], kasibberry: ['Ghost', 80], habanberry: ['Dragon', 80], colburberry: ['Dark', 80], babiriberry: ['Steel', 80],
  chilanberry: ['Normal', 80], roseliberry: ['Fairy', 80], pomegberry: ['Ice', 90], kelpsyberry: ['Fighting', 90], qualotberry: ['Poison', 90],
  hondewberry: ['Ground', 90], grepaberry: ['Flying', 90], tamatoberry: ['Psychic', 90],
};
const STALL_MOVES = new Set(['protect', 'detect', 'endure', 'spikyshield', 'quickguard', 'wideguard', 'maxguard']);
// What Baton Pass hands over to the Pokémon coming in.
const BATON_KEYS = ['stages', 'confused', 'focusEnergy', 'sub', 'leechSeed', 'curse', 'ingrain', 'aquaRing', 'magnetRise',
  'perish', 'blocked', 'gastroAcid', 'healBlock', 'lockOn', 'lockAt', 'powerTrick'];
const STATUS_NAME = { brn: 'burn', psn: 'poison', tox: 'poison', par: 'paralysis', slp: 'sleep', frz: 'freeze' };
// Why a move can't be picked right now (Battle.moveBlock), as the move menu shows it.
const BLOCK_TEXT = { pp: 'No PP left', disabled: 'Disabled', taunt: 'Taunted', encore: 'Encore', imprison: 'Imprisoned',
  gravity: 'Gravity', healblock: 'Heal Block', throatchop: 'Throat Chop', belch: 'Eat a Berry first',
  choice: 'Locked by its item', vest: 'Not with Assault Vest', torment: 'Tormented' };

class Battle {
  // xp: { mult, share, cap }: an XP multiplier (Fast XP, Training Grounds), the Exp. Share
  // (benched Pokémon get full XP) and the level cap, or none: no XP and EVs at all (Battle Tower). easy: easy mode, see state 'offer'.
  // double: two against two. Both teams need two Pokémon that can fight, otherwise it's a single battle.
  // rules: null, or 'palace' or 'arena' for the Battle Tent's own rules (tent.js).
  constructor({ kind, playerParty, enemyParty, trainer, bag, keys, xp, easy, catching, double, rules }) {
    this.rules = rules || null;
    this.catching = catching || {}; // { badges, caught }: for how easy wild Pokémon are to catch
    this.kind = kind; // 'wild' | 'trainer'
    this.easy = !!easy && kind === 'trainer';
    this.nextFoe = -1; // who the trainer sends next, picked before you may switch
    this.xp = { mult: 1, share: false, cap: 100, ...xp };
    this.capNoted = new Set(); // Pokémon already told they're at the level cap
    this.trainer = trainer || null;
    this.bag = bag;
    this.keys = keys || {};
    this.sides = {
      p: { party: playerParty, active: playerParty.findIndex((m) => m.hp > 0), vol: this.freshVol(), cond: this.freshCond() },
      e: { party: enemyParty, active: 0, vol: this.freshVol(), cond: this.freshCond() },
    };
    const fit = (party) => party.map((m, i) => i).filter((i) => party[i].hp > 0);
    this.double = !!double && fit(playerParty).length > 1 && fit(enemyParty).length > 1;
    this.spots = this.double ? ['p', 'e', 'p2', 'e2'] : ['p', 'e'];
    this.choosing = 'p';
    if (this.double) {
      this.sides.e.active = fit(enemyParty)[0];
      for (const [spot, team, party] of [['p2', 'p', playerParty], ['e2', 'e', enemyParty]]) {
        this.sides[spot] = { party, active: fit(party)[1], vol: this.freshVol(), cond: this.sides[team].cond, spot: this.freshSpot() };
      }
    }
    for (const s of this.spots) this.disguise(s);
    this.used = { p: false, e: false }; // gimmick used this battle
    // gravity / trickroom / wonderroom / magicroom / watersport: turns left. primal: the ability that keeps up a weather that can't be replaced
    // ('desolateland': weather 'sun', 'primordialsea': 'rain', 'deltastream': 'wind'). echo: Echoed Voice's chain. lastMove: for Copycat. fusion: the last move that worked and its turn, for Fusion Flare and Fusion Bolt.
    this.field = { weather: null, weatherTurns: 0, terrain: null, terrainTurns: 0, gravity: 0, trickroom: 0, wonderroom: 0, magicroom: 0, watersport: 0, primal: null,
      echo: { turn: -9, n: 0 }, turn: 0, lastMove: null, fusion: null };
    this.state = 'choose'; // 'choose' | 'forceSwitch' | 'pivot' | 'offer' | 'over'
    this.result = null; // 'win' | 'lose' | 'run' | 'caught'
    this.runAttempts = 0;
    this.pendingLearn = []; // [{ mon, move }]
    this.participants = new Set(this.teamSpots('p').map((s) => this.active(s).uid));
    this.moldBreaking = null; // the side whose Mold Breaker move is being used
    this.events = [];
    this.stagesTold = null; // the stat stages the UI knows
    this.queue = []; // moves still to happen this turn
    this.pivot = null; // { pass } while the player picks who comes in after U-turn / Baton Pass
    this.pendingEnemy = false; // the trainer sends its next Pokémon after yours
    this.goldRushes = 0; // how often G-Max Gold Rush was used: it pays more each time
    this.payDay = 0; // money from Pay Day, picked up after the battle
    this.ateBerry = new Set(); // Pokémon that ate a Berry this battle (Belch)
    // Held items come back after the battle (Knock Off, Trick, Thief) unless they were used up.
    this.startItems = new Map(playerParty.map((m) => [m.uid, m.item]));
    this.consumed = new Set();
    this.kept = new Set(); // items your Pokémon stole from wild Pokémon stay
    this.lastActor = null;
    // What the trainer AI has seen of your Pokémon this battle: moves used, abilities and held items shown, and who was out.
    this.seen = { moves: new Map(), abilities: new Set(), items: new Map(), stats: new Map(), out: new Set(this.participants) };
    this.foeShown = new Set(); // what you have seen of the foe's abilities this battle: 'uid:ability'
    this.trainerItem = (trainer && trainer.item) || null;
    this.aiSwitched = false; // the trainer switched last turn (it won't switch twice in a row)
    if (this.rules === 'arena') this.arenaStart();
  }

  // Effects on the active Pokémon that end when it leaves the field.
  freshVol() {
    return {
      stages: { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0 }, flinch: false, tf: null, moved: false,
      protect: null, protectChain: 0, usedMoves: new Set(),
      confused: 0, attract: false, disabled: null, flashFire: false, ability: null, unburden: false,
      types: null, roost: false, charging: null, invuln: null, recharge: false, lock: null, encore: null, taunt: 0,
      yawn: 0, leechSeed: false, curse: false, bound: null, blocked: false, ingrain: false, aquaRing: false,
      magnetRise: 0, smackDown: false, focusEnergy: false, critUp: 0, lockOn: 0, minimize: false, defenseCurl: false,
      stockpile: null, charge: false, destinyBond: false, perish: 0, sub: 0, healBlock: 0, throatChop: 0,
      rage: false, furyCutter: 0, lastMove: null, lastUsed: null, lastFailed: false, prevMove: null, prevFailed: false,
      hurt: null, hurtThisTurn: false, statsRose: false, statsLowered: false, moveActions: 0, gastroAcid: false,
      imprison: false, endure: false, moves: null, toxCount: 0, focusing: false, choice: null,
      torment: false, raw: null, powerTrick: false, lighter: 0, lockAt: null, helped: 0, redirect: null, cheer: 0, swapChain: 0, truant: false, slowStart: 0, magicCoat: false, grudge: false, protean: false, bide: null, guise: null, since: this.field ? this.field.turn : 0,
    };
  }
  // Effects on a whole side: screens, hazards, Tailwind...
  freshCond() {
    return { reflect: 0, lightscreen: 0, auroraveil: 0, lash: null, safeguard: 0, mist: 0, tailwind: 0, spikes: 0, toxicspikes: 0, stealthrock: false, stickyweb: false, wish: null,
      quickguard: false, wideguard: false, craftyshield: false, healingwish: false, lunardance: false, zheal: false, future: null, faintedTurn: -9 };
  }
  // Effects that wait for whoever is in a spot. For the first spot of a team they are in its cond.
  freshSpot() { return { wish: null, healingwish: false, lunardance: false, zheal: false, future: null }; }
  spotCond(side) { const s = this.sides[side]; return s.spot || s.cond; }
  active(side) { const s = this.sides[side]; return s.active < 0 ? NOBODY : s.party[s.active]; }
  // ----- Spots -----
  team(side) { return SPOT_TEAM[side]; }
  teamSpots(team) { return this.double ? [team, SPOT_PARTNER[team]] : [team]; }
  up(side) { return this.active(side).hp > 0; }
  // The partner's spot, or null in single battles.
  ally(side) { return this.double ? SPOT_PARTNER[side] : null; }
  others(side) { return (this.double ? SPOT_OTHERS_DOUBLE : SPOT_OTHERS)[side]; }
  // The foes' spots, the one across first.
  foes(side) { const f = SPOT_ACROSS[side]; return this.double ? [f, SPOT_PARTNER[f]] : [f]; }
  // The foe across, or the other one if that one is down.
  foe(side) {
    const f = SPOT_ACROSS[side];
    return this.double && !this.up(f) && this.up(SPOT_PARTNER[f]) ? SPOT_PARTNER[f] : f;
  }
  each(fn) { return Object.fromEntries(this.spots.map((s) => [s, fn(s)])); }
  push(e) {
    if (e.t === 'hp' || e.t === 'send' || e.t === 'dmax') { const m = this.active(e.side); e.hp = m.hp; e.max = m.stats.hp; }
    if (e.t === 'send') e.confused = !!this.sides[e.side].vol.confused; // Baton Pass hands it on
    if (e.t === 'refresh') { e.confused = this.each((s) => !!this.sides[s].vol.confused); e.hp = this.each((s) => this.active(s).hp); e.max = this.each((s) => this.active(s).stats.hp); }
    const now = this.spots.map((s) => Object.values(this.sides[s].vol.stages).join()).join('/');
    if (now !== (this.stagesTold || this.spots.map(() => '0,0,0,0,0,0,0').join('/'))) this.events.push({ t: 'stages', ...this.each((s) => ({ ...this.sides[s].vol.stages })) });
    this.stagesTold = now;
    this.events.push(e);
  }
  msg(text) { this.push({ t: 'msg', text }); }
  label(side) {
    const name = this.shownName(side);
    if (this.team(side) === 'p') return name;
    return this.kind === 'wild' || this.active(side)._raid ? T`The wild ${name}` : T`The foe's ${name}`;
  }
  // The name everyone sees: a Pokémon with Illusion goes by the one it looks like.
  shownName(side) { const g = this.sides[side].vol.guise; return g ? POKEMON[g.id].name : monName(this.active(side)); }
  lower(side) { return this.label(side).replace(/^The/, 'the'); }
  sideName(side) { return this.team(side) === 'p' ? T('your team') : T('the opposing team'); }
  SideName(side) { return this.team(side) === 'p' ? T('Your team') : T('The opposing team'); }
  hpEvent(side) { this.push({ t: 'hp', side }); }
  fieldEvent() { this.push({ t: 'field', weather: this.field.primal || this.field.weather, terrain: this.field.terrain }); }
  fail() { this.msg(T('But it failed!')); }
  benched(side) {
    if (this.rules === 'arena' && this.up(side)) return []; // nobody leaves before it's out
    const s = this.sides[side], other = this.double ? this.sides[SPOT_PARTNER[side]].active : -1;
    return s.party.map((m, i) => i).filter((i) => i !== s.active && i !== other && s.party[i].hp > 0);
  }

  // Entry abilities for everyone who starts, faster first. The UI calls this after the send-out animation.
  start() {
    this.events = [];
    if (this.active('e')._raid && this.canGimmick('e', 'tera')) this.activate('e', 'tera'); // a raid Pokémon doesn't wait for its turn
    const order = this.spots.slice().sort((a, b) => this.speed(b) - this.speed(a));
    for (const side of order) this.onEntry(side);
    this.updateForms();
    for (const side of order) this.berryCheck(side);
    return this.events;
  }

  // ----- Abilities -----
  rawAbility(side) {
    const mon = this.active(side);
    if (!mon || mon === NOBODY) return null;
    return this.sides[side].vol.ability || abilityOf(mon);
  }
  ab(side) {
    const a = this.rawAbility(side);
    if (LASTING_ABILITIES.has(a)) return a; // nothing takes it away
    if (this.sides[side].vol.gastroAcid) return null;
    if (a !== 'neutralizinggas' && this.others(side).some((f) => this.rawAbility(f) === 'neutralizinggas' && !this.sides[f].vol.gastroAcid && this.active(f).hp > 0)) return null;
    return a;
  }
  tab(side) {
    const a = this.ab(side);
    return this.moldBreaking && this.moldBreaking !== side && BREAKABLE.has(a) ? null : a;
  }
  showAbility(side, a = this.ab(side)) {
    if (a && this.team(side) === 'p') this.seen.abilities.add(this.active(side).uid);
    if (a && this.team(side) === 'e') this.foeShown.add(`${this.active(side).uid}:${a}`);
    if (a) this.push({ t: 'ability', side, who: this.shownName(side), name: ABILITIES[a].name });
  }
  // Mold Breaker, Turboblaze or Teravolt: the side whose moves go past defensive abilities now.
  breaker(side) { return MOLD_BREAKERS[this.ab(side)] ? side : null; }
  // Illusion: it looks like the last teammate that can fight, one on the bench if there is one.
  // vol.guise: { id, look, shiny, gender, types } of that one, until an attack hits it or it loses the ability.
  disguise(side) {
    const mon = this.active(side), v = this.sides[side].vol;
    if (mon.hp <= 0 || this.ab(side) !== 'illusion' || (this.kind === 'wild' && this.team(side) === 'e')) return; // wild ones have no team
    const pal = this.double ? this.sides[SPOT_PARTNER[side]] : null, i = this.benched(side).pop();
    const as = i != null ? this.sides[side].party[i] : pal && pal.active >= 0 && pal.party[pal.active].hp > 0 ? pal.party[pal.active] : null;
    if (as && as.id !== mon.id) v.guise = { id: as.id, look: lookOf({ ...as, _form: null }), shiny: !!as.shiny, gender: as.gender, types: speciesTypes({ ...as, _form: null }) };
  }
  dropGuise(side) {
    const v = this.sides[side].vol;
    if (!v.guise) return;
    v.guise = null;
    this.push({ t: 'form', side, look: lookOf(this.active(side)), unmask: true });
    this.msg(T`${this.label(side)}'s illusion wore off!`);
    this.push({ t: 'refresh' });
  }
  // Runs fn with the types and the ability that the foe's Pokémon seems to have.
  seemingVol(side) {
    const v = this.sides[side].vol, g = v.guise;
    return g ? { ...v, types: v.types || g.types, ability: 'unknown' } : v;
  }

  // Abilities that act when a Pokémon comes in (or Mega Evolves).
  onEntry(side) {
    this.primalReversion(side);
    const a = this.ab(side), mon = this.active(side);
    if (!a || mon.hp <= 0) return;
    const here = this.foes(side).filter((s) => this.up(s)), foeHere = here.length > 0;
    switch (a) {
      case 'intimidate': {
        if (!foeHere) return;
        this.showAbility(side);
        for (const f of here) {
          const fa = this.ab(f);
          if (['innerfocus', 'owntempo', 'oblivious', 'scrappy'].includes(fa)) {
            this.showAbility(f, fa);
            this.msg(T`${this.label(f)}'s Attack was not lowered!`);
          } else if (this.sides[f].vol.sub) this.msg(T`${this.label(f)} is protected by its substitute!`);
          else this.changeStats(f, { atk: -1 }, { by: side });
          if (fa === 'rattled') { this.showAbility(f, fa); this.changeStats(f, { spe: 1 }); }
        }
        break;
      }
      case 'drought':
        if (this.field.weather !== 'sun') { this.showAbility(side); this.setWeather('sun'); }
        break;
      case 'drizzle': case 'sandstream': case 'snowwarning': {
        const w = { drizzle: 'rain', sandstream: 'sand', snowwarning: 'snow' }[a];
        if (this.field.weather !== w) { this.showAbility(side); this.setWeather(w); }
        break;
      }
      case 'primordialsea': case 'desolateland': case 'deltastream': this.startPrimal(side, a); break;
      case 'windrider':
        if (this.sides[side].cond.tailwind) { this.showAbility(side); this.changeStats(side, { atk: 1 }); }
        break;
      case 'electricsurge':
        if (this.field.terrain !== 'electric') { this.showAbility(side); this.setTerrain('electric'); }
        break;
      case 'trace': {
        const can = here.filter((s) => this.ab(s) && !UNTRACEABLE.has(this.ab(s)));
        if (!can.length) return;
        const f = can.length > 1 ? RNG.pick(can) : can[0], fa = this.ab(f);
        this.showAbility(side);
        this.sides[side].vol.ability = fa;
        this.msg(T`${this.label(side)} traced ${this.lower(f)}'s ${ABILITIES[fa].name}!`);
        this.onEntry(side);
        break;
      }
      case 'download': {
        if (!foeHere) return;
        this.showAbility(side);
        const sum = (key) => here.reduce((n, s) => n + this.stat(s, key), 0);
        this.changeStats(side, sum('def') < sum('spd') ? { atk: 1 } : { spa: 1 });
        break;
      }
      case 'imposter': {
        const f = SPOT_ACROSS[side]; // only the one across from it
        if (!this.up(f) || this.sides[f].vol.tf || this.sides[f].vol.sub || this.sides[f].vol.guise) return;
        this.showAbility(side);
        this.transform(side, f);
        break;
      }
      case 'forewarn': {
        if (!foeHere) return;
        const best = here.flatMap((f) => this.movesOf(f).map((m) => ({ f, mv: MOVES[m.id] }))).sort((x, y) => forewarnPower(y.mv) - forewarnPower(x.mv))[0];
        if (!best) return;
        this.showAbility(side);
        this.msg(T`${this.label(side)} was alerted to ${this.lower(best.f)}'s ${best.mv.name}!`);
        break;
      }
      case 'anticipation': {
        if (!foeHere) return;
        const scary = here.flatMap((f) => this.movesOf(f)).some((m) => { const mv = MOVES[m.id]; return mv.ohko || (mv.cat !== 'X' && typeEffectiveness(mv.type, this.types(side)) > 1); });
        if (scary) { this.showAbility(side); this.msg(T`${this.label(side)} shuddered!`); }
        break;
      }
      case 'frisk':
        here.filter((f) => this.active(f).item).forEach((f, i) => { if (!i) this.showAbility(side); this.noteItem(f); this.msg(T`${this.label(side)} frisked ${this.lower(f)} and found its ${ITEMS[this.active(f).item].name}!`); });
        break;
      case 'pressure': this.showAbility(side); this.msg(T`${this.label(side)} is exerting its pressure!`); break;
      case 'slowstart':
        this.showAbility(side);
        this.sides[side].vol.slowStart = FIELD_TURNS;
        this.msg(T`${this.label(side)} can't get it going!`);
        break;
      case 'moldbreaker': case 'turboblaze': case 'teravolt': this.showAbility(side); this.msg(MOLD_BREAKERS[a](this.label(side))); break;
      case 'unnerve': this.showAbility(side); this.msg(this.team(side) === 'p' ? T('The opposing team is too nervous to eat Berries!') : T('Your team is too nervous to eat Berries!')); break;
      case 'neutralizinggas': this.showAbility(side); this.msg(T('Neutralizing gas filled the area!')); break;
      case 'cloudnine': case 'airlock':
        this.showAbility(side);
        this.msg(T('The effects of the weather disappeared.'));
        break;
    }
  }

  // Is `side` kept from switching out or fleeing? (Ingrain, binding moves, Block / Mean Look, trapping abilities.)
  trapped(side) {
    if (this.rules === 'arena') return true;
    const v = this.sides[side].vol;
    if (v.ingrain) return true;
    if (this.types(side).includes('Ghost')) return false;
    if (v.bound || v.blocked) return true;
    return this.foes(side).some((f) => {
      const fa = this.ab(f);
      if (!fa || this.active(f).hp <= 0) return false;
      if (fa === 'shadowtag') return this.ab(side) !== 'shadowtag';
      if (fa === 'arenatrap') return this.grounded(side);
      if (fa === 'magnetpull') return this.types(side).includes('Steel');
      return false;
    });
  }
  // Why the move in slot idx can't be picked now (a BLOCK_TEXT key), or null if it can.
  moveBlock(side, idx) {
    if (idx < 0) return null;
    const slot = this.movesOf(side)[idx];
    if (!slot || slot.pp <= 0) return 'pp';
    const v = this.sides[side].vol, mon = this.active(side), mv = MOVES[slot.id];
    const dmax = !!mon._dmax;
    if (!dmax && v.disabled && v.disabled.id === slot.id) return 'disabled';
    if (!dmax && v.encore && v.encore.id !== slot.id && this.movesOf(side).some((m) => m.id === v.encore.id)) return 'encore';
    if (v.taunt && mv.cat === 'X') return 'taunt';
    if (this.held(side) && ITEMS[mon.item].noStatus && mv.cat === 'X') return 'vest';
    if (this.imprisoned(side, slot.id)) return 'imprison';
    if (dmax) return null;
    if (v.choice && v.choice !== slot.id && this.held(side) && ITEMS[mon.item].choice && this.movesOf(side).some((m) => m.id === v.choice)) return 'choice';
    if (v.torment && v.lastMove === slot.id) return 'torment';
    if (this.field.gravity && mv.gravity) return 'gravity';
    if (v.healBlock && mv.healMove) return 'healblock';
    if (v.throatChop && mv.sound) return 'throatchop';
    if (slot.id === 'belch' && !this.ateBerry.has(mon.uid)) return 'belch';
    return null;
  }
  imprisoned(side, id) {
    return this.foes(side).some((f) => this.sides[f].vol.imprison && this.active(f).hp > 0 && this.movesOf(f).some((m) => m.id === id));
  }
  isDisabled(side, idx) { return this.moveBlock(side, idx) === 'disabled'; }
  // Moves the side can pick this turn.
  usableMoves(side) { return this.movesOf(side).map((m, i) => i).filter((i) => !this.moveBlock(side, i)); }
  // The action a side must take this turn (recharging, the second turn of Fly, Outrage...), or null.
  forcedAction(side) {
    const v = this.sides[side].vol, mon = this.active(side);
    if (!mon || mon.hp <= 0) return null;
    if (v.recharge) return { type: 'move', idx: -1, recharge: true };
    if (v.charging) return { type: 'move', idx: v.charging.idx, forced: true };
    if (v.lock) return { type: 'move', idx: v.lock.idx, forced: true };
    return null;
  }

  // ----- Effective values (Transform, Mega Evolution, Terastallization, Soak... change them) -----
  baseTypes(side) {
    const v = this.sides[side].vol, mon = this.active(side);
    if (v.types) return v.types;
    if (v.tf) return v.tf.types;
    if (CASTFORM_TYPES[mon._form]) return [CASTFORM_TYPES[mon._form]];
    return mon._mega ? MEGA_FORMS[mon._mega].types : speciesTypes(mon);
  }
  types(side) {
    const mon = this.active(side);
    if (mon._tera) return [mon._tera];
    const t = this.baseTypes(side);
    if (this.sides[side].vol.roost && t.includes('Flying')) { const r = t.filter((x) => x !== 'Flying'); return r.length ? r : ['???']; }
    return t;
  }
  // Gravity, Ingrain and Smack Down pull a Pokémon to the ground whatever its type or ability.
  forcedGround(side) { const v = this.sides[side].vol; return !!(this.field.gravity || v.ingrain || v.smackDown); }
  grounded(side) {
    if (this.forcedGround(side)) return true;
    if (this.sides[side].vol.magnetRise) return false;
    return !this.types(side).includes('Flying') && !LEVITATING.has(this.ab(side));
  }
  movesOf(side) { const v = this.sides[side].vol; return v.tf ? v.tf.moves : v.moves || this.active(side).moves; }
  // The stats before stat changes. Transform replaces them; Guard Split, Power Split and Power Trick change some (vol.raw).
  rawStats(side) { const v = this.sides[side].vol; return { ...(v.tf ? v.tf.stats : this.active(side).stats), ...v.raw }; }
  stat(side, key, opts = {}) {
    const mon = this.active(side);
    const v = this.sides[side].vol;
    const raw = v.raw ? this.rawStats(side) : v.tf ? v.tf.stats : mon.stats;
    // Wonder Room swaps Defense and Sp. Def (the stat changes stay where they are).
    const bk = this.field.wonderroom && (key === 'def' || key === 'spd') ? (key === 'def' ? 'spd' : 'def') : key;
    let st = opts.ignoreAll ? 0 : v.stages[key];
    if (opts.ignoreDrops && st < 0) st = 0;
    if (opts.ignoreBoosts && st > 0) st = 0;
    let val = raw[bk] * (st >= 0 ? (2 + st) / 2 : 2 / (2 - st));
    if (key === 'spe' && mon.status === 'par' && this.ab(side) !== 'quickfeet') val *= 0.5;
    return Math.max(1, Math.floor(val));
  }
  speed(side) {
    const a = this.ab(side), w = this.weather(), mon = this.active(side);
    let s = this.stat(side, 'spe');
    if ((a === 'chlorophyll' && w === 'sun') || (a === 'swiftswim' && w === 'rain') || (a === 'sandrush' && w === 'sand') || (a === 'slushrush' && (w === 'hail' || w === 'snow'))) s *= 2;
    if (a === 'quickfeet' && mon.status) s *= 1.5;
    if (a === 'unburden' && this.sides[side].vol.unburden) s *= 2;
    if (this.sides[side].cond.tailwind) s *= 2;
    if (this.sides[side].vol.slowStart && a === 'slowstart') s *= 0.5;
    if (mon.item && !this.field.magicroom && ITEMS[mon.item].power) s *= 0.5; // Power items slow their holder down, also with Klutz
    return Math.floor(s * this.itemMul(side, 'spe'));
  }
  // What the held item multiplies a stat by. Choice items do nothing while their holder is Dynamaxed.
  itemMul(side, key) {
    const mon = this.active(side), it = ITEMS[this.held(side)];
    if (!it || !it.mul || !it.mul[key] || (it.choice && mon._dmax) || (it.unevolved && !evolutionsOf(mon.id).length)) return 1;
    return it.mul[key];
  }
  // Max HP without Dynamax: what held items count with.
  baseMax(side) { const mon = this.active(side); return mon._dmax && mon.stats.hp > 1 ? mon.stats.hp / 2 : mon.stats.hp; }
  // The held item, or null while Magic Room or Klutz takes its effects away (Mega Stones and Z-Crystals still work).
  held(side) { return this.field.magicroom || this.ab(side) === 'klutz' ? null : this.active(side).item; }
  // The held item has just shown itself, so the trainer AI knows about it.
  noteItem(side) { if (this.team(side) === 'p') { const mon = this.active(side); this.seen.items.set(mon.uid, mon.item); } }
  // Weather with its effects (Cloud Nine and Air Lock cancel them while they're out). Strong winds are not one of the weathers
  // that other moves and abilities look for: they only count in effectiveness().
  weather() {
    const w = this.field.weather;
    return !w || w === 'wind' || this.weatherOff() ? null : w;
  }
  weatherOff() { return this.spots.some((s) => this.active(s).hp > 0 && ['cloudnine', 'airlock'].includes(this.ab(s))); }
  // The primal weather that works now, by its ability, or null.
  primalNow() { return this.field.primal && !this.weatherOff() ? this.field.primal : null; }
  // Extremely harsh sunlight and heavy rain let no attack of the other type through.
  primalStops(move) {
    const type = move.cat === 'X' || move.typeless ? null : { desolateland: 'Water', primordialsea: 'Fire' }[this.primalNow()];
    return !!type && move.type === type;
  }
  // The weather for the moves this side uses: always harsh sunlight with Mega Sol.
  moveWeather(side) { return this.ab(side) === 'megasol' ? 'sun' : this.weather(); }
  // Its moves go past a Substitute.
  pastSub(side) { return ['infiltrator', 'stalwart'].includes(this.ab(side)); }
  weightOf(side) {
    const mon = this.active(side), v = this.sides[side].vol;
    const kg = (v.tf ? v.tf.kg : mon._mega ? MEGA_FORMS[mon._mega].weight : speciesWeight(mon)) || 1;
    if (this.ab(side) === 'heavymetal') return Math.max(0.1, kg - 100 * v.lighter) * 2;
    if (!v.lighter && this.ab(side) !== 'lightmetal') return kg;
    return Math.max(0.1, (kg - 100 * v.lighter) * (this.ab(side) === 'lightmetal' ? 0.5 : 1)); // Autotomize, Light Metal
  }

  // ----- Gimmick moves -----
  // Max Moves; a Gigantamax Pokémon's move of its form's type is its G-Max Move.
  maxMove(base, mon = {}) {
    if (base.typeless) return base;
    if (base.cat === 'X') return { id: 'maxguard', name: T('Max Guard'), type: 'Normal', cat: 'X', pow: 0, acc: 0, prio: 4, target: 'self', special: 'maxguard', max: true, from: base.id };
    const g = gmaxOf(mon), fx = g && g.type === base.type ? g.move : MAX_MOVES[base.type];
    return { id: 'max-' + base.type, name: fx.name, type: base.type, cat: base.cat, pow: maxPower(base), acc: 0, prio: 0, max: true, maxFx: fx, from: base.id, contact: !!base.contact, ...(g && fx === g.move ? { scene: 'gmax-' + mon.id } : {}) };
  }
  // The Z-Move a move becomes with the active Pokémon's held Z-Crystal, or null.
  zMove(side, base) {
    const mon = this.active(side);
    const item = ITEMS[mon.item];
    if (!item || item.kind !== 'zcrystal' || base.typeless) return null;
    if (item.zexclusive) {
      const z = Z_EXCLUSIVE[mon.item];
      if (mon.id !== z.species || base.id !== z.from) return null;
      return { id: 'z-' + mon.item, ...z.move, acc: 0, prio: 0, z: true, zfx: z.move, from: base.id, contact: !!base.contact, ...(z.move.cat === 'X' ? { target: 'self' } : {}) };
    }
    if (item.ztype !== base.type) return null;
    if (base.cat === 'X') return { ...base, name: T`Z-${base.name}`, z: true, zStatus: Z_STATUS_EFFECTS[base.id] || null, from: base.id };
    return { id: 'z-' + base.type, name: Z_MOVE_NAMES[base.type], type: base.type, cat: base.cat, pow: zPower(base), acc: 0, prio: 0, z: true, from: base.id, contact: !!base.contact };
  }
  // The move a slot would use: Max Moves while Dynamaxed (or about to be), Z-Moves when chosen.
  moveFor(side, idx, mode = null) {
    const base = idx < 0 ? MOVES.struggle : MOVES[this.movesOf(side)[idx].id];
    if (this.active(side)._dmax || mode === 'dmax') return this.maxMove(base, this.active(side));
    if (mode === 'z') return this.zMove(side, base) || base;
    return base;
  }
  // Weather Ball, Hidden Power and Tera Blast change type (and Tera Blast its category) in battle.
  resolveMove(side, move) {
    if (move.max || move.z) return move;
    if (move.id === 'weatherball') {
      const t = { sun: 'Fire', rain: 'Water', sand: 'Rock', hail: 'Ice', snow: 'Ice' }[this.moveWeather(side)];
      if (t) return { ...move, type: t };
    }
    if (move.id === 'judgment') { const it = ITEMS[this.held(side)]; if (it && it.plate) return { ...move, type: it.plate }; }
    if (move.id === 'technoblast' && this.active(side).id === GENESECT) { const it = ITEMS[this.held(side)]; if (it && it.drive) return { ...move, type: it.drive }; }
    if (move.id === 'naturalgift') { const g = NATURAL_GIFTS[this.held(side)]; if (g) return { ...move, type: g[0], pow: g[1] }; }
    if (move.id === 'hiddenpower') return { ...move, type: hiddenPowerType(this.active(side).ivs) };
    if (move.id === 'terablast' && this.active(side)._tera) {
      return { ...move, type: this.active(side)._tera, cat: this.stat(side, 'atk') > this.stat(side, 'spa') ? 'P' : 'S' };
    }
    return move;
  }
  // Aerilate turns Normal moves into Flying moves (but not those in OWN_TYPE), Pixilate, Refrigerate and Dragonize into those of their type. Normalize makes
  // every move a Normal one.
  abilityMove(side, move) {
    const a = this.ab(side), type = { aerilate: 'Flying', dragonize: 'Dragon', pixilate: 'Fairy', refrigerate: 'Ice' }[a];
    if (a === 'normalize' && !move.typeless && !move.z && !move.max && !OWN_TYPE.has(move.id) && !(move.id === 'terablast' && this.active(side)._tera)) return { ...move, type: 'Normal', newSkin: true };
    if (type && move.type === 'Normal' && !OWN_TYPE.has(move.id) && !move.typeless && !move.z && !move.max) return { ...move, type, newSkin: true };
    return move;
  }
  movePriority(side, move) {
    let p = move.prio || 0;
    if (move.id === 'grassyglide' && this.field.terrain === 'grassy' && this.grounded(side)) p += 1;
    if (move.cat === 'X' && !move.max && this.ab(side) === 'prankster') p += 1;
    return p;
  }
  // Can this side use a gimmick right now?
  canGimmick(side, type) {
    if (this.used[this.team(side)] || !this.keys[type]) return false;
    if (this.team(side) === 'e') {
      const g = this.trainer && this.trainer.gimmick;
      if (!g || g.type !== type || this.sides[side].active !== g.slot) return false;
    }
    const mon = this.active(side), vol = this.sides[side].vol;
    if (!mon || mon.hp <= 0 || this.forcedAction(side)) return false;
    if (type === 'mega') return !!megaKey(mon) && !mon._mega && !vol.tf;
    if (mon._mega && type !== 'z') return false; // a Primal Pokémon can't Dynamax or Terastallize
    if (type === 'z') return this.movesOf(side).some((m, i) => !this.moveBlock(side, i) && !!this.zMove(side, MOVES[m.id]));
    if (type === 'dmax') return !mon._dmax;
    if (type === 'tera') return !mon._tera;
    return false;
  }
  gimmicksFor(side) { return ['mega', 'z', 'dmax', 'tera'].filter((g) => this.canGimmick(side, g)); }

  activate(side, type) {
    const mon = this.active(side);
    this.used[this.team(side)] = true;
    const foe = this.trainer ? this.trainer.title : T('the foe');
    if (type === 'mega') {
      const key = megaKey(mon), mine = this.team(side) === 'p';
      if (MEGA_FORMS[key].move) this.msg(mine ? T`Your fervent wish has reached ${this.label(side)}!` : T`${foe}'s fervent wish has reached ${this.label(side)}!`);
      else this.msg(mine ? T`${this.label(side)}'s ${ITEMS[mon.item].name} is reacting to your Mega Bracelet!`
        : T`${this.label(side)}'s ${ITEMS[mon.item].name} is reacting to ${foe}'s Key Stone!`);
      const before = this.label(side);
      this.toMega(side, key);
      this.msg(T`${before} has Mega Evolved into ${MEGA_FORMS[mon._mega].name}!`);
      this.push({ t: 'refresh' });
      this.onEntry(side);
      this.updateForms();
    } else if (type === 'dmax') {
      mon._dmax = { turns: DYNAMAX_TURNS };
      mon.stats = calcStats(mon);
      mon.hp = Math.min(mon.hp * 2, mon.stats.hp); // Shedinja stays at 1
      const v = this.sides[side].vol;
      v.disabled = null; v.encore = null;
      const g = gmaxOf(mon);
      this.push({ t: 'dmax', side, on: true, form: g && g.form });
      this.push({ t: 'refresh' });
      this.hpEvent(side);
      this.msg(g ? T`${this.label(side)} Gigantamaxed!` : T`${this.label(side)} Dynamaxed!`);
    } else if (type === 'tera') {
      const g = this.team(side) === 'e' && this.trainer && this.trainer.gimmick;
      mon._tera = (g && g.tera) || teraTypeOf(mon);
      this.push({ t: 'tera', side, type: mon._tera });
      this.msg(T`${this.label(side)} has Terastallized into the ${typeName(mon._tera)} type!`);
      this.push({ t: 'refresh' });
    }
  }
  // Takes on a Mega or Primal form, with its stats and its own ability.
  toMega(side, key) {
    const mon = this.active(side), v = this.sides[side].vol, f = MEGA_FORMS[key];
    mon._mega = key;
    mon.stats = calcStats(mon);
    mon.hp = Math.min(mon.hp, mon.stats.hp);
    v.ability = null; v.raw = null;
    this.push({ t: 'mega', side, form: f.form, ...(f.primal ? { primal: true } : {}) });
  }
  // Primal Reversion: Kyogre and Groudon change by themselves when they come out with their orb. It doesn't use up the gimmick.
  primalReversion(side) {
    const mon = this.active(side), key = primalKey(mon);
    if (!key || mon._mega || mon.hp <= 0 || this.sides[side].vol.tf) return;
    const before = this.label(side);
    this.toMega(side, key);
    this.msg(T`${before}'s Primal Reversion! It reverted to its primal form!`);
    this.push({ t: 'refresh' });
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
    if (!silent) this.msg(T`${this.label(side)} returned to its normal size!`);
  }
  // Undo every battle-only change on a Pokémon (Mega form, Dynamax, Tera, a remembered eaten berry, Rage Fist's count).
  static revert(mon) {
    if (mon._dmax) { delete mon._dmax; mon.hp = Math.ceil(mon.hp / 2); }
    delete mon._mega; delete mon._form; delete mon._tera; delete mon._eaten; delete mon._hits;
    mon.stats = calcStats(mon);
    mon.hp = Math.min(mon.hp, mon.stats.hp);
  }

  // ----- Weather, terrain and field effects -----
  // Each returns false if it was already in place, or 'quiet' if a primal weather keeps it out (the message is shown).
  setWeather(w) {
    if (this.field.primal) { this.msg(WEATHER[this.field.primal].stays); return 'quiet'; }
    if (this.field.weather === w) return false;
    this.field.weather = w; this.field.weatherTurns = FIELD_TURNS;
    this.msg(WEATHER[w].start);
    this.fieldEvent();
    this.updateForms();
    return true;
  }
  // Primordial Sea, Desolate Land and Delta Stream: a weather that lasts as long as a Pokémon with the ability is out.
  startPrimal(side, a) {
    if (this.field.primal === a) return;
    this.showAbility(side, a);
    Object.assign(this.field, { primal: a, weather: { desolateland: 'sun', primordialsea: 'rain', deltastream: 'wind' }[a], weatherTurns: 0 });
    this.msg(WEATHER[a].start);
    this.fieldEvent();
    this.updateForms();
  }
  checkPrimal() {
    const a = this.field.primal;
    if (!a || this.spots.some((s) => this.up(s) && this.ab(s) === a)) return;
    Object.assign(this.field, { primal: null, weather: null });
    this.msg(WEATHER[a].end);
    this.fieldEvent();
    this.updateForms();
  }
  // Castform's Forecast: its form and type follow the weather. Cherrim opens up in the sun.
  updateForms() {
    for (const side of this.spots) {
      const mon = this.active(side), v = this.sides[side].vol;
      if (v.guise && this.ab(side) !== 'illusion') this.dropGuise(side); // it was taken away
      if (![CASTFORM, CHERRIM].includes(mon.id) || mon.hp <= 0 || v.tf) continue;
      const form = mon.id === CHERRIM ? (this.ab(side) === 'flowergift' && this.weather() === 'sun' ? 'sunshine' : null)
        : this.ab(side) === 'forecast' ? { sun: 'sunny', rain: 'rainy', hail: 'snowy', snow: 'snowy' }[this.weather()] : null;
      if ((mon._form || null) === (form || null)) continue;
      this.changeForm(side, form, mon.id === CASTFORM);
      this.msg(T`${this.label(side)} transformed!`);
      this.push({ t: 'refresh' });
    }
  }
  // A look that lasts only for this battle (mon._form), or null for the normal one. Some have stats of their own.
  changeForm(side, form, newTypes = true) {
    const mon = this.active(side);
    this.setForm(mon, form);
    if (newTypes) this.sides[side].vol.types = null;
    this.push({ t: 'form', side, look: lookOf(mon) });
  }
  setForm(mon, form) {
    if (!POKEMON[mon.id]) return; // an empty place in a double battle
    const before = speciesBase(mon);
    if (form) mon._form = form; else delete mon._form;
    if (speciesBase(mon) !== before) mon.stats = calcStats(mon);
  }
  // Darmanitan's Zen Mode, at the end of a turn.
  zenModes() {
    for (const side of this.spots) {
      const mon = this.active(side);
      if (mon.id !== DARMANITAN || mon.hp <= 0 || this.sides[side].vol.tf) continue;
      const zen = this.ab(side) === 'zenmode' && mon.hp <= mon.stats.hp / 2;
      if (zen === (mon._form === 'zen')) continue;
      this.showAbility(side, 'zenmode');
      this.changeForm(side, zen ? 'zen' : null);
      this.msg(zen ? T('Zen Mode triggered!') : T('Zen Mode ended!'));
      this.push({ t: 'refresh' });
    }
  }
  setTerrain(t) {
    if (this.field.terrain === t) return false;
    this.field.terrain = t; this.field.terrainTurns = FIELD_TURNS;
    this.msg(TERRAIN[t].start);
    this.fieldEvent();
    return true;
  }
  setField(key, side) {
    const f = this.field;
    if (key === 'gravity') {
      if (f.gravity) return false;
      f.gravity = FIELD_TURNS;
      this.msg(T('Gravity intensified!'));
      for (const s of this.spots) {
        const v = this.sides[s].vol;
        if (this.active(s).hp <= 0) continue;
        if (v.invuln === 'fly' || v.magnetRise) {
          if (v.invuln === 'fly') { v.charging = null; v.invuln = null; this.push({ t: 'hide', side: s, on: false }); }
          v.magnetRise = 0;
          this.msg(T`${this.label(s)} couldn't stay airborne because of gravity!`);
        }
      }
    } else if (key === 'trickroom') {
      if (f.trickroom) { f.trickroom = 0; this.msg(T('The twisted dimensions returned to normal!')); }
      else { f.trickroom = FIELD_TURNS; this.msg(T`${this.label(side)} twisted the dimensions!`); }
    } else if (key === 'wonderroom') {
      if (f.wonderroom) { f.wonderroom = 0; this.msg(T('Wonder Room wore off, and Defense and Sp. Def stats returned to normal!')); }
      else { f.wonderroom = FIELD_TURNS; this.msg(T('It created a bizarre area in which Defense and Sp. Def stats are swapped!')); }
    } else if (key === 'magicroom') {
      if (f.magicroom) { f.magicroom = 0; this.msg(T('Magic Room wore off, and held items\' effects returned to normal!')); }
      else { f.magicroom = FIELD_TURNS; this.msg(T('It created a bizarre area in which Pokémon\'s held items lose their effects!')); }
    }
    else if (key === 'watersport') {
      if (f.watersport) return false;
      f.watersport = FIELD_TURNS;
      this.msg(T("Fire's power was weakened!"));
    }
    return true;
  }
  // Screens, hazards and other side effects. cside: the side that gets it; user: who used the move.
  setSideCond(cside, key, user) {
    const c = this.sides[cside].cond, team = this.sideName(cside), Team = this.SideName(cside);
    switch (key) {
      case 'reflect': if (c.reflect) return false; c.reflect = FIELD_TURNS; this.msg(T`Reflect made ${team} stronger against physical moves!`); break;
      case 'lightscreen': if (c.lightscreen) return false; c.lightscreen = FIELD_TURNS; this.msg(T`Light Screen made ${team} stronger against special moves!`); break;
      case 'auroraveil': if (c.auroraveil) return false; c.auroraveil = FIELD_TURNS; this.msg(T`Aurora Veil made ${team} stronger against physical and special moves!`); break;
      case 'safeguard': if (c.safeguard) return false; c.safeguard = FIELD_TURNS; this.msg(T`${Team} cloaked itself in a mystical veil!`); break;
      case 'mist': if (c.mist) return false; c.mist = FIELD_TURNS; this.msg(T`${Team} became shrouded in mist!`); break;
      case 'tailwind': if (c.tailwind) return false; c.tailwind = 4; this.msg(T`The Tailwind blew from behind ${team}!`);
        for (const s of this.teamSpots(this.team(cside))) if (this.up(s) && this.ab(s) === 'windrider') { this.showAbility(s); this.changeStats(s, { atk: 1 }); }
        break;
      case 'spikes': if (c.spikes >= 3) return false; c.spikes++; this.msg(T`Spikes were scattered on the ground all around ${team}!`); break;
      case 'toxicspikes': if (c.toxicspikes >= 2) return false; c.toxicspikes++; this.msg(T`Poison spikes were scattered on the ground all around ${team}!`); break;
      case 'stealthrock': if (c.stealthrock) return false; c.stealthrock = true; this.msg(T`Pointed stones float in the air around ${team}!`); break;
      case 'stickyweb': if (c.stickyweb) return false; c.stickyweb = true; this.msg(T`A sticky web has been laid out on the ground around ${team}!`); break;
      case 'quickguard': case 'wideguard': {
        const v = this.sides[user].vol;
        if (!this.queue.length || RNG.next() >= 1 / Math.pow(3, v.protectChain)) { v.protectChain = 0; return false; }
        v.protectChain++;
        c[key] = true;
        this.msg(T`${MOVES[key].name} protected ${team}!`);
        break;
      }
      case 'craftyshield':
        if (c.craftyshield || !this.queue.length) return false;
        c.craftyshield = true;
        this.msg(T`Crafty Shield protected ${team}!`);
        break;
      default: return false;
    }
    return true;
  }

  // ----- Damage -----
  stab(side, move) {
    if (move.typeless) return 1;
    const ad = this.ab(side) === 'adaptability';
    const orig = this.baseTypes(side), tera = this.active(side)._tera;
    if (tera && move.type === tera) return orig.includes(tera) ? (ad ? 2.25 : 2) : (ad ? 2 : 1.5);
    return orig.includes(move.type) ? (ad ? 2 : 1.5) : 1;
  }
  // Type effectiveness, with Scrappy letting Normal and Fighting moves hit Ghosts, grounded Flying types
  // (Gravity, Smack Down...) hit by Ground moves, Magnet Rise dodging them and Freeze-Dry hitting Water.
  effectiveness(atkSide, defSide, move) {
    if (move.typeless) return 1;
    let types = this.types(defSide);
    if (this.ab(atkSide) === 'scrappy' && (move.type === 'Normal' || move.type === 'Fighting')) types = types.filter((t) => t !== 'Ghost');
    if (move.type === 'Ground') {
      if (this.forcedGround(defSide)) types = types.filter((t) => t !== 'Flying');
      else if (this.sides[defSide].vol.magnetRise) return 0;
    }
    let m = types.length ? typeEffectiveness(move.type, types) : 1;
    if (move.id === 'freezedry' && types.includes('Water')) m *= 4;
    // Strong winds: what is super effective against Flying types no longer is.
    if (this.field.primal === 'deltastream' && move.cat !== 'X' && types.includes('Flying') && typeEffectiveness(move.type, ['Flying']) > 1 && this.primalNow()) m /= typeEffectiveness(move.type, ['Flying']);
    return m;
  }
  // Does a damaging move have added effects? (Sheer Force powers these up and removes the effects.)
  hasSecondary(move) { return move.cat !== 'X' && !!move.sec; }
  // Can the item be knocked off, stolen or swapped? Z-Crystals can't, and neither can a Mega Stone or an
  // item that decides the form on its own species (an Origin Forme's, Arceus's Plates).
  removableItem(side) {
    const mon = this.active(side), it = ITEMS[mon.item];
    if (!it || it.kind === 'zcrystal') return false;
    if (it.kind === 'mega' && MEGA_FORMS[mon.item] && MEGA_FORMS[mon.item].species === mon.id) return false;
    return !(HELD_FORMS[mon.id] && HELD_FORMS[mon.id][mon.item]);
  }
  flingPower(itemId) {
    const it = ITEMS[itemId];
    if (!it || it.kind === 'zcrystal') return 0;
    return it.fling || (it.kind === 'berry' ? 10 : it.kind === 'mega' ? 80 : 30);
  }
  // Echoed Voice gets stronger each turn in a row that it's used (by anyone), up to 200 power.
  echoCount() {
    const e = this.field.echo, t = this.field.turn;
    return e.turn === t ? e.n : e.turn === t - 1 ? Math.min(4, e.n + 1) : 0;
  }
  // Base power with the move's own rules (Gyro Ball, Hex, Knock Off...). hit: which hit of a multi-hit move.
  movePower(atkSide, defSide, move, hit = 1) {
    let p = move.pow;
    if (move.max || move.z) return p;
    const atk = this.active(atkSide), def = this.active(defSide);
    const av = this.sides[atkSide].vol, dv = this.sides[defSide].vol, w = this.moveWeather(atkSide);
    switch (move.id) {
      case 'acrobatics': if (!atk.item) p *= 2; break;
      case 'assurance': if (dv.hurtThisTurn) p *= 2; break;
      case 'avalanche': case 'revenge': if (av.hurt && (av.hurt.by === defSide || (av.hurt.others || []).includes(defSide))) p *= 2; break;
      case 'brine': if (def.hp * 2 <= def.stats.hp) p *= 2; break;
      case 'beatup': { const b = this.beatUpTeam(atkSide); p = 5 + Math.floor(speciesBase(b[Math.min(hit, b.length) - 1]).atk / 10); break; }
      case 'present': p = p || 52; break; // rolled when it's used (runMove); 52 is the average for the AI
      case 'echoedvoice': p = 40 * (1 + this.echoCount()); break;
      case 'eruption': case 'waterspout': p = Math.max(1, Math.floor((150 * atk.hp) / atk.stats.hp)); break;
      case 'electroball': p = [40, 60, 80, 120, 150][Math.min(4, Math.floor(this.speed(atkSide) / Math.max(1, this.speed(defSide))))]; break;
      case 'facade': if (atk.status) p *= 2; break;
      case 'flail': case 'reversal': {
        const r = Math.max(1, Math.floor((atk.hp * 48) / atk.stats.hp));
        p = r < 2 ? 200 : r < 5 ? 150 : r < 10 ? 100 : r < 17 ? 80 : r < 33 ? 40 : 20;
        break;
      }
      case 'fling': p = this.flingPower(this.flingItem || atk.item); break;
      case 'furycutter': p = Math.min(160, 40 * Math.pow(2, av.furyCutter)); break;
      case 'grassknot': case 'lowkick': {
        const kg = this.weightOf(defSide);
        p = kg >= 200 ? 120 : kg >= 100 ? 100 : kg >= 50 ? 80 : kg >= 25 ? 60 : kg >= 10 ? 40 : 20;
        break;
      }
      case 'heatcrash': case 'heavyslam': {
        const r = this.weightOf(atkSide) / this.weightOf(defSide);
        p = r >= 5 ? 120 : r >= 4 ? 100 : r >= 3 ? 80 : r >= 2 ? 60 : 40;
        break;
      }
      case 'gyroball': p = Math.min(150, Math.floor((25 * this.speed(defSide)) / Math.max(1, this.speed(atkSide))) + 1); break;
      case 'hardpress': p = Math.floor(Math.floor((100 * (100 * Math.floor((def.hp * 4096) / def.stats.hp)) + 2047) / 4096) / 100) || 1; break;
      case 'fusionbolt': case 'fusionflare': { const l = this.field.fusion; if (l && l.turn === this.field.turn && l.id !== move.id && ['fusionbolt', 'fusionflare'].includes(l.id)) p *= 2; break; }
      case 'crushgrip': p = Math.floor(Math.floor((120 * (100 * Math.floor((def.hp * 4096) / def.stats.hp)) + 2047) / 4096) / 100) || 1; break;
      case 'hex': if (def.status) p *= 2; break;
      case 'knockoff': if (this.removableItem(defSide) && this.tab(defSide) !== 'stickyhold') p *= 1.5; break;
      case 'lashout': if (av.statsLowered) p *= 2; break;
      case 'payback': if (dv.moved) p *= 2; break;
      case 'ragefist': p = Math.min(350, 50 + 50 * (atk._hits || 0)); break;
      case 'retaliate': if (this.sides[atkSide].cond.faintedTurn === this.field.turn - 1) p *= 2; break;
      case 'rollout': p = 30 * Math.pow(2, av.lock && av.lock.id === 'rollout' ? av.lock.n : 0) * (av.defenseCurl ? 2 : 1); break;
      case 'spitup': p = 100 * (av.stockpile ? av.stockpile.n : 0); break;
      case 'stompingtantrum': case 'temperflare': if (av.lastFailed) p *= 2; break;
      case 'storedpower': case 'powertrip': p = 20 + 20 * Object.values(av.stages).reduce((s, x) => s + Math.max(0, x), 0); break;
      case 'tripleaxel': p = 20 * hit; break;
      case 'triplekick': p = 10 * hit; break;
      case 'venoshock': if (def.status === 'psn' || def.status === 'tox') p *= 2; break;
      case 'weatherball': if (w) p = 100; break;
      case 'solarbeam': case 'solarblade': if (w && w !== 'sun') p = Math.floor(p / 2); break;
      case 'expandingforce': if (this.field.terrain === 'psychic' && this.grounded(atkSide)) p = Math.floor(p * 1.5); break;
      case 'mistyexplosion': if (this.field.terrain === 'misty' && this.grounded(atkSide)) p = Math.floor(p * 1.5); break;
    }
    if (MINIMIZE_MOVES.has(move.id) && dv.minimize) p *= 2;
    if (dv.invuln && DOUBLE_VS_INVULN[dv.invuln] && DOUBLE_VS_INVULN[dv.invuln].includes(move.id)) p *= 2;
    return p;
  }
  // Who joins in on Beat Up: the user, and everyone fit to fight without a status condition.
  beatUpTeam(side) { const me = this.active(side); return [me, ...this.sides[side].party.filter((m) => m !== me && m.hp > 0 && !m.status)]; }
  // Damage that doesn't use the formula (Seismic Toss, Super Fang, Counter, OHKO moves...), or null.
  fixedDamage(atkSide, defSide, move) {
    if (move.z || move.max) return null;
    const atk = this.active(atkSide), def = this.active(defSide), av = this.sides[atkSide].vol;
    if (move.fixed === 'level') return atk.level;
    if (move.ohko) return def.hp;
    switch (move.id) {
      case 'superfang': return Math.max(1, Math.floor(this.raidShare(def, def.hp / 2)));
      case 'endeavor': return Math.max(0, def.hp - atk.hp);
      case 'finalgambit': return atk.hp;
      case 'bide': return av.bide ? av.bide.dmg * 2 : 0;
      case 'counter': case 'mirrorcoat': return av.hurt ? Math.max(1, av.hurt.dmg * 2) : 0;
      case 'comeuppance': case 'metalburst': return av.hurt ? Math.max(1, Math.floor(av.hurt.dmg * 1.5)) : 0;
    }
    return null;
  }
  // spread: the move hits several Pokémon at once, each with 75% of its power.
  calcDamage(atkSide, defSide, move, { crit = false, roll = null, resist = false, hit = 1, spread = false } = {}) {
    const atk = this.active(atkSide), def = this.active(defSide);
    const aA = this.ab(atkSide), dA = this.tab(defSide);
    const eff = this.effectiveness(atkSide, defSide, move);
    if (eff === 0) return { dmg: 0, eff };
    const fixed = this.fixedDamage(atkSide, defSide, move);
    if (fixed != null) return { dmg: fixed, eff: 1, fixed: true };
    const phys = move.cat === 'P';
    const w = this.weather(), mw = this.moveWeather(atkSide), terr = this.field.terrain;
    let pow = this.movePower(atkSide, defSide, move, hit);
    if (pow <= 0) return { dmg: 0, eff };
    // Terastallized: weak moves of the Tera type are raised to 60 power.
    if (atk._tera === move.type && pow < 60 && !move.prio && !move.z && !move.max && !move.hits) pow = 60;
    // Power-changing abilities and effects.
    let pm = 1;
    if (aA === 'technician' && pow <= 60) pm *= 1.5;
    if (aA === 'ironfist' && move.punch) pm *= 1.2;
    if (aA === 'megalauncher' && move.pulse) pm *= 1.5;
    if (aA === 'toughclaws' && move.contact) pm *= 1.3;
    if (aA === 'strongjaw' && move.bite) pm *= 1.5;
    if (aA === 'sharpness' && move.slice) pm *= 1.5;
    if (aA === 'toxicboost' && phys && (atk.status === 'psn' || atk.status === 'tox')) pm *= 1.5;
    if (aA === 'flareboost' && !phys && atk.status === 'brn') pm *= 1.5;
    if (aA === 'reckless' && (move.recoil || move.crash) && !move.typeless) pm *= 1.2;
    if (aA === 'sheerforce' && this.hasSecondary(move)) pm *= 1.3;
    if (aA === 'sandforce' && w === 'sand' && ['Rock', 'Ground', 'Steel'].includes(move.type)) pm *= 1.3;
    if (aA === 'analytic' && this.sides[defSide].vol.moved) pm *= 1.3;
    if (aA === 'rivalry' && atk.gender && def.gender) pm *= atk.gender === def.gender ? 1.25 : 0.75;
    if (move.newSkin) pm *= 1.2;
    if (dA === 'dryskin' && move.type === 'Fire') pm *= 1.25;
    if (move.parentalHit) pm *= 0.25;
    if (move.type === 'Electric' && this.sides[atkSide].vol.charge) pm *= 2;
    if (move.type === 'Fire' && this.field.watersport) pm /= 3;
    if (this.sides[atkSide].vol.helped) pm *= 1.5 ** this.sides[atkSide].vol.helped; // Helping Hand
    pow = Math.max(1, Math.floor(pow * pm));
    // Attack and defense. Body Press uses Defense, Foul Play the target's Attack, Psyshock the target's Defense.
    // Critical hits ignore the attacker's drops and the defender's boosts; Unaware ignores stat changes.
    const atkKey = move.atkStat === 'def' ? 'def' : phys ? 'atk' : 'spa';
    const defKey = move.defStat === 'def' || phys ? 'def' : 'spd';
    let A = this.stat(move.foeAtk ? defSide : atkSide, atkKey, { ignoreDrops: crit, ignoreAll: dA === 'unaware' });
    let D = this.stat(defSide, defKey, { ignoreBoosts: crit, ignoreAll: aA === 'unaware' || !!move.ignoreStages });
    if (atkKey === 'atk' && (aA === 'hustle' || (aA === 'guts' && atk.status))) A *= 1.5;
    if (atkKey === 'atk' && (aA === 'hugepower' || aA === 'purepower')) A *= 2;
    if (atkKey === 'atk' && aA === 'slowstart' && this.sides[atkSide].vol.slowStart) A *= 0.5;
    if (aA === 'defeatist' && atkKey !== 'def' && atk.hp <= atk.stats.hp / 2) A *= 0.5;
    if (atkKey === 'atk' && this.flowerGift(atkSide)) A *= 1.5;
    if (atkKey === 'spa' && aA === 'solarpower' && w === 'sun') A *= 1.5;
    if (atkKey === 'spa' && (aA === 'plus' || aA === 'minus') && this.pairAbility(atkSide, 'plus', 'minus')) A *= 1.5;
    if (PINCH_ABILITY[aA] === move.type && atk.hp <= atk.stats.hp / 3) A *= 1.5;
    if (move.type === 'Fire' && this.sides[atkSide].vol.flashFire && aA === 'flashfire') A *= 1.5;
    if (dA === 'heatproof' && move.type === 'Fire') A *= 0.5;
    if (dA === 'thickfat' && (move.type === 'Fire' || move.type === 'Ice')) A *= 0.5;
    if (defKey === 'def' && dA === 'marvelscale' && def.status) D *= 1.5;
    if (defKey === 'spd' && this.flowerGift(defSide)) D *= 1.5;
    if (defKey === 'spd' && w === 'sand' && this.types(defSide).includes('Rock')) D *= 1.5;
    if (defKey === 'def' && w === 'snow' && this.types(defSide).includes('Ice')) D *= 1.5;
    A *= this.itemMul(atkSide, atkKey); D *= this.itemMul(defSide, defKey);
    A = Math.max(1, Math.floor(A)); D = Math.max(1, Math.floor(D));
    let dmg = Math.floor(Math.floor((Math.floor((2 * atk.level) / 5 + 2) * pow * A) / D) / 50) + 2;
    if (spread) dmg *= 0.75;
    if (mw === 'sun') dmg *= move.type === 'Fire' ? 1.5 : move.type === 'Water' ? 0.5 : 1;
    if (mw === 'rain') dmg *= move.type === 'Water' ? 1.5 : move.type === 'Fire' ? 0.5 : 1;
    if (terr && terr !== 'misty' && TERRAIN[terr].type === move.type && this.grounded(atkSide)) dmg *= 1.3;
    if (terr === 'misty' && move.type === 'Dragon' && this.grounded(defSide)) dmg *= 0.5;
    if (terr === 'grassy' && ['earthquake', 'bulldoze'].includes(move.from || move.id) && this.grounded(defSide)) dmg *= 0.5;
    if (crit) dmg *= aA === 'sniper' ? 2.25 : 1.5;
    dmg *= roll == null ? 0.85 + RNG.next() * 0.15 : roll;
    dmg *= this.stab(atkSide, move);
    dmg *= eff;
    if (phys && atk.status === 'brn' && aA !== 'guts' && move.id !== 'facade') dmg *= 0.5;
    // Reflect, Light Screen and Aurora Veil halve damage, or take a third off in double battles (not critical hits; Infiltrator goes through).
    const dc = this.sides[defSide].cond;
    if (!crit && aA !== 'infiltrator' && (dc.auroraveil || (phys && dc.reflect) || (!phys && dc.lightscreen))) dmg *= this.double ? 2 / 3 : 0.5;
    if (aA === 'tintedlens' && eff < 1) dmg *= 2;
    const hold = this.held(atkSide);
    if (boosts(hold, atk, move)) dmg *= 1.2;
    if (hold === 'lifeorb') dmg *= 1.3;
    if (hold === 'expertbelt' && eff > 1) dmg *= 1.2;
    if ((dA === 'filter' || dA === 'solidrock') && eff > 1) dmg *= 0.75;
    if (dA === 'auraguard' && move.contact) dmg *= 0.5;
    if (dA === 'multiscale' && def.hp >= def.stats.hp) dmg *= 0.5;
    if (this.pairAbility(defSide, 'friendguard')) dmg *= 0.75;
    if (resist) dmg *= 0.5;
    return { dmg: Math.max(1, Math.floor(dmg)), eff };
  }
  // Cherrim in the sun makes itself and its partner stronger.
  flowerGift(side) { return this.weather() === 'sun' && this.teamSpots(this.team(side)).some((s) => this.up(s) && this.active(s)._form === 'sunshine' && this.tab(s) === 'flowergift'); }
  // Is this Pokémon's partner in battle with one of these abilities?
  pairAbility(side, ...list) { const a = this.ally(side); return !!a && this.up(a) && list.includes(this.tab(a)); }
  rollCrit(side, tSide, move) {
    if (move.fixed || move.ohko || this.fixedDamage(side, tSide, move) != null) return false;
    if (['shellarmor', 'battlearmor'].includes(this.tab(tSide))) return false;
    const stage = (move.crit || 0) + (this.sides[side].vol.focusEnergy ? 2 : 0) + this.sides[side].vol.critUp + this.sides[side].vol.cheer + (this.ab(side) === 'superluck' ? 1 : 0);
    return stage >= 3 || RNG.next() < CRIT_CHANCE[stage];
  }

  // ----- Turn -----
  turn(action) {
    this.events = [];
    if (this.state === 'over') return this.events;
    if (action.type === 'forfeit' && this.kind === 'trainer') {
      this.forfeited = true;
      this.msg(T('You forfeited the battle!'));
      this.end('lose');
      return this.events;
    }
    if (this.state === 'forceSwitch' || this.state === 'pivot') {
      // A replacement must be a healthy Pokémon on the bench.
      const ok = this.benched('p');
      if (action.type !== 'switch' || !ok.includes(action.idx)) action = { type: 'switch', idx: ok[0] };
    }
    if (this.state === 'forceSwitch') {
      this.switchIn(this.choosing, action.idx);
      if (this.double) { this.fillSpots(); return this.events; }
      if (this.pendingEnemy) { this.pendingEnemy = false; this.sendEnemyReplacement(); }
      this.afterSwitchIns();
      return this.events;
    }
    if (this.state === 'offer') {
      this.answerOffer(action);
      return this.events;
    }
    if (this.state === 'pivot') {
      this.state = 'choose';
      this.doPivot(this.choosing, action.idx);
      this.continueTurn();
      return this.events;
    }

    const f = this.field;
    f.turn++;
    for (const side of this.spots) {
      Object.assign(this.sides[side].vol, { moved: false, flinch: false, protect: null, endure: false, hurt: null,
        hurtThisTurn: false, statsRose: false, statsLowered: false, focusing: false, helped: 0, redirect: null, magicCoat: false });
    }
    if (this.double) { this.doubleTurn(action); return this.events; }
    const pForced = this.forcedAction('p');
    if (pForced) action = pForced;
    else if (action.type === 'move') action = this.rules === 'palace' ? this.palaceAction('p') : this.checkChoice('p', action);
    const eForced = this.forcedAction('e');
    let enemyAction = eForced || this.chooseEnemyAction();
    if (!enemyAction.type) enemyAction = this.rules === 'palace' ? this.palaceAction('e') : this.checkChoice('e', { type: 'move', ...enemyAction });

    // Non-move player actions happen first.
    if (action.type === 'run') {
      if (this.tryRun()) { this.msg(T('Got away safely!')); this.end('run'); return this.events; }
      this.msg(T("Can't escape!"));
    } else if (action.type === 'ball') {
      if (this.throwBall(action.item)) return this.events;
    } else if (action.type === 'item') {
      this.useItem(action.item, action.target);
    } else if (action.type === 'switch') {
      if (this.trapped('p')) {
        this.msg(T`${monName(this.active('p'))} can't be switched out!`);
      } else {
        this.leave('p');
        this.switchIn('p', action.idx);
      }
    }

    // A trainer's switch or healing item, also before any moves.
    const enemyMoves = enemyAction.type === 'move';
    if (enemyAction.type === 'switch') this.enemySwitch(enemyAction.idx);
    else if (enemyAction.type === 'item') this.enemyItem();

    // Mega Evolution, Dynamax and Terastallization happen before anyone moves.
    const pG = action.type === 'move' && !pForced ? action.gimmick : null;
    if (pG && pG !== 'z' && this.canGimmick('p', pG)) this.activate('p', pG);
    if (enemyMoves && !eForced && enemyAction.gimmick && enemyAction.gimmick !== 'z' && this.canGimmick('e', enemyAction.gimmick)) this.activate('e', enemyAction.gimmick);

    // Moves, ordered by priority then speed (Trick Room: slowest first).
    const queue = []; // doubleTurn() does the same for four
    if (action.type === 'move' && this.active('p').hp > 0) queue.push(this.queueEntry('p', action, pG));
    if (enemyMoves && this.active('e').hp > 0) queue.push(this.queueEntry('e', enemyAction, enemyAction.gimmick));
    queue.sort((a, b) => this.entryPrio(b) - this.entryPrio(a) || this.speedOrder(a, b) || (RNG.next() < 0.5 ? -1 : 1));
    this.noteOrder(queue);
    this.beginMoves(queue);
    return this.events;
  }
  beginMoves(queue) {
    // Focus Punch: the user tightens its focus before anyone moves.
    for (const q of queue) {
      const mv = this.entryMove(q);
      if (mv && mv.id === 'focuspunch') { this.sides[q.side].vol.focusing = true; this.msg(T`${this.label(q.side)} is tightening its focus!`); }
    }
    this.queue = queue;
    this.continueTurn();
  }
  // The player can only pick the move it's Encored into; a move it can't use falls back to one it can.
  checkChoice(side, a) {
    const v = this.sides[side].vol;
    if (a.idx >= 0 && v.encore && !this.active(side)._dmax) {
      const i = this.movesOf(side).findIndex((m) => m.id === v.encore.id);
      if (i >= 0) a = { ...a, idx: i };
    }
    if (a.idx >= 0 && this.moveBlock(side, a.idx)) {
      const u = this.usableMoves(side);
      a = { ...a, idx: u.length ? u[0] : -1 };
    }
    return a;
  }
  queueEntry(side, a, gimmick) {
    return { side, uid: this.active(side).uid, idx: a.idx, z: gimmick === 'z', recharge: !!a.recharge, forced: !!a.forced, ...(a.dazed ? { dazed: true } : {}) };
  }
  // The move a queued action will use (for turn order), or null for recharging and doing nothing.
  entryMove(q) {
    const v = this.sides[q.side].vol;
    if (q.recharge || q.dazed) return null;
    if (q.forced) { const c = v.charging || v.lock; return c ? MOVES[c.id] : null; }
    return this.moveFor(q.side, q.idx, q.z ? 'z' : null);
  }
  // Stall: last among the moves with the same priority, also in Trick Room.
  entryPrio(q) { const m = this.entryMove(q); return (m ? this.movePriority(q.side, m) : 0) - (this.ab(q.side) === 'stall' ? 0.1 : 0); }
  speedOrder(a, b) { const d = this.speed(b.side) - this.speed(a.side); return this.field.trickroom ? -d : d; }

  // Runs the rest of the turn: queued moves, then end-of-turn effects, then replacements for fainted Pokémon.
  continueTurn() {
    if (this.runQueue() !== 'done') return;
    this.endOfTurn();
    this.faintCheck();
    if (this.rules === 'arena' && this.state !== 'over') this.arenaTurn();
    if (this.state === 'over') return;
    if (this.rules === 'palace') this.palaceMoods();
    this.raidBurst();
    this.replacements();
  }
  runQueue() {
    while (this.queue.length) {
      if (this.double) this.sortQueue(); // takes out who can't move any more
      const q = this.queue.shift();
      if (!q) break;
      const mon = this.active(q.side);
      if (mon.hp <= 0 || mon.uid !== q.uid) continue; // fainted, or switched out before its turn
      const mv = this.entryMove(q);
      if (mv && this.targetsFoe(mv) && this.active(this.foe(q.side)).hp <= 0 && !(this.double && q.target === this.ally(q.side) && this.up(q.target))) continue; // nothing to hit
      this.moldBreaking = this.breaker(q.side);
      const told = this.events.length;
      try { this.useMove(q.side, q); } finally { this.moldBreaking = null; this.flingItem = null; }
      if (this.rules === 'arena') this.arenaNote(q.side, this.events.slice(told));
      this.faintCheck();
      if (this.state === 'over') return 'over';
      this.checkPrimal(); this.updateForms();
      if (this.state === 'pivot') return 'pivot';
    }
    return 'done';
  }

  // Announces fainted Pokémon (and awards XP) right away. Ends the battle when one side has no one left.
  faintCheck() {
    if (this.state === 'over') return;
    for (const side of [...this.teamSpots('e'), ...this.teamSpots('p')]) {
      const mon = this.active(side);
      if (mon.hp > 0 || mon._fainted) continue;
      mon._fainted = true;
      this.endDynamax(side, true);
      const v = this.sides[side].vol;
      if (v.invuln) this.push({ t: 'hide', side, on: false });
      if (v.sub) this.push({ t: 'sub', side, on: false });
      this.dropGuise(side);
      Object.assign(v, { charging: null, invuln: null, lock: null, recharge: false, sub: 0 });
      this.msg(T`${this.label(side)} fainted!`);
      this.push({ t: 'faint', side });
      this.sides[side].cond.faintedTurn = this.field.turn;
      if (this.team(side) === 'e') this.awardXp(mon);
    }
    this.checkPrimal();
    const pLeft = this.sides.p.party.some((m) => m.hp > 0), eLeft = this.sides.e.party.some((m) => m.hp > 0);
    if (!eLeft && !pLeft) this.end(this.team(this.lastActor) === 'p' ? 'lose' : 'win'); // the side whose move did it loses
    else if (!eLeft) this.end('win');
    else if (!pLeft) { this.msg(T('You have no more Pokémon that can fight!')); this.end('lose'); }
  }
  // At the end of a turn: you pick a replacement first, then the trainer sends its next Pokémon.
  replacements() {
    if (this.double) { this.fillSpots(); return; }
    const pDown = this.active('p').hp <= 0, eDown = this.active('e').hp <= 0;
    if (this.rules === 'arena' && (pDown || eDown)) { // the next in line comes in, without asking
      if (pDown) this.switchIn('p', this.benched('p')[0]);
      if (eDown) this.switchIn('e', this.benched('e')[0]);
      this.afterSwitchIns();
      this.arenaStart();
      return;
    }
    if (pDown) { this.state = 'forceSwitch'; this.pendingEnemy = eDown; return; }
    // Easy mode: you may switch first. The trainer has already made up its mind, so it can't react to your choice.
    if (eDown && this.easy && this.benched('p').length) { this.nextFoe = this.pickSendOut(); this.state = 'offer'; return; }
    if (eDown) this.sendEnemyReplacement();
    this.afterSwitchIns();
  }
  // Easy mode: both sides' Pokémon are out before any hazards and abilities work, so Intimidate hits the new foe.
  answerOffer(action) {
    const sides = ['e'];
    if (action.type === 'switch' && this.benched('p').includes(action.idx)) {
      this.leave('p');
      this.placeIn('p', action.idx);
      sides.push('p');
    }
    this.placeIn('e', this.nextFoe);
    this.nextFoe = -1;
    sides.sort((a, b) => this.speed(b) - this.speed(a));
    for (const side of sides) if (this.active(side).hp > 0) this.entryEffects(side);
    this.afterSwitchIns();
  }
  sendEnemyReplacement() { this.switchIn('e', this.pickSendOut()); }
  // Entry hazards can knock out the Pokémon that just came in.
  afterSwitchIns() {
    this.faintCheck();
    if (this.state === 'over') return;
    if (this.active('p').hp <= 0 || this.active('e').hp <= 0) { this.replacements(); return; }
    this.state = 'choose';
  }

  // HP loss that isn't from an attack; Magic Guard blocks it. Returns the amount lost.
  indirect(side, amount, text) {
    const mon = this.active(side);
    if (mon.hp <= 0 || this.ab(side) === 'magicguard') return 0;
    const d = Math.min(mon.hp, Math.max(1, Math.floor(this.raidShare(mon, amount))));
    mon.hp -= d;
    if (text) this.msg(text);
    this.hpEvent(side);
    this.berryCheck(side);
    return d;
  }
  // HP the Pokémon pays itself (Belly Drum, Substitute, Curse): Magic Guard doesn't stop it.
  payHp(side, amount) {
    const mon = this.active(side);
    mon.hp = Math.max(0, mon.hp - Math.floor(amount));
    this.hpEvent(side);
  }
  heal(side, amount, text) {
    const mon = this.active(side);
    if (mon.hp <= 0 || mon.hp >= mon.stats.hp || this.sides[side].vol.healBlock) return 0;
    const h = Math.min(mon.stats.hp - mon.hp, Math.max(1, Math.floor(this.raidShare(mon, amount))));
    mon.hp += h;
    if (text) this.msg(text);
    this.hpEvent(side);
    return h;
  }
  cureStatus(side, text) {
    const mon = this.active(side);
    if (!mon.status) return;
    const what = T(STATUS_NAME[mon.status]);
    mon.status = null; mon.slp = 0;
    this.msg(text || T`${this.label(side)}'s ${what} was cured!`);
    this.push({ t: 'refresh' });
  }

  endOfTurn() {
    const alive = () => this.spots.filter((s) => this.active(s).hp > 0);
    const f = this.field, w = this.weather();
    // Future Sight lands.
    for (const side of this.spots) {
      const c = this.spotCond(side);
      if (!c.future || --c.future.turns > 0) continue;
      const fu = c.future;
      c.future = null;
      if (this.active(side).hp <= 0) continue;
      const { type = 'Psychic', move: from = 'futuresight' } = fu;
      this.msg(from === 'futuresight' ? T`${this.label(side)} took the Future Sight attack!` : T`${this.label(side)} took the ${MOVES[from].name} attack!`);
      const eff = typeEffectiveness(type, this.types(side));
      if (eff === 0 || (eff <= 1 && this.ab(side) === 'wonderguard')) { this.msg(T`It doesn't affect ${this.lower(side)}...`); continue; }
      const mon = this.active(side), v = this.sides[side].vol;
      const dmg = Math.max(1, Math.floor(fu.dmg * eff));
      if (v.sub) {
        v.sub = Math.max(0, v.sub - dmg);
        this.msg(T`The substitute took damage for ${this.lower(side)}!`);
        if (!v.sub) { this.msg(T`${this.label(side)}'s substitute faded!`); this.push({ t: 'sub', side, on: false }); }
        continue;
      }
      mon.hp = Math.max(0, mon.hp - dmg);
      this.push({ t: 'hit', side, eff, crit: false, move: from, mtype: type, mcat: 'S', big: false });
      this.hpEvent(side);
      if (eff > 1) this.msg(T("It's super effective!")); else if (eff < 1) this.msg(T("It's not very effective..."));
      this.berryCheck(side);
    }
    // Weather damage, then weather countdown.
    if (f.weather === 'sand' || f.weather === 'hail') {
      this.msg(WEATHER[f.weather].tick);
      if (w) {
        for (const side of alive()) {
          const types = this.types(side), a = this.ab(side);
          if (this.sides[side].vol.invuln === 'dig' || this.sides[side].vol.invuln === 'dive') continue;
          const immune = a === 'overcoat' || (w === 'sand'
            ? types.some((t) => ['Rock', 'Ground', 'Steel'].includes(t)) || ['sandveil', 'sandrush', 'sandforce'].includes(a)
            : types.includes('Ice') || ['icebody', 'snowcloak', 'slushrush'].includes(a));
          if (immune) continue;
          this.indirect(side, this.active(side).stats.hp / 16, w === 'sand' ? T`${this.label(side)} is buffeted by the sandstorm!` : T`${this.label(side)} is pelted by hail!`);
        }
      }
    }
    // Weather abilities.
    for (const side of alive()) {
      const a = this.ab(side), max = this.active(side).stats.hp;
      if ((a === 'raindish' && w === 'rain') || (a === 'icebody' && (w === 'hail' || w === 'snow')) || (a === 'dryskin' && w === 'rain')) {
        if (this.active(side).hp < max && !this.sides[side].vol.healBlock) { this.showAbility(side); this.heal(side, max / (a === 'dryskin' ? 8 : 16), T`${this.label(side)} restored HP.`); }
      } else if ((a === 'dryskin' || a === 'solarpower') && w === 'sun') {
        if (this.ab(side) !== 'magicguard') { this.showAbility(side); this.indirect(side, max / 8, T`${this.label(side)} was hurt by the harsh sunlight!`); }
      }
    }
    if (f.weather && !f.primal && --f.weatherTurns <= 0) { this.msg(WEATHER[f.weather].end); f.weather = null; this.fieldEvent(); }
    this.updateForms();
    // Wish comes true.
    for (const side of this.spots) {
      const c = this.spotCond(side);
      if (!c.wish || --c.wish.turns > 0) continue;
      const { hp, name } = c.wish;
      c.wish = null;
      if (this.active(side).hp > 0) this.heal(side, hp, T`${name}'s wish came true!`);
    }
    // Grassy Terrain heals grounded Pokémon.
    if (f.terrain === 'grassy') {
      for (const side of alive()) {
        if (this.grounded(side)) this.heal(side, this.active(side).stats.hp / 16, T`${this.label(side)}'s HP was restored by the Grassy Terrain.`);
      }
    }
    for (const side of alive()) {
      if (this.held(side) !== 'leftovers') continue;
      if (this.heal(side, this.baseMax(side) / 16, T`${this.label(side)} restored a little HP using its Leftovers!`)) this.noteItem(side);
    }
    // G-Max Vine Lash, Wildfire and Cannonade hurt Pokémon of any other type for four turns.
    for (const side of ['p', 'e']) {
      const c = this.sides[side].cond;
      if (!c.lash) continue;
      const { type, name } = c.lash;
      for (const s of this.teamSpots(side)) {
        if (this.active(s).hp > 0 && !this.types(s).includes(type)) this.indirect(s, this.active(s).stats.hp / 6, T`${this.label(s)} is hurt by ${name}!`);
      }
      if (--c.lash.turns <= 0) { c.lash = null; this.msg(T`${this.SideName(side)} was freed from ${name}!`); }
    }
    // Aqua Ring and Ingrain restore HP; Leech Seed drains it.
    for (const side of alive()) {
      const v = this.sides[side].vol, max = this.active(side).stats.hp;
      if (v.aquaRing) this.heal(side, max / 16, T`A veil of water restored ${this.lower(side)}'s HP!`);
      if (v.ingrain) this.heal(side, max / 16, T`${this.label(side)} absorbed nutrients with its roots!`);
    }
    for (const side of alive()) {
      const o = this.double ? this.sides[side].vol.leechSeed : this.foe(side); // whoever is in the spot it was sown from
      if (!this.sides[side].vol.leechSeed || this.active(o).hp <= 0) continue;
      const d = this.indirect(side, this.active(side).stats.hp / 8, T`${this.label(side)}'s health is sapped by Leech Seed!`);
      if (d <= 0) continue;
      if (this.ab(side) === 'liquidooze') { this.showAbility(side); this.indirect(o, d, T`${this.label(o)} sucked up the liquid ooze!`); }
      else this.heal(o, d);
    }
    // Healer, Shed Skin and Hydration.
    for (const side of alive()) {
      const a = this.ab(side), mon = this.active(side), pal = this.ally(side);
      if (a === 'healer' && pal && this.up(pal) && this.active(pal).status && RNG.chance(30)) { this.showAbility(side); this.cureStatus(pal); }
      if (mon.status && ((a === 'shedskin' && RNG.chance(33.3)) || (a === 'hydration' && w === 'rain'))) { this.showAbility(side); this.cureStatus(side); }
    }
    // Burn and poison (bad poison hurts more each turn: 1/16, 2/16, 3/16...).
    for (const side of alive()) {
      const mon = this.active(side), v = this.sides[side].vol;
      if ((mon.status === 'psn' || mon.status === 'tox') && this.ab(side) === 'poisonheal') {
        if (mon.status === 'tox') v.toxCount = Math.min(15, v.toxCount + 1);
        if (mon.hp < mon.stats.hp && !v.healBlock) { this.showAbility(side); this.heal(side, mon.stats.hp / 8, T`${this.label(side)} restored HP.`); }
      } else if (mon.status === 'brn') this.indirect(side, mon.stats.hp / (this.ab(side) === 'heatproof' ? 32 : 16), T`${this.label(side)} is hurt by its burn!`);
      else if (mon.status === 'psn') this.indirect(side, mon.stats.hp / 8, T`${this.label(side)} is hurt by poison!`);
      else if (mon.status === 'tox') {
        v.toxCount = Math.min(15, v.toxCount + 1);
        this.indirect(side, (mon.stats.hp * v.toxCount) / 16, T`${this.label(side)} is hurt by poison!`);
      }
    }
    // Curse and binding moves.
    for (const side of alive()) {
      if (this.sides[side].vol.curse) this.indirect(side, this.active(side).stats.hp / 4, T`${this.label(side)} is afflicted by the curse!`);
    }
    for (const side of alive()) {
      const v = this.sides[side].vol;
      if (!v.bound) continue;
      if (--v.bound.turns <= 0) { this.msg(T`${this.label(side)} was freed from ${v.bound.name}!`); v.bound = null; }
      else this.indirect(side, this.active(side).stats.hp / 8, T`${this.label(side)} is hurt by ${v.bound.name}!`);
    }
    // Bad Dreams hurts foes that sleep.
    for (const side of alive()) {
      const foes = this.ab(side) === 'baddreams' ? this.foes(side).filter((s) => this.up(s) && this.active(s).status === 'slp' && this.ab(s) !== 'magicguard') : [];
      if (foes.length) this.showAbility(side);
      for (const s of foes) this.indirect(s, this.active(s).stats.hp / 8, T`${this.label(s)} is tormented!`);
    }
    // Speed Boost (not on the turn it came in), Moody and Slow Start.
    for (const side of alive()) {
      const v = this.sides[side].vol, a = this.ab(side), keys = ['atk', 'def', 'spa', 'spd', 'spe'];
      if (v.slowStart && --v.slowStart === 0 && a === 'slowstart') this.msg(T`${this.label(side)} finally got its act together!`);
      if (a === 'speedboost' && v.since < f.turn && v.stages.spe < 6) { this.showAbility(side); this.changeStats(side, { spe: 1 }); }
      if (a === 'moody') {
        const up = keys.filter((k) => v.stages[k] < 6), u = up.length ? RNG.pick(up) : null;
        const down = keys.filter((k) => k !== u && v.stages[k] > -6), d = down.length ? RNG.pick(down) : null;
        if (u || d) { this.showAbility(side); this.changeStats(side, { ...(u ? { [u]: 2 } : {}), ...(d ? { [d]: -1 } : {}) }); }
      }
    }
    // Harvest regrows an eaten berry.
    for (const side of alive()) {
      const mon = this.active(side);
      if (this.ab(side) === 'harvest' && !mon.item && mon._eaten && ITEMS[mon._eaten].kind === 'berry' && (w === 'sun' || RNG.chance(50))) {
        mon.item = mon._eaten; delete mon._eaten;
        this.showAbility(side);
        this.msg(T`${this.label(side)} harvested one ${ITEMS[mon.item].name}!`);
        this.berryCheck(side);
      }
    }
    // Effects that wear off.
    for (const side of alive()) {
      const v = this.sides[side].vol, L = this.label(side);
      if (v.disabled && --v.disabled.turns <= 0) { v.disabled = null; this.msg(T`${L}'s move is no longer disabled!`); }
      if (v.taunt && --v.taunt <= 0) { v.taunt = 0; this.msg(T`${L} shook off the taunt!`); }
      if (v.encore) {
        const slot = this.movesOf(side).find((m) => m.id === v.encore.id);
        if (--v.encore.turns <= 0 || !slot || slot.pp <= 0) { v.encore = null; this.msg(T`${L}'s encore ended!`); }
      }
      if (v.magnetRise && --v.magnetRise <= 0) { v.magnetRise = 0; this.msg(T`${L}'s electromagnetism wore off!`); }
      if (v.healBlock && --v.healBlock <= 0) { v.healBlock = 0; this.msg(T`${L}'s Heal Block wore off!`); }
      if (v.throatChop) v.throatChop--;
      if (v.lockOn) v.lockOn--;
      if (v.yawn && --v.yawn <= 0) { v.yawn = 0; if (this.canStatus(side, 'slp')) this.inflict(side, 'slp', false); }
    }
    // Perish Song counts down.
    for (const side of alive()) {
      const v = this.sides[side].vol;
      if (!v.perish) continue;
      v.perish--;
      this.msg(T`${this.label(side)}'s perish count fell to ${v.perish}.`);
      if (v.perish <= 0) { this.active(side).hp = 0; this.hpEvent(side); }
    }
    // Uproar keeps everyone awake.
    if (this.uproarActive()) {
      for (const side of alive()) {
        if (this.active(side).status === 'slp' && this.ab(side) !== 'soundproof') this.cureStatus(side, T`The uproar woke up ${this.lower(side)}!`);
      }
    }
    // Dynamax wears off after three turns.
    for (const side of alive()) {
      const mon = this.active(side);
      if (mon._dmax && --mon._dmax.turns <= 0) this.endDynamax(side);
    }
    // Screens, Tailwind, Safeguard and Mist; Gravity, Trick Room, Wonder Room and Magic Room.
    const SIDE_END = { reflect: (t) => T`${t}'s Reflect wore off!`, lightscreen: (t) => T`${t}'s Light Screen wore off!`,
      auroraveil: (t) => T`${t}'s Aurora Veil wore off!`,
      safeguard: (t) => T`${t} is no longer protected by Safeguard!`, mist: (t) => T`${t} is no longer protected by mist!`,
      tailwind: (t) => T`${t}'s Tailwind petered out!` };
    for (const side of ['p', 'e']) {
      const c = this.sides[side].cond;
      for (const key of Object.keys(SIDE_END)) if (c[key] && --c[key] <= 0) { c[key] = 0; this.msg(SIDE_END[key](this.SideName(side))); }
      c.quickguard = false; c.wideguard = false; c.craftyshield = false;
    }
    if (f.gravity && --f.gravity <= 0) { f.gravity = 0; this.msg(T('Gravity returned to normal!')); }
    if (f.trickroom && --f.trickroom <= 0) { f.trickroom = 0; this.msg(T('The twisted dimensions returned to normal!')); }
    if (f.wonderroom && --f.wonderroom <= 0) { f.wonderroom = 0; this.msg(T('Wonder Room wore off, and Defense and Sp. Def stats returned to normal!')); }
    if (f.magicroom && --f.magicroom <= 0) { f.magicroom = 0; this.msg(T('Magic Room wore off, and held items\' effects returned to normal!')); }
    if (f.watersport && --f.watersport <= 0) { f.watersport = 0; this.msg(T('The effects of Water Sport have faded.')); }
    if (f.terrain && --f.terrainTurns <= 0) { this.msg(TERRAIN[f.terrain].end); f.terrain = null; this.fieldEvent(); }
    for (const side of this.spots) this.sides[side].vol.roost = false;
    this.zenModes();
  }
  uproarActive() {
    return this.spots.some((s) => this.active(s).hp > 0 && this.sides[s].vol.lock && this.sides[s].vol.lock.kind === 'uproar');
  }

  end(result) {
    this.result = result;
    this.state = 'over';
    this.queue = [];
    for (const m of this.sides.p.party) delete m._fainted;
    // Items your Pokémon lost to Knock Off, Trick or Thief come back; ones they used up don't.
    for (const m of this.sides.p.party) {
      if (!this.startItems.has(m.uid) || this.consumed.has(m.uid) || this.kept.has(m.uid)) continue;
      m.item = this.startItems.get(m.uid);
    }
    if (!this.keepForms) this.revertAll();
  }
  // The UI sets keepForms so the last messages still show Mega forms etc., then calls this itself.
  revertAll() { for (const m of [...this.sides.p.party, ...this.sides.e.party]) Battle.revert(m); }

  awardXp(defeated) {
    const { mult, share, cap, none } = this.xp;
    if (none) return;
    const total = Math.max(1, Math.floor(xpYield(defeated, this.kind === 'trainer') * mult));
    const party = this.sides.p.party;
    const lead = this.active('p');
    for (const mon of party) {
      if (mon.hp <= 0) continue;
      gainEvs(mon, defeated.id); // the whole party trains, also at the level cap
      if (mon.level >= 100) continue;
      const fought = mon === lead || this.participants.has(mon.uid);
      if (mon.level >= cap) {
        if (fought && !this.capNoted.has(mon.uid)) {
          this.capNoted.add(mon.uid);
          this.msg(T`${monName(mon)} is at the level cap (Lv ${cap}). Earn the next badge to raise it.`);
        }
        continue;
      }
      let amount = fought || share ? total : Math.floor(total / 2);
      if (mon.item && ITEMS[mon.item].xpBoost) amount = Math.floor(amount * ITEMS[mon.item].xpBoost);
      const before = mon.xp;
      const evs = gainXp(mon, amount, cap);
      if (fought) this.msg(T`${monName(mon)} gained ${mon.xp - before} Exp. Points!`);
      for (const ev of evs) {
        if (ev.levelUp) this.msg(T`${monName(mon)} grew to level ${ev.levelUp}!`);
        if (ev.learn) this.msg(T`${monName(mon)} learned ${MOVES[ev.learn].name}!`);
        if (ev.learnPending) this.pendingLearn.push({ mon, move: ev.learnPending });
      }
    }
    if (party.some((m) => m !== lead && m.hp > 0 && !this.participants.has(m.uid))) this.msg(T('The rest of your team gained Exp. Points too.'));
    this.push({ t: 'refresh' });
  }

  // ----- Switching -----
  // Regenerator and Natural Cure act when a Pokémon is withdrawn.
  switchOut(side) {
    const a = this.ab(side), mon = this.active(side);
    if (mon.hp <= 0) return;
    if (a === 'regenerator') mon.hp = Math.min(mon.stats.hp, mon.hp + Math.floor(mon.stats.hp / 3));
    if (a === 'naturalcure' && mon.status) { mon.status = null; mon.slp = 0; }
  }
  // carry: effects handed over by Baton Pass. dragged: pulled in by Roar, Whirlwind or Dragon Tail.
  switchIn(side, idx, carry = null, dragged = false) {
    this.placeIn(side, idx, carry, dragged);
    this.entryEffects(side);
  }
  // A Pokémon comes out; hazards and abilities (entryEffects) are still to come.
  placeIn(side, idx, carry = null, dragged = false) {
    const s = this.sides[side];
    const hadGas = this.rawAbility(side) === 'neutralizinggas';
    this.setForm(this.active(side), null);
    s.active = idx;
    this.setForm(this.active(side), null);
    s.vol = this.freshVol();
    if (carry) Object.assign(s.vol, carry);
    if (s.vol.powerTrick) { const { atk, def } = this.active(side).stats; s.vol.raw = { atk: def, def: atk }; } // passed on by Baton Pass
    // Infatuation, binding and Block end when the Pokémon that caused them leaves.
    if (this.double) this.forget(side); else Object.assign(this.sides[this.foe(side)].vol, { attract: false, bound: null, blocked: false });
    const mon = this.active(side);
    delete mon._fainted;
    this.checkPrimal();
    if (hadGas && this.rawAbility(side) !== 'neutralizinggas') {
      this.msg(T('The effects of the neutralizing gas wore off!'));
      for (const s of this.others(side)) this.onEntry(s);
    }
    if (this.team(side) === 'p') { this.participants.add(mon.uid); this.seen.out.add(mon.uid); }
    this.disguise(side);
    const name = this.shownName(side), { guise } = s.vol;
    if (dragged) this.msg(T`${name} was dragged out!`);
    else if (this.team(side) === 'p') this.msg(T`Go, ${name}!`);
    else this.msg(T`${this.trainer ? this.trainer.title : T('The foe')} sent out ${name}!`);
    this.push({ t: 'send', side, mon, ...(guise ? { guise } : {}) });
    if (s.vol.sub) this.push({ t: 'sub', side, on: true });
  }
  // Healing Wish, then entry hazards, then abilities and berries.
  entryEffects(side) {
    const c = this.spotCond(side), mon = this.active(side);
    if (c.healingwish && (mon.hp < mon.stats.hp || mon.status)) {
      c.healingwish = false;
      mon.hp = mon.stats.hp; mon.status = null; mon.slp = 0;
      this.msg(T`The healing wish came true for ${this.lower(side)}!`);
      this.hpEvent(side); this.push({ t: 'refresh' });
    }
    if (c.lunardance && (mon.hp < mon.stats.hp || mon.status || mon.moves.some((m) => m.pp < MOVES[m.id].pp))) {
      c.lunardance = false;
      mon.hp = mon.stats.hp; mon.status = null; mon.slp = 0;
      mon.moves = mon.moves.map((m) => ({ ...m, pp: MOVES[m.id].pp }));
      this.msg(T`${this.label(side)} became cloaked in mystical moonlight!`);
      this.hpEvent(side); this.push({ t: 'refresh' });
    }
    if (c.zheal) {
      c.zheal = false;
      if (mon.hp < mon.stats.hp) { mon.hp = mon.stats.hp; this.msg(T`${this.label(side)}'s HP was restored by the Z-Power!`); this.hpEvent(side); }
    }
    this.hazards(side);
    if (mon.hp > 0) { this.onEntry(side); this.berryCheck(side); }
    this.updateForms();
  }
  hazards(side) {
    const c = this.sides[side].cond, mon = this.active(side);
    if (c.stealthrock) {
      const eff = typeEffectiveness('Rock', this.types(side));
      this.indirect(side, (mon.stats.hp * eff) / 8, T`Pointed stones dug into ${this.lower(side)}!`);
    }
    if (mon.hp <= 0 || !this.grounded(side)) return;
    if (c.spikes) this.indirect(side, mon.stats.hp / [0, 8, 6, 4][c.spikes], T`${this.label(side)} is hurt by the spikes!`);
    if (c.stickyweb && mon.hp > 0) {
      this.msg(T`${this.label(side)} was caught in a sticky web!`);
      this.changeStats(side, { spe: -1 }, { by: this.foe(side) });
    }
    if (c.toxicspikes && mon.hp > 0) {
      if (this.types(side).includes('Poison')) {
        c.toxicspikes = 0;
        this.msg(T`The poison spikes disappeared from the ground around ${this.sideName(side)}!`);
      } else if (this.canStatus(side, 'psn', this.foe(side))) this.inflict(side, c.toxicspikes >= 2 ? 'tox' : 'psn', false, this.foe(side));
    }
  }
  // What Baton Pass hands over.
  batonData(side) {
    const v = this.sides[side].vol, out = {};
    for (const k of BATON_KEYS) out[k] = k === 'stages' ? { ...v.stages } : v[k];
    return out;
  }
  // U-turn, Volt Switch, Flip Turn, Baton Pass, Teleport: the user goes back and a teammate comes in.
  doPivot(side, idx) {
    const pass = this.pivot && this.pivot.pass;
    this.pivot = null;
    this.choosing = 'p';
    // Shed Tail leaves a substitute with a quarter of the user's HP behind.
    const carry = pass === 'shed' ? { sub: Math.max(1, Math.floor(this.baseMax(side) / 4)) } : pass ? this.batonData(side) : null;
    this.leave(side);
    this.switchIn(side, idx, carry);
  }
  // The active Pokémon goes back to its ball.
  leave(side) {
    if (this.team(side) === 'p') this.msg(T`${this.shownName(side)}, come back!`);
    else this.msg(T`${this.trainer ? this.trainer.title : T('The foe')} withdrew ${this.shownName(side)}!`);
    this.endDynamax(side, true);
    this.switchOut(side);
    this.push({ t: 'recall', side });
  }
  // Starts a pivot. The player picks who comes in (state 'pivot'); the trainer picks at once.
  startPivot(side, pass) {
    if (!this.benched(side).length) return false;
    this.faintCheck();
    if (this.state === 'over') return true;
    this.pivot = { pass };
    if (this.team(side) === 'p') { this.state = 'pivot'; this.choosing = side; }
    else this.doPivot(side, this.pickSendOut(true, side));
    return true;
  }
  // Roar, Whirlwind, Dragon Tail: drag a random teammate of the target in. In the wild, the battle ends.
  dragOut(side, tSide, statusMove) {
    const t = this.active(tSide), tv = this.sides[tSide].vol;
    if (t.hp <= 0) return !statusMove;
    if (t._dmax) { if (statusMove) this.msg(T('The move was blocked by the power of Dynamax!')); return statusMove ? 'quiet' : true; }
    if (tv.ingrain) { if (statusMove) this.msg(T`${this.label(tSide)} anchored itself with its roots!`); return statusMove ? 'quiet' : true; }
    if (this.tab(tSide) === 'suctioncups') { this.showAbility(tSide, 'suctioncups'); this.msg(T`${this.label(tSide)} is anchored in place with its suction cups!`); return statusMove ? 'quiet' : true; }
    if (this.kind === 'wild') {
      this.msg(this.team(tSide) === 'e' ? T`${this.label(tSide)} fled!` : T`${monName(t)} was blown away! The battle ended.`);
      this.end('run');
      return true;
    }
    const options = this.benched(tSide);
    if (!options.length) return !statusMove;
    this.switchOut(tSide);
    this.endDynamax(tSide, true);
    this.push({ t: 'recall', side: tSide });
    this.switchIn(tSide, RNG.pick(options), null, true);
    return true;
  }

  tryRun() {
    if (this.kind !== 'wild') return false;
    const mine = this.teamSpots('p').filter((s) => this.up(s)), theirs = this.teamSpots('e').filter((s) => this.up(s));
    if (mine.some((s) => this.ab(s) === 'runaway')) return true;
    if (mine.some((s) => this.trapped(s))) return false;
    this.runAttempts++;
    const fastest = (list) => Math.max(...list.map((s) => this.speed(s))), ps = fastest(mine), es = fastest(theirs);
    if (ps >= es) return true;
    return RNG.next() * 256 < (ps * 128) / es + 30 * this.runAttempts;
  }

  // You can't aim a Poké Ball while two wild Pokémon are there.
  canThrow() { return !this.double || this.teamSpots('e').filter((s) => this.up(s)).length === 1; }
  throwBall(itemId) {
    const item = ITEMS[itemId];
    if (!this.canThrow()) { this.msg(T("It's no good! It's impossible to aim when there are two Pokémon!")); return false; }
    this.bag[itemId]--;
    const spot = this.teamSpots('e').find((s) => this.up(s)) || 'e', target = this.active(spot);
    this.msg(T`You threw a ${item.name}!`);
    const { caught, shakes, critical } = tryCatch(target, item.ball, this.catching);
    if (caught) target.ball = itemId; // it keeps this ball (ballOf)
    this.push({ t: 'catch', caught, shakes, critical, ball: itemId, ...(this.double ? { side: spot } : {}) });
    if (caught) {
      this.msg(T`Gotcha! ${monName(target)} was caught!`);
      this.end('caught');
      return true;
    }
    this.msg([T('Oh no! The Pokémon broke free!'), T('Aww! It appeared to be caught!'), T('Argh! Almost had it!'), T('Gah! It was so close, too!')][shakes]);
    return false;
  }

  useItem(itemId, targetIdx) {
    const item = ITEMS[itemId];
    const mon = this.sides.p.party[targetIdx];
    this.bag[itemId]--;
    this.msg(T`You used a ${item.name} on ${monName(mon)}.`);
    if (item.kind === 'heal') {
      const before = mon.hp;
      mon.hp = Math.min(mon.stats.hp, mon.hp + item.heal);
      this.msg(T`${monName(mon)} recovered ${mon.hp - before} HP.`);
    } else if (item.kind === 'cure') {
      mon.status = null; mon.slp = 0;
      if (item.confusion) for (const s of this.teamSpots('p')) if (mon === this.active(s)) this.sides[s].vol.confused = 0;
      this.msg(T`${monName(mon)} is cured!`);
    } else if (item.kind === 'revive') {
      mon.hp = Math.floor(mon.stats.hp / 2);
      this.msg(T`${monName(mon)} was revived!`);
    }
    for (const s of this.teamSpots('p')) if (mon === this.active(s)) this.hpEvent(s);
    this.push({ t: 'refresh' });
  }

  // ----- Held items and berries -----
  // how: 'used' (eaten or flung by its holder: Recycle and Harvest can bring it back), 'gone' (eaten by
  // another Pokémon or burned up), 'taken' (Knock Off, Thief: it comes back after the battle).
  loseItem(side, how) {
    const mon = this.active(side);
    if (how === 'used') mon._eaten = mon.item;
    if (how !== 'taken') this.consumed.add(mon.uid);
    mon.item = null;
    this.sides[side].vol.unburden = true;
    this.sides[side].vol.choice = null;
  }
  canEatBerry(side) {
    return !this.foes(side).some((f) => this.ab(f) === 'unnerve' && this.active(f).hp > 0);
  }
  eatBerry(side) {
    const mon = this.active(side);
    const name = ITEMS[mon.item].name;
    this.ateBerry.add(mon.uid);
    this.loseItem(side, 'used');
    return name;
  }
  // HP, status and pinch berries: eaten as soon as their condition is met.
  berryCheck(side) {
    const mon = this.active(side), it = ITEMS[this.held(side)], v = this.sides[side].vol;
    if (!it || it.kind !== 'berry' || mon.hp <= 0 || !this.canEatBerry(side)) return;
    if (it.heal || it.healFrac) {
      if (mon.hp > mon.stats.hp / 2 || v.healBlock) return;
      const name = this.eatBerry(side);
      this.heal(side, it.heal || mon.stats.hp * it.healFrac, T`${this.label(side)} restored its health using its ${name}!`);
    } else if (it.cure) {
      const st = mon.status;
      const hit = (it.cure === 'any' && (st || v.confused)) || it.cure === st || (it.cure === 'psn' && st === 'tox') || (it.cure === 'conf' && v.confused);
      if (!hit) return;
      const name = this.eatBerry(side);
      if (it.cure === 'conf' || (it.cure === 'any' && v.confused)) { v.confused = 0; }
      if (it.cure !== 'conf' && st) { mon.status = null; mon.slp = 0; }
      this.msg(T`${this.label(side)}'s ${name} cured its ${it.cure === 'conf' ? T('confusion') : T('status')}!`);
      this.push({ t: 'refresh' });
    } else if (it.pinch) {
      if (mon.hp > mon.stats.hp / (this.ab(side) === 'gluttony' ? 2 : 4) || v.stages[it.pinch] >= 6) return;
      const name = this.eatBerry(side);
      this.msg(T`${this.label(side)} ate its ${name}!`);
      this.changeStats(side, { [it.pinch]: 1 });
    }
  }
  // A berry's effect without its usual condition (Bug Bite, Pluck, Fling).
  berryEffect(side, itemId) {
    const it = ITEMS[itemId], mon = this.active(side), v = this.sides[side].vol;
    if (!it || it.kind !== 'berry' || mon.hp <= 0) return;
    if (it.heal || it.healFrac) this.heal(side, it.heal || mon.stats.hp * it.healFrac, T`${this.label(side)} restored its health!`);
    else if (it.cure) {
      if ((it.cure === 'conf' || it.cure === 'any') && v.confused) { v.confused = 0; this.msg(T`${this.label(side)} snapped out of its confusion!`); this.push({ t: 'refresh' }); }
      if (it.cure !== 'conf' && mon.status && (it.cure === 'any' || it.cure === mon.status || (it.cure === 'psn' && mon.status === 'tox'))) this.cureStatus(side);
    } else if (it.pinch) this.changeStats(side, { [it.pinch]: 1 });
  }
  // A type-resist berry about to weaken a hit. Returns true if it was eaten.
  resistBerry(tSide, move, eff) {
    const it = ITEMS[this.held(tSide)];
    if (!it || it.kind !== 'berry' || !it.resist || move.typeless || move.type !== it.resist) return false;
    if (it.resist !== 'Normal' && eff <= 1) return false;
    if (!this.canEatBerry(tSide)) return false;
    const name = this.eatBerry(tSide);
    this.msg(T`The ${name} weakened the damage to ${this.lower(tSide)}!`);
    return true;
  }

  // ----- Status conditions and stat changes -----
  // Why `side` can't get status `s` right now: 'type', 'ability', 'terrain', 'uproar', 'safeguard', 'has' — or null.
  // by: the side causing it (Safeguard only stops the foe). ignoreHas: ignore a status it already has (Rest).
  statusBlock(side, s, by = null, ignoreHas = false) {
    const mon = this.active(side), types = this.types(side), a = this.tab(side);
    const psn = s === 'psn' || s === 'tox';
    if (mon.status && !ignoreHas) return 'has';
    if ((s === 'brn' && types.includes('Fire')) || (psn && (types.includes('Poison') || types.includes('Steel'))) ||
      (s === 'par' && types.includes('Electric')) || (s === 'frz' && (types.includes('Ice') || this.weather() === 'sun'))) return 'type';
    if ((s === 'par' && a === 'limber') || (s === 'slp' && (a === 'insomnia' || a === 'vitalspirit')) || (psn && a === 'immunity') ||
      (s === 'brn' && a === 'waterveil') || (s === 'frz' && a === 'magmaarmor') || (a === 'leafguard' && this.weather() === 'sun')) return 'ability';
    if (s === 'slp' && this.uproarActive()) return 'uproar';
    if (by && by !== side && this.sides[side].cond.safeguard && this.ab(by) !== 'infiltrator') return 'safeguard';
    if (this.grounded(side) && (this.field.terrain === 'misty' || (s === 'slp' && this.field.terrain === 'electric'))) return 'terrain';
    return null;
  }
  // Shaymin's Sky Forme ends when it freezes, for good (until the next Gracidea).
  landForme(side) {
    const mon = this.active(side);
    if (mon.id !== SHAYMIN || mon.form !== 'sky' || this.sides[side].vol.tf) return;
    delete mon.form;
    mon.stats = calcStats(mon);
    this.push({ t: 'form', side, look: lookOf(mon) });
    this.msg(T`${this.label(side)} transformed!`);
    this.push({ t: 'refresh' });
  }
  canStatus(side, s, by = null) { return !this.statusBlock(side, s, by); }

  // by: the side that caused it (Synchronize passes burns, poison and paralysis back). Returns true if it worked.
  inflict(side, s, announceFail, by = null) {
    const mon = this.active(side);
    const why = this.statusBlock(side, s, by);
    if (why) {
      if (!announceFail) return false;
      if (why === 'terrain') this.msg(this.field.terrain === 'misty' ? T`${this.label(side)} surrounds itself with a protective mist!` : T`${this.label(side)} surrounds itself with electrified terrain!`);
      else if (why === 'ability') { this.showAbility(side, this.tab(side)); this.msg(T`It doesn't affect ${this.lower(side)}...`); }
      else if (why === 'safeguard') this.msg(T`${this.label(side)} is protected by Safeguard!`);
      else if (why === 'uproar') this.msg(T`But the uproar kept ${this.lower(side)} awake!`);
      else if (why === 'has' && mon.status === s) this.msg(T`${this.label(side)} is already ${T({ brn: 'burned', psn: 'poisoned', tox: 'poisoned', par: 'paralyzed', slp: 'asleep', frz: 'frozen' }[s])}!`);
      else this.msg(T('But it failed!'));
      return false;
    }
    mon.status = s;
    this.push({ t: 'statusfx', side, s });
    if (s === 'slp') mon.slp = RNG.int(1, 3) + 1;
    if (s === 'tox') this.sides[side].vol.toxCount = 0;
    const L = this.label(side);
    this.msg({ brn: T`${L} was burned!`, psn: T`${L} was poisoned!`, tox: T`${L} was badly poisoned!`,
      par: T`${L} is paralyzed! It may be unable to move!`, slp: T`${L} fell asleep!`, frz: T`${L} was frozen solid!` }[s]);
    this.push({ t: 'refresh' });
    if (s === 'frz') this.landForme(side);
    if (by && by !== side && this.ab(side) === 'synchronize' && ['brn', 'psn', 'tox', 'par'].includes(s) && this.canStatus(by, s)) {
      this.showAbility(side);
      this.inflict(by, s, false, null);
    }
    this.berryCheck(side);
    return true;
  }

  confuse(side, announceFail, by = null) {
    const vol = this.sides[side].vol;
    if (vol.confused) { if (announceFail) this.msg(T`${this.label(side)} is already confused!`); return false; }
    if (this.tab(side) === 'owntempo') { if (announceFail) { this.showAbility(side); this.msg(T`${this.label(side)} doesn't become confused!`); } return false; }
    if (by && by !== side && this.sides[side].cond.safeguard && this.ab(by) !== 'infiltrator') { if (announceFail) this.msg(T`${this.label(side)} is protected by Safeguard!`); return false; }
    if (this.grounded(side) && this.field.terrain === 'misty') { if (announceFail) this.msg(T`${this.label(side)} surrounds itself with a protective mist!`); return false; }
    vol.confused = RNG.int(2, 5);
    this.msg(T`${this.label(side)} became confused!`);
    this.push({ t: 'refresh' });
    this.berryCheck(side);
    return true;
  }

  // `side` falls in love with `by`. Needs opposite genders.
  attract(side, by, fromAbility) {
    const a = this.active(side), b = this.active(by), vol = this.sides[side].vol;
    if (vol.attract || !a.gender || !b.gender || a.gender === b.gender) return false;
    if (this.ab(side) === 'oblivious') return false;
    if (fromAbility) this.showAbility(by);
    vol.attract = by;
    this.msg(T`${this.label(side)} fell in love!`);
    return true;
  }

  // opts: { by: side that caused it (for Clear Body, Mist, Defiant...), zPower: the change comes from a status move's Z-Power }.
  // Returns true if any stat changed.
  changeStats(side, changes, opts = {}) {
    const fromFoe = !!opts.by && opts.by !== side;
    const v = this.sides[side].vol, st = v.stages;
    const a = fromFoe ? this.tab(side) : null;
    if ((fromFoe ? a : this.ab(side)) === 'contrary' && !opts.zPower) changes = Object.fromEntries(Object.entries(changes).map(([k, d]) => [k, -d]));
    if ((fromFoe ? a : this.ab(side)) === 'simple' && !opts.zPower) changes = Object.fromEntries(Object.entries(changes).map(([k, d]) => [k, d * 2]));
    let lowered = false, changed = false, blockedAll = false;
    if (fromFoe && Object.values(changes).some((d) => d < 0) && this.sides[side].cond.mist && this.ab(opts.by) !== 'infiltrator') {
      this.msg(T`${this.label(side)} is protected by the mist!`);
      changes = Object.fromEntries(Object.entries(changes).filter(([, d]) => d > 0));
    }
    for (const [k, d] of Object.entries(changes)) {
      if (!d) continue;
      if (d < 0 && fromFoe) {
        if (a === 'clearbody' || a === 'whitesmoke') { if (!blockedAll) { this.showAbility(side, a); this.msg(T`${this.label(side)}'s stats were not lowered!`); } blockedAll = true; continue; }
        if ((a === 'hypercutter' && k === 'atk') || (a === 'bigpecks' && k === 'def') || ((a === 'keeneye' || a === 'illuminate') && k === 'acc')) {
          this.showAbility(side, a); this.msg(T`${this.label(side)}'s ${STAT_NAMES[k]} was not lowered!`); continue;
        }
      }
      const before = st[k];
      st[k] = Math.max(-6, Math.min(6, st[k] + d));
      const name = STAT_NAMES[k];
      if (st[k] !== before) { this.push({ t: 'stat', side, up: d > 0 }); changed = true; }
      if (st[k] < before) { lowered = true; v.statsLowered = true; }
      if (st[k] > before) v.statsRose = true;
      if (st[k] === before) this.msg(d > 0 ? T`${this.label(side)}'s ${name} won't go any higher!` : T`${this.label(side)}'s ${name} won't go any lower!`);
      else if (d >= 3) this.msg(opts.zPower ? T`${this.label(side)}'s ${name} rose drastically using its Z-Power!` : T`${this.label(side)}'s ${name} rose drastically!`);
      else if (d >= 2) this.msg(opts.zPower ? T`${this.label(side)}'s ${name} rose sharply using its Z-Power!` : T`${this.label(side)}'s ${name} rose sharply!`);
      else if (d > 0) this.msg(opts.zPower ? T`${this.label(side)}'s ${name} rose using its Z-Power!` : T`${this.label(side)}'s ${name} rose!`);
      else if (d <= -3) this.msg(T`${this.label(side)}'s ${name} severely fell!`);
      else if (d <= -2) this.msg(T`${this.label(side)}'s ${name} harshly fell!`);
      else this.msg(T`${this.label(side)}'s ${name} fell!`);
    }
    if (lowered && fromFoe && this.team(opts.by) !== this.team(side) && this.active(side).hp > 0) {
      const own = this.ab(side);
      if (own === 'defiant') { this.showAbility(side); this.changeStats(side, { atk: 2 }); }
      if (own === 'competitive') { this.showAbility(side); this.changeStats(side, { spa: 2 }); }
    }
    return changed;
  }
}

// Forewarn's idea of a move's strength.
function forewarnPower(m) {
  if (m.ohko) return 150;
  if (m.id === 'counter' || m.id === 'mirrorcoat') return 120;
  if (m.cat === 'X') return 0;
  return m.fixed || !m.pow ? 80 : m.pow;
}
