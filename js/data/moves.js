// Moves, with the official numbers and effects from the latest games (Pokémon Showdown's move data).
// Every move a Kanto Pokémon learns by level-up or TM is here, plus a few older moves.
// M(id, name, type, cat, pow, acc, pp, extra). cat: P = physical, S = special, X = status. acc 0 = never misses.
// pow 0 on a damaging move means its power is worked out in battle (see movePower in battle.js).
// Optional fields:
//   prio        priority bracket (Quick Attack = 1)
//   target      who it affects when not the foe: 'self', 'side' (your side), 'foeSide', 'field', 'ally' (fails in singles)
//   spread      hits all foes in doubles (Wide Guard blocks it)
//   status      { s: 'brn'|'psn'|'tox'|'par'|'slp'|'frz', chance }   (chance 100 for pure status moves)
//   confuse / flinch   percent chance
//   stat        { who: 'foe'|'self', ch: { atk: -1, ... }, chance }   stat stages (acc = accuracy, eva = evasion)
//   selfStat    { ch, chance }   a second stat change, on the user, when stat is for the foe
//   sec         has added effects (Sheer Force removes them and powers the move up; Shield Dust blocks them)
//   crit        extra critical-hit stages (3 = always a critical hit)
//   drain / recoil / heal   fraction of damage dealt, or of max HP for heal
//   hits        2 or 3 = that many hits; 5 = 2-5 hits.  multiacc: each hit checks accuracy (Triple Axel)
//   fixed       'level' = damage equals the user's level.  ohko: one-hit KO move ('Ice' for Sheer Cold)
//   lock        'rampage' (2-3 turns, then confusion), 'rollout' (5 turns, power doubles), 'uproar' (3 turns)
//   charge / recharge   two-turn move / must rest the next turn
//   selfdestruct  the user faints ('always', 'ifHit')    crash: the user is hurt if it misses
//   pivot       the user switches out after it ('pass' = Baton Pass)    forceSwitch: drags the target out
//   bind        traps and hurts the target for 4-5 turns
//   weather / terrain / field / side   what it sets: field = 'gravity' | 'trickroom' | 'wonderroom';
//               side = 'reflect' | 'lightscreen' | 'safeguard' | 'mist' | 'tailwind' | 'spikes' | 'toxicspikes' |
//               'stealthrock' | 'quickguard' | 'wideguard'
//   stall       Protect, Detect and Endure (they fail more often when used in a row)
//   calls       uses another move (Metronome, Mirror Move, Copycat, Sleep Talk)
//   atkStat 'def' (Body Press) / foeAtk (Foul Play) / defStat 'def' (Psyshock)   which stats it uses
//   sleepUsable, thaw (thaws the target), defrost (thaws the user), breaksProtect, future (Future Sight),
//   ignoreImmunity (hits through type immunity)
//   Flags: contact, punch, sound, pulse, powder, gravity (can't be used under Gravity), healMove (Heal Block stops it),
//   bypassSub, bounce (Magic Bounce reflects it), noProtect, noMirror, noMetronome, noSleepTalk, noCopycat, noEncore
//   zpow / maxpow   official Z-Move / Max Move power where the usual table doesn't apply
//   typeless    Struggle: no type, no STAB
// Moves with their own rules (Gyro Ball, Knock Off, Substitute, ...) are handled by id in battle.js.
const MOVES = {};
function M(id, name, type, cat, pow, acc, pp, extra = {}) {
  MOVES[id] = { id, name, type, cat, pow, acc, pp, prio: 0, ...extra };
}

