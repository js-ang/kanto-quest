// Battle screen in the style of Black/White: a pixel-art stage for each place (js/ui/stages.js), sliding intro,
// Poké Ball send-outs, typewriter text, and the classic command boxes. The moves' animations are in js/fx.

const $id = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// opts: { kind: 'wild'|'trainer', enemy: [mons], trainer: {title, sprite, reward, intro}, bg (a key of STAGES), run (one of several battles in a row),
// tower (Battle Tower: no Bag, XP or money), noXp, noLoss (losing costs no money), bridge (Nugget Bridge),
// tent (Battle Tent: like tower, and without gimmicks), pwt (World Tournament: the same), rules (the tent's own rules, see tent.js),
// raid (the Tera Den: one strong Pokémon without a trainer, see tera-den.js),
// contest (a Bug-Catching Contest run: catches are scored instead of kept, and the lead keeps its HP),
// double (two against two, if both sides have two Pokémon that can fight),
// bag (the Bag for this battle, if not the player's), party (your Pokémon, if not S.party), onEnd(result) => bool (true = it took over) }
function startBattle(opts) {
  const party = opts.party || S.party;
  if (!opts.tent) for (const m of opts.enemy) rollShiny(m, opts.kind === 'wild' && S.bag.shinycharm > 0); // the Battle Tent does it itself
  const b = new Battle({ kind: opts.kind, playerParty: party, enemyParty: opts.enemy, trainer: opts.trainer, bag: opts.bag || (opts.tower ? {} : S.bag), keys: opts.tent || opts.pwt ? {} : playerKeys(), xp: battleXp(opts), easy: S.easyMode && !opts.rules, double: opts.double, rules: opts.rules,
    catching: { badges: S.badges, caught: Object.keys(S.dex.caught).length } });
  Fx.warmGpu();
  for (const m of party) preload(battleSpriteUrl(m.id, true, null, m.shiny));
  for (const m of opts.enemy) preload(battleSpriteUrl(m.id, false, null, m.shiny));
  for (const kind of BALLS) for (const open of [false, true]) preload(ballUrl(kind, open));
  b.keepForms = true; // reverted in finishBattle, after the last messages
  const startLevels = new Map(party.map((m) => [m.uid, m.level]));
  ui.screen = 'battle';
  // spot: whose turn it is to choose (always 'p' in single battles). acts: what has been chosen for this turn, by spot.
  ui.battle = { b, opts, startLevels, menu: 'busy', skip: null, view: b.each(() => ({})), moveSel: null, gimmick: null, spot: 'p', acts: {} };
  const foes = b.teamSpots('e').map((s) => b.active(s)), mine = b.teamSpots('p').map((s) => b.active(s));
  for (const s of b.teamSpots('e')) markSeen((b.sides[s].vol.guise || b.active(s)).id);
  renderBattle();
  const intro = [{ t: 'pause', ms: 950 }]; // platforms slide in
  const names = (list) => b.teamSpots(list === foes ? 'e' : 'p').map((s) => b.shownName(s));
  const send = (team, list) => ({ t: 'sends', list: list.map((mon, i) => { const side = b.teamSpots(team)[i]; return { t: 'send', side, mon, hp: mon.hp, max: mon.stats.hp, guise: b.sides[side].vol.guise }; }) });
  if (opts.kind === 'wild' || opts.raid) {
    const p = POKEMON[opts.enemy[0].id];
    intro.push({ t: 'reveal' });
    intro.push({ t: 'msg', text: b.double ? T`Wild ${names(foes)[0]} and ${names(foes)[1]} appeared!` : p.legendary ? T`The legendary ${p.name} appeared!` : opts.raid ? T`A Tera Raid! A wild ${p.name} appeared!` : T`A wild ${p.name} appeared!` });
  } else {
    intro.push({ t: 'msg', text: opts.trainer.intro || T`${opts.trainer.title} would like to battle!` });
    intro.push({ t: 'trainerOut' });
    intro.push({ t: 'msg', text: b.double ? T`${opts.trainer.title} sent out ${names(foes)[0]} and ${names(foes)[1]}!` : T`${opts.trainer.title} sent out ${names(foes)[0]}!`, hold: 150 });
    intro.push(send('e', foes));
  }
  intro.push({ t: 'msg', text: b.double ? T`Go! ${names(mine)[0]} and ${names(mine)[1]}!` : T`Go! ${names(mine)[0]}!`, hold: 150 });
  intro.push(send('p', mine));
  play(intro).then(() => play(b.start())).then(afterEvents); // then abilities like Intimidate and Drought
}

// The spots of a battle are 'p' and 'e', and in double battles also 'p2' and 'e2' (battle.js).
const isMine = (side) => side[0] === 'p';
const across = (side) => (isMine(side) ? 'e' : 'p');

function renderBattle() {
  const { opts, b } = ui.battle;
  const wild = opts.kind === 'wild' || opts.raid;
  // Each Pokémon has a pad of its own. In double battles the second one's lies over the first one's, without a platform.
  const pad = (side) => `<div class="pad ${isMine(side) ? 'player' : 'enemy'} ${side[1] ? 'two' : ''} intro" id="pad-${side}">${side[1] ? '' : stageHtml('platform')}
          <div class="float-shadow"></div>
          <div class="spr-wrap"><div class="float-box"><img id="spr-${side}" class="bsprite ${isMine(side) ? 'back gone' : wild ? 'shadowed' : 'gone'}" alt="" crossorigin="anonymous"></div></div>
          ${side === 'e' && opts.kind === 'trainer' && opts.trainer.sprite ? `<img id="trainer-e" class="trainer-spr" src="${opts.trainer.sprite}" alt="" onerror="this.remove()">` : ''}
        </div>`;
  const boxes = (team) => { const html = b.teamSpots(team).map((s) => `<div class="infobox ${team === 'p' ? 'player' : 'enemy'} hidden" id="info-${s}" data-bact="stats" data-side="${s}" role="button" tabindex="0"></div>`).join('');
    return b.double ? `<div class="info-pair ${team === 'p' ? 'player' : 'enemy'}" id="pair-${team}">${html}</div>` : html; };
  $id('app').innerHTML = `
    <div class="battle ${b.double ? 'double' : ''}">
      <div class="arena" id="arena">
        ${stageHtml('backdrop')}
        ${[...b.teamSpots('e'), ...b.teamSpots('p')].map(pad).join('')}
        <div class="terrain" id="terrain"></div>
        <div class="weather" id="weather"></div>
        <button class="field-chip" id="field-chip" type="button" data-bact="effects"></button>
        ${boxes('e')}${boxes('p')}
        ${!wild ? `<div class="enemy-balls" id="balls-e">${b.sides.e.party.map(() => '<span class="pball"></span>').join('')}</div>` : ''}
        <div class="fx-layer" id="fx"></div>
        <button class="sound-btn" id="sound-btn" type="button"></button>
      </div>
      <div class="battle-bottom mode-busy" id="bbottom">
        <div class="textbox" id="btext"><span id="btext-inner"></span><span class="more" id="bmore">▼</span></div>
        <div class="controls" id="bctrl"></div>
      </div>
    </div>`;
  mountStage(STAGES[opts.bg] ? opts.bg : 'route1');
  const skip = () => ui.battle && ui.battle.skip && ui.battle.skip();
  $id('btext').addEventListener('click', skip);
  $id('arena').addEventListener('click', skip);
  $id('sound-btn').addEventListener('click', (ev) => { ev.stopPropagation(); Snd.toggle(); showSound(); });
  showSound();
  // The trainer's Poké Balls stay below the foe's HP box (or both), which grows when it shows stat changes.
  const box = $id(b.double ? 'pair-e' : 'info-e'), balls = $id('balls-e');
  if (balls) new ResizeObserver(() => { if (box.offsetHeight) balls.style.top = `${box.offsetTop + box.offsetHeight + 5}px`; }).observe(box);
  for (const img of document.querySelectorAll('.bsprite')) {
    img.onerror = () => img.classList.add('broken');
    img.addEventListener('load', () => { img.classList.remove('waiting', 'broken'); fitSprite(img); });
  }
  if (wild) for (const s of b.teamSpots('e')) setSprite($id('spr-' + s), lookOf(b.active(s)), false, null, b.active(s).shiny);
}

