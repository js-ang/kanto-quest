// Every Pokémon, in Pokédex order: Kanto (1-151), Johto (152-251), Hoenn (252-386), Sinnoh (387-493), Unova (494-649).
// [name, types, HP, Atk, Def, SpA, SpD, Spe, evolution]
// evolution: "targetId@level" or "targetId@Item Name", several separated by commas. "106@20 atk>def": only if its Attack is
// higher than its Defense (Tyrogue; also < and =). "266@7 half1": only one half of them (Wurmple, see halfOf in core.js).
// "292@20 extra": not an evolution of its own, but a Pokémon that joins when it evolves (Shedinja).
// "414@20 male", "475@Dawn Stone male" (or female): only that gender.
const POKEMON_RAW = [
  null,
  ['Bulbasaur', 'Grass/Poison', 45, 49, 49, 65, 65, 45, '2@16'],
  ['Ivysaur', 'Grass/Poison', 60, 62, 63, 80, 80, 60, '3@32'],
  ['Venusaur', 'Grass/Poison', 80, 82, 83, 100, 100, 80],
  ['Charmander', 'Fire', 39, 52, 43, 60, 50, 65, '5@16'],
  ['Charmeleon', 'Fire', 58, 64, 58, 80, 65, 80, '6@36'],
  ['Charizard', 'Fire/Flying', 78, 84, 78, 109, 85, 100],
  ['Squirtle', 'Water', 44, 48, 65, 50, 64, 43, '8@16'],
  ['Wartortle', 'Water', 59, 63, 80, 65, 80, 58, '9@36'],
  ['Blastoise', 'Water', 79, 83, 100, 85, 105, 78],
  ['Caterpie', 'Bug', 45, 30, 35, 20, 20, 45, '11@7'],
  ['Metapod', 'Bug', 50, 20, 55, 25, 25, 30, '12@10'],
  ['Butterfree', 'Bug/Flying', 60, 45, 50, 90, 80, 70],
  ['Weedle', 'Bug/Poison', 40, 35, 30, 20, 20, 50, '14@7'],
  ['Kakuna', 'Bug/Poison', 45, 25, 50, 25, 25, 35, '15@10'],
  ['Beedrill', 'Bug/Poison', 65, 90, 40, 45, 80, 75],
  ['Pidgey', 'Normal/Flying', 40, 45, 40, 35, 35, 56, '17@18'],
  ['Pidgeotto', 'Normal/Flying', 63, 60, 55, 50, 50, 71, '18@36'],
  ['Pidgeot', 'Normal/Flying', 83, 80, 75, 70, 70, 101],
  ['Rattata', 'Normal', 30, 56, 35, 25, 35, 72, '20@20'],
  ['Raticate', 'Normal', 55, 81, 60, 50, 70, 97],
  ['Spearow', 'Normal/Flying', 40, 60, 30, 31, 31, 70, '22@20'],
  ['Fearow', 'Normal/Flying', 65, 90, 65, 61, 61, 100],
  ['Ekans', 'Poison', 35, 60, 44, 40, 54, 55, '24@22'],
  ['Arbok', 'Poison', 60, 95, 69, 65, 79, 80],
  ['Pikachu', 'Electric', 35, 55, 40, 50, 50, 90, '26@Thunder Stone'],
  ['Raichu', 'Electric', 60, 90, 55, 90, 80, 110],
  ['Sandshrew', 'Ground', 50, 75, 85, 20, 30, 40, '28@22'],
  ['Sandslash', 'Ground', 75, 100, 110, 45, 55, 65],
  ['Nidoran♀', 'Poison', 55, 47, 52, 40, 40, 41, '30@16'],
  ['Nidorina', 'Poison', 70, 62, 67, 55, 55, 56, '31@Moon Stone'],
  ['Nidoqueen', 'Poison/Ground', 90, 92, 87, 75, 85, 76],
  ['Nidoran♂', 'Poison', 46, 57, 40, 40, 40, 50, '33@16'],
  ['Nidorino', 'Poison', 61, 72, 57, 55, 55, 65, '34@Moon Stone'],
  ['Nidoking', 'Poison/Ground', 81, 102, 77, 85, 75, 85],
  ['Clefairy', 'Fairy', 70, 45, 48, 60, 65, 35, '36@Moon Stone'],
  ['Clefable', 'Fairy', 95, 70, 73, 95, 90, 60],
  ['Vulpix', 'Fire', 38, 41, 40, 50, 65, 65, '38@Fire Stone'],
  ['Ninetales', 'Fire', 73, 76, 75, 81, 100, 100],
  ['Jigglypuff', 'Normal/Fairy', 115, 45, 20, 45, 25, 20, '40@Moon Stone'],
  ['Wigglytuff', 'Normal/Fairy', 140, 70, 45, 85, 50, 45],
  ['Zubat', 'Poison/Flying', 40, 45, 35, 30, 40, 55, '42@22'],
  ['Golbat', 'Poison/Flying', 75, 80, 70, 65, 75, 90, '169@35'],
  ['Oddish', 'Grass/Poison', 45, 50, 55, 75, 65, 30, '44@21'],
  ['Gloom', 'Grass/Poison', 60, 65, 70, 85, 75, 40, '45@Leaf Stone,182@Sun Stone'],
  ['Vileplume', 'Grass/Poison', 75, 80, 85, 110, 90, 50],
  ['Paras', 'Bug/Grass', 35, 70, 55, 45, 55, 25, '47@24'],
  ['Parasect', 'Bug/Grass', 60, 95, 80, 60, 80, 30],
  ['Venonat', 'Bug/Poison', 60, 55, 50, 40, 55, 45, '49@31'],
  ['Venomoth', 'Bug/Poison', 70, 65, 60, 90, 75, 90],
  ['Diglett', 'Ground', 10, 55, 25, 35, 45, 95, '51@26'],
  ['Dugtrio', 'Ground', 35, 100, 50, 50, 70, 120],
  ['Meowth', 'Normal', 40, 45, 35, 40, 40, 90, '53@28'],
  ['Persian', 'Normal', 65, 70, 60, 65, 65, 115],
  ['Psyduck', 'Water', 50, 52, 48, 65, 50, 55, '55@33'],
  ['Golduck', 'Water', 80, 82, 78, 95, 80, 85],
  ['Mankey', 'Fighting', 40, 80, 35, 35, 45, 70, '57@28'],
  ['Primeape', 'Fighting', 65, 105, 60, 60, 70, 95],
  ['Growlithe', 'Fire', 55, 70, 45, 70, 50, 60, '59@Fire Stone'],
  ['Arcanine', 'Fire', 90, 110, 80, 100, 80, 95],
  ['Poliwag', 'Water', 40, 50, 40, 40, 40, 90, '61@25'],
  ['Poliwhirl', 'Water', 65, 65, 65, 50, 50, 90, "62@Water Stone,186@King's Rock"],
  ['Poliwrath', 'Water/Fighting', 90, 95, 95, 70, 90, 70],
  ['Abra', 'Psychic', 25, 20, 15, 105, 55, 90, '64@16'],
  ['Kadabra', 'Psychic', 40, 35, 30, 120, 70, 105, '65@36'],
  ['Alakazam', 'Psychic', 55, 50, 45, 135, 95, 120],
  ['Machop', 'Fighting', 70, 80, 50, 35, 35, 35, '67@28'],
  ['Machoke', 'Fighting', 80, 100, 70, 50, 60, 45, '68@40'],
  ['Machamp', 'Fighting', 90, 130, 80, 65, 85, 55],
  ['Bellsprout', 'Grass/Poison', 50, 75, 35, 70, 30, 40, '70@21'],
  ['Weepinbell', 'Grass/Poison', 65, 90, 50, 85, 45, 55, '71@Leaf Stone'],
  ['Victreebel', 'Grass/Poison', 80, 105, 65, 100, 70, 70],
  ['Tentacool', 'Water/Poison', 40, 40, 35, 50, 100, 70, '73@30'],
  ['Tentacruel', 'Water/Poison', 80, 70, 65, 80, 120, 100],
  ['Geodude', 'Rock/Ground', 40, 80, 100, 30, 30, 20, '75@25'],
  ['Graveler', 'Rock/Ground', 55, 95, 115, 45, 45, 35, '76@40'],
  ['Golem', 'Rock/Ground', 80, 120, 130, 55, 65, 45],
  ['Ponyta', 'Fire', 50, 85, 55, 65, 65, 90, '78@40'],
  ['Rapidash', 'Fire', 65, 100, 70, 80, 80, 105],
  ['Slowpoke', 'Water/Psychic', 90, 65, 65, 40, 40, 15, "80@37,199@King's Rock"],
  ['Slowbro', 'Water/Psychic', 95, 75, 110, 100, 80, 30],
  ['Magnemite', 'Electric/Steel', 25, 35, 70, 95, 55, 45, '82@30'],
  ['Magneton', 'Electric/Steel', 50, 60, 95, 120, 70, 70, '462@Thunder Stone'],
  ["Farfetch'd", 'Normal/Flying', 52, 90, 55, 58, 62, 60],
  ['Doduo', 'Normal/Flying', 35, 85, 45, 35, 35, 75, '85@31'],
  ['Dodrio', 'Normal/Flying', 60, 110, 70, 60, 60, 100],
  ['Seel', 'Water', 65, 45, 55, 45, 70, 45, '87@34'],
  ['Dewgong', 'Water/Ice', 90, 70, 80, 70, 95, 70],
  ['Grimer', 'Poison', 80, 80, 50, 40, 50, 25, '89@38'],
  ['Muk', 'Poison', 105, 105, 75, 65, 100, 50],
  ['Shellder', 'Water', 30, 65, 100, 45, 25, 40, '91@Water Stone'],
  ['Cloyster', 'Water/Ice', 50, 95, 180, 85, 45, 70],
  ['Gastly', 'Ghost/Poison', 30, 35, 30, 100, 35, 80, '93@25'],
  ['Haunter', 'Ghost/Poison', 45, 50, 45, 115, 55, 95, '94@40'],
  ['Gengar', 'Ghost/Poison', 60, 65, 60, 130, 75, 110],
  ['Onix', 'Rock/Ground', 35, 45, 160, 30, 45, 70, '208@Metal Coat'],
  ['Drowzee', 'Psychic', 60, 48, 45, 43, 90, 42, '97@26'],
  ['Hypno', 'Psychic', 85, 73, 70, 73, 115, 67],
  ['Krabby', 'Water', 30, 105, 90, 25, 25, 50, '99@28'],
  ['Kingler', 'Water', 55, 130, 115, 50, 50, 75],
  ['Voltorb', 'Electric', 40, 30, 50, 55, 55, 100, '101@30'],
  ['Electrode', 'Electric', 60, 50, 70, 80, 80, 140],
  ['Exeggcute', 'Grass/Psychic', 60, 40, 80, 60, 45, 40, '103@Leaf Stone'],
  ['Exeggutor', 'Grass/Psychic', 95, 95, 85, 125, 65, 55],
  ['Cubone', 'Ground', 50, 50, 95, 40, 50, 35, '105@28'],
  ['Marowak', 'Ground', 60, 80, 110, 50, 80, 45],
  ['Hitmonlee', 'Fighting', 50, 120, 53, 35, 110, 87],
  ['Hitmonchan', 'Fighting', 50, 105, 79, 35, 110, 76],
  ['Lickitung', 'Normal', 90, 55, 75, 60, 75, 30, '463@33'],
  ['Koffing', 'Poison', 40, 65, 95, 60, 45, 35, '110@35'],
  ['Weezing', 'Poison', 65, 90, 120, 85, 70, 60],
  ['Rhyhorn', 'Ground/Rock', 80, 85, 95, 30, 30, 25, '112@42'],
  ['Rhydon', 'Ground/Rock', 105, 130, 120, 45, 45, 40, '464@Protector'],
  ['Chansey', 'Normal', 250, 5, 5, 35, 105, 50, '242@42'],
  ['Tangela', 'Grass', 65, 55, 115, 100, 40, 60, '465@33'],
  ['Kangaskhan', 'Normal', 105, 95, 80, 40, 80, 90],
  ['Horsea', 'Water', 30, 40, 70, 70, 25, 60, '117@32'],
  ['Seadra', 'Water', 55, 65, 95, 95, 45, 85, '230@Dragon Scale'],
  ['Goldeen', 'Water', 45, 67, 60, 35, 50, 63, '119@33'],
  ['Seaking', 'Water', 80, 92, 65, 65, 80, 68],
  ['Staryu', 'Water', 30, 45, 55, 70, 55, 85, '121@Water Stone'],
  ['Starmie', 'Water/Psychic', 60, 75, 85, 100, 85, 115],
  ['Mr. Mime', 'Psychic/Fairy', 40, 45, 65, 100, 120, 90],
  ['Scyther', 'Bug/Flying', 70, 110, 80, 55, 80, 105, '212@Metal Coat'],
  ['Jynx', 'Ice/Psychic', 65, 50, 35, 115, 95, 95],
  ['Electabuzz', 'Electric', 65, 83, 57, 95, 85, 105, '466@Electirizer'],
  ['Magmar', 'Fire', 65, 95, 57, 100, 85, 93, '467@Magmarizer'],
  ['Pinsir', 'Bug', 65, 125, 100, 55, 70, 85],
  ['Tauros', 'Normal', 75, 100, 95, 40, 70, 110],
  ['Magikarp', 'Water', 20, 10, 55, 15, 20, 80, '130@20'],
  ['Gyarados', 'Water/Flying', 95, 125, 79, 60, 100, 81],
  ['Lapras', 'Water/Ice', 130, 85, 80, 85, 95, 60],
  ['Ditto', 'Normal', 48, 48, 48, 48, 48, 48],
  ['Eevee', 'Normal', 55, 55, 50, 45, 65, 55, '134@Water Stone,135@Thunder Stone,136@Fire Stone,196@Sun Stone,197@Moon Stone,470@Leaf Stone,471@Ice Stone'],
  ['Vaporeon', 'Water', 130, 65, 60, 110, 95, 65],
  ['Jolteon', 'Electric', 65, 65, 60, 110, 95, 130],
  ['Flareon', 'Fire', 65, 130, 60, 95, 110, 65],
  ['Porygon', 'Normal', 65, 60, 70, 85, 75, 40, '233@Up-Grade'],
  ['Omanyte', 'Rock/Water', 35, 40, 100, 90, 55, 35, '139@40'],
  ['Omastar', 'Rock/Water', 70, 60, 125, 115, 70, 55],
  ['Kabuto', 'Rock/Water', 30, 80, 90, 55, 45, 55, '141@40'],
  ['Kabutops', 'Rock/Water', 60, 115, 105, 65, 70, 80],
  ['Aerodactyl', 'Rock/Flying', 80, 105, 65, 60, 75, 130],
  ['Snorlax', 'Normal', 160, 110, 65, 65, 110, 30],
  ['Articuno', 'Ice/Flying', 90, 85, 100, 95, 125, 85],
  ['Zapdos', 'Electric/Flying', 90, 90, 85, 125, 90, 100],
  ['Moltres', 'Fire/Flying', 90, 100, 90, 125, 85, 90],
  ['Dratini', 'Dragon', 41, 64, 45, 50, 50, 50, '148@30'],
  ['Dragonair', 'Dragon', 61, 84, 65, 70, 70, 70, '149@55'],
  ['Dragonite', 'Dragon/Flying', 91, 134, 95, 100, 100, 80],
  ['Mewtwo', 'Psychic', 106, 110, 90, 154, 90, 130],
  ['Mew', 'Psychic', 100, 100, 100, 100, 100, 100],
  // Johto
  ['Chikorita', 'Grass', 45, 49, 65, 49, 65, 45, '153@16'],
  ['Bayleef', 'Grass', 60, 62, 80, 63, 80, 60, '154@32'],
  ['Meganium', 'Grass', 80, 82, 100, 83, 100, 80],
  ['Cyndaquil', 'Fire', 39, 52, 43, 60, 50, 65, '156@14'],
  ['Quilava', 'Fire', 58, 64, 58, 80, 65, 80, '157@36'],
  ['Typhlosion', 'Fire', 78, 84, 78, 109, 85, 100],
  ['Totodile', 'Water', 50, 65, 64, 44, 48, 43, '159@18'],
  ['Croconaw', 'Water', 65, 80, 80, 59, 63, 58, '160@30'],
  ['Feraligatr', 'Water', 85, 105, 100, 79, 83, 78],
  ['Sentret', 'Normal', 35, 46, 34, 35, 45, 20, '162@15'],
  ['Furret', 'Normal', 85, 76, 64, 45, 55, 90],
  ['Hoothoot', 'Normal/Flying', 60, 30, 30, 36, 56, 50, '164@20'],
  ['Noctowl', 'Normal/Flying', 100, 50, 50, 86, 96, 70],
  ['Ledyba', 'Bug/Flying', 40, 20, 30, 40, 80, 55, '166@18'],
  ['Ledian', 'Bug/Flying', 55, 35, 50, 55, 110, 85],
  ['Spinarak', 'Bug/Poison', 40, 60, 40, 40, 40, 30, '168@22'],
  ['Ariados', 'Bug/Poison', 70, 90, 70, 60, 70, 40],
  ['Crobat', 'Poison/Flying', 85, 90, 80, 70, 80, 130],
  ['Chinchou', 'Water/Electric', 75, 38, 38, 56, 56, 67, '171@27'],
  ['Lanturn', 'Water/Electric', 125, 58, 58, 76, 76, 67],
  ['Pichu', 'Electric', 20, 40, 15, 35, 35, 60, '25@15'],
  ['Cleffa', 'Fairy', 50, 25, 28, 45, 55, 15, '35@15'],
  ['Igglybuff', 'Normal/Fairy', 90, 30, 15, 40, 20, 15, '39@15'],
  ['Togepi', 'Fairy', 35, 20, 65, 40, 65, 20, '176@25'],
  ['Togetic', 'Fairy/Flying', 55, 40, 85, 80, 105, 40, '468@Shiny Stone'],
  ['Natu', 'Psychic/Flying', 40, 50, 45, 70, 45, 70, '178@25'],
  ['Xatu', 'Psychic/Flying', 65, 75, 70, 95, 70, 95],
  ['Mareep', 'Electric', 55, 40, 40, 65, 45, 35, '180@15'],
  ['Flaaffy', 'Electric', 70, 55, 55, 80, 60, 45, '181@30'],
  ['Ampharos', 'Electric', 90, 75, 85, 115, 90, 55],
  ['Bellossom', 'Grass', 75, 80, 95, 90, 100, 50],
  ['Marill', 'Water/Fairy', 70, 20, 50, 20, 50, 40, '184@18'],
  ['Azumarill', 'Water/Fairy', 100, 50, 80, 60, 80, 50],
  ['Sudowoodo', 'Rock', 70, 100, 115, 30, 65, 30],
  ['Politoed', 'Water', 90, 75, 75, 90, 100, 70],
  ['Hoppip', 'Grass/Flying', 35, 35, 40, 35, 55, 50, '188@18'],
  ['Skiploom', 'Grass/Flying', 55, 45, 50, 45, 65, 80, '189@27'],
  ['Jumpluff', 'Grass/Flying', 75, 55, 70, 55, 95, 110],
  ['Aipom', 'Normal', 55, 70, 55, 40, 55, 85, '424@32'],
  ['Sunkern', 'Grass', 30, 30, 30, 30, 30, 30, '192@Sun Stone'],
  ['Sunflora', 'Grass', 75, 75, 55, 105, 85, 30],
  ['Yanma', 'Bug/Flying', 65, 65, 45, 75, 45, 95, '469@33'],
  ['Wooper', 'Water/Ground', 55, 45, 45, 25, 25, 15, '195@20'],
  ['Quagsire', 'Water/Ground', 95, 85, 85, 65, 65, 35],
  ['Espeon', 'Psychic', 65, 65, 60, 130, 95, 110],
  ['Umbreon', 'Dark', 95, 65, 110, 60, 130, 65],
  ['Murkrow', 'Dark/Flying', 60, 85, 42, 85, 42, 91, '430@Dusk Stone'],
  ['Slowking', 'Water/Psychic', 95, 75, 80, 100, 110, 30],
  ['Misdreavus', 'Ghost', 60, 60, 60, 85, 85, 85, '429@Dusk Stone'],
  ['Unown', 'Psychic', 48, 72, 48, 72, 48, 48],
  ['Wobbuffet', 'Psychic', 190, 33, 58, 33, 58, 33],
  ['Girafarig', 'Normal/Psychic', 70, 80, 65, 90, 65, 85],
  ['Pineco', 'Bug', 50, 65, 90, 35, 35, 15, '205@31'],
  ['Forretress', 'Bug/Steel', 75, 90, 140, 60, 60, 40],
  ['Dunsparce', 'Normal', 100, 70, 70, 65, 65, 45],
  ['Gligar', 'Ground/Flying', 65, 75, 105, 35, 65, 85, '472@Razor Fang'],
  ['Steelix', 'Steel/Ground', 75, 85, 200, 55, 65, 30],
  ['Snubbull', 'Fairy', 60, 80, 50, 40, 40, 30, '210@23'],
  ['Granbull', 'Fairy', 90, 120, 75, 60, 60, 45],
  ['Qwilfish', 'Water/Poison', 65, 95, 85, 55, 55, 85],
  ['Scizor', 'Bug/Steel', 70, 130, 100, 55, 80, 65],
  ['Shuckle', 'Bug/Rock', 20, 10, 230, 10, 230, 5],
  ['Heracross', 'Bug/Fighting', 80, 125, 75, 40, 95, 85],
  ['Sneasel', 'Dark/Ice', 55, 95, 55, 35, 75, 115, '461@Razor Claw'],
  ['Teddiursa', 'Normal', 60, 80, 50, 50, 50, 40, '217@30'],
  ['Ursaring', 'Normal', 90, 130, 75, 75, 75, 55],
  ['Slugma', 'Fire', 40, 40, 40, 70, 40, 20, '219@38'],
  ['Magcargo', 'Fire/Rock', 60, 50, 120, 90, 80, 30],
  ['Swinub', 'Ice/Ground', 50, 50, 40, 30, 30, 50, '221@33'],
  ['Piloswine', 'Ice/Ground', 100, 100, 80, 60, 60, 50, '473@40'],
  ['Corsola', 'Water/Rock', 65, 55, 95, 65, 95, 35],
  ['Remoraid', 'Water', 35, 65, 35, 65, 35, 65, '224@25'],
  ['Octillery', 'Water', 75, 105, 75, 105, 75, 45],
  ['Delibird', 'Ice/Flying', 45, 55, 45, 65, 45, 75],
  ['Mantine', 'Water/Flying', 85, 40, 70, 80, 140, 70],
  ['Skarmory', 'Steel/Flying', 65, 80, 140, 40, 70, 70],
  ['Houndour', 'Dark/Fire', 45, 60, 30, 80, 50, 65, '229@24'],
  ['Houndoom', 'Dark/Fire', 75, 90, 50, 110, 80, 95],
  ['Kingdra', 'Water/Dragon', 75, 95, 95, 95, 95, 85],
  ['Phanpy', 'Ground', 90, 60, 60, 40, 40, 40, '232@25'],
  ['Donphan', 'Ground', 90, 120, 120, 60, 60, 50],
  ['Porygon2', 'Normal', 85, 80, 90, 105, 95, 60, '474@Dubious Disc'],
  ['Stantler', 'Normal', 73, 95, 62, 85, 65, 85],
  ['Smeargle', 'Normal', 55, 20, 35, 20, 45, 75],
  ['Tyrogue', 'Fighting', 35, 35, 35, 35, 35, 35, '106@20 atk>def,107@20 atk<def,237@20 atk=def'],
  ['Hitmontop', 'Fighting', 50, 95, 95, 35, 110, 70],
  ['Smoochum', 'Ice/Psychic', 45, 30, 15, 85, 65, 65, '124@30'],
  ['Elekid', 'Electric', 45, 63, 37, 65, 55, 95, '125@30'],
  ['Magby', 'Fire', 45, 75, 37, 70, 55, 83, '126@30'],
  ['Miltank', 'Normal', 95, 80, 105, 40, 70, 100],
  ['Blissey', 'Normal', 255, 10, 10, 75, 135, 55],
  ['Raikou', 'Electric', 90, 85, 75, 115, 100, 115],
  ['Entei', 'Fire', 115, 115, 85, 90, 75, 100],
  ['Suicune', 'Water', 100, 75, 115, 90, 115, 85],
  ['Larvitar', 'Rock/Ground', 50, 64, 50, 45, 50, 41, '247@30'],
  ['Pupitar', 'Rock/Ground', 70, 84, 70, 65, 70, 51, '248@55'],
  ['Tyranitar', 'Rock/Dark', 100, 134, 110, 95, 100, 61],
  ['Lugia', 'Psychic/Flying', 106, 90, 130, 90, 154, 110],
  ['Ho-Oh', 'Fire/Flying', 106, 130, 90, 110, 154, 90],
  ['Celebi', 'Psychic/Grass', 100, 100, 100, 100, 100, 100],
  ['Treecko', 'Grass', 40, 45, 35, 65, 55, 70, '253@16'],
  ['Grovyle', 'Grass', 50, 65, 45, 85, 65, 95, '254@36'],
  ['Sceptile', 'Grass', 70, 85, 65, 105, 85, 120],
  ['Torchic', 'Fire', 45, 60, 40, 70, 50, 45, '256@16'],
  ['Combusken', 'Fire/Fighting', 60, 85, 60, 85, 60, 55, '257@36'],
  ['Blaziken', 'Fire/Fighting', 80, 120, 70, 110, 70, 80],
  ['Mudkip', 'Water', 50, 70, 50, 50, 50, 40, '259@16'],
  ['Marshtomp', 'Water/Ground', 70, 85, 70, 60, 70, 50, '260@36'],
  ['Swampert', 'Water/Ground', 100, 110, 90, 85, 90, 60],
  ['Poochyena', 'Dark', 35, 55, 35, 30, 30, 35, '262@18'],
  ['Mightyena', 'Dark', 70, 90, 70, 60, 60, 70],
  ['Zigzagoon', 'Normal', 38, 30, 41, 30, 41, 60, '264@20'],
  ['Linoone', 'Normal', 78, 70, 61, 50, 61, 100],
  ['Wurmple', 'Bug', 45, 45, 35, 20, 30, 20, '266@7 half1,268@7 half2'],
  ['Silcoon', 'Bug', 50, 35, 55, 25, 25, 15, '267@10'],
  ['Beautifly', 'Bug/Flying', 60, 70, 50, 100, 50, 65],
  ['Cascoon', 'Bug', 50, 35, 55, 25, 25, 15, '269@10'],
  ['Dustox', 'Bug/Poison', 60, 50, 70, 50, 90, 65],
  ['Lotad', 'Water/Grass', 40, 30, 30, 40, 50, 30, '271@14'],
  ['Lombre', 'Water/Grass', 60, 50, 50, 60, 70, 50, '272@Water Stone'],
  ['Ludicolo', 'Water/Grass', 80, 70, 70, 90, 100, 70],
  ['Seedot', 'Grass', 40, 40, 50, 30, 30, 30, '274@14'],
  ['Nuzleaf', 'Grass/Dark', 70, 70, 40, 60, 40, 60, '275@Leaf Stone'],
  ['Shiftry', 'Grass/Dark', 90, 100, 60, 90, 60, 80],
  ['Taillow', 'Normal/Flying', 40, 55, 30, 30, 30, 85, '277@22'],
  ['Swellow', 'Normal/Flying', 60, 85, 60, 75, 50, 125],
  ['Wingull', 'Water/Flying', 40, 30, 30, 55, 30, 85, '279@25'],
  ['Pelipper', 'Water/Flying', 60, 50, 100, 95, 70, 65],
  ['Ralts', 'Psychic/Fairy', 28, 25, 25, 45, 35, 40, '281@20'],
  ['Kirlia', 'Psychic/Fairy', 38, 35, 35, 65, 55, 50, '282@30,475@Dawn Stone male'],
  ['Gardevoir', 'Psychic/Fairy', 68, 65, 65, 125, 115, 80],
  ['Surskit', 'Bug/Water', 40, 30, 32, 50, 52, 65, '284@22'],
  ['Masquerain', 'Bug/Flying', 70, 60, 62, 100, 82, 80],
  ['Shroomish', 'Grass', 60, 40, 60, 40, 60, 35, '286@23'],
  ['Breloom', 'Grass/Fighting', 60, 130, 80, 60, 60, 70],
  ['Slakoth', 'Normal', 60, 60, 60, 35, 35, 30, '288@18'],
  ['Vigoroth', 'Normal', 80, 80, 80, 55, 55, 90, '289@36'],
  ['Slaking', 'Normal', 150, 160, 100, 95, 65, 100],
  ['Nincada', 'Bug/Ground', 31, 45, 90, 30, 30, 40, '291@20,292@20 extra'],
  ['Ninjask', 'Bug/Flying', 61, 90, 45, 50, 50, 160],
  ['Shedinja', 'Bug/Ghost', 1, 90, 45, 30, 30, 40],
  ['Whismur', 'Normal', 64, 51, 23, 51, 23, 28, '294@20'],
  ['Loudred', 'Normal', 84, 71, 43, 71, 43, 48, '295@40'],
  ['Exploud', 'Normal', 104, 91, 63, 91, 73, 68],
  ['Makuhita', 'Fighting', 72, 60, 30, 20, 30, 25, '297@24'],
  ['Hariyama', 'Fighting', 144, 120, 60, 40, 60, 50],
  ['Azurill', 'Normal/Fairy', 50, 20, 40, 20, 40, 20, '183@15'],
  ['Nosepass', 'Rock', 30, 45, 135, 45, 90, 30, '476@Thunder Stone'],
  ['Skitty', 'Normal', 50, 45, 45, 35, 35, 50, '301@Moon Stone'],
  ['Delcatty', 'Normal', 70, 65, 65, 55, 55, 90],
  ['Sableye', 'Dark/Ghost', 50, 75, 75, 65, 65, 50],
  ['Mawile', 'Steel/Fairy', 50, 85, 85, 55, 55, 50],
  ['Aron', 'Steel/Rock', 50, 70, 100, 40, 40, 30, '305@32'],
  ['Lairon', 'Steel/Rock', 60, 90, 140, 50, 50, 40, '306@42'],
  ['Aggron', 'Steel/Rock', 70, 110, 180, 60, 60, 50],
  ['Meditite', 'Fighting/Psychic', 30, 40, 55, 40, 55, 60, '308@37'],
  ['Medicham', 'Fighting/Psychic', 60, 60, 75, 60, 75, 80],
  ['Electrike', 'Electric', 40, 45, 40, 65, 40, 65, '310@26'],
  ['Manectric', 'Electric', 70, 75, 60, 105, 60, 105],
  ['Plusle', 'Electric', 60, 50, 40, 85, 75, 95],
  ['Minun', 'Electric', 60, 40, 50, 75, 85, 95],
  ['Volbeat', 'Bug', 65, 73, 75, 47, 85, 85],
  ['Illumise', 'Bug', 65, 47, 75, 73, 85, 85],
  ['Roselia', 'Grass/Poison', 50, 60, 45, 100, 80, 65, '407@Shiny Stone'],
  ['Gulpin', 'Poison', 70, 43, 53, 43, 53, 40, '317@26'],
  ['Swalot', 'Poison', 100, 73, 83, 73, 83, 55],
  ['Carvanha', 'Water/Dark', 45, 90, 20, 65, 20, 65, '319@30'],
  ['Sharpedo', 'Water/Dark', 70, 120, 40, 95, 40, 95],
  ['Wailmer', 'Water', 130, 70, 35, 70, 35, 60, '321@40'],
  ['Wailord', 'Water', 170, 90, 45, 90, 45, 60],
  ['Numel', 'Fire/Ground', 60, 60, 40, 65, 45, 35, '323@33'],
  ['Camerupt', 'Fire/Ground', 70, 100, 70, 105, 75, 40],
  ['Torkoal', 'Fire', 70, 85, 140, 85, 70, 20],
  ['Spoink', 'Psychic', 60, 25, 35, 70, 80, 60, '326@32'],
  ['Grumpig', 'Psychic', 80, 45, 65, 90, 110, 80],
  ['Spinda', 'Normal', 60, 60, 60, 60, 60, 60],
  ['Trapinch', 'Ground', 45, 100, 45, 45, 45, 10, '329@35'],
  ['Vibrava', 'Ground/Dragon', 50, 70, 50, 50, 50, 70, '330@45'],
  ['Flygon', 'Ground/Dragon', 80, 100, 80, 80, 80, 100],
  ['Cacnea', 'Grass', 50, 85, 40, 85, 40, 35, '332@32'],
  ['Cacturne', 'Grass/Dark', 70, 115, 60, 115, 60, 55],
  ['Swablu', 'Normal/Flying', 45, 40, 60, 40, 75, 50, '334@35'],
  ['Altaria', 'Dragon/Flying', 75, 70, 90, 70, 105, 80],
  ['Zangoose', 'Normal', 73, 115, 60, 60, 60, 90],
  ['Seviper', 'Poison', 73, 100, 60, 100, 60, 65],
  ['Lunatone', 'Rock/Psychic', 90, 55, 65, 95, 85, 70],
  ['Solrock', 'Rock/Psychic', 90, 95, 85, 55, 65, 70],
  ['Barboach', 'Water/Ground', 50, 48, 43, 46, 41, 60, '340@30'],
  ['Whiscash', 'Water/Ground', 110, 78, 73, 76, 71, 60],
  ['Corphish', 'Water', 43, 80, 65, 50, 35, 35, '342@30'],
  ['Crawdaunt', 'Water/Dark', 63, 120, 85, 90, 55, 55],
  ['Baltoy', 'Ground/Psychic', 40, 40, 55, 40, 70, 55, '344@36'],
  ['Claydol', 'Ground/Psychic', 60, 70, 105, 70, 120, 75],
  ['Lileep', 'Rock/Grass', 66, 41, 77, 61, 87, 23, '346@40'],
  ['Cradily', 'Rock/Grass', 86, 81, 97, 81, 107, 43],
  ['Anorith', 'Rock/Bug', 45, 95, 50, 40, 50, 75, '348@40'],
  ['Armaldo', 'Rock/Bug', 75, 125, 100, 70, 80, 45],
  ['Feebas', 'Water', 20, 15, 20, 10, 55, 80, '350@Prism Scale'],
  ['Milotic', 'Water', 95, 60, 79, 100, 125, 81],
  ['Castform', 'Normal', 70, 70, 70, 70, 70, 70],
  ['Kecleon', 'Normal', 60, 90, 70, 60, 120, 40],
  ['Shuppet', 'Ghost', 44, 75, 35, 63, 33, 45, '354@37'],
  ['Banette', 'Ghost', 64, 115, 65, 83, 63, 65],
  ['Duskull', 'Ghost', 20, 40, 90, 30, 90, 25, '356@37'],
  ['Dusclops', 'Ghost', 40, 70, 130, 60, 130, 25, '477@Reaper Cloth'],
  ['Tropius', 'Grass/Flying', 99, 68, 83, 72, 87, 51],
  ['Chimecho', 'Psychic', 75, 50, 80, 95, 90, 65],
  ['Absol', 'Dark', 65, 130, 60, 75, 60, 75],
  ['Wynaut', 'Psychic', 95, 23, 48, 23, 48, 23, '202@15'],
  ['Snorunt', 'Ice', 50, 50, 50, 50, 50, 50, '362@42,478@Dawn Stone female'],
  ['Glalie', 'Ice', 80, 80, 80, 80, 80, 80],
  ['Spheal', 'Ice/Water', 70, 40, 50, 55, 50, 25, '364@32'],
  ['Sealeo', 'Ice/Water', 90, 60, 70, 75, 70, 45, '365@44'],
  ['Walrein', 'Ice/Water', 110, 80, 90, 95, 90, 65],
  ['Clamperl', 'Water', 35, 64, 85, 74, 55, 32, '367@Deep Sea Tooth,368@Deep Sea Scale'],
  ['Huntail', 'Water', 55, 104, 105, 94, 75, 52],
  ['Gorebyss', 'Water', 55, 84, 105, 114, 75, 52],
  ['Relicanth', 'Water/Rock', 100, 90, 130, 45, 65, 55],
  ['Luvdisc', 'Water', 43, 30, 55, 40, 65, 97],
  ['Bagon', 'Dragon', 45, 75, 60, 40, 30, 50, '372@30'],
  ['Shelgon', 'Dragon', 65, 95, 100, 60, 50, 50, '373@50'],
  ['Salamence', 'Dragon/Flying', 95, 135, 80, 110, 80, 100],
  ['Beldum', 'Steel/Psychic', 40, 55, 80, 35, 60, 30, '375@20'],
  ['Metang', 'Steel/Psychic', 60, 75, 100, 55, 80, 50, '376@45'],
  ['Metagross', 'Steel/Psychic', 80, 135, 130, 95, 90, 70],
  ['Regirock', 'Rock', 80, 100, 200, 50, 100, 50],
  ['Regice', 'Ice', 80, 50, 100, 100, 200, 50],
  ['Registeel', 'Steel', 80, 75, 150, 75, 150, 50],
  ['Latias', 'Dragon/Psychic', 80, 80, 90, 110, 130, 110],
  ['Latios', 'Dragon/Psychic', 80, 90, 80, 130, 110, 110],
  ['Kyogre', 'Water', 100, 100, 90, 150, 140, 90],
  ['Groudon', 'Ground', 100, 150, 140, 100, 90, 90],
  ['Rayquaza', 'Dragon/Flying', 105, 150, 90, 150, 90, 95],
  ['Jirachi', 'Steel/Psychic', 100, 100, 100, 100, 100, 100],
  ['Deoxys', 'Psychic', 50, 150, 50, 150, 50, 150],
  ['Turtwig', 'Grass', 55, 68, 64, 45, 55, 31, '388@18'],
  ['Grotle', 'Grass', 75, 89, 85, 55, 65, 36, '389@32'],
  ['Torterra', 'Grass/Ground', 95, 109, 105, 75, 85, 56],
  ['Chimchar', 'Fire', 44, 58, 44, 58, 44, 61, '391@14'],
  ['Monferno', 'Fire/Fighting', 64, 78, 52, 78, 52, 81, '392@36'],
  ['Infernape', 'Fire/Fighting', 76, 104, 71, 104, 71, 108],
  ['Piplup', 'Water', 53, 51, 53, 61, 56, 40, '394@16'],
  ['Prinplup', 'Water', 64, 66, 68, 81, 76, 50, '395@36'],
  ['Empoleon', 'Water/Steel', 84, 86, 88, 111, 101, 60],
  ['Starly', 'Normal/Flying', 40, 55, 30, 30, 30, 60, '397@14'],
  ['Staravia', 'Normal/Flying', 55, 75, 50, 40, 40, 80, '398@34'],
  ['Staraptor', 'Normal/Flying', 85, 120, 70, 50, 60, 100],
  ['Bidoof', 'Normal', 59, 45, 40, 35, 40, 31, '400@15'],
  ['Bibarel', 'Normal/Water', 79, 85, 60, 55, 60, 71],
  ['Kricketot', 'Bug', 37, 25, 41, 25, 41, 25, '402@10'],
  ['Kricketune', 'Bug', 77, 85, 51, 55, 51, 65],
  ['Shinx', 'Electric', 45, 65, 34, 40, 34, 45, '404@15'],
  ['Luxio', 'Electric', 60, 85, 49, 60, 49, 60, '405@30'],
  ['Luxray', 'Electric', 80, 120, 79, 95, 79, 70],
  ['Budew', 'Grass/Poison', 40, 30, 35, 50, 70, 55, '315@15'],
  ['Roserade', 'Grass/Poison', 60, 70, 65, 125, 105, 90],
  ['Cranidos', 'Rock', 67, 125, 40, 30, 30, 58, '409@30'],
  ['Rampardos', 'Rock', 97, 165, 60, 65, 50, 58],
  ['Shieldon', 'Rock/Steel', 30, 42, 118, 42, 88, 30, '411@30'],
  ['Bastiodon', 'Rock/Steel', 60, 52, 168, 47, 138, 30],
  ['Burmy', 'Bug', 40, 29, 45, 29, 45, 36, '413@20 female,414@20 male'],
  ['Wormadam', 'Bug/Grass', 60, 59, 85, 79, 105, 36],
  ['Mothim', 'Bug/Flying', 70, 94, 50, 94, 50, 66],
  ['Combee', 'Bug/Flying', 30, 30, 42, 30, 42, 70, '416@21 female'],
  ['Vespiquen', 'Bug/Flying', 70, 80, 102, 80, 102, 40],
  ['Pachirisu', 'Electric', 60, 45, 70, 45, 90, 95],
  ['Buizel', 'Water', 55, 65, 35, 60, 30, 85, '419@26'],
  ['Floatzel', 'Water', 85, 105, 55, 85, 50, 115],
  ['Cherubi', 'Grass', 45, 35, 45, 62, 53, 35, '421@25'],
  ['Cherrim', 'Grass', 70, 60, 70, 87, 78, 85],
  ['Shellos', 'Water', 76, 48, 48, 57, 62, 34, '423@30'],
  ['Gastrodon', 'Water/Ground', 111, 83, 68, 92, 82, 39],
  ['Ambipom', 'Normal', 75, 100, 66, 60, 66, 115],
  ['Drifloon', 'Ghost/Flying', 90, 50, 34, 60, 44, 70, '426@28'],
  ['Drifblim', 'Ghost/Flying', 150, 80, 44, 90, 54, 80],
  ['Buneary', 'Normal', 55, 66, 44, 44, 56, 85, '428@28'],
  ['Lopunny', 'Normal', 65, 76, 84, 54, 96, 105],
  ['Mismagius', 'Ghost', 60, 60, 60, 105, 105, 105],
  ['Honchkrow', 'Dark/Flying', 100, 125, 52, 105, 52, 71],
  ['Glameow', 'Normal', 49, 55, 42, 42, 37, 85, '432@38'],
  ['Purugly', 'Normal', 71, 82, 64, 64, 59, 112],
  ['Chingling', 'Psychic', 45, 30, 50, 65, 50, 45, '358@20'],
  ['Stunky', 'Poison/Dark', 63, 63, 47, 41, 41, 74, '435@34'],
  ['Skuntank', 'Poison/Dark', 103, 93, 67, 71, 61, 84],
  ['Bronzor', 'Steel/Psychic', 57, 24, 86, 24, 86, 23, '437@33'],
  ['Bronzong', 'Steel/Psychic', 67, 89, 116, 79, 116, 33],
  ['Bonsly', 'Rock', 50, 80, 95, 10, 45, 10, '185@15'],
  ['Mime Jr.', 'Psychic/Fairy', 20, 25, 45, 70, 90, 60, '122@18'],
  ['Happiny', 'Normal', 100, 5, 5, 15, 65, 30, '113@15'],
  ['Chatot', 'Normal/Flying', 76, 65, 45, 92, 42, 91],
  ['Spiritomb', 'Ghost/Dark', 50, 92, 108, 92, 108, 35],
  ['Gible', 'Dragon/Ground', 58, 70, 45, 40, 45, 42, '444@24'],
  ['Gabite', 'Dragon/Ground', 68, 90, 65, 50, 55, 82, '445@48'],
  ['Garchomp', 'Dragon/Ground', 108, 130, 95, 80, 85, 102],
  ['Munchlax', 'Normal', 135, 85, 40, 40, 85, 5, '143@30'],
  ['Riolu', 'Fighting', 40, 70, 40, 35, 40, 60, '448@28'],
  ['Lucario', 'Fighting/Steel', 70, 110, 70, 115, 70, 90],
  ['Hippopotas', 'Ground', 68, 72, 78, 38, 42, 32, '450@34'],
  ['Hippowdon', 'Ground', 108, 112, 118, 68, 72, 47],
  ['Skorupi', 'Poison/Bug', 40, 50, 90, 30, 55, 65, '452@40'],
  ['Drapion', 'Poison/Dark', 70, 90, 110, 60, 75, 95],
  ['Croagunk', 'Poison/Fighting', 48, 61, 40, 61, 40, 50, '454@37'],
  ['Toxicroak', 'Poison/Fighting', 83, 106, 65, 86, 65, 85],
  ['Carnivine', 'Grass', 74, 100, 72, 90, 72, 46],
  ['Finneon', 'Water', 49, 49, 56, 49, 61, 66, '457@31'],
  ['Lumineon', 'Water', 69, 69, 76, 69, 86, 91],
  ['Mantyke', 'Water/Flying', 45, 20, 50, 60, 120, 50, '226@25'],
  ['Snover', 'Grass/Ice', 60, 62, 50, 62, 60, 40, '460@40'],
  ['Abomasnow', 'Grass/Ice', 90, 92, 75, 92, 85, 60],
  ['Weavile', 'Dark/Ice', 70, 120, 65, 45, 85, 125],
  ['Magnezone', 'Electric/Steel', 70, 70, 115, 130, 90, 60],
  ['Lickilicky', 'Normal', 110, 85, 95, 80, 95, 50],
  ['Rhyperior', 'Ground/Rock', 115, 140, 130, 55, 55, 40],
  ['Tangrowth', 'Grass', 100, 100, 125, 110, 50, 50],
  ['Electivire', 'Electric', 75, 123, 67, 95, 85, 95],
  ['Magmortar', 'Fire', 75, 95, 67, 125, 95, 83],
  ['Togekiss', 'Fairy/Flying', 85, 50, 95, 120, 115, 80],
  ['Yanmega', 'Bug/Flying', 86, 76, 86, 116, 56, 95],
  ['Leafeon', 'Grass', 65, 110, 130, 60, 65, 95],
  ['Glaceon', 'Ice', 65, 60, 110, 130, 95, 65],
  ['Gliscor', 'Ground/Flying', 75, 95, 125, 45, 75, 95],
  ['Mamoswine', 'Ice/Ground', 110, 130, 80, 70, 60, 80],
  ['Porygon-Z', 'Normal', 85, 80, 70, 135, 75, 90],
  ['Gallade', 'Psychic/Fighting', 68, 125, 65, 65, 115, 80],
  ['Probopass', 'Rock/Steel', 60, 55, 145, 75, 150, 40],
  ['Dusknoir', 'Ghost', 45, 100, 135, 65, 135, 45],
  ['Froslass', 'Ice/Ghost', 70, 80, 70, 80, 70, 110],
  ['Rotom', 'Electric/Ghost', 50, 50, 77, 95, 77, 91],
  ['Uxie', 'Psychic', 75, 75, 130, 75, 130, 95],
  ['Mesprit', 'Psychic', 80, 105, 105, 105, 105, 80],
  ['Azelf', 'Psychic', 75, 125, 70, 125, 70, 115],
  ['Dialga', 'Steel/Dragon', 100, 120, 120, 150, 100, 90],
  ['Palkia', 'Water/Dragon', 90, 120, 100, 150, 120, 100],
  ['Heatran', 'Fire/Steel', 91, 90, 106, 130, 106, 77],
  ['Regigigas', 'Normal', 110, 160, 110, 80, 110, 100],
  ['Giratina', 'Ghost/Dragon', 150, 100, 120, 100, 120, 90],
  ['Cresselia', 'Psychic', 120, 70, 110, 75, 120, 85],
  ['Phione', 'Water', 80, 80, 80, 80, 80, 80],
  ['Manaphy', 'Water', 100, 100, 100, 100, 100, 100],
  ['Darkrai', 'Dark', 70, 90, 90, 135, 90, 125],
  ['Shaymin', 'Grass', 100, 100, 100, 100, 100, 100],
  ['Arceus', 'Normal', 120, 120, 120, 120, 120, 120],
  ['Victini', 'Psychic/Fire', 100, 100, 100, 100, 100, 100],
  ['Snivy', 'Grass', 45, 45, 55, 45, 55, 63, '496@17'],
  ['Servine', 'Grass', 60, 60, 75, 60, 75, 83, '497@36'],
  ['Serperior', 'Grass', 75, 75, 95, 75, 95, 113],
  ['Tepig', 'Fire', 65, 63, 45, 45, 45, 45, '499@17'],
  ['Pignite', 'Fire/Fighting', 90, 93, 55, 70, 55, 55, '500@36'],
  ['Emboar', 'Fire/Fighting', 110, 123, 65, 100, 65, 65],
  ['Oshawott', 'Water', 55, 55, 45, 63, 45, 45, '502@17'],
  ['Dewott', 'Water', 75, 75, 60, 83, 60, 60, '503@36'],
  ['Samurott', 'Water', 95, 100, 85, 108, 70, 70],
  ['Patrat', 'Normal', 45, 55, 39, 35, 39, 42, '505@20'],
  ['Watchog', 'Normal', 60, 85, 69, 60, 69, 77],
  ['Lillipup', 'Normal', 45, 60, 45, 25, 45, 55, '507@16'],
  ['Herdier', 'Normal', 65, 80, 65, 35, 65, 60, '508@32'],
  ['Stoutland', 'Normal', 85, 110, 90, 45, 90, 80],
  ['Purrloin', 'Dark', 41, 50, 37, 50, 37, 66, '510@20'],
  ['Liepard', 'Dark', 64, 88, 50, 88, 50, 106],
  ['Pansage', 'Grass', 50, 53, 48, 53, 48, 64, '512@Leaf Stone'],
  ['Simisage', 'Grass', 75, 98, 63, 98, 63, 101],
  ['Pansear', 'Fire', 50, 53, 48, 53, 48, 64, '514@Fire Stone'],
  ['Simisear', 'Fire', 75, 98, 63, 98, 63, 101],
  ['Panpour', 'Water', 50, 53, 48, 53, 48, 64, '516@Water Stone'],
  ['Simipour', 'Water', 75, 98, 63, 98, 63, 101],
  ['Munna', 'Psychic', 76, 25, 45, 67, 55, 24, '518@Moon Stone'],
  ['Musharna', 'Psychic', 116, 55, 85, 107, 95, 29],
  ['Pidove', 'Normal/Flying', 50, 55, 50, 36, 30, 43, '520@21'],
  ['Tranquill', 'Normal/Flying', 62, 77, 62, 50, 42, 65, '521@32'],
  ['Unfezant', 'Normal/Flying', 80, 115, 80, 65, 55, 93],
  ['Blitzle', 'Electric', 45, 60, 32, 50, 32, 76, '523@27'],
  ['Zebstrika', 'Electric', 75, 100, 63, 80, 63, 116],
  ['Roggenrola', 'Rock', 55, 75, 85, 25, 25, 15, '525@25'],
  ['Boldore', 'Rock', 70, 105, 105, 50, 40, 20, '526@40'],
  ['Gigalith', 'Rock', 85, 135, 130, 60, 80, 25],
  ['Woobat', 'Psychic/Flying', 65, 45, 43, 55, 43, 72, '528@25'],
  ['Swoobat', 'Psychic/Flying', 67, 57, 55, 77, 55, 114],
  ['Drilbur', 'Ground', 60, 85, 40, 30, 45, 68, '530@31'],
  ['Excadrill', 'Ground/Steel', 110, 135, 60, 50, 65, 88],
  ['Audino', 'Normal', 103, 60, 86, 60, 86, 50],
  ['Timburr', 'Fighting', 75, 80, 55, 25, 35, 35, '533@25'],
  ['Gurdurr', 'Fighting', 85, 105, 85, 40, 50, 40, '534@40'],
  ['Conkeldurr', 'Fighting', 105, 140, 95, 55, 65, 45],
  ['Tympole', 'Water', 50, 50, 40, 50, 40, 64, '536@25'],
  ['Palpitoad', 'Water/Ground', 75, 65, 55, 65, 55, 69, '537@36'],
  ['Seismitoad', 'Water/Ground', 105, 95, 75, 85, 75, 74],
  ['Throh', 'Fighting', 120, 100, 85, 30, 85, 45],
  ['Sawk', 'Fighting', 75, 125, 75, 30, 75, 85],
  ['Sewaddle', 'Bug/Grass', 45, 53, 70, 40, 60, 42, '541@20'],
  ['Swadloon', 'Bug/Grass', 55, 63, 90, 50, 80, 42, '542@24'],
  ['Leavanny', 'Bug/Grass', 75, 103, 80, 70, 80, 92],
  ['Venipede', 'Bug/Poison', 30, 45, 59, 30, 39, 57, '544@22'],
  ['Whirlipede', 'Bug/Poison', 40, 55, 99, 40, 79, 47, '545@30'],
  ['Scolipede', 'Bug/Poison', 60, 100, 89, 55, 69, 112],
  ['Cottonee', 'Grass/Fairy', 40, 27, 60, 37, 50, 66, '547@Sun Stone'],
  ['Whimsicott', 'Grass/Fairy', 60, 67, 85, 77, 75, 116],
  ['Petilil', 'Grass', 45, 35, 50, 70, 50, 30, '549@Sun Stone'],
  ['Lilligant', 'Grass', 70, 60, 75, 110, 75, 90],
  ['Basculin', 'Water', 70, 92, 65, 80, 55, 98],
  ['Sandile', 'Ground/Dark', 50, 72, 35, 35, 35, 65, '552@29'],
  ['Krokorok', 'Ground/Dark', 60, 82, 45, 45, 45, 74, '553@40'],
  ['Krookodile', 'Ground/Dark', 95, 117, 80, 65, 70, 92],
  ['Darumaka', 'Fire', 70, 90, 45, 15, 45, 50, '555@35'],
  ['Darmanitan', 'Fire', 105, 140, 55, 30, 55, 95],
  ['Maractus', 'Grass', 75, 86, 67, 106, 67, 60],
  ['Dwebble', 'Bug/Rock', 50, 65, 85, 35, 35, 55, '558@34'],
  ['Crustle', 'Bug/Rock', 70, 105, 125, 65, 75, 45],
  ['Scraggy', 'Dark/Fighting', 50, 75, 70, 35, 70, 48, '560@39'],
  ['Scrafty', 'Dark/Fighting', 65, 90, 115, 45, 115, 58],
  ['Sigilyph', 'Psychic/Flying', 72, 58, 80, 103, 80, 97],
  ['Yamask', 'Ghost', 38, 30, 85, 55, 65, 30, '563@34'],
  ['Cofagrigus', 'Ghost', 58, 50, 145, 95, 105, 30],
  ['Tirtouga', 'Water/Rock', 54, 78, 103, 53, 45, 22, '565@37'],
  ['Carracosta', 'Water/Rock', 74, 108, 133, 83, 65, 32],
  ['Archen', 'Rock/Flying', 55, 112, 45, 74, 45, 70, '567@37'],
  ['Archeops', 'Rock/Flying', 75, 140, 65, 112, 65, 110],
  ['Trubbish', 'Poison', 50, 50, 62, 40, 62, 65, '569@36'],
  ['Garbodor', 'Poison', 80, 95, 82, 60, 82, 75],
  ['Zorua', 'Dark', 40, 65, 40, 80, 40, 65, '571@30'],
  ['Zoroark', 'Dark', 60, 105, 60, 120, 60, 105],
  ['Minccino', 'Normal', 55, 50, 40, 40, 40, 75, '573@Shiny Stone'],
  ['Cinccino', 'Normal', 75, 95, 60, 65, 60, 115],
  ['Gothita', 'Psychic', 45, 30, 50, 55, 65, 45, '575@32'],
  ['Gothorita', 'Psychic', 60, 45, 70, 75, 85, 55, '576@41'],
  ['Gothitelle', 'Psychic', 70, 55, 95, 95, 110, 65],
  ['Solosis', 'Psychic', 45, 30, 40, 105, 50, 20, '578@32'],
  ['Duosion', 'Psychic', 65, 40, 50, 125, 60, 30, '579@41'],
  ['Reuniclus', 'Psychic', 110, 65, 75, 125, 85, 30],
  ['Ducklett', 'Water/Flying', 62, 44, 50, 44, 50, 55, '581@35'],
  ['Swanna', 'Water/Flying', 75, 87, 63, 87, 63, 98],
  ['Vanillite', 'Ice', 36, 50, 50, 65, 60, 44, '583@35'],
  ['Vanillish', 'Ice', 51, 65, 65, 80, 75, 59, '584@47'],
  ['Vanilluxe', 'Ice', 71, 95, 85, 110, 95, 79],
  ['Deerling', 'Normal/Grass', 60, 60, 50, 40, 50, 75, '586@34'],
  ['Sawsbuck', 'Normal/Grass', 80, 100, 70, 60, 70, 95],
  ['Emolga', 'Electric/Flying', 55, 75, 60, 75, 60, 103],
  ['Karrablast', 'Bug', 50, 75, 45, 40, 45, 60, '589@36'],
  ['Escavalier', 'Bug/Steel', 70, 135, 105, 60, 105, 20],
  ['Foongus', 'Grass/Poison', 69, 55, 45, 55, 55, 15, '591@39'],
  ['Amoonguss', 'Grass/Poison', 114, 85, 70, 85, 80, 30],
  ['Frillish', 'Water/Ghost', 55, 40, 50, 65, 85, 40, '593@40'],
  ['Jellicent', 'Water/Ghost', 100, 60, 70, 85, 105, 60],
  ['Alomomola', 'Water', 165, 75, 80, 40, 45, 65],
  ['Joltik', 'Bug/Electric', 50, 47, 50, 57, 50, 65, '596@36'],
  ['Galvantula', 'Bug/Electric', 70, 77, 60, 97, 60, 108],
  ['Ferroseed', 'Grass/Steel', 44, 50, 91, 24, 86, 10, '598@40'],
  ['Ferrothorn', 'Grass/Steel', 74, 94, 131, 54, 116, 20],
  ['Klink', 'Steel', 40, 55, 70, 45, 60, 30, '600@38'],
  ['Klang', 'Steel', 60, 80, 95, 70, 85, 50, '601@49'],
  ['Klinklang', 'Steel', 60, 100, 115, 70, 85, 90],
  ['Tynamo', 'Electric', 35, 55, 40, 45, 40, 60, '603@39'],
  ['Eelektrik', 'Electric', 65, 85, 70, 75, 70, 40, '604@Thunder Stone'],
  ['Eelektross', 'Electric', 85, 115, 80, 105, 80, 50],
  ['Elgyem', 'Psychic', 55, 55, 55, 85, 55, 30, '606@42'],
  ['Beheeyem', 'Psychic', 75, 75, 75, 125, 95, 40],
  ['Litwick', 'Ghost/Fire', 50, 30, 55, 65, 55, 20, '608@41'],
  ['Lampent', 'Ghost/Fire', 60, 40, 60, 95, 60, 55, '609@Dusk Stone'],
  ['Chandelure', 'Ghost/Fire', 60, 55, 90, 145, 90, 80],
  ['Axew', 'Dragon', 46, 87, 60, 30, 40, 57, '611@38'],
  ['Fraxure', 'Dragon', 66, 117, 70, 40, 50, 67, '612@48'],
  ['Haxorus', 'Dragon', 76, 147, 90, 60, 70, 97],
  ['Cubchoo', 'Ice', 55, 70, 40, 60, 40, 40, '614@37'],
  ['Beartic', 'Ice', 95, 130, 80, 70, 80, 50],
  ['Cryogonal', 'Ice', 80, 50, 50, 95, 135, 105],
  ['Shelmet', 'Bug', 50, 40, 85, 40, 65, 25, '617@36'],
  ['Accelgor', 'Bug', 80, 70, 40, 100, 60, 145],
  ['Stunfisk', 'Ground/Electric', 109, 66, 84, 81, 99, 32],
  ['Mienfoo', 'Fighting', 45, 85, 50, 55, 50, 65, '620@50'],
  ['Mienshao', 'Fighting', 65, 125, 60, 95, 60, 105],
  ['Druddigon', 'Dragon', 77, 120, 90, 60, 90, 48],
  ['Golett', 'Ground/Ghost', 59, 74, 50, 35, 50, 35, '623@43'],
  ['Golurk', 'Ground/Ghost', 89, 124, 80, 55, 80, 55],
  ['Pawniard', 'Dark/Steel', 45, 85, 70, 40, 40, 60, '625@52'],
  ['Bisharp', 'Dark/Steel', 65, 125, 100, 60, 70, 70],
  ['Bouffalant', 'Normal', 95, 110, 95, 40, 95, 55],
  ['Rufflet', 'Normal/Flying', 70, 83, 50, 37, 50, 60, '628@54'],
  ['Braviary', 'Normal/Flying', 100, 123, 75, 57, 75, 80],
  ['Vullaby', 'Dark/Flying', 70, 55, 75, 45, 65, 60, '630@54'],
  ['Mandibuzz', 'Dark/Flying', 110, 65, 105, 55, 95, 80],
  ['Heatmor', 'Fire', 85, 97, 66, 105, 66, 65],
  ['Durant', 'Bug/Steel', 58, 109, 112, 48, 48, 109],
  ['Deino', 'Dark/Dragon', 52, 65, 50, 45, 50, 38, '634@50'],
  ['Zweilous', 'Dark/Dragon', 72, 85, 70, 65, 70, 58, '635@64'],
  ['Hydreigon', 'Dark/Dragon', 92, 105, 90, 125, 90, 98],
  ['Larvesta', 'Bug/Fire', 55, 85, 55, 50, 55, 60, '637@59'],
  ['Volcarona', 'Bug/Fire', 85, 60, 65, 135, 105, 100],
  ['Cobalion', 'Steel/Fighting', 91, 90, 129, 90, 72, 108],
  ['Terrakion', 'Rock/Fighting', 91, 129, 90, 72, 90, 108],
  ['Virizion', 'Grass/Fighting', 91, 90, 72, 90, 129, 108],
  ['Tornadus', 'Flying', 79, 115, 70, 125, 80, 111],
  ['Thundurus', 'Electric/Flying', 79, 115, 70, 125, 80, 111],
  ['Reshiram', 'Dragon/Fire', 100, 120, 100, 150, 120, 90],
  ['Zekrom', 'Dragon/Electric', 100, 150, 120, 120, 100, 90],
  ['Landorus', 'Ground/Flying', 89, 125, 90, 115, 80, 101],
  ['Kyurem', 'Dragon/Ice', 125, 130, 90, 130, 90, 95],
  ['Keldeo', 'Water/Fighting', 91, 72, 90, 129, 90, 108],
  ['Meloetta', 'Normal/Psychic', 100, 77, 77, 128, 128, 90],
  ['Genesect', 'Bug/Steel', 71, 120, 95, 120, 95, 99],
];

