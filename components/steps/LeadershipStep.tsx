"use client";

import { useState } from "react";
import { dLevel, hires, leadOf, neededStyle, styleLabel } from "@/lib/calc";
import { COMMITMENT, COMPETENCE, D_LEVELS, STYLES } from "@/lib/theory";
import type { Style } from "@/lib/theory";
import type { Lead, StepProps } from "@/lib/types";
import { Avatar, Card, CardHead, Label, Button, Person, Pill, Segmented, Select, Split, Td, Th, focusDetail, rowCls } from "../ui";

export function LeadershipStep({ t, set }: StepProps) {
  const hs = hires(t);
  const [sel, setSelRaw] = useState(hs.find((h) => neededStyle(leadOf(t, h.id)) !== leadOf(t, h.id).current)?.id ?? hs[0]?.id ?? "");
  const setSel = (id: string) => {
    setSelRaw(id);
    focusDetail();
  };
  const h = hs.find((x) => x.id === sel) ?? hs[0];
  const wrong = hs.filter((x) => neededStyle(leadOf(t, x.id)) !== leadOf(t, x.id).current);
  const applyAll = () =>
    set((x) => ({ ...x, lead: Object.fromEntries(Object.entries(x.lead).map(([id, l]) => [id, { ...l, current: neededStyle(l) }])) }));
  const upd = (id: string, patch: Partial<Lead>) => set((x) => ({ ...x, lead: { ...x.lead, [id]: { ...leadOf(x, id), ...patch } } }));
  const styleOpts = (Object.keys(STYLES) as Style[]).map((s) => ({ value: s, label: styleLabel(s) }));
  if (!h) return <Card>Add hires in step 1 first.</Card>;
  const l = leadOf(t, h.id);
  const d = dLevel(l);
  const need = neededStyle(l);

  return (
    <Split
      focus={sel}
      main={
        <>
          <Card>
            <CardHead title="Who needs which style" meta="Hersey & Blanchard" />
            <div className="relative grid grid-cols-2 gap-2 pb-6 pl-6">
              <span className="absolute bottom-6 left-0 top-0 flex w-4 rotate-180 items-center justify-center text-[11px] font-medium text-faint [writing-mode:vertical-rl]">
                Supportive behaviour →
              </span>
              <span className="absolute bottom-0 left-6 right-0 text-center text-[11px] font-medium text-faint">Directive behaviour →</span>
              {(["S3", "S2", "S4", "S1"] as Style[]).map((st) => {
                const dl = (Object.keys(D_LEVELS) as (keyof typeof D_LEVELS)[]).find((k) => D_LEVELS[k].style === st)!;
                const people = hs.filter((x) => neededStyle(leadOf(t, x.id)) === st);
                return (
                  <div key={st} className="min-h-[104px] rounded-[14px] bg-surface2 p-3 ring-1 ring-line">
                    <p className="text-[13px] font-semibold">
                      {st} · {STYLES[st].name}
                    </p>
                    <p className="text-[11px] text-faint">
                      for {dl} {D_LEVELS[dl].name.toLowerCase()}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {people.map((x) => {
                        const off = leadOf(t, x.id).current !== st;
                        return (
                          <button
                            key={x.id}
                            type="button"
                            onClick={() => setSel(x.id)}
                            className={`flex h-7 items-center gap-1.5 rounded-full bg-surface pl-1 pr-2.5 text-[12px] font-medium ring-1 ${off ? "text-bad ring-bad/40" : "ring-line"} ${x.id === h.id ? "!ring-2 !ring-accent" : ""}`}
                          >
                            <Avatar name={x.name} size={20} />
                            {x.name}
                            {off && <span className="text-[11px] font-normal">now {leadOf(t, x.id).current}</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          <Card className="!px-0 !pb-1">
            <div className="px-4 sm:px-5">
              <CardHead
                title="Everyone"
                meta={`${wrong.length} led the wrong way`}
                right={
                  wrong.length > 0 && (
                    <Button className="!h-8 !px-3" onClick={applyAll}>
                      Use recommended style for all {wrong.length}
                    </Button>
                  )
                }
              />
            </div>
            <div className="overflow-x-auto px-1 sm:px-2">
              <table className="w-full min-w-[560px]">
                <thead>
                  <tr>
                    <Th>Person</Th>
                    <Th>Development level</Th>
                    <Th>Needs</Th>
                    <Th>Gets now</Th>
                    <Th className="text-right">Fit</Th>
                  </tr>
                </thead>
                <tbody>
                  {hs.map((x) => {
                    const lx = leadOf(t, x.id);
                    const nx = neededStyle(lx);
                    const dx = dLevel(lx);
                    return (
                      <tr key={x.id} onClick={() => setSel(x.id)} className={rowCls(x.id === h.id)}>
                        <Td>
                          <Person name={x.name} sub={x.title} />
                        </Td>
                        <Td className="text-muted">
                          {dx} · {D_LEVELS[dx].name}
                        </Td>
                        <Td className="font-medium">{styleLabel(nx)}</Td>
                        <Td className={lx.current !== nx ? "text-bad" : "text-muted"}>{styleLabel(lx.current)}</Td>
                        <Td className="text-right">{lx.current === nx ? <Pill tone="good">Fits</Pill> : <Pill tone="bad">Mismatch</Pill>}</Td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      }
      side={
        <Card>
          <div className="mb-4 flex items-start justify-between gap-2">
            <Person name={h.name} sub={h.title} size={40} />
            {l.current === need ? <Pill tone="good">Fits</Pill> : <Pill tone="bad">Mismatch</Pill>}
          </div>
          <div className="space-y-3">
            <div>
              <Label>Competence on this task</Label>
              <Segmented value={l.competence} options={COMPETENCE} onChange={(v) => upd(h.id, { competence: v })} />
            </div>
            <div>
              <Label>Commitment</Label>
              <Segmented value={l.commitment} options={COMMITMENT} onChange={(v) => upd(h.id, { commitment: v })} />
            </div>
            <div className="rounded-[14px] bg-surface2 p-4 ring-1 ring-line">
              <p className="text-[12px] text-muted">
                {d} · {D_LEVELS[d].name}
              </p>
              <p className="mt-0.5 text-[20px] font-semibold tracking-[-0.02em]">Use {styleLabel(need)}</p>
              <p className="mt-2 text-[13px] leading-snug text-muted">
                <b className="text-fg">This week:</b> {STYLES[need].week}
              </p>
            </div>
            <Select label="Style you use now" value={l.current} options={styleOpts} onChange={(v) => upd(h.id, { current: v as Style })} />
            {l.current !== need && (
              <button
                type="button"
                onClick={() => upd(h.id, { current: need })}
                className="w-full rounded-[12px] bg-badsoft px-3 py-2.5 text-left text-[13px] leading-snug text-bad"
              >
                Switch {h.name} from {styleLabel(l.current)} to <b>{styleLabel(need)}</b> →
              </button>
            )}
          </div>
        </Card>
      }
    />
  );
}
