// Battle screen in the style of FireRed/LeafGreen: drawn backdrops and platforms, sliding intro,
// Poké Ball send-outs, typewriter text, type-based move effects, and the classic command boxes.

const BATTLE_BG = {
  route1: 'grass', viridian: 'forest', mtmoon: 'cave', cerulean: 'grass', rocktunnel: 'cave', vermilion: 'water',
  celadon: 'grass', tower: 'night', safari: 'grass', powerplant: 'night', seafoam: 'water', cinnabar: 'night',
  victory: 'cave', ceruleancave: 'cave', gym: 'gym', league: 'league',
};
const $id = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// opts: { kind: 'wild'|'trainer', enemy: [mons], trainer: {title, sprite, reward, intro}, bg, onEnd(result) => bool (true = it took over) }
function startBattle(opts) {
  const b = new Battle({ kind: opts.kind, playerParty: S.party, enemyParty: opts.enemy, trainer: opts.trainer, bag: S.bag, keys: playerKeys() });
  b.keepForms = true; // reverted in finishBattle, after the last messages
  const startLevels = new Map(S.party.map((m) => [m.uid, m.level]));
  ui.screen = 'battle';
  ui.battle = { b, opts, startLevels, menu: 'busy', skip: null, view: { p: {}, e: {} }, moveHover: 0, gimmick: null };
  markSeen(opts.enemy[0].id);
  renderBattle();
  const lead = b.active('p');
  const intro = [{ t: 'pause', ms: 950 }]; // platforms slide in
  if (opts.kind === 'wild') {
    const p = POKEMON[opts.enemy[0].id];
    intro.push({ t: 'reveal' });
    intro.push({ t: 'msg', text: p.legendary ? `The legendary ${p.name} appeared!` : `A wild ${p.name} appeared!` });
  } else {
    intro.push({ t: 'msg', text: opts.trainer.intro || `${opts.trainer.title} would like to battle!` });
    intro.push({ t: 'trainerOut' });
    intro.push({ t: 'msg', text: `${opts.trainer.title} sent out ${monName(opts.enemy[0])}!`, hold: 150 });
    intro.push({ t: 'send', side: 'e', mon: opts.enemy[0] });
  }
  intro.push({ t: 'msg', text: `Go! ${monName(lead)}!`, hold: 150 });
  intro.push({ t: 'send', side: 'p', mon: lead });
  play(intro).then(() => play(b.start())).then(afterEvents); // then abilities like Intimidate and Drought
}

function renderBattle() {
  const { opts, b } = ui.battle;
  const bg = BATTLE_BG[opts.bg] || 'grass';
  const wildMon = opts.kind === 'wild' ? opts.enemy[0] : null;
  $id('app').innerHTML = `
    <div class="battle">
      <div class="arena" id="arena">
        ${backdropSvg(bg)}
        <div class="pad enemy intro" id="pad-e">${platformSvg(bg)}
          <div class="float-shadow"></div>
          <div class="spr-wrap"><div class="float-box"><img id="spr-e" class="bsprite ${wildMon ? 'shadowed' : 'gone'}" alt="" crossorigin="anonymous"></div></div>
          ${opts.kind === 'trainer' && opts.trainer.sprite ? `<img id="trainer-e" class="trainer-spr" src="${opts.trainer.sprite}" alt="" onerror="this.remove()">` : ''}
        </div>
        <div class="pad player intro" id="pad-p">${platformSvg(bg)}
          <div class="float-shadow"></div>
          <div class="spr-wrap"><div class="float-box"><img id="spr-p" class="bsprite back gone" alt="" crossorigin="anonymous"></div></div>
        </div>
        <div class="terrain" id="terrain"></div>
        <div class="weather" id="weather"></div>
        <div class="field-chip" id="field-chip"></div>
        <div class="infobox enemy hidden" id="info-e"></div>
        <div class="infobox player hidden" id="info-p"></div>
        ${opts.kind === 'trainer' ? `<div class="enemy-balls" id="balls-e">${b.sides.e.party.map(() => '<span class="pball"></span>').join('')}</div>` : ''}
        <div class="fx-layer" id="fx"></div>
      </div>
      <div class="battle-bottom mode-busy" id="bbottom">
        <div class="textbox" id="btext"><span id="btext-inner"></span><span class="more" id="bmore">▼</span></div>
        <div class="controls" id="bctrl"></div>
      </div>
    </div>`;
  const skip = () => ui.battle && ui.battle.skip && ui.battle.skip();
  $id('btext').addEventListener('click', skip);
  $id('arena').addEventListener('click', skip);
  for (const img of document.querySelectorAll('.bsprite')) {
    img.onerror = () => img.classList.add('broken');
    img.addEventListener('load', () => fitSprite(img));
  }
  if (wildMon) setSprite($id('spr-e'), wildMon.id, false);
}