// The button that turns the sounds of the moves on and off.
function showSound() {
  const btn = $id('sound-btn'), label = Snd.on ? T('Sound: on') : T('Sound: off');
  btn.title = label;
  btn.setAttribute('aria-label', label);
  btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9z" fill="currentColor"/><path d="${Snd.on ? 'M16 8.5q3 3.5 0 7M18.5 5.5q5.5 6.5 0 13' : 'M16 9l6 6M22 9l-6 6'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
}

// ---------- Sprites ----------
// Battles use the animated Black/White sprites (Mega forms included). Each GIF is cropped
// tight around the Pokémon, and is drawn at a size per pixel (--fpx for the foe, --bpx for
// your Pokémon's back sprite, set on .arena) times its battleScale, which sizes it by its
// official height, with its bottom on the platform.
// Your Pokémon is drawn big, like in Black 2, and its cut-off bottom runs past the bottom
// edge of the scene. On phones (--stand: 1 on .arena) it stands on its platform instead, like the foe.
function battleSpriteUrl(id, back, form = null, shiny = false) { return spriteUrl(form || id, back, shiny); }

// How far a floating foe rises, as a share of its sprite's height. One too tall to rise
// fully rises only as far as the top of the screen allows, so it is never cut off.
const FLOAT_LIFT = 0.15, FLOAT_BOB = 0.03, TOP_GAP = 0.02;
// How much of your Pokémon's back sprite hangs below the bottom of the scene (more for a
// sprite so tall it would reach the foe's HP box).
const BACK_SINK = 0.1;
// The bottom of the foes' HP boxes, which your Pokémon has to stay below.
const foeBoxBottom = () => Math.max(...[...document.querySelectorAll('.infobox.enemy')].map((x) => x.getBoundingClientRect().bottom));
function floatLift(img) {
  const pad = img.closest('.pad'), wrap = img.closest('.spr-wrap'), arena = $id('arena');
  if (!pad || pad.classList.contains('player') || !wrap || !arena) return 0;
  const floating = pad.classList.contains('floating');
  const h = img.offsetHeight;
  if (!h) return floating ? FLOAT_LIFT : 0;
  const w = wrap.getBoundingClientRect();
  const spare = (w.bottom - arena.getBoundingClientRect().top - (floating ? FLOAT_BOB * w.height : 0) - h) / h - TOP_GAP;
  // A foe too tall for the space (like Mega Dragonite) sinks just enough to keep its top in view.
  if (spare < 0) return spare;
  return floating ? Math.min(FLOAT_LIFT, spare) : 0;
}
function fitSprite(img) {
  if (!img.naturalWidth) return;
  img.style.setProperty('--nw', img.naturalWidth * (img._sprite ? img._sprite.scale : 1));
  if (img.closest('.pad.player')) {
    const arena = $id('arena'), wrap = img.closest('.spr-wrap');
    if (!arena || !wrap) return;
    img.style.removeProperty('--fit');
    if (getComputedStyle(arena).getPropertyValue('--stand').trim() === '1') { standOnPlatform(img, wrap); return; }
    const h = img.offsetHeight, wb = wrap.getBoundingClientRect().bottom;
    const body = h * (1 - (+img.dataset.top || 0) / img.naturalHeight); // without a Tera jewel
    let sink = arena.getBoundingClientRect().bottom - wb + BACK_SINK * body;
    // A very tall sprite (like Fearow's wings) sinks further so it stays below the foe's HP box.
    const bob = img.closest('.pad').classList.contains('floating') ? FLOAT_BOB * h : 0;
    sink = Math.max(sink, foeBoxBottom() - wb + h + bob);
    img.style.setProperty('--sink', sink.toFixed(1) + 'px');
  } else {
    img.style.setProperty('--lift', (floatLift(img) * 100).toFixed(2) + '%');
  }
}
// Phones: your Pokémon stands on its platform, drawn smaller if it would reach the foe's HP box.
function standOnPlatform(img, wrap) {
  const room = wrap.getBoundingClientRect().bottom - foeBoxBottom(), h = img.offsetHeight;
  const floating = img.closest('.pad').classList.contains('floating');
  const fit = h ? Math.min(1, (room * 0.97) / (h * (floating ? 1 + FLOAT_LIFT / 2 : 1))) : 1;
  img.style.setProperty('--fit', fit.toFixed(3));
  img.style.setProperty('--sink', floating ? `${(-h * fit * FLOAT_LIFT / 2).toFixed(1)}px` : '0px');
}
// Layout proportions change at the phone breakpoint, so fit again on resize.
window.addEventListener('resize', () => {
  for (const img of document.querySelectorAll('.bsprite')) if (img.complete && img.naturalWidth) fitSprite(img);
  for (const box of document.querySelectorAll('.info-pair .infobox')) fitName(box);
});
// Pokémon that hover or fly. A foe floats above its platform with a gentle bob and casts
// a shadow; your own bobs gently in place.
const FLOATING_IDS = new Set([
  12, 15, 41, 42, 49, 81, 82, 92, 93, 109, 110, 151, // hoverers
  16, 17, 18, 21, 22, 83, 142, 144, 145, 146, 149,    // flyers
  // Johto
  166, 176, 187, 188, 189, 200, 201, 226, 233, 251, // hoverers
  169, 193, 249, 250,                               // flyers
  10284, // Mega Skarmory, though Skarmory stands
  // Hoenn
  10076, 10089, // Mega Metagross and Mega Salamence, though the species stand
  269, 278, 279, 284, 291, 292, 313, 314, 329, 330, 333, 334, 337, 338, 343, 344, 351, 353, 354, 355, 358, 362, 374, 375, 380, 381, 384, 385, 386, // hoverers and flyers
  // Sinnoh
  414, 415, 416, 425, 426, 429, 436, 437, 455, 458, 462, 468, 469, 472, 474, 477, 478, 479, 480, 481, 482, 488, 489, 490, 491, // hoverers and flyers
  10308, 10309, '487-origin', '492-sky', // Mega Staraptor, Mega Garchomp Z, Giratina's Origin and Shaymin's Sky Forme
  // Unova
  517, 518, 527, 528, 547, 561, 562, 567, 577, 578, 579, 582, 583, 584, 587, 592, 593, 599, 600, 601, 602, 603, 604, 608, 609, 615, 628, 635, 637, 641, 642, 645, // hoverers and flyers
]);
const STANDING = new Set(['641-therian', '645-therian']); // though the species float
// look: its id, or an Unown's look (lookOf). form: a Mega form's PokeAPI id.
function setSprite(img, look, back, form = null, shiny = false) {
  const pad = img.closest('.pad');
  if (pad) pad.classList.toggle('floating', (FLOATING_IDS.has(parseInt(look)) && !STANDING.has(look)) || FLOATING_IDS.has(look) || FLOATING_IDS.has(form));
  const url = battleSpriteUrl(look, back, form, shiny);
  img._sprite = { id: form || look, shiny, url, head: (back ? HEAD_BACK : HEAD_FRONT)[form || look], scale: battleScale(form || look, back) };
  img.dataset.top = 0; // rows a Tera jewel adds above the Pokémon
  img.classList.add('waiting'); // never shows the last Pokémon's picture while this one loads
  img.src = url;
  if (img.complete) fitSprite(img);
}
// Swaps a side's sprite for its Terastallized one (js/ui/tera-sprite.js), once that is ready.
async function crystallize(side, type) {
  const img = $id('spr-' + side), now = img && img._sprite;
  if (!now) return;
  const made = await Promise.race([teraSpriteUrl(now.url, type, now.head), sleep(5000)]);
  if (!made || img._sprite !== now) return; // couldn't be made in time, or another Pokémon is out
  img.dataset.top = made.top;
  await swapPicture(img, made.url);
}
// A Terastallized Pokémon that faints: its crystal and jewel break apart and it has its normal look again.
async function breakCrystal(side) {
  const img = $id('spr-' + side), pad = $id('pad-' + side);
  spawnFx(side, 'Ice', 14);
  $id('fx').lastElementChild.style.setProperty('--c', pad.style.getPropertyValue('--tc'));
  img.dataset.top = 0;
  await swapPicture(img, img._sprite.url);
  pad.classList.remove('tera');
  await sleep(500);
}
// Does the Pokémon in this spot look shiny? One that used Transform looks like the one it copied. v: its part of ui.battle.view.
const looksShiny = (v) => !!(v.tfId ? v.tfShiny : v.mon.shiny);
// Changes a Pokémon to another form (null = its normal one) and waits until it shows.
function showForm(img, v, back, form) {
  const { mon, tfLook } = v;
  return new Promise((done) => {
    img.addEventListener('load', done, { once: true });
    setSprite(img, form ? mon.id : tfLook || lookOf(mon), back, form, looksShiny(v));
    setTimeout(done, 1500);
  });
}
// Loads a picture ahead of time and keeps it, so it shows at once later. Each is loaded only once, unless it failed.
const _pictures = new Map(); // url → { img, ready }
function preload(url) {
  if (!_pictures.has(url)) {
    const img = new Image();
    const ready = new Promise((done) => { img.onload = done; img.onerror = () => { _pictures.delete(url); done(); }; });
    _pictures.set(url, { img, ready });
    img.crossOrigin = 'anonymous';
    img.src = url;
  }
  return _pictures.get(url).ready;
}
const picture = (url) => Promise.race([preload(url), sleep(3000)]); // waits for it, but not forever
// Changes the picture and waits until it shows (at most a second), so sizes can be measured after it.
function swapPicture(img, url) {
  return new Promise((done) => {
    img.addEventListener('load', done, { once: true });
    img.src = url;
    setTimeout(done, 1000);
  });
}

// ---------- Text ----------
function setText(text) { const el = $id('btext-inner'); if (el) el.textContent = text; showMore(false); }
function showMore(on) { const m = $id('bmore'); if (m) m.classList.toggle('on', on); }

function typeText(text) {
  return new Promise((resolve) => {
    const el = $id('btext-inner');
    const B = ui.battle;
    if (!el || !B) return resolve();
    showMore(false);
    let i = 0;
    const finish = () => { clearTimeout(B.typer); el.textContent = text; B.skip = null; resolve(); };
    const tick = () => {
      if (ui.battle !== B) return resolve();
      i += 1;
      el.textContent = text.slice(0, i);
      if (i >= text.length) return finish();
      B.typer = setTimeout(tick, 18);
    };
    B.skip = finish;
    tick();
  });
}

function wait(ms) {
  return new Promise((resolve) => {
    const B = ui.battle;
    const t = setTimeout(done, ms);
    function done() { clearTimeout(t); if (B) B.skip = null; resolve(); }
    if (B) B.skip = done;
  });
}

// ---------- Info boxes ----------
function updateInfo(side) {
  const v = ui.battle.view[side];
  const el = $id('info-' + side);
  if (!el || !v.mon) return;
  const mon = v.mon;
  const b = ui.battle.b;
  const live = b.active(side) === mon;
  const name = v.tfId ? POKEMON[v.tfId].name : monName(mon);
  const itsTypes = v.guise ? v.guise.types : v.tfId ? POKEMON[v.tfId].types : live ? b.baseTypes(side) : speciesTypes(mon);
  const types = mon._tera ? teraBadge(mon._tera) : typeBadges(itsTypes), sex = v.guise ? genderSign(v.guise) : v.tfId ? '' : genderSign(mon);
  const dmax = !v.dmax ? '' : v.gmax ? T('<span class="dmax-chip">GIGANTAMAX</span>') : T('<span class="dmax-chip">DYNAMAX</span>');
  const caught = !isMine(side) && ui.battle.opts.kind === 'wild' && S.dex.caught[mon.id] ? `<span class="caught-icon" title="${T('Caught before')}">${ballPic()}</span>` : '';
  el.style.setProperty('--ty', TYPE_COLORS[mon._tera || itsTypes[0]]);
  const exp = isMine(side) ? `<div class="ib-exp"><span class="exp-tag">EXP</span><div class="bar xp"><div class="fill" style="width:${(xpFrac(mon) * 100).toFixed(1)}%"></div></div></div>` : '';
  // Double battles have flatter boxes: the types beside the name, and a status condition and the HP beside the bar.
  if (b.double) el.innerHTML = `
    <div class="ib-name"><span class="ib-who">${name}${sex}${shinyStar({ shiny: looksShiny(v) })}</span>${caught}<span class="ib-types">${dmax || types}</span><span class="ib-lv">Lv${mon.level}</span></div>
    <div class="ib-hp">${statusChip(mon.status) || '<span class="hp-tag">HP</span>'}${v.confused ? confusedChip() : ''}<div class="bar hp"><div class="fill"></div></div>${isMine(side) ? '<div class="ib-num"></div>' : ''}</div>
    <div class="ib-stats"></div>${exp}`;
  else el.innerHTML = `
    <div class="ib-name"><span>${name}${sex}${shinyStar({ shiny: looksShiny(v) })}</span>${caught}<span class="ib-lv">Lv${mon.level}</span></div>
    <div class="ib-sub">${types} ${dmax} ${statusChip(mon.status)}${v.confused ? confusedChip() : ''}</div>
    <div class="ib-hp"><span class="hp-tag">HP</span><div class="bar hp"><div class="fill"></div></div></div>
    ${isMine(side) ? `<div class="ib-foot"><div class="ib-stats"></div><div class="ib-num"></div></div>
      ${exp}` : '<div class="ib-stats"></div>'}`;
  el.title = isMine(side) ? T('Tap to see its stats') : T('Tap to see its type matchups and stat changes');
  setHpVisual(side, v.hp);
  showStages(side);
  fitName(el);
  if (!isMine(side)) updateEnemyBalls();
}
// Double battles: a long name with its types beside it gets smaller until the row fits the box.
function fitName(box) {
  const row = box.querySelector('.ib-name');
  if (!row || !ui.battle.b.double) return;
  row.style.zoom = '';
  if (row.scrollWidth > row.clientWidth) row.style.zoom = (row.clientWidth / (row.scrollWidth + 2)).toFixed(3);
}

// Stat changes: a tag in the HP box for each raised or lowered stat, and a list of all of them when the box is tapped.
const statLabel = (k) => ({ atk: T('Atk'), def: T('Def'), spa: T('SpA'), spd: T('SpD'), spe: T('Spe'), acc: T('Acc'), eva: T('Eva') })[k];
const statFull = (k) => STAT_NAMES[k][0].toUpperCase() + STAT_NAMES[k].slice(1);
const signed = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n);
function showStages(side) {
  const row = document.querySelector(`#info-${side} .ib-stats`);
  if (!row) return;
  row.innerHTML = Object.entries(ui.battle.view[side].stages || {}).filter(([, n]) => n)
    .map(([k, n]) => `<span class="st-chip ${n > 0 ? 'up' : 'down'}" title="${statFull(k)} ${signed(n)}">${statLabel(k)}${n > 0 ? '▲' : '▼'}${Math.abs(n)}</span>`).join('');
}
// The types a Pokémon is weak to, resists and isn't affected by (Battle.matchups).
function matchupHtml({ weak, resist, none }) {
  const list = (title, types) => (types.length ? `<h3>${title}</h3><div class="type-list">${types.map(([type, n]) => `<span>${typeBadge(type)}${n ? `<b>×${{ 0.5: '½', 0.25: '¼' }[n] || n}</b>` : ''}</span>`).join('')}</div>` : '');
  return `${list(T('Weak to'), weak) || `<h3>${T('Weak to')}</h3><p class="muted">${T('It has no weaknesses.')}</p>`}${list(T('Resists'), resist)}${list(T('No effect'), none)}`;
}
// Your own Pokémon's list also shows its six stats as they are now: stat changes, and for Speed everything Battle.speed
// counts (paralysis, weather, Tailwind...). The foe's numbers stay hidden.
function stagesModal(side) {
  const v = ui.battle.view[side], b = ui.battle.b;
  if (!v.mon) return;
  const own = isMine(side) && b.active(side) === v.mon, tf = own && b.sides[side].vol.tf;
  const raw = own && (tf ? tf.stats : v.mon.stats);
  const value = (k) => {
    if (!raw[k]) return '<td></td>'; // accuracy and evasiveness have no number
    const now = k === 'spe' ? b.speed(side) : Math.floor(b.stat(side, k) * b.itemMul(side, k));
    return `<td class="st-now"><b class="${now > raw[k] ? 'nat-up' : now < raw[k] ? 'nat-down' : ''}">${now}</b>${now === raw[k] ? '' : `<small class="muted">${T`normally ${raw[k]}`}</small>`}</td>`;
  };
  const rows = (own ? `<tr><th scope="row">HP</th><td class="st-now"><b>${v.hp}/${v.max}</b></td><td></td><td></td></tr>` : '')
    + Object.entries(v.stages || b.freshVol().stages).map(([k, n]) => {
      const pips = Array.from({ length: 6 }, (_, i) => `<i class="${i < Math.abs(n) ? 'on' : ''}"></i>`).join('');
      return `<tr class="${n > 0 ? 'up' : n < 0 ? 'down' : ''}"><th scope="row">${statFull(k)}</th>${own ? value(k) : ''}<td class="pips" aria-hidden="true">${pips}</td><td>${signed(n)}</td></tr>`;
    }).join('');
  const types = b.active(side) === v.mon ? matchupHtml(b.matchups(side)) : '';
  if (own) {
    modal({ title: T`Stats of ${v.tfId ? POKEMON[v.tfId].name : monName(v.mon)}`, body: `${types}<h3>${T('Stats')}</h3><p class="muted">${T('These are the numbers it fights with now, stat changes and its held item included.')}</p><table class="stages own">${rows}</table>`, dismissable: true });
    return;
  }
  modal({ title: v.tfId ? POKEMON[v.tfId].name : monName(v.mon), dismissable: true, body: `${types}
    <h3>${T('Stat changes')}</h3><table class="stages">${rows}</table>` });
}

