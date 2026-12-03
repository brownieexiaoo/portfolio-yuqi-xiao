import { useEffect, useRef } from "react";
import { useReducedMotion } from "../hooks/useReducedMotion";
import { useRail } from "./Rail";

const SIZE = 430;
const CENTER = SIZE / 2;
const RADIUS = 186;
const SURFACE_POINTS = 850;
const BUCKETS = 10;

type Point = readonly [number, number, number];

const toRad = (deg: number) => (deg * Math.PI) / 180;

/** Evenly spaced points on the unit sphere (golden-angle spiral). */
function fibonacciSphere(count: number): Point[] {
  const points: Point[] = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i += 1) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(Math.max(0, 1 - y * y));
    const theta = golden * i;
    points.push([Math.cos(theta) * r, y, Math.sin(theta) * r]);
  }
  return points;
}

/** Parallel ring of points at a fixed latitude. */
function latRing(latDeg: number, count: number): Point[] {
  const lat = toRad(latDeg);
  const cl = Math.cos(lat);
  const y = Math.sin(lat);
  const ring: Point[] = [];
  for (let i = 0; i < count; i += 1) {
    const lon = (i / count) * Math.PI * 2;
    ring.push([Math.sin(lon) * cl, y, Math.cos(lon) * cl]);
  }
  return ring;
}

/** Meridian ring of points at a fixed longitude. */
function lonRing(lonDeg: number, count: number): Point[] {
  const lon = toRad(lonDeg);
  const sl = Math.sin(lon);
  const cl = Math.cos(lon);
  const ring: Point[] = [];
  for (let i = 1; i < count; i += 1) {
    const lat = (i / count) * Math.PI * 2;
    ring.push([Math.sin(lat) * cl, Math.cos(lat), Math.sin(lat) * sl]);
  }
  return ring;
}

const fromLatLon = (latDeg: number, lonDeg: number): Point => {
  const lat = toRad(latDeg);
  const lon = toRad(lonDeg);
  const cl = Math.cos(lat);
  return [cl * Math.sin(lon), Math.sin(lat), cl * Math.cos(lon)];
};

// weight: 1 = full-strength surface dot, <1 = dimmer helper ring
const SURFACE = fibonacciSphere(SURFACE_POINTS).map((p) => ({ p, w: 1 }));
const RINGS = [
  ...[-60, -30, 0, 30, 60].flatMap((lat) => latRing(lat, 96)),
  ...[-120, -60, 0, 60, 120].flatMap((lon) => lonRing(lon, 64)),
].map((p) => ({ p, w: 0.55 }));

const ALL_POINTS = [...SURFACE, ...RINGS];

// Hangzhou (current city) and Edinburgh (MSc alma mater).
const BEACONS = [fromLatLon(30.27, 120.15), fromLatLon(55.95, -3.19)];

const PALETTE = {
  dark: {
    dot: "255, 255, 255",
    rim: "rgba(255, 255, 255, 0.08)",
    accent: "74, 222, 128",
    backdrop: [
      [0, "rgba(255, 255, 255, 0.075)"],
      [0.62, "rgba(255, 255, 255, 0.03)"],
      [1, "rgba(255, 255, 255, 0.012)"],
    ],
  },
  light: {
    dot: "39, 39, 42",
    rim: "rgba(24, 24, 27, 0.08)",
    accent: "22, 163, 74",
    backdrop: [
      [0, "rgba(255, 255, 255, 1)"],
      [0.62, "rgba(244, 244, 246, 1)"],
      [1, "rgba(233, 233, 238, 1)"],
    ],
  },
} as const;

