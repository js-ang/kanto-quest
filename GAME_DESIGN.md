# Kanto Quest: Game Design Reference

This file describes the whole game: the flow, every system, and the exact rules and numbers the code uses. Read it before adding a new region so the new content matches Kanto's rules and balance. Update it whenever a rule or number changes.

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

---

## 1. Game flow

1. **Title screen.** Continue (if a save exists) or New Game. New Game asks before erasing an existing save.
2. **Starter.** Bulbasaur, Charmander or Squirtle at Lv 5. The starter has strong IVs (20–31) and never gets its hidden ability. Professor Oak also gives **5 Poké Balls, 3 Potions and ₽3,000**.
3. **The hub.** Everything else happens from the hub, which has these tabs:
   - **Explore**: pick an unlocked location, then walk through the grass (a wild battle or a found item), fight the route trainers, or take on the special challenges.
   - **Gyms**: the next gym is the only one you can challenge. Gym *n* (0-based) needs *n* badges.
   - **Party**: up to 6 Pokémon. The first healthy one leads. From here you can reorder, use the Move Reminder (free), take held items, or send a Pokémon to the PC.
   - **Bag**, **PC** (unlimited storage), **Pokédex** (seen/caught), **Poké Mart**.
   - **Explore** also lists the **Training Grounds** first (§5).
   - The top bar has **Fast XP** (an on/off switch, §3), **Pokémon Center** (a free full heal at any time) and **Save**. It also shows the current **level cap**.
4. **Progress.** Each badge unlocks new locations, Mart items and Pickup items. Gym rewards hand out the gimmick key items.
5. **The Pokémon League** opens at 8 badges: the Elite Four plus the Champion, 5 battles in a row. Your team is fully healed between battles, and one loss sends you back to the start. After a win you can "Defend your title" again.
6. **After the Champion.** The first win gives a **Master Ball** and opens **Cerulean Cave** (champion-only), home of Mewtwo and Mew.
7. **Losing any battle.** You lose half your money (rounded down) and the whole party is healed. There is no other penalty.

---

## 2. Pokémon data

- `js/data/pokemon.js`. The rows have the form `[name, 'Type1/Type2', HP, Atk, Def, SpA, SpD, Spe, evolution]`. Ids 1–151 hold the real base stats.
- **Evolution strings:** `"targetId@level"` or `"targetId@Item Name"`, with several separated by commas (Eevee).
- **Trade evolutions are level evolutions:** Kadabra at 36, Machoke, Graveler and Haunter at 40, and Slowpoke→Slowbro at 37.
- **Legendaries:** 144, 145, 146, 150 and 151. Each has catch rate 3 and appears once.
- **`RARE_IDS`** marks hard-to-find species: the starter lines, Farfetch'd, the Hitmons, Lickitung, Chansey, Kangaskhan, Mr. Mime, Scyther, Jynx, Electabuzz, Magmar, Pinsir, Tauros, Lapras, Ditto, the Eeveelutions, Porygon, the fossils, Snorlax and the Dratini line.
  - A rare species gets **×0.3 encounter weight** and **×0.6 catch rate** (minimum 10).
- **Catch rate (non-legendary):** with `t = clamp(1 − (BST − 195)/500, 0, 1)`, the catch rate is `max(10, round(255·t²))`.
- **Rarity label** (shown in the Pokédex), based on the score `BST + 120 if rare`:
  - under 330: Common
  - under 430: Uncommon
  - under 520: Rare
  - 520 or more: Very Rare
  - Legendaries are always labelled Legendary.
- **Abilities and gender:** `SPECIES_ABILITIES[id] = [[regular1, regular2?], hidden|null, femaleEighths]`. The last value is the female share in eighths, or −1 for genderless (see §13).
- **Sprites:** the animated Black/White sprites from PokeAPI (`versions/generation-v/black-white/animated/`, `spriteUrl`) are used everywhere: title screen, menus and battles (§17).

---

## 3. Stats, experience and evolution

- **IVs:** 0–31 for each stat. Pokémon made with `strong` get 20–31. There are no EVs and no natures.
- **Stats:** `floor((2·Base + IV)·L/100) + 5`. HP uses `floor((2·Base + IV)·L/100) + L + 10`.
  - A Mega form uses the Mega base stats.
  - Dynamax doubles max HP.
- **Experience curve:** medium-fast, `XP(L) = L³` (Lv 1 = 0). The level cap is 100.
- **XP yield:** `max(1, floor((BST/3)·level/7 · (1.5 if trainer)))`.
  - Every party Pokémon that is alive and below Lv 100 gets XP.
  - Pokémon that fought (the lead or anything switched in) get the full amount. The rest get half, or the full amount while the **Exp. Share** is on. In effect the whole party shares the XP.
- **XP boosts** (all optional, and they multiply):
  - **Fast XP** (top bar switch, `S.fastXp`, off by default): ×2 (`FAST_XP`).
  - **Training Grounds** wins: ×2 (`TRAINING_XP`). **Lucky Chansey** (a swarm, §5): ×3 (`SWARM_XP`).
  - **Lucky Egg** (held): ×1.5 for its holder, applied after the share.
  - **Exp. Share** (key item, on/off from the Bag, `S.expShare`): benched Pokémon get full XP instead of half.
  - **XP Candies** (from the Bag): a set amount of XP (§8). No multipliers apply. A candy doesn't revive a fainted Pokémon. Level-up moves and evolution follow, as after a battle.
- **Level cap** (`levelCap`, always on): a Pokémon can't level more than 2 past the next gym leader's ace (`CAP_ROOM = 2`): Lv 15 before Brock, 22 before Misty … 52 before Giovanni. With 8 badges the cap is the Champion's ace + 2 (Lv 65). After becoming Champion there's no cap.
  - The room of 2 was picked from the balance sim: with no room, 6 of 36 runs got stuck somewhere; with +1, 2; with +2, none (§19).
  - At the cap a Pokémon gets no XP; the extra is lost (`gainXp(mon, amount, cap)` stops at `XP(cap)`). In battle it says once that it's at the cap.
  - XP Candies can't be used on a Pokémon at the cap.
  - Pokémon caught above the cap keep their level; they just don't gain XP.
- **Level-up:**
  - The Pokémon gains the HP difference.
  - A move learned at the new level is added automatically if there's room. If not, the game asks after the battle.
- **Evolution:**
  - **Level evolutions** are checked after a battle, only for Pokémon whose level changed. The player can stop an evolution.
  - **Stone evolutions** happen from the Bag. The stone is used up only if the Pokémon actually evolves.
  - After evolving, the Pokémon offers to learn the strongest damaging move from its new learnset that it doesn't know (up to its level).
  - HP lost is kept.
  - It keeps its **ability slot** (0/1/H).
- **Default moves:** the last 4 moves learned up to its level.

---

## 4. Moves and learnsets

