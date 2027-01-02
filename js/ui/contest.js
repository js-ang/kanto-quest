// Bug-Catching Contest: Johto's signature place (GAME_DESIGN.md §5). Catching instead of fighting. Its Pokémon, rivals,
// prizes and scoring are in js/data/johto.js (CONTEST, contestScore, contestRivalScore).
// A run gives you Park Balls and a few Pokémon to find in the park. Your lead fights alone and keeps the HP it loses
// until the run is over. Every catch is scored; the best one is judged against three rivals, and you keep it.
// The run is only in memory, like the Nugget Bridge's prize: closing the game during a run drops it.

let contestRun = null;

const contestLevel = () => Math.max(2, Math.round(teamAverage()));
// The park for this run: the contest's own pool, around your team's level. Not a place in LOCATIONS, so it stays out of
// Explore's list and the Pokédex.
const contestPark = (level) => ({ id: CONTEST.id, region: CONTEST.region, wild: CONTEST.wild, levels: [Math.max(2, level - 2), Math.min(100, level + 2)] });

function contestDetail() {
  const lv = contestLevel(), place = [T('1st'), T('2nd'), T('3rd')];
  const prizes = CONTEST.prizes.map((item, i) => `<li><span>${place[i]} ${itemPic(item)}<b>${ITEMS[item].name}</b></span><b>${money(CONTEST.money[i] * lv)}</b></li>`).join('');
  return `<div class="loc-head"><div><h2>${T('Bug-Catching Contest')}</h2>
      <p class="muted">${T('The contest of the National Park. Catch the finest Bug Pokémon you can find, then let the judge compare it with what the three other contestants caught.')}</p></div>
      <span class="stat-pill">Lv ${lv}</span></div>
    <div class="bridge-card">
      <p class="bridge-total">${T`${CONTEST.balls} Park Balls, ${CONTEST.rounds} Pokémon`}${itemPic('parkball')}</p>
      <ol class="bridge-list contest-board">${prizes}</ol>
      <button class="btn primary big" data-act="contest">${T('Enter the contest')}</button>
    </div>
    ${foldPart('contest-rules', T('Rules'), `<ul class="tower-list">
      <li>${T`You get ${CONTEST.balls} Park Balls, which catch as well as a Great Ball, and up to ${CONTEST.rounds} Pokémon show themselves.`}</li>
      <li>${T('Only the first Pokémon of your party takes part, and it keeps the HP it loses until the contest is over. Your own Poké Balls and medicine stay at the gate.')}</li>
      <li>${T('A catch is scored on how rare the Pokémon is, its level, and how much HP it has left, so a healthy rare catch wins.')}</li>
      <li>${T`The contestants are ${listText(CONTEST.rivals.map(trainerName))}. Beat all three and you take first prize.`}</li>
      <li>${T('You keep your best catch, whatever your place. The others are let go.')}</li>
      <li>${T('No Exp. Points or EVs, and nothing to lose. You can come back as often as you like.')}</li></ul>`)}`;
}

function contestEnter() {
  if (!teamReady()) return;
  contestRun = { level: contestLevel(), lead: S.party[firstAlive()], round: 0, bag: { parkball: CONTEST.balls }, catches: [] };
  contestEncounter();
}

// The next Pokémon of the park. Your lead alone, with the run's Park Balls as the whole Bag.
function contestEncounter() {
  const run = contestRun;
  run.round++;
  const wild = rollEncounter(contestPark(run.level));
  startBattle({
    kind: 'wild', enemy: [wild], bg: CONTEST.id, party: [run.lead], bag: run.bag, contest: run, noXp: true, noLoss: true,
    onEnd: (result) => contestAfter(result),
  });
}

