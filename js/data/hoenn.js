// Hoenn, the third region (GAME_DESIGN.md §22): its places, challenges, gyms, League, Mart and Battle Tent. Loads after johto.js.
// Places work as in johto.js. also: who lives there besides the pool, with what chance in % (Wynaut), but isn't in the trainers' teams.
LOCATIONS.push(...[
  { id: 'route102', name: 'Route 102', badges: 0, levels: [2, 5], wild: [261, 263, 265, 270, 273, 280],
    desc: 'A short road with small ponds, between Oldale Town and Petalburg City.', trainers: ['Youngster', 'Lass'] },
  { id: 'petalburgwoods', name: 'Petalburg Woods', badges: 0, levels: [3, 8], wild: [265, 285, 287, 276, 278],
    desc: 'A thick forest full of Bug Pokémon. Slakoth doze in its treetops.', trainers: ['Bug Catcher', 'Bug Catcher', 'Lass'] },
  { id: 'granitecave', name: 'Granite Cave', badges: 1, levels: [8, 13], wild: [296, 304, 299, 302, 303],
    desc: 'A dark cave by the sea near Dewford Town, with old drawings on its walls.', trainers: ['Hiker', 'Camper', 'Picnicker'] },
  { id: 'route116', name: 'Route 116', badges: 1, levels: [10, 16], wild: [293, 290, 300, 276, 261],
    desc: 'A mountain road that leads from Rustboro City to the Rusturf Tunnel.', trainers: ['Hiker', 'Youngster', 'Lass', 'Bug Catcher'] },
  { id: 'route117', name: 'Route 117', badges: 2, levels: [15, 21], wild: [315, 313, 314, 283, 298, 252],
    desc: 'Flower beds and the Pokémon Day Care, between Mauville City and Verdanturf Town.', trainers: ['Picnicker', 'Bug Catcher', 'Lass'] },
  { id: 'route110', name: 'Route 110', badges: 2, levels: [18, 25], wild: [309, 311, 312, 316, 278, 307],
    desc: 'Grass and sea under the bridge of the Cycling Road.', trainers: ['Biker', 'Fisherman', 'Youngster'] },
  { id: 'jaggedpass', name: 'Jagged Pass', badges: 3, levels: [20, 28], wild: [322, 325, 327, 324, 296, 255],
    desc: 'A steep path of ledges down the side of Mt. Chimney. Ash and heat rise from the volcano.', trainers: ['Hiker', 'Camper', 'Picnicker', 'Black Belt'] },
  { id: 'route111', name: 'Route 111 Desert', badges: 4, levels: [24, 32], wild: [328, 331, 343, 345, 347],
    desc: 'A sandstorm never stops blowing here. Ruins and fossils lie under the sand.', trainers: ['Hiker', 'Camper', 'Picnicker'] },
  { id: 'meteorfalls', name: 'Meteor Falls', badges: 4, levels: [24, 32], wild: [333, 339, 335, 336, 337, 338, 371],
    desc: 'A cave of waterfalls where a meteorite once fell from the sky.', trainers: ['Hiker', 'Psychic', 'Cool Trainer'] },
  { id: 'fortree', name: 'Fortree Outskirts', badges: 5, levels: [25, 35], wild: [357, 352, 351, 359, 349, 318, 273, 258],
    desc: 'Routes 119 and 120 around the city in the trees: tall grass, a wide river and rain.', trainers: ['Bird Keeper', 'Bug Catcher', 'Fisherman'] },
  { id: 'mtpyre', name: 'Mt. Pyre', badges: 6, levels: [30, 40], wild: [353, 355, 358, 307],
    desc: 'The mountain where Pokémon are laid to rest. Mist covers the graves on its top.', trainers: ['Channeler', 'Psychic', 'Black Belt'] },
  { id: 'lilycovesea', name: 'Lilycove Sea', badges: 6, levels: [30, 40], wild: [320, 341, 278, 370, 318],
    desc: 'The open sea of Route 124, between Lilycove City and Mossdeep City.', trainers: ['Swimmer', 'Sailor', 'Fisherman'] },
  { id: 'shoalcave', name: 'Shoal Cave', badges: 7, levels: [32, 42], minBst: 300, wild: [361, 363],
    desc: 'The tide comes and goes in this cave. Its deepest room is always frozen.', trainers: ['Sailor', 'Cool Trainer', 'Hiker'] },
  { id: 'seafloor', name: 'Seafloor Cavern', badges: 7, levels: [32, 42], minBst: 300, wild: [366, 369, 370, 320],
    desc: 'A cavern at the bottom of the sea, where an ancient Pokémon is said to sleep.', trainers: ['Swimmer', 'Cool Trainer', 'Scientist'] },
  { id: 'evergrande', name: 'Victory Road', badges: 8, levels: [44, 54], evolved: true, minBst: 380, wild: [296, 297, 304, 305, 294, 262, 307, 308, 374],
    desc: 'The cave on Ever Grande Island. Only the strongest reach the Pokémon League at its end.', trainers: ['Cool Trainer', 'Black Belt', 'Hiker', 'Cool Trainer'] },
  { id: 'skypillar', name: 'Sky Pillar', badges: 8, levels: [44, 54], evolved: true, minBst: 380, wild: [334, 354, 356, 302, 303, 344, 329],
    desc: 'An ancient tower in the sea. It is so high that its top stands above the clouds.', trainers: ['Cool Trainer', 'Psychic', 'Bird Keeper', 'Channeler'] },
  { id: 'mirageisland', name: 'Mirage Island', badges: 8, champion: true, levels: [50, 65], evolved: true, types: null, cap: 999, minBst: 420, also: { 360: 10 },
    desc: 'An island that few have ever seen. It shows itself only to the Champion.', trainers: ['Cool Trainer', 'Cool Trainer', 'Black Belt'] },
].map((l) => ({ ...l, region: 'hoenn' })));

