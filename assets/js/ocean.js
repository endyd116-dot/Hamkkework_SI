/**
 * 바다 — 페이지 전체 뒤에 깔리는 WebGL 한 장.
 *
 *  1) 빛의 장   : 구간마다 색이 바뀌는 물빛. 작게 그려 부드럽게 늘린다.
 *  2) 물결      : 커서·터치에 반응하는 파동 시뮬레이션.
 *  3) 고래      : 로고 조각으로 세운 크리스탈. 조각마다 스프링이 달려 흩어지고 모인다.
 *
 * WebGL2가 없으면 createOcean()이 null을 돌려주고 페이지는 CSS 배경으로 그대로 동작한다.
 * 좌표는 CSS px, 원점은 화면 중앙, y는 위가 +, z는 보는 사람 쪽이 +.
 */

import { buildShards, CIRCUITS, CENTER, LENGTH } from './whale-geometry.js';

const CAM = 2600; // 카메라 거리(px)
const THICK = 13; // 조각 두께(로고 px)

/* ============================================================
   셰이더
   ============================================================ */
const VS_QUAD = `#version 300 es
in vec2 p; out vec2 vUv;
void main(){ vUv = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;

const NOISE = `
vec3 perm(vec3 x){ return mod(((x * 34.) + 1.) * x, 289.); }
float sn(vec2 v){
  const vec4 C = vec4(.211324865405187, .366025403784439, -.577350269189626, .024390243902439);
  vec2 i = floor(v + dot(v, C.yy)), x0 = v - i + dot(i, C.xx);
  vec2 i1 = x0.x > x0.y ? vec2(1., 0.) : vec2(0., 1.);
  vec4 x12 = x0.xyxy + C.xxzz; x12.xy -= i1; i = mod(i, 289.);
  vec3 q = perm(perm(i.y + vec3(0., i1.y, 1.)) + i.x + vec3(0., i1.x, 1.));
  vec3 m = max(.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.); m *= m; m *= m;
  vec3 x = 2. * fract(q * C.www) - 1., h = abs(x) - .5, a0 = x - floor(x + .5);
  m *= 1.79284291400159 - .85373472095314 * (a0 * a0 + h * h);
  vec3 g; g.x = a0.x * x0.x + h.x * x0.y; g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130. * dot(m, g);
}
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }`;

const FS_FIELD = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform float uT, uAspect, uScroll, uCaustic, uRays, uPtrI;
uniform vec2 uPtr; uniform vec3 uBg, uA, uB, uC, uMix;
${NOISE}
float caustic(vec2 p, float t){
  vec2 i = p; float c = 1.;
  for (int n = 0; n < 4; n++){
    float k = t * (1. - (3.5 / float(n + 1)));
    i = p + vec2(cos(k - i.x) + sin(k + i.y), sin(k - i.y) + cos(k + i.x));
    c += 1. / length(vec2(p.x / (sin(i.x + k) / .005), p.y / (cos(i.y + k) / .005)));
  }
  c = 1.17 - pow(c / 4., 1.4);
  return pow(abs(c), 8.);
}
void main(){
  vec2 p = (vUv - .5) * vec2(uAspect, 1.);
  vec2 s = p + vec2(0., -uScroll * .35);
  vec2 q = vec2(sn(s * .8 + vec2(uT * .030, 0.)), sn(s * .8 + vec2(7.3, -uT * .026)));
  float m1 = smoothstep(-.35, .95, sn(s * .72 + q * .75 + vec2(uT * .022, -uT * .016)));
  float m2 = smoothstep(-.30, 1.0, sn(s * .66 - q * .65 + vec2(-uT * .018, 11.7 + uT * .02)));
  vec3 c = uBg;
  c = mix(c, uA, m1 * uMix.x);
  c = mix(c, uB, m2 * uMix.y);
  float d = length(p - uPtr * vec2(uAspect, 1.));
  c = mix(c, uC, exp(-d * d * 7.) * uMix.z * uPtrI);
  if (uCaustic > .001){
    float k = caustic(mod(s * 3.1 + q * .35, 6.2831) - 250., uT * .33);
    c += uC * k * uCaustic * smoothstep(-.7, .75, p.y + .25 * q.x);
  }
  if (uRays > .001){
    float a = p.x / (1.15 - p.y * .55);
    float r = sn(vec2(a * 3.4 + uT * .02, uT * .05)) * .6 + sn(vec2(a * 8.1 - uT * .03, 4. + uT * .04)) * .4;
    c += uC * max(r, 0.) * uRays * smoothstep(-.55, .62, p.y);
  }
  o = vec4(c, 1.);
}`;

