// The Underground's digs: Sinnoh's signature place (GAME_DESIGN.md section 5). What is buried, how blows uncover it and when the
// wall falls. Numbers and finds are DIG in js/data/sinnoh.js, the screen is in js/ui/dig.js.

// What a find is worth when it's sold. Fossils and Plates have no price.
const digWorth = (f) => sellPrice(f.item) * f.count;
const digKind = (item) => (DIG.size[item] ? item : DIG.stones.includes(item) ? 'stone' : DIG.fossils.includes(item) ? 'fossil' : 'plate');
// What lies in a wall: up to four things, together worth at most DIG.pay times the level, better ones at higher levels.
// plates: the Plates the player doesn't have yet (none before they are the Champion).
function digFinds(level, badges = 0, plates = []) {
  const finds = [], add = (item, count = 1) => finds.push({ item, count });
  if (plates.length && RNG.chance(DIG.plateChance)) add(RNG.pick(plates));
  else if (RNG.chance(DIG.fossilChance)) add(RNG.pick(DIG.fossils));
  let left = Math.max(sellPrice('heartscale'), (DIG.pay * level * RNG.int(45, 100)) / 100); // some walls hold more than others
  while (finds.length < 4) {
    const can = [['heartscale', 50 - level * 0.4], ...(badges >= DIG.stoneBadges ? [['stone', 20 - level * 0.15]] : []), ['rarebone', 30 + level / 2], ['starpiece', level]]
      .map(([k, w]) => [k === 'stone' ? RNG.pick(DIG.stones) : k, w]).filter(([k]) => sellPrice(k) <= left);
    if (!can.length) break;
    const [item] = RNG.weighted(can, ([, w]) => w), price = sellPrice(item);
    const count = item === 'heartscale' ? Math.min(Math.floor(left / price), 1 + Math.min(3, Math.floor(level / 10))) : 1; // Heart Scales lie in little heaps
    add(item, count);
    left -= price * count;
  }
  return finds;
}
// A wall to dig in. dirt: how many layers lie on each square (row by row). finds: { item, count, x, y, w, h, found }.
function digWall(level, badges, plates) {
  const { cols, rows, wall } = DIG, finds = [], seed = RNG.int(1, 1e6);
  for (const f of digFinds(level, badges, plates)) {
    const [w, h] = DIG.size[digKind(f.item)];
    const spots = [];
    for (let y = 0; y + h <= rows; y++) for (let x = 0; x + w <= cols; x++) if (!finds.some((o) => x < o.x + o.w && o.x < x + w && y < o.y + o.h && o.y < y + h)) spots.push([x, y]);
    if (spots.length) { const [x, y] = RNG.pick(spots); finds.push({ ...f, x, y, w, h, found: false }); }
  }
  // Soft hills and dips, from one layer to six.
  const bumps = Array.from({ length: 7 }, () => [RNG.int(0, cols), RNG.int(0, rows), RNG.int(15, 35) / 10, RNG.int(0, 1) ? 2 : -1.8]);
  const dirt = Array.from({ length: cols * rows }, (_, i) => {
    const x = i % cols, y = Math.floor(i / cols);
    return Math.max(1, Math.min(6, Math.round(3.5 + bumps.reduce((s, [bx, by, r, k]) => s + k * Math.exp(-((x - bx) ** 2 + (y - by) ** 2) / (r * r)), 0))));
  });
  return { level, dirt, finds, wall, seed };
}
const digOver = (dig) => dig.wall <= 0 || dig.finds.every((f) => f.found);
// One blow with a tool at a square. Returns what it uncovered.
function digHit(dig, tool, x, y) {
  const { cols, rows, tools } = DIG, { cost, hits } = tools[tool];
  if (digOver(dig)) return [];
  for (const [dx, dy, n] of hits) {
    const cx = x + dx, cy = y + dy, i = cy * cols + cx;
    if (cx >= 0 && cx < cols && cy >= 0 && cy < rows) dig.dirt[i] = Math.max(0, dig.dirt[i] - n);
  }
  dig.wall = Math.max(0, dig.wall - cost);
  const clear = (f) => { for (let b = f.y; b < f.y + f.h; b++) for (let a = f.x; a < f.x + f.w; a++) if (dig.dirt[b * cols + a]) return false; return true; };
  const fresh = dig.finds.filter((f) => !f.found && clear(f));
  for (const f of fresh) f.found = true;
  return fresh;
}
