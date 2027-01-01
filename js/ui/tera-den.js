// The Tera Den's page in Explore (GAME_DESIGN.md §5): pick a type, win its shard in a raid, and trade shards for a Tera type.
// Who waits there and the rules of a raid are in js/engine/tera-den.js.

const denOpen = () => ownsItem('teraorb');
const denType = () => (TYPES.includes(ui.denType) ? ui.denType : TYPES[0]);
const shardsOf = (type) => S.bag[typeShard(type)] || 0;

function denDetail() {
  const head = (pill) => `<div class="loc-head"><div><h2>${T('Tera Den')}</h2>
      <p class="muted">${T('A cave full of glowing crystals, where strong Terastallized Pokémon live. Beat them for Tera Shards and change the Tera types of your own Pokémon.')}</p></div>${pill}</div>`;
  if (!denOpen()) return `${head('')}<div class="locked-box">🔒 ${T`Get the ${ITEMS.teraorb.name} from the 8th gym to enter.`}</div>`;
  const type = denType(), have = shardsOf(type), shard = typeShard(type);
  return `${head(`<span class="stat-pill">Lv ${denLevel(S.party)}</span>`)}
    <div class="den-types" role="group" aria-label="${T('Pick a type')}">${TYPES.map((t) => `<button class="den-type ${t === type ? 'on' : ''}" style="--c:${TYPE_COLORS[t]}" data-act="dentype" data-type="${t}" aria-pressed="${t === type}">
      ${itemPic(typeShard(t))}<b>${typeName(t)}</b><small>${shardsOf(t)}/${DEN.cost}</small></button>`).join('')}</div>
    <div class="bridge-card den-card" style="--c:${TYPE_COLORS[type]}">
      <p class="bridge-total">${itemPic(shard)} <b>${ITEMS[shard].name}</b> <span class="muted">×${have}</span></p>
      <div class="den-acts"><button class="btn primary big" data-act="den">${T`Start a raid: ${typeName(type)}`}</button>
      <button class="btn big" data-act="denchange" ${have < DEN.cost ? 'disabled' : ''}>${T`Change a Tera type (${DEN.cost} shards)`}</button></div>
    </div>
    ${foldPart('den-rules', T('Rules'), `<ul class="tower-list">
      <li>${T('Your whole party against one Pokémon. It has far more HP than usual and is as strong as your highest level.')}</li>
      <li>${T('It Terastallizes into the type you picked right away. Which Pokémon it is, you only see in battle.')}</li>
      <li>${T('At half of its HP it shakes off status problems and lowered stats, and the stat boosts of your Pokémon are gone.')}</li>
      <li>${T('One-hit KO moves, Destiny Bond, Perish Song, Endeavor and Pain Split do not work on it, and it cannot be caught.')}</li>
      <li>${T`Every win gives 1 Tera Shard of that type. ${DEN.cost} of a type change the Tera type of one Pokémon to it.`}</li>
      <li>${T('You get no Exp. Points, EVs or money. You can come back as often as you like.')}</li></ul>`)}`;
}

function denBattle() {
  const type = denType(), foe = denFoe(type, denLevel(S.party), here().gen), name = POKEMON[foe.id].name;
  startBattle({
    kind: 'trainer', raid: true, noXp: true, noLoss: true, enemy: [foe], bg: DEN.id,
    trainer: { title: name, reward: 0, gimmick: { type: 'tera', slot: 0, tera: type }, smart: true },
    onEnd: (result) => denAfter(result, type),
  });
}
async function denAfter(result, type) {
  ui.tab = 'explore'; ui.loc = DEN.id; ui.screen = 'hub';
  if (result !== 'win') { render(); return true; }
  const id = typeShard(type);
  S.bag[id] = (S.bag[id] || 0) + 1;
  saveGame(); render();
  const left = DEN.cost - shardsOf(type);
  await alertModal(T('You won the raid!'), `<p class="bridge-prize">${itemPic(id)}<b>${ITEMS[id].name}</b></p>
    <p>${left > 0 ? T`You have ${shardsOf(type)} of ${DEN.cost}.` : T`You have ${shardsOf(type)}. That is enough to change a Pokémon's Tera type to ${typeName(type)}.`}</p>`);
  return true;
}

// Trades shards for a Tera type. on: the Pokémon's place in the party, if it's known already (canUse in screens.js).
async function denChange(type, on) {
  const id = typeShard(type);
  if (shardsOf(type) < DEN.cost) { toast(T`You need ${DEN.cost} of them. You have ${shardsOf(type)}.`); return; }
  const idx = await useTarget(id, on, T`Whose Tera type should become ${typeName(type)}?`, T`This uses ${DEN.cost} shards.`, (m) => T`Tera type: ${typeName(teraTypeOf(m))}`);
  if (idx === null) return;
  const mon = S.party[idx];
  S.bag[id] -= DEN.cost;
  mon.teraType = type;
  saveGame(); render();
  toast(T`${monName(mon)}'s Tera type is now ${typeName(type)}!`);
}