// The new Pokémon of each region, in the order of the regions: the first and last id. A Pokémon's place in this list is its
// generation (p.gen): 1 for Kanto. A region uses only Pokémon up to its own generation (js/data/regions.js).
const REGION_DEX = [[1, 151], [152, 251], [252, 386], [387, 493], [494, 649]];
const genOf = (id) => REGION_DEX.findIndex(([a, b]) => id >= a && id <= b) + 1;

const LEGENDARY_IDS = [144, 145, 146, 150, 151, 243, 244, 245, 249, 250, 251,
  377, 378, 379, 380, 381, 382, 383, 384, 385, 386,
  480, 481, 482, 483, 484, 485, 486, 487, 488, 489, 490, 491, 492, 493,
  494, 638, 639, 640, 641, 642, 643, 644, 645, 646, 647, 648, 649];
// Hard-to-find species get a lower weight in the teams of route trainers (trainerWeight in core.js).
const RARE_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 83, 106, 107, 108, 113, 115, 122, 123, 124, 125, 126, 127, 128,
  131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 147, 148, 149,
  152, 153, 154, 155, 156, 157, 158, 159, 160, 175, 176, 185, 196, 197, 202, 212, 213, 214, 226, 227, 233, 235, 236, 237, 238, 239, 240, 241,
  242, 246, 247, 248,
  252, 253, 254, 255, 256, 257, 258, 259, 260, 280, 281, 282, 287, 288, 289, 302, 303, 324, 335, 336, 337, 338, 345, 346, 347,
  348, 349, 350, 351, 352, 357, 358, 359, 366, 367, 368, 369, 371, 372, 373, 374, 375, 376,
  387, 388, 389, 390, 391, 392, 393, 394, 395, 408, 409, 410, 411, 439, 440, 442, 443, 444, 445, 446, 447, 448, 458, 463, 465, 466, 467, 468, 470, 471,
  474, 475, 479,
  495, 496, 497, 498, 499, 500, 501, 502, 503, 538, 539, 561, 564, 565, 566, 567, 570, 571, 587, 594, 610, 611, 612, 615, 621, 626, 631, 632, 633,
  634, 635, 636, 637];

