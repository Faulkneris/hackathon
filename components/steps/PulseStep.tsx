"use client";

import { useState } from "react";
import { hires, nameOf, pulseAverages } from "@/lib/calc";
import { PULSE } from "@/lib/theory";
import type { StepProps } from "@/lib/types";
import { Button, Card, H2, NextBack, Warn } from "../ui";

export function PulseStep({ t, set, go }: StepProps) {
  const [who, setWho] = useState<string | null>(null);
  const [draft, setDraft] = useState<number[]>([]);
  const p = pulseAverages(t);

  if (who) {
    const done = draft.every((v) => v >= 1);
    return (
      <Card className="space-y-4">
        <H2 sub={`Only ${nameOf(t, who)} should see this screen. Answers stay anonymous in the averages.`}>
          Private pulse · {nameOf(t, who)}
        </H2>
        <p className="text-xs text-slate-500">{PULSE.scale}</p>
        {PULSE.statements.map((s, i) => (
          <div key={s.text}>
            <p className="mb-1.5 text-sm font-medium">{s.text}</p>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setDraft((d) => d.map((v, j) => (j === i ? n : v)))}
                  className={`h-10 flex-1 rounded-lg border text-sm font-semibold ${
                    draft[i] === n ? "border-brand-600 bg-brand-600 text-white" : "border-slate-300 bg-white text-slate-600"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        ))}
        <div className="flex justify-between gap-2">
          <Button variant="ghost" onClick={() => setWho(null)}>
            Cancel
          </Button>
          <Button
            disabled={!done}
            onClick={() => {
              set((x) => ({ ...x, pulse: { ...x.pulse, [who]: draft } }));
              setWho(null);
            }}
          >
            Save & hand back
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <>
      <Card>
        <H2 sub="Pass the phone: each hire answers 5 statements privately. Founders only see the averages.">Team pulse</H2>
        <div className="flex flex-wrap gap-1.5">
          {hires(t).map((h) => {
            const answered = Array.isArray(t.pulse[h.id]);
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => {
                  setDraft(PULSE.statements.map(() => 0));
                  setWho(h.id);
                }}
                className={`rounded-full border px-3 py-1.5 text-xs ${
                  answered ? "border-emerald-300 bg-emerald-50 text-emerald-800" : "border-slate-300 bg-white text-slate-600"
                }`}
              >
                {answered ? "✓ " : ""}
                {h.name || "(no name)"}
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-slate-500">
          {p.n} of {hires(t).length} answered. Tap a name to answer (again).
        </p>
      </Card>

      <Card className="space-y-3">
        <H2 sub={`Average of ${p.n} answers, 1–5`}>Results</H2>
        {p.n === 0 && <p className="text-sm text-slate-500">No answers yet.</p>}
        {p.n > 0 &&
          PULSE.statements.map((s, i) => {
            const low = i === p.lowest;
            return (
              <div key={s.text}>
                <div className="mb-1 flex justify-between gap-2 text-[13px]">
                  <span className={low ? "font-semibold text-rose-700" : "text-slate-700"}>{s.text}</span>
                  <span className={`font-semibold ${low ? "text-rose-700" : "text-slate-700"}`}>{p.avgs[i].toFixed(1)}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full ${low ? "bg-rose-500" : "bg-brand-500"}`}
                    style={{ width: `${(p.avgs[i] / 5) * 100}%` }}
                  />
                </div>
              </div>
            );
          })}
        {p.lowest >= 0 && (
          <Warn tone="rose" title={`Diagnosis: "${PULSE.statements[p.lowest].text}" is lowest`}>
            <b>Fix:</b> {PULSE.statements[p.lowest].fix}
          </Warn>
        )}
        <Warn tone="brand" title="Why this matters">
          {PULSE.note}
        </Warn>
      </Card>

      <NextBack go={go} step={4} nextLabel="Change plan" />
    </>
  );
}
