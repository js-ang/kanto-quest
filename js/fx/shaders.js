// The materials of the rich animations: what water, ice, rock, lightning, leaves and light look like (GLSL for WebGL 2).
// gpu.js adds these to its own shaders; kit-rich.js draws with them.
//
// Everything is a function of time. uC: the four colors of a palette (art.js), brightest first. Results may be brighter
// than white; the glow is added afterwards. Light comes from the upper left, as on the Pokémon.

Fx.moreShaders = ({ HEAD, LIB, QUAD }) => {
  // Many small things. aA: x, y, half its size, turn; aB: age 0 to 1, a number of its own 0 to 1, opacity, color (-1: none);
  // aC: speed x, y (pixels per second), how much longer than wide, seconds since it appeared.
  const BITS = `${HEAD}
layout(location = 0) in vec4 aA; layout(location = 1) in vec4 aB; layout(location = 2) in vec4 aC;
uniform vec2 uRes; uniform float uStretch; uniform int uAim; out vec2 vQ; out vec4 vB; out vec4 vC;
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
void main() {
  vQ = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.; vB = aB; vec2 c = vQ * aA.z * vec2(aC.z, 1.); float a = aA.w, l = length(aC.xy);
  if (uAim == 1 && l > 1.) { c.x *= 1. + min(l * uStretch / max(aA.z, 1.), 5.); a = atan(aC.y, aC.x); }
  vC = vec4(cos(a), sin(a), aC.w, l); vec2 p = (aA.xy + rot(a) * c) / uRes * 2. - 1.; gl_Position = vec4(p.x, -p.y, 0., 1.);
}`;
  // vQ in the thing's own frame, y down on the screen. turned(): a normal of its own frame → the screen's.
  const IN = `
in vec2 vQ; in vec4 vB; in vec4 vC; uniform int uMat; uniform float uCover;
vec3 turned(vec3 n) { return vec3(n.x * vC.x - n.y * vC.y, n.x * vC.y + n.y * vC.x, n.z); }
const vec3 SUN = vec3(-.48, -.68, .55);
vec3 tone() { return vB.w < -.5 ? uC[1] : uC[int(vB.w + .5)]; }
`;
  // For bodies with flat faces, turning in space.
  const CUT = `
mat3 tumble(float a, float b) { float c = cos(a), s = sin(a), d = cos(b), e = sin(b); return mat3(c, 0., -s, 0., 1., 0., s, 0., c) * mat3(1., 0., 0., 0., d, e, 0., -e, d); }
float h1(float x) { return fract(sin(x * 127.1 + 3.7) * 43758.5453); }
`;

  return {
    // 0 light, 1 flame, 2 cloud, 3 spark, 4 drop, 5 bubble, 6 leaf, 7 petal, 8 snowflake, 9 feather, 10 thick goo, 11 crackle, 12 grain
    bits: [BITS, `${HEAD}${LIB}${IN}
void done(vec3 c, float a) { a *= vB.z * uAlpha; o = vec4(c * a * uGain, a * uCover); }
void main() {
  float r = length(vQ), k = vB.x, id = vB.y; vec2 q = vQ;
  if (uMat == 0) { if (r > 1.) discard; float g = exp(-r * r * 5.) - .0067; vec3 c = vB.w < -.5 ? ramp(.45 + g * .5) : tone() * (.8 + g * .5); done(c + uC[0] * g * g * .4, g); return; }
  if (uMat == 1) {
    q.x /= mix(1., .4, ss(.5, -1., q.y)); q.y = q.y * .92 + .08; r = length(q); if (r > 1.) discard;
    vec3 p = vec3(vQ * .27 + id * 7.3, id * 3.1 + vC.z * .3); p.y += vC.z * .5; vec4 n = texture(uN, p), m = texture(uN, p * 2.13 + .31);
    float f = (1. - r) * 1.25 + (n.r * .5 + m.g * .5 - .5) * 1.6 - k * k * .8; done(ramp(clamp(f * .68 + .14 - k * .4, 0., 1.)) * 1.1, ss(0., .3, f)); return;
  }
  if (uMat == 2) {
    if (r > 1.) discard; vec3 p = vec3(vQ * .24 + id * 7.3, id * 3.1 + vC.z * .16); vec4 n = texture(uN, p), m = texture(uN, p * 2.2 + .3);
    float b = n.g * .6 + m.r * .4, f = (1. - r) * 1.25 + (b - .5) * 1.7 - .12 - k * .35, l = clamp(.45 + (n.g - texture(uN, p + vec3(.04, .065, 0.)).g) * 2.8 - turned(vec3(vQ, 0.)).y * .28, 0., 1.);
    done(mix(mix(uC[3], uC[2], .45), mix(uC[1], uC[0], .45), l * l * (3. - 2. * l)), ss(0., .85, f) * .72); return;
  }
  if (uMat == 3) {
    float g = exp(-r * r * 16.) * 1.5 + exp(-abs(q.y) * 26. - q.x * q.x * 5.) + exp(-abs(q.x) * 34. - q.y * q.y * 9.) * (vC.w > 60. ? .15 : .8); g *= ss(1., .7, max(abs(q.x), abs(q.y)));
    vec3 c = vB.w < -.5 ? uC[1] : tone(); done(mix(c, uC[0], clamp(g - .3, 0., 1.)) * g * 1.4, clamp(g, 0., 1.)); return;
  }
  if (uMat == 4) {
    q.y /= mix(1., .35, ss(.1, -1., q.x)); r = length(q); if (r > 1.) discard; float z = sqrt(1. - r * r); vec3 n = turned(vec3(q, z)); float fr = pow(1. - z, 2.2), sp = pow(max(dot(n, normalize(SUN + vec3(0., 0., 1.))), 0.), 50.);
    vec3 c = mix(uC[2] * .75, uC[3] * .8, clamp(-n.y * .5 + .5, 0., 1.)) + uC[1] * pow(max(dot(n, -SUN * vec3(1., 1., -1.)), 0.), 3.) * .55 + uC[0] * (fr * .75 + sp * 2.2);
    done(c, ss(1., .9, r) * (.5 + .5 * fr + sp)); return;
  }
  if (uMat == 5) {
    if (r > 1.) discard; float z = sqrt(1. - r * r), fr = pow(r, 5.); vec3 n = turned(vec3(q, z)); float a = atan(n.y, n.x); vec3 film = .5 + .5 * cos(TAU * (r * 1.1 + a * .16 + id + vec3(0., .33, .67)));
    float s1 = exp(-dot(n.xy + vec2(.42, .45), n.xy + vec2(.42, .45)) * 34.), s2 = exp(-dot(n.xy - vec2(.4, .5), n.xy - vec2(.4, .5)) * 60.);
    float rim = fr * ss(1., .93, r), al = .07 + rim * .8 + s1 + s2 * .6; done(mix(uC[1], uC[1] * film * 1.4, .45) * (.3 + rim * 1.2) + uC[0] * (s1 * 1.7 + s2 * .9), clamp(al, 0., 1.)); return;
  }
  if (uMat == 6 || uMat == 7 || uMat == 9) {
    float t = vC.z * (2.6 + id * 3.) + id * 20., turn = uMat == 9 ? .72 + .28 * cos(t) : cos(t), face = turn < 0. ? -1. : 1.; if (uMat == 9) q = rot(-.95 - .45 * sin(t * .55)) * q; q.y /= max(abs(turn) * .85 + .15, .2); q.y += q.x * q.x * .12 * sin(t); // it tumbles
    float w, ax = abs(q.y), x = q.x;
    if (uMat == 6) w = .46 * pow(max(0., 1. - x * x * (x > 0. ? 1.36 : 1.)), .75) * (1. - x * .18); else if (uMat == 7) w = .62 * sqrt(max(0., 1. - x * x)) * (.62 + x * .38); else w = .27 * pow(max(0., 1. - x * x), .45) * (1. - .35 * ss(.2, -1., x));
    float barb = uMat == 9 ? sin((x * 2.2 + ax * 2.6) * 24.) : 0.; w *= 1. - max(barb, 0.) * .14; float aa = fwidth(q.y) * 1.4 + .02, a = ss(w, w - aa, ax); if (x > .86 && uMat != 7) a = 0.; if (uMat == 6 && x < -.8 && ax < .035 && x > -.99) a = 1.; if (a <= 0.) discard;
    vec3 n = turned(normalize(vec3(-x * .15, (q.y / max(w, .01)) * .35 + sin(t) * .8 * face, .8))); float l = .5 + .65 * max(dot(n, normalize(SUN)), 0.), back = pow(max(0., 1. - abs(turn)), 2.) * .5, vein = 0.;
    if (uMat == 6) vein = ss(.035, .0, ax) + .55 * ss(.12, .0, abs(fract((ax * 1.4 - x) * 3.2) - .5) * w * 1.4) * step(.03, ax); else if (uMat == 9) vein = ss(.03, .005, ax) * 1.2; else vein = .25 * ss(.3, .0, ax / max(w, .01)) * ss(-.2, -1., x);
    float n1 = texture(uN, vec3(q * .4 + id * 3., id)).r; vec3 c = uMat == 6 ? mix(uC[3] * 1.15, uC[2] * 1.1, clamp(.35 + n1 * .5 + x * .2, 0., 1.)) : uMat == 7 ? mix(mix(uC[2], uC[3], .35), mix(uC[0], uC[1], .7), clamp(.4 - x * .5 + n1 * .3, 0., 1.)) : mix(uC[2], uC[0], .55 + .25 * barb + n1 * .2);
    done(c * (l + back) + uC[1] * vein * .4 + uC[0] * pow(max(dot(n, normalize(SUN + vec3(0., 0., 1.))), 0.), 24.) * .35, a); return;
  }
  if (uMat == 8) {
    float a = atan(q.y, q.x), s = TAU / 6.; a = abs(mod(a + s * .5, s) - s * .5); vec2 p = vec2(cos(a), sin(a)) * r; float w = .035 + .03 * (1. - r), g = ss(w + .04, w, p.y) * step(p.x, .92);
    for (int i = 0; i < 3; i++) { float at = .3 + float(i) * .22, len = .26 - float(i) * .06; vec2 d = p - vec2(at, 0.); float u = dot(d, vec2(.5, .866)), v = abs(dot(d, vec2(-.866, .5))); g = max(g, ss(w + .03, w * .6, v) * step(0., u) * step(u, len)); }
    float hex = ss(.05, .0, abs(p.x - .2)) * .6; g = max(g, hex * step(p.y, .12)); float glow = exp(-r * r * 4.) * .3; done(mix(uC[1], uC[0], g) * (g + glow), clamp(g + glow * .8, 0., 1.)); return;
  }
  if (uMat == 10) {
    float n = texture(uN, vec3(cos(atan(q.y, q.x)) * .35 + id * 4., sin(atan(q.y, q.x)) * .35, vC.z * .4 + id)).r, R = .74 + (n - .5) * .7; q.y *= mix(1., 1.25, ss(0., -1., q.x)); r = length(q) / R; if (r > 1.) discard;
    float z = sqrt(1. - r * r); vec3 nn = turned(normalize(vec3(q / R + (texture(uN, vec3(q * .5 + id, vC.z * .2)).rb - .5) * .6, z))); float l = clamp(dot(nn, normalize(SUN)) * .6 + .45, 0., 1.), sp = pow(max(dot(nn, normalize(SUN + vec3(0., 0., 1.))), 0.), 38.);
    done(mix(uC[3] * .8, uC[2] * 1.05, l) + uC[1] * pow(1. - z, 2.5) * .5 + uC[0] * sp * 1.3, ss(1., .93, r)); return;
  }
  if (uMat == 11) {
    float g = 0., t = vC.z * 2.2 + id * 9.; for (int i = 0; i < 2; i++) { float f = float(i), y = (texture(uN, vec3(q.x * .42 + id * 5. + f, t * .35, f * .4)).r - .5) * 1.5 + (texture(uN, vec3(q.x * 1.6 + id * 3., t * .5, f)).r - .5) * .5; g += (exp(-abs(q.y - y) * 30.) + .3 * exp(-abs(q.y - y) * 9.)) * (1. - f * .5); }
    g *= ss(1., .55, abs(q.x)) * ss(1., .7, abs(q.y)); done(mix(uC[2], uC[0], clamp(g, 0., 1.)) * g * 1.5, clamp(g, 0., 1.)); return;
  }
  if (r > 1.) discard; done(mix(uC[2], uC[0], id) * (.7 + .5 * ss(1., 0., r)), ss(1., .5, r) * .9);
}`],

    // Things with flat faces. 0 rock, 1 ice, 2 metal, 3 a lump of glowing rock.
    cut: [BITS, `${HEAD}${LIB}${IN}${CUT}
void main() {
  float id = vB.y; mat3 T = tumble(vC.z * (1.6 + id * 2.4) + id * 40., vC.z * (1.1 + h1(id) * 2.) + id * 90.); vec3 lo = vec3(vQ, 0.) * 1.02;
  vec3 ro = transpose(T) * vec3(lo.xy, 3.), rd = transpose(T) * vec3(0., 0., -1.); float t0 = -9., t1 = 9., e0 = 9.; vec3 n0 = vec3(0., 0., 1.), n1 = n0; bool ice = uMat == 1 || uMat == 2;
  for (int i = 0; i < 14; i++) {
    vec3 n; float h; float f = float(i);
    if (ice) { if (i < 6) { float a = f * TAU / 6. + id; n = vec3(cos(a), sin(a) , 0.); h = (.3 + .1 * h1(f + id * 9.)) * (uMat == 2 ? .8 : 1.); } else { float a = f * TAU / 3. + id * 5., s = i < 10 ? 1. : -1.; n = normalize(vec3(cos(a) * .85, sin(a) * .85, s * (.55 + .3 * h1(f + id)))); h = .47 + .1 * h1(f * 3. + id); } }
    else { float z = 1. - (f + .5) / 7., a = f * 2.39996 + id * 9.; n = normalize(vec3(cos(a) * sqrt(max(0., 1. - z * z)), sin(a) * sqrt(max(0., 1. - z * z)), z) + (vec3(h1(f + id * 7.), h1(f * 2. + id * 3.), h1(f * 5. + id)) - .5) * .5); h = .58 + .28 * h1(f * 1.7 + id * 11.); }
    float d = dot(rd, n), g = h - dot(ro, n); if (abs(d) < 1e-4) { if (g < 0.) discard; continue; }
    float t = g / d; if (d < 0.) { if (t > t0) { e0 = t - t0; t0 = t; n0 = n; } else e0 = min(e0, t0 - t); } else if (t < t1) { t1 = t; n1 = n; }
  }
  if (t0 > t1) discard;
  vec3 p = ro + rd * t0, N = T * n0; N.y = -N.y; N = turned(vec3(N.x, -N.y, N.z)); vec3 B = T * n1; float l = max(dot(N, normalize(SUN)), 0.), thick = t1 - t0, a = ss(0., .06, thick) * vB.z * uAlpha, edge = ss(.05, 0., e0); vec3 c;
  if (uMat == 1) { float fr = pow(1. - abs(N.z), 2.), in_ = texture(uN, p * .7 + id).a; c = mix(uC[3] * .8, uC[1], clamp(.25 + l * .6 + abs(B.x) * .3 + in_ * .2, 0., 1.)) + uC[0] * (edge * .7 + fr * .45 + pow(l, 9.) * .9) + uC[1] * ss(.45, .3, in_) * .25; a *= .62 + .38 * clamp(edge + fr + l, 0., 1.); }
  else if (uMat == 2) { float s = N.x * .6 + N.y, m = ss(-.8, .8, sin(s * 5.) + l); c = mix(uC[3] * .7, uC[1], m * .8 + l * .3) + uC[0] * (edge * .5 + pow(l, 14.) * 1.5); }
  else { float n = texture(uN, p * .55 + id * 3.).r, m = texture(uN, p * 1.6 + id).a, g = .3 + .75 * l + .12 * N.z; c = mix(uC[3], uC[2], clamp(n * .9 + m * .5 - .1, 0., 1.)) * g * (1. + edge * .35); c = mix(c, uC[1] * g, ss(.62, .8, m) * .4);
    if (uMat == 3) { float cr = ss(.52, .34, texture(uN, p * .8 + id * 2.).g); c = c * .5 + ramp(.4 + cr * .45) * cr * 1.5 * (1. - vB.x * .6); } }
  o = vec4(c * a * uGain, a * uCover);
}`],

    // Spikes that stand on their base. 0 ice, 1 rock, 2 metal, 3 root, 4 poison. The quad: x -1 to 1, y 1 (base) to -1 (tip).
    spike: [BITS, `${HEAD}${LIB}${IN}${CUT}
void main() {
  float y = vQ.y * .5 + .5, id = vB.y, bend = uMat == 3 ? sin((1. - y) * 3. + id * 9.) * .22 * (1. - y) : 0., x = (vQ.x - bend) / max(uMat == 3 ? .5 * pow(y, .7) : y * .92 + .02, .002);
  float n = texture(uN, vec3(vQ.x * .22 + id * 5., y * .7 + id * 3., id)).r, m = texture(uN, vec3(vQ.x * .6 + id * 2., y * 1.7, id * 4.)).a; if (uMat == 1) x *= 1. + (m - .5) * .35; if (abs(x) > 1.) discard;
  float s = x * 1.5 + (id - .5) * .8, f = floor(s + .5), e = abs(fract(s + .5) - .5); vec3 N = uMat == 3 ? vec3(x, 0., sqrt(1. - x * x)) : normalize(vec3(clamp(f * .75 + (h1(id + f) - .5) * .3, -.95, .95), -.22, .62)); N = turned(N); float l = max(dot(N, normalize(SUN)), 0.), edge = ss(.44, .5, e);
  float aa = ss(1., 1. - max(fwidth(x) * 1.5, .02), abs(x)), a = aa * vB.z * uAlpha; vec3 c;
  if (uMat == 0 || uMat == 4) { float cr = ss(.44, .3, m), up = 1. - y; c = mix(uC[3] * .75, uC[1], clamp(.18 + l * .75 + up * .3 + n * .15, 0., 1.)) + uC[0] * (edge * .55 + pow(l, 7.) * .7 + ss(.12, 0., 1. - abs(x)) * .4) + uC[1] * cr * .35; a *= .78 + .22 * clamp(edge + l + up, 0., 1.); }
  else if (uMat == 2) { float s2 = sin(y * 5. + f * 2. + n * 3.); c = mix(uC[3] * .65, uC[1], clamp(l * .9 + s2 * .22 + .1, 0., 1.)) + uC[0] * (edge * .6 + pow(l, 12.) * 1.3); }
  else if (uMat == 3) { float bark = texture(uN, vec3(x * .5 + id, y * 3.2, id)).a; c = mix(uC[3] * .8, uC[2], clamp(bark * .9 + l * .5, 0., 1.)) * (.35 + .85 * l) + uC[1] * ss(.75, .9, bark) * .3; }
  else c = mix(uC[3], uC[2], clamp(n * .8 + m * .5 - .05, 0., 1.)) * (.3 + .95 * l) * (1. + edge * .3) + uC[1] * ss(.62, .85, m) * .15 * l;
  o = vec4(c * a * uGain, a * uCover);
}`],

    // Any shape from art.js as a solid thing: its edges are rounded and lit. uSym: r: the shape, g: lines on it, a: soft shape.
    // uMat 0: solid, 1: made of energy. uFlip: seen from the other side.
    shape: [BITS, `${HEAD}${LIB}${IN}
uniform sampler2D uSym; uniform float uHot;
float hill(vec2 u) { return textureLod(uSym, u, 1.5).r * .3 + textureLod(uSym, u, 3.).r * .35 + textureLod(uSym, u, 4.2).r * .35; }
void main() {
  vec2 u = vQ * .5 + .5; vec4 s = texture(uSym, u); float soft = textureLod(uSym, u, 5.).r, halo = max(0., soft - .1) * (1. - s.r) * ss(1., .8, max(abs(vQ.x), abs(vQ.y)));
  if (s.r < .01 && halo < .01) discard;
  float d = .014, hx = hill(u + vec2(d, 0.)) - hill(u - vec2(d, 0.)), hy = hill(u + vec2(0., d)) - hill(u - vec2(0., d)); vec3 n = normalize(vec3(-hx, -hy, .115)); n = turned(n);
  vec3 L = normalize(SUN); float l = max(dot(n, L), 0.), rim = pow(1. - n.z, 1.6), sp = pow(max(dot(n, normalize(L + vec3(0., 0., 1.))), 0.), 34.), g = texture(uN, vec3(u * .9 + vB.y * 3., vB.y + uT * (uMat == 1 ? .35 : 0.))).r;
  vec3 base = vB.w > -.5 ? tone() : mix(uC[2], uC[1], clamp(.62 - vQ.y * .35 + (g - .5) * .5, 0., 1.)), c;
  if (uMat == 1) { float f = texture(uN, vec3(u.x * .8, u.y * .8 + uT * .7, vB.y)).g; c = mix(uC[3] * .7, mix(uC[2], base, .55), .3 + l * .75) * (.6 + f * .45) + uC[1] * rim * .55 + uC[0] * (sp * .6 + ss(.66, .85, f) * .3); }
  else c = mix(base, uC[1], .25) * (.55 + .7 * l) + uC[1] * rim * .3 + uC[0] * sp * .8;
  c = mix(c, uMat == 1 ? uC[3] * .35 : mix(uC[3] * .45, base * .3, .4), s.g * .85);
  float a = s.r, h = halo * uHot * 1.6; a *= vB.z * uAlpha; h *= vB.z * uAlpha; o = vec4((c * a + mix(uC[2], uC[1], .5) * h) * uGain, a + h * .25);
}`],

    // Long things: vL.x: how far along (in widths), vL.y: across, -1 to 1, vL.z: 0 to 1 along all of it.
    // 0 energy, 1 lightning, 2 the trail of a blade, 3 vine or rope, 4 a crack in the ground, 5 liquid, 6 threads, 7 scaly body, 8 dark smoke, 9 a drill, 10 wrapped in silk
    line: [`${HEAD}
layout(location = 0) in vec4 aL; layout(location = 1) in float aZ; uniform vec2 uRes; out vec3 vL; out vec2 vP;
void main() { vL = vec3(aL.zw, aZ); vP = aL.xy; vec2 p = aL.xy / uRes * 2. - 1.; gl_Position = vec4(p.x, -p.y, 0., 1.); }`, `${HEAD}${LIB}
in vec3 vL; in vec2 vP; uniform int uMat; uniform float uCover;
void main() {
  float x = vL.x, e = vL.y, z = vL.z, w = abs(e), a, n; vec3 c;
  if (uMat == 0) { n = texture(uN, vec3(x * .1 - uT * 1.6, e * .3 + uSeed, uSeed)).r; float g = exp(-w * w * 26.), s = exp(-w * w * 7.) * (.55 + n * .7), h = exp(-w * w * 3.) * .22; c = mix(uC[0], uC[1], .3) * g * 1.25 + uC[1] * s * .9 + uC[2] * h * 1.4; a = clamp(g + s * .8 + h, 0., 1.) * ss(1., .8, w); c *= ss(1., .8, w); }
  else if (uMat == 1) { n = texture(uN, vec3(x * .05 + uSeed, uT * .5, uSeed)).r; float g = exp(-w * w * 210.), s = exp(-w * w * 40.), h = exp(-w * 4.6) * .3; c = uC[0] * g * 3. + uC[1] * s * (.6 + n) + uC[2] * h; a = clamp(g + s + h, 0., 1.) * ss(1., .75, w); c *= ss(1., .75, w); }
  else if (uMat == 2) { float s = texture(uN, vec3(z * .7 - uT * .8, e * 1.5 + uSeed, uSeed)).r, f = texture(uN, vec3(z * 1.4 - uT, e * 3.4, uSeed + .4)).a, lead = exp(-pow((e + .62) * 7., 2.)), body = ss(-.8, -.55, e) * ss(1., -.4, e); c = uC[0] * lead * 2.4 + mix(uC[2], uC[1], s) * body * (.35 + 1.1 * ss(.35, .75, s * .6 + f * .5)); a = clamp(lead + body * (.25 + .8 * ss(.3, .75, s * .6 + f * .5)), 0., 1.) * ss(1., .85, w); }
  else if (uMat == 3) { float y = sqrt(max(0., 1. - e * e)); vec3 N = normalize(vec3(-e * .75, -e * .55, y)); float l = max(dot(N, normalize(vec3(-.48, -.68, .55))), 0.), tw = sin(x * 2.2 + asin(clamp(e, -1., 1.)) * 1.8); n = texture(uN, vec3(x * .16, e * .5 + uSeed, uSeed)).a; c = mix(uC[3] * .85, uC[2], clamp(n * .8 + tw * .18 + l * .35, 0., 1.)) * (.35 + .95 * l) + uC[1] * pow(max(N.z * .8 + N.x * -.3, 0.), 14.) * .35; a = ss(1., .9, w); }
  else if (uMat == 4) { n = texture(uN, vec3(vP * .012, uSeed)).a - .5; float q = w + n * .5; float in_ = ss(.42, .3, q), rim = exp(-pow((q - .44) * 7., 2.)), h = exp(-w * w * 3.) * .5; c = mix(vec3(.01), ramp(.25 + .5 * ss(.4, 0., q)), .85 * ss(.45, .05, q)) * in_ + ramp(.55) * rim * .6 + uC[2] * h * .35; a = clamp(in_ + rim * .6 + h * .35, 0., 1.) * ss(1., .7, w); }
  else if (uMat == 5) { n = texture(uN, vec3(x * .14 - uT * 1.4, e * .4 + uSeed, uSeed)).g; vec3 N = normalize(vec3(e * .4 + (n - .5), e, sqrt(max(.05, 1. - e * e)))); float l = max(dot(N, normalize(vec3(-.48, -.68, .55))), 0.); c = mix(uC[3], uC[2], .35 + l * .7) + uC[0] * (pow(l, 12.) * 1.2 + ss(.68, .85, n) * .6) + uC[1] * pow(w, 3.) * .5; a = ss(1., .88, w + (n - .5) * .25) * .92; }
  else if (uMat == 6) { float g = 0.; for (int i = 0; i < 4; i++) { float f = float(i), y = sin(x * (.32 + f * .07) + f * 2.1 + uSeed + uT * 2.) * (.25 + f * .16); g += exp(-abs(e - y) * 26.); } g += exp(-w * w * 8.) * .18; g *= ss(1., .8, w); c = mix(uC[1], uC[0], clamp(g, 0., 1.)) * g; a = clamp(g, 0., 1.) * .9; }
  else if (uMat == 7) { float y = sqrt(max(0., 1. - e * e)), ang = asin(clamp(e, -1., 1.)); vec2 g = vec2(x * 1.1, ang * 2.2); g.x += mod(floor(g.y), 2.) * .5; vec2 f = fract(g) - .5; float sc = length(f * vec2(1., .9) + vec2(.18, 0.)), rim = ss(.34, .5, sc); n = texture(uN, vec3(x * .08 - uT * .9, e * .3, uSeed)).g; vec3 N = normalize(vec3(-.2, e, y)); float l = max(dot(N, normalize(vec3(-.3, -.8, .5))), 0.); c = mix(uC[3], uC[2], .3 + l * .6) * (1. - rim * .45) + uC[1] * (pow(1. - y, 2.) * 1.1 + ss(.5, .75, n) * .8) + uC[0] * pow(l, 9.) * .6; a = ss(1., .92, w); }
  else if (uMat == 9) { float y = sqrt(max(0., 1. - e * e)), g = fract(z * 3.4 + asin(clamp(e, -1., 1.)) * .3183 - uT * 4.), cut = min(g, 1. - g); vec3 N = normalize(vec3(g < .5 ? .75 : -.35, e * 1.1, y)); float l = max(dot(N, normalize(vec3(-.3, -.75, .6))), 0.), m = sin(N.y * 7. + N.x * 3.) * .5 + .5; c = mix(uC[3] * .7, uC[2], clamp(l * 1.1 + .1, 0., 1.)) + uC[1] * ss(.5, 1., m) * .35 * (.4 + l) + uC[0] * pow(l, 9.) * .9; c *= mix(.3, 1., ss(0., .16, cut)); a = ss(1., .96, w) * ss(0., .04, z); }
  else if (uMat == 10) { float y = sqrt(max(0., 1. - e * e)), A = asin(clamp(e, -1., 1.)), v1 = z * 15. + A * 1.1 + sin(A * 2. + uSeed) * .3, v2 = z * 12. - A * 1.6 + .3, h1_ = sin(fract(v1) * 3.1416), h2_ = sin(fract(v2) * 3.1416), h = max(h1_ * .95, h2_ * h2_); n = texture(uN, vec3(A * .12 + uSeed, (h1_ * .95 > h2_ * h2_ ? v1 : v2 + 9.) * .8, uSeed)).a; float l = max(dot(normalize(vec3(e, (.5 - z) * 1.3, y)), normalize(vec3(-.45, -.6, .65))), 0.); c = mix(uC[3], uC[1], clamp(.1 + l * .95, 0., 1.)) * (.62 + .42 * h) * (.85 + .4 * n); a = ss(1., .95, w); }
  else { n = texture(uN, vec3(x * .1 - uT * .5, e * .45 + uSeed, uSeed + uT * .1)).g; float f = (1. - w) * 1.3 + (n - .55) * 1.7, r = exp(-pow(f * 3.4 - .9, 2.)); a = ss(0., .35, f) * .95; c = mix(uC[3] * .35, uC[2] * .7, n * .6) + uC[1] * r * .8; }
  a *= uAlpha; o = vec4(c * uAlpha * uGain * (uMat < 2 ? 1. : a / max(uAlpha, .001)), a * uCover);
}`],

    // A ray from uAB.xy to uAB.zw. uSpan: where it starts and ends now, in pixels. uW: half its width. uMat 0 light, 1 water, 2 dark.
    // uStyle 1 two strands around it, 2 rings, 3 crackling, 4 swells, 5 bubbles, 6 all colors
    beam: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform vec4 uAB; uniform vec2 uSpan; uniform float uW, uBow, uCover; uniform int uStyle, uMat; uniform vec3 uHue[4];
void main() {
  vec2 d = uAB.zw - uAB.xy; float len = length(d); d /= len; vec2 v = vP - uAB.xy; float px = dot(v, d), py = dot(v, vec2(-d.y, d.x)); py -= sin(clamp(px / len, 0., 1.) * 3.1416) * uBow;
  float x = px / uW, y = py / uW, x0 = uSpan.x / uW, x1 = uSpan.y / uW, out_ = max(x0 - x, x - x1), cap = max(out_, 0.); if (cap > 5. || abs(y) > 6.) discard;
  float n = texture(uN, vec3(x * .07 - uT * 2.3, y * .16 + uSeed, uSeed + uT * .2)).r, m = texture(uN, vec3(x * .05 - uT * 3.1, y * .55, uSeed + .4)).r, fat = 1. + (n - .5) * .5 + .05 * sin(uT * 21.);
  if (uStyle == 4) { float X = fract((x - uT * 26.) / 9.) * 9. - 4.5; fat *= 1. + .75 * exp(-X * X * .5); } fat *= mix(.62, 1., ss(x0, x0 + 3., x));
  float r = sqrt(y * y + cap * cap * 1.1) / fat, a; vec3 c;
  if (uMat == 1) {
    float w = (n - .5) * .9 + (m - .5) * .5, f = 1. - r + w * .3, z = sqrt(clamp(1. - r * r, 0., 1.)); vec3 N = normalize(vec3((m - .5) * 1.6, y / fat + (n - .5) * 1.5, z + .15)); N.xy = vec2(N.x * d.x - N.y * d.y, N.x * d.y + N.y * d.x);
    float l = max(dot(N, normalize(vec3(-.48, -.68, .55))), 0.), foam = ss(.5, .72, m + ss(.55, 1., r) * .22 + ss(1.5, 0., x1 - x) * .3); a = ss(0., .12, f);
    c = mix(uC[3] * .9, uC[2], clamp(.3 + l * .8, 0., 1.)) + uC[1] * pow(l, 5.) * .7 + uC[0] * (foam * .75 + pow(l, 26.) * 1.6); a *= .9 + foam * .1; float mist = exp(-r * 1.6) * .3 * (1. - a); c = c * a + uC[1] * mist; a += mist;
    if (uStyle == 1) for (int i = 0; i < 2; i++) { float p = x * .62 - uT * 15. + float(i) * 3.1416, q = abs(y - sin(p) * 1.45), dp = cos(p), s = ss(.34, .2, q) * step(out_, 0.) * (dp > 0. ? 1. : 1. - clamp(a, 0., 1.)); c = mix(c, mix(uC[2], uC[0], .45 + dp * .3 + (n - .5)), s); a = max(a, s); }
    if (uStyle == 2 || uStyle == 5) { float X = (fract((x - uT * 17.) / 7.) - .5) * 7., q = abs(length(vec2(X / .42, y / 1.85)) - 1.), s = exp(-q * q * 40.) * step(out_, 0.); c = mix(c, uC[0], s * .8); a = max(a, s * .8); }
  } else {
    float core = exp(-pow(r / (uStyle == 6 ? .2 : .32), 2.) * 1.3), sheath = exp(-pow(r / .95, 4.)), halo = exp(-r * 1.15) * .34, lines = ss(.5, .74, m) * exp(-r * r * .55);
    if (uMat == 2) { float hole = exp(-pow(r / .62, 4.)); c = mix(uC[2] * sheath + uC[1] * (exp(-pow((r - .85) * 3.2, 2.)) * 1.2 + lines * .9) + uC[1] * halo * .8, vec3(.012, .004, .02) + uC[2] * ss(.55, .8, n) * .5, hole); a = clamp(sheath + halo + lines * .5, 0., 1.); }
    else { vec3 K = mix(uC[1], uC[2], .65), K2 = mix(uC[2], uC[3], .25); if (uStyle == 6) { float h = fract(y * .22 + x * .02 - uT * .5 + n * .25) * 4.; int i = int(h); K = mix(uHue[i], uHue[(i + 1) % 4], ss(0., 1., fract(h))); K2 = K; } c = mix(uC[0], K, uStyle == 6 ? .25 : 0.) * core * (uStyle == 6 ? .7 : 1.5) + K * sheath * (.6 + n * .6) + K2 * halo + K * lines * .8; a = clamp(core + sheath * .85 + halo + lines * .5, 0., 1.); }
    if (uStyle == 1) for (int i = 0; i < 2; i++) { float p = x * .62 - uT * 14. + float(i) * 3.1416, q = y - sin(p) * 1.5, dp = cos(p), s = (exp(-q * q * 46.) * 1.5 + exp(-q * q * 9.) * .35) * exp(-cap * 4.) * (dp > 0. ? 1. : 1. - core); c += mix(uC[1], uC[0], .5 + dp * .5) * s * (.75 + .35 * dp); a = clamp(a + s, 0., 1.); }
    if (uStyle == 2 || uStyle == 5) { float X = (fract((x - uT * 15.) / 6.) - .5) * 6., q = length(vec2(X / .5, y / 2.1)) - 1., s = (exp(-q * q * 60.) + exp(-q * q * 9.) * .25) * exp(-cap * 4.); c += mix(uC[1], uC[0], .5) * s * 1.2; a = clamp(a + s, 0., 1.); }
    if (uStyle == 3) for (int i = 0; i < 3; i++) { float f = float(i), y0 = (texture(uN, vec3(x * .035 + f * .3, uT * .9 + f, f * .37)).r - .5) * 6. + (texture(uN, vec3(x * .13, uT * 1.3 + f * 2., f * .2)).r - .5) * 2.2, q = abs(y - y0), s = (exp(-q * 13.) * 1.7 + exp(-q * 3.6) * .3) * exp(-cap * 4.); c += mix(uC[1], uC[0], .6) * s; a = clamp(a + s, 0., 1.); }
  }
  c *= uAlpha * uGain; a *= uAlpha; o = vec4(c, a * uCover);
}`],

    // A ball. uAt: x, y, radius. uMat 0 light, 1 darkness, 2 thick and glossy, 3 water, 4 lightning, 5 wind, 6 molten rock
    orb: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform vec4 uAt; uniform int uMat; uniform float uCover, uSpin;
void main() {
  vec2 q = (vP - uAt.xy) / uAt.z; float r = length(q), an = atan(q.y, q.x), a = 0.; vec3 c = vec3(0.); if (r > 2.9) discard;
  float sway = (texture(uN, vec3(cos(an) * .4 + uSeed, sin(an) * .4, uT * .45)).r - .5);
  if (uMat == 2 || uMat == 3) { float R = 1. + sway * .34; q /= R; r /= R; }
  if (r < 1.) {
    float z = sqrt(1. - r * r), t = uT * uSpin; vec3 n = vec3(q, z), p = n; p.xz = rot(t) * p.xz; p.xy = rot(t * .35) * p.xy; vec4 A = texture(uN, p * .42 + uSeed), B = texture(uN, p * .85 + A.rgb * .35 + vec3(0., uT * .2, 0.)); float s = A.g * .5 + B.r * .5, fr = pow(1. - z, 2.2), l = max(dot(n, normalize(vec3(-.48, -.68, .55))), 0.), sp = pow(max(dot(n, normalize(vec3(-.48, -.68, 1.55))), 0.), 40.);
    if (uMat == 0) c = ramp(clamp(.34 + s * .55 + z * z * .34, 0., 1.)) * (.85 + s * .5) + uC[1] * fr * .9 + uC[0] * pow(z, 9.) * .4;
    else if (uMat == 1) c = mix(vec3(.012, .004, .025), uC[2] * 1.05, ss(.42, .74, s)) + uC[1] * ss(.6, .8, s) * .75 + uC[1] * fr * .85 + uC[0] * sp * .5;
    else if (uMat == 2) { vec3 N = normalize(n + (A.rgb - .5) * .9); l = max(dot(N, normalize(vec3(-.48, -.68, .55))), 0.); sp = pow(max(dot(N, normalize(vec3(-.48, -.68, 1.55))), 0.), 34.); c = mix(uC[3] * .8, uC[2] * 1.1, .25 + l * .8) + uC[1] * (fr * .55 + ss(.6, .78, s) * .4) + uC[0] * sp * 1.4; }
    else if (uMat == 3) { vec3 N = normalize(n + (B.rgb - .5) * .8); l = max(dot(N, normalize(vec3(-.48, -.68, .55))), 0.); c = mix(uC[3], uC[2], .3 + .6 * l + .25 * (q.y * .5 + .5)) + uC[1] * (ss(.56, .75, s) * .5 + fr * .55) + uC[0] * (pow(l, 24.) * 1.7 + ss(.68, .82, B.g) * .5); }
    else if (uMat == 4) { float v = exp(-abs(s - .5) * 34.) + exp(-abs(B.g - .52) * 26.) * .6; c = mix(uC[3] * .55, uC[2] * .75, z) + uC[0] * v * 1.8 + uC[1] * (fr + exp(-abs(s - .5) * 9.) * .45) + uC[0] * pow(z, 8.) * .3; }
    else if (uMat == 5) { float w = texture(uN, vec3(p.y * 1.5, atan(p.x, p.z) * .32 + uT * 1.2, uSeed)).r; c = mix(uC[2], uC[0], ss(.35, .75, w)) * (.6 + .5 * l) + uC[0] * fr * .5; a = .35 + .5 * ss(.35, .7, w) + fr * .4; }
    else { float cr = ss(.5, .36, A.g); c = mix(uC[3] * .6, uC[3] * 1.6, B.a) * (.3 + l) + ramp(.4 + cr * .55) * cr * 1.8 + uC[2] * fr * .6; }
    if (uMat != 5) a = 1.; a *= ss(1., .965, r); if (uMat == 3) a *= .93; c *= a;
  }
  float g = r > 1. ? r - 1. : 0., out_ = uMat == 2 ? .12 : uMat == 3 ? .16 : uMat == 5 ? .22 : 1., lick = texture(uN, vec3(cos(an) * .7 + uSeed, sin(an) * .7, uT * .8 - r * .5)).g, hal = exp(-g * mix(5.5, 2.4, lick)) * (.35 + lick * .75) * out_ * ss(2.9, 1.8, r);
  if (uMat == 1) { float smoke = ss(.42, .75, lick + .25 - g * .55); hal = hal * .5; c += (1. - a) * (uC[3] * .7 + uC[1] * .22) * smoke; a += (1. - a) * smoke * .8; }
  c += (1. - a) * mix(uC[2], uC[1], exp(-g * 4.)) * hal; a += (1. - a) * hal * .55; c *= uAlpha * uGain; a *= uAlpha; o = vec4(c, a * uCover);
}`],

    // A body of liquid between two points: a jet, a fountain, a splash. uHT: its tail and head, 0 to 1. uMat 0 clear, 1 thick, 2 glowing.
    liquid: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform vec4 uAB, uWob; uniform vec2 uR, uHT; uniform int uMat; uniform float uCover, uRag, uFast;
float body(vec2 P, out float foam) {
  vec2 d = uAB.zw - uAB.xy; float len = max(length(d), 1.); d /= len; vec2 v = P - uAB.xy; float x = dot(v, d), y = dot(v, vec2(-d.y, d.x)), s = clamp(x / len, 0., 1.), S = max(uR.x, uR.y); y -= sin(s * uWob.x + uT * uWob.y) * uWob.z * min(s * 3., 1.); y += sin(s * 3.1416) * uWob.w;
  float R = mix(uR.x, uR.y, s), a = max(uHT.x * len - x, x - uHT.y * len), tall = step(abs(uRag - 1.3), .02); vec2 k = vec2(x * mix(1., .26, tall), y) / S; vec4 n = texture(uN, vec3(k.x * .3 - uT * uFast, k.y * .34 + uSeed, uSeed + uT * .12)), m = texture(uN, vec3(k.x * .72 - uT * uFast * 1.5, k.y * .9, uSeed + .5));
  float f = 1. - length(vec2(max(a, 0.) * .8, y)) / max(R, 1.) + ((n.g * .6 + m.r * .4) - .5) * mix(uRag, .8, tall); foam = ss(.56, .84, m.g * .55 + n.r * .35 + ss(.4, 0., f) * .24 + ss(.35, 0., (uHT.y * len - x) / S) * .2); return f;
}
void main() {
  float foam, b; float f = body(vP, foam); if (f < 0.) discard; float e = max(uR.x, uR.y) * .12; float fx = body(vP + vec2(e, 0.), b), fy = body(vP + vec2(0., e), b);
  float h = sqrt(clamp(f * 1.4, 0., 1.)), hx = sqrt(clamp(fx * 1.4, 0., 1.)), hy = sqrt(clamp(fy * 1.4, 0., 1.)); vec3 N = normalize(vec3(h - hx, h - hy, .2)); float l = max(dot(N, normalize(vec3(-.48, -.68, .55))), 0.), sp = pow(max(dot(N, normalize(vec3(-.48, -.68, 1.55))), 0.), 30.), fr = pow(1. - N.z, 2.), a = ss(0., .1, f); vec3 c;
  if (uMat == 0) { c = mix(uC[3], uC[2], clamp(.25 + l * .75 + f * .2, 0., 1.)) + uC[1] * (fr * .5 + pow(l, 4.) * .35) + uC[0] * (sp * 1.1 + foam * .6); a *= .88 + foam * .12; }
  else if (uMat == 1) c = mix(uC[3] * .85, uC[2] * 1.05, clamp(.2 + l * .85, 0., 1.)) + uC[1] * (fr * .3 + foam * .35) + uC[0] * sp * 1.1;
  else { float hot = clamp(foam * .5 + f * .75, 0., 1.); c = mix(uC[3] * .5 * (.4 + l), ramp(.35 + hot * .6) * 1.25, ss(.12, .5, hot + (l - .5) * .3)); }
  a *= uAlpha; o = vec4(c * a * uGain, a * uCover);
}`],

    // A wave that rolls over the scene. uAt: its foot x, its base y, its height, which way it goes.
    wave: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform vec4 uAt; uniform int uMat; uniform float uCover;
void main() {
  float x = (uAt.x - vP.x) * uAt.w / uAt.z, y = (uAt.y - vP.y) / uAt.z; float rip = texture(uN, vec3(x * .35 + uSeed, uT * .35, uSeed)).r - .5, s = texture(uN, vec3(x * .9 + y * .35, y * .55 - uT * .75, uSeed)).r, fi = texture(uN, vec3(x * 2.4 + y, y * 1.2 - uT * 1.4, uSeed + .3)).a;
  float yy = clamp(y / .96, 0., 1.), front = .46 * pow(sin(yy * 3.1416), .8) * (1. - .25 * yy) - .02 + (s - .5) * .05, crest = .26, top = mix(1., .36, ss(crest, 2.6, x)) * mix(.8, 1., ss(-.05, crest, x)) + rip * .16;
  float inF = x - front, inT = top - y, d = min(inF * 1.3, inT); if (y < -.6) discard; float a = ss(0., .025, d); if (y < .02) a = max(a, ss(-.12, .1, x + rip * .3));
  float edge = min(inF * .75, inT) + (fi - .5) * .16 + (s - .5) * .1, foam = ss(.13, .0, edge) * ss(.0, .25, y + .12) + ss(.66, .8, fi * .5 + s * .5) * .45 * ss(0., .4, y) + ss(.3, .0, abs(x) + max(y, 0.) * 2.2 + (fi - .5) * .4) ;
  float face = ss(.5, .0, inF) * ss(0., .3, y), thin = ss(.62, 1., y) * ss(.7, 0., inF); vec3 c = mix(uC[3] * .8, uC[2], clamp(.2 + y * .55 + s * .35, 0., 1.)); c = mix(c, uC[1], thin * .55); c *= 1. - face * .35 * (1. - y); c += uC[1] * ss(.56, .78, s) * .28 * (.4 + y);
  float gl = ss(.6, .78, texture(uN, vec3(x * .8, y * 2.6 - uT * .5, uSeed + .7)).r); c += uC[0] * gl * .3; if (uMat == 0) c = mix(c, uC[0] * (.8 + fi * .35), clamp(foam, 0., 1.)); else c = mix(c, mix(uC[1], uC[0], .3) * (.65 + fi * .5), clamp(foam * .75, 0., 1.));
  a = max(a, ss(.35, .8, foam) * ss(-.09, -.02, d)); a *= uAlpha * ss(-.6, -.3, y); o = vec4(c * a * uGain, a * uCover);
}`],

    // A whirl that stands on the ground. uAt: x, foot y, half its width at the top, height. uHalf: 1 the near side, -1 the far one. uMat 0 light, 1 wind and dust, 2 water
    whirl: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform vec4 uAt; uniform float uHalf, uCover; uniform int uMat;
