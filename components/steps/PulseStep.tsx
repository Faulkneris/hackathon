"use client";

import { useState } from "react";
import { Lock } from "lucide-react";
import { hires, nameOf, pulseAverages } from "@/lib/calc";
import { PULSE } from "@/lib/theory";
import type { StepProps } from "@/lib/types";
import { Button, Card, CardHead, Details, Person, Pill, Split, focusDetail } from "../ui";

export function PulseStep({ t, set, simple }: StepProps) {
  const [who, setWho] = useState<string | null>(null);
  const [draft, setDraft] = useState<number[]>([]);
  const p = pulseAverages(t);
  const start = (id: string) => {
    setDraft(PULSE.statements.map(() => 0));
    setWho(id);
    focusDetail();
  };

  const averages = (
    <>
      <Card>
        <CardHead title="Team pulse" meta={`average of ${p.n} private answers · 1 to 5`} />
        {p.n === 0 && <p className="text-[length:calc(13px*var(--fs))] text-muted">No answers yet. Pass the phone to each hire.</p>}
        {p.n > 0 && (
          <ul className="space-y-4">
            {PULSE.statements.map((s, i) => {
              const low = i === p.lowest;
              const v = p.avgs[i];
              return (
                <li key={s.text}>
                  <div className="mb-1.5 flex items-baseline justify-between gap-3">
                    <span className={`text-[length:calc(14px*var(--fs))] ${low ? "font-semibold text-bad" : ""}`}>{s.text}</span>
                    <span className={`num text-[length:calc(15px*var(--fs))] font-semibold ${low ? "text-bad" : ""}`}>{v.toFixed(1)}</span>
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
    </>
  );

  return (
    <Split
      focus={who}
      simple={simple}
      main={
        <>
          {!simple && averages}
          {p.lowest >= 0 && (
            <Card>
              <div className="flex items-start gap-3">
                <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-bad" />
                <div>
                  <p className="text-[length:calc(15px*var(--fs))] font-semibold">Lowest: “{PULSE.statements[p.lowest].text}”</p>
                  <p className="mt-1 text-[length:calc(14px*var(--fs))] leading-snug text-muted">
                    <b className="text-fg">Fix this week:</b> {PULSE.statements[p.lowest].fix}
                  </p>
                </div>
              </div>
            </Card>
          )}
          {simple && <Details label="all scores">{averages}</Details>}
        </>
      }
      side={
        who ? (
          <Card>
            <div className="mb-1 flex items-center gap-2 text-[length:calc(12px*var(--fs))] font-medium text-faint">
              <Lock size={13} /> Private · only {nameOf(t, who)} should see this
            </div>
            <p className="mb-4 text-[length:calc(17px*var(--fs))] font-semibold tracking-[-0.01em]">{nameOf(t, who)}&apos;s pulse</p>
            <div className="space-y-4">
              {PULSE.statements.map((s, i) => (
                <div key={s.text}>
                  <p className="mb-1.5 text-[length:calc(13px*var(--fs))] font-medium">{s.text}</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setDraft((d) => d.map((v, j) => (j === i ? n : v)))}
                        className={`num h-9 flex-1 rounded-[10px] text-[length:calc(13px*var(--fs))] font-semibold transition ${
                          draft[i] === n ? "bg-key text-keyfg" : "bg-surface2 text-muted ring-1 ring-line hover:text-fg"
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
              <p className="text-[length:calc(11px*var(--fs))] text-faint">{PULSE.scale}</p>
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
            <ul className="divide-y divide-line">
              {hires(t).map((h) => {
                const answered = Array.isArray(t.pulse[h.id]);
                return (
                  <li key={h.id} className="flex items-center justify-between gap-2 py-2">
                    <Person name={h.name} sub={h.title} />
                    <button type="button" onClick={() => start(h.id)} className="-my-2 shrink-0 py-2">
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