const FS_RIPPLE = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uPrev; uniform vec2 uPx; uniform float uAspect, uDamp; uniform vec4 uDrop[6];
void main(){
  vec2 c = texture(uPrev, vUv).rg;
  float s = texture(uPrev, vUv + vec2(uPx.x, 0.)).r + texture(uPrev, vUv - vec2(uPx.x, 0.)).r
          + texture(uPrev, vUv + vec2(0., uPx.y)).r + texture(uPrev, vUv - vec2(0., uPx.y)).r;
  float h = (s * .5 - c.g) * uDamp;
  for (int i = 0; i < 6; i++){
    vec4 k = uDrop[i]; if (k.w == 0.) continue;
    vec2 d = (vUv - k.xy) * vec2(uAspect, 1.);
    h += k.w * exp(-dot(d, d) / (k.z * k.z));
  }
  o = vec4(clamp(h, -1.2, 1.2), c.r, 0., 1.);
}`;

const FS_BACK = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uField, uRip;
uniform vec2 uRipPx; uniform float uGrain, uGlint, uSeed, uRipOn;
uniform vec3 uInk, uC; uniform vec4 uShadow; uniform float uShadowI;
${NOISE}
void main(){
  vec2 uv = vUv, g = vec2(0.);
  if (uRipOn > .5){
    g = vec2(texture(uRip, uv + vec2(uRipPx.x, 0.)).r - texture(uRip, uv - vec2(uRipPx.x, 0.)).r,
             texture(uRip, uv + vec2(0., uRipPx.y)).r - texture(uRip, uv - vec2(0., uRipPx.y)).r);
  }
  vec2 ru = uv - g * .055;
  vec3 c = texture(uField, ru).rgb;
  if (uShadowI > .001){
    vec2 d = (uv - uShadow.xy) / uShadow.zw;
    float s = exp(-dot(d, d) * 2.2);
    c = mix(c, c * mix(uInk, vec3(.35, .75, .9), .55) * 1.25, s * uShadowI);
  }
  vec3 n = normalize(vec3(-g * 9., 1.));
  float sp = pow(max(dot(n, normalize(vec3(-.42, .62, .66))), 0.), 26.);
  float base = pow(normalize(vec3(-.42, .62, .66)).z, 26.);
  c += uC * (sp - base) * uGlint;
  c += (hash(gl_FragCoord.xy + uSeed) - .5) * uGrain;
  o = vec4(c, 1.);
}`;