void main() {
  float h = (uAt.y - vP.y) / uAt.w; if (h < -.08 || h > 1.12) discard; float R = uAt.z * (.26 + .74 * pow(clamp(h, 0., 1.), .8)), cx = uAt.x + (sin(uT * 5. + h * 4.) * .07 + sin(uT * 3.1 + h * 7.) * .04) * uAt.z, x = (vP.x - cx) / R; float ragged = texture(uN, vec3(h * .8 - uT * .4, x * .1, uSeed)).r - .5; x /= 1. + ragged * .3; if (abs(x) > 1.) discard;
  float an = asin(x) * uHalf, z = cos(an); float u = an / TAU - uT * 1.15 * (1.35 - h * .5), v = h * 1.4 + an * .05; float n = texture(uN, vec3(u * 1., v * 1.1 - uT * .1, uSeed)).r, m = texture(uN, vec3(u * 2., v * 3.4 - uT * .25, uSeed + .4)).r, st = ss(.42, .72, n * .55 + m * .5), ends = ss(-.06, .08, h + (n - .5) * .16) * ss(1.1, .86, h + (n - .5) * .25), rim = pow(abs(x), 4.);
  float a; vec3 c;
  if (uMat == 0) { c = ramp(.3 + st * .55 + rim * .1) * (st * 1.2 + .14 + rim * .3); a = st * .75 + .1 + rim * .2; }
  else if (uMat == 2) { float f = ss(.6, .78, m + rim * .15); c = mix(uC[3], uC[2], .25 + n * .8 + z * .15) + uC[0] * f * .8 + uC[1] * st * .35; a = .55 + st * .3 + f * .2; }
  else { float l = clamp(.55 - x * .35 + (n - .5), 0., 1.); c = mix(uC[3] * .8, uC[0], l * .7 + st * .3); a = .18 + st * .6 + rim * .12; }
  a *= ends * uAlpha * (uHalf < 0. ? .8 : 1.) * ss(1., .92, abs(x)); o = vec4(c * a * uGain, a * uCover);
}`],

    // A barrier. uKind 0 a dome, 1 a dome of six-sided cells, 2 a pane, 3 a mirror. uOpen: how far it is up. uHit: a ripple, 0 to 1.
    shield: [QUAD, `${HEAD}${LIB}
