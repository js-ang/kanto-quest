// Simulates full playthroughs to measure pacing. Run: node tests/balance-sim.js [runs] [region, or a starter's id]
// Without a region it plays Kanto. The runs are shared out over several workers: 48 for each starter take about a minute.
// The simulated player grinds in the places that opened last, catches strong Pokémon it meets (no two of a species),
// beats the location's trainers (gyms that are double battles are played as such), and challenges the next gym whenever its team looks ready.
// It plays without the optional boosts (Fast XP, Exp. Share, Lucky Egg, Training Grounds), but with
// the level cap, which is part of normal play.
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const os = require('os');
const { Worker, isMainThread, parentPort } = require('worker_threads');

const ctx = vm.createContext({ console, Math, Date, JSON, Set, Map });
for (const f of ['i18n/lang.js', 'i18n/zh-text.js', 'i18n/zh-names.js', 'i18n/zh-moves.js', 'data/types.js', 'data/pokemon.js', 'data/moves.js', 'data/move-desc.js', 'data/learnsets.js', 'data/gimmicks.js', 'data/abilities.js', 'data/world.js', 'data/regions.js', 'data/johto.js', 'data/hoenn.js', 'data/sinnoh.js', 'data/unova.js', 'engine/core.js', 'engine/battle.js', 'engine/battle-moves.js', 'engine/battle-ai.js', 'engine/battle-smart.js', 'engine/battle-double.js', 'engine/tower.js', 'engine/tent.js', 'engine/dig.js', 'engine/pwt.js', 'engine/tera-den.js', 'i18n/zh-data.js']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8'), ctx, { filename: f });
}
const RUNS = +(process.argv[2] || 12);
const WHAT = process.argv[3] || 'kanto';
const REGION = vm.runInContext(`REGIONS[${JSON.stringify(WHAT)}] ? ${JSON.stringify(WHAT)} : Object.keys(REGIONS).find((r) => REGIONS[r].starters.includes(${+WHAT || 0}))`, ctx);
if (!REGION) { console.log('Unknown region or starter: ' + WHAT); process.exit(1); }
const STARTERS = +WHAT ? [+WHAT] : vm.runInContext(`REGIONS.${REGION}.starters`, ctx);