// champion: only for the Champion. Maxie and Archie have their official teams, so they bring a Crobat.
CHALLENGES.push(...[
  // Mega Stones (need the Mega Bracelet from Brawly)
  ['granitecave', 'Hiker', 'Arlo', 'megabracelet', 'sablenite', [[304, 25], [299, 26], [302, 28]]],
  ['granitecave', 'Picnicker', 'Tessa', 'megabracelet', 'mawilite', [[300, 25], [184, 26], [303, 28]]],
  ['route110', 'Juggler', 'Corwin', 'megabracelet', 'manectite', [[311, 25], [312, 26], [310, 28]]],
  ['route117', 'Lass', 'Wanda', 'megabracelet', 'gardevoirite', [[315, 27], [281, 28], [282, 30]]],
  ['jaggedpass', 'Hiker', 'Orson', 'megabracelet', 'cameruptite', [[324, 31], [327, 32], [323, 34]]],
  ['meteorfalls', 'Bird Keeper', 'Celeste', 'megabracelet', 'altarianite', [[277, 33], [338, 34], [334, 36]]],
  ['fortree', 'Fisherman', 'Barney', 'megabracelet', 'sharpedonite', [[279, 34], [340, 35], [319, 37]]],
  ['fortree', 'Cool Trainer', 'Rowena', 'megabracelet', 'absolite', [[352, 35], [357, 36], [359, 38]]],
  ['mtpyre', 'Black Belt', 'Koji', 'megabracelet', 'medichamite', [[297, 37], [286, 38], [308, 40]]],
  ['mtpyre', 'Channeler', 'Lenore', 'megabracelet', 'banettite', [[302, 37], [356, 38], [354, 40]]],
  ['mtpyre', 'Psychic', 'Sybil', 'megabracelet', 'chimechite', [[326, 37], [344, 38], [358, 40]]],
  ['shoalcave', 'Sailor', 'Magnar', 'megabracelet', 'glalitite', [[364, 40], [342, 41], [362, 43]]],
  ['evergrande', 'Hiker', 'Bertil', 'megabracelet', 'aggronite', [[348, 50], [297, 51], [306, 54]]],
  ['evergrande', 'Super Nerd', 'Edgar', 'megabracelet', 'metagrossite', [[295, 50], [344, 51], [376, 54]]],
  ['skypillar', 'Cool Trainer', 'Drew', 'megabracelet', 'salamencite', [[330, 50], [334, 51], [373, 54]]],
  ['skypillar', 'Channeler', 'Morgana', 'megabracelet', 'absolitez', [[354, 50], [356, 51], [359, 54]]],
  ['mirageisland', 'Cool Trainer', 'Livia', 'megabracelet', 'latiasite', [[350, 62], [282, 62], [330, 65]]],
  ['mirageisland', 'Cool Trainer', 'Evander', 'megabracelet', 'latiosite', [[376, 62], [289, 62], [373, 65]]],
  // Z-Crystals (need the Z-Ring from Flannery)
  ['route117', 'Bug Catcher', 'Lyle', 'zring', 'buginiumz', [[269, 30], [267, 31], [284, 33]]],
  ['route110', 'Biker', 'Jacob', 'zring', 'poisoniumz', [[269, 30], [336, 31], [317, 33]]],
  ['route111', 'Camper', 'Beau', 'zring', 'groundiumz', [[332, 33], [344, 36], [340, 37]]],
  ['petalburgwoods', 'Lass', 'Sylvie', 'zring', 'grassiumz', [[271, 30], [274, 31], [286, 33]]],
  ['route116', 'Lass', 'Marin', 'zring', 'fairiumz', [[184, 31], [303, 32], [282, 34]]],
  ['granitecave', 'Hiker', 'Clark', 'zring', 'steeliumz', [[303, 33], [299, 34], [305, 36]]],
].map(([loc, cls, name, needs, reward, team]) => ({ key: 'hoenn-ch-' + reward, loc, cls, name, needs, reward, team })));
CHALLENGES.push(...[
  // The orbs of Primal Reversion
  ['jaggedpass', 'Magma Leader', 'Maxie', 'redorb', [[262, 62], [169, 63], [323, 65]]],
  ['seafloor', 'Aqua Leader', 'Archie', 'blueorb', [[262, 62], [169, 63], [319, 65]]],
].map(([loc, cls, name, reward, team]) => ({ key: 'hoenn-ch-' + reward, loc, cls, name, needs: 'megabracelet', champion: true, reward, team })));

