// Shared UI state, saving, HTML helpers, modals, and the move-learning / evolution flows.

const SAVE_KEY = 'kanto-quest-save-v1';
const SAVE_VERSION = 6;
let S = null; // the saved game state; enterGame (journey.js) sets it
const ui = { screen: 'title', tab: 'explore', loc: 'route1', battle: null, folds: {}, strips: {}, search: { mart: '', pc: '', bag: '', battle: '', give: '', use: '' }, pcType: '', pcSort: 'box', pcHeld: false, pcShiny: false, dexShiny: false, mart: 'buy' };

function newGameState(starterId) {
  return { version: SAVE_VERSION, region: 'kanto', regions: {}, away: null, ...newProgress(starterId), ...newCarried(starterId), autoHeal: true };
}

function saveGame() {
  if (!S) return;
  S.playedAt = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* storage unavailable */ }
  queueUpload(); // to the player's account, if they're logged in (account.js)
}
function loadGame() { try { return readSave(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }
// A save's text as a game state, brought up to date. Null if there is none or it can't be read.
function readSave(raw) {
  try {
    if (!raw) return null;
    const st = JSON.parse(raw);
    if (!st.region) Object.assign(st, { region: 'kanto', regions: {}, away: null }); // saves from before there were regions (version 6)
    if (!st.gyms) st.gyms = {};
    for (const m of [...st.party, ...st.pc, ...(st.away ? [...st.away.party, ...st.away.pc] : [])]) {
      _uid = Math.max(_uid, m.uid, m.joined ? m.joined.uid : 0);
      if (m.item === undefined) m.item = null; // saves from before held items
      if (m.ability === undefined) m.ability = rollAbilitySlot(m.id, 0); // saves from before abilities
      if (m.gender === undefined) m.gender = rollGender(m.id);
      if (!m.nature) m.nature = natureFromUid(m.uid); // saves from before natures and EVs (version 5)
      if (!m.evs) m.evs = noEvs();
      delete m._mega; delete m._dmax; delete m._tera; delete m._eaten;
      m.stats = calcStats(m);
      m.hp = Math.min(m.hp, m.stats.hp);
    }
    // Version 4 brought the real level-up movesets: every Pokémon gets the last 4 moves it would know
    // at its level, and earlier gym wins give that gym's TM.
    if ((st.version || 0) < 4) {
      for (const m of [...st.party, ...st.pc]) m.moves = defaultMoves(m.id, m.level);
      GYM_TMS.slice(0, st.badges || 0).forEach((tm) => { st.bag[tm] = 1; });
    }
    if (st.autoHeal === undefined) { st.autoHeal = true; st.party.forEach(healMon); } // saves from when there was a Pokémon Center
    // XP Candies were removed from the game: any left in the Bag are refunded at their Mart price.
    const CANDY_REFUND = { xpcandys: 500, xpcandym: 1500, xpcandyl: 4000 };
    for (const [k, price] of Object.entries(CANDY_REFUND)) {
      if (st.bag[k] > 0) st.money += st.bag[k] * price;
      delete st.bag[k];
    }
    st.version = SAVE_VERSION;
    return st;
  } catch (e) { return null; }
}
function hasSave() { try { return !!localStorage.getItem(SAVE_KEY); } catch (e) { return false; } }

// me: the player's progress in the region of the place.
function locUnlocked(loc, me = S) { return me.badges >= loc.badges && (!loc.champion || me.champion); }
function currentCap() { return levelCap(S.badges, S.champion, S.starter, S.region); }
// XP rules for a battle: Fast XP and the battle's own bonus multiply; the Exp. Share only counts while it's on.
function battleXp(opts) {
  if (opts.tower || opts.noXp) return { none: true };
  return { mult: (S.fastXp ? FAST_XP : 1) * (opts.xpMult || 1), share: !!S.expShare && ownsItem('expshare'), cap: currentCap() };
}

// ---------- Held items and gimmicks ----------
// Gimmicks the player has unlocked, from the key items in the bag.
function playerKeys() {
  const k = {};
  for (const [g, item] of Object.entries(GIMMICK_KEY)) k[g] = (S.bag[item] || 0) > 0;
  return k;
}
// Owned = in the bag or held by any Pokémon.
function ownsItem(id) { return (S.bag[id] || 0) > 0 || [...S.party, ...S.pc].some((m) => m.item === id); }
function giveItem(id) { if (!ownsItem(id) || !ITEMS[id].unique) S.bag[id] = (S.bag[id] || 0) + 1; }
const isHoldable = (id) => ['mega', 'zcrystal', 'berry', 'hold'].includes(ITEMS[id].kind);
// The only ways an item goes between the Bag and a Pokémon outside battle, so none is ever lost or doubled.
function takeHeld(mon) { // back to the Bag; returns the item, or null if there was none
  const id = mon.item;
  if (!id) return null;
  S.bag[id] = (S.bag[id] || 0) + 1;
  mon.item = null;
  updateStats(mon); // an item can decide its form (HELD_FORMS)
  return id;
}
function holdItem(mon, id) { // from the Bag; what it held goes back there
  if (!(S.bag[id] > 0) || !isHoldable(id)) return false;
  takeHeld(mon);
  S.bag[id]--;
  mon.item = id;
  updateStats(mon);
  return true;
}
const swapHeld = (a, b) => { [a.item, b.item] = [b.item, a.item]; updateStats(a); updateStats(b); }; // or just moves it, if one holds nothing
const genderSign = (m) => (m.gender ? `<span class="gender g-${m.gender}">${GENDER_SIGN[m.gender]}</span>` : '');
function abilityLine(m) {
  const a = abilityOf(m);
  return `<div class="mc-ability"><b>${ABILITIES[a].name}</b>${m.ability === 'H' ? T(' <span class="hidden-tag">Hidden</span>') : ''}
    <small class="muted">${ABILITIES[a].desc}</small></div>`;
}
// Its nature (▲ the stat it raises, ▼ the one it lowers) and EV total, and all six stats with their IVs and EVs.
const natureArrows = (n) => (n.up ? `<span class="nat-up">▲ ${STAT_NAMES[n.up]}</span> <span class="nat-down">▼ ${STAT_NAMES[n.down]}</span>` : '');
function statsHtml(m) {
  const n = natureEffect(m);
  return `<div class="mc-nature"><span>${T`Nature: ${`<b>${NATURES[m.nature].name}</b>`}`} ${natureArrows(n)}${m.mint ? ` <small class="muted">${T`(with a ${ITEMS[m.mint + 'mint'].name})`}</small>` : ''}</span>
      <small class="muted">${T`EVs: ${evTotal(m)}/${MAX_EVS}`}</small></div>
    <div class="mc-stats">${STAT_KEYS.map((k) => `<span class="${n.up === k ? 'nat-up' : n.down === k ? 'nat-down' : ''}"><small>${STAT_NAMES[k]}</small><b>${m.stats[k]}</b>
      <span class="mc-train"><small ${(m.hyper || []).includes(k) ? `class="capped" title="${T('Counts as 31 thanks to a Bottle Cap')}"` : ''}>${T`IV ${ivOf(m, k)}`}</small><small>${T`EV ${evOf(m, k)}`}</small></span></span>`).join('')}</div>`;
}
const HONEY_PRICE = 450; // what the Honey of a Pokémon with Honey Gather sells for
// Items a Pokémon with Pickup can find after a battle, by badges.
function pickupPool() {
  const pool = ['potion', 'pokeball', 'oranberry', 'cheriberry', 'pechaberry', 'rawstberry'];
  if (S.badges >= 2) pool.push('superpotion', 'greatball', 'sitrusberry', 'chestoberry', 'aspearberry', 'persimberry');
  if (S.badges >= 4) pool.push('hyperpotion', 'ultraball', 'revive', 'lumberry');
  if (S.badges >= 6) pool.push('liechiberry', 'ganlonberry', 'salacberry', 'petayaberry', 'apicotberry');
  return pool;
}
// One line on what a reward item does, for reward pop-ups.
function rewardHtml(ids) {
  return ids.map((id) => `<li>${itemPic(id)}<b>${ITEMS[id].name}</b> — <small>${ITEMS[id].desc}</small></li>`).join('');
}

// What losing a battle costs now.
const lossMoney = () => Math.min(S.money, Math.max(...S.party.map((m) => m.level)) * LOSS_PAYOUT[S.badges]);

// ---------- HTML helpers ----------
// Search boxes: small letters, without spaces, accents or signs.
const plain = (s) => String(s).toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu, '');
const searchBox = (key, label) => `<input class="search" type="search" data-search="${key}" value="${esc(ui.search[key])}" placeholder="${label}" aria-label="${label}" autocomplete="off" spellcheck="false">`;
// The items that match a search: by name, and TMs also by their type.
const findItems = (list, query) => { const q = plain(query); return list.filter((k) => [ITEMS[k].name, k, ITEMS[k].kind === 'tm' ? typeName(MOVES[ITEMS[k].move].type) + ' ' + MOVES[ITEMS[k].move].type : ''].some((x) => plain(x).includes(q))); };
const heldPic = (m) => (m.item ? `<img class="held-pic" src="${itemPicUrl(m.item)}" alt="${esc(ITEMS[m.item].name)}" title="${esc(ITEMS[m.item].name)}">` : '');
const itemPic = (id) => `<img class="item-pic" src="${itemPicUrl(id)}" alt="" loading="lazy">`;
// The kind of a move (P, S or X), as the official icons show it: a burst, rings, or a white swirl on grey.
const catIcon = (cat) => `<i class="cat cat-${cat}" role="img" aria-label="${T(CAT_NAME[cat])}" title="${T(CAT_NAME[cat])}"></i>`;
const listText = (names) => names.join(T(', '));
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const typeBadge = (t) => `<span class="type" style="--c:${TYPE_COLORS[t]}">${typeName(t)}</span>`;
const typeBadges = (types) => types.map(typeBadge).join('');
const teraBadge = (t) => `<span class="type tera-type" style="--c:${TYPE_COLORS[t]}" title="${T('Tera type')}">◆ ${typeName(t)}</span>`;
const money = (n) => `₽${n.toLocaleString()}`;
const STATUS_LABEL = { brn: 'BRN', psn: 'PSN', tox: 'PSN', par: 'PAR', slp: 'SLP', frz: 'FRZ' }; // tox = badly poisoned
const statusChip = (s) => (s ? `<span class="status st-${s}">${T(STATUS_LABEL[s])}</span>` : '');
const confusedChip = () => `<span class="status st-cnf" title="${T('Confused')}">${T('CNF')}</span>`;

// Sized by the Pokémon's height (menuScale); `full` fills the box instead.
// id: a species, or a Pokémon's look (lookOf).
function spriteImg(id, { back = false, shiny = false, cls = '', silhouette = false, still = false, full = false } = {}) {
  return `<img class="sprite ${cls}${silhouette ? ' silhouette' : ''}" src="${spriteUrl(id, back, shiny)}" alt="${esc(POKEMON[parseInt(id)].name)}" loading="lazy" onerror="this.classList.add('broken')"${full ? '' : ` style="--size:${menuScale(id).toFixed(3)}"`}${still ? ' onload="freezeSprite(this)"' : ''}>`;
}
// Swaps an animated sprite for a still picture of it.
function freezeSprite(img) {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  c.className = img.className;
  c.style.cssText = img.style.cssText;
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', img.alt);
  c.getContext('2d').drawImage(img, 0, 0);
  img.replaceWith(c);
}
// A party member's sprite and label: fainted ones are gray, still and marked "Fainted" (their card gets .fainted).
const partySprite = (m, cls) => spriteImg(lookOf(m), { cls: cls + (m.hp <= 0 ? ' ko' : ''), still: m.hp <= 0, shiny: m.shiny });
// The star by a shiny Pokémon's name.
const shinyStar = (m) => (m.shiny ? `<i class="shiny-star" role="img" aria-label="${T('Shiny')}" title="${T('Shiny')}"></i>` : '');
const koLabel = (m) => (m.hp <= 0 ? `<span class="status st-fnt">${T('Fainted')}</span>` : '');
// A gym badge in full color, or as a dark silhouette until it's earned.
function badgeImg(i, earned, cls = '') {
  const name = here().gyms[i].badge + (earned ? '' : T(' (not earned)'));
  return `<img class="badge ${earned ? 'earned' : ''} ${cls}" src="${badgeUrl(i, S.region)}" alt="${name}" title="${name}">`;
}
function hpColor(frac) { return frac > 0.5 ? 'hp-good' : frac > 0.2 ? 'hp-mid' : 'hp-low'; }
function hpBar(hp, max) {
  const f = Math.max(0, hp / max);
  return `<div class="bar hp"><div class="fill ${hpColor(f)}" style="width:${(f * 100).toFixed(1)}%"></div></div>`;
}
function xpFrac(mon) {
  if (mon.level >= 100) return 1;
  const a = xpForLevel(mon.level), b = xpForLevel(mon.level + 1);
  return Math.max(0, Math.min(1, (mon.xp - a) / (b - a)));
}
// A move with its type, power and PP. how = 'tap': tapping it opens its description; 'open': the description always shows.
function moveChip(slot, how = 'open') {
  const mv = MOVES[slot.id];
  const pow = mv.cat === 'X' ? T('Status') : mv.fixed ? T('Lv dmg') : mv.pow ? T`Pow ${mv.pow}` : T('Pow varies');
  const inside = `<b>${mv.name}</b><small>${catIcon(mv.cat)} ${typeName(mv.type)} · ${pow} · PP ${slot.pp}/${mv.pp}</small><span class="move-desc" ${how === 'tap' ? 'hidden' : ''}>${moveDesc(mv, true)}</span>`;
  return how === 'tap' ? `<button class="movechip" style="--c:${TYPE_COLORS[mv.type]}" data-movedesc aria-expanded="false">${inside}</button>`
    : `<div class="movechip" style="--c:${TYPE_COLORS[mv.type]}">${inside}</div>`;
}
// Tapping a move in the party or in the Pokédex opens or closes its description.
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-movedesc]');
  if (!el) return;
  const text = el.querySelector('.move-desc') || el.nextElementSibling;
  text.hidden = !text.hidden;
  (el.querySelector('[aria-expanded]') || el).setAttribute('aria-expanded', !text.hidden);
});