function setHpVisual(side, hp) {
  const v = ui.battle.view[side];
  const el = $id('info-' + side);
  if (!el || !v.mon) return;
  const max = v.max;
  const f = Math.max(0, Math.min(1, hp / max));
  const fill = el.querySelector('.bar.hp .fill');
  fill.style.width = (f * 100).toFixed(1) + '%';
  fill.className = 'fill ' + hpColor(f);
  const num = el.querySelector('.ib-num');
  if (num) num.textContent = `${Math.max(0, Math.round(hp))}/${ui.battle.b.double ? '' : ' '}${max}`;
}

// Drain or fill the HP bar smoothly, counting the number like the GBA games.
function animateHp(side, to) {
  return new Promise((resolve) => {
    const v = ui.battle.view[side];
    const from = v.hp;
    const max = v.max;
    const dur = Math.min(1100, 250 + (Math.abs(to - from) / max) * 900);
    const start = performance.now();
    const B = ui.battle;
    const step = (now) => {
      if (ui.battle !== B) return resolve();
      const k = Math.min(1, (now - start) / dur);
      v.hp = from + (to - from) * k;
      setHpVisual(side, v.hp);
      if (k < 1) requestAnimationFrame(step); else { v.hp = to; resolve(); }
    };
    requestAnimationFrame(step);
  });
}

function updateEnemyBalls() {
  const el = $id('balls-e');
  if (!el) return;
  el.innerHTML = ui.battle.b.sides.e.party.map((m) => `<span class="pball ${m.hp > 0 ? '' : 'out'}">${ballPic()}</span>`).join('');
}

// ---------- Animations ----------
function restartClass(el, cls, ms) {
  if (!el) return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  if (ms) setTimeout(() => el.classList.remove(cls), ms);
}

// Center of the visible part of a side's Pokémon, as % of the arena.
function spriteCenter(side) {
  const arena = $id('arena'), img = $id('spr-' + side);
  const a = arena.getBoundingClientRect(), r = img.getBoundingClientRect();
  const top = Math.max(r.top, a.top), bottom = Math.max(top, Math.min(r.bottom, a.bottom));
  return { x: ((r.left + r.width / 2 - a.left) / a.width) * 100, y: ((top + (bottom - top) * 0.55 - a.top) / a.height) * 100 };
}
// The middle of a side's platform, as % of the arena: where Poké Balls land, the same spot for every Pokémon.
function platformSpot(side) {
  const arena = $id('arena'), wrap = $id('pad-' + side).querySelector('.spr-wrap');
  const a = arena.getBoundingClientRect(), w = wrap.getBoundingClientRect();
  return { x: ((w.left + w.width / 2 - a.left) / a.width) * 100, y: ((w.bottom - a.top) / a.height) * 100 };
}

const FX_STYLE = {
  Fire: 'flame', Water: 'drop', Grass: 'leaf', Electric: 'bolt', Ice: 'shard', Psychic: 'ring', Ghost: 'ring',
  Poison: 'bubble', Ground: 'rock', Rock: 'rock', Fighting: 'impact', Normal: 'impact', Flying: 'slash', Bug: 'slash',
  Dragon: 'ring', Steel: 'impact', Dark: 'slash', sleep: 'zzz',
};
function spawnFx(side, type, count = 10) {
  const layer = $id('fx');
  if (!layer) return;
  const { x, y } = spriteCenter(side);
  const style = FX_STYLE[type] || 'impact';
  const box = document.createElement('div');
  box.className = `fx fx-${style}`;
  box.style.left = x + '%';
  box.style.top = y + '%';
  box.style.setProperty('--c', type === 'sleep' ? '#9fb3c8' : TYPE_COLORS[type] || '#fff');
  let html = style === 'zzz' ? '' : '<b></b>';
  for (let i = 0; i < count; i++) {
    const a = (i / count) * 360 + Math.random() * 30;
    const d = 6 + Math.random() * 7;
    const ox = (Math.random() - 0.5) * 12;
    html += `<i style="--a:${a.toFixed(0)}deg;--d:${d.toFixed(1)}cqw;--ox:${ox.toFixed(1)}cqw;animation-delay:${(Math.random() * 160).toFixed(0)}ms">${style === 'zzz' ? 'z' : ''}</i>`;
  }
  box.innerHTML = html;
  layer.appendChild(box);
  setTimeout(() => box.remove(), 1100);
}

function statFx(side, up) {
  const layer = $id('fx');
  if (!layer) return;
  const { x, y } = spriteCenter(side);
  const box = document.createElement('div');
  box.className = `fx statfx ${up ? 'up' : 'down'}`;
  box.style.left = x + '%';
  box.style.top = y + '%';
  box.innerHTML = Array.from({ length: 7 }, (_, i) => `<i style="--ox:${((i - 3) * 2.6).toFixed(1)}cqw;animation-delay:${(i % 3) * 110}ms">${up ? '▲' : '▼'}</i>`).join('');
  layer.appendChild(box);
  restartClass($id('spr-' + side), up ? 'tint-up' : 'tint-down', 700);
  setTimeout(() => box.remove(), 1000);
}

// ---------- Poké Balls ----------
// The balls of Platinum, in img/balls: a strip of 8 frames of the ball rolling over (16x16 each; the first one is the ball
// at rest), and a picture of it open (16x24).
const BALLS = ['pokeball', 'greatball', 'ultraball', 'masterball'];
const ballUrl = (kind, open) => `img/balls/${BALLS.includes(kind) ? kind : 'pokeball'}${open ? '-open' : ''}.png`;
const ballPic = (kind, open = false) => `<i class="ball-pic ${open ? 'open' : ''}" style="background-image:url(${ballUrl(kind, open)})" aria-hidden="true"></i>`;
// A ball that flies in an arc from (sx, sy) to (tx, ty), rolling, in % of the arena. back: it rolls to the left.
function flyBall(kind, from, to, ms, back) {
  const ball = document.createElement('div');
  ball.className = `ball-throw fly ${back ? 'back' : ''}`;
  ball.innerHTML = ballPic(kind);
  const peak = Math.min(from.y, to.y) - 22;
  for (const [k, v] of Object.entries({ sx: from.x, sy: from.y, tx: to.x, ty: to.y, py: peak })) ball.style.setProperty('--' + k, v + '%');
  ball.style.setProperty('--dur', ms + 'ms');
  $id('fx').appendChild(ball);
  return ball;
}
function ballPop(x, y) {
  const pop = document.createElement('div');
  pop.className = 'ball-pop';
  pop.style.left = x + '%';
  pop.style.top = y + '%';
  $id('fx').appendChild(pop);
  setTimeout(() => pop.remove(), 500);
}

