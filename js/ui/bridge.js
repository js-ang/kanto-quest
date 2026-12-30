// Nugget Bridge: five trainers in a row for money. Its trainers and prizes are in world.js, their teams in core.js (bridgeTeam).

const bridgeLevel = () => Math.max(2, Math.round(teamAverage()));
const nuggetPic = '<img class="item-pic" src="img/items/nugget.png" alt="">';

function bridgeDetail() {
  const lv = bridgeLevel(), n = BRIDGE_TRAINERS.length;
  return `<div class="loc-head"><div><h2>${T('Nugget Bridge Challenge')}</h2>
      <p class="muted">${T('Five trainers wait on the bridge, one after another, at your team\'s level. Each one pays the same. Take the money after a win, or risk it for more.')}</p></div>
      <span class="stat-pill">Lv ${lv}</span></div>
    <div class="bridge-card">
      <ol class="bridge-list">${BRIDGE_TRAINERS.map((t, i) => `<li><span>${trainerName(t)}</span><b>${nuggetPic}${money(bridgePrize(1, lv))}</b></li>`).join('')}</ol>
      <p class="bridge-total">${T`All five: <b>${money(bridgePrize(n, lv))}</b>`}</p>
      <button class="btn primary big" data-act="bridge">${T('Cross the bridge')}</button>
    </div>
    ${foldPart('bridge-rules', T('Rules'), `<ul class="tower-list"><li>${T`${n} battles in a row. Your team is healed after every win. In battle you can use your Bag.`}</li>
      <li>${T('After every win you can take the money, or go on to the next trainer for more.')}</li>
      <li>${T('If you lose once, all the prize money is gone.')}</li>
      <li>${T('No Exp. Points or EVs. You can come back as often as you like.')}</li></ul>`)}`;
}

// i: which trainer, lv: the team's level when the run began.
function bridgeBattle(i, lv) {
  const t = BRIDGE_TRAINERS[i], title = trainerName(t);
  startBattle({
    kind: 'trainer', bridge: true, noXp: true, noLoss: true, enemy: buildTeam(bridgeTeam(i, S.badges, S.champion, lv, S.region), false, false, S.badges), bg: 'nuggetbridge',
    trainer: { title, sprite: trainerSpriteUrl(t.cls), reward: 0, intro: T`Trainer ${i + 1} of ${BRIDGE_TRAINERS.length}: ${title} wants to battle!` },
    onEnd: (result) => bridgeEnd(result, i, lv),
  });
}
async function bridgeEnd(result, i, lv) {
  const wins = i + 1, last = wins === BRIDGE_TRAINERS.length, prize = bridgePrize(wins, lv), title = trainerName(BRIDGE_TRAINERS[i]);
  ui.tab = 'explore'; ui.loc = 'nuggetbridge'; ui.screen = 'hub';
  if (result !== 'win') {
    render();
    await alertModal(T('Your run on the bridge is over'), `<p>${T`Trainers beaten: ${i} of ${BRIDGE_TRAINERS.length}.`}${i ? ` ${T`The prize of ${money(bridgePrize(i, lv))} is gone.`}` : ''}</p>`);
    return true;
  }
  const won = `<p class="bridge-prize">${nuggetPic}<b>${money(prize)}</b></p>`;
  S.money += prize; // from now on it's yours: closing the game here means taking it
  S.party.forEach(healMon); // also with Auto heal off
  saveGame(); render();
  if (last) {
    await alertModal(T('You crossed the bridge!'), `<p>${T('You beat all five trainers. The prize is yours:')}</p>${won}`);
    return true;
  }
  const go = await modal({ title: T`${title} defeated!`, body: `<p>${T('Your prize so far:')}</p>${won}<p>${T`The next trainer raises it to <b>${money(bridgePrize(wins + 1, lv))}</b>, but if you lose, it's gone.`} ${T('Your team is healed.')}</p>`,
    buttons: [{ label: T('Take the money'), value: false }, { label: T('Next trainer'), value: true, cls: 'primary' }] });
  if (go) { S.money -= prize; saveGame(); bridgeBattle(wins, lv); return true; }
  toast(T`You took ${money(prize)}.`);
  return true;
}
