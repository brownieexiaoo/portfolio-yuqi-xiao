import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

type ThemeMode = "dark" | "light";
type Vec3 = readonly [number, number, number];

interface DarkPaletteColors {
  core: Vec3;
  inner: Vec3;
  mid: Vec3;
  outer: Vec3;
  rim: Vec3;
  starDust: Vec3;
  hazeInner: Vec3;
  hazeOuter: Vec3;
  hazeDust: Vec3;
  hot: Vec3;
}

interface LightPaletteColors {
  core: Vec3;
  inner: Vec3;
  mid: Vec3;
  outer: Vec3;
  rim: Vec3;
  hazeInner: Vec3;
  hazeOuter: Vec3;
  hazeDust: Vec3;
}

// Muted twilight aurora palette (dark glow & light ink modes)
const DARK_COLORS: DarkPaletteColors = {
  core: [0.988, 0.965, 0.996], // #FCF6FE soft pearl-lavender core
  inner: [0.808, 0.514, 0.761], // #CE83C2 muted orchid-rose inner swirl
  mid: [0.518, 0.412, 0.804], // #8469CD twilight wisteria-violet arms
  outer: [0.278, 0.224, 0.51], // #473982 deep dusty indigo outer dust
  rim: [0.761, 0.824, 0.929], // #C2D2ED cool silver-starlight rim
  starDust: [0.165, 0.125, 0.305],
  hazeInner: [0.722, 0.451, 0.69], // #B873B0 soft mauve core mist
  hazeOuter: [0.439, 0.341, 0.729], // #7057BA smoky violet arms haze
  hazeDust: [0.028, 0.022, 0.048],
  hot: [0.992, 0.976, 1.0],
};

const LIGHT_COLORS: LightPaletteColors = {
  core: [0.408, 0.157, 0.373], // #68285F deep plum-ink core
  inner: [0.294, 0.22, 0.478], // #4B387A sculpted slate-violet arms
  mid: [0.184, 0.141, 0.329], // #2F2454 deep indigo mid/outer arms
  outer: [0.153, 0.153, 0.165], // #27272A crisp charcoal-slate stipple
  rim: [0.322, 0.322, 0.357], // #52525B refined slate mist
  hazeInner: [0.294, 0.22, 0.478], // #4B387A
  hazeOuter: [0.184, 0.141, 0.329], // #2F2454
  hazeDust: [0.153, 0.153, 0.165], // #27272A
};

function vec3ToRgbTriplet(rgb: Vec3): string {
  return `${Math.round(rgb[0] * 255)}, ${Math.round(rgb[1] * 255)}, ${Math.round(rgb[2] * 255)}`;
}

const TWO_PI = Math.PI * 2;
const DEG = Math.PI / 180;

// Viewing angle & framing constants
const DEFAULT_PITCH_RAD = 62 * DEG;
const DEFAULT_ROLL_RAD = -8 * DEG;
const MAX_PARALLAX_RAD = 6 * DEG;
const CAM_DIST = 1.94;
const FOV_Y_RAD = 45 * DEG;
const FOCAL = 1 / Math.tan(FOV_Y_RAD * 0.5);

// Galactic spiral & orbital dynamics constants
const WINDING = 3.25;
const R_SCALE = 0.13;
const ROT_SPEED = 0.105;
const PATTERN_SPEED = 0.042;
const STATIC_TIME_SEC = 4.2;

// Particle budgets (desktop vs narrow viewport < 860px)
const DESKTOP_PARTICLES = 55000;
const NARROW_PARTICLES = 24000;
const NARROW_BREAKPOINT = 860;

// Interactive physics capacities
const WAKE_SLOTS = 8;
const RIPPLE_SLOTS = 3;
const WAKE_DECAY_TAU = 0.34; // Smoothly settles within ~0.7s
const WAKE_EMIT_INTERVAL_MS = 48;
const RIPPLE_DURATION_SEC = 2.25;

// Interleaved vertex layout: 8 floats (32 bytes) per star
// [r, theta0, gz, kind, baseSize, brightness, colorSeed, twinklePhase]
const FLOATS_PER_STAR = 8;

