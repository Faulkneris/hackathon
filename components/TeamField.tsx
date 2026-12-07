"use client";

import { useEffect, useRef } from "react";
import { snapshot } from "@/lib/sim";

// The team as a point cloud. `progress` 0..1 comes from the scroll:
// 0 -> .6  the team grows 5 -> 25, every hire wired straight to the 3 founders (they swell and turn red past 50 h)
// .6 -> 1  Outgrow rewires it into a tree: founders -> 5 team leads -> hires. The red drains away.
const HIRES = 22;
const RED = [255, 92, 80];

function rand(seed: number) {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}
const smooth = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type P = { x: number; y: number };
const F_A: P[] = [
  { x: -0.2, y: 0.08 },
  { x: 0, y: -0.12 },
  { x: 0.2, y: 0.08 },
];
const F_B: P[] = [
  { x: -0.5, y: -0.72 },
  { x: 0, y: -0.72 },
  { x: 0.5, y: -0.72 },
];
// Hire i: chaotic ring around the founders (A) and a place in the tree (B)
const H_A: P[] = Array.from({ length: HIRES }, (_, i) => {
  const a = i * 2.39996 + rand(i) * 0.4;
  const r = 0.5 + rand(i + 50) * 0.42;
  return { x: Math.cos(a) * r * 1.35, y: Math.sin(a) * r };
});
const LEADS = 5;
const H_B: P[] = Array.from({ length: HIRES }, (_, i) => {
  if (i < LEADS) return { x: -0.88 + i * 0.44, y: -0.12 };
  const k = i - LEADS;
  const lead = k % LEADS;
  const row = Math.floor(k / LEADS);
  const off = ((row % 2 ? 1 : -1) * (0.07 + row * 0.03)) / 1;
  return { x: -0.88 + lead * 0.44 + off, y: 0.38 + row * 0.2 };
});
const bossA = (i: number) => [i % 3, ...(i % 5 === 4 ? [(i + 1) % 3] : [])];
const parentB = (i: number): { kind: "f" | "h"; id: number } =>
  i < LEADS ? { kind: "f", id: Math.min(2, Math.floor((i * 3) / LEADS)) } : { kind: "h", id: (i - LEADS) % LEADS };

export function TeamField({
  progress,
  className = "",
  centered = false,
}: {
  progress: React.MutableRefObject<number>;
  className?: string;
  centered?: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const stars = Array.from({ length: 260 }, (_, i) => ({ x: rand(i + 900), y: rand(i + 1900), a: 0.04 + rand(i + 2900) * 0.16, s: rand(i + 3900) }));
    let raf = 0;
    let shown = 0; // eased progress

    const frame = (time: number) => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      shown += (progress.current - shown) * (still ? 1 : 0.12);
      const p = shown;
      const grow = smooth(p / 0.55);
      const re = smooth((p - 0.62) / 0.3);
      const n = Math.round(5 + 20 * grow);
      const visible = n - 3;
      const hours = lerp(snapshot(n, "asis").hours, snapshot(25, "outgrow").hours, re);
      const heat = Math.max(0, Math.min(1, (hours - 46) / 24)) * (1 - re);

      // stage: wide screens put the figure right of the headline
      const wide = w > 900 && !centered;
      const cx = wide ? w * 0.68 : w * 0.5;
      const cy = centered ? h * 0.5 : wide ? h * 0.52 : h * 0.76;
      const R = centered ? Math.min(w * 0.42, h * 0.42) : wide ? Math.min(w * 0.26, h * 0.4) : Math.min(w * 0.4, h * 0.17);
      const at = (a: P, b: P) => ({ x: cx + lerp(a.x, b.x, re) * R, y: cy + lerp(a.y, b.y, re) * R });

      // starfield
      const t = still ? 0 : time / 1000;
      for (const s of stars) {
        ctx.fillStyle = `rgba(255,255,255,${s.a * (0.7 + 0.3 * Math.sin(t * 0.6 + s.s * 6))})`;
        ctx.fillRect(s.x * w, (s.y * h + t * (4 + s.s * 6)) % h, 1, 1);
      }

      const F = F_A.map((a, i) => at(a, F_B[i]));
      const H = H_A.map((a, i) => at(a, H_B[i]));
      const alive = (i: number) => (re > 0 ? 1 : Math.max(0, Math.min(1, visible - i)));

      // edges
      const edge = (a: P, b: P, alpha: number, red = false) => {
        if (alpha <= 0.01) return;
        ctx.strokeStyle = red ? `rgba(${RED},${alpha})` : `rgba(255,255,255,${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      };
      const pulses: { a: P; b: P; speed: number; seed: number; red: boolean }[] = [];
      for (let i = 0; i < HIRES; i++) {
        const al = alive(i);
        if (!al) continue;
        bossA(i).forEach((f, k) => {
          const red = k > 0;
          edge(H[i], F[f], al * (1 - re) * (red ? 0.55 : 0.16), red);
          if (re < 0.5) pulses.push({ a: H[i], b: F[f], speed: 0.35 + grow * 0.5, seed: i * 7 + k, red });
        });
        const par = parentB(i);
        const to = par.kind === "f" ? F[par.id] : H[par.id];
        edge(H[i], to, re * 0.28);
        if (re > 0.5) pulses.push({ a: to, b: H[i], speed: 0.25, seed: i * 11, red: false });
      }
      if (re > 0) for (let f = 0; f < 2; f++) edge(F[f], F[f + 1], re * 0.12);

      // pulses: questions flowing into the founders, then direction flowing down the tree
      if (!still)
        for (const q of pulses) {
          const u = (t * q.speed + rand(q.seed) * 10) % 1;
          ctx.fillStyle = q.red ? `rgba(${RED},.9)` : "rgba(255,255,255,.75)";
          ctx.beginPath();
          ctx.arc(lerp(q.a.x, q.b.x, u), lerp(q.a.y, q.b.y, u), 1.3, 0, Math.PI * 2);
          ctx.fill();
        }

      // hires
      for (let i = 0; i < HIRES; i++) {
        const al = alive(i);
        if (!al) continue;
        const lead = re > 0.5 && i < LEADS;
        ctx.fillStyle = `rgba(237,240,244,${0.9 * al})`;
        ctx.beginPath();
        ctx.arc(H[i].x, H[i].y, (lead ? 3.6 : 2.6) * (0.6 + 0.4 * al), 0, Math.PI * 2);
        ctx.fill();
      }

      // founders: the light source. They swell and redden with their week.
      const fr = 5 + Math.max(0, hours - 40) * 0.35;
      for (const f of F) {
        const col = heat > 0 ? RED.map((c, k) => Math.round(lerp(255, c, heat))) : [255, 255, 255];
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, fr * 7);
        g.addColorStop(0, `rgba(${col},${0.22 + heat * 0.18})`);
        g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, fr * 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgb(${col})`;
        ctx.beginPath();
        ctx.arc(f.x, f.y, fr, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!still || Math.abs(progress.current - shown) > 0.001) raf = requestAnimationFrame(frame);
      else raf = 0;
    };
    raf = requestAnimationFrame(frame);
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame);
    };
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", kick);
      window.removeEventListener("resize", kick);
    };
  }, [progress, centered]);

  return <canvas ref={ref} aria-hidden className={`pointer-events-none h-full w-full ${className}`} />;
}
