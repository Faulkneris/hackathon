"use client";

import { adkarOf, hires, planByPhase, planText, stuckAt } from "@/lib/calc";
import { ADKAR } from "@/lib/theory";
import type { StepProps } from "@/lib/types";
import { Card, CardHead, CopyButton, Details, Person, Tag } from "../ui";

const PHASE_DOT = ["bg-bad", "bg-warn", "bg-good"];

export function ChangeStep({ t, set, simple }: StepProps) {
  const toggle = (id: string, i: number) =>
    set((x) => {
      const cur = adkarOf(x, id);
      return { ...x, adkar: { ...x.adkar, [id]: cur.map((v, j) => (j === i ? !v : v)) } };
    });
  const phases = planByPhase(t);
  const total = phases.reduce((a, ph) => a + ph.steps.reduce((b, s) => b + s.fixes.length, 0), 0);

  const board = (
    <Card>
      <CardHead title="Your change plan" meta={`${total} fixes, in order`} right={<CopyButton text={planText(t)} label="Copy plan" />} />
      <div className="grid gap-3 lg:grid-cols-3">
        {phases.map((ph, pi) => (
          <div key={ph.name} className="rounded-[16px] bg-surface2 p-3 ring-1 ring-line">
            <div className="flex items-center justify-between px-1 pb-2">
              <p className="flex items-center gap-2 text-[length:calc(14px*var(--fs))] font-semibold">
                <span className={`h-2 w-2 rounded-full ${PHASE_DOT[pi]}`} />
                {pi + 1}. {ph.name}
              </p>
              <span className="num text-[length:calc(12px*var(--fs))] text-faint">{ph.steps.reduce((b, s) => b + s.fixes.length, 0)}</span>
            </div>
            <div className="space-y-2">
              {ph.steps
                .filter((s) => s.fixes.length)
                .map((s) => (
                  <div key={s.n} className="rounded-[12px] bg-surface p-3 ring-1 ring-line">
                    <p className="text-[length:calc(12px*var(--fs))] font-medium text-faint">
                      Kotter {s.n} · <span className="text-fg">{s.name}</span>
                    </p>
                    {s.fixes.length ? (
                      <ul className="mt-2 space-y-2">
                        {s.fixes.map((f, k) => (
                          <li key={k} className="text-[length:calc(13px*var(--fs))] leading-snug">
                            <Tag>{f.from}</Tag> <span className="ml-0.5">{f.text}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                ))}
              {!ph.steps.some((s) => s.fixes.length) && <p className="px-1 pb-1 text-[length:calc(12px*var(--fs))] text-faint">Nothing to do in this phase.</p>}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
  const adkar = (
    <Card className="!px-0 !pb-1">
      <div className="px-4 sm:px-5">
        <CardHead title="Who is on board" meta="tap what each person already has" />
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
                    className={`h-9 truncate rounded-[10px] px-1 text-[length:calc(12px*var(--fs))] font-medium transition ${
                      ticks[j] ? "bg-key text-keyfg" : j === i ? "bg-badsoft text-bad ring-1 ring-bad/30" : "bg-surface2 text-faint ring-1 ring-line"
                    }`}
                  >
                    <span className="sm:hidden">{a.key}</span>
                    <span className="hidden sm:inline">{a.name === "Reinforcement" ? "Reinforce" : a.name}</span>
                  </button>
                ))}
              </div>
              <p className={`text-[length:calc(12px*var(--fs))] lg:w-[220px] ${i >= 0 ? "text-muted" : "text-good"}`}>
                {i >= 0 ? (
                  <>
                    <b className="text-bad">Stuck at {ADKAR[i].name}</b>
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
  );
  const flat = phases.flatMap((ph) => ph.steps.flatMap((st) => st.fixes.map((f) => ({ ...f, phase: ph.name }))));

  if (simple)
    return (
      <>
        <Card>
          <CardHead title="Do these in order" meta={`${flat.length} fixes`} right={<CopyButton text={planText(t)} label="Copy plan" />} />
          {flat.length ? (
            <ol className="space-y-2">
              {flat.map((f, i) => (
                <li key={i} className="flex gap-3 rounded-[14px] bg-surface2 px-4 py-3 ring-1 ring-line">
                  <span className="num flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-key text-[length:calc(13px*var(--fs))] font-semibold text-keyfg">
                    {i + 1}
                  </span>
                  <span className="text-[length:calc(15px*var(--fs))] leading-snug">{f.text}</span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-[length:calc(15px*var(--fs))] font-medium text-good">Nothing left to fix ✓</p>
          )}
        </Card>
        <Details label="change phases and who is on board">
          {board}
          {adkar}
        </Details>
      </>
    );

  return (
    <>
      {board}
      {adkar}
    </>
  );
}