- `js/data/moves.js` defines 164 moves with `M(id, name, type, cat, pow, acc, pp, extra)`.
- **Categories:** `P` physical, `S` special, `X` status. Accuracy 0 means it never misses.
- **Extra fields:**

  | Field | Meaning |
  |---|---|
  | `prio` | Priority bracket |
  | `status: {s, chance}` | Status condition and its chance |
  | `stat: {who, ch, chance}` | Stat changes and who gets them |
  | `recoil` / `drain` | Fraction of damage dealt |
  | `crit` | High crit ratio |
  | `flinch` | Flinch chance, in % |
  | `fixed: 'level'` | Damage equals the user's level |
  | `special` | `transform`, `splash`, `haze` or `lastresort` |
  | `confuse` | Confusion chance, in % |
  | `hits` | 2 = always 2 hits; 5 = 2–5 hits |
  | `zpow` / `maxpow` | Overrides the Z-Move or Max Move power table |

- **Move flags** (`MOVE_FLAGS`, taken from official data): `contact`, `punch`, `sound`, `pulse` and `powder`. Abilities read these. **Every new move must be added to the right flag lists.**
- **Generated learnsets** (`learnsetOf`). Unless a species has an override:
  - **Lv 1:** Tackle, plus Tail Whip (if Def ≥ Atk) or Growl.
  - **Physical or special:** a Pokémon is physical if Atk ≥ SpA. If Atk and SpA are within 10 of each other, it's **mixed**: at tiers 2–3 it also learns the other category's move, 2 levels later.
  - **First type:** the four `TYPE_MOVES` tiers at Lv **7, 18, 30 and 44**, plus the type's status move at Lv 11.
  - **Second type:** the same tiers at +4 levels (11, 22, 34, 48), plus its status move at Lv 24.
  - **Single-type Normal:** Dark tiers 0 and 2 at Lv 14 and 34.
  - **Other single types:** Normal tiers 1 and 2 at Lv 22 and 36.
  - **Extras:**
    - `EXTRA_MOVES` for special cases: Metal Claw for the Charmander line, Psystrike, Volt Tackle, Giga Impact and Last Resort.
    - `REAL_EXTRA_MOVES` for confusion and multi-hit moves at their real levels.
  - Duplicates are dropped, keeping the earliest level.
- **`LEARNSET_OVERRIDES`:** Caterpie, Metapod, Weedle, Kakuna, Magikarp (Splash, then Tackle at 15) and Ditto (Transform only).
- **Struggle** is used only when no move has PP or every move is disabled. It is typeless and its recoil goes through Rock Head and Magic Guard.

---

## 5. The world: locations and encounters

### Locations (`LOCATIONS` in `world.js`)

| Location | Badges | Levels | Pool | BST cap | Legendary |
|---|---|---|---|---|---|
| Route 1 | 0 | 2–5 | fixed: Pidgey, Rattata, Spearow, Meowth, Jigglypuff, Eevee | 330 | |
| Viridian Forest | 0 | 3–8 | Bug, Grass, Electric | 330 | |
| Mt. Moon | 1 | 8–13 | Rock, Ground, Poison, plus Clefairy and Paras | 400 | |
| Nugget Bridge | 1 | 10–16 | Water, Grass, Bug, Psychic | 380 | |
| Rock Tunnel | 2 | 15–21 | Rock, Ground, Fighting, Poison | 420 | |
| Vermilion Harbor | 2 | 18–25 | Water | 460 | |
| Celadon Outskirts | 3 | 20–28 | Normal, Fire, Psychic, Grass | 450 | |
| Pokémon Tower | 4 | 24–32 | Ghost, Psychic, plus Cubone and Marowak | 520 | |
| Safari Zone | 5 | 25–35 | Normal, Bug, Grass, Ground, Dragon, Water | 520 | |
| Power Plant | 6 | 30–40 | Electric, Steel | 500 | Zapdos Lv 50 |
| Seafoam Islands | 6 | 30–40 | Water, Ice | 535 | Articuno Lv 50 |
| Cinnabar Mansion | 7 | 32–42 | Fire, Poison, Normal (min BST 300), plus the fossils | 540 | |
| Victory Road | 8 | 44–54 | Rock, Ground, Fighting, Poison, Dragon (min BST 380) | 600 | Moltres Lv 50 |
| Cerulean Cave | Champion | 50–65 | every type (min BST 420) | 999 | Mewtwo Lv 70, Mew Lv 60 |

- **Pool:** either `species` (a fixed list) or every non-legendary that has one of `types`, with `minBst ≤ BST ≤ cap`. `extra` adds species on top.
- **Battle backdrop for each location** (`BATTLE_BG`):
  - grass: Route 1, Nugget Bridge, Celadon, Safari
  - forest: Viridian Forest
  - cave: Mt. Moon, Rock Tunnel, Victory Road, Cerulean Cave
  - water: Vermilion, Seafoam
  - night: Pokémon Tower, Power Plant, Cinnabar
  - Gyms use `gym` and the League uses `league`.

### Training Grounds (`trainingTeam`, `ACT.training`)

- Listed first in Explore and always open. One trainer, **Cool Trainer Coach Rowan**, who can be battled any number of times.
- **Team:** new every battle. Species come from every area you've unlocked (by encounter weight), at your party's average level (rounded, at least 2), using only species that can be at that level. Team size is `min(6, 1 + floor((badges + 1)/3))`, like route trainers.
- Normal IVs, rolled abilities, and a route trainer's healing item (§15).
- **Wins give ×2 XP and no prize money.**

### Walking through the grass (`ACT.explore`)

1. **Item find:** 10% by default; 20% if the lead has Stench; 5% if it has Illuminate or Arena Trap.
   - 25% of finds are money: `100 × (1–3) × (badges + 1)`.
   - Otherwise an item, picked from:
     - Potion and Poké Ball
     - Super Potion (1+ badges)
     - Great Ball and Revive (2+ badges)
     - Ultra Ball and Hyper Potion (4+ badges)
2. **Wild Pokémon** (`rollEncounter`), otherwise:
   - **Lucky swarm:** after the legendary rolls, a 3% chance (`SWARM_PCT`) of a **Chansey** at the area's levels, in every area. It's worth ×3 XP and the battle opens with "A lucky wild Chansey appeared!". It can be caught like any Chansey.
   - **Legendary:** each uncaught legendary rolls first. Its chance is `max(0.1%, 50 × (the rarest regular Pokémon's share of the pool))`, so it is always the rarest encounter there. Legendaries have strong IVs. Once caught, a legendary never appears again.
   - **Weight:** `(300/BST)⁴`, times 0.3 if the species is rare.
   - **Level:** random within the location's range, then raised to at least the level the species evolves at (`fitLevel`).
     - For a species that evolves by stone, the floor is the pre-evolution's own level evolution, or 20 if there isn't one.
     - Capped at 100.
   - **Lead-ability effects:**
     - Static, Magnet Pull and Flash Fire: a 50% chance the pool is limited to Electric, Steel or Fire types.
     - Hustle, Pressure and Vital Spirit: a 50% chance the level is the location's maximum.
     - Intimidate and Keen Eye: a non-legendary wild Pokémon at least 5 levels below the lead runs off 50% of the time, so no battle happens.
3. Wild Pokémon roll their ability (2% hidden) and gender (§13).

---

## 6. Trainers, gyms, the League and challenges

### Route trainers (`locationTrainers`)

