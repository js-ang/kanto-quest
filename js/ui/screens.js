// Title, starter selection, and the hub (explore, gyms, party, bag, PC, Pokédex, mart).

function render() {
  const app = document.getElementById('app');
  for (const el of app.querySelectorAll('[data-strip]')) ui.strips[el.dataset.strip] = [el.scrollLeft, el.scrollTop];
  if (ui.screen === 'title') app.innerHTML = titleScreen();
  else if (ui.screen === 'starter') app.innerHTML = starterScreen();
  else if (ui.screen === 'hub') {
    app.innerHTML = hubScreen();
    app.querySelectorAll('[data-strip]').forEach(startStrip);
    for (const m of S.party) preload(battleSpriteUrl(m.id, true, null, m.shiny)); // ready before the next battle
    charmCheck();
  }
  else if (ui.screen === 'dig') { app.innerHTML = digScreen(); startDig(); }
}

// Explore's strips (data-strip): the regions, the places every region has, and the region's own places, which are a list
// down the side on computers. Each stays where you scrolled it, and where you are is always in view after a new page.
function startStrip(list) {
  [list.scrollLeft, list.scrollTop] = ui.strips[list.dataset.strip] || [0, 0];
  const showActive = () => {
    const at = list.querySelector('.active, .here'), a = at && at.getBoundingClientRect(), l = list.getBoundingClientRect();
    if (a && (a.left < l.left || a.right > l.right)) list.scrollLeft += a.left - l.left - (l.width - a.width) / 2;
    if (a && (a.top < l.top || a.bottom > l.bottom)) list.scrollTop += a.top - l.top - (l.height - a.height) / 2;
    fadeStrip(list);
  };
  list.addEventListener('scroll', () => fadeStrip(list), { passive: true });
  // The mouse wheel moves a strip sideways, until it reaches its end.
  list.addEventListener('wheel', (e) => {
    if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || list.scrollHeight > list.clientHeight + 1) return;
    const before = list.scrollLeft;
    list.scrollLeft += e.deltaY * (e.deltaMode === 1 ? 30 : 1);
    if (list.scrollLeft !== before) e.preventDefault();
  }, { passive: false });
  new ResizeObserver(showActive).observe(list); // right away, and when a phone is turned
}
// A side fades out where a strip goes on.
function fadeStrip(list) {
  list.classList.toggle('more-left', list.scrollLeft > 2);
  list.classList.toggle('more-right', list.scrollLeft + list.clientWidth < list.scrollWidth - 2);
}

// Switches between English and Chinese (js/i18n/lang.js), on the title screen and in the top bar.
const langButton = () => `<button class="btn ghost langbtn" data-act="lang" title="${LANG === 'zh' ? 'Switch to English' : '切换为中文'}">
  <span class="${LANG === 'en' ? 'on' : ''}">English</span> / <span class="${LANG === 'zh' ? 'on' : ''}" lang="zh-Hans">中文</span></button>`;

// ---------- Title & starter ----------
function titleScreen() {
  const can = hasSave();
  return `<div class="title-screen">
    <div class="title-sprites">${[25, 6, 9, 3].map((id) => spriteImg(id, { cls: 'big', full: true })).join('')}</div>
    <h1 class="logo">${T("Champion's Journey")}</h1>
    <p class="tagline">${T('Catch them all. Earn 8 badges. Become the Champion.')}</p>
    <div class="title-buttons">
      ${can ? `<button class="btn primary big" data-act="continue">${T('Continue')}</button>` : ''}
      <button class="btn ${can ? '' : 'primary'} big" data-act="newgame">${T('New Game')}</button>
    </div>
    <div class="title-lang">${accountButton()} ${guideButton()} ${langButton()}</div>
    ${account ? `<p class="muted title-sync">${T`Logged in as ${`<b>${esc(account.email)}</b>`}.`} <span id="sync-line" role="status">${syncText()}</span></p>` : ''}
  </div>`;
}

const STARTER_BLURB = {
  1: 'A strange seed was planted on its back at birth. Steady and sturdy.',
  4: 'The flame on its tail shows its life force. Fast and fierce.',
  7: 'It shelters in its shell, then strikes back with water. Tough and reliable.',
  152: 'The leaf on its head gives off a sweet, calming scent. Gentle and steady.',
  155: 'Flames burst from its back when it is startled. Shy but quick.',
  158: 'It bites anything that moves, just for fun. Strong and full of energy.',
  252: 'It climbs walls with the tiny hooks on its feet and never loses its cool. Quick and calm.',
  255: 'A flame burns deep inside it, so a hug from it is very warm. Lively and brave.',
  258: 'The fin on its head feels the slightest movement of water and air. Strong and dependable.',
  387: 'Its shell is made of earth and gets harder when it drinks water. Calm and sturdy.',
  390: 'The flame on its tail goes out only when it sleeps. Playful and nimble.',
  393: 'It is proud and does not like to take food from people. Brave and a good swimmer.',
  495: 'It glides along the ground without a sound and turns sunlight into energy. Cool and clever.',
  498: 'It snorts little flames and always looks for something good to eat. Cheerful and strong.',
  501: 'The shell on its belly is both its shield and its blade. Earnest and brave.',
};
// For a new game, or for a journey to the region in ui.journey.
function starterScreen() {
  const region = REGIONS[ui.journey || 'kanto'];
  return `<div class="starter-screen">
    <h1 class="logo small">${T('Choose your partner')}</h1>
    <p class="tagline">${region.offer}</p>
    <div class="starter-cards">${region.starters.map((id) => {
      const p = POKEMON[id];
      return `<button class="starter-card" data-act="pickstarter" data-id="${id}" style="--c:${TYPE_COLORS[p.types[0]]}">
        ${spriteImg(id, { cls: 'big', full: true })}<h3>${p.name}</h3><div>${typeBadges(p.types)}</div><p>${T(STARTER_BLURB[id])}</p></button>`;
    }).join('')}</div>
    ${ui.journey ? `<div class="title-buttons"><button class="btn ghost" data-act="nojourney">${T('Back')}</button></div>` : ''}
  </div>`;
}

// ---------- Hub ----------
// The icons only show on phones, where the tabs are a bar at the bottom of the screen.
const TABS = [['explore', 'Explore', '🌿'], ['gyms', 'Gyms', '🏅'], ['party', 'Party', '🐾'], ['bag', 'Bag', '🎒'], ['pc', 'PC', '💻'], ['dex', 'Pokédex', '📖'], ['mart', 'Poké Mart', '🛒']];

// Phones, upright or sideways (the same limits as in style.css). Their long pages fold: tap a heading to open it.
const PHONE = matchMedia('(max-width: 720px), (max-height: 500px) and (orientation: landscape)');
PHONE.addEventListener('change', () => { if (ui.screen === 'hub') render(); });

// A part of a page. On phones it's folded until you tap its title; ui.folds remembers which are open.
// On bigger screens it's always open, unless `always` is set (the Bag and the Mart fold everywhere).
function foldPart(key, title, body, always = false) {
  if (!PHONE.matches && !always) return `<h3>${title}</h3>${body}`;
  return `<section class="fold ${ui.folds[key] ? 'open' : ''}"><h3>${foldButton(key, title)}</h3><div class="fold-body">${body}</div></section>`;
}
const foldButton = (key, label, cls = '') => `<button class="fold-btn ${cls}" data-act="fold" data-key="${key}" aria-expanded="${!!ui.folds[key]}"><span>${label}</span></button>`;

