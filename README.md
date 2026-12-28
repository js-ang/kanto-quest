# Kanto Quest

A turn-based Pokémon game in the browser with all 151 Kanto Pokémon.

## Play
**Play online: https://js-ang.github.io/kanto-quest/**

Or open `index.html` in a browser. You need an internet connection, because sprites load from PokeAPI and the fonts come from Google Fonts. Progress saves automatically to your browser's localStorage.

## Features
- All 151 Kanto Pokémon with real base stats, types and evolutions (by level, by stone, and by level 36–40 for the four trade evolutions)
- 18-type effectiveness chart (Gen 6+ rules, with the Fairy type), STAB, critical hits, physical/special split, and status conditions (burn, poison, paralysis, sleep, freeze)
- Modern damage formula based on level, attack/defense stats, move power, type matchups and a random roll
- Choice of starter: Bulbasaur, Charmander or Squirtle
- 14 locations unlocked by badges. Encounter rarity drops as base stat total rises, and a legendary is always the rarest encounter in its location.
- Catching with Poké, Great, Ultra and Master Balls. Strong Pokémon have lower catch rates.
- Route trainers, 8 gym leaders, the Elite Four, and the Champion. Trainers read the battle: they switch to a better matchup, heal with the one item they carry, finish you off with priority moves, and only react to moves you have shown them
- XP and leveling, move learning, a move reminder, Pokédex, PC storage and a Poké Mart
- A level cap 2 levels above each gym leader's ace, plus optional ways to level faster: a Fast XP switch, the Exp. Share, Lucky Eggs, XP Candies, the Training Grounds and rare lucky Chansey
- Battle gimmicks, one per battle: Mega Evolution, Z-Moves, Dynamax and Terastallization. Gym leaders hand out the key items (Misty, Erika, Sabrina, Giovanni), Mega Stones and Z-Crystals come from gyms, the Elite Four, the Poké Mart and special challenge trainers in each area, and bosses use gimmicks against you once you've unlocked them
- Abilities: all 119 abilities of the Kanto Pokémon and their Mega forms, from the latest games, with hidden abilities in 1 of 50 wild Pokémon. Some abilities also work outside battle (Pickup, Static, Intimidate and more). The Ability Capsule and Ability Patch change them
- Genders, 32 held berries, confusion, infatuation, multi-hit moves and Disable
- Weather (sun, rain, sandstorm, hail) and terrains (Electric, Grassy, Psychic, Misty), set by Max Moves and Z-Moves
- Black 2-style battles: animated Black/White sprites (Mega forms included), your Pokémon drawn big in the bottom-left, glass HP boxes, pixel-art Poké, Great, Ultra and Master Balls, drawn backdrops for each area, trainer intros, send-outs and catches, and type-based move effects
- A night city look for the title screen and menus, with animated Black/White sprites everywhere

## Code layout
- `js/data/`: type chart, Pokémon, moves and learnset generator, gimmicks (Mega forms, Z-Moves, Max Moves, weather, terrain), abilities and genders, world data (locations, gyms, challenges, items)
- `js/engine/`: core helpers (stats, XP, encounters, catching) and the battle engine
- `js/ui/`: shared UI and modals, battle screen, hub screens

## Test
`node tests/engine-test.js` checks the data, encounter rarity and 1,500 random battles.
