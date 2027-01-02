// The Battle Tower's page, battles, prizes and shop. Its rules and opponents are in js/engine/tower.js.

// S.tower: { points, best: { streak, team: [species] }, prizes: { [wins]: 1 }, run, double }.
// run: { won, seed, gen, team } or null. gen: the newest generation the opponents come from (older saves: 1). won: battles won
// in a row. team: yours for this set, copied when the set starts (null between sets, when you may bring another team).
// double: the same best, prizes and run once more, for the streak of double battles. The points are shared.
function towerState() {
  if (!S.tower) S.tower = { points: 0, best: null, prizes: {}, run: null };
  return S.tower;
}
const towerTwo = () => !!ui.towerTwo && towerHasDoubles(openGen); // which of the two streaks the page shows
function towerMode(two = towerTwo()) {
  const tw = towerState();
  if (!two) return tw;
  if (!tw.double) tw.double = { best: null, prizes: {}, run: null };
  return tw.double;
}
const towerMaster = () => !!S.tower && [S.tower, S.tower.double].some((x) => x && x.best && x.best.streak >= TOWER_TITLE);
// The streaks in progress, for the button in Explore.
const towerStreaks = () => (S.tower ? [S.tower, S.tower.double] : []).filter((x) => x && x.run).map((x) => x.run.won).join(' · ');
const points = (n) => T`${n.toLocaleString('en-US')} BP`;

function towerDetail() {
  const head = `<div class="loc-head"><div><h2>${T('Battle Tower')}</h2>
      <p class="muted">${T('Win as many battles in a row as you can. Every 7th battle is against a boss.')}</p></div>
      ${S.champion ? `<span class="stat-pill">${points(towerState().points)}</span>` : ''}</div>`;
  if (!S.champion) return `${head}<div class="locked-box">🔒 ${T('Become the Pokémon League Champion to enter.')}</div>`;
  const two = towerTwo(), tw = towerMode(two), run = tw.run, won = run ? run.won : 0, locked = !!(run && run.team);
  const team = locked ? run.team : S.party, problems = locked ? [] : two ? (towerHasFour(S.party) ? [] : ['four']) : towerProblems(S.party);
  const modes = towerHasDoubles(openGen) ? `<nav class="rtabs tower-modes" aria-label="${T('Battle Tower')}">${[[false, T('Single battles')], [true, T('Double battles')]].map(([k, label]) =>
    `<button class="rtab ${k === two ? 'here' : ''}" data-act="towermode" data-two="${k ? 1 : ''}" ${k === two ? 'aria-current="true"' : ''}>${label}</button>`).join('')}</nav>` : '';
  const at = (won % TOWER_SET) + 1;
  const label = locked ? T('Continue') : run ? T`Start set ${towerSetOf(won)}` : T('Start a streak');
  const dots = Array.from({ length: TOWER_SET }, (_, i) => `<span class="${i < at - 1 ? 'won' : i === at - 1 ? 'now' : ''} ${i === TOWER_SET - 1 ? 'boss' : ''}">${i === TOWER_SET - 1 ? '★' : i + 1}</span>`).join('');
  return `${head}${modes}
    <div class="tower-card">
      <div class="tower-run"><b>${run ? T`Streak: ${won}` : T('No streak yet')}</b> <small class="muted">${T`Set ${towerSetOf(won)}, battle ${at} of ${TOWER_SET}`}</small>
        <div class="tower-dots" aria-hidden="true">${dots}</div></div>
      <small class="muted">${locked ? T('Your team for this set. You can change it after the boss.') : two ? T('You choose 4 Pokémon of your party. They stay the same until the set of 7 is over.') : T('Your party will enter. It stays the same until the set of 7 is over.')}</small>
      <div class="tower-team">${team.map((m) => `<div>${spriteImg(lookOf(m), { cls: 'mini', shiny: m.shiny })}<small>${shinyStar(m)}${monName(m)}</small><small class="muted">${m.item ? ITEMS[m.item].name : T('No item')}</small></div>`).join('')}</div>
      ${problems.map((p) => `<p class="tower-no">✕ ${T(TOWER_PROBLEM[p])}</p>`).join('')}
      <button class="btn primary big" data-act="tower" ${problems.length ? 'disabled' : ''}>${label}</button>
    </div>
    ${foldPart('tower-rules', T('Rules'), `<ul class="tower-list">${two ? `<li>${T('Double battles: 4 Pokémon against 4, and two of them fight at the same time.')}</li><li>${T('Yours all fight at Lv 50, and you are fully healed before every battle.')}</li><li>${T('This streak, its record and its prizes are separate from the single battles. Battle Points are shared.')}</li>`
        : `<li>${T('6 Pokémon against 6. Yours all fight at Lv 50, and you are fully healed before every battle.')}</li>`}
      <li>${T('No legendary Pokémon, no two of the same Pokémon and no two of the same held item.')}</li>
      <li>${T('No items from the Bag. One gimmick per battle.')}</li>
      <li>${T('You can stop after any battle and continue later. If you lose, the streak ends.')}</li>
      <li>${T('No Exp. Points, EVs or money. Held items that are used up come back.')}</li></ul>`)}
    ${foldPart('tower-prizes', T('Prizes'), `<ul class="tower-list">${Object.entries(TOWER_PRIZES).map(([n, k]) => `<li>${T`${n} wins in a row: <b>${ITEMS[k].name}</b>`}${+n === TOWER_TITLE ? T(' and the title <b>Tower Master</b>') : ''}${tw.prizes[n] ? ` <span class="earned-tag">✓</span>` : ''}</li>`).join('')}</ul>`)}
    ${tw.best ? foldPart('tower-best', T('Best streak'), `<p><b>${T`${tw.best.streak} wins in a row`}</b></p><div class="tower-team">${tw.best.team.map((id) => `<div>${spriteImg(id, { cls: 'mini' })}<small>${POKEMON[id].name}</small></div>`).join('')}</div>`) : ''}
    ${towerShop()}`;
}