function hubScreen() {
  const badgeIcons = here().gyms.map((g, i) => badgeImg(i, i < S.badges)).join('');
  const dex = countOf(S.region);
  const body = { explore: exploreTab, gyms: gymsTab, party: partyTab, bag: bagTab, pc: pcTab, dex: dexTab, mart: martTab }[ui.tab]();
  return `<div class="hub">
    <header class="topbar">
      <div class="brand">${T("Champion's Journey")}${towerMaster() ? T(' <span class="champ">★ Tower Master</span>') : S.champion ? T(' <span class="champ">★ Champion</span>') : ''}</div>
      <div class="top-stats">
        <span class="stat-pill">${money(S.money)}</span>
        ${Object.keys(REGIONS).length > 1 ? `<span class="stat-pill region-pill">${here().name}</span>` : ''}
        <span class="stat-pill">${T`Pokédex ${dex.caught}/${dex.total}`}</span>
        <span class="badges">${badgeIcons}</span>
        ${currentCap() < 100 ? `<span class="stat-pill" title="${T("Your Pokémon can't level past this until you earn the next badge.")}">${T`Level cap ${currentCap()}`}</span>` : ''}
      </div>
      <div class="top-actions">
        <button class="btn ${S.fastXp ? 'primary' : 'ghost'} fastxp" data-act="fastxp" title="${T("Doubles all Exp. Points while it's on.")}">${T`Fast XP: ${S.fastXp ? T('On') : T('Off')}`}</button>
        <button class="btn ${S.easyMode ? 'primary' : 'ghost'} easymode" data-act="easymode" title="${T("In trainer battles, you may switch Pokémon each time you defeat one of the trainer's Pokémon.")}">${T`Easy mode: ${S.easyMode ? T('On') : T('Off')}`}</button>
        <button class="btn ${S.autoHeal ? 'primary' : 'ghost'} autoheal" data-act="autoheal" title="${T("Heals your team after every battle while it's on.")}">${T`Auto heal: ${S.autoHeal ? T('On') : T('Off')}`}</button>
        <button class="btn ghost" data-act="save">${T('Save')}</button>
        ${accountButton()}
        ${guideButton()}
        ${langButton()}
      </div>
    </header>
    <nav class="tabs">${TABS.map(([k, label, icon]) => `<button class="tab ${ui.tab === k ? 'active' : ''}" data-act="tab" data-tab="${k}"><i class="tab-icon" aria-hidden="true">${icon}</i>${T(label)}${k === 'party' ? ` <small>${S.party.length}/6</small>` : ''}</button>`).join('')}</nav>
    <main class="tab-body">${body}</main>
    <div class="party-strip">${S.party.map((m) => `<div class="strip-mon ${m.hp <= 0 ? 'fainted' : ''}" title="${T`${esc(monName(m))} Lv${m.level}`}">
      ${partySprite(m, 'mini')}<div class="strip-info"><small>Lv${m.level}${shinyStar(m)}</small>${hpBar(m.hp, m.stats.hp)}</div></div>`).join('')}</div>
  </div>`;
}

// How many Pokémon a trainer has, and their levels: "2 Pokémon · Lv 4–5", or "Lv 5" if they're all the same.
function teamLine(team) {
  const lv = team.map((x) => x[1]), low = Math.min(...lv), high = Math.max(...lv);
  return low === high ? T`${team.length} Pokémon · Lv ${low}` : T`${team.length} Pokémon · Lv ${low}–${high}`;
}

// ----- Explore
const placeNow = () => here().places.find((l) => l.id === ui.loc) || here().places[0];
// The page of each region's signature place, by its id (SIGNATURE_PLACES).
const SIGNATURE_PAGES = { nuggetbridge: () => bridgeDetail(), 'johto-contest': () => contestDetail(), 'hoenn-tent': () => tentDetail(), 'sinnoh-underground': () => digDetail(), 'unova-tournament': () => pwtDetail() };
const placeDetail = () => (ui.loc === 'training' ? trainingDetail() : ui.loc === 'battletower' ? towerDetail() : ui.loc === DEN.id ? denDetail()
  : SIGNATURE_PAGES[ui.loc] ? SIGNATURE_PAGES[ui.loc]() : locationDetail(placeNow()));
function exploreTab() {
  const sig = signatureOf(S.region);
  const training = ui.loc === 'training', tower = ui.loc === 'battletower', bridge = isSignature(ui.loc), den = ui.loc === DEN.id;
  const loc = placeNow();
  // Above the page: the regions, and what is the same in every region. The list only has the places of the region the player is in.
  const fixed = `<button class="loc ${training ? 'active' : ''}" data-act="loc" data-id="training">
      ${T('<b>Training Grounds</b>')}<small>${T('2× Exp. Points')}</small></button>
    <button class="loc ${bridge ? 'active' : ''}" data-act="loc" data-id="${sig.id}">
      <b>${T(sig.name)}</b><small>${T(sig.blurb)}</small></button>
    <button class="loc ${tower ? 'active' : ''} ${S.champion ? '' : 'locked'}" data-act="loc" data-id="battletower">
      <b>${S.champion ? '' : '🔒 '}${T('Battle Tower')}</b><small>${!S.champion ? T('Champion only') : towerStreaks() ? T`Streak: ${towerStreaks()}` : T('Win battles in a row')}</small></button>
    <button class="loc ${den ? 'active' : ''} ${denOpen() ? '' : 'locked'}" data-act="loc" data-id="${DEN.id}">
      <b>${denOpen() ? '' : '🔒 '}${T('Tera Den')}</b><small>${denOpen() ? T('Change Tera types') : T`Needs the ${ITEMS.teraorb.name}`}</small></button>`;
  const list = here().places.map((l) => {
    const open = locUnlocked(l);
    const req = l.champion ? T('Champion only') : T`${l.badges} badge${l.badges === 1 ? '' : 's'}`;
    return `<button class="loc ${!training && !tower && !bridge && !den && l.id === loc.id ? 'active' : ''} ${open ? '' : 'locked'}" data-act="loc" data-id="${l.id}">
      <b>${open ? '' : '🔒 '}${l.name}</b><small>${open ? `Lv ${l.levels[0]}–${l.levels[1]}` : T`Needs ${req}`}</small></button>`;
  }).join('');
  return `<div class="explore">
    ${regionTabs()}
    <div class="fixedplaces strip" data-strip="fixed">${fixed}</div>
    <aside class="places">
      ${Object.keys(REGIONS).length > 1 ? `<h3 class="list-head">${T`${here().name} region`}</h3>` : ''}
      <div class="loclist strip" data-strip="places">${list}</div>
    </aside>
    <section class="locdetail">${placeDetail()}</section>
  </div>`;
}

function locationDetail(loc) {
  if (!locUnlocked(loc)) {
    return `<h2>${loc.name}</h2><p class="muted">${loc.desc}</p>
      <div class="locked-box">🔒 ${loc.champion ? T('Become the Pokémon League Champion to enter.') : T`Earn ${loc.badges} gym badge${loc.badges === 1 ? '' : 's'} to travel here.`}</div>`;
  }
  const chances = wildChances(loc), pool = [...chances.keys()];
  const caughtN = pool.filter((p) => S.dex.caught[p.id]).length;
  // By rarity, with how often you meet one of each kind.
  const groups = RARITIES.map((name) => [name, pool.filter((p) => rarityOf(p, here().gen) === name)]).filter(([, list]) => list.length);
  const share = (list) => { const n = list.reduce((s, p) => s + chances.get(p), 0); return n >= 10 ? n.toFixed(0) : n.toFixed(1); };
  const speciesHtml = groups.map(([name, list]) => `<div class="rarity-group">${rarityTag(name, ` ${share(list)}%`)}
    <div class="species-row">${list.map((p) => speciesIcon(p.id)).join('')}</div></div>`).join('');
  const trainers = locationTrainers(loc);
  return `<div class="loc-head"><div><h2>${loc.name}</h2><p class="muted">${loc.desc}</p></div>
      <span class="stat-pill">Lv ${loc.levels[0]}–${loc.levels[1]}</span></div>
    <button class="btn primary big grass-btn" data-act="explore">${T('🌿 Walk through the tall grass')}</button>
    <h3>${T('Pokémon here')} <small class="muted">${T`${caughtN}/${pool.length} caught`}</small></h3>
    ${speciesHtml}
    <p class="muted odds-note">${T("These chances don't include your lead Pokémon's ability, which can change them.")}</p>
    <h3>${T('Trainers')}</h3>
    <div class="trainer-list">${trainers.map((t) => {
      const beat = S.beaten[t.key];
      return `<div class="trainer-card ${beat ? 'beaten' : ''}">
        <div><b>${trainerName(t)}</b><small>${teamLine(t.team)}</small></div>
        <button class="btn ${beat ? 'ghost' : 'primary'}" data-act="trainer" data-key="${t.key}">${beat ? T('Rematch') : T('Battle')}</button></div>`;
    }).join('')}</div>
    ${legendsHtml(loc)}
    ${challengesHtml(loc)}`;
}

// Training Grounds: a coach you can battle any time, with Pokémon from the areas you've unlocked
// at your team's average level. Wins give 2× Exp. Points and no prize money.
const TRAINING_COACH = { cls: 'Cool Trainer', name: 'Coach Rowan' };
const teamAverage = () => S.party.reduce((s, m) => s + m.level, 0) / S.party.length;
function trainingDetail() {
  const size = Math.min(6, 1 + Math.floor((S.badges + 1) / 3));
  return `<div class="loc-head"><div><h2>${T('Training Grounds')}</h2>
      <p class="muted">${T`${personName(TRAINING_COACH.name)} trains with Pokémon from every area you've opened, at your team's level. Battle as often as you like: every win is worth double Exp. Points, but there's no prize money.`}</p></div>
      <span class="stat-pill">Lv ${Math.round(teamAverage())}</span></div>
    <div class="trainer-list"><div class="trainer-card">
      <div><b>${personName(TRAINING_COACH.name)}</b><small>${T`${size} Pokémon · Lv ${Math.max(2, Math.round(teamAverage()))}`}</small></div>
      <button class="btn primary" data-act="training">${T('Battle')}</button></div></div>`;
}

// Legendaries (LEGENDS): the trainers to beat before you can meet each one.
// The mythical ones have one last trainer instead of three Aces, with texts of their own. Kyurem has both: three Aces, then N.
// team: who is in the run, for the card, if it isn't the last trainer alone.
const LAST_TRAINER = {
  'lg-mew': (place, lv) => ({
    title: T('Professor Oak'),
    hint: T('Professor Oak wants to see how far you have come. Beat him to meet this Pokémon and try to catch it.'),
    where: T`Beat Professor Oak at ${place} to meet it at Lv ${lv}.`,
    intro: T('Professor Oak: "You have come so far! Now show me everything you have learned!"'),
    beaten: T('Professor Oak is proud of you!'),
  }),
  'lg-celebi': (place, lv) => ({
    title: T`Pokémon Trainer ${personName('Red')}`,
    hint: T('A silent Trainer in a red cap waits by the shrine. Beat him to meet this Pokémon and try to catch it.'),
    where: T`Beat Pokémon Trainer Red at ${place} to meet it at Lv ${lv}.`,
    intro: T('Pokémon Trainer Red: "……"'),
    beaten: T('Red gives you a silent nod.'),
  }),
  'lg-jirachi': (place, lv) => ({
    title: T`Pokémon Trainer ${personName('Steven')}`,
    hint: T('Steven looks for rare stones deep in the cave. Beat him to meet this Pokémon and try to catch it.'),
    where: T`Beat Pokémon Trainer Steven at ${place} to meet it at Lv ${lv}.`,
    intro: T('Pokémon Trainer Steven: "I did not expect to meet anyone here. Show me what you and your Pokémon have learned on your travels!"'),
    beaten: T('Steven smiles: "You are a truly noble Trainer."'),
  }),
  'lg-arceus': (place, lv) => ({
    title: T`Galactic Boss ${personName('Cyrus')}`,
    hint: T('Cyrus stands among the broken pillars and wants a world without feelings. Beat him to meet this Pokémon and try to catch it.'),
    where: T`Beat Galactic Boss Cyrus at ${place} to meet it at Lv ${lv}.`,
    intro: T('Galactic Boss Cyrus: "You again. This world is incomplete, and so is the human heart. Show me that I am wrong, if you can."'),
    beaten: T('Cyrus turns away: "Interesting. So that is what you call a bond."'),
  }),
  'lg-kyurem': (place, lv) => ({
    title: T`Pokémon Trainer ${personName('N')}`, team: T('3 Ace Trainers and N'),
    hint: T('Three Ace Trainers battle you one after another, and then N, who can hear the voices of Pokémon. Your team is healed in between. Beat them all to meet this Pokémon and try to catch it.'),
    where: T`Beat the Ace Trainers and N at ${place} to meet it at Lv ${lv}.`,
    intro: T('Pokémon Trainer N: "Your Pokémon are talking about you. Let me hear their voices in a battle!"'),
    beaten: T('N smiles: "Your Pokémon say that they want to stay with you."'),
  }),
  'lg-genesect': (place, lv) => ({
    title: T`Team Plasma ${personName('Ghetsis')}`,
    hint: T('Ghetsis of Team Plasma still dreams of ruling Unova. Beat him to meet this Pokémon and try to catch it.'),
    where: T`Beat Ghetsis of Team Plasma at ${place} to meet it at Lv ${lv}.`,
    intro: T('Team Plasma Ghetsis: "You again! I alone am meant to rule Unova. No one will stand in my way!"'),
    beaten: T('Ghetsis grits his teeth: "Impossible! How could I lose to you again?"'),
  }),
};
const placeName = (l) => LOCATIONS.find((x) => x.id === l.loc).name;
const lastTrainer = (l) => (LAST_TRAINER[l.key] ? LAST_TRAINER[l.key](placeName(l), l.level) : null);
const soloTrainer = (l) => (legendFoes(l, S.starter).length === 1 ? lastTrainer(l) : null); // no Ace Trainers before the last one
const legendTitle = (l, foe) => (lastTrainer(l) && foe.name === legendFoes(l, S.starter).slice(-1)[0].name ? lastTrainer(l).title : `${className('Ace Trainer')} ${personName(foe.name)}`);
// Why a legendary's trainers can't be challenged yet ('' if they can).
function legendLock(l) {
  if (!S.champion) return T('🔒 Become the Champion first');
  const left = S.dex.caught[l.id] ? 0 : l.needs.filter((id) => !S.dex.caught[id]).length;
  if (!left) return '';
  if (soloTrainer(l)) return T`🔒 Catch the other ${l.needs.length} Pokémon first (${l.needs.length - left}/${l.needs.length})`;
  return { 'lg-mewtwo': T('🔒 Catch the three legendary birds first'), 'lg-hooh': T('🔒 Catch the three legendary beasts first'),
    'lg-rayquaza': T('🔒 Catch Groudon and Kyogre first'), 'lg-deoxys': T('🔒 Catch Rayquaza first'),
    'lg-dialga': T('🔒 Catch Uxie, Mesprit and Azelf first'), 'lg-palkia': T('🔒 Catch Uxie, Mesprit and Azelf first'),
    'lg-giratina': T('🔒 Catch Dialga and Palkia first'), 'lg-darkrai': T('🔒 Catch Cresselia first'),
    'lg-landorus': T('🔒 Catch Tornadus and Thundurus first'), 'lg-kyurem': T('🔒 Catch Reshiram and Zekrom first'),
    'lg-keldeo': T('🔒 Catch Cobalion, Terrakion and Virizion first') }[l.key];
}
function legendsHtml(loc) {
  // Route 1 is where a new game starts, so Oak only shows up later, and so do Red, Steven, Cyrus and Ghetsis.
  const list = LEGENDS.filter((l) => l.loc === loc.id && (S.champion || !soloTrainer(l)));
  if (!list.length) return '';
  const hints = [...new Set(list.map((l) => (lastTrainer(l) ? lastTrainer(l).hint
    : T('Three Ace Trainers battle you one after another, and your team is healed in between. Beat them all to meet this Pokémon and try to catch it.'))))];
  return `<h3>${T('✦ Legendary Pokémon')}</h3>
    ${hints.map((x) => `<p class="muted">${x}</p>`).join('')}
    <div class="trainer-list">${list.map(legendCard).join('')}</div>`;
}
function legendCard(l) {
  const last = lastTrainer(l), foes = legendFoes(l, S.starter), lock = legendLock(l), caught = S.dex.caught[l.id];
  const lv = foes.flatMap((f) => f.team.map((x) => x[1])), levels = `Lv ${Math.min(...lv)}–${Math.max(...lv)}`;
  const again = S.beaten[l.key] && !caught;
  return `<div class="trainer-card challenge legend-card ${caught ? 'beaten' : ''}">${speciesIcon(l.id, true)}
      <div><b>${S.dex.seen[l.id] ? POKEMON[l.id].name : '???'} <small>Lv ${l.level}</small></b>
        <small>${last ? `${last.team || last.title} · ${levels}` : T`${foes.length} Ace Trainers · ${levels}`}</small>
        ${lock ? `<small>${lock}</small>` : ''}
        ${caught ? `<small class="reward">${T('Caught ✓')}</small>`
          : again ? `<small class="reward">${T`Beat ${legendTitle(l, foes[foes.length - 1])} again for another chance.`}</small>` : ''}</div>
      ${lock ? '' : `<button class="btn ${caught ? 'ghost' : 'primary'}" data-act="legend" data-key="${l.key}">${caught ? T('Rematch') : again ? T('Battle') : T('Challenge')}</button>`}</div>`;
}

// Special challenges: one-time battles for a Mega Stone or Z-Crystal.
// Why one can't be fought yet ('' if it can).
const challengeLock = (c) => (c.champion && !S.champion ? T('🔒 Become the Champion first') : ownsItem(c.needs) ? '' : T`🔒 Needs the ${ITEMS[c.needs].name}`);
function challengesHtml(loc) {
  const list = CHALLENGES.filter((c) => c.loc === loc.id);
  if (!list.length) return '';
  return `<h3>${T('✦ Challenges')}</h3>
    <p class="muted">${T('Tough trainers who each hold a rare item. Beat them once to win it.')}</p>
    <div class="trainer-list">${list.map((c) => {
      const done = S.beaten[c.key], lock = challengeLock(c);
      return `<div class="trainer-card challenge ${done ? 'beaten' : ''}">
        <div><b>${trainerName(c)}</b><small>${teamLine(c.team)}</small>
          <small class="reward">${T`Holds: <b>${ITEMS[c.reward].name}</b>`}</small></div>
        ${done ? T('<span class="earned-tag">Won ✓</span>')
          : !lock ? `<button class="btn primary" data-act="challenge" data-key="${c.key}">${T('Challenge')}</button>`
          : `<span class="muted">${lock}</span>`}</div>`;
    }).join('')}</div>`;
}

const rarityTag = (name, extra = '') => `<span class="rarity r-${name.replace(' ', '').toLowerCase()}">${T(name)}${extra}</span>`;
function speciesIcon(id, legendary = false) {
  const caught = S.dex.caught[id], seen = S.dex.seen[id];
  const p = POKEMON[id];
  const label = seen ? `${p.name} · ${T(rarityOf(p, here().gen))}${caught ? T(' · caught') : ''}` : T('Unknown Pokémon');
  return `<button class="species ${caught ? 'caught' : seen ? 'seen' : 'unseen'} ${legendary ? 'legend' : ''}" data-act="dexinfo" data-id="${id}" title="${esc(label)}">
    ${seen ? spriteImg(id, { cls: 'mini', silhouette: !caught }) : '<span class="q">?</span>'}</button>`;
}

// ----- Gyms
const gymWins = (i) => (S.gyms && S.gyms[i]) || 0; // rematches won against this leader
function gymsTab() {
  const gyms = here().gyms.map((g, i) => {
    const earned = i < S.badges, open = i === S.badges;
    const team = earned ? gymRematchTeam(i, S.badges, S.champion, S.starter, S.region) : g.team;
    const maxLv = Math.max(...team.map((x) => x[1]));
    return `<div class="gym-card ${earned ? 'earned' : ''} ${open ? 'open' : ''}" style="--c:${TYPE_COLORS[g.type]}">
      ${badgeImg(i, earned, 'med')}
      <div class="gym-info"><small>${T`${g.city} Gym`}</small><h3>${personName(g.leader)}</h3><div>${typeBadge(g.type)} <small>${T`${team.length} Pokémon · up to Lv${maxLv}`}</small></div>
        ${earned ? `<small class="earned-tag">${g.badge} ✓${gymWins(i) ? ` · ${T`Rematches won: ${gymWins(i)}`}` : ''}</small>` : ''}</div>
      ${earned ? `<button class="btn ghost" data-act="gym" data-idx="${i}">${T('Rematch')}</button>`
        : open ? `<button class="btn primary" data-act="gym" data-idx="${i}">${T('Challenge')}</button>`
        : `<span class="muted">${T`🔒 Needs ${i} badge${i === 1 ? '' : 's'}`}</span>`}
    </div>`;
  }).join('');
  const leagueOpen = S.badges >= 8;
  return `${S.badges ? `<p class="muted">${S.champion ? T("You can battle gym leaders and the League again as often as you like. There's no level cap anymore, so all six of their Pokémon are Lv 90, and they plan every move.")
    : T('You can battle gym leaders again as often as you like. Their team grows with your level cap, and they get smarter the more badges you have.')}</p>` : ''}
    <div class="gyms">${gyms}</div>
    <div class="league-card ${leagueOpen ? 'open' : ''}">
      <div><h3>${T('Pokémon League')}</h3><p class="muted">${T`Face the Elite Four — ${listText(here().four.map((e) => personName(e.leader)))} — and then the Champion, back to back. Your team is healed between battles, but losing any battle sends you back to the start.`}</p></div>
      ${leagueOpen ? `<button class="btn primary big" data-act="league">${S.champion ? T('Defend your title') : T('Enter the League')}</button>` : `<span class="muted">${T('🔒 Needs all 8 badges')}</span>`}
    </div>`;
}

// ----- Party
function partyTab() {
  return `<p class="muted">${T`The first healthy Pokémon leads in battle. Tap a move to read what it does. Use "Moves" to relearn moves from a Pokémon's level-up list.`}</p>
  <div class="party-grid">${S.party.map((m, i) => monCard(m, i)).join('')}</div>`;
}

// i: its place in the party. look: only the details, for the PC's window.
function monCard(m, i, look = false, extra = '') {
  const act = (name, text) => `<button class="btn small ghost" data-act="${name}" data-idx="${i}">${text}</button>`;
  const p = POKEMON[m.id];
  const next = m.level >= 100 ? '—' : T`${xpForLevel(m.level + 1) - m.xp} to next level`;
  const key = 'party-' + m.uid;
  const byStats = evolutionsOf(m.id).find((e) => e.atkDef === atkDefSign(m)); // Tyrogue
  const byHalf = evolutionsOf(m.id).find((e) => e.half === halfOf(m)); // Wurmple
  return `<div class="moncard ${m.hp <= 0 ? 'fainted' : ''} ${PHONE.matches && !look ? 'fold' : ''} ${ui.folds[key] ? 'open' : ''}">
    <div class="mc-head">${PHONE.matches && !look ? foldButton(key, p.name, 'cover') : ''}${partySprite(m, 'med')}
      <div class="mc-id"><h3>${p.name} ${genderSign(m)}${shinyStar(m)} <span class="lv">Lv${m.level}</span></h3>
        <div>${typeBadges(speciesTypes(m))} ${koLabel(m) || statusChip(m.status)}</div>
        <div class="hprow">${hpBar(m.hp, m.stats.hp)}<small>${m.hp}/${m.stats.hp}</small></div>
        <div class="bar xp"><div class="fill" style="width:${(xpFrac(m) * 100).toFixed(1)}%"></div></div><small class="muted">${next}</small>
      </div></div>
    ${extra}
    ${abilityLine(m)}
    ${statsHtml(m)}
    <div class="movegrid">${m.moves.map((slot) => moveChip(slot, 'tap')).join('')}</div>
    <div class="mc-extra"><span class="mc-held"><span>${T`Holds: ${m.item ? `<b>${ITEMS[m.item].name}</b>` : T('<span class="muted">nothing</span>')}`}</span>${look ? ''
      : `<span>${m.item ? act('take', T('Take')) : ''}${act('giveto', T('Give item'))}${m.item && S.party.length > 1 ? act('moveitem', T('Move item')) : ''}</span>`}</span>
      ${S.bag.teraorb ? `<span>${T`Tera type: ${teraBadge(teraTypeOf(m))}`}</span>` : ''}
      ${formName(m) ? `<span>${T`Form: ${`<b>${formName(m)}</b>`}`}</span>` : ''}
      ${byStats ? `<span>${T`Evolves into: ${`<b>${POKEMON[byStats.to].name}</b> <small class="muted">(${statCondition(byStats)})</small>`}`}</span>` : ''}
      ${byHalf ? `<span>${T`Evolves into: ${`<b>${POKEMON[byHalf.to].name}</b>`}`}</span>` : ''}
      ${gmaxOf(m) ? `<span class="gmax-tag">${T('Can Gigantamax')}</span>` : ''}</div>
    ${look ? '' : `<div class="mc-actions">
      ${i > 0 ? `<button class="btn small" data-act="lead" data-idx="${i}">${T('Make lead')}</button>` : T('<span class="lead-tag">Lead</span>')}
      <button class="btn small ghost" data-act="useon" data-idx="${i}">${T('Use item')}</button>
      <button class="btn small ghost" data-act="relearn" data-idx="${i}">${T('Moves')}</button>
      ${S.party.length > 1 ? `<button class="btn small ghost" data-act="deposit" data-idx="${i}">${T('To PC')}</button>` : ''}
    </div>`}
  </div>`;
}

// ----- Bag
// TMs show their move's type: a badge and a colored row.
const tmClass = (k) => (ITEMS[k].kind === 'tm' ? 'tm' : '');
const tmColor = (k) => (ITEMS[k].kind === 'tm' ? `style="--c:${TYPE_COLORS[MOVES[ITEMS[k].move].type]}"` : '');
const tmBadge = (k) => (ITEMS[k].kind === 'tm' ? ` ${typeBadge(MOVES[ITEMS[k].move].type)} ${catIcon(MOVES[ITEMS[k].move].cat)}` : '');
function bagTab() {
  if (!Object.values(S.bag).some((n) => n > 0)) return T('<p class="muted">Your bag is empty. Visit the Poké Mart!</p>');
  return `<div class="find-row">${searchBox('bag', T('Search items'))}</div><div id="bag-body">${bagBody()}</div>`;
}
// Everything by section, or only what matches the search.
function bagBody() {
  const all = Object.keys(S.bag).filter((k) => S.bag[k] > 0), finding = !!plain(ui.search.bag), keys = finding ? findItems(all, ui.search.bag) : all;
  if (!keys.length) return `<p class="muted">${T('Nothing found.')}</p>`;
  const row = (k, action) => `<div class="bag-row ${tmClass(k)}" ${tmColor(k)}>${itemPic(k)}<div><b>${ITEMS[k].name}</b>${tmBadge(k)}${ITEMS[k].unique || ITEMS[k].kind === 'key' ? '' : ` <span class="muted">×${S.bag[k]}</span>`}<br><small class="muted">${itemDesc(k)}</small></div>${action}</div>`;
  const items = keys.filter((k) => !['key', 'mega', 'zcrystal', 'berry', 'hold', 'tm'].includes(ITEMS[k].kind));
  const tms = keys.filter((k) => ITEMS[k].kind === 'tm').sort();
  const held = keys.filter(isHoldable);
  const key = keys.filter((k) => ITEMS[k].kind === 'key');
  const section = (key, title, list, note, fn) => {
    const rows = `<div class="bag-list">${list.map(fn).join('')}</div>`;
    if (!list.length) return '';
    return finding ? `<h3>${title}</h3>${rows}` : foldPart('bag-' + key, title, (note ? `<p class="muted">${note}</p>` : '') + rows, true); // results are never folded away
  };
  return section('items', T('Items'), items, '', (k) => row(k, ITEMS[k].kind === 'typeshard' && S.bag[k] < DEN.cost ? `<small class="muted">${S.bag[k]}/${DEN.cost}</small>` : ITEMS[k].kind !== 'ball' ? `<button class="btn small" data-act="${ITEMS[k].kind === 'treasure' ? 'sell' : 'useitem'}" data-item="${k}">${ITEMS[k].kind === 'treasure' ? T('Sell') : T('Use')}</button>` : T('<small class="muted">Use in battle</small>')))
    + section('held', T('Held items'), held, T('Give one to a Pokémon to hold. A Pokémon can hold one item. Berries are eaten in battle when needed.'), (k) => row(k, `<button class="btn small" data-act="give" data-item="${k}">${T('Give')}</button>`))
    + section('tms', T('TMs'), tms, T('Teach a move to a Pokémon that can learn it. TMs are never used up.'), (k) => row(k, `<button class="btn small" data-act="teach" data-item="${k}">${T('Teach')}</button>`))
    + section('key', T('Key items'), key, T('Only one gimmick can be used per battle.'), (k) => row(k, ITEMS[k].toggle
      ? `<button class="btn small ${S[ITEMS[k].toggle] ? 'primary' : 'ghost'}" data-act="toggle" data-item="${k}">${S[ITEMS[k].toggle] ? T('On') : T('Off')}</button>`
      : ITEMS[k].use ? `<button class="btn small" data-act="useitem" data-item="${k}">${T('Use')}</button>`
      : ITEMS[k].passive ? `<small class="muted">${T('Always works')}</small>`
      : T('<small class="muted">Use in battle</small>')));
}

// ----- PC
// The party and the box on one screen: tap a Pokémon, then where it goes. ui.pcSel is the first tap ({ from, idx }).
// ui.pcFree: the Pokémon of the box marked for "Release several" (a list, null when that isn't on).
function pcParts() {
  const sel = ui.pcSel;
  const free = ui.pcFree;
  const isSel = (from, i) => (free ? from === 'pc' && free.includes(S.pc[i]) : !!sel && sel.from === from && sel.idx === i);
  // While several are being picked for release, the party and the legendaries are only greyed out.
  const slot = (from, m, i) => `<button class="pc-mon ${isSel(from, i) ? 'selected' : ''} ${m.hp <= 0 ? 'fainted' : ''}" data-act="pcpick" data-from="${from}" data-idx="${i}" aria-pressed="${isSel(from, i)}" ${free && (from === 'party' || keptForGood(m)) ? 'aria-disabled="true"' : ''}>
    <span class="pc-pic">${partySprite(m, from === 'party' ? 'mini' : 'med')}${heldPic(m)}</span><b>${shinyStar(m)}${monName(m)}</b><small>Lv${m.level}</small>${from === 'party' ? hpBar(m.hp, m.stats.hp) : ''}${koLabel(m)}</button>`;
  const empty = (from, text, on) => `<button class="pc-mon empty ${on ? 'target' : ''}" data-act="pcpick" data-from="${from}" data-idx="-1" ${on ? '' : 'disabled'}>${text}</button>`;
  return { sel, slot, empty };
}
function pcTab() {
  const { sel, slot, empty } = pcParts(), free = ui.pcFree;
  const hint = free ? T('Tap every Pokémon in the box that you want to release.')
    : sel ? T`Now tap where ${monName(S[sel.from][sel.idx])} should go. Tap it again to cancel.`
    : T('Tap a Pokémon, then tap another one, and they trade places. Tap an empty slot or the box to just move it.');
  const acts = free ? `<button class="btn small primary" data-act="freepicked" ${free.length ? '' : 'disabled'}>${T`Release (${free.length})`}</button><button class="btn small" data-act="freemode">${T('Cancel')}</button>`
    : !sel ? '' : `${sel.from === 'pc' && S.pc[sel.idx].item ? `<button class="btn small" data-act="take" data-from="pc" data-idx="${sel.idx}">${T('Take item')}</button>` : ''}<button class="btn small" data-act="pcinfo">${T('Details')}</button><button class="btn small" data-act="release" ${keptForGood(S[sel.from][sel.idx]) ? 'aria-disabled="true"' : ''}>${T('Release')}</button>`;
  return `<div class="pc-party"><div class="pc-hint"><p class="muted" aria-live="polite">${hint}</p><div class="pc-acts">${acts}</div></div>
    <h3>${T('Party')} <small class="muted">${S.party.length}/6</small></h3>
    <div class="pc-slots">${S.party.map((m, i) => slot('party', m, i)).join('')}${Array.from({ length: 6 - S.party.length }, () => empty('party', T('Empty'), !!sel && sel.from === 'pc')).join('')}</div></div>
  <h3>${T('Box')} <small class="muted">${S.pc.length}</small></h3>
  ${S.pc.length ? '' : `<p class="muted">${T('Your PC box is empty. Pokémon you catch with a full party are sent here.')}</p>`}
  ${S.pc.length ? `<div class="find-row">${searchBox('pc', T('Search by name or number'))}
    <select data-pick="pcType" aria-label="${T('Type')}"><option value="">${T('All types')}</option>${TYPES.map((t) => `<option value="${t}" ${ui.pcType === t ? 'selected' : ''}>${typeName(t)}</option>`).join('')}</select>
    <select data-pick="pcSort" aria-label="${T('Order')}"><option value="box">${T('Box order')}</option><option value="dex" ${ui.pcSort === 'dex' ? 'selected' : ''}>${T('Pokédex order')}</option></select>
    <button class="btn ${ui.pcHeld ? 'primary' : 'ghost'}" data-act="pcheld" aria-pressed="${ui.pcHeld}">${T('Holding an item')}</button>
    <button class="btn ${ui.pcShiny ? 'primary' : 'ghost'}" data-act="pcshiny" aria-pressed="${ui.pcShiny}">${T('Shiny')}</button>
    <button class="btn ${free ? 'primary' : 'ghost'}" data-act="freemode" aria-pressed="${!!free}">${T('Release several')}</button></div>` : ''}
  <div class="pc-grid" id="pc-body">${pcBox(slot, empty)}</div>`;
}
const KEPT_TEXT = "Legendary Pokémon can't be released, because you can only catch them once.";
const keptForGood = (m) => POKEMON[m.id].legendary; // can't be released, because it can only be caught once
// Asks first, then lets them go: what they hold goes back to the Bag, and the Pokédex keeps them. Returns whether it happened.
async function releaseMons(mons) {
  const one = mons.length === 1 && mons[0], held = mons.filter((m) => m.item);
  const back = one && one.item ? T`The ${ITEMS[one.item].name} it's holding will go back to your Bag.` : held.length ? T('The items they are holding will go back to your Bag.') : '';
  const body = `<div class="free-list">${mons.map((m) => `<div><span class="pc-pic">${partySprite(m, 'mini')}${heldPic(m)}</span><b>${shinyStar(m)}${monName(m)}</b><small>Lv${m.level}</small></div>`).join('')}</div>
    <p>${one ? T('It will be gone for good.') : T('They will be gone for good.')}${back ? ' ' + back : ''}</p>`;
  const go = await modal({ title: one ? T`Release ${monName(one)}?` : T`Release these ${mons.length} Pokémon?`, body, pinned: true, dismissable: true,
    buttons: [{ label: T('Cancel'), value: false }, { label: T('Release'), value: true, cls: 'primary' }] });
  if (!go) return false;
  const gone = mons.filter((m) => !keptForGood(m) && (S.pc.includes(m) || S.party.includes(m)));
  gone.forEach(takeHeld);
  S.party = S.party.filter((m) => !gone.includes(m)); S.pc = S.pc.filter((m) => !gone.includes(m));
  ui.pcSel = ui.pcFree = null;
  saveGame(); render();
  toast(one ? T`${monName(one)} was released. Bye-bye, ${monName(one)}!` : T`${gone.length} Pokémon were released. Bye-bye!`);
  return true;
}
// The Pokémon in the box that match the search, the type, "Holding an item" and "Shiny", in the order you picked. Their numbers in S.pc stay the same.
function pcBox(slot, empty) {
  const q = plain(ui.search.pc), sel = ui.pcSel;
  const list = S.pc.map((m, i) => [m, i]).filter(([m]) => (!ui.pcType || speciesTypes(m).includes(ui.pcType)) && (!ui.pcHeld || m.item) && (!ui.pcShiny || m.shiny)
    && (!q || plain(monName(m)).includes(q) || (/^\d+$/.test(q) && (+q === m.id || String(m.id).padStart(3, '0').startsWith(q)))));
  if (ui.pcSort === 'dex') list.sort(([a], [b]) => a.id - b.id || b.level - a.level);
  return (ui.pcFree ? '' : empty('pc', T('Put in the box'), !!sel && sel.from === 'party')) + list.map(([m, i]) => slot('pc', m, i)).join('')
    + (S.pc.length && !list.length ? `<p class="muted">${T('Nothing found.')}</p>` : '');
}

