"use client";

import { useState } from "react";
import { ArrowRight, Plus, Trash2 } from "lucide-react";
import { founderLoad, founders, hires, isHandedOff, multiBoss, nameOf, uid } from "@/lib/calc";
import { FAYOL } from "@/lib/theory";
import type { FounderTask, StepProps } from "@/lib/types";
import { Avatar, Bar, Button, Card, CardHead, Person, Pill, Select, Split, Td, Text, Th, focusDetail, rowCls } from "../ui";

export function StructureStep({ t, set }: StepProps) {
  const [sel, setSelRaw] = useState(t.tasks.find((k) => k.hireCould && !isHandedOff(k))?.id ?? t.tasks[0]?.id ?? "");
  const setSel = (id: string) => {
    setSelRaw(id);
    focusDetail();
  };
  const k = t.tasks.find((x) => x.id === sel);
  const upd = (id: string, patch: Partial<FounderTask>) => set((x) => ({ ...x, tasks: x.tasks.map((y) => (y.id === id ? { ...y, ...patch } : y)) }));
  const hireOpts = [{ value: "", label: "— pick a hire —" }, ...hires(t).map((h) => ({ value: h.id, label: `${h.name} · ${h.title}` }))];
  const allOpts = t.people.map((p) => ({ value: p.id, label: p.name || "(no name)" }));
  const bosses = multiBoss(t);
  const overloaded = founders(t).filter((f) => founderLoad(t, f).overloaded);
  const handOff = t.tasks.filter((x) => x.hireCould && !isHandedOff(x));
  const ready = handOff.filter((x) => x.handTo);
  const handAll = () => set((x) => ({ ...x, tasks: x.tasks.map((y) => (y.hireCould && y.handTo ? { ...y, decider: y.handTo } : y)) }));

  const status = (x: FounderTask) =>
    isHandedOff(x) ? <Pill tone="good">Handed off</Pill> : x.hireCould ? <Pill tone="warn">Hand off</Pill> : <Pill>Founder only</Pill>;

  const addTask = (fid: string) => {
    const id = uid();
    set((x) => ({ ...x, tasks: [...x.tasks, { id, founderId: fid, task: "New task", hours: 2, hireCould: false, handTo: "", decider: fid }] }));
    setSel(id);
  };

  return (
    <Split
      focus={sel}
      main={
        <>
          <Card>
            <CardHead title="Founder load" meta="hours per week · limit 50 h" />
            <ul className="space-y-3.5">
              {founders(t).map((f) => {
                const l = founderLoad(t, f);
                return (
                  <li key={f.id} className="flex items-center gap-3">
                    <div className="w-[150px] shrink-0">
                      <Person name={f.name} sub={l.handedHours ? `${l.handedHours} h handed off` : `${l.handOff.length} tasks to hand off`} size={30} />
                    </div>
                    <div className="flex-1">
                      <Bar value={l.hours} max={75} tone={l.overloaded ? "bad" : l.hours > 45 ? "warn" : "accent"} mark={FAYOL.founderHoursLimit} />
                    </div>
                    <span className="w-[74px] text-right leading-tight">
                      <span className={`num block text-[16px] font-semibold ${l.overloaded ? "text-bad" : ""}`}>{l.hours} h</span>
                      {l.handedHours > 0 && <span className="num block text-[11px] text-faint line-through">{f.hours} h</span>}
                    </span>
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card className="!px-0 !pb-1">
            <div className="px-4 sm:px-5">
              <CardHead
                title="What founders still do"
                meta={`${t.tasks.length} tasks · ${handOff.reduce((a, x) => a + x.hours, 0)} h still to hand off`}
                right={
                  <div className="flex gap-1.5">
                    {ready.length > 0 && (
                      <Button className="!h-8 !px-3" onClick={handAll}>
                        Hand off all {ready.length}
                      </Button>
                    )}
                    {founders(t)[0] && (
                      <Button variant="ghost" className="!h-8 !px-2.5" onClick={() => addTask(founders(t)[0].id)}>
                        <Plus size={14} /> Task
                      </Button>
                    )}
                  </div>
                }
              />
            </div>
            <div className="overflow-x-auto px-1 sm:px-2">
              <table className="w-full min-w-[600px]">
                <thead>
                  <tr>
                    <Th>Task</Th>
                    <Th>Founder</Th>
                    <Th className="text-right">h/wk</Th>
                    <Th>Hand to</Th>
                    <Th>Decides</Th>
                    <Th className="text-right">Status</Th>
                  </tr>
                </thead>
                <tbody>
                  {t.tasks.map((x) => (
                    <tr key={x.id} onClick={() => setSel(x.id)} className={rowCls(x.id === sel)}>
                      <Td className="max-w-[220px] truncate font-medium">{x.task || "(no name)"}</Td>
                      <Td>
                        <Avatar name={nameOf(t, x.founderId)} size={22} />
                      </Td>
                      <Td className="num text-right text-muted">{x.hours}</Td>
                      <Td>{x.hireCould && x.handTo ? <Person name={nameOf(t, x.handTo)} size={22} /> : <span className="text-faint">—</span>}</Td>
                      <Td>
                        <Avatar name={nameOf(t, x.decider)} size={22} />
                      </Td>
                      <Td className="text-right">{status(x)}</Td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      }
      side={
        <>
          <Card>
            <CardHead title="Fayol's principles" meta="checked live" />
            <ul className="space-y-3">
              {[
                {
                  name: FAYOL.divisionOfWork.principle,
                  ok: !overloaded.length && !handOff.length,
                  text: overloaded.length ? `${overloaded.map((f) => f.name).join(", ")} over 50 h; ${handOff.length} tasks to hand off` : `${handOff.length} tasks to hand off`,
                },
                { name: FAYOL.authority.principle, ok: !handOff.length, text: handOff.length ? `${handOff.length} tasks: the founder still decides` : "Whoever does the task decides it" },
                { name: FAYOL.unityOfCommand.principle, ok: !bosses.length, text: bosses.length ? `${bosses.map((b) => b.name).join(", ")} has two bosses` : "Everyone has one boss" },
              ].map((r) => (
                <li key={r.name} className="flex items-start gap-3">
                  <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${r.ok ? "bg-good" : "bg-bad"}`} />
                  <div>
                    <p className="text-[13px] font-medium">{r.name}</p>
                    <p className="text-[12px] leading-snug text-muted">{r.text}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          {k && (
            <Card>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-[12px] font-medium text-faint">Selected task</p>
                <button
                  type="button"
                  aria-label="Remove task"
                  onClick={() => set((x) => ({ ...x, tasks: x.tasks.filter((y) => y.id !== k.id) }))}
                  className="rounded-lg p-1.5 text-faint hover:bg-badsoft hover:text-bad"
                >
                  <Trash2 size={15} />
                </button>
              </div>
              <div className="space-y-3">
                <div className="grid grid-cols-[1fr_72px] gap-2">
                  <Text label="Task" value={k.task} onChange={(v) => upd(k.id, { task: v })} />
                  <Text label="h/week" type="number" value={k.hours} onChange={(v) => upd(k.id, { hours: Number(v) || 0 })} />
                </div>
                <Select label="Founder" value={k.founderId} options={founders(t).map((f) => ({ value: f.id, label: f.name }))} onChange={(v) => upd(k.id, { founderId: v, decider: k.decider === k.founderId ? v : k.decider })} />
                <label className="flex cursor-pointer items-center justify-between rounded-[12px] bg-surface2 px-3 py-2.5 ring-1 ring-line">
                  <span className="text-[13px] font-medium">Could a hire do it?</span>
                  <input type="checkbox" className="h-4 w-4 accent-[rgb(var(--accent))]" checked={k.hireCould} onChange={(e) => upd(k.id, { hireCould: e.target.checked })} />
                </label>
                {k.hireCould && <Select label="Hand to" value={k.handTo} options={hireOpts} onChange={(v) => upd(k.id, { handTo: v })} />}
                <Select label="Who decides alone?" value={k.decider} options={allOpts} onChange={(v) => upd(k.id, { decider: v })} />
                {k.hireCould && !isHandedOff(k) && (
                  <div className="rounded-[12px] bg-warnsoft px-3 py-2.5 text-[13px] leading-snug text-warn">
                    <b>{FAYOL.authority.principle}:</b> {k.handTo ? `${nameOf(t, k.handTo)} should do it and decide it.` : "pick a hire first."}
                    {k.handTo && (
                      <Button className="mt-2.5 w-full" onClick={() => upd(k.id, { decider: k.handTo })}>
                        Hand off to {nameOf(t, k.handTo)} · saves {k.hours} h <ArrowRight size={14} />
                      </Button>
                    )}
                  </div>
                )}
                {isHandedOff(k) && (
                  <div className="rounded-[12px] bg-goodsoft px-3 py-2.5 text-[13px] leading-snug text-good">
                    Handed off: {nameOf(t, k.handTo)} does it and decides it. {nameOf(t, k.founderId)} gets {k.hours} h back.
                  </div>
                )}
              </div>
            </Card>
          )}
        </>
      }
    />
  );
}