// ---------- Sprite fitting ----------
// Gen 3 sprites sit in a 64x64 frame with a different amount of empty space
// around each Pokémon. Measure the visible pixels once per sprite and shift
// the image so the Pokémon's feet land on the platform and it is centred.
const spriteFit = new Map();
function measureSprite(img) {
  const w = img.naturalWidth, h = img.naturalHeight;
  if (!w || !h) return null;
  try {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, w, h).data;
    let minX = w, maxX = -1, minY = h, maxY = -1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (d[(y * w + x) * 4 + 3] > 24) {
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
    }
    if (maxY < 0) return null;
    return { dx: (w / 2 - (minX + maxX + 1) / 2) / w, dy: (h - 1 - maxY) / h, top: minY / h };
  } catch (err) { return null; } // canvas tainted (no CORS): leave the sprite as is
}
function applyFit(img, fit) {
  img.style.setProperty('--fit-x', ((fit ? fit.dx : 0) * 100).toFixed(2) + '%');
  img.style.setProperty('--fit-y', ((fit ? fit.dy : 0) * 100).toFixed(2) + '%');
  img.style.setProperty('--lift', (floatLift(img, fit) * 100).toFixed(2) + '%');
}
// How far a floating Pokémon rises, as a share of its sprite's height. A
// Pokémon too tall to rise fully rises only as far as the top of the screen
// allows, so its head and wings are never cut off.
const FLOAT_LIFT = 0.15, FLOAT_BOB = 0.03, TOP_GAP = 0.02;
function floatLift(img, fit) {
  const pad = img.closest('.pad'), wrap = img.closest('.spr-wrap'), arena = $id('arena');
  if (!fit || !pad || !pad.classList.contains('floating') || !wrap || !arena) return 0;
  const h = img.offsetHeight;
  if (!h) return FLOAT_LIFT;
  const w = wrap.getBoundingClientRect();
  const visH = (1 - fit.dy - fit.top) * h;      // height of the Pokémon itself (feet sit on the wrap's bottom)
  const spare = (w.bottom - arena.getBoundingClientRect().top - FLOAT_BOB * w.height - visH) / h - TOP_GAP;
  return Math.max(0, Math.min(FLOAT_LIFT, spare));
}
function fitSprite(img) {
  const key = img.currentSrc || img.src;
  if (!spriteFit.has(key)) spriteFit.set(key, measureSprite(img));
  applyFit(img, spriteFit.get(key));
}
// Layout proportions change at the phone breakpoint, so fit again on resize.
window.addEventListener('resize', () => {
  for (const img of document.querySelectorAll('.bsprite')) if (img.complete && img.naturalWidth) fitSprite(img);
});
// Pokémon that hover or fly: they float above the platform with a gentle bob
// and cast a shadow on it.
const FLOATING_IDS = new Set([
  12, 15, 41, 42, 49, 81, 82, 92, 93, 109, 110, 151, // hoverers
  16, 17, 18, 21, 22, 83, 142, 144, 145, 146, 149,    // flyers
]);
// form: a Mega form's PokeAPI id. Those sprites use the newer 96x96 frame, so they're drawn 1.5x wider.
function setSprite(img, id, back, form = null) {
  const url = form ? megaSpriteUrl(form, back) : spriteUrl(id, back);
  const pad = img.closest('.pad');
  img.classList.toggle('hires', !!form);
  if (pad) pad.classList.toggle('floating', FLOATING_IDS.has(id));
  if (spriteFit.has(url)) applyFit(img, spriteFit.get(url));
  img.src = url;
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
  const types = mon._tera ? teraBadge(mon._tera) : typeBadges(v.tfId ? POKEMON[v.tfId].types : live ? b.baseTypes(side) : POKEMON[mon.id].types);
  const dmax = mon._dmax ? '<span class="dmax-chip">DYNAMAX</span>' : '';
  const caught = side === 'e' && ui.battle.opts.kind === 'wild' && S.dex.caught[mon.id] ? '<span class="caught-icon" title="Caught before"></span>' : '';
  el.innerHTML = `
    <div class="ib-name"><span>${name}${v.tfId ? '' : genderSign(mon)}</span>${caught}<span class="ib-lv">Lv${mon.level}</span></div>
    <div class="ib-sub">${types} ${dmax} ${statusChip(mon.status)}</div>
    <div class="ib-hp"><span class="hp-tag">HP</span><div class="bar hp"><div class="fill"></div></div></div>
    ${side === 'p' ? `<div class="ib-num"></div>
      <div class="ib-exp"><span class="exp-tag">EXP</span><div class="bar xp"><div class="fill" style="width:${(xpFrac(mon) * 100).toFixed(1)}%"></div></div></div>` : ''}`;
  setHpVisual(side, v.hp);
  if (side === 'e') updateEnemyBalls();
}