// ---------- Toast ----------
let _toastTimer = null;
function toast(text) {
  const el = document.getElementById('toast');
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(_toastTimer);
  _toastTimer = setTimeout(() => el.classList.remove('show'), 2600);
}

// ---------- Modal ----------
// buttons: [{ label, value, cls, disabled }]. Resolves with the clicked button's value.
// A button with `inBody: true` isn't drawn at the bottom: the body has its own button for it, data-mi="its index".
// pinned: only the body scrolls, so the buttons stay in sight on small screens. note: a line above the buttons.
function modal({ title, body = '', buttons = [{ label: T('OK'), value: true }], wide = false, dismissable = false, pinned = false, note = '' }) {
  return new Promise((resolve) => {
    const wrap = document.createElement('div');
    wrap.className = 'modal-wrap';
    wrap.innerHTML = `<div class="modal${wide ? ' wide' : ''}${pinned ? ' pinned' : ''}" role="dialog" aria-modal="true">
      ${title ? `<h2>${title}</h2>` : ''}<div class="modal-body">${body}</div>${note ? `<p class="modal-note">${note}</p>` : ''}
      <div class="modal-buttons">${buttons.map((b, i) => (b.inBody ? '' : `<button class="btn ${b.cls || ''}" data-mi="${i}" ${b.disabled ? 'disabled' : ''}>${b.label}</button>`)).join('')}</div>
    </div>`;
    const close = (v) => { wrap.remove(); resolve(v); };
    wrap.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-mi]');
      if (btn && !btn.disabled) close(buttons[+btn.dataset.mi].value);
      else if (dismissable && e.target === wrap) close(null);
    });
    document.body.appendChild(wrap);
    const first = wrap.querySelector('[data-mi]:not([disabled])');
    if (first) first.focus({ preventScroll: true }); // a long window opens at its top
  });
}
const alertModal = (title, body) => modal({ title, body });
const confirmModal = (title, body, yes = T('Yes'), no = T('No')) =>
  modal({ title, body, buttons: [{ label: yes, value: true, cls: 'primary' }, { label: no, value: false }] });

