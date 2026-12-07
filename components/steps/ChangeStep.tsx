"use client";

import { adkarOf, hires, planByPhase, planText, stuckAt } from "@/lib/calc";
import { ADKAR } from "@/lib/theory";
import type { StepProps } from "@/lib/types";
import { Card, CardHead, CopyButton, Person, Tag } from "../ui";

const PHASE_DOT = ["bg-bad", "bg-warn", "bg-good"];

export function ChangeStep({ t, set }: StepProps) {
  const toggle = (id: string, i: number) =>
    set((x) => {
      const cur = adkarOf(x, id);
      return { ...x, adkar: { ...x.adkar, [id]: cur.map((v, j) => (j === i ? !v : v)) } };
    });
  const phases = planByPhase(t);
  const total = phases.reduce((a, ph) => a + ph.steps.reduce((b, s) => b + s.fixes.length, 0), 0);

  return (
    <>
      <Card>
        <CardHead
          title="Your change plan"
          meta={`${total} fixes from steps 2–5 · Lewin's 3 phases · Kotter's 8 steps`}
          right={<CopyButton text={planText(t)} label="Copy plan" />}
        />
        <div className="grid gap-3 lg:grid-cols-3">
          {phases.map((ph, pi) => (
            <div key={ph.name} className="rounded-[16px] bg-surface2 p-3 ring-1 ring-line">
              <div className="flex items-center justify-between px-1 pb-2">
                <p className="flex items-center gap-2 text-[14px] font-semibold">
                  <span className={`h-2 w-2 rounded-full ${PHASE_DOT[pi]}`} />
                  {pi + 1}. {ph.name}
                </p>
                <span className="num text-[12px] text-faint">{ph.steps.reduce((b, s) => b + s.fixes.length, 0)}</span>
              </div>
              <p className="px-1 pb-3 text-[12px] leading-snug text-muted">{ph.explain}</p>
              <div className="space-y-2">
                {ph.steps.map((s) => (
                  <div key={s.n} className="rounded-[12px] bg-surface p-3 ring-1 ring-line">
                    <p className="text-[12px] font-medium text-faint">
                      Kotter {s.n} · <span className="text-fg">{s.name}</span>
                    </p>
                    {s.fixes.length ? (
                      <ul className="mt-2 space-y-2">
                        {s.fixes.map((f, k) => (
                          <li key={k} className="text-[13px] leading-snug">
                            <Tag>{f.from}</Tag> <span className="ml-0.5">{f.text}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-[12px] text-faint">Nothing flagged</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card className="!px-0 !pb-1">
        <div className="px-4 sm:px-5">
          <CardHead title="Who is on board" meta="ADKAR · tap what each person already has" />
        </div>
        <div className="divide-y divide-line">
          {hires(t).map((h) => {
            const ticks = adkarOf(t, h.id);
            const i = stuckAt(ticks);
            return (
              <div key={h.id} className="flex flex-col gap-2 px-4 py-3 sm:px-5 lg:flex-row lg:items-center">
                <div className="lg:w-[190px]">
                  <Person name={h.name} sub={h.title} />
                </div>
                <div className="grid flex-1 grid-cols-5 gap-1">
                  {ADKAR.map((a, j) => (
                    <button
                      key={a.name}
                      type="button"
                      title={a.question}
                      onClick={() => toggle(h.id, j)}
                      className={`h-9 truncate rounded-[10px] px-1 text-[12px] font-medium transition ${
                        ticks[j] ? "bg-key text-keyfg" : j === i ? "bg-badsoft text-bad ring-1 ring-bad/30" : "bg-surface2 text-faint ring-1 ring-line"
                      }`}
                    >
                      <span className="sm:hidden">{a.key}</span>
                      <span className="hidden sm:inline">{a.name === "Reinforcement" ? "Reinforce" : a.name}</span>
                    </button>
                  ))}
                </div>
                <p className={`text-[12px] lg:w-[220px] ${i >= 0 ? "text-muted" : "text-good"}`}>
                  {i >= 0 ? (
                    <>
                      <b className="text-bad">Stuck at {ADKAR[i].name}.</b> {ADKAR[i].fix}
                    </>
                  ) : (
                    "All five in place ✓"
                  )}
                </p>
              </div>
            );
          })}
        </div>
      </Card>
    </>
  );
}
