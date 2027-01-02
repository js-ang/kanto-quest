// What effects are made of: colors for each element, and small pictures ("bits") drawn once and reused.

Object.assign(Fx, (() => {
  const { TAU, rnd } = Fx;

  // Four colors each, from the brightest core to the darkest edge.
  const PAL = {
    normal: ['#ffffff', '#fbf4da', '#e0d2a4', '#8f8460'], fire: ['#fff6bd', '#ffc037', '#ff6d16', '#b8230a'], bluefire: ['#f2ffff', '#8fdcff', '#3f83ff', '#2a2bb0'],
    water: ['#f4fdff', '#a8e2ff', '#3f9ff5', '#174fb8'], ice: ['#ffffff', '#d5f7ff', '#8adcff', '#3b95dd'], grass: ['#f8ffd0', '#b6f05c', '#4fbf3a', '#1b6e2b'],
    elec: ['#fffff0', '#fff27a', '#ffd21c', '#d98a00'], psy: ['#fff0ff', '#ffa3ea', '#ee4fb4', '#7a28cc'], ghost: ['#ead9ff', '#a878ea', '#5f379f', '#1f0f40'],
    dark: ['#cdb8e6', '#6d4b91', '#2f1d45', '#0c0614'], poison: ['#f6d0ff', '#d070ea', '#9330bd', '#4d1470'], acid: ['#f7ffc4', '#c9e84a', '#86b51c', '#456208'],
    ground: ['#fff2cf', '#e3bd70', '#b38640', '#61411b'], mud: ['#dcb98c', '#a67c4c', '#6f4b28', '#3a2512'], rock: ['#f3ead0', '#cbb68a', '#8f7c52', '#453a22'],
    steel: ['#ffffff', '#e2eaf4', '#a3b2c8', '#525f77'], fight: ['#fff4dc', '#ffb76a', '#ec5526', '#8a1b12'], fly: ['#ffffff', '#e4f1ff', '#aecbf7', '#6d8bd0'],
    bug: ['#fbffce', '#d8ef4e', '#98b61c', '#4f640a'], dragon: ['#efe6ff', '#a08fff', '#5b46f2', '#25108f'], fairy: ['#ffffff', '#ffd3ef', '#ff93cf', '#d64d9b'],
    light: ['#ffffff', '#fff8cf', '#ffe27a', '#e0a020'], sand: ['#fff3cf', '#ecd092', '#c9a258', '#80602c'], smoke: ['#d8d8de', '#a2a2ac', '#6a6a76', '#33333d'],
    lava: ['#fff3a8', '#ff9a1e', '#e03c08', '#4a1206'], heal: ['#ffffff', '#cffff0', '#5fe6a8', '#1d9a6a'], love: ['#ffffff', '#ffc2d8', '#ff5f93', '#c41e56'],
    red: ['#ffe3dc', '#ff8a72', '#e8301f', '#7d0b0b'], blood: ['#ffb0a8', '#e0402e', '#8f1414', '#35040a'], gold: ['#fffbe0', '#ffe373', '#f0b21c', '#8a5a08'],
    sea: ['#eafff8', '#7fe8dc', '#1fa9b8', '#0c4a78'], moon: ['#ffffff', '#fdf6d8', '#f7d9ee', '#c08ad8'], night: ['#c8d4ff', '#6f7fd8', '#2c3580', '#0b0f33'],
    rainbow: ['#ff6b6b', '#ffd93d', '#4fe07a', '#4d9bff'], lime: ['#f6ffdc', '#c8ff6a', '#7ddc1a', '#3c7a08'], z: ['#ffffff', '#fff3a0', '#ffd22e', '#e08a00'], max: ['#ffe8f0', '#ff7aa8', '#e81e5c', '#5c0630'],
  };

  // Shapes on a 100×100 grid, for limbs and objects. Things that strike point to the right.
  const P = {
    fist: 'M4 32L26 28Q32 14 48 11Q58 6 68 11Q82 10 85 22Q95 27 92 38Q98 46 92 55Q95 65 86 71Q85 83 73 84L46 88Q32 86 25 73L4 70Z|M91 39Q76 42 63 39M91 55Q76 57 64 55M85 71Q74 72 63 70M63 20Q59 30 63 39M30 44Q44 33 60 43Q71 51 64 59Q52 63 42 55M25 73Q36 74 42 68M18 30V71',
    palm: 'M30 92L25 56L12 45Q8 36 17 36L31 46L29 16Q30 8 36 8Q42 9 43 17L46 42L46 9Q47 2 53 3Q59 4 58 11L58 42L64 14Q66 7 72 9Q77 11 75 19L70 46L78 28Q82 21 87 25Q90 28 88 35L77 68L70 92Z',
    foot: 'M28 6H53L55 52Q74 57 90 66Q97 73 90 80L34 82Q25 82 26 70Z|M26 71H93M55 52L48 62',
    sole: 'M38 94Q26 90 29 74Q34 60 29 44Q25 20 45 15Q68 10 71 35Q73 53 63 65Q59 82 53 91Q47 97 38 94ZM27 10a6 6 0 1 0 .1 0M40 4a6 6 0 1 0 .1 0M54 2a6 6 0 1 0 .1 0M68 6a5 5 0 1 0 .1 0',
    jaw: 'M6 34Q50 -10 94 34L86 48L77 34L67 58L58 36L50 48L42 36L33 58L23 34L14 48Z', fangs: 'M22 12Q40 8 44 14Q42 60 30 88Q18 50 22 12ZM78 12Q60 8 56 14Q58 60 70 88Q82 50 78 12Z',
    horn: 'M6 62Q8 42 24 38Q62 44 96 24Q74 74 20 82Q6 78 6 62Z|M22 40Q32 58 26 80M42 44Q50 58 46 74M60 42Q66 52 64 62', drill: 'M8 18Q2 50 8 82L96 50Z|M22 22Q30 50 20 78M40 29Q48 50 38 71M58 36Q63 50 57 64',
    beak: 'M8 20Q60 18 96 50Q60 46 10 50ZM10 56Q50 54 78 60Q46 82 8 78Z', wing: 'M8 74Q14 24 90 6Q82 24 72 30Q82 32 66 46Q74 48 56 58Q60 64 42 68Q28 78 8 74Z|M20 66Q34 38 76 18M28 68Q44 50 66 42',
    tail: 'M6 84Q24 40 58 42Q82 42 92 12Q102 54 66 64Q40 66 24 94Z', bone: 'M26 41Q28 27 17 25Q5 25 7 38Q0 42 1 50Q0 58 7 62Q5 75 17 75Q28 73 26 59L74 59Q72 73 83 75Q95 75 93 62Q100 58 99 50Q100 42 93 38Q95 25 83 25Q72 27 74 41Z',
    hammer: 'M40 8H88V46H40ZM56 46H70V96H56Z|M50 8V46M78 8V46', sword: 'M6 46H22V34H30V44L84 40L98 50L84 60L30 56V66H22V54H6Z|M30 50H90', pincer: 'M4 62Q2 40 22 30Q40 9 70 9Q90 12 98 28Q83 26 74 34L66 30L61 40L52 39Q47 46 54 53L62 52L67 61L75 58Q85 66 98 65Q87 86 64 87Q36 90 22 74Q8 74 4 62Z|M22 30Q32 50 22 74',
    claws: 'M8 20Q60 12 96 34Q58 30 14 36ZM6 46Q60 38 98 54Q58 52 12 60ZM8 70Q56 62 90 76Q54 76 16 84Z', vine: 'M4 56Q30 20 54 50T96 40Q80 74 52 64T4 66Z',
    leaf: 'M6 50Q42 8 94 50Q42 92 6 50Z|M6 50H84M34 50L46 34M34 50L46 66M54 50L64 39M54 50L64 61', petal: 'M50 6Q88 42 50 94Q12 42 50 6Z', feather: 'M50 4Q74 30 66 66L54 78L52 96H48L46 78L34 66Q26 30 50 4Z|M50 14V94M50 40L60 32M50 54L62 46M50 40L40 32M50 54L38 46',
    ice: 'M50 2L74 32L66 82L50 98L34 82L26 32Z|M50 2V98M26 32L50 44L74 32', icicle: 'M4 38Q30 30 98 50Q30 70 4 62Z|M10 50H80', rock: 'M24 14L62 6L92 34L86 74L52 95L14 78L6 40Z|M24 14L42 40L6 40M42 40L86 74M42 40L62 6', shard: 'M50 4L68 50L50 96L32 50Z',
    star: 'M50 4L62 37L97 38L69 59L79 93L50 73L21 93L31 59L3 38L38 37Z', spark: 'M50 0Q54 46 100 50Q54 54 50 100Q46 54 0 50Q46 46 50 0Z', heart: 'M50 92Q4 56 8 30Q12 8 34 10Q46 12 50 26Q54 12 66 10Q88 8 92 30Q96 56 50 92Z',
    note: 'M36 74V14L80 6V64|M36 28L80 20', drop: 'M50 4Q84 48 80 68Q74 95 50 95Q26 95 20 68Q16 48 50 4Z', needle: 'M2 50L30 42L98 50L30 58Z', seed: 'M50 6Q86 40 72 78Q50 100 28 78Q14 40 50 6Z|M50 14V70', egg: 'M50 6Q82 34 82 62Q80 94 50 94Q20 94 18 62Q18 34 50 6Z',
    skull: 'M50 6Q92 8 90 48Q90 62 78 68V88H62V78H56V90H44V78H38V88H22V68Q10 62 10 48Q8 8 50 6ZM34 40a11 11 0 1 0 .1 0ZM66 40a11 11 0 1 0 .1 0ZM50 56L45 68H55Z', eye: 'M2 50Q50 4 98 50Q50 96 2 50ZM50 30a20 20 0 1 0 .1 0ZM50 40a10 10 0 1 1 -.1 0Z',
    coin: 'M50 6a44 44 0 1 0 .1 0Z|M50 22a28 28 0 1 0 .1 0M50 34V66M42 40H56M42 60H58', shell: 'M50 8Q96 20 92 66L74 84H26L8 66Q4 20 50 8Z|M50 8V84M50 84L22 24M50 84L78 24M50 84L10 54M50 84L90 54', scale: 'M50 4Q92 20 84 62Q70 92 50 98Q30 92 16 62Q8 20 50 4Z|M50 14V84',
    flower: 'M50 50Q30 26 50 6Q70 26 50 50ZM50 50Q78 40 94 58Q76 74 50 50ZM50 50Q22 40 6 58Q24 74 50 50ZM50 50Q66 74 52 94Q34 74 50 50Z', mushroom: 'M8 54Q10 10 50 10Q90 10 92 54ZM38 54H62L66 92H34Z', bolt: 'M58 2L18 56H46L34 98L84 38H54L74 2Z', plus: 'M38 8H62V38H92V62H62V92H38V62H8V38H38Z',
    up: 'M50 6L90 50H66V94H34V50H10Z', down: 'M50 94L90 50H66V6H34V50H10Z', zzz: 'M18 18H82V32L42 72H82V86H18V72L58 32H18Z', quest: 'M26 34Q26 8 52 8Q78 8 78 32Q78 48 58 56V68H42V48Q62 42 62 32Q62 22 51 22Q41 22 41 34ZM42 76H58V92H42Z', bang: 'M32 4H68L59 62H41ZM50 74a12 12 0 1 0 .1 0Z',
    moon: 'M64 6Q24 14 24 52Q26 90 66 94Q14 100 6 52Q8 6 64 6Z', ghosty: 'M50 6Q84 8 84 46V92L70 80L60 94L50 80L40 94L30 80L16 92V46Q16 8 50 6ZM36 36a7 9 0 1 0 .1 0ZM64 36a7 9 0 1 0 .1 0Z', web: 'M50 2V98M2 50H98M16 16L84 84M84 16L16 84|M50 20L71 29L80 50L71 71L50 80L29 71L20 50L29 29ZM50 34L61 39L66 50L61 61L50 66L39 61L34 50L39 39Z',
    lens: 'M42 8a32 32 0 1 0 .1 0ZM42 18a22 22 0 1 1 -.1 0ZM64 58L94 86L86 94L58 66Z', lip: 'M4 48Q28 20 50 36Q72 20 96 48Q72 84 50 82Q28 84 4 48Z|M4 48Q50 58 96 48', tongue: 'M4 40Q50 30 80 34Q98 38 96 52Q94 66 78 66Q50 68 4 62Z|M10 51H78', bubblet: 'M10 12H90V66H48L28 88V66H10Z', clock: 'M50 4a46 46 0 1 0 .1 0Z|M50 14V50L74 62', rope: 'M4 40Q50 20 96 40V60Q50 40 4 60Z|M20 32L26 52M44 27L48 47M68 28L70 48',
    dwing: 'M6 84Q12 42 38 10L44 2L49 12Q80 12 98 34Q82 36 76 52Q64 48 54 64Q42 58 32 74Q18 70 6 84Z|M42 10L10 78M44 11L53 61M47 12L75 49M49 13L95 33', drake: 'M2 60Q12 44 28 38L8 30Q26 26 40 33L20 10Q44 14 58 30L62 20L68 32Q86 36 98 46L96 54L86 52L84 58L78 53L74 59L68 55L64 61L74 66L78 60L82 66L90 62L94 68Q78 82 54 74L44 84L42 74L26 82L28 70Q14 72 2 60Z|M60 42L72 44L64 47Z',
    card: 'M18 8H82V92H18Z|M28 18H72V82H28Z', doll: 'M50 5Q72 6 71 27Q70 39 61 43L64 48L88 44Q96 50 88 58L68 62L72 90Q66 98 57 93L50 74L43 93Q34 98 28 90L32 62L12 58Q4 50 12 44L36 48L39 43Q30 39 29 27Q28 6 50 5Z|M37 22L45 30M45 22L37 30M55 22L63 30M63 22L55 30M43 37H57M50 50V68M45 54H55M45 62H55', bag: 'M36 30L30 12H70L64 30Q92 50 86 80Q80 96 50 96Q20 96 14 80Q8 50 36 30Z|M36 30H64', nail: 'M20 8H80V20H58L50 98L42 20H20Z', cloud: 'M22 78Q4 76 6 58Q8 42 24 44Q26 20 48 20Q68 20 72 38Q94 38 94 58Q92 78 74 78Z',
    bell: 'M44 12a6 6 0 1 1 12 0V18Q78 22 78 48Q78 68 92 80H8Q22 68 22 48Q22 22 44 18ZM40 84H60Q58 96 50 96Q42 96 40 84Z|M22 62H78',
    gift: 'M8 34H92V52H86V94H14V52H8ZM50 32Q22 30 24 14Q32 2 50 30Q68 2 76 14Q78 30 50 32Z|M8 52H92M42 34V94M58 34V94',
    bottle: 'M38 4H62V22Q78 32 78 48V88Q78 96 70 96H30Q22 96 22 88V48Q22 32 38 22Z|M38 14H62M22 54H78M22 80H78',
    gear: 'M41 16L42 4L58 4L59 16L68 20L77 11L89 23L80 32L84 41L96 42L96 58L84 59L80 68L89 77L77 89L68 80L59 84L58 96L42 96L41 84L33 80L23 89L11 77L20 68L16 59L4 58L4 42L16 41L20 32L11 23L23 11L32 20ZM50 36a14 14 0 1 0 .1 0Z|M50 24a26 26 0 1 0 .1 0',
    berry: 'M50 26Q90 24 88 58Q84 94 50 94Q16 94 12 58Q10 24 50 26ZM50 26L38 8Q52 10 56 24Z', gem: 'M28 8H72L96 36L50 96L4 36Z|M4 36H96M28 8L36 36L50 96L64 36L72 8', shield: 'M50 4L90 18V50Q86 82 50 97Q14 82 10 50V18Z|M50 4V97M10 46H90', fan: 'M50 94L6 40Q26 10 50 10Q74 10 94 40Z|M50 94L24 20M50 94L50 10M50 94L76 20',
  };

  const cache = new Map();
  function canvas(size) { const c = document.createElement('canvas'); c.width = c.height = size; return c; }
  function made(key, size, paint) {
    let c = cache.get(key);
    if (!c) { if (cache.size > 260) cache.clear(); c = canvas(size); paint(c.getContext('2d'), size); cache.set(key, c); }
    return c;
  }
  const alpha = (hex, a) => hex + Math.round(a * 255).toString(16).padStart(2, '0');

  // Soft dots: 'glow' is light (added on top), 'puff' is a cloud that covers what's behind it.
  const dot = (kind, color) => Fx.deep ? Fx.softBit(kind, color) : made(kind + color, 64, (c, s) => {
    const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    const stops = kind === 'glow' ? [[0, 1], [0.25, 0.75], [0.55, 0.22], [1, 0]] : [[0, 0.85], [0.45, 0.7], [0.75, 0.28], [1, 0]];
    for (const [at, a] of stops) g.addColorStop(at, alpha(color, a));
    c.fillStyle = g; c.fillRect(0, 0, s, s);
  });
  // A lick of flame.
  const lick = (pal, i) => made('lick' + pal[i] + i, 64, (c, s) => {
    c.translate(s / 2, s / 2);
    const g = c.createRadialGradient(0, 9, 2, 0, 6, 28);
    g.addColorStop(0, alpha(pal[Math.max(0, i - 1)], 0.95)); g.addColorStop(0.45, alpha(pal[i], 0.8)); g.addColorStop(1, alpha(pal[Math.min(3, i + 1)], 0));
    c.fillStyle = g; c.beginPath(); c.moveTo(0, -31); c.bezierCurveTo(9, -12, 23, -4, 21, 12); c.bezierCurveTo(19, 27, 8, 30, 0, 30); c.bezierCurveTo(-8, 30, -19, 27, -21, 12); c.bezierCurveTo(-23, 0, -5, -8, 0, -31); c.fill();
  });
  const bubble = (pal) => made('bubble' + pal[2], 64, (c, s) => {
    const g = c.createRadialGradient(s * 0.4, s * 0.36, 2, s / 2, s / 2, s * 0.46);
    g.addColorStop(0, alpha(pal[0], 0.35)); g.addColorStop(0.72, alpha(pal[1], 0.25)); g.addColorStop(0.93, alpha(pal[2], 0.85)); g.addColorStop(1, alpha(pal[3], 0.6));
    c.fillStyle = g; c.beginPath(); c.arc(s / 2, s / 2, s * 0.46, 0, TAU); c.fill();
    c.fillStyle = '#ffffffe0'; c.beginPath(); c.ellipse(s * 0.34, s * 0.3, 6, 4, -0.7, 0, TAU); c.fill();
  });
  const flake = (pal) => made('flake' + pal[1], 64, (c, s) => {
    c.translate(s / 2, s / 2); c.lineCap = 'round'; c.shadowColor = pal[2]; c.shadowBlur = 6;
    c.strokeStyle = pal[0]; c.lineWidth = 3.4;
    for (let i = 0; i < 6; i++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -26); c.moveTo(0, -15); c.lineTo(7, -22); c.moveTo(0, -15); c.lineTo(-7, -22); c.stroke(); }
  });
  // One of the shapes above, shaded in an element's colors with a soft light around it.
  const shape = (k, pal) => Fx.deep ? Fx.solidBit(k, pal) : made('shape' + k + pal.join(), 256, (c, s) => {
    const [body, lines] = P[k].split('|'), path = new Path2D(body);
    c.translate(s * 0.1, s * 0.1); c.scale(s * 0.008, s * 0.008); c.lineJoin = c.lineCap = 'round';
    const g = c.createLinearGradient(15, 0, 80, 100);
    g.addColorStop(0, pal[0]); g.addColorStop(0.45, pal[1]); g.addColorStop(1, pal[2]);
    const open = k === 'web' || k === 'note';
    c.shadowColor = pal[1]; c.shadowBlur = 22;
    if (!open) { c.fillStyle = g; c.fill(path, 'evenodd'); }
    c.shadowBlur = open ? 12 : 0; c.strokeStyle = open ? pal[0] : pal[3]; c.lineWidth = open ? (k === 'note' ? 8 : 2.6) : 4; c.stroke(path);
    if (lines) { c.lineWidth = open ? 2.2 : 3; c.stroke(new Path2D(lines)); }
    if (k === 'note') { c.fillStyle = pal[0]; for (const [x, y] of [[26, 78], [70, 68]]) { c.beginPath(); c.ellipse(x, y, 13, 10, -0.4, 0, TAU); c.fill(); } }
  });

  // An element's look. bits: what flies around; ramp: bits that change color as they age, brightest first;
  // add: drawn as light; snd: its sound; g: how it falls (negative rises); spin: tumbles; aim: points where it flies.
  const E = (pal, o) => ({ pal: PAL[pal], add: false, g: 0, size: 1, ...o });
  const EL = {
    normal: E('normal', { bits: ['spark', 'glow'], add: true, snd: 'hit' }), fire: E('fire', { lick: true, add: true, g: -14, snd: 'fire' }), bluefire: E('bluefire', { lick: true, add: true, g: -14, snd: 'fire' }),
    water: E('water', { ramp: true, bits: ['drop'], g: 34, snd: 'water' }), sea: E('sea', { ramp: true, bits: ['drop'], g: 34, snd: 'water' }), bubble: E('water', { bits: ['bubble'], g: -7, snd: 'bubble' }), steam: E('smoke', { pal: ['#ffffff', '#f4f8ff', '#dbe6f2', '#b7c6d8'], ramp: true, g: -16, size: 1.5, snd: 'wind' }),
    grass: E('grass', { bits: ['leaf'], spin: true, g: 8, snd: 'slash' }), petal: E('fairy', { bits: ['petal'], spin: true, g: 7, snd: 'whoosh' }), seed: E('grass', { bits: ['seed'], aim: true, g: 10, snd: 'pop' }), spore: E('lime', { bits: ['glow', 'puff'], g: 5, snd: 'wind' }), lime: E('lime', { bits: ['glow', 'spark'], add: true, g: -6, snd: 'chime' }),
    elec: E('elec', { bits: ['spark', 'glow'], add: true, snd: 'zap' }), ice: E('ice', { bits: ['ice', 'flake', 'glow'], spin: true, g: 12, snd: 'ice' }), snow: E('ice', { bits: ['flake', 'puff'], spin: true, g: 9, snd: 'wind' }),
    psy: E('psy', { bits: ['glow', 'spark'], add: true, snd: 'psy' }), ghost: E('ghost', { ramp: true, lick: true, g: -11, snd: 'ghost' }), dark: E('dark', { ramp: true, g: -6, snd: 'ghost' }), night: E('night', { bits: ['glow', 'spark'], add: true, snd: 'ghost' }),
    poison: E('poison', { bits: ['puff', 'bubble'], g: 18, snd: 'goo' }), acid: E('acid', { bits: ['drop', 'puff', 'bubble'], g: 24, snd: 'goo' }), smog: E('poison', { ramp: true, g: -5, size: 1.7, snd: 'wind' }),
    ground: E('ground', { ramp: true, bits: ['rock'], g: 26, snd: 'quake' }), dust: E('sand', { ramp: true, g: -3, size: 1.5, snd: 'thud' }), sand: E('sand', { bits: ['puff', 'glow'], g: 6, size: 0.6, snd: 'wind' }), mud: E('mud', { bits: ['puff', 'drop'], g: 34, snd: 'goo' }),
    rock: E('rock', { bits: ['rock'], spin: true, g: 60, snd: 'rock' }), lava: E('lava', { ramp: true, bits: ['rock'], g: 40, add: false, snd: 'fire' }), steel: E('steel', { bits: ['spark', 'shard'], spin: true, g: 14, snd: 'metal' }), fight: E('fight', { bits: ['spark', 'glow'], add: true, snd: 'hit' }),
    fly: E('fly', { ramp: true, size: 1.2, snd: 'wind' }), feather: E('fly', { bits: ['feather'], spin: true, g: 6, snd: 'whoosh' }), bug: E('bug', { bits: ['spark', 'glow'], add: true, snd: 'buzz' }), silk: E('steel', { bits: ['puff', 'glow'], size: 0.5, g: 6, snd: 'whoosh' }),
    dragon: E('dragon', { lick: true, add: true, g: -9, snd: 'roar' }), fairy: E('fairy', { bits: ['star', 'spark', 'glow'], add: true, spin: true, g: 4, snd: 'chime' }), love: E('love', { bits: ['heart'], g: -8, snd: 'pop' }), light: E('light', { bits: ['glow', 'spark'], add: true, snd: 'chime' }), heal: E('heal', { bits: ['glow', 'plus'], add: true, g: -12, snd: 'heal' }),
    smoke: E('smoke', { ramp: true, g: -9, size: 1.6, snd: 'whoosh' }), red: E('red', { lick: true, add: true, g: -12, snd: 'roar' }), gold: E('gold', { bits: ['coin', 'spark'], spin: true, g: 40, snd: 'coin' }), moon: E('moon', { bits: ['glow', 'star'], add: true, snd: 'chime' }),
    sound: E('normal', { bits: ['note', 'glow'], snd: 'song' }), rainbow: E('rainbow', { bits: ['spark', 'glow'], add: true, multi: true, snd: 'chime' }), z: E('z', { bits: ['glow', 'spark'], add: true, g: -14, snd: 'charge' }), max: E('max', { ramp: true, lick: true, add: true, g: -14, snd: 'roar' }),
  };
  for (const e of ['fire', 'bluefire', 'water', 'sea', 'dragon', 'poison', 'acid', 'mud', 'lava']) EL[e].flow = true; // streams of it have a body (kit.js)
  for (const e in EL) EL[e].id = e;
  const el = (e) => EL[e] || EL.normal;

  // The picture of a bit. A list means: one after the other as it ages.
  function bit(e, kind) {
    const L = typeof e === 'string' ? el(e) : e, pal = L.pal;
    if (Fx.deep) return Fx.realBit(L, kind); // drawn by the graphics card (kit-rich.js)
    if (kind) {
      if (kind === 'glow' || kind === 'puff') return dot(kind, L.multi ? Fx.pick(pal) : pal[1 + Math.floor(rnd(2))]);
      if (kind === 'bubble') return bubble(pal);
      if (kind === 'flake') return flake(pal);
      return shape(kind, pal);
    }
    const own = L.bits ? Fx.pick(L.bits) : null;
    if (own && (!L.ramp || Math.random() < 0.3)) return bit(L, own);
    if (L.lick && Math.random() < 0.6) return [0, 1, 2, 3].map((i) => lick(pal, i));
    return pal.map((c) => dot(L.add ? 'glow' : 'puff', c));
  }

  return { PAL, EL, SHAPES: P, el, bit, dot, shape, alpha };
})());