in vec2 vQ; uniform int uKind; uniform float uOpen, uLean, uCover;
float cells(vec2 p, out float id) { vec2 s = vec2(1., 1.732), a = mod(p, s) - s * .5, b = mod(p - s * .5, s) - s * .5, g = dot(a, a) < dot(b, b) ? a : b; id = fract(sin(dot(p - g, vec2(12.99, 78.2))) * 43758.5); g = abs(g); return .5 - max(dot(g, s * .5), g.x); }
void main() {
  vec2 q = vQ * 1.12; float id, a; vec3 c; float sweep;
  if (uKind < 2) {
    float r = length(q); if (r > 1.) discard; float z = sqrt(1. - r * r), fr = pow(1. - z, 2.4); vec2 g = q / (.35 + z * .65) * 3.2; float e = cells(g, id), n = texture(uN, vec3(q * .35 + uSeed, uT * .22)).r; sweep = exp(-pow((q.y * .8 + q.x * .5 - mix(-1.6, 1.8, uT * .85)) * 3.5, 2.)); float up = ss(0., .12, uOpen * 2.3 - (q.y * -1. + 1.) - (id - .5) * .3 * float(uKind));
    float line = uKind == 1 ? ss(.055, .0, e) : 0., sp = exp(-dot(q + vec2(.45, .5), q + vec2(.45, .5)) * 22.); c = uC[1] * (fr * 1.25 + .06 + n * .1) + uC[0] * (sp * .7 + sweep * .22 + line * (.35 + .8 * sweep + fr * .7)) + uC[2] * (uKind == 1 ? .16 * id : .08); a = clamp(fr + .13 + sp * .5 + line * .6 + sweep * .2, 0., 1.) * up * ss(1., .97, r);
    float ed = exp(-pow((uOpen * 2.3 - (1. - q.y)) * 9., 2.)) * step(uOpen, .99); c = c * up + uC[0] * ed * .8; a = max(a, ed * .6);
  } else {
    q.y -= q.x * uLean; vec2 p = q / vec2(.62, .92); float b = max(abs(p.x), abs(p.y)); if (b > 1.) discard; float n = texture(uN, vec3(p * .4 + uSeed, uT * .15)).r, e = cells(p * vec2(2.6, 3.9), id); sweep = exp(-pow((p.y * .7 + p.x * .6 - mix(-1.8, 1.9, uT * .95)) * 3., 2.)); float rim = exp(-(1. - b) * 16.), up = ss(0., .1, uOpen * 2.2 - (p.y + 1.));
    float line = uKind == 2 ? ss(.06, 0., e) : 0.; c = mix(uC[2], uC[1], n) * (uKind == 3 ? .5 : .28) + uC[0] * (rim * 1.1 + sweep * (uKind == 3 ? 1.3 : .75) + line * (.18 + sweep * .8)); a = clamp((uKind == 3 ? .5 : .26) + rim * .7 + sweep * .45 + line * .25, 0., 1.) * up; c *= up; c = c * .5 + c * .5 * a;
  }
  c *= uAlpha * uGain; a *= uAlpha; o = vec4(c * min(1., a * 1.6), a * uCover);
}`],

    // The moment of a blow: rays, a ring and a hot middle. uK: 0 to 1.
    impact: [QUAD, `${HEAD}${LIB}
