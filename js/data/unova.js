// Unova, the fifth region (GAME_DESIGN.md §22): its places, challenges, gyms, League, Mart and the World Tournament. Loads after sinnoh.js.
// Places work as in johto.js and hoenn.js.
LOCATIONS.push(...[
  { id: 'route20', name: 'Route 20', badges: 0, levels: [2, 5], wild: [504, 509, 519, 540],
    desc: 'A green path with little ponds between Floccesy Town and Virbank City. Every season gives it other colors.', trainers: ['Youngster', 'Lass'] },
  { id: 'dreamyard', name: 'Dreamyard', badges: 0, levels: [3, 8], wild: [506, 517, 522, 511, 513, 515],
    desc: 'The ruins of an old laboratory near Striaton City. Mist that shows dreams drifts through them.', trainers: ['Youngster', 'Lass', 'Psychic'] },
  { id: 'wellspringcave', name: 'Wellspring Cave', badges: 1, levels: [8, 13], wild: [524, 527, 529, 550],
    desc: 'A cave near Nacrene City. Clear water springs from the rock deep inside.', trainers: ['Hiker', 'Camper', 'Picnicker'] },
  { id: 'pinwheelforest', name: 'Pinwheel Forest', badges: 1, levels: [10, 16], wild: [532, 535, 543, 546, 548, 538, 539],
    desc: 'A forest where the trees stand so close that it is always dim. Fighters train at its edge.', trainers: ['Bug Catcher', 'Black Belt', 'Lass', 'Bug Catcher'] },
  { id: 'desertresort', name: 'Desert Resort', badges: 2, levels: [15, 21], wild: [551, 554, 557, 559, 556, 561, 498],
    desc: 'A desert where the sandstorm never rests. Statues of Darmanitan stand still in the sand.', trainers: ['Hiker', 'Psychic', 'Picnicker'] },
  { id: 'reliccastle', name: 'Relic Castle', badges: 2, levels: [18, 25], wild: [562, 551, 564, 566, 636],
    desc: 'A castle built 2,500 years ago, and buried by the desert. Sand runs down from floor to floor.', trainers: ['Scientist', 'Psychic', 'Hiker'] },
  { id: 'route5', name: 'Route 5', badges: 3, levels: [20, 28], wild: [572, 568, 574, 577, 587, 590, 531],
    desc: 'The road between Nimbasa City and the Driftveil Drawbridge. Artists and performers meet here.', trainers: ['Beauty', 'Juggler', 'Rocker'] },
  { id: 'lostlornforest', name: 'Lostlorn Forest', badges: 3, levels: [20, 28], wild: [585, 546, 548, 543, 531, 570, 495],
    desc: 'A quiet forest behind a waterfall. Travelers tell of a camper in it that was never there.', trainers: ['Picnicker', 'Camper', 'Bug Catcher'] },
  { id: 'driftveil', name: 'Driftveil Outskirts', badges: 4, levels: [24, 32], wild: [580, 582, 592, 550, 572, 594, 501],
    desc: 'The harbor outside Driftveil City, with its drawbridge, its market and the Cold Storage.', trainers: ['Sailor', 'Fisherman', 'Swimmer'] },
  { id: 'chargestonecave', name: 'Chargestone Cave', badges: 5, levels: [25, 35], wild: [595, 597, 599, 602, 524, 529],
    desc: 'A cave full of stones that hold electricity. Some of them float in the air, glowing blue.', trainers: ['Scientist', 'Hiker', 'Super Nerd'] },
  { id: 'celestialtower', name: 'Celestial Tower', badges: 5, levels: [25, 35], wild: [607, 605, 574, 577],
    desc: 'A tower where Pokémon rest in peace. People ring the bell on its roof to remember them.', trainers: ['Channeler', 'Psychic', 'Beauty'] },
  { id: 'icirrusmoor', name: 'Moor of Icirrus', badges: 6, levels: [30, 40], wild: [618, 535, 588, 616],
    desc: 'A marsh near Icirrus City, with shallow water and tall reeds. It freezes over in winter.', trainers: ['Fisherman', 'Bug Catcher', 'Camper'] },
  { id: 'twistmountain', name: 'Twist Mountain', badges: 6, levels: [30, 40], wild: [613, 615, 631, 632, 527, 532],
    desc: 'A mountain with an open mine that winds down into the deep. Machines and miners work in it.', trainers: ['Hiker', 'Black Belt', 'Hiker'] },
  { id: 'dragonspiral', name: 'Dragonspiral Tower', badges: 7, levels: [32, 42], minBst: 300, wild: [622, 619, 621, 610, 582, 585],
    desc: 'The oldest tower in Unova, standing in a moat. A legendary Dragon is said to wait for a hero at its top.', trainers: ['Cool Trainer', 'Black Belt', 'Psychic'] },
  { id: 'route11', name: 'Route 11', badges: 8, levels: [44, 54], evolved: true, minBst: 380, wild: [624, 627, 629, 626, 523, 591, 510],
    desc: 'A road with a river and a small waterfall, between Opelucid City and the Village Bridge.', trainers: ['Cool Trainer', 'Bird Keeper', 'Picnicker', 'Cool Trainer'] },
  { id: 'unovavictoryroad', name: 'Victory Road', badges: 8, levels: [44, 54], evolved: true, minBst: 380, wild: [525, 533, 530, 619, 621, 631, 632, 633],
    desc: 'The last way to the Pokémon League of Unova, past cliffs, caves and the ruins of a castle.', trainers: ['Cool Trainer', 'Black Belt', 'Hiker', 'Cool Trainer'] },
  { id: 'giantchasm', name: 'Giant Chasm', badges: 8, levels: [44, 54], evolved: true, minBst: 380, wild: [582, 583, 613, 614, 615, 531, 581],
    desc: 'A crater near Lacunosa Town that a meteorite left behind. The cold in its heart never fades.', trainers: ['Cool Trainer', 'Psychic', 'Hiker', 'Scientist'] },
  { id: 'naturepreserve', name: 'Nature Preserve', badges: 8, champion: true, levels: [50, 65], evolved: true, types: null, cap: 999, minBst: 420,
    desc: 'Untouched woods far from every city, which can only be reached by plane. Only the Champion may land here.', trainers: ['Cool Trainer', 'Cool Trainer', 'Black Belt'] },
].map((l) => ({ ...l, region: 'unova' })));

