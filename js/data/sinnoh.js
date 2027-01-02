// Sinnoh, the fourth region (GAME_DESIGN.md §22): its places, challenges, gyms, League, Mart and the Underground. Loads after hoenn.js.
// Places work as in johto.js and hoenn.js.
LOCATIONS.push(...[
  { id: 'lakeverity', name: 'Lake Verity', badges: 0, levels: [2, 5], wild: [396, 399, 401, 403],
    desc: 'A quiet lake near Twinleaf Town. People say that a Pokémon of emotion sleeps on its island.', trainers: ['Youngster', 'Lass'] },
  { id: 'route204', name: 'Route 204', badges: 0, levels: [3, 8], wild: [396, 399, 403, 406, 280],
    desc: 'Ponds and trees line this path between Jubilife City and Floaroma Town.', trainers: ['Bug Catcher', 'Lass', 'Youngster'] },
  { id: 'windworks', name: 'Valley Windworks', badges: 1, levels: [8, 13], wild: [417, 422, 418, 425, 403],
    desc: 'Windmills turn in the wind that always blows here. Balloons drift by on Fridays.', trainers: ['Camper', 'Picnicker', 'Scientist'] },
  { id: 'eternaforest', name: 'Eterna Forest', badges: 1, levels: [10, 16], wild: [427, 412, 415, 420, 406, 190],
    desc: 'A dark old forest where time seems to stand still. A mossy rock lies among the trees.', trainers: ['Bug Catcher', 'Bug Catcher', 'Lass', 'Psychic'] },
  { id: 'waywardcave', name: 'Wayward Cave', badges: 2, levels: [15, 21], wild: [436, 299, 433, 434, 443],
    desc: 'A maze of dark tunnels under the Cycling Road. It is easy to lose your way here.', trainers: ['Hiker', 'Camper', 'Picnicker'] },
  { id: 'route209', name: 'Route 209', badges: 2, levels: [18, 25], wild: [438, 439, 280, 441, 431, 175, 387],
    desc: 'A road with little streams, east of Hearthome City. The Lost Tower stands beside it.', trainers: ['Fisherman', 'Camper', 'Beauty'] },
  { id: 'oldchateau', name: 'Old Chateau', badges: 3, levels: [20, 28], wild: [355, 200, 198, 425, 479],
    desc: 'An empty mansion deep in Eterna Forest. Something lives in its old television.', trainers: ['Channeler', 'Psychic', 'Lass'] },
  { id: 'trophygarden', name: 'Trophy Garden', badges: 3, levels: [20, 28], rares: 15, wild: [133, 137, 440, 446, 427, 417, 420],
    desc: 'The garden behind the Pokémon Mansion. Its owner is very proud of the rare Pokémon here.', trainers: ['Beauty', 'Gentleman', 'Picnicker'] },
  { id: 'greatmarsh', name: 'Great Marsh', badges: 4, levels: [24, 32], wild: [453, 451, 455, 193, 114],
    desc: 'The big wetland in Pastoria City. Watch your step, or the mud will hold you fast.', trainers: ['Fisherman', 'Bug Catcher', 'Camper'] },
  { id: 'lakevalor', name: 'Lake Valor', badges: 4, levels: [24, 32], wild: [456, 458, 418, 422, 108, 393],
    desc: 'A deep lake near Veilstone City. People say that a Pokémon of willpower sleeps on its island.', trainers: ['Swimmer', 'Fisherman', 'Picnicker'] },
  { id: 'ironisland', name: 'Iron Island', badges: 5, levels: [25, 35], wild: [81, 436, 299, 449, 447],
    desc: 'An island full of old mine shafts, reached by boat from Canalave City.', trainers: ['Hiker', 'Black Belt', 'Sailor'] },
  { id: 'fuegoironworks', name: 'Fuego Ironworks', badges: 6, levels: [30, 40], wild: [81, 111, 434, 239, 240, 390],
    desc: 'A hot ironworks by the river. Its furnaces never go out.', trainers: ['Scientist', 'Hiker', 'Super Nerd'] },
  { id: 'mtcoronet', name: 'Mt. Coronet', badges: 6, levels: [30, 40], wild: [433, 436, 207, 459, 220],
    desc: 'The mountain that divides Sinnoh in two. Ancient pillars stand on its snowy peak.', trainers: ['Hiker', 'Black Belt', 'Psychic'] },
  { id: 'lakeacuity', name: 'Lake Acuity', badges: 7, levels: [32, 42], minBst: 300, wild: [459, 220, 361, 215],
    desc: 'A lake in the deep snow near Snowpoint City. People say that a Pokémon of knowledge sleeps on its island.', trainers: ['Cool Trainer', 'Sailor', 'Hiker'] },
  { id: 'route223', name: 'Route 223', badges: 8, levels: [44, 54], evolved: true, minBst: 380, wild: [456, 457, 458, 226, 419, 423],
    desc: 'The open sea between Sunyshore City and the Pokémon League. The waves are high here.', trainers: ['Swimmer', 'Sailor', 'Cool Trainer', 'Swimmer'] },
  { id: 'sinnohvictoryroad', name: 'Victory Road', badges: 8, levels: [44, 54], evolved: true, minBst: 380, wild: [111, 112, 82, 449, 450, 437, 207],
    desc: 'The long cave before the Pokémon League of Sinnoh, with water, mist and rock walls.', trainers: ['Cool Trainer', 'Black Belt', 'Hiker', 'Cool Trainer'] },
  { id: 'turnbackcave', name: 'Turnback Cave', badges: 8, levels: [44, 54], evolved: true, minBst: 380, wild: [355, 356, 437, 358, 426, 200, 442],
    desc: 'A cave by Sendoff Spring that is said to lead to another world. Its rooms change all the time.', trainers: ['Channeler', 'Psychic', 'Cool Trainer', 'Channeler'] },
  { id: 'starkmountain', name: 'Stark Mountain', badges: 8, champion: true, levels: [50, 65], evolved: true, types: null, cap: 999, minBst: 420,
    desc: 'A volcano on a faraway island, and the hardest place in Sinnoh. Only the Champion may climb it.', trainers: ['Cool Trainer', 'Cool Trainer', 'Black Belt'] },
].map((l) => ({ ...l, region: 'sinnoh' })));

