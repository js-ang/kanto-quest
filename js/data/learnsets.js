// Learnsets and TMs from the latest games: Scarlet/Violet where the Pokémon is in it, else Sword/Shield,
// else Let's Go Pikachu/Eevee, Brilliant Diamond/Shining Pearl from Johto on, or Ultra Sun/Ultra Moon (the game is noted after each line).
// LEARNSETS: 'level:move ...' per species. Level 0 means an evolution move: learned when the Pokémon
// evolves into this species. Extras on top of the real lists: Volt Tackle for Pikachu at 30 and
// Psychic for Mew at 50 (for their exclusive Z-Crystals), and Metal Claw at 10 for the Charmander line.
const LEARNSETS = {
  1: '1:tackle 1:growl 3:vinewhip 6:growth 9:leechseed 12:razorleaf 15:poisonpowder 15:sleeppowder 18:seedbomb 21:takedown 24:sweetscent 27:synthesis 30:worryseed 33:powerwhip 36:solarbeam', // Bulbasaur (SV)
  2: '1:vinewhip 1:tackle 1:growl 1:growth 9:leechseed 12:razorleaf 15:poisonpowder 15:sleeppowder 20:seedbomb 25:takedown 30:sweetscent 35:synthesis 40:worryseed 45:powerwhip 50:solarbeam', // Ivysaur (SV)
  3: '0:petalblizzard 1:vinewhip 1:tackle 1:growl 1:growth 1:petaldance 9:leechseed 12:razorleaf 15:poisonpowder 15:sleeppowder 20:seedbomb 25:takedown 30:sweetscent 37:synthesis 44:worryseed 51:powerwhip 58:solarbeam', // Venusaur (SV)
  4: '1:scratch 1:growl 4:ember 8:smokescreen 10:metalclaw 12:dragonbreath 17:firefang 20:slash 24:flamethrower 28:scaryface 32:firespin 36:inferno 40:flareblitz', // Charmander (SV)
  5: '1:scratch 1:growl 1:ember 1:smokescreen 10:metalclaw 12:dragonbreath 19:firefang 24:slash 30:flamethrower 37:scaryface 48:inferno 54:flareblitz', // Charmeleon (SV)
  6: '0:airslash 1:scratch 1:growl 1:ember 1:smokescreen 1:heatwave 1:dragonclaw 10:metalclaw 12:dragonbreath 19:firefang 24:slash 30:flamethrower 39:scaryface 46:firespin 54:inferno 62:flareblitz', // Charizard (SV)
  7: '1:tackle 1:tailwhip 3:watergun 6:withdraw 9:rapidspin 12:bite 15:waterpulse 18:protect 21:raindance 24:aquatail 27:shellsmash 30:irondefense 33:hydropump 36:wavecrash', // Squirtle (SV)
  8: '1:tackle 1:tailwhip 1:watergun 1:withdraw 9:rapidspin 12:bite 15:waterpulse 20:protect 25:raindance 30:aquatail 35:shellsmash 40:irondefense 45:hydropump 50:wavecrash', // Wartortle (SV)
  9: '0:flashcannon 1:tackle 1:tailwhip 1:watergun 1:withdraw 9:rapidspin 12:bite 15:waterpulse 20:protect 25:raindance 30:aquatail 35:shellsmash 42:irondefense 49:hydropump 56:wavecrash', // Blastoise (SV)
  10: '1:tackle 1:stringshot 9:bugbite', // Caterpie (SwSh)
  11: '0:harden', // Metapod (SwSh)
  12: '0:gust 1:tackle 1:stringshot 1:harden 1:bugbite 4:supersonic 8:confusion 12:poisonpowder 12:stunspore 12:sleeppowder 16:psybeam 20:whirlwind 24:airslash 28:safeguard 32:bugbuzz 36:tailwind 40:ragepowder 44:quiverdance', // Butterfree (SwSh)
  13: '1:poisonsting 1:stringshot', // Weedle (LGPE)
  14: '0:harden', // Kakuna (LGPE)
  15: '0:twineedle 1:peck 13:rage 16:furyattack 19:focusenergy 22:poisonjab 25:agility 28:pinmissile 31:outrage', // Beedrill (LGPE)
  16: '1:tackle 3:sandattack 5:gust 9:mirrormove 11:quickattack 15:wingattack 17:roost 21:whirlwind 23:agility 27:airslash 29:razorwind', // Pidgey (LGPE)
  17: '1:gust 1:sandattack 1:tackle 1:quickattack 11:mirrormove 15:wingattack 17:roost 25:whirlwind 31:agility 39:airslash 45:razorwind', // Pidgeotto (LGPE)
  18: '1:gust 1:sandattack 1:tackle 1:quickattack 1:skyattack 1:heatwave 11:mirrormove 15:wingattack 17:roost 25:whirlwind 31:agility 43:airslash 53:razorwind', // Pidgeot (LGPE)
  19: '1:tackle 3:tailwhip 6:quickattack 9:focusenergy 12:bite 15:superfang 18:crunch 21:hyperfang 24:suckerpunch 27:doubleedge', // Rattata (LGPE)
  20: '1:swordsdance 1:tackle 1:tailwhip 1:counter 1:quickattack 1:focusenergy 1:furyswipes 12:bite 15:superfang 18:crunch 26:hyperfang 34:suckerpunch 42:doubleedge', // Raticate (LGPE)
  21: '1:peck 3:growl 8:leer 11:focusenergy 16:furyattack 19:mirrormove 24:roost 27:agility 32:drillpeck', // Spearow (LGPE)
  22: '1:leer 1:growl 1:peck 1:quickattack 1:focusenergy 1:skyattack 1:drillrun 16:furyattack 19:mirrormove 29:roost 37:agility 47:drillpeck', // Fearow (LGPE)
  23: '1:wrap 1:leer 4:poisonsting 9:bite 12:glare 17:screech 20:acid 25:stockpile 25:spitup 25:swallow 28:acidspray 33:sludgebomb 36:gastroacid 38:belch 41:haze 44:coil 49:gunkshot', // Ekans (SV)
  24: '0:crunch 1:wrap 1:poisonsting 1:leer 1:bite 1:thunderfang 1:icefang 1:firefang 12:glare 17:screech 20:acid 27:stockpile 27:spitup 27:swallow 32:acidspray 39:sludgebomb 44:gastroacid 48:belch 51:haze 56:coil 63:gunkshot', // Arbok (SV)
  25: '1:tailwhip 1:growl 1:thundershock 1:quickattack 1:sweetkiss 1:charm 1:nastyplot 1:playnice 1:nuzzle 4:thunderwave 8:doubleteam 12:electroball 16:feint 20:spark 24:agility 28:irontail 30:volttackle 32:discharge 36:thunderbolt 40:lightscreen 44:thunder', // Pikachu (SV)
  26: '0:thunderpunch 1:tailwhip 1:growl 1:thundershock 1:thunderwave 1:thunder 1:agility 1:quickattack 1:doubleteam 1:lightscreen 1:sweetkiss 1:charm 1:spark 1:irontail 1:feint 1:nastyplot 1:discharge 1:electroball 1:playnice 1:nuzzle 5:thunderbolt', // Raichu (SV)
  27: '1:scratch 1:defensecurl 3:poisonsting 6:sandattack 9:rollout 12:furycutter 15:rapidspin 18:bulldoze 21:swift 24:furyswipes 27:agility 30:slash 33:dig 36:gyroball 39:swordsdance 42:sandstorm 45:earthquake', // Sandshrew (SV)
  28: '1:scratch 1:sandattack 1:poisonsting 1:defensecurl 1:crushclaw 9:rollout 12:furycutter 15:rapidspin 18:bulldoze 21:swift 26:furyswipes 31:sandtomb 36:slash 41:dig 46:gyroball 51:swordsdance 56:sandstorm 61:earthquake', // Sandslash (SV)
  29: '1:poisonsting 1:growl 5:scratch 10:tailwhip 15:furyswipes 20:toxicspikes 25:doublekick 30:bite 35:helpinghand 40:toxic 45:flatter 50:crunch 55:earthpower', // Nidoran♀ (SwSh)
  30: '1:scratch 1:tailwhip 1:poisonsting 1:growl 15:furyswipes 22:toxicspikes 29:doublekick 36:bite 43:helpinghand 50:toxic 57:flatter 64:crunch 71:earthpower', // Nidorina (SwSh)
  31: '0:superpower 1:scratch 1:doublekick 1:tailwhip 1:poisonsting 1:bite 1:growl 1:toxic 1:furyswipes 1:crunch 1:flatter 1:helpinghand 1:toxicspikes 1:earthpower', // Nidoqueen (SwSh)
  32: '1:poisonsting 1:leer 5:peck 10:focusenergy 15:furyattack 20:toxicspikes 25:doublekick 30:hornattack 35:helpinghand 40:toxic 45:flatter 50:poisonjab 55:earthpower', // Nidoran♂ (SwSh)
  33: '1:poisonsting 1:leer 1:peck 1:focusenergy 15:furyattack 22:toxicspikes 29:doublekick 36:hornattack 43:helpinghand 50:toxic 57:flatter 64:poisonjab 71:earthpower', // Nidorino (SwSh)
  34: '0:megahorn 1:doublekick 1:hornattack 1:furyattack 1:poisonsting 1:leer 1:peck 1:toxic 1:focusenergy 1:flatter 1:helpinghand 1:toxicspikes 1:poisonjab 1:earthpower', // Nidoking (SwSh)
  35: '1:pound 1:growl 1:sing 1:defensecurl 1:splash 1:sweetkiss 1:charm 1:copycat 1:disarmingvoice 4:storedpower 8:encore 12:afteryou 16:lifedew 20:metronome 24:moonlight 28:gravity 32:meteormash 36:followme 40:cosmicpower 44:moonblast 48:healingwish', // Clefairy (SV)
  36: '1:metronome 1:meteormash 1:moonblast 1:lifedew', // Clefable (SV)
  37: '1:tailwhip 1:ember 4:disable 8:quickattack 12:spite 16:incinerate 20:confuseray 24:willowisp 28:extrasensory 32:flamethrower 36:imprison 40:firespin 44:safeguard 48:inferno 52:fireblast', // Vulpix (SV)
  38: '1:tailwhip 1:flamethrower 1:quickattack', // Ninetales (SV)
  39: '1:pound 1:sing 1:disable 1:defensecurl 1:sweetkiss 1:charm 1:copycat 1:disarmingvoice 4:echoedvoice 8:covet 12:stockpile 12:spitup 12:swallow 16:round 20:rest 24:bodyslam 28:mimic 32:gyroball 36:hypervoice 44:doubleedge', // Jigglypuff (SV)
  40: '1:pound 1:bodyslam 1:doubleedge 1:sing 1:disable 1:mimic 1:defensecurl 1:rest 1:sweetkiss 1:charm 1:stockpile 1:spitup 1:swallow 1:hypervoice 1:covet 1:gyroball 1:copycat 1:round 1:echoedvoice 1:disarmingvoice 5:playrough', // Wigglytuff (SV)
  41: '1:supersonic 1:absorb 5:astonish 10:meanlook 15:poisonfang 20:quickguard 25:aircutter 30:bite 35:haze 40:venoshock 45:confuseray 50:airslash 55:leechlife', // Zubat (SwSh)
  42: '1:supersonic 1:absorb 1:screech 1:meanlook 1:astonish 15:poisonfang 20:quickguard 27:aircutter 34:bite 41:haze 48:venoshock 55:confuseray 62:airslash 69:leechlife', // Golbat (SwSh)
  43: '1:absorb 1:growth 4:acid 8:sweetscent 12:megadrain 14:poisonpowder 16:stunspore 18:sleeppowder 20:gigadrain 24:toxic 28:moonblast 32:grassyterrain 36:moonlight 40:petaldance', // Oddish (SV)
  44: '1:acid 1:absorb 1:growth 1:sweetscent 12:megadrain 14:poisonpowder 16:stunspore 18:sleeppowder 20:gigadrain 26:toxic 32:moonblast 38:grassyterrain 44:moonlight 50:petaldance', // Gloom (SV)
  45: '0:petalblizzard 1:acid 1:absorb 1:megadrain 1:growth 1:poisonpowder 1:stunspore 1:sleeppowder 1:petaldance 1:toxic 1:gigadrain 1:sweetscent 1:moonlight 1:grassyterrain 1:moonblast', // Vileplume (SV)
  46: '1:scratch 2:sleeppowder 4:stunspore 6:poisonpowder 9:absorb 12:growth 15:furyswipes 19:slash 23:leechlife 27:spore 31:xscissor', // Paras (LGPE)
  47: '1:scratch 1:leechseed 1:poisonpowder 1:stunspore 1:sleeppowder 1:screech 9:absorb 12:growth 15:furyswipes 19:slash 23:leechlife 33:spore 43:xscissor', // Parasect (LGPE)
  48: '1:tackle 1:disable 5:supersonic 11:confusion 13:poisonpowder 17:psybeam 23:stunspore 25:bugbuzz 29:sleeppowder 35:leechlife 37:zenheadbutt 41:poisonfang 47:psychic', // Venonat (SV)
  49: '0:airslash 1:tackle 1:supersonic 1:disable 1:quiverdance 11:confusion 13:poisonpowder 17:psybeam 23:stunspore 25:bugbuzz 29:sleeppowder 37:leechlife 41:zenheadbutt 47:poisonfang 55:psychic', // Venomoth (SV)
  50: '1:scratch 1:sandattack 4:growl 8:astonish 12:mudslap 16:bulldoze 20:suckerpunch 24:slash 28:sandstorm 32:dig 36:earthpower 40:earthquake 44:fissure', // Diglett (SV)
  51: '0:sandtomb 1:scratch 1:sandattack 1:growl 1:triattack 1:astonish 1:nightslash 12:mudslap 16:bulldoze 20:suckerpunch 24:slash 30:sandstorm 36:dig 42:earthpower 48:earthquake 54:fissure', // Dugtrio (SV)
  52: '1:growl 1:fakeout 4:feint 8:scratch 12:payday 16:bite 20:taunt 24:assurance 29:furyswipes 32:screech 36:slash 40:nastyplot 44:playrough', // Meowth (SV)
  53: '0:powergem 1:scratch 1:growl 1:fakeout 1:feint 1:switcheroo 12:payday 16:bite 20:taunt 24:assurance 31:furyswipes 36:screech 42:slash 48:nastyplot 54:playrough', // Persian (SV)
  54: '1:scratch 1:tailwhip 3:watergun 6:confusion 9:furyswipes 12:waterpulse 15:disable 18:zenheadbutt 21:screech 24:aquatail 27:soak 30:psychup 34:amnesia 39:wonderroom', // Psyduck (SV)
  55: '1:scratch 1:tailwhip 1:watergun 1:confusion 1:aquajet 9:furyswipes 12:waterpulse 15:disable 18:zenheadbutt 21:screech 24:aquatail 27:soak 30:psychup 36:amnesia 40:hydropump 45:wonderroom', // Golduck (SV)
  56: '1:scratch 1:leer 1:focusenergy 1:covet 5:furyswipes 8:lowkick 12:seismictoss 17:swagger 22:crosschop 26:assurance 29:thrash 33:closecombat 36:screech 40:stompingtantrum 44:outrage 48:finalgambit', // Mankey (SV)
  57: '1:scratch 1:leer 1:focusenergy 1:fling 5:furyswipes 8:lowkick 15:seismictoss 17:swagger 22:crosschop 26:assurance 30:thrash 35:ragefist 39:closecombat 44:screech 48:stompingtantrum 53:outrage 57:finalgambit', // Primeape (SV)
  58: '1:leer 1:ember 4:howl 8:bite 12:flamewheel 16:helpinghand 20:agility 24:firefang 28:retaliate 32:crunch 36:takedown 40:flamethrower 44:roar 48:playrough 52:reversal 56:flareblitz', // Growlithe (SV)
  59: '0:extremespeed 1:takedown 1:leer 1:bite 1:roar 1:ember 1:agility 1:flamewheel 1:reversal 1:crunch 1:helpinghand 1:howl 1:flareblitz 1:firefang 1:retaliate 1:playrough 5:flamethrower', // Arcanine (SV)
  60: '1:watergun 1:hypnosis 6:pound 12:mudshot 18:bubblebeam 24:raindance 30:bodyslam 36:earthpower 42:hydropump 48:bellydrum 54:doubleedge', // Poliwag (SV)
  61: '1:pound 1:watergun 1:hypnosis 1:mudshot 18:bubblebeam 24:raindance 32:bodyslam 40:earthpower 48:hydropump 56:bellydrum 66:doubleedge', // Poliwhirl (SV)
  62: '0:dynamicpunch 1:bodyslam 1:bubblebeam 1:hypnosis', // Poliwrath (SV)
  63: '1:teleport', // Abra (SwSh)
  64: '0:confusion 1:disable 1:teleport 1:kinesis 5:psybeam 10:reflect 15:allyswitch 20:psychocut 25:recover 30:psyshock 35:psychic 40:roleplay 45:futuresight 50:calmmind', // Kadabra (SwSh)
  65: '1:disable 1:confusion 1:teleport 1:kinesis 5:psybeam 10:reflect 15:allyswitch 20:psychocut 25:recover 30:psyshock 35:psychic 40:roleplay 45:futuresight 50:calmmind', // Alakazam (SwSh)
  66: '1:leer 1:lowkick 4:focusenergy 8:revenge 12:lowsweep 16:knockoff 20:scaryface 24:vitalthrow 29:strength 32:dualchop 36:bulkup 40:seismictoss 44:dynamicpunch 48:crosschop 52:doubleedge', // Machop (SwSh)
  67: '1:leer 1:lowkick 1:focusenergy 1:revenge 12:lowsweep 16:knockoff 20:scaryface 24:vitalthrow 31:strength 36:dualchop 42:bulkup 48:seismictoss 54:dynamicpunch 60:crosschop 66:doubleedge', // Machoke (SwSh)
  68: '1:leer 1:lowkick 1:focusenergy 1:revenge 1:wideguard 12:lowsweep 16:knockoff 20:scaryface 24:vitalthrow 31:strength 36:dualchop 42:bulkup 48:seismictoss 54:dynamicpunch 60:crosschop 66:doubleedge', // Machamp (SwSh)
  69: '1:vinewhip 7:growth 11:wrap 13:sleeppowder 15:poisonpowder 17:stunspore 23:acid 27:knockoff 29:sweetscent 35:gastroacid 39:razorleaf 41:poisonjab 47:slam 52:powerwhip', // Bellsprout (SV)
  70: '1:vinewhip 1:wrap 1:growth 13:sleeppowder 15:poisonpowder 17:stunspore 24:acid 29:knockoff 32:sweetscent 39:gastroacid 44:razorleaf 47:poisonjab 54:slam 58:powerwhip', // Weepinbell (SV)
  71: '0:leafstorm 1:vinewhip 1:razorleaf 1:sleeppowder 1:sweetscent 44:leafblade', // Victreebel (SV)
  72: '1:poisonsting 1:watergun 4:acid 8:wrap 12:supersonic 16:waterpulse 20:screech 24:bubblebeam 28:hex 32:acidarmor 36:poisonjab 40:surf 44:sludgewave 48:hydropump', // Tentacool (SV)
  73: '1:wrap 1:poisonsting 1:acid 1:watergun 1:reflecttype 12:supersonic 16:waterpulse 20:screech 24:bubblebeam 28:hex 34:acidarmor 40:poisonjab 46:surf 52:sludgewave 58:hydropump', // Tentacruel (SV)
  74: '1:tackle 1:defensecurl 6:rockpolish 10:rollout 12:bulldoze 16:rockthrow 18:smackdown 24:selfdestruct 28:stealthrock 30:rockblast 34:earthquake 36:explosion 40:doubleedge 42:stoneedge', // Geodude (SV)
  75: '1:tackle 1:defensecurl 1:rockpolish 10:rollout 12:bulldoze 16:rockthrow 18:smackdown 24:selfdestruct 30:stealthrock 34:rockblast 40:earthquake 44:explosion 50:doubleedge 54:stoneedge', // Graveler (SV)
  76: '1:tackle 1:defensecurl 1:rockpolish 1:heavyslam 16:rockthrow 18:smackdown 22:bulldoze 24:selfdestruct 30:stealthrock 34:rockblast 40:earthquake 44:explosion 50:doubleedge 54:stoneedge', // Golem (SV)
  77: '1:tackle 1:growl 5:tailwhip 10:ember 15:flamecharge 20:agility 25:flamewheel 30:stomp 35:firespin 41:takedown 45:inferno 50:fireblast 55:flareblitz', // Ponyta (SwSh)
  78: '0:smartstrike 1:tackle 1:tailwhip 1:growl 1:ember 1:quickattack 1:megahorn 1:poisonjab 15:flamecharge 20:agility 25:flamewheel 30:stomp 35:firespin 43:takedown 49:inferno 56:fireblast 63:flareblitz', // Rapidash (SwSh)
  79: '1:tackle 1:curse 3:growl 6:watergun 9:yawn 12:confusion 15:disable 18:waterpulse 21:headbutt 24:zenheadbutt 27:amnesia 30:surf 33:slackoff 36:psychic 39:psychup 42:raindance 45:healpulse', // Slowpoke (SV)
  80: '1:tackle 1:growl 1:watergun 1:withdraw 1:curse 9:yawn 12:confusion 15:disable 18:waterpulse 21:headbutt 24:zenheadbutt 27:amnesia 30:surf 33:slackoff 36:psychic 41:psychup 46:raindance 51:healpulse', // Slowbro (SV)
  81: '1:tackle 1:thundershock 4:supersonic 8:thunderwave 12:electroball 16:gyroball 20:spark 24:screech 28:magnetrise 32:flashcannon 36:discharge 40:metalsound 44:lightscreen 48:lockon 52:zapcannon', // Magnemite (SV)
  82: '0:triattack 1:tackle 1:supersonic 1:thundershock 1:thunderwave 1:electricterrain 12:electroball 16:gyroball 20:spark 24:screech 28:magnetrise 34:flashcannon 40:discharge 46:metalsound 52:lightscreen 58:lockon 64:zapcannon', // Magneton (SV)
  83: '1:sandattack 1:peck 5:leer 10:furycutter 15:cut 20:aerialace 25:aircutter 30:knockoff 35:falseswipe 40:slash 45:swordsdance 50:airslash 55:leafblade 60:agility 65:bravebird', // Farfetch'd (SwSh)
  84: '1:growl 1:peck 5:quickattack 9:furyattack 14:pluck 19:doublehit 23:agility 27:uproar 30:acupressure 33:swordsdance 36:drillpeck 39:endeavor 43:thrash', // Doduo (SV)
  85: '0:triattack 1:growl 1:peck 1:quickattack 12:furyattack 15:pluck 19:doublehit 23:agility 26:uproar 30:acupressure 34:swordsdance 38:drillpeck 43:endeavor 50:thrash', // Dodrio (SV)
  86: '1:headbutt 3:growl 7:charm 11:icywind 13:encore 17:iceshard 21:rest 23:aquaring 27:aurorabeam 31:aquajet 33:brine 37:takedown 41:dive 43:aquatail 47:icebeam 51:safeguard 53:snowscape', // Seel (SV)
  87: '0:sheercold 1:headbutt 1:growl 1:icywind 13:encore 17:iceshard 21:rest 23:aquaring 27:aurorabeam 31:aquajet 33:brine 39:takedown 45:dive 49:aquatail 55:icebeam 61:safeguard 65:snowscape', // Dewgong (SV)
  88: '1:pound 1:poisongas 4:harden 7:mudslap 12:disable 15:sludge 18:mudshot 21:minimize 26:toxic 29:sludgebomb 32:sludgewave 37:screech 40:gunkshot 43:acidarmor 46:belch 48:memento', // Grimer (SV)
  89: '1:pound 1:harden 1:poisongas 1:mudslap 12:disable 15:sludge 18:mudshot 21:minimize 26:toxic 29:sludgebomb 32:sludgewave 37:screech 40:gunkshot 46:acidarmor 52:belch 57:memento', // Muk (SV)
  90: '1:tackle 1:watergun 4:withdraw 8:iceshard 12:leer 16:whirlpool 20:supersonic 24:aurorabeam 28:protect 32:razorshell 36:irondefense 40:icebeam 44:shellsmash 48:hydropump', // Shellder (SV)
  91: '0:iciclespear 1:tackle 1:leer 1:supersonic 1:watergun 1:hydropump 1:icebeam 1:aurorabeam 1:withdraw 1:protect 1:spikes 1:whirlpool 1:irondefense 1:toxicspikes 1:iceshard 1:shellsmash 1:iciclecrash 5:razorshell', // Cloyster (SV)
  92: '1:confuseray 1:lick 4:hypnosis 8:meanlook 12:payback 16:spite 20:curse 24:hex 28:nightshade 32:suckerpunch 36:darkpulse 40:shadowball 44:destinybond 48:dreameater', // Gastly (SV)
  93: '0:shadowpunch 1:hypnosis 1:confuseray 1:lick 1:meanlook 12:payback 16:spite 20:curse 24:hex 30:nightshade 36:suckerpunch 42:darkpulse 48:shadowball 54:destinybond 60:dreameater', // Haunter (SV)
  94: '1:hypnosis 1:confuseray 1:lick 1:perishsong 1:meanlook 1:shadowpunch 1:reflecttype 12:payback 16:spite 20:curse 24:hex 30:nightshade 36:suckerpunch 42:darkpulse 48:shadowball 54:destinybond 60:dreameater', // Gengar (SV)
  95: '1:bind 1:tackle 1:rockthrow 1:harden 4:smackdown 8:rockpolish 12:dragonbreath 16:curse 20:rockslide 24:screech 28:sandtomb 32:stealthrock 36:slam 40:sandstorm 44:dig 48:irontail 52:stoneedge 56:doubleedge', // Onix (SwSh)
  96: '1:pound 1:hypnosis 5:disable 9:confusion 13:headbutt 17:poisongas 21:psybeam 25:psychup 29:zenheadbutt 33:swagger 37:psychic 41:nastyplot 45:psyshock 49:futuresight', // Drowzee (SV)
  97: '1:pound 1:disable 1:confusion 1:hypnosis 1:switcheroo 13:headbutt 17:poisongas 21:psybeam 25:psychup 32:zenheadbutt 37:swagger 42:psychic 47:nastyplot 51:psyshock 56:futuresight', // Hypno (SV)
  98: '1:leer 1:watergun 4:harden 8:metalclaw 12:mudshot 16:protect 20:bubblebeam 24:stomp 29:flail 32:razorshell 36:slam 40:swordsdance 44:crabhammer 48:guillotine', // Krabby (SwSh)
  99: '1:leer 1:watergun 1:harden 1:metalclaw 1:hammerarm 1:wideguard 12:mudshot 16:protect 20:bubblebeam 24:stomp 31:flail 36:razorshell 42:slam 48:swordsdance 54:crabhammer 60:guillotine', // Kingler (SwSh)
  100: '1:tackle 1:charge 4:thundershock 6:eerieimpulse 9:spark 11:rollout 13:screech 16:chargebeam 20:swift 22:electroball 26:selfdestruct 29:lightscreen 34:magnetrise 37:discharge 41:explosion 46:gyroball 50:mirrorcoat', // Voltorb (SV)
  101: '1:tackle 1:thundershock 1:charge 1:eerieimpulse 1:magneticflux 9:spark 11:rollout 13:screech 16:chargebeam 20:swift 22:electroball 26:selfdestruct 29:lightscreen 36:magnetrise 41:discharge 47:explosion 54:gyroball 58:mirrorcoat', // Electrode (SV)
  102: '1:absorb 1:hypnosis 5:reflect 10:leechseed 15:megadrain 20:confusion 25:synthesis 30:bulletseed 35:gigadrain 40:extrasensory 45:uproar 50:worryseed 55:solarbeam', // Exeggcute (SV)
  103: '0:stomp 1:absorb 1:megadrain 1:leechseed 1:solarbeam 1:confusion 1:hypnosis 1:reflect 1:gigadrain 1:synthesis 1:uproar 1:extrasensory 1:bulletseed 1:worryseed 1:seedbomb 1:leafstorm 1:woodhammer 1:psyshock', // Exeggutor (SV)
  104: '1:growl 1:mudslap 4:tailwhip 8:falseswipe 12:headbutt 16:retaliate 20:fling 24:stompingtantrum 29:bonerush 32:focusenergy 36:endeavor 40:bonemerang 44:thrash 48:doubleedge', // Cubone (SwSh)
  105: '1:tailwhip 1:growl 1:mudslap 1:falseswipe 12:headbutt 16:retaliate 20:fling 24:stompingtantrum 31:bonerush 36:focusenergy 42:endeavor 48:bonemerang 54:thrash 60:doubleedge', // Marowak (SwSh)
  106: '0:brickbreak 1:tackle 1:focusenergy 1:fakeout 1:helpinghand 1:lowsweep 4:doublekick 8:lowkick 12:endure 16:suckerpunch 21:wideguard 24:blazekick 28:feint 32:megakick 36:closecombat 40:reversal 44:highjumpkick 50:axekick', // Hitmonlee (SV)
  107: '0:drainpunch 1:tackle 1:focusenergy 1:fakeout 1:helpinghand 1:feint 4:machpunch 8:vacuumwave 12:detect 16:bulletpunch 21:quickguard 24:firepunch 24:icepunch 24:thunderpunch 28:agility 32:megapunch 36:closecombat 40:counter 44:focuspunch', // Hitmonchan (SV)
  108: '1:defensecurl 1:lick 6:rollout 12:supersonic 18:wrap 24:disable 30:stomp 36:knockoff 42:screech 48:slam 54:powerwhip 60:bellydrum', // Lickitung (SwSh)
  109: '1:tackle 1:poisongas 4:smog 8:smokescreen 12:clearsmog 16:assurance 20:sludge 24:haze 28:selfdestruct 32:sludgebomb 36:toxic 40:belch 44:explosion 48:memento 52:destinybond', // Koffing (SV)
  110: '0:doublehit 1:tackle 1:smokescreen 1:smog 1:poisongas 1:heatwave 12:clearsmog 16:assurance 20:sludge 24:haze 28:selfdestruct 32:sludgebomb 38:toxic 44:belch 50:explosion 56:memento 62:destinybond', // Weezing (SV)
  111: '1:tackle 1:tailwhip 5:smackdown 10:bulldoze 15:hornattack 20:scaryface 25:stomp 30:rockblast 35:drillrun 40:takedown 45:earthquake 50:stoneedge 55:megahorn 60:horndrill', // Rhyhorn (SV)
  112: '0:hammerarm 1:tackle 1:tailwhip 1:smackdown 1:bulldoze 15:hornattack 20:scaryface 25:stomp 30:rockblast 35:drillrun 40:takedown 47:earthquake 54:stoneedge 61:megahorn 68:horndrill', // Rhydon (SV)
  113: '1:pound 1:defensecurl 1:sweetkiss 1:charm 1:covet 1:copycat 1:disarmingvoice 4:tailwhip 8:echoedvoice 12:lifedew 16:sing 20:fling 24:takedown 28:healpulse 32:helpinghand 36:lightscreen 40:doubleedge 44:softboiled 48:lastresort 52:healingwish', // Chansey (SV)
  114: '1:bind 1:absorb 4:stunspore 8:growth 12:megadrain 16:vinewhip 20:poisonpowder 24:ancientpower 28:knockoff 32:gigadrain 36:sleeppowder 40:slam 44:tickle 48:powerwhip 52:ingrain 56:grassyterrain', // Tangela (SwSh)
  115: '1:pound 1:tailwhip 4:growl 8:fakeout 12:bite 16:stomp 20:focusenergy 24:headbutt 28:suckerpunch 32:doublehit 36:crunch 40:endure 44:reversal 48:outrage 52:lastresort', // Kangaskhan (SwSh)
  116: '1:leer 1:watergun 5:smokescreen 10:twister 15:focusenergy 20:dragonbreath 25:bubblebeam 30:agility 35:waterpulse 40:dragonpulse 45:hydropump 50:dragondance 55:raindance', // Horsea (SV)
  117: '1:leer 1:watergun 1:smokescreen 1:twister 15:focusenergy 20:dragonbreath 25:bubblebeam 30:agility 37:waterpulse 44:dragonpulse 51:hydropump 58:dragondance 65:raindance', // Seadra (SV)
  118: '1:tailwhip 1:peck 5:supersonic 10:waterpulse 15:hornattack 20:agility 25:aquaring 30:flail 35:waterfall 40:soak 45:megahorn 50:horndrill', // Goldeen (SwSh)
  119: '1:tailwhip 1:supersonic 1:peck 1:waterpulse 15:hornattack 20:agility 25:aquaring 30:flail 37:waterfall 44:soak 51:megahorn 58:horndrill', // Seaking (SwSh)
  120: '1:tackle 1:harden 4:watergun 8:confuseray 12:rapidspin 16:minimize 20:swift 24:psybeam 28:brine 32:lightscreen 36:powergem 40:psychic 44:surf 48:recover 52:cosmicpower 56:hydropump', // Staryu (SwSh)
  121: '1:tackle 1:watergun 1:hydropump 1:surf 1:psybeam 1:psychic 1:recover 1:harden 1:minimize 1:confuseray 1:lightscreen 1:swift 1:rapidspin 1:cosmicpower 1:brine 1:powergem', // Starmie (SwSh)
  122: '1:pound 1:batonpass 1:encore 1:copycat 1:powerswap 1:guardswap 1:wideguard 1:quickguard 12:confusion 16:roleplay 20:protect 24:recycle 28:psybeam 32:mimic 36:lightscreen 36:reflect 36:safeguard 40:suckerpunch 44:dazzlinggleam 48:psychic 52:teeterdance', // Mr. Mime (SwSh)
  123: '1:leer 1:quickattack 4:furycutter 8:falseswipe 12:wingattack 16:doubleteam 20:doublehit 24:slash 28:focusenergy 32:agility 36:airslash 40:xscissor 44:swordsdance', // Scyther (SV)
  124: '1:pound 1:lick 1:powdersnow 1:sweetkiss 1:copycat 12:confusion 16:covet 20:sing 24:faketears 28:icepunch 34:psychic 40:lovelykiss 46:meanlook 52:perishsong 58:blizzard', // Jynx (SwSh)
  125: '1:leer 1:thundershock 1:quickattack 1:charge 12:swift 16:shockwave 20:thunderwave 24:screech 28:thunderpunch 34:discharge 40:lowkick 46:thunderbolt 52:lightscreen 58:thunder 64:gigaimpact', // Electabuzz (SV)
  126: '1:leer 1:ember 1:smokescreen 1:smog 12:clearsmog 16:flamewheel 20:confuseray 24:scaryface 28:firepunch 34:lavaplume 40:lowkick 46:flamethrower 52:sunnyday 58:fireblast 64:hyperbeam', // Magmar (SV)
  127: '1:visegrip 1:harden 4:focusenergy 8:bind 12:seismictoss 16:bugbite 20:stormthrow 24:doublehit 28:vitalthrow 32:xscissor 36:strength 40:swordsdance 44:submission 48:guillotine 52:superpower', // Pinsir (SwSh)
  128: '1:tackle 1:tailwhip 5:workup 10:payback 15:assurance 20:hornattack 25:scaryface 30:zenheadbutt 35:ragingbull 40:rest 45:swagger 50:thrash 55:doubleedge 60:gigaimpact', // Tauros (SV)
  129: '1:splash 15:tackle 25:flail', // Magikarp (SV)
  130: '0:bite 1:tackle 1:leer 1:splash 1:flail 1:twister 4:whirlpool 8:icefang 12:brine 16:scaryface 21:waterfall 24:crunch 28:raindance 32:aquatail 36:dragondance 40:hydropump 44:hurricane 48:thrash 52:hyperbeam', // Gyarados (SV)
  131: '1:growl 1:watergun 5:sing 10:mist 15:lifedew 20:iceshard 25:confuseray 30:waterpulse 35:brine 40:bodyslam 45:icebeam 50:raindance 55:hydropump 60:perishsong 65:sheercold', // Lapras (SV)
  132: '1:transform', // Ditto (SV)
  133: '1:tackle 1:tailwhip 1:growl 1:helpinghand 1:covet 5:sandattack 10:quickattack 15:babydolleyes 20:swift 25:bite 30:copycat 35:batonpass 40:takedown 45:charm 50:doubleedge 55:lastresort', // Eevee (SV)
  134: '0:watergun 1:tackle 1:takedown 1:doubleedge 1:tailwhip 1:bite 1:growl 1:swift 1:charm 1:batonpass 1:helpinghand 1:covet 1:copycat 5:sandattack 10:quickattack 15:babydolleyes 20:haze 25:waterpulse 30:aurorabeam 35:aquaring 40:muddywater 45:acidarmor 50:hydropump 55:lastresort', // Vaporeon (SV)
  135: '0:thundershock 1:tackle 1:takedown 1:doubleedge 1:tailwhip 1:bite 1:growl 1:swift 1:charm 1:batonpass 1:helpinghand 1:covet 1:copycat 5:sandattack 10:quickattack 15:babydolleyes 20:thunderwave 25:doublekick 30:thunderfang 35:pinmissile 40:discharge 45:agility 50:thunder 55:lastresort', // Jolteon (SV)
  136: '0:ember 1:tackle 1:takedown 1:doubleedge 1:tailwhip 1:growl 1:swift 1:charm 1:batonpass 1:helpinghand 1:covet 1:copycat 5:sandattack 10:quickattack 15:babydolleyes 20:smog 25:bite 30:firefang 35:firespin 40:lavaplume 45:scaryface 50:flareblitz 55:lastresort', // Flareon (SV)
  137: '1:tackle 1:conversion 5:recycle 10:magnetrise 15:thundershock 20:psybeam 25:conversion2 30:agility 35:recover 40:discharge 45:triattack 50:doubleedge 55:lockon 60:zapcannon', // Porygon (SV)
  138: '1:bind 1:withdraw 5:rollout 10:sandattack 15:watergun 20:leer 25:mudshot 30:ancientpower 35:brine 41:protect 45:rockblast 50:surf 55:shellsmash 60:hydropump', // Omanyte (SwSh)
  139: '0:crunch 1:bind 1:sandattack 1:withdraw 1:rollout 15:watergun 20:leer 25:mudshot 30:ancientpower 35:brine 43:protect 49:rockblast 56:surf 63:shellsmash 70:hydropump', // Omastar (SwSh)
  140: '1:absorb 1:harden 5:scratch 10:sandattack 15:aquajet 20:leer 25:mudshot 30:ancientpower 35:brine 41:protect 45:leechlife 50:liquidation 55:metalsound 60:stoneedge', // Kabuto (SwSh)
  141: '0:slash 1:scratch 1:sandattack 1:absorb 1:harden 1:feint 1:nightslash 15:aquajet 20:leer 25:mudshot 30:ancientpower 35:brine 43:protect 49:leechlife 56:liquidation 63:metalsound 70:stoneedge', // Kabutops (SwSh)
  142: '1:bite 1:ancientpower 5:supersonic 10:wingattack 15:scaryface 20:rockslide 25:roar 30:crunch 35:ironhead 40:takedown 45:stoneedge 50:agility 55:hyperbeam 60:gigaimpact', // Aerodactyl (SwSh)
  143: '1:tackle 1:screech 1:defensecurl 1:metronome 1:lick 1:flail 1:stockpile 1:swallow 1:recycle 1:block 1:covet 1:fling 1:lastresort 12:yawn 16:bite 20:rest 20:snore 20:sleeptalk 24:crunch 28:bodyslam 32:heavyslam 36:amnesia 40:highhorsepower 44:hammerarm 48:bellydrum 52:belch 56:gigaimpact', // Snorlax (SV)
  144: '1:gust 1:mist 5:powdersnow 10:reflect 15:iceshard 20:agility 25:ancientpower 30:tailwind 35:freezedry 40:roost 45:icebeam 50:snowscape 55:hurricane 60:haze 65:blizzard 70:sheercold', // Articuno (SV)
  145: '1:peck 1:thunderwave 5:thundershock 10:lightscreen 15:pluck 20:agility 25:ancientpower 30:charge 35:drillpeck 40:roost 45:discharge 50:raindance 55:thunder 60:detect 65:magneticflux 70:zapcannon', // Zapdos (SV)
  146: '1:gust 1:leer 5:ember 10:safeguard 15:wingattack 20:agility 25:ancientpower 30:incinerate 35:airslash 40:roost 45:heatwave 50:sunnyday 55:hurricane 60:endure 65:overheat 70:skyattack', // Moltres (SV)
  147: '1:wrap 1:leer 5:twister 10:thunderwave 15:dragontail 20:agility 25:slam 31:aquatail 35:dragonrush 40:safeguard 45:raindance 50:dragondance 55:outrage 60:hyperbeam', // Dratini (SV)
  148: '1:wrap 1:leer 1:thunderwave 1:twister 15:dragontail 20:agility 25:slam 33:aquatail 39:dragonrush 46:safeguard 53:raindance 60:dragondance 67:outrage 74:hyperbeam', // Dragonair (SV)
  149: '0:hurricane 1:firepunch 1:thunderpunch 1:wingattack 1:wrap 1:leer 1:thunderwave 1:twister 1:extremespeed 1:roost 15:dragontail 20:agility 25:slam 33:aquatail 39:dragonrush 41:outrage 46:safeguard 53:raindance 62:dragondance 80:hyperbeam', // Dragonite (SV)
  150: '1:disable 1:confusion 1:swift 1:lifedew 8:ancientpower 16:psychocut 24:safeguard 32:amnesia 40:aurasphere 48:psychic 56:powerswap 56:guardswap 64:mist 72:psystrike 80:recover 88:futuresight', // Mewtwo (SV)
  151: '1:pound 1:reflecttype 10:amnesia 20:batonpass 30:ancientpower 40:lifedew 50:nastyplot 50:psychic 60:metronome 70:imprison 80:transform 90:aurasphere', // Mew (SV)
  // Johto
  152: '1:tackle 1:growl 6:razorleaf 9:poisonpowder 12:synthesis 17:reflect 20:magicalleaf 23:leechseed 28:sweetscent 31:lightscreen 34:bodyslam 39:safeguard 42:gigadrain 45:solarbeam', // Chikorita (SV)
  153: '1:tackle 1:growl 1:razorleaf 1:poisonpowder 12:synthesis 18:reflect 22:magicalleaf 26:leechseed 32:sweetscent 36:lightscreen 40:bodyslam 46:safeguard 50:gigadrain 54:solarbeam', // Bayleef (SV)
  154: '0:petaldance 1:tackle 1:growl 1:razorleaf 1:poisonpowder 1:petalblizzard 12:synthesis 18:reflect 22:magicalleaf 26:leechseed 34:sweetscent 40:lightscreen 46:bodyslam 54:safeguard 60:gigadrain 65:solarbeam', // Meganium (SV)
  155: '1:tackle 1:leer 6:smokescreen 10:ember 13:quickattack 19:flamewheel 22:defensecurl 28:flamecharge 31:swift 37:lavaplume 40:flamethrower 46:inferno 49:rollout 55:doubleedge 58:overheat 64:eruption', // Cyndaquil (SV)
  156: '1:tackle 1:leer 1:smokescreen 10:ember 13:quickattack 20:flamewheel 24:defensecurl 31:swift 35:flamecharge 42:lavaplume 46:flamethrower 53:inferno 57:rollout 64:doubleedge 68:overheat 75:eruption', // Quilava (SV)
  157: '1:tackle 1:doubleedge 1:leer 1:ember 1:gyroball 1:smokescreen 1:eruption 13:quickattack 20:flamewheel 24:defensecurl 31:swift 35:flamecharge 43:lavaplume 48:flamethrower 56:inferno 61:rollout 74:overheat', // Typhlosion (SV)
  158: '1:scratch 1:leer 6:watergun 9:bite 13:scaryface 19:icefang 22:flail 27:crunch 30:slash 33:screech 37:thrash 41:aquatail 45:superpower 50:hydropump', // Totodile (SV)
  159: '1:scratch 1:leer 1:watergun 13:bite 15:scaryface 21:icefang 24:flail 30:crunch 34:slash 37:screech 42:thrash 47:aquatail 50:superpower 55:hydropump', // Croconaw (SV)
  160: '1:scratch 1:leer 1:watergun 1:agility 13:bite 15:scaryface 21:icefang 24:flail 32:crunch 37:slash 44:screech 51:thrash 59:aquatail 65:superpower 70:hydropump', // Feraligatr (SV)
  161: '1:scratch 4:defensecurl 7:quickattack 13:furyswipes 16:helpinghand 19:followme 25:slam 28:rest 31:suckerpunch 36:amnesia 39:batonpass 42:doubleedge 47:hypervoice', // Sentret (SV)
  162: '0:agility 1:scratch 1:quickattack 1:defensecurl 1:coil 13:furyswipes 17:helpinghand 21:followme 28:slam 32:rest 36:suckerpunch 42:amnesia 46:batonpass 50:doubleedge 56:hypervoice', // Furret (SV)
  163: '1:growl 1:peck 3:tackle 6:echoedvoice 9:confusion 12:reflect 15:defog 18:airslash 21:extrasensory 24:takedown 27:uproar 30:roost 33:moonblast 36:hypnosis 39:dreameater', // Hoothoot (SV)
  164: '1:tackle 1:growl 1:peck 1:skyattack 1:echoedvoice 9:confusion 12:reflect 15:defog 18:airslash 23:extrasensory 28:takedown 33:uproar 38:roost 43:moonblast 48:hypnosis 53:dreameater', // Noctowl (SV)
  165: '1:tackle 5:supersonic 8:swift 12:lightscreen 12:reflect 12:safeguard 15:machpunch 19:roost 22:strugglebug 26:batonpass 29:agility 33:bugbuzz 36:airslash 40:doubleedge', // Ledyba (BDSP)
  166: '1:tackle 1:supersonic 1:swift 12:lightscreen 12:reflect 12:safeguard 15:machpunch 20:roost 24:strugglebug 29:batonpass 33:agility 38:bugbuzz 42:airslash 47:doubleedge', // Ledian (BDSP)
  167: '1:poisonsting 1:stringshot 5:absorb 8:infestation 12:scaryface 15:nightshade 19:shadowsneak 22:furyswipes 26:suckerpunch 29:agility 33:pinmissile 36:psychic 40:poisonjab 44:crosspoison 47:stickyweb 51:toxicthread', // Spinarak (SV)
  168: '0:swordsdance 1:poisonsting 1:fellstinger 1:absorb 1:stringshot 1:bugbite 1:focusenergy 8:infestation 12:scaryface 15:nightshade 19:shadowsneak 23:furyswipes 28:suckerpunch 31:agility 35:pinmissile 41:psychic 46:poisonjab 50:crosspoison 54:stickyweb 59:toxicthread', // Ariados (SV)
  169: '0:crosspoison 1:tailwind 1:toxic 1:screech 1:absorb 1:supersonic 1:astonish 1:meanlook 15:poisonfang 20:quickguard 27:aircutter 34:bite 41:haze 48:venoshock 55:confuseray 62:airslash 69:leechlife', // Crobat (SwSh)
  170: '1:supersonic 1:watergun 4:electroball 8:thunderwave 12:bubblebeam 16:confuseray 20:spark 24:charge 28:discharge 32:aquaring 36:flail 40:takedown 44:hydropump', // Chinchou (SV)
  171: '0:swallow 0:spitup 0:stockpile 1:eerieimpulse 1:supersonic 1:watergun 1:thunderwave 1:electroball 12:bubblebeam 16:confuseray 20:spark 24:charge 30:discharge 36:aquaring 42:flail 48:takedown 54:hydropump', // Lanturn (SV)
  172: '1:tailwhip 1:thundershock 4:playnice 8:sweetkiss 12:nuzzle 16:nastyplot 20:charm', // Pichu (SV)
  173: '1:pound 1:splash 1:copycat 4:sing 8:sweetkiss 12:disarmingvoice 16:encore 20:charm', // Cleffa (SV)
  174: '1:pound 1:sing 1:copycat 4:defensecurl 8:sweetkiss 12:disarmingvoice 16:disable 20:charm', // Igglybuff (SV)
  175: '1:growl 1:pound 4:sweetkiss 8:lifedew 12:charm 16:ancientpower 20:yawn 24:metronome 28:afteryou 32:doubleedge 36:safeguard 40:followme 44:batonpass 48:lastresort 52:wish', // Togepi (SwSh)
  176: '0:fairywind 1:growl 1:pound 1:sweetkiss 1:lifedew 12:charm 16:ancientpower 20:yawn 24:metronome 28:afteryou 32:doubleedge 36:safeguard 40:followme 44:batonpass 48:lastresort 52:wish', // Togetic (SwSh)
  177: '1:peck 1:leer 5:storedpower 10:teleport 15:confuseray 20:nightshade 26:psychoshift 30:powerswap 35:guardswap 35:psychic 40:wish 45:futuresight', // Natu (SwSh)
  178: '0:airslash 1:tailwind 1:peck 1:leer 1:storedpower 1:teleport 15:confuseray 20:nightshade 28:psychoshift 34:powerswap 34:guardswap 41:psychic 48:wish 55:futuresight', // Xatu (SwSh)
  179: '1:tackle 1:growl 4:thunderwave 8:thundershock 11:cottonspore 15:charge 18:takedown 22:electroball 25:confuseray 29:powergem 32:discharge 36:cottonguard 39:dazzlinggleam 43:lightscreen 46:thunder', // Mareep (SV)
  180: '1:tackle 1:growl 6:thundershock 9:thunderwave 11:cottonspore 16:charge 20:takedown 25:electroball 29:confuseray 34:powergem 38:discharge 43:cottonguard 47:dazzlinggleam 52:lightscreen 56:thunder', // Flaaffy (SV)
  181: '0:thunderpunch 1:firepunch 1:tackle 1:growl 1:thundershock 1:thunderwave 1:dragonpulse 1:magneticflux 1:zapcannon 11:cottonspore 16:charge 20:takedown 25:electroball 29:confuseray 35:powergem 40:discharge 46:cottonguard 51:dazzlinggleam 57:lightscreen 62:thunder', // Ampharos (SV)
  182: '0:petalblizzard 1:acid 1:absorb 1:megadrain 1:growth 1:poisonpowder 1:stunspore 1:sleeppowder 1:petaldance 1:toxic 1:gigadrain 1:sweetscent 1:moonlight 1:quiverdance 1:grassyterrain 1:moonblast', // Bellossom (SV)
  183: '1:tackle 1:helpinghand 1:tailwhip 1:watergun 1:rollout 1:defensecurl 6:bubblebeam 9:charm 12:slam 15:bounce 19:aquatail 21:playrough 24:aquaring 27:raindance 30:hydropump 33:doubleedge 36:superpower', // Marill (SV)
  184: '1:tackle 1:helpinghand 1:tailwhip 1:watergun 1:rollout 1:defensecurl 6:bubblebeam 9:charm 12:slam 15:bounce 21:aquatail 25:playrough 30:aquaring 35:raindance 40:hydropump 45:doubleedge 50:superpower', // Azumarill (SV)
  185: '0:slam 1:woodhammer 1:stoneedge 1:copycat 1:hammerarm 1:flail 1:faketears 1:rockthrow 12:block 16:mimic 20:rocktomb 24:tearfullook 28:suckerpunch 32:rockslide 36:lowkick 40:counter 44:doubleedge 48:headsmash', // Sudowoodo (SV)
  186: '0:bounce 1:bodyslam 1:bubblebeam 1:doubleedge 1:earthpower 1:hypervoice 1:hypnosis 1:mudshot 1:perishsong 1:swagger 1:watergun 1:pound 1:hydropump 1:bellydrum 1:raindance', // Politoed (SV)
  187: '1:splash 1:tackle 4:tailwhip 6:absorb 8:fairywind 10:poisonpowder 10:stunspore 10:sleeppowder 12:bulletseed 15:synthesis 19:leechseed 22:megadrain 24:acrobatics 27:cottonspore 29:uturn 32:gigadrain 35:bounce 38:memento', // Hoppip (SV)
  188: '1:splash 1:tailwhip 1:absorb 1:synthesis 8:tackle 10:fairywind 12:poisonpowder 12:stunspore 12:sleeppowder 15:bulletseed 20:leechseed 24:megadrain 28:acrobatics 31:cottonspore 34:uturn 37:gigadrain 41:bounce 44:memento', // Skiploom (SV)
  189: '1:splash 1:tailwhip 1:absorb 1:synthesis 8:tackle 10:fairywind 12:poisonpowder 12:stunspore 12:sleeppowder 15:bulletseed 20:leechseed 24:megadrain 30:acrobatics 35:cottonspore 39:uturn 43:gigadrain 49:bounce 55:memento', // Jumpluff (SV)
  190: '1:scratch 1:tailwhip 4:sandattack 8:astonish 11:batonpass 15:tickle 18:furyswipes 22:swift 25:screech 29:agility 32:doublehit 36:fling 39:nastyplot 43:lastresort', // Aipom (SV)
  191: '1:tackle 1:growth 7:absorb 10:megadrain 16:razorleaf 19:worryseed 22:gigadrain 25:endeavor 28:synthesis 31:solarbeam 34:doubleedge 36:sunnyday 39:seedbomb', // Sunkern (SV)
  192: '1:pound 1:tackle 1:growth 4:ingrain 7:absorb 10:megadrain 13:leechseed 16:razorleaf 19:worryseed 22:gigadrain 25:bulletseed 28:petaldance 31:solarbeam 34:doubleedge 39:sunnyday 43:leafstorm 50:petalblizzard', // Sunflora (SV)
  193: '1:tackle 6:quickattack 11:doubleteam 14:aircutter 17:detect 22:supersonic 27:uproar 30:bugbite 33:ancientpower 38:hypnosis 43:wingattack 46:screech 49:uturn 54:airslash 57:bugbuzz', // Yanma (SV)
  194: '1:tailwhip 1:watergun 4:raindance 8:mudshot 12:mist 12:haze 16:slam 21:yawn 24:aquatail 28:muddywater 32:amnesia 36:toxic 40:earthquake', // Wooper (SV)
  195: '1:tailwhip 1:watergun 1:raindance 1:mudshot 12:mist 12:haze 16:slam 23:yawn 28:aquatail 34:muddywater 40:amnesia 46:toxic 52:earthquake', // Quagsire (SV)
  196: '0:confusion 1:tackle 1:takedown 1:doubleedge 1:tailwhip 1:bite 1:growl 1:copycat 1:covet 1:helpinghand 1:charm 1:batonpass 5:sandattack 10:quickattack 15:babydolleyes 20:swift 25:psybeam 30:morningsun 35:powerswap 40:psychic 45:psychup 50:futuresight 55:lastresort', // Espeon (SV)
  197: '0:snarl 1:charm 1:tackle 1:takedown 1:doubleedge 1:tailwhip 1:bite 1:growl 1:copycat 1:covet 1:helpinghand 1:swift 1:batonpass 5:sandattack 10:quickattack 15:babydolleyes 20:confuseray 25:assurance 30:moonlight 35:guardswap 40:darkpulse 45:screech 50:meanlook 55:lastresort', // Umbreon (SV)
  198: '1:peck 1:astonish 5:gust 11:haze 15:wingattack 21:nightshade 25:assurance 31:taunt 35:meanlook 40:foulplay 50:suckerpunch 55:torment 60:quash', // Murkrow (SV)
  199: '1:chillyreception 1:futuresight 1:curse 1:tackle 1:growl 1:watergun 1:powergem 1:nastyplot 1:swagger 9:yawn 12:confusion 15:disable 18:waterpulse 21:headbutt 27:amnesia 30:surf 33:slackoff 36:psychic 39:psychup 42:raindance 45:healpulse', // Slowking (SV)
  200: '1:growl 1:confusion 10:astonish 14:confuseray 19:meanlook 23:hex 28:psybeam 32:painsplit 37:payback 41:shadowball 46:perishsong 50:powergem', // Misdreavus (SV)
  201: '1:hiddenpower', // Unown (BDSP)
  202: '0:counter 0:mirrorcoat 0:safeguard 0:destinybond 1:splash 1:charm 1:encore 1:amnesia', // Wobbuffet (SwSh)
  203: '1:tackle 1:growl 1:astonish 1:powerswap 1:guardswap 5:confusion 10:assurance 14:stomp 19:psybeam 23:agility 28:doublehit 32:twinbeam 37:crunch 41:batonpass 46:nastyplot 50:psychic', // Girafarig (SV)
  204: '1:tackle 1:protect 6:selfdestruct 9:bugbite 12:takedown 17:rapidspin 20:rollout 23:curse 28:spikes 31:payback 34:explosion 39:irondefense 42:gyroball 45:doubleedge', // Pineco (SV)
  205: '0:heavyslam 1:magnetrise 1:toxicspikes 1:bugbite 1:protect 1:zapcannon 1:selfdestruct 1:tackle 12:takedown 17:rapidspin 20:rollout 23:curse 28:spikes 32:payback 36:explosion 42:irondefense 46:gyroball 50:doubleedge', // Forretress (SV)
  206: '1:defensecurl 1:flail 4:mudslap 8:rollout 12:glare 16:screech 20:ancientpower 24:drillrun 28:yawn 32:hyperdrill 36:roost 40:dragonrush 44:coil 48:doubleedge 52:endeavor', // Dunsparce (SV)
  207: '1:poisonsting 4:sandattack 7:harden 10:knockoff 13:quickattack 16:furycutter 19:poisontail 22:acrobatics 27:slash 30:uturn 35:screech 40:xscissor 45:crabhammer 50:swordsdance', // Gligar (SV)
  208: '1:crunch 1:thunderfang 1:icefang 1:firefang 1:rockpolish 1:tackle 1:harden 1:bind 1:rockthrow 4:smackdown 8:autotomize 12:dragonbreath 16:curse 20:rockslide 24:screech 28:sandtomb 32:stealthrock 36:slam 40:sandstorm 44:dig 48:irontail 52:stoneedge 56:doubleedge 60:magnetrise', // Steelix (SwSh)
  209: '1:tackle 1:tailwhip 1:growl 1:scaryface 1:charm 1:thunderfang 1:icefang 1:firefang 7:bite 13:lick 19:headbutt 25:roar 31:lastresort 37:playrough 43:payback 49:crunch', // Snubbull (SV)
  210: '1:outrage 1:tackle 1:tailwhip 1:growl 1:icefang 1:scaryface 1:firefang 1:charm 1:thunderfang 7:bite 13:lick 19:headbutt 27:roar 35:lastresort 43:playrough 51:payback 59:crunch', // Granbull (SV)
  211: '1:tackle 1:poisonsting 4:harden 8:watergun 12:fellstinger 16:minimize 20:spikes 24:brine 28:poisonjab 32:pinmissile 36:toxicspikes 40:stockpile 40:spitup 44:toxic 48:aquatail 52:acupressure 56:destinybond', // Qwilfish (SV)
  212: '0:bulletpunch 1:falseswipe 1:wingattack 1:leer 1:agility 1:quickattack 1:airslash 1:furycutter 12:metalclaw 16:doubleteam 20:doublehit 24:slash 28:focusenergy 32:irondefense 36:ironhead 40:xscissor 44:swordsdance', // Scizor (SV)
  213: '1:withdraw 1:wrap 5:rollout 10:strugglebug 15:rockthrow 20:safeguard 25:rest 30:bugbite 35:powersplit 35:guardsplit 40:rockslide 45:gastroacid 50:stickyweb 55:powertrick 60:stoneedge 65:shellsmash', // Shuckle (SwSh)
  214: '1:tackle 1:leer 1:armthrust 5:furyattack 10:endure 15:aerialace 20:hornattack 25:counter 30:brickbreak 35:pinmissile 40:throatchop 45:thrash 50:swordsdance 55:megahorn 60:closecombat', // Heracross (SV)
  215: '1:scratch 1:leer 6:taunt 12:quickattack 18:metalclaw 24:icywind 30:furyswipes 36:honeclaws 42:beatup 48:agility 54:screech 60:slash', // Sneasel (SV)
  216: '1:scratch 1:lick 1:covet 1:fling 1:babydolleyes 8:furyswipes 13:payback 17:sweetscent 22:slash 25:playnice 29:playrough 33:charm 37:rest 37:snore 41:thrash', // Teddiursa (SV)
  217: '1:scratch 1:leer 1:lick 1:covet 1:faketears 8:furyswipes 13:payback 17:sweetscent 22:slash 25:playnice 29:playrough 35:scaryface 41:rest 41:snore 48:highhorsepower 56:thrash 64:hammerarm', // Ursaring (SV)
  218: '1:smog 1:yawn 6:ember 8:rockthrow 13:harden 20:clearsmog 22:ancientpower 27:incinerate 29:rockslide 34:lavaplume 36:amnesia 41:bodyslam 43:recover 48:flamethrower 50:earthpower', // Slugma (SV)
  219: '0:shellsmash 1:ember 1:rockthrow 1:smog 1:yawn 1:earthpower 13:harden 20:clearsmog 22:ancientpower 27:incinerate 29:rockslide 34:lavaplume 36:amnesia 43:bodyslam 47:recover 54:flamethrower', // Magcargo (SV)
  220: '1:tackle 1:mudslap 5:powdersnow 10:flail 15:iceshard 20:mist 25:endure 30:icywind 35:amnesia 40:takedown 45:earthquake 50:blizzard', // Swinub (SV)
  221: '0:icefang 1:tackle 1:flail 1:powdersnow 1:mudslap 1:ancientpower 15:iceshard 20:mist 25:endure 30:icywind 37:amnesia 44:takedown 51:earthquake 58:blizzard 65:thrash', // Piloswine (SV)
  222: '1:tackle 1:harden 5:watergun 10:aquaring 15:endure 20:ancientpower 25:bubblebeam 30:flail 35:lifedew 40:powergem 45:earthpower 50:recover 55:mirrorcoat', // Corsola (SwSh)
  223: '1:watergun 1:helpinghand 4:waterpulse 8:focusenergy 12:psybeam 16:aurorabeam 20:bubblebeam 24:lockon 28:bulletseed 32:icebeam 36:hydropump 40:soak 44:hyperbeam', // Remoraid (SwSh)
  224: '0:octazooka 1:gunkshot 1:rockblast 1:helpinghand 1:watergun 1:wrap 1:waterpulse 1:focusenergy 12:psybeam 16:aurorabeam 20:bubblebeam 24:lockon 30:bulletseed 36:icebeam 42:hydropump 48:soak 54:hyperbeam', // Octillery (SwSh)
  225: '1:present 25:drillpeck', // Delibird (SV)
  226: '1:psybeam 1:bulletseed 1:roost 1:tackle 1:watergun 1:supersonic 1:wingattack 12:waterpulse 16:wideguard 20:agility 24:bubblebeam 28:headbutt 32:airslash 36:aquaring 40:bounce 44:takedown 48:hydropump', // Mantine (SwSh)
  227: '1:leer 1:peck 4:sandattack 8:furyattack 12:metalclaw 16:agility 20:wingattack 24:slash 28:steelwing 32:payback 36:drillpeck 40:metalsound 44:spikes 48:irondefense 52:bravebird', // Skarmory (SV)
  228: '1:leer 1:ember 4:howl 8:smog 13:roar 16:bite 20:incinerate 25:beatup 28:firefang 32:torment 37:comeuppance 40:foulplay 44:flamethrower 49:crunch 52:nastyplot 56:inferno', // Houndour (SV)
  229: '1:leer 1:ember 1:smog 1:thunderfang 1:howl 1:nastyplot 13:roar 16:bite 20:incinerate 26:beatup 30:firefang 35:torment 41:comeuppance 45:foulplay 50:flamethrower 56:crunch 62:inferno', // Houndoom (SV)
  230: '1:leer 1:watergun 1:smokescreen 1:twister 1:whirlpool 1:yawn 15:focusenergy 20:dragonbreath 25:bubblebeam 30:agility 37:waterpulse 44:dragonpulse 51:hydropump 58:dragondance 65:raindance 72:wavecrash', // Kingdra (SV)
  231: '1:tackle 1:growl 1:defensecurl 6:flail 10:rollout 15:bulldoze 19:endure 24:slam 28:takedown 33:charm 37:lastresort 42:doubleedge', // Phanpy (SV)
  232: '0:furyattack 1:hornattack 1:growl 1:defensecurl 1:thunderfang 1:firefang 1:bulldoze 6:rapidspin 10:rollout 15:assurance 19:knockoff 24:slam 30:stompingtantrum 37:scaryface 43:earthquake 50:gigaimpact', // Donphan (SV)
  233: '1:tackle 1:defensecurl 1:conversion 1:recycle 1:magnetrise 15:thundershock 20:psybeam 25:conversion2 30:agility 35:recover 40:discharge 45:triattack 50:lockon 55:zapcannon 60:hyperbeam', // Porygon2 (SV)
  234: '1:tackle 3:leer 7:astonish 10:hypnosis 13:stomp 16:sandattack 21:takedown 23:confuseray 27:calmmind 32:roleplay 37:zenheadbutt 49:imprison 55:doubleedge', // Stantler (SV)
  235: '1:sketch 11:sketch 21:sketch 31:sketch 41:sketch 51:sketch 61:sketch 71:sketch 81:sketch 91:sketch', // Smeargle (SV)
  236: '1:tackle 1:focusenergy 1:fakeout 1:helpinghand', // Tyrogue (SV)
  237: '0:triplekick 1:tackle 1:feint 1:helpinghand 1:focusenergy 1:fakeout 4:quickattack 8:gyroball 12:detect 16:rapidspin 21:wideguard 21:quickguard 24:suckerpunch 28:agility 32:dig 36:closecombat 40:counter 44:endeavor', // Hitmontop (SV)
  238: '1:lick 1:pound 4:powdersnow 8:copycat 12:confusion 16:covet 20:sing 24:faketears 28:icepunch 32:psychic 36:sweetkiss 40:meanlook 44:perishsong 48:blizzard', // Smoochum (SwSh)
  239: '1:leer 1:quickattack 4:thundershock 8:charge 12:swift 16:shockwave 20:thunderwave 24:screech 28:thunderpunch 32:discharge 36:lowkick 40:thunderbolt 44:lightscreen 48:thunder', // Elekid (SV)
  240: '1:leer 1:smog 4:ember 8:smokescreen 12:clearsmog 16:flamewheel 20:confuseray 24:scaryface 28:firepunch 32:lavaplume 36:lowkick 40:flamethrower 44:sunnyday 48:fireblast', // Magby (SV)
  241: '1:tackle 1:growl 5:rollout 10:defensecurl 15:stomp 20:healbell 25:headbutt 30:zenheadbutt 35:milkdrink 40:bodyslam 45:playrough 50:charm 55:highhorsepower', // Miltank (SwSh)
  242: '1:charm 1:copycat 1:covet 1:disarmingvoice 1:sweetkiss 1:pound 1:defensecurl 4:tailwhip 8:echoedvoice 12:lifedew 16:sing 20:fling 24:takedown 28:healpulse 32:helpinghand 36:lightscreen 40:doubleedge 44:softboiled 48:lastresort 52:healingwish', // Blissey (SV)
  243: '1:leer 1:charge 1:extremespeed 1:thundershock 1:quickattack 6:spark 12:bite 18:calmmind 24:roar 30:thunderfang 36:howl 42:crunch 48:extrasensory 54:discharge 60:reflect 66:raindance 72:thunder 78:zapcannon', // Raikou (SV)
  244: '1:extremespeed 1:sacredfire 1:stomp 1:leer 1:ember 1:smokescreen 6:flamewheel 12:bite 18:calmmind 24:roar 30:firefang 36:scaryface 42:crunch 48:extrasensory 54:lavaplume 60:swagger 66:sunnyday 72:fireblast 78:eruption', // Entei (SV)
  245: '1:extremespeed 1:sheercold 1:gust 1:leer 1:mist 1:watergun 6:waterpulse 12:bite 18:calmmind 24:roar 30:icefang 36:tailwind 42:crunch 48:extrasensory 54:surf 60:mirrorcoat 66:raindance 72:hydropump 78:blizzard', // Suicune (SV)
  246: '1:tackle 1:leer 3:rockthrow 6:payback 9:bite 12:scaryface 15:rockslide 18:stompingtantrum 21:screech 24:smackdown 27:crunch 31:earthquake 33:stoneedge 36:thrash 39:sandstorm 42:hyperbeam', // Larvitar (SV)
  247: '0:irondefense 1:tackle 1:payback 1:leer 1:rockthrow 9:bite 12:scaryface 15:rockslide 18:stompingtantrum 21:screech 24:smackdown 27:crunch 33:earthquake 37:stoneedge 42:thrash 47:sandstorm 52:hyperbeam', // Pupitar (SV)
  248: '1:tackle 1:firefang 1:leer 1:icefang 1:rockthrow 1:thunderfang 1:darkpulse 1:payback 1:irondefense 9:bite 12:scaryface 15:rockslide 18:stompingtantrum 21:screech 24:smackdown 27:crunch 33:earthquake 37:stoneedge 42:thrash 47:sandstorm 52:hyperbeam 59:gigaimpact', // Tyranitar (SV)
  249: '1:dragonrush 1:gust 1:whirlwind 1:ancientpower 1:weatherball 9:mist 18:safeguard 27:calmmind 36:extrasensory 45:recover 54:aeroblast 63:raindance 72:hydropump 81:futuresight 90:skyattack', // Lugia (SV)
  250: '1:gust 1:whirlwind 1:ancientpower 1:weatherball 9:lifedew 18:safeguard 27:calmmind 36:extrasensory 45:recover 54:sacredfire 63:sunnyday 72:fireblast 81:futuresight 90:skyattack 99:overheat', // Ho-Oh (SV)
  251: '1:confusion 1:healbell 10:magicalleaf 20:batonpass 30:ancientpower 40:lifedew 50:leechseed 60:recover 70:futuresight 80:healingwish 90:leafstorm 100:perishsong', // Celebi (SwSh)
  252: '1:leer 1:pound 3:leafage 6:quickattack 9:megadrain 12:detect 15:quickguard 18:assurance 21:gigadrain 24:slam 27:doubleteam 30:energyball 33:screech 36:endeavor 39:leafstorm', // Treecko (SV)
  253: '1:energyball 1:falseswipe 1:furycutter 1:leafage 1:leer 1:pound 1:quickattack 1:xscissor 9:megadrain 12:detect 15:quickguard 20:assurance 25:gigadrain 30:slam 35:doubleteam 40:leafblade 45:screech 50:endeavor 55:leafstorm', // Grovyle (SV)
  254: '0:leafblade 1:energyball 1:falseswipe 1:furycutter 1:leafage 1:leer 1:pound 1:quickattack 1:shedtail 1:xscissor 5:megadrain 12:detect 15:quickguard 20:assurance 25:gigadrain 30:slam 35:doubleteam 42:screech 49:endeavor 56:leafstorm', // Sceptile (SV)
  255: '1:growl 1:scratch 3:ember 6:quickattack 9:flamecharge 12:detect 15:sandattack 18:aerialace 21:slash 24:bounce 27:focusenergy 30:flamethrower 33:featherdance 36:reversal 39:flareblitz', // Torchic (SV)
  256: '0:doublekick 1:ember 1:featherdance 1:flamethrower 1:growl 1:quickattack 1:scratch 9:flamecharge 12:detect 15:sandattack 20:aerialace 25:slash 30:bounce 35:focusenergy 40:blazekick 45:bulkup 50:reversal 55:flareblitz', // Combusken (SV)
  257: '0:blazekick 1:doublekick 1:ember 1:featherdance 1:firepunch 1:flamethrower 1:growl 1:quickattack 1:scratch 9:flamecharge 12:detect 15:sandattack 20:aerialace 25:slash 30:bounce 35:focusenergy 42:bulkup 49:reversal 56:flareblitz 63:bravebird', // Blaziken (SV)
  258: '1:growl 1:tackle 3:watergun 6:rocksmash 9:rockthrow 12:protect 15:supersonic 18:waterpulse 21:rockslide 24:takedown 27:amnesia 30:surf 33:screech 36:endeavor 39:hydropump', // Mudkip (SV)
  259: '0:mudshot 1:growl 1:rocksmash 1:tackle 1:watergun 9:rockthrow 12:protect 15:supersonic 20:waterpulse 25:rockslide 30:takedown 35:amnesia 40:muddywater 45:screech 50:endeavor 55:hydropump', // Marshtomp (SV)
  260: '1:earthquake 1:growl 1:hammerarm 1:mudshot 1:rocksmash 1:surf 1:tackle 1:watergun 9:rockthrow 12:protect 15:supersonic 20:waterpulse 25:rockslide 30:takedown 35:amnesia 42:muddywater 49:screech 56:endeavor 63:hydropump', // Swampert (SV)
  261: '1:tackle 4:howl 7:sandattack 10:bite 13:leer 16:roar 19:swagger 22:assurance 25:scaryface 28:taunt 31:crunch 34:yawn 36:takedown 40:suckerpunch 44:playrough', // Poochyena (SV)
  262: '0:snarl 1:bite 1:crunch 1:firefang 1:icefang 1:sandattack 1:tackle 1:thief 1:thunderfang 13:howl 13:leer 16:roar 20:swagger 24:assurance 28:scaryface 36:taunt 44:yawn 48:takedown 52:suckerpunch 56:playrough', // Mightyena (SV)
  263: '1:growl 1:tackle 3:sandattack 6:tailwhip 9:covet 12:headbutt 15:babydolleyes 18:pinmissile 21:rest 24:takedown 27:fling 30:flail 33:bellydrum 36:doubleedge', // Zigzagoon (SwSh)
  264: '0:slash 1:babydolleyes 1:growl 1:pinmissile 1:sandattack 1:switcheroo 1:tackle 1:tailwhip 9:covet 12:headbutt 15:honeclaws 18:furyswipes 23:rest 28:takedown 33:fling 38:flail 43:bellydrum 48:doubleedge', // Linoone (SwSh)
  265: '1:stringshot 1:tackle 5:poisonsting 15:bugbite', // Wurmple (BDSP)
  266: '1:harden', // Silcoon (BDSP)
  267: '1:bugbite 1:gust 1:harden 1:poisonsting 1:stringshot 1:tackle 12:absorb 15:stunspore 17:morningsun 20:aircutter 22:megadrain 25:leechlife 27:attract 30:whirlwind 32:gigadrain 35:bugbuzz 37:protect 40:quiverdance', // Beautifly (BDSP)
  268: '1:harden', // Cascoon (BDSP)
  269: '1:bugbite 1:gust 1:harden 1:poisonsting 1:stringshot 1:tackle 12:confusion 15:poisonpowder 17:moonlight 20:venoshock 22:psybeam 25:leechlife 27:lightscreen 30:whirlwind 32:toxic 35:bugbuzz 37:protect 40:quiverdance', // Dustox (BDSP)
  270: '1:astonish 1:growl 3:absorb 6:watergun 9:mist 12:megadrain 16:flail 20:bubblebeam 24:leechseed 28:gigadrain 33:raindance 38:zenheadbutt 43:energyball', // Lotad (SV)
  271: '1:absorb 1:astonish 1:fakeout 1:flail 1:growl 1:knockoff 1:teeterdance 1:watergun 9:mist 12:megadrain 18:furyswipes 24:bubblebeam 30:leechseed 36:gigadrain 50:zenheadbutt 57:energyball 64:hydropump', // Lombre (SV)
  272: '1:absorb 1:astonish 1:bubblebeam 1:energyball 1:fakeout 1:flail 1:furyswipes 1:growl 1:hydropump 1:knockoff 1:megadrain 1:mist 1:raindance 1:teeterdance 1:watergun 1:zenheadbutt', // Ludicolo (SV)
  273: '1:harden 1:tackle 3:absorb 6:astonish 9:growth 12:rollout 15:megadrain 18:payback 21:headbutt 24:sunnyday 27:synthesis 30:suckerpunch 33:explosion', // Seedot (SV)
  274: '0:razorleaf 1:absorb 1:aircutter 1:astonish 1:explosion 1:fakeout 1:harden 1:swagger 1:tackle 1:torment 9:growth 12:rollout 18:megadrain 24:payback 30:synthesis 36:sunnyday 43:extrasensory 50:suckerpunch 57:leafblade', // Nuzleaf (SV)
  275: '0:leafblade 1:absorb 1:aircutter 1:astonish 1:beatup 1:explosion 1:extrasensory 1:fakeout 1:growth 1:harden 1:hurricane 1:megadrain 1:payback 1:razorleaf 1:rollout 1:suckerpunch 1:sunnyday 1:swagger 1:synthesis 1:tackle 1:torment 1:whirlwind', // Shiftry (SV)
  276: '1:growl 1:peck 5:focusenergy 9:quickattack 13:wingattack 17:doubleteam 21:aerialace 25:quickguard 29:agility 33:airslash 37:endeavor 41:bravebird 45:reversal', // Taillow (BDSP)
  277: '1:airslash 1:bravebird 1:focusenergy 1:growl 1:peck 1:pluck 1:quickattack 5:focusenergy 9:quickattack 13:wingattack 17:doubleteam 21:aerialace 27:quickguard 33:agility 39:airslash 45:endeavor 51:bravebird 57:reversal', // Swellow (BDSP)
  278: '1:growl 1:watergun 5:quickattack 10:supersonic 15:wingattack 20:waterpulse 26:agility 30:airslash 35:mist 40:roost 45:hurricane', // Wingull (SV)
  279: '1:agility 1:airslash 1:growl 1:protect 1:quickattack 1:soak 1:supersonic 1:tailwind 1:watergun 15:wingattack 20:waterpulse 28:spitup 28:stockpile 28:swallow 34:fling 41:mist 48:roost 55:hurricane 62:hydropump', // Pelipper (SV)
  280: '1:disarmingvoice 1:growl 3:doubleteam 6:confusion 9:hypnosis 12:drainingkiss 15:teleport 18:psybeam 21:lifedew 24:charm 27:calmmind 30:psychic 33:healpulse 36:dreameater 39:futuresight', // Ralts (SV)
  281: '1:confusion 1:disarmingvoice 1:doubleteam 1:growl 9:hypnosis 12:drainingkiss 15:teleport 18:psybeam 23:lifedew 28:charm 33:calmmind 38:psychic 43:healpulse 48:dreameater 53:futuresight', // Kirlia (SV)
  282: '0:dazzlinggleam 1:charm 1:confusion 1:disarmingvoice 1:doubleteam 1:growl 1:healingwish 1:healpulse 1:mistyterrain 1:mysticalfire 9:hypnosis 12:drainingkiss 15:teleport 18:psybeam 23:lifedew 28:wish 35:calmmind 42:psychic 49:moonblast 56:dreameater 63:futuresight', // Gardevoir (SV)
  283: '1:watergun 6:quickattack 9:sweetscent 14:soak 17:bubblebeam 22:agility 25:haze 25:mist 35:batonpass 38:stickyweb', // Surskit (SV)
  284: '1:quickattack 1:soak 1:sweetscent 1:watergun 1:whirlwind 17:gust 22:aircutter 22:scaryface 26:stunspore 32:airslash 38:gigadrain 44:bugbuzz 52:quiverdance', // Masquerain (SV)
  285: '1:absorb 1:tackle 5:stunspore 8:leechseed 12:megadrain 15:headbutt 19:poisonpowder 26:gigadrain 29:growth 33:toxic 36:seedbomb 40:spore', // Shroomish (SV)
  286: '0:machpunch 1:absorb 1:growth 1:leechseed 1:poisonpowder 1:spore 1:stunspore 1:tackle 1:toxic 12:megadrain 15:headbutt 19:feint 22:counter 28:forcepalm 33:worryseed 39:brickbreak 44:seedbomb 50:dynamicpunch 55:focuspunch', // Breloom (SV)
  287: '1:scratch 1:yawn 6:encore 9:slackoff 14:headbutt 17:amnesia 22:covet 25:throatchop 30:counter 33:flail 38:playrough', // Slakoth (SV)
  288: '1:encore 1:focusenergy 1:scratch 1:uproar 14:furyswipes 17:endure 23:slash 27:throatchop 33:counter 37:focuspunch 43:reversal', // Vigoroth (SV)
  289: '0:swagger 1:encore 1:scratch 1:slackoff 1:suckerpunch 1:yawn 17:amnesia 23:covet 27:throatchop 33:counter 39:flail 45:fling 52:megakick 63:hammerarm', // Slaking (SV)
  290: '1:sandattack 1:scratch 5:harden 10:falseswipe 15:mudslap 21:absorb 25:metalclaw 30:furyswipes 35:mindreader 40:dig', // Nincada (SwSh)
  291: '0:doubleteam 0:furycutter 0:screech 1:aerialace 1:batonpass 1:dig 1:falseswipe 1:harden 1:metalclaw 1:mudslap 1:sandattack 1:scratch 15:agility 23:absorb 29:bugbite 36:furyswipes 43:mindreader 50:slash 57:swordsdance 64:xscissor', // Ninjask (SwSh)
  292: '1:dig 1:falseswipe 1:grudge 1:harden 1:metalclaw 1:mudslap 1:sandattack 1:scratch 1:shadowclaw 15:confuseray 23:absorb 29:shadowsneak 36:furyswipes 43:mindreader 50:shadowball 57:spite 64:phantomforce', // Shedinja (SwSh)
  293: '1:astonish 1:pound 5:echoedvoice 10:howl 15:rest 15:sleeptalk 21:stomp 25:roar 30:supersonic 35:uproar 40:screech 45:hypervoice', // Whismur (SwSh)
  294: '0:bite 1:astonish 1:echoedvoice 1:howl 1:pound 15:rest 15:sleeptalk 23:stomp 29:roar 36:supersonic 43:uproar 50:screech 57:hypervoice', // Loudred (SwSh)
  295: '0:crunch 1:astonish 1:bite 1:echoedvoice 1:firefang 1:howl 1:icefang 1:pound 1:thunderfang 15:rest 15:sleeptalk 23:stomp 29:roar 36:supersonic 45:uproar 54:screech 63:hypervoice 72:boomburst 81:hyperbeam', // Exploud (SwSh)
  296: '1:focusenergy 1:tackle 4:sandattack 7:armthrust 10:fakeout 13:forcepalm 16:whirlwind 19:knockoff 22:bulkup 25:bellydrum 28:detect 31:seismictoss 34:focuspunch 37:endure 40:closecombat 43:reversal 46:heavyslam', // Makuhita (SV)
  297: '1:armthrust 1:brine 1:focusenergy 1:sandattack 1:tackle 10:fakeout 13:forcepalm 16:whirlwind 19:knockoff 22:bulkup 26:bellydrum 30:detect 34:seismictoss 38:focuspunch 42:endure 46:closecombat 50:reversal 54:heavyslam 60:headlongrush', // Hariyama (SV)
  298: '1:splash 1:tailwhip 1:watergun 3:helpinghand 6:bubblebeam 9:charm 12:slam 15:bounce', // Azurill (SV)
  299: '1:tackle 4:harden 7:block 10:rockthrow 13:thunderwave 16:rest 19:spark 22:rockslide 25:powergem 28:rockblast 31:discharge 34:sandstorm 37:earthpower 40:stoneedge 43:lockon 43:zapcannon', // Nosepass (SV)
  300: '1:fakeout 1:growl 1:tailwhip 4:tackle 7:sing 10:attract 13:disarmingvoice 16:furyswipes 19:copycat 22:payback 25:charm 31:facade 34:covet 37:healbell 40:doubleedge 43:babydolleyes 46:playrough', // Skitty (BDSP)
  301: '1:attract 1:babydolleyes 1:charm 1:copycat 1:covet 1:disarmingvoice 1:doubleedge 1:facade 1:fakeout 1:furyswipes 1:growl 1:healbell 1:payback 1:playrough 1:sing 1:tackle 1:tailwhip', // Delcatty (BDSP)
  302: '1:leer 1:scratch 3:astonish 9:shadowsneak 12:fakeout 15:disable 18:detect 21:nightshade 24:furyswipes 27:knockoff 30:quash 33:shadowclaw 36:meanlook 39:powergem 42:zenheadbutt 45:shadowball 48:foulplay', // Sableye (SV)
  303: '1:astonish 1:growl 4:fairywind 8:batonpass 12:bite 16:spitup 16:stockpile 16:swallow 20:suckerpunch 24:irondefense 28:crunch 32:sweetscent 36:ironhead 40:taunt 44:faketears 48:playrough', // Mawile (SwSh)
  304: '1:harden 1:tackle 4:metalclaw 8:rocktomb 12:roar 16:headbutt 20:protect 24:rockslide 28:ironhead 33:metalsound 36:takedown 40:autotomize 44:irontail 48:irondefense 52:heavyslam 56:doubleedge 60:metalburst', // Aron (SwSh)
  305: '1:harden 1:metalclaw 1:rocktomb 1:tackle 12:roar 16:headbutt 20:protect 24:rockslide 28:ironhead 35:metalsound 40:takedown 46:autotomize 52:irontail 58:irondefense 64:heavyslam 70:doubleedge 76:metalburst', // Lairon (SwSh)
  306: '1:harden 1:metalclaw 1:rocktomb 1:tackle 12:roar 16:headbutt 20:protect 24:rockslide 28:ironhead 35:metalsound 40:takedown 48:autotomize 56:irontail 64:irondefense 72:heavyslam 80:doubleedge 88:metalburst', // Aggron (SwSh)
  307: '1:confusion 1:workup 9:detect 12:endure 15:feint 17:forcepalm 20:psybeam 23:calmmind 25:zenheadbutt 28:highjumpkick 31:psychup 33:acupressure 36:powertrick 39:reversal 41:recover 44:counter', // Meditite (SV)
  308: '1:confusion 1:detect 1:firepunch 1:icepunch 1:thunderpunch 1:workup 12:endure 15:feint 17:forcepalm 20:psybeam 23:calmmind 25:zenheadbutt 28:highjumpkick 31:psychup 33:acupressure 36:powertrick 47:recover 53:axekick 53:counter', // Medicham (SV)
  309: '1:tackle 1:thunderwave 4:leer 8:howl 12:quickattack 16:shockwave 20:bite 24:thunderfang 28:roar 32:discharge 36:charge 40:wildcharge 44:thunder', // Electrike (SwSh)
  310: '1:firefang 1:howl 1:leer 1:tackle 1:thunderwave 12:quickattack 16:shockwave 20:bite 24:thunderfang 30:roar 36:discharge 42:charge 48:wildcharge 54:thunder 60:electricterrain', // Manectric (SwSh)
  311: '1:growl 1:nuzzle 1:playnice 1:quickattack 1:thunderwave 4:helpinghand 7:spark 10:encore 13:switcheroo 16:swift 19:electroball 22:copycat 26:charge 31:discharge 34:batonpass 37:agility 40:lastresort 43:thunder 46:nastyplot 49:entrainment', // Plusle (SV)
  312: '1:growl 1:nuzzle 1:playnice 1:quickattack 1:thunderwave 4:helpinghand 7:spark 10:encore 13:switcheroo 16:swift 19:electroball 22:copycat 26:charge 31:discharge 34:batonpass 37:agility 40:lastresort 43:thunder 46:nastyplot 49:entrainment', // Minun (SV)
  313: '1:tackle 5:doubleteam 8:confuseray 12:quickattack 15:strugglebug 19:moonlight 22:tailglow 26:protect 29:zenheadbutt 33:helpinghand 36:bugbuzz 40:playrough 43:doubleedge 47:infestation', // Volbeat (SV)
  314: '1:playnice 1:tackle 5:sweetscent 9:charm 12:quickattack 15:strugglebug 19:moonlight 22:wish 26:encore 29:flatter 33:zenheadbutt 36:helpinghand 40:bugbuzz 43:playrough 47:infestation', // Illumise (SV)
  315: '0:poisonsting 1:absorb 1:growth 1:stunspore 1:worryseed 5:megadrain 10:leechseed 15:magicalleaf 20:toxicspikes 25:sweetscent 30:gigadrain 35:synthesis 40:toxic 45:petalblizzard 50:aromatherapy 55:ingrain 60:petaldance', // Roselia (SwSh)
  316: '1:pound 5:yawn 8:poisongas 10:sludge 12:amnesia 17:acidspray 20:encore 25:toxic 28:spitup 28:stockpile 28:swallow 33:sludgebomb 36:gastroacid 41:belch 44:painsplit 49:gunkshot', // Gulpin (SV)
  317: '0:bodyslam 1:gunkshot 1:poisongas 1:pound 1:sludge 1:yawn 12:amnesia 17:acidspray 20:encore 25:toxic 30:spitup 30:stockpile 30:swallow 37:sludgebomb 42:gastroacid 49:belch', // Swalot (SV)
  318: '1:aquajet 1:leer 4:poisonfang 8:focusenergy 12:scaryface 16:bite 20:icefang 24:screech 28:swagger 32:crunch 36:agility 40:liquidation 44:takedown', // Carvanha (SwSh)
  319: '0:slash 1:aquajet 1:focusenergy 1:leer 1:nightslash 1:poisonfang 12:scaryface 16:bite 20:icefang 24:screech 28:swagger 34:crunch 40:agility 46:liquidation 52:takedown', // Sharpedo (SwSh)
  320: '1:splash 3:growl 6:astonish 12:watergun 15:mist 18:waterpulse 21:heavyslam 24:brine 27:whirlpool 30:dive 33:bounce 36:bodyslam 39:rest 42:amnesia 45:hydropump 48:waterspout', // Wailmer (SwSh)
  321: '1:astonish 1:growl 1:nobleroar 1:soak 1:splash 1:watergun 15:mist 18:waterpulse 21:heavyslam 24:brine 27:whirlpool 30:dive 33:bounce 36:bodyslam 39:rest 44:amnesia 49:hydropump 54:waterspout', // Wailord (SwSh)
  322: '1:growl 1:tackle 5:ember 8:focusenergy 12:bulldoze 15:incinerate 19:amnesia 22:lavaplume 26:earthpower 29:curse 31:takedown 40:earthquake 43:flamethrower 47:doubleedge', // Numel (SV)
  323: '0:rockslide 1:ember 1:eruption 1:fissure 1:focusenergy 1:growl 1:tackle 12:bulldoze 15:incinerate 19:amnesia 22:lavaplume 26:earthpower 29:curse 31:takedown 39:yawn 46:earthquake', // Camerupt (SV)
  324: '1:ember 1:smog 4:withdraw 8:rapidspin 12:smokescreen 16:clearsmog 20:flamewheel 24:protect 28:lavaplume 32:bodyslam 36:irondefense 40:flamethrower 44:curse 48:heatwave 52:amnesia 56:inferno 60:shellsmash 64:eruption', // Torkoal (SV)
  325: '1:splash 7:confusion 10:growl 14:psybeam 18:psychup 22:confuseray 29:powergem 29:rest 33:snore 38:psyshock 40:payback 44:psychic 50:bounce', // Spoink (SV)
  326: '0:teeterdance 1:belch 1:confusion 1:psybeam 1:splash 18:psychup 22:confuseray 26:zenheadbutt 29:powergem 35:rest 35:snore 42:psyshock 46:payback 52:psychic 60:bounce', // Grumpig (SV)
  327: '1:tackle 5:copycat 10:teeterdance 14:psybeam 19:hypnosis 23:bodyslam 28:suckerpunch 32:teeterdance 37:uproar 41:psychup 46:doubleedge 50:flail 55:thrash', // Spinda (BDSP)
  328: '1:astonish 1:sandattack 8:bite 12:mudslap 16:sandtomb 20:bulldoze 24:dig 28:crunch 32:sandstorm 36:earthpower 40:earthquake 44:superpower 48:fissure', // Trapinch (SV)
  329: '0:dragonbreath 1:astonish 1:bite 1:bulldoze 1:crunch 1:dig 1:fissure 1:sandattack 1:superpower 1:supersonic 12:mudslap 16:sandtomb 20:dragontail 24:screech 28:bugbuzz 32:sandstorm 38:earthpower 44:earthquake 50:uproar 56:dragonrush 62:boomburst', // Vibrava (SV)
  330: '0:dragonclaw 1:astonish 1:bite 1:bulldoze 1:crunch 1:dig 1:dragonbreath 1:dragondance 1:feint 1:fissure 1:sandattack 1:superpower 1:supersonic 12:mudslap 16:sandtomb 20:dragontail 24:screech 28:bugbuzz 32:sandstorm 38:earthpower 44:earthquake 52:uproar 60:dragonrush 68:boomburst', // Flygon (SV)
  331: '1:leer 1:poisonsting 4:absorb 7:growth 10:leechseed 13:sandattack 16:bulletseed 19:powertrip 22:ingrain 26:payback 30:spikes 34:suckerpunch 38:pinmissile 42:energyball 46:cottonspore 50:sandstorm 54:destinybond', // Cacnea (SV)
  332: '0:spikyshield 1:absorb 1:destinybond 1:growth 1:leer 1:poisonsting 10:leechseed 13:sandattack 16:bulletseed 19:powertrip 22:ingrain 26:payback 30:spikes 35:suckerpunch 38:pinmissile 44:energyball 49:cottonspore 54:sandstorm', // Cacturne (SV)
  333: '1:growl 1:peck 4:disarmingvoice 8:mist 12:furyattack 16:round 20:dragonbreath 24:safeguard 28:sing 32:cottonguard 36:takedown 40:moonblast 44:perishsong', // Swablu (SV)
  334: '0:dragonpulse 1:disarmingvoice 1:growl 1:mist 1:peck 1:pluck 12:furyattack 16:round 20:dragonbreath 24:safeguard 28:sing 32:cottonguard 38:takedown 44:moonblast 50:perishsong 56:skyattack', // Altaria (SV)
  335: '1:bellydrum 1:counter 1:curse 1:disable 1:doublehit 1:doublekick 1:feint 1:finalgambit 1:flail 1:furyswipes 1:leer 1:nightslash 1:quickguard 1:scratch 5:quickattack 8:furycutter 12:metalclaw 15:honeclaws 19:slash 22:powertrip 26:crushclaw 29:falseswipe 33:switcheroo 36:detect 40:xscissor 43:taunt 47:swordsdance 50:closecombat', // Zangoose (SV)
  336: '1:swagger 1:wrap 4:bite 6:lick 9:poisontail 11:feint 14:screech 19:glare 21:poisonfang 24:venoshock 29:gastroacid 31:poisonjab 34:haze 39:crunch 41:belch 44:coil 46:sludgebomb', // Seviper (SV)
  337: '1:confusion 1:harden 1:moonblast 1:moonlight 1:rockthrow 1:tackle 5:hypnosis 10:rockpolish 15:rockslide 20:psyshock 25:cosmicpower 30:psychic 35:stoneedge 40:futuresight 45:magicroom 50:explosion', // Lunatone (SwSh)
  338: '1:confusion 1:flareblitz 1:harden 1:morningsun 1:rockthrow 1:tackle 5:hypnosis 10:rockpolish 15:rockslide 20:zenheadbutt 25:cosmicpower 30:psychic 35:stoneedge 40:solarbeam 45:wonderroom 50:explosion', // Solrock (SwSh)
  339: '1:mudslap 1:watergun 6:rest 6:snore 12:waterpulse 18:amnesia 24:aquatail 31:muddywater 36:earthquake 42:futuresight 48:fissure', // Barboach (SV)
  340: '0:thrash 1:belch 1:mudslap 1:rest 1:snore 1:tickle 1:watergun 1:zenheadbutt 12:waterpulse 18:amnesia 24:aquatail 33:muddywater 40:earthquake 48:futuresight 56:fissure', // Whiscash (SV)
  341: '1:harden 1:watergun 4:leer 8:taunt 12:bubblebeam 16:knockoff 20:doublehit 24:protect 28:nightslash 32:razorshell 36:swordsdance 40:crunch 44:crabhammer 48:endeavor 52:guillotine', // Corphish (SV)
  342: '0:swift 1:harden 1:leer 1:taunt 1:watergun 12:bubblebeam 16:knockoff 20:doublehit 24:protect 28:nightslash 34:razorshell 40:swordsdance 46:crunch 52:crabhammer 58:endeavor 64:guillotine', // Crawdaunt (SV)
  343: '1:harden 1:mudslap 3:rapidspin 6:confusion 9:rocktomb 12:powertrick 15:psybeam 18:ancientpower 21:imprison 24:cosmicpower 27:extrasensory 30:earthpower 33:selfdestruct 36:guardsplit 36:powersplit 39:sandstorm 42:explosion', // Baltoy (SwSh)
  344: '0:hyperbeam 1:confusion 1:harden 1:mudslap 1:rapidspin 1:teleport 9:rocktomb 12:powertrick 15:psybeam 18:ancientpower 21:imprison 24:cosmicpower 27:extrasensory 30:earthpower 33:selfdestruct 38:guardsplit 38:powersplit 43:sandstorm 48:explosion', // Claydol (SwSh)
  345: '1:astonish 1:wrap 4:acid 8:confuseray 12:ingrain 16:ancientpower 20:megadrain 24:brine 28:amnesia 32:gastroacid 36:gigadrain 41:spitup 41:stockpile 41:swallow 44:energyball', // Lileep (SwSh)
  346: '1:acid 1:astonish 1:confuseray 1:leechseed 1:wrap 12:ingrain 16:ancientpower 20:megadrain 24:brine 28:amnesia 32:gastroacid 36:gigadrain 43:spitup 43:stockpile 43:swallow 48:energyball', // Cradily (SwSh)
  347: '1:furycutter 1:harden 4:watergun 8:smackdown 12:metalclaw 16:ancientpower 20:bugbite 24:brine 28:slash 32:crushclaw 36:rockblast 41:protect 44:xscissor', // Anorith (SwSh)
  348: '1:furycutter 1:harden 1:smackdown 1:watergun 12:metalclaw 16:ancientpower 20:bugbite 24:brine 28:slash 32:crushclaw 36:rockblast 43:protect 48:xscissor', // Armaldo (SwSh)
  349: '1:splash 15:tackle 25:flail', // Feebas (SV)
  350: '0:waterpulse 1:flail 1:splash 1:tackle 1:watergun 1:wrap 4:disarmingvoice 8:twister 12:aquaring 16:attract 20:lifedew 24:dragontail 28:recover 32:aquatail 36:safeguard 40:surf 44:raindance 48:coil 52:hydropump', // Milotic (SV)
  351: '1:tackle 10:ember 10:powdersnow 10:watergun 15:headbutt 20:hail 20:raindance 20:sunnyday 25:weatherball 35:blizzard 35:fireblast 35:hydropump 45:hurricane', // Castform (BDSP)
  352: '1:astonish 1:lick 1:scratch 1:tailwhip 1:thief 4:bind 7:shadowsneak 10:feint 13:furyswipes 16:disable 18:psybeam 21:ancientpower 25:slash 30:detect 33:shadowclaw 38:screech 42:substitute 46:suckerpunch 50:foulplay', // Kecleon (BDSP)
  353: '1:astonish 4:screech 7:nightshade 10:spite 16:willowisp 19:shadowsneak 22:hex 26:curse 30:shadowball 34:roleplay 38:suckerpunch 42:trick 48:phantomforce', // Shuppet (SV)
  354: '0:knockoff 1:nightshade 1:screech 1:spite 16:willowisp 19:shadowsneak 22:hex 26:curse 30:shadowball 34:roleplay 40:suckerpunch 46:trick 53:phantomforce', // Banette (SV)
  355: '1:astonish 1:leer 4:disable 8:shadowsneak 12:confuseray 16:nightshade 20:payback 24:willowisp 28:meanlook 32:hex 36:curse 40:shadowball 44:futuresight', // Duskull (SV)
  356: '0:shadowpunch 1:astonish 1:bind 1:disable 1:firepunch 1:gravity 1:icepunch 1:leer 1:shadowsneak 1:thunderpunch 12:confuseray 16:nightshade 20:payback 24:willowisp 28:meanlook 32:hex 36:curse 42:shadowball 48:futuresight', // Dusclops (SV)
  357: '1:growth 1:gust 1:leafstorm 1:leer 1:razorleaf 6:sweetscent 10:stomp 16:magicalleaf 21:whirlwind 30:wideguard 36:airslash 41:bodyslam 46:outrage 50:synthesis 56:solarbeam', // Tropius (SV)
  358: '1:astonish 1:confusion 1:growl 1:healingwish 1:wrap 13:yawn 16:storedpower 19:takedown 22:extrasensory 27:healbell 32:uproar 37:safeguard 42:doubleedge 47:healpulse', // Chimecho (SV)
  359: '1:leer 1:quickattack 5:doubleteam 10:knockoff 15:detect 20:taunt 25:slash 30:nightslash 35:focusenergy 40:suckerpunch 45:swordsdance 50:futuresight 55:perishsong', // Absol (SwSh)
  360: '1:amnesia 1:charm 1:counter 1:destinybond 1:encore 1:mirrorcoat 1:safeguard 1:splash', // Wynaut (SwSh)
  361: '1:astonish 1:headbutt 1:powdersnow 5:leer 10:doubleteam 15:iceshard 20:protect 25:icywind 30:frostbreath 35:bite 40:icefang 45:snowscape 50:weatherball 55:crunch 60:blizzard', // Snorunt (SV)
  362: '0:freezedry 1:astonish 1:doubleteam 1:headbutt 1:leer 1:powdersnow 1:sheercold 15:iceshard 20:protect 25:icywind 30:frostbreath 35:bite 40:icefang 47:snowscape 54:weatherball 61:crunch 68:blizzard', // Glalie (SV)
  363: '1:defensecurl 1:rollout 4:growl 8:watergun 12:powdersnow 16:rest 20:snore 24:brine 28:aurorabeam 33:encore 36:bodyslam 40:surf 44:blizzard 48:hail 52:sheercold', // Spheal (SwSh)
  364: '0:swagger 1:defensecurl 1:growl 1:rollout 1:watergun 12:powdersnow 16:rest 20:snore 24:brine 28:aurorabeam 35:encore 40:bodyslam 46:surf 52:blizzard 58:hail 64:sheercold', // Sealeo (SwSh)
  365: '1:crunch 1:defensecurl 1:growl 1:icefang 1:rollout 1:swagger 1:watergun 12:powdersnow 16:rest 20:snore 24:brine 28:aurorabeam 35:encore 40:bodyslam 48:surf 56:blizzard 64:hail 72:sheercold', // Walrein (SwSh)
  366: '1:irondefense 1:watergun 1:whirlpool 50:shellsmash', // Clamperl (BDSP)
  367: '1:bite 1:irondefense 1:shellsmash 1:watergun 1:whirlpool 5:screech 9:scaryface 11:raindance 14:waterpulse 16:icefang 19:brine 23:suckerpunch 26:dive 29:batonpass 34:crunch 39:aquatail 45:coil 50:hydropump', // Huntail (BDSP)
  368: '1:confusion 1:irondefense 1:shellsmash 1:watergun 1:whirlpool 5:raindance 9:agility 11:drainingkiss 14:waterpulse 16:amnesia 19:aquaring 23:safeguard 26:dive 29:batonpass 34:psychic 39:aquatail 45:coil 50:hydropump', // Gorebyss (BDSP)
  369: '1:harden 1:tackle 5:watergun 10:ancientpower 15:yawn 20:dive 25:takedown 30:aquatail 35:rest 40:flail 45:hydropump 50:doubleedge 55:headsmash', // Relicanth (SwSh)
  370: '1:charm 1:tackle 4:watergun 7:agility 13:wish 17:waterpulse 20:attract 22:drainingkiss 26:flail 31:sweetkiss 34:takedown 37:babydolleyes 40:aquaring 42:soak 46:hydropump 49:safeguard', // Luvdisc (SV)
  371: '1:ember 1:leer 5:bite 10:dragonbreath 15:headbutt 20:scaryface 25:crunch 31:dragonclaw 35:zenheadbutt 40:focusenergy 45:flamethrower 50:outrage 55:doubleedge', // Bagon (SV)
  372: '0:protect 1:bite 1:dragonbreath 1:ember 1:leer 15:headbutt 20:scaryface 25:crunch 33:dragonclaw 39:zenheadbutt 46:focusenergy 53:flamethrower 60:outrage 67:doubleedge', // Shelgon (SV)
  373: '0:fly 1:bite 1:dragonbreath 1:dragontail 1:dualwingbeat 1:ember 1:leer 1:protect 1:roost 15:headbutt 20:scaryface 25:crunch 33:dragonclaw 39:zenheadbutt 46:focusenergy 55:flamethrower 73:doubleedge', // Salamence (SV)
  374: '1:tackle', // Beldum (SV)
  375: '0:confusion 0:metalclaw 1:bulletpunch 1:honeclaws 1:tackle 6:zenheadbutt 12:magnetrise 18:flashcannon 26:takedown 34:psychic 42:scaryface 50:meteormash 58:irondefense 66:agility 74:hyperbeam', // Metang (SV)
  376: '0:hammerarm 1:bulletpunch 1:confusion 1:explosion 1:honeclaws 1:metalclaw 1:tackle 6:zenheadbutt 12:magnetrise 16:flashcannon 26:takedown 34:psychic 42:scaryface 52:meteormash 62:irondefense 72:agility 82:hyperbeam', // Metagross (SV)
  377: '1:chargebeam 1:rockthrow 6:bulldoze 12:ancientpower 18:stomp 24:rockslide 30:curse 36:irondefense 42:hammerarm 48:stoneedge 54:superpower 60:lockon 66:zapcannon 72:hyperbeam 78:explosion', // Regirock (SV)
  378: '1:chargebeam 1:icywind 6:bulldoze 12:ancientpower 18:stomp 24:icebeam 30:curse 36:amnesia 42:hammerarm 48:blizzard 54:superpower 60:lockon 66:zapcannon 72:hyperbeam 78:explosion', // Regice (SV)
  379: '1:chargebeam 1:metalclaw 6:bulldoze 12:ancientpower 18:stomp 24:flashcannon 24:ironhead 30:curse 36:amnesia 36:irondefense 42:hammerarm 48:heavyslam 54:superpower 60:lockon 66:zapcannon 72:hyperbeam 78:explosion', // Registeel (SV)
  380: '1:charm 1:storedpower 5:helpinghand 10:recover 15:confusion 20:tailwind 25:dragonbreath 30:wish 35:mistball 40:zenheadbutt 45:dragonpulse 50:healpulse 55:reflecttype 60:psychic 65:guardsplit 70:healingwish', // Latias (SV)
  381: '1:dragondance 1:storedpower 5:helpinghand 10:recover 15:confusion 20:tailwind 25:dragonbreath 30:allyswitch 35:lusterpurge 40:zenheadbutt 45:dragonpulse 50:healpulse 55:simplebeam 60:psychic 65:powersplit 70:memento', // Latios (SV)
  382: '1:ancientpower 1:bodyslam 1:originpulse 1:scaryface 1:waterpulse 9:aquatail 18:calmmind 27:muddywater 36:icebeam 45:sheercold 54:aquaring 72:hydropump 81:doubleedge 90:waterspout', // Kyogre (SV)
  383: '1:ancientpower 1:lavaplume 1:mudshot 1:precipiceblades 1:scaryface 9:earthpower 18:bulkup 27:earthquake 36:hammerarm 45:fissure 54:rest 72:fireblast 81:solarbeam 90:eruption', // Groudon (SV)
  384: '1:airslash 1:ancientpower 1:dragonascent 1:scaryface 1:twister 9:crunch 18:dragondance 27:extremespeed 36:dragonpulse 45:hypervoice 54:rest 63:fly 72:hurricane 81:outrage 90:hyperbeam', // Rayquaza (SV)
  385: '1:confusion 1:wish 7:swift 21:lifedew 28:zenheadbutt 35:gravity 42:psychic 49:meteormash 56:healingwish 63:rest 70:futuresight 77:doubleedge 84:cosmicpower 91:lastresort 98:doomdesire', // Jirachi (SV)
  386: '1:leer 1:wrap 7:nightshade 13:doubleteam 13:teleport 19:knockoff 19:taunt 25:psyshock 25:spikes 31:psychic 37:gravity 37:protect 37:superpower 37:swift 43:skillswap 49:zenheadbutt 55:agility 55:amnesia 55:cosmicpower 55:irondefense 61:recover 61:zapcannon 67:psychoboost 73:counter 73:extremespeed 73:hyperbeam 73:mirrorcoat', // Deoxys (SV)
  387: '1:tackle 5:withdraw 9:absorb 13:razorleaf 17:curse 21:bite 25:megadrain 29:leechseed 33:synthesis 37:crunch 41:gigadrain 45:leafstorm', // Turtwig (SV)
  388: '1:absorb 1:tackle 1:withdraw 13:razorleaf 17:curse 22:bite 27:megadrain 32:leechseed 37:synthesis 42:crunch 47:gigadrain 52:leafstorm', // Grotle (SV)
  389: '0:earthquake 1:absorb 1:razorleaf 1:tackle 1:withdraw 1:woodhammer 17:curse 22:bite 27:megadrain 33:leechseed 39:synthesis 45:crunch 51:gigadrain 57:leafstorm 63:headlongrush', // Torterra (SV)
  390: '1:leer 1:scratch 7:ember 9:taunt 15:furyswipes 17:flamewheel 23:nastyplot 25:torment 31:facade 33:firespin 39:acrobatics 41:slackoff 47:flamethrower', // Chimchar (SV)
  391: '0:machpunch 1:ember 1:leer 1:scratch 9:taunt 16:furyswipes 19:flamewheel 26:feint 29:torment 36:closecombat 39:firespin 46:acrobatics 49:slackoff 56:flareblitz', // Monferno (SV)
  392: '0:closecombat 1:ember 1:leer 1:machpunch 1:scratch 1:slackoff 1:taunt 16:furyswipes 19:flamewheel 26:feint 29:torment 42:firespin 47:flareblitz 52:acrobatics 58:calmmind 65:ragingfury', // Infernape (SV)
  393: '1:pound 4:growl 8:watergun 11:charm 15:peck 18:bubblebeam 22:swagger 25:furyattack 29:brine 32:whirlpool 36:mist 39:drillpeck 43:hydropump', // Piplup (SV)
  394: '0:metalclaw 1:growl 1:tackle 1:watergun 15:peck 19:bubblebeam 24:swagger 28:furyattack 33:brine 37:whirlpool 42:mist 46:drillpeck 50:hydropump', // Prinplup (SV)
  395: '0:aquajet 1:growl 1:metalclaw 1:tackle 1:watergun 11:swordsdance 15:peck 19:bubblebeam 24:swagger 28:furyattack 33:brine 39:whirlpool 46:mist 52:drillpeck 59:hydropump 66:wavecrash', // Empoleon (SV)
  396: '1:growl 1:tackle 5:quickattack 9:wingattack 13:doubleteam 17:endeavor 21:whirlwind 25:aerialace 29:takedown 33:agility 37:bravebird 41:finalgambit', // Starly (SV)
  397: '1:growl 1:quickattack 1:tackle 9:wingattack 13:doubleteam 18:endeavor 23:whirlwind 28:aerialace 33:takedown 38:agility 43:bravebird 48:finalgambit', // Staravia (SV)
  398: '0:closecombat 1:growl 1:quickattack 1:tackle 1:wingattack 13:doubleteam 18:endeavor 23:whirlwind 28:aerialace 33:takedown 41:agility 49:bravebird 57:finalgambit', // Staraptor (SV)
  399: '1:growl 1:tackle 5:defensecurl 9:rollout 13:headbutt 17:taunt 21:yawn 25:crunch 29:takedown 33:superfang 37:swordsdance 41:amnesia 45:superpower 49:curse', // Bidoof (BDSP)
  400: '1:aquajet 1:growl 1:tackle 1:watergun 5:defensecurl 9:rollout 13:headbutt 18:taunt 23:yawn 28:crunch 33:takedown 38:superfang 43:swordsdance 48:amnesia 53:superpower 58:curse', // Bibarel (BDSP)
  401: '1:growl 1:tackle 6:strugglebug 16:bugbite', // Kricketot (SV)
  402: '0:furycutter 1:growl 1:tackle 14:absorb 18:sing 22:focusenergy 26:slash 30:xscissor 34:screech 36:fellstinger 38:taunt 42:nightslash 44:stickyweb 46:bugbuzz 50:perishsong', // Kricketune (SV)
  403: '1:leer 1:tackle 4:thundershock 8:charge 12:bite 16:spark 20:roar 24:voltswitch 28:scaryface 32:thunderwave 36:crunch 40:discharge 44:swagger 48:wildcharge', // Shinx (SV)
  404: '1:charge 1:leer 1:tackle 1:thundershock 12:bite 18:spark 24:roar 31:voltswitch 36:scaryface 42:thunderwave 48:crunch 54:discharge 60:swagger 68:wildcharge', // Luxio (SV)
  405: '1:charge 1:electricterrain 1:leer 1:tackle 1:thundershock 12:bite 18:spark 24:roar 33:voltswitch 40:scaryface 48:thunderwave 56:crunch 64:discharge 72:swagger 80:wildcharge', // Luxray (SV)
  406: '1:absorb 1:growth 1:stunspore 1:worryseed', // Budew (SwSh)
  407: '1:absorb 1:aromatherapy 1:gigadrain 1:grassyterrain 1:growth 1:ingrain 1:leechseed 1:magicalleaf 1:megadrain 1:petalblizzard 1:petaldance 1:poisonsting 1:stunspore 1:sweetscent 1:synthesis 1:toxic 1:toxicspikes 1:venomdrench 1:worryseed', // Roserade (SwSh)
  408: '1:headbutt 1:leer 6:focusenergy 10:rocksmash 15:takedown 19:scaryface 24:assurance 28:slam 33:ancientpower 37:zenheadbutt 42:screech 46:headsmash', // Cranidos (SV)
  409: '0:endeavor 1:focusenergy 1:headbutt 1:leer 10:rocksmash 15:takedown 19:scaryface 24:assurance 28:slam 36:ancientpower 43:zenheadbutt 51:screech 58:headsmash', // Rampardos (SV)
  410: '1:protect 1:tackle 6:taunt 10:metalsound 15:takedown 19:irondefense 24:swagger 28:ancientpower 33:endure 37:metalburst 42:ironhead 46:heavyslam', // Shieldon (SV)
  411: '0:block 1:metalsound 1:protect 1:tackle 1:taunt 1:wideguard 15:takedown 19:irondefense 24:swagger 28:ancientpower 36:endure 43:metalburst 51:ironhead 58:heavyslam', // Bastiodon (SV)
  412: '1:protect 10:tackle 15:bugbite 20:stringshot', // Burmy (BDSP)
  413: '1:bugbite 1:protect 1:quiverdance 1:suckerpunch 1:tackle 10:protect 15:bugbite 20:stringshot 23:confusion 26:razorleaf 29:growth 32:psybeam 35:infestation 38:flail 41:attract 44:psychic 47:leafstorm 50:bugbuzz', // Wormadam (BDSP)
  414: '1:bugbite 1:protect 1:quiverdance 1:tackle 10:protect 15:bugbite 20:stringshot 23:confusion 26:gust 29:poisonpowder 32:psybeam 35:roost 38:strugglebug 41:airslash 44:psychic 47:lunge 50:bugbuzz', // Mothim (BDSP)
  415: '1:bugbite 1:gust 1:strugglebug 1:sweetscent', // Combee (SV)
  416: '0:slash 1:bugbite 1:confuseray 1:gust 1:poisonsting 1:strugglebug 1:sweetscent 4:furycutter 8:aromaticmist 12:fellstinger 16:furyswipes 20:swagger 24:roost 28:airslash 32:powergem 36:toxic 40:attackorder 40:defendorder 44:destinybond', // Vespiquen (SV)
  417: '1:growl 1:thundershock 5:quickattack 9:charm 13:spark 17:endure 19:nuzzle 21:swift 25:electroball 29:sweetkiss 33:thunderwave 37:superfang 41:discharge 45:lastresort 49:thunder', // Pachirisu (SV)
  418: '1:tackle 4:growl 7:soak 11:quickattack 15:watergun 18:bite 21:swift 24:aquajet 27:doublehit 31:whirlpool 35:liquidation 38:aquatail 41:agility 45:hydropump 49:wavecrash', // Buizel (SV)
  419: '1:crunch 1:growl 1:icefang 1:quickattack 1:soak 15:watergun 18:bite 21:swift 24:aquajet 29:doublehit 35:whirlpool 41:liquidation 46:aquatail 51:agility 57:hydropump 62:wavecrash', // Floatzel (SV)
  420: '1:morningsun 1:tackle 5:leafage 10:growth 15:helpinghand 20:magicalleaf 26:leechseed 30:takedown 35:petalblizzard 40:worryseed 45:solarbeam', // Cherubi (SwSh)
  421: '0:sunnyday 1:flowershield 1:growth 1:leafage 1:morningsun 1:tackle 15:helpinghand 20:magicalleaf 28:leechseed 34:takedown 41:petalblizzard 48:worryseed 55:solarbeam 62:petaldance', // Cherrim (SwSh)
  422: '1:mudslap 1:watergun 5:harden 10:recover 15:waterpulse 20:ancientpower 25:bodyslam 31:muddywater 35:earthpower 40:raindance 45:memento', // Shellos (SV)
  423: '1:harden 1:mudslap 1:recover 1:watergun 15:waterpulse 20:ancientpower 25:bodyslam 33:muddywater 39:earthpower 46:raindance 53:memento', // Gastrodon (SV)
  424: '1:astonish 1:sandattack 1:scratch 1:tailwhip 11:batonpass 15:tickle 18:furyswipes 22:swift 25:screech 29:agility 32:doublehit 36:fling 39:nastyplot 43:lastresort', // Ambipom (SV)
  425: '1:astonish 1:minimize 4:gust 8:focusenergy 12:payback 16:hex 20:shadowball 24:spitup 24:stockpile 24:swallow 29:selfdestruct 32:destinybond 36:batonpass 40:tailwind 44:explosion', // Drifloon (SV)
  426: '0:phantomforce 1:astonish 1:focusenergy 1:gust 1:minimize 1:strengthsap 12:payback 16:hex 20:shadowball 24:spitup 24:stockpile 24:swallow 31:selfdestruct 36:destinybond 42:batonpass 48:tailwind 54:explosion', // Drifblim (SV)
  427: '1:pound 1:splash 4:defensecurl 8:babydolleyes 12:afteryou 16:quickattack 20:doublekick 24:charm 28:batonpass 32:headbutt 36:agility 40:entrainment 44:flatter 48:bounce 52:healingwish', // Buneary (SwSh)
  428: '1:babydolleyes 1:defensecurl 1:magiccoat 1:mirrorcoat 1:pound 1:splash 12:afteryou 16:quickattack 20:doublekick 24:charm 28:batonpass 32:headbutt 36:agility 40:entrainment 44:flatter 48:bounce 52:healingwish 56:highjumpkick', // Lopunny (SwSh)
  429: '1:astonish 1:growl 1:magicalleaf 1:mysticalfire 1:phantomforce 1:powergem 1:spite', // Mismagius (SV)
  430: '1:astonish 1:haze 1:nightslash 1:quash 1:suckerpunch 1:wingattack 25:swagger 35:nastyplot 45:foulplay 55:darkpulse 65:comeuppance', // Honchkrow (SV)
  431: '1:fakeout 5:scratch 8:growl 13:hypnosis 17:aerialace 20:furyswipes 25:charm 29:taunt 32:retaliate 37:slash 41:suckerpunch 44:attract 48:honeclaws 50:playrough', // Glameow (BDSP)
  432: '1:fakeout 1:growl 1:playrough 1:scratch 1:suckerpunch 1:swagger 5:scratch 8:growl 13:hypnosis 17:aerialace 20:furyswipes 25:charm 29:taunt 32:retaliate 37:slash 45:bodyslam 52:attract 60:honeclaws', // Purugly (BDSP)
  433: '1:wrap 4:growl 7:astonish 10:confusion 13:yawn 16:lastresort 19:entrainment 32:uproar', // Chingling (SV)
  434: '1:poisongas 1:scratch 3:feint 6:smokescreen 9:acidspray 12:furyswipes 15:focusenergy 18:bite 21:venoshock 24:screech 27:toxic 30:suckerpunch 33:memento 36:nightslash 39:belch 42:explosion', // Stunky (SV)
  435: '0:flamethrower 1:feint 1:poisongas 1:scratch 1:smokescreen 12:furyswipes 15:focusenergy 18:bite 21:venoshock 24:screech 27:toxic 30:suckerpunch 33:memento 38:nightslash 43:belch 48:explosion', // Skuntank (SV)
  436: '1:confusion 1:tackle 4:confuseray 8:payback 12:imprison 16:gyroball 20:hypnosis 24:safeguard 28:extrasensory 32:heavyslam 36:irondefense 40:metalsound 44:futuresight', // Bronzor (SV)
  437: '0:block 1:confuseray 1:confusion 1:payback 1:sunnyday 1:tackle 1:weatherball 12:imprison 16:gyroball 20:hypnosis 24:safeguard 28:extrasensory 32:heavyslam 38:irondefense 44:metalsound 50:futuresight 56:raindance', // Bronzong (SV)
  438: '1:copycat 1:faketears 4:flail 8:rockthrow 12:block 16:mimic 20:rocktomb 24:tearfullook 28:suckerpunch 32:rockslide 36:lowkick 40:counter 44:doubleedge', // Bonsly (SV)
  439: '1:copycat 1:pound 4:batonpass 8:encore 12:confusion 16:roleplay 20:protect 24:recycle 28:psybeam 32:mimic 36:lightscreen 36:reflect 36:safeguard 40:suckerpunch 44:dazzlinggleam 48:psychic 52:teeterdance', // Mime Jr. (SwSh)
  440: '1:copycat 1:pound 4:defensecurl 8:sweetkiss 12:disarmingvoice 16:covet 20:charm', // Happiny (SV)
  441: '1:chatter 1:confide 1:hypervoice 1:taunt 5:peck 9:growl 13:sing 17:furyattack 21:chatter 25:taunt 29:round 33:mimic 37:echoedvoice 41:roost 45:uproar 49:partingshot 50:featherdance 57:hypervoice', // Chatot (BDSP)
  442: '1:confuseray 1:nightshade 5:shadowsneak 10:spite 15:payback 20:nastyplot 25:hex 30:memento 35:suckerpunch 40:curse 45:shadowball 50:darkpulse 55:hypnosis 60:dreameater', // Spiritomb (SV)
  443: '1:sandtomb 1:tackle 6:sandattack 12:dragonbreath 18:bulldoze 25:bite 30:slash 36:dragonclaw 42:dig 48:sandstorm 54:takedown 60:dragonrush', // Gible (SV)
  444: '1:dragonbreath 1:sandattack 1:sandtomb 1:tackle 18:bulldoze 27:bite 34:slash 42:dragonclaw 50:dig 58:sandstorm 66:takedown 74:dragonrush', // Gabite (SV)
  445: '0:crunch 1:dragonbreath 1:sandattack 1:sandtomb 1:tackle 18:bulldoze 27:bite 34:slash 42:dragonclaw 52:dig 62:sandstorm 72:takedown 82:dragonrush', // Garchomp (SV)
  446: '1:lick 1:tackle 4:defensecurl 8:recycle 12:covet 16:bite 20:stockpile 20:swallow 24:screech 28:bodyslam 32:fling 36:amnesia 40:metronome 44:flail 48:bellydrum 52:lastresort', // Munchlax (SV)
  447: '1:endure 1:quickattack 4:feint 8:metalclaw 12:counter 16:workup 20:rocksmash 24:vacuumwave 28:screech 32:quickguard 36:forcepalm 40:swordsdance 44:helpinghand 48:copycat 52:finalgambit 56:reversal', // Riolu (SV)
  448: '0:aurasphere 1:copycat 1:detect 1:feint 1:finalgambit 1:helpinghand 1:lifedew 1:metalclaw 1:quickattack 1:reversal 1:rocksmash 1:screech 1:vacuumwave 12:counter 16:workup 20:forcepalm 24:calmmind 28:metalsound 32:quickguard 36:bonerush 40:swordsdance 44:healpulse 48:meteormash 52:dragonpulse 56:extremespeed 60:closecombat', // Lucario (SV)
  449: '1:sandattack 1:tackle 4:bite 8:yawn 12:sandtomb 16:dig 20:crunch 24:sandstorm 28:takedown 32:roar 36:rest 40:earthquake 44:doubleedge 48:fissure 52:slackoff', // Hippopotas (SV)
  450: '1:bite 1:firefang 1:icefang 1:sandattack 1:tackle 1:thunderfang 1:yawn 12:sandtomb 16:dig 20:crunch 24:sandstorm 28:takedown 32:roar 38:rest 44:earthquake 50:doubleedge 56:fissure 62:slackoff', // Hippowdon (SV)
  451: '1:leer 1:poisonsting 3:honeclaws 6:fellstinger 9:poisonfang 12:bite 15:toxicspikes 18:bugbite 21:venoshock 24:knockoff 27:scaryface 30:pinmissile 33:toxic 36:nightslash 39:crosspoison 42:xscissor 45:acupressure 48:crunch', // Skorupi (SwSh)
  452: '1:fellstinger 1:firefang 1:honeclaws 1:icefang 1:leer 1:poisonsting 1:thunderfang 9:poisonfang 12:bite 15:toxicspikes 18:bugbite 21:venoshock 24:knockoff 27:scaryface 30:pinmissile 33:toxic 36:nightslash 39:crosspoison 44:xscissor 49:acupressure 54:crunch', // Drapion (SwSh)
  453: '1:mudslap 1:poisonsting 4:astonish 8:taunt 12:flatter 16:lowkick 20:venoshock 24:suckerpunch 28:swagger 32:poisonjab 36:toxic 40:nastyplot 44:sludgebomb 48:belch', // Croagunk (SV)
  454: '1:astonish 1:mudslap 1:poisonsting 1:taunt 12:flatter 16:lowkick 20:venoshock 24:suckerpunch 28:swagger 32:poisonjab 36:toxic 42:nastyplot 48:sludgebomb 54:belch', // Toxicroak (SV)
  455: '1:bind 1:growth 7:bite 11:vinewhip 17:sweetscent 21:ingrain 27:grassknot 31:leaftornado 37:spitup 37:stockpile 37:swallow 41:crunch 47:seedbomb 50:powerwhip', // Carnivine (BDSP)
  456: '1:pound 6:watergun 13:raindance 17:gust 22:waterpulse 26:attract 29:safeguard 33:aquaring 38:whirlpool 42:uturn 45:bounce 49:tailwind 54:soak', // Finneon (SV)
  457: '1:gust 1:pound 1:soak 1:watergun 13:raindance 22:waterpulse 26:attract 29:safeguard 35:aquaring 42:whirlpool 48:uturn 53:bounce 59:tailwind', // Lumineon (SV)
  458: '1:tackle 1:watergun 4:supersonic 8:wingattack 12:waterpulse 16:wideguard 20:agility 24:bubblebeam 28:headbutt 32:airslash 36:aquaring 40:bounce 44:takedown 48:hydropump', // Mantyke (SwSh)
  459: '1:leer 1:powdersnow 5:leafage 10:mist 15:iceshard 20:razorleaf 25:icywind 30:swagger 35:ingrain 41:woodhammer 45:blizzard 50:sheercold', // Snover (SV)
  460: '0:icepunch 1:auroraveil 1:leafage 1:leer 1:mist 1:powdersnow 15:iceshard 20:razorleaf 25:icywind 30:swagger 35:ingrain 43:woodhammer 49:blizzard 56:sheercold', // Abomasnow (SV)
  461: '1:agility 1:assurance 1:beatup 1:iceshard 1:leer 1:quickattack 1:scratch 1:slash 1:taunt 18:metalclaw 24:icywind 30:furyswipes 36:honeclaws 42:fling 48:nastyplot 54:screech 60:nightslash 66:darkpulse', // Weavile (SV)
  462: '1:electricterrain 1:magneticflux 1:mirrorcoat 1:supersonic 1:tackle 1:thundershock 1:thunderwave 1:triattack 12:electroball 16:gyroball 20:spark 24:screech 28:magnetrise 34:flashcannon 40:discharge 46:metalsound 52:lightscreen 58:lockon 64:zapcannon', // Magnezone (SV)
  463: '1:defensecurl 1:lick 1:rollout 1:supersonic 18:wrap 24:disable 30:stomp 36:knockoff 42:screech 48:slam 54:powerwhip 60:bellydrum', // Lickilicky (SwSh)
  464: '1:bulldoze 1:hammerarm 1:smackdown 1:tackle 1:tailwhip 15:hornattack 20:scaryface 25:stomp 30:rockblast 35:drillrun 40:takedown 47:earthquake 54:stoneedge 61:megahorn 68:horndrill 75:rockwrecker', // Rhyperior (SV)
  465: '1:absorb 1:bind 1:block 1:growth 1:stunspore 12:megadrain 16:vinewhip 20:poisonpowder 24:ancientpower 28:knockoff 32:gigadrain 36:sleeppowder 40:slam 44:tickle 48:powerwhip 52:ingrain 56:grassyterrain', // Tangrowth (SwSh)
  466: '1:charge 1:leer 1:quickattack 1:thundershock 12:swift 16:shockwave 20:thunderwave 24:screech 28:thunderpunch 34:discharge 40:lowkick 46:thunderbolt 52:lightscreen 58:thunder 64:gigaimpact', // Electivire (SV)
  467: '1:ember 1:leer 1:smog 1:smokescreen 12:clearsmog 16:flamewheel 20:confuseray 24:scaryface 28:firepunch 34:lavaplume 40:lowkick 46:flamethrower 52:sunnyday 58:fireblast 64:hyperbeam', // Magmortar (SV)
  468: '0:airslash 1:afteryou 1:ancientpower 1:aurasphere 1:batonpass 1:charm 1:doubleedge 1:extremespeed 1:fairywind 1:followme 1:growl 1:lastresort 1:lifedew 1:metronome 1:pound 1:safeguard 1:skyattack 1:sweetkiss 1:triattack 1:wish 1:yawn', // Togekiss (SwSh)
  469: '1:airslash 1:bugbuzz 1:doubleteam 1:hypnosis 1:nightslash 1:tackle 14:quickattack 17:detect 22:supersonic 27:uproar 30:bugbite 33:ancientpower 38:feint 43:slash 46:screech 49:uturn', // Yanmega (SV)
  470: '0:razorleaf 1:batonpass 1:bite 1:charm 1:copycat 1:covet 1:doubleedge 1:growl 1:helpinghand 1:swift 1:tackle 1:tailwhip 1:takedown 5:sandattack 10:quickattack 15:babydolleyes 20:leechseed 25:magicalleaf 30:synthesis 35:sunnyday 40:gigadrain 45:swordsdance 50:leafblade 55:lastresort', // Leafeon (SV)
  471: '0:icywind 1:batonpass 1:charm 1:copycat 1:covet 1:doubleedge 1:growl 1:helpinghand 1:swift 1:tackle 1:tailwhip 1:takedown 5:sandattack 10:quickattack 15:babydolleyes 20:iceshard 25:bite 30:icefang 35:snowscape 40:freezedry 45:mirrorcoat 50:blizzard 55:lastresort', // Glaceon (SV)
  472: '1:firefang 1:harden 1:icefang 1:poisonjab 1:sandattack 1:thunderfang 13:quickattack 16:furycutter 19:knockoff 22:acrobatics 27:nightslash 30:uturn 35:screech 40:xscissor 45:crabhammer 50:swordsdance', // Gliscor (SV)
  473: '0:doublehit 1:ancientpower 1:flail 1:icefang 1:mudslap 1:powdersnow 1:tackle 15:iceshard 20:mist 25:endure 30:icywind 37:amnesia 44:takedown 51:earthquake 58:blizzard 65:thrash', // Mamoswine (SV)
  474: '1:conversion 1:defensecurl 1:magnetrise 1:nastyplot 1:recycle 1:tackle 1:trickroom 15:thundershock 20:psybeam 25:conversion2 30:agility 35:recover 40:discharge 45:triattack 50:doubleedge 55:lockon 60:zapcannon 65:hyperbeam', // Porygon-Z (SV)
  475: '0:slash 1:aquacutter 1:calmmind 1:charm 1:confusion 1:disarmingvoice 1:doubleteam 1:drainingkiss 1:dreameater 1:furycutter 1:futuresight 1:growl 1:hypnosis 1:imprison 1:leafblade 1:leer 1:lifedew 1:nightslash 1:psybeam 1:psychic 1:sacredsword 9:helpinghand 12:feint 15:teleport 18:aerialace 23:falseswipe 28:protect 35:swordsdance 42:psychocut 49:healpulse 56:quickguard 56:wideguard 63:closecombat', // Gallade (SV)
  476: '0:triattack 1:block 1:gravity 1:irondefense 1:magneticflux 1:magnetrise 1:tackle 1:wideguard 13:thunderwave 16:rest 19:spark 22:rockslide 25:powergem 28:rockblast 31:discharge 34:sandstorm 37:earthpower 40:stoneedge 43:lockon 43:zapcannon', // Probopass (SV)
  477: '1:astonish 1:bind 1:disable 1:firepunch 1:gravity 1:icepunch 1:leer 1:shadowpunch 1:shadowsneak 1:thunderpunch 12:confuseray 16:nightshade 20:payback 24:willowisp 28:meanlook 32:hex 36:curse 42:shadowball 48:futuresight 54:destinybond', // Dusknoir (SV)
  478: '0:hex 1:astonish 1:bite 1:crunch 1:destinybond 1:doubleteam 1:headbutt 1:icefang 1:leer 1:powdersnow 1:protect 15:iceshard 20:drainingkiss 25:icywind 30:frostbreath 35:confuseray 40:snowscape 47:willowisp 54:auroraveil 61:shadowball 68:blizzard', // Froslass (SV)
  479: '1:astonish 1:doubleteam 5:thundershock 10:confuseray 15:charge 20:electroball 25:thunderwave 30:shockwave 35:hex 40:substitute 45:trick 50:discharge 55:uproar', // Rotom (SV)
  480: '1:allyswitch 1:confusion 1:expandingforce 1:irontail 1:magicroom 1:psychocut 1:rest 1:round 1:safeguard 1:snore 1:triattack 1:wonderroom 7:swift 14:endure 21:psybeam 28:imprison 35:extrasensory 42:amnesia 49:psychic 56:yawn 63:futuresight 70:flail 77:memento 84:mysticalpower', // Uxie (SV)
  481: '1:allyswitch 1:confusion 1:expandingforce 1:irontail 1:magicroom 1:psychocut 1:rest 1:round 1:safeguard 1:snore 1:triattack 1:wonderroom 7:swift 14:protect 21:psybeam 28:imprison 35:extrasensory 42:charm 49:psychic 56:flatter 63:futuresight 70:copycat 77:healingwish 84:mysticalpower', // Mesprit (SV)
  482: '1:allyswitch 1:assurance 1:confusion 1:expandingforce 1:irontail 1:magicroom 1:payback 1:psychocut 1:rest 1:round 1:safeguard 1:selfdestruct 1:snore 1:triattack 1:wonderroom 7:swift 14:detect 21:psybeam 28:imprison 35:extrasensory 42:nastyplot 49:psychic 56:uproar 63:futuresight 70:lastresort 77:explosion 84:mysticalpower', // Azelf (SV)
  483: '1:metalclaw 1:scaryface 8:dragonbreath 16:ancientpower 24:slash 32:flashcannon 40:dragonclaw 48:aurasphere 56:powergem 64:metalburst 72:earthpower 80:irontail 88:roaroftime', // Dialga (SV)
  484: '1:scaryface 1:waterpulse 8:dragonbreath 16:ancientpower 24:slash 32:aquaring 48:aurasphere 56:powergem 64:aquatail 72:earthpower 80:spacialrend 88:hydropump', // Palkia (SV)
  485: '1:firespin 1:leer 6:metalclaw 12:ancientpower 18:firefang 24:scaryface 30:ironhead 36:crunch 42:lavaplume 48:metalsound 54:earthpower 60:heatwave 66:stoneedge 72:magmastorm', // Heatran (SV)
  486: '1:confuseray 1:pound 6:payback 12:facade 18:stomp 24:protect 30:knockoff 36:megapunch 42:bodypress 48:wideguard 54:zenheadbutt 60:heavyslam 66:hammerarm 72:gigaimpact 78:crushgrip', // Regigigas (SV)
  487: '1:defog 1:shadowsneak 7:dragonbreath 14:ancientpower 21:hex 28:slash 35:scaryface 42:shadowclaw 49:painsplit 56:aurasphere 63:dragonclaw 70:earthpower 77:shadowforce 84:destinybond', // Giratina (SV)
  488: '1:confusion 1:doubleteam 6:mist 12:aurorabeam 18:psybeam 24:allyswitch 30:slash 36:psychocut 42:moonlight 48:safeguard 54:psychic 60:moonblast 66:futuresight 72:lunarblessing 72:lunardance', // Cresselia (SV)
  489: '1:watergun 9:charm 16:supersonic 24:bubblebeam 31:acidarmor 39:whirlpool 46:waterpulse 54:aquaring 61:dive 69:raindance 75:takeheart', // Phione (SV)
  490: '1:heartswap 1:tailglow 1:watergun 9:charm 16:supersonic 24:bubblebeam 31:acidarmor 39:whirlpool 46:waterpulse 54:aquaring 61:dive 69:raindance 76:takeheart', // Manaphy (SV)
  491: '1:disable 11:quickattack 20:hypnosis 29:suckerpunch 38:nightshade 47:doubleteam 57:haze 66:darkvoid 75:nastyplot 84:dreameater 93:darkpulse', // Darkrai (SV)
  492: '1:growth 10:magicalleaf 19:leechseed 28:synthesis 37:sweetscent 46:playrough 55:worryseed 64:grassyterrain 73:energyball 82:sweetkiss 91:healingwish 100:seedflare', // Shaymin (SV)
  '492-sky': '1:growth 10:magicalleaf 19:leechseed 28:quickattack 37:sweetscent 46:playrough 55:worryseed 64:airslash 73:energyball 82:sweetkiss 91:leafstorm 100:seedflare', // its Sky Forme
  493: '1:cosmicpower 1:seismictoss 10:gravity 20:earthpower 30:hypervoice 40:extremespeed 50:healingwish 60:futuresight 70:recover 80:hyperbeam 90:perishsong 100:judgment', // Arceus (SV)
  494: '1:confusion 1:flamecharge 1:focusenergy 1:quickattack 1:vcreate 7:workup 14:incinerate 21:storedpower 28:headbutt 35:endure 42:zenheadbutt 49:inferno 56:reversal 63:searingshot 70:doubleedge 77:flareblitz 84:overheat 91:finalgambit', // Victini (SwSh)
  495: '1:tackle 4:leer 7:vinewhip 10:wrap 13:growth 16:magicalleaf 19:leechseed 22:megadrain 25:slam 28:leafblade 31:coil 34:gigadrain 37:gastroacid 40:leafstorm', // Snivy (SV)
  496: '1:leer 1:tackle 1:vinewhip 1:wrap 13:growth 16:magicalleaf 20:leechseed 24:megadrain 28:slam 32:leafblade 36:coil 40:gigadrain 44:gastroacid 48:leafstorm', // Servine (SV)
  497: '1:leer 1:tackle 1:vinewhip 1:wrap 13:growth 16:magicalleaf 20:leechseed 24:megadrain 28:slam 32:leafblade 38:coil 44:gigadrain 50:gastroacid 56:leafstorm', // Serperior (SV)
  498: '1:tackle 3:tailwhip 7:ember 9:endure 13:defensecurl 15:flamecharge 19:smog 21:rollout 25:takedown 27:heatcrash 31:assurance 33:flamethrower 37:headsmash 39:roar 43:flareblitz', // Tepig (SV)
  499: '0:armthrust 1:ember 1:endure 1:tackle 1:tailwhip 13:defensecurl 15:flamecharge 20:smog 23:rollout 28:takedown 31:heatcrash 36:assurance 39:flamethrower 44:headsmash 47:roar 52:flareblitz', // Pignite (SV)
  500: '1:armthrust 1:ember 1:endure 1:hammerarm 1:tackle 1:tailwhip 13:defensecurl 15:flamecharge 20:smog 23:rollout 28:takedown 31:heatcrash 38:assurance 43:flamethrower 50:headsmash 55:roar 62:flareblitz', // Emboar (SV)
  501: '1:tackle 5:tailwhip 7:watergun 11:soak 13:focusenergy 17:razorshell 19:furycutter 23:waterpulse 25:aerialace 29:aquajet 31:encore 35:aquatail 37:retaliate 41:swordsdance 43:hydropump', // Oshawott (SV)
  502: '1:soak 1:tackle 1:tailwhip 1:watergun 13:focusenergy 18:razorshell 21:furycutter 26:waterpulse 29:aerialace 34:aquajet 37:encore 42:aquatail 45:retaliate 50:swordsdance 53:hydropump', // Dewott (SV)
  503: '0:slash 1:megahorn 1:soak 1:tackle 1:tailwhip 1:watergun 13:focusenergy 18:razorshell 21:furycutter 25:waterpulse 29:aerialace 34:aquajet 39:encore 46:aquatail 51:retaliate 58:swordsdance 63:hydropump', // Samurott (SV)
  504: '1:tackle 3:leer 6:bite 8:bide 11:detect 13:sandattack 16:crunch 18:hypnosis 21:superfang 23:afteryou 26:focusenergy 28:workup 31:hyperfang 33:nastyplot 36:meanlook 38:batonpass 41:slam', // Patrat (USUM)
  505: '1:bite 1:confuseray 1:leer 1:lowkick 1:rototiller 1:tackle 8:bide 11:detect 13:sandattack 16:crunch 18:hypnosis 22:superfang 25:afteryou 29:focusenergy 32:psychup 36:hyperfang 39:nastyplot 43:meanlook 46:batonpass 50:slam', // Watchog (USUM)
  506: '1:leer 1:tackle 4:workup 8:bite 12:retaliate 17:babydolleyes 20:playrough 24:crunch 28:takedown 32:helpinghand 36:reversal 40:roar 44:lastresort 48:gigaimpact', // Lillipup (SwSh)
  507: '1:bite 1:leer 1:tackle 1:workup 12:retaliate 19:babydolleyes 24:playrough 30:crunch 36:takedown 42:helpinghand 48:reversal 54:roar 60:lastresort 66:gigaimpact', // Herdier (SwSh)
  508: '1:bite 1:firefang 1:icefang 1:leer 1:tackle 1:thunderfang 1:workup 12:retaliate 19:babydolleyes 24:playrough 30:crunch 38:takedown 46:helpinghand 54:reversal 62:roar 70:lastresort 78:gigaimpact', // Stoutland (SwSh)
  509: '1:growl 1:scratch 4:sandattack 5:fakeout 12:furyswipes 16:torment 21:assurance 24:honeclaws 28:suckerpunch 32:nastyplot 36:nightslash 40:playrough', // Purrloin (SwSh)
  510: '1:fakeout 1:growl 1:sandattack 1:scratch 12:furyswipes 16:torment 23:assurance 28:honeclaws 34:suckerpunch 40:nastyplot 46:nightslash 52:playrough', // Liepard (SwSh)
  511: '1:playnice 1:scratch 4:leer 7:lick 10:vinewhip 13:furyswipes 16:leechseed 19:bite 22:seedbomb 25:torment 28:fling 31:acrobatics 34:grassknot 37:recycle 40:naturalgift 43:crunch', // Pansage (USUM)
  512: '1:furyswipes 1:leer 1:lick 1:seedbomb', // Simisage (USUM)
  513: '1:playnice 1:scratch 4:leer 7:lick 10:incinerate 13:furyswipes 16:yawn 19:bite 22:flameburst 25:amnesia 28:fling 31:acrobatics 34:fireblast 37:recycle 40:naturalgift 43:crunch', // Pansear (USUM)
  514: '1:flameburst 1:furyswipes 1:leer 1:lick', // Simisear (USUM)
  515: '1:playnice 1:scratch 4:leer 7:lick 10:watergun 13:furyswipes 16:watersport 19:bite 22:scald 25:taunt 28:fling 31:acrobatics 34:brine 37:recycle 40:naturalgift 43:crunch', // Panpour (USUM)
  516: '1:furyswipes 1:leer 1:lick 1:scald', // Simipour (USUM)
  517: '1:defensecurl 1:storedpower 4:hypnosis 8:psybeam 12:imprison 16:moonlight 20:magiccoat 24:zenheadbutt 28:calmmind 32:yawn 36:psychic 40:moonblast 44:dreameater 48:futuresight 52:wonderroom', // Munna (SwSh)
  518: '1:calmmind 1:defensecurl 1:dreameater 1:futuresight 1:hypnosis 1:imprison 1:magiccoat 1:moonblast 1:moonlight 1:psybeam 1:psychic 1:psychicterrain 1:storedpower 1:wonderroom 1:yawn 1:zenheadbutt', // Musharna (SwSh)
  519: '1:growl 1:gust 4:leer 8:quickattack 12:taunt 16:aircutter 20:swagger 24:featherdance 28:detect 32:airslash 36:roost 40:tailwind 44:skyattack', // Pidove (SwSh)
  520: '1:growl 1:gust 1:leer 1:quickattack 12:taunt 16:aircutter 20:swagger 26:featherdance 34:detect 38:airslash 44:roost 50:tailwind 56:skyattack', // Tranquill (SwSh)
  521: '1:growl 1:gust 1:leer 1:quickattack 12:taunt 16:aircutter 20:swagger 26:featherdance 36:detect 42:airslash 50:roost 58:tailwind 66:skyattack', // Unfezant (SwSh)
  522: '1:quickattack 4:tailwhip 8:charge 11:shockwave 15:thunderwave 18:flamecharge 22:spark 25:stomp 29:discharge 33:agility 35:wildcharge 40:thrash', // Blitzle (SV)
  523: '1:charge 1:quickattack 1:tailwhip 1:thunderwave 11:shockwave 18:flamecharge 25:spark 31:stomp 36:discharge 42:agility 47:wildcharge 53:thrash', // Zebstrika (SV)
  524: '1:sandattack 1:tackle 4:harden 8:stealthrock 12:mudslap 16:smackdown 20:irondefense 24:headbutt 28:rockslide 32:rockblast 36:sandstorm 40:stoneedge 44:explosion', // Roggenrola (SwSh)
  525: '0:powergem 1:harden 1:sandattack 1:stealthrock 1:tackle 12:mudslap 16:smackdown 20:irondefense 24:headbutt 30:rockslide 36:rockblast 42:sandstorm 48:stoneedge 54:explosion', // Boldore (SwSh)
  526: '1:harden 1:powergem 1:sandattack 1:stealthrock 1:tackle 12:mudslap 16:smackdown 20:irondefense 24:headbutt 30:rockslide 36:rockblast 42:sandstorm 48:stoneedge 54:explosion', // Gigalith (SwSh)
  527: '1:attract 1:gust 5:confusion 10:endeavor 15:aircutter 20:imprison 25:assurance 30:amnesia 35:airslash 40:psychic 45:calmmind 50:futuresight 55:simplebeam', // Woobat (SwSh)
  528: '1:attract 1:confusion 1:endeavor 1:gust 15:aircutter 20:imprison 25:assurance 30:amnesia 35:airslash 40:psychic 45:calmmind 50:futuresight 55:simplebeam', // Swoobat (SwSh)
  529: '1:mudslap 1:rapidspin 4:scratch 8:honeclaws 12:furyswipes 16:metalclaw 20:sandstorm 24:crushclaw 28:rockslide 32:dig 36:swordsdance 40:drillrun 44:earthquake 48:fissure', // Drilbur (SV)
  530: '0:horndrill 1:honeclaws 1:mudslap 1:rapidspin 1:scratch 12:furyswipes 16:metalclaw 20:sandstorm 24:crushclaw 28:rockslide 34:dig 40:swordsdance 46:drillrun 52:earthquake 58:fissure', // Excadrill (SV)
  531: '1:playnice 1:pound 4:disarmingvoice 9:babydolleyes 12:helpinghand 16:growl 20:zenheadbutt 24:lifedew 28:afteryou 32:takedown 36:simplebeam 40:hypervoice 44:healpulse 48:doubleedge 52:entrainment 56:mistyterrain 60:lastresort', // Audino (SwSh)
  532: '1:leer 1:pound 4:lowkick 8:rockthrow 12:focusenergy 16:bulkup 20:rockslide 24:slam 28:scaryface 32:dynamicpunch 36:hammerarm 40:stoneedge 44:superpower 48:focuspunch', // Timburr (SV)
  533: '1:leer 1:lowkick 1:pound 1:rockthrow 12:focusenergy 16:bulkup 20:rockslide 24:slam 30:scaryface 36:dynamicpunch 42:hammerarm 48:stoneedge 54:superpower 60:focuspunch', // Gurdurr (SV)
  534: '1:leer 1:lowkick 1:pound 1:rockthrow 12:focusenergy 16:bulkup 20:rockslide 24:slam 30:scaryface 36:dynamicpunch 42:hammerarm 48:stoneedge 54:superpower 60:focuspunch', // Conkeldurr (SV)
  535: '1:echoedvoice 1:growl 4:acid 8:supersonic 12:mudshot 16:round 20:bubblebeam 24:flail 28:uproar 32:aquaring 36:hypervoice 40:muddywater 44:raindance 48:hydropump', // Tympole (SwSh)
  536: '1:acid 1:echoedvoice 1:growl 1:supersonic 12:mudshot 16:round 20:bubblebeam 24:flail 30:uproar 37:aquaring 42:hypervoice 48:muddywater 54:raindance 60:hydropump', // Palpitoad (SwSh)
  537: '0:drainpunch 1:acid 1:echoedvoice 1:gastroacid 1:growl 1:supersonic 12:mudshot 16:round 20:bubblebeam 24:flail 30:uproar 39:aquaring 46:hypervoice 54:muddywater 62:raindance 70:hydropump', // Seismitoad (SwSh)
  538: '1:bind 1:leer 5:focusenergy 10:circlethrow 15:wideguard 20:revenge 25:bulkup 30:stormthrow 35:vitalthrow 40:seismictoss 45:endure 50:reversal 55:superpower', // Throh (SwSh)
  539: '1:leer 1:rocksmash 5:focusenergy 10:doublekick 15:quickguard 20:lowsweep 25:bulkup 30:retaliate 35:brickbreak 40:counter 45:endure 50:reversal 55:closecombat', // Sawk (SwSh)
  540: '1:stringshot 1:tackle 8:bugbite 15:razorleaf 22:strugglebug 29:endure 31:stickyweb 36:bugbuzz 43:flail', // Sewaddle (SV)
  541: '0:protect 1:bugbite 1:razorleaf 1:stringshot 1:tackle 22:strugglebug 29:endure 31:stickyweb 36:bugbuzz 43:flail', // Swadloon (SV)
  542: '0:slash 1:bugbite 1:falseswipe 1:razorleaf 1:stringshot 1:tackle 22:strugglebug 29:fellstinger 32:helpinghand 36:leafblade 39:xscissor 43:entrainment 46:swordsdance 50:leafstorm', // Leavanny (SV)
  543: '1:defensecurl 1:poisonsting 4:rollout 8:protect 12:poisontail 16:screech 20:bugbite 24:venoshock 28:takedown 32:agility 36:toxic 40:venomdrench 44:doubleedge', // Venipede (SwSh)
  544: '0:irondefense 1:defensecurl 1:poisonsting 1:protect 1:rollout 12:poisontail 16:screech 20:bugbite 26:venoshock 32:takedown 38:agility 44:toxic 50:venomdrench 56:doubleedge', // Whirlipede (SwSh)
  545: '1:batonpass 1:defensecurl 1:irondefense 1:poisonsting 1:protect 1:rollout 12:poisontail 16:screech 20:bugbite 26:venoshock 34:takedown 42:agility 50:toxic 58:venomdrench 66:doubleedge 74:megahorn', // Scolipede (SwSh)
  546: '1:absorb 1:helpinghand 3:fairywind 6:stunspore 12:megadrain 15:razorleaf 18:growth 21:poisonpowder 24:gigadrain 27:charm 30:leechseed 33:cottonspore 36:energyball 39:sunnyday 42:endeavor 45:cottonguard 48:solarbeam', // Cottonee (SV)
  547: '1:absorb 1:charm 1:cottonguard 1:cottonspore 1:endeavor 1:energyball 1:fairywind 1:gigadrain 1:growth 1:gust 1:helpinghand 1:hurricane 1:leechseed 1:megadrain 1:memento 1:moonblast 1:poisonpowder 1:razorleaf 1:solarbeam 1:stunspore 1:sunnyday 1:tailwind', // Whimsicott (SV)
  548: '1:absorb 1:growth 3:helpinghand 6:stunspore 9:megadrain 12:charm 15:magicalleaf 18:sleeppowder 21:gigadrain 24:leechseed 27:afteryou 30:energyball 33:synthesis 36:sunnyday 39:entrainment 42:leafstorm', // Petilil (SV)
  549: '0:petaldance 1:absorb 1:afteryou 1:charm 1:energyball 1:entrainment 1:gigadrain 1:growth 1:helpinghand 1:leafstorm 1:leechseed 1:megadrain 1:petalblizzard 1:quiverdance 1:sleeppowder 1:stunspore 1:sunnyday 1:synthesis 1:teeterdance 5:magicalleaf', // Lilligant (SV)
  550: '1:tailwhip 1:watergun 4:tackle 8:flail 12:aquajet 16:bite 20:scaryface 24:headbutt 28:soak 32:crunch 36:takedown 40:finalgambit 44:wavecrash 48:thrash 52:doubleedge 56:headsmash', // Basculin (SV)
  551: '1:leer 1:powertrip 3:sandattack 6:honeclaws 9:sandtomb 12:scaryface 15:bite 18:torment 21:dig 24:swagger 27:crunch 30:sandstorm 33:foulplay 36:earthquake 39:thrash', // Sandile (SV)
  552: '1:honeclaws 1:leer 1:powertrip 1:sandattack 9:sandtomb 12:scaryface 15:bite 18:torment 21:dig 24:swagger 27:crunch 32:sandstorm 35:foulplay 42:earthquake 47:thrash', // Krokorok (SV)
  553: '1:honeclaws 1:leer 1:powertrip 1:sandattack 9:sandtomb 12:scaryface 15:bite 18:torment 21:dig 24:swagger 27:crunch 32:sandstorm 35:foulplay 44:earthquake 51:thrash 58:outrage', // Krookodile (SV)
  554: '1:ember 1:tackle 4:taunt 8:bite 12:incinerate 16:workup 20:firefang 24:headbutt 28:firepunch 32:uproar 36:bellydrum 40:flareblitz 44:thrash 48:superpower', // Darumaka (SwSh)
  555: '0:hammerarm 1:bite 1:ember 1:tackle 1:taunt 12:incinerate 16:workup 20:firefang 24:headbutt 28:firepunch 32:uproar 38:bellydrum 44:flareblitz 50:thrash 56:superpower', // Darmanitan (SwSh)
  556: '1:absorb 1:afteryou 1:ingrain 1:peck 1:spikyshield 4:growth 8:megadrain 12:leechseed 16:suckerpunch 20:pinmissile 24:gigadrain 28:sweetscent 32:synthesis 36:petalblizzard 40:cottonspore 44:sunnyday 48:solarbeam 52:acupressure 56:petaldance 60:cottonguard', // Maractus (SwSh)
  557: '1:furycutter 1:sandattack 4:withdraw 8:smackdown 12:bugbite 16:flail 20:slash 24:rockslide 28:stealthrock 32:rockblast 36:xscissor 40:rockpolish 44:shellsmash 48:rockwrecker', // Dwebble (SwSh)
  558: '1:furycutter 1:sandattack 1:smackdown 1:withdraw 12:bugbite 16:flail 20:slash 24:rockslide 28:stealthrock 32:rockblast 38:xscissor 44:rockpolish 50:shellsmash 56:rockwrecker', // Crustle (SwSh)
  559: '1:leer 1:lowkick 4:payback 8:headbutt 12:sandattack 16:facade 20:torment 24:beatup 28:scaryface 32:brickbreak 36:swagger 40:crunch 44:highjumpkick 48:focuspunch 52:headsmash', // Scraggy (SV)
  560: '1:headbutt 1:leer 1:lowkick 1:payback 12:sandattack 16:facade 20:torment 24:beatup 28:scaryface 32:brickbreak 36:swagger 42:crunch 48:highjumpkick 54:focuspunch 60:headsmash', // Scrafty (SV)
  561: '1:confusion 1:gust 5:gravity 10:hypnosis 15:aircutter 20:psybeam 25:whirlwind 30:cosmicpower 35:airslash 40:psychic 45:tailwind 50:lightscreen 50:reflect 55:skyattack 60:skillswap', // Sigilyph (SwSh)
  562: '1:astonish 1:protect 4:haze 8:nightshade 12:disable 16:willowisp 20:craftyshield 24:hex 28:meanlook 32:grudge 36:curse 40:shadowball 44:darkpulse 48:guardsplit 48:powersplit 52:destinybond', // Yamask (SwSh)
  563: '0:shadowclaw 1:astonish 1:haze 1:nightshade 1:protect 1:scaryface 12:disable 16:willowisp 20:craftyshield 24:hex 28:meanlook 32:grudge 38:curse 44:shadowball 50:darkpulse 56:guardsplit 56:powersplit 62:destinybond', // Cofagrigus (SwSh)
  564: '1:watergun 1:withdraw 3:protect 6:aquajet 9:smackdown 12:ancientpower 15:bite 18:wideguard 21:brine 24:rockslide 27:crunch 30:curse 33:irondefense 36:aquatail 39:raindance 42:hydropump 45:shellsmash', // Tirtouga (SwSh)
  565: '1:aquajet 1:protect 1:watergun 1:withdraw 9:smackdown 12:ancientpower 15:bite 18:wideguard 21:brine 24:rockslide 27:crunch 30:curse 33:irondefense 36:aquatail 41:raindance 46:hydropump 51:shellsmash', // Carracosta (SwSh)
  566: '1:leer 1:quickattack 3:rockthrow 6:wingattack 9:dragonbreath 12:ancientpower 15:pluck 18:quickguard 21:uturn 24:rockslide 27:scaryface 30:crunch 33:agility 36:tailwind 39:dragonclaw 42:thrash 45:endeavor', // Archen (SwSh)
  567: '1:leer 1:quickattack 1:rockthrow 1:wingattack 9:dragonbreath 12:ancientpower 15:pluck 18:quickguard 21:uturn 24:rockslide 27:scaryface 30:crunch 33:agility 36:tailwind 41:dragonclaw 46:thrash 51:endeavor', // Archeops (SwSh)
  568: '1:poisongas 1:pound 3:recycle 6:acidspray 9:amnesia 12:clearsmog 15:toxicspikes 18:sludge 21:stockpile 21:swallow 24:takedown 27:sludgebomb 30:toxic 33:belch 37:painsplit 39:gunkshot 42:explosion', // Trubbish (SwSh)
  569: '1:acidspray 1:metalclaw 1:poisongas 1:pound 1:recycle 1:takedown 9:amnesia 12:clearsmog 15:toxicspikes 18:sludge 21:stockpile 21:swallow 24:bodyslam 27:sludgebomb 30:toxic 33:belch 39:painsplit 43:gunkshot 48:explosion', // Garbodor (SwSh)
  570: '1:leer 1:scratch 4:torment 8:honeclaws 12:furyswipes 16:scaryface 20:taunt 24:knockoff 28:faketears 32:agility 36:imprison 40:nightdaze 44:nastyplot 48:foulplay', // Zorua (SV)
  571: '0:nightslash 1:honeclaws 1:leer 1:scratch 1:torment 1:uturn 12:furyswipes 20:taunt 24:knockoff 28:faketears 34:agility 40:imprison 46:nightdaze 52:nastyplot 58:foulplay', // Zoroark (SV)
  572: '1:babydolleyes 1:pound 4:helpinghand 8:echoedvoice 12:sing 16:charm 20:swift 24:encore 28:afteryou 32:tailslap 36:tickle 40:slam 44:hypervoice 48:lastresort', // Minccino (SV)
  573: '0:tailslap 1:afteryou 1:babydolleyes 1:bulletseed 1:charm 1:echoedvoice 1:encore 1:helpinghand 1:hypervoice 1:lastresort 1:pound 1:rockblast 1:sing 1:slam 1:swift 1:tickle', // Cinccino (SV)
  574: '1:confusion 1:pound 4:playnice 8:tickle 12:psybeam 16:charm 20:psyshock 24:hypnosis 28:faketears 33:psychup 36:psychic 40:flatter 44:futuresight 48:magicroom', // Gothita (SV)
  575: '1:confusion 1:playnice 1:pound 1:tickle 12:psybeam 16:charm 20:psyshock 24:hypnosis 28:faketears 35:psychup 46:flatter 52:futuresight 58:magicroom', // Gothorita (SV)
  576: '1:confusion 1:playnice 1:pound 1:tickle 12:psybeam 16:charm 20:psyshock 24:hypnosis 28:faketears 35:psychup 40:psychic 48:flatter 56:futuresight 64:magicroom', // Gothitelle (SV)
  577: '1:confusion 1:protect 4:recover 8:endeavor 12:psybeam 16:charm 20:psyshock 24:lightscreen 24:reflect 28:allyswitch 33:painsplit 36:psychic 40:skillswap 44:futuresight 48:wonderroom', // Solosis (SV)
  578: '1:confusion 1:endeavor 1:protect 1:recover 12:psybeam 16:charm 20:psyshock 24:lightscreen 24:reflect 28:allyswitch 35:painsplit 40:psychic 46:skillswap 52:futuresight 58:wonderroom', // Duosion (SV)
  579: '0:hammerarm 1:confusion 1:endeavor 1:protect 1:recover 12:psybeam 16:charm 20:psyshock 24:lightscreen 24:reflect 28:allyswitch 35:painsplit 40:psychic 48:skillswap 56:futuresight 64:wonderroom', // Reuniclus (SV)
  580: '1:watergun 6:defog 9:wingattack 13:waterpulse 15:aerialace 19:bubblebeam 21:featherdance 24:aquaring 27:airslash 30:roost 34:raindance 37:tailwind 41:bravebird 46:hurricane', // Ducklett (SV)
  581: '1:defog 1:watergun 1:wingattack 13:waterpulse 15:aerialace 19:bubblebeam 21:featherdance 24:aquaring 27:airslash 30:roost 34:raindance 40:tailwind 47:bravebird 55:hurricane', // Swanna (SV)
  582: '1:astonish 1:harden 4:taunt 8:mist 12:icywind 16:avalanche 20:hail 24:iciclespear 28:uproar 32:acidarmor 36:mirrorcoat 40:icebeam 44:blizzard 48:sheercold', // Vanillite (SwSh)
  583: '1:astonish 1:harden 1:mist 1:taunt 12:icywind 16:avalanche 20:hail 24:iciclespear 28:uproar 32:acidarmor 38:mirrorcoat 44:icebeam 50:blizzard 56:sheercold', // Vanillish (SwSh)
  584: '1:astonish 1:freezedry 1:harden 1:iciclecrash 1:mist 1:taunt 1:weatherball 12:icywind 16:avalanche 20:hail 24:iciclespear 28:uproar 32:acidarmor 38:mirrorcoat 44:icebeam 52:blizzard 60:sheercold', // Vanilluxe (SwSh)
  585: '1:tackle 4:growl 7:sandattack 10:doublekick 13:leechseed 16:bulletseed 20:takedown 24:zenheadbutt 28:energyball 32:charm 37:doubleedge 42:solarbeam', // Deerling (SV)
  586: '0:hornleech 1:growl 1:megahorn 1:sandattack 1:tackle 10:doublekick 13:leechseed 16:bulletseed 20:takedown 24:zenheadbutt 28:energyball 36:charm 44:doubleedge 52:solarbeam', // Sawsbuck (SV)
  587: '1:nuzzle 1:tailwhip 5:doubleteam 10:quickattack 15:thundershock 20:charge 25:acrobatics 30:spark 35:encore 40:voltswitch 45:lightscreen 50:discharge 55:agility', // Emolga (SwSh)
  588: '1:leer 1:peck 4:furycutter 8:endure 12:falseswipe 16:acidspray 20:headbutt 24:flail 28:scaryface 32:xscissor 36:swordsdance 40:takedown 44:bugbuzz 48:doubleedge', // Karrablast (SwSh)
  589: '1:doubleedge 1:endure 1:fellstinger 1:flail 1:furycutter 1:leer 1:peck 1:quickguard 1:scaryface 1:takedown 12:falseswipe 16:acidspray 20:headbutt 24:reversal 28:irondefense 32:xscissor 36:swordsdance 40:ironhead 44:bugbuzz 48:gigaimpact 52:metalburst', // Escavalier (SwSh)
  590: '1:absorb 1:astonish 4:growth 8:stunspore 12:megadrain 16:synthesis 20:clearsmog 24:sweetscent 28:gigadrain 32:ingrain 36:toxic 40:ragepowder 44:solarbeam 48:spore', // Foongus (SV)
  591: '1:absorb 1:astonish 1:growth 1:stunspore 12:megadrain 16:synthesis 20:clearsmog 24:sweetscent 28:gigadrain 32:ingrain 36:toxic 42:ragepowder 48:solarbeam 54:spore', // Amoonguss (SV)
  592: '1:absorb 1:watergun 4:poisonsting 8:nightshade 12:waterpulse 16:raindance 20:hex 24:brine 28:recover 32:shadowball 36:whirlpool 41:hydropump 44:destinybond 48:waterspout', // Frillish (SwSh)
  593: '1:absorb 1:acidarmor 1:nightshade 1:poisonsting 1:watergun 12:waterpulse 16:raindance 20:hex 24:brine 28:recover 32:shadowball 36:whirlpool 43:hydropump 48:destinybond 54:waterspout', // Jellicent (SwSh)
  594: '1:playnice 1:pound 5:aquaring 9:aquajet 13:helpinghand 13:wideguard 21:protect 25:waterpulse 29:healingwish 33:soak 37:wish 41:brine 45:safeguard 49:whirlpool 55:hydropump', // Alomomola (SV)
  595: '1:absorb 1:furycutter 4:electroweb 8:bugbite 12:stringshot 16:thunderwave 20:electroball 24:agility 28:suckerpunch 32:slash 37:discharge 40:screech 44:gastroacid 48:bugbuzz', // Joltik (SV)
  596: '0:stickyweb 1:absorb 1:bugbite 1:electroweb 1:furycutter 12:stringshot 16:thunderwave 20:electroball 24:agility 28:suckerpunch 32:slash 39:discharge 44:screech 50:gastroacid 56:bugbuzz', // Galvantula (SV)
  597: '1:harden 1:tackle 5:metalclaw 10:pinmissile 15:ingrain 20:flashcannon 25:ironhead 30:selfdestruct 35:irondefense 41:curse 45:gyroball 50:explosion', // Ferroseed (SwSh)
  598: '0:powerwhip 1:harden 1:metalclaw 1:pinmissile 1:tackle 15:ingrain 20:flashcannon 25:ironhead 30:selfdestruct 35:irondefense 43:curse 49:gyroball 56:explosion', // Ferrothorn (SwSh)
  599: '1:thundershock 1:visegrip 4:bind 8:charge 12:chargebeam 16:metalsound 20:autotomize 24:discharge 28:screech 32:geargrind 36:lockon 40:shiftgear 44:zapcannon 48:hyperbeam', // Klink (SwSh)
  600: '1:bind 1:charge 1:thundershock 1:visegrip 12:chargebeam 16:metalsound 20:autotomize 24:discharge 28:screech 32:geargrind 36:lockon 42:shiftgear 48:zapcannon 54:hyperbeam', // Klang (SwSh)
  601: '1:bind 1:charge 1:gearup 1:magneticflux 1:thundershock 1:visegrip 12:chargebeam 16:metalsound 20:autotomize 24:discharge 28:screech 32:geargrind 36:lockon 42:shiftgear 48:zapcannon 56:hyperbeam 64:electricterrain', // Klinklang (SwSh)
  602: '1:chargebeam 1:spark 1:tackle 1:thunderwave', // Tynamo (SV)
  603: '0:crunch 1:chargebeam 1:headbutt 1:spark 1:thunderwave 9:bind 19:acid 29:discharge 44:thunderbolt 49:acidspray 54:coil 59:wildcharge 64:gastroacid 69:zapcannon 74:thrash', // Eelektrik (SV)
  604: '1:acid 1:coil 1:crunch 1:crushclaw 1:discharge 1:gastroacid 1:headbutt 1:thrash 1:zapcannon 5:wildcharge', // Eelektross (SV)
  605: '1:confusion 1:growl 6:imprison 12:teleport 18:psybeam 24:guardsplit 24:powersplit 30:headbutt 36:zenheadbutt 43:recover 48:calmmind 54:wonderroom 60:psychic', // Elgyem (SwSh)
  606: '1:confusion 1:growl 1:imprison 1:psychicterrain 1:teleport 18:psybeam 24:guardsplit 24:powersplit 30:headbutt 36:zenheadbutt 45:recover 52:calmmind 60:wonderroom 68:psychic', // Beheeyem (SwSh)
  607: '1:astonish 1:smog 4:ember 8:minimize 12:confuseray 16:hex 20:willowisp 24:firespin 28:nightshade 32:curse 36:shadowball 40:inferno 44:imprison 48:painsplit 52:overheat 56:memento', // Litwick (SV)
  608: '1:astonish 1:ember 1:minimize 1:smog 12:confuseray 16:hex 20:willowisp 24:firespin 28:nightshade 32:curse 36:shadowball 40:inferno 46:imprison 52:painsplit 58:overheat 64:memento', // Lampent (SV)
  609: '1:astonish 1:confuseray 1:curse 1:ember 1:firespin 1:hex 1:imprison 1:inferno 1:memento 1:minimize 1:nightshade 1:overheat 1:painsplit 1:shadowball 1:smog 1:willowisp', // Chandelure (SV)
  610: '1:leer 1:scratch 3:bite 6:falseswipe 9:assurance 12:taunt 15:slash 18:dragonclaw 21:scaryface 24:crunch 27:dragondance 30:breakingswipe 33:focusenergy 36:dragonpulse 39:swordsdance 42:outrage 45:guillotine 48:gigaimpact', // Axew (SV)
  611: '1:bite 1:falseswipe 1:leer 1:scratch 9:assurance 12:taunt 15:slash 18:dragonclaw 21:scaryface 24:crunch 27:dragondance 30:breakingswipe 33:focusenergy 36:dragonpulse 41:swordsdance 46:outrage 51:guillotine 56:gigaimpact', // Fraxure (SV)
  612: '1:bite 1:falseswipe 1:leer 1:scratch 9:assurance 12:taunt 15:slash 18:dragonclaw 21:scaryface 24:crunch 27:dragondance 30:breakingswipe 33:focusenergy 36:dragonpulse 41:swordsdance 46:outrage 53:guillotine 60:gigaimpact', // Haxorus (SV)
  613: '1:growl 1:powdersnow 3:endure 6:furyswipes 9:icywind 12:playnice 15:brine 18:frostbreath 21:slash 24:flail 27:charm 30:snowscape 33:thrash 36:rest 39:blizzard 42:sheercold', // Cubchoo (SV)
  614: '0:iciclecrash 1:aquajet 1:charm 1:endure 1:furyswipes 1:growl 1:powdersnow 9:icywind 12:playnice 15:brine 18:frostbreath 21:slash 24:flail 27:swagger 30:snowscape 33:thrash 36:rest 41:blizzard 46:sheercold 51:superpower', // Beartic (SV)
  615: '1:bind 1:iceshard 4:confuseray 8:rapidspin 12:icywind 16:haze 16:mist 20:ancientpower 24:aurorabeam 28:slash 32:nightslash 36:freezedry 40:lightscreen 40:reflect 44:recover 48:icebeam 52:acidarmor 56:solarbeam 60:sheercold', // Cryogonal (SV)
  616: '1:absorb 1:protect 4:acid 8:curse 12:megadrain 16:strugglebug 20:yawn 24:acidarmor 28:gigadrain 32:guardswap 36:bodyslam 40:recover 44:bugbuzz 48:finalgambit', // Shelmet (SwSh)
  617: '1:absorb 1:acid 1:acidarmor 1:acidspray 1:bodyslam 1:curse 1:doubleteam 1:guardswap 1:quickattack 1:watershuriken 1:yawn 12:megadrain 16:strugglebug 20:swift 24:agility 28:gigadrain 32:powerswap 36:uturn 40:recover 44:bugbuzz 48:finalgambit 52:toxic', // Accelgor (SwSh)
  618: '1:mudslap 1:tackle 1:thundershock 1:watergun 5:endure 10:mudshot 15:revenge 20:charge 25:suckerpunch 30:electricterrain 35:bounce 40:muddywater 45:discharge 50:flail 55:fissure', // Stunfisk (SwSh)
  619: '1:detect 1:pound 5:fakeout 10:reversal 15:furyswipes 20:quickguard 25:forcepalm 30:uturn 35:drainpunch 40:honeclaws 45:aurasphere 51:bounce 55:calmmind 60:highjumpkick', // Mienfoo (SV)
  620: '1:detect 1:fakeout 1:pound 1:quickguard 1:reversal 15:furyswipes 20:wideguard 25:forcepalm 30:uturn 35:drainpunch 40:honeclaws 45:aurasphere 53:bounce 59:calmmind 66:highjumpkick', // Mienshao (SV)
  621: '1:leer 1:scratch 5:bite 10:dragontail 15:metalclaw 20:scaryface 25:slash 30:dragonclaw 35:honeclaws 40:crunch 45:ironhead 50:outrage 55:superpower', // Druddigon (SwSh)
  622: '1:astonish 1:mudslap 4:defensecurl 8:pound 12:shadowpunch 16:curse 20:nightshade 24:stompingtantrum 28:irondefense 32:megapunch 36:shadowball 40:heavyslam 44:phantomforce 48:hammerarm 52:earthquake 56:dynamicpunch', // Golett (SV)
  623: '1:astonish 1:defensecurl 1:focuspunch 1:highhorsepower 1:mudslap 1:pound 12:shadowpunch 16:curse 20:nightshade 24:stompingtantrum 28:irondefense 32:megapunch 36:shadowball 40:heavyslam 46:phantomforce 52:hammerarm 58:earthquake 64:dynamicpunch', // Golurk (SV)
  624: '1:leer 1:scratch 5:furycutter 10:metalclaw 15:torment 20:scaryface 25:assurance 30:metalsound 35:slash 40:nightslash 45:irondefense 50:retaliate 55:ironhead 60:swordsdance 65:guillotine', // Pawniard (SV)
  625: '1:furycutter 1:leer 1:metalburst 1:metalclaw 1:scratch 15:torment 20:scaryface 25:assurance 30:metalsound 35:slash 40:nightslash 45:irondefense 50:retaliate 57:ironhead 64:swordsdance 71:guillotine', // Bisharp (SV)
  626: '1:leer 1:tackle 5:focusenergy 10:furyattack 15:revenge 20:scaryface 25:hornattack 30:reversal 35:throatchop 40:headcharge 45:swordsdance 50:megahorn 55:gigaimpact', // Bouffalant (SwSh)
  627: '1:leer 1:peck 6:honeclaws 12:wingattack 18:tailwind 24:scaryface 30:aerialace 36:slash 42:whirlwind 48:crushclaw 55:airslash 60:defog 66:thrash 72:bravebird', // Rufflet (SV)
  628: '0:superpower 1:honeclaws 1:leer 1:peck 1:skyattack 1:wingattack 18:tailwind 24:scaryface 30:aerialace 36:slash 42:whirlwind 48:crushclaw 57:airslash 64:defog 72:thrash', // Braviary (SV)
  629: '1:gust 1:leer 6:flatter 12:pluck 18:tailwind 24:knockoff 30:irondefense 36:whirlwind 42:airslash 48:darkpulse 54:nastyplot 60:defog 66:attract 72:bravebird', // Vullaby (SV)
  630: '0:bonerush 1:flatter 1:gust 1:leer 1:pluck 1:skyattack 1:toxic 18:tailwind 24:knockoff 30:irondefense 36:whirlwind 42:airslash 48:darkpulse 57:nastyplot 64:defog 72:attract 80:bravebird', // Mandibuzz (SV)
  631: '1:lick 1:tackle 5:furyswipes 10:incinerate 15:bugbite 20:spitup 20:stockpile 20:swallow 25:slash 30:bind 35:firelash 40:honeclaws 45:amnesia 50:firespin 55:inferno 60:flareblitz', // Heatmor (SwSh)
  632: '1:furycutter 1:sandattack 4:visegrip 8:metalclaw 12:beatup 16:bugbite 20:bite 24:agility 28:dig 32:xscissor 36:crunch 40:metalsound 44:ironhead 48:entrainment 52:irondefense 56:guillotine', // Durant (SwSh)
  633: '1:focusenergy 1:tackle 4:dragonbreath 8:bite 12:roar 16:assurance 20:headbutt 24:workup 28:slam 32:crunch 36:scaryface 40:dragonpulse 44:bodyslam 48:hypervoice 52:dragonrush 56:nastyplot 60:outrage', // Deino (SV)
  634: '1:bite 1:doublehit 1:dragonbreath 1:focusenergy 1:tackle 12:roar 16:assurance 20:headbutt 24:workup 28:slam 32:crunch 36:scaryface 40:dragonpulse 44:bodyslam 48:hypervoice 54:dragonrush 60:nastyplot 66:outrage', // Zweilous (SV)
  635: '1:bite 1:doublehit 1:dragonbreath 1:focusenergy 1:tackle 1:triattack 12:roar 16:assurance 20:headbutt 24:workup 28:slam 32:crunch 36:scaryface 40:dragonpulse 44:bodyslam 48:hypervoice 54:dragonrush 60:nastyplot 68:outrage 76:hyperbeam', // Hydreigon (SV)
  636: '1:ember 1:stringshot 6:flamecharge 12:strugglebug 18:flamewheel 24:bugbite 30:screech 36:leechlife 42:bugbuzz 48:takedown 54:amnesia 60:doubleedge 66:flareblitz', // Larvesta (SV)
  637: '0:quiverdance 1:doubleedge 1:ember 1:fierydance 1:firespin 1:flamecharge 1:flareblitz 1:gust 1:stringshot 1:strugglebug 1:takedown 1:whirlwind 18:flamewheel 24:bugbite 30:screech 36:leechlife 42:bugbuzz 48:heatwave 54:amnesia 62:hurricane 70:fireblast 78:ragepowder', // Volcarona (SV)
  638: '1:helpinghand 1:leer 1:quickattack 1:workup 7:metalclaw 14:quickguard 21:doublekick 28:retaliate 35:metalburst 42:takedown 49:sacredsword 56:swordsdance 63:ironhead 70:closecombat', // Cobalion (SV)
  639: '1:helpinghand 1:leer 1:quickattack 1:workup 7:smackdown 14:quickguard 21:doublekick 28:retaliate 35:rockslide 42:takedown 49:sacredsword 56:swordsdance 63:stoneedge 70:closecombat', // Terrakion (SV)
  640: '1:helpinghand 1:leer 1:quickattack 1:takedown 1:workup 7:magicalleaf 14:quickguard 21:doublekick 28:retaliate 35:gigadrain 42:synthesis 49:sacredsword 56:swordsdance 63:leafblade 70:closecombat', // Virizion (SV)
  641: '1:astonish 1:gust 5:leer 10:swagger 15:bite 20:aircutter 25:agility 30:tailwind 35:airslash 40:crunch 45:extrasensory 50:uproar 55:hammerarm 60:raindance 65:hurricane 70:thrash 77:bleakwindstorm', // Tornadus (SV)
  642: '1:astonish 1:thundershock 5:leer 10:swagger 15:bite 20:shockwave 25:agility 30:charge 35:voltswitch 40:crunch 45:discharge 50:uproar 55:hammerarm 60:raindance 65:thunder 70:thrash 75:wildboltstorm', // Thundurus (SV)
  643: '1:ancientpower 1:dragonbreath 1:firefang 1:nobleroar 8:slash 16:crunch 24:extrasensory 32:dragonpulse 40:flamethrower 48:fusionflare 56:hypervoice 64:fireblast 72:imprison 80:outrage 88:blueflare', // Reshiram (SV)
  644: '1:ancientpower 1:dragonbreath 1:nobleroar 1:thunderfang 8:slash 16:crunch 24:zenheadbutt 32:dragonclaw 40:thunderbolt 48:fusionbolt 56:hypervoice 64:thunder 72:imprison 80:outrage 88:boltstrike', // Zekrom (SV)
  645: '1:sandtomb 1:smackdown 5:leer 10:block 15:bulldoze 20:rocktomb 30:imprison 35:rockslide 40:earthpower 45:extrasensory 50:stoneedge 55:hammerarm 60:sandstorm 65:earthquake 70:outrage 75:fissure 80:sandsearstorm', // Landorus (SV)
  646: '1:ancientpower 1:dragonbreath 1:freezedry 1:nobleroar 8:slash 16:endeavor 24:dragonpulse 32:icebeam 40:hypervoice 48:scaryface 56:blizzard 64:imprison 72:outrage 80:glaciate 88:sheercold', // Kyurem (SV)
  647: '1:aquajet 1:helpinghand 1:leer 1:secretsword 1:workup 7:bubblebeam 14:quickguard 21:doublekick 28:retaliate 35:aquatail 42:takedown 49:sacredsword 56:swordsdance 63:hydropump 70:closecombat', // Keldeo (SV)
  648: '1:confusion 1:quickattack 1:round 1:sing 21:teeterdance 26:acrobatics 31:psybeam 36:echoedvoice 43:uturn 50:relicsong 57:psychic 64:hypervoice 71:roleplay 78:closecombat 85:perishsong', // Meloetta (SV)
  649: '1:furycutter 1:quickattack 7:screech 14:metalclaw 21:fellstinger 28:flamecharge 35:metalsound 42:xscissor 49:magnetrise 56:bugbuzz 63:simplebeam 70:zapcannon 77:lockon 84:technoblast 91:selfdestruct', // Genesect (SwSh)
  // Kyurem joined with Reshiram or Zekrom (SV)
  '646-white': '1:ancientpower 1:dragonbreath 1:freezedry 1:nobleroar 8:slash 16:endeavor 24:dragonpulse 32:icebeam 40:hypervoice 48:fusionflare 56:blizzard 64:imprison 72:outrage 80:iceburn 88:sheercold',
  '646-black': '1:ancientpower 1:dragonbreath 1:freezedry 1:nobleroar 8:slash 16:endeavor 24:dragonpulse 32:icebeam 40:hypervoice 48:fusionbolt 56:blizzard 64:imprison 72:outrage 80:freezeshock 88:sheercold',
  // The other cloaks of Wormadam
  '413-sandy': '1:bugbite 1:protect 1:quiverdance 1:suckerpunch 1:tackle 10:protect 15:bugbite 20:stringshot 23:confusion 26:rockblast 29:harden 32:psybeam 35:infestation 38:flail 41:attract 44:psychic 47:fissure 50:bugbuzz', // (BDSP)
  '413-trash': '1:bugbite 1:metalburst 1:protect 1:quiverdance 1:suckerpunch 1:tackle 10:protect 15:bugbite 20:stringshot 23:confusion 26:metalburst 29:metalsound 32:psybeam 35:infestation 38:flail 41:attract 44:psychic 47:ironhead 50:bugbuzz', // (BDSP)
};

// The Scarlet/Violet TMs: [number, move].
const TM_LIST = [
  [1, 'takedown'], [2, 'charm'], [3, 'faketears'], [4, 'agility'], [5, 'mudslap'], [6, 'scaryface'], [7, 'protect'], [8, 'firefang'], [9, 'thunderfang'], [10, 'icefang'],
  [11, 'waterpulse'], [12, 'lowkick'], [13, 'acidspray'], [14, 'acrobatics'], [15, 'strugglebug'], [16, 'psybeam'], [17, 'confuseray'], [18, 'thief'], [19, 'disarmingvoice'], [20, 'trailblaze'],
  [21, 'pounce'], [22, 'chillingwater'], [23, 'chargebeam'], [24, 'firespin'], [25, 'facade'], [26, 'poisontail'], [27, 'aerialace'], [28, 'bulldoze'], [29, 'hex'], [30, 'snarl'],
  [31, 'metalclaw'], [32, 'swift'], [33, 'magicalleaf'], [34, 'icywind'], [35, 'mudshot'], [36, 'rocktomb'], [37, 'drainingkiss'], [38, 'flamecharge'], [39, 'lowsweep'], [40, 'aircutter'],
  [41, 'storedpower'], [42, 'nightshade'], [43, 'fling'], [44, 'dragontail'], [45, 'venoshock'], [46, 'avalanche'], [47, 'endure'], [48, 'voltswitch'], [49, 'sunnyday'], [50, 'raindance'],
  [51, 'sandstorm'], [52, 'snowscape'], [53, 'smartstrike'], [54, 'psyshock'], [55, 'dig'], [56, 'bulletseed'], [57, 'falseswipe'], [58, 'brickbreak'], [59, 'zenheadbutt'], [60, 'uturn'],
  [61, 'shadowclaw'], [62, 'foulplay'], [63, 'psychicfangs'], [64, 'bulkup'], [65, 'airslash'], [66, 'bodyslam'], [67, 'firepunch'], [68, 'thunderpunch'], [69, 'icepunch'], [70, 'sleeptalk'],
  [71, 'seedbomb'], [72, 'electroball'], [73, 'drainpunch'], [74, 'reflect'], [75, 'lightscreen'], [76, 'rockblast'], [77, 'waterfall'], [78, 'dragonclaw'], [79, 'dazzlinggleam'], [80, 'metronome'],
  [81, 'grassknot'], [82, 'thunderwave'], [83, 'poisonjab'], [84, 'stompingtantrum'], [85, 'rest'], [86, 'rockslide'], [87, 'taunt'], [88, 'swordsdance'], [89, 'bodypress'], [90, 'spikes'],
  [91, 'toxicspikes'], [92, 'imprison'], [93, 'flashcannon'], [94, 'darkpulse'], [95, 'leechlife'], [96, 'eerieimpulse'], [97, 'fly'], [98, 'skillswap'], [99, 'ironhead'], [100, 'dragondance'],
  [101, 'powergem'], [102, 'gunkshot'], [103, 'substitute'], [104, 'irondefense'], [105, 'xscissor'], [106, 'drillrun'], [107, 'willowisp'], [108, 'crunch'], [109, 'trick'], [110, 'liquidation'],
  [111, 'gigadrain'], [112, 'aurasphere'], [113, 'tailwind'], [114, 'shadowball'], [115, 'dragonpulse'], [116, 'stealthrock'], [117, 'hypervoice'], [118, 'heatwave'], [119, 'energyball'], [120, 'psychic'],
  [121, 'heavyslam'], [122, 'encore'], [123, 'surf'], [124, 'icespinner'], [125, 'flamethrower'], [126, 'thunderbolt'], [127, 'playrough'], [128, 'amnesia'], [129, 'calmmind'], [130, 'helpinghand'],
  [131, 'pollenpuff'], [132, 'batonpass'], [133, 'earthpower'], [134, 'reversal'], [135, 'icebeam'], [136, 'electricterrain'], [137, 'grassyterrain'], [138, 'psychicterrain'], [139, 'mistyterrain'], [140, 'nastyplot'],
  [141, 'fireblast'], [142, 'hydropump'], [143, 'blizzard'], [144, 'firepledge'], [145, 'waterpledge'], [146, 'grasspledge'], [147, 'wildcharge'], [148, 'sludgebomb'], [149, 'earthquake'], [150, 'stoneedge'],
  [151, 'phantomforce'], [152, 'gigaimpact'], [153, 'blastburn'], [154, 'hydrocannon'], [155, 'frenzyplant'], [156, 'outrage'], [157, 'overheat'], [158, 'focusblast'], [159, 'leafstorm'], [160, 'hurricane'],
  [161, 'trickroom'], [162, 'bugbuzz'], [163, 'hyperbeam'], [164, 'bravebird'], [165, 'flareblitz'], [166, 'thunder'], [167, 'closecombat'], [168, 'solarbeam'], [169, 'dracometeor'], [170, 'steelbeam'],
  [171, 'terablast'], [172, 'roar'], [173, 'charge'], [174, 'haze'], [175, 'toxic'], [176, 'sandtomb'], [177, 'spite'], [178, 'gravity'], [179, 'smackdown'], [180, 'gyroball'],
  [181, 'knockoff'], [182, 'bugbite'], [183, 'superfang'], [184, 'vacuumwave'], [185, 'lunge'], [186, 'highhorsepower'], [187, 'iciclespear'], [188, 'scald'], [189, 'heatcrash'], [190, 'solarblade'],
  [191, 'uproar'], [192, 'focuspunch'], [193, 'weatherball'], [194, 'grassyglide'], [195, 'burningjealousy'], [196, 'flipturn'], [197, 'dualwingbeat'], [198, 'poltergeist'], [199, 'lashout'], [200, 'scaleshot'],
  [201, 'mistyexplosion'], [202, 'painsplit'], [203, 'psychup'], [204, 'doubleedge'], [205, 'endeavor'], [206, 'petalblizzard'], [207, 'temperflare'], [208, 'whirlpool'], [209, 'muddywater'], [210, 'supercellslam'],
  [211, 'electroweb'], [212, 'tripleaxel'], [213, 'coaching'], [214, 'sludgewave'], [215, 'scorchingsands'], [216, 'featherdance'], [217, 'futuresight'], [218, 'expandingforce'], [219, 'skittersmack'], [220, 'meteorbeam'],
  [221, 'throatchop'], [222, 'breakingswipe'], [223, 'metalsound'], [224, 'curse'], [225, 'hardpress'], [226, 'dragoncheer'], [227, 'alluringvoice'], [228, 'psychicnoise'], [229, 'upperhand'],
];
// TM_COMPAT: the TM numbers each species can use, from the same game as its learnset.
const TM_COMPAT = {
  1: '1 2 7 13 20 25 33 45 47 49 56 57 66 70 71 81 85 88 103 111 119 130 137 146 148 159 168 171 175 181 193 194 204 224',
  2: '1 2 7 13 20 25 33 45 47 49 56 57 66 70 71 81 85 88 103 111 119 130 137 146 148 159 168 171 172 175 181 193 194 204 224',
  3: '1 2 6 7 13 20 25 28 33 45 47 49 56 57 66 70 71 81 83 84 85 88 103 111 119 128 130 133 137 146 148 149 152 155 159 163 168 171 172 175 181 193 194 204 206 224',
  4: '1 6 7 8 24 25 31 32 36 38 43 44 47 49 55 57 58 61 66 67 68 70 78 85 86 88 100 103 107 108 115 118 125 130 141 144 156 157 158 165 171 172 192 193 207 222',
  5: '1 6 7 8 24 25 32 36 38 43 44 47 49 55 57 58 61 66 67 68 70 78 85 86 88 100 103 107 108 115 118 125 130 141 144 156 157 158 165 171 172 192 193 207 222',
  6: '1 6 7 8 14 24 25 27 28 32 36 38 40 43 44 47 49 51 55 58 61 65 66 67 68 70 78 85 86 88 97 100 103 107 108 115 118 125 130 141 144 149 152 153 156 157 158 160 163 165 168 171 172 189 192 193 204 207 215 222 226',
  7: '1 7 11 22 25 34 35 43 47 50 55 58 59 66 69 70 85 103 104 110 123 124 130 135 142 143 145 171 174 180 192 193 196 204 208 209',
  8: '1 7 11 22 25 34 35 43 47 50 55 58 59 66 69 70 85 103 104 110 123 124 130 135 142 143 145 171 174 180 192 193 196 204 208 209',
  9: '1 6 7 11 22 25 34 35 36 43 46 47 50 55 58 59 66 69 70 85 86 89 93 94 103 104 108 110 112 115 123 124 130 135 142 143 145 149 152 154 158 163 171 172 174 179 180 192 193 196 204 208 209',
  10: '211',
  11: '104 211',
  12: '7 14 18 25 32 37 45 47 49 50 60 65 70 85 98 103 104 111 114 119 120 131 132 152 160 162 163 168 211',
  13: '',
  14: '',
  15: '7 25 58 60 74 83 85 103 105 106 148 156 163 168 175',
  16: '7 25 60 74 85 97 103 175',
  17: '7 25 60 74 85 97 103 175',
  18: '7 25 60 74 85 97 103 163 175',
  19: '7 25 55 60 82 85 87 103 114 126 135 143 166 175',
  20: '7 25 55 60 82 85 87 103 114 126 135 143 163 166 175',
  21: '7 25 60 85 97 103 106 175',
  22: '7 25 60 85 97 103 106 163 175',
  23: '1 5 6 7 8 13 18 20 25 26 30 35 36 45 47 49 50 55 63 70 71 83 85 86 91 94 95 102 103 108 111 148 149 171 174 175 177 181 199 200 204 214 219',
  24: '1 5 6 7 8 9 10 13 18 20 25 26 28 30 35 36 44 45 47 49 50 55 63 66 70 71 83 84 85 86 91 94 95 102 103 108 111 148 149 152 163 171 174 175 177 181 199 200 202 204 214 219 221 222',
  25: '1 2 3 4 7 18 19 20 23 25 32 37 43 47 48 50 55 58 66 68 70 72 74 75 81 82 85 96 103 122 123 126 127 130 134 136 140 147 166 171 173 181 192 205 211 227 229',
  26: '1 2 3 4 7 18 19 20 23 25 32 37 43 47 48 50 55 58 66 68 70 72 74 75 81 82 85 96 103 122 123 126 127 130 134 136 140 147 152 158 163 166 171 173 181 192 205 211 227 229',
  27: '1 4 5 7 12 18 25 27 28 31 32 35 36 43 47 49 51 55 57 58 61 66 70 83 84 85 86 88 90 95 103 105 116 128 133 149 150 171 176 179 180 181 183 186 192 204 205 215 221 224',
  28: '1 4 5 7 12 18 25 27 28 31 32 35 36 43 47 49 51 55 57 58 61 66 70 83 84 85 86 88 90 95 102 103 105 106 116 128 133 149 150 152 158 163 171 176 179 180 181 183 186 192 204 205 215 221 224',
  29: '2 7 18 25 45 47 49 50 55 61 66 70 83 85 91 103 108 126 130 133 135 143 148 166',
  30: '2 7 18 25 45 47 49 50 55 61 66 70 83 84 85 91 103 108 126 130 133 135 143 148 166',
  31: '2 7 18 25 28 29 34 35 36 43 45 46 47 49 50 51 55 58 61 66 67 68 69 70 76 83 84 85 86 87 89 91 103 106 108 114 115 116 123 125 126 130 133 135 141 143 148 149 150 152 156 158 163 166 176 186 191 208 214 221',
  32: '7 18 25 45 47 49 50 53 55 61 66 70 83 85 91 103 106 126 128 130 133 135 143 148 166',
  33: '7 18 25 45 47 49 50 53 55 61 66 70 83 84 85 91 103 106 126 128 130 133 135 143 148 166',
  34: '7 18 25 28 29 34 35 36 43 45 46 47 49 50 51 53 55 58 61 66 67 68 69 70 76 83 84 85 86 87 89 91 103 106 114 115 116 123 125 126 128 130 133 135 141 143 148 149 150 152 156 158 163 166 176 186 191 208 214 221',
  35: '1 2 3 7 11 16 18 19 22 23 25 32 33 34 37 41 42 43 47 49 50 54 55 58 59 66 67 68 69 70 73 74 75 79 80 81 82 85 92 98 103 109 114 116 117 120 122 125 126 127 128 129 130 132 135 139 141 143 166 168 171 178 181 191 192 197 201 203 204 205 220 227',
  36: '1 2 3 7 11 16 18 19 22 23 25 32 33 34 37 41 42 43 47 49 50 54 55 58 59 66 67 68 69 70 73 74 75 79 80 81 82 85 92 98 103 109 114 116 117 120 122 125 126 127 128 129 130 132 135 139 141 143 152 158 163 166 168 171 178 181 191 192 197 201 203 204 205 217 220 227',
  37: '1 2 4 7 17 24 25 29 30 32 38 47 49 55 59 62 66 70 85 92 94 103 107 118 119 122 125 130 132 140 141 157 165 171 172 177 193 195 202 203 204',
  38: '1 2 3 4 7 17 24 25 29 30 32 38 41 42 47 49 54 55 59 62 66 70 85 92 94 103 107 114 118 119 122 125 129 130 132 140 141 152 157 163 165 168 171 172 177 193 195 202 203 204 215',
  39: '1 2 3 7 11 18 19 20 22 25 32 33 34 37 41 43 47 49 50 51 54 55 58 59 66 67 68 69 70 73 74 75 79 80 81 82 85 87 89 94 98 103 114 116 117 119 120 122 124 125 126 127 128 129 130 132 135 139 140 141 143 147 166 168 171 178 180 181 191 192 201 202 203 204 205 227 228',
  40: '1 2 3 7 11 18 19 20 22 25 32 33 34 37 41 43 47 49 50 51 54 55 58 59 66 67 68 69 70 73 74 75 79 80 81 82 85 87 89 94 98 103 114 116 117 119 120 122 124 125 126 127 128 129 130 132 135 139 140 141 143 147 152 158 163 166 168 171 178 180 181 191 192 201 202 203 204 205 218 227 228',
  41: '4 7 14 18 25 32 45 47 49 50 59 60 65 70 85 87 95 97 103 108 111 114 118 140 148 164 191',
  42: '4 7 14 18 25 32 45 47 49 50 59 60 65 70 85 87 95 97 103 108 111 114 118 140 148 152 163 164 191',
  43: '2 7 13 20 25 33 45 47 49 56 70 71 81 85 88 103 111 119 130 137 148 159 168 171 175 194',
  44: '2 7 13 20 25 33 45 47 49 56 70 71 81 85 88 103 111 119 130 131 137 148 159 168 171 175 194 206',
  45: '2 7 13 20 25 33 43 45 47 49 56 66 70 71 79 81 85 88 103 111 119 130 131 137 148 152 159 163 168 171 175 190 193 194 206 214',
  46: '7 25 55 58 74 75 85 103 105 148 168 175',
  47: '7 25 55 58 74 75 85 103 105 148 163 168 175',
  48: '1 4 7 13 15 16 17 18 21 25 32 42 45 47 49 59 70 85 91 95 98 103 111 119 120 132 148 162 168 171 175 182 185 205 219 228',
  49: '1 4 7 13 14 15 16 17 18 21 25 32 40 42 45 47 49 59 60 65 70 85 91 95 98 103 111 119 120 132 148 152 162 163 168 171 175 182 185 204 205 214 219 228',
  50: '1 2 4 5 7 18 25 28 35 36 47 49 51 55 61 62 66 70 76 84 85 86 88 103 116 130 133 134 148 149 150 171 176 179 191 204 205 215 221 224',
  51: '1 2 4 5 7 18 25 28 35 36 47 49 51 55 61 62 66 70 76 84 85 86 88 103 116 130 133 134 148 149 150 152 163 171 176 179 191 204 205 214 215 221 224',
  52: '1 2 3 4 7 18 20 22 25 27 30 31 32 34 47 49 50 55 57 60 61 62 66 70 71 82 85 87 94 101 102 103 114 117 126 127 128 130 140 166 171 177 181 199 202 203 204 205 221',
  53: '1 2 3 4 7 18 20 22 25 27 30 31 32 34 47 49 50 55 57 60 61 62 66 70 71 82 85 87 94 101 102 103 114 117 126 127 128 130 140 152 163 166 171 172 177 181 199 202 203 204 205 219 221',
  54: '1 7 11 12 16 17 18 20 22 25 32 34 35 39 43 47 50 54 55 58 59 61 66 69 70 75 77 80 85 87 98 103 110 120 122 123 128 129 130 135 140 142 143 171 174 181 184 192 196 203 204 205 208 209 228',
  55: '1 7 11 12 16 17 18 20 22 25 32 34 35 39 43 47 50 54 55 58 59 61 66 69 70 75 77 80 81 85 87 98 101 103 110 120 122 123 128 129 130 135 140 142 143 152 158 163 171 174 181 184 192 196 203 204 205 208 209 217 228',
  56: '1 6 7 12 14 18 25 28 32 36 39 43 47 49 50 55 58 60 61 64 66 67 68 69 70 71 73 80 83 84 85 86 87 102 103 122 126 130 134 149 150 156 157 158 167 171 177 191 192 199 204 205 221 224',
  57: '1 6 7 12 14 18 25 28 32 36 39 43 47 49 50 55 58 60 61 64 66 67 68 69 70 71 73 80 83 84 85 86 87 102 103 116 122 126 130 134 149 150 152 156 157 158 163 166 167 171 177 179 184 191 192 199 204 205 221 224',
  58: '1 2 4 6 7 8 9 18 24 25 30 32 38 47 49 55 63 66 70 85 103 107 108 118 125 127 130 134 141 147 156 157 165 167 171 172 204 207 224',
  59: '1 2 4 6 7 8 9 18 24 25 27 28 30 32 38 47 49 55 63 66 70 85 99 103 107 108 115 117 118 125 127 130 134 141 147 152 156 157 163 165 167 168 171 172 189 204 207 215 224',
  60: '1 5 7 11 12 18 22 25 28 32 34 35 47 50 55 66 70 77 85 103 110 120 122 123 128 130 133 135 142 143 171 174 192 193 204 205 208 209',
  61: '1 5 7 11 12 18 22 25 28 32 34 35 39 43 47 50 55 58 66 69 70 77 80 85 103 110 120 122 123 128 130 133 135 142 143 149 171 174 192 193 203 204 205 208 209',
  62: '1 5 6 7 11 12 18 22 25 28 32 34 35 36 39 43 47 50 55 58 64 66 69 70 73 77 80 83 85 86 87 103 110 120 122 123 128 130 132 133 134 135 142 143 149 152 158 163 167 171 174 181 184 186 192 193 203 204 205 208 209 213 221 229',
  63: '7 18 25 32 43 47 49 50 54 59 62 66 67 68 69 70 73 74 75 79 80 81 82 85 87 98 103 109 114 119 120 122 129 138 161',
  64: '7 18 25 32 43 47 49 50 54 59 62 66 67 68 69 70 73 74 75 79 80 81 82 85 87 98 103 109 114 119 120 122 129 138 161 217',
  65: '7 18 25 32 41 43 47 49 50 54 59 62 66 67 68 69 70 73 74 75 79 80 81 82 85 87 92 98 103 109 114 119 120 122 129 138 140 152 158 161 163 217',
  66: '6 7 12 18 25 28 36 39 43 47 49 50 55 58 64 66 67 68 69 70 75 80 83 85 86 103 121 122 125 130 134 141 149 158 167',
  67: '6 7 12 18 25 28 36 39 43 47 49 50 55 58 64 66 67 68 69 70 75 80 83 84 85 86 103 121 122 125 130 134 141 149 158 167',
  68: '6 7 12 18 25 28 36 39 43 47 49 50 55 58 64 66 67 68 69 70 75 76 80 83 84 85 86 103 121 122 125 130 134 141 149 150 152 158 163 167 186 221',
  69: '7 13 18 20 21 25 33 45 47 49 56 70 71 74 81 83 85 88 95 103 111 119 122 137 148 159 168 171 175 181 185 193 194 214',
  70: '7 13 18 20 21 25 32 33 45 47 49 56 66 70 71 74 81 83 85 88 95 103 111 119 122 137 148 159 168 171 175 181 182 185 193 194 214',
  71: '6 7 13 18 20 21 25 32 33 45 47 49 56 66 70 71 74 81 83 85 88 95 103 111 119 122 137 148 152 159 163 168 171 175 181 182 185 193 194 214',
  72: '7 11 13 17 18 21 22 25 29 32 34 35 45 47 50 70 79 83 85 88 91 102 103 110 111 123 135 142 143 148 171 174 175 181 196 208 209 214 221',
  73: '6 7 11 13 17 18 21 22 25 29 32 34 35 45 47 50 70 79 83 85 88 91 102 103 110 111 123 135 142 143 148 152 163 171 174 175 181 193 196 208 209 214 219 221',
  74: '1 5 6 7 25 28 35 36 43 47 49 51 55 58 66 67 68 70 76 80 84 85 86 103 104 116 125 133 141 149 150 171 179 180 186 192 204 224',
  75: '1 5 6 7 25 28 35 36 43 47 49 51 55 58 66 67 68 70 76 80 84 85 86 89 99 103 104 116 121 125 133 141 149 150 158 171 179 180 186 192 204 224 225',
  76: '1 5 6 7 25 28 35 36 43 47 49 51 55 58 66 67 68 70 76 80 84 85 86 89 99 103 104 116 121 125 133 141 149 150 152 158 163 171 172 179 180 186 192 204 224 225',
  77: '2 4 7 12 24 25 32 47 49 66 70 85 103 107 118 125 127 141 147 157 165 168 186 190',
  78: '2 4 7 12 24 25 32 47 49 53 66 70 83 85 88 103 106 107 118 125 127 132 141 147 152 157 163 165 168 186 190 221',
  79: '1 7 11 16 22 25 28 32 34 35 41 46 47 49 50 52 54 55 59 62 66 70 75 77 81 82 85 92 98 103 109 110 114 120 123 125 128 129 130 135 138 141 142 143 149 161 171 193 203 208 218 224',
  80: '1 7 11 16 22 25 28 32 34 35 41 43 46 47 49 50 52 54 55 58 59 62 66 69 70 73 75 77 80 81 82 85 89 92 98 103 104 109 110 114 120 123 125 128 129 130 135 138 140 141 142 143 149 152 158 161 163 171 188 192 193 203 208 209 217 218 224 228',
  81: '1 7 17 23 25 32 47 48 49 50 51 70 72 74 75 82 85 93 96 99 103 104 121 126 130 136 147 166 170 171 173 178 180 211 223',
  82: '1 7 17 23 25 32 47 48 49 50 51 70 72 74 75 82 85 93 96 99 103 104 121 126 130 136 147 163 166 170 171 173 178 180 211 223',
  83: '4 7 14 18 25 32 47 49 57 60 65 66 70 83 85 88 97 103 118 130 132 164 167 190 191 221',
  84: '1 4 5 7 12 14 18 25 27 32 47 49 50 66 70 85 88 103 113 130 132 164 171 181 185 191 204 205 216 221',
  85: '1 4 5 6 7 12 14 18 20 21 25 27 32 47 49 50 66 70 84 85 87 88 97 103 106 113 130 132 152 163 164 171 181 185 191 204 205 216 221',
  86: '1 2 7 11 18 22 25 34 43 46 47 50 52 53 66 70 77 85 103 106 122 123 124 130 135 142 143 171 174 187 191 193 196 204 208 209 212 224',
  87: '1 2 7 11 18 22 25 34 43 46 47 50 52 53 66 70 77 85 103 106 110 122 123 124 127 130 135 142 143 152 163 171 174 181 187 191 193 196 204 205 208 209 212 224 227',
  88: '1 5 6 7 13 17 18 25 29 35 36 43 45 47 49 50 51 55 59 66 67 68 69 70 73 80 83 85 86 87 92 102 103 111 114 125 126 130 141 148 166 171 174 175 202 214 224',
  89: '1 5 6 7 13 17 18 25 29 32 35 36 43 45 47 49 50 51 55 58 59 66 67 68 69 70 73 80 83 85 86 87 91 92 94 102 103 111 114 125 126 130 141 148 152 158 163 166 171 174 175 177 181 185 192 199 202 214 224',
  90: '1 7 11 22 25 32 34 35 46 47 50 52 70 76 77 85 90 91 103 104 110 123 124 130 135 142 143 171 187 208',
  91: '1 6 7 11 22 25 32 34 35 46 47 50 52 53 66 70 75 76 77 83 85 90 91 103 104 106 110 123 124 130 135 142 143 152 163 171 187 193 208',
  92: '6 7 13 17 18 25 29 34 42 45 47 49 50 62 67 68 69 70 79 83 85 87 92 94 98 102 103 107 109 111 114 119 120 126 140 148 161 166 171 174 175 177 198 202 203 214 219 224',
  93: '6 7 13 17 18 25 29 34 42 43 45 47 49 50 61 62 67 68 69 70 79 80 83 85 87 91 92 94 98 102 103 107 109 111 114 119 120 122 126 140 148 151 158 161 166 171 174 175 177 198 202 203 214 219 224',
  94: '6 7 13 17 18 25 29 34 42 43 45 47 49 50 58 61 62 66 67 68 69 70 73 79 80 82 83 85 87 91 92 94 98 102 103 107 109 111 114 119 120 122 126 140 148 151 152 158 161 163 166 171 174 175 177 181 192 198 202 203 214 219 224 228',
  95: '6 7 25 28 36 47 49 51 55 66 70 76 84 85 86 87 89 93 99 100 103 106 115 116 121 133 149 150 176 180 186 222',
  96: '1 7 12 16 18 20 25 32 37 39 41 42 43 47 49 50 54 58 59 62 66 67 68 69 70 73 74 75 79 80 81 82 85 87 92 98 103 109 114 120 122 129 130 138 140 158 161 171 174 175 181 192 203 204 205 217 218 224 228',
  97: '1 6 7 12 16 17 18 20 25 29 32 37 39 41 42 43 47 49 50 54 58 59 62 66 67 68 69 70 73 74 75 79 80 81 82 85 87 89 92 98 103 109 114 120 122 129 130 132 138 140 152 158 161 163 171 174 175 181 192 203 204 205 217 218 224 228',
  98: '4 7 18 25 34 35 36 43 47 50 55 57 58 66 70 85 86 88 103 104 105 110 123 128 135 143 188 208',
  99: '4 7 18 25 34 35 36 43 47 50 55 57 58 66 70 84 85 86 88 103 104 105 110 123 128 135 142 143 152 163 186 188 208',
  100: '1 4 7 18 23 25 32 47 48 50 62 70 72 75 82 85 87 96 103 126 130 136 147 166 171 173 180 204 211 223',
  101: '1 4 6 7 18 23 25 32 47 48 50 62 70 72 75 82 85 87 96 103 126 130 136 147 152 163 166 171 173 180 204 210 211 223 224',
  102: '7 16 18 25 41 47 49 54 56 59 70 71 74 75 81 85 88 92 98 103 109 111 119 120 130 137 148 159 168 171 191 194 203 224 228',
  103: '1 7 12 16 18 25 28 33 41 47 49 54 56 59 66 70 71 74 75 81 84 85 88 92 98 103 109 111 119 120 129 130 137 138 148 149 152 159 161 163 168 171 178 191 194 203 204 217 218 224 228',
  104: '7 12 18 25 28 32 34 36 43 47 49 51 55 57 58 66 67 68 70 84 85 86 88 99 103 104 116 125 133 135 141 143 149 191',
  105: '7 12 18 25 28 32 34 36 43 47 49 51 55 57 58 66 67 68 70 84 85 86 88 99 103 104 116 125 133 135 141 143 149 150 152 156 158 163 191 221',
  106: '1 5 6 7 12 18 25 28 32 36 39 43 47 49 50 58 64 66 70 80 83 84 85 86 87 88 103 112 130 132 134 149 150 152 158 167 171 181 184 185 191 204 205 213 221 229',
  107: '1 4 5 6 7 12 18 20 25 28 32 36 39 43 47 49 50 58 64 66 67 68 69 70 73 80 83 85 86 87 88 103 112 122 130 132 134 149 150 152 158 167 171 181 184 191 192 204 205 213 221 229',
  108: '7 18 25 28 34 36 43 47 49 50 51 55 58 59 66 67 68 69 70 84 85 86 88 89 103 114 123 125 126 128 130 135 141 142 143 149 152 163 166 168 208 209',
  109: '1 6 7 13 16 18 25 45 47 49 50 66 70 85 87 91 94 102 103 107 114 125 126 141 148 166 171 174 175 177 180 202 214 224',
  110: '1 6 7 13 16 18 25 45 47 49 50 66 70 85 87 91 94 102 103 107 114 118 125 126 141 148 152 163 166 171 174 175 177 180 202 214 224',
  111: '1 5 6 7 8 9 10 18 25 28 34 35 36 47 49 50 51 53 55 66 70 76 83 84 85 86 88 89 103 106 108 115 116 121 125 126 133 134 135 141 143 149 150 166 171 172 179 186 191 204 205 210 215 224',
  112: '1 5 6 7 8 9 10 18 25 28 34 35 36 43 46 47 49 50 51 53 55 58 61 66 67 68 69 70 76 83 84 85 86 88 89 103 104 106 108 115 116 121 123 125 126 130 133 134 135 141 142 143 149 150 152 156 158 163 166 171 172 179 186 189 191 192 204 205 210 215 220 222 224',
  113: '1 2 7 11 18 19 20 22 25 28 32 34 36 41 43 47 49 50 51 52 58 59 66 67 68 69 70 73 75 79 80 81 82 84 85 86 98 103 114 116 117 120 125 126 129 130 135 136 141 143 147 149 152 158 163 166 168 171 178 204 205',
  114: '7 18 25 47 49 56 66 70 71 74 81 85 88 103 111 119 128 137 148 152 159 163 168',
  115: '7 12 18 25 28 34 36 43 46 47 49 50 51 55 58 61 66 67 68 69 70 73 85 86 103 108 114 123 125 126 130 134 135 141 142 143 149 152 156 158 163 166 168 191 208',
  116: '4 7 11 22 25 32 34 47 50 70 77 85 93 100 103 110 115 123 135 142 143 156 171 193 196 200 208 209',
  117: '4 6 7 11 22 25 32 34 47 50 52 70 77 85 93 100 103 110 115 123 135 142 143 152 156 163 171 193 196 200 208 209',
  118: '4 7 25 32 34 35 47 50 53 66 70 77 83 85 88 103 106 123 135 142 143 188 208 209 221',
  119: '4 7 25 32 34 35 47 50 53 66 70 77 83 85 88 103 106 123 135 142 143 152 163 188 208 209 221',
  120: '7 25 32 34 47 50 70 74 75 77 79 82 85 93 101 103 120 123 126 135 142 143 166 180 188 208',
  121: '4 7 25 32 34 46 47 50 54 70 74 75 77 79 81 82 85 93 98 101 103 109 120 123 126 135 142 143 152 161 163 166 180 188 208',
  122: '2 7 18 25 33 34 41 43 47 49 50 54 58 59 62 66 67 68 69 70 73 74 75 79 80 81 82 85 87 98 103 104 109 114 119 120 122 126 129 130 132 138 139 140 152 158 161 163 166 168 191 217',
  123: '1 4 6 7 14 15 18 20 21 25 27 32 40 47 49 50 57 58 60 65 70 75 85 88 103 105 113 130 132 134 152 162 163 167 171 182 184 185 197 219',
  124: '2 3 7 18 25 34 37 41 43 46 47 50 54 58 59 66 69 70 73 74 75 80 81 85 87 98 103 109 114 117 119 120 122 129 130 135 138 140 143 152 158 161 163 187 191 217',
  125: '1 7 12 18 20 23 25 32 39 43 47 48 50 58 64 66 67 68 69 70 72 75 80 82 85 87 96 103 120 126 130 136 147 152 158 163 166 171 173 181 191 192 204 210 211 223',
  126: '1 6 7 12 13 17 18 24 25 38 39 43 47 49 58 66 67 68 70 80 83 85 87 103 107 118 120 125 130 141 152 157 158 163 165 171 172 181 189 191 192 195 204 207 215 224',
  127: '7 18 25 28 36 43 47 49 50 55 57 58 64 66 70 85 86 88 103 104 105 116 130 134 149 150 152 158 163 167 186 221',
  128: '1 6 7 18 20 25 28 34 36 47 49 50 51 53 55 59 66 70 84 85 86 99 103 114 123 125 126 130 134 135 141 143 147 149 150 152 156 163 166 167 168 171 186 199 204 205 221 224',
  129: '',
  130: '1 6 7 10 11 22 25 28 34 44 46 47 49 50 51 66 70 77 82 85 87 94 99 100 103 108 115 123 125 126 130 135 141 142 143 149 150 152 156 160 163 166 171 172 177 188 199 200 204 205 207 208 209 226',
  131: '1 2 7 11 17 19 22 25 28 34 46 47 50 52 53 59 66 70 74 77 85 89 99 100 103 106 110 115 117 120 123 126 130 135 142 143 149 152 156 163 166 171 174 187 193 204 208 209 224 226 227 228',
  132: '',
  133: '1 2 3 5 7 20 25 32 41 47 49 50 55 66 70 85 103 114 117 129 130 132 171 172 193 204 224 227',
  134: '1 2 3 5 7 11 20 22 25 32 34 41 47 49 50 55 66 70 77 85 103 110 114 117 123 129 130 132 135 142 143 152 163 171 172 174 188 193 196 204 208 209 224 227',
  135: '1 2 3 4 5 7 9 20 25 32 41 47 48 49 50 55 57 66 70 72 75 82 85 96 103 114 117 126 129 130 132 136 147 152 163 166 171 172 173 193 204 211 223 224 227',
  136: '1 2 3 5 6 7 8 20 24 25 32 38 41 47 49 50 55 66 70 85 103 107 114 117 118 125 129 130 132 141 152 157 163 165 171 172 193 195 204 205 207 215 224 227',
  137: '1 4 7 16 18 23 25 32 34 47 49 50 54 59 62 70 82 85 96 103 109 114 120 126 135 143 152 161 163 166 168 171 173 178 204 211',
  138: '7 18 25 34 35 36 47 50 51 66 70 76 77 85 86 90 91 103 104 116 123 133 135 142 143 180 188 208 209',
  139: '7 18 25 34 35 36 47 50 51 66 70 76 77 85 86 90 91 103 104 108 110 116 123 133 135 142 143 150 152 163 180 188 208 209',
  140: '7 18 25 34 35 36 47 50 51 55 66 70 76 77 85 86 95 103 104 110 111 116 123 133 135 142 143 150 188 208',
  141: '7 12 18 25 34 35 36 47 50 51 55 58 66 70 76 77 85 86 88 95 103 104 105 110 111 116 123 133 135 142 143 150 152 163 188 208',
  142: '4 6 7 8 9 10 18 25 28 32 36 47 49 50 51 63 70 76 78 85 86 87 97 99 100 103 108 115 116 118 125 133 141 149 150 152 160 163',
  143: '1 2 5 7 20 22 25 28 34 36 43 47 49 50 51 55 58 59 66 67 68 69 70 71 80 84 85 86 89 99 102 103 108 114 117 121 122 123 125 126 128 130 135 141 143 147 149 152 156 158 163 166 168 171 179 186 189 191 192 204 210 224 225',
  144: '1 4 7 11 25 27 32 34 40 46 47 49 50 51 52 60 65 70 74 75 85 97 103 113 124 130 135 143 152 160 163 164 171 172 174 187 193 197 204 212 216',
  145: '1 4 7 14 25 27 32 40 47 48 49 50 51 60 70 72 75 82 85 96 97 103 113 118 126 130 132 136 147 152 160 163 164 166 171 173 193 197 210 223',
  146: '1 4 7 14 24 25 27 32 38 40 47 49 50 51 60 65 70 85 97 103 107 113 118 125 130 141 152 157 160 163 164 165 168 171 172 193 195 197 204 207 215',
  147: '1 4 7 11 22 24 25 32 34 44 47 49 50 66 70 75 77 82 85 99 100 103 115 123 125 126 130 135 141 142 143 152 156 163 166 169 171 174 200 222 226',
  148: '1 4 7 11 22 24 25 32 34 44 47 49 50 66 70 75 77 82 85 99 100 103 115 123 125 126 130 135 141 142 143 152 156 163 166 169 171 174 193 200 222 226',
  149: '1 4 6 7 11 12 22 24 25 27 28 32 34 36 40 43 44 47 49 50 51 52 58 65 66 67 68 69 70 75 77 78 80 82 84 85 86 89 97 99 100 103 113 115 118 122 123 124 125 126 130 135 141 142 143 149 150 152 156 158 160 163 166 169 171 172 174 192 193 200 222 226',
  150: '1 4 6 7 12 16 17 20 22 25 28 29 32 34 36 39 41 42 43 46 47 49 50 51 54 58 59 62 64 66 67 68 69 70 72 73 74 75 80 81 82 83 84 85 86 87 92 94 98 101 103 107 109 112 114 119 120 125 126 128 129 130 133 134 135 138 140 141 143 149 150 152 158 160 161 163 166 168 171 177 178 181 192 193 199 203 204 217 218 224 228',
  151: '1 2 3 4 5 6 7 8 9 10 11 12 13 14 15 16 17 18 19 20 21 22 23 24 25 26 27 28 29 30 31 32 33 34 35 36 37 38 39 40 41 42 43 44 45 46 47 48 49 50 51 52 53 54 55 56 57 58 59 60 61 62 63 64 65 66 67 68 69 70 71 72 73 74 75 76 77 78 79 80 81 82 83 84 85 86 87 88 89 90 91 92 93 94 95 96 97 98 99 100 101 102 103 104 105 106 107 108 109 110 111 112 113 114 115 116 117 118 119 120 121 122 123 124 125 126 127 128 129 130 131 132 133 134 135 136 137 138 139 140 141 142 143 144 145 146 147 148 149 150 151 152 153 154 155 156 157 158 159 160 161 162 163 164 165 166 167 168 169 170 171 172 173 174 175 176 177 178 179 180 181 182 183 184 185 186 187 188 189 190 191 192 193 194 195 196 197 198 199 200 201 202 203 204 205 206 207 208 209 210 211 212 213 214 215 216 217 218 219 220 221 222 223 224 225 226 227 228 229',
  // Johto
  152: '1 2 3 5 7 20 25 33 47 49 56 66 70 71 74 75 81 85 88 103 111 119 122 130 137 146 159 168 171 190 194 204 224',
  153: '1 2 3 5 7 20 25 33 47 49 56 66 70 71 74 75 81 84 85 88 103 111 119 122 130 137 146 159 168 171 181 190 194 204 224',
  154: '1 2 3 5 7 20 25 28 33 44 47 49 56 59 66 70 71 74 75 81 84 85 88 89 103 111 119 122 130 137 146 149 152 155 156 159 163 168 171 181 190 193 194 204 205 206 224',
  155: '1 7 8 24 25 27 32 38 47 49 55 59 66 70 85 99 103 107 118 125 127 134 141 144 147 157 165 171 172 195 204 207 224',
  156: '1 7 8 24 25 27 32 38 47 49 55 58 59 66 70 85 99 103 107 118 125 127 134 141 144 147 157 165 171 172 195 204 205 207 224',
  157: '1 7 8 12 24 25 27 28 32 36 38 43 47 49 55 58 59 61 66 67 68 70 84 85 86 99 103 107 114 118 125 127 130 134 141 144 147 149 152 153 157 158 163 165 168 171 172 180 192 195 204 205 207 215 221 224',
  158: '1 3 5 6 7 10 11 12 18 20 22 25 27 31 34 36 43 47 50 55 58 61 69 70 77 78 85 86 88 100 103 108 110 123 135 142 143 145 171 177 191 192 196 204 205 208 209 222 224',
  159: '1 3 5 6 7 10 11 12 18 20 22 25 27 31 34 36 43 47 50 55 58 61 63 69 70 77 78 85 86 88 100 103 108 110 123 135 142 143 145 171 172 177 191 192 196 204 205 208 209 222 224',
  160: '1 3 4 5 6 7 10 11 12 18 20 22 25 27 28 30 31 34 36 43 44 46 47 50 55 58 61 63 66 69 70 77 78 84 85 86 88 100 103 108 110 123 130 135 142 143 145 149 152 154 156 158 163 171 172 177 191 192 196 199 200 204 205 208 209 222 224',
  161: '1 2 7 11 18 20 22 23 25 32 43 47 49 50 55 58 60 61 66 67 68 69 70 71 81 85 103 109 114 117 123 125 126 127 128 130 132 134 135 143 166 168 171 181 183 191 192 204 205',
  162: '1 2 4 7 11 18 20 22 23 25 32 43 47 49 50 55 58 59 60 61 66 67 68 69 70 71 81 85 103 109 114 117 123 125 126 127 128 130 132 134 135 143 152 158 163 166 168 171 181 183 191 192 204 205',
  163: '1 4 7 14 16 17 18 25 27 32 40 41 42 47 49 50 59 65 70 74 85 92 97 98 103 113 114 117 118 120 128 129 140 160 164 171 174 177 191 197 203 216',
  164: '1 4 6 7 14 16 17 18 25 27 32 40 41 42 47 49 50 59 65 66 70 74 85 92 97 98 103 113 114 117 118 120 128 129 140 152 160 163 164 171 174 177 191 197 203 204 216 217 224 228',
  165: '7 18 25 27 43 47 49 55 58 60 70 73 74 75 85 88 103 111 162 168 192',
  166: '7 18 25 27 43 47 49 55 58 60 70 73 74 75 85 88 103 111 152 158 162 163 168 192',
  167: '4 6 7 13 15 18 20 21 25 29 42 45 47 49 55 62 70 83 85 91 95 103 105 111 120 132 148 162 168 171 175 177 181 182 185 211 214 219',
  168: '4 6 7 13 15 18 20 21 25 29 42 45 47 49 53 55 62 70 83 85 88 91 95 103 105 111 120 132 148 152 162 163 168 171 175 177 181 182 185 211 214 219 221',
  169: '4 7 14 18 25 29 32 45 47 49 50 59 60 65 70 85 87 94 95 97 103 105 108 111 114 118 140 148 152 160 163 164 191',
  170: '1 4 7 11 16 17 22 23 25 34 47 48 50 70 72 77 79 82 85 96 103 110 123 126 128 135 136 142 143 147 166 171 173 188 196 204 208 209 211 224',
  171: '1 4 7 11 16 17 22 23 25 34 47 48 50 70 72 77 79 82 85 96 103 110 123 126 128 135 136 142 143 147 152 163 166 171 173 188 196 204 208 209 211 224',
  172: '1 2 7 19 20 25 32 43 47 48 50 66 68 70 72 74 75 81 82 85 103 122 123 126 127 130 134 136 140 147 166 171 173 211',
  173: '2 3 7 11 16 19 22 25 32 33 34 37 41 43 47 49 50 54 55 59 66 70 74 75 79 80 81 82 85 103 109 114 117 120 122 125 127 128 129 130 139 141 168 171 178 191 205 227',
  174: '1 2 3 7 19 20 25 32 34 37 43 47 49 50 55 66 70 74 75 79 81 82 85 103 114 117 120 122 125 127 130 139 141 147 168 171 178 202 203 204 205 227',
  175: '2 7 25 32 37 41 43 47 49 50 54 59 66 70 74 75 79 80 81 82 85 103 109 114 117 120 122 125 127 130 132 140 141 168 191 217',
  176: '2 7 25 32 33 37 41 43 47 49 50 53 54 58 59 66 70 73 74 75 79 80 81 82 85 92 97 103 109 114 117 118 120 122 125 127 130 132 140 141 152 163 168 191 217',
  177: '7 18 25 32 41 47 49 50 54 59 60 65 70 74 75 79 81 82 85 92 98 103 109 111 114 118 120 129 132 161 168 217',
  178: '7 18 25 32 41 47 49 50 54 59 60 62 65 70 74 75 79 81 82 85 92 97 98 103 109 111 114 118 120 129 132 152 161 163 168 217',
  179: '1 4 7 17 20 23 25 47 48 49 50 55 66 70 72 74 75 79 82 85 96 101 103 126 130 136 147 166 171 173 204 205 211',
  180: '1 4 7 12 17 20 23 25 32 43 47 48 49 50 55 58 66 67 68 69 70 72 74 75 79 82 85 96 101 103 126 130 136 147 166 171 172 173 192 204 205 211',
  181: '1 4 7 12 17 20 23 25 28 32 43 44 47 48 49 50 55 58 66 67 68 69 70 72 74 75 79 82 84 85 96 101 103 115 126 130 136 147 152 156 158 163 166 171 172 173 192 204 205 210 211 220 222 226',
  182: '2 7 13 20 25 33 43 45 47 49 56 70 71 73 79 81 85 88 103 111 119 122 127 130 131 132 137 148 152 159 163 168 171 175 190 191 193 194 205 206 212',
  183: '1 2 3 5 7 11 19 20 22 25 28 32 34 35 37 43 47 50 52 55 58 66 69 70 75 77 80 81 85 103 110 117 122 123 124 127 128 130 135 139 142 143 171 181 192 201 204 208 209 227',
  184: '1 2 3 5 7 11 19 20 22 25 28 32 34 35 37 43 47 50 52 55 58 66 69 70 75 77 80 81 85 103 110 117 122 123 124 127 128 130 135 139 142 143 152 158 163 171 181 192 201 204 208 209 227',
  185: '1 3 5 7 12 18 20 25 28 35 36 39 43 47 49 51 55 58 62 66 67 68 69 70 73 76 81 84 85 86 87 89 90 101 103 104 116 129 130 133 149 150 152 163 171 176 179 186 192 203 204 205 220 224',
  186: '1 5 7 11 12 18 22 25 28 32 34 35 39 43 47 50 55 58 66 69 70 77 80 85 103 110 117 120 122 123 128 130 133 135 142 143 149 152 158 163 171 174 192 193 203 204 205 208 209',
  187: '1 2 7 14 18 20 25 27 33 43 47 49 50 56 60 70 71 74 75 79 81 85 88 103 111 113 119 122 130 131 132 137 159 168 171 185 204',
  188: '1 2 7 14 18 20 25 27 33 43 47 49 50 56 60 70 71 74 75 79 81 85 88 103 111 113 119 122 130 131 132 137 159 168 171 185 204 205',
  189: '1 2 7 14 18 20 25 27 33 43 47 49 50 56 60 70 71 74 75 79 81 85 88 103 111 113 119 122 130 131 132 137 152 159 163 168 171 185 204 205',
  190: '1 4 5 7 11 12 14 18 20 22 25 27 32 35 39 43 47 49 50 55 58 60 61 62 67 68 69 70 71 80 81 82 85 87 102 103 114 126 130 132 140 166 168 171 177 179 181 192 204 205 221 229',
  191: '1 7 20 25 33 47 49 50 56 70 71 75 81 85 103 111 119 122 130 133 137 159 168 171 193 204 205 224',
  192: '1 7 20 25 33 47 49 50 56 70 71 75 79 81 85 88 103 111 119 122 130 133 137 148 152 159 163 168 171 193 194 204 205 206 224',
  193: '1 7 15 18 21 25 27 32 40 47 49 60 65 70 85 88 95 103 111 113 114 120 134 162 168 171 182 185 191 203 204 219 228',
  194: '1 5 7 11 13 20 22 25 28 34 35 36 46 47 50 51 52 55 66 70 77 84 85 86 90 103 110 116 122 123 128 130 133 135 142 143 148 149 150 171 174 175 204 208 209 214 224',
  195: '1 5 7 11 13 18 20 22 25 28 34 35 36 43 46 47 50 51 52 55 58 66 69 70 73 77 84 85 86 89 90 91 96 103 110 116 122 123 128 130 133 135 142 143 148 149 150 152 158 163 171 174 175 186 192 204 208 209 214 224',
  196: '1 2 3 5 7 16 17 20 25 32 33 37 41 47 49 50 54 55 59 63 66 70 74 75 79 81 82 85 92 98 101 103 109 114 117 120 129 130 132 138 152 161 163 171 172 178 193 203 204 217 218 224 227 228',
  197: '1 2 3 5 6 7 17 18 20 25 30 32 41 47 49 50 55 62 66 70 74 75 82 85 87 94 98 103 108 114 117 120 129 130 132 152 163 171 172 175 177 193 199 203 204 221 224 227',
  198: '1 5 6 7 14 17 18 25 27 29 30 34 40 42 47 49 50 60 62 65 70 82 85 87 94 97 103 113 114 118 120 129 140 152 160 163 164 171 174 177 191 197 199 204 216 228',
  199: '1 7 11 16 22 25 28 32 34 35 36 41 43 46 47 49 50 52 54 55 58 59 62 66 67 68 69 70 73 74 75 77 80 81 82 85 86 92 98 101 103 104 109 110 114 120 123 125 128 129 130 135 138 140 141 142 143 149 152 158 161 163 171 188 192 193 203 208 209 217 218 224 228',
  200: '2 3 6 7 16 17 18 23 25 29 32 33 34 37 41 42 47 49 50 52 54 62 70 79 81 82 85 87 92 94 98 101 103 107 109 114 117 119 120 126 129 130 140 151 152 161 163 166 171 177 195 198 202 203 217 224 228',
  201: '',
  202: '2 122 128',
  203: '1 4 7 12 16 17 18 20 23 25 28 32 41 47 49 50 54 59 62 63 66 70 74 75 79 81 82 84 85 92 98 103 108 109 114 117 119 120 126 128 129 130 132 138 140 149 152 161 163 166 171 178 186 191 203 204 205 217 218 228',
  204: '1 7 15 21 25 28 32 36 45 47 49 50 51 55 66 70 71 74 75 76 83 85 86 90 91 103 104 106 111 116 124 130 134 162 168 171 176 178 180 182 185 202 204 224',
  205: '1 7 15 21 25 28 32 36 45 47 48 49 50 51 53 55 66 70 71 74 75 76 82 83 85 86 89 90 91 93 99 103 104 106 111 116 121 124 130 133 134 149 150 152 162 163 168 170 171 176 178 180 182 185 202 204 223 224 225',
  206: '1 4 5 6 7 18 21 22 25 26 28 29 35 36 41 47 49 50 51 53 55 59 65 66 70 83 84 85 86 103 106 114 116 117 124 125 126 128 129 130 132 133 135 141 143 147 149 150 152 163 166 168 171 175 177 180 185 191 200 202 203 204 205 219 222 224',
  207: '1 4 5 6 7 8 9 10 14 15 18 25 26 27 28 31 32 35 36 43 45 47 49 50 51 57 58 60 63 70 83 85 86 87 88 90 91 94 102 103 105 108 113 116 132 133 148 149 150 171 175 176 181 185 186 197 200 204 219 221 222',
  208: '6 7 8 9 10 25 28 36 47 49 51 55 63 66 70 76 84 85 86 87 89 93 94 99 100 103 104 106 108 115 116 121 133 149 150 152 163 176 180 186 222',
  209: '1 2 3 5 6 7 8 9 10 11 12 18 20 25 28 30 43 47 49 50 55 58 63 64 66 67 68 69 70 79 80 82 84 85 87 103 108 114 117 122 125 126 127 130 134 141 147 148 149 157 166 167 168 171 172 177 183 191 192 199 204 205 207 224',
  210: '1 2 3 5 6 7 8 9 10 11 12 18 20 25 28 30 36 39 43 47 49 50 55 58 63 64 66 67 68 69 70 79 80 82 84 85 86 87 103 108 114 117 122 125 126 127 130 134 141 147 148 149 150 152 156 157 158 163 166 167 168 171 172 177 183 191 192 199 204 205 207 224',
  211: '1 4 6 7 11 13 22 25 26 29 32 34 35 45 47 50 70 77 82 83 85 87 88 90 91 102 103 108 110 114 123 134 135 142 143 148 152 171 174 175 177 180 196 200 202 204 208 214 221 224',
  212: '1 4 6 7 14 15 18 20 21 25 27 31 32 40 43 47 49 50 51 57 58 60 65 70 75 85 88 93 99 103 104 105 113 130 132 134 152 162 163 167 170 171 181 182 184 185 197 204 219 224 225',
  213: '7 25 28 35 36 45 47 49 51 55 66 70 76 85 86 103 104 116 122 130 133 134 148 149 150 176 180 214',
  214: '1 7 12 15 18 20 21 25 27 28 36 43 47 49 50 53 55 56 57 58 61 64 66 70 76 85 86 88 90 103 104 130 134 149 150 152 158 162 163 167 171 179 181 182 184 185 186 192 204 205 213 219 221 224 229',
  215: '1 3 4 6 7 11 12 18 20 25 27 30 31 32 34 39 43 46 47 49 50 52 55 57 58 61 62 69 70 83 85 87 88 94 103 105 114 123 129 130 134 135 140 143 152 171 177 181 187 192 199 212 221 229',
  216: '1 2 3 7 12 18 20 25 27 28 31 32 36 43 46 47 49 50 55 58 61 64 66 67 68 69 70 71 80 85 86 87 88 102 103 108 117 127 130 149 167 171 179 191 192 204',
  217: '1 2 3 6 7 12 18 20 25 27 28 31 32 36 43 46 47 49 50 55 58 61 64 66 67 68 69 70 71 80 84 85 86 87 88 102 103 108 117 127 130 149 150 152 163 167 171 179 186 191 192 204 221',
  218: '1 5 7 24 25 28 35 36 38 47 49 51 66 70 74 75 76 85 86 101 103 104 107 116 118 125 128 133 141 149 150 157 171 179 186 189 202 207 224',
  219: '1 5 7 24 25 28 35 36 38 47 49 51 66 70 74 75 76 84 85 86 101 103 104 107 116 118 125 128 133 141 149 150 152 157 163 165 168 171 176 179 180 189 195 202 207 215 224',
  220: '1 2 5 6 7 10 20 25 28 34 35 36 46 47 50 51 52 55 66 70 84 85 86 103 116 128 133 134 135 143 149 150 171 172 174 176 179 186 187 204 205 224',
  221: '1 2 5 6 7 10 20 25 28 34 35 36 46 47 50 51 52 55 66 70 84 85 86 103 116 128 133 134 135 143 149 150 152 163 171 172 174 176 179 186 187 204 205 221 224',
  222: '7 25 28 34 36 47 49 50 51 55 66 70 74 75 76 84 85 86 101 103 104 110 114 116 120 123 128 129 133 135 142 143 149 150 187 188 208 221',
  223: '7 18 25 32 34 35 47 49 50 56 70 71 76 77 82 85 102 103 120 123 125 130 135 141 142 143 163 188 208',
  224: '7 18 25 32 34 35 47 49 50 56 70 71 76 77 82 85 93 102 103 110 119 120 123 125 130 135 141 142 143 148 152 163 188 208 214',
  225: '1 4 7 11 14 18 20 22 25 27 32 34 40 43 46 47 50 52 58 62 65 66 69 70 71 85 90 97 102 103 106 113 124 130 132 134 135 143 152 163 164 171 174 187 192 193 197 205 212 216',
  226: '4 7 14 25 28 32 34 36 47 50 56 65 66 70 71 76 77 85 86 89 99 102 103 110 123 128 130 135 142 143 149 152 160 163 188 208',
  227: '1 4 7 18 25 27 31 32 34 36 40 47 49 51 65 70 85 86 87 88 89 90 93 94 97 99 103 104 105 106 113 116 134 152 160 163 164 170 171 172 176 197 223 224',
  228: '1 5 6 7 8 9 18 20 24 25 30 35 38 47 49 50 62 63 66 70 85 87 94 103 107 108 114 117 118 125 130 134 140 141 148 157 165 168 171 172 175 177 183 195 199 202 204 207',
  229: '1 5 6 7 8 9 18 20 24 25 30 35 38 47 49 50 62 63 66 70 85 87 94 103 107 108 114 117 118 125 130 134 140 141 148 152 157 163 165 168 171 172 175 177 183 195 199 202 204 205 207 221',
  230: '1 4 6 7 11 22 25 32 34 47 50 52 66 70 77 85 93 99 100 103 110 115 123 135 142 143 152 156 160 163 169 171 188 193 196 200 204 208 209 222',
  231: '1 2 5 7 18 20 25 28 35 36 47 49 50 51 55 66 70 71 84 85 86 99 102 103 116 117 121 122 127 130 133 149 150 171 172 176 179 181 186 204 205 224',
  232: '1 2 5 6 7 8 9 10 18 20 25 28 35 36 47 49 50 51 53 55 66 70 71 83 84 85 86 89 99 102 103 104 116 117 121 122 124 127 130 133 149 150 152 163 171 172 176 179 180 181 186 204 205 221 224',
  233: '1 4 7 16 18 23 25 32 34 47 49 50 54 59 62 70 82 85 96 103 109 114 120 126 135 143 152 161 163 166 168 171 173 178 204 211',
  234: '1 4 6 7 16 17 18 20 23 25 28 32 41 47 49 50 54 55 59 66 70 74 75 82 85 92 98 103 109 114 119 120 126 129 130 133 147 149 152 161 163 166 168 171 172 177 178 185 191 203 204 217 221 224',
  235: '',
  236: '1 7 12 18 25 28 32 39 47 49 50 58 64 66 70 85 86 103 130 171 184 191 229',
  237: '1 4 7 12 18 25 27 28 32 39 47 49 50 51 55 58 64 66 70 85 86 103 106 124 130 132 134 149 150 152 158 167 171 180 184 191 204 205 212 213 229',
  238: '2 3 7 18 25 34 37 41 43 46 47 50 54 59 66 69 70 74 75 80 81 85 98 103 109 114 120 122 129 130 135 140 143 161 191',
  239: '1 7 12 18 20 23 25 32 43 47 48 50 58 66 67 68 69 70 72 75 82 85 87 96 103 120 126 130 136 147 158 166 171 173 181 191 192 204 210 211 223',
  240: '1 6 7 12 13 17 18 24 25 38 43 47 49 58 66 67 68 70 83 85 103 107 118 120 125 130 141 157 165 171 192 195 204 207 224',
  241: '2 7 25 28 34 36 43 47 49 50 51 58 59 66 67 68 69 70 80 82 84 85 86 89 99 103 114 116 121 123 126 127 130 134 135 143 149 152 158 163 166 168 180 186 208',
  242: '1 2 7 11 18 19 20 22 25 28 32 34 36 41 43 46 47 49 50 51 52 58 59 66 67 68 69 70 73 75 79 80 81 82 84 85 86 98 103 109 114 116 117 120 125 126 129 130 135 136 141 143 147 149 152 158 163 166 168 171 178 192 203 204 205 227',
  243: '1 4 5 6 7 9 20 23 25 30 32 47 48 49 50 51 66 70 72 74 75 82 85 96 99 103 108 112 114 126 129 130 136 147 152 163 166 171 172 173 188 193 204 210 211 221',
  244: '1 4 6 7 8 20 24 25 28 30 32 38 47 49 50 51 55 66 70 84 85 99 103 107 108 114 118 125 129 130 134 141 150 152 157 163 165 168 171 172 193 204 215',
  245: '1 4 7 10 11 20 22 25 30 32 34 46 47 50 51 52 65 66 70 77 85 99 103 108 110 113 114 123 129 130 135 142 143 152 163 171 172 188 193 204 208',
  246: '1 5 6 7 25 28 30 35 36 47 49 50 51 55 58 66 70 76 84 85 86 87 94 99 100 103 104 108 116 130 133 149 150 152 156 163 171 176 177 179 204 224',
  247: '1 5 6 7 25 27 28 30 35 36 47 49 50 51 55 58 66 70 76 84 85 86 87 94 99 100 103 104 108 116 130 133 149 150 152 156 163 171 176 177 179 186 199 204 224',
  248: '1 5 6 7 8 9 10 12 25 27 28 30 34 35 36 43 44 46 47 49 50 51 55 58 61 62 66 67 68 69 70 76 78 82 84 85 86 87 89 94 99 100 101 103 104 108 115 116 121 123 125 126 130 133 135 141 142 143 149 150 152 156 158 163 166 171 172 176 177 179 181 186 192 199 204 209 222 224 225',
  249: '1 6 7 11 14 22 23 25 27 32 34 40 44 46 47 49 50 51 54 59 65 66 70 74 75 77 85 92 97 98 99 103 109 110 111 113 114 115 117 120 123 126 129 130 133 135 142 143 149 152 160 163 164 166 171 193 197 200 203 204 208 217 224 228',
  250: '1 7 23 24 25 27 32 38 40 47 49 50 51 59 65 66 70 74 75 85 92 97 99 103 107 111 113 114 117 118 120 125 126 129 130 133 141 149 152 157 160 163 164 165 166 168 171 193 197 203 204 215 217',
  251: '7 25 32 33 43 47 49 50 51 59 60 70 71 74 75 79 80 81 82 85 88 92 98 103 109 111 112 114 116 119 120 129 130 131 132 133 137 138 140 152 159 161 163 168 190 191 193 217',
  252: '1 4 7 12 14 18 20 25 27 32 33 36 43 44 47 49 55 56 58 68 70 71 73 81 85 86 88 103 108 111 119 130 137 146 159 168 171 194 205 222 229',
  253: '1 4 7 12 14 18 20 25 27 32 33 36 39 43 44 47 49 55 56 57 58 68 70 71 73 81 85 86 88 103 105 108 111 119 130 137 146 159 168 171 184 192 194 205 222 229',
  254: '1 4 7 12 14 18 20 25 27 28 32 33 36 39 43 44 47 49 55 56 57 58 66 68 70 71 73 78 81 85 86 88 100 103 105 108 111 115 119 130 137 146 149 152 155 156 158 159 163 168 171 172 184 190 192 194 200 204 205 221 222 226 229',
  255: '1 4 7 12 24 25 27 32 36 38 47 49 55 61 66 70 85 86 88 103 107 118 125 130 132 134 141 144 157 165 171 191 204 207 216 224',
  256: '1 4 7 12 18 24 25 27 32 36 38 39 43 47 49 55 58 61 64 66 67 68 70 83 85 86 88 103 107 118 125 130 132 134 141 144 157 158 165 167 171 184 191 192 204 207 213 216 224',
  257: '1 4 5 7 12 14 18 24 25 27 28 32 36 38 39 43 47 49 55 58 60 61 64 66 67 68 70 83 85 86 88 103 107 112 118 125 130 132 134 141 144 149 150 152 153 157 158 163 164 165 167 168 171 172 181 184 189 191 192 204 207 213 215 216 224 229',
  258: '1 5 7 11 12 22 25 34 35 36 46 47 50 55 66 70 77 85 86 103 110 123 128 133 135 142 143 145 171 172 191 204 205 208 209 214 224',
  259: '1 5 7 11 12 22 25 28 34 35 36 43 46 47 50 55 58 66 69 70 77 85 86 103 110 116 123 128 130 133 135 142 143 145 149 171 172 176 191 192 204 205 208 209 214 224',
  260: '1 5 6 7 11 12 22 25 28 34 35 36 43 46 47 50 55 58 64 66 69 70 77 83 84 85 86 89 103 110 116 123 128 130 133 135 142 143 145 149 150 152 154 156 158 163 171 172 176 179 181 186 191 192 193 196 204 205 208 209 214 224 225',
  261: '1 2 5 6 7 8 9 10 18 20 25 30 47 49 50 55 62 63 70 85 87 94 103 108 114 117 127 130 140 171 172 177 183 191 199 204 205',
  262: '1 2 5 6 7 8 9 10 18 20 25 30 47 49 50 55 62 63 66 70 85 87 94 103 108 114 117 127 130 140 152 163 171 172 177 183 191 199 204 205 221',
  263: '2 7 18 25 32 34 35 43 47 49 50 55 66 70 71 81 82 85 102 103 109 114 117 123 126 130 135 143 166 208',
  264: '2 7 18 25 32 34 35 43 47 49 50 55 61 66 70 71 81 82 84 85 102 103 109 114 117 123 126 127 130 135 143 152 163 166 208 221',
  265: '',
  266: '',
  267: '7 18 25 27 47 49 60 70 85 103 111 114 119 120 152 162 163 168',
  268: '',
  269: '7 18 25 27 47 49 60 70 75 85 103 111 114 119 120 148 152 162 163 168 175',
  270: '1 7 11 18 19 20 22 25 33 34 47 49 50 56 59 66 70 71 81 85 88 103 111 119 123 135 137 143 168 171 191 193 194 204 208 209',
  271: '1 7 11 18 19 20 22 25 33 34 35 43 47 49 50 56 58 59 66 67 68 69 70 71 73 77 80 81 85 88 103 111 117 119 122 123 135 137 142 143 168 171 181 191 193 194 204 208 209',
  272: '1 7 11 18 19 20 22 25 32 33 34 35 43 47 49 50 56 58 59 66 67 68 69 70 71 73 77 80 81 85 88 103 111 117 119 122 123 124 128 135 137 142 143 152 158 159 163 168 171 181 191 192 193 194 204 208 209',
  273: '1 7 20 25 33 47 49 50 55 56 57 62 66 70 71 81 85 103 111 114 119 128 137 140 159 168 171 177 194 204 205 224',
  274: '1 6 7 12 18 20 22 25 30 32 33 36 39 40 43 47 49 50 55 56 57 58 62 66 70 71 81 85 86 88 94 103 111 114 119 128 137 140 159 168 171 177 181 190 191 193 194 199 203 204 205 224',
  275: '1 6 7 12 17 18 20 22 25 27 29 30 32 33 34 36 39 40 43 47 49 50 55 56 57 58 62 65 66 70 71 81 85 86 87 88 91 92 94 103 105 107 111 113 114 118 119 128 134 137 140 152 158 159 160 163 168 171 177 181 184 190 191 193 194 199 203 204 205 206 221 224 229',
  276: '7 18 25 27 47 49 50 60 70 85 97 103',
  277: '7 18 25 27 47 49 50 60 70 85 97 103 152 163',
  278: '1 4 7 11 14 18 22 25 27 32 34 40 47 50 52 60 65 70 77 85 97 103 110 113 123 130 135 142 143 160 164 171 181 197 208 209 216',
  279: '1 4 7 11 14 18 22 25 27 32 34 40 43 47 50 52 60 65 66 70 71 77 85 97 102 103 110 113 123 130 135 142 143 152 160 163 164 171 181 193 197 208 209 216',
  280: '2 7 16 17 18 19 23 25 32 33 34 37 41 43 47 49 50 54 59 66 67 68 69 70 74 75 79 80 81 82 85 87 92 98 103 107 109 114 117 120 122 126 129 130 138 139 161 171 181 202 203 217 218 227',
  281: '2 7 16 17 18 19 23 25 32 33 34 37 41 43 47 49 50 54 59 66 67 68 69 70 74 75 79 80 81 82 85 87 92 98 103 107 109 114 117 120 122 126 129 130 138 139 161 163 171 181 202 203 212 217 218 227',
  282: '2 7 16 17 18 19 23 25 32 33 34 37 41 42 43 47 49 50 54 59 66 67 68 69 70 74 75 79 80 81 82 85 87 92 98 103 107 109 112 114 117 119 120 122 126 129 130 138 139 152 158 161 163 171 178 181 184 201 202 203 212 217 218 227 228',
  283: '1 4 5 7 11 14 15 16 18 21 22 25 34 35 47 49 50 70 77 85 95 103 110 111 114 123 130 132 135 142 143 162 168 171 174 182 185 203 219',
  284: '1 4 5 6 7 11 14 15 16 18 21 22 25 27 32 34 35 40 47 49 50 60 62 65 70 77 85 95 103 110 111 113 114 119 123 130 132 135 142 143 152 160 162 163 168 171 174 182 185 193 197 203 219',
  285: '1 2 3 7 21 25 32 33 45 47 49 50 56 57 59 66 70 71 73 81 85 102 103 111 119 130 137 148 168 171 175',
  286: '1 2 3 5 7 12 21 25 27 28 32 33 35 36 39 43 45 47 49 50 55 56 57 58 59 64 66 68 70 71 73 81 83 85 86 88 102 103 111 119 130 134 137 148 150 152 158 159 163 167 168 171 175 192',
  287: '1 5 7 18 22 25 27 31 34 35 36 43 47 49 50 57 58 59 61 64 66 67 68 69 70 71 80 83 85 86 102 103 105 114 122 125 126 127 128 130 135 141 143 166 168 171 192 221 224',
  288: '1 5 6 7 12 18 20 22 25 27 28 31 34 35 36 39 43 47 49 50 55 57 58 59 61 64 66 67 68 69 70 71 73 80 82 83 84 85 86 87 102 103 105 114 117 122 125 126 127 128 130 134 135 141 143 149 156 158 166 168 171 172 181 191 192 199 204 205 221 224',
  289: '1 5 6 7 12 18 20 21 22 25 27 28 31 34 35 36 39 43 47 49 50 55 57 58 59 61 64 66 67 68 69 70 71 73 80 82 83 84 85 86 87 89 102 103 105 114 117 121 122 125 126 127 128 130 134 135 141 143 147 149 152 156 158 163 166 168 171 172 179 181 186 191 192 199 204 205 221 224 225',
  290: '7 25 47 49 51 55 57 70 85 95 103 105 111 114 162 168',
  291: '4 7 14 18 25 32 47 49 51 55 57 60 65 70 85 88 95 103 105 111 114 132 152 162 163 168 191',
  292: '4 7 18 25 29 47 49 51 55 57 61 70 85 95 103 105 107 109 111 114 151 152 162 163 168',
  293: '3 7 25 34 43 47 49 50 59 66 67 68 69 70 85 103 114 117 125 135 141 143 168 191',
  294: '3 7 12 25 28 34 36 43 47 49 50 58 59 66 67 68 69 70 84 85 86 87 103 114 117 125 135 141 143 149 157 168 191',
  295: '3 7 8 9 10 12 25 28 34 36 43 46 47 49 50 58 59 66 67 68 69 70 84 85 86 87 103 108 114 117 123 125 135 141 142 143 149 152 156 157 158 163 168 191 208',
  296: '1 5 7 12 18 22 25 28 32 35 36 39 43 47 49 50 55 58 59 64 66 67 68 69 70 73 80 83 84 85 86 87 89 103 121 123 130 134 149 150 158 167 171 179 181 184 192 204 213 229',
  297: '1 5 6 7 12 18 22 25 28 32 35 36 39 43 47 49 50 55 58 59 64 66 67 68 69 70 73 80 83 84 85 86 87 89 99 103 121 123 130 134 149 150 152 158 163 167 171 179 181 184 192 199 204 213 221 224 229',
  298: '1 2 3 5 7 25 34 35 37 47 50 66 70 75 77 85 103 117 122 123 130 135 143 171 227',
  299: '1 7 25 28 36 47 48 49 51 66 67 68 69 70 76 79 82 84 85 86 87 89 93 101 103 104 116 121 126 130 133 149 150 166 170 171 176 178 179 186 202 204 220 224',
  300: '7 11 23 25 47 49 50 55 70 81 82 85 103 114 126 129 135 140 143 166 168 203',
  301: '7 11 23 25 47 49 50 55 70 81 82 85 103 114 126 129 135 140 143 152 163 166 168 203',
  302: '1 5 7 12 16 17 18 25 27 29 30 31 34 35 36 39 42 43 47 49 50 55 58 59 61 62 64 66 67 68 69 70 73 74 75 79 80 82 83 85 87 92 94 98 101 103 105 107 109 111 114 119 120 122 129 130 140 151 152 163 171 177 178 180 181 192 198 199 202 203 219 221',
  303: '3 7 8 9 10 25 34 36 37 43 47 49 50 51 57 58 62 63 66 68 69 70 81 85 86 87 88 93 94 99 103 104 108 114 116 125 127 130 132 135 139 141 148 150 152 158 163 168',
  304: '7 25 28 36 47 49 50 51 55 61 66 70 85 86 89 99 103 104 116 121 133 134 149 191',
  305: '7 25 28 36 47 49 50 51 55 61 66 70 76 84 85 86 89 99 103 104 116 121 133 134 149 150 176 191',
  306: '6 7 12 25 28 34 36 43 46 47 49 50 51 53 55 58 61 66 67 68 69 70 76 78 82 84 85 86 87 89 93 94 99 103 104 108 115 116 121 123 125 126 133 134 135 141 142 143 149 150 152 156 158 163 166 168 176 186 191 208',
  307: '1 7 12 16 18 20 25 27 32 36 39 41 42 43 47 49 50 54 58 59 64 66 67 68 69 70 73 74 75 80 81 83 85 86 87 92 98 103 109 114 120 129 130 132 134 138 158 161 167 171 192 202 203 218 229',
  308: '1 7 12 16 18 20 25 27 32 36 39 41 42 43 47 49 50 54 58 59 64 66 67 68 69 70 73 74 75 80 81 83 85 86 87 92 98 103 109 112 114 119 120 129 130 132 134 138 152 158 161 163 167 171 178 184 192 202 203 218 229',
  309: '4 7 8 9 10 18 25 30 32 47 48 50 63 66 70 72 75 82 85 96 103 108 125 126 147 166 191',
  310: '4 6 7 8 9 10 18 25 30 32 47 48 50 63 66 70 72 75 82 85 96 103 108 117 125 126 136 147 152 157 163 166 191',
  311: '2 3 4 5 7 20 23 25 32 43 47 48 50 68 70 72 75 81 82 85 96 98 103 122 126 127 130 132 136 140 147 166 171 173 183 191 205 211 227',
  312: '2 3 4 5 7 20 23 25 32 43 47 48 50 68 70 72 75 81 82 85 103 122 126 127 130 132 136 140 147 166 171 173 183 191 205 211 227',
  313: '1 5 7 11 14 15 17 18 20 21 22 23 25 27 32 40 43 47 49 50 58 59 60 65 66 68 69 70 75 79 80 82 85 87 103 109 111 113 114 122 127 130 132 162 166 168 171 182 185 192 204 205 219',
  314: '1 2 3 5 7 11 14 15 17 18 19 20 21 23 25 27 32 37 40 43 47 49 50 58 59 60 65 68 69 70 75 79 80 82 85 103 109 111 113 114 122 126 127 130 132 162 166 168 171 182 192 203 204 205 219',
  315: '7 25 32 33 45 47 49 50 56 66 70 71 79 81 83 85 88 90 91 103 111 114 119 148 159 168 191 193',
  316: '1 5 7 11 13 18 25 35 43 45 47 49 50 56 66 67 68 69 70 71 82 83 85 88 91 102 103 111 114 122 128 130 135 148 168 171 175 202 214 224',
  317: '1 5 7 11 13 18 25 28 35 43 45 47 49 50 56 58 59 66 67 68 69 70 71 80 82 83 85 88 89 91 102 103 111 114 122 128 130 135 148 149 152 163 168 171 175 181 202 204 214 224',
  318: '4 6 7 10 18 25 30 32 34 47 50 59 63 70 77 85 87 94 103 108 110 123 135 142 143 188 191 208',
  319: '4 6 7 10 18 25 28 30 32 34 36 46 47 50 59 63 70 77 83 85 87 94 103 108 110 123 135 142 143 149 152 163 167 188 191 208',
  320: '7 25 28 34 36 46 47 50 59 66 70 77 85 89 103 117 121 123 128 135 142 143 149 188 193 208',
  321: '7 25 28 34 36 46 47 50 59 66 70 77 85 89 99 103 110 117 121 123 128 135 142 143 149 152 163 188 193 208',
  322: '1 2 5 6 7 20 24 25 28 35 36 38 47 49 50 51 55 59 66 70 84 85 86 89 93 99 103 107 116 118 121 125 128 130 133 141 149 150 157 165 171 172 186 189 199 204 205 207 215 224',
  323: '1 2 5 6 7 20 24 25 28 35 36 38 47 49 50 51 55 59 66 70 84 85 86 89 93 99 103 107 116 118 121 125 128 130 133 141 149 150 152 157 163 165 168 171 172 179 186 189 199 204 205 207 215 224',
  324: '1 7 24 25 28 36 38 47 49 51 59 66 70 84 85 86 89 103 104 107 116 118 121 125 128 130 133 141 148 149 150 152 157 163 165 168 171 180 189 193 195 204 207 215 224',
  325: '1 7 16 17 18 20 22 23 25 30 32 34 41 42 47 49 50 52 54 59 66 70 74 75 79 81 82 85 87 92 93 98 101 103 109 114 120 122 128 129 130 138 161 171 185 191 203 205 217 218',
  326: '1 5 7 12 16 17 18 20 22 23 25 28 30 32 34 35 39 41 42 43 47 49 50 52 54 55 58 59 66 67 68 69 70 71 73 74 75 79 80 81 82 84 85 87 89 92 93 98 101 103 109 114 117 119 120 122 128 129 130 133 138 140 152 158 161 163 171 185 191 192 203 205 217 218 228',
  327: '7 11 18 25 36 43 47 49 50 55 58 70 73 85 86 98 103 114 120 129 161 192 203',
  328: '1 5 7 15 25 28 35 36 47 49 51 55 66 70 85 86 103 108 111 116 133 149 150 163 171 176 182 215',
  329: '1 5 7 15 25 27 28 32 35 36 40 44 47 49 51 55 60 65 66 70 78 85 86 97 103 108 111 113 115 116 118 133 149 150 152 156 162 163 168 169 171 176 182 191 197 215 221',
  330: '1 4 5 7 15 24 25 27 28 32 35 36 40 44 47 49 51 55 60 65 66 67 68 70 78 85 86 97 100 103 108 111 113 115 116 118 125 130 133 141 149 150 152 156 162 163 168 169 171 176 182 184 191 197 200 204 215 221 222 226 227 228',
  331: '1 6 7 12 18 20 25 28 32 33 43 45 47 49 50 51 55 56 58 62 66 68 70 71 73 81 83 85 88 90 91 94 103 111 119 122 130 137 140 159 168 171 177 192 194 205 219 221 224',
  332: '1 6 7 12 18 20 25 28 32 33 43 45 47 49 50 51 55 56 58 59 62 66 68 70 71 73 81 83 84 85 87 88 90 91 94 103 111 114 119 122 130 137 140 152 158 159 163 168 171 177 181 185 192 194 199 205 219 221 224',
  333: '1 4 7 14 18 19 20 25 27 32 47 49 50 66 70 79 85 97 103 113 115 117 118 127 130 135 160 164 168 171 174 197 205 216 226',
  334: '1 4 7 14 18 19 20 24 25 27 28 32 47 49 50 52 66 70 78 79 85 97 100 103 107 113 115 117 118 125 127 130 135 141 149 152 156 160 163 164 168 169 171 172 174 193 197 204 205 216 222 226 227',
  335: '1 4 7 12 18 25 27 31 32 34 36 39 43 47 49 50 55 57 58 59 61 66 67 68 69 70 71 81 82 83 85 86 87 88 102 103 105 112 114 123 125 126 130 132 134 135 141 143 152 158 163 166 167 168 171 172 181 192 204 205 221 224 229',
  336: '1 6 7 8 9 10 13 18 20 21 25 26 28 30 45 47 49 50 55 58 59 63 66 70 71 83 85 87 88 94 99 102 103 105 108 111 125 130 134 148 149 152 163 171 174 175 181 199 204 205 214 219 221 222 224',
  337: '7 14 25 28 32 34 36 41 47 50 51 54 59 66 70 74 75 76 81 84 85 86 98 99 101 103 114 116 120 129 130 132 133 135 138 140 143 149 150 152 161 163 176 180 193 217',
  338: '7 14 24 25 28 32 36 41 47 49 50 51 54 59 66 70 74 75 76 81 84 85 86 88 98 99 103 104 107 114 116 118 120 125 129 130 132 133 138 141 149 150 152 157 161 163 165 168 176 180 193',
  339: '1 5 7 11 22 25 28 32 34 35 36 47 49 50 51 59 70 77 84 85 86 100 103 110 116 123 128 130 133 135 142 143 149 150 156 171 186 204 208 209 217',
  340: '1 5 6 7 11 22 25 28 32 34 35 36 47 49 50 51 59 66 70 77 84 85 86 90 100 103 110 116 123 128 130 133 135 142 143 149 150 152 156 163 171 176 186 193 204 208 209 217 224',
  341: '1 7 11 18 22 25 31 34 35 36 43 47 50 55 57 58 66 70 77 85 86 87 88 100 103 104 105 108 110 123 135 142 143 148 171 181 204 205 208 209',
  342: '1 6 7 11 18 22 25 30 31 32 34 35 36 43 46 47 50 55 57 58 66 70 77 85 86 87 88 94 100 103 104 105 108 110 123 135 140 142 143 148 152 163 167 171 177 181 199 204 205 208 209 214 225',
  343: '7 25 28 29 36 47 49 50 51 54 55 59 70 74 75 79 81 85 86 92 96 98 103 106 109 114 116 120 129 133 135 138 149 161 168 176 180',
  344: '7 25 28 29 36 41 47 49 50 51 54 55 59 70 74 75 79 81 85 86 89 92 96 98 103 104 106 109 114 116 120 129 133 135 138 140 149 150 152 161 163 168 176 180 217',
  345: '7 25 35 36 47 49 51 56 66 70 71 76 81 85 86 88 103 111 116 119 128 133 148 168',
  346: '7 25 28 35 36 47 49 51 55 56 66 70 71 76 81 85 86 88 103 111 116 119 128 133 137 148 149 150 152 163 168 214',
  347: '7 25 35 36 47 49 51 55 57 58 66 70 76 85 86 88 103 104 105 116 133',
  348: '7 12 25 28 35 36 47 49 51 55 57 58 61 66 70 76 84 85 86 88 93 103 104 105 110 116 133 149 150 152 163',
  349: '7 11 17 22 25 32 34 35 47 50 70 75 77 85 103 115 123 135 143 171 174 200 204 208 209',
  350: '1 7 11 17 19 22 25 28 32 34 35 37 44 46 47 50 66 70 75 77 85 92 99 100 103 115 123 130 135 142 143 152 163 171 174 188 193 196 200 203 204 208 209 212 219 222 226 227',
  351: '7 11 18 25 46 47 49 50 51 70 82 85 103 114 119 125 126 135 141 143 166 168 188 203',
  352: '7 11 18 23 25 27 36 43 47 49 50 55 58 61 70 73 81 82 85 86 98 103 114 116 125 126 135 140 141 143 161 166 168 192 203',
  353: '6 7 16 17 18 21 23 25 29 34 42 47 49 50 62 70 79 80 82 85 87 92 94 98 102 103 107 109 114 120 122 126 129 130 140 151 161 166 171 177 198 199 202 203 219 224',
  354: '6 7 16 17 18 20 21 23 25 29 34 42 43 47 49 50 61 62 70 79 80 82 85 87 88 92 94 98 102 103 107 109 114 120 122 126 129 130 140 151 152 161 163 166 171 177 181 195 198 199 202 203 219 221 224',
  355: '7 17 18 23 25 29 34 42 43 47 49 50 70 85 87 92 94 95 98 103 107 109 114 120 129 130 135 143 151 161 171 174 177 178 198 202 203 217 219 224',
  356: '7 17 18 23 25 29 34 42 43 47 49 50 58 66 67 68 69 70 80 85 87 92 94 95 98 103 107 109 114 120 129 130 135 143 151 152 161 163 171 174 177 178 192 198 202 203 217 219 224',
  357: '1 7 20 25 27 28 33 40 44 47 49 50 56 59 60 65 66 70 71 81 84 85 88 89 97 100 103 111 113 115 119 129 130 137 149 152 156 159 160 163 168 171 172 177 190 197 204 206 224',
  358: '1 2 3 7 16 19 23 25 30 32 34 37 41 47 49 50 54 59 70 74 75 79 81 82 85 87 92 98 103 109 114 117 119 120 122 129 130 132 161 171 178 181 191 203 204 217 218 224 228',
  359: '7 18 25 29 30 32 34 36 47 49 50 51 57 59 61 62 65 66 70 82 85 86 87 88 94 103 105 107 114 125 126 127 129 132 135 141 143 150 152 163 166 167 217 221',
  360: '2 122 128',
  361: '1 3 7 10 11 20 22 25 29 34 46 47 50 52 66 70 75 85 90 103 108 114 124 130 135 143 171 177 187 193',
  362: '1 3 6 7 10 11 20 22 25 28 29 34 46 47 50 52 62 66 70 75 85 87 90 94 99 103 108 114 124 130 135 143 149 152 163 171 177 180 187 193',
  363: '7 25 28 34 36 47 50 66 70 77 85 86 103 122 123 135 143 149 208',
  364: '7 25 28 34 36 47 50 66 70 77 85 86 103 122 123 135 143 149 187 208',
  365: '7 10 25 28 34 36 46 47 50 66 70 77 84 85 86 88 89 99 103 108 110 121 122 123 135 142 143 149 152 163 187 208',
  366: '7 11 25 47 50 70 77 85 103 123 135 143 188',
  367: '7 11 25 36 47 50 70 77 85 103 123 135 143 152 163 188',
  368: '7 11 25 47 50 70 77 85 103 114 120 123 135 143 152 163 188 203',
  369: '7 25 28 34 35 36 47 50 51 59 66 70 76 77 84 85 86 89 103 104 110 116 123 128 129 133 135 142 143 149 150 152 163 188 208 209',
  370: '1 2 4 7 11 25 34 37 47 50 52 70 77 85 103 110 123 135 142 143 171 196 200 203 205 208',
  371: '1 5 6 7 8 9 24 25 36 44 47 49 50 58 59 61 66 70 78 85 86 99 100 103 104 108 115 117 125 130 141 142 156 169 171 172 204 226',
  372: '1 5 6 7 8 9 24 25 36 44 47 49 50 58 59 61 66 70 78 85 86 99 100 103 104 108 115 117 125 130 141 142 156 169 171 172 204 207 226',
  373: '1 5 6 7 8 9 24 25 27 28 32 36 44 47 49 50 58 59 61 63 65 66 70 78 85 86 97 99 100 103 104 108 113 115 117 118 125 130 141 142 149 150 152 156 160 163 169 171 172 197 204 207 222 226',
  374: '1 59 99 104 170 171',
  375: '1 4 6 7 20 25 27 28 31 32 34 36 47 49 50 51 54 58 59 66 68 69 70 74 75 81 85 86 93 99 103 104 109 114 116 120 121 148 149 152 163 170 171 178 180 192 203 204 217 218 220 225 228',
  376: '1 4 5 6 7 20 25 27 28 31 32 34 36 47 49 50 51 54 58 59 61 63 66 68 69 70 74 75 81 84 85 86 89 93 99 103 104 109 114 116 120 121 148 149 150 152 163 170 171 178 180 181 192 203 204 217 218 220 225 228',
  377: '1 7 23 25 28 36 43 47 49 51 55 58 66 67 68 69 70 73 76 82 84 85 86 89 93 99 101 103 104 116 121 126 133 149 150 152 158 163 166 171 176 178 179 192 204 220 224 225',
  378: '7 23 25 28 34 36 43 46 47 50 52 58 66 68 69 70 82 84 85 86 89 93 99 103 121 124 126 128 135 143 149 152 158 163 166 171 178 187 192 224',
  379: '1 7 23 25 28 31 36 43 47 49 50 51 58 61 66 68 69 70 82 84 85 86 89 93 99 103 104 116 121 124 126 128 149 152 158 163 166 170 171 176 178 192 204 220 223 224 225',
  380: '1 2 4 7 11 19 22 23 25 27 28 32 34 37 40 41 47 49 50 51 54 59 61 65 66 70 74 75 77 78 81 82 85 97 100 103 109 110 112 113 114 115 119 120 123 126 129 130 132 135 149 152 156 163 166 168 169 171 172 193 197 200 203 204 208 217 222 226 227',
  381: '1 4 7 11 22 23 25 27 28 32 34 40 41 47 49 50 51 54 59 61 65 66 70 74 75 77 78 81 82 85 97 100 103 109 110 112 113 114 115 119 120 123 126 129 130 132 135 149 152 156 163 166 168 169 171 172 193 196 197 200 203 204 217 222 226 228',
  382: '1 6 7 11 22 25 28 34 36 46 47 50 58 66 70 77 82 85 86 99 103 110 121 123 126 129 130 135 142 143 149 152 163 166 171 172 204 208 209',
  383: '1 5 6 7 8 25 27 28 31 35 36 43 47 49 51 55 58 59 61 64 66 67 68 70 76 78 82 84 85 86 88 89 90 99 103 107 108 115 116 118 121 125 126 130 133 141 149 150 152 157 158 163 166 168 171 172 176 179 186 189 192 204 215',
  384: '1 6 7 25 27 28 32 34 36 43 44 46 47 49 50 51 58 60 61 64 65 66 70 77 78 82 85 86 88 97 99 100 103 108 113 115 116 117 119 123 125 126 130 133 135 141 142 143 147 149 150 152 156 157 158 160 163 166 168 169 171 172 180 200 204 208 220 222 226',
  385: '2 3 5 7 11 16 17 23 25 32 34 41 43 47 49 50 51 54 59 60 66 67 68 69 70 73 74 75 79 80 81 82 85 92 93 98 99 103 104 109 112 114 116 119 120 122 126 127 128 129 130 132 152 161 163 166 170 171 178 203 204 217 218 220 223 228',
  386: '1 4 6 7 11 12 16 23 25 27 32 34 36 39 41 42 43 47 49 50 54 58 59 67 68 69 70 73 74 75 81 82 83 84 85 86 87 90 92 93 94 98 103 104 109 114 116 119 120 126 128 129 135 138 140 152 158 161 163 166 168 171 178 181 202 203 217 218 220 221 228',
  387: '1 5 7 20 25 28 33 35 47 49 56 59 66 70 71 74 75 81 85 88 99 103 108 111 116 119 121 128 133 137 146 159 168 171 172 176 179 194 204 224',
  388: '1 5 7 20 25 28 33 35 47 49 56 59 66 70 71 74 75 81 85 88 99 103 108 111 116 119 121 128 133 137 146 159 168 171 172 176 179 194 204 224',
  389: '1 5 6 7 20 25 28 33 35 36 47 49 51 56 59 66 70 71 74 75 76 81 84 85 86 88 89 99 103 104 108 111 116 117 119 121 128 133 137 146 149 150 152 155 156 159 163 168 171 172 176 179 186 194 204 215 224 225',
  390: '1 3 4 5 7 12 14 18 24 25 32 36 38 39 43 47 49 55 58 59 60 61 64 67 68 70 80 81 83 85 86 87 88 102 103 107 116 118 122 125 130 140 141 144 157 165 171 181 184 191 192 195 203 204 205 207',
  391: '1 3 4 5 7 12 14 18 24 25 32 36 38 39 43 47 49 55 58 59 60 61 64 67 68 70 73 80 81 83 85 86 87 88 102 103 107 116 118 122 125 130 134 140 141 144 157 158 165 167 171 179 181 184 191 192 195 199 203 204 205 207 229',
  392: '1 3 4 5 6 7 12 14 18 24 25 27 28 32 36 38 39 43 47 49 55 58 59 60 61 64 66 67 68 70 73 80 81 83 85 86 87 88 102 103 107 112 116 118 122 125 129 130 134 140 141 144 149 150 152 153 157 158 163 165 167 168 171 172 179 181 184 191 192 195 199 203 204 205 207 213 215 221 229',
  393: '2 4 7 11 19 22 25 27 32 34 36 43 47 50 52 58 70 77 81 85 103 110 123 124 130 135 142 143 145 171 174 193 196 203 208 212 216',
  394: '1 2 4 7 11 19 22 25 27 31 32 34 36 43 47 50 52 58 61 70 77 81 85 103 110 123 124 130 135 142 143 145 171 174 193 196 203 204 208 212 216',
  395: '1 2 4 5 6 7 11 19 22 25 27 28 31 32 34 36 40 43 46 47 50 52 57 58 61 65 66 70 77 81 85 86 88 93 103 104 110 116 123 124 130 135 142 143 145 149 152 154 163 170 171 172 174 181 184 191 193 196 197 199 203 204 208 212 216 221 223',
  396: '1 4 7 14 18 25 27 32 40 47 49 50 60 65 70 85 97 103 113 118 130 160 164 171 191 197 204 205 216',
  397: '1 4 7 14 18 25 27 32 40 47 49 50 60 65 70 85 97 103 113 118 130 160 164 171 191 197 204 205 216',
  398: '1 4 7 14 15 18 25 27 32 40 47 49 50 60 65 70 85 97 103 113 118 130 152 160 163 164 167 171 191 197 204 205 216',
  399: '7 18 23 25 47 49 50 55 70 81 82 85 87 88 103 114 116 126 135 143 166',
  400: '7 11 18 23 25 28 43 47 49 50 55 70 77 81 82 85 87 88 103 114 116 123 126 135 143 152 163 166 188 192',
  401: '15 171 182 185 205 219',
  402: '1 7 15 20 21 25 27 47 49 50 57 58 70 85 87 88 95 103 105 111 117 130 132 152 162 163 171 181 182 185 191 205 219 221',
  403: '1 3 6 7 8 9 10 17 18 20 23 25 30 32 47 48 49 50 63 70 72 75 82 85 96 103 108 126 127 130 136 147 166 171 172 173 204 211',
  404: '1 3 6 7 8 9 10 17 18 20 23 25 30 32 47 48 49 50 63 70 72 75 82 85 96 103 108 126 127 130 136 147 166 171 172 173 204 211',
  405: '1 3 4 6 7 8 9 10 17 18 20 23 25 30 32 47 48 49 50 63 66 70 72 75 82 85 96 103 108 126 127 130 136 147 152 163 166 171 172 173 204 210 211 221',
  406: '7 25 32 45 47 49 50 56 70 71 79 81 85 88 90 103 111 114 119 148 159 168 191 193',
  407: '7 25 32 33 45 47 49 50 56 66 70 71 79 81 83 85 88 90 91 103 111 114 119 137 148 152 159 163 168 191 193',
  408: '1 5 6 7 18 20 25 28 36 43 47 49 50 51 55 59 66 67 68 70 76 84 85 86 88 99 103 108 115 116 125 126 133 135 141 143 149 150 166 171 172 179 191 204 205 224 226',
  409: '1 5 6 7 18 20 25 28 36 43 44 46 47 49 50 51 55 58 59 66 67 68 70 76 78 84 85 86 88 89 99 103 108 115 116 121 123 125 126 133 135 141 143 149 150 152 156 158 163 166 171 172 179 191 192 204 205 210 222 224 226',
  410: '1 5 6 7 20 25 28 36 47 49 50 51 55 66 70 76 84 85 86 87 93 99 101 103 104 116 121 125 126 133 135 141 143 149 150 166 170 171 172 176 179 204 215 223 224 225',
  411: '1 5 6 7 20 25 28 36 46 47 49 50 51 55 62 66 70 74 76 84 85 86 87 89 93 99 101 103 104 116 121 125 126 133 134 135 141 143 149 150 152 156 163 166 170 171 172 176 179 204 215 220 223 224 225',
  412: '7',
  413: '7 18 25 47 49 50 55 56 70 81 85 98 103 111 114 119 120 152 162 163 168 203',
  414: '7 18 25 27 47 49 50 60 70 85 98 103 111 114 119 120 152 162 163 168 203',
  415: '15 70 162 171 182 185 205 219',
  416: '1 4 6 7 14 15 17 18 21 25 27 29 32 43 45 47 49 50 60 65 70 85 87 90 91 101 103 105 130 131 134 148 152 160 162 163 171 175 177 182 185 197 205 219 228',
  417: '1 2 3 4 5 7 9 18 20 23 25 27 32 35 43 47 48 49 50 55 60 68 70 71 72 75 81 82 85 96 102 103 122 126 127 130 136 147 152 163 166 171 173 183 191 205 211 227',
  418: '1 4 5 7 10 11 12 18 22 25 32 34 36 39 43 47 50 55 58 64 69 70 77 85 87 103 108 110 123 124 130 132 135 142 143 171 172 192 196 208',
  419: '1 4 5 6 7 10 11 12 18 22 25 30 32 34 36 39 43 47 50 55 58 64 66 69 70 77 80 85 87 103 108 110 123 124 130 132 135 142 143 152 158 163 171 172 192 196 204 208 209',
  420: '7 25 33 37 47 49 56 70 71 79 81 85 88 103 111 119 130 131 137 168 193',
  421: '7 25 33 37 47 49 56 70 71 79 81 85 88 103 111 119 127 130 131 137 152 163 168 190 193',
  422: '1 5 7 11 22 25 28 34 35 36 47 50 51 52 66 70 77 85 86 103 110 116 123 128 130 133 135 142 143 150 171 202 208 209 219 224',
  423: '1 5 7 11 22 25 28 34 35 36 47 50 51 52 55 66 70 76 77 84 85 86 90 103 110 116 123 128 130 133 135 142 143 148 149 150 152 163 171 176 193 202 208 209 214 219 224',
  424: '1 4 5 7 11 12 14 18 20 22 25 27 32 35 39 43 47 49 50 55 58 60 61 62 67 68 69 70 71 80 81 82 85 87 102 103 114 126 130 132 140 152 163 166 168 171 177 179 181 192 204 205 212 221 229',
  425: '7 14 16 18 25 27 29 32 34 40 41 42 47 49 50 70 82 85 92 97 98 103 107 109 113 114 120 126 128 129 130 132 151 161 166 171 174 177 180 181 193 202 207 224',
  426: '7 14 16 18 25 27 29 32 34 40 41 42 43 47 49 50 65 66 70 82 85 92 97 98 103 107 109 113 114 120 126 128 129 130 132 151 152 161 163 166 171 174 177 180 181 193 202 207 224',
  427: '2 3 4 7 12 25 32 39 43 47 49 50 55 67 68 69 70 73 81 82 85 103 114 117 122 126 127 130 132 135 168 191',
  428: '2 3 4 7 12 14 25 32 39 43 47 49 50 55 60 67 68 69 70 73 81 82 85 103 112 114 117 122 126 127 130 132 134 135 143 152 158 163 166 167 168 191',
  429: '2 3 6 7 16 17 18 23 25 29 32 33 34 37 41 42 47 49 50 52 54 62 70 79 81 82 85 87 92 94 98 101 103 107 109 114 117 119 120 126 129 130 140 151 152 161 163 166 171 177 195 198 199 202 203 217 224 228',
  430: '1 5 6 7 14 17 18 22 25 27 29 30 34 40 42 47 49 50 60 62 65 70 82 85 87 94 97 103 113 114 118 120 129 130 140 152 160 163 164 171 174 177 191 197 199 203 204 205 216 228',
  431: '7 11 18 25 27 47 49 50 55 60 61 70 85 87 103 114 126 166 203',
  432: '7 11 18 25 27 28 47 49 50 55 60 61 70 85 87 103 114 126 152 163 166 172 203',
  433: '7 23 25 34 41 47 49 50 54 59 70 74 75 79 81 82 85 87 98 103 109 114 117 119 120 129 130 132 161 171 178 181 191 203 204 217 224 228',
  434: '1 6 7 13 18 20 25 26 29 30 32 45 47 49 50 55 61 62 66 70 83 85 87 91 94 102 103 108 114 125 127 130 140 141 148 171 172 174 175 181 199 204 207 214 221',
  435: '1 6 7 13 18 20 24 25 26 29 30 32 45 47 49 50 55 61 62 66 70 83 85 87 91 94 102 103 108 114 125 127 130 140 141 148 152 163 171 172 174 175 181 183 195 199 204 205 207 214 221',
  436: '1 7 17 23 25 28 29 36 41 47 49 50 51 54 59 66 70 74 75 76 81 84 85 86 92 93 98 99 101 103 104 109 114 116 120 121 124 129 130 138 149 161 168 170 171 178 180 203 217 218 223',
  437: '1 7 16 17 23 25 28 29 36 41 42 47 49 50 51 54 59 66 70 74 75 76 81 84 85 86 89 92 93 98 99 101 103 104 109 114 116 120 121 124 129 130 138 149 152 161 163 168 170 171 178 180 193 203 217 218 220 223 225 228',
  438: '1 3 5 7 12 18 20 25 28 35 36 47 49 51 55 58 62 66 70 76 81 84 85 86 90 101 103 116 129 130 133 149 150 171 176 179 203 204 224',
  439: '2 7 18 25 34 41 43 47 49 50 54 58 70 73 74 75 79 81 82 85 87 98 103 109 114 120 122 126 129 130 132 138 139 140 161 166 168 191 217',
  440: '1 2 7 19 25 34 41 43 47 49 50 52 59 70 75 80 81 82 85 103 114 117 120 130 168 171 178',
  441: '7 18 25 27 47 49 50 60 70 85 87 97 103 140',
  442: '6 7 16 17 18 25 29 30 34 36 41 42 47 49 50 54 62 66 70 85 87 92 94 98 103 107 109 114 120 129 130 140 151 152 161 163 171 175 177 195 198 199 202 224',
  443: '1 6 7 8 9 25 28 31 32 35 36 44 47 49 50 51 55 57 61 66 70 78 85 86 88 99 103 115 116 125 130 133 141 149 150 156 169 171 176 200 204 215 226',
  444: '1 6 7 8 9 25 27 28 31 32 35 36 44 47 49 50 51 55 57 61 66 70 78 85 86 88 99 101 103 108 115 116 125 130 133 141 149 150 156 169 171 176 200 204 215 222 226',
  445: '1 6 7 8 9 25 27 28 31 32 35 36 43 44 47 49 50 51 55 57 58 61 66 70 78 83 84 85 86 88 90 99 101 103 108 110 115 116 123 125 130 133 141 149 150 152 156 163 169 171 176 200 204 215 222 226',
  446: '1 2 5 7 20 22 25 28 34 36 43 47 49 50 51 55 58 59 66 67 68 69 70 71 80 84 85 86 102 103 108 114 117 122 123 125 126 128 130 135 141 143 149 152 166 168 171 191 192 204 224',
  447: '1 4 7 12 20 25 27 28 31 32 36 39 43 47 49 50 55 58 59 61 64 68 69 70 73 83 85 86 88 103 108 130 134 140 149 158 167 171 184 192 203 213 229',
  448: '1 4 6 7 11 12 20 25 27 28 31 32 36 39 43 47 49 50 55 58 59 61 64 66 68 69 70 73 80 83 85 86 88 93 94 103 104 108 112 114 115 120 129 130 134 140 149 150 152 158 163 167 170 171 172 184 192 203 213 223 229',
  449: '1 5 7 8 9 10 25 28 35 36 47 49 51 55 66 70 84 85 86 89 103 108 116 128 130 133 149 150 171 172 176 186 204 209 215 224',
  450: '1 5 7 8 9 10 25 28 35 36 47 49 51 55 66 70 84 85 86 89 99 103 108 116 117 121 128 130 133 149 150 152 163 171 172 176 186 204 209 215 224 225',
  451: '4 6 7 18 25 36 43 45 47 49 50 55 57 58 70 83 85 87 88 91 94 103 105 108 114 148 162',
  452: '4 6 7 8 9 10 18 25 28 30 36 43 45 47 49 50 55 57 58 70 83 84 85 86 87 88 91 94 95 103 104 105 108 114 148 149 152 162 163 176 221',
  453: '1 5 6 7 12 13 18 22 25 27 28 34 35 36 39 43 45 47 49 50 55 58 61 62 64 68 69 70 73 83 85 86 87 102 103 105 114 122 130 132 134 140 148 149 158 171 175 177 181 183 184 192 199 213 214 229',
  454: '1 5 6 7 12 13 18 22 25 27 28 34 35 36 39 43 45 47 49 50 55 58 61 62 64 68 69 70 73 83 85 86 87 88 94 102 103 105 114 122 130 132 134 140 148 149 150 152 158 163 167 171 175 177 181 183 184 192 199 213 214 221 229',
  455: '7 18 25 43 47 49 56 70 81 85 88 103 111 119 148 152 163 168',
  456: '1 2 4 7 11 14 16 17 18 22 25 32 34 47 50 60 70 77 79 85 103 113 123 130 135 142 143 171 196 203 208 227',
  457: '1 2 4 7 11 14 16 17 18 22 25 32 34 40 47 50 60 65 70 77 79 85 103 113 122 123 130 135 142 143 152 163 171 196 203 208 227',
  458: '4 7 14 25 28 32 34 47 50 65 70 77 85 86 103 123 128 130 135 142 143 149 188 208',
  459: '1 5 7 11 20 22 25 33 34 46 47 50 52 56 66 69 70 71 81 85 88 103 111 119 124 130 135 143 159 168 171 187 193 194 204 224',
  460: '1 5 6 7 11 12 20 22 25 28 33 34 36 43 46 47 50 52 56 58 66 69 70 71 81 84 85 86 88 89 103 111 119 124 130 133 135 143 149 152 156 158 159 163 168 171 187 192 193 194 204 224 225',
  461: '1 3 4 6 7 11 12 18 20 22 25 27 30 31 32 34 39 43 46 47 49 50 52 55 57 58 61 62 69 70 80 83 85 87 88 94 103 105 114 123 124 129 130 132 134 135 140 143 152 158 163 171 177 181 187 192 199 212 221 229',
  462: '1 7 17 23 25 32 47 48 49 50 51 66 70 72 74 75 82 85 89 93 96 99 103 104 121 126 130 136 147 152 163 166 170 171 173 178 180 204 210 211 223 225',
  463: '7 18 25 28 34 36 43 47 49 50 51 55 58 59 66 67 68 69 70 84 85 86 88 89 103 114 123 125 126 128 130 135 141 142 143 149 152 158 163 166 168 180 208 209',
  464: '1 5 6 7 8 9 10 18 25 28 31 34 35 36 43 44 46 47 49 50 51 53 55 58 61 66 67 68 69 70 76 83 84 85 86 88 89 93 99 103 104 106 108 115 116 121 123 125 126 130 133 134 135 141 142 143 149 150 152 156 158 163 166 171 172 179 186 189 191 192 204 205 207 210 215 220 222 224',
  465: '7 18 25 28 36 43 47 49 56 58 66 70 71 74 81 83 84 85 86 88 103 111 119 128 137 148 149 152 158 159 163 168 190',
  466: '1 7 12 18 20 23 25 28 32 36 39 43 47 48 50 55 58 64 66 67 68 69 70 72 74 75 80 82 84 85 86 87 96 103 120 125 126 130 136 147 149 152 158 163 166 171 173 181 191 192 193 204 210 211 223',
  467: '1 6 7 12 13 17 18 24 25 28 36 38 39 43 47 49 58 66 67 68 70 80 83 84 85 86 87 103 107 117 118 120 125 126 130 141 149 152 157 158 163 165 168 171 172 181 189 191 192 193 195 204 207 215 224',
  468: '2 7 25 32 33 37 41 43 47 49 50 53 54 58 59 65 66 70 73 74 75 79 80 81 82 85 92 97 103 109 112 114 117 118 120 122 125 127 128 130 132 140 141 152 163 168 191 217',
  469: '1 6 7 15 18 21 25 27 32 40 47 49 60 65 70 85 88 95 103 108 111 113 114 120 134 152 162 163 168 171 182 185 191 197 203 204 219 228',
  470: '1 2 3 5 7 20 25 27 32 33 35 41 47 49 50 55 56 66 70 71 81 85 88 103 105 111 114 117 119 129 130 132 152 159 163 168 171 172 181 190 193 194 204 224 227',
  471: '1 2 3 5 7 10 11 20 22 25 32 34 35 41 46 47 49 50 52 55 66 70 85 103 114 117 129 130 132 135 143 152 163 171 172 174 178 187 193 204 212 224 227',
  472: '1 4 5 6 7 8 9 10 14 15 18 25 26 27 28 31 32 35 36 43 45 47 49 50 51 57 58 60 63 70 83 85 86 87 88 90 91 94 102 103 105 108 113 116 132 133 148 149 150 152 163 171 175 176 181 185 186 197 200 204 219 221 222',
  473: '1 2 5 6 7 10 20 25 28 34 35 36 46 47 50 51 52 55 66 70 74 76 84 85 86 89 99 103 116 121 128 133 134 135 143 149 150 152 163 171 172 174 176 179 181 186 187 204 205 221 224 225',
  474: '1 4 7 16 18 23 25 32 34 47 49 50 54 59 62 70 82 85 94 96 103 109 114 120 126 135 140 143 152 161 163 166 168 171 173 178 191 204 211',
  475: '1 2 4 7 12 16 17 18 19 23 25 27 28 29 32 33 34 36 37 39 41 42 43 47 49 50 54 57 58 59 61 64 65 66 67 68 69 70 73 74 75 79 80 81 82 83 85 86 87 88 92 98 103 105 107 109 112 114 117 119 120 122 126 129 130 134 138 139 149 150 152 158 161 163 167 171 181 184 190 192 202 203 212 213 217 218 221 227 229',
  476: '1 7 25 28 36 47 48 49 51 66 67 68 69 70 76 79 82 84 85 86 87 89 93 99 101 103 104 116 121 126 130 133 149 150 152 163 166 170 171 176 178 179 186 202 204 210 220 223 224 225',
  477: '7 17 18 23 25 29 32 34 36 42 43 47 49 50 58 66 67 68 69 70 80 85 86 87 92 94 95 98 103 107 109 114 120 129 130 135 143 149 151 152 158 161 163 171 174 177 178 192 198 202 203 217 219 224 225',
  478: '1 2 3 6 7 10 11 17 20 22 25 29 34 37 42 43 46 47 50 52 66 69 70 74 75 82 85 87 90 92 103 107 108 109 114 120 124 126 130 135 143 152 163 166 171 174 177 187 193 198 202 203 212 224',
  479: '7 17 18 23 25 29 32 41 42 47 48 49 50 62 70 72 74 75 82 85 94 96 103 107 109 114 117 126 130 136 140 166 171 173 177 191 198 202 211',
  480: '5 7 11 14 16 17 23 25 32 37 41 43 47 49 50 51 54 59 60 62 67 68 69 70 73 74 75 79 80 81 82 85 92 98 103 109 111 114 116 119 120 122 126 127 128 129 130 132 140 152 161 163 166 168 171 181 202 203 217 218 228',
  481: '2 7 11 14 16 17 23 25 32 37 41 43 47 49 50 51 54 59 60 67 68 69 70 73 74 75 79 80 81 82 85 92 98 103 109 114 116 119 120 122 126 127 129 130 132 135 140 143 152 161 163 166 171 181 202 203 204 217 218 228',
  482: '5 7 11 14 16 23 25 32 37 41 43 47 49 50 51 54 59 60 67 68 69 70 73 74 75 79 80 81 82 85 87 92 98 103 109 114 116 119 120 122 125 126 127 129 130 132 140 141 152 161 163 166 171 181 191 203 204 205 217 218',
  483: '1 6 7 25 28 31 32 36 44 47 49 50 51 58 61 64 66 70 78 82 84 85 86 89 93 99 101 103 104 109 112 115 116 117 121 125 126 133 135 141 143 149 150 152 156 157 158 161 163 166 169 170 171 172 178 200 203 222 223',
  484: '1 6 7 11 22 25 27 28 32 34 36 43 44 46 47 49 50 51 52 58 61 64 66 70 77 78 82 84 85 86 89 101 103 109 110 112 115 117 121 123 125 126 133 135 141 142 143 149 150 152 156 158 161 163 166 169 171 172 178 197 200 203 208 222',
  485: '1 6 7 8 21 24 25 28 31 36 38 47 49 51 55 66 70 76 84 85 86 87 89 93 94 99 101 103 104 107 108 115 116 118 121 125 133 141 149 150 152 157 163 165 168 170 171 185 189 195 215 223 225',
  486: '7 17 25 28 34 36 43 46 47 49 50 58 59 66 67 68 69 70 73 82 84 85 86 89 99 103 121 126 133 149 150 152 158 163 166 171 178 179 181 186 189 192 204 225',
  487: '1 6 7 17 25 28 29 32 34 44 47 49 50 61 66 70 78 82 85 94 97 99 103 107 112 114 115 117 119 120 126 129 133 149 150 151 152 156 163 166 169 171 172 177 178 197 198 202 219 222 224',
  488: '5 6 7 16 17 23 25 32 34 41 47 49 50 54 59 66 70 74 75 79 81 82 85 98 101 103 109 114 119 120 126 129 130 135 138 152 161 163 166 168 171 178 203 217 218',
  489: '2 7 11 19 22 25 32 34 43 47 50 59 60 70 77 79 81 85 103 110 123 130 132 135 142 143 171 174 181 188 193 196 203 208 227',
  490: '2 3 5 7 11 16 19 22 25 32 34 41 43 47 50 59 60 70 74 75 77 79 81 85 98 103 110 114 119 120 123 129 130 132 135 142 143 152 163 171 174 181 188 193 196 203 208 227',
  491: '6 7 17 18 23 25 29 30 32 34 36 42 43 47 49 50 54 58 61 62 70 73 82 83 85 86 87 88 94 103 105 107 109 114 120 129 135 140 143 148 152 158 163 166 171 174 177 181 192 199 203 221 224',
  492: '1 7 19 20 25 32 33 40 47 49 56 59 65 70 71 79 81 85 88 103 111 113 119 120 127 132 133 137 152 159 163 168 171 194 203 204 205 206',
  493: '1 4 6 7 11 13 17 20 22 23 25 28 29 30 32 33 34 36 41 44 46 47 49 50 51 54 56 58 59 61 62 64 65 66 70 74 75 77 78 79 81 82 83 84 85 86 87 88 89 92 93 94 97 99 100 101 102 103 104 105 107 109 110 111 112 113 114 115 116 117 118 119 120 121 123 125 126 129 133 135 136 137 138 139 141 142 143 147 148 149 150 151 152 156 157 158 160 161 162 163 165 166 168 169 170 171 172 178 203 204 210 215 217 220',
  494: '7 24 25 32 41 43 47 49 54 58 59 60 67 68 70 75 79 81 82 85 87 98 103 107 109 114 118 119 120 122 125 126 130 132 134 141 147 152 157 158 161 163 165 166 168 191 217',
  495: '1 7 20 25 27 32 33 47 49 56 70 71 74 75 81 85 87 88 103 111 119 129 130 137 146 159 168 171 181 194 204 206',
  496: '1 7 20 25 27 32 33 47 49 56 70 71 74 75 81 85 87 88 103 111 119 129 130 137 146 159 168 171 181 194 204 206',
  497: '1 6 7 20 25 27 32 33 44 47 49 56 66 70 71 74 75 81 85 87 88 103 111 115 119 129 130 137 146 152 155 156 159 163 168 171 181 194 200 204 206 222',
  498: '1 5 7 20 24 25 36 38 47 49 55 59 66 67 70 81 84 85 87 103 107 118 121 125 130 141 144 147 157 165 168 171 172 180 189 204 205 207 224',
  499: '1 5 6 7 12 20 24 25 28 36 38 39 43 47 49 55 58 59 64 66 67 68 70 73 81 83 84 85 86 87 103 107 118 121 125 130 134 141 144 147 150 157 158 165 167 168 171 172 180 181 186 189 192 204 205 207 213 224',
  500: '1 5 6 7 12 20 24 25 28 36 38 39 43 47 49 55 58 59 64 66 67 68 70 73 81 83 84 85 86 87 89 99 103 107 118 121 125 130 134 141 144 147 149 150 152 153 157 158 163 165 167 168 171 172 179 180 181 186 188 189 192 204 205 207 213 224 225',
  501: '1 7 11 18 22 25 27 32 34 43 46 47 50 52 55 57 65 70 77 81 85 87 88 103 105 110 122 123 130 135 142 143 145 171 181 196 208',
  502: '1 7 11 18 22 25 27 32 34 43 46 47 50 52 55 57 58 65 70 77 81 85 87 88 103 105 110 122 123 130 135 142 143 145 171 181 184 196 208',
  503: '1 6 7 11 18 22 25 27 28 32 34 43 46 47 50 52 53 55 57 58 65 66 70 77 81 85 87 88 103 105 106 110 122 123 130 135 142 143 145 152 154 163 171 181 184 196 208 229',
  504: '7 25 43 49 50 70 81 85 88 103 114 126 175',
  505: '7 25 43 49 50 70 75 81 82 85 88 103 114 125 126 152 158 163 166 175 203',
  506: '2 7 8 9 10 25 30 36 47 49 50 55 63 70 82 85 103 108 114 117 126 127 130 134 147 152 191',
  507: '2 7 8 9 10 25 30 36 47 49 50 55 63 70 82 85 103 108 114 117 123 126 127 130 134 147 152 191',
  508: '2 7 8 9 10 25 30 36 47 49 50 55 63 70 82 84 85 99 103 108 114 117 123 126 127 130 134 147 152 163 166 191',
  509: '2 3 7 18 25 30 32 47 49 50 60 61 62 70 71 81 82 85 87 94 102 103 109 114 117 122 127 132 140',
  510: '2 3 7 18 25 30 32 47 49 50 60 61 62 70 71 81 82 85 87 94 102 103 109 114 117 122 127 132 140 152 163 221',
  511: '7 14 18 25 36 39 43 49 61 70 81 85 87 103 119 168 175',
  512: '7 14 18 25 36 39 43 49 58 61 70 81 85 86 87 103 119 152 158 163 168 175',
  513: '7 14 18 25 36 38 39 43 49 61 70 81 85 87 103 107 125 141 157 168 175',
  514: '7 14 18 25 36 38 39 43 49 58 61 70 81 85 86 87 103 107 125 141 152 157 158 163 168 175',
  515: '7 14 18 25 36 39 43 50 61 70 77 81 85 87 103 123 135 143 175 188',
  516: '7 14 18 25 36 39 43 50 58 61 70 77 81 85 86 87 103 123 135 143 152 158 163 175 188',
  517: '7 25 32 36 41 47 50 54 59 70 74 75 79 82 85 86 92 98 103 109 114 119 120 128 129 130 161 180 217',
  518: '7 25 32 36 41 47 50 54 59 70 74 75 79 82 85 86 92 98 103 109 114 119 120 128 129 130 138 152 161 163 180 217',
  519: '4 7 25 32 47 49 50 60 65 70 85 87 97 103 118 191',
  520: '4 7 25 32 47 49 50 60 65 70 85 87 97 103 118 191',
  521: '4 7 25 32 47 49 50 60 65 70 85 87 97 103 118 152 160 163 164 191',
  522: '1 4 7 12 20 23 25 32 38 47 48 49 50 53 66 70 72 75 82 85 96 103 126 130 132 136 147 166 171 173 191 204 205 210 211',
  523: '1 4 7 12 20 23 25 28 32 38 47 48 49 50 53 66 70 72 75 82 85 87 96 103 126 130 132 136 147 152 157 163 166 171 172 173 186 191 204 205 210 211',
  524: '7 25 28 36 47 51 70 76 85 86 89 93 103 104 116 121 133 149 150 176',
  525: '7 25 28 36 47 51 70 76 84 85 86 89 93 101 103 104 116 121 133 149 150 176',
  526: '7 25 28 36 47 51 70 76 84 85 86 89 93 99 101 103 104 116 121 133 149 150 152 163 168 176 193 221',
  527: '2 3 7 14 18 25 32 41 47 50 54 59 60 65 70 74 75 82 85 87 92 97 98 103 109 111 114 118 119 120 128 129 130 132 140 161 180 191 217',
  528: '2 3 7 14 18 25 32 41 47 50 54 59 60 63 65 70 74 75 82 85 87 92 97 98 103 109 111 114 118 119 120 128 129 130 132 140 152 161 163 180 191 217',
  529: '1 5 7 25 27 28 31 35 36 43 47 49 51 55 58 61 70 83 84 85 86 88 103 104 105 106 116 130 133 149 171 176 186 204 215 223 224',
  530: '1 5 6 7 25 27 28 31 35 36 43 47 49 51 53 55 58 61 66 70 76 83 84 85 86 88 99 103 104 105 106 116 130 133 149 152 158 163 170 171 176 186 204 215 221 223 224',
  531: '7 12 25 34 37 43 47 49 50 54 55 59 66 67 68 69 70 73 74 75 79 81 82 84 85 98 103 114 117 120 122 123 125 126 128 129 130 135 139 141 143 147 152 161 163 166 168 191 221',
  532: '1 6 7 12 18 25 36 39 43 47 49 50 55 58 64 67 68 69 70 73 81 83 85 86 87 103 130 134 150 158 167 171 179 181 192 204 213 224',
  533: '1 6 7 12 18 25 36 39 43 47 49 50 55 58 64 67 68 69 70 73 81 83 85 86 87 103 130 134 150 158 167 171 179 181 186 192 204 213 224',
  534: '1 6 7 12 18 25 28 36 39 43 47 49 50 55 58 64 66 67 68 69 70 73 76 81 83 84 85 86 87 103 130 134 149 150 152 158 163 167 171 179 181 186 192 204 213 224 225 229',
  535: '7 25 34 35 47 50 70 85 103 117 123 133 142 148 188 191 193 209 214',
  536: '7 25 28 34 35 47 50 70 85 103 116 117 123 133 142 148 188 191 193 209 214',
  537: '7 12 25 28 34 35 36 43 45 47 50 55 58 69 70 73 81 83 84 85 86 103 110 116 117 123 133 142 148 149 152 158 163 188 191 193 209 214',
  538: '6 7 12 25 28 36 39 43 47 49 50 55 58 59 64 66 67 68 69 70 81 83 84 85 86 87 103 130 134 149 150 152 158',
  539: '6 7 12 25 28 36 39 43 47 49 50 55 58 59 64 67 68 69 70 81 83 85 86 87 103 130 134 149 150 152 158 167 221',
  540: '1 2 7 15 20 21 25 33 47 49 50 70 71 81 85 103 104 111 119 132 137 162 168 171 182 185 194 211 219',
  541: '1 2 7 15 20 21 25 33 47 49 50 70 71 75 81 85 103 104 111 119 132 137 162 168 171 182 185 194 211 219',
  542: '1 2 4 7 12 15 20 21 25 33 47 49 50 56 57 61 65 70 71 74 75 81 83 85 88 103 104 105 111 119 129 130 131 132 137 152 159 162 163 168 171 181 182 185 194 211 212 219 221',
  543: '4 7 25 29 45 47 49 70 83 85 90 91 103 104 148 168 180',
  544: '4 7 25 29 45 47 49 70 83 85 90 91 103 104 148 168 180',
  545: '4 7 25 28 29 36 45 47 49 53 55 70 83 84 85 86 88 90 91 103 104 105 132 148 149 152 163 168 180 221',
  546: '2 3 7 25 32 47 49 70 71 79 81 85 87 103 111 119 122 130 137 139 168 171 194 205',
  547: '2 3 7 18 25 32 43 47 49 60 70 71 75 79 81 85 87 103 111 113 114 119 120 122 127 130 137 139 152 160 161 163 168 171 194 205',
  548: '2 7 20 25 33 47 49 56 70 71 81 85 103 111 119 122 130 131 159 168 171 194',
  549: '2 7 20 25 33 47 49 56 70 71 75 81 85 88 103 111 119 122 130 131 137 152 159 163 168 171 190 193 194 203 206 227',
  550: '1 4 6 7 10 11 22 25 32 34 35 47 50 52 59 63 70 77 85 87 103 108 110 123 134 135 142 143 152 163 171 196 200 204 205 208 209',
  551: '1 5 6 7 8 9 18 25 28 30 35 36 43 47 51 55 58 61 62 66 70 81 84 85 86 87 94 103 108 116 130 133 148 149 150 171 172 176 177 199 204 215 219 224',
  552: '1 5 6 7 8 9 12 18 25 27 28 30 35 36 39 43 44 47 51 55 58 61 62 66 70 78 81 84 85 86 87 94 103 108 116 130 133 148 149 150 171 172 176 177 181 192 199 200 204 205 215 219 222 224',
  553: '1 5 6 7 8 9 12 18 25 27 28 30 35 36 39 43 44 47 51 55 58 61 62 64 66 70 78 81 84 85 86 87 94 102 103 108 115 116 130 133 148 149 150 152 156 158 163 167 171 172 176 177 179 181 186 192 199 200 204 205 215 219 221 222 224',
  554: '7 8 18 24 25 36 43 47 49 55 58 59 60 67 70 81 85 86 87 103 107 118 122 125 141 157 165 168 180 191',
  555: '7 8 18 24 25 28 36 43 47 49 55 58 59 60 64 66 67 70 81 85 86 87 89 99 103 104 107 109 118 120 122 125 134 141 149 150 152 157 158 163 165 168 180 191 217',
  556: '7 25 47 49 50 56 70 71 73 81 83 85 90 103 111 117 119 130 137 159 168 191 193 221',
  557: '7 25 28 36 47 51 55 61 70 76 83 85 86 88 90 103 104 105 116 149 150 168 176',
  558: '7 25 28 36 47 51 55 61 70 76 83 84 85 86 88 89 90 103 104 105 116 121 149 150 152 163 168 176 190',
  559: '1 3 6 7 12 13 18 20 25 30 36 39 43 44 47 49 50 55 58 59 62 64 67 68 69 70 73 78 81 83 85 86 87 94 99 100 103 104 108 115 122 128 130 148 150 158 167 171 172 179 181 183 191 192 199 204 205 213 221 224 229',
  560: '1 3 6 7 12 13 18 20 25 30 36 39 43 44 47 49 50 55 58 59 62 64 66 67 68 69 70 73 78 80 81 83 85 86 87 88 94 99 100 103 104 108 115 122 128 130 134 148 150 152 156 158 163 167 171 172 177 179 181 183 191 192 199 204 205 213 221 224 229',
  561: '7 18 25 32 34 41 47 50 54 59 65 70 74 75 79 82 85 92 93 94 97 98 103 109 114 118 119 120 129 135 152 161 163 168 217',
  562: '3 7 18 25 29 47 50 59 70 85 91 92 94 98 103 104 107 109 114 119 120 129 140 161',
  563: '3 6 7 18 25 29 47 50 59 61 70 81 85 89 91 92 94 98 103 104 107 109 114 119 120 129 140 151 152 161 163',
  564: '7 25 28 34 35 36 47 50 51 55 59 66 70 76 77 85 86 103 104 108 110 116 123 133 135 142 143 149 150 188 208 209',
  565: '7 12 25 28 34 35 36 47 50 51 55 59 66 70 76 77 85 86 99 103 104 108 110 116 123 133 135 142 143 149 150 152 158 163 188 208 209',
  566: '4 6 7 14 25 28 32 36 47 51 55 59 60 61 70 76 78 85 86 87 103 104 108 115 116 118 133 149 150 191',
  567: '4 6 7 14 25 28 32 36 47 51 55 59 60 61 65 70 76 78 85 86 87 97 103 104 108 115 116 118 133 149 150 152 156 158 163 191',
  568: '7 18 25 45 47 49 50 70 71 73 76 85 90 91 94 102 103 111 128 148 214',
  569: '7 18 25 43 45 47 49 50 66 70 71 73 76 84 85 89 90 91 94 102 103 111 120 126 128 148 152 158 163 168 214',
  570: '1 3 4 6 7 17 18 25 29 30 32 42 43 47 49 50 55 60 61 62 70 81 85 87 88 92 94 103 109 114 117 122 129 130 140 148 171 172 177 181 195 199 202 203 219',
  571: '1 3 4 6 7 12 17 18 25 27 29 30 32 39 42 43 47 49 50 55 58 60 61 62 66 70 81 85 87 88 92 94 103 108 109 114 117 120 122 125 129 130 140 148 152 158 163 171 172 175 177 181 195 199 202 203 219 221',
  572: '1 2 3 5 7 18 20 22 25 32 43 47 49 50 55 56 60 70 71 79 81 82 85 102 103 117 122 126 127 129 130 132 171 181 183 191 205 212 227',
  573: '1 2 3 5 7 18 20 22 25 32 43 47 49 50 55 56 60 70 71 75 76 79 81 82 85 102 103 117 122 124 126 127 129 130 132 152 158 163 166 171 181 183 191 204 205 212 227',
  574: '2 3 7 16 18 25 32 36 41 43 47 50 54 59 62 70 74 75 81 82 85 86 87 92 94 98 103 109 114 119 120 126 129 130 138 140 161 171 178 203 217 218 228',
  575: '2 3 7 16 18 25 32 36 41 43 47 50 54 59 62 70 74 75 80 81 82 85 86 87 92 94 98 103 109 114 119 120 126 129 130 138 140 161 171 178 203 217 218 228',
  576: '2 3 7 16 18 25 32 36 39 41 43 47 50 54 58 59 62 66 70 74 75 80 81 82 85 86 87 92 94 98 103 109 114 119 120 126 129 130 138 140 152 158 161 163 171 178 203 217 218 228',
  577: '2 7 16 17 25 32 36 41 42 47 49 50 54 59 70 74 75 82 85 86 92 93 98 103 104 109 114 119 120 122 129 130 138 161 166 171 178 180 202 203 205 217 218',
  578: '2 7 16 17 25 32 36 41 42 47 49 50 54 59 70 74 75 82 85 86 92 93 98 103 104 109 114 119 120 122 129 130 138 161 166 171 178 180 202 203 205 217 218',
  579: '2 7 16 17 25 32 36 41 42 43 47 49 50 54 59 66 67 68 69 70 73 74 75 81 82 85 86 92 93 98 103 104 109 114 119 120 122 129 130 138 152 158 161 163 166 171 178 180 181 192 202 203 205 217 218 228',
  580: '7 11 19 20 22 25 27 32 34 40 47 50 65 70 85 97 103 110 113 123 130 135 160 164 171 204 205 208 216',
  581: '7 11 14 19 20 22 25 27 32 34 40 47 50 65 70 85 97 103 110 113 123 130 135 142 152 160 163 164 171 181 193 196 204 205 208 216 227',
  582: '7 25 34 46 47 50 70 75 85 87 92 93 103 104 117 135 143 187 191',
  583: '7 25 34 46 47 50 70 75 85 87 92 93 103 104 117 135 143 187 191',
  584: '7 25 34 46 47 50 70 75 85 87 92 93 103 104 117 135 143 152 163 187 191 193',
  585: '1 2 3 4 7 20 25 28 33 47 49 50 55 56 59 66 70 71 75 81 82 85 103 111 114 119 127 130 132 137 147 159 168 171 194 204 205',
  586: '1 2 3 4 7 20 25 28 33 47 49 50 53 55 56 59 66 70 71 75 81 82 84 85 88 103 111 114 119 127 130 132 137 147 152 159 163 168 171 186 194 204 205 206 221 224',
  587: '2 4 7 14 25 32 43 47 48 50 60 65 70 72 75 82 85 87 96 103 119 122 126 130 132 147 166 168 211',
  588: '6 7 25 47 50 57 70 83 85 88 103 104 105 106 111 119 122 162',
  589: '4 6 7 25 47 50 53 57 70 83 85 87 88 99 103 104 105 106 111 119 122 134 152 158 162 163 167',
  590: '7 25 33 45 47 49 50 56 62 66 70 71 81 85 103 111 119 131 137 148 159 168 171 175',
  591: '6 7 25 29 33 45 47 49 50 56 62 66 70 71 81 84 85 103 111 119 131 137 148 152 159 163 168 171 175',
  592: '7 25 29 34 47 50 70 77 79 85 87 92 94 103 107 109 111 114 119 120 123 135 142 143 148 161 188 208 214',
  593: '7 25 29 34 47 50 70 77 79 85 87 92 94 103 107 109 111 114 119 120 123 135 142 143 148 152 161 163 188 208 209 214',
  594: '1 7 11 14 22 25 34 47 50 52 59 66 70 75 77 85 98 103 110 114 120 123 127 129 130 132 135 139 142 143 152 163 171 188 196 200 202 208 227',
  595: '4 7 15 18 21 23 25 32 47 48 50 70 72 75 82 83 85 95 103 105 111 119 126 130 147 162 166 171 182 185 211 219',
  596: '4 7 15 18 21 23 25 32 47 48 50 70 72 75 82 83 85 95 103 105 111 119 126 130 147 152 162 163 166 171 173 182 185 211 219 221',
  597: '7 25 47 49 56 70 71 82 83 85 90 93 99 103 104 111 116 119 126 168 180',
  598: '7 25 28 47 49 51 56 61 70 71 81 82 83 85 88 89 90 93 99 103 104 111 116 119 121 126 152 163 166 168 180',
  599: '7 25 47 48 51 70 82 85 93 101 103 104 126 147 163 191',
  600: '7 25 47 48 51 70 82 85 93 101 103 104 126 147 163 191',
  601: '7 25 47 48 51 70 82 85 93 101 103 104 126 136 147 152 161 163 166 191',
  602: '23 82 171 173 181',
  603: '1 6 7 9 13 14 23 25 47 48 50 60 66 70 72 75 82 85 93 96 103 108 111 126 136 147 166 171 173 181 183 185 211 221',
  604: '1 6 7 9 13 14 17 23 25 28 29 32 36 44 47 48 49 50 58 59 60 64 66 67 68 70 72 73 75 78 81 82 84 85 86 89 93 96 103 108 110 111 115 121 125 126 136 147 152 156 163 166 167 171 173 181 183 185 192 210 211 221',
  605: '4 7 18 25 36 41 47 50 54 59 70 74 75 82 85 86 92 94 98 103 109 114 119 120 126 129 140 161 191',
  606: '4 7 18 25 36 41 47 50 54 59 70 74 75 82 85 86 92 93 94 98 103 109 114 119 120 126 129 138 140 152 161 163 191 217',
  607: '7 17 18 24 25 29 38 42 47 49 70 85 87 92 94 103 107 109 114 118 119 120 125 129 141 157 161 165 168 171 174 177 195 198 202 203 207 219 224',
  608: '7 17 18 24 25 29 38 42 47 49 70 85 87 92 94 103 107 109 114 118 119 120 125 129 141 157 161 165 168 171 174 177 195 198 199 202 203 207 219 224',
  609: '7 17 18 20 24 25 29 38 42 47 49 70 85 87 92 94 103 107 109 114 118 119 120 125 129 141 152 157 161 163 165 168 171 174 177 195 198 199 202 203 207 219 224',
  610: '1 6 7 20 25 27 28 30 32 36 43 44 47 49 50 55 57 58 61 70 78 83 84 85 87 88 99 100 103 105 108 115 123 134 152 156 169 171 172 200 204 205 222 226',
  611: '1 6 7 12 20 25 27 28 30 32 36 43 44 47 49 50 55 57 58 61 70 78 83 84 85 87 88 99 100 103 105 108 115 123 134 152 156 169 171 172 200 204 205 222 226',
  612: '1 6 7 12 20 25 27 28 30 32 36 39 43 44 47 49 50 55 57 58 61 66 70 78 81 83 84 85 86 87 88 99 100 103 105 108 115 123 134 149 152 156 158 163 167 169 171 172 200 204 205 222 226',
  613: '1 2 5 7 10 11 12 18 20 22 25 27 28 30 31 34 35 36 43 46 47 50 52 55 61 66 69 70 81 85 86 87 89 103 105 108 110 121 122 123 127 135 143 171 187 192 205',
  614: '1 2 5 6 7 10 11 12 18 20 22 25 27 28 30 31 34 35 36 43 46 47 50 52 55 58 61 64 66 69 70 81 85 86 87 88 89 103 105 108 110 121 122 123 127 134 135 143 149 150 152 158 163 167 171 172 187 192 204 205 221 224 225',
  615: '1 6 7 11 14 17 22 25 34 46 47 50 52 66 70 74 75 83 85 93 103 104 124 135 143 152 163 168 171 174 187 212',
  616: '7 25 35 45 47 50 66 70 85 90 91 95 103 111 119 122 132 148 162',
  617: '4 7 25 32 35 45 47 50 51 60 66 70 73 85 90 91 95 103 111 119 122 132 134 148 152 158 162 163',
  618: '7 25 28 35 36 47 50 51 55 62 70 82 84 85 86 96 103 116 123 126 133 136 148 149 150 166 188 191 209 211 214',
  619: '1 4 7 12 14 20 25 27 32 36 39 43 47 49 50 55 58 60 64 70 73 81 83 85 87 88 103 112 129 130 132 134 150 158 167 171 181 192 203 213 229',
  620: '1 4 7 12 14 20 25 27 32 36 39 43 47 49 50 55 58 60 64 70 73 81 83 85 87 88 103 112 124 129 130 132 134 150 152 158 163 167 171 181 184 192 203 204 212 213 229',
  621: '6 7 8 9 25 28 30 36 43 47 49 50 55 61 66 67 68 70 78 84 85 86 87 93 94 99 102 103 108 115 116 118 123 125 148 149 152 156 158 163',
  622: '1 5 7 12 17 18 25 28 29 34 36 39 42 43 47 49 50 51 55 58 66 67 68 69 70 73 74 81 84 85 86 92 103 104 114 116 120 121 130 133 135 149 151 158 171 178 179 180 181 192 198 203 204 215 224',
  623: '1 5 7 12 17 18 23 25 28 29 34 36 39 42 43 47 49 50 51 55 58 59 66 67 68 69 70 73 74 81 84 85 86 89 92 93 97 103 104 109 114 116 120 121 126 130 133 135 149 150 151 152 158 163 167 168 171 178 179 180 181 186 189 192 198 203 204 215 224 225',
  624: '1 6 7 12 18 25 27 30 31 36 39 43 47 50 51 55 57 58 61 62 65 70 81 82 83 85 87 88 93 94 99 103 104 105 116 150 170 171 177 199 223',
  625: '1 6 7 12 18 25 27 30 31 36 39 43 47 50 51 55 57 58 61 62 65 70 81 82 83 85 87 88 93 94 99 103 104 105 116 134 150 152 158 163 170 171 177 199 221 223',
  626: '6 7 25 28 35 36 47 49 50 53 59 66 70 83 84 85 86 87 88 99 103 123 128 134 147 149 150 152 156 167 186 191 221',
  627: '1 4 6 7 14 25 27 32 36 40 47 49 50 59 60 61 64 65 66 70 85 86 97 103 113 118 130 160 164 167 171 197 204 216',
  628: '1 4 6 7 14 25 27 31 32 36 40 47 49 50 59 60 61 64 65 66 70 85 86 97 99 103 113 118 130 134 152 160 163 164 167 171 197 204 216',
  629: '1 3 6 7 18 25 30 32 36 40 47 49 50 60 62 65 70 85 87 94 97 103 104 113 114 118 140 164 171 175 177 181 191 197 199 203 204 216 221',
  630: '1 3 6 7 14 18 25 27 30 32 36 40 47 49 50 51 60 62 65 70 85 87 94 97 103 104 113 114 118 140 152 160 163 164 171 175 177 181 191 197 199 203 204 216 221',
  631: '7 12 18 24 25 36 43 47 49 50 55 61 66 67 68 70 73 84 85 87 103 107 111 118 125 128 141 152 157 158 165 168 221',
  632: '4 7 9 25 36 47 51 55 61 70 82 84 85 86 93 99 103 104 105 108 119 130 132 150 152',
  633: '1 6 7 8 9 10 18 25 30 44 47 49 50 59 66 70 82 85 87 94 103 108 115 117 133 140 156 169 171 172 177 203 226',
  634: '1 6 7 8 9 10 18 25 30 44 47 49 50 59 66 70 82 84 85 87 94 103 108 115 117 130 133 140 156 169 171 172 177 199 203 226',
  635: '1 6 7 8 9 10 14 18 24 25 28 30 36 44 47 49 50 59 60 66 70 74 82 84 85 86 87 93 94 97 100 103 108 113 115 116 117 118 123 125 130 133 140 141 142 149 150 152 156 158 163 169 171 172 177 197 199 200 203 221 222 226',
  636: '1 7 14 15 20 21 24 25 38 47 49 59 60 66 70 75 85 95 103 107 111 118 120 125 128 129 141 147 157 162 165 168 171 182 185 204 219',
  637: '1 7 14 15 20 21 24 25 38 40 47 49 50 59 60 65 66 70 75 83 85 95 97 103 107 111 113 118 120 125 128 129 141 147 152 157 160 162 163 165 168 171 182 185 197 204 219',
  638: '1 6 7 25 27 31 32 47 48 49 50 51 53 57 58 59 65 66 70 74 82 83 85 87 88 89 93 99 103 104 105 112 116 121 129 130 134 150 152 158 163 167 170 171 172 184 203 204 213 223 229',
  639: '1 6 7 25 27 28 32 36 47 51 53 57 58 59 65 66 70 74 76 83 84 85 86 87 88 99 103 105 112 116 129 130 133 134 149 150 152 158 163 167 171 172 179 186 203 204 213 229',
  640: '1 6 7 20 25 27 32 33 47 49 53 56 57 58 59 65 66 70 71 74 75 81 85 87 88 103 105 111 112 119 129 130 134 150 152 158 159 163 167 168 171 172 184 190 194 203 204 213 229',
  641: '1 4 6 7 14 18 22 25 34 40 43 47 49 50 51 52 58 60 62 64 65 66 70 80 81 85 87 94 97 103 108 113 118 120 134 140 148 152 158 160 163 171 179 181 191 193 199 214',
  642: '1 4 6 7 14 18 23 25 30 43 47 48 49 50 53 58 59 60 62 64 66 68 70 72 81 82 85 87 93 94 96 97 103 108 120 126 136 140 147 148 152 158 163 166 171 173 179 181 191 193 199 210 211 214',
  643: '1 6 7 8 24 25 32 36 38 43 44 47 49 50 59 61 66 70 74 75 78 85 86 89 92 97 100 103 107 108 113 114 115 117 118 120 125 130 133 141 150 152 156 157 158 163 165 168 169 171 172 189 193 197 200 204 215 222 226',
  644: '1 6 7 9 23 25 32 36 43 44 47 48 49 50 58 59 61 66 68 70 72 74 75 78 82 85 86 89 92 93 97 100 103 108 113 114 115 116 117 120 126 130 133 136 147 150 152 156 158 163 166 169 171 172 173 174 192 193 197 200 204 210 222 226',
  645: '1 5 6 7 25 28 35 36 43 47 49 50 51 55 58 60 64 66 70 81 84 85 86 87 88 92 97 103 108 116 120 129 133 140 148 149 150 152 156 158 163 171 176 178 179 193 214 215',
  646: '1 6 7 10 25 27 32 34 36 43 44 46 47 49 50 52 59 61 66 70 74 75 78 85 86 89 92 93 97 99 100 103 114 115 117 120 130 133 135 143 150 152 156 158 163 169 171 172 187 193 197 200 205 222 226',
  647: '1 7 11 12 20 22 25 27 32 34 47 49 50 53 57 58 65 70 74 83 85 87 88 103 105 110 112 123 129 130 132 134 142 150 152 158 163 167 171 172 184 196 202 203 204 209 213 229',
  648: '2 3 7 12 14 16 19 25 32 39 43 47 49 50 54 58 59 60 61 67 68 69 70 73 75 79 80 81 82 85 88 98 103 109 114 117 119 120 126 127 129 130 132 134 150 152 158 161 163 166 167 171 178 181 192 203 212 213 227',
  649: '7 25 32 47 59 60 61 70 74 75 82 85 93 94 95 97 99 102 103 104 105 111 119 120 125 126 135 143 152 162 163 166 168 211',
  '413-sandy': '7 18 25 28 36 47 49 50 51 55 70 85 98 103 111 114 116 120 149 152 162 163 168 203',
  '413-trash': '7 18 25 47 49 50 55 70 85 93 98 103 111 114 116 120 152 162 163 168 180 203',
};

// The other moves as TMs, from TM230 on, in the order of the types. The numbers are this game's own.
// Each one lists who can learn it: every species that learns it in any official game by level-up, TM, tutor or as an egg
// move, or whose pre-evolution does (Pokémon Showdown's data), and those that learn it by level-up here.
// Without a TM: SIGNATURE_MOVES, Struggle, and moves no Pokémon here can learn (spiritbreak).
const SIGNATURE_MOVES = ['conversion', 'conversion2', 'lovelykiss', 'ragingbull', 'kinesis', 'psystrike', 'ragefist', 'volttackle', 'bonemerang', 'transform',
  'sketch', 'aeroblast', 'sacredfire', 'milkdrink', 'chillyreception', 'twinbeam', 'hyperdrill', 'triplekick',
  'mistball', 'lusterpurge', 'originpulse', 'precipiceblades', 'dragonascent', 'doomdesire', 'psychoboost',
  'chatter', 'attackorder', 'defendorder', 'rockwrecker', 'mysticalpower', 'roaroftime', 'spacialrend', 'magmastorm', 'crushgrip', 'shadowforce',
  'lunarblessing', 'lunardance', 'takeheart', 'heartswap', 'darkvoid', 'seedflare', 'judgment',
  'vcreate', 'searingshot', 'nightdaze', 'hornleech', 'geargrind', 'shiftgear', 'gearup', 'watershuriken', 'headcharge', 'firelash', 'fierydance',
  'bleakwindstorm', 'wildboltstorm', 'sandsearstorm', 'blueflare', 'fusionflare', 'boltstrike', 'fusionbolt', 'glaciate', 'secretsword', 'relicsong',
  'technoblast', 'freezeshock', 'iceburn'];
const EXTRA_TMS = {
  acupressure: '72-73 84-85 118-119 211 213 307-308 451-454 556',
  afteryou: '35-36 43-47 79-80 143 151 173 175-176 179-182 185 191-192 194-195 199 213 218-219 241 287-289 322-324 352 427-428 438 446 468 504-508 517-518 527-528 531 535-537 548-549 556 562-563 572-573 577-579 590-591 605-606',
  bellydrum: '4-6 35-36 60-62 79-80 104-105 108 126 143 173 183-184 186 199 216-217 240 263-264 296-298 335 363-365 446 463 467 554-555',
  bind: '1-3 23-24 69-73 95 108 114 127 130 138-139 147-149 151 206 208 213 224 336 345-346 350 352 356 358 367-368 384 386 425-426 433 455 463 465 477 495-497 538 592-593 599-601 603-604 615 631',
  block: '3 74-76 79-80 89 95 102-103 112 131 143 151 158-160 185 199 205 208 232 241-242 248 289 299 306 317 321 331-332 346 348 361-362 365 376-379 382-383 389 411 423 437-438 460 463-465 473 476 478 486 500 503 524-526 532-534 538-539 553 557-558 562-565 598 622-623 629-630 638-640 645',
  copycat: '35-36 39-40 113 122 124 133-136 173-174 183-185 196-197 238 242 298 300-301 311-312 327 427-428 438-440 447-448 470-471 481 501-503 509-510 570-571',
  covet: '19-20 25-28 35-40 52-53 56-59 83 106-107 113 115 122 124-126 133-136 143 151 155-157 161-162 172-176 183-185 190 196-197 209-210 213 216-217 236-240 242 261-264 287-289 298 300-301 311-312 314-315 325-327 380 390-395 399-400 406-407 417 424 427-428 431-432 438-440 446 466-468 470-471 489-490 492 498-516 531 546-549 570-576 587 613-614 647-648',
  crushclaw: '27-28 111-112 115 155-157 215 252-257 287-289 335 347-348 461 464 529-530 604 621 627-628',
  cut: '1-6 15 19-20 27-34 43-47 50-53 69-73 83 98-99 108 112 114-115 123 127 141 149 151 152-162 182 190-192 196-197 207-208 212 214-217 227 243-245 248 251 252-257 263-264 274-275 286-292 302 304-306 315 331-332 341-342 347-348 352 357 359 371-373 375-376 380-381 383 386 387-395 399-400 402 406-407 409 416-417 424-428 431-432 434-435 443-445 451-452 454-455 461 463-465 472 475 483-484 487 491 493 495-497 501-505 509-516 529-530 540-542 545 548-553 557-558 566-567 570-571 586-589 595-596 598 604 610-614 621 624-632 638-640 643-644 646-647',
  defensecurl: '1-9 19-20 25-36 39-40 52-53 56-57 60-62 74-76 95 108 113 143 151 155-157 161-162 172-176 179-181 183-190 194-195 200 204-206 208-211 213 215-224 231-233 241-242 251 258-260 263-264 273-275 280-282 293-295 298-301 304-306 311-312 316-317 320-323 327 335 337-338 351-352 358 362-365 371-373 375-379 382-383 385 399-400 417 420-421 424 427-429 438 440 446 461 463 468 473-476 492 498-500 517-518 543-545 590-591 622-623',
  disable: '23-24 29-34 37-40 48-49 54-55 64-65 79-80 86-89 92-94 96-97 108 115-117 150 167-168 174 199 230 234 280-282 302 327 331-332 335 351-356 358 361-362 425-426 433 442 463 475 477-478 491 562-563 595-596 605-606',
  doublehit: '84-85 110 115 123 127 169 190 203 212 215 335 341-342 393-395 418-419 424 427-428 461 473 633-635',
  doubleteam: '1-9 12 15-128 130-131 133-151 152-200 203-234 236-251 252-264 267 269-359 361-373 375-386 387-400 402-411 413-414 416-493 494-601 603-649',
  echoedvoice: '1-6 21-22 25-26 29-36 39-40 50-53 77-80 84-87 104-105 113 124 131 133-136 151 152-154 161-164 172-176 179-181 186 196-197 199-200 203 231-232 238 241-242 249-251 255-260 263-264 270-272 276-282 293-295 300-301 311-312 320-323 333-334 358-359 363-365 384 393-400 402 417-419 429 431-433 440-441 468 470-471 475 483-484 487 493 498-500 509-510 519-521 531 535-537 572-573 585-586 605-606 613-614 635 643-644 646 648',
  explosion: '74-76 81-82 88-95 100-103 109-110 151 185 204-205 208 211 219 222 273-275 299 316-317 323-324 337-338 343-344 362 375-379 425-426 434-435 437-438 462-463 476 482 485 524-526 568-569 577-579 582-584 597-598 615 645 649',
  extremespeed: '59 147-149 243-245 263-264 384 386 448 468 493',
  fakeout: '7-9 25-26 52-53 86-87 106-107 115 122 124 172 190 215 225 236-238 271-272 274-275 296-297 300-302 307-308 327 352 390-392 424 427-428 431-432 439 453-454 461 509-510 559-560 574-576 619-620',
  feint: '25-26 52-53 83 106-107 123 125 127 141 193 207 212 214-215 227-229 236-237 239 255-257 286 296-297 302 307-308 319 328-330 335-336 352 359 391-392 434-435 447-448 453-454 461 466 469 472 475 522-523 616-617 619-620',
  flail: '7-9 25-28 37-38 43-47 52-53 74-76 83-85 95 98-99 114 116-119 127 129-130 133-136 140-141 143 152-154 158-160 170-172 182 185 196-197 204-206 208 211 214 220-224 230-232 263-264 270-272 287-292 324 327-330 335 339-340 349-350 369-370 393-395 413 417 427-428 431-432 438 446 456-457 465 470-471 473 480 504-505 535-537 540-542 550 557-558 564-565 572-573 588-589 613-614 618 632',
  focusenergy: '15 19-22 29-34 56-57 66-68 83 104-107 115-117 123 126-128 133-136 151 161-162 168 196-197 212 216-217 223-224 230-232 236-237 240 246-248 255-257 276-277 288-289 296-297 318-319 322-323 328-330 359 371-373 390-392 402 408-411 425-426 434-435 448 467 470-471 494 501-505 519-521 532-534 538-539 551-555 610-612 619-620 626 633-635',
  followme: '35-36 125-126 161-162 175-176 239-240 385 417 447-448 466-468',
  furyattack: '15 21-22 32-34 78 83-85 111-112 118-119 127 214 221 227 232 333-334 393-398 441 464 473 588-589 626-630',
  furyswipes: '4-6 19-20 27-31 46-47 50-57 155-157 161-162 167-168 190 215-217 264 271-272 288-292 300-302 335 352 390-392 399-400 416 418-419 424 431-432 434-435 461 509-516 529-530 570-571 613-614 619-620 631',
  glare: '23-24 206 336 495-497 621',
  growl: '1-6 21-22 25-26 29-31 35-36 50-53 77-80 84-87 104-105 113 115 131 133-136 152-154 161-164 172 175-176 179-181 187-189 196-197 199-200 203 209-210 231-232 241-242 255-260 263-264 270-272 276-282 300-301 303 311-312 320-323 325-326 333-334 358 363-365 393-402 417-419 429 431-433 441 468 470-471 475 509-510 519-521 531 535-537 572-573 585-586 605-606 613-614',
  growth: '1-3 43-47 69-71 103 114 182 191-192 273-275 285-286 314-315 322-323 331-332 357 387-389 406-407 413 420-421 455 459-460 465 492 495-497 546-549 556 590-591',
  guillotine: '98-99 127 207 341-342 472 610-612 624-625 632',
  harden: '11-12 14-15 74-76 88-89 95 98-99 120-121 127 140-141 143 185 207-208 211 214 218-219 222 266-269 273-275 290-292 299 304-306 337-338 341-344 347-348 369 422-423 438 472 476 524-526 582-584 597-598 610-612 636-637',
  headbutt: '1-9 12 15-128 130-131 133-151 152-162 165-169 172-176 179-190 193-197 199-200 203-217 220-222 225-226 228-234 236-237 239-249 252-264 270-275 280-282 285-289 293-312 316-317 320-332 335-336 339-340 343-344 346-348 351-357 359 361-365 369 371-379 382-386 387-395 399-400 403-405 408-411 417-419 422-424 427-429 431-432 434-435 438-440 443-454 458-478 480-487 491-493 494 524-526 550 554-555 559-560 585-586 588-589 603-606 624-626 633-635',
  hornattack: '32-34 111-112 118-119 128 138-139 214 221 232 464 473 588-589 626',
  horndrill: '30-34 77-78 86-87 111-112 118-119 128 131 139 148-149 151 464 530',
  howl: '37-38 58-59 155-157 228-229 243 261-262 293-295 309-310 322-323 403-405 447-448 506-508',
  hyperfang: '19-20 399-400 417 504-505',
  lastresort: '19-20 35-36 39-40 52-53 83 113 115 133-137 143 151 161-162 173-176 190 196-197 206 209-210 216-217 231-234 242 251 255-257 263-264 300-301 303 311-312 327 335 351-352 358 380-381 385 399-400 417 424 427-428 431-433 440 446 468 470-471 474 482 489-493 494 504-508 531 572-573 585-587 647-649',
  leer: '4-6 21-24 32-34 56-59 66-68 83 90-91 98-99 104-105 107 111-112 115-117 123 125-126 128 130 136 138-141 144-149 155-160 177-178 209-210 212 214-217 227-230 234 239-240 243-248 252-254 261-262 302 309-310 318-319 331-332 335 341-342 355-357 359 361-362 371-373 386 390-392 403-405 408-409 434-435 451-452 459-461 464 466-467 475 477-478 485 495-497 504-508 511-516 519-521 532-534 538-539 551-553 559-560 566-567 570-571 588-589 610-612 621 624-630 638-642 645 647',
  lockon: '81-82 137 223-224 233 299 377-379 462 474 476 524-526 599-601 649',
  meanlook: '41-42 88-89 92-94 124 163-164 169 197-198 200 203 238 280-282 302 355-356 359 429-430 475 477 495-497 504-505 551-553 562-563 574-576 624-625 629-630',
  megakick: '4-9 25-26 31 34-36 39-40 54-57 61-68 76 80 94 96-97 104-108 112-113 115 122 124-126 141 143 149-151 157-160 172-176 180-181 183-186 190 195 199 209-210 215-217 225 236-242 248 252-257 259-260 271-272 274-275 280-282 286-289 293-297 302-303 306-308 311-314 326-327 330 332 335 352 356 377-379 383 385-386 424 427-428 446-448 453-454 460-461 463-464 466-468 475 477 486 494 531-534 537-539 552-555 559-560 571 613-614 619-620 622-623',
  megapunch: '4-9 25-26 31 34-36 39-40 54-57 61-68 74-76 80 94 96-97 104-108 112-113 115 122 124-126 143 149-151 157-160 165-166 172-176 180-181 183-186 190 195 199 209-210 215-217 225 236-242 248 252-257 259-260 271-272 280-282 286-289 293-297 302-303 306-308 311-314 326-327 330-332 335 352 356 377-379 383 385-386 424 427-428 446-448 453-454 459-461 463-464 466-468 475 477 486 494 531-534 537-539 552-555 559-560 571 579 613-614 619-623',
  mimic: '1-9 12 15-128 130-131 133-151 152-200 203-234 236-251 252-264 267 269-359 361-373 375-386 407 424 429-430 438-439 441 461-478',
  minimize: '35-36 40 88-89 113 120-121 211 242 425-426 440 607-609',
  payday: '25-26 31 34 52-57 78-80 86-87 112 133-136 143 150-151 187-189 196-197 199 300-301 446 464 470-471 509-510',
  perishsong: '39-40 86-87 92-94 104-105 124 131 174 183-184 186 198 200 238 251 298 333-334 358-359 402 429-430 493 648',
  playnice: '25-26 39-40 172 216-217 311-314 511-516 531 574-576 594 613-614',
  pound: '35-36 39-40 60-62 88-89 96-97 113 115 122 124 151 173-176 186 192 238 242 252-254 274-275 293-295 307-308 316-317 393-395 401-402 427-428 439-440 456-457 468 486 531-534 568-569 572-576 594 619-620 622-623',
  quickattack: '16-22 25-26 37-38 41-42 77-78 83-85 118-119 123 125 127 133-136 155-157 161-162 169 172 177-178 190 193 196-198 207 212 215 225 237 239 243 252-257 273-279 283-284 309-314 328-330 335 359 396-400 403-405 417-419 424 427-428 430-432 447-448 461 466 469-472 491-492 494 509-510 519-523 566-567 587 617 638-640 648-649',
  rage: '1-9 12 15-128 130-131 133-151 158-160 169 182 186 196-197 199 206 208-210 212 228-230 233-234 242 267 276-277 318-319 333-334 371-373 462-467 470-471 474 522-523 550-555 626',
  rapidspin: '7-9 27-28 72-73 90-91 106-107 120-121 140-141 204-205 225 232 236-237 324 327 343-344 347-348 529-530 615',
  razorwind: '1-3 12 16-18 21-22 41-42 49 83 116-117 123 141-142 144-146 149 151 158-160 169 197 203 207 212 225 227 230 252-254 273-275 335 357 359 418-419 472 519-521 540-542 610-612',
  recover: '64-65 120-121 137 150 194-195 218-219 222 233 249-251 302 307-308 345-346 350 352 358 380-381 386 422-423 433 474 493 577-579 592-593 605-606 615-617',
  recycle: '35-36 39-40 63-65 79-82 96-97 100-101 113 120-122 124 137 143 150-151 163-164 173-174 199 203 225 233 238 242 280-282 307-308 325-327 337-338 343-344 352 358 385-386 425-426 433 436-437 439-440 446 462 474-475 480-482 488 493 511-516 568-569 574-576 599-601 605-606 631 648-649',
  reflecttype: '73 92-94 120-121 138-139 151 351-352 380 618',
  retaliate: '19-20 35-36 39-40 52-53 56-59 66-68 83 104-108 113 115 128 133-136 143 151 161-162 176 190 196-198 203 206 209-210 214-217 228-229 234 236-237 241-242 246-248 261-264 273-275 286-289 293-297 300-302 307-308 318-319 327 332 335-336 342 351-352 359 380-381 391-392 397-400 424 427-428 430-432 442 446-448 452-454 461 463 468 470-471 475 486 491 493 501-508 531-534 538-539 542 551-553 559-560 570-573 585-586 619-621 624-630 632 638-640 647-648',
  round: '1-9 12 15-128 130-131 133-151 152-200 203-234 236-251 252-264 267 269-359 361-373 375-386 387-400 402-411 413-414 416-493 494-601 603-649',
  safeguard: '1-3 12 26-28 35-40 45 58-59 63-65 72-73 79-80 86-87 96-97 113 115 122-123 131 146-151 152-154 165-166 173-176 179-182 191-192 194-196 199 202 212-213 222 242 249-251 252-254 267 280-282 285-286 300-301 327 333-334 337-338 343-344 350 357-358 360-362 368-370 377-383 385-386 387-389 413-414 420-421 433 436-437 439-440 456-457 459-460 468 475 478 480-484 486-490 492-493 494-497 517-518 527-528 531 540-542 546-549 556 561-563 572-579 585-586 592-594 605-609 622-623 636-640 643-644 646-648',
  scratch: '4-6 27-31 46-47 50-57 140-141 158-162 190 215-217 255-257 287-292 302 335 347-348 352 359 390-392 424 431-432 434-435 461 509-516 529-530 570-571 610-612 621 624-625',
  screech: '19-20 23-24 39-40 42 46-57 72-73 81-82 88-91 95 100-101 104-105 108-110 124-126 140-141 143 151 158-160 163-171 174 179-181 186 190 193 197-198 200 206-208 215 222-224 239-240 246-248 252-254 258-260 275 291-295 304-306 318-319 329-330 336 347-348 352-354 367 402 408-411 416 424 429-430 434-435 446-448 451-454 461-463 466-467 469 472 501-505 509-510 522-523 535-537 540-545 556 569 588-589 595-596 599-601 605-606 624-625 632-637 649',
  selfdestruct: '39-40 74-76 88-95 100-103 109-110 143 150-151 185 204-205 208 211 218-219 222 233 273-275 299 316-317 320-321 323-324 337-338 343-344 362 375-379 425-426 438 446 462-463 474 476 482 485 526 568-569 582-584 597-598 615 622-623 645 649',
  shellsmash: '7-9 90-91 138-139 213 219 324 366-368 387-389 557-558 564-565',
  sing: '35-36 39-40 113 124 131 173-174 183-184 238 242 280-282 298 300-301 303 311-312 316-317 327 333-334 361-362 393-395 402 441 470-471 475 478 572-573 648',
  slackoff: '79-80 199 287-289 390-392 449-450',
  slam: '23-26 69-71 86-87 95 98-99 108 114 138-139 147-149 161-162 183-185 190 194-195 208 226 231-232 252-254 298 303 357 408-409 424 438 455 458 463 465 495-497 504-505 532-534 564-565 572-573 633-635',
  slash: '4-6 27-28 46-47 50-53 83 98-99 123 127 140-141 158-162 207 212 214-217 227 252-257 264 287-289 291-292 319 335 341-342 347-348 352 359 383 402 416 418-419 431-432 434-435 443-445 451-452 461 469 472 475 483-484 487-488 503 509-510 529-530 542 557-558 588-589 595-596 610-615 621 624-625 627-628 631 643-644 646 649',
  smokescreen: '4-6 109-110 116-117 126 155-157 218-219 230 240 244 293-295 324 434-435 442 467',
  snore: '1-12 15-128 130-131 133-151 152-200 203-234 236-251 252-359 361-373 375-386 387-493 494-601 603-649',
  softboiled: '35-36 113 151 173 175-176 242 468',
  spitup: '23-24 39-40 71 86-89 109-110 171 194-195 211 218-219 279 303 316-317 322-323 336 345-346 363-365 387-389 422-423 425-426 449-450 455 631',
  splash: '35-36 60-62 116-117 129-130 173 183-184 186-189 202 225-226 230 298 320-321 325-326 349-350 360 370 427-428 456-458',
  stockpile: '23-24 39-40 71 86-89 109-110 143 171 194-195 211 218-219 279 303 316-317 322-323 336 345-346 363-365 387-389 422-423 425-426 446 449-450 455 568-569 631',
  stomp: '77-80 98-99 103 108 111-112 115 128 199 203 234 241 244 246-248 258-260 293-295 304-306 322-323 357 377-379 408-409 459-460 463-464 486 522-523 626',
  strength: '1-9 20 23-36 39-40 54-59 61-62 66-68 74-80 86-89 94-95 98-99 102-108 111-113 115 125-128 130-131 134-136 142-143 149-151 153-154 156-157 159-160 162 166 180-181 183-186 190 195 199 203-210 212-217 219-222 229 231-232 236-237 241-244 248-250 252-260 262 264 271-272 274-275 286-289 294-297 299 301 303-310 316-317 319-324 327-330 332 335-336 340-342 344 346 348 352 356-357 359 363-365 371-373 375-379 382-384 386 387-392 394-395 400 402-405 408-411 418-419 423-424 428 435 437 443-454 460-461 463-467 470-473 475-477 483-487 491 493 497-500 503 505 507-508 524-526 529-530 532-534 537-539 545 552-555 557-560 564-565 579 598 604 610-614 619-623 626-628 632-635 638-648',
  supersonic: '12 29-34 41-42 48-49 72-73 81-82 84-85 90-91 108 118-119 138-139 142 147-149 163-166 169-171 183-184 193 211 223-224 226 258-260 276-279 284 293-295 298 329-330 366-368 370 393-395 441 458 462-463 469 489-490 527-528 535-537',
  swagger: '1-9 12 15-128 130-131 133-151 152-200 203-234 236-251 252-264 267 269-359 361-373 375-386 387-400 402-411 413-414 416-493 494-601 603-649',
  swallow: '23-24 39-40 71 86-89 109-110 143 171 194-195 218-219 279 303 316-317 322-323 336 345-346 363-365 387-389 422-423 425-426 446 449-450 455 568-569 631',
  sweetscent: '1-3 12 15 43-49 69-71 114 124 151 152-154 165-166 182 187-189 191-192 204-205 213 216-217 238 241 251 270-272 283-284 303 314-315 357 407 415-416 420-421 455 465 492 495-497 548-549 556 590-591',
  tackle: '1-3 7-12 16-20 29-34 37-38 48-49 74-82 90-91 95 100-101 106-107 109-112 120-121 128-130 133-137 143 152-166 173-176 179-181 183-185 187-189 191-193 196-197 199 203-205 208-211 214 216-217 220-222 226 228-229 231-234 236-237 240-242 246-248 258-269 273-275 285-286 296-297 299-301 304-306 309-310 313-314 322-323 327 337-338 349-351 369-370 374-376 387-389 394-405 410-414 418-421 436-437 443-446 449-450 458 462 464 468-471 473-474 476 495-508 524-526 540-542 550 554-555 585-586 597-598 602-604 618 626 631 633-635',
  tailwhip: '7-9 19-20 25-26 29-31 37-38 52-55 77-78 104-105 111-113 115 118-119 128 133-136 152-154 172 183-184 187-190 194-197 209-210 242 263-264 298 300-301 352 417-419 424 431-432 464 470-471 498-503 522-523 550 572-573 587',
  teeterdance: '43-45 122 182 270-272 293-295 326-327 331-332 427-428 439 549 648',
  thrash: '32-34 56-59 77-78 84-85 104-105 108 111-112 124 127-128 130 155-160 214 216-217 221 234 246-248 318-321 327 339-340 371-373 387-389 408-409 443-445 463-464 473 498-500 522-523 550-555 566-567 603-604 613-614 626-628 636-637 641-642',
  tickle: '25-26 35-36 43-45 66-73 98-99 114 122 131 133-136 138-139 172-173 182-184 190 196-197 263-264 270-272 287-289 298 300-303 320-321 340 345-346 349-350 360 387-389 420-421 424 439 456-457 465 470-471 511-516 546-547 572-576 587 594 631',
  triattack: '21-22 35-36 39-40 51 63-65 79-80 82 84-85 90-91 96-97 113 120-121 137 150-151 175-176 199 233 242 380-381 462 468 474 476 480-482 606 635 649',
  visegrip: '98-99 127 303 341-342 599-601 632',
  whirlwind: '12 16-18 21-22 41-42 49 83-85 142-146 151 163-164 169 193 198 227 249-250 267 269 275-277 284 293-297 325-326 357 396-398 408-409 430 446 449-452 469 561 627-630 637',
  workup: '1-9 16-22 27-28 35-36 39-40 50-53 56-57 62 66-68 83-85 106-108 113 115 128 133-136 143 151 152-164 173-176 183-184 190 196-197 203 209-210 214 216-217 234 236-237 241-242 252-260 263-264 276-277 286-289 293-298 300-301 307-308 327 335 351-352 387-400 424 427-428 431-432 440-441 446-448 453-454 463 468 470-471 475 493 494-508 511-516 519-521 531-534 538-539 554-555 559-560 572-573 585-586 619-620 626-628 633-635 638-640 647-648',
  wrap: '23-24 69-73 108 147-149 213 224 336 345-346 350 358 386 433 463 495-497 631',
  yawn: '7-9 54-55 79-80 133-136 143 175-176 194-197 199 206 216-219 230 258-262 287-289 316-317 322-324 358 363-365 369 393-395 399-400 422-423 433 449-450 468 470-471 480 498-500 506-510 513-514 517-518 531 554-555 613-614 616-618',
  blazekick: '6 106 151 256-257 390-392 447-448 494 620 649',
  ember: '4-6 37-38 58-59 77-78 126 136 146 155-157 218-219 228-229 240 244 255-257 322-324 351 371-373 390-392 467 498-500 554-555 607-609 636-637',
  flameburst: '4-6 37-38 58-59 126 155-157 218-219 240 255-257 309-310 322-324 434-435 467 494 513-514 607-609 631',
  flamewheel: '19-20 58-59 77-78 126 155-157 240 244 322-324 390-392 467 554-555 636-637',
  incinerate: '4-6 31 34-40 58-59 66-68 74-80 88-89 104-105 108-113 115 126 128 130 136 142-143 146-151 155-157 173-176 199 206 209-210 218-219 223-224 228-229 240 242 244 248 250 255-257 261-262 287-289 293-295 302-303 306 322-324 330 334-335 338 351-352 359 371-373 383-384 390-392 408-411 430 434-435 440 443-446 463-464 467-468 482-485 491 493 494 498-500 513-514 531 551-555 559-560 570-571 607-612 621 629-631 633-637 641-643',
  inferno: '4-6 37-38 77-78 155-157 218-219 228-229 324 429 494 607-609 631',
  lavaplume: '126 136 155-157 218-219 240 244 322-324 383 467 485',
  aquajet: '7-9 55 86-87 140-141 147-149 158-160 183-184 211 283-284 298 318-319 341-342 347-348 370 395 400 418-419 501-503 550 564-565 580-581 594 614 647',
  aquaring: '7-9 72-73 86-87 90-91 118-119 134 170-171 183-184 222 226 278-279 320-321 350 363-368 370 382 393-395 418-419 456-458 484 489-490 515-516 535-537 580-581 594',
  aquatail: '7-9 23-24 31 34 54-55 79-80 86-87 108 111-112 115 118-119 130-131 134 141-142 147-151 158-162 171 183-184 194-195 199 206-208 211 226 248-249 258-260 306 336 339-340 348 350 352 363-365 367-369 373 382 384 399-400 418-419 445 451-452 456-457 463-464 471-472 484 487 493 495-497 501-505 515-516 545 550-553 564-567 572-573 603-604 610-612 618 621 633-635 647',
  brine: '7-9 54-55 72-73 79-80 86-87 90-91 98-99 116-117 120-121 130-131 134 138-141 151 170-171 199 211 222-224 226 230 245 249 278-279 297 318-321 345-350 363-370 382 393-395 418-419 422-423 456-457 484 489-490 493 501-503 515-516 550 564-565 580-581 592-594 613-614',
  bubblebeam: '7-9 19-20 30-31 33-36 39-40 52-55 60-62 72-73 79-80 86-87 90-91 98-99 104-105 108 112-113 115-121 124 130-131 134 138-141 143-144 147-151 158-160 170-171 173 183-184 186 199 211 222-224 226 230 242 245 270-272 283-284 298 341-342 393-395 458 463-464 489-490 535-537 550 580-581 592-593 647',
  crabhammer: '98-99 207 341-342 472',
  dive: '7-9 54-55 60-62 72-73 79-80 86-87 90-91 98-99 116-121 130-131 134 138-139 141 149-151 158-160 170-171 183-184 186 194-195 199 211 223-224 226 230 245 249 258-260 271-272 318-321 339-340 342 349-350 363-370 380-382 384 393-395 400 418-419 422-423 456-458 484 489-490 493 501-503 515-516 537 550 564-565 580-581 592-594 614',
  lifedew: '7-9 35-36 90-91 113 131 150-151 175-176 222 242 250-251 280-282 315 350 385 406-407 448 468 475 531',
  razorshell: '80 90-91 98-99 141 151 199 341-342 501-503 565 589',
  soak: '54-55 118-119 170-171 183-184 223-224 278-279 283-284 298 320-321 370 418-419 456-457 501-503 550 594',
  watergun: '7-9 19-20 30-31 33-36 39-40 52-55 60-62 72-73 79-80 86-87 90-91 98-99 104-105 108 112-113 115-121 124 130-131 134 138-141 143-144 147-151 158-160 170-171 183-184 186 194-195 199 211 222-224 226 230-232 242 245 258-260 270-272 278-279 283-284 298 320-321 339-342 347-348 350-351 363-370 393-395 400 418-419 422-423 456-458 463-464 489-490 501-503 515-516 550 564-565 580-581 592-593 618',
  wavecrash: '7-9 230 395 418-419 550',
  withdraw: '7-9 80 90-91 138-139 213 324 387-389 557-558 564-565',
  discharge: '25-26 81-82 100-101 125 135 137 145 170-172 179-181 233 239 243 299 309-312 403-405 417 462 466 474 476 479 522-523 587 595-596 599-601 603-604 618 642',
  magnetrise: '25-26 81-82 100-101 125 135 137 151 172 179-181 205 208 233 239 243 299 303-306 309-312 375-376 379 403-405 410-411 417 447-448 462 466 474 476 483 522-523 530 582-584 595-604 618 624-625 636-638 644 649',
  magneticflux: '101 145 181 462 476 601',
  nuzzle: '25-26 172 311-312 417 587',
  shockwave: '19-20 25-26 29-36 39-40 52-53 63-65 81-82 88-89 100-101 108-115 122 125 128 131 135 137 143 145 147-151 161-162 170-176 179-181 190 200 203 206 209-211 233-234 239 241-243 248-251 263-264 278-282 287-289 293-295 299-302 304-306 309-314 316-317 325-327 335 351-354 358-359 377-386 399-400 403-405 408-411 417 424-429 431-433 439-440 442 446 462-466 468 474-476 478-484 486-487 491 493 494 504-508 517-518 522-523 527-528 561-563 572-579 587 592-593 595-596 599-601 603-612 618 621-623 633-635 642 644 648-649',
  spark: '25-26 81-82 100-101 170-172 233 239 243 299 309-312 339-340 403-405 417 462 474 476 522-523 587 602-604 618',
  thundershock: '25-26 81-82 100-101 125 135 137 145 172 179-181 233 239 243 403-405 417 462 466 474 479 587 599-601 618 642',
  zapcannon: '25-26 35-36 39-40 52-53 63-65 79-82 88-89 92-94 96-97 100-101 109-113 115 120-122 125 128 130-131 135-137 143 145 147-151 170-176 179-181 190 196-197 199-200 203 205-206 209-210 216-217 233 239 241-243 249-250 299 377-379 386 424 429 462 464 466 468 474 476 599-601 603-604 649',
  absorb: '41-47 102-103 114 140-141 167-169 182 187-189 191-192 252-254 267 270-275 285-286 290-292 315 331-332 387-389 402 406-407 465 546-549 556 590-593 595-596 616-617 636-637',
  ingrain: '1-3 43-45 69-71 102-103 114 152-154 182 191-192 222 315 331-332 345-346 407 455 459-460 465 548-549 556 590-591 597-598',
  leafblade: '71 83 151 154 182 251 253-254 274-275 357 470 475 495-497 542 549 640',
  leechseed: '1-3 43-47 102-103 114 152-154 182 187-189 191-192 251 252-254 270-275 285-286 315 331-332 346 357 387-389 407 420-421 455 459-460 465 470 492 495-497 511-512 546-549 556 585-586 597-598',
  megadrain: '1-3 12 15 23-24 41-49 69-73 88-89 92-94 102-103 114 140-141 151 169 182 187-189 191-192 252-254 267 270-275 285-286 315 345-346 387-389 406-407 465 495-497 546-549 556 590-591 616-617',
  petaldance: '1-3 43-45 154 182 192 315 407 421 549 556',
  powerwhip: '1-3 69-71 103 108 114 130 151 315 346 407 455 463 465 536-537 598',
  razorleaf: '1-3 43-45 69-71 83 152-154 182 191-192 270-272 274-275 315 357 387-389 406-407 413 420-421 455 459-460 470 540-542 546-547',
  sleeppowder: '1-3 12 43-49 69-71 102-103 114 182 187-189 315 406-407 455 465 548-549',
  spore: '46-47 285-286 590-591',
  stunspore: '12 43-49 69-71 102-103 114 182 187-189 267 284-286 315 406-407 455 465 546-549 590-591',
  synthesis: '1-3 43-47 69-71 102-103 114 151 152-154 182 187-189 191-192 251 252-254 270-275 285-286 315 331-332 345-346 357 387-389 406-407 413 420-421 455 459-460 465 470 492 495-497 511-512 540-542 548-549 556 585-586 590-591 640',
  vinewhip: '1-3 69-71 114 152-154 455 465 495-497 511-512',
  woodhammer: '103 185 389 459-460 556',
  worryseed: '1-3 43-47 54-55 69-71 102-103 114 151 152-154 182 187-189 191-192 251 252-254 273-275 285-286 315 331-332 345-346 357 387-389 406-407 413 420-421 455 459-460 465 470 492 495-497 511-512 517-518 540-542 546-549 556 585-586 590-591 597-598 640',
  aurorabeam: '72-73 86-87 90-91 116-117 131 134 138-141 223-225 230 245 363-365 456-457 488 615',
  freezedry: '131 144 220-221 225 362 471 473 584 615 646',
  iceshard: '86-87 90-91 131 144 215 220-221 225 231-232 361-362 459-461 471 473 478 582-584 615',
  iciclecrash: '91 215 220-221 361-362 461 473 478 582-584 614',
  mist: '7-9 60-62 131 134 144 147-150 170-171 186 194-195 220-222 245 249 270-272 278-279 283-284 320-321 333-334 349-350 393-395 422-423 459-460 473 488 535-537 582-584 592-594 615',
  powdersnow: '124 144 220-221 238 351 361-365 459-460 473 478 582-584 613-614',
  sheercold: '87 131 144 225 245 362-365 382 459-460 582-584 613-615 646',
  axekick: '106 308',
  counter: '4-9 19-20 25-36 39-40 46-47 54-57 61-68 74-76 80 94 96-97 104-108 111-113 115 122-126 143 150-151 152-154 157-160 165-166 172-176 180-181 185-186 190 194-195 199 202 204-207 209-210 212 214-217 225 227-229 231-232 236-242 248 252-262 270-272 276-277 286-289 293-297 302-303 306-308 311-314 316-317 326-327 331-332 335 341-342 352 356 359-360 377-379 383 386 390-392 410-411 422-424 438 440 446-448 453-454 461 463-464 466-468 472 477 532-534 539 551-553 557-560 570-571 588-589 610-612',
  crosschop: '54-57 66-68 125-126 216-217 239-240 296-297 447-448 453-454 466-467',
  detect: '16-18 21-22 25-36 39-42 52-53 56-57 61-62 66-68 83 104-107 123 125-126 133-136 142 144-151 152-164 169 172-178 186 190 193 196-198 207 209-210 212 214-215 220-221 225 227-229 234 236-237 239-240 243-251 252-257 296-297 302 307-308 335 352 359 386 396-398 424 430 447-448 461 466-473 482 501-505 519-521 532-534 559-560 570-571 619-620',
  doublekick: '25-26 29-34 58-59 77-78 104-106 133-136 155-157 194-197 203 234 252-254 256-257 335 390-392 403-405 427-428 470-471 522-523 539 585-586 638-640 647',
  dynamicpunch: '4-9 25-28 31 34-36 39-40 54-57 62-68 74-76 80 88-89 94 96-97 104-108 112-113 115 122 124-126 143 149-151 157-162 165-166 180-181 183-186 190 194-195 199 209-210 215-217 238-242 248 252-254 256-257 259-260 271-272 286-289 293-297 299 302-303 306-308 311-314 316-317 326-327 331-332 335 352 356 375-379 383 385-386 424 453-454 461 463-464 466-467 476-477 532-534 622-623',
  finalgambit: '19-20 50-51 56-57 83 213 290-292 335-336 396-398 447-448 494 550 616-617',
  hammerarm: '74-76 98-99 108 112 115 125 143 185 217 239 241 260 287-289 293-295 376-379 383 408-409 463-464 466 486 500 532-534 554-555 579 622-623 641-642 645',
  highjumpkick: '106-107 236-237 257 307-308 428 447-448 559-560 619-620',
  machpunch: '106-107 126 165-166 236-237 240 286 391-392 467 532-534',
  quickguard: '41-42 66-68 107 122-123 169 190 212 237 252-254 276-277 307-308 335 390-392 424 447-448 453-454 475 539 559-560 566-567 589 619-620 624-625 638-640 647',
  revenge: '19-20 56-57 66-68 83 106-107 127-128 151 190 204-205 211 214 237 248 256-257 275 296-297 332 335 342 355-356 396-398 416 424 447-450 453-454 461 475 477 486 501-505 532-534 538-539 550 552-553 559-560 563 570-571 589 597-598 618-621 624-626 638-642 647',
  rocksmash: '1-9 15 19-20 25-36 46-47 50-51 54-59 61-62 66-68 74-76 80 89 94-95 98-99 104-108 111-115 123 125-128 130-131 134-136 138-146 149-151 153-154 156-157 159-160 162 166 175-176 180-181 183-186 190 194-197 199 203-210 212-222 227-229 231-232 236-237 239-250 252-264 271-275 286-289 294-297 299 301-308 316-317 319-324 327-330 334-336 340-342 344 346-348 352 356-357 359 363-365 369 371-373 375-379 382-384 386 387-392 394-395 399-400 402 408-411 418-419 423-424 427-428 434-435 437 443-454 460-461 463-468 470-473 475-477 483-487 491 493 494 497-503 505-508 510-516 523-526 529-530 532-534 536-539 543-545 552-555 557-560 564-567 571 579 586 589 597-601 604 610-614 619-635 638-648',
  seismictoss: '4-9 25-28 31 34-36 39-40 54-57 61-68 74-76 80 94 96-97 104-108 112-113 115 122 124-127 139 141 143 150-151 157-160 172-176 180-181 183-186 190 195 199 209-210 214 216-217 224-225 236-242 248 252-257 259-260 272 286-289 293-297 302-303 306-308 311-314 326-327 331-332 335 348 352 356 377-379 383 386 424 440 463-464 466-468 477 493 538',
  stormthrow: '127 538',
  submission: '4-9 25-28 31 34-36 39-40 54-57 61-68 74-76 80 94 96-97 104-108 112-113 115 122 124-127 139 141 143 150-151 155-157 186 242 390-392 463-464 466-467 529-530',
  superpower: '31 34 59 62 66-68 74-76 98-99 106 111-112 127 136 141 143 149 151 158-160 183-184 209-210 212 216-217 220-221 231-232 246-248 257-260 286 296-297 304-306 324 327-330 332 341-342 348 359 377-379 386 387-389 399-400 405 408-409 430 446 449-450 464 473 486 498-500 503 508 512 514 516 526 532-534 538-539 545 550 553-555 565 579 604 610-614 621-623 626-628 631-635 638-642 645 647',
  vitalthrow: '66-68 127 296-297 538 619-620',
  acid: '23-24 43-45 69-73 108 182 213 331-332 345-346 463 535-537 603-604 607-609 616-617',
  acidarmor: '72-73 88-89 134 218-219 316-317 422-423 489-490 577-579 582-584 592-593 607-609 615-617',
  belch: '23-24 69-71 79-80 86-89 108-110 126 143 199 240-241 316-317 326 331-332 336 340 434-435 446 453-454 463 467 513-514 568-569 626 631 633-635',
  clearsmog: '54-55 69-71 92-94 109-110 116-117 126 218-219 230 240 316-317 320-321 324 351 422-423 425-426 467 568-569 590-591 607-609',
  coil: '23-24 162 206 336 350 367-368 495-497 603-604',
  gastroacid: '23-24 43-45 69-71 143 151 182 213 316-317 336 345-346 455 495-497 511-516 536-537 590-591 595-596 603-604 616-617 631',
  poisonfang: '23-24 29-31 41-42 48-49 169 261-262 303 318-319 336 451-452',
  poisongas: '88-89 92-94 96-97 109-110 240 316-317 434-435 568-569',
  poisonpowder: '1-3 12 43-49 69-71 102-103 114 152-154 182 187-189 269 285-286 414 465 546-547 590-591',
  poisonsting: '13-15 23-24 27-34 72-73 167-168 207 211 265-269 315 331-332 407 416 451-454 472 543-545 592-593 595-596',
  sludge: '1-3 88-89 109-110 258-260 316-317 422-423 568-569',
  smog: '92-94 109-110 126 136 218-219 228-229 240 316-317 324 434-435 467 498-500 607-609',
  bonerush: '104-105 448 630',
  fissure: '6 9 23-24 27-28 31 34 50-51 61-62 66-68 74-76 79-80 95 104-105 108 111-112 115 128 131 143 151 186 199 208 220-221 231-232 320-321 323-324 328-330 339-340 363-365 383 410-411 422-423 446 449-450 463-464 473 529-530 618 645',
  mudbomb: '23-24 50-51 54-55 60-62 88-89 113 186 190 194-195 207 220-221 242 258-260 300-301 322-323 339-340 422-424 440 453-454 472-473 535-537 618',
  sandattack: '16-18 27-28 50-51 74-76 83 111-112 133-136 138-141 179-181 190 196-197 207 227 234 255-257 261-264 290-292 296-297 328-332 347-348 396-398 424 431-432 443-445 449-452 464 470-472 504-510 522-526 551-553 557-560 568-569 585-586 632',
  drillpeck: '21-22 84-85 145 177-178 198 225 227 393-395 430',
  gust: '12 16-18 41-42 49 83 144 146 169 193 198 245 249-250 267 269 278-279 284 290-292 328-330 357 414-416 425-426 430 456-457 469 519-521 527-528 547 561 580-581 629-630 637 641',
  mirrormove: '16-18 21-22 83-85 163-164 175-176 198 255-257 276-277 333-334 396-398 430 441 468 561 580-581 629-630',
  peck: '15 21-22 32-34 83-87 118-119 144-146 163-164 175-178 198 221 225 227 255-257 276-277 333-334 393-395 430 441 468 473 556 588-589 627-628',
  pluck: '16-22 41-42 83-85 144-146 151 163-164 169 177-178 198 225 227 250 276-279 333-334 393-400 430 441 468 519-521 527-528 561 566-567 580-581 627-630',
  roost: '6 12 15-18 21-22 41-42 49 83-85 123 142 144-146 149 151 163-166 169 176-178 193 198 206-207 212 226-227 249-250 267 269 276-279 284 291 313-314 329-330 333-334 357 373 380-381 393-398 414 416 430 441 468-469 472 519-521 527-528 561 566-567 580-581 587 627-630 635 637 643-644 646',
  skyattack: '16-18 21-22 83-85 142 144-146 151 163-164 169 176-178 198 225 227 249-250 276-279 333-334 398 430 441 468 472 519-521 528 561 567 581 628 630',
  wingattack: '4-6 16-18 41-42 123 142 146 149 163-164 169 193 198 207 212 226-227 276-279 396-398 430 458 469 472 566-567 580-581 627-628',
  allyswitch: '35-36 39-40 50-51 63-65 77-78 92-94 96-99 113 121-122 124 137 150-151 177-178 196 199-200 203 205 233 236-237 242 251 280-282 292 302 325-326 337-338 343-344 353-356 358 375-376 380-381 385-386 413 425-426 429 433 436-437 439 442 462 468 474-482 488 517-518 523 527-528 531 562-563 566-567 574-579 582-584 600-601 605-609 619-620 622-623 648-649',
  confusion: '7-9 12 32-34 48-49 54-55 63-65 79-80 96-97 102-103 114 122 124 150-151 163-164 174 187-189 196 199-200 203 234 238 251 269 280-282 307-308 325-326 337-338 343-344 358 368 375-376 380-381 385 413-414 429 433 436-437 439 465 475 480-482 488 494 527-528 561 574-579 605-606 648',
  cosmicpower: '35-36 120-121 151 177-178 300-301 337-338 343-344 351 358 375-376 384-386 427-428 433 493 561 576 605-606',
  dreameater: '12 35-36 38-40 49 52-53 63-65 79-80 92-94 96-97 102-103 108 113 121-122 124 131 137 150-151 163-164 173-178 190 193 196-200 203 206-207 215 228-229 233-234 238 242 249-251 280-282 292 300-302 307-308 316-317 325-327 333-334 337-338 343-344 353-356 358-359 380-381 385-386 413-414 424-426 429-433 436-437 439-440 442 461 463 468-469 472 474-475 477-482 487-488 491 493 505 509-510 517-518 527-528 531 540-542 546-549 561-563 574-579 592-593 605-609 648',
  extrasensory: '37-38 102-103 155-157 163-164 175-176 200 234 243-245 249-250 274-275 293-295 315 325-326 343-344 358 406-407 429 436-437 468 480-482 554-555 570-571 641 643 645',
  guardswap: '63-65 96-97 122 137 150-151 177-178 194-195 197 203 218-219 227 233 282 303 307-308 343-344 351 436-437 474 488 494 517-518 555 563-565 574-579 605-606 616-617',
  healpulse: '35-36 39-40 79-80 113 152-154 173-174 199 242 280-282 358 370 380-381 420-421 448 475 531 574-576 594',
  healingwish: '35-38 113 122 242 251 282 358 380 385 420-421 427-428 439 481 492-493 517-518 531 548-549 594',
  hypnosis: '37-38 41-42 52-55 60-62 77-78 92-94 96-97 102-103 122 163-164 169 186 193 200 234 280-282 327 337-338 349-350 358 425-426 429 431-433 436-437 439 442 469 475 491 504-505 517-521 561 574-576',
  mirrorcoat: '7-9 72-73 100-101 144 202-203 222 226 245 258-260 325-326 345-346 349-350 360 386 422-423 428 458 462 471 495-497 574-576 582-584 594',
  powerswap: '37-38 63-65 102-103 114 122 126 137 150-151 177-178 196 203 233 240 273-275 282 307-308 333-334 337-338 343-344 436-437 465 467 474 488 494 517-518 555 561 563 577-579 605-606 617',
  psychocut: '64-65 96-97 103 121 123-124 141 150-151 212 215 251 307-308 327 359 375-376 380-381 461 475 480-482 488 510 527-528 561 612 624-625',
  roleplay: '35-40 54-57 63-68 94 96-97 106-107 122 124 128 150-151 173-174 185 190 228-229 234 236-238 257 296-297 302 307-308 325-327 331-332 352-354 359 380 386 390-392 424 438-439 441 447-448 453-454 459-460 480-482 494 509-516 531 549 562-563 574-579 605-606 619-620 624-625 641-642 645 648',
  teleport: '12 35-36 39-40 49 59 63-65 79-82 90-91 96-97 100-103 113 120-122 124-126 137 150-151 177-178 199 233 242 280-282 344 386 462 466-467 474-475 605-606',
  wonderroom: '35-36 54-55 63-65 79-80 92-94 121-122 124 137 150-151 173 197 199-200 233 238 249 251 280-282 302 334 338 343-344 352 355-356 381 386 429 436-437 439 442 474-475 477 480-482 491 517-518 562-563 577-579 605-606 648',
  furycutter: '1-6 15 27-28 31 34 46-47 55 76 80 83 98-99 104-105 112 115 118-119 123 127 141 149 151 152-154 156-157 159-162 190 199 207 212 214-217 227 248 252-254 256-257 263-264 274-275 286-292 302 304-306 315 318-319 328-332 335-336 341-342 347-348 352 357 359 365 371-373 375-376 380-381 383-384 395 399-400 402-405 407 416 418-419 424 428 431-432 434-435 443-445 447-448 451-455 461 464 470 472-473 475 483-484 487-488 493 501-503 543-545 557-558 588-589 595-596 624-625 632 649',
  megahorn: '34 78 86-87 111-112 118-119 128 131 151 167-168 214 234 359 464 503 545 586 588-589 626 638-640 647',
  pinmissile: '15 28 91 135 139 151 167-168 204-205 211 214 263-264 315 331-332 406-407 416 451-452 543-545 556 595-598',
  quiverdance: '12 49 182 267 269 284 413-414 549 637',
  ragepowder: '12 46-49 114 167-168 187-189 455 465 590-591 637',
  signalbeam: '9 12 25-26 35-36 48-49 54-55 63-65 79-82 86-87 91 96-97 100-101 116-122 124-125 131 134-135 137 144-145 150-151 167-168 170-173 175-181 193 196 199 203 205 211 223-226 230 233-234 238-239 243 245 249-251 267 269 280-284 302 307-313 325-326 328-330 337-338 343-344 358 362-365 368 375-376 378 382 385-386 393-395 403-405 413-414 416 433 436-437 439 456-458 462 466 468-469 471 474-475 478-482 488-490 493 494 505 517-518 522-523 527-528 531 540-545 561 574-579 582-584 587-589 595-596 599-601 603-606 615-617 622-623 635-637 644 646 648-649',
  stringshot: '1-3 10-15 46-49 127 151 165-168 193 204-205 213 223-224 226 265-269 283-284 290-292 313-314 345-348 401-402 412-416 422-423 469 540-542 595-596 636-637',
  twineedle: '15 90-91 167-168 451-452 543-545 589',
  ancientpower: '4-6 50-51 74-76 95 98-99 102-105 111-112 114 131 138-142 144-146 150-151 152-154 158-160 175-176 193-195 199 206 208 213 218-222 231-232 246-251 258-260 299 303-306 318-319 322-324 337-338 341-348 352 369 377-379 382-385 408-411 422-423 436-437 464-465 468-469 473 476 483-487 489-490 493 561 564-567 615 643-644 646',
  rockpolish: '74-76 95 111-112 138-142 151 185 205 207-208 213 219 222 232 246-248 299 304-306 323 337-338 343-348 369 375-379 383 389 408-411 436-438 464 472 476 486 524-526 557-558 564-567 569 597-601 622-625 632 638-639 645 649',
  rockthrow: '74-76 95 111-112 138-142 185 208 213 218-219 246-248 258-260 299 337-338 377 438 464 476 532-534 564-567 645',
  rollout: '7-9 25-28 35-36 39-40 74-76 81-82 95 100-103 108-113 120-121 138-141 143 151 155-157 161-162 165-166 172-176 183-185 194-195 204-206 208 211 213 216-219 222 225 231-232 237 241-242 258-260 263-264 273-275 293-295 298-301 304-306 311-312 316-317 320-324 327 335 337-338 352 358 361-365 372-373 375-379 383 390-392 399-400 417 420-421 425-426 432-433 436-438 440 446 462-464 468 476 478 498-500 543-545 554-555 564-565 568-569 577-579 590-591 597-598 622-623',
  wideguard: '46-47 68 74-76 95 99 106 122 142 208 226 237 258-260 278-279 296-297 299 357 387-389 410-411 458 475-476 486 524-526 532-534 538 557-558 564-565 594 620',
  astonish: '21-22 41-42 50-51 92-94 169 190 198 200 203 206 211 234 261-262 270-275 293-295 302-303 320-321 328-330 333-334 345-346 352-356 358 361-362 396-398 424-426 429-430 433-435 453-454 477-479 511-516 562-563 577-579 582-584 587 590-591 605-609 618 622-623 633-635 641-642',
  destinybond: '92-94 109-110 200 202 211 225 228-229 280-282 316-319 331-332 353-356 360 416 425-426 429 442 475 477-478 487 562-563 592-593 605-606',
  lick: '86-89 92-94 108 124 143 209-210 216-217 238 336 352 446 463 506-508 511-516 631',
  shadowpunch: '88-89 93-94 356 477 622-623',
  shadowsneak: '88-89 167-168 200 280-282 292 302 352-356 429 442 475 477 487',
  dragonbreath: '4-6 58-59 95 116-117 130-131 142 147-149 151 208 230 248-250 252-254 329-330 333-334 349-350 371-373 380-381 443-445 483-484 487 566-567 633-635 643-644 646',
  dragonrush: '4-6 111-112 147-149 206 249 304-306 329-330 333-334 371-373 443-445 464 633-635',
  dualchop: '56-57 62 66-68 125-126 151 181 212 239-240 254 256-257 391-392 424 444-445 447-448 453-454 466-467 475 539 559-560 610-612 619-620 624-625 648',
  twister: '6 12 16-18 21-22 41-42 49 83 95 116-117 120-121 130 142 144-149 151 163-164 169 176-178 198 208 226-227 230 237 249-250 267 269 275-279 284 329-330 333-334 350 357 371-373 380-381 384 396-398 414 430 441 443-445 456-458 468 483-484 487 493 495-497',
  assurance: '15 19-22 41-42 50-53 56-57 68 84-85 109-110 115 123 128 142 151 169 197-198 203 211-212 214 223-227 232 246-248 252-257 261-262 274-275 303 318-319 331-332 336 359 408-409 416 427-428 430-432 434-435 451-454 461 482 498-505 509-510 527-528 545 550-553 556 559-560 566-567 570-571 597-601 610-614 620 624-630 633-635 641-642 649',
  bite: '4-9 19-20 23-24 29-31 41-42 52-53 58-59 115 130 133-136 138-139 142-143 158-160 169 196-197 206 209-210 215 220-221 228-229 234 243-248 258-262 294-295 303 309-310 318-319 328-330 336 359 361-362 367 371-373 387-389 403-405 417-419 431-432 434-435 443-452 455 461 470-471 473 478 504-508 511-516 543-545 550-555 564-567 610-612 621 632-635 641-642',
  feintattack: '16-18 21-22 37-42 50-53 84-85 126-127 163-164 169 174 177-178 185 193 197-198 207 209-210 215-217 228-229 240 274-275 287-292 296-297 300-303 327-332 352-356 359 367 430-432 436-438 442 451-455 461 467 469 472 477 491 509-510 557-560 570-571 574-576 585-586 588-591 595-596 621 624-625 629-632',
  flatter: '29-34 96-97 158-160 179-181 198 302 314 417 427-428 430 453-454 481 527-528 574-576 629-630',
  memento: '37-38 50-51 88-89 109-110 187-189 200 218-219 225 280-282 355-356 381 422-423 425-426 429 434-435 442 475 477 480 546-547 562-563 570-571 607-609',
  nightslash: '27-28 51-53 56-57 83 98-99 123 141 167-169 198 207 212 214 216-217 227 252-257 273-275 287-292 319 335-336 341-342 359 402-405 430 434-435 451-452 461 469 472 475 501-503 509-510 519-521 557-558 571 588-589 610-615 621 624-625 631',
  payback: '15 23-24 37-38 41-42 52-53 56-57 62 66-68 72-73 85 88-95 109-112 122 124 128 130 142 151 169 186 190 197-198 200 204-205 207-211 215-217 224 227-229 238 246-248 261-262 273-275 279 297 300-303 306 318-319 325-326 331-332 335-336 341-342 353-356 359 362 408-409 419 424-432 434-437 442 447-448 451-457 461 464-465 472 477-478 482 485-487 491 493 506-516 532-534 537-545 551-553 555 559-560 562-563 568-571 574-576 590-591 597-598 607-612 618-621 624-626 629-630 635 641-646 648',
  suckerpunch: '19-20 23-24 32-34 50-51 69-71 74-76 92-94 100-101 106 115 122 151 161-162 167-168 170-171 177-178 185 197-198 200 203 222 228-229 234 237 251 261-262 273-275 287-289 292 300-303 327 331-332 336 352-356 359 367 380 413 425-426 429-432 434-435 438-439 442 453-454 477-479 491 498-500 509-510 556 570-571 595-596 618 621 624-625 631',
  switcheroo: '23-24 53 97 187-190 264 309-312 331-332 335-336 341-342 361-362 386 390-392 418-419 424 427-428 478 540-542 546-547 566-567',
  bulletpunch: '66-68 106-107 212 236-237 296-297 307-308 375-376 447-448 453-454',
  irontail: '4-9 19-20 23-38 52-59 63-65 77-80 83 86-87 95 104-105 108 111-113 115 125-126 128 130-131 133-137 142 147-151 152-162 172-173 179-181 183-184 190 194-197 199 203 206-208 210 215 228-229 231-234 240-249 252-254 258-264 286 298 300-301 304-306 309-312 324-326 330 334-336 348-350 352 359 363-365 373 383-384 387-392 399-400 403-405 408-411 417-419 424 427-428 431-432 434-435 443-445 447-452 459-461 463-464 466-467 470-472 474 480-483 487 493 495-505 509-516 531 545 551-553 559-560 564-567 572-573 587 603-604 610-612 621 635 641-642 645',
  meteormash: '35-36 375-376 385-386 447-448',
  mirrorshot: '81-82 205 462 582-584 597-601',
  steelwing: '6 16-18 21-22 41-42 83-85 123 142 144-146 149 151 163-164 169 176-178 193 198 207 212 225 227 249-250 276-279 329-330 333-334 357 373 380-381 395-398 430 441 468-469 472 487 519-521 527-528 542 561 566-567 580-581 605-606 627-630 635 643-644 646',
  babydolleyes: '37-38 133-136 161-162 172-173 175-176 196-197 216-217 220-221 242 263-264 300-301 370 403-405 417 427-428 468 470-471 473 506-508 531 572-573',
  moonblast: '35-36 43-45 89 163-164 173 175-176 182 282 333-334 337 385 468 488 517-518 547',
  moonlight: '35-36 43-45 102-103 173 182 197 269 302 313-314 337 488 517-518',
  sweetkiss: '25-26 35-36 39-40 113 124 172-176 238 242 301 311-312 315 370 380 407 417 427-428 440 456-457 468 492 531',
  // New with Johto (TM463 and up), also for the older Pokémon that could learn them
  attract: '1-9 12 15-80 83-99 102-128 130-131 133-136 138-143 147-149 151-200 203-232 234 236-242 246-248 252-264 267 269-289 291 293-336 339-342 345-359 361-373 380-381 387-400 402-411 413-414 416-435 438-461 463-473 475-478 485 488 495-598 603-621 624-637 641-642 645',
  cometpunch: '56-57 66-68 107 115 122 150 165-166 181 532-534',
  healbell: '35-36 39-40 113 124 131 133-136 144 149 151 170-171 174-176 179-181 196-197 200 209-210 238 241-242 251 261-262 282 300-301 325-326 333-334 358 402 427-429 433 440 463 468 470-471 480 489-490 517-518 531 542 548-549 574-576 648',
  hiddenpower: '1-9 12 15-128 130-131 133-201 203-234 236-251 252-264 267 269-359 361-373 375-386 387-400 402-414 416-493 494-601 603-649',
  morningsun: '12 48-49 58-59 70-71 77-78 114 123 146 175-176 191-192 196 212 267 338 420-421 465 468 519-521 636-637',
  present: '25-26 35-36 39-40 113 172-176 183-184 209-210 225 241-242 298 440 468',
  tearfullook: '185 311-312 370 438 504-505',
  wish: '25-26 35-36 39-40 124 133-136 172-178 196-197 203 238 280-282 300-301 311-312 314 327 358-359 370-373 380 385 433 463 468 470-471 475 519-521 531 594',
  eruption: '155-157 244 323-324 383 485',
  octazooka: '116-117 223-224 230 302',
  cottonguard: '179-181 187-189 333-334 354 546-547 556 626',
  cottonspore: '179-181 187-189 315 331-332 406-407 546-547 556',
  armthrust: '214 296-297 499-500',
  crosspoison: '15 41-42 46-47 68 72-73 123 141 151 167-169 207 212 254 347-348 416 451-452 454 472 545 569 595-596',
  toxicthread: '167-168',
  bounce: '35-36 39-40 77-78 106 116-119 129-130 151 167-168 170-171 174 183-184 186-190 211 223-226 230 232 234 255-257 275 298 318-321 325-326 339-340 359 367-370 424 427-428 453-454 456-458 489-490 494 522-523 535-537 550 556 566-567 570-571 585-586 594-596 603-604 618-620 638 640 647',
  defog: '6 12 15-18 21-22 41-42 49 83 123 142 144-146 149 151 163-164 166 169 176 178 193 198 207 212 225-227 249-250 255-257 267 269 273-279 284 291 313-314 329-330 333-334 351 357-358 373 380-381 384 393-398 414 416 425-426 430 434-435 441 455-457 468-469 472 479 487 493 495-497 519-521 527-528 532-534 546-547 561 566-567 580-581 587 615 627-630 635 637 641-645',
  guardsplit: '63-65 111-112 213 327 343-344 380 410-411 464 562-563 605-606 616-617',
  powersplit: '96-97 122 213 283-284 343-344 381 439 562-563 605-609',
  powertrick: '63-68 204-205 207 213 307-308 343-344 472',
  psychoshift: '63-65 163-164 175-178 198 327 380-381 386 430 468 488 527-528 561',
  fellstinger: '15 46-47 168 211 283-284 331-332 402 416 451-452 542 589 649',
  infestation: '12 15 23-24 43-45 48-49 69-73 88-89 92-94 102-103 109-110 114 122 151 165-168 182 187-189 194-195 213 218-219 267 269 283-284 313-314 316-317 336 345-346 354-356 367-368 402 413-414 416 422-423 439 442 451-452 455 465 477 535-537 543-545 562-563 568-569 577-579 588-589 595-596 616-618 632 649',
  silverwind: '12 15 49 123 151 163-166 176-178 187-189 193 212 214 251 267 269 275 284 290-292 313-314 329-330 357 402 414 416 425-426 442 456-457 468-469 487 493 540-542 637',
  stickyweb: '167-168 213 283-284 402 540-542 596',
  headsmash: '32-34 95 185 208 222 231-232 299 304-306 369 408-409 476 498-500 550 559-560 566-567 633-635',
  beatup: '4-6 23-24 29-34 50-51 56-57 115 151 190 203 215 228-229 273-275 416 424 461 546-547 551-553 559-560 584 624-625 632 634-635',
  comeuppance: '228-229 430',
  honeclaws: '4-6 27-34 46-47 50-57 98-99 140-142 149 151 158-162 167-168 190 207 215-217 248 254-257 263-264 271-272 287-292 302 304-306 330 334-335 341-342 347-348 352 359 371-373 375-376 379-381 383-384 390-392 394-395 402 416 424 431-432 434-435 443-445 448 451-452 461 472 483-484 487 493 509-516 529-530 542 551-553 557-558 566-567 570-571 597-598 604 610-614 619-621 624-625 627-628 631-632 638 643-644 646 648-649',
  quash: '31 34 99 151 198-199 230 243-245 289 302 393-395 416 430 442 493',
  torment: '23-24 31 34 41-42 52-53 56-57 63-65 85 88-89 91-97 100-101 109-110 122 124 130 142 150-151 169 185 197-198 200 207-210 215-217 227-229 246-248 261-262 274-275 280-282 294-295 299 302-303 318-319 325-326 353-356 358-359 362 386 390-392 410-411 419 429-435 439 441-442 451-454 461 466-467 472 475-478 482 485 491 495-497 509-518 527-528 551-553 555 559-560 566-567 570-571 574-576 621 624-625 629-630 633-635 641-642',
  autotomize: '74-76 204-205 208 227 304-306 524-526 568-569 582-584 599-601',
  fairywind: '35-36 113 173 175-176 187-189 242 303 468 546-547',
  // Hoenn
  boomburst: '276-277 295 329-330 441',
  entrainment: '86-87 223-224 234 311-312 358 370 427-428 433 531 542 548-549 632',
  mindreader: '60-62 96-97 106-107 144 186 236-237 283-284 286 290-292 307-308 315 406-407 447-448 540-542 616-617',
  nobleroar: '321 643-644 646',
  shedtail: '254',
  simplebeam: '54-55 83 177-178 263-264 300-301 325-326 381 527-528 531 605-606 649',
  mysticalfire: '6 35-38 77-78 122 136 146 151 175-176 250 280-282 380-381 429 467-468 475 494 555 607-609 637 643',
  waterspout: '7-9 223-224 320-321 382 592-593',
  aromatherapy: '35-36 45-47 113 152-154 173 187-189 242 314-315 407 416 420-421 440 492 548-549 585-586',
  leafage: '252-254 387-389 420-421 459-460',
  spikyshield: '332 511-512 556',
  frostbreath: '87 91 124 131 144 151 225 238 361-365 378 459-460 471 478 582-584 613-615',
  hail: '7-9 54-55 60-62 72-73 79-80 86-87 90-91 98-99 113 115-121 124 130-131 134 138-141 144-145 147-151 158-160 170-171 183-184 186 194-195 199 211 215 220-222 225-226 230 238 242 245 249 258-260 270-272 278-279 298 318-321 337 339-342 349-351 359 361-370 378 382 393-395 418-419 422-423 440 456-461 471 473 478 484 489-490 493 501-503 515-516 535-537 550 580-584 592-594 613-615 646-647',
  forcepalm: '286 296-297 307-308 447-448 532-534 619-620',
  headlongrush: '297 389',
  magicroom: '40 63-65 96-97 122 124 150-151 177-178 196 200 234 238 251 280-282 337 353-354 380 385 429 439 475 480-482 488 561 574-576 648',
  tailglow: '313 490',
  grudge: '37-38 92-94 109-110 200 280-282 292 353-356 429 442 475 477 562-563',
  powertrip: '56-57 331-332 335 393-395 551-553',
  metalburst: '111-112 302-306 410-411 464 483 589 625 632 638',
  // Sinnoh
  confide: '1-9 12 15-128 130-131 133-200 203-234 236-264 267 269-359 361-373 375-400 402-411 413-414 416-493 494-601 603-649',
  ragingfury: '58-59 392',
  aquacutter: '475 501-503',
  leaftornado: '71 275 357 455 495-497',
  strengthsap: '43-45 69-71 182 187-189 426 592-593',
  auroraveil: '124 144 151 225 238 378 460 471 478 582-584 615',
  sacredsword: '475 501-503 638-640 647',
  venomdrench: '29-34 41-42 73 89 109-110 151 168-169 211 316-317 336 407 434-435 452-454 527-528 535-537 543-545 568-569 617',
  magiccoat: '35-36 39-40 63-65 72-73 79-82 96-97 100-101 120-122 124 137 150-154 163-164 173-178 196 199-200 203 206 222 233 238 251 280-282 299 302 307-308 325-326 337-338 343-344 350 352-354 358-359 380-381 385-386 411 425-429 433 439 462 468 474-476 480-482 487-488 493 494 517-518 527-528 531 540-542 561-563 574-579 582-584 592-594 599-601 605-606 615 622-623 648-649',
  partingshot: '441',
  aromaticmist: '416',
  flowershield: '192 420-421',
  // Unova
  bide: '25-26 98-99 138-139 165-166 172 191-192 204-206 213-214 222 241 258-260 273-275 290-292 307-308 328-330 361-362 393-395 401-402 417 478 504-505 532-534 538-539 548-549 564-565 590-591 613-614 616-618',
  naturalgift: '1-9 12 15-128 130-131 133-200 203-234 236-264 267 269-359 361-373 375-400 402-411 413-414 416-493 495-497 511-516 546-549 582-586',
  tailslap: '37-38 151 190 263-264 418-419 424 434-435 572-573',
  watersport: '54-55 60-62 86-87 118-119 158-160 183-184 186 226 271-272 278-279 283-284 298 315 339-340 350 363-365 368-370 380 393-395 399-400 406-407 418-419 458 489-490 501-503 515-516 580-581 592-594',
  circlethrow: '62 115 293-295 427-428 447-448 538',
  rototiller: '27-28 46-47 51 95 111-112 208 264 331-332 400 428 464 505 530 557-558',
  craftyshield: '358 562-563',
};
TM_COMPAT['492-sky'] = TM_COMPAT[492];
TM_COMPAT['646-white'] = TM_COMPAT['646-black'] = TM_COMPAT[646];
const OFFICIAL_TMS = TM_LIST.length; // 229
const EXTRA_TM_WHO = {}; // TM number → the species that can learn it
for (const [move, who] of Object.entries(EXTRA_TMS)) {
  const n = TM_LIST.length + 1;
  TM_LIST.push([n, move]);
  EXTRA_TM_WHO[n] = new Set(who.split(' ').flatMap((r) => { const [a, b = a] = r.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); }));
}

const learnKey = (mon) => { const k = `${mon.id}-${formOf(mon)}`; return LEARNSETS[k] ? k : mon.id; };
const _learnsetCache = {};
// A species' learnset: [[level, moveId], ...] sorted by level (0 = evolution move).
// id: a species, or the look of one with moves of its own (Wormadam's cloaks, Shaymin's Sky Forme, learnKey).
function learnsetOf(id) {
  if (_learnsetCache[id]) return _learnsetCache[id];
  const list = LEARNSETS[id].split(' ').map((s) => { const [lv, m] = s.split(':'); return [+lv, m]; });
  return (_learnsetCache[id] = list);
}
// The species' evolution moves (level 0 in its learnset).
function evolutionMoves(id) { return learnsetOf(id).filter(([lv]) => lv === 0).map(([, m]) => m); }
// The level an evolution move counts as for Pokémon created already evolved: the level the species evolves at
// (or 1 if it evolves another way).
function evoMoveLevel(id) { id = parseInt(id); const pre = preEvoOf(POKEMON[id], POKEMON[id].gen); return pre && pre.level ? pre.level : 1; }
const _tmCompatCache = {};
function tmNumbersOf(id) {
  if (!_tmCompatCache[id]) {
    _tmCompatCache[id] = new Set(TM_COMPAT[id] ? TM_COMPAT[id].split(' ').filter(Boolean).map(Number) : []);
    for (const [n, who] of Object.entries(EXTRA_TM_WHO)) if (who.has(parseInt(id))) _tmCompatCache[id].add(+n);
  }
  return _tmCompatCache[id];
}
const tmId = (n) => 'tm' + String(n).padStart(3, '0');
// The last TM each region came with, in the order of the regions. A finished region's Mart and Pokédex leave out the later ones.
const LAST_TMS = [462, 495, 515, 527, 534];
const tmsUpTo = (gen) => TM_LIST.filter(([n]) => n <= (LAST_TMS[gen - 1] || Infinity));
const TM_MOVE = Object.fromEntries(TM_LIST.map(([n, m]) => [tmId(n), m]));
function canLearnTm(mon, itemId) { const n = +itemId.slice(2); return tmNumbersOf(learnKey(mon)).has(n); }
