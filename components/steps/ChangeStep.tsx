"use client";

import { adkarOf, hires, planByPhase, planText, stuckAt } from "@/lib/calc";
import { ADKAR } from "@/lib/theory";
import type { StepProps } from "@/lib/types";
import { Card, CopyButton, H2, NextBack, Warn } from "../ui";

export function ChangeStep({ t, set, go }: StepProps) {
  const toggle = (id: string, i: number) =>
    set((x) => {
      const cur = adkarOf(x, id);
      return { ...x, adkar: { ...x.adkar, [id]: cur.map((v, j) => (j === i ? !v : v)) } };
    });
  const phases = planByPhase(t);

  return (
    <>
      <Card>
        <H2 sub="ADKAR: tick what each hire already has. The first missing element is where they are stuck.">ADKAR check</H2>
        <div className="flex flex-wrap gap-1.5 text-[11px] text-slate-500">
          {ADKAR.map((a) => (
            <span key={a.name} className="rounded-md bg-slate-100 px-1.5 py-0.5">
              <b>{a.name}</b>: {a.question}
            </span>
          ))}
        </div>
      </Card>

      {hires(t).map((h) => {
        const ticks = adkarOf(t, h.id);
        const i = stuckAt(ticks);
        return (
          <Card key={h.id} className="space-y-2">
            <p className="font-semibold">
              {h.name || "(no name)"} <span className="text-xs font-normal text-slate-500">· {h.title}</span>
            </p>
            <div className="grid grid-cols-5 gap-1">
              {ADKAR.map((a, j) => (
                <button
                  key={a.name}
                  type="button"
                  title={a.question}
                  onClick={() => toggle(h.id, j)}
                  className={`rounded-lg border px-1 py-1.5 text-center ${
                    ticks[j]
                      ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                      : j === i
                        ? "border-rose-300 bg-rose-50 text-rose-700"
                        : "border-slate-200 bg-white text-slate-400"
                  }`}
                >
                  <span className="block text-sm font-bold">
                    {ticks[j] ? "✓" : ""}
                    {a.key}
                  </span>
                  <span className="block text-[9px] leading-tight">{a.name}</span>
                </button>
              ))}
            </div>
            {i >= 0 ? (
              <Warn tone="rose" title={`Stuck at ${ADKAR[i].name}`}>
                {ADKAR[i].fix}
              </Warn>
            ) : (
              <Warn tone="green" title="All five in place" />
            )}
          </Card>
        );
      })}

      <Card className="space-y-4">
        <div className="flex items-start justify-between gap-2">
          <H2 sub="Every fix from steps 2–5, grouped into Lewin's three phases with Kotter's 8 steps.">Change plan</H2>
          <CopyButton text={planText(t)} label="Copy plan" />
        </div>
        {phases.map((ph, pi) => (
          <div key={ph.name} className="rounded-xl border border-slate-200">
            <div
              className={`rounded-t-xl px-3 py-2 text-sm text-white ${
                ["bg-sky-600", "bg-brand-600", "bg-emerald-600"][pi]
              }`}
            >
              <b>{ph.name}</b> · {ph.explain}
            </div>
            <div className="space-y-3 p-3">
              {ph.steps.map((s) => (
                <div key={s.n}>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Kotter {s.n} · {s.name}
                  </p>
                  {s.fixes.length ? (
                    <ul className="mt-1 space-y-1">
                      {s.fixes.map((f, k) => (
                        <li key={k} className="flex gap-2 text-[13px] text-slate-700">
                          <span className="mt-0.5 shrink-0 rounded bg-slate-100 px-1.5 text-[10px] text-slate-500">{f.from}</span>
                          <span>{f.text}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-1 text-[13px] text-slate-400">Nothing flagged.</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </Card>

      <NextBack go={go} step={5} />
    </>
  );
}
