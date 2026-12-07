"use client";

import { useEffect, useState } from "react";
import { Compass, HeartPulse, LayoutGrid, Moon, Network, Route, Sun, Target, Users } from "lucide-react";
import { APP } from "@/lib/theory";
import { blankTeam, exampleTeam } from "@/lib/example";
import { adkarOf, founders, hires, stuckAt } from "@/lib/calc";
import { health } from "@/lib/health";
import type { Team } from "@/lib/types";
import { Overview } from "./Overview";
import { TeamStep } from "./steps/TeamStep";
import { StructureStep } from "./steps/StructureStep";
import { RolesStep } from "./steps/RolesStep";
import { LeadershipStep } from "./steps/LeadershipStep";
import { PulseStep } from "./steps/PulseStep";
import { ChangeStep } from "./steps/ChangeStep";
import { Button } from "./ui";

const KEY = "outgrow-v3";

export const VIEWS = [
  { name: "Overview", term: "Growth simulator", icon: LayoutGrid, ask: "What breaks as we grow?" },
  { name: "Team", term: "Organisation chart", icon: Users, ask: "Who reports to whom?" },
  { name: "Structure scan", term: "Fayol: division of work · authority · unity of command", icon: Network, ask: "What do founders still do?" },
  { name: "Role cards", term: "OKRs: Objectives & Key Results", icon: Target, ask: "Does everyone know their goal?" },
  { name: "Leadership match", term: "Situational leadership (Hersey & Blanchard)", icon: Compass, ask: "Is each person led the right way?" },
  { name: "Team pulse", term: "Hawthorne studies → psychological safety", icon: HeartPulse, ask: "Do people feel safe to speak up?" },
  { name: "Change plan", term: "Lewin · Kotter · ADKAR", icon: Route, ask: "What do we change, in what order?" },
];

const MODELS = [
  { name: "Fayol's principles", view: 2, dot: "bg-[#F59E0B]" },
  { name: "OKRs", view: 3, dot: "bg-[#22C55E]" },
  { name: "Situational leadership", view: 4, dot: "bg-[#38BDF8]" },
  { name: "Hawthorne → safety", view: 5, dot: "bg-[#F472B6]" },
  { name: "Lewin · Kotter · ADKAR", view: 6, dot: "bg-[#A78BFA]" },
];

export function Logo({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect width="24" height="24" rx="7" fill="rgb(var(--key))" />
      <circle cx="7" cy="16.5" r="2" fill="rgb(var(--keyfg))" opacity=".4" />
      <circle cx="12" cy="12.5" r="2.4" fill="rgb(var(--keyfg))" opacity=".7" />
      <circle cx="17.2" cy="7.6" r="2.9" fill="rgb(var(--accent))" />
    </svg>
  );
}

function ThemeToggle() {
  const [dark, setDark] = useState(true);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  const flip = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("outgrow-theme", next ? "dark" : "light");
    } catch {}
  };
  return (
    <button
      type="button"
      onClick={flip}
      aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
      className="flex h-8 w-8 items-center justify-center rounded-[10px] border border-line bg-surface text-muted hover:text-fg"
    >
      {dark ? <Sun size={15} /> : <Moon size={15} />}
    </button>
  );
}

