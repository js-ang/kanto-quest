// Battle gimmicks: Mega Evolution, Z-Moves, Dynamax (Max Moves) and Terastallization.
// Numbers follow the official games. Only one gimmick can be used per battle, once.

// ---------- Mega Evolution ----------
// stone item id → the Mega form it unlocks. `form` is the PokeAPI form id used for its sprite; weight in kg.
const MEGA_FORMS = {
  venusaurite:   { species: 3, name: 'Mega Venusaur', types: ['Grass', 'Poison'], base: [80, 100, 123, 122, 120, 80], form: 10033, weight: 155.5 },
  charizarditex: { species: 6, name: 'Mega Charizard X', types: ['Fire', 'Dragon'], base: [78, 130, 111, 130, 85, 100], form: 10034, weight: 110.5 },
  charizarditey: { species: 6, name: 'Mega Charizard Y', types: ['Fire', 'Flying'], base: [78, 104, 78, 159, 115, 100], form: 10035, weight: 100.5 },
  blastoisinite: { species: 9, name: 'Mega Blastoise', types: ['Water'], base: [79, 103, 120, 135, 115, 78], form: 10036, weight: 101.1 },
  beedrillite:   { species: 15, name: 'Mega Beedrill', types: ['Bug', 'Poison'], base: [65, 150, 40, 15, 80, 145], form: 10090, weight: 40.5 },
  pidgeotite:    { species: 18, name: 'Mega Pidgeot', types: ['Normal', 'Flying'], base: [83, 80, 80, 135, 80, 121], form: 10073, weight: 50.5 },
  alakazite:     { species: 65, name: 'Mega Alakazam', types: ['Psychic'], base: [55, 50, 65, 175, 105, 150], form: 10037, weight: 48 },
  slowbronite:   { species: 80, name: 'Mega Slowbro', types: ['Water', 'Psychic'], base: [95, 75, 180, 130, 80, 30], form: 10071, weight: 120 },
  gengarite:     { species: 94, name: 'Mega Gengar', types: ['Ghost', 'Poison'], base: [60, 65, 80, 170, 95, 130], form: 10038, weight: 40.5 },
  kangaskhanite: { species: 115, name: 'Mega Kangaskhan', types: ['Normal'], base: [105, 125, 100, 60, 100, 100], form: 10039, weight: 100 },
  pinsirite:     { species: 127, name: 'Mega Pinsir', types: ['Bug', 'Flying'], base: [65, 155, 120, 65, 90, 105], form: 10040, weight: 59 },
  gyaradosite:   { species: 130, name: 'Mega Gyarados', types: ['Water', 'Dark'], base: [95, 155, 109, 70, 130, 81], form: 10041, weight: 305 },
  aerodactylite: { species: 142, name: 'Mega Aerodactyl', types: ['Rock', 'Flying'], base: [80, 135, 85, 70, 95, 150], form: 10042, weight: 79 },
  mewtwonitex:   { species: 150, name: 'Mega Mewtwo X', types: ['Psychic', 'Fighting'], base: [106, 190, 100, 154, 100, 130], form: 10043, weight: 127 },
  mewtwonitey:   { species: 150, name: 'Mega Mewtwo Y', types: ['Psychic'], base: [106, 150, 70, 194, 120, 140], form: 10044, weight: 33 },
  // Added in Legends: Z-A and its Mega Dimension DLC (stats and forms from PokeAPI).
  raichunitex:   { species: 26, name: 'Mega Raichu X', types: ['Electric'], base: [60, 135, 95, 90, 95, 110], form: 10304, weight: 38 },
  raichunitey:   { species: 26, name: 'Mega Raichu Y', types: ['Electric'], base: [60, 100, 55, 160, 80, 130], form: 10305, weight: 26 },
  clefablite:    { species: 36, name: 'Mega Clefable', types: ['Fairy', 'Flying'], base: [95, 80, 93, 135, 110, 70], form: 10278, weight: 42.3 },
  victreebelite: { species: 71, name: 'Mega Victreebel', types: ['Grass', 'Poison'], base: [80, 125, 85, 135, 95, 70], form: 10279, weight: 125.5 },
  starminite:    { species: 121, name: 'Mega Starmie', types: ['Water', 'Psychic'], base: [60, 100, 105, 130, 105, 120], form: 10280, weight: 80 },
  dragoninite:   { species: 149, name: 'Mega Dragonite', types: ['Dragon', 'Flying'], base: [91, 124, 115, 145, 125, 100], form: 10281, weight: 290 },
  // Johto
  meganiumite:   { species: 154, name: 'Mega Meganium', types: ['Grass', 'Fairy'], base: [80, 92, 115, 143, 115, 80], form: 10282, weight: 201 },
  feraligite:    { species: 160, name: 'Mega Feraligatr', types: ['Water', 'Dragon'], base: [85, 160, 125, 89, 93, 78], form: 10283, weight: 108.8 },
  ampharosite:   { species: 181, name: 'Mega Ampharos', types: ['Electric', 'Dragon'], base: [90, 95, 105, 165, 110, 45], form: 10045, weight: 61.5 },
  steelixite:    { species: 208, name: 'Mega Steelix', types: ['Steel', 'Ground'], base: [75, 125, 230, 55, 95, 30], form: 10072, weight: 740 },
  scizorite:     { species: 212, name: 'Mega Scizor', types: ['Bug', 'Steel'], base: [70, 150, 140, 65, 100, 75], form: 10046, weight: 125 },
  heracronite:   { species: 214, name: 'Mega Heracross', types: ['Bug', 'Fighting'], base: [80, 185, 115, 40, 105, 75], form: 10047, weight: 62.5 },
  skarmorite:    { species: 227, name: 'Mega Skarmory', types: ['Steel', 'Flying'], base: [65, 140, 110, 40, 100, 110], form: 10284, weight: 40.4 },
  houndoominite: { species: 229, name: 'Mega Houndoom', types: ['Dark', 'Fire'], base: [75, 90, 90, 140, 90, 115], form: 10048, weight: 49.5 },
  tyranitarite:  { species: 248, name: 'Mega Tyranitar', types: ['Rock', 'Dark'], base: [100, 164, 150, 95, 120, 71], form: 10049, weight: 255 },
  // Hoenn. primal: Primal Reversion, by itself when it comes out with its orb. move: no stone; it has to know this move (Rayquaza).
  sceptilite:    { species: 254, name: 'Mega Sceptile', types: ['Grass', 'Dragon'], base: [70, 110, 75, 145, 85, 145], form: 10065, weight: 55.2 },
  blazikenite:   { species: 257, name: 'Mega Blaziken', types: ['Fire', 'Fighting'], base: [80, 160, 80, 130, 80, 100], form: 10050, weight: 52 },
  swampertite:   { species: 260, name: 'Mega Swampert', types: ['Water', 'Ground'], base: [100, 150, 110, 95, 110, 70], form: 10064, weight: 102 },
  gardevoirite:  { species: 282, name: 'Mega Gardevoir', types: ['Psychic', 'Fairy'], base: [68, 85, 65, 165, 135, 100], form: 10051, weight: 48.4 },
  sablenite:     { species: 302, name: 'Mega Sableye', types: ['Dark', 'Ghost'], base: [50, 85, 125, 85, 115, 20], form: 10066, weight: 161 },
  mawilite:      { species: 303, name: 'Mega Mawile', types: ['Steel', 'Fairy'], base: [50, 105, 125, 55, 95, 50], form: 10052, weight: 23.5 },
  aggronite:     { species: 306, name: 'Mega Aggron', types: ['Steel'], base: [70, 140, 230, 60, 80, 50], form: 10053, weight: 395 },
  medichamite:   { species: 308, name: 'Mega Medicham', types: ['Fighting', 'Psychic'], base: [60, 100, 85, 80, 85, 100], form: 10054, weight: 31.5 },
  manectite:     { species: 310, name: 'Mega Manectric', types: ['Electric'], base: [70, 75, 80, 135, 80, 135], form: 10055, weight: 44 },
  sharpedonite:  { species: 319, name: 'Mega Sharpedo', types: ['Water', 'Dark'], base: [70, 140, 70, 110, 65, 105], form: 10070, weight: 130.3 },
  cameruptite:   { species: 323, name: 'Mega Camerupt', types: ['Fire', 'Ground'], base: [70, 120, 100, 145, 105, 20], form: 10087, weight: 320.5 },
  altarianite:   { species: 334, name: 'Mega Altaria', types: ['Dragon', 'Fairy'], base: [75, 110, 110, 110, 105, 80], form: 10067, weight: 20.6 },
  banettite:     { species: 354, name: 'Mega Banette', types: ['Ghost'], base: [64, 165, 75, 93, 83, 75], form: 10056, weight: 13 },
  chimechite:    { species: 358, name: 'Mega Chimecho', types: ['Psychic', 'Steel'], base: [75, 50, 110, 135, 120, 65], form: 10306, weight: 8 },
  absolite:      { species: 359, name: 'Mega Absol', types: ['Dark'], base: [65, 150, 60, 115, 60, 115], form: 10057, weight: 49 },
  absolitez:     { species: 359, name: 'Mega Absol Z', types: ['Dark', 'Ghost'], base: [65, 154, 60, 75, 60, 151], form: 10307, weight: 49 },
  glalitite:     { species: 362, name: 'Mega Glalie', types: ['Ice'], base: [80, 120, 80, 120, 80, 100], form: 10074, weight: 350.2 },
  salamencite:   { species: 373, name: 'Mega Salamence', types: ['Dragon', 'Flying'], base: [95, 145, 130, 120, 90, 120], form: 10089, weight: 112.6 },
  metagrossite:  { species: 376, name: 'Mega Metagross', types: ['Steel', 'Psychic'], base: [80, 145, 150, 105, 110, 110], form: 10076, weight: 942.9 },
  latiasite:     { species: 380, name: 'Mega Latias', types: ['Dragon', 'Psychic'], base: [80, 100, 120, 140, 150, 110], form: 10062, weight: 52 },
  latiosite:     { species: 381, name: 'Mega Latios', types: ['Dragon', 'Psychic'], base: [80, 130, 100, 160, 120, 110], form: 10063, weight: 70 },
  blueorb:       { species: 382, name: 'Primal Kyogre', types: ['Water'], base: [100, 150, 90, 180, 160, 90], form: 10077, weight: 430, primal: true },
  redorb:        { species: 383, name: 'Primal Groudon', types: ['Ground', 'Fire'], base: [100, 180, 160, 150, 90, 90], form: 10078, weight: 999.7, primal: true },
  dragonascent:  { species: 384, name: 'Mega Rayquaza', types: ['Dragon', 'Flying'], base: [105, 180, 100, 180, 100, 115], form: 10079, weight: 392, move: true },
  // Sinnoh
  staraptite:    { species: 398, name: 'Mega Staraptor', types: ['Fighting', 'Flying'], base: [85, 140, 100, 60, 90, 110], form: 10308, weight: 50 },
  lopunnite:     { species: 428, name: 'Mega Lopunny', types: ['Normal', 'Fighting'], base: [65, 136, 94, 54, 96, 135], form: 10088, weight: 28.3 },
  garchompite:   { species: 445, name: 'Mega Garchomp', types: ['Dragon', 'Ground'], base: [108, 170, 115, 120, 95, 92], form: 10058, weight: 95 },
  garchompitez:  { species: 445, name: 'Mega Garchomp Z', types: ['Dragon'], base: [108, 130, 85, 141, 85, 151], form: 10309, weight: 99 },
  lucarionite:   { species: 448, name: 'Mega Lucario', types: ['Fighting', 'Steel'], base: [70, 145, 88, 140, 70, 112], form: 10059, weight: 57.5 },
  lucarionitez:  { species: 448, name: 'Mega Lucario Z', types: ['Fighting', 'Steel'], base: [70, 100, 70, 164, 70, 151], form: 10310, weight: 49.4 },
  abomasite:     { species: 460, name: 'Mega Abomasnow', types: ['Grass', 'Ice'], base: [90, 132, 105, 132, 105, 30], form: 10060, weight: 185 },
  galladite:     { species: 475, name: 'Mega Gallade', types: ['Psychic', 'Fighting'], base: [68, 165, 95, 65, 115, 110], form: 10068, weight: 56.4 },
  froslassite:   { species: 478, name: 'Mega Froslass', types: ['Ice', 'Ghost'], base: [70, 80, 70, 140, 100, 120], form: 10285, weight: 29.6 },
  heatranite:    { species: 485, name: 'Mega Heatran', types: ['Fire', 'Steel'], base: [91, 120, 106, 175, 141, 67], form: 10311, weight: 570 },
  darkranite:    { species: 491, name: 'Mega Darkrai', types: ['Dark'], base: [70, 120, 130, 165, 130, 85], form: 10312, weight: 240 },
  // Unova
  emboarite:     { species: 500, name: 'Mega Emboar', types: ['Fire', 'Fighting'], base: [110, 148, 75, 110, 110, 75], form: 10286, weight: 180.3 },
  excadrite:     { species: 530, name: 'Mega Excadrill', types: ['Ground', 'Steel'], base: [110, 165, 100, 65, 65, 103], form: 10287, weight: 60 },
  audinite:      { species: 531, name: 'Mega Audino', types: ['Normal', 'Fairy'], base: [103, 60, 126, 80, 126, 50], form: 10069, weight: 32 },
  scolipite:     { species: 545, name: 'Mega Scolipede', types: ['Bug', 'Poison'], base: [60, 140, 149, 75, 99, 62], form: 10288, weight: 230.5 },
  scraftinite:   { species: 560, name: 'Mega Scrafty', types: ['Dark', 'Fighting'], base: [65, 130, 135, 55, 135, 68], form: 10289, weight: 31 },
  eelektrossite: { species: 604, name: 'Mega Eelektross', types: ['Electric'], base: [85, 145, 80, 135, 90, 80], form: 10290, weight: 180 },
  chandelurite:  { species: 609, name: 'Mega Chandelure', types: ['Ghost', 'Fire'], base: [60, 75, 110, 175, 110, 90], form: 10291, weight: 69.6 },
  golurkite:     { species: 623, name: 'Mega Golurk', types: ['Ground', 'Ghost'], base: [89, 159, 105, 70, 105, 55], form: 10313, weight: 330 },
};
// What a Pokémon Mega Evolves with (a key of MEGA_FORMS), or null. A Z-Crystal keeps Rayquaza from it.
const megaKey = (mon) => {
  const f = MEGA_FORMS[mon.item];
  if (f && f.species === mon.id && !f.primal) return mon.item;
  const move = mon.moves.find((m) => MEGA_FORMS[m.id] && MEGA_FORMS[m.id].species === mon.id);
  return move && !(mon.item && ITEMS[mon.item].kind === 'zcrystal') ? move.id : null;
};
// The orb that gives it its Primal form, or null.
const primalKey = (mon) => { const f = MEGA_FORMS[mon.item]; return f && f.primal && f.species === mon.id ? mon.item : null; };
for (const m of Object.values(MEGA_FORMS)) {
  const [hp, atk, def, spa, spd, spe] = m.base;
  m.base = { hp, atk, def, spa, spd, spe };
}
// The stone(s) the second gym gives for each starter: those of its final form. Typhlosion has no Mega form, so Cyndaquil gets Ampharos's.
// None of Sinnoh's starters has one: they get those of Lopunny, Gardevoir and Staraptor. Of Unova's only Tepig has one: the others get those of Excadrill and Scolipede.
const STARTER_STONES = { 1: ['venusaurite'], 4: ['charizarditex', 'charizarditey'], 7: ['blastoisinite'], 152: ['meganiumite'], 155: ['ampharosite'], 158: ['feraligite'], 252: ['sceptilite'], 255: ['blazikenite'], 258: ['swampertite'],
  387: ['lopunnite'], 390: ['gardevoirite'], 393: ['staraptite'],
  495: ['excadrite'], 498: ['emboarite'], 501: ['scolipite'] };

