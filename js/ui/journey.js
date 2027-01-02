// Regions and journeys (GAME_DESIGN.md §22): the player's progress in each region, starting a journey, what is put away
// during it, how everything joins at its end, and the region switch in Explore.
//
// S always holds what is in use: the progress (PROGRESS) of S.region, and the party, PC, Bag and money (CARRIED).
//   S.regions   the progress in the other regions, by id
//   S.away      during a journey: the party, PC, Bag and money from before it. Otherwise null

const PROGRESS = ['starter', 'badges', 'champion', 'dex', 'beaten', 'gyms'];
const CARRIED = ['party', 'pc', 'bag', 'money'];
const pick = (obj, keys) => Object.fromEntries(keys.map((k) => [k, obj[k]]));

const here = () => REGIONS[S.region]; // the region the player is in
const progressIn = (region, st = S) => (region === st.region ? st : st.regions[region]); // undefined: never been there
const finished = (region) => { const p = progressIn(region); return !!p && p.champion; };
const latestGen = (st) => Math.max(...[st.region, ...Object.keys(st.regions)].map((r) => REGIONS[r].gen));

// Makes a saved game the one being played (null: none).
function enterGame(st) { S = st; openGen = st ? latestGen(st) : 1; }

function newProgress(starterId) {
  return { starter: starterId, badges: 0, champion: false, dex: { seen: { [starterId]: 1 }, caught: { [starterId]: 1 } }, beaten: {}, gyms: {} };
}
function newCarried(starterId) {
  return { party: [rollShiny(createPokemon(starterId, 5, { strong: true, noHidden: true }))], pc: [], bag: { pokeball: 5, potion: 3 }, money: 3000 };
}

// ---------- The Pokédex: one page for each region ----------
// A Pokémon counts on the page of every region it belongs to and that is open: during a journey, only the new one.
const openRegions = () => (S.away ? [S.region] : Object.keys(REGIONS).filter((r) => progressIn(r)));
const pagesWith = (id) => openRegions().filter((r) => belongsTo(id, r));
function markSeen(id) { for (const r of pagesWith(id)) progressIn(r).dex.seen[id] = 1; }
// shiny: it goes in the Shiny Dex too (dex.shiny, which saves from before January 2027 don't have).
function markCaught(id, shiny) {
  markSeen(id);
  for (const r of pagesWith(id)) { const { dex } = progressIn(r); dex.caught[id] = 1; if (shiny) dex.shiny = { ...dex.shiny, [id]: 1 }; }
}
const shiniesOf = (region) => progressIn(region).dex.shiny || {};
// The page that shows a Pokémon: this region's if it belongs there, or else another open one.
const pageOf = (id, region) => (belongsTo(id, region) ? region : pagesWith(id)[0] || region);

// The Shiny Charm is the reward for a region's Pokédex without a gap. Never during a journey, when such things are put away.
const charmDue = () => !S.away && !ownsItem('shinycharm') && openRegions().some((r) => regionSpecies(r).every((p) => progressIn(r).dex.caught[p.id]));
let _charmWaits = false;
// Gives it, once no other window is open. Called each time the hub shows (render), so older saves get it too.
async function charmCheck() {
  if (_charmWaits || !charmDue()) return;
  _charmWaits = true;
  while (document.querySelector('.modal-wrap')) await sleep(300);
  _charmWaits = false;
  if (!S || ui.screen !== 'hub' || !charmDue()) return;
  giveItem('shinycharm');
  saveGame(); render();
  await alertModal(T('Your Pokédex is complete!'), `<p>${T('You have caught every Pokémon of a region. This is for you:')}</p><ul class="reward-list">${rewardHtml(['shinycharm'])}</ul>`);
}

// ---------- Journeys ----------
// The next region to open, or undefined. It can be started by the Champion of the one before it, outside a journey.
const nextRegion = () => Object.keys(REGIONS).find((r) => !progressIn(r));
const canStart = (region) => region === nextRegion() && !S.away && Object.keys(REGIONS).every((r) => !progressIn(r) || finished(r));

