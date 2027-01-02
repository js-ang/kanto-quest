// What each move does, in words. Our own wording, written for how the moves work in this game.
// MOVE_DESC holds what is special about a move. moveDesc() adds the effects that every move of that kind shares
// (chance to burn, stat changes, recoil, two turns...) from the move's own numbers in moves.js, so they always match.
// Don't repeat those effects in MOVE_DESC. The Chinese text is in js/i18n/zh-moves.js.
// moveDesc(move, true) is the full text, with every number. MOVE_FULL holds the full text of the moves whose short one
// leaves something out. The battle panel shows the short text and a Details button; all other places show the full one.
const MOVE_DESC = {
  // Normal
  acupressure: 'Sharply raises one of the user\'s stats at random.',
  afteryou: 'Helps a partner act sooner. It always fails in single battles.',
  batonpass: 'The user switches out and passes its stat changes and similar effects to the Pokémon that comes in.',
  bellydrum: 'The user gives up half its max HP to raise its Attack as high as it goes.',
  bind: 'Squeezes the target with a long body or vines.',
  block: 'Bars the way, so the target can\'t switch out or flee. Doesn\'t work on Ghost types.',
  bodyslam: 'Drops its full weight on the target. Double damage to a target that used Minimize.',
  conversion: 'Changes the user\'s type to that of its first move.',
  conversion2: 'Changes the user\'s type to one that resists the target\'s last move.',
  copycat: 'Uses the last move that was used in the battle.',
  covet: 'Sweetly approaches the target, then steals its held item if the user has none.',
  crushclaw: 'Tears at the target with hard, sharp claws.',
  cut: 'Slices the target with claws or a blade.',
  defensecurl: 'Curls up to hide weak spots. Doubles the power of a later Rollout.',
  disable: 'Stops the target from using its last move for 4 turns.',
  doublehit: 'Slams the target with a tail or similar.',
  doubleteam: 'Moves so fast that it leaves copies of itself.',
  doubleedge: 'A reckless, all-out tackle.',
  echoedvoice: 'Attacks with an echoing voice. Gets stronger every turn in a row it\'s used, up to 200 power.',
  encore: 'Makes the target repeat its last move for 3 turns.',
  endeavor: 'Cuts the target\'s HP down to the user\'s HP. Fails if the target has less.',
  endure: 'Survives any hit this turn with at least 1 HP. More likely to fail when used in a row.',
  explosion: 'A huge explosion. The user faints.',
  extremespeed: 'Charges at blinding speed, so it strikes even before most other fast moves.',
  facade: 'Power doubles if the user is burned, poisoned or paralyzed. A burn doesn\'t weaken it.',
  fakeout: 'Claps in the target\'s face. Works only on the user\'s first turn in battle.',
  falseswipe: 'Holds back, so the target is always left with at least 1 HP.',
  feint: 'A sneaky attack that gets past Protect and similar moves.',
  flail: 'Thrashes about. The less HP the user has left, the stronger it is, up to 200 power.',
  focusenergy: 'Takes a deep breath. The user\'s moves become much more likely to land critical hits.',
  followme: 'Draws attacks away from a partner. It always fails in single battles.',
  furyattack: 'Jabs the target again and again with a horn or beak.',
  furyswipes: 'Rakes the target again and again with claws.',
  gigaimpact: 'Charges with every bit of its power.',
  glare: 'Scares the target with the pattern on its belly.',
  growl: 'Growls in a cute way to make the target less wary.',
  growth: 'Makes its body grow.',
  guillotine: 'Snips the target with huge pincers.',
  harden: 'Stiffens all its muscles.',
  headbutt: 'Rams the target head first.',
  helpinghand: 'Powers up a partner\'s attack. It always fails in single battles.',
  hornattack: 'Stabs the target with a sharp horn.',
  horndrill: 'Drives a spinning horn into the target.',
  howl: 'Howls to lift its own spirits.',
  hyperbeam: 'Fires a tremendously strong beam.',
  hyperfang: 'Bites hard with sharp front teeth.',
  hypervoice: 'Lets out a terribly loud, shaking shout.',
  lastresort: 'Works only after the user has used all its other moves at least once.',
  leer: 'Gives the target a frightening look.',
  lockon: 'Takes careful aim, so the user\'s next move can\'t miss.',
  lovelykiss: 'Forces a kiss on the target with a scary face.',
  meanlook: 'Fixes the target with a dark stare, so it can\'t switch out or flee. Doesn\'t work on Ghost types.',
  megakick: 'A kick with tremendous force behind it.',
  megapunch: 'A punch packed with muscle power.',
  metronome: 'Waggles a finger to use almost any move at random.',
  mimic: 'Copies the target\'s last move and keeps it until the battle ends or the user switches out.',
  minimize: 'Squeezes itself small, but Stomp and similar moves then hurt more.',
  painsplit: 'Adds up the HP of the user and the target and shares it equally.',
  payday: 'Throws coins at the target. You pick up extra money after the battle.',
  perishsong: 'Every Pokémon that hears it faints in 3 turns, unless it switches out.',
  playnice: 'Makes friends with the target, so it loses the will to fight.',
  pound: 'Hits the target with a tail or a hand.',
  protect: 'Blocks almost every move aimed at the user this turn. More likely to fail when used in a row.',
  psychup: 'Copies all of the target\'s stat changes.',
  quickattack: 'Lunges so fast that it can hardly be seen.',
  rage: 'After this, the user\'s Attack rises each time it\'s hit, as long as it keeps raging.',
  ragingbull: 'A furious bull charge that also breaks Reflect and Light Screen.',
  rapidspin: 'Spins into the target and frees the user from binding moves, Leech Seed, spikes and stones.',
  razorwind: 'Whips up blades of wind.',
  recover: 'Repairs its own cells.',
  recycle: 'Gets back the Berry the user has eaten.',
  reflecttype: 'Changes the user\'s type to match the target\'s.',
  retaliate: 'Avenges a teammate. Power doubles if one fainted on the turn before.',
  roar: 'Scares the target away, so another Pokémon is dragged out. Ends a wild battle.',
  round: 'Attacks the target with a song.',
  safeguard: 'Protects the user\'s team from status conditions for 5 turns.',
  scaryface: 'Frightens the target with a scary face.',
  scratch: 'Scratches the target with hard, sharp claws.',
  screech: 'Lets out an ear-splitting screech.',
  selfdestruct: 'The user blows itself up and faints.',
  shellsmash: 'Breaks its shell.',
  sing: 'Sings a soothing lullaby.',
  slackoff: 'Takes it easy for a while.',
  slam: 'Slams the target with a tail or vines.',
  slash: 'Slashes the target with claws or blades.',
  sleeptalk: 'Uses one of the user\'s other moves at random. Works only while it\'s asleep.',
  smokescreen: 'Blows smoke or ink in the target\'s face.',
  snore: 'Attacks with loud snoring. Works only while the user is asleep.',
  softboiled: 'Eats a soft-boiled egg.',
  spitup: 'Releases the power saved with Stockpile. The more was saved, the stronger it is.',
  splash: 'Just flops around. Nothing happens.',
  stockpile: 'Saves up power and raises the user\'s Defense and Sp. Def. Works up to 3 times.',
  stomp: 'Stomps with a big foot. Double damage to a target that used Minimize.',
  strength: 'Hits the target with all its might.',
  struggle: 'Used only when the user has no other move left. The user loses 1/4 of its max HP.',
  substitute: 'Gives up 1/4 of its max HP to make a copy that takes hits for the user.',
  superfang: 'Bites down hard and halves the target\'s HP.',
  supersonic: 'Sends out strange sound waves.',
  swagger: 'Makes the target angry.',
  swallow: 'Heals the user with the power saved by Stockpile: 1/4, 1/2 or all of its HP.',
  sweetscent: 'Gives off a sweet smell that makes the target careless.',
  swift: 'Fires star-shaped rays.',
  swordsdance: 'A wild dance that lifts the fighting spirit.',
  tackle: 'Rams the target with its whole body.',
  tailwhip: 'Wags its tail in a cute way.',
  takedown: 'A reckless charge with the whole body.',
  teeterdance: 'Does a wobbly dance.',
  terablast: 'If the user is Terastallized, this takes its Tera type and uses its higher attacking stat.',
  thrash: 'Goes on a wild rampage.',
  tickle: 'Tickles the target until it laughs.',
  transform: 'Turns into a copy of the target, with the same moves.',
  triattack: 'Fires three beams at once. 20% chance to burn, paralyze or freeze the target.',
  uproar: 'Makes a racket for 3 turns. Nobody can fall asleep during it.',
  visegrip: 'Squeezes the target from both sides.',
  weatherball: 'In sun, rain, sandstorm, hail or snow, its type changes and its power doubles.',
  whirlwind: 'Blows the target away, so another Pokémon is dragged out. Ends a wild battle.',
  workup: 'Pumps itself up.',
  wrap: 'Wraps a long body or vines around the target.',
  yawn: 'Gives a big yawn. The target falls asleep at the end of the next turn.',
  attract: 'Makes a target of the opposite gender fall in love, so it often can\'t move.',
  cometpunch: 'Throws a flurry of punches.',
  healbell: 'Rings a soothing bell that cures the status conditions of the whole team.',
  hiddenpower: 'Attacks with a hidden power. Its type depends on the user\'s IVs.',
  hyperdrill: 'Spins a pointed part of its body to pierce the target. Hits even through Protect.',
  milkdrink: 'Drinks its own milk.',
  morningsun: 'Restores half of the user\'s HP: more in harsh sunlight, less in other weather.',
  present: 'Gives the target a trapped present. Its power varies, and sometimes it heals instead.',
  sketch: 'Sketch turns into the last move the target used, for good.',
  tearfullook: 'Gives the target a tearful look that takes away its fighting spirit. Hits even through Protect.',
  wish: 'Makes a wish that restores HP at the end of the next turn, even for a teammate that came in.',
  // Fire
  blastburn: 'Burns everything with a fiery explosion.',
  blazekick: 'A kick wrapped in flames.',
  burningjealousy: 'Attacks with the heat of jealousy. Burns a target whose stats were raised this turn.',
  ember: 'Shoots small flames.',
  fireblast: 'Hits the target with a huge burst of fire.',
  firefang: 'Bites with fangs covered in flames.',
  firepledge: 'Attacks with a column of fire.',
  firepunch: 'A punch wrapped in flames.',
  firespin: 'Traps the target in a whirl of fire.',
  flameburst: 'Hits the target with a bursting flame.',
  flamecharge: 'Covers itself in flames and builds up speed.',
  flamewheel: 'Rolls into the target covered in flames. Thaws the user if it\'s frozen.',
  flamethrower: 'Breathes a strong stream of fire.',
  flareblitz: 'Charges covered in fire. Thaws the user if it\'s frozen.',
  heatcrash: 'Slams a burning body down. The heavier the user is next to the target, the stronger, up to 120 power.',
  heatwave: 'Breathes out scorching air.',
  incinerate: 'Burns the target. If it holds a Berry, the Berry is destroyed.',
  inferno: 'Wraps the target in raging fire.',
  lavaplume: 'Burns everything around it in red flames.',
  overheat: 'Attacks at full power.',
  sunnyday: 'Makes the sun harsh for 5 turns. Fire moves get stronger and Water moves weaker.',
  temperflare: 'An attack driven by frustration. Power doubles if the user\'s last move failed.',
  willowisp: 'Sends eerie, sinister flames at the target.',
  eruption: 'Erupts with explosive fury. The less HP the user has left, the weaker it is.',
  sacredfire: 'Burns the target with a mystical fire. Thaws the user if it\'s frozen.',
  // Water
  aquajet: 'Shoots at the target wrapped in water, too fast to see.',
  aquaring: 'A veil of water restores 1/16 of the user\'s max HP each turn.',
  aquatail: 'Swings its tail like a crashing wave.',
  brine: 'Power doubles if the target has half its HP or less.',
  bubblebeam: 'Sprays the target with bubbles.',
  chillingwater: 'Splashes the target with water so cold that it loses its strength.',
  crabhammer: 'Hammers the target with a large pincer.',
  dive: 'Dives deep underwater.',
  flipturn: 'Attacks, then quickly turns back.',
  hydrocannon: 'Fires a cannon of water.',
  hydropump: 'Blasts a huge amount of water under high pressure.',
  lifedew: 'Sprinkles a mysterious water that heals.',
  liquidation: 'Slams into the target with the full force of water.',
  muddywater: 'Shoots muddy water.',
  raindance: 'Makes it rain for 5 turns. Water moves get stronger and Fire moves weaker.',
  razorshell: 'Slices the target with sharp shells.',
  scald: 'Shoots boiling water. Thaws the user or the target if frozen.',
  soak: 'Drenches the target and turns it into a pure Water type.',
  surf: 'Swamps everything with a giant wave. Double damage to a target using Dive.',
  watergun: 'Squirts water at the target.',
  waterpledge: 'Attacks with a column of water.',
  waterpulse: 'Attacks with a pulsing blast of water.',
  waterfall: 'Charges with the power to climb waterfalls.',
  wavecrash: 'Wraps itself in water and crashes into the target.',
  whirlpool: 'Traps the target in a whirlpool. Double damage to a target using Dive.',
  withdraw: 'Pulls its body into its hard shell.',
  octazooka: 'Sprays ink in the target\'s face.',
  // Grass
  absorb: 'Drains the target\'s energy.',
  bulletseed: 'Fires seeds rapidly.',
  energyball: 'Fires energy gathered from nature.',
  frenzyplant: 'Slams the target with a giant tree.',
  gigadrain: 'Drains a lot of the target\'s energy.',
  grassknot: 'Trips the target with grass. The heavier the target, the stronger, up to 120 power.',
  grasspledge: 'Attacks with a column of grass.',
  grassyglide: 'Glides over the ground to attack. Goes first on Grassy Terrain.',
  grassyterrain: 'Grass covers the field for 5 turns. Pokémon on it heal a little each turn, and Grass moves get stronger.',
  ingrain: 'Puts down roots that restore 1/16 of max HP each turn. The user can\'t switch out.',
  leafblade: 'Slashes with a sharp leaf like a sword.',
  leafstorm: 'Whips up a storm of sharp leaves.',
  leechseed: 'Plants a seed that takes 1/8 of the target\'s max HP each turn and heals the user. Doesn\'t work on Grass types.',
  magicalleaf: 'Scatters strange leaves that chase the target.',
  megadrain: 'Drains the target\'s energy.',
  petalblizzard: 'Stirs up a violent storm of petals.',
  petaldance: 'Scatters petals in a wild dance.',
  powerwhip: 'Whips the target hard with vines or tentacles.',
  razorleaf: 'Sends sharp leaves flying.',
  seedbomb: 'Drops hard-shelled seeds from above.',
  sleeppowder: 'Scatters a cloud of sleep powder.',
  solarbeam: 'Gathers light, then fires a beam. No charging in harsh sunlight, but half power in other weather.',
  solarblade: 'Gathers light into a blade. No charging in harsh sunlight, but half power in other weather.',
  spore: 'Scatters bursts of sleep-inducing spores.',
  stunspore: 'Scatters a cloud of numbing powder.',
  synthesis: 'Restores half of the user\'s HP: more in harsh sunlight, less in other weather.',
  trailblaze: 'Jumps out of tall grass and keeps up the pace.',
  vinewhip: 'Strikes with thin, whip-like vines.',
  woodhammer: 'Slams its hard body into the target.',
  worryseed: 'Plants a seed that changes the target\'s Ability to Insomnia, which also wakes it.',
  cottonguard: 'Wraps the user in soft cotton.',
  cottonspore: 'Covers the target in clinging cotton spores. Doesn\'t work on Grass types.',
  // Electric
  charge: 'Builds up electricity. The user\'s next Electric move does double damage.',
  chargebeam: 'Fires a beam of electricity and may keep some of the charge.',
  discharge: 'Lets loose bright bolts of electricity all around.',
  eerieimpulse: 'Sends out an eerie pulse.',
  electricterrain: 'Electrifies the ground for 5 turns. On the ground, Pokémon can\'t fall asleep and Electric moves get stronger.',
  electroball: 'Hurls an electric orb. The faster the user is next to the target, the stronger, up to 150 power.',
  electroweb: 'Catches the target in an electric net.',
  magnetrise: 'Floats on magnetism for 5 turns, so Ground moves can\'t hit the user.',
  magneticflux: 'Strengthens partners with certain Abilities. It always fails in single battles.',
  nuzzle: 'Rubs its electric cheeks against the target.',
  shockwave: 'Strikes with a very quick jolt of electricity.',
  spark: 'Charges into the target covered in electricity.',
  supercellslam: 'Charges its body with electricity and drops onto the target.',
  thunder: 'Drops a violent bolt of lightning. Never misses in rain; only 50% accurate in harsh sunlight.',
  thunderfang: 'Bites with fangs charged with electricity.',
  thunderpunch: 'A punch charged with electricity.',
  thundershock: 'Hits the target with a jolt of electricity.',
  thunderwave: 'Sends out a weak jolt. Doesn\'t work on Ground types.',
  thunderbolt: 'Strikes with a strong electric blast.',
  voltswitch: 'Attacks, then rushes back.',
  volttackle: 'Wraps itself in electricity and charges with all its might.',
  wildcharge: 'Covers itself in electricity and smashes into the target.',
  zapcannon: 'Fires an electric blast like a cannon.',
  // Ice
  aurorabeam: 'Fires a rainbow-colored beam.',
  avalanche: 'Power doubles if the target hurt the user this turn.',
  blizzard: 'Calls up a howling blizzard. Never misses in hail or snow.',
  freezedry: 'Freezes the target quickly. Super effective against Water types.',
  haze: 'Resets every stat change of both Pokémon.',
  icebeam: 'Fires a beam of freezing cold.',
  icefang: 'Bites with ice-cold fangs.',
  icepunch: 'A punch as cold as ice.',
  iceshard: 'Throws chunks of ice in an instant.',
  icespinner: 'Spins on thin ice into the target and clears any terrain.',
  iciclecrash: 'Drops large icicles on the target.',
  iciclespear: 'Throws sharp icicles.',
  icywind: 'Attacks with a gust of cold air.',
  mist: 'Protects the user\'s team from having its stats lowered for 5 turns.',
  powdersnow: 'Blows a gust of fine snow.',
  sheercold: 'A blast of absolute-zero cold. Ice types are immune.',
  snowscape: 'Makes it snow for 5 turns, which raises the Defense of Ice types.',
  tripleaxel: 'Kicks up to 3 times: 20, then 40, then 60 power. It stops at the first miss.',
  chillyreception: 'Tells a chillingly bad joke. It snows for 5 turns, and the user switches out.',
  // Fighting
  aurasphere: 'Releases a blast of aura from deep within.',
  axekick: 'Kicks up high, then brings the heel down.',
  bodypress: 'Drops its body onto the target. Uses the user\'s Defense instead of its Attack.',
  brickbreak: 'A sharp chop that also breaks Reflect and Light Screen.',
  bulkup: 'Tenses its muscles to bulk up its body.',
  closecombat: 'Fights up close without guarding itself.',
  coaching: 'Coaches a partner. It always fails in single battles.',
  counter: 'Pays back double the damage of a physical move that hit the user this turn.',
  crosschop: 'Chops with both arms crossed.',
  detect: 'Blocks almost every move aimed at the user this turn. More likely to fail when used in a row.',
  doublekick: 'Kicks with both feet.',
  drainpunch: 'A punch that steals the target\'s energy.',
  dynamicpunch: 'Throws a punch with its full strength.',
  finalgambit: 'Risks everything. Damage equals the user\'s HP, and the user faints if it hits.',
  focusblast: 'Gathers its fighting spirit and lets it loose.',
  focuspunch: 'Focuses, then punches. Fails if the user is hurt before it moves.',
  hammerarm: 'Swings a strong, heavy fist.',
  highjumpkick: 'Jumps up high and strikes with a knee.',
  lowkick: 'Sweeps the target\'s legs. The heavier the target, the stronger, up to 120 power.',
  lowsweep: 'A quick strike at the target\'s legs.',
  machpunch: 'A punch thrown at lightning speed.',
  quickguard: 'Protects the user\'s team from moves that strike early this turn. More likely to fail when used in a row.',
  revenge: 'Power doubles if the target hurt the user this turn.',
  reversal: 'Fights back with all it has. The less HP the user has left, the stronger it is, up to 200 power.',
  rocksmash: 'Hits with a fist that can crack rocks.',
  seismictoss: 'Throws the target using the pull of gravity.',
  stormthrow: 'Strikes the target with a fierce blow.',
  submission: 'Grabs the target and dives to the ground with it.',
  superpower: 'Attacks with incredible strength.',
  upperhand: 'Strikes first. Works only if the target is about to use an attack that strikes early.',
  vacuumwave: 'Spins its fists to send out a wave of vacuum.',
  vitalthrow: 'Lets the target move first, then throws it.',
  armthrust: 'Strikes with open-palmed thrusts.',
  triplekick: 'Kicks up to 3 times: 10, then 20, then 30 power. It stops at the first miss.',
  // Poison
  acid: 'Sprays strong acid.',
  acidarmor: 'Turns its body to liquid.',
  acidspray: 'Spits a fluid that melts the target.',
  belch: 'Lets out a harmful burp. Works only after the user has eaten a Berry in this battle.',
  clearsmog: 'Throws a clump of mud that resets the target\'s stat changes.',
  coil: 'Coils up and concentrates.',
  gastroacid: 'Spits stomach acid that switches off the target\'s Ability.',
  gunkshot: 'Throws filthy garbage at the target.',
  poisonfang: 'Bites with poisonous fangs.',
  poisongas: 'Sprays a cloud of poison gas.',
  poisonjab: 'Stabs with an arm or tentacle full of poison.',
  poisonpowder: 'Scatters a cloud of poisonous dust.',
  poisonsting: 'Stabs with a poisonous stinger.',
  poisontail: 'Swings a poisonous tail.',
  sludge: 'Throws filthy sludge.',
  sludgebomb: 'Throws a big lump of filthy sludge.',
  sludgewave: 'Swamps everything with a wave of sludge.',
  smog: 'Blows out dirty gas.',
  toxic: 'Its poison hurts more every turn. Never misses when a Poison type uses it.',
  toxicspikes: 'Lays poison spikes that poison foes switching in, or badly poison them with 2 layers.',
  venoshock: 'Drenches the target in poison. Power doubles if it\'s already poisoned.',
  crosspoison: 'Slashes with blades that drip poison.',
  toxicthread: 'Shoots poisonous threads at the target.',
  // Ground
  bonerush: 'Beats the target with a hard bone.',
  bonemerang: 'Throws a bone that hits going out and coming back.',
  bulldoze: 'Stomps on the ground.',
  dig: 'Digs a hole and hides underground.',
  drillrun: 'Spins its body like a drill into the target.',
  earthpower: 'Makes the ground erupt under the target.',
  earthquake: 'Shakes the ground hard. Double damage to a target using Dig.',
  fissure: 'Opens a crack in the ground and drops the target in.',
  highhorsepower: 'Rams the target with its whole strong body.',
  mudbomb: 'Throws a hard ball of mud.',
  mudshot: 'Hurls a lump of mud.',
  mudslap: 'Slings mud in the target\'s face.',
  sandattack: 'Kicks sand in the target\'s face.',
  sandtomb: 'Traps the target in a violent sandstorm.',
  scorchingsands: 'Throws burning hot sand. Thaws the user or the target if frozen.',
  spikes: 'Lays spikes that hurt foes switching in. Up to 3 layers: 1/8, 1/6 or 1/4 of max HP.',
  stompingtantrum: 'Stomps around in anger. Power doubles if the user\'s last move failed.',
  // Flying
  acrobatics: 'Strikes nimbly. Power doubles if the user holds no item.',
  aerialace: 'Confuses the target with speed, then slashes.',
  aircutter: 'Sends out blades of wind.',
  airslash: 'Slices with a blade of air that could cut the sky.',
  bravebird: 'Folds its wings and dives in low.',
  drillpeck: 'Pecks while spinning its beak like a drill.',
  dualwingbeat: 'Slams the target with its wings.',
  featherdance: 'Covers the target in fluffy feathers.',
  fly: 'Flies up high into the sky.',
  gust: 'Whips up a gust with its wings. Double damage to a target using Fly.',
  hurricane: 'Wraps the target in fierce wind. Never misses in rain; only 50% accurate in harsh sunlight.',
  mirrormove: 'Uses the target\'s last move against it.',
  peck: 'Jabs with a sharp beak or horn.',
  pluck: 'Pecks the target. If it holds a Berry, the user eats it.',
  roost: 'Lands and rests. A Flying type loses that type until the turn ends.',
  skyattack: 'Takes its time to find a weak spot.',
  tailwind: 'Whips up a wind that doubles the Speed of the user\'s team for 4 turns.',
  wingattack: 'Strikes with its wings spread wide.',
  aeroblast: 'Shoots a vortex of air at the target.',
  bounce: 'Bounces high up, then drops onto the target.',
  defog: 'Lowers the target\'s evasion and blows away hazards, terrain, and the target\'s screens.',
  // Psychic
  agility: 'Relaxes its body to move faster.',
  allyswitch: 'Swaps places with a partner. It always fails in single battles.',
  amnesia: 'Empties its mind and forgets its worries.',
  calmmind: 'Quietly focuses its mind.',
  confusion: 'Hits with a weak wave of psychic power.',
  cosmicpower: 'Takes in a mystical power from space.',
  dreameater: 'Eats the target\'s dreams. Works only on a sleeping target.',
  expandingforce: 'Attacks with psychic power. 1.5 times as strong when the user is on Psychic Terrain.',
  extrasensory: 'Attacks with a strange, unseen power.',
  futuresight: 'The attack lands 2 turns later, even if the target has switched.',
  gravity: 'Strong gravity for 5 turns. Nothing can float or fly, and moves hit more often.',
  guardswap: 'Swaps Defense and Sp. Def changes with the target.',
  healpulse: 'Restores half of the target\'s max HP.',
  healingwish: 'The user faints. The next Pokémon in is fully healed and cured.',
  hypnosis: 'Uses hypnotic suggestion.',
  imprison: 'Foes can\'t use any move that the user also knows.',
  kinesis: 'Distracts the target by bending a spoon.',
  lightscreen: 'A wall of light halves damage from special moves to the user\'s team for 5 turns.',
  mirrorcoat: 'Pays back double the damage of a special move that hit the user this turn.',
  powerswap: 'Swaps Attack and Sp. Atk changes with the target.',
  psybeam: 'Fires a strange beam.',
  psychic: 'Hits with a strong wave of psychic power.',
  psychicfangs: 'Bites with psychic power. Also breaks Reflect and Light Screen.',
  psychicnoise: 'Attacks with unpleasant sound waves. The target can\'t heal for 2 turns.',
  psychicterrain: 'Psychic power covers the field for 5 turns. It stops early moves, and Psychic moves get stronger.',
  psychocut: 'Slashes with blades of psychic power.',
  psyshock: 'Strikes with psychic waves. Uses the target\'s Defense instead of its Sp. Def.',
  psystrike: 'Hits with a strange psychic wave. Uses the target\'s Defense instead of its Sp. Def.',
  reflect: 'A strange wall halves damage from physical moves to the user\'s team for 5 turns.',
  rest: 'Restores all HP and cures status conditions, but the user sleeps for 2 turns.',
  roleplay: 'Copies the target\'s Ability.',
  skillswap: 'Swaps Abilities with the target.',
  storedpower: 'Attacks with stored power: 20 more power for each step the user\'s stats have been raised.',
  teleport: 'Switches the user out for a teammate. Ends a wild battle.',
  trick: 'Catches the target off guard and swaps held items with it.',
  trickroom: 'For 5 turns, slower Pokémon move first. Using it again ends it.',
  wonderroom: 'Swaps every Pokémon\'s Defense and Sp. Def for 5 turns. Using it again ends it.',
  zenheadbutt: 'Focuses its willpower and rams with its head.',
  guardsplit: 'Shares the Defense and Sp. Def of the user and the target equally between them.',
  powersplit: 'Shares the Attack and Sp. Atk of the user and the target equally between them.',
  powertrick: 'Swaps the user\'s Attack and Defense.',
  psychoshift: 'Passes the user\'s status condition to the target.',
  twinbeam: 'Shoots mystical beams from its eyes.',
  // Bug
  bugbite: 'Bites the target. If it holds a Berry, the user eats it.',
  bugbuzz: 'Makes a damaging buzz by shaking its wings.',
  furycutter: 'Slashes with claws or scythes. Power doubles each time it hits in a row, up to 160.',
  leechlife: 'Sucks the target\'s blood.',
  lunge: 'Jumps at the target with full force.',
  megahorn: 'Rams the target with a tough, mighty horn.',
  pinmissile: 'Shoots sharp pins.',
  pollenpuff: 'Throws a pollen ball that explodes.',
  pounce: 'Leaps onto the target.',
  quiverdance: 'Performs a light and beautiful dance.',
  ragepowder: 'Draws attacks away from a partner. It always fails in single battles.',
  signalbeam: 'Fires a strange, flashing beam.',
  skittersmack: 'Scurries behind the target and hits it.',
  stringshot: 'Ties the target up with silk.',
  strugglebug: 'Fights back with all its might.',
  twineedle: 'Stabs with two stingers.',
  uturn: 'Attacks, then quickly turns back.',
  xscissor: 'Slashes with crossed claws or scythes.',
  fellstinger: 'Stings the target. If this knocks it out, the user\'s Attack rises drastically.',
  infestation: 'Swarms all over the target and won\'t let go.',
  silverwind: 'Attacks with powdery scales carried by the wind.',
  stickyweb: 'Spreads a sticky net that lowers the Speed of foes switching in.',
  // Rock
  ancientpower: 'Attacks with an ancient power.',
  meteorbeam: 'Gathers space power, which raises Sp. Atk on the first turn, then fires.',
  powergem: 'Attacks with light that sparkles like gems.',
  rockblast: 'Throws hard rocks.',
  rockpolish: 'Polishes its body so that air slows it less.',
  rockslide: 'Drops large rocks on the target.',
  rockthrow: 'Picks up a small rock and throws it.',
  rocktomb: 'Drops rocks that block the target\'s way.',
  rollout: 'Rolls into the target for up to 5 turns. Power doubles with every hit. Stronger after Defense Curl.',
  sandstorm: 'Starts a 5-turn sandstorm that hurts all but Rock, Ground and Steel types each turn.',
  smackdown: 'Knocks the target to the ground, so Ground moves can hit it even if it flies or floats.',
  stealthrock: 'Floats sharp stones that hurt foes switching in. Weakness to Rock means more damage.',
  stoneedge: 'Stabs the target with sharp stones.',
  wideguard: 'Protects the user\'s team from wide attacks like Surf this turn. More likely to fail when used in a row.',
  headsmash: 'Rams the target with its head with all its might.',
  // Ghost
  astonish: 'Startles the target with a sudden shout.',
  confuseray: 'Shines a strange light at the target.',
  curse: 'A Ghost type pays half its HP for a curse. Others trade Speed for Attack and Defense.',
  destinybond: 'If the user is knocked out before its next move, the attacker faints too.',
  hex: 'Power doubles if the target has a status condition.',
  lick: 'Licks the target with a long tongue.',
  nightshade: 'Shows the target a frightening illusion.',
  phantomforce: 'Vanishes without a trace. It gets past Protect and similar moves.',
  poltergeist: 'Attacks the target with its own held item. Fails if it holds nothing.',
  ragefist: 'Turns rage into power: 50 more for each hit the user has taken in this battle, up to 350.',
  shadowball: 'Throws a dark blob of shadow.',
  shadowclaw: 'Slashes with a sharp claw made of shadow.',
  shadowpunch: 'Throws a punch from the shadows.',
  shadowsneak: 'Stretches its shadow and strikes from behind.',
  spite: 'Takes 4 PP from the target\'s last move.',
  // Dragon
  breakingswipe: 'Swings its tough tail hard.',
  dracometeor: 'Calls down comets from the sky.',
  dragonbreath: 'Blows out a mighty breath.',
  dragoncheer: 'Cheers on a partner. It always fails in single battles.',
  dragonclaw: 'Slashes with huge, sharp claws.',
  dragondance: 'Performs a mystic, powerful dance.',
  dragonpulse: 'Fires a shock wave from its mouth.',
  dragonrush: 'Charges with a frightening force. Double damage to a target that used Minimize.',
  dragontail: 'Knocks the target away, so another Pokémon is dragged out. Ends a wild battle.',
  dualchop: 'Strikes with hard parts of its body.',
  outrage: 'Loses its temper and rampages.',
  scaleshot: 'Shoots its scales at the target.',
  twister: 'Whips up a tornado. Double damage to a target using Fly.',
  // Dark
  assurance: 'Power doubles if the target has already been hurt this turn.',
  bite: 'Bites with sharp teeth.',
  crunch: 'Crunches with very sharp teeth.',
  darkpulse: 'Gives off a horrible aura full of dark thoughts.',
  faketears: 'Pretends to cry to fluster the target.',
  feintattack: 'Walks up innocently, then hits the target.',
  flatter: 'Flatters the target until it\'s dizzy.',
  fling: 'Throws the user\'s held item. The power depends on the item, and the item is used up.',
  foulplay: 'Turns the target\'s strength against it. Uses the target\'s Attack instead of the user\'s.',
  knockoff: 'Knocks away the target\'s held item. 1.5 times as strong if there\'s an item to remove.',
  lashout: 'Vents its anger. Power doubles if the user\'s stats were lowered this turn.',
  memento: 'The user faints, but leaves the target much weaker.',
  nastyplot: 'Thinks up wicked plans.',
  nightslash: 'Slashes the target the moment it gets a chance.',
  payback: 'Power doubles if the target has already moved this turn.',
  snarl: 'Yells on and on at the target.',
  suckerpunch: 'Strikes before the target. Fails if the target isn\'t about to attack.',
  switcheroo: 'Swaps held items with the target faster than the eye can follow.',
  taunt: 'Makes the target angry, so it can use only attacking moves for 3 turns.',
  thief: 'Attacks and steals the target\'s held item if the user has none.',
  throatchop: 'Hits the target\'s throat, so it can\'t use sound moves for 2 turns.',
  beatup: 'The whole team joins in: one hit for each Pokémon that is fit to fight.',
  comeuppance: 'Pays back 1.5 times the damage of the last hit the user took this turn.',
  honeclaws: 'Sharpens its claws.',
  quash: 'Makes the target move last. It always fails in single battles.',
  torment: 'Keeps the target from using the same move twice in a row.',
  // Steel
  bulletpunch: 'Throws punches as fast as bullets.',
  flashcannon: 'Gathers light and releases it all at once.',
  gyroball: 'Spins its body into the target. The slower the user is next to the target, the stronger, up to 150 power.',
  hardpress: 'Crushes the target. The more HP the target has left, the stronger, up to 100 power.',
  heavyslam: 'Slams its heavy body down. The heavier the user is next to the target, the stronger, up to 120 power.',
  irondefense: 'Hardens its body like iron.',
  ironhead: 'Slams with its steel-hard head.',
  irontail: 'Slams with its steel-hard tail.',
  metalclaw: 'Rakes with claws of steel.',
  metalsound: 'Makes a horrible scraping sound.',
  meteormash: 'Throws a punch that hits like a meteor.',
  mirrorshot: 'Fires a flash of light from its polished body.',
  smartstrike: 'Stabs with a sharp horn.',
  steelbeam: 'Fires a beam of steel from its whole body. The user loses half its max HP.',
  steelwing: 'Hits with wings of steel.',
  autotomize: 'Sheds part of its body, which also makes it lighter.',
  // Fairy
  alluringvoice: 'Sings with an angelic voice. Confuses a target whose stats were raised this turn.',
  babydolleyes: 'Stares with big, round puppy eyes.',
  charm: 'Gazes at the target charmingly.',
  dazzlinggleam: 'Gives off a powerful flash of light.',
  disarmingvoice: 'Lets out a charming cry.',
  drainingkiss: 'Steals the target\'s energy with a kiss.',
  fairywind: 'Stirs up a fairy wind.',
  mistyexplosion: 'A huge explosion. The user faints. 1.5 times as strong when the user is on Misty Terrain.',
  mistyterrain: 'Mist covers the field for 5 turns. It stops status conditions and halves the damage of Dragon moves.',
  moonblast: 'Borrows the power of the moon to attack.',
  moonlight: 'Restores half of the user\'s HP: more in harsh sunlight, less in other weather.',
  playrough: 'Plays rough with the target.',
  spiritbreak: 'Attacks hard enough to break the target\'s spirit.',
  sweetkiss: 'Kisses the target with a sweet, angelic face.',
  // Hoenn
  boomburst: 'Attacks everything around it with a terribly loud sound.',
  entrainment: 'Makes the target dance along, so its Ability becomes the same as the user\'s.',
  mindreader: 'Senses the target\'s movements. The user\'s next move on it is sure to hit.',
  nobleroar: 'Intimidates the target with a noble roar.',
  shedtail: 'The user gives up half its max HP to make a substitute, then switches out. The Pokémon that comes in gets the substitute.',
  simplebeam: 'Changes the target\'s Ability to Simple.',
  mysticalfire: 'Breathes a special, hot fire.',
  originpulse: 'Attacks both foes with countless beams of deep blue light.',
  waterspout: 'Spouts water at the target. The less HP the user has left, the weaker it is.',
  aromatherapy: 'A soothing scent cures the status conditions of the whole team.',
  leafage: 'Pelts the target with leaves.',
  spikyshield: 'Protects the user from most moves this turn. Attackers that make contact lose 1/8 of their max HP. More likely to fail when used in a row.',
  frostbreath: 'Blows a cold breath on the target.',
  hail: 'Makes it hail for 5 turns. All Pokémon except Ice types take damage each turn.',
  forcepalm: 'Attacks with a shock wave from the palm.',
  headlongrush: 'Throws the whole body into a charge.',
  precipiceblades: 'Attacks both foes with the power of the land, formed into blades.',
  dragonascent: 'Dives at the target from high up in the sky.',
  lusterpurge: 'Lets loose a burst of dazzling light.',
  magicroom: 'Held items have no effect for 5 turns. Used again, it ends.',
  mistball: 'Wraps the target in a flurry of mist and down.',
  psychoboost: 'Attacks at full psychic power.',
  tailglow: 'Focuses on flashing lights.',
  grudge: 'If a foe\'s move knocks the user out before its next turn, that move loses all its PP.',
  powertrip: 'Boasts of its strength. Gets 20 power stronger for every stage the user\'s stats are raised.',
  doomdesire: 'A bundle of light hits the target two turns later.',
  metalburst: 'Pays back 1.5 times the damage of the last hit the user took this turn.',
  // Sinnoh
  confide: 'Tells the target a secret, which breaks its concentration.',
  crushgrip: 'Crushes the target with great force. The more HP the target has left, the stronger, up to 120 power.',
  judgment: 'Releases countless shots of light. Its type is that of the Plate the user holds.',
  magmastorm: 'Traps the target in a maelstrom of fire.',
  ragingfury: 'Rampages around, spewing flames.',
  aquacutter: 'Cuts the target with pressurized water, like a blade.',
  leaftornado: 'Encircles the target in sharp leaves.',
  seedflare: 'Sends a shock wave out of its body.',
  strengthsap: 'Restores as much HP as the target\'s Attack, then lowers that Attack by 1 stage.',
  auroraveil: 'Halves the damage your side takes for 5 turns. It only works in hail or snow.',
  sacredsword: 'Cuts with a long horn. Ignores the target\'s stat changes.',
  venomdrench: 'Drenches foes in a strange poison. Lowers the Attack, Sp. Atk and Speed of those that are poisoned.',
  chatter: 'Attacks with the sound waves of deafening chatter.',
  heartswap: 'Swaps all stat changes with the target.',
  lunarblessing: 'Restores 1/4 of the max HP of the user and its partner, and cures their status.',
  lunardance: 'The user faints. The next Pokémon in gets back all its HP and PP and is cured.',
  magiccoat: 'Goes first. Sends status moves back at the foe this turn.',
  mysticalpower: 'Attacks by sending out a mysterious power.',
  takeheart: 'Lifts its spirits: cures its own status and raises its Sp. Atk and Sp. Def.',
  attackorder: 'Calls out its underlings to pummel the target.',
  defendorder: 'Calls out its underlings to shield itself.',
  rockwrecker: 'Launches a huge boulder at the target.',
  shadowforce: 'Disappears, then strikes. It gets past Protect and similar moves.',
  roaroftime: 'Blasts the target with power that distorts even time.',
  spacialrend: 'Tears the target along with the space around it.',
  darkvoid: 'Drags foes into a world of total darkness. Only Darkrai can use it.',
  partingshot: 'Threatens the target, lowering its Attack and Sp. Atk, then switches out.',
  aromaticmist: 'Raises a partner\'s Sp. Def with a mysterious aroma. It always fails in single battles.',
  flowershield: 'Raises the Defense of all Grass types in battle with a mysterious power.',
  // Unova
  bide: 'Stores up energy for 2 turns, then pays the foe back twice the damage taken. Hits any type.',
  headcharge: 'Charges the target with its big, tough head of hair.',
  naturalgift: 'Draws power from the user\'s Berry, which decides the type and the power. The Berry is used up.',
  relicsong: 'Sings an old song that moves the heart. Meloetta changes its form with it.',
  tailslap: 'Slaps the target with a hard tail.',
  technoblast: 'Fires a beam of light at the target. Its type is that of the Drive Genesect holds.',
  blueflare: 'Wraps the target in a beautiful, searing blue flame.',
  fierydance: 'Dances in flames and beats its wings.',
  firelash: 'Strikes the target with a burning lash.',
  fusionflare: 'Brings down a giant flame. Twice as strong right after a Fusion Bolt in the same turn.',
  searingshot: 'Scorches everything around it in red flames.',
  vcreate: 'Hurls itself at the target with a hot flame on its forehead.',
  watershuriken: 'Throws stars made of water.',
  watersport: 'Soaks the field with water. For 5 turns, Fire moves are only a third as strong.',
  boltstrike: 'Charges the target wrapped in a huge amount of electricity.',
  fusionbolt: 'Throws down a giant lightning bolt. Twice as strong right after a Fusion Flare in the same turn.',
  wildboltstorm: 'Calls up a thunderstorm of wind and lightning. Never misses in rain.',
  hornleech: 'Stabs the target with its horns and draws out its energy.',
  glaciate: 'Blows freezing cold air.',
  freezeshock: 'Cloaks itself in a freezing light, then hits with electrically charged ice.',
  iceburn: 'Cloaks itself in freezing air, then hits with an ultracold wind.',
  circlethrow: 'Throws the target. Its trainer\'s next Pokémon is dragged out, and a wild one is driven away.',
  secretsword: 'Cuts with its long horn. Counts against the target\'s Defense instead of its Sp. Def.',
  rototiller: 'Tills the soil. Raises the Attack and Sp. Atk of all Grass types on the ground.',
  sandsearstorm: 'Wraps the foes in fierce winds and searing hot sand. Never misses in rain.',
  bleakwindstorm: 'Strikes with a cold, savage wind. Never misses in rain.',
  nightdaze: 'Lets loose a pitch-black shock wave.',
  geargrind: 'Throws steel gears at the target.',
  gearup: 'Engages its gears. Raises the Attack and Sp. Atk of its team\'s Pokémon with Plus or Minus.',
  shiftgear: 'Turns its gears.',
  craftyshield: 'Protects the user\'s team from status moves this turn. Attacks get through.',
};
for (const [id, text] of Object.entries(MOVE_DESC)) MOVES[id].desc = text;