const POKEMON = POKEMON_RAW.map((r, id) => {
  if (!r) return null;
  const [name, types, hp, atk, def, spa, spd, spe, evo] = r;
  const base = { hp, atk, def, spa, spd, spe };
  const bst = hp + atk + def + spa + spd + spe;
  const evolutions = evo ? evo.split(',').map((e) => {
    const [to, how] = e.split('@');
    const [, way, sex] = how.match(/^(.*?)(?: (male|female))?$/), who = sex ? { gender: sex === 'male' ? 'M' : 'F' } : {};
    const byLevel = way.match(/^(\d+)(?: atk([<=>])def| half([12])|( extra))?$/);
    return byLevel ? { to: +to, level: +byLevel[1], ...(byLevel[2] ? { atkDef: byLevel[2] } : {}), ...(byLevel[3] ? { half: +byLevel[3] } : {}), ...(byLevel[4] ? { extra: true } : {}), ...who } : { to: +to, item: way, ...who };
  }) : [];
  return {
    id, name, gen: genOf(id), types: types.split('/'), base, bst, evolutions,
    legendary: LEGENDARY_IDS.includes(id),
    rare: RARE_IDS.includes(id),
  };
});

// Find the species that evolves into this one (used to keep evolved forms above their evolution level).
POKEMON.forEach((p) => {
  if (!p) return;
  for (const e of p.evolutions) POKEMON[e.to].preEvo = { id: p.id, level: e.level || null };
});