CHALLENGES.push(...[
  // Mega Stones (need the Mega Bracelet from Roxie)
  ['route5', 'Beauty', 'Celine', 'megabracelet', 'audinite', [[572, 27], [510, 28], [531, 30]]],
  ['twistmountain', 'Black Belt', 'Gunther', 'megabracelet', 'scraftinite', [[533, 37], [539, 38], [560, 40]]],
  ['celestialtower', 'Channeler', 'Ottilie', 'megabracelet', 'chandelurite', [[563, 39], [575, 40], [609, 42]]],
  ['dragonspiral', 'Hiker', 'Barnaby', 'megabracelet', 'golurkite', [[619, 40], [621, 41], [623, 43]]],
  ['unovavictoryroad', 'Pokémon Trainer', 'Hugh', 'megabracelet', 'eelektrossite', [[521, 50], [626, 51], [604, 54]]],
  // Z-Crystals (need the Z-Ring from Elesa)
  ['pinwheelforest', 'Pokémon Trainer', 'Cilan', 'zring', 'grassiumz', [[556, 31], [547, 32], [512, 34]]],
  ['desertresort', 'Pokémon Trainer', 'Chili', 'zring', 'firiumz', [[554, 31], [631, 32], [514, 34]]],
  ['wellspringcave', 'Pokémon Trainer', 'Cress', 'zring', 'wateriumz', [[550, 31], [536, 32], [516, 34]]],
  ['lostlornforest', 'Pokémon Trainer', 'Bianca', 'zring', 'fairiumz', [[508, 32], [518, 33], [547, 34]]],
  ['chargestonecave', 'Pokémon Trainer', 'Colress', 'zring', 'steeliumz', [[597, 36], [596, 37], [600, 39]]],
  ['twistmountain', 'Pokémon Trainer', 'Brycen', 'zring', 'iciumz', [[583, 37], [615, 37], [614, 39]]],
  ['dragonspiral', 'Pokémon Trainer', 'N', 'zring', 'rockiumz', [[567, 41], [571, 42], [565, 43]]],
].map(([loc, cls, name, needs, reward, team]) => ({ key: 'unova-ch-' + reward, loc, cls, name, needs, reward, team })));

