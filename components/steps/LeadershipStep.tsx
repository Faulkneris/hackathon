"use client";

import { dLevel, hires, leadOf, neededStyle, styleLabel } from "@/lib/calc";
import { COMMITMENT, COMPETENCE, D_LEVELS, MISMATCH, STYLES } from "@/lib/theory";
import type { Style } from "@/lib/theory";
import type { Lead, StepProps } from "@/lib/types";
import { Card, H2, Label, NextBack, Segmented, Select, Warn } from "../ui";

export function LeadershipStep({ t, set, go }: StepProps) {
  const upd = (id: string, patch: Partial<Lead>) =>
    set((x) => ({ ...x, lead: { ...x.lead, [id]: { ...leadOf(x, id), ...patch } } }));
  const styleOpts = (Object.keys(STYLES) as Style[]).map((s) => ({ value: s, label: styleLabel(s) }));

  return (
    <>
      <Card>
        <H2 sub="Rate each hire on this task right now. Their development level tells you which leadership style fits.">
          Leadership match
        </H2>
        <div className="grid grid-cols-2 gap-1.5 text-[12px]">
          {(Object.keys(D_LEVELS) as (keyof typeof D_LEVELS)[]).map((d) => (
            <div key={d} className="rounded-lg bg-slate-50 px-2 py-1">
              <b>{d}</b> {D_LEVELS[d].name} → <b>{styleLabel(D_LEVELS[d].style)}</b>
            </div>
          ))}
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
              <p className="text-xs text-slate-500">{h.title}</p>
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