// Send-out: the ball flies to the platform and bursts open. kind: the ball this Pokémon was caught with.
async function throwBall(side, kind) {
  const spot = platformSpot(side);
  const to = isMine(side) ? { x: spot.x, y: Math.min(spot.y - 12, 78) } : { x: spot.x, y: spot.y - 8 };
  const from = isMine(side) ? { x: -4, y: 74 } : { x: 104, y: 16 };
  const ball = flyBall(kind, from, to, 480, !isMine(side));
  await sleep(480);
  Object.assign(ball.style, { left: to.x + '%', top: to.y + '%' });
  ball.classList.remove('fly');
  ball.innerHTML = ballPic(kind, true);
  ballPop(to.x, to.y);
  setTimeout(() => ball.remove(), 260);
}

// Catching: the ball flies at the wild Pokémon, pulls it in, drops onto the middle of the platform
// (the same spot for every Pokémon), wobbles, then clicks shut with stars or bursts open.
async function catchAnim(caught, shakes, kind = 'pokeball', critical = false, side = 'e') {
  const img = $id('spr-' + side);
  const target = spriteCenter(side), spot = platformSpot(side);
  const ball = flyBall(kind, { x: 8, y: 86 }, target, 520);
  await sleep(520);
  ball.classList.remove('fly');
  ball.style.left = target.x + '%';
  ball.style.top = target.y + '%';
  ball.innerHTML = ballPic(kind, true); // open while it pulls the Pokémon in
  restartClass(img, 'recall');
  await sleep(450);
  img.classList.add('gone');
  ball.innerHTML = ballPic(kind);
  if (critical) { ball.classList.add('rattle'); restartClass(ball, 'wobble', 600); await sleep(620); ball.classList.remove('rattle'); } // a critical capture rattles in the air first
  const rest = spot.y - (ball.offsetHeight / 2 / $id('arena').offsetHeight) * 100;
  ball.style.left = spot.x + '%';
  ball.style.setProperty('--ry', rest + '%');
  ball.classList.add('drop');
  await sleep(420);
  for (let i = 0; i < shakes; i++) { restartClass(ball, 'wobble'); await sleep(1100); } // a swing (.8s), then a still moment to hold your breath
  if (caught) {
    ball.classList.add('caught');
    const stars = document.createElement('div');
    stars.className = 'catch-stars';
    stars.style.left = spot.x + '%';
    stars.style.top = rest + '%';
    stars.innerHTML = [-1, 0, 1].map((i) => `<i style="--sx:${i * 5}cqw;--sy:${i === 0 ? -6 : -3.5}cqw;animation-delay:${(i + 1) * 60}ms">★</i>`).join('');
    $id('fx').appendChild(stars);
    setTimeout(() => stars.remove(), 1000);
    await sleep(700);
    setTimeout(() => ball.remove(), 3000);
  } else {
    ball.innerHTML = ballPic(kind, true);
    setTimeout(() => ball.remove(), 260);
    ballPop(spot.x, rest);
    img.classList.remove('recall', 'gone');
    restartClass(img, 'appear', 450);
    await sleep(420);
  }
}

async function sendOut(e) {
  const view = ui.battle.view, g = e.guise || null; // who a Pokémon with Illusion looks like
  view[e.side] = { mon: e.mon, hp: e.hp, max: e.max, dmax: e.tfId ? view[e.side].dmax : false, tfId: e.tfId || (g && g.id), tfLook: e.tfLook || (g && g.look), tfShiny: !!(g ? g.shiny : e.tfShiny), guise: g, confused: e.confused, stages: view[e.side].stages };
  if (!isMine(e.side)) markSeen((g || e.mon).id);
  const img = $id('spr-' + e.side);
  if (e.tfId) { // Transform: flash and swap
    const ready = picture(battleSpriteUrl(e.tfLook, isMine(e.side), null, e.tfShiny));
    restartClass(img, 'flash', 500);
    await sleep(220);
    await ready;
    setSprite(img, e.tfLook, isMine(e.side), null, e.tfShiny);
    updateInfo(e.side);
    if (view[e.side].mon._tera) await crystallize(e.side, view[e.side].mon._tera);
    await sleep(300);
    return;
  }
  img.classList.remove('faint', 'broken', 'appear', 'recall', 'shadowed', 'offscreen', 'subbed');
  img.classList.add('gone');
  const form = e.mon._mega ? MEGA_FORMS[e.mon._mega].form : null, look = g ? g.look : lookOf(e.mon), shiny = looksShiny(view[e.side]);
  await picture(battleSpriteUrl(look, isMine(e.side), form, shiny));
  setSprite(img, look, isMine(e.side), form, shiny);
  syncPad(e.side, e.mon);
  const crystal = e.mon._tera && crystallize(e.side, e.mon._tera);
  await throwBall(e.side, ballOf(e.mon));
  await crystal;
  img.classList.remove('gone');
  restartClass(img, 'appear', 450);
  updateInfo(e.side);
  $id('info-' + e.side).classList.remove('hidden');
  await sleep(420);
  if (shiny) await shinyFx(e.side);
}
// A shiny Pokémon comes out: stars twinkle around it (Fx.shiny).
async function shinyFx(side) {
  const B = ui.battle;
  if (!B) return;
  await Fx.perform(Fx.shiny, { user: side, target: across(side), onShow: (show) => { B.skip = () => show.skip(); } });
  B.skip = null;
}

// Tera glow stays with a Pokémon for the rest of the battle; Dynamax ends when it leaves.
function syncPad(side, mon) {
  const pad = $id('pad-' + side);
  if (!pad) return;
  pad.classList.toggle('tera', !!mon._tera);
  if (mon._tera) pad.style.setProperty('--tc', TYPE_COLORS[mon._tera]);
  pad.classList.remove('dmax');
}
// How much a Dynamaxed Pokémon grows: up to 1.8x for the foe (1.25x for yours, which is drawn bigger),
// less if its head would leave the top of the screen.
function dmaxScale(side, gmax) {
  const img = $id('spr-' + side), wrap = img.closest('.spr-wrap'), arena = $id('arena');
  const h = img.offsetHeight;
  if (!h) return 1.6;
  const floats = img.closest('.pad').classList.contains('floating');
  if (isMine(side)) { // yours is already drawn big, and a Gigantamax form has to stay below the foe's HP box
    if (!gmax) return 1.25;
    const bottom = wrap.getBoundingClientRect().bottom;
    return Math.max(1, Math.min(1.25, (bottom - foeBoxBottom()) / (bottom - img.getBoundingClientRect().top + (floats ? 2 * FLOAT_BOB * h : 0))));
  }
  const room = (wrap.getBoundingClientRect().bottom - arena.getBoundingClientRect().top - h * 0.04) / (h * (floats ? 1 + 2 * FLOAT_BOB + Math.max(0, parseFloat(img.style.getPropertyValue('--lift')) / 100 || 0) : 1));
  return Math.max(gmax ? 1 : 1.2, Math.min(ui.battle.b.double ? 1.4 : 1.8, room)); // less beside a partner
}
function fxBurst(side, cls, ms = 900) {
  const layer = $id('fx');
  if (!layer) return;
  const { x, y } = spriteCenter(side);
  const el = document.createElement('div');
  el.className = cls;
  el.style.left = x + '%';
  el.style.top = y + '%';
  layer.appendChild(el);
  setTimeout(() => el.remove(), ms);
  return el;
}
const WEATHER_ICON = { sun: '☀', rain: '☂', sand: '≋', hail: '❄', snow: '❅', desolateland: '☀', primordialsea: '☂', deltastream: '≈' };
// The primal weathers look like the usual ones, only stronger.
const WEATHER_LOOK = { desolateland: 'sun w-strong', primordialsea: 'rain w-strong', deltastream: 'wind' };
function showField(weather, terrain) {
  const w = $id('weather'), t = $id('terrain'), chip = $id('field-chip');
  if (!w) return;
  w.className = 'weather' + (weather ? ' w-' + (WEATHER_LOOK[weather] || weather) : '');
  t.className = 'terrain' + (terrain ? ' t-' + terrain : '');
  // Until the turn is over, a new weather or terrain shows all its turns, and what was there keeps the number it had.
  const old = ui.battle.view.effects || [], now = (key) => old.find((x) => x.key === key) || (WEATHER_LOOK[key] ? { key } : { key, turns: FIELD_TURNS });
  ui.battle.view.effects = [weather, terrain].filter(Boolean).map(now).concat(old.filter((x) => !WEATHER[x.key] && !TERRAIN[x.key]));
  showEffects();
}
// Everything active in the battle: weather, terrain and the rooms (no side), then each side's effects.
// turns: how many are left, the one about to be played included; layers: for spikes, which stay.
const SIDE_EFFECTS = ['reflect', 'lightscreen', 'auroraveil', 'tailwind', 'safeguard', 'mist', 'spikes', 'toxicspikes', 'stealthrock', 'stickyweb'];
function activeEffects(b) {
  const f = b.field, out = [];
  if (f.primal) out.push({ key: f.primal });
  else if (f.weather) out.push({ key: f.weather, turns: f.weatherTurns });
  if (f.terrain) out.push({ key: f.terrain, turns: f.terrainTurns });
  for (const key of ['trickroom', 'wonderroom', 'magicroom', 'gravity', 'watersport']) if (f[key]) out.push({ key, turns: f[key] });
  for (const side of ['p', 'e']) {
    const c = b.sides[side].cond;
    for (const key of SIDE_EFFECTS) {
      if (!c[key]) continue;
      if (key === 'spikes' || key === 'toxicspikes') out.push({ key, side, layers: c[key] });
      else out.push(key === 'stealthrock' || key === 'stickyweb' ? { key, side } : { key, side, turns: c[key] });
    }
  }
  return out;
}
const effectName = (key) => (WEATHER[key] || TERRAIN[key] || MOVES[key] || { name: T('Aurora Veil') }).name;
// The label in the scene: the first effects with their turns left. Tapping it opens the whole list.
function showEffects() {
  const chip = $id('field-chip'), list = ui.battle.view.effects;
  if (!chip) return;
  const short = (x) => `<span>${WEATHER_ICON[x.key] ? WEATHER_ICON[x.key] + ' ' : ''}${x.side === 'p' ? T('You: ') : x.side ? T('Foe: ') : ''}${effectName(x.key)}${x.turns ? ` <b>${x.turns}</b>` : ''}</span>`;
  chip.innerHTML = list.slice(0, 2).map(short).join('') + (list.length > 2 ? `<span>+${list.length - 2}</span>` : '');
  chip.setAttribute('aria-label', T('Active effects'));
  chip.classList.toggle('on', list.length > 0);
}
function effectsModal() {
  const { b } = ui.battle, list = activeEffects(b);
  if (!list.length) return;
  const left = (x) => (x.turns ? (x.turns === 1 ? T('1 turn left') : T`${x.turns} turns left`) : x.layers ? (x.layers === 1 ? T('1 layer') : T`${x.layers} layers`) : T('Stays'));
  const row = (x) => `<div class="effect"><div class="effect-head"><b>${WEATHER_ICON[x.key] ? WEATHER_ICON[x.key] + ' ' : ''}${effectName(x.key)}</b><span>${left(x)}</span></div>
    <p>${fieldInfo(x.key).join(T(' '))}${WEATHER[x.key] && b.weatherOff() ? ` <b>${T('It does nothing while a Pokémon with Cloud Nine or Air Lock is out.')}</b>` : ''}</p></div>`;
  const part = (title, items) => (items.length ? `<h3>${title}</h3>${items.map(row).join('')}` : '');
  modal({ title: T('Active effects'), dismissable: true, body: `<div class="effects">${part(T('Whole field'), list.filter((x) => !x.side))}${part(T('Your side'), list.filter((x) => x.side === 'p'))}${part(T("Foe's side"), list.filter((x) => x.side === 'e'))}</div>` });
}