// The teams of Black 2 and White 2. Gym TMs: Work Up, Venoshock, Struggle Bug, Volt Switch, Bulldoze, Acrobatics, Dragon Tail and Scald.
const UNOVA_GYMS = [
  { leader: 'Cheren', city: 'Aspertia City', type: 'Normal', badge: 'Basic Badge', team: [[504, 11], [506, 13]], rewards: ['workup'] },
  { leader: 'Roxie', city: 'Virbank City', type: 'Poison', badge: 'Toxic Badge', team: [[109, 18], [544, 20]], rewards: ['venoshock', 'megabracelet', 'starterstone'] },
  { leader: 'Burgh', city: 'Castelia City', type: 'Bug', badge: 'Insect Badge', team: [[541, 22], [557, 22], [542, 24]], rewards: ['strugglebug'] },
  { leader: 'Elesa', city: 'Nimbasa City', type: 'Electric', badge: 'Bolt Badge', team: [[587, 27], [180, 27], [523, 29]],
    rewards: ['voltswitch', 'zring', 'poisoniumz', 'buginiumz', 'electriumz'] },
  { leader: 'Clay', city: 'Driftveil City', type: 'Ground', badge: 'Quake Badge', team: [[552, 36], [28, 36], [530, 38]],
    rewards: ['bulldoze', 'groundiumz'], gimmick: { type: 'mega', slot: 2, item: 'excadrite' } },
  { leader: 'Skyla', city: 'Mistralton City', type: 'Flying', badge: 'Jet Badge', team: [[528, 38], [227, 38], [581, 40]],
    rewards: ['acrobatics', 'dynamaxband', 'flyiniumz'], gimmick: { type: 'z', slot: 2, item: 'flyiniumz' } },
  { leader: 'Drayden', city: 'Opelucid City', type: 'Dragon', badge: 'Legend Badge', team: [[621, 45], [330, 45], [612, 47]],
    rewards: ['dragontail', 'dragoniumz'], gimmick: { type: 'z', slot: 2, item: 'dragoniumz' } },
  { leader: 'Marlon', city: 'Humilau City', type: 'Water', badge: 'Wave Badge', team: [[565, 48], [321, 48], [593, 50]],
    rewards: ['scald', 'teraorb'], gimmick: { type: 'dmax', slot: 2 } },
];
for (const g of UNOVA_GYMS) g.rewards[0] = tmId(TM_LIST.find(([, m]) => m === g.rewards[0])[0]);
const UNOVA_FOUR = [
  { leader: 'Shauntal', type: 'Ghost', team: [[563, 50], [426, 50], [623, 51], [609, 53]], rewards: ['ghostiumz'], gimmick: { type: 'mega', slot: 3, item: 'chandelurite' } },
  { leader: 'Grimsley', type: 'Dark', team: [[510, 51], [553, 52], [560, 53], [625, 55]], rewards: ['darkiniumz'], gimmick: { type: 'mega', slot: 2, item: 'scraftinite' } },
  { leader: 'Caitlin', type: 'Psychic', team: [[518, 52], [579, 53], [561, 53], [576, 57]], rewards: ['psychiumz'], gimmick: { type: 'dmax', slot: 3 } },
  { leader: 'Marshal', type: 'Fighting', team: [[538, 53], [539, 53], [620, 54], [534, 58]], rewards: ['fightiniumz'], gimmick: { type: 'z', slot: 3, item: 'fightiniumz' } },
];

// Rematches: before you're the Champion (the ace first, then in the order they join) and after (Lv 90, the ace last). See world.js.
const UNOVA_REMATCH = [
  [508, 505, 573, 521, 626, 531], [545, 110, 569, 591, 169, 452],
  [542, 558, 589, 617, 596, 637], [523, 587, 181, 596, 604, 462],
  [530, 553, 28, 623, 537, 618], [581, 528, 227, 521, 561, 628],
  [612, 621, 330, 334, 635, 373], [593, 565, 321, 581, 537, 503],
];
const UNOVA_LV90 = [
  [579, 593, 531, 573, 626, 508], [581, 625, 110, 569, 169, 545],
  [565, 530, 589, 617, 637, 542], [497, 614, 587, 181, 604, 523],
  [598, 609, 553, 28, 623, 530], [530, 534, 528, 227, 628, 581],
  [625, 555, 621, 330, 635, 612], [553, 637, 565, 321, 537, 593],
];
// The League's: Shauntal, Grimsley, Caitlin, Marshal and Iris. Grimsley's Scrafty goes last here, because the last one uses the gimmick.
const UNOVA_LEAGUE_LV90 = [[426, 563, 620, 478, 623, 609], [510, 553, 630, 637, 625, 560], [518, 579, 561, 475, 609, 576], [538, 539, 620, 567, 545, 534], [635, 621, 567, 306, 131, 612]];

