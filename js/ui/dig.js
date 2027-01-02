// The Underground: Sinnoh's signature place (GAME_DESIGN.md §5). A dig in a wall, without battles. What is buried and what a
// blow does is in js/engine/dig.js, the numbers in js/data/sinnoh.js (DIG).
// A dig is only in memory, like the Bug-Catching Contest's run: closing the game drops it. What you uncover is yours at its end.

let digRun = null; // { dig, tool, at: [x, y] the keyboard's square }

const digAt = () => teamLevel(teamAverage());
// The Plates that can still turn up: only for the Champion, and never one you have.
const digPlates = () => (S.champion ? Object.keys(PLATES).map(plateId).filter((k) => !ownsItem(k)) : []);

function digDetail() {
  const lv = digAt(), pic = (k) => `<span class="dig-find">${itemPic(k)}<b>${ITEMS[k].name}</b></span>`;
  return `<div class="loc-head"><div><h2>${T('The Underground')}</h2>
      <p class="muted">${T('The tunnels under Sinnoh. Break the wall and dig out what is buried in it before everything comes down.')}</p></div>
      <span class="stat-pill">Lv ${lv}</span></div>
    <div class="bridge-card">
      <p class="bridge-total">${T`Treasure worth up to ${`<b>${money(DIG.pay * lv)}</b>`} in every wall`}</p>
      <div class="dig-finds">${['heartscale', 'rarebone', 'starpiece', ...DIG.fossils].map(pic).join('')}</div>
      <button class="btn primary big" data-act="dig">${T('Start digging')}</button>
    </div>
    ${foldPart('dig-rules', T('Rules'), `<ul class="tower-list">
      <li>${T('Tap a square to hit it. The pickaxe breaks few squares and shakes the wall a little. The hammer breaks many and shakes it twice as much.')}</li>
      <li>${T('When the wall has taken too many blows, it falls down and the dig is over. You keep everything that was completely uncovered.')}</li>
      <li>${T('The higher the level of your party, the better the treasure: Heart Scales, then Rare Bones, then Star Pieces. Sell them from the Bag.')}</li>
      <li>${T`With ${DIG.stoneBadges} badges you can find evolution stones too.`}</li>
      <li>${T('Use a fossil from the Bag to bring a Pokémon back to life: Cranidos or Shieldon, at the level of your party but never above Lv 20.')}</li>
      <li>${T('Once you are the Champion, you can find Plates. Each one turns up only once.')}</li>
      <li>${T('There are no battles here and nothing to lose. You can come back as often as you like.')}</li></ul>`)}`;
}

// ---------- The screen ----------
const DIG_TOOLS = { pickaxe: ['⛏️', 'Pickaxe'], hammer: ['🔨', 'Hammer'] };
// What a tool breaks, as a picture of 3 × 3 squares.
const digPattern = (tool) => `<i class="dig-pattern" aria-hidden="true">${Array.from({ length: 9 }, (_, i) => { const h = DIG.tools[tool].hits.find(([x, y]) => x === (i % 3) - 1 && y === Math.floor(i / 3) - 1); return `<i class="${h ? 'n' + h[2] : ''}"></i>`; }).join('')}</i>`;
function digScreen() {
  const { dig, tool } = digRun;
  return `<div class="dig-screen"><canvas class="dig-back" aria-hidden="true"></canvas>
    <div class="dig-head"><h2>${T('The Underground')}</h2><span class="stat-pill">Lv ${dig.level}</span></div>
    <div class="dig-wall"><small>${T('Wall')}</small><div class="bar"><div class="fill" id="dig-left"></div></div></div>
    <div class="dig-board" id="dig-board" tabindex="0" role="application" aria-label="${T('The wall. Move with the arrow keys and hit a square with Enter.')}"><canvas id="dig-canvas"></canvas></div>
    <div class="dig-tools">${Object.entries(DIG_TOOLS).map(([k, [icon, name]]) => `<button class="btn dig-tool ${k === tool ? 'on' : ''}" data-act="digtool" data-tool="${k}" aria-pressed="${k === tool}"><span aria-hidden="true">${icon}</span><b>${T(name)}</b>${digPattern(k)}</button>`).join('')}
      <button class="btn ghost" data-act="digstop">${T('Stop digging')}</button></div>
    <p class="dig-note muted" id="dig-note" aria-live="polite">${digNote()}</p>
  </div>`;
}
const digNote = () => { const { finds } = digRun.dig; return T`Something is buried here: ${finds.length} in all, ${finds.filter((f) => f.found).length} dug out.`; };