- **Fixed:** each location's trainers come from a seeded RNG (`'trainers-' + loc.id`), so they're the same on every visit. Each trainer class in `loc.trainers` is one trainer.
- **Team size:** `min(6, 1 + floor((loc.badges + 1)/3) + (i % 2))`, where i is the trainer's index.
- **Species:** drawn from the location pool by encounter weight.
- **Levels:** Pokémon k gets `locMax − 1 + (0–2) + k`, run through `fitLevel` and capped at 100.
- **IVs and abilities:** normal IVs, and abilities roll like wild Pokémon (2% hidden).
- **Reward:** `maxLevel × 30`, halved for a rematch. Trainers can be rematched any number of times.
- **Names:** from `TRAINER_NAMES`. Sprites are the Gen 3 Showdown trainer sprites (`TRAINER_SPRITES`).

### Gyms (`GYMS`): one at a time, in order

| # | Leader | Type | Team | Rewards | Boss gimmick |
|---|---|---|---|---|---|
| 1 | Brock | Rock | Geodude 11, Onix 13 | | |
| 2 | Misty | Water | Staryu 18, Starmie 20 | **Mega Bracelet** and the starter's own Mega Stone(s) | |
| 3 | Lt. Surge | Electric | Voltorb 21, Pikachu 18, Raichu 24 | | |
| 4 | Erika | Grass | Victreebel 29, Tangela 24, Vileplume 29 | **Z-Ring**, Rockium Z, Waterium Z, Electrium Z, Grassium Z | |
| 5 | Koga | Poison | Koffing 33, Muk 35, Koffing 33, Weezing 38 | Poisonium Z | Z-Move (Weezing) |
| 6 | Sabrina | Psychic | Kadabra 36, Mr. Mime 36, Venomoth 37, Alakazam 40 | **Dynamax Band**, Psychium Z | Mega Alakazam |
| 7 | Blaine | Fire | Growlithe 42, Ponyta 40, Rapidash 42, Arcanine 47 | Firium Z | Z-Move (Arcanine) |
| 8 | Giovanni | Ground | Rhyhorn 45, Dugtrio 42, Nidoqueen 44, Nidoking 45, Rhydon 50 | **Tera Orb**, Groundium Z | Dynamax (Rhydon) |

- **Reward money:** `maxLevel × 100`.
- **IVs:** gyms 5–8 (index ≥ 4) have strong IVs; gyms 1–4 have normal IVs.
- **Abilities:** fixed for bosses, from `BOSS_ABILITY` (§13).
- **Unique items:** reward items you already own are skipped.
- **Healing item:** every trainer, gym leader and League member carries one healing item (§15).
- The badge popup lists the locations the new badge unlocks.

### The Pokémon League (`ELITE_FOUR` and `championTeam`)

| Battle | Team | Rewards | Gimmick |
|---|---|---|---|
| Lorelei (Ice) | Dewgong 52, Cloyster 51, Slowbro 52, Jynx 54, Lapras 54 | Icium Z | Mega Slowbro |
| Bruno (Fighting) | Onix 51, Hitmonchan 53, Hitmonlee 53, Onix 54, Machamp 56 | Fightinium Z | Z-Move (Machamp) |
| Agatha (Ghost) | Gengar 54, Golbat 54, Haunter 53, Arbok 56, Gengar 58 | Ghostium Z | Mega Gengar (the last Gengar) |
| Lance (Dragon) | Gyarados 56, Dragonair 54, Dragonair 54, Aerodactyl 58, Dragonite 60 | Dragonium Z | Mega Gyarados (the lead) |
| Champion Blue | Pidgeot 59, Alakazam 57, Rhydon 59, support 59, Snorlax 60, counter-starter 63 | | Tera (the starter) |

- **Champion picks:** the counter-starter beats yours: Charizard if you chose Bulbasaur, Blastoise for Charmander, Venusaur for Squirtle. The support Pokémon is Gyarados, Exeggutor or Arcanine, in the same order.
- **IVs:** League teams have normal IVs; their abilities are fixed from `BOSS_ABILITY`.
- **Levels** were lowered by 2 when trainers got smarter (§15), to keep the League's attempts about the same.
- **Reward money:** `maxLevel × 120` for the Elite Four and `× 200` for the Champion.
- **Between battles:** the team is fully healed, and a loss ends the run.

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

---

## 7. Catching

- **Where:** wild battles only. Throwing a ball uses your turn; the wild Pokémon still moves if it isn't caught.
- **Formula:** `a = ((3·maxHP − 2·HP) · catchRate · ballMult · statusBonus) / (3·maxHP)`. The ball catches if `random·255 < max(1, a)`.
  - **Ball multipliers:** Poké Ball ×1, Great Ball ×1.5, Ultra Ball ×2. The Master Ball (255) always catches.
  - **Status bonus:** ×2 for sleep or freeze, ×1.5 for any other status.
- **Afterwards:** a caught Pokémon joins the party, or goes to the PC if the party is full. The catch marks it as seen and caught.

---

## 8. Items, the Poké Mart and money

The Poké Mart sells every item below with a price. An item with a badge count stays locked until you have that many badges. The Mart can sell 1, 5 or 10 of an item at a time; unique items sell one at a time.

| Item | Price | Badges | Effect |
|---|---|---|---|
| Poké Ball / Great Ball / Ultra Ball | 200 / 600 / 1,200 | 0 / 2 / 4 | Catching ×1 / ×1.5 / ×2 |
| Potion / Super Potion / Hyper Potion | 300 / 700 / 1,200 | 0 / 1 / 3 | Heal 20 / 60 / 200 HP |
| Full Heal | 600 | 0 | Cures status (not confusion) |
| Revive | 1,500 | 2 | Revives to half HP |
| Exp. Share | 3,000 | 0 | Key item, bought once. Turned on when bought; switch it on/off from the Bag. Benched Pokémon get full XP |
| Lucky Egg | 20,000 | 2 | Held: ×1.5 XP for the holder. Any number can be bought |
| Small / Medium / Large XP Candy | 500 / 1,500 / 4,000 | 0 / 3 / 6 | 800 / 3,000 / 10,000 XP |
| Fire, Water, Thunder, Leaf and Moon Stones | 2,100 each | 3 | Evolution |
| Normalium Z | 10,000 | 4 | Z-Crystal |
| Tera Shard | 5,000 | 8 | Changes the Tera type to any type |
| Venusaurite, Charizardite X/Y, Blastoisinite | 30,000 each | 8 | Only the stones for the two starters you didn't pick |
| Ability Capsule | 20,000 | 5 | Swaps regular slot 0 ↔ 1 (not for hidden abilities, and only if the species has 2 regular abilities) |
| Ability Patch | 50,000 | 8 | Gives the hidden ability (if the species has one) |
| Berries | see §14 | | |

- **Using items in battle:** balls, healing items, Full Heal and Revive. Balls only in wild battles. Using an item takes your turn.
- **In the hub:** all of the above (except balls), plus the stones, Tera Shard, Capsule and Patch.
- **Held items:** Mega Stones, Z-Crystals, berries and the Lucky Egg. You give one from the Bag; if the Pokémon already holds something, it goes back to the Bag. Take it back from the Party card.
- **Unique items** (Mega Stones and Z-Crystals): you can own only one of each. "Owned" means in the Bag or held by any Pokémon.
- **Key items:**
  - Mega Bracelet, Z-Ring, Dynamax Band and Tera Orb come from gyms.
  - The Master Ball comes from the first Champion win.
