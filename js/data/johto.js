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
  { leader: 'Clair', city: 'Blackthorn City', type: 'Dragon', badge: 'Rising Badge', team: [[130, 42], [148, 42], [148, 42], [230, 50]],
    rewards: ['tm115', 'teraorb', 'dragoniumz'], gimmick: { type: 'dmax', slot: 3 } },
];
const JOHTO_FOUR = [
  { leader: 'Will', type: 'Psychic', team: [[178, 50], [124, 50], [103, 50], [80, 51], [178, 53]], rewards: ['psychiumz'], gimmick: { type: 'dmax', slot: 4 } },
  { leader: 'Koga', sprite: 'Johto Koga', type: 'Poison', team: [[168, 52], [49, 53], [89, 54], [205, 55], [169, 56]], rewards: ['poisoniumz'], gimmick: { type: 'z', slot: 4, item: 'poisoniumz' } },
  { leader: 'Bruno', sprite: 'Johto Bruno', type: 'Fighting', team: [[237, 54], [106, 54], [107, 54], [95, 55], [68, 58]], rewards: ['rockiumz'], gimmick: { type: 'dmax', slot: 4, gmax: true } },
  { leader: 'Karen', type: 'Dark', team: [[197, 53], [45, 53], [198, 55], [94, 55], [229, 58]], rewards: ['darkiniumz'], gimmick: { type: 'mega', slot: 4, item: 'houndoominite' } },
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
// The League's: Will, Koga, Bruno, Karen and Lance, who had three Dragonite.
const JOHTO_LEAGUE_LV90 = [[124, 103, 80, 210, 94, 178], [168, 49, 89, 205, 73, 169], [237, 106, 107, 208, 248, 68], [197, 45, 198, 94, 215, 229], [130, 142, 6, 208, 230, 149]];

// The Mart sells what Kanto's does, plus Johto's evolution items, starter stones and new TMs. The gyms' own TMs aren't sold.
const JOHTO_ITEMS = ['sunstone', 'kingsrock', 'metalcoat', 'dragonscale', 'upgrade'];
const JOHTO_GYM_TMS = JOHTO_GYMS.map((g) => g.rewards[0]);
const JOHTO_SHOP = [
  ...SHOP_ORDER.filter((k) => ITEMS[k].kind !== 'tm').flatMap((k) => (k === 'moonstone' ? [k, ...JOHTO_ITEMS]
    : k === 'venusaurite' ? [152, 155, 158].flatMap((id) => STARTER_STONES[id]) : ITEMS[k].kind === 'mega' ? [] : [k])),
  ...tmsUpTo(2).map(([n]) => tmId(n)).filter((k) => !JOHTO_GYM_TMS.includes(k))];

addRegion('johto', {
  name: 'Johto', professor: 'Professor Elm', offer: 'Professor Elm holds out three Poké Balls…', starters: [152, 155, 158],
  gyms: JOHTO_GYMS, rematch: JOHTO_REMATCH, champions: JOHTO_LV90, four: JOHTO_FOUR, league: JOHTO_LEAGUE_LV90, shop: JOHTO_SHOP,
  champion: { leader: 'Lance', sprite: 'Johto Lance', team: () => [[130, 55], [149, 56], [149, 56], [142, 55], [6, 55], [149, 63]], gimmick: { type: 'tera', slot: 5, tera: 'Dragon' } },
  championIntro: 'Lance is the Champion! "I knew you would get this far. Let\'s battle as Trainers, with all we have!"',
  afterwards: 'Professor Elm gives you a <b>Master Ball</b>. <b>Mt. Silver</b> is now open, and Ace Trainers are waiting at the places where legendary Pokémon hide.',
});

// The legendaries and the trainers before them (see LEGENDS in world.js). Ho-Oh only comes to who has caught the three beasts.
LEGENDS.push(...[
  { key: 'lg-raikou', loc: 'lakeofrage', id: 243, level: 70, needs: [], foes: [
    ACE('Felix', 'Ace Trainer', [[230, 88], [169, 88], [197, 89], [232, 89], [242, 90], [212, 90]], { type: 'mega', slot: 5, item: 'scizorite' }),
    ACE('Ingrid', 'Ace Trainer F', [[157, 88], [195, 88], [189, 89], [124, 89], [210, 90], [237, 90]], { type: 'z', slot: 5, item: 'fightiniumz' }),
    ACE('Conrad', 'Ace Trainer', [[208, 88], [186, 88], [196, 89], [229, 89], [176, 90], [217, 90]], { type: 'dmax', slot: 5 }),
  ] },
  { key: 'lg-entei', loc: 'burnedtower', id: 244, level: 70, needs: [], foes: [
    ACE('Selma', 'Ace Trainer F', [[226, 88], [126, 88], [200, 89], [106, 89], [221, 90], [181, 90]], { type: 'mega', slot: 5, item: 'ampharosite' }),
    ACE('Tobias', 'Ace Trainer', [[227, 88], [199, 88], [45, 89], [135, 89], [232, 90], [241, 90]], { type: 'tera', slot: 5 }),
    ACE('Naomi', 'Ace Trainer F', [[168, 88], [171, 88], [203, 89], [219, 89], [36, 90], [215, 90]], { type: 'z', slot: 5, item: 'darkiniumz' }),
  ] },
  { key: 'lg-suicune', loc: 'mtmortar', id: 245, level: 70, needs: [], foes: [
    ACE('Linnea', 'Ace Trainer F', [[26, 88], [178, 88], [213, 89], [197, 89], [184, 90], [154, 90]], { type: 'mega', slot: 5, item: 'meganiumite' }),
    ACE('Anton', 'Ace Trainer', [[164, 88], [125, 88], [248, 89], [136, 89], [45, 90], [62, 90]], { type: 'z', slot: 5, item: 'fightiniumz' }),
    ACE('Bertram', 'Ace Trainer', [[205, 88], [107, 88], [124, 89], [207, 89], [40, 90], [157, 90]], { type: 'dmax', slot: 5 }),
  ] },
  { key: 'lg-lugia', loc: 'whirlislands', id: 249, level: 80, needs: [], foes: [
    ACE('Caspar', 'Ace Trainer', [[182, 88], [214, 88], [198, 89], [219, 89], [135, 90], [208, 90]], { type: 'dmax', slot: 5 }),
    ACE('Marina', 'Ace Trainer F', [[234, 88], [169, 88], [232, 89], [196, 89], [171, 90], [229, 90]], { type: 'mega', slot: 5, item: 'houndoominite' }),
    ACE('Odette', 'Ace Trainer F', [[233, 88], [227, 88], [221, 89], [181, 89], [210, 90], [230, 90]], { type: 'tera', slot: 5 }),
  ] },
  { key: 'lg-hooh', loc: 'belltower', id: 250, level: 80, needs: [243, 244, 245], foes: [
    ACE('Amara', 'Ace Trainer F', [[197, 88], [237, 88], [134, 89], [176, 89], [212, 90], [196, 90]], { type: 'z', slot: 5, item: 'psychiumz' }),
    ACE('Leopold', 'Ace Trainer', [[200, 88], [217, 88], [125, 89], [189, 89], [199, 90], [248, 90]], { type: 'mega', slot: 5, item: 'tyranitarite' }),
    ACE('Julian', 'Ace Trainer', [[242, 88], [211, 88], [26, 89], [154, 89], [207, 90], [157, 90]], { type: 'tera', slot: 5 }),
  ] },
  // Red, as at the end of HeartGold and SoulSilver, stands before Celebi like Oak before Mew, with full EVs too.
  { key: 'lg-celebi', loc: 'ilex', id: 251, level: 80, needs: regionSpecies('johto').map((p) => p.id).filter((id) => id !== 251), foes: [
    { name: 'Red', sprite: 'Red', team: [[25, 93], [131, 94], [143, 95], [3, 96], [9, 97], [6, 98]], gimmick: { type: 'mega', slot: 5, item: 'charizarditex' }, evs: 252 }, // MAX_EV, which core.js only sets later
  ] },
]);

// ---------- Bug-Catching Contest: Johto's signature place (GAME_DESIGN.md section 5) ----------
// Catching instead of fighting, in the National Park. A run gives Park Balls and a few Pokemon to find, your lead alone
// fights, and every catch is scored on how rare it is, its level and the HP it has left. Three rivals catch at the same
// time; beat them and you take the real contest's prizes. The run lives in js/ui/contest.js.
const CONTEST = {
  id: 'johto-contest', region: 'johto', balls: 5, rounds: 6,
  wild: [165, 167, 204, 193, 123, 213, 214], // Johto's own bugs: Ledyba, Spinarak, Pineco, Yanma, Scyther, Shuckle, Heracross
  rivals: [{ cls: 'Bug Catcher', name: 'Don' }, { cls: 'Bug Catcher', name: 'Ed' }, { cls: 'Lass', name: 'Abby' }],
  prizes: ['sunstone', 'everstone', 'sitrusberry'], // 1st, 2nd and 3rd place, as in HeartGold and SoulSilver
  money: [300, 200, 100], // times the level of the run, by place: 300 is a whole Nugget Bridge run (section 5)
};
SIGNATURE_PLACES.johto = { id: CONTEST.id, name: 'Bug-Catching Contest', blurb: 'Catch the best bug' };
// A catch is worth its rarity, its level and the share of HP it still has: 60 to 138 points.
const CONTEST_TIER = [20, 45, 80, 80]; // Common, Uncommon, Rare, Very Rare
const contestScore = (mon) => CONTEST_TIER[Math.min(3, rarityTier(POKEMON[mon.id], REGIONS.johto.gen))] + mon.level + Math.round((30 * mon.hp) / mon.stats.hp);
// A rival's score is built the same way, so the contest is as fair at Lv 10 as at Lv 70: a Common catch usually loses,
// an Uncommon one often wins, and a Rare one nearly always does.
const contestRivalScore = (level) => RNG.int(15, 70) + level + RNG.int(5, 30);