// ---------- Painting the wall ----------
// One square is DIG_CELL art pixels, and each of those DIG_PX pixels of the canvas, so that the items' own pixels stay sharp.
const DIG_CELL = 12, DIG_PX = 4;
// The bare rock, and the six layers from the lowest to the highest.
const digInks = () => digInks.all || (digInks.all = [inks('#171310', '#211b16', '#2b241d'), inks('#3d2d24', '#4c392d', '#5b4536'), inks('#54402f', '#67503a', '#7a6047'), inks('#6b5239', '#816447', '#977755'),
  inks('#7f6547', '#977a57', '#ae8f68'), inks('#927a5a', '#ab916d', '#c3a982'), inks('#a7906e', '#c0a984', '#d8c29c')]);
const digPics = {};
function paintDig() {
  const c = $id('dig-canvas');
  if (!c || !digRun) return;
  const { dig, at } = digRun, { cols, rows } = DIG, W = cols * DIG_CELL, H = rows * DIG_CELL, colors = digInks();
  const layer = (x, y) => (x < 0 || y < 0 || x >= cols || y >= rows ? 7 : dig.dirt[y * cols + x]);
  const ground = new Pix(W, H), top = new Pix(W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const cx = Math.floor(x / DIG_CELL), cy = Math.floor(y / DIG_CELL), n = layer(cx, cy), u = x % DIG_CELL, v = y % DIG_CELL, last = DIG_CELL - 1;
    const grain = (k) => 0.5 + (fbm(x * 0.22, y * 0.22, dig.seed % 997 + k * 31) - 0.5) * 1.5;
    if (!n) {
      // Bare rock lies in the shadow of the layers around it.
      const near = Math.max(v < 3 ? layer(cx, cy - 1) * (3 - v) : 0, u < 2 ? layer(cx - 1, cy) * (2 - u) : 0);
      ground.put(x, y, tone(colors[0], clamp01(grain(0) - near * 0.06), x, y, 0.3));
      continue;
    }
    let lit = grain(n);
    if (v === 0 && layer(cx, cy - 1) < n) lit += 0.5; else if (u === 0 && layer(cx - 1, cy) < n) lit += 0.3;
    if (v === last && layer(cx, cy + 1) < n) lit -= 0.9; else if (u === last && layer(cx + 1, cy) < n) lit -= 0.6;
    if (v < 2 && layer(cx, cy - 1) > n && cy) lit -= 0.55; else if (u < 1 && layer(cx - 1, cy) > n && cx) lit -= 0.4;
    if (u === 0 || v === 0) lit -= 0.2; // faint seams, to aim at
    const pebbles = hash(Math.floor(x / 2), Math.floor(y / 2), dig.seed % 991 + n); // small stones in the dirt
    if (pebbles > 0.955) lit += 0.4; else if (pebbles < 0.03) lit -= 0.45;
    top.put(x, y, tone(colors[n], clamp01(lit), x, y, 0.3));
  }
  c.width = W * DIG_PX; c.height = H * DIG_PX;
  const ctx = c.getContext('2d'), sq = DIG_CELL * DIG_PX;
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(ground.canvas(), 0, 0, c.width, c.height);
  for (const f of dig.finds) {
    const pic = digPics[f.item], w = f.w * sq, h = f.h * sq;
    if (f.found) { // a soft light around what is yours
      const g = ctx.createRadialGradient((f.x + f.w / 2) * sq, (f.y + f.h / 2) * sq, 0, (f.x + f.w / 2) * sq, (f.y + f.h / 2) * sq, Math.max(w, h) * 0.6);
      g.addColorStop(0, 'rgba(255,226,140,.55)'); g.addColorStop(1, 'rgba(255,226,140,0)');
      ctx.fillStyle = g; ctx.fillRect(f.x * sq, f.y * sq, w, h);
    }
    if (!pic || !pic.naturalWidth) continue;
    ctx.save();
    ctx.beginPath(); ctx.rect(f.x * sq, f.y * sq, w, h); ctx.clip();
    const size = Math.min(w, h) * 1.2, mid = [(f.x + f.w / 2) * sq, (f.y + f.h / 2) * sq]; // the pictures have an empty edge
    const many = f.count > 1 ? [[-0.16, 0.14], [0.18, 0.12], [-0.02, -0.12], [0.2, -0.2]].slice(0, f.count) : [[0, 0]], s = f.count > 1 ? size * 0.72 : size;
    for (const [dx, dy] of many) ctx.drawImage(pic, mid[0] + dx * size - s / 2, mid[1] + dy * size - s / 2, s, s);
    ctx.restore();
  }
  ctx.drawImage(top.canvas(), 0, 0, c.width, c.height);
  if (at) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.strokeRect(at[0] * sq + 3, at[1] * sq + 3, sq - 6, sq - 6); }
  $id('dig-left').style.width = `${(100 * dig.wall) / DIG.wall}%`;
  $id('dig-left').className = `fill ${dig.wall <= DIG.wall / 4 ? 'low' : dig.wall <= DIG.wall / 2 ? 'mid' : ''}`;
}
// Called after the screen was drawn (render in screens.js).
function startDig() {
  const board = $id('dig-board'), screen = board.parentElement;
  new ResizeObserver(() => paintDigBack(screen)).observe(screen);
  for (const f of digRun.dig.finds) if (!digPics[f.item]) { const i = (digPics[f.item] = new Image()); i.onload = paintDig; i.src = itemPicUrl(f.item); }
  paintDig();
  board.addEventListener('pointerdown', (e) => {
    const r = $id('dig-canvas').getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) / r.width) * DIG.cols), y = Math.floor(((e.clientY - r.top) / r.height) * DIG.rows);
    if (e.button || x < 0 || y < 0 || x >= DIG.cols || y >= DIG.rows) return;
    digRun.at = null;
    digBlow(x, y);
  });
  board.addEventListener('keydown', (e) => {
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], at = digRun.at || [Math.floor(DIG.cols / 2), Math.floor(DIG.rows / 2)];
    if (step) digRun.at = digRun.at ? [Math.max(0, Math.min(DIG.cols - 1, at[0] + step[0])), Math.max(0, Math.min(DIG.rows - 1, at[1] + step[1]))] : at;
    else if (e.key === 'Enter' || e.key === ' ') { digRun.at = at; digBlow(...at); }
    else return;
    e.preventDefault();
    paintDig();
  });
}

