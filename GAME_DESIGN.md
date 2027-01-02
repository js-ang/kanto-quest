# Champion's Journey: Game Design Reference

This file describes the whole game: the flow, every system, and the exact rules and numbers the code uses. Read it before adding a new region so the new content matches Kanto's rules and balance. **When the user says "build (region name)", start with §22.** Update it whenever a rule or number changes.

Contents:
1. Game flow
2. Pokémon data
3. Stats, experience and evolution
4. Moves and learnsets
5. The world: locations and encounters
6. Trainers, gyms, the League and challenges
7. Catching
8. Items, the Poké Mart and money
9. The battle engine
10. Status conditions and volatile effects
11. Weather and terrain
12. Battle gimmicks
13. Abilities
14. Berries
15. Enemy AI
16. Saving
17. Battle presentation
18. Code map
19. Tests and balance targets
20. New-region checklist
21. Decisions already made
22. Building a region

---

## 1. Game flow

1. **Title screen.** Continue (if a save exists) or New Game. New Game asks before erasing an existing save. An **English / 中文** button switches the language (§17). **Log in** opens the account window (§16); playing without an account always works. **Guide** opens the player guide (§17).
2. **Starter.** Bulbasaur, Charmander or Squirtle at Lv 5. The starter has strong IVs (20–31) and never gets its hidden ability. Professor Oak also gives **5 Poké Balls, 3 Potions and ₽3,000**. In a new game (not at the start of a journey) the same window points to the Guide button.
3. **The hub.** Everything else happens from the hub, which has these tabs:
   - **Explore**: pick an unlocked location, then walk through the grass (a wild battle or a found item), fight the route trainers, or take on the special challenges.
   - **Gyms**: the next gym (gym *n*, 0-based, needs *n* badges), and rematches with every leader you've beaten (§6).
   - **Party**: up to 6 Pokémon. The first healthy one leads. From here you can reorder, use the Move Reminder (free), give, move and take held items (§8), or send a Pokémon to the PC. Tap one of a Pokémon's moves to read what it does.
   - **PC** (unlimited storage, `pcTab` and `ACT.pcpick`): the party and the box on one screen. Tap a Pokémon, then another one, and they trade places (this also reorders the party). Tap an empty party slot or "Put in the box" to just move it; tap the same one again to cancel. A held item shows as a small picture in the corner of its Pokémon (`heldPic`). The box has a search (name or Pokédex number), a type filter, an order (box or Pokédex) and a **Holding an item** button that shows only Pokémon that hold one (`ui.pcHeld`). They all work together, and only change what `pcBox` shows, never `S.pc` itself. A move that would leave no healthy Pokémon in the party is refused. The party stays in view while the box scrolls. While a Pokémon is picked, a **Details** button opens a window with everything its party card shows (`monCard` with `look`), to read only (`ACT.pcinfo`). For a Pokémon in the box that holds an item, **Take item** beside it puts the item in the Bag.
     - **Release** (`releaseMons`, December 2026): beside Details, for the picked Pokémon of the box or the party. A window asks first, with Cancel in front. It's gone for good, what it held goes to the Bag, and the Pokédex keeps it as caught. **Release several** (`ACT.freemode`, `ui.pcFree`), next to the box's filters, marks any number in the box with a tap each, also across searches and filters, and asks once with the whole list.
     - It can't release the party's last healthy Pokémon, nor a legendary (`keptForGood`), because those can only be caught once. Tapping one says why.
   - **Bag**, **Pokédex** (seen/caught, below), **Poké Mart**.
   - **Pokédex pages** (`dexInfo` in `screens.js`): an **unseen** Pokémon's page keeps its name and picture hidden ("???") but shows where to get it, like Habitat below. A **seen** Pokémon has two tabs: Info, with its silhouette, types, rarity, catch rate, base total and base stats, and Habitat. A **caught** Pokémon's page has four tabs, and a fifth if it has a Mega or Primal form or is Deoxys:
     - **Info:** the same stats, with its sprite.
     - **Moves** (`dexMoves`): its level-up list ("Evo" for evolution moves), then every TM it can learn, with type, category, power and accuracy. TMs you own are marked "Owned". Tap a move to read what it does.
     - **Habitat** (`dexHabitat`): what it evolves from and how, back to the first of its family (`dexFrom`; tap one to open its page, unseen ones are "???"), or that it can only be had by evolving. Then each location where it appears, with its normal encounter chance (no lead-ability effects) and its level range there (after `fitLevel`). Locked places show what opens them. For a legendary it says which trainers to beat, where, and its level.
     - **Evolution** (`dexEvolution`): the whole family as a tree with sprites, arrows and how each step happens (level or stone). Caught members show in full, seen ones as a silhouette with their name, unseen ones as a silhouette with "???". Tapping a seen member opens its page.
     - **Mega** (`dexMega`): each Mega form's picture, types, ability, stats with ▲ and ▼ against the normal form, and where its Mega Stone comes from (`stoneSource`). Rayquaza's says that it needs Dragon Ascent instead of a stone. The tab is called Primal for Kyogre and Groudon. Megas don't count toward the region's total.
     - **Forms** (`dexForms`; `dexForm` is also behind the Mega tab): Deoxys's Formes, Rotom's appliances (with the move each knows), Shaymin's Sky Forme, the Origin Formes, Wormadam's cloaks, the Therian Formes, White and Black Kyurem, Darmanitan's Zen Mode, Meloetta's Pirouette Forme and Keldeo's Resolute Form in the same way, each with the item, move or ability it needs. Arceus has a grid of its 17 types with their Plates instead, because only the type changes, and Genesect one of its four Drives.
   - **Explore has two strips across the top**, on computers and phones: the regions' tabs (journeys, below), and the places every region has: the Training Grounds, the region's signature place (§5; the Nugget Bridge Challenge in Kanto), the Battle Tower (§6) and the Tera Den (§5). A strip that doesn't fit scrolls sideways by swipe or mouse wheel, and fades out on the side where it goes on. Below them, a side bar has only the places of the region you're in.
     - **On computers and tablets** the side bar stays in view next to the page of the place, and only its list scrolls.
     - **On phones, upright and sideways,** the list is a third strip. Nothing on the page may scroll up and down by itself there: a sideways phone is so low that a list inside the page gets cut off.
     - Each strip (`data-strip`) keeps its scroll position, and where you are is always in view (`startStrip`). Tapping a place only redraws its page (`ACT.loc`).
   - **The page of a place** has a note that the chances don't include the lead Pokémon's ability (§5). The page groups the Pokémon by rarity, with each group's share of the encounters.
   - The top bar has **Fast XP** (an on/off switch, §3), **Easy mode** (an on/off switch, §9), **Auto heal** (an on/off switch, see below), **Save**, the account button (§16), **Guide** (§17) and the **English / 中文** button. It also shows the current **level cap**.
   - **Auto heal** (`S.autoHeal`, `ACT.autoheal`) replaced the Pokémon Center. It starts on, also for older saves.
     - **On:** the team is fully healed (HP, PP and status) after every battle, and so is a Pokémon you catch. `teamReady` also heals before a battle, for hurt Pokémon taken from the PC.
     - **Off:** only items heal, plus the heals that come with losing a battle, the League and the legendaries.
     - Switching it on always heals the team right away.
4. **Progress.** Each badge unlocks new locations, Mart items and Pickup items. Gym rewards hand out the gimmick key items.
5. **The Pokémon League** opens at 8 badges: the Elite Four plus the Champion, 5 battles in a row. Your team is fully healed between battles, and one loss sends you back to the start. After a win you can "Defend your title" again, against Lv 90 teams (§6).
6. **After the Champion.** The first win gives a **Master Ball** and opens **Cerulean Cave** (champion-only). The Ace Trainers who guard the legendaries can be challenged from then on, and Professor Oak once the other 150 are caught. In Johto the same goes for **Mt. Silver**, its Ace Trainers, and Red once the other 130 are caught. The **Battle Tower** opens too (§6).
7. **Journeys** (`js/ui/journey.js`, rules in §22). The Champion of the newest region can start a journey in the next one. While the game has only one region, nothing of this shows.
   - **Region tabs** (`regionTabs`) are Explore's first strip. The gold one is where you are. Tapping a finished region travels there at once, so the list, badges and Pokédex change with it. The one you can start a journey in is marked "New". A locked one only says why (`regionLock`) and doesn't show its places.
   - **Starting** (`startJourney`) asks first (`askJourney`), then shows the region's three starters. Going back is possible until one is picked. The party, PC, Bag and money are put away in `S.away`.
   - **The end** (`endJourney`, at the first win against the region's Champion): the old Pokémon go to the PC, and the Bags and the money add up.
   - **Travelling** (`goTo`) between finished regions takes the party, PC, Bag and money along. The badges, Pokédex, beaten trainers, rematches and starter are the region's own.
   - **Pokédex:** one page for each region with its own count (`openRegions`, `dexTab`). A Pokémon counts on the page of every open region it belongs to; during a journey only the new page is open. Places, rarity and evolutions on a page are those of its region. A relative from a later region shows in the Evolution tab once the player has been there.
   - The top bar shows the region's name once the game has more than one.
8. **Losing any battle.** You lose your highest level × 8, 16, 24, 36, 48, 64, 80, 100 or 120, for 0 to 8 badges (`LOSS_PAYOUT`, `lossMoney`), as in the real games, but never more than you have. The whole party is healed. There is no other penalty. The Battle Tower, the signature places (§5), gym rematches and the League once you're the Champion cost nothing (`noLoss` in `startBattle`): losing or forfeiting there leaves your money alone. A lost League run still starts over.

---

## 2. Pokémon data

- `js/data/pokemon.js`. The rows have the form `[name, 'Type1/Type2', HP, Atk, Def, SpA, SpD, Spe, evolution]`. Ids 1–151 (Kanto), 152–251 (Johto), 252–386 (Hoenn), 387–493 (Sinnoh) and 494–649 (Unova) hold the real base stats.
- **Generations** (`REGION_DEX`, `p.gen`): 1 for ids 1–151, 2 for 152–251, 3 for 252–386, 4 for 387–493, 5 for 494–649. A region uses only Pokémon up to its own generation: `preEvoOf(p, gen)` and `evolutionsUpTo(p, gen)` leave out relatives that came later, and `rarityTier`, `rarityOf` and `fitLevel` take the generation too. So Pikachu stays Common in Kanto and becomes Uncommon where Pichu lives. `p.tier` is the tier in the Pokémon's first region.
- **Evolution strings:** `"targetId@level"` or `"targetId@Item Name"`, with several separated by commas (Eevee). `"@20 atk>def"` (also `<` and `=`) adds a condition: Tyrogue becomes Hitmonlee, Hitmonchan or Hitmontop at Lv 20 by comparing its Attack and Defense stats. Its Party card and the Pokédex show which. `"266@7 half1"` is for one half of all Wurmple (`halfOf`): each one is born to become Silcoon or Cascoon, and its Party card shows which. `"292@20 extra"` is a Pokémon that joins: when Nincada evolves, a Shedinja comes too, if there's a free place in the party and a Poké Ball in the Bag, which is used up (as in the official games). `"414@20 male"` and `"475@Dawn Stone male"` (or `female`) are only for that gender (`rightGender`).
- **Trade evolutions are level evolutions:** Kadabra at 36, Machoke, Graveler and Haunter at 40, and Slowpoke→Slowbro at 37.
- **Legendaries:** 144, 145, 146, 150 and 151 in Kanto; 243, 244, 245, 249, 250 and 251 in Johto; 377–386 in Hoenn; 480–493 in Sinnoh; 494 and 638–649 in Unova. Each can be caught once, after its trainers are beaten (§6). The birds and Mewtwo have catch rate 3, Mew has 45 (the official rates). Hoenn's have 3, Rayquaza 45. Sinnoh's have 3, Phione 30, Shaymin 45. Unova's all have 3.
- **`RARE_IDS`** marks hard-to-find species: the starter lines, Farfetch'd, the Hitmons, Lickitung, Chansey, Kangaskhan, Mr. Mime, Scyther, Jynx, Electabuzz, Magmar, Pinsir, Tauros, Lapras, Ditto, the Eeveelutions, Porygon, the fossils, Snorlax and the Dratini line.
  - It only matters for the teams of route trainers (`trainerWeight`: `(300/BST)⁴`, ×0.3 if rare). Wild Pokémon use the tiers below.
- **Catch rate:** the official one of each species (`CATCH_RATES`, from PokeAPI), from 255 (easiest) to 3 (hardest).
- **Rarity** (`rarityTier`, `POKEMON[id].tier`, `rarityOf`): shown in the Pokédex and on every place's page. It sets how often a species is met.

  | Tier | First stages in it |
  |---|---|
  | 0 Common | base total under 330 |
  | 1 Uncommon | base total 330 or more |
  | 2 Rare | `RARE_LINES`: fossils, Snorlax, Lapras, Eevee, Chansey, Ditto, the Safari rares… `RARE_LATER`: Rare only from a later generation on (Tangela from Sinnoh), so a finished region stays the same |
  | 3 Very Rare | `VERY_RARE_LINES`: the starters and Dratini |
  | 4, 5 (label Very Rare) | evolutions of Very Rare Pokémon |

  - **Each evolution is one tier rarer** than what it evolves from.
  - A species with a base total of 520 or more is at least Rare.
  - Legendaries are labelled Legendary and never appear at random.
- **Who lives in the wild** (`wildPool` in `core.js`): only Pokémon that don't evolve from another one. The exceptions are the places with `evolved: true` (Victory Road and Cerulean Cave), which would be almost empty otherwise. Even there, evolutions of the starters, Dratini, Eevee, Omanyte and Kabuto (tier 3 and up) can only be had by evolving. Trainers have evolved Pokémon anywhere: they pick from `locationPool`.
- **How often you meet them** (`wildChances`):
  - **Every Very Rare Pokémon has a 1% chance** in every place where it lives (`VERY_RARE_CHANCE`).
  - The rest is shared **60 Common / 30 Uncommon / 9 Rare** (`RARITY_SHARE`), and evenly within a rarity. If a place lacks one of the three, its share goes to the most common one there.
  - `rares: 15` in the Safari Zone and Cinnabar Mansion: they have so many Rares that a single one would be harder to find than a Very Rare.
- **Abilities and gender:** `SPECIES_ABILITIES[id] = [[regular1, regular2?], hidden|null, femaleEighths]`. The last value is the female share in eighths, or −1 for genderless (see §13).
- **Sprites:** the animated Black/White sprites from PokeAPI (`versions/generation-v/black-white/animated/`, `spriteUrl`) are used everywhere: title screen, menus and battles (§17).
  - **The game has its own copy** of every sprite (649, the other looks in `LOOKS`: Unown's shapes, Castform's and Deoxys's forms, Rotom's appliances, Shaymin's Sky Forme, the Origin Formes, Arceus's 17 types, Burmy's and Wormadam's cloaks, Shellos and Gastrodon from the east, Cherrim in the sun, Darmanitan's Zen Mode, Meloetta's Pirouette Forme, Basculin's blue stripes, the seasons of Deerling and Sawsbuck, the Therian Formes, White and Black Kyurem, Keldeo's Resolute Form, Genesect's four Drives, and the females of Unfezant, Frillish and Jellicent; Megas and Gigantamax forms, front and back) in `img/sprites`, so they load fast and always. When `index.html` is opened as a file, they come from PokeAPI (`REMOTE_SPRITES`) instead, because browsers don't let a page read its own files for the Tera crystals.
  - **Sizes** follow the official heights (`SPRITE_SIZES` in `js/data/sprite-sizes.js`), so an evolution is drawn bigger than what it evolved from, unless its official height is smaller (Gengar 1.5 m, Haunter 1.6 m).
    - `drawnSize` = √(height ÷ 2 m), at least 0.35 and at most 1. It sets the longer side of the Pokémon's body, not of its picture, because many pictures have empty space for their movement.
    - **Menus** (`menuScale`, in `spriteImg`): the share of the box the Pokémon fills. Used in the evolution scene, Pokédex, Party, PC, Hall of Fame and all lists. The title screen and the starter choice show everyone at full size (`full: true`).
    - **Battles** (`battleScale`): a 2 m Pokémon's body is `BATTLE_BODY` (80) sprite pixels long. Mega forms use their own official height (Mega Alakazam, Mega Gengar and Mega Mewtwo Y are a little smaller than before they evolve). Gigantamax forms aren't scaled.
  - **Calm sprites** (`CALM_SPRITES`, files in `img/sprites`): sprites that flashed too much are replaced by calmer copies. Gigantamax Butterfree's wings strobed between white and black; the copy keeps one coloring and the same motion, at 90 ms per frame. Venomoth's front and the back sprites of Beedrill, Seadra, Starmie, Aerodactyl, Ho-Oh, Mega Aerodactyl and Mega Starmie have the original pictures at half speed. So do the back sprites of Yanma and Scizor, and Mega Beedrill's front; the back sprites of Mega Gengar and Mega Gyarados play 1.5 times slower, Mega Scizor's 2.5 times. Venomoth's back plays 3 times slower and Mega Victreebel's back 1.6 times, because both were still over the limit in January 2027. Hoenn's: Beautifly and Dustox play 1.5 times slower, Ninjask 1.7 (its back 2) and Glalie 2.2 (its back 1.5), the back sprites of Masquerain 1.8, Flygon 1.5 and Mega Altaria 2.5, and Mega Glalie 1.6 (front and back). Mega Manectric's mane (back) swapped between yellow and white eleven times in a second; in the copy it glows once, for that second. Sinnoh's: the back sprite of Yanmega plays three times slower, that of Mega Lopunny twice and that of Mega Gallade 1.6 times slower. Origin Palkia's front sprite is cut to its first 36 frames, because at PokeAPI it bursts into pixels and disappears again and again (and the file is broken there). Unova's: Vanilluxe, Eelektross and Klink play 1.5 times slower, Eelektross's back twice.
    - **Flames and lights that swap in place:** Cyndaquil's, Quilava's and Typhlosion's flames changed between a bright and a dark picture up to 20 times a second (front and back). Their body frames are the original ones at the original pace, but each flame picture now stays for 0.3 s from behind and 0.2 s from the front. Lanturn's lights (back) also stay on or off for 0.3 s.
  - **Limit:** no sprite may flash more than 3 times a second over more than 21,824 screen pixels, at the size the game draws it (the web accessibility rule, WCAG 2.3.1). All 649 species, every look in `LOOKS`, the Mega and Primal forms of every region, all 13 Gigantamax forms, and the crystal versions were measured. This limit isn't enough for a small, very fast flame, so there's a second one: no more than about 3,000 screen pixels may flash faster than 4.5 times a second in battle, and flames and lights may not swap between two pictures faster than about 2 times a second. Movement like small beating wings is fine. Johto's Megas needed no calmer copies.
  - **Calm crystals** (`CALM_CRYSTALS` in `tera-sprite.js`): the facets of Venomoth (front and back) and of the back sprites of Gengar, Seaking, Typhlosion, Hitmontop, Pupitar, Dustox and Shelgon, and the front ones of Flygon and Glalie, flickered over the limit, so their crystal versions play at half speed. So do those of Mega Charizard X and Mega Dragonite (front), and of Mega Skarmory and Mega Raichu Y (back). Two that have a slower sprite already need less: Venomoth's back 4/3 and Mega Victreebel's back 1.5 times slower. Sinnoh's: the backs of Vespiquen and Magmortar at half speed, Yanmega (front and back) 1.5 times slower. Unova's: Vanilluxe and the back of Eelektross 1.5 times slower, Eelektross and the back of Swoobat 1.25 times.
  - **Shiny sprites** are in `img/sprites/shiny` and `img/sprites/back/shiny` with the same names, from the same place at PokeAPI (`spriteUrl(id, back, shiny)`). They were adjusted to fit the normal ones, so sizes and head positions count for both:
    - where PokeAPI's picture was cropped differently, the Pokémon was moved to the same spot of the same size of picture
    - every calm sprite has a calm shiny one too: the same pace, the same flames and, for Gigantamax Butterfree, one coloring
    - those in `SHINY_CALM` flashed more than their normal sprite: the backs of Seaking, Ledian, Magmortar, Gigantamax Pikachu and Mega Skarmory play 1.15 to 1.6 times slower, and Mega Mewtwo Y and the backs of Mega Venusaur, Mega Blastoise and Mega Alakazam have the normal sprite's pace. The back of Therian Thundurus plays 1.25 times slower
    - **wrong colors:** PokeAPI's shiny backs of Plusle, Clamperl, Servine, Simisage, Simisear and Simipour had the normal colors, and the normal backs of Cubchoo and Beartic the shiny ones. They were recolored here. The engine test compares every back with its own front
    - all 970, Unova's 316 and the 58 of its other forms were measured with their crystal versions next to the normal ones
  - **Unown's shapes** (`UNOWN_SHAPES`, `mon.shape`): each of the 28 is equally likely when an Unown is made (`createPokemon`). A has no `shape`. They are only looks, with one Pokédex entry, which shows A. `lookOf(mon)` gives the name of a Pokémon's sprite (`201-b`), so use it wherever a Pokémon the player owns or meets is drawn. Transform copies the shape.
  - **Other looks fixed for life** (`SHAPES`, `mon.shape`, each equally likely): Burmy's and Wormadam's Plant, Sandy and Trash Cloak, and Shellos and Gastrodon from the west (pink) or the east (blue). The first look has no `shape`. Evolving keeps it, and Mothim drops Burmy's cloak. Wormadam's Sandy and Trash Cloak have their own types and base stats (`LOOK_DATA`) and their own learnsets and TMs (`learnKey`), so ask `speciesTypes(mon)`, `speciesBase(mon)` and `learnKey(mon)`, not `POKEMON[mon.id]`, about a Pokémon that exists.

---

### Shiny Pokémon (`rollShiny`, `mon.shiny`, January 2027)

- **Odds:** 1 in 4,096 (`SHINY_ODDS`), as in the real games since Generation 6. Only the colors differ, never the stats.
- **Who:** every Pokémon you battle, rolled once in `startBattle`: wild ones, the legendaries, those of the Bug-Catching Contest, and trainers' Pokémon, the Tower and the Tera Den included. The Battle Tent rolls in `tentBattle`, so a Pokémon you trade for keeps its colors. Your first Pokémon of a game or journey is rolled in `newCarried`.
- `createPokemon` never makes one: trainers made from a seed would change.
- **It stays:** through evolution, for a Shedinja left behind, in the copies for the Tower and the Tent, and in every form (Mega, Gigantamax, Deoxys, Rotom, Arceus, Castform, Tera crystal...). Transform copies the colors of its target (`looksShiny`).
- **Shiny Charm** (`shinycharm`, a key item with `passive`): the reward for a region's Pokédex without a gap. It makes the odds three times as good, for wild Pokémon only (the contest and legendaries count as wild). `charmCheck` gives it when the hub shows, also to older saves, but never during a journey. Like all key items it is put away when a journey starts.
- **Shiny Dex:** the second button at the top of the Pokédex tab (`ui.dexShiny`), with a page for each region. Species you have had as a shiny show in color, other seen ones as silhouettes, unseen ones as "?". `markCaught(id, shiny)` fills `dex.shiny`. A tap opens the normal page, with the shiny picture if you have had it.
- **On screen:** a star by its name everywhere (`shinyStar`), stars that twinkle around it each time it comes out in battle (`shinyFx`, `Fx.shiny`), and the filter "Shiny" in the PC.

## 3. Stats, experience and evolution

- **IVs:** 0–31 for each stat. Pokémon made with `strong` get 20–31.
- **Natures** (`NATURES` in `pokemon.js`): the 25 official ones, rolled at random for every Pokémon. 20 raise one stat by 10% and lower another by 10%; 5 change nothing. HP is never affected.
- **EVs** (`mon.evs`): up to 252 in a stat and 510 in total (`MAX_EV`, `MAX_EVS`). 4 EVs are worth 1 point at Lv 100.
  - Each defeated Pokémon gives its species' official EVs (`EV_YIELDS`) to every party Pokémon that hasn't fainted, also at the level cap and at Lv 100 (`gainEvs`). XP boosts don't change them. Catching gives none, as it gives no XP.
  - The stats change right away, also in the middle of a battle. HP moves along with max HP (`updateStats`).
- **Items that change them** (`trainWith` in `screens.js`; prices in §8):
  - **Vitamins** add 10 EVs and **EV-lowering berries** take 10 off; several can be used at once.
  - **Power items** (held) add 8 EVs to their stat for each defeated Pokémon and halve the holder's Speed.
  - **Mints** (`mon.mint`) change which stats grow more and less. The nature keeps its name.
  - **Bottle Caps** (`mon.hyper`) make an IV count as 31, from Lv 50 (`CAP_LEVEL`). The gold one does all six.
- **Shown** on every Pokémon's card (`statsHtml`): the nature with ▲ and ▼, the EV total, and each stat with its IV and EVs. An IV raised by a Bottle Cap is gold.
- **Bosses** (gym leaders, the Elite Four and the Champion; `trainBoss`) have a nature that fits their moves and `18 × badges needed` EVs in each of two stats: their better attacking stat, and Speed (HP if their base Speed is under 80). That's 0 for Brock, 126 for Giovanni and 144 for the League. Everyone else has a random nature and no EVs.
- **Stats:** `floor((floor((2·Base + IV + floor(EV/4))·L/100) + 5)·nature)`, where nature is 1.1, 1 or 0.9. HP uses `floor((2·Base + IV + floor(EV/4))·L/100) + L + 10`.
  - A Mega or Primal form uses its own base stats, and a form that lasts longer than a battle (next point) those in `LOOK_DATA` (`baseOf` in `core.js`, `speciesBase` outside a battle).
  - **Forms that last** (`formOf`): `mon.form` from a key item (`FORM_ITEMS`, with the `ids` it works on: Deoxys, Rotom, Shaymin, the Therian Formes, Kyurem), a form from what it holds (`HELD_FORMS`: Dialga, Palkia, Giratina, Arceus, Genesect), the shape it was met in (`mon.shape`: Unown, cloaks, Shellos, Basculin's stripes, the seasons of Deerling and Sawsbuck), or a move it knows (Keldeo with Secret Sword). Females in `FEMALE_LOOKS` (Unfezant, Frillish, Jellicent) have a sprite of their own. Basculin's shapes also differ in their abilities. `LOOK_DATA` has the types, base stats, weight, height and ability of each where they differ. Holding or taking an item updates the stats at once.
  - Dynamax doubles max HP.
- **Experience curve:** medium-fast, `XP(L) = L³` (Lv 1 = 0). The level cap is 100.
- **XP yield:** `max(1, floor((BST/3)·level/7 · (1.5 if trainer)))`.
  - Every party Pokémon that is alive and below Lv 100 gets XP.
  - Pokémon that fought (the lead or anything switched in) get the full amount. The rest get half, or the full amount while the **Exp. Share** is on. In effect the whole party shares the XP.
- **XP boosts** (all optional, and they multiply):
  - **Fast XP** (top bar switch, `S.fastXp`, off by default): ×2 (`FAST_XP`).
  - **Training Grounds** wins: ×2 (`TRAINING_XP`).
  - **Lucky Egg** (held): ×1.5 for its holder, applied after the share.
  - **Exp. Share** (key item, on/off from the Bag, `S.expShare`): benched Pokémon get full XP instead of half.
- **Level cap** (`levelCap`, always on): a Pokémon can't level more than 2 past the next gym leader's ace (`CAP_ROOM = 2`): Lv 15 before Brock, 22 before Misty … 52 before Giovanni. With 8 badges the cap is the Champion's ace + 2 (Lv 65). After becoming Champion there's no cap, until a journey in a new region starts its own.
  - The room of 2 was picked from the balance sim: with no room, 6 of 36 runs got stuck somewhere; with +1, 2; with +2, none (§19).
  - At the cap a Pokémon gets no XP; the extra is lost (`gainXp(mon, amount, cap)` stops at `XP(cap)`). In battle it says once that it's at the cap.
  - Pokémon caught above the cap keep their level; they just don't gain XP.
- **Level-up:**
  - The Pokémon gains the HP difference.
  - A move learned at the new level is added automatically if there's room. If not, the game asks after the battle.
- **Evolution:**
  - **Evolutions from a later region** work once the player has started its journey (`openGen`, `evolutionsOf`); Eviolite follows the same rule.
  - **Level evolutions** are checked after a battle, only for Pokémon that were in the battle's party and whose level changed. The player can stop an evolution before it starts.
  - An **Everstone** (§8, from the Bug-Catching Contest) stops the Pokémon holding it from evolving, with nothing asked and nothing said, as in the real games.
  - The **evolution scene** (`evolutionScene`, 5.2 s, used for both kinds): the Pokémon glows white while light swirls in, a ball of light covers it, then it bursts open to show the new one.
  - **Stone evolutions** happen from the Bag. The stone is used up only if the Pokémon actually evolves.
  - After evolving, the Pokémon learns its new species' **evolution moves** (level 0 in the learnset; e.g. Charizard's Air Slash), asking which move to forget if it already knows 4. If the new species has no evolution move, it offers the strongest damaging move from its new learnset that it doesn't know (up to its level) instead.
  - HP lost is kept.
  - It keeps its **ability slot** (0/1/H).
- **Default moves** (`defaultMoves`, for wild, trainer and new Pokémon): the last 4 moves learned up to its level. Evolution moves count as learned at the level the species evolves at (or Lv 1 if it evolves by stone or trade).
- **Move Reminder** (Party card): any move from its learnset up to its level, evolution moves included.
- **Choosing moves:** the Move Reminder and the "Learn a new move?" window list each move with its description and its own button (`movePicks`).

---

## 4. Moves and learnsets

- **Moves** (`js/data/moves.js`): 602 moves with the official numbers and effects from the latest games (Pokémon Showdown's data). That is every move a Kanto or Johto Pokémon learns by level-up, every Kanto Pokémon's TMs, plus 23 older moves no one learns now, kept and fixed to match the real games. Each is `M(id, name, type, cat, pow, acc, pp, extra)`.
- **Categories:** `P` physical, `S` special, `X` status. Accuracy 0 means it never misses. Power 0 on a damaging move means its power is worked out in battle (`movePower`, `fixedDamage`: Low Kick, Gyro Ball, Seismic Toss, Super Fang...). The UI shows "Pow varies" or "Lv dmg" for these.
- **Extra fields** (all listed in the header of `moves.js`): `prio`, `target` (left out when the move targets the foe; `self`, `side`, `foeSide`, `field`, `ally`), `status`, `confuse`, `flinch`, `stat` / `selfStat`, `sec` (has added effects: Sheer Force and Shield Dust read it), `crit`, `drain` / `recoil` / `heal`, `hits` (2, 3, or 5 = 2–5) and `multiacc`, `fixed`, `ohko`, `lock` (rampage / rollout / uproar), `charge` / `recharge`, `selfdestruct`, `crash`, `pivot`, `forceSwitch`, `bind`, `weather` / `terrain` / `field` / `side`, `stall`, `calls`, the stat swaps (`atkStat`, `foeAtk`, `defStat`), and `zpow` / `maxpow`.
  - **Flags:** `contact`, `punch`, `sound`, `pulse`, `powder`, `gravity`, `healMove`, `bypassSub`, `bounce`, `noProtect`, `noMirror`, `noMetronome`, `noSleepTalk`, `noCopycat`, `noEncore`. Abilities and the call moves read these. **Every new move needs its flags.**
  - A self stat change on a damaging move counts as an added effect only with `sec` (Flame Charge, Ancient Power); otherwise it always happens (Close Combat, Scale Shot).
  - Moves with their own rules (Knock Off, Substitute, Gyro Ball...) are handled by id in `battle-moves.js` (`STATUS_MOVES` and the `afterDamage` switch).
- **Descriptions** (`js/data/move-desc.js`): every move has one, in our own wording, written for how the move works in this game.
  - `MOVE_DESC` holds only what is special about the move. `moveDesc(move)` adds the effects that come from its fields (chance to burn, stat changes, recoil, two turns, "Usually goes first"...), so those always match `moves.js`. Don't repeat them in `MOVE_DESC`.
  - **Two lengths:** `moveDesc(move)` is the short text, only for the battle panel. `moveDesc(move, true)` is the full text, with every number: what a stat stage is worth, critical-hit chances, priority and what each status condition does (`conditionInfo`). A move whose short text is vague has its own full one in `MOVE_FULL` (Chinese: `ZH_MOVE_FULL`).
  - **Effects that stay in play** (weather, terrain, Trick Room, Reflect, Spikes...) are only named and summed up in the texts of moves, Max Moves, Z-Moves and Abilities. Their details are in the battle's list of active effects (`fieldInfo`, §17). A new one needs its text in `fieldInfo` and a place in `activeEffects`.
  - `moveDesc` also describes Max Moves, Max Guard, Z-Moves and the Z-Power effects of status moves.
  - A move whose rule or number changes in the engine (a power limit, a number of turns) needs its short and full text checked in both languages (Chinese: `ZH_MOVE_DESC` and `ZH_MOVE_FULL` in `js/i18n/zh-moves.js`), and so does `fieldInfo` or `conditionInfo` when a weather, terrain or status condition changes.
  - Shown in: the battle move panel (short, with a Details button that opens the full text), and in full in the Party tab, the learning windows, the Pokédex, and on TMs in the Bag and the Mart (`itemDesc`).
- **Learnsets** (`js/data/learnsets.js`, `learnsetOf`): the real level-up lists from the latest game each Pokémon is in: **Scarlet/Violet** (99 species), else **Sword/Shield** (40), else **Let's Go Pikachu/Eevee** (12). Johto's hundred: Scarlet/Violet (82), Sword/Shield (15), **Brilliant Diamond/Shining Pearl** (3). Each species is a string `'level:move ...'`; the game is noted after each line.
  - **Level 0** is an evolution move (§3).
  - Smeargle has only Sketch, eleven times, like in the real games. `defaultMoves` and `relearnableMoves` count a move once.
  - **Extras on top of the real lists:** Volt Tackle for Pikachu at Lv 30 and Psychic for Mew at Lv 50 (for Pikanium Z and Mewnium Z), and Metal Claw at Lv 10 for the Charmander line. Snorlax (Giga Impact, Lv 56) and Eevee (Last Resort, Lv 55) already learn their Z-Crystal moves.
- **TMs** (`TM_LIST`, `TM_COMPAT`, `canLearnTm`): 534 TMs. TM001–TM229 are the full Scarlet/Violet list. Which Pokémon can learn each one comes from the same game as its learnset. Getting them: §8.
  - **TM230–TM462** (`EXTRA_TMS`): every other move, ordered by type and then name. Any Pokémon that could learn the move in any real game (level-up, TM, tutor or egg) can use it, and so can its evolutions.
  - **TM463–TM495** came with Johto, **TM496–TM515** with Hoenn, **TM516–TM527** with Sinnoh, **TM528–TM534** with Unova (Bide, Natural Gift, Tail Slap, Water Sport, Circle Throw, Rototiller, Crafty Shield). `LAST_TMS` (`learnsets.js`) has the last TM of each region, and `tmsUpTo(gen)` gives all TMs up to there. The Mart uses its own region, the Pokédex and the smarter AI the newest one the player has been to (`openGen`), so TMs of a later region stay out.
  - **No TM** for the signature moves (`SIGNATURE_MOVES`): Conversion, Conversion 2, Lovely Kiss, Raging Bull, Kinesis, Psystrike, Rage Fist, Volt Tackle, Bonemerang, Transform, Sketch, Aeroblast, Sacred Fire, Milk Drink, Chilly Reception, Twin Beam, Hyper Drill, Triple Kick, Mist Ball, Luster Purge, Origin Pulse, Precipice Blades, Dragon Ascent, Doom Desire, Psycho Boost, Chatter, Attack Order, Defend Order, Rock Wrecker, Mystical Power, Roar of Time, Spacial Rend, Magma Storm, Crush Grip, Shadow Force, Lunar Blessing, Lunar Dance, Take Heart, Heart Swap, Dark Void, Seed Flare, Judgment, V-create, Searing Shot, Night Daze, Horn Leech, Gear Grind, Shift Gear, Gear Up, Water Shuriken, Head Charge, Fire Lash, Fiery Dance, Bleakwind Storm, Wildbolt Storm, Sandsear Storm, Blue Flare, Fusion Flare, Bolt Strike, Fusion Bolt, Glaciate, Secret Sword, Relic Song and Techno Blast. Spirit Break has none either, as no Pokémon here can learn it.
  - The Battle Tower's opponents only plan with the first 229 (`OFFICIAL_TMS`), so its difficulty stays as measured.
- **Struggle** is used only when no move can be picked (no PP, Disable, Taunt...). It is typeless, never misses, and costs the user 1/4 of its max HP, through Rock Head and Magic Guard.

---

## 5. The world: locations and encounters

### Regions (`REGIONS` in `js/data/regions.js`)

- `addRegion` gives a region its name, starters, gyms, rematch teams, Elite Four, Champion, Mart list and texts. Its generation is its place in the order.
- All places are in `LOCATIONS`; `region` says where one belongs (Kanto without it). Challenges and legendaries belong to the region of their place.
- Kanto's data is in `world.js` and `regions.js`. A later region has a file of its own (`js/data/johto.js`), which adds its places and challenges to the lists and calls `addRegion`.
- **Who belongs to a region** (`regionSpecies`): its new Pokémon and the older members of their families. Every pool below picks from these only.
- The functions for teams, caps and the Mart (`levelCap`, `gymRematchTeam`, `trainingTeam`, `shopOrder`) take the region's id and mean Kanto without it.

### Locations (`LOCATIONS` in `world.js`)

| Location | Badges | Levels | Pool | BST cap | Legendary (§6) |
|---|---|---|---|---|---|
| Route 1 | 0 | 2–5 | fixed: Pidgey, Rattata, Spearow, Meowth, Jigglypuff, Eevee | 330 | Mew |
| Viridian Forest | 0 | 3–8 | Bug, Grass, Electric | 330 | |
| Mt. Moon | 1 | 8–13 | Rock, Ground, Poison, plus Clefairy and Paras | 400 | |
| Nugget Bridge | 1 | 10–16 | Water, Grass, Bug, Psychic | 380 | |
| Rock Tunnel | 2 | 15–21 | Rock, Ground, Fighting, Poison | 420 | |
| Vermilion Harbor | 2 | 18–25 | Water | 460 | |
| Celadon Outskirts | 3 | 20–28 | Normal, Fire, Psychic, Grass | 450 | |
| Pokémon Tower | 4 | 24–32 | Ghost, Psychic, plus Cubone and Marowak | 520 | |
| Safari Zone | 5 | 25–35 | Normal, Bug, Grass, Ground, Dragon, Water | 520 | |
| Power Plant | 6 | 30–40 | Electric, Steel | 500 | Zapdos |
| Seafoam Islands | 6 | 30–40 | Water, Ice | 535 | Articuno |
| Cinnabar Mansion | 7 | 32–42 | Fire, Poison, Normal (min BST 300), plus the fossils | 540 | |
| Victory Road | 8 | 44–54 | Rock, Ground, Fighting, Poison, Dragon (min BST 380) | 600 | Moltres |
| Cerulean Cave | Champion | 50–65 | every type (min BST 420) | 999 | Mewtwo |

- **Johto's places** and their wild Pokémon are in §22. They use `wild`: exactly who lives there, evolved or not. Their route trainers have the whole families of those Pokémon (`familyPool`), without the ones that only exist above the place's highest level, and without those under `minBst`: 300 in the Ice Path, 380 in the Bell Tower and on Route 45, so late trainers don't bring a Lv 59 Zubat. Mt. Silver works like Cerulean Cave (every Johto Pokémon from 420).
- **Hoenn's places** (§22) work the same way: `minBst` is 300 in Shoal Cave and Seafloor Cavern, 380 on Victory Road and in the Sky Pillar. Mirage Island is like Mt. Silver, and `also: { 360: 10 }` adds Wynaut there with a fixed chance of 10%, for the wild only (as a Common one it would take 60% of the island).
- **Sinnoh's places** (§22): `minBst` is 300 at Lake Acuity, 380 on Route 223, Victory Road and in Turnback Cave, whose lists also name evolved Pokémon. Mantine on Route 223 is the one Very Rare Pokémon that is evolved. The Trophy Garden has `rares: 15`, because four of its seven are Rare. Stark Mountain is like Mt. Silver.
- **Unova's places** (§22, `unova.js`): `minBst` is 300 at Dragonspiral Tower, 380 on Route 11, Victory Road and in Giant Chasm, whose lists also name evolved Pokémon. The Nature Preserve is like Mt. Silver.
- **Pool:** `wild` (above), `species` (a fixed list) or every non-legendary of the region that has one of `types`, with `minBst ≤ BST ≤ cap`. `extra` adds species on top.
- **Battle stage:** every location has a stage of its own, under its id in `STAGES` (§17). So do the Training Grounds (`training`), each region's signature place (`nuggetbridge`, `johto-contest`, `hoenn-tent`, `sinnoh-underground`, `unova-tournament`) and the Battle Tower (`battletower`), each gym (`gym0` to `gym7`, in gym order), each of the Elite Four (`league0` to `league3`) and the Champion (`league`). Later regions put their name before those of gyms and League rooms (`johto-gym0`, `stageKey`).

### Training Grounds (`trainingTeam`, `ACT.training`)

- Listed first in Explore and always open. One trainer, **Cool Trainer Coach Rowan**, who can be battled any number of times.
- **Team:** new every battle, at your party's average level (rounded, at least 2). Team size is `min(6, 1 + floor((badges + 1)/3))`, like route trainers.
- **The Pokémon grow with the level** (`grownPool`, December 2026; the Nugget Bridge uses the same rule). They come from the areas you've unlocked, all different, and each is **as evolved as it can be** at that level (as far as those areas have its evolution). Their base stat total is at least `200 + 3.2 × level`, up to 480 (`teamFloor`): 232 at Lv 10, 328 at Lv 40, 408 at Lv 65 and 480 from Lv 88. Each one that passes is as likely as the others. Before, weak species were preferred at every level, so a Champion met Metapod at Lv 90.
- **What that changed**, measured over 200 battles for each stage with a fitting team: the coach is still beaten in 97–100% of them, and a win gives more Exp. Points, because stronger Pokémon do: about 25% more up to 2 badges, 40% with 4, and 60–75% from 6 badges on.
- Normal IVs, rolled abilities, and no items: unlike other trainers, the coach carries no healing item, and the Pokémon hold nothing.
- **Wins give ×2 XP and no prize money.**

### Nugget Bridge Challenge: Kanto's signature place (`BRIDGE_TRAINERS`, `bridgePrize`, `bridgeTeam`, `js/ui/bridge.js`)

- A place to earn money, second in Explore. It has the name of the bridge, but it isn't Kanto's place "Nugget Bridge" (`cerulean`), where wild Pokémon live. It has a stage of its own, by day. Open from the start, as often as you like.
- **It is Kanto's signature place** (below). Explore's slot shows the signature place of the region the player is in, so the bridge is Kanto's and Johto has its own.
- **Five trainers in a row,** the ones of the real bridge: Bug Catcher Cale, Lass Ali, Youngster Timmy, Lass Reli and Camper Ethan.
- **Teams** (`bridgeTeam`) are like those of the Training Grounds, and their Pokémon grow with each trainer's level in the same way. The last two trainers bring one Pokémon more, once the teams have more than one. No healing items, no gimmicks.
- **Every trainer is stronger than the one before** (`bridgeLevels`): the first fights at your party's average level when the run began, the fifth at your **level cap**, and the three between them climb evenly. Each one is at least a level above the last, so the ladder rises even at the cap and as the Champion (where the cap is 100).
- **Healing:** the whole team is healed after every win, also with Auto heal off. In battle you can use the Bag. No XP or EVs (`noXp`).
- **The prize grows with every win in a row** (`BRIDGE_STEPS`, `bridgePrize`): the first win adds the level × 20, then × 40, × 60, × 80 and × 100. A whole run still pays the level × 300, as before, but stopping early pays much less, so going on is the real dare. The money follows the level of the run, not the rising levels of the trainers.

  | Level | After 1 | 2 | 3 | 4 | All five |
  |---|---|---|---|---|---|
  | 20 | ₽400 | ₽1,200 | ₽2,400 | ₽4,000 | ₽6,000 |
  | 50 | ₽1,000 | ₽3,000 | ₽6,000 | ₽10,000 | ₽15,000 |
  | 90 | ₽1,800 | ₽5,400 | ₽10,800 | ₽18,000 | ₽27,000 |

- **Crossing the whole bridge** also gives a **Nugget**, or a **Big Nugget** with 8 badges or as the Champion (`bridgeNugget`). Both are treasure (§8): the Bag sells them for ₽5,000 and ₽20,000. This is Kanto's signature item, and the only thing the bridge gives besides money.

- **After every win** you take the money so far, which ends the run, or go on to the next trainer. If you lose or forfeit once, all of the prize money is gone, but your own money is safe.
- **Saving:** the money so far is added to yours right after a win, and taken off again when you go on. So closing the game at the choice means taking it, closing it during a battle means losing it, and the save needs no field of its own.
- **How hard it is** (December 2026, with the evolved teams; 60 runs each, so ± 6–13 points). The simulated player has 3 to 6 fully grown Pokémon of a fitting strength, three healing items a battle, and always uses its best attack. Chance to win at least that many battles in a row:

  | Badges, level | Old teams: 1 / 3 / 5 | New teams: 1 / 3 / 5 |
  |---|---|---|
  | 0, Lv 11 | 98 / 87 / 73% | 98 / 78 / 65% |
  | 2, Lv 23 | 100 / 97 / 88% | 97 / 92 / 65% |
  | 4, Lv 35 | 100 / 100 / 100% | 100 / 97 / 95% |
  | 6, Lv 44 | 100 / 100 / 100% | 100 / 100 / 97% |
  | 8, Lv 58 | 100 / 100 / 100% | 100 / 97 / 83% |
  | Champion, Lv 70 | 100 / 100 / 83% | 100 / 68 / 0% |
  | Champion, Lv 90 | 100 / 100 / 100% | 100 / 98 / 70% |

  - A Champion at Lv 70 can't cross the whole bridge, because the trainers climb to Lv 100. Taking the money after two or three wins is the way there.
- **Older measurements**, from before the evolved teams, with different players:
  - A **played-in team** (the older measurement, before the ladder, with all five trainers at the player's level): all five beaten in about 45% of the runs at the start, 90–95% with 1 to 7 badges and 80% from 8 badges on, also as the Champion. It has not been measured again since.
  - An **even team**, built by the same generator as the trainers' (so the first battle is a coin flip), with three Super Potions and no gimmicks: crossing the whole bridge went from 10–25% of the runs with the old flat levels to 4–11% with the ladder, and a run now ends after one or two trainers on average. The ladder roughly halves the chance of taking the whole pot, which is what the growing prize pays for.

### Signature places: one per region

- **What it is:** every region has **one place of its own** in Explore, built around what that region is famous for in the real games. Kanto's is the Nugget Bridge Challenge. It is the region's own thing to do besides its routes, its gyms and the League, and it is what makes a journey feel like that region.
- **Where:** in Explore's second strip, in the slot between the Training Grounds and the Battle Tower (`placeDetail` and `exploreTab` in `screens.js`). The slot shows **only the signature place of the region the player is in**. The Training Grounds, the Battle Tower and the Tera Den stay the same in every region.
- **The rules every one of them follows:**
  - **Official:** named after a real place or event of that region. Nothing is invented.
  - **Open from the start** of the journey, no badge needed, as often as the player likes.
  - **At the player's level:** opponents, wild Pokémon and rewards follow the party's average level when the run began, like the bridge, so it is worth doing at Lv 10 and as the Champion.
  - **Its own stage** under its own id (`johto-contest`), by §17's rules, and its own name, rules text and Chinese (§17).
  - **No Exp. Points and no EVs** (`noXp`), and losing or forfeiting costs no money (`noLoss`). The reward is the point, not training.
  - **Reward:** money, at most `level × 300` a run (as much as all five bridge trainers), **plus one item only this place gives**, with its own 30×30 picture in `img/items` (§17). Nothing pays more, so no region out-earns another and §19's targets hold everywhere. The item must exist in the real games and have a picture in the PokeAPI sprite repository; if it doesn't, pick another official item of that region. What it does is decided in that region's build, and it must be worth about as much as the money.
  - **One twist no other region has.** That is the reason it exists. It comes out of the official games, never out of thin air.
- **The regions** (those of Kanto to Unova are built; the rest are planned):

  | Region | Signature place | The twist | Its item |
  |---|---|---|---|
  | Kanto | **Nugget Bridge Challenge** | Five trainers in a row: take the money after a win, or risk all of it on the next one | Nugget / Big Nugget |
  | Johto | **Bug-Catching Contest**, National Park | Catching instead of fighting, scored and judged against three rivals. The player keeps their best catch | Everstone (2nd prize) |
  | Hoenn | **Battle Tent** | Three Pokémon, three battles, and every visit rolls one of the three real tents. Slateport: rental Pokémon, one may be swapped after a win. Verdanturf: the Pokémon pick their own moves by nature, the player only switches. Fallarbor: no switching, and a judge decides after three turns | Lava Cookie |
  | Sinnoh | **The Underground** | No battles at all: a dig with a limited number of hits for fossils, stones and Heart Scales | Rare Bone |
  | Unova | **Pokémon World Tournament** | A bracket of three rounds against real gym leaders of the regions the player has finished, with no healing in between | Wings (+1 EV each) |
  | Kalos | **Battle Chateau** | A title that rises for good, Baron to Grand Duke. The higher it is, the stronger the one opponent and the bigger the purse | Rich Writ |
  | Alola | **Battle Royal** | Three challengers back to back with no healing; the prize is how many of the player's Pokémon are still standing | Big Malasada |
  | Galar | **Max Raid Battle** | One wild Dynamax Pokémon with a big HP pool and a shield, the gimmick free here even before the band, and a catch at the end | Max Mushrooms |
  | Paldea | **Titan Pokémon** | Two phases: at half HP it runs to its den and comes back Terastallized and stronger | Herba Mystica |

- **Kalos and Alola** need almost nothing the engine doesn't already do. **Galar's raid** (raid HP and a shield) needs new code; it is built in part 8 of their own region's build, not before.

### The Battle Tent: Hoenn's signature place (`TENT`, `js/engine/tent.js`, `js/ui/tent.js`)

- **A visit:** three battles in a row with **three Pokémon**, by the rules of one of Emerald's three tents, rolled anew for every visit. Leaving the window doesn't roll again. With fewer than three different Pokémon that may enter, it is always Slateport's, so the tent is open from the start of the journey.
- **In every tent:** three against three, no Bag, no gimmicks (`opts.tent`, no keys), no Exp. Points or EVs, no money for a single battle and none lost. The team is healed after every win. Only copies fight, so your own Pokémon and their items stay as they are. No legendaries and no two of the same Pokémon.
- **Details:** every Pokémon in the lists for choosing and trading (theirs and yours) has a button that opens its card.
- **Slateport** (rental): the tent offers 6 Pokémon, you take 3, and after a win you may trade one of yours for one of the beaten trainer's.
- **Verdanturf** (`rules: 'palace'`, Emerald's Battle Palace): Pokémon pick their own moves. A move is an **attack**, a **defense** (the Pokémon uses it on itself) or **support** (it works on the foe without damage; Counter, Mirror Coat, hazards and moves that call others count here too). Each of the 25 natures has its own chance of each kind, and another one below half HP (`PALACE_NATURES`, Emerald's own table). Of the attacks it takes a strong one, of the others any that can work. Without a move of the kind it wants, it takes any move or, half of the time, does nothing. FIGHT starts the turn at once, and the player only switches. The choice of three shows each one's percentages.
- **Fallarbor** (`rules: 'arena'`, Emerald's Battle Arena): nobody can switch, and the next one comes in by itself, in the order chosen. After **3 turns** between the same two Pokémon the judge gives points:

  | | Points | |
  |---|---|---|
  | Mind | +1 for each attack, −1 for Protect, Detect, Endure or Fake Out | status moves, Counter and Mirror Coat give none |
  | Skill | +1 for a move that works, +2 if it is super effective, −1 if not very effective, −2 if it misses or fails, −3 if an Ability stops it | nothing if the foe protected itself |
  | Body | the share of the HP it had when the round began | |

  In each of the three the better one gets 2, or both get 1. The higher sum wins and the other one faints. If the sums are equal, both faint; if those were the last two, it is your loss.
- **Who fights** (`tentPool`): Hoenn's Pokémon, never a legendary, each as evolved as the level allows and at least as strong as `teamFloor`, with planned moves from Lv 40 and a berry. A trainer has none of the species you use. In Slateport everyone is at your party's average level. In the other two the trainers are at that level or at that of your strongest of the three, whichever is higher.
- **Prize for all three wins:** average level × 300 and **3 Lava Cookies**. Nothing after one or two wins.
- The visit is only in memory: closing the game drops it, and nothing is lost.

### The Underground: Sinnoh's signature place (`DIG`, `js/engine/dig.js`, `js/ui/dig.js`)

- **A dig:** a wall of 10 × 8 squares, each under 1 to 6 layers of dirt (`digWall`). You tap a square with one of two tools. The wall stands 24 (`DIG.wall`); when that is used up it comes down and the dig ends. It also ends when everything is out, or when you stop.

  | Tool | Takes off the wall | Layers it removes |
  |---|---|---|
  | Pickaxe | 1 | 2 on the square, 1 on each of the 4 next to it |
  | Hammer | 2 | 2 on the square and the 4 next to it, 1 on the 4 corners |

- **You keep** what is completely uncovered, in every one of the three endings. The screen says how many things are buried.
- **What is buried** (`digFinds`): up to four things. Treasure and stones together are worth between 45% and 100% of level × 300, never more.
  - Heart Scales (₽500 each, 1 to 4 in a heap, more at higher levels), Rare Bones (₽5,000, from about Lv 17), Star Pieces (₽6,000, from about Lv 20, more often the higher the level). Treasure sells for its full price.
  - Evolution stones from 3 badges on, as in the Mart: Sun, Moon, Fire, Water, Thunder and Leaf Stone, counted at what they sell for (₽1,050).
  - 15%: a Skull or an Armor Fossil. It has no price.
  - Once you're the Champion, 33%: a Plate you don't have yet (§8), in place of the fossil roll.
- **What a dig pays,** simulated with a careful and a careless player: 36% to 50% of level × 300 on average at every level. About one dig in seven at Lv 5 and one in thirty from Lv 16 on finds nothing. The engine test keeps the average between 28% and 55%.
- **Fossils** are used from the Bag (`reviveFossil`): Cranidos or Shieldon at the party's average level, at most Lv 20, in a Poké Ball.
- **Behind the board** is the stage `sinnoh-underground` as a still, dimmed picture (`paintDigBack`).
- No battles, no Exp. Points, nothing to lose. The level is the party's average. A dig is only in memory.

### The Pokémon World Tournament: Unova's signature place (`PWT`, `js/engine/pwt.js`, `js/ui/pwt.js`)

- **Which one:** a tournament for the gym leaders of each region you have finished (`finished`), Unova's too once you're its Champion. Kanto's is always there, because nobody reaches Unova without it.
- **The draw** (`pwtDraw`): you and seven of the region's eight leaders, in any order, so nobody knows whom they meet. Three rounds: first round, semifinal, final. The other matches are decided by chance (`pwtAdvance`), and the bracket is shown before every round.
- **Your three** are copies at the party's average level, healed once at the start. Between the rounds nobody heals them: HP, PP, status and used-up items stay as the last battle left them. You need three different Pokémon that aren't legendary.
- **A leader's three** (`pwtTeam`): the ace, who comes last, and two others of the team for rematches (§6), as evolved as the level allows, each with a Berry and from Lv 40 with planned moves. No species twice, also when two of them go back to the same Pokémon at a low level. How often the smarter AI is used follows your badges, as in rematches.
- **In battle** (`opts.pwt`): no Bag, no gimmicks, no Exp. Points, EVs or money lost.
- **Prizes** (`pwtPay`): winning pays level × 300 and **10 Wings** of one kind you choose, losing the final level × 100, losing earlier nothing. Giving up between two rounds counts as losing the next one.
- **Wings** (`kind: 'vitamin'`, `evs: 1`): +1 EV in one stat, used like a vitamin. Nobody sells them, and they can't be sold.
- A tournament is only in memory: closing the game drops it, and nothing is lost.

### The Bug-Catching Contest: Johto's signature place (`CONTEST`, `js/ui/contest.js`)

- The contest of the **National Park**, as in HeartGold and SoulSilver, but open from the start of the journey and as often as you like. It isn't the place “National Park” (`nationalpark`), where wild Pokémon live; it has a stage of its own (`johto-contest`), the park dressed with the contest's banner.
- **A run:** **5 Park Balls** and up to **6 Pokémon** come out, one at a time, from the park's own Bug pool (Ledyba, Spinarak, Pineco, Yanma, Scyther, Shuckle, Heracross), around your party's average level when the run began.
- **Only your lead takes part.** It fights alone, keeps the HP it loses for the whole run, and is healed when the run ends. If it faints, also together with the wild Pokémon (Self-Destruct), the hunting stops and the judge decides on what you have caught so far.
- **In battle:** the Bag holds the run's Park Balls and nothing else (`opts.bag`, which the Battle Tower leaves empty in the same way). A Park Ball catches as well as a Great Ball. No Exp. Points, no EVs (`noXp`), no money lost (`noLoss`), and no Pickup.
- **A catch is scored** (`contestScore`): how rare it is (Common 20, Uncommon 45, Rare and above 80), plus its level, plus up to 30 for the share of HP it has left. So a healthy rare catch is the one to go for, and knocking a Pokémon down to 1 HP before the ball costs about as much as being one step less rare. A catch doesn't join your party: it is scored and put aside.
- **After every Pokémon** you can keep looking or let the judge decide. Running out of balls or Pokémon ends the run too.
- **The judging:** your best catch against **Bug Catcher Don, Bug Catcher Ed and Lass Abby**, whose scores are built the same way (`contestRivalScore`), so the contest is as fair at Lv 10 as at Lv 70. A rare catch nearly always wins, an uncommon one often does, a common one usually doesn't.
- **Prizes**, the real ones of HeartGold and SoulSilver, with money as a whole bridge run at the top:

  | Place | Prize | Money |
  |---|---|---|
  | 1st | Sun Stone | level × 300 |
  | 2nd | Everstone | level × 200 |
  | 3rd | Sitrus Berry | level × 100 |
  | 4th | — | — |

- **You keep your best catch** whatever your place, in the party or the PC, healed, and it counts in the Pokédex. The others are let go.
- **The Everstone** is Johto's signature item: the Mart doesn't sell it, and it stops the Pokémon holding it from evolving (§3), with no question asked.
- **Park Balls never leave the park:** they live in the run (`contestRun.bag`), never in the player's Bag, and what is left is taken back when the judge decides.
- **The run only lives in memory,** like the bridge's prize: closing the game during a run drops it, and the save needs no field of its own.

### The Tera Den: shards in every region (`DEN` in `world.js`, `js/engine/tera-den.js`, `js/ui/tera-den.js`)

- **What it is:** a place to change your Pokémon's Tera types (§12) by battling for it. It is the same in every region, like the Battle Tower. The Mart's Tera Shard (§8) stays as the quick way for money.
- **Opens** with the Tera Orb, so from the 8th gym of each journey (`denOpen`). Before that it says why it is locked.
- **A raid:** pick one of the 18 types and battle one Pokémon that Terastallizes into it at once, before the first turn. Your whole party, the Bag and your own gimmick may be used.
- **A win gives 1 shard of that type; 5 of a type** (`DEN.cost`) change the Tera type of one party Pokémon to it. The shards are Bag items (`kind: 'typeshard'`, ids like `fireterashard`), so they are saved and joined after a journey like everything else. They can't be bought or sold.
- **No** Exp. Points, EVs, money or catching, and a loss costs nothing. It can be repeated without limit.
- **Who is there** (`denPool`): any species of the regions up to this one that can't evolve further, isn't legendary, has base stats of at least 480 and can attack. Not Slaking, which would rest every other turn. The page doesn't say which one it will be.
- **Strong enough for one against six** (`denFoe`): the level of your strongest Pokémon, all IVs 31, full EVs in two stats, a boss's ability and nature, planned moves with coverage (§6) and the smarter AI (§15). Its first move has the Tera type: its best own one, or Tera Blast.
- **The rules of a raid Pokémon** (`mon._raid`):
  - It has **4 times its normal HP** (`DEN.hp`). What takes or restores a share of max HP counts with its normal HP (`raidShare`): burn, poison, sand, Leech Seed, hazards, its own healing. Super Fang too.
  - One-hit KO moves, Endeavor, Pain Split, Destiny Bond and Perish Song don't work on it.
  - **Once, at the end of the turn in which it falls to half its HP** (`raidBurst`), it cures its status, confusion, Leech Seed, Curse, Taunt, Encore and Disable, its lowered stats go back to normal, and the raised stats of the Pokémon facing it are gone.
- **Measured** with 60 raids for each case, by a player that only uses its strongest attack, no items and no switching: a well-trained team (planned moves, EVs, Dynamax) wins 73–88%, a plain one 27–52%. With 6 times the HP it was 37–55% and 8–18%.
- **Stage:** `teraden` in `stages-wild.js`, a cave with crystals of many colors around a great one.

### Walking through the grass (`ACT.explore`)

1. **Item find:** 10% by default; 20% if the lead has Stench; 5% if it has Illuminate or Arena Trap.
   - 25% of finds are money: `100 × (1–3) × (badges + 1)`.
   - Otherwise an item, picked from:
     - Potion and Poké Ball
     - Super Potion (1+ badges)
     - Great Ball and Revive (2+ badges)
     - Ultra Ball and Hyper Potion (4+ badges)
2. **Wild Pokémon** (`rollEncounter`), otherwise:
   - Legendaries never appear here (§6).
   - **Who and how often:** `wildPool` and `wildChances` (§2).
   - **Level:** random within the location's range, then raised to at least the level the species evolves at (`fitLevel`).
     - For a species that evolves by stone, the floor is the pre-evolution's own level evolution, or 20 if there isn't one.
     - Capped at 100.
   - **Lead-ability effects:**
     - Static, Magnet Pull and Flash Fire: a 50% chance the pool is limited to Electric, Steel or Fire types.
     - Hustle, Pressure and Vital Spirit: a 50% chance the level is the location's maximum.
     - Intimidate and Keen Eye: a wild Pokémon at least 5 levels below the lead runs off 50% of the time, so no battle happens.
3. Wild Pokémon roll their ability (2% hidden) and gender (§13).

---

## 6. Trainers, gyms, the League and challenges

### Route trainers (`locationTrainers`)

- **Fixed:** each location's trainers come from a seeded RNG (`'trainers-' + loc.id`), so they're the same on every visit. Each trainer class in `loc.trainers` is one trainer.
- **Team size:** `min(6, 1 + floor((loc.badges + 1)/3) + (i % 2))`, where i is the trainer's index.
- **Species:** drawn from the location pool by `trainerWeight` (§2).
- **Levels:** Pokémon k gets `locMax − 1 + (0–2) + k`, run through `fitLevel` and capped at 100.
- **IVs and abilities:** normal IVs, and abilities roll like wild Pokémon (2% hidden).
- **Reward:** `maxLevel × 30`, halved for a rematch. Trainers can be rematched any number of times.
- **Balls** (`trainerBall`): what a trainer's Pokémon come out of depends on how many badges you need to get to them: Poké Balls below 2, Great Balls from 2, Ultra Balls from 5. Gym leaders and challenges follow the same rule, the League uses Ultra Balls, and the Training Grounds go by the badges you have.
- **Names:** from `TRAINER_NAMES`. Sprites are Showdown's trainer sprites (`TRAINER_SPRITES`): Gen 3 for Kanto, Hoenn and the trainer classes, HeartGold and SoulSilver for Johto's leaders, Platinum for Sinnoh's, Black 2 and White 2 for Unova's. A challenger of the class Pokémon Trainer has a picture of their own, by name. Koga, Bruno and Lance have one for each region (`sprite` in `johto.js`).

### Gyms (`GYMS`): one at a time, in order

| # | Leader | Type | Team | Rewards | Boss gimmick |
|---|---|---|---|---|---|
| 1 | Brock | Rock | Geodude 11, Onix 13 | | |
| 2 | Misty | Water | Staryu 18, Starmie 20 | **Mega Bracelet** and the starter's own Mega Stone(s) | |
| 3 | Lt. Surge | Electric | Voltorb 21, Pikachu 18, Raichu 24 | | Mega Raichu Y |
| 4 | Erika | Grass | Victreebel 29, Tangela 24, Vileplume 29 | **Z-Ring**, Rockium Z, Waterium Z, Electrium Z, Grassium Z | Mega Victreebel (the lead) |
| 5 | Koga | Poison | Koffing 33, Muk 35, Koffing 33, Weezing 38 | Poisonium Z | Z-Move (Weezing) |
| 6 | Sabrina | Psychic | Kadabra 36, Mr. Mime 36, Venomoth 37, Alakazam 40 | **Dynamax Band**, Psychium Z | Mega Alakazam |
| 7 | Blaine | Fire | Growlithe 42, Ponyta 40, Rapidash 42, Arcanine 47 | Firium Z | Z-Move (Arcanine) |
| 8 | Giovanni | Ground | Rhyhorn 45, Dugtrio 42, Nidoqueen 44, Nidoking 45, Rhydon 50 | **Tera Orb**, Groundium Z | Dynamax (Rhydon) |

- **Reward money:** `maxLevel × 100`.
- **IVs:** gyms 5–8 (index ≥ 4) have strong IVs; gyms 1–4 have normal IVs. All have fitting natures and EVs (§3).
- **Abilities:** fixed for bosses, from `BOSS_ABILITY` (§13).
- **Unique items:** reward items you already own are skipped.
- **Healing item:** every trainer, gym leader and League member carries one healing item (§15).
- The badge popup lists the locations the new badge unlocks.

### Gym rematches (`gymRematch`, `gymRematchTeam`, `GYM_REMATCH`)

- Any leader you've beaten can be battled again, any time and as often as you like. Losing costs no money (§1).
- **Before you're the Champion** their strength follows your **level cap** and badges. Winning again changes nothing.
  - **Levels:** the ace is at your level cap (§3), the others 1–3 levels below.
  - **Team:** 3 Pokémon with 1–2 badges, 4 with 3–4, 5 with 5–6 and 6 from the seventh, but never fewer than in the first battle. `GYM_REMATCH` lists six species for each leader, the ace first, then in the order they join. Each is as evolved as its level allows.
  - **AI** (`rematchSmart`): the normal one with 1–3 badges, the smarter one (§15) on about half of the turns with 4–6, and always from 7.
- **Once you're the Champion** there's no level cap, and each leader has a team of six at **Lv 90** (`REMATCH_LEVEL`, `GYM_CHAMPION`), always with the smarter AI:

| Leader | Leader's type (ace last) | Against what beats that type |
|---|---|---|
| Brock | Golem, Omastar, Kabutops, Aerodactyl | Exeggutor, Arcanine |
| Misty | Lapras, Tentacruel, Gyarados, Starmie | Nidoking, Venusaur |
| Lt. Surge | Magneton, Electabuzz, Jolteon, Raichu | Gyarados, Exeggutor |
| Erika | Vileplume, Exeggutor, Venusaur, Victreebel | Aerodactyl, Starmie |
| Koga | Muk, Venomoth, Gengar, Weezing | Gyarados, Scyther |
| Sabrina | Mr. Mime, Slowbro, Jynx, Alakazam | Gengar, Charizard |
| Blaine | Rapidash, Magmar, Charizard, Arcanine | Venusaur, Poliwrath |
| Giovanni | Nidoqueen, Dugtrio, Nidoking, Rhydon | Arcanine, Jolteon |

  - All are fully evolved, and each type that beats the leader's is hit super effectively by the type of at least one of them.
  - `gearTeam` gives each a different battle item, planned moves (`plannedMoves`, TMs included) with `cover` on, so the attacks hit as many types as possible, and training to match. An ace with a Mega Stone is planned with its Mega form's stats. They have strong IVs and 144 EVs in two stats, like the League.
- **Johto's leaders** (`JOHTO_REMATCH`, `JOHTO_LV90`) follow the same rules:

| Leader | Joining before you're the Champion (ace first) | Lv 90: the leader's type (ace last) | Lv 90: the others |
|---|---|---|---|
| Falkner | Pidgeot, Noctowl, Fearow, Xatu, Murkrow, Skarmory | Noctowl, Skarmory, Xatu, Pidgeot | Donphan, Typhlosion |
| Bugsy | Scizor, Butterfree, Beedrill, Heracross, Pinsir, Yanma | Pinsir, Beedrill, Heracross, Scizor | Politoed, Ampharos |
| Whitney | Miltank, Clefable, Girafarig, Furret, Wigglytuff, Lickitung | Girafarig, Wigglytuff, Lickitung, Miltank | Clefable, Espeon |
| Morty | Gengar, Misdreavus, Haunter, Hypno, Noctowl, Umbreon | Misdreavus, Gengar | Noctowl, Hypno, Granbull, Umbreon |
| Chuck | Poliwrath, Primeape, Hitmontop, Machamp, Hitmonlee, Hitmonchan | Primeape, Machamp, Heracross, Poliwrath | Magneton, Sneasel |
| Jasmine | Steelix, Magneton, Skarmory, Ampharos, Forretress, Scizor | Magneton, Skarmory, Forretress, Steelix | Ampharos, Lanturn |
| Pryce | Piloswine, Dewgong, Cloyster, Jynx, Sneasel, Lapras | Dewgong, Lapras, Sneasel, Piloswine | Slowking, Machamp |
| Clair | Kingdra, Dragonite, Gyarados, Dragonair, Charizard, Ampharos | Dragonite, Kingdra | Steelix, Aerodactyl, Charizard, Gyarados |

  - Only two fully evolved Ghosts and two Dragons exist up to Johto, so Morty and Clair have two of their type and four others.
- **Hoenn's leaders** (`HOENN_REMATCH`, `HOENN_LV90`) follow the same rules. Tate & Liza's rematches are double battles too:

| Leader | Joining before you're the Champion (ace first) | Lv 90: the leader's type (ace last) | Lv 90: the others |
|---|---|---|---|
| Roxanne | Nosepass, Golem, Solrock, Cradily, Armaldo, Aerodactyl | Aerodactyl, Armaldo, Cradily, Nosepass | Camerupt, Sceptile |
| Brawly | Hariyama, Machamp, Medicham, Breloom, Hitmontop, Hitmonlee | Machamp, Medicham, Breloom, Hariyama | Aggron, Absol |
| Wattson | Manectric, Magneton, Electrode, Ampharos, Raichu, Jolteon | Electrode, Ampharos, Magneton, Manectric | Tropius, Milotic |
| Flannery | Camerupt, Torkoal, Magcargo, Ninetales, Houndoom, Arcanine | Magcargo, Torkoal, Houndoom, Camerupt | Sceptile, Manectric |
| Norman | Slaking, Linoone, Spinda, Exploud, Zangoose, Swellow | Linoone, Exploud, Zangoose, Slaking | Gardevoir, Banette |
| Winona | Altaria, Pelipper, Tropius, Skarmory, Swellow, Pidgeot | Pelipper, Tropius, Skarmory, Altaria | Swampert, Metagross |
| Tate & Liza | Solrock, Lunatone, Claydol, Xatu, Gardevoir, Grumpig | Claydol, Xatu, Lunatone, Solrock | Houndoom, Hariyama |
| Juan | Kingdra, Whiscash, Walrein, Crawdaunt, Luvdisc, Milotic | Whiscash, Milotic, Crawdaunt, Kingdra | Flygon, Blaziken |

- **Sinnoh's leaders** (`SINNOH_REMATCH`, `SINNOH_LV90`) follow the same rules:

| Leader | Joining before you're the Champion (ace first) | Lv 90: the leader's type (ace last) | Lv 90: the others |
|---|---|---|---|
| Roark | Rampardos, Onix, Golem, Probopass, Sudowoodo, Aerodactyl | Aerodactyl, Probopass, Golem, Rampardos | Infernape, Torterra |
| Gardenia | Roserade, Torterra, Cherrim, Leafeon, Carnivine, Tangrowth | Leafeon, Tangrowth, Torterra, Roserade | Empoleon, Rhyperior |
| Fantina | Mismagius, Dusknoir, Gengar, Drifblim, Banette, Froslass | Drifblim, Dusknoir, Gengar, Mismagius | Lucario, Togekiss |
| Maylene | Lucario, Medicham, Machamp, Toxicroak, Gallade, Breloom | Medicham, Toxicroak, Machamp, Lucario | Luxray, Honchkrow |
| Crasher Wake | Floatzel, Quagsire, Gyarados, Gastrodon, Lumineon, Mantine | Quagsire, Gastrodon, Gyarados, Floatzel | Magmortar, Torterra |
| Byron | Bastiodon, Steelix, Magnezone, Bronzong, Probopass, Aggron | Steelix, Magnezone, Bronzong, Bastiodon | Mamoswine, Gallade |
| Candice | Froslass, Abomasnow, Mamoswine, Weavile, Glaceon, Walrein | Weavile, Mamoswine, Abomasnow, Froslass | Togekiss, Floatzel |
| Volkner | Electivire, Luxray, Raichu, Jolteon, Magnezone, Ampharos | Raichu, Jolteon, Luxray, Electivire | Octillery, Ambipom |

- **Unova's leaders** (`UNOVA_REMATCH`, `UNOVA_LV90`) too:

| Leader | Joining before you're the Champion (ace first) | Lv 90: the leader's type (ace last) | Lv 90: the others |
|---|---|---|---|
| Cheren | Stoutland, Watchog, Cinccino, Unfezant, Bouffalant, Audino | Audino, Cinccino, Bouffalant, Stoutland | Reuniclus, Jellicent |
| Roxie | Scolipede, Weezing, Garbodor, Amoonguss, Crobat, Drapion | Weezing, Garbodor, Crobat, Scolipede | Swanna, Bisharp |
| Burgh | Leavanny, Crustle, Escavalier, Accelgor, Galvantula, Volcarona | Escavalier, Accelgor, Volcarona, Leavanny | Carracosta, Excadrill |
| Elesa | Zebstrika, Emolga, Ampharos, Galvantula, Eelektross, Magnezone | Emolga, Ampharos, Eelektross, Zebstrika | Serperior, Beartic |
| Clay | Excadrill, Krookodile, Sandslash, Golurk, Seismitoad, Stunfisk | Krookodile, Sandslash, Golurk, Excadrill | Ferrothorn, Chandelure |
| Skyla | Swanna, Swoobat, Skarmory, Unfezant, Sigilyph, Braviary | Swoobat, Skarmory, Braviary, Swanna | Excadrill, Conkeldurr |
| Drayden | Haxorus, Druddigon, Flygon, Altaria, Hydreigon, Salamence | Druddigon, Flygon, Hydreigon, Haxorus | Bisharp, Darmanitan |
| Marlon | Jellicent, Carracosta, Wailord, Swanna, Seismitoad, Samurott | Carracosta, Wailord, Seismitoad, Jellicent | Krookodile, Volcarona |

- **Battle items** (`gearTeam`): everyone gets the first one that suits them and is still free. If all of theirs are taken, someone who holds one of them takes another that suits them, so nobody goes without.

- No species appears twice. The ace is sent out last and uses the leader's gimmick (Brock, Misty, Falkner, Bugsy and Whitney have none).
- **Prize:** `highest level × 100`, plus normal XP and EVs. No badge, TM or item again.
- The gym card shows the size and top level of the team, and how many rematches you've won (`S.gyms`).

### The Pokémon League (`ELITE_FOUR` and `championTeam`)

| Battle | Team | Rewards | Gimmick |
|---|---|---|---|
| Lorelei (Ice) | Dewgong 52, Cloyster 51, Slowbro 52, Jynx 54, Lapras 54 | Icium Z | Gigantamax (Lapras) |
| Bruno (Fighting) | Onix 51, Hitmonchan 53, Hitmonlee 53, Onix 54, Machamp 56 | Fightinium Z | Gigantamax (Machamp) |
| Agatha (Ghost) | Gengar 54, Golbat 54, Haunter 53, Arbok 56, Gengar 58 | Ghostium Z | Mega Gengar (the last Gengar) |
| Lance (Dragon) | Gyarados 56, Dragonair 54, Dragonair 54, Aerodactyl 58, Dragonite 60 | Dragonium Z | Mega Dragonite (the ace) |
| Champion Blue | Pidgeot 59, Alakazam 57, Rhydon 59, support 59, Snorlax 60, counter-starter 63 | | Tera (the starter) |

- **Champion picks:** the counter-starter beats yours: Charizard if you chose Bulbasaur, Blastoise for Charmander, Venusaur for Squirtle. The support Pokémon is Gyarados, Exeggutor or Arcanine, in the same order.
- **IVs:** League teams have normal IVs, fitting natures and EVs (§3); their abilities are fixed from `BOSS_ABILITY`.
- **Levels** were lowered by 2 when trainers got smarter (§15), to keep the League's attempts about the same.
- **Reward money:** `maxLevel × 120` for the Elite Four and `× 200` for the Champion.
- **Between battles:** the team is fully healed, and a loss ends the run.
- **Once you're the Champion** ("Defend your title", `leagueRematchTeam`, December 2026) the League of every region is like the gym leaders' rematches: six Pokémon each at **Lv 90** (`REMATCH_LEVEL`), always with the smarter AI (§15), strong IVs, 144 EVs in two stats, battle items and planned moves (`gearTeam`). The money follows the same formula, so a whole run pays 61,200 (Kanto's first one: 39,960).
  - The teams are `league` in `regions.js` (`KANTO_LEAGUE_LV90`, `JOHTO_LEAGUE_LV90`, `HOENN_LEAGUE_LV90`, `SINNOH_LEAGUE_LV90`, `UNOVA_LEAGUE_LV90`). Everyone from the first battle is there, as evolved as the region allows and nobody twice. The places left go to others, so that each type that beats theirs is hit super effectively by the type of at least one of them. The ace is last and uses the same gimmick as before.

| Region | Who | From the first battle (ace last) | New |
|---|---|---|---|
| Kanto | Lorelei | Dewgong, Cloyster, Slowbro, Jynx, Lapras | Rhydon |
| | Bruno | Onix, Hitmonlee, Hitmonchan, Machamp | Nidoking, Pinsir |
| | Agatha | Golbat, Arbok, Gengar | Weezing, Hypno, Clefable |
| | Lance | Gyarados, Aerodactyl, Dragonite | Seadra, Nidoking, Charizard |
| | Blue | his whole team, with the starter that beats yours | |
| Johto | Will | Jynx, Exeggutor, Slowbro, Xatu | Granbull, Gengar |
| | Koga | Ariados, Venomoth, Muk, Forretress, Crobat | Tentacruel |
| | Bruno | Hitmontop, Hitmonlee, Hitmonchan, Steelix, Machamp | Tyranitar |
| | Karen | Umbreon, Vileplume, Murkrow, Gengar, Houndoom | Sneasel |
| | Lance | Gyarados, Aerodactyl, Charizard, Dragonite | Steelix, Kingdra |
| Hoenn | Sidney | Mightyena, Shiftry, Cacturne, Crawdaunt, Absol | Skarmory |
| | Phoebe | Sableye, Banette, Dusclops | Exploud, Gardevoir, Gengar |
| | Glacia | Glalie, Walrein | Jynx, Lapras, Claydol, Swampert |
| | Drake | Altaria, Flygon, Kingdra, Salamence | Skarmory, Blaziken |
| | Wallace | his whole team (Whiscash goes first, because few battle items suit it and the first one chooses first) | |
| Sinnoh | Aaron | Yanmega, Scizor, Vespiquen, Drapion, Heracross | Probopass |
|  | Bertha | Whiscash, Gliscor, Golem, Hippowdon, Rhyperior | Torterra |
|  | Flint | Houndoom, Flareon, Rapidash, Infernape, Magmortar | Leafeon |
|  | Lucian | Mr. Mime, Espeon, Bronzong, Alakazam, Gallade | Honchkrow |
| | Cynthia | her whole team | |
| Unova | Shauntal | Drifblim, Cofagrigus, Golurk, Chandelure | Mienshao, Froslass |
| | Grimsley | Liepard, Krookodile, Bisharp, Scrafty | Mandibuzz, Volcarona |
| | Caitlin | Musharna, Reuniclus, Sigilyph, Gothitelle | Gallade, Chandelure |
| | Marshal | Throh, Sawk, Mienshao, Conkeldurr | Archeops, Scolipede |
| | Iris | her whole team | |

- Aaron's gimmick is on Heracross, not on his ace Drapion, so in the first battle `slot` says who uses it. In his Lv 90 team Heracross goes last. The same goes for Grimsley's Scrafty.

### Boss gimmicks

- Defined by `gimmick: { type, slot, item? }`. The Pokémon in `slot` holds `item`.
- **The boss uses its gimmick only if the player has unlocked that gimmick** (owns its key item). It uses it the moment that Pokémon is out.

### Special challenges (`CHALLENGES`)

- **What they are:** one-time battles with strong IVs, fought at a location. Each needs a key item and gives a Mega Stone or a Z-Crystal.
- **Reward money:** `maxLevel × 60`.
- **Mega Stones** (need the Mega Bracelet):

  | Stone | Location | Trainer |
  |---|---|---|
  | Pidgeotite | Route 1 | Wren |
  | Beedrillite | Rock Tunnel | Hal |
  | Gyaradosite | Vermilion | Rudy |
  | Alakazite | Celadon | Yuri |
  | Gengarite | Pokémon Tower | Agnes |
  | Kangaskhanite | Safari | Mara |
  | Pinsirite | Safari | Theo |
  | Slowbronite | Seafoam | Pearl |
  | Aerodactylite | Cinnabar | Ito |
  | Clefablite | Mt. Moon | Lass Daisy (Clefairy 23, Jigglypuff 24, Clefable 26) |
  | Victreebelite | Celadon | Beauty Rosa (Gloom 28, Weepinbell 29, Victreebel 31) |
  | Raichunite X | Power Plant | Super Nerd Ohm (Magnemite 37, Electabuzz 38, Raichu 40) |
  | Raichunite Y | Power Plant | Juggler Amp (Voltorb 37, Jolteon 38, Raichu 40) |
  | Starminite | Seafoam | Swimmer Coral (Staryu 36, Seaking 37, Starmie 40) |
  | Dragoninite | Victory Road | Cool Trainer Wyatt (Dragonair 50, Gyarados 51, Dragonite 54) |
  | Mewtwonite X | Cerulean Cave | Rex |
  | Mewtwonite Y | Cerulean Cave | Luna |

- **Z-Crystals** (need the Z-Ring):

  | Crystal | Location | Trainer |
  |---|---|---|
  | Fairium Z | Mt. Moon | Celia |
  | Darkinium Z | Celadon | Vince |
  | Snorlium Z | Celadon | Dozer |
  | Eevium Z | Celadon | Sylvia |
  | Buginium Z | Safari | Milo |
  | Steelium Z | Power Plant | Gil |
  | Pikanium Z | Power Plant | Volt |
  | Flyinium Z | Seafoam | Skye |
  | Mewnium Z | Cinnabar | Fuji |

- **Hoenn's challenges** (`hoenn.js`, keys `hoenn-ch-...`) are listed in §22. Maxie (Red Orb, Jagged Pass) and Archie (Blue Orb, Seafloor Cavern) only battle the Champion (`champion: true`, `challengeLock`), with their official teams: Mightyena 62, Crobat 63 and Camerupt or Sharpedo 65.
- **Sinnoh's challenges** (`sinnoh.js`, keys `sinnoh-ch-...`) are listed in §22. Cheryl, Mira, Riley, Marley and Buck are of the class Pokémon Trainer. None needs the Champion except by its place (Stark Mountain).
- **Unova's challenges** (`unova.js`, keys `unova-ch-...`) are listed in §22. Hugh, N, Bianca, Colress, Brycen, Cilan, Chili and Cress are of the class Pokémon Trainer.
- **Johto's challenges** (`johto.js`, keys `johto-ch-...`):

  | Reward | Location | Trainer | Team |
  |---|---|---|---|
  | Steelixite | Route 32 | Hiker Bram | Phanpy 24, Onix 25, Steelix 28 |
  | Heracronite | Ilex Forest | Bug Catcher Toby | Ledian 24, Ariados 25, Heracross 27 |
  | Clefablite | Goldenrod Outskirts | Beauty Fiona | Jigglypuff 25, Granbull 27, Clefable 29 |
  | Scizorite | National Park | Bug Catcher Simon | Yanma 28, Scyther 29, Scizor 31 |
  | Houndoominite | Burned Tower | Burglar Duncan | Murkrow 31, Magmar 33, Houndoom 35 |
  | Slowbronite | Whirl Islands | Fisherman Walter | Corsola 35, Lanturn 36, Slowbro 38 |
  | Raichunite X | Lake of Rage | Super Nerd Milton | Lanturn 37, Electabuzz 38, Raichu 40 |
  | Raichunite Y | Lake of Rage | Rocker Jett | Girafarig 37, Jolteon 38, Raichu 40 |
  | Skarmorite | Route 45 | Bird Keeper Heather | Jumpluff 50, Crobat 51, Skarmory 54 |
  | Tyranitarite | Mt. Silver | Cool Trainer Magnus | Donphan 62, Kingdra 62, Tyranitar 65 |
  | Grassium Z | Ilex Forest | Picnicker Laurel | Jumpluff 30, Sunflora 31, Bellossom 34 |
  | Fairium Z | Goldenrod Outskirts | Lass Nora | Jigglypuff 31, Togetic 32, Granbull 34 |
  | Eevium Z | Goldenrod Outskirts | Gambler Oscar | Vaporeon 33, Espeon 33, Umbreon 33 |
  | Pikanium Z | National Park | Camper Elliot | Pikachu 32, Flaaffy 33, Raichu 35 |
  | Firium Z | Burned Tower | Psychic Ember | Magmar 33, Quilava 34, Houndoom 36 |
  | Waterium Z | Whirl Islands | Swimmer Dylan | Qwilfish 36, Octillery 37, Seadra 39 |
  | Electrium Z | Lake of Rage | Cool Trainer Tess | Electabuzz 37, Lanturn 38, Ampharos 40 |
  | Groundium Z | Mt. Mortar | Hiker Norris | Quagsire 37, Gligar 38, Donphan 40 |

### Legendaries: the Ace Trainers, Professor Oak and Red (`LEGENDS`, `legendBattle`, `legendEncounter`)

- **Levels:** every Ace Trainer has Pokémon at Lv 88–90 and Oak at Lv 93–98, because there's no level cap anymore by then. The legendaries stay at Lv 70 and 80.
- **When:** only for the Champion. Mewtwo also needs all three birds caught, and Mew the other 150 species. In Johto, Ho-Oh needs the three beasts, Celebi the other 130, and Lugia only the Champion. In Hoenn, Rayquaza needs Groudon and Kyogre, Deoxys needs Rayquaza, and Jirachi the other 137. In Sinnoh, Dialga and Palkia need Uxie, Mesprit and Azelf, Giratina needs Dialga and Palkia, Darkrai needs Cresselia, and Arceus the other 150. In Unova, Landorus needs Tornadus and Thundurus, Kyurem needs Reshiram and Zekrom, Keldeo needs Cobalion, Terrakion and Virizion, and Genesect the other 155. Oak's card on Route 1, Red's in Ilex Forest, Steven's in Meteor Falls, Cyrus's on Mt. Coronet and Ghetsis's in the Giant Chasm are hidden until you're the Champion; the others show what is missing.
- **The run:** three Ace Trainers in a row (before Kyurem, N comes after them). **The team is fully healed after each one** (HP, PP and status), also with Auto heal off; until December 2026 it wasn't. Losing, forfeiting or leaving the game ends the run, and it starts over. A loss costs the usual money (§1), like any other. If both sides' last Pokémon faint together you win the battle, and the run goes on.
- **The legendary:** after the last Ace your team is fully healed and the legendary appears, with strong IVs. There is **one chance**: if it faints, you run or you lose, only the last trainer has to be beaten again. `S.beaten[key]` is set just before it appears, so closing the game there counts the same.
- **After catching it** the whole run can be repeated for practice, with the same rewards, but the legendary doesn't come back. This also goes for legendaries caught in the grass before this system. They stay with the player.
- **The trainers:** six Pokémon each with strong IVs, abilities from `BOSS_ABILITY`, trained like the League (144 EVs in two stats, N too; Oak, Red, Steven, Cyrus and Ghetsis 252), a Full Restore and the smarter AI (§15). No type repeats within an Ace's team, and the three Aces of a legendary each use a different gimmick (always on the last Pokémon). They hold nothing but their Mega Stone or Z-Crystal, and know the last 4 level-up moves, like everyone else. If none of them is an attack of the Z-Crystal's type, the best one they can learn takes the place of the oldest (`ensureZAttack`, as in the Battle Tower): Fenella's Roserade, Ursula's Togekiss, Xavier's Empoleon, Kendrick's Bisharp and Montague's Volcarona need that.
- **Reward money:** `maxLevel × 120` for an Ace, `× 200` for a last trainer with a name (Oak, Red, Steven, Cyrus, N and Ghetsis), plus the usual XP and EVs.

| Legendary | Ace Trainer | Team | Gimmick |
|---|---|---|---|
| **Zapdos** Lv 70, Power Plant | Quinn | Electabuzz 88, Arcanine 88, Tentacruel 89, Hypno 89, Golem 90, Pinsir 90 | Mega |
|  | Nadia | Jolteon 88, Machamp 88, Exeggutor 89, Cloyster 89, Clefable 90, Rhydon 90 | Z-Move |
|  | Silas | Aerodactyl 88, Poliwrath 88, Alakazam 89, Magmar 89, Gengar 90, Snorlax 90 | Dynamax |
| **Articuno** Lv 70, Seafoam Islands | Freya | Rapidash 88, Electrode 88, Scyther 89, Rhydon 89, Golduck 90, Kangaskhan 90 | Mega |
|  | Edwin | Hitmonlee 88, Gyarados 88, Hypno 89, Golem 89, Flareon 90, Venusaur 90 | Tera |
|  | Helga | Cloyster 88, Nidoking 88, Electabuzz 89, Arcanine 89, Clefable 90, Dragonite 90 | Z-Move |
| **Moltres** Lv 70, Victory Road | Marcus | Pinsir 88, Victreebel 88, Vaporeon 89, Jolteon 89, Hitmonchan 90, Aerodactyl 90 | Z-Move |
|  | Elena | Tauros 88, Exeggutor 88, Magmar 89, Blastoise 89, Rhydon 90, Gengar 90 | Mega |
|  | Victor | Raichu 88, Machamp 88, Vaporeon 89, Muk 89, Alakazam 90, Charizard 90 | Tera |
| **Mewtwo** Lv 80, Cerulean Cave | Simone | Aerodactyl 88, Flareon 88, Blastoise 89, Electabuzz 89, Exeggutor 90, Machamp 90 | Dynamax |
|  | Adrian | Poliwrath 88, Arcanine 88, Scyther 89, Golem 89, Snorlax 90, Alakazam 90 | Mega |
|  | Vera | Kabutops 88, Jolteon 88, Nidoking 89, Clefable 89, Hitmonlee 90, Dragonite 90 | Tera Flying |

- **Professor Oak** (Route 1, before **Mew** Lv 80; `oakFoe`): Tauros 93, Exeggutor 94, Arcanine 95, Gyarados 96, Snorlax 97 and a starter 98 that Mega Evolves. This is his team from the unused battle in Red and Blue, plus Snorlax. The starter is the one neither you nor Blue took: Blastoise if you chose Bulbasaur, Venusaur for Charmander, Charizard (Mega Y) for Squirtle. He has 252 EVs in two stats, because with 144 he was easier than the Aces.
- **Johto's legendaries** (end of `johto.js`) follow the same rules. Their places, Ace Trainers and teams are in §22 (the approved start page). The Z-Crystals of the Aces: Ingrid and Anton Fightinium Z, Naomi Darkinium Z, Amara Psychium Z. The three with Tera (Tobias, Odette, Julian) turn into their Pokémon's first type.
- **Red** (Ilex Forest, before **Celebi** Lv 80): Pikachu 93, Lapras 94, Snorlax 95, Venusaur 96, Blastoise 97 and Charizard 98 (Mega X), his team from HeartGold and SoulSilver. He has 252 EVs in two stats like Oak, gives the same money (`maxLevel × 200`), and hardly says a word.
- **Hoenn's legendaries** (`hoenn.js`) follow the same rules, with their places, Ace Trainers and teams in §22. Lilycove Sea and Sky Pillar have two each, and the page shows a card for both.
- **Steven** (Meteor Falls, before **Jirachi** Lv 80): Claydol 93, Skarmory 94, Armaldo 95, Cradily 96, Aggron 97 and Metagross 98 (Mega), with 252 EVs in two stats and Red's money.
- **Sinnoh's legendaries** (`sinnoh.js`) follow the same rules, with their places, Ace Trainers and teams in §22. Lake Acuity and Iron Island have two each, and Mt. Coronet has Dialga, Palkia and Arceus.
- **Cyrus** (Mt. Coronet, before **Arceus** Lv 80): Magnezone 93, Houndoom 94, Crobat 95, Gyarados 96, Honchkrow 97 and Weavile 98 (Z-Move, Darkinium Z), with 252 EVs in two stats and Red's money.
- **Unova's legendaries** (`unova.js`) follow the same rules, with their places, Ace Trainers and teams in §22. Dragonspiral Tower has Reshiram and Zekrom, the Giant Chasm has Kyurem and Genesect.
- **N** (Giant Chasm, the fourth and last before **Kyurem** Lv 80): Sigilyph 90, Vanilluxe 90, Klinklang 91, Archeops 91, Carracosta 92 and Zoroark 93 (Z-Move, Darkinium Z), with the Aces' 144 EVs and Red's money. The card says "3 Ace Trainers and N" and is shown before you're the Champion, like those of the other Aces.
- **Ghetsis** (Giant Chasm, before **Genesect** Lv 80): Cofagrigus 93, Seismitoad 94, Eelektross 95, Drapion 96, Toxicroak 97 and Hydreigon 98 (Tera Dark), with 252 EVs in two stats and Red's money.
- **Phione** has no trainers: it comes along when you catch Manaphy, also at Lv 80 (`along`, `legendAlong`).
- **Extras of an entry:** `knows` is a move the Pokémon has when you meet it, in place of its oldest (`legendMon`): Rayquaza has Dragon Ascent, Dialga Roar of Time, Victini V-create, Meloetta Relic Song and Genesect Techno Blast. `along` is another Pokémon that comes with it. `gift` is an item you get with the catch, or a list of them: the Meteorite with Deoxys, the Gracidea with Shaymin, the Adamant Crystal with Dialga, the Lustrous Globe with Palkia the Griseous Core with Giratina, the Reveal Glass with Landorus, the DNA Splicers with Kyurem and the four Drives with Genesect.
- **Texts of the last trainers** (title, hint, first words, words after a repeated win) are in `LAST_TRAINER` in `screens.js`, by the legendary's key. A `LEGENDS` entry with a single trainer needs one there, and so does one with a named trainer after its Aces (`team` is then what its card says about the whole run).

### The Battle Tower (`js/engine/tower.js`, `js/ui/tower.js`)

An endless streak of battles for the Champion, in sets of 7. The 7th battle of each set is a boss.

- **Your team:** 6 Pokémon, no legendaries, no two of the same species, no two of the same held item (`towerProblems`). They all fight at Lv 50 (`towerCopy`), also those below it. The Tower only uses copies, so your real party keeps its HP, items and levels.
- **Double battles** are a streak of their own (`S.tower.double`, `TOWER_TEAM`), chosen with the two buttons at the top of the page. They are there once the player has finished a region with double battles, so from Hoenn on (`towerHasDoubles`). 4 Pokémon against 4, two at a time.
  - Before a set you choose four of your party in order, by the same rules (`towerHasFour`, `towerClash`). The first two start.
  - Opponents follow the same table. Bosses bring the last four of their team, so the gimmick is there too, and Tate and Liza have the four of their gym.
  - Its record and its one-time prizes are separate, and it gives the same prizes again. Battle Points and the title Tower Master are shared: either streak can give it.
- **During a set** the team is locked. You can change it after the boss.
- **Battles:** no Bag, one gimmick per battle, full healing and used-up items back before each one. No XP, EVs, money, Pickup or Pay Day.
- **Stopping:** after any battle, to continue later. If the game is closed during a battle, that battle starts over against the same opponent: everything about it comes from the streak's seed and the number of wins (`towerFoe`).
- **Losing or forfeiting** ends the streak. It costs no money.
- **Opponents** (`TOWER_SETS`): six species with six different first types and six different items, never one without a normal attack (Wobbuffet). If the newest four level-up moves are all status moves (Medicham), the newest attack takes the place of one, here and for gym leaders (`ensureAttack`). EVs are in each of two stats.

  | Set | Pokémon | Level | EVs | IVs | Items | Moves | AI | Gimmick | Boss | Points (win / boss) |
  |---|---|---|---|---|---|---|---|---|---|---|
  | 1 | BST 330–450 | 50 | 0 | any | berries | level-up | normal | boss only | gym leader | 1 / 5 |
  | 2 | fully evolved, BST 400+ | 50 | 126 | any | berries | level-up | normal | boss only | gym leader | 2 / 10 |
  | 3 | same | 50 | 252 | strong | battle items | level-up | normal | boss only | gym leader | 3 / 15 |
  | 4 | same | 50 | 126 | any | battle items | planned | smarter | everyone | gym leader | 4 / 20 |
  | 5 | same | 50 | 190 | any | battle items | planned | smarter | everyone | Elite Four | 5 / 25 |
  | 6 | same | 50 | 190 | strong | battle items | planned | smarter | everyone | Elite Four | 5 / 25 |
  | 7 | same | 50 | 252 | best | battle items | planned | smarter | everyone | Champion | 5 / 25 |
  | 8+ | same | +1 per set, up to 60 | 252 | best | battle items | planned | smarter | everyone | everyone in turn | 5 / 25 |

- **Planned moves** (`plannedMoves`): the best attack of each of its types, a status move that suits it, then its other strongest attacks of new types, mostly from its better attacking stat. (Gym leaders' Lv 90 teams also prefer attacks that are super effective against types the others don't hit, with `cover`. The Tower doesn't use it.) Only attacks with a Choice item or Assault Vest.
- **Bosses** (`TOWER_BOSSES`): their best-known Pokémon plus partners that cover their weakness. There are 13 with Kanto only, 23 with Johto, 36 with Hoenn, 49 with Sinnoh and 62 with Unova (`towerBosses`). Who is in several regions is there once, as in the newest finished one: with Johto, Koga is of the Elite Four and Lance a Champion. Blue has his Champion team. The gimmick is always the last Pokémon's. The order is random for each streak, and never the same boss twice in a row.
- **Shop** (`TOWER_SHOP`), paid with Battle Points (BP): vitamins 2, Mints 15, Ability Capsule 15, Bottle Cap 20, each battle item 25, Ability Patch 40, Gold Bottle Cap 80.
- **Prizes** (`TOWER_PRIZES`), once each, for wins in a row: 7 Leftovers, 21 Gold Bottle Cap, 35 Master Ball, 49 Ability Patch and the title **Tower Master**, which replaces "Champion" in the top bar.
- **Record:** the best streak and the team that reached it.
- **Regions:** one Tower for all. It's closed during a journey. A new streak takes opponents and trainer classes from the regions the player has finished (`run.gen`, `towerRegions`), and keeps to them until it ends.

---

## 7. Catching

- **Where:** wild battles only. Throwing a ball uses your turn; the wild Pokémon still moves if it isn't caught.
- **Formula** (`catchOdds`, as in Scarlet and Violet): `x = (3·maxHP − 2·HP) · catchRate · ball · badges / (3·maxHP) · lowLevel · status`.
  - **Ball:** Poké Ball ×1, Great Ball ×1.5, Ultra Ball ×2. The Master Ball always catches.
  - **Status:** ×2.5 for sleep or freeze, ×1.5 for any other status.
  - **Low level:** below level 13, `(36 − 2·level) / 10`: ×1.2 at level 12, up to ×3.4 at level 1.
  - **Badges:** ×0.8 for each badge the player is missing for the wild Pokémon's level. The levels are 25 with no badge, 5 more for each badge up to 60 with seven, and 100 with all eight (`catchLevel`).
- **Shake checks** (`tryCatch`): each check holds with a chance of `(x/255)^(3/16)`, always if x is 255 or more. All 4 must hold, so the total chance is about `(x/255)^0.75`. The ball shakes once for each check that held (at most 3 times), and the message after it breaks open tells how close it was.
- **Critical capture:** only 1 check is needed. The chance is `floor(min(255, x) · P / 6) / 256`, where P depends on the species caught: 0 up to 30, 0.5 from 31, 1 from 151, 1.5 from 301, 2 from 451 and 2.5 from 601. The ball rattles in the air first, then shakes once on the ground.
- **Afterwards:** a caught Pokémon joins the party, or goes to the PC if the party is full. The catch marks it as seen and caught.
- **Its ball:** a caught Pokémon keeps the ball it was caught in (`mon.ball`, read with `ballOf`). It comes out of that ball in every battle. The starter, and Pokémon caught before the game kept this, have a Poké Ball.

---

## 8. Items, the Poké Mart and money

The Poké Mart sells every item below with a price. An item with a badge count stays locked until you have that many badges. The Mart can sell 1, 5 or 10 of an item at a time; unique items sell one at a time. What the player can sell is below the table.

| Item | Price | Badges | Effect |
|---|---|---|---|
| Poké Ball / Great Ball / Ultra Ball | 200 / 600 / 1,200 | 0 / 2 / 4 | Catching ×1 / ×1.5 / ×2 |
| Potion / Super Potion / Hyper Potion | 300 / 700 / 1,200 | 0 / 1 / 3 | Heal 20 / 60 / 200 HP |
| Full Heal | 600 | 0 | Cures status (not confusion) |
| Revive | 1,500 | 2 | Revives to half HP |
| Exp. Share | 3,000 | 0 | Key item, bought once. Turned on when bought; switch it on/off from the Bag. Benched Pokémon get full XP |
| Lucky Egg | 20,000 | 2 | Held: ×1.5 XP for the holder. Any number can be bought |
| Fire, Water, Thunder, Leaf and Moon Stones | 2,100 each | 3 | Evolution |
| Sun Stone, King's Rock, Metal Coat, Dragon Scale, Up-Grade | 2,100 each | 3 | Evolution. They came with Johto; Johto's Mart sells them, Kanto's doesn't |
| Prism Scale, Deep Sea Tooth, Deep Sea Scale | 2,100 each | 3 | Evolution (Milotic, Huntail, Gorebyss). They come with Hoenn |
| Shiny, Dusk, Dawn and Ice Stone, Protector, Electirizer, Magmarizer, Dubious Disc, Reaper Cloth, Razor Claw, Razor Fang | 2,100 each | 3 | Evolution (§22 lists who needs which). They come with Sinnoh |
| Normalium Z | 10,000 | 4 | Z-Crystal |
| Max Soup | 5,000 | 6 | Lets one Pokémon with a Gigantamax form Gigantamax from then on (§12). Used up |
| Tera Shard | 5,000 | 8 | Changes the Tera type to any type |
| Fire Tera Shard and the other 17 | — | | Five of a type change the Tera type to it. Only from the Tera Den (§5); can't be sold |
| Venusaurite, Charizardite X/Y, Blastoisinite (Kanto); Meganiumite, Ampharosite, Feraligite (Johto) | 30,000 each | 8 | Only the stones for the two starters you didn't pick |
| Ability Capsule | 20,000 | 5 | Swaps regular slot 0 ↔ 1 (not for hidden abilities, and only if the species has 2 regular abilities) |
| Ability Patch | 50,000 | 8 | Gives the hidden ability (if the species has one) |
| HP Up, Protein, Iron, Calcium, Zinc, Carbos | 2,000 each | 4 | +10 EVs in HP, Attack, Defense, Sp. Atk, Sp. Def, Speed |
| Pomeg, Kelpsy, Qualot, Hondew, Grepa and Tamato Berry | 300 each | 3 | −10 EVs in the same stats |
| Power Weight, Bracer, Belt, Lens, Band, Anklet | 10,000 each | 5 | Held: +8 EVs in the same stats for each defeated Pokémon, half Speed |
| Mints (20 natures and Serious) | 10,000 each | 8 | The stats grow as with that nature |
| Bottle Cap / Gold Bottle Cap | 20,000 / 100,000 | 8 | One IV / all six IVs count as 31 (Lv 50 or higher) |
| Berries | see §14 | | |
| Nugget / Big Nugget | sells for 5,000 / 20,000 | | **Treasure:** the Mart doesn't sell them. Crossing the Nugget Bridge gives one (§5); the Bag and the Mart turn it into money |
| Everstone | — | | Held: the Pokémon doesn't evolve (§3). Only the Bug-Catching Contest gives it (§5); the Mart doesn't sell it |
| Lava Cookie | — | | Cures any status problem and confusion, on the active Pokémon too. Only the Battle Tent gives it (§5); it sells for ₽175 |
| Heart Scale, Rare Bone, Star Piece | — | | Treasure from the Underground (§5); sold for ₽500, ₽5,000 and ₽6,000 |
| Skull Fossil, Armor Fossil | — | | Become a Cranidos or Shieldon (§5). Only from the Underground; they can't be sold |
| Health, Muscle, Resist, Genius, Clever and Swift Wing | — | | +1 EV in HP, Attack, Defense, Sp. Atk, Sp. Def, Speed. Only from the World Tournament (§5); they can't be sold |
| Park Ball | — | | Catching ×1.5, only inside the Bug-Catching Contest, which hands out five a run. Never in the Bag (§5) |
| TMs (status moves, or power ≤ 70) | 3,000 | 0 | Teaches the move. Never used up |
| TMs (power 75–95, or power that varies) | 6,000 | 3 | |
| TMs (power 100+) | 12,000 | 6 | |

- **Selling** (`sellPrice`, `ACT.sell`): the Mart has two pages, **Buy** and **Sell**. An item sells for **half its price**, as in the real games, and treasure for all of it. A window asks how many (1, 5, 10 or all) and shows the money for each choice. Items held by a Pokémon have to be taken back first.
  - **Can't be sold:** key items, Mega Stones, Z-Crystals, TMs, and what has no price (the Master Ball, Park Balls).
  - The Bag also has a Sell button on treasure, with the same window.
  - A new kind of item that must never be lost goes in `UNSELLABLE`.
- **Search** (`findItems`): the Poké Mart, the Bag tab, the Bag in battle and the Give item window (`giveBody`) each have a box that finds items by name, and TMs also by their type. Results are never folded away on phones. In battle the box is next to Back, and it starts empty each time you open the Bag.
- **TMs show their type** in the Bag and the Mart: a badge and a row in the type's color (`tmClass`, `tmColor`, `tmBadge`).
- **Using items in battle:** balls, healing items, Full Heal and Revive. Balls only in wild battles. Using an item takes your turn.
- **In the hub:** all of the above (except balls), plus the stones, Max Soup, Tera Shard, 5 shards of a type, Capsule, Patch, vitamins, EV-lowering berries, Mints and Bottle Caps. There are two ways:
  - **Use** in the Bag asks which Pokémon.
  - **Use item** on a Party card (`ACT.useon`) lists, with a search, what does something for that Pokémon now.
  - Both ask `canUse(id, mon)` whether an item works and end in `ACT.useitem`. A new kind of item needs a case in `canUse`.
- **The Mart lists** everything about natures, IVs and EVs under "Stat training" (`TRAINING_ITEMS`).
- **Held items:** Mega Stones, Z-Crystals, berries, the Lucky Egg, the Power items and the battle items below. A Pokémon holds one.
  - **Give:** from the Bag (`ACT.give`, asks who) or on the Party card (`ACT.giveto`, asks which item, with a search). If the Pokémon already holds something, that goes back to the Bag.
  - **Move** (`ACT.moveitem`): on the Party card, to another Pokémon of the party. If that one holds something too, the two trade items.
  - **Take** (`ACT.take`): on the Party card, or on the PC screen for a Pokémon in the box (§1).
  - They all go through `holdItem`, `swapHeld` and `takeHeld` in `common.js`. Use these for anything new outside battle, so no item is lost or doubled.
- **Battle items** (`BATTLE_ITEMS`, rules from the real games). The Mart sells them from 8 badges on, and the Battle Tower for BP, with Leftovers as its first prize (§6). Prices in the Mart: Leftovers ₽20,000, Expert Belt ₽30,000, Life Orb, Focus Sash, Assault Vest, Rocky Helmet and Eviolite ₽50,000, the three Choice items ₽100,000.

  | Item | Effect | Fling |
  |---|---|---|
  | Leftovers | Restores 1/16 of max HP at the end of each turn | 10 |
  | Life Orb | Damage ×1.3; each attack that lands costs 1/10 of max HP (not with Magic Guard, or Sheer Force on a move it powers up) | 30 |
  | Focus Sash | Survives a knockout from full HP with 1 HP, then it's used up | 10 |
  | Choice Band / Specs / Scarf | Attack / Sp. Atk / Speed ×1.5, but only the first move used can be picked until the holder switches or loses the item (`vol.choice`). No effect while Dynamaxed | 10 |
  | Assault Vest | Sp. Def ×1.5, but status moves can't be picked | 80 |
  | Expert Belt | Super-effective damage ×1.2 | 10 |
  | Rocky Helmet | A Pokémon that hits the holder with a contact move loses 1/6 of its max HP, for each hit | 60 |
  | Eviolite | Defense and Sp. Def ×1.5 on a Pokémon that can still evolve in this game | 40 |

  - Their HP amounts count with max HP without Dynamax (`baseMax`). `itemMul` gives the stat multipliers; your stats window in battle includes them.
- **Unique items** (Mega Stones, Z-Crystals and TMs): you can own only one of each. "Owned" means in the Bag or held by any Pokémon.
- **TMs** (`kind: 'tm'`, ids `tm001`–`tm534`, named like "TM036 Rock Tomb"): use one from the Bag's TMs section to teach its move to a party Pokémon that can learn it (`canLearnTm`) and doesn't know it yet. It's never used up.
  - **Gym TMs** (`GYM_TMS`): each Gym Leader gives one, and the Mart doesn't sell them: Brock TM036 Rock Tomb, Misty TM011 Water Pulse, Lt. Surge TM048 Volt Switch, Erika TM111 Giga Drain, Koga TM175 Toxic, Sabrina TM129 Calm Mind, Blaine TM141 Fire Blast, Giovanni TM149 Earthquake.
  - **Johto's gym TMs** (the first reward of each gym in `JOHTO_GYMS`): Falkner TM405 Roost, Bugsy TM060 U-turn, Whitney TM463 Attract, Morty TM114 Shadow Ball, Chuck TM192 Focus Punch, Jasmine TM455 Iron Tail, Pryce TM034 Icy Wind, Clair TM115 Dragon Pulse. Johto's Mart sells the other 487, also Kanto's gym TMs.
  - **The other 454 of Kanto's 462** are in the Mart's TMs section, grouped by price (`tmPrice`). Moves whose power varies (Low Kick, Gyro Ball, Super Fang, Night Shade...) sit in the middle price.
- **Key items:**
  - Mega Bracelet, Z-Ring, Dynamax Band and Tera Orb come from gyms.
  - **Shiny Charm** (`passive`): always works, so its row in the Bag has no button (§2).
  - **Meteorite** (`use: 'deoxys'`): the Use button in the Bag changes a Deoxys in the party between its Normal, Attack, Defense and Speed Forme (`mon.form`; the Normal Forme has none). Base stats and look change, moves and ability don't, and its HP stays. The Party card names the form. It can't be used in battle. It comes with Deoxys (§22).
  - **Rotom Catalog** (`use: 'rotom'`): changes a Rotom in the same way, between itself and five appliances: Heat, Wash, Frost, Fan and Mow. Each is Electric and a second type with a base total of 520 (plain Rotom: Electric/Ghost, 440) and knows one move only as long as it stays in it (`ROTOM_MOVES`: Overheat, Hydro Pump, Blizzard, Air Slash, Leaf Storm). The move of the old appliance is forgotten, the new one is offered like any other new move. If that leaves no move at all, Rotom gets Thunder Shock. The catalog comes with the first Rotom you catch.
  - **Gracidea** (`use: 'shaymin'`): changes a Shaymin between its Land Forme and its Sky Forme (Grass/Flying, Serene Grace, its own learnset). Not while it is frozen. When a Sky Forme is frozen in battle, it is a Land Forme again and stays one. It comes with Shaymin. As in the real games, but at any time of day.
  - **Reveal Glass** (`use: 'therian'`): changes Tornadus, Thundurus and Landorus between their Incarnate and their Therian Forme, which has other base stats and an ability of its own (Regenerator, Volt Absorb, Intimidate). It comes with Landorus (part 11 of the build, §22).
  - **DNA Splicers** (`use: 'kyurem'`, `useSplicers`): join Kyurem with the Reshiram (White Kyurem, Turboblaze) or Zekrom (Black Kyurem, Teravolt) in your party, both 700 in total. The partner is kept inside it (`mon.joined`) and its held item goes back to the Bag. Glaciate becomes Ice Burn or Freeze Shock, and Scary Face becomes Fusion Flare or Fusion Bolt (`FUSIONS`). Using them again parts the two, if the party has a free place, and the moves change back. They come with Kyurem.
- **Drives** (`drive`: Douse, Shock, Burn and Chill): the one Genesect holds gives its Techno Blast the type Water, Electric, Fire or Ice, and the cannon on its back that color. They are unique like the Plates and come with Genesect. Where a legendary brings more than one item, its `gift` is a list.
- **Origin items** (`boostFor`): the Adamant Crystal, the Lustrous Globe and the Griseous Core turn Dialga, Palkia and Giratina into their Origin Formes as long as they hold them, and make their moves of both their types 1.2× as strong. Origin Giratina has Levitate.
- **Plates** (`plate`, 17, one for every type but Normal): moves of that type are 1.2× as strong, for any Pokémon. Arceus takes the Plate's type (Multitype), and its Judgment too. Z-Crystals don't change Arceus here. They come from the Underground (§22).
- Origin items and Plates are unique, can't be sold, and can't be knocked off, stolen or swapped while the Pokémon they change holds them.
  - The Master Ball comes from the first Champion win, and another one from 35 wins in a row in the Battle Tower.
- **Money:**

  | Source | Amount |
  |---|---|
  | Start | ₽3,000 |
  | Route trainer | Lv × 30 (rematch ×0.5) |
  | Challenge | Lv × 60 |
  | Gym, and its rematches | Lv × 100 |
  | Elite Four | Lv × 120 |
  | Champion | Lv × 200 |
  | Found in the grass | see §5 |
  | Pay Day (your own) | 5 × user's level per use, picked up after the battle unless you lose |
  | Nugget Bridge Challenge | Lv × 20, 40, 60, 80 and 100 for the 1st to 5th win in a row: Lv × 300 for a whole run, plus a Nugget (§5) |
  | Bug-Catching Contest | Lv × 300, 200 or 100 for 1st, 2nd or 3rd place, plus the prize item (§5) |
  | Battle Tent, all three wins | Lv × 300, plus 3 Lava Cookies (§5) |
  | A dig in the Underground | at most Lv × 300 in treasure and stones, 36% to 50% of that on average (§5) |
  | Selling an item | half its price; treasure all of it |
  | Losing a battle | − highest level × 8–120, by badges; nothing in the Battle Tower, in a signature place and in rematches with gym leaders and the League (§1) |

---

## 9. The battle engine (`js/engine/battle.js`, `battle-moves.js`, `battle-ai.js`, `battle-double.js`)

### Flow

- **Calls:** the UI calls `new Battle(...)`, then `start()` (entry abilities, faster first), then `turn(action)` each turn. Every call returns an event list the UI plays back.
- **Actions:**
  - `move {idx, gimmick}` (idx −1 = Struggle)
  - `forfeit` (trainer battles)
  - `switch {idx}`
  - `item {item, target}`
  - `ball {item}`
  - `run`
- **Turn order:**
  1. The player's non-move action (run, ball, item or switch) happens first.
  2. Then a trainer's switch or healing item (§15), which uses up its turn.
  3. Mega Evolution, Dynamax and Tera activate: the player first, then the foe.
  4. Moves happen in order of priority, then speed (`speed()`, which includes abilities and Tailwind), with a random tiebreak. Trick Room reverses speed order within a priority bracket.
  5. Faint checks after each move.
  6. End of turn, then faint checks again.
- **States:** `choose` (pick an action), `forceSwitch` (your Pokémon fainted: pick a replacement), `pivot` (U-turn, Volt Switch, Flip Turn, Baton Pass, Teleport: pick who comes in, then the turn goes on), `offer` (easy mode) and `over`.
- **Forced turns** (`forcedAction`): recharging after Hyper Beam, the second turn of a two-turn move (Fly, Solar Beam...) and moves that lock the user in (Outrage, Rollout, Uproar...) skip the menu. The UI sends the forced action by itself.
- **Faints:**
  - An enemy that faints gives XP right away. A wild battle ends; a trainer sends in the teammate with the best matchup (§15).
  - If the player's Pokémon faints, the state becomes `forceSwitch`. If none are left, you lose.
  - If both sides run out at once (Explosion, Destiny Bond, recoil), the side whose move caused it loses.
- **Forfeit** (trainer battles only, `{type:'forfeit'}`): the RUN button reads FORFEIT in trainer battles. After a confirm pop-up the battle ends at once as a loss (`battle.forfeited`): you lose the usual money, where losing costs any (§1), and the team is healed, the same as blacking out. In the League it ends the run. It works in every trainer battle (route, challenge, Training Grounds, gym, League).
- **Running** (wild battles only):
  - Run Away always escapes.
  - A trapped Pokémon can't run.
  - Otherwise, if your speed is at least the foe's, you escape. If not, you escape when `random·256 < ps·128/es + 30·attempts`.
- **Easy mode** (`S.easyMode`, off by default, a switch in the top bar): each time you defeat a trainer's Pokémon and it has another one, you may switch before the next one comes out (state `offer`; answer with `{type:'switch', idx}` or `{type:'stay'}`).
  - It works in every trainer battle, also gyms, the League, challenges and the Training Grounds. Not in the wild, and not when you have no healthy teammate or your own Pokémon fainted too (you pick a replacement then anyway).
  - The game doesn't tell which Pokémon comes next. The trainer picks it before you answer (`nextFoe`), so it can't react to your switch.
  - The switch costs no turn, and works even when a move had trapped your Pokémon. Both Pokémon are out before hazards and abilities work, so Intimidate hits the new foe.
- **Switching:** the volatile state resets (stat stages, confusion, infatuation and so on), except what Baton Pass carries (`BATON_KEYS`: stat stages, confusion, Focus Energy, Substitute, Leech Seed, Curse, Ingrain, Aqua Ring, Magnet Rise...). Switching out ends Dynamax and resets the bad-poison counter. A trapped Pokémon can't switch: Shadow Tag, Arena Trap, Magnet Pull, binding moves, Mean Look / Block, and its own Ingrain. Ghost types can switch out of everything except Ingrain.
- **Entry hazards** (on switching in): Stealth Rock (1/8 × Rock effectiveness), Spikes (1/8, 1/6, 1/4 for 1–3 layers, grounded only), Toxic Spikes (poison, or bad poison with 2 layers, grounded only; a grounded Poison type absorbs them), Sticky Web (−1 Speed, grounded only). Rapid Spin clears them from the user's side, and Defog from both sides.
- **After the battle:** Mega forms, Dynamax, Tera and the remembered eaten berry are all undone (`Battle.revert`). Eaten berries are gone for good. Items your Pokémon lost to Knock Off, Trick or a trainer's Thief come back after the battle; items used up (eaten berries, a flung item) stay used. An item you steal from a wild Pokémon with Thief or Covet is yours to keep.

### Damage (`calcDamage`)

1. **Type effectiveness** from the Gen 6+ chart (18 types, `types.js`). If it's 0, no damage is done.
2. **Fixed damage** (`fixedDamage`): `fixed: 'level'` moves deal the user's level; OHKO moves (fail on a higher-level target, Sturdy or a Dynamaxed target; Sheer Cold fails on Ice types), Super Fang (half), Endeavor, Final Gambit, Counter and Mirror Coat (double the last physical / special hit taken this turn).
   **Variable power** (`movePower`): weight moves (Low Kick, Grass Knot, Heavy Slam, Heat Crash; `WEIGHTS` in `pokemon.js`), speed moves (Gyro Ball, Electro Ball), HP moves (Reversal, Flail, Hard Press), Facade, Hex, Venoshock, Brine, Acrobatics, Payback, Avalanche, Revenge, Stored Power, Weather Ball, Fury Cutter, Rollout, Echoed Voice, Stomping Tantrum, Rage Fist and the rest, each as in the games.
3. **Power changes:**
   - A Tera-type move below 60 power is raised to 60, unless it's a priority move, a Z-Move or a Max Move.
   - Solar Beam and Solar Blade are halved in rain, sand, hail or snow.
   - Ability multipliers apply (§13).
4. **Attack and Defense stats** include stat stages: `(2+n)/2` when raised and `2/(2−n)` when lowered, for stages −6 to +6.
   - A crit ignores the attacker's drops and the defender's boosts.
   - Unaware ignores all stages.
   - Paralysis halves Speed.
   - Body Press uses the user's Defense, Foul Play the target's Attack, and Psyshock / Psystrike the target's Defense. Wonder Room swaps Defense and Sp. Def.
   - **Snow:** Ice types get ×1.5 Defense. **Sand:** Rock types get ×1.5 Sp. Def.
5. **Base damage:** `floor(floor(floor(2L/5+2)·Pow·A/D)/50) + 2`.
6. **Multipliers, in order:**
   - **Weather:** in sun, Fire ×1.5 and Water ×0.5. In rain, the reverse.
   - **Terrain:** a matching move from a grounded attacker gets ×1.3. Misty Terrain halves Dragon moves against grounded targets. Grassy Terrain halves Earthquake and Bulldoze against grounded targets.
   - **Critical hit:** ×1.5 (Sniper ×2.25).
   - **Random roll:** 0.85–1.00.
   - **STAB:** ×1.5 (Adaptability ×2). For a Tera-type move: ×2 if it was also an original type, otherwise ×1.5. With Adaptability these become ×2.25 and ×2.
   - **Type effectiveness**, from step 1.
   - **Burn:** halves physical damage, unless the attacker has Guts or the move is Facade.
   - **Screens:** Reflect halves physical damage and Light Screen special damage (5 turns), not on critical hits. Brick Break, Psychic Fangs and Raging Bull break them.
   - **Minimize, Fly and Dig:** Stomp, Body Slam and the like do double damage to a minimized target; Gust and Twister hit a Pokémon in the air for double, Earthquake one underground, and Surf and Whirlpool one underwater.
   - **Abilities:** Tinted Lens, Filter and Multiscale.
   - **Resist berry:** ×0.5.
   - The minimum is 1.
7. **Critical-hit chance** (`CRIT_CHANCE`, as in Gen 7+): 1/24 at stage 0, then 1/8, 1/2 and always. High-crit moves add 1 stage, Focus Energy and Dragon Cheer add 2, and `crit: 3` moves (Storm Throw) always crit. Shell Armor and Battle Armor prevent crits. Fixed-damage moves never crit.
8. **Accuracy:**
   - Accuracy and evasion stages use `(3+n)/3` and `3/(3−n)`, combined (capped at ±6). Lock-On makes the next move hit; Gravity raises accuracy ×5/3.
   - A Pokémon in the air, underground, underwater or vanished (Fly, Dig, Dive, Phantom Force) can be hit only by the moves in `HITS_INVULN` (Thunder, Hurricane, Gust, Twister and Smack Down hit a flyer; Earthquake and Fissure a digger; Surf and Whirlpool a diver).
   - Accuracy-0 moves, Max Moves and damaging Z-Moves never miss.
   - In rain, Thunder and Hurricane never miss; in sun, they have 50% accuracy.
   - In hail or snow, Blizzard never misses.
   - Toxic never misses when a Poison type uses it.
   - Ability changes are in §13.
9. **Multi-hit moves:**
   - `hits: 2` / `hits: 3` always hit that many times (Triple Axel checks accuracy for each hit and stops at a miss; its power rises 20, 40, 60).
   - `hits: 5` hits 2/3/4/5 times with weights 35/35/15/15 (Skill Link always 5).
   - Each hit can crit and can trigger contact abilities. Sturdy works on the first hit at full HP.

### Other move rules

- **PP:** each use costs 1 PP, or 2 if the target has Pressure.
- **Flinch:** works only if the user moves first. Dynamaxed Pokémon can't flinch. Fake Out works only on the user's first turn out.
- **Protection:** Protect, Detect, Endure, Quick Guard, Wide Guard and Max Guard succeed with chance `1/3^chain` (the chain resets after any other move). Feint and Phantom Force break protection; Z-Moves and Max Moves hit through it for ¼ damage.
- **Two-turn moves** (`charge`): the first turn charges (Solar Beam and Solar Blade skip it in sun; Meteor Beam also raises Sp. Atk). Fly, Bounce, Dig, Dive, Phantom Force and Shadow Force leave the screen for the first turn (the `hide` event).
- **Recharge** (Hyper Beam, Giga Impact...): the user can't act next turn, unless the move missed or the target was already gone.
- **Locked moves:** Outrage, Petal Dance and Thrash last 2–3 turns, then confuse the user; Rollout and Ice Ball last up to 5 turns and double in power each hit; Uproar lasts 3 turns and keeps everyone awake.
- **Self-KO and crash:** Explosion and Self-Destruct faint the user (Damp stops them), Misty Explosion too, Memento and Healing Wish only when they work, Final Gambit after it hits. High Jump Kick, Axe Kick and Supercell Slam cost 1/2 HP on a miss; Steel Beam always costs 1/2 HP.
- **Moves that call other moves:** Metronome (any move not flagged `noMetronome`), Mirror Move, Copycat and Sleep Talk.
- **Status moves with their own rules** (`STATUS_MOVES` in `battle-moves.js`): Substitute (1/4 HP; it takes hits and blocks most status moves, but not sound moves), Leech Seed, Curse (Ghost: 1/2 HP to curse; others: stat changes), Destiny Bond, Perish Song, Yawn, Encore, Taunt, Disable, Imprison, Spite, Mimic, Transform, Pain Split, Belly Drum, Rest, Stockpile / Spit Up / Swallow, Trick / Switcheroo, Recycle, Skill Swap, Role Play, Soak, Gastro Acid, Psych Up, the swaps and the healing moves. Singles-only rules: Helping Hand, Follow Me, Rage Powder, After You, Ally Switch, Coaching, Dragon Cheer and Magnetic Flux fail.
- **Item moves:** Knock Off (×1.5 power and removes the item), Thief / Covet (steal it), Bug Bite / Pluck (eat the target's berry), Incinerate (burn it), Fling (throw your own item: berries 10, Mega Stones 80, others 30; Z-Crystals can't be flung), Poltergeist (fails if the target holds nothing). Mega Stones and Z-Crystals can't be taken or knocked off.
- **Haze** resets both sides' stat stages; Clear Smog the target's.
- **Splash** does nothing.
- **Moves that came with Johto,** where the rule isn't obvious:
  - **Sketch** replaces itself for good with the foe's last move, at full PP.
  - **Hidden Power** (power 60) takes its type from the IVs being odd or even (`hiddenPowerType`, the official formula).
  - **Present:** power 40 (40%), 80 (30%) or 120 (10%), or it heals the target by ¼ (20%). The AI counts it as 52.
  - **Beat Up:** one hit for the user and for each healthy party member without a status, each with power 5 + a tenth of that member's base Attack.
  - **Comeuppance:** 1.5 times the damage of the last hit the user took this turn.
  - **Wish:** half of the user's max HP at the end of the next turn, for whoever is out then.
  - **Power Split, Guard Split and Power Trick** change the stats themselves (`vol.raw`, `rawStats`), before stat stages.
  - **Autotomize:** +2 Speed and 100 kg lighter each time. **Torment:** never the same move twice in a row.
  - **Defog:** −1 evasion, and it clears the target's screens, the hazards of both sides and the terrain.
  - **Quash** and the moves for a partner always fail in single battles (see "Double battles" below).
- **Moves that came with Unova,** where the rule isn't obvious:
  - **Bide** (`vol.bide`): stores energy for two turns and attacks on the third, with priority +1. It pays the last attacker back twice the damage taken, never misses, hits any type, and fails without damage.
  - **Natural Gift** uses up the Berry, which gives the type and the power (`NATURAL_GIFTS`, every Berry of the game).
  - **Fusion Flare and Fusion Bolt:** double power when the other was the last move that hit in the same turn (`field.fusion`).
  - **Relic Song** changes Meloetta between its two forms when it hits, until the battle ends or it leaves (`mon._form`).
  - **Water Sport:** Fire moves do a third for five turns (`field.watersport`). **Crafty Shield:** no status moves from others for its team this turn, except those for everyone, such as Perish Song.
  - **Rototiller:** +1 Atk and +1 SpA for every grounded Grass type, the foe's too. **Gear Up** does it for Plus and Minus in its team, and Magnetic Flux raises Def and SpD for both abilities.
  - **Bleakwind, Wildbolt and Sandsear Storm** never miss in rain, like Thunder and Hurricane (`RAIN_SURE`).
  - **Techno Blast** is Normal, or the type of the Drive that Genesect holds (§8).
  - **Freeze Shock and Ice Burn** (Black and White Kyurem) charge for a turn and hit in the next, with a 30% chance to paralyze or burn. Each has an animation for its first turn.
  - Pixilate, Normalize and the like don't change moves that find their own type (`OWN_TYPE`: Hidden Power, Weather Ball, Judgment, Natural Gift, Techno Blast).
- **Transform** copies the target's species, types, stats (not HP), moves (5 PP each), stat stages and ability. It fails on a Pokémon with an Illusion.
- **Powder moves** fail on Grass types.
- **Thunder Wave** fails on Ground types.

### Double battles (`battle-double.js`)

`startBattle({ ..., double: true })`, which passes it on to `new Battle`. For regions from Hoenn on (§21); Kanto and Johto have none. The rules are the official ones of the latest games. The screen is in §17.

- **Where they come from:**
  - `doubles: { wild: 10, trainers: 20 }` in `addRegion`: two wild Pokémon appear together 10% of the time in every place (`ACT.explore`), and 20% of the route trainers with two Pokémon or more fight a double battle (`double` in `locationTrainers`, always the same ones). Without `doubles` a region has none.
  - `double: true` on a gym: its battle and its rematches.
  - The second wild Pokémon is rolled like the first one, and only comes if the player has two that can fight.

- **Starting one** needs two Pokémon that can fight on both sides. Otherwise `double` is ignored and it's a single battle (`battle.double` says which).
- **Spots:** `p` and `p2` are yours, `e` and `e2` the foe's. `side` in the engine's code means a spot. The two spots of a team share the party and the side's effects (`cond`), and each has its own Pokémon (`active`) and effects on it (`vol`).
  - In new code, ask `team(side) === 'p'` for "is it yours?", never `side === 'p'`. Go over `this.spots` for everyone, `foes(side)`, `ally(side)` (null in single battles) and `up(side)` for who is standing.
  - Effects that wait for whoever is in a spot (Wish, Healing Wish, Future Sight, a Z-Move's healing) are in `spotCond(side)`. Leech Seed heals the spot it came from.
  - Infatuation, binding, Block and Lock-On remember who caused them and end when that one leaves (`forget`).
- **Actions:** `turn({ p: action, p2: action })`, one for each of your Pokémon that can fight, or `{ type: 'run' }` / `{ type: 'forfeit' }` for both. A move can have a `target` spot; `targetChoices(side, move)` lists the ones to choose from (empty: there's nothing to choose). Z-Moves and Max Moves can't go to the partner, because their scenes show one Pokémon from each side. `moveHint(idx, gimmick, side, target)` gives the effectiveness on each.
- **Turn order:** worked out again after every move, so Tailwind or a slowed foe counts at once.
- **Targets** (`aim`):
  - Spread moves hit both foes (`spread: true`) or the partner as well (`spread: 'all'`: Earthquake, Surf, Explosion...), each for 75% while there's more than one target. Each target has its own accuracy check, Protect and critical hit. Life Orb takes its price once. Max Moves and Z-Moves hit one.
  - Is the chosen foe down already, the move goes for the other one.
  - Outrage, Thrash, Petal Dance, Uproar, Struggle, a Ghost's Curse and moves called by Metronome and the like pick a foe at random. Counter, Mirror Coat and Comeuppance go for whoever hit last.
  - Follow Me and Rage Powder draw in the foes' moves with one target (Rage Powder not from Grass types and Overcoat), and Lightning Rod every such Electric move, also the partner's. Stalwart ignores all of it.
- **Moves with a partner:** Helping Hand (×1.5), Coaching, Dragon Cheer (+1 critical-hit stage, +2 for Dragon types), Magnetic Flux, After You, Quash, Ally Switch (fails more often in a row, like Protect). Heal Pulse and Pollen Puff can heal the partner, Acupressure can go to it, and Howl and Life Dew work on both.
- **Abilities:** Friend Guard (the partner takes 25% less), Telepathy, Healer (30% a turn), Plus (Sp. Atk ×1.5 next to Plus or Minus). Intimidate and Frisk work on both foes, Download adds up their defenses, Trace picks one, and Imposter copies the one across.
- **Screens** take a third off instead of half.
- **Max Moves** lower the stats of both foes and raise the partner's too, and G-Max effects hit both foes. **One gimmick for each side**, as in single battles.
- **Replacements** come one at a time (state `forceSwitch`, `choosing` is the spot), yours before the trainer's. Is nobody left, the spot stays empty (`active` −1, `NOBODY`) and the other Pokémon fights on alone. A Pokémon you revive fills it at the end of the turn. Easy mode makes no offer in double battles.
- **Two wild Pokémon:** no Poké Balls until one is down (`canThrow`). Running away takes both of yours, by the fastest on each side.
- **Exp. Points:** both of your Pokémon that are out fought, so both get the full amount.
- **Events:** `side` can be any spot, `stages` and `refresh` carry all four, `attack` also `target` (a list) and `results` (by spot), `catch` has `side`, and `{ t: 'swap', side, with }` is Ally Switch.

---

## 10. Status conditions and volatile effects

| Condition | Effect |
|---|---|
| Burn | 1/16 HP each turn; halves physical damage. Fire types are immune |
| Poison | 1/8 HP each turn. Poison and Steel types are immune |
| Bad poison (`tox`) | Toxic and Toxic Spikes ×2. 1/16 HP, then 2/16, 3/16... each turn. The counter resets when the Pokémon switches out. Shown as PSN |
| Paralysis | Speed ×0.5; 25% chance it can't move. Electric types are immune |
| Sleep | The counter starts at 2–4 and drops by 1 each time the Pokémon tries to act (2 with Early Bird). At 0 it wakes up and acts that turn, so it sleeps for 1–3 turns |
| Freeze | 20% chance each turn to thaw. Ice types and Pokémon in sun are immune |
| Confusion (volatile) | The counter starts at 2–5 and drops by 1 before each action. At 0 it snaps out and acts, so it lasts 1–4 actions. While confused, 1/3 chance to hit itself with a 40-power typeless physical hit |
| Infatuation (volatile) | Needs opposite genders. 50% chance it can't move. Ends when the Pokémon it loves leaves the field |
| Disable (volatile) | From Disable or Cursed Body. The move can't be picked for 4 turns (counted at end of turn). Doesn't affect Dynamaxed Pokémon |
| Flinch (volatile) | Loses this turn's move |
| Other volatiles | Taunt (3 turns, no status moves), Encore (3 turns, repeats its last move), Yawn (falls asleep at the end of next turn), Leech Seed (1/8 to the seeder each turn), Curse (1/4 each turn), binding moves (1/8 each turn for 4–5 turns, trapped), Perish Song (faints after 3 turns), Heal Block, Throat Chop (no sound moves for 2 turns), Magnet Rise (5 turns, immune to Ground), Smack Down (grounded), Ingrain / Aqua Ring (1/16 heal each turn), Substitute, Focus Energy, Minimize, Defense Curl, Stockpile, Charge, Destiny Bond |

- **One major status at a time:** burn, poison (or bad poison), paralysis, sleep or freeze.
- **Moves that block status:** Safeguard (5 turns, your side) and Uproar (no one can fall asleep). Rest puts the user to sleep for 2 turns and heals it fully.
- **Misty Terrain** blocks all status and confusion on grounded Pokémon. **Electric Terrain** blocks sleep.
- **Order of "can't move" checks:** recharge, sleep (Snore and Sleep Talk still work), freeze (Flame Wheel, Flare Blitz, Scald and Scorching Sands thaw the user), flinch, a move that can't be used now (Disable, Taunt, Encore, Imprison, Gravity, Heal Block, Throat Chop), confusion, infatuation, paralysis.
- **Hub status:** status stays after battle until it's healed by Auto heal (§1) or with Full Heal. Bad poison stays bad poison. Confusion, infatuation and the other volatiles end with the battle.

---

## 11. Weather and terrain

- **Duration:** both last **5 turns**. So do Reflect, Light Screen, Safeguard, Mist, Gravity, Trick Room, Wonder Room and Magic Room; Tailwind lasts 4. Using one of the three rooms again while it's up ends it.
- **Sources:**
  - Weather: the moves Sunny Day, Rain Dance, Sandstorm, Snowscape and Hail; Drought (sun); Max Flare (sun), Max Geyser (rain), Max Rockfall (sand) and Max Hailstorm (hail).
  - Terrain: the moves Electric, Grassy, Psychic and Misty Terrain; Electric Surge; Max Lightning, Max Overgrowth, Max Mindstorm, Max Starfall, and Genesis Supernova (Psychic).
  - Weather Ball changes type and doubles in power with the weather. Synthesis and Moonlight heal 2/3 in sun and 1/4 in other weather.
- **Sun:** Fire ×1.5 and Water ×0.5. Solar Beam is normal. No Pokémon can be frozen. Thunder and Hurricane drop to 50% accuracy.
- **Rain:** Water ×1.5 and Fire ×0.5. Thunder and Hurricane never miss. Solar Beam is halved.
- **Sandstorm:** 1/16 damage each turn, except to Rock, Ground and Steel types and to Sand Veil, Sand Rush, Sand Force and Overcoat. Rock types get ×1.5 Sp. Def. Solar Beam is halved.
- **Hail** (the move Hail and Max Hailstorm): 1/16 damage each turn, except to Ice types and to Ice Body, Snow Cloak and Overcoat. Blizzard never misses. Solar Beam is halved.
- **Snow** (Snowscape, as in Scarlet/Violet): no damage. Ice types get ×1.5 Defense. Blizzard never misses. Solar Beam is halved. Ice Body heals in snow too.
- **Cloud Nine and Air Lock:** while one is on the field, the weather has no effect (it still counts down). The weather's label says so.
- **The primal weathers** (`field.primal`) last as long as a Pokémon with the ability is out, and no other weather can replace them, except another of the three.
  - **Extremely harsh sunlight** (Desolate Land): like sun, but Water attacks don't work at all.
  - **Heavy rain** (Primordial Sea): like rain, but Fire attacks don't work at all.
  - **Strong winds** (Delta Stream): Flying types lose their weaknesses to Electric, Ice and Rock.
- **Magic Room:** held items have no effect.
- **Castform** (Forecast): Fire in sun, Water in rain, Ice in hail and snow, with its own look (`updateForms`). It is Normal again when the weather ends and after the battle.
- **Cherrim** (Flower Gift) opens in sun, with its own look: it and its partner have 50% more Attack and Sp. Def (`flowerGift`). It closes when the sun ends and after the battle.
- **Terrains** affect only grounded Pokémon: not Flying types, and not Levitate.
  - **Electric:** Electric moves ×1.3; no sleep.
  - **Grassy:** Grass moves ×1.3; heals 1/16 each turn; Earthquake and Bulldoze ×0.5.
  - **Psychic:** Psychic moves ×1.3; blocks priority moves.
  - **Misty:** Dragon moves ×0.5 against grounded targets; no status or confusion.

---

## 12. Battle gimmicks (`js/data/gimmicks.js`)

- **One per battle:** each side may use **one gimmick, once, per battle**. The player needs the key item.
- **Where the key items come from:**
  - Mega Bracelet: Misty
  - Z-Ring: Erika
  - Dynamax Band: Sabrina
  - Tera Orb: Giovanni
- Each region gives them again, at the same gyms. The old ones are put away during a journey.
- **Boss gimmicks** are listed in §6.

### Mega Evolution

- **How:** the Pokémon must hold its own Mega Stone.
- **Effect:** it changes to the Mega form's types, base stats and Mega ability. Its entry ability triggers again.
- **Kanto's 21 forms:**
  - Venusaur, Charizard X and Y, Blastoise
  - Beedrill, Pidgeot, Alakazam, Slowbro, Gengar
  - Kangaskhan, Pinsir, Gyarados, Aerodactyl
  - Mewtwo X and Y
  - From Legends: Z-A and its Mega Dimension DLC: Raichu X and Y, Clefable, Victreebel, Starmie, Dragonite. Their stats, types and form ids come from PokeAPI; their abilities are the ones Pokémon Champions gave them (Z-A has no abilities).

  | New Mega | Types | HP/Atk/Def/SpA/SpD/Spe | Ability | Stone source |
  |---|---|---|---|---|
  | Raichu X | Electric | 60/135/95/90/95/110 | Electric Surge | Power Plant challenge |
  | Raichu Y | Electric | 60/100/55/160/80/130 | No Guard | Power Plant challenge |
  | Clefable | Fairy/Flying | 95/80/93/135/110/70 | Magic Bounce | Mt. Moon challenge |
  | Victreebel | Grass/Poison | 80/125/85/135/95/70 | Innards Out | Celadon challenge |
  | Starmie | Water/Psychic | 60/100/105/130/105/120 | Huge Power | Seafoam challenge |
  | Dragonite | Dragon/Flying | 91/124/115/145/125/100 | Multiscale | Victory Road challenge |
- **Johto's 9 forms** (stats, types, weights and form ids from PokeAPI). The stones that don't come from a gym come with the places in part 8 of the build (§22):

  | Mega | Types | HP/Atk/Def/SpA/SpD/Spe | Ability | Stone source |
  |---|---|---|---|---|
  | Meganium | Grass/Fairy | 80/92/115/143/115/80 | Mega Sol | starter's stone |
  | Feraligatr | Water/Dragon | 85/160/125/89/93/78 | Dragonize | starter's stone |
  | Ampharos | Electric/Dragon | 90/95/105/165/110/45 | Mold Breaker | Cyndaquil's stone |
  | Steelix | Steel/Ground | 75/125/230/55/95/30 | Sand Force | Route 32 challenge |
  | Scizor | Bug/Steel | 70/150/140/65/100/75 | Technician | National Park challenge |
  | Heracross | Bug/Fighting | 80/185/115/40/105/75 | Skill Link | Ilex Forest challenge |
  | Skarmory | Steel/Flying | 65/140/110/40/100/110 | Stalwart | Route 45 challenge |
  | Houndoom | Dark/Fire | 75/90/90/140/90/115 | Solar Power | Burned Tower challenge |
  | Tyranitar | Rock/Dark | 100/164/150/95/120/71 | Sand Stream | Mt. Silver challenge |
- **Hoenn's 24 forms** (stats, types, weights and form ids from PokeAPI, abilities from Pokémon Showdown). The challenges come with the places in part 8 of the build, the rest with parts 10 and 11 (§22):

  | Form | Types | HP/Atk/Def/SpA/SpD/Spe | Ability | Source |
  |---|---|---|---|---|
  | Sceptile | Grass/Dragon | 70/110/75/145/85/145 | Lightning Rod | starter's stone |
  | Blaziken | Fire/Fighting | 80/160/80/130/80/100 | Speed Boost | starter's stone |
  | Swampert | Water/Ground | 100/150/110/95/110/70 | Swift Swim | starter's stone |
  | Gardevoir | Psychic/Fairy | 68/85/65/165/135/100 | Pixilate | Route 117 challenge |
  | Sableye | Dark/Ghost | 50/85/125/85/115/20 | Magic Bounce | Granite Cave challenge |
  | Mawile | Steel/Fairy | 50/105/125/55/95/50 | Huge Power | Granite Cave challenge |
  | Aggron | Steel | 70/140/230/60/80/50 | Filter | Victory Road challenge |
  | Medicham | Fighting/Psychic | 60/100/85/80/85/100 | Pure Power | Mt. Pyre challenge |
  | Manectric | Electric | 70/75/80/135/80/135 | Intimidate | Route 110 challenge |
  | Sharpedo | Water/Dark | 70/140/70/110/65/105 | Strong Jaw | Fortree Outskirts challenge |
  | Camerupt | Fire/Ground | 70/120/100/145/105/20 | Sheer Force | Jagged Pass challenge |
  | Altaria | Dragon/Fairy | 75/110/110/110/105/80 | Pixilate | Meteor Falls challenge |
  | Banette | Ghost | 64/165/75/93/83/75 | Prankster | Mt. Pyre challenge |
  | Chimecho | Psychic/Steel | 75/50/110/135/120/65 | Levitate | Mt. Pyre challenge |
  | Absol | Dark | 65/150/60/115/60/115 | Magic Bounce | Fortree Outskirts challenge |
  | Absol Z | Dark/Ghost | 65/154/60/75/60/151 | Sharpness | Sky Pillar challenge |
  | Glalie | Ice | 80/120/80/120/80/100 | Refrigerate | Shoal Cave challenge |
  | Salamence | Dragon/Flying | 95/145/130/120/90/120 | Aerilate | Sky Pillar challenge |
  | Metagross | Steel/Psychic | 80/145/150/105/110/110 | Tough Claws | Victory Road challenge |
  | Latias | Dragon/Psychic | 80/100/120/140/150/110 | Levitate | Mirage Island challenge |
  | Latios | Dragon/Psychic | 80/130/100/160/120/110 | Levitate | Mirage Island challenge |
  | Primal Kyogre | Water | 100/150/90/180/160/90 | Primordial Sea | Archie, Seafloor Cavern (Champion) |
  | Primal Groudon | Ground/Fire | 100/180/160/150/90/90 | Desolate Land | Maxie, Jagged Pass (Champion) |
  | Rayquaza | Dragon/Flying | 105/180/100/180/100/115 | Delta Stream | none: it knows Dragon Ascent |
- **Sinnoh's 11 forms** (stats, types, weights and form ids from PokeAPI, abilities from Pokémon Showdown). Their stones come with the places in part 8 of the build (§22). Gardevoir, Glalie and Chimecho keep theirs from Hoenn:

  | Mega | Types | HP/Atk/Def/SpA/SpD/Spe | Ability | Stone source |
  |---|---|---|---|---|
  | Staraptor | Fighting/Flying | 85/140/100/60/90/110 | Contrary | Piplup's stone |
  | Lopunny | Normal/Fighting | 65/136/94/54/96/135 | Scrappy | Turtwig's stone |
  | Garchomp | Dragon/Ground | 108/170/115/120/95/92 | Sand Force | Victory Road challenge |
  | Garchomp Z | Dragon | 108/130/85/141/85/151 | Levitate | Turnback Cave challenge |
  | Lucario | Fighting/Steel | 70/145/88/140/70/112 | Adaptability | Iron Island challenge |
  | Lucario Z | Fighting/Steel | 70/100/70/164/70/151 | Aura Guard | Victory Road challenge |
  | Abomasnow | Grass/Ice | 90/132/105/132/105/30 | Snow Warning | Mt. Coronet challenge |
  | Gallade | Psychic/Fighting | 68/165/95/65/115/110 | Inner Focus | Route 209 challenge |
  | Froslass | Ice/Ghost | 70/80/70/140/100/120 | Snow Warning | Lake Acuity challenge |
  | Heatran | Fire/Steel | 91/120/106/175/141/67 | Water Compaction | Stark Mountain challenge |
  | Darkrai | Dark | 70/120/130/165/130/85 | Bad Dreams | Stark Mountain challenge |
- **Unova's 8 forms** (data from PokeAPI and Pokémon Showdown). The challenges come with the places in part 8 of the build, the starters' stones with part 10 (§22):

  | Mega | Types | HP/Atk/Def/SpA/SpD/Spe | Ability | Stone source |
  |---|---|---|---|---|
  | Emboar | Fire/Fighting | 110/148/75/110/110/75 | Mold Breaker | starter's stone |
  | Excadrill | Ground/Steel | 110/165/100/65/65/103 | Piercing Drill | starter's stone |
  | Scolipede | Bug/Poison | 60/140/149/75/99/62 | Shell Armor | starter's stone |
  | Audino | Normal/Fairy | 103/60/126/80/126/50 | Healer | Route 5 challenge |
  | Scrafty | Dark/Fighting | 65/130/135/55/135/68 | Intimidate | Twist Mountain challenge |
  | Eelektross | Electric | 85/145/80/135/90/80 | Eelevate | Victory Road challenge |
  | Chandelure | Ghost/Fire | 60/75/110/175/110/90 | Infiltrator | Celestial Tower challenge |
  | Golurk | Ground/Ghost | 89/159/105/70/105/55 | Unseen Fist | Dragonspiral Tower challenge |
- **Without a stone:** Rayquaza Mega Evolves if it knows Dragon Ascent (its key in `MEGA_FORMS` is the move, with `move: true`) and doesn't hold a Z-Crystal. It needs the Mega Bracelet and uses the battle's gimmick like the others. `megaKey(mon)` says what a Pokémon Mega Evolves with.
- **Primal Reversion** (`primal: true`, `primalReversion`): Kyogre with the Blue Orb and Groudon with the Red Orb change by themselves when they come into battle, before their ability works, on both sides and without a key item. It doesn't use the battle's gimmick, but a Primal Pokémon can't Dynamax, Terastallize or Mega Evolve. It keeps its form until the battle ends, also on the bench. The orbs are items like Mega Stones (`kind: 'mega'`): there is one of each, and they can't be knocked off, stolen or sold.
- **Starter stones** (`STARTER_STONES`): your own starter's stone(s) come from the second gym (Misty, Bugsy, Brawly). The Mart sells the other two starters' stones at 8 badges. Typhlosion has no Mega, so Cyndaquil gets Ampharosite.

### Z-Moves

- **How:** a type Z-Crystal upgrades a move of that type once. The crystal is not used up.
- **Damaging moves** become the type's Z-Move with `zPower` power:

  | Base power | Z power |
  |---|---|
  | ≤55 | 100 |
  | ≤65 | 120 |
  | ≤75 | 140 |
  | ≤85 | 160 |
  | ≤95 | 175 |
  | ≤100 | 180 |
  | ≤110 | 185 |
  | ≤125 | 190 |
  | ≤130 | 195 |
  | higher | 200 |

  Fixed-damage moves get 100, Mega Drain 120, and multi-hit moves use `zpow`.
- **Status moves** keep their effect and add a Z-Power bonus (`Z_STATUS_EFFECTS`): a stat boost, a full heal, or resetting lowered stats.
- **Exclusive crystals:**
  - Pikanium Z: Volt Tackle → Catastropika (210)
  - Snorlium Z: Giga Impact → Pulverizing Pancake (210)
  - Eevium Z: Last Resort → Extreme Evoboost (+2 to all stats)
  - Mewnium Z: Psychic → Genesis Supernova (185, Psychic Terrain)
- **Accuracy:** damaging Z-Moves never miss. Z status moves keep their accuracy.

### Dynamax

- **Effect:** lasts 3 turns. HP and max HP are doubled, then halved (rounded up) when it ends. It ends early on a switch or a faint.
- **Max Moves:** all moves become Max Moves, and status moves become Max Guard.
  - **Power:** by base power: ≤40, ≤50, ≤60, ≤70, ≤100, ≤140, higher.
    - Normal table: 90, 100, 110, 120, 130, 140, 150.
    - Fighting and Poison table: 70, 75, 80, 85, 90, 95, 100.
  - **Effects:** each type's Max Move adds a stat change, weather or terrain (`MAX_MOVES`).
  - Max Moves never miss.
- **Immunities:** a Dynamaxed Pokémon can't flinch and can't be disabled.

### Gigantamax (`GMAX_FORMS`, `gmaxOf`)

- **Who:** the 13 species below (12 of Kanto's and Garbodor), after having **Max Soup** once (`mon.gmax`). It works on any Pokémon of those species, and the Party card then shows "Can Gigantamax". The soup can't be used on a species without a form, or twice on the same Pokémon.
- **After evolving:** the soup stays with the Pokémon, but it only does something while its species has a form: a Pikachu that evolves into Raichu can't Gigantamax any more.
- **Effect:** it's a Dynamax (same button, same 3 turns, same HP), but the Pokémon takes its Gigantamax form, and its Max Move of the form's type becomes its **G-Max Move**. That has the same power as the Max Move and its own effect instead of the stat change, weather or terrain.

  | Pokémon | G-Max Move (type) | Effect |
  |---|---|---|
  | Venusaur | G-Max Vine Lash (Grass) | A foe that isn't Grass type loses 1/6 of its max HP at the end of each turn, for 4 turns (`cond.lash`, `GMAX_LASH_TURNS`). It stays if the foe switches |
  | Charizard | G-Max Wildfire (Fire) | The same, for foes that aren't Fire type |
  | Blastoise | G-Max Cannonade (Water) | The same, for foes that aren't Water type |
  | Butterfree | G-Max Befuddle (Bug) | Poison, paralysis or sleep, at random |
  | Pikachu | G-Max Volt Crash (Electric) | Paralysis |
  | Meowth | G-Max Gold Rush (Normal) | Confusion, and coins after the battle: level × 100, then × 200, × 300 for each further use |
  | Machamp | G-Max Chi Strike (Fighting) | Critical-hit stage +1, up to +3 (`vol.critUp`) |
  | Gengar | G-Max Terror (Ghost) | The foe can't switch out or run |
  | Kingler | G-Max Foam Burst (Water) | Foe's Speed −2 |
  | Lapras | G-Max Resonance (Ice) | Aurora Veil for 5 turns: half damage from physical and special moves. Doesn't add up with Reflect or Light Screen; Brick Break and the like remove it |
  | Eevee | G-Max Cuddle (Normal) | A foe of the opposite gender falls in love |
  | Snorlax | G-Max Replenish (Normal) | 50% chance to get back a Berry it ate |
  | Garbodor | G-Max Malodor (Poison) | Poison |

- **Bosses:** `gimmick.gmax: true` makes a boss's Dynamax a Gigantamax: Lorelei (Lapras) and Bruno (Machamp).

### Terastallization

- **Effect:** the Pokémon becomes its single Tera type. This affects its defense, its STAB (§9) and the 60-power floor for weak moves of that type.
- **Default Tera type:** the species' first type. A Tera Shard changes it to any type, and 5 shards of a type from the Tera Den to that type (§5).
- **The Champion** Terastallizes his last Pokémon.

---

## 13. Abilities (`js/data/abilities.js`)

### Data

- **Coverage:** 190 abilities, with real ability lists from the latest games for all 649 Pokémon and all 73 Mega and Primal forms of the five regions.
- **Slots:** `mon.ability` is a slot: 0, 1 or `'H'` (hidden). The actual ability comes from `abilityOf(mon)`, so evolving keeps the slot.
- **Rolls:**
  - Wild Pokémon and route trainers: **2% (1 in 50)** for the hidden ability, otherwise slot 0 or 1 at random.
  - The starter: never hidden.
  - Old saves: random regular slot.
- **Mega forms** use `MEGA_ABILITY`:

  | Mega form | Ability |
  |---|---|
  | Venusaur | Thick Fat |
  | Charizard X | Tough Claws |
  | Charizard Y | Drought |
  | Blastoise | Mega Launcher |
  | Alakazam | Trace |
  | Gengar | Shadow Tag |
  | Kangaskhan | Parental Bond |
  | Pinsir | Aerilate |
  | Gyarados | Mold Breaker |
  | Aerodactyl | Tough Claws |
  | Mewtwo X | Steadfast |
  | Mewtwo Y | Insomnia |
  | Slowbro | Shell Armor |
  | Pidgeot | No Guard |
  | Beedrill | Adaptability |
  | Raichu X | Electric Surge |
  | Raichu Y | No Guard |
  | Clefable | Magic Bounce |
  | Victreebel | Innards Out |
  | Starmie | Huge Power |
  | Dragonite | Multiscale |
  | Meganium | Mega Sol |
  | Feraligatr | Dragonize |
  | Ampharos | Mold Breaker |
  | Steelix | Sand Force |
  | Scizor | Technician |
  | Heracross | Skill Link |
  | Skarmory | Stalwart |
  | Houndoom | Solar Power |
  | Tyranitar | Sand Stream |
  | Sceptile | Lightning Rod |
  | Blaziken | Speed Boost |
  | Swampert | Swift Swim |
  | Gardevoir | Pixilate |
  | Sableye | Magic Bounce |
  | Mawile | Huge Power |
  | Aggron | Filter |
  | Medicham | Pure Power |
  | Manectric | Intimidate |
  | Sharpedo | Strong Jaw |
  | Camerupt | Sheer Force |
  | Altaria | Pixilate |
  | Banette | Prankster |
  | Chimecho | Levitate |
  | Absol | Magic Bounce |
  | Absol Z | Sharpness |
  | Glalie | Refrigerate |
  | Salamence | Aerilate |
  | Metagross | Tough Claws |
  | Latias | Levitate |
  | Latios | Levitate |
  | Primal Kyogre | Primordial Sea |
  | Primal Groudon | Desolate Land |
  | Rayquaza | Delta Stream |
  | Emboar | Mold Breaker |
  | Excadrill | Piercing Drill: its contact moves get through Protect and the like, with 1/4 of their damage |
  | Audino | Healer |
  | Scolipede | Shell Armor |
  | Scrafty | Intimidate |
  | Eelektross | Eelevate: Ground moves can't hit it, and each knockout raises its highest stat (without HP) by 1 |
  | Chandelure | Infiltrator |
  | Golurk | Unseen Fist: the same as Piercing Drill |

- **Boss abilities** (`BOSS_ABILITY`, by species): gym leaders, the Elite Four and the Champion always use these, e.g. Gyarados has Intimidate, Alakazam Magic Guard, Gengar Cursed Body, Dragonite Multiscale and Cloyster Skill Link. The engine test checks that every entry is legal for its species. `LATER_BOSS_ABILITY` holds, by the number of a region, older Pokémon that only have one from that region on (2: Kanto's, such as Pidgeotto and Magneton). In the main list they would change the bosses and the Tower of finished regions. `bossAbility(id, gen)` looks in the main list and in those up to `gen`.
- **Gender:** the female share is stored in eighths, and genderless is −1. It is rolled when the Pokémon is created.
- **Display:** the gender sign shows in battle and on the Party card, with the ability name, a "Hidden" tag and a description.

### Engine rules

- **`ab(side)`:** a side's working ability. It is `null` while the foe's Neutralizing Gas is active.
- **`tab(side)`:** the same, except that the foe's **Mold Breaker, Turboblaze or Teravolt** (`MOLD_BREAKERS`) ignores the defensive abilities listed in `BREAKABLE` during its moves.
- **Trace and Transform** store a copied ability in the volatile state. Trace can't copy Trace, Imposter, Neutralizing Gas, Forecast, Flower Gift, Multitype, Illusion or Zen Mode. Moves can't change Truant, Multitype and Zen Mode (`FIXED_ABILITIES`), and nothing takes Multitype and Zen Mode away (`LASTING_ABILITIES`).
- **Banner:** a banner (`{t:'ability'}`) shows whenever an ability does something visible.

### Effects by group

- **On entry or Mega Evolution:**
  - **Intimidate:** −1 Atk to the foe. Inner Focus, Own Tempo, Oblivious and Scrappy block it; Rattled gives +1 Spe instead.
  - **Drought:** sets sun. **Drizzle:** rain. **Sand Stream:** a sandstorm. **Snow Warning:** snow. **Desolate Land, Primordial Sea and Delta Stream:** the primal weathers (§11).
  - **Electric Surge:** sets Electric Terrain.
  - **Trace:** copies the foe's ability.
  - **Download:** +1 Atk if the foe's Def < SpD, else +1 SpA.
  - **Imposter:** transforms into the foe.
  - **Illusion** (`disguise`, `vol.guise`): it looks like the last team member that can fight, with that one's name, gender and types on screen, until an attack hits it or it loses the ability (`dropGuise`). The effect hints and the AI see only the disguise (`seemingVol`). A wild Pokémon has no team and so no disguise.
- **Forms:** **Zen Mode** (Darmanitan's hidden ability, `zenModes`): at the end of a turn with half its HP or less it becomes Fire/Psychic with other stats, and turns back above half, on leaving and after the battle.
  - **Message only:** Forewarn, Anticipation, Frisk, Pressure, Mold Breaker, Unnerve, Neutralizing Gas, Cloud Nine and Air Lock announce themselves.
- **Speed:**
  - Chlorophyll (sun), Swift Swim (rain), Sand Rush (sand) and Slush Rush (hail and snow): ×2.
  - Quick Feet: ×1.5 with a status, and no paralysis slowdown.
  - Unburden: ×2 after eating a berry.
  - Prankster: status moves get +1 priority, but don't work on Dark types.
- **Offense:**

  | Ability | Effect |
  |---|---|
  | Technician | ×1.5 for moves with power ≤ 60 |
  | Iron Fist | ×1.2 for punches |
  | Mega Launcher | ×1.5 for pulse moves |
  | Tough Claws | ×1.3 for contact moves |
  | Reckless | ×1.2 for recoil moves |
  | Sheer Force | ×1.3, and the move's added effects are dropped |
  | Sand Force | ×1.3 for Rock, Ground and Steel moves in sand |
  | Analytic | ×1.3 if the target already moved |
  | Rivalry | ×1.25 against the same gender, ×0.75 against the opposite |
  | Strong Jaw | ×1.5 for biting moves (`bite`) |
  | Sharpness | ×1.5 for slicing moves (`slice`) |
  | Aerilate | Normal moves become Flying, ×1.2 |
  | Pixilate / Refrigerate | Normal moves become Fairy / Ice, ×1.2 |
  | Normalize | every move becomes Normal, ×1.2 |
  | Protean | becomes the type of the first move it uses each time it comes in |
  | Dragonize | Normal moves become Dragon, ×1.2 |
  | Mega Sol | its own moves work as in sun, whatever the weather is (below) |
  | Parental Bond | a second hit at 25% power |
  | Adaptability | STAB ×2 |
  | Hustle | Atk ×1.5, physical accuracy ×0.8 |
  | Huge Power, Pure Power | Atk ×2 |
  | Defeatist | Atk and SpA halved at ≤ 1/2 HP |
  | Victory Star | accuracy ×1.1 for it and its partner |
  | Toxic Boost | physical moves ×1.5 while poisoned |
  | Flare Boost | special moves ×1.5 while burned |
  | Flower Gift | Atk ×1.5 in sun for it and its partner (and Sp. Def ×1.5) |
  | Slow Start | Atk and Speed halved for its first five turns |
  | Guts | Atk ×1.5 with a status, and burn doesn't halve damage |
  | Solar Power | SpA ×1.5 in sun, and loses 1/8 HP each turn |
  | Overgrow / Blaze / Torrent / Swarm | ×1.5 Atk/SpA for that type at ≤ 1/3 HP |
  | Flash Fire | Fire moves ×1.5 after absorbing a Fire hit |
  | Sniper | crits ×2.25 |
  | Super Luck | +1 critical-hit stage |
  | Tinted Lens | ×2 on resisted hits |
  | Skill Link | always 5 hits |
  | Scrappy | Normal and Fighting moves hit Ghosts |
  | Unaware | ignores the foe's stat stages |
  | No Guard | every move hits, both ways |
  | Compound Eyes | accuracy ×1.3 |
  | Serene Grace | added-effect chances ×2 |
  | Stench | 10% flinch on moves without a flinch chance |
  | Poison Touch | 30% poison on contact |
  | Moxie | +1 Atk after a KO |

- **Defense and immunities:**
  - **Damage cuts:**
    - Thick Fat: Fire and Ice hits use half Atk. Heatproof: Fire hits, and burns hurt half as much.
    - Marvel Scale: Def ×1.5 with a status.
    - Filter and Solid Rock: super-effective hits ×0.75.
    - Multiscale: ×0.5 at full HP.
    - Dry Skin: Fire hits ×1.25. It also absorbs Water, healing ¼, heals 1/8 in rain, and loses 1/8 in sun.
  - **Wonder Guard:** only super-effective hits do damage. Status, weather, hazards and the like still do.
  - **Sturdy:** survives a hit from full HP with 1 HP.
  - **Shell Armor and Battle Armor:** no crits.
  - **Absorb or ignore a move:**
    - Levitate: Ground moves.
    - Flash Fire: Fire moves.
    - Water Absorb: heals ¼ from Water moves.
    - Volt Absorb: heals ¼ from Electric moves.
    - Motor Drive: Electric moves, and +1 Speed.
    - Lightning Rod: Electric moves, and +1 SpA.
    - Sap Sipper: Grass moves, and +1 Atk.
    - Storm Drain: Water moves, and +1 SpA.
    - Wind Rider: wind moves (`wind`), and +1 Atk. A Tailwind on its side gives it +1 Atk too.
    - Soundproof: sound moves.
    - Overcoat: powder moves, and weather damage.
  - **Accuracy:**
    - Wonder Skin: status moves have at most 50% accuracy.
    - Sand Veil (sand) and Snow Cloak (hail): ×0.8.
    - Tangled Feet: ×0.5 while confused.
  - **Shield Dust:** blocks added effects.
  - **Inner Focus:** no flinching, and Intimidate is blocked.
  - **Stat drops from the foe:** Clear Body and White Smoke block all. Hyper Cutter blocks Atk drops, Big Pecks Def drops, and Keen Eye and Illuminate accuracy drops.
  - **Status and volatile immunities:**
    - Own Tempo: no confusion.
    - Oblivious: no infatuation and no Intimidate.
    - Limber: no paralysis.
    - Insomnia and Vital Spirit: no sleep.
    - Immunity: no poison.
    - Water Veil: no burn.
    - Magma Armor: no freeze.
    - Leaf Guard: no status in sun.
  - **Aura Guard:** contact moves do half damage. Mold Breaker ignores it.
  - **Magic Guard:** no indirect damage (weather, status, recoil, Aftermath, Liquid Ooze, Solar Power).
  - **Rock Head:** no recoil.
  - **Contrary:** stat drops become raises and raises become drops. **Simple:** stat changes on it count twice.
  - **Suction Cups:** can't be forced out. **Light Metal:** half the weight. **Heavy Metal:** double.
  - **Damp** (on either side): nobody can use Explosion, Self-Destruct or Misty Explosion, and the foe's Aftermath doesn't work.
  - **Sticky Hold:** its item can't be taken or knocked off, and Knock Off gets no extra power.
- **Reactions:**

  | Ability | Trigger and effect |
  |---|---|
  | Anger Point | a crit maxes Atk |
  | Mummy | contact: the attacker's ability becomes Mummy |
  | Iron Barbs | contact: the attacker loses 1/8 HP, like Rough Skin |
  | Weak Armor | a physical hit: −1 Def, +2 Spe |
  | Justified | a Dark hit: +1 Atk |
  | Water Compaction | a Water hit: +2 Def |
  | Rattled | a Bug, Ghost or Dark hit: +1 Spe |
  | Cursed Body | 30% to disable the move that hit it, for 4 turns |
  | Static / Flame Body / Poison Point | 30% paralysis / burn / poison on contact |
  | Effect Spore | 30% poison, paralysis or sleep on contact (not against Grass types or Overcoat) |
  | Cute Charm | 30% infatuation on contact |
  | Rough Skin | the attacker loses 1/8 of its HP on contact |
  | Color Change | becomes the type of the move that hit it |
  | Aftermath | ¼ damage to the attacker when KO'd by contact |
  | Innards Out | when KO'd by a move, the attacker takes damage equal to the HP the move took |
  | Magic Bounce | status moves aimed at it (status, confusion, foe stat drops) bounce back at the user, before the accuracy check. The move Magic Coat does the same for one turn. Mold Breaker ignores it. Not Z-Moves. A trainer won't aim status moves at a Pokémon whose Magic Bounce it has seen |
  | Liquid Ooze | drain moves hurt the user instead of healing it |
  | Synchronize | passes burn, poison or paralysis back to the Pokémon that caused it |
  | Defiant | +2 Atk when the foe lowers a stat |
  | Competitive | +2 SpA when the foe lowers a stat |
  | Steadfast | +1 Spe on flinch |
  | Pickpocket | takes the attacker's item on contact, if it holds none |

- **End of turn:**
  - Rain Dish heals 1/16 in rain; Ice Body heals 1/16 in hail.
  - Shed Skin: 33% chance to cure its status.
  - Poison Heal: poison heals 1/8 instead of hurting.
  - Bad Dreams: each foe that sleeps loses 1/8.
  - Hydration: cures its status in rain.
  - Harvest: regrows the eaten berry 50% of the time, or always in sun.
  - Speed Boost: +1 Spe, except on the turn it came in. Moody: +2 to one stat and −1 to another, at random.
- **On switch-out:** Regenerator heals ⅓; Natural Cure cures its status.
- **Berries:** Gluttony eats pinch berries at ½ HP. Unnerve stops the foe eating berries.
- **Sleep:** Early Bird wakes up twice as fast.
- **Truant:** loafs around every other turn it wants to move. **Stall:** moves last, even in Trick Room. **Klutz:** its held item has no effect (`held`), except Mega Stones and Z-Crystals.
- **Trapping:**
  - Shadow Tag traps everything except another Shadow Tag.
  - Arena Trap traps grounded Pokémon.
  - Magnet Pull traps Steel types.
  - Ghost types are never trapped. Run Away always escapes from wild battles.
- **Hub effects (lead Pokémon, §5):**
  - Static, Magnet Pull and Flash Fire draw their type.
  - Hustle, Pressure and Vital Spirit raise wild levels.
  - Intimidate and Keen Eye scare off weak Pokémon.
  - Stench, Illuminate and Arena Trap change the item-find rate.
  - **Pickup** works for any party member: 10% after a battle you didn't lose, if it holds nothing, and the item becomes its held item.
    - Base pool: Potion, Poké Ball, Oran, Cheri, Pecha and Rawst.
    - 2+ badges add Super Potion, Great Ball, Sitrus, Chesto, Aspear and Persim.
    - 4+ badges add Hyper Potion, Ultra Ball, Revive and Lum.
    - 6+ badges add the five pinch berries.
  - **Honey Gather** works for any party member that holds nothing: 5% for every ten levels (rounded up) after a battle you didn't lose. The Honey is sold at once for ₽450 (`HONEY_PRICE`).
- **Infiltrator:** its moves go past Substitute, Reflect, Light Screen, Aurora Veil, Safeguard and Mist.
- **Stalwart:** its moves go past Substitute (since Pokémon Champions' update of December 2026; `pastSub` covers it and Infiltrator). Its other effect, ignoring moves and abilities that draw attacks, only matters in double battles.
- **Mega Sol** (`moveWeather(side)`): for its own moves the weather is always sun. Fire ×1.5 and Water ×0.5, Solar Beam without charging and at full power, Weather Ball is Fire, Synthesis and its kind heal ⅔, and Thunder and Hurricane have 50% accuracy. The real weather doesn't change, so the foe's moves and other abilities don't notice it. The banner shows for the moves in `SUN_MOVES` when it isn't really sunny.
- **Only in double battles** (§9): Friend Guard, Healer, Plus, Minus and Telepathy.

---

## 14. Berries

- **How they work:** held only, and eaten once. An eaten berry is gone after the battle unless Harvest regrows it during the battle.
- **Where they come from:** the Mart, Pickup and Harvest. Enemy trainers don't hold berries.

| Berry | Price | Badges | Effect |
|---|---|---|---|
| Oran | 200 | 0 | +10 HP at ≤ ½ HP |
| Sitrus | 600 | 2 | +¼ max HP at ≤ ½ HP |
| Cheri / Chesto / Pecha / Rawst / Aspear | 300 | 0 | Cure paralysis / sleep / poison / burn / freeze |
| Persim | 300 | 0 | Cures confusion |
| Lum | 1,000 | 4 | Cures any status and confusion |
| Liechi / Ganlon / Salac / Petaya / Apicot | 2,000 | 6 | +1 Atk / Def / Spe / SpA / SpD at ≤ ¼ HP (Gluttony: ½) |
| 18 resist berries | 1,000 | 3 | Halve one super-effective hit of their type (Chilan halves any Normal hit) |

- **Resist berries by type:**

  | Berry | Type | Berry | Type |
  |---|---|---|---|
  | Occa | Fire | Payapa | Psychic |
  | Passho | Water | Tanga | Bug |
  | Wacan | Electric | Charti | Rock |
  | Rindo | Grass | Kasib | Ghost |
  | Yache | Ice | Haban | Dragon |
  | Chople | Fighting | Colbur | Dark |
  | Kebia | Poison | Babiri | Steel |
  | Shuca | Ground | Chilan | Normal |
  | Coba | Flying | Roseli | Fairy |

- **When a berry is checked:**
  - when the holder enters (`berryCheck`)
  - after each hit
  - after indirect damage
  - after getting a status or confusion
  - after a confusion self-hit
  - after Harvest
- **Effects of eating:** eating a berry sets Unburden and is remembered for Harvest.

---

## 15. Enemy AI (`chooseEnemyAction`, in `js/engine/battle-ai.js`)

- **Wild Pokémon** pick a random usable move.
- **Trainers** (route trainers, challenges, gyms and the first League run all use the same AI) look at the situation every turn. Trainers with `smart: true` use the smarter AI at the end of this section: the Ace Trainers, Professor Oak, the Battle Tower from set 4 on, gym leaders in rematches from 7 badges on, and the League once you're the Champion. `smart` can also be a number: how often they use it (`thinksAhead`), like 0.5 for rematches with 4–6 badges. A trainer that is recharging or locked into a move skips the choice (`forcedAction`), like you.

### What a trainer knows (`foeView`)

- **Always visible:** your Pokémon's species, types, level, HP bar, status and stat changes.
- **Your moves:** only the ones that Pokémon has used in this battle (`battle.seen.moves`, by uid). For moves it hasn't shown, the trainer guesses one attack of each of its types. The guess uses the stronger of its base Attack and Sp. Atk, with power `40 + level` (kept between 50 and 90). While Dynamaxed, guesses are 120-power Max Moves.
- **Your ability:** only once its banner has shown (`battle.seen.abilities`). Until then it's treated as having none.
- **Your stats:** estimated with IV 15 in every stat, a neutral nature, evenly spread EVs (`1.7 × level` in each stat, at most 85) and no held item.
- **Threat:** the hardest expected hit your Pokémon can land on the trainer's active Pokémon (damage × accuracy, with a fixed 0.92 roll).

### Order of decisions each turn

1. **Finish you first.** If a move knocks your Pokémon out before it can move, use that move.
2. **Heal** (the trainer's one item, `trainer.item`). Only when all of these hold:
   - its Pokémon is at 1/3 HP or less;
   - the item restores at least 20% of max HP, or a Full Restore cures a status;
   - afterwards the Pokémon would survive your expected hit.
   Using the item takes the trainer's turn, and the item is used up.
3. **Switch** to the benched teammate with the best matchup, if it beats the current matchup by more than 0.1 (plus 0.1 per stat boost it would lose, and 0.2 for a Substitute). Never on two turns in a row, while trapped or while Dynamaxed. The switch happens after your own switch or item and before any moves, so the new Pokémon takes your attack.
4. **Otherwise use the best move** (below).

- **Matchup** (`matchup`): best damage it deals (as a share of your HP, capped at 1) minus your threat to it (as a share of its HP, capped at 1). It gets +0.15 if it's faster, and +0.5 if it can knock you out first. A Pokémon switching in takes your hit before it acts, so it loses another half of that threat, and half of what the entry hazards on its side would cost.
- **Send-outs** (`pickSendOut`): when a trainer's Pokémon faints, or it uses U-turn, Volt Switch or Baton Pass, the teammate with the best matchup against your active Pokémon comes out (not the next in party order).

### Move scores (`scoreMove`)

Every score gets a random ×0.85–1.15. Z options also get ×1.5.

- **Turn order:**
  - The trainer works out whether its move goes before your threatening move, from move priority, then Speed.
  - If your next hit would knock its Pokémon out and it moves second, every attack scores 0.01 and every status move 0.005 (it won't get to use it, but an attack still helps if you miss or switch).
  - Status and set-up moves score 0.005 when it's about to faint.
- **Damaging moves** (`aiHit`, which uses the real damage, power and fixed-damage rules):
  - Score = expected damage as a share of your HP (capped at your remaining HP) × accuracy.
  - +1.5 for a knockout before you can move (this is how priority moves like Quick Attack finish a faster foe), +0.5 for a knockout after.
  - Multi-hit moves count as 3 hits (5 with Skill Link); `hits: 2` and `hits: 3` moves count as that many (Triple Axel as 6 hits' worth). Two-turn moves count half, except Solar Beam in sun. A Substitute caps the damage at its HP.
  - Without a knockout: recharge moves ×0.7, Explosion and Self-Destruct ×0.15 (×0.8 below 30% HP), Final Gambit ×0.2, Steel Beam ×0.8 (×0.3 below 60% HP), Focus Punch ×0.6, crash moves by their accuracy. Fake Out +0.3 on its first turn.
- **Moves that would fail** score 0 (`aiFails`): Fake Out after the first turn, Snore while awake, Dream Eater on an awake target, Spit Up / Swallow with nothing stockpiled, Belch before eating a berry, Poltergeist on an empty hand, Last Resort too early, Counter / Mirror Coat (it can't plan on them), status moves into a Substitute, powder moves on Grass types, doubles-only moves, and moves into a Pokémon that is in the air or underground.
- **Moves your shown ability would block or absorb** score 0, with Mold Breaker taken into account.
- **Status moves** (`scoreStatus`):
  - **Major status**, while your Pokémon is above 35% HP and can get it: sleep 0.5; paralysis 0.45 if you're faster, else 0.3; burn 0.45 against a physical attacker, else 0.25; bad poison 0.4; poison 0.25. 0 behind Safeguard.
  - **Confusion:** 0.25 above 40% HP, if you aren't confused and don't have Own Tempo.
  - **Self-boosts:** 0.25 + 0.05 per raised stat, if some stat is below +2 and it would survive two of your hits; else 0.01. Belly Drum 0.45 above 60% HP. Curse (non-Ghost) 0.3.
  - **Lowering your stats:** 0.1 if the stat is above −2 and you have no Mist.
  - **Healing:** below 55% HP, 0.2 + 0.7 × the share of HP missing, if your hits are under half its max HP. Rest 0.5 below 35% HP (or 60% with a status). Pain Split by the HP it would gain.
  - **Field:** Reflect / Light Screen 0.35 against the matching attack type; Stealth Rock 0.35 and Spikes / Toxic Spikes 0.25 when you have 2+ benched Pokémon; Tailwind and Trick Room 0.3 when slower; weather 0.25 and terrain 0.2 when it suits its moves or types.
  - **Others:** Substitute 0.35 above 50% HP when your hits are under 1/4 of its HP; Leech Seed and Yawn 0.35; Encore 0.4 when your last move was a status move; Taunt 0.3 if you've shown status moves; Haze 0.5, Psych Up 0.4 and Roar / Whirlwind 0.45 against +2 or more boosts; Baton Pass 0.4 with +2 or more boosts; Destiny Bond 0.9 when it's about to faint and moves first; Protect 0.35 while you're hurt by poison, burn, Leech Seed, Curse or Perish Song; anything else 0.05.
  - Status Z-Moves with a stat effect score 0.6. Transform scores 1 and Splash 0.01. A status move your seen Magic Bounce would reflect scores 0.001.
- **Bosses** use their gimmick as soon as the chosen Pokémon is out, on a turn when they attack.

### The smarter AI (`trainer.smart`, `js/engine/battle-smart.js`)

- **Two turns ahead.** It plays its good options (up to 4 moves, also with its gimmick, 3 switches and its healing item) against your likely ones (up to 4 moves and 2 switches) in a copy of the battle that runs the real rules (`TryBattle`), with average rolls. Hits and misses are both looked at, weighted by their chance. The position after one turn counts half, and half comes from playing one more turn from there (`nextTurn`).
- **What a position is worth** (`evaluate`), in Pokémon: 0.4 + 0.6 × HP share for each one standing, less for a status, plus entry hazards, screens and other effects. Who wins the race between the two that are out (hits needed, and who is faster) is worth up to 0.35, and being Dynamaxed up to 0.4.
- **Your answer:** half perfect play against its options (`smartMix`), half what looks best for you on average. It takes the best option against that, or any within 0.02. Switching costs 0.03, or 0.25 right after another switch.
- **No cheating.** `smartGuess` builds your Pokémon from what it has seen: moves, abilities and items shown (`battle.seen`). Pokémon that haven't been out are unknown, though it sees how many are left.
  - Moves you haven't shown: the best attack the species can learn for each of its types, plus one other (`likelyMoves`). With all four seen, it guesses nothing. An ability is known if the species has only one.
  - Stats: it expects a well-trained Pokémon (IV 15, 252 EVs in two stats, a fitting nature). It learns from there: from who moves first (`noteOrder`) and from how much each hit does (`noteHit`), as a good player would.
- **Strength:** with equal random teams at Lv 60, it beats the normal AI about 7 times in 10 (73% if only the smarter one has a gimmick; the normal AI gets 66% that way). Against a player who only attacks it wins 77%, and the normal AI 59%.
- **Time:** about 30 ms per choice on a computer, rarely over 150 ms. The UI shows your tap before it starts thinking (`doAction`).
- A new move, item or effect needs nothing extra here if the engine handles it. A new effect in `freshVol` that is an object must go into `NESTED`, or trying things out would change the real battle.

### In double battles (`chooseEnemyActions`, `battle-double.js`)

- **Wild Pokémon** pick a random usable move and one of your Pokémon at random.
- **Trainers** rate everything each Pokémon could do (`spotOptions`: every move on every target, a switch, the healing item), then the pairs (`pairValue`). Knocking something out together is worth more, and both knocking out the same one is a waste. What a spread move does to the partner counts against it. One switch or item a turn.
  - The functions for single battles do the comparing: `duel(me, you, fn)` sets `aiMe` and `aiYou`, the two spots they look at.
- **The smarter AI** (`smartPlan`) plays its 10 best pairs out for one turn against your 5 most likely ones (`PAIR_LIMITS`). It learns speed and strength as in single battles. The first impression still counts a little (`trust`), so it doesn't sacrifice its partner on a guess.
- **Strength:** with equal random teams of four at Lv 50, the normal AI beats a player who picks at random in 86% of 300 battles. The smarter AI beats the normal one in only about 55% (54–56% of 400 each, ±2.5), less than the 7 in 10 of single battles. More plans, other weights and a second turn of looking ahead didn't change that.
- **Time:** up to about 0.2 seconds per turn on a computer.

### Trainer items (`trainerHealItem(rank, badges)`, `TRAINER_HEALS`)

Every trainer except the Training Grounds coach carries one healing item, set from your badge count when the battle starts.

| Trainer | 0–2 badges | 3–5 badges | 6–8 badges |
|---|---|---|---|
| Route trainers and challenges | Potion (20 HP) | Super Potion (60 HP) | Hyper Potion (200 HP) |
| Gym leaders (gym index = badges) | Super Potion | Hyper Potion | Full Restore |
| Elite Four and Champion | Full Restore | | |

- **Full Restore** heals all HP and cures status and confusion. It's for trainers only and isn't sold in the Mart.

---

## 16. Saving

- **Storage:** `localStorage` key `kanto-quest-save-v1`. The save is currently **version 6**.
- **Language:** kept apart from the save, in the `localStorage` key `kanto-quest-lang` (`en` or `zh`; missing means English). Saves hold only ids, so a save works in both languages.
- **When it saves:** after almost every hub action and battle, plus the manual Save button.
- **Saved state:**
  - `region`: where the player is. `starter`, `badges`, `champion`, `dex`, `beaten` and `gyms` below are that region's (`PROGRESS` in `journey.js`)
  - `regions`: the same six for the other regions the player has been to, by id
  - `away`: during a journey, the `party`, `pc`, `bag` and `money` from before it (`CARRIED`), otherwise null
  - `starter`, `party`, `pc` and `bag`
  - `money`, `badges` (a number, 0–8) and `champion` (true or false)
  - `dex.seen`, `dex.caught` and `dex.shiny` (the Shiny Dex; missing until the first shiny)
  - `beaten` (route trainer and challenge keys)
  - `gyms` (rematches won against each leader, by gym index; missing means none)
  - `fastXp`, `easyMode` and `expShare` (switches; missing means off, so older saves need no migration)
  - `autoHeal` (switch; if it's missing, loading switches it on and heals the party)
  - `tower` (missing until the Tower is first opened): `points`, `best` (`streak` and `team`, a list of species), `prizes` (the wins already rewarded) and `run`, the streak in progress or null: `won`, `seed`, `gen` (missing means 1) and `team` (copies of your six, or null between sets). `double` has `best`, `prizes` and `run` once more, for the streak of double battles (missing until its page is first opened)
  - `playedAt` (when it was last saved, shown when the player picks between two saves; may be missing)
- **Each Pokémon stores:**
  - `uid`, `id`, `level`, `xp`, `ivs`, `evs`, `nature`, and optionally `mint` (a nature) and `hyper` (the stats a Bottle Cap was used on)
  - `moves` (with PP), `status`, `slp`
  - `item`, `ability` (a slot), `gender`, and optionally `teraType`, `gmax` (had Max Soup) and `shiny`
  - Stats are recalculated on load.
- **Migration on load:**
  - fills in `item`, `ability` (a random regular slot) and `gender` if they're missing
  - removes battle-only fields (`_mega`, `_dmax`, `_tera`, `_eaten`)
  - recalculates stats and caps HP
  - refunds any XP Candies left in the Bag at their old Mart price (₽500 / ₽1,500 / ₽4,000) and removes them; they were taken out of the game
  - **version 4** (real movesets): every Pokémon's moves are reset to the last 4 level-up moves up to its level (`defaultMoves`), and the TMs of gyms already beaten are added to the Bag
  - **version 5** (natures and EVs): every Pokémon gets 0 EVs and a random nature worked out from its `uid` (`natureFromUid`), so it is the same on every load and device
  - **version 6** (regions): an older save is a Kanto save. It gets `region: 'kanto'` and an empty `regions` and `away`; nothing else changes
- **Loading** a save into the game goes through `enterGame`, which also sets which evolutions work (`openGen`).
- **Old saves:** bump the version (`SAVE_VERSION`) and add a migration whenever the save format changes.

### Accounts (`js/ui/account.js`)

Players can sign up with an email and a password to continue on other devices. It's optional: a guest's save stays on their device only.

- **Service:** Firebase, called through its web addresses (no library to load). Authentication holds the logins; Firestore holds one document per player, `saves/{user id}`, with the save's text in one field, `save`. `firestore.rules` lets each player read and write only their own. It has to be pasted into the Firebase console after every change.
- **Setup:** `js/data/cloud-config.js` holds the project's web API key and project id. Both are public by design, so GitHub's "possible secret" alert about the key is a false alarm: don't revoke the key, because logging in would stop for everyone. The game uses the Identity Toolkit, Token Service and Cloud Firestore APIs. While they're empty, the game shows no account buttons.
- **Free limits** (December 2026): 3,000 players a day, 150 password-reset emails a day, 50,000 reads and 20,000 writes a day, 1 MB per save. A save with 1,000 Pokémon takes about 0.42 MB.
- **The device's copy leads.** The game always plays from `localStorage`. Logged in, each save is sent 5 seconds later, at most every 30 seconds (`UPLOAD_DELAY`, `UPLOAD_GAP`), when the page is left, and at once with the Save button.
- **Comparing** (`syncPlan`): at log-in, when the game opens, when the player comes back to the page after a minute, and when an upload finds that another device saved in the meantime.
  - Only one copy has new progress: it wins, without a question.
  - Both do: the player sees both (region, badges, Pokédex, strongest Pokémon, last played) and picks one. The other is erased.
  - This never happens during a battle or while a window is open; it waits (`calmMoment`).
- **Each upload names the version it replaces**, so two devices can't silently overwrite each other.
- **Logging out** sends the save and removes it from the device. If it can't be sent, it stays.
- **Offline**, the game goes on and syncs later. A login that stops working (a changed password, for example) keeps the progress and asks the player to log in again.
- **A save from a newer version** of the game is never overwritten: the player is asked to refresh.
- **Login on the device:** `localStorage` key `kanto-quest-account` (email and login tokens, never the password).

---

## 17. Battle presentation (`js/ui/battle-ui.js`, `stages*.js`, `css/style.css`)

- **Look:** a Black 2-style layout on a pixel-art stage for each place, gym and League room.
  - Platforms slide in at the start.
  - Trainer battles show the trainer sprite.
  - Pokémon come out of Poké Balls, and text is typed out like a typewriter.
- **Double battles** (`.battle.double`):
  - **Spots:** each Pokémon has a pad of its own (`pad-p`, `pad-p2`, `pad-e`, `pad-e2`), so floating, crystals, Dynamax and shadows work for each. The second pad lies over the first and has no platform. Pokémon are a little smaller (`--fpx`, `--bpx`), and a foe's Dynamax grows less.
  - **HP boxes** are flatter and in pairs (`.info-pair`): types beside the name (not on phones), status in place of the "HP" tag, HP beside the bar. A name row that is too long shrinks to fit (`fitName`). Gold (`.now`) is the one choosing, red (`.aim`) the target pointed at.
  - **Choosing:** `ui.battle.spot` is whose turn it is to choose and `ui.battle.acts` what was chosen. `choose` goes on to the next Pokémon, or starts the turn. Pokémon that have no choice are skipped. The second one has BACK in place of RUN or FORFEIT, and can't use the first one's gimmick, last item or Pokémon to switch to.
  - **Moves** show their effectiveness on each foe by name, and the info says "Hits both foes" for spread moves. If there's a choice, the target comes next (menu `aim`).
  - In new code for this screen use `isMine(side)`, never `side === 'p'`, and go over `b.spots`.
- **Stages** are pixel art in the style of Black/White, painted by code when the battle starts (`mountStage`).
  - **Pixels:** one pixel of the stage is about one pixel of the foe's sprite, in whole pixels of the screen (`--fpx`). A stage is about 400×190 on a computer, 235×295 on an upright phone and 290×235 on a sideways one. It is painted to fit, never stretched.
  - **A stage** is `{ paint({ W, H, hy, K }), pad(px, side) }`. `hy` is where the ground begins (40% of the height) and `K` is the size of things. `paint` returns layers from back to front: pictures, and functions `(ctx, t)` for what moves. `pad` paints a platform.
  - **Colors** come in ramps from dark to light (`inks`), mixed with a dither pattern (`tone`). Shadows lean to blue or purple, and light comes from something in the picture.
  - **What shows:** the foe's HP box covers the top left, yours the bottom right, and the foe stands right of the middle. Put what makes the place special in the middle. Keep the ground calm where Pokémon stand.
  - **Movement** is gentle and small: leaves, water, clouds, flames, mist, sparkles. Nothing flashes, and the brightness of the whole picture stays the same. It stops for players who turned movement off on their device.
  - Moving layers must use whole pixels, colors like `#rrggbb`, and set `globalAlpha` back to 1.
  - **Check** a new stage at all three sizes. It should paint in under 50 ms on a computer.
- **The battle always fits the window,** on every device and in every browser, so nobody has to scroll (`.battle` in `css/style.css`). Only long lists scroll inside their own box, like the Bag. The page itself can't scroll during a battle.
  - **Computers and tablets:** the scene and the panel below it keep their shape. The battle is up to 980px wide, and narrower when the window is low: its height is .675 of its width plus 41px for borders and margins. Change those two numbers when the shape changes.
  - Heights use `dvh`, which is what is left when a phone's browser shows its bars, with `vh` for old browsers.
  - **Check** a change to the battle screen from 260×500 upright and 480×300 sideways up to 2560×1300, in both languages, in all four menus: with a Mega, Dynamax and Tera button at once, a status, confusion and four stat tags.
- **On phones** the battle fills the whole screen (the last block of `css/style.css`). It applies to all windows up to 720px wide and to sideways screens up to 500px tall, so also to small windows on a computer.
  - **Upright** (higher than wide): scene on top, and the bottom 42% (270 to 400px) for text and buttons.
  - **Sideways** (wider than high): scene on the left, and the right 43% (270 to 390px) for text and buttons, or 48% below 320px of height.
  - Text, buttons and HP boxes count in `--p`: one pixel, and less on screens too small for them (upright below 560px of height or 345px of width, sideways below 320px or 620px). Write new sizes there as `calc(12 * var(--p))`.
  - Both Pokémon stand on their platforms, fully in view (`--stand: 1` on `.arena`, `standOnPlatform`). Your HP box sits below your platform on tall screens and beside it on short ones.
  - Sizes in the scene use `--u`, which follows the scene's smaller side, so everything fits on short screens too.
  - Moves are four big buttons in two columns. Every move name and short description, with its Details button, fits without scrolling, in both languages. Check this again when you add longer names or descriptions.
- **Battle sprites** are the animated Black/White GIFs (`img/sprites`, with `back/` for your side; §2). All 649 Pokémon and all 73 Mega and Primal forms have front and back GIFs; these forms use their PokeAPI form id.
  - **Size:** each GIF is cropped tight around the Pokémon, so it is drawn at a size per pixel (`--fpx` for the foe and `--bpx` for your back sprite, set on `.arena`) times its `battleScale` (its official height, §2). Desktop uses .23cqw and .36cqw. Full-screen phone battles use .42 and .5 of `--u` upright, and .36 and .4 of `--u` sideways.
  - **The foe** stands with the GIF's bottom on the middle of its platform. Its sprite is clipped at the platform when it faints. A foe too tall to fit under the top of the scene (Mega Dragonite, and Pidgeotto slightly) sinks into its platform just enough to keep its top in view (`floatLift`).
  - **Your Pokémon** is drawn about twice as big in the bottom-left. Its cut-off bottom hangs `BACK_SINK` (10% of its height) below the bottom edge of the scene, and your platform is mostly off-screen, like in Black 2. A sprite so tall it would reach the foe's HP box (like Fearow) sinks further instead of shrinking.
  - **On phones** your Pokémon stands on its platform like the foe does. One that would reach the foe's HP box is drawn smaller (`--fit`).
  - **Fainting** (`.bsprite.faint`): the Pokémon slides down its whole height, plus how high it hovers, and is hidden once it's down, so no part of it sticks out of the platform. A Terastallized Pokémon first loses its crystal and jewel: they break into shards of its Tera color and it has its normal look again (`breakCrystal`).
- **Hovering and flying species** (`FLOATING_IDS`):
  - Hoverers: 12, 15, 41, 42, 49, 81, 82, 92, 93, 109, 110 and 151. In Johto 166, 176, 187, 188, 189, 200, 201, 226, 233 and 251. Those of Hoenn, Sinnoh and Unova are in one line each of `FLOATING_IDS`.
  - Flyers: 16, 17, 18, 21, 22, 83, 142, 144, 145, 146 and 149. In Johto 169, 193, 249 and 250.
  - Birds and beetles whose sprite stands on its feet (Hoothoot, Ledyba, Murkrow, Skarmory, Gligar) don't float. Mega Skarmory does: a form that flies when its species stands is listed by its form id (10284, and in Hoenn Mega Metagross 10076 and Mega Salamence 10089).
  - A floating foe rises up to 15% of its height, with a gentle bob and a shadow. It rises less if its head would leave the top of the screen.
  - Your floating Pokémon bobs gently in place with no shadow, so the cut edge never shows. On phones it hovers over its platform with a shadow, like the foe.
- **Stat changes:** each raised (blue ▲) or lowered (red ▼) stat has a tag with its stage in the HP box, on both sides (`showStages`). In single battles your own tags sit left of the HP number (`.ib-foot`), so the box doesn't grow over the foe's platform, where Poké Balls land. Tapping an HP box while you choose what to do opens a list of all 7 stats (`stagesModal`). Both windows begin with the types the Pokémon is **weak to** (×2, ×4), those it **resists** (×½, ×¼) and those with **no effect** on it (`Battle.matchups`). The last two are left out when there are none. They follow its types at this moment, Tera included, and its ability. The foe's ability only counts once it has shown itself, as on the move buttons, also when it would change what hits your Pokémon (Scrappy, Mold Breaker). For your own Pokémon it also shows HP and the five stats as the numbers it fights with now, and what they normally are if they changed. Speed counts everything `Battle.speed` does (paralysis, weather abilities, Tailwind, Power items). The foe's numbers are never shown. The engine sends a `stages` event whenever a stage has changed, whatever changed it, so new moves need nothing extra.
- **Status in the HP box:** the status condition (BRN, PSN, PAR, SLP, FRZ) and, next to it, CNF (混乱) while the Pokémon is confused (`confusedChip`). `refresh` and `send` events say who is confused, so anything that starts or ends confusion has to push a `refresh`.
- **HP boxes:** slanted glass panels with a soft glow in the Pokémon's type color (`--ty`, its first type or its Tera type). The level sits in a type-colored tag. The HP bar is glossy and pulses when HP is low. The boxes slide in from the screen edge when a Pokémon comes out.
  - **HP in events:** the engine works out the whole turn before the screen plays it, so `hp`, `send`, `dmax` and `refresh` events carry the HP and max HP of their moment. The boxes show those, never the live `mon.hp` or `mon.stats.hp`. That keeps the total right when Dynamax starts or ends mid-turn.
- **Fainted Pokémon** in every list of your party (Party tab, PC, the strip under the tabs, picking a Pokémon, the battle switch list) are gray and still, with a red border and a red "Fainted" label (`partySprite`, `koLabel`, the `.fainted` class). The small strip has no label.
- **No late or wrong sprites:** `startBattle` loads the pictures of both teams and all balls right away, and the hub already loads your party's (`preload` keeps each one). A Pokémon only comes out once its picture is there, waiting 3 seconds at most (`picture`). While a new picture loads, the sprite is hidden (`.waiting`), so it never shows another Pokémon.
- **Badges** are the official art from the PokeAPI sprite repository (`img/badges`, `badgeUrl`, `badgeImg`): in the top bar, on the gym cards and in the window when you win one. Badges not earned yet are dark silhouettes.
- **Poké Balls** are the ones of Platinum (Gen 4), in `img/balls` (`BALLS`, `ballUrl`, `ballPic`): for the Poké, Great, Ultra and Master Ball a strip of 8 frames of the ball rolling over (16×16 each, the first one at rest) and a picture of it open (16×24). The thrown ball matches the ball used, and a Pokémon is sent out of its own ball (§7). The same pictures are used for the trainer's party row and the "caught before" icon.
  - **Throws:** the ball flies in an arc while rolling over. It is 3.6% of the battle's width, or 5.2 `--u` on phones (`.ball-throw`). It opens when a Pokémon comes out.
  - **Catching:** the ball hits the Pokémon, opens, pulls it in and closes, then always drops onto the middle of the enemy platform (`platformSpot`), the same spot for every Pokémon. It swings there, once every 1.1 s (0.8 s for the swing, then a still moment for suspense), and stars burst out when the catch clicks. In a critical capture (§7) it rattles in the air before it drops.
- **Menus on phones** (`PHONE` in `screens.js`, "Menus on phones" in `style.css`; the same screen limits as the phone battle). Computers keep the normal header, tabs and open pages.
  - The header is about half as tall.
  - The tabs are a bar fixed to the bottom of the screen, each with an icon (third value in `TABS`). Changing tabs scrolls to the top.
  - Long pages fold: each Pokémon in the Party tab, and the groups in the Bag and the Poké Mart. The Bag and the Mart fold on every screen, not only on phones. Tap a title to open or close it. They start closed, and `ui.folds` remembers the open ones until you reload the page.
  - A new group in the Bag or Mart should go through `foldPart` with `always` set, so it folds too.
  - The Bag in battle has two groups that fold the same way: Poké Balls (only in wild battles) and Medicine.
- **Gimmick visuals:** Dynamax scales the sprite up, to at most 1.8× for the foe and 1.25× for your (already big) Pokémon. A Gigantamax form (its own animated sprite, `showForm`) grows less if it would leave the screen or cover the foe's HP box. Each change of form plays as a full scene first ("Changes of form" below).
- **Terastallized sprites** (`js/ui/tera-sprite.js`): the Pokémon's own animated sprite, rebuilt as a crystal in its own colors, wearing its Tera type's jewel.
  - **How:** the GIF is read, every frame is cut into shiny facets, the jewel is drawn on the head, and a new GIF is made (`teraSpriteUrl`). The jewel follows the head from frame to frame (`trackHead`). It takes up to about a second, in short slices, starts as soon as the Tera button is chosen, and the result is kept until the page is closed. If it fails, the normal sprite stays.
  - **Jewels** (`TERA_JEWEL_ART`): one pixel drawing per type, after the real designs (Fire's candelabra, Water's fountain, Dragon's dragon head…).
  - **Head positions:** `HEAD_BACK` for back sprites, `HEAD_FRONT` for fronts, as x and y in the first frame. A species that isn't listed gets a guess (`guessHead`). Two more numbers give the middle of the face, for one whose wings confuse the following, and a fifth how far the head can jump in one frame (normally 5 pixels). A sixth gives the head's movement by hand for single frames, where a wing hides the head: the backs of Aerodactyl and Lugia need it. The jewel sits on the head itself, not on an ear, a fin, a feather or a hump, and it stays there when the Pokémon hops. All 386 species, Unown's shapes and the forms of Castform and Deoxys were checked again in January 2027, from both sides, normal and shiny. So were Sinnoh's 107, their looks and its Mega forms.
- **Move animations** (`js/fx`): every one of the 602 moves has its own, and so have the 18 Max Moves, the 13 G-Max Moves, Max Guard, the 22 Z-Moves and the first turn of two-turn moves. They have their own part below. So has every change of form. Stat changes, status and catching have simpler effects in `battle-ui.js`.
- **Ability banners** slide out on the side of the Pokémon whose ability triggered.
- **Active effects:** a label at the top of the scene (`#field-chip`, `showEffects`) shows the first two active effects with the turns left, the one about to be played included, and how many more there are. Tapping it opens the whole list (`effectsModal`): what each one does (`fieldInfo`) and its turns or layers left, for the whole field, your side and the foe's side.
  - It covers weather, terrain, Trick Room, Wonder Room, Magic Room, Gravity, Reflect, Light Screen, Aurora Veil, Tailwind, Safeguard, Mist, Spikes, Toxic Spikes and Stealth Rock (`activeEffects`). The damage of G-Max Vine Lash, Wildfire and Cannonade isn't in it.
- **Move icons** (`catIcon`): Physical (an orange burst), Special (blue rings) or Status (grey), after the official ones. In battle they are only in the panel next to the move buttons, not on the buttons themselves. They are also with every other move: Party, Pokédex, Move Reminder, learning a move, and the TMs in the Bag and the Mart. On phones the Pokédex's tables show only the icon, without the word, to save room.
- **Item pictures** (`itemPic`, `itemPicUrl`): every item has one, 30×30 pixels in `img/items`, from the PokeAPI sprite repository. A TM is a disc in the color of its move's type (`tm-fire.png`), and Max Soup has the picture of the Max Mushrooms. They show in the Bag, also in battle, the Mart, the Tower's shop and rewards. A new item needs one too; the engine test checks it.
- **Fight menu:**
  - Moves the Pokémon can't use are greyed out; disabled moves show ✕.
  - Struggle appears when no move can be used.
  - Gimmick buttons appear when a gimmick can be used.
  - **Two taps:** the first tap (or click) picks a move and shows its type, PP, power and short description in the panel, with a Details button (`movemore`) when the full text says more. A second tap on the same move uses it. It's the same on computers and phones (`ui.battle.moveSel`, `showMove`).
  - **Gimmick buttons** stay on one line with Back on phones, or they would take their height from the moves. If there is no room, "Terastallize" and its type go below each other inside the button, then the words of the others.
  - **Effectiveness on each move button** (`Battle.moveHint`, `moveEffect`), as in the official games since Sun and Moon: ◎ Super effective, ○ Effective, △ Not very effective or ✕ No effect, against the foe that's out. It shows for every foe, also ones you've never met.
    - It uses the battle's own rules: Freeze-Dry, Scrappy, Gravity, a foe's Tera type, Weather Ball in the current weather, and moves that always do fixed damage (○ unless the type is immune). It also counts the gimmick you've picked, like Aerilate for Mega Pinsir or the Tera type for Tera Blast.
    - **The foe's ability only counts once it has shown itself in this battle** (`foeShown`). Until then a Ground move on a Haunter with Levitate says ◎.
    - Status moves only get a label when they can't work on that Pokémon (✕), like Thunder Wave on a Ground type. Moves you can't use right now have none.
  - A move that can't be used can still be picked to read it, but the second tap does nothing.
  - Turning a gimmick on keeps the picked move, and the panel shows its Z-Move or Max Move.
- **Party menu:** all six Pokémon are in view without scrolling, on every screen: 3 rows of 2, from left to right (`.list-box.party`).
  - Each slot shows the picture, name, level, state and HP. On phones the HP is below the picture, over the whole width of the slot.
  - It must fit from 320×568 upright and 568×320 sideways, in both languages. Check it with a Mega with a status, which has the longest text.
  - **A tap on a slot** opens its info straight away: the same card as in the PC, only for looking, with what the Pokémon is weak to, resists and isn't affected by (a benched one as if it had just come in), and Send out and Cancel at the bottom. There is no menu in between, and on small screens only the card scrolls, so the buttons stay in sight (`pinned` in `modal`). It works for every slot, also the Pokémon in battle and fainted ones, and when you have to pick a replacement. Send out is off when it can't come out, and a line above the buttons says why.
  - When the active Pokémon is trapped, the slots are grey and a note next to Back says why.
- **Order after the battle:**
  1. result text
  2. revert battle forms
  3. Pickup
  4. learn-move prompts
  5. evolutions
  6. save
  7. the `onEnd` callback (badges, rewards, League progress)
- **Title screen and menus** have a "night city" look to match the battles (the last block of `css/style.css`):
  - A starry night sky over a city skyline, with a red glow low on the right.
  - See-through glass panels with slanted corners (top bar, page, cards, pop-ups), slanted tabs, and red glows on the active tab, the selected area and main buttons. The tall-grass button glows green, and caught Pokémon tiles glow green.
  - The title Pokémon stand on a glowing platform above the logo. They sit four in a row when there's room, otherwise two and two (below 660px wide).
  - Menu sprites are scaled to fill their box (so small Pokémon are as easy to see as big ones) and stand on its bottom edge. Unseen Pokémon show as light silhouettes.

---

### The player guide (`js/ui/guide.js`)

- A window with what a player needs to know, opened with the **Guide** button on the title screen and in the top bar. It works without a save, so its texts can't use `S`.
- **Nine topics** that open with a tap, like the Bag's categories (`foldPart`): first steps, battles, double battles, catching, growing stronger, money and items, the four gimmicks, the Tera Den, and after the Champion. The first is open the first time.
- **Short points only:** what to do, what each switch does and what is easy to miss. No formulas, and nothing on natures, IVs or EVs.
- It explains the gimmicks with the texts of the gym rewards (`GIMMICK_HELP`).
- When a rule or button it mentions changes, change the guide too. It must not say that some losses cost nothing (§21).

### Fonts

- **Baloo 2** (`--display`) for titles, battle text, HP boxes and battle buttons; **Nunito** (`--body`) for the menus. Both come from Google Fonts.
- **Chinese** uses the device's own font (`--zh`: PingFang SC, Microsoft YaHei, Noto Sans SC). It comes after the Latin fonts in both lists, so digits and Latin letters keep Baloo 2 or Nunito.
- The shadow behind battle text and buttons is faint (`.1cqw`), so the letters stay clear.
- The type and status tags in the HP boxes are larger in Chinese (`:lang(zh)`), at least 10px.

### Languages (`js/i18n/`)

- The game is in **English** (the default) and **Simplified Chinese**. The button is on the title screen and in the top bar only, so the language never changes during a battle.
- **Texts:** all text on screen goes through `T()`: `T('Save')`, or ``T`${name} fainted!` `` with values. The English text is the key, with `{0}`, `{1}`… for the values, and `zh-text.js` holds the Chinese. Write whole sentences, never pieces joined together, because the word order differs.
- **Names and descriptions** in the data tables stay English in `js/data/`. `zh-data.js` turns them into getters that return the Chinese from `zh-names.js` when `LANG` is `zh`.
- **Names that are also ids** (types, trainer classes, trainer and leader names) stay English in the code. Show them with `typeName`, `className`, `personName` or `trainerName`. Never compare or save a translated name.
- **Translations:** Pokémon, moves, abilities, items, types, Mega forms, Z-Moves and Max Moves use the official Simplified Chinese names (from PokeAPI). Places, badges, gym leaders and trainer classes follow 52poke. Texts that exist only in this game (menus, descriptions, route trainers' names) are our own, using the official terms.

### Move animations (`js/fx`)

- **Look:** like in the 3D games: fire, smoke, water, lightning, rocks, ice and light drawn by the graphics card with WebGL 2, behind and in front of the Pokémon (`Fx.stage`). The Pokémon stay pixel sprites, and move, squash, fade and glow with the show.
- **Two versions of each tool:** `kit.js` has simple ones for browsers without WebGL 2 (`Fx.gpu()` is null). `kit-rich.js` puts better ones with the same names in their place, so every script works with both. A new tool needs both.
- **A script** is a function that gets the show (`f`) and puts tools from `kit.js` in order, such as `f.stream('fire')` or `f.dash().hit({ s: 0.9 })`. Elements (fire, water, thunder…) and shapes (fist, fang, sword…) are in `art.js`.
- **Results:** the engine's `attack` cue says how the move ended (`result`), and the animation follows it. `hit`: the target reacts. `miss`: it steps aside and the attack flies past. `blocked`: a shield stops it. `none`: the target doesn't react. `fail`: no animation.
- **Double battles:** `targetsOf` (`battle-ui.js`) says who a move goes for. `target` is the first one hit and `also` the others: all of them react, and the attack goes to the middle of them. `shielded` are those behind Protect. A move on the own partner turns around. In Z- and Max scenes only the user and its target are there (`.pad.away`).
- **Moves that hit several times** play once per hit, with small differences (`f.i`, `f.n`). Two-turn moves have a first-turn animation in `Fx.CHARGE` (the `chargeup` cue). Where the user leaves the screen, the script ends with `.gone()`: it stays out of sight until the battle hides it (`fx-test.js` checks it). Weather Ball follows the weather (`f.wx`).
- **Z-Moves** (`rich-z.js`, and `rich.js` for Fire; the simple ones are in `scenes-z.js`) are full scenes of 7 to 12 seconds, after Ultra Sun and Ultra Moon: Z-Power flows into the Pokémon (`zpower-X`), it poses with the move's name, then the move plays in a place of its own. Your Pokémon is seen from the front there (`.cine`). HP boxes, platforms and weather are hidden meanwhile (`.arena.cinema`).
- **Max and G-Max Moves** (`scenes-max.js`) take about 3 seconds and stay on the battlefield.
- **Length:** a normal move takes about 1.5 seconds. `Fx.build` speeds up longer scripts (up to 1.5 times) and slows down very short ones. Each hit of a move that hits several times stays short.
- **Text box:** it's empty while a big animation plays (Mega Evolution, Dynamax, Terastallization, Z-Power, Z-Moves, Max Moves: `bigShow` in `battle-ui.js`), so nothing draws the eye away. Normal moves keep "… used …!", the only place that names them.
- **Skipping:** a tap on the scene or the text box skips any move animation.
- **Soft on the eyes:** no strobing. Light over the whole scene always swells and fades over at least 0.6 seconds, never covers more than 75%, and is used at most twice in a show. The scene gets a little darker during a move, so light shows without being bright.
- **Sounds** (`sound.js`) are made in code; there are no sound files. The speaker button turns them off and on (top right, or bottom left on phones), and the choice is kept in the browser (`kanto-quest-sound`).
- **Scripts of their own for WebGL 2** (`Fx.RICH` in `rich.js` and `rich-z.js`): every Z-Move and its Z-Power, and Fire Fang.
  - With WebGL 2, a move uses its `Fx.RICH` script if it has one. It still needs a simple one as well. A Z-Move `z-X` needs a `zpower-X` too, with `scene = true` on both.
  - Lengths: a normal move 1 to 1.7 seconds, with the hit after about half a second; a Z-Power 3 to 6, a Z-Move 7 to 12. The info boxes fade out meanwhile. On a miss or a block, the attack must not leave marks on the target (`f.still`).
  - The Z-Power shows the type's Z-Crystal lighting up with its symbol, then its power streams into the Pokémon. No trainer is shown.
  - The Z-Crystal looks like the official one: a wide, flat diamond of colored glass (about 2.15 times as wide as high), four faces that meet in the middle, the upper left one pale, and the type's symbol inside in black until it lights up. `Fx.CRYSTALS` has each type's color and symbol; trace the symbol from the official art. (The crystals of single Pokémon that came with Ultra Sun and Ultra Moon, such as Solganium Z, have a different, tall shape, which isn't built yet.)
  - Everything is a function of time: `Fx.paint([[show, ms]])` draws any moment. Don't keep anything from one picture to the next.
  - The eye rules above apply. Shakes go through `f.shake`, which zooms in so that the edge of the scene never shows.
  - `Fx.warmGpu()` prepares the graphics card when a battle starts. If the card can't keep up, the pictures get coarser (`Fx.pace`).
  - `tools/fx-review.html` plays them in the real battle screen, new or old, from both sides, in slow motion and at phone size. It doesn't touch any save.
- **Errors:** if an animation fails, it's written to the console and the battle goes on (`Fx.perform`).

### Changes of form (`js/fx/forms.js`)

- Mega Evolution, Terastallization, Dynamax and Gigantamax each play as a full scene over the battlefield, for both sides. The item is shown, but no trainer. A tap skips it, and the Pokémon still changes. The eye rules above apply.
- **Mega Evolution** (about 6 seconds): the Pokémon's own Mega Stone and the Key Stone light up and join, a shell closes around the Pokémon, and it bursts open with the Mega Evolution symbol above it. Rayquaza has no stone (`wish`): the Key Stone calls it alone, with jade and golden light from the sky.
- **Primal Reversion** (`primal` in `forms.js`, as long as Mega Evolution): no Key Stone and no shell. The Blue or Red Orb lights up, water or fire closes over the Pokémon, and it bursts out in its old form with the sign above it. The orbs look as in Omega Ruby and Alpha Sapphire, not like Mega Stones (`primalOrb`, shader `primalorb`): cut gems, every facet a plane that catches the light. The Blue Orb is round with a light blue alpha inside, the Red Orb a drop with a point on top and a golden omega. The signs (`SIGNS` in `forms.js`) are never mirrored. The item pictures show the same two gems.
- **Terastallization** (about 5): the Tera Orb charges, crystals of the Tera type's color grow around the Pokémon and break, and it stands there with its jewel.
- **Dynamax and Gigantamax** (about 7): the Pokémon goes back into its own ball (§7). The Dynamax Band's power turns that ball into a giant, glowing Premier Ball, as in Sword and Shield. It is thrown, and the Pokémon grows in three steps under red storm clouds.
- **A finish for each form** (`Fx.POWERS` in `form-powers.js`): `mega` has the colors of each Mega Stone and what bursts out around that form, `tera` the color and the bits of each type, `gmax` what appears around each Gigantamax form. `fx-test.js` fails if a form has none. A Primal form also names its element and sign there. All nine Johto Mega scenes were measured from both sides, and all 24 of Hoenn from yours and the eight brightest from the foe's: no flashes. Unova's eight and Gigantamax Garbodor were measured from both sides: none.
- Without WebGL 2, `battle-ui.js` shows a simple effect instead.
- `tools/fx-review.html` plays these too. There a Gigantamax scene is called `giga-<form id>`, because `gmax-…` is the G-Max Move. In `Fx.FORMS` it is `gmax-<form id>`.

### Checking and writing animations

- **How to look at them:** serve the folder and open `tools/fx-review.html`. Besides playing an animation, the page has functions for the console: `fixed(id, side)` builds a show that is the same every time, and `sheet(rows, { cols, w })` draws many moments of several shows next to each other. A row is `[id, { at: [ms, …], side: 'e' }]`. A still picture of each important moment shows faults that are easy to miss in motion.
- **What to check:** both sides, phone size (375×812), a tap to skip, the console for shader errors, and one real battle. For Tera, look at the jewel on the first frame and on a later one.
- **Flashing:** measure it, don't judge by eye. The limit: at most 1 flash in any second, where a flash is a quarter of the screen getting clearly brighter within 100 ms. All changes of form measured 0.
- **Pitfalls that have caused faults before:**
  - Colors below 0 or powers of negative numbers give patches of solid red, blue or black. In shaders use `sq(x)` instead of `pow(x, 2.)`, and `max(…, 0.)` around anything that is subtracted. The last pass also guards against it. A few `pow((…) * 9., 2.)` are still in `shaders.js` (the lines with `uOpen` and `uAt`); they have caused no visible fault so far.
  - A shader is often one line of code, so a `//` comment inside it removes the rest.
  - Every sampler needs a texture unit of its own type. If not, the thing isn't drawn at all, and only the console says so.
  - `puffs({ kind: 'smoke' })` gets a hot orange tint unless `gain: 0`.
  - Names set on a show (`Fx.build`) must not be the name of a tool. The ball option is called `caughtIn`, because `f.ball` draws a ball.
  - `f.pillar('water')` looks like a solid block when it is large. The water jets in `form-powers.js` (`geyser`) are spray and mist around a thin core.
  - Loading order matters: `forms.js` needs `Fx.ELEMENT` from `play.js`.

### Other effects on screen

- **Weather icons:** ☀ sun, ☂ rain, ≋ sand, ❄ hail, ❅ snow (`WEATHER_ICON`, CSS `.w-snow` is slower, softer flakes than hail).
- **`hide`:** a Pokémon using Fly, Dig, Dive or Phantom Force fades out (`.offscreen`) until the move hits.
- **`sub`:** a Pokémon behind a Substitute is drawn faded and grey (`.subbed`) until it breaks.
- **Blocked moves:** a move that can't be picked shows ✕, the reason in the move info (`BLOCK_TEXT`: Disabled, Taunted, Encore, Imprisoned, Gravity, Heal Block, Throat Chop, "Eat a Berry first").
- **Trapped:** the party menu says why (`trapText`): roots, a binding move, Mean Look / Block, or the foe's ability.

---

## 18. Code map

Scripts are plain classic `<script>` globals. They load in this order in `index.html`. A new script also goes into `tools/fx-review.html` and `tests/engine-test.js` if they need it; `fx-test.js` reads its list from `index.html`. `battle-moves.js`, `battle-ai.js` and `battle-smart.js` must load right after `battle.js`:

| File | Holds |
|---|---|
| `js/i18n/lang.js` | `LANG`, `setLang`, `T`, `typeName`, `className`, `personName`, `trainerName`. Loads first |
| `js/i18n/zh-text.js` | `ZH_TEXT`: the Chinese for every text sent through `T()` |
| `js/i18n/zh-names.js` | `ZH_NAMES`: Chinese names by id (Pokémon, moves, abilities, items, trainers, cities, badges…) |
| `js/i18n/zh-moves.js` | `ZH_MOVE_DESC`: the Chinese description of each move; `ZH_MOVE_FULL`: the full ones |
| `js/data/types.js` | `TYPE_CHART`, `TYPE_COLORS`, `TYPES`, `typeEffectiveness` |
| `js/data/pokemon.js` | `POKEMON_RAW` → `POKEMON` (base stats, BST, evolutions, preEvo, legendary, rare, catch rate, EVs it gives), `STAT_KEYS`, `STAT_NAMES`, `NATURES`, `WEIGHTS` (kg, for weight moves), `rarityOf`, `spriteUrl`, `CALM_SPRITES`, the forms that last (`FORM_ITEMS`, `HELD_FORMS`, `PLATES`, `LOOK_DATA`, `formOf`, `lookOf`, `LOOKS`), `drawnSize`, `menuScale`, `battleScale` |
| `js/data/sprite-sizes.js` | `SPRITE_SIZES`: official heights and measured sprite sizes. Made by `node tools/sprite-sizes.js` from the sprites in `img/sprites` (for `CALM_SPRITES` from the originals) |
| `js/data/moves.js` | `MOVES` (602 moves, every field documented in its header) |
| `js/data/move-desc.js` | `MOVE_DESC` (the English description of each move), `MOVE_FULL` (the full text of the vague ones), `moveDesc` (the text shown to the player, short or full), `conditionInfo`, `fieldInfo` (what each active effect does), `itemDesc` |
| `js/data/learnsets.js` | `LEARNSETS`, `learnsetOf`, `evolutionMoves`, `evoMoveLevel`, `TM_LIST`, `LAST_TMS`, `tmsUpTo`, `TM_COMPAT`, `tmNumbersOf`, `tmId`, `TM_MOVE`, `canLearnTm` |
| `js/data/gimmicks.js` | `MEGA_FORMS`, `STARTER_STONES`, the Z-Move tables (`Z_MOVE_NAMES`, `Z_CRYSTAL_OF_TYPE`, `Z_EXCLUSIVE`, `zPower`, `Z_STATUS_EFFECTS`), `MAX_MOVES`, `maxPower`, `DYNAMAX_TURNS`, `GMAX_FORMS`, `gmaxOf`, `WEATHER`, `TERRAIN`, `FIELD_TURNS`, `GIMMICK_KEY`, `teraTypeOf` |
| `js/data/abilities.js` | `ABILITIES`, `SPECIES_ABILITIES`, `MEGA_ABILITY`, `BREAKABLE`, `UNTRACEABLE`, `HIDDEN_ABILITY_PCT`, `abilityOf`, `rollAbilitySlot`, `rollGender`, `BOSS_ABILITY`, `LATER_BOSS_ABILITY`, `bossAbility`, `abilitySlotFor` |
| `js/data/world.js` | `LOCATIONS`, `TRAINER_NAMES`, `GYMS`, `ELITE_FOUR`, `championTeam`, `CHAMPION_GIMMICK`, `ITEMS`, `BERRY_LIST`, `BATTLE_ITEMS`, `BRIDGE_TRAINERS`, `bridgePrize`, `TRAINING_ITEMS`, `isTraining`, `GYM_TMS`, `tmPrice`, `SHOP_ORDER`, `shopOrder`, `rewardItems`, `CHALLENGES`, `LEGENDS`, `oakFoe`, `legendFoes`, `TRAINER_SPRITES` |
| `js/data/regions.js` | `REGIONS`, `addRegion`, `regionOf`, `regionSpecies`, `belongsTo`, `stageKey` |
| `js/data/johto.js`, `hoenn.js`, `sinnoh.js`, `unova.js` | Johto, Hoenn, Sinnoh and Unova: their places, challenges, gyms, Elite Four, Champion, Mart and signature place |
| `js/data/cloud-config.js` | `FIREBASE`: which project keeps the accounts (§16) |
| `js/engine/core.js` | `RNG`, `seededRng`, `withRng`, natures, IVs and EVs (`natureEffect`, `ivOf`, `addEvs`, `gainEvs`, `updateStats`, `trainBoss`), `calcStats`, `createPokemon`, `rollShiny`, XP, evolution, the encounter functions (`locationPool`, `familyPool`, `wildPool`, `wildChances`, `fitLevel`, `rollEncounter`, `MAGNET_TYPE`), `locationTrainers`, `buildTeam`, `tryCatch` |
| `js/engine/battle.js` | `class Battle`: state, turn order, damage and power (`calcDamage`, `movePower`, `fixedDamage`), switching, hazards, end of turn, items, status and stat changes (§9–14) |
| `js/engine/battle-moves.js` | adds move use to `Battle`: `useMove`, `executeMove`, accuracy, `doDamage`, added effects, `afterDamage` (moves with item and other side effects) and `STATUS_MOVES` (status moves with their own rules) |
| `js/engine/battle-ai.js` | adds the trainer AI to `Battle` (§15) |
| `js/engine/battle-smart.js` | adds the smarter AI to `Battle` (§15): `TryBattle`, `likelyMoves`, `smartMix`, `smartAction`, `smartSendOut` |
| `js/engine/battle-double.js` | what only happens in double battles (§9, §15): `doubleTurn`, `aim`, `targetChoices`, `fillSpots`, the moves with a partner, and how pairs choose (`trainerPlan`, `smartPlan`) |
| `js/engine/tower.js` | the Battle Tower's rules, opponents, bosses, prizes and prices (§6) |
| `js/engine/tent.js` | the Battle Tent's rules of battle, added to `Battle` (nature picks, the judge), and who fights there (§5) |
| `js/engine/dig.js` | the Underground's digs: what is buried, what a blow uncovers (§5) |
| `js/engine/pwt.js` | the World Tournament: the draw, the leaders' teams and the prizes (§5) |
| `js/engine/tera-den.js` | the Tera Den (§5): who waits there, and what is special about a raid Pokémon, added to `Battle` |
| `js/i18n/zh-data.js` | the Chinese descriptions (items, abilities, locations, weather, terrain), and the getters that put Chinese on the data tables. Loads after the data and the engine |
| `js/ui/common.js` | the save state `S`, save/load and migration, `ownsItem`/`giveItem`, `holdItem`/`swapHeld`/`takeHeld`, `pickupPool`, HTML helpers, modals, the learn-move and evolution flows |
| `js/ui/journey.js` | regions for the player: `enterGame`, a new game's state, the Pokédex pages, the Shiny Dex and Shiny Charm (`charmCheck`), starting and ending a journey, travelling, the region tabs |
| `js/ui/account.js` | accounts (§16): sign up, log in, `syncSave`, `uploadSave`, `syncPlan`, the account windows |
| `js/ui/stage-art.js` | the tools that paint pixel art: colors, noise, `Pix`, and skies, trees, rocks, caves, columns, boxes, floors and platforms |
| `js/ui/stages.js` | `STAGES`: what moves on a stage (`flames`, `misting`, `falling`…), the first four stages, and `mountStage` |
| `js/ui/stages-wild.js`, `stages-gyms.js`, `stages-league.js` | the other stages: places, gyms, Elite Four |
| `js/ui/stages-johto-wild.js`, `stages-johto-gyms.js`, `stages-johto-league.js` | Johto's stages |
| `js/ui/stages-hoenn-wild.js`, `stages-hoenn-gyms.js`, `stages-hoenn-league.js` | Hoenn's stages and the Battle Tent's |
| `js/ui/stages-sinnoh-wild.js`, `stages-sinnoh-gyms.js`, `stages-sinnoh-league.js` | Sinnoh's stages and the Underground's |
| `js/ui/stages-unova-wild.js`, `stages-unova-gyms.js`, `stages-unova-league.js` | Unova's stages and the World Tournament's |
| `js/ui/tera-sprite.js` | the crystal sprites with a jewel for Terastallized Pokémon (§17): `TERA_JEWEL_ART`, `HEAD_BACK`, `HEAD_FRONT`, reading and writing GIFs, `teraSpriteUrl` |
| `js/fx/stage.js` | `Fx`: the canvases, `Fx.anchor` (where a Pokémon stands), `Fx.Show` (plays one animation). The files in `js/fx` load in this order |
| `js/fx/sound.js` | `Snd`: the sounds of the moves and the mute setting |
| `js/fx/art.js` | the elements and shapes the animations are drawn with |
| `js/fx/kit.js` | the tools that scripts use (`stream`, `beam`, `bolt`, `waves`, `boom`, `dash`, `hit`…) |
| `js/fx/shaders.js` | the materials (water, ice, rock, lightning, leaves, light…) that `gpu.js` adds to its shaders and `kit-rich.js` draws with |
| `js/fx/shaders-forms.js` | the shaders for the changes of form: stones, balls, the Tera Orb, the Dynamax Band, crystals, the Mega shell |
| `js/fx/gpu.js` | `Fx.gpu`: the graphics card: shaders for particles, bodies of fire, ribbons, rings, light, fangs, the Z-Crystal and places, and the glow |
| `js/fx/kit3d.js` | the tools that rich scripts use (`puffs`, `body`, `ribbon`, `shock`, `light`, `fangs`, `crystal`, `shot`, `nameplate`…) |
| `js/fx/moves-1.js` to `moves-7.js` | `Fx.MOVES`: a script for each move, by type (`moves-4.js`: those that came with Johto, `moves-5.js`: with Hoenn, `moves-6.js`: with Sinnoh, `moves-7.js`: with Unova). `Fx.CHARGE`: the first turn of two-turn moves |
| `js/fx/scenes-z.js`, `scenes-max.js` | `Fx.zpower` and `Fx.Z` (Z-Moves), `Fx.MAX` (Max Moves, G-Max Moves, Max Guard) |
| `js/fx/kit-rich.js` | the tools of `kit.js` again, made for the graphics card |
| `js/fx/crystals.js` | `Fx.CRYSTALS`: the color and symbol of each Z-Crystal |
| `js/fx/rich.js`, `rich-z.js` | `Fx.RICH`: Fire Fang, and all Z-Moves with their Z-Power |
| `js/fx/form-powers.js` | `Fx.POWERS`: what is special about each Mega, Tera type and Gigantamax form in its scene |
| `js/fx/play.js` | `Fx.perform`: finds the script for a move and runs it |
| `js/fx/forms.js` | `Fx.FORMS`: the scenes for Mega Evolution, Primal Reversion, Terastallization, Dynamax and Gigantamax. Loads after `play.js` |
| `js/ui/battle-ui.js` | `startBattle`, choosing in double battles (`nextChoice`, `choose`), battle sprites (`battleSpriteUrl`, `fitSprite`, `FLOATING_IDS`), the balls (`ballPic`), loading pictures (`preload`) and catch animation, event playback (`play`), animations, the list of active effects (`activeEffects`, `effectsModal`), the controls, `finishBattle` (catching, money, Pickup, evolution) |
| `js/ui/bridge.js` | the Nugget Bridge Challenge's page, battles and prize |
| `js/ui/contest.js` | the Bug-Catching Contest's page, its run through the park and the judging |
| `js/ui/tent.js` | the Battle Tent's page, choosing and trading Pokémon, the three battles and the judge's board |
| `js/ui/dig.js` | the Underground's page, the dig screen and how its wall is painted, and fossils from the Bag |
| `js/ui/pwt.js` | the World Tournament's page, its bracket and the rounds |
| `js/ui/tera-den.js` | the Tera Den's page, its raids, and trading shards for a Tera type |
| `js/ui/tower.js` | the Battle Tower's page, shop, battles and prizes |
| `js/ui/guide.js` | the player guide (§17): its topics, window and button |
| `js/ui/screens.js` | title, starter and hub tabs, `ACT` (every hub action: explore, trainer, gym, league, challenge, give, use item, teach a TM, buy…), `bossTeam`, `leagueBattle` |
| `css/style.css` | all styling, including the battle scene, banners and gimmick effects; the night city look for the title and menus is the last block |
| `img/sprites` | every Pokémon sprite, front and `back/`, and `shiny/` in both, named like the PokeAPI files. The calm ones and many shinies (§2) are changed copies: don't overwrite them |
| `img/balls`, `img/items`, `img/badges`, `img/trainers` | the balls (§17), every item by item id (TMs by type), gym badges, trainer sprites |
| `tools/stamp-assets.js`, `.githooks/pre-commit` | stamps each CSS/JS link in `index.html` with `?v=` and a short hash of the file, so browsers fetch a changed file instead of an old cached copy. The hook runs it before every commit; a new clone needs `git config core.hooksPath .githooks` once |
| `tests/engine-test.js` | the data and engine test |
| `firestore.rules` | who can read and write the saves in Firestore. Paste it into the Firebase console after a change |
| `tests/region-test.js`, `kanto-snapshot.json`, `johto-snapshot.json`, `hoenn-snapshot.json`, `sinnoh-snapshot.json`, `unova-snapshot.json` | proves that the finished regions stay the same, and plays a journey to a made-up region (§19) |
| `tests/account-test.js` | tests accounts and syncing with several devices |
| `tests/fx-test.js` | tests the move animations without a browser |
| `tools/fx-review.html` | plays every animation for a look at it |
| `tests/fake-firebase.js` | a stand-in for Firebase for that test. `node tests/fake-firebase.js 8766` serves the game with accounts that only last until it stops |
| `tests/text-keys.js` | finds every text sent through `T()`, for the translation check in `engine-test.js` |
| `tests/balance-sim.js` | full-playthrough pacing simulation |
| `.claude/launch.json` | the dev server (`python -m http.server 8765`) |

---

## 19. Tests and balance targets

- **`node tests/engine-test.js`** must print "All checks passed". It covers:
  - the data: 649 Pokémon, every move referenced exists, every species of a region that is in the game can be obtained, and challenge locations exist
  - Hoenn's moves, abilities, primal weathers, Castform and evolutions, each with its own check
  - Sinnoh's moves, abilities, Cherrim, cloaks and evolutions, each with its own check
  - Unova's moves and abilities, each with its own check, and the colors of every back sprite
  - Johto, Hoenn, Sinnoh and Unova: every one of their species can be had there, trainers and challenges use Pokémon from there at levels they can have, and every key item, TM, evolution item, Z-Crystal and Mega Stone has a source in the region itself
  - encounter rarity: the tiers, that evolutions are rarer, that no legendary lives in the grass, where evolved Pokémon may live, and the chances in every place, also over 20,000 encounters each
  - every region's leaders: pictures, Chinese names, boss abilities and gimmicks that work
  - gym rematches: every leader of every region with every number of badges, the Lv 90 teams (types, coverage, moves, items), and how often each AI is used
  - the League's Lv 90 teams: everyone from the first battle, coverage, moves, items and a gimmick that works
  - Mega forms: each has an ability, stats and a real source for its stone (a form of a region that isn't in the game yet needs none)
  - Primal Reversion, Rayquaza with and without a Z-Crystal, and Deoxys's forms
  - Sinnoh's Mega forms, Rotom's appliances, a frozen Shaymin, the Origin Formes, Arceus with every Plate, Aura Guard and Water Compaction
  - Unova's Mega forms with their abilities, the Therian Formes, Kyurem joined and parted, Genesect's Drives, Keldeo, Basculin, the seasons, and the females that look different
  - the legendaries' trainers, in every region: full teams, no repeated type, gimmicks that work, EVs, pictures and Chinese names, and which Pokémon each legendary needs first
  - 1,500 random battles with no `undefined`/`NaN` text, and every battle finishes
  - gimmick battles
  - abilities and berries: unit checks, plus 600 random battles that must show at least 25 different ability banners
  - XP rules: Fast XP, the Exp. Share, the Lucky Egg, the level cap and its values, the Training Grounds team (that it is evolved and gets stronger with the level is checked together with the Nugget Bridge), and that XP Candies are gone
  - the Nugget Bridge Challenge: that its Pokémon are evolved and get stronger with the level, its trainers, the prize that grows with every win in a row, the levels that climb to the cap, the Nugget for crossing, and its teams in every region
  - selling: every item's price, what can't be sold, and that no item sells for more than half (except treasure)
  - held items, with the real buttons of the Party page and the PC: giving, moving, trading and taking, the search, the PC's filter, and that nothing is lost or doubled in 40 random runs with saving and loading in between
  - the Battle Tent: 300 whole battles by the rules of Verdanturf and Fallarbor, how often a nature picks what, who gets rentals, and 90 visits with a stand-in for the screens (only copies fight, only three wins pay)
  - the Underground: 1,200 digs by a stand-in player at four levels (the limit, no overlaps, what the average pays), and 60 visits with a stand-in for the screens (the Bag gets exactly what was uncovered, fossils come back to life)
  - the World Tournament: the draw and the leaders' teams of every region at six levels, and 120 tournaments with a stand-in for the screens (nobody heals in between, only copies fight, who gets which prize)
  - the Tera Den: who waits there in every region and its moves, 90 whole raids, the rules of a raid Pokémon, and the shards
  - Use item on the Party card, with the real buttons: only what works is listed, and the right Pokémon gets it
  - whole contests with a stand-in for the screens: no Park Ball is left or reaches the Bag, and only the best catch is kept
  - the Bug-Catching Contest: one signature place per region, Johto's own Bug Pokémon, its rivals and prizes, and that a rarer, higher or healthier catch always scores more
  - the weaknesses, resistances and immunities of the foe, of your Pokémon and of a benched one, and that the events always tell who is confused
  - natures, IVs and EVs: the stat formula against a known example from the real games, the limits, who gains EVs, every item, old saves and the trained bosses
  - Dynamax HP: events carry the right HP and max HP when it starts, ends or the Pokémon faints
  - Gigantamax: all 13 forms, their G-Max Moves and effects, only after Max Soup and only for moves of the form's type
  - Terastallized sprites: a jewel for every type, the GIF reader and writer agree, and the jewel follows the head
  - sizes: every species and Mega form has one, and taller evolutions are never drawn smaller
  - pictures: every sprite (normal and shiny), item, badge, trainer and ball has its file, and Gigantamax Butterfree doesn't strobe
  - shiny Pokémon: the odds with and without the Shiny Charm, and that evolving, copies and Transform keep the colors. `region-test.js` checks the Shiny Dex and when the Charm is due
  - trainer AI: set situations (switching to a counter, healing, Quick Attack to finish a faster foe, no set-up when about to faint, smart send-outs, ignoring moves it hasn't seen), and trainers must switch and heal in the random battles
  - battle items: what each one does, and when it doesn't work
  - smarter AI: thinking never changes the real battle, hidden information never changes a choice, random battles with every move, item and gimmick, and obvious choices
  - the Battle Tower, with one and with two finished regions: every opponent follows the rules, has a gimmick that works and is the same each time; points, prizes and prices; who may enter; and your real Pokémon never change
  - move mechanics: bad poison, Outrage, Hyper Beam, Fly, U-turn, Stealth Rock, Substitute, Protect, Taunt, Encore, Baton Pass, Leech Seed, snow, variable power, Pay Day and the crit rate
  - double battles (also in `region-test.js`: how often a region has them): who is hit and how hard, targets that change, every move and ability with a partner, empty spots and replacements, wild pairs, events, and that trainers spare their partner
  - easy mode: the offer after a trainer's Pokémon faints, staying, switching, Intimidate, and no offer when it's off or nobody can switch
  - stat change events: the right stages, also after Haze
  - catching: official rates, every factor of the formula, critical captures, the Master Ball, the ball a Pokémon keeps, trainers' balls, the real chance over 40,000 throws, and the number of shakes
  - learnsets and TMs: every TM exists and can be got, every move but the signature ones has one, whoever learns a move by level-up can use its new TM, gym TMs aren't sold, sample compatibility and prices, the Z-Crystal and Metal Claw extras, and default moves for every species
  - descriptions: every move, and every Max Move, G-Max Move and Z-Move made from it, has a short and a full one in English and Chinese, and the numbers in the full ones are what the battle really does
  - Chinese: every text, name and description has a translation, and 1,500 random battles in Chinese show no English
- **`node tests/region-test.js`** must print "All region checks passed". It compares everything in Kanto, Johto, Hoenn, Sinnoh and Unova (places, chances, trainers, gyms, League, Tower, Mart, species) with `kanto-snapshot.json`, `johto-snapshot.json`, `hoenn-snapshot.json`, `sinnoh-snapshot.json` and `unova-snapshot.json`, once as they are and once with a made-up region that adds a baby and a new evolution to them. Then it plays a journey to that region: an old save, who can start, what is put away, the locks, the Pokédex pages, what joins at the end, and travelling. It also checks the League before and after you're the Champion, and that the team is healed between the Ace Trainers. Run it with `--write unova` (or `sinnoh`, `hoenn`, `johto`, `kanto`) only for a newly finished region, or after a change to that region the user asked for.
- **`node tests/fx-test.js`** must print "All animation checks passed". It covers: every move, Z-Move, Max and G-Max Move and first turn has an animation of its own; each can be built and drawn from both sides, for a hit, a miss, a block and no effect; how long they take; how often they light up the scene; the `Fx.RICH` ones too, and that each has a simple one to fall back on; that every Mega, Tera type and Gigantamax form has a scene of the right length; and that every sound exists.
- **`node tests/balance-sim.js [runs] [region or starter]`** simulates greedy playthroughs for each starter of a region (Kanto if none is given, or only for one starter by its id) and prints wild battles, attempts and levels for each stage. The runs are shared out over several workers: 48 for each starter take about 45 seconds. The sim plays without the optional boosts, but with the level cap (ace + 2). The latest numbers (48 runs for each starter, lowest to highest of the three):

  | Kanto | Top Lv | Attempts | Johto | Top Lv | Attempts | Hoenn | Top Lv | Attempts | Sinnoh | Top Lv | Attempts | Unova | Top Lv | Attempts |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
  | Brock | 10.5–12.0 | 1.4–3.5 | Falkner | 11.8–12.2 | 3.7–4.3 | Roxanne | 11.3–12.5 | 2.2–4.5 | Roark | 12.3–14.4 | 3.8–7.0 | Cheren | 12.3–13.3 | 3.8–3.9 |
  | Misty | 18.0–20.1 | 3.0–4.5 | Bugsy | 17.1–17.7 | 2.6–2.9 | Brawly | 17.6–18.6 | 2.6–4.0 | Gardenia | 16.9–18.2 | 1.0–1.5 | Roxie | 17.4–20.0 | 2.1–5.1 |
  | Lt. Surge | 22.9–24.4 | 1.4–2.9 | Whitney | 23.4–23.8 | 2.6–3.1 | Wattson | 24.6–25.6 | 3.3–5.4 | Fantina | 23.7–24.6 | 2.6–4.1 | Burgh | 22.0–23.8 | 1.5–1.8 |
  | Erika | 27.7–29.4 | 1.7–4.2 | Morty | 26.3–27.0 | 1.8–3.4 | Flannery | 28.4–30.6 | 3.2–8.3 | Maylene | 29.3–30.4 | 3.1–5.0 | Elesa | 29.4–30.2 | 4.5–6.1 |
  | Koga | 34.5–35.4 | 5.2–6.4 | Chuck | 34.5–36.7 | 7.8–10.7 | Norman | 34.9–35.9 | 3.3–6.5 | Crasher Wake | 35.8–37.1 | 5.1–7.1 | Clay | 32.8–34.3 | 3.0–4.5 |
  | Sabrina | 39.4–41.1 | 4.1–8.2 | Jasmine | 36.4–37.8 | 1.3–1.9 | Winona | 39.1–40.9 | 3.6–7.8 | Byron | 38.5–39.3 | 1.1–2.9 | Skyla | 39.1–40.9 | 5.4–11.4 |
  | Blaine | 42.6–47.9 | 1.0–8.4 | Pryce | 39.5–41.2 | 2.0–2.4 | Tate & Liza | 42.4–44.9 | 1.0–2.8 | Candice | 43.3–46.3 | 1.0–9.3 | Drayden | 44.8–47.8 | 2.9–9.9 |
  | Giovanni | 45.4–50.9 | 1.3–9.6 | Clair | 47.2–51.1 | 11.6–14.0 | Juan | 50.5–52.0 | 4.9–13.2 | Volkner | 46.6–50.8 | 2.1–8.5 | Marlon | 47.1–49.4 | 1.1–1.7 |
  | League | 64.0–64.6 | 16.1–21.5 | League | 64.0–64.8 | 12.7–30.1 | League | 64.2–64.9 | 16.9–18.6 | League | 63.0–63.6 | 7.8–14.0 | League | 60.7–64.1 | 9.0–13.6 |

  - None of Kanto's 144 runs got stuck, 1 of Johto's, 1 of Hoenn's and none of Sinnoh's or Unova's.
  - **Unova was tuned the same way** (January 2027), and only Drayden needed it: with the levels of the approved start page Tepig took 15 attempts there and one run got stuck. Druddigon and Flygon are at Lv 41 now instead of 45, Haxorus stayed at 47. Tepig has it hardest against his dragons and in the League, Snivy at Skyla (her numbers moved between 9 and 11 from one run of the sim to the next), as in the real games.
  - **Sinnoh was tuned the same way** (January 2027), and only Candice needed it: with the levels of the approved start page she took up to 13 attempts. Her other three Pokémon have lower levels now, her ace hasn't. Roark is hard for Chimchar because of Cranidos, as in the real games; lower levels for his other two changed nothing, so they stayed. Chimchar has the easiest way through the later gyms and the League.
  - **Hoenn was tuned the same way** (December 2026). With the levels of the approved start page, Flannery took up to 13 attempts, Winona 11, Juan 15 and the League 19–24. Lower levels for everyone but the aces of these gyms, the Elite Four and Wallace brought that down, so the level caps stayed. Treecko has it hardest at Flannery and Winona, Torchic and Mudkip at Juan.
  - The sim plays Tate & Liza as the double battle it is, with both Pokémon using their best attack. Route trainers and wild pairs are always single there.
  - **Johto was tuned to Kanto's numbers** (December 2026). With the levels of the approved start page, Clair took 14–17 attempts and the League 23–40. Lower levels for everyone but the aces of Clair and Lance brought that down, so the level caps stayed. Chikorita has the hardest League, as in the real games: Totodile needs 13 attempts, Cyndaquil 19 and Chikorita 30.
  - The simulated player got a little more sensible for Johto, whose places have short lists: it never has two of the same species, doesn't catch Pokémon that can hardly attack (Shuckle, Wobbuffet, Kanto's Chansey), and uses all the places that opened with its last badge. Before, it went to the League with four Donphan. Kanto's numbers hardly moved.
  - Kanto's middle gyms take it more attempts than when evolved Pokémon still lived in the wild, because it never uses evolution stones. The user chose to keep those gyms as they are.
  - The bosses' 18 EVs per badge were picked with the sim. With 36 (252 for Giovanni and the League), Giovanni took up to 9 attempts and the League 20–24; with 24 the League took 18–21; with 12 it was a little easier than before.
  - The simulated player gains EVs from its battles but never uses the training items.
  - The simulated player picks the move with the best expected damage (`aiHit`), never uses status moves or TMs, and handles U-turn switches and forced turns.
  - The cap stops the simulated player out-leveling a stage it struggles with, and it only grinds (it never changes its team or tactics). With the cap at the ace itself, 6 of 36 runs got stuck; at ace + 1, 2; at ace + 3, 1 (likely chance).
- **Difficulty of the Ace Trainers, Oak and the Lv 90 gym teams**, measured with a scratch script (24–40 runs each, so ± 10–20 points). Both simulated players use the best attack every turn, Terastallize, and never switch on their own, so a good player does better.
  - *Simple:* six random fully evolved Pokémon, strong IVs, 170 EVs in two stats, no held items, 5 Hyper Potions per battle.
  - *Prepared:* six strong ones (base total 490+), best IVs, 252 EVs in two stats, battle items, 10 Hyper Potions per battle.

  | Challenge | Simple | Prepared |
  |---|---|---|
  | A bird (three Aces, Lv 88–90) | Lv 90–100 → 0–3% | Lv 90 → 0%, Lv 100 → 38–50% |
  | Mewtwo (three Aces, Lv 88–90) | Lv 100 → 0% | Lv 100 → 33% |
  | Oak (Lv 93–98) | Lv 100 → 23% | Lv 100 → 90% |
  | Only the last Ace, after a failed catch | Lv 100 → 70–93% | Lv 100 → 100% |
  | A gym leader's Lv 90 team | Lv 90 → 5–18%, Lv 100 → 48–68% | Lv 90 → 43–53% |

  - With the Aces at Lv 64–80, the simple player cleared a bird 39% of the time at Lv 85. Now nobody can out-level them by more than 10, so training, items and a good team matter.

- **Johto's Aces, Red and Lv 90 gym teams against Kanto's**, measured with one new scratch script for both regions (16 runs for each challenge, so a single one is ± 25 points and the averages about ± 10). It isn't the script of the table above, so compare only within this table:

  | Challenge | Player | Kanto | Johto |
  |---|---|---|---|
  | Three Aces (average of all legendaries) | Prepared, Lv 100 | 43% (38–50%) | 53% (38–69%) |
  | Oak / Red | Prepared, Lv 100 | 88% | 94% |
  | Oak / Red | Simple, Lv 100 | 6% | 44% |
  | A gym leader's Lv 90 team (average of eight) | Prepared, Lv 90 | 60% (38–88%) | 69% (38–94%) |
  | A gym leader's Lv 90 team (average of eight) | Simple, Lv 100 | 17% | 29% |

  - Johto is a little easier here, most of all Red for a simple team. The approved teams stayed as they are.

- **All five regions side by side** (December 2026, Sinnoh and Unova added in January 2027), measured with another scratch script (16 runs for each challenge, 32 for the last trainers). Its players are weaker than those of the tables above, so compare only within this one:

  | Challenge | Player | Kanto | Johto | Hoenn | Sinnoh | Unova |
  |---|---|---|---|---|---|---|
  | Three Aces (average of all legendaries) | Prepared, Lv 100 | 7% | 15% | 20% | 16% | 12% |
  | Oak / Red / Steven / Cyrus / Ghetsis | Prepared, Lv 100 | 59% | 88% | 47% | 81% | 66% |
  | Oak / Red / Steven / Cyrus / Ghetsis | Simple, Lv 100 | 3% | 38% | 31% | 19% | 13% |
  | A gym leader's Lv 90 team (average of eight) | Prepared, Lv 90 | 65% | 72% | 66% | 58% | 60% |
  | A gym leader's Lv 90 team (average of eight) | Simple, Lv 100 | 66% | 64% | 64% | 58% | 63% |

  - Hoenn, Sinnoh and Unova are in line with the others, so their approved teams stayed. Kyurem's run has N as a fourth battle and was won in 6% of the tries. Tate & Liza were measured as a single battle here.

- **The League's Lv 90 teams, and the Ace Trainers with healing** (December 2026). The tables above are from before the team was healed between the Aces. This one has the players of the last table, but the gym leaders also have their battle items and planned moves here (16 runs for each challenge, so compare only within this table):

  | Challenge | Player | Kanto | Johto | Hoenn |
  |---|---|---|---|---|
  | One battle of the League (average of five) | Prepared, Lv 90 | 15% | 24% | 34% |
  | One battle of the League (average of five) | Prepared, Lv 100 | 51% | 59% | 75% |
  | One battle of the League (average of five) | Simple, Lv 100 | 34% | 23% | 29% |
  | A gym leader's Lv 90 team (average of eight) | Prepared, Lv 90 | 20% | 33% | 35% |
  | A gym leader's Lv 90 team (average of eight) | Prepared, Lv 100 | 55% | 71% | 72% |
  | A gym leader's Lv 90 team (average of eight) | Simple, Lv 100 | 22% | 37% | 27% |
  | Three Aces, healed in between | Prepared, Lv 90 | 21% | 30% | 43% |
  | Three Aces, healed in between | Prepared, Lv 100 | 67% | 86% | 84% |
  | Three Aces, healed in between | Simple, Lv 100 | 14% | 26% | 33% |
  | Three Aces, not healed (as before) | Prepared, Lv 100 | 6% | 6% | 21% |

  - A battle of the League is about as hard as a gym rematch. A whole run needs five wins in a row: about 2% in Kanto, 6% in Johto and 22% in Hoenn for the prepared player at Lv 100, worked out from the single battles. These players never switch on their own, so a good player does better.

- **Difficulty of the Battle Tower**, measured with a scratch script: chance to win one battle, for a simulated player with six random fully evolved Pokémon, 252 EVs in two stats, battle items and planned moves (50–60 runs each, so ± 10–15 points). A streak needs all of them in a row, so late sets are rare for it. A real player can also build a team that works together.

  | Set | Player with the normal AI: normal battle / boss | Player with the smarter AI (28 runs): normal battle |
  |---|---|---|
  | 1–2 | 100% / 98% | |
  | 3 | 82% / 73% | |
  | 4 | 74% / 80% | 71% |
  | 5 | 78% / 54% | 64% |
  | 6 | 54% / 36% | 50% |
  | 7 | 24% / 14% | 39% |
  | 9 | 12% / 10% | |

  - With full EVs and the best IVs from set 4 on, and levels rising from set 5, set 4 fell to 13–43%. That's why training starts again lower there.
- **Balance target for a new region:** a run should reach the next gym with an average team level near the gym's middle levels and the top Pokémon near the leader's ace. No stage should get "stuck" (more than 60 attempts).

---

## 20. New-region checklist

Go through this list every time a region is added. The user already decided how regions work: the rules and the order of the work are in §22. This list has the details for the code.

### Data

- [ ] **Pokémon:**
  - add the new species to `POKEMON_RAW` with real base stats, types and evolution strings
  - evolutions of older Pokémon too (Golbat → Crobat), working only where §22 allows it
  - update `LEGENDARY_IDS`, `RARE_IDS`, `RARE_LINES` and `VERY_RARE_LINES`
  - ids must follow each other without gaps, because these lists go by position: `POKEMON_RAW`, `CATCH_RATES`, `EV_YIELDS` and `WEIGHTS`
- [ ] **Keep Kanto and every finished region as they are** (§22). New species could change them in these ways, without any error:
  - **They move in.** Every Kanto place except Route 1 picks its Pokémon by type from *all* species (`locationPool`). That changes the wild Pokémon, their chances, the route trainers' teams (their seed stays, but the pool is different), the Training Grounds and the Pokédex's Habitat pages. Limit the pool to the region's species first.
  - **Baby Pokémon and other new pre-evolutions** (Pichu, Cleffa...) make the Kanto Pokémon count as evolved. It disappears from the wild (`wildPool`), except in the places with `evolved`, and gets one tier rarer (`rarityTier`).
  - **New evolutions** of Kanto Pokémon (Crobat, Scizor...) let players evolve them in Kanto too, and Eviolite then works on Scyther and the like. Gym rematches only evolve backwards from `GYM_REMATCH`, so they stay the same.
  - The Battle Tower's opponents also come from all species, so limit them to the finished regions.
  - The code handles all of this through generations (§2). `node tests/region-test.js` compares everything in the finished regions with their snapshots (`kanto-snapshot.json`, `johto-snapshot.json`, `hoenn-snapshot.json`, `sinnoh-snapshot.json`, `unova-snapshot.json`). When a new region is finished, give it one too: add it to `LAST_TM` and to the list of comparisons in the test, then run it once with `--write` and its name.
- [ ] **Catch rate and rarity:** check them with the formulas in §2 (and whether a crowded place needs `rares`, or a place with few unevolved Pokémon needs `evolved`), and add their official catch rates to `CATCH_RATES` and the EVs they give to `EV_YIELDS`.
- [ ] **Abilities:** add `SPECIES_ABILITIES` rows with the real regular and hidden abilities and the gender ratio (latest games).
  - Add any new ability to `ABILITIES` with a `desc`.
  - Implement it in `battle.js`, or list it under "No effect". When the engine later gains something that makes an ability matter, check its `desc` again.
  - Add it to `BREAKABLE` if Mold Breaker should ignore it, and to `UNTRACEABLE` if needed.
- [ ] **Moves:**
  - Add new moves to `MOVES` with every field and flag from the `moves.js` header (target, sec, contact, sound, bounce, noMetronome...), using the official data.
  - Moves with their own rules need code in `battle-moves.js` (`STATUS_MOVES` or `afterDamage`), or in `movePower` / `fixedDamage` in `battle.js`. Teach the AI about them in `scoreStatus` / `aiFails` (`battle-ai.js`).
  - Give multi-hit moves `hits`, `zpow` and `maxpow`.
  - Add new status moves to `Z_STATUS_EFFECTS`.
  - Write a description for each in `MOVE_DESC` (English) and `ZH_MOVE_DESC` (Chinese), with only what its fields don't already say (§4). If it leaves out a number or a rule, add the full text to `MOVE_FULL` and `ZH_MOVE_FULL`.
  - An effect that stays in play (a new weather, terrain, room, wall or hazard) needs its text in `fieldInfo` and a place in `activeEffects` (§17).
  - Check that the short texts still fit in the battle panel (§17).
- [ ] **Learnsets:** add a `LEARNSETS` string for each new species with its real level-up moves from its latest game (and note the game), level 0 for evolution moves.
  - Check that every Pokémon still learns a damaging move early.
- [ ] **TMs:** add the species' TM numbers to `TM_COMPAT` from the same game. Keep the numbers of the TMs there are; moves without a TM get new numbers after the last one. Each gym gives the TM its leader gives in the real games, or one that fits its type.
  - Moves without a TM: add them to `EXTRA_TMS`, or to `SIGNATURE_MOVES`. New gym leaders need a row in the region's `rematch` and `champions` (`addRegion`), and `LOSS_PAYOUT` one number for each new badge.
- [ ] **Weights:** add each species' weight to `WEIGHTS` (and `weight` to new Mega forms).
- [ ] **Mega forms:** if the region adds any, add a `MEGA_FORMS` entry (base stats, types, PokeAPI form id), a `MEGA_ABILITY` entry, the stone's name in the `ITEMS` name map, and a source for the stone.
- [ ] **Animations:** write a script in `js/fx` for every new move, Max or G-Max Move and exclusive Z-Move (§17). `fx-test.js` lists what is missing. Then watch it in the game, from both sides and on a phone size.
- [ ] **Gigantamax forms:** add a `GMAX_FORMS` entry (PokeAPI form id, type, G-Max Move and effect) and its Chinese name in `ZH_NAMES.gmaxMoves`. A new effect needs code in `gmaxEffect` (`battle-moves.js`) and a sentence in `gmaxSentences` (`move-desc.js`).
- [ ] **Z-Crystals:** add any new exclusive Z-Crystals to `Z_EXCLUSIVE` and make sure their base move is in the species' learnset.
- [ ] **Sprites:**
  - Check that the animated Black/White path has the new ids, front and back, including any new Mega forms. §22 says what was already checked. If any are missing, ask the user which sprites to use.
  - Copy the new sprites, held items, badges and trainers into `img` (§18).
  - Do the same for the shiny sprites, and give them the picture size, place and pace of the normal ones (§2).
  - Run `node tools/sprite-sizes.js` after adding species or Mega forms, so they get their size (§2).
  - Watch each new sprite for strobing colors or very fast wing beats, and add a calmer copy to `img/sprites` and `CALM_SPRITES` if it's over the limit in §2.
  - Add hovering and flying species to `FLOATING_IDS`.
  - Look at each new species Terastallized, and add its head to `HEAD_BACK` and `HEAD_FRONT` if the guess is off. Check both sides (the scene shows every Pokémon from the front), the shiny sprites too, and the frames where it moves most.
  - Add new Mega and Gigantamax forms to `Fx.POWERS` (§17), with the official colors of the Mega Stone. `fx-test.js` lists what is missing.

- [ ] **Chinese:** add the official Simplified Chinese names of everything new to `zh-names.js`, the descriptions to `zh-data.js`, and any new text to `zh-text.js` (§17). `engine-test.js` lists what is missing.

### World

- [ ] **Locations:** add `LOCATIONS` entries (id, name, badges, levels, types, species or wild, cap, minBst, extra, also, desc, trainers).
  - Keep the level ranges rising smoothly between gyms (§5 table).
  - Paint a battle stage of its own for each one, under its id in `STAGES` (§17).
- [ ] **Gyms:** 8 `GYMS`-style entries with teams, badge names, rewards and gimmicks. Add `BOSS_ABILITY` entries for every new boss species, and `LATER_BOSS_ABILITY` ones, under the region's number, for older species without one (§13); the test checks they're there and legal.
  - Keep gym aces near the targets in §19, and use strong IVs from gym 5 on.
  - Paint a stage for each gym and each League room (§17). The keys `gym0`–`gym7` and `league0`–`league3` are Kanto's, so new ones need other names (`stageKey`).
- [ ] **Elite Four and Champion:** teams, rewards and gimmicks, the Lv 90 teams for rematches (`league`, §6), and the Champion's counter-starter logic if the region has new starters.
- [ ] **Challenges** for the region's Mega Stones and Z-Crystals.
- [ ] **The signature place** (§5): add its entry to `SIGNATURE_PLACES` in the region's own data file, and its page to `SIGNATURE_PAGES` in `screens.js`. Its rules, its page in Explore, its stage, its texts and Chinese, and the one item it gives (`ITEMS`, a picture in `img/items`). Check the money against `level × 300` a run, and that it gives no XP and costs nothing to lose. Kanto's bridge and Johto's contest are the two to copy.
- [ ] **The player guide** (`js/ui/guide.js`): add the region's signature place to the point that names them, and check that the other points are true there.
- [ ] **Legendaries:** a `LEGENDS` entry for each, with its trainers (§6). The test fails if one has none. A last trainer before a mythical one also needs its texts in `LAST_TRAINER`, and one that needs others first its text in `legendLock` (`screens.js`).
- [ ] **Battle Tower:** the new region's leaders become bosses there too (`TOWER_BOSSES`, by region). They go by name, so somebody who was already in an older region is only there with the newest role and team.
- [ ] **Trainer classes:** add any new ones to `TRAINER_SPRITES`, and extend `TRAINER_NAMES` if needed.
- [ ] **Items and Mart:** new items go in `ITEMS` and `SHOP_ORDER` with prices and badge gates. Decide which TM each new gym gives (`GYM_TMS`). Update the explore item finds and `pickupPool` if they're gated by badges.
- [ ] **Starters:** if the region has its own starters, update `STARTER_BLURB` and `STARTER_STONES`, and give `addRegion` its `starters` and a Champion's team that depends on them.

### The region itself (§5, §16)

- [ ] **`REGION_DEX`** in `pokemon.js`: the first and last id of the new Pokémon. That gives them their generation (`p.gen`) and keeps them out of older regions.
- [ ] **`addRegion`** in `regions.js`, with its texts in `ZH_REGIONS` (`zh-data.js`). Players can start the journey as soon as it's there, so do this only when the region can be played to the end, or keep it off `main` until then.
- [ ] Give every new place its `region`. Place ids must be new, because `S.beaten` and the stages go by them. Challenges and legendaries belong to the region of their place.
- [ ] Badges in `img/badges` as `johto-1.png` and so on (`badgeUrl`), stages as `johto-gym0`, `johto-league0` and `johto-league` (`stageKey`).
- [ ] **Still only about Kanto,** to change when a new region needs it: `stoneSource` for stones the Mart sells, Blue's team in `towerFoe`, and the loops up to 151 in `engine-test.js`.
- [ ] **TMs:** add the number of the region's last TM to `LAST_TMS` (`learnsets.js`), and use `tmsUpTo` with the region's number in its Mart list. The engine test fails without the entry.
- [ ] **Double battles** (§9): `doubles: { wild: 10, trainers: 20 }` in `addRegion`, and `double: true` on the gyms that are double battles in the official games. The player guide has a topic about them.

### Testing

- [ ] Update `engine-test.js`: species count, the obtainable check, new boss gimmicks, new abilities and new moves. Fuzz new moves in random battles (every move used, no errors, no stuck battles).
- [ ] Load the new region's data file in `balance-sim.js`, run it with the name of the region, and compare the levels and attempts with §19.
- [ ] Play-test in the browser preview (show the pane first; a hidden pane freezes animations):
  - a wild battle
  - a gym
  - the new battle stages, on a computer and on a phone, upright and sideways
  - floating sprites
  - new ability banners
  - the Mart
  - an old save loading correctly
  - Use a test address with storage of its own, such as `http://127.0.0.1:8766/` (`node tests/fake-firebase.js 8766`). Never clear or overwrite the save at `localhost:8765`; it may be the user's own.
- [ ] Update `README.md` and **this file**.

---

## 21. Decisions already made

The user chose these. Keep to them, and ask before changing one. The numbers are in the sections above.

**The game**
- The game is called **Champion's Journey** (冠军之旅), because each region is a new journey to become its Champion. It was "Kanto Quest" until December 2026. The web address and the storage names (`kanto-quest-...`, §16) keep the old name, so links and saves still work.
- It runs in the browser with plain HTML, CSS and JavaScript, and has menus instead of a map to walk on.
- Rules follow the real games, from the latest one that has the Pokémon or the move. Exceptions the user wanted: Metal Claw for the Charmander line, Volt Tackle at 30 for Pikachu, Psychic at 50 for Mew, and shorter ways to evolve trade evolutions.
- One gimmick per battle, once. Bosses use them only after the player has unlocked them. Only Lorelei and Bruno use Gigantamax.
- Trainers up to the League all play equally smart and carry one healing item. Ace Trainers, Professor Oak and the later Battle Tower sets use the smarter AI, gym leaders in rematches grow into it with the player's badges, and the League uses it once you're the Champion. All of them know only what they've seen.
- Legendaries are earned, never met at random: three Ace Trainers in a row, only for the Champion, with the team healed after each one (the user changed that in December 2026; before, there was no healing in between), then one chance to catch it. After a failed catch only the last one has to be beaten again. Mewtwo needs the three birds, and Mew needs the other 150 and a win against Professor Oak. Ace teams are mixed, each Ace uses a gimmick, they give XP, EVs and money but no items, and they can be battled again for practice.
- The Battle Tower is for the Champion: sets of 7 with a boss, everyone at Lv 50, no Bag, no legendaries, no money lost. The team can change between sets, a closed game restarts the battle, and only bosses use gimmicks in the first three sets. It climbs gently: smarter opponents from set 4, full training in set 7, higher levels from set 8. The battle items are sold there and, from 8 badges on, for a high price in the Mart (the user asked for that in December 2026).
- Natures, IVs and EVs work as in the real games. EVs come from battles and from items (vitamins, EV-lowering berries, Power items), and Mints and Bottle Caps change natures and IVs. All gym leaders and the League are trained too, adjusted so the game stays about as hard as before. IVs show as numbers. In battle you see your own stats, never the foe's.
- Leveling faster is optional. The gyms stay a challenge through the level cap. XP Candies were removed on purpose, and so were the wild Chansey swarms and the items of the Training Grounds trainer. Coach Rowan's Pokémon at the Training Grounds are evolved and get stronger with the level, like those on the Nugget Bridge (December 2026).
- Easy mode starts off, works in all trainer battles, and doesn't tell which Pokémon comes next.
- Losing costs what it does in the real games, by highest level and badges, instead of half your money. Rematches with gym leaders and the League cost nothing, and no screen says so: the user had those messages removed.
- The Nugget Bridge Challenge is the place to earn money: five trainers in a row, open from the start, with the team healed after every win. After each win you take the money or risk all of it for more. No XP there. **December 2026:** the prize grows with every win in a row (level × 20, 40, 60, 80, 100, still level × 300 in all), each trainer is stronger than the last up to the level cap, their Pokémon are evolved and stronger the higher the level (the user asked for that again in December 2026, because only the levels had grown), and crossing the whole bridge gives a Nugget, or a Big Nugget with 8 badges or as the Champion.
- Gym leaders can be battled again: a way to earn money. Their strength follows the level cap, not the number of wins. For the Champion they're all at Lv 90, fully evolved, with four Pokémon of their type and two against its weaknesses.
- The League gets the same treatment when the Champion defends the title (December 2026): Lv 90, the smarter AI, six Pokémon with battle items and planned moves, the official ones first and evolved. Its prize money grows with the level.
- Ace Trainers are around Lv 90 and Oak at Lv 93–98. The legendaries they guard stay at Lv 70 and 80.
- There's no Pokémon Center button. Auto heal is a switch that starts on; switching it on heals right away.
- Every Very Rare Pokémon (the starters and Dratini) has a 1% chance wherever it lives. Common, Uncommon and Rare share the rest 60 / 30 / 9.
- Evolved Pokémon don't live in the wild, except in Victory Road and Cerulean Cave, so evolving matters.
- The Pokédex tells where to get every Pokémon, also unseen ones, without giving away who they are.
- Every move has a TM, except the official signature moves. Whoever could learn a move in any real game can use its new TM.
- Megas have a tab on their Pokémon's page, and the Pokédex count stays at 151.
- Catching follows Scarlet and Violet, with critical captures, the low-level bonus and the badge penalty.

**New regions** (all rules in §22)
- Typing "build (region name)" starts or continues a build. There is one stop, the start page. Commits go to the region's own branch, and nothing is pushed until the user says so.
- The level cap works in every region as in Kanto: each gym badge raises it.
- Every region is an entirely new journey. After a confirmation, all Pokémon, items, money, TMs and key items are locked, and the player can't switch regions until they are the new Champion. Then everything joins. Gimmicks are earned again, and TMs bought again.
- A region has its new Pokémon and their families. Finished regions never change. Bosses keep their official teams.
- Only official Megas, Primal forms, Gigantamax forms and Z-Crystals, each with its own animation.
- No friendship or day and night: special evolutions go by level or item.
- Regions are a strip of tabs across the top of Explore, with a second strip for the Training Grounds, the region's signature place, the Battle Tower and the Tera Den (January 2027, §1). Both scroll sideways on computers and phones. The list below only has the places of the region you're in. A tap on a finished region travels there at once; a locked one only says why.
- **Every region has one signature place of its own** (December 2026, §5): repeatable, open from the start of the journey, at the party's level, built on what the region is famous for in the real games. It sits in one slot in Explore that shows only the current region's, it pays at most as much as a whole bridge run, and it gives one item only it gives. Kanto's is the Nugget Bridge (with its Nugget), Johto's is the Bug-Catching Contest. The places and items of the regions to come are picked in §5's table, and Sinnoh's dig and Galar's raid are built with their own regions.
- **The Tera Den** (January 2027, §5): shards of one type from a raid of that type, 1 for each win and 5 for a change. It opens with the Tera Orb, and the raid Pokémon is extra strong because it is one against six. The Mart's Tera Shard stays.
- **Use item** is on every Pokémon's card on the Party page (January 2027, §8).
- **Shiny Pokémon** (January 2027, §2): the official 1 in 4,096 for wild Pokémon, starters, legendaries, the contest and trainers' Pokémon. A star by the name, a sparkle in battle, a PC filter, a Shiny Dex inside the Pokédex (instead of a shiny view on each page), and the Shiny Charm for a complete regional Pokédex. Their sprites are the game's own copies.
- **Selling** (December 2026, §8): in the Mart, for half the price, treasure for all of it. Key items, Mega Stones, Z-Crystals and TMs can't be sold.
- **Your own Pokémon's weaknesses and resistances** (December 2026, §17) show everywhere in battle: behind your HP box and on the card of every party Pokémon. Not on the Party page.
- **Johto's Bug-Catching Contest** (December 2026, §5) is the real one: Park Balls, the park's Bug Pokémon, a score from rarity, level and HP left, three rivals to beat, the real prizes (Sun Stone, Everstone, a berry), and you keep your best catch.
- **Double battles** (December 2026) come to every region from Hoenn on, and Kanto and Johto stay as they are. They appear in the official gym battles (such as Tate and Liza), with some route trainers, sometimes in the wild, and in the Battle Tower as a mode of its own with its own streak. Two healthy Pokémon are needed to start one; if only one is left during the battle, it fights on alone. They are built before Hoenn, on the branch `double-battles`. The user has approved the look of the battle screen (December 2026): two Pokémon a side on one wider platform and a little smaller, flatter HP boxes, the box of the one choosing glows gold and the target's red. You choose for the first Pokémon, then the second: action, move (with its effectiveness on each foe by name), then the target from four buttons. Rules, AI and screen are done (§9, §15, §17).
  - Two wild Pokémon appear about 1 time in 10, in every place.
  - Any route trainer can have a double battle, 1 in 5 of them.
  - The Battle Tower's double mode is 4 against 4. It gives the same one-time prizes again (7 Leftovers, 21 Gold Bottle Cap, 35 Master Ball, 49 Ability Patch, once in each mode). The title Tower Master can come from either mode, and Battle Points are shared (§6).
- One shared Battle Tower, a Pokédex page for each region, and the same things to do after the Champion as in Kanto.

- **Hoenn** (December 2026, §22): Emerald's teams with Wallace as the Champion and Steven before Jirachi, the Battle Tent with the real rules of its three tents, Primal Reversion as in the real games (by itself, without using up the gimmick), and Deoxys's forms by the Meteorite.

**The look**
- Animated Black/White sprites everywhere, in sizes that follow the official heights. Poké Balls look like those of Platinum (Gen 4), roll in the air and are small. Menus have the night city look, and HP boxes are glass panels.
- Battle stages are pixel art like in Black/White (Gen 5), one for every place, gym and League room, with gentle movement only. Route 1, Mt. Moon, Vermilion Harbor and the Champion's hall are the samples the user approved. New ones should match them.
- The old pixel font was hard to read. Letters must be clear at small sizes.
- Phones have their own layout for battles and menus. Computers keep the normal one. The battle screen always fits the window, whatever the device or browser, so nobody scrolls during a battle.
- In battle, the first tap on a move shows what it does and the second uses it.
- Every move button tells how effective the move is, against every foe. The foe's ability only counts once it has shown itself in the battle. Tapping the foe's HP box shows what it's weak to, what it resists and what doesn't affect it.
- Every move shows an icon for Physical, Special or Status, everywhere except on the move buttons in battle: there it's only in the description next to them (December 2026). Every item has its official picture.
- In battle, a tap on a Pokémon of the party opens a menu (send out or check info), like the real games.
- Move texts are short in the battle panel, with a Details button for the full text. What weather, terrain, rooms, walls and hazards do is only in the list of active effects, which opens from the label in the scene and shows the turns left. What a status condition does stays in the move's full text.
- The Bag, the battle Bag and the Mart have categories that open with a tap, and a search.
- The details of a Pokémon in the PC are only for looking.
- **Releasing Pokémon** (December 2026, §1): on the PC screen only, for the box and the party, one or several at once. Legendaries can never be released.
- **Held items** (December 2026, §8): Give and Move are on the Party page only, moving an item to a Pokémon that holds one trades the two, Take item in the PC sits beside Details, and the PC's filter for Pokémon that hold an item is an on/off button.
- **The player guide** (December 2026, §17) opens from the title screen and the top bar, has topics that open with a tap, and keeps to short essentials. A new player gets one line about it after picking the starter; it never opens by itself. It's written by hand and updated with every region that is added (§20, §22 part 13).

**Animations**
- Like the 3D games: detailed and glowing, never plain shapes. Items (Z-Crystals, Mega Stones, balls, jewels) must look like the official ones, so look up the official art first.
- A normal move takes about 1.5 seconds. Z-Moves and changes of form are full scenes, and a tap always skips them. They show the item but no trainer.
- Nothing may hurt the eyes: no strobing or hard flashes.
- The text box is empty during the big animations, so players can watch. Normal moves keep their "used" message.
- When a Pokémon with a Tera jewel faints, the crystal breaks first and then it faints.
- Dynamax starts from the Pokémon's own ball, which then becomes the Premier Ball.

**Offered and turned down**
- Recalling a Pokémon with its ball when it switches, showing the ball in its details, and showing the real balls in a trainer's party row.
- Making an account necessary to play. A guest can always play.
- Traditional Chinese.

---

## 22. Building a region: "build (region name)"

The user planned this once for every region. When they type "build johto" (or any region), follow this section without asking the questions below again. Kanto, Johto, Hoenn, Sinnoh and Unova are built. The game itself is ready for more ("What the foundation changed").

### What to do when the user says it

1. **Find where the build stands.** If the branch `region-<name>` exists (`git branch --list "region-*"`), switch to it, read its progress list below, and go on with the first part that isn't done. The list on `main` doesn't show unfinished work.
2. **If it's new,** check that the region before it is finished (the table below gives the order). If not, tell the user and ask which one to build. Then create the branch from `main`. Hoenn needs the double battles from the branch `double-battles`: check that it's merged into `main` first, and ask if not.
3. **Show the start page and wait for an OK.** This is the only stop. It's one page with:
   - the places in order, with badges, levels and which Pokémon live there
   - the 8 gyms, the Elite Four and the Champion, with teams, levels, rewards, gym TMs and gimmicks
   - the starters, and what gym 2 gives for a starter without a Mega
   - every Mega, Primal, Gigantamax form and Z-Crystal, and where each comes from
   - the legendaries, their Ace Trainers, and the trainer before the mythical one
   - the evolution levels and items chosen for special evolutions, and any new mechanic
   - the region's own questions, if it has any (end of this section)
4. **Build all parts below in order,** without more questions. Decide details by this file and the real games.
5. **Commit each part on the branch** once it's done and the four tests pass, and tick it in the progress list in the same commit. The user allowed these commits. Never push or merge into `main` until the user says so.
6. **A region doesn't fit in one chat.** Stop at the end of a part, and tell the user what is done, what is next, and that "build (region name)" in a new chat goes on from there.
7. **At the end,** show pictures (PNG) of the new places, gyms and Mega forms, on a computer and a phone, then ask to merge and push.

### Regions

| Order | Region | New Pokémon | Official forms (Mega and Primal / Gigantamax) |
|---|---|---|---|
| 1 | Kanto (built) | 1–151 | 21 / 12 |
| 2 | Johto (built) | 152–251 | 9 / 0: Meganium, Feraligatr, Ampharos, Steelix, Scizor, Heracross, Skarmory, Houndoom, Tyranitar |
| 3 | Hoenn (built) | 252–386 | 24 / 0 |
| 4 | Sinnoh (built) | 387–493 | 11 / 0 |
| 5 | Unova (built) | 494–649 | 8 / 1 |
| 6 | Kalos | 650–721 | 13 / 0 |
| 7 | Alola | 722–809 | 6 / 1 |
| 8 | Galar | 810–905 | 1 / 20 |
| 9 | Paldea | 906–1025 | 6 / 0 |

- The forms come from PokeAPI's list (December 2026); check it again before building. PokeAPI has animated Black/White sprites, front and back, for all of these forms. A sample of every fifth species in each region had them too.

### The rules of every region

**A new journey**
- **Opening:** a region opens when the player is the Champion of the region before it.
- **Starting it** needs a confirmation. The window says what gets locked (Pokémon, items, money, TMs and key items), and that they can't go back to another region until they are the new Champion. Only a clear yes starts it.
- **During the journey** the player can't switch regions, and everything from before is put away safely. They start like in Kanto: one of the region's three official starters at Lv 5, 5 Poké Balls, 3 Potions and ₽3,000, and no badges.
- **Level cap:** works exactly as in Kanto (§3), with the new region's badges. It starts at the first gym leader's ace + 2, each badge raises it to the next leader's ace + 2, and with 8 badges it's the Champion's ace + 2. It's gone once the player is the region's Champion.
- **As the Champion of the new region** everything joins: Pokémon in one PC, items in one Bag, the money added up, and all TMs and key items back. From then on they can switch freely between the regions they have finished, and use every Pokémon in all of them.
- **Gimmicks** are earned again in each journey, at the same gyms as in Kanto: Mega Bracelet (gym 2, with the starter's Mega Stone), Z-Ring (4), Dynamax Band (6), Tera Orb (8). Bosses use a gimmick only once the player has it in this journey. Mega Stones and Z-Crystals are earned again too, so each one that fits the region's Pokémon needs a source there, and so do all 18 type crystals.
- **TMs** are bought again at the normal price. Each gym gives its own TM. The old ones come back when the player becomes the Champion.
- **Difficulty:** the same curve as Kanto, from Lv 5 to a Champion in the low 60s, with the targets of §19.

**Pokémon**
- **Who belongs to a region:** its new Pokémon, plus the older members of their families. Johto has 131: 152–251 and 31 from Kanto (such as Pikachu with Pichu, Zubat with Crobat, Onix with Steelix). A member from a later region isn't there yet (Yanma has no Yanmega in Johto).
- **Finished regions don't change.** Kanto gets no Pichu and no Crobat, and its wild Pokémon, chances, trainers and rarities stay exactly the same. A new evolution works only in its own region or once that region is finished.
- **Route trainers** use only the region's own Pokémon. **Gym leaders, the Elite Four and the Champion** keep their official teams, also with Pokémon from other regions, with levels fitted to our curve.
- **Special evolutions:**
  - Friendship becomes a level that suits the Pokémon.
  - Traded with an item becomes using that item, like a stone (Metal Coat on Onix). A plain trade becomes a level from 36 to 40 (§2).
  - By time of day: also a level. Where two forms need telling apart, use items: Espeon a Sun Stone, Umbreon a Moon Stone.
  - The Mart sells these items.
- **Forms and gimmicks:** only official ones, and all of them: Megas, Primal forms, Gigantamax forms and exclusive Z-Crystals. Each has its own animation and finish (`Fx.POWERS`, §17). Nothing is invented.

**The world**
- **New for each region:** places with their own battle stage, 8 gyms, the Elite Four and the Champion, each with a stage of its own (§17).
- **A signature place** of its own (§5): one per region, repeatable and open from the start, in Explore between the Training Grounds and the Battle Tower, built on what the region is famous for. It has its own stage, pays at most as much as a whole bridge run, and gives one item only it gives. The slot shows only the place of the region the player is in.
- **After the Champion,** the same as Kanto: a champion-only place, legendaries behind three Ace Trainers each, a last trainer before the mythical one (like Oak before Mew), Lv 90 rematches with the gyms and the League, and challenge trainers for Mega Stones and Z-Crystals.
- **Battle Tower:** one for all regions, with one record and one count of points. It's closed during a journey. After it, the player can use Pokémon from every finished region, and opponents and bosses come from those regions too.

**The screen**
- **Switching regions** is done with the strip of tabs at the top of Explore, above the strip with the Training Grounds, the region's signature place, the Battle Tower and the Tera Den, and the region's own places (§1). Locked regions say why when tapped.
- **Pokédex:** one page per region with its own count, starting from zero (Kanto x/151, Johto x/131). The top bar shows the region the player is in, with its badges.

### Parts of a build

Copy this list under "Progress" for each new region. Texts, descriptions and Chinese belong to the part that adds them. The details are in the checklist (§20).

1. **Start page** shown and approved.
2. **Foundation** (only with the first new region, later ones check that it fits): regions in the data, the save, the journey (confirm, put away, join), the switch, a Pokédex page per region, and pools and evolutions limited by region. Test it with old saves and prove that Kanto hasn't changed.
3. **Species:** data, abilities, learnsets, TMs, weights, evolutions and evolution items.
4. **Moves and abilities** the game doesn't have yet: rules, AI, descriptions.
5. **Animations** of the new moves.
6. **Sprites:** files, sizes, floating Pokémon, jewel positions, flashing.
7. **Megas and other forms,** with their animations.
8. **Places:** pools, route trainers, double battles (§9), challenges, the region's signature place (§5) with its item, items and the Mart.
9. **Stages** for every place, the signature place, gym and League room.
10. **Gyms and League:** teams, rewards, badges, rematches, double gyms, Tower bosses. With Hoenn also the Tower's double mode (§21).
11. **After the Champion:** legendaries, their trainers, the champion-only place.
12. **Balance:** adapt and run `balance-sim.js`, and tune the new region to the targets in §19. Never change a finished region for it.
13. **Last check:** the whole region in the browser on a computer and a phone, in both languages, an old save, a full journey from the confirmation to the joining, the player guide (`js/ui/guide.js`, by hand, in both languages), `README.md` and this file.

### What the foundation changed (part 2 of Johto)

The older sections now describe regions: §1 (journeys and travelling), §2 (generations), §3 (level cap), §5 (regions), §6 (the Tower), §8 (Bags that join), §12 (key items), §16 (save version 6) and §18. TM numbers already given never change, because saves use them. New moves get TM463 and up.

### Questions only some regions have

Put these on the start page, with a suggestion:

- **Regional forms** (Alola, Galar, Paldea, and those of Hisui): are they in, and where?
- **Alola** has no gyms but trials and kahunas: who are the 8 leaders?
- **Galar's ids** include the Pokémon of Hisui (899–905): do they belong there?
- Anything else in the region that these rules don't cover.

### Progress

| Region | Branch | Done | Next |
|---|---|---|---|
| Kanto | `main` | everything | |
| Johto | `main` | everything | |
| Hoenn | `main` | everything | |
| Sinnoh | `main` | everything | |
| Unova | `region-unova` | everything | merge into `main` when the user says so |

#### Johto: progress

Branch `region-johto`. Tick a part in the same commit that finishes it.

- [x] 1. Start page
- [x] 2. Foundation
- [x] 3. Species
- [x] 4. Moves and abilities (Mega Sol, Dragonize and Stalwart come with the Megas in part 7)
- [x] 5. Animations
- [x] 6. Sprites
- [x] 7. Megas and other forms (the challenges that give their stones come in part 8)
- [x] 8. Places. The gyms' and League's first teams, rewards and gimmicks are in `johto.js` too, because the level cap and the Mart need them.
- [x] 9. Stages, after the maps of HeartGold and SoulSilver. The five League rooms share ribs, a gate and a Poké Ball on the floor (`paintRibs`, `paintGate`, `paintFloorBall`)
- [x] 10. Gyms and League: rematches, Lv 90 teams, boss abilities (also those of part 11's Ace Trainers), pictures and Tower bosses.
- [x] 11. After the Champion: the six legendaries, their 15 Ace Trainers and Red.
- [x] 12. Balance: `balance-sim.js` plays any region, and Clair's, Will's, Karen's and Lance's teams have lower levels (§19). The new bosses of the Battle Tower weren't measured
- [x] 13. Last check: three full journeys through the real screens (one with each starter, one of them in Chinese), an old save from the live version, everything after the Champion, all nine Megas, and the screens at computer and phone sizes. Forfeiting in Johto's League now also warns that it ends the League run. Johto has a snapshot of its own (`johto-snapshot.json`)

#### Johto: the approved start page

The user approved this on 2026-12-30. The teams are those of HeartGold and SoulSilver (their first battles), with levels raised to Kanto's curve. Part 12 lowered the levels of Clair's, Will's, Karen's and Lance's teams (§19); the tables show the new ones.

**Places.** The lists are the wild Pokémon. Route trainers use their whole families. Evolved Pokémon are wild only in the last three places.

| Place | Badges | Levels | Wild Pokémon | Legendary |
|---|---|---|---|---|
| Route 29 | 0 | 2–5 | Sentret, Hoothoot, Hoppip, Ledyba, Spinarak | |
| Dark Cave | 0 | 3–8 | Zubat, Poliwag, Pineco, Dunsparce, Teddiursa, Shuckle | |
| Ruins of Alph | 1 | 8–13 | Unown, Natu, Wooper, Poliwag, Smeargle | |
| Route 32 | 1 | 10–16 | Mareep, Hoppip, Wooper, Slowpoke, Onix, Togepi | |
| Ilex Forest | 2 | 15–21 | Oddish, Hoothoot, Pineco, Zubat, Aipom, Heracross, Chikorita | Celebi |
| Goldenrod Outskirts | 2 | 18–25 | Snubbull, Pichu, Cleffa, Igglybuff, Yanma, Eevee, Porygon, Miltank | |
| National Park | 3 | 20–28 | Sunkern, Ledyba, Spinarak, Yanma, Stantler, Scyther, Sudowoodo, Chansey, Chikorita | |
| Burned Tower | 4 | 24–32 | Slugma, Zubat, Houndour, Murkrow, Misdreavus, Magby, Cyndaquil | Entei |
| Whirl Islands | 5 | 25–35 | Horsea, Remoraid, Chinchou, Corsola, Qwilfish, Mantine, Totodile | Lugia |
| Lake of Rage | 6 | 30–40 | Poliwag, Marill, Mareep, Girafarig, Elekid, Totodile | Raikou |
| Mt. Mortar | 6 | 30–40 | Zubat, Marill, Phanpy, Teddiursa, Wobbuffet, Tyrogue | Suicune |
| Ice Path | 7 | 32–42 | Swinub, Zubat, Sneasel, Delibird, Smoochum | |
| Bell Tower | 8 | 44–54 | Natu, Xatu, Hoothoot, Noctowl, Golbat, Murkrow, Misdreavus | Ho-Oh |
| Route 45 | 8 | 44–54 | Phanpy, Donphan, Teddiursa, Ursaring, Wooper, Quagsire, Gligar, Skarmory, Larvitar | |
| Mt. Silver | Champion | 50–65 | every Johto species with a base total of 420 or more | |

- **Very Rare (1%):** the three starters and Larvitar.
- **Rare:** Togepi, Tyrogue, Smoochum, Elekid, Magby, Miltank, Heracross, Skarmory, Mantine, Shuckle, Sudowoodo, Wobbuffet, Chansey, Eevee, Porygon, Scyther, Smeargle.
- Magikarp and Gyarados aren't among the 131, so Lake of Rage has no red Gyarados.

**Gyms**

| # | Leader | Team | Gives | Gimmick |
|---|---|---|---|---|
| 1 | Falkner, Violet City (Flying) | Pidgey 11, Pidgeotto 13 | Roost | |
| 2 | Bugsy, Azalea Town (Bug) | Metapod 17, Kakuna 17, Scyther 20 | U-turn, Mega Bracelet, starter's stone | |
| 3 | Whitney, Goldenrod City (Normal) | Clefairy 22, Miltank 24 | Attract (new, TM463) | |
| 4 | Morty, Ecruteak City (Ghost) | Gastly 25, Haunter 26, Haunter 27, Gengar 29 | Shadow Ball, Z-Ring, Flyinium Z, Buginium Z, Ghostium Z | Mega Gengar |
| 5 | Chuck, Cianwood City (Fighting) | Primeape 36, Poliwrath 38 | Focus Punch, Fightinium Z | Z-Move (Poliwrath) |
| 6 | Jasmine, Olivine City (Steel) | Magnemite 36, Magnemite 36, Steelix 40 | Iron Tail, Dynamax Band, Steelium Z | Mega Steelix |
| 7 | Pryce, Mahogany Town (Ice) | Seel 43, Dewgong 45, Piloswine 47 | Icy Wind, Icium Z | Z-Move (Piloswine) |
| 8 | Clair, Blackthorn City (Dragon) | Gyarados 42, Dragonair 42, Dragonair 42, Kingdra 50 | Dragon Pulse, Tera Orb, Dragonium Z | Dynamax (Kingdra) |

**League**

| Battle | Team | Gives | Gimmick |
|---|---|---|---|
| Will (Psychic) | Xatu 50, Jynx 50, Exeggutor 50, Slowbro 51, Xatu 53 | Psychium Z | Dynamax (last Xatu) |
| Koga (Poison) | Ariados 52, Venomoth 53, Muk 54, Forretress 55, Crobat 56 | Poisonium Z | Z-Move (Crobat) |
| Bruno (Fighting) | Hitmontop 54, Hitmonlee 54, Hitmonchan 54, Onix 55, Machamp 58 | Rockium Z | Gigantamax (Machamp) |
| Karen (Dark) | Umbreon 53, Vileplume 53, Murkrow 55, Gengar 55, Houndoom 58 | Darkinium Z | Mega Houndoom |
| Champion Lance | Gyarados 55, Dragonite 56, Dragonite 56, Aerodactyl 55, Charizard 55, Dragonite 63 | Master Ball | Tera Dragon (last Dragonite) |

**Starters and Mega Stones**
- Chikorita, Cyndaquil or Totodile. Bugsy gives Meganiumite, Ampharosite (for Cyndaquil, as Typhlosion has no Mega) or Feraligite. The Mart sells the other two of these at 8 badges.
- Challenges: Steelixite (Route 32), Heracronite (Ilex Forest), Clefablite (Goldenrod Outskirts), Scizorite (National Park), Houndoominite (Burned Tower), Slowbronite (Whirl Islands), Raichunite X and Y (Lake of Rage), Skarmorite (Route 45), Tyranitarite (Mt. Silver).
- Z-Crystals from challenges: Grassium Z (Ilex Forest), Fairium Z and Eevium Z (Goldenrod Outskirts), Pikanium Z (National Park), Firium Z (Burned Tower), Waterium Z (Whirl Islands), Electrium Z (Lake of Rage), Groundium Z (Mt. Mortar). Normalium Z is in the Mart.

**Legendaries.** Aces at Lv 88–90 (two each of 88, 89 and 90, in this order); the last Pokémon uses the gimmick.

| Legendary | Ace | Team | Gimmick |
|---|---|---|---|
| Raikou 70 | Felix | Kingdra, Crobat, Umbreon, Donphan, Blissey, Scizor | Mega |
| | Ingrid | Typhlosion, Quagsire, Jumpluff, Jynx, Granbull, Hitmontop | Z-Move |
| | Conrad | Steelix, Politoed, Espeon, Houndoom, Togetic, Ursaring | Dynamax |
| Entei 70 | Selma | Mantine, Magmar, Misdreavus, Hitmonlee, Piloswine, Ampharos | Mega |
| | Tobias | Skarmory, Slowking, Vileplume, Jolteon, Donphan, Miltank | Tera |
| | Naomi | Ariados, Lanturn, Girafarig, Magcargo, Clefable, Sneasel | Z-Move |
| Suicune 70 | Linnea | Raichu, Xatu, Shuckle, Umbreon, Azumarill, Meganium | Mega |
| | Anton | Noctowl, Electabuzz, Tyranitar, Flareon, Vileplume, Poliwrath | Z-Move |
| | Bertram | Forretress, Hitmonchan, Jynx, Gligar, Wigglytuff, Typhlosion | Dynamax |
| Lugia 80 | Caspar | Bellossom, Heracross, Murkrow, Magcargo, Jolteon, Steelix | Dynamax |
| | Marina | Stantler, Crobat, Donphan, Espeon, Lanturn, Houndoom | Mega |
| | Odette | Porygon2, Skarmory, Piloswine, Ampharos, Granbull, Kingdra | Tera |
| Ho-Oh 80 | Amara | Umbreon, Hitmontop, Vaporeon, Togetic, Scizor, Espeon | Z-Move |
| | Leopold | Misdreavus, Ursaring, Electabuzz, Jumpluff, Slowking, Tyranitar | Mega |
| | Julian | Blissey, Qwilfish, Raichu, Meganium, Gligar, Typhlosion | Tera |

- Ho-Oh needs the three beasts caught (as in Crystal). Lugia only needs the Champion.
- Celebi (Lv 80) needs the other 130 and a win against Red: Pikachu 93, Lapras 94, Snorlax 95, Venusaur 96, Blastoise 97, Charizard 98 (Mega X).

**Special evolutions.** Pichu, Cleffa and Igglybuff Lv 15; Togepi 25; Golbat 35; Chansey 42. Sun Stone: Espeon, Bellossom, Sunflora. Moon Stone: Umbreon. King's Rock: Politoed, Slowking. Metal Coat: Steelix, Scizor. Dragon Scale: Kingdra. Up-Grade: Porygon2. The new items cost ₽2,100 from 3 badges. Tyrogue at 20: Hitmonlee if Attack is higher than Defense, Hitmonchan if lower, Hitmontop if equal; its card shows which. Everything else at its official level.

**New mechanics.** Sketch copies the foe's last move for good. Hidden Power takes its type from the IVs. 18 new abilities: Super Luck, Plus, Sap Sipper, Drizzle, Speed Boost, Prankster, Telepathy, Light Metal, Contrary, Pickpocket, Honey Gather, Magma Armor, Moody, Suction Cups, Sand Stream, Mega Sol (Mega Meganium), Dragonize (Mega Feraligatr), Stalwart (Mega Skarmory).

**Decided for Johto.** Unown has all 28 shapes, only as looks, with one Pokédex entry. Red guards Celebi.

#### Hoenn: progress

Branch `region-hoenn`. Tick a part in the same commit that finishes it.

- [x] 1. Start page
- [x] 2. Foundation
- [x] 3. Species
- [x] 4. Moves and abilities
- [x] 5. Animations
- [x] 6. Sprites
- [x] 7. Megas and other forms (until part 8, 10 or 11 gives a stone, `stoneSource` has no answer for it, so a Hoenn Pokémon's Mega tab only works from then on)
- [x] 8. Places. The gyms' and League's first teams, rewards, gimmicks, rematches and boss abilities are in `hoenn.js` and `abilities.js` too, because the level cap, the Mart and the tests need them.
- [x] 9. Stages, after the maps of Ruby, Sapphire and Emerald. The five League rooms share pylons, a double door and a sign on the floor (`paintPylons`, `paintDoors`, `paintLeagueSign`); Drake's ship has a dragon's head in place of the door
- [x] 10. Gyms and League, and the Tower's double mode
- [x] 11. After the Champion: the ten legendaries, their 27 Ace Trainers and Steven.
- [x] 12. Balance: the levels of Flannery's, Winona's, Juan's, the Elite Four's and Wallace's other Pokémon are lower than on the start page, their aces aren't (§19). The new bosses of the Battle Tower weren't measured.
- [x] 13. Last check: three full journeys through the real screens (one with each starter, one of them in Chinese at phone size), from a save of the live version to the ten legendaries, both sides of the Battle Tent, Lv 90 rematches and travelling. Every Pokédex page, 33 random battles with all 386 Pokémon, and the screens at computer and phone sizes. Hoenn has a snapshot of its own (`hoenn-snapshot.json`)

#### Hoenn: the approved start page

The user approved this on 2026-12-31, with the four suggestions under "Decided for Hoenn". The teams are Emerald's (first battles), with levels fitted to Kanto's curve. 138 Pokémon: 252–386, Marill, Azumarill and Wobbuffet. Starters: Treecko, Torchic, Mudkip.

**Places.** The lists are the wild Pokémon. Route trainers use their whole families. Evolved Pokémon are wild only in the last three places.

| Place | Badges | Levels | Wild Pokémon | Legendary |
|---|---|---|---|---|
| Route 102 | 0 | 2–5 | Poochyena, Zigzagoon, Wurmple, Lotad, Seedot, Ralts | |
| Petalburg Woods | 0 | 3–8 | Wurmple, Shroomish, Slakoth, Taillow, Wingull | |
| Granite Cave | 1 | 8–13 | Makuhita, Aron, Nosepass, Sableye, Mawile | |
| Route 116 | 1 | 10–16 | Whismur, Nincada, Skitty, Taillow, Poochyena | |
| Route 117 | 2 | 15–21 | Roselia, Volbeat, Illumise, Surskit, Azurill, Treecko | |
| Route 110 | 2 | 18–25 | Electrike, Plusle, Minun, Gulpin, Wingull, Meditite | |
| Jagged Pass | 3 | 20–28 | Numel, Spoink, Spinda, Torkoal, Makuhita, Torchic | Groudon |
| Route 111 Desert | 4 | 24–32 | Trapinch, Cacnea, Baltoy, Lileep, Anorith | Regirock |
| Meteor Falls | 4 | 24–32 | Swablu, Barboach, Zangoose, Seviper, Lunatone, Solrock, Bagon | Jirachi |
| Fortree Outskirts (Routes 119 and 120) | 5 | 25–35 | Tropius, Kecleon, Castform, Absol, Feebas, Carvanha, Seedot, Mudkip | Registeel |
| Mt. Pyre | 6 | 30–40 | Shuppet, Duskull, Chimecho, Meditite | |
| Lilycove Sea | 6 | 30–40 | Wailmer, Corphish, Wingull, Luvdisc, Carvanha | Latias, Latios |
| Shoal Cave | 7 | 32–42 | Snorunt, Spheal | Regice |
| Seafloor Cavern | 7 | 32–42 | Clamperl, Relicanth, Luvdisc, Wailmer | Kyogre |
| Victory Road | 8 | 44–54 | Makuhita, Hariyama, Aron, Lairon, Loudred, Mightyena, Meditite, Medicham, Beldum | |
| Sky Pillar | 8 | 44–54 | Altaria, Banette, Dusclops, Sableye, Mawile, Claydol, Vibrava | Rayquaza, Deoxys |
| Mirage Island | Champion | 50–65 | Wynaut, and every Hoenn species with a base total of 420 or more | |

- **Very Rare (1%):** the three starters, Bagon and Beldum.
- **Rare:** Ralts, Slakoth, Sableye, Mawile, Torkoal, Zangoose, Seviper, Lunatone, Solrock, Lileep, Anorith, Feebas, Castform, Kecleon, Tropius, Chimecho, Absol, Relicanth, Clamperl.
- **Double battles:** `doubles: { wild: 10, trainers: 20 }`.

**Gyms**

| # | Leader | Team | Gives | Gimmick |
|---|---|---|---|---|
| 1 | Roxanne, Rustboro City (Rock) | Geodude 11, Geodude 11, Nosepass 13 | Rock Tomb | |
| 2 | Brawly, Dewford Town (Fighting) | Machop 17, Meditite 17, Makuhita 20 | Bulk Up, Mega Bracelet, starter's stone | |
| 3 | Wattson, Mauville City (Electric) | Voltorb 21, Electrike 21, Magneton 23, Manectric 24 | Shock Wave | Mega Manectric |
| 4 | Flannery, Lavaridge Town (Fire) | Numel 24, Slugma 24, Camerupt 26, Torkoal 29 | Overheat, Z-Ring, Firium Z, Rockium Z, Fightinium Z, Electrium Z | Mega Camerupt |
| 5 | Norman, Petalburg City (Normal) | Spinda 34, Vigoroth 35, Linoone 36, Slaking 38 | Facade, Normalium Z | Z-Move (Slaking) |
| 6 | Winona, Fortree City (Flying) | Swablu 34, Tropius 35, Pelipper 35, Skarmory 36, Altaria 40 | Aerial Ace, Dynamax Band, Flyinium Z | Mega Altaria |
| 7 | Tate & Liza, Mossdeep City (Psychic), **double battle** | Claydol 44, Xatu 44, Lunatone 46, Solrock 47 | Calm Mind, Psychium Z | Z-Move (Solrock) |
| 8 | Juan, Sootopolis City (Water) | Luvdisc 41, Whiscash 41, Sealeo 43, Crawdaunt 43, Kingdra 50 | Water Pulse, Tera Orb, Waterium Z | Dynamax (Kingdra) |

**League**

| Battle | Team | Gives | Gimmick |
|---|---|---|---|
| Sidney (Dark) | Mightyena 48, Shiftry 48, Cacturne 48, Crawdaunt 49, Absol 53 | Darkinium Z | Mega Absol |
| Phoebe (Ghost) | Dusclops 49, Banette 50, Sableye 50, Banette 51, Dusclops 55 | Ghostium Z | Z-Move (last Dusclops) |
| Glacia (Ice) | Sealeo 50, Glalie 51, Sealeo 51, Glalie 52, Walrein 57 | Icium Z | Dynamax (Walrein) |
| Drake (Dragon) | Shelgon 51, Altaria 53, Kingdra 52, Flygon 53, Salamence 58 | Dragonium Z | Mega Salamence |
| Champion Wallace | Wailord 55, Tentacruel 54, Ludicolo 55, Whiscash 55, Gyarados 56, Milotic 63 | Master Ball | Tera Water (Milotic) |

**Mega Stones, orbs and Z-Crystals.** All 24 official forms. No Gigantamax forms and no exclusive Z-Crystals.
- Brawly gives Sceptilite, Blazikenite or Swampertite. The Mart sells the other two from 8 badges.
- Challenges: Sablenite, Mawilite (Granite Cave); Manectite (Route 110); Gardevoirite (Route 117); Cameruptite (Jagged Pass); Altarianite (Meteor Falls); Sharpedonite, Absolite (Fortree Outskirts); Medichamite, Banettite, Chimechite (Mt. Pyre); Glalitite (Shoal Cave); Aggronite, Metagrossite (Victory Road); Salamencite, Absolite Z (Sky Pillar); Latiasite, Latiosite (Mirage Island).
- Only for the Champion: Maxie at Jagged Pass has the Red Orb (Mightyena 62, Crobat 63, Camerupt 65), Archie in Seafloor Cavern the Blue Orb (Mightyena 62, Crobat 63, Sharpedo 65). These are official teams, so Crobat may be in them.
- Z-Crystals from challenges: Grassium Z (Petalburg Woods), Fairium Z (Route 116), Steelium Z (Granite Cave), Buginium Z (Route 117), Poisonium Z (Route 110), Groundium Z (Route 111 Desert).

**Teams of the challenges** (place, trainer, reward, team):

| Reward | Place | Trainer | Team |
|---|---|---|---|
| Sablenite | Granite Cave | Hiker Arlo | Aron 25, Nosepass 26, Sableye 28 |
| Mawilite | Granite Cave | Picnicker Tessa | Skitty 25, Azumarill 26, Mawile 28 |
| Manectite | Route 110 | Juggler Corwin | Plusle 25, Minun 26, Manectric 28 |
| Gardevoirite | Route 117 | Lass Wanda | Roselia 27, Kirlia 28, Gardevoir 30 |
| Cameruptite | Jagged Pass | Hiker Orson | Torkoal 31, Spinda 32, Camerupt 34 |
| Altarianite | Meteor Falls | Bird Keeper Celeste | Swellow 33, Solrock 34, Altaria 36 |
| Sharpedonite | Fortree Outskirts | Fisherman Barney | Pelipper 34, Whiscash 35, Sharpedo 37 |
| Absolite | Fortree Outskirts | Cool Trainer Rowena | Kecleon 35, Tropius 36, Absol 38 |
| Medichamite | Mt. Pyre | Black Belt Koji | Hariyama 37, Breloom 38, Medicham 40 |
| Banettite | Mt. Pyre | Channeler Lenore | Sableye 37, Dusclops 38, Banette 40 |
| Chimechite | Mt. Pyre | Psychic Sybil | Grumpig 37, Claydol 38, Chimecho 40 |
| Glalitite | Shoal Cave | Sailor Magnar | Sealeo 40, Crawdaunt 41, Glalie 43 |
| Aggronite | Victory Road | Hiker Bertil | Armaldo 50, Hariyama 51, Aggron 54 |
| Metagrossite | Victory Road | Super Nerd Edgar | Exploud 50, Claydol 51, Metagross 54 |
| Salamencite | Sky Pillar | Cool Trainer Drew | Flygon 50, Altaria 51, Salamence 54 |
| Absolite Z | Sky Pillar | Channeler Morgana | Banette 50, Dusclops 51, Absol 54 |
| Latiasite | Mirage Island | Cool Trainer Livia | Milotic 62, Gardevoir 62, Flygon 65 |
| Latiosite | Mirage Island | Cool Trainer Evander | Metagross 62, Slaking 62, Salamence 65 |
| Buginium Z | Route 117 | Bug Catcher Lyle | Dustox 30, Beautifly 31, Masquerain 33 |
| Poisonium Z | Route 110 | Biker Jacob | Dustox 30, Seviper 31, Swalot 33 |
| Groundium Z | Route 111 Desert | Camper Beau | Cacturne 33, Claydol 36, Whiscash 37 |
| Grassium Z | Petalburg Woods | Lass Sylvie | Lombre 30, Nuzleaf 31, Breloom 33 |
| Fairium Z | Route 116 | Lass Marin | Azumarill 31, Mawile 32, Gardevoir 34 |
| Steelium Z | Granite Cave | Hiker Clark | Mawile 33, Nosepass 34, Lairon 36 |

**Legendaries.** Aces at Lv 88–90 (two each of 88, 89 and 90, in this order); the last Pokémon uses the gimmick.

| Legendary | Ace | Team | Gimmick |
|---|---|---|---|
| Regirock 70 | Rosalind (F) | Torkoal, Lunatone, Ninjask, Clefable, Hitmonchan, Swampert | Mega |
| Regirock 70 | Gideon | Flygon, Gorebyss, Swalot, Solrock, Dusclops, Hariyama | Z-Move (Fightinium Z) |
| Regirock 70 | Percival | Claydol, Masquerain, Stantler, Electrode, Flareon, Ludicolo | Tera |
| Regice 70 | Ansel | Zangoose, Relicanth, Shiftry, Alakazam, Steelix, Blaziken | Mega |
| Regice 70 | Greta (F) | Grumpig, Cacturne, Pelipper, Banette, Piloswine, Aggron | Dynamax |
| Regice 70 | Matilda (F) | Sharpedo, Pinsir, Kangaskhan, Chimecho, Meganium, Manectric | Z-Move (Electrium Z) |
| Registeel 70 | Cedric | Seviper, Swellow, Magneton, Hitmonlee, Exeggutor, Camerupt | Z-Move (Groundium Z) |
| Registeel 70 | Ophelia (F) | Tropius, Wailord, Weezing, Jolteon, Blissey, Medicham | Mega |
| Registeel 70 | Roland | Charizard, Muk, Persian, Chimecho, Hariyama, Walrein | Dynamax |
| Latias 70 | Viola (F) | Girafarig, Venomoth, Donphan, Shiftry, Banette, Milotic | Tera |
| Latias 70 | Stellan | Victreebel, Slowbro, Pidgeot, Camerupt, Manectric, Glalie | Mega |
| Latias 70 | Harriet (F) | Huntail, Primeape, Ursaring, Tyranitar, Altaria, Mawile | Z-Move (Fairium Z) |
| Latios 70 | Lucius | Cloyster, Mr. Mime, Dodrio, Blaziken, Dusclops, Cradily | Dynamax |
| Latios 70 | Imogen (F) | Lapras, Miltank, Ninetales, Cacturne, Flygon, Gardevoir | Mega |
| Latios 70 | August | Vileplume, Houndoom, Gyarados, Metagross, Zangoose, Armaldo | Tera |
| Groudon 80 | Delphine (F) | Kingler, Heracross, Seviper, Rapidash, Swellow, Sceptile | Mega |
| Groudon 80 | Sterling | Crobat, Typhlosion, Scizor, Absol, Lunatone, Whiscash | Tera |
| Groudon 80 | Astrid (F) | Aerodactyl, Arbok, Ampharos, Exploud, Torkoal, Crawdaunt | Z-Move (Waterium Z) |
| Kyogre 80 | Ferdinand | Noctowl, Slowking, Arcanine, Swalot, Glalie, Breloom | Z-Move (Grassium Z) |
| Kyogre 80 | Isolde (F) | Sandslash, Starmie, Electabuzz, Sceptile, Armaldo, Altaria | Mega |
| Kyogre 80 | Oswald | Nidoqueen, Jumpluff, Granbull, Sharpedo, Solrock, Exploud | Dynamax |
| Rayquaza 80 | Philippa (F) | Gengar, Snorlax, Cradily, Masquerain, Hitmontop, Walrein | Tera |
| Rayquaza 80 | Leander | Poliwrath, Porygon2, Claydol, Umbreon, Tropius, Aggron | Mega |
| Rayquaza 80 | Cordelia (F) | Octillery, Breloom, Golem, Dragonite, Absol, Gardevoir | Dynamax |
| Deoxys 80 | Maximilian | Blastoise, Exploud, Sceptile, Crobat, Hitmonchan, Metagross | Mega |
| Deoxys 80 | Rosamund (F) | Qwilfish, Jynx, Ninjask, Snorlax, Hariyama, Absol | Z-Move (Darkinium Z) |
| Deoxys 80 | Valerian | Magmar, Feraligatr, Bellossom, Grumpig, Dusclops, Salamence | Tera |

- Rayquaza needs Kyogre and Groudon caught, Deoxys needs Rayquaza. The others only need the Champion. Two places have two legendaries.
- Jirachi (Lv 80) needs the other 137 and a win against Steven in Meteor Falls: Claydol 93, Skarmory 94, Armaldo 95, Cradily 96, Aggron 97, Metagross 98 (Mega).

**Special evolutions.** Azurill at 15. Prism Scale: Milotic. Deep Sea Tooth: Huntail. Deep Sea Scale: Gorebyss (₽2,100 each, from 3 badges). Water Stone: Ludicolo. Leaf Stone: Shiftry. Moon Stone: Delcatty. Wurmple at 7: Silcoon or Cascoon, fixed for each one, and its card shows which. Nincada at 20: Ninjask, and with a free party slot and a Poké Ball also Shedinja. Everything else at its official level.

**Decided for Hoenn**
1. **Emerald's teams**, not those of Omega Ruby and Alpha Sapphire: there the Elite Four have Dusknoir and Froslass, which only come with Sinnoh. So the Champion is Wallace, and Steven guards Jirachi.
2. **The Battle Tent has the real rules** (§5).
3. **Primal Reversion** is the official one: Kyogre and Groudon change by themselves when they come out holding their orb, and it doesn't use up the one gimmick. Mega Rayquaza does use it: no stone, but it must know Dragon Ascent, which it knows when caught.
4. **Deoxys's four forms** change outside battle with the **Meteorite**, a key item that comes with Deoxys.

#### Sinnoh: progress

Branch `region-sinnoh`. Tick a part in the same commit that finishes it.

- [x] 1. Start page
- [x] 2. Foundation
- [x] 3. Species
- [x] 4. Moves and abilities
- [x] 5. Animations
- [x] 6. Sprites
- [x] 7. Megas and other forms. The Gracidea and the Origin items come with their Pokémon
- [x] 8. Places, challenges and the Underground. As in Hoenn, the teams, rewards, gimmicks, rematches, boss abilities, badges and trainer pictures are in too
- [x] 9. Stages
- [x] 10. Gyms and League
- [x] 11. After the Champion: the 13 legendaries, Phione, their 36 Ace Trainers and Cyrus
- [x] 12. Balance: the levels of Candice's other Pokémon are lower than on the start page, her ace's isn't (§19). The new bosses of the Battle Tower weren't measured
- [x] 13. Last check: three full journeys through the real screens (one with each starter, one of them in Chinese at phone size, one on a phone held sideways), from a save of the live version to the 13 legendaries, Phione, both fossils, eight digs each, Lv 90 rematches and travelling. Every Pokédex page, random double battles with all 493 Pokémon, and the screens at computer and phone sizes. Sinnoh has a snapshot of its own (`sinnoh-snapshot.json`)

#### Sinnoh: the approved start page

The user approved this in January 2027, with the six suggestions under "Decided for Sinnoh". The teams are Platinum's (first battles), with levels fitted to Kanto's curve. 151 Pokémon: 387–493 and 44 older members of their families. Starters: Turtwig, Chimchar, Piplup.

**Places.** The lists are the wild Pokémon. Route trainers use their whole families. Evolved Pokémon are wild only in the last four places.

| Place | Badges | Levels | Wild Pokémon | Legendary |
|---|---|---|---|---|
| Lake Verity | 0 | 2–5 | Starly, Bidoof, Kricketot, Shinx | Mesprit |
| Route 204 | 0 | 3–8 | Starly, Bidoof, Shinx, Budew, Ralts | |
| Valley Windworks | 1 | 8–13 | Pachirisu, Shellos, Buizel, Drifloon, Shinx | |
| Eterna Forest | 1 | 10–16 | Buneary, Burmy, Combee, Cherubi, Budew, Aipom | |
| Wayward Cave | 2 | 15–21 | Bronzor, Nosepass, Chingling, Stunky, Gible | |
| Route 209 | 2 | 18–25 | Bonsly, Mime Jr., Ralts, Chatot, Glameow, Togepi, Turtwig | |
| Old Chateau | 3 | 20–28 | Duskull, Misdreavus, Murkrow, Drifloon, Rotom | |
| Trophy Garden | 3 | 20–28 | Eevee, Porygon, Happiny, Munchlax, Buneary, Pachirisu, Cherubi | |
| Great Marsh | 4 | 24–32 | Croagunk, Skorupi, Carnivine, Yanma, Tangela | |
| Lake Valor | 4 | 24–32 | Finneon, Mantyke, Buizel, Shellos, Lickitung, Piplup | Azelf |
| Iron Island | 5 | 25–35 | Magnemite, Bronzor, Nosepass, Hippopotas, Riolu | Cresselia, Darkrai |
| Fuego Ironworks | 6 | 30–40 | Magnemite, Rhyhorn, Stunky, Elekid, Magby, Chimchar | |
| Mt. Coronet | 6 | 30–40 | Chingling, Bronzor, Gligar, Snover, Swinub | Dialga, Palkia, Arceus |
| Lake Acuity | 7 | 32–42 | Snover, Swinub, Snorunt, Sneasel | Uxie, Regigigas |
| Route 223 | 8 | 44–54 | Finneon, Lumineon, Mantyke, Mantine, Floatzel, Gastrodon | Manaphy |
| Victory Road | 8 | 44–54 | Rhyhorn, Rhydon, Magneton, Hippopotas, Hippowdon, Bronzong, Gligar | Shaymin |
| Turnback Cave | 8 | 44–54 | Duskull, Dusclops, Bronzong, Chimecho, Drifblim, Misdreavus, Spiritomb | Giratina |
| Stark Mountain | Champion | 50–65 | every Sinnoh species with a base total of 420 or more | Heatran |

- **Very Rare (1%):** the three starters and Gible.
- **Rare:** Ralts, Togepi, Mime Jr., Rotom, Eevee, Porygon, Happiny, Munchlax, Tangela, Lickitung, Mantyke, Riolu, Elekid, Magby, Spiritomb.
- **Cranidos and Shieldon** aren't wild: they come from fossils dug up in the Underground.
- **Double battles:** `doubles: { wild: 10, trainers: 20 }`. Platinum has no double gym.

**Gyms**

| # | Leader | Team | Gives | Gimmick |
|---|---|---|---|---|
| 1 | Roark, Oreburgh City (Rock) | Geodude 11, Onix 11, Cranidos 13 | Stealth Rock | |
| 2 | Gardenia, Eterna City (Grass) | Turtwig 17, Cherrim 17, Roserade 20 | Grass Knot, Mega Bracelet, starter's stone | |
| 3 | Fantina, Hearthome City (Ghost) | Duskull 21, Haunter 21, Mismagius 24 | Shadow Claw | |
| 4 | Maylene, Veilstone City (Fighting) | Meditite 26, Machoke 27, Lucario 29 | Drain Punch, Z-Ring, Rockium Z, Grassium Z, Ghostium Z, Fightinium Z | Mega Lucario |
| 5 | Crasher Wake, Pastoria City (Water) | Gyarados 34, Quagsire 35, Floatzel 38 | Brine, Waterium Z | Z-Move (Floatzel) |
| 6 | Byron, Canalave City (Steel) | Magneton 36, Steelix 37, Bastiodon 40 | Flash Cannon, Dynamax Band, Steelium Z | Z-Move (Bastiodon) |
| 7 | Candice, Snowpoint City (Ice) | Sneasel 39, Piloswine 39, Abomasnow 40, Froslass 47 | Avalanche, Icium Z | Mega Froslass |
| 8 | Volkner, Sunyshore City (Electric) | Jolteon 43, Raichu 43, Luxray 45, Electivire 50 | Charge Beam, Tera Orb, Electrium Z | Dynamax (Electivire) |

**League**

| Battle | Team | Gives | Gimmick |
|---|---|---|---|
| Aaron (Bug) | Yanmega 48, Scizor 49, Vespiquen 49, Heracross 50, Drapion 53 | Buginium Z | Mega Heracross |
| Bertha (Ground) | Whiscash 49, Gliscor 51, Golem 50, Hippowdon 51, Rhyperior 55 | Groundium Z | Z-Move (Rhyperior) |
| Flint (Fire) | Houndoom 50, Flareon 52, Rapidash 51, Infernape 53, Magmortar 57 | Firium Z | Dynamax (Magmortar) |
| Lucian (Psychic) | Mr. Mime 51, Espeon 52, Bronzong 52, Alakazam 53, Gallade 58 | Psychium Z | Mega Gallade |
| Champion Cynthia | Spiritomb 55, Roserade 54, Togekiss 56, Lucario 56, Milotic 56, Garchomp 63 | Master Ball | Tera Dragon (Garchomp) |

**Mega Stones and Z-Crystals.** All 11 official new forms: Staraptor, Lopunny, Garchomp, Garchomp Z, Lucario, Lucario Z, Abomasnow, Gallade, Froslass, Heatran, Darkrai. Gardevoir, Glalie and Chimecho belong to the region too, so their stones are earned again. No new Gigantamax forms or exclusive Z-Crystals, but Eevee and Snorlax keep theirs: the Mart sells Max Soup.
- No Sinnoh starter has a Mega. Gardenia gives Lopunnite (with Turtwig), Gardevoirite (Chimchar) or Staraptite (Piplup). The Mart sells the other two from 8 badges.
- Normalium Z is in the Mart.

| Reward | Place | Trainer | Team |
|---|---|---|---|
| Chimechite | Wayward Cave | Mira | Kirlia 25, Bronzor 26, Chimecho 28 |
| Galladite | Route 209 | Black Belt Ruben | Sudowoodo 27, Mr. Mime 28, Gallade 30 |
| Lucarionite | Iron Island | Riley | Magneton 35, Bronzong 36, Lucario 38 |
| Abomasite | Mt. Coronet | Hiker Sander | Probopass 37, Bronzong 38, Abomasnow 40 |
| Glalitite | Lake Acuity | Cool Trainer Ragna | Sneasel 40, Mamoswine 41, Glalie 43 |
| Froslassite | Lake Acuity | Channeler Yuki | Drifblim 40, Dusclops 41, Froslass 43 |
| Garchompite | Victory Road | Marley | Weavile 50, Drapion 51, Garchomp 54 |
| Lucarionite Z | Victory Road | Black Belt Taro | Toxicroak 50, Infernape 51, Lucario 54 |
| Garchompite Z | Turnback Cave | Cool Trainer Basil | Spiritomb 50, Dusknoir 51, Garchomp 54 |
| Heatranite | Stark Mountain | Buck | Torterra 62, Probopass 62, Magmortar 65 |
| Darkranite | Stark Mountain | Channeler Nyx | Mismagius 62, Honchkrow 62, Weavile 65 |
| Flyinium Z | Valley Windworks | Bird Keeper Alma | Mothim 31, Drifblim 32, Staraptor 34 |
| Fairium Z | Eterna Forest | Cheryl | Vespiquen 31, Mr. Mime 32, Togetic 34 |
| Dragonium Z | Wayward Cave | Hiker Dalton | Nosepass 34, Hippowdon 35, Gabite 36 |
| Darkinium Z | Old Chateau | Psychic Edith | Mismagius 33, Spiritomb 34, Honchkrow 36 |
| Eevium Z | Trophy Garden | Mr. Backlot | Glaceon 33, Leafeon 33, Espeon 33 |
| Poisonium Z | Great Marsh | Fisherman Wade | Carnivine 33, Croagunk 34, Skuntank 36 |
| Snorlium Z | Lake Valor | Camper Bruce | Floatzel 33, Lumineon 34, Snorlax 36 |

Cheryl, Mira, Riley, Marley and Buck are the five who travel with you in the real games, each in their own place. Their teams are ours.

**Legendaries.** Aces at Lv 88–90 (two each of 88, 89 and 90, in this order); the last Pokémon uses the gimmick.

| Legendary | Ace | Team | Gimmick |
|---|---|---|---|
| Mesprit 70 | Alden | Honchkrow, Torterra, Magnezone, Shuckle, Kingler, Lopunny | Mega |
| Mesprit 70 | Beatrix (F) | Tangrowth, Lopunny, Probopass, Swalot, Typhlosion, Floatzel | Z-Move (Waterium Z) |
| Mesprit 70 | Cyprian | Bronzong, Staraptor, Typhlosion, Ludicolo, Mismagius, Rhyperior | Dynamax |
| Azelf 70 | Dorothea (F) | Lucario, Skuntank, Golduck, Carnivine, Camerupt, Staraptor | Mega |
| Azelf 70 | Emeric | Honchkrow, Torterra, Toxicroak, Wailord, Kangaskhan, Magmortar | Tera |
| Azelf 70 | Fenella (F) | Rotom, Bastiodon, Mamoswine, Fearow, Espeon, Roserade | Z-Move (Grassium Z) |
| Uxie 70 | Gerard | Gliscor, Empoleon, Leafeon, Spiritomb, Torkoal, Glalie | Mega |
| Uxie 70 | Henrietta (F) | Leafeon, Toxicroak, Mamoswine, Shuckle, Dodrio, Electivire | Dynamax |
| Uxie 70 | Ivor | Tangrowth, Floatzel, Purugly, Swalot, Forretress, Rampardos | Z-Move (Rockium Z) |
| Heatran 70 | Jocasta (F) | Bastiodon, Purugly, Froslass, Huntail, Sandslash, Gallade | Mega |
| Heatran 70 | Kenneth | Rotom, Lickilicky, Weavile, Xatu, Armaldo, Gastrodon | Tera |
| Heatran 70 | Lavinia (F) | Drifblim, Lumineon, Bronzong, Kecleon, Pinsir, Mamoswine | Z-Move (Groundium Z) |
| Cresselia 70 | Mortimer | Froslass, Carnivine, Empoleon, Porygon-Z, Primeape, Gardevoir | Mega |
| Cresselia 70 | Nerissa (F) | Electivire, Gastrodon, Ambipom, Tropius, Torkoal, Mismagius | Z-Move (Ghostium Z) |
| Cresselia 70 | Octavian | Rampardos, Glaceon, Roserade, Espeon, Stantler, Luxray | Tera |
| Regigigas 80 | Petra (F) | Togekiss, Garchomp, Spiritomb, Zangoose, Jolteon, Lucario | Mega |
| Regigigas 80 | Quentin | Drifblim, Rhyperior, Infernape, Gorebyss, Umbreon, Tangrowth | Dynamax |
| Regigigas 80 | Rosemary (F) | Abomasnow, Yanmega, Lickilicky, Slowking, Ninetales, Magnezone | Z-Move (Electrium Z) |
| Dialga 80 | Sabine (F) | Magmortar, Skuntank, Politoed, Zangoose, Probopass, Garchomp | Mega |
| Dialga 80 | Thaddeus | Dusknoir, Luxray, Sharpedo, Solrock, Kangaskhan, Torterra | Dynamax |
| Dialga 80 | Ursula (F) | Ambipom, Infernape, Hypno, Raichu, Tyranitar, Togekiss | Z-Move (Fairium Z) |
| Palkia 80 | Vincent | Yanmega, Lumineon, Flareon, Hitmonchan, Miltank, Abomasnow | Mega |
| Palkia 80 | Winifred (F) | Dusknoir, Cherrim, Weavile, Kecleon, Armaldo, Infernape | Tera |
| Palkia 80 | Xavier | Vespiquen, Cherrim, Hippowdon, Ninetales, Miltank, Empoleon | Z-Move (Steelium Z) |
| Giratina 80 | Yvette (F) | Hippowdon, Porygon-Z, Kingler, Dragonite, Aggron, Chimecho | Mega |
| Giratina 80 | Zachary | Glaceon, Machamp, Swampert, Gardevoir, Exploud, Honchkrow | Z-Move (Darkinium Z) |
| Giratina 80 | Adelaide (F) | Gallade, Kingdra, Pidgeot, Shiftry, Arbok, Hippowdon | Dynamax |
| Manaphy 80 | Benedict | Vespiquen, Clefable, Persian, Octillery, Lunatone, Froslass | Mega |
| Manaphy 80 | Clarissa (F) | Drapion, Scizor, Kingdra, Banette, Blaziken, Gliscor | Dynamax |
| Manaphy 80 | Desmond | Raichu, Solrock, Drapion, Bellossom, Machamp, Yanmega | Tera |
| Darkrai 80 | Evangeline (F) | Rhyperior, Staraptor, Roserade, Banette, Absol, Lucario (Mega Z) | Mega |
| Darkrai 80 | Florian | Ambipom, Drifblim, Floatzel, Venomoth, Blaziken, Weavile | Tera |
| Darkrai 80 | Gwendolyn (F) | Lickilicky, Rotom, Leafeon, Houndoom, Kingler, Bronzong | Z-Move (Psychium Z) |
| Shaymin 80 | Horatio | Magnezone, Drapion, Abomasnow, Exploud, Feraligatr, Garchomp (Mega Z) | Mega |
| Shaymin 80 | Isadora (F) | Gliscor, Mismagius, Girafarig, Typhlosion, Vaporeon, Drapion | Z-Move (Poisonium Z) |
| Shaymin 80 | Leopolda (F) | Rampardos, Skuntank, Carnivine, Gorebyss, Clefable, Porygon-Z | Dynamax |

- Dialga and Palkia need the three lake Pokémon, Giratina needs Dialga and Palkia, Darkrai needs Cresselia. The others only need the Champion.
- Phione comes along when Manaphy is caught, because in the real games it only hatches from Manaphy's egg.
- Arceus (Lv 80) needs the other 150 and a win against Cyrus on Mt. Coronet: Magnezone 93, Houndoom 94, Crobat 95, Gyarados 96, Honchkrow 97, Weavile 98 (Z-Move, Darkinium Z). Five are his Platinum team. Magnezone is ours, to make six.

**Special evolutions**
- By level: Budew, Bonsly and Happiny 15, Mime Jr. 18, Chingling 20, Mantyke and Togepi 25, Riolu and Buneary 28, Munchlax 30, Aipom 32, Lickitung, Tangela and Yanma 33, Piloswine 40, Chansey 42.
- By item, new (₽2,100 each, from 3 badges): Shiny Stone (Roserade, Togekiss), Dusk Stone (Mismagius, Honchkrow), Dawn Stone (Gallade from a male Kirlia, Froslass from a female Snorunt), Ice Stone (Glaceon), Protector (Rhyperior), Electirizer (Electivire), Magmarizer (Magmortar), Dubious Disc (Porygon-Z), Reaper Cloth (Dusknoir), Razor Claw (Weavile), Razor Fang (Gliscor).
- By item, already there: Thunder Stone (Magnezone, Probopass), Leaf Stone (Leafeon).
- By gender: Burmy at 20 becomes Wormadam (female) or Mothim (male). Only a female Combee evolves, at 21.
- Everything else at its official level.

**New mechanics**
- 11 new abilities: Flower Gift, Flare Boost, Klutz, Heatproof, Snow Warning, Motor Drive, Slow Start, Bad Dreams, Multitype, Water Compaction (Mega Heatran), Aura Guard (Mega Lucario Z).
- About 30 new moves, such as Judgment, Roar of Time, Spacial Rend, Shadow Force, Magma Storm, Aurora Veil, Sacred Sword and Rock Wrecker.
- Evolutions that depend on gender.

**Decided for Sinnoh**
1. **Platinum's teams**, not those of Diamond and Pearl, like Emerald's in Hoenn.
2. **Starter stones:** Lopunnite, Gardevoirite and Staraptite as above.
3. **The Underground:** you tap a wall with a hammer (more squares) or a pickaxe (fewer), and it collapses after a limited number of hits. You keep what is fully uncovered: treasure to sell (Heart Scales, Rare Bones), evolution stones, fossils and plates. A dig pays no cash: treasure sells for its full price. A dig is worth at most the party's average level × 300, stones included, and an average one a third to half of that (test it with a simulation), because it is quicker and safer than the bridge. Higher levels find more and better treasure: Heart Scales, then Rare Bones, then Star Pieces. Plates are rare or only for the Champion. A Skull or Armor Fossil becomes a Cranidos or Shieldon at the party's average level, at most Lv 20.
4. **Forms, as in the real games.** Burmy and Wormadam have three cloaks, Shellos and Gastrodon two colors, fixed when you meet them. Cherrim opens in the sun. Changed with an item outside battle: Rotom's five appliances (Rotom Catalog, from Old Chateau), Shaymin Sky (Gracidea, comes with Shaymin). Changed by what it holds: Giratina, Dialga and Palkia in their Origin Formes (each item comes with its Pokémon), and Arceus's 17 other types (plates from the Underground).
5. **Cyrus** guards Arceus.
6. **Hisui's forms and evolutions stay out** (such as Hisuian Sneasel). They belong to the question §22 already has for Galar.

#### Unova: progress

Branch `region-unova`. Tick a part in the same commit that finishes it.

- [x] 1. Start page
- [x] 2. Foundation (checked: old saves, and the four finished regions are the same as before)
- [x] 3. Species
- [x] 4. Moves and abilities
- [x] 5. Animations of the 29 new moves
- [x] 6. Sprites of the 156 Pokémon, Zen Mode and the Pirouette Forme
- [x] 7. Megas and other forms: the 8 Megas, Gigantamax Garbodor, Basculin, the seasons of Deerling and Sawsbuck, Therian Formes, Black and White Kyurem, Keldeo, Genesect, and females that look different (Unfezant, Frillish, Jellicent).
- [x] 8. Places: also the challenges that give the Mega Stones, the teams for rematches, and the World Tournament
- [x] 9. Stages
- [x] 10. Gyms and League
- [x] 11. After the Champion: the 13 legendaries, their 36 Ace Trainers, N and Ghetsis. The key items come as a legendary's `gift`, which may be a list: Landorus the Reveal Glass, Kyurem the DNA Splicers, Genesect the four Drives
- [x] 12. Balance: the levels of Drayden's other Pokémon are lower than on the start page, his ace's isn't (§19). The new bosses of the Battle Tower weren't measured
- [x] 13. Last check: three full journeys through the real screens (one with each starter, one of them in Chinese at phone size, one on a phone held sideways), from a save of the live version with four finished regions to the 13 legendaries with N and Ghetsis, all key items, eight tournaments each, Lv 90 rematches and travelling. Every Pokédex page, random double battles with all 649 Pokémon, and the screens at computer and phone sizes. Unova has a snapshot of its own (`unova-snapshot.json`)

**From part 7** (looked up in January 2027; stats are HP/Atk/Def/SpA/SpD/Spe):

| Mega form | Form id | Types | Stats | Ability | kg | Stone |
|---|---|---|---|---|---|---|
| Emboar | 10286 | as before | 110/148/75/110/110/75 | Mold Breaker | 180.3 | Emboarite |
| Excadrill | 10287 | as before | 110/165/100/65/65/103 | Piercing Drill | 60 | Excadrite |
| Audino | 10069 | Normal/Fairy | 103/60/126/80/126/50 | Healer | 32 | Audinite |
| Scolipede | 10288 | as before | 60/140/149/75/99/62 | Shell Armor | 230.5 | Scolipite |
| Scrafty | 10289 | as before | 65/130/135/55/135/68 | Intimidate | 31 | Scraftinite |
| Eelektross | 10290 | as before | 85/145/80/135/90/80 | Eelevate | 180 | Eelektrossite |
| Chandelure | 10291 | as before | 60/75/110/175/110/90 | Infiltrator | 69.6 | Chandelurite |
| Golurk | 10313 | as before | 89/159/105/70/105/55 | Unseen Fist | 330 | Golurkite |

- Other sprites: Basculin 10016, Therian Tornadus, Thundurus and Landorus 10019–10021, Black Kyurem 10022, White Kyurem 10023, Keldeo 10024, Gigantamax Garbodor 10207, `585-summer` and so on, `649-douse` and so on, `female/521`, `female/592`, `female/593`.
- Chinese: Piercing Drill 贯穿钻, Eelevate 鳗鳗高升, Unseen Fist 无形拳, Freeze Shock 冰冻伏特, Ice Burn 极寒冷焰.

#### Unova: the approved start page

The user approved this on 2027-01-02, with N before Kyurem and the eight suggestions under "Decided for Unova".

The teams are those of Black 2 and White 2 (first battles, Normal Mode), with levels fitted to Kanto's curve. 156 Pokémon: 494–649. None has an older relative. Starters: Snivy, Tepig, Oshawott.

**Places.** The lists are the wild Pokémon. Route trainers use their whole families. Evolved Pokémon are wild only in the last four places.

| Place | Badges | Levels | Wild Pokémon | Legendary |
|---|---|---|---|---|
| Route 20 | 0 | 2–5 | Patrat, Purrloin, Pidove, Sewaddle | |
| Dreamyard | 0 | 3–8 | Lillipup, Munna, Blitzle, Pansage, Pansear, Panpour | Victini |
| Wellspring Cave | 1 | 8–13 | Roggenrola, Woobat, Drilbur, Basculin | |
| Pinwheel Forest | 1 | 10–16 | Timburr, Tympole, Venipede, Cottonee, Petilil, Throh, Sawk | Virizion |
| Desert Resort | 2 | 15–21 | Sandile, Darumaka, Dwebble, Scraggy, Maractus, Sigilyph, Tepig | |
| Relic Castle | 2 | 18–25 | Yamask, Sandile, Tirtouga, Archen, Larvesta | |
| Route 5 | 3 | 20–28 | Minccino, Trubbish, Gothita, Solosis, Emolga, Foongus, Audino | Tornadus |
| Lostlorn Forest | 3 | 20–28 | Deerling, Cottonee, Petilil, Venipede, Audino, Zorua, Snivy | Meloetta |
| Driftveil Outskirts | 4 | 24–32 | Ducklett, Vanillite, Frillish, Basculin, Minccino, Alomomola, Oshawott | |
| Chargestone Cave | 5 | 25–35 | Joltik, Ferroseed, Klink, Tynamo, Roggenrola, Drilbur | Cobalion |
| Celestial Tower | 5 | 25–35 | Litwick, Elgyem, Gothita, Solosis | |
| Moor of Icirrus | 6 | 30–40 | Stunfisk, Tympole, Karrablast, Shelmet | Keldeo |
| Twist Mountain | 6 | 30–40 | Cubchoo, Cryogonal, Heatmor, Durant, Woobat, Timburr | |
| Dragonspiral Tower | 7 | 32–42 | Golett, Mienfoo, Druddigon, Axew, Vanillite, Deerling | Reshiram, Zekrom |
| Route 11 | 8 | 44–54 | Pawniard, Rufflet, Vullaby, Bouffalant, Zebstrika, Amoonguss, Liepard | Thundurus |
| Victory Road | 8 | 44–54 | Boldore, Gurdurr, Excadrill, Mienfoo, Druddigon, Heatmor, Durant, Deino | Terrakion |
| Giant Chasm | 8 | 44–54 | Vanillite, Vanillish, Cubchoo, Beartic, Cryogonal, Audino, Swanna | Kyurem, Genesect |
| Nature Preserve | Champion | 50–65 | every Unova species with a base total of 420 or more | Landorus |

- **Very Rare (1%):** the three starters, Deino and Larvesta.
- **Rare:** Throh, Sawk, Sigilyph, Tirtouga, Archen, Zorua, Emolga, Alomomola, Axew, Druddigon, Cryogonal, Heatmor, Durant, Bouffalant.
- **Double battles:** `doubles: { wild: 10, trainers: 20 }`. Black 2 and White 2 have no double gym in Normal Mode.

**Gyms**

| # | Leader | Team | Gives | Gimmick |
|---|---|---|---|---|
| 1 | Cheren, Aspertia City (Normal) | Patrat 11, Lillipup 13 | Work Up | |
| 2 | Roxie, Virbank City (Poison) | Koffing 18, Whirlipede 20 | Venoshock, Mega Bracelet, starter's stone | |
| 3 | Burgh, Castelia City (Bug) | Swadloon 22, Dwebble 22, Leavanny 24 | Struggle Bug | |
| 4 | Elesa, Nimbasa City (Electric) | Emolga 27, Flaaffy 27, Zebstrika 29 | Volt Switch, Z-Ring, Poisonium Z, Buginium Z, Electrium Z | |
| 5 | Clay, Driftveil City (Ground) | Krokorok 36, Sandslash 36, Excadrill 38 | Bulldoze, Groundium Z | Mega Excadrill |
| 6 | Skyla, Mistralton City (Flying) | Swoobat 38, Skarmory 38, Swanna 40 | Acrobatics, Dynamax Band, Flyinium Z | Z-Move (Swanna) |
| 7 | Drayden, Opelucid City (Dragon) | Druddigon 41, Flygon 41, Haxorus 47 | Dragon Tail, Dragonium Z | Z-Move (Haxorus) |
| 8 | Marlon, Humilau City (Water) | Carracosta 48, Wailord 48, Jellicent 50 | Scald, Tera Orb | Dynamax (Jellicent) |

**League**

| Battle | Team | Gives | Gimmick |
|---|---|---|---|
| Shauntal (Ghost) | Cofagrigus 50, Drifblim 50, Golurk 51, Chandelure 53 | Ghostium Z | Mega Chandelure |
| Grimsley (Dark) | Liepard 51, Krookodile 52, Scrafty 53, Bisharp 55 | Darkinium Z | Mega Scrafty (not his ace, like Aaron's) |
| Caitlin (Psychic) | Musharna 52, Reuniclus 53, Sigilyph 53, Gothitelle 57 | Psychium Z | Dynamax (Gothitelle) |
| Marshal (Fighting) | Throh 53, Sawk 53, Mienshao 54, Conkeldurr 58 | Fightinium Z | Z-Move (Conkeldurr) |
| Champion Iris | Hydreigon 55, Druddigon 54, Archeops 55, Aggron 55, Lapras 56, Haxorus 63 | Master Ball | Tera Dragon (Haxorus) |

**Mega Stones and Z-Crystals.** All 8 official new Mega forms: Emboar, Excadrill, Audino, Scolipede, Scrafty, Eelektross, Chandelure, Golurk. One Gigantamax form: Garbodor (G-Max Malodor); the Mart sells Max Soup. No exclusive Z-Crystals.
- Only Tepig's line has a Mega. Roxie gives Excadrite (with Snivy), Emboarite (Tepig) or Scolipite (Oshawott). The Mart sells the other two from 8 badges.
- Normalium Z is in the Mart.

| Reward | Place | Trainer | Team |
|---|---|---|---|
| Audinite | Route 5 | Beauty Celine | Minccino 27, Liepard 28, Audino 30 |
| Scraftinite | Twist Mountain | Black Belt Gunther | Gurdurr 37, Sawk 38, Scrafty 40 |
| Chandelurite | Celestial Tower | Channeler Ottilie | Cofagrigus 39, Gothorita 40, Chandelure 42 |
| Golurkite | Dragonspiral Tower | Hiker Barnaby | Mienfoo 40, Druddigon 41, Golurk 43 |
| Eelektrossite | Victory Road | Hugh | Unfezant 50, Bouffalant 51, Eelektross 54 |
| Grassium Z | Pinwheel Forest | Cilan | Maractus 31, Whimsicott 32, Simisage 34 |
| Firium Z | Desert Resort | Chili | Darumaka 31, Heatmor 32, Simisear 34 |
| Waterium Z | Wellspring Cave | Cress | Basculin 31, Palpitoad 32, Simipour 34 |
| Fairium Z | Lostlorn Forest | Bianca | Stoutland 32, Musharna 33, Whimsicott 34 |
| Steelium Z | Chargestone Cave | Colress | Ferroseed 36, Galvantula 37, Klang 39 |
| Icium Z | Twist Mountain | Brycen | Vanillish 37, Cryogonal 37, Beartic 39 |
| Rockium Z | Dragonspiral Tower | N | Archeops 41, Zoroark 42, Carracosta 43 |

Brycen's team is his official one from Black and White. The other teams are ours. N's three are from his last battle there, and Hugh's three are Pokémon he really has.

**Legendaries.** Aces at Lv 88–90 (two each of 88, 89 and 90, in this order); the last Pokémon uses the gimmick.

| Legendary | Ace | Team | Gimmick |
|---|---|---|---|
| Cobalion 70 | Alaric | Klinklang, Amoonguss, Drifblim, Vanilluxe, Wailord, Emboar | Mega |
| Cobalion 70 | Bettina (F) | Ferrothorn, Crustle, Swampert, Electrode, Garbodor, Braviary | Z-Move (Flyinium Z) |
| Cobalion 70 | Caspian | Accelgor, Clefable, Lumineon, Sigilyph, Eelektross, Hydreigon | Tera |
| Terrakion 70 | Daphne (F) | Snorlax, Zebstrika, Weezing, Hitmonchan, Archeops, Seismitoad | Z-Move (Waterium Z) |
| Terrakion 70 | Edmund | Feraligatr, Mr. Mime, Amoonguss, Klinklang, Vanilluxe, Krookodile | Dynamax |
| Terrakion 70 | Felicity (F) | Solrock, Jellicent, Mandibuzz, Victreebel, Throh, Excadrill | Mega |
| Virizion 70 | Godfrey | Simisear, Seismitoad, Machamp, Kangaskhan, Reuniclus, Galvantula | Tera |
| Virizion 70 | Hazel (F) | Basculin, Venusaur, Darmanitan, Hydreigon, Hitmonlee, Audino | Mega |
| Virizion 70 | Ignatius | Mismagius, Donphan, Beheeyem, Mandibuzz, Sawk, Gigalith | Z-Move (Rockium Z) |
| Tornadus 70 | Josephine (F) | Gigalith, Ferrothorn, Tauros, Slowbro, Houndoom, Scolipede | Mega |
| Tornadus 70 | Kendrick | Samurott, Stoutland, Blaziken, Vileplume, Mamoswine, Bisharp | Z-Move (Darkinium Z) |
| Tornadus 70 | Leonora (F) | Cinccino, Heatmor, Golduck, Musharna, Jolteon, Serperior | Dynamax |
| Thundurus 70 | Montague | Dusknoir, Alomomola, Electivire, Druddigon, Rampardos, Volcarona | Z-Move (Buginium Z) |
| Thundurus 70 | Nicolette (F) | Gothitelle, Dewgong, Ursaring, Gigalith, Eelektross, Ferrothorn | Tera |
| Thundurus 70 | Orlando | Serperior, Cofagrigus, Chimecho, Bastiodon, Zangoose, Scrafty | Mega |
| Victini 80 | Priscilla (F) | Mienshao, Galvantula, Tropius, Spiritomb, Espeon, Samurott | Dynamax |
| Victini 80 | Quincy | Roserade, Absol, Heatmor, Cryogonal, Togekiss, Eelektross | Mega |
| Victini 80 | Ramona (F) | Ambipom, Yanmega, Carracosta, Bisharp, Golurk, Reuniclus | Z-Move (Psychium Z) |
| Reshiram 80 | Sebastian | Zebstrika, Escavalier, Throh, Girafarig, Blastoise, Chandelure | Mega |
| Reshiram 80 | Theodora (F) | Gengar, Simisage, Gyarados, Bronzong, Crustle, Conkeldurr | Z-Move (Fightinium Z) |
| Reshiram 80 | Ulric | Carracosta, Whimsicott, Cinccino, Nidoking, Glaceon, Gothitelle | Tera |
| Zekrom 80 | Verity (F) | Sawsbuck, Haxorus, Whiscash, Skuntank, Durant, Vanilluxe | Z-Move (Icium Z) |
| Zekrom 80 | Winston | Torkoal, Druddigon, Pinsir, Bisharp, Mienshao, Garbodor | Dynamax |
| Zekrom 80 | Xenia (F) | Archeops, Beartic, Simipour, Sceptile, Stantler, Golurk | Mega |
| Landorus 80 | Yorick | Gliscor, Shiftry, Miltank, Cryogonal, Darmanitan, Mienshao | Tera |
| Landorus 80 | Zelda (F) | Bouffalant, Ninetales, Umbreon, Swanna, Serperior, Metagross | Mega |
| Landorus 80 | Ambrose | Stoutland, Seismitoad, Rapidash, Meganium, Scrafty, Haxorus | Z-Move (Dragonium Z) |
| Kyurem 80 | Blanche (F) | Walrein, Sawk, Exploud, Simisear, Exeggutor, Ampharos | Mega |
| Kyurem 80 | Cornelius | Froslass, Shuckle, Braviary, Alomomola, Gothitelle, Zebstrika | Z-Move (Electrium Z) |
| Kyurem 80 | Drusilla (F) | Golurk, Escavalier, Pidgeot, Musharna, Omastar, Darmanitan | Dynamax |
| Kyurem 80 | **N** | Sigilyph 90, Vanilluxe 90, Klinklang 91, Archeops 91, Carracosta 92, Zoroark 93 | Z-Move (Darkinium Z) |
| Keldeo 80 | Eustace | Hypno, Empoleon, Flygon, Beartic, Scolipede, Lilligant | Z-Move (Grassium Z) |
| Keldeo 80 | Francesca (F) | Weavile, Gallade, Durant, Haxorus, Muk, Archeops | Tera |
| Keldeo 80 | Gilbert | Cradily, Jynx, Toxicroak, Samurott, Accelgor, Salamence | Mega |
| Meloetta 80 | Honoria (F) | Swanna, Beheeyem, Flareon, Abomasnow, Conkeldurr, Bouffalant | Dynamax |
| Meloetta 80 | Jasper | Simisage, Floatzel, Primeape, Magnezone, Chandelure, Tyranitar | Mega |
| Meloetta 80 | Katarina (F) | Grumpig, Garchomp, Emboar, Maractus, Simipour, Escavalier | Z-Move (Steelium Z) |

- Landorus needs Tornadus and Thundurus, Kyurem needs Reshiram and Zekrom, Keldeo needs Cobalion, Terrakion and Virizion. The others only need the Champion.
- **N** is the fourth and last battle before Kyurem, after the three Ace Trainers (the user asked for him). The team is healed before him too, and after a failed catch only he has to be beaten again. Five of his six are from his last battle in Black and White; Sigilyph, from his earlier team there, takes the place of his Reshiram or Zekrom, because no trainer uses a legendary. He is a little stronger than the Aces and weaker than Ghetsis.
- Genesect (Lv 80) needs the other 155 and a win against Ghetsis in Giant Chasm: Cofagrigus 93, Seismitoad 94, Eelektross 95, Drapion 96, Toxicroak 97, Hydreigon 98 (Tera Dark). This is his whole team from Black 2 and White 2, which he also uses in Giant Chasm there.

**Special evolutions**
- By level: Leavanny 24, Swoobat 25, Escavalier and Accelgor 36, Gigalith and Conkeldurr 40.
- By item, all already there: Leaf Stone (Simisage), Fire Stone (Simisear), Water Stone (Simipour), Moon Stone (Musharna), Sun Stone (Whimsicott, Lilligant), Shiny Stone (Cinccino), Thunder Stone (Eelektross), Dusk Stone (Chandelure).
- Everything else at its official level. Some are late: Mienshao 50, Bisharp 52, Braviary and Mandibuzz 54, Volcarona 59, Hydreigon 64.

**New mechanics**
- 12 new abilities: Victory Star, Zen Mode, Mummy, Defeatist, Illusion, Iron Barbs, Slush Rush, Turboblaze, Teravolt, and for the Megas Piercing Drill (Excadrill), Eelevate (Eelektross) and Unseen Fist (Golurk).
- About 30 new moves, such as V-create, Blue Flare, Bolt Strike, Fusion Flare, Fusion Bolt, Glaciate, Secret Sword, Relic Song, Techno Blast, Night Daze and Gear Grind.

**Decided for Unova**
1. **Black 2 and White 2's teams**, with Iris as the Champion, like Emerald's in Hoenn and Platinum's in Sinnoh. In Black and White the last battles are N and Ghetsis.
2. **Starter stones** as above.
3. **The Pokémon World Tournament:** you pick a tournament, one for the gym leaders of each region you have finished (Unova's too once you're its Champion). Eight take part, so it is three rounds, each against a real leader with three Pokémon. You enter three, everyone at the party's average level, without the Bag, gimmicks or healing in between. Winning pays level × 300 and 10 Wings of one kind you choose (+1 EV each, so together as much as one vitamin). Losing the final pays level × 100, losing earlier nothing.
4. **Forms, as in the real games.** Fixed when you meet them: Basculin's red and blue stripes, Deerling's and Sawsbuck's four seasons. Changed in battle: Darmanitan's Zen Mode, Meloetta with Relic Song. Changed by a key item that comes with the Pokémon: Tornadus, Thundurus and Landorus (Reveal Glass, with Landorus), Kyurem Black and White (DNA Splicers, with Kyurem; Zekrom or Reshiram is joined to it until you separate them). Keldeo's Resolute Form while it knows Secret Sword. Genesect's Techno Blast takes the type of the Drive it holds.
5. **Females that look different:** Unfezant, Frillish and Jellicent get their own female sprites. Until now the game shows one look for both.
6. **Triple and Rotation Battles stay out.** They were new in Unova, but would need a battle screen and an AI of their own. Double battles stay as in Hoenn and Sinnoh.
7. **Ghetsis** guards Genesect, not Colress, whose team has five Steel types.
8. **Tirtouga and Archen** are wild in Relic Castle, as Hoenn's fossils are in its desert, because Unova's signature place has no digging.