// Pick a party member. filter(mon) → true if selectable. info(mon): a text shown next to its HP. Returns index or null.
function pickPartyMember(title, filter, note = '', info = null) {
  const body = `${note ? `<p>${note}</p>` : ''}<div class="pick-list">${S.party.map((m, i) => {
    const ok = filter(m);
    return `<button class="pick ${ok ? '' : 'disabled'} ${m.hp <= 0 ? 'fainted' : ''}" data-pick="${i}" ${ok ? '' : 'disabled'}>
      ${partySprite(m, 'mini')}<span>${shinyStar(m)}<b>${monName(m)}</b> Lv${m.level} ${koLabel(m) || statusChip(m.status)}<br>
      <small>${`HP ${m.hp}/${m.stats.hp}`}${info ? ` · ${info(m)}` : ''}</small></span></button>`;
  }).join('')}</div>`;
  return new Promise((resolve) => {
    modal({ title, body, buttons: [{ label: T('Cancel'), value: null }] }).then(resolve);
    const wrap = document.querySelector('.modal-wrap:last-child');
    wrap.addEventListener('click', (e) => {
      const b = e.target.closest('[data-pick]');
      if (b && !b.disabled) { wrap.remove(); resolve(+b.dataset.pick); }
    });
  });
}

// ---------- Move learning ----------
// Moves with their descriptions, each with its own button (for modal() buttons marked inBody).
const movePicks = (slots, label) => `<div class="move-picks">${slots.map((m, i) =>
  `<div class="move-pick">${moveChip(m)}<button class="btn small" data-mi="${i}" aria-label="${label} ${MOVES[m.id].name}">${label}</button></div>`).join('')}</div>`;