// The shop: the same rows as in the Poké Mart, paid with Battle Points.
function towerShop() {
  const kinds = [[T('Battle items'), BATTLE_ITEMS], [T('Stat training'), Object.keys(TOWER_SHOP).filter((k) => isTraining(ITEMS[k]))], [T('Abilities'), ['abilitycapsule', 'abilitypatch']]];
  const row = (k) => { const it = ITEMS[k], price = TOWER_SHOP[k];
    return `<div class="bag-row">${itemPic(k)}<div><b>${it.name}</b> <span class="muted">${points(price)}</span> <small class="muted">${T`(own ${S.bag[k] || 0})`}</small><br><small class="muted">${itemDesc(k)}</small></div>
      <div class="buy">${(it.kind === 'vitamin' ? [1, 5, 10] : [1]).map((q) => `<button class="btn small" data-act="towerbuy" data-item="${k}" data-q="${q}" ${towerState().points < price * q ? 'disabled' : ''}>${it.kind === 'vitamin' ? `×${q}` : T('Buy')}</button>`).join('')}</div></div>`; };
  return kinds.map(([title, list], i) => foldPart('tower-shop' + i, `${T('Tower shop')} · ${title}`, `<div class="bag-list">${list.map(row).join('')}</div>`)).join('');
}
function towerBuy(id, q) {
  const tw = towerState(), price = TOWER_SHOP[id] * q;
  if (!price || tw.points < price) return;
  tw.points -= price;
  S.bag[id] = (S.bag[id] || 0) + q;
  saveGame(); render();
  toast(T`Bought ${q} × ${ITEMS[id].name}.`);
}

// Starts the next battle: a new streak, a new set with the party you have now, or the next battle of the set.
async function towerNext(two = towerTwo()) {
  const tw = towerMode(two);
  if (!S.champion) return;
  if (!tw.run || !tw.run.team) {
    let team = S.party;
    if (two) {
      const mons = towerAllowed(S.party), picked = towerHasFour(S.party) && await tentPick(mons, T('Choose 4 Pokémon'),
        `<p>${T('The first two start the battle.')} ${T('No two of the same Pokémon and no two of the same held item.')}</p>`, (m) => (m.item ? ITEMS[m.item].name : T('No item')), TOWER_TEAM.double, towerClash);
      if (!picked) return;
      team = picked.map((i) => mons[i]);
    } else if (towerProblems(team).length) return;
    if (!tw.run) tw.run = { won: 0, seed: String(Math.floor(Math.random() * 1e9)), gen: openGen, team: null };
    tw.run.team = team.map(towerCopy);
    saveGame();
  }
  const { won, seed, team, gen } = tw.run, foe = towerFoe(won, seed, progressIn('kanto').starter, gen, TOWER_TEAM[two ? 'double' : 'single']);
  const title = !foe.boss ? trainerName(foe) : foe.role === 'champion' ? T`Champion ${personName(foe.name)}` : foe.role === 'four' ? T`Elite Four ${personName(foe.name)}` : T`Leader ${personName(foe.name)}`;
  startBattle({
    kind: 'trainer', tower: true, double: two, party: team.map(towerCopy), enemy: foe.team, bg: 'battletower',
    trainer: { title, sprite: trainerSpriteUrl(foe.sprite), reward: 0, gimmick: foe.gimmick, smart: foe.smart,
      intro: foe.boss ? T`Set ${towerSetOf(won)} boss: ${title} wants to battle!` : undefined },
    onEnd: (result) => towerEnd(result, two),
  });
}
async function towerEnd(result, two) {
  const tw = towerMode(two), run = tw.run;
  ui.towerTwo = two; ui.tab = 'explore'; ui.loc = 'battletower'; ui.screen = 'hub';
  if (result !== 'win') {
    tw.run = null;
    saveGame(); render();
    await alertModal(T('Your streak is over'), `<p>${T`You won ${run.won} in a row.`}${tw.best ? ` ${T`Your best is ${tw.best.streak}.`}` : ''}</p>`);
    return true;
  }
  const got = towerPoints(run.won), setOver = isTowerBoss(run.won), team = run.team.map((m) => m.id);
  run.won++;
  towerState().points += got;
  const prize = !tw.prizes[run.won] && TOWER_PRIZES[run.won], master = towerMaster();
  if (prize) { tw.prizes[run.won] = 1; S.bag[prize] = (S.bag[prize] || 0) + 1; }
  if (!tw.best || run.won > tw.best.streak) tw.best = { streak: run.won, team };
  if (setOver) run.team = null;
  saveGame(); render();
  const go = await modal({ title: setOver ? T`Set ${towerSetOf(run.won - 1)} cleared!` : T('You won!'),
    body: `<p>${T`Streak: ${run.won}`} · <b>+${points(got)}</b></p>
      ${prize ? `<p>${T`Prize for ${run.won} wins in a row:`}</p><ul class="reward-list">${rewardHtml([prize])}</ul>` : ''}
      ${!master && towerMaster() ? `<p>${T('You are now a <b>Tower Master</b>!')}</p>` : ''}
      ${setOver ? `<p>${T('You can change your team before the next set.')}</p>` : isTowerBoss(run.won) ? `<p>${T('Next up: <b>the boss</b>.')}</p>` : ''}`,
    buttons: setOver ? [{ label: T('OK'), value: false }] : [{ label: T('Next battle'), value: true, cls: 'primary' }, { label: T('Stop for now'), value: false }] });
  if (go) towerNext(two);
  return true;
}