// Everything from before is put away, and the player starts like in a new game.
function startJourney(region, starterId) {
  enterGame({ ...S, ...newProgress(starterId), ...newCarried(starterId), region,
    regions: { ...S.regions, [S.region]: pick(S, PROGRESS) }, away: pick(S, CARRIED) });
}
// The Champion of the new region gets everything back: the Pokémon go to the PC, the Bags and the money add up. Of items
// there is only one of, the player keeps one: in the hands of a Pokémon if one holds it, those of this journey first.
const onlyOne = (id) => ITEMS[id].unique || ITEMS[id].kind === 'key';
function endJourney() {
  const { away } = S, held = new Set();
  if (!away) return;
  for (const m of [...S.party, ...S.pc, ...away.party, ...away.pc]) {
    if (!m.item || !onlyOne(m.item)) continue;
    if (held.has(m.item)) { m.item = null; updateStats(m); } else held.add(m.item);
  }
  for (const [id, n] of Object.entries(away.bag)) S.bag[id] = (S.bag[id] || 0) + n;
  for (const id of Object.keys(S.bag)) if (onlyOne(id)) S.bag[id] = held.has(id) ? 0 : Math.min(1, S.bag[id]);
  S.pc = [...S.pc, ...away.party, ...away.pc];
  S.money += away.money;
  S.away = null;
}
// Travels between finished regions. The party, PC, Bag and money come along.
function goTo(region) {
  if (region === S.region || S.away || !finished(S.region) || !finished(region)) return false;
  const { [region]: there, ...others } = S.regions;
  enterGame({ ...S, ...there, region, regions: { ...others, [S.region]: pick(S, PROGRESS) } });
  return true;
}

// ---------- On screen ----------
// Why a region can't be entered now ('' if it can).
function regionLock(region) {
  if (region === S.region || canStart(region)) return '';
  if (S.away) return progressIn(region) ? T`Opens when you're the Champion of ${here().name}` : T`Needs the Champion of ${regionBefore(region).name}`;
  return finished(region) ? '' : T`Needs the Champion of ${regionBefore(region).name}`;
}
const regionBefore = (region) => Object.values(REGIONS)[REGIONS[region].gen - 2];
// The strip at the top of Explore with a tab for each region. There's nothing to choose while the game has one region.
function regionTabs() {
  const all = Object.values(REGIONS);
  if (all.length < 2) return '';
  return `<nav class="rtabs strip" data-strip="regions" aria-label="${T('Regions')}">${all.map((r) => {
    const lock = regionLock(r.id), now = r.id === S.region, start = canStart(r.id);
    const label = now ? T('You are here') : lock || (start ? T('Start a new journey') : T('Travel here'));
    return `<button class="rtab ${now ? 'here' : ''} ${lock ? 'locked' : ''}" data-act="region" data-id="${r.id}" title="${esc(label)}" aria-label="${esc(`${T`${r.name} region`}: ${label}`)}" ${now ? 'aria-current="true"' : ''}>
      ${lock ? '🔒 ' : ''}${r.name}${start ? ` <small>${T('New')}</small>` : ''}</button>`;
  }).join('')}</nav>`;
}
const countOf = (region) => { const list = regionSpecies(region), { dex } = progressIn(region); return { total: list.length, caught: Object.keys(dex.caught).length, seen: Object.keys(dex.seen).length }; };

function askJourney(region) {
  const { name } = REGIONS[region];
  return confirmModal(T`Start a new journey in ${name}?`, `<p>${T`You start from the beginning: a new partner at Lv 5, no badges, 5 Poké Balls, 3 Potions and ₽3,000.`}</p>
    <p>${T('Until you become the Champion there, all of this is put away safely, and you can\'t use it:')}</p>
    <ul class="reward-list"><li>${T('all your Pokémon, in your party and your PC')}</li><li>${T('all your items and your money')}</li><li>${T('all your TMs and key items, such as the Mega Bracelet')}</li></ul>
    <p>${T`<b>You can't go back to another region until you are the Champion of ${name}.</b> Then you get everything back, and you can travel between your regions as you like.`}</p>`,
  T('Start the journey'), T('Not yet'));
}
function visit(region) {
  ui.loc = REGIONS[region].places[0].id; ui.tab = 'explore'; ui.pcSel = ui.pcFree = null; ui.dexRegion = null;
}
