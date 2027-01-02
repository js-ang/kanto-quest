// The Battle Tent: Hoenn's signature place (GAME_DESIGN.md §5). Three battles in a row with three Pokémon, by the rules of
// one of three tents. The tents and prizes are in js/data/hoenn.js (TENT), the rules of battle in js/engine/tent.js.
// A run is only in memory, like the Bug-Catching Contest's: closing the game during a run drops it. Only copies fight, so
// nothing happens to your own Pokémon.

let tentToday = null; // which tent it is: stays the same until a run in it is over, so leaving doesn't roll again
let tentRun = null;   // { tent, level, team, won }. team: your three, as they are before a battle

const tentNow = () => { if (!tentToday || (!TENT.tents[tentToday].rental && !tentHasTeam(S.party))) tentToday = rollTent(S.party); return tentToday; };
const TENT_RULES = {
  slateport: () => [T`The tent lends you ${TENT.rentals} Pokémon. Choose ${TENT.team} of them.`, T('After a win you may trade one of them for one the beaten trainer used.')],
  verdanturf: () => [T('Pokémon choose their own moves here, and their nature decides which kind they like. You only choose who is in battle.'),
    T('With less than half of its HP, a Pokémon may start to like other moves.')],
  fallarbor: () => [T('Nobody can switch. Your Pokémon come in one after another, in the order you choose them.'),
    T`After ${ARENA_TURNS} turns between the same two Pokémon a judge decides, and the loser is out.`,
    T('The judge looks at Mind (attacking instead of waiting), Skill (moves that hit and are super effective) and Body (how much of its HP is left).')],
};
const tentName = (k) => T`${TENT.tents[k].town} tent`;

function tentDetail() {
  const lv = tentLevel(S.party);
  return `<div class="loc-head"><div><h2>${T('Battle Tent')}</h2>
      <p class="muted">${T('Three battles with three Pokémon. Every visit takes you to one of three tents, and each of them has rules of its own.')}</p></div>
      <span class="stat-pill">Lv ${lv}</span></div>
    <div class="bridge-card">
      <p class="bridge-total">${T`Win all ${TENT.battles} battles:`} <b>${money(TENT.pay * lv)}</b> ${T`and ${`<b>${TENT.prizes} × ${ITEMS[TENT.prize].name}</b>`}`}${itemPic(TENT.prize)}</p>
      <button class="btn primary big" data-act="tent">${T('Enter the tent')}</button>
    </div>
    ${foldPart('tent-rules', T('Rules'), `${Object.keys(TENT.tents).map((k) => `<h4>${tentName(k)}</h4><ul class="tower-list">${TENT_RULES[k]().map((x) => `<li>${x}</li>`).join('')}</ul>`).join('')}
      <h4>${T('In every tent')}</h4><ul class="tower-list">
      <li>${T`${TENT.battles} battles in a row. Your team is healed after every win, and if you lose once, there is no prize.`}</li>
      <li>${T('No items from the Bag, no Mega Evolution, Z-Moves, Dynamax or Terastallization.')}</li>
      <li>${T('With your own Pokémon: no legendary Pokémon and no two of the same.')}</li>
      <li>${T`With fewer than ${TENT.team} Pokémon that may enter, it is always the ${tentName('slateport')}.`}</li>
      <li>${T('No Exp. Points or EVs, and nothing to lose. You can come back as often as you like.')}</li></ul>`)}`;
}