- **Money:**

  | Source | Amount |
  |---|---|
  | Start | ₽3,000 |
  | Route trainer | Lv × 30 (rematch ×0.5) |
  | Challenge | Lv × 60 |
  | Gym | Lv × 100 |
  | Elite Four | Lv × 120 |
  | Champion | Lv × 200 |
  | Found in the grass | see §5 |
  | Losing a battle | −50% |

---

## 9. The battle engine (`js/engine/battle.js`)

### Flow

- **Calls:** the UI calls `new Battle(...)`, then `start()` (entry abilities, faster first), then `turn(action)` each turn. Every call returns an event list the UI plays back.
- **Actions:**
  - `move {idx, gimmick}` (idx −1 = Struggle)
  - `switch {idx}`
  - `item {item, target}`
  - `ball {item}`
  - `run`
- **Turn order:**
  1. The player's non-move action (run, ball, item or switch) happens first.
  2. Then a trainer's switch or healing item (§15), which uses up its turn.
  3. Mega Evolution, Dynamax and Tera activate: the player first, then the foe.
  4. Moves happen in order of priority, then speed (`speed()`, which includes abilities), with a random tiebreak.
  5. Faint checks after each move.
  6. End of turn, then faint checks again.
- **Faints:**
  - An enemy that faints gives XP right away. A wild battle ends; a trainer sends in the teammate with the best matchup (§15).
  - If the player's Pokémon faints, the state becomes `forceSwitch`. If none are left, you lose.
- **Running** (wild battles only):
  - Run Away always escapes.
  - A trapped Pokémon can't run.
  - Otherwise, if your speed is at least the foe's, you escape. If not, you escape when `random·256 < ps·128/es + 30·attempts`.
- **Switching:** the volatile state resets (stat stages, confusion, infatuation and so on). Switching out ends Dynamax. A trapped Pokémon can't switch.
- **After the battle:** Mega forms, Dynamax, Tera and the remembered eaten berry are all undone (`Battle.revert`). Eaten berries are gone for good.

### Damage (`calcDamage`)

1. **Type effectiveness** from the Gen 6+ chart (18 types, `types.js`). If it's 0, no damage is done.
2. `fixed: 'level'` moves deal damage equal to the user's level.
3. **Power changes:**
   - A Tera-type move below 60 power is raised to 60, unless it's a priority move, a Z-Move or a Max Move.
   - Solar Beam is halved in rain, sand or hail.
   - Ability multipliers apply (§13).
4. **Attack and Defense stats** include stat stages: `(2+n)/2` when raised and `2/(2−n)` when lowered, for stages −6 to +6.
   - A crit ignores the attacker's drops and the defender's boosts.
   - Unaware ignores all stages.
   - Paralysis halves Speed.
5. **Base damage:** `floor(floor(floor(2L/5+2)·Pow·A/D)/50) + 2`.
6. **Multipliers, in order:**
   - **Weather:** in sun, Fire ×1.5 and Water ×0.5. In rain, the reverse.
   - **Terrain:** a matching move from a grounded attacker gets ×1.3. Misty Terrain halves Dragon moves against grounded targets. Grassy Terrain halves Earthquake and Bulldoze against grounded targets.
   - **Critical hit:** ×1.5 (Sniper ×2.25).
   - **Random roll:** 0.85–1.00.
   - **STAB:** ×1.5 (Adaptability ×2). For a Tera-type move: ×2 if it was also an original type, otherwise ×1.5. With Adaptability these become ×2.25 and ×2.
   - **Type effectiveness**, from step 1.
   - **Burn:** halves physical damage, unless the attacker has Guts.
   - **Abilities:** Tinted Lens, Filter and Multiscale.
   - **Resist berry:** ×0.5.
   - The minimum is 1.
7. **Critical-hit chance:** 6.25%, or 12.5% for high-crit moves. Shell Armor and Battle Armor prevent crits. Fixed-damage moves never crit.
8. **Accuracy:**
   - Accuracy stages use `(3+n)/3` and `3/(3−n)`. There's no evasion stat.
   - Accuracy-0 moves, Max Moves and damaging Z-Moves never miss.
   - In rain, Thunder and Hurricane never miss; in sun, they have 50% accuracy.
   - In hail, Blizzard never misses.
   - Ability changes are in §13.
9. **Multi-hit moves:**
   - `hits: 2` always hits twice.
   - `hits: 5` hits 2/3/4/5 times with weights 35/35/15/15 (Skill Link always 5).
   - Each hit can crit and can trigger contact abilities. Sturdy works on the first hit at full HP.

### Other move rules

- **PP:** each use costs 1 PP, or 2 if the target has Pressure.
- **Flinch:** works only if the user moves first. Dynamaxed Pokémon can't flinch.
- **Max Guard (Protect):** succeeds with chance `1/3^chain`.
- **Z-Moves through protection:** they hit through it for ¼ damage.
- **Psychic Terrain** blocks priority moves aimed at a grounded target.
- **Last Resort** fails until every other move has been used.
- **Haze** resets both sides' stat stages.
- **Splash** does nothing.
- **Transform** copies the target's species, types, stats (not HP), moves (5 PP each), stat stages and ability.
- **Powder moves** fail on Grass types.
- **Thunder Wave and other Electric status moves** fail on Ground types.

---

## 10. Status conditions and volatile effects

| Condition | Effect |
|---|---|
| Burn | 1/16 HP each turn; halves physical damage. Fire types are immune |
| Poison | 1/8 HP each turn. Poison and Steel types are immune |
| Paralysis | Speed ×0.5; 25% chance it can't move. Electric types are immune |
| Sleep | The counter starts at 2–4 and drops by 1 each time the Pokémon tries to act (2 with Early Bird). At 0 it wakes up and acts that turn, so it sleeps for 1–3 turns |
| Freeze | 20% chance each turn to thaw. Ice types and Pokémon in sun are immune |
| Confusion (volatile) | The counter starts at 2–5 and drops by 1 before each action. At 0 it snaps out and acts, so it lasts 1–4 actions. While confused, 1/3 chance to hit itself with a 40-power typeless physical hit |
| Infatuation (volatile) | Needs opposite genders. 50% chance it can't move. Ends when the Pokémon it loves leaves the field |
| Disable (volatile) | From Cursed Body only. The move is locked for 4 turns (counted at end of turn). Doesn't affect Dynamaxed Pokémon |
| Flinch (volatile) | Loses this turn's move |

- **One major status at a time:** burn, poison, paralysis, sleep or freeze.
- **Misty Terrain** blocks all status and confusion on grounded Pokémon. **Electric Terrain** blocks sleep.
- **Order of "can't move" checks:** sleep, freeze, flinch, confusion, infatuation, paralysis.
- **Hub status:** status stays after battle until it's healed at the Pokémon Center or with Full Heal. Confusion, infatuation and Disable end with the battle.

---

## 11. Weather and terrain