// Emerald's teams. Gym TMs: Rock Tomb, Bulk Up, Shock Wave, Overheat, Facade, Aerial Ace, Calm Mind and Water Pulse.
const HOENN_GYMS = [
  { leader: 'Roxanne', city: 'Rustboro City', type: 'Rock', badge: 'Stone Badge', team: [[74, 11], [74, 11], [299, 13]], rewards: ['tm036'] },
  { leader: 'Brawly', city: 'Dewford Town', type: 'Fighting', badge: 'Knuckle Badge', team: [[66, 17], [307, 17], [296, 20]],
    rewards: ['tm064', 'megabracelet', 'starterstone'] },
  { leader: 'Wattson', city: 'Mauville City', type: 'Electric', badge: 'Dynamo Badge', team: [[100, 21], [309, 21], [82, 23], [310, 24]],
    rewards: ['tm340'], gimmick: { type: 'mega', slot: 3, item: 'manectite' } },
  { leader: 'Flannery', city: 'Lavaridge Town', type: 'Fire', badge: 'Heat Badge', team: [[322, 24], [218, 24], [323, 26], [324, 29]],
    rewards: ['tm157', 'zring', 'firiumz', 'rockiumz', 'fightiniumz', 'electriumz'], gimmick: { type: 'mega', slot: 2, item: 'cameruptite' } },
  { leader: 'Norman', city: 'Petalburg City', type: 'Normal', badge: 'Balance Badge', team: [[327, 34], [288, 35], [264, 36], [289, 38]],
    rewards: ['tm025', 'normaliumz'], gimmick: { type: 'z', slot: 3, item: 'normaliumz' } },
  { leader: 'Winona', city: 'Fortree City', type: 'Flying', badge: 'Feather Badge', team: [[333, 34], [357, 35], [279, 35], [227, 36], [334, 40]],
    rewards: ['tm027', 'dynamaxband', 'flyiniumz'], gimmick: { type: 'mega', slot: 4, item: 'altarianite' } },
  { leader: 'Tate & Liza', city: 'Mossdeep City', type: 'Psychic', badge: 'Mind Badge', double: true, team: [[344, 44], [178, 44], [337, 46], [338, 47]],
    rewards: ['tm129', 'psychiumz'], gimmick: { type: 'z', slot: 3, item: 'psychiumz' } },
  { leader: 'Juan', city: 'Sootopolis City', type: 'Water', badge: 'Rain Badge', team: [[370, 41], [340, 41], [364, 43], [342, 43], [230, 50]],
    rewards: ['tm011', 'teraorb', 'wateriumz'], gimmick: { type: 'dmax', slot: 4 } },
];
const HOENN_FOUR = [
  { leader: 'Sidney', type: 'Dark', team: [[262, 48], [275, 48], [332, 48], [342, 49], [359, 53]], rewards: ['darkiniumz'], gimmick: { type: 'mega', slot: 4, item: 'absolite' } },
  { leader: 'Phoebe', type: 'Ghost', team: [[356, 49], [354, 50], [302, 50], [354, 51], [356, 55]], rewards: ['ghostiumz'], gimmick: { type: 'z', slot: 4, item: 'ghostiumz' } },
  { leader: 'Glacia', type: 'Ice', team: [[364, 50], [362, 51], [364, 51], [362, 52], [365, 57]], rewards: ['iciumz'], gimmick: { type: 'dmax', slot: 4 } },
  { leader: 'Drake', type: 'Dragon', team: [[372, 51], [334, 53], [230, 52], [330, 53], [373, 58]], rewards: ['dragoniumz'], gimmick: { type: 'mega', slot: 4, item: 'salamencite' } },
];

