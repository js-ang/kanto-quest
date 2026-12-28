// Title, starter selection, and the hub (explore, gyms, party, bag, PC, Pokédex, mart).

function render() {
  const app = document.getElementById('app');
  if (ui.screen === 'title') app.innerHTML = titleScreen();
  else if (ui.screen === 'starter') app.innerHTML = starterScreen();
  else if (ui.screen === 'hub') app.innerHTML = hubScreen();
}

// ---------- Title & starter ----------
function titleScreen() {
  const can = hasSave();
  return `<div class="title-screen">
    <div class="title-sprites">${[25, 6, 9, 3].map((id) => spriteImg(id, { cls: 'big' })).join('')}</div>
    <h1 class="logo">Kanto Quest</h1>
    <p class="tagline">Catch all 151. Earn 8 badges. Become Champion.</p>
    <div class="title-buttons">
      ${can ? `<button class="btn primary big" data-act="continue">Continue</button>` : ''}
      <button class="btn ${can ? '' : 'primary'} big" data-act="newgame">New Game</button>
    </div>
  </div>`;
}

const STARTER_BLURB = {
  1: 'A strange seed was planted on its back at birth. Steady and sturdy.',
  4: 'The flame on its tail shows its life force. Fast and fierce.',
  7: 'It shelters in its shell, then strikes back with water. Tough and reliable.',
};
function starterScreen() {
  return `<div class="starter-screen">
    <h1 class="logo small">Choose your partner</h1>
    <p class="tagline">Professor Oak holds out three Poké Balls…</p>
    <div class="starter-cards">${[1, 4, 7].map((id) => {
      const p = POKEMON[id];
      return `<button class="starter-card" data-act="pickstarter" data-id="${id}" style="--c:${TYPE_COLORS[p.types[0]]}">
        ${spriteImg(id, { cls: 'big' })}<h3>${p.name}</h3><div>${typeBadges(p.types)}</div><p>${STARTER_BLURB[id]}</p></button>`;
    }).join('')}</div>
  </div>`;
}

// ---------- Hub ----------
const TABS = [['explore', 'Explore'], ['gyms', 'Gyms'], ['party', 'Party'], ['bag', 'Bag'], ['pc', 'PC'], ['dex', 'Pokédex'], ['mart', 'Poké Mart']];

function hubScreen() {
  const badgeIcons = GYMS.map((g, i) => `<span class="badge ${i < S.badges ? 'earned' : ''}" style="--c:${TYPE_COLORS[g.type]}" title="${g.badge}${i < S.badges ? '' : ' (not earned)'}"></span>`).join('');
  const caughtN = Object.keys(S.dex.caught).length;
  const body = { explore: exploreTab, gyms: gymsTab, party: partyTab, bag: bagTab, pc: pcTab, dex: dexTab, mart: martTab }[ui.tab]();
  return `<div class="hub">
    <header class="topbar">
      <div class="brand">Kanto Quest${S.champion ? ' <span class="champ">★ Champion</span>' : ''}</div>
      <div class="top-stats">
        <span class="stat-pill">${money(S.money)}</span>
        <span class="stat-pill">Pokédex ${caughtN}/151</span>
        <span class="badges">${badgeIcons}</span>
        ${currentCap() < 100 ? `<span class="stat-pill" title="Your Pokémon can't level past this until you earn the next badge.">Level cap ${currentCap()}</span>` : ''}
      </div>
      <div class="top-actions">
        <button class="btn ${S.fastXp ? 'primary' : 'ghost'} fastxp" data-act="fastxp" title="Doubles all Exp. Points while it's on.">Fast XP: ${S.fastXp ? 'On' : 'Off'}</button>
        <button class="btn heal" data-act="heal">Pokémon Center</button>
        <button class="btn ghost" data-act="save">Save</button>
      </div>
    </header>
    <nav class="tabs">${TABS.map(([k, label]) => `<button class="tab ${ui.tab === k ? 'active' : ''}" data-act="tab" data-tab="${k}">${label}${k === 'party' ? ` <small>${S.party.length}/6</small>` : ''}</button>`).join('')}</nav>
    <main class="tab-body">${body}</main>
    <div class="party-strip">${S.party.map((m) => `<div class="strip-mon ${m.hp <= 0 ? 'fainted' : ''}" title="${esc(monName(m))} Lv${m.level}">
      ${spriteImg(m.id, { cls: 'mini' })}<div class="strip-info"><small>Lv${m.level}</small>${hpBar(m.hp, m.stats.hp)}</div></div>`).join('')}</div>
  </div>`;
}

// ----- Explore
function exploreTab() {
  const training = ui.loc === 'training';
  const loc = LOCATIONS.find((l) => l.id === ui.loc) || LOCATIONS[0];
  const list = `<button class="loc ${training ? 'active' : ''}" data-act="loc" data-id="training">
      <b>Training Grounds</b><small>2× Exp. Points</small></button>` + LOCATIONS.map((l) => {
    const open = locUnlocked(l);
    const req = l.champion ? 'Champion only' : `${l.badges} badge${l.badges === 1 ? '' : 's'}`;
    return `<button class="loc ${!training && l.id === loc.id ? 'active' : ''} ${open ? '' : 'locked'}" data-act="loc" data-id="${l.id}">
      <b>${open ? '' : '🔒 '}${l.name}</b><small>${open ? `Lv ${l.levels[0]}–${l.levels[1]}` : `Needs ${req}`}</small></button>`;
  }).join('');
  return `<div class="explore">
    <aside class="loclist">${list}</aside>
    <section class="locdetail">${training ? trainingDetail() : locationDetail(loc)}</section>
  </div>`;
}

