// Nugget Bridge: five trainers in a row for money. Its trainers and prizes are in world.js, their teams in core.js (bridgeTeam).

const bridgeLevel = () => Math.max(2, Math.round(teamAverage()));
const nuggetPic = '<img class="item-pic" src="img/items/nugget.png" alt="">';

function bridgeDetail() {
  const lv = bridgeLevel(), n = BRIDGE_TRAINERS.length;
  return `<div class="loc-head"><div><h2>${T('Nugget Bridge Challenge')}</h2>
      <p class="muted">${T('Five trainers wait on the bridge, one after another, at your team\'s level. The prize grows with every win: take it, or risk it for more.')}</p></div>
      <span class="stat-pill">Lv ${lv}</span></div>
    <div class="bridge-card">
      <ol class="bridge-list">${BRIDGE_TRAINERS.map((t, i) => `<li><span>${trainerName(t)}</span><b>${nuggetPic}${money(bridgePrize(i + 1, lv))}</b></li>`).join('')}</ol>
      <button class="btn primary big" data-act="bridge">${T('Cross the bridge')}</button>
    </div>
    ${foldPart('bridge-rules', T('Rules'), `<ul class="tower-list"><li>${T`${n} battles in a row, with no healing in between. In battle you can use your Bag.`}</li>
      <li>${T('After every win you can take the prize, or go on to the next trainer for a bigger one.')}</li>
      <li>${T('If you lose, the prize is gone, but you lose none of your own money.')}</li>
      <li>${T('No Exp. Points or EVs. You can come back as often as you like.')}</li></ul>`)}`;
}

// i: which trainer, lv: the team's level when the run began.
function bridgeBattle(i, lv) {
  const t = BRIDGE_TRAINERS[i], title = trainerName(t);
  startBattle({
    kind: 'trainer', bridge: true, noXp: true, noLoss: true, run: true, enemy: buildTeam(bridgeTeam(i, S.badges, S.champion, lv, S.region), false, false, S.badges), bg: 'nuggetbridge',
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
  const won = `<p class="bridge-prize">${nuggetPic}<b>${money(prize)}</b></p>`, stuck = firstAlive() < 0; // stuck: both sides' last Pokémon fainted together
  S.money += prize; // from now on it's yours: closing the game here means taking it
  const rest = () => { if (S.autoHeal) S.party.forEach(healMon); saveGame(); };
  if (last || stuck) {
    rest(); render();
    await alertModal(last ? T('You crossed the bridge!') : T`${title} defeated!`, `<p>${last ? T('You beat all five trainers. The prize is yours:') : T('None of your Pokémon can go on, so you take the prize:')}</p>${won}`);
    return true;
  }
  saveGame(); render();
  const go = await modal({ title: T`${title} defeated!`, body: `<p>${T('Your prize so far:')}</p>${won}<p>${T`The next trainer raises it to <b>${money(bridgePrize(wins + 1, lv))}</b>, but if you lose, it's gone.`}</p>
      <div class="bridge-team">${S.party.map((m) => `<div>${partySprite(m, 'mini')}${hpBar(m.hp, m.stats.hp)}</div>`).join('')}</div>`,
    buttons: [{ label: T('Take the money'), value: false }, { label: T('Next trainer'), value: true, cls: 'primary' }] });
  if (go) { S.money -= prize; saveGame(); bridgeBattle(wins, lv); return true; }
  rest(); render();
  toast(T`You took ${money(prize)}.`);
  return true;
}