// ---------- Z-Moves ----------
const Z_MOVE_NAMES = {
  Normal: 'Breakneck Blitz', Fighting: 'All-Out Pummeling', Flying: 'Supersonic Skystrike', Poison: 'Acid Downpour',
  Ground: 'Tectonic Rage', Rock: 'Continental Crush', Bug: 'Savage Spin-Out', Ghost: 'Never-Ending Nightmare',
  Steel: 'Corkscrew Crash', Fire: 'Inferno Overdrive', Water: 'Hydro Vortex', Grass: 'Bloom Doom',
  Electric: 'Gigavolt Havoc', Psychic: 'Shattered Psyche', Ice: 'Subzero Slammer', Dragon: 'Devastating Drake',
  Dark: 'Black Hole Eclipse', Fairy: 'Twinkle Tackle',
};
// Type Z-Crystal item id for each type: Normalium Z, Firium Z, …
const Z_CRYSTAL_OF_TYPE = {
  Normal: 'normaliumz', Fire: 'firiumz', Water: 'wateriumz', Electric: 'electriumz', Grass: 'grassiumz',
  Ice: 'iciumz', Fighting: 'fightiniumz', Poison: 'poisoniumz', Ground: 'groundiumz', Flying: 'flyiniumz',
  Psychic: 'psychiumz', Bug: 'buginiumz', Rock: 'rockiumz', Ghost: 'ghostiumz', Dragon: 'dragoniumz',
  Dark: 'darkiniumz', Steel: 'steeliumz', Fairy: 'fairiumz',
};
// Pokémon-exclusive Z-Crystals: the species, the move it upgrades, and the Z-Move it becomes.
const Z_EXCLUSIVE = {
  pikaniumz: { species: 25, from: 'volttackle', move: { name: 'Catastropika', type: 'Electric', cat: 'P', pow: 210 } },
  snorliumz: { species: 143, from: 'gigaimpact', move: { name: 'Pulverizing Pancake', type: 'Normal', cat: 'P', pow: 210 } },
  eeviumz:   { species: 133, from: 'lastresort', move: { name: 'Extreme Evoboost', type: 'Normal', cat: 'X', pow: 0, stat: { atk: 2, def: 2, spa: 2, spd: 2, spe: 2 } } },
  mewniumz:  { species: 151, from: 'psychic', move: { name: 'Genesis Supernova', type: 'Psychic', cat: 'S', pow: 185, terrain: 'psychic' } },
};
// Base power → Z-Move power.
function zPower(move) {
  if (move.zpow) return move.zpow;
  if (move.fixed) return 100;
  if (move.id === 'megadrain') return 120;
  const p = move.pow;
  if (p <= 55) return 100; if (p <= 65) return 120; if (p <= 75) return 140; if (p <= 85) return 160;
  if (p <= 95) return 175; if (p <= 100) return 180; if (p <= 110) return 185; if (p <= 125) return 190;
  if (p <= 130) return 195; return 200;
}
// Extra effect a status move gets when used as a Z-Move (official Z-Power effects).
// stat: user's stat boosts; heal: restore all HP; reset: clear the user's lowered stats; crit2: +2 critical-hit stages;
// healNext: fully heals the Pokémon that switches in next; curse: heals a Ghost-type user, else +1 Attack; redirect: no effect in singles.
const Z_STATUS_EFFECTS = {
  acidarmor: { reset: true }, acupressure: { crit2: true }, afteryou: { stat: { spe: 1 } }, agility: { reset: true },
  allyswitch: { stat: { spe: 2 } }, amnesia: { reset: true }, aquaring: { stat: { def: 1 } }, babydolleyes: { stat: { def: 1 } },
  batonpass: { reset: true }, bellydrum: { heal: true }, block: { stat: { def: 1 } }, bulkup: { stat: { atk: 1 } },
  calmmind: { reset: true }, charge: { stat: { spd: 1 } }, charm: { stat: { def: 1 } }, coil: { reset: true },
  confuseray: { stat: { spa: 1 } }, conversion: { stat: { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 } }, conversion2: { heal: true },
  copycat: { stat: { acc: 1 } }, cosmicpower: { stat: { spd: 1 } }, curse: { curse: true }, defensecurl: { stat: { acc: 1 } },
  destinybond: { redirect: true }, detect: { stat: { eva: 1 } }, disable: { reset: true }, doubleteam: { reset: true },
  dragondance: { reset: true }, eerieimpulse: { stat: { spd: 1 } }, electricterrain: { stat: { spe: 1 } },
  encore: { stat: { spe: 1 } }, endure: { reset: true }, faketears: { stat: { spa: 1 } }, featherdance: { stat: { def: 1 } },
  flatter: { stat: { spd: 1 } }, focusenergy: { stat: { acc: 1 } }, followme: { reset: true }, gastroacid: { stat: { spe: 1 } },
  glare: { stat: { spd: 1 } }, grassyterrain: { stat: { def: 1 } }, gravity: { stat: { spa: 1 } }, growl: { stat: { def: 1 } },
  growth: { stat: { spa: 1 } }, guardswap: { stat: { spe: 1 } }, harden: { stat: { def: 1 } }, haze: { heal: true },
  healpulse: { reset: true }, helpinghand: { reset: true }, howl: { stat: { atk: 1 } }, hypnosis: { stat: { spe: 1 } },
  imprison: { stat: { spd: 2 } }, ingrain: { stat: { spd: 1 } }, irondefense: { reset: true }, kinesis: { stat: { eva: 1 } },
  leechseed: { reset: true }, leer: { stat: { atk: 1 } }, lightscreen: { stat: { spd: 1 } }, lockon: { stat: { spe: 1 } },
  lovelykiss: { stat: { spe: 1 } }, magneticflux: { stat: { spd: 1 } }, magnetrise: { stat: { eva: 1 } },
  meanlook: { stat: { spd: 1 } }, memento: { healNext: true }, metalsound: { stat: { spa: 1 } }, mimic: { stat: { acc: 1 } },
  minimize: { reset: true }, mirrormove: { stat: { atk: 2 } }, mist: { heal: true }, mistyterrain: { stat: { spd: 1 } },
  moonlight: { reset: true }, nastyplot: { reset: true }, painsplit: { stat: { def: 1 } }, perishsong: { reset: true },
  playnice: { stat: { def: 1 } }, poisongas: { stat: { def: 1 } }, poisonpowder: { stat: { def: 1 } },
  powerswap: { stat: { spe: 1 } }, protect: { reset: true }, psychicterrain: { stat: { spa: 1 } }, psychup: { heal: true },
  quickguard: { stat: { def: 1 } }, quiverdance: { reset: true }, ragepowder: { reset: true }, raindance: { stat: { spe: 1 } },
  recover: { reset: true }, recycle: { stat: { spe: 2 } }, reflect: { stat: { def: 1 } }, reflecttype: { stat: { spa: 1 } },
  rest: { reset: true }, roar: { stat: { def: 1 } }, rockpolish: { reset: true }, roleplay: { stat: { spe: 1 } },
  roost: { reset: true }, safeguard: { stat: { spe: 1 } }, sandattack: { stat: { eva: 1 } }, sandstorm: { stat: { spe: 1 } },
  scaryface: { stat: { spe: 1 } }, screech: { stat: { atk: 1 } }, shellsmash: { reset: true }, sing: { stat: { spe: 1 } },
  skillswap: { stat: { spe: 1 } }, slackoff: { reset: true }, sleeppowder: { stat: { spe: 1 } }, sleeptalk: { crit2: true },
  smokescreen: { stat: { eva: 1 } }, soak: { stat: { spa: 1 } }, softboiled: { reset: true }, spikes: { stat: { def: 1 } },
  spite: { heal: true }, splash: { stat: { atk: 3 } }, spore: { reset: true }, stealthrock: { stat: { def: 1 } },
  stockpile: { heal: true }, stringshot: { stat: { spe: 1 } }, stunspore: { stat: { spd: 1 } }, substitute: { reset: true },
  sunnyday: { stat: { spe: 1 } }, supersonic: { stat: { spe: 1 } }, swagger: { reset: true }, swallow: { reset: true },
  sweetkiss: { stat: { spa: 1 } }, sweetscent: { stat: { acc: 1 } }, switcheroo: { stat: { spe: 2 } },
  swordsdance: { reset: true }, synthesis: { reset: true }, tailwhip: { stat: { atk: 1 } }, tailwind: { crit2: true },
  taunt: { stat: { atk: 1 } }, teeterdance: { stat: { spa: 1 } }, teleport: { heal: true }, thunderwave: { stat: { spd: 1 } },
  tickle: { stat: { def: 1 } }, toxic: { stat: { def: 1 } }, toxicspikes: { stat: { def: 1 } }, transform: { heal: true },
  trick: { stat: { spe: 2 } }, trickroom: { stat: { acc: 1 } }, whirlwind: { stat: { spd: 1 } }, wideguard: { stat: { def: 1 } },
  willowisp: { stat: { atk: 1 } }, withdraw: { stat: { def: 1 } }, wonderroom: { stat: { spd: 1 } }, workup: { stat: { atk: 1 } },
  worryseed: { stat: { spe: 1 } }, yawn: { stat: { spe: 1 } },
  // Johto
  attract: { reset: true }, autotomize: { reset: true }, chillyreception: { reset: true }, cottonguard: { reset: true }, cottonspore: { reset: true },
  defog: { stat: { acc: 1 } }, guardsplit: { stat: { spe: 1 } }, healbell: { heal: true }, honeclaws: { stat: { atk: 1 } }, milkdrink: { reset: true },
  morningsun: { reset: true }, powersplit: { stat: { spe: 1 } }, powertrick: { stat: { atk: 1 } }, psychoshift: { stat: { spa: 2 } }, quash: { stat: { spe: 1 } },
  sketch: { stat: { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 } }, stickyweb: { stat: { spe: 1 } }, tearfullook: { stat: { def: 1 } }, torment: { stat: { def: 1 } },
  toxicthread: { stat: { spe: 1 } }, wish: { stat: { spd: 1 } },
  // Hoenn
  aromatherapy: { heal: true }, entrainment: { stat: { spd: 1 } }, grudge: { redirect: true }, hail: { stat: { spe: 1 } }, magicroom: { stat: { spd: 1 } },
  mindreader: { stat: { spa: 1 } }, nobleroar: { stat: { def: 1 } }, shedtail: { reset: true }, simplebeam: { stat: { spa: 1 } }, spikyshield: { stat: { def: 1 } },
  tailglow: { reset: true },
  // Sinnoh
  aromaticmist: { stat: { spd: 2 } }, auroraveil: { stat: { spe: 1 } }, confide: { stat: { spd: 1 } }, darkvoid: { reset: true }, defendorder: { stat: { def: 1 } },
  flowershield: { stat: { def: 1 } }, heartswap: { crit2: true }, magiccoat: { stat: { spd: 2 } }, partingshot: { healNext: true }, strengthsap: { stat: { def: 1 } },
  venomdrench: { stat: { def: 1 } },
  // Unova
  craftyshield: { stat: { spd: 1 } }, gearup: { stat: { spa: 1 } }, rototiller: { stat: { atk: 1 } }, shiftgear: { reset: true }, watersport: { stat: { spd: 1 } },
};