// runs: how many for each of the starters. Returns the log of every run by the starter's name.
const simulate = (starters, runs) => vm.runInContext(`(() => {
  const clone = (x) => JSON.parse(JSON.stringify(x));
  const region = '${REGION}', R = REGIONS[region];
  openGen = R.gen; // which evolutions there are

  // Greedy player: best damaging move; send the healthiest Pokémon with the best matchup when forced to switch.
  function bestMove(b) {
    // Damage per turn as the trainer AI works it out (two-turn moves count half, multi-hit moves all hits).
    const mv = b.movesOf('p'); let best = -1, bs = -1;
    for (const i of b.usableMoves('p')) { const M = b.moveFor('p', i);
      const h = M.cat === 'X' ? { dmg: 0, acc: 1 } : b.aiHit('p', 'e', M);
      const d = h.dmg * h.acc * (M.recharge ? 0.6 : 1);
      if (d > bs) { bs = d; best = i; } }
    return best;
  }
  function bestSwitch(b, party) {
    let best = -1, bs = -1e9;
    party.forEach((m, i) => { if (!b.benched('p').includes(i)) return;
      const off = Math.max(...POKEMON[m.id].types.map(t => typeEffectiveness(t, b.types('e'))));
      const def = Math.max(...b.types('e').map(t => typeEffectiveness(t, POKEMON[m.id].types)));
      const s = m.level * 2 + off * 10 - def * 10 + m.hp / m.stats.hp * 5;
      if (s > bs) { bs = s; best = i; } });
    return best;
  }
  // Gimmicks unlock with badges (Mega at 2, Z at 4, Dynamax at 6, Tera at 8), like the real game.
  const keysFor = (badges) => ({ mega: badges >= 2, z: badges >= 4, dmax: badges >= 6, tera: badges >= 8 });
  // One Pokémon's choice in a double battle: the best damage on either foe.
  function doubleAction(b, side) {
    const forced = b.forcedAction(side);
    if (forced) return forced;
    let best = { type: 'move', idx: -1 }, bs = -1;
    for (const i of b.usableMoves(side)) for (const t of ['e', 'e2'].filter((x) => b.up(x))) {
      const M = b.moveFor(side, i), h = M.cat === 'X' ? { dmg: 0, acc: 1 } : b.aiHit(side, t, M), d = h.dmg * h.acc * (M.recharge ? 0.6 : 1);
      if (d > bs) { bs = d; best = { type: 'move', idx: i, target: t }; }
    }
    return best;
  }
  function fight(party, enemy, kind, st, gimmick = null, item = null, double = false) {
    if (!party.some(m => m.hp > 0)) return 'lose';
    if (gimmick && gimmick.item) enemy[gimmick.slot].item = gimmick.item;
    if (gimmick && gimmick.gmax) enemy[gimmick.slot].gmax = true;
    const xp = { mult: 1, cap: levelCap(st.badges, false, st.starter, region) };
    const b = new Battle({ kind, playerParty: party, enemyParty: enemy, trainer: { title: 'T', gimmick, item }, bag: st.bag, keys: keysFor(st.badges), xp, double });
    b.start();
    let n = 0;
    while (b.state !== 'over' && n++ < 300) {
      if (b.state === 'forceSwitch' || b.state === 'pivot') { b.turn({ type: 'switch', idx: bestSwitch(b, party) }); continue; }
      if (b.double) {
        const acts = {}, use = (g) => (g.includes('mega') ? 'mega' : g.includes('dmax') ? 'dmax' : null);
        for (const s of ['p', 'p2']) if (b.up(s)) acts[s] = doubleAction(b, s);
        const s = ['p', 'p2'].find((x) => acts[x] && acts[x].type === 'move' && !b.forcedAction(x) && use(b.gimmicksFor(x)));
        if (s) acts[s].gimmick = use(b.gimmicksFor(s));
        const hurt = ['p', 'p2'].find((x) => acts[x] && !b.forcedAction(x) && x !== s && b.active(x).hp < b.active(x).stats.hp * 0.25);
        if (hurt && st.bag.superpotion > 0) acts[hurt] = { type: 'item', item: 'superpotion', target: b.sides[hurt].active };
        b.turn(acts);
        continue;
      }
      const forced = b.forcedAction('p'); // recharging, or locked into Outrage / a two-turn move
      if (forced) { b.turn(forced); continue; }
      const a = b.active('p');
      if (a.hp < a.stats.hp * 0.25 && st.bag.superpotion > 0 && kind === 'trainer') { b.turn({ type: 'item', item: 'superpotion', target: b.sides.p.active }); continue; }
      if (a.hp < a.stats.hp * 0.25 && st.bag.potion > 0 && kind === 'trainer') { b.turn({ type: 'item', item: 'potion', target: b.sides.p.active }); continue; }
      // The simulated player Mega Evolves its starter if it can, otherwise Dynamaxes or Terastallizes in trainer battles.
      const g = b.gimmicksFor('p');
      const use = kind === 'trainer' ? (g.includes('mega') ? 'mega' : g.includes('dmax') ? 'dmax' : g.includes('tera') ? 'tera' : null) : null;
      b.turn({ type: 'move', idx: bestMove(b), gimmick: use });
    }
    party.forEach(m => { delete m._fainted; });
    // Accept new moves like a sensible player: replace a status move or the weakest move.
    for (const { mon, move } of b.pendingLearn) {
      if (mon.moves.some(x => x.id === move)) continue;
      const score = (id) => (MOVES[id].cat === 'X' ? 0 : MOVES[id].pow || 60);
      let worst = 0; mon.moves.forEach((x, i) => { if (score(x.id) < score(mon.moves[worst].id)) worst = i; });
      if (score(move) > score(mon.moves[worst].id)) mon.moves[worst] = { id: move, pp: MOVES[move].pp };
    }
    // Evolve after battle
    for (const m of party) { const to = levelEvolution(m); if (to) evolve(m, to); }
    return b.result;
  }
  function tryCatchWild(st, wild) {
    // Weaken to ~30% then throw up to 4 balls.
    const w = clone(wild); w.hp = Math.max(1, Math.floor(w.stats.hp * 0.3));
    const ball = st.bag.ultraball > 0 ? 'ultraball' : st.bag.greatball > 0 ? 'greatball' : 'pokeball';
    for (let i = 0; i < 4 && st.bag[ball] > 0; i++) { st.bag[ball]--; if (tryCatch(w, ITEMS[ball].ball, { badges: st.badges, caught: st.caught.size }).caught) { st.caught.add(w.id); return true; } }
    return false;
  }
  // Shuckle, Wobbuffet and Kanto's Chansey have a high base total but can hardly attack, so nobody would build a team on them.
  const harmless = (id) => Math.max(POKEMON[id].base.atk, POKEMON[id].base.spa) < 40 && !evolutionsUpTo(POKEMON[id], R.gen).length;
  const teamPower = (party) => party.reduce((s, m) => s + m.level, 0) / party.length;

  function playthrough(starter) {
    const st = { starter, party: [createPokemon(starter, 5, { strong: true })], money: 3000, badges: 0,
      bag: { pokeball: 5, potion: 3 }, wild: 0, log: [], beaten: {}, caught: new Set([starter]) };
    const shop = () => {
      const ball = st.badges >= 4 ? 'ultraball' : st.badges >= 2 ? 'greatball' : 'pokeball';
      while (st.money > 3000 && (st.bag[ball] || 0) < 10) { st.money -= ITEMS[ball].price; st.bag[ball] = (st.bag[ball] || 0) + 1; }
      const pot = st.badges >= 1 ? 'superpotion' : 'potion';
      while (st.money > 2000 && (st.bag[pot] || 0) < 5) { st.money -= ITEMS[pot].price; st.bag[pot] = (st.bag[pot] || 0) + 1; }
    };
    // The gym's Mega Stone goes to the first Pokémon whose family has that Mega: the starter, or Mareep's line for Cyndaquil.
    const root = (id) => { const pre = preEvoOf(POKEMON[id], R.gen); return pre ? root(pre.id) : id; };
    const stone = STARTER_STONES[starter][0], home = root(MEGA_FORMS[stone].species);
    const giveStone = () => { if (st.badges < 2 || st.party.some((m) => m.item === stone)) return; const m = st.party.find((x) => root(x.id) === home); if (m) m.item = stone; };
    const stages = [...R.gyms.map((g, i) => ({ g, i })), { league: true }];
    let attempts = 0, wildAtStage = 0;
    for (const stage of stages) {
      attempts = 0; wildAtStage = 0;
      while (true) {
        const locs = R.places.filter(l => st.badges >= l.badges && !l.champion);
        const newest = locs.filter((l) => l.badges === locs[locs.length - 1].badges);
        // Route trainers once
        for (const t of newest.flatMap(locationTrainers)) {
          if (st.beaten[t.key]) continue;
          st.party.forEach(healMon);
          if (fight(st.party, buildTeam(t.team), 'trainer', st, null, trainerHealItem('route', st.badges)) === 'win') { st.beaten[t.key] = 1; st.money += Math.max(...t.team.map(x => x[1])) * 30; }
          st.party.forEach(healMon);
        }
        // Challenge when ready (every 10 wild battles, or immediately the first time)
        if (wildAtStage % 10 === 0) {
          attempts++;
          shop();
          giveStone();
          const trial = clone(st.party); trial.forEach(healMon);
          const teams = stage.league ? [...R.four.map(e => [e.team, e.gimmick]), [R.champion.team(starter), R.champion.gimmick]] : [[stage.g.team, stage.g.gimmick]];
          const strong = !stage.league && stage.i >= 4;
          let won = true;
          for (const [t, gim] of teams) {
            if (fight(trial, buildTeam(t, strong, true, stage.league ? 8 : stage.i, undefined, R.gen), 'trainer', st, gim || null, stage.league ? trainerHealItem('league') : trainerHealItem('gym', stage.i), !stage.league && !!stage.g.double) !== 'win') { won = false; break; }
            if (stage.league) trial.forEach(healMon);
          }
          if (won) {
            st.party = trial; st.party.forEach(healMon);
            st.log.push({ stage: stage.league ? 'League' : stage.g.leader, wild: wildAtStage, attempts, avgLv: +teamPower(st.party).toFixed(1),
              lead: Math.max(...st.party.map(m => m.level)), size: st.party.length, money: st.money });
            if (!stage.league) {
              st.badges++; st.money += Math.max(...stage.g.team.map(x => x[1])) * 100;
            }
            break;
          }
          st.money = Math.floor(st.money / 2);
          if (attempts > 60) { st.log.push({ stage: stage.league ? 'League' : stage.g.leader, stuck: true, avgLv: +teamPower(st.party).toFixed(1) }); return st; }
        }
        // Wild battle
        st.party.forEach(healMon);
        const wild = rollEncounter(newest[RNG.int(0, newest.length - 1)]);
        st.wild++; wildAtStage++;
        const weakest = st.party.reduce((a, m) => (POKEMON[m.id].bst < POKEMON[a.id].bst ? m : a), st.party[0]);
        if (!harmless(wild.id) && !st.party.some((m) => m.id === wild.id) && (st.party.length < 6 || POKEMON[wild.id].bst > POKEMON[weakest.id].bst + 60) && tryCatchWild(st, wild)) {
          wild.hp = wild.stats.hp;
          if (st.party.length < 6) st.party.push(wild); else st.party[st.party.indexOf(weakest)] = wild;
          continue;
        }
        fight(st.party, [wild], 'wild', st);
      }
    }
    return st;
  }

  const results = {};
  for (const starter of ${JSON.stringify(starters)}) {
    results[POKEMON[starter].name] = [];
    for (let r = 0; r < ${runs}; r++) results[POKEMON[starter].name].push(playthrough(starter).log);
  }
  return results;
})()`, ctx);

