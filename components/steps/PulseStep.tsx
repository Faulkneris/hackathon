"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { hires, nameOf, pulseAverages } from "@/lib/calc";
import { PULSE } from "@/lib/theory";
import type { StepProps } from "@/lib/types";
import { Button, Card, CardHead, Person, Pill, Split, focusDetail } from "../ui";

export function PulseStep({ t, set }: StepProps) {
  const [who, setWho] = useState<string | null>(null);
  const [draft, setDraft] = useState<number[]>([]);
  const p = pulseAverages(t);
  const start = (id: string) => {
    setDraft(PULSE.statements.map(() => 0));
    setWho(id);
    focusDetail();
  };

  return (
    <Split
      focus={who}
      main={
        <>
          <Card>
            <CardHead title="Team pulse" meta={`average of ${p.n} private answers · 1 to 5`} />
            {p.n === 0 && <p className="text-[13px] text-muted">No answers yet. Pass the phone to each hire.</p>}
            {p.n > 0 && (
              <ul className="space-y-4">
                {PULSE.statements.map((s, i) => {
                  const low = i === p.lowest;
                  const v = p.avgs[i];
                  return (
                    <li key={s.text}>
                      <div className="mb-1.5 flex items-baseline justify-between gap-3">
                        <span className={`text-[14px] ${low ? "font-semibold text-bad" : ""}`}>{s.text}</span>
                        <span className={`num text-[15px] font-semibold ${low ? "text-bad" : ""}`}>{v.toFixed(1)}</span>
                      </div>
                      <div className="flex gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <span
                            key={n}
                            className={`h-2 flex-1 rounded-full ${v >= n - 0.25 ? (low ? "bg-bad" : v < 3 ? "bg-warn" : "bg-accent") : "bg-surface2 ring-1 ring-line"}`}
                          />
                        ))}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </Card>

          {p.lowest >= 0 && (
            <Card>
              <div className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-bad" />
                <div>
                  <p className="text-[15px] font-semibold">Lowest: “{PULSE.statements[p.lowest].text}”</p>
                  <p className="mt-1 text-[14px] leading-snug text-muted">
                    <b className="text-fg">Fix this week:</b> {PULSE.statements[p.lowest].fix}
                  </p>
                  <p className="mt-3 text-[12px] leading-snug text-faint">{PULSE.note}</p>
                </div>
              </div>
            </Card>
          )}
        </>
      }
      side={
        who ? (
          <Card>
            <div className="mb-1 flex items-center gap-2 text-[12px] font-medium text-faint">
              <Lock size={13} /> Private · only {nameOf(t, who)} should see this
            </div>
            <p className="mb-4 text-[17px] font-semibold tracking-[-0.01em]">{nameOf(t, who)}&apos;s pulse</p>
            <div className="space-y-4">
              {PULSE.statements.map((s, i) => (
                <div key={s.text}>
                  <p className="mb-1.5 text-[13px] font-medium">{s.text}</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setDraft((d) => d.map((v, j) => (j === i ? n : v)))}
                        className={`num h-9 flex-1 rounded-[10px] text-[13px] font-semibold transition ${
                          draft[i] === n ? "bg-key text-keyfg" : "bg-surface2 text-muted ring-1 ring-line hover:text-fg"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <p className="text-[11px] text-faint">{PULSE.scale}</p>
              <div className="grid grid-cols-2 gap-2">
                <Button variant="ghost" onClick={() => setWho(null)}>
                  Cancel
                </Button>
                <Button
                  disabled={!draft.every((v) => v >= 1)}
                  onClick={() => {
                    set((x) => ({ ...x, pulse: { ...x.pulse, [who]: draft } }));
                    setWho(null);
                  }}
                >
                  Save & hand back
                </Button>
              </div>
            </div>
          </Card>
        ) : (
          <Card>
            <CardHead title="Pass the phone" meta={`${p.n} of ${hires(t).length} answered`} />
            <p className="mb-3 text-[13px] leading-snug text-muted">Each hire answers 5 statements privately. Founders only see the averages.</p>
            <ul className="divide-y divide-line">
              {hires(t).map((h) => {
                const answered = Array.isArray(t.pulse[h.id]);
                return (
                  <li key={h.id} className="flex items-center justify-between gap-2 py-2">
                    <Person name={h.name} sub={h.title} />
                    <button type="button" onClick={() => start(h.id)} className="shrink-0">
                      {answered ? <Pill tone="good">Answered</Pill> : <Pill tone="accent">Answer</Pill>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </Card>
        )
      }
    />
  );
}