// ----- Pokédex
// One page for each region the player can go to. ui.dexRegion: the one on screen, if it isn't the region they're in.
// ui.dexShiny: the Shiny Dex is open, which shows the shiny Pokémon you have had in color and the others as silhouettes.
function dexTab() {
  const region = ui.dexRegion || S.region, pages = openRegions(), { dex } = progressIn(region), n = countOf(region), shinyDex = ui.dexShiny;
  const done = (r) => (shinyDex ? Object.keys(shiniesOf(r)).length : countOf(r).caught), mode = (key, on, label) => `<button class="tab ${on ? 'active' : ''}" data-act="dexmode" data-mode="${key}" aria-pressed="${on}">${label}</button>`;
  const modes = `<div class="tabs dex-tabs">${mode('all', !shinyDex, T('Pokédex'))}${mode('shiny', shinyDex, T('Shiny Dex'))}</div>`;
  const tabs = pages.length < 2 ? '' : `<div class="tabs dex-regions">${pages.map((r) => `<button class="tab ${r === region ? 'active' : ''}" data-act="dexregion" data-id="${r}">${REGIONS[r].name} <small>${done(r)}/${countOf(r).total}</small></button>`).join('')}</div>`;
  const cells = regionSpecies(region).map((p) => {
    const shiny = shinyDex && shiniesOf(region)[p.id], caught = shinyDex ? shiny : dex.caught[p.id], seen = dex.seen[p.id];
    return `<button class="dex-cell ${caught ? 'caught' : seen ? 'seen' : 'unseen'}" data-act="dexinfo" data-id="${p.id}" data-region="${region}" ${shiny ? 'data-shiny="1"' : ''}>
      <small>#${String(p.id).padStart(3, '0')}${shinyStar({ shiny })}</small>
      ${seen ? spriteImg(p.id, { cls: 'mini', silhouette: !caught, shiny }) : '<span class="q">?</span>'}
      <span class="dex-name">${seen ? p.name : '???'}</span></button>`;
  }).join('');
  return `${modes}${tabs}<p class="muted">${shinyDex ? T`Shiny Pokémon found: ${done(region)} of ${n.total}. One appears here in its shiny colors once you have had it.` : T`Seen ${n.seen} · Caught ${n.caught} of ${n.total}`}</p><div class="dex-grid">${cells}</div>`;
}