// After one Pokémon of the park: go on, or let the judge decide.
async function contestAfter(result) {
  const run = contestRun;
  ui.tab = 'explore'; ui.loc = CONTEST.id; ui.screen = 'hub';
  if (!run) { render(); return true; }
  render();
  const balls = run.bag.parkball || 0, left = CONTEST.rounds - run.round;
  const best = contestBest(run);
  const caught = result === 'caught' ? `<p class="bridge-prize">${itemPic('parkball')}${shinyStar(run.catches[run.catches.length - 1])}<b>${T`Caught: ${monName(run.catches[run.catches.length - 1])}`}</b></p>` : '';
  if (result === 'lose' || run.lead.hp <= 0) { // both can faint at once: that's a win, but the lead is out
    await alertModal(T('The contest is over for you'), `<p>${T('Your Pokémon fainted, so a judge walked you out of the park.')}</p>`);
    return contestJudge();
  }
  if (!balls || !left) {
    await alertModal(T('Time is up!'), `${caught}<p>${balls ? T('The last Pokémon of the contest has come and gone.') : T('You have thrown your last Park Ball.')}</p>`);
    return contestJudge();
  }
  const go = await modal({
    title: result === 'caught' ? T('A fine catch!') : result === 'win' ? T('It fainted') : T('It got away'),
    body: `${caught}<p>${T`Park Balls left: <b>${balls}</b>. Pokémon still to come: <b>${left}</b>.`}</p>
      <p>${best ? T`Your best catch so far is ${monName(best)}, worth <b>${contestScore(best)}</b> points.` : T('You have not caught anything yet.')}</p>`,
    buttons: [{ label: T('Let the judge decide'), value: false }, { label: T('Keep looking'), value: true, cls: 'primary' }],
  });
  if (go) { contestEncounter(); return true; }
  return contestJudge();
}

const contestBest = (run) => run.catches.reduce((best, m) => (!best || contestScore(m) > contestScore(best) ? m : best), null);

// The judge: your best catch against the three rivals. Then the prize, and the Pokémon is yours.
async function contestJudge() {
  const run = contestRun;
  contestRun = null;
  delete run.bag.parkball; // what is left goes back to the park; Park Balls never enter the player's Bag
  S.party.forEach(healMon); // the park's own Pokémon Center, also with Auto heal off
  const best = contestBest(run);
  if (!best) {
    saveGame(); render();
    await alertModal(T('The judging'), `<p>${T('You caught nothing at all, so there was nothing to judge. Come back any time.')}</p>`);
    return true;
  }
  const score = contestScore(best); // worked out before the Pokémon is healed, which would raise it
  const mine = { who: T('You'), score, me: true };
  const board = [...CONTEST.rivals.map((r) => ({ who: trainerName(r), score: contestRivalScore(run.level) })), mine].sort((a, b) => b.score - a.score);
  const place = board.findIndex((x) => x.me); // 0 is first place
  const prize = CONTEST.prizes[place], cash = place < CONTEST.money.length ? CONTEST.money[place] * run.level : 0;
  if (prize) { S.bag[prize] = (S.bag[prize] || 0) + 1; S.money += cash; }
  markCaught(best.id, best.shiny);
  const room = S.party.length < 6;
  if (room) S.party.push(best); else S.pc.push(best);
  healMon(best);
  saveGame(); render();
  const places = [T('1st'), T('2nd'), T('3rd'), T('4th')];
  const rows = board.map((x, i) => `<li class="${x.me ? 'me' : ''}"><span>${places[i]} ${x.who}</span><b>${T`${x.score} pts`}</b></li>`).join('');
  const prizeHtml = prize
    ? `<p class="bridge-prize">${itemPic(prize)}<b>${ITEMS[prize].name}</b></p><p class="bridge-total">${T`and ${money(cash)}`}</p>`
    : `<p class="muted">${T('Only the first three take a prize.')}</p>`;
  await alertModal(T('The judging'), `<p>${T`Your ${monName(best)} scored <b>${score}</b> points.`}</p>
    <ol class="bridge-list contest-board">${rows}</ol>${prizeHtml}
    <p>${room ? T`${monName(best)} joined your party!` : T`Your party is full, so ${monName(best)} was sent to the PC.`}</p>`);
  return true;
}