function readTheme(): ThemeMode {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.getAttribute("data-theme") === "light"
    ? "light"
    : "dark";
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

/** Deterministic PRNG (Mulberry32) for curated, repeatable star distribution. */
function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Box-Muller normal sample with safe clamp. */
function randNormal(rng: () => number): number {
  const u1 = Math.max(1e-7, rng());
  const u2 = rng();
  return Math.sqrt(-2 * Math.log(u1)) * Math.cos(TWO_PI * u2);
}

/**
 * Compute column-major 3x3 rotation matrix R = R_roll(roll) * R_pitch(pitch) * R_yaw(yaw).
 * Local galactic disc lies on z = 0 (XY plane); bottom (-y) tilts toward +z (near camera).
 */
function buildRotationMatrix(
  out: Float32Array,
  yaw: number,
  pitch: number,
  roll: number
): void {
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const cosR = Math.cos(roll);
  const sinR = Math.sin(roll);

  const transformBasis = (x: number, y: number, z: number, colOffset: number) => {
    const x1 = x * cosY + z * sinY;
    const y1 = y;
    const z1 = -x * sinY + z * cosY;

    const x2 = x1;
    const y2 = y1 * cosP + z1 * sinP;
    const z2 = -y1 * sinP + z1 * cosP;

    out[colOffset] = x2 * cosR - y2 * sinR;
    out[colOffset + 1] = x2 * sinR + y2 * cosR;
    out[colOffset + 2] = z2;
  };

  transformBasis(1, 0, 0, 0);
  transformBasis(0, 1, 0, 3);
  transformBasis(0, 0, 1, 6);
}

function computeProjScale(width: number, height: number): [number, number] {
  const aspect = Math.max(width, 1) / Math.max(height, 1);
  if (aspect >= 1) {
    return [FOCAL / aspect, FOCAL];
  }
  return [FOCAL, FOCAL * aspect];
}

/**
 * Exact ray-plane intersection from WebGL NDC onto the tilted galactic disc (z_local = 0).
 */
function intersectDiscPlane(
  ndcX: number,
  ndcY: number,
  rot: Float32Array,
  projScaleX: number,
  projScaleY: number
): [number, number] | null {
  // Camera origin in view space: (0, 0, CAM_DIST)
  // Ray direction in view space: (ndcX / projScaleX, ndcY / projScaleY, -1)
  const dxv = ndcX / projScaleX;
  const dyv = ndcY / projScaleY;
  const dzv = -1;

  // R^T * v uses dot products with each column of R
  const ox = rot[2] * CAM_DIST;
  const oy = rot[5] * CAM_DIST;
  const oz = rot[8] * CAM_DIST;

  const dx = rot[0] * dxv + rot[1] * dyv + rot[2] * dzv;
  const dy = rot[3] * dxv + rot[4] * dyv + rot[5] * dzv;
  const dz = rot[6] * dxv + rot[7] * dyv + rot[8] * dzv;

  if (Math.abs(dz) < 1e-4) return null;
  const t = -oz / dz;
  if (t <= 0 || t > 14) return null;

  const hx = ox + dx * t;
  const hy = oy + dy * t;
  const dist = Math.hypot(hx, hy);
  if (dist > 1.75) {
    const scale = 1.75 / dist;
    return [hx * scale, hy * scale];
  }
  return [hx, hy];
}

/**
 * Generate the 4 stellar populations into a tightly packed GPU vertex buffer:
 *  - kind 0: Broad incandescent ellipsoidal central bulge (~16%)
 *  - kind 1: Cohesive streaming disc + wide feathery 3-arm spiral stars (~58%)
 *  - kind 2: Soft feathery star-forming nebular clouds along arms (~14%)
 *  - kind 3: Extended outer halo dust stars (~12%)
 */
function generateGalaxyParticles(count: number): Float32Array {
  const data = new Float32Array(count * FLOATS_PER_STAR);
  const rng = createRng(0x51a7b319);

  const bulgeCount = Math.floor(count * 0.16);
  const discCount = Math.floor(count * 0.58);
  const knotCount = Math.floor(count * 0.14);
  const haloCount = count - bulgeCount - discCount - knotCount;

  // Pre-seed 96 broad, feathery star-forming clouds distributed across the 3 arms
  const clusterCount = 96;
  const clusterR = new Float32Array(clusterCount);
  const clusterTheta = new Float32Array(clusterCount);
  const clusterSpread = new Float32Array(clusterCount);

  for (let c = 0; c < clusterCount; c += 1) {
    const r = 0.14 + Math.pow(rng(), 0.82) * 0.84;
    const armIndex = c % 3;
    const armOffset = (armIndex * TWO_PI) / 3;
    const armAngle = -WINDING * Math.log(1 + r / R_SCALE);
    const jitterAngle = randNormal(rng) * (0.22 + 0.28 * r);
    clusterR[c] = r;
    clusterTheta[c] = (armOffset + armAngle + jitterAngle + TWO_PI * 10) % TWO_PI;
    clusterSpread[c] = 0.036 + 0.058 * r;
  }

  let cursor = 0;
  const writeStar = (
    r: number,
    theta0: number,
    gz: number,
    kind: number,
    baseSize: number,
    brightness: number,
    colorSeed: number,
    twinklePhase: number
  ) => {
    data[cursor] = r;
    data[cursor + 1] = theta0;
    data[cursor + 2] = gz;
    data[cursor + 3] = kind;
    data[cursor + 4] = baseSize;
    data[cursor + 5] = brightness;
    data[cursor + 6] = colorSeed;
    data[cursor + 7] = twinklePhase;
    cursor += FLOATS_PER_STAR;
  };

  // (a) Lush incandescent ellipsoidal central bulge merging smoothly into inner disc
  for (let i = 0; i < bulgeCount; i += 1) {
    const gx = randNormal(rng) * 0.135;
    const gy = randNormal(rng) * 0.135;
    let r = Math.hypot(gx, gy);
    if (r > 0.44) {
      r = 0.05 + rng() * 0.32;
    }
    const theta0 = Math.atan2(gy, gx) + (rng() - 0.5) * 0.22;
    const verticalSigma = 0.094 * Math.exp(-r * 3.1) + 0.015;
    const gz = clamp(randNormal(rng) * verticalSigma, -0.19, 0.19);
    const size = 0.88 + Math.pow(rng(), 2.3) * 1.38;
    const bright = 0.48 + rng() * 0.66;
    writeStar(r, theta0, gz, 0, size, bright, rng(), rng() * TWO_PI);
  }

  // (b) Continuous translucent galactic disc + wide feathery 3 logarithmic spiral arms
  for (let i = 0; i < discCount; i += 1) {
    // Rich radial profile spanning inner swirl through outer feathery rim (r up to 1.14)
    const u = rng();
    const r = 0.06 + Math.pow(u, 0.74) * 1.08;
    const theta0 = rng() * TWO_PI;

    // Thin galactic disc with smooth bulge transition and gentle outer flare
    const discSigma = 0.014 + 0.022 * Math.exp(-r * 4.2) + 0.017 * r * r;
    const gz = clamp(randNormal(rng) * discSigma, -0.11, 0.11);

    // Fine astronomical star size spectrum (rich sea of pinpricks + sparser bright stars)
    const size = 0.68 + Math.pow(rng(), 3.2) * 1.85;
    const bright = 0.34 + Math.pow(rng(), 1.18) * 0.74;
    writeStar(r, theta0, gz, 1, size, bright, rng(), rng() * TWO_PI);
  }

  // (c) Soft, broad luminous star-forming clouds feathered across the 3 spiral arms
  for (let i = 0; i < knotCount; i += 1) {
    const c = i % clusterCount;
    const spread = clusterSpread[c];
    const r = clamp(clusterR[c] + randNormal(rng) * spread, 0.12, 1.06);
    const dTheta = (randNormal(rng) * spread * 1.35) / Math.max(r, 0.15);
    const theta0 = clusterTheta[c] + dTheta;
    const gz = clamp(randNormal(rng) * (0.014 + 0.010 * r), -0.065, 0.065);
    const isHeroKnot = rng() > 0.88;
    const size = isHeroKnot ? 1.65 + rng() * 1.25 : 0.86 + Math.pow(rng(), 2.2) * 1.22;
    const bright = isHeroKnot ? 0.78 + rng() * 0.50 : 0.44 + rng() * 0.56;
    writeStar(r, theta0, gz, 2, size, bright, rng(), rng() * TWO_PI);
  }

  // (d) Extended sparse outer halo dust stars (cool-pearl in dark, misty graphite in light)
  for (let i = 0; i < haloCount; i += 1) {
    const r = 0.24 + Math.pow(rng(), 0.66) * 1.02;
    const theta0 = rng() * TWO_PI;
    const haloSigma = 0.095 + 0.12 * r;
    const gz = clamp(randNormal(rng) * haloSigma, -0.34, 0.34);
    const size = 0.62 + Math.pow(rng(), 2.8) * 1.18;
    const bright = 0.24 + rng() * 0.48;
    writeStar(r, theta0, gz, 3, size, bright, rng(), rng() * TWO_PI);
  }

  return data;
}

// ── GLSL 300 es Shaders ────────────────────────────────────────────────────────

const HAZE_VERTEX_SHADER = `#version 300 es
precision highp float;

out vec2 vNdc;

void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  gl_Position = vec4(pos, 0.0, 1.0);
  vNdc = pos;
}
`;

const HAZE_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec2 vNdc;

uniform mat3 uRot;
uniform vec2 uProjScale;
uniform float uCamDist;
uniform float uTime;
uniform float uTheme; // 0.0 = dark (glow), 1.0 = light (ink)
uniform vec4 uRipples[3];
uniform vec3 uCoreColor;
uniform vec3 uHazeInner;
uniform vec3 uHazeOuter;
uniform vec3 uOuterColor;
uniform vec3 uDustColor;

out vec4 fragColor;

const float PI = 3.14159265;
const float TWO_PI = 6.28318530;
const float WINDING = 3.25;
const float R_SCALE = 0.13;
const float PATTERN_SPEED = 0.042;

float hash21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm3(vec2 p) {
  float v = 0.0;
  v += 0.54 * valueNoise(p);
  v += 0.30 * valueNoise(p * 2.13 + vec2(17.1, 9.4));
  v += 0.16 * valueNoise(p * 4.27 + vec2(31.7, 22.3));
  return v;
}

float wrapPi(float a) {
  return mod(a + PI, TWO_PI) - PI;
}

void main() {
  // Long, silky radial vignette so the purple outer glow melts seamlessly into any backdrop
  float ndcLen = length(vNdc);
  float boxEdge = smoothstep(0.98, 0.56, max(abs(vNdc.x), abs(vNdc.y)));
  float radialEdge = smoothstep(0.99, 0.34, ndcLen);
  float screenEdge = boxEdge * radialEdge * radialEdge;
  if (screenEdge <= 0.001) {
    fragColor = vec4(0.0);
    return;
  }

  mat3 invRot = transpose(uRot);
  vec3 ro = invRot * vec3(0.0, 0.0, uCamDist);
  vec3 rd = normalize(invRot * vec3(vNdc.x / uProjScale.x, vNdc.y / uProjScale.y, -1.0));

  // 1. Wide 3D Volumetric Oblate Ellipsoidal Core Bulge (analytic ray closest-approach)
  vec3 sRo = ro * vec3(1.0, 1.0, 2.35);
  vec3 sRd = rd * vec3(1.0, 1.0, 2.35);
  float tCore = -dot(sRo, sRd) / max(dot(sRd, sRd), 1e-5);
  vec3 closest = sRo + sRd * max(tCore, 0.0);
  float coreDist = length(closest);

  float coreInner = exp(-coreDist * coreDist * 22.0);
  float coreMid   = exp(-coreDist * coreDist * 5.2);
  float coreOuter = exp(-coreDist * coreDist * 1.15);

  // 2. Broad Tilted Galactic Disc Nebula + Feathery 3 Spiral Arms + Subtle Dust Lanes
  float denom = abs(rd.z) < 1e-4 ? (rd.z >= 0.0 ? 1e-4 : -1e-4) : rd.z;
  float tPlane = -ro.z / denom;
  float hitValid = step(0.0, tPlane);
  vec2 discPos = ro.xy + rd.xy * clamp(tPlane, 0.0, 12.0);
  float r = length(discPos);
  float theta = atan(discPos.y, discPos.x);

  float patternAngle = uTime * PATTERN_SPEED;
  float armAngle = -WINDING * log(1.0 + r / R_SCALE);
  float psi = wrapPi(3.0 * (theta - patternAngle - armAngle));

  // Spiral-aligned organic wispy cloud variation
  float logR = log(1.0 + r * 5.0);
  float wisp = fbm3(vec2(logR * 2.6, psi * 0.85 + logR * 1.55));

  float discRadial = hitValid * smoothstep(0.05, 0.24, r) * (1.0 - smoothstep(0.58, 1.14, r));
  float armSigma = 0.76 + 0.58 * r;
  float armNorm = (psi - 0.10) / armSigma;
  float armBand = exp(-(armNorm * armNorm)) * discRadial * (0.68 + 0.52 * wisp);
  float discAmbient = exp(-r * r * 1.55) * hitValid * (1.0 - smoothstep(0.66, 1.14, r));

  // Subtle dark dust absorption band along inner concave edge of each broad arm (psi ~ -0.62)
  float dustSigma = 0.30 + 0.14 * r;
  float dustNorm = (psi + 0.62) / dustSigma;
  float dustLane = exp(-(dustNorm * dustNorm))
                 * hitValid
                 * smoothstep(0.12, 0.28, r)
                 * (1.0 - smoothstep(0.68, 1.04, r))
                 * (0.62 + 0.52 * wisp);

  // Expanding luminous click density ripple illumination on disc plane
  float rippleGlow = 0.0;
  for (int i = 0; i < 3; i++) {
    vec4 rp = uRipples[i];
    if (rp.w > 0.5) {
      float age = uTime - rp.z;
      if (age >= 0.0 && age < 2.25) {
        float waveR = age * 0.64;
        float d = length(discPos - rp.xy);
        float bw = 0.06 + age * 0.044;
        float delta = d - waveR;
        float ring = exp(-(delta * delta) / (2.0 * bw * bw));
        float env = smoothstep(0.0, 0.07, age) * (1.0 - smoothstep(0.55, 2.15, age));
        rippleGlow += ring * env * hitValid * (1.0 - smoothstep(0.82, 1.18, r));
      }
    }
  }

  if (uTheme < 0.5) {
    // DARK MODE: Pure luminous additive-friendly mist (zero dark opaque sticker halo!)
    vec3 armCol = mix(uHazeInner, uHazeOuter, smoothstep(0.18, 0.58, r));
    armCol = mix(armCol, uOuterColor, smoothstep(0.54, 0.98, r));

    // Carve dust lanes purely by attenuating nebula emission (never painting opaque dark pixels over the page backdrop)
    float dustCarve = 1.0 - clamp(dustLane * 0.62, 0.0, 0.68);
    float nebulaIntensity = (armBand * 0.23 + discAmbient * 0.19) * dustCarve;

    vec3 glowRgb = uCoreColor * (coreInner * 0.52)
                 + uHazeInner * (coreMid * 0.30)
                 + uHazeOuter * (coreOuter * 0.22)
                 + armCol * nebulaIntensity
                 + mix(uHazeOuter, uCoreColor, 0.45) * (rippleGlow * 0.26);

    float glowAlpha = clamp(
      coreInner * 0.48
      + coreMid * 0.26
      + coreOuter * 0.19
      + nebulaIntensity * 0.78
      + rippleGlow * 0.22,
      0.0,
      0.78
    );

    vec3 finalRgb = glowAlpha > 1e-4 ? min(glowRgb / max(glowAlpha, 1e-4), vec3(1.0)) : vec3(0.0);
    fragColor = vec4(finalRgb, glowAlpha * screenEdge);
  } else {
    // LIGHT MODE: Sculpted inner-arm ink wash & velvety core mist with gossamer edge fade
    vec3 mistCol = mix(uCoreColor, uHazeInner, smoothstep(0.05, 0.34, coreDist));
    mistCol = mix(mistCol, uHazeOuter, smoothstep(0.32, 0.84, r));

    float coreMist = coreInner * 0.16 + coreMid * 0.125 + coreOuter * 0.050;
    float innerArmWeight = 1.0 - smoothstep(0.50, 1.02, r) * 0.42;
    float armMist = armBand * 0.074 * innerArmWeight + discAmbient * 0.026;
    float inkShadow = dustLane * 0.046;

    float alpha = (coreMist + armMist + inkShadow + rippleGlow * 0.085) * screenEdge;
    vec3 finalCol = mix(mistCol, uDustColor, clamp(inkShadow / max(coreMist + armMist + inkShadow, 1e-4), 0.0, 0.55));
    finalCol = mix(finalCol, uCoreColor, clamp(rippleGlow * 0.65, 0.0, 0.65));

    fragColor = vec4(finalCol, clamp(alpha, 0.0, 0.30));
  }
}
`;

const STAR_VERTEX_SHADER = `#version 300 es
precision highp float;

layout(location = 0) in vec4 aOrbit; // r, theta0, gz, kind
layout(location = 1) in vec4 aStyle; // baseSize, brightness, colorSeed, twinklePhase

uniform mat3 uRot;
uniform vec2 uProjScale;
uniform float uCamDist;
uniform float uTime;
uniform float uDpr;
uniform float uViewportScale;
uniform float uDensityComp;
uniform float uTheme; // 0.0 = dark (glow), 1.0 = light (ink)
uniform float uMaxPointSize;

uniform vec4 uWakePos[8];   // xy = discPos, zw = discVel
uniform vec2 uWakeMeta[8];  // x = strength, y = radius
uniform vec4 uRipples[3];   // xy = discPos, z = startTime, w = active

uniform vec3 uCoreColor;
uniform vec3 uInnerColor;
uniform vec3 uMidColor;
uniform vec3 uOuterColor;
uniform vec3 uRimColor;
uniform vec3 uDustColor;

out vec3 vColor;
out float vAlpha;
out float vHotness;

const float PI = 3.14159265;
const float TWO_PI = 6.28318530;
const float WINDING = 3.25;
const float R_SCALE = 0.13;
const float ROT_SPEED = 0.105;
const float PATTERN_SPEED = 0.042;

float wrapPi(float a) {
  return mod(a + PI, TWO_PI) - PI;
}

void main() {
  float r = aOrbit.x;
  float theta0 = aOrbit.y;
  float gz = aOrbit.z;
  float kind = aOrbit.w;

  float baseSize = aStyle.x;
  float brightness = aStyle.y;
  float colorSeed = aStyle.z;
  float twinklePhase = aStyle.w;

  // Differential orbital rotation: inner stars stream faster than outer stars
  float speedScale = (kind > 2.5) ? 0.72 : 1.0;
  float omega = (ROT_SPEED * speedScale) / (pow(max(r, 0.008), 0.65) + 0.18);

  float patternAngle = uTime * PATTERN_SPEED;
  float armAngle = -WINDING * log(1.0 + r / R_SCALE);
  float thetaRaw = theta0 + omega * uTime;
  float theta = thetaRaw;

  float psi = 0.0;
  float armWeight = 0.0;
  float dustFactor = 0.0;
  float knotVis = 1.0;

  // Deterministic per-star feathering seed: ~30% of disc stars form a continuous ambient inter-arm sheet
  float featherSeed = fract(colorSeed * 13.73);
  float isAmbientSheet = (kind >= 0.5 && kind < 1.5 && featherSeed > 0.70) ? 1.0 : 0.0;

  if (kind >= 0.5 && kind < 2.5) {
    // Gentle Lin-Shu density-wave bunching: broad, feathery 3-arm spiral rivers with
    // generous inter-arm continuity (no pinched spaghetti ribbons or empty voids).
    float relPsi = wrapPi(3.0 * (thetaRaw - patternAngle - armAngle));
    float armEnv = smoothstep(0.08, 0.26, r) * (1.0 - 0.56 * smoothstep(0.58, 1.14, r));

    // Per-star varied bunching creates natural feathery width and wispy outer edges
    float baseK1 = (kind > 1.5)
      ? 0.132
      : (isAmbientSheet > 0.5 ? 0.032 : (0.084 + 0.052 * featherSeed));
    float k1 = baseK1 * armEnv;
    float k2 = (isAmbientSheet > 0.5 ? 0.003 : 0.010) * armEnv;
    theta = thetaRaw - k1 * sin(relPsi) - k2 * sin(2.0 * relPsi - 0.48);

    psi = wrapPi(3.0 * (theta - patternAngle - armAngle));

    // Wide, outwardly broadening arm profile + subtle wispy spur feathering
    float armSigma = 0.64 + 0.68 * pow(max(r, 0.0001), 1.12);
    float armNorm = (psi - 0.08) / armSigma;
    float baseArm = exp(-(armNorm * armNorm));
    float spur = 0.86 + 0.14 * sin(2.0 * psi + 4.0 * log(1.0 + r * 4.5));
    armWeight = clamp(baseArm * spur, 0.0, 1.0);

    // Subtle photographic dust lane hugging the inner concave edge of each arm (psi ~ -0.62)
    float dustSigma = 0.30 + 0.14 * r;
    float dustNorm = (psi + 0.62) / dustSigma;
    dustFactor = exp(-(dustNorm * dustNorm))
               * smoothstep(0.12, 0.28, r)
               * (1.0 - smoothstep(0.68, 1.04, r))
               * (1.0 - isAmbientSheet * 0.45);

    if (kind > 1.5) {
      // Soft star-forming clouds bloom broadly across the spiral arm width
      float knotSigma = 0.52 + 0.44 * r;
      float knotNorm = (psi - 0.12) / knotSigma;
      knotVis = exp(-(knotNorm * knotNorm));
    }
  }

  vec2 discPos = vec2(r * cos(theta), r * sin(theta));
  float zPos = gz;

  // Interactive Physics (a): Pointer gravitational wake trail (decays over ~0.7s)
  float wakeGlow = 0.0;
  for (int i = 0; i < 8; i++) {
    vec2 wm = uWakeMeta[i];
    if (wm.x > 0.002) {
      vec4 wp = uWakePos[i];
      vec2 d = discPos - wp.xy;
      float dist2 = dot(d, d);
      float rad2 = wm.y * wm.y;
      float inf = wm.x * exp(-dist2 / max(rad2, 1e-4));
      vec2 swirl = vec2(-d.y, d.x);
      discPos += wp.zw * (inf * 0.145) + (-d * 0.20 + swirl * 0.15) * inf;
      zPos += inf * 0.036;
      wakeGlow += inf * 0.72;
    }
  }

  // Interactive Physics (b): Up to 3 concurrent expanding radial click density ripples
  float rippleGlow = 0.0;
  for (int i = 0; i < 3; i++) {
    vec4 rp = uRipples[i];
    if (rp.w > 0.5) {
      float age = uTime - rp.z;
      if (age >= 0.0 && age < 2.25) {
        float waveR = age * 0.64;
        vec2 diff = discPos - rp.xy;
        float dist = length(diff);
        vec2 dir = dist > 1e-4 ? diff / dist : vec2(1.0, 0.0);
        float bw = 0.065 + age * 0.045;
        float delta = dist - waveR;
        float gauss = exp(-(delta * delta) / (2.0 * bw * bw));
        float env = smoothstep(0.0, 0.07, age) * (1.0 - smoothstep(0.55, 2.15, age));
        float str = gauss * env;
        discPos += dir * (-delta / bw) * str * 0.055;
        zPos += str * 0.045 * cos(clamp(delta / bw, -2.5, 2.5) * 1.3);
        rippleGlow += str * 1.15;
      }
    }
  }

  // Perspective 3D projection (near arm larger & brighter, far arm receding)
  vec3 viewPos = uRot * vec3(discPos, zPos);
  float depth = max(uCamDist - viewPos.z, 0.35);
  float persp = uCamDist / depth;
  vec2 ndc = vec2(viewPos.x * uProjScale.x, viewPos.y * uProjScale.y) / depth;

  gl_Position = vec4(ndc, 0.0, 1.0);

  // Long gentle fade to zero near outer disc radius & canvas border (zero circular crop ring)
  float rFinal = length(discPos);
  float radialFade = (kind > 2.5)
    ? (1.0 - smoothstep(0.58, 1.18, rFinal))
    : (1.0 - smoothstep(0.56, 1.08, rFinal));
  float screenFade = smoothstep(0.97, 0.52, max(abs(ndc.x), abs(ndc.y)))
                   * smoothstep(1.00, 0.46, length(ndc));
  float edgeMask = radialFade * screenFade;

  // Organic per-star twinkle
  float twinkleSpeed = 1.35 + fract(colorSeed * 17.31) * 2.55;
  float twinkle = 0.80 + 0.20 * sin(uTime * twinkleSpeed + twinklePhase)
                              * cos(uTime * twinkleSpeed * 0.47 + twinklePhase * 1.7);

  // Depth cue: near side brighter & crisper, far side gently receding
  float depthBright = clamp(0.66 + 0.44 * (persp - 0.72), 0.48, 1.30);

  float excite = clamp(wakeGlow * 0.75 + rippleGlow, 0.0, 1.8);

  if (uTheme < 0.5) {
    // ── DARK MODE (Glow mode, additive blending) ──
    vec3 col;
    float alpha;
    float hotness = 0.14;

    if (kind < 0.5) {
      // Broad incandescent ellipsoidal bulge blending seamlessly into inner disc
      col = mix(uCoreColor, uInnerColor, smoothstep(0.03, 0.32, r));
      col = mix(col, uMidColor, smoothstep(0.24, 0.44, r) * 0.50);
      alpha = brightness * 0.22 * (1.0 - smoothstep(0.22, 0.44, r) * 0.45);
      hotness = 0.62;
    } else if (kind < 1.5) {
      // Cohesive streaming disc & feathery 3 spiral arms
      col = mix(uCoreColor, uInnerColor, smoothstep(0.07, 0.28, r));
      col = mix(col, uMidColor, smoothstep(0.24, 0.64, r));
      col = mix(col, uOuterColor, smoothstep(0.58, 0.98, r));

      // Subtle starlight rim sheen on inter-arm ambient sheet & outer feathery plumes
      float rimMix = (smoothstep(0.62, 1.06, r) * smoothstep(0.46, 0.94, colorSeed))
                   + (isAmbientSheet * smoothstep(0.32, 0.86, r) * 0.35);
      col = mix(col, uRimColor, clamp(rimMix * 0.78, 0.0, 0.82));

      // Luminous inner-swirl lift along the inner/mid spiral rivers
      col = mix(col, uInnerColor, armWeight * 0.24 * (1.0 - smoothstep(0.50, 0.98, r)));

      float armAlpha = isAmbientSheet > 0.5
        ? mix(0.18, 0.29, armWeight)
        : mix(0.145, 0.41, armWeight);

      // Gentle photographic dust darkening & attenuation along inner concave ridge
      col = mix(col, uDustColor, dustFactor * 0.56);
      armAlpha *= (1.0 - dustFactor * 0.54);

      alpha = brightness * armAlpha;
      hotness = 0.14 + armWeight * 0.24;
    } else if (kind < 2.5) {
      // Soft luminous star-forming clouds feathered across arms
      col = mix(uInnerColor, uMidColor, smoothstep(0.20, 0.68, r));
      col = mix(col, uOuterColor, smoothstep(0.64, 1.02, r));
      col = mix(col, uCoreColor, 0.32 * knotVis * (0.42 + 0.58 * colorSeed));
      if (colorSeed > 0.82 && r > 0.48) {
        col = mix(col, uRimColor, 0.48);
      }
      col = mix(col, uDustColor, dustFactor * 0.48);

      float vis = 0.20 + 0.80 * knotVis;
      alpha = brightness * 0.44 * vis * (1.0 - dustFactor * 0.48);
      hotness = 0.46 * knotVis;
    } else {
      // Extended outer halo dust stars
      col = mix(uOuterColor, uRimColor, 0.50 + 0.50 * colorSeed);
      alpha = brightness * 0.21;
      hotness = 0.12;
    }

    // Wake & ripple luminous excitation
    col = mix(col, uCoreColor, clamp(excite * 0.42, 0.0, 0.72));
    alpha *= (1.0 + excite * 0.82);
    hotness = clamp(hotness + excite * 0.35, 0.0, 1.0);

    vColor = col;
    vAlpha = clamp(alpha * twinkle * depthBright * edgeMask * uDensityComp, 0.0, 0.96);
    vHotness = hotness;

    float sizeScale = kind > 1.5 && kind < 2.5 ? (0.76 + 0.48 * knotVis) : (0.82 + 0.30 * armWeight);
    float pxSize = baseSize * (1.72 + excite * 0.62) * sizeScale * persp * uViewportScale * uDpr;
    gl_PointSize = (edgeMask <= 0.002) ? 0.0 : clamp(pxSize, 1.15 * uDpr, uMaxPointSize);
  } else {
    // ── LIGHT MODE (Ink mode: crisp, sculpted astronomical ink stipple on #F5F5F7) ──
    vec3 col;
    float alpha;
    float armSculpt = armWeight > 0.0001 ? pow(armWeight, 1.35) : 0.0;

    if (kind < 0.5) {
      // Deep ink core anchored smoothly into the inner spiral origin
      col = mix(uCoreColor, uInnerColor, smoothstep(0.04, 0.32, r));
      col = mix(col, uMidColor, smoothstep(0.26, 0.44, r) * 0.45);
      alpha = brightness * 0.50 * (1.0 - smoothstep(0.20, 0.42, r) * 0.42);
    } else if (kind < 1.5) {
      // Sculpted core -> violet arms -> deep indigo mid -> charcoal-slate outer stipple
      col = mix(uCoreColor, uInnerColor, smoothstep(0.07, 0.28, r));
      col = mix(col, uMidColor, smoothstep(0.26, 0.58, r));
      vec3 outerInk = mix(uOuterColor, uRimColor, colorSeed * 0.72);
      col = mix(col, outerInk, smoothstep(0.54, 0.94, r));

      // Keep spiral ridges saturated in plum/violet ink while inter-arm sheet stays cool mist
      col = mix(col, uInnerColor, armSculpt * 0.20 * (1.0 - smoothstep(0.48, 0.94, r)));
      if (isAmbientSheet > 0.5) {
        col = mix(col, uRimColor, 0.48 + 0.32 * smoothstep(0.22, 0.78, r));
      }

      float armAlpha = isAmbientSheet > 0.5
        ? mix(0.11, 0.28, armSculpt)
        : mix(0.10, 0.68, armSculpt);

      // Crisp charcoal-ink contour hugging the inner concave spiral ridge
      if (colorSeed < 0.62) {
        col = mix(col, uOuterColor, dustFactor * 0.72);
        armAlpha = max(armAlpha * (1.0 - dustFactor * 0.14), dustFactor * 0.42);
      } else {
        armAlpha *= (1.0 - dustFactor * 0.46);
      }

      alpha = brightness * armAlpha;
    } else if (kind < 2.5) {
      // Dense astronomical ink stipple clusters tracing the 3 sweeping arms
      col = mix(uCoreColor, uInnerColor, smoothstep(0.14, 0.52, r));
      col = mix(col, uMidColor, smoothstep(0.44, 0.78, r));
      col = mix(col, uOuterColor, smoothstep(0.68, 1.00, r) * 0.82);
      if (colorSeed > 0.68) {
        col = mix(col, uOuterColor, 0.46);
      }
      float knotSculpt = knotVis > 0.0001 ? pow(knotVis, 1.25) : 0.0;
      float vis = 0.12 + 0.88 * knotSculpt;
      alpha = brightness * 0.68 * vis;
    } else {
      // Restrained outer halo stipples so the spiral silhouette stays sharp
      col = mix(uRimColor, uOuterColor, colorSeed * 0.55);
      alpha = brightness * 0.16 * (1.0 - smoothstep(0.45, 1.05, r) * 0.35);
    }

    // Wake & ripple: deepen toward crisp core ink
    col = mix(col, uCoreColor, clamp(excite * 0.50, 0.0, 0.78));
    alpha *= (1.0 + excite * 0.55);

    vColor = col;
    vAlpha = clamp(alpha * (0.86 + 0.14 * twinkle) * depthBright * edgeMask * uDensityComp, 0.0, 0.95);
    vHotness = 0.0;

    float sizeScale = kind > 1.5 && kind < 2.5
      ? (0.72 + 0.44 * knotVis)
      : (kind < 0.5 ? 0.82 : (kind < 1.5 ? (0.76 + 0.34 * armSculpt) : 0.74));
    float pxSize = baseSize * (1.32 + excite * 0.42) * sizeScale * persp * uViewportScale * uDpr;
    gl_PointSize = (edgeMask <= 0.002) ? 0.0 : clamp(pxSize, 1.05 * uDpr, uMaxPointSize);
  }
}
`;

const STAR_FRAGMENT_SHADER = `#version 300 es
precision highp float;

in vec3 vColor;
in float vAlpha;
in float vHotness;

uniform float uTheme; // 0.0 = dark (glow), 1.0 = light (ink)
uniform vec3 uHotColor;

out vec4 fragColor;

void main() {
  if (vAlpha <= 0.003) discard;

  vec2 uv = gl_PointCoord - 0.5;
  float d = length(uv) * 2.0;
  if (d > 1.0) discard;

  if (uTheme < 0.5) {
    // Soft radiant star sprite with hot incandescent pinprick center
    float core = exp(-d * d * 7.2);
    float halo = pow(max(0.00001, 1.0 - d), 2.35) * 0.52;
    float shape = core + halo;
    vec3 col = mix(vColor, uHotColor, core * vHotness);
    fragColor = vec4(col, clamp(shape * vAlpha, 0.0, 1.0));
  } else {
    // Crisp high-craft astronomical ink stipple dot
    float outer = smoothstep(1.0, 0.22, d);
    float pin = smoothstep(0.66, 0.06, d);
    float shape = outer * 0.58 + pin * 0.42;
    fragColor = vec4(vColor, clamp(shape * vAlpha, 0.0, 1.0));
  }
}
`;

function compileShader(
  gl: WebGL2RenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function linkProgram(
  gl: WebGL2RenderingContext,
  vertSrc: string,
  fragSrc: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vertSrc);
  if (!vs) return null;
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSrc);
  if (!fs) {
    gl.deleteShader(vs);
    return null;
  }
  const program = gl.createProgram();
  if (!program) {
    gl.deleteShader(vs);
    gl.deleteShader(fs);
    return null;
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
  return program;
}

// ── Minimal Canvas 2D Fallback (if WebGL2 context creation fails) ──────────────

function mountCanvas2DFallback(
  canvas: HTMLCanvasElement,
  reduced: boolean
): () => void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};

  const FALLBACK_STARS = 2200;
  const starData = generateGalaxyParticles(FALLBACK_STARS);
  const rot = new Float32Array(9);
  buildRotationMatrix(rot, 0, DEFAULT_PITCH_RAD, DEFAULT_ROLL_RAD);

  let theme: ThemeMode = readTheme();
  let width = 1;
  let height = 1;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let elapsedSec = reduced ? STATIC_TIME_SEC : 0;

  const syncSize = () => {
    const rect = canvas.getBoundingClientRect();
    const nextW = Math.max(1, rect.width);
    const nextH = Math.max(1, rect.height);
    const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
    if (
      Math.abs(nextW - width) < 0.5 &&
      Math.abs(nextH - height) < 0.5 &&
      nextDpr === dpr
    ) {
      return false;
    }
    width = nextW;
    height = nextH;
    dpr = nextDpr;
    canvas.width = Math.max(1, Math.round(width * dpr));
    canvas.height = Math.max(1, Math.round(height * dpr));
    return true;
  };

  const render2D = (t: number) => {
    if (width < 2 || height < 2) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const cx = width * 0.5;
    const cy = height * 0.5;
    const [projX, projY] = computeProjScale(width, height);
    const isLight = theme === "light";

    const lCoreRgb = vec3ToRgbTriplet(LIGHT_COLORS.core);
    const lInnerRgb = vec3ToRgbTriplet(LIGHT_COLORS.inner);
    const lOuterRgb = vec3ToRgbTriplet(LIGHT_COLORS.outer);
    const lHazeInnerRgb = vec3ToRgbTriplet(LIGHT_COLORS.hazeInner);

    const dCoreRgb = vec3ToRgbTriplet(DARK_COLORS.core);
    const dInnerRgb = vec3ToRgbTriplet(DARK_COLORS.inner);
    const dMidRgb = vec3ToRgbTriplet(DARK_COLORS.mid);
    const dRimRgb = vec3ToRgbTriplet(DARK_COLORS.rim);
    const dHazeInnerRgb = vec3ToRgbTriplet(DARK_COLORS.hazeInner);
    const dHazeOuterRgb = vec3ToRgbTriplet(DARK_COLORS.hazeOuter);

    // Soft core haze
    const hazeR = Math.min(width, height) * 0.44;
    const haze = ctx.createRadialGradient(cx, cy, 2, cx, cy, hazeR);
    if (isLight) {
      haze.addColorStop(0, `rgba(${lCoreRgb}, 0.16)`);
      haze.addColorStop(0.45, `rgba(${lHazeInnerRgb}, 0.06)`);
      haze.addColorStop(1, `rgba(${lHazeInnerRgb}, 0)`);
    } else {
      haze.addColorStop(0, `rgba(${dCoreRgb}, 0.34)`);
      haze.addColorStop(0.32, `rgba(${dHazeInnerRgb}, 0.18)`);
      haze.addColorStop(0.65, `rgba(${dHazeOuterRgb}, 0.07)`);
      haze.addColorStop(1, `rgba(${dHazeOuterRgb}, 0)`);
    }
    ctx.fillStyle = haze;
    ctx.beginPath();
    ctx.arc(cx, cy, hazeR, 0, TWO_PI);
    ctx.fill();

    const patternAngle = t * PATTERN_SPEED;
    ctx.globalCompositeOperation = isLight ? "source-over" : "lighter";

    for (let i = 0; i < FALLBACK_STARS; i += 1) {
      const off = i * FLOATS_PER_STAR;
      const r = starData[off];
      const theta0 = starData[off + 1];
      const gz = starData[off + 2];
      const kind = starData[off + 3];
      const baseSize = starData[off + 4];
      const bright = starData[off + 5];

      const omega = (ROT_SPEED * (kind > 2.5 ? 0.72 : 1)) / (Math.pow(Math.max(r, 0.008), 0.65) + 0.18);
      const armAngle = -WINDING * Math.log(1 + r / R_SCALE);
      let theta = theta0 + omega * t;
      let armWeight = 1;

      if (kind >= 0.5 && kind < 2.5) {
        const rawPsi = ((3 * (theta - patternAngle - armAngle) + Math.PI) % TWO_PI + TWO_PI) % TWO_PI - Math.PI;
        const armEnv = clamp((r - 0.08) / 0.18, 0, 1) * (1 - 0.56 * clamp((r - 0.58) / 0.56, 0, 1));
        theta -= 0.115 * armEnv * Math.sin(rawPsi);
        const psi = ((3 * (theta - patternAngle - armAngle) + Math.PI) % TWO_PI + TWO_PI) % TWO_PI - Math.PI;
        const sigma = 0.64 + 0.68 * r;
        armWeight = Math.exp(-Math.pow((psi - 0.08) / sigma, 2));
      }

      const gx = r * Math.cos(theta);
      const gy = r * Math.sin(theta);

      const vx = rot[0] * gx + rot[3] * gy + rot[6] * gz;
      const vy = rot[1] * gx + rot[4] * gy + rot[7] * gz;
      const vz = rot[2] * gx + rot[5] * gy + rot[8] * gz;

      const depth = Math.max(CAM_DIST - vz, 0.35);
      const ndcX = (vx * projX) / depth;
      const ndcY = (vy * projY) / depth;
      const maxAxis = Math.max(Math.abs(ndcX), Math.abs(ndcY));
      const ndcLen = Math.hypot(ndcX, ndcY);
      if (maxAxis > 0.94 || ndcLen > 0.98) continue;

      const sx = (ndcX * 0.5 + 0.5) * width;
      const sy = (0.5 - ndcY * 0.5) * height;
      const radialFade = 1 - clamp((r - 0.72) / 0.36, 0, 1);
      const boxFade = 1 - clamp((maxAxis - 0.68) / 0.26, 0, 1);
      const circleFade = 1 - clamp((ndcLen - 0.66) / 0.32, 0, 1);
      const fade = radialFade * boxFade * boxFade * circleFade;
      const alpha = clamp(bright * (0.22 + 0.48 * armWeight) * fade, 0, 0.9);
      if (alpha < 0.02) continue;

      const radius = Math.max(0.65, baseSize * (CAM_DIST / depth) * 0.95);
      if (isLight) {
        ctx.fillStyle =
          r < 0.25
            ? `rgba(${lCoreRgb}, ${alpha.toFixed(3)})`
            : r < 0.6
              ? `rgba(${lInnerRgb}, ${alpha.toFixed(3)})`
              : `rgba(${lOuterRgb}, ${(alpha * 0.85).toFixed(3)})`;
      } else {
        ctx.fillStyle =
          r < 0.22
            ? `rgba(${dCoreRgb}, ${alpha.toFixed(3)})`
            : r < 0.52
              ? `rgba(${dInnerRgb}, ${alpha.toFixed(3)})`
              : r < 0.82
                ? `rgba(${dMidRgb}, ${alpha.toFixed(3)})`
                : `rgba(${dRimRgb}, ${(alpha * 0.75).toFixed(3)})`;
      }

      ctx.beginPath();
      ctx.arc(sx, sy, radius, 0, TWO_PI);
      ctx.fill();
    }

    ctx.globalCompositeOperation = "source-over";
  };

  let hidden = typeof document !== "undefined" ? document.hidden : false;
  let isVisible = true;
  let rafId = 0;
  let scrollResumeTimer: number | null = null;
  let lastNow = performance.now();

  const loop = (now: number) => {
    if (!isVisible || hidden) {
      rafId = 0;
      return;
    }
    const dt = Math.min((now - lastNow) * 0.001, 0.05);
    lastNow = now;
    elapsedSec += dt;
    render2D(elapsedSec);
    rafId = requestAnimationFrame(loop);
  };

  const handleScrollActivity = () => {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }
    if (scrollResumeTimer !== null) {
      window.clearTimeout(scrollResumeTimer);
    }
    scrollResumeTimer = window.setTimeout(() => {
      scrollResumeTimer = null;
      if (isVisible && !hidden && !reduced && !rafId) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(loop);
      }
    }, 180);
  };

  const handleVisibilityChange = () => {
    hidden = document.hidden;
    if (hidden) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (scrollResumeTimer !== null) {
        window.clearTimeout(scrollResumeTimer);
        scrollResumeTimer = null;
      }
    } else if (isVisible && !reduced && !rafId && scrollResumeTimer === null) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(loop);
    }
  };

  syncSize();
  const resizeObserver = new ResizeObserver(() => {
    if (syncSize() && isVisible) {
      render2D(reduced ? STATIC_TIME_SEC : elapsedSec);
    }
  });
  resizeObserver.observe(canvas);

  const themeObserver = new MutationObserver(() => {
    const nextTheme = readTheme();
    if (nextTheme !== theme) {
      theme = nextTheme;
      if (isVisible) {
        render2D(reduced ? STATIC_TIME_SEC : elapsedSec);
      }
    }
  });
  themeObserver.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });

  const intersectionObserver =
    typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(
          (entries) => {
            const entry = entries[entries.length - 1];
            if (!entry) return;
            const nextVisible = entry.isIntersecting;
            if (nextVisible === isVisible) return;
            isVisible = nextVisible;
            if (!isVisible) {
              if (rafId) {
                cancelAnimationFrame(rafId);
                rafId = 0;
              }
            } else if (reduced) {
              render2D(STATIC_TIME_SEC);
            } else if (!hidden && !rafId && scrollResumeTimer === null) {
              lastNow = performance.now();
              rafId = requestAnimationFrame(loop);
            }
          },
          { threshold: 0.01 }
        )
      : null;
  intersectionObserver?.observe(canvas);

  if (!reduced) {
    window.addEventListener("wheel", handleScrollActivity, { capture: true, passive: true });
    window.addEventListener("scroll", handleScrollActivity, { capture: true, passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
  }

  if (reduced) {
    render2D(STATIC_TIME_SEC);
  } else if (!hidden) {
    lastNow = performance.now();
    rafId = requestAnimationFrame(loop);
  }

  return () => {
    cancelAnimationFrame(rafId);
    if (scrollResumeTimer !== null) {
      window.clearTimeout(scrollResumeTimer);
      scrollResumeTimer = null;
    }
    if (!reduced) {
      window.removeEventListener("wheel", handleScrollActivity, { capture: true });
      window.removeEventListener("scroll", handleScrollActivity, { capture: true });
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    }
    intersectionObserver?.disconnect();
    resizeObserver.disconnect();
    themeObserver.disconnect();
  };
}

// ── Main WebGL2 Component ──────────────────────────────────────────────────────

interface WakeNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  strength: number;
  age: number;
}

export default function AgentOrbit() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reduced = useReducedMotion();
  const [use2DFallback, setUse2DFallback] = useState(false);
  const [contextEpoch, setContextEpoch] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (use2DFallback) {
      return mountCanvas2DFallback(canvas, reduced);
    }

    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
      powerPreference: "high-performance",
    });

    if (!gl) {
      setUse2DFallback(true);
      return;
    }

    const hazeProgram = linkProgram(gl, HAZE_VERTEX_SHADER, HAZE_FRAGMENT_SHADER);
    const starProgram = linkProgram(gl, STAR_VERTEX_SHADER, STAR_FRAGMENT_SHADER);

    if (!hazeProgram || !starProgram) {
      if (hazeProgram) gl.deleteProgram(hazeProgram);
      if (starProgram) gl.deleteProgram(starProgram);
      setUse2DFallback(true);
      return;
    }

    // Uniform locations: Haze pass
    const hazeUniforms = {
      rot: gl.getUniformLocation(hazeProgram, "uRot"),
      projScale: gl.getUniformLocation(hazeProgram, "uProjScale"),
      camDist: gl.getUniformLocation(hazeProgram, "uCamDist"),
      time: gl.getUniformLocation(hazeProgram, "uTime"),
      theme: gl.getUniformLocation(hazeProgram, "uTheme"),
      ripples: gl.getUniformLocation(hazeProgram, "uRipples"),
      coreColor: gl.getUniformLocation(hazeProgram, "uCoreColor"),
      hazeInner: gl.getUniformLocation(hazeProgram, "uHazeInner"),
      hazeOuter: gl.getUniformLocation(hazeProgram, "uHazeOuter"),
      outerColor: gl.getUniformLocation(hazeProgram, "uOuterColor"),
      dustColor: gl.getUniformLocation(hazeProgram, "uDustColor"),
    };

    // Uniform locations: Star pass
    const starUniforms = {
      rot: gl.getUniformLocation(starProgram, "uRot"),
      projScale: gl.getUniformLocation(starProgram, "uProjScale"),
      camDist: gl.getUniformLocation(starProgram, "uCamDist"),
      time: gl.getUniformLocation(starProgram, "uTime"),
      dpr: gl.getUniformLocation(starProgram, "uDpr"),
      viewportScale: gl.getUniformLocation(starProgram, "uViewportScale"),
      densityComp: gl.getUniformLocation(starProgram, "uDensityComp"),
      theme: gl.getUniformLocation(starProgram, "uTheme"),
      maxPointSize: gl.getUniformLocation(starProgram, "uMaxPointSize"),
      wakePos: gl.getUniformLocation(starProgram, "uWakePos"),
      wakeMeta: gl.getUniformLocation(starProgram, "uWakeMeta"),
      ripples: gl.getUniformLocation(starProgram, "uRipples"),
      coreColor: gl.getUniformLocation(starProgram, "uCoreColor"),
      innerColor: gl.getUniformLocation(starProgram, "uInnerColor"),
      midColor: gl.getUniformLocation(starProgram, "uMidColor"),
      outerColor: gl.getUniformLocation(starProgram, "uOuterColor"),
      rimColor: gl.getUniformLocation(starProgram, "uRimColor"),
      dustColor: gl.getUniformLocation(starProgram, "uDustColor"),
      hotColor: gl.getUniformLocation(starProgram, "uHotColor"),
    };

    // Query hardware point-size limit
    const pointRange = gl.getParameter(gl.ALIASED_POINT_SIZE_RANGE) as Float32Array | null;
    const hwMaxPoint = pointRange && pointRange.length >= 2 ? pointRange[1] : 64;

    // Create VAOs & VBO
    const hazeVao = gl.createVertexArray();
    const starVao = gl.createVertexArray();
    const starVbo = gl.createBuffer();

    if (!hazeVao || !starVao || !starVbo) {
      if (hazeVao) gl.deleteVertexArray(hazeVao);
      if (starVao) gl.deleteVertexArray(starVao);
      if (starVbo) gl.deleteBuffer(starVbo);
      gl.deleteProgram(hazeProgram);
      gl.deleteProgram(starProgram);
      setUse2DFallback(true);
      return;
    }

    let particleCount = 0;

    const uploadParticles = (targetCount: number): boolean => {
      if (targetCount === particleCount) return false;
      particleCount = targetCount;
      const vertices = generateGalaxyParticles(particleCount);
      gl.bindVertexArray(starVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, starVbo);
      gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

      const stride = FLOATS_PER_STAR * 4;
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, stride, 0);
      gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(1, 4, gl.FLOAT, false, stride, 16);
      gl.bindVertexArray(null);
      return true;
    };

    const getTargetParticleCount = () =>
      window.innerWidth < NARROW_BREAKPOINT ? NARROW_PARTICLES : DESKTOP_PARTICLES;

    uploadParticles(getTargetParticleCount());

    // Mutable runtime state
    let theme: ThemeMode = readTheme();
    let width = 1;
    let height = 1;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let projScaleX = FOCAL;
    let projScaleY = FOCAL;
    let elapsedSec = reduced ? STATIC_TIME_SEC : 0;
    let contextLost = false;
    let hidden = typeof document !== "undefined" ? document.hidden : false;
    let isVisible = true;
    let rafId = 0;
    let scrollResumeTimer: number | null = null;

    // Camera parallax state (±6 deg)
    let targetYaw = 0;
    let targetPitchOffset = 0;
    let currentYaw = 0;
    let currentPitchOffset = 0;
    const rotMat = new Float32Array(9);
    buildRotationMatrix(rotMat, 0, DEFAULT_PITCH_RAD, DEFAULT_ROLL_RAD);

    // Interactive wake trail state (8 smoothly decaying trailing nodes)
    const wakeNodes: WakeNode[] = Array.from({ length: WAKE_SLOTS }, () => ({
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      strength: 0,
      age: 10,
    }));
    let wakeCursor = 0;
    let lastWakeEmitMs = 0;
    let pointerActive = false;
    let lastDiscX = 0;
    let lastDiscY = 0;
    let smoothVelX = 0;
    let smoothVelY = 0;
    let lastPointerMoveMs = 0;

    const wakePosBuf = new Float32Array(WAKE_SLOTS * 4);
    const wakeMetaBuf = new Float32Array(WAKE_SLOTS * 2);

    // Up to 3 concurrent click/tap radial density ripples
    const ripplesBuf = new Float32Array(RIPPLE_SLOTS * 4);
    let rippleCursor = 0;

    const syncCanvasSize = (): boolean => {
      const rect = canvas.getBoundingClientRect();
      const nextW = Math.max(1, rect.width);
      const nextH = Math.max(1, rect.height);
      const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);

      const countChanged = uploadParticles(getTargetParticleCount());

      if (
        !countChanged &&
        Math.abs(nextW - width) < 0.5 &&
        Math.abs(nextH - height) < 0.5 &&
        nextDpr === dpr
      ) {
        return false;
      }

      width = nextW;
      height = nextH;
      dpr = nextDpr;
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      [projScaleX, projScaleY] = computeProjScale(width, height);
      gl.viewport(0, 0, canvas.width, canvas.height);
      return true;
    };

    const packWakeUniforms = () => {
      for (let i = 0; i < WAKE_SLOTS; i += 1) {
        const node = wakeNodes[i];
        const pOff = i * 4;
        const mOff = i * 2;
        wakePosBuf[pOff] = node.x;
        wakePosBuf[pOff + 1] = node.y;
        wakePosBuf[pOff + 2] = node.vx;
        wakePosBuf[pOff + 3] = node.vy;
        wakeMetaBuf[mOff] = node.strength;
        wakeMetaBuf[mOff + 1] = 0.185 + Math.min(node.age, 1.0) * 0.15;
      }
    };

    const renderFrame = (timeSec: number) => {
      if (contextLost || gl.isContextLost() || width < 2 || height < 2) return;

      const isLight = theme === "light";
      const themeFloat = isLight ? 1.0 : 0.0;
      const minDim = Math.min(width, height);
      const viewportScale = clamp(minDim / 560, 0.58, 1.24);
      const densityComp = particleCount < DESKTOP_PARTICLES ? 1.08 : 1.0;
      const maxPt = Math.min(hwMaxPoint, 28 * dpr);

      buildRotationMatrix(
        rotMat,
        currentYaw,
        DEFAULT_PITCH_RAD + currentPitchOffset,
        DEFAULT_ROLL_RAD
      );

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.disable(gl.DEPTH_TEST);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);

      // ── Pass 1: Volumetric Core Haze, 3-Arm Nebula & Inner Dust Absorption ──
      gl.blendFuncSeparate(
        gl.SRC_ALPHA,
        gl.ONE_MINUS_SRC_ALPHA,
        gl.ONE,
        gl.ONE_MINUS_SRC_ALPHA
      );
      gl.useProgram(hazeProgram);
      gl.uniformMatrix3fv(hazeUniforms.rot, false, rotMat);
      gl.uniform2f(hazeUniforms.projScale, projScaleX, projScaleY);
      gl.uniform1f(hazeUniforms.camDist, CAM_DIST);
      gl.uniform1f(hazeUniforms.time, timeSec);
      gl.uniform1f(hazeUniforms.theme, themeFloat);
      gl.uniform4fv(hazeUniforms.ripples, ripplesBuf);

      if (isLight) {
        gl.uniform3f(hazeUniforms.coreColor, LIGHT_COLORS.core[0], LIGHT_COLORS.core[1], LIGHT_COLORS.core[2]);
        gl.uniform3f(hazeUniforms.hazeInner, LIGHT_COLORS.hazeInner[0], LIGHT_COLORS.hazeInner[1], LIGHT_COLORS.hazeInner[2]);
        gl.uniform3f(hazeUniforms.hazeOuter, LIGHT_COLORS.hazeOuter[0], LIGHT_COLORS.hazeOuter[1], LIGHT_COLORS.hazeOuter[2]);
        gl.uniform3f(hazeUniforms.outerColor, LIGHT_COLORS.outer[0], LIGHT_COLORS.outer[1], LIGHT_COLORS.outer[2]);
        gl.uniform3f(hazeUniforms.dustColor, LIGHT_COLORS.hazeDust[0], LIGHT_COLORS.hazeDust[1], LIGHT_COLORS.hazeDust[2]);
      } else {
        gl.uniform3f(hazeUniforms.coreColor, DARK_COLORS.core[0], DARK_COLORS.core[1], DARK_COLORS.core[2]);
        gl.uniform3f(hazeUniforms.hazeInner, DARK_COLORS.hazeInner[0], DARK_COLORS.hazeInner[1], DARK_COLORS.hazeInner[2]);
        gl.uniform3f(hazeUniforms.hazeOuter, DARK_COLORS.hazeOuter[0], DARK_COLORS.hazeOuter[1], DARK_COLORS.hazeOuter[2]);
        gl.uniform3f(hazeUniforms.outerColor, DARK_COLORS.outer[0], DARK_COLORS.outer[1], DARK_COLORS.outer[2]);
        gl.uniform3f(hazeUniforms.dustColor, DARK_COLORS.hazeDust[0], DARK_COLORS.hazeDust[1], DARK_COLORS.hazeDust[2]);
      }

      gl.bindVertexArray(hazeVao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // ── Pass 2: 55,000 / 24,000 GPU Spiral Galaxy Particles ──
      if (isLight) {
        // Light mode (ink mode): normal alpha blending (SRC_ALPHA, ONE_MINUS_SRC_ALPHA)
        gl.blendFuncSeparate(
          gl.SRC_ALPHA,
          gl.ONE_MINUS_SRC_ALPHA,
          gl.ONE,
          gl.ONE_MINUS_SRC_ALPHA
        );
      } else {
        // Dark mode (glow mode): additive blending (SRC_ALPHA, ONE) with clean premultiplied alpha
        gl.blendFuncSeparate(
          gl.SRC_ALPHA,
          gl.ONE,
          gl.ONE,
          gl.ONE_MINUS_SRC_ALPHA
        );
      }

      packWakeUniforms();

      gl.useProgram(starProgram);
      gl.uniformMatrix3fv(starUniforms.rot, false, rotMat);
      gl.uniform2f(starUniforms.projScale, projScaleX, projScaleY);
      gl.uniform1f(starUniforms.camDist, CAM_DIST);
      gl.uniform1f(starUniforms.time, timeSec);
      gl.uniform1f(starUniforms.dpr, dpr);
      gl.uniform1f(starUniforms.viewportScale, viewportScale);
      gl.uniform1f(starUniforms.densityComp, densityComp);
      gl.uniform1f(starUniforms.theme, themeFloat);
      gl.uniform1f(starUniforms.maxPointSize, maxPt);
      gl.uniform4fv(starUniforms.wakePos, wakePosBuf);
      gl.uniform2fv(starUniforms.wakeMeta, wakeMetaBuf);
      gl.uniform4fv(starUniforms.ripples, ripplesBuf);

      if (isLight) {
        gl.uniform3f(starUniforms.coreColor, LIGHT_COLORS.core[0], LIGHT_COLORS.core[1], LIGHT_COLORS.core[2]);
        gl.uniform3f(starUniforms.innerColor, LIGHT_COLORS.inner[0], LIGHT_COLORS.inner[1], LIGHT_COLORS.inner[2]);
        gl.uniform3f(starUniforms.midColor, LIGHT_COLORS.mid[0], LIGHT_COLORS.mid[1], LIGHT_COLORS.mid[2]);
        gl.uniform3f(starUniforms.outerColor, LIGHT_COLORS.outer[0], LIGHT_COLORS.outer[1], LIGHT_COLORS.outer[2]);
        gl.uniform3f(starUniforms.rimColor, LIGHT_COLORS.rim[0], LIGHT_COLORS.rim[1], LIGHT_COLORS.rim[2]);
        gl.uniform3f(starUniforms.dustColor, LIGHT_COLORS.hazeDust[0], LIGHT_COLORS.hazeDust[1], LIGHT_COLORS.hazeDust[2]);
        gl.uniform3f(starUniforms.hotColor, LIGHT_COLORS.core[0], LIGHT_COLORS.core[1], LIGHT_COLORS.core[2]);
      } else {
        gl.uniform3f(starUniforms.coreColor, DARK_COLORS.core[0], DARK_COLORS.core[1], DARK_COLORS.core[2]);
        gl.uniform3f(starUniforms.innerColor, DARK_COLORS.inner[0], DARK_COLORS.inner[1], DARK_COLORS.inner[2]);
        gl.uniform3f(starUniforms.midColor, DARK_COLORS.mid[0], DARK_COLORS.mid[1], DARK_COLORS.mid[2]);
        gl.uniform3f(starUniforms.outerColor, DARK_COLORS.outer[0], DARK_COLORS.outer[1], DARK_COLORS.outer[2]);
        gl.uniform3f(starUniforms.rimColor, DARK_COLORS.rim[0], DARK_COLORS.rim[1], DARK_COLORS.rim[2]);
        gl.uniform3f(starUniforms.dustColor, DARK_COLORS.starDust[0], DARK_COLORS.starDust[1], DARK_COLORS.starDust[2]);
        gl.uniform3f(starUniforms.hotColor, DARK_COLORS.hot[0], DARK_COLORS.hot[1], DARK_COLORS.hot[2]);
      }

      gl.bindVertexArray(starVao);
      gl.drawArrays(gl.POINTS, 0, particleCount);
      gl.bindVertexArray(null);
    };

    // Pointer interaction handlers (disabled under prefers-reduced-motion)
    const getNdcFromEvent = (event: PointerEvent): [number, number] | null => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return null;
      const ndcX = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      const ndcY = 1 - ((event.clientY - rect.top) / rect.height) * 2;
      return [ndcX, ndcY];
    };

    const stampWakeNode = (x: number, y: number, vx: number, vy: number, strength: number) => {
      const node = wakeNodes[wakeCursor];
      wakeCursor = (wakeCursor + 1) % WAKE_SLOTS;
      node.x = x;
      node.y = y;
      node.vx = clamp(vx, -2.4, 2.4);
      node.vy = clamp(vy, -2.4, 2.4);
      node.strength = clamp(strength, 0, 1);
      node.age = 0;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (reduced) return;
      const ndc = getNdcFromEvent(event);
      if (!ndc) return;
      const [ndcX, ndcY] = ndc;

      // Subtle camera tilt parallax (+/- 6 deg)
      if (event.pointerType !== "touch") {
        targetYaw = clamp(ndcX, -1, 1) * MAX_PARALLAX_RAD;
        targetPitchOffset = clamp(-ndcY, -1, 1) * MAX_PARALLAX_RAD;
      }

      const hit = intersectDiscPlane(ndcX, ndcY, rotMat, projScaleX, projScaleY);
      if (!hit) return;

      const [hx, hy] = hit;
      const now = performance.now();

      if (!pointerActive) {
        pointerActive = true;
        lastDiscX = hx;
        lastDiscY = hy;
        smoothVelX = 0;
        smoothVelY = 0;
        lastPointerMoveMs = now;
        lastWakeEmitMs = now;
        stampWakeNode(hx, hy, 0, 0, 0.36);
        return;
      }

      const dtSec = Math.max((now - lastPointerMoveMs) * 0.001, 0.004);
      const rawVx = (hx - lastDiscX) / dtSec;
      const rawVy = (hy - lastDiscY) / dtSec;
      const velBlend = 1 - Math.exp(-dtSec * 14);
      smoothVelX += (clamp(rawVx, -3.2, 3.2) - smoothVelX) * velBlend;
      smoothVelY += (clamp(rawVy, -3.2, 3.2) - smoothVelY) * velBlend;

      const moveDist = Math.hypot(hx - lastDiscX, hy - lastDiscY);
      lastDiscX = hx;
      lastDiscY = hy;
      lastPointerMoveMs = now;

      if (now - lastWakeEmitMs >= WAKE_EMIT_INTERVAL_MS || moveDist > 0.055) {
        const speed = Math.hypot(smoothVelX, smoothVelY);
        const strength = clamp(0.28 + speed * 0.38, 0.28, 1.0);
        stampWakeNode(hx, hy, smoothVelX, smoothVelY, strength);
        lastWakeEmitMs = now;
      }
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (reduced) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;

      const ndc = getNdcFromEvent(event);
      if (!ndc) return;
      const hit = intersectDiscPlane(ndc[0], ndc[1], rotMat, projScaleX, projScaleY);
      if (!hit) return;

      const [hx, hy] = hit;
      const dist = Math.hypot(hx, hy);
      const clampedX = dist > 1.25 ? (hx / dist) * 1.25 : hx;
      const clampedY = dist > 1.25 ? (hy / dist) * 1.25 : hy;

      // Spawn expanding radial density ripple in 3-slot ring buffer
      const rOff = rippleCursor * 4;
      rippleCursor = (rippleCursor + 1) % RIPPLE_SLOTS;
      ripplesBuf[rOff] = clampedX;
      ripplesBuf[rOff + 1] = clampedY;
      ripplesBuf[rOff + 2] = elapsedSec;
      ripplesBuf[rOff + 3] = 1.0;

      // Also seed a subtle gentle local wake pulse at click center
      stampWakeNode(clampedX, clampedY, 0, 0, 0.52);
    };

    const handlePointerLeave = () => {
      pointerActive = false;
      targetYaw = 0;
      targetPitchOffset = 0;
      smoothVelX = 0;
      smoothVelY = 0;
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (scrollResumeTimer !== null) {
        window.clearTimeout(scrollResumeTimer);
        scrollResumeTimer = null;
      }
    };

    let lastNow = performance.now();

    const tick = (now: number) => {
      if (!isVisible || hidden || contextLost) {
        rafId = 0;
        return;
      }

      const dt = clamp((now - lastNow) * 0.001, 0, 0.05);
      lastNow = now;
      elapsedSec += dt;

      // Smooth camera parallax damping
      const parallaxEase = 1 - Math.exp(-dt * 5.2);
      currentYaw += (targetYaw - currentYaw) * parallaxEase;
      currentPitchOffset += (targetPitchOffset - currentPitchOffset) * parallaxEase;

      // Smooth exponential decay of wake trail (~0.7s graceful relaxation)
      const wakeDecay = Math.exp(-dt / WAKE_DECAY_TAU);
      const velDecay = Math.exp(-dt * 3.4);
      for (let i = 0; i < WAKE_SLOTS; i += 1) {
        const node = wakeNodes[i];
        if (node.strength > 0.001) {
          node.age += dt;
          node.strength *= wakeDecay;
          node.vx *= velDecay;
          node.vy *= velDecay;
          if (node.strength < 0.002 || node.age > 1.1) {
            node.strength = 0;
          }
        }
      }

      // Expire finished ripples
      for (let i = 0; i < RIPPLE_SLOTS; i += 1) {
        const off = i * 4;
        if (ripplesBuf[off + 3] > 0.5 && elapsedSec - ripplesBuf[off + 2] >= RIPPLE_DURATION_SEC) {
          ripplesBuf[off + 3] = 0;
        }
      }

      renderFrame(elapsedSec);
      rafId = requestAnimationFrame(tick);
    };

    const handleContextRestored = () => {
      contextLost = false;
      setContextEpoch((epoch) => epoch + 1);
    };

    const handleScrollActivity = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (scrollResumeTimer !== null) {
        window.clearTimeout(scrollResumeTimer);
      }
      scrollResumeTimer = window.setTimeout(() => {
        scrollResumeTimer = null;
        if (isVisible && !hidden && !contextLost && !reduced && !rafId) {
          lastNow = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      }, 180);
    };

    const handleVisibilityChange = () => {
      hidden = document.hidden;
      if (hidden) {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        if (scrollResumeTimer !== null) {
          window.clearTimeout(scrollResumeTimer);
          scrollResumeTimer = null;
        }
      } else if (isVisible && !contextLost && !reduced && !rafId && scrollResumeTimer === null) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    // Initial sizing & observers
    syncCanvasSize();
    const resizeObserver = new ResizeObserver(() => {
      if (syncCanvasSize() && isVisible) {
        renderFrame(reduced ? STATIC_TIME_SEC : elapsedSec);
      }
    });
    resizeObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      const nextTheme = readTheme();
      if (nextTheme !== theme) {
        theme = nextTheme;
        if (isVisible) {
          renderFrame(reduced ? STATIC_TIME_SEC : elapsedSec);
        }
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    const intersectionObserver =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              const entry = entries[entries.length - 1];
              if (!entry) return;
              const nextVisible = entry.isIntersecting;
              if (nextVisible === isVisible) return;
              isVisible = nextVisible;
              if (!isVisible) {
                if (rafId) {
                  cancelAnimationFrame(rafId);
                  rafId = 0;
                }
              } else if (reduced) {
                renderFrame(STATIC_TIME_SEC);
              } else if (!hidden && !contextLost && !rafId && scrollResumeTimer === null) {
                lastNow = performance.now();
                rafId = requestAnimationFrame(tick);
              }
            },
            { threshold: 0.01 }
          )
        : null;
    intersectionObserver?.observe(canvas);

    if (!reduced) {
      window.addEventListener("wheel", handleScrollActivity, { capture: true, passive: true });
      window.addEventListener("scroll", handleScrollActivity, { capture: true, passive: true });
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointerleave", handlePointerLeave);
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    if (reduced) {
      // Static rich frame with zero RAF loop; re-renders on resize or theme change
      renderFrame(STATIC_TIME_SEC);
    } else if (!hidden) {
      lastNow = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      if (scrollResumeTimer !== null) {
        window.clearTimeout(scrollResumeTimer);
        scrollResumeTimer = null;
      }
      if (!reduced) {
        window.removeEventListener("wheel", handleScrollActivity, { capture: true });
        window.removeEventListener("scroll", handleScrollActivity, { capture: true });
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
      intersectionObserver?.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointerleave", handlePointerLeave);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);

      gl.bindVertexArray(null);
      gl.bindBuffer(gl.ARRAY_BUFFER, null);
      gl.deleteBuffer(starVbo);
      gl.deleteVertexArray(starVao);
      gl.deleteVertexArray(hazeVao);
      gl.deleteProgram(starProgram);
      gl.deleteProgram(hazeProgram);
    };
  }, [reduced, use2DFallback, contextEpoch]);

  return (
    <canvas
      key={`${use2DFallback ? "2d" : "gl"}-${contextEpoch}`}
      ref={canvasRef}
      aria-hidden="true"
      className="galaxy-canvas block h-full w-full select-none"
    />
  );
}
