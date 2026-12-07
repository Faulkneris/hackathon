"use client";

import { useEffect, useState } from "react";
import { APP } from "@/lib/theory";
import { blankTeam, exampleTeam } from "@/lib/example";
import type { Team } from "@/lib/types";
import { StepBar } from "./StepBar";
import { TeamStep } from "./steps/TeamStep";
import { StructureStep } from "./steps/StructureStep";
import { RolesStep } from "./steps/RolesStep";
import { LeadershipStep } from "./steps/LeadershipStep";
import { PulseStep } from "./steps/PulseStep";
import { ChangeStep } from "./steps/ChangeStep";

const KEY = "outgrow-v1";

export default function Outgrow() {
  const [team, setTeam] = useState<Team>(exampleTeam);
  const [step, setStep] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved?.team?.people) setTeam(saved.team);
        if (typeof saved?.step === "number") setStep(saved.step);
      }
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) localStorage.setItem(KEY, JSON.stringify({ team, step }));
  }, [team, step, loaded]);

  const go = (s: number) => {
    setStep(Math.max(0, Math.min(5, s)));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const set = (fn: (t: Team) => Team) => setTeam((t) => fn(t));
  const props = { t: team, set, go };

  return (
    <div className="mx-auto flex min-h-screen max-w-2xl flex-col px-4 pb-6 pt-4">
      <header className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-brand-700">{APP.name}</h1>
          <p className="text-xs text-slate-500">{APP.tagline}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-700"
            onClick={() => {
              setTeam(exampleTeam());
              go(0);
            }}
          >
            Load example
          </button>
          <button
            type="button"
            className="rounded-lg bg-brand-600 px-2.5 py-1.5 text-xs font-medium text-white"
            onClick={() => {
              if (confirm("Start a new team? This replaces the current data on this device.")) {
                setTeam(blankTeam());
                go(0);
              }
            }}
          >
            Start a new team
          </button>
        </div>
      </header>

      <StepBar step={step} go={go} />

      <main className="mt-4 flex-1 space-y-4">
        {step === 0 && <TeamStep {...props} />}
        {step === 1 && <StructureStep {...props} />}
        {step === 2 && <RolesStep {...props} />}
        {step === 3 && <LeadershipStep {...props} />}
        {step === 4 && <PulseStep {...props} />}
        {step === 5 && <ChangeStep {...props} />}
      </main>

      <footer className="mt-8 text-center text-xs text-slate-400">{APP.footer}</footer>
    </div>
  );
}
