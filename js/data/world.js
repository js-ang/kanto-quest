// Locations: which types live there, the max base-stat total that can appear, level range,
// and how many badges you need to go there. `extra` adds specific species. Legendaries are in LEGENDS below.
// Evolved Pokémon only live in the wild where `evolved` is set (wildPool in core.js); trainers have them anywhere.
// Every place belongs to a region: `region`, or Kanto without it (regions.js).
// `wild`: exactly who lives there, instead of a pool (johto.js).
// `rares`: the share of Rare Pokémon in %, if it isn't the normal one (RARITY_SHARE).
const LOCATIONS = [
  { id: 'route1', name: 'Route 1', badges: 0, levels: [2, 5], species: [16, 19, 21, 52, 39, 133], cap: 330,
    desc: 'A grassy path out of Pallet Town.', trainers: ['Youngster', 'Lass'] },
  { id: 'viridian', name: 'Viridian Forest', badges: 0, levels: [3, 8], types: ['Bug', 'Grass', 'Electric'], cap: 330,
    desc: 'A maze of trees buzzing with Bug Pokémon.', trainers: ['Bug Catcher', 'Bug Catcher', 'Lass'] },
  { id: 'mtmoon', name: 'Mt. Moon', badges: 1, levels: [8, 13], types: ['Rock', 'Ground', 'Poison'], cap: 400,
    extra: [35, 46], desc: 'A dark cave. Fossils and Clefairy are said to hide here.', trainers: ['Hiker', 'Super Nerd', 'Lass'] },
  { id: 'cerulean', name: 'Nugget Bridge', badges: 1, levels: [10, 16], types: ['Water', 'Grass', 'Bug', 'Psychic'], cap: 380,
    desc: 'Routes 24 and 25 north of Cerulean City.', trainers: ['Camper', 'Picnicker', 'Youngster', 'Lass'] },
  { id: 'rocktunnel', name: 'Rock Tunnel', badges: 2, levels: [15, 21], types: ['Rock', 'Ground', 'Fighting', 'Poison'], cap: 420,
    desc: 'A pitch-black tunnel full of tough Pokémon.', trainers: ['Hiker', 'Hiker', 'Black Belt'] },
  { id: 'vermilion', name: 'Vermilion Harbor', badges: 2, levels: [18, 25], types: ['Water'], cap: 460,
    desc: 'Cast a line off the docks of Vermilion City.', trainers: ['Fisherman', 'Swimmer', 'Sailor'] },
  { id: 'celadon', name: 'Celadon Outskirts', badges: 3, levels: [20, 28], types: ['Normal', 'Fire', 'Psychic', 'Grass'], cap: 450,
    desc: 'Routes 7 and 8 around Kanto\'s biggest city.', trainers: ['Gambler', 'Beauty', 'Biker', 'Psychic'] },
  { id: 'tower', name: 'Pokémon Tower', badges: 4, levels: [24, 32], types: ['Ghost', 'Psychic'], cap: 520,
    extra: [104, 105], desc: 'A haunted tower in Lavender Town.', trainers: ['Channeler', 'Channeler', 'Psychic'] },
  { id: 'safari', name: 'Safari Zone', badges: 5, levels: [25, 35], rares: 15, types: ['Normal', 'Bug', 'Grass', 'Ground', 'Dragon', 'Water'], cap: 520,
    desc: 'Rare Pokémon roam the wild preserve in Fuchsia City.', trainers: ['Bird Keeper', 'Juggler', 'Cool Trainer'] },
  { id: 'powerplant', name: 'Power Plant', badges: 6, levels: [30, 40], types: ['Electric', 'Steel'], cap: 500,
    desc: 'An abandoned plant crackling with electricity.', trainers: ['Super Nerd', 'Rocker'] },
  { id: 'seafoam', name: 'Seafoam Islands', badges: 6, levels: [30, 40], types: ['Water', 'Ice'], cap: 535,
    desc: 'Icy caves between the currents.', trainers: ['Swimmer', 'Swimmer', 'Cool Trainer'] },
  { id: 'cinnabar', name: 'Cinnabar Mansion', badges: 7, levels: [32, 42], rares: 15, types: ['Fire', 'Poison', 'Normal'], cap: 540, minBst: 300,
    extra: [139, 141, 142], desc: 'A burned-out lab. Revived fossils roam the halls.', trainers: ['Burglar', 'Scientist', 'Scientist'] },
  { id: 'victory', name: 'Victory Road', badges: 8, levels: [44, 54], evolved: true, types: ['Rock', 'Ground', 'Fighting', 'Poison', 'Dragon'], cap: 600, minBst: 380,
    desc: 'The final test before the Pokémon League.', trainers: ['Cool Trainer', 'Cool Trainer', 'Black Belt', 'Juggler'] },
  { id: 'ceruleancave', name: 'Cerulean Cave', badges: 8, champion: true, levels: [50, 65], evolved: true, types: null, cap: 999, minBst: 420,
    desc: 'Only the Champion may enter. Strong Pokémon of every kind live here.', trainers: ['Cool Trainer', 'Cool Trainer', 'Black Belt'] },
];

const TRAINER_NAMES = ['Joey', 'Ben', 'Iris', 'Rick', 'Dana', 'Kent', 'Robin', 'Sam', 'Tina', 'Max', 'Leah', 'Owen',
  'Nina', 'Gary', 'Ruth', 'Hugo', 'Mia', 'Paul', 'Zoe', 'Dale', 'Ivy', 'Cole', 'Ada', 'Ray'];

// Gym leaders: [speciesId, level] teams. Gym n requires n earlier badges.
const GYMS = [
  { leader: 'Brock', city: 'Pewter City', type: 'Rock', badge: 'Boulder Badge', team: [[74, 11], [95, 13]],
    rewards: ['tm036'] },
  { leader: 'Misty', city: 'Cerulean City', type: 'Water', badge: 'Cascade Badge', team: [[120, 18], [121, 20]],
    rewards: ['tm011', 'megabracelet', 'starterstone'] },
  { leader: 'Lt. Surge', city: 'Vermilion City', type: 'Electric', badge: 'Thunder Badge', team: [[100, 21], [25, 18], [26, 24]],
    rewards: ['tm048'],
    gimmick: { type: 'mega', slot: 2, item: 'raichunitey' } },
  { leader: 'Erika', city: 'Celadon City', type: 'Grass', badge: 'Rainbow Badge', team: [[71, 29], [114, 24], [45, 29]],
    rewards: ['tm111', 'zring', 'rockiumz', 'wateriumz', 'electriumz', 'grassiumz'], gimmick: { type: 'mega', slot: 0, item: 'victreebelite' } },
  { leader: 'Koga', city: 'Fuchsia City', type: 'Poison', badge: 'Soul Badge', team: [[109, 33], [89, 35], [109, 33], [110, 38]],
    rewards: ['tm175', 'poisoniumz'], gimmick: { type: 'z', slot: 3, item: 'poisoniumz' } },
  { leader: 'Sabrina', city: 'Saffron City', type: 'Psychic', badge: 'Marsh Badge', team: [[64, 36], [122, 36], [49, 37], [65, 40]],
    rewards: ['tm129', 'dynamaxband', 'psychiumz'], gimmick: { type: 'mega', slot: 3, item: 'alakazite' } },
  { leader: 'Blaine', city: 'Cinnabar Island', type: 'Fire', badge: 'Volcano Badge', team: [[58, 42], [77, 40], [78, 42], [59, 47]],
    rewards: ['tm141', 'firiumz'], gimmick: { type: 'z', slot: 3, item: 'firiumz' } },
  { leader: 'Giovanni', city: 'Viridian City', type: 'Ground', badge: 'Earth Badge', team: [[111, 45], [51, 42], [31, 44], [34, 45], [112, 50]],
    rewards: ['tm149', 'teraorb', 'groundiumz'], gimmick: { type: 'dmax', slot: 4 } },
];

