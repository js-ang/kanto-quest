// The Pokémon World Tournament: Unova's signature place (GAME_DESIGN.md §5). Three rounds against gym leaders of a region you
// have finished, with three Pokémon that aren't healed in between. Its prizes are in js/data/unova.js (PWT), the draw and the
// leaders' teams in js/engine/pwt.js. A tournament is only in memory, like a visit to the Battle Tent: closing the game drops it.
// Only copies fight, so nothing happens to your own Pokémon.

let pwtRun = null; // { cup, level, team }. team: the copies of your three, as the last battle left them
let pwtPicking = false;

const pwtName = (region) => T`${REGIONS[region].name} Leaders Tournament`;
const pwtRegions = () => Object.keys(REGIONS).filter(finished);
const pwtRound = (n) => [T('First round'), T('Semifinal'), T('Final')][n];
const wingPics = () => PWT.wings.map((k) => itemPic(k)).join('');

function pwtDetail() {
  const lv = pwtLevel(S.party), ready = pwtHasTeam(S.party);
  return `<div class="loc-head"><div><h2>${T('Pokémon World Tournament')}</h2>
      <p class="muted">${T('Gym leaders from all over the world meet in Driftveil City. Three wins in a row, and the tournament is yours.')}</p></div>
      <span class="stat-pill">Lv ${lv}</span></div>
    <div class="bridge-card">
      <p class="bridge-total">${T`Win the tournament:`} <b>${money(pwtPay(PWT.rounds, lv))}</b> ${T`and ${`<b>${T`${PWT.prizes} Wings of one kind`}</b>`}`} <span class="wing-row">${wingPics()}</span></p>
      <p class="bridge-total">${T`Lose the final:`} <b>${money(pwtPay(PWT.rounds - 1, lv))}</b></p>
    </div>
    ${ready ? '' : `<p class="muted">${T`🔒 You need ${PWT.team} different Pokémon that aren't legendary.`}</p>`}
    <div class="trainer-list">${pwtRegions().map((r) => `<div class="trainer-card"><div><b>${pwtName(r)}</b>
        <small>${listText(REGIONS[r].gyms.map((g) => personName(g.leader)))}</small></div>
        ${ready ? `<button class="btn primary" data-act="pwt" data-id="${r}">${T('Enter')}</button>` : ''}</div>`).join('')}</div>
    ${foldPart('pwt-rules', T('Rules'), `<ul class="tower-list">
      <li>${T`You choose ${PWT.team} Pokémon. Seven gym leaders of that region take part too, and nobody knows whom you will meet.`}</li>
      <li>${T('Every Pokémon battles at the average level of your party.')}</li>
      <li>${T('Nobody heals your Pokémon between the rounds. HP, PP and status problems stay as they are, and so do used-up items.')}</li>
      <li>${T('No items from the Bag, no Mega Evolution, Z-Moves, Dynamax or Terastallization.')}</li>
      <li>${T('With your own Pokémon: no legendary Pokémon and no two of the same.')}</li>
      <li>${T('A Wing adds 1 EV. You choose which kind you get.')}</li>
      <li>${T('Once you are the Champion of a region, its gym leaders hold a tournament too.')}</li>
      <li>${T('No Exp. Points or EVs, and nothing to lose. You can come back as often as you like.')}</li></ul>`)}`;
}

// The bracket: a column for each round and one for the winner. Who has lost is dimmed, and you stand out.
function pwtBoard(cup) {
  const { gyms } = REGIONS[cup.region];
  const cell = (who, r, i) => {
    if (who === undefined) return '<li class="open"><span>?</span></li>';
    const next = cup.rounds[r + 1], out = next && next[i >> 1] !== who, me = who === 'you';
    return `<li class="${me ? 'me' : ''} ${out ? 'out' : ''}">${me ? '' : `<img src="${trainerSpriteUrl(gyms[who].sprite || gyms[who].leader)}" alt="">`}<span>${me ? T('You') : personName(gyms[who].leader)}</span></li>`;
  };
  const columns = Array.from({ length: PWT.rounds + 1 }, (_, r) => `<ol>${Array.from({ length: 2 ** (PWT.rounds - r) }, (_, i) => cell((cup.rounds[r] || [])[i], r, i)).join('')}</ol>`);
  return `<div class="pwt-board">${columns.join('')}</div>`;
}

