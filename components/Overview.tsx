"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { SIM, breakPoints, snapshot, type Mode } from "@/lib/sim";
import { founderLoad, founders } from "@/lib/calc";
import type { Signal } from "@/lib/health";
import type { Team } from "@/lib/types";
import { Button, Card, Details, Segmented } from "./ui";

export function Overview({ t, go, simple }: { t: Team; go: (v: number) => void; signals: Signal[]; simple?: boolean }) {
  const today = Math.min(SIM.max, Math.max(SIM.min, t.people.length || SIM.min));
  const [n, setN] = useState(today);
  useEffect(() => setN(today), [today]);
  const [mode, setMode] = useState<Mode>("asis");
  const [touched, setTouched] = useState(false);
  const s = snapshot(n, mode);
  const asis = snapshot(n, "asis");
  const over = s.hours > SIM.limit;
  const pct = ((n - SIM.min) / (SIM.max - SIM.min)) * 100;

  // Real team: busiest founder now vs. after every possible hand-off.
  const loads = founders(t).map((f) => {
    const l = founderLoad(t, f);
    return { f, now: l.hours, after: l.hours - l.handOff.filter((x) => x.handTo).reduce((a, x) => a + x.hours, 0) };
  });
  const top = loads.reduce<(typeof loads)[number] | null>((b, x) => (!b || x.now > b.now ? x : b), null);

  const header = (
    <header>
      <h1 className="text-[length:calc(34px*var(--fs))] font-semibold leading-[1.05] tracking-[-0.035em] sm:text-[length:calc(46px*var(--fs))]">
        Stop being the bottleneck.
      </h1>
      <p className="mt-3 text-[length:calc(17px*var(--fs))] leading-relaxed text-muted">
        Outgrow tells every hire <b className="text-fg">who their boss is</b>, <b className="text-fg">what their goal is</b> and{" "}
        <b className="text-fg">what they decide alone</b>, so the founders get their week back.
      </p>
    </header>
  );
  const beforeAfter = top && (
    <Card>
      <p className="text-[length:calc(13px*var(--fs))] text-muted">
        {top.f.name}, founder of {t.company || "your start-up"}
      </p>
      <div className="mt-2 flex items-center gap-4 sm:gap-6">
        <div>
          <p className="text-[length:calc(12px*var(--fs))] font-medium text-faint">Today</p>
          <p
            className={`num text-[length:calc(44px*var(--fs))] font-semibold leading-none tracking-[-0.04em] sm:text-[length:calc(56px*var(--fs))] ${top.now > SIM.limit ? "text-bad" : ""}`}
          >
            {top.now} h
          </p>
        </div>
        <ArrowRight size={28} className="mt-5 shrink-0 text-faint" />
        <div>
          <p className="text-[length:calc(12px*var(--fs))] font-medium text-faint">With Outgrow</p>
          <p className="num text-[length:calc(44px*var(--fs))] font-semibold leading-none tracking-[-0.04em] text-good sm:text-[length:calc(56px*var(--fs))]">
            {top.after} h
          </p>
        </div>
        <p className="ml-auto hidden text-right text-[length:calc(13px*var(--fs))] text-muted sm:block">
          hours a week
          <br />
          limit {SIM.limit} h
        </p>
      </div>
    </Card>
  );
  const cta = (
    <Button className="!h-12 w-full !text-[length:calc(15px*var(--fs))] sm:w-auto sm:!px-6" onClick={() => go(1)}>
      Fix it for {t.company || "your team"} <ArrowRight size={16} />
    </Button>
  );
  const toggle = (
    <Segmented
      value={mode}
      onChange={setMode}
      options={[
        {
          value: "asis",
          label: (
            <>
              <span className="h-1.5 w-1.5 rounded-full bg-bad" />
              Today
            </>
          ),
        },
        {
          value: "outgrow",
          label: (
            <>
              <span className="h-1.5 w-1.5 rounded-full bg-good" />
              With Outgrow
            </>
          ),
        },
      ]}
    />
  );
  const slider = (
    <div className="pl-[calc(0.5rem+1.5%)] pr-[calc(0.5rem+5.4%)] sm:pl-[calc(0.75rem+1.5%)] sm:pr-[calc(0.75rem+5.4%)]">
      <div className="relative h-0">
        {!touched && (
          <span
            className="pointer-events-none absolute -top-9 -translate-x-1/2 animate-bounce whitespace-nowrap rounded-full bg-key px-2.5 py-1 text-[length:calc(12px*var(--fs))] font-semibold text-keyfg shadow-card"
            style={{ left: `${pct}%` }}
          >
            ← drag to grow →
          </span>
        )}
      </div>
      <input
        aria-label="Team size"
        type="range"
        min={SIM.min}
        max={SIM.max}
        value={n}
        onChange={(e) => {
          setN(Number(e.target.value));
          setTouched(true);
        }}
        className="sim w-full"
        style={{ ["--p" as string]: `${pct}%` }}
      />
      <div className="mt-1 flex justify-between text-[length:calc(11px*var(--fs))] text-faint">
        <span>5 people</span>
        <span>25 people</span>
      </div>
    </div>
  );
  const result = (
    <p className="m-5 mt-3 text-[length:calc(14px*var(--fs))] leading-snug">
      {mode === "asis" ? (
        over ? (
          <>
            <b className="text-bad">{s.hours - SIM.limit} h over a healthy 50 h week.</b>{" "}
            {!simple && <span className="text-muted">Switch to “With Outgrow”.</span>}
          </>
        ) : (
          <span className="text-muted">Still fine. Drag right and watch it break at {breakPoints().find((b) => b.id === "hours")?.at} people.</span>
        )
      ) : (
        <b className="text-good">{asis.hours - s.hours} h a week back for the founder.</b>
      )}
    </p>
  );
  const bigHours = (
    <div>
      <p className="text-[length:calc(13px*var(--fs))] text-muted">Busiest founder at {n} people</p>
      <p className={`num mt-1 text-[length:calc(52px*var(--fs))] font-semibold leading-none tracking-[-0.04em] ${over ? "text-bad" : "text-good"}`}>
        {s.hours} h<span className="ml-1.5 text-[length:calc(16px*var(--fs))] font-medium tracking-normal text-faint">/ week</span>
      </p>
    </div>
  );

  if (simple)
    return (
      <div className="w-full space-y-5 pt-1">
        {header}
        <Card className="!p-0">
          <div className="p-5 pb-8">{bigHours}</div>
          {slider}
          {result}
        </Card>
        {cta}
        <Details label="chart and numbers">
          {beforeAfter}
          <Card className="!p-0">
            <div className="flex justify-end p-4 pb-0">{toggle}</div>
            <div className="px-2 pt-3 sm:px-3">
              <HoursChart n={n} mode={mode} />
            </div>
          </Card>
        </Details>
      </div>
    );

  return (
    <div className="mx-auto w-full max-w-[760px] space-y-6 pt-2">
      {header}
      {beforeAfter}
      {cta}
      <p className="pt-4 text-[length:calc(15px*var(--fs))] font-semibold tracking-[-0.01em]">Every new hire makes it worse</p>
      <Card className="!p-0">
        <div className="flex flex-wrap items-end justify-between gap-4 p-5 pb-0">
          {bigHours}
          {toggle}
        </div>
        <div className="px-2 pt-3 sm:px-3">
          <HoursChart n={n} mode={mode} />
        </div>
        {slider}
        {result}
      </Card>
    </div>
  );
}