const FS_COPY = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o; uniform sampler2D uTex;
void main(){ o = vec4(textureLod(uTex, vUv, 0.).rgb, 1.); }`;

const VS_WHALE = `#version 300 es
in vec3 aPos, aNor, aCol, aEdge; in vec2 aUv; in vec4 aMisc;
uniform vec2 uView;
out vec3 vPos, vNor, vCol, vEdge; out vec2 vUv; out vec4 vMisc; out vec2 vScr;
void main(){
  float w = (${CAM.toFixed(1)} - aPos.z) / ${CAM.toFixed(1)};
  vec2 s = aPos.xy / uView * 2.;
  gl_Position = vec4(s, -aPos.z / 4000. * w, max(w, .02));
  vPos = aPos; vNor = aNor; vCol = aCol; vEdge = aEdge; vUv = aUv; vMisc = aMisc;
  vScr = s / max(w, .02) * .5 + .5;
}`;

const FS_WHALE = `#version 300 es
precision highp float;
in vec3 vPos, vNor, vCol, vEdge; in vec2 vUv; in vec4 vMisc; in vec2 vScr; out vec4 o;
uniform sampler2D uBack, uCirc; uniform float uT, uDark, uEmber, uAlpha, uBevel, uGlow; uniform vec2 uRes;
uniform vec3 uKey, uInk;
${NOISE}
float card(vec2 p, vec2 c, vec2 h, float r, float s){
  p -= c; float a = cos(r), b = sin(r); p = mat2(a, b, -b, a) * p;
  vec2 d = abs(p) - h; return 1. - smoothstep(-s, s, max(d.x, d.y));
}
vec3 studio(vec3 r){
  vec2 p = r.xy / max(.12, 1. + r.z);
  float y = r.y * .5 + .5;
  vec3 lo = mix(vec3(.20, .42, .58), vec3(.010, .040, .085), uDark);
  vec3 hi = mix(vec3(.93, .98, 1.), vec3(.060, .200, .300), uDark);
  vec3 c = mix(lo, hi, smoothstep(.12, .95, y));
  c += vec3(1., .99, .97) * card(p, vec2(-.52, .66), vec2(.42, .17), -.35, .045) * mix(1.5, 1.35, uDark);
  c += vec3(.80, .97, 1.) * card(p, vec2(.86, .18), vec2(.055, .62), .16, .03) * mix(1.4, 1.25, uDark);
  c += vec3(.45, .95, .95) * card(p, vec2(.18, -.82), vec2(.60, .06), .08, .05) * mix(.8, .7, uDark);
  c += vec3(.66, .72, 1.) * card(p, vec2(-1.15, -.10), vec2(.10, .36), -.1, .06) * mix(.7, .8, uDark);
  return c;
}
void main(){
  bool top = vMisc.x > .5; bool back = vMisc.y > .5; float seed = vMisc.z;
  vec3 V = normalize(vec3(0., 0., ${CAM.toFixed(1)}) - vPos);
  vec3 N = normalize(vNor); if (dot(N, V) < 0.) N = -N;
  float d = min(vEdge.x, min(vEdge.y, vEdge.z));
  float b = 0.;
  if (top){
    b = 1. - smoothstep(0., uBevel, d);
    vec2 g = vec2(dFdx(d), dFdy(d)); float gn = length(g);
    if (gn > 1e-5) N = normalize(N - vec3(g / gn * b * .95, 0.));
    N = normalize(N + .055 * vec3(sn(vPos.xy * .0065 + seed * 9.), sn(vPos.xy * .0065 + 40. + seed * 5.), 0.));
  }
  float nv = clamp(dot(N, V), 0., 1.);
  float F = .045 + .955 * pow(1. - nv, 4.2);
  vec3 R = reflect(-V, N);
  vec3 env = studio(R);

  /* 굴절 — 색마다 조금씩 다르게 꺾어 프리즘처럼 */
  vec2 k = -N.xy * vec2(uRes.y / uRes.x, 1.) * (.055 + .075 * (1. - nv));
  float lod = back ? 3.2 : .9;
  vec3 bg = vec3(textureLod(uBack, vScr + k * .88, lod).r, textureLod(uBack, vScr + k, lod).g, textureLod(uBack, vScr + k * 1.14, lod).b);

  float lum = dot(vCol, vec3(.3, .59, .11));
  float dens = mix(.985, .84, smoothstep(.12, .75, lum));
  vec3 glass = bg * mix(vec3(1.), vCol * mix(1.12, 1.05, lum), dens);
  /* 심해에서는 스스로 옅게 빛난다 */
  glass = mix(glass, vCol * (.16 + .34 * pow(1. - nv, 1.4)) + bg * vCol * .9, uDark);

  float ph = nv * 1.9 + dot(N.xy, vec2(.55, .35)) + seed * .35 + uT * .015;
  vec3 iri = .5 + .5 * cos(6.28318 * (ph + vec3(0., .33, .67)));
  vec3 c = glass;
  c = mix(c, env, clamp(F * 1.15 + mix(.035, .10, uDark), 0., 1.));
  c += (iri - mix(.38, 0., uDark)) * mix(vec3(.95, 1., 1.), vec3(.75, .95, 1.), uDark) * (mix(.05, .055, uDark) + mix(.34, .42, uDark) * pow(1. - nv, 2.2)) * (back ? .4 : 1.);
  c += max(env - 1., 0.) * mix(.38, .55, uDark);
  c += b * mix(vec3(.42, .66, .74), vec3(.30, .72, .82), uDark) * (mix(.10, .30, uDark) + .7 * max(dot(N, normalize(vec3(-.5, .7, .5))), 0.));

  if (!top){ c = mix(bg * vCol * 1.5, env, .45) + vec3(.10, .22, .25); }

  if (top && !back){
    vec4 q = texture(uCirc, vUv);
    vec3 line = mix(mix(vec3(.12, .62, .86), vec3(.18, .74, .82), q.g), vec3(.055, .23, .47), step(1194., vUv.x * 1160. + 420.));
    float run = fract(uT * .22 + q.b * 3.7) * 1.5 - .25;
    float pulse = exp(-pow((q.g - run) * 7., 2.));
    c = mix(c, line * mix(1.05, .7, uDark), q.r * mix(.86, .55, uDark));
    c += vec3(.35, 1., .98) * q.r * (pulse * mix(.55, 2.3, uDark) + .30 * uDark) * uGlow;
  }

  /* 불씨 — 흩어진 구간에서 조각 가장자리가 붉게 식는다 */
  vec3 em = vec3(1., .26, .17);
  c = mix(c, c * vec3(.62, .46, .52) + em * (.06 + .85 * b + .55 * pow(1. - nv, 2.)) * (.55 + .45 * sin(uT * .8 + seed * 40.)), uEmber);

  float al = uAlpha * vMisc.w * (back ? mix(.55, .42, uDark) : (top ? .965 : .8));
  o = vec4(c, al);
}`;

const VS_MOTE = `#version 300 es
in vec4 s; uniform float uT, uScroll, uSize; uniform vec2 uView, uPar; out float vA; out float vS;
void main(){
  float z = .35 + s.z * .9;
  vec2 p = vec2(s.x + sin(uT * .10 * (1. + s.w) + s.x * 40.) * .02, s.y + uT * .012 * (.4 + s.w) + uScroll * .55 * z);
  p = fract(p); p = p * 2.3 - 1.15; p += uPar * z * .05;
  gl_Position = vec4(p, 0., 1.);
  gl_PointSize = uSize * mix(1.6, 7.5, s.w * s.w * s.z);
  vA = (.35 + .65 * abs(sin(uT * (.35 + s.w) + s.x * 90.))) * smoothstep(1.12, .8, abs(p.x)) * smoothstep(1.12, .8, abs(p.y));
  vS = s.w;
}`;
const FS_MOTE = `#version 300 es
precision mediump float; in float vA; in float vS; out vec4 o; uniform vec3 uCol; uniform float uI;
void main(){ float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., .0, d); a = a * a * .75 + smoothstep(.35, .0, d) * .6; o = vec4(uCol, a * vA * uI); }`;

/* ============================================================
   작은 GL 도구
   ============================================================ */
function program(gl, vs, fs) {
  const mk = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, vs));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(gl.getProgramInfoLog(p));
  const u = {};
  const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
  for (let i = 0; i < n; i++) {
    const name = gl.getActiveUniform(p, i).name.replace(/\[0\]$/, '');
    u[name] = gl.getUniformLocation(p, name);
  }
  return { p, u };
}

function target(gl, w, h, { internal, format, type, mip = false, filter }) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, internal, w, h, 0, format, type, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : filter || gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter || gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fb = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.clearColor(0, 0, 0, 1);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { tex, fb, w, h, ok, free() { gl.deleteTexture(tex); gl.deleteFramebuffer(fb); } };
}

const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** 늘 같은 배치가 나오도록 고정 난수 */
const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

/* ============================================================
   팔레트 — 수면에서 심해까지
   ============================================================ */
export const PALETTES = {
  surface: { bg: [.949, .960, .961], a: [.780, .902, .928], b: [.846, .874, .962], c: [1, 1, 1], mix: [.80, .60, .45], caustic: .17, rays: 0, ink: [.035, .130, .270], grain: .030, glint: .42, dark: 0, mote: [1, 1, 1], moteI: .55 },
  shallow: { bg: [.042, .225, .370], a: [.060, .390, .530], b: [.040, .140, .360], c: [.70, .98, 1], mix: [.85, .78, .30], caustic: .07, rays: .22, ink: [.965, .985, 1], grain: .038, glint: .24, dark: .82, mote: [.9, 1, 1], moteI: .6 },
  deep: { bg: [.014, .032, .066], a: [.014, .105, .175], b: [.030, .060, .190], c: [.16, .62, .74], mix: [.85, .75, .22], caustic: 0, rays: .055, ink: [.92, .965, .985], grain: .040, glint: .16, dark: 1, mote: [.55, .95, 1], moteI: .75 },
  abyss: { bg: [.010, .014, .028], a: [.058, .018, .034], b: [.012, .028, .062], c: [.62, .15, .10], mix: [.80, .70, .16], caustic: 0, rays: 0, ink: [.95, .95, .96], grain: .045, glint: .10, dark: 1, mote: [1, .55, .42], moteI: .45 },
  rise: { bg: [.080, .250, .420], a: [.120, .480, .620], b: [.110, .220, .520], c: [.75, 1, 1], mix: [.90, .80, .35], caustic: .10, rays: .30, ink: [.965, .985, 1], grain: .038, glint: .25, dark: .7, mote: [.85, 1, 1], moteI: .8 },
  day: { bg: [.957, .966, .970], a: [.866, .932, .948], b: [.892, .910, .974], c: [1, 1, 1], mix: [.66, .56, .40], caustic: .04, rays: 0, ink: [.035, .130, .270], grain: .026, glint: .30, dark: 0, mote: [1, 1, 1], moteI: .35 },
  dawn: { bg: [.953, .961, .967], a: [.760, .896, .936], b: [.986, .894, .848], c: [1, 1, 1], mix: [.78, .50, .45], caustic: .14, rays: 0, ink: [.035, .130, .270], grain: .030, glint: .42, dark: 0, mote: [1, 1, 1], moteI: .6 },
  night: { bg: [.028, .056, .100], a: [.030, .140, .215], b: [.055, .085, .245], c: [.30, .78, .88], mix: [.80, .70, .20], caustic: .03, rays: .05, ink: [.94, .975, .99], grain: .036, glint: .18, dark: 1, mote: [.7, .95, 1], moteI: .5 },
};
const PAL_KEYS = Object.keys(PALETTES.surface);
export function mixPalette(a, b, t, out = {}) {
  for (const k of PAL_KEYS) {
    const x = a[k], y = b[k];
    if (Array.isArray(x)) { const v = out[k] || (out[k] = []); for (let i = 0; i < x.length; i++) v[i] = x[i] + (y[i] - x[i]) * t; }
    else out[k] = x + (y - x) * t;
  }
  return out;
}

/* ============================================================
   본체
   ============================================================ */
export function createOcean(canvas, { reduced = false } = {}) {
  let gl;
  try {
    gl = canvas.getContext('webgl2', { antialias: true, alpha: false, depth: true, stencil: false, powerPreference: 'high-performance' });
  } catch { gl = null; }
  if (!gl) return null;

  const canFloat = !!(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'));

  const st = {
    w: 1, h: 1, scale: 1, maxDpr: 1.75, t: 0, scroll: 0,
    pal: mixPalette(PALETTES.surface, PALETTES.surface, 0),
    whale: { x: 0, y: 0, size: 700, yaw: 0, pitch: 0, roll: 0, explode: 0, alpha: 0, swim: 1, ember: 0, glow: 1, spread: 1, react: 1 },
    ptr: { x: 0, y: 0, tx: 0, ty: 0, i: 0, ti: 0, lx: null, ly: null },
    lost: false,
  };

  let P = {}, quad, whaleBuf, whaleVao, moteVao, moteCount = 0;
  let field, rip = [], back, circTex;
  let shards = [], vData, order;
  const drops = new Float32Array(24);
  let dropN = 0, ripAcc = 0;

  /* ---------- 회로선 텍스처: r=선, g=길 위 위치, b=선 번호 ----------
     외곽선이 깨지지 않게 선 모양(한 번에 그린 획)과 위치 값(넓게 칠한 띠)을 따로 그려 합친다 */
  function circuitTexture() {
    const S = 1.5, W = 1160 * S, H = 700 * S;
    const layer = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.setTransform(S, 0, 0, S, -420 * S, -450 * S); return x; };
    const m = layer(), x = layer();
    m.lineWidth = 9.5; m.lineJoin = 'round'; m.strokeStyle = '#fff';
    x.lineCap = 'round'; x.lineWidth = 22;
    CIRCUITS.forEach((ci, id) => {
      const seg = []; let L = 0;
      for (let i = 1; i < ci.pts.length; i++) {
        const l = Math.hypot(ci.pts[i][0] - ci.pts[i - 1][0], ci.pts[i][1] - ci.pts[i - 1][1]);
        seg.push([ci.pts[i - 1], ci.pts[i], L, l]); L += l;
      }
      const col = (g) => `rgb(255,${Math.round(g * 255)},${id * 36})`;
      for (const [a, b, s, l] of seg) {
        const n = Math.max(1, Math.ceil(l / 3));
        for (let i = 0; i < n; i++) {
          const p = i / n, q = (i + 1) / n;
          x.strokeStyle = col((s + l * p) / L); x.beginPath();
          x.moveTo(a[0] + (b[0] - a[0]) * p, a[1] + (b[1] - a[1]) * p);
          x.lineTo(a[0] + (b[0] - a[0]) * q, a[1] + (b[1] - a[1]) * q); x.stroke();
        }
      }
      const [nx, ny] = ci.node;
      x.fillStyle = col(1); x.beginPath(); x.arc(nx, ny, 24, 0, 7); x.fill();
      m.beginPath(); ci.pts.forEach(([a, b], i) => (i ? m.lineTo(a, b) : m.moveTo(a, b))); m.stroke();
      m.fillStyle = '#000'; m.beginPath(); m.arc(nx, ny, 12, 0, 7); m.fill();
      m.beginPath(); m.arc(nx, ny, 11.5, 0, 7); m.stroke();
    });
    const out = x.getImageData(0, 0, W, H), mask = m.getImageData(0, 0, W, H).data;
    for (let i = 0; i < mask.length; i += 4) out.data[i] = mask[i];
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, out);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  /* ---------- 조각을 프리즘으로: 윗면 1 + 옆면 3 ---------- */
  function setupShards() {
    const r = rng(20260521);
    shards = buildShards().map((s, i) => {
      const e = [0, 1, 2].map((k) => {
        const a = s.tri[(k + 1) % 3], b = s.tri[(k + 2) % 3], p = s.tri[k];
        const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = p[0] - a[0], py = p[1] - a[1], pz = p[2] - a[2];
        const cx = by * pz - bz * py, cy = bz * px - bx * pz, cz = bx * py - by * px;
        return Math.hypot(cx, cy, cz) / (Math.hypot(bx, by, bz) || 1);
      });
      const u = r() * 2 - 1, th = r() * 6.2832, q = Math.sqrt(1 - u * u);
      return {
        ...s, e, seed: r(), delay: r(),
        ax: [q * Math.cos(th), q * Math.sin(th), u],
        sx: r() * 2 - 1, sy: r() * 2 - 1, sz: r(), spin: (r() - .5) * 1.4, ang: (r() - .5) * 7,
        off: 0, vel: 0, tilt: 0, tv: 0, tx: 0, ty: 0, key: 0,
      };
    });
    order = shards.map((_, i) => i);
    vData = new Float32Array(shards.length * 21 * 18);
  }

  function init() {
    P = {
      field: program(gl, VS_QUAD, FS_FIELD), ripple: canFloat ? program(gl, VS_QUAD, FS_RIPPLE) : null,
      back: program(gl, VS_QUAD, FS_BACK), copy: program(gl, VS_QUAD, FS_COPY),
      whale: program(gl, VS_WHALE, FS_WHALE), mote: program(gl, VS_MOTE, FS_MOTE),
    };
    quad = gl.createVertexArray();
    gl.bindVertexArray(quad);
    const qb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, qb);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    for (const k of ['field', 'ripple', 'back', 'copy']) {
      if (!P[k]) continue;
      const l = gl.getAttribLocation(P[k].p, 'p');
      gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 2, gl.FLOAT, false, 0, 0);
    }
    setupShards();
    whaleVao = gl.createVertexArray();
    gl.bindVertexArray(whaleVao);
    whaleBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, whaleBuf);
    gl.bufferData(gl.ARRAY_BUFFER, vData.byteLength, gl.DYNAMIC_DRAW);
    let o = 0;
    for (const [n, c] of [['aPos', 3], ['aNor', 3], ['aCol', 3], ['aEdge', 3], ['aUv', 2], ['aMisc', 4]]) {
      const l = gl.getAttribLocation(P.whale.p, n);
      if (l >= 0) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, c, gl.FLOAT, false, 72, o); }
      o += c * 4;
    }
    const r = rng(77); moteCount = 80;
    const m = new Float32Array(moteCount * 4).map(() => r());
    moteVao = gl.createVertexArray();
    gl.bindVertexArray(moteVao);
    const mb = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, mb);
    gl.bufferData(gl.ARRAY_BUFFER, m, gl.STATIC_DRAW);
    const ml = gl.getAttribLocation(P.mote.p, 's');
    gl.enableVertexAttribArray(ml); gl.vertexAttribPointer(ml, 4, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);

    circTex = circuitTexture();
  }

  function resize() {
    const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
    const px = Math.min(window.devicePixelRatio || 1, st.maxDpr) * st.scale;
    const W = Math.round(w * px), H = Math.round(h * px);
    if (canvas.width === W && canvas.height === H && back) return;
    st.w = w; st.h = h; canvas.width = W; canvas.height = H;
    field?.free(); back?.free(); rip.forEach((r) => r.free());
    const half = { internal: gl.RGBA16F, format: gl.RGBA, type: gl.HALF_FLOAT };
    const byte = { internal: gl.RGBA8, format: gl.RGBA, type: gl.UNSIGNED_BYTE };
    const fw = 352, fh = Math.max(64, Math.round((fw * h) / w));
    field = target(gl, fw, Math.min(fh, 760), canFloat ? half : byte);
    if (canFloat && !field.ok) { field.free(); field = target(gl, fw, Math.min(fh, 760), byte); }
    const rw = Math.min(400, Math.round(w / 4)), rh = Math.round((rw * h) / w);
    rip = canFloat ? [target(gl, rw, rh, half), target(gl, rw, rh, half)] : [];
    if (rip.length && !rip[0].ok) { rip.forEach((r) => r.free()); rip = []; }
    back = target(gl, W, H, { ...byte, mip: true });
  }

  /* ---------- 물방울 (화면 px 좌표) ---------- */
  function drop(x, y, radius = 26, power = .12) {
    if (!rip.length || dropN >= 6) return;
    drops.set([x / st.w, 1 - y / st.h, radius / st.h, power], dropN * 4);
    dropN++;
  }
  function pointer(x, y) {
    const p = st.ptr;
    p.tx = x; p.ty = y; p.ti = 1;
    if (p.lx == null) { p.lx = x; p.ly = y; p.x = x; p.y = y; }
    const d = Math.hypot(x - p.lx, y - p.ly);
    if (d > 7) { drop(x, y, 26 + Math.min(d, 60) * .2, Math.min(.016 + d * .0007, .052)); p.lx = x; p.ly = y; }
  }
  function pointerLeave() { st.ptr.ti = 0; st.ptr.lx = null; }

  /* ---------- 고래 정점 갱신 ---------- */
  function buildWhale(dt) {
    const w = st.whale, k = w.size / LENGTH, t = st.t;
    const cy = Math.cos(w.yaw), sy = Math.sin(w.yaw), cp = Math.cos(w.pitch), sp = Math.sin(w.pitch), cr = Math.cos(w.roll), sr = Math.sin(w.roll);
    const R = [
      cr * cy - sr * sp * sy, -sr * cp, cr * sy + sr * sp * cy,
      sr * cy + cr * sp * sy, cr * cp, sr * sy - cr * sp * cy,
      -cp * sy, sp, cp * cy,
    ];
    const rot = (x, y, z) => [R[0] * x + R[1] * y + R[2] * z, R[3] * x + R[4] * y + R[5] * z, R[6] * x + R[7] * y + R[8] * z];
    const px = st.ptr.x - st.w / 2, py = st.h / 2 - st.ptr.y;
    const reach = Math.max(90, w.size * .17), react = st.ptr.i * w.react;
    const sw = w.swim;

    /* 유영 — 꼬리로 갈수록 크게 위아래로 */
    const bend = (p) => {
      const s = clamp((330 - p[0]) / 900, 0, 1);
      const a = s * s * 62 * sw;
      const ph = t * 1.55 + p[0] * .0042;
      return [p[0], p[1] + Math.sin(ph) * a + Math.sin(t * .8) * 6 * sw, p[2]];
    };
    const flap = Math.sin(t * .95) * .20 * sw;

    for (const s of shards) {
      const loc = s.tri.map((p) => {
        let [x, y, z] = p;
        if (s.group === 'fin') { const dy = y + 75, a = flap; z += Math.max(0, -dy) * a * 1.5; y += Math.max(0, -dy) * Math.abs(a) * .35; x += Math.max(0, -dy) * a * .25; }
        if (s.group === 'finFar') { const dy = y + 180; z += Math.min(0, dy) * flap * .9; }
        return bend([x, y, z]);
      });
      const c = [0, 1, 2].map((a) => (loc[0][a] + loc[1][a] + loc[2][a]) / 3);
      const ex = sstep(s.delay * .45, s.delay * .45 + .55, w.explode);
      let C = rot(c[0] * k, c[1] * k, c[2] * k);
      C = [C[0] + w.x, C[1] + w.y, C[2]];
      if (ex > 0) {
        const dr = Math.sin(t * .22 + s.seed * 20) * 26, dq = Math.cos(t * .18 + s.seed * 31) * 30;
        const X = s.sx * st.w * .62 * w.spread + dr, Y = s.sy * st.h * .62 * w.spread + dq, Z = -720 + s.sz * 1500;
        const arc = Math.sin(ex * Math.PI) * 140 * (s.seed - .5);
        C = [C[0] + (X - C[0]) * ex + arc, C[1] + (Y - C[1]) * ex + arc * .6, C[2] + (Z - C[2]) * ex];
      }
      /* 커서가 지나간 자리의 조각이 물러났다 돌아온다 */
      const per = CAM / (CAM - C[2]);
      const dx = C[0] * per - px, dy = C[1] * per - py, d = Math.hypot(dx, dy) || 1;
      const f = react * Math.exp(-(d * d) / (reach * reach));
      s.vel += ((f * 20 - s.off) * 90 - s.vel * 9.5) * dt; s.off += s.vel * dt;
      s.tv += ((f * .22 - s.tilt) * 80 - s.tv * 8.5) * dt; s.tilt += s.tv * dt;
      s.tx += (dy / d - s.tx) * .12; s.ty += (-dx / d - s.ty) * .12;

      let N = rot(s.n[0], s.n[1], s.n[2]);
      C[0] += N[0] * s.off * (1 - ex * .4); C[1] += N[1] * s.off; C[2] += N[2] * s.off + s.off * ex * 2;

      /* 조각 자체의 회전: 흩어질 때의 회전 + 커서에 밀린 기울기 */
      const spin = ex * (s.ang + t * s.spin * .35);
      const ca = Math.cos(spin), sa = Math.sin(spin), [ux, uy, uz] = s.ax;
      const tl = s.tilt, ct = Math.cos(tl), sT = Math.sin(tl), vx = s.tx, vy = s.ty;
      const turn = (v) => {
        let [x, y, z] = v;
        if (spin) {
          const dt_ = (ux * x + uy * y + uz * z) * (1 - ca);
          const a = x * ca + (uy * z - uz * y) * sa + ux * dt_, b = y * ca + (uz * x - ux * z) * sa + uy * dt_, c2 = z * ca + (ux * y - uy * x) * sa + uz * dt_;
          x = a; y = b; z = c2;
        }
        const e2 = (vx * x + vy * y) * (1 - ct);
        return [x * ct + vy * z * sT + vx * e2, y * ct - vx * z * sT + vy * e2, z * ct + (vx * y - vy * x) * sT];
      };
      const gap = .985, scl = 1 + ex * .15;
      const top = loc.map((p) => { const q = turn(rot((p[0] - c[0]) * k * gap * scl, (p[1] - c[1]) * k * gap * scl, (p[2] - c[2]) * k * gap * scl)); return [q[0] + C[0], q[1] + C[1], q[2] + C[2]]; });
      N = turn(N);
      s.top = top; s.N = N; s.key = C[2]; s.k = k * scl;
    }
    order.sort((a, b) => shards[a].key - shards[b].key);

    let o = 0;
    const put = (p, n, col, e0, e1, e2, uv, a, b, c, d) => {
      vData[o] = p[0]; vData[o + 1] = p[1]; vData[o + 2] = p[2];
      vData[o + 3] = n[0]; vData[o + 4] = n[1]; vData[o + 5] = n[2];
      vData[o + 6] = col[0]; vData[o + 7] = col[1]; vData[o + 8] = col[2];
      vData[o + 9] = e0; vData[o + 10] = e1; vData[o + 11] = e2;
      vData[o + 12] = (uv[0] - 420) / 1160; vData[o + 13] = (uv[1] - 450) / 700;
      vData[o + 14] = a; vData[o + 15] = b; vData[o + 16] = c; vData[o + 17] = d;
      o += 18;
    };
    for (const i of order) {
      const s = shards[i], [A, B, D] = s.top, n = s.N, bk = s.back ? 1 : 0, e = s.e, kk = s.k;
      const th = THICK * kk;
      const low = [A, B, D].map((p) => [p[0] - n[0] * th, p[1] - n[1] * th, p[2] - n[2] * th]);
      const tops = [A, B, D];
      for (let j = 0; j < 3; j++) {
        const a = tops[j], b = tops[(j + 1) % 3], a2 = low[j], b2 = low[(j + 1) % 3];
        const ex = b[0] - a[0], ey = b[1] - a[1], ez = b[2] - a[2], l = Math.hypot(ex, ey, ez) || 1;
        const sn = [(ey * n[2] - ez * n[1]) / l, (ez * n[0] - ex * n[2]) / l, (ex * n[1] - ey * n[0]) / l];
        const u = s.uv[j];
        put(a, sn, s.col, 9, 9, 9, u, 0, bk, s.seed, 1); put(a2, sn, s.col, 9, 9, 9, u, 0, bk, s.seed, 1); put(b, sn, s.col, 9, 9, 9, u, 0, bk, s.seed, 1);
        put(b, sn, s.col, 9, 9, 9, u, 0, bk, s.seed, 1); put(a2, sn, s.col, 9, 9, 9, u, 0, bk, s.seed, 1); put(b2, sn, s.col, 9, 9, 9, u, 0, bk, s.seed, 1);
      }
      put(A, n, s.col, e[0] * kk, 0, 0, s.uv[0], 1, bk, s.seed, 1);
      put(B, n, s.col, 0, e[1] * kk, 0, s.uv[1], 1, bk, s.seed, 1);
      put(D, n, s.col, 0, 0, e[2] * kk, s.uv[2], 1, bk, s.seed, 1);
    }
    return o / 18;
  }

  const use = (q) => { gl.useProgram(q.p); return q.u; };
  const bind = (unit, tex, loc) => { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(loc, unit); };
  const tri = () => gl.drawArrays(gl.TRIANGLES, 0, 3);

  /* ---------- 한 프레임 ---------- */
  function frame(dt) {
    if (st.lost || !back) return;
    dt = Math.min(dt, .05);
    st.t += dt;
    const { pal, ptr, whale } = st, W = canvas.width, H = canvas.height, asp = st.w / st.h;
    const f = 1 - Math.exp(-dt * 6);
    ptr.x += (ptr.tx - ptr.x) * f; ptr.y += (ptr.ty - ptr.y) * f; ptr.i += (ptr.ti - ptr.i) * (1 - Math.exp(-dt * 3));
    gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
    gl.bindVertexArray(quad);

    /* 1. 빛의 장 */
    let u = use(P.field);
    gl.bindFramebuffer(gl.FRAMEBUFFER, field.fb); gl.viewport(0, 0, field.w, field.h);
    gl.uniform1f(u.uT, st.t); gl.uniform1f(u.uAspect, asp); gl.uniform1f(u.uScroll, st.scroll);
    gl.uniform1f(u.uCaustic, pal.caustic); gl.uniform1f(u.uRays, pal.rays); gl.uniform1f(u.uPtrI, ptr.i);
    gl.uniform2f(u.uPtr, ptr.x / st.w - .5, .5 - ptr.y / st.h);
    gl.uniform3fv(u.uBg, pal.bg); gl.uniform3fv(u.uA, pal.a); gl.uniform3fv(u.uB, pal.b); gl.uniform3fv(u.uC, pal.c); gl.uniform3fv(u.uMix, pal.mix);
    tri();

    /* 2. 물결 — 화면 주사율과 무관하게 초당 60번 */
    if (rip.length) {
      ripAcc = Math.min(ripAcc + dt, .05);
      while (ripAcc >= 1 / 60) {
        ripAcc -= 1 / 60;
        u = use(P.ripple);
        gl.bindFramebuffer(gl.FRAMEBUFFER, rip[1].fb); gl.viewport(0, 0, rip[1].w, rip[1].h);
        bind(0, rip[0].tex, u.uPrev);
        gl.uniform2f(u.uPx, 1 / rip[0].w, 1 / rip[0].h); gl.uniform1f(u.uAspect, asp); gl.uniform1f(u.uDamp, .982);
        gl.uniform4fv(u.uDrop, drops);
        tri();
        rip.reverse(); drops.fill(0); dropN = 0;
      }
    }

    /* 3. 배경 */
    const showWhale = whale.alpha > .004;
    const viaTexture = showWhale;
    u = use(P.back);
    gl.bindFramebuffer(gl.FRAMEBUFFER, viaTexture ? back.fb : null); gl.viewport(0, 0, W, H);
    bind(0, field.tex, u.uField); bind(1, rip.length ? rip[0].tex : field.tex, u.uRip);
    gl.uniform1f(u.uRipOn, rip.length ? 1 : 0);
    gl.uniform2f(u.uRipPx, rip.length ? 1 / rip[0].w : 0, rip.length ? 1 / rip[0].h : 0);
    gl.uniform1f(u.uGrain, pal.grain); gl.uniform1f(u.uGlint, pal.glint);
    gl.uniform1f(u.uSeed, reduced ? 1 : (st.t * 61) % 97);
    gl.uniform3fv(u.uInk, pal.ink); gl.uniform3fv(u.uC, pal.c);
    const sh = showWhale ? whale.alpha * (1 - whale.explode) * (1 - pal.dark) * .5 : 0;
    gl.uniform1f(u.uShadowI, sh);
    gl.uniform4f(u.uShadow, .5 + whale.x / st.w, .5 + (whale.y - whale.size * .30) / st.h, (whale.size * .46) / st.w, (whale.size * .115) / st.h);
    tri();

    if (viaTexture) {
      gl.bindTexture(gl.TEXTURE_2D, back.tex); gl.generateMipmap(gl.TEXTURE_2D);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H);
      u = use(P.copy); bind(0, back.tex, u.uTex); tri();
    }

    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE);

    /* 4. 고래 */
    if (showWhale) {
      const n = buildWhale(dt);
      gl.bindVertexArray(whaleVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, whaleBuf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, vData);
      u = use(P.whale);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.clear(gl.DEPTH_BUFFER_BIT);
      bind(0, back.tex, u.uBack); bind(1, circTex, u.uCirc);
      gl.uniform2f(u.uView, st.w, st.h); gl.uniform2f(u.uRes, W, H); gl.uniform1f(u.uT, st.t);
      gl.uniform1f(u.uDark, pal.dark); gl.uniform1f(u.uEmber, whale.ember); gl.uniform1f(u.uAlpha, whale.alpha);
      gl.uniform1f(u.uBevel, clamp(whale.size * .0056, 1.8, 6)); gl.uniform1f(u.uGlow, whale.glow);
      gl.drawArrays(gl.TRIANGLES, 0, n);
      gl.disable(gl.DEPTH_TEST);
    }

    /* 5. 부유물 */
    if (pal.moteI > .01) {
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
      gl.bindVertexArray(moteVao);
      u = use(P.mote);
      gl.uniform1f(u.uT, st.t); gl.uniform1f(u.uScroll, st.scroll); gl.uniform1f(u.uSize, W / st.w);
      gl.uniform2f(u.uPar, (ptr.x / st.w - .5) * ptr.i, (.5 - ptr.y / st.h) * ptr.i);
      gl.uniform3fv(u.uCol, pal.mote); gl.uniform1f(u.uI, pal.moteI);
      gl.drawArrays(gl.POINTS, 0, moteCount);
    }
    gl.bindVertexArray(null);
  }

  /* ---------- 고래 화면상 상자 — 커서 판정·레이아웃용 ---------- */
  function whaleBox() {
    const w = st.whale;
    return { x: st.w / 2 + w.x - w.size / 2, y: st.h / 2 - w.y - w.size * .3, w: w.size, h: w.size * .6 };
  }

  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); st.lost = true; });
  canvas.addEventListener('webglcontextrestored', () => {
    field = back = null; rip = [];
    init(); resize(); st.lost = false;
    canvas.dispatchEvent(new CustomEvent('ocean:restored'));
  });

  try { init(); resize(); } catch (e) { console.warn('[ocean] 초기화 실패 — CSS 배경으로 대체', e?.message); return null; }
  return { state: st, frame, resize, drop, pointer, pointerLeave, whaleBox, gl, center: CENTER };
}