// Which kinds of moves a nature likes, for Verdanturf's tent: first with half of its HP or more, then with less.
function palaceTaste(mon) {
  const [a, d, a2, d2] = PALACE_NATURES[mon.nature], say = (x, y) => T`attack ${x}%, defense ${y}%, support ${100 - x - y}%`;
  return `${T`${NATURES[mon.nature].name}: ${say(a, d)}`}${a === a2 && d === d2 ? '' : `<br>${T`Below half HP: ${say(a2, d2)}`}`}`;
}
// The button next to a Pokémon in the tent's lists that opens its card, and what makes it work in the window just opened.
const tentInfo = (m, i) => `<button class="btn small ghost" data-tentinfo="${i}" aria-label="${T('Details')} ${esc(monName(m))}">${T('Details')}</button>`;
function tentInfoClicks(mons) {
  document.querySelector('.modal-wrap:last-child').addEventListener('click', (e) => {
    const more = e.target.closest('[data-tentinfo]');
    if (more) modal({ body: monCard(mons[+more.dataset.tentinfo], -1, true), dismissable: true, pinned: true });
  });
}
// Asks for some of a list, in order. clash: which two can't go together. Resolves with their places in the list, or null.
function tentPick(mons, title, text, info, count = TENT.team, clash = (a, b) => a.id === b.id) {
  const chosen = [], rows = mons.map((m, i) => `<div class="tent-pick"><button class="pick" data-tent="${i}" aria-pressed="false">
      ${partySprite(m, 'mini')}<span>${shinyStar(m)}<b>${monName(m)}</b> Lv${m.level} ${typeBadges(POKEMON[m.id].types)}<br><small>${info(m)}</small></span><i class="tent-no" aria-hidden="true"></i></button>
      ${tentInfo(m, i)}</div>`).join('');
  const answer = modal({ title, body: `${text}<div class="pick-list">${rows}</div>`, wide: true, pinned: true,
    buttons: [{ label: T('Start'), value: true, cls: 'primary', disabled: true }, { label: T('Not now'), value: null }] });
  const wrap = document.querySelector('.modal-wrap:last-child');
  tentInfoClicks(mons);
  wrap.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-tent]');
    if (!btn || btn.disabled) return;
    const i = +btn.dataset.tent, at = chosen.indexOf(i);
    if (at >= 0) chosen.splice(at, 1); else if (chosen.length < count) chosen.push(i);
    for (const b of wrap.querySelectorAll('[data-tent]')) {
      const k = +b.dataset.tent, no = chosen.indexOf(k);
      b.setAttribute('aria-pressed', no >= 0);
      b.classList.toggle('on', no >= 0);
      b.querySelector('.tent-no').textContent = no >= 0 ? no + 1 : '';
      b.disabled = no < 0 && (chosen.length === count || chosen.some((x) => clash(mons[x], mons[k])));
      b.classList.toggle('disabled', b.disabled);
    }
    wrap.querySelector('[data-mi="0"]').disabled = chosen.length !== count;
  });
  return answer.then((ok) => (ok ? chosen : null));
}

async function tentEnter() {
  const key = tentNow(), tent = TENT.tents[key], level = tentLevel(S.party);
  if (tent.rental && !tentEnter.rentals) tentEnter.rentals = tentMons(TENT.rentals, level, [], true); // the same ones until a run is over
  const mons = tent.rental ? tentEnter.rentals : tentAllowed(S.party);
  const moves = (m) => m.moves.map((x) => MOVES[x.id].name).join(' · ');
  const picked = await tentPick(mons, tentName(key), `<ul class="tower-list">${TENT_RULES[key]().map((x) => `<li>${x}</li>`).join('')}</ul>`,
    tent.rules === 'palace' ? palaceTaste : moves);
  if (!picked) return;
  tentRun = { tent, level, team: picked.map((i) => tentCopy(mons[i])), won: 0 };
  tentBattle();
}

function tentBattle() {
  const run = tentRun, { tent, won } = run;
  const level = tent.rental ? run.level : Math.max(run.level, ...run.team.map((m) => m.level));
  const foe = tentFoe(tent, level, run.team), title = trainerName(foe);
  foe.team.forEach((m) => rollShiny(m)); // here, because they battle as copies and one can be traded for
  startBattle({
    kind: 'trainer', tower: true, tent: true, rules: tent.rules, party: run.team.map(tentCopy), enemy: foe.team.map(tentCopy), bg: TENT.id,
    trainer: { title, sprite: trainerSpriteUrl(foe.cls), reward: 0, intro: T`Battle ${won + 1} of ${TENT.battles}: ${title} wants to battle!` },
    onEnd: (result) => tentAfter(result, foe),
  });
}

