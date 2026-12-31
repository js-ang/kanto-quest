// Learnsets and TMs from the latest games: Scarlet/Violet where the Pokémon is in it, else Sword/Shield,
// else Let's Go Pikachu/Eevee, or Brilliant Diamond/Shining Pearl for Johto's (the game is noted after each line).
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
};

// The other moves as TMs, from TM230 on, in the order of the types. The numbers are this game's own.
// Each one lists who can learn it: every species that learns it in any official game by level-up, TM, tutor or as an egg
// move, or whose pre-evolution does (Pokémon Showdown's data), and those that learn it by level-up here.
// Without a TM: SIGNATURE_MOVES, Struggle, and moves no Pokémon here can learn (spiritbreak).
const SIGNATURE_MOVES = ['conversion', 'conversion2', 'lovelykiss', 'ragingbull', 'kinesis', 'psystrike', 'ragefist', 'volttackle', 'bonemerang', 'transform',
  'sketch', 'aeroblast', 'sacredfire', 'milkdrink', 'chillyreception', 'twinbeam', 'hyperdrill', 'triplekick'];
const EXTRA_TMS = {
  acupressure: '72-73 84-85 118-119 211 213',
  afteryou: '35-36 43-47 79-80 143 151 173 175-176 179-182 185 191-192 194-195 199 213 218-219 241',
  bellydrum: '4-6 35-36 60-62 79-80 104-105 108 126 143 173 183-184 186 199 216-217 240',
  bind: '1-3 23-24 69-73 95 108 114 127 130 138-139 147-149 151 206 208 213 224',
  block: '3 74-76 79-80 89 95 102-103 112 131 143 151 158-160 185 199 205 208 232 241-242 248',
  copycat: '35-36 39-40 113 122 124 133-136 173-174 183-185 196-197 238 242',
  covet: '19-20 25-28 35-40 52-53 56-59 83 106-107 113 115 122 124-126 133-136 143 151 155-157 161-162 172-176 183-185 190 196-197 209-210 213 216-217 236-240 242',
  crushclaw: '27-28 111-112 115 155-157 215',
  cut: '1-6 15 19-20 27-34 43-47 50-53 69-73 83 98-99 108 112 114-115 123 127 141 149 151 152-162 182 190-192 196-197 207-208 212 214-217 227 243-245 248 251',
  defensecurl: '1-9 19-20 25-36 39-40 52-53 56-57 60-62 74-76 95 108 113 143 151 155-157 161-162 172-176 179-181 183-190 194-195 200 204-206 208-211 213 215-224 231-233 241-242 251',
  disable: '23-24 29-34 37-40 48-49 54-55 64-65 79-80 86-89 92-94 96-97 108 115-117 150 167-168 174 199 230 234',
  doublehit: '84-85 110 115 123 127 169 190 203 212 215',
  doubleteam: '1-9 12 15-128 130-131 133-151 152-200 203-234 236-251',
  echoedvoice: '1-6 21-22 25-26 29-36 39-40 50-53 77-80 84-87 104-105 113 124 131 133-136 151 152-154 161-164 172-176 179-181 186 196-197 199-200 203 231-232 238 241-242 249-251',
  explosion: '74-76 81-82 88-95 100-103 109-110 151 185 204-205 208 211 219 222',
  extremespeed: '59 147-149 243-245',
  fakeout: '7-9 25-26 52-53 86-87 106-107 115 122 124 172 190 215 225 236-238',
  feint: '25-26 52-53 83 106-107 123 125 127 141 193 207 212 214-215 227-229 236-237 239',
  flail: '7-9 25-28 37-38 43-47 52-53 74-76 83-85 95 98-99 114 116-119 127 129-130 133-136 140-141 143 152-154 158-160 170-172 182 185 196-197 204-206 208 211 214 220-224 230-232',
  focusenergy: '15 19-22 29-34 56-57 66-68 83 104-107 115-117 123 126-128 133-136 151 161-162 168 196-197 212 216-217 223-224 230-232 236-237 240 246-248',
  followme: '35-36 125-126 161-162 175-176 239-240',
  furyattack: '15 21-22 32-34 78 83-85 111-112 118-119 127 214 221 227 232',
  furyswipes: '4-6 19-20 27-31 46-47 50-57 155-157 161-162 167-168 190 215-217',
  glare: '23-24 206',
  growl: '1-6 21-22 25-26 29-31 35-36 50-53 77-80 84-87 104-105 113 115 131 133-136 152-154 161-164 172 175-176 179-181 187-189 196-197 199-200 203 209-210 231-232 241-242',
  growth: '1-3 43-47 69-71 103 114 182 191-192',
  guillotine: '98-99 127 207',
  harden: '11-12 14-15 74-76 88-89 95 98-99 120-121 127 140-141 143 185 207-208 211 214 218-219 222',
  headbutt: '1-9 12 15-128 130-131 133-151 152-162 165-169 172-176 179-190 193-197 199-200 203-217 220-222 225-226 228-234 236-237 239-249',
  hornattack: '32-34 111-112 118-119 128 138-139 214 221 232',
  horndrill: '30-34 77-78 86-87 111-112 118-119 128 131 139 148-149 151',
  howl: '37-38 58-59 155-157 228-229 243',
  hyperfang: '19-20',
  lastresort: '19-20 35-36 39-40 52-53 83 113 115 133-137 143 151 161-162 173-176 190 196-197 206 209-210 216-217 231-234 242 251',
  leer: '4-6 21-24 32-34 56-59 66-68 83 90-91 98-99 104-105 107 111-112 115-117 123 125-126 128 130 136 138-141 144-149 155-160 177-178 209-210 212 214-217 227-230 234 239-240 243-248',
  lockon: '81-82 137 223-224 233',
  meanlook: '41-42 88-89 92-94 124 163-164 169 197-198 200 203 238',
  megakick: '4-9 25-26 31 34-36 39-40 54-57 61-68 76 80 94 96-97 104-108 112-113 115 122 124-126 141 143 149-151 157-160 172-176 180-181 183-186 190 195 199 209-210 215-217 225 236-242 248',
  megapunch: '4-9 25-26 31 34-36 39-40 54-57 61-68 74-76 80 94 96-97 104-108 112-113 115 122 124-126 143 149-151 157-160 165-166 172-176 180-181 183-186 190 195 199 209-210 215-217 225 236-242 248',
  mimic: '1-9 12 15-128 130-131 133-151 152-200 203-234 236-251',
  minimize: '35-36 40 88-89 113 120-121 211 242',
  payday: '25-26 31 34 52-57 78-80 86-87 112 133-136 143 150-151 187-189 196-197 199',
  perishsong: '39-40 86-87 92-94 104-105 124 131 174 183-184 186 198 200 238 251',
  playnice: '25-26 39-40 172 216-217',
  pound: '35-36 39-40 60-62 88-89 96-97 113 115 122 124 151 173-176 186 192 238 242',
  quickattack: '16-22 25-26 37-38 41-42 77-78 83-85 118-119 123 125 127 133-136 155-157 161-162 169 172 177-178 190 193 196-198 207 212 215 225 237 239 243',
  rage: '1-9 12 15-128 130-131 133-151 158-160 169 182 186 196-197 199 206 208-210 212 228-230 233-234 242',
  rapidspin: '7-9 27-28 72-73 90-91 106-107 120-121 140-141 204-205 225 232 236-237',
  razorwind: '1-3 12 16-18 21-22 41-42 49 83 116-117 123 141-142 144-146 149 151 158-160 169 197 203 207 212 225 227 230',
  recover: '64-65 120-121 137 150 194-195 218-219 222 233 249-251',
  recycle: '35-36 39-40 63-65 79-82 96-97 100-101 113 120-122 124 137 143 150-151 163-164 173-174 199 203 225 233 238 242',
  reflecttype: '73 92-94 120-121 138-139 151',
  retaliate: '19-20 35-36 39-40 52-53 56-59 66-68 83 104-108 113 115 128 133-136 143 151 161-162 176 190 196-198 203 206 209-210 214-217 228-229 234 236-237 241-242 246-248',
  round: '1-9 12 15-128 130-131 133-151 152-200 203-234 236-251',
  safeguard: '1-3 12 26-28 35-40 45 58-59 63-65 72-73 79-80 86-87 96-97 113 115 122-123 131 146-151 152-154 165-166 173-176 179-182 191-192 194-196 199 202 212-213 222 242 249-251',
  scratch: '4-6 27-31 46-47 50-57 140-141 158-162 190 215-217',
  screech: '19-20 23-24 39-40 42 46-57 72-73 81-82 88-91 95 100-101 104-105 108-110 124-126 140-141 143 151 158-160 163-171 174 179-181 186 190 193 197-198 200 206-208 215 222-224 239-240 246-248',
  selfdestruct: '39-40 74-76 88-95 100-103 109-110 143 150-151 185 204-205 208 211 218-219 222 233',
  shellsmash: '7-9 90-91 138-139 213 219',
  sing: '35-36 39-40 113 124 131 173-174 183-184 238 242',
  slackoff: '79-80 199',
  slam: '23-26 69-71 86-87 95 98-99 108 114 138-139 147-149 161-162 183-185 190 194-195 208 226 231-232',
  slash: '4-6 27-28 46-47 50-53 83 98-99 123 127 140-141 158-162 207 212 214-217 227',
  smokescreen: '4-6 109-110 116-117 126 155-157 218-219 230 240 244',
  snore: '1-12 15-128 130-131 133-151 152-200 203-234 236-251',
  softboiled: '35-36 113 151 173 175-176 242',
  spitup: '23-24 39-40 71 86-89 109-110 171 194-195 211 218-219',
  splash: '35-36 60-62 116-117 129-130 173 183-184 186-189 202 225-226 230',
  stockpile: '23-24 39-40 71 86-89 109-110 143 171 194-195 211 218-219',
  stomp: '77-80 98-99 103 108 111-112 115 128 199 203 234 241 244 246-248',
  strength: '1-9 20 23-36 39-40 54-59 61-62 66-68 74-80 86-89 94-95 98-99 102-108 111-113 115 125-128 130-131 134-136 142-143 149-151 153-154 156-157 159-160 162 166 180-181 183-186 190 195 199 203-210 212-217 219-222 229 231-232 236-237 241-244 248-250',
  supersonic: '12 29-34 41-42 48-49 72-73 81-82 84-85 90-91 108 118-119 138-139 142 147-149 163-166 169-171 183-184 193 211 223-224 226',
  swagger: '1-9 12 15-128 130-131 133-151 152-200 203-234 236-251',
  swallow: '23-24 39-40 71 86-89 109-110 143 171 194-195 218-219',
  sweetscent: '1-3 12 15 43-49 69-71 114 124 151 152-154 165-166 182 187-189 191-192 204-205 213 216-217 238 241 251',
  tackle: '1-3 7-12 16-20 29-34 37-38 48-49 74-82 90-91 95 100-101 106-107 109-112 120-121 128-130 133-137 143 152-166 173-176 179-181 183-185 187-189 191-193 196-197 199 203-205 208-211 214 216-217 220-222 226 228-229 231-234 236-237 240-242 246-248',
  tailwhip: '7-9 19-20 25-26 29-31 37-38 52-55 77-78 104-105 111-113 115 118-119 128 133-136 152-154 172 183-184 187-190 194-197 209-210 242',
  teeterdance: '43-45 122 182',
  thrash: '32-34 56-59 77-78 84-85 104-105 108 111-112 124 127-128 130 155-160 214 216-217 221 234 246-248',
  tickle: '25-26 35-36 43-45 66-73 98-99 114 122 131 133-136 138-139 172-173 182-184 190 196-197',
  triattack: '21-22 35-36 39-40 51 63-65 79-80 82 84-85 90-91 96-97 113 120-121 137 150-151 175-176 199 233 242',
  visegrip: '98-99 127',
  whirlwind: '12 16-18 21-22 41-42 49 83-85 142-146 151 163-164 169 193 198 227 249-250',
  workup: '1-9 16-22 27-28 35-36 39-40 50-53 56-57 62 66-68 83-85 106-108 113 115 128 133-136 143 151 152-164 173-176 183-184 190 196-197 203 209-210 214 216-217 234 236-237 241-242',
  wrap: '23-24 69-73 108 147-149 213 224',
  yawn: '7-9 54-55 79-80 133-136 143 175-176 194-197 199 206 216-219 230',
  blazekick: '6 106 151',
  ember: '4-6 37-38 58-59 77-78 126 136 146 155-157 218-219 228-229 240 244',
  flameburst: '4-6 37-38 58-59 126 155-157 218-219 240',
  flamewheel: '19-20 58-59 77-78 126 155-157 240 244',
  incinerate: '4-6 31 34-40 58-59 66-68 74-80 88-89 104-105 108-113 115 126 128 130 136 142-143 146-151 155-157 173-176 199 206 209-210 218-219 223-224 228-229 240 242 244 248 250',
  inferno: '4-6 37-38 77-78 155-157 218-219 228-229',
  lavaplume: '126 136 155-157 218-219 240 244',
  aquajet: '7-9 55 86-87 140-141 147-149 158-160 183-184 211',
  aquaring: '7-9 72-73 86-87 90-91 118-119 134 170-171 183-184 222 226',
  aquatail: '7-9 23-24 31 34 54-55 79-80 86-87 108 111-112 115 118-119 130-131 134 141-142 147-151 158-162 171 183-184 194-195 199 206-208 211 226 248-249',
  brine: '7-9 54-55 72-73 79-80 86-87 90-91 98-99 116-117 120-121 130-131 134 138-141 151 170-171 199 211 222-224 226 230 245 249',
  bubblebeam: '7-9 19-20 30-31 33-36 39-40 52-55 60-62 72-73 79-80 86-87 90-91 98-99 104-105 108 112-113 115-121 124 130-131 134 138-141 143-144 147-151 158-160 170-171 173 183-184 186 199 211 222-224 226 230 242 245',
  crabhammer: '98-99 207',
  dive: '7-9 54-55 60-62 72-73 79-80 86-87 90-91 98-99 116-121 130-131 134 138-139 141 149-151 158-160 170-171 183-184 186 194-195 199 211 223-224 226 230 245 249',
  lifedew: '7-9 35-36 90-91 113 131 150-151 175-176 222 242 250-251',
  razorshell: '80 90-91 98-99 141 151 199',
  soak: '54-55 118-119 170-171 183-184 223-224',
  watergun: '7-9 19-20 30-31 33-36 39-40 52-55 60-62 72-73 79-80 86-87 90-91 98-99 104-105 108 112-113 115-121 124 130-131 134 138-141 143-144 147-151 158-160 170-171 183-184 186 194-195 199 211 222-224 226 230-232 242 245',
  wavecrash: '7-9 230',
  withdraw: '7-9 80 90-91 138-139 213',
  discharge: '25-26 81-82 100-101 125 135 137 145 170-172 179-181 233 239 243',
  magnetrise: '25-26 81-82 100-101 125 135 137 151 172 179-181 205 208 233 239 243',
  magneticflux: '101 145 181',
  nuzzle: '25-26 172',
  shockwave: '19-20 25-26 29-36 39-40 52-53 63-65 81-82 88-89 100-101 108-115 122 125 128 131 135 137 143 145 147-151 161-162 170-176 179-181 190 200 203 206 209-211 233-234 239 241-243 248-251',
  spark: '25-26 81-82 100-101 170-172 233 239 243',
  thundershock: '25-26 81-82 100-101 125 135 137 145 172 179-181 233 239 243',
  zapcannon: '25-26 35-36 39-40 52-53 63-65 79-82 88-89 92-94 96-97 100-101 109-113 115 120-122 125 128 130-131 135-137 143 145 147-151 170-176 179-181 190 196-197 199-200 203 205-206 209-210 216-217 233 239 241-243 249-250',
  absorb: '41-47 102-103 114 140-141 167-169 182 187-189 191-192',
  ingrain: '1-3 43-45 69-71 102-103 114 152-154 182 191-192 222',
  leafblade: '71 83 151 154 182 251',
  leechseed: '1-3 43-47 102-103 114 152-154 182 187-189 191-192 251',
  megadrain: '1-3 12 15 23-24 41-49 69-73 88-89 92-94 102-103 114 140-141 151 169 182 187-189 191-192',
  petaldance: '1-3 43-45 154 182 192',
  powerwhip: '1-3 69-71 103 108 114 130 151',
  razorleaf: '1-3 43-45 69-71 83 152-154 182 191-192',
  sleeppowder: '1-3 12 43-49 69-71 102-103 114 182 187-189',
  spore: '46-47',
  stunspore: '12 43-49 69-71 102-103 114 182 187-189',
  synthesis: '1-3 43-47 69-71 102-103 114 151 152-154 182 187-189 191-192 251',
  vinewhip: '1-3 69-71 114 152-154',
  woodhammer: '103 185',
  worryseed: '1-3 43-47 54-55 69-71 102-103 114 151 152-154 182 187-189 191-192 251',
  aurorabeam: '72-73 86-87 90-91 116-117 131 134 138-141 223-225 230 245',
  freezedry: '131 144 220-221 225',
  iceshard: '86-87 90-91 131 144 215 220-221 225 231-232',
  iciclecrash: '91 215 220-221',
  mist: '7-9 60-62 131 134 144 147-150 170-171 186 194-195 220-222 245 249',
  powdersnow: '124 144 220-221 238',
  sheercold: '87 131 144 225 245',
  axekick: '106',
  counter: '4-9 19-20 25-36 39-40 46-47 54-57 61-68 74-76 80 94 96-97 104-108 111-113 115 122-126 143 150-151 152-154 157-160 165-166 172-176 180-181 185-186 190 194-195 199 202 204-207 209-210 212 214-217 225 227-229 231-232 236-242 248',
  crosschop: '54-57 66-68 125-126 216-217 239-240',
  detect: '16-18 21-22 25-36 39-42 52-53 56-57 61-62 66-68 83 104-107 123 125-126 133-136 142 144-151 152-164 169 172-178 186 190 193 196-198 207 209-210 212 214-215 220-221 225 227-229 234 236-237 239-240 243-251',
  doublekick: '25-26 29-34 58-59 77-78 104-106 133-136 155-157 194-197 203 234',
  dynamicpunch: '4-9 25-28 31 34-36 39-40 54-57 62-68 74-76 80 88-89 94 96-97 104-108 112-113 115 122 124-126 143 149-151 157-162 165-166 180-181 183-186 190 194-195 199 209-210 215-217 238-242 248',
  finalgambit: '19-20 50-51 56-57 83 213',
  hammerarm: '74-76 98-99 108 112 115 125 143 185 217 239 241',
  highjumpkick: '106-107 236-237',
  machpunch: '106-107 126 165-166 236-237 240',
  quickguard: '41-42 66-68 107 122-123 169 190 212 237',
  revenge: '19-20 56-57 66-68 83 106-107 127-128 151 190 204-205 211 214 237 248',
  rocksmash: '1-9 15 19-20 25-36 46-47 50-51 54-59 61-62 66-68 74-76 80 89 94-95 98-99 104-108 111-115 123 125-128 130-131 134-136 138-146 149-151 153-154 156-157 159-160 162 166 175-176 180-181 183-186 190 194-197 199 203-210 212-222 227-229 231-232 236-237 239-250',
  seismictoss: '4-9 25-28 31 34-36 39-40 54-57 61-68 74-76 80 94 96-97 104-108 112-113 115 122 124-127 139 141 143 150-151 157-160 172-176 180-181 183-186 190 195 199 209-210 214 216-217 224-225 236-242 248',
  stormthrow: '127',
  submission: '4-9 25-28 31 34-36 39-40 54-57 61-68 74-76 80 94 96-97 104-108 112-113 115 122 124-127 139 141 143 150-151 155-157 186 242',
  superpower: '31 34 59 62 66-68 74-76 98-99 106 111-112 127 136 141 143 149 151 158-160 183-184 209-210 212 216-217 220-221 231-232 246-248',
  vitalthrow: '66-68 127',
  acid: '23-24 43-45 69-73 108 182 213',
  acidarmor: '72-73 88-89 134 218-219',
  belch: '23-24 69-71 79-80 86-89 108-110 126 143 199 240-241',
  clearsmog: '54-55 69-71 92-94 109-110 116-117 126 218-219 230 240',
  coil: '23-24 162 206',
  gastroacid: '23-24 43-45 69-71 143 151 182 213',
  poisonfang: '23-24 29-31 41-42 48-49 169',
  poisongas: '88-89 92-94 96-97 109-110 240',
  poisonpowder: '1-3 12 43-49 69-71 102-103 114 152-154 182 187-189',
  poisonsting: '13-15 23-24 27-34 72-73 167-168 207 211',
  sludge: '1-3 88-89 109-110',
  smog: '92-94 109-110 126 136 218-219 228-229 240',
  bonerush: '104-105',
  fissure: '6 9 23-24 27-28 31 34 50-51 61-62 66-68 74-76 79-80 95 104-105 108 111-112 115 128 131 143 151 186 199 208 220-221 231-232',
  mudbomb: '23-24 50-51 54-55 60-62 88-89 113 186 190 194-195 207 220-221 242',
  sandattack: '16-18 27-28 50-51 74-76 83 111-112 133-136 138-141 179-181 190 196-197 207 227 234',
  drillpeck: '21-22 84-85 145 177-178 198 225 227',
  gust: '12 16-18 41-42 49 83 144 146 169 193 198 245 249-250',
  mirrormove: '16-18 21-22 83-85 163-164 175-176 198',
  peck: '15 21-22 32-34 83-87 118-119 144-146 163-164 175-178 198 221 225 227',
  pluck: '16-22 41-42 83-85 144-146 151 163-164 169 177-178 198 225 227 250',
  roost: '6 12 15-18 21-22 41-42 49 83-85 123 142 144-146 149 151 163-166 169 176-178 193 198 206-207 212 226-227 249-250',
  skyattack: '16-18 21-22 83-85 142 144-146 151 163-164 169 176-178 198 225 227 249-250',
  wingattack: '4-6 16-18 41-42 123 142 146 149 163-164 169 193 198 207 212 226-227',
  allyswitch: '35-36 39-40 50-51 63-65 77-78 92-94 96-99 113 121-122 124 137 150-151 177-178 196 199-200 203 205 233 236-237 242 251',
  confusion: '7-9 12 32-34 48-49 54-55 63-65 79-80 96-97 102-103 114 122 124 150-151 163-164 174 187-189 196 199-200 203 234 238 251',
  cosmicpower: '35-36 120-121 151 177-178',
  dreameater: '12 35-36 38-40 49 52-53 63-65 79-80 92-94 96-97 102-103 108 113 121-122 124 131 137 150-151 163-164 173-178 190 193 196-200 203 206-207 215 228-229 233-234 238 242 249-251',
  extrasensory: '37-38 102-103 155-157 163-164 175-176 200 234 243-245 249-250',
  guardswap: '63-65 96-97 122 137 150-151 177-178 194-195 197 203 218-219 227 233',
  healpulse: '35-36 39-40 79-80 113 152-154 173-174 199 242',
  healingwish: '35-38 113 122 242 251',
  hypnosis: '37-38 41-42 52-55 60-62 77-78 92-94 96-97 102-103 122 163-164 169 186 193 200 234',
  mirrorcoat: '7-9 72-73 100-101 144 202-203 222 226 245',
  powerswap: '37-38 63-65 102-103 114 122 126 137 150-151 177-178 196 203 233 240',
  psychocut: '64-65 96-97 103 121 123-124 141 150-151 212 215 251',
  roleplay: '35-40 54-57 63-68 94 96-97 106-107 122 124 128 150-151 173-174 185 190 228-229 234 236-238',
  teleport: '12 35-36 39-40 49 59 63-65 79-82 90-91 96-97 100-103 113 120-122 124-126 137 150-151 177-178 199 233 242',
  wonderroom: '35-36 54-55 63-65 79-80 92-94 121-122 124 137 150-151 173 197 199-200 233 238 249 251',
  furycutter: '1-6 15 27-28 31 34 46-47 55 76 80 83 98-99 104-105 112 115 118-119 123 127 141 149 151 152-154 156-157 159-162 190 199 207 212 214-217 227 248',
  megahorn: '34 78 86-87 111-112 118-119 128 131 151 167-168 214 234',
  pinmissile: '15 28 91 135 139 151 167-168 204-205 211 214',
  quiverdance: '12 49 182',
  ragepowder: '12 46-49 114 167-168 187-189',
  signalbeam: '9 12 25-26 35-36 48-49 54-55 63-65 79-82 86-87 91 96-97 100-101 116-122 124-125 131 134-135 137 144-145 150-151 167-168 170-173 175-181 193 196 199 203 205 211 223-226 230 233-234 238-239 243 245 249-251',
  stringshot: '1-3 10-15 46-49 127 151 165-168 193 204-205 213 223-224 226',
  twineedle: '15 90-91 167-168',
  ancientpower: '4-6 50-51 74-76 95 98-99 102-105 111-112 114 131 138-142 144-146 150-151 152-154 158-160 175-176 193-195 199 206 208 213 218-222 231-232 246-251',
  rockpolish: '74-76 95 111-112 138-142 151 185 205 207-208 213 219 222 232 246-248',
  rockthrow: '74-76 95 111-112 138-142 185 208 213 218-219 246-248',
  rollout: '7-9 25-28 35-36 39-40 74-76 81-82 95 100-103 108-113 120-121 138-141 143 151 155-157 161-162 165-166 172-176 183-185 194-195 204-206 208 211 213 216-219 222 225 231-232 237 241-242',
  wideguard: '46-47 68 74-76 95 99 106 122 142 208 226 237',
  astonish: '21-22 41-42 50-51 92-94 169 190 198 200 203 206 211 234',
  destinybond: '92-94 109-110 200 202 211 225 228-229',
  lick: '86-89 92-94 108 124 143 209-210 216-217 238',
  shadowpunch: '88-89 93-94',
  shadowsneak: '88-89 167-168 200',
  dragonbreath: '4-6 58-59 95 116-117 130-131 142 147-149 151 208 230 248-250',
  dragonrush: '4-6 111-112 147-149 206 249',
  dualchop: '56-57 62 66-68 125-126 151 181 212 239-240',
  twister: '6 12 16-18 21-22 41-42 49 83 95 116-117 120-121 130 142 144-149 151 163-164 169 176-178 198 208 226-227 230 237 249-250',
  assurance: '15 19-22 41-42 50-53 56-57 68 84-85 109-110 115 123 128 142 151 169 197-198 203 211-212 214 223-227 232 246-248',
  bite: '4-9 19-20 23-24 29-31 41-42 52-53 58-59 115 130 133-136 138-139 142-143 158-160 169 196-197 206 209-210 215 220-221 228-229 234 243-248',
  feintattack: '16-18 21-22 37-42 50-53 84-85 126-127 163-164 169 174 177-178 185 193 197-198 207 209-210 215-217 228-229 240',
  flatter: '29-34 96-97 158-160 179-181 198',
  memento: '37-38 50-51 88-89 109-110 187-189 200 218-219 225',
  nightslash: '27-28 51-53 56-57 83 98-99 123 141 167-169 198 207 212 214 216-217 227',
  payback: '15 23-24 37-38 41-42 52-53 56-57 62 66-68 72-73 85 88-95 109-112 122 124 128 130 142 151 169 186 190 197-198 200 204-205 207-211 215-217 224 227-229 238 246-248',
  suckerpunch: '19-20 23-24 32-34 50-51 69-71 74-76 92-94 100-101 106 115 122 151 161-162 167-168 170-171 177-178 185 197-198 200 203 222 228-229 234 237 251',
  switcheroo: '23-24 53 97 187-190',
  bulletpunch: '66-68 106-107 212 236-237',
  irontail: '4-9 19-20 23-38 52-59 63-65 77-80 83 86-87 95 104-105 108 111-113 115 125-126 128 130-131 133-137 142 147-151 152-162 172-173 179-181 183-184 190 194-197 199 203 206-208 210 215 228-229 231-234 240-249',
  meteormash: '35-36',
  mirrorshot: '81-82 205',
  steelwing: '6 16-18 21-22 41-42 83-85 123 142 144-146 149 151 163-164 169 176-178 193 198 207 212 225 227 249-250',
  babydolleyes: '37-38 133-136 161-162 172-173 175-176 196-197 216-217 220-221 242',
  moonblast: '35-36 43-45 89 163-164 173 175-176 182',
  moonlight: '35-36 43-45 102-103 173 182 197',
  sweetkiss: '25-26 35-36 39-40 113 124 172-176 238 242',
  // New with Johto (TM463 and up), also for the older Pokémon that could learn them
  attract: '1-9 12 15-80 83-99 102-128 130-131 133-136 138-143 147-149 151-200 203-232 234 236-242 246-248',
  cometpunch: '56-57 66-68 107 115 122 150 165-166 181',
  healbell: '35-36 39-40 113 124 131 133-136 144 149 151 170-171 174-176 179-181 196-197 200 209-210 238 241-242 251',
  hiddenpower: '1-9 12 15-128 130-131 133-201 203-234 236-251',
  morningsun: '12 48-49 58-59 70-71 77-78 114 123 146 175-176 191-192 196 212',
  present: '25-26 35-36 39-40 113 172-176 183-184 209-210 225 241-242',
  tearfullook: '185',
  wish: '25-26 35-36 39-40 124 133-136 172-178 196-197 203 238',
  eruption: '155-157 244',
  octazooka: '116-117 223-224 230',
  cottonguard: '179-181 187-189',
  cottonspore: '179-181 187-189',
  armthrust: '214',
  crosspoison: '15 41-42 46-47 68 72-73 123 141 151 167-169 207 212',
  toxicthread: '167-168',
  bounce: '35-36 39-40 77-78 106 116-119 129-130 151 167-168 170-171 174 183-184 186-190 211 223-226 230 232 234',
  defog: '6 12 15-18 21-22 41-42 49 83 123 142 144-146 149 151 163-164 166 169 176 178 193 198 207 212 225-227 249-250',
  guardsplit: '63-65 111-112 213',
  powersplit: '96-97 122 213',
  powertrick: '63-68 204-205 207 213',
  psychoshift: '63-65 163-164 175-178 198',
  fellstinger: '15 46-47 168 211',
  infestation: '12 15 23-24 43-45 48-49 69-73 88-89 92-94 102-103 109-110 114 122 151 165-168 182 187-189 194-195 213 218-219',
  silverwind: '12 15 49 123 151 163-166 176-178 187-189 193 212 214 251',
  stickyweb: '167-168 213',
  headsmash: '32-34 95 185 208 222 231-232',
  beatup: '4-6 23-24 29-34 50-51 56-57 115 151 190 203 215 228-229',
  comeuppance: '228-229',
  honeclaws: '4-6 27-34 46-47 50-57 98-99 140-142 149 151 158-162 167-168 190 207 215-217 248',
  quash: '31 34 99 151 198-199 230 243-245',
  torment: '23-24 31 34 41-42 52-53 56-57 63-65 85 88-89 91-97 100-101 109-110 122 124 130 142 150-151 169 185 197-198 200 207-210 215-217 227-229 246-248',
  autotomize: '74-76 204-205 208 227',
  fairywind: '35-36 113 173 175-176 187-189 242',
};
const OFFICIAL_TMS = TM_LIST.length; // 229
const EXTRA_TM_WHO = {}; // TM number → the species that can learn it
for (const [move, who] of Object.entries(EXTRA_TMS)) {
  const n = TM_LIST.length + 1;
  TM_LIST.push([n, move]);
  EXTRA_TM_WHO[n] = new Set(who.split(' ').flatMap((r) => { const [a, b = a] = r.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); }));
}