// A Pokédex page. Every Pokémon shows where to get it, also unseen ones ("???"). Seen Pokémon show their stats too, and
// caught ones also get tabs for their moves and their evolution line.
// region: whose page it is, which decides the places, the rarity and what you've seen. shiny: opened from the Shiny Dex, so its picture is the shiny one.
function dexInfo(id, region = S.region, shiny = false) {
  const p = POKEMON[id], { dex } = progressIn(region);
  const num = `#${String(id).padStart(3, '0')}`;
  if (!dex.seen[id]) { modal({ title: `${num} ???`, wide: true, body: `${T('<p>You haven\'t seen this Pokémon yet.</p>')}<h3>${T('Where to get it')}</h3>${dexHabitat(id, region)}` }); return; }
  const caught = !!dex.caught[id];
  const maxStat = 160;
  const stats = STAT_KEYS.map((k) => `<div class="statbar"><small>${STAT_NAMES[k]}</small><div class="bar"><div class="fill" style="width:${Math.min(100, (p.base[k] / maxStat) * 100)}%"></div></div><b>${p.base[k]}</b></div>`).join('');
  const info = `<div class="dex-info"><div class="dex-art">${spriteImg(id, { cls: 'big', silhouette: !caught, shiny })}</div>
      <div><div>${typeBadges(p.types)}</div>
      <p>${T`<b>Rarity:</b> ${rarityTag(rarityOf(p, REGIONS[region].gen))} · <b>Catch rate:</b> ${p.catchRate} · <b>Base total:</b> ${p.bst}`}</p></div></div>
    <div class="statbars">${stats}</div>`;
  const title = `${num} ${p.name}`;
  const hint = `<p class="muted dex-hint">${T`Catch ${p.name} to see its moves and its evolution line.`}</p>`;
  const tabs = caught ? [['info', T('Info'), info], ['moves', T('Moves'), dexMoves(id)], ['habitat', T('Habitat'), dexHabitat(id, region)], ['evo', T('Evolution'), dexEvolution(id, region)]]
    : [['info', T('Info'), info + hint], ['habitat', T('Habitat'), dexHabitat(id, region)]];
  const megas = caught ? Object.entries(MEGA_FORMS).filter(([, f]) => f.species === id) : [];
  if (megas.length) tabs.push(['mega', megas[0][1].primal ? T('Primal') : T('Mega'), megas.map(([stone, f]) => dexMega(p, stone, f, region)).join('')]);
  const forms = caught ? dexForms(id) : '';
  if (forms) tabs.push(['forms', T('Forms'), forms]);
  modal({ title, wide: true, body: `<div class="tabs dex-tabs">${tabs.map(([k, label], i) => `<button class="tab ${i ? '' : 'active'}" data-dextab="${k}">${label}</button>`).join('')}</div>
    ${tabs.map(([k, , html], i) => `<div class="dex-pane" data-pane="${k}" ${i ? 'hidden' : ''}>${html}</div>`).join('')}` });
  const wrap = document.querySelector('.modal-wrap:last-child');
  wrap.addEventListener('click', (e) => {
    const t = e.target.closest('[data-dextab]');
    if (!t) return;
    wrap.querySelectorAll('[data-dextab]').forEach((b) => b.classList.toggle('active', b === t));
    wrap.querySelectorAll('[data-pane]').forEach((pane) => { pane.hidden = pane.dataset.pane !== t.dataset.dextab; });
  });
}

// Mega tab: what each Mega form looks like, its types, ability and stats next to the normal ones, and where its stone comes from.
const dexMega = (p, stone, f, region) => dexForm(p, { name: f.name, look: f.form, types: f.types, ability: MEGA_ABILITY[f.form], base: f.base, ...(f.move
  ? { source: T`${p.name} Mega Evolves without a stone. It has to know <b>${MOVES[stone].name}</b> and can't hold a Z-Crystal.` } : { item: stone, source: stoneSource(stone, region) }) });
// Forms tab: those a key item, a held item or a move gives it, and Wormadam's cloaks.
function dexForms(id) {
  const p = POKEMON[id], how = Object.entries(FORM_ITEMS).find(([, f]) => f.ids.includes(id)), held = HELD_FORMS[id];
  if (id === ARCEUS) return `<p class="muted">${T('Its type is that of the Plate it holds. Everything else stays the same.')}</p><div class="forme-picks">${Object.entries(held).map(([item, form]) => `<div class="forme">${spriteImg(`${id}-${form}`, { cls: 'med' })}${typeBadges(LOOK_DATA[`${id}-${form}`].types)}<small>${ITEMS[item].name}${ownsItem(item) ? T(' <span class="earned-tag">Owned</span>') : ''}</small></div>`).join('')}</div>`;
  if (id === GENESECT) return `<p class="muted">${T('The Drive it holds gives Techno Blast its type. Everything else stays the same.')}</p><div class="forme-picks">${Object.entries(held).map(([item, form]) => `<div class="forme">${spriteImg(`${id}-${form}`, { cls: 'med' })}${typeBadge(ITEMS[item].drive)}<small>${ITEMS[item].name}${ownsItem(item) ? T(' <span class="earned-tag">Owned</span>') : ''}</small></div>`).join('')}</div>`;
  const one = (name, form, more) => { const look = `${id}-${form}`, d = LOOK_DATA[look] || p; return dexForm(p, { name: T(name), look, types: d.types, ability: d.ability || SPECIES_ABILITIES[id][0][0], base: d.base, ...more }); };
  if (how) { const item = Object.keys(ITEMS).find((k) => ITEMS[k].use === how[0]); return Object.entries(how[1].forms).slice(1).map(([k, name]) => one(name, k, { item, source: itemDesc(item) + (ROTOM_MOVES[k] && id === ROTOM ? ' ' + T`It knows ${MOVES[ROTOM_MOVES[k]].name} then.` : '') })).join(''); }
  if (held) return Object.entries(held).map(([item, form]) => one('Origin Forme', form, { item, source: itemDesc(item) })).join('');
  if (id === DARMANITAN) return one('Zen Mode', 'zen', { ability: 'zenmode', source: T('Only in battle.') });
  if (id === MELOETTA) return one('Pirouette Forme', 'pirouette', { source: T`Only in battle, after it uses ${MOVES.relicsong.name}.` });
  if (id === KELDEO) return one('Resolute Form', 'resolute', { source: T`It looks like this as long as it knows ${MOVES.secretsword.name}.` });
  return id === 413 ? [['Sandy Cloak', 'sandy'], ['Trash Cloak', 'trash']].map(([name, form]) => one(name, form, { source: T('It keeps the cloak it had as a Burmy.') })).join('') : '';
}
// The name of the form it is in, if an item can change that.
function formName(m) {
  const f = Object.values(FORM_ITEMS).find((x) => x.ids.includes(m.id));
  return f ? T(f.forms[m.form] || Object.values(f.forms)[0]) : formOf(m) === 'origin' ? T('Origin Forme') : '';
}
// A form next to the normal one. item: what it needs; source: where that comes from, or what else it needs.
function dexForm(p, { name, look, types, ability, base, item, source }) {
  const a = ABILITIES[ability], sum = STAT_KEYS.reduce((s, k) => s + base[k], 0);
  const row = (name, before, now, bar) => `<div class="statbar mega"><small>${name}</small>${bar}<b>${now}</b><small class="${now > before ? 'up' : now < before ? 'down' : ''}">${now === before ? '—' : `${now > before ? '▲' : '▼'} ${Math.abs(now - before)}`}</small></div>`;
  return `<section class="dex-mega"><h3>${name}</h3>
    <div class="dex-info"><div class="dex-art"><img class="sprite big" src="${spriteUrl(look)}" alt="${esc(name)}" loading="lazy" onerror="this.classList.add('broken')" style="--size:${menuScale(look).toFixed(3)}"></div>
      <div><div>${typeBadges(types)}</div>
        <p><b>${T`Ability: ${a.name}`}</b><br><small class="muted">${a.desc}</small></p>
        <p class="mega-stone">${item ? `<img src="${itemPicUrl(item)}" alt=""><span><b>${ITEMS[item].name}</b>${ownsItem(item) ? T(' <span class="earned-tag">Owned</span>') : ''}<br><small class="muted">${source}</small></span>` : `<small class="muted">${source}</small>`}</p></div></div>
    <div class="statbars">${STAT_KEYS.map((k) => row(STAT_NAMES[k], p.base[k], base[k], `<div class="bar"><div class="fill" style="width:${Math.min(100, base[k] / 2)}%"></div></div>`)).join('')}
      ${row(T('Base total'), p.bst, sum, '<span></span>')}</div></section>`;
}
function stoneSource(stone, region) {
  const c = CHALLENGES.find((x) => x.reward === stone && isIn(x, region)), [, second] = REGIONS[region].gyms;
  if (c) return T`Beat ${trainerName(c)} at ${LOCATIONS.find((l) => l.id === c.loc).name}.`;
  return (STARTER_STONES[progressIn(region).starter] || []).includes(stone) ? T`Beat ${personName(second.leader)} in ${second.city}.` : T`Sold in the Poké Mart for ${money(ITEMS[stone].price)}, from ${ITEMS[stone].badges} badges on.`;
}

// A row of the Pokédex move tables.
function dexMoveRow(first, id, extra = '') {
  const mv = MOVES[id];
  const pow = mv.cat === 'X' ? '—' : mv.fixed ? T('Lv') : mv.pow || T('Varies');
  return `<tr class="dm-row" data-movedesc><td>${first}</td><td><button class="dm-name" aria-expanded="false">${mv.name}</button>${extra}</td><td>${typeBadge(mv.type)}</td><td>${catIcon(mv.cat)} <span class="cat-name">${T(CAT_NAME[mv.cat])}</span></td><td>${pow}</td><td>${mv.acc ? mv.acc : '—'}</td></tr>
    <tr class="dm-desc" hidden><td colspan="6"><div>${moveDesc(mv, true)}</div></td></tr>`;
}
const DEX_MOVE_HEAD = '<tr><th></th><th>Move</th><th>Type</th><th>Category</th><th>Power</th><th>Acc.</th></tr>';

// Moves tab: the level-up list (evolution moves marked "Evo"), then every TM it can learn (the TMs of later regions come with them).
function dexMoves(id) {
  const levelUp = learnsetOf(id).map(([lv, m]) => dexMoveRow(lv === 0 ? T('Evo') : `Lv ${lv}`, m)).join('');
  const tms = tmsUpTo(openGen).filter(([n]) => tmNumbersOf(id).has(n))
    .map(([n, m]) => dexMoveRow(T`TM${String(n).padStart(3, '0')}`, m, ownsItem(tmId(n)) ? T(' <span class="earned-tag">Owned</span>') : '')).join('');
  const evoNote = evolutionMoves(id).length ? `<p class="muted">${T`"Evo" moves are learned when it evolves into ${POKEMON[id].name}.`}</p>` : '';
  return `<p class="muted">${T('Tap a move to read what it does.')}</p><h3>${T('By level-up')}</h3>${evoNote}
    <div class="dex-table-wrap"><table class="dex-moves">${T(DEX_MOVE_HEAD)}${levelUp}</table></div>
    <h3>${T('By TM')}</h3>${tms ? `<div class="dex-table-wrap"><table class="dex-moves">${T(DEX_MOVE_HEAD)}${tms}</table></div>` : T('<p class="muted">It can\'t learn any TMs.</p>')}`;
}

