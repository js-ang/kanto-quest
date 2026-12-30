// Johto, the second region (GAME_DESIGN.md §22): its places, challenges, gyms, League and Mart. Loads after regions.js.
// wild: exactly the Pokémon that live there. Route trainers use their whole families, as far as the place's levels allow
// and from a base total of minBst on (locationPool in core.js). Mt. Silver works like Cerulean Cave: everyone with a base total of 420 or more.
LOCATIONS.push(...[
  { id: 'route29', name: 'Route 29', badges: 0, levels: [2, 5], wild: [161, 163, 187, 165, 167],
    desc: 'A quiet country road west of New Bark Town.', trainers: ['Youngster', 'Lass'] },
  { id: 'darkcave', name: 'Dark Cave', badges: 0, levels: [3, 8], wild: [41, 60, 204, 206, 216, 213],
    desc: 'A cave without a ray of light. Something rustles in every corner.', trainers: ['Hiker', 'Camper', 'Picnicker'] },
  { id: 'alph', name: 'Ruins of Alph', badges: 1, levels: [8, 13], wild: [201, 177, 194, 60, 235],
    desc: 'Ancient stone chambers. The signs on the walls look like Pokémon.', trainers: ['Scientist', 'Psychic', 'Super Nerd'] },
  { id: 'route32', name: 'Route 32', badges: 1, levels: [10, 16], wild: [179, 187, 194, 79, 95, 175],
    desc: 'A long road by the water, south of Violet City.', trainers: ['Fisherman', 'Camper', 'Picnicker', 'Youngster'] },
  { id: 'ilex', name: 'Ilex Forest', badges: 2, levels: [15, 21], wild: [43, 163, 204, 41, 190, 214, 152],
    desc: 'Trees so thick that it is dark by day. A small shrine stands among them.', trainers: ['Bug Catcher', 'Bug Catcher', 'Lass'] },
  { id: 'goldenrod', name: 'Goldenrod Outskirts', badges: 2, levels: [18, 25], wild: [209, 172, 173, 174, 193, 133, 137, 241],
    desc: 'Routes 34 and 35 around Johto\'s biggest city.', trainers: ['Beauty', 'Gambler', 'Super Nerd'] },
  { id: 'nationalpark', name: 'National Park', badges: 3, levels: [20, 28], wild: [191, 165, 167, 193, 234, 123, 185, 113, 152],
    desc: 'Flower beds, a fountain, and the famous Bug-Catching Contest.', trainers: ['Bug Catcher', 'Lass', 'Beauty', 'Camper'] },
  { id: 'burnedtower', name: 'Burned Tower', badges: 4, levels: [24, 32], wild: [218, 41, 228, 198, 200, 240, 155],
    desc: 'A great fire left only charred beams of this tower in Ecruteak City.', trainers: ['Burglar', 'Channeler', 'Psychic'] },
  { id: 'whirlislands', name: 'Whirl Islands', badges: 5, levels: [25, 35], wild: [116, 223, 170, 222, 211, 226, 158],
    desc: 'Four islands ringed by whirlpools, with caves deep below the sea.', trainers: ['Swimmer', 'Fisherman', 'Sailor'] },
  { id: 'lakeofrage', name: 'Lake of Rage', badges: 6, levels: [30, 40], wild: [60, 183, 179, 203, 239, 158],
    desc: 'A wide lake north of Mahogany Town, where thunderstorms often gather.', trainers: ['Fisherman', 'Cool Trainer'] },
  { id: 'mtmortar', name: 'Mt. Mortar', badges: 6, levels: [30, 40], wild: [41, 183, 231, 216, 202, 236],
    desc: 'Waterfalls thunder inside this hollow mountain.', trainers: ['Hiker', 'Black Belt', 'Super Nerd'] },
  { id: 'icepath', name: 'Ice Path', badges: 7, levels: [32, 42], minBst: 300, wild: [220, 41, 215, 225, 238],
    desc: 'A frozen cave on the way to Blackthorn City. Mind your step.', trainers: ['Cool Trainer', 'Hiker', 'Cool Trainer'] },
  { id: 'belltower', name: 'Bell Tower', badges: 8, levels: [44, 54], evolved: true, minBst: 380, wild: [177, 178, 163, 164, 42, 198, 200],
    desc: 'Nine floors of old wood and clear bells. A rainbow Pokémon is said to land on its roof.', trainers: ['Channeler', 'Psychic', 'Juggler', 'Cool Trainer'] },
  { id: 'route45', name: 'Route 45', badges: 8, levels: [44, 54], evolved: true, minBst: 380, wild: [231, 232, 216, 217, 194, 195, 207, 227, 246],
    desc: 'A steep mountain road, the last test before the Pokémon League.', trainers: ['Hiker', 'Black Belt', 'Cool Trainer', 'Bird Keeper'] },
  { id: 'mtsilver', name: 'Mt. Silver', badges: 8, champion: true, levels: [50, 65], evolved: true, types: null, cap: 999, minBst: 420,
    desc: 'Only the Champion may climb it. The strongest wild Pokémon of Johto live here.', trainers: ['Cool Trainer', 'Cool Trainer', 'Black Belt'] },
].map((l) => ({ ...l, region: 'johto' })));