in vec2 vQ; uniform float uK, uCover;
void main() {
  float r = length(vQ), a = atan(vQ.y, vQ.x); if (r > 1.) discard; float g = .3 + .7 * (1. - pow(1. - uK, 3.)), n = texture(uN, vec3(cos(a) * .9 + uSeed, sin(a) * .9, uSeed)).a, m = texture(uN, vec3(cos(a) * 2.2, sin(a) * 2.2, uSeed + .5)).r, out_ = g * (.42 + .6 * n), in_ = max(0., uK - .22) * 1.2 * (.5 + n);
  float ray = ss(.5, .72, n * .55 + m * .55) * ss(out_, out_ * .55, r) * ss(in_ - .08, in_ + .1, r) * (1. - uK), mid = exp(-r * r * mix(60., 110., uK)) * pow(1. - uK, 3.) * .8, ring = exp(-pow((r - g * .74) * mix(16., 28., uK), 2.)) * (1. - uK) * .75 * ss(0., .3, uK), soft = exp(-r * r * 7.) * (1. - uK) * .3 * ss(1., .7, r);
  vec3 c = uC[0] * (ray * 1.6 + mid * 1.1) + mix(uC[1], uC[2], .55) * (ring * 1.2 + soft + ray * .5) + uC[2] * ring * .5; float al = clamp(ray + mid + ring + soft, 0., 1.); o = vec4(c * uAlpha * uGain, al * uAlpha * uCover);
}`],

    // A picture for a scene: uC: sky at the top, in the middle, at the horizon, and far mountains. uG: the ground near and far.
    // uKind 0 only sky, 1 earth, 2 grass, 3 water, 4 stone, 5 ice, 6 lava. uStars, uRays, uClouds: how much. uGo: the picture races past.
    land: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform vec3 uG[2]; uniform int uKind; uniform float uHorizon, uStars, uRays, uClouds, uHills; uniform vec2 uGo; uniform vec3 uRayC; uniform vec3 uFocus;
float h2(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.55); }
void main() {
  vec2 p = vP / uRes; float as = uRes.x / uRes.y; vec2 q = vec2((p.x - .5) * as, p.y); float H = uKind == 0 ? 1.05 : uHorizon, y = q.y / max(H, .1); vec3 c = y < .55 ? mix(uC[0], uC[1], ss(0., .55, y)) : mix(uC[1], uC[2], ss(.55, 1., y));
  if (uStars > 0. && q.y < H) { vec2 g = q * 34.; vec2 i = floor(g), f = fract(g) - .5; float s = h2(i), tw = .75 + .25 * sin(uT * 1.3 + s * 40.); float d = length(f - (vec2(h2(i + 3.), h2(i + 7.)) - .5) * .6); c += vec3(.9, .95, 1.) * step(1. - uStars * .16, s) * exp(-d * d * mix(140., 34., h2(i + 9.))) * tw * ss(1.1, .4, y); float neb = texture(uN, vec3(q * .55 + uSeed, .3)).r; c += uC[1] * ss(.5, .85, neb) * .5; }
  if (uClouds > 0.) { vec2 g = vec2(q.x * .32 - uGo.x * uT * .5, q.y * .85 - uGo.y * uT * .5); vec4 n = texture(uN, vec3(g + uSeed, uT * .012)), m = texture(uN, vec3(g * 2.3, uT * .02 + .5)); float cl = ss(.48, .78, n.g * .55 + m.g * .45 + uClouds * .1 - .03), l = clamp(.5 + (n.g - texture(uN, vec3(g + uSeed + vec2(.03, .06), uT * .012)).g) * 3., 0., 1.); c = mix(c, mix(uC[1] * .7, mix(uC[2], vec3(1.), .35), l), cl * uClouds * .75 * ss(H + .02, H - .3, q.y)); }
  if (uRays > 0.) { vec2 v = q - vec2((uFocus.x - .5) * as, uFocus.y); float a = atan(v.y, v.x), r = length(v); vec2 e = vec2(cos(a), sin(a)); float n = texture(uN, vec3(e * .6 + uSeed, uT * .03)).r + texture(uN, vec3(e * 1.7, uSeed - uT * .025)).b; c += uRayC * pow(clamp(n - .55, 0., 1.), 1.6) * uRays * 1.3 * exp(-r * .9) + uRayC * exp(-r * 3.4) * uRays * .28; }
  if (uKind > 0) {
    float hill = uHills * (.03 + texture(uN, vec3(q.x * .28 + uSeed - uGo.x * uT * .05, .4, uSeed)).r * .17 + texture(uN, vec3(q.x * 1.2, .7, uSeed)).b * .03 - .07), up = H - q.y; c = mix(c, mix(uC[3], uC[2], .28), ss(.003, -.003, up - hill) * step(.001, uHills));
    if (q.y > H) {
      float z = .1 / (q.y - H + .014); vec2 g = vec2(q.x * z * 2.4, z * 1.6) - vec2(uGo.x * uT * 2.6, uGo.y * uT * 2.6); float far = exp(-z * .32), d = clamp((q.y - H) / (1. - H), 0., 1.); vec4 n = texture(uN, vec3(g * .2, .2 + uSeed)), m = texture(uN, vec3(g * .62, .7)); vec3 b = mix(uG[1], uG[0], ss(0., .8, d)); float t = (n.r - .5) * .9 + (m.g - .45) * .8;
      if (uKind == 3) { float w = texture(uN, vec3(g.x * .32 + uT * .1, g.y * .9 - uT * .12, uT * .14)).r, w2 = texture(uN, vec3(g.x * .9 - uT * .13, g.y * 2.2, uT * .2)).r, k = w * .6 + w2 * .4; b = mix(uG[0] * .8, mix(uG[1], uC[2], .4), clamp(.3 + (k - .45) * 2.6 * far, 0., 1.)); b += vec3(1.) * ss(.6, .72, k) * .4 * far; }
      else if (uKind == 2) { float bl = texture(uN, vec3(q.x * z * 8., z * 3. + uT * .02, .4)).a; b *= .72 + bl * .55 * far + t * .3 * far; b += uG[1] * ss(.62, .8, m.r) * .25 * far; }
      else if (uKind == 5) { float cr = ss(.05, .0, abs(n.g - .5) * .6) * far; b = b * (.85 + t * .2 * far) + vec3(1.) * (cr * .35 + ss(.62, .75, m.r) * .16 * far); b = mix(b, uC[2], .22 * (1. - d)); }
      else if (uKind == 6) { float cr = ss(.5, .3, n.g + (m.g - .5) * .35); b = b * (.4 + m.r * .5) + vec3(1.6, .5, .08) * cr * far + vec3(1.2, .8, .2) * cr * cr * .8 * far; }
      else { float cr = ss(.4, .3, n.g + (m.g - .5) * .3) * far; b *= .86 + t * .55 * far; b *= 1. - cr * (uKind == 4 ? .55 : .35); }
      c = mix(b, uC[2], exp(-d * 9.) * .7);
    }
  }
  vec2 v = (p - .5) * vec2(1.05, 1.15); c *= 1. - dot(v, v) * .62; c += (ign(gl_FragCoord.xy) - .5) / 200.; o = vec4(max(c, 0.) * uGain * uAlpha, uAlpha);
}`],

    // What hangs in the sky of the battlefield. uKind 0 storm clouds, 1 the sun, 2 the moon. uAt: x, y, size.
    sky: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform int uKind; uniform vec3 uAt;