// Older Pokémon got new relatives in later regions (Golbat → Crobat, Pichu → Pikachu). These leave out what is newer than `gen`.
const preEvoOf = (p, gen) => (p.preEvo && POKEMON[p.preEvo.id].gen <= gen ? p.preEvo : null);
const evolutionsUpTo = (p, gen) => p.evolutions.filter((e) => POKEMON[e.to].gen <= gen);

// How rare each species is in the wild: 0 Common, 1 Uncommon, 2 Rare, 3 and up Very Rare. Evolving moves it one tier up.
// Others start as Common, or Uncommon from a base stat total of 330. With 520 or more they are at least Rare.
const VERY_RARE_LINES = [1, 4, 7, 147, 152, 155, 158, 246, 252, 255, 258, 371, 374, 387, 390, 393, 443,
  495, 498, 501, 633, 636]; // the starters, Dratini, Larvitar, Bagon, Beldum, Gible, Deino and Larvesta
const RARE_LINES = [83, 106, 107, 108, 113, 115, 122, 123, 124, 125, 126, 127, 128, 131, 132, 133, 137, 138, 140, 142, 143,
  175, 185, 202, 213, 214, 226, 227, 235, 236, 238, 239, 240, 241,
  280, 287, 302, 303, 324, 335, 336, 337, 338, 345, 347, 349, 351, 352, 357, 358, 359, 366, 369,
  408, 410, 439, 440, 442, 446, 447, 458, 479,
  538, 539, 561, 564, 566, 570, 587, 594, 610, 615, 621, 626, 631, 632];