// The keys start with 'johto-', because Kanto has a challenge for some of the same items.
CHALLENGES.push(...[
  // Mega Stones (need the Mega Bracelet from Bugsy)
  ['route32', 'Hiker', 'Bram', 'megabracelet', 'steelixite', [[231, 24], [95, 25], [208, 28]]],
  ['ilex', 'Bug Catcher', 'Toby', 'megabracelet', 'heracronite', [[166, 24], [168, 25], [214, 27]]],
  ['goldenrod', 'Beauty', 'Fiona', 'megabracelet', 'clefablite', [[39, 25], [210, 27], [36, 29]]],
  ['nationalpark', 'Bug Catcher', 'Simon', 'megabracelet', 'scizorite', [[193, 28], [123, 29], [212, 31]]],
  ['burnedtower', 'Burglar', 'Duncan', 'megabracelet', 'houndoominite', [[198, 31], [126, 33], [229, 35]]],
  ['whirlislands', 'Fisherman', 'Walter', 'megabracelet', 'slowbronite', [[222, 35], [171, 36], [80, 38]]],
  ['lakeofrage', 'Super Nerd', 'Milton', 'megabracelet', 'raichunitex', [[171, 37], [125, 38], [26, 40]]],
  ['lakeofrage', 'Rocker', 'Jett', 'megabracelet', 'raichunitey', [[203, 37], [135, 38], [26, 40]]],
  ['route45', 'Bird Keeper', 'Heather', 'megabracelet', 'skarmorite', [[189, 50], [169, 51], [227, 54]]],
  ['mtsilver', 'Cool Trainer', 'Magnus', 'megabracelet', 'tyranitarite', [[232, 62], [230, 62], [248, 65]]],
  // Z-Crystals (need the Z-Ring from Morty)
  ['ilex', 'Picnicker', 'Laurel', 'zring', 'grassiumz', [[189, 30], [192, 31], [182, 34]]],
  ['goldenrod', 'Lass', 'Nora', 'zring', 'fairiumz', [[39, 31], [176, 32], [210, 34]]],
  ['goldenrod', 'Gambler', 'Oscar', 'zring', 'eeviumz', [[134, 33], [196, 33], [197, 33]]],
  ['nationalpark', 'Camper', 'Elliot', 'zring', 'pikaniumz', [[25, 32], [180, 33], [26, 35]]],
  ['burnedtower', 'Psychic', 'Ember', 'zring', 'firiumz', [[126, 33], [156, 34], [229, 36]]],
  ['whirlislands', 'Swimmer', 'Dylan', 'zring', 'wateriumz', [[211, 36], [224, 37], [117, 39]]],
  ['lakeofrage', 'Cool Trainer', 'Tess', 'zring', 'electriumz', [[125, 37], [171, 38], [181, 40]]],
  ['mtmortar', 'Hiker', 'Norris', 'zring', 'groundiumz', [[195, 37], [207, 38], [232, 40]]],
].map(([loc, cls, name, needs, reward, team]) => ({ key: 'johto-ch-' + reward, loc, cls, name, needs, reward, team })));