// Habitat tab: each place it appears, with its normal encounter chance (no lead-ability effects) and levels.
// What decides Tyrogue's evolution, besides its level.
const statCondition = (e) => ({ '>': T('Attack higher than Defense'), '<': T('Attack lower than Defense'), '=': T('Attack equal to Defense') })[e.atkDef] || '';
// What it evolves from and how, back to the first of its family. Unseen ones are "???". Tap one to open its page.
function dexFrom(id, region) {
  const p = POKEMON[id], { dex } = progressIn(region), before = preEvoOf(p, REGIONS[region].gen), name = (sp) => (dex.seen[sp.id] ? sp.name : `#${String(sp.id).padStart(3, '0')} ???`);
  if (!before) return '';
  const pre = POKEMON[before.id], e = pre.evolutions.find((x) => x.to === id);
  const link = `<button class="dex-link" data-act="dexjump" data-id="${pre.id}" data-region="${region}">${name(pre)}</button>`;
  const how = e.extra ? T`<b>${name(p)}</b> appears when ${link} evolves at Lv ${e.level}. You need a free place in your party and a Poké Ball for it.`
    : e.half ? T`<b>${name(p)}</b> evolves from ${link} at Lv ${e.level}. Only half of them become this one, and its card under Party shows which it will be.`
    : e.gender && e.level ? (e.gender === 'M' ? T`<b>${name(p)}</b> evolves from a male ${link} at Lv ${e.level}.` : T`<b>${name(p)}</b> evolves from a female ${link} at Lv ${e.level}.`)
    : e.gender ? (e.gender === 'M' ? T`<b>${name(p)}</b> evolves from a male ${link} with a ${ITEMS[stoneId(e.item)].name}.` : T`<b>${name(p)}</b> evolves from a female ${link} with a ${ITEMS[stoneId(e.item)].name}.`)
    : e.atkDef ? T`<b>${name(p)}</b> evolves from ${link} at Lv ${e.level} (${statCondition(e)}).` : e.level ? T`<b>${name(p)}</b> evolves from ${link} at Lv ${e.level}.`
    : /^[AEIOU]/.test(e.item) ? T`<b>${name(p)}</b> evolves from ${link} with an ${ITEMS[stoneId(e.item)].name}.` : T`<b>${name(p)}</b> evolves from ${link} with a ${ITEMS[stoneId(e.item)].name}.`;
  return `<li>${how}</li>${dexFrom(pre.id, region)}`;
}
// Habitat: where it lives in the wild, how often you meet it there, and what it evolves from.
function dexHabitat(id, region) {
  const p = POKEMON[id], { gen, places } = REGIONS[region], me = progressIn(region);
  const legend = LEGENDS.find((l) => l.id === id);
  if (legend) {
    const solo = lastTrainer(legend);
    return `<p>${solo ? solo.where : T`Beat the Ace Trainers at ${placeName(legend)} to meet it at Lv ${legend.level}.`} ${T('Only one exists.')}</p>`;
  }
  const leader = LEGENDS.find((l) => l.along === id); // Phione
  if (leader) {
    const link = `<button class="dex-link" data-act="dexjump" data-id="${leader.id}" data-region="${region}">${me.dex.seen[leader.id] ? POKEMON[leader.id].name : `#${leader.id} ???`}</button>`;
    return `<p>${T`It comes along when you catch ${link}.`} ${T('Only one exists.')}</p>`;
  }
  const rows = [];
  for (const loc of places) {
    const lock = locUnlocked(loc, me) ? '' : ` <small class="muted">🔒 ${loc.champion ? T('Beat the League') : T`${loc.badges} badge${loc.badges === 1 ? '' : 's'}`}</small>`;
    const pct = wildChances(loc).get(p);
    if (!pct) continue;
    const lo = Math.min(100, fitLevel(p, loc.levels[0], gen)), hi = Math.min(100, fitLevel(p, loc.levels[1], gen));
    rows.push([loc.name + lock, pct < 0.1 ? '<0.1%' : `${pct.toFixed(1)}%`, lo === hi ? `Lv ${lo}` : `Lv ${lo}–${hi}`]);
  }
  const table = rows.length ? `<div class="dex-table-wrap"><table class="dex-moves dex-habitat"><tr><th>${T('Place')}</th><th>${T('Chance')}</th><th>${T('Levels')}</th></tr>
    ${rows.map(([name, pct, lv]) => `<tr><td>${name}</td><td>${pct}</td><td>${lv}</td></tr>`).join('')}</table></div>` : '';
  const from = preEvoOf(p, gen) ? `<ul class="dex-from">${dexFrom(id, region)}</ul>` : '';
  if (!rows.length) return `<p>${T("It doesn't live in the wild. You can only get it by evolving:")}</p>${from}`;
  return `<p class="muted">${T("How often the wild Pokémon you meet in each place is this one, without help from your lead Pokémon's ability.")}</p>
    ${table}${from && `<p>${T('You can also get it by evolving:')}</p>${from}`}`;
}

// Evolution tab: the whole family as a tree, with how each step happens. Unseen members show as "???".
// Relatives from a later region appear once the player has been there; they open on that region's page.
function dexEvolution(id, region) {
  let root = POKEMON[id];
  while (preEvoOf(root, openGen)) root = POKEMON[root.preEvo.id];
  const node = (sp) => {
    const page = pageOf(sp.id, region), { dex } = progressIn(page), seen = dex.seen[sp.id], caught = dex.caught[sp.id], evolutions = evolutionsOf(sp.id);
    const card = `<button class="evo-mon ${sp.id === id ? 'current' : ''}" ${seen && sp.id !== id ? `data-act="dexjump" data-id="${sp.id}" data-region="${page}"` : 'disabled'}>
      ${spriteImg(sp.id, { cls: 'med', silhouette: !caught })}<span>${seen ? sp.name : '???'}</span></button>`;
    if (!evolutions.length) return card;
    const branches = evolutions.map((e) => `<div class="evo-branch"><div class="evo-step"><span>→</span><small>${e.level ? `Lv ${e.level}` : ITEMS[stoneId(e.item)].name}</small>${e.atkDef ? `<small class="evo-if">${statCondition(e)}</small>` : ''}${e.gender ? `<small class="evo-if">${e.gender === 'M' ? T('Only males') : T('Only females')}</small>` : ''}${e.half ? `<small class="evo-if">${T('One half of them')}</small>` : ''}${e.extra ? `<small class="evo-if">${T('Free place in the party and a Poké Ball')}</small>` : ''}</div>${node(POKEMON[e.to])}</div>`).join('');
    return `<div class="evo-node">${card}<div class="evo-branches">${branches}</div></div>`;
  };
  if (!evolutionsOf(root.id).length) return `<p>${T`${POKEMON[id].name} doesn't evolve.`}</p><div class="evo-tree">${node(root)}</div>`;
  return `<p class="muted">${T("Tap a Pokémon you've seen to open its page.")}</p><div class="evo-tree">${node(root)}</div>`;
}

// ----- Mart
function martTab() {
  const tab = (mode, label) => `<button class="tab ${ui.mart === mode ? 'active' : ''}" data-act="martmode" data-mode="${mode}" aria-pressed="${ui.mart === mode}">${label}</button>`;
  const note = ui.mart === 'sell' ? T`You have ${money(S.money)}. Items sell for half their price, treasure for all of it.` : T`You have ${money(S.money)}. More items unlock as you earn badges.`;
  return `<div class="tabs dex-tabs">${tab('buy', T('Buy'))}${tab('sell', T('Sell'))}</div>
    <div class="find-row"><p class="muted">${note}</p>${searchBox('mart', T('Search items'))}</div>
    <div id="mart-body">${martBody()}</div>`;
}
// What the Bag holds that the Mart buys (sellPrice), in the Bag's own sections.
function sellBody() {
  const all = Object.keys(S.bag).filter((k) => S.bag[k] > 0 && sellPrice(k)), finding = !!plain(ui.search.mart), found = finding ? findItems(all, ui.search.mart) : all;
  if (!found.length) return `<p class="muted">${finding ? T('Nothing found.') : T('You have nothing to sell.')}</p>`;
  const list = (keys) => `<div class="bag-list">${keys.map((k) => `<div class="bag-row">${itemPic(k)}<div><b>${ITEMS[k].name}</b> <span class="muted">×${S.bag[k]}</span><br><small class="muted">${itemDesc(k)}</small></div>
    <button class="btn small" data-act="sell" data-item="${k}">${T`Sell for ${money(sellPrice(k))}`}</button></div>`).join('')}</div>`;
  if (finding) return list(found);
  const part = (key, title, keys) => (keys.length ? foldPart('sell-' + key, title, list(keys), true) : '');
  return part('items', T('Items'), found.filter((k) => !isHoldable(k))) + part('held', T('Held items'), found.filter(isHoldable));
}
// Everything by section, or only what matches the search: a name, or a TM's type.
function martBody() {
  if (ui.mart === 'sell') return sellBody();
  const all = shopOrder(S.starter, S.region);
  if (plain(ui.search.mart)) {
    const found = findItems(all, ui.search.mart);
    return found.length ? martList(found) : `<p class="muted">${T('Nothing found.')}</p>`;
  }
  const berries = all.filter((k) => ITEMS[k].kind === 'berry');
  const tms = all.filter((k) => ITEMS[k].kind === 'tm');
  const tmNote = `<p class="muted">${T("A TM teaches its move to any Pokémon that can learn it, as many times as you like. Stronger moves cost more and need more badges. Each Gym Leader also gives a TM that the Mart doesn't sell.")}</p>`;
  const tier = (price, label) => foldPart('mart-tm' + price, `${T('TMs')} · ${money(price)}`,
    `${tmNote}<p class="muted"><b>${label}</b></p>${martList(tms.filter((k) => ITEMS[k].price === price))}`, true);
  return `${foldPart('mart-items', T('Items'), martList(all.filter((k) => ITEMS[k].kind !== 'berry' && ITEMS[k].kind !== 'tm' && !isTraining(ITEMS[k]) && !ITEMS[k].battle)), true)}
  ${foldPart('mart-training', T('Stat training'), `<p class="muted">${T('Pokémon gain EVs from every Pokémon you defeat: up to 252 in a stat and 510 in total. 4 EVs are worth 1 point at Lv 100.')}</p>${martList(TRAINING_ITEMS)}`, true)}
  ${foldPart('mart-battle', T('Battle items'), `<p class="muted">${T('Give one to a Pokémon to hold. A Pokémon can hold one item.')}</p>${martList(BATTLE_ITEMS)}`, true)}
  ${foldPart('mart-berries', T('Berries'), `<p class="muted">${T("Give a berry to a Pokémon to hold; it eats the berry in battle when it's needed.")}</p>${martList(berries)}`, true)}
  ${tier(3000, T`${money(3000)} · status moves and power up to 70`)}
  ${tier(6000, T`${money(6000)} · power 75 to 95, or power that varies (3 badges)`)}
  ${tier(12000, T`${money(12000)} · power 100 and up (6 badges)`)}`;
}
function martList(list) {
  return `<div class="bag-list">${list.map((k) => {
    const it = ITEMS[k];
    const locked = (it.badges || 0) > S.badges;
    if (it.unique) {
      const own = ownsItem(k);
      return `<div class="bag-row ${tmClass(k)} ${locked ? 'locked' : ''}" ${tmColor(k)}>${itemPic(k)}<div><b>${it.name}</b>${tmBadge(k)} <span class="muted">${money(it.price)}</span><br>
        <small class="muted">${locked ? T`🔒 Needs ${it.badges} badges` : itemDesc(k)}</small></div>
        ${locked ? '' : own ? T('<span class="earned-tag">Owned ✓</span>') : `<div class="buy"><button class="btn small" data-act="buy" data-item="${k}" data-q="1" ${S.money < it.price ? 'disabled' : ''}>${T('Buy')}</button></div>`}</div>`;
    }
    return `<div class="bag-row ${locked ? 'locked' : ''}">${itemPic(k)}<div><b>${it.name}</b> <span class="muted">${money(it.price)}</span> <small class="muted">${T`(own ${S.bag[k] || 0})`}</small><br>
      <small class="muted">${locked ? T`🔒 Needs ${it.badges} badge${it.badges === 1 ? '' : 's'}` : itemDesc(k)}</small></div>
      ${locked ? '' : `<div class="buy">${[1, 5, 10].map((q) => `<button class="btn small" data-act="buy" data-item="${k}" data-q="${q}" ${S.money < it.price * q ? 'disabled' : ''}>×${q}</button>`).join('')}</div>`}</div>`;
  }).join('')}</div>`;
}