// Cheryl, Mira, Riley, Marley and Buck travel with the player in the real games; here each waits in their own place.
CHALLENGES.push(...[
  // Mega Stones (need the Mega Bracelet from Gardenia)
  ['waywardcave', 'Pokémon Trainer', 'Mira', 'megabracelet', 'chimechite', [[281, 25], [436, 26], [358, 28]]],
  ['route209', 'Black Belt', 'Ruben', 'megabracelet', 'galladite', [[185, 27], [122, 28], [475, 30]]],
  ['ironisland', 'Pokémon Trainer', 'Riley', 'megabracelet', 'lucarionite', [[82, 35], [437, 36], [448, 38]]],
  ['mtcoronet', 'Hiker', 'Sander', 'megabracelet', 'abomasite', [[476, 37], [437, 38], [460, 40]]],
  ['lakeacuity', 'Cool Trainer', 'Ragna', 'megabracelet', 'glalitite', [[215, 40], [473, 41], [362, 43]]],
  ['lakeacuity', 'Channeler', 'Yuki', 'megabracelet', 'froslassite', [[426, 40], [356, 41], [478, 43]]],
  ['sinnohvictoryroad', 'Pokémon Trainer', 'Marley', 'megabracelet', 'garchompite', [[461, 50], [452, 51], [445, 54]]],
  ['sinnohvictoryroad', 'Black Belt', 'Taro', 'megabracelet', 'lucarionitez', [[454, 50], [392, 51], [448, 54]]],
  ['turnbackcave', 'Cool Trainer', 'Basil', 'megabracelet', 'garchompitez', [[442, 50], [477, 51], [445, 54]]],
  ['starkmountain', 'Pokémon Trainer', 'Buck', 'megabracelet', 'heatranite', [[389, 62], [476, 62], [467, 65]]],
  ['starkmountain', 'Channeler', 'Nyx', 'megabracelet', 'darkranite', [[429, 62], [430, 62], [461, 65]]],
  // Z-Crystals (need the Z-Ring from Maylene)
  ['windworks', 'Bird Keeper', 'Alma', 'zring', 'flyiniumz', [[414, 31], [426, 32], [398, 34]]],
  ['eternaforest', 'Pokémon Trainer', 'Cheryl', 'zring', 'fairiumz', [[416, 31], [122, 32], [176, 34]]],
  ['waywardcave', 'Hiker', 'Dalton', 'zring', 'dragoniumz', [[299, 34], [450, 35], [444, 36]]],
  ['oldchateau', 'Psychic', 'Edith', 'zring', 'darkiniumz', [[429, 33], [442, 34], [430, 36]]],
  ['trophygarden', 'Gentleman', 'Mr. Backlot', 'zring', 'eeviumz', [[471, 33], [470, 33], [196, 33]]],
  ['greatmarsh', 'Fisherman', 'Wade', 'zring', 'poisoniumz', [[455, 33], [453, 34], [435, 36]]],
  ['lakevalor', 'Camper', 'Bruce', 'zring', 'snorliumz', [[419, 33], [457, 34], [143, 36]]],
].map(([loc, cls, name, needs, reward, team]) => ({ key: 'sinnoh-ch-' + reward, loc, cls, name, needs, reward, team })));