// The full text of the moves whose short one is vague. The numbers are the ones in js/engine; engine-test.js compares many
// of them. Weather, terrain and other effects that stay in play aren't explained here: the battle lists them (fieldInfo).
const LOW_HP = 'The less HP the user has left, the stronger it is: 20 power above 2/3 of its HP, 40 above 1/3, 80 above 1/5, 100 above 1/10, 150 above 1/24 and 200 below that.';
const HEAVY = 'The heavier the user is next to the target, the stronger: 40 power, 60 at 2 times the weight, 80 at 3 times, 100 at 4 times and 120 at 5 times.';
const WEIGHT = 'The heavier the target, the stronger: 20 power, 40 from 10 kg, 60 from 25 kg, 80 from 50 kg, 100 from 100 kg and 120 from 200 kg.';
const SUN_HEAL = 'Restores half of the user\'s max HP. In harsh sunlight it restores 2/3, and in rain, sandstorm, hail or snow only 1/4.';
const IN_A_ROW = 'Used in a row, its chance to work drops to 1/3, then 1/9, and so on.';
const MOVE_FULL = {
  acupressure: 'Raises one of the user\'s stats at random by 2 stages: ×2, or ×1.67 for Accuracy. If it\'s Evasion, moves hit the user ×0.6 as often.',
  batonpass: 'The user switches out. The Pokémon that comes in takes over its stat changes, its substitute, and effects such as Focus Energy, Leech Seed, Aqua Ring and confusion.',
  bellydrum: 'The user gives up half its max HP to raise its Attack as high as it goes (+6 stages: ×4). Fails if it has half its HP or less.',
  echoedvoice: 'Attacks with an echoing voice. Gets stronger every turn in a row it\'s used: 40 power, then 80, 120, 160 and 200.',
  endure: 'Survives any hit this turn with at least 1 HP. ' + IN_A_ROW,
  flail: 'Thrashes about. ' + LOW_HP,
  focusenergy: 'Takes a deep breath. The user\'s chance to land a critical hit goes from 4% to 50%, or to 100% for moves that land them more often. A critical hit does 50% more damage.',
  minimize: 'Squeezes itself small. Stomp, Body Slam, Dragon Rush, Heat Crash and Heavy Slam then never miss it and do double damage.',
  payday: 'Throws coins at the target. After the battle you pick up 5 times the user\'s level in money for each use.',
  protect: 'Blocks almost every move aimed at the user this turn. ' + IN_A_ROW,
  rage: 'After this, the user\'s Attack rises by 1 stage (×1.5) each time it\'s hit, as long as it keeps raging.',
  spitup: 'Releases the power saved with Stockpile: 100 power after one use, 200 after two and 300 after three. This also ends the Defense and Sp. Def that Stockpile gave.',
  stockpile: 'Saves up power and raises the user\'s Defense and Sp. Def by 1 stage (×1.5). Works up to 3 times.',
  substitute: 'Gives up 1/4 of its max HP to make a copy with that much HP, which takes hits for the user. The copy also blocks status moves, but sound moves go past it.',
  swallow: 'Heals the user with the power saved by Stockpile: 1/4, 1/2 or all of its HP after one, two or three uses. This also ends the Defense and Sp. Def that Stockpile gave.',
  transform: 'Turns into a copy of the target, with the same types, stats, stat changes, Ability and moves. Each move has 5 PP, and the user keeps its own HP.',
  weatherball: 'Normal type with 50 power. In weather it has 100 power and changes type: Fire in harsh sunlight, Water in rain, Rock in a sandstorm, Ice in hail or snow.',
  heatcrash: 'Slams a burning body down. ' + HEAVY,
  grassknot: 'Trips the target with grass. ' + WEIGHT,
  grassyglide: 'Glides over the ground to attack. Goes first (priority +1) if there is Grassy Terrain and the user is on the ground.',
  solarbeam: 'Gathers light, then fires a beam. No charging in harsh sunlight, but only 60 power in rain, sandstorm, hail or snow.',
  solarblade: 'Gathers light into a blade. No charging in harsh sunlight, but only 62 power in rain, sandstorm, hail or snow.',
  synthesis: SUN_HEAL,
  electroball: 'Hurls an electric orb. The faster the user is next to the target, the stronger: 40 power if it\'s slower, 60 if it\'s at least as fast, 80 at 2 times the Speed, 120 at 3 times and 150 at 4 times.',
  sheercold: 'A blast of absolute-zero cold. Ice types are immune.',
  detect: 'Blocks almost every move aimed at the user this turn. ' + IN_A_ROW,
  lowkick: 'Sweeps the target\'s legs. ' + WEIGHT,
  quickguard: 'Protects the user\'s team this turn from moves that strike early (priority above 0). ' + IN_A_ROW,
  reversal: 'Fights back with all it has. ' + LOW_HP,
  furycutter: 'Slashes with claws or scythes. Power doubles each time it hits in a row: 40, then 80, then 160.',
  meteorbeam: 'Gathers space power, which raises Sp. Atk on the first turn (+1 stage: ×1.5), then fires.',
  rollout: 'Rolls into the target for up to 5 turns, until it misses. Power doubles with every hit: 30, 60, 120, 240 and 480. All of it is doubled again after Defense Curl.',
  wideguard: 'Protects the user\'s team from wide attacks like Surf and Earthquake this turn. ' + IN_A_ROW,
  curse: 'A Ghost type gives up half its max HP, and the target loses 1/4 of its max HP each turn. Other types lose 1 stage of Speed (×0.67) but gain 1 stage of Attack and Defense (×1.5).',
  fling: 'Throws the user\'s held item and uses it up. The power depends on the item: 10 for Berries, 30 for most others, 80 for Mega Stones. The target gets the effect of a thrown Berry.',
  gyroball: 'Spins its body into the target. The power is 25 times the target\'s Speed divided by the user\'s Speed, plus 1, up to 150.',
  hardpress: 'Crushes the target. The power is 100 if the target has full HP and falls with its HP: 50 at half of it.',
  heavyslam: 'Slams its heavy body down. ' + HEAVY,
  moonlight: SUN_HEAL,
  attract: 'Makes a target of the opposite gender fall in love. It is then unable to move half of the time, until either of them leaves the battle.',
  hiddenpower: 'Attacks with a hidden power. Its type comes from the user\'s IVs, so it differs from Pokémon to Pokémon. It can be any type except Normal and Fairy.',
  morningsun: SUN_HEAL,
  present: 'Gives the target a trapped present. It has 40 power (40% of the time), 80 (30%) or 120 (10%), or it restores 1/4 of the target\'s max HP instead (20%).',
  sketch: 'Sketch turns into the last move the target used, for good. It fails if the user already knows that move, and can\'t copy Struggle.',
  wish: 'Makes a wish. At the end of the next turn, the Pokémon in the user\'s place recovers half of the user\'s max HP, even if the user has switched out.',
  eruption: 'Erupts with explosive fury. The power is 150 at full HP and falls with the user\'s HP: 75 at half of it.',
  defog: 'Lowers the target\'s evasion by 1 stage, so moves hit it ×1.33 as often. Clears Spikes, Toxic Spikes, Stealth Rock and Sticky Web from both sides, any terrain, and the target\'s Reflect, Light Screen, Aurora Veil, Safeguard and Mist.',
  fellstinger: 'Stings the target. If this knocks it out, the user\'s Attack rises by 3 stages (×2.5).',
  stickyweb: 'Spreads a sticky net around the opposing team. Pokémon on the ground that switch in there lose 1 stage of Speed (×0.67).',
  beatup: 'The whole team joins in: one hit for each Pokémon that hasn\'t fainted and has no status condition. The user always takes part. The power of each hit is 5 plus 1/10 of that Pokémon\'s base Attack.',
  autotomize: 'Sheds part of its body, which also makes it 100 kg lighter.',
  // Hoenn
  magicroom: 'For 5 turns, held items lose their effects. Mega Stones and Z-Crystals still work. Used again, it ends.',
  waterspout: 'Spouts water at the target. The power is 150 at full HP and falls with the user\'s HP: 75 at half of it.',
  shedtail: 'The user gives up half its max HP and switches out. The Pokémon that comes in gets a substitute with 1/4 of the user\'s max HP. It fails if the user has half its HP or less, or a substitute.',
  // Sinnoh
  crushgrip: 'Crushes the target with great force. The power is 120 if the target has full HP and falls with its HP: 60 at half of it.',
  magiccoat: 'Until the end of the turn, status moves and entry hazards aimed at the user go back at whoever used them. Its priority is +4 (most moves have 0).',
  partingshot: 'Threatens the target, lowering its Attack and Sp. Atk by 1 stage each (×0.67), then switches out. If neither can be lowered, the user stays.',
  venomdrench: 'Drenches foes in a strange poison. The Attack, Sp. Atk and Speed of those that are poisoned fall by 1 stage each (×0.67). It fails against others.',
  takeheart: 'Lifts its spirits: cures its own status condition and raises its Sp. Atk and Sp. Def by 1 stage each (×1.5).',
  flowershield: 'Raises the Defense of all Grass types in battle by 1 stage (×1.5), foes included. It fails if there are none.',
  // Unova
  bide: 'For 2 turns the user stores up energy, and on the third it pays the last attacker back twice the damage it took in that time. Hits any type. Fails if it took none.',
  naturalgift: 'Draws power from the user\'s Berry and uses it up. The Berry decides the type and the power: 80 for most, 90 for those that take EVs away and 100 for those that raise a stat. Fails without a Berry.',
  relicsong: 'Sings an old song that moves the heart. Meloetta changes between its Aria and Pirouette Formes when it hits. It has its normal form again after the battle or when it switches out.',
  fusionflare: 'Brings down a giant flame. If Fusion Bolt was the last move that hit this turn, its power doubles to 200.',
  fusionbolt: 'Throws down a giant lightning bolt. If Fusion Flare was the last move that hit this turn, its power doubles to 200.',
  watersport: 'Soaks the field with water. For 5 turns, the power of Fire moves drops to a third.',
  rototiller: 'Tills the soil. Raises the Attack and Sp. Atk of all Grass types on the ground by 1 stage (×1.5), foes included. It fails if there are none.',
  gearup: 'Engages its gears. Raises the Attack and Sp. Atk by 1 stage (×1.5) of the user and its partner, if they have the Ability Plus or Minus. It fails if neither has.',
  craftyshield: 'Protects the user\'s team this turn from status moves aimed at it. Attacks get through, and so do moves that affect everyone, like Perish Song. It can be used in a row.',
};
for (const [id, text] of Object.entries(MOVE_FULL)) MOVES[id].full = text;

