// The player guide: what a player needs to know, in topics that open with a tap (GAME_DESIGN.md §17). It opens from the
// title screen and the top bar, so its texts can't use the save (S): there may be none yet.

// Each topic: its key in ui.folds, its title and its points.
const guideTopics = () => [
  ['start', T('First steps'), [
    T('Your goal is to win 8 gym badges, then beat the Elite Four and the Champion in the Pokémon League. Both are under Gyms.'),
    T('In Explore, pick a place and walk through the tall grass to meet wild Pokémon. Sometimes you find an item or money instead.'),
    T('Every badge raises your level cap and opens new places. The Poké Mart also sells more as you win badges.'),
    T('The first healthy Pokémon in your party goes into battle first. You can change the order under Party.'),
    T('Auto heal, at the top of the screen, heals your team after every battle. If you switch it off, you have to heal with items.'),
    T('The game saves by itself in this browser. Log in if you want to go on with the same save on another device.'),
  ]],
  ['battle', T('Battles'), [
    T('Tap a move to read what it does. Tap it again to use it.'),
    T('Each move shows how well it works on the foe: ◎ super effective, ○ effective, △ not very effective, ✕ no effect.'),
    T('A move of the same type as the Pokémon using it does 50% more damage.'),
    T('Tap an HP box to see what that Pokémon is weak to and which of its stats went up or down.'),
    T("Switching Pokémon and using an item both take your turn. With Easy mode on, you may switch for free each time you defeat one of a trainer's Pokémon."),
    T('When you lose, your team is healed but you usually drop some money. You can run from wild Pokémon, but forfeiting a trainer battle counts as a loss.'),
  ]],
  ['double', T('Double battles'), [
    T('From Hoenn on, some battles are two against two: a few in the wild, some trainers and one gym in Hoenn.'),
    T('You need two healthy Pokémon for one. The first two in your party start.'),
    T('Choose what your first Pokémon does, then your second one. For most attacks you also choose which foe to hit.'),
    T('Some moves hit both foes, and a few, such as Earthquake, hit your own partner too. They do a little less damage then.'),
    T('When you throw a ball, only one wild Pokémon may be left.'),
  ]],
  ['catch', T('Catching Pokémon'), [
    T("You can only catch wild Pokémon, never a trainer's."),
    T('Lower its HP before you throw a ball. Any status condition helps, and sleep and freezing help most.'),
    T('The Mart sells Great Balls from 2 badges on and Ultra Balls from 4.'),
    T('Pokémon with a high level are harder to catch while you have few badges.'),
    T('You get no Exp. Points for a catch.'),
    T('When your party is full, new Pokémon go to the PC. You can swap them into your party there at any time.'),
    T('The Pokédex tells you where to find every Pokémon, even those you have never seen.'),
    T('Very rarely, about 1 time in 4,096, a Pokémon is shiny: it has other colors, and a star by its name. Nothing else about it is different.'),
    T('The Shiny Dex, in the Pokédex, shows every shiny Pokémon you have had. Complete the Pokédex of a region to get the Shiny Charm, which makes shiny wild Pokémon three times as likely.'),
  ]],
  ['grow', T('Growing stronger'), [
    T("At the level cap, shown at the top of the screen, a Pokémon stops getting Exp. Points until you win the next badge."),
    T('Your whole party gets Exp. Points, except fainted Pokémon. Those that stayed out of the battle get half, or all of it with the Exp. Share from the Mart.'),
    T('To level up faster, switch on Fast XP at the top of the screen or battle at the Training Grounds. Each doubles your Exp. Points.'),
    T("Some Pokémon evolve at a certain level, others with an item from your Bag. The Evolution tab of a Pokémon you've caught shows how, in the Pokédex."),
    T('You can use a TM as often as you like. Forgotten a move? "Moves" on a Pokémon\'s card under Party brings it back for free.'),
    T('"Use item" on that card shows everything in your Bag that does something for that Pokémon right now.'),
  ]],
  ['money', T('Money and items'), [
    T('Trainers pay you when you win. You can battle them again, but route trainers then pay half.'),
    T("Every region has a special place for prizes, near the top of Explore: the Nugget Bridge Challenge in Kanto, the Bug-Catching Contest in Johto, the Battle Tent in Hoenn, the Underground in Sinnoh and the Pokémon World Tournament in Unova. They are open from the start."),
    T('Gym leaders you have beaten pay the full prize in every rematch, and their teams grow with you.'),
    T('The Mart buys your items for half their price. A Nugget sells for its full value.'),
    T('A Pokémon can hold one item, which you give it from the Bag or on the Party page. It eats a held berry by itself when it needs it.'),
  ]],
  ['gimmick', T('Mega Evolution, Z-Moves, Dynamax and Terastallization'), [
    T('You can use one of these per battle, once. In each region the 2nd, 4th, 6th and 8th gym leaders give you the key items for them, in this order.'),
    ...['mega', 'z', 'dmax', 'tera'].map((k) => T(GIMMICK_HELP[k])),
    T('Mega Stones and Z-Crystals come from gym leaders, the Elite Four, the Mart and the trainers under Challenges in Explore.'),
  ]],
  ['den', T('The Tera Den'), [
    T('It opens in Explore when you get the Tera Orb. Pick a type and battle a strong Pokémon that has Terastallized into it, with your whole party.'),
    T('Every win gives a Tera Shard of that type, and 5 of a type change the Tera type of one Pokémon to it. You can come back as often as you like.'),
  ]],
  ['champion', T('After you become Champion'), [
    T('The level cap is gone, and one more place opens in the region.'),
    T('Legendary Pokémon can now be earned. For most of them you beat three Ace Trainers in a row, with your team healed in between, and then you get one chance to catch it.'),
    T('The Battle Tower opens in Explore. Win as many battles in a row as you can and buy rare items with the points.'),
    T('Once you are the Champion of Hoenn, the Battle Tower also has double battles, with a streak and prizes of their own.'),
    T('If there is a region you have not been to yet, you can start a journey there with its tab at the top of Explore. You begin again with a new partner, and everything you own is put away until you are the Champion there.'),
  ]],
];

function openGuide() {
  if (!('guide-start' in ui.folds)) ui.folds['guide-start'] = true; // the first topic is open the first time
  modal({
    title: T('Guide'), wide: true, pinned: true, dismissable: true, buttons: [{ label: T('Close'), value: null }],
    body: `<div class="guide">${guideTopics().map(([key, title, points]) =>
      foldPart(`guide-${key}`, title, `<ul>${points.map((p) => `<li>${p}</li>`).join('')}</ul>`, true)).join('')}</div>`,
  });
}
const guideButton = () => `<button class="btn ghost guidebtn" data-act="guide">${T('Guide')}</button>`;
