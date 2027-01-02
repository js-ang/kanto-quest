// The Pokémon World Tournament: Unova's signature place (GAME_DESIGN.md section 5). Here is who takes part and who wins the
// matches you aren't in. Its numbers and prizes are PWT in js/data/unova.js, the screens are in js/ui/pwt.js.

const pwtLevel = (party) => teamLevel(party.reduce((s, m) => s + m.level, 0) / party.length);
const pwtAllowed = (party) => party.filter((m) => !POKEMON[m.id].legendary);
const pwtHasTeam = (party) => new Set(pwtAllowed(party).map((m) => m.id)).size >= PWT.team;
// A copy at the level of the tournament with full HP and PP. Only copies fight, so your own Pokémon and their items stay as they are.
function pwtCopy(mon, level) {
  const c = JSON.parse(JSON.stringify(mon));
  c.level = level;
  healMon(c);
  return c;
}
// A new tournament of a region's gym leaders: rounds[0] has the eight who take part in the order of the draw, rounds[1] the four
// who are left after the first round, and so on. You are 'you', a leader is the number of their gym.
function pwtDraw(region) {
  const leaders = shuffled(REGIONS[region].gyms.map((_, i) => i)).slice(0, 2 ** PWT.rounds - 1);
  return { region, rounds: [shuffled(['you', ...leaders])] };
}
// Who you meet in the current round: the one next to you.
function pwtRival(cup) {
  const now = cup.rounds[cup.rounds.length - 1];
  return now[now.indexOf('you') ^ 1];
}
// The round is over and you won your match. Every other match goes to one of its two, by chance.
function pwtAdvance(cup) {
  const now = cup.rounds[cup.rounds.length - 1], next = [];
  for (let i = 0; i < now.length; i += 2) { const pair = now.slice(i, i + 2); next.push(pair.includes('you') ? 'you' : RNG.pick(pair)); }
  cup.rounds.push(next);
  return cup;
}
// Three Pokémon of a leader at the tournament's level: two of their team for rematches and the ace, who comes last. Each is as
// evolved as its level allows and holds a Berry. At a low level two of the team can be the same Pokémon (Gastly): only one comes.
function pwtTeam(region, gym, level, badges, champion) {
  const { rematch, gen } = REGIONS[region], [ace, ...others] = rematch[gym];
  const young = (id) => {
    let p = POKEMON[id];
    while (preEvoOf(p, gen) && fitLevel(p, level, gen) > level) p = POKEMON[p.preEvo.id];
    return p.id;
  };
  const last = young(ace), rest = [...new Set(shuffled(others).map(young))].filter((id) => id !== last);
  const ids = [...rest.slice(0, PWT.team - 1), last].map((id) => [id, level]);
  const team = buildTeam(ids, true, true, champion ? 8 : badges, undefined, gen), berries = shuffled(TOWER_BERRIES);
  team.forEach((m, i) => {
    m.item = berries[i];
    if (level >= 40) m.moves = plannedMoves(m.id, level);
    healMon(m);
  });
  return team;
}
// What a tournament pays after `won` wins.
const pwtPay = (won, level) => level * (won === PWT.rounds ? PWT.pay : won === PWT.rounds - 1 ? PWT.second : 0);
