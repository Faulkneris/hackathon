"use client";

import { useEffect, useState } from "react";
import { ArrowRight, ClipboardCheck, SlidersHorizontal, Stethoscope } from "lucide-react";
import { SIM, breakPoints, snapshot, type Mode } from "@/lib/sim";
import { founderLoad, founders, hires, isMeasurable, leadOf, multiBoss, nameOf, neededStyle } from "@/lib/calc";
import type { Signal } from "@/lib/health";
import type { Team } from "@/lib/types";
import { Avatar, Bar, Button, Card, CardHead, Person, Pill, Segmented, Spark, Tag } from "./ui";

export function Overview({ t, go }: { t: Team; go: (v: number) => void; signals: Signal[] }) {
  const today = Math.min(SIM.max, Math.max(SIM.min, t.people.length || SIM.min));
  const [n, setN] = useState(today);
  // Follow the real team size when it changes (saved data loading, "Load example", adding people).
  useEffect(() => setN(today), [today]);
  const [mode, setMode] = useState<Mode>("asis");
  const [touched, setTouched] = useState(false);
  const s = snapshot(n, mode);
  const asis = snapshot(n, "asis");
  const bps = breakPoints();
  const next = bps.find((b) => b.at > n);

  // Real-team numbers
  const fs = founders(t).map((f) => ({ f, l: founderLoad(t, f) }));
  const busiest = fs.reduce<(typeof fs)[number] | null>((b, x) => (!b || x.l.hours > b.l.hours ? x : b), null);
  const bosses = multiBoss(t);
  const hs = hires(t);
  const krPer = hs.map((h) => (t.roles[h.id]?.krs || []).filter((k) => k.trim() && isMeasurable(k)).length);
  const krAll = hs.reduce((a, h) => a + (t.roles[h.id]?.krs || []).filter((k) => k.trim()).length, 0);
  const krOk = krPer.reduce((a, b) => a + b, 0);
  const fit = hs.map((h) => (neededStyle(leadOf(t, h.id)) === leadOf(t, h.id).current ? 1 : 0));
  const fitOk = fit.reduce<number>((a, b) => a + b, 0);

  const kpis = [
    {
      label: "Busiest founder",
      value: busiest ? `${busiest.l.hours}` : "—",
      unit: "h/week",
      delta: busiest && busiest.l.hours > SIM.limit ? `+${busiest.l.hours - SIM.limit} h over the limit` : "under 50 h",
      tone: busiest && busiest.l.hours > SIM.limit ? "text-bad" : "text-good",
      spark: fs.map((x) => x.l.hours),
      sparkTone: "bad" as const,
      view: 2,
    },
    {
      label: "Two bosses",
      value: `${bosses.length}`,
      unit: bosses.length === 1 ? "person" : "people",
      delta: bosses.length ? bosses.map((b) => b.name).join(", ") : "everyone has one",
      tone: bosses.length ? "text-bad" : "text-good",
      spark: hs.map((h) => h.reportsTo.length || 0.3),
      sparkTone: "bad" as const,
      view: 1,
    },
    {
      label: "Measurable goals",
      value: `${krOk}`,
      unit: `/ ${krAll} KRs`,
      delta: krAll - krOk ? `${krAll - krOk} need a number + date` : krAll ? "all measurable" : "no Key Results yet",
      tone: krAll - krOk ? "text-warn" : krAll ? "text-good" : "text-faint",
      spark: krPer.map((x) => x || 0.3),
      sparkTone: "accent" as const,
      view: 3,
    },
    {
      label: "Led the right way",
      value: `${fitOk}`,
      unit: `/ ${hs.length}`,
      delta: hs.length - fitOk ? `${hs.length - fitOk} style mismatch${hs.length - fitOk === 1 ? "" : "es"}` : "every style fits",
      tone: hs.length - fitOk ? "text-warn" : "text-good",
      spark: fit.map((x) => x || 0.3),
      sparkTone: "accent" as const,
      view: 4,
    },
  ];

  return (
    <>
      {/* What this is */}
      <header className="flex flex-col gap-4 pt-1 md:flex-row md:items-end md:justify-between">
        <div className="max-w-[640px]">
          <p className="text-[13px] font-medium text-faint">
            {t.company || "Your start-up"} · {t.people.length} people today
          </p>
          <h1 className="mt-1.5 text-[30px] font-semibold leading-[1.08] tracking-[-0.035em] sm:text-[38px]">
            See What Breaks Before
            <br className="hidden sm:block" /> Your Start-up Grows
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-muted">
            Outgrow simulates your team from 5 to 25 people, finds where the founders become the bottleneck, and turns it into clear roles, goals and
            feedback for every hire.
          </p>
        </div>
        <Button className="!h-10 !px-4" onClick={() => go(1)}>
          Check our team <ArrowRight size={15} />
        </Button>
      </header>

      {/* How it works */}
      <div className="grid overflow-hidden rounded-[18px] border border-line bg-surface sm:grid-cols-3">
        {[
          { n: 1, icon: SlidersHorizontal, title: "Simulate growth", text: "Drag 5 → 25 people and see what breaks, and when.", view: 0, model: "Fayol" },
          { n: 2, icon: Stethoscope, title: "Diagnose your team", text: "Structure, roles, leadership and pulse, person by person.", view: 1, model: "Fayol · OKRs · Hersey-Blanchard · Hawthorne" },
          { n: 3, icon: ClipboardCheck, title: "Get the change plan", text: "Every fix in the right order, ready to share.", view: 6, model: "Lewin · Kotter · ADKAR" },
        ].map((x, i) => (
          <button
            key={x.n}
            type="button"
            onClick={() => (x.view ? go(x.view) : document.getElementById("sim")?.scrollIntoView({ behavior: "smooth" }))}
            className={`flex gap-3 p-4 text-left transition hover:bg-surface2 ${i ? "border-t border-line sm:border-l sm:border-t-0" : ""}`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[11px] bg-surface2 text-fg ring-1 ring-line">
              <x.icon size={17} />
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-semibold">
                <span className="text-faint">{x.n}.</span> {x.title}
              </span>
              <span className="mt-0.5 block text-[13px] leading-snug text-muted">{x.text}</span>
              <span className="mt-1.5 block truncate text-[11px] font-medium text-accentfg">{x.model}</span>
            </span>
          </button>
        ))}
      </div>

      {/* KPI strip: the real team */}
      <div className="grid grid-cols-2 overflow-hidden rounded-[18px] border border-line bg-surface lg:grid-cols-4">
        {kpis.map((k, i) => (
          <button
            key={k.label}
            type="button"
            onClick={() => go(k.view)}
            className={`flex items-end justify-between gap-2 p-4 text-left transition hover:bg-surface2 ${i % 2 ? "border-l border-line" : ""} ${i > 1 ? "border-t border-line lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
          >
            <span className="min-w-0">
              <span className="block truncate text-[13px] text-muted">{k.label}</span>
              <span className="num mt-1 block text-[30px] font-semibold leading-none tracking-[-0.03em]">
                {k.value}
                <span className="ml-1 text-[13px] font-medium tracking-normal text-faint">{k.unit}</span>
              </span>
              <span className={`mt-1.5 block truncate text-[12px] font-medium ${k.tone}`}>{k.delta}</span>
            </span>
            <span className="hidden sm:block lg:hidden 2xl:block">
              <Spark values={k.spark} tone={k.sparkTone} />
            </span>
          </button>
        ))}
      </div>

      {/* Simulator + busiest founder */}
      <div id="sim" className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="!p-0">
          <div className="flex flex-col gap-3 p-4 pb-0 sm:flex-row sm:items-center sm:justify-between sm:p-5 sm:pb-0">
            <p className="text-[15px] font-semibold tracking-[-0.01em]">
              Growth simulator <span className="ml-1 text-[13px] font-normal text-faint">drag the team size</span>
            </p>
            <Segmented
              value={mode}
              onChange={setMode}
              options={[
                { value: "asis", label: <><span className="h-1.5 w-1.5 rounded-full bg-bad" />As-is</> },
                { value: "outgrow", label: <><span className="h-1.5 w-1.5 rounded-full bg-good" />With Outgrow</> },
              ]}
            />
          </div>

          <div className="flex flex-wrap items-end gap-x-7 gap-y-3 px-4 pt-4 sm:px-5">
            <p className="num text-[44px] font-semibold leading-none tracking-[-0.04em]">
              {n}
              <span className="ml-1.5 text-[15px] font-medium tracking-normal text-faint">people</span>
            </p>
            <Stat label="Busiest founder" value={`${s.hours} h`} bad={s.hours > SIM.limit} />
            <Stat label="Reports per founder" value={`${s.founderReports}`} bad={s.founderReports > 5} />
            <Stat label="Two bosses" value={`${s.twoBosses}`} bad={s.twoBosses > 0} />
            <Stat label="Decisions waiting" value={`${s.approvals}/wk`} bad={s.approvals > 30} />
          </div>

          <div className="px-2 pt-3 sm:px-3">
            <HoursChart n={n} mode={mode} />
          </div>
          <div className="pl-[calc(0.5rem+1.5%)] pr-[calc(0.5rem+5.4%)] sm:pl-[calc(0.75rem+1.5%)] sm:pr-[calc(0.75rem+5.4%)]">
            <div className="relative h-0">
              {!touched && (
                <span
                  className="pointer-events-none absolute -top-9 -translate-x-1/2 animate-bounce whitespace-nowrap rounded-full bg-accent px-2.5 py-1 text-[12px] font-semibold text-white shadow-card"
                  style={{ left: `${((n - SIM.min) / (SIM.max - SIM.min)) * 100}%` }}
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
              style={{ ["--p" as string]: `${((n - SIM.min) / (SIM.max - SIM.min)) * 100}%` }}
            />
            <div className="relative mt-1 h-6 text-[11px] text-faint">
              <span className="absolute left-0 top-2">5</span>
              <span className="absolute right-0 top-2">25</span>
              <button
                type="button"
                onClick={() => setN(today)}
                className="absolute top-2 -translate-x-1/2 whitespace-nowrap font-medium text-accentfg"
                style={{ left: `${((today - SIM.min) / (SIM.max - SIM.min)) * 100}%` }}
              >
                ▲ {t.company || "you"} today
              </button>
            </div>
          </div>
          <div className="m-4 mt-2 rounded-[14px] bg-surface2 px-4 py-3 text-[13px] leading-snug ring-1 ring-line sm:m-5 sm:mt-2">
            {mode === "asis" ? (
              next ? (
                <p>
                  <b className="font-semibold">Next break at {next.at} people:</b> {next.title.toLowerCase()}.{" "}
                  <span className="text-muted">
                    Lewin: unfreeze first. Start the change at <b className="text-fg">{Math.max(SIM.min, next.at - 2)} people</b>, before it breaks.
                  </span>
                </p>
              ) : (
                <p>
                  <b className="font-semibold">Everything is broken at {n}.</b> <span className="text-muted">Switch to “With Outgrow” to see the fixed structure.</span>
                </p>
              )
            ) : (
              <p>
                <b className="font-semibold text-good">{asis.hours - s.hours} h a week back</b> for the busiest founder at {n} people.{" "}
                <span className="text-muted">Team leads from 10 people, max 5 reports each, every task handed off.</span>
              </p>
            )}
          </div>
        </Card>

        {busiest && (
          <Card>
            <div className="flex items-start justify-between gap-2">
              <Person name={busiest.f.name} sub={busiest.f.title} size={40} />
              {busiest.l.overloaded ? <Pill tone="bad">Over limit</Pill> : <Pill tone="good">Healthy</Pill>}
            </div>
            <div className="mt-4 rounded-[14px] bg-surface2 p-4 ring-1 ring-line">
              <p className="text-[12px] text-muted">Hours this week</p>
              <p className="num mt-1 text-[34px] font-semibold leading-none tracking-[-0.03em]">
                {busiest.l.hours} h <span className="text-[14px] font-medium tracking-normal text-faint">/ {SIM.limit} h limit</span>
              </p>
              <div className="mt-3">
                <Bar value={busiest.l.hours} max={75} tone={busiest.l.overloaded ? "bad" : "good"} mark={SIM.limit} />
              </div>
            </div>
            <p className="mb-2 mt-4 text-[12px] font-medium text-muted">
              A hire could do {busiest.l.handOff.length} of these · {busiest.l.handOff.reduce((a, x) => a + x.hours, 0)} h
            </p>
            <ul className="space-y-2">
              {busiest.l.handOff.slice(0, 4).map((x) => (
                <li key={x.id} className="flex items-center gap-2 text-[13px]">
                  <span className="min-w-0 flex-1 truncate">{x.task}</span>
                  <span className="num text-faint">{x.hours} h</span>
                  <ArrowRight size={13} className="text-faint" />
                  {x.handTo ? <Avatar name={nameOf(t, x.handTo)} size={20} /> : <Tag>pick</Tag>}
                </li>
              ))}
            </ul>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <Button variant="tint" onClick={() => go(2)}>
                Hand off tasks
              </Button>
              <Button variant="ghost" onClick={() => go(1)}>
                Org chart
              </Button>
            </div>
          </Card>
        )}
      </div>

      {/* Breaking points + founder load */}
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card className="!px-0 !pb-1">
          <div className="px-4 sm:px-5">
            <CardHead title="Breaking points" meta={mode === "asis" ? `at ${n} people, as-is` : `at ${n} people, with Outgrow`} />
          </div>
          <div className="overflow-x-auto px-1 sm:px-2">
            <table className="w-full min-w-[560px]">
              <thead>
                <tr>
                  <th className="w-14 px-3 pb-2 text-left text-[12px] font-medium text-faint">At</th>
                  <th className="px-3 pb-2 text-left text-[12px] font-medium text-faint">What breaks</th>
                  <th className="px-3 pb-2 text-left text-[12px] font-medium text-faint">Course model</th>
                  <th className="px-3 pb-2 text-right text-[12px] font-medium text-faint">Status</th>
                </tr>
              </thead>
              <tbody>
                {bps.map((b) => {
                  const hit = b.at <= n;
                  return (
                    <tr key={b.id} onClick={() => go(b.step)} className="cursor-pointer hover:bg-surface2">
                      <td className="num border-t border-line px-3 py-3 text-[14px] font-semibold">{b.at}</td>
                      <td className="border-t border-line px-3 py-3">
                        <p className="text-[14px] font-medium">{b.title}</p>
                        <p className="text-[12px] text-muted">{mode === "asis" ? b.symptom : `Fix: ${b.fix}`}</p>
                      </td>
                      <td className="border-t border-line px-3 py-3 text-[13px] text-muted">{b.theory}</td>
                      <td className="border-t border-line px-3 py-3 text-right">
                        {!hit ? (
                          <Pill>
                            in {b.at - n} hire{b.at - n === 1 ? "" : "s"}
                          </Pill>
                        ) : mode === "asis" ? (
                          <Pill tone="bad">Broken</Pill>
                        ) : (
                          <Pill tone="good">Prevented</Pill>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card>
          <CardHead title="Founder load" meta="this week" right={<span className="text-[12px] text-faint">limit 50 h</span>} />
          <ul className="space-y-4">
            {fs.map(({ f, l }) => (
              <li key={f.id} className="flex items-center gap-3">
                <div className="w-[118px] shrink-0">
                  <Person name={f.name} sub={`${hires(t).filter((h) => h.reportsTo.includes(f.id)).length} reports`} size={30} />
                </div>
                <div className="flex-1">
                  <Bar value={l.hours} max={75} tone={l.overloaded ? "bad" : l.hours > 45 ? "warn" : "accent"} mark={SIM.limit} />
                </div>
                <span className={`num w-11 text-right text-[14px] font-semibold ${l.overloaded ? "text-bad" : ""}`}>{l.hours} h</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 border-t border-line pt-4">
            <p className="text-[13px] font-medium">Fix it before it breaks</p>
            <p className="mt-0.5 text-[12px] leading-snug text-muted">Six steps turn this team into clear roles, goals and a change plan.</p>
            <Button className="mt-3 w-full" onClick={() => go(1)}>
              Start with step 1 <ArrowRight size={15} />
            </Button>
          </div>
        </Card>
      </div>
    </>
  );
}

function Stat({ label, value, bad }: { label: string; value: string; bad: boolean }) {
  return (
    <div>
      <p className="whitespace-nowrap text-[12px] text-faint">{label}</p>
      <p className={`num text-[18px] font-semibold tracking-[-0.02em] ${bad ? "text-bad" : ""}`}>{value}</p>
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
          <line x1={pad.l} x2={W - pad.r} y1={y(v)} y2={y(v)} stroke="rgb(var(--line))" strokeDasharray={v === 50 ? "0" : "2 4"} strokeWidth={v === 50 ? 1.5 : 1} />
          <text x={W - pad.r + 6} y={y(v) + 3.5} fontSize="10" fill="rgb(var(--faint))" className="num">
            {v}h
          </text>
        </g>
      ))}
      <text x={pad.l + 2} y={y(50) - 6} fontSize="10" fontWeight="600" fill="rgb(var(--muted))">
        50 h limit
      </text>
      <path d={area(mode)} fill="url(#fillA)" />
      <path d={line(mode === "asis" ? "outgrow" : "asis")} fill="none" stroke="rgb(var(--faint))" strokeWidth="1.25" strokeDasharray="3 3" opacity=".7" />
      <path d={line(mode)} fill="none" stroke={col} strokeWidth="2.25" strokeLinejoin="round" />
      {mode === "asis" &&
        bps.map((b) => (
          <circle key={b.id} cx={x(b.at)} cy={y(snapshot(b.at, "asis").hours)} r="3" fill={b.at <= n ? col : "rgb(var(--surface))"} stroke={col} strokeWidth="1.5" />
        ))}
      <line x1={x(n)} x2={x(n)} y1={y(cur.hours)} y2={H - pad.b} stroke="rgb(var(--fg))" strokeDasharray="2 3" opacity=".3" />
      <circle cx={x(n)} cy={y(cur.hours)} r="5.5" fill="rgb(var(--surface))" stroke={col} strokeWidth="2.5" />
      <g transform={`translate(${tipX}, ${Math.max(0, y(cur.hours) - 34)})`}>
        <rect width="64" height="22" rx="7" fill="rgb(var(--key))" />
        <text x="32" y="15" textAnchor="middle" fontSize="11" fontWeight="600" fill="rgb(var(--keyfg))" className="num">
          {n} · {cur.hours} h
        </text>
      </g>
    </svg>
  );
}