function setHpVisual(side, hp) {
  const v = ui.battle.view[side];
  const el = $id('info-' + side);
  if (!el || !v.mon) return;
  const max = v.mon.stats.hp;
  const f = Math.max(0, Math.min(1, hp / max));
  const fill = el.querySelector('.bar.hp .fill');
  fill.style.width = (f * 100).toFixed(1) + '%';
  fill.className = 'fill ' + hpColor(f);
  const num = el.querySelector('.ib-num');
  if (num) num.textContent = `${Math.max(0, Math.round(hp))}/ ${max}`;
}

// Drain or fill the HP bar smoothly, counting the number like the GBA games.
function animateHp(side, to) {
  return new Promise((resolve) => {
    const v = ui.battle.view[side];
    const from = v.hp;
    const max = v.mon.stats.hp;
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
  el.innerHTML = ui.battle.b.sides.e.party.map((m) => `<span class="pball ${m.hp > 0 ? '' : 'out'}"></span>`).join('');
}

// ---------- Animations ----------
function restartClass(el, cls, ms) {
  if (!el) return;
  el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls);
  if (ms) setTimeout(() => el.classList.remove(cls), ms);
}

// Center of a side's Pokémon, as % of the arena.
function spriteCenter(side) {
  const arena = $id('arena'), img = $id('spr-' + side);
  const a = arena.getBoundingClientRect(), r = img.getBoundingClientRect();
  return { x: ((r.left + r.width / 2 - a.left) / a.width) * 100, y: ((r.top + r.height * 0.55 - a.top) / a.height) * 100 };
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

async function throwBall(side) {
  const layer = $id('fx');
  const target = spriteCenter(side);
  const ball = document.createElement('div');
  ball.className = `ball-throw from-${side}`;
  ball.style.setProperty('--tx', target.x + '%');
  ball.style.setProperty('--ty', (target.y + 6) + '%');
  layer.appendChild(ball);
  await sleep(480);
  ball.remove();
  const pop = document.createElement('div');
  pop.className = 'ball-pop';
  pop.style.left = target.x + '%';
  pop.style.top = (target.y + 6) + '%';
  layer.appendChild(pop);
  setTimeout(() => pop.remove(), 500);
}

// Ball flies at the wild Pokémon, pulls it in, wobbles, then holds or bursts open.
async function catchAnim(caught, shakes) {
  const layer = $id('fx');
  const img = $id('spr-e');
  const target = spriteCenter('e');
  const ball = document.createElement('div');
  ball.className = 'ball-throw catch-throw';
  ball.style.setProperty('--tx', target.x + '%');
  ball.style.setProperty('--ty', target.y + '%');
  layer.appendChild(ball);
  await sleep(500);
  ball.classList.remove('catch-throw');
  ball.style.left = target.x + '%';
  ball.style.top = target.y + '%';
  restartClass(img, 'recall');
  await sleep(450);
  img.classList.add('gone');
  ball.classList.add('drop');
  await sleep(380);
  for (let i = 0; i < shakes; i++) { restartClass(ball, 'wobble'); await sleep(650); }
  if (caught) {
    ball.classList.add('caught');
    await sleep(500);
  } else {
    ball.remove();
    const pop = document.createElement('div');
    pop.className = 'ball-pop';
    pop.style.left = target.x + '%';
    pop.style.top = (target.y + 14) + '%';
    layer.appendChild(pop);
    setTimeout(() => pop.remove(), 500);
    img.classList.remove('recall', 'gone');
    restartClass(img, 'appear', 450);
    await sleep(420);
  }
  if (caught) setTimeout(() => ball.remove(), 3000);
}

async function sendOut(e) {
  const view = ui.battle.view;
  view[e.side] = { mon: e.mon, hp: e.mon.hp, tfId: e.tfId || null };
  if (e.side === 'e') markSeen(e.mon.id);
  const img = $id('spr-' + e.side);
  if (e.tfId) { // Transform: flash and swap
    restartClass(img, 'flash', 500);
    await sleep(220);
    setSprite(img, e.tfId, e.side === 'p');
    updateInfo(e.side);
    await sleep(300);
    return;
  }
  img.classList.remove('faint', 'broken', 'appear', 'recall', 'shadowed');
  img.classList.add('gone');
  setSprite(img, e.mon.id, e.side === 'p', e.mon._mega ? MEGA_FORMS[e.mon._mega].form : null);
  syncPad(e.side, e.mon);
  await throwBall(e.side);
  img.classList.remove('gone');
  restartClass(img, 'appear', 450);
  updateInfo(e.side);
  $id('info-' + e.side).classList.remove('hidden');
  await sleep(420);
}

// Tera glow stays with a Pokémon for the rest of the battle; Dynamax ends when it leaves.
function syncPad(side, mon) {
  const pad = $id('pad-' + side);
  if (!pad) return;
  pad.classList.toggle('tera', !!mon._tera);
  if (mon._tera) pad.style.setProperty('--tc', TYPE_COLORS[mon._tera]);
  pad.classList.remove('dmax');
}
// How much a Dynamaxed Pokémon grows: up to 1.8x for the foe (1.4x for yours, which is drawn bigger),
// less if its head would leave the top of the screen.
function dmaxScale(side) {
  const img = $id('spr-' + side), wrap = img.closest('.spr-wrap'), arena = $id('arena');
  const fit = spriteFit.get(img.currentSrc || img.src);
  const h = img.offsetHeight;
  if (!fit || !h) return 1.6;
  const visH = (1 - fit.dy - fit.top) * h;
  const room = (wrap.getBoundingClientRect().bottom - arena.getBoundingClientRect().top - h * 0.04) / visH;
  return Math.max(1.2, Math.min(side === 'p' ? 1.4 : 1.8, room));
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
const WEATHER_ICON = { sun: '☀', rain: '☂', sand: '≋', hail: '❄' };
function showField(weather, terrain) {
  const w = $id('weather'), t = $id('terrain'), chip = $id('field-chip');
  if (!w) return;
  w.className = 'weather' + (weather ? ' w-' + weather : '');
  t.className = 'terrain' + (terrain ? ' t-' + terrain : '');
  const parts = [];
  if (weather) parts.push(`${WEATHER_ICON[weather]} ${WEATHER[weather].name}`);
  if (terrain) parts.push(TERRAIN[terrain].name);
  chip.textContent = parts.join(' · ');
  chip.classList.toggle('on', parts.length > 0);
}

// Newer-game style ability banner that slides out from the Pokémon's side.
async function abilityBanner(side, who, name) {
  const arena = $id('arena');
  if (!arena) return;
  arena.querySelectorAll('.ab-banner.' + side).forEach((x) => x.remove());
  const el = document.createElement('div');
  el.className = 'ab-banner ' + side;
  el.innerHTML = `<small>${who}'s</small><b>${name}</b>`;
  arena.appendChild(el);
  await sleep(ui.battle && ui.battle.fast ? 300 : 750);
  el.classList.add('out');
  setTimeout(() => el.remove(), 400);
}

async function play(events) {
  const view = ui.battle.view;
  for (const e of events) {
    if (!ui.battle) return;
    switch (e.t) {
      case 'pause': await sleep(e.ms); break;
      case 'msg': await typeText(e.text); await wait(e.hold != null ? e.hold : 650); break;
      case 'reveal': {
        const mon = ui.battle.opts.enemy[0];
        view.e = { mon, hp: mon.hp, tfId: null };
        $id('spr-e').classList.remove('shadowed');
        updateInfo('e');
        $id('info-e').classList.remove('hidden');
        restartClass($id('spr-e'), 'cry', 600);
        await sleep(350);
        break;
      }
      case 'trainerOut': {
        const t = $id('trainer-e');
        if (t) { t.classList.add('leave'); await sleep(450); t.remove(); }
        break;
      }
      case 'send': await sendOut(e); break;
      case 'hp': await animateHp(e.side, e.hp); break;
      case 'faint': {
        const img = $id('spr-' + e.side);
        img.classList.add('faint');
        await sleep(550);
        $id('info-' + e.side).classList.add('hidden');
        if (e.side === 'e') updateEnemyBalls();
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
        if (e.big) { fxBurst(e.side, `fx-aura ${e.move.startsWith('max') ? 'max' : 'z'}`, 900); await sleep(350); }
        if (e.mcat === 'P') { restartClass($id('spr-' + e.side), e.side === 'p' ? 'lunge-p' : 'lunge-e', 400); await sleep(260); }
        else if (e.mcat === 'S') { restartClass($id('spr-' + e.side), 'charge', 400); await sleep(250); }
        break;
      }
      case 'hit': {
        spawnFx(e.side, e.mtype, e.big ? 22 : e.eff > 1 ? 14 : 10);
        if (e.big) { spawnFx(e.side, e.mtype, 14); fxBurst(e.side, 'fx-bigflash', 600); }
        await sleep(180);
        restartClass($id('spr-' + e.side), 'hit', 600);
        if (e.eff > 1 || e.crit || e.big) restartClass($id('arena'), 'shake', 450);
        await sleep(e.big ? 520 : 380);
        break;
      }
      case 'mega': {
        const img = $id('spr-' + e.side);
        fxBurst(e.side, 'fx-mega', 1300);
        await sleep(650);
        restartClass(img, 'flash', 500);
        setSprite(img, view[e.side].mon.id, e.side === 'p', e.form);
        await sleep(600);
        break;
      }
      case 'dmax': {
        const pad = $id('pad-' + e.side);
        if (e.on) {
          fxBurst(e.side, 'fx-dmax', 1000);
          await sleep(300);
          pad.style.setProperty('--dscale', dmaxScale(e.side).toFixed(2));
          pad.classList.add('dmax');
          restartClass($id('arena'), 'shake', 450);
          await sleep(700);
        } else {
          pad.classList.remove('dmax');
          await sleep(500);
        }
        break;
      }
      case 'tera': {
        const pad = $id('pad-' + e.side);
        pad.style.setProperty('--tc', TYPE_COLORS[e.type]);
        fxBurst(e.side, 'fx-tera', 1100).style.setProperty('--tc', TYPE_COLORS[e.type]);
        await sleep(450);
        restartClass($id('spr-' + e.side), 'flash', 500);
        pad.classList.add('tera');
        spawnFx(e.side, 'Ice', 12);
        await sleep(600);
        break;
      }
      case 'zpower': fxBurst(e.side, 'fx-aura z', 1000); await sleep(500); break;
      case 'protect': fxBurst(e.side, 'fx-shield', 900); await sleep(450); break;
      case 'field': showField(e.weather, e.terrain); await sleep(300); break;
      case 'ability': await abilityBanner(e.side, e.who, e.name); break;
      case 'stat': statFx(e.side, e.up); await sleep(550); break;
      case 'statusfx': {
        const type = { brn: 'Fire', psn: 'Poison', par: 'Electric', frz: 'Ice', slp: 'sleep' }[e.s];
        spawnFx(e.side, type, 7);
        await sleep(450);
        break;
      }
      case 'catch': await catchAnim(e.caught, e.shakes); break;
      case 'refresh': updateInfo('p'); updateInfo('e'); break;
    }
  }
}

function afterEvents() {
  if (!ui.battle) return;
  const b = ui.battle.b;
  if (b.state === 'over') { finishBattle(); return; }
  ui.battle.menu = b.state === 'forceSwitch' ? 'party' : 'main';
  if (b.state === 'forceSwitch') setText('Bring out which Pokémon?');
  else setText(`What will ${monName(b.active('p'))} do?`);
  renderControls();
}

async function doAction(action) {
  ui.battle.menu = 'busy';
  renderControls();
  const events = ui.battle.b.turn(action);
  await play(events);
  afterEvents();
}

// ---------- Controls ----------
function setMode(mode) { const el = $id('bbottom'); if (el) el.className = 'battle-bottom mode-' + mode; }

// The move a slot will use with the chosen gimmick (Z-Move / Max Move), for labels and the info panel.
function shownMove(i) {
  const { b, gimmick } = ui.battle;
  return b.moveFor('p', i, gimmick === 'z' || gimmick === 'dmax' ? gimmick : null);
}
function moveInfoHtml(i) {
  const { b } = ui.battle;
  const slot = b.movesOf('p')[i];
  const base = MOVES[slot.id];
  const mv = shownMove(i);
  const eff = mv.cat === 'X' ? null : typeEffectiveness(mv.type, b.types('e'));
  const hint = eff === null ? '' : eff === 0 ? 'No effect' : eff > 1 ? 'Super effective' : eff < 1 ? 'Not very effective' : '';
  const what = mv.special === 'maxguard' ? 'Status · Blocks all moves this turn'
    : mv.cat === 'X' ? 'Status' : `${mv.cat === 'P' ? 'Physical' : 'Special'} · ${mv.fixed ? 'Lv dmg' : 'Pow ' + mv.pow}`;
  return `<div class="mi-row"><span>PP</span><b class="${slot.pp <= base.pp / 4 ? 'low' : ''}">${slot.pp}/${base.pp}</b></div>
    <div class="mi-row"><span>TYPE/</span><b>${mv.type.toUpperCase()}</b></div>
    <div class="mi-sub">${what}${hint ? ` · <em>${hint}</em>` : ''}</div>`;
}
const GIMMICK_LABEL = { mega: 'MEGA EVOLVE', z: 'Z-MOVE', dmax: 'DYNAMAX', tera: 'TERASTALLIZE' };

function renderControls() {
  const el = $id('bctrl');
  if (!el) return;
  const { b, menu } = ui.battle;
  const back = `<button class="gba-btn back" data-bact="back">Back</button>`;
  if (menu === 'busy') { setMode('busy'); el.innerHTML = ''; return; }
  if (menu === 'main') {
    setMode('cmd');
    el.innerHTML = `<div class="cmd-box">
      <button class="gba-btn" data-bact="fight">FIGHT</button>
      <button class="gba-btn" data-bact="bag">BAG</button>
      <button class="gba-btn" data-bact="party">POKéMON</button>
      <button class="gba-btn" data-bact="run" ${b.kind === 'trainer' ? 'disabled title="You can\'t run from a trainer battle"' : ''}>RUN</button>
    </div>`;
  } else if (menu === 'fight') {
    setMode('fight');
    const moves = b.movesOf('p');
    const anyPP = b.usableMoves('p').length > 0; // otherwise the only choice is Struggle
    const gims = anyPP ? b.gimmicksFor('p') : [];
    if (!gims.includes(ui.battle.gimmick)) ui.battle.gimmick = null;
    const sel = ui.battle.gimmick;
    const hover = Math.min(ui.battle.moveHover, moves.length - 1);
    const gimBtns = gims.map((g) => `<button class="gim-btn g-${g} ${sel === g ? 'on' : ''}" data-bact="gimmick" data-g="${g}"
      ${g === 'tera' ? `style="--tc:${TYPE_COLORS[teraTypeOf(b.active('p'))]}"` : ''}>${GIMMICK_LABEL[g]}${g === 'tera' ? ` ◆ ${teraTypeOf(b.active('p')).toUpperCase()}` : ''}</button>`).join('');
    el.innerHTML = `<div class="move-box ${sel ? 'sel-' + sel : ''}">${anyPP ? moves.map((slot, i) => {
      const mv = shownMove(i);
      const noZ = sel === 'z' && !mv.z;
      const off = b.isDisabled('p', i);
      return `<button class="gba-btn move ${mv.z || mv.max ? 'power' : ''}" style="--c:${TYPE_COLORS[mv.type]}" data-bact="move" data-idx="${i}" ${slot.pp <= 0 || noZ || off ? 'disabled' : ''} ${off ? 'title="Disabled"' : ''}>${mv.name.toUpperCase()}${off ? ' ✕' : ''}</button>`;
    }).join('')
      : `<button class="gba-btn move" style="--c:#888" data-bact="move" data-idx="-1">STRUGGLE</button>`}<div class="gim-row">${back}${gimBtns}</div></div>
      <div class="move-info" id="move-info">${anyPP ? moveInfoHtml(hover) : '<div class="mi-sub">No moves left to use!</div>'}</div>`;
  } else if (menu === 'bag') {
    setMode('list');
    const usable = Object.keys(S.bag).filter((k) => S.bag[k] > 0 && ['ball', 'heal', 'cure', 'revive'].includes(ITEMS[k].kind) &&
      (ITEMS[k].kind !== 'ball' || b.kind === 'wild'));
    el.innerHTML = `<div class="list-box">${usable.length ? usable.map((k) =>
      `<button class="gba-btn item" data-bact="item" data-item="${k}"><b>${ITEMS[k].name}</b><span>×${S.bag[k]}</span><small>${ITEMS[k].desc}</small></button>`).join('')
      : '<p class="muted">No usable items.</p>'}</div>${back}`;
  } else if (menu === 'party') {
    setMode('list');
    const forced = b.state === 'forceSwitch';
    const trapped = !forced && b.trapped('p');
    el.innerHTML = `${trapped ? `<p class="trap-note">${monName(b.active('p'))} can't switch out because of the foe's ${ABILITIES[b.ab('e')].name}!</p>` : ''}<div class="list-box party">${S.party.map((m, i) => {
      const isActive = i === b.sides.p.active;
      const ok = m.hp > 0 && !isActive && !trapped;
      return `<button class="gba-btn item partyrow" data-bact="switch" data-idx="${i}" ${ok ? '' : 'disabled'}>
        ${spriteImg(m.id, { cls: 'mini' })}<span class="pr-main"><b>${monName(m)}</b> <small>Lv${m.level}</small> ${statusChip(m.status)}${isActive ? ' <em>in battle</em>' : ''}
        ${hpBar(m.hp, m.stats.hp)}<small>HP ${m.hp}/${m.stats.hp}</small></span></button>`;
    }).join('')}</div>${forced ? '' : back}`;
  }
}

document.addEventListener('mouseover', (e) => {
  const btn = e.target.closest('.gba-btn.move');
  if (!btn || !ui.battle || ui.battle.menu !== 'fight') return;
  const i = +btn.dataset.idx;
  if (i < 0) return;
  ui.battle.moveHover = i;
  const box = $id('move-info');
  if (box) box.innerHTML = moveInfoHtml(i);
});

document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-bact]');
  if (!btn || btn.disabled || !ui.battle || ui.battle.menu === 'busy') return;
  const act = btn.dataset.bact;
  if (act === 'gimmick') { ui.battle.gimmick = ui.battle.gimmick === btn.dataset.g ? null : btn.dataset.g; renderControls(); return; }
  if (act === 'back') { ui.battle.gimmick = null; ui.battle.menu = 'main'; setText(`What will ${monName(ui.battle.b.active('p'))} do?`); renderControls(); return; }
  if (act === 'fight' || act === 'bag' || act === 'party') { ui.battle.menu = act; renderControls(); return; }
  if (act === 'run') return doAction({ type: 'run' });
  if (act === 'move') { const gimmick = ui.battle.gimmick; ui.battle.gimmick = null; return doAction({ type: 'move', idx: +btn.dataset.idx, gimmick }); }
  if (act === 'switch') return doAction({ type: 'switch', idx: +btn.dataset.idx });
  if (act === 'item') {
    const id = btn.dataset.item;
    const item = ITEMS[id];
    if (item.kind === 'ball') return doAction({ type: 'ball', item: id });
    const filter = item.kind === 'revive' ? (m) => m.hp <= 0
      : item.kind === 'cure' ? (m) => m.hp > 0 && !!m.status
      : (m) => m.hp > 0 && m.hp < m.stats.hp;
    const idx = await pickPartyMember(`Use ${item.name} on…`, filter);
    if (idx === null) return;
    return doAction({ type: 'item', item: id, target: idx });
  }
});