// Platinum's teams. Gym TMs: Stealth Rock, Grass Knot, Shadow Claw, Drain Punch, Brine, Flash Cannon, Avalanche and Charge Beam.
const SINNOH_GYMS = [
  { leader: 'Roark', city: 'Oreburgh City', type: 'Rock', badge: 'Coal Badge', team: [[74, 11], [95, 11], [408, 13]], rewards: ['stealthrock'] },
  { leader: 'Gardenia', city: 'Eterna City', type: 'Grass', badge: 'Forest Badge', team: [[387, 17], [421, 17], [407, 20]],
    rewards: ['grassknot', 'megabracelet', 'starterstone'] },
  { leader: 'Fantina', city: 'Hearthome City', type: 'Ghost', badge: 'Relic Badge', team: [[355, 21], [93, 21], [429, 24]], rewards: ['shadowclaw'] },
  { leader: 'Maylene', city: 'Veilstone City', type: 'Fighting', badge: 'Cobble Badge', team: [[307, 26], [67, 27], [448, 29]],
    rewards: ['drainpunch', 'zring', 'rockiumz', 'grassiumz', 'ghostiumz', 'fightiniumz'], gimmick: { type: 'mega', slot: 2, item: 'lucarionite' } },
  { leader: 'Crasher Wake', city: 'Pastoria City', type: 'Water', badge: 'Fen Badge', team: [[130, 34], [195, 35], [419, 38]],
    rewards: ['brine', 'wateriumz'], gimmick: { type: 'z', slot: 2, item: 'wateriumz' } },
  { leader: 'Byron', city: 'Canalave City', type: 'Steel', badge: 'Mine Badge', team: [[82, 36], [208, 37], [411, 40]],
    rewards: ['flashcannon', 'dynamaxband', 'steeliumz'], gimmick: { type: 'z', slot: 2, item: 'rockiumz' } }, // Bastiodon knows no Steel attack yet
  { leader: 'Candice', city: 'Snowpoint City', type: 'Ice', badge: 'Icicle Badge', team: [[215, 39], [221, 39], [460, 40], [478, 47]],
    rewards: ['avalanche', 'iciumz'], gimmick: { type: 'mega', slot: 3, item: 'froslassite' } },
  { leader: 'Volkner', city: 'Sunyshore City', type: 'Electric', badge: 'Beacon Badge', team: [[135, 43], [26, 43], [405, 45], [466, 50]],
    rewards: ['chargebeam', 'teraorb', 'electriumz'], gimmick: { type: 'dmax', slot: 3 } },
];
for (const g of SINNOH_GYMS) g.rewards[0] = tmId(TM_LIST.find(([, m]) => m === g.rewards[0])[0]);
const SINNOH_FOUR = [
  { leader: 'Aaron', type: 'Bug', team: [[469, 48], [212, 49], [416, 49], [214, 50], [452, 53]], rewards: ['buginiumz'], gimmick: { type: 'mega', slot: 3, item: 'heracronite' } },
  { leader: 'Bertha', type: 'Ground', team: [[340, 49], [472, 51], [76, 50], [450, 51], [464, 55]], rewards: ['groundiumz'], gimmick: { type: 'z', slot: 4, item: 'groundiumz' } },
  { leader: 'Flint', type: 'Fire', team: [[229, 50], [136, 52], [78, 51], [392, 53], [467, 57]], rewards: ['firiumz'], gimmick: { type: 'dmax', slot: 4 } },
  { leader: 'Lucian', type: 'Psychic', team: [[122, 51], [196, 52], [437, 52], [65, 53], [475, 58]], rewards: ['psychiumz'], gimmick: { type: 'mega', slot: 4, item: 'galladite' } },
];

