import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";

type ThemeMode = "dark" | "light";

const STATIC_TIME_SEC = 14.5;

function readTheme(): ThemeMode {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.getAttribute("data-theme") === "light"
    ? "light"
    : "dark";
}

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

const VERTEX_SHADER = `#version 300 es
precision highp float;

void main() {
  vec2 pos = vec2(
    (gl_VertexID == 1) ? 3.0 : -1.0,
    (gl_VertexID == 2) ? 3.0 : -1.0
  );
  gl_Position = vec4(pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform float uTheme;    // 0.0 = dark, 1.0 = light
uniform vec2 uPointer;   // normalized [-1, 1] x [-1, 1]
uniform float uPress;    // [0, 1] gentle rim boost on press

out vec4 fragColor;

const int MAX_STEPS = 48;
const float MAX_DIST = 42.0;
const mat2 FBM_ROT = mat2(0.80, -0.60, 0.60, 0.80);

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

// C2-continuous quintic value noise so grazing normals stay liquid-silk smooth
float valueNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = hash12(i);
  float b = hash12(i + vec2(1.0, 0.0));
  float c = hash12(i + vec2(0.0, 1.0));
  float d = hash12(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// 4 smooth rotated octaves for fluid silk-ribbon ridges without craggy noise
float fbmSilk(vec2 p) {
  float v = 0.0;
  float a = 0.54;
  for (int i = 0; i < 4; i++) {
    v += a * valueNoise(p);
    p = FBM_ROT * p * 1.94 + vec2(13.7, 7.9);
    a *= 0.47;
  }
  return v;
}

// 2.5D U-shaped valley heightfield: wide open floor + sweeping outer flanks + liquid-silk folds
float terrainHeight(vec2 xz) {
  float ax = max(abs(xz.x), 1e-4);
  float wall = pow(ax / 17.4, 2.38) * 9.2;

  // Flowing low-to-mid-frequency domain-warped undulations (~0.16..0.22 scale)
  vec2 q = vec2(xz.x * 0.20, xz.y * 0.165);
  vec2 warp = vec2(
    valueNoise(q * 0.65 + vec2(3.7, 1.9)),
    valueNoise(q * 0.65 + vec2(11.3, 6.8))
  ) - 0.5;
  vec2 qw = q + warp * 1.38;

  float folds = fbmSilk(qw) - 0.5;
  float broadWave = valueNoise(vec2(
    xz.x * 0.11 + warp.x * 0.60,
    xz.y * 0.095 + warp.y * 0.60
  )) - 0.5;

  // Strongest on the outer rising U-walls, whisper-subtle on the serene valley floor
  float wallPresence = smoothstep(2.8, 13.6, ax);
  float foldAmp = mix(0.38, 3.25, wallPresence);
  float broadAmp = mix(0.20, 1.75, wallPresence);

  return wall + folds * foldAmp + broadWave * broadAmp;
}

// Central-difference heightfield normal with distance-adaptive anti-alias epsilon
vec3 calcNormal(vec2 xz, float t) {
  float eps = clamp(0.016 + t * 0.0028, 0.018, 0.11);
  float hL = terrainHeight(xz - vec2(eps, 0.0));
  float hR = terrainHeight(xz + vec2(eps, 0.0));
  float hD = terrainHeight(xz - vec2(0.0, eps));
  float hU = terrainHeight(xz + vec2(0.0, eps));
  return normalize(vec3(hL - hR, 2.0 * eps, hD - hU));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uResolution) / max(uResolution.y, 1.0);

  // Calm endless forward glide down the open U-valley
  float zCam = uTime * 0.24;
  vec3 ro = vec3(0.0, 4.9, zCam);

  // Gentle downward tilt (~0.06 rad) & subtle roll (~0.032 rad)
  vec3 forward = normalize(vec3(0.0, -0.06, 1.0));
  float roll = 0.032 + 0.008 * sin(zCam * 0.18);
  vec3 worldUp = vec3(sin(roll), cos(roll), 0.0);
  vec3 right = normalize(cross(worldUp, forward));
  vec3 up = cross(forward, right);

  // Wide FOV (~1.05) keeps upper-center ~55% pure calm void while walls sweep both flanks
  vec3 rd = normalize(forward * 1.05 + right * uv.x + up * uv.y);

  // ── Palette ──
  vec3 darkVoid = vec3(0.0392, 0.0392, 0.0431);     // #0A0A0B
  vec3 silverPearl = vec3(0.9176, 0.9098, 0.9569);  // #EAE8F4
  vec3 twilightLav = vec3(0.6510, 0.5804, 0.8314);  // #A694D4

  vec3 lightMist = vec3(0.9608, 0.9608, 0.9686);    // #F5F5F7
  vec3 slatePlum = vec3(0.3686, 0.2941, 0.5451);    // #5E4B8B
  vec3 silverInk = vec3(0.2471, 0.2471, 0.2745);    // #3F3F46

  // ── Heightfield Ray-Marching with Binary Refinement ──
  float t = 0.0;
  float prevT = 0.0;
  bool hit = false;
  bool crossed = false;

  for (int i = 0; i < MAX_STEPS; i++) {
    vec3 p = ro + rd * t;
    float h = p.y - terrainHeight(p.xz);
    float epsHit = 0.0035 * (1.0 + t * 0.10);

    if (h < 0.0) {
      hit = true;
      crossed = true;
      break;
    }
    if (h < epsHit) {
      hit = true;
      break;
    }

    prevT = t;
    // Lipschitz-safe conservative step scale tightening on steeper outer walls
    float wallSlopeEst = 1.0 + 0.11 * abs(p.x);
    float stepScale = 0.62 / wallSlopeEst;
    float minStep = 0.032 + t * 0.003;
    float maxStep = 1.25 + t * 0.025;
    t += clamp(h * stepScale, minStep, maxStep);

    if (t > MAX_DIST) break;
  }

  // Binary search refinement on crossing for razor-sharp, artifact-free hairlines
  if (crossed) {
    float lo = prevT;
    float hi = t;
    for (int j = 0; j < 5; j++) {
      float mid = 0.5 * (lo + hi);
      vec3 pm = ro + rd * mid;
      if (pm.y - terrainHeight(pm.xz) < 0.0) {
        hi = mid;
      } else {
        lo = mid;
      }
    }
    t = 0.5 * (lo + hi);
  }

  vec3 colDark = darkVoid;
  vec3 colLight = lightMist;

  if (hit && t < MAX_DIST) {
    vec3 p = ro + rd * t;
    vec3 N = calcNormal(p.xz, t);
    vec3 V = -rd;

    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fres = max(1.0 - ndv, 1e-4);

    // Gossamer grazing Fresnel silhouette signature
    float rimSharp = pow(fres, 6.2);
    float rimSoft = pow(fres, 2.8) * 0.14;

    // Subtle pointer-steered grazing catcher that glides across silk folds
    vec3 lightDir = normalize(vec3(-uPointer.x * 0.80, 0.42 - uPointer.y * 0.24, -0.58));
    float slopeCatch = clamp(dot(N, lightDir) * 0.5 + 0.5, 0.0, 1.0);
    float pointerGlide = mix(0.76, 1.24, smoothstep(0.18, 0.92, slopeCatch));
    float pressBoost = 1.0 + uPress * 0.22;

    // Keep flat valley floor whisper-subtle while tilted ridge folds catch full crisp rims
    float ridgeCatch = mix(0.28, 1.0, smoothstep(0.05, 0.36, 1.0 - N.y));
    float glint = pow(fres, 9.5) * smoothstep(0.38, 0.95, slopeCatch) * 0.20;

    // Minimal ambient rock diffuse (< 0.02) so rock body stays pure void/mist with zero blobs
    float microDiff = max(dot(N, lightDir), 0.0) * 0.015;

    // Smooth exponential distance fade reaching pure void/mist by t ~ 36
    float distFade = exp(-pow(max(t / 19.8, 1e-4), 2.35)) * (1.0 - smoothstep(28.0, 38.5, t));
    float midDist = smoothstep(8.0, 26.0, t);

    // ── Dark Mode: pure #0A0A0B body + silver-pearl & subtle twilight-lavender gossamer rims ──
    vec3 crispCol = mix(silverPearl, twilightLav, 0.16 + 0.14 * midDist);
    vec3 mistCol = mix(silverPearl, twilightLav, 0.34 + 0.18 * midDist);

    vec3 surfDark = darkVoid
      + mistCol * microDiff
      + crispCol * ((rimSharp * 0.88 + glint) * ridgeCatch * pointerGlide * pressBoost)
      + mistCol * (rimSoft * mix(0.55, 1.0, ridgeCatch) * pointerGlide * pressBoost);

    colDark = mix(darkVoid, surfDark, distFade);

    // ── Light Mode: clean #F5F5F7 alabaster mist + translucent silver-ink / slate-plum hairlines ──
    vec3 lightHairCol = mix(silverInk, slatePlum, 0.38 + 0.22 * midDist);
    float lightInk = clamp(
      ((rimSharp * 0.64 + glint * 0.45) * ridgeCatch + rimSoft * 0.50 * mix(0.42, 1.0, ridgeCatch))
      * pointerGlide * pressBoost,
      0.0,
      0.72
    );
    vec3 surfLight = mix(lightMist, lightHairCol, lightInk + microDiff * 0.55);

    colLight = mix(lightMist, surfLight, distFade);
  }

  vec3 col = mix(colDark, colLight, uTheme);

  // Subtle micro-grain (~0.005 amplitude) to eliminate dark gradient banding
  float grain = (hash12(gl_FragCoord.xy + fract(uTime * 0.37) * 173.0) - 0.5) * 0.010;
  col = clamp(col + grain, 0.0, 1.0);

  fragColor = vec4(col, 1.0);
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

function createProgram(
  gl: WebGL2RenderingContext,
  vsSource: string,
  fsSource: string
): WebGLProgram | null {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSource);
  if (!vs) return null;
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSource);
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

export default function RavineBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [fallback, setFallback] = useState(false);
  const [contextEpoch, setContextEpoch] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "high-performance",
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      setFallback(true);
      return;
    }

    const program = createProgram(gl, VERTEX_SHADER, FRAGMENT_SHADER);
    if (!program) {
      setFallback(true);
      return;
    }

    const vao = gl.createVertexArray();
    if (!vao) {
      gl.deleteProgram(program);
      setFallback(true);
      return;
    }

    const uResolution = gl.getUniformLocation(program, "uResolution");
    const uTime = gl.getUniformLocation(program, "uTime");
    const uTheme = gl.getUniformLocation(program, "uTheme");
    const uPointer = gl.getUniformLocation(program, "uPointer");
    const uPress = gl.getUniformLocation(program, "uPress");

    let targetTheme = readTheme() === "light" ? 1 : 0;
    let currentTheme = targetTheme;

    let targetPointerX = 0;
    let targetPointerY = 0;
    let pointerX = 0;
    let pointerY = 0;

    let targetPress = 0;
    let currentPress = 0;

    let elapsedSec = STATIC_TIME_SEC;
    let contextLost = false;
    let hidden = typeof document !== "undefined" ? document.hidden : false;
    let rafId = 0;
    let scrollResumeTimer: number | null = null;
    let widthPx = 1;
    let heightPx = 1;

    const syncCanvasSize = (): boolean => {
      const rect = canvas.getBoundingClientRect();
      const cssW = Math.max(1, rect.width || window.innerWidth);
      const cssH = Math.max(1, rect.height || window.innerHeight);
      // Cap DPR at 0.75..0.85 to lighten fragment work while keeping gossamer hairlines crisp
      const maxDpr = cssW > 1920 ? 0.75 : 0.85;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const nextW = Math.max(1, Math.round(cssW * dpr));
      const nextH = Math.max(1, Math.round(cssH * dpr));
      if (nextW === widthPx && nextH === heightPx) return false;
      widthPx = nextW;
      heightPx = nextH;
      canvas.width = nextW;
      canvas.height = nextH;
      gl.viewport(0, 0, nextW, nextH);
      return true;
    };

    const renderFrame = (timeSec: number) => {
      if (contextLost) return;
      gl.useProgram(program);
      gl.uniform2f(uResolution, widthPx, heightPx);
      gl.uniform1f(uTime, timeSec);
      gl.uniform1f(uTheme, currentTheme);
      gl.uniform2f(uPointer, pointerX, pointerY);
      gl.uniform1f(uPress, currentPress);

      gl.bindVertexArray(vao);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindVertexArray(null);
    };

    const handlePointerMove = (event: PointerEvent) => {
      const w = Math.max(window.innerWidth, 1);
      const h = Math.max(window.innerHeight, 1);
      targetPointerX = clamp((event.clientX / w) * 2 - 1, -1, 1);
      targetPointerY = clamp((event.clientY / h) * 2 - 1, -1, 1);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      targetPress = 1;
    };

    const handlePointerRelease = () => {
      targetPress = 0;
    };

    const handlePointerLeave = () => {
      targetPointerX = 0;
      targetPointerY = 0;
      targetPress = 0;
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

    const handleContextRestored = () => {
      contextLost = false;
      setContextEpoch((epoch) => epoch + 1);
    };

    let lastNow = performance.now();
    let lastRenderMs = -Infinity;

    const tick = (now: number) => {
      if (hidden || contextLost) {
        rafId = 0;
        return;
      }

      if (now - lastRenderMs < 32) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const dt = clamp((now - lastNow) * 0.001, 0, 0.05);
      lastNow = now;
      lastRenderMs = now;
      elapsedSec += dt;

      const pointerEase = 1 - Math.exp(-dt * 4.5);
      pointerX += (targetPointerX - pointerX) * pointerEase;
      pointerY += (targetPointerY - pointerY) * pointerEase;

      const pressEase = 1 - Math.exp(-dt * 8.0);
      currentPress += (targetPress - currentPress) * pressEase;

      const themeEase = 1 - Math.exp(-dt * 9.0);
      currentTheme += (targetTheme - currentTheme) * themeEase;
      if (Math.abs(targetTheme - currentTheme) < 0.001) {
        currentTheme = targetTheme;
      }

      renderFrame(elapsedSec);
      rafId = requestAnimationFrame(tick);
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
        if (!hidden && !contextLost && !reduced && !rafId) {
          lastNow = performance.now();
          rafId = requestAnimationFrame(tick);
        }
      }, 240);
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
      } else if (!reduced && !contextLost && !rafId && scrollResumeTimer === null) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    syncCanvasSize();

    const resizeObserver = new ResizeObserver(() => {
      if (syncCanvasSize()) {
        renderFrame(reduced ? STATIC_TIME_SEC : elapsedSec);
      }
    });
    resizeObserver.observe(canvas);

    const themeObserver = new MutationObserver(() => {
      const next = readTheme() === "light" ? 1 : 0;
      if (next !== targetTheme) {
        targetTheme = next;
        if (reduced) {
          currentTheme = next;
          renderFrame(STATIC_TIME_SEC);
        }
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });

    if (!reduced) {
      window.addEventListener("pointermove", handlePointerMove, { passive: true });
      window.addEventListener("pointerdown", handlePointerDown, { passive: true });
      window.addEventListener("pointerup", handlePointerRelease, { passive: true });
      window.addEventListener("pointercancel", handlePointerRelease, { passive: true });
      window.addEventListener("blur", handlePointerLeave, { passive: true });
      window.addEventListener("wheel", handleScrollActivity, { capture: true, passive: true });
      window.addEventListener("scroll", handleScrollActivity, { capture: true, passive: true });
      document.addEventListener("visibilitychange", handleVisibilityChange);
    }
    canvas.addEventListener("webglcontextlost", handleContextLost);
    canvas.addEventListener("webglcontextrestored", handleContextRestored);

    if (reduced) {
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
      resizeObserver.disconnect();
      themeObserver.disconnect();
      if (!reduced) {
        window.removeEventListener("pointermove", handlePointerMove);
        window.removeEventListener("pointerdown", handlePointerDown);
        window.removeEventListener("pointerup", handlePointerRelease);
        window.removeEventListener("pointercancel", handlePointerRelease);
        window.removeEventListener("blur", handlePointerLeave);
        window.removeEventListener("wheel", handleScrollActivity, { capture: true });
        window.removeEventListener("scroll", handleScrollActivity, { capture: true });
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      }
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      canvas.removeEventListener("webglcontextrestored", handleContextRestored);

      gl.bindVertexArray(null);
      gl.deleteVertexArray(vao);
      gl.deleteProgram(program);
    };
  }, [reduced, contextEpoch]);

  if (fallback) {
    return (
      <div
        aria-hidden="true"
        className="h-full w-full"
        style={{
          background:
            "radial-gradient(ellipse 36% 86% at 4% 62%, color-mix(in srgb, var(--accent-soft) 14%, transparent), transparent 72%), radial-gradient(ellipse 36% 86% at 96% 62%, color-mix(in srgb, var(--accent-soft) 14%, transparent), transparent 72%), radial-gradient(ellipse 64% 34% at 50% 96%, color-mix(in srgb, var(--accent) 10%, transparent), transparent 74%), var(--bg-void)",
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="block h-full w-full select-none"
    />
  );
}
