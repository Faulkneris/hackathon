"use client";

import { adkarOf, hires, planByPhase, planText, stuckAt } from "@/lib/calc";
import { ADKAR } from "@/lib/theory";
import type { StepProps } from "@/lib/types";
import { Avatar, Card, CopyButton, H2, NextBack, Tag } from "../ui";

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
        <div className="flex flex-wrap gap-1.5 text-[11px] text-ink-500">
          {ADKAR.map((a) => (
            <span key={a.name} className="rounded-md bg-ink-100 px-1.5 py-0.5">
              <b>{a.name}</b>: {a.question}
            </span>
          ))}
        </div>
      </Card>

      <Card className="!p-0">
        <div className="divide-y divide-ink-100">
          {hires(t).map((h) => {
            const ticks = adkarOf(t, h.id);
            const i = stuckAt(ticks);
            return (
              <div key={h.id} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
                <div className="flex min-w-0 items-center gap-2 sm:w-[170px]">
                  <Avatar name={h.name} size={26} />
                  <div className="min-w-0 leading-tight">
                    <p className="truncate text-[13px] font-medium">{h.name || "(no name)"}</p>
                    <p className="truncate text-[11px] text-ink-400">{h.title}</p>
                  </div>
                </div>
                <div className="grid flex-1 grid-cols-5 gap-1">
                  {ADKAR.map((a, j) => (
                    <button
                      key={a.name}
                      type="button"
                      title={a.question}
                      onClick={() => toggle(h.id, j)}
                      className={`h-9 rounded-lg text-[11px] font-medium transition-colors ${
                        ticks[j] ? "bg-brand-500 text-white" : j === i ? "bg-bad-50 text-bad-600 ring-1 ring-bad-100" : "bg-ink-50 text-ink-400"
                      }`}
                    >
                      {a.name}
                    </button>
                  ))}
                </div>
                <p className={`text-[12px] sm:w-[150px] ${i >= 0 ? "text-ink-700" : "text-brand-700"}`}>
                  {i >= 0 ? <>Stuck at <b>{ADKAR[i].name}</b></> : "All five in place ✓"}
                </p>
              </div>
            );
          })}
        </div>
      </Card>

      <Card>
        <div className="mb-4 flex items-start justify-between gap-2">
          <H2 sub="Every fix from steps 2–5, in Lewin's three phases and Kotter's 8 steps.">Change plan</H2>
          <CopyButton text={planText(t)} label="Copy plan" />
        </div>
        <ol className="relative space-y-6">
          {phases.map((ph, pi) => (
            <li key={ph.name} className="relative pl-9">
              <span className={`absolute left-0 top-0 flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-semibold text-white ${["bg-bad-500", "bg-ink-900", "bg-brand-600"][pi]}`}>
                {pi + 1}
              </span>
              {pi < phases.length - 1 && <span className="absolute bottom-[-20px] left-[11.5px] top-7 w-px bg-ink-200" />}
              <p className="text-[15px] font-semibold leading-6">
                {ph.name} <span className="text-[13px] font-normal text-ink-500">· {ph.explain}</span>
              </p>
              <div className="mt-2 space-y-2">
                {ph.steps.map((st) => (
                  <div key={st.n} className="rounded-xl bg-ink-50 px-3 py-2.5">
                    <p className="text-[12px] font-medium text-ink-500">
                      Kotter {st.n} · <span className="text-ink-900">{st.name}</span>
                    </p>
                    {st.fixes.length ? (
                      <ul className="mt-1.5 space-y-1.5">
                        {st.fixes.map((f, k) => (
                          <li key={k} className="flex gap-2 text-[13px] leading-snug text-ink-700">
                            <Tag>{f.from}</Tag>
                            <span>{f.text}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-1 text-[13px] text-ink-400">Nothing flagged.</p>
                    )}
                  </div>
                ))}
              </div>
            </li>
          ))}
        </ol>
      </Card>

      <NextBack go={go} step={5} />
    </>
  );
}