const _learnsetCache = {};
// A species' learnset: [[level, moveId], ...] sorted by level (0 = evolution move).
function learnsetOf(id) {
  if (_learnsetCache[id]) return _learnsetCache[id];
  const list = LEARNSETS[id].split(' ').map((s) => { const [lv, m] = s.split(':'); return [+lv, m]; });
  return (_learnsetCache[id] = list);
}
// The species' evolution moves (level 0 in its learnset).
function evolutionMoves(id) { return learnsetOf(id).filter(([lv]) => lv === 0).map(([, m]) => m); }
// The level an evolution move counts as for Pokémon created already evolved: the level the species evolves at
// (or 1 if it evolves another way).
function evoMoveLevel(id) { const pre = preEvoOf(POKEMON[id], POKEMON[id].gen); return pre && pre.level ? pre.level : 1; }
const _tmCompatCache = {};
function tmNumbersOf(id) {
  if (!_tmCompatCache[id]) {
    _tmCompatCache[id] = new Set(TM_COMPAT[id] ? TM_COMPAT[id].split(' ').filter(Boolean).map(Number) : []);
    for (const [n, who] of Object.entries(EXTRA_TM_WHO)) if (who.has(id)) _tmCompatCache[id].add(+n);
  }
  return _tmCompatCache[id];
}
const tmId = (n) => 'tm' + String(n).padStart(3, '0');
// The last TM each region came with, in the order of the regions. A finished region's Mart and Pokédex leave out the later ones.
const LAST_TMS = [462, 495];
const tmsUpTo = (gen) => TM_LIST.filter(([n]) => n <= (LAST_TMS[gen - 1] || Infinity));
const TM_MOVE = Object.fromEntries(TM_LIST.map(([n, m]) => [tmId(n), m]));
function canLearnTm(mon, itemId) { const n = +itemId.slice(2); return tmNumbersOf(mon.id).has(n); }
