// Battle gimmicks: Mega Evolution, Z-Moves, Dynamax (Max Moves) and Terastallization.
// Numbers follow the official games. Only one gimmick can be used per battle, once.

// ---------- Mega Evolution ----------
// stone item id → the Mega form it unlocks. `form` is the PokeAPI form id used for its sprite.
const MEGA_FORMS = {
  venusaurite:   { species: 3, name: 'Mega Venusaur', types: ['Grass', 'Poison'], base: [80, 100, 123, 122, 120, 80], form: 10033 },
  charizarditex: { species: 6, name: 'Mega Charizard X', types: ['Fire', 'Dragon'], base: [78, 130, 111, 130, 85, 100], form: 10034 },
  charizarditey: { species: 6, name: 'Mega Charizard Y', types: ['Fire', 'Flying'], base: [78, 104, 78, 159, 115, 100], form: 10035 },
  blastoisinite: { species: 9, name: 'Mega Blastoise', types: ['Water'], base: [79, 103, 120, 135, 115, 78], form: 10036 },
  beedrillite:   { species: 15, name: 'Mega Beedrill', types: ['Bug', 'Poison'], base: [65, 150, 40, 15, 80, 145], form: 10090 },
  pidgeotite:    { species: 18, name: 'Mega Pidgeot', types: ['Normal', 'Flying'], base: [83, 80, 80, 135, 80, 121], form: 10073 },
  alakazite:     { species: 65, name: 'Mega Alakazam', types: ['Psychic'], base: [55, 50, 65, 175, 105, 150], form: 10037 },
  slowbronite:   { species: 80, name: 'Mega Slowbro', types: ['Water', 'Psychic'], base: [95, 75, 180, 130, 80, 30], form: 10071 },
  gengarite:     { species: 94, name: 'Mega Gengar', types: ['Ghost', 'Poison'], base: [60, 65, 80, 170, 95, 130], form: 10038 },
  kangaskhanite: { species: 115, name: 'Mega Kangaskhan', types: ['Normal'], base: [105, 125, 100, 60, 100, 100], form: 10039 },
  pinsirite:     { species: 127, name: 'Mega Pinsir', types: ['Bug', 'Flying'], base: [65, 155, 120, 65, 90, 105], form: 10040 },
  gyaradosite:   { species: 130, name: 'Mega Gyarados', types: ['Water', 'Dark'], base: [95, 155, 109, 70, 130, 81], form: 10041 },
  aerodactylite: { species: 142, name: 'Mega Aerodactyl', types: ['Rock', 'Flying'], base: [80, 135, 85, 70, 95, 150], form: 10042 },
  mewtwonitex:   { species: 150, name: 'Mega Mewtwo X', types: ['Psychic', 'Fighting'], base: [106, 190, 100, 154, 100, 130], form: 10043 },
  mewtwonitey:   { species: 150, name: 'Mega Mewtwo Y', types: ['Psychic'], base: [106, 150, 70, 194, 120, 140], form: 10044 },
};
for (const m of Object.values(MEGA_FORMS)) {
  const [hp, atk, def, spa, spd, spe] = m.base;
  m.base = { hp, atk, def, spa, spd, spe };
}
// Which stone(s) each starter's final form uses.
const STARTER_STONES = { 1: ['venusaurite'], 4: ['charizarditex', 'charizarditey'], 7: ['blastoisinite'] };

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
// stat: user's stat boosts; heal: restore all HP; reset: clear the user's lowered stats.
const Z_STATUS_EFFECTS = {
  growl: { stat: { def: 1 } }, tailwhip: { stat: { atk: 1 } }, sing: { stat: { spe: 1 } }, swordsdance: { reset: true },
  harden: { stat: { def: 1 } }, defensecurl: { stat: { acc: 1 } }, splash: { stat: { atk: 3 } }, transform: { heal: true },
  willowisp: { stat: { atk: 1 } }, withdraw: { stat: { def: 1 } }, sleeppowder: { stat: { spe: 1 } },
  thunderwave: { stat: { spd: 1 } }, haze: { heal: true }, bulkup: { stat: { atk: 1 } }, toxic: { stat: { def: 1 } },
  agility: { reset: true }, hypnosis: { stat: { spe: 1 } }, amnesia: { reset: true }, calmmind: { reset: true },
  stringshot: { stat: { spe: 1 } }, irondefense: { reset: true }, dragondance: { reset: true }, charm: { stat: { def: 1 } }, supersonic: { stat: { spd: 1 } }, confuseray: { stat: { spa: 1 } },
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

// ---------- Weather and terrain ----------
const WEATHER = {
  sun:  { name: 'Harsh sunlight', start: 'The sunlight turned harsh!', end: 'The harsh sunlight faded.' },
  rain: { name: 'Rain', start: 'It started to rain!', end: 'The rain stopped.' },
  sand: { name: 'Sandstorm', start: 'A sandstorm kicked up!', end: 'The sandstorm subsided.', tick: 'The sandstorm is raging.' },
  hail: { name: 'Hail', start: 'It started to hail!', end: 'The hail stopped.', tick: 'The hail is crashing down.' },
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
function megaSpriteUrl(formId, back) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${back ? 'back/' : ''}${formId}.png`;
}