// ---------- End of battle ----------
async function finishBattle() {
  const { b, opts, startLevels } = ui.battle;
  const result = b.result;
  const lines = [];
  if (result === 'caught') {
    const mon = b.active('e');
    delete mon._fainted;
    markCaught(mon.id);
    if (S.party.length < 6) { S.party.push(mon); lines.push(`${monName(mon)} joined your party!`); }
    else { S.pc.push(mon); lines.push(`Your party is full. ${monName(mon)} was sent to the PC.`); }
  } else if (result === 'win' && opts.trainer) {
    S.money += opts.trainer.reward;
    lines.push(`You defeated ${opts.trainer.title}!`);
    lines.push(`You got ${money(opts.trainer.reward)} for winning!`);
  } else if (result === 'lose') {
    const lost = Math.floor(S.money / 2);
    S.money -= lost;
    S.party.forEach(healMon);
    lines.push(`You blacked out and dropped ${money(lost)}...`);
    lines.push('You rushed back to the Pokémon Center. Your team is healed.');
  }
  b.revertAll(); // Mega forms, Dynamax and Tera end with the battle
  // Pickup: a Pokémon holding nothing may find an item after a battle (10%).
  if (result !== 'lose') {
    for (const mon of S.party) {
      if (abilityOf(mon) === 'pickup' && !mon.item && RNG.chance(10)) {
        mon.item = RNG.pick(pickupPool());
        lines.push(`${monName(mon)} picked up a ${ITEMS[mon.item].name}!`);
      }
    }
  }
  setMode('busy');
  for (const text of lines) { await typeText(text); showMore(true); await wait(1100); }

  // Moves that need a choice, then evolutions for anything that leveled up.
  if (result !== 'lose') {
    for (const { mon, move } of b.pendingLearn) await learnMoveFlow(mon, move);
    for (const mon of [...S.party]) {
      if (mon.level === startLevels.get(mon.uid)) continue;
      const to = levelEvolution(mon);
      if (to) await evolveFlow(mon, to);
    }
  }
  const battle = ui.battle;
  ui.battle = null;
  saveGame();
  const tookOver = battle.opts.onEnd ? await battle.opts.onEnd(result) : false;
  if (!tookOver) { ui.screen = 'hub'; render(); }
}