// Newer-game style ability banner that slides out from the Pokémon's side.
async function abilityBanner(side, who, name) {
  const arena = $id('arena');
  if (!arena) return;
  side = side[0]; // the same place for both of a team
  arena.querySelectorAll('.ab-banner.' + side).forEach((x) => x.remove());
  const el = document.createElement('div');
  el.className = 'ab-banner ' + side;
  el.innerHTML = `<small>${T`${who}'s`}</small><b>${name}</b>`;
  arena.appendChild(el);
  await sleep(ui.battle && ui.battle.fast ? 300 : 750);
  el.classList.add('out');
  setTimeout(() => el.remove(), 400);
}

// How many times a move lands: its hits before the next attack.
function hitsAfter(events, e) {
  let n = 0;
  for (const x of events.slice(events.indexOf(e) + 1)) { if (x.t === 'attack') break; if (x.t === 'hit' && x.move === e.move) n++; }
  return n;
}
// Is a Pokémon standing in this spot of the scene?
const stands = (side) => { const img = $id('spr-' + side); return !!img && !img.matches('.gone, .faint, .recall'); };
// Who a move's animation goes for. In single battles always the other side. In double battles e.target are its targets and
// e.results what became of each: also are the others that react, shielded those that protected themselves.
function targetsOf(e, scene = false) {
  const other = across(e.side), foe = [other, other + '2'].find((s) => stands(s)) || other;
  if (!ui.battle.b.double) return { target: other };
  const all = (e.target || []).filter((s) => s !== e.side && (!scene || isMine(s) !== isMine(e.side)));
  if (!all.length) return { target: foe };
  const got = (what) => all.filter((s) => (e.results || {})[s] === what), hit = got('hit');
  if (all.length === 1 || !hit.length) return { target: all[0] };
  return { target: hit[0], also: hit.slice(1), shielded: got('blocked'), result: 'hit' };
}
// Plays a move's animation. e: a cue from the engine; o: { i, n, result }. A tap skips the long ones (Z-Moves, Max Moves and the rich ones in js/fx/rich.js).
async function moveFx(e, o = {}, script = Fx.scriptOf(e)) {
  if (!script) return;
  const B = ui.battle, at = targetsOf(e, Fx.isScene(e, script)), frontSide = [e.side, at.target].find(isMine) || 'p', now = $id('spr-' + frontSide)._sprite;
  await Fx.perform(script, { user: e.side, e, ...o, ...at, frontSide, weather: e.weather || B.view.weather,
    front: now && spriteUrl(now.id, false, now.shiny), onShow: (show) => { B.skip = () => show.skip(); } });
  B.skip = null;
}

// Shows a change of form as a scene (js/fx/forms.js), if there is one for it. next: the picture of its new look from the
// front; change(): makes the change on the battlefield, also when the scene is skipped; spot: where its Tera Jewel is.
// False: there is no scene.
async function formFx(e, next, change, spot) {
  const script = Fx.formOf(e), B = ui.battle, pad = $id('pad-' + e.side), now = $id('spr-' + e.side)._sprite;
  if (!script || !now || !next) return false;
  await Fx.perform(script, { user: e.side, target: targetsOf(e).target, e: { move: e.t }, looks: [spriteUrl(now.id, false, now.shiny), next], spot, caughtIn: ballOf(B.view[e.side].mon), onShow: (show) => { B.skip = () => show.skip(); },
    change: async () => { pad.classList.add('swift'); await change(); await sleep(50); pad.classList.remove('swift'); } });
  B.skip = null;
  return true;
}

// Big animations: a change of form, Z-Power, Z-Moves and Max Moves. The text box is empty while they play.
const bigShow = (e) => e.t === 'mega' || e.t === 'tera' || e.t === 'zpower' || (e.t === 'dmax' && e.on)
  || (e.t === 'attack' && e.big && e.result !== 'fail') || (e.t === 'protect' && e.kind === 'maxguard');

async function play(events) {
  const view = ui.battle.view;
  let multi = null; // a move that hits several times, while it does
  for (const e of events) {
    if (!ui.battle) return;
    if (bigShow(e)) setText('');
    switch (e.t) {
      case 'pause': await sleep(e.ms); break;
      case 'msg': await typeText(e.text); await wait(e.hold != null ? e.hold : 650); break;
      case 'reveal': {
        const { b } = ui.battle;
        for (const s of b.teamSpots('e')) {
          const mon = b.active(s);
          view[s] = { mon, hp: mon.hp, max: mon.stats.hp, dmax: false, tfId: null };
          $id('spr-' + s).classList.remove('shadowed');
          updateInfo(s);
          $id('info-' + s).classList.remove('hidden');
          restartClass($id('spr-' + s), 'cry', 600);
        }
        await sleep(350);
        for (const s of b.teamSpots('e')) if (b.active(s).shiny) await shinyFx(s);
        break;
      }
      case 'trainerOut': {
        const t = $id('trainer-e');
        if (t) { t.classList.add('leave'); await sleep(450); t.remove(); }
        break;
      }
      case 'send': await sendOut(e); break;
      case 'sends': await Promise.all(e.list.map(sendOut)); break; // both at once
      case 'swap': await swapPlaces(e.side, e.with); break;
      case 'hp': await animateHp(e.side, e.hp); break;
      case 'faint': {
        const img = $id('spr-' + e.side);
        if ($id('pad-' + e.side).classList.contains('tera')) await breakCrystal(e.side);
        img.classList.add('faint');
        await sleep(550);
        $id('info-' + e.side).classList.add('hidden');
        if (!isMine(e.side)) updateEnemyBalls();
        await sleep(200);
        break;
      }
      case 'recall': {
        restartClass($id('spr-' + e.side), 'recall');
        $id('info-' + e.side).classList.add('hidden');
        await sleep(450);
        break;
      }
      case 'attack': {
        const n = e.result === 'hit' ? hitsAfter(events, e) : 0;
        multi = n > 1 && !e.big && MOVES[e.move].hits ? { e, n, i: 0 } : null;
        if (!multi && e.result !== 'fail') await moveFx(e, { result: e.result });
        break;
      }
      case 'chargeup': await moveFx(e, {}, Fx.CHARGE[e.move]); break;
      case 'hit': {
        if (multi && multi.e.move === e.move) await moveFx(multi.e, { i: multi.i++, n: multi.n }); // each hit of Fury Swipes, Pin Missile...
        else if (FUTURE_MOVES[e.move]) await moveFx({ ...e, side: across(e.side), target: [e.side] }, {}, Fx.MOVES[e.move + '-hit']);
        else if (e.move === 'confusion' && e.mtype === 'Normal') await moveFx(e, {}, (f) => f.puff('U', { d: 320, sy: 0.9 }).icon('star', { at: 'Utop', s: 5, e: 'light', d: 420, move: 'spin' }).burst('U', 'normal', { n: 14 }).snd('hit'));
        restartClass($id('spr-' + e.side), 'hit', 600);
        if (e.eff > 1 || e.crit || e.big) restartClass($id('arena'), 'shake', 450);
        await sleep(e.big ? 520 : 380);
        break;
      }
      case 'mega': {
        const img = $id('spr-' + e.side), mon = view[e.side].mon, shiny = looksShiny(view[e.side]);
        if (Fx.formOf(e)) await picture(battleSpriteUrl(e.form, isMine(e.side), null, shiny));
        if (await formFx(e, spriteUrl(e.form, false, shiny), () => showForm(img, view[e.side], isMine(e.side), e.form))) break;
        fxBurst(e.side, 'fx-mega', 1300);
        await sleep(650);
        restartClass(img, 'flash', 500);
        setSprite(img, mon.id, isMine(e.side), e.form, shiny);
        await sleep(600);
        break;
      }
      case 'dmax': {
        const pad = $id('pad-' + e.side), img = $id('spr-' + e.side), now = view[e.side];
        if (e.on) {
          if (e.form) await picture(battleSpriteUrl(e.form, isMine(e.side), null, looksShiny(now)));
          const grow = async () => {
            if (e.form) await showForm(img, now, isMine(e.side), e.form); // Gigantamax: a form of its own
            pad.style.setProperty('--dscale', dmaxScale(e.side, !!e.form).toFixed(2));
            pad.classList.add('dmax');
            Object.assign(view[e.side], { hp: e.hp, max: e.max, dmax: true, gmax: !!e.form });
            updateInfo(e.side);
          };
          if (await formFx(e, spriteUrl(e.form || img._sprite.id, false, looksShiny(now)), grow)) break;
          fxBurst(e.side, 'fx-dmax', 1000);
          await sleep(300);
          if (e.form) restartClass(img, 'flash', 500);
          await grow();
          restartClass($id('arena'), 'shake', 450);
          await sleep(700);
        } else {
          pad.classList.remove('dmax');
          if (now.gmax) await showForm(img, now, isMine(e.side), null);
          Object.assign(view[e.side], { hp: e.hp, max: e.max, dmax: false, gmax: false });
          updateInfo(e.side);
          await sleep(500);
        }
        break;
      }
      case 'tera': {
        const pad = $id('pad-' + e.side), { id, url, head, shiny } = $id('spr-' + e.side)._sprite;
        pad.style.setProperty('--tc', TYPE_COLORS[e.type]);
        await Promise.race([teraSpriteUrl(url, e.type, head), sleep(5000)]);
        if (Fx.formOf(e)) {
          const look = await Promise.race([teraSpriteUrl(spriteUrl(id, false, shiny), e.type, HEAD_FRONT[id]), sleep(5000)]);
          if (await formFx(e, look && look.url, async () => { pad.classList.add('tera'); await crystallize(e.side, e.type); }, look && look.jewel)) break;
        }
        fxBurst(e.side, 'fx-tera', 1100).style.setProperty('--tc', TYPE_COLORS[e.type]);
        await sleep(450);
        restartClass($id('spr-' + e.side), 'flash', 500);
        pad.classList.add('tera');
        await crystallize(e.side, e.type);
        spawnFx(e.side, 'Ice', 12);
        await sleep(600);
        break;
      }
      case 'zpower': await moveFx({ side: e.side, move: 'zpower', mtype: 'Normal', big: true }, {}, Fx.zpowerOf(events.slice(events.indexOf(e)).find((x) => x.t === 'attack' && x.side === e.side))); break;
      case 'protect': if (e.kind === 'maxguard') await moveFx({ side: e.side, move: 'maxguard', mtype: 'Normal', big: true }); break;
      case 'field': view.weather = e.weather; showField(e.weather, e.terrain); await sleep(300); break;
      case 'form': { // Castform: a flash, and it looks different. unmask: the end of an Illusion
        const img = $id('spr-' + e.side), v = view[e.side];
        if (e.unmask) { Object.assign(v, { tfId: null, tfLook: null, tfShiny: false, guise: null }); if (!isMine(e.side)) markSeen(v.mon.id); }
        await picture(battleSpriteUrl(e.look, isMine(e.side), null, looksShiny(view[e.side])));
        restartClass(img, 'flash', 500);
        setSprite(img, e.look, isMine(e.side), null, looksShiny(view[e.side]));
        if (v.mon._tera) await crystallize(e.side, v.mon._tera);
        if (e.unmask) updateInfo(e.side);
        await sleep(450);
        break;
      }
      case 'ability': await abilityBanner(e.side, e.who, e.name); break;
      case 'judge': await judgeBoard(e); break;
      case 'stages': for (const s of ui.battle.b.spots) { view[s].stages = e[s]; showStages(s); } break;
      case 'stat': statFx(e.side, e.up); await sleep(550); break;
      case 'statusfx': {
        const type = { brn: 'Fire', psn: 'Poison', tox: 'Poison', par: 'Electric', frz: 'Ice', slp: 'sleep' }[e.s];
        spawnFx(e.side, type, 7);
        await sleep(450);
        break;
      }
      // Fly, Dig, Dive...: the user leaves the screen for a turn. A substitute makes it look like a decoy.
      case 'hide': $id('spr-' + e.side).classList.toggle('offscreen', !!e.on); await sleep(350); break;
      case 'sub': $id('spr-' + e.side).classList.toggle('subbed', !!e.on); await sleep(e.on ? 450 : 300); break;
      case 'catch': await catchAnim(e.caught, e.shakes, e.ball, e.critical, e.side); break;
      case 'refresh':
        for (const s of ui.battle.b.spots) {
          if (ui.battle.b.double && !e.hp[s]) continue; // nobody is there any more
          view[s].confused = e.confused[s];
          if (view[s].max !== e.max[s]) Object.assign(view[s], { hp: e.hp[s], max: e.max[s] }); // a level up
          updateInfo(s);
        }
        break;
    }
  }
}