// Rematches: before you're the Champion (the ace first, then in the order they join) and after (Lv 90, the ace last). See world.js.
const SINNOH_REMATCH = [
  [409, 95, 76, 476, 185, 142], [407, 389, 421, 470, 455, 465],
  [429, 477, 94, 426, 354, 478], [448, 308, 68, 454, 475, 286],
  [419, 195, 130, 423, 457, 226], [411, 208, 462, 437, 476, 306],
  [478, 460, 473, 461, 471, 365], [466, 405, 26, 135, 462, 181],
];
const SINNOH_LV90 = [
  [392, 389, 142, 476, 76, 409], [395, 464, 470, 465, 389, 407],
  [448, 468, 426, 477, 94, 429], [405, 308, 430, 454, 68, 448],
  [467, 389, 195, 423, 130, 419], [473, 475, 208, 462, 437, 411],
  [468, 419, 461, 473, 460, 478], [224, 424, 26, 135, 405, 466],
];
// The League's: Aaron, Bertha, Flint, Lucian and Cynthia. Aaron's Heracross goes last here, because the last one uses the gimmick.
const SINNOH_LEAGUE_LV90 = [[469, 212, 416, 476, 452, 214], [340, 472, 76, 450, 389, 464], [229, 136, 78, 392, 470, 467], [122, 196, 437, 65, 430, 475], [442, 407, 468, 448, 350, 445]];

// The Mart sells what Kanto's does, plus Sinnoh's evolution items, starter stones and new TMs. It leaves out the gyms' TMs.
const SINNOH_ITEMS = ['sunstone', 'upgrade', 'shinystone', 'duskstone', 'dawnstone', 'icestone', 'protector', 'electirizer', 'magmarizer', 'dubiousdisc', 'reapercloth', 'razorclaw', 'razorfang'];
const SINNOH_GYM_TMS = SINNOH_GYMS.map((g) => g.rewards[0]);
const SINNOH_SHOP = [
  ...SHOP_ORDER.filter((k) => ITEMS[k].kind !== 'tm').flatMap((k) => (k === 'moonstone' ? [k, ...SINNOH_ITEMS]
    : k === 'venusaurite' ? [387, 390, 393].flatMap((id) => STARTER_STONES[id]) : ITEMS[k].kind === 'mega' ? [] : [k])),
  ...tmsUpTo(4).map(([n]) => tmId(n)).filter((k) => !SINNOH_GYM_TMS.includes(k))];

addRegion('sinnoh', {
  name: 'Sinnoh', professor: 'Professor Rowan', offer: 'Professor Rowan opens his briefcase. There are three Poké Balls in it…', starters: [387, 390, 393],
  gyms: SINNOH_GYMS, rematch: SINNOH_REMATCH, champions: SINNOH_LV90, four: SINNOH_FOUR, league: SINNOH_LEAGUE_LV90, shop: SINNOH_SHOP,
  doubles: { wild: 10, trainers: 20 },
  champion: { leader: 'Cynthia', team: () => [[442, 55], [407, 54], [468, 56], [448, 56], [350, 56], [445, 63]], gimmick: { type: 'tera', slot: 5, tera: 'Dragon' } },
  championIntro: 'Cynthia is the Champion! "I have waited for a Trainer like you. Show me the bond between you and your Pokémon!"',
  afterwards: 'Professor Rowan gives you a <b>Master Ball</b>. <b>Stark Mountain</b> is now open, and Ace Trainers are waiting at the places where legendary Pokémon hide.',
});