// Rare only from that generation on, because a finished region has them more often.
const RARE_LATER = { 114: 4 };
const RARITIES = ['Common', 'Uncommon', 'Rare', 'Very Rare'];
// It depends on the region: where Pichu lives, Pikachu is one tier rarer than in Kanto. p.tier is the one in its first region.
const rarityTier = (p, gen = p.gen) => Math.max(p.bst >= 520 ? 2 : 0, preEvoOf(p, gen) ? rarityTier(POKEMON[p.preEvo.id], gen) + 1
  : VERY_RARE_LINES.includes(p.id) ? 3 : RARE_LINES.includes(p.id) || gen >= RARE_LATER[p.id] ? 2 : p.bst >= 330 ? 1 : 0);
for (const p of POKEMON.slice(1)) p.tier = rarityTier(p);

// The official catch rates (from PokeAPI), in Pokédex order: 255 is the easiest, 3 the hardest.
const CATCH_RATES = [
  45, 45, 45, 45, 45, 45, 45, 45, 45, 255, 120, 45, 255, 120, 45, 255, 120, 45, 255, 127, 255, 90, 255, 90, 190, 75, 255, 90, 235, 120,
  45, 235, 120, 45, 150, 25, 190, 75, 170, 50, 255, 90, 255, 120, 45, 190, 75, 190, 75, 255, 50, 255, 90, 190, 75, 190, 75, 190, 75, 255,
  120, 45, 200, 100, 50, 180, 90, 45, 255, 120, 45, 190, 60, 255, 120, 45, 190, 60, 190, 75, 190, 60, 45, 190, 45, 190, 75, 190, 75, 190,
  60, 190, 90, 45, 45, 190, 75, 225, 60, 190, 60, 90, 45, 190, 75, 45, 45, 45, 190, 60, 120, 60, 30, 45, 45, 225, 75, 225, 60, 225,
  60, 45, 45, 45, 45, 45, 45, 45, 255, 45, 45, 35, 45, 45, 45, 45, 45, 45, 45, 45, 45, 45, 25, 3, 3, 3, 45, 45, 45, 3,
  45,
  // Johto
  45, 45, 45, 45, 45, 45, 45, 45, 45, 255, 90, 255, 90, 255, 90, 255, 90, 90, 190, 75, 190, 150, 170, 190, 75,
  190, 75, 235, 120, 45, 45, 190, 75, 65, 45, 255, 120, 45, 45, 235, 120, 75, 255, 90, 45, 45, 30, 70, 45, 225,
  45, 60, 190, 75, 190, 60, 25, 190, 75, 45, 25, 190, 45, 60, 120, 60, 190, 75, 225, 75, 60, 190, 75, 45, 25,
  25, 120, 45, 45, 120, 60, 45, 45, 45, 75, 45, 45, 45, 45, 45, 30, 3, 3, 3, 45, 45, 45, 3, 3, 45,
  // Hoenn
  45, 45, 45, 45, 45, 45, 45, 45, 45, 255, 127, 255, 90, 255, 120, 45, 120, 45, 255, 120, 45, 255, 120, 45, 200, 45,
  190, 45, 235, 120, 45, 200, 75, 255, 90, 255, 120, 45, 255, 120, 45, 190, 120, 45, 180, 200, 150, 255, 255, 60, 45,
  45, 180, 90, 45, 180, 90, 120, 45, 200, 200, 150, 150, 150, 225, 75, 225, 60, 125, 60, 255, 150, 90, 255, 60, 255,
  255, 120, 45, 190, 60, 255, 45, 90, 90, 45, 45, 190, 75, 205, 155, 255, 90, 45, 45, 45, 45, 255, 60, 45, 200, 225, 45,
  190, 90, 200, 45, 30, 125, 190, 75, 255, 120, 45, 255, 60, 60, 25, 225, 45, 45, 45, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 45,
  3, 3,
  // Sinnoh
  45, 45, 45, 45, 45, 45, 45, 45, 45, 255, 120, 45, 255, 127, 255, 45, 235, 120, 45, 255, 75, 45, 45, 45, 45, 120, 45, 45, 120, 45, 200, 190, 75, 190,
  75, 190, 75, 45, 125, 60, 190, 60, 45, 30, 190, 75, 120, 225, 60, 255, 90, 255, 145, 130, 30, 100, 45, 45, 45, 50, 75, 45, 140, 60, 120, 45, 140,
  75, 200, 190, 75, 25, 120, 60, 45, 30, 30, 30, 30, 30, 30, 30, 30, 45, 45, 30, 50, 30, 45, 60, 45, 75, 45, 3, 3, 3, 3, 3, 3, 3, 3, 3, 30, 3, 3, 45,
  3,
  // Unova
  3, 45, 45, 45, 45, 45, 45, 45, 45, 45, 255, 255, 255, 120, 45, 255, 90, 190, 75, 190, 75, 190, 75, 190, 75, 255, 120, 45, 190, 75, 255, 120, 45,
  190, 45, 120, 60, 255, 180, 90, 45, 255, 120, 45, 45, 45, 255, 120, 45, 255, 120, 45, 190, 75, 190, 75, 25, 180, 90, 45, 120, 60, 255, 190, 75,
  180, 90, 45, 190, 90, 45, 45, 45, 45, 190, 60, 75, 45, 255, 60, 200, 100, 50, 200, 100, 50, 190, 45, 255, 120, 45, 190, 75, 200, 200, 75, 190, 75,
  190, 60, 75, 190, 75, 255, 90, 130, 60, 30, 190, 60, 30, 255, 90, 190, 90, 45, 75, 60, 45, 120, 60, 25, 200, 75, 75, 180, 45, 45, 190, 90, 120, 45,
  45, 190, 60, 190, 60, 90, 90, 45, 45, 45, 45, 15, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3, 3,
];
POKEMON.forEach((p, id) => { if (p) p.catchRate = CATCH_RATES[id - 1]; });