// The Mart sells what Kanto's does, plus Unova's evolution items, starter stones and new TMs. It leaves out the gyms' TMs.
const UNOVA_ITEMS = ['sunstone', 'shinystone', 'duskstone'];
const UNOVA_GYM_TMS = UNOVA_GYMS.map((g) => g.rewards[0]);
const UNOVA_SHOP = [
  ...SHOP_ORDER.filter((k) => ITEMS[k].kind !== 'tm').flatMap((k) => (k === 'moonstone' ? [k, ...UNOVA_ITEMS]
    : k === 'venusaurite' ? [495, 498, 501].flatMap((id) => STARTER_STONES[id]) : ITEMS[k].kind === 'mega' ? [] : [k])),
  ...tmsUpTo(5).map(([n]) => tmId(n)).filter((k) => !UNOVA_GYM_TMS.includes(k))];

addRegion('unova', {
  name: 'Unova', professor: 'Professor Juniper', offer: 'Professor Juniper has sent you a gift box. There are three Poké Balls in it…', starters: [495, 498, 501],
  gyms: UNOVA_GYMS, rematch: UNOVA_REMATCH, champions: UNOVA_LV90, four: UNOVA_FOUR, league: UNOVA_LEAGUE_LV90, shop: UNOVA_SHOP,
  doubles: { wild: 10, trainers: 20 },
  champion: { leader: 'Iris', team: () => [[635, 55], [621, 54], [567, 55], [306, 55], [131, 56], [612, 63]], gimmick: { type: 'tera', slot: 5, tera: 'Dragon' } },
  championIntro: 'Iris is the Champion! "I\'ll use the Pokémon I love to win this! Get ready, here we come!"',
  afterwards: 'Professor Juniper gives you a <b>Master Ball</b>. <b>The Nature Preserve</b> is now open, and Ace Trainers are waiting at the places where legendary Pokémon hide.',
});