async function learnMoveFlow(mon, moveId) {
  const mv = MOVES[moveId];
  if (mon.moves.some((m) => m.id === moveId)) return;
  if (mon.moves.length < 4) {
    mon.moves.push({ id: moveId, pp: mv.pp });
    await alertModal(T('New move!'), `<p>${T`<b>${monName(mon)}</b> learned <b>${mv.name}</b>!`}</p>`);
    return;
  }
  const buttons = mon.moves.map((m, i) => ({ value: i, inBody: true }));
  buttons.push({ label: T`Don't learn ${mv.name}`, value: -1, cls: 'ghost' });
  const body = `<p>${T`<b>${monName(mon)}</b> wants to learn <b>${mv.name}</b>, but it already knows 4 moves.`}</p>
    ${moveChip({ id: moveId, pp: mv.pp })}<p>${T('Current moves:')}</p>
    ${movePicks(mon.moves, T('Forget'))}`;
  const choice = await modal({ title: T('Learn a new move?'), body, buttons, wide: true });
  if (choice >= 0) {
    const old = MOVES[mon.moves[choice].id].name;
    mon.moves[choice] = { id: moveId, pp: mv.pp };
    await alertModal(T('1, 2 and… Poof!'), `<p>${T`${monName(mon)} forgot ${old} and learned <b>${mv.name}</b>!`}</p>`);
  }
}