function locationDetail(loc) {
  if (!locUnlocked(loc)) {
    return `<h2>${loc.name}</h2><p class="muted">${loc.desc}</p>
      <div class="locked-box">🔒 ${loc.champion ? 'Become the Pokémon League Champion to enter.' : `Earn ${loc.badges} gym badge${loc.badges === 1 ? '' : 's'} to travel here.`}</div>`;
  }
  const pool = locationPool(loc);
  const legends = [loc.legendary, loc.legendary2].filter(Boolean);
  const caughtN = pool.filter((p) => S.dex.caught[p.id]).length;
  const speciesHtml = pool.length > 60
    ? `<p class="muted">Every non-legendary Pokémon in Kanto can appear here.</p>`
    : `<div class="species-row">${pool.map((p) => speciesIcon(p.id)).join('')}${legends.map((l) => speciesIcon(l.id, true)).join('')}</div>`;
  const trainers = locationTrainers(loc);
  return `<div class="loc-head"><div><h2>${loc.name}</h2><p class="muted">${loc.desc}</p></div>
      <span class="stat-pill">Lv ${loc.levels[0]}–${loc.levels[1]}</span></div>
    <button class="btn primary big grass-btn" data-act="explore">🌿 Walk through the tall grass</button>
    <h3>Pokémon here <small class="muted">${caughtN}/${pool.length} caught</small></h3>
    ${speciesHtml}
    ${legends.length ? `<p class="legend-hint">✦ Rumors say a legendary Pokémon hides here…${legends.every((l) => S.dex.caught[l.id]) ? ' (caught!)' : ''}</p>` : ''}
    <h3>Trainers</h3>
    <div class="trainer-list">${trainers.map((t) => {
      const beat = S.beaten[t.key];
      return `<div class="trainer-card ${beat ? 'beaten' : ''}">
        <div><b>${t.cls} ${t.name}</b><small>${t.team.length} Pokémon · Lv ${Math.min(...t.team.map((x) => x[1]))}–${Math.max(...t.team.map((x) => x[1]))}</small></div>
        <button class="btn ${beat ? 'ghost' : 'primary'}" data-act="trainer" data-key="${t.key}">${beat ? 'Rematch' : 'Battle'}</button></div>`;
    }).join('')}</div>
    ${challengesHtml(loc)}`;
}

// Training Grounds: a coach you can battle any time, with Pokémon from the areas you've unlocked
// at your team's average level. Wins give 2× Exp. Points and no prize money.
const TRAINING_COACH = { cls: 'Cool Trainer', name: 'Coach Rowan' };
const teamAverage = () => S.party.reduce((s, m) => s + m.level, 0) / S.party.length;
function trainingDetail() {
  const size = Math.min(6, 1 + Math.floor((S.badges + 1) / 3));
  return `<div class="loc-head"><div><h2>Training Grounds</h2>
      <p class="muted">${TRAINING_COACH.name} trains with Pokémon from every area you've opened, at your team's level. Battle as often as you like: every win is worth double Exp. Points, but there's no prize money.</p></div>
      <span class="stat-pill">Lv ${Math.round(teamAverage())}</span></div>
    <div class="trainer-list"><div class="trainer-card">
      <div><b>${TRAINING_COACH.name}</b><small>${size} Pokémon · Lv ${Math.max(2, Math.round(teamAverage()))}</small></div>
      <button class="btn primary" data-act="training">Battle</button></div></div>`;
}

// Special challenges: one-time battles for a Mega Stone or Z-Crystal.
function challengesHtml(loc) {
  const list = CHALLENGES.filter((c) => c.loc === loc.id);
  if (!list.length) return '';
  return `<h3>✦ Challenges</h3>
    <p class="muted">Tough trainers who each hold a rare item. Beat them once to win it.</p>
    <div class="trainer-list">${list.map((c) => {
      const done = S.beaten[c.key], ready = ownsItem(c.needs);
      const lv = c.team.map((x) => x[1]);
      return `<div class="trainer-card challenge ${done ? 'beaten' : ''}">
        <div><b>${c.cls} ${c.name}</b><small>${c.team.length} Pokémon · Lv ${Math.min(...lv)}–${Math.max(...lv)}</small>
          <small class="reward">Holds: <b>${ITEMS[c.reward].name}</b></small></div>
        ${done ? '<span class="earned-tag">Won ✓</span>'
          : ready ? `<button class="btn primary" data-act="challenge" data-key="${c.key}">Challenge</button>`
          : `<span class="muted">🔒 Needs the ${ITEMS[c.needs].name}</span>`}</div>`;
    }).join('')}</div>`;
}

function speciesIcon(id, legendary = false) {
  const caught = S.dex.caught[id], seen = S.dex.seen[id];
  const p = POKEMON[id];
  const label = seen ? `${p.name} · ${rarityOf(p)}${caught ? ' · caught' : ''}` : 'Unknown Pokémon';
  return `<button class="species ${caught ? 'caught' : seen ? 'seen' : 'unseen'} ${legendary ? 'legend' : ''}" data-act="dexinfo" data-id="${id}" title="${esc(label)}">
    ${seen ? spriteImg(id, { cls: 'mini', silhouette: !caught }) : '<span class="q">?</span>'}</button>`;
}

// ----- Gyms
function gymsTab() {
  const gyms = GYMS.map((g, i) => {
    const earned = i < S.badges, open = i === S.badges;
    const maxLv = Math.max(...g.team.map((x) => x[1]));
    return `<div class="gym-card ${earned ? 'earned' : ''} ${open ? 'open' : ''}" style="--c:${TYPE_COLORS[g.type]}">
      <div class="gym-badge"></div>
      <div class="gym-info"><small>${g.city} Gym</small><h3>${g.leader}</h3><div>${typeBadge(g.type)} <small>${g.team.length} Pokémon · up to Lv${maxLv}</small></div></div>
      ${earned ? `<span class="earned-tag">${g.badge} ✓</span>`
        : open ? `<button class="btn primary" data-act="gym" data-idx="${i}">Challenge</button>`
        : `<span class="muted">🔒 Needs ${i} badge${i === 1 ? '' : 's'}</span>`}
    </div>`;
  }).join('');
  const leagueOpen = S.badges >= 8;
  return `<div class="gyms">${gyms}</div>
    <div class="league-card ${leagueOpen ? 'open' : ''}">
      <div><h3>Pokémon League</h3><p class="muted">Face the Elite Four — ${ELITE_FOUR.map((e) => e.leader).join(', ')} — and then the Champion, back to back. Your team is healed between battles, but losing any battle sends you back to the start.</p></div>
      ${leagueOpen ? `<button class="btn primary big" data-act="league">${S.champion ? 'Defend your title' : 'Enter the League'}</button>` : `<span class="muted">🔒 Needs all 8 badges</span>`}
    </div>`;
}