// ---------- Dynamax / Max Moves ----------
// Max Move for each type, and its extra effect.
//   foe/self: stat stage changes   weather: 'sun'|'rain'|'sand'|'hail'   terrain: 'electric'|'grassy'|'psychic'|'misty'
const MAX_MOVES = {
  Normal:   { name: 'Max Strike', foe: { spe: -1 } },
  Fighting: { name: 'Max Knuckle', self: { atk: 1 } },
  Flying:   { name: 'Max Airstream', self: { spe: 1 } },
  Poison:   { name: 'Max Ooze', self: { spa: 1 } },
  Ground:   { name: 'Max Quake', self: { spd: 1 } },
  Rock:     { name: 'Max Rockfall', weather: 'sand' },
  Bug:      { name: 'Max Flutterby', foe: { spa: -1 } },
  Ghost:    { name: 'Max Phantasm', foe: { def: -1 } },
  Steel:    { name: 'Max Steelspike', self: { def: 1 } },
  Fire:     { name: 'Max Flare', weather: 'sun' },
  Water:    { name: 'Max Geyser', weather: 'rain' },
  Grass:    { name: 'Max Overgrowth', terrain: 'grassy' },
  Electric: { name: 'Max Lightning', terrain: 'electric' },
  Psychic:  { name: 'Max Mindstorm', terrain: 'psychic' },
  Ice:      { name: 'Max Hailstorm', weather: 'hail' },
  Dragon:   { name: 'Max Wyrmwind', foe: { atk: -1 } },
  Dark:     { name: 'Max Darkness', foe: { spd: -1 } },
  Fairy:    { name: 'Max Starfall', terrain: 'misty' },
};
// Base power → Max Move power (Fighting and Poison moves use the lower table).
function maxPower(move) {
  if (move.maxpow) return move.maxpow;
  if (move.fixed) return 100;
  const low = move.type === 'Fighting' || move.type === 'Poison';
  const p = move.pow;
  const t = p <= 40 ? 0 : p <= 50 ? 1 : p <= 60 ? 2 : p <= 70 ? 3 : p <= 100 ? 4 : p <= 140 ? 5 : 6;
  return (low ? [70, 75, 80, 85, 90, 95, 100] : [90, 100, 110, 120, 130, 140, 150])[t];
}
const DYNAMAX_TURNS = 3;

