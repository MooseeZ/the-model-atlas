// Original procedural surfaces and deep-space haze. WebGL 1 / GLSL ES 1.00.
globalThis.CELESTIAL_SHADERS = {
  sphereVertex: `
attribute vec3 aPosition;
uniform mat4 uMvp;
varying vec3 vSurface;

void main() {
  vSurface = aPosition;
  gl_Position = uMvp * vec4(aPosition, 1.0);
}
`,

  sphereFragment: `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec3 vSurface;
uniform vec3 uColor;
uniform vec3 uLight;
uniform vec3 uView;
uniform float uType;
uniform float uTime;
uniform float uSeed;
uniform float uCool;
uniform float uPhase;
uniform float uMotion;

float hash3(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z);
}

float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  vec3 s = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), s.x),
        mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), s.x), s.y),
    mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), s.x),
        mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), s.x), s.y), s.z);
}

float turbulence(vec3 p) {
  return noise3(p) * 0.51
       + noise3(p * 2.07 + vec3(7.0, -5.0, 2.0)) * 0.27
       + noise3(p * 4.09 + vec3(-3.4, 1.0, -6.0)) * 0.14
       + noise3(p * 8.27 + vec3(1.0, 4.0, 3.0)) * 0.08;
}

vec3 safeDirection(vec3 value, vec3 fallback) {
  return dot(value, value) > 0.0001 ? normalize(value) : fallback;
}

void main() {
  vec3 normal = normalize(vSurface);
  vec3 eye = safeDirection(uView, vec3(0.0, 0.0, 1.0));
  vec3 light = safeDirection(uLight, normalize(vec3(-0.7, 0.45, 0.4)));
  vec3 palette = clamp(uColor, 0.0, 1.0);
  vec3 axis = normalize(vec3(0.23, 0.95, -0.23));
  float latitude = dot(normal, axis);
  float motion = uTime * (uType > 0.5 && uType < 1.5 ? 0.036 : 0.011);
  float c = cos(motion);
  float s = sin(motion);
  vec3 globe = vec3(c * normal.x - s * normal.z, normal.y, s * normal.x + c * normal.z);
  vec3 seed = fract(vec3(0.381, 0.731, 0.218) * uSeed) * 22.1;
  vec3 p = globe + seed;
  float horizon = max(0.0, dot(normal, eye));
  float edge = pow(1.0 - horizon, 3.2);
  float ndl = dot(normal, light);

  if (uType > 0.5 && uType < 1.5) {
    float currents = turbulence(globe * 6.1 + seed);
    float fine = turbulence(p * 37.0 + currents * 0.6);
    float cells = smoothstep(0.23, 0.76, fine);
    float knots = pow(max(0.0, 1.0 - abs(currents - 0.53) * 3.0), 7.0);
    float density = clamp(0.26 + 0.51 * cells + 0.27 * knots + 0.09 * currents, 0.0, 1.0);
    vec3 ember = mix(vec3(0.31, 0.076, 0.022), palette * 0.62, 0.30);
    vec3 photosphere = mix(ember, mix(palette, vec3(1.0, 0.86, 0.57), 0.55), density);
    vec3 coolLight=mix(palette,vec3(.91,.99,1.),.66);
    photosphere=mix(photosphere,mix(palette*.26,coolLight,density),uCool);
    photosphere *= 0.52 + horizon * 0.48;
    photosphere += mix(palette, vec3(1.0, 0.54, 0.22), 0.44) * edge * 0.12;
    float breath = .5 + .5*sin(uTime * (.32 + uPhase * .17) + uPhase * 37.3);
    photosphere *= mix(1.0, mix(.69, 1.0, breath), uMotion);
    gl_FragColor = vec4(photosphere, 1.0);
    return;
  }

  float day = smoothstep(-0.11, 0.92, ndl);
  float terminator = smoothstep(-0.21, 0.49, ndl);
  float basin = turbulence(p * 3.05);
  float erosion = turbulence(p * 13.0 + basin * 2.0);
  float grain = noise3(p * 103.0);
  float faults = 1.0 - abs(2.0 * noise3(p * 31.0 + erosion * 2.5) - 1.0);
  vec3 mineral = mix(palette * 0.28 + vec3(0.034, 0.041, 0.052),
                     mix(vec3(0.52, 0.48, 0.42), palette, 0.55),
                     smoothstep(0.32, 0.74, basin));
  mineral *= 0.68 + 0.51 * erosion + 0.17 * grain + 0.098 * pow(faults, 6.0);

  if (uType > 1.5) {
    float streak = turbulence(vec3(p.x * 10.0, p.y * 38.0, p.z * 10.0));
    float ripple = turbulence(p * 6.7) * 4.4 + streak * 1.3;
    float belts = 0.51 + 0.29 * sin(latitude * 34.0 + ripple) + 0.14 * sin(latitude * 68.0 + ripple * 1.4);
    mineral = mix(palette * 0.37 + vec3(0.043, 0.034, 0.036),
                  mix(palette, vec3(0.77, 0.75, 0.71), 0.41) * 0.87, clamp(belts, 0.0, 1.0));
    mineral *= 0.77 + 0.26 * streak;
  }

  vec3 atmospheric = mix(vec3(0.20, 0.34, 0.58), palette, 0.61);
  vec3 dark = mineral * vec3(0.077, 0.10, 0.15);
  vec3 reflected = mineral * (0.25 + 0.79 * day) * mix(vec3(0.95, 0.63, 0.43), vec3(1.0, 0.93, 0.87), day);
  vec3 rim = atmospheric * edge * (0.065 + 0.52 * terminator);
  gl_FragColor = vec4(clamp(dark + reflected * terminator + rim, 0.0, 1.0), 1.0);
}
`,

  nebulaVertex: `
attribute vec2 aPosition;
void main() {
  gl_Position = vec4(aPosition, 0.0, 1.0);
}
`,

  nebulaFragment: `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 uResolution;
uniform float uTime;
uniform float uMotion;
uniform vec2 uLook;
uniform float uCloseness;
uniform vec3 uColor;
uniform vec3 uNucleus;

float hash2(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float noise2(vec2 p) {
  vec2 cell = floor(p);
  vec2 f = fract(p);
  vec2 t = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(cell), hash2(cell + vec2(1.0, 0.0)), t.x),
             mix(hash2(cell + vec2(0.0, 1.0)), hash2(cell + vec2(1.0, 1.0)), t.x), t.y);
}

float dust(vec2 p) {
  mat2 basis = mat2(0.80, -0.60, 0.60, 0.80);
  float accumulation = 0.52 * noise2(p);
  p = basis * p * 2.03 + vec2(-0.7, 3.3);
  accumulation += 0.26 * noise2(p);
  p = basis * p * 2.1 - vec2(2.2, -4.7);
  accumulation += 0.14 * noise2(p);
  p = basis * p * 2.16;
  return accumulation + 0.08 * noise2(p);
}

void main() {
  vec2 resolution = max(uResolution, vec2(1.0));
  vec2 screen = (gl_FragCoord.xy * 2.0 - resolution) / resolution.y;
  float reach = clamp(uCloseness, 0.0, 1.0);
  // Two slowly shifting angular fields sit at different apparent distances.
  vec2 gaze = sin(uLook * vec2(0.8, 1.2)) * vec2(0.47, 0.22);
  vec2 wide = screen * vec2(1.10, 1.34) + gaze;
  vec2 distant = wide + vec2(-0.18, 0.13);
  vec2 p = mat2(0.92, 0.39, -0.39, 0.92) * distant;
  float folds = dust(p * 2.28 + vec2(3.4, 6.7));
  float crosswind = noise2(p * 2.3 + vec2(-5.1, 1.8));
  float lane = p.y * 1.22 - p.x * 0.30 + (folds - 0.48) * 0.7;
  float band = exp(-lane * lane * 2.85 - (p.x - 0.33) * (p.x - 0.33) * 0.50);
  float thread = dust(p * vec2(3.8, 7.0) + vec2(folds * 2.2, crosswind * 1.4));
  float emission = pow(clamp(folds * 0.58 + thread * 0.42, 0.0, 1.0), 2.1) * band;
  float cloud = pow(clamp(noise2(wide * 2.2 + vec2(7.2, -4.0) + gaze * 0.3), 0.0, 1.0), 3.1);
  cloud *= exp(-dot(wide + vec2(0.73, 0.21), wide + vec2(0.73, 0.21)) * 1.35);
  vec3 color = vec3(0.0080, 0.0108, 0.0158);
  vec3 cool = vec3(0.116, 0.142, 0.194);
  vec3 warm = vec3(0.186, 0.122, 0.100);
  vec3 tint = mix(cool, warm, smoothstep(0.38, 0.72, crosswind) * 0.63);
  tint = mix(tint, clamp(uColor, 0.0, 1.0) * 0.26, 0.20);
  float sweep = .5 + .5*sin(uTime*.30 + dot(distant,vec2(.84,-.61)) + 1.3);
  float hazeBreath = mix(1.0, mix(.51, 1.10, sweep), uMotion);
  color += tint * emission * mix(0.87, 0.55, reach) * hazeBreath;
  color += vec3(0.063, 0.067, 0.073) * cloud * hazeBreath;
  vec2 nucleus = (gl_FragCoord.xy - uNucleus.xy * resolution) / resolution.y;
  nucleus = mat2(0.93, 0.37, -0.37, 0.93) * nucleus;
  vec2 bulb = nucleus * vec2(7.6, 12.0);
  float bloom = exp(-dot(bulb,bulb) * 0.55);
  float brightCore = exp(-dot(bulb,bulb) * 4.8);
  float texture = dust(nucleus * 108.0 + vec2(2.1, 8.0));
  float laneShade = mix(.68, 1.10, smoothstep(.28, .74, texture));
  color += uNucleus.z * laneShade * (vec3(.21,.12,.059) * bloom + vec3(.44,.30,.17) * brightCore);
  float vignette = 1.0 - smoothstep(0.56, 3.4, dot(screen * vec2(0.67, 0.89), screen * vec2(0.67, 0.89))) * 0.48;
  float dither = (hash2(gl_FragCoord.xy) - 0.5) * 0.0029;
  gl_FragColor = vec4(max(vec3(0.0), color * vignette + dither), 1.0);
}
`
};
