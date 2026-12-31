// Abilities, genders and the data behind them. Lists come from the latest games (via PokeAPI).

// id → { name, desc }
const ABILITIES = {
  adaptability: { name: "Adaptability", desc: "Same-type attack bonus is 2x instead of 1.5x." },
  aerilate: { name: "Aerilate", desc: "Normal-type moves become Flying-type and get 20% stronger." },
  aftermath: { name: "Aftermath", desc: "If knocked out by a contact move, the attacker loses 1/4 of its max HP." },
  analytic: { name: "Analytic", desc: "Moves are 30% stronger when this Pokémon moves last." },
  angerpoint: { name: "Anger Point", desc: "Maxes out Attack after taking a critical hit." },
  anticipation: { name: "Anticipation", desc: "Shudders on entry if the foe has a super-effective move." },
  arenatrap: { name: "Arena Trap", desc: "Grounded foes can't switch out or flee. Out of battle: exploring finds items less often." },
  battlearmor: { name: "Battle Armor", desc: "Can't be hit by critical hits." },
  bigpecks: { name: "Big Pecks", desc: "The foe can't lower this Pokémon's Defense." },
  blaze: { name: "Blaze", desc: "Fire-type moves are 50% stronger when HP is at 1/3 or less." },
  chlorophyll: { name: "Chlorophyll", desc: "Doubles Speed in harsh sunlight." },
  clearbody: { name: "Clear Body", desc: "The foe can't lower this Pokémon's stats." },
  cloudnine: { name: "Cloud Nine", desc: "Removes the effects of weather while it is in battle." },
  competitive: { name: "Competitive", desc: "Sharply raises Sp. Atk when the foe lowers one of its stats." },
  compoundeyes: { name: "Compound Eyes", desc: "Raises the accuracy of this Pokémon's moves by 30%." },
  cursedbody: { name: "Cursed Body", desc: "May disable the move that hit it (30%)." },
  cutecharm: { name: "Cute Charm", desc: "Contact with it may infatuate an attacker of the opposite gender (30%)." },
  damp: { name: "Damp", desc: "Nobody can use Explosion, Self-Destruct or Misty Explosion, and the foe's Aftermath doesn't work." },
  defiant: { name: "Defiant", desc: "Sharply raises Attack when the foe lowers one of its stats." },
  download: { name: "Download", desc: "On entry, raises Attack or Sp. Atk, whichever hits the foe's weaker defense." },
  drought: { name: "Drought", desc: "Turns the sunlight harsh for 5 turns on entry." },
  dryskin: { name: "Dry Skin", desc: "Water heals it and rain restores HP, but sun and Fire moves hurt more." },
  earlybird: { name: "Early Bird", desc: "Wakes up from sleep twice as fast." },
  effectspore: { name: "Effect Spore", desc: "Contact with it may poison, paralyze or put the attacker to sleep (30%)." },
  electricsurge: { name: "Electric Surge", desc: "Sets Electric Terrain for 5 turns when the Pokémon comes in." },
  filter: { name: "Filter", desc: "Super-effective hits deal 25% less damage." },
  flamebody: { name: "Flame Body", desc: "Contact with it may burn the attacker (30%)." },
  flashfire: { name: "Flash Fire", desc: "Fire moves power it up instead of hurting it. Out of battle: Fire Pokémon appear more often." },
  forewarn: { name: "Forewarn", desc: "On entry, reveals the foe's strongest move." },
  friendguard: { name: "Friend Guard", desc: "Protects allies. It has no effect in single battles." },
  frisk: { name: "Frisk", desc: "On entry, reveals the foe's held item." },
  gluttony: { name: "Gluttony", desc: "Eats pinch berries at 1/2 HP instead of 1/4." },
  guts: { name: "Guts", desc: "Attack rises 50% with a status problem, and burns don't weaken it." },
  harvest: { name: "Harvest", desc: "May regrow an eaten berry at the end of each turn (always in harsh sunlight)." },
  healer: { name: "Healer", desc: "Heals allies' status. It has no effect in single battles." },
  hugepower: { name: "Huge Power", desc: "Doubles the Pokémon's Attack." },
  hustle: { name: "Hustle", desc: "Attack rises 50%, but physical moves are less accurate. Out of battle: stronger wild Pokémon appear more often." },
  hydration: { name: "Hydration", desc: "Cures status problems at the end of the turn in rain." },
  hypercutter: { name: "Hyper Cutter", desc: "The foe can't lower this Pokémon's Attack." },
  icebody: { name: "Ice Body", desc: "Restores HP in hail and takes no hail damage." },
  illuminate: { name: "Illuminate", desc: "Accuracy can't be lowered. Out of battle: exploring finds items less often." },
  immunity: { name: "Immunity", desc: "Can't be poisoned." },
  imposter: { name: "Imposter", desc: "Transforms into the foe on entry." },
  infiltrator: { name: "Infiltrator", desc: "Its moves go past Substitute, Reflect, Light Screen, Aurora Veil, Safeguard and Mist." },
  innardsout: { name: "Innards Out", desc: "When knocked out by a move, deals the attacker damage equal to the HP it had left." },
  innerfocus: { name: "Inner Focus", desc: "Can't flinch, and Intimidate doesn't affect it." },
  insomnia: { name: "Insomnia", desc: "Can't fall asleep." },
  intimidate: { name: "Intimidate", desc: "Lowers the foe's Attack on entry. Out of battle: weak wild Pokémon appear less often." },
  ironfist: { name: "Iron Fist", desc: "Punching moves are 20% stronger." },
  justified: { name: "Justified", desc: "Raises Attack when hit by a Dark-type move." },
  keeneye: { name: "Keen Eye", desc: "Accuracy can't be lowered. Out of battle: weak wild Pokémon appear less often." },
  leafguard: { name: "Leaf Guard", desc: "Can't get a status problem in harsh sunlight." },
  levitate: { name: "Levitate", desc: "Floats, so Ground-type moves miss it." },
  lightningrod: { name: "Lightning Rod", desc: "Electric moves raise its Sp. Atk instead of hurting it." },
  limber: { name: "Limber", desc: "Can't be paralyzed." },
  liquidooze: { name: "Liquid Ooze", desc: "Foes that drain its HP get hurt instead." },
  magicbounce: { name: "Magic Bounce", desc: "Reflects status moves back at the Pokémon that used them." },
  magicguard: { name: "Magic Guard", desc: "Only takes damage from attacks." },
  magnetpull: { name: "Magnet Pull", desc: "Steel-type foes can't switch out or flee. Out of battle: Steel Pokémon appear more often." },
  marvelscale: { name: "Marvel Scale", desc: "Defense rises 50% with a status problem." },
  megalauncher: { name: "Mega Launcher", desc: "Aura and pulse moves are 50% stronger." },
  moldbreaker: { name: "Mold Breaker", desc: "Its moves ignore the foe's defensive abilities." },
  moxie: { name: "Moxie", desc: "Raises Attack after knocking out a Pokémon." },
  multiscale: { name: "Multiscale", desc: "Takes half damage when its HP is full." },
  naturalcure: { name: "Natural Cure", desc: "Status problems are cured when it switches out." },
  neutralizinggas: { name: "Neutralizing Gas", desc: "Cancels the foe's ability while it is in battle." },
  noguard: { name: "No Guard", desc: "Moves used by or against it always hit." },
  oblivious: { name: "Oblivious", desc: "Can't be infatuated, and Intimidate doesn't affect it." },
  overcoat: { name: "Overcoat", desc: "Takes no weather damage and is immune to powder moves." },
  overgrow: { name: "Overgrow", desc: "Grass-type moves are 50% stronger when HP is at 1/3 or less." },
  owntempo: { name: "Own Tempo", desc: "Can't be confused, and Intimidate doesn't affect it." },
  parentalbond: { name: "Parental Bond", desc: "Attacks twice; the second hit does 1/4 damage." },
  pickup: { name: "Pickup", desc: "Out of battle: may pick up an item after a battle if it holds nothing." },
  poisonpoint: { name: "Poison Point", desc: "Contact with it may poison the attacker (30%)." },
  poisontouch: { name: "Poison Touch", desc: "Its contact moves may poison the target (30%)." },
  pressure: { name: "Pressure", desc: "The foe's moves use 2 PP. Out of battle: stronger wild Pokémon appear more often." },
  quickfeet: { name: "Quick Feet", desc: "Speed rises 50% with a status problem, and paralysis doesn't slow it." },
  raindish: { name: "Rain Dish", desc: "Restores HP in rain." },
  rattled: { name: "Rattled", desc: "Raises Speed when hit by a Bug, Ghost or Dark move, or by Intimidate." },
  reckless: { name: "Reckless", desc: "Moves with recoil are 20% stronger." },
  regenerator: { name: "Regenerator", desc: "Restores 1/3 of its max HP when it switches out." },
  rivalry: { name: "Rivalry", desc: "Deals more damage to the same gender and less to the opposite gender." },
  rockhead: { name: "Rock Head", desc: "Takes no recoil damage." },
  runaway: { name: "Run Away", desc: "Can always flee from wild battles." },
  sandforce: { name: "Sand Force", desc: "Rock, Ground and Steel moves are 30% stronger in a sandstorm. No sandstorm damage." },
  sandrush: { name: "Sand Rush", desc: "Doubles Speed in a sandstorm. No sandstorm damage." },
  sandveil: { name: "Sand Veil", desc: "Harder to hit in a sandstorm. No sandstorm damage." },
  scrappy: { name: "Scrappy", desc: "Normal and Fighting moves hit Ghost types, and Intimidate doesn't affect it." },
  serenegrace: { name: "Serene Grace", desc: "Doubles the chance of moves' added effects." },
  shadowtag: { name: "Shadow Tag", desc: "The foe can't switch out or flee." },
  shedskin: { name: "Shed Skin", desc: "May cure its status problem at the end of each turn (1/3)." },
  sheerforce: { name: "Sheer Force", desc: "Moves with added effects are 30% stronger but lose those effects." },
  shellarmor: { name: "Shell Armor", desc: "Can't be hit by critical hits." },
  shielddust: { name: "Shield Dust", desc: "Blocks the added effects of the foe's moves." },
  skilllink: { name: "Skill Link", desc: "Multi-hit moves always hit five times." },
  sniper: { name: "Sniper", desc: "Critical hits are even stronger." },
  snowcloak: { name: "Snow Cloak", desc: "Harder to hit in hail. No hail damage." },
  solarpower: { name: "Solar Power", desc: "Sp. Atk rises 50% in harsh sunlight, but it loses HP each turn." },
  soundproof: { name: "Soundproof", desc: "Immune to sound-based moves." },
  static: { name: "Static", desc: "Contact with it may paralyze the attacker (30%). Out of battle: Electric Pokémon appear more often." },
  steadfast: { name: "Steadfast", desc: "Raises Speed each time it flinches." },
  stench: { name: "Stench", desc: "Its attacks may make the target flinch (10%). Out of battle: exploring finds items more often." },
  stickyhold: { name: "Sticky Hold", desc: "Its held item can't be taken. Nothing in this game takes items." },
  sturdy: { name: "Sturdy", desc: "Survives a hit that would knock it out from full HP." },
  swarm: { name: "Swarm", desc: "Bug-type moves are 50% stronger when HP is at 1/3 or less." },
  swiftswim: { name: "Swift Swim", desc: "Doubles Speed in rain." },
  synchronize: { name: "Synchronize", desc: "Passes a burn, poison or paralysis back to the foe that caused it." },
  tangledfeet: { name: "Tangled Feet", desc: "Harder to hit while confused." },
  technician: { name: "Technician", desc: "Moves with 60 power or less are 50% stronger." },
  thickfat: { name: "Thick Fat", desc: "Takes half damage from Fire and Ice moves." },
  tintedlens: { name: "Tinted Lens", desc: "\"Not very effective\" moves deal double damage." },
  torrent: { name: "Torrent", desc: "Water-type moves are 50% stronger when HP is at 1/3 or less." },
  toughclaws: { name: "Tough Claws", desc: "Contact moves are 30% stronger." },
  trace: { name: "Trace", desc: "Copies the foe's ability on entry." },
  unaware: { name: "Unaware", desc: "Ignores the foe's stat changes." },
  unburden: { name: "Unburden", desc: "Doubles Speed once its held item is used up." },
  unnerve: { name: "Unnerve", desc: "The foe can't eat berries." },
  vitalspirit: { name: "Vital Spirit", desc: "Can't fall asleep. Out of battle: stronger wild Pokémon appear more often." },
  voltabsorb: { name: "Volt Absorb", desc: "Electric moves heal it instead of hurting it." },
  waterabsorb: { name: "Water Absorb", desc: "Water moves heal it instead of hurting it." },
  waterveil: { name: "Water Veil", desc: "Can't be burned." },
  weakarmor: { name: "Weak Armor", desc: "Physical hits lower its Defense and sharply raise its Speed." },
  wonderskin: { name: "Wonder Skin", desc: "Status moves aimed at it are more likely to miss." },
  // Johto
  superluck: { name: "Super Luck", desc: "Critical hits are more likely." },
  plus: { name: "Plus", desc: "Works with an ally that has Plus or Minus. It has no effect in single battles." },
  sapsipper: { name: "Sap Sipper", desc: "Grass moves raise its Attack instead of hurting it." },
  drizzle: { name: "Drizzle", desc: "Makes it rain for 5 turns on entry." },
  speedboost: { name: "Speed Boost", desc: "Raises its Speed at the end of every turn." },
  prankster: { name: "Prankster", desc: "Its status moves strike earlier (priority +1), but don't work on Dark types." },
  telepathy: { name: "Telepathy", desc: "Dodges its allies' attacks. It has no effect in single battles." },
  lightmetal: { name: "Light Metal", desc: "Halves its weight." },
  contrary: { name: "Contrary", desc: "Stat changes work the other way round: raises lower its stats, and drops raise them." },
  pickpocket: { name: "Pickpocket", desc: "Steals the item of an attacker that makes contact, if it holds nothing." },
  honeygather: { name: "Honey Gather", desc: "Out of battle: may gather Honey after a battle if it holds nothing, and sells it. More often at higher levels." },
  magmaarmor: { name: "Magma Armor", desc: "Can't be frozen." },
  moody: { name: "Moody", desc: "At the end of every turn, one stat rises sharply and another one falls." },
  suctioncups: { name: "Suction Cups", desc: "Can't be dragged out of the battle by moves like Roar." },
  sandstream: { name: "Sand Stream", desc: "Whips up a sandstorm for 5 turns on entry." },
  megasol: { name: "Mega Sol", desc: "Its moves work as if the sunlight were harsh, whatever the weather is." },
  dragonize: { name: "Dragonize", desc: "Normal-type moves become Dragon-type and get 20% stronger." },
  stalwart: { name: "Stalwart", desc: "Its moves go past Substitute, and nothing can draw them to another target." },
};

