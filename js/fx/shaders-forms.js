// The things and places of the transformations (forms.js): the stones of Mega Evolution, the Tera Orb, the Dynamax Band,
// the shell a Pokémon changes in, the crystals that close around it, and the skies above it all (GLSL for WebGL 2).
// Looked up from the official art. gpu.js adds these to its own shaders, like those in shaders.js.

{
  const others = Fx.moreShaders;
  Fx.moreShaders = (parts) => {
    const { HEAD, LIB, QUAD } = parts;
    // Light comes from the upper left. hue: once around the rainbow, soft.
    const MORE = `const vec3 LAMP = vec3(-.5, .68, .54), SHINE = vec3(-.29, .39, .87);
vec3 hue(float h) { return .58 + .42 * cos(TAU * (h + vec3(0., .67, .33))); }
float h1(float x) { return fract(sin(x * 91.7 + 3.1) * 4375.85); }
vec2 h2(vec2 p) { return fract(sin(vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)))) * 43758.55); }
`;
    // The Blue and the Red Orb are cut gems: every facet is a plane [x, y, z, how far from the middle]. y is up, z toward you.
    const unit = ([x, y, z], d) => { const l = Math.hypot(x, y, z); return [x / l, y / l, z / l, d]; }, G5 = (1 + Math.sqrt(5)) / 2, FLIP = [-1, 1];
    // Blue: 12 five-sided and 20 six-sided facets, turned so that a six-sided one looks at you.
    const lean = Math.atan(G5 * G5), face = ([x, y, z, d]) => [x, y * Math.cos(lean) - z * Math.sin(lean), y * Math.sin(lean) + z * Math.cos(lean), d];
    const BLUE = [...FLIP.flatMap((a) => FLIP.flatMap((b) => [[0, a, b * G5], [a, b * G5, 0], [b * G5, 0, a]].map((v) => unit(v, 0.95)))),
      ...FLIP.flatMap((a) => FLIP.flatMap((b) => [...FLIP.map((c) => [a, b, c]), [a / G5, 0, b * G5], [0, b * G5, a / G5], [b * G5, a / G5, 0]].map((v) => unit(v, 0.93))))].map(face);
    // Red: a drop with a point on top. Five rings of six facets: how far each leans out, up, its distance, and whether one looks at you.
    const RED = [[0.615, 0.788, 0.788, 1], [0.821, 0.571, 0.755, 0], [1, 0, 0.78, 1], [0.73, -0.683, 0.88, 0], [0.42, -0.907, 0.916, 1]].flatMap(([r, y, d, on]) => Array.from({ length: 6 }, (_, i) => { const a = ((i + on / 2) / 6) * Math.PI * 2, z = (Math.sin(a) * r) / 0.86, l = Math.hypot(Math.cos(a) * r, y, z); return [(Math.cos(a) * r) / l, y / l, z / l, d / l]; }));
    const list = (P) => `vec4[${P.length}](${P.map((p) => `vec4(${p.map((v) => v.toFixed(4)).join()})`).join()})`;
    return Object.assign(others(parts), {
      // The Blue Orb (uKind 0) and the Red Orb (1), with alpha and omega (uSym) inside. uLit: 0 to 1, how much they glow. uOnly: just the sign, of which uShow is there.
      primalorb: [QUAD, `${HEAD}${LIB}${MORE}
const vec4 BLUE[${BLUE.length}] = ${list(BLUE)}, RED[${RED.length}] = ${list(RED)};
in vec2 vQ; uniform int uKind; uniform vec2 uTurn; uniform sampler2D uSym; uniform float uLit, uOnly, uShow;
// Where a ray goes in (x) and out (y), how near the next facet is at the way in (z), and the facets' normals.
vec3 cut(vec3 ro, vec3 rd, out vec3 n0, out vec3 n1) {
  float t0 = -9., t1 = 9., next = -9.; n0 = n1 = vec3(0., 0., 1.); int N = uKind == 0 ? ${BLUE.length} : ${RED.length};
  for (int i = 0; i < N; i++) { vec4 p = uKind == 0 ? BLUE[i] : RED[i]; float s = dot(p.xyz, rd), t = (p.w - dot(p.xyz, ro)) / (abs(s) < 1e-4 ? 1e-4 : s); if (s < 0.) { if (t > t0) { next = t0; t0 = t; n0 = p.xyz; } else next = max(next, t); } else if (t < t1) { t1 = t; n1 = p.xyz; } }
  return vec3(t0, t1, t0 - next);
}
float facet(vec3 n) { return fract(sin(dot(n, vec3(12.9, 78.2, 37.7))) * 437.5); }
void main() {
  bool blue = uKind == 0; vec2 q = vec2(vQ.x, -vQ.y) * 1.12;
  vec3 deep = blue ? vec3(.005, .09, .36) : vec3(.36, .0, .03), mid = blue ? vec3(.05, .24, .8) : vec3(.8, .05, .03), pale = blue ? vec3(.42, .54, .96) : vec3(.96, .4, .34);
  vec3 ink = blue ? vec3(.5, .86, 1.) : vec3(1., .82, .2), hot = blue ? vec3(.84, .985, 1.) : vec3(1., .965, .68), line = blue ? vec3(.03, .6, .95) : vec3(.96, .47, .0);
  if (uOnly > .5) {
    vec2 uv = vec2(q.x * .25 + .5, .5 - q.y * .5); float in1 = step(max(abs(uv.x - .5), abs(uv.y - .5)), .5), k = texture(uSym, uv).a * in1, wide = ss(.05, .2, textureLod(uSym, clamp(uv, 0., 1.), 3.3).a) * in1, halo = textureLod(uSym, clamp(uv, 0., 1.), 4.6).a * ss(1.12, .6, length(q)), on = ss(0., .25, uShow * 1.3 - uv.y);
    vec3 c = mix(line, mix(ink, hot, ss(.7, -.6, q.x - q.y)), k); float a = max(wide, halo * .5) * on * uAlpha; o = vec4((c * wide * 1.08 + line * halo * .45 * (1. - wide)) * on * uAlpha * uGain, a); return;
  }
  mat2 A = rot(uTurn.x), B = rot(uTurn.y); vec3 ro = vec3(q, 3.), rd = vec3(0., 0., -1.); ro.yz = B * ro.yz; rd.yz = B * rd.yz; ro.xz = A * ro.xz; rd.xz = A * rd.xz;
  vec3 n, m, n2, m2, T = cut(ro, rd, n, m); float thick = T.y - T.x, a = clamp(thick / (fwidth(thick) + 1e-3) + .3, 0., 1.); if (a <= 0.) discard;
  // The light is where you are, not on the gem.
  vec3 v = n; v.xz = v.xz * A; v.yz = v.yz * B; float dif = dot(v, LAMP), f1 = facet(floor(n * 50. + .5));
  vec3 p = ro + rd * T.x, rr = refract(rd, n, .66), I = cut(p - rr * 3., rr, n2, m2); float back = facet(floor(m2 * 50. + .5)), deepIn = clamp((I.y - 3.) * .5, 0., 1.);
  float l = .3 + .56 * dif + (f1 - .5) * .42 + (back - .5) * .46; vec3 c = mix(deep, mid, ss(.02, .52, l)); c = mix(c, pale, ss(.56, 1.02, l));
  c += mid * back * .14 * (1. - deepIn * .5) + mid * uLit * (.06 + .2 * exp(-dot(q, q) * 2.6));
  // The sign lies under the front facets, and each of them tints it a little.
  float zs = blue ? .72 : .5; vec3 s = ro + rd * ((zs - ro.z) / rd.z); vec2 uv = vec2(s.x, -s.y) / (blue ? .76 : .66); uv = vec2(uv.x * .25 + .5, uv.y * .5 + .5);
  float in1 = step(max(abs(uv.x - .5), abs(uv.y - .5)), .5), k = texture(uSym, uv).a * in1, wide = ss(.05, .2, textureLod(uSym, clamp(uv, 0., 1.), 3.3).a) * in1, halo = textureLod(uSym, clamp(uv, 0., 1.), 4.8).a;
  c += line * halo * uLit * .45 * (1. - wide); c = mix(c, line * (.85 + .4 * uLit), wide); c = mix(c, mix(ink, hot, ss(.35, .75, l + (back - .5) * .5 + uLit * .22)) * (.94 + .16 * uLit), k);
  // Bright edges, one white facet toward the light, and a soft rim.
  float w = fwidth(T.z) * .9 + .012, edge = ss(w * 1.9, w * .5, T.z); c = mix(c, pale * 1.05, edge * (blue ? .5 : .42) * (1. - k * .75));
  float white = ss(.93, .975, dot(v, normalize(vec3(-.6, .56, .57)))); c = mix(c, vec3(1.), white * .92 * (1. - k * .7)); c += pow(max(dot(v, SHINE), 0.), 40.) * .3 + pale * pow(1. - clamp(v.z, 0., 1.), 3.) * .3;
  a *= uAlpha; o = vec4(max(c, 0.) * uGain * a, a);
}`],
      // A ball. uKind 0: a Mega Stone, glass with a twist of two colors (uInk, uGlint) inside; 1: a Key Stone, pearl with the
      // symbol of Mega Evolution (uSym); 2: a Poké Ball. uLit: 0 to 1, how much it glows. The balls: 0 Poké Ball, 1 Great Ball,
      // 2 Ultra Ball, 3 Master Ball, 4 Premier Ball. uBall: which one it is, and which one it turns into, from its button on (uMix, 0 to 1).
      // uGrid: 0 to 1, the light of a Dynamax ball, in lines around it.
      stone: [QUAD, `${HEAD}${LIB}${MORE}
uniform vec2 uBall; uniform float uMix, uGrid;
vec3 skin(vec3 p, int k) {
  float b = p.z > 0. ? length(p.xy) : 9., x = abs(p.x), up = ss(-.01, .01, p.y), thick = k == 4 ? .05 : .075, rim = k == 4 ? .3 : .27, band = min(abs(p.y) - thick, b - rim); vec3 c = vec3(.86, .87, .9), top = c, line = vec3(.025, .025, .035);
  if (k == 0) top = vec3(.86, .07, .09);
  else if (k == 1) top = mix(vec3(.05, .3, .78), vec3(.88, .09, .12), ss(.015, -.015, abs(x + .3 * p.y - .72) - .125));
  else if (k == 2) { float side = abs(x + .1 * p.y - .56) - .125, bar = max(abs(atan(max(p.z, -.2), p.y) - .5) - .15, x - .55); top = mix(vec3(.07, .07, .085), vec3(.98, .77, .06), ss(.015, -.015, min(side, bar))); }
  else if (k == 3) {
    top = vec3(.36, .1, .6); vec3 s = vec3(x, p.yz); top = mix(top, vec3(.93, .3, .6), ss(.33, .31, length(s - normalize(vec3(.72, .6, .4))))); vec2 m = vec2(x, p.y), a = vec2(.15, .42), d = vec2(.15, .7), e = vec2(0., .5);
    float l1 = length(m - vec2(.15, clamp(m.y, a.y, d.y))), h = clamp(dot(m - d, e - d) / dot(e - d, e - d), 0., 1.), l2 = length(m - d - (e - d) * h); if (p.z > 0.) top = mix(top, vec3(.95), ss(.042, .026, min(l1, l2)));
  } else { c = top = vec3(.93, .93, .95); line = vec3(.88, .07, .13); }
  c = mix(c, top, up); c = mix(c, line, ss(.012, -.012, band)); if (k == 4) { c = mix(c, vec3(.93), ss(.19, .175, b)); return mix(c, vec3(.55, .56, .6), ss(.014, .0, abs(b - .125)) * .8); }
  c = mix(c, vec3(.9), ss(.2, .18, b)); return mix(c, vec3(.1), ss(.018, .0, abs(b - .125)));
}
in vec2 vQ; uniform int uKind; uniform vec2 uTurn; uniform vec3 uTint, uInk, uGlint; uniform sampler2D uSym; uniform float uLit;
void main() {
  vec2 q = vec2(vQ.x, -vQ.y) * 1.03; float r = length(q); if (r > 1.) discard;
  float z = sqrt(1. - r * r), fr = pow(1. - z, 2.6), a = ss(1., .975, r); vec3 n = vec3(q, z), c; mat2 A = rot(uTurn.x), B = rot(uTurn.y);
  float dif = max(dot(n, LAMP), 0.), sp = pow(max(dot(n, SHINE), 0.), 90.), spot = ss(.23, .17, length((q - vec2(-.38, .46)) * vec2(1., 1.25)));
  if (uKind == 2) {
    vec3 p = n; p.yz = B * p.yz; p.xz = A * p.xz; float b = p.z > 0. ? length(p.xy) : 9., far = acos(clamp(p.z, -1., 1.)) / 3.1416, edge = uMix * 1.3 - .15 - far + (texture(uN, p * .8 + uSeed).r - .5) * .1;
    c = skin(p, int(uBall.x + .5)); if (uMix > 0.) c = mix(c, skin(p, int(uBall.y + .5)), ss(-.012, .012, edge)); c *= .22 + .95 * dif;
    vec2 g = vec2(atan(p.x, p.z), asin(clamp(p.y, -1., 1.))) * 2.865; g = abs(fract(g + .5) - .5); float w = min(g.x * sqrt(max(1. - p.y * p.y, 0.)), g.y), net = ss(.05, .012, w) + exp(-w * 9.) * .4;
    c = mix(c, c * .8 + vec3(.3, .22, .26), uGrid * .55); c += uC[1] * net * uGrid * (.5 + .5 * texture(uN, p * .5 + vec3(0., -uT * .5, 0.)).g) * ss(.28, .34, b) * .8;
    c += uC[1] * (fr * 1.2 + ss(.12, .06, b)) * uLit + uC[2] * uLit * .16 * (1. - uGrid * .5); if (uMix > 0. && uMix < 1.) c += (uC[0] * .9 + uC[1]) * exp(-abs(edge) * 26.);
    c = mix(c, vec3(1.), max(sp, spot * .55) * .9) + uC[2] * fr * .25;
  } else {
    vec3 ro = n, rd = refract(vec3(0., 0., -1.), n, .74); ro.yz = B * ro.yz; rd.yz = B * rd.yz; ro.xz = A * ro.xz; rd.xz = A * rd.xz;
    float dz = abs(rd.z) < .05 ? .05 : rd.z; vec2 m = (ro - rd * (ro.z / dz)).xy; float in0 = ss(1., .96, length(m)), deep = 1. - z;
    if (uKind == 0) {
      float s = clamp((.86 - m.y) / 1.72, 0., 1.), w = pow(sin(s * 3.14159), .75), x = m.x - (.03 - .27 * sin(s * TAU)), W = .21 * w, X = x - W - .085 * w, W2 = .1 * w;
      c = uTint * (.5 + .55 * dif + .35 * pow(max(dot(n, -LAMP), 0.), 1.5)) * mix(1.15, .72, deep); c += uTint * (texture(uN, ro * .5 + uSeed).r - .5) * .22;
      float ink = ss(.025, -.02, abs(x) - W) * in0, gl = ss(.025, -.02, abs(X) - W2) * in0; c = mix(c, uInk * (.7 + .5 * ss(-W, W, x)) , ink * .96); c = mix(c, uGlint * (1.1 + uLit * 1.2 * ss(.15, .8, max(uGlint.r, max(uGlint.g, uGlint.b)))), gl);
      c += uTint * uLit * (.3 + .4 * exp(-dot(m, m) * 4.)) * (1. - ink * .85) + uGlint * uLit * exp(-abs(X) * 9.) * in0 * .3;
    } else {
      float n1 = texture(uN, ro * .55 + uT * .03).r, n2 = texture(uN, ro * 1.6).g; vec3 pearl = mix(vec3(.95), hue(n1 * 1.4 + q.y * .32 + uT * .05), .34);
      c = pearl * (.5 + .55 * dif) * mix(1.1, .8, deep); vec2 g = floor(ro.xy * 15.), h = h2(g); c += hue(h.x) * ss(.25, .02, length(fract(ro.xy * 15.) - .5)) * step(.72, h.y) * (.5 + .5 * sin(uT * 2.4 + h.x * 40.)) * .5;
      vec2 uv = vec2(m.x * .25 / .74 + .5, .5 - m.y * .5 / .74); float in1 = step(max(abs(uv.x - .5), abs(uv.y - .5)), .5) * in0, k = texture(uSym, uv).a * in1, halo = textureLod(uSym, clamp(uv, 0., 1.), 4.).a * in1;
      c = c * mix(1., 1.12, uLit) + pearl * uLit * .22; c *= 1. - halo * mix(.3, .5, uLit); vec3 glow = hue(m.y * .42 + .12 + uT * .08); float rim = ss(.95, .35, k) * ss(.0, .4, halo); c = mix(c, vec3(.03, .085, .1) + glow * uLit * .06, k); c += (glow + .4) * rim * halo * uLit * .75;
    }
    c = mix(c, vec3(1.), spot * .72) + sp * .9 + vec3(.9, .95, 1.) * fr * .45;
  }
  a *= uAlpha; o = vec4(max(c, 0.) * uGain * a, a);
}`],

      // Things with more to them. uKind 0: the Tera Orb (a dark ball with a clear dome, a pearly ring and a hexagonal stone in
      // front; lit, it is full of light); 1: the Dynamax Band (white, one edge pink and one blue, with a black screen).
      item: [QUAD, `${HEAD}${LIB}${MORE}
in vec2 vQ; uniform int uKind; uniform vec2 uTurn; uniform float uLit;
float hexa(vec2 p, float r) { p = abs(p); return max(p.x, p.x * .5 + p.y * .866) - r; }
vec2 map(vec3 p) {
  if (uKind == 0) {
    float s = length(p) - .74, g = length(vec2(length(p.xz) - .83, p.y - .02)) - .08, c = hexa(p.xy - vec2(0., -.03), .27), f = p.z - .93, x = max(max(c, abs(p.z - .75) - .18), (c + f + .085) * .707);
    vec2 m = vec2(s, 0.); if (g < m.x) m = vec2(g, 1.); if (x < m.x) m = vec2(x, 2.); return m;
  }
  float bow = .06 * ss(.2, -.9, p.z), l = length(p.xz * vec2(1., 1.12)), t = abs(l - .74) - .05, h = abs(p.y - bow) - .47 * mix(.8, 1., ss(-.7, .5, p.z)); vec2 v = vec2(t, h);
  float d = length(max(v, 0.)) + min(max(v.x, v.y), 0.) - .035; return vec2(d * .85, 3.);
}
void main() {
  vec3 ro = vec3(vQ.x, -vQ.y, 3.) * vec3(1.06, 1.06, 1.), rd = vec3(0., 0., -1.), L = LAMP, S = SHINE; mat2 A = rot(uTurn.x), B = rot(uTurn.y);
  ro.yz = B * ro.yz; rd.yz = B * rd.yz; L.yz = B * L.yz; S.yz = B * S.yz; ro.xz = A * ro.xz; rd.xz = A * rd.xz; L.xz = A * L.xz; S.xz = A * S.xz;
  float t = 1.6, near = 9.; vec2 m = vec2(9.); for (int i = 0; i < 60; i++) { m = map(ro + rd * t); near = min(near, m.x); if (m.x < .002 || t > 4.6) break; t += m.x * .9; }
  float px = 2.1 / max(uRes.y * .4, 1.); if (m.x > .012) { discard; }
  vec3 p = ro + rd * t; vec2 e = vec2(.004, 0.); vec3 n = normalize(vec3(map(p + e.xyy).x - map(p - e.xyy).x, map(p + e.yxy).x - map(p - e.yxy).x, map(p + e.yyx).x - map(p - e.yyx).x));
  float dif = max(dot(n, L), 0.), sp = pow(max(dot(n, S), 0.), 60.), fr = pow(1. - max(dot(n, -rd), 0.), 3.); vec3 c, up = reflect(rd, n); vec3 teal = vec3(.32, .98, .86);
  if (m.y < .5) {
    if (p.y > .0) {
      vec3 r = refract(rd, n, .78); float b = max(-dot(p, r), 0.); vec3 mid = p + r * b; float core = exp(-dot(mid - vec3(0., .16, 0.), mid - vec3(0., .16, 0.)) * 11.), fog = texture(uN, mid * .9 + vec3(0., -uT * .25, 0.)).g;
      c = mix(vec3(.17, .075, .15), vec3(.1, .035, .085), n.y) * (.45 + .8 * dif); float up1 = 0.; for (int i = 0; i < 9; i++) { float f = float(i); vec3 q = vec3(h1(f) - .5, fract(h1(f + 9.) + uT * (.16 + .16 * h1(f + 4.))) * .75, h1(f + 20.) - .5) * vec3(1., 1., 1.); q.xz *= .95; up1 += ss(.075, .03, length(cross(q - p, r)) / (.6 + h1(f + 2.))); }
      vec3 lit = mix(vec3(.04, .22, .3), teal, .25 + .6 * fog) * (.55 + .4 * n.y) + teal * core * 1.5 + vec3(1.) * core * core * 1.6 + vec3(.9, 1., .97) * min(up1, 1.) * .95; c = mix(c, lit, uLit);
    } else {
      float s = p.y, w = ss(.016, .006, abs(s + .27)) + ss(.014, .005, abs(s + .41)) + ss(.013, .005, abs(s + .53)) + ss(.012, .004, abs(s + .63)); c = vec3(.105, .04, .085) * (.4 + dif) + w * mix(vec3(.62, .6, .55) * (.3 + dif), teal * 1.3, uLit);
    }
    c += vec3(1.) * ss(.2, .14, length((p - vec3(-.3, .53, .42)) * vec3(1., 1., .6))) * .95 * step(0., p.y);
  } else if (m.y < 1.5) c = mix(vec3(.82, .86, .92), hue(p.x * .5 + p.y * 2. + .1) + .15, .28) * (.38 + .75 * dif) + mix(vec3(0.), teal * (.55 + .4 * fr), uLit);
  else if (m.y < 2.5) { float g = hexa(p.xy - vec2(0., -.03), .27); c = vec3(.13, .055, .105) * (.35 + 1.1 * dif) + vec3(.5, .42, .48) * (sp + fr * .4); float line = ss(.012, .003, abs(g + .085)) * step(.9, p.z) + ss(-.012, -.002, g) * .5; c += mix(vec3(.3, .25, .3), teal * 1.6, uLit) * line * .8; }
  else {
    float a = atan(p.x, p.z), y = p.y; bool in0 = dot(n.xz, p.xz) < 0.; c = vec3(.9, .91, .93); float fold = ss(.012, .004, abs(abs(a) - 1.15 - abs(y) * .35)) * .35; c *= 1. - fold;
    c = mix(c, vec3(.96, .16, .42), ss(.4, .415, y)); c = mix(c, vec3(.12, .47, .78), ss(-.4, -.415, y)); if (in0) c = vec3(.26, .27, .3);
    vec2 g = vec2(a * .74, y); vec2 k = abs(g) - vec2(.36, .31); float scr = length(max(k, 0.)) + min(max(k.x, k.y), 0.) - .05; c *= .34 + .78 * dif;
    if (!in0) { float on = ss(.006, -.006, scr); c = mix(c, vec3(.018, .02, .026) + vec3(.16) * ss(.02, -.02, g.x * .6 - g.y + .12), on); vec2 h = rot(.42) * g; float oval = length(h * vec2(1.75, 1.)) - .16, slit = abs(h.x + h.y * .1) - .02, mk = ss(.008, -.004, max(oval, -max(slit, abs(h.y) - .09))); vec3 ink = mix(vec3(.3, .85, 1.), vec3(1.6, .3, .62), uLit); c += ink * on * (mk * 1.35 + exp(-max(oval, 0.) * 13.) * (.2 + uLit * .75)); c += ink * uLit * .6 * ss(.02, .0, abs(scr)); }
    c += uC[1] * uLit * fr * .7;
  }
  c += sp * .55 + mix(vec3(.05), vec3(.75, .8, .9), ss(-.2, 1., up.y)) * fr * .45; float a = uAlpha; o = vec4(max(c, 0.) * uGain * a, a);
}`],

      // The shell of light around a Pokémon that Mega Evolves: pearl in all colors. uAt: x, y, its radius in pixels.
      // uCrack: 0 to 1, how far it is cracked. uGone: 0 to 1, how many of its pieces are away.
      shell: [QUAD, `${HEAD}${LIB}${MORE}
in vec2 vP; uniform vec3 uAt; uniform float uCrack, uGone, uCover;
void main() {
  vec2 q = (vP - uAt.xy) / uAt.z; q.y = -q.y; float r = length(q), an = atan(q.y, q.x), a = 0.; vec3 c = vec3(0.); if (r > 2.2) discard;
  if (r < 1.) {
    float z = sqrt(1. - r * r); vec3 n = vec3(q, z), p = n; p.xz = rot(uT * .5) * p.xz; vec4 A = texture(uN, p * .42 + vec3(0., uT * .1, uSeed)), B = texture(uN, p * vec3(.7, 2.1, .7) + A.rgb * .5 + vec3(0., -uT * .3, 0.));
    float fr = pow(1. - z, 1.8), dif = max(dot(n, LAMP), 0.), s = ss(.4, .72, B.g * .6 + A.r * .4); vec3 h = hue(q.y * .34 + (A.r - .5) * .5 + uT * .14 + .8);
    c = mix(h, vec3(1., .95, 1.), .42 + .34 * s) * (.62 + .32 * dif) + h * fr * .75 + vec3(1., .8, .97) * pow(s, 3.) * .25;
    float b1 = 9., b2 = 9., id = 0.; vec3 g = p * 2.5, c0 = floor(g); for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) for (int k = -1; k < 2; k++) { vec3 e = c0 + vec3(i, j, k); float w = dot(e, vec3(12.98, 78.23, 37.72)); vec3 d = e + vec3(h1(w), h1(w + 1.7), h1(w + 3.9)) - g; float l = dot(d, d); if (l < b1) { b2 = b1; b1 = l; id = h1(w + 7.); } else b2 = min(b2, l); }
    float edge = sqrt(b2) - sqrt(b1), on = ss(0., .22, uCrack * 1.35 - id * .9 - r * .15); c += (vec3(1.6, 1.4, 1.5) + h) * on * (ss(.085, .015, edge) * 1.4 + ss(.3, .0, edge) * .28); c *= 1. + (id - .5) * .35 * on;
    a = ss(1., .97, r) * step(uGone, id * .96 + .02); c *= a;
  }
  float g = max(r - 1., 0.), beam = texture(uN, vec3(cos(an) * .9, sin(an) * .9, uT * .35 + uSeed)).g, hal = exp(-g * mix(7., 2.2, ss(.35, .75, beam))) * ss(2.2, 1.4, r) * max(1. - uGone, 0.); vec3 hc = mix(hue(an / TAU + uT * .1), vec3(1., .5, .85), .35);
  c += (1. - a) * hc * hal * .8; a += (1. - a) * hal * .45; o = vec4(c * uAlpha * uGain, a * uAlpha * uCover);
}`],

      // Tera crystals that shoot up around a Pokémon and close over it. uAt: x and y of the ground, pixels for one unit.
      // uGrow: 0 to 1. uLit: how much light is inside. uRow 0: those behind it, 1: in front.
      cluster: [QUAD, `${HEAD}${LIB}${MORE}
in vec2 vP; uniform vec3 uAt, uTint; uniform float uGrow, uLit, uCover; uniform int uRow;
const vec4 CA[14] = vec4[14](vec4(0., .1, .0, .0), vec4(-.42, .32, -.24, .1), vec4(.4, .34, .27, .08), vec4(-.74, .5, -.62, .1), vec4(.78, .48, .66, .1), vec4(-.16, .7, -.12, .35), vec4(.3, .74, .2, .4), vec4(-.5, .78, -.42, .4), vec4(-.3, -.5, -.3, -.1), vec4(.34, -.5, .28, -.1), vec4(-.85, -.4, -.7, -.1), vec4(.9, -.4, .72, -.1), vec4(.02, -.6, .05, -.1), vec4(.62, .8, .5, .4));
const vec4 CB[14] = vec4[14](vec4(2.15, .62, .22, .3), vec4(1.35, .3, .1, .9), vec4(1.55, .31, .16, .1), vec4(.95, .22, .04, .5), vec4(.88, .21, .08, 1.3), vec4(.62, .2, .12, .7), vec4(.5, .17, .2, .2), vec4(.52, .16, .0, 1.1), vec4(1.75, .3, .14, .6), vec4(1.6, .32, .1, .2), vec4(1.15, .24, .02, .8), vec4(1.05, .24, .06, .4), vec4(2., .34, .2, .9), vec4(.55, .17, .06, .6));
void main() {
  vec2 q = (vP - uAt.xy) / uAt.z; vec3 ro = vec3(q.x, -q.y, 4.), rd = normalize(vec3(0., -.13, -1.)); ro.y += .5;
  float best = 99., th = 0., ed = 0., id = 0.; vec3 n0 = vec3(0.), n1 = n0, hit = n0;
  for (int i = 0; i < 14; i++) {
    if ((i < 8 || i == 13) != (uRow == 1)) continue; vec4 A = CA[i], B = CB[i]; float g = ss(B.z * .9, B.z * .9 + .42, uGrow); if (g < .01) continue; g *= 1. + .05 * sin(g * 3.14);
    vec3 a = normalize(vec3(A.z, 1., A.w)), u = normalize(cross(a, vec3(0., .1, 1.))), v = cross(a, u), O = ro - vec3(A.x, -.12, A.y), o1 = vec3(dot(O, u), dot(O, v), dot(O, a)), d1 = vec3(dot(rd, u), dot(rd, v), dot(rd, a)); float Ln = B.x * g, R = B.y * (.45 + .55 * g), t0 = -99., t1 = 99., e0 = 9.; vec3 a0 = vec3(0.), a1 = a0; bool miss = false;
    for (int k = 0; k < 13; k++) { float w = B.w + float(k % 6) * 1.0472; vec3 n = k < 6 ? vec3(cos(w), sin(w), 0.) : k < 12 ? normalize(vec3(cos(w), sin(w), .58 + .16 * h1(float(k + i)))) : vec3(0., 0., -1.); float h = (k < 6 ? R * (.88 + .24 * h1(float(k * 3 + i))) : k < 12 ? n.z * Ln : 0.) - dot(o1, n), dn = dot(d1, n); if (abs(dn) < 1e-4) { if (h < 0.) miss = true; continue; } float t = h / dn; if (dn < 0.) { if (t > t0) { e0 = t - t0; t0 = t; a0 = n; } else e0 = min(e0, t0 - t); } else if (t < t1) { t1 = t; a1 = n; } }
    if (miss || t0 > t1 || t0 > best) continue; best = t0; th = t1 - t0; ed = e0; id = h1(float(i)); n0 = a0.x * u + a0.y * v + a0.z * a; n1 = a1.x * u + a1.y * v + a1.z * a; hit = ro + rd * t0;
  }
  if (best > 90.) discard;
  float side = max(dot(n0, LAMP), 0.), back = dot(n1, LAMP) * .5 + .5, fr = .06 + .94 * pow(1. - clamp(-dot(rd, n0), 0., 1.), 4.), in0 = texture(uN, hit * .55 + n1 * .3).g; vec3 rf = reflect(rd, n0), tint = mix(uTint, hue(id + n1.x * .3), .14);
  float vein = abs(fract(dot(hit, vec3(1.7, .9, 1.1)) + dot(n1, vec3(2.3, 1.1, .7))) - .5); vec3 c = tint * tint * (.14 + .55 * back * back + .5 * side) * (.55 + .9 * in0) + tint * (.12 + .3 * side * side + ss(.1, .0, vein) * .16 + ss(.58, .72, in0) * .22); c += (tint * 1.15 + .22) * uLit * (.35 + .5 * exp(-dot(hit.xy - vec2(0., .75), hit.xy - vec2(0., .75)) * 1.6)); c = mix(c, vec3(1.), ss(.62, .85, side) * .45); c += mix(vec3(.03, .04, .08), vec3(.95, .97, 1.), ss(0., 1., rf.y)) * fr * .6 + (tint * .5 + .55) * (ss(.05, .0, ed) * .75 + ss(.09, .01, th) * .5);
  float a = ss(0., .03, th) * mix(.62, .97, clamp(ss(.0, .9, th) * .35 + uLit * .85, 0., 1.)) * ss(-.02, .05, hit.y + .1); if (uRow == 0) a = max(a, .9) * ss(0., .03, th) * ss(-.02, .05, hit.y + .1); a *= uAlpha; o = vec4(max(c, 0.) * uGain * a, a);
}`],

      // Where the transformations happen. uKind 0: dark, with all colors streaming around the middle (Mega Evolution);
      // 1: a night full of glitter with fans of light along the ground (Terastallizing); 2: under the storm of a Dynamax.
      // uFocus: x, y and how much is going on there (0 to 1). uGo: how fast it streams.
      scape: [QUAD, `${HEAD}${LIB}${MORE}
in vec2 vP; uniform int uKind; uniform vec3 uFocus; uniform float uHorizon, uGo;
void main() {
  vec2 p = vP / uRes; float as = uRes.x / uRes.y, H = uHorizon, on = uFocus.z; vec2 q = vec2((p.x - .5) * as, p.y), fo = vec2((uFocus.x - .5) * as, uFocus.y), d = q - fo; float r = length(d), an = atan(d.y, d.x); vec3 c;
  if (uKind == 0) {
    vec2 w = vec2(cos(an + r * 1.3), sin(an + r * 1.3)); float l = log(r + .06), n = texture(uN, vec3(w * 1.5, l * .4 + uT * uGo)).r, m = texture(uN, vec3(w * 3.4, l * .7 + uT * uGo * 1.7 + .4)).g, s = ss(.5, .8, n * .55 + m * .5), fine = pow(texture(uN, vec3(w * 7., l * .8 + uT * uGo * 2.4)).b, 5.) * 3.; vec3 h = hue(an / TAU + l * .12 + uT * .07);
    c = mix(vec3(.05, .03, .12), vec3(.012, .01, .04), clamp(r * 1.2, 0., 1.)); c += h * (s * .62 + fine * .3) * (.35 + on * .85) * ss(.02, .4, r) + mix(h, vec3(1., .8, .95), .5) * exp(-r * 4.2) * on * .55;
    if (q.y > H) { float y = q.y - H; c = mix(c * .4, vec3(.015, .012, .04), ss(0., .25, y)); c += hue(q.x * .35 + uT * .07 + .1) * exp(-abs(q.x - fo.x) * 2.2) * exp(-y * 9.) * on * .5; } c += hue(q.x * .4 + .1) * exp(-abs(q.y - H) * 42.) * exp(-abs(q.x - fo.x) * 1.3) * .35 * (.3 + on);
  } else if (uKind == 1) {
    float n = texture(uN, vec3(q * .7, uT * .03)).r; c = mix(vec3(.012, .016, .055), vec3(.03, .035, .12), ss(0., H, q.y)) + uC[2] * pow(n, 3.) * .28 + uC[2] * exp(-r * 2.6) * on * .5; float y = q.y - H;
    for (int i = 0; i < 3; i++) { float f = float(i), z = 13. + f * 9.; vec2 g = q * z + vec2(0., -uT * (.16 + f * .1)) + f * 7.3, k = h2(floor(g)), e = fract(g) - .2 - k * .6; float tw = .5 + .5 * sin(uT * (1.3 + k.x) + k.y * 40.), star = exp(-dot(e, e) * 160.) + exp(-abs(e.x) * 40.) * exp(-abs(e.y) * 9.) * .4 + exp(-abs(e.y) * 40.) * exp(-abs(e.x) * 9.) * .4; c += mix(uC[1], vec3(1.), step(.55, k.y)) * star * step(.7, k.x) * tw * (.5 + on * .9); }
    float ground = ss(-.004, .004, y); vec2 b = vec2(d.x, y); float side = atan(max(-y, 0.) , abs(d.x) + .02), len = length(b), fan = 0.; for (int i = 0; i < 4; i++) { float f = float(i), aim = .06 + f * .085 + .03 * sin(uT * .9 + f * 2.); fan += exp(-sq((side - aim) * (26. - f * 3.))) * (.9 - f * .17); } c += mix(vec3(.25, .85, .95), uC[1], .3) * fan * on * ss(.05, .35, len) * exp(-len * .75) * .75 * (1. - ground);
    vec3 fl = vec3(.02, .025, .07) + mix(vec3(.3, .8, .95), uC[1], .5) * (exp(-y * 8.) * exp(-abs(d.x) * 1.6) * (.15 + on * .55)) + uC[1] * pow(texture(uN, vec3(q.x * 2., y * 9., uT * .06)).b, 4.) * .5 * on; c = mix(c, fl, ground); c += vec3(.5, .85, 1.) * exp(-abs(y) * 90.) * (.1 + on * .3) * exp(-abs(d.x) * .9);
  } else {
    float y = H - q.y;
    if (y > 0.) {
      float z = .5 / (y + .16); vec2 g = vec2(d.x * z * 1.7, z - .5 / (H - fo.y + .16)); g.y *= 1.35; float R = length(g), tw = uT * uGo + .8 / (R + .5); vec2 s = rot(tw) * g; vec4 n = texture(uN, vec3(s * .5, uT * .025 + .1)), m = texture(uN, vec3(s * 1.3 + n.r * .25, uT * .04 + .5)); float cl = n.g * .6 + m.g * .42, eye = exp(-R * 1.5), l = clamp(.5 + (cl - (texture(uN, vec3((s + vec2(.09, .06)) * .5, uT * .025 + .1)).g * .6 + m.g * .42)) * 4.5, 0., 1.);
      c = mix(vec3(.045, .008, .045), uC[3] * .55, l) * (.5 + cl); c += mix(uC[2], uC[1], l) * ss(.44, .74, cl + eye * .16) * (.1 + eye * .8 * (.35 + on)) + mix(uC[2], uC[1], .4) * exp(-R * 5.) * (.2 + on * .4); float puls = texture(uN, vec3(s * .16, uT * .22)).b; c += uC[1] * ss(.6, .85, puls) * l * .3;
      c = mix(c, uC[2] * .32 + vec3(.04, 0., .04), exp(-y * 7.) * .8); float hill = .02 + texture(uN, vec3(q.x * .5, .3, .7)).r * .1 + texture(uN, vec3(q.x * 2., .2, .4)).b * .03 - .045; c = mix(c, vec3(.035, .008, .035), ss(.003, -.003, y - hill));
      vec2 w = vec2(q.x * 46., 0.), k = h2(floor(w)); c += vec3(1., .8, .55) * step(.62, k.x) * exp(-sq((y - .006 - k.y * .012) * 420.)) * exp(-sq((fract(w.x) - .5) * 6.)) * .8;
    } else { float t = -y, z = .06 / (t + .02); vec4 n = texture(uN, vec3(d.x * z * 3., z * 2., .3)); c = mix(vec3(.05, .012, .04), uC[3] * .35, n.r * n.g * 1.6) + uC[2] * exp(-t * 5.) * exp(-abs(d.x) * 1.5) * (.12 + on * .4); }
  }
  vec2 v = (p - .5) * vec2(1.1, 1.2); c *= (1. - dot(v, v) * .7) * uGain; c += (ign(gl_FragCoord.xy) - .5) / 200.; o = vec4(max(c, 0.) * uAlpha, uAlpha);
}`],

      // The symbol of Mega Evolution, in the colors of the rainbow. uShow: 0 to 1, drawn from top to bottom.
      sigil: [QUAD, `${HEAD}${LIB}${MORE}
in vec2 vQ; uniform sampler2D uSym; uniform float uShow, uCover;
void main() {
  vec2 q = vQ * 1.5, uv = vec2(q.x * .25 + .5, q.y * .5 + .5); float in1 = step(abs(q.y), 1.) * step(abs(q.x), 1.9), k = texture(uSym, uv).a * in1, halo = textureLod(uSym, clamp(uv, 0., 1.), 4.6).a * ss(1.5, .7, length(q)), cut = ss(0., .25, uShow * 1.3 - uv.y); float s = clamp(q.x * .55 + .5, 0., 1.);
  vec3 c = mix(mix(vec3(1., .62, .22), vec3(.75, .86, .25), ss(0., .35, s)), mix(vec3(.35, .72, .95), vec3(.93, .25, .62), ss(.6, 1., s)), ss(.3, .65, s)); vec3 i = c * 1.02 + .06; float a = max(k, halo * .45) * cut * uAlpha; o = vec4((i * k + c * halo * .3 * (1. - k)) * cut * uAlpha * uGain, a * uCover);
}`],
    });
  };
}
