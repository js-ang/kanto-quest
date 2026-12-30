// Nugget Bridge: Kanto's signature place (GAME_DESIGN.md §5). Five trainers in a row for money. Its trainers, the prize
// steps, the levels and its Nugget are in world.js, their teams in core.js (bridgeTeam).
// The prize grows with every win in a row and the trainers grow with it, from your team's level up to your level cap.
// Crossing the whole bridge also gives a Nugget, or a Big Nugget with 8 badges or as the Champion.

const bridgeLevel = () => Math.max(2, Math.round(teamAverage()));
const bridgeLadder = () => bridgeLevels(bridgeLevel(), currentCap());

function bridgeDetail() {
  const lv = bridgeLevel(), levels = bridgeLadder(), n = BRIDGE_TRAINERS.length, nug = bridgeNugget(S.badges, S.champion);
  return `<div class="loc-head"><div><h2>${T('Nugget Bridge Challenge')}</h2>
      <p class="muted">${T('Five trainers wait on the bridge, one after another, each one stronger than the last. Every win in a row raises the prize. Take the money after a win, or risk all of it for more.')}</p></div>
      <span class="stat-pill">Lv ${levels[0]}–${levels[n - 1]}</span></div>
    <div class="bridge-card">
      <ol class="bridge-list">${BRIDGE_TRAINERS.map((t, i) => `<li><span>${trainerName(t)} <small class="muted">Lv ${levels[i]}</small></span><b>${money(bridgePrize(i + 1, lv))}</b></li>`).join('')}</ol>
      <p class="bridge-total">${T`All five: <b>${money(bridgePrize(n, lv))}</b>`} ${T`and a ${`<b>${ITEMS[nug].name}</b>`}`}${itemPic(nug)}</p>
      <button class="btn primary big" data-act="bridge">${T('Cross the bridge')}</button>
    </div>
    ${foldPart('bridge-rules', T('Rules'), `<ul class="tower-list"><li>${T`${n} battles in a row. Your team is healed after every win. In battle you can use your Bag.`}</li>
      <li>${T('Each trainer is a little stronger than the one before, up to your level cap.')}</li>
      <li>${T('The money shown next to a trainer is the whole prize if you stop there.')}</li>
      <li>${T('After every win you can take the money, or go on to the next trainer for more.')}</li>
      <li>${T('If you lose once, all the prize money is gone.')}</li>
      <li>${T`Beat all ${n} and you also get a ${ITEMS[nug].name}, which you can sell in your Bag.`}</li>
      <li>${T('No Exp. Points or EVs. You can come back as often as you like.')}</li></ul>`)}`;
}

// i: which trainer, lv: the team's level when the run began (the prizes follow it, the trainers their own levels).
function bridgeBattle(i, lv) {
  const t = BRIDGE_TRAINERS[i], title = trainerName(t), levels = bridgeLevels(lv, currentCap());
  startBattle({
    kind: 'trainer', bridge: true, noXp: true, noLoss: true, enemy: buildTeam(bridgeTeam(i, S.badges, S.champion, levels[i], S.region), false, false, S.badges), bg: 'nuggetbridge',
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
  const won = `<p class="bridge-prize">${itemPic('nugget')}<b>${money(prize)}</b></p>`;
  S.money += prize; // from now on it's yours: closing the game here means taking it
  S.party.forEach(healMon); // also with Auto heal off
  saveGame(); render();
  if (last) {
    const nug = bridgeNugget(S.badges, S.champion);
    S.bag[nug] = (S.bag[nug] || 0) + 1;
    saveGame(); render();
    await alertModal(T('You crossed the bridge!'), `<p>${T`You beat all ${BRIDGE_TRAINERS.length} trainers. The prize is yours:`}</p>${won}
      <p class="bridge-prize">${itemPic(nug)}<b>${ITEMS[nug].name}</b></p><p class="muted">${T`Sell it in your Bag for ${money(ITEMS[nug].price)}.`}</p>`);
    return true;
  }
  const go = await modal({ title: T`${title} defeated!`, body: `<p>${T('Your prize so far:')}</p>${won}<p>${T`The next trainer raises it to <b>${money(bridgePrize(wins + 1, lv))}</b>, but if you lose, it's gone.`} ${T('Your team is healed.')}</p>`,
    buttons: [{ label: T('Take the money'), value: false }, { label: T('Next trainer'), value: true, cls: 'primary' }] });
  if (go) { S.money -= prize; saveGame(); bridgeBattle(wins, lv); return true; }
  toast(T`You took ${money(prize)}.`);
  return true;
}