// Species id → [regular abilities, hidden ability or null, female ratio in eighths (-1 = genderless)].
const SPECIES_ABILITIES = {
  1: [['overgrow'], 'chlorophyll', 1], 2: [['overgrow'], 'chlorophyll', 1], 3: [['overgrow'], 'chlorophyll', 1], 4: [['blaze'], 'solarpower', 1],
  5: [['blaze'], 'solarpower', 1], 6: [['blaze'], 'solarpower', 1], 7: [['torrent'], 'raindish', 1], 8: [['torrent'], 'raindish', 1],
  9: [['torrent'], 'raindish', 1], 10: [['shielddust'], 'runaway', 4], 11: [['shedskin'], null, 4], 12: [['compoundeyes'], 'tintedlens', 4],
  13: [['shielddust'], 'runaway', 4], 14: [['shedskin'], null, 4], 15: [['swarm'], 'sniper', 4], 16: [['keeneye', 'tangledfeet'], 'bigpecks', 4],
  17: [['keeneye', 'tangledfeet'], 'bigpecks', 4], 18: [['keeneye', 'tangledfeet'], 'bigpecks', 4], 19: [['runaway', 'guts'], 'hustle', 4], 20: [['runaway', 'guts'], 'hustle', 4],
  21: [['keeneye'], 'sniper', 4], 22: [['keeneye'], 'sniper', 4], 23: [['intimidate', 'shedskin'], 'unnerve', 4], 24: [['intimidate', 'shedskin'], 'unnerve', 4],
  25: [['static'], 'lightningrod', 4], 26: [['static'], 'lightningrod', 4], 27: [['sandveil'], 'sandrush', 4], 28: [['sandveil'], 'sandrush', 4],
  29: [['poisonpoint', 'rivalry'], 'hustle', 8], 30: [['poisonpoint', 'rivalry'], 'hustle', 8], 31: [['poisonpoint', 'rivalry'], 'sheerforce', 8], 32: [['poisonpoint', 'rivalry'], 'hustle', 0],
  33: [['poisonpoint', 'rivalry'], 'hustle', 0], 34: [['poisonpoint', 'rivalry'], 'sheerforce', 0], 35: [['cutecharm', 'magicguard'], 'friendguard', 6], 36: [['cutecharm', 'magicguard'], 'unaware', 6],
  37: [['flashfire'], 'drought', 6], 38: [['flashfire'], 'drought', 6], 39: [['cutecharm', 'competitive'], 'friendguard', 6], 40: [['cutecharm', 'competitive'], 'frisk', 6],
  41: [['innerfocus'], 'infiltrator', 4], 42: [['innerfocus'], 'infiltrator', 4], 43: [['chlorophyll'], 'runaway', 4], 44: [['chlorophyll'], 'stench', 4],
  45: [['chlorophyll'], 'effectspore', 4], 46: [['effectspore', 'dryskin'], 'damp', 4], 47: [['effectspore', 'dryskin'], 'damp', 4], 48: [['compoundeyes', 'tintedlens'], 'runaway', 4],
  49: [['shielddust', 'tintedlens'], 'wonderskin', 4], 50: [['sandveil', 'arenatrap'], 'sandforce', 4], 51: [['sandveil', 'arenatrap'], 'sandforce', 4], 52: [['pickup', 'technician'], 'unnerve', 4],
  53: [['limber', 'technician'], 'unnerve', 4], 54: [['damp', 'cloudnine'], 'swiftswim', 4], 55: [['damp', 'cloudnine'], 'swiftswim', 4], 56: [['vitalspirit', 'angerpoint'], 'defiant', 4],
  57: [['vitalspirit', 'angerpoint'], 'defiant', 4], 58: [['intimidate', 'flashfire'], 'justified', 2], 59: [['intimidate', 'flashfire'], 'justified', 2], 60: [['waterabsorb', 'damp'], 'swiftswim', 4],
  61: [['waterabsorb', 'damp'], 'swiftswim', 4], 62: [['waterabsorb', 'damp'], 'swiftswim', 4], 63: [['synchronize', 'innerfocus'], 'magicguard', 2], 64: [['synchronize', 'innerfocus'], 'magicguard', 2],
  65: [['synchronize', 'innerfocus'], 'magicguard', 2], 66: [['guts', 'noguard'], 'steadfast', 2], 67: [['guts', 'noguard'], 'steadfast', 2], 68: [['guts', 'noguard'], 'steadfast', 2],
  69: [['chlorophyll'], 'gluttony', 4], 70: [['chlorophyll'], 'gluttony', 4], 71: [['chlorophyll'], 'gluttony', 4], 72: [['clearbody', 'liquidooze'], 'raindish', 4],
  73: [['clearbody', 'liquidooze'], 'raindish', 4], 74: [['rockhead', 'sturdy'], 'sandveil', 4], 75: [['rockhead', 'sturdy'], 'sandveil', 4], 76: [['rockhead', 'sturdy'], 'sandveil', 4],
  77: [['runaway', 'flashfire'], 'flamebody', 4], 78: [['runaway', 'flashfire'], 'flamebody', 4], 79: [['oblivious', 'owntempo'], 'regenerator', 4], 80: [['oblivious', 'owntempo'], 'regenerator', 4],
  81: [['magnetpull', 'sturdy'], 'analytic', -1], 82: [['magnetpull', 'sturdy'], 'analytic', -1], 83: [['keeneye', 'innerfocus'], 'defiant', 4], 84: [['runaway', 'earlybird'], 'tangledfeet', 4],
  85: [['runaway', 'earlybird'], 'tangledfeet', 4], 86: [['thickfat', 'hydration'], 'icebody', 4], 87: [['thickfat', 'hydration'], 'icebody', 4], 88: [['stench', 'stickyhold'], 'poisontouch', 4],
  89: [['stench', 'stickyhold'], 'poisontouch', 4], 90: [['shellarmor', 'skilllink'], 'overcoat', 4], 91: [['shellarmor', 'skilllink'], 'overcoat', 4], 92: [['levitate'], null, 4],
  93: [['levitate'], null, 4], 94: [['cursedbody'], null, 4], 95: [['rockhead', 'sturdy'], 'weakarmor', 4], 96: [['insomnia', 'forewarn'], 'innerfocus', 4],
  97: [['insomnia', 'forewarn'], 'innerfocus', 4], 98: [['hypercutter', 'shellarmor'], 'sheerforce', 4], 99: [['hypercutter', 'shellarmor'], 'sheerforce', 4], 100: [['soundproof', 'static'], 'aftermath', -1],
  101: [['soundproof', 'static'], 'aftermath', -1], 102: [['chlorophyll'], 'harvest', 4], 103: [['chlorophyll'], 'harvest', 4], 104: [['rockhead', 'lightningrod'], 'battlearmor', 4],
  105: [['rockhead', 'lightningrod'], 'battlearmor', 4], 106: [['limber', 'reckless'], 'unburden', 0], 107: [['keeneye', 'ironfist'], 'innerfocus', 0], 108: [['owntempo', 'oblivious'], 'cloudnine', 4],
  109: [['levitate', 'neutralizinggas'], 'stench', 4], 110: [['levitate', 'neutralizinggas'], 'stench', 4], 111: [['lightningrod', 'rockhead'], 'reckless', 4], 112: [['lightningrod', 'rockhead'], 'reckless', 4],
  113: [['naturalcure', 'serenegrace'], 'healer', 8], 114: [['chlorophyll', 'leafguard'], 'regenerator', 4], 115: [['earlybird', 'scrappy'], 'innerfocus', 8], 116: [['swiftswim', 'sniper'], 'damp', 4],
  117: [['poisonpoint', 'sniper'], 'damp', 4], 118: [['swiftswim', 'waterveil'], 'lightningrod', 4], 119: [['swiftswim', 'waterveil'], 'lightningrod', 4], 120: [['illuminate', 'naturalcure'], 'analytic', -1],
  121: [['illuminate', 'naturalcure'], 'analytic', -1], 122: [['soundproof', 'filter'], 'technician', 4], 123: [['swarm', 'technician'], 'steadfast', 4], 124: [['oblivious', 'forewarn'], 'dryskin', 8],
  125: [['static'], 'vitalspirit', 2], 126: [['flamebody'], 'vitalspirit', 2], 127: [['hypercutter', 'moldbreaker'], 'moxie', 4], 128: [['intimidate', 'angerpoint'], 'sheerforce', 0],
  129: [['swiftswim'], 'rattled', 4], 130: [['intimidate'], 'moxie', 4], 131: [['waterabsorb', 'shellarmor'], 'hydration', 4], 132: [['limber'], 'imposter', -1],
  133: [['runaway', 'adaptability'], 'anticipation', 1], 134: [['waterabsorb'], 'hydration', 1], 135: [['voltabsorb'], 'quickfeet', 1], 136: [['flashfire'], 'guts', 1],
  137: [['trace', 'download'], 'analytic', -1], 138: [['swiftswim', 'shellarmor'], 'weakarmor', 1], 139: [['swiftswim', 'shellarmor'], 'weakarmor', 1], 140: [['swiftswim', 'battlearmor'], 'weakarmor', 1],
  141: [['swiftswim', 'battlearmor'], 'weakarmor', 1], 142: [['rockhead', 'pressure'], 'unnerve', 1], 143: [['immunity', 'thickfat'], 'gluttony', 1], 144: [['pressure'], 'snowcloak', -1],
  145: [['pressure'], 'static', -1], 146: [['pressure'], 'flamebody', -1], 147: [['shedskin'], 'marvelscale', 4], 148: [['shedskin'], 'marvelscale', 4],
  149: [['innerfocus'], 'multiscale', 4], 150: [['pressure'], 'unnerve', -1], 151: [['synchronize'], null, -1],
  // Johto
  152: [['overgrow'], 'leafguard', 1], 153: [['overgrow'], 'leafguard', 1], 154: [['overgrow'], 'leafguard', 1], 155: [['blaze'], 'flashfire', 1],
  156: [['blaze'], 'flashfire', 1], 157: [['blaze'], 'flashfire', 1], 158: [['torrent'], 'sheerforce', 1], 159: [['torrent'], 'sheerforce', 1],
  160: [['torrent'], 'sheerforce', 1], 161: [['runaway', 'keeneye'], 'frisk', 4], 162: [['runaway', 'keeneye'], 'frisk', 4], 163: [['insomnia', 'keeneye'], 'tintedlens', 4],
  164: [['insomnia', 'keeneye'], 'tintedlens', 4], 165: [['swarm', 'earlybird'], 'rattled', 4], 166: [['swarm', 'earlybird'], 'ironfist', 4], 167: [['swarm', 'insomnia'], 'sniper', 4],
  168: [['swarm', 'insomnia'], 'sniper', 4], 169: [['innerfocus'], 'infiltrator', 4], 170: [['voltabsorb', 'illuminate'], 'waterabsorb', 4], 171: [['voltabsorb', 'illuminate'], 'waterabsorb', 4],
  172: [['static'], 'lightningrod', 4], 173: [['cutecharm', 'magicguard'], 'friendguard', 6], 174: [['cutecharm', 'competitive'], 'friendguard', 6], 175: [['hustle', 'serenegrace'], 'superluck', 1],
  176: [['hustle', 'serenegrace'], 'superluck', 1], 177: [['synchronize', 'earlybird'], 'magicbounce', 4], 178: [['synchronize', 'earlybird'], 'magicbounce', 4], 179: [['static'], 'plus', 4],
  180: [['static'], 'plus', 4], 181: [['static'], 'plus', 4], 182: [['chlorophyll'], 'healer', 4], 183: [['thickfat', 'hugepower'], 'sapsipper', 4],
  184: [['thickfat', 'hugepower'], 'sapsipper', 4], 185: [['sturdy', 'rockhead'], 'rattled', 4], 186: [['waterabsorb', 'damp'], 'drizzle', 4], 187: [['chlorophyll', 'leafguard'], 'infiltrator', 4],
  188: [['chlorophyll', 'leafguard'], 'infiltrator', 4], 189: [['chlorophyll', 'leafguard'], 'infiltrator', 4], 190: [['runaway', 'pickup'], 'skilllink', 4], 191: [['chlorophyll', 'solarpower'], 'earlybird', 4],
  192: [['chlorophyll', 'solarpower'], 'earlybird', 4], 193: [['speedboost', 'compoundeyes'], 'frisk', 4], 194: [['damp', 'waterabsorb'], 'unaware', 4], 195: [['damp', 'waterabsorb'], 'unaware', 4],
  196: [['synchronize'], 'magicbounce', 1], 197: [['synchronize'], 'innerfocus', 1], 198: [['insomnia', 'superluck'], 'prankster', 4], 199: [['oblivious', 'owntempo'], 'regenerator', 4],
  200: [['levitate'], null, 4], 201: [['levitate'], null, -1], 202: [['shadowtag'], 'telepathy', 4], 203: [['innerfocus', 'earlybird'], 'sapsipper', 4],
  204: [['sturdy'], 'overcoat', 4], 205: [['sturdy'], 'overcoat', 4], 206: [['serenegrace', 'runaway'], 'rattled', 4], 207: [['hypercutter', 'sandveil'], 'immunity', 4],
  208: [['rockhead', 'sturdy'], 'sheerforce', 4], 209: [['intimidate', 'runaway'], 'rattled', 6], 210: [['intimidate', 'quickfeet'], 'rattled', 6], 211: [['poisonpoint', 'swiftswim'], 'intimidate', 4],
  212: [['swarm', 'technician'], 'lightmetal', 4], 213: [['sturdy', 'gluttony'], 'contrary', 4], 214: [['swarm', 'guts'], 'moxie', 4], 215: [['innerfocus', 'keeneye'], 'pickpocket', 4],
  216: [['pickup', 'quickfeet'], 'honeygather', 4], 217: [['guts', 'quickfeet'], 'unnerve', 4], 218: [['magmaarmor', 'flamebody'], 'weakarmor', 4], 219: [['magmaarmor', 'flamebody'], 'weakarmor', 4],
  220: [['oblivious', 'snowcloak'], 'thickfat', 4], 221: [['oblivious', 'snowcloak'], 'thickfat', 4], 222: [['hustle', 'naturalcure'], 'regenerator', 6], 223: [['hustle', 'sniper'], 'moody', 4],
  224: [['suctioncups', 'sniper'], 'moody', 4], 225: [['vitalspirit', 'hustle'], 'insomnia', 4], 226: [['swiftswim', 'waterabsorb'], 'waterveil', 4], 227: [['keeneye', 'sturdy'], 'weakarmor', 4],
  228: [['earlybird', 'flashfire'], 'unnerve', 4], 229: [['earlybird', 'flashfire'], 'unnerve', 4], 230: [['swiftswim', 'sniper'], 'damp', 4], 231: [['pickup'], 'sandveil', 4],
  232: [['sturdy'], 'sandveil', 4], 233: [['trace', 'download'], 'analytic', -1], 234: [['intimidate', 'frisk'], 'sapsipper', 4], 235: [['owntempo', 'technician'], 'moody', 4],
  236: [['guts', 'steadfast'], 'vitalspirit', 0], 237: [['intimidate', 'technician'], 'steadfast', 0], 238: [['oblivious', 'forewarn'], 'hydration', 8], 239: [['static'], 'vitalspirit', 2],
  240: [['flamebody'], 'vitalspirit', 2], 241: [['thickfat', 'scrappy'], 'sapsipper', 8], 242: [['naturalcure', 'serenegrace'], 'healer', 8], 243: [['pressure'], 'innerfocus', -1],
  244: [['pressure'], 'innerfocus', -1], 245: [['pressure'], 'innerfocus', -1], 246: [['guts'], 'sandveil', 4], 247: [['shedskin'], null, 4],
  248: [['sandstream'], 'unnerve', 4], 249: [['pressure'], 'multiscale', -1], 250: [['pressure'], 'regenerator', -1], 251: [['naturalcure'], null, -1],
};

