// Makes js/data/sprite-sizes.js: how tall each Pokémon and Mega form is, and how big its body is inside its sprites.
// Run it after adding species or Mega forms: node tools/sprite-sizes.js   (needs an internet connection)
// A sprite in img/sprites is read from there, and only the others are downloaded. The calmer copies
// (CALM_SPRITES) are measured from their originals.
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const js = path.join(__dirname, '..', 'js');
const { decodeGif, REMOTE_SPRITES, POKEMON, MEGA_FORMS, UNOWN, UNOWN_SHAPES, CASTFORM, CASTFORM_TYPES, DEOXYS, DEOXYS_FORMS, CALM_SPRITES } = vm.runInThisContext(
  ['data/types.js', 'data/pokemon.js', 'data/gimmicks.js', 'ui/tera-sprite.js'].map((f) => fs.readFileSync(path.join(js, f), 'utf8')).join('\n')
  + ';({ decodeGif, REMOTE_SPRITES, POKEMON, MEGA_FORMS, UNOWN, UNOWN_SHAPES, CASTFORM, CASTFORM_TYPES, DEOXYS, DEOXYS_FORMS, CALM_SPRITES })');

async function get(url) {
  for (let tries = 1; ; tries++) {
    try {
      const res = await fetch(url);
      if (res.ok) return new Uint8Array(await res.arrayBuffer());
      throw new Error(res.status + ' ' + url);
    } catch (e) { if (tries === 4) throw e; }
  }
}
const sprite = async (name) => { const file = path.join(js, '..', 'img', 'sprites', name); return fs.existsSync(file) && !CALM_SPRITES.has(name.slice(0, -4)) ? new Uint8Array(fs.readFileSync(file)) : get(REMOTE_SPRITES + name); };
// The longer side of the visible Pokémon (the middle value over all frames) and of the whole picture.
function measure(bytes) {
  const { w, h, frames } = decodeGif(bytes);
  const sides = frames.map(({ px }) => {
    let x0 = w, x1 = -1, y0 = h, y1 = -1;
    px.forEach((c, i) => { if (!c) return; const x = i % w, y = (i / w) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = y; });
    return Math.max(x1 - x0, y1 - y0) + 1;
  }).filter((s) => s > 0).sort((a, b) => a - b);
  return [sides[sides.length >> 1], Math.max(w, h)];
}

(async () => {
  const csv = new TextDecoder().decode(await get('https://raw.githubusercontent.com/PokeAPI/pokeapi/master/data/v2/csv/pokemon.csv'));
  const height = Object.fromEntries(csv.split('\n').slice(1).map((l) => l.split(',')).map((c) => [c[0], c[3] / 10]));
  const ids = [...POKEMON.slice(1).map((p) => p.id), ...Object.values(MEGA_FORMS).map((f) => f.form), ...UNOWN_SHAPES.map((s) => `${UNOWN}-${s}`), ...Object.keys(CASTFORM_TYPES).map((s) => `${CASTFORM}-${s}`), ...Object.keys(DEOXYS_FORMS).map((s) => `${DEOXYS}-${s}`)];
  const rows = Object.fromEntries(ids.map((id) => [id])); // in this order, however the downloads finish
  const queue = [...ids];
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let id; (id = queue.shift());) {
      const [front, picture] = measure(await sprite(`${id}.gif`));
      const [back] = measure(await sprite(`back/${id}.gif`));
      rows[id] = [height[parseInt(id)], front, picture, back];
    }
  }));
  const cells = Object.entries(rows).map(([id, r]) => `${/-/.test(id) ? `'${id}'` : id}: [${r.join(', ')}]`);
  const lines = [];
  for (let i = 0; i < cells.length; i += 5) lines.push('  ' + cells.slice(i, i + 5).join(', ') + ',');
  fs.writeFileSync(path.join(js, 'data', 'sprite-sizes.js'), `// Made by tools/sprite-sizes.js: don't edit by hand.
// id (a species, a Mega form's PokeAPI id, or the look of an Unown, a Castform or a Deoxys): [official height in m, then in sprite pixels the longer side of the
// Pokémon's body in its front sprite, of the whole front picture, and of the body in its back sprite]
const SPRITE_SIZES = {
${lines.join('\n')}
};
`);
  console.log(cells.length + ' Pokémon and forms measured');
})();
