"use client";

import { useState } from "react";
import { SIM, breakPoints, snapshot, type Mode } from "@/lib/sim";
import type { Signal } from "@/lib/health";
import type { Team } from "@/lib/types";
import { Avatar, Tag } from "./ui";

const FOUNDERS = ["Mia", "Jonas", "Ava"];
const VIEW_NAMES = ["", "Team", "Structure scan", "Role cards", "Leadership match", "Team pulse", "Change plan"];

export function Overview({ t, go, signals }: { t: Team; go: (v: number) => void; signals: Signal[] }) {
  const today = Math.min(SIM.max, Math.max(SIM.min, t.people.length || SIM.min));
  const [n, setN] = useState(today);
  const [mode, setMode] = useState<Mode>("asis");
  const s = snapshot(n, mode);
  const asis = snapshot(n, "asis");
  const bps = breakPoints();
  const broken = bps.filter((b) => b.at <= n);
  const next = bps.find((b) => b.at > n);
  const pct = ((n - SIM.min) / (SIM.max - SIM.min)) * 100;

  return (
    <>
      {/* Heading */}
      <header className="flex flex-col gap-4 pb-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="mb-3 flex items-center gap-2">
            <Tag tone="brand">Growth simulator</Tag>
            <span className="text-[12px] text-ink-400">Fayol · Lewin · Kotter</span>
          </div>
          <h1 className="text-[30px] font-semibold leading-[1.08] tracking-[-0.03em] sm:text-[36px] xl:text-[42px]">
            <span className="text-ink-400">From 5 to 25 people.</span>
            <br />
            See what breaks before it does.
          </h1>
          <p className="mt-3 max-w-[520px] text-[14px] leading-relaxed text-ink-500">
            Drag the team size. Outgrow shows where founders become the bottleneck, and the fix to start before you get there.
          </p>
        </div>
        <div className="w-full sm:w-[260px]">
          <ModeToggle mode={mode} setMode={setMode} />
        </div>
      </header>

      {/* Stage */}
      <section className="overflow-hidden rounded-[20px] bg-white shadow-card">
        {/* Slider row */}
        <div className="border-b border-ink-100 px-4 pb-5 pt-4 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-[12px] font-medium text-ink-500">Team size</p>
              <p className="num mt-0.5 text-[44px] font-semibold leading-none tracking-[-0.04em]">
                {n}
                <span className="ml-1.5 text-[15px] font-medium tracking-normal text-ink-400">people</span>
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-right sm:grid-cols-4">
              <Kpi label="Busiest founder" value={`${s.hours} h`} bad={s.hours > SIM.limit} />
              <Kpi label="Reports / founder" value={`${s.founderReports}`} bad={s.founderReports > 5} />
              <Kpi label="Two bosses" value={`${s.twoBosses}`} bad={s.twoBosses > 0} />
              <Kpi label="Decisions waiting" value={`${s.approvals}/wk`} bad={s.approvals > 30} />
            </div>
          </div>
          <div className="relative mt-5">
            <input
              aria-label="Team size"
              type="range"
              min={SIM.min}
              max={SIM.max}
              value={n}
              onChange={(e) => setN(Number(e.target.value))}
              className="sim w-full"
              style={{ ["--p" as string]: `${pct}%` }}
            />
            <div className="relative mt-2 h-4 text-[11px] text-ink-400">
              <span className="absolute left-0">5</span>
              {bps.map((b) =>
                b.at <= SIM.max ? (
                  <span
                    key={b.id}
                    className={`absolute top-0 h-1.5 w-1.5 -translate-x-1/2 rounded-full ${mode === "asis" ? "bg-bad-500" : "bg-brand-500"}`}
                    style={{ left: `${((b.at - SIM.min) / (SIM.max - SIM.min)) * 100}%` }}
                    title={`${b.at}: ${b.title}`}
                  />
                ) : null,
              )}
              <button
                type="button"
                onClick={() => setN(today)}
                className="absolute -translate-x-1/2 whitespace-nowrap font-medium text-ink-700 underline decoration-ink-300 underline-offset-2"
                style={{ left: `${((today - SIM.min) / (SIM.max - SIM.min)) * 100}%`, top: 8 }}
              >
                {t.company || "You"} today
              </button>
              <span className="absolute right-0">25</span>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-[1.05fr_1fr]">
          {/* Org chart */}
          <div className="border-b border-ink-100 p-4 sm:p-6 lg:border-b-0 lg:border-r">
            <div className="mb-3 flex items-center justify-between">
              <p className="text-[13px] font-medium">Org chart at {n}</p>
              <Legend mode={mode} />
            </div>
            <OrgViz n={n} mode={mode} />
          </div>

          {/* Chart */}
          <div className="p-4 sm:p-6">
            <div className="mb-1 flex items-center justify-between">
              <p className="text-[13px] font-medium">Busiest founder&apos;s week</p>
              <span className="text-[11px] text-ink-400">h / week · 50 h = limit</span>
            </div>
            <HoursChart n={n} mode={mode} />
            <div className="mt-3 rounded-xl bg-ink-50 px-3 py-2.5 text-[13px]">
              {mode === "asis" ? (
                next ? (
                  <p>
                    <b className="font-semibold">Next break at {next.at} people:</b> {next.title.toLowerCase()}.{" "}
                    <span className="text-ink-500">
                      Lewin says unfreeze first: start the change at <b className="text-ink-900">{Math.max(SIM.min, next.at - 2)}</b>, not after.
                    </span>
                  </p>
                ) : (
                  <p>
                    <b className="font-semibold">{broken.length} things are broken.</b> <span className="text-ink-500">Switch to “With Outgrow” to see the fixed structure.</span>
                  </p>
                )
              ) : (
                <p>
                  <b className="font-semibold text-brand-700">{asis.hours - s.hours} h/week back</b> for the busiest founder at {n} people.{" "}
                  <span className="text-ink-500">Stays under 50 h all the way to 25.</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Breaking points */}
        <div className="border-t border-ink-100">
          <div className="flex items-center justify-between px-4 pt-4 sm:px-6">
            <p className="text-[13px] font-medium">
              Breaking points <span className="text-ink-400">· {mode === "asis" ? `${broken.length} of ${bps.length} broken at ${n}` : `${broken.length} fixed by Outgrow`}</span>
            </p>
          </div>
          <ul className="divide-y divide-ink-100 px-2 pb-2 pt-2 sm:px-4">
            {bps.map((b) => {
              const hit = b.at <= n;
              return (
                <li key={b.id}>
                  <button type="button" onClick={() => go(b.step)} className="flex w-full items-start gap-3 rounded-xl px-2 py-3 text-left hover:bg-ink-50">
                    <span
                      className={`num mt-0.5 flex h-7 w-9 shrink-0 items-center justify-center rounded-lg text-[12px] font-semibold ${
                        !hit ? "bg-ink-100 text-ink-400" : mode === "asis" ? "bg-bad-50 text-bad-600" : "bg-brand-50 text-brand-700"
                      }`}
                    >
                      {b.at}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className={`text-[14px] font-medium ${hit ? "text-ink-900" : "text-ink-500"}`}>{b.title}</span>
                        <Tag>{b.theory}</Tag>
                      </span>
                      <span className="mt-0.5 block text-[13px] leading-snug text-ink-500">
                        {mode === "outgrow" ? <>Fix: {b.fix}</> : b.symptom}
                      </span>
                    </span>
                    <span className={`mt-1 shrink-0 text-[12px] font-medium ${!hit ? "text-ink-400" : mode === "asis" ? "text-bad-600" : "text-brand-700"}`}>
                      {!hit ? `in ${b.at - n} hire${b.at - n === 1 ? "" : "s"}` : mode === "asis" ? "Broken" : "Fixed ✓"}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* CTA */}
      <section className="flex flex-col items-start justify-between gap-3 rounded-[20px] bg-ink-900 px-5 py-5 text-white sm:flex-row sm:items-center sm:px-6">
        <div>
          <p className="text-[15px] font-semibold">Fix it before it breaks.</p>
          <p className="text-[13px] text-white/60">Six steps turn your real team into clear roles, goals and a change plan.</p>
        </div>
        <button
          type="button"
          onClick={() => go(1)}
          className="h-9 shrink-0 rounded-[10px] bg-white px-4 text-[13px] font-medium text-ink-900 shadow-[inset_0_-1px_0_rgba(0,0,0,0.08)] hover:bg-ink-100"
        >
          Build our change plan →
        </button>
      </section>

      {/* Health */}
      <section>
        <div className="mb-3 mt-4 flex items-end justify-between">
          <div>
            <h2 className="text-[17px] font-semibold tracking-[-0.01em]">{t.company || "Your team"} today</h2>
            <p className="text-[13px] text-ink-500">Live from the six steps. Tap a card to fix it.</p>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
          {signals.map((x) => (
            <button
              key={x.view}
              type="button"
              onClick={() => go(x.view)}
              className="group rounded-2xl bg-white p-4 text-left shadow-card transition-shadow hover:shadow-[0_0_0_1px_rgba(16,18,24,0.12),0_8px_24px_-12px_rgba(16,18,24,0.18)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium text-ink-400">
                  {x.view}. {VIEW_NAMES[x.view]}
                </span>
                {x.count > 0 ? (
                  <span className="h-2 w-2 rounded-full bg-bad-500" />
                ) : (
                  <span className="h-2 w-2 rounded-full bg-brand-500" />
                )}
              </div>
              <p className="num mt-2 text-[26px] font-semibold leading-none tracking-[-0.03em]">{x.value}</p>
              <p className="mt-1 text-[13px] font-medium">{x.label}</p>
              <p className="mt-0.5 line-clamp-2 text-[12px] leading-snug text-ink-500">{x.detail}</p>
            </button>
          ))}
        </div>
      </section>
    </>
  );
}

function ModeToggle({ mode, setMode }: { mode: Mode; setMode: (m: Mode) => void }) {
  return (
    <div className="flex gap-0.5 rounded-xl bg-ink-200/60 p-[3px]">
      {(
        [
          ["asis", "As-is"],
          ["outgrow", "With Outgrow"],
        ] as [Mode, string][]
      ).map(([m, l]) => (
        <button
          key={m}
          type="button"
          onClick={() => setMode(m)}
          className={`flex h-9 flex-1 items-center justify-center gap-1.5 rounded-[9px] text-[13px] font-medium transition-colors ${
            mode === m ? "bg-white text-ink-900 shadow-keylight" : "text-ink-500 hover:text-ink-900"
          }`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${m === "asis" ? "bg-bad-500" : "bg-brand-500"}`} />
          {l}
        </button>
      ))}
    </div>
  );
}

function Kpi({ label, value, bad }: { label: string; value: string; bad: boolean }) {
  return (
    <div>
      <p className={`num text-[17px] font-semibold tracking-[-0.02em] transition-colors ${bad ? "text-bad-600" : "text-ink-900"}`}>{value}</p>
      <p className="whitespace-nowrap text-[11px] text-ink-400">{label}</p>
    </div>
  );
}

function Legend({ mode }: { mode: Mode }) {
  return (
    <div className="flex items-center gap-3 text-[11px] text-ink-500">
      <span className="flex items-center gap-1">
        <span className="h-2.5 w-2.5 rounded-full bg-ink-300" /> Hire
      </span>
      {mode === "outgrow" ? (
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-brand-500" /> Team lead
        </span>
      ) : (
        <span className="flex items-center gap-1">
          <span className="h-2.5 w-2.5 rounded-full bg-bad-500" /> Two bosses
        </span>
      )}
    </div>
  );
}

function OrgViz({ n, mode }: { n: number; mode: Mode }) {
  const s = snapshot(n, mode);
  const cols: { leads: number[]; plain: number; bad: number }[] = FOUNDERS.map(() => ({ leads: [], plain: 0, bad: 0 }));

  if (mode === "asis") {
    for (let i = 0; i < s.hires; i++) cols[i % 3].plain++;
    // two-boss hires sit under the first founder and are claimed by a second
    for (let i = 0; i < s.twoBosses; i++) cols[i % 3].bad++;
  } else if (s.leads) {
    const members = s.hires - s.leads;
    const perLead = Array.from({ length: s.leads }, (_, i) => Math.floor(members / s.leads) + (i < members % s.leads ? 1 : 0));
    perLead.forEach((m, i) => cols[i % 3].leads.push(m));
  } else {
    for (let i = 0; i < s.hires; i++) cols[i % 3].plain++;
  }

  return (
    <div className="grid grid-cols-3 gap-2">
      {FOUNDERS.map((f, i) => {
        const c = cols[i];
        const reports = mode === "asis" || !s.leads ? c.plain : c.leads.length;
        const over = reports > 5 || (i === 0 && s.hours > SIM.limit);
        return (
          <div key={f} className="flex flex-col items-center">
            <div className="relative">
              <Avatar name={f} size={40} ring={over ? "bad" : undefined} />
              {over && (
                <span className="num absolute -right-2 -top-1.5 rounded-full bg-bad-500 px-1 text-[10px] font-semibold text-white">
                  {i === 0 && s.hours > SIM.limit ? `${s.hours}h` : `${reports}`}
                </span>
              )}
            </div>
            <p className="mt-1.5 text-[12px] font-medium">{f}</p>
            <p className="text-[10px] text-ink-400">{reports} report{reports === 1 ? "" : "s"}</p>
            <span className="my-2 h-4 w-px bg-ink-200" />
            {c.leads.length ? (
              <div className="flex w-full flex-col items-center gap-2">
                {c.leads.map((m, j) => (
                  <div key={j} className="w-full rounded-xl bg-brand-50/70 px-1.5 pb-2 pt-1.5 ring-1 ring-brand-100">
                    <div className="mx-auto mb-1.5 h-3.5 w-3.5 rounded-full bg-brand-500 ring-2 ring-white" />
                    <Dots count={m} bad={0} />
                  </div>
                ))}
              </div>
            ) : (
              <Dots count={c.plain} bad={c.bad} />
            )}
          </div>
        );
      })}
    </div>
  );
}

function Dots({ count, bad }: { count: number; bad: number }) {
  return (
    <div className="flex max-w-[96px] flex-wrap justify-center gap-1">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={`h-3.5 w-3.5 rounded-full transition-colors ${i < bad ? "bg-bad-500" : "bg-ink-300"}`} />
      ))}
    </div>
  );
}

function HoursChart({ n, mode }: { n: number; mode: Mode }) {
  const W = 520;
  const H = 210;
  const pad = { l: 30, r: 10, t: 12, b: 24 };
  const yMin = 30;
  const yMax = 80;
  const x = (v: number) => pad.l + ((v - SIM.min) / (SIM.max - SIM.min)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - (Math.min(yMax, v) - yMin) / (yMax - yMin)) * (H - pad.t - pad.b);
  const range = Array.from({ length: SIM.max - SIM.min + 1 }, (_, i) => SIM.min + i);
  const path = (m: Mode) => range.map((v, i) => `${i ? "L" : "M"}${x(v).toFixed(1)},${y(snapshot(v, m).hours).toFixed(1)}`).join(" ");
  const area = `${path("asis")} L${x(SIM.max)},${y(SIM.limit)} L${x(SIM.min)},${y(SIM.limit)} Z`;
  const cur = snapshot(n, mode);

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Busiest founder hours per week by team size">
      <defs>
        <clipPath id="above">
          <rect x="0" y="0" width={W} height={y(SIM.limit)} />
        </clipPath>
      </defs>
      {[30, 40, 50, 60, 70, 80].map((v) => (
        <g key={v}>
          <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="#F1F1F4" />
          <text x={pad.l - 8} y={y(v) + 3.5} textAnchor="end" fontSize="10" fill="#8A8F99" className="num">
            {v}
          </text>
        </g>
      ))}
      {[5, 10, 15, 20, 25].map((v) => (
        <text key={v} x={x(v)} y={H - 6} textAnchor="middle" fontSize="10" fill="#8A8F99" className="num">
          {v}
        </text>
      ))}
      <path d={area} fill="#E5484D" opacity={mode === "asis" ? 0.08 : 0.03} clipPath="url(#above)" />
      <line x1={pad.l} x2={W - pad.r} y1={y(SIM.limit)} y2={y(SIM.limit)} stroke="#0B0C0E" strokeDasharray="3 4" opacity=".35" />
      <path d={path("asis")} fill="none" stroke="#E5484D" strokeWidth={mode === "asis" ? 2.25 : 1.5} opacity={mode === "asis" ? 1 : 0.35} strokeLinejoin="round" />
      <path d={path("outgrow")} fill="none" stroke="#13884F" strokeWidth={mode === "outgrow" ? 2.25 : 1.5} opacity={mode === "outgrow" ? 1 : 0.35} strokeLinejoin="round" />
      <line x1={x(n)} x2={x(n)} y1={pad.t} y2={H - pad.b} stroke="#0B0C0E" opacity=".12" />
      <circle cx={x(n)} cy={y(cur.hours)} r="5" fill="#fff" stroke={mode === "asis" ? "#E5484D" : "#13884F"} strokeWidth="2.25" />
      <g transform={`translate(${Math.min(W - pad.r - 44, Math.max(pad.l, x(n) - 22))}, ${Math.max(0, y(cur.hours) - 30)})`}>
        <rect width="44" height="20" rx="6" fill="#0B0C0E" />
        <text x="22" y="13.5" textAnchor="middle" fontSize="11" fontWeight="600" fill="#fff" className="num">
          {cur.hours} h
        </text>
      </g>
    </svg>
  );
}