// ---------- Gigantamax ----------
// The species with a Gigantamax form. One that has had Max Soup (mon.gmax) takes this form when it
// Dynamaxes, and its Max Move of the form's type becomes its G-Max Move, with an effect of its own.
//   form: PokeAPI form id (for the sprite)
//   lash: hurts a foe of any other type for four turns   status: one of these at random   confuse   trap: can't switch out
//   coins: money after the battle   crit: raises the critical-hit ratio   veil: Aurora Veil   attract
//   berry: 50% to get an eaten Berry back   foe: stat stage changes
const GMAX_FORMS = {
  3:   { form: 10195, type: 'Grass', move: { name: 'G-Max Vine Lash', lash: 'Grass' } },
  6:   { form: 10196, type: 'Fire', move: { name: 'G-Max Wildfire', lash: 'Fire' } },
  9:   { form: 10197, type: 'Water', move: { name: 'G-Max Cannonade', lash: 'Water' } },
  12:  { form: 10198, type: 'Bug', move: { name: 'G-Max Befuddle', status: ['psn', 'par', 'slp'] } },
  25:  { form: 10199, type: 'Electric', move: { name: 'G-Max Volt Crash', status: ['par'] } },
  52:  { form: 10200, type: 'Normal', move: { name: 'G-Max Gold Rush', confuse: true, coins: true } },
  68:  { form: 10201, type: 'Fighting', move: { name: 'G-Max Chi Strike', crit: true } },
  94:  { form: 10202, type: 'Ghost', move: { name: 'G-Max Terror', trap: true } },
  99:  { form: 10203, type: 'Water', move: { name: 'G-Max Foam Burst', foe: { spe: -2 } } },
  131: { form: 10204, type: 'Ice', move: { name: 'G-Max Resonance', veil: true } },
  133: { form: 10205, type: 'Normal', move: { name: 'G-Max Cuddle', attract: true } },
  143: { form: 10206, type: 'Normal', move: { name: 'G-Max Replenish', berry: true } },
  569: { form: 10207, type: 'Poison', move: { name: 'G-Max Malodor', status: ['psn'] } },
};
const GMAX_LASH_TURNS = 4;
// The Gigantamax form a Pokémon takes when it Dynamaxes, or null.
const gmaxOf = (mon) => (mon.gmax && GMAX_FORMS[mon.id]) || null;