// A Mega form's ability, by PokeAPI form id (see MEGA_FORMS).
const MEGA_ABILITY = {
  10033: 'thickfat', 10034: 'toughclaws', 10035: 'drought', 10036: 'megalauncher', 10037: 'trace', 10038: 'shadowtag', 10039: 'parentalbond', 10040: 'aerilate', 10041: 'moldbreaker', 10042: 'toughclaws', 10043: 'steadfast', 10044: 'insomnia', 10071: 'shellarmor', 10073: 'noguard', 10090: 'adaptability',
  10278: 'magicbounce', 10279: 'innardsout', 10280: 'hugepower', 10281: 'multiscale', 10304: 'electricsurge', 10305: 'noguard',
  // Johto
  10282: 'megasol', 10283: 'dragonize', 10045: 'moldbreaker', 10072: 'sandforce', 10046: 'technician', 10047: 'skilllink', 10284: 'stalwart', 10048: 'solarpower', 10049: 'sandstream',
};

// Abilities that Mold Breaker ignores (the target's defensive abilities).
const BREAKABLE = new Set(['battlearmor', 'bigpecks', 'clearbody', 'damp', 'dryskin', 'filter', 'flashfire', 'friendguard',
  'hypercutter', 'illuminate', 'immunity', 'innerfocus', 'insomnia', 'keeneye', 'leafguard', 'levitate', 'lightningrod', 'limber',
  'magicbounce', 'marvelscale', 'multiscale', 'oblivious', 'overcoat', 'owntempo', 'sandveil', 'shellarmor', 'shielddust', 'snowcloak',
  'soundproof', 'stickyhold', 'sturdy', 'tangledfeet', 'thickfat', 'unaware', 'vitalspirit', 'voltabsorb', 'waterabsorb',
  'waterveil', 'wonderskin', 'contrary', 'lightmetal', 'magmaarmor', 'sapsipper', 'suctioncups', 'telepathy']);