function afterEvents() {
  if (!ui.battle) return;
  const b = ui.battle.b;
  if (b.state === 'over') { finishBattle(); return; }
  for (const s of b.spots) { ui.battle.view[s].stages = { ...b.sides[s].vol.stages }; showStages(s); }
  ui.battle.view.effects = activeEffects(b);
  showEffects();
  if (b.state === 'offer') { offerSwitch(); return; }
  ui.battle.spot = b.state === 'choose' ? 'p' : b.choosing;
  ui.battle.acts = {};
  if (b.double && b.state === 'choose') { nextChoice(); return; }
  // Recharging, the second turn of a two-turn move, or a move it's locked into (Outrage, Rollout):
  // there's nothing to choose, so the turn goes ahead by itself.
  const forced = b.state === 'choose' && b.forcedAction('p');
  if (forced) { doAction(forced); return; }
  const pick = b.state === 'forceSwitch' || b.state === 'pivot';
  ui.battle.menu = pick ? 'party' : 'main';
  if (b.state === 'forceSwitch') setText(T('Bring out which Pokémon?'));
  else if (b.state === 'pivot') setText(T('Switch to which Pokémon?'));
  else askAction();
  renderControls();
}
function askAction() {
  const { b, spot } = ui.battle, name = monName(b.active(spot));
  if (b.rules === 'arena') { setText(T`Turn ${b.arena.turn + 1} of ${ARENA_TURNS}. What will ${name} do?`); return; }
  if (b.rules === 'palace') { setText(T`${name} will choose its own move.`); return; }
  setText(T`What will ${name} do?`);
}

// ---------- Double battles: choosing for one Pokémon after the other ----------
// Goes on to the next of yours that can choose. Once everyone has something to do, the turn begins.
function nextChoice() {
  const B = ui.battle, { b, acts } = B;
  for (const s of b.teamSpots('p')) {
    if (!b.up(s) || acts[s]) continue;
    const forced = b.forcedAction(s);
    if (forced) { acts[s] = { ...forced, forced: true }; continue; }
    Object.assign(B, { spot: s, menu: 'main', moveSel: null, gimmick: null });
    askAction();
    renderControls();
    return;
  }
  doAction(acts);
}
// What was chosen: in a double battle it waits until both have something to do.
function choose(action) {
  const B = ui.battle;
  if (!B.b.double || B.b.state !== 'choose' || ['run', 'forfeit'].includes(action.type)) return doAction(action);
  B.acts[B.spot] = action;
  nextChoice();
}
// The first Pokémon's choice, while the second one chooses, or null. It can be taken back unless it had no choice.
function firstChoice() { const { spot, acts } = ui.battle; return spot === 'p2' && acts.p && !acts.p.forced ? acts.p : null; }
// How many of an item are left to use, without the one the first Pokémon's turn is for.
function itemsLeft(k) { const { b, acts } = ui.battle; return b.bag[k] - (acts.p && acts.p.item === k ? 1 : 0); }
// Gold: the HP box of the one who chooses. Red: the target it could get (aim).
function markBoxes(aim) {
  const { b, spot, menu } = ui.battle;
  if (!b.double) return;
  for (const s of b.spots) {
    $id('info-' + s).classList.toggle('now', s === spot && ['main', 'fight', 'bag', 'aim'].includes(menu));
    $id('info-' + s).classList.toggle('aim', s === aim && menu === 'aim');
  }
}
// Ally Switch: two partners cross over and are each other's place from then on.
async function swapPlaces(a, c) {
  const view = ui.battle.view, pads = [a, c].map((s) => $id('pad-' + s)), wraps = pads.map((p) => p.querySelector('.spr-wrap'));
  const x = wraps.map((w) => w.getBoundingClientRect().left);
  wraps.forEach((w, i) => { w.style.transition = 'translate .45s ease-in-out'; w.style.translate = `${(x[1 - i] - x[i]).toFixed(1)}px 0`; });
  await sleep(470);
  wraps.forEach((w) => { w.style.transition = ''; w.style.translate = ''; });
  const boxes = wraps.map((w) => w.firstElementChild), looks = pads.map((p) => ({ cls: ['floating', 'tera', 'dmax'].filter((k) => p.classList.contains(k)), css: ['--tc', '--dscale'].map((k) => [k, p.style.getPropertyValue(k)]) }));
  wraps[0].append(boxes[1]); wraps[1].append(boxes[0]);
  pads.forEach((p, i) => {
    const look = looks[1 - i], img = p.querySelector('.bsprite');
    img.id = 'spr-' + [a, c][i];
    for (const k of ['floating', 'tera', 'dmax']) p.classList.toggle(k, look.cls.includes(k));
    for (const [k, v] of look.css) p.style.setProperty(k, v);
    fitSprite(img);
  });
  [view[a], view[c]] = [view[c], view[a]];
  updateInfo(a); updateInfo(c);
}

// Easy mode: the trainer's Pokémon fainted, and you may switch before the next one comes.
function offerSwitch() {
  ui.battle.menu = 'offer';
  setText(T('Will you switch your Pokémon?'));
  renderControls();
}

async function doAction(action) {
  ui.battle.menu = 'busy';
  ui.battle.moveSel = null;
  renderControls();
  markBoxes();
  // Smart trainers think for a moment (longer on slow phones), so the tap shows first.
  if (ui.battle.b.trainer && ui.battle.b.trainer.smart) await new Promise((r) => setTimeout(r, 30));
  const events = ui.battle.b.turn(action);
  await play(events);
  afterEvents();
}

// ---------- Controls ----------
function setMode(mode) { const el = $id('bbottom'); if (el) el.className = 'battle-bottom mode-' + mode; }

// The move a slot will use with the chosen gimmick (Z-Move / Max Move), for labels and the info panel.
function shownMove(i) {
  const { b, gimmick, spot } = ui.battle;
  return b.moveFor(spot, i, gimmick === 'z' || gimmick === 'dmax' ? gimmick : null);
}
// How well the move works on a foe, as in the official games: [class, symbol, words], or null when there's nothing to say.
function moveEffect(i, foe = 'e') {
  const eff = ui.battle.b.moveHint(i, ui.battle.gimmick, ui.battle.spot, foe);
  if (eff === null) return null;
  return eff === 0 ? ['none', '✕', T('No effect')] : eff > 1 ? ['super', '◎', T('Super effective')] : eff < 1 ? ['weak', '△', T('Not very effective')] : ['normal', '○', T('Effective')];
}
// The line under a move's name: how well it works on the foe, or on each of the two by name.
function effectHtml(i) {
  const { b, spot } = ui.battle, foes = b.foes(spot).filter((s) => b.up(s)).sort();
  if (foes.length < 2) {
    const eff = moveEffect(i, foes[0]);
    return [eff ? eff[0] : '', eff ? ` <i class="sign" aria-hidden="true">${eff[1]}</i> ${eff[2]}` : ''];
  }
  const each = foes.map((s) => [moveEffect(i, s), b.shownName(s)]).filter(([eff]) => eff);
  return ['pair', each.map(([eff, name]) => `<span class="${eff[0]}" title="${eff[2]}"><i class="sign" aria-hidden="true">${eff[1]}</i>${name}<span class="sr-only"> ${eff[2]}</span></span>`).join('')];
}
// Who a move hits, when that's more than one.
function reachText(mv) {
  const { b, spot } = ui.battle;
  if (!b.double || !b.hitsMany(spot, mv)) return '';
  return mv.spread === 'all' && b.up(b.ally(spot)) ? T('Hits both foes and your partner') : T('Hits both foes');
}
// The panel next to the moves. i = null: nothing picked yet, -1: Struggle.
function moveInfoHtml(i) {
  const { b, spot } = ui.battle;
  if (i === null) return `<div class="mi-desc">${T('Tap a move to read what it does. Tap it again to use it.')}</div>`;
  if (i < 0) return `<div class="mi-sub">${T('No moves left to use!')}</div><div class="mi-desc">${moveDesc('struggle')}</div>`;
  const slot = b.movesOf(spot)[i];
  const base = MOVES[slot.id];
  const mv = shownMove(i);
  const eff = b.double ? null : moveEffect(i), hint = eff && eff[0] !== 'normal' ? eff[2] : reachText(mv);
  const block = b.moveBlock(spot, i);
  const pow = mv.fixed ? T('Lv dmg') : mv.pow ? T`Pow ${mv.pow}` : T('Pow varies');
  const what = catIcon(mv.cat) + ' ' + (mv.cat === 'X' ? T('Status') : `${mv.cat === 'P' ? T('Physical') : T('Special')} · ${pow}`);
  return `<div class="mi-row"><span>${T('TYPE/')}<b>${typeName(mv.type).toUpperCase()}</b></span><span>PP <b class="${slot.pp <= base.pp / 4 ? 'low' : ''}">${slot.pp}/${base.pp}</b></span></div>
    <div class="mi-sub">${what}${hint ? ` · <em>${hint}</em>` : ''}${block && block !== 'pp' ? ` · <b class="low">✕ ${T(BLOCK_TEXT[block])}</b>` : ''}</div>
    <div class="mi-desc">${moveDesc(mv)}${moveDesc(mv, true) === moveDesc(mv) ? '' : ` <button class="mi-more" data-bact="movemore" data-idx="${i}">${T('Details')}</button>`}</div>`;
}
// Marks a move button as picked and shows its description (without redrawing, so the keyboard focus stays).
function showMove(i) {
  document.querySelectorAll('.gba-btn.move').forEach((el) => {
    const on = +el.dataset.idx === ui.battle.moveSel;
    el.classList.toggle('picked', on);
    el.setAttribute('aria-pressed', on);
  });
  const box = $id('move-info');
  if (box) { box.innerHTML = moveInfoHtml(i); box.scrollTop = 0; }
}
const GIMMICK_LABEL = { mega: 'MEGA EVOLVE', z: 'Z-MOVE', dmax: 'DYNAMAX', tera: 'TERASTALLIZE' };