async function tentAfter(result, foe) {
  const run = tentRun;
  ui.tab = 'explore'; ui.loc = TENT.id; ui.screen = 'hub';
  const over = () => { tentRun = null; tentToday = null; tentEnter.rentals = null; };
  if (result !== 'win') {
    over(); render();
    await alertModal(T('Your visit to the tent is over'), `<p>${T`Battles won: ${run.won} of ${TENT.battles}.`} ${T('Come back any time.')}</p>`);
    return true;
  }
  run.won++;
  if (run.won === TENT.battles) {
    const cash = TENT.pay * run.level;
    S.money += cash;
    S.bag[TENT.prize] = (S.bag[TENT.prize] || 0) + TENT.prizes;
    over(); saveGame(); render();
    await alertModal(T('You beat the tent!'), `<p>${T`You won all ${TENT.battles} battles. The prize is yours:`}</p>
      <p class="bridge-prize"><b>${money(cash)}</b></p><p class="bridge-prize">${itemPic(TENT.prize)}<b>${TENT.prizes} × ${ITEMS[TENT.prize].name}</b></p>`);
    return true;
  }
  render();
  for (let traded = !run.tent.rental; ;) {
    const go = await modal({ title: T`${trainerName(foe)} defeated!`,
      body: `<p>${T`Battles won: ${run.won} of ${TENT.battles}.`} ${T('Your team is healed.')}</p>${traded ? '' : `<p>${T('You may trade one of your Pokémon for one of theirs.')}</p>`}`,
      buttons: [{ label: T('Next battle'), value: 'go', cls: 'primary' }, ...(traded ? [] : [{ label: T('Trade'), value: 'trade' }]), { label: T('Leave the tent'), value: 'leave', cls: 'ghost' }] });
    if (go === 'go') { tentBattle(); return true; }
    if (go === 'trade') { traded = await tentTrade(foe); continue; }
    if (await confirmModal(T('Leave the tent?'), `<p>${T('You get no prize for the battles you have won.')}</p>`, T('Leave'), T('Stay'))) { over(); render(); return true; }
  }
}
// One of theirs for one of yours. Returns whether anything was traded.
async function tentTrade(foe) {
  const ask = (list, title) => {
    const answer = modal({ title, wide: true, pinned: true,
      body: `<div class="pick-list">${list.map((m, i) => `<div class="tent-pick"><button class="pick" data-mi="${i}">${partySprite(m, 'mini')}<span>${shinyStar(m)}<b>${monName(m)}</b> Lv${m.level} ${typeBadges(POKEMON[m.id].types)}<br><small>${m.moves.map((x) => MOVES[x.id].name).join(' · ')}</small></span></button>
        ${tentInfo(m, i)}</div>`).join('')}</div>`,
      buttons: [...list.map((m, i) => ({ value: i, inBody: true })), { label: T('Cancel'), value: null }] });
    tentInfoClicks(list);
    return answer;
  };
  const get = await ask(foe.team, T('Which one do you want?'));
  if (get === null) return false;
  const give = await ask(tentRun.team, T`Which one do you give for ${monName(foe.team[get])}?`);
  if (give === null) return false;
  const old = tentRun.team[give];
  tentRun.team[give] = tentCopy(foe.team[get]);
  toast(T`You traded ${monName(old)} for ${monName(foe.team[get])}.`);
  return true;
}

// The judge's board in Fallarbor's tent (the event 'judge' of tent.js): ○ for the better one, △ for a draw, ✕ for the other.
async function judgeBoard(e) {
  const mark = (n) => `<b class="j${n}">${['✕', '△', '○'][n]}</b>`, name = { mind: T('Mind'), skill: T('Skill'), body: T('Body') };
  const el = document.createElement('div');
  el.className = 'judge-board';
  el.innerHTML = `<div><span>${esc(e.names.p)}</span><i></i><span>${esc(e.names.e)}</span></div>
    ${e.rows.map((r, i) => `<div class="row" style="--i:${i}">${mark(r.p)}<i>${name[r.key]}</i>${mark(r.e)}</div>`).join('')}
    <div class="row sum" style="--i:3"><b>${e.p}</b><i>:</i><b>${e.e}</b></div>`;
  $id('arena').append(el);
  await sleep(3000);
  el.remove();
}