// Abilities Trace can't copy.
const UNTRACEABLE = new Set(['trace', 'imposter', 'neutralizinggas']);
// Hidden abilities show up in 1 of 50 wild Pokémon.
const HIDDEN_ABILITY_PCT = 2;

// A Pokémon's ability slot is 0 or 1 (regular) or 'H' (hidden); it keeps the slot when it evolves.
function abilityOf(mon) {
  if (mon._mega) return MEGA_ABILITY[MEGA_FORMS[mon._mega].form];
  const [reg, hidden] = SPECIES_ABILITIES[mon.id];
  if (mon.ability === 'H' && hidden) return hidden;
  return reg[mon.ability === 1 && reg[1] ? 1 : 0];
}
function rollAbilitySlot(id, hiddenPct = HIDDEN_ABILITY_PCT) {
  const [reg, hidden] = SPECIES_ABILITIES[id];
  if (hidden && RNG.chance(hiddenPct)) return 'H';
  return reg.length > 1 ? RNG.int(0, 1) : 0;
}
function rollGender(id) {
  const g = SPECIES_ABILITIES[id][2];
  if (g < 0) return null;
  return RNG.next() * 8 < g ? 'F' : 'M';
}
const GENDER_SIGN = { M: '♂', F: '♀' };

// Gym leaders, the Elite Four and the Champion use these abilities (by species), see bossAbility.
const BOSS_ABILITY = {
  3: 'chlorophyll', 6: 'blaze', 9: 'torrent', 18: 'keeneye', 24: 'intimidate', 25: 'lightningrod', 26: 'static',
  31: 'sheerforce', 34: 'sheerforce', 42: 'innerfocus', 45: 'effectspore', 49: 'tintedlens', 51: 'arenatrap',
  58: 'intimidate', 59: 'intimidate', 64: 'magicguard', 65: 'magicguard', 68: 'noguard', 71: 'chlorophyll', 74: 'sturdy',
  77: 'flashfire', 78: 'flashfire', 80: 'regenerator', 87: 'thickfat', 89: 'poisontouch', 91: 'skilllink', 93: 'levitate',
  94: 'cursedbody', 95: 'sturdy', 100: 'static', 103: 'chlorophyll', 106: 'reckless', 107: 'ironfist', 109: 'levitate',
  110: 'levitate', 111: 'rockhead', 112: 'rockhead', 114: 'regenerator', 120: 'naturalcure', 121: 'analytic',
  122: 'filter', 124: 'dryskin', 130: 'intimidate', 131: 'waterabsorb', 142: 'rockhead', 143: 'thickfat',
  148: 'marvelscale', 149: 'multiscale',
  // Ace Trainers, Professor Oak and Red
  36: 'magicguard', 55: 'cloudnine', 62: 'waterabsorb', 73: 'clearbody', 76: 'sturdy', 97: 'insomnia', 101: 'static', 115: 'scrappy',
  123: 'technician', 125: 'static', 126: 'flamebody', 127: 'moxie', 128: 'intimidate', 134: 'waterabsorb', 135: 'voltabsorb',
  136: 'flashfire', 141: 'battlearmor',
  // Johto
  154: 'overgrow', 157: 'blaze', 162: 'frisk', 164: 'tintedlens', 168: 'swarm', 169: 'infiltrator', 171: 'voltabsorb', 176: 'serenegrace',
  178: 'magicbounce', 181: 'static', 182: 'chlorophyll', 184: 'hugepower', 185: 'rockhead', 186: 'waterabsorb', 189: 'chlorophyll', 193: 'speedboost',
  195: 'waterabsorb', 196: 'magicbounce', 197: 'innerfocus', 198: 'superluck', 199: 'regenerator', 200: 'levitate', 203: 'sapsipper', 205: 'sturdy',
  207: 'hypercutter', 208: 'sturdy', 210: 'intimidate', 211: 'intimidate', 212: 'technician', 213: 'sturdy', 214: 'moxie', 215: 'innerfocus',
  217: 'guts', 219: 'flamebody', 221: 'thickfat', 226: 'waterabsorb', 227: 'sturdy', 229: 'flashfire', 230: 'sniper', 232: 'sturdy',
  233: 'download', 234: 'intimidate', 237: 'intimidate', 241: 'thickfat', 242: 'naturalcure', 248: 'sandstream',
};
// Older Pokémon that only have a fixed ability from a later region on, by that region's number. In the list above they would
// change the bosses and the Tower of the regions before it.
const LATER_BOSS_ABILITY = { 2: {
  11: 'shedskin', 12: 'tintedlens', 14: 'shedskin', 15: 'swarm', 16: 'keeneye', 17: 'keeneye', 22: 'keeneye', 35: 'magicguard', 40: 'competitive',
  57: 'defiant', 81: 'sturdy', 82: 'sturdy', 86: 'thickfat', 92: 'levitate', 108: 'cloudnine',
} };
// gen: the region's number (regions.js). null: the ability is rolled like a wild Pokémon's.
const bossAbility = (id, gen = 1) => BOSS_ABILITY[id] || Object.keys(LATER_BOSS_ABILITY).filter((g) => g <= gen).map((g) => LATER_BOSS_ABILITY[g][id]).find(Boolean) || null;
// The slot that gives a species a given ability (or null).
function abilitySlotFor(id, ability) {
  const [reg, hidden] = SPECIES_ABILITIES[id];
  if (reg[0] === ability) return 0;
  if (reg[1] === ability) return 1;
  return hidden === ability ? 'H' : null;
}
