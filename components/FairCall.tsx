"use client";

import { useEffect, useState } from "react";
import { activeOptions, addDays, namedCriteria, namedFounders, results, today } from "@/lib/calc";
import Link from "next/link";
import { blankDecision, exampleDecision, noShortcuts } from "@/lib/example";
import type { Decision } from "@/lib/types";
import { BlindStep } from "./BlindStep";
import { FrameStep } from "./FrameStep";
import { LensesStep } from "./LensesStep";
import { RecordStep } from "./RecordStep";
import { RevealStep } from "./RevealStep";
import { SortStep } from "./SortStep";
import { StepBar } from "./StepBar";

const KEY = "faircall.v2";

function maxReachable(d: Decision): number {
  if (d.sort.type !== "nonprogrammed" || !d.sort.condition) return 0;
  const framed = d.name.trim() && namedFounders(d).length >= 2 && namedCriteria(d).length >= 3 && activeOptions(d).length >= 2;
  if (!framed) return 1;
  const founders = namedFounders(d);
  if (!founders.every((f) => d.ballots[f.id])) return 3;
  return 5;
}

/** Fill sensible defaults the first time the record is opened. */
function withRecordDefaults(d: Decision): Decision {
  if (d.record.chosen) return d;
  const res = results(d);
  const top = res[0];
  const risk = d.sort.condition === "risk";
  const why = top
    ? `Highest weighted score (${top.score.toFixed(2)}/5)${risk ? ` and expected value ${Math.round(top.ev).toLocaleString("en-US")} €` : ""}. Decided after a blind round.`
    : "";
  const facts =
    d.record.facts.length > 0
      ? d.record.facts
      : d.lenses.unknowns
          .split("\n")
          .map((t) => t.trim())
          .filter(Boolean)
          .map((text, i) => ({ text, owner: namedFounders(d)[i % Math.max(1, namedFounders(d).length)]?.name ?? "", date: addDays(today(), 7) }));
  return {
    ...d,
    record: {
      ...d.record,
      chosen: top?.option.id ?? "",
      why,
      facts,
      stopIf: d.record.stopIf || "the key fact turns out false",
      stopBy: d.record.stopBy || addDays(today(), 60),
      review: d.record.review || addDays(today(), 30),
    },
  };
}

/** Fill fields added in later versions so older saved decisions still load. */
function normalize(saved: Partial<Decision>): Decision {
  const base = blankDecision();
  return {
    ...base,
    ...saved,
    sort: { ...base.sort, ...saved.sort },
    lenses: { ...base.lenses, ...saved.lenses, patterns: { ...base.lenses.patterns, ...saved.lenses?.patterns } },
    record: { ...base.record, ...saved.record },
    ballots: Object.fromEntries(
      Object.entries(saved.ballots ?? {}).map(([id, b]) => [
        id,
        { ...b, budget: b.budget ?? 0, deadline: b.deadline ?? "", shortcuts: { ...noShortcuts(), ...b.shortcuts } },
      ]),
    ),
    framingStillWins: saved.framingStillWins ?? null,
  };
}

export function FairCall() {
  const [d, setD] = useState<Decision | null>(null);

  useEffect(() => {
    let loaded: Decision | null = null;
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) loaded = normalize(JSON.parse(raw) as Partial<Decision>);
    } catch {
      loaded = null;
    }
    setD(loaded ?? exampleDecision());
  }, []);

  useEffect(() => {
    if (d) localStorage.setItem(KEY, JSON.stringify(d));
  }, [d]);

  if (!d) return <p className="py-20 text-center text-slate-400">Loading…</p>;

  const set = (fn: (d: Decision) => Decision) => setD((x) => (x ? fn(x) : x));
  const maxStep = maxReachable(d);
  const go = (step: number) => {
    set((x) => {
      const s = Math.max(0, Math.min(step, maxReachable(x)));
      const next = { ...x, step: s };
      return s === 5 ? withRecordDefaults(next) : next;
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const step = Math.min(d.step, maxStep);
  const props = { d, set, go };

  const reset = (fresh: Decision, msg: string) => {
    if (confirm(msg)) {
      setD(fresh);
      window.scrollTo({ top: 0 });
    }
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col px-4">
      <header className="flex items-center justify-between gap-2 pt-4">
        <p className="text-xl font-bold text-slate-900">
          Fair<span className="text-brand-600">Call</span>
        </p>
        <Link href="/rulebook" className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700">
          📖 Team Rulebook
        </Link>
      </header>

      <section className="pb-3 pt-5">
        <h1 className="text-2xl font-bold leading-tight text-slate-900">Find out what you really disagree about.</h1>
        <p className="mt-1 text-sm text-slate-600">And turn every small argument into a rule.</p>
      </section>

      <div className="sticky top-0 z-10 -mx-4 space-y-3 border-b border-slate-200 bg-slate-50/95 px-4 pb-3 pt-3 backdrop-blur">
        <div className="flex items-center justify-end gap-2">
          <div className="flex gap-2">
            <button
              type="button"
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600"
              onClick={() => reset(exampleDecision(), "Load the example? Your current decision will be replaced.")}
            >
              Example
            </button>
            <button
              type="button"
              className="rounded-lg bg-brand-600 px-2.5 py-1.5 text-xs font-medium text-white"
              onClick={() => reset(blankDecision(), "Start a new decision? Your current one will be cleared.")}
            >
              Start a new decision
            </button>
          </div>
        </div>
        <StepBar step={step} maxStep={maxStep} go={go} />
      </div>

      <main className="flex-1 py-4">
        {step === 0 && <SortStep {...props} />}
        {step === 1 && <FrameStep {...props} />}
        {step === 2 && <LensesStep {...props} />}
        {step === 3 && <BlindStep {...props} />}
        {step === 4 && <RevealStep {...props} />}
        {step === 5 && <RecordStep {...props} />}
      </main>

      <footer className="border-t border-slate-200 py-4 text-center text-xs text-slate-500">
        All data in this app is invented example data.
        <br />
        Based on Griffin, <i>Fundamentals of Management</i>, ch. 4 · MNG296 Topic 07
      </footer>
    </div>
  );
}
