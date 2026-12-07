"use client";

import { useEffect, useState } from "react";
import { APP, STEPS } from "@/lib/theory";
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

const KEY = "outgrow-v2";

export const VIEWS = [
  { name: "Growth simulator", term: "What breaks from 5 to 25" },
  ...STEPS.map((s) => ({ name: s.name, term: s.term })),
];

const SHORT_TERM = ["Fayol · Lewin · Kotter", "Org chart", "Fayol", "OKRs", "Situational leadership", "Hawthorne", "Lewin · Kotter · ADKAR"];

export function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <rect width="24" height="24" rx="7" fill="#0B0C0E" />
      <circle cx="7" cy="16.5" r="2" fill="#fff" opacity=".45" />
      <circle cx="12" cy="12.5" r="2.4" fill="#fff" opacity=".75" />
      <circle cx="17.2" cy="7.6" r="2.9" fill="#3DDC84" />
    </svg>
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
        if (saved?.team?.people) setTeam(saved.team);
        if (typeof saved?.view === "number") setView(saved.view);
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

  return (
    <div className="min-h-screen lg:flex">
      {/* Sidebar (desktop) */}
      <aside className="sticky top-0 hidden h-screen w-[264px] shrink-0 flex-col border-r border-ink-200/70 bg-white/60 px-3 py-4 backdrop-blur lg:flex">
        <div className="flex items-center gap-2 px-2">
          <Logo />
          <span className="text-[15px] font-semibold tracking-[-0.01em]">{APP.name}</span>
        </div>

        <div className="mx-1 mt-5 flex items-center gap-2.5 rounded-xl bg-white px-2.5 py-2 shadow-card">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-50 text-[12px] font-semibold text-brand-700">
            {(team.company || "?").slice(0, 1)}
          </span>
          <div className="min-w-0 leading-tight">
            <p className="truncate text-[13px] font-medium">{team.company || "Your start-up"}</p>
            <p className="text-[11px] text-ink-500">{team.people.length} people</p>
          </div>
        </div>

        <nav className="mt-5 flex-1 space-y-4 overflow-y-auto">
          {[
            { title: "Plan", items: [0] },
            { title: "Diagnose", items: [1, 2, 3, 4, 5] },
            { title: "Act", items: [6] },
          ].map((g) => (
            <div key={g.title}>
              <p className="px-2.5 pb-1 text-[11px] font-medium uppercase tracking-[0.06em] text-ink-400">{g.title}</p>
              {g.items.map((v) => {
                const active = v === view;
                const c = v ? countFor(v) : 0;
                return (
                  <button
                    key={v}
                    type="button"
                    onClick={() => goView(v)}
                    className={`group flex w-full items-center gap-2.5 rounded-[10px] px-2.5 py-[7px] text-left transition-colors ${
                      active ? "bg-white shadow-keylight" : "hover:bg-ink-100/70"
                    }`}
                  >
                    <span
                      className={`num flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-semibold ${
                        active ? "bg-ink-900 text-white" : "bg-ink-100 text-ink-500"
                      }`}
                    >
                      {v === 0 ? "↗" : v}
                    </span>
                    <span className="min-w-0 flex-1 leading-tight">
                      <span className={`block truncate text-[13px] ${active ? "font-medium text-ink-900" : "text-ink-700"}`}>{VIEWS[v].name}</span>
                      <span className="block truncate text-[11px] text-ink-400">{SHORT_TERM[v]}</span>
                    </span>
                    {c > 0 && <span className="num rounded-full bg-bad-50 px-1.5 text-[11px] font-semibold text-bad-600">{c}</span>}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="space-y-1.5 border-t border-ink-200/70 px-1 pt-3">
          <div className="flex gap-1.5">
            <button type="button" onClick={loadExample} className="h-8 flex-1 rounded-lg bg-white text-[12px] font-medium shadow-keylight hover:bg-ink-50">
              Load example
            </button>
            <button type="button" onClick={newTeam} className="h-8 flex-1 rounded-lg bg-white text-[12px] font-medium shadow-keylight hover:bg-ink-50">
              New team
            </button>
          </div>
          <p className="px-1 text-[11px] leading-snug text-ink-400">{APP.footer}</p>
        </div>
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-20 border-b border-ink-200/70 bg-[#F7F7F9]/85 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between px-4 pb-2 pt-3">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="text-[15px] font-semibold tracking-[-0.01em]">{APP.name}</span>
            <span className="text-[12px] text-ink-400">· {team.company || "Your start-up"}</span>
          </div>
          <div className="flex gap-1.5">
            <button type="button" onClick={loadExample} className="h-7 rounded-lg bg-white px-2.5 text-[12px] font-medium shadow-keylight">
              Example
            </button>
            <button type="button" onClick={newTeam} className="h-7 rounded-lg bg-white px-2.5 text-[12px] font-medium shadow-keylight">
              New
            </button>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-4 pb-2.5 [scrollbar-width:none]">
          {VIEWS.map((v, i) => {
            const active = i === view;
            const c = i ? countFor(i) : 0;
            return (
              <button
                key={v.name}
                type="button"
                onClick={() => goView(i)}
                className={`flex h-8 shrink-0 items-center gap-1.5 rounded-full px-3 text-[12px] font-medium ${
                  active ? "bg-ink-900 text-white" : "bg-white text-ink-700 shadow-keylight"
                }`}
              >
                {i === 0 ? "Simulator" : `${i}. ${v.name}`}
                {c > 0 && <span className={`num rounded-full px-1 text-[10px] ${active ? "bg-white/20" : "bg-bad-50 text-bad-600"}`}>{c}</span>}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main */}
      <main className="min-w-0 flex-1">
        <div className={`mx-auto px-4 pb-16 pt-5 sm:px-6 lg:pt-8 ${view === 0 ? "max-w-[1120px]" : "max-w-[760px]"}`}>
          {view > 0 && (
            <header className="rise mb-5">
              <p className="text-[12px] font-medium text-ink-400">
                Step {view} of 6 · <span className="text-brand-700">{VIEWS[view].term}</span>
              </p>
              <h1 className="mt-1 text-[26px] font-semibold leading-[1.15] tracking-[-0.025em] sm:text-[30px]">{VIEWS[view].name}</h1>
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
          <p className="mt-10 text-center text-[11px] text-ink-400 lg:hidden">{APP.footer}</p>
        </div>
      </main>
    </div>
  );
}