// The text of MOVE_DESC already says when these strike.
const PRIO_IN_DESC = new Set(['extremespeed', 'suckerpunch', 'upperhand', 'vitalthrow', 'fakeout']);
const joinNames = (names) => (names.length < 2 ? names.join('') : names.slice(0, -1).join(T(', ')) + T(' and ') + names[names.length - 1]);

// Puts a note before a sentence's full stop: 'Raises Attack.' → 'Raises Attack (+1 stage: ×1.5).'
const withNote = (text, note) => text.slice(0, -1) + note + text.slice(-1);
// What a stat change of n stages is worth. base: 2 for the main stats, 3 for accuracy and evasion.
const stageMul = (n, base = 2) => `×${+(n >= 0 ? (base + n) / base : base / (base - n)).toFixed(2)}`;
function stageNote(n, keys) {
  const worth = [], main = keys.some((k) => k !== 'acc' && k !== 'eva');
  if (main) worth.push(stageMul(n));
  if (keys.includes('acc')) worth.push(main ? T`Accuracy ${stageMul(n, 3)}` : stageMul(n, 3));
  if (keys.includes('eva')) worth.push(T`moves hit it ${stageMul(-n, 3)} as often`);
  const by = (n > 0 ? '+' : '−') + Math.abs(n), list = worth.join(T(', '));
  return Math.abs(n) === 1 ? T` (${by} stage: ${list})` : T` (${by} stages: ${list})`;
}