// --- Normal
M('acupressure', 'Acupressure', 'Normal', 'X', 0, 0, 30, { target: 'self', noMirror: true });
M('afteryou', 'After You', 'Normal', 'X', 0, 0, 15, { bypassSub: true, noProtect: true, noMirror: true, noMetronome: true });
M('batonpass', 'Baton Pass', 'Normal', 'X', 0, 0, 40, { target: 'self', pivot: 'pass', noMirror: true });
M('bellydrum', 'Belly Drum', 'Normal', 'X', 0, 0, 10, { target: 'self', noMirror: true });
M('bind', 'Bind', 'Normal', 'P', 15, 85, 20, { bind: true, contact: true });
M('block', 'Block', 'Normal', 'X', 0, 0, 5, { bounce: true, noProtect: true });
M('bodyslam', 'Body Slam', 'Normal', 'P', 85, 100, 15, { status: { s: 'par', chance: 30 }, sec: true, contact: true });
M('conversion', 'Conversion', 'Normal', 'X', 0, 0, 30, { target: 'self', noMirror: true });
M('conversion2', 'Conversion 2', 'Normal', 'X', 0, 0, 30, { bypassSub: true, noProtect: true, noMirror: true });
M('copycat', 'Copycat', 'Normal', 'X', 0, 0, 20, { target: 'self', calls: true, noMirror: true, noMetronome: true, noSleepTalk: true, noCopycat: true, noEncore: true });
M('covet', 'Covet', 'Normal', 'P', 60, 100, 25, { contact: true, noMetronome: true, noCopycat: true });
M('crushclaw', 'Crush Claw', 'Normal', 'P', 75, 95, 10, { stat: { who: 'foe', ch: { def: -1 }, chance: 50 }, sec: true, contact: true });
M('cut', 'Cut', 'Normal', 'P', 50, 95, 30, { contact: true });
M('defensecurl', 'Defense Curl', 'Normal', 'X', 0, 0, 40, { target: 'self', stat: { who: 'self', ch: { def: 1 }, chance: 100 }, noMirror: true });
M('disable', 'Disable', 'Normal', 'X', 0, 100, 20, { bypassSub: true, bounce: true });
M('doublehit', 'Double Hit', 'Normal', 'P', 35, 90, 10, { hits: 2, contact: true, zpow: 140, maxpow: 120 });
M('doubleteam', 'Double Team', 'Normal', 'X', 0, 0, 15, { target: 'self', stat: { who: 'self', ch: { eva: 1 }, chance: 100 }, noMirror: true });
M('doubleedge', 'Double-Edge', 'Normal', 'P', 120, 100, 15, { recoil: 0.33, contact: true });
M('echoedvoice', 'Echoed Voice', 'Normal', 'S', 40, 100, 15, { sound: true, bypassSub: true });
M('encore', 'Encore', 'Normal', 'X', 0, 100, 5, { bypassSub: true, bounce: true, noEncore: true });
M('endeavor', 'Endeavor', 'Normal', 'P', 0, 100, 5, { contact: true, zpow: 160, maxpow: 130 });
M('endure', 'Endure', 'Normal', 'X', 0, 0, 10, { prio: 4, target: 'self', stall: true, noMirror: true, noMetronome: true, noCopycat: true });
M('explosion', 'Explosion', 'Normal', 'P', 250, 100, 5, { spread: true, selfdestruct: 'always' });
M('extremespeed', 'Extreme Speed', 'Normal', 'P', 80, 100, 5, { prio: 2, contact: true });
M('facade', 'Facade', 'Normal', 'P', 70, 100, 20, { contact: true });
M('fakeout', 'Fake Out', 'Normal', 'P', 40, 100, 10, { prio: 3, flinch: 100, sec: true, contact: true });
M('falseswipe', 'False Swipe', 'Normal', 'P', 40, 100, 40, { contact: true });
M('feint', 'Feint', 'Normal', 'P', 30, 100, 10, { prio: 2, breaksProtect: true, noProtect: true, noMetronome: true, noCopycat: true });
M('flail', 'Flail', 'Normal', 'P', 0, 100, 15, { contact: true, zpow: 160, maxpow: 130 });
M('focusenergy', 'Focus Energy', 'Normal', 'X', 0, 0, 30, { target: 'self', noMirror: true });
M('followme', 'Follow Me', 'Normal', 'X', 0, 0, 20, { prio: 2, target: 'self', noMirror: true, noMetronome: true, noCopycat: true });
M('furyattack', 'Fury Attack', 'Normal', 'P', 15, 85, 20, { hits: 5, contact: true });
M('furyswipes', 'Fury Swipes', 'Normal', 'P', 18, 80, 15, { hits: 5, contact: true, maxpow: 100 });
M('gigaimpact', 'Giga Impact', 'Normal', 'P', 150, 90, 5, { contact: true, recharge: true });
M('glare', 'Glare', 'Normal', 'X', 0, 100, 30, { status: { s: 'par', chance: 100 }, bounce: true });
M('growl', 'Growl', 'Normal', 'X', 0, 100, 40, { spread: true, stat: { who: 'foe', ch: { atk: -1 }, chance: 100 }, sound: true, bypassSub: true, bounce: true });
M('growth', 'Growth', 'Normal', 'X', 0, 0, 20, { target: 'self', stat: { who: 'self', ch: { atk: 1, spa: 1 }, chance: 100 }, noMirror: true });
M('guillotine', 'Guillotine', 'Normal', 'P', 0, 30, 5, { ohko: true, contact: true, zpow: 180, maxpow: 130 });
M('harden', 'Harden', 'Normal', 'X', 0, 0, 30, { target: 'self', stat: { who: 'self', ch: { def: 1 }, chance: 100 }, noMirror: true });
M('headbutt', 'Headbutt', 'Normal', 'P', 70, 100, 15, { flinch: 30, sec: true, contact: true });
M('helpinghand', 'Helping Hand', 'Normal', 'X', 0, 0, 20, { prio: 5, target: 'ally', bypassSub: true, noMirror: true, noMetronome: true, noCopycat: true });
M('hornattack', 'Horn Attack', 'Normal', 'P', 65, 100, 25, { contact: true });
M('horndrill', 'Horn Drill', 'Normal', 'P', 0, 30, 5, { ohko: true, contact: true, zpow: 180, maxpow: 130 });
M('howl', 'Howl', 'Normal', 'X', 0, 0, 40, { target: 'self', stat: { who: 'self', ch: { atk: 1 }, chance: 100 }, sound: true, noMirror: true });
M('hyperbeam', 'Hyper Beam', 'Normal', 'S', 150, 90, 5, { recharge: true });
M('hyperfang', 'Hyper Fang', 'Normal', 'P', 80, 90, 15, { flinch: 10, sec: true, contact: true });
M('hypervoice', 'Hyper Voice', 'Normal', 'S', 90, 100, 10, { spread: true, sound: true, bypassSub: true });
M('lastresort', 'Last Resort', 'Normal', 'P', 140, 100, 5, { contact: true });
M('leer', 'Leer', 'Normal', 'X', 0, 100, 30, { spread: true, stat: { who: 'foe', ch: { def: -1 }, chance: 100 }, bounce: true });
M('lockon', 'Lock-On', 'Normal', 'X', 0, 0, 5);
M('lovelykiss', 'Lovely Kiss', 'Normal', 'X', 0, 75, 10, { status: { s: 'slp', chance: 100 }, bounce: true });
M('meanlook', 'Mean Look', 'Normal', 'X', 0, 0, 5, { bounce: true, noProtect: true });
M('megakick', 'Mega Kick', 'Normal', 'P', 120, 75, 5, { contact: true });
M('megapunch', 'Mega Punch', 'Normal', 'P', 80, 85, 20, { contact: true, punch: true });
M('metronome', 'Metronome', 'Normal', 'X', 0, 0, 10, { target: 'self', calls: true, noMirror: true, noMetronome: true, noSleepTalk: true, noCopycat: true, noEncore: true });
M('mimic', 'Mimic', 'Normal', 'X', 0, 0, 10, { bypassSub: true, noMirror: true, noMetronome: true, noSleepTalk: true, noCopycat: true, noEncore: true });
M('minimize', 'Minimize', 'Normal', 'X', 0, 0, 10, { target: 'self', stat: { who: 'self', ch: { eva: 2 }, chance: 100 }, noMirror: true });
M('painsplit', 'Pain Split', 'Normal', 'X', 0, 0, 20);
M('payday', 'Pay Day', 'Normal', 'P', 40, 100, 20);
M('perishsong', 'Perish Song', 'Normal', 'X', 0, 0, 5, { target: 'field', sound: true, bypassSub: true, noMirror: true });
M('playnice', 'Play Nice', 'Normal', 'X', 0, 0, 20, { stat: { who: 'foe', ch: { atk: -1 }, chance: 100 }, bypassSub: true, bounce: true, noProtect: true });
M('pound', 'Pound', 'Normal', 'P', 40, 100, 35, { contact: true });
M('protect', 'Protect', 'Normal', 'X', 0, 0, 10, { prio: 4, target: 'self', stall: true, noMirror: true, noMetronome: true, noCopycat: true });
M('psychup', 'Psych Up', 'Normal', 'X', 0, 0, 10, { bypassSub: true, noProtect: true, noMirror: true });
M('quickattack', 'Quick Attack', 'Normal', 'P', 40, 100, 30, { prio: 1, contact: true });
M('rage', 'Rage', 'Normal', 'P', 20, 100, 20, { contact: true });
M('ragingbull', 'Raging Bull', 'Normal', 'P', 90, 100, 10, { contact: true, noMetronome: true });
M('rapidspin', 'Rapid Spin', 'Normal', 'P', 50, 100, 40, { stat: { who: 'self', ch: { spe: 1 }, chance: 100 }, sec: true, contact: true });
M('razorwind', 'Razor Wind', 'Normal', 'S', 80, 100, 10, { spread: true, crit: 1, charge: true, noSleepTalk: true });
M('recover', 'Recover', 'Normal', 'X', 0, 0, 5, { target: 'self', heal: 0.5, healMove: true, noMirror: true });
M('recycle', 'Recycle', 'Normal', 'X', 0, 0, 10, { target: 'self', noMirror: true });
M('reflecttype', 'Reflect Type', 'Normal', 'X', 0, 0, 15, { bypassSub: true, noMirror: true });
M('retaliate', 'Retaliate', 'Normal', 'P', 70, 100, 5, { contact: true });
M('roar', 'Roar', 'Normal', 'X', 0, 0, 20, { prio: -6, forceSwitch: true, sound: true, bypassSub: true, bounce: true, noProtect: true, noCopycat: true });
M('round', 'Round', 'Normal', 'S', 60, 100, 15, { sound: true, bypassSub: true });
M('safeguard', 'Safeguard', 'Normal', 'X', 0, 0, 25, { target: 'side', side: 'safeguard', noMirror: true });
M('scaryface', 'Scary Face', 'Normal', 'X', 0, 100, 10, { stat: { who: 'foe', ch: { spe: -2 }, chance: 100 }, bounce: true });
M('scratch', 'Scratch', 'Normal', 'P', 40, 100, 35, { contact: true });
M('screech', 'Screech', 'Normal', 'X', 0, 85, 40, { stat: { who: 'foe', ch: { def: -2 }, chance: 100 }, sound: true, bypassSub: true, bounce: true });
M('selfdestruct', 'Self-Destruct', 'Normal', 'P', 200, 100, 5, { spread: true, selfdestruct: 'always' });
M('shellsmash', 'Shell Smash', 'Normal', 'X', 0, 0, 15, { target: 'self', stat: { who: 'self', ch: { def: -1, spd: -1, atk: 2, spa: 2, spe: 2 }, chance: 100 }, noMirror: true });
M('sing', 'Sing', 'Normal', 'X', 0, 55, 15, { status: { s: 'slp', chance: 100 }, sound: true, bypassSub: true, bounce: true });
M('slackoff', 'Slack Off', 'Normal', 'X', 0, 0, 5, { target: 'self', heal: 0.5, healMove: true, noMirror: true });
M('slam', 'Slam', 'Normal', 'P', 80, 75, 20, { contact: true });
M('slash', 'Slash', 'Normal', 'P', 70, 100, 20, { crit: 1, contact: true });
M('sleeptalk', 'Sleep Talk', 'Normal', 'X', 0, 0, 10, { target: 'self', sleepUsable: true, calls: true, noMirror: true, noMetronome: true, noSleepTalk: true, noCopycat: true, noEncore: true });
M('smokescreen', 'Smokescreen', 'Normal', 'X', 0, 100, 20, { stat: { who: 'foe', ch: { acc: -1 }, chance: 100 }, bounce: true });
M('snore', 'Snore', 'Normal', 'S', 50, 100, 15, { flinch: 30, sec: true, sleepUsable: true, sound: true, bypassSub: true, noMetronome: true });
M('softboiled', 'Soft-Boiled', 'Normal', 'X', 0, 0, 5, { target: 'self', heal: 0.5, healMove: true, noMirror: true });
M('spitup', 'Spit Up', 'Normal', 'S', 0, 100, 10, { noMirror: true });
M('splash', 'Splash', 'Normal', 'X', 0, 0, 40, { target: 'self', gravity: true, noMirror: true });
M('stockpile', 'Stockpile', 'Normal', 'X', 0, 0, 20, { target: 'self', noMirror: true });
M('stomp', 'Stomp', 'Normal', 'P', 65, 100, 20, { flinch: 30, sec: true, contact: true });
M('strength', 'Strength', 'Normal', 'P', 80, 100, 15, { contact: true });
M('struggle', 'Struggle', 'Normal', 'P', 50, 0, 1, { contact: true, noMirror: true, noMetronome: true, noSleepTalk: true, noCopycat: true, noEncore: true, typeless: true });
M('substitute', 'Substitute', 'Normal', 'X', 0, 0, 10, { target: 'self', noMirror: true });
M('superfang', 'Super Fang', 'Normal', 'P', 0, 90, 10, { contact: true });
M('supersonic', 'Supersonic', 'Normal', 'X', 0, 55, 20, { confuse: 100, sound: true, bypassSub: true, bounce: true });
M('swagger', 'Swagger', 'Normal', 'X', 0, 85, 15, { confuse: 100, stat: { who: 'foe', ch: { atk: 2 }, chance: 100 }, bounce: true });
M('swallow', 'Swallow', 'Normal', 'X', 0, 0, 10, { target: 'self', healMove: true, noMirror: true });
M('sweetscent', 'Sweet Scent', 'Normal', 'X', 0, 100, 20, { spread: true, stat: { who: 'foe', ch: { eva: -2 }, chance: 100 }, bounce: true });
M('swift', 'Swift', 'Normal', 'S', 60, 0, 20, { spread: true });
M('swordsdance', 'Swords Dance', 'Normal', 'X', 0, 0, 20, { target: 'self', stat: { who: 'self', ch: { atk: 2 }, chance: 100 }, noMirror: true });
M('tackle', 'Tackle', 'Normal', 'P', 40, 100, 35, { contact: true });
M('tailwhip', 'Tail Whip', 'Normal', 'X', 0, 100, 30, { spread: true, stat: { who: 'foe', ch: { def: -1 }, chance: 100 }, bounce: true });
M('takedown', 'Take Down', 'Normal', 'P', 90, 85, 20, { recoil: 0.25, contact: true });
M('teeterdance', 'Teeter Dance', 'Normal', 'X', 0, 100, 20, { spread: true, confuse: 100 });
M('terablast', 'Tera Blast', 'Normal', 'S', 80, 100, 10);
M('thrash', 'Thrash', 'Normal', 'P', 120, 100, 10, { lock: 'rampage', contact: true });
M('tickle', 'Tickle', 'Normal', 'X', 0, 100, 20, { stat: { who: 'foe', ch: { atk: -1, def: -1 }, chance: 100 }, bounce: true });
M('transform', 'Transform', 'Normal', 'X', 0, 0, 10, { noProtect: true, noMirror: true, noMetronome: true, noCopycat: true, noEncore: true });
M('triattack', 'Tri Attack', 'Normal', 'S', 80, 100, 10, { sec: true });
M('uproar', 'Uproar', 'Normal', 'S', 90, 100, 10, { lock: 'uproar', sound: true, bypassSub: true, noSleepTalk: true });
M('visegrip', 'Vise Grip', 'Normal', 'P', 55, 100, 30, { contact: true });
M('weatherball', 'Weather Ball', 'Normal', 'S', 50, 100, 10, { zpow: 160, maxpow: 130 });
M('whirlwind', 'Whirlwind', 'Normal', 'X', 0, 0, 20, { prio: -6, forceSwitch: true, bypassSub: true, bounce: true, noProtect: true, noCopycat: true });
M('workup', 'Work Up', 'Normal', 'X', 0, 0, 30, { target: 'self', stat: { who: 'self', ch: { atk: 1, spa: 1 }, chance: 100 }, noMirror: true });
M('wrap', 'Wrap', 'Normal', 'P', 15, 90, 20, { bind: true, contact: true });
M('yawn', 'Yawn', 'Normal', 'X', 0, 0, 10, { bounce: true });
// --- Fire
M('blastburn', 'Blast Burn', 'Fire', 'S', 150, 90, 5, { recharge: true });
M('blazekick', 'Blaze Kick', 'Fire', 'P', 85, 90, 10, { status: { s: 'brn', chance: 10 }, sec: true, crit: 1, contact: true });
M('burningjealousy', 'Burning Jealousy', 'Fire', 'S', 70, 100, 5, { spread: true, sec: true });
M('ember', 'Ember', 'Fire', 'S', 40, 100, 25, { status: { s: 'brn', chance: 10 }, sec: true });
M('fireblast', 'Fire Blast', 'Fire', 'S', 110, 85, 5, { status: { s: 'brn', chance: 10 }, sec: true });
M('firefang', 'Fire Fang', 'Fire', 'P', 65, 95, 15, { status: { s: 'brn', chance: 10 }, flinch: 10, sec: true, contact: true });
M('firepledge', 'Fire Pledge', 'Fire', 'S', 80, 100, 10);
M('firepunch', 'Fire Punch', 'Fire', 'P', 75, 100, 15, { status: { s: 'brn', chance: 10 }, sec: true, contact: true, punch: true });
M('firespin', 'Fire Spin', 'Fire', 'S', 35, 85, 15, { bind: true });
M('flameburst', 'Flame Burst', 'Fire', 'S', 70, 100, 15);
M('flamecharge', 'Flame Charge', 'Fire', 'P', 50, 100, 20, { stat: { who: 'self', ch: { spe: 1 }, chance: 100 }, sec: true, contact: true });
M('flamewheel', 'Flame Wheel', 'Fire', 'P', 60, 100, 25, { status: { s: 'brn', chance: 10 }, sec: true, contact: true, defrost: true });
M('flamethrower', 'Flamethrower', 'Fire', 'S', 90, 100, 15, { status: { s: 'brn', chance: 10 }, sec: true });
M('flareblitz', 'Flare Blitz', 'Fire', 'P', 120, 100, 15, { status: { s: 'brn', chance: 10 }, sec: true, recoil: 0.33, contact: true, defrost: true });
M('heatcrash', 'Heat Crash', 'Fire', 'P', 0, 100, 10, { contact: true, zpow: 160, maxpow: 130 });
M('heatwave', 'Heat Wave', 'Fire', 'S', 95, 90, 10, { spread: true, status: { s: 'brn', chance: 10 }, sec: true });
M('incinerate', 'Incinerate', 'Fire', 'S', 60, 100, 15, { spread: true });
M('inferno', 'Inferno', 'Fire', 'S', 100, 50, 5, { status: { s: 'brn', chance: 100 }, sec: true });
M('lavaplume', 'Lava Plume', 'Fire', 'S', 80, 100, 15, { spread: true, status: { s: 'brn', chance: 30 }, sec: true });
M('overheat', 'Overheat', 'Fire', 'S', 130, 90, 5, { stat: { who: 'self', ch: { spa: -2 }, chance: 100 } });
M('sunnyday', 'Sunny Day', 'Fire', 'X', 0, 0, 5, { target: 'field', weather: 'sun', noMirror: true });
M('temperflare', 'Temper Flare', 'Fire', 'P', 75, 100, 10, { contact: true });
M('willowisp', 'Will-O-Wisp', 'Fire', 'X', 0, 85, 15, { status: { s: 'brn', chance: 100 }, bounce: true });
// --- Water
M('aquajet', 'Aqua Jet', 'Water', 'P', 40, 100, 20, { prio: 1, contact: true });
M('aquaring', 'Aqua Ring', 'Water', 'X', 0, 0, 20, { target: 'self', noMirror: true });
M('aquatail', 'Aqua Tail', 'Water', 'P', 90, 90, 10, { contact: true });
M('brine', 'Brine', 'Water', 'S', 65, 100, 10);
M('bubblebeam', 'Bubble Beam', 'Water', 'S', 65, 100, 20, { stat: { who: 'foe', ch: { spe: -1 }, chance: 10 }, sec: true });
M('chillingwater', 'Chilling Water', 'Water', 'S', 50, 100, 20, { stat: { who: 'foe', ch: { atk: -1 }, chance: 100 }, sec: true, noMetronome: true });
M('crabhammer', 'Crabhammer', 'Water', 'P', 100, 90, 10, { crit: 1, contact: true });
M('dive', 'Dive', 'Water', 'P', 80, 100, 10, { contact: true, charge: true, noSleepTalk: true });
M('flipturn', 'Flip Turn', 'Water', 'P', 60, 100, 20, { pivot: true, contact: true });
M('hydrocannon', 'Hydro Cannon', 'Water', 'S', 150, 90, 5, { recharge: true });
M('hydropump', 'Hydro Pump', 'Water', 'S', 110, 80, 5);
M('lifedew', 'Life Dew', 'Water', 'X', 0, 0, 10, { target: 'self', heal: 0.25, healMove: true, bypassSub: true, noMirror: true, noMetronome: true });
M('liquidation', 'Liquidation', 'Water', 'P', 85, 100, 10, { stat: { who: 'foe', ch: { def: -1 }, chance: 20 }, sec: true, contact: true });
M('muddywater', 'Muddy Water', 'Water', 'S', 90, 85, 10, { spread: true, stat: { who: 'foe', ch: { acc: -1 }, chance: 30 }, sec: true });
M('raindance', 'Rain Dance', 'Water', 'X', 0, 0, 5, { target: 'field', weather: 'rain', noMirror: true });
M('razorshell', 'Razor Shell', 'Water', 'P', 75, 95, 10, { stat: { who: 'foe', ch: { def: -1 }, chance: 50 }, sec: true, contact: true });
M('scald', 'Scald', 'Water', 'S', 80, 100, 15, { status: { s: 'brn', chance: 30 }, sec: true, thaw: true, defrost: true });
M('soak', 'Soak', 'Water', 'X', 0, 100, 20, { bounce: true });
M('surf', 'Surf', 'Water', 'S', 90, 100, 15, { spread: true });
M('watergun', 'Water Gun', 'Water', 'S', 40, 100, 25);
M('waterpledge', 'Water Pledge', 'Water', 'S', 80, 100, 10);
M('waterpulse', 'Water Pulse', 'Water', 'S', 60, 100, 20, { confuse: 20, sec: true, pulse: true });
M('waterfall', 'Waterfall', 'Water', 'P', 80, 100, 15, { flinch: 20, sec: true, contact: true });
M('wavecrash', 'Wave Crash', 'Water', 'P', 120, 100, 10, { recoil: 0.33, contact: true });
M('whirlpool', 'Whirlpool', 'Water', 'S', 35, 85, 15, { bind: true });
M('withdraw', 'Withdraw', 'Water', 'X', 0, 0, 40, { target: 'self', stat: { who: 'self', ch: { def: 1 }, chance: 100 }, noMirror: true });
// --- Grass
M('absorb', 'Absorb', 'Grass', 'S', 20, 100, 25, { drain: 0.5, healMove: true });
M('bulletseed', 'Bullet Seed', 'Grass', 'P', 25, 100, 30, { hits: 5, zpow: 140, maxpow: 130 });
M('energyball', 'Energy Ball', 'Grass', 'S', 90, 100, 10, { stat: { who: 'foe', ch: { spd: -1 }, chance: 10 }, sec: true });
M('frenzyplant', 'Frenzy Plant', 'Grass', 'S', 150, 90, 5, { recharge: true });
M('gigadrain', 'Giga Drain', 'Grass', 'S', 75, 100, 10, { drain: 0.5, healMove: true });
M('grassknot', 'Grass Knot', 'Grass', 'S', 0, 100, 20, { contact: true, zpow: 160, maxpow: 130 });
M('grasspledge', 'Grass Pledge', 'Grass', 'S', 80, 100, 10);
M('grassyglide', 'Grassy Glide', 'Grass', 'P', 55, 100, 20, { contact: true });
M('grassyterrain', 'Grassy Terrain', 'Grass', 'X', 0, 0, 10, { target: 'field', terrain: 'grassy', noMirror: true });
M('ingrain', 'Ingrain', 'Grass', 'X', 0, 0, 20, { target: 'self', noMirror: true });
M('leafblade', 'Leaf Blade', 'Grass', 'P', 90, 100, 15, { crit: 1, contact: true });
M('leafstorm', 'Leaf Storm', 'Grass', 'S', 130, 90, 5, { stat: { who: 'self', ch: { spa: -2 }, chance: 100 } });
M('leechseed', 'Leech Seed', 'Grass', 'X', 0, 90, 10, { bounce: true });
M('magicalleaf', 'Magical Leaf', 'Grass', 'S', 60, 0, 20);
M('megadrain', 'Mega Drain', 'Grass', 'S', 40, 100, 15, { drain: 0.5, healMove: true });
M('petalblizzard', 'Petal Blizzard', 'Grass', 'P', 90, 100, 15, { spread: true });
M('petaldance', 'Petal Dance', 'Grass', 'S', 120, 100, 10, { lock: 'rampage', contact: true });
M('powerwhip', 'Power Whip', 'Grass', 'P', 120, 85, 10, { contact: true });
M('razorleaf', 'Razor Leaf', 'Grass', 'P', 55, 95, 25, { spread: true, crit: 1 });
M('seedbomb', 'Seed Bomb', 'Grass', 'P', 80, 100, 15);
M('sleeppowder', 'Sleep Powder', 'Grass', 'X', 0, 75, 15, { status: { s: 'slp', chance: 100 }, powder: true, bounce: true });
M('solarbeam', 'Solar Beam', 'Grass', 'S', 120, 100, 10, { charge: true, noSleepTalk: true });
M('solarblade', 'Solar Blade', 'Grass', 'P', 125, 100, 10, { contact: true, charge: true, noSleepTalk: true });
M('spore', 'Spore', 'Grass', 'X', 0, 100, 15, { status: { s: 'slp', chance: 100 }, powder: true, bounce: true });
M('stunspore', 'Stun Spore', 'Grass', 'X', 0, 75, 30, { status: { s: 'par', chance: 100 }, powder: true, bounce: true });
M('synthesis', 'Synthesis', 'Grass', 'X', 0, 0, 5, { target: 'self', healMove: true, noMirror: true });
M('trailblaze', 'Trailblaze', 'Grass', 'P', 50, 100, 20, { stat: { who: 'self', ch: { spe: 1 }, chance: 100 }, sec: true, contact: true, noMetronome: true });
M('vinewhip', 'Vine Whip', 'Grass', 'P', 45, 100, 25, { contact: true });
M('woodhammer', 'Wood Hammer', 'Grass', 'P', 120, 100, 15, { recoil: 0.33, contact: true });
M('worryseed', 'Worry Seed', 'Grass', 'X', 0, 100, 10, { bounce: true });
// --- Electric
M('charge', 'Charge', 'Electric', 'X', 0, 0, 20, { target: 'self', stat: { who: 'self', ch: { spd: 1 }, chance: 100 }, noMirror: true });
M('chargebeam', 'Charge Beam', 'Electric', 'S', 50, 90, 10, { stat: { who: 'self', ch: { spa: 1 }, chance: 70 }, sec: true });
M('discharge', 'Discharge', 'Electric', 'S', 80, 100, 15, { spread: true, status: { s: 'par', chance: 30 }, sec: true });
M('eerieimpulse', 'Eerie Impulse', 'Electric', 'X', 0, 100, 15, { stat: { who: 'foe', ch: { spa: -2 }, chance: 100 }, bounce: true });
M('electricterrain', 'Electric Terrain', 'Electric', 'X', 0, 0, 10, { target: 'field', terrain: 'electric', noMirror: true });
M('electroball', 'Electro Ball', 'Electric', 'S', 0, 100, 10, { zpow: 160, maxpow: 130 });
M('electroweb', 'Electroweb', 'Electric', 'S', 55, 95, 15, { spread: true, stat: { who: 'foe', ch: { spe: -1 }, chance: 100 }, sec: true });
M('magnetrise', 'Magnet Rise', 'Electric', 'X', 0, 0, 10, { target: 'self', gravity: true, noMirror: true });
M('magneticflux', 'Magnetic Flux', 'Electric', 'X', 0, 0, 20, { target: 'side', bypassSub: true, noMirror: true });
M('nuzzle', 'Nuzzle', 'Electric', 'P', 20, 100, 20, { status: { s: 'par', chance: 100 }, sec: true, contact: true });
M('shockwave', 'Shock Wave', 'Electric', 'S', 60, 0, 20);
M('spark', 'Spark', 'Electric', 'P', 65, 100, 20, { status: { s: 'par', chance: 30 }, sec: true, contact: true });
M('supercellslam', 'Supercell Slam', 'Electric', 'P', 100, 95, 15, { crash: true, contact: true });
M('thunder', 'Thunder', 'Electric', 'S', 110, 70, 10, { status: { s: 'par', chance: 30 }, sec: true });
M('thunderfang', 'Thunder Fang', 'Electric', 'P', 65, 95, 15, { status: { s: 'par', chance: 10 }, flinch: 10, sec: true, contact: true });
M('thunderpunch', 'Thunder Punch', 'Electric', 'P', 75, 100, 15, { status: { s: 'par', chance: 10 }, sec: true, contact: true, punch: true });
M('thundershock', 'Thunder Shock', 'Electric', 'S', 40, 100, 30, { status: { s: 'par', chance: 10 }, sec: true });
M('thunderwave', 'Thunder Wave', 'Electric', 'X', 0, 90, 20, { status: { s: 'par', chance: 100 }, bounce: true });
M('thunderbolt', 'Thunderbolt', 'Electric', 'S', 90, 100, 15, { status: { s: 'par', chance: 10 }, sec: true });
M('voltswitch', 'Volt Switch', 'Electric', 'S', 70, 100, 20, { pivot: true });
M('volttackle', 'Volt Tackle', 'Electric', 'P', 120, 100, 15, { status: { s: 'par', chance: 10 }, sec: true, recoil: 0.33, contact: true });
M('wildcharge', 'Wild Charge', 'Electric', 'P', 90, 100, 15, { recoil: 0.25, contact: true });
M('zapcannon', 'Zap Cannon', 'Electric', 'S', 120, 50, 5, { status: { s: 'par', chance: 100 }, sec: true });
// --- Ice
M('aurorabeam', 'Aurora Beam', 'Ice', 'S', 65, 100, 20, { stat: { who: 'foe', ch: { atk: -1 }, chance: 10 }, sec: true });
M('avalanche', 'Avalanche', 'Ice', 'P', 60, 100, 10, { prio: -4, contact: true });
M('blizzard', 'Blizzard', 'Ice', 'S', 110, 70, 5, { spread: true, status: { s: 'frz', chance: 10 }, sec: true });
M('freezedry', 'Freeze-Dry', 'Ice', 'S', 70, 100, 20, { status: { s: 'frz', chance: 10 }, sec: true });
M('haze', 'Haze', 'Ice', 'X', 0, 0, 30, { target: 'field', bypassSub: true, noMirror: true });
M('icebeam', 'Ice Beam', 'Ice', 'S', 90, 100, 10, { status: { s: 'frz', chance: 10 }, sec: true });
M('icefang', 'Ice Fang', 'Ice', 'P', 65, 95, 15, { status: { s: 'frz', chance: 10 }, flinch: 10, sec: true, contact: true });
M('icepunch', 'Ice Punch', 'Ice', 'P', 75, 100, 15, { status: { s: 'frz', chance: 10 }, sec: true, contact: true, punch: true });
M('iceshard', 'Ice Shard', 'Ice', 'P', 40, 100, 30, { prio: 1 });
M('icespinner', 'Ice Spinner', 'Ice', 'P', 80, 100, 15, { contact: true });
M('iciclecrash', 'Icicle Crash', 'Ice', 'P', 85, 90, 10, { flinch: 30, sec: true });
M('iciclespear', 'Icicle Spear', 'Ice', 'P', 25, 100, 30, { hits: 5, zpow: 140, maxpow: 130 });
M('icywind', 'Icy Wind', 'Ice', 'S', 55, 95, 15, { spread: true, stat: { who: 'foe', ch: { spe: -1 }, chance: 100 }, sec: true });
M('mist', 'Mist', 'Ice', 'X', 0, 0, 30, { target: 'side', side: 'mist', noMirror: true });
M('powdersnow', 'Powder Snow', 'Ice', 'S', 40, 100, 25, { spread: true, status: { s: 'frz', chance: 10 }, sec: true });
M('sheercold', 'Sheer Cold', 'Ice', 'S', 0, 30, 5, { ohko: 'Ice', zpow: 180, maxpow: 130 });
M('snowscape', 'Snowscape', 'Ice', 'X', 0, 0, 10, { target: 'field', weather: 'snow', noMirror: true, noMetronome: true });
M('tripleaxel', 'Triple Axel', 'Ice', 'P', 20, 90, 10, { hits: 3, multiacc: true, contact: true, zpow: 120, maxpow: 140 });
// --- Fighting
M('aurasphere', 'Aura Sphere', 'Fighting', 'S', 80, 0, 20, { pulse: true });
M('axekick', 'Axe Kick', 'Fighting', 'P', 120, 90, 10, { confuse: 30, sec: true, crash: true, contact: true });
M('bodypress', 'Body Press', 'Fighting', 'P', 80, 100, 10, { atkStat: 'def', contact: true, noMetronome: true });
M('brickbreak', 'Brick Break', 'Fighting', 'P', 75, 100, 15, { contact: true });
M('bulkup', 'Bulk Up', 'Fighting', 'X', 0, 0, 20, { target: 'self', stat: { who: 'self', ch: { atk: 1, def: 1 }, chance: 100 }, noMirror: true });
M('closecombat', 'Close Combat', 'Fighting', 'P', 120, 100, 5, { stat: { who: 'self', ch: { def: -1, spd: -1 }, chance: 100 }, contact: true });
M('coaching', 'Coaching', 'Fighting', 'X', 0, 0, 10, { target: 'ally', stat: { who: 'self', ch: { atk: 1, def: 1 }, chance: 100 }, bypassSub: true, noMirror: true });
M('counter', 'Counter', 'Fighting', 'P', 0, 100, 20, { prio: -5, contact: true, noMirror: true, noMetronome: true, noCopycat: true, maxpow: 75 });
M('crosschop', 'Cross Chop', 'Fighting', 'P', 100, 80, 5, { crit: 1, contact: true });
M('detect', 'Detect', 'Fighting', 'X', 0, 0, 5, { prio: 4, target: 'self', stall: true, noMirror: true, noMetronome: true, noCopycat: true });
M('doublekick', 'Double Kick', 'Fighting', 'P', 30, 100, 30, { hits: 2, contact: true, maxpow: 80 });
M('drainpunch', 'Drain Punch', 'Fighting', 'P', 75, 100, 10, { drain: 0.5, contact: true, punch: true, healMove: true });
M('dynamicpunch', 'Dynamic Punch', 'Fighting', 'P', 100, 50, 5, { confuse: 100, sec: true, contact: true, punch: true });
M('finalgambit', 'Final Gambit', 'Fighting', 'S', 0, 100, 5, { selfdestruct: 'ifHit', noMirror: true, zpow: 180 });
M('focusblast', 'Focus Blast', 'Fighting', 'S', 120, 70, 5, { stat: { who: 'foe', ch: { spd: -1 }, chance: 10 }, sec: true });
M('focuspunch', 'Focus Punch', 'Fighting', 'P', 150, 100, 20, { prio: -3, contact: true, punch: true, noMirror: true, noMetronome: true, noSleepTalk: true, noCopycat: true });
M('hammerarm', 'Hammer Arm', 'Fighting', 'P', 100, 90, 10, { stat: { who: 'self', ch: { spe: -1 }, chance: 100 }, contact: true, punch: true });
M('highjumpkick', 'High Jump Kick', 'Fighting', 'P', 130, 90, 10, { crash: true, contact: true, gravity: true });
M('lowkick', 'Low Kick', 'Fighting', 'P', 0, 100, 20, { contact: true, zpow: 160 });
M('lowsweep', 'Low Sweep', 'Fighting', 'P', 65, 100, 20, { stat: { who: 'foe', ch: { spe: -1 }, chance: 100 }, sec: true, contact: true });
M('machpunch', 'Mach Punch', 'Fighting', 'P', 40, 100, 30, { prio: 1, contact: true, punch: true });
M('quickguard', 'Quick Guard', 'Fighting', 'X', 0, 0, 15, { prio: 3, target: 'side', side: 'quickguard', noMirror: true, noMetronome: true });
M('revenge', 'Revenge', 'Fighting', 'P', 60, 100, 10, { prio: -4, contact: true });
M('reversal', 'Reversal', 'Fighting', 'P', 0, 100, 15, { contact: true, zpow: 160 });
M('rocksmash', 'Rock Smash', 'Fighting', 'P', 40, 100, 15, { stat: { who: 'foe', ch: { def: -1 }, chance: 50 }, sec: true, contact: true });
M('seismictoss', 'Seismic Toss', 'Fighting', 'P', 0, 100, 20, { fixed: 'level', contact: true, maxpow: 75 });
M('stormthrow', 'Storm Throw', 'Fighting', 'P', 60, 100, 10, { crit: 3, contact: true });
M('submission', 'Submission', 'Fighting', 'P', 80, 80, 20, { recoil: 0.25, contact: true });
M('superpower', 'Superpower', 'Fighting', 'P', 120, 100, 5, { stat: { who: 'self', ch: { atk: -1, def: -1 }, chance: 100 }, contact: true });
M('upperhand', 'Upper Hand', 'Fighting', 'P', 65, 100, 15, { prio: 3, flinch: 100, sec: true, contact: true });
M('vacuumwave', 'Vacuum Wave', 'Fighting', 'S', 40, 100, 30, { prio: 1 });
M('vitalthrow', 'Vital Throw', 'Fighting', 'P', 70, 0, 10, { prio: -1, contact: true });
// --- Poison
M('acid', 'Acid', 'Poison', 'S', 40, 100, 30, { spread: true, stat: { who: 'foe', ch: { spd: -1 }, chance: 10 }, sec: true });
M('acidarmor', 'Acid Armor', 'Poison', 'X', 0, 0, 20, { target: 'self', stat: { who: 'self', ch: { def: 2 }, chance: 100 }, noMirror: true });
M('acidspray', 'Acid Spray', 'Poison', 'S', 40, 100, 20, { stat: { who: 'foe', ch: { spd: -2 }, chance: 100 }, sec: true });
M('belch', 'Belch', 'Poison', 'S', 120, 90, 10, { noMirror: true, noMetronome: true, noSleepTalk: true, noCopycat: true });
M('clearsmog', 'Clear Smog', 'Poison', 'S', 50, 0, 15);
M('coil', 'Coil', 'Poison', 'X', 0, 0, 20, { target: 'self', stat: { who: 'self', ch: { atk: 1, def: 1, acc: 1 }, chance: 100 }, noMirror: true });
M('gastroacid', 'Gastro Acid', 'Poison', 'X', 0, 100, 10, { bounce: true });
M('gunkshot', 'Gunk Shot', 'Poison', 'P', 120, 80, 5, { status: { s: 'psn', chance: 30 }, sec: true });
M('poisonfang', 'Poison Fang', 'Poison', 'P', 50, 100, 15, { status: { s: 'tox', chance: 50 }, sec: true, contact: true });
M('poisongas', 'Poison Gas', 'Poison', 'X', 0, 90, 40, { spread: true, status: { s: 'psn', chance: 100 }, bounce: true });
M('poisonjab', 'Poison Jab', 'Poison', 'P', 80, 100, 20, { status: { s: 'psn', chance: 30 }, sec: true, contact: true });
M('poisonpowder', 'Poison Powder', 'Poison', 'X', 0, 75, 35, { status: { s: 'psn', chance: 100 }, powder: true, bounce: true });
M('poisonsting', 'Poison Sting', 'Poison', 'P', 15, 100, 35, { status: { s: 'psn', chance: 30 }, sec: true });
M('poisontail', 'Poison Tail', 'Poison', 'P', 50, 100, 25, { status: { s: 'psn', chance: 10 }, sec: true, crit: 1, contact: true });
M('sludge', 'Sludge', 'Poison', 'S', 65, 100, 20, { status: { s: 'psn', chance: 30 }, sec: true });
M('sludgebomb', 'Sludge Bomb', 'Poison', 'S', 90, 100, 10, { status: { s: 'psn', chance: 30 }, sec: true });
M('sludgewave', 'Sludge Wave', 'Poison', 'S', 95, 100, 10, { spread: true, status: { s: 'psn', chance: 10 }, sec: true });
M('smog', 'Smog', 'Poison', 'S', 30, 70, 20, { status: { s: 'psn', chance: 40 }, sec: true });
M('toxic', 'Toxic', 'Poison', 'X', 0, 90, 10, { status: { s: 'tox', chance: 100 }, bounce: true });
M('toxicspikes', 'Toxic Spikes', 'Poison', 'X', 0, 0, 20, { target: 'foeSide', side: 'toxicspikes', bounce: true, noMirror: true });
M('venoshock', 'Venoshock', 'Poison', 'S', 65, 100, 10);
// --- Ground
M('bonerush', 'Bone Rush', 'Ground', 'P', 25, 90, 10, { hits: 5, zpow: 140, maxpow: 130 });
M('bonemerang', 'Bonemerang', 'Ground', 'P', 50, 90, 10, { hits: 2, maxpow: 130 });
M('bulldoze', 'Bulldoze', 'Ground', 'P', 60, 100, 20, { spread: true, stat: { who: 'foe', ch: { spe: -1 }, chance: 100 }, sec: true });
M('dig', 'Dig', 'Ground', 'P', 80, 100, 10, { contact: true, charge: true, noSleepTalk: true });
M('drillrun', 'Drill Run', 'Ground', 'P', 80, 95, 10, { crit: 1, contact: true });
M('earthpower', 'Earth Power', 'Ground', 'S', 90, 100, 10, { stat: { who: 'foe', ch: { spd: -1 }, chance: 10 }, sec: true });
M('earthquake', 'Earthquake', 'Ground', 'P', 100, 100, 10, { spread: true });
M('fissure', 'Fissure', 'Ground', 'P', 0, 30, 5, { ohko: true, zpow: 180, maxpow: 130 });
M('highhorsepower', 'High Horsepower', 'Ground', 'P', 95, 95, 10, { contact: true });
M('mudbomb', 'Mud Bomb', 'Ground', 'S', 65, 85, 10, { stat: { who: 'foe', ch: { acc: -1 }, chance: 30 }, sec: true });
M('mudshot', 'Mud Shot', 'Ground', 'S', 55, 95, 15, { stat: { who: 'foe', ch: { spe: -1 }, chance: 100 }, sec: true });
M('mudslap', 'Mud-Slap', 'Ground', 'S', 20, 100, 10, { stat: { who: 'foe', ch: { acc: -1 }, chance: 100 }, sec: true });
M('sandattack', 'Sand Attack', 'Ground', 'X', 0, 100, 15, { stat: { who: 'foe', ch: { acc: -1 }, chance: 100 }, bounce: true });
M('sandtomb', 'Sand Tomb', 'Ground', 'P', 35, 85, 15, { bind: true });
M('scorchingsands', 'Scorching Sands', 'Ground', 'S', 70, 100, 10, { status: { s: 'brn', chance: 30 }, sec: true, thaw: true, defrost: true });
M('spikes', 'Spikes', 'Ground', 'X', 0, 0, 20, { target: 'foeSide', side: 'spikes', bounce: true, noMirror: true });
M('stompingtantrum', 'Stomping Tantrum', 'Ground', 'P', 75, 100, 10, { contact: true });
// --- Flying
M('acrobatics', 'Acrobatics', 'Flying', 'P', 55, 100, 15, { contact: true });
M('aerialace', 'Aerial Ace', 'Flying', 'P', 60, 0, 20, { contact: true });
M('aircutter', 'Air Cutter', 'Flying', 'S', 60, 95, 25, { spread: true, crit: 1 });
M('airslash', 'Air Slash', 'Flying', 'S', 75, 95, 15, { flinch: 30, sec: true });
M('bravebird', 'Brave Bird', 'Flying', 'P', 120, 100, 15, { recoil: 0.33, contact: true });
M('drillpeck', 'Drill Peck', 'Flying', 'P', 80, 100, 20, { contact: true });
M('dualwingbeat', 'Dual Wingbeat', 'Flying', 'P', 40, 90, 10, { hits: 2, contact: true, maxpow: 130 });
M('featherdance', 'Feather Dance', 'Flying', 'X', 0, 100, 15, { stat: { who: 'foe', ch: { atk: -2 }, chance: 100 }, bounce: true });
M('fly', 'Fly', 'Flying', 'P', 90, 95, 15, { contact: true, charge: true, gravity: true, noSleepTalk: true });
M('gust', 'Gust', 'Flying', 'S', 40, 100, 35);
M('hurricane', 'Hurricane', 'Flying', 'S', 110, 70, 10, { confuse: 30, sec: true });
M('mirrormove', 'Mirror Move', 'Flying', 'X', 0, 0, 20, { calls: true, noProtect: true, noMirror: true, noMetronome: true, noSleepTalk: true, noCopycat: true, noEncore: true });
M('peck', 'Peck', 'Flying', 'P', 35, 100, 35, { contact: true });
M('pluck', 'Pluck', 'Flying', 'P', 60, 100, 20, { contact: true });
M('roost', 'Roost', 'Flying', 'X', 0, 0, 5, { target: 'self', heal: 0.5, healMove: true, noMirror: true });
M('skyattack', 'Sky Attack', 'Flying', 'P', 140, 90, 5, { flinch: 30, sec: true, crit: 1, charge: true, noSleepTalk: true });
M('tailwind', 'Tailwind', 'Flying', 'X', 0, 0, 15, { target: 'side', side: 'tailwind', noMirror: true });
M('wingattack', 'Wing Attack', 'Flying', 'P', 60, 100, 35, { contact: true });
// --- Psychic
M('agility', 'Agility', 'Psychic', 'X', 0, 0, 30, { target: 'self', stat: { who: 'self', ch: { spe: 2 }, chance: 100 }, noMirror: true });
M('allyswitch', 'Ally Switch', 'Psychic', 'X', 0, 0, 15, { prio: 2, target: 'self', noMirror: true });
M('amnesia', 'Amnesia', 'Psychic', 'X', 0, 0, 20, { target: 'self', stat: { who: 'self', ch: { spd: 2 }, chance: 100 }, noMirror: true });
M('calmmind', 'Calm Mind', 'Psychic', 'X', 0, 0, 20, { target: 'self', stat: { who: 'self', ch: { spa: 1, spd: 1 }, chance: 100 }, noMirror: true });
M('confusion', 'Confusion', 'Psychic', 'S', 50, 100, 25, { confuse: 10, sec: true });
M('cosmicpower', 'Cosmic Power', 'Psychic', 'X', 0, 0, 20, { target: 'self', stat: { who: 'self', ch: { def: 1, spd: 1 }, chance: 100 }, noMirror: true });
M('dreameater', 'Dream Eater', 'Psychic', 'S', 100, 100, 15, { drain: 0.5, healMove: true });
M('expandingforce', 'Expanding Force', 'Psychic', 'S', 80, 100, 10);
M('extrasensory', 'Extrasensory', 'Psychic', 'S', 80, 100, 20, { flinch: 10, sec: true });
M('futuresight', 'Future Sight', 'Psychic', 'S', 120, 100, 10, { ignoreImmunity: true, noProtect: true, noMirror: true, future: true });
M('gravity', 'Gravity', 'Psychic', 'X', 0, 0, 5, { target: 'field', field: 'gravity', noMirror: true });
M('guardswap', 'Guard Swap', 'Psychic', 'X', 0, 0, 10, { bypassSub: true });
M('healpulse', 'Heal Pulse', 'Psychic', 'X', 0, 0, 10, { pulse: true, healMove: true, bounce: true, noMirror: true });
M('healingwish', 'Healing Wish', 'Psychic', 'X', 0, 0, 10, { target: 'self', selfdestruct: 'ifHit', healMove: true, noMirror: true });
M('hypnosis', 'Hypnosis', 'Psychic', 'X', 0, 60, 20, { status: { s: 'slp', chance: 100 }, bounce: true });
M('imprison', 'Imprison', 'Psychic', 'X', 0, 0, 10, { target: 'self', bypassSub: true, noMirror: true });
M('kinesis', 'Kinesis', 'Psychic', 'X', 0, 80, 15, { stat: { who: 'foe', ch: { acc: -1 }, chance: 100 }, bounce: true });
M('lightscreen', 'Light Screen', 'Psychic', 'X', 0, 0, 30, { target: 'side', side: 'lightscreen', noMirror: true });
M('mirrorcoat', 'Mirror Coat', 'Psychic', 'S', 0, 100, 20, { prio: -5, noMirror: true, noMetronome: true });
M('powerswap', 'Power Swap', 'Psychic', 'X', 0, 0, 10, { bypassSub: true });
M('psybeam', 'Psybeam', 'Psychic', 'S', 65, 100, 20, { confuse: 10, sec: true });
M('psychic', 'Psychic', 'Psychic', 'S', 90, 100, 10, { stat: { who: 'foe', ch: { spd: -1 }, chance: 10 }, sec: true });
M('psychicfangs', 'Psychic Fangs', 'Psychic', 'P', 85, 100, 10, { contact: true });
M('psychicnoise', 'Psychic Noise', 'Psychic', 'S', 75, 100, 10, { sec: true, sound: true, bypassSub: true });
M('psychicterrain', 'Psychic Terrain', 'Psychic', 'X', 0, 0, 10, { target: 'field', terrain: 'psychic', noMirror: true });
M('psychocut', 'Psycho Cut', 'Psychic', 'P', 70, 100, 20, { crit: 1 });
M('psyshock', 'Psyshock', 'Psychic', 'S', 80, 100, 10, { defStat: 'def' });
M('psystrike', 'Psystrike', 'Psychic', 'S', 100, 100, 10, { defStat: 'def' });
M('reflect', 'Reflect', 'Psychic', 'X', 0, 0, 20, { target: 'side', side: 'reflect', noMirror: true });
M('rest', 'Rest', 'Psychic', 'X', 0, 0, 5, { target: 'self', healMove: true, noMirror: true });
M('roleplay', 'Role Play', 'Psychic', 'X', 0, 0, 10, { bypassSub: true, noProtect: true, noMirror: true });
M('skillswap', 'Skill Swap', 'Psychic', 'X', 0, 0, 10, { bypassSub: true });
M('storedpower', 'Stored Power', 'Psychic', 'S', 20, 100, 10, { zpow: 160, maxpow: 130 });
M('teleport', 'Teleport', 'Psychic', 'X', 0, 0, 20, { prio: -6, target: 'self', pivot: true, noMirror: true });
M('trick', 'Trick', 'Psychic', 'X', 0, 100, 10, { noMetronome: true, noCopycat: true });
M('trickroom', 'Trick Room', 'Psychic', 'X', 0, 0, 5, { prio: -7, target: 'field', field: 'trickroom' });
M('wonderroom', 'Wonder Room', 'Psychic', 'X', 0, 0, 10, { target: 'field', field: 'wonderroom' });
M('zenheadbutt', 'Zen Headbutt', 'Psychic', 'P', 80, 90, 15, { flinch: 20, sec: true, contact: true });
// --- Bug
M('bugbite', 'Bug Bite', 'Bug', 'P', 60, 100, 20, { contact: true });
M('bugbuzz', 'Bug Buzz', 'Bug', 'S', 90, 100, 10, { stat: { who: 'foe', ch: { spd: -1 }, chance: 10 }, sec: true, sound: true, bypassSub: true });
M('furycutter', 'Fury Cutter', 'Bug', 'P', 40, 95, 20, { contact: true });
M('leechlife', 'Leech Life', 'Bug', 'P', 80, 100, 10, { drain: 0.5, contact: true, healMove: true });
M('lunge', 'Lunge', 'Bug', 'P', 80, 100, 15, { stat: { who: 'foe', ch: { atk: -1 }, chance: 100 }, sec: true, contact: true });
M('megahorn', 'Megahorn', 'Bug', 'P', 120, 85, 10, { contact: true });
M('pinmissile', 'Pin Missile', 'Bug', 'P', 25, 95, 20, { hits: 5, zpow: 140, maxpow: 130 });
M('pollenpuff', 'Pollen Puff', 'Bug', 'S', 90, 100, 15);
M('pounce', 'Pounce', 'Bug', 'P', 50, 100, 20, { stat: { who: 'foe', ch: { spe: -1 }, chance: 100 }, sec: true, contact: true, noMetronome: true });
M('quiverdance', 'Quiver Dance', 'Bug', 'X', 0, 0, 20, { target: 'self', stat: { who: 'self', ch: { spa: 1, spd: 1, spe: 1 }, chance: 100 }, noMirror: true });
M('ragepowder', 'Rage Powder', 'Bug', 'X', 0, 0, 20, { prio: 2, target: 'self', powder: true, noMirror: true, noMetronome: true, noCopycat: true });
M('signalbeam', 'Signal Beam', 'Bug', 'S', 75, 100, 15, { confuse: 10, sec: true });
M('skittersmack', 'Skitter Smack', 'Bug', 'P', 70, 90, 10, { stat: { who: 'foe', ch: { spa: -1 }, chance: 100 }, sec: true, contact: true });
M('stringshot', 'String Shot', 'Bug', 'X', 0, 95, 40, { spread: true, stat: { who: 'foe', ch: { spe: -2 }, chance: 100 }, bounce: true });
M('strugglebug', 'Struggle Bug', 'Bug', 'S', 50, 100, 20, { spread: true, stat: { who: 'foe', ch: { spa: -1 }, chance: 100 }, sec: true });
M('twineedle', 'Twineedle', 'Bug', 'P', 25, 100, 20, { status: { s: 'psn', chance: 20 }, sec: true, hits: 2, maxpow: 100 });
M('uturn', 'U-turn', 'Bug', 'P', 70, 100, 20, { pivot: true, contact: true });
M('xscissor', 'X-Scissor', 'Bug', 'P', 80, 100, 15, { contact: true });
// --- Rock
M('ancientpower', 'Ancient Power', 'Rock', 'S', 60, 100, 5, { stat: { who: 'self', ch: { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 }, chance: 10 }, sec: true });
M('meteorbeam', 'Meteor Beam', 'Rock', 'S', 120, 90, 10, { charge: true });
M('powergem', 'Power Gem', 'Rock', 'S', 80, 100, 20);
M('rockblast', 'Rock Blast', 'Rock', 'P', 25, 90, 10, { hits: 5, zpow: 140, maxpow: 130 });
M('rockpolish', 'Rock Polish', 'Rock', 'X', 0, 0, 20, { target: 'self', stat: { who: 'self', ch: { spe: 2 }, chance: 100 }, noMirror: true });
M('rockslide', 'Rock Slide', 'Rock', 'P', 75, 90, 10, { spread: true, flinch: 30, sec: true });
M('rockthrow', 'Rock Throw', 'Rock', 'P', 50, 90, 15);
M('rocktomb', 'Rock Tomb', 'Rock', 'P', 60, 95, 15, { stat: { who: 'foe', ch: { spe: -1 }, chance: 100 }, sec: true });
M('rollout', 'Rollout', 'Rock', 'P', 30, 90, 20, { lock: 'rollout', contact: true });
M('sandstorm', 'Sandstorm', 'Rock', 'X', 0, 0, 10, { target: 'field', weather: 'sand', noMirror: true });
M('smackdown', 'Smack Down', 'Rock', 'P', 50, 100, 15);
M('stealthrock', 'Stealth Rock', 'Rock', 'X', 0, 0, 20, { target: 'foeSide', side: 'stealthrock', bounce: true, noMirror: true });
M('stoneedge', 'Stone Edge', 'Rock', 'P', 100, 80, 5, { crit: 1 });
M('wideguard', 'Wide Guard', 'Rock', 'X', 0, 0, 10, { prio: 3, target: 'side', side: 'wideguard', noMirror: true, noMetronome: true });
// --- Ghost
M('astonish', 'Astonish', 'Ghost', 'P', 30, 100, 15, { flinch: 30, sec: true, contact: true });
M('confuseray', 'Confuse Ray', 'Ghost', 'X', 0, 100, 10, { confuse: 100, bounce: true });
M('curse', 'Curse', 'Ghost', 'X', 0, 0, 10, { bypassSub: true, noProtect: true, noMirror: true });
M('destinybond', 'Destiny Bond', 'Ghost', 'X', 0, 0, 5, { target: 'self', bypassSub: true, noMirror: true, noMetronome: true, noCopycat: true });
M('hex', 'Hex', 'Ghost', 'S', 65, 100, 10, { zpow: 160 });
M('lick', 'Lick', 'Ghost', 'P', 30, 100, 30, { status: { s: 'par', chance: 30 }, sec: true, contact: true });
M('nightshade', 'Night Shade', 'Ghost', 'S', 0, 100, 15, { fixed: 'level' });
M('phantomforce', 'Phantom Force', 'Ghost', 'P', 90, 100, 10, { breaksProtect: true, contact: true, charge: true, noProtect: true, noSleepTalk: true });
M('poltergeist', 'Poltergeist', 'Ghost', 'P', 110, 90, 5);
M('ragefist', 'Rage Fist', 'Ghost', 'P', 50, 100, 10, { contact: true, punch: true, noMetronome: true });
M('shadowball', 'Shadow Ball', 'Ghost', 'S', 80, 100, 15, { stat: { who: 'foe', ch: { spd: -1 }, chance: 20 }, sec: true });
M('shadowclaw', 'Shadow Claw', 'Ghost', 'P', 70, 100, 15, { crit: 1, contact: true });
M('shadowpunch', 'Shadow Punch', 'Ghost', 'P', 60, 0, 20, { contact: true, punch: true });
M('shadowsneak', 'Shadow Sneak', 'Ghost', 'P', 40, 100, 30, { prio: 1, contact: true });
M('spite', 'Spite', 'Ghost', 'X', 0, 100, 10, { bypassSub: true, bounce: true });
// --- Dragon
M('breakingswipe', 'Breaking Swipe', 'Dragon', 'P', 60, 100, 15, { spread: true, stat: { who: 'foe', ch: { atk: -1 }, chance: 100 }, sec: true, contact: true, noMetronome: true });
M('dracometeor', 'Draco Meteor', 'Dragon', 'S', 130, 90, 5, { stat: { who: 'self', ch: { spa: -2 }, chance: 100 } });
M('dragonbreath', 'Dragon Breath', 'Dragon', 'S', 60, 100, 20, { status: { s: 'par', chance: 30 }, sec: true });
M('dragoncheer', 'Dragon Cheer', 'Dragon', 'X', 0, 0, 15, { target: 'ally', bypassSub: true, noMirror: true });
M('dragonclaw', 'Dragon Claw', 'Dragon', 'P', 80, 100, 15, { contact: true });
M('dragondance', 'Dragon Dance', 'Dragon', 'X', 0, 0, 20, { target: 'self', stat: { who: 'self', ch: { atk: 1, spe: 1 }, chance: 100 }, noMirror: true });
M('dragonpulse', 'Dragon Pulse', 'Dragon', 'S', 85, 100, 10, { pulse: true });
M('dragonrush', 'Dragon Rush', 'Dragon', 'P', 100, 75, 10, { flinch: 20, sec: true, contact: true });
M('dragontail', 'Dragon Tail', 'Dragon', 'P', 60, 90, 10, { prio: -6, forceSwitch: true, contact: true, noCopycat: true });
M('dualchop', 'Dual Chop', 'Dragon', 'P', 40, 90, 15, { hits: 2, contact: true, maxpow: 130 });
M('outrage', 'Outrage', 'Dragon', 'P', 120, 100, 10, { lock: 'rampage', contact: true });
M('scaleshot', 'Scale Shot', 'Dragon', 'P', 25, 90, 20, { stat: { who: 'self', ch: { def: -1, spe: 1 }, chance: 100 }, hits: 5, zpow: 140, maxpow: 130 });
M('twister', 'Twister', 'Dragon', 'S', 40, 100, 20, { spread: true, flinch: 20, sec: true });
// --- Dark
M('assurance', 'Assurance', 'Dark', 'P', 60, 100, 10, { contact: true });
M('bite', 'Bite', 'Dark', 'P', 60, 100, 25, { flinch: 30, sec: true, contact: true });
M('crunch', 'Crunch', 'Dark', 'P', 80, 100, 15, { stat: { who: 'foe', ch: { def: -1 }, chance: 20 }, sec: true, contact: true });
M('darkpulse', 'Dark Pulse', 'Dark', 'S', 80, 100, 15, { flinch: 20, sec: true, pulse: true });
M('faketears', 'Fake Tears', 'Dark', 'X', 0, 100, 20, { stat: { who: 'foe', ch: { spd: -2 }, chance: 100 }, bounce: true });
M('feintattack', 'Feint Attack', 'Dark', 'P', 60, 0, 20, { contact: true });
M('flatter', 'Flatter', 'Dark', 'X', 0, 100, 15, { confuse: 100, stat: { who: 'foe', ch: { spa: 1 }, chance: 100 }, bounce: true });
M('fling', 'Fling', 'Dark', 'P', 0, 100, 10);
M('foulplay', 'Foul Play', 'Dark', 'P', 95, 100, 15, { foeAtk: true, contact: true });
M('knockoff', 'Knock Off', 'Dark', 'P', 65, 100, 20, { contact: true });
M('lashout', 'Lash Out', 'Dark', 'P', 75, 100, 5, { contact: true });
M('memento', 'Memento', 'Dark', 'X', 0, 100, 10, { stat: { who: 'foe', ch: { atk: -2, spa: -2 }, chance: 100 }, selfdestruct: 'ifHit' });
M('nastyplot', 'Nasty Plot', 'Dark', 'X', 0, 0, 20, { target: 'self', stat: { who: 'self', ch: { spa: 2 }, chance: 100 }, noMirror: true });
M('nightslash', 'Night Slash', 'Dark', 'P', 70, 100, 15, { crit: 1, contact: true });
M('payback', 'Payback', 'Dark', 'P', 50, 100, 10, { contact: true });
M('snarl', 'Snarl', 'Dark', 'S', 55, 95, 15, { spread: true, stat: { who: 'foe', ch: { spa: -1 }, chance: 100 }, sec: true, sound: true, bypassSub: true, noMetronome: true });
M('suckerpunch', 'Sucker Punch', 'Dark', 'P', 70, 100, 5, { prio: 1, contact: true });
M('switcheroo', 'Switcheroo', 'Dark', 'X', 0, 100, 10, { noMetronome: true, noCopycat: true });
M('taunt', 'Taunt', 'Dark', 'X', 0, 100, 20, { bypassSub: true, bounce: true });
M('thief', 'Thief', 'Dark', 'P', 60, 100, 25, { contact: true, noMetronome: true, noCopycat: true });
M('throatchop', 'Throat Chop', 'Dark', 'P', 80, 100, 15, { sec: true, contact: true });
// --- Steel
M('bulletpunch', 'Bullet Punch', 'Steel', 'P', 40, 100, 30, { prio: 1, contact: true, punch: true });
M('flashcannon', 'Flash Cannon', 'Steel', 'S', 80, 100, 10, { stat: { who: 'foe', ch: { spd: -1 }, chance: 10 }, sec: true });
M('gyroball', 'Gyro Ball', 'Steel', 'P', 0, 100, 5, { contact: true, zpow: 160, maxpow: 130 });
M('hardpress', 'Hard Press', 'Steel', 'P', 0, 100, 10, { contact: true });
M('heavyslam', 'Heavy Slam', 'Steel', 'P', 0, 100, 10, { contact: true, zpow: 160, maxpow: 130 });
M('irondefense', 'Iron Defense', 'Steel', 'X', 0, 0, 15, { target: 'self', stat: { who: 'self', ch: { def: 2 }, chance: 100 }, noMirror: true });
M('ironhead', 'Iron Head', 'Steel', 'P', 80, 100, 15, { flinch: 30, sec: true, contact: true });
M('irontail', 'Iron Tail', 'Steel', 'P', 100, 75, 15, { stat: { who: 'foe', ch: { def: -1 }, chance: 30 }, sec: true, contact: true });
M('metalclaw', 'Metal Claw', 'Steel', 'P', 50, 95, 35, { stat: { who: 'self', ch: { atk: 1 }, chance: 10 }, sec: true, contact: true });
M('metalsound', 'Metal Sound', 'Steel', 'X', 0, 85, 40, { stat: { who: 'foe', ch: { spd: -2 }, chance: 100 }, sound: true, bypassSub: true, bounce: true });
M('meteormash', 'Meteor Mash', 'Steel', 'P', 90, 90, 10, { stat: { who: 'self', ch: { atk: 1 }, chance: 20 }, sec: true, contact: true, punch: true });
M('mirrorshot', 'Mirror Shot', 'Steel', 'S', 65, 85, 10, { stat: { who: 'foe', ch: { acc: -1 }, chance: 30 }, sec: true });
M('smartstrike', 'Smart Strike', 'Steel', 'P', 70, 0, 10, { contact: true });
M('steelbeam', 'Steel Beam', 'Steel', 'S', 140, 95, 5, { noMetronome: true });
M('steelwing', 'Steel Wing', 'Steel', 'P', 70, 90, 25, { stat: { who: 'self', ch: { def: 1 }, chance: 10 }, sec: true, contact: true });
// --- Fairy
M('alluringvoice', 'Alluring Voice', 'Fairy', 'S', 80, 100, 10, { sec: true, sound: true, bypassSub: true });
M('babydolleyes', 'Baby-Doll Eyes', 'Fairy', 'X', 0, 100, 30, { prio: 1, stat: { who: 'foe', ch: { atk: -1 }, chance: 100 }, bounce: true });
M('charm', 'Charm', 'Fairy', 'X', 0, 100, 20, { stat: { who: 'foe', ch: { atk: -2 }, chance: 100 }, bounce: true });
M('dazzlinggleam', 'Dazzling Gleam', 'Fairy', 'S', 80, 100, 10, { spread: true });
M('disarmingvoice', 'Disarming Voice', 'Fairy', 'S', 40, 0, 15, { spread: true, sound: true, bypassSub: true });
M('drainingkiss', 'Draining Kiss', 'Fairy', 'S', 50, 100, 10, { drain: 0.75, contact: true, healMove: true });
M('fairywind', 'Fairy Wind', 'Fairy', 'S', 40, 100, 30);
M('mistyexplosion', 'Misty Explosion', 'Fairy', 'S', 100, 100, 5, { spread: true, selfdestruct: 'always' });
M('mistyterrain', 'Misty Terrain', 'Fairy', 'X', 0, 0, 10, { target: 'field', terrain: 'misty', noMirror: true });
M('moonblast', 'Moonblast', 'Fairy', 'S', 95, 100, 15, { stat: { who: 'foe', ch: { spa: -1 }, chance: 30 }, sec: true });
M('moonlight', 'Moonlight', 'Fairy', 'X', 0, 0, 5, { target: 'self', healMove: true, noMirror: true });
M('playrough', 'Play Rough', 'Fairy', 'P', 90, 90, 10, { stat: { who: 'foe', ch: { atk: -1 }, chance: 10 }, sec: true, contact: true });
M('spiritbreak', 'Spirit Break', 'Fairy', 'P', 75, 100, 15, { stat: { who: 'foe', ch: { spa: -1 }, chance: 100 }, sec: true, contact: true, noMetronome: true });
M('sweetkiss', 'Sweet Kiss', 'Fairy', 'X', 0, 75, 10, { confuse: 100, bounce: true });