// The legendaries and the trainers before them (see LEGENDS in world.js). Landorus comes to who has caught Tornadus and Thundurus,
// Kyurem to who has caught Reshiram and Zekrom, and Keldeo to who has caught the other three Swords of Justice.
LEGENDS.push(...[
  { key: 'lg-cobalion', loc: 'chargestonecave', id: 638, level: 70, needs: [], foes: [
    ACE('Alaric', 'Ace Trainer', [[601, 88], [591, 88], [426, 89], [584, 89], [321, 90], [500, 90]], { type: 'mega', slot: 5, item: 'emboarite' }),
    ACE('Bettina', 'Ace Trainer F', [[598, 88], [558, 88], [260, 89], [101, 89], [569, 90], [628, 90]], { type: 'z', slot: 5, item: 'flyiniumz' }),
    ACE('Caspian', 'Ace Trainer', [[617, 88], [36, 88], [457, 89], [561, 89], [604, 90], [635, 90]], { type: 'tera', slot: 5 }),
  ] },
  { key: 'lg-terrakion', loc: 'unovavictoryroad', id: 639, level: 70, needs: [], foes: [
    ACE('Daphne', 'Ace Trainer F', [[143, 88], [523, 88], [110, 89], [107, 89], [567, 90], [537, 90]], { type: 'z', slot: 5, item: 'wateriumz' }),
    ACE('Edmund', 'Ace Trainer', [[160, 88], [122, 88], [591, 89], [601, 89], [584, 90], [553, 90]], { type: 'dmax', slot: 5 }),
    ACE('Felicity', 'Ace Trainer F', [[338, 88], [593, 88], [630, 89], [71, 89], [538, 90], [530, 90]], { type: 'mega', slot: 5, item: 'excadrite' }),
  ] },
  { key: 'lg-virizion', loc: 'pinwheelforest', id: 640, level: 70, needs: [], foes: [
    ACE('Godfrey', 'Ace Trainer', [[514, 88], [537, 88], [68, 89], [115, 89], [579, 90], [596, 90]], { type: 'tera', slot: 5 }),
    ACE('Hazel', 'Ace Trainer F', [[550, 88], [3, 88], [555, 89], [635, 89], [106, 90], [531, 90]], { type: 'mega', slot: 5, item: 'audinite' }),
    ACE('Ignatius', 'Ace Trainer', [[429, 88], [232, 88], [606, 89], [630, 89], [539, 90], [526, 90]], { type: 'z', slot: 5, item: 'rockiumz' }),
  ] },
  { key: 'lg-tornadus', loc: 'route5', id: 641, level: 70, needs: [], foes: [
    ACE('Josephine', 'Ace Trainer F', [[526, 88], [598, 88], [128, 89], [80, 89], [229, 90], [545, 90]], { type: 'mega', slot: 5, item: 'scolipite' }),
    ACE('Kendrick', 'Ace Trainer', [[503, 88], [508, 88], [257, 89], [45, 89], [473, 90], [625, 90]], { type: 'z', slot: 5, item: 'darkiniumz' }),
    ACE('Leonora', 'Ace Trainer F', [[573, 88], [631, 88], [55, 89], [518, 89], [135, 90], [497, 90]], { type: 'dmax', slot: 5 }),
  ] },
  { key: 'lg-thundurus', loc: 'route11', id: 642, level: 70, needs: [], foes: [
    ACE('Montague', 'Ace Trainer', [[477, 88], [594, 88], [466, 89], [621, 89], [409, 90], [637, 90]], { type: 'z', slot: 5, item: 'buginiumz' }),
    ACE('Nicolette', 'Ace Trainer F', [[576, 88], [87, 88], [217, 89], [526, 89], [604, 90], [598, 90]], { type: 'tera', slot: 5 }),
    ACE('Orlando', 'Ace Trainer', [[497, 88], [563, 88], [358, 89], [411, 89], [335, 90], [560, 90]], { type: 'mega', slot: 5, item: 'scraftinite' }),
  ] },
  { key: 'lg-victini', loc: 'dreamyard', id: 494, level: 80, needs: [], knows: 'vcreate', foes: [
    ACE('Priscilla', 'Ace Trainer F', [[620, 88], [596, 88], [357, 89], [442, 89], [196, 90], [503, 90]], { type: 'dmax', slot: 5 }),
    ACE('Quincy', 'Ace Trainer', [[407, 88], [359, 88], [631, 89], [615, 89], [468, 90], [604, 90]], { type: 'mega', slot: 5, item: 'eelektrossite' }),
    ACE('Ramona', 'Ace Trainer F', [[424, 88], [469, 88], [565, 89], [625, 89], [623, 90], [579, 90]], { type: 'z', slot: 5, item: 'psychiumz' }),
  ] },
  { key: 'lg-reshiram', loc: 'dragonspiral', id: 643, level: 80, needs: [], foes: [
    ACE('Sebastian', 'Ace Trainer', [[523, 88], [589, 88], [538, 89], [203, 89], [9, 90], [609, 90]], { type: 'mega', slot: 5, item: 'chandelurite' }),
    ACE('Theodora', 'Ace Trainer F', [[94, 88], [512, 88], [130, 89], [437, 89], [558, 90], [534, 90]], { type: 'z', slot: 5, item: 'fightiniumz' }),
    ACE('Ulric', 'Ace Trainer', [[565, 88], [547, 88], [573, 89], [34, 89], [471, 90], [576, 90]], { type: 'tera', slot: 5 }),
  ] },
  { key: 'lg-zekrom', loc: 'dragonspiral', id: 644, level: 80, needs: [], foes: [
    ACE('Verity', 'Ace Trainer F', [[586, 88], [612, 88], [340, 89], [435, 89], [632, 90], [584, 90]], { type: 'z', slot: 5, item: 'iciumz' }),
    ACE('Winston', 'Ace Trainer', [[324, 88], [621, 88], [127, 89], [625, 89], [620, 90], [569, 90]], { type: 'dmax', slot: 5 }),
    ACE('Xenia', 'Ace Trainer F', [[567, 88], [614, 88], [516, 89], [254, 89], [234, 90], [623, 90]], { type: 'mega', slot: 5, item: 'golurkite' }),
  ] },
  { key: 'lg-landorus', loc: 'naturepreserve', id: 645, level: 80, needs: [641, 642], gift: 'revealglass', foes: [
    ACE('Yorick', 'Ace Trainer', [[472, 88], [275, 88], [241, 89], [615, 89], [555, 90], [620, 90]], { type: 'tera', slot: 5 }),
    ACE('Zelda', 'Ace Trainer F', [[626, 88], [38, 88], [197, 89], [581, 89], [497, 90], [376, 90]], { type: 'mega', slot: 5, item: 'metagrossite' }),
    ACE('Ambrose', 'Ace Trainer', [[508, 88], [537, 88], [78, 89], [154, 89], [560, 90], [612, 90]], { type: 'z', slot: 5, item: 'dragoniumz' }),
  ] },
  { key: 'lg-kyurem', loc: 'giantchasm', id: 646, level: 80, needs: [643, 644], gift: 'dnasplicers', foes: [
    ACE('Blanche', 'Ace Trainer F', [[365, 88], [539, 88], [295, 89], [514, 89], [103, 90], [181, 90]], { type: 'mega', slot: 5, item: 'ampharosite' }),
    ACE('Cornelius', 'Ace Trainer', [[478, 88], [213, 88], [628, 89], [594, 89], [576, 90], [523, 90]], { type: 'z', slot: 5, item: 'electriumz' }),
    ACE('Drusilla', 'Ace Trainer F', [[623, 88], [589, 88], [18, 89], [518, 89], [139, 90], [555, 90]], { type: 'dmax', slot: 5 }),
    // N, the fourth and last one: his last team from Black and White, with Sigilyph for his Reshiram or Zekrom.
    { name: 'N', sprite: 'N', team: [[561, 90], [584, 90], [601, 91], [567, 91], [565, 92], [571, 93]], gimmick: { type: 'z', slot: 5, item: 'darkiniumz' } },
  ] },
  { key: 'lg-keldeo', loc: 'icirrusmoor', id: 647, level: 80, needs: [638, 639, 640], foes: [
    ACE('Eustace', 'Ace Trainer', [[97, 88], [395, 88], [330, 89], [614, 89], [545, 90], [549, 90]], { type: 'z', slot: 5, item: 'grassiumz' }),
    ACE('Francesca', 'Ace Trainer F', [[461, 88], [475, 88], [632, 89], [612, 89], [89, 90], [567, 90]], { type: 'tera', slot: 5 }),
    ACE('Gilbert', 'Ace Trainer', [[346, 88], [124, 88], [454, 89], [503, 89], [617, 90], [373, 90]], { type: 'mega', slot: 5, item: 'salamencite' }),
  ] },
  { key: 'lg-meloetta', loc: 'lostlornforest', id: 648, level: 80, needs: [], knows: 'relicsong', foes: [
    ACE('Honoria', 'Ace Trainer F', [[581, 88], [606, 88], [136, 89], [460, 89], [534, 90], [626, 90]], { type: 'dmax', slot: 5 }),
    ACE('Jasper', 'Ace Trainer', [[512, 88], [419, 88], [57, 89], [462, 89], [609, 90], [248, 90]], { type: 'mega', slot: 5, item: 'tyranitarite' }),
    ACE('Katarina', 'Ace Trainer F', [[326, 88], [445, 88], [500, 89], [556, 89], [516, 90], [589, 90]], { type: 'z', slot: 5, item: 'steeliumz' }),
  ] },
  // Ghetsis waits in the Giant Chasm with his team from Black 2 and White 2. Like Oak, Red, Steven and Cyrus he has full EVs.
  { key: 'lg-genesect', loc: 'giantchasm', id: 649, level: 80, needs: regionSpecies('unova').map((p) => p.id).filter((id) => id !== 649), knows: 'technoblast', gift: ['dousedrive', 'shockdrive', 'burndrive', 'chilldrive'], foes: [
    { name: 'Ghetsis', sprite: 'Ghetsis', team: [[563, 93], [537, 94], [604, 95], [452, 96], [454, 97], [635, 98]], gimmick: { type: 'tera', slot: 5, tera: 'Dark' }, evs: 252 },
  ] },
]);

// ---------- The Pokémon World Tournament: Unova's signature place (GAME_DESIGN.md section 5) ----------
// You and seven gym leaders of a region you have finished, in a knockout of three rounds. Your three Pokémon aren't healed in
// between. The rules are in js/engine/pwt.js, the screen is in js/ui/pwt.js.
const PWT = {
  id: 'unova-tournament', region: 'unova', rounds: 3, team: 3,
  pay: 300, second: 100, // times the level: for winning, and for losing the final
  wings: ['healthwing', 'musclewing', 'resistwing', 'geniuswing', 'cleverwing', 'swiftwing'], prizes: 10, // of the kind you choose
};
SIGNATURE_PLACES.unova = { id: PWT.id, name: 'Pokémon World Tournament', blurb: 'Beat gym leaders' };