// ----- Party
function partyTab() {
  return `<p class="muted">The first healthy Pokémon leads in battle. Use "Moves" to relearn moves from a Pokémon's level-up list.</p>
  <div class="party-grid">${S.party.map((m, i) => monCard(m, i)).join('')}</div>`;
}

function monCard(m, i) {
  const p = POKEMON[m.id];
  const next = m.level >= 100 ? '—' : `${xpForLevel(m.level + 1) - m.xp} to next level`;
  return `<div class="moncard ${m.hp <= 0 ? 'fainted' : ''}">
    <div class="mc-head">${spriteImg(m.id, { cls: 'med' })}
      <div class="mc-id"><h3>${p.name} ${genderSign(m)} <span class="lv">Lv${m.level}</span></h3>
        <div>${typeBadges(p.types)} ${statusChip(m.status)}${m.hp <= 0 ? '<span class="status st-fnt">FNT</span>' : ''}</div>
        <div class="hprow">${hpBar(m.hp, m.stats.hp)}<small>${m.hp}/${m.stats.hp}</small></div>
        <div class="bar xp"><div class="fill" style="width:${(xpFrac(m) * 100).toFixed(1)}%"></div></div><small class="muted">${next}</small>
      </div></div>
    ${abilityLine(m)}
    <div class="mc-stats">${STAT_KEYS.slice(1).map((k) => `<span><small>${STAT_NAMES[k]}</small><b>${m.stats[k]}</b></span>`).join('')}</div>
    <div class="movegrid">${m.moves.map(moveChip).join('')}</div>
    <div class="mc-extra"><span>Holds: ${m.item ? `<b>${ITEMS[m.item].name}</b> <button class="btn small ghost" data-act="take" data-idx="${i}">Take</button>` : '<span class="muted">nothing</span>'}</span>
      ${S.bag.teraorb ? `<span>Tera type: ${teraBadge(teraTypeOf(m))}</span>` : ''}</div>
    <div class="mc-actions">
      ${i > 0 ? `<button class="btn small" data-act="lead" data-idx="${i}">Make lead</button>` : '<span class="lead-tag">Lead</span>'}
      <button class="btn small ghost" data-act="relearn" data-idx="${i}">Moves</button>
      ${S.party.length > 1 ? `<button class="btn small ghost" data-act="deposit" data-idx="${i}">To PC</button>` : ''}
    </div>
  </div>`;
}

// ----- Bag
function bagTab() {
  const keys = Object.keys(S.bag).filter((k) => S.bag[k] > 0);
  if (!keys.length) return '<p class="muted">Your bag is empty. Visit the Poké Mart!</p>';
  const row = (k, action) => `<div class="bag-row"><div><b>${ITEMS[k].name}</b>${ITEMS[k].unique || ITEMS[k].kind === 'key' ? '' : ` <span class="muted">×${S.bag[k]}</span>`}<br><small class="muted">${ITEMS[k].desc}</small></div>${action}</div>`;
  const items = keys.filter((k) => !['key', 'mega', 'zcrystal', 'berry', 'hold', 'tm'].includes(ITEMS[k].kind));
  const tms = keys.filter((k) => ITEMS[k].kind === 'tm').sort();
  const held = keys.filter(isHoldable);
  const key = keys.filter((k) => ITEMS[k].kind === 'key');
  const section = (title, list, note, fn) => (list.length ? `<h3>${title}</h3>${note ? `<p class="muted">${note}</p>` : ''}<div class="bag-list">${list.map(fn).join('')}</div>` : '');
  return section('Items', items, '', (k) => row(k, ITEMS[k].kind !== 'ball' ? `<button class="btn small" data-act="useitem" data-item="${k}">Use</button>` : '<small class="muted">Use in battle</small>'))
    + section('Held items', held, 'Give one to a Pokémon to hold. A Pokémon can hold one item. Berries are eaten in battle when needed.', (k) => row(k, `<button class="btn small" data-act="give" data-item="${k}">Give</button>`))
    + section('TMs', tms, 'Teach a move to a Pokémon that can learn it. TMs are never used up.', (k) => row(k, `<button class="btn small" data-act="teach" data-item="${k}">Teach</button>`))
    + section('Key items', key, 'Only one gimmick can be used per battle.', (k) => row(k, ITEMS[k].toggle
      ? `<button class="btn small ${S[ITEMS[k].toggle] ? 'primary' : 'ghost'}" data-act="toggle" data-item="${k}">${S[ITEMS[k].toggle] ? 'On' : 'Off'}</button>`
      : '<small class="muted">Use in battle</small>'));
}

// ----- PC
function pcTab() {
  if (!S.pc.length) return '<p class="muted">Your PC box is empty. Pokémon you catch with a full party are sent here.</p>';
  return `<p class="muted">${S.pc.length} Pokémon in storage. Your party holds up to 6.</p>
  <div class="pc-grid">${S.pc.map((m, i) => `<div class="pc-mon">${spriteImg(m.id, { cls: 'med' })}
    <b>${monName(m)}</b><small>Lv${m.level}</small>
    <button class="btn small" data-act="withdraw" data-idx="${i}" ${S.party.length >= 6 ? 'disabled title="Party is full"' : ''}>Withdraw</button></div>`).join('')}</div>`;
}

// ----- Pokédex
function dexTab() {
  const seenN = Object.keys(S.dex.seen).length, caughtN = Object.keys(S.dex.caught).length;
  const cells = POKEMON.slice(1).map((p) => {
    const caught = S.dex.caught[p.id], seen = S.dex.seen[p.id];
    return `<button class="dex-cell ${caught ? 'caught' : seen ? 'seen' : 'unseen'}" data-act="dexinfo" data-id="${p.id}">
      <small>#${String(p.id).padStart(3, '0')}</small>
      ${seen ? spriteImg(p.id, { cls: 'mini', silhouette: !caught }) : '<span class="q">?</span>'}
      <span class="dex-name">${seen ? p.name : '???'}</span></button>`;
  }).join('');
  return `<p class="muted">Seen ${seenN} · Caught ${caughtN} of 151</p><div class="dex-grid">${cells}</div>`;
}