const STAT_KEYS = ['hp', 'atk', 'def', 'spa', 'spd', 'spe'];
const STAT_NAMES = { hp: 'HP', atk: 'Attack', def: 'Defense', spa: 'Sp. Atk', spd: 'Sp. Def', spe: 'Speed', acc: 'accuracy', eva: 'evasiveness' };

// The official EVs each species gives when it's defeated (from PokeAPI), in Pokédex order: spa1/spd1 = 1 Sp. Atk and 1 Sp. Def.
const EV_YIELDS = `
  spa1 spa1/spd1 spa2/spd1 spe1 spa1/spe1 spa3 def1 def1/spd1 spd3 hp1 def2 spa2/spd1 spe1 def2 atk2/spd1 spe1 spe2 spe3 spe1 spe2
  spe1 spe2 atk1 atk2 spe2 spe3 def1 def2 hp1 hp2 hp3 atk1 atk2 atk3 hp2 hp3 spe1 spd1/spe1 hp2 hp3
  spe1 spe2 spa1 spa2 spa3 atk1 atk2/def1 spd1 spa1/spe1 spe1 spe2 spe1 spe2 spa1 spa2 atk1 atk2 atk1 atk2 spe1
  spe2 def3 spa1 spa2 spa3 atk1 atk2 atk3 atk1 atk2 atk3 spd1 spd2 def1 def2 def3 spe1 spe2 hp1 def2
  spa1 spa2 atk1 atk1 atk2 spd1 spd2 hp1 hp1/atk1 def1 def2 spa1 spa2 spa3 def1 spd1 spd2 atk1 atk2 spe1
  spe2 def1 spa2 def1 def2 atk2 spd2 hp2 def1 def2 def1 atk2 hp2 def1 hp2 spa1 def1/spa1 atk1 atk2 spe1
  spe2 spd2 atk1 spa2 spe2 spa2 atk2 atk1/spe1 spe1 atk2 hp2 hp1 spd1 hp2 spe2 atk2 spa1 def1 def2 def1
  atk2 spe2 hp2 spd3 spa3 spa3 atk1 atk2 atk3 spa3 hp3
  spd1 def1/spd1 def1/spd2 spe1 spa1/spe1 spa3 atk1 atk1/def1 atk2/def1 atk1 spe2 hp1 hp2 spd1 spd2 atk1 atk2 spe3 hp1 hp2
  spe1 spd1 hp1 spd1 spd2 spa1 spa1/spe1 spa1 spa2 spa3 spd3 hp2 hp3 def2 spd3 spd1 spe2 spe3 spe1 spa1
  spa2 spe1 hp1 hp2 spa2 spd2 spe1 spd2 spd1 atk1/spa1 hp2 spa2 def1 def2 hp1 def1 def2 atk1 atk2 atk1
  atk2 def1/spd1 atk2 spe1 atk1 atk2 spa1 def2 atk1 hp1/atk1 def1/spd1 spa1 atk1/spa1 spe1 spd2 def2 spa1 spa2 atk1/spa1/spd1 hp1
  atk1/def1 spa2 atk1 spe1 atk1 spd2 spa1 spe1 spe1 def2 hp3 spa1/spe2 hp1/atk2 def1/spd2 atk1 atk2 atk3 spd3 spd3 hp3
  spe1 spe2 spe3 spa1 atk1/spa1 atk3 atk1 atk2 atk3 atk1 atk2 spe1 spe2 hp1 def2 spa3 def2 spd3 spd1 spd2 spd3 def1 atk2
  atk3 spe1 spe2 spe1 def2 spa1 spa2 spa3 spe1 spa1/spd1 hp1 atk2 hp1 spe2 hp3 def1 spe2 hp2 hp1 hp2 hp3 hp1 hp2 hp1
  def1 spe1 hp1/spe1 atk1/def1 atk1/def1 def1 def2 def3 spe1 spe2 spe1 spe2 spe1 spe1 spe1 spe1 spa2 hp1 hp2 atk1 atk2
  hp1 hp2 spa1 atk1/spa1 def2 spd1 spd2 spa1 atk1 atk1/spe1 atk1/spe2 spa1 atk1/spa1 spd1 spd2 atk2 atk1/spa1 spa2 atk2
  hp1 hp2 atk1 atk2 spd1 spd2 spd1 spd2 atk1 atk2 spe1 spd2 hp1 spd1 atk1 atk2 spd1 def1/spd1 hp2 spa1/spd1 atk2 hp1 hp1
  hp2 hp1 hp2 hp3 def1 atk1/def1 spa2 hp1/def1 spe1 atk1 def2 atk3 def1 def2 def3 def3 spd3 def2/spd1 spd3 spa3 spa3
  atk3 atk2/spa1 hp3 atk1/spa1/spe1
  atk1 atk1/def1 atk2/def1 spe1 spa1/spe1 atk1/spa1/spe1 spa1 spa2 spa3 spe1 spe2 atk3 hp1 atk2 def1 atk2 atk1 atk2 atk3 spa1 spa3 atk1 atk2 def1 def2
  spd1 spd2 atk1/spa1 spe1 def1/spd1 spe1 spe1 spe2 spa1 spa2 hp1 hp2 spe2 hp1 hp2 spe1 spe2 spa1/spd1 atk2 spe1 spe2 spa1 spe1 hp2 def1 def1/spd1
  def1 spd1 hp1 atk1 def1/spd1 atk1 atk2 atk3 hp1 atk1 atk1/spa1 def1 def2 def1 def2 atk1 atk2 atk2 spe1 spe2 spd1 atk1 atk1/spa1 atk1/spe1 spa3 hp3
  atk3 def2 atk3 spa3 spa2/spd1 atk2 def2 spa2 def2 atk3 spa3 atk3 def1/spd2 def1/spd2 spe2 spa1/spe1 def2/spd1 atk1/spa1/spd1 atk2/spa1 spa3 spa3
  spa3 atk3 hp3 spd3 hp1 hp3 spa2/spe1 hp3 hp3
  hp3 spe1 spe2 spe3 hp1 atk2 atk3 spa1 spa2 spa3 atk1 atk2 atk1 atk2 atk3 spe1 spe2 spe1 spe2 spe1 spe2 spe1 spe2 hp1 hp2 atk1 atk2 atk3 spe1 spe2
  def1 atk1/def1 atk3 spe1 spe2 atk1 atk2 hp2 atk1 atk2 atk3 spe1 hp2 hp3 hp2 atk2 def1 def2 atk3 def1 def2 spe3 spe1 spe2 spa1 spa2 spe2 atk1 atk2
  atk3 atk1 atk2 spa2 def1 def2 atk1 def1/spd1 spa2 def1 def2 def1 def2 atk1 atk2 spe1 atk2 spa1 spa2 spe1 spe2 spd1 spd2 spd3 spa1 spa2 spa3 hp1
  spe2 spa1 spa2 spa3 spe1 atk2 spe2 atk1 atk2 hp1 hp2 spd1 spd2 hp2 spe1 spe2 def1 def2 def1 def2 def3 spe1 atk2 atk3 spa1 spa2 spa1 spa2 spa3 atk1
  atk2 atk3 atk1 atk2 spd2 def1 spe2 hp2 atk1 atk2 atk2 atk1 atk2 atk1 atk2 atk2 atk1 atk2 def1 spa2 spa2 def2 atk1 atk2 spa3 atk1 spa3 def3 atk3
  spd3 atk3 atk3 spa3 atk3 spa3 hp1/atk1/spa1 spa3 spa1/spd1/spe1 atk1/spa1/spe1`.trim().split(/\s+/);
