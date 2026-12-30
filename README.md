# Champion's Journey

A turn-based Pokémon game in the browser with all 151 Kanto Pokémon.

## Play
**Play online: https://js-ang.github.io/kanto-quest/**

Or open `index.html` in a browser. Opened as a file, it needs an internet connection for the sprites (from PokeAPI) and the fonts (from Google Fonts). Progress saves automatically in your browser. Sign up or log in to continue it on another device.

## Features
- All 151 Kanto Pokémon with real base stats, types and evolutions (by level, by stone, and by level 36–40 for the four trade evolutions)
- 18-type effectiveness chart (Gen 6+ rules, with the Fairy type), STAB, critical hits, physical/special split, and status conditions (burn, poison, bad poison, paralysis, sleep, freeze)
- Modern damage formula based on level, attack/defense stats, move power, type matchups and a random roll
- Choice of starter: Bulbasaur, Charmander or Squirtle
- 14 locations unlocked by badges. Wild Pokémon are Common, Uncommon, Rare or Very Rare (starters and Dratini, 1% each). Most evolved ones can only be had by evolving
- Catching with Poké, Great, Ultra and Master Balls. Strong Pokémon have lower catch rates.
- Route trainers, 8 gym leaders, the Elite Four, and the Champion. Trainers read the battle: they switch to a better matchup, heal with the one item they carry, finish you off with priority moves, and only react to moves you have shown them
- Gym rematches as often as you like: leaders grow with your level cap and get smarter with your badges. Once you're the Champion, each has six fully evolved Lv 90 Pokémon with moves for every matchup
- An Auto heal switch: on, your team is healed after every battle; off, you get by with items
- Legendaries you have to earn: once you're the Champion, beat three Ace Trainers in a row, without healing in between, for one chance to catch each. They plan ahead and are stronger than the Champion. Professor Oak himself stands before Mew, once you have caught the other 150
- A Battle Tower for the Champion: an endless streak at Lv 50 against ever stronger trainers, with a boss every 7th battle. Battle Points buy items you can't get anywhere else, such as Leftovers and the Life Orb, and long streaks earn prizes and a title
- Every Pokémon's real level-up moves from its latest game (Scarlet/Violet, else Sword/Shield, else Let's Go), including evolution moves
- 475 moves that work as in the games: two-turn moves, recharging, Outrage, U-turn and Baton Pass, entry hazards, screens, Substitute, Protect, Taunt, Encore, Leech Seed, Toxic, weight and speed based power, and many more
- 462 reusable TMs, colored by type: all 229 from Scarlet/Violet, and one for every other move except signature moves. Each Gym Leader gives one and the Poké Mart sells the rest. The Mart and your Bag, also in battle, have categories that open with a tap, and a search
- Every move button in battle shows how effective the move is against the Pokémon you're facing
- A description for every move, with the exact numbers: how much a stat goes up, how power depends on weight or Speed, what a burn does. In battle, tap a move to read a short one and Details for the rest (tap the move again to use it). The full text is also in the party, when learning moves, in the Pokédex and on TMs
- Natures, IVs and EVs as in the real games, shown on every Pokémon's card. Defeated Pokémon give EVs, and the Poké Mart sells vitamins, EV-lowering berries, Power items, Mints and Bottle Caps to change them. Gym leaders and the League train their Pokémon too
- XP and leveling, move learning, a move reminder and a Poké Mart
- PC storage on the same screen as your party: tap two Pokémon to swap them, or open the details of any Pokémon you caught. Search the box, filter it by type, sort it by Pokédex number, and see who holds an item
- An easy mode: switch Pokémon each time you defeat one of a trainer's Pokémon
- Stat changes shown in the HP boxes, with a list of all of them when you tap a box. Your own box also shows your Pokémon's six stats as they are at that moment
- The official art of the 8 Kanto badges, and an animated evolution scene
- A Pokédex that tells where to get every Pokémon or what it evolves from, even before you've seen it. For each Pokémon you catch it also shows its moves (level-up and TMs), its whole evolution family, and its Mega forms with their stats and where to get the stone
- A level cap 2 levels above each gym leader's ace, plus optional ways to level faster: a Fast XP switch, the Exp. Share, Lucky Eggs and the Training Grounds
- Battle gimmicks, one per battle: Mega Evolution (21 forms, including the new Megas for Raichu, Clefable, Victreebel, Starmie and Dragonite), Z-Moves, Dynamax (with all 12 Kanto Gigantamax forms and their G-Max Moves, after Max Soup from the Poké Mart) and Terastallization (a crystal body with the type's jewel on its head). Gym leaders hand out the key items (Misty, Erika, Sabrina, Giovanni), Mega Stones and Z-Crystals come from gyms, the Elite Four, the Poké Mart and special challenge trainers in each area, and bosses use gimmicks against you once you've unlocked them
- Forfeit any trainer battle from the battle menu (it counts as a loss)
- Abilities: all 123 abilities of the Kanto Pokémon and their Mega forms, from the latest games, with hidden abilities in 1 of 50 wild Pokémon. Some abilities also work outside battle (Pickup, Static, Intimidate and more). The Ability Capsule and Ability Patch change them
- Genders, 32 held berries, confusion, infatuation and other battle effects
- Weather (sun, rain, sandstorm, hail, snow) and terrains (Electric, Grassy, Psychic, Misty), set by moves, abilities, Max Moves and Z-Moves. Tap the label in the battle scene to see everything active (also Trick Room, Reflect, Spikes and more), what it does and how many turns are left
- Black 2-style battles: animated Black/White sprites (Mega forms included), your Pokémon drawn big in the bottom-left, glass HP boxes, Gen 4-style Poké, Great, Ultra and Master Balls that roll through the air, a pixel-art stage with gentle movement for every place, gym and League room, trainer intros, send-outs and catches
- An animation for every move, with sounds you can turn off. Max Moves and G-Max Moves have big ones of their own, and all 22 Z-Moves have a full scene, which a tap skips
- A full scene for every Mega Evolution, Terastallization, Dynamax and Gigantamax, with a finish of its own for each form
- Pokémon come out of the ball you caught them in, and trainers use better balls later in the game
- Full-screen battles on phones: scene above the buttons when upright, scene beside the buttons when sideways
- Phone-friendly menus: the tabs sit at the bottom of the screen, and the Party, Bag and Poké Mart pages fold
- A night city look for the title screen and menus, with animated Black/White sprites everywhere
- Optional accounts (email and password) that keep your progress in step between devices, and let you choose if two devices have different progress
- English and Simplified Chinese (简体中文), with a button on the title screen and in the top bar. Pokémon, moves, abilities and items use their official Chinese names

## Code layout
- `js/data/`: type chart, Pokémon, moves and their descriptions, learnsets and TMs, gimmicks (Mega forms, Z-Moves, Max Moves, weather, terrain), abilities and genders, world data (locations, gyms, challenges, items)
- `js/engine/`: core helpers (stats, XP, encounters, catching) and the battle engine (`battle.js`, with move effects in `battle-moves.js` and the trainer AI in `battle-ai.js` and `battle-smart.js`), and the Battle Tower's rules and opponents (`tower.js`)
- `js/i18n/`: the language switch, and the Chinese texts, names and descriptions
- `js/fx/`: the animations of moves and changes of form, and their sounds
- `js/ui/`: shared UI and modals, accounts, battle screen, hub screens, the Battle Tower

## Test
`node tests/engine-test.js` checks the data, move descriptions, encounter rarity, 1,500 random battles, the Battle Tower and the Chinese translation.

`node tests/fx-test.js` checks the animations of moves and changes of form.

`node tests/region-test.js` checks that Kanto stays the same when regions are added, and plays a journey to a made-up region.

`node tests/account-test.js` checks accounts and syncing between devices, with a stand-in for Firebase.
