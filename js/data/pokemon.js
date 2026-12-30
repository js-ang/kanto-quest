// Every Pokémon, in Pokédex order: Kanto (1-151), Johto (152-251).
// [name, types, HP, Atk, Def, SpA, SpD, Spe, evolution]
// evolution: "targetId@level" or "targetId@Item Name", several separated by commas. "106@20 atk>def": only if its Attack is
// higher than its Defense (Tyrogue; also < and =).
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
  ['Magneton', 'Electric/Steel', 50, 60, 95, 120, 70, 70],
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
  ['Lickitung', 'Normal', 90, 55, 75, 60, 75, 30],
  ['Koffing', 'Poison', 40, 65, 95, 60, 45, 35, '110@35'],
  ['Weezing', 'Poison', 65, 90, 120, 85, 70, 60],
  ['Rhyhorn', 'Ground/Rock', 80, 85, 95, 30, 30, 25, '112@42'],
  ['Rhydon', 'Ground/Rock', 105, 130, 120, 45, 45, 40],
  ['Chansey', 'Normal', 250, 5, 5, 35, 105, 50, '242@42'],
  ['Tangela', 'Grass', 65, 55, 115, 100, 40, 60],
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
  ['Electabuzz', 'Electric', 65, 83, 57, 95, 85, 105],
  ['Magmar', 'Fire', 65, 95, 57, 100, 85, 93],
  ['Pinsir', 'Bug', 65, 125, 100, 55, 70, 85],
  ['Tauros', 'Normal', 75, 100, 95, 40, 70, 110],
  ['Magikarp', 'Water', 20, 10, 55, 15, 20, 80, '130@20'],
  ['Gyarados', 'Water/Flying', 95, 125, 79, 60, 100, 81],
  ['Lapras', 'Water/Ice', 130, 85, 80, 85, 95, 60],
  ['Ditto', 'Normal', 48, 48, 48, 48, 48, 48],
  ['Eevee', 'Normal', 55, 55, 50, 45, 65, 55, '134@Water Stone,135@Thunder Stone,136@Fire Stone,196@Sun Stone,197@Moon Stone'],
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
  ['Togetic', 'Fairy/Flying', 55, 40, 85, 80, 105, 40],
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
  ['Aipom', 'Normal', 55, 70, 55, 40, 55, 85],
  ['Sunkern', 'Grass', 30, 30, 30, 30, 30, 30, '192@Sun Stone'],
  ['Sunflora', 'Grass', 75, 75, 55, 105, 85, 30],
  ['Yanma', 'Bug/Flying', 65, 65, 45, 75, 45, 95],
  ['Wooper', 'Water/Ground', 55, 45, 45, 25, 25, 15, '195@20'],
  ['Quagsire', 'Water/Ground', 95, 85, 85, 65, 65, 35],
  ['Espeon', 'Psychic', 65, 65, 60, 130, 95, 110],
  ['Umbreon', 'Dark', 95, 65, 110, 60, 130, 65],
  ['Murkrow', 'Dark/Flying', 60, 85, 42, 85, 42, 91],
  ['Slowking', 'Water/Psychic', 95, 75, 80, 100, 110, 30],
  ['Misdreavus', 'Ghost', 60, 60, 60, 85, 85, 85],
  ['Unown', 'Psychic', 48, 72, 48, 72, 48, 48],
  ['Wobbuffet', 'Psychic', 190, 33, 58, 33, 58, 33],
  ['Girafarig', 'Normal/Psychic', 70, 80, 65, 90, 65, 85],
  ['Pineco', 'Bug', 50, 65, 90, 35, 35, 15, '205@31'],
  ['Forretress', 'Bug/Steel', 75, 90, 140, 60, 60, 40],
  ['Dunsparce', 'Normal', 100, 70, 70, 65, 65, 45],
  ['Gligar', 'Ground/Flying', 65, 75, 105, 35, 65, 85],
  ['Steelix', 'Steel/Ground', 75, 85, 200, 55, 65, 30],
  ['Snubbull', 'Fairy', 60, 80, 50, 40, 40, 30, '210@23'],
  ['Granbull', 'Fairy', 90, 120, 75, 60, 60, 45],
  ['Qwilfish', 'Water/Poison', 65, 95, 85, 55, 55, 85],
  ['Scizor', 'Bug/Steel', 70, 130, 100, 55, 80, 65],
  ['Shuckle', 'Bug/Rock', 20, 10, 230, 10, 230, 5],
  ['Heracross', 'Bug/Fighting', 80, 125, 75, 40, 95, 85],
  ['Sneasel', 'Dark/Ice', 55, 95, 55, 35, 75, 115],
  ['Teddiursa', 'Normal', 60, 80, 50, 50, 50, 40, '217@30'],
  ['Ursaring', 'Normal', 90, 130, 75, 75, 75, 55],
  ['Slugma', 'Fire', 40, 40, 40, 70, 40, 20, '219@38'],
  ['Magcargo', 'Fire/Rock', 60, 50, 120, 90, 80, 30],
  ['Swinub', 'Ice/Ground', 50, 50, 40, 30, 30, 50, '221@33'],
  ['Piloswine', 'Ice/Ground', 100, 100, 80, 60, 60, 50],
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
  ['Porygon2', 'Normal', 85, 80, 90, 105, 95, 60],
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
];

