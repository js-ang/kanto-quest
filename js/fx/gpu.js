// Effects drawn by the graphics card (WebGL 2): real-looking flames, smoke, embers, crystals and landscapes for the rich
// animations in rich.js. There are two planes, one behind and one in front of the Pokémon, like the canvases in stage.js.
//
// Everything here is a pure function of time: a particle's place is worked out from its age, so nothing is stored between
// frames and any moment can be drawn on its own. Colors are the four of a palette (art.js), brightest first, and may get
// brighter than white: the last step adds the glow around bright spots and brings everything back into range.
//
// Where WebGL 2 is missing, Fx.gpu() is false and the simpler animations are used instead (play.js).

Object.assign(Fx, (() => {
  const { PAL } = Fx;

  // ---------- Shaders ----------
  const HEAD = `#version 300 es
precision highp float; precision highp int; precision highp sampler3D;
#define TAU 6.2831853
float ss(float a, float b, float x) { x = clamp((x - a) / (b - a), 0., 1.); return x * x * (3. - 2. * x); } // also falls, when b < a
`;
  // What most of them share. uN: noise in 3D (r: soft, g: billows, b: fine, a: fine billows). ramp: 0 dark edge → 1 hot core.
  const LIB = `
float sq(float x) { return x * x; } // pow() of a number below 0 is not defined
uniform sampler3D uN; uniform vec3 uC[4]; uniform vec2 uRes; uniform float uT, uSeed, uGain, uAlpha;
out vec4 o;
vec3 ramp(float h) {
  vec3 c = mix(uC[3] * .5, uC[2] * 1.05, ss(.0, .44, h));
  c = mix(c, uC[1] * 1.2, ss(.46, .84, h));
  return mix(c, uC[0] * 1.8, ss(.84, 1.08, h));
}
float ign(vec2 p) { return fract(52.9829189 * fract(dot(p, vec2(.06711056, .00583715)))); }
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
`;
  // A rectangle around uBox (x, y, half width, half height in pixels). vP: the pixel, vQ: from -1 to 1 in the box.
  const QUAD = `${HEAD}
uniform vec4 uBox; uniform vec2 uRes; out vec2 vP; out vec2 vQ;
void main() {
  vQ = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  vP = uBox.xy + vQ * uBox.zw; vec2 n = vP / uRes * 2. - 1.; gl_Position = vec4(n.x, -n.y, 0., 1.);
}`;

  const SHADERS = {
    // The noise everything is made of, one slice of a 64³ block that repeats without a seam.
    noise: [QUAD, `${HEAD}
in vec2 vQ; out vec4 o; uniform float uZ;
vec3 h3(vec3 p, float per) { uvec3 q = uvec3(mod(p, per)) * uvec3(1597334673u, 3812015801u, 2798796415u); q = (q.x ^ q.y ^ q.z) * uvec3(1597334673u, 3812015801u, 2798796415u); return vec3(q) / 4294967295.; }
float g(vec3 i, vec3 f, vec3 c, float per) { return dot(h3(i + c, per) * 2. - 1., f - c); }
float perlin(vec3 x, float per) {
  vec3 i = floor(x), f = fract(x), u = f * f * f * (f * (f * 6. - 15.) + 10.);
  return mix(mix(mix(g(i, f, vec3(0, 0, 0), per), g(i, f, vec3(1, 0, 0), per), u.x), mix(g(i, f, vec3(0, 1, 0), per), g(i, f, vec3(1, 1, 0), per), u.x), u.y),
    mix(mix(g(i, f, vec3(0, 0, 1), per), g(i, f, vec3(1, 0, 1), per), u.x), mix(g(i, f, vec3(0, 1, 1), per), g(i, f, vec3(1, 1, 1), per), u.x), u.y), u.z);
}
float worley(vec3 x, float per) {
  vec3 i = floor(x), f = fract(x); float d = 9.;
  for (int a = -1; a < 2; a++) for (int b = -1; b < 2; b++) for (int c = -1; c < 2; c++) { vec3 n = vec3(a, b, c), r = n + h3(i + n, per) - f; d = min(d, dot(r, r)); }
  return 1. - sqrt(d);
}
void main() {
  vec3 p = vec3(vQ * .5 + .5, uZ);
  float w1 = worley(p * 4., 4.), w2 = worley(p * 8., 8.), w3 = worley(p * 16., 16.);
  float s = perlin(p * 4., 4.) + perlin(p * 8. + 3., 8.) * .5 + perlin(p * 16. + 7., 16.) * .25;
  float h = perlin(p * 12. + 5., 12.) + perlin(p * 24. + 1., 24.) * .5;
  o = clamp(vec4(.5 + s * .62, w1 * .6 + w2 * .3 + w3 * .15, .5 + h * .7, w2 * .65 + w3 * .4), 0., 1.);
}`],

    // Many particles at once: flame, smoke, embers, light, lumps of rock.
    puff: [`${HEAD}
layout(location = 0) in vec4 aR; layout(location = 1) in vec4 aQ;
uniform sampler3D uN; uniform vec2 uRes, uLife, uG, uSize; uniform vec4 uPA, uPB, uShape, uVel, uSwirl; uniform vec3 uTo, uTurb;
uniform float uT, uSeed, uSpawn, uPathT, uRound, uRadial, uDrag, uVary, uStretch, uSquash, uHalf; uniform int uKind;
out vec2 vQ; out vec4 vS; out vec2 vP;
mat2 rot(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
vec2 place(float age, float k, vec2 off, vec2 v, vec2 at, out float depth) {
  float dg = uDrag > 0. ? (1. - exp(-uDrag * age)) / uDrag : age;
  vec2 p = at + off + v * dg + .5 * uG * age * age; depth = 0.;
  if (uSwirl.z != 0. || uSwirl.w != 0.) {
    vec2 d = (p - uSwirl.xy) / vec2(1., uSquash); d = rot(uSwirl.z * age * (1. + uSwirl.w * k)) * d * (1. - uSwirl.w * k * k); depth = d.y; p = uSwirl.xy + d * vec2(1., uSquash);
  }
  if (uTo.z > 0.) p = mix(p, uTo.xy, pow(k, uTo.z));
  return p;
}
void main() {
  float birth = aR.x * uSpawn, life = mix(uLife.x, uLife.y, aR.y), age = uT - birth, k = age / life;
  vS = vec4(aQ.z, k, age, aQ.w); vQ = vec2(0.); vP = vec2(0.); gl_Position = vec4(2., 2., 0., 1.);
  if (k < 0. || k >= 1.) return;
  float q = clamp(birth / uPathT, 0., 1.); vec2 at = mix(mix(uPA.xy, uPA.zw, q), mix(uPA.zw, uPB.xy, q), q);
  float a = aR.z * TAU; vec2 off = uRound > 1.5 ? vec2(aR.z * 2. - 1., aR.w * 2. - 1.) * uShape.xy : vec2(cos(a), sin(a)) * (uRound > .5 ? 1. : sqrt(aR.w)) * uShape.xy;
  off = rot(uShape.z) * off;
  float va = uVel.x + (aQ.x * 2. - 1.) * uVel.y; vec2 v = vec2(cos(va), sin(va)) * mix(uVel.z, uVel.w, aQ.y);
  if (uRadial > 0.) v = mix(v, normalize(off + 1e-4) * length(v), uRadial);
  float depth, d2; vec2 p = place(age, k, off, v, at, depth);
  if (uHalf != 0. && depth * uHalf < 0.) return;
  vec2 n = texture(uN, vec3(p * uTurb.y + aQ.z, uT * uTurb.z + aQ.w)).rb - .5; p += n * uTurb.x * min(age * 2.5, 1.);
  float s = mix(uSize.x, uSize.y, uKind == 1 ? sqrt(k) : k) * (1. + (aQ.w - .5) * uVary) * min(1., age * 14. + .25);
  vQ = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2. - 1.;
  vec2 c = vQ * s; if (uKind == 0) c.y *= 1.45;
  if (uStretch > 0.) { vec2 w = p - place(age - .016, k - .016 / life, off, v, at, d2); float l = length(w) / .016; c.x *= 1. + l * uStretch / max(s, 1.); c = rot(atan(w.y, w.x)) * c; }
  else if (uKind == 4 || uKind == 1) c = rot(aQ.z * TAU + age * (aQ.w - .5) * (uKind == 4 ? 9. : .8)) * c;
  vP = p + c; vec2 e = vP / uRes * 2. - 1.; gl_Position = vec4(e.x, -e.y, 0., 1.);
}`, `${HEAD}${LIB}
in vec2 vQ; in vec4 vS; in vec2 vP; uniform int uKind; uniform float uCover;
void main() {
  float k = vS.y; vec2 w0 = vQ; if (uKind == 0) { w0.x /= mix(1., .42, ss(.5, -1., w0.y)); w0.y = w0.y * .92 + .08; } // a flame is narrow at the top
  float r = length(w0); if (r > 1.) discard;
  if (uKind == 2) { float g = exp(-r * r * 5.5) * (1. - k * k) * uGain, a = clamp(g, 0., 1.) * uAlpha; o = vec4(ramp(1. - k * .75) * a * 1.5, a * uCover); return; }
  if (uKind == 3) { float g = exp(-r * r * 4.5) - .011, a = max(g, 0.) * uAlpha * min(1., k * 5.) * (1. - k); o = vec4(ramp(.75) * a * uGain, a * uCover); return; }
  if (uKind == 4) {
    float w = texture(uN, vec3(vQ * .3 + vS.x * 5., vS.x * 3.)).g, m = 5. + floor(vS.w * 3.), an = atan(vQ.y, vQ.x) + vS.x * 9., se = floor(an / TAU * m), mid = (se + .5) * TAU / m; // flat sides
    float side = .52 + .4 * fract(sin(mod(se, m) * 12.9 + vS.x * 78.) * 437.5), e = side / max(cos(an - mid), .3); if (r > min(e, .98)) discard;
    float in_ = r / e, top = ss(.5, .44, in_); vec3 nn = normalize(mix(vec3(cos(mid - vS.x * 9.), sin(mid - vS.x * 9.), .55), vec3(0., 0., 1.), top)); float l = .22 + .95 * clamp(dot(nn, vec3(-.45, -.7, .55)), 0., 1.), hot = ss(.5, .36, w) * ss(.0, .7, 1. - k) * .8;
    float a = clamp((1. - k) * 5., 0., 1.) * uAlpha; o = vec4((mix(uC[3], vec3(.2, .13, .11), .6) * l * 1.2 + ramp(.5) * hot * uGain) * a, a); return;
  }
  vec3 p = vec3(vQ * (uKind == 1 ? .2 : .26) + vS.x * 7.3, vS.x * 3.1 + vS.z * .2); p.y += vS.z * (uKind == 1 ? .1 : .34);
  vec4 n = texture(uN, p), m = texture(uN, p * 2.13 + .31);
  float b = uKind == 1 ? n.g * .6 + m.r * .4 : n.r * .5 + m.g * .5;
  float f = (1. - r) * 1.2 + (b - .5) * 1.55 - mix(.1, uKind == 1 ? .75 : 1., k * k * (3. - 2. * k));
  if (uKind == 1) {
    float d = ss(0., .55, f), l = clamp(.42 + (n.g - texture(uN, p + vec3(.035, .06, 0.)).g) * 2.6 - vQ.y * .25, 0., 1.);
    float a = d * uAlpha * min(1., k * 7.) * pow(1. - k, .8); float pale = ss(.6, .85, uC[1].g); vec3 c = mix(uC[3] * (uGain > 0. ? .3 : mix(.65, 1., pale)), uC[1] * (uGain > 0. ? vec3(.62, .52, .45) : vec3(mix(.74, .96, pale))), l) + vec3(1., .36, .08) * uGain * exp(-k * 5.) * (.4 + n.g);
    o = vec4(c * a, a); return;
  }
  float d = ss(0., .3, f), a = d * uAlpha * min(1., k * 9. + .2);
  o = vec4(ramp(clamp(f * .85 + .16 - k * .45, 0., 1.)) * a * uGain, a * uCover);
}`],

    // A body of fire in 3D: a ball, or anything between two balls (a stream, a comet, a pillar). It is looked through step
    // by step, so it has depth. uCool turns it into smoke, uErode eats it from the outside.
    vol: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform vec4 uAB; uniform vec2 uR, uFlow; uniform float uDisp, uFreq, uErode, uDens, uHeat, uCool, uFloor, uCover; uniform int uSteps;
void main() {
  float S = max(uR.x, uR.y); vec2 p = (vP - uAB.xy) / S, b = (uAB.zw - uAB.xy) / S; float ra = uR.x / S, rb = uR.y / S, L = dot(b, b);
  float h = L > 0. ? clamp(dot(p, b) / L, 0., 1.) : 0., R = mix(ra, rb, h), D = length(p - b * h), Z = R + uDisp * .75; if (D > Z) discard;
  Z = sqrt(max(Z * Z - D * D, 1e-6)); float dz = 2. * Z / float(uSteps), j = ign(gl_FragCoord.xy), T = 1.; vec3 acc = vec3(0.);
  for (int i = 0; i < uSteps; i++) {
    vec3 q = vec3(p, Z - (float(i) + j) * dz); float r = length(vec3(p - b * h, q.z)), sd = 1. - r / max(R, .001);
    vec3 nq = q * uFreq + vec3(-uFlow * uT, uT * .16) + uSeed; vec4 n = texture(uN, nq), m = texture(uN, nq * 2.3 + .4);
    float f = n.g * .5 + n.r * .25 + m.g * .25, d = sd * .9 + (f - .52) * 2. * uDisp - uErode;
    if (d <= 0.) continue;
    float a = 1. - exp(-clamp(d * 3.2, 0., 1.) * uDens * dz * 6.);
    float heat = clamp((f - .29) * 2. + d * .3 - (1. - uHeat), 0., 1.), lit = clamp(.5 + (n.g - texture(uN, nq + vec3(-.05, -.09, .05)).g) * 2.2, 0., 1.);
    vec3 fire = ramp(heat) * (.45 + heat * .7) * uGain, ash = mix(mix(uC[3] * .55, uC[2] * .75 + .1, lit), mix(vec3(.035, .028, .03), vec3(.34, .29, .28), lit), ss(1.2, 2., uC[1].r / (uC[1].b + .05))) + ramp(.5) * pow(clamp(1. - r, 0., 1.), 2.) * .5 * (1. - uCool);
    acc += T * a * mix(fire, ash, clamp(uCool * 1.5 - heat * .85, 0., 1.)); T *= 1. - a; if (T < .02) break;
  }
  float a = (1. - T) * uAlpha; a *= 1. - ss(uFloor - S * .06, uFloor + S * .02, vP.y); acc *= a / max(1. - T, .001);
  o = vec4(acc, a * uCover);
}`],

    // A ribbon of fire along a curve, or wound around something (uCoil: radius at both ends, turns, start angle).
    ribbon: [`${HEAD}
uniform vec2 uRes, uW, uLen; uniform vec4 uPA, uPB, uCoil; uniform vec3 uAxis; uniform float uHalf, uWave, uT, uSeed; out vec2 vQ; out float vD;
vec3 at(float s) {
  if (uCoil.z != 0.) { float a = s * uCoil.z * TAU + uCoil.w, r = mix(uCoil.x, uCoil.y, s); return vec3(uAxis.x + cos(a) * r, mix(uAxis.y, uAxis.z, s) + sin(a) * r * .28, sin(a)); }
  float i = 1. - s; vec2 p = i * i * i * uPA.xy + 3. * i * i * s * uPA.zw + 3. * i * s * s * uPB.xy + s * s * s * uPB.zw;
  return vec3(p, 0.) + vec3(sin(s * 9. + uT * 5. + uSeed), cos(s * 8. - uT * 4. + uSeed), 0.) * uWave * s * i * 4.;
}
void main() {
  float s = mix(uLen.x, uLen.y, float(gl_VertexID >> 1) / 71.), e = float(gl_VertexID & 1) * 2. - 1.; vec3 p = at(s); vec2 d = normalize(at(s + .004).xy - at(s - .004).xy + 1e-5);
  float q = (s - uLen.x) / max(uLen.y - uLen.x, .001), w = mix(uW.x, uW.y, s) * (1. + p.z * .3) * ss(0., .25, q) * (1. - ss(.93, 1., q) * .7);
  vQ = vec2(s, e); vD = p.z; vec2 c = p.xy + vec2(-d.y, d.x) * e * w, n = c / uRes * 2. - 1.; gl_Position = vec4(n.x, -n.y, 0., 1.);
}`, `${HEAD}${LIB}
in vec2 vQ; in float vD; uniform vec2 uLen; uniform float uHalf, uSpeed, uCover;
void main() {
  if (uHalf != 0. && vD * uHalf < 0.) discard;
  float q = (vQ.x - uLen.x) / max(uLen.y - uLen.x, .001), e = abs(vQ.y);
  vec3 p = vec3(vQ.x * 1.6 - uT * uSpeed, vQ.y * .22 + uSeed, uSeed + uT * .2); float n = texture(uN, p).r * .5 + texture(uN, p * vec3(2., 2.4, 2.)).g * .5;
  float f = (1. - e) * 1.25 + (n - .52) * 1.7 - (1. - ss(0., .7, q)) * .75, a = ss(0., .35, f) * uAlpha * (.65 + .35 * (vD * .5 + .5));
  o = vec4(ramp(clamp(f * .85 + q * .15, 0., 1.)) * a * uGain, a * uCover);
}`],

    // A ring that spreads: a shock wave, or a circle on the ground (uSq < 1).
    ring: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform vec4 uAt; uniform float uSq, uRough, uCover, uBand, uHalf;
void main() {
  vec2 d = (vP - uAt.xy) / vec2(1., uSq); if (uHalf != 0. && d.y * uHalf < 0.) discard; float r = length(d), a = atan(d.y, d.x);
  float n = texture(uN, vec3(cos(a) * .5, sin(a) * .5, uSeed + uT * .3) + r * .0006).g - .45; r += n * uRough * uAt.w * 2.2;
  float x = (r - uAt.z) / uAt.w, inn = exp(-sq(min(x, 0.) / uBand)), out_ = exp(-pow(max(x, 0.) * 2.6, 2.)), f = inn * out_, g = f * uAlpha;
  o = vec4(ramp(clamp(f * .75 + n * .5 + .12, 0., 1.)) * g * uGain, g * uCover);
}`],

    // Light: 0 a soft glow, 1 a glow with a flat streak, 2 slow rays, 3 a shadow on the ground.
    light: [QUAD, `${HEAD}${LIB}
in vec2 vQ; uniform int uKind; uniform float uCover;
void main() {
  float r = length(vQ), g;
  if (uKind == 3) { g = (1. - ss(.2, 1., r)) * uAlpha; o = vec4(0., 0., 0., g); return; }
  if (uKind == 1) g = exp(-r * r * 9.) + .8 * exp(-abs(vQ.y) * 60. - vQ.x * vQ.x * 5.) + .25 * exp(-abs(vQ.x) * 70. - vQ.y * vQ.y * 9.);
  else if (uKind == 2) { float a = atan(vQ.y, vQ.x) / TAU, n = texture(uN, vec3(cos(a * TAU) * .7, sin(a * TAU) * .7, uSeed + uT * .03)).r + texture(uN, vec3(cos(a * TAU) * 1.9, sin(a * TAU) * 1.9, uSeed - uT * .02)).b; g = pow(clamp(n - .45, 0., 1.), 2.2) * pow(max(0., 1. - r), 1.5) * 2.4; }
  else g = pow(max(0., 1. - r), 2.4);
  g *= uAlpha * ss(1., .8, max(abs(vQ.x), abs(vQ.y))); o = vec4(ramp(clamp(.5 + g * .6, 0., 1.)) * g * uGain, min(g, 1.) * uCover);
}`],

    // Two rows of glowing-hot fangs. uOpen: 1 wide open, 0 shut. uBurn: they burn away. uRow: 0 in front, 1 far side of the mouth.
    fangs: [QUAD, `${HEAD}${LIB}
in vec2 vQ; uniform float uOpen, uBurn, uHot, uRow;
vec4 jaw(vec2 p, float side) {
  float px = fwidth(p.x) * 1.6;
  vec4 acc = vec4(0.); float gum = .1 + uOpen * .62, far = uRow, id = side * 17. + far * 5.;
  float arch = (p.x * p.x) * .3, line = gum + (far > .5 ? .1 : arch * .8 - .02) ; float up = p.y - line;
  // the glowing gum
  float w = texture(uN, vec3(p * .55 + id, .3)).a, w2 = texture(uN, vec3(p * 1.25 + id, .6 + uT * .05)).g, edge = 1.02 - far * .14;
  float body = ss(.0, .05, up + .07 + (w2 - .5) * .1) * (1. - ss(.1, .27, up + (w2 - .5) * .22)) * (1. - ss(edge - .16, edge, abs(p.x) + (w - .5) * .12));
  float crack = ss(.5, .34, w2); vec3 gc = mix(uC[3] * .35, uC[3] * .85, w) + ramp(.35 + crack * .6) * crack * 1.5 * uHot + ramp(.6) * ss(.1, -.07, up) * .9 * uHot;
  for (int k = 0; k < 10; k++) {
    int i = k < 5 ? k : 14 - k; if (i > 9) break; // the outer teeth first
    float f = float(i) - 4.5, s = abs(f), an = f * .3, z = cos(an), cx = sin(an) * .98 * (1. - far * .16), big = s > 1. && s < 2. ? 1. : 0.;
    float L = (big > .5 ? .78 : s < 1. ? .4 : s < 3. ? .46 : .32) * mix(.7, 1.04, z) * (1. - far * .25), W = (big > .5 ? .135 : .1) * mix(.72, 1., z);
    float root = gum + (far > .5 ? .1 : cx * cx * .24 - .02) + .05, v = (root - p.y) / L; if (v < -.12 || v > 1.) continue;
    float bend = -sign(f) * (big > .5 ? .055 : .025) * v * v, half_ = W * pow(max(0., 1. - v), .62) * (1. - .12 * ss(.25, -.1, v)), x = (p.x - cx - bend) / max(half_, .001);
    if (abs(x) > 1.) continue;
    float aa = ss(1., 1. - max(px / max(half_, .001), .02), abs(x)), n = texture(uN, vec3(p * .5 + f * .37 + id, .1)).a, c = texture(uN, vec3(p * vec2(1.5, .8) + f + id, .7)).g;
    vec3 N = normalize(vec3(x, .22 - v * .3, sqrt(max(0., 1. - x * x)) + .05)), l1 = normalize(vec3(-.5, .55 * side, .7)), h = normalize(l1 + vec3(0., 0., 1.));
    float dif = clamp(dot(N, l1), 0., 1.), spec = pow(clamp(dot(N, h), 0., 1.), 42.), rim = pow(max(1. - N.z, 0.), 2.2);
    vec3 ivory = mix(vec3(.86, .74, .55), vec3(1., .96, .86), v) * (.24 + .86 * dif) * (.86 + .2 * n);
    float heat = ss(.62, -.05, v + (n - .5) * .5) * uHot, vein = ss(.46, .3, c) * ss(1., .25, v) * uHot;
    vec3 col = mix(ivory, ramp(.42 + n * .3), heat * .85) + ramp(.7) * vein * 1.1 + spec * vec3(1., .95, .85) * 1.1 + ramp(.55) * rim * (.45 + .5 * uHot);
    col *= mix(1., .4, far) * mix(1., .62, ss(.12, -.1, v));
    acc = vec4(mix(acc.rgb, col, aa), max(acc.a, aa));
  }
  acc.rgb = mix(acc.rgb, gc * mix(1., .45, far), body); acc.a = max(acc.a, body); return acc;
}
void main() {
  vec2 p = vec2(vQ.x, -vQ.y) * 1.32; vec4 a = p.y > 0. || uOpen < .35 ? jaw(p, 1.) : vec4(0.), b = p.y < 0. || uOpen < .35 ? jaw(vec2(p.x, -p.y), -1.) : vec4(0.);
  vec4 c = vec4(mix(b.rgb, a.rgb, a.a), max(a.a, b.a)); float n = texture(uN, vec3(p * .62, uSeed)).g * .6 + texture(uN, vec3(p * 1.7, uSeed)).b * .4, e = n - uBurn * 1.25 + .12;
  float live = ss(0., .03, e), ember = (1. - ss(.03, .16, e)) * step(.001, uBurn); c.rgb += ramp(.8) * ember * 1.6; c.a *= live * uAlpha; o = vec4(c.rgb * c.a * uGain, c.a);
}`],

    // A Z-Crystal: a wide, flat diamond of colored glass (uTint), four faces to a point in front and behind. The type's mark
    // (uSym) is inside: black, until it lights up (uMark). uLit: the glass glows.
    gem: [QUAD, `${HEAD}${LIB}
in vec2 vQ; uniform vec2 uTurn; uniform vec3 uTint; uniform sampler2D uSym; uniform float uLit, uSweep, uMark;
const vec3 AXES = vec3(1., .465, .33); const vec3 LAMP = vec3(-.8, .45, .4);
vec4 face(int i) { vec3 n = vec3((i & 1) == 0 ? 1. : -1., (i & 2) == 0 ? 1. : -1., (i & 4) == 0 ? 1. : -1.) / AXES; float l = length(n); return vec4(n / l, 1. / l); }
vec3 sky(vec3 d) { return mix(vec3(.03, .03, .05), vec3(.42, .4, .46), ss(-.3, .9, d.y)) + vec3(1., .97, .92) * pow(clamp(dot(d, normalize(vec3(-.5, .75, .5))), 0., 1.), 18.) * 1.6; }
void main() {
  mat2 A = rot(uTurn.x), B = rot(uTurn.y); vec3 ro = vec3(vQ.x, -vQ.y, 3.) * vec3(1.06, 1.06, 1.), rd = vec3(0., 0., -1.), lamp = normalize(LAMP);
  ro.yz = B * ro.yz; rd.yz = B * rd.yz; lamp.yz = B * lamp.yz; ro.xz = A * ro.xz; rd.xz = A * rd.xz; lamp.xz = A * lamp.xz;
  float t0 = -9., t1 = 9., e0 = 9.; vec3 n0 = vec3(0.), n1 = vec3(0.);
  for (int i = 0; i < 8; i++) { vec4 f = face(i); float d = dot(rd, f.xyz), h = f.w - dot(ro, f.xyz); if (abs(d) < 1e-4) { if (h < 0.) discard; continue; } float t = h / d; if (d < 0.) { if (t > t0) { e0 = t - t0; t0 = t; n0 = f.xyz; } else e0 = min(e0, t0 - t); } else if (t < t1) { t1 = t; n1 = f.xyz; } }
  if (t0 > t1) discard;
  vec3 p = ro + rd * t0, r = refract(rd, n0, .66); float fr = .05 + .95 * pow(1. - clamp(-dot(rd, n0), 0., 1.), 5.), thick = t1 - t0, t2 = 9., t3 = 9.; vec3 n2 = n1;
  for (int i = 0; i < 8; i++) { vec4 f = face(i); float d = dot(r, f.xyz); if (d > 1e-4) { float t = (f.w - dot(p, f.xyz)) / d; if (t < t2) { t3 = t2; t2 = t; n2 = f.xyz; } else t3 = min(t3, t); } }
  // The glass: deeper where it is thicker, with the back faces showing through
  float side = dot(n0, lamp), back = dot(n2, lamp) * .5 + .5, deep = clamp(t2 * 1.5, 0., 1.);
  vec3 c = uTint * (.42 + .4 * back + .28 * max(side, 0.)) * mix(1.25, .8, deep); c += uTint * ss(.035, 0., t3 - t2) * .22;
  c += uTint * (texture(uN, (p + r * t2) * .6).r - .5) * .25;
  // The mark, on the plane through the middle
  vec3 d = normalize(mix(rd, r, .22)); float dz = abs(d.z) < .12 ? .12 * (d.z < 0. ? -1. : 1.) : d.z; vec2 q = (p + d * (-p.z / dz)).xy; vec2 uv = vec2(q.x * .5, -q.y) / .369 * .5 + .5;
  float in0 = step(max(abs(uv.x - .5), abs(uv.y - .5)), .5), m = texture(uSym, uv).a * in0, halo = textureLod(uSym, clamp(uv, 0., 1.), 4.5).a * exp(-dot(q, q) * 7.) * ss(.5, .3, max(abs(uv.x - .5), abs(uv.y - .5)));
  c += (uTint * 1.5 + uC[1] * .35) * uLit * (.14 + .16 * exp(-dot(q, q) * 9.)) + uC[1] * halo * uMark * .18;
  float pale = ss(.12, .5, dot(uTint, vec3(.3, .55, .15))), rim = textureLod(uSym, clamp(uv, 0., 1.), 2.6).a * in0; c *= 1. - uMark * pale * (.38 + .5 * rim); // on pale glass the lit mark needs something darker around it
  c = mix(c, mix(vec3(.012, .008, .012), ramp(.2 + uMark * .68) * mix(.8, .95, uMark), ss(0., .3, uMark)), m);
  // The surface: one face catches the lamp, bright edges, a glint
  c = mix(c, vec3(1., .93, .92), ss(.45, .78, side) * .42 * (1. - .6 * uMark)); c = mix(c, sky(reflect(rd, n0)), fr);
  c += (uTint * .6 + .4) * (ss(.022, 0., e0) * .55 + ss(.05, .012, thick) * .5);
  float sw = dot(p.xy, vec2(.86, .5)) - uSweep; c += vec3(1., .95, .9) * exp(-sw * sw * 90.) * .75;
  float a = ss(0., .02, thick) * uAlpha; o = vec4(max(c, 0.) * uGain * a, a);
}`],

    // A place. uKind 0: darkness lit from uFocus; 1: a plain of cracked lava under burning clouds; 2: the same, rushing past.
    place: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform int uKind; uniform vec3 uFocus; uniform float uHorizon, uGo, uGlow, uHaze;
void main() {
  vec2 p = vP / uRes; float as = uRes.x / uRes.y; vec2 q = vec2((p.x - .5) * as, p.y); vec2 fo = vec2((uFocus.x - .5) * as, uFocus.y); vec3 c;
  float hz = uHaze * .006; q += (texture(uN, vec3(q * vec2(1.4, 2.6) + vec2(0., uT * .35), uT * .15)).rb - .5) * hz * 4.;
  float fd = length(q - fo);
  if (uKind == 0) {
    float n = texture(uN, vec3(q * .5 + vec2(uT * .01, uT * .03), uT * .02)).r, m = texture(uN, vec3(q * 1.1 - vec2(uT * .02, 0.), 4. - uT * .03)).g;
    c = mix(uC[3] * .1, vec3(.012, .01, .03), clamp(fd * 1.1, 0., 1.)) + ramp(.32) * pow(n * m * 1.9, 2.4) * .3 * exp(-fd * 1.6) + ramp(.45) * exp(-fd * 3.2) * .55 * uGlow;
  } else {
    float H = uHorizon, y = q.y - H, go = uT * uGo;
    if (y > 0.) {
      float z = .09 / (y + .012); vec2 g = vec2((q.x - 0.) * z * 2.6 + (uKind == 2 ? -go * 2.2 : 0.), z * 1.5 + (uKind == 2 ? 0. : go)); float fade = exp(-z * .1);
      float s = uKind == 2 ? .16 : 1.; vec4 n = texture(uN, vec3(g * vec2(.19 * s, .19), .2)), m = texture(uN, vec3(g * vec2(.52 * s, .52) + n.r * .1, .6)); float cr = ss(.5, .28, n.g + (m.g - .5) * .35), fine = ss(.4, .24, m.a + .06);
      float far = exp(-z * .42); cr = mix(.3, cr, far); fine *= far * far; float near = exp(-length((q - fo) * vec2(1., 2.4)) * 2.2) * uGlow;
      c = mix(vec3(.018, .012, .016), uC[3] * .32, m.r * m.g) * (.7 + 1.6 * near) + (ramp(.36 + cr * .5 + near * .25) * cr * 1.25 + ramp(.4) * fine * .3) * (.55 + near * 1.6 + .2 * sin(uT * 1.4 + n.r * 12.)) * fade;
      c = mix(c, ramp(.4) * .6, clamp(exp(-y * 16.) * .75, 0., 1.)); c += ramp(.55) * near * .45;
    } else {
      float d = -y; vec2 g = vec2(q.x * .42 + (uKind == 2 ? go * -.5 : uT * .012), d * .75) ; float s = uKind == 2 ? .22 : 1.;
      vec4 n = texture(uN, vec3(g * vec2(s, 1.3) + vec2(0., uT * .008), uT * .015)), m = texture(uN, vec3(g * vec2(2.3 * s, 2.8), 3. + uT * .02)); float cl = ss(.36, .8, n.g * .62 + m.g * .42);
      float lit = exp(-d * 3.6) + uGlow * exp(-fd * 2.4) * 1.5; c = mix(uC[3] * .16, vec3(.02, .012, .03), clamp(d * 1.7, 0., 1.)); c = mix(c, uC[3] * .35 + ramp(.45) * lit * .55, cl * .85) + ramp(.42) * exp(-d * 9.) * .75;
      c += ramp(.6) * pow(max(1. - cl, 0.), 3.) * lit * .22;
      float hill = .035 + texture(uN, vec3(q.x * .33 + (uKind == 2 ? -go * -.12 : 0.), .5, .2)).r * .14 + texture(uN, vec3(q.x * 1.3, .1, .8)).b * .035 - .06; c = mix(c, uC[3] * .1 + vec3(.01), ss(.004, -.004, d - hill) * (uKind == 2 ? .0 : .92));
    }
  }
  c *= uGain; vec2 v = (p - .5) * vec2(1.1, 1.25); c *= 1. - dot(v, v) * .75; c += (ign(gl_FragCoord.xy) - .5) / 200.; o = vec4(max(c, 0.) * uAlpha, uAlpha);
}`],

    // A curtain of flames that sweeps over the whole scene, from one shot to the next.
    curtain: [QUAD, `${HEAD}${LIB}
in vec2 vP; uniform float uK, uDir;
void main() {
  vec2 p = vP / uRes; if (uDir < 0.) p.x = 1. - p.x; float as = uRes.x / uRes.y, x = p.x + (p.y - .5) * .3, w = texture(uN, vec3(p.x * as * .5 - uT * .8, p.y * .5, uSeed + .6)).b * .22, n = texture(uN, vec3(p.x * as * .38 - uT * .9 + w, p.y * 1.1 + uT * .3 + w, uSeed)).g * .55 + texture(uN, vec3(p.x * as * .8 - uT * 1.7 - w, p.y * 2.6 + uT * .5, uSeed + .3)).r * .45;
  float a = mix(-.45, 3.1, uK) - x + (n - .5) * .55, b = x - mix(-2.1, 1.45, uK) + (n - .5) * .55, e = min(a, b), m = ss(0., .05, e), h = clamp(max(1.02 - e * 2.2, .3) + (n - .5) * 1.8, .06, .95);
  o = vec4(ramp(h * .9) * m * .85, m);
}`],

    // ---------- After everything is drawn: the glow around bright spots ----------
    down: [QUAD, `${HEAD}
in vec2 vQ; uniform sampler2D uA; uniform float uFirst; out vec4 o;
void main() { vec2 u = vQ * vec2(.5, -.5) + .5, t = 1. / vec2(textureSize(uA, 0)); vec4 c = (texture(uA, u + t * vec2(-1., -1.)) + texture(uA, u + t * vec2(1., -1.)) + texture(uA, u + t * vec2(-1., 1.)) + texture(uA, u + t)) * .25;
  if (uFirst > .5) { float l = max(c.r, max(c.g, c.b)); c *= ss(.55, 1.5, l); } o = min(max(c, 0.), 24.); }`],
    up: [QUAD, `${HEAD}
in vec2 vQ; uniform sampler2D uA; uniform float uMix; out vec4 o;
void main() { vec2 u = vQ * vec2(.5, -.5) + .5, t = 1. / vec2(textureSize(uA, 0)); vec4 c = texture(uA, u) * 4.; for (int i = 0; i < 4; i++) { float a = float(i) * 1.5708; c += texture(uA, u + t * vec2(cos(a), sin(a))) * 2. + texture(uA, u + t * vec2(cos(a) - sin(a), sin(a) + cos(a))); } o = c / 16. * uMix; }`],
    last: [QUAD, `${HEAD}
in vec2 vQ; uniform sampler2D uA, uB; uniform float uBloom; out vec4 o;
void main() { vec2 u = vQ * vec2(.5, -.5) + .5; vec4 a = max(texture(uA, u), 0.); vec3 b = max(texture(uB, u).rgb, 0.) * uBloom, c = a.rgb + b; vec3 m = vec3(max(max(c.r, c.g), max(c.b, 1e-4))), q = c * (1. + c * .12) / (1. + c * .62) * 1.12, w = min(m * (1. + m * .12) / (1. + m * .62) * 1.12, 1.); c = mix(q, pow(c / m, vec3(1.2)) * w, .6); float l = max(b.r, max(b.g, b.b)); o = vec4(min(c, 1.), clamp(a.a + (1. - a.a) * l * .45, 0., 1.)); }`],
  };

  Object.assign(SHADERS, Fx.moreShaders({ HEAD, LIB, QUAD })); // the materials in shaders.js

  // ---------- One plane ----------
  const KIND = { flame: 0, smoke: 1, ember: 2, glow: 3, rock: 4 }, LIGHT = { glow: 0, flare: 1, rays: 2, shadow: 3 }, PLACE = { dark: 0, plain: 1, rush: 2 };
  const MOST = 1400; // particles in one go
  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const colors = new Map();
  const palette = (p) => { const key = typeof p === 'string' ? p : p.join(); if (!colors.has(key)) colors.set(key, new Float32Array((PAL[p] || (Fx.EL[p] || {}).pal || p).flatMap(rgb))); return colors.get(key); };

  class Plane {
    constructor(cls) {
      const canvas = document.createElement('canvas'), gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: 'high-performance' });
      if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) throw new Error('no WebGL 2');
      canvas.className = 'fx-canvas ' + cls;
      Object.assign(this, { canvas, gl, progs: {}, marks: new Map(), w: 0, h: 0, dirty: true });
      canvas.addEventListener('webglcontextlost', () => { this.lost = true; });
      this.none = gl.createVertexArray(); this.many = gl.createVertexArray();
      const data = new Float32Array(MOST * 8).map(() => Math.random()), buf = gl.createBuffer();
      gl.bindVertexArray(this.many); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 32, i * 16); gl.vertexAttribDivisor(i, 1); }
      // Things whose places are worked out by the tools: single ones (12 numbers each) and long strips (5 numbers for each corner)
      const fresh = (list, size, per) => { const v = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, size * 4, gl.DYNAMIC_DRAW); list.forEach(([n, at], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, per * 4, at * 4); if (per === 12) gl.vertexAttribDivisor(i, 1); }); return { v, b, size }; };
      this.single = fresh([[4, 0], [4, 4], [4, 8]], 12 * 600, 12); this.long = fresh([[4, 0], [1, 4]], 5 * 1200, 5);
      gl.getExtension('KHR_parallel_shader_compile'); for (const name of Object.keys(SHADERS)) this.compile(name);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    // Starts to build a shader. The browser does that next to the game; asking for the result would wait for it.
    compile(name) {
      const gl = this.gl, p = gl.createProgram(), at = {};
      const parts = SHADERS[name].map((src, i) => { const s = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s); return s; });
      gl.linkProgram(p);
      this.progs[name] = { p, parts, at: (u) => (u in at ? at[u] : (at[u] = gl.getUniformLocation(p, u))) };
    }
    program(name) {
      const gl = this.gl, P = this.progs[name];
      if (P.parts) {
        if (!gl.getProgramParameter(P.p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(`${name}: ${P.parts.map((s) => gl.getShaderInfoLog(s)).join(' ') || gl.getProgramInfoLog(P.p)}`);
        P.parts = null; gl.useProgram(P.p); gl.uniform1i(P.at('uSym'), 3); // a flat picture must never share a place with the noise, not even when it isn't used
      }
      return P;
    }
    // Starts a shader and hands over its values: a number, a list of 2 to 4 numbers, { i } for a whole number, or { colors } for a list of colors.
    use(name, values) {
      const gl = this.gl, P = this.program(name);
      gl.useProgram(P.p);
      for (const [k, v] of Object.entries(values)) {
        const l = P.at(k); if (l === null) continue;
        if (typeof v === 'number') gl.uniform1f(l, v); else if (v.i !== undefined) gl.uniform1i(l, v.i); else if (v.colors) gl.uniform3fv(l, palette(v.colors)); else gl[`uniform${v.length}fv`](l, v);
      }
      return P;
    }
    makeNoise() {
      const gl = this.gl, N = 64, tex = (this.noise = gl.createTexture()), fb = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_3D, tex); gl.texStorage3D(gl.TEXTURE_3D, 1, gl.RGBA8, N, N, N);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_3D, k, gl.LINEAR);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, k, gl.REPEAT);
      gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, N, N); gl.bindVertexArray(this.none);
      for (let z = 0; z < N; z++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tex, 0, z); this.use('noise', { uBox: [0.5, 0.5, 0.5, 0.5], uRes: [1, 1], uZ: (z + 0.5) / N }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      gl.deleteFramebuffer(fb); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    target(w, h) {
      const gl = this.gl, tex = gl.createTexture(), fb = gl.createFramebuffer();
      gl.bindTexture(gl.TEXTURE_2D, tex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      return { tex, fb, w, h };
    }
    // w, h: the scene in CSS pixels. Big screens are drawn a little coarser, so weak graphics chips keep up.
    size(w, h, D) {
      const d = Math.min(D, Math.sqrt(620000 / (w * h))) * fine, W = Math.max(2, Math.round(w * d)), H = Math.max(2, Math.round(h * d));
      if (this.W === W && this.H === H) return;
      Object.assign(this, { w, h, W, H }); this.canvas.width = W; this.canvas.height = H;
      const gl = this.gl; for (const t of this.targets || []) { gl.deleteTexture(t.tex); gl.deleteFramebuffer(t.fb); }
      this.targets = [this.target(W, H)];
      for (let i = 1; i < 6; i++) this.targets.push(this.target(Math.max(2, W >> i), Math.max(2, H >> i)));
    }
    begin() {
      const gl = this.gl, A = this.targets[0]; if (!this.noise) this.makeNoise();
      gl.bindFramebuffer(gl.FRAMEBUFFER, A.fb); gl.viewport(0, 0, A.w, A.h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_3D, this.noise); this.dirty = true;
    }
    end() {
      const gl = this.gl, T = this.targets, full = { uBox: [0.5, 0.5, 0.5, 0.5], uRes: [1, 1] };
      const pass = (name, from, to, o) => { gl.bindFramebuffer(gl.FRAMEBUFFER, to ? to.fb : null); gl.viewport(0, 0, to ? to.w : this.W, to ? to.h : this.H); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, from.tex); this.use(name, { ...full, uA: { i: 1 }, ...o }); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); };
      gl.bindVertexArray(this.none); gl.disable(gl.BLEND);
      for (let i = 1; i < T.length; i++) pass('down', T[i - 1], T[i], { uFirst: i === 1 ? 1 : 0 });
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
      for (let i = T.length - 1; i > 1; i--) pass('up', T[i], T[i - 1], { uMix: 0.85 });
      gl.disable(gl.BLEND); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, T[1].tex);
      pass('last', T[0], null, { uB: { i: 2 }, uBloom: 0.42 });
      if (!this.fence) this.fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    }
    // Is the graphics chip still busy with the last picture?
    late() {
      if (!this.fence) return false;
      const gl = this.gl, s = gl.clientWaitSync(this.fence, 0, 0); if (s === gl.TIMEOUT_EXPIRED) return true;
      gl.deleteSync(this.fence); this.fence = null; return false;
    }
    clear() { if (!this.dirty) return; const gl = this.gl; gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); this.dirty = false; }

    // ---------- What the tools in kit3d.js draw with ----------
    common(o, ms) { return { uN: { i: 0 }, uRes: [this.w, this.h], uT: ms / 1000, uSeed: o.seed || 0, uGain: o.gain ?? 1, uAlpha: o.alpha ?? 1, uCover: o.cover ?? 0.92 }; }
    paint(name, pal, values) { const P = this.use(name, values), l = P.at('uC'); if (l !== null) this.gl.uniform3fv(l, palette(pal)); }
    quad(name, o, ms, box, values) { this.gl.bindVertexArray(this.none); this.paint(name, o.pal, { ...this.common(o, ms), uBox: box, ...values }); this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 4); }
    puffs(o, ms) {
      const gl = this.gl; gl.bindVertexArray(this.many);
      this.paint('puff', o.pal, { ...this.common(o, ms), uKind: { i: KIND[o.kind] }, ...o.values });
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, Math.min(o.n, MOST));
    }
    ribbon(o, ms, values) { this.gl.bindVertexArray(this.none); this.paint('ribbon', o.pal, { ...this.common(o, ms), ...values }); this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, 144); }
    fill(store, data, n) { const gl = this.gl; gl.bindVertexArray(store.v); gl.bindBuffer(gl.ARRAY_BUFFER, store.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data.subarray(0, Math.min(n, store.size))); }
    // n things of one material (shaders.js: bits, cut, spike, shape). data: 12 numbers for each.
    batch(name, o, ms, data, n, values) { if (!n) return; n = Math.min(n, 600); this.fill(this.single, data, n * 12); this.paint(name, o.pal, { ...this.common(o, ms), ...values }); this.gl.drawArraysInstanced(this.gl.TRIANGLE_STRIP, 0, 4, n); }
    // A long thing. data: x, y, how far along, -1 or 1, 0 to 1 along all of it, for each of n corners.
    strip(o, ms, data, n, values) { if (n < 4) return; this.fill(this.long, data, n * 5); this.paint('line', o.pal, { ...this.common(o, ms), ...values }); this.gl.drawArrays(this.gl.TRIANGLE_STRIP, 0, Math.min(n, 1200)); }
    // The picture of a shape from art.js: red where it is, green where its lines are.
    solid(k) {
      const gl = this.gl;
      if (!this.marks.has(k)) {
        const [body, lines] = Fx.SHAPES[k].split('|'), open = k === 'web' || k === 'note', c = document.createElement('canvas'), x = c.getContext('2d'), t = gl.createTexture(), S = 256, p = new Path2D(body); c.width = c.height = S;
        x.fillStyle = '#000'; x.fillRect(0, 0, S, S); x.globalCompositeOperation = 'lighter'; x.translate(S * 0.1, S * 0.1); x.scale(S * 0.008, S * 0.008); x.lineJoin = x.lineCap = 'round'; x.fillStyle = x.strokeStyle = '#f00'; x.lineWidth = open ? (k === 'note' ? 9 : 4) : 2;
        if (!open) x.fill(p, 'evenodd'); x.globalCompositeOperation = 'lighten'; x.stroke(p); if (open && lines) x.stroke(new Path2D(lines)); if (k === 'note') for (const [a, b] of [[26, 78], [70, 68]]) { x.beginPath(); x.ellipse(a, b, 13, 10, -0.4, 0, Fx.TAU); x.fill(); }
        if (lines && !open) { x.globalCompositeOperation = 'lighter'; x.strokeStyle = '#0f0'; x.lineWidth = 3.4; x.stroke(new Path2D(lines)); }
        gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); this.marks.set(k, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
      }
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.marks.get(k)); gl.activeTexture(gl.TEXTURE0); return { i: 3 };
    }
    // A picture of a symbol (an SVG path, from -50 to 150 across and 0 to 100 down), for the crystal.
    mark(path) {
      const gl = this.gl;
      if (!this.marks.has(path)) {
        const c = document.createElement('canvas'), x = c.getContext('2d'), t = gl.createTexture(); c.width = 512; c.height = 256; x.scale(2.56, 2.56); x.translate(50, 0); x.fillStyle = '#fff'; x.fill(new Path2D(path), 'evenodd');
        gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); this.marks.set(path, t);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, w, gl.CLAMP_TO_EDGE);
      }
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, this.marks.get(path)); gl.activeTexture(gl.TEXTURE0); return { i: 3 };
    }
  }

  let planes, checked = false; // planes: undefined: not tried yet, null: not possible
  const off = (e) => { planes = null; console.warn('Rich animations are off:', e.message); };
  // Gets everything ready in the background, so that the first animation does not have to wait. Called when a battle starts.
  function warmGpu() {
    if (planes && planes.some((p) => p.lost)) { for (const p of planes) p.canvas.remove(); planes = undefined; } // the browser took the graphics card away
    if (planes !== undefined) return;
    checked = false;
    try { planes = ['behind', 'front'].map((c) => new Plane(c)); } catch (e) { off(e); }
  }
  function gpu() {
    warmGpu();
    if (planes && !checked) try { for (const p of planes) for (const name of Object.keys(SHADERS)) p.program(name); checked = true; } catch (e) { off(e); }
    return planes;
  }
  // Draws coarser when the graphics chip cannot keep up. Asked before each picture of a running animation; true: the size changed.
  let fine = 1, behind = 0;
  function pace() {
    behind = planes.map((p) => p.late()).some(Boolean) ? behind + 1 : Math.max(0, behind - 0.5);
    if (behind < 5 || fine < 0.45) return false;
    fine *= 0.78; behind = 0; return true;
  }

  return { gpu, warmGpu, pace, KIND, LIGHT, PLACE, volumeSteps: () => (fine < 0.7 ? 18 : 26) };
})());