// A Pokédex page. Seen Pokémon show their stats; caught ones also get tabs for their moves,
// where to find them and their evolution line.
function dexInfo(id) {
  const p = POKEMON[id];
  if (!S.dex.seen[id]) { alertModal('???', '<p>You haven\'t seen this Pokémon yet.</p>'); return; }
  const caught = !!S.dex.caught[id];
  const maxStat = 160;
  const stats = STAT_KEYS.map((k) => `<div class="statbar"><small>${STAT_NAMES[k]}</small><div class="bar"><div class="fill" style="width:${Math.min(100, (p.base[k] / maxStat) * 100)}%"></div></div><b>${p.base[k]}</b></div>`).join('');
  const info = `<div class="dex-info"><div class="dex-art">${spriteImg(id, { cls: 'big', silhouette: !caught })}</div>
      <div><div>${typeBadges(p.types)}</div>
      <p><b>Rarity:</b> ${rarityOf(p)} · <b>Catch rate:</b> ${p.catchRate} · <b>Base total:</b> ${p.bst}</p></div></div>
    <div class="statbars">${stats}</div>`;
  const title = `#${String(id).padStart(3, '0')} ${p.name}`;
  if (!caught) {
    alertModal(title, `${info}<p class="muted dex-hint">Catch ${p.name} to see its moves, where it lives and its evolution line.</p>`);
    return;
  }
  const tabs = [['info', 'Info', info], ['moves', 'Moves', dexMoves(id)], ['habitat', 'Habitat', dexHabitat(id)], ['evo', 'Evolution', dexEvolution(id)]];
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

// A row of the Pokédex move tables.
function dexMoveRow(first, id, extra = '') {
  const mv = MOVES[id];
  const pow = mv.cat === 'X' ? '—' : mv.fixed ? 'Lv' : mv.pow || 'Varies';
  return `<tr><td>${first}</td><td><b>${mv.name}</b>${extra}</td><td>${typeBadge(mv.type)}</td><td>${CAT_NAME[mv.cat]}</td><td>${pow}</td><td>${mv.acc ? mv.acc : '—'}</td></tr>`;
}
const DEX_MOVE_HEAD = '<tr><th></th><th>Move</th><th>Type</th><th>Category</th><th>Power</th><th>Acc.</th></tr>';

// Moves tab: the level-up list (evolution moves marked "Evo"), then every TM it can learn.
function dexMoves(id) {
  const levelUp = learnsetOf(id).map(([lv, m]) => dexMoveRow(lv === 0 ? 'Evo' : `Lv ${lv}`, m)).join('');
  const tms = TM_LIST.filter(([n]) => tmNumbersOf(id).has(n))
    .map(([n, m]) => dexMoveRow(`TM${String(n).padStart(3, '0')}`, m, ownsItem(tmId(n)) ? ' <span class="earned-tag">Owned</span>' : '')).join('');
  const evoNote = evolutionMoves(id).length ? `<p class="muted">"Evo" moves are learned when it evolves into ${POKEMON[id].name}.</p>` : '';
  return `<h3>By level-up</h3>${evoNote}
    <div class="dex-table-wrap"><table class="dex-moves">${DEX_MOVE_HEAD}${levelUp}</table></div>
    <h3>By TM</h3>${tms ? `<div class="dex-table-wrap"><table class="dex-moves">${DEX_MOVE_HEAD}${tms}</table></div>` : '<p class="muted">It can\'t learn any TMs.</p>'}`;
}

// Habitat tab: each place it appears, with its normal encounter chance (no lead-ability effects) and levels.
function dexHabitat(id) {
  const p = POKEMON[id];
  const caughtIds = caughtSet();
  const rows = [];
  for (const loc of LOCATIONS) {
    const lock = locUnlocked(loc) ? '' : ` <small class="muted">🔒 ${loc.champion ? 'Beat the League' : `${loc.badges} badge${loc.badges === 1 ? '' : 's'}`}</small>`;
    const legs = ['legendary', 'legendary2'].map((k) => loc[k]).filter(Boolean);
    const leg = legs.find((l) => l.id === id);
    if (leg) { rows.push([loc.name + lock, `${legendaryChance(loc).toFixed(1)}%`, `Lv ${leg.level}`, 'Only one exists: it won\'t appear again once caught.']); continue; }
    const pool = locationPool(loc);
    if (!pool.includes(p)) continue;
    // Uncaught legendaries and the lucky swarm roll first, then the regular pool.
    const legShare = legs.filter((l) => !caughtIds.has(l.id)).reduce((s) => s + legendaryChance(loc) / 100, 0);
    const total = pool.reduce((s, x) => s + encounterWeight(x), 0);
    const pct = (1 - legShare) * (1 - SWARM_PCT / 100) * (encounterWeight(p) / total) * 100;
    const lo = Math.min(100, fitLevel(p, loc.levels[0])), hi = Math.min(100, fitLevel(p, loc.levels[1]));
    rows.push([loc.name + lock, pct < 0.1 ? '<0.1%' : `${pct.toFixed(1)}%`, lo === hi ? `Lv ${lo}` : `Lv ${lo}–${hi}`, '']);
  }
  const swarm = id === SWARM_ID ? `<p><b>Lucky swarm:</b> a ${SWARM_PCT}% chance in every area of a lucky ${p.name} worth triple Exp. Points, at that area's levels.</p>` : '';
  const table = rows.length ? `<div class="dex-table-wrap"><table class="dex-moves dex-habitat"><tr><th>Place</th><th>Chance</th><th>Levels</th></tr>
    ${rows.map(([name, pct, lv, note]) => `<tr><td>${name}${note ? `<br><small class="muted">${note}</small>` : ''}</td><td>${pct}</td><td>${lv}</td></tr>`).join('')}</table></div>` : '';
  return `<p class="muted">How often the wild Pokémon you meet in each place is this one, without help from your lead Pokémon's ability.</p>
    ${table}${swarm}${!rows.length && !swarm ? `<p>${p.name} doesn't live in the wild.</p>` : ''}`;
}

// Evolution tab: the whole family as a tree, with how each step happens. Unseen members show as "???".
function dexEvolution(id) {
  let root = POKEMON[id];
  while (root.preEvo) root = POKEMON[root.preEvo.id];
  const node = (sp) => {
    const seen = S.dex.seen[sp.id], caught = S.dex.caught[sp.id];
    const card = `<button class="evo-mon ${sp.id === id ? 'current' : ''}" ${seen && sp.id !== id ? `data-act="dexjump" data-id="${sp.id}"` : 'disabled'}>
      ${spriteImg(sp.id, { cls: 'med', silhouette: !caught })}<span>${seen ? sp.name : '???'}</span></button>`;
    if (!sp.evolutions.length) return card;
    const branches = sp.evolutions.map((e) => `<div class="evo-branch"><div class="evo-step"><span>→</span><small>${e.level ? `Lv ${e.level}` : e.item}</small></div>${node(POKEMON[e.to])}</div>`).join('');
    return `<div class="evo-node">${card}<div class="evo-branches">${branches}</div></div>`;
  };
  if (!root.evolutions.length) return `<p>${POKEMON[id].name} doesn't evolve.</p><div class="evo-tree">${node(root)}</div>`;
  return `<p class="muted">Tap a Pokémon you've seen to open its page.</p><div class="evo-tree">${node(root)}</div>`;
}

// ----- Mart
function martTab() {
  const all = shopOrder(S.starter);
  const berries = all.filter((k) => ITEMS[k].kind === 'berry');
  const tms = all.filter((k) => ITEMS[k].kind === 'tm');
  const tier = (price) => tms.filter((k) => ITEMS[k].price === price);
  return `<p class="muted">You have ${money(S.money)}. More items unlock as you earn badges.</p>
  ${martList(all.filter((k) => ITEMS[k].kind !== 'berry' && ITEMS[k].kind !== 'tm'))}
  <h3>Berries</h3><p class="muted">Give a berry to a Pokémon to hold; it eats the berry in battle when it's needed.</p>
  ${martList(berries)}
  <h3>TMs</h3><p class="muted">A TM teaches its move to any Pokémon that can learn it, as many times as you like. Stronger moves cost more and need more badges. Each Gym Leader also gives a TM that the Mart doesn't sell.</p>
  <h4>${money(3000)} · status moves and power up to 70</h4>${martList(tier(3000))}
  <h4>${money(6000)} · power 75 to 95, or power that varies (3 badges)</h4>${martList(tier(6000))}
  <h4>${money(12000)} · power 100 and up (6 badges)</h4>${martList(tier(12000))}`;
}
function martList(list) {
  return `<div class="bag-list">${list.map((k) => {
    const it = ITEMS[k];
    const locked = (it.badges || 0) > S.badges;
    if (it.unique) {
      const own = ownsItem(k);
      return `<div class="bag-row ${locked ? 'locked' : ''}"><div><b>${it.name}</b> <span class="muted">${money(it.price)}</span><br>
        <small class="muted">${locked ? `🔒 Needs ${it.badges} badges` : it.desc}</small></div>
        ${locked ? '' : own ? '<span class="earned-tag">Owned ✓</span>' : `<div class="buy"><button class="btn small" data-act="buy" data-item="${k}" data-q="1" ${S.money < it.price ? 'disabled' : ''}>Buy</button></div>`}</div>`;
    }
    return `<div class="bag-row ${locked ? 'locked' : ''}"><div><b>${it.name}</b> <span class="muted">${money(it.price)}</span> <small class="muted">(own ${S.bag[k] || 0})</small><br>
      <small class="muted">${locked ? `🔒 Needs ${it.badges} badge${it.badges === 1 ? '' : 's'}` : it.desc}</small></div>
      ${locked ? '' : `<div class="buy">${[1, 5, 10].map((q) => `<button class="btn small" data-act="buy" data-item="${k}" data-q="${q}" ${S.money < it.price * q ? 'disabled' : ''}>×${q}</button>`).join('')}</div>`}</div>`;
  }).join('')}</div>`;
}

// ---------- Actions ----------
const ACT = {
  continue() { S = loadGame(); if (!S) { toast('Could not load the save.'); return; } ui.screen = 'hub'; render(); },
  async newgame() {
    if (hasSave() && !(await confirmModal('Start over?', '<p>This will erase your current save.</p>', 'Erase and start', 'Cancel'))) return;
    ui.screen = 'starter'; render();
  },
  async pickstarter(d) {
    const id = +d.id;
    const ok = await confirmModal(`Choose ${POKEMON[id].name}?`, `<div class="evo">${spriteImg(id, { cls: 'big' })}</div><p>So, you want the ${POKEMON[id].types[0]}-type Pokémon, ${POKEMON[id].name}?</p>`);
    if (!ok) return;
    S = newGameState(id);
    ui.tab = 'explore'; ui.loc = 'route1'; ui.screen = 'hub';
    saveGame(); render();
    await alertModal('Professor Oak', `<p>${POKEMON[id].name} is yours! I've also given you <b>5 Poké Balls</b>, <b>3 Potions</b> and <b>₽3,000</b>.</p>
      <p>Weaken wild Pokémon, then throw a ball to catch them. Strong Pokémon are rarer and harder to catch — legendaries most of all.</p>
      <p>Pewter City's gym leader, Brock, is waiting. Good luck!</p>`);
  },
  tab(d) { ui.tab = d.tab; render(); },
  loc(d) { ui.loc = d.id; render(); },
  heal() { S.party.forEach(healMon); saveGame(); render(); toast('Your Pokémon are fully healed!'); },
  fastxp() { S.fastXp = !S.fastXp; saveGame(); render(); toast(S.fastXp ? 'Fast XP is on: all Exp. Points are doubled.' : 'Fast XP is off.'); },
  toggle(d) {
    const it = ITEMS[d.item];
    if (!it.toggle || !ownsItem(d.item)) return;
    S[it.toggle] = !S[it.toggle];
    saveGame(); render();
    toast(`The ${it.name} is ${S[it.toggle] ? 'on' : 'off'}.`);
  },
  training() {
    if (firstAlive() < 0) { toast('Your Pokémon need rest! Visit the Pokémon Center.'); return; }
    const title = `${TRAINING_COACH.cls} ${TRAINING_COACH.name}`;
    startBattle({
      kind: 'trainer', enemy: buildTeam(trainingTeam(S.badges, S.champion, teamAverage())), bg: 'training', xpMult: TRAINING_XP,
      trainer: { title, sprite: trainerSpriteUrl(TRAINING_COACH.cls), reward: 0, item: trainerHealItem('route', S.badges),
        intro: `${title} wants to train! Every win here is worth double Exp. Points.` },
      onEnd() { saveGame(); return false; },
    });
  },
  save() { saveGame(); toast('Game saved.'); },
  dexinfo(d) { dexInfo(+d.id); },
  dexjump(d, el) { el.closest('.modal-wrap').remove(); dexInfo(+d.id); }, // from one Pokédex page to another

  async explore() {
    const loc = LOCATIONS.find((l) => l.id === ui.loc);
    if (firstAlive() < 0) { toast('Your Pokémon need rest! Visit the Pokémon Center.'); return; }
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
        S.money += amt; toast(`You found ${money(amt)} on the ground!`);
      } else {
        const it = RNG.pick(finds);
        S.bag[it] = (S.bag[it] || 0) + 1; toast(`You found a ${ITEMS[it].name}!`);
      }
      saveGame(); render(); return;
    }
    const wild = rollEncounter(loc, caughtSet(), leadAb);
    // Intimidate and Keen Eye: weak wild Pokémon often run away instead.
    if ((leadAb === 'intimidate' || leadAb === 'keeneye') && !POKEMON[wild.id].legendary && wild.level <= lead.level - 5 && RNG.chance(50)) {
      toast(`A weak wild ${POKEMON[wild.id].name} ran away from your ${monName(lead)}'s ${ABILITIES[leadAb].name}.`);
      return;
    }
    const lucky = !!wild.lucky;
    delete wild.lucky;
    startBattle({ kind: 'wild', enemy: [wild], bg: loc.id, lucky, xpMult: lucky ? SWARM_XP : 1 });
  },

  challenge(d) {
    const c = CHALLENGES.find((x) => x.key === d.key);
    if (!c || S.beaten[c.key] || !ownsItem(c.needs)) return;
    if (firstAlive() < 0) { toast('Your Pokémon need rest! Visit the Pokémon Center.'); return; }
    const title = `${c.cls} ${c.name}`;
    startBattle({
      kind: 'trainer', enemy: buildTeam(c.team, true), bg: c.loc,
      trainer: { title, sprite: trainerSpriteUrl(c.cls), reward: Math.max(...c.team.map((x) => x[1])) * 60,
        intro: `${title} wants to battle! They're holding a ${ITEMS[c.reward].name}.`, item: trainerHealItem('route', S.badges) },
      async onEnd(result) {
        if (result !== 'win') return false;
        S.beaten[c.key] = 1;
        giveItem(c.reward);
        saveGame();
        ui.screen = 'hub'; render();
        await alertModal('You won the challenge!', `<p>${title}: "You earned this. Take good care of it!"</p><ul class="reward-list">${rewardHtml([c.reward])}</ul>
          <p class="muted">Give it to a Pokémon from the Bag.</p>`);
        return true;
      },
    });
  },

  trainer(d) {
    const loc = LOCATIONS.find((l) => l.id === ui.loc);
    const t = locationTrainers(loc).find((x) => x.key === d.key);
    if (firstAlive() < 0) { toast('Your Pokémon need rest! Visit the Pokémon Center.'); return; }
    const rematch = !!S.beaten[t.key];
    const maxLv = Math.max(...t.team.map((x) => x[1]));
    const title = `${t.cls} ${t.name}`;
    startBattle({
      kind: 'trainer', enemy: buildTeam(t.team), bg: loc.id,
      trainer: { title, sprite: trainerSpriteUrl(t.cls), reward: Math.floor(maxLv * 30 * (rematch ? 0.5 : 1)), item: trainerHealItem('route', S.badges) },
      onEnd(result) { if (result === 'win') S.beaten[t.key] = 1; saveGame(); return false; },
    });
  },

  gym(d) {
    const i = +d.idx;
    const g = GYMS[i];
    if (firstAlive() < 0) { toast('Heal your Pokémon before challenging a gym!'); return; }
    const maxLv = Math.max(...g.team.map((x) => x[1]));
    startBattle({
      kind: 'trainer', enemy: bossTeam(g.team, g.gimmick, i >= 4), bg: 'gym',
      trainer: { title: `Leader ${g.leader}`, sprite: trainerSpriteUrl(g.leader), reward: maxLv * 100, intro: `${g.city} Gym Leader ${g.leader} wants to battle!`, gimmick: g.gimmick, item: trainerHealItem('gym', i) },
      async onEnd(result) {
        if (result !== 'win') return false;
        S.badges = Math.max(S.badges, i + 1);
        const items = rewardItems(g.rewards, S.starter).filter((id) => !ownsItem(id));
        items.forEach(giveItem);
        saveGame();
        ui.screen = 'hub'; render();
        const unlocked = LOCATIONS.filter((l) => l.badges === i + 1 && !l.champion).map((l) => l.name);
        const key = items.find((id) => ITEMS[id].kind === 'key');
        await alertModal(`You earned the ${g.badge}!`, `<div class="evo"><span class="badge earned huge" style="--c:${TYPE_COLORS[g.type]}"></span></div>
          <p>${g.leader}: "You've proven yourself. Take this ${g.badge}!"</p>
          ${items.length ? `<p>${g.leader} also gave you:</p><ul class="reward-list">${rewardHtml(items)}</ul>` : ''}
          ${key ? `<p class="gimmick-note">You can now use <b>${GIMMICK_NAME[ITEMS[key].gimmick]}</b> in battle! ${GIMMICK_HELP[ITEMS[key].gimmick]}</p>` : ''}
          ${unlocked.length ? `<p>New areas: <b>${unlocked.join(', ')}</b></p>` : ''}
          ${i === 7 ? '<p>You have all 8 badges! The Pokémon League awaits.</p>' : ''}`);
        return true;
      },
    });
  },

  async league() {
    if (firstAlive() < 0) { toast('Heal your Pokémon first!'); return; }
    const ok = await confirmModal('Enter the Pokémon League?', '<p>You will face 5 trainers in a row. Your team is healed between battles, but one loss and you start over.</p>', 'Let\'s go!', 'Not yet');
    if (ok) leagueBattle(0);
  },

  async give(d) {
    const id = d.item;
    if (!(S.bag[id] > 0)) return;
    const idx = await pickPartyMember(`Give ${ITEMS[id].name} to…`, () => true, 'If the Pokémon already holds an item, it goes back to your Bag.');
    if (idx === null) return;
    const mon = S.party[idx];
    if (mon.item) S.bag[mon.item] = (S.bag[mon.item] || 0) + 1;
    S.bag[id]--;
    mon.item = id;
    saveGame(); render();
    toast(`${monName(mon)} is now holding the ${ITEMS[id].name}.`);
  },
  take(d) {
    const mon = S.party[+d.idx];
    if (!mon.item) return;
    S.bag[mon.item] = (S.bag[mon.item] || 0) + 1;
    toast(`Took the ${ITEMS[mon.item].name} from ${monName(mon)}.`);
    mon.item = null;
    saveGame(); render();
  },

  lead(d) { const i = +d.idx; const [m] = S.party.splice(i, 1); S.party.unshift(m); saveGame(); render(); },
  deposit(d) {
    if (S.party.length <= 1) return;
    const [m] = S.party.splice(+d.idx, 1); S.pc.push(m);
    if (firstAlive() < 0) { S.party.push(S.pc.pop()); toast('You need at least one healthy Pokémon in your party.'); }
    saveGame(); render();
  },
  withdraw(d) { if (S.party.length >= 6) return; const [m] = S.pc.splice(+d.idx, 1); S.party.push(m); saveGame(); render(); },

  async relearn(d) {
    const mon = S.party[+d.idx];
    const options = relearnableMoves(mon);
    if (!options.length) { toast(`${monName(mon)} has no other moves to learn yet.`); return; }
    const body = `<p>Pick a move for <b>${monName(mon)}</b> to learn. It can learn any move from its level-up list up to level ${mon.level}.</p>
      <div class="movegrid">${options.map((m) => moveChip({ id: m, pp: MOVES[m].pp })).join('')}</div>`;
    const choice = await modal({ title: 'Move Reminder', body, wide: true,
      buttons: [...options.map((m) => ({ label: MOVES[m].name, value: m })), { label: 'Cancel', value: null, cls: 'ghost' }] });
    if (!choice) return;
    await learnMoveFlow(mon, choice);
    saveGame(); render();
  },

  async useitem(d) {
    const id = d.item, it = ITEMS[id];
    if (it.kind === 'xpcandy') {
      const cap = currentCap();
      const idx = await pickPartyMember(`Use the ${it.name} on…`, (m) => m.level < cap, `Pokémon at the level cap (Lv ${cap}) can't use it. Earn the next badge to raise the cap.`);
      if (idx === null) return;
      const mon = S.party[idx], fainted = mon.hp <= 0, before = mon.xp, lv = mon.level;
      S.bag[id]--;
      const evs = gainXp(mon, it.xp, cap);
      if (fainted) mon.hp = 0; // a candy doesn't revive
      saveGame(); render();
      const lines = [`${monName(mon)} gained ${mon.xp - before} Exp. Points!`];
      for (const ev of evs) {
        if (ev.levelUp) lines.push(`${monName(mon)} grew to level ${ev.levelUp}!`);
        if (ev.learn) lines.push(`${monName(mon)} learned ${MOVES[ev.learn].name}!`);
      }
      if (mon.level >= cap) lines.push(`It has reached the level cap (Lv ${cap}).`);
      await alertModal(it.name, lines.map((t) => `<p>${t}</p>`).join(''));
      for (const ev of evs) if (ev.learnPending) await learnMoveFlow(mon, ev.learnPending);
      if (mon.level > lv) { const to = levelEvolution(mon); if (to) await evolveFlow(mon, to); }
      saveGame(); render();
      return;
    }
    if (it.kind === 'capsule' || it.kind === 'patch') {
      const capsule = it.kind === 'capsule';
      const ok = (m) => (capsule ? SPECIES_ABILITIES[m.id][0].length > 1 && m.ability !== 'H' : !!SPECIES_ABILITIES[m.id][1] && m.ability !== 'H');
      const idx = await pickPartyMember(`Use the ${it.name} on…`, ok,
        capsule ? 'Only Pokémon with two regular abilities can use it (not ones with their hidden ability).' : "Only Pokémon that have a hidden ability they don't already have.");
      if (idx === null) return;
      const mon = S.party[idx];
      const before = ABILITIES[abilityOf(mon)].name;
      mon.ability = capsule ? (mon.ability === 1 ? 0 : 1) : 'H';
      S.bag[id]--;
      saveGame(); render();
      await alertModal('Ability changed!', `<p>${monName(mon)}'s ability changed from <b>${before}</b> to <b>${ABILITIES[abilityOf(mon)].name}</b>!</p>
        <p class="muted">${ABILITIES[abilityOf(mon)].desc}</p>`);
      return;
    }
    if (it.kind === 'terashard') {
      const idx = await pickPartyMember('Change whose Tera type?', () => true);
      if (idx === null) return;
      const mon = S.party[idx];
      const type = await modal({ title: `${monName(mon)}'s Tera type`, wide: true,
        body: `<p>Current Tera type: ${teraBadge(teraTypeOf(mon))}. Pick a new one:</p>`,
        buttons: [...TYPES.filter((t) => t !== teraTypeOf(mon)).map((t) => ({ label: t, value: t, cls: 'type-btn' })), { label: 'Cancel', value: null, cls: 'ghost' }] });
      if (!type) return;
      S.bag[id]--;
      mon.teraType = type;
      toast(`${monName(mon)}'s Tera type is now ${type}!`);
      saveGame(); render();
      return;
    }
    if (it.kind === 'stone') {
      const idx = await pickPartyMember(`Use ${it.name} on…`, (m) => !!stoneEvolution(m, it.name), 'Only Pokémon that react to this stone can be chosen.');
      if (idx === null) return;
      const mon = S.party[idx];
      S.bag[id]--;
      const evolved = await evolveFlow(mon, stoneEvolution(mon, it.name));
      if (!evolved) S.bag[id]++;
    } else {
      const filter = it.kind === 'revive' ? (m) => m.hp <= 0 : it.kind === 'cure' ? (m) => m.hp > 0 && !!m.status : (m) => m.hp > 0 && m.hp < m.stats.hp;
      const idx = await pickPartyMember(`Use ${it.name} on…`, filter);
      if (idx === null) return;
      const mon = S.party[idx];
      S.bag[id]--;
      if (it.kind === 'heal') mon.hp = Math.min(mon.stats.hp, mon.hp + it.heal);
      else if (it.kind === 'cure') { mon.status = null; mon.slp = 0; }
      else if (it.kind === 'revive') mon.hp = Math.floor(mon.stats.hp / 2);
      toast(`Used ${it.name} on ${monName(mon)}.`);
    }
    saveGame(); render();
  },

  async teach(d) {
    const it = ITEMS[d.item], mv = MOVES[it.move];
    if (!ownsItem(d.item)) return;
    const idx = await pickPartyMember(`Teach ${mv.name} to…`, (m) => canLearnTm(m, d.item) && !m.moves.some((x) => x.id === it.move),
      `Only Pokémon that can learn ${mv.name} and don't already know it can be chosen.`);
    if (idx === null) return;
    await learnMoveFlow(S.party[idx], it.move);
    saveGame(); render();
  },

  buy(d) {
    const it = ITEMS[d.item], q = +d.q;
    if (S.money < it.price * q || (it.unique && ownsItem(d.item))) return;
    S.money -= it.price * q;
    S.bag[d.item] = (S.bag[d.item] || 0) + q;
    if (it.toggle) S[it.toggle] = true; // a switch item starts on
    saveGame(); render();
    toast(it.toggle ? `Bought the ${it.name}. It's on; switch it off from the Bag.` : `Bought ${q} × ${it.name}.`);
  },
};