// ---------- Actions ----------
const holdables = () => Object.keys(S.bag).filter((k) => S.bag[k] > 0 && isHoldable(k)); // in the Bag
// The items in the window of ACT.giveto or ACT.useon that match its search. Each keeps its place in `all`, which is its button.
function pickBody(all, search, verb) {
  const found = findItems(all, search);
  if (!found.length) return `<p class="muted">${T('Nothing found.')}</p>`;
  return `<div class="bag-list">${found.map((k) => `<div class="bag-row">${itemPic(k)}<div><b>${ITEMS[k].name}</b>${onlyOne(k) ? '' : ` <span class="muted">×${S.bag[k]}</span>`}<br><small class="muted">${itemDesc(k)}</small></div><button class="btn small" data-mi="${all.indexOf(k)}" aria-label="${verb} ${esc(ITEMS[k].name)}">${verb}</button></div>`).join('')}</div>`;
}
const giveBody = () => pickBody(holdables(), ui.search.give, T('Give'));
// Whether an item from the Bag does something for a Pokémon outside battle. The Bag's Use button and the Party card both ask this.
function canUse(id, m) {
  const it = ITEMS[id];
  switch (it.kind) {
    case 'heal': return m.hp > 0 && m.hp < m.stats.hp;
    case 'cure': return m.hp > 0 && !!m.status;
    case 'revive': return m.hp <= 0;
    case 'stone': return !!stoneEvolution(m, id);
    case 'capsule': return SPECIES_ABILITIES[m.id][0].length > 1 && m.ability !== 'H';
    case 'patch': return !!SPECIES_ABILITIES[m.id][1] && m.ability !== 'H';
    case 'maxsoup': return !!GMAX_FORMS[m.id] && !m.gmax;
    case 'terashard': return true;
    case 'typeshard': return S.bag[id] >= DEN.cost && teraTypeOf(m) !== it.tera;
    case 'vitamin': return evRoom(m, it.stat) > 0;
    case 'evberry': return evOf(m, it.stat) > 0;
    case 'mint': return (m.mint || m.nature) !== it.nature;
    case 'key': return !!it.use && FORM_ITEMS[it.use].ids.includes(m.id) && !(it.use === 'shaymin' && m.status === 'frz') && !(it.use === 'kyurem' && m.hp <= 0);
  }
  return it.kind === 'bottlecap' && m.level >= CAP_LEVEL && STAT_KEYS.some((k) => ivOf(m, k) < MAX_IV); // Bottle Caps
}
const usables = (m) => Object.keys(S.bag).filter((k) => S.bag[k] > 0 && canUse(k, m));
// Who an item is used on: the Pokémon whose card was tapped (on), or one the player picks. Resolves with its place in the party or null.
const useTarget = (id, on, title, note, info) => (on === undefined ? pickPartyMember(title, (m) => canUse(id, m), note, info) : canUse(id, S.party[on]) ? +on : null);
// The DNA Splicers: Kyurem takes the Reshiram or Zekrom of the party into itself, or lets it go again.
async function useSplicers(id, on) {
  const { ids, forms } = FORM_ITEMS.kyurem, name = ITEMS[id].name;
  const idx = await useTarget(id, on, T`Use ${name} on…`, T`Only ${POKEMON[ids[0]].name} can be chosen.`);
  if (idx === null) return;
  const mon = S.party[idx], now = mon.form || 'normal', keys = Object.keys(forms);
  const why = (k) => (k === now ? T('Now') : k === 'normal' ? '' : mon.joined ? T('Part them first') : joinPartner(k, S.party) ? '' : T`Needs ${POKEMON[FUSIONS[k].id].name} in your party`);
  const body = `<div class="forme-picks">${keys.map((k, i) => `<button class="forme" data-mi="${i}" ${why(k) ? 'disabled' : ''}>${spriteImg(k === 'normal' ? mon.id : `${mon.id}-${k}`, { cls: 'med', shiny: mon.shiny })}<b>${T(forms[k])}</b>${why(k) ? `<small class="muted">${why(k)}</small>` : ''}</button>`).join('')}</div>`;
  const form = await modal({ title: T`Which form should ${monName(mon)} take?`, body, wide: true, buttons: [...keys.map((k) => ({ value: k, inBody: true })), { label: T('Cancel'), value: null, cls: 'ghost' }] });
  if (!form) return;
  if (form === 'normal') {
    const pal = partKyurem(mon), room = S.party.length < 6;
    (room ? S.party : S.pc).push(pal);
    toast(room ? T`${monName(mon)} and ${monName(pal)} were parted.` : T`${monName(mon)} and ${monName(pal)} were parted. Your party is full, so ${monName(pal)} was sent to the PC.`);
  } else {
    const pal = joinPartner(form, S.party);
    takeHeld(pal);
    joinKyurem(mon, form, S.party);
    toast(T`${monName(mon)} joined with ${monName(pal)}!`);
  }
  saveGame(); render();
}
let usingOn = null; // the Pokémon ACT.useon's window is for
const useBody = () => pickBody(usables(usingOn), ui.search.use, T('Use'));
function giveHeld(mon, id) {
  if (!holdItem(mon, id)) return;
  saveGame(); render();
  toast(T`${monName(mon)} is now holding the ${ITEMS[id].name}.`);
}
const ACT = {
  async continue() {
    if (syncState === 'busy') toast(syncText());
    await accountReady; // the account's save may be newer
    if (ui.screen !== 'title') return;
    enterGame(loadGame()); if (!S) { toast(T('Could not load the save.')); return; } ui.screen = 'hub'; render();
  },
  async newgame() {
    await accountReady;
    if (hasSave() && !(await confirmModal(T('Start over?'), loggedIn() ? T('<p>This will erase your current save, on this device and in your account.</p>') : T('<p>This will erase your current save.</p>'), T('Erase and start'), T('Cancel')))) return;
    ui.journey = null; ui.screen = 'starter'; render();
  },
  async pickstarter(d) {
    const id = +d.id;
    const ok = await confirmModal(T`Choose ${POKEMON[id].name}?`, `<div class="evo">${spriteImg(id, { cls: 'big', full: true })}</div><p>${T`So, you want the ${typeName(POKEMON[id].types[0])}-type Pokémon, ${POKEMON[id].name}?`}</p>`);
    if (!ok) return;
    if (ui.journey && !canStart(ui.journey)) { ui.journey = null; ui.screen = 'hub'; render(); return; } // another save came in from the account
    const isNew = !ui.journey;
    if (ui.journey) startJourney(ui.journey, id); else enterGame(newGameState(id));
    ui.journey = null; visit(S.region); ui.screen = 'hub';
    if (S.party[0].shiny) markCaught(id, true);
    saveGame(); render();
    const [first] = here().gyms;
    await alertModal(here().professor, `<p>${T`${POKEMON[id].name} is yours! I've also given you <b>5 Poké Balls</b>, <b>3 Potions</b> and <b>₽3,000</b>.`}</p>
      <p>${T('Weaken wild Pokémon, then throw a ball to catch them. Strong Pokémon are rarer and harder to catch.')}</p>
      <p>${T`${first.city}'s gym leader, ${personName(first.leader)}, is waiting. Good luck!`}</p>
      ${isNew ? `<p>${T('New here? <b>Guide</b>, at the top of the screen, explains how everything works.')}</p>` : ''}`);
  },
  nojourney() { ui.journey = null; ui.screen = 'hub'; render(); },
  // A region's tab: travel there, start its journey, or say why not.
  async region(d) {
    if (d.id === S.region) return;
    const lock = regionLock(d.id);
    if (lock) { toast(`🔒 ${REGIONS[d.id].name}: ${lock}`); return; }
    if (canStart(d.id)) {
      if (!(await askJourney(d.id)) || !canStart(d.id)) return;
      ui.journey = d.id; ui.screen = 'starter'; render(); scrollTo(0, 0);
      return;
    }
    if (!goTo(d.id)) return;
    visit(S.region); saveGame(); render();
    toast(T`Welcome back to ${here().name}!`);
  },
  tab(d) {
    ui.tab = d.tab; ui.pcSel = ui.pcFree = null; ui.dexRegion = null; render();
    if (PHONE.matches) scrollTo(0, 0); // the tab bar is always in reach there, also from far down a page
  },
  fold(d, el) {
    ui.folds[d.key] = !ui.folds[d.key];
    el.closest('.fold').classList.toggle('open', ui.folds[d.key]);
    el.setAttribute('aria-expanded', ui.folds[d.key]);
  },
  // Only the page of the place changes, so the list of places stays where it is.
  loc(d) {
    ui.loc = d.id;
    const box = document.querySelector('.explore');
    box.querySelectorAll('.loc').forEach((b) => b.classList.toggle('active', b.dataset.id === d.id));
    box.querySelector('.locdetail').innerHTML = placeDetail();
    if (box.getBoundingClientRect().top < 0) box.scrollIntoView();
  },
  autoheal() {
    S.autoHeal = !S.autoHeal;
    if (S.autoHeal) S.party.forEach(healMon);
    saveGame(); render();
    toast(S.autoHeal ? T('Auto heal is on: your team is healed now and after every battle.') : T('Auto heal is off: heal your team with items.'));
  },
  fastxp() { S.fastXp = !S.fastXp; saveGame(); render(); toast(S.fastXp ? T('Fast XP is on: all Exp. Points are doubled.') : T('Fast XP is off.')); },
  easymode() { S.easyMode = !S.easyMode; saveGame(); render(); toast(S.easyMode ? T("Easy mode is on: you may switch each time you defeat a trainer's Pokémon.") : T('Easy mode is off.')); },
  toggle(d) {
    const it = ITEMS[d.item];
    if (!it.toggle || !ownsItem(d.item)) return;
    S[it.toggle] = !S[it.toggle];
    saveGame(); render();
    toast(T`The ${it.name} is ${S[it.toggle] ? T('on') : T('off')}.`);
  },
  training() {
    if (!teamReady()) return;
    const title = trainerName(TRAINING_COACH);
    startBattle({
      kind: 'trainer', enemy: buildTeam(trainingTeam(S.badges, S.champion, teamAverage(), S.region), false, false, S.badges), bg: 'training', xpMult: TRAINING_XP,
      trainer: { title, sprite: trainerSpriteUrl(TRAINING_COACH.cls), reward: 0, // no healing item, unlike other trainers
        intro: T`${title} wants to train! Every win here is worth double Exp. Points.` },
      onEnd() { saveGame(); return false; },
    });
  },
  bridge() { if (teamReady()) bridgeBattle(0, bridgeLevel()); },
  contest() { contestEnter(); },
  tent() { tentEnter(); },
  pwt(d) { pwtEnter(d.id); },
  dig() { digEnter(); },
  digtool(d) { if (digRun && !digRun.over) { digRun.tool = d.tool; for (const b of document.querySelectorAll('[data-tool]')) { const on = b.dataset.tool === d.tool; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); } } },
  digstop() { digStop(); },
  dentype(d) { ui.denType = d.type; document.querySelector('.locdetail').innerHTML = placeDetail(); document.querySelector('.den-type.on').focus({ preventScroll: true }); },
  den() { if (denOpen() && teamReady()) denBattle(); },
  denchange() { denChange(denType()); },
  tower() { towerNext(); },
  towermode(d) { ui.towerTwo = !!d.two; render(); },
  towerbuy(d) { towerBuy(d.item, +d.q); },
  lang() { setLang(LANG === 'zh' ? 'en' : 'zh'); render(); },
  async save() {
    saveGame();
    toast(!loggedIn() ? T('Game saved.') : (await uploadSave()) ? T('Game saved to your account.') : syncText());
  },
  account() { openAccount(); },
  guide() { openGuide(); },
  dexinfo(d) { dexInfo(+d.id, d.region, !!d.shiny); },
  dexmode(d) { ui.dexShiny = d.mode === 'shiny'; render(); },
  dexregion(d) { ui.dexRegion = d.id; render(); },
  dexjump(d, el) { el.closest('.modal-wrap').remove(); dexInfo(+d.id, d.region); }, // from one Pokédex page to another

  async explore() {
    const loc = placeNow();
    if (!teamReady()) return;
    const lead = S.party[firstAlive()], leadAb = abilityOf(lead);
    // Stench makes finding items more likely; Illuminate and Arena Trap make it less likely.
    const itemPct = leadAb === 'stench' ? 20 : leadAb === 'illuminate' || leadAb === 'arenatrap' ? 5 : 10;
    if (RNG.chance(itemPct)) { // found an item instead of a Pokémon
      const finds = ['potion', 'pokeball'];
      if (S.badges >= 1) finds.push('superpotion');
      if (S.badges >= 2) finds.push('greatball', 'revive');
      if (S.badges >= 4) finds.push('ultraball', 'hyperpotion');
      if (RNG.chance(25)) {
        const amt = 100 * RNG.int(1, 3) * (S.badges + 1);
        S.money += amt; toast(T`You found ${money(amt)} on the ground!`);
      } else {
        const it = RNG.pick(finds);
        S.bag[it] = (S.bag[it] || 0) + 1; toast(T`You found a ${ITEMS[it].name}!`);
      }
      saveGame(); render(); return;
    }
    const wild = rollEncounter(loc, leadAb);
    // Intimidate and Keen Eye: weak wild Pokémon often run away instead.
    if ((leadAb === 'intimidate' || leadAb === 'keeneye') && wild.level <= lead.level - 5 && RNG.chance(50)) {
      toast(T`A weak wild ${POKEMON[wild.id].name} ran away from your ${monName(lead)}'s ${ABILITIES[leadAb].name}.`);
      return;
    }
    // From Hoenn on, sometimes two appear, if you have two Pokémon that can fight.
    const { doubles } = here(), two = !!doubles && S.party.filter((m) => m.hp > 0).length > 1 && RNG.chance(doubles.wild);
    startBattle({ kind: 'wild', enemy: two ? [wild, rollEncounter(loc, leadAb)] : [wild], double: two, bg: loc.id });
  },

  async legend(d) {
    const l = LEGENDS.find((x) => x.key === d.key);
    if (!l || legendLock(l)) return;
    if (!teamReady()) return;
    const foes = legendFoes(l, S.starter), last = foes.length - 1, caught = S.dex.caught[l.id];
    const from = S.beaten[l.key] && !caught ? last : 0; // it got away: only the last trainer has to be beaten again
    const one = from === last;
    const ok = await confirmModal(one ? T`Battle ${legendTitle(l, foes[last])}?` : T('Challenge the Ace Trainers?'),
      `${one ? '' : foes.length > 3 ? T`<p>You will face three Ace Trainers in a row, and then ${personName(foes[last].name)}. Your team is healed between battles, but one loss and you start over.</p>` : T('<p>You will face three Ace Trainers in a row. Your team is healed between battles, but one loss and you start over.</p>')}
      ${caught ? T('<p>You already caught this legendary Pokémon, so this is only for practice.</p>') : T('<p>If you win, your team is fully healed and the legendary Pokémon appears.</p>')}`, T('Let\'s go!'), T('Not yet'));
    if (ok) legendBattle(l, from);
  },

  challenge(d) {
    const c = CHALLENGES.find((x) => x.key === d.key);
    if (!c || S.beaten[c.key] || challengeLock(c)) return;
    if (!teamReady()) return;
    const title = trainerName(c);
    startBattle({
      kind: 'trainer', enemy: buildTeam(c.team, true, false, LOCATIONS.find((l) => l.id === c.loc).badges), bg: c.loc,
      trainer: { title, sprite: trainerSpriteUrl(c.cls) || trainerSpriteUrl(c.name), reward: Math.max(...c.team.map((x) => x[1])) * 60,
        intro: T`${title} wants to battle! They're holding a ${ITEMS[c.reward].name}.`, item: trainerHealItem('route', S.badges) },
      async onEnd(result) {
        if (result !== 'win') return false;
        S.beaten[c.key] = 1;
        giveItem(c.reward);
        saveGame();
        ui.screen = 'hub'; render();
        await alertModal(T('You won the challenge!'), `<p>${T`${title}: "You earned this. Take good care of it!"`}</p><ul class="reward-list">${rewardHtml([c.reward])}</ul>
          <p class="muted">${T('Give it to a Pokémon from the Bag.')}</p>`);
        return true;
      },
    });
  },

  trainer(d) {
    const loc = placeNow();
    const t = locationTrainers(loc).find((x) => x.key === d.key);
    if (!teamReady()) return;
    const rematch = !!S.beaten[t.key];
    const maxLv = Math.max(...t.team.map((x) => x[1]));
    const title = trainerName(t);
    startBattle({
      kind: 'trainer', enemy: buildTeam(t.team, false, false, loc.badges), double: t.double, bg: loc.id,
      trainer: { title, sprite: trainerSpriteUrl(t.cls), reward: Math.floor(maxLv * 30 * (rematch ? 0.5 : 1)), item: trainerHealItem('route', S.badges) },
      onEnd(result) { if (result === 'win') S.beaten[t.key] = 1; saveGame(); return false; },
    });
  },

  gym(d) {
    const i = +d.idx;
    const g = here().gyms[i];
    if (!teamReady()) return;
    if (i < S.badges) { gymRematch(i); return; }
    const maxLv = Math.max(...g.team.map((x) => x[1]));
    startBattle({
      kind: 'trainer', enemy: bossTeam(g.team, g.gimmick, i >= 4, i), double: g.double, bg: stageKey(`gym${i}`, S.region),
      trainer: { title: T`Leader ${personName(g.leader)}`, sprite: trainerSpriteUrl(g.leader), reward: maxLv * 100, intro: T`${g.city} Gym Leader ${personName(g.leader)} wants to battle!`, gimmick: g.gimmick, item: trainerHealItem('gym', i) },
      async onEnd(result) {
        if (result !== 'win') return false;
        S.badges = Math.max(S.badges, i + 1);
        const items = rewardItems(g.rewards, S.starter).filter((id) => !ownsItem(id));
        items.forEach(giveItem);
        saveGame();
        ui.screen = 'hub'; render();
        const unlocked = here().places.filter((l) => l.badges === i + 1 && !l.champion).map((l) => l.name);
        const key = items.find((id) => ITEMS[id].kind === 'key');
        await alertModal(T`You earned the ${g.badge}!`, `<div class="evo">${badgeImg(i, true, 'huge')}</div>
          <p>${T`${personName(g.leader)}: "You've proven yourself. Take this ${g.badge}!"`}</p>
          ${items.length ? `<p>${T`${personName(g.leader)} also gave you:`}</p><ul class="reward-list">${rewardHtml(items)}</ul>` : ''}
          ${key ? `<p class="gimmick-note">${T`You can now use <b>${T(GIMMICK_NAME[ITEMS[key].gimmick])}</b> in battle! ${T(GIMMICK_HELP[ITEMS[key].gimmick])}`}</p>` : ''}
          ${unlocked.length ? `<p>${T`New areas: <b>${listText(unlocked)}</b>`}</p>` : ''}
          ${i === 7 ? T('<p>You have all 8 badges! The Pokémon League awaits.</p>') : ''}`);
        return true;
      },
    });
  },

  async league() {
    if (!teamReady()) return;
    const ok = await confirmModal(T('Enter the Pokémon League?'), T('<p>You will face 5 trainers in a row. Your team is healed between battles, but one loss and you start over.</p>'), T('Let\'s go!'), T('Not yet'));
    if (ok) leagueBattle(0);
  },

  async give(d) {
    const id = d.item;
    if (!(S.bag[id] > 0)) return;
    const idx = await pickPartyMember(T`Give ${ITEMS[id].name} to…`, () => true, T('If the Pokémon already holds an item, it goes back to your Bag.'));
    if (idx === null) return;
    giveHeld(S.party[idx], id);
  },
  // The same from a party card: the Pokémon is known, and the window asks for the item.
  async giveto(d) {
    const mon = S.party[+d.idx], items = holdables();
    if (!items.length) { toast(T('You have no item in your Bag that a Pokémon can hold.')); return; }
    ui.search.give = '';
    const body = `${mon.item ? `<p>${T`The ${ITEMS[mon.item].name} it's holding will go back to your Bag.`}</p>` : ''}
      <div class="find-row">${searchBox('give', T('Search items'))}</div><div id="give-body">${giveBody()}</div>`;
    const id = await modal({ title: T`Give ${monName(mon)} an item`, body, wide: true, pinned: true,
      buttons: [...items.map((k) => ({ value: k, inBody: true })), { label: T('Cancel'), value: null, cls: 'ghost' }] });
    if (id) giveHeld(S.party[+d.idx], id);
  },
  // Uses an item on the Pokémon of this card. The window only has what does something for it now.
  async useon(d) {
    const mon = S.party[+d.idx], items = usables(mon);
    if (!items.length) { toast(T`Nothing in your Bag can be used on ${monName(mon)} right now.`); return; }
    ui.search.use = ''; usingOn = mon;
    const id = await modal({ title: T`Use an item on ${monName(mon)}`, wide: true, pinned: true,
      body: `<div class="find-row">${searchBox('use', T('Search items'))}</div><div id="use-body">${useBody()}</div>`,
      buttons: [...items.map((k) => ({ value: k, inBody: true })), { label: T('Cancel'), value: null, cls: 'ghost' }] });
    if (id) await ACT.useitem({ item: id, on: d.idx });
  },
  // To another Pokémon of the party. If that one holds something too, they trade.
  async moveitem(d) {
    const from = +d.idx, id = S.party[from].item;
    if (!id) return;
    const to = await pickPartyMember(T`Move ${ITEMS[id].name} to…`, (m) => m !== S.party[from], T('If that Pokémon already holds an item, they trade items.'),
      (m) => (m.item ? ITEMS[m.item].name : T('No item')));
    if (to === null) return;
    const a = S.party[from], b = S.party[to], traded = !!b.item;
    swapHeld(a, b);
    saveGame(); render();
    toast(traded ? T`${monName(a)} and ${monName(b)} traded items.` : T`${monName(b)} is now holding the ${ITEMS[id].name}.`);
  },
  // from: 'pc' for a Pokémon in the box; without it, one of the party.
  take(d) {
    const mon = S[d.from || 'party'][+d.idx], id = takeHeld(mon);
    if (!id) return;
    if (d.from) ui.pcSel = null;
    toast(T`Took the ${ITEMS[id].name} from ${monName(mon)}.`);
    saveGame(); render();
  },
  pcheld() { ui.pcHeld = !ui.pcHeld; render(); },
  pcshiny() { ui.pcShiny = !ui.pcShiny; render(); },

  lead(d) { const i = +d.idx; const [m] = S.party.splice(i, 1); S.party.unshift(m); saveGame(); render(); },
  deposit(d) {
    if (S.party.length <= 1) return;
    const [m] = S.party.splice(+d.idx, 1); S.pc.push(m);
    if (firstAlive() < 0) { S.party.push(S.pc.pop()); toast(T('You need at least one healthy Pokémon in your party.')); }
    saveGame(); render();
  },
  // PC screen: the first tap picks a Pokémon, the second says where it goes (idx -1 = an empty slot, or the box itself).
  pcpick(d) {
    const to = { from: d.from, idx: +d.idx }, sel = ui.pcSel;
    if (ui.pcFree) { // "Release several": a tap marks one in the box, or takes the mark away
      const mon = S[to.from][to.idx];
      if (to.from !== 'pc' || !mon) return;
      if (keptForGood(mon)) { toast(T(KEPT_TEXT)); return; }
      ui.pcFree = ui.pcFree.includes(mon) ? ui.pcFree.filter((m) => m !== mon) : [...ui.pcFree, mon];
      render(); return;
    }
    if (!sel) { if (to.idx >= 0) ui.pcSel = to; render(); return; }
    ui.pcSel = null;
    if (sel.from === to.from && (sel.idx === to.idx || to.idx < 0)) { render(); return; }
    const old = { party: [...S.party], pc: [...S.pc] };
    const mon = S[sel.from][sel.idx];
    if (to.idx < 0) { S[sel.from].splice(sel.idx, 1); S[to.from].push(mon); }
    else { S[sel.from][sel.idx] = S[to.from][to.idx]; S[to.from][to.idx] = mon; }
    if (firstAlive() < 0) { Object.assign(S, old); toast(T('You need at least one healthy Pokémon in your party.')); }
    else saveGame();
    render();
  },

  // Releases the Pokémon picked in the PC, or all that are marked in the box.
  async release() {
    const sel = ui.pcSel, mon = sel && S[sel.from][sel.idx];
    if (!mon) return;
    if (keptForGood(mon)) toast(T(KEPT_TEXT));
    else if (sel.from === 'party' && !S.party.some((m) => m !== mon && m.hp > 0)) toast(T('You need at least one healthy Pokémon in your party.'));
    else await releaseMons([mon]);
  },
  freemode() { ui.pcFree = ui.pcFree ? null : []; ui.pcSel = null; render(); },
  async freepicked() { if (ui.pcFree && ui.pcFree.length) await releaseMons(ui.pcFree); },

  // The details of the Pokémon picked in the PC. It stays picked, so it can still be moved.
  pcinfo() {
    const mon = ui.pcSel && S[ui.pcSel.from][ui.pcSel.idx];
    if (mon) modal({ body: monCard(mon, -1, true), buttons: [{ label: T('Close'), value: null }], dismissable: true });
  },

  async relearn(d) {
    const mon = S.party[+d.idx];
    const options = relearnableMoves(mon);
    if (!options.length) { toast(T`${monName(mon)} has no other moves to learn yet.`); return; }
    const body = `<p>${T`Pick a move for <b>${monName(mon)}</b> to learn. It can learn any move from its level-up list up to level ${mon.level}.`}</p>
      ${movePicks(options.map((m) => ({ id: m, pp: MOVES[m].pp })), T('Learn'))}`;
    const choice = await modal({ title: T('Move Reminder'), body, wide: true,
      buttons: [...options.map((m) => ({ value: m, inBody: true })), { label: T('Cancel'), value: null, cls: 'ghost' }] });
    if (!choice) return;
    await learnMoveFlow(mon, choice);
    saveGame(); render();
  },

  // on: the place in the party of the Pokémon to use it on, from its Party card. Without it the player is asked.
  async useitem(d) {
    const id = d.item, it = ITEMS[id];
    if (!(S.bag[id] > 0)) return;
    if (it.kind === 'capsule' || it.kind === 'patch') {
      const capsule = it.kind === 'capsule';
      const idx = await useTarget(id, d.on, T`Use the ${it.name} on…`,
        capsule ? T('Only Pokémon with two regular abilities can use it (not ones with their hidden ability).') : T("Only Pokémon that have a hidden ability they don't already have."));
      if (idx === null) return;
      const mon = S.party[idx];
      const before = ABILITIES[abilityOf(mon)].name;
      mon.ability = capsule ? (mon.ability === 1 ? 0 : 1) : 'H';
      S.bag[id]--;
      saveGame(); render();
      await alertModal(T('Ability changed!'), `<p>${T`${monName(mon)}'s ability changed from <b>${before}</b> to <b>${ABILITIES[abilityOf(mon)].name}</b>!`}</p>
        <p class="muted">${ABILITIES[abilityOf(mon)].desc}</p>`);
      return;
    }
    if (it.use === 'kyurem') { await useSplicers(id, d.on); return; }
    if (it.use) { // the Meteorite, the Rotom Catalog, the Gracidea and the Reveal Glass
      const { ids, forms: names } = FORM_ITEMS[it.use], forms = Object.keys(names), first = forms[0];
      const idx = await useTarget(id, d.on, T`Use ${it.name} on…`, T`Only ${ids.map((x) => POKEMON[x].name).join(T(', '))} can be chosen.`);
      if (idx === null) return;
      const mon = S.party[idx], who = mon.id, now = mon.form || first;
      const body = `<div class="forme-picks">${forms.map((k, i) => `<button class="forme" data-mi="${i}" ${k === now ? 'disabled' : ''}>${spriteImg(k === first ? who : `${who}-${k}`, { cls: 'med', shiny: mon.shiny })}<b>${T(names[k])}</b>${k === now ? `<small class="muted">${T('Now')}</small>` : ''}</button>`).join('')}</div>`;
      const form = await modal({ title: T`Which form should ${monName(mon)} take?`, body, wide: true, buttons: [...forms.map((k) => ({ value: k, inBody: true })), { label: T('Cancel'), value: null, cls: 'ghost' }] });
      if (!form) return;
      if (form === first) delete mon.form; else mon.form = form;
      mon.stats = calcStats(mon); // its HP is the same in every form
      toast(it.use === 'rotom' ? T`${monName(mon)} is now ${T(names[form])}!` : T`${monName(mon)} changed to its ${T(names[form])}!`);
      if (it.use === 'rotom') { // the move of the old appliance goes, that of the new one comes
        mon.moves = mon.moves.filter((m) => m.id !== ROTOM_MOVES[now]);
        if (ROTOM_MOVES[form]) await learnMoveFlow(mon, ROTOM_MOVES[form]);
        if (!mon.moves.length) mon.moves.push({ id: 'thundershock', pp: MOVES.thundershock.pp });
      }
      saveGame(); render();
      return;
    }
    if (it.kind === 'fossil') { await reviveFossil(id); return; }
    if (isTraining(it)) { await trainWith(id, d.on); return; }
    if (it.kind === 'maxsoup') {
      const idx = await useTarget(id, d.on, T`Use ${it.name} on…`,
        T('Only Pokémon with a Gigantamax form that can\'t Gigantamax yet can be chosen.'));
      if (idx === null) return;
      const mon = S.party[idx];
      S.bag[id]--;
      mon.gmax = true;
      saveGame(); render();
      await alertModal(it.name, `<p class="gmax-now"><img class="sprite" src="${spriteUrl(GMAX_FORMS[mon.id].form, false, mon.shiny)}" alt=""></p>
        <p>${T`${monName(mon)} can now Gigantamax! Choose GIGANTAMAX in battle.`}</p>`);
      return;
    }
    if (it.kind === 'terashard') {
      const idx = await useTarget(id, d.on, T('Change whose Tera type?'));
      if (idx === null) return;
      const mon = S.party[idx];
      const type = await modal({ title: T`${monName(mon)}'s Tera type`, wide: true,
        body: `<p>${T`Current Tera type: ${teraBadge(teraTypeOf(mon))}. Pick a new one:`}</p>`,
        buttons: [...TYPES.filter((t) => t !== teraTypeOf(mon)).map((t) => ({ label: typeName(t), value: t, cls: 'type-btn' })), { label: T('Cancel'), value: null, cls: 'ghost' }] });
      if (!type) return;
      S.bag[id]--;
      mon.teraType = type;
      toast(T`${monName(mon)}'s Tera type is now ${typeName(type)}!`);
      saveGame(); render();
      return;
    }
    if (it.kind === 'typeshard') { await denChange(it.tera, d.on); return; }
    if (it.kind === 'stone') {
      const idx = await useTarget(id, d.on, T`Use ${it.name} on…`, T('Only Pokémon that can evolve with this item can be chosen.'));
      if (idx === null) return;
      const mon = S.party[idx];
      S.bag[id]--;
      const evolved = await evolveFlow(mon, stoneEvolution(mon, id));
      if (!evolved) S.bag[id]++;
    } else {
      const idx = await useTarget(id, d.on, T`Use ${it.name} on…`);
      if (idx === null) return;
      const mon = S.party[idx];
      S.bag[id]--;
      if (it.kind === 'heal') mon.hp = Math.min(mon.stats.hp, mon.hp + it.heal);
      else if (it.kind === 'cure') { mon.status = null; mon.slp = 0; }
      else if (it.kind === 'revive') mon.hp = Math.floor(mon.stats.hp / 2);
      toast(T`Used ${it.name} on ${monName(mon)}.`);
    }
    saveGame(); render();
  },

  async teach(d) {
    const it = ITEMS[d.item], mv = MOVES[it.move];
    if (!ownsItem(d.item)) return;
    const idx = await pickPartyMember(T`Teach ${mv.name} to…`, (m) => canLearnTm(m, d.item) && !m.moves.some((x) => x.id === it.move),
      T`Only Pokémon that can learn ${mv.name} and don't already know it can be chosen.`);
    if (idx === null) return;
    await learnMoveFlow(S.party[idx], it.move);
    saveGame(); render();
  },

  martmode(d) { ui.mart = d.mode; ui.search.mart = ''; render(); },
  // One window picks how many and is the last chance to say no.
  async sell(d) {
    const id = d.item, it = ITEMS[id], price = sellPrice(id), have = S.bag[id] || 0;
    if (!price || have < 1) return;
    const counts = [1, 5, 10].filter((q) => q < have).concat(have);
    const q = await modal({ title: T`Sell ${it.name}?`, dismissable: true, body: `<p class="bridge-prize">${itemPic(id)}<b>${money(price)}</b></p><p class="muted">${T`(own ${have})`}</p>`,
      buttons: [...counts.map((n) => ({ label: `×${n} · ${money(price * n)}`, value: n, cls: 'primary' })), { label: T('Cancel'), value: null, cls: 'ghost' }] });
    if (!q || (S.bag[id] || 0) < q) return;
    S.bag[id] -= q;
    S.money += price * q;
    saveGame(); render();
    toast(T`Sold ${q} × ${it.name} for ${money(price * q)}.`);
  },
  buy(d) {
    const it = ITEMS[d.item], q = +d.q;
    if (S.money < it.price * q || (it.unique && ownsItem(d.item))) return;
    S.money -= it.price * q;
    S.bag[d.item] = (S.bag[d.item] || 0) + q;
    if (it.toggle) S[it.toggle] = true; // a switch item starts on
    saveGame(); render();
    toast(it.toggle ? T`Bought the ${it.name}. It's on; switch it off from the Bag.` : T`Bought ${q} × ${it.name}.`);
  },
};