// Gym TMs: Roost, U-turn, Attract, Shadow Ball, Focus Punch, Iron Tail, Icy Wind and Dragon Pulse.
const JOHTO_GYMS = [
  { leader: 'Falkner', city: 'Violet City', type: 'Flying', badge: 'Zephyr Badge', team: [[16, 11], [17, 13]], rewards: ['tm405'] },
  { leader: 'Bugsy', city: 'Azalea Town', type: 'Bug', badge: 'Hive Badge', team: [[11, 17], [14, 17], [123, 20]],
    rewards: ['tm060', 'megabracelet', 'starterstone'] },
  { leader: 'Whitney', city: 'Goldenrod City', type: 'Normal', badge: 'Plain Badge', team: [[35, 22], [241, 24]], rewards: ['tm463'] },
  { leader: 'Morty', city: 'Ecruteak City', type: 'Ghost', badge: 'Fog Badge', team: [[92, 25], [93, 26], [93, 27], [94, 29]],
    rewards: ['tm114', 'zring', 'flyiniumz', 'buginiumz', 'ghostiumz'], gimmick: { type: 'mega', slot: 3, item: 'gengarite' } },
  { leader: 'Chuck', city: 'Cianwood City', type: 'Fighting', badge: 'Storm Badge', team: [[57, 36], [62, 38]],
    rewards: ['tm192', 'fightiniumz'], gimmick: { type: 'z', slot: 1, item: 'fightiniumz' } },
  { leader: 'Jasmine', city: 'Olivine City', type: 'Steel', badge: 'Mineral Badge', team: [[81, 36], [81, 36], [208, 40]],
    rewards: ['tm455', 'dynamaxband', 'steeliumz'], gimmick: { type: 'mega', slot: 2, item: 'steelixite' } },
  { leader: 'Pryce', city: 'Mahogany Town', type: 'Ice', badge: 'Glacier Badge', team: [[86, 43], [87, 45], [221, 47]],
    rewards: ['tm034', 'iciumz'], gimmick: { type: 'z', slot: 2, item: 'iciumz' } },
  { leader: 'Clair', city: 'Blackthorn City', type: 'Dragon', badge: 'Rising Badge', team: [[130, 46], [148, 46], [148, 46], [230, 50]],
    rewards: ['tm115', 'teraorb', 'dragoniumz'], gimmick: { type: 'dmax', slot: 3 } },
];
const JOHTO_FOUR = [
  { leader: 'Will', type: 'Psychic', team: [[178, 52], [124, 52], [103, 52], [80, 53], [178, 54]], rewards: ['psychiumz'], gimmick: { type: 'dmax', slot: 4 } },
  { leader: 'Koga', sprite: 'Johto Koga', type: 'Poison', team: [[168, 52], [49, 53], [89, 54], [205, 55], [169, 56]], rewards: ['poisoniumz'], gimmick: { type: 'z', slot: 4, item: 'poisoniumz' } },
  { leader: 'Bruno', sprite: 'Johto Bruno', type: 'Fighting', team: [[237, 54], [106, 54], [107, 54], [95, 55], [68, 58]], rewards: ['rockiumz'], gimmick: { type: 'dmax', slot: 4, gmax: true } },
  { leader: 'Karen', type: 'Dark', team: [[197, 56], [45, 56], [198, 58], [94, 58], [229, 60]], rewards: ['darkiniumz'], gimmick: { type: 'mega', slot: 4, item: 'houndoominite' } },
];

// Rematches: before you're the Champion (the ace first, then in the order they join) and after (Lv 90, the ace last). See world.js.
// Of the Ghost and Dragon types only two fully evolved Pokémon exist so far, so Morty and Clair fill up with others that suit them.
const JOHTO_REMATCH = [
  [18, 164, 22, 178, 198, 227], [212, 12, 15, 214, 127, 193], [241, 36, 203, 162, 40, 108], [94, 200, 93, 97, 164, 197],
  [62, 57, 237, 68, 106, 107], [208, 82, 227, 181, 205, 212], [221, 87, 91, 124, 215, 131], [230, 149, 130, 148, 6, 181],
];
const JOHTO_LV90 = [
  [164, 227, 232, 157, 178, 18], [186, 181, 127, 15, 214, 212], [36, 196, 203, 40, 108, 241], [164, 97, 210, 197, 200, 94],
  [82, 215, 57, 68, 214, 62], [181, 171, 82, 227, 205, 208], [87, 199, 68, 131, 215, 221], [208, 142, 6, 130, 149, 230],
];

// The Mart sells what Kanto's does, plus Johto's evolution items, starter stones and new TMs. The gyms' own TMs aren't sold.
const JOHTO_ITEMS = ['sunstone', 'kingsrock', 'metalcoat', 'dragonscale', 'upgrade'];
const JOHTO_GYM_TMS = JOHTO_GYMS.map((g) => g.rewards[0]);
const JOHTO_SHOP = [
  ...SHOP_ORDER.filter((k) => ITEMS[k].kind !== 'tm').flatMap((k) => (k === 'moonstone' ? [k, ...JOHTO_ITEMS]
    : k === 'venusaurite' ? [152, 155, 158].flatMap((id) => STARTER_STONES[id]) : ITEMS[k].kind === 'mega' ? [] : [k])),
  ...TM_LIST.map(([n]) => tmId(n)).filter((k) => !JOHTO_GYM_TMS.includes(k))];

addRegion('johto', {
  name: 'Johto', professor: 'Professor Elm', offer: 'Professor Elm holds out three Poké Balls…', starters: [152, 155, 158],
  gyms: JOHTO_GYMS, rematch: JOHTO_REMATCH, champions: JOHTO_LV90, four: JOHTO_FOUR, shop: JOHTO_SHOP,
  champion: { leader: 'Lance', sprite: 'Johto Lance', team: () => [[130, 59], [149, 60], [149, 60], [142, 60], [6, 60], [149, 63]], gimmick: { type: 'tera', slot: 5, tera: 'Dragon' } },
  championIntro: 'Lance is the Champion! "I knew you would get this far. Let\'s battle as Trainers, with all we have!"',
  afterwards: 'Professor Elm gives you a <b>Master Ball</b>. <b>Mt. Silver</b> is now open, and Ace Trainers are waiting at the places where legendary Pokémon hide.',
});
