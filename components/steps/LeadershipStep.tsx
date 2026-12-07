"use client";

import { useState } from "react";
import { dLevel, hires, leadOf, neededStyle, styleLabel, switchStyle } from "@/lib/calc";
import { COMMITMENT, COMPETENCE, D_LEVELS, STYLES } from "@/lib/theory";
import type { Style } from "@/lib/theory";
import type { Lead, StepProps } from "@/lib/types";
import { Avatar, Card, CardHead, Details, Label, Button, Person, Pill, Segmented, Select, Split, focusDetail } from "../ui";

export function LeadershipStep({ t, set, simple }: StepProps) {
  const hs = hires(t);
  const [sel, setSelRaw] = useState(hs.find((h) => neededStyle(leadOf(t, h.id)) !== leadOf(t, h.id).current)?.id ?? hs[0]?.id ?? "");
  const setSel = (id: string) => {
    setSelRaw(id);
    focusDetail();
  };
  const h = hs.find((x) => x.id === sel) ?? hs[0];
  const wrong = hs.filter((x) => neededStyle(leadOf(t, x.id)) !== leadOf(t, x.id).current);
  const applyAll = () => set((x) => ({ ...x, lead: Object.fromEntries(Object.entries(x.lead).map(([id, l]) => [id, switchStyle(l, neededStyle(l))])) }));
  const upd = (id: string, patch: Partial<Lead>) => set((x) => ({ ...x, lead: { ...x.lead, [id]: { ...leadOf(x, id), ...patch } } }));
  const setStyle = (id: string, to: Style) => set((x) => ({ ...x, lead: { ...x.lead, [id]: switchStyle(leadOf(x, id), to) } }));
  const styleOpts = (Object.keys(STYLES) as Style[]).map((s) => ({ value: s, label: styleLabel(s) }));
  if (!h) return <Card>Add hires in step 1 first.</Card>;
  const l = leadOf(t, h.id);
  const d = dLevel(l);
  const need = neededStyle(l);
  const rating = (
    <>
      <div>
        <Label>Competence on this task</Label>
        <Segmented value={l.competence} options={COMPETENCE} onChange={(v) => upd(h.id, { competence: v })} />
      </div>
      <div>
        <Label>Commitment</Label>
        <Segmented value={l.commitment} options={COMMITMENT} onChange={(v) => upd(h.id, { commitment: v })} />
      </div>
    </>
  );
  const current = <Select label="Style you use now" value={l.current} options={styleOpts} onChange={(v) => setStyle(h.id, v as Style)} />;
  const weekTip = (
    <p className="mt-2 text-[length:calc(13px*var(--fs))] leading-snug text-muted">
      <b className="text-fg">This week:</b> {STYLES[need].week}
    </p>
  );
  const grid = (
    <Card>
      <CardHead
        title="Who needs which style"
        meta={wrong.length ? `${wrong.length} led the wrong way` : "every style fits"}
        right={
          wrong.length > 0 && (
            <Button className="!h-8 !px-3" onClick={applyAll}>
              Fix all {wrong.length}
            </Button>
          )
        }
      />
      <div className="relative grid grid-cols-2 gap-2 pb-6 pl-6">
        <span className="absolute bottom-6 left-0 top-0 flex w-4 rotate-180 items-center justify-center text-[length:calc(11px*var(--fs))] font-medium text-faint [writing-mode:vertical-rl]">
          Supportive behaviour →
        </span>
        <span className="absolute bottom-0 left-6 right-0 text-center text-[length:calc(11px*var(--fs))] font-medium text-faint">Directive behaviour →</span>
        {(["S3", "S2", "S4", "S1"] as Style[]).map((st) => {
          const dl = (Object.keys(D_LEVELS) as (keyof typeof D_LEVELS)[]).find((k) => D_LEVELS[k].style === st)!;
          const people = hs.filter((x) => neededStyle(leadOf(t, x.id)) === st);
          return (
            <div key={st} className="min-h-[104px] rounded-[14px] bg-surface2 p-3 ring-1 ring-line">
              <p className="text-[length:calc(13px*var(--fs))] font-semibold">
                {st} · {STYLES[st].name}
              </p>
              <p className="text-[length:calc(11px*var(--fs))] text-faint">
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
                      className={`flex h-9 items-center sm:h-7 gap-1.5 rounded-full bg-surface pl-1 pr-2.5 text-[length:calc(12px*var(--fs))] font-medium ring-1 ${off ? "text-bad ring-bad/40" : "ring-line"} ${x.id === h.id ? "!ring-2 !ring-accent" : ""}`}
                    >
                      <Avatar name={x.name} size={20} />
                      {x.name}
                      {off && <span className="text-[length:calc(11px*var(--fs))] font-normal">now {leadOf(t, x.id).current}</span>}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
  const simpleList = (
    <Card>
      <CardHead
        title="Your team"
        meta={wrong.length ? `${wrong.length} led the wrong way` : "every style fits"}
        right={wrong.length > 0 && <Button onClick={applyAll}>Fix all {wrong.length}</Button>}
      />
      <ul className="space-y-2">
        {hs.map((x) => {
          const lx = leadOf(t, x.id);
          const nx = neededStyle(lx);
          const off = lx.current !== nx;
          return (
            <li key={x.id}>
              <button
                type="button"
                onClick={() => setSel(x.id)}
                aria-pressed={x.id === h.id}
                className={`flex min-h-[56px] w-full items-center gap-3 rounded-[14px] px-4 py-2 text-left ring-1 ${x.id === h.id ? "bg-accentsoft ring-2 ring-accent" : "bg-surface2 ring-line"}`}
              >
                <Person name={x.name} sub={x.title} />
                <span className={`ml-auto text-right text-[length:calc(13px*var(--fs))] font-medium ${off ? "text-bad" : "text-good"}`}>
                  {off ? `needs ${nx} · now ${lx.current}` : `${nx} ✓`}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </Card>
  );

  return (
    <Split
      focus={sel}
      simple={simple}
      main={
        <>
          {simple ? simpleList : grid}
          {simple && <Details label="style grid">{grid}</Details>}
        </>
      }
      side={
        <Card>
          <div className="mb-4 flex items-start justify-between gap-2">
            <Person name={h.name} sub={h.title} size={40} />
            {l.current === need ? <Pill tone="good">Fits</Pill> : <Pill tone="bad">Mismatch</Pill>}
          </div>
          <div className="space-y-3">
            {!simple && rating}
            <div className="rounded-[14px] bg-surface2 p-4 ring-1 ring-line">
              <p className="text-[length:calc(12px*var(--fs))] text-muted">
                {d} · {D_LEVELS[d].name}
              </p>
              <p className="mt-0.5 text-[length:calc(20px*var(--fs))] font-semibold tracking-[-0.02em]">Use {styleLabel(need)}</p>
              {!simple && weekTip}
            </div>
            {!simple && current}
            {l.current !== need && (
              <button
                type="button"
                onClick={() => setStyle(h.id, need)}
                className="w-full rounded-[12px] bg-badsoft px-3 py-2.5 text-left text-[length:calc(13px*var(--fs))] leading-snug text-bad"
              >
                Switch {h.name} from {styleLabel(l.current)} to <b>{styleLabel(need)}</b> →
              </button>
            )}
            {simple && (
              <Details label="ratings and tips">
                <div className="space-y-3">
                  {rating}
                  {current}
                  {weekTip}
                </div>
              </Details>
            )}
          </div>
        </Card>
      }
    />
  );
}