// Vitamins, Wings, EV-lowering berries, Mints and Bottle Caps, used from the Bag or a Party card (on: the Pokémon's place).
async function trainWith(id, on) {
  const it = ITEMS[id], stat = STAT_NAMES[it.stat];
  const pick = (note, info) => useTarget(id, on, T`Use ${it.name} on…`, note, info);
  let idx;
  if (it.kind === 'vitamin' || it.kind === 'evberry') {
    const adds = it.kind === 'vitamin', left = (m) => (adds ? evRoom(m, it.stat) : evOf(m, it.stat));
    idx = await pick(adds ? T`Only Pokémon with room for more ${stat} EVs can be chosen.` : T`Only Pokémon with ${stat} EVs can be chosen.`,
      (m) => T`${stat} EVs: ${evOf(m, it.stat)}`);
    if (idx === null) return;
    const mon = S.party[idx], before = evOf(mon, it.stat);
    const max = Math.min(S.bag[id], Math.ceil(left(mon) / evStep(it)));
    const q = max === 1 ? 1 : await modal({ title: T('Use how many?'),
      body: `<p>${T`Each one changes the ${stat} EVs of ${monName(mon)} by ${(adds ? '+' : '−') + evStep(it)}. It has ${before} now.`}</p>`,
      buttons: [...[1, 5, 10].filter((n) => n < max).concat(max).map((n) => ({ label: '×' + n, value: n })), { label: T('Cancel'), value: null, cls: 'ghost' }] });
    if (!q) return;
    S.bag[id] -= q;
    addEvs(mon, it.stat, evStep(it) * (adds ? q : -q));
    updateStats(mon);
    toast(T`${monName(mon)}'s ${stat} EVs: ${before} → ${evOf(mon, it.stat)}.`);
  } else if (it.kind === 'mint') {
    idx = await pick(T('Its nature keeps its name; only the stats change.'), (m) => T`Nature: ${NATURES[m.nature].name}`);
    if (idx === null) return;
    const mon = S.party[idx];
    S.bag[id]--;
    if (it.nature === mon.nature) delete mon.mint; else mon.mint = it.nature;
    updateStats(mon);
    toast(T`${monName(mon)}'s stats now grow as if it were ${NATURES[it.nature].name}.`);
  } else {
    const low = (m) => STAT_KEYS.filter((k) => ivOf(m, k) < MAX_IV);
    idx = await pick(T`Only Pokémon at Lv ${CAP_LEVEL} or higher with an IV below 31 can be chosen.`);
    if (idx === null) return;
    const mon = S.party[idx];
    const k = it.all ? 'all' : await modal({ title: T`Which IV of ${monName(mon)}?`,
      buttons: [...low(mon).map((x) => ({ label: `${STAT_NAMES[x]} ${ivOf(mon, x)}`, value: x })), { label: T('Cancel'), value: null, cls: 'ghost' }] });
    if (!k) return;
    S.bag[id]--;
    mon.hyper = [...(mon.hyper || []), ...(it.all ? low(mon) : [k])];
    updateStats(mon);
    toast(it.all ? T`All of ${monName(mon)}'s IVs now count as 31!` : T`${monName(mon)}'s ${STAT_NAMES[k]} IV now counts as 31!`);
  }
  saveGame(); render();
}