// ---------- Evolution ----------
// The Pokémon glows, light swirls in and covers it, then bursts open to show the new one. The timing of each part
// is in style.css (.evo-scene).
async function evolutionScene(fromId, toId, name, shiny) {
  const wrap = document.createElement('div');
  wrap.className = 'modal-wrap evo-scene';
  const parts = (n, cls) => Array.from({ length: n }, (_, i) => `<i class="${cls}" style="--a:${Math.round(i * 360 / n)}deg;--d:${(i % 6) * 0.16}s;--r:${95 + (i * 37) % 45}px"></i>`).join('');
  wrap.innerHTML = `<div class="modal" role="dialog" aria-modal="true"><div class="evo-stage">
      ${spriteImg(fromId, { cls: 'big evo-old', shiny })}${spriteImg(toId, { cls: 'big evo-new', shiny })}
      ${parts(24, 'evo-swirl')}<div class="evo-orb"></div><div class="evo-ring"></div>${parts(18, 'evo-spark')}
    </div><p>${T`<b>${name}</b> is evolving!`}</p></div>`;
  document.body.appendChild(wrap);
  await sleep(5200);
  wrap.remove();
}
async function evolveFlow(mon, toId) {
  const from = monName(mon);
  const go = await modal({
    title: T('What?'),
    body: `<div class="evo">${spriteImg(mon.id, { cls: 'big pulse', shiny: mon.shiny })}</div><p>${T`<b>${from}</b> is evolving!`}</p>`,
    buttons: [{ label: T('Let it evolve'), value: true, cls: 'primary' }, { label: T('Stop'), value: false }],
  });
  if (!go) { toast(T`${from} did not evolve.`); return false; }
  await evolutionScene(mon.id, toId, from, mon.shiny);
  const fromId = mon.id;
  evolve(mon, toId);
  markCaught(toId, mon.shiny);
  await alertModal(T('Congratulations!'), `<div class="evo">${spriteImg(toId, { cls: 'big', shiny: mon.shiny })}</div>
    <p>${T`Your <b>${from}</b> evolved into <b>${POKEMON[toId].name}</b>!`}</p>`);
  // Evolution moves first (like the real games); if the species has none, offer its strongest new move.
  const evoMoves = evolutionMoves(toId).filter((m) => !mon.moves.some((x) => x.id === m));
  if (evoMoves.length) for (const m of evoMoves) await learnMoveFlow(mon, m);
  else if (!evolutionMoves(toId).length) { const newMove = evolutionMove(mon); if (newMove) await learnMoveFlow(mon, newMove); }
  // Shedinja: the shell that Nincada leaves behind.
  const shed = shedOf(mon, fromId, S.party, S.bag);
  if (shed) {
    S.bag.pokeball--;
    S.party.push(shed);
    markCaught(shed.id, shed.shiny);
    await alertModal(T('Oh?'), `<div class="evo">${spriteImg(shed.id, { cls: 'big', shiny: shed.shiny })}</div>
    <p>${T`A <b>${monName(shed)}</b> appeared in one of your Poké Balls! It joined your party.`}</p>`);
  }
  return true;
}

// Party slot first-alive helper.
function firstAlive() { return S.party.findIndex((m) => m.hp > 0); }
// Can the party battle? With Auto heal on it always can, also with a hurt Pokémon fresh from the PC.
function teamReady() {
  if (S.autoHeal) S.party.forEach(healMon);
  if (firstAlive() >= 0) return true;
  toast(T('Your Pokémon need rest! Turn on Auto heal or use a Revive.'));
  return false;
}