// Gym leaders in rematches before you're the Champion (gymRematchTeam in core.js), in gym order: the ace first, then in
// the order they join the team.
const GYM_REMATCH = [
  [95, 76, 139, 141, 142, 112], [121, 55, 131, 134, 130, 73], [26, 101, 25, 82, 125, 135], [71, 114, 45, 103, 47, 3],
  [110, 89, 49, 73, 42, 24], [65, 122, 49, 80, 124, 103], [59, 78, 38, 126, 136, 6], [112, 34, 31, 51, 28, 105],
];

// Their teams once you're the Champion, all at REMATCH_LEVEL: fully evolved, four of the leader's type and two that beat
// what that type is weak to. The ace is last.
const REMATCH_LEVEL = 90;
const GYM_CHAMPION = [
  [103, 59, 76, 139, 141, 142], [34, 3, 131, 73, 130, 121], [130, 103, 82, 125, 135, 26], [142, 121, 45, 103, 3, 71],
  [130, 123, 89, 49, 94, 110], [94, 6, 122, 80, 124, 65], [3, 62, 78, 126, 6, 59], [59, 135, 31, 51, 34, 112],
];

// The money you drop when you lose: your highest level times this, by badges (as in the real games).
const LOSS_PAYOUT = [8, 16, 24, 36, 48, 64, 80, 100, 120];

const ELITE_FOUR = [
  { leader: 'Lorelei', type: 'Ice', team: [[87, 52], [91, 51], [80, 52], [124, 54], [131, 54]],
    rewards: ['iciumz'], gimmick: { type: 'dmax', slot: 4, gmax: true } },
  { leader: 'Bruno', type: 'Fighting', team: [[95, 51], [107, 53], [106, 53], [95, 54], [68, 56]],
    rewards: ['fightiniumz'], gimmick: { type: 'dmax', slot: 4, gmax: true } },
  { leader: 'Agatha', type: 'Ghost', team: [[94, 54], [42, 54], [93, 53], [24, 56], [94, 58]],
    rewards: ['ghostiumz'], gimmick: { type: 'mega', slot: 4, item: 'gengarite' } },
  { leader: 'Lance', type: 'Dragon', team: [[130, 56], [148, 54], [148, 54], [142, 58], [149, 60]],
    rewards: ['dragoniumz'], gimmick: { type: 'mega', slot: 4, item: 'dragoninite' } },
];

// The Elite Four once you're the Champion, all at REMATCH_LEVEL (leagueRematchTeam in core.js): their first team, fully evolved
// and nobody twice, then others that beat what their type is weak to. The ace is last. A fifth team is the Champion's; without
// one it's the team of the first battle.
const KANTO_LEAGUE_LV90 = [[87, 91, 80, 124, 112, 131], [95, 34, 127, 106, 107, 68], [42, 24, 110, 97, 36, 94], [130, 142, 117, 34, 6, 149]];

// The Champion (your rival) picks the starter that beats yours.
function championTeam(starterId) {
  const counter = { 1: 6, 4: 9, 7: 3 }[starterId] || 6;
  const support = { 1: 130, 4: 103, 7: 59 }[starterId] || 130;
  return [[18, 59], [65, 57], [112, 59], [support, 59], [143, 60], [counter, 63]];
}
// Level cap: no Pokémon can level more than 2 past the next gym leader's ace. With 8 badges it's the Champion's ace + 2;
// after becoming Champion there's no cap.
const CAP_ROOM = 2; // levels allowed past the ace
function levelCap(badges, champion, starterId, region = 'kanto') {
  if (champion) return 100;
  const { gyms, champion: last } = REGIONS[region], team = badges < gyms.length ? gyms[badges].team : last.team(starterId);
  return Math.min(100, Math.max(...team.map((x) => x[1])) + CAP_ROOM);
}
// Fast XP doubles all XP and the Training Grounds give 2×. Boosts multiply.
const FAST_XP = 2, TRAINING_XP = 2;

// The Champion Terastallizes the starter at the end of the team.
const CHAMPION_GIMMICK = { type: 'tera', slot: 5 };