// The tunnel behind the wall: the Underground's stage as a still picture.
function paintDigBack(screen) {
  const c = screen.querySelector('.dig-back'), { clientWidth: w, clientHeight: h } = screen, cell = Math.max(2, Math.round(Math.min(w, h) / 200)), W = Math.ceil(w / cell), H = Math.ceil(h / cell);
  if (!w || !h || (c.width === W && c.height === H)) return;
  c.width = W; c.height = H;
  const ctx = c.getContext('2d'), hy = Math.round(H * 0.4);
  for (const l of STAGES[DIG.id].paint({ W, H, hy, K: Math.max(0.8, Math.min(1.35, hy / 82)) })) if (typeof l === 'function') l(ctx, 20); else ctx.drawImage(l, 0, 0);
}

// ---------- Digging ----------
function digEnter() {
  digRun = { dig: digWall(digAt(), S.badges, digPlates()), tool: 'pickaxe', at: null };
  ui.screen = 'dig'; render(); scrollTo(0, 0);
}
function digBlow(x, y) {
  const { dig, tool } = digRun;
  if (digRun.over) return;
  const fresh = digHit(dig, tool, x, y), board = $id('dig-board');
  paintDig();
  if (!CALM_STAGE.matches) {
    board.getAnimations().forEach((a) => a.cancel());
    const far = tool === 'hammer' ? 5 : 2;
    board.animate([{ translate: '0 0' }, { translate: `${far}px ${-far / 2}px` }, { translate: `${-far}px ${far / 2}px` }, { translate: '0 0' }], { duration: tool === 'hammer' ? 220 : 140 });
    digChips(board, x, y, tool === 'hammer' ? 12 : 6);
  }
  $id('dig-note').textContent = fresh.length ? T`You dug out: ${listText(fresh.map(digLabel))}!` : digNote();
  if (digOver(dig)) digEnd(dig.wall <= 0 && !dig.finds.every((f) => f.found));
}
const digLabel = (f) => (f.count > 1 ? `${f.count} × ${ITEMS[f.item].name}` : ITEMS[f.item].name);
// Crumbs of dirt that fly off where the blow landed.
function digChips(board, x, y, n) {
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i'), a = Math.random() * Math.PI * 2, far = 20 + Math.random() * 40;
    c.className = 'dig-chip';
    c.style.cssText = `left:${((x + 0.5) / DIG.cols) * 100}%;top:${((y + 0.5) / DIG.rows) * 100}%;background:${['#816447', '#ab916d', '#5b4536'][i % 3]}`;
    board.append(c);
    c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${Math.cos(a) * far}px, ${Math.sin(a) * far - 12}px)`, opacity: 1, offset: 0.5 }, { transform: `translate(${Math.cos(a) * far * 1.3}px, ${Math.sin(a) * far + 46}px)`, opacity: 0 }], { duration: 480 + Math.random() * 200, easing: 'ease-out' }).onfinish = () => c.remove();
  }
}
// The end: everything uncovered goes into the Bag. fell: the wall came down.
async function digEnd(fell) {
  const run = digRun, got = run.dig.finds.filter((f) => f.found);
  run.over = true;
  for (const f of got) S.bag[f.item] = (S.bag[f.item] || 0) + f.count;
  if (got.length) saveGame();
  const board = $id('dig-board');
  if (fell && board) { board.classList.add('fell'); await sleep(CALM_STAGE.matches ? 300 : 900); } else await sleep(500);
  digRun = null;
  ui.tab = 'explore'; ui.loc = DIG.id; ui.screen = 'hub';
  render();
  const worth = got.reduce((s, f) => s + digWorth(f), 0);
  const again = await modal({ title: fell ? T('The wall came down!') : T('The dig is over'),
    body: got.length ? `<p>${T('You dug out:')}</p>${got.map((f) => `<p class="bridge-prize dig-got">${itemPic(f.item)}<b>${digLabel(f)}</b></p>`).join('')}
      ${worth ? `<p class="muted">${T`Worth ${money(worth)} in the Poké Mart.`}</p>` : ''}` : `<p>${T('You found nothing this time. Try again!')}</p>`,
    buttons: [{ label: T('Dig again'), value: true, cls: 'primary' }, { label: T('Done'), value: false }] });
  if (again && ui.screen === 'hub') digEnter();
}
async function digStop() {
  if (!digRun || digRun.over) return;
  const any = digRun.dig.finds.some((f) => f.found);
  if (await confirmModal(T('Stop digging?'), `<p>${any ? T('You keep what you have dug out so far.') : T('You have not dug out anything yet.')}</p>`, T('Stop'), T('Keep digging')) && digRun && !digRun.over) digEnd(false);
}

// A fossil from the Bag: its Pokémon comes back to life.
async function reviveFossil(id) {
  const it = ITEMS[id], name = POKEMON[it.revives].name, lv = Math.min(20, digAt());
  if (!await confirmModal(T`Use the ${it.name}?`, `<p>${T`${name} will come back to life at Lv ${lv}.`}</p>`, T('Use'), T('Cancel')) || !(S.bag[id] > 0)) return;
  const mon = rollShiny(createPokemon(it.revives, lv)), room = S.party.length < 6;
  S.bag[id]--;
  mon.ball = 'pokeball';
  markCaught(mon.id, mon.shiny);
  if (room) S.party.push(mon); else S.pc.push(mon);
  saveGame(); render();
  await alertModal(T`${name} came back to life!`, `<p class="gmax-now">${spriteImg(mon.id, { cls: 'big', shiny: mon.shiny })}</p>
    <p>${room ? T`${monName(mon)} joined your party!` : T`Your party is full, so ${monName(mon)} was sent to the PC.`}</p>`);
}
