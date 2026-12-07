"use client";

import { useEffect, useRef, useState } from "react";
import { Compass, HeartPulse, LayoutGrid, Moon, Network, Route, Sun, Target, Users } from "lucide-react";
import { APP } from "@/lib/theory";
import { blankTeam, exampleTeam } from "@/lib/example";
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

const KEY = "outgrow-v4";

export const VIEWS = [
  { name: "The problem", term: "", icon: LayoutGrid, ask: "" },
  { name: "Team", term: "Fayol: one boss each", icon: Users, ask: "Who reports to whom?" },
  { name: "Hand off", term: "Fayol: division of work", icon: Network, ask: "What can founders let go?" },
  { name: "Goals", term: "OKRs", icon: Target, ask: "Does everyone know their goal?" },
  { name: "Leadership", term: "Situational leadership", icon: Compass, ask: "Is each person led the right way?" },
  { name: "Pulse", term: "Psychological safety", icon: HeartPulse, ask: "Do people feel safe to speak up?" },
  { name: "Change plan", term: "Lewin · Kotter · ADKAR", icon: Route, ask: "What do we change, in what order?" },
];

const GUIDE: Record<number, { how: string; done: string }> = {
  1: { how: "Click a red name and keep one manager; give anyone without a manager one.", done: "Everyone has one boss." },
  2: { how: "Click an amber task and hand it to a hire.", done: "Founders are under 50 h." },
  3: { how: "Give every hire a goal, and every Key Result a number and a date.", done: "Every goal is measurable." },
  4: { how: "Click a red name and switch to the recommended style.", done: "Everyone is led the right way." },
  5: { how: "Pass the phone: each hire answers privately.", done: "No score below 3." },
  6: { how: "Do the fixes in order, then copy the plan.", done: "Everyone is on board." },
};

function StepGuide({ view, count, onNext }: { view: number; count: number; onNext: () => void }) {
  const g = GUIDE[view];
  if (!g) return null;
  return count > 0 ? (
    <div className="mb-4 flex items-center gap-3 rounded-[14px] bg-badsoft px-4 py-2.5 text-[14px] text-bad">
      <span className="num text-[18px] font-semibold">{count}</span>
      <span className="font-medium">to fix · {g.how}</span>
    </div>
  ) : (
    <button type="button" onClick={onNext} className="mb-4 flex w-full items-center gap-2 rounded-[14px] bg-goodsoft px-4 py-2.5 text-left text-[14px] font-medium text-good">
      ✓ {g.done} {view < 6 && <span className="underline underline-offset-2">Next step →</span>}
    </button>
  );
}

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

  // Phone step menu scrolls sideways: keep the current step's tab in view.
  const mobileNav = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = mobileNav.current;
    const btn = nav?.querySelector<HTMLElement>('[aria-current="step"]');
    if (!nav || !btn) return;
    nav.scrollTo({ left: btn.offsetLeft - (nav.clientWidth - btn.offsetWidth) / 2, behavior: "smooth" });
  }, [view]);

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

          <div className="mt-auto space-y-3">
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
          <nav ref={mobileNav} className="relative flex gap-1.5 overflow-x-auto px-4 pb-2.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {VIEWS.map((v, i) => {
              const active = i === view;
              const c = i ? countFor(i) : 0;
              const Icon = v.icon;
              return (
                <button
                  key={v.name}
                  type="button"
                  aria-current={active ? "step" : undefined}
                  onClick={() => goView(i)}
                  className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium ${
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
                  <h1 className="mt-1 text-[26px] font-semibold tracking-[-0.03em] sm:text-[28px]">{V.ask}</h1>
                </div>
                <div className="flex shrink-0 gap-2">
                  <Button variant="ghost" onClick={() => goView(view - 1)}>
                    ←
                  </Button>
                  {view < 6 && <Button onClick={() => goView(view + 1)}>Next →</Button>}
                </div>
              </header>
            )}
            {view > 0 && <StepGuide view={view} count={countFor(view)} onNext={() => goView(view + 1)} />}
            <div key={view} className="rise space-y-4">
              {view === 0 && <Overview t={team} go={goView} signals={signals} />}
              {view === 1 && <TeamStep {...props} />}
              {view === 2 && <StructureStep {...props} />}
              {view === 3 && <RolesStep {...props} />}
              {view === 4 && <LeadershipStep {...props} />}
              {view === 5 && <PulseStep {...props} />}
              {view === 6 && <ChangeStep {...props} />}
            </div>
            {/* Phones: steps are long, so repeat Back / Next at the bottom instead of making people scroll up. */}
            {view > 0 && (
              <div className="mt-6 flex gap-2 lg:hidden">
                <Button variant="ghost" className="!h-11 flex-1" onClick={() => goView(view - 1)}>
                  ← {VIEWS[view - 1].name}
                </Button>
                {view < 6 && (
                  <Button className="!h-11 flex-1" onClick={() => goView(view + 1)}>
                    {VIEWS[view + 1].name} →
                  </Button>
                )}
              </div>
            )}
            <p className="mt-10 text-center text-[11px] text-faint lg:hidden">{APP.footer}</p>
          </div>
        </main>
      </div>
    </div>
  );
}