// The legendaries and the trainers before them (see LEGENDS in world.js). Dialga and Palkia come to who has caught the three of
// the lakes, Giratina to who has caught both of them, and Darkrai to who has caught Cresselia.
LEGENDS.push(...[
  { key: 'lg-mesprit', loc: 'lakeverity', id: 481, level: 70, needs: [], foes: [
    ACE('Alden', 'Ace Trainer', [[430, 88], [389, 88], [462, 89], [213, 89], [99, 90], [428, 90]], { type: 'mega', slot: 5, item: 'lopunnite' }),
    ACE('Beatrix', 'Ace Trainer F', [[465, 88], [428, 88], [476, 89], [317, 89], [157, 90], [419, 90]], { type: 'z', slot: 5, item: 'wateriumz' }),
    ACE('Cyprian', 'Ace Trainer', [[437, 88], [398, 88], [157, 89], [272, 89], [429, 90], [464, 90]], { type: 'dmax', slot: 5 }),
  ] },
  { key: 'lg-azelf', loc: 'lakevalor', id: 482, level: 70, needs: [], foes: [
    ACE('Dorothea', 'Ace Trainer F', [[448, 88], [435, 88], [55, 89], [455, 89], [323, 90], [398, 90]], { type: 'mega', slot: 5, item: 'staraptite' }),
    ACE('Emeric', 'Ace Trainer', [[430, 88], [389, 88], [454, 89], [321, 89], [115, 90], [467, 90]], { type: 'tera', slot: 5 }),
    ACE('Fenella', 'Ace Trainer F', [[479, 88], [411, 88], [473, 89], [22, 89], [196, 90], [407, 90]], { type: 'z', slot: 5, item: 'grassiumz' }),
  ] },
  { key: 'lg-uxie', loc: 'lakeacuity', id: 480, level: 70, needs: [], foes: [
    ACE('Gerard', 'Ace Trainer', [[472, 88], [395, 88], [470, 89], [442, 89], [324, 90], [362, 90]], { type: 'mega', slot: 5, item: 'glalitite' }),
    ACE('Henrietta', 'Ace Trainer F', [[470, 88], [454, 88], [473, 89], [213, 89], [85, 90], [466, 90]], { type: 'dmax', slot: 5 }),
    ACE('Ivor', 'Ace Trainer', [[465, 88], [419, 88], [432, 89], [317, 89], [205, 90], [409, 90]], { type: 'z', slot: 5, item: 'rockiumz' }),
  ] },
  { key: 'lg-heatran', loc: 'starkmountain', id: 485, level: 70, needs: [], foes: [
    ACE('Jocasta', 'Ace Trainer F', [[411, 88], [432, 88], [478, 89], [367, 89], [28, 90], [475, 90]], { type: 'mega', slot: 5, item: 'galladite' }),
    ACE('Kenneth', 'Ace Trainer', [[479, 88], [463, 88], [461, 89], [178, 89], [348, 90], [423, 90]], { type: 'tera', slot: 5 }),
    ACE('Lavinia', 'Ace Trainer F', [[426, 88], [457, 88], [437, 89], [352, 89], [127, 90], [473, 90]], { type: 'z', slot: 5, item: 'groundiumz' }),
  ] },
  { key: 'lg-cresselia', loc: 'ironisland', id: 488, level: 70, needs: [], foes: [
    ACE('Mortimer', 'Ace Trainer', [[478, 88], [455, 88], [395, 89], [474, 89], [57, 90], [282, 90]], { type: 'mega', slot: 5, item: 'gardevoirite' }),
    ACE('Nerissa', 'Ace Trainer F', [[466, 88], [423, 88], [424, 89], [357, 89], [324, 90], [429, 90]], { type: 'z', slot: 5, item: 'ghostiumz' }),
    ACE('Octavian', 'Ace Trainer', [[409, 88], [471, 88], [407, 89], [196, 89], [234, 90], [405, 90]], { type: 'tera', slot: 5 }),
  ] },
  { key: 'lg-regigigas', loc: 'lakeacuity', id: 486, level: 80, needs: [], foes: [
    ACE('Petra', 'Ace Trainer F', [[468, 88], [445, 88], [442, 89], [335, 89], [135, 90], [448, 90]], { type: 'mega', slot: 5, item: 'lucarionite' }),
    ACE('Quentin', 'Ace Trainer', [[426, 88], [464, 88], [392, 89], [368, 89], [197, 90], [465, 90]], { type: 'dmax', slot: 5 }),
    ACE('Rosemary', 'Ace Trainer F', [[460, 88], [469, 88], [463, 89], [199, 89], [38, 90], [462, 90]], { type: 'z', slot: 5, item: 'electriumz' }),
  ] },
  { key: 'lg-dialga', loc: 'mtcoronet', id: 483, level: 80, needs: [480, 481, 482], knows: 'roaroftime', gift: 'adamantcrystal', foes: [
    ACE('Sabine', 'Ace Trainer F', [[467, 88], [435, 88], [186, 89], [335, 89], [476, 90], [445, 90]], { type: 'mega', slot: 5, item: 'garchompite' }),
    ACE('Thaddeus', 'Ace Trainer', [[477, 88], [405, 88], [319, 89], [338, 89], [115, 90], [389, 90]], { type: 'dmax', slot: 5 }),
    ACE('Ursula', 'Ace Trainer F', [[424, 88], [392, 88], [97, 89], [26, 89], [248, 90], [468, 90]], { type: 'z', slot: 5, item: 'fairiumz' }),
  ] },
  { key: 'lg-palkia', loc: 'mtcoronet', id: 484, level: 80, needs: [480, 481, 482], gift: 'lustrousglobe', foes: [
    ACE('Vincent', 'Ace Trainer', [[469, 88], [457, 88], [136, 89], [107, 89], [241, 90], [460, 90]], { type: 'mega', slot: 5, item: 'abomasite' }),
    ACE('Winifred', 'Ace Trainer F', [[477, 88], [421, 88], [461, 89], [352, 89], [348, 90], [392, 90]], { type: 'tera', slot: 5 }),
    ACE('Xavier', 'Ace Trainer', [[416, 88], [421, 88], [450, 89], [38, 89], [241, 90], [395, 90]], { type: 'z', slot: 5, item: 'steeliumz' }),
  ] },
  { key: 'lg-giratina', loc: 'turnbackcave', id: 487, level: 80, needs: [483, 484], gift: 'griseouscore', foes: [
    ACE('Yvette', 'Ace Trainer F', [[450, 88], [474, 88], [99, 89], [149, 89], [306, 90], [358, 90]], { type: 'mega', slot: 5, item: 'chimechite' }),
    ACE('Zachary', 'Ace Trainer', [[471, 88], [68, 88], [260, 89], [282, 89], [295, 90], [430, 90]], { type: 'z', slot: 5, item: 'darkiniumz' }),
    ACE('Adelaide', 'Ace Trainer F', [[475, 88], [230, 88], [18, 89], [275, 89], [24, 90], [450, 90]], { type: 'dmax', slot: 5 }),
  ] },
  { key: 'lg-manaphy', loc: 'route223', id: 490, level: 80, needs: [], along: 489, foes: [
    ACE('Benedict', 'Ace Trainer', [[416, 88], [36, 88], [53, 89], [224, 89], [337, 90], [478, 90]], { type: 'mega', slot: 5, item: 'froslassite' }),
    ACE('Clarissa', 'Ace Trainer F', [[452, 88], [212, 88], [230, 89], [354, 89], [257, 90], [472, 90]], { type: 'dmax', slot: 5 }),
    ACE('Desmond', 'Ace Trainer', [[26, 88], [338, 88], [452, 89], [182, 89], [68, 90], [469, 90]], { type: 'tera', slot: 5 }),
  ] },
  { key: 'lg-darkrai', loc: 'ironisland', id: 491, level: 80, needs: [488], foes: [
    ACE('Evangeline', 'Ace Trainer F', [[464, 88], [398, 88], [407, 89], [354, 89], [359, 90], [448, 90]], { type: 'mega', slot: 5, item: 'lucarionitez' }),
    ACE('Florian', 'Ace Trainer', [[424, 88], [426, 88], [419, 89], [49, 89], [257, 90], [461, 90]], { type: 'tera', slot: 5 }),
    ACE('Gwendolyn', 'Ace Trainer F', [[463, 88], [479, 88], [470, 89], [229, 89], [99, 90], [437, 90]], { type: 'z', slot: 5, item: 'psychiumz' }),
  ] },
  { key: 'lg-shaymin', loc: 'sinnohvictoryroad', id: 492, level: 80, needs: [], gift: 'gracidea', foes: [
    ACE('Horatio', 'Ace Trainer', [[462, 88], [452, 88], [460, 89], [295, 89], [160, 90], [445, 90]], { type: 'mega', slot: 5, item: 'garchompitez' }),
    ACE('Isadora', 'Ace Trainer F', [[472, 88], [429, 88], [203, 89], [157, 89], [134, 90], [452, 90]], { type: 'z', slot: 5, item: 'poisoniumz' }),
    ACE('Leopolda', 'Ace Trainer F', [[409, 88], [435, 88], [455, 89], [368, 89], [36, 90], [474, 90]], { type: 'dmax', slot: 5 }),
  ] },
  // Cyrus waits on Mt. Coronet, on the Spear Pillar, with five of his team from Platinum. Like Oak, Red and Steven he has full EVs.
  { key: 'lg-arceus', loc: 'mtcoronet', id: 493, level: 80, needs: regionSpecies('sinnoh').map((p) => p.id).filter((id) => id !== 493), foes: [
    { name: 'Cyrus', sprite: 'Cyrus', team: [[462, 93], [229, 94], [169, 95], [130, 96], [430, 97], [461, 98]], gimmick: { type: 'z', slot: 5, item: 'darkiniumz' }, evs: 252 },
  ] },
]);