POKEMON.forEach((p, id) => {
  if (p) p.evs = Object.fromEntries(EV_YIELDS[id - 1].split('/').map((x) => [x.slice(0, -1), +x.slice(-1)]));
});

// The 25 natures: the stat each raises by 10% and the one it lowers by 10%. Five change nothing.
const NATURES = Object.fromEntries([
  ['Hardy'], ['Lonely', 'atk', 'def'], ['Brave', 'atk', 'spe'], ['Adamant', 'atk', 'spa'], ['Naughty', 'atk', 'spd'],
  ['Bold', 'def', 'atk'], ['Docile'], ['Relaxed', 'def', 'spe'], ['Impish', 'def', 'spa'], ['Lax', 'def', 'spd'],
  ['Timid', 'spe', 'atk'], ['Hasty', 'spe', 'def'], ['Serious'], ['Jolly', 'spe', 'spa'], ['Naive', 'spe', 'spd'],
  ['Modest', 'spa', 'atk'], ['Mild', 'spa', 'def'], ['Quiet', 'spa', 'spe'], ['Bashful'], ['Rash', 'spa', 'spd'],
  ['Calm', 'spd', 'atk'], ['Gentle', 'spd', 'def'], ['Sassy', 'spd', 'spe'], ['Careful', 'spd', 'spa'], ['Quirky'],
].map(([name, up = null, down = null]) => [name.toLowerCase(), { name, up, down }]));

// Rarity label shown in the Pokédex and encounter text.
function rarityOf(p, gen = p.gen) {
  return p.legendary ? 'Legendary' : RARITIES[Math.min(3, rarityTier(p, gen))];
}

// Animated Black/White sprites from the PokeAPI sprite repository, used everywhere. id can be a
// Mega form's PokeAPI id or a look (lookOf). The game has its own copy in img/sprites, with the same file names. Opened as a file, the
// page can't read the pixels of its own pictures (needed for crystals and faint effects), so it uses the originals there.
const REMOTE_SPRITES = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/';
const SPRITE_BASE = typeof location !== 'undefined' && location.protocol === 'file:' ? REMOTE_SPRITES : 'img/sprites/';
// Sprites that flashed too much are calmer in img/sprites than at PokeAPI:
// Gigantamax Butterfree keeps one wing color, the flames of Cyndaquil's family and Lanturn's lights change less often, and the
// others play more slowly (GAME_DESIGN.md §2).
const CALM_SPRITE_BASE = 'img/sprites/';
const CALM_SPRITES = new Set(['484-origin', '10198', 'back/10198', '49', 'back/49', 'back/15', 'back/117', 'back/121', 'back/142', 'back/10042', 'back/10280', 'back/250',
  '155', 'back/155', '156', 'back/156', '157', 'back/157', 'back/171', 'back/193', 'back/212', 'back/10038', 'back/10041', 'back/10046', '10090', 'back/10279',
  // Hoenn
  '267', '269', 'back/284', '291', 'back/291', 'back/330', '362', 'back/362', 'back/10067', '10074', 'back/10074', 'back/10055',
  // Sinnoh
  'back/469', 'back/10088', 'back/10068',
  // Unova. PokeAPI's back sprites of Cubchoo and Beartic have the shiny colors: ours have the right ones
  '584', '599', '604', 'back/604', 'back/613', 'back/614']);
// Shinies that flash or play faster than their normal sprite at PokeAPI. Those in CALM_SPRITES have a calmer shiny one too.
const SHINY_CALM = new Set(['10044', 'back/642-therian', 'back/119', 'back/166', 'back/10033', 'back/10036', 'back/10037', 'back/10199', 'back/10284', 'back/467',
  // These have the normal colors at PokeAPI: ours are shiny
  'back/311', 'back/366', 'back/496', 'back/512', 'back/514', 'back/516']);
// Unown comes in 28 shapes. They are only looks: mon.shape is one of these, and A has none.
const UNOWN = 201, UNOWN_SHAPES = [...'bcdefghijklmnopqrstuvwxyz', 'exclamation', 'question'];
// What else is settled when a Pokémon is made and stays (mon.shape): Burmy's and Wormadam's cloak (Plant has none), and the color of
// Shellos and Gastrodon (West has none).
// Also the stripes of Basculin (Red has none) and the season of Deerling and Sawsbuck (Spring has none).
const SEASONS = ['summer', 'autumn', 'winter'];
const SHAPES = { [UNOWN]: UNOWN_SHAPES, 412: ['sandy', 'trash'], 413: ['sandy', 'trash'], 422: ['east'], 423: ['east'], 550: ['blue'], 585: SEASONS, 586: SEASONS };
// Females that look different: Unfezant, Frillish and Jellicent.
const FEMALE_LOOKS = new Set([521, 592, 593]);
// Looks with types, base stats or abilities (like SPECIES_ABILITIES) of their own, by the name of their sprite (lookOf).
const LOOK_DATA = {
  '413-sandy': { types: ['Bug', 'Ground'], base: { hp: 60, atk: 79, def: 105, spa: 59, spd: 85, spe: 36 } },
  '413-trash': { types: ['Bug', 'Steel'], base: { hp: 60, atk: 69, def: 95, spa: 69, spd: 95, spe: 36 } },
  '550-blue': { abilities: [['rockhead', 'adaptability'], 'moldbreaker', 4] },
};
// Castform's forms and their types. It has one only during a battle, from the weather (mon._form).
// Cherrim opens in the sun, also only during a battle.
const CHERRIM = 421;
// Darmanitan with Zen Mode at half of its HP or less, and Meloetta after Relic Song. Also only during a battle.
const DARMANITAN = 555, MELOETTA = 648;
const DARKRAI = 491; // the only one that can use Dark Void
const CASTFORM = 351, CASTFORM_TYPES = { sunny: 'Fire', rainy: 'Water', snowy: 'Ice' };
// Deoxys's forms, which the Meteorite changes for good: mon.form is one of these, and the Normal Forme has none. The base stats of each.
const DEOXYS = 386, DEOXYS_FORMS = { attack: [50, 180, 20, 180, 20, 150], defense: [50, 70, 160, 70, 160, 90], speed: [50, 95, 90, 95, 90, 180] };
for (const [k, [hp, atk, def, spa, spd, spe]] of Object.entries(DEOXYS_FORMS)) DEOXYS_FORMS[k] = { hp, atk, def, spa, spd, spe };
const ROTOM = 479, SHAYMIN = 492, ARCEUS = 493;
const KYUREM = 646, KELDEO = 647, GENESECT = 649;
// Who a key item (its `use`) changes for good, and the name of each form. The first is the one without mon.form.
const FORM_ITEMS = {
  deoxys: { ids: [DEOXYS], forms: { normal: 'Normal Forme', attack: 'Attack Forme', defense: 'Defense Forme', speed: 'Speed Forme' } },
  rotom: { ids: [ROTOM], forms: { normal: 'Rotom', heat: 'Heat Rotom', wash: 'Wash Rotom', frost: 'Frost Rotom', fan: 'Fan Rotom', mow: 'Mow Rotom' } },
  shaymin: { ids: [SHAYMIN], forms: { land: 'Land Forme', sky: 'Sky Forme' } },
  therian: { ids: [641, 642, 645], forms: { incarnate: 'Incarnate Forme', therian: 'Therian Forme' } },
  kyurem: { ids: [KYUREM], forms: { normal: 'Kyurem', white: 'White Kyurem', black: 'Black Kyurem' } },
};
// Who Kyurem takes into itself for a form (mon.joined, until the DNA Splicers part them), and the moves that change with it.
const FUSIONS = { white: { id: 643, moves: { glaciate: 'iceburn', scaryface: 'fusionflare' } }, black: { id: 644, moves: { glaciate: 'freezeshock', scaryface: 'fusionbolt' } } };
// The move Rotom knows only as long as it is in an appliance.
const ROTOM_MOVES = { heat: 'overheat', wash: 'hydropump', frost: 'blizzard', fan: 'airslash', mow: 'leafstorm' };
// The Drives of Genesect: each gives Techno Blast its type, and the cannon its color.
const DRIVES = { Water: 'douse', Electric: 'shock', Fire: 'burn', Ice: 'chill' };
// Who changes its form with what it holds: Dialga, Palkia and Giratina, Arceus with the Plates (the form is the Plate's type), and Genesect.
const PLATES = { Fighting: 'fist', Flying: 'sky', Poison: 'toxic', Ground: 'earth', Rock: 'stone', Bug: 'insect', Ghost: 'spooky', Steel: 'iron', Fire: 'flame',
  Water: 'splash', Grass: 'meadow', Electric: 'zap', Psychic: 'mind', Ice: 'icicle', Dragon: 'draco', Dark: 'dread', Fairy: 'pixie' };
const plateId = (type) => PLATES[type] + 'plate';
const HELD_FORMS = { 483: { adamantcrystal: 'origin' }, 484: { lustrousglobe: 'origin' }, 487: { griseouscore: 'origin' },
  [ARCEUS]: Object.fromEntries(Object.keys(PLATES).map((t) => [plateId(t), t.toLowerCase()])),
  [GENESECT]: Object.fromEntries(Object.values(DRIVES).map((d) => [d + 'drive', d])) };