async function pwtEnter(region) {
  if (pwtPicking || !finished(region) || !pwtHasTeam(S.party)) return;
  pwtPicking = true;
  const level = pwtLevel(S.party), mons = pwtAllowed(S.party);
  const picked = await tentPick(mons, pwtName(region), `<p>${T`Choose ${PWT.team} Pokémon. The first one starts, and nobody heals them until the tournament is over.`}</p>`,
    (m) => m.moves.map((x) => MOVES[x.id].name).join(' · '), PWT.team);
  pwtPicking = false;
  if (!picked) return;
  pwtRun = { cup: pwtDraw(region), level, team: picked.map((i) => pwtCopy(mons[i], level)) };
  await pwtNext();
}

// The bracket before a round, with your three as they are. You go on or give up.
async function pwtNext() {
  const { cup, team } = pwtRun, round = cup.rounds.length - 1, rival = REGIONS[cup.region].gyms[pwtRival(cup)];
  const mine = team.map((m) => `<span class="pwt-mon ${m.hp > 0 ? '' : 'out'}">${partySprite(m, 'mini')}<small>${Math.ceil((m.hp * 100) / m.stats.hp)}%</small></span>`).join('');
  for (;;) {
    const go = await modal({ title: `${pwtName(cup.region)} · ${pwtRound(round)}`, wide: true, pinned: true,
      body: `${pwtBoard(cup)}<p>${T`Your next opponent is ${`<b>${T`Leader ${personName(rival.leader)}`}</b>`}.`}</p><div class="pwt-team">${mine}</div>`,
      buttons: [{ label: T('Battle'), value: true, cls: 'primary' }, { label: T('Give up'), value: false, cls: 'ghost' }] });
    if (go) { pwtBattle(rival); return; }
    if (await confirmModal(T('Leave the tournament?'), `<p>${pwtPay(round, 1) ? T('It counts as losing this round.') : T('You get no prize for the rounds you have won.')}</p>`, T('Leave'), T('Stay'))) { await pwtLost(); return; }
  }
}

function pwtBattle(rival) {
  const { cup, level, team } = pwtRun, round = cup.rounds.length - 1, title = T`Leader ${personName(rival.leader)}`;
  startBattle({
    kind: 'trainer', tower: true, pwt: true, party: team, enemy: pwtTeam(cup.region, pwtRival(cup), level, S.badges, S.champion), bg: PWT.id,
    trainer: { title, sprite: trainerSpriteUrl(rival.sprite || rival.leader), reward: 0, smart: rematchSmart(S.badges, S.champion), intro: T`${pwtRound(round)}: ${title} wants to battle!` },
    onEnd: pwtAfter,
  });
}

async function pwtAfter(result) {
  ui.tab = 'explore'; ui.loc = PWT.id; ui.screen = 'hub';
  if (result !== 'win') { await pwtLost(); return true; }
  const { cup, level } = pwtRun;
  pwtAdvance(cup);
  render();
  if (cup.rounds.length <= PWT.rounds) { await pwtNext(); return true; }
  const cash = pwtPay(PWT.rounds, level);
  pwtRun = null;
  S.money += cash;
  saveGame(); render();
  const wing = await modal({ title: T('You won the tournament!'), wide: true, pinned: true,
    body: `${pwtBoard(cup)}<p class="bridge-prize"><b>${money(cash)}</b></p><p>${T`Choose your ${PWT.prizes} Wings:`}</p>
      <div class="wing-picks">${PWT.wings.map((k, i) => `<button class="pick" data-mi="${i}">${itemPic(k)}<span><b>${ITEMS[k].name}</b><br><small>${ITEMS[k].desc}</small></span></button>`).join('')}</div>`,
    buttons: PWT.wings.map((k) => ({ value: k, inBody: true })) });
  S.bag[wing] = (S.bag[wing] || 0) + PWT.prizes;
  saveGame(); render();
  toast(T`You got ${PWT.prizes} × ${ITEMS[wing].name}!`);
  return true;
}

// You are out. Who reached the final gets a smaller prize.
async function pwtLost() {
  const { cup, level } = pwtRun, won = cup.rounds.length - 1, cash = pwtPay(won, level);
  pwtRun = null;
  if (cash) S.money += cash;
  saveGame(); render();
  await alertModal(T('You are out of the tournament'), `<p>${T`Rounds won: ${won} of ${PWT.rounds}.`} ${cash ? T('You came second! This is for you:') : T('Come back any time.')}</p>${cash ? `<p class="bridge-prize"><b>${money(cash)}</b></p>` : ''}`);
}