// ---------- Weather and terrain ----------
const WEATHER = {
  sun:  { name: 'Harsh sunlight', start: 'The sunlight turned harsh!', end: 'The harsh sunlight faded.' },
  rain: { name: 'Rain', start: 'It started to rain!', end: 'The rain stopped.' },
  sand: { name: 'Sandstorm', start: 'A sandstorm kicked up!', end: 'The sandstorm subsided.', tick: 'The sandstorm is raging.' },
  hail: { name: 'Hail', start: 'It started to hail!', end: 'The hail stopped.', tick: 'The hail is crashing down.' },
  snow: { name: 'Snow', start: 'It started to snow!', end: 'The snow stopped.' }, // no damage; Ice types get 1.5x Defense
  // The primal weathers, by the ability that keeps them up. stays: another weather was tried; stops: an attack that doesn't work in it.
  desolateland: { name: 'Extremely harsh sunlight', start: 'The sunlight turned extremely harsh!', end: 'The extremely harsh sunlight faded.', stays: 'The extremely harsh sunlight was not lessened at all!', stops: 'The Water-type attack evaporated in the extremely harsh sunlight!' },
  primordialsea: { name: 'Heavy rain', start: 'A heavy rain began to fall!', end: 'The heavy rain has lifted!', stays: 'There is no relief from this heavy rain!', stops: 'The Fire-type attack fizzled out in the heavy rain!' },
  deltastream: { name: 'Strong winds', start: 'Mysterious strong winds are protecting Flying-type Pokémon!', end: 'The mysterious strong winds have dissipated!', stays: 'The mysterious strong winds blow on regardless!' },
};
const TERRAIN = {
  electric: { name: 'Electric Terrain', type: 'Electric', start: 'An electric current ran across the battlefield!', end: 'The electricity disappeared from the battlefield.' },
  grassy:   { name: 'Grassy Terrain', type: 'Grass', start: 'Grass grew to cover the battlefield!', end: 'The grass disappeared from the battlefield.' },
  psychic:  { name: 'Psychic Terrain', type: 'Psychic', start: 'The battlefield got weird!', end: 'The weirdness disappeared from the battlefield!' },
  misty:    { name: 'Misty Terrain', type: 'Fairy', start: 'Mist swirled around the battlefield!', end: 'The mist disappeared from the battlefield.' },
};
const FIELD_TURNS = 5;

// ---------- Key items ----------
const GIMMICK_KEY = { mega: 'megabracelet', z: 'zring', dmax: 'dynamaxband', tera: 'teraorb' };
const GIMMICK_NAME = { mega: 'Mega Evolution', z: 'Z-Move', dmax: 'Dynamax', tera: 'Terastallize' };

// Default Tera type: the Pokémon's first type, until a Tera Shard changes it.
function teraTypeOf(mon) { return mon.teraType || POKEMON[mon.id].types[0]; }