void main() {
  vec2 p = vP / uRes; float as = uRes.x / uRes.y;
  if (uKind == 0) { vec2 g = vec2(p.x * as * .42 + uT * .02, p.y * .95); vec4 n = texture(uN, vec3(g + uSeed, uT * .04)), m = texture(uN, vec3(g * 2.2, uT * .05 + .3)); float b = n.g * .6 + m.g * .4, f = 1. - p.y / .46 + (b - .5) * 1.7, a = ss(0., .5, f) * uAlpha, l = clamp(.42 + (n.g - texture(uN, vec3(g + uSeed + vec2(.03, -.06), uT * .04)).g) * 3., 0., 1.); vec3 c = mix(vec3(.05, .055, .09), vec3(.34, .36, .46), l) + vec3(.2, .22, .32) * ss(.35, .0, f) * .5; o = vec4(c * a, a); return; }
  vec2 q = (vP - uAt.xy) / uAt.z; float r = length(q), a = atan(q.y, q.x);
  if (uKind == 1) { float n = texture(uN, vec3(cos(a) * .7, sin(a) * .7, uT * .06)).r + texture(uN, vec3(cos(a) * 1.8, sin(a) * 1.8, -uT * .05)).b, g = exp(-pow(r * 1.05, 6.)) * 1.8 + exp(-r * 1.1) * .8 + pow(clamp(n - .62, 0., 1.), 1.4) * exp(-r * .5) * 1.3; g *= ss(6., 3.5, r) * uAlpha; o = vec4(mix(uC[2], uC[0], clamp(g, 0., 1.)) * g, clamp(g, 0., 1.) * .85); return; }
  float disc = ss(1., .96, r), z = sqrt(max(0., 1. - r * r)), cr = texture(uN, vec3(q * .33 + 2., .3)).g * .6 + texture(uN, vec3(q * .8, .6)).r * .4, sea = ss(.55, .42, cr); vec3 c = mix(vec3(1.25, 1.2, 1.02), vec3(.86, .84, .92), sea * .7) * (.72 + .34 * z); float halo = exp(-max(r - 1., 0.) * 1.5) * .42 * (1. - disc) * ss(6., 3., r); c = c * disc * .88 + mix(uC[1], uC[2], .5) * halo; o = vec4(c, clamp(disc + halo * .7, 0., 1.)) * uAlpha;
}`],

    // A hole that swallows light, with its glowing disk. uAt: x, y, size.
    hole: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform vec3 uAt; uniform float uCover;
void main() {
  vec2 q = (vP - uAt.xy) / uAt.z; float r = length(q); if (r > 4.2) discard; vec2 t = rot(-.32) * q; t.y /= .3; float d = length(t), a = atan(t.y, t.x), sw = a / TAU - uT * .55 / max(d, .6) - log(max(d, .2)) * .55; float n = texture(uN, vec3(cos(sw * TAU) * .55 * 1., sin(sw * TAU) * .55, d * .35 + uSeed)).r, m = texture(uN, vec3(cos(sw * TAU * 2.) * .8, sin(sw * TAU * 2.) * .8, d * .8)).g; float disk = ss(1.15, 1.45, d) * ss(4., 1.7, d), dens = disk * (.25 + 1.1 * ss(.35, .75, n * .6 + m * .45)), hot = ss(3., 1.2, d); vec3 dc = mix(vec3(.36, .12, .85), vec3(1., .78, 1.), hot) * (1. + .5 * t.x / max(d, .1) * -1.) * dens * 1.5;
  float body = ss(1.02, .97, r), ring = exp(-pow((r - 1.05) * 13., 2.)) * 1.1, bent = exp(-pow((r - 1.28) * 5., 2.)) * .38 * (.5 + n), dusk = exp(-max(r - 1., 0.) * 1.3) * ss(4.2, 2.5, r); float near = step(0., t.y); // the near half of the disk passes in front
  vec3 c = vec3(.75, .5, 1.) * ring + vec3(.5, .22, .95) * bent; float al = clamp(body + ring + bent + dusk * .85, 0., 1.); c *= 1. - body * .9; float da = clamp(dens, 0., 1.) * mix(1. - body, 1., near); c = c * (1. - da * .6) + dc * mix(1. - body, 1., near); al = max(al, da); o = vec4(c * uAlpha * uGain, al * uAlpha);
}`],

    // A star of lines that rush out from the middle: the picture flies forward.
    rush: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform vec3 uFocus; uniform float uCover;