// A boss team: the gimmick Pokémon holds its Mega Stone or Z-Crystal.
function bossTeam(team, gimmick, strong) {
  const mons = buildTeam(team, strong, true);
  if (gimmick && gimmick.item) mons[gimmick.slot].item = gimmick.item;
  return mons;
}

const GIMMICK_HELP = {
  mega: 'Give a Mega Stone to the Pokémon it belongs to, then choose MEGA EVOLVE before picking a move.',
  z: 'Give a Z-Crystal to a Pokémon with a move of that type, then choose Z-MOVE before picking the move.',
  dmax: 'Choose DYNAMAX before picking a move. Your Pokémon grows huge for three turns and uses Max Moves.',
  tera: "Choose TERASTALLIZE before picking a move. Your Pokémon turns into its Tera type. Tera Shards change it.",
};

// The League: Elite Four in order, then the Champion.
function leagueBattle(stage) {
  const isChamp = stage === ELITE_FOUR.length;
  const foe = isChamp ? { leader: 'Blue', team: championTeam(S.starter), gimmick: CHAMPION_GIMMICK } : ELITE_FOUR[stage];
  const maxLv = Math.max(...foe.team.map((x) => x[1]));
  startBattle({
    kind: 'trainer', enemy: bossTeam(foe.team, foe.gimmick, false), bg: 'league',
    trainer: {
      gimmick: foe.gimmick,
      item: trainerHealItem('league'),
      title: isChamp ? 'Champion Blue' : `Elite Four ${foe.leader}`,
      sprite: trainerSpriteUrl(foe.leader),
      reward: maxLv * (isChamp ? 200 : 120),
      intro: isChamp ? 'Your rival Blue is the Champion! "I\'ve been waiting for you. Let\'s settle this!"' : `Elite Four ${foe.leader} wants to battle!`,
    },
    async onEnd(result) {
      if (result !== 'win') return false;
      if (!isChamp) {
        S.party.forEach(healMon);
        const items = rewardItems(foe.rewards, S.starter).filter((id) => !ownsItem(id));
        items.forEach(giveItem);
        saveGame();
        ui.screen = 'hub'; render();
        const next = stage + 1 === ELITE_FOUR.length ? 'the Champion' : `Elite Four ${ELITE_FOUR[stage + 1].leader}`;
        await modal({ title: `${foe.leader} defeated!`, body: `${items.length ? `<p>${foe.leader} gave you:</p><ul class="reward-list">${rewardHtml(items)}</ul>` : ''}
          <p>Your team rests and is fully healed.</p><p>Next up: <b>${next}</b>.</p>`,
          buttons: [{ label: 'Continue', value: true, cls: 'primary' }] });
        leagueBattle(stage + 1);
        return true;
      }
      const first = !S.champion;
      S.champion = true;
      if (first) S.bag.masterball = (S.bag.masterball || 0) + 1;
      saveGame();
      ui.screen = 'hub'; render();
      await alertModal('Hall of Fame!', `<p>You are the new Pokémon League Champion!</p>
        <div class="hof">${S.party.map((m) => `<div>${spriteImg(m.id, { cls: 'med' })}<small>${monName(m)} Lv${m.level}</small></div>`).join('')}</div>
        ${first ? '<p>Professor Oak gives you a <b>Master Ball</b>. Rumor has it a powerful Pokémon waits in <b>Cerulean Cave</b>, which is now open.</p>' : ''}`);
      return true;
    },
  });
}

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled || ui.screen === 'battle') return;
  const fn = ACT[el.dataset.act];
  if (fn) fn(el.dataset, el);
});

render();