- **Duration:** both last **5 turns**.
- **Sources:**
  - Weather: Drought (sun), Max Flare (sun), Max Geyser (rain), Max Rockfall (sand) and Max Hailstorm (hail).
  - Terrain: Max Lightning (Electric), Max Overgrowth (Grassy), Max Mindstorm (Psychic), Max Starfall (Misty), and Genesis Supernova (Psychic).
- **Sun:** Fire ×1.5 and Water ×0.5. Solar Beam is normal. No Pokémon can be frozen. Thunder and Hurricane drop to 50% accuracy.
- **Rain:** Water ×1.5 and Fire ×0.5. Thunder and Hurricane never miss. Solar Beam is halved.
- **Sandstorm:** 1/16 damage each turn, except to Rock, Ground and Steel types and to Sand Veil, Sand Rush, Sand Force and Overcoat. Rock types get ×1.5 Sp. Def. Solar Beam is halved.
- **Hail:** 1/16 damage each turn, except to Ice types and to Ice Body, Snow Cloak and Overcoat. Blizzard never misses. Solar Beam is halved.
- **Cloud Nine:** while it's on the field, the weather has no effect (it still counts down).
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
- **Boss gimmicks** are listed in §6.

### Mega Evolution

- **How:** the Pokémon must hold its own Mega Stone.
- **Effect:** it changes to the Mega form's types, base stats and Mega ability. Its entry ability triggers again.
- **The 15 forms:**
  - Venusaur, Charizard X and Y, Blastoise
  - Beedrill, Pidgeot, Alakazam, Slowbro, Gengar
  - Kangaskhan, Pinsir, Gyarados, Aerodactyl
  - Mewtwo X and Y
- **Starter stones:** your own starter's stone(s) come from Misty. The Mart sells the other two starters' stones.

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

### Terastallization

- **Effect:** the Pokémon becomes its single Tera type. This affects its defense, its STAB (§9) and the 60-power floor for weak moves of that type.
- **Default Tera type:** the species' first type. A Tera Shard changes it to any type.
- **The Champion** Terastallizes his last Pokémon.

---

## 13. Abilities (`js/data/abilities.js`)

### Data

- **Coverage:** 119 abilities, with real ability lists from the latest games for all 151 Pokémon.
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

- **Boss abilities** (`BOSS_ABILITY`, by species): gym leaders, the Elite Four and the Champion always use these, e.g. Gyarados has Intimidate, Alakazam Magic Guard, Gengar Cursed Body, Dragonite Multiscale and Cloyster Skill Link. The engine test checks that every entry is legal for its species.
- **Gender:** the female share is stored in eighths, and genderless is −1. It is rolled when the Pokémon is created.
- **Display:** the gender sign shows in battle and on the Party card, with the ability name, a "Hidden" tag and a description.

### Engine rules

- **`ab(side)`:** a side's working ability. It is `null` while the foe's Neutralizing Gas is active.
- **`tab(side)`:** the same, except that the foe's **Mold Breaker** ignores the defensive abilities listed in `BREAKABLE` during its moves.
- **Trace and Transform** store a copied ability in the volatile state. Trace can't copy Trace, Imposter or Neutralizing Gas.
- **Banner:** a banner (`{t:'ability'}`) shows whenever an ability does something visible.

### Effects by group

- **On entry or Mega Evolution:**
  - **Intimidate:** −1 Atk to the foe. Inner Focus, Own Tempo, Oblivious and Scrappy block it; Rattled gives +1 Spe instead.
  - **Drought:** sets sun.
  - **Trace:** copies the foe's ability.
  - **Download:** +1 Atk if the foe's Def < SpD, else +1 SpA.
  - **Imposter:** transforms into the foe.
  - **Message only:** Forewarn, Anticipation, Frisk, Pressure, Mold Breaker, Unnerve, Neutralizing Gas and Cloud Nine announce themselves.
- **Speed:**
  - Chlorophyll (sun), Swift Swim (rain) and Sand Rush (sand): ×2.
  - Quick Feet: ×1.5 with a status, and no paralysis slowdown.
  - Unburden: ×2 after eating a berry.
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
  | Aerilate | Normal moves become Flying, ×1.2 |
  | Parental Bond | a second hit at 25% power |
  | Adaptability | STAB ×2 |
  | Hustle | Atk ×1.5, physical accuracy ×0.8 |
  | Guts | Atk ×1.5 with a status, and burn doesn't halve damage |
  | Solar Power | SpA ×1.5 in sun, and loses 1/8 HP each turn |
  | Overgrow / Blaze / Torrent / Swarm | ×1.5 Atk/SpA for that type at ≤ 1/3 HP |
  | Flash Fire | Fire moves ×1.5 after absorbing a Fire hit |
  | Sniper | crits ×2.25 |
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
    - Thick Fat: Fire and Ice hits use half Atk.
    - Marvel Scale: Def ×1.5 with a status.
    - Filter: super-effective hits ×0.75.
    - Multiscale: ×0.5 at full HP.
    - Dry Skin: Fire hits ×1.25. It also absorbs Water, healing ¼, heals 1/8 in rain, and loses 1/8 in sun.
  - **Sturdy:** survives a hit from full HP with 1 HP.
  - **Shell Armor and Battle Armor:** no crits.
  - **Absorb or ignore a move:**
    - Levitate: Ground moves.
    - Flash Fire: Fire moves.
    - Water Absorb: heals ¼ from Water moves.
    - Volt Absorb: heals ¼ from Electric moves.
    - Lightning Rod: Electric moves, and +1 SpA.
    - Soundproof: sound moves.
    - Overcoat: powder moves, and weather damage.
  - **Accuracy:**
    - Wonder Skin: status moves have at most 50% accuracy.
    - Sand Veil (sand) and Snow Cloak (hail): ×0.8.
    - Tangled Feet: ×0.5 while confused.
  - **Shield Dust:** blocks added effects.
  - **Inner Focus:** no flinching, and Intimidate is blocked.
  - **Stat drops from the foe:** Clear Body blocks all. Hyper Cutter blocks Atk drops, Big Pecks Def drops, and Keen Eye and Illuminate accuracy drops.
  - **Status and volatile immunities:**
    - Own Tempo: no confusion.
    - Oblivious: no infatuation and no Intimidate.
    - Limber: no paralysis.
    - Insomnia and Vital Spirit: no sleep.
    - Immunity: no poison.
    - Water Veil: no burn.
    - Leaf Guard: no status in sun.
  - **Magic Guard:** no indirect damage (weather, status, recoil, Aftermath, Liquid Ooze, Solar Power).
  - **Rock Head:** no recoil.
  - **Damp:** blocks Aftermath.
- **Reactions:**

  | Ability | Trigger and effect |
  |---|---|
  | Anger Point | a crit maxes Atk |
  | Weak Armor | a physical hit: −1 Def, +2 Spe |
  | Justified | a Dark hit: +1 Atk |
  | Rattled | a Bug, Ghost or Dark hit: +1 Spe |
  | Cursed Body | 30% to disable the move that hit it, for 4 turns |
  | Static / Flame Body / Poison Point | 30% paralysis / burn / poison on contact |
  | Effect Spore | 30% poison, paralysis or sleep on contact (not against Grass types or Overcoat) |
  | Cute Charm | 30% infatuation on contact |
  | Aftermath | ¼ damage to the attacker when KO'd by contact |
  | Liquid Ooze | drain moves hurt the user instead of healing it |
  | Synchronize | passes burn, poison or paralysis back to the Pokémon that caused it |
  | Defiant | +2 Atk when the foe lowers a stat |
  | Competitive | +2 SpA when the foe lowers a stat |
  | Steadfast | +1 Spe on flinch |