// What these forms are like: types, base stats, weight (kg), and height (m) and ability where they have their own.
for (const [look, types, base, weight, more] of [
  ...Object.entries({ heat: 'Fire', wash: 'Water', frost: 'Ice', fan: 'Flying', mow: 'Grass' }).map(([k, t]) => [`${ROTOM}-${k}`, ['Electric', t], [50, 65, 107, 105, 107, 86], 0.3]),
  ['483-origin', ['Steel', 'Dragon'], [100, 100, 120, 150, 120, 90], 848.7, { height: 7 }],
  ['484-origin', ['Water', 'Dragon'], [90, 100, 100, 150, 120, 120], 659, { height: 6.3 }],
  ['487-origin', ['Ghost', 'Dragon'], [150, 120, 100, 120, 100, 90], 650, { height: 6.9, ability: 'levitate' }],
  [`${SHAYMIN}-sky`, ['Grass', 'Flying'], [100, 103, 75, 120, 75, 127], 5.2, { height: 0.4, ability: 'serenegrace' }],
  [`${DARMANITAN}-zen`, ['Fire', 'Psychic'], [105, 30, 105, 140, 105, 55], 92.9],
  [`${MELOETTA}-pirouette`, ['Normal', 'Fighting'], [100, 128, 90, 77, 77, 128], 6.5],
  ['641-therian', ['Flying'], [79, 100, 80, 110, 90, 121], 63, { height: 1.4, ability: 'regenerator' }],
  ['642-therian', ['Electric', 'Flying'], [79, 105, 70, 145, 80, 101], 61, { height: 3, ability: 'voltabsorb' }],
  ['645-therian', ['Ground', 'Flying'], [89, 145, 90, 105, 80, 91], 68, { height: 1.3, ability: 'intimidate' }],
  [`${KYUREM}-white`, ['Dragon', 'Ice'], [125, 120, 90, 170, 100, 95], 325, { height: 3.6, ability: 'turboblaze' }],
  [`${KYUREM}-black`, ['Dragon', 'Ice'], [125, 170, 100, 120, 90, 95], 325, { height: 3.3, ability: 'teravolt' }],
]) LOOK_DATA[look] = { types, base: Object.fromEntries(['hp', 'atk', 'def', 'spa', 'spd', 'spe'].map((k, i) => [k, base[i]])), weight, ...more };
for (const t of Object.keys(PLATES)) LOOK_DATA[`${ARCEUS}-${t.toLowerCase()}`] = { types: [t], base: POKEMON[ARCEUS].base };
for (const [k, base] of Object.entries(DEOXYS_FORMS)) LOOK_DATA[`${DEOXYS}-${k}`] = { types: POKEMON[DEOXYS].types, base };
// What lasts longer than a battle: its form (mon.form, or the one from its item), its shape, or Keldeo's look while it knows Secret Sword.
const formOf = (mon) => mon.form || (HELD_FORMS[mon.id] && HELD_FORMS[mon.id][mon.item]) || mon.shape || (mon.id === KELDEO && mon.moves && mon.moves.some((m) => m.id === 'secretsword') ? 'resolute' : undefined);
const lookData = (mon) => LOOK_DATA[lookOf(mon)] || {};
// The base stats, types and weight of a Pokémon that isn't in a Mega form (baseOf in core.js looks at that too).
const speciesBase = (mon) => lookData(mon).base || POKEMON[mon.id].base;
const speciesTypes = (mon) => lookData(mon).types || POKEMON[mon.id].types;
const speciesWeight = (mon) => lookData(mon).weight || WEIGHTS[mon.id];
// The name of a Pokémon's sprite: its id, or '201-b' for an Unown shaped like a B.
const lookOf = (mon) => { const l = mon._form || formOf(mon) || (mon.gender === 'F' && FEMALE_LOOKS.has(mon.id) && 'female'); return l ? `${mon.id}-${l}` : mon.id; };
// Every look besides the normal ones, by the name of its sprite. They all need sprites and sizes (sprite-sizes.js).
const LOOKS = [...UNOWN_SHAPES.map((s) => `${UNOWN}-${s}`), ...Object.keys(CASTFORM_TYPES).map((s) => `${CASTFORM}-${s}`), ...Object.keys(DEOXYS_FORMS).map((s) => `${DEOXYS}-${s}`),
  ...Object.entries(SHAPES).filter(([id]) => +id !== UNOWN).flatMap(([id, list]) => list.map((s) => `${id}-${s}`)), `${CHERRIM}-sunshine`, `${DARMANITAN}-zen`, `${MELOETTA}-pirouette`,
  ...Object.keys(ROTOM_MOVES).map((s) => `${ROTOM}-${s}`), `${SHAYMIN}-sky`, ...FORM_ITEMS.therian.ids.map((id) => `${id}-therian`), `${KYUREM}-white`, `${KYUREM}-black`, `${KELDEO}-resolute`, ...[...FEMALE_LOOKS].map((id) => `${id}-female`), ...Object.entries(HELD_FORMS).flatMap(([id, forms]) => Object.values(forms).map((s) => `${id}-${s}`))];
// PokeAPI has these only under their form's number, or in a folder.
const REMOTE_NAMES = { '483-origin': 10245, '484-origin': 10246, '555-zen': 10017, '648-pirouette': 10018,
  '550-blue': 10016, '641-therian': 10019, '642-therian': 10020, '645-therian': 10021, '646-black': 10022, '646-white': 10023, '647-resolute': 10024,
  '521-female': 'female/521', '592-female': 'female/592', '593-female': 'female/593' };
function spriteUrl(id, back, shiny) {
  const name = (back ? 'back/' : '') + id, calm = CALM_SPRITES.has(name) || (shiny && SHINY_CALM.has(name));
  const base = calm ? CALM_SPRITE_BASE : SPRITE_BASE;
  return `${base}${back ? 'back/' : ''}${shiny ? 'shiny/' : ''}${(base === REMOTE_SPRITES && REMOTE_NAMES[id]) || id}.gif`;
}
// How big a Pokémon is drawn, from its official height (SPRITE_SIZES, js/data/sprite-sizes.js): 1 for 2 m and taller,
// less for smaller ones, but never under .35 so they stay easy to see. The square root softens the differences.
const drawnSize = (id) => Math.max(0.35, Math.min(1, Math.sqrt(SPRITE_SIZES[id][0] / 2)));
// In menus: how much to scale a picture that fills its box, so the Pokémon's body has its drawnSize. Pictures with
// a lot of empty space around the body may grow past the box a little.
const menuScale = (id) => Math.min(1.25, drawnSize(id) * SPRITE_SIZES[id][2] / SPRITE_SIZES[id][1]);
// In battles: how much to scale a sprite whose body would be BATTLE_BODY sprite pixels long at 2 m.
// Gigantamax forms have no entry and keep their own size.
const BATTLE_BODY = 80;
const battleScale = (id, back) => (SPRITE_SIZES[id] ? BATTLE_BODY * drawnSize(id) / SPRITE_SIZES[id][back ? 3 : 1] : 1);
// The official art of a gym's badge (i = its place in the region's gyms), from the same repository.
const badgeUrl = (i, region = 'kanto') => `img/badges/${region === 'kanto' ? '' : region + '-'}${i + 1}.png`;
// The official picture of a held item.
const itemPicUrl = (id) => `img/items/${ITEMS[id] && ITEMS[id].kind === 'tm' ? 'tm-' + MOVES[ITEMS[id].move].type.toLowerCase() : id}.png`; // TMs: a disc in the color of the move's type

// Weight in kg for each species (index = id), for Low Kick, Grass Knot, Heavy Slam and Heat Crash.
const WEIGHTS = [null,
  6.9, 13, 100, 8.5, 19, 90.5, 9, 22.5, 85.5, 2.9, 9.9, 32, 3.2, 10, 29.5,
  1.8, 30, 39.5, 3.5, 18.5, 2, 38, 6.9, 65, 6, 30, 12, 29.5, 7, 20,
  60, 9, 19.5, 62, 7.5, 40, 9.9, 19.9, 5.5, 12, 7.5, 55, 5.4, 8.6, 18.6,
  5.4, 29.5, 30, 12.5, 0.8, 33.3, 4.2, 32, 19.6, 76.6, 28, 32, 19, 155, 12.4,
  20, 54, 19.5, 56.5, 48, 19.5, 70.5, 130, 4, 6.4, 15.5, 45.5, 55, 20, 105,
  300, 30, 95, 36, 78.5, 6, 60, 15, 39.2, 85.2, 90, 120, 30, 30, 4,
  132.5, 0.1, 0.1, 40.5, 210, 32.4, 75.6, 6.5, 60, 10.4, 66.6, 2.5, 120, 6.5, 45,
  49.8, 50.2, 65.5, 1, 9.5, 115, 120, 34.6, 35, 80, 8, 25, 15, 39, 34.5,
  80, 54.5, 56, 40.6, 30, 44.5, 55, 88.4, 10, 235, 220, 4, 6.5, 29, 24.5,
  25, 36.5, 7.5, 35, 11.5, 40.5, 59, 460, 55.4, 52.6, 60, 3.3, 16.5, 210, 122,
  4,
  // Johto
  6.4, 15.8, 100.5, 7.9, 19, 79.5, 9.5, 25, 88.8, 6, 32.5, 21.2, 40.8, 10.8, 35.6,
  8.5, 33.5, 75, 12, 22.5, 2, 3, 1, 1.5, 3.2, 2, 15, 7.8, 13.3, 61.5,
  5.8, 8.5, 28.5, 38, 33.9, 0.5, 1, 3, 11.5, 1.8, 8.5, 38, 8.5, 75, 26.5,
  27, 2.1, 79.5, 1, 5, 28.5, 41.5, 7.2, 125.8, 14, 64.8, 400, 7.8, 48.7, 3.9,
  118, 20.5, 54, 28, 8.8, 125.8, 35, 55, 6.5, 55.8, 5, 12, 28.5, 16, 220,
  50.5, 10.8, 35, 152, 33.5, 120, 32.5, 71.2, 58, 21, 48, 6, 23.5, 21.4, 75.5,
  46.8, 178, 198, 187, 72, 152, 202, 216, 199, 5,
  // Hoenn
  5, 21.6, 52.2, 2.5, 19.5, 52, 7.6, 28, 81.9, 13.6, 37, 17.5, 32.5, 3.6, 10, 28.4, 11.5, 31.6, 2.6, 32.5, 55,
  4, 28, 59.6, 2.3, 19.8, 9.5, 28, 6.6, 20.2, 48.4, 1.7, 3.6, 4.5, 39.2, 24, 46.5, 130.5, 5.5, 12, 1.2, 16.3,
  40.5, 84, 86.4, 253.8, 2, 97, 11, 32.6, 11, 11.5, 60, 120, 360, 11.2, 31.5, 15.2, 40.2, 4.2, 4.2, 17.7,
  17.7, 2, 10.3, 80, 20.8, 88.8, 130, 398, 24, 220, 80.4, 30.6, 71.5, 5, 15, 15.3, 82, 51.3, 77.4, 1.2, 20.6,
  40.3, 52.5, 168, 154, 1.9, 23.6, 11.5, 32.8, 21.5, 108, 23.8, 60.4, 12.5, 68.2, 7.4, 162, 0.8, 22, 2.3,
  12.5, 15, 30.6, 100, 1, 47, 14, 16.8, 256.5, 39.5, 87.6, 150.6, 52.5, 27, 22.6, 23.4, 8.7, 42.1, 110.5,
  102.6, 95.2, 202.5, 550, 230, 175, 205, 40, 60, 352, 950, 206.5, 1.1, 60.8,
  // Sinnoh
  10.2, 97, 310, 6.2, 22, 55, 5.2, 23, 84.5, 2, 15.5, 24.9, 20, 31.5, 2.2, 25.5, 9.5, 30.5, 42, 1.2, 14.5, 31.5, 102.5, 57, 149.5, 3.4, 6.5, 23.3,
  5.5, 38.5, 3.9, 29.5, 33.5, 3.3, 9.3, 6.3, 29.9, 20.3, 1.2, 15, 5.5, 33.3, 4.4, 27.3, 3.9, 43.8, 0.6, 19.2, 38, 60.5, 187, 15, 13, 24.4, 1.9, 108,
  20.5, 56, 95, 105, 20.2, 54, 49.5, 300, 12, 61.5, 23, 44.4, 27, 7, 24, 65, 50.5, 135.5, 34, 180, 140, 282.8, 128.6, 138.6, 68, 38, 51.5, 25.5, 25.9,
  42.5, 291, 34, 52, 340, 106.6, 26.6, 0.3, 0.3, 0.3, 0.3, 683, 336, 430, 420, 750, 85.6, 3.1, 1.4, 50.5, 2.1, 320,
  // Unova
  4, 8.1, 16, 63, 9.9, 55.5, 150, 5.9, 24.5, 94.6, 11.6, 27, 4.1, 14.7, 61, 10.1, 37.5, 10.5, 30.5, 11, 28, 13.5, 29, 23.3, 60.5, 2.1, 15, 29, 29.8,
  79.5, 18, 102, 260, 2.1, 10.5, 8.5, 40.4, 31, 12.5, 40, 87, 4.5, 17, 62, 55.5, 51, 2.5, 7.3, 20.5, 5.3, 58.5, 200.5, 0.6, 6.6, 6.6, 16.3, 18, 15.2,
  33.4, 96.3, 37.5, 92.9, 28, 14.5, 200, 11.8, 30, 14, 1.5, 76.5, 16.5, 81, 9.5, 32, 31, 107.3, 12.5, 81.1, 5.8, 7.5, 5.8, 18, 44, 1, 8, 20.1, 5.5,
  24.2, 5.7, 41, 57.5, 19.5, 92.5, 5, 5.9, 33, 1, 10.5, 33, 135, 31.6, 0.6, 14.3, 18.8, 110, 21, 51, 81, 0.3, 22, 80.5, 9, 34.5, 3.1, 13, 34.3, 18,
  36, 105.5, 8.5, 260, 148, 7.7, 25.3, 11, 20, 35.5, 139, 92, 330, 10.2, 70, 94.6, 10.5, 41, 9, 39.5, 58, 33, 17.3, 50, 160, 28.8, 46, 250, 260, 200,
  63, 61, 330, 345, 68, 325, 48.5, 6.5, 82.5,
];
