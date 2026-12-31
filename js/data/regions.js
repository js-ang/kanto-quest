// The regions, in order. Each one is a journey of its own (GAME_DESIGN.md §22); common.js keeps the player's progress in each.
// starters: the three to choose from. gyms, rematch, champions: the leaders, their rematch teams before and after you're the
// Champion. four: the Elite Four. league: the League's teams once you're the Champion. shop: what the Mart sells. The texts are in English here and in Chinese in zh-data.js.
// Kanto's data is in world.js, that of later regions in files of their own (johto.js), which load after this one.
// Places, challenges and legendaries of all regions are in LOCATIONS, CHALLENGES and LEGENDS; a place knows its region.
const REGIONS = {};
// doubles: { wild, trainers }: how often (%) two wild Pokémon appear together and a route trainer fights a double battle.
// Without it a region has none. A gym with double: true is always one.
function addRegion(id, data) {
  const gen = Object.keys(REGIONS).length + 1;
  REGIONS[id] = { id, gen, places: LOCATIONS.filter((l) => (l.region || 'kanto') === id), ...data };
}
addRegion('kanto', {
  name: 'Kanto', professor: 'Professor Oak', offer: 'Professor Oak holds out three Poké Balls…', starters: [1, 4, 7],
  gyms: GYMS, rematch: GYM_REMATCH, champions: GYM_CHAMPION, four: ELITE_FOUR, league: KANTO_LEAGUE_LV90, shop: SHOP_ORDER,
  champion: { leader: 'Blue', team: championTeam, gimmick: CHAMPION_GIMMICK },
  championIntro: 'Your rival Blue is the Champion! "I\'ve been waiting for you. Let\'s settle this!"',
  afterwards: 'Professor Oak gives you a <b>Master Ball</b>. <b>Cerulean Cave</b> is now open, and Ace Trainers are waiting at the places where legendary Pokémon hide.',
});
const regionOf = (loc) => REGIONS[loc.region || 'kanto'];
const isIn = (x, region) => regionOf(LOCATIONS.find((l) => l.id === x.loc)).id === region; // for a challenge or a legendary

// Who belongs to a region: its new Pokémon and the older members of their families. Pokémon from later regions don't.
const _speciesCache = {};
function regionSpecies(region) {
  if (_speciesCache[region]) return _speciesCache[region];
  const { gen } = REGIONS[region], known = POKEMON.filter((p) => p && p.gen <= gen);
  const root = (p) => { const pre = preEvoOf(p, gen); return pre ? root(POKEMON[pre.id]) : p.id; };
  const families = new Set(known.filter((p) => p.gen === gen).map(root));
  return (_speciesCache[region] = known.filter((p) => families.has(root(p))));
}
const belongsTo = (id, region) => regionSpecies(region).includes(POKEMON[id]);

// The battle stage of a gym or League room: 'gym0' in Kanto, 'johto-gym0' in Johto.
const stageKey = (name, region) => (region === 'kanto' ? '' : region + '-') + name;