// Sentences for stat changes. Stats that change by the same amount share one.
function statSentences(ch, who, chance = 100, full = false) {
  const byAmount = {};
  for (const [k, n] of Object.entries(ch)) (byAmount[n] = byAmount[n] || []).push(k);
  const sentence = (n, keys) => {
    const s = joinNames(keys.map((k) => STAT_NAMES[k])), self = who === 'self';
    if (chance < 100) return self ? T`${chance}% chance to raise the user's ${s}.` : T`${chance}% chance to lower the target's ${s}.`;
    if (n >= 3) return T`Drastically raises the user's ${s}.`;
    if (n > 1) return self ? T`Sharply raises the user's ${s}.` : T`Sharply raises the target's ${s}.`;
    if (n > 0) return self ? T`Raises the user's ${s}.` : T`Raises the target's ${s}.`;
    if (n < -1) return self ? T`Harshly lowers the user's ${s}.` : T`Harshly lowers the target's ${s}.`;
    return self ? T`Lowers the user's ${s}.` : T`Lowers the target's ${s}.`;
  };
  return Object.entries(byAmount).sort((a, b) => b[0] - a[0]).map(([n, keys]) => (full ? withNote(sentence(+n, keys), stageNote(+n, keys)) : sentence(+n, keys)));
}
function statusSentence(s, chance) {
  if (chance >= 100) {
    return { brn: T('Burns the target.'), par: T('Paralyzes the target.'), slp: T('Puts the target to sleep.'),
      psn: T('Poisons the target.'), tox: T('Badly poisons the target.') }[s];
  }
  return { slp: T`${chance}% chance to put the target to sleep.`, brn: T`${chance}% chance to burn the target.`, par: T`${chance}% chance to paralyze the target.`, frz: T`${chance}% chance to freeze the target.`,
    psn: T`${chance}% chance to poison the target.`, tox: T`${chance}% chance to badly poison the target.` }[s];
}
// Moves whose own text (not their fields) names these conditions.
const CONDITIONS_IN_DESC = { triattack: ['brn', 'par', 'frz'], burningjealousy: ['brn'], toxicspikes: ['psn', 'tox'], yawn: ['slp'], alluringvoice: ['conf'] };
// What each condition does, for the full text.
function conditionInfo(c) {
  return { brn: T('A burn takes 1/16 of max HP each turn and halves the damage of physical moves.'),
    par: T('Paralysis halves Speed, and each turn there is a 25% chance to be unable to move.'),
    slp: T('Sleep lasts 1 to 3 turns.'),
    frz: T("A frozen Pokémon can't move. It has a 20% chance to thaw each turn, and Fire moves thaw it too."),
    psn: T('Poison takes 1/8 of max HP each turn.'),
    tox: T('Bad poison takes 1/16 of max HP on the first turn, 2/16 on the second, and so on.'),
    conf: T('Confusion lasts 1 to 4 turns, with a 33% chance each turn to hurt itself instead of moving.'),
    flinch: T("A Pokémon that flinches can't move this turn. It only works if it hasn't moved yet."),
    love: T('A Pokémon in love is unable to move half of the time.') }[c];
}
function conditionSentences(m) {
  const list = [...(CONDITIONS_IN_DESC[m.id] || []), ...(m.status ? [m.status.s] : []), ...(m.confuse || m.lock === 'rampage' ? ['conf'] : []), ...(m.flinch ? ['flinch'] : [])];
  return list.map(conditionInfo);
}
// What a weather, terrain or other effect does while it's active, as sentences for the battle's list of active effects
// (the rules are in js/engine). Keys: WEATHER, TERRAIN, and the field and side effects of Battle.
function fieldInfo(key) {
  const ball = (type) => T`Weather Ball becomes a ${typeName(type)} move with 100 power.`;
  const dim = T('Solar Beam and Solar Blade have half power, and Synthesis, Moonlight and Morning Sun restore only 1/4 of max HP.');
  const air = T("Pokémon in the air, like Flying types and those with Levitate, aren't affected.");
  const wall = T('Critical hits go through it, and Brick Break, Psychic Fangs and Raging Bull break it.');
  const spin = T('Rapid Spin and Defog clear it away.');
  const only = T('It lasts as long as a Pokémon with the Ability is out, and no other weather can replace it.');
  return {
    desolateland: [T("Water attacks don't work."), T('Apart from that, it works like harsh sunlight.'), only],
    primordialsea: [T("Fire attacks don't work."), T('Apart from that, it works like rain.'), only],
    deltastream: [T('Electric, Ice and Rock attacks are no longer super effective against the Flying type.'), only],
    sun: [T('Fire moves do 50% more damage and Water moves 50% less.'), T('Solar Beam and Solar Blade strike at once, and Synthesis, Moonlight and Morning Sun restore 2/3 of max HP.'),
      T("Thunder and Hurricane are only 50% accurate, and Pokémon can't be frozen."), ball('Fire')],
    rain: [T('Water moves do 50% more damage and Fire moves 50% less.'), T('Thunder, Hurricane, Bleakwind Storm, Wildbolt Storm and Sandsear Storm never miss.'), dim, ball('Water')],
    sand: [T('Each turn, all Pokémon except Rock, Ground and Steel types lose 1/16 of their max HP.'), T('Rock types have 50% more Sp. Def.'), dim, ball('Rock')],
    hail: [T('Each turn, all Pokémon except Ice types lose 1/16 of their max HP.'), T('Blizzard never misses.'), dim, ball('Ice')],
    snow: [T('Ice types have 50% more Defense.'), T('Blizzard never misses.'), dim, ball('Ice')],
    electric: [T("Pokémon on the ground do 30% more damage with Electric moves and can't fall asleep."), air],
    grassy: [T('Pokémon on the ground do 30% more damage with Grass moves and recover 1/16 of their max HP each turn.'),
      T('Earthquake and Bulldoze do half damage to them, and their Grassy Glide goes first.'), air],
    psychic: [T("Pokémon on the ground do 30% more damage with Psychic moves and can't be hit by moves that strike early (priority above 0), like Quick Attack."),
      T('Their Expanding Force is 1.5 times as strong.'), air],
    misty: [T("Pokémon on the ground can't get status conditions or become confused, and take half damage from Dragon moves."),
      T('Their Misty Explosion is 1.5 times as strong.'), air],
    trickroom: [T('Slower Pokémon move first. Moves with a higher priority, like Quick Attack, still go before others.'), T('Using Trick Room again ends it.')],
    wonderroom: [T("Every Pokémon's Defense and Sp. Def are swapped."), T('Using Wonder Room again ends it.')],
    magicroom: [T('Held items have no effect. Mega Stones and Z-Crystals still work.'), T('Using Magic Room again ends it.')],
    gravity: [T('Accuracy is ×1.67. Ground moves hit Flying types and Pokémon with Levitate.'), T('Nobody can use Fly, Bounce, High Jump Kick, Magnet Rise or Splash.')],
    watersport: [T('The power of Fire moves drops to a third.')],
    reflect: [T('Halves the damage of physical moves against this side.'), wall],
    lightscreen: [T('Halves the damage of special moves against this side.'), wall],
    auroraveil: [T('Halves the damage of physical and special moves against this side.'), wall],
    tailwind: [T("Doubles this side's Speed.")],
    safeguard: [T("The foe can't give this side status conditions or confusion.")],
    mist: [T("The foe can't lower this side's stats.")],
    spikes: [T('Hurts Pokémon on the ground that switch in here: 1/8 of max HP with 1 layer, 1/6 with 2 and 1/4 with 3.'), spin],
    toxicspikes: [T('Poisons Pokémon on the ground that switch in here, or badly poisons them with 2 layers. A Poison type on the ground removes it.'), spin],
    stickyweb: [T('Pokémon on the ground that switch in here lose 1 stage of Speed (×0.67).'), spin],
    stealthrock: [T('Hurts Pokémon that switch in here: 1/8 of max HP, 1/4 or 1/2 if they are weak to Rock, 1/16 or 1/32 if they resist it.'), spin],
  }[key];
}
// The effects that come from a move's fields in moves.js.
function effectSentences(m, full = false) {
  const out = [], hurts = m.cat !== 'X';
  if (m.target === 'ally') return out; // these always fail in single battles
  const add = (text, note) => out.push(full ? withNote(text, note) : text);
  const prio = (m.prio > 0 ? '+' : '−') + Math.abs(m.prio);
  if (m.prio && !PRIO_IN_DESC.has(m.id) && (hurts || m.prio < 0 || m.stat)) add(m.prio > 0 ? T('Usually goes first.') : T('Usually goes last.'), T` (priority ${prio}, most moves have 0)`);
  if (full && PRIO_IN_DESC.has(m.id)) out.push(T`Its priority is ${prio} (most moves have 0).`);
  if (m.charge) out.push(INVULN_MOVES[m.id] ? T('Strikes on the second turn. Until then, most moves miss the user.') : T('Strikes on the second turn.'));
  if (m.lock === 'rampage') out.push(T('Attacks for 2 to 3 turns, then the user becomes confused.'));
  if (m.hits === 2 && m.id !== 'bonemerang') out.push(T('Hits twice.'));
  if (m.hits === 5) add(T('Hits 2 to 5 times in a row.'), T(' (35% each for 2 and 3 hits, 15% each for 4 and 5)'));
  if (hurts && !m.acc && !m.typeless) out.push(T('Never misses.'));
  if (m.crit) add(m.crit >= 3 ? T('Always lands a critical hit.') : T('Critical hits are more likely.'), m.crit >= 3 ? T(' (50% more damage)') : T(' (12.5% instead of 4%, for 50% more damage)'));
  if (m.fixed === 'level') out.push(T("The damage equals the user's level."));
  if (m.ohko) out.push(T('Knocks out the target in one hit. Fails if the target has a higher level.'));
  if (m.ohko && full) out.push(m.ohko === 'Ice' ? T('It hits 30% of the time for Ice-type users and 20% for others, plus 1% for each level the user is above the target.')
    : T('It hits 30% of the time, plus 1% for each level the user is above the target.'));
  if (m.bind) out.push(T("The target can't escape and loses 1/8 of its max HP each turn, for 4 to 5 turns."));
  if (m.status) out.push(statusSentence(m.status.s, m.status.chance));
  if (m.confuse) out.push(m.confuse >= 100 ? T('Confuses the target.') : T`${m.confuse}% chance to confuse the target.`);
  if (m.flinch) out.push(m.flinch >= 100 ? T('Makes the target flinch.') : T`${m.flinch}% chance to make the target flinch.`);
  if (m.stat) out.push(...statSentences(m.stat.ch, m.stat.who, m.stat.chance, full));
  if (m.drain) out.push(m.drain > 0.5 ? T('The user recovers 3/4 of the damage it deals.') : T('The user recovers half of the damage it deals.'));
  if (m.heal) out.push(m.heal < 0.5 ? T("Restores 1/4 of the user's max HP.") : T("Restores half of the user's max HP."));
  if (m.recoil) out.push(m.recoil >= 0.5 ? T('The user takes half of the damage it deals.') : m.recoil > 0.3 ? T('The user takes 1/3 of the damage it deals.') : T('The user takes 1/4 of the damage it deals.'));
  if (m.crash) out.push(T('If it misses, the user loses half of its max HP.'));
  if (m.recharge) out.push(T('The user must rest on the next turn.'));
  if (m.pivot === true && hurts) out.push(T('The user then switches out.'));
  if (full) out.push(...conditionSentences(m));
  return out;
}
// Effects of Max Moves and of the Pokémon-exclusive Z-Moves.
function powerSentences(fx, full = false) {
  return [...(fx.self || fx.stat ? statSentences(fx.self || fx.stat, 'self', 100, full) : []), ...(fx.foe ? statSentences(fx.foe, 'foe', 100, full) : []),
    ...(fx.weather ? [T`Weather for ${FIELD_TURNS} turns: ${WEATHER[fx.weather].name}.`] : []), ...(fx.terrain ? [T`Terrain for ${FIELD_TURNS} turns: ${TERRAIN[fx.terrain].name}.`] : [])];
}
// What Z-Power adds to a status move.
function zPowerSentence(fx, full = false) {
  if (!fx) return [];
  if (fx.stat) return [T`Z-Power: ${statSentences(fx.stat, 'self', 100, full).join(T(' '))}`];
  if (fx.reset) return [T('Z-Power: resets lowered stats.')];
  if (fx.heal) return [T("Z-Power: restores all of the user's HP.")];
  if (fx.curse) return [T('Z-Power: raises Attack, or fully heals a Ghost type.')];
  if (fx.crit2) return [full ? withNote(T('Z-Power: makes critical hits more likely.'), T(' (50% instead of 4%)')) : T('Z-Power: makes critical hits more likely.')];
  if (fx.healNext) return [T('Z-Power: fully heals the next Pokémon in.')];
  return [];
}
// Effects of G-Max Moves (GMAX_FORMS).
function gmaxSentences(fx, full = false) {
  const out = [], add = (text, note) => out.push(full ? withNote(text, note) : text);
  if (fx.lash) out.push(T`For four turns, a foe that isn't ${typeName(fx.lash)} type loses 1/6 of its max HP each turn.`);
  if (fx.status) out.push(fx.status.length > 1 ? T('Poisons or paralyzes the foe, or puts it to sleep.') : fx.status[0] === 'psn' ? T('Poisons the foe.') : T('Paralyzes the foe.'));
  if (fx.confuse) out.push(T('Confuses the foe.'));
  if (fx.coins) add(T('Scatters coins you pick up after the battle, more each time it is used.'), T(" (100 times the user's level, then 200 times, and so on)"));
  if (fx.crit) add(T('Raises the critical-hit ratio.'), T(' (from 4% to 12.5%, then 50%, then 100%)'));
  if (fx.trap) out.push(T("The foe can't switch out or run."));
  if (fx.veil) out.push(T('For five turns, your side takes half damage from physical and special moves.'));
  if (fx.attract) out.push(T('A foe of the opposite gender falls in love.'));
  if (fx.berry) out.push(T('Has a 50% chance to bring back a Berry the user has eaten.'));
  if (full) out.push(...[...(fx.status || []), ...(fx.confuse ? ['conf'] : []), ...(fx.attract ? ['love'] : [])].map(conditionInfo));
  return out;
}
// The description of a move (or its id), as shown to the player: short, or full with every number. Also takes the
// Max Moves and Z-Moves that the engine makes from a move.
function moveDesc(move, full = false) {
  const m = typeof move === 'string' ? MOVES[move] : move;
  const join = (list) => list.join(T(' '));
  if (m.special === 'maxguard') return full ? T('Blocks all moves aimed at the user this turn. Used in a row, its chance to work drops to 1/3, then 1/9, and so on.') : T('Blocks all moves aimed at the user this turn. More likely to fail when used in a row.');
  if (m.max) return join([T('Never misses.'), ...powerSentences(m.maxFx || {}, full), ...gmaxSentences(m.maxFx || {}, full)]);
  if (m.z && m.zfx) return join([T('A Z-Move that only this Pokémon can use.'), ...powerSentences(m.zfx, full)]);
  if (m.z && !m.desc) return T('A Z-Move that strikes with full force. Never misses.');
  const own = m.z ? MOVES[m.from] : m;
  return join([(full && own.full) || own.desc, ...effectSentences(m, full), ...(m.z ? zPowerSentence(m.zStatus, full) : [])]);
}
// An item's text; a TM's also says what its move does.
const itemDesc = (id) => (ITEMS[id].kind === 'tm' ? ITEMS[id].desc + T(' ') + moveDesc(ITEMS[id].move, true) : ITEMS[id].desc);