- **End of turn:**
  - Rain Dish heals 1/16 in rain; Ice Body heals 1/16 in hail.
  - Shed Skin: 33% chance to cure its status.
  - Hydration: cures its status in rain.
  - Harvest: regrows the eaten berry 50% of the time, or always in sun.
- **On switch-out:** Regenerator heals ⅓; Natural Cure cures its status.
- **Berries:** Gluttony eats pinch berries at ½ HP. Unnerve stops the foe eating berries.
- **Sleep:** Early Bird wakes up twice as fast.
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
- **No effect in this game:** Friend Guard, Healer and Infiltrator (they only matter in doubles or against moves the game doesn't have), and Sticky Hold (nothing takes items).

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

## 15. Enemy AI (`chooseEnemyAction`)

- **Wild Pokémon** pick a random usable move.
- **Trainers** (route trainers, challenges, gyms and the League all use the same AI) look at the situation every turn.

### What a trainer knows (`foeView`)

- **Always visible:** your Pokémon's species, types, level, HP bar, status and stat changes.
- **Your moves:** only the ones that Pokémon has used in this battle (`battle.seen.moves`, by uid). For moves it hasn't shown, the trainer guesses one attack of each of its types. The guess uses the stronger of its base Attack and Sp. Atk, with power `40 + level` (kept between 50 and 90). While Dynamaxed, guesses are 120-power Max Moves.
- **Your ability:** only once its banner has shown (`battle.seen.abilities`). Until then it's treated as having none.
- **Your stats:** estimated with IV 15 in every stat and no held item.
- **Threat:** the hardest expected hit your Pokémon can land on the trainer's active Pokémon (damage × accuracy, with a fixed 0.92 roll).

### Order of decisions each turn

1. **Finish you first.** If a move knocks your Pokémon out before it can move, use that move.
2. **Heal** (the trainer's one item, `trainer.item`). Only when all of these hold:
   - its Pokémon is at 1/3 HP or less;
   - the item restores at least 20% of max HP, or a Full Restore cures a status;
   - afterwards the Pokémon would survive your expected hit.
   Using the item takes the trainer's turn, and the item is used up.
3. **Switch** to the benched teammate with the best matchup, if it beats the current matchup by more than 0.1. Never on two turns in a row, while trapped (Shadow Tag, Arena Trap, Magnet Pull) or while Dynamaxed. The switch happens after your own switch or item and before any moves, so the new Pokémon takes your attack.
4. **Otherwise use the best move** (below).

- **Matchup** (`matchup`): best damage it deals (as a share of your HP, capped at 1) minus your threat to it (as a share of its HP, capped at 1). It gets +0.15 if it's faster, and +0.5 if it can knock you out first. A Pokémon switching in takes your hit before it acts, so it loses another half of that threat.
- **Send-outs** (`pickSendOut`): when a trainer's Pokémon faints, the teammate with the best matchup against your active Pokémon comes out (not the next in party order).

### Move scores (`scoreMove`)

Every score gets a random ×0.85–1.15. Z options also get ×1.5.

- **Turn order:**
  - The trainer works out whether its move goes before your threatening move, from move priority, then Speed.
  - If your next hit would knock its Pokémon out and it moves second, every move scores 0.01 (it won't get to use it).
  - Status and set-up moves score 0.005 when it's about to faint.
- **Damaging moves:**
  - Score = expected damage as a share of your HP (capped at your remaining HP) × accuracy.
  - +1.5 for a knockout before you can move (this is how priority moves like Quick Attack finish a faster foe), +0.5 for a knockout after.
  - Multi-hit moves count as 3 hits (5 with Skill Link); `hits: 2` moves count as 2.
- **Moves your shown ability would block or absorb** score 0, with Mold Breaker taken into account.
- **Status moves:**
  - 0.3 to inflict a status your Pokémon can get, while it is above 40% HP.
  - 0.25 to confuse a Pokémon that isn't already confused and doesn't have Own Tempo, above 40% HP.
  - 0.25 for a self-boost below +2, only if the user would survive two of your hits.
  - 0.1 to lower one of your stats that is above −2.
  - Status Z-Moves with a stat effect score 0.6. Transform scores 1, Splash 0.01 and Max Guard 0.05.
- **Bosses** use their gimmick as soon as the chosen Pokémon is out, on a turn when they attack.

### Trainer items (`trainerHealItem(rank, badges)`, `TRAINER_HEALS`)

Every trainer carries one healing item, set from your badge count when the battle starts.

| Trainer | 0–2 badges | 3–5 badges | 6–8 badges |
|---|---|---|---|
| Route trainers and challenges | Potion (20 HP) | Super Potion (60 HP) | Hyper Potion (200 HP) |
| Gym leaders (gym index = badges) | Super Potion | Hyper Potion | Full Restore |
| Elite Four and Champion | Full Restore | | |

- **Full Restore** heals all HP and cures status and confusion. It's for trainers only and isn't sold in the Mart.

---

## 16. Saving

- **Storage:** `localStorage` key `kanto-quest-save-v1`. The save is currently **version 3**.
- **When it saves:** after almost every hub action and battle, plus the manual Save button.
- **Saved state:**
  - `starter`, `party`, `pc` and `bag`
  - `money`, `badges` (a number, 0–8) and `champion` (true or false)
  - `dex.seen` and `dex.caught`
  - `beaten` (route trainer and challenge keys)
  - `fastXp` and `expShare` (switches; missing means off, so older saves need no migration)
- **Each Pokémon stores:**
  - `uid`, `id`, `level`, `xp`, `ivs`
  - `moves` (with PP), `status`, `slp`
  - `item`, `ability` (a slot), `gender`, and optionally `teraType`
  - Stats are recalculated on load.
- **Migration on load:**
  - fills in `item`, `ability` (a random regular slot) and `gender` if they're missing
  - removes battle-only fields (`_mega`, `_dmax`, `_tera`, `_eaten`)
  - recalculates stats and caps HP
- **Old saves:** bump the version and add a migration whenever the save format changes.

---

## 17. Battle presentation (`js/ui/battle-ui.js`, `backdrops.js`, `css/style.css`)

- **Look:** a Black 2-style layout on FireRed-style SVG backdrops and platforms for each biome (grass, forest, cave, water, night, gym, league).
  - Platforms slide in at the start.
  - Trainer battles show the trainer sprite.
  - Pokémon come out of Poké Balls, and text is typed out like a typewriter.
- **Battle sprites** are the animated Black/White GIFs from PokeAPI (`versions/generation-v/black-white/animated/`, `back/` for your side). All 151 Pokémon and all 15 Mega forms have front and back GIFs; Megas use their PokeAPI form id.
  - **Size:** each GIF is cropped tight around the Pokémon, so it is drawn at a fixed size per pixel: `--fpx` for the foe and `--bpx` for your back sprite, set on `.arena`. Desktop uses .23cqw and .36cqw; phones (≤ 720px, a taller scene) use .27cqw and .46cqw.
  - **The foe** stands with the GIF's bottom on the middle of its platform. Its sprite is clipped at the platform when it faints.
  - **Your Pokémon** is drawn about twice as big in the bottom-left. Its cut-off bottom hangs `BACK_SINK` (10% of its height) below the bottom edge of the scene, and your platform is mostly off-screen, like in Black 2. A sprite so tall it would reach the foe's HP box (like Fearow) sinks further instead of shrinking.
- **Hovering and flying species** (`FLOATING_IDS`):
  - Hoverers: 12, 15, 41, 42, 49, 81, 82, 92, 93, 109, 110 and 151.
  - Flyers: 16, 17, 18, 21, 22, 83, 142, 144, 145, 146 and 149.
  - A floating foe rises up to 15% of its height, with a gentle bob and a shadow. It rises less if its head would leave the top of the screen.
  - Your floating Pokémon bobs gently in place with no shadow, so the cut edge never shows.
- **HP boxes:** slanted glass panels with a soft glow in the Pokémon's type color (`--ty`, its first type or its Tera type). The level sits in a type-colored tag. The HP bar is glossy and pulses when HP is low. The boxes slide in from the screen edge when a Pokémon comes out.
- **Poké Balls** are 16×16 pixel art (`BALL_PIXELS`, `BALL_LOOK`, `ballSvg`): Poké, Great, Ultra and Master Ball. The thrown ball matches the ball used. The same drawing is used for the trainer's party row and the "caught before" icon.
  - **Throws:** the ball flies in an arc while spinning.
  - **Catching:** the ball hits the Pokémon, then always drops onto the middle of the enemy platform (`platformSpot`), the same spot for every Pokémon. It wobbles there, and stars burst out when the catch clicks.
- **Gimmick visuals:** Dynamax scales the sprite up, to at most 1.8× for the foe and 1.25× for your (already big) Pokémon.
- **Move effects** are based on the move's type. There are also stat-change, status, catch, Mega, Dynamax, Tera and Z-Power effects. Effects aim at the visible part of a sprite.
- **Ability banners** slide out on the side of the Pokémon whose ability triggered.
- **Field chip:** shows the current weather and terrain.
- **Fight menu:**
  - Moves the Pokémon can't use are greyed out; disabled moves show ✕.
  - Struggle appears when no move can be used.
  - Gimmick buttons appear when a gimmick can be used.
  - A move info panel shows on hover.
- **Party menu:** shows a trapped note and greys out the rows when the active Pokémon is trapped.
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

## 18. Code map

Scripts are plain classic `<script>` globals. They load in this order (index.html, and the same order in both test files):

| File | Holds |
|---|---|
| `js/data/types.js` | `TYPE_CHART`, `TYPE_COLORS`, `TYPES`, `typeEffectiveness` |
| `js/data/pokemon.js` | `POKEMON_RAW` → `POKEMON` (base stats, BST, evolutions, preEvo, legendary, rare, catch rate), `rarityOf`, `spriteUrl` |
| `js/data/moves.js` | `MOVES`, `MOVE_FLAGS`, `TYPE_MOVES`, `TYPE_STATUS_MOVE`, `LEARNSET_OVERRIDES`, `EXTRA_MOVES`, `REAL_EXTRA_MOVES`, `TIER_LEVELS`, `learnsetOf` |
| `js/data/gimmicks.js` | `MEGA_FORMS`, `STARTER_STONES`, the Z-Move tables (`Z_MOVE_NAMES`, `Z_CRYSTAL_OF_TYPE`, `Z_EXCLUSIVE`, `zPower`, `Z_STATUS_EFFECTS`), `MAX_MOVES`, `maxPower`, `DYNAMAX_TURNS`, `WEATHER`, `TERRAIN`, `FIELD_TURNS`, `GIMMICK_KEY`, `teraTypeOf` |
| `js/data/abilities.js` | `ABILITIES`, `SPECIES_ABILITIES`, `MEGA_ABILITY`, `BREAKABLE`, `UNTRACEABLE`, `HIDDEN_ABILITY_PCT`, `abilityOf`, `rollAbilitySlot`, `rollGender`, `BOSS_ABILITY`, `abilitySlotFor` |
| `js/data/world.js` | `LOCATIONS`, `TRAINER_NAMES`, `GYMS`, `ELITE_FOUR`, `championTeam`, `CHAMPION_GIMMICK`, `ITEMS`, `BERRY_LIST`, `SHOP_ORDER`, `shopOrder`, `rewardItems`, `CHALLENGES`, `TRAINER_SPRITES` |
| `js/engine/core.js` | `RNG`, `seededRng`, `withRng`, `calcStats`, `createPokemon`, XP, evolution, the encounter functions (`encounterWeight`, `locationPool`, `fitLevel`, `legendaryChance`, `rollEncounter`, `MAGNET_TYPE`), `locationTrainers`, `buildTeam`, `tryCatch` |
| `js/engine/battle.js` | `class Battle`: the whole battle engine (§9–15) |
| `js/ui/common.js` | the save state `S`, save/load and migration, `ownsItem`/`giveItem`, `pickupPool`, HTML helpers, modals, the learn-move and evolution flows |
| `js/ui/backdrops.js` | `BACKDROPS`, `PLATFORMS` (SVG for each biome) |
| `js/ui/battle-ui.js` | `BATTLE_BG`, `startBattle`, battle sprites (`battleSpriteUrl`, `fitSprite`, `FLOATING_IDS`), the pixel balls (`ballSvg`) and catch animation, event playback (`play`), animations, the controls, `finishBattle` (catching, money, Pickup, evolution) |
| `js/ui/screens.js` | title, starter and hub tabs, `ACT` (every hub action: explore, trainer, gym, league, challenge, give, use item, buy…), `bossTeam`, `leagueBattle` |
| `css/style.css` | all styling, including the battle scene, banners and gimmick effects; the night city look for the title and menus is the last block |
| `tools/stamp-assets.js`, `.githooks/pre-commit` | stamps each CSS/JS link in `index.html` with `?v=` and a short hash of the file, so browsers fetch a changed file instead of an old cached copy. The hook runs it before every commit; a new clone needs `git config core.hooksPath .githooks` once |
| `tests/engine-test.js` | the data and engine test |
| `tests/balance-sim.js` | full-playthrough pacing simulation |
| `.claude/launch.json` | the dev server (`python -m http.server 8765`) |

---

## 19. Tests and balance targets

- **`node tests/engine-test.js`** must print "All checks passed". It covers:
  - the data: 151 Pokémon, every move referenced exists, every species can be obtained, and challenge locations exist
  - encounter rarity and the legendary chance
  - 1,500 random battles with no `undefined`/`NaN` text, and every battle finishes
  - gimmick battles
  - abilities and berries: unit checks, plus 600 random battles that must show at least 25 different ability banners
  - XP rules: Fast XP, the Exp. Share, the Lucky Egg, the level cap and its values, the swarm rate and the Training Grounds team
  - trainer AI: set situations (switching to a counter, healing, Quick Attack to finish a faster foe, no set-up when about to faint, smart send-outs, ignoring moves it hasn't seen), and trainers must switch and heal in the random battles
- **`node tests/balance-sim.js [runs]`** simulates greedy playthroughs for each starter and prints wild battles, attempts and levels for each stage. The sim plays without the optional boosts, but with the level cap (ace + 2) and lucky Chansey swarms. The latest numbers (12 runs each):

  | Stage | Top Lv | Attempts |
  |---|---|---|
  | Brock | 10.9–13.4 | 2.3–5.5 |
  | Misty | 18.1–18.9 | 3.2–4.8 |
  | Lt. Surge | 22.9–25.3 | 2.0–2.8 |
  | Erika | 25.7–28.2 | 1.5–1.9 |
  | Koga | 36.7–37.6 | 4.8–7.9 |
  | Sabrina | 40.3–40.5 | 5.4–7.4 |
  | Blaine | 42.1–44.3 | 1.0–4.2 |
  | Giovanni | 45.2–48.4 | 2.5–5.9 |
  | League | 63.3–65.0 | 18.2–23.0 |

  - Every run beat the League; none got stuck (more than 60 attempts).
  - The cap stops the simulated player out-leveling a stage it struggles with, and it only grinds (it never changes its team or tactics). With the cap at the ace itself, 6 of 36 runs got stuck; at ace + 1, 2; at ace + 3, 1 (likely chance).
- **Balance target for a new region:** a run should reach the next gym with an average team level near the gym's middle levels and the top Pokémon near the leader's ace. No stage should get "stuck" (more than 60 attempts).

---

## 20. New-region checklist

Go through this list every time a region is added. **Ask the user about every open design question before building** (see the questions at the end).

### Data

- [ ] **Pokémon:**
  - add the new species to `POKEMON_RAW` with real base stats, types and evolution strings
  - cross-generation evolutions too (e.g. Golbat → Crobat if that's wanted)
  - update `LEGENDARY_IDS` and `RARE_IDS`
- [ ] **Catch rate and rarity:** check them with the formulas in §2, and decide whether new legendaries keep catch rate 3.
- [ ] **Abilities:** add `SPECIES_ABILITIES` rows with the real regular and hidden abilities and the gender ratio (latest games).
  - Add any new ability to `ABILITIES` with a `desc`.
  - Implement it in `battle.js`, or list it under "No effect".
  - Add it to `BREAKABLE` if Mold Breaker should ignore it, and to `UNTRACEABLE` if needed.
- [ ] **Moves:**
  - Add new moves to `MOVES`, with every `extra` field.
  - Add them to the right `MOVE_FLAGS` lists (contact, punch, sound, pulse, powder).
  - Give multi-hit moves `hits`, `zpow` and `maxpow`.
  - Add new status moves to `Z_STATUS_EFFECTS`.
- [ ] **Learnsets:** new species get generated learnsets automatically. Add `LEARNSET_OVERRIDES`, `EXTRA_MOVES` or `REAL_EXTRA_MOVES` where the generator gives something wrong.
  - Check that every Pokémon still learns a damaging move early.
- [ ] **Mega forms:** if the region adds any, add a `MEGA_FORMS` entry (base stats, types, PokeAPI form id), a `MEGA_ABILITY` entry, the stone's name in the `ITEMS` name map, and a source for the stone.
- [ ] **Z-Crystals:** add any new exclusive Z-Crystals to `Z_EXCLUSIVE` and make sure their base move is in the species' learnset.
- [ ] **Sprites:**
  - Check that the animated Black/White path has the new ids, front and back, including any new Mega forms. If any are missing, ask the user which sprites to use.
  - Add hovering and flying species to `FLOATING_IDS`.

### World

- [ ] **Locations:** add `LOCATIONS` entries (id, name, badges, levels, types or species, cap, minBst, extra, legendary, desc, trainers).
  - Keep the level ranges rising smoothly between gyms (§5 table).
  - Give each one a `BATTLE_BG` biome, and add a new backdrop and platform to `backdrops.js` if no existing one fits.
- [ ] **Gyms:** 8 `GYMS`-style entries with teams, badge names, rewards and gimmicks. Add `BOSS_ABILITY` entries for every boss species; the test checks they're legal.
  - Keep gym aces near the targets in §19, and use strong IVs from gym 5 on.
- [ ] **Elite Four and Champion:** teams, rewards and gimmicks, and the Champion's counter-starter logic if the region has new starters.
- [ ] **Challenges** for the region's Mega Stones and Z-Crystals.
- [ ] **Trainer classes:** add any new ones to `TRAINER_SPRITES`, and extend `TRAINER_NAMES` if needed.
- [ ] **Items and Mart:** new items go in `ITEMS` and `SHOP_ORDER` with prices and badge gates. Update the explore item finds and `pickupPool` if they're gated by badges.
- [ ] **Starters:** if the region has its own starters, update `STARTER_BLURB`, the starter screen, `STARTER_STONES` and `championTeam`.

### Code that assumes one region (each needs a decision)

- [ ] **The save format** has one region: `badges` is a number 0–8 and `champion` is true or false. `beaten` keys use location ids, so new location ids must be unique.
  - A second region needs region-scoped progress: bump the save version and add a migration.
- [ ] **"151" is hard-coded** in these places:
  - the title tagline
  - the hub's "Pokédex x/151"
  - the Pokédex page text
  - `POKEMON.length !== 152` in `engine-test.js`
  - Cerulean Cave's "every Pokémon in Kanto" text
- [ ] **Locations:** the hub's Explore list shows every `LOCATIONS` entry, and the Gyms tab shows every `GYMS` entry and the badge icons. Both need region filtering or a region switcher.
- [ ] **Gimmick unlocks** come from Kanto gyms. Decide how a player starting a new region gets them, or whether they carry over.
- [ ] **`locUnlocked`** and the gym order use `S.badges`.

### Testing

- [ ] Update `engine-test.js`: species count, the obtainable check, new boss gimmicks, new abilities and new moves.
- [ ] Update `balance-sim.js` for the new region's gyms and League. Run it, and compare the levels and attempts with §19.
- [ ] Play-test in the browser preview (show the pane first; a hidden pane freezes animations):
  - a wild battle
  - a gym
  - the new backdrops
  - floating sprites
  - new ability banners
  - the Mart
  - an old save loading correctly
  - Then clear localStorage.
- [ ] Update `README.md` and **this file**.

### Questions to ask the user before building a region

- Which region, and which Pokémon: only the new region's dex, or national-dex additions too?
- Is it a separate adventure, or a continuation?
  - Does the save carry over, or does a new save start?
  - Does the team carry over?
  - Do the key items carry over?
  - What happens to the levels?
- New starters? Which rival or Champion?
- What level range (a fresh start at Lv 5, or post-Kanto levels)?
- Which gimmicks, and where are they unlocked in the new region?
- Any new mechanics needed by that generation's abilities or moves (e.g. new weather, new statuses, double battles)?
- Sprite style for Pokémon that don't have animated Black/White sprites.