export default function Outgrow() {
  const [team, setTeam] = useState<Team>(exampleTeam);
  const [view, setView] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        // Fill in any missing parts so old or damaged saved data can't crash the app.
        if (Array.isArray(saved?.team?.people)) setTeam({ ...blankTeam(), ...saved.team });
        if (typeof saved?.view === "number") setView(Math.max(0, Math.min(6, Math.round(saved.view))));
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify({ team, view }));
  }, [team, view, loaded]);

  const goView = (v: number) => {
    setView(Math.max(0, Math.min(6, v)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const set = (fn: (t: Team) => Team) => setTeam((t) => fn(t));
  const props = { t: team, set, go: (s: number) => goView(s + 1) };
  const signals = health(team);
  const countFor = (v: number) => signals.find((s) => s.view === v)?.count ?? 0;

  const loadExample = () => {
    setTeam(exampleTeam());
    goView(0);
  };
  const newTeam = () => {
    if (confirm("Start a new team? This replaces the current data on this device.")) {
      setTeam(blankTeam());
      goView(1);
    }
  };

  const onBoard = hires(team).filter((h) => stuckAt(adkarOf(team, h.id)) === -1).length;
  const V = VIEWS[view];

  return (
    <div className="min-h-screen lg:p-3">
      <div className="lg:flex lg:min-h-[calc(100vh-24px)] lg:rounded-[26px] lg:bg-bg lg:shadow-frame">
        {/* Sidebar */}
        <aside className="sticky top-3 hidden h-[calc(100vh-24px)] w-[252px] shrink-0 flex-col px-3 py-4 lg:flex">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <Logo />
              <span className="text-[16px] font-semibold tracking-[-0.02em]">{APP.name}</span>
            </div>
            <ThemeToggle />
          </div>

          <div className="mt-4 flex items-center gap-2.5 rounded-[14px] border border-line bg-surface px-3 py-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-[9px] bg-accentsoft text-[13px] font-semibold text-accentfg">
              {(team.company || "?").slice(0, 1)}
            </span>
            <div className="min-w-0 leading-tight">
              <p className="truncate text-[14px] font-medium">{team.company || "Your start-up"}</p>
              <p className="text-[12px] text-faint">
                {team.people.length} people · {founders(team).length} founders
              </p>
            </div>
          </div>

          <nav className="mt-4 space-y-0.5">
            {VIEWS.map((v, i) => {
              const active = i === view;
              const c = i ? countFor(i) : 0;
              const Icon = v.icon;
              return (
                <button
                  key={v.name}
                  type="button"
                  onClick={() => goView(i)}
                  className={`flex h-10 w-full items-center gap-3 rounded-[12px] px-3 text-left text-[14px] transition ${
                    active ? "bg-surface font-medium text-fg shadow-pop" : "text-muted hover:bg-surface/60 hover:text-fg"
                  }`}
                >
                  <Icon size={17} strokeWidth={1.8} className={active ? "text-accentfg" : ""} />
                  <span className="flex-1 truncate">{v.name}</span>
                  {i > 0 && <span className={`num text-[12px] ${c ? "font-semibold text-bad" : "text-faint"}`}>{c || "✓"}</span>}
                </button>
              );
            })}
          </nav>

          <p className="mt-6 px-3 text-[12px] font-medium text-faint">Course models inside</p>
          <div className="mt-1.5 space-y-0.5">
            {MODELS.map((m) => (
              <button key={m.name} type="button" onClick={() => goView(m.view)} className="flex h-8 w-full items-center gap-2.5 rounded-[10px] px-3 text-left text-[13px] text-muted hover:text-fg">
                <span className={`h-2 w-2 rounded-[3px] ${m.dot}`} />
                <span className="flex-1 truncate">{m.name}</span>
                <span className="num text-[12px] text-faint">{m.view}</span>
              </button>
            ))}
          </div>

          <div className="mt-auto space-y-3">
            <button type="button" onClick={() => goView(6)} className="block w-full rounded-[14px] border border-line bg-surface p-3 text-left">
              <div className="flex items-center justify-between">
                <span className="text-[13px] font-medium">Change progress</span>
                <span className="num text-[12px] font-medium text-accentfg">
                  {onBoard}/{hires(team).length}
                </span>
              </div>
              <p className="mt-1 text-[12px] leading-snug text-muted">people fully on board (ADKAR)</p>
              <div className="mt-2.5 flex gap-1">
                {hires(team).map((h) => (
                  <span key={h.id} className={`h-1.5 flex-1 rounded-full ${stuckAt(adkarOf(team, h.id)) === -1 ? "bg-accent" : "bg-line"}`} />
                ))}
              </div>
            </button>
            <div className="flex gap-1.5">
              <Button variant="ghost" className="!h-8 flex-1 !text-[12px]" onClick={loadExample}>
                Load example
              </Button>
              <Button variant="ghost" className="!h-8 flex-1 !text-[12px]" onClick={newTeam}>
                New team
              </Button>
            </div>
            <p className="px-1 text-[11px] leading-snug text-faint">{APP.footer}</p>
          </div>
        </aside>

        {/* Mobile top bar */}
        <div className="sticky top-0 z-20 border-b border-line bg-bg/85 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between px-4 pb-2 pt-3">
            <div className="flex items-center gap-2">
              <Logo />
              <span className="text-[15px] font-semibold tracking-[-0.02em]">{APP.name}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Button variant="ghost" className="!h-8 !px-2.5 !text-[12px]" onClick={loadExample}>
                Example
              </Button>
              <Button variant="ghost" className="!h-8 !px-2.5 !text-[12px]" onClick={newTeam}>
                New
              </Button>
              <ThemeToggle />
            </div>
          </div>
          <nav className="flex gap-1.5 overflow-x-auto px-4 pb-2.5 [scrollbar-width:none]">
            {VIEWS.map((v, i) => {
              const active = i === view;
              const c = i ? countFor(i) : 0;
              const Icon = v.icon;
              return (
                <button
                  key={v.name}
                  type="button"
                  onClick={() => goView(i)}
                  className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium ${
                    active ? "bg-key text-keyfg" : "border border-line bg-surface text-muted"
                  }`}
                >
                  <Icon size={13} />
                  {v.name}
                  {c > 0 && <span className={`num text-[11px] ${active ? "" : "text-bad"}`}>{c}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Main panel */}
        <main className="min-w-0 flex-1 lg:my-2 lg:mr-2 lg:rounded-[22px] lg:border lg:border-line lg:bg-surface">
          <div className="mx-auto max-w-[1180px] px-4 pb-16 pt-5 sm:px-6 lg:px-7 lg:pt-6">
            {view > 0 && (
              <header className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="min-w-0">
                  <p className="text-[12px] font-medium text-faint">
                    Step {view} of 6 · <span className="text-accentfg">{V.term}</span>
                  </p>
                  <h1 className="mt-1 text-[26px] font-semibold tracking-[-0.03em] sm:text-[28px]">
                    {V.name} <span className="font-normal text-faint">· {V.ask}</span>
                  </h1>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button variant="ghost" onClick={() => goView(view - 1)}>
                    ← {VIEWS[view - 1].name}
                  </Button>
                  {view < 6 && <Button onClick={() => goView(view + 1)}>Next: {VIEWS[view + 1].name} →</Button>}
                </div>
              </header>
            )}
            <div key={view} className="rise space-y-4">
              {view === 0 && <Overview t={team} go={goView} signals={signals} />}
              {view === 1 && <TeamStep {...props} />}
              {view === 2 && <StructureStep {...props} />}
              {view === 3 && <RolesStep {...props} />}
              {view === 4 && <LeadershipStep {...props} />}
              {view === 5 && <PulseStep {...props} />}
              {view === 6 && <ChangeStep {...props} />}
            </div>
            <p className="mt-10 text-center text-[11px] text-faint lg:hidden">{APP.footer}</p>
          </div>
        </main>
      </div>
    </div>
  );
}