export default function DottedGlobe() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const yawRef = useRef(-0.55);
  const pitchRef = useRef(0.34);
  const dragRef = useRef<{ id: number; x: number; y: number } | null>(null);
  const spinRef = useRef({ yaw: 0, pitch: 0 });
  const { theme } = useRail();
  const reduced = useReducedMotion();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = SIZE * dpr;
    canvas.height = SIZE * dpr;
    const palette = PALETTE[theme];

    const buckets: number[][] = Array.from({ length: BUCKETS }, () => []);

    const draw = (time: number) => {
      const yaw = yawRef.current;
      const pitch = pitchRef.current;
      const cy = Math.cos(yaw);
      const sy = Math.sin(yaw);
      const cp = Math.cos(pitch);
      const sp = Math.sin(pitch);

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, SIZE, SIZE);

      // Glass sphere so the dots read as a solid, half-lit planet.
      const backdrop = ctx.createRadialGradient(
        CENTER - 66,
        CENTER - 82,
        RADIUS * 0.12,
        CENTER,
        CENTER,
        RADIUS
      );
      for (const [stop, color] of palette.backdrop) backdrop.addColorStop(stop, color);
      ctx.beginPath();
      ctx.arc(CENTER, CENTER, RADIUS, 0, Math.PI * 2);
      ctx.fillStyle = backdrop;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = palette.rim;
      ctx.stroke();

      for (const bucket of buckets) bucket.length = 0;

      for (let i = 0; i < ALL_POINTS.length; i += 1) {
        const { p, w } = ALL_POINTS[i];
        const x1 = p[0] * cy + p[2] * sy;
        const z1 = p[2] * cy - p[0] * sy;
        const y1 = p[1] * cp - z1 * sp;
        const z2 = z1 * cp + p[1] * sp;

        const front = z2 > 0 ? z2 : 0;
        const level = front ** 0.8;
        const bucket = Math.min(BUCKETS - 1, Math.floor(level * BUCKETS));
        const radius = 0.75 + level * 0.55;

        buckets[bucket].push(
          CENTER + x1 * RADIUS,
          CENTER - y1 * RADIUS,
          radius * (w < 1 ? 0.85 : 1)
        );
      }

      for (let b = 0; b < BUCKETS; b += 1) {
        const coords = buckets[b];
        if (coords.length === 0) continue;
        // Back-facing dots stay faintly visible, as if seen through glass.
        const alpha = 0.1 + (b / (BUCKETS - 1)) * 0.66;
        ctx.beginPath();
        for (let i = 0; i < coords.length; i += 3) {
          ctx.moveTo(coords[i] + coords[i + 2], coords[i + 1]);
          ctx.arc(coords[i], coords[i + 1], coords[i + 2], 0, Math.PI * 2);
        }
        ctx.fillStyle = `rgba(${palette.dot}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      const pulse = (Math.sin(time / 620) + 1) / 2;

      for (const p of BEACONS) {
        const x1 = p[0] * cy + p[2] * sy;
        const z1 = p[2] * cy - p[0] * sy;
        const y1 = p[1] * cp - z1 * sp;
        const z2 = z1 * cp + p[1] * sp;
        if (z2 <= 0.04) continue;

        const x = CENTER + x1 * RADIUS;
        const y = CENTER - y1 * RADIUS;
        const fade = Math.min(1, z2 * 1.8);
        const core = 2.6 + z2 * 1.6;

        ctx.beginPath();
        ctx.arc(x, y, core + 5, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${palette.accent}, ${0.14 * fade})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, core + 1.5 + pulse * 6.5, 0, Math.PI * 2);
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(${palette.accent}, ${(1 - pulse) * 0.55 * fade})`;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(x, y, core, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${palette.accent}, ${0.9 * fade})`;
        ctx.fill();
      }
    };

    let frame = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(48, now - last);
      last = now;
      if (!dragRef.current) {
        yawRef.current += (0.00011 + spinRef.current.yaw) * dt;
        pitchRef.current += spinRef.current.pitch * dt * 0.5;
        spinRef.current.yaw *= 0.94;
        spinRef.current.pitch *= 0.9;
        pitchRef.current = Math.max(-0.9, Math.min(0.9, pitchRef.current));
      }
      draw(now);
      frame = requestAnimationFrame(tick);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      dragRef.current = { id: event.pointerId, x: event.clientX, y: event.clientY };
      spinRef.current = { yaw: 0, pitch: 0 };
      canvas.setPointerCapture(event.pointerId);
      canvas.style.cursor = "grabbing";
    };

    const handlePointerMove = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      yawRef.current += dx * 0.0075;
      pitchRef.current = Math.max(-0.9, Math.min(0.9, pitchRef.current + dy * 0.006));
      spinRef.current = { yaw: dx * 0.00022, pitch: dy * 0.00014 };
      if (reduced) draw(performance.now());
    };

    const endDrag = (event: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag || drag.id !== event.pointerId) return;
      dragRef.current = null;
      if (canvas.hasPointerCapture(event.pointerId)) {
        canvas.releasePointerCapture(event.pointerId);
      }
      canvas.style.cursor = "grab";
    };

    canvas.style.cursor = "grab";
    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    if (reduced) {
      draw(performance.now());
    } else {
      frame = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", endDrag);
      canvas.removeEventListener("pointercancel", endDrag);
    };
  }, [theme, reduced]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ width: "100%", height: "100%", touchAction: "none" }}
      className="block select-none"
    />
  );
}