// Rematches: before you're the Champion (the ace first, then in the order they join) and after (Lv 90, the ace last). See world.js.
const HOENN_REMATCH = [
  [299, 76, 338, 346, 348, 142], [297, 68, 308, 286, 237, 106],
  [310, 82, 101, 181, 26, 135], [323, 324, 219, 38, 229, 59],
  [289, 264, 327, 295, 335, 277], [334, 279, 357, 227, 277, 18],
  [338, 337, 344, 178, 282, 326], [230, 340, 365, 342, 370, 350],
];
const HOENN_LV90 = [
  [323, 254, 142, 348, 346, 299], [306, 68, 308, 359, 286, 297],
  [357, 350, 101, 181, 82, 310], [254, 310, 219, 324, 229, 323],
  [282, 264, 354, 295, 335, 289], [260, 376, 279, 357, 227, 334],
  [229, 297, 344, 178, 337, 338], [330, 257, 340, 350, 342, 230],
];
// The League's: Sidney, Phoebe, Glacia, Drake and Wallace. Wallace keeps his team, with Whiscash first: few battle items suit it,
// and the first one chooses first.
const HOENN_LEAGUE_LV90 = [[262, 275, 332, 227, 342, 359], [302, 295, 354, 282, 94, 356], [362, 124, 131, 344, 260, 365], [334, 227, 330, 257, 230, 373], [340, 321, 73, 272, 130, 350]];

// The Mart sells what Kanto's does, plus Hoenn's evolution items, starter stones and new TMs. It leaves out what nobody in
// Hoenn can use (Max Soup) and what the gyms give (Normalium Z and their TMs).
const HOENN_ITEMS = ['prismscale', 'deepseatooth', 'deepseascale'];
const HOENN_GYM_TMS = HOENN_GYMS.map((g) => g.rewards[0]);
const HOENN_SHOP = [
  ...SHOP_ORDER.filter((k) => ITEMS[k].kind !== 'tm' && !['maxsoup', 'normaliumz'].includes(k)).flatMap((k) => (k === 'moonstone' ? [k, ...HOENN_ITEMS]
    : k === 'venusaurite' ? [252, 255, 258].flatMap((id) => STARTER_STONES[id]) : ITEMS[k].kind === 'mega' ? [] : [k])),
  ...tmsUpTo(3).map(([n]) => tmId(n)).filter((k) => !HOENN_GYM_TMS.includes(k))];

addRegion('hoenn', {
  name: 'Hoenn', professor: 'Professor Birch', offer: 'Professor Birch holds out three Poké Balls…', starters: [252, 255, 258],
  gyms: HOENN_GYMS, rematch: HOENN_REMATCH, champions: HOENN_LV90, four: HOENN_FOUR, league: HOENN_LEAGUE_LV90, shop: HOENN_SHOP,
  doubles: { wild: 10, trainers: 20 },
  champion: { leader: 'Wallace', team: () => [[321, 55], [73, 54], [272, 55], [340, 55], [130, 56], [350, 63]], gimmick: { type: 'tera', slot: 5, tera: 'Water' } },
  championIntro: 'Wallace is the Champion! "Show me the power you and your Pokémon wield. Let our battle be a graceful one!"',
  afterwards: 'Professor Birch gives you a <b>Master Ball</b>. <b>Mirage Island</b> is now open, and Ace Trainers are waiting at the places where legendary Pokémon hide.',
});

