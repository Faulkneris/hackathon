"use client";

import { dLevel, hires, leadOf, neededStyle, styleLabel } from "@/lib/calc";
import { COMMITMENT, COMPETENCE, D_LEVELS, MISMATCH, STYLES } from "@/lib/theory";
import type { Style } from "@/lib/theory";
import type { Lead, StepProps } from "@/lib/types";
import { Avatar, Card, H2, Label, NextBack, Segmented, Select, Warn } from "../ui";

export function LeadershipStep({ t, set, go }: StepProps) {
  const upd = (id: string, patch: Partial<Lead>) =>
    set((x) => ({ ...x, lead: { ...x.lead, [id]: { ...leadOf(x, id), ...patch } } }));
  const styleOpts = (Object.keys(STYLES) as Style[]).map((s) => ({ value: s, label: styleLabel(s) }));

  return (
    <>
      <Card>
        <H2 sub="Rate each hire on this task right now. Their development level tells you which leadership style fits.">
          Who needs which style
        </H2>
        <div className="relative grid grid-cols-2 gap-2 pl-5 pb-5">
          <span className="absolute bottom-5 left-0 top-0 flex w-4 items-center justify-center text-[10px] font-medium text-ink-400 [writing-mode:vertical-rl] rotate-180">Supportive behaviour →</span>
          <span className="absolute bottom-0 left-5 right-0 text-center text-[10px] font-medium text-ink-400">Directive behaviour →</span>
          {(["S3", "S2", "S4", "S1"] as Style[]).map((st) => {
            const d = (Object.keys(D_LEVELS) as (keyof typeof D_LEVELS)[]).find((k) => D_LEVELS[k].style === st)!;
            const people = hires(t).filter((h) => neededStyle(leadOf(t, h.id)) === st);
            return (
              <div key={st} className="min-h-[92px] rounded-xl bg-ink-50 p-2.5">
                <p className="text-[12px] font-semibold">
                  {st} {STYLES[st].name}
                </p>
                <p className="text-[11px] text-ink-400">
                  for {d} · {D_LEVELS[d].name}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {people.map((h) => {
                    const off = leadOf(t, h.id).current !== st;
                    return (
                      <span key={h.id} className={`flex items-center gap-1 rounded-full bg-white py-0.5 pl-0.5 pr-2 text-[11px] font-medium shadow-keylight ${off ? "text-bad-600" : "text-ink-700"}`} title={off ? `Now led ${leadOf(t, h.id).current}` : "Style fits"}>
                        <Avatar name={h.name} size={18} />
                        {h.name}
                        {off && <span className="text-[10px]">· now {leadOf(t, h.id).current}</span>}
                      </span>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {hires(t).map((h) => {
        const l = leadOf(t, h.id);
        const d = dLevel(l);
        const need = neededStyle(l);
        return (
          <Card key={h.id} className="space-y-3">
            <div>
              <p className="font-semibold">{h.name || "(no name)"}</p>
              <p className="text-xs text-ink-500">{h.title}</p>
            </div>
            <div>
              <Label>Competence</Label>
              <Segmented value={l.competence} options={COMPETENCE} onChange={(v) => upd(h.id, { competence: v })} />
            </div>
            <div>
              <Label>Commitment</Label>
              <Segmented value={l.commitment} options={COMMITMENT} onChange={(v) => upd(h.id, { commitment: v })} />
            </div>
            <div className="rounded-xl bg-brand-50 p-3 text-sm text-brand-700">
              <p>
                <b>{d}</b> {D_LEVELS[d].name} → use <b>{styleLabel(need)}</b>
              </p>
              <p className="mt-1 text-[13px]">This week: {STYLES[need].week}</p>
            </div>
            <Select label="Style you use now" value={l.current} options={styleOpts} onChange={(v) => upd(h.id, { current: v as Style })} />
            {l.current !== need ? (
              <Warn tone="rose" title={MISMATCH.title}>
                {MISMATCH.explain} {h.name} is {d}: switch from {styleLabel(l.current)} to {styleLabel(need)}.
              </Warn>
            ) : (
              <Warn tone="green" title="Style fits" />
            )}
          </Card>
        );
      })}

      <NextBack go={go} step={3} nextLabel="Team pulse" />
    </>
  );
}