void main() {
  vec2 q = vP - uFocus.xy; float S = length(uRes) * .5, r = length(q) / S, a = atan(q.y, q.x) / TAU, g = 0.; for (int i = 0; i < 3; i++) { float N = 46. + float(i) * 31., s = a * N, id = floor(s), h = fract(sin(id * 91.7 + float(i) * 17. + uSeed) * 4375.8), v = fract(h * 7.3 + uT * (1.1 + h * .9)), x = pow(r, .55), l = ss(v - .32, v, x) * ss(v + .02, v, x); g += l * ss(.5, .12, abs(fract(s) - .5)) * step(.45, h) * ss(.05, .3, r); }
  float n = texture(uN, vec3(cos(a * TAU) * .8, sin(a * TAU) * .8, uSeed - uT * .4 + r * .5)).r, mist = ss(.5, .85, n) * ss(.1, .7, r) * .3; o = vec4((mix(uC[1], uC[0], .5) * g * 1.1 + uC[2] * mist) * uAlpha * uGain, clamp(g + mist, 0., 1.) * uAlpha * uCover);
}`],

    // Panes of light around the scene that crack. uAt: where the blow lands. uK: how far the cracks go.
    glass: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform vec3 uAt; uniform float uK;
void main() {
  vec2 p = vP / uRes; float as = uRes.x / uRes.y; vec2 q = (vP - uAt.xy) / uRes.y; float d1 = p.x * as + p.y * .9, s1 = texture(uN, vec3(d1 * .5 + uT * .03, .2, uSeed)).r, sheen = ss(.5, .75, s1) * .3 + exp(-pow((d1 - mix(-.4, 2.8, fract(uT * .42))) * 5., 2.)) * .4, rim = ss(.32, .5, length((p - .5) * vec2(1., .95))) * .5;
  vec2 g = vec2(0.); float b1 = 9., b2 = 9.; vec2 w = vec2(atan(q.y, q.x) / TAU * 13., log(length(q) + .03) * 3.2); vec2 c0 = floor(w); for (int i = -1; i < 2; i++) for (int j = -1; j < 2; j++) { vec2 c = c0 + vec2(i, j), k = vec2(mod(c.x + 13., 13.), c.y), h = fract(sin(vec2(dot(k, vec2(12.9, 78.2)), dot(k, vec2(39.3, 11.1))) + uSeed) * 43758.5), e = c + .15 + h * .7 - w; float l = length(e); if (l < b1) { b2 = b1; b1 = l; g = h; } else b2 = min(b2, l); }
  float reach = ss(0., .05, uK * 1.7 - length(q)), line = ss(.07, .015, b2 - b1) * reach, tilt = (g.x - .5) * .35 * reach; vec3 c = uC[2] * (sheen * .7 + rim * .5 + max(tilt, 0.) * .8) + uC[0] * (line * 1.2 + sheen * .35 + max(tilt, 0.) * .35); o = vec4(c * uAlpha, clamp(line + sheen * .4 + rim * .4 + abs(tilt) * .5, 0., 1.) * uAlpha);
}`],

    // Northern lights.
    aurora: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform vec3 uHue[4];
void main() {
  vec2 p = vP / uRes; float as = uRes.x / uRes.y; vec3 c = vec3(0.); float A = 0.; for (int i = 0; i < 3; i++) { float f = float(i), x = p.x * as, b = .24 + f * .1 + (texture(uN, vec3(x * .16 + f * .3, uT * .06, f * .4)).r - .5) * .55, h = b - p.y, ray = texture(uN, vec3(x * 1.5 + f, uT * .14, f * .3)).r * .6 + texture(uN, vec3(x * 4., uT * .2, f)).r * .4, s = ss(-.05, .03, h) * exp(-max(h, 0.) * mix(9., 4., ray)) * (.35 + ray); c += mix(uHue[i], uHue[(i + 1) % 4], clamp(h * 3., 0., 1.)) * s; A += s; } o = vec4(c * uAlpha * .8, clamp(A * .4, 0., .7) * uAlpha);
}`],
  };
};