// The legendaries and the trainers before them (see LEGENDS in world.js). Rayquaza comes to who has caught Groudon and
// Kyogre, and Deoxys to who has caught Rayquaza.
LEGENDS.push(...[
  { key: 'lg-regirock', loc: 'route111', id: 377, level: 70, needs: [], foes: [
    ACE('Rosalind', 'Ace Trainer F', [[324, 88], [337, 88], [291, 89], [36, 89], [107, 90], [260, 90]], { type: 'mega', slot: 5, item: 'swampertite' }),
    ACE('Gideon', 'Ace Trainer', [[330, 88], [368, 88], [317, 89], [338, 89], [356, 90], [297, 90]], { type: 'z', slot: 5, item: 'fightiniumz' }),
    ACE('Percival', 'Ace Trainer', [[344, 88], [284, 88], [234, 89], [101, 89], [136, 90], [272, 90]], { type: 'tera', slot: 5 }),
  ] },
  { key: 'lg-regice', loc: 'shoalcave', id: 378, level: 70, needs: [], foes: [
    ACE('Ansel', 'Ace Trainer', [[335, 88], [369, 88], [275, 89], [65, 89], [208, 90], [257, 90]], { type: 'mega', slot: 5, item: 'blazikenite' }),
    ACE('Greta', 'Ace Trainer F', [[326, 88], [332, 88], [279, 89], [354, 89], [221, 90], [306, 90]], { type: 'dmax', slot: 5 }),
    ACE('Matilda', 'Ace Trainer F', [[319, 88], [127, 88], [115, 89], [358, 89], [154, 90], [310, 90]], { type: 'z', slot: 5, item: 'electriumz' }),
  ] },
  { key: 'lg-registeel', loc: 'fortree', id: 379, level: 70, needs: [], foes: [
    ACE('Cedric', 'Ace Trainer', [[336, 88], [277, 88], [82, 89], [106, 89], [103, 90], [323, 90]], { type: 'z', slot: 5, item: 'groundiumz' }),
    ACE('Ophelia', 'Ace Trainer F', [[357, 88], [321, 88], [110, 89], [135, 89], [242, 90], [308, 90]], { type: 'mega', slot: 5, item: 'medichamite' }),
    ACE('Roland', 'Ace Trainer', [[6, 88], [89, 88], [53, 89], [358, 89], [297, 90], [365, 90]], { type: 'dmax', slot: 5 }),
  ] },
  { key: 'lg-latias', loc: 'lilycovesea', id: 380, level: 70, needs: [], foes: [
    ACE('Viola', 'Ace Trainer F', [[203, 88], [49, 88], [232, 89], [275, 89], [354, 90], [350, 90]], { type: 'tera', slot: 5 }),
    ACE('Stellan', 'Ace Trainer', [[71, 88], [80, 88], [18, 89], [323, 89], [310, 90], [362, 90]], { type: 'mega', slot: 5, item: 'glalitite' }),
    ACE('Harriet', 'Ace Trainer F', [[367, 88], [57, 88], [217, 89], [248, 89], [334, 90], [303, 90]], { type: 'z', slot: 5, item: 'fairiumz' }),
  ] },
  { key: 'lg-latios', loc: 'lilycovesea', id: 381, level: 70, needs: [], foes: [
    ACE('Lucius', 'Ace Trainer', [[91, 88], [122, 88], [85, 89], [257, 89], [356, 90], [346, 90]], { type: 'dmax', slot: 5 }),
    ACE('Imogen', 'Ace Trainer F', [[131, 88], [241, 88], [38, 89], [332, 89], [330, 90], [282, 90]], { type: 'mega', slot: 5, item: 'gardevoirite' }),
    ACE('August', 'Ace Trainer', [[45, 88], [229, 88], [130, 89], [376, 89], [335, 90], [348, 90]], { type: 'tera', slot: 5 }),
  ] },
  { key: 'lg-groudon', loc: 'jaggedpass', id: 383, level: 80, needs: [], foes: [
    ACE('Delphine', 'Ace Trainer F', [[99, 88], [214, 88], [336, 89], [78, 89], [277, 90], [254, 90]], { type: 'mega', slot: 5, item: 'sceptilite' }),
    ACE('Sterling', 'Ace Trainer', [[169, 88], [157, 88], [212, 89], [359, 89], [337, 90], [340, 90]], { type: 'tera', slot: 5 }),
    ACE('Astrid', 'Ace Trainer F', [[142, 88], [24, 88], [181, 89], [295, 89], [324, 90], [342, 90]], { type: 'z', slot: 5, item: 'wateriumz' }),
  ] },
  { key: 'lg-kyogre', loc: 'seafloor', id: 382, level: 80, needs: [], foes: [
    ACE('Ferdinand', 'Ace Trainer', [[164, 88], [199, 88], [59, 89], [317, 89], [362, 90], [286, 90]], { type: 'z', slot: 5, item: 'grassiumz' }),
    ACE('Isolde', 'Ace Trainer F', [[28, 88], [121, 88], [125, 89], [254, 89], [348, 90], [334, 90]], { type: 'mega', slot: 5, item: 'altarianite' }),
    ACE('Oswald', 'Ace Trainer', [[31, 88], [189, 88], [210, 89], [319, 89], [338, 90], [295, 90]], { type: 'dmax', slot: 5 }),
  ] },
  { key: 'lg-rayquaza', loc: 'skypillar', id: 384, level: 80, needs: [382, 383], knows: 'dragonascent', foes: [
    ACE('Philippa', 'Ace Trainer F', [[94, 88], [143, 88], [346, 89], [284, 89], [237, 90], [365, 90]], { type: 'tera', slot: 5 }),
    ACE('Leander', 'Ace Trainer', [[62, 88], [233, 88], [344, 89], [197, 89], [357, 90], [306, 90]], { type: 'mega', slot: 5, item: 'aggronite' }),
    ACE('Cordelia', 'Ace Trainer F', [[224, 88], [286, 88], [76, 89], [149, 89], [359, 90], [282, 90]], { type: 'dmax', slot: 5 }),
  ] },
  { key: 'lg-deoxys', loc: 'skypillar', id: 386, level: 80, needs: [384], gift: 'meteorite', foes: [
    ACE('Maximilian', 'Ace Trainer', [[9, 88], [295, 88], [254, 89], [169, 89], [107, 90], [376, 90]], { type: 'mega', slot: 5, item: 'metagrossite' }),
    ACE('Rosamund', 'Ace Trainer F', [[211, 88], [124, 88], [291, 89], [143, 89], [297, 90], [359, 90]], { type: 'z', slot: 5, item: 'darkiniumz' }),
    ACE('Valerian', 'Ace Trainer', [[126, 88], [160, 88], [182, 89], [326, 89], [356, 90], [373, 90]], { type: 'tera', slot: 5 }),
  ] },
  // Steven, the Champion of Ruby and Sapphire, waits in Meteor Falls as in Emerald. Like Oak and Red he has full EVs.
  { key: 'lg-jirachi', loc: 'meteorfalls', id: 385, level: 80, needs: regionSpecies('hoenn').map((p) => p.id).filter((id) => id !== 385), foes: [
    { name: 'Steven', sprite: 'Steven', team: [[344, 93], [227, 94], [348, 95], [346, 96], [306, 97], [376, 98]], gimmick: { type: 'mega', slot: 5, item: 'metagrossite' }, evs: 252 },
  ] },
]);

// ---------- Battle Tent: Hoenn's signature place (GAME_DESIGN.md section 5) ----------
// Three battles in a row with three Pokémon, by the rules of one of Emerald's three tents. The rules of battle are in
// js/engine/tent.js, the visit is in js/ui/tent.js.
// rental: the Pokémon come from the tent. rules: how it battles (Battle's `rules`).
const TENT = {
  id: 'hoenn-tent', region: 'hoenn', team: 3, battles: 3, rentals: 6,
  pay: 300, prize: 'lavacookie', prizes: 3, // money: times the level of the visit, as much as a whole Nugget Bridge run
  tents: {
    slateport: { town: 'Slateport City', rental: true },
    verdanturf: { town: 'Verdanturf Town', rules: 'palace' },
    fallarbor: { town: 'Fallarbor Town', rules: 'arena' },
  },
};
SIGNATURE_PLACES.hoenn = { id: TENT.id, name: 'Battle Tent', blurb: 'Three battles, three rules' };