function HoursChart({ n, mode }: { n: number; mode: Mode }) {
  const W = 520;
  const H = 200;
  const pad = { l: 8, r: 28, t: 30, b: 8 };
  const yMin = 30;
  const yMax = 80;
  const x = (v: number) => pad.l + ((v - SIM.min) / (SIM.max - SIM.min)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (Math.min(yMax, v) - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);
  const range = Array.from({ length: SIM.max - SIM.min + 1 }, (_, i) => SIM.min + i);
  const line = (m: Mode) => range.map((v, i) => `${i ? "L" : "M"}${x(v).toFixed(1)},${y(snapshot(v, m).hours).toFixed(1)}`).join(" ");
  const area = (m: Mode) => `${line(m)} L${x(SIM.max)},${H - pad.b} L${x(SIM.min)},${H - pad.b} Z`;
  const cur = snapshot(n, mode);
  const col = mode === "asis" ? "rgb(var(--bad))" : "rgb(var(--good))";
  const tipX = Math.min(W - pad.r - 64, Math.max(pad.l, x(n) - 32));
  const bps = breakPoints();

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Busiest founder hours per week by team size">
      <defs>
        <linearGradient id="fillA" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={col} stopOpacity=".2" />
          <stop offset="1" stopColor={col} stopOpacity="0" />
        </linearGradient>
      </defs>
      {[30, 40, 50, 60, 70, 80].map((v) => (
        <g key={v}>
          <line
            x1={pad.l}
            x2={W - pad.r}
            y1={y(v)}
            y2={y(v)}
            stroke="rgb(var(--line))"
            strokeDasharray={v === 50 ? "0" : "2 4"}
            strokeWidth={v === 50 ? 1.5 : 1}
          />
          <text x={W - pad.r + 6} y={y(v) + 3.5} style={{ fontSize: "calc(10px * var(--fs))" }} fill="rgb(var(--faint))" className="num">
            {v}h
          </text>
        </g>
      ))}
      <text x={pad.l + 2} y={y(50) - 6} style={{ fontSize: "calc(10px * var(--fs))" }} fontWeight="600" fill="rgb(var(--muted))">
        50 h limit
      </text>
      <path d={area(mode)} fill="url(#fillA)" />
      <path d={line(mode === "asis" ? "outgrow" : "asis")} fill="none" stroke="rgb(var(--faint))" strokeWidth="1.25" strokeDasharray="3 3" opacity=".7" />
      <path d={line(mode)} fill="none" stroke={col} strokeWidth="2.25" strokeLinejoin="round" />
      {mode === "asis" &&
        bps.map((b) => (
          <circle
            key={b.id}
            cx={x(b.at)}
            cy={y(snapshot(b.at, "asis").hours)}
            r="3"
            fill={b.at <= n ? col : "rgb(var(--surface))"}
            stroke={col}
            strokeWidth="1.5"
          />
        ))}
      <line x1={x(n)} x2={x(n)} y1={y(cur.hours)} y2={H - pad.b} stroke="rgb(var(--fg))" strokeDasharray="2 3" opacity=".3" />
      <circle cx={x(n)} cy={y(cur.hours)} r="5.5" fill="rgb(var(--surface))" stroke={col} strokeWidth="2.5" />
      <g transform={`translate(${tipX}, ${Math.max(0, y(cur.hours) - 34)})`}>
        <rect width="64" height="22" rx="7" fill="rgb(var(--key))" />
        <text x="32" y="15" textAnchor="middle" style={{ fontSize: "calc(11px * var(--fs))" }} fontWeight="600" fill="rgb(var(--keyfg))" className="num">
          {n} · {cur.hours} h
        </text>
      </g>
    </svg>
  );
}