// ---------- The Underground: Sinnoh's signature place (GAME_DESIGN.md section 5) ----------
// No battles: you break a wall square by square and keep what is fully uncovered before it falls down. The rules are in
// js/engine/dig.js, the screen is in js/ui/dig.js.
const DIG = {
  id: 'sinnoh-underground', region: 'sinnoh', cols: 10, rows: 8, wall: 24, // wall: how much it stands
  pay: 300, // what lies in a wall is worth at most this, times the level
  // cost: how much of the wall a blow takes. hits: [x, y, layers] around the square it's aimed at.
  tools: {
    pickaxe: { cost: 1, hits: [[0, 0, 2], [0, -1, 1], [-1, 0, 1], [1, 0, 1], [0, 1, 1]] },
    hammer: { cost: 2, hits: [[0, 0, 2], [0, -1, 2], [-1, 0, 2], [1, 0, 2], [0, 1, 2], [-1, -1, 1], [1, -1, 1], [-1, 1, 1], [1, 1, 1]] },
  },
  size: { heartscale: [2, 2], rarebone: [3, 2], starpiece: [3, 3], stone: [2, 2], fossil: [3, 3], plate: [3, 3] },
  stones: ['sunstone', 'moonstone', 'firestone', 'waterstone', 'thunderstone', 'leafstone'], stoneBadges: 3, // as in the Mart
  fossils: ['skullfossil', 'armorfossil'], fossilChance: 15, plateChance: 33, // in %. Plates only for the Champion
};
SIGNATURE_PLACES.sinnoh = { id: DIG.id, name: 'The Underground', blurb: 'Dig for treasure' };