function renderControls() {
  const el = $id('bctrl');
  if (!el) return;
  const { b, menu, opts, spot } = ui.battle;
  markBoxes();
  const back = `<button class="gba-btn back" data-bact="back">${T('Back')}</button>`;
  if (menu === 'busy') { setMode('busy'); el.innerHTML = ''; return; }
  if (menu === 'main') {
    setMode('cmd');
    el.innerHTML = `<div class="cmd-box">
      <button class="gba-btn" data-bact="fight">${T('FIGHT')}</button>
      <button class="gba-btn" data-bact="bag" ${opts.tower ? 'disabled' : ''}>${T('BAG')}</button>
      <button class="gba-btn" data-bact="party">${T('POKéMON')}</button>
      ${firstChoice() ? `<button class="gba-btn" data-bact="undo">${T('BACK')}</button>` : b.kind === 'trainer' ? T('<button class="gba-btn" data-bact="forfeit" title="Give up this battle. It counts as a loss.">FORFEIT</button>')
        : T('<button class="gba-btn" data-bact="run">RUN</button>')}
    </div>`;
  } else if (menu === 'offer') {
    setMode('cmd');
    el.innerHTML = `<div class="cmd-box offer">
      <button class="gba-btn" data-bact="party">${T('YES')}</button>
      <button class="gba-btn" data-bact="stay">${T('NO')}</button>
    </div>`;
  } else if (menu === 'fight') {
    setMode('fight');
    const moves = b.movesOf(spot), first = firstChoice();
    const anyPP = b.usableMoves(spot).length > 0; // otherwise the only choice is Struggle
    const gims = anyPP && !(first && first.gimmick) ? b.gimmicksFor(spot) : []; // one for the whole team
    if (!gims.includes(ui.battle.gimmick)) ui.battle.gimmick = null;
    const sel = ui.battle.gimmick;
    const picked = ui.battle.moveSel;
    const pickAttr = (i) => `aria-pressed="${picked === i}" data-bact="move" data-idx="${i}"`;
    const gimBtns = gims.map((g) => `<button class="gim-btn g-${g} ${sel === g ? 'on' : ''}" data-bact="gimmick" data-g="${g}"
      ${g === 'tera' ? `style="--tc:${TYPE_COLORS[teraTypeOf(b.active(spot))]}"` : ''}>${T(g === 'dmax' && gmaxOf(b.active(spot)) ? 'GIGANTAMAX' : GIMMICK_LABEL[g])}${g === 'tera' ? ` ◆\u00a0${typeName(teraTypeOf(b.active(spot))).toUpperCase()}` : ''}</button>`).join('');
    el.innerHTML = `<div class="move-box ${sel ? 'sel-' + sel : ''}">${anyPP ? moves.map((slot, i) => {
      const mv = shownMove(i);
      const noZ = sel === 'z' && !mv.z;
      const block = b.moveBlock(spot, i), off = !!block && block !== 'pp';
      const [cls, eff] = off || noZ ? ['', ''] : effectHtml(i);
      // A move that can't be used is only greyed out, so its description can still be read.
      return `<button class="gba-btn move ${mv.z || mv.max ? 'power' : ''} ${picked === i ? 'picked' : ''}" style="--c:${TYPE_COLORS[mv.type]}" ${pickAttr(i)} ${slot.pp <= 0 || noZ || off ? 'aria-disabled="true"' : ''} ${off ? `title="${T(BLOCK_TEXT[block])}"` : ''}>${mv.name.toUpperCase()}${off ? ' ✕' : ''}<small class="mv-eff ${cls}">${eff}</small></button>`;
    }).join('')
      : `<button class="gba-btn move ${picked === -1 ? 'picked' : ''}" style="--c:#888" ${pickAttr(-1)}>${T('STRUGGLE')}</button>`}<div class="gim-row">${back}${gimBtns}</div></div>
      <div class="move-info" id="move-info" aria-live="polite">${moveInfoHtml(picked)}</div>`;
  } else if (menu === 'aim') { // who the picked move goes for
    setMode('fight mode-aim');
    const i = ui.battle.moveSel, can = b.targetChoices(spot, shownMove(i));
    const target = (s) => {
      const mine = isMine(s), mon = (!mine && b.sides[s].vol.guise) || b.active(s), eff = mine ? null : moveEffect(i, s);
      if (!b.up(s)) return '<span></span>';
      const note = s === spot ? T('Uses the move') : mine ? T('Your partner') : eff ? `<i class="sign" aria-hidden="true">${eff[1]}</i> ${eff[2]}` : '';
      return `<button class="gba-btn aim-btn ${mine ? 'own' : 'foe'}" data-bact="aim" data-side="${s}" ${can.includes(s) ? '' : 'disabled'}>${partySprite(mon, 'mini')}<span class="aim-text"><b>${shinyStar(mon)}${mine ? monName(mon) : b.shownName(s)}</b><small class="mv-eff ${eff ? eff[0] : ''}">${note}</small></span></button>`;
    };
    el.innerHTML = `<div class="aim-box">${['e', 'e2', 'p', 'p2'].map(target).join('')}${back}</div>
      <div class="move-info" id="move-info" aria-live="polite">${moveInfoHtml(i)}</div>`;
  } else if (menu === 'bag') {
    setMode('list');
    el.innerHTML = `<div class="list-box bag" id="battle-bag">${battleBag()}</div><div class="list-foot">${usableItems().length ? searchBox('battle', T('Search items')) : ''}${back}</div>`;
  } else if (menu === 'party') {
    setMode('list');
    const forced = b.state === 'forceSwitch' || b.state === 'pivot';
    const trapped = !canLeave(b);
    el.innerHTML = `<div class="list-box party">${b.sides.p.party.map((m, i) => {
      const isActive = isOut(i);
      return `<button class="gba-btn item partyrow ${m.hp <= 0 ? 'fainted' : ''} ${canSend(i) ? '' : 'off'}" data-bact="pick" data-idx="${i}">
        ${partySprite(m, 'mini')}<span class="pr-main"><span class="pr-text"><b ${monName(m).length > 11 ? 'class="long"' : ''}>${shinyStar(m)}${monName(m)}</b><span class="pr-state"><small>Lv${m.level}</small>${koLabel(m) || statusChip(m.status)}${isActive ? T(' <em>in battle</em>') : isComing(i) ? T(' <em>comes in</em>') : ''}</span></span>
        <span class="pr-hp">${hpBar(m.hp, m.stats.hp)}<small>${m.hp}/${m.stats.hp}</small></span></span></button>`;
    }).join('')}</div>${trapped ? `<div class="list-foot"><p class="trap-note">${trapText(b)}</p>${back}</div>` : forced ? '' : back}`;
  }
}

// Your party in battle: a tap on a Pokémon opens its info, with a button to send it out.
const canLeave = (b) => ['forceSwitch', 'pivot', 'offer'].includes(b.state) || !b.trapped(ui.battle.spot);
const isOut = (i) => { const { b } = ui.battle; return b.teamSpots('p').some((s) => b.sides[s].active === i && (!b.double || b.up(s))); };
const isComing = (i) => { const { acts, spot } = ui.battle; return spot === 'p2' && !!acts.p && acts.p.type === 'switch' && acts.p.idx === i; }; // the first Pokémon already switches to it
function canSend(i) { const { b } = ui.battle; return b.sides.p.party[i].hp > 0 && !isOut(i) && !isComing(i) && canLeave(b); }

// The Bag in battle: what you can use now, in groups that open with a tap (ui.folds), or what matches the search.
const usableItems = () => Object.keys(ui.battle.b.bag).filter((k) => itemsLeft(k) > 0 && ['ball', 'heal', 'cure', 'revive'].includes(ITEMS[k].kind) &&
  (ITEMS[k].kind !== 'ball' || ui.battle.b.kind === 'wild'));
function battleBag() {
  const usable = usableItems(), found = findItems(usable, ui.search.battle);
  if (!found.length) return usable.length ? `<p class="muted">${T('Nothing found.')}</p>` : T('<p class="muted">No usable items.</p>');
  const finding = !!plain(ui.search.battle), noAim = !ui.battle.b.canThrow();
  const group = (key, title, list) => {
    if (!list.length) return '';
    const open = finding || !!ui.folds[key], rows = list.map((k) => `<button class="gba-btn item" data-bact="item" data-item="${k}" ${noAim && ITEMS[k].kind === 'ball' ? 'disabled' : ''}><b>${itemPic(k)}${ITEMS[k].name}</b><span>×${itemsLeft(k)}</span><small>${ITEMS[k].desc}</small></button>`).join('');
    return `<section class="fold ${open ? 'open' : ''}">${finding ? '' : `<h3><button class="fold-btn" data-bact="fold" data-key="${key}" aria-expanded="${open}"><span>${title}</span></button></h3>`}${noAim && key === 'battle-balls' ? `<p class="muted no-aim">${T("You can't aim while two wild Pokémon are there.")}</p>` : ''}<div class="fold-body">${rows}</div></section>`;
  };
  return group('battle-balls', T('Poké Balls'), found.filter((k) => ITEMS[k].kind === 'ball')) + group('battle-medicine', T('Medicine'), found.filter((k) => ITEMS[k].kind !== 'ball'));
}