// The new Pokémon of each region, in the order of the regions: the first and last id. A Pokémon's place in this list is its
// generation (p.gen): 1 for Kanto. A region uses only Pokémon up to its own generation (js/data/regions.js).
const REGION_DEX = [[1, 151], [152, 251]];
const genOf = (id) => REGION_DEX.findIndex(([a, b]) => id >= a && id <= b) + 1;

const LEGENDARY_IDS = [144, 145, 146, 150, 151, 243, 244, 245, 249, 250, 251];
// Hard-to-find species get a lower weight in the teams of route trainers (trainerWeight in core.js).
const RARE_IDS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 83, 106, 107, 108, 113, 115, 122, 123, 124, 125, 126, 127, 128,
  131, 132, 133, 134, 135, 136, 137, 138, 139, 140, 141, 142, 143, 147, 148, 149,
  152, 153, 154, 155, 156, 157, 158, 159, 160, 175, 176, 185, 196, 197, 202, 212, 213, 214, 226, 227, 233, 235, 236, 237, 238, 239, 240, 241,
  242, 246, 247, 248];

const POKEMON = POKEMON_RAW.map((r, id) => {
  if (!r) return null;
  const [name, types, hp, atk, def, spa, spd, spe, evo] = r;
  const base = { hp, atk, def, spa, spd, spe };
  const bst = hp + atk + def + spa + spd + spe;
  const evolutions = evo ? evo.split(',').map((e) => {
    const [to, how] = e.split('@');
    const byLevel = how.match(/^(\d+)(?: atk([<=>])def)?$/);
    return byLevel ? { to: +to, level: +byLevel[1], ...(byLevel[2] ? { atkDef: byLevel[2] } : {}) } : { to: +to, item: how };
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
const VERY_RARE_LINES = [1, 4, 7, 147, 152, 155, 158, 246]; // the starters, Dratini and Larvitar
const RARE_LINES = [83, 106, 107, 108, 113, 115, 122, 123, 124, 125, 126, 127, 128, 131, 132, 133, 137, 138, 140, 142, 143,
  175, 185, 202, 213, 214, 226, 227, 235, 236, 238, 239, 240, 241];
const RARITIES = ['Common', 'Uncommon', 'Rare', 'Very Rare'];
// It depends on the region: where Pichu lives, Pikachu is one tier rarer than in Kanto. p.tier is the one in its first region.
const rarityTier = (p, gen = p.gen) => Math.max(p.bst >= 520 ? 2 : 0, preEvoOf(p, gen) ? rarityTier(POKEMON[p.preEvo.id], gen) + 1
  : VERY_RARE_LINES.includes(p.id) ? 3 : RARE_LINES.includes(p.id) ? 2 : p.bst >= 330 ? 1 : 0);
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
  atk1/def1 spa2 atk1 spe1 atk1 spd2 spa1 spe1 spe1 def2 hp3 spa1/spe2 hp1/atk2 def1/spd2 atk1 atk2 atk3 spd3 spd3 hp3`.trim().split(/\s+/);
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
const CALM_SPRITES = new Set(['10198', 'back/10198', '49', 'back/49', 'back/15', 'back/117', 'back/121', 'back/142', 'back/10042', 'back/10280', 'back/250',
  '155', 'back/155', '156', 'back/156', '157', 'back/157', 'back/171', 'back/193', 'back/212', 'back/10038', 'back/10041', 'back/10046', '10090']);
// Unown comes in 28 shapes. They are only looks: mon.shape is one of these, and A has none.
const UNOWN = 201, UNOWN_SHAPES = [...'bcdefghijklmnopqrstuvwxyz', 'exclamation', 'question'];
// The name of a Pokémon's sprite: its id, or '201-b' for an Unown shaped like a B.
const lookOf = (mon) => (mon.shape ? `${mon.id}-${mon.shape}` : mon.id);
function spriteUrl(id, back) {
  return `${CALM_SPRITES.has((back ? 'back/' : '') + id) ? CALM_SPRITE_BASE : SPRITE_BASE}${back ? 'back/' : ''}${id}.gif`;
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
];