// A rematch with a gym leader you've beaten. Their team follows your level cap (gymRematchTeam) and their AI your badges
// (rematchSmart). Once you're the Champion they also have battle items and planned moves.
function gymRematch(i) {
  const g = here().gyms[i], spec = gymRematchTeam(i, S.badges, S.champion, S.starter, S.region);
  const gimmick = g.gimmick && { ...g.gimmick, slot: spec.length - 1 };
  const enemy = bossTeam(spec, gimmick, i >= 4 || S.champion, S.badges);
  if (S.champion) gearTeam(enemy, bossEvs(8));
  startBattle({
    kind: 'trainer', enemy, double: g.double, bg: stageKey(`gym${i}`, S.region), noLoss: true,
    trainer: { title: T`Leader ${personName(g.leader)}`, sprite: trainerSpriteUrl(g.leader), reward: Math.max(...spec.map((x) => x[1])) * 100,
      intro: T`Leader ${personName(g.leader)} wants a rematch!`, gimmick, smart: rematchSmart(S.badges, S.champion), item: trainerHealItem('gym', S.badges) },
    onEnd(result) {
      if (result === 'win') { S.gyms = { ...S.gyms, [i]: gymWins(i) + 1 }; saveGame(); }
      return false;
    },
  });
}

// A boss team: the gimmick Pokémon holds its Mega Stone or Z-Crystal, or can Gigantamax.
function bossTeam(team, gimmick, strong, badges, evs) {
  const mons = buildTeam(team, strong, true, badges, evs, here().gen);
  if (gimmick && gimmick.item) mons[gimmick.slot].item = gimmick.item;
  if (gimmick && gimmick.type === 'z') ensureZAttack(mons[gimmick.slot], gimmick.item);
  if (gimmick && gimmick.gmax) mons[gimmick.slot].gmax = true;
  return mons;
}

const GIMMICK_HELP = {
  mega: 'Give a Mega Stone to the Pokémon it belongs to, then choose MEGA EVOLVE before picking a move.',
  z: 'Give a Z-Crystal to a Pokémon with a move of that type, then choose Z-MOVE before picking the move.',
  dmax: 'Choose DYNAMAX before picking a move. Your Pokémon grows huge for three turns and uses Max Moves. Some Pokémon can Gigantamax after having Max Soup.',
  tera: "Choose TERASTALLIZE before picking a move. Your Pokémon turns into its Tera type. Tera Shards change it: one from the Mart, or 5 of a type from the Tera Den in Explore.",
};

// The League: Elite Four in order, then the Champion. Once you're the Champion they are like the gym leaders in a rematch:
// six at Lv 90 (leagueRematchTeam) with battle items and planned moves, and the smarter AI.
function leagueBattle(stage) {
  const { four, champion } = here(), isChamp = stage === four.length, foe = isChamp ? champion : four[stage];
  const team = S.champion ? leagueRematchTeam(stage, S.starter, S.region) : isChamp ? champion.team(S.starter) : foe.team;
  const gimmick = S.champion ? { ...foe.gimmick, slot: team.length - 1 } : foe.gimmick, enemy = bossTeam(team, gimmick, S.champion, 8);
  if (S.champion) gearTeam(enemy, bossEvs(8));
  const maxLv = Math.max(...team.map((x) => x[1]));
  startBattle({
    kind: 'trainer', enemy, bg: stageKey(isChamp ? 'league' : `league${stage}`, S.region), noLoss: S.champion,
    trainer: {
      gimmick, smart: S.champion,
      item: trainerHealItem('league'),
      title: isChamp ? T`Champion ${personName(foe.leader)}` : T`Elite Four ${personName(foe.leader)}`,
      sprite: trainerSpriteUrl(foe.sprite || foe.leader),
      reward: maxLv * (isChamp ? 200 : 120),
      intro: isChamp ? here().championIntro : T`Elite Four ${personName(foe.leader)} wants to battle!`,
    },
    async onEnd(result) {
      if (result !== 'win') return false;
      if (!isChamp) {
        S.party.forEach(healMon);
        const items = rewardItems(foe.rewards, S.starter).filter((id) => !ownsItem(id));
        items.forEach(giveItem);
        saveGame();
        ui.screen = 'hub'; render();
        const next = stage + 1 === four.length ? T('the Champion') : T`Elite Four ${personName(four[stage + 1].leader)}`;
        await modal({ title: T`${personName(foe.leader)} defeated!`, body: `${items.length ? `<p>${T`${personName(foe.leader)} gave you:`}</p><ul class="reward-list">${rewardHtml(items)}</ul>` : ''}
          <p>${T('Your team rests and is fully healed.')}</p><p>${T`Next up: <b>${next}</b>.`}</p>`,
          buttons: [{ label: T('Continue'), value: true, cls: 'primary' }] });
        leagueBattle(stage + 1);
        return true;
      }
      const first = !S.champion, journey = !!S.away, team = [...S.party];
      S.champion = true;
      if (first) S.bag.masterball = (S.bag.masterball || 0) + 1;
      endJourney();
      const next = first && nextRegion();
      saveGame();
      ui.screen = 'hub'; render();
      await alertModal(T('Hall of Fame!'), `<p>${T('You are the new Pokémon League Champion!')}</p>
        <div class="hof">${team.map((m) => `<div>${spriteImg(lookOf(m), { cls: 'med', shiny: m.shiny })}<small>${shinyStar(m)}${T`${monName(m)} Lv${m.level}`}</small></div>`).join('')}</div>
        ${first ? `<p>${here().afterwards}</p>` : ''}
        ${journey ? `<p>${T('Everything from before your journey is back: your Pokémon are in the PC, and your items and money in the Bag. You can now travel between your regions with the tabs at the top of Explore.')}</p>` : ''}
        ${next ? `<p>${T`A new region is open to you: <b>${REGIONS[next].name}</b>. You can start your journey there with its tab at the top of Explore.`}</p>` : ''}`);
      return true;
    },
  });
}

// The trainers of a legendary (LEGENDS), from number i on, healed after each one. Then the legendary itself.
function legendBattle(l, i) {
  const foes = legendFoes(l, S.starter), foe = foes[i], title = legendTitle(l, foe), last = i === foes.length - 1, own = last && lastTrainer(l);
  const caught = S.dex.caught[l.id];
  startBattle({
    kind: 'trainer', enemy: bossTeam(foe.team, foe.gimmick, true, 8, foe.evs), bg: l.loc, run: !last,
    trainer: { title, sprite: trainerSpriteUrl(foe.sprite), reward: Math.max(...foe.team.map((x) => x[1])) * (own ? 200 : 120),
      gimmick: foe.gimmick, item: trainerHealItem('league'), smart: true,
      intro: own ? own.intro : undefined },
    async onEnd(result) {
      if (result !== 'win') return false;
      if (last && !caught) S.beaten[l.key] = 1; // saved now, so leaving the game here also means only the last trainer again
      if (!last || !caught) { S.party.forEach(healMon); saveGame(); }
      ui.screen = 'hub'; render();
      if (last) {
        await alertModal(T`${title} defeated!`, caught ? `<p>${own ? own.beaten : T('You beat all three Ace Trainers!')}</p>`
          : `<p>${T('Your team rests and is fully healed.')}</p><p>${T('Something is coming… Get ready to catch it!')}</p>`);
        if (!caught) legendEncounter(l);
      } else {
        await modal({ title: T`${title} defeated!`, body: `<p>${T('Your team rests and is fully healed.')}</p><p>${T`Next up: <b>${legendTitle(l, foes[i + 1])}</b>.`}</p>`,
          buttons: [{ label: T('Continue'), value: true, cls: 'primary' }] });
        legendBattle(l, i + 1);
      }
      return true;
    },
  });
}
// One chance to catch it. If it gets away or faints, the last trainer has to be beaten again.
function legendEncounter(l) {
  startBattle({
    kind: 'wild', enemy: [legendMon(l)], bg: l.loc,
    async onEnd(result) {
      if (result === 'caught') {
        if (l.along) return legendAlong(l);
        const gifts = [l.gift || []].flat().filter((k) => !ownsItem(k));
        if (!gifts.length) return false;
        for (const k of gifts) S.bag[k] = 1;
        saveGame();
        ui.screen = 'hub'; render();
        await alertModal(T('You found something!'), `<p>${T`${POKEMON[l.id].name} left this behind:`}</p><ul class="reward-list">${rewardHtml(gifts)}</ul>`);
        return true;
      }
      const foes = legendFoes(l, S.starter);
      ui.screen = 'hub'; render();
      await alertModal(T`${POKEMON[l.id].name} got away!`, `<p>${T`Beat ${legendTitle(l, foes[foes.length - 1])} again for another chance.`}</p>`);
      return true;
    },
  });
}

// Another Pokémon comes with the one you caught: Phione with Manaphy.
async function legendAlong(l) {
  const mon = createPokemon(l.along, l.level, { strong: true }), name = POKEMON[l.along].name, room = S.party.length < 6;
  mon.ball = 'pokeball';
  markCaught(mon.id, mon.shiny);
  if (room) S.party.push(mon); else S.pc.push(mon);
  saveGame();
  ui.screen = 'hub'; render();
  await alertModal(T`${name} came along!`, `<p class="gmax-now">${spriteImg(mon.id, { cls: 'big', shiny: mon.shiny })}</p><p>${T`${name} followed ${POKEMON[l.id].name} to you.`}</p>
    <p>${room ? T`${monName(mon)} joined your party!` : T`Your party is full, so ${monName(mon)} was sent to the PC.`}</p>`);
  return true;
}

// Searching and filtering only redraw the list, so the search box keeps the cursor.
document.addEventListener('input', (e) => {
  const { search, pick } = e.target.dataset;
  if (search) ui.search[search] = e.target.value;
  else if (pick) ui[pick] = e.target.value;
  else return;
  if (search === 'mart') $id('mart-body').innerHTML = martBody();
  else if (search === 'bag') $id('bag-body').innerHTML = bagBody();
  else if (search === 'battle') $id('battle-bag').innerHTML = battleBag();
  else if (search === 'give' || search === 'use') {
    const list = $id(search + '-body'), win = list.closest('.modal-body');
    if (!win.style.height) win.style.height = win.offsetHeight + 'px'; // the window doesn't jump while you type
    list.innerHTML = search === 'give' ? giveBody() : useBody();
  }
  else { const { slot, empty } = pcParts(); $id('pc-body').innerHTML = pcBox(slot, empty); }
});
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled || ui.screen === 'battle') return;
  const fn = ACT[el.dataset.act];
  if (fn) fn(el.dataset, el);
});

applyLang();
startAccount();
render();