const ITEMS = {
  pokeball:    { name: 'Poké Ball', price: 200, kind: 'ball', ball: 1, desc: 'A basic ball for catching wild Pokémon.' },
  greatball:   { name: 'Great Ball', price: 600, kind: 'ball', ball: 1.5, badges: 2, desc: 'A better catch rate than a Poké Ball.' },
  ultraball:   { name: 'Ultra Ball', price: 1200, kind: 'ball', ball: 2, badges: 4, desc: 'A high-performance ball.' },
  masterball:  { name: 'Master Ball', price: 0, kind: 'ball', ball: 255, desc: 'Catches any wild Pokémon without fail.' },
  potion:      { name: 'Potion', price: 300, kind: 'heal', heal: 20, desc: 'Restores 20 HP.' },
  superpotion: { name: 'Super Potion', price: 700, kind: 'heal', heal: 60, badges: 1, desc: 'Restores 60 HP.' },
  hyperpotion: { name: 'Hyper Potion', price: 1200, kind: 'heal', heal: 200, badges: 3, desc: 'Restores 200 HP.' },
  fullheal:    { name: 'Full Heal', price: 600, kind: 'cure', desc: 'Cures any status problem.' },
  revive:      { name: 'Revive', price: 1500, kind: 'revive', badges: 2, desc: 'Revives a fainted Pokémon with half its HP.' },
  firestone:   { name: 'Fire Stone', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  waterstone:  { name: 'Water Stone', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  thunderstone:{ name: 'Thunder Stone', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  leafstone:   { name: 'Leaf Stone', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  moonstone:   { name: 'Moon Stone', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  // Evolution items that came with Johto. Kanto's Mart doesn't sell them (SHOP_ORDER).
  sunstone:    { name: 'Sun Stone', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  kingsrock:   { name: "King's Rock", price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  metalcoat:   { name: 'Metal Coat', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  dragonscale: { name: 'Dragon Scale', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  upgrade:     { name: 'Up-Grade', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  // The same for Hoenn.
  prismscale:  { name: 'Prism Scale', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  deepseatooth: { name: 'Deep Sea Tooth', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  deepseascale: { name: 'Deep Sea Scale', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  // The same for Sinnoh.
  shinystone: { name: 'Shiny Stone', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  duskstone: { name: 'Dusk Stone', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  dawnstone: { name: 'Dawn Stone', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  icestone: { name: 'Ice Stone', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  protector: { name: 'Protector', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  electirizer: { name: 'Electirizer', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  magmarizer: { name: 'Magmarizer', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  dubiousdisc: { name: 'Dubious Disc', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  reapercloth: { name: 'Reaper Cloth', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  razorclaw: { name: 'Razor Claw', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  razorfang: { name: 'Razor Fang', price: 2100, kind: 'stone', badges: 3, desc: 'Makes certain Pokémon evolve.' },
  // Key items that unlock the battle gimmicks.
  megabracelet: { name: 'Mega Bracelet', kind: 'key', gimmick: 'mega', desc: 'Lets a Pokémon holding its Mega Stone Mega Evolve in battle.' },
  zring:        { name: 'Z-Ring', kind: 'key', gimmick: 'z', desc: 'Lets a Pokémon holding a Z-Crystal use a Z-Move.' },
  dynamaxband:  { name: 'Dynamax Band', kind: 'key', gimmick: 'dmax', desc: 'Lets a Pokémon Dynamax for three turns.' },
  teraorb:      { name: 'Tera Orb', kind: 'key', gimmick: 'tera', desc: 'Lets a Pokémon Terastallize into its Tera type.' },
  // For a complete page of the Pokédex (charmCheck in journey.js).
  shinycharm:   { name: 'Shiny Charm', kind: 'key', passive: true, unique: true, desc: 'A charm for completing the Pokédex of a region. Wild Pokémon are shiny three times as often.' },
  meteorite:    { name: 'Meteorite', kind: 'key', use: 'deoxys', desc: 'A piece of a meteorite. With it, Deoxys changes between its four forms.' },
  rotomcatalog: { name: 'Rotom Catalog', kind: 'key', use: 'rotom', desc: 'A catalog of the devices that Rotom likes. With it, Rotom enters one of five appliances.' },
  gracidea:     { name: 'Gracidea', kind: 'key', use: 'shaymin', desc: 'A flower that says thank you. With it, Shaymin changes between its Land Forme and its Sky Forme.' },
  revealglass:  { name: 'Reveal Glass', kind: 'key', use: 'therian', desc: 'A glass that shows the truth. With it, Tornadus, Thundurus and Landorus change between their Incarnate Forme and their Therian Forme.' },
  dnasplicers:  { name: 'DNA Splicers', kind: 'key', use: 'kyurem', desc: 'They join Kyurem with the Reshiram or Zekrom in your party, and part them again.' },
  maxsoup:      { name: 'Max Soup', price: 5000, kind: 'maxsoup', badges: 6, desc: 'Lets a Pokémon that has a Gigantamax form Gigantamax from now on.' },
  terashard:    { name: 'Tera Shard', price: 5000, kind: 'terashard', badges: 8, desc: "Changes a Pokémon's Tera type to the type you choose." },
  // (The Tera Den's shards, one for each type, are added below: DEN.)
  // Treasure: sold straight from the Bag for its price. The Nugget Bridge pays one out for crossing (bridgeNugget).
  nugget:       { name: 'Nugget', price: 5000, kind: 'treasure', desc: 'A nugget of pure gold. Sell it from the Bag for \u20bd5,000.' },
  bignugget:    { name: 'Big Nugget', price: 20000, kind: 'treasure', desc: 'A big nugget of pure gold. Sell it from the Bag for \u20bd20,000.' },
  // Johto's Bug-Catching Contest: the Park Ball is only used inside the contest, the Everstone is one of its prizes.
  parkball:     { name: 'Park Ball', kind: 'ball', ball: 1.5, contestOnly: true, desc: 'A ball used only in the Bug-Catching Contest. It catches as well as a Great Ball.' },
  everstone:    { name: 'Everstone', price: 3000, kind: 'hold', noEvolve: true, desc: 'Held by a Pok\u00e9mon, it stops that Pok\u00e9mon from evolving.' },
  // Hoenn's Battle Tent gives these.
  lavacookie:   { name: 'Lava Cookie', price: 350, kind: 'cure', confusion: true, desc: "Lavaridge Town's famous cookie. Cures any status problem and confusion." },
  // Sinnoh's Underground (js/engine/dig.js). Nothing else gives these.
  heartscale:   { name: 'Heart Scale', price: 500, kind: 'treasure', desc: 'A pretty, heart-shaped scale that glows in all colors. Sell it from the Bag for \u20bd500.' },
  rarebone:     { name: 'Rare Bone', price: 5000, kind: 'treasure', desc: 'A bone of great value to those who study fossils. Sell it from the Bag for \u20bd5,000.' },
  starpiece:    { name: 'Star Piece', price: 6000, kind: 'treasure', desc: 'A shard of a red gem that sparkles like a star. Sell it from the Bag for \u20bd6,000.' },
  skullfossil:  { name: 'Skull Fossil', kind: 'fossil', revives: 408, desc: 'The fossil of a Pokémon that lived long ago. Use it to bring a Cranidos back to life.' },
  armorfossil:  { name: 'Armor Fossil', kind: 'fossil', revives: 410, desc: 'The fossil of a Pokémon that lived long ago. Use it to bring a Shieldon back to life.' },
  // Optional XP boosts.
  expshare:     { name: 'Exp. Share', price: 3000, kind: 'key', toggle: 'expShare', unique: true, desc: 'While it is on, Pokémon that sit out a battle get full Exp. Points instead of half.' },
  luckyegg:     { name: 'Lucky Egg', price: 20000, badges: 2, kind: 'hold', xpBoost: 1.5, desc: 'Held by a Pokémon, it gives that Pokémon 1.5× Exp. Points.' },
};
// Mega Stones and Z-Crystals are held items: give one to a Pokémon from the Bag.
for (const [id, m] of Object.entries(MEGA_FORMS)) {
  if (m.move) continue;
  const pName = POKEMON[m.species].name;
  ITEMS[id] = { name: { charizarditex: 'Charizardite X', charizarditey: 'Charizardite Y', mewtwonitex: 'Mewtwonite X', mewtwonitey: 'Mewtwonite Y',
    venusaurite: 'Venusaurite', blastoisinite: 'Blastoisinite', beedrillite: 'Beedrillite', pidgeotite: 'Pidgeotite', alakazite: 'Alakazite',
    slowbronite: 'Slowbronite', gengarite: 'Gengarite', kangaskhanite: 'Kangaskhanite', pinsirite: 'Pinsirite', gyaradosite: 'Gyaradosite',
    aerodactylite: 'Aerodactylite', raichunitex: 'Raichunite X', raichunitey: 'Raichunite Y', clefablite: 'Clefablite',
    victreebelite: 'Victreebelite', starminite: 'Starminite', dragoninite: 'Dragoninite',
    meganiumite: 'Meganiumite', feraligite: 'Feraligite', ampharosite: 'Ampharosite', steelixite: 'Steelixite', scizorite: 'Scizorite', heracronite: 'Heracronite',
    skarmorite: 'Skarmorite', houndoominite: 'Houndoominite', tyranitarite: 'Tyranitarite',
    sceptilite: 'Sceptilite', blazikenite: 'Blazikenite', swampertite: 'Swampertite', gardevoirite: 'Gardevoirite', sablenite: 'Sablenite', mawilite: 'Mawilite',
    aggronite: 'Aggronite', medichamite: 'Medichamite', manectite: 'Manectite', sharpedonite: 'Sharpedonite', cameruptite: 'Cameruptite', altarianite: 'Altarianite',
    banettite: 'Banettite', chimechite: 'Chimechite', absolite: 'Absolite', absolitez: 'Absolite Z', glalitite: 'Glalitite', salamencite: 'Salamencite',
    metagrossite: 'Metagrossite', latiasite: 'Latiasite', latiosite: 'Latiosite', staraptite: 'Staraptite', lopunnite: 'Lopunnite', garchompite: 'Garchompite', garchompitez: 'Garchompite Z', lucarionite: 'Lucarionite',
    lucarionitez: 'Lucarionite Z', abomasite: 'Abomasite', galladite: 'Galladite', froslassite: 'Froslassite', heatranite: 'Heatranite', darkranite: 'Darkranite', emboarite: 'Emboarite', excadrite: 'Excadrite', audinite: 'Audinite', scolipite: 'Scolipite',
    scraftinite: 'Scraftinite', eelektrossite: 'Eelektrossite', chandelurite: 'Chandelurite', golurkite: 'Golurkite', blueorb: 'Blue Orb', redorb: 'Red Orb' }[id], kind: 'mega', unique: true, desc: m.primal ? `Held by ${pName}, it turns ${pName} into ${m.name} as soon as it comes out in battle.` : `Held by ${pName}, it lets ${pName} Mega Evolve into ${m.name}.` };
}
for (const [type, id] of Object.entries(Z_CRYSTAL_OF_TYPE)) {
  const name = { Fire: 'Firium Z', Water: 'Waterium Z', Electric: 'Electrium Z', Fighting: 'Fightinium Z', Dark: 'Darkinium Z', Psychic: 'Psychium Z',
    Ice: 'Icium Z', Bug: 'Buginium Z', Flying: 'Flyinium Z', Dragon: 'Dragonium Z', Fairy: 'Fairium Z', Steel: 'Steelium Z' }[type] || `${type}ium Z`;
  ITEMS[id] = { name, kind: 'zcrystal', ztype: type, unique: true, desc: `Held by a Pokémon, it upgrades ${type}-type moves into ${Z_MOVE_NAMES[type]}.` };
}
for (const [id, z] of Object.entries(Z_EXCLUSIVE)) {
  const pName = POKEMON[z.species].name;
  ITEMS[id] = { name: { pikaniumz: 'Pikanium Z', snorliumz: 'Snorlium Z', eeviumz: 'Eevium Z', mewniumz: 'Mewnium Z' }[id], kind: 'zcrystal', zexclusive: true,
    unique: true, desc: `Held by ${pName}, it upgrades ${MOVES[z.from].name} into ${z.move.name}.` };
}
ITEMS.normaliumz.price = 10000; ITEMS.normaliumz.badges = 4;
for (const id of Object.values(STARTER_STONES).flat()) { ITEMS[id].price = 30000; ITEMS[id].badges = 8; }

// ---------- Berries (held; eaten once in battle) ----------
// heal: HP restored at half HP or less (healFrac = fraction of max HP). cure: status cured ('conf' = confusion, 'any' = all).
// pinch: stat raised at 1/4 HP or less. resist: halves one super-effective hit of that type (Chilan: any Normal hit).
const BERRY_LIST = [
  ['oranberry', 'Oran Berry', 200, 0, { heal: 10 }, 'Restores 10 HP when the holder drops to half HP.'],
  ['sitrusberry', 'Sitrus Berry', 600, 2, { healFrac: 0.25 }, 'Restores 1/4 of max HP when the holder drops to half HP.'],
  ['cheriberry', 'Cheri Berry', 300, 0, { cure: 'par' }, 'Cures paralysis.'],
  ['chestoberry', 'Chesto Berry', 300, 0, { cure: 'slp' }, 'Wakes the holder up.'],
  ['pechaberry', 'Pecha Berry', 300, 0, { cure: 'psn' }, 'Cures poison.'],
  ['rawstberry', 'Rawst Berry', 300, 0, { cure: 'brn' }, 'Heals a burn.'],
  ['aspearberry', 'Aspear Berry', 300, 0, { cure: 'frz' }, 'Thaws the holder out.'],
  ['persimberry', 'Persim Berry', 300, 0, { cure: 'conf' }, 'Snaps the holder out of confusion.'],
  ['lumberry', 'Lum Berry', 1000, 4, { cure: 'any' }, 'Cures any status problem or confusion.'],
  ['liechiberry', 'Liechi Berry', 2000, 6, { pinch: 'atk' }, 'Raises Attack when the holder drops to 1/4 HP.'],
  ['ganlonberry', 'Ganlon Berry', 2000, 6, { pinch: 'def' }, 'Raises Defense when the holder drops to 1/4 HP.'],
  ['salacberry', 'Salac Berry', 2000, 6, { pinch: 'spe' }, 'Raises Speed when the holder drops to 1/4 HP.'],
  ['petayaberry', 'Petaya Berry', 2000, 6, { pinch: 'spa' }, 'Raises Sp. Atk when the holder drops to 1/4 HP.'],
  ['apicotberry', 'Apicot Berry', 2000, 6, { pinch: 'spd' }, 'Raises Sp. Def when the holder drops to 1/4 HP.'],
];
for (const [id, type] of Object.entries({ occa: 'Fire', passho: 'Water', wacan: 'Electric', rindo: 'Grass', yache: 'Ice',
  chople: 'Fighting', kebia: 'Poison', shuca: 'Ground', coba: 'Flying', payapa: 'Psychic', tanga: 'Bug', charti: 'Rock',
  kasib: 'Ghost', haban: 'Dragon', colbur: 'Dark', babiri: 'Steel', chilan: 'Normal', roseli: 'Fairy' })) {
  const name = id[0].toUpperCase() + id.slice(1) + ' Berry';
  BERRY_LIST.push([id + 'berry', name, 1000, 3, { resist: type },
    type === 'Normal' ? 'Halves the damage from one Normal-type hit.' : `Halves the damage from one super-effective ${type}-type hit.`]);
}
for (const [id, name, price, badges, fx, desc] of BERRY_LIST) ITEMS[id] = { name, price, badges, kind: 'berry', ...fx, desc };

ITEMS.abilitycapsule = { name: 'Ability Capsule', price: 20000, badges: 5, kind: 'capsule', desc: 'Switches a Pokémon between its two regular abilities.' };
ITEMS.abilitypatch = { name: 'Ability Patch', price: 50000, badges: 8, kind: 'patch', desc: 'Gives a Pokémon its hidden ability.' };

// ---------- Stat training ----------
// Vitamins add 10 EVs, some berries take 10 off, and Power items (held) add 8 for each defeated Pokémon. Mints change
// what a nature does, and Bottle Caps make IVs count as 31.
const VITAMIN_EVS = 10, POWER_EVS = 8, CAP_LEVEL = 50;
for (const [k, vitamin, berry, power] of [['hp', 'HP Up', 'Pomeg', 'Weight'], ['atk', 'Protein', 'Kelpsy', 'Bracer'], ['def', 'Iron', 'Qualot', 'Belt'],
  ['spa', 'Calcium', 'Hondew', 'Lens'], ['spd', 'Zinc', 'Grepa', 'Band'], ['spe', 'Carbos', 'Tamato', 'Anklet']]) {
  const stat = STAT_NAMES[k], id = (name) => name.toLowerCase().replace(' ', '');
  ITEMS[id(vitamin)] = { name: vitamin, price: 2000, badges: 4, kind: 'vitamin', stat: k, desc: `Adds ${VITAMIN_EVS} ${stat} EVs.` };
  ITEMS[id(berry) + 'berry'] = { name: berry + ' Berry', price: 300, badges: 3, kind: 'evberry', stat: k, desc: `Takes ${VITAMIN_EVS} ${stat} EVs away.` };
  ITEMS['power' + id(power)] = { name: 'Power ' + power, price: 10000, badges: 5, kind: 'hold', power: k,
    desc: `Held by a Pokémon, it adds ${POWER_EVS} ${stat} EVs for each defeated Pokémon, but halves the holder's Speed.` };
}
for (const [id, n] of Object.entries(NATURES)) {
  if (!n.up && id !== 'serious') continue; // the Serious Mint stands for all five neutral natures
  ITEMS[id + 'mint'] = { name: n.name + ' Mint', price: 10000, badges: 8, kind: 'mint', nature: id,
    desc: n.up ? `Makes a Pokémon's ${STAT_NAMES[n.up]} grow more and its ${STAT_NAMES[n.down]} less, whatever its nature.` : "Makes all of a Pokémon's stats grow equally, whatever its nature." };
}
ITEMS.bottlecap = { name: 'Bottle Cap', price: 20000, badges: 8, kind: 'bottlecap', desc: `Makes one IV of a Pokémon count as 31. It must be at least Lv ${CAP_LEVEL}.` };
ITEMS.goldbottlecap = { name: 'Gold Bottle Cap', price: 100000, badges: 8, kind: 'bottlecap', all: true, desc: `Makes all six IVs of a Pokémon count as 31. It must be at least Lv ${CAP_LEVEL}.` };

// ---------- Battle items (held) ----------
// Their rules are the real games'. mul: stats it multiplies. choice: only the first move used can be picked until the holder
// switches. noStatus: status moves can't be picked. unevolved: only works on a Pokémon that can still evolve. fling: Fling's power.
// The Mart sells them once you have 8 badges, and the Battle Tower for Battle Points.
Object.assign(ITEMS, {
  leftovers:   { name: 'Leftovers', price: 20000, badges: 8, kind: 'hold', battle: true, fling: 10, desc: 'Held by a Pokémon, it restores 1/16 of its max HP at the end of every turn.' },
  lifeorb:     { name: 'Life Orb', price: 50000, badges: 8, kind: 'hold', battle: true, fling: 30, desc: "Held by a Pokémon, it makes its attacks 1.3× as strong, but each one costs 1/10 of its max HP." },
  focussash:   { name: 'Focus Sash', price: 50000, badges: 8, kind: 'hold', battle: true, fling: 10, desc: 'Held by a Pokémon with full HP, it lets it survive a hit that would knock it out, with 1 HP left. It works once and is used up.' },
  choiceband:  { name: 'Choice Band', price: 100000, badges: 8, kind: 'hold', battle: true, fling: 10, choice: true, mul: { atk: 1.5 }, desc: 'Held by a Pokémon, it makes Attack 1.5× as high, but only the first move it uses can be picked until it switches out.' },
  choicespecs: { name: 'Choice Specs', price: 100000, badges: 8, kind: 'hold', battle: true, fling: 10, choice: true, mul: { spa: 1.5 }, desc: 'Held by a Pokémon, it makes Sp. Atk 1.5× as high, but only the first move it uses can be picked until it switches out.' },
  choicescarf: { name: 'Choice Scarf', price: 100000, badges: 8, kind: 'hold', battle: true, fling: 10, choice: true, mul: { spe: 1.5 }, desc: 'Held by a Pokémon, it makes Speed 1.5× as high, but only the first move it uses can be picked until it switches out.' },
  assaultvest: { name: 'Assault Vest', price: 50000, badges: 8, kind: 'hold', battle: true, fling: 80, noStatus: true, mul: { spd: 1.5 }, desc: "Held by a Pokémon, it makes Sp. Def 1.5× as high, but status moves can't be picked." },
  expertbelt:  { name: 'Expert Belt', price: 30000, badges: 8, kind: 'hold', battle: true, fling: 10, desc: 'Held by a Pokémon, it makes its super-effective attacks 1.2× as strong.' },
  rockyhelmet: { name: 'Rocky Helmet', price: 50000, badges: 8, kind: 'hold', battle: true, fling: 60, desc: 'Held by a Pokémon, it takes 1/6 of the max HP of any Pokémon that hits it with a contact move.' },
  eviolite:    { name: 'Eviolite', price: 50000, badges: 8, kind: 'hold', battle: true, fling: 40, unevolved: true, mul: { def: 1.5, spd: 1.5 }, desc: 'Held by a Pokémon that can still evolve, it makes Defense and Sp. Def 1.5× as high.' },
});
// Plates and the three items of the Origin Formes: their holder's moves of these types (boost) are 1.2× as strong. A Plate works for
// everyone, the others (boostFor) only for their own Pokémon. They also change its form (HELD_FORMS in pokemon.js).
for (const [id, name, who, boost] of [['adamantcrystal', 'Adamant Crystal', 483, ['Steel', 'Dragon']], ['lustrousglobe', 'Lustrous Globe', 484, ['Water', 'Dragon']], ['griseouscore', 'Griseous Core', 487, ['Ghost', 'Dragon']]])
  ITEMS[id] = { name, kind: 'hold', unique: true, boost, boostFor: who, fling: 60, desc: `Held by ${POKEMON[who].name}, it turns it into its Origin Forme and makes its ${boost[0]} and ${boost[1]} moves 1.2× as strong.` };
for (const [type, name] of Object.entries(PLATES)) ITEMS[plateId(type)] = { name: name[0].toUpperCase() + name.slice(1) + ' Plate', kind: 'hold', unique: true, plate: type, boost: [type], fling: 90,
  desc: `Held by a Pokémon, it makes its ${type}-type moves 1.2× as strong. It also changes Arceus to the ${type} type.` };
// The Drives do nothing but that, and only for Genesect.
for (const [type, d] of Object.entries(DRIVES)) ITEMS[d + 'drive'] = { name: d[0].toUpperCase() + d.slice(1) + ' Drive', kind: 'hold', unique: true, drive: type, fling: 70, desc: `Held by Genesect, it turns Techno Blast into a ${type}-type move.` };
const boosts = (item, mon, move) => { const it = ITEMS[item]; return !!it && !!it.boost && it.boost.includes(move.type) && (!it.boostFor || it.boostFor === mon.id); };
const BATTLE_ITEMS = Object.keys(ITEMS).filter((k) => ITEMS[k].battle);

const isTraining = (it) => ['vitamin', 'evberry', 'mint', 'bottlecap'].includes(it.kind) || !!it.power;
const evStep = (it) => it.evs || VITAMIN_EVS; // how many EVs one vitamin, Wing or berry changes
const TRAINING_ITEMS = ['vitamin', 'evberry', 'hold', 'mint', 'bottlecap'].flatMap((kind) => Object.keys(ITEMS).filter((k) => ITEMS[k].kind === kind && isTraining(ITEMS[k])));

// Wings work like vitamins, but add a single EV. Only Unova's World Tournament gives them (js/engine/pwt.js), so they come after
// TRAINING_ITEMS, which the Mart sells.
for (const [name, k] of [['Health', 'hp'], ['Muscle', 'atk'], ['Resist', 'def'], ['Genius', 'spa'], ['Clever', 'spd'], ['Swift', 'spe']])
  ITEMS[name.toLowerCase() + 'wing'] = { name: name + ' Wing', kind: 'vitamin', stat: k, evs: 1, desc: `Adds 1 ${STAT_NAMES[k]} EV.` };

// TMs (Technical Machines): teach a move to any Pokémon that can learn it. They are never used up.
// Each gym leader gives one; the Mart sells the rest, priced by the move's power. Moves whose power
// varies (Low Kick, Gyro Ball, Super Fang...) sit in the middle price.
const GYM_TMS = ['tm036', 'tm011', 'tm048', 'tm111', 'tm175', 'tm129', 'tm141', 'tm149']; // in gym order
const CAT_NAME = { P: 'Physical', S: 'Special', X: 'Status' };
function tmPrice(mv) {
  if (mv.cat !== 'X' && !mv.pow) return [6000, 3];
  const pow = mv.cat === 'X' ? 0 : mv.pow;
  return pow <= 70 ? [3000, 0] : pow < 100 ? [6000, 3] : [12000, 6];
}
for (const [n, id] of TM_LIST) {
  const mv = MOVES[id], [price, badges] = tmPrice(mv);
  const acc = mv.acc ? mv.acc + '%' : 'never misses';
  const stats = mv.cat === 'X' ? '' : mv.fixed ? ` Damage equals the user's level, accuracy ${acc}.` : ` Power ${mv.pow || 'varies'}, accuracy ${acc}.`;
  ITEMS[tmId(n)] = { name: `TM${String(n).padStart(3, '0')} ${mv.name}`, kind: 'tm', move: id, unique: true, price, badges,
    desc: `Teaches ${mv.name}, a ${mv.type}-type ${CAT_NAME[mv.cat]} move.${stats}` };
}

// ---------- The Tera Den ----------
// In every region, from the Tera Orb on (js/engine/tera-den.js). A win in a raid gives one shard of the type the player picked, and
// `cost` of them change a Pokémon's Tera type to it. hp: how many times its normal HP the raid Pokémon has. minBst: how strong its species is.
const DEN = { id: 'teraden', cost: 5, hp: 4, minBst: 480 };
const typeShard = (type) => type.toLowerCase() + 'terashard';
for (const t of TYPES) ITEMS[typeShard(t)] = { name: t + ' Tera Shard', kind: 'typeshard', tera: t, desc: `${DEN.cost} of them change a Pokémon's Tera type to ${t}. From the Tera Den.` };

// What Kanto's Mart sells: of the TMs, only those that came with Kanto.
const SHOP_ORDER = ['pokeball', 'greatball', 'ultraball', 'potion', 'superpotion', 'hyperpotion', 'fullheal', 'revive',
  'expshare', 'luckyegg',
  'firestone', 'waterstone', 'thunderstone', 'leafstone', 'moonstone', 'normaliumz', 'maxsoup', 'terashard',
  'venusaurite', 'charizarditex', 'charizarditey', 'blastoisinite', 'abilitycapsule', 'abilitypatch',
  ...TRAINING_ITEMS, ...BATTLE_ITEMS,
  ...BERRY_LIST.map((b) => b[0]),
  ...tmsUpTo(1).map(([n]) => tmId(n)).filter((k) => !GYM_TMS.includes(k))];
// Your own starter's Mega Stones come from the second gym, so the Mart only sells the other starters' stones.
function shopOrder(starterId, region = 'kanto') {
  const own = STARTER_STONES[starterId] || [];
  return REGIONS[region].shop.filter((k) => !own.includes(k));
}
// What a gym or League reward list gives this player ('starterstone' = the starter's own Mega Stone(s)).
function rewardItems(list, starterId) {
  return (list || []).flatMap((k) => (k === 'starterstone' ? STARTER_STONES[starterId] || [] : [k]));
}

// ---------- Nugget Bridge ----------
// Five trainers in a row, as on the bridge north of Cerulean City (Route 24), healed after every win. You can stop and
// take the money after every win; one loss and all of it is gone.
// The prize grows with every win in a row (BRIDGE_STEPS, the level times each step), so all five still pay level x 300
// while stopping early pays much less. The trainers grow too: the first fights at your team's level, the fifth at your
// level cap (bridgeLevels).
const BRIDGE_TRAINERS = [
  { cls: 'Bug Catcher', name: 'Cale' }, { cls: 'Lass', name: 'Ali' }, { cls: 'Youngster', name: 'Timmy' }, { cls: 'Lass', name: 'Reli' }, { cls: 'Camper', name: 'Ethan' },
];
const BRIDGE_STEPS = [20, 40, 60, 80, 100]; // what the 1st to 5th win adds, times the level: 300 in all
const bridgePrize = (wins, level) => level * BRIDGE_STEPS.slice(0, wins).reduce((a, b) => a + b, 0);
// The levels of the five trainers: from the team's level up to the level cap, and always at least one level a step.
function bridgeLevels(level, cap) {
  const base = Math.max(2, Math.min(100, Math.round(level))), last = BRIDGE_TRAINERS.length - 1;
  const top = Math.max(base + last, Math.min(100, cap));
  return BRIDGE_TRAINERS.map((_, i) => Math.min(100, Math.max(base + i, base + Math.round(((top - base) * i) / last))));
}
// What the Mart pays for one of an item: half its price, or all of it for treasure. 0: it can't be sold (key items,
// Mega Stones, Z-Crystals, TMs and what has no price).
const UNSELLABLE = ['key', 'mega', 'zcrystal', 'tm'];
const sellPrice = (id) => { const it = ITEMS[id]; return UNSELLABLE.includes(it.kind) || !it.price ? 0 : it.kind === 'treasure' ? it.price : Math.floor(it.price / 2); };
// What crossing the whole bridge gives on top of the money: a Nugget, or a Big Nugget with 8 badges or as the Champion.
const bridgeNugget = (badges, champion) => (champion || badges >= 8 ? 'bignugget' : 'nugget');

// ---------- Signature places ----------
// One per region (GAME_DESIGN.md section 5), built on what the region is famous for: repeatable, open from the start of
// the journey, at the party's level, with a stage of its own and one item only it gives. Explore shows the signature
// place of the region the player is in, between the Training Grounds and the Battle Tower. A region's own data file
// adds its entry (johto.js). The screen looks its page up by id (placeDetail in screens.js).
const SIGNATURE_PLACES = {
  kanto: { id: 'nuggetbridge', name: 'Nugget Bridge Challenge', blurb: 'Earn money' },
};
const signatureOf = (region = 'kanto') => SIGNATURE_PLACES[region] || SIGNATURE_PLACES.kanto;
const isSignature = (id) => Object.values(SIGNATURE_PLACES).some((s) => s.id === id);

// Special challenges: one-time battles that award a Mega Stone or Z-Crystal.
// needs: the key item you must own first. Their teams have strong IVs.
const CHALLENGES = [
  // Mega Stones (need the Mega Bracelet from Misty)
  { key: 'ch-pidgeotite', loc: 'route1', cls: 'Bird Keeper', name: 'Wren', needs: 'megabracelet', reward: 'pidgeotite', team: [[21, 24], [17, 25], [18, 28]] },
  { key: 'ch-beedrillite', loc: 'rocktunnel', cls: 'Bug Catcher', name: 'Hal', needs: 'megabracelet', reward: 'beedrillite', team: [[12, 24], [49, 25], [15, 27]] },
  { key: 'ch-gyaradosite', loc: 'vermilion', cls: 'Fisherman', name: 'Rudy', needs: 'megabracelet', reward: 'gyaradosite', team: [[118, 24], [119, 26], [130, 28]] },
  { key: 'ch-alakazite', loc: 'celadon', cls: 'Psychic', name: 'Yuri', needs: 'megabracelet', reward: 'alakazite', team: [[64, 28], [97, 29], [65, 31]] },
  { key: 'ch-gengarite', loc: 'tower', cls: 'Channeler', name: 'Agnes', needs: 'megabracelet', reward: 'gengarite', team: [[92, 31], [93, 33], [94, 35]] },
  { key: 'ch-kangaskhanite', loc: 'safari', cls: 'Cool Trainer', name: 'Mara', needs: 'megabracelet', reward: 'kangaskhanite', team: [[128, 34], [143, 35], [115, 37]] },
  { key: 'ch-pinsirite', loc: 'safari', cls: 'Bug Catcher', name: 'Theo', needs: 'megabracelet', reward: 'pinsirite', team: [[123, 34], [47, 35], [127, 37]] },
  { key: 'ch-slowbronite', loc: 'seafoam', cls: 'Swimmer', name: 'Pearl', needs: 'megabracelet', reward: 'slowbronite', team: [[79, 36], [87, 37], [80, 40]] },
  { key: 'ch-aerodactylite', loc: 'cinnabar', cls: 'Scientist', name: 'Ito', needs: 'megabracelet', reward: 'aerodactylite', team: [[139, 40], [141, 41], [142, 44]] },
  { key: 'ch-clefablite', loc: 'mtmoon', cls: 'Lass', name: 'Daisy', needs: 'megabracelet', reward: 'clefablite', team: [[35, 23], [39, 24], [36, 26]] },
  { key: 'ch-victreebelite', loc: 'celadon', cls: 'Beauty', name: 'Rosa', needs: 'megabracelet', reward: 'victreebelite', team: [[44, 28], [70, 29], [71, 31]] },
  { key: 'ch-raichunitex', loc: 'powerplant', cls: 'Super Nerd', name: 'Ohm', needs: 'megabracelet', reward: 'raichunitex', team: [[81, 37], [125, 38], [26, 40]] },
  { key: 'ch-raichunitey', loc: 'powerplant', cls: 'Juggler', name: 'Amp', needs: 'megabracelet', reward: 'raichunitey', team: [[100, 37], [135, 38], [26, 40]] },
  { key: 'ch-starminite', loc: 'seafoam', cls: 'Swimmer', name: 'Coral', needs: 'megabracelet', reward: 'starminite', team: [[120, 36], [119, 37], [121, 40]] },
  { key: 'ch-dragoninite', loc: 'victory', cls: 'Cool Trainer', name: 'Wyatt', needs: 'megabracelet', reward: 'dragoninite', team: [[148, 50], [130, 51], [149, 54]] },
  { key: 'ch-mewtwonitex', loc: 'ceruleancave', cls: 'Cool Trainer', name: 'Rex', needs: 'megabracelet', reward: 'mewtwonitex', team: [[68, 62], [106, 62], [149, 65]] },
  { key: 'ch-mewtwonitey', loc: 'ceruleancave', cls: 'Psychic', name: 'Luna', needs: 'megabracelet', reward: 'mewtwonitey', team: [[65, 62], [94, 62], [103, 65]] },
  // Z-Crystals (need the Z-Ring from Erika)
  { key: 'ch-fairiumz', loc: 'mtmoon', cls: 'Lass', name: 'Celia', needs: 'zring', reward: 'fairiumz', team: [[35, 30], [39, 31], [36, 34]] },
  { key: 'ch-darkiniumz', loc: 'celadon', cls: 'Biker', name: 'Vince', needs: 'zring', reward: 'darkiniumz', team: [[20, 31], [53, 32], [110, 34]] },
  { key: 'ch-snorliumz', loc: 'celadon', cls: 'Gambler', name: 'Dozer', needs: 'zring', reward: 'snorliumz', team: [[40, 31], [143, 35]] },
  { key: 'ch-eeviumz', loc: 'celadon', cls: 'Beauty', name: 'Sylvia', needs: 'zring', reward: 'eeviumz', team: [[134, 33], [135, 33], [136, 33]] },
  { key: 'ch-buginiumz', loc: 'safari', cls: 'Bug Catcher', name: 'Milo', needs: 'zring', reward: 'buginiumz', team: [[12, 33], [49, 34], [127, 36]] },
  { key: 'ch-steeliumz', loc: 'powerplant', cls: 'Super Nerd', name: 'Gil', needs: 'zring', reward: 'steeliumz', team: [[81, 36], [101, 37], [82, 40]] },
  { key: 'ch-pikaniumz', loc: 'powerplant', cls: 'Rocker', name: 'Volt', needs: 'zring', reward: 'pikaniumz', team: [[25, 36], [125, 37], [26, 39]] },
  { key: 'ch-flyiniumz', loc: 'seafoam', cls: 'Bird Keeper', name: 'Skye', needs: 'zring', reward: 'flyiniumz', team: [[22, 36], [85, 37], [18, 39]] },
  { key: 'ch-mewniumz', loc: 'cinnabar', cls: 'Scientist', name: 'Fuji', needs: 'zring', reward: 'mewniumz', team: [[132, 42], [137, 42], [65, 44]] },
];

// Legendaries never appear in the grass. Once you're the Champion, you meet each one by beating its trainers in a row,
// healed after each one (legendBattle in screens.js). They all use the smarter AI.
// needs: the species you must have caught first. knows: a move it has when you meet it. gift: an item that comes with it, or a list of them. along: another
// Pokémon that comes with it (Phione with Manaphy). foes: { name, sprite, team, gimmick, evs? }; no two types repeat within a team.
// Some have a single last trainer instead (oak here, Red in johto.js, Steven in hoenn.js, Cyrus in sinnoh.js, Ghetsis in unova.js), and Kyurem
// has one after its three Ace Trainers (N). Their texts are in LAST_TRAINER in screens.js.
const ACE = (name, sprite, team, gimmick) => ({ name, sprite, team, gimmick });
const LEGENDS = [
  { key: 'lg-zapdos', loc: 'powerplant', id: 145, level: 70, needs: [], foes: [
    ACE('Quinn', 'Ace Trainer', [[125, 88], [59, 88], [73, 89], [97, 89], [76, 90], [127, 90]], { type: 'mega', slot: 5, item: 'pinsirite' }),
    ACE('Nadia', 'Ace Trainer F', [[135, 88], [68, 88], [103, 89], [91, 89], [36, 90], [112, 90]], { type: 'z', slot: 5, item: 'rockiumz' }),
    ACE('Silas', 'Ace Trainer', [[142, 88], [62, 88], [65, 89], [126, 89], [94, 90], [143, 90]], { type: 'dmax', slot: 5 }),
  ] },
  { key: 'lg-articuno', loc: 'seafoam', id: 144, level: 70, needs: [], foes: [
    ACE('Freya', 'Ace Trainer F', [[78, 88], [101, 88], [123, 89], [112, 89], [55, 90], [115, 90]], { type: 'mega', slot: 5, item: 'kangaskhanite' }),
    ACE('Edwin', 'Ace Trainer', [[106, 88], [130, 88], [97, 89], [76, 89], [136, 90], [3, 90]], { type: 'tera', slot: 5 }),
    ACE('Helga', 'Ace Trainer F', [[91, 88], [34, 88], [125, 89], [59, 89], [36, 90], [149, 90]], { type: 'z', slot: 5, item: 'flyiniumz' }),
  ] },
  { key: 'lg-moltres', loc: 'victory', id: 146, level: 70, needs: [], foes: [
    ACE('Marcus', 'Ace Trainer', [[127, 88], [71, 88], [134, 89], [135, 89], [107, 90], [142, 90]], { type: 'z', slot: 5, item: 'rockiumz' }),
    ACE('Elena', 'Ace Trainer F', [[128, 88], [103, 88], [126, 89], [9, 89], [112, 90], [94, 90]], { type: 'mega', slot: 5, item: 'gengarite' }),
    ACE('Victor', 'Ace Trainer', [[26, 88], [68, 88], [134, 89], [89, 89], [65, 90], [6, 90]], { type: 'tera', slot: 5 }),
  ] },
  { key: 'lg-mewtwo', loc: 'ceruleancave', id: 150, level: 80, needs: [144, 145, 146], foes: [
    ACE('Simone', 'Ace Trainer F', [[142, 88], [136, 88], [9, 89], [125, 89], [103, 90], [68, 90]], { type: 'dmax', slot: 5 }),
    ACE('Adrian', 'Ace Trainer', [[62, 88], [59, 88], [123, 89], [76, 89], [143, 90], [65, 90]], { type: 'mega', slot: 5, item: 'alakazite' }),
    ACE('Vera', 'Ace Trainer F', [[141, 88], [135, 88], [34, 89], [36, 89], [106, 90], [149, 90]], { type: 'tera', slot: 5, tera: 'Flying' }),
  ] },
  { key: 'lg-mew', loc: 'route1', id: 151, level: 80, needs: POKEMON.slice(1, 151).map((p) => p.id), oak: true },
];
// Professor Oak's team is the one from his unused battle in Red and Blue, plus Snorlax. His starter is the one neither
// you nor Blue took. He has full EVs: with the League's, he was easier than the Ace Trainers.
function oakFoe(starterId) {
  const [id, stone] = { 1: [9, 'blastoisinite'], 4: [3, 'venusaurite'], 7: [6, 'charizarditey'] }[starterId] || [9, 'blastoisinite'];
  return { name: 'Oak', sprite: 'Oak', team: [[128, 93], [103, 94], [59, 95], [130, 96], [143, 97], [id, 98]], gimmick: { type: 'mega', slot: 5, item: stone }, evs: MAX_EV };
}
const legendFoes = (l, starterId) => (l.oak ? [oakFoe(starterId)] : l.foes);
function legendMon(l) {
  const mon = createPokemon(l.id, l.level, { strong: true });
  if (l.knows && !mon.moves.some((m) => m.id === l.knows)) mon.moves[0] = { id: l.knows, pp: MOVES[l.knows].pp };
  return mon;
}

// Trainer sprites (Pokémon Showdown's sprite set, copied to img/trainers), by trainer class or leader name: Gen 3 for Kanto
// and Hoenn, HeartGold and SoulSilver for Johto, Platinum for Sinnoh, Black 2 and White 2 for Unova. Who is in both regions has a second one ('Johto Koga', a leader's `sprite` in johto.js).
const TRAINER_SPRITES = {
  'Youngster': 'youngster-gen3', 'Lass': 'lass-gen3', 'Bug Catcher': 'bugcatcher-gen3', 'Hiker': 'hiker-gen3',
  'Super Nerd': 'supernerd-gen3', 'Camper': 'camper-gen3', 'Picnicker': 'picnicker-gen3', 'Black Belt': 'blackbelt-gen3',
  'Fisherman': 'fisherman-gen3', 'Swimmer': 'swimmer', 'Sailor': 'sailor-gen3', 'Gambler': 'gambler', 'Beauty': 'beauty-gen3',
  'Biker': 'biker-gen3', 'Psychic': 'psychic-gen3', 'Channeler': 'channeler-gen3', 'Bird Keeper': 'birdkeeper-gen3',
  'Juggler': 'juggler-gen3', 'Cool Trainer': 'acetrainer-gen3', 'Rocker': 'rocker-gen3', 'Burglar': 'burglar-gen3',
  'Scientist': 'scientist-gen3', 'Ace Trainer': 'acetrainer-gen3', 'Ace Trainer F': 'acetrainerf-gen3', 'Oak': 'oak-gen3',
  'Brock': 'brock-gen3', 'Misty': 'misty-gen3', 'Lt. Surge': 'ltsurge-gen3', 'Erika': 'erika-gen3', 'Koga': 'koga-gen3',
  'Sabrina': 'sabrina-gen3', 'Blaine': 'blaine-gen3', 'Giovanni': 'giovanni-gen3', 'Lorelei': 'lorelei-gen3',
  'Bruno': 'bruno-gen3', 'Agatha': 'agatha-gen3', 'Lance': 'lance-gen3', 'Blue': 'blue-gen3',
  'Falkner': 'falkner', 'Bugsy': 'bugsy', 'Whitney': 'whitney', 'Morty': 'morty', 'Chuck': 'chuck', 'Jasmine': 'jasmine', 'Pryce': 'pryce',
  'Clair': 'clair', 'Will': 'will', 'Johto Koga': 'koga', 'Johto Bruno': 'bruno', 'Karen': 'karen', 'Johto Lance': 'lance', 'Red': 'red',
  'Roxanne': 'roxanne-gen3', 'Brawly': 'brawly-gen3', 'Wattson': 'wattson-gen3', 'Flannery': 'flannery-gen3', 'Norman': 'norman-gen3',
  'Winona': 'winona-gen3', 'Tate & Liza': 'tateandliza-gen3', 'Juan': 'juan-gen3', 'Sidney': 'sidney-gen3', 'Phoebe': 'phoebe-gen3', 'Glacia': 'glacia-gen3',
  'Drake': 'drake-gen3', 'Wallace': 'wallace-gen3', 'Steven': 'steven-gen3', 'Magma Leader': 'maxie-gen3', 'Aqua Leader': 'archie-gen3',
  'Roark': 'roark', 'Gardenia': 'gardenia', 'Fantina': 'fantina', 'Maylene': 'maylene', 'Crasher Wake': 'crasherwake', 'Byron': 'byron', 'Candice': 'candice',
  'Volkner': 'volkner', 'Aaron': 'aaron', 'Bertha': 'bertha', 'Flint': 'flint', 'Lucian': 'lucian', 'Cynthia': 'cynthia-gen4', 'Cyrus': 'cyrus',
  'Cheryl': 'cheryl', 'Mira': 'mira', 'Riley': 'riley', 'Marley': 'marley', 'Buck': 'buck', 'Gentleman': 'gentleman-gen4',
  'Cheren': 'cheren-gen5bw2', 'Roxie': 'roxie', 'Burgh': 'burgh', 'Elesa': 'elesa-gen5bw2', 'Clay': 'clay', 'Skyla': 'skyla', 'Drayden': 'drayden', 'Marlon': 'marlon',
  'Shauntal': 'shauntal', 'Grimsley': 'grimsley', 'Caitlin': 'caitlin', 'Marshal': 'marshal', 'Iris': 'iris-gen5bw2', 'Hugh': 'hugh', 'Bianca': 'bianca', 'Colress': 'colress',
  'Brycen': 'brycen', 'Cilan': 'cilan', 'Chili': 'chili', 'Cress': 'cress', 'N': 'n', 'Ghetsis': 'ghetsis',
};
function trainerSpriteUrl(key) {
  const f = TRAINER_SPRITES[key];
  return f ? `img/trainers/${f}.png` : null;
}