// Summarize: average wild battles, attempts and levels per stage.
function summarize(out) {
  for (const [starter, runs] of Object.entries(out)) {
    console.log(`\n== ${starter} (${runs.length} runs) ==`);
    for (const name of [...vm.runInContext(`REGIONS.${REGION}.gyms.map((g) => g.leader)`, ctx), 'League']) {
      const rows = runs.map((r) => r.find((s) => s.stage === name)).filter(Boolean);
      if (!rows.length) continue;
      const stuck = rows.filter((r) => r.stuck).length;
      const ok = rows.filter((r) => !r.stuck);
      const avg = (k) => (ok.reduce((s, r) => s + r[k], 0) / Math.max(1, ok.length)).toFixed(1);
      console.log(`${name.padEnd(10)} wild ${avg('wild').padStart(6)}  attempts ${avg('attempts').padStart(5)}  avgLv ${avg('avgLv').padStart(5)}  topLv ${avg('lead').padStart(5)}  party ${avg('size')}  ${stuck ? `STUCK ${stuck}/${rows.length}` : ''}`);
    }
  }
}

if (!isMainThread) {
  parentPort.on('message', (starter) => (starter ? parentPort.postMessage(simulate([starter], 1)) : process.exit(0)));
} else {
  // Every run is a job of its own; a worker takes the next one when it's done. Some processor cores stay free.
  const jobs = Array.from({ length: RUNS }, () => STARTERS).flat(), out = {};
  let left = jobs.length;
  for (let i = Math.min(jobs.length, Math.max(1, os.cpus().length - 4)); i > 0; i--) {
    const w = new Worker(__filename, { argv: process.argv.slice(2) });
    const next = () => w.postMessage(jobs.shift() || null);
    w.on('message', (res) => {
      for (const [name, logs] of Object.entries(res)) (out[name] = out[name] || []).push(...logs);
      if (--left === 0) summarize(out);
      next();
    });
    w.on('error', (err) => { console.log(err); process.exit(1); });
    next();
  }
}
