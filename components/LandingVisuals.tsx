"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Page-wide ambient field: slow drifting points, faint links between close ones ---------- */
export function AmbientField() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!;
    const ctx = cv.getContext("2d")!;
    const still = reduced();
    const pts = Array.from({ length: 90 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00006,
      vy: -0.00004 - Math.random() * 0.00006,
      a: 0.08 + Math.random() * 0.22,
      r: Math.random() < 0.12 ? 1.6 : 1,
      i,
    }));
    let raf = 0;
    const frame = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (cv.width !== Math.round(w * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const sy = window.scrollY * 0.00004; // a little parallax with the scroll
      for (const p of pts) {
        if (!still) {
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
        }
      }
      const P = pts.map((p) => ({ x: p.x * w, y: ((((p.y - sy) % 1) + 1) % 1) * h, a: p.a, r: p.r }));
      for (let i = 0; i < P.length; i++)
        for (let j = i + 1; j < P.length; j++) {
          const d = Math.hypot(P[i].x - P[j].x, P[i].y - P[j].y);
          if (d < 130) {
            ctx.strokeStyle = `rgba(255,255,255,${0.05 * (1 - d / 130)})`;
            ctx.beginPath();
            ctx.moveTo(P[i].x, P[i].y);
            ctx.lineTo(P[j].x, P[j].y);
            ctx.stroke();
          }
        }
      for (const p of P) {
        ctx.fillStyle = `rgba(255,255,255,${p.a})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      if (!still) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    const on = () => still && requestAnimationFrame(frame);
    window.addEventListener("resize", on);
    window.addEventListener("scroll", on, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", on);
      window.removeEventListener("scroll", on);
    };
  }, []);
  return <canvas ref={ref} aria-hidden className="pointer-events-none fixed inset-0 z-0 h-screen w-screen" />;
}

/* ---------- In-view hook + reveal wrapper ---------- */
export function useInView<T extends HTMLElement>(threshold = 0.35) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (reduced()) return setSeen(true);
    const el = ref.current!;
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold });
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, seen };
}

export function Reveal({ children, className = "", delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const { ref, seen } = useInView<HTMLDivElement>(0.15);
  return (
    <div
      ref={ref}
      className={`transition-[opacity,transform] duration-700 ease-[cubic-bezier(.2,.8,.2,1)] ${seen ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ---------- Count from a to b when visible ---------- */
export function useCount(from: number, to: number, on: boolean, ms = 1400) {
  const [v, setV] = useState(from);
  useEffect(() => {
    if (!on) return;
    if (reduced()) return setV(to);
    let raf = 0;
    const t0 = performance.now();
    const step = (t: number) => {
      const k = clamp((t - t0) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      setV(Math.round(from + (to - from) * e));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [from, to, on, ms]);
  return v;
}

/* ---------- A founder's week: 7 day columns that fill when visible ---------- */
export function WeekBars({ hours, on, bad }: { hours: number; on: boolean; bad: boolean }) {
  // Weekdays first (up to 10 h), the rest spills into the weekend.
  const days = [0, 0, 0, 0, 0, 0, 0];
  let left = hours;
  for (let d = 0; d < 5; d++) {
    days[d] = Math.min(10, left / (5 - d) + 1.2 * Math.sin(d * 1.7 + hours));
    left -= days[d];
  }
  days[5] = Math.max(0, left * 0.6);
  days[6] = Math.max(0, left * 0.4);
  return (
    <div className="mt-5">
      <div className="flex h-16 items-end gap-1.5">
        {days.map((d, i) => (
          <span key={i} className="relative flex-1 overflow-hidden rounded-[4px] bg-white/[.05]" style={{ height: "100%" }}>
            <span
              className={`absolute inset-x-0 bottom-0 rounded-[4px] transition-[height] duration-1000 ease-[cubic-bezier(.2,.8,.2,1)] ${i > 4 && d > 0.5 ? "bg-bad" : bad ? "bg-bad/70" : "bg-white/70"}`}
              style={{ height: on ? `${Math.max(3, (d / 14) * 100)}%` : "3%", transitionDelay: `${i * 70}ms` }}
            />
          </span>
        ))}
      </div>
      <div className="mt-1.5 flex justify-between font-mono text-[length:calc(10px*var(--fs))] uppercase text-faint">
        {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
          <span key={i} className="flex-1 text-center">
            {d}
          </span>
        ))}
      </div>
    </div>
  );
}

/* ---------- Mini product visuals for the six steps ---------- */
const dot = (cls = "") => <span className={`inline-block h-2.5 w-2.5 rounded-full ${cls}`} />;

export function MiniOrg() {
  return (
    <svg viewBox="0 0 220 110" className="h-full w-full" aria-hidden>
      {[
        [60, 20, 30, 80],
        [60, 20, 90, 80],
        [160, 20, 150, 80],
        [160, 20, 200, 80],
      ].map(([a, b, c, d], i) => (
        <line key={i} x1={a} y1={b} x2={c} y2={d} stroke="rgba(255,255,255,.25)" />
      ))}
      <line x1="60" y1="20" x2="120" y2="80" stroke="rgb(255 92 80)" strokeDasharray="3 3" className="animate-[dash_1.2s_linear_infinite]" />
      <line x1="160" y1="20" x2="120" y2="80" stroke="rgb(255 92 80)" strokeDasharray="3 3" className="animate-[dash_1.2s_linear_infinite]" />
      {[60, 160].map((x) => (
        <circle key={x} cx={x} cy="20" r="7" fill="#f7f8f8" />
      ))}
      {[30, 90, 150, 200].map((x) => (
        <circle key={x} cx={x} cy="80" r="5" fill="rgba(255,255,255,.7)" />
      ))}
      <circle cx="120" cy="80" r="6" fill="rgb(255 92 80)">
        <animate attributeName="r" values="6;8;6" dur="1.6s" repeatCount="indefinite" />
      </circle>
      <text x="120" y="102" textAnchor="middle" fill="rgb(255 92 80)" style={{ fontSize: 10, fontWeight: 600 }}>
        two bosses
      </text>
    </svg>
  );
}

export function MiniHandoff() {
  return (
    <div className="space-y-2">
      {[
        ["Posting on TikTok", "Lina", 6],
        ["Customer DMs", "Eli", 5],
        ["Approving invoices", "Rhea", 3],
      ].map(([t, who, h], i) => (
        <div key={t as string} className="flex items-center gap-2 rounded-[10px] bg-white/[.04] px-3 py-2 ring-1 ring-white/[.06]">
          <span className="min-w-0 flex-1 truncate text-[length:calc(12px*var(--fs))] text-muted line-through decoration-white/30">{t}</span>
          <span
            className="flex shrink-0 animate-[slidein_3.6s_ease-in-out_infinite] items-center gap-1 rounded-full bg-goodsoft px-2 py-0.5 text-[length:calc(11px*var(--fs))] font-medium text-good"
            style={{ animationDelay: `${i * 400}ms` }}
          >
            → {who} · −{h} h
          </span>
        </div>
      ))}
    </div>
  );
}

export function MiniGoal() {
  return (
    <div className="rounded-[12px] bg-white/[.04] p-3 ring-1 ring-white/[.06]">
      <p className="text-[length:calc(11px*var(--fs))] font-medium uppercase tracking-[0.06em] text-faint">Key Result</p>
      <p className="mt-1 text-[length:calc(13px*var(--fs))] text-muted">
        Reply to <span className="rounded bg-white/10 px-1 text-fg">90%</span> of DMs within 4 h by{" "}
        <span className="rounded bg-white/10 px-1 text-fg">31 Mar</span>
      </p>
      <p className="mt-2 flex items-center gap-1.5 text-[length:calc(12px*var(--fs))] font-medium text-good">
        {dot("bg-good animate-pulse")} measurable: number + date
      </p>
    </div>
  );
}

export function MiniStyles() {
  const cells = [
    ["S3", "Support"],
    ["S2", "Coach"],
    ["S4", "Delegate"],
    ["S1", "Direct"],
  ];
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {cells.map(([k, n], i) => (
        <div
          key={k}
          className="animate-[cycle_6s_ease-in-out_infinite] rounded-[10px] bg-white/[.04] px-3 py-2.5 ring-1 ring-white/[.06]"
          style={{ animationDelay: `${i * 1.5}s` }}
        >
          <p className="font-mono text-[length:calc(11px*var(--fs))] text-faint">{k}</p>
          <p className="text-[length:calc(14px*var(--fs))] font-medium">{n}</p>
        </div>
      ))}
    </div>
  );
}

export function MiniPulse() {
  const v = [4.2, 3.6, 2.4, 3.9, 4.4];
  return (
    <div className="flex h-24 items-end gap-2">
      {v.map((x, i) => (
        <span key={i} className="flex flex-1 flex-col items-center gap-1">
          <span
            className={`w-full origin-bottom animate-[breathe_2.4s_ease-in-out_infinite] rounded-[5px] ${x < 3 ? "bg-bad" : "bg-white/60"}`}
            style={{ height: `${(x / 5) * 80}px`, animationDelay: `${i * 160}ms` }}
          />
          <span className={`num font-mono text-[length:calc(10px*var(--fs))] ${x < 3 ? "text-bad" : "text-faint"}`}>{x.toFixed(1)}</span>
        </span>
      ))}
    </div>
  );
}

export function MiniPhases() {
  return (
    <div className="grid grid-cols-3 gap-2">
      {["Unfreeze", "Change", "Refreeze"].map((p, i) => (
        <div key={p} className="rounded-[10px] bg-white/[.04] p-2.5 ring-1 ring-white/[.06]">
          <p className="text-[length:calc(11px*var(--fs))] font-medium text-muted">
            {i + 1}. {p}
          </p>
          <div className="mt-2 space-y-1.5">
            {Array.from({ length: 3 - (i === 2 ? 1 : 0) }, (_, k) => (
              <span
                key={k}
                className="block h-1.5 animate-[fill_4s_ease-in-out_infinite] rounded-full bg-white/50"
                style={{ animationDelay: `${i * 0.9 + k * 0.25}s`, width: `${90 - k * 22}%` }}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