// Why your Pokémon can't switch out.
function trapText(b) {
  if (b.rules === 'arena') return T("You can't switch in this tent.");
  const { spot } = ui.battle, v = b.sides[spot].vol, name = monName(b.active(spot));
  if (v.ingrain) return T`${name} has put down roots and can't switch out!`;
  if (v.bound) return T`${name} is trapped and can't switch out!`;
  if (v.blocked) return T`${name} can't escape!`;
  const by = b.foes(spot).filter((s) => b.up(s)).map((s) => b.ab(s)).find((a) => ['shadowtag', 'arenatrap', 'magnetpull'].includes(a)) || b.ab(b.foe(spot));
  return T`${name} can't switch out because of the foe's ${ABILITIES[by].name}!`;
}

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-bact]');
  if (!btn || btn.disabled || !ui.battle || ui.battle.menu === 'busy') return;
  const act = btn.dataset.bact;
  if (act === 'fold') { ACT.fold(btn.dataset, btn); return; }
  if (act === 'gimmick') {
    ui.battle.gimmick = ui.battle.gimmick === btn.dataset.g ? null : btn.dataset.g;
    if (ui.battle.gimmick === 'tera') { // start making its crystal sprite, so it's ready in time
      const { id, url, head, shiny } = $id('spr-' + ui.battle.spot)._sprite, type = teraTypeOf(ui.battle.b.active(ui.battle.spot));
      teraSpriteUrl(url, type, head);
      if (Fx.formOf({ t: 'tera', type })) teraSpriteUrl(spriteUrl(id, false, shiny), type, HEAD_FRONT[id]); // from the front, for its scene
    }
    renderControls();
    return;
  }
  if (act === 'effects') { effectsModal(); return; }
  if (act === 'stats') { if (!btn.classList.contains('hidden')) stagesModal(btn.dataset.side); return; }
  if (act === 'stay') return doAction({ type: 'stay' });
  if (act === 'pick') {
    const i = +btn.dataset.idx, { b } = ui.battle, mon = b.sides.p.party[i], name = monName(mon);
    const note = mon.hp <= 0 ? T`${name} can't battle any more.` : isOut(i) ? T`${name} is already in battle.` : isComing(i) ? T`${name} is about to come in.` : canLeave(b) ? '' : trapText(b);
    const types = `<div class="mc-types">${matchupHtml(b.matchups(b.teamSpots('p').find((s) => b.sides[s].active === i) || 'p', i))}</div>`;
    const go = await modal({ body: monCard(mon, -1, true, types), note, dismissable: true, pinned: true,
      buttons: [{ label: T('Send out'), value: true, cls: 'primary', disabled: !canSend(i) }, { label: T('Cancel'), value: null }] });
    if (!go || !ui.battle || ui.battle.menu !== 'party') return;
    return choose({ type: 'switch', idx: i });
  }
  if (act === 'back' && ui.battle.b.state === 'offer') { offerSwitch(); return; }
  if (act === 'back' && ui.battle.menu === 'aim') { ui.battle.menu = 'fight'; renderControls(); return; }
  if (act === 'back') { ui.battle.gimmick = null; ui.battle.menu = 'main'; askAction(); renderControls(); return; }
  if (act === 'undo') { ui.battle.acts = {}; nextChoice(); return; } // the first Pokémon chooses again
  if (act === 'aim') return choose({ type: 'move', idx: ui.battle.moveSel, gimmick: ui.battle.gimmick, target: btn.dataset.side });
  if (act === 'fight' && ui.battle.b.rules === 'palace') return doAction({ type: 'move', idx: 0 }); // it picks by itself
  if (act === 'fight' || act === 'bag' || act === 'party') { ui.battle.moveSel = null; ui.search.battle = ''; ui.battle.menu = act; renderControls(); return; }
  if (act === 'run') return doAction({ type: 'run' });
  if (act === 'forfeit') {
    const league = ui.battle.opts.bg.includes('league'), { tower, tent, pwt, bridge, noLoss } = ui.battle.opts;
    const ok = await confirmModal(T('Forfeit the battle?'), `<p>${tent ? T('It counts as a loss, so your visit to the tent ends.') : pwt ? T('It counts as a loss, so you are out of the tournament.') : tower ? T('It counts as a loss, so your streak ends.') : noLoss ? T('It counts as a loss. Your team is healed.') : T`It counts as a loss: you lose ${money(lossMoney())} and your team is healed.`}</p>
      ${league ? T('<p>This also ends your League run.</p>') : bridge ? T('<p>This also ends your run on the bridge, and its prize is gone.</p>') : ui.battle.opts.run ? T('<p>This also ends your run against the Ace Trainers.</p>') : ''}`, T('Forfeit'), T('Keep battling'));
    if (!ok || !ui.battle || ui.battle.menu === 'busy') return;
    return doAction({ type: 'forfeit' });
  }
  if (act === 'move') { // the first tap picks the move and shows what it does, the second one uses it
    const idx = +btn.dataset.idx, gimmick = ui.battle.gimmick;
    if (ui.battle.moveSel !== idx) { ui.battle.moveSel = idx; showMove(idx); return; }
    if (btn.getAttribute('aria-disabled') === 'true') return;
    const targets = idx < 0 ? [] : ui.battle.b.targetChoices(ui.battle.spot, shownMove(idx));
    if (targets.length > 1) { ui.battle.menu = 'aim'; renderControls(); return; }
    ui.battle.gimmick = null;
    return choose({ type: 'move', idx, gimmick, ...(targets.length ? { target: targets[0] } : {}) });
  }
  if (act === 'movemore') { // the move's full text
    const mv = shownMove(+btn.dataset.idx);
    modal({ title: mv.name, body: `<p>${moveDesc(mv, true)}</p>`, dismissable: true });
    return;
  }
  if (act === 'item') {
    const id = btn.dataset.item;
    const item = ITEMS[id];
    if (item.kind === 'ball') return choose({ type: 'ball', item: id });
    const filter = item.kind === 'revive' ? (m) => m.hp <= 0
      : item.kind === 'cure' ? (m) => m.hp > 0 && (!!m.status || (item.confusion && ui.battle.b.teamSpots('p').some((s) => ui.battle.b.active(s) === m && ui.battle.b.sides[s].vol.confused)))
      : (m) => m.hp > 0 && m.hp < m.stats.hp;
    const idx = await pickPartyMember(T`Use ${item.name} on…`, filter);
    if (idx === null) return;
    return choose({ type: 'item', item: id, target: idx });
  }
});
// The target's HP box glows red while its button is pointed at.
for (const type of ['pointerover', 'focusin']) document.addEventListener(type, (e) => {
  if (ui.battle && ui.battle.menu === 'aim' && e.target.closest) markBoxes((e.target.closest('.aim-btn:not(:disabled)') || { dataset: {} }).dataset.side);
});

document.addEventListener('keydown', (e) => {
  const box = e.target.closest && e.target.closest('.infobox[data-bact]');
  if (box && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); box.click(); }
});

// ---------- End of battle ----------
async function finishBattle() {
  const { b, opts, startLevels } = ui.battle;
  const result = b.result;
  const lines = [];
  if (result === 'caught' && opts.contest) {
    const mon = b.active(b.teamSpots('e').find((s) => b.up(s)) || 'e');
    delete mon._fainted;
    if (!opts.contest.catches.includes(mon)) opts.contest.catches.push(mon);
    lines.push(T`You caught ${monName(mon)} for the contest!`);
  } else if (result === 'caught') {
    const mon = b.active(b.teamSpots('e').find((s) => b.up(s)) || 'e');
    delete mon._fainted;
    markCaught(mon.id, mon.shiny);
    if (S.party.length < 6) { S.party.push(mon); lines.push(T`${monName(mon)} joined your party!`); }
    else { S.pc.push(mon); lines.push(T`Your party is full. ${monName(mon)} was sent to the PC.`); }
    if (S.autoHeal) healMon(mon); // also when it goes to the PC
    if (mon.id === ROTOM && !ownsItem('rotomcatalog')) { giveItem('rotomcatalog'); lines.push(T`You also found the ${ITEMS.rotomcatalog.name}!`); }
  } else if (result === 'win' && opts.trainer) {
    S.money += opts.trainer.reward;
    lines.push(opts.raid ? T`You beat the Terastallized ${opts.trainer.title}!` : T`You defeated ${opts.trainer.title}!`);
    if (opts.trainer.reward > 0) lines.push(T`You got ${money(opts.trainer.reward)} for winning!`);
  } else if (result === 'lose' && opts.tower) {
    lines.push(T`You lost to ${opts.trainer.title}.`);
  } else if (result === 'lose') {
    const lost = opts.noLoss ? 0 : lossMoney();
    S.money -= lost;
    S.party.forEach(healMon);
    if (opts.noLoss) lines.push(b.forfeited ? T('You forfeited the battle.') : T('You blacked out!'));
    else lines.push(b.forfeited ? T`You forfeited and dropped ${money(lost)}...` : T`You blacked out and dropped ${money(lost)}...`);
    lines.push(T('You rushed back to the Pokémon Center. Your team is healed.'));
  }
  if (b.payDay && result !== 'lose' && !opts.tower) { S.money += b.payDay; lines.push(T`You picked up ${money(b.payDay)}!`); }
  b.revertAll(); // Mega forms, Dynamax and Tera end with the battle
  // Pickup: a Pokémon holding nothing may find an item after a battle (10%).
  if (result !== 'lose' && !opts.tower && !opts.contest) {
    for (const mon of S.party) {
      if (abilityOf(mon) === 'pickup' && !mon.item && RNG.chance(10)) {
        mon.item = RNG.pick(pickupPool());
        lines.push(T`${monName(mon)} picked up a ${ITEMS[mon.item].name}!`);
      }
      // Honey Gather: 5% for every ten levels. The Honey is sold at once.
      if (abilityOf(mon) === 'honeygather' && !mon.item && RNG.chance(5 * Math.ceil(mon.level / 10))) {
        S.money += HONEY_PRICE;
        lines.push(T`${monName(mon)} gathered some Honey. You sold it for ${money(HONEY_PRICE)}!`);
      }
    }
  }
  setMode('busy');
  for (const text of lines) { await typeText(text); showMore(true); await wait(1100); }

  // Moves that need a choice, then evolutions for anything that leveled up.
  if (result !== 'lose' && !opts.tower) {
    for (const { mon, move } of b.pendingLearn) await learnMoveFlow(mon, move);
    for (const mon of [...S.party]) {
      if (!startLevels.has(mon.uid) || mon.level === startLevels.get(mon.uid)) continue; // only who fought can have leveled up
      if (mon.item && ITEMS[mon.item].noEvolve) continue; // an Everstone stops it, with no question asked
      const to = levelEvolution(mon);
      if (to) await evolveFlow(mon, to);
    }
  }
  if (S.autoHeal && !opts.tower && !opts.contest) S.party.forEach(healMon);
  const battle = ui.battle;
  ui.battle = null;
  saveGame();
  const tookOver = battle.opts.onEnd ? await battle.opts.onEnd(result) : false;
  if (!tookOver) { ui.screen = 'hub'; render(); }
}
